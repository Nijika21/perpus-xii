# 01. Analisis Kebutuhan (Requirement Analysis)

## 1. Latar belakang dan permasalahan

Minat baca generasi Z cenderung menurun, sementara generasi ini terbiasa dengan layanan yang serba instan. Perpustakaan perlu menyesuaikan diri dengan kebutuhan sasarannya melalui aplikasi perpustakaan yang mengelola peminjaman buku, data peminjaman, dan log aktivitas, dengan akun untuk pembaca dan akun untuk pengelola (petugas perpustakaan).

Urusan yang sebelumnya harus dilakukan langsung di lokasi dapat dilakukan dari mana saja. Sebagai contoh, pembaca yang ingin meminjam buku fisik tetapi belum sempat datang dapat mengajukan pinjaman untuk tanggal tertentu, lalu mengambil buku pada tanggal yang telah dipilih. Di perpustakaan, petugas cukup mengonfirmasi peminjaman dengan satu langkah.

Aplikasi ini ditujukan untuk perpustakaan umum, bukan perpustakaan sekolah. Setiap orang dapat mendaftar sebagai member.

Keunggulan aplikasi terletak pada sistem **skor kredit** yang sederhana. Skor member dapat naik dan turun sesuai aktivitasnya, dan petugas dapat menggunakannya sebagai bahan pertimbangan saat memutuskan persetujuan peminjaman di tempat agar keputusan yang diambil lebih tepat.

Aplikasi juga mengantisipasi buku yang dipinjam tetapi tidak dikembalikan. Untuk itu tersedia pengingat jatuh tempo, dan member wajib mendaftarkan nomor HP agar petugas dapat menghubunginya.

## 2. Pengguna

| Pengguna | Tingkat literasi teknologi | Kebutuhan utama | Perangkat | Dampak terhadap desain |
|---|---|---|---|---|
| Member (sasaran utama: generasi muda/generasi Z, sesuai soal) | sedang hingga tinggi | mencari buku, mengajukan pinjaman, memperpanjang, melihat riwayat | dominan HP; sebagian kecil menggunakan laptop, termasuk pengguna yang kurang terbiasa dengan teknologi | **mobile first** (tetap dapat dibuka di laptop); tampilan modern dan sesuai perkembangan saat ini |
| Petugas | minimal sedang (sesuai tuntutan pekerjaan) | konfirmasi peminjaman dan pengembalian, pengelolaan data, laporan | komputer di meja layanan perpustakaan | antarmuka mudah digunakan dan tidak rumit |

## 3. Aturan bisnis

> Prinsip (ditetapkan 1 Nov 2026): **aturan dibuat longgar dan ramah**, karena tujuan aplikasi adalah meningkatkan minat baca, bukan memberi hukuman. Fitur yang tidak esensial dihilangkan agar proyek selesai tepat waktu.
>
> Bagian ini merangkum seluruh keputusan Product Owner per 1 Nov 2026 yang telah dicocokkan dengan hasil riset (sumber pada bagian 3.6).

### 3.1 Jam operasional

| Aturan | Nilai | Alasan |
|---|---|---|
| Senin–Sabtu | 09.00–15.00 | jam diseragamkan agar mudah diingat (Perpusnas juga buka Senin–Sabtu) |
| Minggu | tutup. Aplikasi tetap dapat diakses (melihat katalog, mengajukan pinjaman untuk hari Senin dan seterusnya), tetapi hari Minggu tidak dapat dipilih sebagai tanggal pengambilan | |
| Hari libur nasional | tidak diatur oleh sistem | menjaga kesederhanaan |
| Jatuh tempo pada hari tutup | otomatis digeser ke hari buka berikutnya | member tidak boleh terkena keterlambatan karena perpustakaan tutup |

### 3.2 Peminjaman

| Aturan | Nilai | Alasan |
|---|---|---|
| Cara meminjam | katalog → halaman buku → bilah bawah dengan 2 tombol: **"+ Daftar Pinjam"** (keranjang) dan **"Pinjam Sekarang"** → halaman konfirmasi → pilih tanggal pengambilan → **Ajukan** | pola yang sudah dikenal dari toko daring, sesuai dengan kebiasaan generasi Z |
| Keranjang (daftar pinjam) | belum mengurangi stok; isinya maksimal sebanyak kuota member | keranjang belum berarti pemesanan |
| Tanggal pengambilan | dipilih oleh member, hanya hari buka, maksimal 3 hari buka ke depan. Jam tidak dipilih; member dapat datang kapan saja selama jam buka | perpustakaan lain menahan buku pesanan selama 3–7 hari buka; pemilihan slot jam menambah kerumitan |
| Setelah diajukan | stok langsung berkurang dan member menerima **kode pengajuan singkat** (contoh `PJ-4821`) | |
| Di meja petugas | member menyebutkan username atau kode pengajuan; petugas membuka **Antrean Hari Ini**, mencari pengajuan, lalu memilih **Setujui** atau **Tolak** (wajib mengisi alasan singkat) | kode QR tidak digunakan karena membutuhkan kamera dan pustaka pemindai, sedangkan fungsinya sama |
| Ditolak | stok kembali, skor tidak berubah | |
| Dibatalkan oleh member | diperbolehkan selama buku belum diambil, stok kembali | |
| Tidak diambil hingga jam tutup pada tanggal pengambilan | batal otomatis, stok kembali, skor tidak berubah | bersifat ramah; perpustakaan lain juga hanya mengembalikan buku ke rak |
| Kuota (buku yang diajukan dan dipinjam secara bersamaan) | skor ≥ 50: maksimal 3 buku. Skor < 50: maksimal 1 buku | Perpusnas juga memulai dari 3 buku dengan kuota yang mengikuti level (sistem bintang) |
| Lama peminjaman | 7 hari, dihitung sejak buku diambil (dikonfirmasi petugas) | ketentuan yang paling umum (Perpusnas, Perpusda Kediri) |
| Perpanjangan | maksimal 2 kali, setiap kali member memilih 1–7 hari, melalui aplikasi tanpa persetujuan petugas, hanya apabila belum terlambat | Perpusnas juga menyediakan perpanjangan daring sebanyak 2 kali |
| Perhitungan perpanjangan | dimulai dari jatuh tempo sebelumnya, bukan dari tanggal pengajuan perpanjangan | member tidak dirugikan apabila memperpanjang lebih awal |
| Pengingat | mulai H-1 hingga hari jatuh tempo: pemberitahuan di aplikasi dengan pilihan mengembalikan atau memperpanjang | |
| Stok | berkurang saat diajukan, kembali saat ditolak, dibatalkan, atau dikembalikan. Petugas dapat mengubah jumlah eksemplar secara manual | sesuai kondisi nyata: ada buku baru dan ada buku yang ditarik |
| Pemesanan baca di tempat | tidak tersedia. Kegiatan baca di tempat tidak dicatat oleh sistem | menghindari alur ganda |

### 3.3 Pengembalian dan denda

| Aturan | Nilai | Alasan |
|---|---|---|
| Cara mengembalikan | member membawa buku ke meja petugas, petugas memeriksa kondisi buku lalu memprosesnya di aplikasi | |
| Denda keterlambatan | Rp500 per hari per buku, dihitung otomatis | nominal terendah dari hasil riset |
| Denda kerusakan | nominal diinput petugas sesuai tingkat kerusakan | tingkat kerusakan berbeda-beda |
| Denda kehilangan | nominal diinput petugas | harga buku berbeda-beda |
| Pembayaran denda | di tempat, petugas menandai "lunas" | |
| Keterlambatan hari ke-2 | petugas menghubungi member melalui telepon (SOP petugas, dibantu label merah) | |

### 3.4 Skor kredit

| Aturan | Nilai | Alasan |
|---|---|---|
| Awal / maksimal / minimal | 100 / 150 / 0 | |
| Dikembalikan tepat waktu | +5 per buku | |
| Terlambat | −5 per buku, satu kali saja (tidak per hari) | bersifat longgar |
| Rusak | −15 | |
| Hilang | −25 | denda uang (sebesar harga buku) sudah mencegah member mengaku kehilangan |
| Waktu perubahan | setelah petugas mengonfirmasi pengembalian | |
| Skor < 50 | kuota turun menjadi 1 buku dan muncul tanda peringatan di layar petugas. Tidak ada pemblokiran otomatis | sanksi yang umum di perpustakaan adalah larangan atau pembatasan peminjaman; aplikasi ini menerapkan versi yang lebih ringan |
| Ban | dilakukan manual oleh petugas dan dapat dicabut kembali | |

### 3.5 Akun

| Aturan | Nilai | Alasan |
|---|---|---|
| Jenis member | satu jenis dengan aturan yang sama. Nama yang ditampilkan adalah username (unik), tanpa nama panggilan | perpustakaan umum |
| Pendaftaran member | username, nomor HP, dan password. Tanpa email | email dihilangkan demi kesederhanaan |
| Verifikasi nomor HP | petugas memeriksa di tempat pada peminjaman pertama, lalu menandainya terverifikasi | layanan OTP SMS tidak gratis |
| Login | satu halaman untuk semua pengguna, diarahkan sesuai role. Tidak ada tombol "login sebagai petugas" | perlindungan berasal dari pemeriksaan role, bukan dari tautan tersembunyi |
| Akun petugas | petugas pertama dibuat melalui `database.sql`. Semua petugas memiliki hak yang setara; petugas menambahkan petugas lain melalui menu Kelola Petugas dengan password sementara. Petugas tidak dapat menonaktifkan akunnya sendiri. Akun petugas hanya dinonaktifkan, tidak dihapus | apabila petugas dapat mendaftar sendiri, siapa pun dapat menjadi petugas |
| Password sementara | wajib diganti pada login pertama (petugas baru atau member yang password-nya di-reset) | |
| Lupa password | member datang ke perpustakaan, petugas me-reset password menjadi password sementara | member pada akhirnya tetap datang ke petugas |
| Penghapusan member | diperbolehkan apabila member belum memiliki riwayat; apabila sudah, member di-ban | riwayat transaksi harus terjaga |
| Log peminjaman dan denda | disimpan permanen dan tidak dapat dihapus manual | diperlukan untuk riwayat dan laporan |
| Ditunda (apabila waktu mencukupi) | rating dan ulasan, kode QR | bukan fitur wajib |

### 3.6 Sumber riset
- Perpusnas: pinjam 7 hari, perpanjangan daring 2 kali, maksimal 3 buku untuk level awal, sistem bintang: [Deepublish](https://deepublishstore.com/blog/?p=41799), [GNFI](https://www.goodnewsfromindonesia.id/ragam/belajar/ternyata-ada-loh-layanan-perpusnas-yang-buka-24-jam)
- Jam layanan Perpusnas (Feb 2025): [RCTI+](https://www.rctiplus.com/news/detail/terkini/4680941/jadwal-layanan-perpusnas-tidak-jadi-berubah-minggu-tetap-buka); contoh Perpusda: [Rembang](https://jatengprov.go.id/?p=164183)
- Denda Rp500–1.000/hari/buku: [Perda Kab. Gunung Mas](https://jdih.gunungmaskab.go.id/Produk%20Hukum/PERATURAN%20DAERAH/2009/PERDA%203%20TAHUN%202009.pdf), [Perpus FT UGM](https://lib.ft.ugm.ac.id/peraturan/terkait-koleksi/peminjaman)
- Sanksi umum berupa denda dan larangan meminjam: [repository UPI](https://repository.upi.edu/30839)
- Buku pesanan ditahan 3–7 hari buka, setelah itu dikembalikan ke rak: [Palo Alto City Library](https://library.cityofpaloalto.org/library-policies/holds-on-materials), [Gwinnett County PL](https://ask.gwinnettpl.org/about_gcpl/faq/348676)

## 4. Kebutuhan fungsional

### 4.1 Umum (member dan petugas)

| ID | Kebutuhan |
|---|---|
| FR-01 | Sistem dapat menampilkan satu halaman login untuk semua pengguna, lalu mengarahkan ke halaman sesuai role (member/petugas). |
| FR-02 | Sistem dapat memproses logout. |
| FR-03 | Sistem dapat menampilkan dan mengubah data profil, serta mengganti password. |
| FR-04 | Sistem dapat mewajibkan pengguna mengganti password saat login dengan password sementara. |

### 4.2 Member

| ID | Kebutuhan |
|---|---|
| FR-05 | Sistem dapat mendaftarkan member baru dengan username (unik), nomor HP, dan password. |
| FR-06 | Sistem dapat menampilkan daftar buku beserta cover, stok tersedia, dan halaman detailnya, termasuk buku populer dan terbaru. |
| FR-07 | Sistem dapat mencari buku dan menyaringnya berdasarkan kategori. |
| FR-08 | Sistem dapat menyimpan buku ke daftar pinjam (keranjang) sesuai kuota member, tanpa mengurangi stok. |
| FR-09 | Sistem dapat memproses pengajuan pinjaman dari daftar pinjam atau tombol "Pinjam Sekarang": member memilih tanggal pengambilan (hari buka, maksimal 3 hari buka ke depan), stok berkurang, dan member menerima kode pengajuan. |
| FR-10 | Sistem dapat membatalkan pengajuan, baik oleh member maupun secara otomatis apabila buku tidak diambil hingga jam tutup pada tanggal pengambilan, lalu mengembalikan stok. |
| FR-11 | Sistem dapat memproses perpanjangan pinjaman (maksimal 2 kali, masing-masing 1–7 hari, dihitung dari jatuh tempo sebelumnya, hanya apabila belum terlambat). |
| FR-12 | Sistem dapat menampilkan pemberitahuan jatuh tempo (mulai H-1) dan pengingat untuk mengembalikan atau memperpanjang. |
| FR-13 | Sistem dapat menampilkan pengajuan dan buku yang sedang dipinjam member beserta kode pengajuan, tanggal jatuh tempo, dan denda yang belum lunas. |
| FR-14 | Sistem dapat menampilkan riwayat peminjaman dan denda milik member yang bersangkutan. |

### 4.3 Petugas

| ID | Kebutuhan |
|---|---|
| FR-15 | Sistem dapat menampilkan antrean pengajuan per tanggal pengambilan yang dapat dicari menggunakan username atau kode pengajuan. |
| FR-16 | Sistem dapat menyetujui pengajuan dalam satu langkah (dengan menampilkan skor kredit, tanda peringatan apabila skor di bawah 50, dan status verifikasi nomor HP) atau menolaknya dengan alasan. |
| FR-17 | Sistem dapat menandai nomor HP member sebagai terverifikasi. |
| FR-18 | Sistem dapat memproses pengembalian buku: menghitung denda keterlambatan secara otomatis, menerima input denda kerusakan/kehilangan, dan memperbarui skor kredit. |
| FR-19 | Sistem dapat mengelola data denda (melihat, mengubah, menandai lunas). |
| FR-20 | Sistem dapat mengelola data buku (menambah, melihat, mengubah, menghapus), termasuk cover dan jumlah eksemplar. |
| FR-21 | Sistem dapat mengelola data kategori (menambah, melihat, mengubah, menghapus). |
| FR-22 | Sistem dapat mengelola data anggota: melihat, mengubah, ban/cabut ban, menghapus (apabila belum memiliki riwayat), dan me-reset password menjadi password sementara. |
| FR-23 | Sistem dapat menampilkan daftar member dengan label status berwarna (hijau sedang meminjam, kuning H-1 hingga jatuh tempo, merah terlambat, label "diperpanjang"). |
| FR-24 | Sistem dapat menampilkan riwayat peminjaman seluruh member atau per member. |
| FR-25 | Sistem dapat mengelola akun petugas (menambah dengan password sementara, menonaktifkan; tidak dapat menonaktifkan akun sendiri). |
| FR-26 | Sistem dapat menampilkan dashboard statistik. |
| FR-27 | Sistem dapat menampilkan laporan yang dapat dicetak atau disimpan sebagai PDF melalui browser. |

### 4.4 Pemetaan terhadap tabel fitur pada PDF soal

Pada PDF soal (`reference/tugas-project-kelas-xii.pdf`), fitur "Peminjaman dan Pengembalian" dan "History" ditandai untuk anggota **dan** petugas. Pada narasinya, admin "mengelola data peminjaman dan pengembalian buku" serta "mengelola denda". Dengan demikian, pembagiannya adalah: anggota meminjam dan mengembalikan, sedangkan petugas memproses dan mencatat.

| Fitur pada PDF | Anggota | Petugas |
|---|---|---|
| Login dan Logout | FR-01, FR-02 | FR-01, FR-02 |
| CRUD Anggota | — | FR-22 |
| CRUD Buku | — | FR-20 |
| CRUD Kategori | — | FR-21 |
| CRUD Denda | — | FR-18, FR-19 |
| Peminjaman dan Pengembalian Buku | FR-08 s.d. FR-13 (keranjang, pengajuan, pembatalan, perpanjangan, pengingat, daftar pinjaman dan denda); buku fisik dibawa ke petugas | FR-15, FR-16, FR-18 (antrean, persetujuan/penolakan, proses pengembalian dan denda) |
| History Peminjaman dan Pengembalian | FR-14 | FR-24 |
| Laporan | — | FR-27 |

## 5. Kebutuhan non-fungsional

| ID | Kategori | Kebutuhan |
|---|---|---|
| NFR-01 | Keamanan | Password disimpan dalam bentuk hash (bcrypt), bukan teks asli. |
| NFR-02 | Keamanan | Login dibatasi 5 kali percobaan per menit. |
| NFR-03 | Keamanan | Seluruh query database menggunakan parameter binding (`?`) tanpa penggabungan string untuk mencegah SQL injection. |
| NFR-04 | Keamanan | Seluruh form dilindungi token CSRF. |
| NFR-05 | Keamanan | Halaman petugas hanya dapat diakses oleh akun dengan role petugas, dan member hanya dapat melihat data miliknya sendiri. |
| NFR-06 | Keamanan | Unggahan cover hanya menerima berkas gambar dengan ukuran maksimal 2 MB. |
| NFR-07 | UX | Tugas utama (mengajukan pinjaman, konfirmasi petugas) dapat diselesaikan dalam maksimal 3 klik. |
| NFR-08 | UX | Pesan kesalahan ditulis dalam bahasa yang mudah dipahami, bukan berupa kode galat. |
| NFR-09 | UX | Terdapat konfirmasi sebelum aksi yang tidak dapat dibatalkan (hapus, ban, tolak pengajuan). |
| NFR-10 | Kompatibilitas | Tampilan member bersifat mobile first, nyaman digunakan pada layar HP mulai lebar 360px, dan tetap rapi di laptop. |
| NFR-11 | Kompatibilitas | Tampilan petugas dioptimalkan untuk monitor. |
| NFR-12 | Kompatibilitas | Berjalan di Chrome, Edge, dan Firefox versi terbaru. |
| NFR-13 | Performa | Halaman katalog terbuka dalam waktu ≤ 3 detik. |
| NFR-14 | Ketersediaan | Aplikasi di-deploy secara daring dan dapat diakses 24 jam. |
| NFR-15 | Ketersediaan | Database di-backup secara manual minimal satu kali seminggu (ekspor SQL). |
| NFR-16 | Pemeliharaan | Kode menerapkan pemrograman berorientasi objek: controller menangani request, sedangkan logika bisnis dan query raw SQL ditempatkan pada kelas service. |
| NFR-17 | Integritas data | Perubahan stok dan status transaksi dijalankan dalam satu transaksi database sehingga stok tidak pernah bernilai negatif. |
| NFR-18 | Pemeliharaan | Program memiliki dokumentasi berupa komentar pada bagian penting dan berkas README. |

## 6. Spesifikasi stack

Versi diperiksa pada laptop pengembangan tanggal 1 Nov 2026 (`php -v`, `composer -V`, `mysql --version`, `httpd -v`, `git --version`, `node -v`, `code --version`).

| Komponen | Nama | Versi | Fungsi |
|---|---|---|---|
| Bahasa | PHP | 8.5.12 | bahasa sisi server (diperbarui 1 Nov 2026 dari 8.2.12 karena patch keamanan PHP 21 Okt 2026) |
| Framework | Laravel | 12.x (versi pasti dicatat dari `composer.json` saat aplikasi dibuat) | routing, Blade, validasi, session, CSRF |
| Query | Raw SQL (`DB::select/insert/update/delete` + binding `?`) | — | seluruh query ditulis manual tanpa Eloquent |
| Database | MariaDB | 10.4.32 | penyimpanan data |
| Server pengembangan | `php artisan serve` (PHP 8.5.12) | — | menjalankan aplikasi selama pengembangan |
| Paket lokal | XAMPP 8.2.12 (Apache 2.4.58) | — | hanya digunakan untuk MariaDB dan phpMyAdmin |
| Administrasi database | phpMyAdmin (XAMPP) | bawaan XAMPP 8.2.12 | impor `database.sql`, pemeriksaan data |
| Package manager PHP | Composer | 2.11.1 | instalasi Laravel dan pustaka |
| Runtime frontend | Node.js + npm | 24.18.1 / 11.11.1 (wajib diperbarui ke 26.13.0 LTS, memerlukan hak administrator) | build CSS (Vite + Tailwind bawaan Laravel 12) |
| CSS | Tailwind CSS | mengikuti Laravel 12 (dicatat saat aplikasi dibuat) | tampilan modern, mobile first |
| Version control | Git | 2.51.0 | riwayat kode |
| Editor | VS Code | 1.142.0 | penulisan kode |
| Dokumentasi | Obsidian (Markdown) | — | dokumen PRL dan catatan harian |
| Diagram | draw.io (web, app.diagrams.net) | — | use case, activity, sequence, flowchart, ERD |
| Desain UI | Figma (web) | — | wireframe, desain hi-fi, prototype |
| Domain | `ganiworks.my.id` (milik pribadi) | — | aplikasi direncanakan berada di `perpus.ganiworks.my.id` |
| Hosting | (ditentukan pada fase 6) | | |
| Browser target | Chrome, Edge, Firefox | versi terbaru | sesuai NFR-12 |
| Metode pengembangan | Scrum (1 orang, dengan Sprint 0) | — | rincian pada `02-metodologi.md` |

## 7. Batasan dan asumsi

### Batasan
- Waktu pengerjaan sekitar 3 minggu (29 Okt – 20 Nov 2026, batas pengumpulan 20 Nov 2026), dikerjakan secara individu dengan rata-rata 5 jam per hari pada hari sekolah dan lebih lama pada hari Jumat dan akhir pekan.
- Seluruh layanan yang digunakan harus gratis.

### Asumsi
- Setiap member memiliki HP dengan browser dan koneksi internet.
- Petugas memiliki komputer yang terhubung ke internet di meja layanan perpustakaan.
- Perpustakaan hanya memiliki 1 lokasi.
- Data buku awal diinput oleh petugas; untuk demo digunakan data contoh dari `database.sql`.
