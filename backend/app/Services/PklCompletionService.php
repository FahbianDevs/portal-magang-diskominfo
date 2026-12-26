<?php

namespace App\Services;

use App\Models\Bidang;
use App\Models\CompletionAutomationSetting;
use App\Models\CompletionRequest;
use App\Models\Pendaftaran;
use App\Models\PendaftaranRiwayat;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Throwable;

class PklCompletionService
{
    public function __construct(
        protected ApplicationService $applicationService,
        protected NotificationService $notificationService,
        protected QuotaService $quotaService,
        protected ActivityLogService $activityLogService
    ) {}

    public function automationSettings(): CompletionAutomationSetting
    {
        return CompletionAutomationSetting::current();
    }

    public function updateAutomationPolicy(string $policy): CompletionAutomationSetting
    {
        $settings = CompletionAutomationSetting::current();
        $settings->update(['policy' => $policy]);

        return $settings->fresh();
    }

    public function updateApplicationPolicy(Pendaftaran $pendaftaran, ?string $policy): Pendaftaran
    {
        if ($pendaftaran->status !== Pendaftaran::STATUS_DITERIMA) {
            throw ValidationException::withMessages([
                'application' => ['Kebijakan otomatis hanya dapat diubah sebelum PKL selesai.'],
            ]);
        }

        $pendaftaran->update(['completion_automation_policy' => $policy]);
        $pendaftaran = $pendaftaran->fresh();

        $this->applicationService->broadcastApplicationSync($pendaftaran);

        return $pendaftaran;
    }

    public function submitRequest(
        Pendaftaran $pendaftaran,
        User $user,
        UploadedFile $report,
        ?string $note
    ): CompletionRequest {
        if ($pendaftaran->user_id !== $user->id) {
            abort(403, 'Akses ditolak.');
        }

        $path = $report->store("completion-reports/{$pendaftaran->id}", 'local');

        if (! $path) {
            throw new \RuntimeException('Laporan akhir gagal disimpan.');
        }

        try {
            $completionRequest = DB::transaction(function () use ($pendaftaran, $user, $report, $note, $path) {
                $lockedApplication = Pendaftaran::query()
                    ->lockForUpdate()
                    ->findOrFail($pendaftaran->id);

                $this->ensureAccepted($lockedApplication);

                $hasPendingRequest = $lockedApplication->completionRequests()
                    ->where('status', CompletionRequest::STATUS_PENDING)
                    ->exists();

                if ($hasPendingRequest) {
                    throw ValidationException::withMessages([
                        'completion' => ['Permohonan penyelesaian Anda masih menunggu verifikasi admin.'],
                    ]);
                }

                return $lockedApplication->completionRequests()->create([
                    'requested_by' => $user->id,
                    'status' => CompletionRequest::STATUS_PENDING,
                    'report_path' => $path,
                    'report_original_name' => $report->getClientOriginalName(),
                    'report_mime_type' => $report->getMimeType() ?? 'application/pdf',
                    'report_file_size' => $report->getSize(),
                    'request_note' => $note,
                    'requested_at' => now(),
                ]);
            });
        } catch (Throwable $exception) {
            Storage::disk('local')->delete($path);
            throw $exception;
        }

        $application = $pendaftaran->fresh()->load('latestCompletionRequest');
        $this->notificationService->notifyCompletionRequested($application);
        $this->applicationService->broadcastApplicationSync($application);

        return $completionRequest;
    }

    public function reviewRequest(
        int $applicationId,
        int $requestId,
        User $admin,
        string $decision,
        ?string $note
    ): Pendaftaran {
        $quotaToBroadcast = null;
        $application = DB::transaction(function () use ($applicationId, $requestId, $admin, $decision, $note, &$quotaToBroadcast) {
            $application = Pendaftaran::query()
                ->lockForUpdate()
                ->findOrFail($applicationId);
            $completionRequest = CompletionRequest::query()
                ->where('pendaftaran_id', $application->id)
                ->lockForUpdate()
                ->findOrFail($requestId);

            $this->ensureAccepted($application);
            $this->ensurePending($completionRequest);

            if ($decision === CompletionRequest::STATUS_APPROVED) {
                $quotaToBroadcast = $this->completeLocked(
                    $application,
                    $admin,
                    $note,
                    'Permohonan penyelesaian disetujui admin.',
                    $completionRequest
                );

                $completionRequest->update([
                    'status' => CompletionRequest::STATUS_APPROVED,
                    'reviewed_by' => $admin->id,
                    'review_note' => $note,
                    'reviewed_at' => now(),
                ]);
            } else {
                $completionRequest->update([
                    'status' => CompletionRequest::STATUS_REJECTED,
                    'reviewed_by' => $admin->id,
                    'review_note' => $note,
                    'reviewed_at' => now(),
                ]);
            }

            return $application->fresh()->load('latestCompletionRequest', 'completionCertificate');
        });

        if ($quotaToBroadcast) {
            $this->quotaService->broadcastQuotaUpdate($quotaToBroadcast);
            $this->notificationService->notifyCompletionResult($application, Pendaftaran::STATUS_SELESAI);
            $this->activityLogService->log($admin, 'complete_application', "Menyelesaikan PKL {$application->nomor_registrasi} setelah verifikasi laporan.");
        } else {
            $this->notificationService->notifyCompletionResult($application, CompletionRequest::STATUS_REJECTED, $note);
        }

        $this->applicationService->broadcastApplicationSync($application);

        return $application;
    }

    public function completeManually(
        int $applicationId,
        User $admin,
        bool $requireReport,
        ?string $note
    ): Pendaftaran {
        $quotaToBroadcast = null;
        $application = DB::transaction(function () use ($applicationId, $admin, $requireReport, $note, &$quotaToBroadcast) {
            $application = Pendaftaran::query()
                ->lockForUpdate()
                ->findOrFail($applicationId);

            $this->ensureAccepted($application);

            if ($requireReport && ! $this->hasStoredReport($application)) {
                throw ValidationException::withMessages([
                    'require_report' => ['Laporan akhir wajib tersedia sebelum pendaftaran ditandai selesai.'],
                ]);
            }

            $quotaToBroadcast = $this->completeLocked(
                $application,
                $admin,
                $note,
                'PKL ditandai selesai secara manual oleh admin.'
            );

            return $application->fresh()->load('latestCompletionRequest', 'completionCertificate');
        });

        $this->quotaService->broadcastQuotaUpdate($quotaToBroadcast);
        $this->notificationService->notifyCompletionResult($application, Pendaftaran::STATUS_SELESAI);
        $this->applicationService->broadcastApplicationSync($application);
        $this->activityLogService->log($admin, 'complete_application', "Menandai PKL {$application->nomor_registrasi} selesai secara manual.");

        return $application;
    }

    public function completeAutomatically(int $applicationId): bool
    {
        $quotaToBroadcast = null;
        $application = DB::transaction(function () use ($applicationId, &$quotaToBroadcast) {
            $application = Pendaftaran::query()
                ->lockForUpdate()
                ->with('members')
                ->findOrFail($applicationId);

            if (
                $application->status !== Pendaftaran::STATUS_DITERIMA ||
                ! $application->tgl_selesai ||
                $application->tgl_selesai->greaterThanOrEqualTo(today())
            ) {
                return null;
            }

            $policy = $application->completion_automation_policy
                ?? CompletionAutomationSetting::current()->policy;

            $hasPendingRequest = $application->completionRequests()
                ->where('status', CompletionRequest::STATUS_PENDING)
                ->exists();

            if (
                $policy === 'no_auto_with_pending_review' &&
                $hasPendingRequest
            ) {
                return null;
            }

            if (
                $policy === 'auto_if_report_submitted' &&
                ! $this->hasStoredReport($application)
            ) {
                return null;
            }

            $quotaToBroadcast = $this->completeLocked(
                $application,
                null,
                null,
                "PKL diselesaikan otomatis setelah tanggal selesai ({$application->tgl_selesai->format('Y-m-d')}).",
                null,
                true
            );

            return $application->fresh()->load('latestCompletionRequest', 'completionCertificate');
        });

        if (! $application) {
            return false;
        }

        $this->quotaService->broadcastQuotaUpdate($quotaToBroadcast);
        $this->notificationService->notifyCompletionResult($application, Pendaftaran::STATUS_SELESAI);
        $this->applicationService->broadcastApplicationSync($application);

        return true;
    }

    public function completeExpiredApplications(): void
    {
        Pendaftaran::query()
            ->where('status', Pendaftaran::STATUS_DITERIMA)
            ->whereDate('tgl_selesai', '<', today())
            ->orderBy('id')
            ->chunkById(100, function ($applications) {
                foreach ($applications as $application) {
                    $this->completeAutomatically($application->id);
                }
            });
    }

    private function completeLocked(
        Pendaftaran $application,
        ?User $actor,
        ?string $note,
        string $defaultNote,
        ?CompletionRequest $reviewedRequest = null,
        bool $automatic = false
    ) {
        $this->ensureAccepted($application);

        $participantCount = 1 + $application->members()->count();
        $division = Bidang::query()
            ->lockForUpdate()
            ->findOrFail($application->bidang_id);

        $this->quotaService->incrementQuota($division, $participantCount);

        $application->update([
            'status' => Pendaftaran::STATUS_SELESAI,
            'completed_at' => now(),
        ]);

        PendaftaranRiwayat::create([
            'pendaftaran_id' => $application->id,
            'status_sebelumnya' => Pendaftaran::STATUS_DITERIMA,
            'status_baru' => Pendaftaran::STATUS_SELESAI,
            'catatan' => $note ?: $defaultNote,
            'changed_by' => $actor?->id,
            'changed_at' => now(),
        ]);

        $pendingRequests = $application->completionRequests()
            ->where('status', CompletionRequest::STATUS_PENDING)
            ->lockForUpdate()
            ->get();

        foreach ($pendingRequests as $pendingRequest) {
            $isReviewedRequest = $reviewedRequest?->id === $pendingRequest->id;
            $pendingRequest->update([
                'status' => $isReviewedRequest
                    ? CompletionRequest::STATUS_APPROVED
                    : ($automatic
                        ? CompletionRequest::STATUS_AUTOMATIC
                        : CompletionRequest::STATUS_APPROVED),
                'reviewed_by' => $actor?->id,
                'review_note' => $note ?: $defaultNote,
                'reviewed_at' => now(),
            ]);
        }

        return $division->fresh();
    }

    private function ensureAccepted(Pendaftaran $application): void
    {
        if ($application->status !== Pendaftaran::STATUS_DITERIMA) {
            throw ValidationException::withMessages([
                'application' => ['Penyelesaian hanya dapat diproses untuk pendaftaran berstatus diterima.'],
            ]);
        }
    }

    private function ensurePending(CompletionRequest $completionRequest): void
    {
        if ($completionRequest->status !== CompletionRequest::STATUS_PENDING) {
            throw ValidationException::withMessages([
                'completion_request' => ['Permohonan penyelesaian ini sudah diproses.'],
            ]);
        }
    }

    private function hasStoredReport(Pendaftaran $application): bool
    {
        $latestReport = $application->completionRequests()
            ->whereNotNull('report_path')
            ->latest('requested_at')
            ->first();

        return $latestReport !== null &&
            Storage::disk('local')->exists($latestReport->report_path);
    }
}
