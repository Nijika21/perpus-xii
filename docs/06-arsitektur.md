# 06. Arsitektur Aplikasi, Keamanan, dan Deployment

> Dokumen ini merinci penerapan pemrograman berorientasi objek (OOP — NFR-16), mekanisme transaksi dan pemeriksaan kedaluwarsa otomatis (NFR-14, NFR-17), keamanan aplikasi (NFR-01 s.d. NFR-06), serta skema deployment.

## 1. Arsitektur pemrograman berorientasi objek (OOP)

Aplikasi dibangun menggunakan **Next.js (App Router)** dan **TypeScript** dengan pemisahan tanggung jawab berlapis (*layered architecture*) antara tampilan (**Server & Client Components**), pengendali aksi (**Server Actions**), dan kelas logika bisnis serta akses data (**Service OOP**). Seluruh query basis data ditulis secara manual menggunakan raw SQL (`mysql2/promise`) dengan parameter binding `?` tanpa ORM (NFR-03, NFR-16).

```mermaid
flowchart LR
    V["Halaman (View)<br/>React Server & Client Components"] --> C["Server Actions & Middleware<br/>Validasi Input, Autentikasi & Routing"]
    C --> S["6 Kelas Service (OOP TypeScript)<br/>Logika Bisnis, Transaksi & Raw SQL (?)"]
    S --> DB[("Database MariaDB<br/>perpus_xii (7 Tabel)")]
```

### Pembagian kelas Service (`app/src/services/`)

| Kelas Service | Tanggung Jawab Utama & Metode Inti | Kebutuhan Terkait |
|---|---|---|
| `AuthService` | Mencocokkan kredensial login (`bcryptjs`), memeriksa status ban/nonaktif dan kewajiban ganti password sementara, mendaftarkan member baru, serta memperbarui password. | FR-01 s.d. FR-05 |
| `BukuService` | Mengambil daftar buku katalog publik (populer, terbaru, pencarian judul/penulis, filter kategori), mengelola CRUD buku beserta validasi unggahan cover (magic bytes) dan batas minimal eksemplar, mengarsipkan/memulihkan buku ber-riwayat, serta mengelola CRUD kategori. | FR-06, FR-07, FR-20, FR-21 |
| `PengajuanService` | Mengelola daftar pinjam (keranjang), memeriksa sisa kuota dan tunggakan denda belum lunas, membuat pengajuan baru di dalam transaksi database (`SELECT ... FOR UPDATE`), membatalkan pengajuan, memproses persetujuan/penolakan antrean oleh petugas, serta menjalankan pemeriksaan kedaluwarsa otomatis (*lazy check*). | FR-08, FR-09, FR-10, FR-15, FR-16, FR-17 |
| `PengembalianService` | Memproses perpanjangan mandiri (maks. 2× @1–7 hari), mencatat jadwal rencana pengembalian (`rencana_kembali`), memproses konfirmasi pengembalian fisik oleh petugas, menghitung denda keterlambatan per hari buka, menghitung perubahan skor kredit (0–150), serta mengelola pelunasan, perubahan nominal, dan penghapusan denda (`dihapuskan`). | FR-11, FR-12, FR-18, FR-19 |
| `PenggunaService` | Mengelola pembaruan profil (termasuk me-reset `hp_terverifikasi = 0` saat member mengubah nomor HP), CRUD anggota oleh petugas (tambah anggota baru, ban/cabut ban beserta pembatalan pengajuan aktif, hapus anggota tanpa riwayat, reset password sementara), menghitung label warna status member, serta mengelola akun petugas. | FR-03, FR-17, FR-22, FR-23, FR-25 |
| `LaporanService` | Menghitung ringkasan statistik pada dashboard petugas, menyajikan riwayat peminjaman member maupun seluruh member dengan filter dan paginasi, serta menyusun rekapitulasi laporan cetak (tidak menghitung denda berstatus `dihapuskan`). | FR-13, FR-14, FR-24, FR-26, FR-27 |

## 2. Mekanisme teknis utama

### 2.1 Pemeriksaan kedaluwarsa otomatis tanpa cron (*Lazy Expiration Check*)

Agar aplikasi tidak bergantung pada layanan *cron job* di server hosting, pemeriksaan batas waktu antrean dijalankan secara otomatis melalui `PengajuanService.periksaKedaluwarsa()` (dengan *throttle* 15 detik di memori). Seluruh pembandingan tanggal dan jam tutup (`15.00 WIB`) dihitung oleh helper `src/lib/tanggal.ts` lalu dikirim sebagai parameter `?` ke SQL agar tidak terpengaruh perbedaan zona waktu server database cloud (UTC):

1. **Pengajuan pengambilan melewati jam tutup (`15.00 WIB` pada `tanggal_ambil`):**
   - Pengajuan berstatus `diajukan` yang telah melewati batas waktu diubah menjadi `kedaluwarsa`, baris `peminjaman` terkait diubah menjadi `batal`, dan `buku.stok_tersedia` dikembalikan dalam satu transaksi InnoDB.
2. **Jadwal rencana pengembalian tidak ditepati (`15.00 WIB` pada `rencana_kembali`):**
   - Kolom `rencana_kembali` di-reset menjadi `NULL` sementara status pinjaman tetap `dipinjam` dan perhitungan denda keterlambatan tetap berjalan hingga buku diserahkan ke petugas.

### 2.2 Perhitungan hari buka dan denda keterlambatan

- Seluruh perhitungan kalender operasional (`src/lib/tanggal.ts`) dikunci pada **`Asia/Jakarta` (WIB / UTC+7)**.
- Jatuh tempo awal (7 hari sejak disetujui) atau hasil perpanjangan yang jatuh pada hari Minggu otomatis digeser ke hari Senin.
- Keterlambatan dihitung dari jumlah hari buka (Senin–Sabtu) antara `jatuh_tempo` dan `tanggal_kembali`, dikalikan Rp500 per buku.

### 2.3 Transaksi basis data untuk menjaga konsistensi stok (NFR-17)

Pada saat pengajuan peminjaman dibuat, dibatalkan, ditolak, maupun dikembalikan, perubahan status dan perubahan `stok_tersedia` dibungkus dalam transaksi InnoDB (`beginTransaction`, `SELECT ... FOR UPDATE`, `commit`/`rollback`) sehingga stok tidak pernah bernilai negatif.

## 3. Keamanan aplikasi

| Aspek | Penerapan Teknis | Kebutuhan |
|---|---|---|
| **Penyimpanan Password** | Password di-hash menggunakan `bcryptjs` (cost factor 10), tidak pernah disimpan sebagai teks asli. | NFR-01 |
| **Pembatasan Percobaan (Rate Limit)** | Rute login dibatasi maksimal 5 percobaan gagal per menit per pengguna dan 20 percobaan per IP (`src/lib/rate-limit.ts`). | NFR-02 |
| **Pencegahan SQL Injection & XSS** | Seluruh input query SQL melewati parameter binding `?` (`mysql2/promise`), dan seluruh output teks pada React di-escape otomatis. | NFR-03 |
| **Sesi, CSRF & Mekanisme Logout** | Sesi disimpan pada cookie `httpOnly` terenkripsi JWE (`A256GCM` via `jose`) dengan `sameSite: 'lax'`. Seluruh mutasi data memakai Server Actions dengan proteksi origin bawaan Next.js. Logout menghapus cookie sesi dan merevalidasi cache layout. | FR-02, NFR-04 |
| **Kontrol Akses Berbasis Role** | `src/middleware.ts` dan `src/lib/auth-guard.ts` (`wajibLogin`) memverifikasi sesi aktif, mengecek status akun (`aktif`, bukan `diban`/`nonaktif`) ke database, memaksa pengalihan ke `/ganti-password` saat `wajib_ganti_password = 1`, dan memisahkan akses `/petugas/*` dari member. | FR-04, NFR-05 |
| **Keamanan Unggahan Berkas** | Unggahan cover buku (`src/lib/upload.ts`) memverifikasi *magic bytes* biner gambar (`jpg`, `png`, `webp`), ukuran maksimal 2 MB, dan disimpan dengan nama berkas acak UUID. | NFR-06 |

## 4. Lingkungan deployment

- **Domain & Hosting:** Aplikasi dirancang untuk dideploy pada Vercel dan diakses melalui subdomain `perpus.ganiworks.my.id` (HTTPS), terhubung ke database MariaDB/MySQL produksi.
- **Konfigurasi produksi:** Variabel lingkungan menyetel `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, dan `SESSION_SECRET` (minimal 32 karakter acak). Tidak memerlukan layanan pihak ketiga tambahan.
- **Pencadangan data (NFR-15):** Skema dan data awal disimpan di `database/database.sql`, dan basis data produksi dapat diekspor secara berkala ke berkas `.sql`.
