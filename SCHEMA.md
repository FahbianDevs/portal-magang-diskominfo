# SCHEMA.md

Ringkasan skema aktual berdasarkan migration, model, resource, route, dan request validation Laravel.

## 1. Database

### `users`

| Kolom | Tipe | Null | Default | Index/relasi |
|---|---|---|---|---|
| `id` | bigint, PK, auto increment | Tidak | — | PK |
| `email` | varchar | Tidak | — | Unique |
| `password` | varchar | Tidak | — | — |
| `role` | enum(`admin`,`user`) | Tidak | `user` | — |
| `email_verified_at` | timestamp | Ya | — | — |
| `remember_token` | varchar | Ya | — | — |
| `created_at`, `updated_at` | timestamp | Ya | — | — |

Relasi: satu `profil_pemohon`; banyak `pendaftaran`, `notifications`, `activity_logs`, `otp_verification`, dan personal access tokens.

### `profil_pemohon`

| Kolom | Tipe | Null | Default | Index/relasi |
|---|---|---|---|---|
| `id` | bigint, PK | Tidak | — | PK |
| `user_id` | bigint FK | Tidak | — | Unique, `users.id`, cascade delete |
| `nik_nisn_nim` | varchar | Ya | — | — |
| `nama_lengkap` | varchar | Tidak | — | — |
| `institusi` | varchar | Tidak | — | — |
| `jurusan` | varchar | Tidak | — | — |
| `alamat` | text | Ya | — | — |
| `no_whatsapp` | varchar | Tidak | — | — |
| `foto_profil` | varchar | Ya | — | Ditambahkan migration terpisah |
| timestamps | timestamp | Ya | — | — |

### `bidang`

| Kolom | Tipe | Null | Default | Index/relasi |
|---|---|---|---|---|
| `id` | bigint, PK | Tidak | — | PK |
| `nama_bidang` | varchar | Tidak | — | — |
| `deskripsi` | text | Ya | — | — |
| `kuota_maksimal` | integer | Tidak | `0` | — |
| `sisa_kuota` | integer | Tidak | `0` | — |
| `is_active` | boolean | Tidak | `true` | — |
| timestamps | timestamp | Ya | — | — |

Relasi: banyak `pendaftaran`.

### `pendaftaran`

| Kolom | Tipe | Null | Default | Index/relasi |
|---|---|---|---|---|
| `id` | bigint, PK | Tidak | — | PK |
| `user_id` | bigint FK | Tidak | — | Index bersama `status`, `users.id`, cascade delete |
| `bidang_id` | bigint FK | Tidak | — | Index, `bidang.id`, restrict delete |
| `nomor_registrasi` | varchar | Tidak | — | Unique |
| `tgl_mulai` | date | Tidak | — | — |
| `tgl_selesai` | date | Tidak | — | — |
| `status` | enum | Tidak | `draft` | Nilai: `draft`, `menunggu_verifikasi`, `revisi`, `diterima`, `ditolak`, `dibatalkan`, `selesai` |
| `catatan_admin` | text | Ya | — | — |
| `completed_at` | timestamp | Ya | — | Waktu transisi ke `selesai` |
| `completion_automation_policy` | varchar | Ya | — | Override kebijakan global; null memakai global |
| `registration_type` | enum(`individual`,`group`) | Tidak | `individual` | Ditambahkan migration terpisah |
| `group_name` | varchar(255) | Ya | — | Ditambahkan migration terpisah |
| `created_at`, `updated_at` | timestamp | Ya | — | Index `created_at` |

Relasi: milik `users` dan `bidang`; banyak dokumen, riwayat, anggota, progress; satu surat balasan.

`diterima` berarti lolos seleksi dan berbeda dari `selesai`. Penyelesaian admin atau job harian mencatat `completed_at` dan riwayat transisi. Job hanya memproses tanggal selesai yang sudah terlewati, dengan kebijakan global atau override aplikasi.

### `registration_members`

| Kolom | Tipe | Null | Default | Relasi |
|---|---|---|---|---|
| `id` | bigint, PK | Tidak | — | PK |
| `pendaftaran_id` | bigint FK | Tidak | — | Index, `pendaftaran.id`, cascade delete |
| `name` | varchar(255) | Tidak | — | — |
| `nim` | varchar(100) | Tidak | — | — |
| `email` | varchar(255) | Ya | — | — |
| `phone` | varchar(50) | Ya | — | — |
| `study_program` | varchar(255) | Ya | — | — |
| `role` | enum(`leader`,`member`) | Tidak | `member` | — |
| timestamps | timestamp | Ya | — | — |

### `application_documents`

| Kolom | Tipe | Null | Default | Index/relasi |
|---|---|---|---|---|
| `id` | bigint, PK | Tidak | — | PK |
| `pendaftaran_id` | bigint FK | Tidak | — | `pendaftaran.id`, cascade delete |
| `tipe_dokumen` | enum(`cv`,`motivation_letter`,`recommendation_letter`) | Tidak | — | Unique bersama `pendaftaran_id` |
| `file_path`, `original_name`, `mime_type` | varchar | Tidak | — | — |
| `file_size` | unsigned bigint | Tidak | — | — |
| timestamps | timestamp | Ya | — | — |

### `pendaftaran_riwayat`

| Kolom | Tipe | Null | Default | Relasi |
|---|---|---|---|---|
| `id` | bigint, PK | Tidak | — | PK |
| `pendaftaran_id` | bigint FK | Tidak | — | `pendaftaran.id`, cascade delete |
| `status_sebelumnya` | varchar | Ya | — | — |
| `status_baru` | varchar | Tidak | — | — |
| `catatan` | text | Ya | — | — |
| `changed_by` | bigint FK | Ya | — | `users.id`, set null |
| `changed_at` | timestamp | Tidak | — | — |

### `completion_requests`

| Kolom | Tipe | Null | Default | Index/relasi |
|---|---|---|---|---|
| `id` | bigint, PK | Tidak | — | PK |
| `pendaftaran_id` | bigint FK | Tidak | — | `pendaftaran.id`, cascade delete |
| `requested_by` | bigint FK | Tidak | — | `users.id`, cascade delete |
| `reviewed_by` | bigint FK | Ya | — | `users.id`, set null |
| `status` | enum | Tidak | `menunggu_verifikasi` | `menunggu_verifikasi`, `disetujui`, `ditolak`, `otomatis_selesai` |
| `report_path`, `report_original_name`, `report_mime_type` | varchar | Tidak | — | File privat, bukan URL publik |
| `report_file_size` | unsigned bigint | Tidak | — | Byte |
| `request_note`, `review_note` | text | Ya | — | — |
| `requested_at`, `reviewed_at` | timestamp | `reviewed_at` ya | — | — |
| timestamps | timestamp | Ya | — | Index gabungan (`pendaftaran_id`, `status`) |

### `completion_certificates`

Satu record aktif per aplikasi; penerbitan ulang mengganti file sertifikat sebelumnya.

| Kolom | Tipe | Null | Default | Index/relasi |
|---|---|---|---|---|
| `id` | bigint, PK | Tidak | — | PK |
| `pendaftaran_id` | bigint FK | Tidak | — | Unique, `pendaftaran.id`, cascade delete |
| `generated_by` | bigint FK | Ya | — | `users.id`, set null |
| `recipient_scope` | enum(`leader`,`all`) | Tidak | — | Ketua saja atau seluruh anggota |
| `signatory_name`, `signatory_title`, `file_path` | varchar | Tidak | — | File PDF privat |
| `generated_at` | timestamp | Tidak | — | — |
| timestamps | timestamp | Ya | — | — |

### `completion_automation_settings`

| Kolom | Tipe | Null | Default | Index/relasi |
|---|---|---|---|---|
| `id` | unsigned tinyint, PK | Tidak | `1` | Singleton global |
| `policy` | varchar | Tidak | `no_auto_with_pending_review` | Salah satu policy penyelesaian otomatis |
| timestamps | timestamp | Ya | — | — |

### `otp_verification`

| Kolom | Tipe | Null | Default | Index/relasi |
|---|---|---|---|---|
| `id` | bigint, PK | Tidak | — | PK |
| `user_id` | bigint FK | Tidak | — | `users.id`, cascade delete |
| `kode_otp` | varchar | Tidak | — | Index bersama `user_id` |
| `channel` | enum(`email`,`whatsapp`) | Tidak | `email` | — |
| `expires_at` | timestamp | Tidak | — | — |
| `used_at` | timestamp | Ya | — | — |
| timestamps | timestamp | Ya | — | — |

### `notifications`

| Kolom | Tipe | Null | Default | Index/relasi |
|---|---|---|---|---|
| `id` | bigint, PK | Tidak | — | PK |
| `user_id` | bigint FK | Tidak | — | `users.id`, cascade delete |
| `type`, `title` | varchar | Tidak | — | — |
| `message` | text | Tidak | — | — |
| `data` | json | Ya | — | — |
| `read_at` | timestamp | Ya | — | Index bersama `user_id` |
| timestamps | timestamp | Ya | — | — |

### `activity_logs`

| Kolom | Tipe | Null | Default | Index/relasi |
|---|---|---|---|---|
| `id` | bigint, PK | Tidak | — | PK |
| `user_id` | bigint FK | Ya | — | `users.id`, set null |
| `action` | varchar | Tidak | — | Index bersama `user_id` |
| `description` | text | Tidak | — | — |
| `ip_address` | varchar(45) | Ya | — | — |
| `user_agent` | varchar | Ya | — | — |
| `metadata` | json | Ya | — | — |
| timestamps | timestamp | Ya | — | Index `created_at` |

### `acceptance_letters`

| Kolom | Tipe | Null | Default | Index/relasi |
|---|---|---|---|---|
| `id` | bigint, PK | Tidak | — | PK |
| `pendaftaran_id` | bigint FK | Tidak | — | Unique, `pendaftaran.id`, cascade delete |
| `nomor_surat` | varchar(100) | Tidak | — | Unique |
| `file_path` | varchar(500) | Ya | — | — |
| `signatory_name` | varchar(255) | Ya | — | — |
| `signatory_title` | varchar(255) | Ya | — | — |
| `generated_at` | timestamp | Ya | — | — |
| timestamps | timestamp | Ya | — | — |

### `progress_documentations`

| Kolom | Tipe | Null | Default | Index/relasi |
|---|---|---|---|---|
| `id` | bigint, PK | Tidak | — | PK |
| `pendaftaran_id` | bigint FK | Tidak | — | `pendaftaran.id`, cascade delete |
| `user_id` | bigint FK | Tidak | — | `users.id`, cascade delete |
| `title` | varchar(255) | Tidak | — | — |
| `description` | text | Ya | — | — |
| `activity_date` | date | Tidak | — | Index bersama `pendaftaran_id` |
| `file_path` | varchar(500) | Tidak | — | — |
| `file_type` | varchar(50) | Tidak | — | Nilai kode: `image` atau `pdf` |
| `original_name` | varchar(255) | Tidak | — | — |
| `mime_type` | varchar(100) | Tidak | — | — |
| `file_size` | unsigned bigint | Tidak | — | — |
| `admin_comment` | text | Ya | — | — |
| `status` | varchar | Tidak | `menunggu_verifikasi` | Tidak memiliki enum database; controller menerima `menunggu_verifikasi`, `disetujui`, `revisi` |
| timestamps | timestamp | Ya | — | — |

### `landing_page_contents`

| Kolom | Tipe | Null | Default | Index/relasi |
|---|---|---|---|---|
| `id` | bigint, PK | Tidak | — | PK |
| `section_key` | varchar(100) | Tidak | — | Unique |
| `section_type` | enum(`text`,`html`,`image`,`json`) | Tidak | `text` | — |
| `content` | text | Ya | — | — |
| `is_active` | boolean | Tidak | `true` | — |
| `sort_order` | integer | Tidak | `0` | — |
| `updated_by` | bigint FK | Ya | — | `users.id`, set null |
| timestamps | timestamp | Ya | — | — |

### Infrastruktur/queue/cache

- `password_reset_tokens`: `email` primary, `token`, `created_at` nullable.
- `sessions`: `id` primary, `user_id` nullable/index, IP, user agent, payload, `last_activity` index.
- `cache`/`cache_locks`: key primary, value/owner, expiration indexed.
- `jobs`, `job_batches`, `failed_jobs`: tabel Laravel queue sesuai migration.
- `personal_access_tokens`: Sanctum; `tokenable_type/tokenable_id` (morph), name, token unique, abilities nullable, last-used/expiry timestamps.

## 2. Request/Response JSON

### Bentuk respons umum

Sebagian besar endpoint memakai:

```json
{
  "success": true,
  "message": "opsional",
  "data": {},
  "meta": {}
}
```

Error Laravel umumnya:

```json
{
  "success": false,
  "message": "pesan",
  "errors": {}
}
```

Field `errors`/HTTP 422 mengikuti validasi Laravel, sehingga skema detail tidak ditetapkan sebagai type statis.

### Autentikasi

- `POST /api/v1/auth/register`
  - Request: `email?` email unique, `password` required/min 8/confirmed, `nama_lengkap` required, `nik_nisn_nim?` required jika tanpa email/unique, `institusi?` string max 255, `jurusan?` string max 255, `alamat?` max 500, `no_whatsapp?` max 20.
  - Response: `success`, `message`, `requires_otp`, `data` berupa `UserResource`; local dapat menambah `otp_code`.
- `POST /api/v1/auth/login`
  - Request: `email` required string, `password` required string.
  - Response: `success`, `message`, `data.user` dan `data.token`.
- `POST /api/v1/auth/verify-otp`
  - Request: `email` required email, `otp` required string size 6.
  - Response: `success`, `message`, `data.user`, `data.token`.
- `POST /api/v1/auth/resend-otp`: `{ email }`; local response dapat menambah `otp_code`.
- `POST /api/v1/auth/forgot-password`: `{ email }`.
- `POST /api/v1/auth/verify-reset-otp`: `{ email, otp }`, OTP 6 digit.
- `POST /api/v1/auth/reset-password`: `{ email, otp, password, password_confirmation }`, password min 8.
- `GET /api/v1/auth/me` dan `PUT /api/v1/auth/profile` memakai token Sanctum.
- `PUT /api/v1/auth/profile`
  - Field: `nama_lengkap?`, `no_whatsapp?`/`no_telephone?`, `institusi?`/`asal_instansi?`, `jurusan?`, `nik_nisn_nim?`, `alamat?`, `password?` min 8, `foto_profil?` image/jpeg/png/jpg/gif max 2 MB.
  - Response: `success`, `message`, `data` berupa `UserResource`.

### Pendaftaran

- `GET /api/v1/applications`: pemohon mendapat daftar miliknya; admin mendapat paginated data dengan `meta`.
- `POST /api/v1/applications`
  - Request multipart: `bidang_id` required/exists, `tgl_mulai` required/date, `tgl_selesai` required/date >= mulai, `cv?` PDF/JPG/JPEG/PNG max 5 MB, `recommendation_letter?` PDF/JPG/JPEG/PNG max 5 MB.
  - Opsional profil: `nama_lengkap`, `no_telephone`, `no_whatsapp`, `asal_instansi`, `institusi`, `jurusan`, `nik_nisn_nim`, `alamat`.
  - `registration_type?=individual|group`, `group_name` required untuk group, `members` array max 6, anggota memiliki `name`/`nim` required dan `email`, `phone`, `study_program` optional.
  - Response: `success`, `message`, `data` berupa `PendaftaranDetailResource`.
- `GET /api/v1/applications/{id}`: `PendaftaranDetailResource`.
- `POST /api/v1/applications/{id}/resubmit`: validasi sama dengan StoreApplication.
- `PUT /api/v1/applications/{id}/cancel`: `{ reason? }`.
- `PATCH /api/v1/applications/{id}/status` admin:
  - Request: `status` required enum pendaftaran, `catatan?` max 1000, `tgl_mulai?`, `tgl_selesai?`, `signatory_name?`, `signatory_title?`.
  - Response: `success`, `message`, `data` berupa detail pendaftaran.
- Siklus akhir PKL:
  - `POST /api/v1/applications/{id}/completion-requests` pemilik: multipart `report` PDF max 10 MB dan `note?`.
  - `PATCH /api/v1/applications/{id}/completion-requests/{requestId}` admin: `status=disetujui|ditolak`, `review_note?`.
  - `GET /api/v1/applications/{id}/completion-requests/{requestId}/report` admin mengunduh file privat.
  - `PATCH /api/v1/applications/{id}/completion` admin: `require_report?` boolean (default false), `note?`.
  - `PATCH /api/v1/applications/{id}/completion-policy` admin: `policy?` salah satu policy atau null untuk ikut global.
  - `GET|PUT /api/v1/admin/completion-settings` admin membaca/mengubah kebijakan global.
  - `POST /api/v1/applications/{id}/completion-certificate` admin: `recipient_scope=leader|all`, `signatory_name?`, `signatory_title?`.
  - `GET /api/v1/applications/{id}/completion-certificate/download` pemilik/admin mengunduh sertifikat privat.
  - Kebijakan: `auto_without_evidence`, `auto_if_report_submitted`, `no_auto_with_pending_review` (default). Job terjadwal harian 02:15 memproses aplikasi yang tanggal akhirnya telah terlewati.
  - Resource aplikasi dapat memuat `completed_at`, `completion_automation_policy`, `completion_request`, dan `completion_certificate`.

Objek pendaftaran resource dapat memuat `id`, `nomor_registrasi`, `user`, `bidang`, tanggal, `status/status_label`, `catatan_admin`, tipe registrasi/nama kelompok, anggota, surat balasan, dokumen, riwayat, dan timestamps.

### Bidang, kuota, dashboard, dokumen

- `GET /api/v1/divisions/quotas`: data bidang publik dengan kuota total, sisa, terpakai, persentase, dan availability.
- `GET /api/v1/divisions`: admin mendapat paginated; publik mendapat bidang aktif.
- `POST/PUT/DELETE /api/v1/divisions/{id}` admin mengikuti aturan nama/deskripsi/kuota/is_active.
- `PATCH /api/v1/quotas/{id}`: `{ kuota_maksimal }`, integer min 0.
- `POST /api/v1/documents/upload`: `{ pendaftaran_id, tipe_dokumen, file }`; tipe enum dokumen, file maks 5 MB.
- `GET /api/v1/documents/{id}/download`: binary/file response.
- `GET /api/v1/dashboard/stats`: `applications`, `quotas`, `users.total_applicants/total_admins`.
- `GET /api/v1/dashboard/charts?year=...`: `monthly`, `division_distribution`, `acceptance_rate`, `status_distribution`.

### Notifikasi, progress, surat, CMS

- Notifikasi: `GET /notifications` mengembalikan array resource dan `unread_count`; PATCH satu dibaca; POST semua dibaca.
- Progress create:
  - Multipart `{ title, description?, activity_date, file }`.
  - `title` required max 255, `activity_date` required date, file required PDF/JPG/JPEG/PNG max 10 MB.
  - Update metadata: `{ title, description?, activity_date }`.
  - Admin progress status: `{ status: menunggu_verifikasi|disetujui|revisi, catatan_admin? }`.
- Surat balasan: generate admin menerima `signatory_name?`, `signatory_title?`; response berisi surat dan metadata; download menghasilkan PDF/binary.
- Landing CMS: public mengembalikan key-value section aktif; admin update menerima `content` required dan `is_active?`; bulk update memakai field `hero_title`, `hero_subtitle`, `about_title`, `about_content`, `announcement_title`, `announcement_content`, `features`, serta `hero_image_file?`; upload gambar menerima `image` image jenis JPG/JPEG/PNG/WebP/SVG max 5 MB.

## 3. Auth & Ownership

- Auth utama: Laravel Sanctum bearer token.
- Peran user: enum `admin` atau `user`.
- Route non-admin dilindungi `auth:sanctum`.
- Route admin tambahan memakai middleware `role:admin`.
- Pemohon hanya boleh melihat/mengubah pendaftaran miliknya melalui `user_id`.
- Admin dapat melihat semua pendaftaran dan mengelola status, kuota, user, activity log, progress, dan CMS.
- Dokumen pendaftar hanya dapat diunduh pemilik atau admin.
- Surat balasan hanya dapat dilihat/diunduh pemilik pendaftaran atau admin.
- Progress index membatasi pemilik; store/update/delete memperbolehkan pemilik atau admin. Setelah status `selesai`, pemohon tetap dapat membaca arsip progress tetapi tidak dapat menambah, mengubah, atau menghapusnya; admin tetap dapat melakukan koreksi.
- Notifikasi memperiksa `notification.user_id === authenticated user.id`.
- Penyimpanan: dokumen aplikasi privat melalui Laravel disk/local; avatar, landing image, dan progress memakai public disk. Detail signed preview `[TBD]` belum terlihat ada pemanggilan UI.
- Tabel dan data ownership untuk activity log, personal access token, dan queue `[TBD]` dari beberapa asumsi database, tetapi foreign key/morph sudah terlihat pada migration.

## 4. Sumber Data dan Realtime

- Database Laravel adalah sumber kebenaran untuk data aplikasi; REST API digunakan untuk membaca kondisi terbaru.
- Socket.IO menyiarkan subset perubahan, termasuk pengajuan, kuota, notifikasi, pengguna baru, pengumuman, statistik admin, dan jumlah pengguna online.
- Klien hanya memperbarui tampilan untuk event yang didengarkan. Ini bukan sinkronisasi otomatis untuk seluruh tabel/fitur/perangkat; setelah reconnect atau bila event tidak tersedia, data harus dimuat ulang melalui API.
- Perubahan penerimaan dan penyelesaian PKL mengirim `application:updated` ke room admin dan pemilik serta sinyal `stats:updated` ke admin. Penyelesaian juga mengirim `quota:updated` dan notifikasi pemohon.
- Event Socket.IO tidak mencakup semua perubahan data; tidak ada jaminan replay/retry event setelah broadcast gagal atau klien offline. Klien memakai REST untuk pemulihan dan pembacaan data terbaru.
