# ProPusta — Aplikasi Layanan Perpustakaan Umum

ProPusta adalah aplikasi web layanan perpustakaan umum yang dirancang dengan pendekatan *mobile-first* untuk anggota dan panel operasional desktop untuk petugas. Seluruh query basis data ditulis secara manual menggunakan **Raw SQL** dengan parameter binding `?` (tanpa ORM) dan diorganisasi menggunakan arsitektur **OOP Service Layer**.

## Fitur Utama

- **Pengunjung & Anggota:** katalog publik tanpa login (pencarian & filter kategori otomatis, buku populer & terbaru, detail buku, halaman Aturan & Jam Buka), daftar pinjam (keranjang), pengajuan pinjaman dengan pemilihan hari buka & kode `PJ-XXXX`, pembatalan & kedaluwarsa otomatis, perpanjangan mandiri (maks. 2× @1–7 hari), penjadwalan pengembalian, pengingat jatuh tempo H-1, transparansi skor kredit & kuota, serta riwayat pribadi.
- **Petugas Perpustakaan:** dashboard statistik real-time, antrean pengambilan & pengembalian (persetujuan 1 langkah, verifikasi nomor HP, penolakan beralasan), proses pengembalian dengan perhitungan denda keterlambatan Rp500/hari buka & perubahan skor otomatis, pengelolaan denda (lunas, ubah nominal, hapuskan dengan alasan), CRUD buku & sampul (termasuk arsip), CRUD kategori, CRUD anggota (pendaftaran loket, label warna status, ban/cabut ban, reset sandi sementara), pengelolaan akun petugas, riwayat transaksi berpaginasi, dan laporan ramah cetak (PDF via browser).

## Stack Teknologi

- **Framework & Bahasa:** Next.js 16 (App Router), React 19, TypeScript
- **Styling & Ikon:** Tailwind CSS v4, Lucide React
- **Database & Query:** MariaDB 10.4, `mysql2/promise` (100% Raw SQL `?` binding + transaksi InnoDB `FOR UPDATE`)
- **Keamanan:** `bcryptjs` (hash kata sandi), `jose` (cookie sesi HTTP-only terenkripsi JWE A256GCM), rate limiting login

## Struktur Folder

```text
perpus-xii/
├── app/                # Kode sumber aplikasi Next.js (src/app, src/services, src/actions, src/lib, src/components)
├── database/           # Skema 7 tabel dan data awal (database.sql)
└── docs/               # Dokumen PRL lengkap (01-requirement s.d. 08-pengujian, diagram, catatan harian)
```

## Cara Menjalankan Secara Lokal

1. Nyalakan modul **MySQL (MariaDB)** melalui XAMPP Control Panel.
2. Impor skema dan data contoh ke MariaDB:
   ```powershell
   C:\xampp\mysql\bin\mysql.exe -u root < database\database.sql
   ```
3. Salin `app/.env.example` menjadi `app/.env.local` dan sesuaikan koneksi database lokal.
4. Instal dependensi dan jalankan server pengembangan:
   ```powershell
   pnpm --dir app install
   pnpm --dir app dev
   ```
5. Buka `http://localhost:3000`.

### Akun Uji Awal (`database/database.sql`)

| Peran | Username | Kata Sandi |
|---|---|---|
| Petugas | `admin` | `admin123` |
| Anggota | `rina`, `budi`, `sari`, `dimas` | `member123` |

## Perintah Pengujian & Build

```powershell
pnpm --dir app test   # Unit test validasi, keamanan, dan perhitungan tanggal/skor WIB
pnpm --dir app lint   # Pemeriksaan ESLint
pnpm --dir app build  # Build produksi Next.js + pemeriksaan TypeScript
```

## Dokumentasi Proyek (`docs/`)

- `docs/01-requirement.md` — Analisis kebutuhan fungsional (27 FR), non-fungsional (18 NFR), dan aturan bisnis
- `docs/02-metodologi.md` — Metodologi Scrum 1 orang dan product backlog
- `docs/03-use-case.md` — Use Case, skenario, Activity, Sequence, dan Flowchart
- `docs/04-database.md` — ERD, skema relasi, dan kamus data 7 tabel
- `docs/05-ui-ux.md` — Perancangan antarmuka dan sistem desain
- `docs/06-arsitektur.md` — Arsitektur OOP 6 Service, transaksi, keamanan, dan deployment
- `docs/08-pengujian.md` — Tabel hasil pengujian per FR dan log perbaikan bug
