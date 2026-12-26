<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UploadDocumentRequest;
use App\Models\ApplicationDocument;
use App\Services\DocumentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DocumentController extends Controller
{
    public function __construct(
        protected DocumentService $documentService
    ) {}

    public function upload(UploadDocumentRequest $request): JsonResponse
    {
        $document = $this->documentService->upload(
            $request->validated('pendaftaran_id'),
            $request->validated('tipe_dokumen'),
            $request->file('file')
        );

        return response()->json([
            'success' => true,
            'message' => 'Dokumen berhasil diupload.',
            'data' => [
                'id' => $document->id,
                'tipe_dokumen' => $document->tipe_dokumen,
                'original_name' => $document->original_name,
                'file_size' => $document->file_size_formatted,
            ],
        ]);
    }

    public function download(int $id, Request $request)
    {
        $document = ApplicationDocument::findOrFail($id);

        // Authorization check
        $user = $request->user();
        $pendaftaran = $document->pendaftaran;

        if ($user->isApplicant() && $pendaftaran->user_id !== $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'Akses ditolak.',
            ], 403);
        }

        return $this->documentService->download($document);
    }

    public function preview(int $id, Request $request)
    {
        // Validate signed URL
        if (! $request->hasValidSignature()) {
            abort(403, 'Link tidak valid atau sudah kadaluarsa.');
        }

        $document = ApplicationDocument::findOrFail($id);

        return $this->documentService->download($document);
    }
}
