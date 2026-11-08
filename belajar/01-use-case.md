# Hari 1: Use Case Diagram

Target hari ini: lu ngerti 5 hal di bawah, latihan pakai kasus **kantin**, lalu kerjain tugas use case perpus sendiri (sketsa di kertas dulu).

---

## 1. Use case diagram itu apa?

Gambar yang ngejawab satu pertanyaan: **siapa bisa ngapain di sistem ini?**

Diagram ini nggak ngomongin *gimana caranya* (itu tugas activity dan sequence diagram). Isinya cuma *siapa* dan *apa*.

## 2. Lima simbol yang wajib lu hafal

| Simbol | Bentuk | Artinya |
|---|---|---|
| **Actor** | orang-orangan lidi | Siapa pun yang **pakai** sistem dari luar (orang, atau sistem lain) |
| **Use Case** | oval | Satu **aksi/fitur** yang dilakukan actor. Namanya pakai **kata kerja**: "Pesan Makanan", bukan "Makanan" |
| **System Boundary** | kotak besar | Batas sistem. Semua use case **di dalam** kotak, actor **di luar** kotak |
| **Association** | garis lurus biasa | "Actor ini bisa melakukan use case ini" |
| **Include / Extend** | garis putus-putus + panah | Hubungan antar use case (lihat bagian 3) |

## 3. Include vs Extend (bagian yang paling sering salah)

### `<<include>>` = WAJIB
Use case A **selalu** butuh B. Kalau nggak ada B, A nggak bisa jalan.

- Contoh kantin: "Bayar Pesanan" **selalu** butuh "Hitung Total".
- Arah panah: dari **A (yang butuh)** ke **B (yang dibutuhin)**.

```
(Bayar Pesanan) - - - <<include>> - - -> (Hitung Total)
```

Cara ingat: *"A **termasuk** B di dalamnya."*

### `<<extend>>` = KADANG-KADANG (kondisional)
Use case B **cuma terjadi kalau ada kondisi tertentu** pas A berjalan.

- Contoh kantin: "Pakai Voucher" cuma terjadi **kalau** pembeli punya voucher, waktu "Bayar Pesanan".
- Arah panah: dari **B (yang opsional)** ke **A (yang utama)**. Arahnya **kebalik** dari include!

```
(Pakai Voucher) - - - <<extend>> - - -> (Bayar Pesanan)
```

Cara ingat: *"B **memperluas** A, tapi cuma kadang-kadang."*

### Tes cepat
Tanya ke diri sendiri: **"Apa A selalu butuh B?"**
- Selalu → include, panah A → B
- Cuma kalau ada kondisi tertentu → extend, panah B → A

### Soal Login (ini jebakan klasik)
Kalau narasinya bilang "sebelum X, user **harus** login dulu", berarti X **selalu** butuh Login. Coba tentuin sendiri itu include atau extend, terus arahnya ke mana.

## 4. Contoh lengkap: Sistem Kantin Sekolah

Narasi: *Pembeli bisa lihat menu dan memesan makanan. Sebelum memesan, pembeli harus login. Saat bayar, total selalu dihitung otomatis, dan kalau punya voucher pembeli bisa pakai voucher. Penjual mengelola menu (tambah, ubah, hapus).*

**Actor:** Pembeli, Penjual

**Use case:**
- Pembeli: Lihat Menu, Pesan Makanan, Bayar Pesanan, Login
- Penjual: Login, Kelola Menu (bisa dipecah jadi Tambah/Ubah/Hapus Menu)

**Relasi:**
- Pesan Makanan → `<<include>>` → Login *(harus login dulu = wajib)*
- Bayar Pesanan → `<<include>>` → Hitung Total *(selalu)*
- Pakai Voucher → `<<extend>>` → Bayar Pesanan *(kalau punya voucher aja)*
- Tambah / Ubah / Hapus Menu bisa jadi `<<extend>>` ke Kelola Menu *(penjual milih salah satu)*. Ini cara yang umum dipakai di SMK.

```
         ┌──────────────── Sistem Kantin ────────────────┐
         │                                                │
 Pembeli ─── (Lihat Menu)                                 │
    │    │                                                │
    ├─────── (Pesan Makanan) - -include- -> (Login) ─────────── Penjual
    │    │                                     ▲          │       │
    └─────── (Bayar Pesanan) - -include- -> (Hitung Total)│       │
         │        ▲                                       │       │
         │        └- -extend- - (Pakai Voucher)           │       │
         │                                                │       │
         │   (Kelola Menu) ───────────────────────────────────────┘
         │      ▲  ▲  ▲                                   │
         │      extend dari (Tambah Menu), (Ubah Menu), (Hapus Menu)
         └────────────────────────────────────────────────┘
```

Catatan: Login boleh dihubungin langsung ke actor (garis association), boleh juga cuma lewat include. Dua-duanya umum dipakai. Yang penting **konsisten**.

## 5. Kesalahan umum (guru biasanya motong nilai di sini)

1. Actor ditaruh di **dalam** kotak boundary. Salah, actor harus di luar.
2. Nama use case pakai kata benda ("Buku"). Salah, harus kata kerja ("Kelola Buku").
3. Association dikasih panah. Pakai garis lurus biasa aja.
4. Arah panah extend kebalik.
5. Use case nyambung ke use case pakai garis lurus. Antar use case harus include/extend (putus-putus + label).
6. Semua hal dijadiin include. Pikirin dulu: wajib atau kondisional?

---

## LATIHAN (kerjain di kertas, ±15 menit)

Narasi: *Di aplikasi parkir sekolah, Siswa bisa lihat slot parkir kosong dan booking slot. Untuk booking, siswa harus login. Kalau siswa telat keluar dari jam booking, sistem nambahin biaya tambahan. Satpam bisa mengelola data slot dan mencatat kendaraan masuk.*

Jawab:
1. Actor-nya siapa aja?
2. Use case tiap actor apa aja?
3. Mana yang include, mana yang extend? Tulis arah panahnya.
4. Gambar di kertas.

Foto atau ketik jawaban lu, kirim ke gw, nanti gw koreksi.

---

## TUGAS ASLI: Use Case Perpustakaan

Baca lagi PDF "Tugas Use Case Diagram". Pakai pertanyaan pemandu ini (jawab sendiri):

1. Ada berapa actor? Siapa aja?
2. Coret-coret: tiap kalimat di narasi yang ada **kata kerjanya**, itu calon use case. Tulis semua.
3. "Sebelum meminjam buku, siswa harus login". Ini include atau extend? Arahnya?
4. "Apabila terlambat... harus membayar denda". Kata "apabila" itu petunjuk. Include atau extend? Nyambung ke use case yang mana?
5. Petugas "menambahkan, mengubah, dan menghapus data buku". Mau lu bikin 1 use case "Kelola Data Buku" + 3 extend, atau gimana? Pilih, dan siapin alasannya.
6. Petugas perlu login juga nggak? (Logikanya iya, walaupun narasi nggak bilang.)

Sketsa di kertas, kirim ke gw. Kalau udah bener baru kita pindahin ke draw.io (gw ajarin step-by-step).

---

## Draw.io: persiapan (5 menit)

1. Buka **https://app.diagrams.net** (atau install desktop: `winget install JGraph.Draw`).
2. Pilih "Device" untuk simpan file di laptop, lalu "Create New Diagram" → Blank.
3. Kiri bawah klik **"+ More Shapes"**, centang **UML**, Apply.
4. Shape yang dipakai dari panel UML: **Actor**, **Ellipse** (use case), kotak biasa (boundary).
5. Garis include/extend: tarik garis, terus di panel kanan ubah jadi **dashed** dan kasih label `<<include>>` / `<<extend>>`.
6. Simpan di folder project ini, nama `use-case-perpustakaan.drawio`. Export PNG: File → Export as → PNG.
