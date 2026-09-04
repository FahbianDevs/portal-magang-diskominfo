@component('mail::message')
# Selamat! Pendaftaran PKL Anda Diterima

Halo {{ $user->profile?->nama_lengkap ?? $user->email }},

Dengan senang hati kami informasikan bahwa pendaftaran PKL Anda telah **DITERIMA**.

- **Nomor Registrasi:** {{ $pendaftaran->nomor_registrasi }}
- **Bidang:** {{ $pendaftaran->bidang->nama_bidang }}
- **Tanggal Mulai:** {{ $pendaftaran->tgl_mulai->format('d M Y') }}
- **Tanggal Selesai:** {{ $pendaftaran->tgl_selesai->format('d M Y') }}

@if($pendaftaran->catatan_admin)
**Catatan:** {{ $pendaftaran->catatan_admin }}
@endif

Silakan hubungi kami untuk informasi selanjutnya.

Terima kasih,<br>
{{ config('app.name') }}
@endcomponent
