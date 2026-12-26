# Entity Relationship Diagram (ERD) & Database Schema — Diskominfo PKL System

## Structure Overview

```
[ users ] 1 ─── 1 [ profil_pemohon ]
   │
   ├─── 1 ─── N [ pendaftaran ] 1 ─── N [ application_documents ]
   │                 │
   │                 ├─── 1 ─── N [ pendaftaran_riwayat ]
   │                 ├─── 1 ─── N [ completion_requests ]
   │                 └─── 1 ─── 0..1 [ completion_certificates ]
   │                 │
   │                 └─── N ─── 1 [ bidang ]
   │
   ├─── 1 ─── N [ notifications ]
   └─── 1 ─── N [ activity_logs ]

[ otp_verifications ] (standalone, linked by email)
```

---

## Data Dictionary

### 1. `users`
Tabel utama untuk akun pengguna dan otorisasi.
- `id` (BIGINT, PK, Auto Increment)
- `email` (VARCHAR 255, Unique, Indexed)
- `password` (VARCHAR 255)
- `role` (ENUM: `'admin'`, `'user'`, Default: `'user'`)
- `email_verified_at` (TIMESTAMP, Nullable)
- `created_at`, `updated_at` (TIMESTAMP)

### 2. `profil_pemohon`
Detail biodata mahasiswa/pemohon PKL.
- `id` (BIGINT, PK)
- `user_id` (BIGINT, FK -> `users.id`, Cascade Delete)
- `nik_nisn_nim` (VARCHAR 50, Nullable)
- `nama_lengkap` (VARCHAR 255)
- `institusi` (VARCHAR 255)
- `jurusan` (VARCHAR 255)
- `alamat` (TEXT, Nullable)
- `no_whatsapp` (VARCHAR 20)

### 3. `bidang`
Master data bidang/divisi PKL dan manajemen kuota.
- `id` (BIGINT, PK)
- `nama_bidang` (VARCHAR 255)
- `deskripsi` (TEXT, Nullable)
- `kuota_maksimal` (INT, Default 0)
- `sisa_kuota` (INT, Default 0)
- `is_active` (BOOLEAN, Default true)

### 4. `pendaftaran`
Tabel transaksi pendaftaran PKL.
- `id` (BIGINT, PK)
- `nomor_registrasi` (VARCHAR 50, Unique, Indexed — Format: `PKL-YYYYMM-XXXX`)
- `user_id` (BIGINT, FK -> `users.id`)
- `bidang_id` (BIGINT, FK -> `bidang.id`)
- `tgl_mulai` (DATE)
- `tgl_selesai` (DATE)
- `status` (ENUM: `'draft'`, `'menunggu_verifikasi'`, `'revisi'`, `'diterima'`, `'ditolak'`, `'dibatalkan'`, `'selesai'`)
- `catatan_admin` (TEXT, Nullable)
- `completed_at` (TIMESTAMP, Nullable)
- `completion_automation_policy` (VARCHAR, Nullable; null berarti memakai kebijakan global)

`diterima` tetap berarti lolos seleksi, sedangkan `selesai` menandai siklus PKL yang sudah ditutup melalui admin atau kebijakan otomatis. Job harian memproses aplikasi setelah `tgl_selesai` terlewati, sesuai kebijakan global atau override aplikasi.

### 5. `application_documents`
Dokumen persyaratan yang diunggah pemohon.
- `id` (BIGINT, PK)
- `pendaftaran_id` (BIGINT, FK -> `pendaftaran.id`, Cascade Delete)
- `tipe_dokumen` (ENUM: `'cv'`, `'motivation_letter'`, `'recommendation_letter'`)
- `file_path` (VARCHAR 500)
- `original_name` (VARCHAR 255)
- `mime_type` (VARCHAR 100)
- `file_size` (BIGINT)

### 6. `pendaftaran_riwayat`
Audit trail perubahan status pendaftaran PKL.
- `id` (BIGINT, PK)
- `pendaftaran_id` (BIGINT, FK -> `pendaftaran.id`, Cascade Delete)
- `status_sebelumnya` (VARCHAR 50, Nullable)
- `status_baru` (VARCHAR 50)
- `catatan` (TEXT, Nullable)
- `changed_by` (BIGINT, FK -> `users.id`, Nullable)
- `changed_at` (TIMESTAMP)

### 7. `completion_requests`
Riwayat permohonan penyelesaian beserta laporan akhir dan hasil review admin. Dokumen menggunakan storage privat.
- `id` (BIGINT, PK)
- `pendaftaran_id` (BIGINT, FK -> `pendaftaran.id`, Cascade Delete)
- `requested_by` (BIGINT, FK -> `users.id`, Cascade Delete)
- `reviewed_by` (BIGINT, FK -> `users.id`, Nullable, Set Null)
- `status` (ENUM: `'menunggu_verifikasi'`, `'disetujui'`, `'ditolak'`, `'otomatis_selesai'`)
- `report_path`, `report_original_name`, `report_mime_type` (VARCHAR)
- `report_file_size` (BIGINT)
- `request_note`, `review_note` (TEXT, Nullable)
- `requested_at`, `reviewed_at` (TIMESTAMP; `reviewed_at` Nullable)
- `created_at`, `updated_at` (TIMESTAMP)
- Index: (`pendaftaran_id`, `status`)

### 8. `completion_certificates`
Sertifikat PDF privat, satu record aktif per pendaftaran (penerbitan ulang mengganti file lama).
- `id` (BIGINT, PK)
- `pendaftaran_id` (BIGINT, FK -> `pendaftaran.id`, Unique, Cascade Delete)
- `generated_by` (BIGINT, FK -> `users.id`, Nullable, Set Null)
- `recipient_scope` (ENUM: `'leader'`, `'all'`)
- `signatory_name`, `signatory_title`, `file_path` (VARCHAR)
- `generated_at` (TIMESTAMP)
- `created_at`, `updated_at` (TIMESTAMP)

### 9. `completion_automation_settings`
Kebijakan global singleton untuk job penyelesaian otomatis.
- `id` (TINYINT, PK; record aktif menggunakan ID `1`)
- `policy` (VARCHAR): `auto_without_evidence`, `auto_if_report_submitted`, atau `no_auto_with_pending_review`
- `created_at`, `updated_at` (TIMESTAMP)

### 10. `otp_verification`
Tabel verifikasi kode OTP registrasi email.
- `id` (BIGINT, PK)
- `user_id` (BIGINT, FK -> `users.id`, Cascade Delete)
- `kode_otp` (VARCHAR 255)
- `channel` (ENUM: `'email'`, `'whatsapp'`, Default `'email'`)
- `expires_at` (TIMESTAMP)
- `used_at` (TIMESTAMP, Nullable)
- `created_at`, `updated_at` (TIMESTAMP)

### 11. `notifications`
Sistem notifikasi pengguna.
- `id` (BIGINT, PK)
- `user_id` (BIGINT, FK -> `users.id`, Cascade Delete)
- `type` (VARCHAR 100)
- `title` (VARCHAR 255)
- `message` (TEXT)
- `data` (JSON, Nullable)
- `read_at` (TIMESTAMP, Nullable)

### 12. `activity_logs`
Audit log aktivitas admin dan sistem.
- `id` (BIGINT, PK)
- `user_id` (BIGINT, FK -> `users.id`, Nullable)
- `action` (VARCHAR 100)
- `description` (TEXT)
- `ip_address` (VARCHAR 45, Nullable)
- `user_agent` (VARCHAR 500, Nullable)
- `metadata` (JSON, Nullable)
- `created_at`, `updated_at` (TIMESTAMP)
