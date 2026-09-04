<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\RegisterRequest;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\VerifyOtpRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\AuthService;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class AuthController extends Controller
{
    public function __construct(
        protected AuthService $authService
    ) {}

    /*
    |--------------------------------------------------------------------------
    | REGISTER
    |--------------------------------------------------------------------------
    */

    public function register(
        RegisterRequest $request
    ): JsonResponse {
        $result = $this->authService->register(
            $request->validated()
        );

        $response = [
            'success' => true,
            'message' => $result['message'],
            'requires_otp' =>
                $result['requires_otp'] ?? true,
            'data' => new UserResource(
                $result['user']
            ),
        ];

        /*
         * Development only.
         */
        if (!empty($result['otp_code'])) {
            $response['otp_code'] =
                $result['otp_code'];
        }

        return response()->json(
            $response,
            201
        );
    }

    /*
    |--------------------------------------------------------------------------
    | LOGIN
    |--------------------------------------------------------------------------
    */

    public function login(
        LoginRequest $request
    ): JsonResponse {
        $result = $this->authService->login(
            $request->validated('email'),
            $request->validated('password')
        );

        return response()->json([
            'success' => true,
            'message' => 'Login berhasil.',
            'data' => [
                'user' => new UserResource(
                    $result['user']
                ),
                'token' => $result['token'],
            ],
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | LOGOUT
    |--------------------------------------------------------------------------
    */

    public function logout(
        Request $request
    ): JsonResponse {
        $this->authService->logout(
            $request->user()
        );

        return response()->json([
            'success' => true,
            'message' => 'Logout berhasil.',
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | CURRENT USER
    |--------------------------------------------------------------------------
    */

    public function me(
        Request $request
    ): JsonResponse {
        return response()->json([
            'success' => true,
            'data' => new UserResource(
                $request
                    ->user()
                    ->load('profile')
            ),
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | UPDATE PROFILE
    |--------------------------------------------------------------------------
    */

    public function updateProfile(
        Request $request
    ): JsonResponse {
        $user = $request->user();

        $request->validate([
            'nama_lengkap' =>
                'nullable|string|max:255',

            'no_whatsapp' =>
                'nullable|string|max:50',

            'no_telephone' =>
                'nullable|string|max:50',

            'institusi' =>
                'nullable|string|max:255',

            'asal_instansi' =>
                'nullable|string|max:255',

            'jurusan' =>
                'nullable|string|max:255',

            'nik_nisn_nim' =>
                'nullable|string|max:100',

            'alamat' =>
                'nullable|string',

            'password' =>
                'nullable|string|min:8',

            'foto_profil' =>
                'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
        ]);

        $profileData = [];

        if ($request->filled('nama_lengkap')) {
            $profileData['nama_lengkap'] =
                $request->input('nama_lengkap');
        }

        if ($request->filled('no_whatsapp')) {
            $profileData['no_whatsapp'] =
                $request->input('no_whatsapp');
        }

        if ($request->filled('no_telephone')) {
            $profileData['no_whatsapp'] =
                $request->input('no_telephone');
        }

        if ($request->filled('institusi')) {
            $profileData['institusi'] =
                $request->input('institusi');
        }

        if ($request->filled('asal_instansi')) {
            $profileData['institusi'] =
                $request->input('asal_instansi');
        }

        if ($request->filled('jurusan')) {
            $profileData['jurusan'] =
                $request->input('jurusan');
        }

        if ($request->filled('nik_nisn_nim')) {
            $profileData['nik_nisn_nim'] =
                $request->input('nik_nisn_nim');
        }

        if ($request->filled('alamat')) {
            $profileData['alamat'] =
                $request->input('alamat');
        }

        /*
         * Upload foto profil.
         */
        if ($request->hasFile('foto_profil')) {
            $path = $request
                ->file('foto_profil')
                ->store(
                    'avatars',
                    'public'
                );

            $profileData['foto_profil'] =
                $path;
        }

        /*
         * Simpan data profile.
         */
        if (!empty($profileData)) {
            $user
                ->profile()
                ->updateOrCreate(
                    [
                        'user_id' => $user->id,
                    ],
                    $profileData
                );
        }

        /*
         * Update password dari profile.
         */
        if ($request->filled('password')) {
            $user->password =
                $request->input('password');

            $user->save();
        }

        return response()->json([
            'success' => true,

            'message' =>
                'Profil berhasil diperbarui.',

            'data' => new UserResource(
                $user
                    ->fresh()
                    ->load('profile')
            ),
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | VERIFY OTP REGISTRASI
    |--------------------------------------------------------------------------
    */

    public function verifyOtp(
        VerifyOtpRequest $request
    ): JsonResponse {
        $result = $this->authService->verifyOtp(
            $request->validated('email'),
            $request->validated('otp')
        );

        return response()->json([
            'success' => true,

            'message' =>
                $result['message'],

            'data' => [
                'user' =>
                    new UserResource(
                        $result['user']
                    ),

                'token' =>
                    $result['token'],
            ],
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | RESEND OTP REGISTRASI
    |--------------------------------------------------------------------------
    */

    public function resendOtp(
        Request $request
    ): JsonResponse {
        $validated = $request->validate([
            'email' => [
                'required',
                'email',
            ],
        ]);

        $email = strtolower(
            trim(
                $validated['email']
            )
        );

        $user = User::whereRaw(
            'LOWER(email) = ?',
            [$email]
        )->first();

        if (!$user) {
            return response()->json([
                'success' => false,
                'message' =>
                    'User tidak ditemukan.',
            ], 404);
        }

        $otp = $this
            ->authService
            ->resendOtp($user);

        $response = [
            'success' => true,
            'message' =>
                'Kode OTP baru telah dikirim.',
        ];

        /*
         * Hanya tampilkan OTP ketika local.
         */
        if (
            app()->environment('local')
        ) {
            $response['otp_code'] =
                $otp->kode_otp;
        }

        return response()->json(
            $response
        );
    }

    /*
    |--------------------------------------------------------------------------
    | FORGOT PASSWORD
    |--------------------------------------------------------------------------
    |
    | Mengirim OTP reset password ke email.
    |
    */

    public function forgotPassword(
        Request $request
    ): JsonResponse {
        $validated = $request->validate([
            'email' => [
                'required',
                'email',
                'max:255',
            ],
        ]);

        $email = strtolower(
            trim(
                $validated['email']
            )
        );

        try {
            $this
                ->authService
                ->forgotPassword(
                    $email
                );

            return response()->json([
                'success' => true,

                'message' =>
                    'Jika e-mail terdaftar, kode OTP reset kata sandi telah dikirim.',
            ]);
        } catch (\Throwable $e) {
            Log::error(
                'Pengiriman OTP reset password gagal.',
                [
                    'email' => $email,
                    'error' =>
                        $e->getMessage(),
                ]
            );

            return response()->json([
                'success' => false,

                'message' =>
                    'Kode OTP belum dapat dikirim. Silakan coba kembali.',
            ], 500);
        }
    }

    /*
    |--------------------------------------------------------------------------
    | VERIFY RESET PASSWORD OTP
    |--------------------------------------------------------------------------
    |
    | Method ini yang sebelumnya belum ada.
    |
    | Endpoint:
    |
    | POST /api/v1/auth/verify-reset-otp
    |
    */

    public function verifyResetOtp(
        Request $request
    ): JsonResponse {
        $validated = $request->validate([
            'email' => [
                'required',
                'email',
                'max:255',
            ],

            'otp' => [
                'required',
                'digits:6',
            ],
        ]);

        $email = strtolower(
            trim(
                $validated['email']
            )
        );

        $otp = trim(
            $validated['otp']
        );

        /*
         * Service akan memeriksa:
         *
         * - OTP tersedia
         * - OTP 6 digit
         * - OTP belum kadaluarsa
         * - hash OTP cocok
         */
        $this
            ->authService
            ->verifyResetOtp(
                $email,
                $otp
            );

        return response()->json([
            'success' => true,

            'message' =>
                'Kode OTP berhasil diverifikasi.',
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | RESET PASSWORD
    |--------------------------------------------------------------------------
    |
    | Dipanggil setelah OTP berhasil diverifikasi.
    |
    */

    public function resetPassword(
        Request $request
    ): JsonResponse {
        $validated = $request->validate([
            'email' => [
                'required',
                'email',
                'max:255',
            ],

            'otp' => [
                'required',
                'digits:6',
            ],

            'password' => [
                'required',
                'string',
                'min:8',
                'confirmed',
            ],
        ]);

        $email = strtolower(
            trim(
                $validated['email']
            )
        );

        $otp = trim(
            $validated['otp']
        );

        /*
         * Service akan:
         *
         * 1. Memastikan OTP valid lagi.
         * 2. Mengubah password.
         * 3. Menghapus token login lama.
         * 4. Menghapus OTP reset.
         */
        $this
            ->authService
            ->resetPassword(
                $email,
                $otp,
                $validated['password']
            );

        return response()->json([
            'success' => true,

            'message' =>
                'Kata sandi berhasil diubah. Silakan masuk menggunakan kata sandi baru.',
        ]);
    }
}