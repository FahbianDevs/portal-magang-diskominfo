<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Application Name
    |--------------------------------------------------------------------------
    |
    | Nama aplikasi.
    |
    */

    'name' => env(
        'APP_NAME',
        'Laravel'
    ),

    /*
    |--------------------------------------------------------------------------
    | Application Environment
    |--------------------------------------------------------------------------
    |
    | Environment aplikasi:
    | local, production, testing, dan sebagainya.
    |
    */

    'env' => env(
        'APP_ENV',
        'production'
    ),

    /*
    |--------------------------------------------------------------------------
    | Application Debug Mode
    |--------------------------------------------------------------------------
    |
    | Aktifkan hanya untuk development.
    |
    */

    'debug' => (bool) env(
        'APP_DEBUG',
        false
    ),

    /*
    |--------------------------------------------------------------------------
    | Application URL
    |--------------------------------------------------------------------------
    |
    | URL backend Laravel.
    |
    */

    'url' => env(
        'APP_URL',
        'http://localhost'
    ),

    /*
    |--------------------------------------------------------------------------
    | Frontend URL
    |--------------------------------------------------------------------------
    |
    | URL frontend React/Vite.
    |
    | Digunakan untuk membuat link seperti:
    |
    | http://localhost:5173/reset-password?token=...&email=...
    |
    */

    'frontend_url' => env(
        'FRONTEND_URL',
        'http://localhost:5173'
    ),

    /*
    |--------------------------------------------------------------------------
    | Application Timezone
    |--------------------------------------------------------------------------
    |
    | Zona waktu aplikasi.
    |
    */

    'timezone' => env(
        'APP_TIMEZONE',
        'Asia/Makassar'
    ),

    /*
    |--------------------------------------------------------------------------
    | Application Locale Configuration
    |--------------------------------------------------------------------------
    |
    | Bahasa utama aplikasi.
    |
    */

    'locale' => env(
        'APP_LOCALE',
        'id'
    ),

    /*
    |--------------------------------------------------------------------------
    | Fallback Locale
    |--------------------------------------------------------------------------
    */

    'fallback_locale' => env(
        'APP_FALLBACK_LOCALE',
        'en'
    ),

    /*
    |--------------------------------------------------------------------------
    | Faker Locale
    |--------------------------------------------------------------------------
    */

    'faker_locale' => env(
        'APP_FAKER_LOCALE',
        'id_ID'
    ),

    /*
    |--------------------------------------------------------------------------
    | Encryption Key
    |--------------------------------------------------------------------------
    |
    | Jangan mengubah APP_KEY secara manual jika aplikasi sudah berjalan.
    |
    */

    'cipher' => 'AES-256-CBC',

    'key' => env('APP_KEY'),

    /*
    |--------------------------------------------------------------------------
    | Previous Encryption Keys
    |--------------------------------------------------------------------------
    */

    'previous_keys' => [
        ...array_filter(
            explode(
                ',',
                (string) env(
                    'APP_PREVIOUS_KEYS',
                    ''
                )
            )
        ),
    ],

    /*
    |--------------------------------------------------------------------------
    | Maintenance Mode Driver
    |--------------------------------------------------------------------------
    */

    'maintenance' => [

        'driver' => env(
            'APP_MAINTENANCE_DRIVER',
            'file'
        ),

        'store' => env(
            'APP_MAINTENANCE_STORE',
            'database'
        ),

    ],

];
