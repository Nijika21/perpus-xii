-- =====================================================================
-- Database Sistem Perpustakaan (perpus_xii)
-- DBMS   : MariaDB 10.4 (kompatibel MySQL 8)
-- Engine : InnoDB (mendukung foreign key dan transaksi)
-- Charset: utf8mb4
-- Rincian setiap kolom: docs/04-database.md
-- =====================================================================

DROP DATABASE IF EXISTS perpus_xii;
CREATE DATABASE perpus_xii CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE perpus_xii;

-- ---------------------------------------------------------------------
-- 1. pengguna: akun member dan petugas (dibedakan oleh kolom role)
-- ---------------------------------------------------------------------
CREATE TABLE pengguna (
  id_pengguna          INT UNSIGNED     NOT NULL AUTO_INCREMENT,
  username             VARCHAR(30)      NOT NULL,
  no_hp                VARCHAR(15)      NOT NULL,
  email                VARCHAR(100)     NULL DEFAULT NULL COMMENT 'opsional, untuk reset password mandiri via email',
  password             VARCHAR(255)     NOT NULL COMMENT 'hash bcrypt',
  role                 ENUM('member','petugas') NOT NULL DEFAULT 'member',
  skor                 TINYINT UNSIGNED NOT NULL DEFAULT 100 COMMENT 'skor kredit 0-150, hanya dipakai member',
  hp_terverifikasi     TINYINT(1)       NOT NULL DEFAULT 0,
  wajib_ganti_password TINYINT(1)       NOT NULL DEFAULT 0 COMMENT '1 = sedang memakai password sementara',
  token_reset          VARCHAR(64)      NULL DEFAULT NULL COMMENT 'hash token reset password via email',
  reset_kedaluwarsa    DATETIME         NULL DEFAULT NULL COMMENT 'batas waktu token reset password',
  status               ENUM('aktif','diban','nonaktif') NOT NULL DEFAULT 'aktif',
  dibuat_pada          DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP,
  diubah_pada          DATETIME         NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_pengguna),
  UNIQUE KEY uq_pengguna_username (username),
  UNIQUE KEY uq_pengguna_email (email),
  CONSTRAINT ck_pengguna_skor CHECK (skor <= 150)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 2. kategori
-- ---------------------------------------------------------------------
CREATE TABLE kategori (
  id_kategori   INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nama_kategori VARCHAR(50)  NOT NULL,
  PRIMARY KEY (id_kategori),
  UNIQUE KEY uq_kategori_nama (nama_kategori)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 3. buku
-- ---------------------------------------------------------------------
CREATE TABLE buku (
  id_buku          INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  id_kategori      INT UNSIGNED      NOT NULL,
  judul            VARCHAR(150)      NOT NULL,
  penulis          VARCHAR(100)      NOT NULL,
  penerbit         VARCHAR(100)      NULL,
  tahun_terbit     YEAR              NULL,
  sinopsis         TEXT              NULL,
  cover            VARCHAR(255)      NULL COMMENT 'path berkas gambar cover',
  jumlah_eksemplar SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  stok_tersedia    SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  diarsipkan       TINYINT(1)        NOT NULL DEFAULT 0 COMMENT '1 = disembunyikan dari katalog, riwayat tetap ada',
  dibuat_pada      DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  diubah_pada      DATETIME          NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_buku),
  KEY idx_buku_judul (judul),
  CONSTRAINT fk_buku_kategori FOREIGN KEY (id_kategori)
    REFERENCES kategori (id_kategori) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT ck_buku_stok CHECK (stok_tersedia <= jumlah_eksemplar)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 4. keranjang: daftar pinjam member (pemecah relasi M:N pengguna-buku)
-- ---------------------------------------------------------------------
CREATE TABLE keranjang (
  id_pengguna     INT UNSIGNED NOT NULL,
  id_buku         INT UNSIGNED NOT NULL,
  ditambahkan_pada DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_pengguna, id_buku),
  CONSTRAINT fk_keranjang_pengguna FOREIGN KEY (id_pengguna)
    REFERENCES pengguna (id_pengguna) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_keranjang_buku FOREIGN KEY (id_buku)
    REFERENCES buku (id_buku) ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 5. pengajuan: satu kali klik "Ajukan" (bisa berisi beberapa buku)
-- ---------------------------------------------------------------------
CREATE TABLE pengajuan (
  id_pengajuan   INT UNSIGNED NOT NULL AUTO_INCREMENT,
  kode_pengajuan VARCHAR(10)  NOT NULL COMMENT 'format PJ-NNNN',
  id_member      INT UNSIGNED NOT NULL COMMENT 'pengguna dengan role member',
  tanggal_ambil  DATE         NOT NULL,
  status         ENUM('diajukan','disetujui','ditolak','dibatalkan','kedaluwarsa') NOT NULL DEFAULT 'diajukan',
  alasan_tolak   VARCHAR(255) NULL,
  id_petugas     INT UNSIGNED NULL COMMENT 'petugas yang menyetujui/menolak',
  diajukan_pada  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  diproses_pada  DATETIME     NULL,
  PRIMARY KEY (id_pengajuan),
  UNIQUE KEY uq_pengajuan_kode (kode_pengajuan),
  KEY idx_pengajuan_antrean (tanggal_ambil, status),
  CONSTRAINT fk_pengajuan_member FOREIGN KEY (id_member)
    REFERENCES pengguna (id_pengguna) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_pengajuan_petugas FOREIGN KEY (id_petugas)
    REFERENCES pengguna (id_pengguna) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 6. peminjaman: satu buku di dalam satu pengajuan
-- ---------------------------------------------------------------------
CREATE TABLE peminjaman (
  id_peminjaman       INT UNSIGNED     NOT NULL AUTO_INCREMENT,
  id_buku             INT UNSIGNED     NOT NULL,
  id_pengajuan        INT UNSIGNED     NOT NULL,
  status              ENUM('diajukan','dipinjam','dikembalikan','batal') NOT NULL DEFAULT 'diajukan',
  tanggal_pinjam      DATE             NULL,
  jatuh_tempo         DATE             NULL,
  jumlah_perpanjangan TINYINT UNSIGNED NOT NULL DEFAULT 0,
  rencana_kembali     DATE             NULL DEFAULT NULL COMMENT 'tanggal rencana pengembalian yang diajukan member via aplikasi',
  tanggal_kembali     DATE             NULL,
  kondisi             ENUM('baik','rusak','hilang') NULL,
  perubahan_skor      TINYINT          NULL COMMENT 'perubahan skor kredit saat pengembalian, contoh -5',
  PRIMARY KEY (id_peminjaman),
  UNIQUE KEY uq_peminjaman_pengajuan_buku (id_pengajuan, id_buku),
  KEY idx_peminjaman_jatuh_tempo (status, jatuh_tempo),
  KEY idx_peminjaman_rencana_kembali (status, rencana_kembali),
  CONSTRAINT fk_peminjaman_pengajuan FOREIGN KEY (id_pengajuan)
    REFERENCES pengajuan (id_pengajuan) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_peminjaman_buku FOREIGN KEY (id_buku)
    REFERENCES buku (id_buku) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT ck_peminjaman_perpanjangan CHECK (jumlah_perpanjangan <= 2)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 7. denda: maksimal satu denda per jenis untuk setiap peminjaman
-- ---------------------------------------------------------------------
CREATE TABLE denda (
  id_denda      INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_peminjaman INT UNSIGNED NOT NULL,
  jenis         ENUM('telat','rusak','hilang') NOT NULL,
  nominal       INT UNSIGNED NOT NULL COMMENT 'rupiah',
  status        ENUM('belum_lunas','lunas','dihapuskan') NOT NULL DEFAULT 'belum_lunas',
  alasan_hapus  VARCHAR(255) NULL DEFAULT NULL COMMENT 'wajib diisi apabila status dihapuskan',
  dibuat_pada   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  dibayar_pada  DATETIME     NULL,
  PRIMARY KEY (id_denda),
  UNIQUE KEY uq_denda_peminjaman_jenis (id_peminjaman, jenis),
  CONSTRAINT fk_denda_peminjaman FOREIGN KEY (id_peminjaman)
    REFERENCES peminjaman (id_peminjaman) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT ck_denda_nominal CHECK (nominal > 0)
) ENGINE=InnoDB;

-- =====================================================================
-- DATA AWAL
-- Akun member contoh hanya untuk demo; di-ban sebelum aplikasi dipakai nyata.
--   admin  / admin123    (petugas)
--   rina, budi, sari, dimas / member123  (member)
-- =====================================================================

INSERT INTO pengguna (id_pengguna, username, no_hp, email, password, role, skor, hp_terverifikasi, wajib_ganti_password, status, dibuat_pada) VALUES
(1, 'admin', '081200000001', 'admin@ganiworks.my.id', '$2b$10$naMXeNkJLcOcASgFS8HDgOqTftmdoF5oBoJixhkxbz2Ih.fpQ9h8q', 'petugas', 100, 1, 0, 'aktif', '2026-09-28 08:00:00'),
(2, 'rina',  '081234560001', 'rina@example.com',      '$2y$12$VqMdaSMH6XpERWcqlOkfpOoQVVQEjFVyRJBv.bdjLQDD2LCF70ACu', 'member', 105, 1, 0, 'aktif', '2026-10-03 19:12:00'),
(3, 'budi',  '081234560002', 'budi@example.com',      '$2y$12$VqMdaSMH6XpERWcqlOkfpOoQVVQEjFVyRJBv.bdjLQDD2LCF70ACu', 'member',  95, 1, 0, 'aktif', '2026-10-05 16:40:00'),
(4, 'sari',  '081234560003', NULL,                    '$2y$12$VqMdaSMH6XpERWcqlOkfpOoQVVQEjFVyRJBv.bdjLQDD2LCF70ACu', 'member',  45, 1, 0, 'aktif', '2026-09-30 10:05:00'),
(5, 'dimas', '081234560004', NULL,                    '$2y$12$VqMdaSMH6XpERWcqlOkfpOoQVVQEjFVyRJBv.bdjLQDD2LCF70ACu', 'member', 100, 0, 0, 'aktif', '2026-11-01 20:31:00');

INSERT INTO kategori (id_kategori, nama_kategori) VALUES
(1, 'Novel'),
(2, 'Sastra Indonesia'),
(3, 'Pengembangan Diri'),
(4, 'Teknologi');

-- stok_tersedia = jumlah_eksemplar - buku yang sedang diajukan/dipinjam
INSERT INTO buku (id_buku, id_kategori, judul, penulis, penerbit, tahun_terbit, sinopsis, cover, jumlah_eksemplar, stok_tersedia) VALUES
(1,  1, 'Laskar Pelangi', 'Andrea Hirata', 'Bentang Pustaka', 2005, 'Kisah sepuluh anak di Belitung yang bersekolah di sekolah yang hampir ditutup.', '/uploads/covers/laskar-pelangi.jpg', 3, 2),
(2,  1, 'Negeri 5 Menara', 'Ahmad Fuadi', 'Gramedia Pustaka Utama', 2009, 'Perjalanan seorang santri di pondok pesantren bersama lima sahabatnya.', '/uploads/covers/negeri-5-menara.jpg', 2, 1),
(3,  1, 'Pulang', 'Tere Liye', 'Republika', 2015, 'Kisah seorang anak desa yang tumbuh di dunia keras dan mencari makna pulang.', '/uploads/covers/pulang.jpg', 2, 2),
(4,  1, 'Hujan', 'Tere Liye', 'Gramedia Pustaka Utama', 2016, 'Cerita tentang persahabatan, cinta, dan kehilangan di masa depan.', '/uploads/covers/hujan.jpg', 2, 2),
(5,  1, 'Laut Bercerita', 'Leila S. Chudori', 'Kepustakaan Populer Gramedia', 2017, 'Kisah para aktivis mahasiswa dan keluarga yang ditinggalkan.', '/uploads/covers/laut-bercerita.jpg', 2, 1),
(6,  2, 'Bumi Manusia', 'Pramoedya Ananta Toer', 'Hasta Mitra', 1980, 'Kisah Minke, pemuda pribumi pada masa kolonial Hindia Belanda.', '/uploads/covers/bumi-manusia.jpg', 2, 2),
(7,  2, 'Ronggeng Dukuh Paruk', 'Ahmad Tohari', 'Gramedia Pustaka Utama', 1982, 'Kisah seorang ronggeng di sebuah dukuh kecil di Banyumas.', '/uploads/covers/ronggeng-dukuh-paruk.jpg', 1, 1),
(8,  3, 'Filosofi Teras', 'Henry Manampiring', 'Penerbit Buku Kompas', 2018, 'Pengenalan filsafat Stoa untuk menghadapi kehidupan sehari-hari.', '/uploads/covers/filosofi-teras.jpg', 3, 3),
(9,  3, 'Atomic Habits', 'James Clear', 'Gramedia Pustaka Utama', 2019, 'Cara membangun kebiasaan baik melalui perubahan kecil.', '/uploads/covers/atomic-habits.jpg', 2, 1),
(10, 3, 'Sebuah Seni untuk Bersikap Bodo Amat', 'Mark Manson', 'Grasindo', 2018, 'Ajakan untuk memilih hal yang benar-benar penting dalam hidup.', '/uploads/covers/sebuah-seni-untuk-bersikap-bodo-amat.jpg', 2, 1),
(11, 4, 'The Origin of Species', 'Charles Darwin', 'Gramedia Pustaka Utama', 2009, 'Karya ilmiah klasik Charles Darwin (terbit pertama 1859) yang memaparkan teori evolusi biologis melalui mekanisme seleksi alam dan adaptasi spesies.', '/uploads/covers/the-origin-of-species.jpg', 1, 0);

INSERT INTO keranjang (id_pengguna, id_buku, ditambahkan_pada) VALUES
(2, 4, '2026-11-02 21:10:00');

-- Riwayat contoh Oktober-November 2026. Transaksi aktif (7, 8, 9) menggunakan tanggal relatif terhadap CURDATE() agar selalu relevan saat demo.
INSERT INTO pengajuan (id_pengajuan, kode_pengajuan, id_member, tanggal_ambil, status, alasan_tolak, id_petugas, diajukan_pada, diproses_pada) VALUES
(1, 'PJ-3301', 4, '2026-10-02', 'disetujui',  NULL, 1,    '2026-10-01 18:20:00', '2026-10-02 10:05:00'),
(2, 'PJ-1042', 2, '2026-10-06', 'disetujui',  NULL, 1,    '2026-10-05 20:02:00', '2026-10-06 13:41:00'),
(3, 'PJ-2187', 3, '2026-10-08', 'disetujui',  NULL, 1,    '2026-10-07 19:15:00', '2026-10-08 09:30:00'),
(4, 'PJ-3456', 4, '2026-10-13', 'disetujui',  NULL, 1,    '2026-10-12 17:48:00', '2026-10-13 11:22:00'),
(5, 'PJ-8001', 2, '2026-10-21', 'dibatalkan', NULL, NULL, '2026-10-20 16:05:00', '2026-10-20 21:37:00'),
(6, 'PJ-3990', 4, '2026-10-22', 'disetujui',  NULL, 1,    '2026-10-21 19:50:00', '2026-10-22 14:10:00'),
(7, 'PJ-6033', 2, DATE_SUB(CURDATE(), INTERVAL 11 DAY), 'disetujui', NULL, 1, DATE_SUB(NOW(), INTERVAL 12 DAY), DATE_SUB(NOW(), INTERVAL 11 DAY)),
(8, 'PJ-5120', 3, DATE_SUB(CURDATE(), INTERVAL 9 DAY),  'disetujui', NULL, 1, DATE_SUB(NOW(), INTERVAL 10 DAY), DATE_SUB(NOW(), INTERVAL 9 DAY)),
(9, 'PJ-7415', 5, CURDATE(),                            'diajukan',  NULL, NULL, DATE_SUB(NOW(), INTERVAL 1 DAY), NULL);

INSERT INTO peminjaman (id_peminjaman, id_pengajuan, id_buku, status, tanggal_pinjam, jatuh_tempo, jumlah_perpanjangan, rencana_kembali, tanggal_kembali, kondisi, perubahan_skor) VALUES
(1,  1, 6,  'dikembalikan', '2026-10-02', '2026-10-09', 0, NULL,      '2026-10-08', 'hilang', -25),
(2,  2, 1,  'dikembalikan', '2026-10-06', '2026-10-13', 0, NULL,      '2026-10-12', 'baik',     5),
(3,  3, 8,  'dikembalikan', '2026-10-08', '2026-10-15', 0, NULL,      '2026-10-17', 'baik',    -5),
(4,  4, 3,  'dikembalikan', '2026-10-13', '2026-10-20', 0, NULL,      '2026-10-19', 'hilang', -25),
(5,  5, 7,  'batal',        NULL,         NULL,         0, NULL,      NULL,         NULL,       NULL),
(6,  6, 4,  'dikembalikan', '2026-10-22', '2026-10-29', 0, NULL,      '2026-10-30', 'baik',    -5),
(7,  7, 9,  'dipinjam',     DATE_SUB(CURDATE(), INTERVAL 11 DAY), DATE_ADD(CURDATE(), INTERVAL 1 DAY), 1, CURDATE(), NULL, NULL, NULL),
(8,  8, 2,  'dipinjam',     DATE_SUB(CURDATE(), INTERVAL 9 DAY),  DATE_SUB(CURDATE(), INTERVAL 2 DAY), 0, NULL,      NULL, NULL, NULL),
(9,  8, 5,  'dipinjam',     DATE_SUB(CURDATE(), INTERVAL 9 DAY),  DATE_SUB(CURDATE(), INTERVAL 2 DAY), 0, NULL,      NULL, NULL, NULL),
(10, 9, 1,  'diajukan',     NULL,         NULL,         0, NULL,      NULL,         NULL,       NULL),
(11, 9, 10, 'diajukan',     NULL,         NULL,         0, NULL,      NULL,         NULL,       NULL),
(12, 7, 11, 'dipinjam',     DATE_SUB(CURDATE(), INTERVAL 11 DAY), DATE_ADD(CURDATE(), INTERVAL 1 DAY), 1, CURDATE(), NULL, NULL, NULL);

INSERT INTO denda (id_denda, id_peminjaman, jenis, nominal, status, alasan_hapus, dibuat_pada, dibayar_pada) VALUES
(1, 1, 'hilang', 89000, 'belum_lunas', NULL, '2026-10-08 14:20:00', NULL),
(2, 3, 'telat',   1000, 'lunas',       NULL, '2026-10-17 10:15:00', '2026-10-17 10:16:00'),
(3, 4, 'hilang', 79000, 'lunas',       NULL, '2026-10-19 13:05:00', '2026-10-19 13:07:00'),
(4, 6, 'telat',    500, 'belum_lunas', NULL, '2026-10-30 11:48:00', NULL);
