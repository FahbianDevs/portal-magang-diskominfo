<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CompletionCertificate;
use App\Models\Pendaftaran;
use App\Services\CompletionCertificateService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class CompletionCertificateController extends Controller
{
    public function __construct(
        protected CompletionCertificateService $certificateService
    ) {}

    public function generate(Request $request, int $id): JsonResponse
    {
        $application = Pendaftaran::findOrFail($id);

        if ($application->status !== Pendaftaran::STATUS_SELESAI) {
            throw ValidationException::withMessages([
                'application' => ['Sertifikat hanya dapat dibuat setelah PKL ditandai selesai.'],
            ]);
        }

        $validated = $request->validate([
            'recipient_scope' => 'required|in:leader,all',
            'signatory_name' => 'nullable|string|max:255',
            'signatory_title' => 'nullable|string|max:255',
        ]);

        $certificate = $this->certificateService->generate(
            $application,
            $request->user(),
            $validated['recipient_scope'],
            $validated['signatory_name'] ?? null,
            $validated['signatory_title'] ?? null
        );

        return response()->json([
            'success' => true,
            'message' => 'Sertifikat penyelesaian PKL berhasil dibuat.',
            'data' => [
                'id' => $certificate->id,
                'recipient_scope' => $certificate->recipient_scope,
                'signatory_name' => $certificate->signatory_name,
                'signatory_title' => $certificate->signatory_title,
                'generated_at' => $certificate->generated_at?->toISOString(),
            ],
        ]);
    }

    public function download(Request $request, int $id)
    {
        $application = Pendaftaran::findOrFail($id);

        if (
            $request->user()->role !== 'admin' &&
            $application->user_id !== $request->user()->id
        ) {
            return response()->json(['success' => false, 'message' => 'Akses ditolak.'], 403);
        }

        if ($application->status !== Pendaftaran::STATUS_SELESAI) {
            return response()->json(['success' => false, 'message' => 'Sertifikat belum tersedia sebelum PKL selesai.'], 422);
        }

        $certificate = CompletionCertificate::where('pendaftaran_id', $application->id)->first();

        if (! $certificate || ! Storage::disk('local')->exists($certificate->file_path)) {
            return response()->json(['success' => false, 'message' => 'Sertifikat belum dibuat oleh admin.'], 404);
        }

        return Storage::disk('local')->download(
            $certificate->file_path,
            "Sertifikat_PKL_{$application->nomor_registrasi}.pdf"
        );
    }
}
