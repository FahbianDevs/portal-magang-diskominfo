<?php

namespace App\Services;

use App\Models\CompletionCertificate;
use App\Models\Pendaftaran;
use App\Models\User;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;
use Throwable;

class CompletionCertificateService
{
    public function generate(
        Pendaftaran $pendaftaran,
        User $admin,
        string $recipientScope,
        ?string $signatoryName,
        ?string $signatoryTitle
    ): CompletionCertificate {
        $pendaftaran->load(['user.profile', 'bidang', 'members', 'acceptanceLetter']);

        $signatoryName = $signatoryName
            ?: $pendaftaran->acceptanceLetter?->signatory_name
            ?: 'Kepala Dinas Komunikasi dan Informatika';
        $signatoryTitle = $signatoryTitle
            ?: $pendaftaran->acceptanceLetter?->signatory_title
            ?: 'Kepala Dinas';

        $recipients = [[
            'name' => $pendaftaran->user?->profile?->nama_lengkap ?: $pendaftaran->user?->email,
            'identifier' => $pendaftaran->user?->profile?->nik_nisn_nim,
            'institution' => $pendaftaran->user?->profile?->institusi,
            'study_program' => $pendaftaran->user?->profile?->jurusan,
            'role' => $pendaftaran->isGroup() ? 'Ketua Kelompok' : 'Peserta',
        ]];

        if ($recipientScope === 'all' && $pendaftaran->isGroup()) {
            foreach ($pendaftaran->members as $member) {
                $recipients[] = [
                    'name' => $member->name,
                    'identifier' => $member->nim,
                    'institution' => null,
                    'study_program' => $member->study_program,
                    'role' => 'Anggota Kelompok',
                ];
            }
        }

        $generatedAt = now();
        $pdf = Pdf::loadView('pdf.completion-certificate', [
            'pendaftaran' => $pendaftaran,
            'recipients' => $recipients,
            'signatoryName' => $signatoryName,
            'signatoryTitle' => $signatoryTitle,
            'generatedAt' => $generatedAt,
        ])->setPaper('a4', 'landscape');

        $path = "completion-certificates/{$pendaftaran->id}/".Str::uuid().'.pdf';

        if (! Storage::disk('local')->put($path, $pdf->output())) {
            throw new RuntimeException('Sertifikat penyelesaian PKL gagal disimpan.');
        }

        $previousPath = CompletionCertificate::query()
            ->where('pendaftaran_id', $pendaftaran->id)
            ->value('file_path');

        try {
            $certificate = DB::transaction(function () use ($pendaftaran, $admin, $recipientScope, $signatoryName, $signatoryTitle, $path, $generatedAt) {
                $certificate = CompletionCertificate::firstOrNew([
                    'pendaftaran_id' => $pendaftaran->id,
                ]);
                $certificate->fill([
                    'generated_by' => $admin->id,
                    'recipient_scope' => $recipientScope,
                    'signatory_name' => $signatoryName,
                    'signatory_title' => $signatoryTitle,
                    'file_path' => $path,
                    'generated_at' => $generatedAt,
                ]);
                $certificate->save();

                return $certificate;
            });
        } catch (Throwable $exception) {
            Storage::disk('local')->delete($path);
            throw $exception;
        }

        if ($previousPath && $previousPath !== $path) {
            Storage::disk('local')->delete($previousPath);
        }

        return $certificate;
    }
}
