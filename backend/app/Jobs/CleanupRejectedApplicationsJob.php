<?php

namespace App\Jobs;

use App\Repositories\PendaftaranRepository;
use App\Services\DocumentService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Throwable;

class CleanupRejectedApplicationsJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;

    public int $backoff = 60;

    public int $timeout = 300;

    public function handle(
        PendaftaranRepository $pendaftaranRepository,
        DocumentService $documentService
    ): void {
        $days = (int) config('retention.data_retention_days', env('DATA_RETENTION_DAYS', 180));
        $days = max(1, $days);
        $applications = $pendaftaranRepository->getRejectedOlderThan($days);

        foreach ($applications as $application) {
            $documentService->deleteByPendaftaran($application->id);

            foreach ($application->progressDocs as $document) {
                if ($document->file_path && Storage::disk('public')->exists($document->file_path)) {
                    Storage::disk('public')->delete($document->file_path);
                }
            }

            if ($application->acceptanceLetter?->file_path
                && Storage::disk('public')->exists($application->acceptanceLetter->file_path)) {
                Storage::disk('public')->delete($application->acceptanceLetter->file_path);
            }

            $application->delete();
        }

        Log::info('Cleanup pendaftaran ditolak selesai.', [
            'deleted_count' => $applications->count(),
            'retention_days' => $days,
        ]);
    }

    public function failed(Throwable $exception): void
    {
        Log::critical('Cleanup pendaftaran ditolak gagal permanen.', [
            'error' => $exception->getMessage(),
            'exception' => get_class($exception),
        ]);
    }
}
