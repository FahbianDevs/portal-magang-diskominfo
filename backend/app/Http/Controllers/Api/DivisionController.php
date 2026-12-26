<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreDivisionRequest;
use App\Http\Requests\UpdateDivisionRequest;
use App\Http\Resources\BidangResource;
use App\Repositories\BidangRepository;
use App\Services\ActivityLogService;
use App\Services\QuotaService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DivisionController extends Controller
{
    public function __construct(
        protected BidangRepository $bidangRepository,
        protected ActivityLogService $activityLogService,
        protected QuotaService $quotaService
    ) {}

    public function index(Request $request): JsonResponse
    {
        if ($request->user()?->isAdmin()) {
            $bidangs = $this->bidangRepository->paginate(
                $request->integer('per_page', 15)
            );

            return response()->json([
                'success' => true,
                'data' => BidangResource::collection($bidangs),
                'meta' => [
                    'current_page' => $bidangs->currentPage(),
                    'last_page' => $bidangs->lastPage(),
                    'per_page' => $bidangs->perPage(),
                    'total' => $bidangs->total(),
                ],
            ]);
        }

        return response()->json([
            'success' => true,
            'data' => BidangResource::collection(
                $this->bidangRepository->getActive()
            ),
        ]);
    }

    public function store(StoreDivisionRequest $request): JsonResponse
    {
        $bidang = $this->bidangRepository->create(
            $request->validated()
        );

        $this->activityLogService->log(
            $request->user(),
            'create_division',
            "Membuat bidang baru: {$bidang->nama_bidang}"
        );

        $this->quotaService->broadcastAllQuotas();

        return response()->json([
            'success' => true,
            'message' => 'Bidang berhasil dibuat.',
            'data' => new BidangResource($bidang),
        ], 201);
    }

    public function show(int $id): JsonResponse
    {
        $bidang = $this->bidangRepository->findById($id);

        if (! $bidang) {
            return response()->json([
                'success' => false,
                'message' => 'Bidang tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => new BidangResource($bidang),
        ]);
    }

    public function update(
        UpdateDivisionRequest $request,
        int $id
    ): JsonResponse {
        $bidang = $this->bidangRepository->findById($id);

        if (! $bidang) {
            return response()->json([
                'success' => false,
                'message' => 'Bidang tidak ditemukan.',
            ], 404);
        }

        $data = $request->validated();

        $newMaxQuota = array_key_exists(
            'kuota_maksimal',
            $data
        )
            ? (int) $data['kuota_maksimal']
            : null;

        unset(
            $data['kuota_maksimal'],
            $data['sisa_kuota']
        );

        if (! empty($data)) {
            $bidang = $this->bidangRepository->update(
                $bidang,
                $data
            );
        }

        if ($newMaxQuota !== null) {
            $bidang = $this->quotaService->updateQuota(
                $bidang,
                $newMaxQuota
            );
        } else {
            $bidang = $bidang->fresh();

            $this->quotaService->broadcastQuotaUpdate(
                $bidang
            );
        }

        $this->activityLogService->log(
            $request->user(),
            'update_division',
            "Mengubah bidang: {$bidang->nama_bidang}"
        );

        $this->quotaService->broadcastAllQuotas();

        return response()->json([
            'success' => true,
            'message' => 'Bidang berhasil diperbarui.',
            'data' => new BidangResource($bidang),
        ]);
    }

    public function destroy(
        Request $request,
        int $id
    ): JsonResponse {
        $bidang = $this->bidangRepository->findById($id);

        if (! $bidang) {
            return response()->json([
                'success' => false,
                'message' => 'Bidang tidak ditemukan.',
            ], 404);
        }

        if ($bidang->pendaftaran()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Bidang tidak dapat dihapus karena masih memiliki pendaftaran.',
            ], 422);
        }

        $nama = $bidang->nama_bidang;

        $this->bidangRepository->delete($bidang);

        $this->activityLogService->log(
            $request->user(),
            'delete_division',
            "Menghapus bidang: {$nama}"
        );

        $this->quotaService->broadcastAllQuotas();

        return response()->json([
            'success' => true,
            'message' => 'Bidang berhasil dihapus.',
        ]);
    }

    public function quotas(): JsonResponse
    {
        $bidangs = $this->bidangRepository->getActive();

        return response()->json([
            'success' => true,
            'data' => $bidangs->map(
                fn ($bidang) => [
                    'id' => $bidang->id,
                    'nama_bidang' => $bidang->nama_bidang,
                    'deskripsi' => $bidang->deskripsi,
                    'kuota_maksimal' => (int) $bidang->kuota_maksimal,
                    'sisa_kuota' => (int) $bidang->sisa_kuota,
                    'terpakai' => (int) $bidang->used_quota,
                    'persentase' => (float) $bidang->quota_percentage,
                    'is_available' => $bidang->isAvailable(),
                ]
            )->values(),
        ]);
    }
}
