<?php

namespace Tests\Unit;

use App\Services\SocketBroadcastService;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Tests\TestCase;

class SocketBroadcastServiceTest extends TestCase
{
    public function test_broadcast_retries_transient_http_failures_and_sends_internal_secret(): void
    {
        config([
            'services.socket.url' => 'http://socket.test/',
            'services.socket.secret' => 'test-secret',
        ]);

        Http::fakeSequence()
            ->push(['error' => 'temporarily unavailable'], 503)
            ->push(['success' => true]);

        app(SocketBroadcastService::class)->broadcast(
            ['public', 'admin'],
            'quota:updated',
            ['id' => 12]
        );

        Http::assertSentCount(2);
        Http::assertSent(fn ($request) => $request->url() === 'http://socket.test/emit'
            && $request->hasHeader('X-Internal-Secret', 'test-secret')
            && $request['event'] === 'quota:updated'
            && $request['room'] === ['public', 'admin']
            && $request['data'] === ['id' => 12]);
    }

    public function test_broadcast_logs_after_all_retries_fail_without_throwing(): void
    {
        config([
            'services.socket.url' => 'http://socket.test',
            'services.socket.secret' => null,
        ]);

        Http::fake(fn () => Http::response(['error' => 'unavailable'], 503));
        Log::spy();

        app(SocketBroadcastService::class)->broadcast(
            'admin',
            'activity:new',
            ['id' => 5]
        );

        Http::assertSentCount(3);
        Log::shouldHaveReceived('warning')
            ->once()
            ->withArgs(fn ($message, $context) => $message === 'Socket broadcast failed after retries.'
                && $context['event'] === 'activity:new'
                && $context['room'] === 'admin');
    }
}
