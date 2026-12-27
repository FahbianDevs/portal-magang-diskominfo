# Dokumentasi API — Sistem Pendaftaran PKL Diskominfo

Base URL: `http://localhost:8000/api/v1`

---

## 1. Autentikasi (`/auth`)

### `POST /auth/register`
Mendaftarkan akun pemohon baru.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "password_confirmation": "password123",
  "nama_lengkap": "John Doe",
  "nik_nisn_nim": "102022330310",
  "institusi": "Universitas Brawijaya",
  "jurusan": "Teknik Informatika",
  "no_whatsapp": "081234567890",
  "alamat": "Malang"
}
```

### `POST /auth/verify-otp`
Memverifikasi kode OTP 6-digit.

**Request Body:**
```json
{
  "email": "user@example.com",
  "otp": "123456"
}
```

### `POST /auth/login`
Masuk ke akun.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

---

## 2. Bidang & Kuota (`/divisions`)

### `GET /divisions/quotas` (Publik)
Mendapatkan daftar bidang beserta sisa kuota dan persentase terpakai.

### `GET /divisions` (Authenticated)
Mendapatkan daftar semua bidang.

### `POST /divisions` (Admin)
Membuat bidang baru.

---

## 3. Pendaftaran PKL (`/applications`)

### `GET /applications` (Authenticated)
- **User**: Mendapatkan pendaftaran milik sendiri.
- **Admin**: Mendapatkan semua pendaftaran (dukungan filter `status`, `search`, `page`, `per_page`).

### `POST /applications` (User)
Mengajukan pendaftaran PKL baru (Multipart Form Data).

**Form Fields:**
- `bidang_id`: ID Bidang
- `tgl_mulai`: YYYY-MM-DD
- `tgl_selesai`: YYYY-MM-DD
- `cv`: File (PDF/JPG/PNG max 5MB)
- `recommendation_letter`: File (PDF/JPG/PNG max 5MB)

Dokumen aktif pada alur pengajuan adalah CV dan surat rekomendasi. `motivation_letter` merupakan sisa legacy, bukan persyaratan aktif.

### `PATCH /applications/{id}/status` (Admin)
Memperbarui status pendaftaran (Terima/Tolak/Revisi).

**Request Body:**
```json
{
  "status": "diterima",
  "catatan": "Selamat! Pendaftaran Anda disetujui."
}
```

Status pendaftaran: `draft`, `menunggu_verifikasi`, `revisi`, `diterima`, `ditolak`, `dibatalkan`, dan `selesai`. `diterima` berarti lolos seleksi, bukan berarti telah menyelesaikan PKL. Tanggal `tgl_selesai` tidak mengubah status pada hari yang sama; kebijakan otomatis diproses job harian pada hari berikutnya.

### Siklus akhir PKL (`/applications`)

| Method dan endpoint | Akses | Tujuan |
| --- | --- | --- |
| `POST /applications/{id}/completion-requests` | Pemilik aplikasi | Ajukan penyelesaian dan unggah laporan akhir PDF maks. 10 MB (`report`, optional `note`); file disimpan privat. |
| `PATCH /applications/{id}/completion-requests/{requestId}` | Admin | Set `status` ke `disetujui` atau `ditolak`, dengan `review_note` opsional. Persetujuan mengubah status aplikasi menjadi `selesai`. |
| `GET /applications/{id}/completion-requests/{requestId}/report` | Admin | Unduh laporan akhir privat. |
| `PATCH /applications/{id}/completion` | Admin | Tandai selesai manual (`require_report` boolean opsional, default `false`; `note` opsional). |
| `PATCH /applications/{id}/completion-policy` | Admin | Set override `policy` per aplikasi; kirim `null` untuk kembali memakai kebijakan global. |
| `POST /applications/{id}/completion-certificate` | Admin | Terbitkan/ganti sertifikat PDF setelah status `selesai`; body berisi `recipient_scope: leader|all`, `signatory_name?`, `signatory_title?`. `all` membuat satu halaman per ketua/anggota kelompok. |
| `GET /applications/{id}/completion-certificate/download` | Pemilik aplikasi/Admin | Unduh sertifikat privat yang sudah diterbitkan admin. |

### Kebijakan otomatis (`/admin/completion-settings`) — Admin

- `GET /admin/completion-settings`: kebijakan global dan daftar nilai yang diizinkan.
- `PUT /admin/completion-settings`: `{ "policy": "auto_without_evidence|auto_if_report_submitted|no_auto_with_pending_review" }`.
- Kebijakan global default: `no_auto_with_pending_review`; override pada aplikasi, bila ada, mengalahkan nilai global.
- `auto_without_evidence`: otomatis selesai sehari setelah tanggal akhir tanpa syarat laporan.
- `auto_if_report_submitted`: otomatis selesai sehari setelah tanggal akhir bila ada laporan akhir tersimpan.
- `no_auto_with_pending_review`: otomatis selesai sehari setelah tanggal akhir selama tidak ada pengajuan laporan yang masih menunggu review admin.
- Job `CompleteExpiredApplicationsJob` dijadwalkan harian pukul 02:15. Lingkungan produksi harus menjalankan Laravel scheduler dan queue worker.

Penyelesaian mencatat `completed_at` dan riwayat `diterima` → `selesai`, mengembalikan kuota sesuai jumlah peserta (ketua + anggota), membuat notifikasi, serta mengirim `application:updated`, `stats:updated`, dan `quota:updated`. Progress tetap dapat dibaca sebagai arsip tetapi pemohon tidak dapat mengubah/menghapusnya setelah selesai. Surat penerimaan tetap dapat diunduh.

Resource aplikasi dapat menambahkan `completed_at`, `completion_automation_policy`, `completion_request` (status, nama laporan, catatan/timestamp), dan `completion_certificate` (scope serta waktu terbit). File laporan dan sertifikat tidak diekspos sebagai URL publik.

---

## 4. Dokumen (`/documents`)

### `GET /documents/{id}/download` (Authenticated)
Mengunduh file dokumen terenkripsi/terproteksi.

---

## 5. Dashboard & Statistik (`/dashboard` - Admin)

### `GET /dashboard/stats`
Mendapatkan angka statistik utama (pendaftaran, kuota, user).

### `GET /dashboard/charts`
Mendapatkan data grafik bulanan, distribusi bidang, dan *acceptance rate*.

---

## 6. Realtime dan konsistensi data

Database/API Laravel adalah sumber data utama. Socket.IO hanya menyiarkan perubahan tertentu kepada klien/room yang berlangganan; tidak semua tabel, operasi, layar, atau perangkat disinkronkan otomatis.

Event yang digunakan/dikirim oleh integrasi saat ini meliputi:

| Event | Room/penerima | Payload/efek |
| --- | --- | --- |
| `application:created` | Admin dan pemilik aplikasi | Ringkasan pengajuan baru; klien dapat mengambil detail terbaru melalui REST. |
| `application:updated` | `admin` dan `user:{user_id}` pemilik | Ringkasan aplikasi termasuk `id`, `user_id`, `status`, `completed_at`, status permohonan akhir, tanggal, user, dan bidang. Dikirim pada perubahan aplikasi yang terintegrasi, termasuk penerimaan dan penyelesaian. |
| `stats:updated` | `admin` | Sinyal timestamp agar statistik dimuat ulang. |
| `quota:updated` | `public` dan `admin` | Data bidang, kuota maksimal/sisa/terisi, persentase, dan availability. Penyelesaian juga mengirim event setelah pengembalian kuota. |
| `quota:bulk_updated` | `public` dan `admin` | Ringkasan perubahan sejumlah kuota saat proses bulk yang menggunakannya. |
| `notification:new` | Room user/admin/public sesuai jenis | Ringkasan notifikasi baru; data persisten dibaca melalui endpoint `/notifications`. |
| `user:created` | `admin` | ID, email, dan waktu pembuatan user baru. |
| `announcement:new` | `public` | Pengumuman aktif (tipe, judul, isi, waktu). |
| `users:online_count` | `admin` | Jumlah koneksi, pengguna terautentikasi, dan timestamp dari Socket.IO. |

Room `user:{id}` hanya untuk pemilik aplikasi; room admin menerima ringkasan yang diperlukan untuk pengelolaan. Peserta kelompok yang tercatat sebagai anggota tanpa akun tidak memiliki room/user notification sendiri. Klien yang mendengarkan event tertentu memuat ulang data melalui REST; tidak semua operasi dan layar berlangganan event.

Laravel mencoba mengirim setiap broadcast hingga tiga kali dengan jeda 200 ms dan mencatat kegagalan setelah percobaan terakhir. Ini bukan antrean persisten dan event tidak diputar ulang. Socket.IO mencoba menyambung kembali tanpa batas percobaan; setelah reconnect, notifikasi dimuat ulang oleh provider, landing page memuat ulang kuota/konten, halaman pemohon memuat ulang pengajuan/kuota, dan layar admin memuat ulang daftar/statistik atau bidang. Jika semua percobaan broadcast gagal sementara koneksi klien tetap aktif, klien tidak menerima event tersebut; navigasi/muat ulang halaman atau reconnect berikutnya mengambil keadaan terbaru dari REST. Database/API tetap menjadi sumber kebenaran.
