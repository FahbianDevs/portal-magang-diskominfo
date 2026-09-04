<?php

namespace App\Jobs;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

class SendEmailJob implements ShouldQueue
{
    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;

    /**
     * Jumlah maksimal percobaan ketika dijalankan melalui queue.
     */
    public int $tries = 3;

    /**
     * Jeda antar percobaan dalam detik.
     */
    public int $backoff = 60;

    /**
     * Batas waktu proses pengiriman email.
     */
    public int $timeout = 120;

    /**
     * Jangan mencoba lagi jika timeout.
     */
    public bool $failOnTimeout = true;

    public function __construct(
        public Mailable $mailable,
        public string $to
    ) {
        $this->to = strtolower(
            trim($this->to)
        );
    }

    /**
     * Jalankan proses pengiriman email.
     */
    public function handle(): void
    {
        try {
            Mail::to(
                $this->to
            )->send(
                $this->mailable
            );

            Log::info(
                'Email berhasil dikirim.',
                [
                    'to' => $this->to,
                    'mailable' => get_class(
                        $this->mailable
                    ),
                    'mailer' => config(
                        'mail.default'
                    ),
                ]
            );
        } catch (Throwable $e) {
            /*
             * Catat error SMTP secara lengkap.
             */
            Log::error(
                'Gagal mengirim email.',
                [
                    'to' => $this->to,

                    'mailable' => get_class(
                        $this->mailable
                    ),

                    'mailer' => config(
                        'mail.default'
                    ),

                    'host' => config(
                        'mail.mailers.smtp.host'
                    ),

                    'port' => config(
                        'mail.mailers.smtp.port'
                    ),

                    'error' => $e->getMessage(),

                    'exception' => get_class(
                        $e
                    ),
                ]
            );

            /*
             * WAJIB dilempar kembali.
             *
             * Jika memakai dispatchSync(), AuthService akan
             * mengetahui bahwa pengiriman gagal.
             *
             * Jika memakai queue biasa, Laravel akan melakukan
             * retry berdasarkan $tries dan $backoff.
             */
            throw $e;
        }
    }

    /**
     * Dipanggil jika job akhirnya gagal setelah seluruh percobaan.
     */
    public function failed(
        Throwable $exception
    ): void {
        Log::critical(
            'SendEmailJob gagal permanen.',
            [
                'to' => $this->to,

                'mailable' => get_class(
                    $this->mailable
                ),

                'mailer' => config(
                    'mail.default'
                ),

                'error' =>
                    $exception->getMessage(),

                'exception' =>
                    get_class($exception),
            ]
        );
    }
}