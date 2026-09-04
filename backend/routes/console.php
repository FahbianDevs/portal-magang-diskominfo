<?php

use Illuminate\Support\Facades\Schedule;
use App\Jobs\CleanupRejectedApplicationsJob;

Schedule::job(new CleanupRejectedApplicationsJob)
    ->daily()
    ->at('02:00')
    ->description('Clean up rejected applications older than retention period');
