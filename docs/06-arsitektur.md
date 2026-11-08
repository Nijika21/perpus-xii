# 06. Arsitektur Aplikasi, Keamanan, dan Deployment

> Dokumen ini merinci penerapan pemrograman berorientasi objek (OOP — NFR-16), mekanisme transaksi dan pemeriksaan kedaluwarsa otomatis (NFR-14, NFR-17), keamanan aplikasi (NFR-01 s.d. NFR-06), serta skema deployment.

## 1. Arsitektur pemrograman berorientasi objek (OOP)

Aplikasi menerapkan pemisahan tanggung jawab berlapis (*layered architecture*) antara pengendali permintaan HTTP (**Controller**), kelas logika bisnis dan akses data (**Service**), serta tampilan (**View**). Seluruh query basis data ditulis secara manual menggunakan raw SQL dengan parameter binding `?` (NFR-03, NFR-16).

```mermaid
flowchart LR
    V["Halaman (View)<br/>Antarmuka Pengguna"] --> C["Controller<br/>Validasi Request & Routing"]
    C --> S["Kelas Service (OOP)<br/>Logika Bisnis, Transaksi & Raw SQL (?)"]
    S --> DB[("Database MariaDB<br/>perpus_xii (7 Tabel)")]
```

### Pembagian kelas Service

| Kelas Service | Tanggung Jawab Utama & Metode Inti | Kebutuhan Terkait |
|---|---|---|
| `AuthService` | Mencocokkan kredensial login, memeriksa status ban/nonaktif dan kewajiban ganti password sementara, mendaftarkan member baru, membuat serta memvalidasi token reset password via email (Resend), dan memperbarui password. | FR-01 s.d. FR-05 |
| `BukuService` | Mengambil daftar buku katalog publik (populer, terbaru, pencarian judul/penulis, filter kategori), mengelola CRUD buku beserta validasi unggahan cover dan batas minimal eksemplar, mengarsipkan/memulihkan buku ber-riwayat, serta mengelola CRUD kategori. | FR-06, FR-07, FR-20, FR-21 |
| `PengajuanService` | Mengelola daftar pinjam (keranjang), memeriksa sisa kuota dan tunggakan denda belum lunas, membuat pengajuan baru di dalam transaksi database (`SELECT ... FOR UPDATE`), membatalkan pengajuan, memproses persetujuan/penolakan antrean oleh petugas, serta menjalankan pemeriksaan kedaluwarsa otomatis (*lazy check*). | FR-08, FR-09, FR-10, FR-15, FR-16, FR-17 |
| `PengembalianService` | Memproses perpanjangan mandiri (maks. 2× @1–7 hari), mencatat jadwal rencana pengembalian (`rencana_kembali`), memproses konfirmasi pengembalian fisik oleh petugas, menghitung denda keterlambatan per hari buka, menghitung perubahan skor kredit (0–150), serta mengelola pelunasan, perubahan nominal, dan penghapusan denda (`dihapuskan`). | FR-11, FR-12, FR-18, FR-19 |
| `PenggunaService` | Mengelola pembaruan profil (termasuk me-reset `hp_terverifikasi = 0` saat member mengubah nomor HP), CRUD anggota oleh petugas (tambah anggota baru, ban/cabut ban beserta pembatalan pengajuan aktif, hapus anggota tanpa riwayat, reset password sementara), menghitung label warna status member, serta mengelola akun petugas. | FR-03, FR-17, FR-22, FR-23, FR-25 |
| `LaporanService` | Menghitung ringkasan statistik pada dashboard petugas, menyajikan riwayat peminjaman member maupun seluruh member dengan filter tanggal, serta menyusun rekapitulasi laporan cetak. | FR-13, FR-14, FR-24, FR-26, FR-27 |

## 2. Mekanisme teknis utama

### 2.1 Pemeriksaan kedaluwarsa otomatis tanpa cron (*Lazy Expiration Check*)

Agar aplikasi tidak bergantung pada layanan *cron job* di server hosting, pemeriksaan batas waktu antrean dijalankan secara otomatis (*lazy evaluation*) melalui `PengajuanService::periksaKedaluwarsa()` setiap kali halaman katalog, beranda member, atau antrean petugas diakses:

1. **Pengajuan pengambilan melewati jam tutup (`15.00 WIB` pada `tanggal_ambil`):**
   - Seluruh pengajuan berstatus `diajukan` yang `tanggal_ambil < CURDATE()` (atau `tanggal_ambil = CURDATE()` saat waktu server `>= 15:00:00` WIB) diubah menjadi `kedaluwarsa`, baris `peminjaman` terkait diubah menjadi `batal`, dan `buku.stok_tersedia` dikembalikan di dalam satu transaksi database.
2. **Jadwal rencana pengembalian tidak ditepati (`15.00 WIB` pada `rencana_kembali`):**
   - Seluruh peminjaman berstatus `dipinjam` yang `rencana_kembali < CURDATE()` (atau `rencana_kembali = CURDATE()` saat waktu server `>= 15:00:00` WIB) di-reset kolom `rencana_kembali = NULL` sehingga hilang dari Antrean Hari Ini petugas. Status peminjaman tetap `dipinjam` dan perhitungan denda keterlambatan tetap berjalan hingga buku diserahkan kepada petugas.

### 2.2 Perhitungan hari buka dan denda keterlambatan

- Zona waktu aplikasi dan koneksi basis data dikunci pada **`Asia/Jakarta` (WIB / UTC+7)**.
- Apabila tanggal jatuh tempo awal (7 hari sejak disetujui) atau hasil perpanjangan jatuh pada hari Minggu, sistem otomatis menggesernya maju 1 hari ke hari Senin.
- Saat pengembalian buku dikonfirmasi petugas, jumlah hari keterlambatan dihitung dari selisih hari antara `jatuh_tempo` dan `tanggal_kembali` **dikurangi jumlah hari Minggu** di dalam rentang tersebut, kemudian dikalikan Rp500 per buku.

### 2.3 Transaksi basis data untuk menjaga konsistensi stok (NFR-17)

Pada saat pengajuan peminjaman dibuat, dibatalkan, ditolak, maupun dikembalikan, perubahan status dan perubahan `stok_tersedia` selalu dibungkus di dalam transaksi InnoDB:

```sql
START TRANSACTION;
SELECT id_buku, stok_tersedia FROM buku WHERE id_buku IN (?) FOR UPDATE;
-- Validasi stok_tersedia >= 1 untuk setiap buku
INSERT INTO pengajuan (...) VALUES (...);
INSERT INTO peminjaman (...) VALUES (...);
UPDATE buku SET stok_tersedia = stok_tersedia - 1 WHERE id_buku = ?;
DELETE FROM keranjang WHERE id_pengguna = ?;
COMMIT;
```

Penguncian baris (`FOR UPDATE`) memastikan dua member yang mengajukan eksemplar terakhir pada detik yang bersamaan tidak menghasilkan stok negatif.

## 3. Keamanan aplikasi

| Aspek | Penerapan Teknis | Kebutuhan |
|---|---|---|
| **Penyimpanan Password & Token** | Password disimpan menggunakan algoritma hash `bcrypt` (`password_hash` / `Hash::make`), sedangkan token reset password disimpan sebagai hash `SHA-256` dengan masa berlaku 30 menit. | NFR-01 |
| **Pembatasan Percobaan (Rate Limit)** | Rute login dan permintaan reset password dibatasi maksimal 5 percobaan per menit per alamat IP/pengguna. | NFR-02 |
| **Pencegahan SQL Injection & XSS** | Seluruh variabel input pada query SQL wajib melalui parameter binding `?` (`PDO` prepared statements), dan seluruh output teks pada antarmuka di-escape secara otomatis. | NFR-03 |
| **Session, CSRF & Mekanisme Logout** | Seluruh request pengubah data (`POST`) wajib menyertakan token CSRF. Proses **Logout** (`POST /logout`) menghapus seluruh data session di server (`invalidate`) dan me-regenerasi token CSRF sehingga session lama tidak dapat digunakan kembali. | FR-02, NFR-04 |
| **Kontrol Akses Berbasis Role (Middleware)** | Middleware `CekLogin` memverifikasi session aktif, memeriksa bahwa akun tidak berstatus `diban`/`nonaktif` di database, dan memaksa pengalihan ke `/ganti-password` apabila `wajib_ganti_password = 1`. Middleware `CekRole` memisahkan akses halaman `/petugas/*` dan halaman member. | FR-04, NFR-05 |
| **Keamanan Unggahan Berkas** | Unggahan cover buku divalidasi berdasarkan MIME type gambar (`image/jpeg`, `image/png`, `image/webp`), ukuran maksimal 2 MB, dan disimpan menggunakan nama berkas acak (UUID/hash). | NFR-06 |

## 4. Lingkungan deployment

- **Domain:** Aplikasi direncanakan diakses melalui subdomain `perpus.ganiworks.my.id` dengan koneksi terenkripsi HTTPS.
- **Konfigurasi produksi:** Variabel lingkungan (`.env`) menyetel `APP_DEBUG=false`, `APP_TIMEZONE=Asia/Jakarta`, koneksi MariaDB/MySQL produksi, serta kredensial layanan email **Resend** untuk fitur pemulihan password mandiri.
- **Pencadangan data (NFR-15):** Skema dan data awal disimpan di repositori (`database/database.sql`), dan basis data produksi dapat diekspor secara berkala ke berkas `.sql`.
