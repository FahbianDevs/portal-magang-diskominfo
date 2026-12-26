<?php

namespace Tests\Feature;

use App\Jobs\CleanupRejectedApplicationsJob;
use App\Models\AcceptanceLetter;
use App\Models\ApplicationDocument;
use App\Models\Bidang;
use App\Models\Pendaftaran;
use App\Models\ProgressDocumentation;
use App\Models\User;
use App\Repositories\PendaftaranRepository;
use App\Services\DocumentService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CleanupRejectedApplicationsTest extends TestCase
{
    use RefreshDatabase;

    public function test_cleanup_removes_rejected_application_and_all_related_files(): void
    {
        Storage::fake('local');
        Storage::fake('public');
        config(['retention.data_retention_days' => 180]);

        $user = User::factory()->create(['role' => 'user']);
        $bidang = Bidang::create([
            'nama_bidang' => 'Pengembangan Sistem',
            'kuota_maksimal' => 10,
            'sisa_kuota' => 10,
            'is_active' => true,
        ]);
        $application = Pendaftaran::create([
            'user_id' => $user->id,
            'bidang_id' => $bidang->id,
            'nomor_registrasi' => 'PKL-202612-0001',
            'tgl_mulai' => '2026-01-01',
            'tgl_selesai' => '2026-03-01',
            'status' => Pendaftaran::STATUS_DITOLAK,
        ]);
        $application->updated_at = now()->subDays(181);
        $application->save();

        ApplicationDocument::create([
            'pendaftaran_id' => $application->id,
            'tipe_dokumen' => ApplicationDocument::TYPE_CV,
            'file_path' => 'documents/cv.pdf',
            'original_name' => 'cv.pdf',
            'file_size' => 100,
            'mime_type' => 'application/pdf',
        ]);
        ProgressDocumentation::create([
            'pendaftaran_id' => $application->id,
            'user_id' => $user->id,
            'title' => 'Dokumentasi Lama',
            'activity_date' => '2026-01-01',
            'file_path' => 'progress_docs/progress.pdf',
            'file_type' => 'pdf',
            'original_name' => 'progress.pdf',
            'mime_type' => 'application/pdf',
            'file_size' => 100,
        ]);
        AcceptanceLetter::create([
            'pendaftaran_id' => $application->id,
            'nomor_surat' => '001/DISKOMINFO/PKL/I/2026',
            'file_path' => 'acceptance_letters/letter.pdf',
        ]);

        Storage::disk('local')->put('documents/cv.pdf', 'cv');
        Storage::disk('public')->put('progress_docs/progress.pdf', 'progress');
        Storage::disk('public')->put('acceptance_letters/letter.pdf', 'letter');

        $job = new CleanupRejectedApplicationsJob;
        $job->handle(
            app(PendaftaranRepository::class),
            app(DocumentService::class)
        );

        $this->assertDatabaseMissing('pendaftaran', ['id' => $application->id]);
        Storage::disk('local')->assertMissing('documents/cv.pdf');
        Storage::disk('public')->assertMissing('progress_docs/progress.pdf');
        Storage::disk('public')->assertMissing('acceptance_letters/letter.pdf');
    }
}
