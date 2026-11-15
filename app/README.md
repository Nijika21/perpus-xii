# ProPusta — Aplikasi Layanan Perpustakaan Umum

Aplikasi manajemen perpustakaan umum berbasis web menggunakan **Next.js (App Router)**, **TypeScript**, dan **MariaDB** dengan query **Raw SQL (`mysql2/promise`)** serta arsitektur **OOP Service Layer**.

## Prasyarat Lingkungan
- **Node.js** v24+ dan **pnpm**
- **XAMPP** (MariaDB 10.4 berjalan pada port `3306`)

## Cara Menjalankan Aplikasi

1. **Nyalakan Database MariaDB**
   Buka **XAMPP Control Panel**, lalu klik **Start** pada modul **MySQL** (MariaDB).

2. **Impor Skema & Data Awal (Jika Belum)**
   Impor berkas `../database/database.sql` melalui phpMyAdmin atau terminal:
   ```powershell
   C:\xampp\mysql\bin\mysql.exe -u root < ..\database\database.sql
   ```

3. **Konfigurasi Environment**
   Pastikan berkas `.env.local` tersedia di dalam folder `app/`:
   ```env
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=perpus_xii
   APP_URL="http://localhost:3000"
   SESSION_SECRET="perpus-xii-super-secret-key-32-chars-long-random-string"
   ```

4. **Jalankan Server Pengembangan**
   ```powershell
   pnpm --dir app dev
   ```
   Buka `http://localhost:3000` di peramban.

## Akun Contoh (Data Seed `database.sql`)

| Role | Username | Kata Sandi Awal | Keterangan |
|---|---|---|---|
| **Petugas** | `admin` | `admin123` | Akun petugas utama (langsung masuk ke `/petugas/dashboard`) |
| **Anggota** | `rina`, `budi`, `sari`, `dimas` | `member123` | Akun anggota contoh untuk pengujian |

## Perintah Pengujian & Pemeriksaan Kualitas
- **Unit Test Validasi & Keamanan:** `pnpm --dir app test`
- **Pemeriksaan Linter:** `pnpm --dir app lint`
- **Build Produksi:** `pnpm --dir app build`
