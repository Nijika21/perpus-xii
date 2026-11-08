# Tes Pemahaman ERD (latihan tes lisan)

Jawab pakai kata-kata sendiri, tanpa AI. Tulis jawaban lu di bawah tiap pertanyaan.

---

## 1. Posisi FK di relasi 1:N

**Konteks:** Di ERD perpus (soal 1), aturan B bilang: *"Setiap transaksi Peminjaman dicatat oleh seorang Petugas, satu Petugas dapat melayani banyak Peminjaman."* Di tabel lu, kolom `id_petugas` ditaruh di tabel **Peminjaman**.

**Pertanyaan:** Kenapa `id_petugas` ditaruh di tabel Peminjaman, bukan kolom `id_peminjaman` ditaruh di tabel Petugas?
*(Petunjuk: bayangin satu petugas udah ngelayanin 50 peminjaman. Kalau FK-nya di tabel Petugas, kolomnya mau diisi apa?)*

Jawaban:

---

## 2. Pengembalian nyambung ke mana

**Konteks:** Di ERD perpus lu, entitas **Pengembalian** (tgl_kembali, kondisi_buku, denda) dihubungin ke **Detail_Peminjaman** dengan relasi 1:1 "Dikembalikan", bukan ke **Peminjaman**.

**Pertanyaan:** Kenapa ke Detail_Peminjaman? Apa yang jadi masalah kalau Pengembalian dihubungin ke Peminjaman?
*(Petunjuk: satu peminjaman bisa berisi 3 buku. Apa ketiganya pasti dikembaliin di hari yang sama, dengan kondisi yang sama?)*

Jawaban:

---

## 3. Kenapa Nilai jadi entitas asosiatif

**Konteks:** Di ERD nilai akademik (soal 3), Siswa dan Mata_Pelajaran itu M:N, dan di tengahnya ada **Nilai** (id_siswa, id_mapel, nilai_tugas, nilai_uts, nilai_uas, nilai_akhir).

**Pertanyaan:** Kenapa Nilai harus jadi entitas asosiatif? Kenapa `nilai_uts` nggak bisa ditaruh langsung di tabel Siswa aja?
*(Petunjuk: satu siswa punya berapa nilai UTS kalau dia ikut 10 mapel?)*

Jawaban:

---

## 4. Kalau M:N nggak dipecah

**Konteks:** Di e-commerce (soal 2), Pesanan dan Produk itu M:N, dan dipecah lewat tabel **Item_Pesanan** (id_pesanan, id_produk, jumlah, subtotal).

**Pertanyaan:** Kalau Item_Pesanan nggak ada dan Pesanan–Produk dibiarin M:N langsung, apa yang bakal gagal waktu dijadiin tabel database?
*(Petunjuk: coba taruh `id_produk` di tabel Pesanan. Pesanan isi 4 produk, kolomnya gimana?)*

Jawaban:

---

## 5. FK ada di mana

**Konteks:** Tiap file ERD lu punya dua bagian: **ERD notasi Chen** (persegi, elips, belah ketupat) dan **skema relasional** (tabel dengan kolom PK/FK). Di bagian Chen, nggak ada elips `id_anggota` di entitas Peminjaman. Di bagian tabel, `id_anggota` muncul sebagai FK.

**Pertanyaan:** FK itu bagian dari ERD Chen atau skema relasional? Kenapa di Chen nggak digambar?
*(Petunjuk: di Chen, hubungan antar entitas udah ditunjukin pakai apa?)*

Jawaban:

---

## Bonus: crow's foot

**Pertanyaan:** Petugas–Peminjaman di soal 1. Petugas baru boleh belum pernah melayani peminjaman, tapi tiap peminjaman wajib dicatat tepat satu petugas. Simbol apa yang dipasang di ujung Petugas, dan apa di ujung Peminjaman?

Jawaban:
