<?php

namespace Tests\Feature;

use App\Models\Bidang;
use App\Models\CompletionRequest;
use App\Models\Pendaftaran;
use App\Models\ProgressDocumentation;
use App\Models\RegistrationMember;
use App\Models\User;
use App\Repositories\PendaftaranRepository;
use App\Services\PklCompletionService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PklCompletionLifecycleTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('local');
        Storage::fake('public');
        Http::fake();
    }

    public function test_admin_can_load_application_list_with_completion_relations(): void
    {
        [$application] = $this->makePklApplication();
        $admin = User::factory()->create(['role' => 'admin']);

        Sanctum::actingAs($admin);

        $this->getJson('/api/v1/applications')
            ->assertOk()
            ->assertJsonPath('data.0.id', $application->id)
            ->assertJsonPath('data.0.completion_request', null)
            ->assertJsonPath('data.0.completion_certificate', null);
    }

    public function test_applicant_can_submit_report_and_admin_approval_completes_group_and_releases_all_slots(): void
    {
        [$application, $owner, $division] = $this->makePklApplication(groupSize: 2, remainingQuota: 5);
        $admin = User::factory()->create(['role' => 'admin']);

        Sanctum::actingAs($owner);
        $this->postJson("/api/v1/applications/{$application->id}/completion-requests", [
            'report' => UploadedFile::fake()->create('laporan-akhir.pdf', 500, 'application/pdf'),
            'note' => 'Laporan kegiatan selesai.',
        ])->assertCreated()
            ->assertJsonPath('data.status', CompletionRequest::STATUS_PENDING);
        $this->assertDatabaseHas('notifications', [
            'user_id' => $admin->id,
            'type' => 'completion_requested',
        ]);

        $completionRequest = CompletionRequest::firstOrFail();
        Storage::disk('local')->assertExists($completionRequest->report_path);
        $this->assertSame(Pendaftaran::STATUS_DITERIMA, $application->fresh()->status);

        Sanctum::actingAs($admin);
        $this->patchJson("/api/v1/applications/{$application->id}/completion-requests/{$completionRequest->id}", [
            'status' => CompletionRequest::STATUS_APPROVED,
            'review_note' => 'Laporan disetujui.',
        ])->assertOk()
            ->assertJsonPath('data.status', Pendaftaran::STATUS_SELESAI);

        $this->assertSame(Pendaftaran::STATUS_SELESAI, $application->fresh()->status);
        $this->assertNotNull($application->fresh()->completed_at);
        $this->assertSame(8, $division->fresh()->sisa_kuota);
        $this->assertDatabaseHas('pendaftaran_riwayat', [
            'pendaftaran_id' => $application->id,
            'status_sebelumnya' => Pendaftaran::STATUS_DITERIMA,
            'status_baru' => Pendaftaran::STATUS_SELESAI,
        ]);
        $this->assertDatabaseHas('completion_requests', [
            'id' => $completionRequest->id,
            'status' => CompletionRequest::STATUS_APPROVED,
            'reviewed_by' => $admin->id,
        ]);
        $this->assertDatabaseHas('notifications', [
            'user_id' => $owner->id,
            'type' => 'completion_completed',
        ]);
    }

    public function test_admin_can_manually_complete_with_or_without_report_and_requirement_is_enforced(): void
    {
        [$application] = $this->makePklApplication();
        $admin = User::factory()->create(['role' => 'admin']);
        Sanctum::actingAs($admin);

        $this->patchJson("/api/v1/applications/{$application->id}/completion", [
            'require_report' => true,
        ])->assertUnprocessable();

        $this->patchJson("/api/v1/applications/{$application->id}/completion", [
            'require_report' => false,
            'note' => 'Dikonfirmasi langsung oleh admin.',
        ])->assertOk()
            ->assertJsonPath('data.status', Pendaftaran::STATUS_SELESAI);
    }

    public function test_automatic_policy_waits_for_pending_review_by_default_and_supports_application_overrides(): void
    {
        [$pendingApplication] = $this->makePklApplication(endDate: today()->subDay()->toDateString());
        $pendingApplication->completionRequests()->create([
            'requested_by' => $pendingApplication->user_id,
            'status' => CompletionRequest::STATUS_PENDING,
            'report_path' => 'completion-reports/pending.pdf',
            'report_original_name' => 'pending.pdf',
            'report_mime_type' => 'application/pdf',
            'report_file_size' => 100,
            'requested_at' => now(),
        ]);

        $service = app(PklCompletionService::class);
        $this->assertFalse($service->completeAutomatically($pendingApplication->id));
        $this->assertSame(Pendaftaran::STATUS_DITERIMA, $pendingApplication->fresh()->status);

        $pendingApplication->update(['completion_automation_policy' => 'auto_without_evidence']);
        $this->assertTrue($service->completeAutomatically($pendingApplication->id));
        $this->assertSame(Pendaftaran::STATUS_SELESAI, $pendingApplication->fresh()->status);
        $this->assertSame(CompletionRequest::STATUS_AUTOMATIC, $pendingApplication->latestCompletionRequest()->first()->status);

        [$reportRequiredApplication] = $this->makePklApplication(endDate: today()->subDay()->toDateString());
        $reportRequiredApplication->update(['completion_automation_policy' => 'auto_if_report_submitted']);
        $this->assertFalse($service->completeAutomatically($reportRequiredApplication->id));

        Storage::disk('local')->put('completion-reports/report-required.pdf', 'report');
        $reportRequiredApplication->completionRequests()->create([
            'requested_by' => $reportRequiredApplication->user_id,
            'status' => CompletionRequest::STATUS_REJECTED,
            'report_path' => 'completion-reports/report-required.pdf',
            'report_original_name' => 'report-required.pdf',
            'report_mime_type' => 'application/pdf',
            'report_file_size' => 100,
            'requested_at' => now(),
        ]);
        $this->assertTrue($service->completeAutomatically($reportRequiredApplication->id));
    }

    public function test_automatic_completion_waits_until_the_day_after_end_date(): void
    {
        [$application] = $this->makePklApplication(endDate: today()->toDateString());
        $service = app(PklCompletionService::class);

        $this->assertFalse($service->completeAutomatically($application->id));
        $this->assertSame(Pendaftaran::STATUS_DITERIMA, $application->fresh()->status);

        $application->update(['tgl_selesai' => today()->subDay()->toDateString()]);
        $this->assertTrue($service->completeAutomatically($application->id));
        $this->assertSame(Pendaftaran::STATUS_SELESAI, $application->fresh()->status);
    }

    public function test_certificate_can_be_issued_to_every_group_member_and_downloaded_by_owner(): void
    {
        [$application, $owner] = $this->makePklApplication(groupSize: 2, status: Pendaftaran::STATUS_SELESAI);
        $application->user->profile()->create([
            'nama_lengkap' => 'Ketua PKL',
            'nik_nisn_nim' => 'NIM-KETUA',
            'institusi' => 'Kampus',
            'jurusan' => 'Informatika',
            'no_whatsapp' => '08123456789',
        ]);
        $admin = User::factory()->create(['role' => 'admin']);

        Sanctum::actingAs($admin);
        $this->postJson("/api/v1/applications/{$application->id}/completion-certificate", [
            'recipient_scope' => 'all',
            'signatory_name' => 'Nama Pejabat',
            'signatory_title' => 'Kepala Dinas',
        ])->assertOk()
            ->assertJsonPath('data.recipient_scope', 'all');

        $certificate = $application->completionCertificate()->firstOrFail();
        Storage::disk('local')->assertExists($certificate->file_path);

        Sanctum::actingAs($owner);
        $this->get("/api/v1/applications/{$application->id}/completion-certificate/download")
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');
    }

    public function test_completed_applicant_can_start_a_new_application_and_cannot_cancel_old_one(): void
    {
        [$application, $owner] = $this->makePklApplication(status: Pendaftaran::STATUS_SELESAI);
        $repository = app(PendaftaranRepository::class);

        $this->assertFalse($repository->hasActiveApplication($owner->id));
        Sanctum::actingAs($owner);
        $this->putJson("/api/v1/applications/{$application->id}/cancel")
            ->assertUnprocessable();
    }

    public function test_completed_application_progress_is_readable_but_not_mutable_by_applicant(): void
    {
        [$application, $owner] = $this->makePklApplication(status: Pendaftaran::STATUS_SELESAI);
        $progress = ProgressDocumentation::create([
            'pendaftaran_id' => $application->id,
            'user_id' => $owner->id,
            'title' => 'Kegiatan PKL',
            'activity_date' => today()->subDay()->toDateString(),
            'file_path' => 'progress_docs/'.$application->id.'/progress.pdf',
            'file_type' => 'pdf',
            'original_name' => 'progress.pdf',
            'mime_type' => 'application/pdf',
            'file_size' => 100,
        ]);
        Storage::disk('public')->put($progress->file_path, 'progress');

        Sanctum::actingAs($owner);
        $this->getJson("/api/v1/applications/{$application->id}/progress")
            ->assertOk()
            ->assertJsonPath('data.0.id', $progress->id);

        $this->putJson("/api/v1/progress/{$progress->id}", [
            'title' => 'Judul diubah',
            'activity_date' => today()->toDateString(),
        ])->assertUnprocessable();

        $this->deleteJson("/api/v1/progress/{$progress->id}")
            ->assertUnprocessable();

        $this->assertDatabaseHas('progress_documentations', [
            'id' => $progress->id,
            'title' => 'Kegiatan PKL',
        ]);
    }

    public function test_applicant_cannot_access_admin_completion_actions_or_settings(): void
    {
        [$application, $owner] = $this->makePklApplication();
        Sanctum::actingAs($owner);

        $this->patchJson("/api/v1/applications/{$application->id}/completion")
            ->assertForbidden();
        $this->getJson('/api/v1/admin/completion-settings')
            ->assertForbidden();
    }

    private function makePklApplication(
        int $groupSize = 0,
        int $remainingQuota = 5,
        string $status = Pendaftaran::STATUS_DITERIMA,
        ?string $endDate = null
    ): array {
        $user = User::factory()->create(['role' => 'user']);
        $division = Bidang::create([
            'nama_bidang' => 'Pengembangan Sistem',
            'kuota_maksimal' => 10,
            'sisa_kuota' => $remainingQuota,
            'is_active' => true,
        ]);
        $application = Pendaftaran::create([
            'user_id' => $user->id,
            'bidang_id' => $division->id,
            'nomor_registrasi' => 'PKL-TEST-'.str_pad((string) (Pendaftaran::count() + 1), 4, '0', STR_PAD_LEFT),
            'tgl_mulai' => today()->subMonth()->toDateString(),
            'tgl_selesai' => $endDate ?? today()->addMonth()->toDateString(),
            'status' => $status,
            'registration_type' => $groupSize > 0 ? 'group' : 'individual',
            'group_name' => $groupSize > 0 ? 'Kelompok Uji' : null,
        ]);

        for ($index = 0; $index < $groupSize; $index++) {
            RegistrationMember::create([
                'pendaftaran_id' => $application->id,
                'name' => "Anggota {$index}",
                'nim' => "NIM-{$index}",
                'role' => RegistrationMember::ROLE_MEMBER,
            ]);
        }

        return [$application, $user, $division];
    }
}
