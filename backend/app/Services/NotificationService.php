<?php

namespace App\Services;

use App\Models\Pendaftaran;
use App\Models\User;
use App\Repositories\NotificationRepository;
use App\Repositories\UserRepository;
use Illuminate\Support\Facades\Http;

class NotificationService
{
    public function __construct(
        protected NotificationRepository $notificationRepository,
        protected UserRepository $userRepository
    ) {}

    public function notifyNewApplication(Pendaftaran $pendaftaran): void
    {
        $applicant = $pendaftaran->user->load('profile');
        $profileName = $applicant->profile?->nama_lengkap ?? $applicant->email;

        // Notify all admins
        $admins = $this->userRepository->getAdmins();

        foreach ($admins as $admin) {
            $this->notificationRepository->create([
                'user_id' => $admin->id,
                'type' => 'new_application',
                'title' => 'Pendaftaran Baru',
                'message' => "{$profileName} mengajukan pendaftaran PKL ({$pendaftaran->nomor_registrasi})",
                'data' => [
                    'pendaftaran_id' => $pendaftaran->id,
                    'nomor_registrasi' => $pendaftaran->nomor_registrasi,
                ],
            ]);
        }

        // Broadcast to admin room
        $this->broadcastToSocket('admin', 'notification:new', [
            'type' => 'new_application',
            'title' => 'Pendaftaran Baru',
            'message' => "{$profileName} mengajukan pendaftaran PKL",
            'pendaftaran_id' => $pendaftaran->id,
        ]);
    }

    public function notifyApplicationAccepted(Pendaftaran $pendaftaran): void
    {
        $this->notificationRepository->create([
            'user_id' => $pendaftaran->user_id,
            'type' => 'application_accepted',
            'title' => 'Pendaftaran Diterima',
            'message' => "Selamat! Pendaftaran PKL Anda ({$pendaftaran->nomor_registrasi}) telah diterima.",
            'data' => [
                'pendaftaran_id' => $pendaftaran->id,
                'nomor_registrasi' => $pendaftaran->nomor_registrasi,
            ],
        ]);

        $this->broadcastToSocket("user:{$pendaftaran->user_id}", 'notification:new', [
            'type' => 'application_accepted',
            'title' => 'Pendaftaran Diterima',
            'message' => 'Selamat! Pendaftaran PKL Anda telah diterima.',
        ]);
    }

    public function notifyApplicationRejected(Pendaftaran $pendaftaran): void
    {
        $this->notificationRepository->create([
            'user_id' => $pendaftaran->user_id,
            'type' => 'application_rejected',
            'title' => 'Pendaftaran Ditolak',
            'message' => "Pendaftaran PKL Anda ({$pendaftaran->nomor_registrasi}) ditolak. ".
                         ($pendaftaran->catatan_admin ? "Catatan: {$pendaftaran->catatan_admin}" : ''),
            'data' => [
                'pendaftaran_id' => $pendaftaran->id,
                'nomor_registrasi' => $pendaftaran->nomor_registrasi,
            ],
        ]);

        $this->broadcastToSocket("user:{$pendaftaran->user_id}", 'notification:new', [
            'type' => 'application_rejected',
            'title' => 'Pendaftaran Ditolak',
            'message' => 'Pendaftaran PKL Anda ditolak.',
        ]);
    }

    public function notifyApplicationRevision(Pendaftaran $pendaftaran): void
    {
        $this->notificationRepository->create([
            'user_id' => $pendaftaran->user_id,
            'type' => 'application_revision',
            'title' => 'Permintaan Revisi Dokumen',
            'message' => "Pendaftaran PKL Anda ({$pendaftaran->nomor_registrasi}) memerlukan revisi. ".
                         ($pendaftaran->catatan_admin ? "Catatan: {$pendaftaran->catatan_admin}" : ''),
            'data' => [
                'pendaftaran_id' => $pendaftaran->id,
                'nomor_registrasi' => $pendaftaran->nomor_registrasi,
            ],
        ]);

        $this->broadcastToSocket("user:{$pendaftaran->user_id}", 'notification:new', [
            'type' => 'application_revision',
            'title' => 'Permintaan Revisi Dokumen',
            'message' => 'Pendaftaran PKL Anda memerlukan revisi dokumen.',
        ]);
    }

    public function notifyCompletionRequested(Pendaftaran $pendaftaran): void
    {
        $admins = $this->userRepository->getAdmins();

        foreach ($admins as $admin) {
            $this->notificationRepository->create([
                'user_id' => $admin->id,
                'type' => 'completion_requested',
                'title' => 'Permohonan Penyelesaian PKL',
                'message' => "Pemohon mengajukan penyelesaian PKL ({$pendaftaran->nomor_registrasi}).",
                'data' => ['pendaftaran_id' => $pendaftaran->id],
            ]);
        }

        $this->broadcastToSocket('admin', 'notification:new', [
            'type' => 'completion_requested',
            'title' => 'Permohonan Penyelesaian PKL',
            'message' => "Pemohon mengajukan penyelesaian PKL ({$pendaftaran->nomor_registrasi}).",
            'pendaftaran_id' => $pendaftaran->id,
        ]);
    }

    public function notifyCompletionResult(
        Pendaftaran $pendaftaran,
        string $status,
        ?string $note = null
    ): void {
        $completed = $status === Pendaftaran::STATUS_SELESAI;
        $title = $completed ? 'PKL Selesai' : 'Permohonan Penyelesaian Ditolak';
        $message = $completed
            ? "PKL Anda ({$pendaftaran->nomor_registrasi}) telah ditandai selesai."
            : "Permohonan penyelesaian PKL ({$pendaftaran->nomor_registrasi}) ditolak.".($note ? " Catatan: {$note}" : '');
        $type = $completed ? 'completion_completed' : 'completion_rejected';

        $this->notificationRepository->create([
            'user_id' => $pendaftaran->user_id,
            'type' => $type,
            'title' => $title,
            'message' => $message,
            'data' => [
                'pendaftaran_id' => $pendaftaran->id,
                'nomor_registrasi' => $pendaftaran->nomor_registrasi,
                'status' => $status,
            ],
        ]);

        $this->broadcastToSocket("user:{$pendaftaran->user_id}", 'notification:new', [
            'type' => $type,
            'title' => $title,
            'message' => $message,
            'pendaftaran_id' => $pendaftaran->id,
            'status' => $status,
        ]);
    }

    public function notifyApplicationResubmitted(Pendaftaran $pendaftaran): void
    {
        $applicant = $pendaftaran->user->load('profile');
        $profileName = $applicant->profile?->nama_lengkap ?? $applicant->email;

        $admins = $this->userRepository->getAdmins();
        foreach ($admins as $admin) {
            $this->notificationRepository->create([
                'user_id' => $admin->id,
                'type' => 'application_resubmitted',
                'title' => 'Revisi Pendaftaran Dikirim Ulang',
                'message' => "{$profileName} telah mengirim ulang perbaikan pendaftaran ({$pendaftaran->nomor_registrasi})",
                'data' => [
                    'pendaftaran_id' => $pendaftaran->id,
                    'nomor_registrasi' => $pendaftaran->nomor_registrasi,
                ],
            ]);
        }

        $this->broadcastToSocket('admin', 'notification:new', [
            'type' => 'application_resubmitted',
            'title' => 'Revisi Pendaftaran Dikirim Ulang',
            'message' => "{$profileName} mengirim ulang perbaikan pendaftaran PKL",
            'pendaftaran_id' => $pendaftaran->id,
        ]);
    }

    public function notifyNewUser(User $user): void
    {
        $admins = $this->userRepository->getAdmins();
        foreach ($admins as $admin) {
            $this->notificationRepository->create([
                'user_id' => $admin->id,
                'type' => 'new_user',
                'title' => 'Pengguna Baru Terdaftar',
                'message' => "Pengguna baru ({$user->email}) telah mendaftar di sistem.",
                'data' => ['user_id' => $user->id],
            ]);
        }

        $this->broadcastToSocket('admin', 'notification:new', [
            'type' => 'new_user',
            'title' => 'Pengguna Baru Terdaftar',
            'message' => "Pengguna baru ({$user->email}) terdaftar di sistem.",
            'user_id' => $user->id,
        ]);

        $this->broadcastToSocket('admin', 'user:created', [
            'id' => $user->id,
            'email' => $user->email,
            'created_at' => $user->created_at?->toIso8601String(),
        ]);
    }

    public function notifyAnnouncement(string $title, string $message): void
    {
        $users = User::where('role', 'user')->get();
        foreach ($users as $u) {
            $this->notificationRepository->create([
                'user_id' => $u->id,
                'type' => 'announcement',
                'title' => $title,
                'message' => $message,
                'data' => [],
            ]);
        }

        $this->broadcastToSocket('public', 'announcement:new', [
            'type' => 'announcement',
            'title' => $title,
            'message' => $message,
            'created_at' => now()->toIso8601String(),
        ]);

        $this->broadcastToSocket('public', 'notification:new', [
            'type' => 'announcement',
            'title' => $title,
            'message' => $message,
            'created_at' => now()->toIso8601String(),
        ]);
    }

    public function broadcastToSocket($room, string $event, array $data): void
    {
        $socketUrl = config('services.socket.url', env('SOCKET_SERVER_URL', 'http://localhost:3001'));

        try {
            $request = Http::timeout(5);
            $secret = config('services.socket.secret');

            if ($secret) {
                $request = $request->withHeader('X-Internal-Secret', $secret);
            }

            $request->post("{$socketUrl}/emit", [
                'event' => $event,
                'room' => $room,
                'data' => $data,
            ]);
        } catch (\Exception $e) {
            \Log::warning("Failed to broadcast to socket: {$e->getMessage()}");
        }
    }
}
