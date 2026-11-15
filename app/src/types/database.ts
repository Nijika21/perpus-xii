/**
 * Definisi tipe data entitas sesuai skema MariaDB perpus_xii (database/database.sql).
 * Menggunakan tipe primitif TypeScript dan format string ISO/SQL untuk tanggal.
 */

export interface Pengguna {
  id_pengguna: number;
  username: string;
  no_hp: string;
  email: string | null;
  password?: string;
  role: 'member' | 'petugas';
  skor: number; // 0 - 150
  hp_terverifikasi: number; // 0 atau 1
  wajib_ganti_password: number; // 0 atau 1 (1 = password sementara)
  token_reset?: string | null;
  reset_kedaluwarsa?: string | null;
  status: 'aktif' | 'diban' | 'nonaktif';
  dibuat_pada: string;
  diubah_pada: string | null;
}

export interface AnggotaRingkas extends Pengguna {
  jumlah_diajukan: number;
  jumlah_dipinjam: number;
  jumlah_riwayat: number;
  jumlah_denda_belum_lunas: number;
}

export interface Kategori {
  id_kategori: number;
  nama_kategori: string;
  jumlah_buku?: number;
}

export interface Buku {
  id_buku: number;
  id_kategori: number;
  nama_kategori?: string;
  judul: string;
  penulis: string;
  penerbit: string | null;
  tahun_terbit: number | null;
  sinopsis: string | null;
  cover: string | null;
  jumlah_eksemplar: number;
  stok_tersedia: number;
  diarsipkan: number; // 0 atau 1
  dibuat_pada: string;
  diubah_pada: string | null;
  // Kolom turunan dari query JOIN/agregat
  total_pinjam?: number;
  sedang_dipakai?: number;
  total_riwayat?: number;
}

export interface KeranjangItem {
  id_pengguna: number;
  id_buku: number;
  ditambahkan_pada: string;
  // Kolom JOIN
  judul?: string;
  penulis?: string;
  cover?: string | null;
  stok_tersedia?: number;
}

export interface Pengajuan {
  id_pengajuan: number;
  kode_pengajuan: string; // PJ-NNNN
  id_member: number;
  tanggal_ambil: string;
  status: 'diajukan' | 'disetujui' | 'ditolak' | 'dibatalkan' | 'kedaluwarsa';
  alasan_tolak: string | null;
  id_petugas: number | null;
  diajukan_pada: string;
  diproses_pada: string | null;
  // Kolom JOIN
  username?: string;
  no_hp?: string;
  hp_terverifikasi?: number;
  skor?: number;
}

export interface Peminjaman {
  id_peminjaman: number;
  id_buku: number;
  id_pengajuan: number;
  status: 'diajukan' | 'dipinjam' | 'dikembalikan' | 'batal';
  tanggal_pinjam: string | null;
  jatuh_tempo: string | null;
  jumlah_perpanjangan: number; // maks 2
  rencana_kembali: string | null;
  tanggal_kembali: string | null;
  kondisi: 'baik' | 'rusak' | 'hilang' | null;
  perubahan_skor: number | null;
  // Kolom JOIN
  judul?: string;
  cover?: string | null;
  kode_pengajuan?: string;
}

export interface Denda {
  id_denda: number;
  id_peminjaman: number;
  jenis: 'telat' | 'rusak' | 'hilang';
  nominal: number;
  status: 'belum_lunas' | 'lunas' | 'dihapuskan';
  alasan_hapus: string | null;
  dibuat_pada: string;
  dibayar_pada: string | null;
}

/**
 * Payload data sesi login pengguna terenkripsi dalam cookie.
 */
export interface SessionPayload {
  id_pengguna: number;
  username: string;
  role: 'member' | 'petugas';
  wajib_ganti_password: number;
  hp_terverifikasi: number;
  skor: number;
}
