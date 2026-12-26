# Backend API

Backend portal magang ini menggunakan Laravel 13 dan PHP 8.3+. API aplikasi berada pada prefix `/api/v1`; database Laravel menjadi sumber data utama bagi frontend dan Socket.IO.

## Menjalankan lokal

```powershell
composer install
Copy-Item .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

Konfigurasikan `.env` sesuai database, mail, queue, storage, dan Socket.IO lokal. Jangan memasukkan file `.env` atau kredensial ke dokumentasi/commit. Langkah lengkap dan opsi PostgreSQL/SQLite tersedia di [../INSTALL.md](../INSTALL.md).

## Perintah umum

```powershell
php artisan route:list
php artisan migrate:status
php artisan test
php artisan queue:work
```

## Status dan realtime

Status pengajuan: `draft`, `menunggu_verifikasi`, `revisi`, `diterima`, `ditolak`, `dibatalkan`, dan `selesai`. Status `selesai` hanya dicapai melalui penyelesaian admin atau kebijakan otomatis; tanggal `tgl_selesai` tidak mengubah status pada hari yang sama. Job berjalan harian pukul 02:15 dan menerapkan kebijakan global atau override aplikasi.

Peserta dapat mengirim laporan akhir PDF (maks. 10 MB) untuk ditinjau admin; admin juga dapat menyelesaikan tanpa laporan. Sertifikat PDF privat diterbitkan admin untuk ketua atau seluruh anggota kelompok. Penyelesaian melepas kuota sebanyak jumlah peserta dan menyimpan riwayat. Job scheduler memerlukan Laravel scheduler serta queue worker aktif bila `QUEUE_CONNECTION` menggunakan antrean.

Socket.IO mengirim event terpilih untuk pengajuan, kuota, notifikasi, pengguna baru, pengumuman, statistik admin, dan pengguna online. Perubahan penerimaan/penyelesaian aplikasi dikirim ke room pemilik dan admin. REST API/database tetap menjadi sumber kebenaran; detail event dan gap tersedia di [../API.md](../API.md) dan [../markdown-docs/PRD.md](../markdown-docs/PRD.md).
