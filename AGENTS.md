# AGENTS.md

Panduan ringkas untuk perubahan kode pada repository ini.

## 1. Stack & Struktur Utama

- **Frontend:** React 19 + JSX, Vite, Tailwind CSS 4, React Router, Axios, Socket.IO Client.
- **Backend:** Laravel 13, PHP 8.3+, Eloquent, Laravel Sanctum, DomPDF.
- **Realtime:** Node.js CommonJS, Express, Socket.IO.
- Struktur:
  - `backend/`: API Laravel, migration, model, repository, service, controller, mail, PDF, test.
  - `backend/routes/api.php`: route REST dengan prefix `/api/v1`.
  - `backend/app/`: domain dan lapisan backend.
  - `backend/database/`: migration dan seeder.
  - `magang-diskominfo/src/`: aplikasi React.
  - `magang-diskominfo/src/pages/`: halaman landing, auth, pemohon, dan admin.
  - `magang-diskominfo/src/layouts/`, `components/`, `hooks/`, `services/`: layout, UI shared, context, dan API client.
  - `socket-server/src/`: server realtime, middleware autentikasi, dan event.
  - `markdown-docs/`: PRD dan dokumentasi teknis.

## 2. Perintah Build/Test/Lint/Dev

### Root/backend

- Instalasi awal backend: `cd backend && composer install`.
- Jalankan backend: `cd backend && php artisan serve`.
- Jalankan setup/dev Laravel: `composer run dev` dari folder `backend`.
- Build aset Blade backend: `cd backend && npm install && npm run build`.
- Migrasi: `cd backend && php artisan migrate`.
- Migrasi dan seeder: `cd backend && php artisan migrate --seed`.
- Test Laravel: `cd backend && php artisan test` atau `composer test`.
- Format PHP: `cd backend && ./vendor/bin/pint`.

### Frontend

- `cd magang-diskominfo && npm install`
- Development: `npm run dev`
- Build: `npm run build`
- Preview build: `npm run preview`
- Lint: `npm run lint` atau `npm run lint:a11y`
- Format: `npm run format` / `npm run format:check`
- E2E: `npm run test:e2e` (Playwright)

### Socket server

- `cd socket-server && npm install`
- Development/watch: `npm run dev`
- Jalankan: `npm start`
- Tidak ada skrip test/lint.

## 3. Konvensi Penamaan & Gaya Kode Aktual

- Backend mengikuti namespace PSR-4 `App\...`.
- Class PHP menggunakan `PascalCase`; class Laravel umum memakai `Model`, `Controller`, `Request`, `Service`, `Repository`.
- Method PHP menggunakan `camelCase`; field database dan payload API menggunakan `snake_case`/nama Indonesia seperti `nama_lengkap`, `bidang_id`, dan `tgl_mulai`.
- Model Eloquent berada di `app/Models`; tabel Indonesia seperti `pendaftaran`, `bidang`, dan `profil_pemohon`.
- Frontend menggunakan nama file komponen React `PascalCase.jsx` dan folder lowercase/bercampur sesuai area fitur.
- Fungsi/variable/component React menggunakan `camelCase` atau `PascalCase` untuk komponen.
- Frontend saat ini menggunakan JSX tanpa semicolon; backend mengikuti style Laravel/PHP yang lebih terverbal dengan blok pemisah komentar.
- Pertahankan pemisahan backend: Controller tipis, validasi via `FormRequest`, perubahan domain via `Service`, akses database via `Repository/Model`.
- Tailwind ditulis langsung sebagai class JSX; hindari menambah CSS global bila class Tailwind sudah cukup.
- Gunakan path import relatif yang sudah dipakai; tidak ada alias/path mapping konfigurasi yang terlihat.

## 4. Pola Data/API/Auth

- API base frontend adalah `/api/v1`; Vite meneruskan `/api` ke `http://localhost:8000` saat development.
- `magang-diskominfo/src/services/api.js` adalah satu-satunya instance Axios utama.
- Axios menambahkan bearer token Sanctum dari `localStorage`; respons 401 menghapus session dan mengarahkan ke `/masuk` untuk route terlindungi.
- Backend memakai Laravel Sanctum pada route `auth:sanctum`.
- Route admin berada di middleware `role:admin`.
- Perlu menjaga pengecekan kepemilikan resource pemohon di controller: pemohon hanya boleh mengakses pengajuan miliknya sendiri.
- Form submit/pengunggahan file memakai `FormData` dan header `multipart/form-data`.
- Respons API umumnya memakai `{ success, message?, data?, meta? }`.
- Tabel state status pendaftaran saat ini: `draft`, `menunggu_verifikasi`, `revisi`, `diterima`, `ditolak`, `dibatalkan`.
- Frontend/Socket memakai Context untuk auth, toast, dan socket; tidak ada Redux/TanStack Query/Zustand.
- Socket server memakai token untuk mendapatkan data user dari `/api/v1/auth/me`; event realtime meliputi application, quota, notification, dan online users.
- Status dan kuota harus diperbarui melalui backend lalu disinkronkan melalui Socket.IO; jangan hanya mengubah state frontend.
- Database/backend REST tetap menjadi sumber kebenaran; Socket.IO hanya mencakup event tertentu, bukan seluruh data atau semua layar/perangkat.
- Status pendaftaran mencakup `selesai` sebagai hasil akhir terpisah dari `diterima`. Admin dapat menyelesaikan secara manual atau melalui review laporan; job harian dapat menyelesaikan aplikasi setelah `tgl_selesai` terlewati sesuai kebijakan global/override. Perubahan status harus tetap sinkron dengan kuota, riwayat, notifikasi, API, UI, dan test.

## 5. Batasan & Larangan Penting

- Jangan ubah prefix `/api/v1`, nama endpoint, status, atau shape resource tanpa memperbarui seluruh pemanggil React.
- Jangan mengganti pola auth Sanctum/token atau role `user|admin` tanpa migrasi/alur yang lengkap.
- Jangan membiarkan route admin atau aksi data lintas pemohon melewati middleware/authorization yang ada.
- Jangan mengubah transaksi kuota atau pengurangan slot secara sembarang. Pengajuan memakai database transaction dan `lockForUpdate()`.
- Jangan menghapus pengecekan satu pengajuan aktif atau menghitung ulang slot kelompok sebagai satu slot:
  - individu: 1 slot;
  - kelompok: ketua + anggota, maksimum total 6 orang.
- Pertahankan batas upload aktual:
  - CV dan surat rekomendasi: maks. 5 MB, PDF/JPG/JPEG/PNG;
  - progress: maks. 10 MB, JPG/JPEG/PNG/PDF.
- Jangan menyimpan file aplikasi rahasia hanya pada storage publik; pemakaian storage privat/publik saat ini sudah dibedakan.
- Jangan menambah token, password, `.env`, atau kredensial ke source/commit.
- Jangan mengubah field/status lama tanpa memeriksa resource, UI, migration, dan filter admin/pemohon.
- Jangan mengandalkan `motivation_letter` sebagai fitur aplikasi aktual; implementasi saat ini memakai `cv` dan `recommendation_letter`.
- Jangan mengubah `menunggu_verifikasi` menjadi singkatan lain tanpa sinkronisasi UI; nilai frontend lama `menunggu` tidak boleh dipakai sebagai status backend baru.
- Jangan menghapus job cleanup ditolak atau mengubah retention tanpa mempertimbangkan jadwal `02:00` dan cascade dokumen/data.
- Jangan menambahkan asumsi kelulusan PKL hanya berdasarkan tanggal selesai; lihat keputusan terbuka di `TASKS.md`.
- Tambahkan atau perluas test Feature/Unit untuk perilaku baru; cakupan alur bisnis dan otorisasi masih perlu ditingkatkan.
