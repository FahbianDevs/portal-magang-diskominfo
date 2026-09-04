<?php

namespace App\Services;

use App\Models\User;
use App\Models\OtpVerification;
use App\Models\ProfilPemohon;

use App\Repositories\UserRepository;
use App\Repositories\ActivityLogRepository;

use App\Jobs\SendEmailJob;

use App\Mail\OtpVerificationMail;
use App\Mail\PasswordResetOtpMail;

use Carbon\Carbon;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class AuthService
{
    public function __construct(
        protected UserRepository $userRepository,
        protected ActivityLogRepository $activityLogRepository,
        protected NotificationService $notificationService
    ) {}

    /*
    |--------------------------------------------------------------------------
    | REGISTER
    |--------------------------------------------------------------------------
    */

    public function register(array $data): array
    {
        return DB::transaction(function () use ($data) {

            $hasEmail = !empty($data['email']);

            $email = $hasEmail
                ? strtolower(trim($data['email']))
                : $data['nik_nisn_nim'] . '@pkl.diskominfo.kukar.id';

            /*
             * Cek apakah akun sudah terdaftar.
             */
            if (
                User::whereRaw(
                    'LOWER(email) = ?',
                    [strtolower($email)]
                )->exists()
            ) {
                throw ValidationException::withMessages([
                    'nik_nisn_nim' => [
                        'NIK / NISN / NIM ini sudah terdaftar di sistem. Silakan masuk atau gunakan NIK lain.',
                    ],
                ]);
            }

            /*
             * Buat akun.
             */
            $user = $this->userRepository->create([
                'email' => $email,
                'password' => $data['password'],
                'role' => 'user',
            ]);

            /*
             * Buat profil pemohon.
             */
            ProfilPemohon::create([
                'user_id' => $user->id,
                'nik_nisn_nim' => $data['nik_nisn_nim'] ?? null,
                'nama_lengkap' => $data['nama_lengkap'],
                'institusi' => $data['institusi'] ?? 'Belum diisi',
                'jurusan' => $data['jurusan'] ?? 'Belum diisi',
                'alamat' => $data['alamat'] ?? null,
                'no_whatsapp' => $data['no_whatsapp'] ?? '-',
            ]);

            /*
             * Jika tidak memakai email asli,
             * akun langsung aktif.
             */
            if (!$hasEmail) {

                $user->update([
                    'email_verified_at' => now(),
                ]);

                $this->notificationService->notifyNewUser(
                    $user
                );

                return [
                    'user' => $user->load('profile'),

                    'message' =>
                        'Registrasi tanpa email berhasil! Akun Anda langsung aktif.',

                    'requires_otp' => false,
                ];
            }

            /*
             * Generate OTP registrasi.
             */
            $otp = $this->generateOtp(
                $user
            );

            /*
             * Kirim OTP registrasi.
             */
            try {

                SendEmailJob::dispatchSync(
                    new OtpVerificationMail(
                        $user,
                        $otp->kode_otp
                    ),
                    $user->email
                );

            } catch (\Throwable $e) {

                Log::error(
                    'Email OTP registrasi gagal dikirim.',
                    [
                        'email' => $user->email,
                        'error' => $e->getMessage(),
                    ]
                );
            }

            return [
                'user' =>
                    $user->load('profile'),

                'message' =>
                    'Registrasi berhasil. Silakan verifikasi email Anda.',

                'requires_otp' =>
                    true,

                /*
                 * Development only.
                 */
                'otp_code' =>
                    $otp->kode_otp,
            ];
        });
    }

    /*
    |--------------------------------------------------------------------------
    | LOGIN
    |--------------------------------------------------------------------------
    */

    public function login(
        string $email,
        string $password
    ): array {

        $identifier = trim(
            $email
        );

        /*
         * Cari user berdasarkan email.
         */
        $user = $this->userRepository->findByEmail(
            $identifier
        );

        /*
         * Jika bukan email, cari berdasarkan NIK/NISN/NIM.
         */
        if (!$user) {

            $profile = ProfilPemohon::where(
                'nik_nisn_nim',
                $identifier
            )->first();

            if ($profile) {

                $user = User::find(
                    $profile->user_id
                );
            }
        }

        /*
         * Validasi akun dan password.
         */
        if (
            !$user ||
            !Hash::check(
                $password,
                $user->password
            )
        ) {
            throw ValidationException::withMessages([
                'email' => [
                    'Email / NIK atau password salah.',
                ],
            ]);
        }

        /*
         * Email asli wajib diverifikasi.
         */
        if (
            !$user->isVerified() &&
            !str_ends_with(
                $user->email,
                '@pkl.diskominfo.kukar.id'
            )
        ) {

            $this->resendOtp(
                $user
            );

            throw ValidationException::withMessages([
                'email' => [
                    'Email belum diverifikasi. Kode OTP baru telah dikirim.',
                ],
            ]);
        }

        /*
         * Buat token Sanctum.
         */
        $token = $user
            ->createToken('auth-token')
            ->plainTextToken;

        /*
         * Activity log.
         */
        try {

            $this->activityLogRepository->log(
                $user->id,
                'login',
                "User {$user->email} logged in",
                request()->ip(),
                request()->userAgent()
            );

        } catch (\Throwable $e) {

            Log::warning(
                'Activity log login gagal.',
                [
                    'user_id' => $user->id,
                    'error' => $e->getMessage(),
                ]
            );
        }

        return [
            'user' =>
                $user->load('profile'),

            'token' =>
                $token,
        ];
    }

    /*
    |--------------------------------------------------------------------------
    | LOGOUT
    |--------------------------------------------------------------------------
    */

    public function logout(
        User $user
    ): void {

        /*
         * Hapus token login saat ini.
         */
        if ($user->currentAccessToken()) {

            $user
                ->currentAccessToken()
                ->delete();
        }

        /*
         * Activity log.
         */
        try {

            $this->activityLogRepository->log(
                $user->id,
                'logout',
                "User {$user->email} logged out",
                request()->ip(),
                request()->userAgent()
            );

        } catch (\Throwable $e) {

            Log::warning(
                'Activity log logout gagal.',
                [
                    'user_id' => $user->id,
                    'error' => $e->getMessage(),
                ]
            );
        }
    }

    /*
    |--------------------------------------------------------------------------
    | VERIFY OTP REGISTRASI
    |--------------------------------------------------------------------------
    */

    public function verifyOtp(
        string $email,
        string $otp
    ): array {

        $email = strtolower(
            trim($email)
        );

        $otp = trim(
            $otp
        );

        $user = $this->userRepository->findByEmail(
            $email
        );

        if (!$user) {

            throw ValidationException::withMessages([
                'email' => [
                    'User tidak ditemukan.',
                ],
            ]);
        }

        /*
         * Cari OTP aktif.
         */
        $otpRecord = OtpVerification::where(
            'user_id',
            $user->id
        )
            ->where(
                'kode_otp',
                $otp
            )
            ->whereNull(
                'used_at'
            )
            ->where(
                'expires_at',
                '>',
                now()
            )
            ->latest()
            ->first();

        if (!$otpRecord) {

            throw ValidationException::withMessages([
                'otp' => [
                    'Kode OTP tidak valid atau sudah kadaluarsa.',
                ],
            ]);
        }

        /*
         * Tandai OTP digunakan + verifikasi email.
         */
        DB::transaction(
            function () use (
                $user,
                $otpRecord
            ) {

                $otpRecord->update([
                    'used_at' => now(),
                ]);

                $user->update([
                    'email_verified_at' => now(),
                ]);
            }
        );

        /*
         * Notifikasi akun baru.
         */
        try {

            $this->notificationService->notifyNewUser(
                $user
            );

        } catch (\Throwable $e) {

            Log::warning(
                'Notifikasi user baru gagal.',
                [
                    'user_id' => $user->id,
                    'error' => $e->getMessage(),
                ]
            );
        }

        /*
         * Login otomatis.
         */
        $token = $user
            ->createToken('auth-token')
            ->plainTextToken;

        return [
            'user' =>
                $user
                    ->fresh()
                    ->load('profile'),

            'token' =>
                $token,

            'message' =>
                'Email berhasil diverifikasi.',
        ];
    }

    /*
    |--------------------------------------------------------------------------
    | RESEND OTP REGISTRASI
    |--------------------------------------------------------------------------
    */

    public function resendOtp(
        User $user
    ): OtpVerification {

        /*
         * Nonaktifkan OTP sebelumnya.
         */
        OtpVerification::where(
            'user_id',
            $user->id
        )
            ->whereNull(
                'used_at'
            )
            ->update([
                'used_at' => now(),
            ]);

        /*
         * Buat OTP baru.
         */
        $otp = $this->generateOtp(
            $user
        );

        /*
         * Kirim OTP.
         */
        try {

            SendEmailJob::dispatchSync(
                new OtpVerificationMail(
                    $user,
                    $otp->kode_otp
                ),
                $user->email
            );

        } catch (\Throwable $e) {

            Log::error(
                'Resend OTP registrasi gagal dikirim.',
                [
                    'email' => $user->email,
                    'error' => $e->getMessage(),
                ]
            );
        }

        return $otp;
    }

    /*
    |--------------------------------------------------------------------------
    | FORGOT PASSWORD
    |--------------------------------------------------------------------------
    |
    | Mengirim OTP 6 digit ke email.
    |
    */

    public function forgotPassword(
        string $email
    ): void {

        /*
         * Normalisasi email.
         */
        $email = strtolower(
            trim($email)
        );

        /*
         * Cari user.
         */
        $user = $this->userRepository->findByEmail(
            $email
        );

        /*
         * Jangan memberitahukan apakah email terdaftar.
         */
        if (!$user) {

            Log::warning(
                'Permintaan OTP reset password untuk email tidak terdaftar.',
                [
                    'email' => $email,
                ]
            );

            return;
        }

        /*
         * Email internal tidak dapat menerima email.
         */
        if (
            str_ends_with(
                $user->email,
                '@pkl.diskominfo.kukar.id'
            )
        ) {

            Log::warning(
                'Reset password diminta untuk akun tanpa email asli.',
                [
                    'user_id' => $user->id,
                    'email' => $user->email,
                ]
            );

            return;
        }

        /*
         * Generate OTP 6 digit.
         */
        $otp = str_pad(
            (string) random_int(
                0,
                999999
            ),
            6,
            '0',
            STR_PAD_LEFT
        );

        /*
         * Simpan HASH OTP.
         *
         * OTP asli hanya dikirim ke email.
         */
        DB::table(
            'password_reset_tokens'
        )->updateOrInsert(
            [
                'email' =>
                    $user->email,
            ],
            [
                'token' =>
                    Hash::make($otp),

                'created_at' =>
                    now(),
            ]
        );

        /*
         * Kirim OTP ke email.
         */
        try {

            SendEmailJob::dispatchSync(
                new PasswordResetOtpMail(
                    $user,
                    $otp
                ),
                $user->email
            );

            Log::info(
                'OTP reset password berhasil dikirim.',
                [
                    'user_id' => $user->id,
                    'email' => $user->email,
                ]
            );

        } catch (\Throwable $e) {

            /*
             * Hapus OTP jika email gagal dikirim.
             */
            DB::table(
                'password_reset_tokens'
            )
                ->where(
                    'email',
                    $user->email
                )
                ->delete();

            Log::error(
                'OTP reset password gagal dikirim.',
                [
                    'user_id' => $user->id,
                    'email' => $user->email,
                    'mailer' => config('mail.default'),
                    'error' => $e->getMessage(),
                ]
            );

            throw $e;
        }
    }

    /*
    |--------------------------------------------------------------------------
    | VERIFY RESET OTP
    |--------------------------------------------------------------------------
    |
    | Digunakan oleh:
    |
    | POST /api/v1/auth/verify-reset-otp
    |
    | Method ini hanya memeriksa OTP.
    | OTP belum dihapus karena masih dibutuhkan ketika password disimpan.
    |
    */

    public function verifyResetOtp(
        string $email,
        string $otp
    ): void {

        /*
         * Normalisasi input.
         */
        $email = strtolower(
            trim($email)
        );

        $otp = trim(
            $otp
        );

        /*
         * OTP harus 6 digit.
         */
        if (
            !preg_match(
                '/^\d{6}$/',
                $otp
            )
        ) {

            throw ValidationException::withMessages([
                'otp' => [
                    'Kode OTP harus terdiri dari 6 angka.',
                ],
            ]);
        }

        /*
         * Ambil OTP berdasarkan email.
         */
        $record = DB::table(
            'password_reset_tokens'
        )
            ->where(
                'email',
                $email
            )
            ->first();

        /*
         * OTP tidak ditemukan.
         */
        if (!$record) {

            throw ValidationException::withMessages([
                'otp' => [
                    'Kode OTP tidak valid atau sudah digunakan.',
                ],
            ]);
        }

        /*
         * created_at wajib tersedia.
         */
        if (
            empty(
                $record->created_at
            )
        ) {

            DB::table(
                'password_reset_tokens'
            )
                ->where(
                    'email',
                    $email
                )
                ->delete();

            throw ValidationException::withMessages([
                'otp' => [
                    'Kode OTP tidak valid. Silakan kirim ulang kode OTP.',
                ],
            ]);
        }

        /*
         * OTP berlaku 15 menit.
         */
        $createdAt = Carbon::parse(
            $record->created_at
        );

        if (
            $createdAt
                ->copy()
                ->addMinutes(15)
                ->isPast()
        ) {

            DB::table(
                'password_reset_tokens'
            )
                ->where(
                    'email',
                    $email
                )
                ->delete();

            throw ValidationException::withMessages([
                'otp' => [
                    'Kode OTP sudah kadaluarsa. Silakan kirim ulang kode OTP.',
                ],
            ]);
        }

        /*
         * Cocokkan OTP dengan hash di database.
         */
        if (
            !Hash::check(
                $otp,
                $record->token
            )
        ) {

            throw ValidationException::withMessages([
                'otp' => [
                    'Kode OTP yang Anda masukkan salah.',
                ],
            ]);
        }

        /*
         * Jika sampai sini:
         *
         * OTP VALID.
         *
         * Jangan hapus OTP di sini.
         */
    }

    /*
    |--------------------------------------------------------------------------
    | RESET PASSWORD
    |--------------------------------------------------------------------------
    |
    | Password baru hanya boleh disimpan jika OTP masih valid.
    |
    */

    public function resetPassword(
        string $email,
        string $otp,
        string $password
    ): void {

        /*
         * Normalisasi.
         */
        $email = strtolower(
            trim($email)
        );

        $otp = trim(
            $otp
        );

        /*
         * Verifikasi OTP sekali lagi.
         *
         * Ini penting agar user tidak bisa melewati
         * halaman OTP dan langsung memanggil reset-password.
         */
        $this->verifyResetOtp(
            $email,
            $otp
        );

        /*
         * Cari user.
         */
        $user = $this->userRepository->findByEmail(
            $email
        );

        if (!$user) {

            throw ValidationException::withMessages([
                'email' => [
                    'Akun tidak ditemukan.',
                ],
            ]);
        }

        /*
         * Update password.
         */
        DB::transaction(
            function () use (
                $user,
                $password,
                $email
            ) {

                /*
                 * Model User menggunakan:
                 *
                 * 'password' => 'hashed'
                 *
                 * sehingga password akan di-hash otomatis.
                 */
                $user->update([
                    'password' =>
                        $password,
                ]);

                /*
                 * Logout seluruh session lama.
                 */
                $user
                    ->tokens()
                    ->delete();

                /*
                 * Hapus OTP.
                 *
                 * OTP hanya boleh digunakan satu kali.
                 */
                DB::table(
                    'password_reset_tokens'
                )
                    ->where(
                        'email',
                        $email
                    )
                    ->delete();
            }
        );

        /*
         * Activity log.
         */
        try {

            $this->activityLogRepository->log(
                $user->id,
                'password_reset',
                "User {$user->email} reset password menggunakan OTP",
                request()->ip(),
                request()->userAgent()
            );

        } catch (\Throwable $e) {

            Log::warning(
                'Activity log reset password gagal.',
                [
                    'user_id' => $user->id,
                    'error' => $e->getMessage(),
                ]
            );
        }
    }

    /*
    |--------------------------------------------------------------------------
    | GENERATE OTP REGISTRASI
    |--------------------------------------------------------------------------
    */

    protected function generateOtp(
        User $user
    ): OtpVerification {

        return OtpVerification::create([
            'user_id' =>
                $user->id,

            'kode_otp' =>
                str_pad(
                    (string) random_int(
                        0,
                        999999
                    ),
                    6,
                    '0',
                    STR_PAD_LEFT
                ),

            'channel' =>
                'email',

            'expires_at' =>
                now()->addMinutes(15),
        ]);
    }
}