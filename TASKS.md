# Task List

## [x] Sudah Ada / Selesai

### Struktur & Infrastruktur

- [x] Frontend React 19 + JSX dan Vite tersedia di `magang-diskominfo`.
- [x] Backend Laravel 13 + PHP 8.3+ tersedia di `backend`.
- [x] Socket server Node.js/Express/Socket.IO tersedia di `socket-server`.
- [x] Base API REST tersedia dengan prefix `/api/v1`.
- [x] Migrasi database untuk akun, profil, bidang, pendaftaran, dokumen, riwayat, OTP, notifikasi, surat, progress, log, dan kuota tersedia.
- [x] Seeder admin, pemohon demo, dan bidang awal tersedia.
- [x] Konfigurasi SQLite, MySQL/MariaDB, PostgreSQL, dan SQL Server tersedia di Laravel.
- [x] Public landing page dan halaman beranda CMS tersedia.

### Autentikasi & Profil

- [x] Registrasi pemohon dan verifikasi OTP tersedia.
- [x] Login menggunakan email atau NIK/NISN/NIM tersedia.
- [x] Lupa password, OTP reset, dan reset password tersedia.
- [x] Sanctum bearer token tersedia untuk API.
- [x] Middleware role `admin` tersedia.
- [x] Edit profil, foto profil, identitas, institusi, alamat, telepon, dan password tersedia.
- [x] Logout dan sinkronisasi user saat ini tersedia.

### Pendaftaran & Kuota

- [x] Pilihan bidang dengan kuota publik tersedia.
- [x] Pendaftaran individu tersedia.
- [x] Pendaftaran kelompok tersedia dengan ketua + maksimal 5 anggota.
- [x] Pembuatan nomor registrasi tersedia.
- [x] Cegah pemohon membuat lebih dari satu pengajuan aktif tersedia.
- [x] Lock kuota database dan validasi slot tersedia saat submit.
- [x] Upload CV dan surat rekomendasi tersedia.
- [x] Status pendaftaran `draft`, `menunggu_verifikasi`, `revisi`, `diterima`, `ditolak`, dan `dibatalkan` tersedia.
- [x] Pembatalan pengajuan pemohon tersedia.
- [x] Pengiriman ulang pengajuan berstatus revisi tersedia.
- [x] Riwayat perubahan status tersedia.

### Admin

- [x] Dashboard statistik aplikasi, kuota, user, grafik, dan acceptance rate tersedia.
- [x] Daftar pendaftaran dengan filter pencarian/status/bidang/paginasi tersedia.
- [x] Admin dapat melihat detail dan dokumen pendaftaran.
- [x] Admin dapat menerima, menolak, merevisi, atau membatalkan pendaftaran.
- [x] Admin dapat mengubah tanggal pelaksanaan saat menerima.
- [x] CRUD bidang tersedia.
- [x] Pembaruan kuota tersedia.
- [x] Endpoint pengelolaan user tersedia.
- [x] Endpoint activity log tersedia.
- [x] Editor konten landing page tersedia.

### Surat, Dokumen & Progress

- [x] Download/pengunduhan dokumen pendaftar tersedia dengan pengecekan pemilik/admin.
- [x] Pembuatan surat balasan PDF dan unduh surat tersedia untuk status diterima.
- [x] Upload dokumentasi progres tersedia untuk pendaftaran diterima.
- [x] Progress mendukung JPG/JPEG/PNG/PDF hingga 10 MB.
- [x] Pemohon dapat mengubah dan menghapus progress miliknya.
- [x] Admin dapat memfilter dan memperbarui status/catatan progress.

### Realtime & Pemeliharaan

- [x] Socket.IO terhubung ke frontend untuk aplikasi, kuota, notifikasi, dan pengguna online.
- [x] Notifikasi database dan dropdown notifikasi tersedia.
- [x] Job cleanup pendaftaran ditolak dijadwalkan harian pukul 02.00.
- [x] Laravel Pint terdaftar sebagai formatter PHP.
- [x] PHPUnit dan test suite Laravel tersedia sebagai kerangka Unit/Feature.

## [/] Belum Tuntas / Parsial

### UI & Routing

- [x] Sinkronkan fallback route pemohon yang belum terautentikasi: `ProfilePage` mengarah ke `/login`, sedangkan route React yang ada hanya `/masuk`.
- [x] Sinkronkan status statistik frontend: UI memakai `menunggu`, sedangkan backend memakai `menunggu_verifikasi`.
- [x] Tambahkan tautan menu `/admin/progress` pada sidebar admin.
- [x] Perjelas UI untuk pengelolaan user dan activity log.
  - Endpoint backend tersedia.
  - Belum ada route/menu React khusus yang terlihat.
- [x] Sinkronkan dokumentasi lama dengan implementasi aktual.
- [x] Periksa konsistensi halaman landing/CMS.
- [x] Lengkapi pengelolaan sidebar dan route guard pemohon/admin secara konsisten.

### API & Integrasi

- [x] Lengkapi sinkronisasi notifikasi REST dengan state realtime frontend.
- [x] Tambahkan autentikasi/secret internal pada `POST /emit` Socket.IO agar hanya backend Laravel yang dapat memicu broadcast.
- [x] Standardkan penggunaan `SOCKET_SERVER_URL`, `VITE_SOCKET_URL`, `CORS_ORIGIN`, dan `LARAVEL_API_URL` pada deployment.
- [x] Tambahkan `DATA_RETENTION_DAYS` ke `.env.example` agar konfigurasi retention cleanup terlihat saat instalasi.
- [x] Audit dependensi aktif dan package deklaratif.
  - `react-hook-form`, `@hookform/resolvers`, dan `zod` sudah dihapus karena belum digunakan.
  - `jsonwebtoken` sudah dihapus dari Socket.IO; autentikasi tetap memakai verifikasi melalui Laravel API.

### Database & Storage

- [x] Tentukan database produksi resmi: PostgreSQL; SQLite tetap untuk pengembangan dan test.
- [x] Audit backup dan retention file upload: dokumen privat, progress publik, dan surat balasan ikut dibersihkan.
- [x] Pastikan dokumentasi dan proses deploy menyertakan `php artisan storage:link`.
- [x] Sinkronkan format dan contoh nomor registrasi.
  - Kode saat ini menghasilkan `PKL-YYYYMM-XXXX`.
  - ERD lama menyebut `PKL-YYYYMMDD-XXXX`.

### Testing

- [/] Ganti atau tambah test contoh dengan test alur nyata.
  - `ExampleTest` saat ini adalah test Laravel bawaan.
  - Test unit hanya berisi assertion `true`.
- [/] Tambahkan test PHPUnit untuk auth/OTP/reset password.
- [/] Tambahkan test quota dan concurrency pengajuan kelompok/individu.
- [/] Tambahkan test otorisasi pemilik pendaftaran/dokumen dan role admin.
- [/] Tambahkan test upload dokumen/progress dan surat balasan.
- [/] Tambahkan test frontend `(perlu cek tool/test runner)`; belum ada Vitest/Jest/Playwright dikonfigurasi.

## [ ] Belum Dibuat / Perlu Dikerjakan

### UI

- [x] Tambahkan halaman atau komponen UI untuk manajemen user berdasarkan endpoint `/users`.
- [x] Tambahkan halaman atau komponen UI untuk activity log berdasarkan endpoint `/activity-logs`.
- [x] Tambahkan linting frontend dan skrip format.
- [x] Tambahkan test E2E dasar untuk landing dan route daftar/login; alur OTP/submit penuh masih perlu data test.
- [x] Tambahkan pemeriksaan accessibility lint untuk form, modal, dropdown, dan navigasi; audit terus menghasilkan warning form legacy yang terpisah dari error kritis lint.
- [x] Tambahkan loading/error state dan empty state yang konsisten pada halaman utama serta komponen bersama untuk penggunaan lintas halaman.
- [x] Tambahkan konfirmasi dan validasi UI untuk perubahan status, pembatalan, dan penghapusan.

### API/Backend

- [x] Tambahkan rate limit pada endpoint OTP, login, register, reset password, dan emit.
- [ ] Audit seluruh route untuk kasus otorisasi lintas user dan resource.
- [x] Tambahkan response consistency/error format untuk API yang belum memakai envelope standar.
- [/] Tambahkan queue worker production untuk email/job; konfigurasi database queue dan retry sudah tersedia, process production masih perlu provisioning.
- [x] Tambahkan validasi scheduler queue cleanup pada environment produksi.
- [x] Tambahkan secret/token internal untuk komunikasi backend → socket server.
- [x] Tambahkan monitoring/log khusus untuk kegagalan email dan generate PDF.
- [x] Tambahkan mekanisme retry untuk mail dan queue; alert provider tetap perlu konfigurasi operasi.
- [x] Konfirmasi dokumen aplikasi: cukup CV dan surat rekomendasi; `motivation_letter` merupakan sisa legacy dan tidak dipakai alur aplikasi aktual.

### Database

- [x] Tambahkan migration/seed untuk halaman landing dalam alur setup default bila CMS perlu selalu tersedia.
- [/] Tambahkan backup database dan restore drill; skrip backup tersedia, jadwal dan restore drill produksi masih perlu jadwal operasi.
- [x] Tambahkan backup file `storage/app/public` dan `storage/app/private` melalui skrip backup terpusat.
- [x] Tambahkan indeks untuk query status-kuota dan cleanup retensi.
- [x] Tentukan policy pendaftaran ditolak: hard-delete otomatis setelah 180 hari beserta dokumen terkait.

### Testing

- [ ] Buat test Laravel untuk status dan riwayat perubahan.
- [ ] Buat test Laravel untuk surat balasan dan pembuatan PDF.
- [ ] Buat test Laravel untuk cleanup retention.
- [ ] Buat test Socket.IO untuk room, auth, dan broadcast.
- [ ] Tambahkan coverage/threshold CI `(perlu cek target)`.
- [ ] Tambahkan test build frontend dan backend pada CI `(perlu cek CI provider)`.

### Deployment & Operasi

- [ ] Tambahkan Docker/Compose atau script deployment yang belum ada `(perlu cek target hosting)`.
- [ ] Tambahkan workflow CI/CD `(perlu cek platform)`.
- [ ] Tambahkan konfigurasi environment produksi untuk frontend/backend/socket.
- [ ] Tambahkan HTTPS/reverse proxy dan domain produksi `(perlu cek)`.
- [ ] Tambahkan health check untuk backend dan socket; backend sudah punya `/up`.
- [ ] Tambahkan queue worker dan Laravel scheduler sebagai process terpisah pada produksi.
- [ ] Tambahkan monitoring, log aggregation, dan alert `(perlu cek tooling)`.
- [ ] Tentukan proses backup/restore database dan storage.
- [ ] Tentukan target uptime, throughput, dan response time SLA `(perlu cek)`.

### TAHAP BARU [26 DEC 2026]

### Siklus Akhir PKL

- [x] Tetapkan penyelesaian manual admin, review laporan akhir peserta, dan pilihan otomatis pada hari setelah `tgl_selesai`; status `diterima` tidak disamakan dengan lulus.
- [x] Tetapkan hasil akhir: status `selesai`, riwayat perubahan, progress sebagai arsip read-only, serta sertifikat PDF untuk ketua saja atau seluruh anggota kelompok.
- [x] Tetapkan kebijakan otomatis global dengan override per pendaftaran: `auto_without_evidence`, `auto_if_report_submitted`, atau `no_auto_with_pending_review` (default).
- [x] Tambahkan status, metadata penyelesaian, tabel pengajuan laporan, sertifikat, dan konfigurasi kebijakan ke skema database tanpa mengubah arti status pendaftaran sebelumnya.
- [x] Implementasikan API, otorisasi pemohon/admin, notifikasi, UI, broadcast status/kuota, dan pengembalian kuota sesuai jumlah peserta termasuk anggota kelompok.
- [x] Tampilkan status akhir, formulir laporan, hasil review, dan unduhan sertifikat kepada pemohon; admin dapat meninjau laporan, menandai selesai manual, mengatur kebijakan, dan menerbitkan sertifikat.
- [x] Tambahkan test untuk persetujuan/penolakan laporan, penyelesaian manual/otomatis, batas tanggal, kebijakan/override, kuota kelompok, penerbitan sertifikat, pengajuan ulang, pembatalan, dan arsip progress read-only.
- [x] Perbarui dokumentasi API, PRD, skema, ERD, operasi scheduler, dan alur pengguna.

### Cakupan Sinkronisasi Realtime

- [x] Dokumentasikan katalog event Socket.IO yang terpakai dan tetapkan API/database sebagai sumber data utama.
- [/] Perubahan penerimaan dan penyelesaian PKL menyiarkan `application:updated` ke room admin dan pemilik serta memperbarui statistik admin; audit event untuk seluruh operasi CRUD masih perlu dilanjutkan.
- [x] Pastikan layar landing, pemohon, dan admin yang relevan melakukan refresh REST setelah koneksi pulih; API/database tetap menjadi sumber kebenaran.
- [x] Implementasikan retry broadcast terbatas beserta log kegagalan dan refresh REST pada reconnect; tidak ada antrean persisten atau replay event.
- [x] Tambahkan test integrasi Socket.IO untuk fan-out ke room pemilik/admin, pembatasan penerima, payload, dan proteksi endpoint internal; tes retry HTTP tersedia di backend.
- [/] Dokumentasikan cakupan event dan batas sinkronisasi; pemulihan reconnect sudah diimplementasikan, tetapi belum memiliki test end-to-end UI.
