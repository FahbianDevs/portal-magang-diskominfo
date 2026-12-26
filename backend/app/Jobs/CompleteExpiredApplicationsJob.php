<?php

namespace App\Jobs;

use App\Services\PklCompletionService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class CompleteExpiredApplicationsJob implements ShouldQueue
{
    use Queueable;

    public function handle(PklCompletionService $completionService): void
    {
        $completionService->completeExpiredApplications();
    }
}
