<?php

namespace App\Services;

use App\Models\User;
use App\Repositories\ActivityLogRepository;

class ActivityLogService
{
    public function __construct(
        protected ActivityLogRepository $activityLogRepository,
        protected SocketBroadcastService $socketBroadcastService
    ) {}

    public function log(User $user, string $action, string $description, ?array $metadata = null): void
    {
        $log = $this->activityLogRepository->log(
            $user->id,
            $action,
            $description,
            request()->ip(),
            request()->userAgent(),
            $metadata
        );

        $this->socketBroadcastService->broadcast(
            'admin',
            'activity:new',
            [
                'id' => $log->id,
                'user_id' => $user->id,
                'user_email' => $user->email,
                'user_name' => $user->profile?->nama_lengkap ?? $user->email,
                'action' => $action,
                'description' => $description,
                'created_at' => now()->toIso8601String(),
            ]
        );
    }
}
