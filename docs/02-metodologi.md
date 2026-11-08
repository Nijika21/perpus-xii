# 02. Metodologi Pengembangan

## 1. Metode yang digunakan dan alasannya

Metode yang digunakan adalah **Scrum yang disesuaikan untuk 1 orang, dengan Sprint 0**. Analisis dan desain (requirement hingga arsitektur) dikerjakan terlebih dahulu sampai design freeze pada Sprint 0, kemudian development dibagi menjadi sprint pendek (3–6 hari).

| | Waterfall | Scrum |
|---|---|---|
| Alur | seluruh tahap berurutan dan dijalankan satu kali | pekerjaan dibagi menjadi sprint pendek (3–6 hari) |
| Apabila requirement berubah | harus kembali ke tahap awal, biayanya besar | disesuaikan pada sprint berikutnya |
| Hasil yang dapat diperiksa | baru tersedia di akhir | tersedia di setiap akhir sprint |
| Evaluasi | di akhir proyek | di setiap akhir sprint (retrospective) |

Alasan pemilihan Scrum (seluruhnya berdasarkan kondisi nyata proyek ini):
1. Requirement mengalami perubahan selama pengerjaan. Sebagai contoh, pada 1 Nov 2026 aturan peminjaman, skor kredit, dan jam operasional diubah beberapa kali sebelum akhirnya ditetapkan.
2. Proyek dikerjakan secara individu di sela kegiatan sekolah dan les, sehingga memerlukan target kecil setiap minggu.
3. Setiap akhir sprint menghasilkan increment yang dapat diperiksa dan di-deploy, sehingga pekerjaan tidak menumpuk di akhir.
4. Pengembangan aplikasi berjalan bersamaan dengan proses mempelajari PHP, sehingga memerlukan evaluasi rutin setiap minggu.

Faktor pendukung:
- Tersedia domain pribadi (`ganiworks.my.id`), sehingga aplikasi dapat di-deploy sejak sprint pertama.
- Pengalaman mengerjakan proyek nyata yang serupa saat PKL (pembuatan CMS).

## 2. Penyesuaian Scrum untuk 1 orang

### 2.1 Peran

| Peran Scrum         | Dipegang oleh | Alasan                                                     |
| ------------------- | ------------- | ---------------------------------------------------------- |
| Product Owner       | pengembang    | menentukan fitur dan prioritas                             |
| Developer           | pengembang    | proyek individu                                            |
| Scrum Master        | guru          | pengembang melaporkan progres dan mendapat bimbingan guru  |
| Stakeholder / klien | guru          | menerima dan menilai produk                                |

### 2.2 Event

| Event Scrum | Pelaksanaan pada proyek ini |
|---|---|
| Sprint planning | Setiap awal sprint, story dipilih dari product backlog lalu dicatat pada catatan harian hari pertama sprint. |
| Daily scrum | Pengisian catatan harian setiap hari (`docs/harian/YYYY-MM-DD.md`): pekerjaan yang diselesaikan, kendala, dan rencana hari berikutnya. |
| Sprint review | Demo hasil sprint kepada guru, kemudian deploy. |
| Retrospective | 3 butir pada catatan harian terakhir sprint: hal yang berjalan lancar, hal yang belum berjalan baik, dan hal yang perlu diperbaiki. |

### 2.3 Artefak

| Artefak         | Isi                                                                                    |
| --------------- | -------------------------------------------------------------------------------------- |
| Product backlog | seluruh user story (bagian 4 dokumen ini)                                              |
| Sprint backlog  | story yang dipilih untuk satu sprint, dicatat pada catatan harian hari pertama sprint  |
| Increment       | aplikasi yang telah di-deploy di setiap akhir sprint                                   |

## 3. Tahapan dan jadwal sprint

Prinsip penjadwalan (keputusan Product Owner, 1 Nov 2026): **fase development harus mendapat porsi waktu terbesar.** Analisis dan desain dipadatkan, dan apabila satu fase atau sprint selesai lebih cepat, pekerjaan berikutnya langsung dimajukan.

Pada 2 Nov 2026 batas pengumpulan ditetapkan tanggal **20 Nov 2026**, sehingga jadwal dipercepat. Beberapa fase analisis dan desain dikerjakan pada hari yang sama, dan design freeze dimajukan ke 5 Nov 2026.

| Sprint | Tanggal | Tujuan | Hasil |
|---|---|---|---|
| 0 | 29 Okt – 5 Nov | analisis dan desain: requirement dan metodologi (1 Nov), use case dan activity (2 Nov), database serta arsitektur dan hosting (3 Nov), UI/UX (4–5 Nov) | dokumen PRL fase 1–6, ditutup dengan design freeze 5 Nov |
| 1 | 6 – 8 Nov | setup Laravel dan database, deploy kerangka aplikasi, login/daftar/profil, kelola petugas | aplikasi daring yang dapat digunakan untuk login |
| 2 | 9 – 11 Nov | kategori, buku dan cover, anggota, katalog (pencarian, filter, detail, populer/terbaru) | katalog dapat digunakan |
| 3 | 12 – 17 Nov | keranjang, pengajuan, antrean, persetujuan/penolakan, perpanjangan, pengembalian beserta denda dan skor, riwayat, dashboard, laporan | seluruh fitur berjalan |
| 4 | 18 – 19 Nov | pengujian, perbaikan bug, rilis, README, latihan presentasi | aplikasi final dan dokumentasi, dikumpulkan 20 Nov |

## 4. Product backlog

Seluruh story telah diperiksa Product Owner pada 1 Nov 2026 (27 dari 27 disetujui, prioritas sesuai usulan). Pembagian sprint mengikuti urutan ketergantungan (login terlebih dahulu, kemudian data master, kemudian transaksi) dan bersifat **fleksibel**: apabila satu sprint selesai lebih cepat, story sprint berikutnya langsung dimajukan.

### Sprint 1

| ID | User story | Acceptance criteria | Prioritas |
|---|---|---|---|
| FR-01 | Sebagai pengguna, saya ingin login dari satu halaman, agar langsung masuk ke halaman sesuai peran saya. | • Username/password yang salah memunculkan pesan yang jelas.<br>• Member diarahkan ke beranda member, petugas ke dashboard petugas.<br>• Lebih dari 5 percobaan gagal per menit ditahan sementara. | Must |
| FR-02 | Sebagai pengguna, saya ingin logout, agar akun saya aman di perangkat orang lain. | • Setelah logout, halaman yang memerlukan login tidak dapat dibuka lagi.<br>• Session lama tidak dapat digunakan ulang. | Must |
| FR-03 | Sebagai pengguna, saya ingin melihat dan mengubah profil serta mengganti password, agar data saya selalu benar. | • Penggantian password wajib menyertakan password lama.<br>• Password baru minimal 8 karakter dan disimpan dalam bentuk hash. | Must |
| FR-04 | Sebagai pengguna dengan password sementara, saya wajib mengganti password saat login, agar password sementara tidak dapat digunakan lagi. | • Selama password belum diganti, seluruh halaman lain dialihkan ke halaman ganti password.<br>• Setelah diganti, tanda password sementara dihapus. | Must |
| FR-05 | Sebagai calon member, saya ingin mendaftar menggunakan username, nomor HP, dan password, agar dapat meminjam buku melalui aplikasi. | • Username yang sudah digunakan ditolak dengan pesan yang jelas.<br>• Nomor HP wajib diisi.<br>• Setelah berhasil, pengguna diarahkan ke halaman login. | Must |
| FR-25 | Sebagai petugas, saya ingin menambah dan menonaktifkan akun petugas, agar petugas baru dapat bekerja tanpa mendaftar sendiri. | • Akun baru dibuat dengan password sementara.<br>• Petugas tidak dapat menonaktifkan akunnya sendiri.<br>• Akun petugas hanya dinonaktifkan, tidak dihapus. | Must |

### Sprint 2

| ID | User story | Acceptance criteria | Prioritas |
|---|---|---|---|
| FR-06 | Sebagai member, saya ingin melihat daftar buku dengan cover, stok, dan halaman detail, termasuk buku populer dan terbaru, agar tertarik membaca. | • Setiap buku menampilkan cover, judul, penulis, kategori, dan stok tersedia.<br>• Terdapat bagian buku populer (paling sering dipinjam) dan buku terbaru.<br>• Buku dengan stok 0 tetap ditampilkan dengan label habis. | Must |
| FR-07 | Sebagai member, saya ingin mencari buku dan menyaringnya per kategori, agar cepat menemukan buku yang dicari. | • Pencarian mencocokkan judul atau penulis.<br>• Filter kategori dapat digabungkan dengan pencarian.<br>• Hasil kosong menampilkan pesan yang ramah. | Must |
| FR-20 | Sebagai petugas, saya ingin mengelola data buku termasuk cover dan jumlah eksemplar, agar katalog selalu sesuai dengan isi rak. | • Cover hanya berupa gambar, maksimal 2 MB.<br>• Jumlah eksemplar dapat ditambah atau dikurangi secara manual.<br>• Penghapusan buku meminta konfirmasi terlebih dahulu. | Must |
| FR-21 | Sebagai petugas, saya ingin mengelola kategori, agar buku mudah dikelompokkan. | • Nama kategori tidak boleh ganda.<br>• Kategori yang masih digunakan buku tidak dapat dihapus. | Must |
| FR-22 | Sebagai petugas, saya ingin mengelola data anggota (mengubah, ban, menghapus, reset password), agar data member tetap rapi dan aman. | • Member yang memiliki riwayat tidak dapat dihapus, hanya dapat di-ban.<br>• Reset password menghasilkan password sementara.<br>• Ban dan penghapusan meminta konfirmasi terlebih dahulu. | Must |

### Sprint 3

| ID | User story | Acceptance criteria | Prioritas |
|---|---|---|---|
| FR-08 | Sebagai member, saya ingin menaruh buku di daftar pinjam (keranjang), agar dapat meminjam beberapa buku sekaligus. | • Isi keranjang tidak mengurangi stok.<br>• Jumlah buku tidak dapat melebihi kuota (3 buku, atau 1 buku apabila skor < 50). | Should |
| FR-09 | Sebagai member, saya ingin mengajukan pinjaman dan memilih tanggal pengambilan, agar buku disiapkan saat saya datang. | • Tanggal pengambilan hanya hari buka, maksimal 3 hari buka ke depan.<br>• Setelah diajukan, stok berkurang dan kode pengajuan ditampilkan.<br>• Pengajuan ditolak apabila melebihi kuota atau stok habis. | Must |
| FR-10 | Sebagai member, saya ingin membatalkan pengajuan, agar stok dapat digunakan orang lain apabila saya batal datang. | • Pengajuan dapat dibatalkan selama buku belum diambil, stok kembali.<br>• Apabila tidak diambil hingga jam tutup pada tanggal pengambilan, pengajuan batal otomatis dan stok kembali.<br>• Skor tidak berubah. | Must |
| FR-11 | Sebagai member, saya ingin memperpanjang pinjaman melalui aplikasi, agar tidak perlu datang hanya untuk memperpanjang. | • Maksimal 2 kali, masing-masing 1–7 hari.<br>• Dihitung dari jatuh tempo sebelumnya.<br>• Tidak dapat dilakukan apabila sudah terlambat. | Must |
| FR-12 | Sebagai member, saya ingin diingatkan sebelum jatuh tempo, agar tidak terkena denda. | • Pengingat muncul mulai H-1 hingga hari jatuh tempo.<br>• Pengingat memiliki tombol perpanjang. | Should |
| FR-13 | Sebagai member, saya ingin melihat pengajuan dan pinjaman aktif beserta jatuh tempo dan denda, agar mengetahui tindakan yang perlu dilakukan. | • Kode pengajuan ditampilkan besar dan mudah dibaca.<br>• Denda yang belum lunas terlihat jelas. | Must |
| FR-14 | Sebagai member, saya ingin melihat riwayat peminjaman dan denda, agar memiliki catatan lengkap. | • Hanya menampilkan data milik member yang sedang login.<br>• Diurutkan dari yang terbaru. | Must |
| FR-15 | Sebagai petugas, saya ingin melihat antrean pengajuan per tanggal pengambilan, agar cepat menemukan pengajuan member yang datang. | • Secara default menampilkan antrean hari ini.<br>• Dapat dicari menggunakan username atau kode pengajuan. | Must |
| FR-16 | Sebagai petugas, saya ingin menyetujui atau menolak pengajuan dalam satu langkah, agar layanan di meja berjalan cepat. | • Layar menampilkan skor kredit dan status verifikasi nomor HP.<br>• Skor < 50 memunculkan tanda peringatan.<br>• Penolakan wajib disertai alasan, stok kembali. | Must |
| FR-17 | Sebagai petugas, saya ingin menandai nomor HP member sebagai terverifikasi, agar member dapat dihubungi apabila terlambat. | • Tanda verifikasi muncul pada data member.<br>• Peminjaman pertama menampilkan pengingat untuk verifikasi. | Should |
| FR-18 | Sebagai petugas, saya ingin memproses pengembalian buku, agar denda dan skor tercatat dengan benar. | • Denda keterlambatan dihitung otomatis Rp500 per hari per buku.<br>• Nominal denda kerusakan/kehilangan diisi oleh petugas.<br>• Skor berubah sesuai aturan, stok kembali (kecuali buku hilang). | Must |
| FR-19 | Sebagai petugas, saya ingin mengelola data denda dan menandai lunas, agar tunggakan dapat dipantau. | • Denda dapat disaring berdasarkan status lunas / belum lunas.<br>• Penandaan lunas mencatat tanggal pembayaran. | Must |
| FR-23 | Sebagai petugas, saya ingin melihat daftar member dengan label warna, agar mengetahui member yang perlu dihubungi. | • Hijau sedang meminjam, kuning H-1 hingga jatuh tempo, merah terlambat.<br>• Pinjaman yang diperpanjang memiliki label tambahan "diperpanjang". | Should |
| FR-24 | Sebagai petugas, saya ingin melihat riwayat peminjaman seluruh member atau per member, agar dapat menelusuri transaksi. | • Dapat disaring per member dan rentang tanggal. | Must |
| FR-26 | Sebagai petugas, saya ingin melihat dashboard statistik, agar mengetahui kondisi perpustakaan secara ringkas. | • Menampilkan jumlah pinjaman aktif, keterlambatan, antrean hari ini, dan denda belum lunas. | Should |
| FR-27 | Sebagai petugas, saya ingin membuka laporan yang dapat dicetak, agar dapat diserahkan kepada pimpinan. | • Laporan dapat disaring per rentang tanggal.<br>• Tampilan cetak rapi (Ctrl+P / Simpan sebagai PDF). | Must |

Ringkasan: 27 story, terdiri atas 22 Must dan 5 Should. Fitur Could (rating dan ulasan, kode QR) hanya dikerjakan apabila waktu mencukupi.

## 5. Definition of Done

Sebuah story dinyatakan **selesai** apabila:
1. Fitur berjalan dan seluruh acceptance criteria lolos pengujian.
2. Tampilan sesuai dengan desain UI/UX (HP untuk member, monitor untuk petugas).
3. Seluruh query menggunakan raw SQL dengan binding `?`.
4. Kode memiliki komentar singkat pada bagian yang penting.
5. Perubahan telah di-commit ke Git dengan pesan yang jelas.
6. Aplikasi telah di-deploy dan diuji pada versi daring.
7. Pekerjaan dicatat pada catatan harian hari tersebut.
