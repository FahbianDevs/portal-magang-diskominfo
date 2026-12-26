<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Default Mailer
    |--------------------------------------------------------------------------
    */

    'default' => env(
        'MAIL_MAILER',
        'log'
    ),

    /*
    |--------------------------------------------------------------------------
    | Mailer Configurations
    |--------------------------------------------------------------------------
    */

    'mailers' => [

        /*
        |--------------------------------------------------------------------------
        | SMTP
        |--------------------------------------------------------------------------
        |
        | Digunakan untuk Gmail SMTP.
        |
        | Contoh .env:
        |
        | MAIL_MAILER=smtp
        | MAIL_SCHEME=smtp
        | MAIL_HOST=smtp.gmail.com
        | MAIL_PORT=587
        | MAIL_USERNAME=alamat@gmail.com
        | MAIL_PASSWORD=APP_PASSWORD_GMAIL
        |
        */

        'smtp' => [
            'transport' => 'smtp',

            'scheme' => env(
                'MAIL_SCHEME',
                'smtp'
            ),

            'url' => env(
                'MAIL_URL'
            ),

            'host' => env(
                'MAIL_HOST',
                '127.0.0.1'
            ),

            'port' => env(
                'MAIL_PORT',
                2525
            ),

            'username' => env(
                'MAIL_USERNAME'
            ),

            'password' => env(
                'MAIL_PASSWORD'
            ),

            /*
             * Timeout koneksi SMTP.
             */
            'timeout' => env(
                'MAIL_TIMEOUT',
                30
            ),

            /*
             * Domain yang dipakai saat SMTP EHLO.
             */
            'local_domain' => env(
                'MAIL_EHLO_DOMAIN',
                parse_url(
                    (string) env(
                        'APP_URL',
                        'http://localhost'
                    ),
                    PHP_URL_HOST
                )
            ),
        ],

        /*
        |--------------------------------------------------------------------------
        | Amazon SES
        |--------------------------------------------------------------------------
        */

        'ses' => [
            'transport' => 'ses',
        ],

        /*
        |--------------------------------------------------------------------------
        | Postmark
        |--------------------------------------------------------------------------
        */

        'postmark' => [
            'transport' => 'postmark',
        ],

        /*
        |--------------------------------------------------------------------------
        | Resend
        |--------------------------------------------------------------------------
        */

        'resend' => [
            'transport' => 'resend',
        ],

        /*
        |--------------------------------------------------------------------------
        | Sendmail
        |--------------------------------------------------------------------------
        */

        'sendmail' => [
            'transport' => 'sendmail',

            'path' => env(
                'MAIL_SENDMAIL_PATH',
                '/usr/sbin/sendmail -bs -i'
            ),
        ],

        /*
        |--------------------------------------------------------------------------
        | Log Mailer
        |--------------------------------------------------------------------------
        |
        | Email tidak benar-benar dikirim.
        | Hanya ditulis ke storage/logs.
        |
        */

        'log' => [
            'transport' => 'log',

            'channel' => env(
                'MAIL_LOG_CHANNEL'
            ),
        ],

        /*
        |--------------------------------------------------------------------------
        | Array Mailer
        |--------------------------------------------------------------------------
        |
        | Biasanya digunakan untuk testing.
        |
        */

        'array' => [
            'transport' => 'array',
        ],

        /*
        |--------------------------------------------------------------------------
        | Failover
        |--------------------------------------------------------------------------
        */

        'failover' => [
            'transport' => 'failover',

            'mailers' => [
                'smtp',
                'log',
            ],

            'retry_after' => 60,
        ],

        /*
        |--------------------------------------------------------------------------
        | Round Robin
        |--------------------------------------------------------------------------
        */

        'roundrobin' => [
            'transport' => 'roundrobin',

            'mailers' => [
                'ses',
                'postmark',
            ],

            'retry_after' => 60,
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Global From Address
    |--------------------------------------------------------------------------
    */

    'from' => [

        'address' => env(
            'MAIL_FROM_ADDRESS',
            'hello@example.com'
        ),

        'name' => env(
            'MAIL_FROM_NAME',
            env(
                'APP_NAME',
                'Laravel'
            )
        ),
    ],

];
