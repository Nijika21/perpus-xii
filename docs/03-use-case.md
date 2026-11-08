# 03. Use Case, Skenario, Activity Diagram, Sequence Diagram, dan Flowchart

> Sumber: kebutuhan fungsional pada `01-requirement.md` bagian 4. Diagram dibuat menggunakan draw.io, disimpan di `docs/diagram/`, kemudian diekspor ke PNG dan disematkan pada dokumen ini.

## 1. Aktor

| Aktor | Keterangan |
|---|---|
| Member | pengguna umum (termasuk pengunjung yang menjelajahi katalog sebelum login); mengajukan pinjaman dan menjadwalkan pengembalian melalui aplikasi, serta mengambil dan mengembalikan buku fisik di perpustakaan |
| Petugas | pegawai perpustakaan; memproses antrean pengajuan dan pengembalian, denda, data master, serta laporan |

## 2. Daftar use case

| ID | Use case | Aktor | FR |
|---|---|---|---|
| UC-01 | Daftar Akun | Calon member | FR-05 |
| UC-02 | Login | Member, Petugas | FR-01, FR-04 |
| UC-03 | Logout | Member, Petugas | FR-02 |
| UC-04 | Kelola Profil & Password | Member, Petugas | FR-03 |
| UC-05 | Cari & Lihat Buku | Pengunjung, Member | FR-06, FR-07 |
| UC-06 | Kelola Daftar Pinjam | Member | FR-08 |
| UC-07 | Ajukan Pinjam | Member | FR-09 |
| UC-08 | Batalkan Pengajuan | Member | FR-10 |
| UC-09 | Perpanjang & Jadwalkan Pengembalian | Member | FR-11 |
| UC-10 | Lihat Pinjaman, Pengingat & History | Member | FR-12, FR-13, FR-14 |
| UC-11 | Konfirmasi Pengajuan | Petugas | FR-15, FR-16, FR-17 |
| UC-12 | Proses Pengembalian | Petugas | FR-15, FR-18 |
| UC-13 | Kelola Denda | Petugas | FR-19 |
| UC-14 | Kelola Buku | Petugas | FR-20 |
| UC-15 | Kelola Kategori | Petugas | FR-21 |
| UC-16 | Kelola Anggota | Petugas | FR-22, FR-23 |
| UC-17 | Lihat History Peminjaman | Petugas | FR-24 |
| UC-18 | Kelola Petugas | Petugas | FR-25 |
| UC-19 | Lihat Dashboard | Petugas | FR-26 |
| UC-20 | Lihat Laporan | Petugas | FR-27 |

## 3. Use case diagram

> Berkas sumber: `docs/diagram/xml/use-case.xml` (format draw.io). Hasil ekspor: `docs/diagram/use-case.png`.

![Use case diagram Sistem Perpustakaan](diagram/use-case.png)

Relasi antar use case pada diagram:

| Use case | Relasi | Use case tambahan | Alasan |
|---|---|---|---|
| UC-07 Ajukan Pinjam | `<<include>>` | Cek Kuota & Stok | selalu diperiksa (termasuk bebas denda belum lunas) sebelum pengajuan dibuat |
| UC-06 Kelola Daftar Pinjam | `<<include>>` | Cek Kuota & Stok | isi keranjang tidak boleh melebihi sisa kuota |
| UC-12 Proses Pengembalian | `<<include>>` | Hitung Denda Telat | selalu dihitung per hari buka, hasilnya dapat bernilai Rp0 |
| UC-12 Proses Pengembalian | `<<include>>` | Perbarui Skor Kredit | skor selalu berubah setelah pengembalian |
| Tolak Pengajuan | `<<extend>>` | UC-11 Konfirmasi Pengajuan | hanya terjadi apabila petugas menolak |
| Verifikasi No HP | `<<extend>>` | UC-11 Konfirmasi Pengajuan | hanya terjadi apabila nomor HP member belum terverifikasi |
| Input Denda Rusak/Hilang | `<<extend>>` | UC-12 Proses Pengembalian | hanya terjadi apabila buku rusak atau hilang |
| Ganti Password Sementara | `<<extend>>` | UC-02 Login | hanya terjadi apabila akun menggunakan password sementara |
| UC-09 Perpanjang Pinjaman | `<<extend>>` | UC-10 Lihat Pinjaman, Pengingat & History | tombol perpanjang dan jadwalkan pengembalian muncul pada halaman pinjaman dan pengingat |
| Ban Anggota, Reset Password | `<<extend>>` | UC-16 Kelola Anggota | hanya dilakukan apabila diperlukan |

Panah `<<include>>` mengarah dari use case utama ke use case tambahan. Panah `<<extend>>` mengarah dari use case tambahan ke use case utama.

## 4. Skenario use case

### UC-01 Daftar Akun
- **Aktor:** calon member
- **Deskripsi:** calon member membuat akun secara mandiri agar dapat meminjam buku.
- **Pre-condition:** belum memiliki akun dan membuka halaman pendaftaran.
- **Alur utama:**
  1. Calon member mengisi username, nomor HP, email (opsional), password, dan konfirmasi password.
  2. Sistem memeriksa bahwa username (dan email apabila diisi) belum digunakan serta seluruh isian valid.
  3. Sistem menyimpan akun (password di-hash bcrypt, skor kredit 100, status verifikasi HP = 0).
  4. Sistem mengarahkan ke halaman login dengan pesan berhasil.
- **Alur alternatif:**
  - 2a. Username atau email sudah digunakan: sistem menampilkan pesan dan meminta nilai lain.
  - 2b. Terdapat isian wajib kosong, password kurang dari 8 karakter, atau konfirmasi password tidak cocok: sistem menandai isian yang salah.
- **Post-condition:** akun member baru tersimpan.

### UC-02 Login
- **Aktor:** member, petugas
- **Deskripsi:** pengguna masuk ke sistem melalui satu halaman login, atau memulihkan password yang terlupa.
- **Pre-condition:** memiliki akun yang aktif.
- **Alur utama:**
  1. Pengguna mengisi username dan password.
  2. Sistem mencocokkan data.
  3. Sistem mengarahkan sesuai role: member ke beranda, petugas ke dashboard.
- **Alur alternatif:**
  - 1a. Pengguna menekan **"Lupa password?"**: apabila akun memiliki email, sistem mengirimkan tautan reset password melalui layanan Resend (berlaku 30 menit); apabila akun tidak memiliki email, sistem menampilkan petunjuk untuk datang ke meja petugas.
  - 2a. Username/password salah: sistem menampilkan pesan kesalahan, pengguna mengulang.
  - 2b. Gagal 5 kali dalam 1 menit: login ditahan sementara.
  - 2c. Akun di-ban atau akun petugas nonaktif: login ditolak dengan pesan.
  - 3a. Akun menggunakan password sementara (`wajib_ganti_password = 1`): pengguna diarahkan ke halaman ganti password terlebih dahulu.
- **Post-condition:** pengguna masuk dan session dibuat.

### UC-03 Logout
- **Aktor:** member, petugas
- **Deskripsi:** pengguna keluar dari sistem.
- **Pre-condition:** sudah login.
- **Alur utama:**
  1. Pengguna menekan Logout.
  2. Sistem menghapus session, me-regenerasi token CSRF, dan mengarahkan ke halaman login.
- **Alur alternatif:** tidak ada.
- **Post-condition:** session tidak berlaku lagi.

### UC-04 Kelola Profil & Password
- **Aktor:** member, petugas
- **Deskripsi:** pengguna melihat profil (termasuk skor kredit dan kuota bagi member) serta mengubah data profil atau password.
- **Pre-condition:** sudah login.
- **Alur utama:**
  1. Pengguna membuka halaman profil.
  2. Pengguna mengubah data (username, nomor HP, email opsional), atau mengisi password lama dan password baru.
  3. Sistem memvalidasi lalu menyimpan perubahan.
- **Alur alternatif:**
  - 2a. Member mengubah nomor HP: sistem menyimpan nomor baru dan mengubah `hp_terverifikasi` menjadi `0` agar diverifikasi ulang oleh petugas pada peminjaman berikutnya.
  - 3a. Password lama salah: sistem menampilkan pesan kesalahan.
  - 3b. Username atau email baru sudah digunakan akun lain: sistem menampilkan pesan kesalahan.
- **Post-condition:** data profil atau password terbarui.

### UC-05 Cari & Lihat Buku
- **Aktor:** pengunjung, member
- **Deskripsi:** pengguna menelusuri katalog tanpa harus login terlebih dahulu untuk menemukan buku.
- **Pre-condition:** membuka halaman katalog.
- **Alur utama:**
  1. Sistem menampilkan buku populer, buku terbaru, dan seluruh buku (yang tidak diarsipkan) beserta cover dan stok tersedia.
  2. Pengguna mengetik kata kunci judul/penulis dan/atau memilih kategori.
  3. Sistem menampilkan hasil pencarian.
  4. Pengguna membuka halaman detail buku.
- **Alur alternatif:**
  - 3a. Tidak ada hasil: sistem menampilkan pesan yang ramah dan saran untuk mengganti kata kunci.
  - 4a. Stok 0: tombol pinjam nonaktif dengan label habis.
  - 4b. Pengunjung belum login menekan tombol pinjam: sistem mengarahkan ke halaman login terlebih dahulu.
- **Post-condition:** pengguna melihat detail buku yang dicari.

### UC-06 Kelola Daftar Pinjam
- **Aktor:** member
- **Deskripsi:** member mengumpulkan beberapa buku sebelum mengajukan pinjaman.
- **Pre-condition:** sudah login dan berada di halaman detail buku atau daftar pinjam.
- **Alur utama:**
  1. Member menekan "+ Daftar Pinjam".
  2. Sistem memeriksa sisa kuota (`kuota − buku sedang diajukan/dipinjam`) dan stok (include Cek Kuota & Stok).
  3. Sistem menambahkan buku ke daftar pinjam tanpa mengurangi stok.
  4. Member dapat menghapus buku dari daftar pinjam.
- **Alur alternatif:**
  - 2a. Sisa kuota penuh: sistem menampilkan pesan bahwa kuota peminjaman sudah penuh.
  - 2b. Buku sudah ada di daftar pinjam: sistem menampilkan pesan dan buku tidak ditambahkan dua kali.
- **Post-condition:** daftar pinjam terbarui.

### UC-07 Ajukan Pinjam
- **Aktor:** member
- **Deskripsi:** member mengajukan pinjaman dan memilih tanggal pengambilan.
- **Pre-condition:** sudah login, terdapat buku di daftar pinjam atau member menekan "Pinjam Sekarang".
- **Alur utama:**
  1. Member membuka halaman konfirmasi.
  2. Member memilih tanggal pengambilan (hari buka, maksimal 3 hari buka ke depan).
  3. Member menekan Ajukan.
  4. Sistem memeriksa syarat peminjaman: tidak ada denda belum lunas, sisa kuota mencukupi, dan stok buku tersedia (include Cek Kuota & Stok).
  5. Sistem menyimpan pengajuan (status `diajukan`), mengurangi stok di dalam transaksi database, dan membuat kode pengajuan.
  6. Sistem menampilkan kode pengajuan dan aturan pengambilan.
- **Alur alternatif:**
  - 4a. Member masih memiliki denda belum lunas: sistem menolak pengajuan dan meminta member melunasi denda terlebih dahulu.
  - 4b. Sisa kuota terlampaui atau stok habis: pengajuan ditolak dengan pesan, dan buku yang bermasalah ditandai.
  - 4c. Akun di-ban: tombol Ajukan tidak tersedia.
- **Post-condition:** pengajuan tersimpan, stok berkurang, dan member memiliki kode pengajuan.

### UC-08 Batalkan Pengajuan
- **Aktor:** member (dan sistem secara otomatis)
- **Deskripsi:** pengajuan yang belum diambil dibatalkan.
- **Pre-condition:** terdapat pengajuan berstatus `diajukan`.
- **Alur utama:**
  1. Member membuka daftar pengajuan dan menekan Batalkan.
  2. Sistem meminta konfirmasi.
  3. Sistem mengubah status pengajuan menjadi `dibatalkan`, status baris peminjaman menjadi `batal`, dan mengembalikan stok.
- **Alur alternatif:**
  - 1a. Member tidak datang hingga jam tutup (15.00 WIB) pada tanggal pengambilan: saat halaman diakses, sistem otomatis mengubah status pengajuan menjadi `kedaluwarsa`, status peminjaman menjadi `batal`, dan mengembalikan stok.
- **Post-condition:** pengajuan batal/kedaluwarsa, stok kembali, dan skor tidak berubah.

### UC-09 Perpanjang & Jadwalkan Pengembalian
- **Aktor:** member
- **Deskripsi:** member memperpanjang masa pinjam atau menjadwalkan tanggal rencana pengembalian buku melalui aplikasi.
- **Pre-condition:** terdapat pinjaman berstatus `dipinjam`.
- **Alur utama (Perpanjangan):**
  1. Member menekan Perpanjang (dari daftar pinjaman atau pengingat).
  2. Member memilih tambahan durasi 1–7 hari.
  3. Sistem memeriksa bahwa pinjaman belum terlambat dan jumlah perpanjangan masih di bawah 2 kali.
  4. Sistem menghitung jatuh tempo baru dari jatuh tempo sebelumnya (digeser ke hari Senin apabila jatuh pada hari Minggu), menyimpan perubahan, dan menambah hitungan perpanjangan.
- **Alur alternatif:**
  - 1a. **Menjadwalkan Pengembalian:** member menekan **Kembalikan** pada buku yang dipinjam, lalu memilih tanggal rencana pengembalian (hari buka, maksimal 3 hari buka ke depan). Sistem menyimpan `rencana_kembali` sehingga buku tersebut tampil pada Antrean Hari Ini di layar petugas pada tanggal yang dipilih.
  - 1b. Member tidak datang mengembalikan buku hingga jam tutup (15.00 WIB) pada tanggal `rencana_kembali`: sistem otomatis mengosongkan `rencana_kembali` (menghapus dari antrean), status tetap `dipinjam`, dan denda keterlambatan tetap dihitung sampai buku dikonfirmasi kembali oleh petugas.
  - 3a. Sudah terlambat atau sudah diperpanjang 2 kali: tombol Perpanjang tidak tersedia dan sistem menampilkan penjelasan.
- **Post-condition:** jatuh tempo terbarui (label "diperpanjang" muncul di sisi petugas) atau jadwal rencana pengembalian tercatat di antrean petugas.

### UC-10 Lihat Pinjaman, Pengingat & History
- **Aktor:** member
- **Deskripsi:** member memantau skor kredit, kuota, pengajuan, pinjaman aktif, denda, dan riwayat peminjaman.
- **Pre-condition:** sudah login.
- **Alur utama:**
  1. Member membuka beranda atau halaman pinjaman.
  2. Sistem menampilkan skor kredit beserta kuota member, pengajuan aktif (beserta kode), pinjaman aktif (beserta jatuh tempo dan tanggal rencana kembali bila ada), serta denda yang belum lunas.
  3. Mulai H-1 jatuh tempo, sistem menampilkan pengingat dengan pilihan menjadwalkan pengembalian atau memperpanjang pinjaman.
  4. Member membuka tab history untuk melihat riwayat lengkap beserta perubahan skor.
- **Alur alternatif:**
  - 2a. Belum pernah meminjam: sistem menampilkan halaman kosong dengan ajakan menuju katalog.
- **Post-condition:** member mengetahui status pinjaman, skor kredit, dan dendanya.

### UC-11 Konfirmasi Pengajuan
- **Aktor:** petugas
- **Deskripsi:** petugas menyerahkan buku kepada member yang datang mengambil pengajuannya.
- **Pre-condition:** petugas sudah login dan member datang ke meja petugas.
- **Alur utama:**
  1. Member menyebutkan username atau kode pengajuan.
  2. Petugas membuka Antrean Hari Ini dan mencari pengajuan tersebut.
  3. Sistem menampilkan detail pengajuan, skor kredit, dan status verifikasi nomor HP.
  4. Petugas mengambil buku dari rak dan menekan Setujui.
  5. Sistem mengubah status pengajuan menjadi `disetujui`, status peminjaman menjadi `dipinjam`, dan menetapkan jatuh tempo 7 hari (digeser ke hari buka apabila jatuh pada hari Minggu).
  6. Petugas menyerahkan buku kepada member.
- **Alur alternatif:**
  - 2a. Pengajuan tidak ditemukan atau sudah batal/kedaluwarsa: petugas meminta member mengajukan ulang.
  - 3a. Skor di bawah 50: sistem menampilkan tanda peringatan dan keputusan diambil oleh petugas.
  - 3b. Nomor HP member belum terverifikasi (`hp_terverifikasi = 0`): petugas memeriksa nomor HP di tempat lalu menandai verifikasi (extend Verifikasi No HP).
  - 4a. Petugas menolak (atau member hanya ingin mengambil sebagian buku): alasan wajib diisi, status pengajuan menjadi `ditolak`, status peminjaman menjadi `batal`, dan stok kembali (extend Tolak Pengajuan).
- **Post-condition:** pinjaman aktif dengan jatuh tempo, atau pengajuan ditolak.

### UC-12 Proses Pengembalian
- **Aktor:** petugas
- **Deskripsi:** petugas menerima buku fisik yang dikembalikan (baik dari daftar antrean rencana kembali maupun member yang datang langsung), memeriksa kondisinya, dan mencatat denda.
- **Pre-condition:** member datang membawa buku yang dipinjam.
- **Alur utama:**
  1. Petugas memilih pinjaman dari tab Antrean Pengembalian Hari Ini atau mencari pinjaman member secara langsung.
  2. Petugas memeriksa kondisi buku dan memilih: baik / rusak / hilang.
  3. Sistem menghitung denda keterlambatan secara otomatis sebesar Rp500 per hari buka keterlambatan (include Hitung Denda Telat).
  4. Sistem memperbarui skor kredit (include Perbarui Skor Kredit).
  5. Sistem mengubah status menjadi `dikembalikan`, mengosongkan `rencana_kembali`, dan mengembalikan stok.
  6. Apabila terdapat denda, member membayar di tempat dan petugas menandai lunas.
- **Alur alternatif:**
  - 2a. Buku rusak atau hilang: petugas mengisi nominal denda (extend Input Denda Rusak/Hilang). Apabila buku hilang, stok tersedia tidak dikembalikan dan jumlah eksemplar berkurang 1 secara otomatis.
  - 6a. Member belum dapat membayar: denda tercatat `belum_lunas` (member tidak dapat mengajukan pinjaman baru sampai denda lunas).
- **Post-condition:** pinjaman selesai, denda dan skor tercatat.

### UC-13 Kelola Denda
- **Aktor:** petugas
- **Deskripsi:** petugas melihat, mengubah nominal, melunasi, atau menghapuskan denda.
- **Pre-condition:** petugas sudah login.
- **Alur utama:**
  1. Petugas membuka halaman denda (filter `belum_lunas` / `lunas` / `dihapuskan`).
  2. Petugas memilih denda, lalu mengubah nominal atau menandai `lunas`.
  3. Sistem menyimpan perubahan beserta waktu pembayaran.
- **Alur alternatif:**
  - 2a. Nominal tidak valid (negatif/kosong): sistem menampilkan pesan kesalahan.
  - 2b. **Hapuskan denda:** apabila terjadi salah input atau dispensasi, petugas menekan Hapuskan, mengisi alasan penghapusan (wajib), dan mengonfirmasi. Sistem mengubah status denda menjadi `dihapuskan` dan menyimpan `alasan_hapus` tanpa menghapus baris dari database.
- **Post-condition:** data denda terbarui.

### UC-14 Kelola Buku
- **Aktor:** petugas
- **Deskripsi:** petugas menambah, mencari, mengubah, dan menghapus atau mengarsipkan data buku.
- **Pre-condition:** petugas sudah login.
- **Alur utama:**
  1. Petugas membuka halaman buku.
  2. Petugas menambah atau mengubah buku (judul, penulis, penerbit, tahun terbit, sinopsis, kategori, cover, jumlah eksemplar).
  3. Sistem memvalidasi dan menyimpan perubahan serta menyesuaikan `stok_tersedia`.
  4. Untuk penghapusan, sistem meminta konfirmasi terlebih dahulu.
- **Alur alternatif:**
  - 3a. Cover bukan gambar atau berukuran lebih dari 2 MB: ditolak dengan pesan.
  - 3b. Jumlah eksemplar baru lebih kecil dari jumlah buku yang sedang diajukan dan dipinjam: ditolak dengan pesan kesalahan.
  - 4a. Buku masih sedang dipinjam atau diajukan: buku tidak dapat dihapus maupun diarsipkan.
  - 4b. Buku pernah dipinjam dan seluruh peminjamannya sudah selesai: buku diarsipkan (`diarsipkan = 1`) sehingga tidak tampil di katalog, sedangkan riwayatnya tetap tersimpan. Petugas juga dapat memulihkan buku yang diarsipkan.
- **Post-condition:** katalog terbarui.

### UC-15 Kelola Kategori
- **Aktor:** petugas
- **Deskripsi:** petugas menambah, mengubah, dan menghapus kategori.
- **Pre-condition:** petugas sudah login.
- **Alur utama:**
  1. Petugas membuka halaman kategori.
  2. Petugas menambah, mengubah, atau menghapus kategori.
  3. Sistem menyimpan perubahan.
- **Alur alternatif:**
  - 2a. Nama kategori ganda: sistem menampilkan pesan kesalahan.
  - 2b. Kategori masih digunakan oleh buku: kategori tidak dapat dihapus.
- **Post-condition:** data kategori terbarui.

### UC-16 Kelola Anggota
- **Aktor:** petugas
- **Deskripsi:** petugas menambah, mencari, dan mengelola data member.
- **Pre-condition:** petugas sudah login.
- **Alur utama:**
  1. Petugas membuka daftar member (dilengkapi pencarian dan label warna status pinjaman).
  2. Petugas menambah member baru (username, nomor HP, email opsional, password sementara, dengan `hp_terverifikasi = 1` dan `wajib_ganti_password = 1`) atau mengubah data member yang ada.
  3. Sistem menyimpan perubahan.
- **Alur alternatif:**
  - 2a. Ban / cabut ban: sistem meminta konfirmasi, mengubah status akun menjadi `diban`, serta secara otomatis membatalkan seluruh pengajuan milik member tersebut yang masih berstatus `diajukan` dan mengembalikan stok (extend Ban Anggota). Pinjaman yang sedang berjalan tetap wajib dikembalikan.
  - 2b. Reset password: sistem membuat password sementara (`wajib_ganti_password = 1`) untuk diserahkan langsung kepada member (extend Reset Password).
  - 2c. Hapus: hanya dapat dilakukan apabila member belum memiliki riwayat; apabila sudah memiliki riwayat, sistem menolak penghapusan dan mengarahkan ke fitur ban.
- **Post-condition:** data member terbarui.

### UC-17 Lihat History Peminjaman
- **Aktor:** petugas
- **Deskripsi:** petugas menelusuri riwayat transaksi seluruh member.
- **Pre-condition:** petugas sudah login.
- **Alur utama:**
  1. Petugas membuka halaman history.
  2. Petugas menyaring per member, status, dan/atau rentang tanggal.
  3. Sistem menampilkan hasil secara berhalaman (paginasi).
- **Alur alternatif:**
  - 3a. Tidak ada data: sistem menampilkan pesan bahwa data kosong.
- **Post-condition:** petugas melihat riwayat yang dicari.

### UC-18 Kelola Petugas
- **Aktor:** petugas
- **Deskripsi:** petugas menambah, me-reset password, dan menonaktifkan atau mengaktifkan kembali akun petugas lain.
- **Pre-condition:** petugas sudah login.
- **Alur utama:**
  1. Petugas membuka Kelola Petugas dan menekan Tambah.
  2. Petugas mengisi username, nomor HP, email (opsional), dan password sementara.
  3. Sistem menyimpan akun dengan tanda wajib ganti password (`wajib_ganti_password = 1`).
  4. Petugas menyerahkan password sementara kepada petugas baru.
- **Alur alternatif:**
  - 1a. Menonaktifkan atau mengaktifkan kembali petugas: sistem meminta konfirmasi; tombol nonaktifkan tidak tersedia untuk akun sendiri.
  - 1b. Reset password petugas lain: petugas menetapkan password sementara baru (`wajib_ganti_password = 1`) untuk akun petugas tersebut.
  - 2a. Username atau email sudah digunakan: sistem menampilkan pesan kesalahan.
- **Post-condition:** akun petugas baru siap digunakan, password ter-reset, atau status akun petugas terbarui.

### UC-19 Lihat Dashboard
- **Aktor:** petugas
- **Deskripsi:** petugas melihat ringkasan kondisi perpustakaan.
- **Pre-condition:** petugas sudah login.
- **Alur utama:**
  1. Sistem menampilkan jumlah pinjaman aktif, keterlambatan, antrean hari ini (pengambilan dan pengembalian), dan denda yang belum lunas.
  2. Petugas menekan salah satu kartu angka untuk membuka daftar terkait.
- **Alur alternatif:** tidak ada.
- **Post-condition:** petugas mengetahui kondisi perpustakaan hari ini.

### UC-20 Lihat Laporan
- **Aktor:** petugas
- **Deskripsi:** petugas membuka laporan untuk dicetak.
- **Pre-condition:** petugas sudah login.
- **Alur utama:**
  1. Petugas memilih rentang tanggal.
  2. Sistem menampilkan laporan peminjaman, pengembalian, dan denda (denda berstatus `dihapuskan` tidak dihitung dalam total tagihan/pemasukan).
  3. Petugas mencetak atau menyimpan laporan sebagai PDF melalui browser.
- **Alur alternatif:**
  - 2a. Tidak ada transaksi pada rentang tersebut: sistem menampilkan pesan bahwa data kosong.
- **Post-condition:** laporan siap diserahkan.

## 5. Activity diagram

> Setiap diagram menggunakan swimlane per aktor ditambah swimlane Sistem, dan menggambarkan alur dari awal hingga selesai, termasuk langkah di dunia nyata. Diagram dibuat menggunakan draw.io; berkas sumber disimpan di `docs/diagram/xml/` dan hasil ekspor PNG di `docs/diagram/`.

| No | Activity diagram | Swimlane | Percabangan yang dicakup |
|---|---|---|---|
| AD-01 | Daftar akun dan login | Member, Sistem | isian tidak valid; username sudah digunakan; password salah; gagal 5 kali; akun di-ban; password sementara |
| AD-02 | Peminjaman buku: cari → ajukan → datang → konfirmasi | Member, Sistem, Petugas | kuota/stok penuh atau ada denda belum lunas; member membatalkan; member tidak datang hingga jam tutup; pengajuan tidak ditemukan; skor < 50; nomor HP belum terverifikasi; petugas menolak |
| AD-03 | Perpanjangan pinjaman | Member, Sistem | sudah terlambat; sudah diperpanjang 2 kali; jatuh tempo pada hari Minggu |
| AD-04 | Pengembalian, denda, dan skor | Member, Petugas, Sistem | penjadwalan kembali opsional; kondisi baik / rusak / hilang; tepat waktu / terlambat (hari buka); tanpa denda; membayar langsung / belum dapat membayar |
| AD-05 | Kelola buku (contoh CRUD) | Petugas, Sistem | data atau cover tidak valid; buku masih dipinjam atau diajukan saat akan dihapus; arsip buku ber-riwayat |
| AD-06 | Lupa password dan reset | Member, Petugas, Sistem | reset mandiri via email (apabila mengisi email) atau reset oleh petugas di perpustakaan; wajib mengganti password sementara pada login berikutnya |

Langkah di dunia nyata yang ditampilkan pada diagram: member datang ke perpustakaan, petugas mengambil buku dari rak, petugas memeriksa kondisi buku dan nomor HP, petugas menyerahkan buku atau password sementara secara langsung, dan member membayar denda di meja layanan.

### AD-01 Daftar akun dan login

Berkas sumber: `docs/diagram/xml/ad-01-daftar-login.xml`

![AD-01 Daftar akun dan login](diagram/ad-01-daftar-login.png)

### AD-02 Peminjaman buku

Berkas sumber: `docs/diagram/xml/ad-02-peminjaman.xml`

![AD-02 Peminjaman buku](diagram/ad-02-peminjaman.png)

### AD-03 Perpanjangan pinjaman

Berkas sumber: `docs/diagram/xml/ad-03-perpanjangan.xml`

![AD-03 Perpanjangan pinjaman](diagram/ad-03-perpanjangan.png)

### AD-04 Pengembalian, denda, dan skor

Berkas sumber: `docs/diagram/xml/ad-04-pengembalian.xml`

![AD-04 Pengembalian, denda, dan skor](diagram/ad-04-pengembalian.png)

### AD-05 Kelola buku

Berkas sumber: `docs/diagram/xml/ad-05-kelola-buku.xml`

![AD-05 Kelola buku](diagram/ad-05-kelola-buku.png)

### AD-06 Lupa password dan reset oleh petugas

Berkas sumber: `docs/diagram/xml/ad-06-reset-password.xml`

![AD-06 Lupa password dan reset oleh petugas](diagram/ad-06-reset-password.png)

## 6. Sequence diagram

> Sequence diagram menggambarkan urutan pesan antarkomponen untuk use case utama. Komponen mengikuti struktur aplikasi Laravel dengan pendekatan berorientasi objek (NFR-16): **Halaman** (view Blade) → **Controller** (menerima request dan memvalidasi) → **Service** (kelas berisi logika bisnis dan query raw SQL) → **Database** (MariaDB). Panah utuh menunjukkan pemanggilan, panah putus-putus menunjukkan balasan. Fragmen `alt` menunjukkan pilihan kondisi, sedangkan `opt` menunjukkan langkah yang hanya terjadi apabila kondisinya terpenuhi.

| No | Sequence diagram | Use case | Kelas yang terlibat |
|---|---|---|---|
| SD-01 | Login | UC-02 | AuthController, AuthService |
| SD-02 | Ajukan pinjam | UC-07 | PengajuanController, PengajuanService |
| SD-03 | Konfirmasi pengajuan | UC-11 | AntreanController, PengajuanService |
| SD-04 | Pengembalian dan denda | UC-12, UC-13 | PengembalianController, PengembalianService |

### SD-01 Login

Berkas sumber: `docs/diagram/xml/sd-01-login.xml`

![SD-01 Login](diagram/sd-01-login.png)

### SD-02 Ajukan pinjam

Berkas sumber: `docs/diagram/xml/sd-02-ajukan-pinjam.xml`

![SD-02 Ajukan pinjam](diagram/sd-02-ajukan-pinjam.png)

### SD-03 Konfirmasi pengajuan

Berkas sumber: `docs/diagram/xml/sd-03-konfirmasi-pengajuan.xml`

![SD-03 Konfirmasi pengajuan](diagram/sd-03-konfirmasi-pengajuan.png)

### SD-04 Pengembalian dan denda

Berkas sumber: `docs/diagram/xml/sd-04-pengembalian.xml`

![SD-04 Pengembalian dan denda](diagram/sd-04-pengembalian.png)

## 7. Flowchart

> Flowchart menggambarkan logika proses langkah demi langkah menggunakan simbol standar: terminator (mulai/selesai), jajar genjang (input/output), persegi panjang (proses), belah ketupat (keputusan), tabung (penyimpanan data), persegi panjang bergaris ganda (proses terdefinisi yang dijelaskan pada diagram lain), dan lingkaran kecil (titik pertemuan alur).

| No | Flowchart | Keterangan |
|---|---|---|
| FC-01 | Login | pembatasan percobaan, pencocokan password, ban, password sementara, pengalihan sesuai role |
| FC-02 | Peminjaman sampai pengembalian | siklus hidup satu pengajuan dari dibuat hingga selesai |
| FC-03 | Hitung denda dan skor kredit | perhitungan per buku saat pengembalian, sesuai aturan bagian 3.3 dan 3.4 `01-requirement.md` |

Aturan perhitungan pada FC-03: keterlambatan dihitung berdasarkan jumlah hari buka (Senin–Sabtu) antara tanggal jatuh tempo dan tanggal pengembalian. Buku yang hilang dikenai denda keterlambatan (apabila terlambat) ditambah denda kehilangan, stok tidak kembali, jumlah eksemplar berkurang 1, dan skor berkurang 25 tanpa perubahan skor karena ketepatan waktu. Buku yang tidak hilang mendapat +5 apabila tepat waktu atau −5 apabila terlambat, kemudian −15 tambahan apabila rusak. Skor akhir dibatasi pada rentang 0–150.

### FC-01 Login

Berkas sumber: `docs/diagram/xml/fc-01-login.xml`

![FC-01 Login](diagram/fc-01-login.png)

### FC-02 Peminjaman sampai pengembalian

Berkas sumber: `docs/diagram/xml/fc-02-peminjaman.xml`

![FC-02 Peminjaman sampai pengembalian](diagram/fc-02-peminjaman.png)

### FC-03 Hitung denda dan skor kredit

Berkas sumber: `docs/diagram/xml/fc-03-denda-skor.xml`

![FC-03 Hitung denda dan skor kredit](diagram/fc-03-denda-skor.png)
