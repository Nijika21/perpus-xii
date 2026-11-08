# 05. Perancangan Antarmuka dan Pengalaman Pengguna (UI/UX)

> Sumber: kebutuhan fungsional dan non-fungsional pada `01-requirement.md` serta alur use case pada `03-use-case.md`. Berkas kanvas interaktif disimpan di `docs/diagram/ui-ux-canvas.html` dan hasil ekspor peta utuh disematkan dari `docs/diagram/ui-ux-canvas.png`.

## 1. Landasan pengalaman pengguna (UX)

Perancangan antarmuka mengutamakan kemudahan penggunaan (*usability*) lintas generasi—mulai dari generasi muda hingga pengguna dewasa yang kurang terbiasa dengan teknologi—tanpa hiasan visual yang membebani pengguna. Pendekatan ini menggabungkan pola dari empat aplikasi rujukan: **BCA Mobile** (kejelasan tombol transaksi, status, dan dialog konfirmasi tengah layar), **Libby Library App** (penyajian sampul buku, status ketersediaan langsung, dan bahasa pesan yang ramah), **MUJI Passport / Kinokuniya** (atmosfer ruang baca yang tenang dengan warna kertas buku dan sampul klasik), serta **Gramedia Digital** (bilah aksi bawah pada halaman detail buku).

Lima prinsip utama yang diterapkan pada seluruh layar:

| No | Prinsip / Hukum UX | Penerapan pada Aplikasi Perpustakaan |
|---|---|---|
| 1 | **Jakob's Law** *(Kenyamanan Pola Familiar)* | Menggunakan tata letak yang sudah dikenal masyarakat: kolom pencarian di bagian atas, 4 menu utama pada bilah navigasi bawah (*Bottom Navigation*) untuk layar HP member, bilah aksi menetap (*Sticky Action Bar*) pada halaman detail buku, serta bilah samping (*Sidebar*) di sisi kiri untuk layar monitor petugas. |
| 2 | **Clear Signifiers & Affordance** *(Don Norman)* | Setiap elemen interaktif memiliki penanda visual yang jelas sebagai tombol (*pressable*) melalui kontras warna Cokelat Sampul Buku (`#5C3D2E`) di atas latar Kertas Buku (`#F8F4EC`) dengan sudut membulat lembut (`8px–10px`), tanpa garis kotak yang kaku atau teks datar yang membingungkan. |
| 3 | **Hick's Law & Kedalaman Menu Dangkal** | Menghindari menu tersembunyi (*hamburger menu*). Tugas utama seperti mengajukan peminjaman dari katalog atau menyetujui pengajuan di meja petugas dapat diselesaikan dalam maksimal 3 langkah lurus (NFR-07). |
| 4 | **Recognition over Recall** *(Lihat Langsung, Tanpa Menghafal)* | Informasi penentu keputusan ditampilkan langsung pada layar transaksi: sisa kuota dan skor kredit ditampilkan di halaman daftar pinjam, pilihan tanggal hanya menampilkan 3 hari buka ke depan, dan status nomor HP serta peringatan skor ditampilkan langsung di antrean petugas. |
| 5 | **Predictable Confirmation Dialog** | Setiap tindakan penting (mengajukan pinjaman, membatalkan, memperpanjang, menjadwalkan pengembalian, menyetujui/menolak pengajuan, menginput denda, menghapus/mengarsipkan data) selalu menampilkan kotak dialog konfirmasi di tengah layar dengan penjelasan dampak aksi secara ringkas (NFR-09). |

## 2. Sistem desain (Design System)

### 2.1 Palet warna (Atmosfer Ruang Baca & Sampul Buku)

Palet warna diambil dari elemen nyata di perpustakaan fisik (kertas halaman buku, sampul buku klasik/kayu rak perpustakaan, kartu katalog, dan pita penanda buku) serta memenuhi standar kontras keterbacaan WCAG AA:

| Elemen | Kode Hex | Peruntukan |
|---|---|---|
| **Kertas Buku (Latar Halaman)** | `#F8F4EC` | Latar belakang utama halaman; putih gading hangat yang tidak menyilaukan mata saat membaca katalog. |
| **Permukaan Kartu (Card Surface)** | `#FFFFFF` | Latar kartu buku, tabel data petugas, form input, dan kotak dialog konfirmasi. |
| **Kartu Katalog (Latar Sekunder)** | `#EFE7DA` | Latar kolom pencarian, kotak informasi kuota/aturan, dan kepala tabel (*table header*). |
| **Cokelat Sampul Buku (Aksen Utama)** | `#5C3D2E` | Bilah navigasi atas (*Top Bar*), tombol aksi utama (*Pinjam Sekarang*, *Ajukan*, *Simpan*), dan penanda menu aktif. |
| **Cokelat Tua (Aksen Tekan/Hover)** | `#3E271D` | Warna penekanan tombol utama dan kepala keterangan layar. |
| **Tinta Cetak (Teks Utama & Sekunder)** | `#261C15` / `#66584E` | Teks judul/isi utama dan teks keterangan tambahan. |
| **Hijau Ruang Baca (Status Positif)** | `#2D5A43` (latar `#E6F3EC`) | Label *Tersedia*, status member *Sedang Meminjam* (hijau FR-23), *HP Terverifikasi*, dan denda *Lunas*. |
| **Kuning/Amber (Status Peringatan)** | `#945610` (latar `#FDF1DC`) | Label *Jatuh Tempo H-1* (kuning FR-23), *Diperpanjang*, serta peringatan *Skor Kredit < 50*. |
| **Merah Pita Buku (Status Bahaya/Tunggakan)** | `#9E2A2B` (latar `#FCEAEA`) | Label *Terlambat* (merah FR-23), *Denda Belum Lunas*, *Stok Habis*, *Diban*, serta tombol *Tolak*, *Hapus*, dan *Logout*. |

Seluruh indikator status wajib menampilkan **kombinasi warna dan teks label** secara bersamaan agar tetap jelas bagi pengguna dengan keterbatasan penglihatan warna.

### 2.2 Tipografi dan tata letak responsif

- **Jenis huruf:** Sans-serif (*Plus Jakarta Sans* / *Segoe UI*システム) dengan proporsi angka sejajar (*tabular numerals*) agar kode pengajuan (`PJ-7415`), skor kredit, tanggal jatuh tempo, dan nominal rupiah mudah dipindai.
- **Tampilan Pengunjung & Member (Mobile First — NFR-10):** Dirancang mulai lebar layar `360px` dengan navigasi bawah 4 menu utama (*Katalog*, *Daftar Pinjam*, *Pinjaman Saya*, *Profil*), dan tetap rapi saat dibuka pada layar laptop.
- **Tampilan Petugas (Monitor Desktop — NFR-11):** Menggunakan tata letak 2 kolom (*Sidebar* navigasi kiri tetap + area kerja kanan berisi kartu statistik, kolom pencarian, filter, dan tabel data berhalaman).

## 3. Peta kanvas desain terpadu (Orthogonal Flow)

Seluruh layar disusun dalam satu kanvas terpadu dengan garis alur siku-siku (`90°` vertikal dan horizontal):
- **Titik Awal (Tengah):** `[01] Katalog Buku Publik` yang dapat diakses langsung tanpa login.
- **Zona Atas:** Alur Autentikasi (`[02]` s.d. `[06]`), mencakup login satu halaman, pendaftaran mandiri, pemulihan password via email Resend atau petugas, dan penggantian password sementara.
- **Zona Kiri:** Alur Member pada layar HP (`[07]` s.d. `[12]`) beserta dialog konfirmasi (`[09a]`, `[10a]`, `[10b]`, `[10c]`).
- **Zona Kanan:** Alur Petugas pada layar monitor (`[13]` s.d. `[21]`) beserta dialog pemrosesan transaksi dan data master (`[14a]`, `[14b]`, `[14c]`, `[15a]`, `[15b]`, `[17a]`, `[17b]`, `[18a]`, `[18b]`).

![Peta Desain UI/UX Final Sistem Perpustakaan](diagram/ui-ux-canvas.png)

## 4. Rincian layar dan pemetaan kebutuhan fungsional

### 4.1 Layar umum dan autentikasi

| Kode | Nama Layar | Kebutuhan & Use Case | Elemen Utama & Pengalaman Pengguna |
|---|---|---|---|
| `[01]` | Katalog Buku Publik (Titik Awal) | FR-06, FR-07 • UC-05 | Dapat diakses **tanpa login**. Menampilkan info jam buka, kolom pencarian judul/penulis, filter chip kategori, daftar buku populer & terbaru beserta cover dan badge stok (*Tersedia* / *Stok Habis*), serta tombol menuju *Aturan & Jam* dan *Masuk*. |
| `[02]` | Halaman Aturan & Jam Buka | FR-06 | Menyajikan jam layanan (Senin–Sabtu 09.00–15.00 WIB, Minggu tutup), aturan kuota skor kredit, lama pinjam 7 hari, perpanjangan daring 2×, penjadwalan kembali, denda Rp500/hari buka, dan prosedur lupa password. |
| `[03]` | Halaman Login Satu Halaman | FR-01 • UC-02 | Satu form login (Username + Password dengan tombol *Lihat*) untuk member maupun petugas. Dilengkapi tautan *Lupa password?* dan *Daftar Akun Baru*. |
| `[04]` | Halaman Daftar Akun Member | FR-05 • UC-01 | Form ringkas: Username (unik), Nomor HP aktif, Email (opsional untuk reset password mandiri), Password, dan Konfirmasi Password. |
| `[05]` | Halaman Lupa Password | FR-01 • AD-06 | Menyediakan 2 jalur jelas: (1) Input email bagi member yang mendaftarkan email untuk menerima tautan reset via **Resend**, dan (2) Informasi datang ke meja petugas bagi member tanpa email. |
| `[05a]` | Form Buat Password Baru | FR-01 | Dibuka dari tautan email Resend (berlaku 30 menit) untuk menyimpan password baru. |
| `[06]` | Wajib Ganti Password Sementara | FR-04 • UC-02 (3a) | Muncul otomatis menahan halaman lain apabila pengguna login memakai password sementara (`wajib_ganti_password = 1`). |

### 4.2 Layar member (Mobile First)

| Kode | Nama Layar / Dialog | Kebutuhan & Use Case | Elemen Utama & Pengalaman Pengguna |
|---|---|---|---|
| `[07]` | Detail Buku | FR-06, FR-08, FR-09 • UC-05 | Menampilkan sampul buku, penulis, penerbit, tahun terbit, kategori, jumlah stok tersedia dari total eksemplar, sinopsis, dan bilah bawah menetap dengan 2 tombol: **+ Daftar Pinjam** dan **Pinjam Sekarang** (meminta login apabila belum masuk). |
| `[08]` | Daftar Pinjam (Keranjang) | FR-08 • UC-06 | Menampilkan informasi sisa kuota (`kuota − buku sedang diajukan/dipinjam`), daftar buku di keranjang beserta tombol *Hapus*, dan tombol *Lanjut Pilih Tanggal Ambil*. |
| `[09]` | Konfirmasi & Pilih Tanggal Ambil | FR-09 • UC-07 | Menampilkan daftar buku yang akan diajukan, pilihan chip tanggal pengambilan (hanya hari buka, maksimal 3 hari buka ke depan), pemeriksaan bebas denda belum lunas, dan tombol *Ajukan Pinjaman*. |
| `[09a]` | Dialog Kode Pengajuan (`PJ-XXXX`) | FR-09, FR-13 • UC-07 | Menampilkan kode singkat berukuran besar (contoh `PJ-7415`) beserta batas waktu pengambilan (sebelum pukul 15.00 WIB pada tanggal terpilih). |
| `[10]` | Pinjaman Saya (Beranda Member) | FR-11, FR-12, FR-13 • UC-10 | Menampilkan kartu **Skor Kredit & Kuota**, banner **Pengingat Jatuh Tempo (mulai H-1)**, kartu pengajuan aktif beserta kode `PJ-XXXX`, daftar buku yang sedang dipinjam beserta jadwal kembali, serta info denda belum lunas. |
| `[10a]` | Dialog Batalkan Pengajuan | FR-10 • UC-08 | Konfirmasi pembatalan pengajuan yang belum diambil; mengembalikan stok buku tanpa mengurangi skor kredit. |
| `[10b]` | Dialog Perpanjang Pinjaman | FR-11 • UC-09 | Pilihan tambah durasi 1–7 hari dari jatuh tempo sebelumnya (maksimal 2 kali, hanya apabila belum terlambat) tanpa menunggu persetujuan petugas. |
| `[10c]` | Dialog Jadwalkan Pengembalian | FR-11 • UC-09 (1a) | Member memilih tanggal hari buka (maks. 3 hari buka ke depan) untuk mengembalikan buku agar masuk ke **Antrean Hari Ini** petugas. Dilengkapi keterangan bahwa apabila lewat pukul 15.00 WIB buku belum diserahkan, jadwal kembali di antrean otomatis hilang dan denda keterlambatan tetap berjalan. |
| `[11]` | Riwayat Peminjaman & Denda | FR-14 • UC-10 | Menampilkan riwayat seluruh transaksi milik member beserta tanggal, kondisi buku saat kembali, perubahan skor kredit (`+5`, `−5`, `−15`, `−25`), dan status denda. |
| `[12]` | Profil, Password & Logout | FR-02, FR-03 • UC-03, UC-04 | Menampilkan skor kredit dan status verifikasi nomor HP, form ubah profil (mengubah nomor HP otomatis me-reset `hp_terverifikasi` ke `0` untuk dicek ulang di resepsionis), form ganti password, dan tombol **Keluar (Logout)**. |

### 4.3 Layar petugas (Monitor Desktop)

| Kode | Nama Layar / Dialog | Kebutuhan & Use Case | Elemen Utama & Pengalaman Pengguna |
|---|---|---|---|
| `[13]` | Dashboard Statistik Petugas | FR-26, FR-02 • UC-19, UC-03 | Menampilkan 4 kartu angka utama yang dapat diklik (*Antrean Hari Ini*, *Pinjaman Aktif*, *Terlambat / Label Merah*, *Denda Belum Lunas*), tombol aksi cepat meja layanan, *Sidebar* navigasi, dan tombol **Keluar (Logout)**. |
| `[14]` | Antrean Hari Ini (Ambil & Kembali) | FR-15..FR-18 • UC-11, UC-12 | Menampilkan kolom pencarian cepat (`PJ-XXXX` / username), tabel **A. Antrean Pengambilan Buku**, dan tabel **B. Antrean Rencana Pengembalian Hari Ini** (serta pencarian pinjaman bagi member yang datang langsung). |
| `[14a]` | Dialog Setujui & Verifikasi HP | FR-16, FR-17 • UC-11 | Menampilkan skor kredit member, tanda peringatan kuning apabila skor `< 50`, kotak centang **Verifikasi Nomor HP di Tempat** apabila `hp_terverifikasi = 0`, dan penetapan jatuh tempo 7 hari. |
| `[14b]` | Dialog Tolak Pengajuan | FR-16 • UC-11 (4a) | Mewajibkan pengisian alasan penolakan, mengubah status menjadi `ditolak`, dan mengembalikan stok. |
| `[14c]` | Dialog Proses Pengembalian & Denda | FR-18 • UC-12 • FC-03 | Menghitung otomatis denda keterlambatan (**Rp500 × hari buka terlambat**, Minggu tidak dihitung), pilihan kondisi fisik buku (*Baik*, *Rusak*, *Hilang*), input nominal denda rusak/hilang, perhitungan perubahan skor otomatis, dan opsi centang *Langsung Dibayar Lunas*. |
| `[15]` | Kelola Buku & Cover (`+ [15a], [15b]`) | FR-20 • UC-14 | Tabel buku dengan pencarian, tab *Aktif* / *Diarsipkan*, dialog `[15a]` Tambah/Ubah Buku & Upload Cover (maks. 2 MB; eksemplar tidak boleh kurang dari jumlah dipinjam + diajukan), serta dialog `[15b]` Hapus fisik (bila belum pernah dipinjam) atau Arsipkan (`diarsipkan = 1` bila sudah memiliki riwayat). |
| `[16]` | Kelola Kategori Buku | FR-21 • UC-15 | Tabel dan form tambah/ubah/hapus kategori (kategori yang masih digunakan buku tidak dapat dihapus). |
| `[17]` | Kelola Anggota (`+ [17a], [17b]`) | FR-22, FR-23 • UC-16 | Tabel anggota dengan pencarian dan **label warna status pinjaman** (*Hijau: Dipinjam*, *Kuning: Jatuh Tempo H-1*, *Merah: Terlambat*, *Diperpanjang*). Dilengkapi dialog `[17a]` **Tambah Anggota Baru** (password sementara, `hp_terverifikasi = 1`) dan `[17b]` **Ban / Cabut Ban** (otomatis membatalkan pengajuan aktif) serta **Reset Password Sementara**. |
| `[18]` | Kelola Denda (`+ [18a], [18b]`) | FR-19 • UC-13 | Tabel denda dengan filter status (*Belum Lunas*, *Lunas*, *Dihapuskan*), dialog `[18a]` Tandai Lunas / Ubah Nominal, serta dialog `[18b]` **Hapuskan Denda** (mengubah status menjadi `dihapuskan` dengan alasan wajib diisi tanpa menghapus baris dari database). |
| `[19]` | History Peminjaman Seluruh Member | FR-24 • UC-17 | Tabel riwayat seluruh member dengan filter member, rentang tanggal, status transaksi, dan paginasi. |
| `[20]` | Kelola Akun Petugas | FR-25 • UC-18 | Tabel petugas beserta aksi tambah petugas baru (password sementara), reset password petugas lain, dan aktifkan/nonaktifkan petugas lain (tidak dapat menonaktifkan akun sendiri). |
| `[21]` | Laporan & Mode Ramah Cetak (PDF) | FR-27 • UC-20 | Rekapitulasi peminjaman, pengembalian, dan denda berdasarkan rentang tanggal (tidak menghitung denda berstatus `dihapuskan`), dilengkapi stylesheet cetak (`@media print`) untuk disimpan sebagai PDF melalui browser. |
