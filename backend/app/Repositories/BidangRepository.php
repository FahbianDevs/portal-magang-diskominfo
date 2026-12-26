<?php

namespace App\Repositories;

use App\Models\Bidang;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;

class BidangRepository
{
    public function __construct(
        protected Bidang $model
    ) {}

    public function findById(int $id): ?Bidang
    {
        return $this->model->find($id);
    }

    public function findByIdForUpdate(int $id): ?Bidang
    {
        return $this->model
            ->lockForUpdate()
            ->find($id);
    }

    public function getAll(): Collection
    {
        return $this->model
            ->orderBy('nama_bidang')
            ->get();
    }

    public function getActive(): Collection
    {
        return $this->model
            ->active()
            ->orderBy('nama_bidang')
            ->get();
    }

    public function getAvailable(): Collection
    {
        return $this->model
            ->available()
            ->orderBy('nama_bidang')
            ->get();
    }

    public function create(array $data): Bidang
    {
        $maxQuota = max(
            0,
            (int) ($data['kuota_maksimal'] ?? 0)
        );

        $data['kuota_maksimal'] = $maxQuota;
        $data['sisa_kuota'] = $maxQuota;

        return $this->model->create($data);
    }

    public function update(
        Bidang $bidang,
        array $data
    ): Bidang {
        $bidang->update($data);

        return $bidang->fresh();
    }

    public function delete(Bidang $bidang): bool
    {
        return (bool) $bidang->delete();
    }

    public function decrementQuota(
        Bidang $bidang,
        int $amount = 1
    ): bool {
        $amount = max(1, $amount);

        $currentRemaining =
            (int) $bidang->sisa_kuota;

        if ($currentRemaining < $amount) {
            return false;
        }

        $newRemaining =
            $currentRemaining - $amount;

        $updated = $bidang->update([
            'sisa_kuota' => $newRemaining,
        ]);

        if ($updated) {
            $bidang->sisa_kuota =
                $newRemaining;
        }

        return $updated;
    }

    public function incrementQuota(
        Bidang $bidang,
        int $amount = 1
    ): bool {
        $amount = max(1, $amount);

        $currentRemaining =
            (int) $bidang->sisa_kuota;

        $maxQuota =
            (int) $bidang->kuota_maksimal;

        if ($currentRemaining >= $maxQuota) {
            return false;
        }

        $newRemaining = min(
            $maxQuota,
            $currentRemaining + $amount
        );

        $updated = $bidang->update([
            'sisa_kuota' => $newRemaining,
        ]);

        if ($updated) {
            $bidang->sisa_kuota =
                $newRemaining;
        }

        return $updated;
    }

    public function updateQuota(
        Bidang $bidang,
        int $maxQuota
    ): Bidang {
        $maxQuota = max(0, $maxQuota);

        $oldMax =
            (int) $bidang->kuota_maksimal;

        $oldRemaining =
            (int) $bidang->sisa_kuota;

        $usedQuota = max(
            0,
            $oldMax - $oldRemaining
        );

        $newRemaining = max(
            0,
            $maxQuota - $usedQuota
        );

        $newRemaining = min(
            $maxQuota,
            $newRemaining
        );

        $bidang->update([
            'kuota_maksimal' => $maxQuota,
            'sisa_kuota' => $newRemaining,
        ]);

        return $bidang->fresh();
    }

    public function paginate(
        int $perPage = 15
    ): LengthAwarePaginator {
        $perPage = max(
            1,
            min($perPage, 100)
        );

        return $this->model
            ->withCount('pendaftaran')
            ->orderBy('nama_bidang')
            ->paginate($perPage);
    }

    public function getQuotaSummary(): array
    {
        $bidangs = $this->model->get([
            'id',
            'kuota_maksimal',
            'sisa_kuota',
        ]);

        $totalQuota =
            (int) $bidangs->sum('kuota_maksimal');

        $remainingQuota =
            (int) $bidangs->sum('sisa_kuota');

        $usedQuota = max(
            0,
            $totalQuota - $remainingQuota
        );

        return [
            'total_kuota' => $totalQuota,
            'sisa_kuota' => $remainingQuota,
            'terpakai' => $usedQuota,
        ];
    }
}
