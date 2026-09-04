<?php

namespace App\Services;

use App\Models\ApplicationDocument;
use App\Repositories\DocumentRepository;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

class DocumentService
{
    public function __construct(
        protected DocumentRepository $documentRepository
    ) {}

    /**
     * Upload a document for an application.
     */
    public function upload(int $pendaftaranId, string $type, UploadedFile $file): ApplicationDocument
    {
        // Generate secure file path
        $filename = Str::uuid() . '.' . $file->getClientOriginalExtension();
        $path = "documents/{$pendaftaranId}/{$filename}";

        // Store file in private storage
        Storage::disk('local')->put($path, file_get_contents($file));

        // Create or update document record
        return $this->documentRepository->updateOrCreate($pendaftaranId, $type, [
            'file_path' => $path,
            'original_name' => $file->getClientOriginalName(),
            'file_size' => $file->getSize(),
            'mime_type' => $file->getMimeType(),
        ]);
    }

    /**
     * Download a document (streamed response).
     */
    public function download(ApplicationDocument $document): StreamedResponse
    {
        if (!Storage::disk('local')->exists($document->file_path)) {
            abort(404, 'Dokumen tidak ditemukan.');
        }

        return Storage::disk('local')->download(
            $document->file_path,
            $document->original_name
        );
    }

    /**
     * Generate a temporary signed URL for document preview.
     */
    public function getTemporaryUrl(ApplicationDocument $document): string
    {
        // For local storage, we create a signed route
        return url()->temporarySignedRoute(
            'documents.preview',
            now()->addMinutes(30),
            ['document' => $document->id]
        );
    }

    /**
     * Delete document file and record.
     */
    public function delete(ApplicationDocument $document): bool
    {
        if (Storage::disk('local')->exists($document->file_path)) {
            Storage::disk('local')->delete($document->file_path);
        }

        return $this->documentRepository->delete($document);
    }

    /**
     * Delete all documents for an application.
     */
    public function deleteByPendaftaran(int $pendaftaranId): void
    {
        $documents = $this->documentRepository->getByPendaftaran($pendaftaranId);

        foreach ($documents as $document) {
            $this->delete($document);
        }
    }

    /**
     * Validate file type and size.
     */
    public static function getValidationRules(): array
    {
        return [
            'file' => [
                'required',
                'file',
                'max:5120', // 5MB
                'mimes:pdf,jpg,jpeg,png',
            ],
        ];
    }
}
