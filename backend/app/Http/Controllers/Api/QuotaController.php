<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateQuotaRequest;
use App\Http\Resources\BidangResource;
use App\Repositories\BidangRepository;
use App\Services\QuotaService;
use App\Services\ActivityLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class QuotaController extends Controller
{
    public function __construct(
        protected QuotaService $quotaService,
        protected BidangRepository $bidangRepository,
        protected ActivityLogService $activityLogService
    ) {}

    public function index(): JsonResponse
    {
        $quotas = $this->quotaService->getAllQuotas();
        $summary = $this->quotaService->getQuotaSummary();

        return response()->json([
            'success' => true,
            'data' => [
                'divisions' => BidangResource::collection($quotas),
                'summary' => $summary,
            ],
        ]);
    }

    public function update(UpdateQuotaRequest $request, int $id): JsonResponse
    {
        $bidang = $this->bidangRepository->findById($id);

        if (!$bidang) {
            return response()->json([
                'success' => false,
                'message' => 'Bidang tidak ditemukan.',
            ], 404);
        }

        $oldMax = $bidang->kuota_maksimal;
        $bidang = $this->quotaService->updateQuota($bidang, $request->validated('kuota_maksimal'));

        $this->activityLogService->log(
            $request->user(),
            'update_quota',
            "Mengubah kuota {$bidang->nama_bidang} dari {$oldMax} menjadi {$bidang->kuota_maksimal}",
            ['old_quota' => $oldMax, 'new_quota' => $bidang->kuota_maksimal]
        );

        return response()->json([
            'success' => true,
            'message' => 'Kuota berhasil diperbarui.',
            'data' => new BidangResource($bidang),
        ]);
    }
}
