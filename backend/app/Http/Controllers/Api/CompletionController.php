<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CompletionAutomationSetting;
use App\Models\CompletionRequest;
use App\Models\Pendaftaran;
use App\Services\PklCompletionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class CompletionController extends Controller
{
    public function __construct(
        protected PklCompletionService $completionService
    ) {}

    public function submit(Request $request, int $id): JsonResponse
    {
        $application = Pendaftaran::findOrFail($id);

        if ($application->user_id !== $request->user()->id) {
            return response()->json(['success' => false, 'message' => 'Akses ditolak.'], 403);
        }

        $validated = $request->validate([
            'report' => 'required|file|mimes:pdf|max:10240',
            'note' => 'nullable|string|max:2000',
        ], [
            'report.required' => 'Laporan akhir wajib diunggah.',
            'report.mimes' => 'Laporan akhir harus berupa PDF.',
            'report.max' => 'Ukuran laporan akhir maksimal 10 MB.',
        ]);

        $completionRequest = $this->completionService->submitRequest(
            $application,
            $request->user(),
            $validated['report'],
            $validated['note'] ?? null
        );

        return response()->json([
            'success' => true,
            'message' => 'Permohonan penyelesaian PKL berhasil dikirim untuk diverifikasi admin.',
            'data' => [
                'id' => $completionRequest->id,
                'status' => $completionRequest->status,
                'requested_at' => $completionRequest->requested_at?->toISOString(),
            ],
        ], 201);
    }

    public function review(Request $request, int $id, int $requestId): JsonResponse
    {
        $validated = $request->validate([
            'status' => 'required|in:disetujui,ditolak',
            'review_note' => 'nullable|string|max:2000',
        ]);

        $application = $this->completionService->reviewRequest(
            $id,
            $requestId,
            $request->user(),
            $validated['status'],
            $validated['review_note'] ?? null
        );

        return response()->json([
            'success' => true,
            'message' => $validated['status'] === CompletionRequest::STATUS_APPROVED
                ? 'PKL berhasil ditandai selesai.'
                : 'Permohonan penyelesaian ditolak.',
            'data' => $application,
        ]);
    }

    public function completeManually(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'require_report' => 'sometimes|boolean',
            'note' => 'nullable|string|max:2000',
        ]);

        $application = $this->completionService->completeManually(
            $id,
            $request->user(),
            (bool) ($validated['require_report'] ?? false),
            $validated['note'] ?? null
        );

        return response()->json([
            'success' => true,
            'message' => 'PKL berhasil ditandai selesai secara manual.',
            'data' => $application,
        ]);
    }

    public function downloadReport(Request $request, int $id, int $requestId)
    {
        $completionRequest = CompletionRequest::query()
            ->where('pendaftaran_id', $id)
            ->findOrFail($requestId);

        if (! Storage::disk('local')->exists($completionRequest->report_path)) {
            return response()->json(['success' => false, 'message' => 'Laporan akhir tidak ditemukan.'], 404);
        }

        return Storage::disk('local')->download(
            $completionRequest->report_path,
            $completionRequest->report_original_name
        );
    }

    public function settings(): JsonResponse
    {
        $settings = $this->completionService->automationSettings();

        return response()->json([
            'success' => true,
            'data' => [
                'policy' => $settings->policy,
                'policies' => CompletionAutomationSetting::POLICIES,
            ],
        ]);
    }

    public function updateSettings(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'policy' => 'required|in:'.implode(',', CompletionAutomationSetting::POLICIES),
        ]);

        $settings = $this->completionService->updateAutomationPolicy($validated['policy']);

        return response()->json([
            'success' => true,
            'message' => 'Kebijakan otomatis penyelesaian PKL berhasil diperbarui.',
            'data' => ['policy' => $settings->policy],
        ]);
    }

    public function updateApplicationPolicy(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'policy' => 'present|nullable|in:'.implode(',', CompletionAutomationSetting::POLICIES),
        ]);

        $application = $this->completionService->updateApplicationPolicy(
            Pendaftaran::findOrFail($id),
            $validated['policy'] ?? null
        );

        return response()->json([
            'success' => true,
            'message' => 'Kebijakan otomatis untuk pendaftaran berhasil diperbarui.',
            'data' => [
                'id' => $application->id,
                'policy' => $application->completion_automation_policy,
            ],
        ]);
    }
}
