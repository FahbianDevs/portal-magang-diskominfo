<?php

namespace App\Services;

use App\Models\User;
use App\Repositories\ActivityLogRepository;
use Illuminate\Support\Facades\Http;

class ActivityLogService
{
    public function __construct(
        protected ActivityLogRepository $activityLogRepository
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

        try {
            $socketUrl = config('services.socket.url', env('SOCKET_SERVER_URL', 'http://localhost:3001'));
            $request = Http::timeout(5);
            $secret = config('services.socket.secret');
            if ($secret) {
                $request = $request->withHeader('X-Internal-Secret', $secret);
            }

            $request->post("{$socketUrl}/emit", [
                'event' => 'activity:new',
                'room' => 'admin',
                'data' => [
                    'id' => $log->id ?? rand(1000, 9999),
                    'user_id' => $user->id,
                    'user_email' => $user->email,
                    'user_name' => $user->profile?->nama_lengkap ?? $user->email,
                    'action' => $action,
                    'description' => $description,
                    'created_at' => now()->toIso8601String(),
                ],
            ]);
        } catch (\Exception $e) {
            \Log::warning("Failed to broadcast activity log to socket: {$e->getMessage()}");
        }
    }
}
