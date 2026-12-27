<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class SocketBroadcastService
{
    public function broadcast(string|array $room, string $event, array $data): void
    {
        $socketUrl = rtrim(
            config('services.socket.url', 'http://localhost:3001'),
            '/'
        );

        try {
            $request = Http::retry(3, 200)->timeout(5);
            $secret = config('services.socket.secret');

            if ($secret) {
                $request = $request->withHeader('X-Internal-Secret', $secret);
            }

            $request
                ->post("{$socketUrl}/emit", [
                    'event' => $event,
                    'room' => $room,
                    'data' => $data,
                ])
                ->throw();
        } catch (\Throwable $exception) {
            Log::warning('Socket broadcast failed after retries.', [
                'event' => $event,
                'room' => $room,
                'error' => $exception->getMessage(),
            ]);
        }
    }
}
