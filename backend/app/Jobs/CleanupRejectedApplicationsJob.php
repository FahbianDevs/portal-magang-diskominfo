<?php

namespace App\Jobs;

use App\Repositories\PendaftaranRepository;
use App\Services\DocumentService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class CleanupRejectedApplicationsJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function handle(
        PendaftaranRepository $pendaftaranRepository,
        DocumentService $documentService
    ): void {
        $days = (int) env('DATA_RETENTION_DAYS', 180);
        $applications = $pendaftaranRepository->getRejectedOlderThan($days);

        foreach ($applications as $application) {
            // Delete associated documents from storage
            $documentService->deleteByPendaftaran($application->id);

            // Delete the application (cascade will handle related records)
            $application->delete();
        }

        \Log::info("Cleaned up {$applications->count()} rejected applications older than {$days} days.");
    }
}
