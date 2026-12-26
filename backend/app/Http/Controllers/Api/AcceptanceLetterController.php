<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AcceptanceLetter;
use App\Models\Pendaftaran;
use App\Services\AcceptanceLetterService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AcceptanceLetterController extends Controller
{
    public function __construct(
        protected AcceptanceLetterService $service
    ) {}

    /**
     * Generate or regenerate acceptance letter (Admin only).
     */
    public function generate(Request $request, int $id): JsonResponse
    {
        $pendaftaran = Pendaftaran::findOrFail($id);

        if (! in_array($pendaftaran->status, [Pendaftaran::STATUS_DITERIMA, Pendaftaran::STATUS_SELESAI], true)) {
            return response()->json([
                'success' => false,
                'message' => 'Surat balasan hanya bisa dibuat untuk pendaftaran yang berstatus Diterima.',
            ], 422);
        }

        $letter = $this->service->generatePdf(
            $pendaftaran,
            $request->input('signatory_name'),
            $request->input('signatory_title')
        );

        return response()->json([
            'success' => true,
            'message' => 'Surat balasan berhasil dibuat/diperbarui.',
            'data' => [
                'id' => $letter->id,
                'nomor_surat' => $letter->nomor_surat,
                'signatory_name' => $letter->signatory_name,
                'signatory_title' => $letter->signatory_title,
                'file_path' => $letter->file_path,
                'generated_at' => $letter->generated_at?->toISOString(),
            ],
        ]);
    }

    /**
     * Get acceptance letter info.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $pendaftaran = Pendaftaran::findOrFail($id);
        $user = $request->user();

        if ($user->role !== 'admin' && $pendaftaran->user_id !== $user->id) {
            return response()->json(['success' => false, 'message' => 'Unauthorized.'], 403);
        }

        $letter = AcceptanceLetter::where('pendaftaran_id', $pendaftaran->id)->first();

        if (! $letter) {
            return response()->json([
                'success' => false,
                'message' => 'Surat balasan belum dibuat.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $letter->id,
                'nomor_surat' => $letter->nomor_surat,
                'signatory_name' => $letter->signatory_name,
                'signatory_title' => $letter->signatory_title,
                'file_path' => $letter->file_path,
                'generated_at' => $letter->generated_at?->toISOString(),
            ],
        ]);
    }

    /**
     * Download acceptance letter PDF.
     */
    public function download(Request $request, int $id)
    {
        $pendaftaran = Pendaftaran::findOrFail($id);
        $user = $request->user();

        if ($user->role !== 'admin' && $pendaftaran->user_id !== $user->id) {
            return response()->json(['success' => false, 'message' => 'Unauthorized.'], 403);
        }

        if (! in_array($pendaftaran->status, [Pendaftaran::STATUS_DITERIMA, Pendaftaran::STATUS_SELESAI], true)) {
            return response()->json([
                'success' => false,
                'message' => 'Surat balasan belum tersedia karena status pengajuan belum Diterima.',
            ], 422);
        }

        return $this->service->download($pendaftaran);
    }
}
