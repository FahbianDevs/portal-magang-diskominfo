<?php

namespace App\Services;

use App\Models\Pendaftaran;
use App\Models\PendaftaranRiwayat;
use App\Models\RegistrationMember;
use App\Models\AcceptanceLetter;
use App\Models\User;

use App\Repositories\PendaftaranRepository;
use App\Repositories\BidangRepository;
use App\Repositories\DocumentRepository;

use App\Jobs\SendEmailJob;

use App\Mail\ApplicationSubmittedMail;
use App\Mail\ApplicationAcceptedMail;
use App\Mail\ApplicationRejectedMail;

use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ApplicationService
{
    public function __construct(
        protected PendaftaranRepository $pendaftaranRepository,
        protected BidangRepository $bidangRepository,
        protected DocumentRepository $documentRepository,
        protected QuotaService $quotaService,
        protected NotificationService $notificationService,
        protected ActivityLogService $activityLogService,
        protected AcceptanceLetterService $acceptanceLetterService
    ) {}

    /*
    |--------------------------------------------------------------------------
    | HITUNG JUMLAH PESERTA DARI FORM
    |--------------------------------------------------------------------------
    |
    | Individual:
    | 1 orang = 1 slot.
    |
    | Group:
    | Ketua + seluruh anggota.
    |
    | Contoh:
    | Ketua + 3 anggota = 4 slot.
    |
    */

    protected function calculateRequestedParticipantCount(
        array $data
    ): int {
        $registrationType =
            $data['registration_type'] ?? 'individual';

        if ($registrationType !== 'group') {
            return 1;
        }

        $members =
            $data['members'] ?? [];

        if (!is_array($members)) {
            $members = [];
        }

        /*
         * Ketua kelompok selalu dihitung 1.
         */
        return 1 + count($members);
    }

    /*
    |--------------------------------------------------------------------------
    | HITUNG JUMLAH PESERTA DARI PENDAFTARAN
    |--------------------------------------------------------------------------
    |
    | Digunakan ketika admin menerima, menolak,
    | meminta revisi, atau membatalkan pengajuan.
    |
    */

    protected function getParticipantCount(
        Pendaftaran $pendaftaran
    ): int {
        /*
         * Individual selalu satu orang.
         */
        if (!$pendaftaran->isGroup()) {
            return 1;
        }

        /*
         * Untuk kelompok, RegistrationMember sudah berisi:
         *
         * - Ketua
         * - Anggota lainnya
         */
        $memberCount =
            RegistrationMember::where(
                'pendaftaran_id',
                $pendaftaran->id
            )->count();

        /*
         * Minimal tetap satu untuk mencegah nilai 0
         * jika data anggota lama bermasalah.
         */
        return max(
            1,
            $memberCount
        );
    }

    /*
    |--------------------------------------------------------------------------
    | VALIDASI KUOTA
    |--------------------------------------------------------------------------
    */

    protected function validateQuota(
        $bidang,
        int $requiredSlots
    ): void {
        if (!$bidang) {
            throw ValidationException::withMessages([
                'bidang_id' => [
                    'Bidang tidak ditemukan.',
                ],
            ]);
        }

        $remainingQuota =
            (int) ($bidang->sisa_kuota ?? 0);

        if ($remainingQuota < $requiredSlots) {
            throw ValidationException::withMessages([
                'bidang_id' => [
                    "Sisa kuota bidang hanya {$remainingQuota} slot, sedangkan pengajuan membutuhkan {$requiredSlots} slot.",
                ],
            ]);
        }
    }

    /*
    |--------------------------------------------------------------------------
    | SUBMIT APPLICATION
    |--------------------------------------------------------------------------
    */

    public function submit(
        User $user,
        array $data
    ): Pendaftaran {
        /*
         * Cegah user memiliki dua pengajuan aktif.
         */
        if (
            $this->pendaftaranRepository
                ->hasActiveApplication(
                    $user->id
                )
        ) {
            throw ValidationException::withMessages([
                'application' => [
                    'Anda sudah memiliki pendaftaran yang aktif.',
                ],
            ]);
        }

        /*
         * Hitung kebutuhan slot.
         */
        $requiredSlots =
            $this->calculateRequestedParticipantCount(
                $data
            );

        return DB::transaction(
            function () use (
                $user,
                $data,
                $requiredSlots
            ) {
                /*
                 * Lock bidang supaya aman dari
                 * pengajuan bersamaan.
                 */
                $bidang =
                    $this->bidangRepository
                        ->findByIdForUpdate(
                            $data['bidang_id']
                        );

                /*
                 * Periksa apakah kuota cukup untuk
                 * seluruh anggota kelompok.
                 */
                $this->validateQuota(
                    $bidang,
                    $requiredSlots
                );

                /*
                 * Buat pendaftaran.
                 */
                $pendaftaran =
                    $this->pendaftaranRepository
                        ->create([
                            'user_id' =>
                                $user->id,

                            'bidang_id' =>
                                $data['bidang_id'],

                            'nomor_registrasi' =>
                                Pendaftaran::generateRegistrationNumber(),

                            'tgl_mulai' =>
                                $data['tgl_mulai'],

                            'tgl_selesai' =>
                                $data['tgl_selesai'],

                            'status' =>
                                Pendaftaran::STATUS_MENUNGGU,

                            'registration_type' =>
                                $data['registration_type']
                                    ?? 'individual',

                            'group_name' =>
                                $data['group_name']
                                    ?? null,
                        ]);

                /*
                 * Simpan anggota kelompok.
                 */
                if ($pendaftaran->isGroup()) {

                    /*
                     * Ketua kelompok.
                     */
                    RegistrationMember::create([
                        'pendaftaran_id' =>
                            $pendaftaran->id,

                        'name' =>
                            $data['nama_lengkap']
                                ?? $user->profile?->nama_lengkap
                                ?? $user->email,

                        'nim' =>
                            $data['nik_nisn_nim']
                                ?? $user->profile?->nik_nisn_nim
                                ?? '-',

                        'email' =>
                            $user->email,

                        'phone' =>
                            $data['no_whatsapp']
                                ?? $data['no_telephone']
                                ?? $user->profile?->no_whatsapp,

                        'study_program' =>
                            $data['jurusan']
                                ?? $user->profile?->jurusan,

                        'role' =>
                            RegistrationMember::ROLE_LEADER,
                    ]);

                    /*
                     * Anggota lainnya.
                     */
                    foreach (
                        $data['members'] ?? []
                        as $member
                    ) {
                        RegistrationMember::create([
                            'pendaftaran_id' =>
                                $pendaftaran->id,

                            'name' =>
                                $member['name']
                                    ?? '',

                            'nim' =>
                                $member['nim']
                                    ?? '',

                            'email' =>
                                $member['email']
                                    ?? null,

                            'phone' =>
                                $member['phone']
                                    ?? null,

                            'study_program' =>
                                $member['study_program']
                                    ?? null,

                            'role' =>
                                RegistrationMember::ROLE_MEMBER,
                        ]);
                    }
                }

                /*
                 * Sinkronisasi profile pemohon.
                 */
                $profileData = [];

                if (!empty($data['nama_lengkap'])) {
                    $profileData['nama_lengkap'] =
                        $data['nama_lengkap'];
                }

                if (!empty($data['no_telephone'])) {
                    $profileData['no_whatsapp'] =
                        $data['no_telephone'];
                }

                if (!empty($data['no_whatsapp'])) {
                    $profileData['no_whatsapp'] =
                        $data['no_whatsapp'];
                }

                if (!empty($data['asal_instansi'])) {
                    $profileData['institusi'] =
                        $data['asal_instansi'];
                }

                if (!empty($data['institusi'])) {
                    $profileData['institusi'] =
                        $data['institusi'];
                }

                if (!empty($data['jurusan'])) {
                    $profileData['jurusan'] =
                        $data['jurusan'];
                }

                if (!empty($data['nik_nisn_nim'])) {
                    $profileData['nik_nisn_nim'] =
                        $data['nik_nisn_nim'];
                }

                if (!empty($data['alamat'])) {
                    $profileData['alamat'] =
                        $data['alamat'];
                }

                if (!empty($profileData)) {
                    $user
                        ->profile()
                        ->updateOrCreate(
                            [
                                'user_id' =>
                                    $user->id,
                            ],
                            $profileData
                        );
                }

                /*
                 * Riwayat.
                 */
                PendaftaranRiwayat::create([
                    'pendaftaran_id' =>
                        $pendaftaran->id,

                    'status_sebelumnya' =>
                        null,

                    'status_baru' =>
                        Pendaftaran::STATUS_MENUNGGU,

                    'catatan' =>
                        'Pendaftaran diajukan',

                    'changed_by' =>
                        $user->id,

                    'changed_at' =>
                        now(),
                ]);

                /*
                 * Email konfirmasi.
                 */
                SendEmailJob::dispatch(
                    new ApplicationSubmittedMail(
                        $user,
                        $pendaftaran
                    ),
                    $user->email
                );

                /*
                 * Notifikasi admin.
                 */
                $this->notificationService
                    ->notifyNewApplication(
                        $pendaftaran
                    );

                $this->broadcastApplicationSync(
                    $pendaftaran,
                    'application:created'
                );

                return $pendaftaran->load([
                    'bidang',
                    'documents',
                    'riwayat',
                    'members',
                ]);
            }
        );
    }

    /*
    |--------------------------------------------------------------------------
    | ACCEPT APPLICATION
    |--------------------------------------------------------------------------
    */

    public function accept(
        Pendaftaran $pendaftaran,
        ?string $notes = null,
        ?User $admin = null
    ): Pendaftaran {
        return DB::transaction(
            function () use (
                $pendaftaran,
                $notes,
                $admin
            ) {
                $previousStatus =
                    $pendaftaran->status;

                /*
                 * Hitung jumlah orang.
                 */
                $participantCount =
                    $this->getParticipantCount(
                        $pendaftaran
                    );

                /*
                 * Hindari kuota berkurang dua kali
                 * jika status diterima disimpan lagi.
                 */
                if (
                    $previousStatus !==
                    Pendaftaran::STATUS_DITERIMA
                ) {
                    $bidang =
                        $this->bidangRepository
                            ->findByIdForUpdate(
                                $pendaftaran->bidang_id
                            );

                    /*
                     * Pastikan kuota cukup.
                     */
                    $this->validateQuota(
                        $bidang,
                        $participantCount
                    );

                    /*
                     * Kurangi berdasarkan JUMLAH ORANG.
                     *
                     * Individual = 1
                     * Kelompok 4 orang = 4
                     */
                    $this->quotaService
                        ->decrementQuota(
                            $bidang,
                            $participantCount
                        );
                } else {
                    $bidang =
                        $this->bidangRepository
                            ->findByIdForUpdate(
                                $pendaftaran->bidang_id
                            );
                }

                /*
                 * Update status.
                 */
                $pendaftaran =
                    $this->pendaftaranRepository
                        ->update(
                            $pendaftaran,
                            [
                                'status' =>
                                    Pendaftaran::STATUS_DITERIMA,

                                'catatan_admin' =>
                                    $notes,
                            ]
                        );

                /*
                 * Riwayat.
                 */
                PendaftaranRiwayat::create([
                    'pendaftaran_id' =>
                        $pendaftaran->id,

                    'status_sebelumnya' =>
                        $previousStatus,

                    'status_baru' =>
                        Pendaftaran::STATUS_DITERIMA,

                    'catatan' =>
                        $notes
                            ?? "Pendaftaran diterima ({$participantCount} peserta)",

                    'changed_by' =>
                        $admin?->id,

                    'changed_at' =>
                        now(),
                ]);

                /*
                 * Generate surat penerimaan.
                 */
                try {
                    $this->acceptanceLetterService
                        ->generatePdf(
                            $pendaftaran
                        );
                } catch (\Throwable $e) {
                    AcceptanceLetter::firstOrCreate(
                        [
                            'pendaftaran_id' =>
                                $pendaftaran->id,
                        ],
                        [
                            'nomor_surat' =>
                                AcceptanceLetter::generateLetterNumber(),

                            'signatory_name' =>
                                'Kepala Dinas Komunikasi dan Informatika',

                            'signatory_title' =>
                                'Kepala Dinas',

                            'generated_at' =>
                                now(),
                        ]
                    );
                }

                /*
                 * Email penerimaan.
                 */
                $user =
                    $pendaftaran->user;

                SendEmailJob::dispatch(
                    new ApplicationAcceptedMail(
                        $user,
                        $pendaftaran
                    ),
                    $user->email
                );

                /*
                 * Notification.
                 */
                $this->notificationService
                    ->notifyApplicationAccepted(
                        $pendaftaran
                    );

                /*
                 * Broadcast perubahan kuota.
                 */
                $this->quotaService
                    ->broadcastQuotaUpdate(
                        $bidang->fresh()
                    );

                $this->broadcastApplicationSync(
                    $pendaftaran,
                    'application:updated'
                );

                /*
                 * Activity log.
                 */
                if ($admin) {
                    $this->activityLogService->log(
                        $admin,
                        'accept_application',
                        "Menerima pendaftaran {$pendaftaran->nomor_registrasi} ({$participantCount} peserta)"
                    );
                }

                return $pendaftaran
                    ->fresh()
                    ->load([
                        'bidang',
                        'documents',
                        'riwayat',
                        'members',
                    ]);
            }
        );
    }

    /*
    |--------------------------------------------------------------------------
    | REJECT
    |--------------------------------------------------------------------------
    */

    public function reject(
        Pendaftaran $pendaftaran,
        ?string $notes = null,
        ?User $admin = null
    ): Pendaftaran {
        return DB::transaction(
            function () use (
                $pendaftaran,
                $notes,
                $admin
            ) {
                $previousStatus =
                    $pendaftaran->status;

                /*
                 * Jika sebelumnya diterima,
                 * kembalikan seluruh slot peserta.
                 */
                if (
                    $previousStatus ===
                    Pendaftaran::STATUS_DITERIMA
                ) {
                    $participantCount =
                        $this->getParticipantCount(
                            $pendaftaran
                        );

                    $bidang =
                        $this->bidangRepository
                            ->findByIdForUpdate(
                                $pendaftaran->bidang_id
                            );

                    $this->quotaService
                        ->incrementQuota(
                            $bidang,
                            $participantCount
                        );

                    $this->quotaService
                        ->broadcastQuotaUpdate(
                            $bidang->fresh()
                        );
                }

                $pendaftaran =
                    $this->pendaftaranRepository
                        ->update(
                            $pendaftaran,
                            [
                                'status' =>
                                    Pendaftaran::STATUS_DITOLAK,

                                'catatan_admin' =>
                                    $notes,
                            ]
                        );

                PendaftaranRiwayat::create([
                    'pendaftaran_id' =>
                        $pendaftaran->id,

                    'status_sebelumnya' =>
                        $previousStatus,

                    'status_baru' =>
                        Pendaftaran::STATUS_DITOLAK,

                    'catatan' =>
                        $notes
                            ?? 'Pendaftaran ditolak',

                    'changed_by' =>
                        $admin?->id,

                    'changed_at' =>
                        now(),
                ]);

                $user =
                    $pendaftaran->user;

                SendEmailJob::dispatch(
                    new ApplicationRejectedMail(
                        $user,
                        $pendaftaran
                    ),
                    $user->email
                );

                $this->notificationService
                    ->notifyApplicationRejected(
                        $pendaftaran
                    );

                $this->broadcastApplicationSync(
                    $pendaftaran,
                    'application:updated'
                );

                if ($admin) {
                    $this->activityLogService->log(
                        $admin,
                        'reject_application',
                        "Menolak pendaftaran {$pendaftaran->nomor_registrasi}"
                    );
                }

                return $pendaftaran
                    ->fresh()
                    ->load([
                        'bidang',
                        'documents',
                        'riwayat',
                        'members',
                    ]);
            }
        );
    }

    /*
    |--------------------------------------------------------------------------
    | REQUEST REVISION
    |--------------------------------------------------------------------------
    */

    public function requestRevision(
        Pendaftaran $pendaftaran,
        ?string $notes = null,
        ?User $admin = null
    ): Pendaftaran {
        return DB::transaction(
            function () use (
                $pendaftaran,
                $notes,
                $admin
            ) {
                $previousStatus =
                    $pendaftaran->status;

                /*
                 * Jika sebelumnya diterima,
                 * kembalikan slot seluruh peserta.
                 */
                if (
                    $previousStatus ===
                    Pendaftaran::STATUS_DITERIMA
                ) {
                    $participantCount =
                        $this->getParticipantCount(
                            $pendaftaran
                        );

                    $bidang =
                        $this->bidangRepository
                            ->findByIdForUpdate(
                                $pendaftaran->bidang_id
                            );

                    $this->quotaService
                        ->incrementQuota(
                            $bidang,
                            $participantCount
                        );

                    $this->quotaService
                        ->broadcastQuotaUpdate(
                            $bidang->fresh()
                        );
                }

                $pendaftaran =
                    $this->pendaftaranRepository
                        ->update(
                            $pendaftaran,
                            [
                                'status' =>
                                    Pendaftaran::STATUS_REVISI,

                                'catatan_admin' =>
                                    $notes,
                            ]
                        );

                PendaftaranRiwayat::create([
                    'pendaftaran_id' =>
                        $pendaftaran->id,

                    'status_sebelumnya' =>
                        $previousStatus,

                    'status_baru' =>
                        Pendaftaran::STATUS_REVISI,

                    'catatan' =>
                        $notes
                            ?? 'Permintaan revisi dokumen',

                    'changed_by' =>
                        $admin?->id,

                    'changed_at' =>
                        now(),
                ]);

                $this->notificationService
                    ->notifyApplicationRevision(
                        $pendaftaran
                    );

                $this->broadcastApplicationSync(
                    $pendaftaran,
                    'application:updated'
                );

                if ($admin) {
                    $this->activityLogService->log(
                        $admin,
                        'request_revision',
                        "Meminta revisi pendaftaran {$pendaftaran->nomor_registrasi}"
                    );
                }

                return $pendaftaran
                    ->fresh()
                    ->load([
                        'bidang',
                        'documents',
                        'riwayat',
                        'members',
                    ]);
            }
        );
    }

    /*
    |--------------------------------------------------------------------------
    | RESUBMIT
    |--------------------------------------------------------------------------
    */

    public function resubmit(
        Pendaftaran $pendaftaran,
        array $data,
        User $user
    ): Pendaftaran {
        if (
            $pendaftaran->status !==
            Pendaftaran::STATUS_REVISI
        ) {
            throw ValidationException::withMessages([
                'application' => [
                    'Hanya permohonan dengan status revisi yang dapat dikirim ulang.',
                ],
            ]);
        }

        return DB::transaction(
            function () use (
                $pendaftaran,
                $data,
                $user
            ) {
                /*
                 * Hitung jumlah peserta existing.
                 */
                $requiredSlots =
                    $this->getParticipantCount(
                        $pendaftaran
                    );

                /*
                 * Lock bidang.
                 */
                $bidang =
                    $this->bidangRepository
                        ->findByIdForUpdate(
                            $data['bidang_id']
                        );

                /*
                 * Pastikan kuota cukup untuk
                 * seluruh peserta.
                 */
                $this->validateQuota(
                    $bidang,
                    $requiredSlots
                );

                $previousStatus =
                    $pendaftaran->status;

                /*
                 * Update application.
                 */
                $pendaftaran =
                    $this->pendaftaranRepository
                        ->update(
                            $pendaftaran,
                            [
                                'bidang_id' =>
                                    $data['bidang_id'],

                                'tgl_mulai' =>
                                    $data['tgl_mulai'],

                                'tgl_selesai' =>
                                    $data['tgl_selesai'],

                                'status' =>
                                    Pendaftaran::STATUS_MENUNGGU,

                                'catatan_admin' =>
                                    null,
                            ]
                        );

                PendaftaranRiwayat::create([
                    'pendaftaran_id' =>
                        $pendaftaran->id,

                    'status_sebelumnya' =>
                        $previousStatus,

                    'status_baru' =>
                        Pendaftaran::STATUS_MENUNGGU,

                    'catatan' =>
                        'Permohonan direvisi dan dikirim ulang',

                    'changed_by' =>
                        $user->id,

                    'changed_at' =>
                        now(),
                ]);

                $this->notificationService
                    ->notifyApplicationResubmitted(
                        $pendaftaran
                    );

                $this->broadcastApplicationSync(
                    $pendaftaran,
                    'application:updated'
                );

                $this->activityLogService->log(
                    $user,
                    'resubmit_application',
                    "Mengirim ulang perbaikan pendaftaran {$pendaftaran->nomor_registrasi}"
                );

                return $pendaftaran
                    ->fresh()
                    ->load([
                        'bidang',
                        'documents',
                        'riwayat',
                        'members',
                    ]);
            }
        );
    }

    /*
    |--------------------------------------------------------------------------
    | GET DETAIL
    |--------------------------------------------------------------------------
    */

    public function getDetail(
        int $id
    ): ?Pendaftaran {
        return $this
            ->pendaftaranRepository
            ->findById(
                $id
            );
    }

    /*
    |--------------------------------------------------------------------------
    | GET USER APPLICATIONS
    |--------------------------------------------------------------------------
    */

    public function getUserApplications(
        int $userId
    ) {
        return $this
            ->pendaftaranRepository
            ->findByUser(
                $userId
            );
    }

    /*
    |--------------------------------------------------------------------------
    | CANCEL
    |--------------------------------------------------------------------------
    */

    public function cancel(
        Pendaftaran $pendaftaran,
        User $user,
        ?string $reason = null
    ): Pendaftaran {
        return DB::transaction(
            function () use (
                $pendaftaran,
                $user,
                $reason
            ) {
                $previousStatus =
                    $pendaftaran->status;

                /*
                 * Jika sebelumnya diterima,
                 * kembalikan seluruh slot peserta.
                 */
                if (
                    $previousStatus ===
                    Pendaftaran::STATUS_DITERIMA
                ) {
                    $participantCount =
                        $this->getParticipantCount(
                            $pendaftaran
                        );

                    $bidang =
                        $this->bidangRepository
                            ->findByIdForUpdate(
                                $pendaftaran->bidang_id
                            );

                    $this->quotaService
                        ->incrementQuota(
                            $bidang,
                            $participantCount
                        );

                    $this->quotaService
                        ->broadcastQuotaUpdate(
                            $bidang->fresh()
                        );
                }

                $pendaftaran =
                    $this->pendaftaranRepository
                        ->update(
                            $pendaftaran,
                            [
                                'status' =>
                                    Pendaftaran::STATUS_DITOLAK,

                                'catatan_admin' =>
                                    $reason
                                        ?? 'Dibatalkan oleh pemohon',
                            ]
                        );

                PendaftaranRiwayat::create([
                    'pendaftaran_id' =>
                        $pendaftaran->id,

                    'status_sebelumnya' =>
                        $previousStatus,

                    'status_baru' =>
                        Pendaftaran::STATUS_DITOLAK,

                    'catatan' =>
                        $reason
                            ?? 'Dibatalkan oleh pemohon',

                    'changed_by' =>
                        $user->id,

                    'changed_at' =>
                        now(),
                ]);

                $this->activityLogService->log(
                    $user,
                    'cancel_application',
                    "Membatalkan pendaftaran {$pendaftaran->nomor_registrasi}"
                );

                $pendaftaran =
                    $pendaftaran
                        ->fresh()
                        ->load([
                            'bidang',
                            'documents',
                            'riwayat',
                            'user.profile',
                            'members',
                        ]);

                $this->broadcastApplicationSync(
                    $pendaftaran,
                    'application:updated'
                );

                return $pendaftaran;
            }
        );
    }

    /*
    |--------------------------------------------------------------------------
    | BROADCAST APPLICATION
    |--------------------------------------------------------------------------
    */

    public function broadcastApplicationSync(
        Pendaftaran $pendaftaran,
        string $eventType = 'application:updated'
    ): void {
        $pendaftaran->loadMissing([
            'user.profile',
            'bidang',
        ]);

        $payload = [
            'id' =>
                $pendaftaran->id,

            'nomor_registrasi' =>
                $pendaftaran->nomor_registrasi,

            'user_id' =>
                $pendaftaran->user_id,

            'bidang_id' =>
                $pendaftaran->bidang_id,

            'status' =>
                $pendaftaran->status,

            'catatan_admin' =>
                $pendaftaran->catatan_admin,

            'tgl_mulai' =>
                $pendaftaran->tgl_mulai,

            'tgl_selesai' =>
                $pendaftaran->tgl_selesai,

            'created_at' =>
                $pendaftaran
                    ->created_at
                    ?->toIso8601String(),

            'updated_at' =>
                $pendaftaran
                    ->updated_at
                    ?->toIso8601String(),

            'user' => [
                'id' =>
                    $pendaftaran->user->id
                        ?? null,

                'email' =>
                    $pendaftaran->user->email
                        ?? null,

                'profile' =>
                    $pendaftaran->user->profile
                        ?? null,
            ],

            'bidang' =>
                $pendaftaran->bidang
                    ?? null,
        ];

        $this->notificationService
            ->broadcastToSocket(
                "user:{$pendaftaran->user_id}",
                $eventType,
                $payload
            );

        $this->notificationService
            ->broadcastToSocket(
                'admin',
                $eventType,
                $payload
            );

        $this->notificationService
            ->broadcastToSocket(
                'admin',
                'stats:updated',
                [
                    'timestamp' =>
                        now()->toIso8601String(),
                ]
            );
    }

    /*
    |--------------------------------------------------------------------------
    | UPDATE DATES
    |--------------------------------------------------------------------------
    */

    public function updateDates(
        Pendaftaran $pendaftaran,
        string $tglMulai,
        string $tglSelesai,
        User $admin
    ): Pendaftaran {
        return DB::transaction(
            function () use (
                $pendaftaran,
                $tglMulai,
                $tglSelesai,
                $admin
            ) {
                $pendaftaran =
                    $this->pendaftaranRepository
                        ->update(
                            $pendaftaran,
                            [
                                'tgl_mulai' =>
                                    $tglMulai,

                                'tgl_selesai' =>
                                    $tglSelesai,
                            ]
                        );

                PendaftaranRiwayat::create([
                    'pendaftaran_id' =>
                        $pendaftaran->id,

                    'status_sebelumnya' =>
                        $pendaftaran->status,

                    'status_baru' =>
                        $pendaftaran->status,

                    'catatan' =>
                        "Periode PKL diperbarui: {$tglMulai} s.d. {$tglSelesai}",

                    'changed_by' =>
                        $admin->id,

                    'changed_at' =>
                        now(),
                ]);

                $this->activityLogService->log(
                    $admin,
                    'update_application_dates',
                    "Memperbarui tanggal PKL pendaftaran {$pendaftaran->nomor_registrasi}"
                );

                $this->broadcastApplicationSync(
                    $pendaftaran,
                    'application:updated'
                );

                return $pendaftaran
                    ->fresh()
                    ->load([
                        'bidang',
                        'documents',
                        'riwayat',
                        'members',
                    ]);
            }
        );
    }
}