import { db, jalankanTransaksi } from '@/lib/db';
import { Buku, Kategori } from '@/types/database';
import { hapusCoverLokal } from '@/lib/upload';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

export interface HasilOperasiBuku {
  sukses: boolean;
  pesan: string;
  id_buku?: number;
  mode?: 'dihapus' | 'diarsipkan';
}

export interface InputBuku {
  id_kategori: number;
  judul: string;
  penulis: string;
  penerbit?: string | null;
  tahun_terbit?: number | null;
  sinopsis?: string | null;
  cover?: string | null;
  jumlah_eksemplar: number;
}

// Mengubah baris hasil query SQL buku menjadi objek bertipe Buku.
function mapBukuRow(row: RowDataPacket): Buku {
  return {
    ...(row as Buku),
    total_pinjam: row.total_pinjam !== undefined ? Number(row.total_pinjam ?? 0) : undefined,
    sedang_dipakai: row.sedang_dipakai !== undefined ? Number(row.sedang_dipakai ?? 0) : undefined,
    total_riwayat: row.total_riwayat !== undefined ? Number(row.total_riwayat ?? 0) : undefined,
  };
}

export class BukuService {
  // =========================================================================
  // KATEGORI (FR-21)
  // =========================================================================

  // Mengambil semua kategori buku beserta jumlah buku pada masing-masing kategori.
  static async daftarKategori(): Promise<Kategori[]> {
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT k.id_kategori, k.nama_kategori, COUNT(b.id_buku) AS jumlah_buku
       FROM kategori k
       LEFT JOIN buku b ON b.id_kategori = k.id_kategori
       GROUP BY k.id_kategori, k.nama_kategori
       ORDER BY k.nama_kategori ASC`
    );
    return rows.map((row) => ({
      id_kategori: Number(row.id_kategori),
      nama_kategori: String(row.nama_kategori),
      jumlah_buku: Number(row.jumlah_buku ?? 0),
    }));
  }

  // Memvalidasi panjang nama kategori dan mencegah duplikasi nama.
  private static async validasiNamaKategori(
    namaRaw: string,
    kecualiId?: number
  ): Promise<{ valid: true; nama: string } | { valid: false; pesan: string }> {
    const nama = namaRaw.trim();
    if (nama.length < 2 || nama.length > 50) {
      return { valid: false, pesan: 'Nama kategori harus terdiri dari 2–50 karakter.' };
    }

    const filterId = kecualiId ? ' AND id_kategori != ?' : '';
    const params: (string | number)[] = kecualiId
      ? [nama.toLowerCase(), kecualiId]
      : [nama.toLowerCase()];

    const [duplikat] = await db.query<RowDataPacket[]>(
      `SELECT id_kategori FROM kategori WHERE LOWER(nama_kategori) = ?${filterId} LIMIT 1`,
      params
    );
    if (duplikat.length > 0) {
      return { valid: false, pesan: `Kategori "${nama}" sudah terdaftar.` };
    }

    return { valid: true, nama };
  }

  // Menambahkan kategori buku baru ke database.
  static async tambahKategori(namaRaw: string): Promise<{ sukses: boolean; pesan: string }> {
    const cek = await this.validasiNamaKategori(namaRaw);
    if (!cek.valid) return { sukses: false, pesan: cek.pesan };

    await db.query('INSERT INTO kategori (nama_kategori) VALUES (?)', [cek.nama]);
    return { sukses: true, pesan: `Kategori "${cek.nama}" berhasil ditambahkan.` };
  }

  // Mengubah nama kategori buku yang sudah ada.
  static async ubahKategori(
    idKategori: number,
    namaRaw: string
  ): Promise<{ sukses: boolean; pesan: string }> {
    const cek = await this.validasiNamaKategori(namaRaw, idKategori);
    if (!cek.valid) return { sukses: false, pesan: cek.pesan };

    await db.query('UPDATE kategori SET nama_kategori = ? WHERE id_kategori = ?', [
      cek.nama,
      idKategori,
    ]);
    return { sukses: true, pesan: `Kategori berhasil diperbarui menjadi "${cek.nama}".` };
  }

  // Menghapus kategori jika tidak ada buku yang menggunakannya.
  static async hapusKategori(idKategori: number): Promise<{ sukses: boolean; pesan: string }> {
    const [rows] = await db.query<RowDataPacket[]>(
      'SELECT COUNT(*) AS total FROM buku WHERE id_kategori = ?',
      [idKategori]
    );
    const jumlahBuku = Number(rows[0]?.total ?? 0);

    if (jumlahBuku > 0) {
      return {
        sukses: false,
        pesan: `Kategori tidak dapat dihapus karena masih digunakan oleh ${jumlahBuku} buku.`,
      };
    }

    await db.query('DELETE FROM kategori WHERE id_kategori = ?', [idKategori]);
    return { sukses: true, pesan: 'Kategori berhasil dihapus.' };
  }

  // =========================================================================
  // KATALOG PUBLIK & DETAIL BUKU (FR-06, FR-07)
  // =========================================================================

  // Mencari dan menyaring daftar buku aktif untuk katalog publik.
  static async cariKatalog(opsi?: {
    q?: string;
    kategoriId?: number;
    urut?: 'terbaru' | 'populer';
    limit?: number;
  }): Promise<Buku[]> {
    const kondisi: string[] = ['b.diarsipkan = 0'];
    const params: (string | number)[] = [];

    if (opsi?.q?.trim()) {
      const pola = `%${opsi.q.trim()}%`;
      kondisi.push('(b.judul LIKE ? OR b.penulis LIKE ?)');
      params.push(pola, pola);
    }

    if (opsi?.kategoriId && opsi.kategoriId > 0) {
      kondisi.push('b.id_kategori = ?');
      params.push(opsi.kategoriId);
    }

    const orderClause =
      opsi?.urut === 'populer'
        ? 'ORDER BY total_pinjam DESC, b.dibuat_pada DESC'
        : 'ORDER BY b.dibuat_pada DESC, b.id_buku DESC';

    const limitClause = opsi?.limit && opsi.limit > 0 ? 'LIMIT ?' : '';
    if (opsi?.limit && opsi.limit > 0) {
      params.push(opsi.limit);
    }

    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT b.*, k.nama_kategori,
              COUNT(p.id_peminjaman) AS total_pinjam
       FROM buku b
       JOIN kategori k ON k.id_kategori = b.id_kategori
       LEFT JOIN peminjaman p ON p.id_buku = b.id_buku AND p.status IN ('dipinjam', 'dikembalikan')
       WHERE ${kondisi.join(' AND ')}
       GROUP BY b.id_buku, k.nama_kategori
       ${orderClause}
       ${limitClause}`,
      params
    );

    return rows.map(mapBukuRow);
  }

  // Mengambil detail lengkap satu buku beserta jumlah eksemplar yang sedang dipakai.
  static async detailBuku(idBuku: number, sertakanDiarsipkan = false): Promise<Buku | null> {
    const whereArsip = sertakanDiarsipkan ? '' : 'AND b.diarsipkan = 0';
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT b.*, k.nama_kategori,
              SUM(CASE WHEN p.status IN ('diajukan', 'dipinjam') THEN 1 ELSE 0 END) AS sedang_dipakai,
              COUNT(p.id_peminjaman) AS total_riwayat
       FROM buku b
       JOIN kategori k ON k.id_kategori = b.id_kategori
       LEFT JOIN peminjaman p ON p.id_buku = b.id_buku
       WHERE b.id_buku = ? ${whereArsip}
       GROUP BY b.id_buku, k.nama_kategori
       LIMIT 1`,
      [idBuku]
    );

    return rows.length > 0 ? mapBukuRow(rows[0]) : null;
  }

  // =========================================================================
  // KELOLA BUKU PETUGAS (FR-20)
  // =========================================================================

  // Mengambil daftar semua buku (aktif maupun arsip) untuk halaman kelola petugas.
  static async daftarBukuPetugas(opsi?: {
    q?: string;
    kategoriId?: number;
    statusArsip?: 'semua' | 'aktif' | 'arsip';
  }): Promise<Buku[]> {
    const kondisi: string[] = ['1 = 1'];
    const params: (string | number)[] = [];

    if (opsi?.q?.trim()) {
      const pola = `%${opsi.q.trim()}%`;
      kondisi.push('(b.judul LIKE ? OR b.penulis LIKE ?)');
      params.push(pola, pola);
    }

    if (opsi?.kategoriId && opsi.kategoriId > 0) {
      kondisi.push('b.id_kategori = ?');
      params.push(opsi.kategoriId);
    }

    if (opsi?.statusArsip === 'aktif') {
      kondisi.push('b.diarsipkan = 0');
    } else if (opsi?.statusArsip === 'arsip') {
      kondisi.push('b.diarsipkan = 1');
    }

    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT b.*, k.nama_kategori,
              SUM(CASE WHEN p.status IN ('diajukan', 'dipinjam') THEN 1 ELSE 0 END) AS sedang_dipakai,
              COUNT(p.id_peminjaman) AS total_riwayat
       FROM buku b
       JOIN kategori k ON k.id_kategori = b.id_kategori
       LEFT JOIN peminjaman p ON p.id_buku = b.id_buku
       WHERE ${kondisi.join(' AND ')}
       GROUP BY b.id_buku, k.nama_kategori
       ORDER BY b.diarsipkan ASC, b.dibuat_pada DESC, b.id_buku DESC`,
      params
    );

    return rows.map(mapBukuRow);
  }

  // Memvalidasi isian form tambah atau ubah data buku.
  static validasiInputBuku(data: InputBuku): string | null {
    if (!data.judul.trim() || data.judul.trim().length > 150) {
      return 'Judul buku wajib diisi (maksimal 150 karakter).';
    }
    if (!data.penulis.trim() || data.penulis.trim().length > 100) {
      return 'Nama penulis wajib diisi (maksimal 100 karakter).';
    }
    if (!data.id_kategori || data.id_kategori < 1) {
      return 'Kategori buku wajib dipilih.';
    }
    if (data.tahun_terbit !== null && data.tahun_terbit !== undefined) {
      const batasTahun = new Date().getFullYear() + 1;
      if (!Number.isInteger(data.tahun_terbit) || data.tahun_terbit < 1901 || data.tahun_terbit > batasTahun) {
        return `Tahun terbit harus berupa angka bulat di antara 1901–${batasTahun}.`;
      }
    }
    if (!Number.isInteger(data.jumlah_eksemplar) || data.jumlah_eksemplar < 1) {
      return 'Jumlah eksemplar minimal 1.';
    }
    return null;
  }

  // Menyimpan data buku baru ke database dengan stok awal sama dengan jumlah eksemplar.
  static async tambahBuku(data: InputBuku): Promise<HasilOperasiBuku> {
    const err = this.validasiInputBuku(data);
    if (err) return { sukses: false, pesan: err };

    const [katRows] = await db.query<RowDataPacket[]>(
      'SELECT id_kategori FROM kategori WHERE id_kategori = ? LIMIT 1',
      [data.id_kategori]
    );
    if (katRows.length === 0) {
      return { sukses: false, pesan: 'Kategori yang dipilih tidak ditemukan.' };
    }

    const [result] = await db.query<ResultSetHeader>(
      `INSERT INTO buku
        (id_kategori, judul, penulis, penerbit, tahun_terbit, sinopsis, cover, jumlah_eksemplar, stok_tersedia, diarsipkan)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
      [
        data.id_kategori,
        data.judul.trim(),
        data.penulis.trim(),
        data.penerbit?.trim() || null,
        data.tahun_terbit ?? null,
        data.sinopsis?.trim() || null,
        data.cover ?? null,
        data.jumlah_eksemplar,
        data.jumlah_eksemplar,
      ]
    );

    return {
      sukses: true,
      id_buku: result.insertId,
      pesan: `Buku "${data.judul.trim()}" berhasil ditambahkan.`,
    };
  }

  // Memperbarui data buku, menghitung ulang stok tersedia, dan menghapus file cover lama jika diganti.
  static async ubahBuku(
    idBuku: number,
    data: InputBuku & { hapusCover?: boolean }
  ): Promise<HasilOperasiBuku> {
    const err = this.validasiInputBuku(data);
    if (err) return { sukses: false, pesan: err };

    let coverLamaUntukHapus: string | null = null;

    const hasil = await jalankanTransaksi<HasilOperasiBuku>(async (conn) => {
      const [katRows] = await conn.query<RowDataPacket[]>(
        'SELECT id_kategori FROM kategori WHERE id_kategori = ? LIMIT 1',
        [data.id_kategori]
      );
      if (katRows.length === 0) {
        return { sukses: false, pesan: 'Kategori yang dipilih tidak ditemukan.' };
      }

      const [bukuRows] = await conn.query<RowDataPacket[]>(
        'SELECT id_buku, cover FROM buku WHERE id_buku = ? FOR UPDATE',
        [idBuku]
      );
      if (bukuRows.length === 0) {
        return { sukses: false, pesan: 'Buku tidak ditemukan.' };
      }

      const [dipakaiRows] = await conn.query<RowDataPacket[]>(
        `SELECT COUNT(*) AS sedang_dipakai
         FROM peminjaman
         WHERE id_buku = ? AND status IN ('diajukan', 'dipinjam')`,
        [idBuku]
      );
      const sedangDipakai = Number(dipakaiRows[0]?.sedang_dipakai ?? 0);

      if (data.jumlah_eksemplar < sedangDipakai) {
        return {
          sukses: false,
          pesan: `Jumlah eksemplar tidak boleh kurang dari ${sedangDipakai} karena masih ada buku yang sedang diajukan/dipinjam.`,
        };
      }

      const stokBaru = data.jumlah_eksemplar - sedangDipakai;
      const coverLama = bukuRows[0].cover as string | null;
      let coverFinal = coverLama;

      if (data.cover) {
        coverFinal = data.cover;
        coverLamaUntukHapus = coverLama;
      } else if (data.hapusCover) {
        coverFinal = null;
        coverLamaUntukHapus = coverLama;
      }

      await conn.query(
        `UPDATE buku
         SET id_kategori = ?, judul = ?, penulis = ?, penerbit = ?,
             tahun_terbit = ?, sinopsis = ?, cover = ?,
             jumlah_eksemplar = ?, stok_tersedia = ?, diubah_pada = CURRENT_TIMESTAMP
         WHERE id_buku = ?`,
        [
          data.id_kategori,
          data.judul.trim(),
          data.penulis.trim(),
          data.penerbit?.trim() || null,
          data.tahun_terbit ?? null,
          data.sinopsis?.trim() || null,
          coverFinal,
          data.jumlah_eksemplar,
          stokBaru,
          idBuku,
        ]
      );

      return { sukses: true, id_buku: idBuku, pesan: 'Data buku berhasil diperbarui.' };
    });

    if (hasil.sukses && coverLamaUntukHapus) {
      await hapusCoverLokal(coverLamaUntukHapus);
    }

    return hasil;
  }

  // Mengarsipkan buku jika sudah punya riwayat peminjaman, atau menghapus permanen jika belum pernah dipinjam.
  static async arsipAtauHapusBuku(idBuku: number): Promise<HasilOperasiBuku> {
    let coverUntukHapus: string | null = null;

    const hasil = await jalankanTransaksi<HasilOperasiBuku>(async (conn) => {
      const [bukuRows] = await conn.query<RowDataPacket[]>(
        'SELECT id_buku, judul, cover FROM buku WHERE id_buku = ? FOR UPDATE',
        [idBuku]
      );
      if (bukuRows.length === 0) {
        return { sukses: false, pesan: 'Buku tidak ditemukan.' };
      }

      const judulBuku = bukuRows[0].judul as string;

      const [statusRows] = await conn.query<RowDataPacket[]>(
        `SELECT
           SUM(CASE WHEN status IN ('diajukan', 'dipinjam') THEN 1 ELSE 0 END) AS sedang_dipakai,
           COUNT(*) AS total_riwayat
         FROM peminjaman
         WHERE id_buku = ?`,
        [idBuku]
      );

      const sedangDipakai = Number(statusRows[0]?.sedang_dipakai ?? 0);
      if (sedangDipakai > 0) {
        return {
          sukses: false,
          pesan: `Buku "${judulBuku}" masih memiliki ${sedangDipakai} transaksi aktif sehingga tidak dapat dihapus atau diarsipkan.`,
        };
      }

      const punyaRiwayat = Number(statusRows[0]?.total_riwayat ?? 0) > 0;
      if (punyaRiwayat) {
        await conn.query(
          'UPDATE buku SET diarsipkan = 1, diubah_pada = CURRENT_TIMESTAMP WHERE id_buku = ?',
          [idBuku]
        );
        return {
          sukses: true,
          mode: 'diarsipkan',
          pesan: `Buku "${judulBuku}" memiliki riwayat peminjaman sehingga diarsipkan dari katalog.`,
        };
      }

      coverUntukHapus = bukuRows[0].cover as string | null;
      await conn.query('DELETE FROM keranjang WHERE id_buku = ?', [idBuku]);
      await conn.query('DELETE FROM buku WHERE id_buku = ?', [idBuku]);

      return {
        sukses: true,
        mode: 'dihapus',
        pesan: `Buku "${judulBuku}" berhasil dihapus permanen.`,
      };
    });

    if (hasil.sukses && hasil.mode === 'dihapus' && coverUntukHapus) {
      await hapusCoverLokal(coverUntukHapus);
    }

    return hasil;
  }

  // Mengaktifkan kembali buku yang sebelumnya diarsipkan agar tampil di katalog.
  static async pulihkanBuku(idBuku: number): Promise<HasilOperasiBuku> {
    await db.query(
      'UPDATE buku SET diarsipkan = 0, diubah_pada = CURRENT_TIMESTAMP WHERE id_buku = ?',
      [idBuku]
    );
    return { sukses: true, pesan: 'Buku berhasil dipulihkan ke katalog aktif.' };
  }
}
