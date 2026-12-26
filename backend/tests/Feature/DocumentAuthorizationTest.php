<?php

namespace Tests\Feature;

use App\Models\Bidang;
use App\Models\Pendaftaran;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DocumentAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    public function test_applicant_cannot_upload_document_to_another_application(): void
    {
        Storage::fake('local');

        $owner = User::factory()->create(['role' => 'user']);
        $attacker = User::factory()->create(['role' => 'user']);
        $bidang = Bidang::create([
            'nama_bidang' => 'Pengembangan Sistem',
            'kuota_maksimal' => 10,
            'sisa_kuota' => 10,
            'is_active' => true,
        ]);
        $application = Pendaftaran::create([
            'user_id' => $owner->id,
            'bidang_id' => $bidang->id,
            'nomor_registrasi' => 'PKL-TEST-0001',
            'tgl_mulai' => '2026-01-01',
            'tgl_selesai' => '2026-03-01',
            'status' => Pendaftaran::STATUS_MENUNGGU,
        ]);

        Sanctum::actingAs($attacker);

        $response = $this->postJson('/api/v1/documents/upload', [
            'pendaftaran_id' => $application->id,
            'tipe_dokumen' => 'cv',
            'file' => UploadedFile::fake()->create('cv.pdf', 100, 'application/pdf'),
        ]);

        $response->assertForbidden()
            ->assertJson([
                'success' => false,
                'message' => 'Akses ditolak.',
            ]);
    }
}
