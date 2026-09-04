<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(
    basePath: dirname(__DIR__)
)
    ->withRouting(

        /*
        |--------------------------------------------------------------------------
        | WEB ROUTES
        |--------------------------------------------------------------------------
        */

        web: __DIR__ . '/../routes/web.php',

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

        api: __DIR__ . '/../routes/api.php',

        apiPrefix: 'api/v1',

        /*
        |--------------------------------------------------------------------------
        | CONSOLE
        |--------------------------------------------------------------------------
        */

        commands: __DIR__ . '/../routes/console.php',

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

                'role' =>
                    \App\Http\Middleware\RoleMiddleware::class,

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
                fn (Request $request) =>
                    $request->is('api/*')
            );

        }
    )

    ->create();