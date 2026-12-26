<?php

namespace App\Services;

use App\Models\AcceptanceLetter;
use App\Models\Pendaftaran;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Throwable;

class AcceptanceLetterService
{
    /**
     * Generate or regenerate PDF for an acceptance letter.
     */
    public function generatePdf(Pendaftaran $pendaftaran, ?string $signatoryName = null, ?string $signatoryTitle = null): AcceptanceLetter
    {
        try {
            $letter = AcceptanceLetter::firstOrCreate(
                ['pendaftaran_id' => $pendaftaran->id],
                [
                    'nomor_surat' => AcceptanceLetter::generateLetterNumber(),
                    'signatory_name' => $signatoryName ?? 'Kepala Dinas Komunikasi dan Informatika',
                    'signatory_title' => $signatoryTitle ?? 'Kepala Dinas',
                    'generated_at' => now(),
                ]
            );

            if ($signatoryName || $signatoryTitle) {
                $letter->update([
                    'signatory_name' => $signatoryName ?? $letter->signatory_name,
                    'signatory_title' => $signatoryTitle ?? $letter->signatory_title,
                    'generated_at' => now(),
                ]);
            }

            $pendaftaran->load(['user.profile', 'bidang', 'members']);

            $pdf = Pdf::loadView('pdf.acceptance-letter', [
                'pendaftaran' => $pendaftaran,
                'letter' => $letter,
            ]);

            $filename = 'surat_balasan_'.str_replace('/', '_', $letter->nomor_surat).'.pdf';
            $path = 'acceptance_letters/'.$filename;

            Storage::disk('public')->put($path, $pdf->output());

            $letter->update(['file_path' => $path]);

            return $letter;
        } catch (Throwable $exception) {
            Log::error('Gagal membuat atau menyimpan PDF surat balasan.', [
                'pendaftaran_id' => $pendaftaran->id,
                'nomor_registrasi' => $pendaftaran->nomor_registrasi,
                'error' => $exception->getMessage(),
                'exception' => get_class($exception),
            ]);

            throw $exception;
        }
    }

    /**
     * Stream or download PDF.
     */
    public function download(Pendaftaran $pendaftaran)
    {
        $letter = AcceptanceLetter::where('pendaftaran_id', $pendaftaran->id)->first();

        if (! $letter || ! $letter->file_path || ! Storage::disk('public')->exists($letter->file_path)) {
            $letter = $this->generatePdf($pendaftaran);
        }

        $pendaftaran->load(['user.profile', 'bidang', 'members']);

        $pdf = Pdf::loadView('pdf.acceptance-letter', [
            'pendaftaran' => $pendaftaran,
            'letter' => $letter,
        ]);

        $filename = 'Surat_Balasan_'.$pendaftaran->nomor_registrasi.'.pdf';

        return $pdf->download($filename);
    }
}
