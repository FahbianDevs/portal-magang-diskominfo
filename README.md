# Portal Magang & Praktik Kerja Lapangan (PKL) Diskominfo Kukar 🚀

Portal resmi pendaftaran dan manajemen kegiatan Magang / Praktik Kerja Lapangan (PKL) di lingkungan **Dinas Komunikasi dan Informatika (Diskominfo) Kabupaten Kutai Kartanegara**.

---

## 🛠️ Arsitektur Fullstack & Teknologi

Proyek ini menggunakan arsitektur fullstack terintegrasi:

1. **Frontend (`/magang-diskominfo`)**
   - **Framework**: React 19 + JSX + Vite
   - **Styling**: Tailwind CSS (Desain modern, glassmorphism, responsive, sesuai desain UI Figma)
   - **Fitur Utama**:
     - Beranda informatif (pilihan bidang, testimoni, FAQ)
     - Dashboard Pemohon (3 menu: `PROFILE`, `DAFTAR`, `STATUS`) dengan form pengajuan PKL & upload dokumen (CV, Motivation Letter, Surat Pengantar)
     - Dashboard Admin (manajemen pendaftar, seleksi dokumen, filter status)

2. **Backend API (`/backend`)**
   - **Framework**: Laravel 13 (PHP 8.3+)
   - **Database**: PostgreSQL (`diskominfo_pkl`)
   - **Autentikasi**: Laravel Sanctum (Token-based API Auth)

3. **Socket / Notification Server (`/socket-server`)**
   - **Runtime**: Node.js + Socket.io / WebSocket

---

## 📂 Struktur Direktori Proyek

```
Diskominfo/
├── backend/               # Laravel REST API Server (Port 8000)
├── magang-diskominfo/     # React JSX + Tailwind CSS Frontend App (Port 5173)
├── socket-server/         # Realtime WebSocket Server
├── docs/                  # Dokumentasi teknis tambahan
├── API.md                 # Spesifikasi endpoint REST API
├── ERD.md                 # Entity Relationship Diagram (ERD) Database
└── INSTALL.md             # Panduan instalasi dan deployment
```

---

## Cara Menjalankan Proyek secara Lokal

Panduan lengkap, termasuk konfigurasi PostgreSQL, restore/export database, ekstensi PHP, storage, dan troubleshooting tersedia di [INSTALL.md](INSTALL.md).

### 1️⃣ Menjalankan Backend Laravel (API)

Buka terminal pertama di folder `backend`:

```bash
cd backend
composer install
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
php artisan serve
```

> _Server API aktif di `http://localhost:8000`_

### 2️⃣ Menjalankan Frontend React (Vite)

Buka terminal kedua di folder `magang-diskominfo`:

```bash
cd magang-diskominfo
npm install
npm run dev
```

> _Aplikasi web aktif di `http://localhost:5173`_

### 3. Menjalankan Socket Server

Buka terminal ketiga:

```powershell
cd socket-server
npm install
npm start
```

> _Server realtime aktif di `http://localhost:3001`_

---

## 👥 Hak Cipta & Lisensi

&copy; 2026 **Dinas Komunikasi dan Informatika (Diskominfo) Kabupaten Kutai Kartanegara**. Seluruh Hak Cipta Dilindungi.
