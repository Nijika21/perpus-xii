# 04. Perancangan Basis Data

## 1. Gambaran umum

| Aspek | Nilai |
|---|---|
| DBMS | MariaDB 10.4.32 (kompatibel dengan MySQL) |
| Nama database | `perpus_xii` |
| Engine | InnoDB, karena mendukung foreign key dan transaksi (NFR-17) |
| Charset / collation | `utf8mb4` / `utf8mb4_unicode_ci` |
| Berkas skema dan data awal | `database/database.sql` |
| Akses data dari aplikasi | raw SQL dengan parameter binding `?` (NFR-03), tanpa Eloquent dan query builder |
| Sumber diagram | `diagram/xml/erd.xml` (ERD) dan `diagram/xml/skema-relasi.xml` (skema relasi) |

Basis data terdiri dari 7 tabel: `pengguna`, `kategori`, `buku`, `keranjang`, `pengajuan`, `peminjaman`, dan `denda`.

## 2. Entitas

| Entitas | Tabel | Deskripsi | Kebutuhan terkait |
|---|---|---|---|
| Pengguna | `pengguna` | akun member dan petugas. Keduanya disimpan dalam satu tabel dan dibedakan oleh kolom `role`, karena login menggunakan satu halaman untuk semua pengguna | FR-01 s.d. FR-05, FR-17, FR-22, FR-25 |
| Kategori | `kategori` | pengelompokan buku | FR-07, FR-21 |
| Buku | `buku` | data buku beserta jumlah eksemplar dan stok tersedia | FR-06, FR-20 |
| Keranjang | `keranjang` | daftar pinjam member sebelum diajukan. Merupakan tabel perantara relasi M:N antara pengguna dan buku | FR-08 |
| Pengajuan | `pengajuan` | satu kali pengajuan pinjaman beserta kode pengajuan dan tanggal pengambilan. Satu pengajuan dapat berisi beberapa buku | FR-09, FR-10, FR-15, FR-16 |
| Peminjaman | `peminjaman` | satu buku di dalam satu pengajuan, dari status diajukan hingga dikembalikan. Menyimpan jatuh tempo, perpanjangan, jadwal rencana kembali, kondisi saat kembali, dan perubahan skor | FR-11 s.d. FR-15, FR-18, FR-24 |
| Denda | `denda` | denda keterlambatan, kerusakan, atau kehilangan untuk satu peminjaman beserta status pelunasan atau penghapusannya | FR-18, FR-19 |

## 3. Entity Relationship Diagram (ERD)

ERD menggunakan notasi Chen: persegi panjang untuk entitas, elips untuk atribut, elips dengan teks bergaris bawah untuk atribut kunci (primary key), belah ketupat untuk relasi, dan label 1/N/M untuk kardinalitas. Foreign key tidak digambarkan sebagai atribut karena sudah diwakili oleh relasi.

![ERD Sistem Perpustakaan](diagram/erd.png)

### 3.1 Relasi dan kardinalitas

| Relasi | Entitas | Kardinalitas | Arti | Implementasi |
|---|---|---|---|---|
| mengelompokkan | Kategori – Buku | 1 : N | satu kategori memiliki banyak buku; satu buku masuk ke satu kategori | FK `buku.id_kategori` |
| menyimpan | Pengguna – Buku | M : N | satu member menyimpan banyak buku di keranjang; satu buku dapat berada di keranjang banyak member | tabel perantara `keranjang` dengan PK gabungan (`id_pengguna`, `id_buku`) |
| mengajukan | Pengguna (member) – Pengajuan | 1 : N | satu member membuat banyak pengajuan; satu pengajuan dimiliki satu member | FK `pengajuan.id_member` |
| memproses | Pengguna (petugas) – Pengajuan | 1 : N | satu petugas memproses banyak pengajuan; satu pengajuan diproses paling banyak oleh satu petugas | FK `pengajuan.id_petugas` (boleh kosong selama belum diproses) |
| berisi | Pengajuan – Peminjaman | 1 : N | satu pengajuan berisi satu atau lebih buku yang dipinjam | FK `peminjaman.id_pengajuan` |
| dipinjam | Buku – Peminjaman | 1 : N | satu buku dapat dipinjam berkali-kali; satu baris peminjaman mencatat satu buku | FK `peminjaman.id_buku` |
| dikenai | Peminjaman – Denda | 1 : N | satu peminjaman dapat dikenai lebih dari satu denda (contoh: telat dan rusak); satu denda milik satu peminjaman | FK `denda.id_peminjaman` |

Relasi Pengajuan–Peminjaman–Buku pada dasarnya adalah relasi M:N antara pengajuan dan buku. Tabel `peminjaman` berperan sebagai entitas asosiatif yang memecahnya menjadi dua relasi 1:N, dan sekaligus menyimpan data milik setiap buku yang dipinjam (jatuh tempo, perpanjangan, jadwal rencana kembali, kondisi).

## 4. Skema relasi

Skema relasi menunjukkan hasil transformasi ERD menjadi tabel beserta tipe data dan foreign key. Notasi garis menggunakan crow's foot: satu garis tegak berarti tepat satu, lingkaran dengan cabang berarti nol atau banyak, dan garis tegak dengan cabang berarti satu atau banyak.

![Skema relasi basis data](diagram/skema-relasi.png)

Keterangan: PK = primary key, FK = foreign key, UQ = unique.

## 5. Kamus data

Kolom `Null` bernilai "Ya" apabila kolom boleh kosong. Seluruh `id_*` bertipe `INT UNSIGNED` dengan `AUTO_INCREMENT` pada tabelnya masing-masing.

### 5.1 Tabel `pengguna`

| Kolom | Tipe data | Panjang / nilai | Null | Key | Default | Keterangan |
|---|---|---|---|---|---|---|
| id_pengguna | INT UNSIGNED | 10 | Tidak | PK | auto increment | identitas pengguna |
| username | VARCHAR | 30 | Tidak | UQ | | nama yang ditampilkan, unik |
| no_hp | VARCHAR | 15 | Tidak | | | disimpan sebagai teks karena dapat diawali angka 0 |
| email | VARCHAR | 100 | Ya | UQ | NULL | opsional, unik apabila diisi; digunakan untuk reset password mandiri via email (Resend) |
| password | VARCHAR | 255 | Tidak | | | hash bcrypt (NFR-01), bukan teks asli |
| role | ENUM | 'member', 'petugas' | Tidak | | 'member' | menentukan halaman setelah login |
| skor | TINYINT UNSIGNED | 0–150 | Tidak | | 100 | skor kredit; hanya digunakan untuk member |
| hp_terverifikasi | TINYINT | 1 (0/1) | Tidak | | 0 | 1 apabila nomor HP sudah diperiksa petugas; direset ke 0 apabila member mengubah nomor HP |
| wajib_ganti_password | TINYINT | 1 (0/1) | Tidak | | 0 | 1 apabila pengguna sedang memakai password sementara |
| token_reset | VARCHAR | 64 | Ya | | NULL | hash SHA-256 dari token reset password via email |
| reset_kedaluwarsa | DATETIME | | Ya | | NULL | batas waktu berlakunya token reset password (30 menit) |
| status | ENUM | 'aktif', 'diban', 'nonaktif' | Tidak | | 'aktif' | 'diban' untuk member, 'nonaktif' untuk petugas |
| dibuat_pada | DATETIME | | Tidak | | waktu sekarang | waktu pendaftaran |
| diubah_pada | DATETIME | | Ya | | NULL | diperbarui otomatis saat data berubah |

### 5.2 Tabel `kategori`

| Kolom | Tipe data | Panjang / nilai | Null | Key | Default | Keterangan |
|---|---|---|---|---|---|---|
| id_kategori | INT UNSIGNED | 10 | Tidak | PK | auto increment | identitas kategori |
| nama_kategori | VARCHAR | 50 | Tidak | UQ | | nama kategori, tidak boleh ganda |

### 5.3 Tabel `buku`

| Kolom | Tipe data | Panjang / nilai | Null | Key | Default | Keterangan |
|---|---|---|---|---|---|---|
| id_buku | INT UNSIGNED | 10 | Tidak | PK | auto increment | identitas buku |
| id_kategori | INT UNSIGNED | 10 | Tidak | FK → kategori | | kategori buku |
| judul | VARCHAR | 150 | Tidak | index | | judul buku, diindeks untuk pencarian |
| penulis | VARCHAR | 100 | Tidak | | | nama penulis |
| penerbit | VARCHAR | 100 | Ya | | NULL | nama penerbit |
| tahun_terbit | YEAR | 4 digit | Ya | | NULL | tahun terbit |
| sinopsis | TEXT | hingga 65.535 karakter | Ya | | NULL | ringkasan isi buku |
| cover | VARCHAR | 255 | Ya | | NULL | path berkas gambar cover (maksimal 2 MB, NFR-06) |
| jumlah_eksemplar | SMALLINT UNSIGNED | 0–65.535 | Tidak | | 1 | jumlah buku fisik yang dimiliki |
| stok_tersedia | SMALLINT UNSIGNED | 0–65.535 | Tidak | | 1 | eksemplar yang dapat diajukan; tidak boleh melebihi jumlah eksemplar |
| diarsipkan | TINYINT | 1 (0/1) | Tidak | | 0 | 1 apabila buku disembunyikan dari katalog |
| dibuat_pada | DATETIME | | Tidak | | waktu sekarang | dipakai untuk daftar buku terbaru |
| diubah_pada | DATETIME | | Ya | | NULL | diperbarui otomatis saat data berubah |

### 5.4 Tabel `keranjang`

| Kolom | Tipe data | Panjang / nilai | Null | Key | Default | Keterangan |
|---|---|---|---|---|---|---|
| id_pengguna | INT UNSIGNED | 10 | Tidak | PK, FK → pengguna | | pemilik keranjang |
| id_buku | INT UNSIGNED | 10 | Tidak | PK, FK → buku | | buku di dalam keranjang |
| ditambahkan_pada | DATETIME | | Tidak | | waktu sekarang | urutan tampilan keranjang |

Primary key gabungan mencegah buku yang sama masuk ke keranjang yang sama dua kali.

### 5.5 Tabel `pengajuan`

| Kolom | Tipe data | Panjang / nilai | Null | Key | Default | Keterangan |
|---|---|---|---|---|---|---|
| id_pengajuan | INT UNSIGNED | 10 | Tidak | PK | auto increment | identitas pengajuan |
| kode_pengajuan | VARCHAR | 10 | Tidak | UQ | | kode singkat format `PJ-NNNN` yang disebutkan member di meja petugas |
| id_member | INT UNSIGNED | 10 | Tidak | FK → pengguna | | member yang mengajukan |
| tanggal_ambil | DATE | | Tidak | index | | tanggal pengambilan pilihan member |
| status | ENUM | 'diajukan', 'disetujui', 'ditolak', 'dibatalkan', 'kedaluwarsa' | Tidak | index | 'diajukan' | lihat bagian 6 |
| alasan_tolak | VARCHAR | 255 | Ya | | NULL | wajib diisi apabila ditolak |
| id_petugas | INT UNSIGNED | 10 | Ya | FK → pengguna | NULL | petugas yang menyetujui atau menolak |
| diajukan_pada | DATETIME | | Tidak | | waktu sekarang | waktu klik "Ajukan" |
| diproses_pada | DATETIME | | Ya | | NULL | waktu disetujui, ditolak, dibatalkan, atau kedaluwarsa |

### 5.6 Tabel `peminjaman`

| Kolom | Tipe data | Panjang / nilai | Null | Key | Default | Keterangan |
|---|---|---|---|---|---|---|
| id_peminjaman | INT UNSIGNED | 10 | Tidak | PK | auto increment | identitas peminjaman |
| id_buku | INT UNSIGNED | 10 | Tidak | FK → buku | | buku yang dipinjam |
| id_pengajuan | INT UNSIGNED | 10 | Tidak | FK → pengajuan | | pengajuan asal |
| status | ENUM | 'diajukan', 'dipinjam', 'dikembalikan', 'batal' | Tidak | index | 'diajukan' | lihat bagian 6 |
| tanggal_pinjam | DATE | | Ya | | NULL | tanggal buku diambil (pengajuan disetujui) |
| jatuh_tempo | DATE | | Ya | index | NULL | tanggal pinjam + 7 hari, bertambah saat diperpanjang, digeser apabila jatuh pada hari Minggu |
| jumlah_perpanjangan | TINYINT UNSIGNED | 0–2 | Tidak | | 0 | jumlah perpanjangan yang sudah dilakukan |
| rencana_kembali | DATE | | Ya | index | NULL | tanggal rencana pengembalian yang diajukan member melalui aplikasi agar tampil di Antrean Hari Ini petugas; otomatis dikosongkan (`NULL`) apabila melewati jam tutup tanpa diserahkan |
| tanggal_kembali | DATE | | Ya | | NULL | tanggal pengembalian dikonfirmasi petugas |
| kondisi | ENUM | 'baik', 'rusak', 'hilang' | Ya | | NULL | kondisi buku saat dikembalikan |
| perubahan_skor | TINYINT | −25 s.d. +5 | Ya | | NULL | perubahan skor kredit akibat pengembalian ini; menjadi riwayat skor member |

Kombinasi (`id_pengajuan`, `id_buku`) bersifat unik sehingga satu buku hanya tercatat satu kali dalam satu pengajuan.

### 5.7 Tabel `denda`

| Kolom | Tipe data | Panjang / nilai | Null | Key | Default | Keterangan |
|---|---|---|---|---|---|---|
| id_denda | INT UNSIGNED | 10 | Tidak | PK | auto increment | identitas denda |
| id_peminjaman | INT UNSIGNED | 10 | Tidak | FK → peminjaman | | peminjaman yang dikenai denda |
| jenis | ENUM | 'telat', 'rusak', 'hilang' | Tidak | | | jenis denda |
| nominal | INT UNSIGNED | lebih dari 0 | Tidak | | | dalam rupiah; telat dihitung otomatis Rp500 per hari buka, rusak dan hilang diinput petugas |
| status | ENUM | 'belum_lunas', 'lunas', 'dihapuskan' | Tidak | | 'belum_lunas' | status pembayaran atau penghapusan denda |
| alasan_hapus | VARCHAR | 255 | Ya | | NULL | wajib diisi apabila status denda diubah menjadi `dihapuskan` |
| dibuat_pada | DATETIME | | Tidak | | waktu sekarang | waktu denda dicatat |
| dibayar_pada | DATETIME | | Ya | | NULL | waktu petugas menandai lunas |

Kombinasi (`id_peminjaman`, `jenis`) bersifat unik sehingga satu peminjaman tidak dapat dikenai dua denda dengan jenis yang sama.

## 6. Siklus status

| Kejadian | `pengajuan.status` | `peminjaman.status` | `rencana_kembali` | Stok | Skor |
|---|---|---|---|---|---|
| Member menekan "Ajukan" | diajukan | diajukan | NULL | berkurang 1 per buku | tetap |
| Petugas menyetujui | disetujui | dipinjam (tanggal pinjam dan jatuh tempo terisi) | NULL | tetap | tetap |
| Petugas menolak | ditolak | batal | NULL | kembali | tetap |
| Member membatalkan (atau member di-ban saat pengajuan masih `diajukan`) | dibatalkan | batal | NULL | kembali | tetap |
| Tidak diambil hingga jam tutup pada tanggal pengambilan | kedaluwarsa | batal | NULL | kembali | tetap |
| Member memperpanjang | tetap | tetap (jumlah perpanjangan bertambah, jatuh tempo bergeser) | tetap | tetap | tetap |
| Member menjadwalkan pengembalian dari aplikasi | tetap | tetap (`dipinjam`) | tanggal pilihan (hari buka ≤ 3 hari) | tetap | tetap |
| Jadwal pengembalian tidak ditepati hingga jam tutup | tetap | tetap (`dipinjam`, denda tetap berjalan) | kembali menjadi NULL | tetap | tetap |
| Petugas memproses pengembalian, kondisi baik atau rusak | tetap | dikembalikan | NULL | kembali | berubah sesuai aturan skor |
| Petugas memproses pengembalian, kondisi hilang | tetap | dikembalikan | NULL | tidak kembali; jumlah eksemplar berkurang 1 | −25 |

## 7. Aturan integritas data

| Aturan | Penerapan pada basis data | Tujuan |
|---|---|---|
| Primary key | setiap tabel memiliki PK; `keranjang` memakai PK gabungan | setiap baris dapat dikenali secara unik |
| Data unik | `username`, `email` (saat tidak NULL), `nama_kategori`, `kode_pengajuan`, (`id_pengajuan`, `id_buku`), (`id_peminjaman`, `jenis`) | mencegah data ganda |
| Stok tidak negatif dan tidak melebihi eksemplar | tipe `UNSIGNED` dan `CHECK (stok_tersedia <= jumlah_eksemplar)` | NFR-17 |
| Rentang skor 0–150 | tipe `TINYINT UNSIGNED` dan `CHECK (skor <= 150)` | aturan skor kredit |
| Perpanjangan maksimal 2 kali | `CHECK (jumlah_perpanjangan <= 2)` | FR-11 |
| Nominal denda positif | `CHECK (nominal > 0)` | mencegah denda nol |
| Riwayat tidak dapat dihapus secara fisik | FK `ON DELETE RESTRICT` pada `pengajuan`, `peminjaman`, dan `denda`; penghapusan denda memakai status `dihapuskan` beserta `alasan_hapus` | log peminjaman dan denda bersifat permanen |
| Member dengan riwayat tidak dapat dihapus | FK `pengajuan.id_member` dengan `ON DELETE RESTRICT`; member tersebut di-ban | sesuai aturan akun |
| Kategori yang masih dipakai tidak dapat dihapus | FK `buku.id_kategori` dengan `ON DELETE RESTRICT` | UC-15 alur alternatif 2b |
| Buku yang memiliki riwayat tidak dihapus | FK `peminjaman.id_buku` dengan `ON DELETE RESTRICT`; buku diarsipkan (`diarsipkan = 1`) sehingga tidak tampil di katalog | riwayat tetap utuh |
| Keranjang ikut terhapus | FK `keranjang` dengan `ON DELETE CASCADE` | keranjang bukan riwayat |
| Perubahan stok bersamaan | perubahan stok dan status dijalankan di dalam transaksi (`START TRANSACTION`, `SELECT ... FOR UPDATE`, `COMMIT`) | dua member yang mengajukan buku terakhir pada saat bersamaan tidak membuat stok negatif (NFR-17) |

Data yang dapat dihitung tidak disimpan sebagai kolom terpisah, yaitu label warna status member, pengingat jatuh tempo, jumlah buku aktif (kuota), buku populer, dan statistik dashboard. Data tersebut dihitung dengan query saat halaman dibuka sehingga selalu sesuai dengan data peminjaman.

Kolom `skor` dan `stok_tersedia` merupakan pengecualian. Kedua nilai tersebut dibaca pada setiap pengajuan sehingga disimpan langsung agar query lebih sederhana. Kebenarannya dapat diperiksa ulang: `skor` sama dengan 100 ditambah jumlah `perubahan_skor` milik member, sedangkan `stok_tersedia` sama dengan `jumlah_eksemplar` dikurangi jumlah peminjaman berstatus diajukan atau dipinjam.

## 8. Normalisasi

| Bentuk normal | Syarat | Pemenuhan |
|---|---|---|
| 1NF | setiap kolom berisi satu nilai (atomik) dan tidak ada kelompok berulang | buku dalam satu pengajuan disimpan sebagai baris-baris terpisah di `peminjaman`, bukan sebagai daftar dalam satu kolom |
| 2NF | memenuhi 1NF dan setiap kolom bukan kunci bergantung penuh pada seluruh primary key | satu-satunya PK gabungan ada di `keranjang`, dan kolom `ditambahkan_pada` bergantung pada pasangan pengguna dan buku |
| 3NF | memenuhi 2NF dan tidak ada ketergantungan transitif | nama kategori disimpan di `kategori`, bukan di `buku`; data member disimpan di `pengguna`, bukan di `pengajuan` |

## 9. Data awal

Berkas `database/database.sql` membuat database, seluruh tabel, dan data awal berikut.

| Data | Isi | Keterangan |
|---|---|---|
| Akun petugas awal | username `admin` | wajib mengganti password pada login pertama (`wajib_ganti_password = 1`) |
| Akun member contoh | `rina`, `budi`, `sari`, `dimas` | `rina` dan `budi` memiliki email contoh untuk pengujian reset password via Resend, sedangkan `sari` dan `dimas` tanpa email |
| Kategori | Novel, Sastra Indonesia, Pengembangan Diri, Teknologi | kategori Teknologi sengaja dibiarkan kosong untuk demo penghapusan kategori |
| Buku | 10 judul | stok tersedia sudah disesuaikan dengan peminjaman yang masih aktif |
| Riwayat | 9 pengajuan, 11 peminjaman, 4 denda | transaksi aktif menggunakan tanggal relatif terhadap `CURDATE()` agar pada hari demonstrasi selalu terdapat antrean pengambilan hari ini (`PJ-7415`), antrean rencana pengembalian hari ini, pinjaman H-1 jatuh tempo (label kuning), dan pinjaman terlambat (label merah). Member `sari` memiliki skor 45 untuk demo tanda peringatan skor di bawah 50 |

Password akun contoh dicatat pada komentar di bagian atas data awal dalam `database/database.sql`.

Cara memasang database:

```bash
mysql -u root < database/database.sql
```

Alternatif lain adalah mengimpor berkas yang sama melalui menu Import di phpMyAdmin.
