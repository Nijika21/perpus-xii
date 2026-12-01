# 02. Metodologi Pengembangan

## 1. Metode yang digunakan dan alasannya

Metode yang digunakan adalah **Scrum yang disesuaikan untuk 1 orang, dengan Sprint 0**. Analisis dan desain (requirement hingga basis data, arsitektur, dan UI/UX) dikerjakan terlebih dahulu pada Sprint 0, kemudian tahap pengembangan aplikasi dibagi menjadi sprint pendek.

| | Waterfall | Scrum |
|---|---|---|
| Alur | seluruh tahap berurutan dan dijalankan satu kali | pekerjaan dibagi menjadi sprint pendek |
| Apabila requirement berubah | harus kembali ke tahap awal, biayanya besar | disesuaikan pada sprint berikutnya |
| Hasil yang dapat diperiksa | baru tersedia di akhir | tersedia di setiap akhir sprint |
| Evaluasi | di akhir proyek | di setiap akhir sprint (retrospective) |

Alasan pemilihan Scrum (seluruhnya berdasarkan kondisi nyata proyek ini):
1. Requirement mengalami penyempurnaan selama pengerjaan. Sebagai contoh, aturan peminjaman, penjadwalan pengembalian, skor kredit, dan pemulihan kata sandi disempurnakan secara bertahap sebelum ditetapkan.
2. Proyek dikerjakan secara individu di sela kegiatan sekolah dan les, sehingga memerlukan target terukur pada setiap sprint.
3. Setiap akhir sprint menghasilkan increment yang dapat diperiksa dan di-deploy, sehingga pekerjaan tidak menumpuk di akhir.
4. Pengembangan aplikasi berjalan bersamaan dengan proses pendalaman materi PHP dan SQL, sehingga memerlukan evaluasi rutin.

Faktor pendukung:
- Tersedia domain pribadi (`ganiworks.my.id`), sehingga aplikasi dapat di-deploy secara daring.
- Pengalaman mengerjakan proyek nyata yang serupa saat PKL (pembuatan CMS).

## 2. Penyesuaian Scrum untuk 1 orang

### 2.1 Peran

| Peran Scrum | Dipegang oleh | Alasan |
|---|---|---|
| Product Owner | pengembang | menentukan fitur dan prioritas |
| Developer | pengembang | proyek individu |
| Scrum Master | guru | pengembang melaporkan progres dan mendapat bimbingan guru |
| Stakeholder / klien | guru | menerima dan menilai produk |

### 2.2 Event

| Event Scrum | Pelaksanaan pada proyek ini |
|---|---|
| Sprint planning | Setiap awal sprint, story dipilih dari product backlog lalu dicatat pada catatan harian hari pertama sprint. |
| Daily scrum | Pengisian catatan harian (`docs/harian/YYYY-MM-DD.md`): pekerjaan yang diselesaikan, kendala, dan rencana berikutnya. |
| Sprint review | Pemeriksaan hasil sprint dan deploy pembaruan aplikasi. |
| Retrospective | 3 butir evaluasi pada catatan akhir sprint: hal yang berjalan lancar, hal yang belum berjalan baik, dan hal yang perlu diperbaiki. |

### 2.3 Artefak

| Artefak | Isi |
|---|---|
| Product backlog | seluruh user story (bagian 4 dokumen ini) |
| Sprint backlog | story yang dipilih untuk satu sprint |
| Increment | aplikasi yang berjalan dan teruji di setiap akhir sprint |

## 3. Tahapan dan jadwal sprint

Prinsip penjadwalan: **fase pengembangan aplikasi mendapat porsi waktu utama**, dan apabila satu sprint selesai lebih cepat, story pada sprint berikutnya langsung dimajukan. Batas pengumpulan proyek adalah **27 Nov 2026**.

| Sprint | Tanggal | Tujuan | Hasil |
|---|---|---|---|
| 0 | 29 Okt – 8 Nov | analisis dan desain: requirement dan metodologi, use case, activity, sequence, dan flowchart, perancangan basis data (`database.sql`), audit kelengkapan fitur, arsitektur, serta UI/UX | dokumen PRL dan skema basis data siap digunakan |
| 1 | 11 – 12 Nov | inisialisasi aplikasi Next.js + TypeScript, koneksi MariaDB raw SQL, autentikasi (login, daftar, logout, petunjuk lupa password di loket, ganti password sementara), profil, halaman aturan & jam buka, kelola petugas | kerangka aplikasi dan autentikasi berjalan |
| 2 | 13 – 15 Nov | kelola kategori, kelola buku dan cover (termasuk arsip buku), kelola anggota (tambah anggota, ban, reset password), katalog publik (pencarian & filter otomatis, detail, populer/terbaru), penyeragaman token desain | katalog publik dan pengelolaan data master berjalan |
| 3 | 16 – 20 Nov | keranjang, pengajuan peminjaman, pembatalan dan kedaluwarsa otomatis, perpanjangan, penjadwalan pengembalian, antrean petugas, konfirmasi peminjaman dan pengembalian beserta denda dan skor kredit, kelola denda, riwayat, dashboard, laporan cetak | seluruh fitur transaksi dan laporan berjalan |
| 4 | 20 – 23 Nov | pengujian menyeluruh (`08-pengujian.md`), perbaikan bug, penyusunan README, sinkronisasi dokumen, deploy produksi, serta persiapan presentasi dan tes lisan (buffer 24–26 Nov) | aplikasi final dan dokumentasi lengkap, dikumpulkan 27 Nov |

## 4. Product backlog

Pembagian sprint mengikuti urutan ketergantungan (autentikasi terlebih dahulu, kemudian data master dan katalog, kemudian transaksi dan laporan) serta bersifat **fleksibel**: apabila satu sprint selesai lebih cepat, story sprint berikutnya langsung dimajukan.

### Sprint 1

| ID    | User story                                                                                                                                                           | Acceptance criteria                                                                                                                                                                                                                                                                                     | Prioritas |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| FR-01 | Sebagai pengguna, saya ingin login dari satu halaman dan mengetahui cara memulihkan password, agar dapat mengakses akun sesuai peran saya.                           | • Username/password yang salah memunculkan pesan yang jelas.<br>• Member diarahkan ke katalog/beranda member, petugas ke dashboard petugas.<br>• Lebih dari 5 percobaan gagal per menit ditahan sementara.<br>• Halaman lupa kata sandi menampilkan petunjuk pemulihan melalui petugas di meja layanan. | Must      |
| FR-02 | Sebagai pengguna, saya ingin logout, agar akun saya aman di perangkat orang lain.                                                                                    | • Setelah logout, halaman yang memerlukan login tidak dapat dibuka lagi.<br>• Session lama tidak dapat digunakan ulang.                                                                                                                                                                                 | Must      |
| FR-03 | Sebagai pengguna, saya ingin melihat dan mengubah profil serta mengganti password, agar data saya selalu benar.                                                      | • Pengguna dapat mengubah username, nomor HP, dan email opsional.<br>• Apabila member mengubah nomor HP, status verifikasi nomor HP kembali menjadi belum terverifikasi.<br>• Penggantian password wajib menyertakan password lama, minimal 8 karakter, dan disimpan dalam bentuk hash.                 | Must      |
| FR-04 | Sebagai pengguna dengan password sementara, saya wajib mengganti password saat login, agar password sementara tidak dapat digunakan lagi.                            | • Selama password belum diganti, seluruh halaman lain dialihkan ke halaman ganti password.<br>• Setelah diganti, tanda password sementara dihapus.                                                                                                                                                      | Must      |
| FR-05 | Sebagai calon member, saya ingin mendaftar menggunakan username, nomor HP, email opsional, dan password, agar dapat meminjam buku melalui aplikasi.                  | • Username atau email yang sudah digunakan ditolak dengan pesan yang jelas.<br>• Terdapat konfirmasi password.<br>• Setelah berhasil, pengguna diarahkan ke halaman login dengan pesan sukses.                                                                                                          | Must      |
| FR-25 | Sebagai petugas, saya ingin menambah, me-reset password, serta menonaktifkan atau mengaktifkan kembali akun petugas lain, agar pengelolaan petugas tetap terkendali. | • Akun baru atau hasil reset memakai password sementara.<br>• Petugas tidak dapat menonaktifkan akunnya sendiri.<br>• Akun petugas hanya dinonaktifkan, tidak dihapus.                                                                                                                                  | Must      |

### Sprint 2

| ID | User story | Acceptance criteria | Prioritas |
|---|---|---|---|
| FR-06 | Sebagai pengunjung atau member, saya ingin melihat katalog buku beserta cover, stok, halaman detail, buku populer/terbaru, serta halaman Aturan & Jam Buka tanpa harus login, agar tertarik membaca. | • Katalog dan detail buku dapat dibuka tanpa login.<br>• Setiap buku menampilkan cover, judul, penulis, kategori, dan stok tersedia.<br>• Terdapat bagian buku populer dan buku terbaru.<br>• Buku dengan stok 0 tetap ditampilkan dengan label habis. | Must |
| FR-07 | Sebagai pengunjung atau member, saya ingin mencari buku dan menyaringnya per kategori, agar cepat menemukan buku yang dicari. | • Pencarian mencocokkan judul atau penulis.<br>• Filter kategori dapat digabungkan dengan pencarian.<br>• Hasil kosong menampilkan pesan yang ramah. | Must |
| FR-20 | Sebagai petugas, saya ingin mengelola data buku termasuk cover dan jumlah eksemplar, agar katalog selalu sesuai dengan isi rak. | • Cover hanya berupa gambar, maksimal 2 MB.<br>• Jumlah eksemplar tidak dapat dikurangi di bawah jumlah buku yang sedang diajukan dan dipinjam.<br>• Buku yang belum pernah dipinjam dapat dihapus, sedangkan buku yang memiliki riwayat diarsipkan setelah konfirmasi. | Must |
| FR-21 | Sebagai petugas, saya ingin mengelola kategori, agar buku mudah dikelompokkan. | • Nama kategori tidak boleh ganda.<br>• Kategori yang masih digunakan buku tidak dapat dihapus. | Must |
| FR-22 | Sebagai petugas, saya ingin mengelola data anggota (menambah, mencari, mengubah, ban/cabut ban, menghapus, reset password), agar layanan keanggotaan berjalan lengkap. | • Petugas dapat menambahkan anggota baru dengan password sementara dan nomor HP langsung terverifikasi.<br>• Saat member di-ban, pengajuan yang masih berstatus diajukan otomatis dibatalkan dan stok kembali.<br>• Member yang memiliki riwayat tidak dapat dihapus, hanya dapat di-ban.<br>• Reset password menghasilkan password sementara. | Must |

### Sprint 3

| ID    | User story                                                                                                                                                              | Acceptance criteria                                                                                                                                                                                                                                                                                                                                                                              | Prioritas |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------- |
| FR-08 | Sebagai member, saya ingin menaruh buku di daftar pinjam (keranjang), agar dapat meminjam beberapa buku sekaligus.                                                      | • Isi keranjang tidak mengurangi stok.<br>• Jumlah buku di keranjang tidak dapat melebihi sisa kuota (`kuota − buku sedang diajukan/dipinjam`).                                                                                                                                                                                                                                                  | Should    |
| FR-09 | Sebagai member, saya ingin mengajukan pinjaman dan memilih tanggal pengambilan, agar buku disiapkan saat saya datang.                                                   | • Tanggal pengambilan hanya hari buka, maksimal 3 hari buka ke depan.<br>• Setelah diajukan, stok berkurang dan kode pengajuan ditampilkan.<br>• Pengajuan ditolak apabila melebihi sisa kuota, stok habis, atau member masih memiliki denda yang belum lunas.                                                                                                                                   | Must      |
| FR-10 | Sebagai member, saya ingin membatalkan pengajuan, agar stok dapat digunakan orang lain apabila saya batal datang.                                                       | • Pengajuan dapat dibatalkan selama buku belum diambil, stok kembali.<br>• Apabila tidak diambil hingga jam tutup pada tanggal pengambilan, pengajuan batal otomatis (`kedaluwarsa`) dan stok kembali.<br>• Skor tidak berubah.                                                                                                                                                                  | Must      |
| FR-11 | Sebagai member, saya ingin memperpanjang pinjaman dan menjadwalkan tanggal pengembalian buku melalui aplikasi, agar proses perpanjangan dan pengembalian lebih praktis. | • Perpanjangan maksimal 2 kali @1–7 hari dari jatuh tempo sebelumnya dan hanya apabila belum terlambat.<br>• Penjadwalan pengembalian memilih hari buka (maksimal 3 hari buka ke depan) sehingga muncul di antrean petugas.<br>• Apabila pada tanggal rencana kembali buku tidak diserahkan hingga jam tutup, jadwal kembali otomatis hilang dari antrean dan perhitungan denda tetap berlanjut. | Must      |
| FR-12 | Sebagai member, saya ingin diingatkan sebelum jatuh tempo, agar tidak terkena denda.                                                                                    | • Pengingat muncul mulai H-1 hingga hari jatuh tempo.<br>• Pengingat memiliki tombol untuk menjadwalkan pengembalian atau memperpanjang pinjaman.                                                                                                                                                                                                                                                | Should    |
| FR-13 | Sebagai member, saya ingin melihat skor kredit, kuota, pengajuan, dan pinjaman aktif beserta jatuh tempo dan denda, agar mengetahui status akun saya.                   | • Skor kredit, sisa kuota, dan kode pengajuan ditampilkan dengan jelas.<br>• Denda yang belum lunas terlihat jelas.                                                                                                                                                                                                                                                                              | Must      |
| FR-14 | Sebagai member, saya ingin melihat riwayat peminjaman dan denda, agar memiliki catatan lengkap.                                                                         | • Hanya menampilkan data milik member yang sedang login.<br>• Diurutkan dari yang terbaru.                                                                                                                                                                                                                                                                                                       | Must      |
| FR-15 | Sebagai petugas, saya ingin melihat antrean pengambilan dan antrean rencana pengembalian per tanggal, agar cepat melayani member yang datang.                           | • Secara default menampilkan antrean hari ini.<br>• Dapat dicari menggunakan username atau kode pengajuan.                                                                                                                                                                                                                                                                                       | Must      |
| FR-16 | Sebagai petugas, saya ingin menyetujui atau menolak pengajuan dalam satu langkah, agar layanan di meja berjalan cepat.                                                  | • Layar menampilkan skor kredit, status verifikasi nomor HP, dan informasi denda.<br>• Skor < 50 memunculkan tanda peringatan.<br>• Penolakan wajib disertai alasan dan mengembalikan stok.                                                                                                                                                                                                      | Must      |
| FR-17 | Sebagai petugas, saya ingin menandai nomor HP member sebagai terverifikasi, agar member dapat dihubungi apabila terlambat.                                              | • Tanda verifikasi muncul pada data member.<br>• Peminjaman dengan nomor HP belum terverifikasi menampilkan pengingat verifikasi.                                                                                                                                                                                                                                                                | Should    |
| FR-18 | Sebagai petugas, saya ingin memproses pengembalian buku, agar denda dan skor tercatat dengan benar.                                                                     | • Dapat diproses dari antrean rencana pengembalian maupun pencarian pinjaman langsung.<br>• Denda keterlambatan dihitung otomatis Rp500 per hari buka per buku.<br>• Nominal denda kerusakan/kehilangan diisi oleh petugas.<br>• Skor berubah sesuai aturan, stok kembali (atau eksemplar berkurang 1 apabila hilang).                                                                           | Must      |
| FR-19 | Sebagai petugas, saya ingin mengelola data denda (mengubah nominal, menandai lunas, atau menghapuskan denda), agar tunggakan tercatat akurat.                           | • Denda dapat disaring berdasarkan status (`belum_lunas`, `lunas`, `dihapuskan`).<br>• Penandaan lunas mencatat tanggal pembayaran.<br>• Penghapusan denda mengubah status menjadi `dihapuskan` dengan alasan wajib diisi tanpa menghapus baris dari database.                                                                                                                                   | Must      |
| FR-23 | Sebagai petugas, saya ingin melihat daftar member dengan label warna, agar mengetahui member yang perlu dihubungi.                                                      | • Hijau sedang meminjam, kuning H-1 hingga jatuh tempo, merah terlambat.<br>• Pinjaman yang diperpanjang memiliki label tambahan "diperpanjang".                                                                                                                                                                                                                                                 | Should    |
| FR-24 | Sebagai petugas, saya ingin melihat riwayat peminjaman seluruh member atau per member, agar dapat menelusuri transaksi.                                                 | • Dapat disaring per member dan rentang tanggal, dilengkapi paginasi.                                                                                                                                                                                                                                                                                                                            | Must      |
| FR-26 | Sebagai petugas, saya ingin melihat dashboard statistik, agar mengetahui kondisi perpustakaan secara ringkas.                                                           | • Menampilkan jumlah pinjaman aktif, keterlambatan, antrean hari ini, dan denda belum lunas.                                                                                                                                                                                                                                                                                                     | Should    |
| FR-27 | Sebagai petugas, saya ingin membuka laporan yang dapat dicetak, agar dapat diserahkan kepada pimpinan.                                                                  | • Laporan dapat disaring per rentang tanggal (tidak menghitung denda yang berstatus `dihapuskan`).<br>• Tampilan cetak rapi (Ctrl+P / Simpan sebagai PDF).                                                                                                                                                                                                                                       | Must      |

Ringkasan: 27 story, terdiri atas 22 Must dan 5 Should. Fitur Could (rating dan ulasan, kode QR) hanya dikerjakan apabila waktu mencukupi.

## 5. Definition of Done

Sebuah story dinyatakan **selesai** apabila:
1. Fitur berjalan dan seluruh acceptance criteria lolos pengujian.
2. Tampilan sesuai dengan desain UI/UX (HP untuk member, monitor untuk petugas).
3. Seluruh query menggunakan raw SQL dengan binding `?`.
4. Kode memiliki komentar singkat pada bagian yang penting.
5. Perubahan telah di-commit ke Git dengan pesan yang jelas.
6. Aplikasi telah diuji coba dan dicatat pada dokumen pengujian.
7. Pekerjaan dicatat pada catatan harian.
