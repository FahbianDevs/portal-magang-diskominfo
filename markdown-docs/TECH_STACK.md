# Tech Stack

Dokumen ini merangkum teknologi yang benar-benar terlihat dalam kode dan konfigurasi proyek.

## Framework & Bahasa

- **Frontend:** React 19 dengan JavaScript/JSX.
- **Build frontend:** Vite 6.
- **Routing frontend:** React Router DOM 7.
- **Backend API:** Laravel 13.
- **Bahasa backend:** PHP 8.3+.
- **Realtime server:** Node.js CommonJS dengan Express dan Socket.IO 4.
- **Template backend:** Blade untuk halaman welcome dan email/PDF.

## UI & Styling

- **Styling utama:** Tailwind CSS 4.
- **Vite plugin Tailwind:** `@tailwindcss/vite`.
- **Komponen visual:** komponen JSX buatan sendiri.
- **Icon:** Lucide React.
- **Backend Blade/CSS:** Tailwind melalui Laravel Vite plugin pada halaman welcome.
- **Tidak terdapat:** konfigurasi UI library besar seperti MUI/Ant/Chakra dan tidak ada CSS framework lain yang terdeteksi.

## State & Data Fetching

- State frontend menggunakan React Context dan `useState`/`useEffect`/`useRef`.
- Context utama:
  - `AuthProvider` untuk akun/token.
  - `SocketProvider` untuk koneksi Socket.IO dan notifikasi.
  - `ToastProvider` untuk pesan UI.
- Data REST menggunakan Axios melalui `src/services/api.js`.
- Base API frontend: `/api/v1`, diteruskan Vite ke backend port 8000.
- Timeout Axios: 30 detik.
- Token Sanctum dikirim sebagai header `Authorization: Bearer <token>`.
- Tidak ada Redux, Zustand, TanStack Query/React Query, atau store state lain yang terlihat.
- Tidak ada form library aktif; form saat ini dikelola dengan state React bawaan.

## Database & ORM

- **ORM:** Eloquent Laravel.
- **Arsitektur data:** model, repository, service, controller, dan request validation.
- Database produksi resmi adalah PostgreSQL; SQLite digunakan untuk pengembangan/test dan PHPUnit in-memory.
- Migrasi membuat tabel untuk user/profil, bidang, pendaftaran, anggota kelompok, dokumen, riwayat, OTP, notifikasi, surat balasan, progress, log aktivitas, queue/cache/session, dan personal access token.
- Penyimpanan file menggunakan Laravel filesystem disk `local` dan `public`.

## Autentikasi & Otorisasi

- **Auth API:** Laravel Sanctum personal access tokens.
- Akun memiliki peran `admin` atau `user`.
- Otorisasi admin memakai middleware `role:admin`.
- Pemilik pendaftaran/divisi data dibatasi melalui pengecekan `user_id` di controller/service.
- Registrasi mendukung OTP email 6 digit.
- Frontend menyimpan token dan data user pada `localStorage`.
- Socket server memverifikasi token Sanctum melalui endpoint Laravel `/api/v1/auth/me`.

## Integrasi API & Environment

### Backend Laravel
- `APP_URL`, `APP_KEY`, `APP_ENV`, `APP_DEBUG`.
- `DB_CONNECTION`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`, dan opsi database terkait.
- `MAIL_MAILER`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME`.
- `QUEUE_CONNECTION`, `CACHE_STORE`, `SESSION_DRIVER`, `FILESYSTEM_DISK`.
- `SOCKET_SERVER_URL` untuk pemanggilan endpoint emit Socket.IO.
- `DATA_RETENTION_DAYS` digunakan untuk retention pendaftaran ditolak (default kode: 180).
- Konfigurasi tambahan tersedia untuk AWS/Redis/Slack/Postmark/Resend, tetapi belum ada bukti integrasi aktif dalam kode aplikasi utama.

### Frontend React
- `VITE_SOCKET_URL`, default kode `http://localhost:3001`.
- Tidak ada env API khusus; `/api/v1` diproksikan Vite ke backend port 8000 saat development.

### Socket Server
- `PORT`, default kode `3001`.
- `CORS_ORIGIN`, default kode origin Vite `http://localhost:5173`.
- `LARAVEL_API_URL` untuk verifikasi token dengan backend.

### Integrasi Aktif
- REST API Laravel.
- Socket.IO untuk subset event aplikasi: pengajuan dibuat/diubah, kuota, notifikasi, pengguna baru, pengumuman, statistik admin, dan jumlah pengguna online. Tidak semua data aplikasi disiarkan atau disinkronkan ke semua layar/perangkat.
- Database Laravel dan REST API adalah sumber kebenaran; frontend memuat ulang data yang relevan setelah reconnect. Laravel mencoba broadcast hingga tiga kali (jeda 200 ms) dan mencatat kegagalan; tidak ada antrean persisten atau replay event.
- Laravel Mail untuk OTP dan pemberitahuan email.
- Laravel queue dan scheduler.
- DomPDF untuk surat balasan PDF.
- Penyimpanan lokal Laravel: storage privat untuk dokumen aplikasi, laporan akhir, dan sertifikat; storage publik untuk avatar, progress, surat balasan, dan aset beranda.
- Job `CompleteExpiredApplicationsJob` dan cleanup menggunakan Laravel Scheduler/Queue. Penyelesaian PKL dijalankan setiap hari pukul 02:15 dan memerlukan scheduler serta queue worker aktif.

Nilai rahasia dan kredensial sengaja tidak dicantumkan pada dokumen ini.

## Tooling, Build, Lint & Test

### Frontend
- Skrip: `npm run dev`, `npm run build`, `npm run preview`, `npm run lint`, `npm run lint:a11y`, `npm run format`, `npm run format:check`.
- ESLint dan Prettier dikonfigurasi untuk source frontend.
- Playwright tersedia melalui `npm run test:e2e`; cakupan E2E saat ini masih dasar.

### Backend
- Composer untuk dependency PHP.
- Artisan untuk migration, seeder, server, queue, scheduler, dan test.
- PHPUnit 12 untuk unit/feature test.
- Laravel Pint untuk formatting/PHP lint style.
- Tersedia test Feature/Unit, termasuk beberapa alur aplikasi; cakupan bisnis dan otorisasi masih perlu diperluas.
- `phpunit.xml` menjalankan Unit dan Feature menggunakan SQLite in-memory.

### Socket Server
- Skrip: `npm start` dan `npm run dev`.
- Tidak ada lint, formatter, atau test runner yang dikonfigurasi.

## Struktur Folder Utama

- `backend/`: API Laravel, migration, model, service, repository, controller, mail, PDF view, dan test.
- `backend/routes/api.php`: seluruh route REST `/api/v1`.
- `backend/app/`: domain dan lapisan implementasi backend, termasuk service, models, controller, dan job penyelesaian PKL.
- `backend/database/`: migration dan seeder.
- `backend/resources/views/`: template email/PDF dan halaman welcome.
- `magang-diskominfo/`: aplikasi React/Vite.
- `magang-diskominfo/src/pages/`: landing, autentikasi, pemohon, dan admin.
- `magang-diskominfo/src/components/`: komponen toast dan dropdown notifikasi.
- `magang-diskominfo/src/hooks/`: autentikasi dan Socket.IO context.
- `magang-diskominfo/src/layouts/`: layout publik, auth, dan admin.
- `magang-diskominfo/src/services/api.js`: instance Axios.
- `socket-server/`: server realtime Node.js/Socket.IO.
- `markdown-docs/`: dokumentasi PRD dan tech stack.

Status pendaftaran mencakup `selesai` sebagai hasil akhir terpisah dari `diterima`. Status otomatis diproses sehari setelah `tgl_selesai` sesuai kebijakan yang dapat diatur global dan dioverride per aplikasi; laporan akhir dan sertifikat disimpan privat. Cakupan realtime tetap terbatas dan gap reconnect/event dijelaskan di [PRD.md](PRD.md), [API.md](../API.md), dan [TASKS.md](../TASKS.md).

## Package Terlihat Tidak Terpakai atau Duplikat

- `react-hook-form`, `@hookform/resolvers`, dan `zod` telah dihapus karena belum digunakan.
- `jsonwebtoken` telah dihapus dari socket server; autentikasi saat ini memverifikasi token melalui Laravel API.
- Konfigurasi backend memiliki `laravel-vite-plugin`, Tailwind, dan Vite untuk welcome Blade; frontend React memiliki konfigurasi Vite sendiri.
- Root `package-lock.json` hanya berisi lockfile kosong dan tidak menunjukkan dependency proyek; dependency aktual berada pada folder frontend, backend, dan socket server.
- Tidak terdapat package manager atau dependency global tunggal di root.
- Backend `package.json` memakai Tailwind/Vite untuk assets Blade, sedangkan frontend React memakai stack Vite/Tailwind terpisah.