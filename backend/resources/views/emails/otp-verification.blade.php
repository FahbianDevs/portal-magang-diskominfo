@component('mail::message')
# Verifikasi Email Anda

Halo,

Berikut adalah kode OTP untuk verifikasi email Anda:

@component('mail::panel')
# {{ $otpCode }}
@endcomponent

Kode ini berlaku selama **15 menit**. Jangan bagikan kode ini kepada siapapun.

Jika Anda tidak melakukan registrasi, abaikan email ini.

Terima kasih,<br>
{{ config('app.name') }}
@endcomponent
