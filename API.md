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
- `motivation_letter`: File (PDF/JPG/PNG max 5MB)
- `recommendation_letter`: File (PDF/JPG/PNG max 5MB)

### `PATCH /applications/{id}/status` (Admin)
Memperbarui status pendaftaran (Terima/Tolak/Revisi).

**Request Body:**
```json
{
  "status": "diterima",
  "catatan": "Selamat! Pendaftaran Anda disetujui."
}
```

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
