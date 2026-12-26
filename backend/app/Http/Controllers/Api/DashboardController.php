<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Repositories\BidangRepository;
use App\Repositories\PendaftaranRepository;
use App\Repositories\UserRepository;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function __construct(
        protected PendaftaranRepository $pendaftaranRepository,
        protected BidangRepository $bidangRepository,
        protected UserRepository $userRepository
    ) {}

    public function stats(): JsonResponse
    {
        $applicationStats = $this->pendaftaranRepository->countByStatus();
        $quotaSummary = $this->bidangRepository->getQuotaSummary();

        return response()->json([
            'success' => true,
            'data' => [
                'applications' => $applicationStats,
                'quotas' => $quotaSummary,
                'users' => [
                    'total_applicants' => $this->userRepository->countByRole('user'),
                    'total_admins' => $this->userRepository->countByRole('admin'),
                ],
            ],
        ]);
    }

    public function charts(): JsonResponse
    {
        $year = request('year', date('Y'));

        $monthlyStats = $this->pendaftaranRepository->getMonthlyStats($year);
        $divisionDistribution = $this->pendaftaranRepository->getDivisionDistribution();
        $statusCounts = $this->pendaftaranRepository->countByStatus();

        // Calculate acceptance rate
        $total = $statusCounts['total'];
        $accepted = $statusCounts['diterima'] + $statusCounts['selesai'];
        $acceptanceRate = $total > 0 ? round(($accepted / $total) * 100, 1) : 0;

        return response()->json([
            'success' => true,
            'data' => [
                'monthly' => $monthlyStats,
                'division_distribution' => $divisionDistribution,
                'acceptance_rate' => $acceptanceRate,
                'status_distribution' => $statusCounts,
            ],
        ]);
    }
}
