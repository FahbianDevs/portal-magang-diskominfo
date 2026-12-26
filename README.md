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
     - Dashboard Pemohon untuk profil, pengajuan, status, dokumen, surat balasan, dan dokumentasi progress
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
├── markdown-docs/         # PRD dan dokumentasi tech stack
├── API.md                 # Spesifikasi endpoint REST API
├── DESIGN.md              # Ringkasan design system
├── ERD.md                 # Entity Relationship Diagram (ERD) Database
└── INSTALL.md             # Panduan instalasi dan deployment
```

## Siklus PKL dan pembaruan data

- Status pendaftaran mencakup `draft`, `menunggu_verifikasi`, `revisi`, `diterima`, `ditolak`, `dibatalkan`, dan `selesai`. `diterima` berarti peserta diterima, bukan otomatis lulus.
- Penyelesaian dapat dilakukan admin secara manual, setelah review laporan akhir, atau otomatis sesuai kebijakan global/override aplikasi. Otomasi memproses aplikasi sehari setelah `tgl_selesai` melalui job terjadwal harian pukul 02:15.
- Peserta dapat mengirim laporan akhir PDF maksimal 10 MB. Admin dapat memilih persyaratan laporan saat menyelesaikan manual. Sertifikat PDF privat dapat diterbitkan untuk ketua saja atau semua peserta kelompok.
- Saat selesai, riwayat status disimpan, progress menjadi arsip read-only bagi pemohon, dan kuota dilepas sesuai total orang pada aplikasi (ketua + anggota).
- Tidak semua data diperbarui realtime. Backend menyiarkan event Socket.IO terpilih; layar berlangganan dapat memuat ulang data. Database/API tetap menjadi sumber utama, dan reconnect tidak menjamin semua layar/perangkat otomatis diperbarui.

Kebijakan dan backlog sinkronisasi realtime dicatat di [TASKS.md](TASKS.md). Ringkasan kebutuhan ada di [markdown-docs/PRD.md](markdown-docs/PRD.md), skema di [SCHEMA.md](SCHEMA.md), dan detail endpoint di [API.md](API.md).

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
