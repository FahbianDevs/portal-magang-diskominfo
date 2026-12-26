<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LandingPageContent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class LandingPageController extends Controller
{
    /**
     * Public: Get all active landing page contents as key-value pairs.
     */
    public function index(): JsonResponse
    {
        $contents = LandingPageContent::active()
            ->ordered()
            ->get()
            ->mapWithKeys(function ($item) {
                return [$item->section_key => $item->decoded_content];
            });

        return response()->json([
            'success' => true,
            'data' => $contents,
        ]);
    }

    /**
     * Admin: Get all landing page sections (including inactive).
     */
    public function adminIndex(): JsonResponse
    {
        $sections = LandingPageContent::ordered()
            ->with('updater:id,email')
            ->get()
            ->map(fn ($item) => [
                'id' => $item->id,
                'section_key' => $item->section_key,
                'section_type' => $item->section_type,
                'content' => $item->decoded_content,
                'raw_content' => $item->content,
                'is_active' => $item->is_active,
                'sort_order' => $item->sort_order,
                'updated_by' => $item->updater?->email ?? 'Sistem',
                'updated_at' => $item->updated_at?->toISOString(),
            ]);

        return response()->json([
            'success' => true,
            'data' => $sections,
        ]);
    }

    /**
     * Admin: Update content of a section.
     */
    public function update(Request $request, string $key): JsonResponse
    {
        $section = LandingPageContent::where('section_key', $key)->firstOrFail();

        $request->validate([
            'content' => 'required',
            'is_active' => 'nullable|boolean',
        ]);

        $contentVal = $request->input('content');
        if (is_array($contentVal) || is_object($contentVal)) {
            $contentVal = json_encode($contentVal);
        }

        $section->update([
            'content' => $contentVal,
            'is_active' => $request->boolean('is_active', $section->is_active),
            'updated_by' => $request->user()->id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Konten landing page berhasil diperbarui.',
            'data' => [
                'id' => $section->id,
                'section_key' => $section->section_key,
                'section_type' => $section->section_type,
                'content' => $section->decoded_content,
                'is_active' => $section->is_active,
            ],
        ]);
    }

    /**
     * Admin: Update all landing page content at once.
     */
    public function updateAll(Request $request): JsonResponse
    {
        $fields = [
            'hero_title', 'hero_subtitle', 'about_title', 'about_content',
            'announcement_title', 'announcement_content', 'features',
        ];

        foreach ($fields as $field) {
            if ($request->has($field)) {
                $content = $request->input($field);
                if ($field === 'features' && is_string($content)) {
                    $content = $content; // json string from frontend
                }
                LandingPageContent::updateOrCreate(
                    ['section_key' => $field],
                    [
                        'content' => $content,
                        'section_type' => $field === 'features' ? 'json' : 'text',
                        'is_active' => true,
                        'updated_by' => $request->user()->id,
                    ]
                );
            }
        }

        if ($request->hasFile('hero_image_file')) {
            $file = $request->file('hero_image_file');
            $filename = 'hero_'.Str::random(12).'.'.strtolower($file->getClientOriginalExtension());
            $path = $file->storeAs('landing_images', $filename, 'public');
            $url = asset('storage/'.$path);

            LandingPageContent::updateOrCreate(
                ['section_key' => 'hero_image'],
                ['content' => $url, 'section_type' => 'image', 'is_active' => true, 'updated_by' => $request->user()->id]
            );
        }

        return response()->json([
            'success' => true,
            'message' => 'Konten beranda berhasil diperbarui secara massal.',
        ]);
    }

    /**
     * Admin: Toggle is_active status of a section.
     */
    public function toggle(Request $request, string $key): JsonResponse
    {
        $section = LandingPageContent::where('section_key', $key)->firstOrFail();

        $section->update([
            'is_active' => ! $section->is_active,
            'updated_by' => $request->user()->id,
        ]);

        return response()->json([
            'success' => true,
            'message' => $section->is_active ? 'Bagian diaktifkan.' : 'Bagian dinonaktifkan.',
            'data' => [
                'section_key' => $section->section_key,
                'is_active' => $section->is_active,
            ],
        ]);
    }

    /**
     * Admin: Upload image for landing page use.
     */
    public function uploadImage(Request $request): JsonResponse
    {
        $request->validate([
            'image' => 'required|image|mimes:jpg,jpeg,png,webp,svg|max:5120',
        ], [
            'image.required' => 'File gambar wajib diunggah.',
            'image.image' => 'File harus berupa gambar.',
            'image.max' => 'Ukuran maksimal gambar adalah 5 MB.',
        ]);

        $file = $request->file('image');
        $filename = 'landing_'.Str::random(12).'.'.strtolower($file->getClientOriginalExtension());
        $path = $file->storeAs('landing_images', $filename, 'public');

        return response()->json([
            'success' => true,
            'message' => 'Gambar berhasil diunggah.',
            'url' => asset('storage/'.$path),
            'path' => $path,
        ]);
    }
}
