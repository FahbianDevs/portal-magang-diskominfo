@component('mail::message')
# Pendaftaran PKL Berhasil Diajukan

Halo {{ $user->profile?->nama_lengkap ?? $user->email }},

Pendaftaran PKL Anda telah berhasil diajukan dengan detail sebagai berikut:

- **Nomor Registrasi:** {{ $pendaftaran->nomor_registrasi }}
- **Bidang:** {{ $pendaftaran->bidang->nama_bidang }}
- **Tanggal Mulai:** {{ $pendaftaran->tgl_mulai->format('d M Y') }}
- **Tanggal Selesai:** {{ $pendaftaran->tgl_selesai->format('d M Y') }}

Status pendaftaran Anda saat ini: **Menunggu Verifikasi**

Kami akan mengirimkan pemberitahuan ketika pendaftaran Anda telah diproses.

Terima kasih,<br>
{{ config('app.name') }}
@endcomponent
