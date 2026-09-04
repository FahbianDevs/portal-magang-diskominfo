@component('mail::message')
# Pemberitahuan Pendaftaran PKL

Halo {{ $user->profile?->nama_lengkap ?? $user->email }},

Kami informasikan bahwa pendaftaran PKL Anda dengan nomor registrasi **{{ $pendaftaran->nomor_registrasi }}** telah **DITOLAK**.

@if($pendaftaran->catatan_admin)
**Catatan:** {{ $pendaftaran->catatan_admin }}
@endif

Anda dapat mendaftar kembali jika kuota masih tersedia.

Terima kasih,<br>
{{ config('app.name') }}
@endcomponent
