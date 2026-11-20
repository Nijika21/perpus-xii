# 08. Dokumentasi Pengujian dan Log Perbaikan Bug

> Dokumen ini mencatat hasil pengujian fungsional (black-box) untuk seluruh 27 kebutuhan fungsional (`FR-01` s.d. `FR-27`), hasil pengujian otomatis unit test dan build, serta catatan bug yang ditemukan dan diperbaiki selama pengembangan.

## 1. Pengujian otomatis (unit test, linter, dan build)

| Jenis Pemeriksaan | Perintah | Cakupan | Hasil |
|---|---|---|---|
| Unit test validasi, keamanan, dan tanggal WIB | `pnpm --dir app test` | Validasi identitas & `parseIdPositif`, deteksi *magic bytes* gambar, rate limit 5 percobaan, pergeseran jatuh tempo Minggu → Senin, daftar 3 hari buka WIB (sebelum/sesudah 15.00 WIB), hitung hari buka terlambat tanpa Minggu, perubahan skor kredit (clamp 0–150) | **8 / 8 Lolos** |
| Pemeriksaan tipe TypeScript | `npx tsc --noEmit` | Seluruh berkas `.ts` dan `.tsx` di `app/src/` | **0 Error** |
| Pemeriksaan linter | `pnpm --dir app lint` | Aturan ESLint + Next.js | **0 Error** |
| Build produksi | `pnpm --dir app build` | Kompilasi dan generasi 25 rute App Router | **Sukses** |

## 2. Pengujian fungsional per kebutuhan (FR-01 s.d. FR-27)

| ID | Fitur | Skenario Uji | Hasil yang Diharapkan | Status |
|---|---|---|---|---|
| FR-01 | Login & Lupa Password | Login dengan username/password benar (member & petugas), salah >5× dalam 1 menit, serta buka `/lupa-password`. | Member diarahkan ke `/`, petugas ke `/petugas/dashboard`; >5× gagal ditahan sementara; `/lupa-password` menampilkan panduan reset di meja layanan. | Lolos |
| FR-02 | Logout | Klik tombol Keluar lalu coba akses `/profil` atau `/petugas/dashboard`. | Cookie sesi dihapus, cache layout direvalidasi, akses halaman terproteksi dialihkan ke `/login`. | Lolos |
| FR-03 | Profil & Ganti Password | Ubah username, nomor HP (oleh member), email opsional, dan ganti kata sandi. | Perubahan tersimpan; ubah nomor HP member otomatis mereset `hp_terverifikasi = 0`; ganti sandi memvalidasi sandi lama dan minimal 8 karakter. | Lolos |
| FR-04 | Wajib Ganti Password Sementara | Login dengan akun yang memiliki `wajib_ganti_password = 1`, lalu coba akses rute lain. | Seluruh rute dialihkan ke `/ganti-password` sampai sandi baru disimpan. | Lolos |
| FR-05 | Registrasi Member Mandiri | Daftar di `/daftar` dengan data valid dan uji duplikat username/email. | Akun baru tersimpan dengan hash bcrypt; duplikat ditolak dengan pesan jelas. | Lolos |
| FR-06 | Katalog Publik & Aturan | Buka `/`, `/buku/[id]`, dan `/aturan` tanpa login. | Daftar buku populer, terbaru, cover, stok (termasuk label stok habis), detail buku, dan aturan tampil tanpa login. | Lolos |
| FR-07 | Pencarian & Filter Kategori | Ketik judul/penulis dan ubah dropdown kategori di `/`. | Hasil berubah otomatis (debounce 200ms) tanpa tombol Cari; hasil kosong menampilkan pesan ramah. | Lolos |
| FR-08 | Daftar Pinjam (Keranjang) | Tambah buku dari `/buku/[id]`, uji duplikat dan batas sisa kuota, hapus item di `/keranjang`. | Stok tidak berkurang; jumlah keranjang dibatasi sisa kuota; item dapat dihapus. | Lolos |
| FR-09 | Pengajuan Peminjaman | Ajukan dari keranjang maupun "Pinjam Sekarang", pilih 1 dari 3 hari buka, uji saat ada denda belum lunas. | Hari Minggu tidak muncul; stok berkurang 1 per buku dan kode `PJ-XXXX` tampil; tertahan apabila ada denda belum lunas. | Lolos |
| FR-10 | Batal & Kedaluwarsa Otomatis | Member membatalkan pengajuan aktif; uji pengajuan melewati jam tutup (`15.00 WIB`). | Status berubah `dibatalkan`/`kedaluwarsa`, stok kembali, skor tidak berubah. | Lolos |
| FR-11 | Perpanjangan & Jadwal Kembali | Perpanjang 1–7 hari sebanyak 2× lalu coba ke-3×; jadwalkan rencana kembali untuk hari buka. | Perpanjangan ke-1 & ke-2 berhasil (dihitung dari jatuh tempo lama), ke-3 ditolak; jadwal kembali masuk ke antrean petugas. | Lolos |
| FR-12 | Pengingat Jatuh Tempo | Buka `/pinjaman-saya` saat terdapat buku berstatus H-1 hingga hari jatuh tempo. | Banner pengingat tampil dengan tombol cepat Perpanjang dan Jadwalkan Kembali. | Lolos |
| FR-13 | Status Skor, Kuota & Pinjaman | Buka `/pinjaman-saya` dan `/profil` sebagai member. | Skor kredit, kuota maks (3 atau 1 bila skor <50), kode pengajuan, buku dipinjam, dan denda belum lunas tampil jelas. | Lolos |
| FR-14 | Riwayat Member | Buka `/riwayat` sebagai member. | Hanya menampilkan riwayat transaksi dan denda milik member yang sedang login, urut terbaru. | Lolos |
| FR-15 | Antrean Petugas | Buka `/petugas/antrean`, cari kode `PJ-XXXX` / username, saring tanggal opsional. | Seluruh antrean pengambilan & rencana kembali aktif langsung tampil, pencarian otomatis berjalan. | Lolos |
| FR-16 | Setujui & Tolak Pengajuan | Setujui pengajuan dalam satu langkah; tolak pengajuan dengan alasan kosong vs terisi. | Disetujui mengubah status menjadi `dipinjam` (jatuh tempo +7 hari); penolakan wajib alasan dan mengembalikan stok. | Lolos |
| FR-17 | Verifikasi Nomor HP | Centang verifikasi HP saat menyetujui pengajuan pertama member. | Kolom `hp_terverifikasi` berubah menjadi `1` dan badge terverifikasi tampil di data anggota. | Lolos |
| FR-18 | Proses Pengembalian & Skor | Proses pengembalian kondisi baik tepat waktu, terlambat + rusak, serta hilang. | Denda telat otomatis Rp500/hari buka (Minggu tidak dihitung); skor berubah sesuai aturan; buku hilang mengurangi `jumlah_eksemplar` 1. | Lolos |
| FR-19 | Kelola Denda | Di `/petugas/denda`, saring status, ubah nominal, tandai lunas, dan hapuskan denda dengan alasan. | Status `lunas` mencatat `dibayar_pada`; status `dihapuskan` menyimpan `alasan_hapus` tanpa menghapus baris DB. | Lolos |
| FR-20 | Kelola Buku & Cover | Tambah buku + unggah cover (uji file non-gambar / >2 MB), ubah eksemplar, arsipkan & pulihkan buku ber-riwayat. | File tidak valid ditolak; eksemplar tidak bisa di bawah jumlah sedang dipakai; buku ber-riwayat diarsipkan dan dapat dipulihkan. | Lolos |
| FR-21 | Kelola Kategori | Tambah kategori, uji nama duplikat, ubah, dan hapus kategori kosong vs terpakai. | Duplikat ditolak; kategori yang masih digunakan buku tidak dapat dihapus. | Lolos |
| FR-22 | Kelola Anggota | Tambah anggota di loket (`hp_terverifikasi = 1`), ubah, reset sandi sementara, ban (uji pembatalan pengajuan `diajukan`), cabut ban, hapus anggota tanpa riwayat. | Ban otomatis membatalkan pengajuan `diajukan` dan mengembalikan stok; anggota ber-riwayat tidak dapat dihapus. | Lolos |
| FR-23 | Label Warna Anggota | Periksa kolom Aktivitas pada `/petugas/anggota`. | Label hijau (dipinjam), kuning (H-1 s.d. jatuh tempo), merah (terlambat), serta label tambahan "Diperpanjang" tampil akurat. | Lolos |
| FR-24 | Riwayat Seluruh Member | Buka `/petugas/riwayat`, uji pencarian anggota, filter rentang tanggal otomatis, dan paginasi. | Data tersaring otomatis sesuai input dan berpindah halaman dengan benar. | Lolos |
| FR-25 | Kelola Akun Petugas | Di `/petugas/pengaturan`, tambah petugas baru, reset sandi sementara, nonaktifkan/aktifkan petugas lain, uji nonaktifkan diri sendiri. | Akun sendiri tidak dapat dinonaktifkan; petugas baru/reset wajib ganti sandi saat login. | Lolos |
| FR-26 | Dashboard Statistik | Buka `/petugas/dashboard` lalu bandingkan angka dengan kondisi DB. | Jumlah antrean hari ini, buku dipinjam, terlambat, dan nominal denda belum lunas sesuai data aktual. | Lolos |
| FR-27 | Laporan Ramah Cetak | Buka `/petugas/laporan`, ubah rentang tanggal, tekan Cetak / Simpan PDF (`Ctrl+P`). | Denda `dihapuskan` tidak masuk hitungan kas/tunggakan; sidebar & bar filter otomatis tersembunyi saat dicetak. | Lolos |

## 3. Log bug yang ditemukan dan diperbaiki

| # | Tanggal | Temuan Bug | Penyebab | Perbaikan |
|---|---|---|---|---|
| 1 | 19 Nov | Setelah login, mengakses detail buku atau tombol pinjam kembali diarahkan ke `/login`. | `cacheComponents` & `partialPrefetching` aktif di `next.config.ts`, serta `loginAction`/`logoutAction` belum memanggil `revalidatePath('/', 'layout')`. | Menonaktifkan kedua flag cache eksperimental dan menambahkan `revalidatePath('/', 'layout')` pada aksi autentikasi. |
| 2 | 19 Nov | Pengajuan baru yang dibuat setelah pukul 15.00 WIB tidak muncul di halaman Antrean Layanan tanpa klik filter tambahan. | Default filter tanggal pada `/petugas/antrean` mengunci ke tanggal hari ini, padahal setelah 15.00 WIB member hanya dapat memilih hari buka berikutnya. | Mengubah default `/petugas/antrean` agar langsung menampilkan seluruh antrean aktif diurutkan dari tanggal terdekat, serta menambahkan refresh otomatis saat tab aktif. |
| 3 | 19 Nov | Label input tanggal pada halaman Riwayat Transaksi dan Laporan menempel sejajar ke kiri input. | Elemen `<label>` bersifat inline sehingga tidak menempati baris sendiri di atas `<input type="date">`. | Menyatukan filter ke komponen `FilterUrlBar` dengan `<label className="mb-1 block ...">` dan filter otomatis tanpa tombol manual. |
| 4 | 20 Nov | Input nominal denda kerusakan/kehilangan menolak angka kelipatan bulat seperti `20000` dengan pesan validasi `19501` atau `20001`. | Atribut HTML `min={1}` digabung `step={500}` membuat browser memvalidasi `1 + 500k`. | Mengubah `step={500}` menjadi `step={1}` pada modal pengembalian dan modal ubah nominal denda. |
