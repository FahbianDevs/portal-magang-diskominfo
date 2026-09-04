<?php

namespace App\Services;

use App\Models\Bidang;
use App\Repositories\BidangRepository;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class QuotaService
{
    public function __construct(
        protected BidangRepository $bidangRepository
    ) {}

    /*
    |--------------------------------------------------------------------------
    | DECREMENT QUOTA
    |--------------------------------------------------------------------------
    |
    | Mengurangi kuota berdasarkan jumlah peserta.
    |
    | Individu:
    | decrementQuota($bidang, 1)
    |
    | Kelompok 4 orang:
    | decrementQuota($bidang, 4)
    |
    | Method ini sebaiknya dipanggil di dalam DB transaction
    | setelah row bidang di-lock.
    |
    */

    public function decrementQuota(
        Bidang $bidang,
        int $amount = 1
    ): bool {
        $amount = max(
            1,
            $amount
        );

        /*
         * Pastikan kuota mencukupi.
         */
        if (
            (int) $bidang->sisa_kuota <
            $amount
        ) {
            throw ValidationException::withMessages([
                'quota' => [
                    "Sisa kuota hanya {$bidang->sisa_kuota} slot, sedangkan pengajuan membutuhkan {$amount} slot.",
                ],
            ]);
        }

        return $this
            ->bidangRepository
            ->decrementQuota(
                $bidang,
                $amount
            );
    }

    /*
    |--------------------------------------------------------------------------
    | INCREMENT QUOTA
    |--------------------------------------------------------------------------
    |
    | Mengembalikan kuota berdasarkan jumlah peserta.
    |
    | Contoh:
    |
    | Kelompok 4 orang sebelumnya diterima,
    | lalu dibatalkan:
    |
    | incrementQuota($bidang, 4)
    |
    */

    public function incrementQuota(
        Bidang $bidang,
        int $amount = 1
    ): bool {
        $amount = max(
            1,
            $amount
        );

        return $this
            ->bidangRepository
            ->incrementQuota(
                $bidang,
                $amount
            );
    }

    /*
    |--------------------------------------------------------------------------
    | UPDATE MAXIMUM QUOTA
    |--------------------------------------------------------------------------
    |
    | Admin mengubah kuota maksimal bidang.
    |
    */

    public function updateQuota(
        Bidang $bidang,
        int $maxQuota
    ): Bidang {
        /*
         * Kuota maksimal tidak boleh negatif.
         */
        if ($maxQuota < 0) {
            throw ValidationException::withMessages([
                'kuota_maksimal' => [
                    'Kuota maksimal tidak boleh kurang dari 0.',
                ],
            ]);
        }

        $updated =
            $this->bidangRepository
                ->updateQuota(
                    $bidang,
                    $maxQuota
                );

        /*
         * Broadcast perubahan ke frontend.
         */
        $this->broadcastQuotaUpdate(
            $updated
        );

        return $updated;
    }

    /*
    |--------------------------------------------------------------------------
    | GET ALL QUOTAS
    |--------------------------------------------------------------------------
    */

    public function getAllQuotas()
    {
        return $this
            ->bidangRepository
            ->getActive();
    }

    /*
    |--------------------------------------------------------------------------
    | GET QUOTA SUMMARY
    |--------------------------------------------------------------------------
    */

    public function getQuotaSummary(): array
    {
        return $this
            ->bidangRepository
            ->getQuotaSummary();
    }

    /*
    |--------------------------------------------------------------------------
    | BROADCAST SINGLE QUOTA
    |--------------------------------------------------------------------------
    |
    | Broadcast perubahan satu bidang ke Socket.IO.
    |
    */

    public function broadcastQuotaUpdate(
        Bidang $bidang
    ): void {
        /*
         * Refresh supaya nilai sisa_kuota
         * benar-benar terbaru dari database.
         */
        $bidang = $bidang->fresh();

        if (!$bidang) {
            return;
        }

        $socketUrl = rtrim(
            config(
                'services.socket.url',
                env(
                    'SOCKET_SERVER_URL',
                    'http://localhost:3001'
                )
            ),
            '/'
        );

        try {
            Http::timeout(5)
                ->post(
                    "{$socketUrl}/emit",
                    [
                        'event' =>
                            'quota:updated',

                        'data' => [
                            'id' =>
                                $bidang->id,

                            'nama_bidang' =>
                                $bidang->nama_bidang,

                            'kuota_maksimal' =>
                                (int) $bidang->kuota_maksimal,

                            'sisa_kuota' =>
                                (int) $bidang->sisa_kuota,

                            /*
                             * Kuota yang sudah digunakan.
                             */
                            'kuota_terisi' =>
                                max(
                                    0,
                                    (int) $bidang->kuota_maksimal -
                                    (int) $bidang->sisa_kuota
                                ),

                            /*
                             * Persentase keterisian.
                             */
                            'percentage' =>
                                $this->calculatePercentage(
                                    $bidang
                                ),

                            'is_available' =>
                                $bidang->isAvailable(),
                        ],
                    ]
                );
        } catch (\Throwable $e) {
            Log::warning(
                'Failed to broadcast quota update.',
                [
                    'bidang_id' =>
                        $bidang->id,

                    'error' =>
                        $e->getMessage(),
                ]
            );
        }
    }

    /*
    |--------------------------------------------------------------------------
    | BROADCAST ALL QUOTAS
    |--------------------------------------------------------------------------
    */

    public function broadcastAllQuotas(): void
    {
        $quotas =
            $this->bidangRepository
                ->getActive()
                ->map(
                    function ($bidang) {
                        return [
                            'id' =>
                                $bidang->id,

                            'nama_bidang' =>
                                $bidang->nama_bidang,

                            'kuota_maksimal' =>
                                (int) $bidang->kuota_maksimal,

                            'sisa_kuota' =>
                                (int) $bidang->sisa_kuota,

                            'kuota_terisi' =>
                                max(
                                    0,
                                    (int) $bidang->kuota_maksimal -
                                    (int) $bidang->sisa_kuota
                                ),

                            'percentage' =>
                                $this->calculatePercentage(
                                    $bidang
                                ),

                            'is_available' =>
                                $bidang->isAvailable(),
                        ];
                    }
                )
                ->values();

        $socketUrl = rtrim(
            config(
                'services.socket.url',
                env(
                    'SOCKET_SERVER_URL',
                    'http://localhost:3001'
                )
            ),
            '/'
        );

        try {
            Http::timeout(5)
                ->post(
                    "{$socketUrl}/emit",
                    [
                        'event' =>
                            'quota:bulk_updated',

                        'data' =>
                            $quotas,
                    ]
                );
        } catch (\Throwable $e) {
            Log::warning(
                'Failed to broadcast bulk quota update.',
                [
                    'error' =>
                        $e->getMessage(),
                ]
            );
        }
    }

    protected function calculatePercentage(
        Bidang $bidang
    ): int {
        $maxQuota =
            (int) $bidang->kuota_maksimal;

        $remainingQuota =
            (int) $bidang->sisa_kuota;

        if ($maxQuota <= 0) {
            return 0;
        }

        $usedQuota = max(
            0,
            $maxQuota - $remainingQuota
        );

        return (int) round(
            (
                $usedQuota /
                $maxQuota
            ) * 100
        );
    }
}