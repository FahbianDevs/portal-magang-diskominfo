<?php

use App\Http\Middleware\RoleMiddleware;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

return Application::configure(
    basePath: dirname(__DIR__)
)
    ->withRouting(

        /*
        |--------------------------------------------------------------------------
        | WEB ROUTES
        |--------------------------------------------------------------------------
        */

        web: __DIR__.'/../routes/web.php',

        /*
        |--------------------------------------------------------------------------
        | API ROUTES
        |--------------------------------------------------------------------------
        |
        | routes/api.php otomatis memiliki prefix:
        |
        | /api/v1
        |
        | Contoh:
        |
        | Route::post('auth/forgot-password', ...)
        |
        | menjadi:
        |
        | POST /api/v1/auth/forgot-password
        |
        */

        api: __DIR__.'/../routes/api.php',

        apiPrefix: 'api/v1',

        /*
        |--------------------------------------------------------------------------
        | CONSOLE
        |--------------------------------------------------------------------------
        */

        commands: __DIR__.'/../routes/console.php',

        /*
        |--------------------------------------------------------------------------
        | HEALTH CHECK
        |--------------------------------------------------------------------------
        */

        health: '/up',
    )

    ->withMiddleware(
        function (Middleware $middleware): void {

            /*
            |--------------------------------------------------------------------------
            | MIDDLEWARE ALIASES
            |--------------------------------------------------------------------------
            */

            $middleware->alias([

                'role' => RoleMiddleware::class,

            ]);

            /*
            |--------------------------------------------------------------------------
            | SANCTUM STATEFUL API
            |--------------------------------------------------------------------------
            |
            | Memungkinkan request frontend menggunakan konfigurasi
            | Laravel Sanctum.
            |
            */

            $middleware->statefulApi();

        }
    )

    ->withExceptions(
        function (Exceptions $exceptions): void {

            /*
            |--------------------------------------------------------------------------
            | API ERROR RESPONSE
            |--------------------------------------------------------------------------
            |
            | Semua request /api/* akan menerima response JSON ketika
            | terjadi exception.
            |
            */

            $exceptions->shouldRenderJsonWhen(
                fn (Request $request) => $request->is('api/*')
            );

            $exceptions->render(
                function (ValidationException $exception, Request $request) {
                    if (! $request->is('api/*')) {
                        return null;
                    }

                    return response()->json([
                        'success' => false,
                        'message' => 'Data yang dikirim tidak valid.',
                        'errors' => $exception->errors(),
                    ], 422);
                }
            );

            $exceptions->render(
                function (AuthenticationException $exception, Request $request) {
                    if (! $request->is('api/*')) {
                        return null;
                    }

                    return response()->json([
                        'success' => false,
                        'message' => 'Autentikasi diperlukan.',
                    ], 401);
                }
            );

            $exceptions->render(
                function (AuthorizationException|ModelNotFoundException $exception, Request $request) {
                    if (! $request->is('api/*')) {
                        return null;
                    }

                    $isForbidden = $exception instanceof AuthorizationException;

                    return response()->json([
                        'success' => false,
                        'message' => $isForbidden
                            ? 'Akses ditolak.'
                            : 'Data tidak ditemukan.',
                    ], $isForbidden ? 403 : 404);
                }
            );

            $exceptions->render(
                function (Throwable $exception, Request $request) {
                    if (! $request->is('api/*')) {
                        return null;
                    }

                    $status = $exception instanceof HttpExceptionInterface
                        ? $exception->getStatusCode()
                        : 500;

                    $message = $status === 500
                        ? 'Terjadi kesalahan pada server.'
                        : ($exception->getMessage() ?: 'Permintaan tidak dapat diproses.');

                    return response()->json([
                        'success' => false,
                        'message' => $message,
                    ], $status);
                }
            );

        }
    )

    ->create();
