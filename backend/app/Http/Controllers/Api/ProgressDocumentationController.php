<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Pendaftaran;
use App\Models\ProgressDocumentation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ProgressDocumentationController extends Controller
{
    /**
     * List user's progress documentations for a specific application.
     */
    public function index(Request $request, int $applicationId): JsonResponse
    {
        $pendaftaran = Pendaftaran::findOrFail($applicationId);
        $user = $request->user();

        if ($user->role !== 'admin' && $pendaftaran->user_id !== $user->id) {
            return response()->json(['success' => false, 'message' => 'Unauthorized.'], 403);
        }

        $docs = ProgressDocumentation::with('user:id,email')
            ->where('pendaftaran_id', $pendaftaran->id)
            ->orderBy('activity_date', 'desc')
            ->orderBy('id', 'desc')
            ->get()
            ->map(fn ($doc) => [
                'id' => $doc->id,
                'pendaftaran_id' => $doc->pendaftaran_id,
                'user_id' => $doc->user_id,
                'title' => $doc->title,
                'description' => $doc->description,
                'activity_date' => $doc->activity_date->format('Y-m-d'),
                'file_url' => $doc->file_url,
                'file_type' => $doc->file_type,
                'original_name' => $doc->original_name,
                'file_size' => $doc->file_size_formatted,
                'admin_comment' => $doc->admin_comment,
                'status' => $doc->status,
                'created_at' => $doc->created_at?->toISOString(),
            ]);

        return response()->json([
            'success' => true,
            'data' => $docs,
        ]);
    }

    /**
     * Upload new progress documentation (applicant only).
     */
    public function store(Request $request, int $applicationId): JsonResponse
    {
        $pendaftaran = Pendaftaran::findOrFail($applicationId);
        $user = $request->user();

        if ($pendaftaran->user_id !== $user->id) {
            return response()->json(['success' => false, 'message' => 'Unauthorized.'], 403);
        }

        if ($pendaftaran->status !== Pendaftaran::STATUS_DITERIMA) {
            return response()->json([
                'success' => false,
                'message' => 'Dokumentasi progress hanya dapat diupload pada pendaftaran yang Diterima.',
            ], 422);
        }

        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'activity_date' => 'required|date',
            'file' => 'required|file|max:10240|mimes:jpg,jpeg,png,pdf',
        ], [
            'file.required' => 'File dokumentasi wajib diunggah.',
            'file.max' => 'Ukuran file maksimal 10 MB.',
            'file.mimes' => 'File harus berupa foto (JPG/PNG) atau dokumen PDF.',
        ]);

        $file = $request->file('file');
        $ext = strtolower($file->getClientOriginalExtension());
        $fileType = in_array($ext, ['jpg', 'jpeg', 'png']) ? 'image' : 'pdf';

        $filename = 'progress_'.$pendaftaran->id.'_'.Str::random(10).'.'.$ext;
        $path = $file->storeAs('progress_docs/'.$pendaftaran->id, $filename, 'public');

        $doc = ProgressDocumentation::create([
            'pendaftaran_id' => $pendaftaran->id,
            'user_id' => $user->id,
            'title' => $request->input('title'),
            'description' => $request->input('description'),
            'activity_date' => $request->input('activity_date'),
            'file_path' => $path,
            'file_type' => $fileType,
            'original_name' => $file->getClientOriginalName(),
            'mime_type' => $file->getMimeType() ?? 'application/octet-stream',
            'file_size' => $file->getSize(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Dokumentasi kegiatan berhasil disimpan.',
            'data' => [
                'id' => $doc->id,
                'pendaftaran_id' => $doc->pendaftaran_id,
                'title' => $doc->title,
                'description' => $doc->description,
                'activity_date' => $doc->activity_date->format('Y-m-d'),
                'file_url' => $doc->file_url,
                'file_type' => $doc->file_type,
                'original_name' => $doc->original_name,
                'file_size' => $doc->file_size_formatted,
                'admin_comment' => $doc->admin_comment,
                'status' => $doc->status,
                'created_at' => $doc->created_at?->toISOString(),
            ],
        ], 201);
    }

    /**
     * Update progress documentation title/description/date.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $doc = ProgressDocumentation::findOrFail($id);
        $user = $request->user();

        if ($user->role !== 'admin' && $doc->user_id !== $user->id) {
            return response()->json(['success' => false, 'message' => 'Unauthorized.'], 403);
        }

        if (
            $user->role !== 'admin' &&
            $doc->pendaftaran?->status === Pendaftaran::STATUS_SELESAI
        ) {
            return response()->json([
                'success' => false,
                'message' => 'Dokumentasi PKL yang telah selesai tidak dapat diubah.',
            ], 422);
        }

        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'activity_date' => 'required|date',
        ]);

        $doc->update($request->only(['title', 'description', 'activity_date']));

        return response()->json([
            'success' => true,
            'message' => 'Dokumentasi berhasil diperbarui.',
            'data' => [
                'id' => $doc->id,
                'title' => $doc->title,
                'description' => $doc->description,
                'activity_date' => $doc->activity_date->format('Y-m-d'),
            ],
        ]);
    }

    /**
     * Delete progress documentation.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $doc = ProgressDocumentation::findOrFail($id);
        $user = $request->user();

        if ($user->role !== 'admin' && $doc->user_id !== $user->id) {
            return response()->json(['success' => false, 'message' => 'Unauthorized.'], 403);
        }

        if (
            $user->role !== 'admin' &&
            $doc->pendaftaran?->status === Pendaftaran::STATUS_SELESAI
        ) {
            return response()->json([
                'success' => false,
                'message' => 'Dokumentasi PKL yang telah selesai tidak dapat dihapus.',
            ], 422);
        }

        if (Storage::disk('public')->exists($doc->file_path)) {
            Storage::disk('public')->delete($doc->file_path);
        }

        $doc->delete();

        return response()->json([
            'success' => true,
            'message' => 'Dokumentasi berhasil dihapus.',
        ]);
    }

    /**
     * Admin: List all progress documentations across all applicants.
     */
    public function adminIndex(Request $request): JsonResponse
    {
        $query = ProgressDocumentation::with([
            'user.profile',
            'pendaftaran:id,nomor_registrasi,bidang_id,registration_type,group_name',
            'pendaftaran.bidang:id,nama_bidang',
            'pendaftaran.members',
        ]);

        if ($request->filled('pendaftaran_id')) {
            $query->where('pendaftaran_id', $request->input('pendaftaran_id'));
        }

        if ($request->filled('bidang_id')) {
            $query->whereHas('pendaftaran', fn ($q) => $q->where('bidang_id', $request->input('bidang_id')));
        }

        $docs = $query->orderBy('activity_date', 'desc')
            ->orderBy('id', 'desc')
            ->get()
            ->map(fn ($doc) => [
                'id' => $doc->id,
                'pendaftaran_id' => $doc->pendaftaran_id,
                'nomor_registrasi' => $doc->pendaftaran?->nomor_registrasi,
                'bidang' => $doc->pendaftaran?->bidang?->nama_bidang,
                'registration_type' => $doc->pendaftaran?->registration_type ?? 'individual',
                'group_name' => $doc->pendaftaran?->group_name,
                'members_count' => $doc->pendaftaran?->members?->count() ?? 1,
                'user' => [
                    'id' => $doc->user_id,
                    'email' => $doc->user?->email,
                    'nama_lengkap' => $doc->user?->profile?->nama_lengkap,
                    'institusi' => $doc->user?->profile?->institusi,
                ],
                'title' => $doc->title,
                'description' => $doc->description,
                'activity_date' => $doc->activity_date->format('Y-m-d'),
                'file_url' => $doc->file_url,
                'file_type' => $doc->file_type,
                'original_name' => $doc->original_name,
                'file_size' => $doc->file_size_formatted,
                'admin_comment' => $doc->admin_comment,
                'status' => $doc->status,
                'created_at' => $doc->created_at?->toISOString(),
            ]);

        return response()->json([
            'success' => true,
            'data' => $docs,
        ]);
    }

    /**
     * Admin: Update status and comment on a progress documentation.
     */
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $doc = ProgressDocumentation::findOrFail($id);

        $request->validate([
            'status' => 'required|in:menunggu_verifikasi,disetujui,revisi',
            'catatan_admin' => 'nullable|string|max:1000',
        ]);

        $doc->update([
            'status' => $request->input('status'),
            'admin_comment' => $request->input('catatan_admin', $doc->admin_comment),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Status laporan berhasil diperbarui.',
            'data' => [
                'id' => $doc->id,
                'status' => $doc->status,
                'admin_comment' => $doc->admin_comment,
            ],
        ]);
    }
}
