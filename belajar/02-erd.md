# Hari 2: ERD (Entity Relationship Diagram)

Target: lu ngerti 6 konsep di bawah, latihan pakai kasus **klinik**, terus kerjain 3 soal Penugasan 2 sendiri.

ERD juga dasar buat database project perpus nanti, plus bahan tes lisan "query". Jadi bagian ini jangan diburu-buru.

---

## 1. ERD itu apa?

Kalau use case ngejawab "siapa bisa ngapain", ERD ngejawab: **data apa aja yang disimpan, dan gimana data itu saling nyambung.**

Nanti tiap entitas di ERD bakal jadi **tabel** di database.

## 2. Simbol notasi Chen (yang diminta soal 3)

| Simbol | Bentuk | Artinya | Contoh |
|---|---|---|---|
| **Entitas** | persegi panjang | "benda" yang datanya disimpan (kata benda) | Pasien, Dokter |
| **Atribut** | elips | ciri/kolom dari entitas | nama, tgl_lahir |
| **Atribut kunci (PK)** | elips, teks **digaris bawah** | atribut yang unik untuk tiap baris | id_pasien |
| **Relasi** | belah ketupat | hubungan antar entitas (kata kerja) | "memeriksa", "menulis" |
| **Garis** | garis lurus | penghubung + label kardinalitas (1, N, M) | |

## 3. Primary Key (PK) & Foreign Key (FK)

- **PK**: kolom yang nilainya **unik dan nggak boleh kosong**. Fungsinya kayak NIS di sekolah: nama siswa boleh kembar, NIS nggak boleh. Biasanya pakai `id_xxx`.
- **FK**: kolom di tabel A yang isinya **PK dari tabel B**. Inilah "kabel" yang nyambungin dua tabel.

Contoh: tabel `resep` punya kolom `id_dokter`. Kolom itu FK yang nunjuk ke `dokter.id_dokter`.

## 4. Kardinalitas (bagian terpenting)

Kardinalitas itu jawaban dari pertanyaan: **"satu X bisa punya berapa Y, dan satu Y bisa punya berapa X?"**

Selalu tanya **dua arah**. Ini triknya:

| Jenis | Arah 1 | Arah 2 | Contoh |
|---|---|---|---|
| **1 : 1** | 1 A punya 1 B | 1 B punya 1 A | 1 Pasien punya 1 Kartu Berobat |
| **1 : N** | 1 A punya **banyak** B | 1 B punya **1** A | 1 Dokter menulis banyak Resep, 1 Resep ditulis 1 Dokter |
| **M : N** | 1 A punya **banyak** B | 1 B punya **banyak** A | 1 Resep berisi banyak Obat, 1 Obat ada di banyak Resep |

**Cara naruh FK:**
- **1 : N**: FK ditaruh di sisi **N** (sisi "banyak"). Contoh: `id_dokter` ditaruh di tabel `resep`, bukan sebaliknya. Logikanya, satu resep cuma punya satu dokter, jadi muat di satu kolom.
- **M : N**: nggak bisa ditaruh di salah satu tabel. Harus bikin **tabel baru di tengah** (lihat bagian 5).
- **1 : 1**: FK boleh di salah satu sisi.

## 5. Entitas asosiatif (tabel perantara buat M:N)

Relasi M:N **wajib dipecah** jadi dua relasi 1:N lewat tabel di tengah.

```
Resep  M ──< berisi >── N  Obat

dipecah jadi:

Resep 1 ──── N  Detail_Resep  N ──── 1  Obat
                (id_resep FK, id_obat FK, jumlah, aturan_pakai)
```

Tabel perantara ini sering punya **atribut sendiri** yang nggak cocok ditaruh di Resep maupun Obat. Contohnya `jumlah`: jumlah obat X di resep Y. Itu bukan milik resep doang, bukan juga milik obat doang, tapi milik **pasangan** resep dan obat.

Di notasi Chen, entitas asosiatif digambar sebagai **persegi panjang yang di dalamnya ada belah ketupat**. Boleh juga digambar sebagai entitas biasa di tengah.

## 6. Transformasi ERD ke tabel relasional

Aturannya:
1. Tiap entitas jadi 1 tabel. Atributnya jadi kolom, PK-nya digaris bawahi.
2. Relasi 1:N: tambah kolom FK di tabel sisi N.
3. Relasi M:N: bikin tabel perantara berisi 2 FK (plus atribut relasinya).

Cara nulisnya:
```
dokter (id_dokter PK, nama, spesialis)
resep  (id_resep PK, tanggal, id_dokter FK → dokter)
```

---

## CONTOH LENGKAP: Klinik

Narasi: *Pasien bisa berobat berkali-kali. Tiap kunjungan, pasien diperiksa oleh satu dokter yang menulis satu resep. Satu dokter bisa menulis banyak resep. Satu resep bisa berisi banyak obat, dan satu obat bisa muncul di banyak resep. Tiap obat di resep dicatat jumlahnya.*

**Langkah 1: cari kata benda, itu calon entitas.**
Pasien, Dokter, Resep, Obat.

**Langkah 2: atribut dan PK.**
- Pasien (**id_pasien**, nama, tgl_lahir, alamat)
- Dokter (**id_dokter**, nama, spesialis)
- Resep (**id_resep**, tanggal)
- Obat (**id_obat**, nama_obat, harga)

**Langkah 3: relasi, tanya dua arah.**
- Pasien–Resep: 1 pasien punya banyak resep (berobat berkali-kali), 1 resep milik 1 pasien. Jadi **1:N**.
- Dokter–Resep: 1 dokter nulis banyak resep, 1 resep ditulis 1 dokter. Jadi **1:N**.
- Resep–Obat: 1 resep banyak obat, 1 obat di banyak resep. Jadi **M:N**, dan butuh **Detail_Resep** (+ jumlah).

**Langkah 4: tabel relasional.**
```
pasien       (id_pasien PK, nama, tgl_lahir, alamat)
dokter       (id_dokter PK, nama, spesialis)
obat         (id_obat PK, nama_obat, harga)
resep        (id_resep PK, tanggal, id_pasien FK, id_dokter FK)
detail_resep (id_detail PK, id_resep FK, id_obat FK, jumlah)
```

Perhatiin: `resep` punya 2 FK karena dia ada di sisi N dari 2 relasi 1:N.

---

## Kesalahan umum

1. Atribut ditempel ke relasi padahal milik entitas, atau sebaliknya.
2. M:N dibiarin tanpa tabel perantara. Ini bakal **dicoret** pas jadi tabel.
3. FK ditaruh di sisi yang salah pada 1:N (ditaruh di sisi "1").
4. Nama relasi pakai kata benda. Harusnya kata kerja: "meminjam", "mencatat", "memasok".
5. PK nggak digaris bawahi.
6. Kardinalitas cuma ditanya satu arah.

---

## LATIHAN (di kertas, ±15 menit)

*Toko online kecil: satu Kurir bisa mengantar banyak Pengiriman, tiap Pengiriman diantar satu Kurir. Satu Pengiriman bisa berisi banyak Paket, dan satu Paket cuma ada di satu Pengiriman. Satu Gudang menyimpan banyak Paket.*

1. Entitas apa aja? Tulis 3 atribut + PK masing-masing.
2. Tentuin kardinalitas tiap relasi, **pakai kalimat dua arah**.
3. Ada M:N nggak? (Jebakan: baca baik-baik.)
4. Tulis tabel relasionalnya: FK masuk ke tabel mana aja?

Kirim jawabannya ke gw. Kalau udah bener, baru lanjut ke tugas asli.

---

## TUGAS ASLI: Penugasan 2 (pertanyaan pemandu, jawab sendiri)

### Soal 1: Perpustakaan Digital
1. Tandai semua kata benda di kalimat pembuka **dan** aturan A, B, C yang datanya perlu disimpan. Itu entitas lu. (Aturan C nyebut satu entitas yang nggak ada di kalimat pembuka. Jangan sampai kelewat.)
2. Aturan A: Anggota–Buku itu M:N, dipecah lewat apa? Atribut apa yang cocok ditaruh di tabel perantara itu? (Petunjuk: apa yang beda-beda per buku dalam satu transaksi?)
3. Aturan B: Petugas–Peminjaman. Tanya dua arah. FK masuk ke tabel mana?
4. Aturan C: Kategori–Buku. Sama, tanya dua arah, FK-nya di mana?
5. "Pengembalian" itu entitas sendiri, atau cukup jadi atribut (`tgl_kembali`, `status`) di Peminjaman/Detail? Pilih, dan siapin alasannya.

### Soal 2: E-Commerce (wajib juga; bentuknya pertanyaan "manakah", tapi tetap gambar ERD + kasih alasan)
1. Buat tiap aturan A/B/C, tulis kardinalitasnya + **di tabel mana FK-nya**.
2. Kenapa `jumlah` dan `subtotal` ditaruh di Item_Pesanan, bukan di Pesanan atau Produk?
3. Tulis 1–2 kalimat "pernyataan ERD paling tepat" pakai kata-kata lu sendiri.

### Soal 3: Nilai Akademik
1. Entitas apa aja? Minimal 3 atribut + PK masing-masing.
2. Siswa–Mata Pelajaran: jenisnya apa? Butuh tabel perantara?
3. Guru–Mata Pelajaran: "tepat satu Guru", jadi FK di mana?
4. **Nilai**: ini entitas biasa, atau sebenarnya tabel perantara Siswa–Mapel? (Petunjuk: nilai_tugas/UTS/UAS itu milik siswanya doang, mapelnya doang, atau **pasangan** siswa+mapel?)
5. Gambar ERD Chen + tulis tabel relasionalnya (nilai tambah).

---

## Draw.io untuk ERD Chen

1. **+ Bentuk Lainnya** (kiri bawah), centang **Entity Relation**, terus Terapkan.
2. Shape yang dipakai: Entity (persegi), Attribute (elips), Key Attribute (elips bergaris bawah), Relationship (belah ketupat), Associative Entity.
3. Kardinalitas: kasih label teks **1 / N / M** di dekat ujung garis.
4. Simpan tiap soal di `penugasan-2/erd-1-perpustakaan.drawio`, `penugasan-2/erd-2-ecommerce.drawio`, dan `penugasan-2/erd-3-nilai-akademik.drawio`.
5. Biar rapi: sketsa di kertas dulu, baru pindahin ke draw.io.
