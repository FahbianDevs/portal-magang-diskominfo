<?php

namespace App\Repositories;

use App\Models\Pendaftaran;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Pagination\LengthAwarePaginator;

class PendaftaranRepository
{
    public function __construct(
        protected Pendaftaran $model
    ) {}

    public function findById(int $id): ?Pendaftaran
    {
        return $this->model->with([
            'user.profile',
            'bidang',
            'documents',
            'riwayat.changedByUser',
            'members',
            'acceptanceLetter',
            'latestCompletionRequest',
            'completionCertificate',
        ])->find($id);
    }

    public function findByUser(int $userId): Collection
    {
        return $this->model->with([
            'user.profile',
            'bidang',
            'documents',
            'riwayat',
            'members',
            'acceptanceLetter',
            'latestCompletionRequest',
            'completionCertificate',
        ])
            ->forUser($userId)
            ->orderBy('created_at', 'desc')
            ->get();
    }

    public function create(array $data): Pendaftaran
    {
        return $this->model->create($data);
    }

    public function update(Pendaftaran $pendaftaran, array $data): Pendaftaran
    {
        $pendaftaran->update($data);

        return $pendaftaran->fresh();
    }

    public function delete(Pendaftaran $pendaftaran): bool
    {
        return $pendaftaran->delete();
    }

    public function paginate(int $perPage = 15, array $filters = []): LengthAwarePaginator
    {
        $query = $this->model->with([
            'user.profile',
            'bidang',
            'members',
            'acceptanceLetter',
            'latestCompletionRequest',
            'completionCertificate',
        ]);

        if (isset($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (isset($filters['bidang_id'])) {
            $query->where('bidang_id', $filters['bidang_id']);
        }

        if (isset($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('nomor_registrasi', 'LIKE', "%{$search}%")
                    ->orWhereHas('user.profile', function ($pq) use ($search) {
                        $pq->where('nama_lengkap', 'LIKE', "%{$search}%")
                            ->orWhere('institusi', 'LIKE', "%{$search}%");
                    });
            });
        }

        $sortBy = $filters['sort_by'] ?? 'created_at';
        $sortDir = $filters['sort_dir'] ?? 'desc';

        return $query->orderBy($sortBy, $sortDir)->paginate($perPage);
    }

    public function hasActiveApplication(int $userId): bool
    {
        return $this->model->where('user_id', $userId)
            ->whereNotIn('status', [
                Pendaftaran::STATUS_DITOLAK,
                Pendaftaran::STATUS_DIBATALKAN,
                Pendaftaran::STATUS_SELESAI,
            ])
            ->exists();
    }

    public function countByStatus(): array
    {
        $counts = $this->model->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status')
            ->toArray();

        return [
            'total' => array_sum($counts),
            'menunggu_verifikasi' => $counts[Pendaftaran::STATUS_MENUNGGU] ?? 0,
            'diterima' => $counts[Pendaftaran::STATUS_DITERIMA] ?? 0,
            'ditolak' => $counts[Pendaftaran::STATUS_DITOLAK] ?? 0,
            'draft' => $counts[Pendaftaran::STATUS_DRAFT] ?? 0,
            'revisi' => $counts[Pendaftaran::STATUS_REVISI] ?? 0,
            'dibatalkan' => $counts[Pendaftaran::STATUS_DIBATALKAN] ?? 0,
            'selesai' => $counts[Pendaftaran::STATUS_SELESAI] ?? 0,
        ];
    }

    public function getMonthlyStats(int $year): array
    {
        return $this->model->selectRaw('MONTH(created_at) as month, COUNT(*) as total')
            ->whereYear('created_at', $year)
            ->groupBy('month')
            ->orderBy('month')
            ->pluck('total', 'month')
            ->toArray();
    }

    public function getDivisionDistribution(): array
    {
        return $this->model->selectRaw('bidang_id, COUNT(*) as total')
            ->with('bidang:id,nama_bidang')
            ->groupBy('bidang_id')
            ->get()
            ->map(fn ($item) => [
                'bidang' => $item->bidang->nama_bidang,
                'total' => $item->total,
            ])
            ->toArray();
    }

    public function getRejectedOlderThan(int $days): Collection
    {
        return $this->model->rejected()
            ->where('updated_at', '<', now()->subDays($days))
            ->get();
    }
}
