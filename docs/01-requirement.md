# 01. Analisis Kebutuhan (Requirement Analysis)

## 1. Latar belakang dan permasalahan

Minat baca generasi Z cenderung menurun, sementara generasi ini terbiasa dengan layanan yang serba instan. Perpustakaan perlu menyesuaikan diri dengan kebutuhan sasarannya melalui aplikasi perpustakaan yang mengelola peminjaman buku, data peminjaman, dan log aktivitas, dengan akun untuk pembaca dan akun untuk pengelola (petugas perpustakaan).

Urusan yang sebelumnya harus dilakukan langsung di lokasi dapat dilakukan dari mana saja. Sebagai contoh, pembaca yang ingin meminjam buku fisik tetapi belum sempat datang dapat mengajukan pinjaman untuk tanggal tertentu, lalu mengambil buku pada tanggal yang telah dipilih. Hal serupa berlaku untuk pengembalian: pembaca dapat menjadwalkan tanggal pengembalian dari aplikasi agar langsung masuk ke antrean petugas. Di perpustakaan, petugas cukup mengonfirmasi transaksi dengan cepat.

Aplikasi ini ditujukan untuk perpustakaan umum, bukan perpustakaan sekolah. Setiap orang dapat mendaftar sebagai member, dan katalog buku dapat dijelajahi tanpa perlu login terlebih dahulu.

Keunggulan aplikasi terletak pada sistem **skor kredit** yang sederhana. Skor member dapat naik dan turun sesuai aktivitasnya, ditampilkan secara transparan kepada member maupun petugas, dan digunakan petugas sebagai bahan pertimbangan saat memutuskan persetujuan peminjaman di tempat agar keputusan yang diambil lebih tepat.

Aplikasi juga mengantisipasi buku yang dipinjam tetapi tidak dikembalikan. Untuk itu tersedia pengingat jatuh tempo, dan member wajib mendaftarkan nomor HP agar petugas dapat menghubunginya.

## 2. Pengguna

| Pengguna | Tingkat literasi teknologi | Kebutuhan utama | Perangkat | Dampak terhadap desain |
|---|---|---|---|---|
| Pengunjung & Member (sasaran utama: generasi muda/generasi Z, sesuai soal) | sedang hingga tinggi | menjelajahi katalog, mencari buku, mengajukan pinjaman dan pengembalian, memperpanjang, melihat riwayat | dominan HP; sebagian kecil menggunakan laptop, termasuk pengguna yang kurang terbiasa dengan teknologi | **mobile first** (tetap dapat dibuka di laptop); katalog dapat diakses tanpa login; tampilan modern dan sesuai perkembangan saat ini |
| Petugas | minimal sedang (sesuai tuntutan pekerjaan) | konfirmasi peminjaman dan pengembalian dari antrean, pengelolaan data, laporan | komputer di meja layanan perpustakaan | antarmuka mudah digunakan, dilengkapi pencarian dan paginasi, serta tidak rumit |

## 3. Aturan bisnis

> Prinsip: **pengalaman pengguna (UX) menjadi prioritas utama, serta aturan dibuat longgar dan ramah**, karena tujuan aplikasi adalah meningkatkan minat baca, bukan memberi hukuman.
>
> Bagian ini merangkum seluruh keputusan Product Owner yang telah dicocokkan dengan hasil riset (sumber pada bagian 3.6).

### 3.1 Jam operasional

| Aturan | Nilai | Alasan |
|---|---|---|
| Senin–Sabtu | 09.00–15.00 WIB | jam diseragamkan agar mudah diingat (Perpusnas juga buka Senin–Sabtu) |
| Minggu | tutup. Aplikasi tetap dapat diakses (melihat katalog, mengajukan pinjaman atau jadwal pengembalian untuk hari Senin dan seterusnya), tetapi hari Minggu tidak dapat dipilih sebagai tanggal pengambilan maupun pengembalian | |
| Hari libur nasional | tidak diatur oleh sistem | menjaga kesederhanaan |
| Jatuh tempo pada hari tutup | otomatis digeser ke hari buka berikutnya | member tidak boleh terkena keterlambatan karena perpustakaan tutup |
| Informasi layanan | halaman **Aturan & Jam Buka** dapat diakses publik dari bilah navigasi dan halaman login | memudahkan pengguna baru memahami aturan peminjaman dan lupa password |

### 3.2 Peminjaman

| Aturan | Nilai | Alasan |
|---|---|---|
| Akses katalog | katalog dan halaman detail buku dapat dibuka **tanpa login**; sistem baru meminta login saat pengguna menekan **"+ Daftar Pinjam"** atau **"Pinjam Sekarang"** | mengutamakan kemudahan pengguna (UX) dan menarik minat baca pengunjung |
| Cara meminjam | katalog → halaman buku → bilah bawah dengan 2 tombol: **"+ Daftar Pinjam"** (keranjang) dan **"Pinjam Sekarang"** → halaman konfirmasi → pilih tanggal pengambilan → **Ajukan** | pola yang sudah dikenal dari toko daring, sesuai dengan kebiasaan generasi Z |
| Keranjang (daftar pinjam) | belum mengurangi stok; isinya maksimal sebesar sisa kuota member: `kuota − (buku yang sedang diajukan + buku yang sedang dipinjam)` | keranjang belum berarti pemesanan |
| Syarat mengajukan | akun aktif (tidak di-ban), sisa kuota mencukupi, dan **tidak memiliki denda yang belum lunas** | memastikan tunggakan diselesaikan sebelum membuat pinjaman baru |
| Tanggal pengambilan | dipilih oleh member, hanya hari buka, maksimal 3 hari buka ke depan. Jam tidak dipilih; member dapat datang kapan saja selama jam buka | perpustakaan lain menahan buku pesanan selama 3–7 hari buka; pemilihan slot jam menambah kerumitan |
| Setelah diajukan | stok langsung berkurang dan member menerima **kode pengajuan singkat** (contoh `PJ-4821`) | |
| Di meja petugas | member menyebutkan username atau kode pengajuan; petugas membuka **Antrean Hari Ini**, mencari pengajuan, lalu memilih **Setujui** atau **Tolak** (wajib mengisi alasan singkat). Pengajuan diproses secara keseluruhan (apabila hanya ingin mengambil sebagian buku, pengajuan ditolak lalu member mengajukan ulang) | kode QR tidak digunakan karena membutuhkan kamera dan pustaka pemindai, sedangkan fungsinya sama |
| Ditolak | stok kembali, skor tidak berubah | |
| Dibatalkan oleh member | diperbolehkan selama buku belum diambil, stok kembali | |
| Tidak diambil hingga jam tutup pada tanggal pengambilan | batal otomatis menjadi `kedaluwarsa` (diperiksa secara otomatis saat halaman dibuka), stok kembali, skor tidak berubah | bersifat ramah; perpustakaan lain juga hanya mengembalikan buku ke rak |
| Kuota (buku yang diajukan dan dipinjam secara bersamaan) | skor ≥ 50: maksimal 3 buku. Skor < 50: maksimal 1 buku | Perpusnas juga memulai dari 3 buku dengan kuota yang mengikuti level (sistem bintang) |
| Lama peminjaman | 7 hari, dihitung sejak buku diambil (dikonfirmasi petugas) | ketentuan yang paling umum (Perpusnas, Perpusda Kediri) |
| Perpanjangan | maksimal 2 kali, setiap kali member memilih 1–7 hari, melalui aplikasi tanpa persetujuan petugas, hanya apabila belum terlambat | Perpusnas juga menyediakan perpanjangan daring sebanyak 2 kali |
| Perhitungan perpanjangan | dimulai dari jatuh tempo sebelumnya, bukan dari tanggal pengajuan perpanjangan | member tidak dirugikan apabila memperpanjang lebih awal |
| Pengingat | mulai H-1 hingga hari jatuh tempo: pemberitahuan di aplikasi dengan pilihan menjadwalkan pengembalian atau memperpanjang | |
| Stok | berkurang saat diajukan, kembali saat ditolak, dibatalkan, kedaluwarsa, atau dikembalikan (kondisi baik/rusak). Petugas dapat mengubah jumlah eksemplar secara manual selama tidak lebih kecil dari jumlah buku yang sedang diajukan dan dipinjam | sesuai kondisi nyata: ada buku baru dan ada buku yang ditarik |
| Pemesanan baca di tempat | tidak tersedia. Kegiatan baca di tempat tidak dicatat oleh sistem | menghindari alur ganda |

### 3.3 Pengembalian dan denda

| Aturan | Nilai | Alasan |
|---|---|---|
| Cara mengembalikan | member dapat menekan **Kembalikan** di aplikasi pada buku yang sedang dipinjam dan memilih tanggal rencana pengembalian (hari buka, maksimal 3 hari buka ke depan) agar masuk ke **Antrean Hari Ini** petugas, lalu membawa buku fisik ke meja petugas untuk diperiksa dan dikonfirmasi. Member yang datang langsung membawa buku tanpa menjadwalkan lewat aplikasi tetap dilayani petugas | alur pengembalian selaras dengan peminjaman dan mempercepat layanan di meja petugas |
| Jadwal pengembalian tidak ditepati | apabila hingga jam tutup (15.00 WIB) pada tanggal rencana kembali buku belum diserahkan kepada petugas, status rencana kembali otomatis dihapus dari antrean (`rencana_kembali` dikosongkan), status pinjaman tetap `dipinjam`, dan perhitungan denda keterlambatan tetap berjalan hingga buku dikonfirmasi kembali oleh petugas | mencegah penghindaran denda melalui penjadwalan pengembalian yang tidak ditepati |
| Denda keterlambatan | Rp500 per **hari buka** per buku (hari Minggu tidak dihitung), dihitung otomatis saat petugas mengonfirmasi pengembalian | member tidak dikenai denda pada hari perpustakaan tutup |
| Denda kerusakan | nominal diinput petugas sesuai tingkat kerusakan | tingkat kerusakan berbeda-beda |
| Denda kehilangan | nominal diinput petugas, stok tidak kembali, dan jumlah eksemplar berkurang 1 secara otomatis | harga buku berbeda-beda |
| Pembayaran dan penghapusan denda | dibayar di tempat dan ditandai `lunas` oleh petugas. Apabila terdapat kesalahan input atau dispensasi, petugas dapat menghapuskan denda (status `dihapuskan` dengan alasan wajib diisi) sehingga data riwayat tetap tersimpan dan tidak dihitung sebagai tunggakan maupun pemasukan laporan | memenuhi kebutuhan CRUD Denda sekaligus menjaga keutuhan log transaksi |
| Keterlambatan hari ke-2 | petugas menghubungi member melalui telepon/WhatsApp (SOP petugas, dibantu label merah) | |

### 3.4 Skor kredit

| Aturan | Nilai | Alasan |
|---|---|---|
| Awal / maksimal / minimal | 100 / 150 / 0. Member dapat melihat skor kredit dan kuota peminjamannya sendiri di beranda dan halaman profil | transparansi kuota dan gamifikasi minat baca |
| Dikembalikan tepat waktu | +5 per buku | |
| Terlambat | −5 per buku, satu kali saja (tidak per hari) | bersifat longgar |
| Rusak | −15 (ditambahkan setelah perhitungan +5 tepat waktu atau −5 terlambat) | |
| Hilang | −25 (tanpa perubahan +5/−5 ketepatan waktu) | denda uang (sebesar harga buku) sudah mencegah member mengaku kehilangan |
| Waktu perubahan | setelah petugas mengonfirmasi pengembalian | |
| Skor < 50 | kuota turun menjadi 1 buku dan muncul tanda peringatan di layar petugas. Tidak ada pemblokiran otomatis | sanksi yang umum di perpustakaan adalah larangan atau pembatasan peminjaman; aplikasi ini menerapkan versi yang lebih ringan |
| Ban | dilakukan manual oleh petugas dan dapat dicabut kembali. Saat member di-ban, seluruh pengajuan yang masih berstatus `diajukan` otomatis dibatalkan dan stok kembali, sedangkan buku yang sedang `dipinjam` tetap wajib dikembalikan dan tetap dapat diproses petugas | mencegah stok tertahan pada akun yang diblokir |

### 3.5 Akun

| Aturan | Nilai | Alasan |
|---|---|---|
| Jenis member | satu jenis dengan aturan yang sama. Nama yang ditampilkan adalah username (unik), tanpa nama panggilan | perpustakaan umum |
| Pendaftaran member | dapat dilakukan mandiri oleh calon member (username, nomor HP, email opsional, password, dan konfirmasi password) atau ditambahkan langsung oleh petugas melalui menu Kelola Anggota (dengan password sementara dan nomor HP langsung terverifikasi) | memenuhi fungsi Create pada CRUD Anggota dan membantu pengunjung yang mendaftar di lokasi |
| Verifikasi nomor HP | petugas memeriksa di tempat pada peminjaman pertama, lalu menandainya terverifikasi. Apabila member mengubah nomor HP pada halaman profil, status verifikasi direset menjadi belum terverifikasi dan diperiksa ulang oleh petugas di resepsionis saat peminjaman berikutnya | memastikan nomor HP yang berubah tetap valid tanpa biaya OTP SMS |
| Login | satu halaman untuk semua pengguna, diarahkan sesuai role. Dilengkapi tautan **"Lupa password?"** dan **"Aturan & Jam Buka"**. Tidak ada tombol khusus "login sebagai petugas" | perlindungan berasal dari pemeriksaan role, bukan dari tautan tersembunyi |
| Akun petugas | petugas pertama dibuat melalui `database.sql`. Semua petugas memiliki hak yang setara; petugas dapat menambahkan petugas baru dengan password sementara, me-reset password petugas lain menjadi password sementara, serta menonaktifkan atau mengaktifkan kembali akun petugas lain. Petugas tidak dapat menonaktifkan akunnya sendiri. Akun petugas tidak dihapus | menjaga keamanan akses pengelola |
| Password sementara | wajib diganti pada login pertama (petugas baru, member yang didaftarkan petugas, atau akun yang password-nya di-reset petugas) | |
| Lupa password | pengguna yang mendaftarkan email dapat me-reset password secara mandiri melalui tautan email (menggunakan layanan Resend). Pengguna yang tidak mendaftarkan email datang ke perpustakaan agar petugas me-reset password menjadi password sementara | memberikan kemudahan reset mandiri tanpa mewajibkan email saat pendaftaran |
| Penghapusan member | diperbolehkan apabila member belum memiliki riwayat transaksi; apabila sudah memiliki riwayat, member di-ban | riwayat transaksi harus terjaga |
| Penghapusan buku | buku yang belum pernah dipinjam dapat dihapus; buku yang sudah memiliki riwayat peminjaman diarsipkan (`diarsipkan = 1`) sehingga disembunyikan dari katalog sementara riwayatnya tetap utuh | menjaga integritas referensial riwayat peminjaman |
| Log peminjaman dan denda | disimpan permanen dan tidak dihapus secara fisik dari basis data | diperlukan untuk riwayat dan laporan |
| Ditunda (apabila waktu mencukupi) | rating dan ulasan, kode QR | bukan fitur wajib |

### 3.6 Sumber riset
- Perpusnas: pinjam 7 hari, perpanjangan daring 2 kali, maksimal 3 buku untuk level awal, sistem bintang: [Deepublish](https://deepublishstore.com/blog/?p=41799), [GNFI](https://www.goodnewsfromindonesia.id/ragam/belajar/ternyata-ada-loh-layanan-perpusnas-yang-buka-24-jam)
- Jam layanan Perpusnas (Feb 2025): [RCTI+](https://www.rctiplus.com/news/detail/terkini/4680941/jadwal-layanan-perpusnas-tidak-jadi-berubah-minggu-tetap-buka); contoh Perpusda: [Rembang](https://jatengprov.go.id/?p=164183)
- Denda Rp500–1.000/hari/buku: [Perda Kab. Gunung Mas](https://jdih.gunungmaskab.go.id/Produk%20Hukum/PERATURAN%20DAERAH/2009/PERDA%203%20TAHUN%202009.pdf), [Perpus FT UGM](https://lib.ft.ugm.ac.id/peraturan/terkait-koleksi/peminjaman)
- Sanksi umum berupa denda dan larangan meminjam: [repository UPI](https://repository.upi.edu/30839)
- Buku pesanan ditahan 3–7 hari buka, setelah itu dikembalikan ke rak: [Palo Alto City Library](https://library.cityofpaloalto.org/library-policies/holds-on-materials), [Gwinnett County PL](https://ask.gwinnettpl.org/about_gcpl/faq/348676)

## 4. Kebutuhan fungsional

### 4.1 Umum (pengunjung, member, dan petugas)

| ID | Kebutuhan |
|---|---|
| FR-01 | Sistem dapat menampilkan satu halaman login untuk semua pengguna, mengarahkan sesuai role (member/petugas), serta menyediakan fitur lupa password mandiri via email (Resend) bagi akun yang memiliki email dan petunjuk reset di perpustakaan bagi akun tanpa email. |
| FR-02 | Sistem dapat memproses logout dan menghapus session aktif. |
| FR-03 | Sistem dapat menampilkan dan mengubah data profil (username, nomor HP, email opsional) serta mengganti password; perubahan nomor HP oleh member otomatis me-reset status verifikasi nomor HP. |
| FR-04 | Sistem dapat mewajibkan pengguna mengganti password saat login menggunakan password sementara. |

### 4.2 Pengunjung dan Member

| ID | Kebutuhan |
|---|---|
| FR-05 | Sistem dapat mendaftarkan member baru secara mandiri dengan username (unik), nomor HP, email (opsional, unik), password, dan konfirmasi password. |
| FR-06 | Sistem dapat menampilkan katalog daftar buku beserta cover, stok tersedia, halaman detailnya (termasuk buku populer dan terbaru), serta halaman informasi Aturan & Jam Buka tanpa memerlukan login. |
| FR-07 | Sistem dapat mencari buku berdasarkan judul/penulis dan menyaringnya berdasarkan kategori tanpa memerlukan login. |
| FR-08 | Sistem dapat menyimpan buku ke daftar pinjam (keranjang) sebesar sisa kuota member (`kuota − pinjaman/pengajuan aktif`) tanpa mengurangi stok. |
| FR-09 | Sistem dapat memproses pengajuan pinjaman dari daftar pinjam atau tombol "Pinjam Sekarang" (apabila member tidak memiliki denda belum lunas): member memilih tanggal pengambilan (hari buka, maksimal 3 hari buka ke depan), stok berkurang, dan member menerima kode pengajuan. |
| FR-10 | Sistem dapat membatalkan pengajuan, baik oleh member maupun secara otomatis saat melewati jam tutup pada tanggal pengambilan, lalu mengembalikan stok. |
| FR-11 | Sistem dapat memproses perpanjangan pinjaman (maksimal 2 kali, masing-masing 1–7 hari, dihitung dari jatuh tempo sebelumnya, hanya apabila belum terlambat) serta menerima penjadwalan tanggal rencana pengembalian buku dari aplikasi (hari buka, maksimal 3 hari buka ke depan; otomatis dihapus dari antrean dan denda tetap berlanjut apabila buku tidak dikembalikan pada tanggal tersebut). |
| FR-12 | Sistem dapat menampilkan pemberitahuan jatuh tempo (mulai H-1) dengan pilihan menjadwalkan pengembalian atau memperpanjang pinjaman. |
| FR-13 | Sistem dapat menampilkan skor kredit dan kuota member, pengajuan aktif beserta kode pengajuan, buku yang sedang dipinjam beserta jatuh tempo dan jadwal kembali, serta denda yang belum lunas. |
| FR-14 | Sistem dapat menampilkan riwayat peminjaman, pengembalian, perubahan skor, dan denda milik member yang bersangkutan. |

### 4.3 Petugas

| ID | Kebutuhan |
|---|---|
| FR-15 | Sistem dapat menampilkan antrean pengajuan peminjaman dan antrean rencana pengembalian per tanggal (default hari ini) yang dapat dicari menggunakan username atau kode pengajuan. |
| FR-16 | Sistem dapat menyetujui pengajuan dalam satu langkah (dengan menampilkan skor kredit, tanda peringatan apabila skor di bawah 50, dan status verifikasi nomor HP) atau menolaknya dengan alasan. |
| FR-17 | Sistem dapat menandai nomor HP member sebagai terverifikasi. |
| FR-18 | Sistem dapat memproses pengembalian buku (baik dari antrean rencana pengembalian maupun member yang datang langsung): menghitung denda keterlambatan secara otomatis Rp500 per hari buka, menerima input denda kerusakan/kehilangan, mengurangi eksemplar apabila hilang, dan memperbarui skor kredit. |
| FR-19 | Sistem dapat mengelola data denda: melihat, menyaring, mengubah nominal, menandai lunas, serta menghapuskan denda (status `dihapuskan` dengan alasan wajib diisi). |
| FR-20 | Sistem dapat mengelola data buku (menambah, melihat, mencari, mengubah, menghapus atau mengarsipkan buku yang memiliki riwayat), termasuk cover dan jumlah eksemplar (tidak boleh kurang dari jumlah buku yang sedang diajukan/dipinjam). |
| FR-21 | Sistem dapat mengelola data kategori (menambah, melihat, mengubah, menghapus kategori yang belum digunakan buku). |
| FR-22 | Sistem dapat mengelola data anggota: menambah anggota baru dengan password sementara, melihat dan mencari, mengubah, ban/cabut ban (membatalkan pengajuan aktif secara otomatis saat di-ban), menghapus (apabila belum memiliki riwayat), dan me-reset password menjadi password sementara. |
| FR-23 | Sistem dapat menampilkan daftar member dengan label status berwarna (hijau sedang meminjam, kuning H-1 hingga jatuh tempo, merah terlambat, label "diperpanjang"). |
| FR-24 | Sistem dapat menampilkan riwayat peminjaman seluruh member atau disaring per member dan rentang tanggal. |
| FR-25 | Sistem dapat mengelola akun petugas: menambah dengan password sementara, me-reset password petugas lain, serta menonaktifkan atau mengaktifkan kembali akun petugas lain (tidak dapat menonaktifkan akun sendiri). |
| FR-26 | Sistem dapat menampilkan dashboard statistik perpustakaan. |
| FR-27 | Sistem dapat menampilkan laporan transaksi dan denda yang dapat dicetak atau disimpan sebagai PDF melalui browser. |

### 4.4 Pemetaan terhadap tabel fitur pada PDF soal

Pada PDF soal (`reference/tugas-project-kelas-xii.pdf`), fitur "Peminjaman dan Pengembalian" dan "History" ditandai untuk anggota **dan** petugas. Pada narasinya, admin "mengelola data peminjaman dan pengembalian buku" serta "mengelola denda". Dengan demikian, pembagiannya adalah: anggota mengajukan peminjaman dan menjadwalkan pengembalian melalui aplikasi serta membawa buku fisik ke meja layanan, sedangkan petugas mengonfirmasi penyerahan dan pengembalian buku serta mengelola denda.

| Fitur pada PDF | Anggota | Petugas |
|---|---|---|
| Login dan Logout | FR-01, FR-02 | FR-01, FR-02 |
| CRUD Anggota | — | FR-22 (Create anggota baru, Read/cari daftar anggota, Update data/ban/reset password, Delete anggota tanpa riwayat atau soft-delete/ban) |
| CRUD Buku | — | FR-20 (Create, Read, Update, Delete atau arsip buku ber-riwayat) |
| CRUD Kategori | — | FR-21 (Create, Read, Update, Delete) |
| CRUD Denda | — | FR-18, FR-19 (Create saat pengembalian, Read daftar denda, Update nominal/status lunas, Delete berupa penghapusan status `dihapuskan` dengan alasan) |
| Peminjaman dan Pengembalian Buku | FR-08 s.d. FR-13 (keranjang, pengajuan pinjam, pembatalan, perpanjangan, penjadwalan pengembalian di aplikasi, pengingat, daftar pinjaman dan denda) | FR-15, FR-16, FR-18 (antrean pengambilan dan pengembalian, persetujuan/penolakan, konfirmasi pengembalian dan denda) |
| History Peminjaman dan Pengembalian | FR-14 | FR-24 |
| Laporan | — | FR-27 |

## 5. Kebutuhan non-fungsional

| ID | Kategori | Kebutuhan |
|---|---|---|
| NFR-01 | Keamanan | Password dan token reset disimpan dalam bentuk hash (bcrypt / SHA-256), bukan teks asli. |
| NFR-02 | Keamanan | Login dan permintaan reset password dibatasi maksimal 5 kali percobaan per menit (rate limiting). |
| NFR-03 | Keamanan | Seluruh query database menggunakan parameter binding (`?`) tanpa penggabungan string untuk mencegah SQL injection, serta seluruh output pada Blade di-escape (`{{ }}`) untuk mencegah XSS. |
| NFR-04 | Keamanan | Seluruh form perubahan data dilindungi token CSRF dan aplikasi diakses melalui HTTPS pada lingkungan produksi. |
| NFR-05 | Keamanan | Halaman petugas hanya dapat diakses oleh akun dengan role petugas, dan member hanya dapat melihat serta mengubah data miliknya sendiri. |
| NFR-06 | Keamanan | Unggahan cover hanya menerima berkas gambar (`jpg`, `jpeg`, `png`, `webp`) maksimal 2 MB dan disimpan dengan nama berkas acak. |
| NFR-07 | UX | Tugas utama (mengajukan pinjaman, menjadwalkan pengembalian, konfirmasi petugas) dapat diselesaikan dalam maksimal 3 klik. |
| NFR-08 | UX |Setiap aksi menampilkan umpan balik sukses (flash message) atau pesan kesalahan dalam bahasa Indonesia yang ramah dan mudah dipahami (termasuk halaman khusus 403, 404, 419, dan 500), serta tabel data petugas dilengkapi pencarian dan paginasi. |
| NFR-09 | UX | Terdapat dialog konfirmasi sebelum aksi yang berdampak penting (hapus, arsipkan, ban, tolak pengajuan, hapuskan denda). |
| NFR-10 | Kompatibilitas | Tampilan pengunjung dan member bersifat mobile first, nyaman digunakan pada layar HP mulai lebar 360px, dan tetap rapi di laptop. |
| NFR-11 | Kompatibilitas | Tampilan petugas dioptimalkan untuk layar monitor komputer. |
| NFR-12 | Kompatibilitas | Berjalan di Chrome, Edge, dan Firefox versi terbaru. |
| NFR-13 | Performa | Halaman katalog terbuka dalam waktu ≤ 3 detik. |
| NFR-14 | Ketersediaan | Aplikasi di-deploy secara daring, dapat diakses 24 jam, menggunakan zona waktu `Asia/Jakarta` (WIB), dan menjalankan pemeriksaan kedaluwarsa antrean secara otomatis saat halaman diakses tanpa bergantung pada cron server. |
| NFR-15 | Ketersediaan | Database di-backup secara berkala melalui ekspor SQL. |
| NFR-16 | Pemeliharaan | Kode menerapkan pemrograman berorientasi objek (OOP): Controller menangani HTTP request/response, sedangkan logika bisnis dan query raw SQL ditempatkan pada kelas Service. |
| NFR-17 | Integritas data | Perubahan stok dan status transaksi dijalankan dalam satu transaksi database (`START TRANSACTION`, `SELECT ... FOR UPDATE`, `COMMIT`) sehingga stok tidak pernah bernilai negatif. |
| NFR-18 | Pemeliharaan | Program memiliki dokumentasi berupa komentar pada bagian kode yang penting dan berkas README. |

## 6. Spesifikasi stack

Versi diperiksa pada perangkat pengembangan (`php -v`, `composer -V`, `mysql --version`, `httpd -v`, `git --version`, `node -v`, `code --version`).

| Komponen | Nama | Versi | Fungsi |
|---|---|---|---|
| Bahasa | PHP | 8.5.12 | bahasa sisi server |
| Framework | Laravel | 12.x | routing, Blade, validasi, session, CSRF, pengiriman email |
| Query | Raw SQL (`DB::select/insert/update/delete` + binding `?`) | — | seluruh query ditulis manual tanpa Eloquent |
| Database | MariaDB | 10.4.32 | penyimpanan data relasional |
| Layanan email | Resend (SMTP / HTTP API) | gratis (tier pengembang) | pengiriman tautan reset password bagi pengguna yang mendaftarkan email |
| Server pengembangan | `php artisan serve` (PHP 8.5.12) | — | menjalankan aplikasi selama pengembangan |
| Paket lokal | XAMPP 8.2.12 (Apache 2.4.58) | — | digunakan untuk MariaDB dan phpMyAdmin |
| Administrasi database | phpMyAdmin (XAMPP) | bawaan XAMPP 8.2.12 | impor `database.sql`, pemeriksaan data |
| Package manager PHP | Composer | 2.11.1 | instalasi Laravel dan pustaka |
| Runtime frontend | Node.js + npm | 24.18.1 / 11.11.1 | build aset CSS (Vite + Tailwind CSS) |
| CSS | Tailwind CSS | mengikuti Laravel 12 | tampilan modern, mobile first |
| Version control | Git | 2.51.0 | pencatatan riwayat kode |
| Editor | VS Code | 1.142.0 | penulisan kode |
| Dokumentasi | Obsidian (Markdown) | — | dokumen PRL dan catatan harian |
| Diagram | draw.io (web, app.diagrams.net) | — | use case, activity, sequence, flowchart, ERD |
| Desain UI | Figma (web) | — | wireframe, desain hi-fi, prototype |
| Domain | `ganiworks.my.id` | — | aplikasi direncanakan berada di `perpus.ganiworks.my.id` |
| Hosting | ditentukan pada perancangan arsitektur | — | layanan yang mendukung PHP dan MySQL/MariaDB |
| Browser target | Chrome, Edge, Firefox | versi terbaru | sesuai NFR-12 |
| Metode pengembangan | Scrum (1 orang, dengan Sprint 0) | — | rincian pada `02-metodologi.md` |

## 7. Batasan dan asumsi

### Batasan
- Waktu pengerjaan sekitar 3 minggu (29 Okt – 20 Nov 2026, batas pengumpulan 20 Nov 2026), dikerjakan secara individu.
- Seluruh layanan yang digunakan menggunakan paket gratis.

### Asumsi
- Setiap member memiliki perangkat (HP atau laptop) dengan browser dan koneksi internet, atau dapat dibantu pendaftarannya oleh petugas di meja layanan.
- Petugas memiliki komputer yang terhubung ke internet di meja layanan perpustakaan.
- Perpustakaan hanya memiliki 1 lokasi fisik.
- Data buku awal diinput oleh petugas; untuk keperluan pengujian dan demonstrasi digunakan data contoh dari `database.sql`.
