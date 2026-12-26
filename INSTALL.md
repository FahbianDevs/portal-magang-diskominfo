# Panduan Instalasi dan Penggunaan

Panduan ini menjelaskan cara menjalankan Portal Magang/PKL Diskominfo secara lokal di Windows menggunakan PostgreSQL.

## 1. Komponen dan persyaratan

Struktur aplikasi:

| Komponen      | Folder              | Teknologi                     | Alamat lokal            |
| ------------- | ------------------- | ----------------------------- | ----------------------- |
| Backend API   | `backend`           | Laravel 13, PHP 8.3+, Sanctum | `http://localhost:8000` |
| Frontend      | `magang-diskominfo` | React 19, Vite 6              | `http://localhost:5173` |
| Socket server | `socket-server`     | Node.js, Socket.IO            | `http://localhost:3001` |
| Database      | -                   | PostgreSQL 14+                | `127.0.0.1:5432`        |

Pasang aplikasi berikut sebelum memulai:

- PHP >= 8.3 dengan ekstensi `pdo_pgsql`, `pgsql`, `mbstring`, `openssl`, `tokenizer`, `xml`, `ctype`, dan `json`
- Composer >= 2
- Node.js >= 18 dan npm
- PostgreSQL dengan `psql` dan `pg_dump` tersedia di `PATH`
- Git (opsional, untuk mengambil repository)

Verifikasi dari PowerShell:

```powershell
php -v
php -m | Select-String "pdo_pgsql|pgsql"
composer --version
node --version
npm --version
psql --version
pg_dump --version
```

Jika `pdo_pgsql` atau `pg_dump` tidak ditemukan, aktifkan ekstensi PostgreSQL pada `php.ini` dan tambahkan folder `C:\Program Files\PostgreSQL\<versi>\bin` ke Windows `PATH`. Buka terminal baru setelah mengubah `PATH`.

## 2. Siapkan database PostgreSQL

Jalankan SQL berikut melalui **pgAdmin Query Tool** atau `psql`. Perintah `CREATE DATABASE` bukan perintah PowerShell biasa.

```sql
CREATE DATABASE diskominfo_pkl;
```

Username PostgreSQL pada instalasi Windows umumnya `postgres`. Jika memakai user khusus, buat dengan hak akses ke database:

```sql
CREATE USER diskominfo_app WITH PASSWORD 'ganti_password_ini';
ALTER DATABASE diskominfo_pkl OWNER TO diskominfo_app;
```

## 3. Konfigurasi backend

Jalankan PowerShell berikut:

```powershell
cd d:\magang\backend
if (!(Test-Path .env)) { Copy-Item .env.example .env }
composer install
```

Buka `backend/.env` dan isi koneksi PostgreSQL:

```env
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=diskominfo_pkl
DB_USERNAME=postgres
DB_PASSWORD=password_postgresql_anda
```

Gunakan username dan password user khusus jika membuat `diskominfo_app`. Jangan membagikan `.env` karena dapat berisi kredensial database dan email.

Buat application key dan hapus konfigurasi cache:

```powershell
php artisan key:generate
php artisan config:clear
```

## 4. Siapkan tabel dan data

Pilih **satu** dari dua cara berikut.

### Cara A: instalasi baru dengan migration dan seeder

Gunakan cara ini untuk membuat struktur tabel serta data demo bawaan:

```powershell
php artisan migrate:fresh --seed
```

Peringatan: `migrate:fresh` menghapus seluruh tabel dan data pada database yang dipilih.

Untuk database yang sudah memiliki data dan hanya ingin menjalankan migration baru:

```powershell
php artisan migrate --seed
```

### Cara B: restore dari file dump `.sql`

Gunakan cara ini jika menerima file `database-backup\diskominfo_pkl.sql`. Pastikan database target kosong atau memang boleh ditimpa.

```powershell
cd d:\magang
psql -h 127.0.0.1 -p 5432 -U postgres -d diskominfo_pkl -f "database-backup\diskominfo_pkl.sql"
```

Jika dump menggunakan owner berbeda, file sebaiknya dibuat dengan `pg_dump --no-owner`. Restore dilakukan setelah database kosong agar tidak terjadi konflik tabel.

## 5. Storage dan file upload

Laravel menyimpan metadata dokumen di PostgreSQL, tetapi file upload disimpan di `backend\storage\app`. Buat link public sekali:

```powershell
cd d:\magang\backend
php artisan storage:link
```

Saat memindahkan aplikasi, salin juga folder `backend\storage\app` jika dokumen lama diperlukan. File dump database saja tidak berisi file upload.

## 6. Jalankan aplikasi

Buka tiga terminal PowerShell terpisah.

**Terminal 1 - backend:**

```powershell
cd d:\magang\backend
php artisan serve --port=8000
```

**Terminal 2 - frontend:**

```powershell
cd d:\magang\magang-diskominfo
npm install
npm run dev
```

Vite meneruskan request `/api` ke backend pada port 8000. Socket URL default frontend adalah `http://localhost:3001`; ubah dengan `VITE_SOCKET_URL` jika server berada di alamat lain.

**Terminal 3 - socket server:**

```powershell
cd d:\magang\socket-server
npm install
npm start
```

Buka `http://localhost:5173` di browser.

## 7. Akun demo dan data seeder

| Role               | Email                    | Password      | Keterangan                                                                           |
| ------------------ | ------------------------ | ------------- | ------------------------------------------------------------------------------------ |
| **Admin**          | `admin@diskominfo.go.id` | `password123` | Akses penuh dashboard admin, verifikasi pendaftaran, kelola kuota, bidang, dan user. |
| **Pemohon (User)** | `pemohon@example.com`    | `password123` | Akun demo mahasiswa dengan profil terverifikasi.                                     |

### Data bidang bawaan

1. **Aptika** — Kuota: 10
2. **Persandian** — Kuota: 5
3. **Informasi dan Komunikasi Publik** — Kuota: 8
4. **Statistik** — Kuota: 5
5. **Kesekretariatan** — Kuota: 7

## 8. Perintah teknis yang sering digunakan

```powershell
cd d:\magang\backend
php artisan migrate:status       # status migration
php artisan route:list            # daftar endpoint API
php artisan test                  # menjalankan test
php artisan queue:work            # memproses job antrean
php artisan schedule:work         # menjalankan scheduler Laravel secara lokal
php artisan optimize:clear        # membersihkan cache aplikasi
```

Scheduler menjalankan cleanup data ditolak pukul 02:00 dan job penyelesaian PKL pukul 02:15. Job terjadwal memakai antrean Laravel; pada environment dengan `QUEUE_CONNECTION=database` atau driver antrean lain, jalankan `php artisan queue:work` bersamaan dengan scheduler. Di produksi, daftarkan scheduler Laravel setiap menit (`php artisan schedule:run`) sebagai cron/task scheduler dan provisioning queue worker sebagai proses terpisah.

Export database untuk dibagikan atau dicadangkan:

```powershell
cd d:\magang
New-Item -ItemType Directory -Force database-backup
pg_dump -h 127.0.0.1 -p 5432 -U postgres -d diskominfo_pkl --no-owner --format=plain --file="database-backup\diskominfo_pkl.sql"
```

Backup database dan seluruh file upload dengan skrip terpusat:

```powershell
cd d:\magang
.\scripts\backup.ps1
```

Skrip membuat dump PostgreSQL atau salinan SQLite serta arsip `storage/app/public` dan `storage/app/private` dalam folder `database-backup`. Jalankan backup secara terjadwal dan simpan arsip di lokasi terpisah dari server aplikasi. Restore drill wajib dilakukan minimal sebelum rilis produksi dan setiap perubahan besar pada skema database:

```powershell
# Contoh restore PostgreSQL ke database kosong
psql -h 127.0.0.1 -p 5432 -U postgres -d diskominfo_pkl_restore -f "database-backup\diskominfo-backup-YYYYMMDD-HHMMSS.sql"

# Ekstrak storage backup ke lokasi staging, lalu verifikasi metadata dan file sebelum memindahnya
Expand-Archive "database-backup\diskominfo-backup-YYYYMMDD-HHMMSS-storage.zip" -DestinationPath ".\storage-restore"
```

Import kembali:

```powershell
psql -h 127.0.0.1 -p 5432 -U postgres -d diskominfo_pkl -f "database-backup\diskominfo_pkl.sql"
```

## 9. Troubleshooting

| Masalah                          | Penyebab dan solusi                                                                                     |
| -------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `could not find driver`          | Ekstensi `pdo_pgsql` belum aktif pada PHP CLI. Periksa `php --ini` lalu aktifkan `extension=pdo_pgsql`. |
| `pg_dump is not recognized`      | PostgreSQL `bin` belum ada di `PATH`; gunakan path lengkap ke `pg_dump.exe`.                            |
| `password authentication failed` | Periksa `DB_USERNAME`, `DB_PASSWORD`, dan password user PostgreSQL.                                     |
| `database does not exist`        | Buat database `diskominfo_pkl` melalui Query Tool atau `createdb`.                                      |
| `connection refused`             | Service PostgreSQL belum berjalan atau host/port salah. Periksa port `5432`.                            |
| Frontend gagal memanggil API     | Pastikan backend berjalan pada port 8000 dan frontend dijalankan dari `magang-diskominfo`.              |
| Dokumen tidak tampil             | Jalankan `php artisan storage:link` dan pastikan `backend\storage\app` tersedia.                        |

## Fitur utama

1. **Autentikasi & OTP Email**: Registrasi dengan kode verifikasi OTP 6-digit (exp 15 menit).
2. **Manajemen Kuota Realtime**: Proteksi _concurrency_ dengan `lockForUpdate()` & transaksi DB atomik.
3. **Pengajuan PKL & Upload Dokumen**: Upload CV dan surat rekomendasi (PDF/JPG/PNG maks 5MB).
4. **Verifikasi Admin & Riwayat Status**: Admin dapat menerima/menolak pendaftaran dilengkapi catatan & riwayat perubahan status.
5. **Pembersihan Otomatis Data Rejected**: Job harian menghapus data pendaftaran ditolak yang berusia lebih dari 180 hari.
6. **Notifikasi Realtime Terbatas**: Socket.IO menyiarkan event tertentu seperti perubahan pengajuan, kuota, notifikasi, pengguna baru, dan jumlah pengguna online. Tidak semua data aplikasi realtime; REST API/database tetap menjadi sumber data utama dan klien yang reconnect perlu memuat ulang data.
7. **Siklus Akhir PKL**: Peserta mengirim laporan akhir PDF (maks. 10 MB) untuk review atau admin menyelesaikan secara manual. Kebijakan otomatis berjalan sehari setelah tanggal selesai; kuota dilepas sesuai jumlah anggota dan admin dapat menerbitkan sertifikat privat untuk ketua atau seluruh kelompok.

Status `diterima` tidak otomatis berarti selesai. Status `selesai` tercatat melalui proses yang disetujui; tanggal `tgl_selesai` hanya menjadi pemicu tanggal untuk job kebijakan otomatis, bukan transisi langsung pada hari tersebut. Rincian tersedia di [API.md](API.md) dan [TASKS.md](TASKS.md).
