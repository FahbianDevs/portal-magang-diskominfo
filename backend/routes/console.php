<?php

use App\Jobs\CleanupRejectedApplicationsJob;
use App\Jobs\CompleteExpiredApplicationsJob;
use Illuminate\Support\Facades\Schedule;

Schedule::job(new CleanupRejectedApplicationsJob)
    ->daily()
    ->at('02:00')
    ->description('Clean up rejected applications older than retention period');

Schedule::job(new CompleteExpiredApplicationsJob)
    ->dailyAt('02:15')
    ->description('Complete accepted PKL applications after their end date');
