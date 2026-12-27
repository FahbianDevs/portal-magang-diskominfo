# Product Requirements Document (PRD)
## Portal Magang dan Praktik Kerja Lapangan (PKL) Diskominfo

## 1. Ringkasan Produk & Tujuan

- Portal web untuk pendaftaran, verifikasi, pemantauan, dan dokumentasi kegiatan Magang/PKL di Dinas Komunikasi dan Informatika Kabupaten Kutai Kartanegara.
- Tujuan utama: memusatkan pengajuan pemohon, membantu admin melakukan seleksi dan pengelolaan kuota, serta menyediakan pembaruan status/notifikasi realtime untuk event yang didukung.
- Pengguna dapat membuat akun, mengajukan pendaftaran individu atau kelompok, melihat status, mengunduh surat balasan, mengunggah dokumentasi kegiatan, dan mengajukan penyelesaian PKL.
- Admin dapat memverifikasi pendaftaran/laporan akhir, menyelesaikan PKL manual atau otomatis, mengelola sertifikat, status dan kuota bidang, konten beranda, serta progress.

## 2. Target Pengguna & Peran

### Pemohon (`user`)
- Mahasiswa atau siswa yang membutuhkan magang/PKL.
- Fitur: profil, daftar bidang, pengajuan individu/kelompok, status, dokumen, surat balasan, dokumentasi progres, laporan akhir, dan sertifikat penyelesaian.

### Administrator (`admin`)
- Pengelola portal Diskominfo.
- Fitur: dashboard/statistik, seleksi pendaftaran, review laporan akhir, penyelesaian dan sertifikat PKL, pengelolaan bidang/kuota, surat balasan, review dokumentasi, CMS beranda, dan log aktivitas.

### [TBD] Pembimbing/Penilai
- Belum ada peran pengguna khusus pembimbing; fitur review dokumentasi saat ini tersedia untuk seluruh admin.

## 3. Fitur yang Sudah Ada (MVP Saat Ini)

### A. Landing dan Informasi Publik
- Beranda informatif: hero, tentang, bidang, informasi/periode, alur, FAQ, persyaratan, dan konten CMS.
- Daftar bidang beserta kuota tersedia dan persentase penggunaan kuota.
- Konten beranda dapat dibaca publik melalui API.

### B. Akun dan Autentikasi
- Registrasi akun pemohon.
- Verifikasi email dengan OTP 6 digit dan masa berlaku 15 menit.
- Login dengan email atau NIK/NISN/NIM.
- OTP lupa kata sandi dan reset kata sandi.
- Sesi autentikasi menggunakan Laravel Sanctum token.
- Kelola profil, foto profil, nomor telepon, institusi, jurusan, alamat, identitas, dan kata sandi.

### C. Pengajuan PKL
- Pendaftaran individu atau kelompok (ketua + maksimal 5 anggota, total maksimal 6 orang).
- Pemilihan bidang dan tanggal mulai/selesai.
- Upload CV dan surat rekomendasi, masing-masing maks. 5 MB dalam format PDF/JPG/JPEG/PNG.
- Cegah pemohon memiliki lebih dari satu pengajuan aktif.
- Pemeriksaan kuota atomik dengan lock database saat pengajuan dibuat.
- Nomor registrasi dengan pola `PKL-YYYYMM-XXXX`.
- Status pendaftaran: `draft`, `menunggu_verifikasi`, `revisi`, `diterima`, `ditolak`, `dibatalkan`, `selesai`.
- Pemohon dapat membatalkan pengajuan dan mengirim ulang pengajuan berstatus revisi.
- `diterima` hanya berarti lolos seleksi, bukan selesai/lulus.
- `tgl_selesai` tidak mengubah status pada tanggal itu sendiri. Penyelesaian otomatis diproses pada hari berikutnya oleh job harian sesuai kebijakan; admin tetap dapat menyelesaikan manual.

### D. Verifikasi dan Manajemen Admin
- Daftar pendaftaran dengan filter status, bidang, pencarian, dan paginasi.
- Melihat detail, dokumen, anggota kelompok, dan riwayat perubahan status.
- Mengubah status menjadi diterima, ditolak, revisi, atau dibatalkan beserta catatan.
- Mengubah tanggal pelaksanaan saat menerima pendaftaran.
- Membuat atau regenerasi surat balasan PDF beserta nama dan jabatan penandatangan.
- Mengelola bidang: tambah, ubah, aktif/nonaktif, hapus, dan ubah kuota.
- Dashboard statistik, distribusi bidang, statistik bulanan, dan tingkat penerimaan.
- Pengelolaan pengguna dan log aktivitas melalui endpoint API.
- Halaman UI untuk pengelolaan pengguna dan log aktivitas.
- Mengatur kebijakan otomatis global serta override per aplikasi, meninjau laporan akhir, menyelesaikan aplikasi manual, dan menerbitkan sertifikat.

### E. Surat dan Dokumen
- Preview/unduh dokumen pendaftar pada backend.
- Unduh surat balasan PDF untuk pendaftaran berstatus diterima.
- File dokumen aplikasi disimpan privat; foto profil, progress, dan aset beranda disimpan pada storage publik.

### F. Dokumentasi Progress
- Pemohon yang diterima dapat mengunggah judul, tanggal, deskripsi, dan file kegiatan.
- File progres mendukung JPG/JPEG/PNG/PDF hingga 10 MB.
- Pemohon dapat mengubah metadata dan menghapus dokumentasi miliknya.
- Setelah status aplikasi `selesai`, progress pemohon menjadi arsip read-only; admin tetap dapat melakukan koreksi.
- Admin dapat melihat seluruh dokumentasi dan memberi status `menunggu_verifikasi`, `disetujui`, atau `revisi` beserta catatan.

### G. Notifikasi dan Realtime
- Notifikasi database saat status pendaftaran, kuota, atau aktivitas relevan berubah.
- Socket.IO menyiarkan subset event, termasuk perubahan pengajuan, kuota, notifikasi, pengguna baru, pengumuman, statistik admin, dan jumlah pengguna online.
- Frontend menampilkan dropdown notifikasi dan penanda status koneksi realtime.
- Realtime bukan sinkronisasi untuk semua data atau semua layar/perangkat. REST API/database tetap menjadi sumber kebenaran; klien yang memakai event mengambil ulang data terkait dari REST setelah reconnect. Broadcast Laravel mencoba ulang hingga tiga kali dan mencatat kegagalan, tetapi tidak memiliki antrean persisten atau replay event.

### H. Siklus Akhir PKL
- Pemohon dapat mengirim laporan akhir PDF maksimum 10 MB untuk direview admin; file tersimpan privat.
- Admin dapat menyetujui/menolak permohonan laporan. Persetujuan mencatat status `selesai`, waktu penyelesaian, riwayat, notifikasi, dan broadcast realtime.
- Admin dapat menandai selesai secara manual dan memilih apakah laporan wajib tersedia.
- Kebijakan otomatis global dapat dioverride per pendaftaran:
  - `auto_without_evidence`: otomatis sehari setelah tanggal selesai tanpa bukti.
  - `auto_if_report_submitted`: otomatis sehari setelah tanggal selesai jika laporan tersimpan.
  - `no_auto_with_pending_review` (default): otomatis setelah tanggal selesai hanya jika tidak ada permohonan yang sedang menunggu review admin.
- Job `CompleteExpiredApplicationsJob` berjalan setiap hari pukul 02:15 dan memerlukan scheduler serta queue worker aktif.
- Penyelesaian melepas kuota sebanyak jumlah peserta (ketua + anggota), mencatat riwayat status, dan memberi notifikasi pemohon. Setelah selesai, pemohon dapat mengajukan PKL baru; pembatalan pengajuan lama tidak diizinkan.
- Admin dapat menerbitkan satu sertifikat PDF privat per aplikasi untuk ketua (`leader`) atau semua anggota (`all`, satu halaman per orang). Pemohon utama dapat mengunduh sertifikat setelah diterbitkan admin; anggota kelompok yang tidak memiliki akun menerima sertifikat melalui ketua.

### I. Pemeliharaan Otomatis
- Job Laravel dijadwalkan harian pukul 02.00 untuk menghapus pendaftaran ditolak yang lebih tua dari masa retensi (default 180 hari).
- Penghapusan pendaftaran juga mencoba menghapus dokumen terkait.

## 4. Alur Utama & Halaman/Endpoint Kunci

### Alur Pemohon
1. Buka `/` untuk melihat beranda, bidang, persyaratan, dan alur.
2. Masuk melalui `/masuk` atau daftar melalui `/daftar`.
3. Registrasi → verifikasi OTP `/verify-otp` → login.
4. Buka `/profile?tab=profile` untuk melengkapi profil.
5. Buka `/profile?tab=daftar` untuk memilih bidang, tanggal, tipe individu/kelompok, dan mengunggah dokumen.
6. Buka `/status` atau `/profile?tab=status` untuk memantau detail, riwayat, dokumen, dan surat balasan.
7. Jika status `revisi`, kirim ulang pendaftaran melalui `POST /api/v1/applications/{id}/resubmit`.
8. Setelah diterima, buka tab progress untuk mengunggah dokumentasi.
9. Setelah masa PKL berakhir, unggah laporan akhir PDF untuk review bila diperlukan; pantau status dan unduh sertifikat setelah diterbitkan admin.

### Alur Admin
1. Login admin melalui `/masuk`.
2. Masuk ke `/admin` untuk melihat statistik dan daftar pendaftaran.
3. Cari/filter pendaftaran, buka detail/dokumen, lalu terima, revisi, atau tolak melalui endpoint status.
4. Kelola bidang dan kuota melalui `/admin/bidang`.
5. Buka `/admin/progress` untuk review dokumentasi.
6. Buka `/admin/landing-page` untuk mengubah konten dan gambar beranda.
7. Buka `/admin/completion-settings` untuk menetapkan kebijakan otomatis; pada detail aplikasi, admin dapat mereview laporan, menyelesaikan manual, mengubah override, dan menerbitkan sertifikat.

### Route Frontend Utama
- Publik: `/`, `/masuk`, `/daftar`, `/verify-otp`, `/lupa-kata-sandi`, `/verifikasi-reset-otp`, `/reset-password`.
- Pemohon: `/profile`, `/status`, `/status-pengajuan`, `/applicant/status`.
- Admin: `/admin`, `/admin/bidang`, `/admin/progress`, `/admin/landing-page`, `/admin/completion-settings`.

### Endpoint API Kunci
- Autentikasi: `POST /api/v1/auth/register|login|verify-otp|forgot-password|verify-reset-otp|reset-password`; `GET /api/v1/auth/me`.
- Bidang/kuota publik: `GET /api/v1/divisions/quotas`; `GET /api/v1/landing-page`.
- Pendaftaran: `GET|POST /api/v1/applications`, `GET /api/v1/applications/{id}`, `POST .../resubmit`, `PUT .../cancel`, `PATCH .../status`.
- Dokumen: `POST /api/v1/documents/upload`, `GET /api/v1/documents/{id}/download`.
- Surat balasan: `POST|GET /api/v1/applications/{id}/acceptance-letter`, `GET .../download`.
- Progress: `GET|POST /api/v1/applications/{applicationId}/progress`, `PUT|DELETE /api/v1/progress/{id}`.
- Penyelesaian PKL: `POST /api/v1/applications/{id}/completion-requests`, `PATCH .../completion-requests/{requestId}`, `PATCH .../completion`, dan `PATCH .../completion-policy`.
- Kebijakan/sertifikat: `GET|PUT /api/v1/admin/completion-settings`, `POST /api/v1/applications/{id}/completion-certificate`, `GET .../completion-certificate/download`.
- Admin: `/api/v1/dashboard/*`, `/api/v1/divisions*`, `/api/v1/quotas*`, `/api/v1/users*`, `/api/v1/admin/progress*`, `/api/v1/admin/landing-page*`, `/api/v1/activity-logs`.
- Socket: `GET /health`, `GET /online-users`, `POST /emit`.

## 5. Ketergantungan/Integrasi Eksternal & Environment Utama

### Komponen Teknis
- Frontend: React 19, Vite 6, React Router, Axios, Tailwind CSS, Lucide, Socket.IO Client.
- Backend: Laravel 13, PHP 8.3+, Laravel Sanctum, DomPDF.
- Database produksi resmi adalah PostgreSQL; SQLite digunakan untuk pengembangan/test dan PHPUnit in-memory.
- Realtime: Node.js/Express/Socket.IO.
- Queue/scheduler Laravel untuk email, job, dan pembersihan data.

### Environment Utama
- Backend: `APP_URL`, `APP_KEY`, `DB_CONNECTION`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`, `MAIL_*`, `QUEUE_CONNECTION`, `FILESYSTEM_DISK`, `DATA_RETENTION_DAYS`.
- Frontend: `VITE_SOCKET_URL` (default `http://localhost:3001`).
- Socket: `PORT` (default `3001`), `CORS_ORIGIN` (default `http://localhost:5173`), `LARAVEL_API_URL`.
- Integrasi email: penyampaian OTP, reset password, dan status pendaftaran melalui mailer Laravel; konfigurasi `.env.example` memakai log atau SMTP sesuai konfigurasi lingkungan.
- Integrasi PDF: generation surat balasan menggunakan DomPDF.
- Penyimpanan: `storage/app/private` untuk dokumen utama, laporan akhir, dan sertifikat; `storage/app/public` untuk avatar, progress, surat balasan, dan aset publik.

## 6. Batasan Teknis, Gap/TODO & Rencana Iterasi Berikutnya

### Batasan/Gap yang Terlihat
- Autentikasi frontend memakai token Sanctum pada `localStorage`; pencurian token/XSS perlu mitigasi tambahan.
- Routing pemohon dan admin telah diarahkan ke `/masuk`.
- Status frontend dan backend disinkronkan pada `menunggu_verifikasi`.
- Dokumen aplikasi aktif adalah CV dan surat rekomendasi; `motivation_letter` hanya tersisa sebagai dukungan skema legacy.
- Navigasi React telah menautkan manajemen pengguna dan activity log.
- Rute dan menu sidebar `/admin/progress` tersedia.
- Endpoint Socket `POST /emit` dilindungi secret internal.
- `DATA_RETENTION_DAYS` telah tersedia pada `.env.example`.
- Landing page seeder dipanggil otomatis oleh `DatabaseSeeder`.
- Pengujian Laravel mencakup beberapa alur nyata; cakupan fitur utama dapat terus ditambah.
- Backup database/storage dan kebijakan hard-delete retensi telah didokumentasikan.
- Realtime hanya mencakup event terpilih. Belum ada jaminan sinkronisasi seluruh data, semua layar, atau klien yang sedang offline.

### Rencana Iterasi Berikutnya
- Perluas test Feature dan test otorisasi untuk alur bisnis serta operasi pemilik/admin yang belum tercakup.
- Pindahkan data sensitif dan kredensial ke secret manager pada deployment produksi.
- Tambahkan monitoring, observability, backup storage/database, dan pemulihan file upload.
- Tambahkan test integrasi Socket.IO untuk fan-out, room, payload, dan pemulihan setelah reconnect.
- Audit event pada operasi CRUD lain, pemulihan setelah reconnect, dan konsistensi REST pada seluruh layar/platform.