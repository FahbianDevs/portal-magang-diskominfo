@component('mail::message')

# Reset Kata Sandi

Halo{{ $user->profile?->nama_lengkap ? ' ' . $user->profile->nama_lengkap : '' }},

Kami menerima permintaan untuk mengatur ulang kata sandi akun Anda.

Gunakan kode OTP berikut:

@component('mail::panel')
# {{ $otpCode }}
@endcomponent

Kode OTP ini berlaku selama **15 menit**.

Masukkan kode tersebut pada halaman reset kata sandi untuk membuat kata sandi baru.

Jangan berikan kode OTP ini kepada siapa pun.

Jika Anda tidak meminta reset kata sandi, abaikan email ini.

Terima kasih,<br>
**{{ config('app.name') }}**

@endcomponent