import { db } from '@/lib/db';
import {
  ambilWaktuWibSekarang,
  daftarHariBukaKeDepan,
  hitungJatuhTempoAwal,
} from '@/lib/tanggal';
import type {
  InfoKuotaMember,
  KeranjangItem,
  Peminjaman,
  Pengajuan,
} from '@/types/database';
import { ResultSetHeader, RowDataPacket } from 'mysql2/promise';

export interface HasilPengajuan {
  sukses: boolean;
  pesan: string;
  kode_pengajuan?: string;
  id_pengajuan?: number;
}

const globalForExpiry = globalThis as unknown as {
  __lastExpiryCheckMs?: number;
};

/**
 * Layanan OOP untuk keranjang, pengajuan peminjaman, pembatalan/kedaluwarsa,
 * serta persetujuan/penolakan oleh petugas (FR-08, FR-09, FR-10, FR-15, FR-16, FR-17).
 * Seluruh query menggunakan raw SQL dengan parameter binding `?`.
 */
export class PengajuanService {
  /**
   * Pemeriksaan kedaluwarsa otomatis tanpa cron (NFR-14, FR-10, FR-11).
   * Menggunakan tanggal & jam WIB dari aplikasi agar aman terhadap perbedaan timezone DB.
   */
  static async periksaKedaluwarsa(paksa = false): Promise<void> {
    const now = Date.now();
    if (!paksa && globalForExpiry.__lastExpiryCheckMs && now - globalForExpiry.__lastExpiryCheckMs < 15_000) {
      return;
    }
    globalForExpiry.__lastExpiryCheckMs = now;

    const { tanggal: hariIni, jam } = ambilWaktuWibSekarang(now);
    const sudahTutup = jam >= 15 ? 1 : 0;

    const [cek] = await db.query<RowDataPacket[]>(
      `SELECT
        (SELECT COUNT(*) FROM pengajuan
         WHERE status = 'diajukan'
           AND (tanggal_ambil < ? OR (tanggal_ambil = ? AND ? = 1))) AS jml_pg,
        (SELECT COUNT(*) FROM peminjaman
         WHERE status = 'dipinjam' AND rencana_kembali IS NOT NULL
           AND (rencana_kembali < ? OR (rencana_kembali = ? AND ? = 1))) AS jml_rk`,
      [hariIni, hariIni, sudahTutup, hariIni, hariIni, sudahTutup]
    );

    const jmlPg = Number(cek[0]?.jml_pg ?? 0);
    const jmlRk = Number(cek[0]?.jml_rk ?? 0);
    if (jmlPg === 0 && jmlRk === 0) return;

    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();

      if (jmlPg > 0) {
        const [expiredRows] = await conn.query<RowDataPacket[]>(
          `SELECT id_pengajuan
           FROM pengajuan
           WHERE status = 'diajukan'
             AND (tanggal_ambil < ? OR (tanggal_ambil = ? AND ? = 1))
           FOR UPDATE`,
          [hariIni, hariIni, sudahTutup]
        );

        if (expiredRows.length > 0) {
          const ids = expiredRows.map((r) => Number(r.id_pengajuan));
          const ph = ids.map(() => '?').join(', ');

          const [itemRows] = await conn.query<RowDataPacket[]>(
            `SELECT id_buku, COUNT(*) AS qty
             FROM peminjaman
             WHERE id_pengajuan IN (${ph}) AND status = 'diajukan'
             GROUP BY id_buku`,
            ids
          );

          for (const item of itemRows) {
            await conn.query(
              `UPDATE buku
               SET stok_tersedia = LEAST(jumlah_eksemplar, stok_tersedia + ?)
               WHERE id_buku = ?`,
              [Number(item.qty), Number(item.id_buku)]
            );
          }

          await conn.query(
            `UPDATE peminjaman SET status = 'batal' WHERE id_pengajuan IN (${ph}) AND status = 'diajukan'`,
            ids
          );
          await conn.query(
            `UPDATE pengajuan SET status = 'kedaluwarsa', diproses_pada = NOW() WHERE id_pengajuan IN (${ph})`,
            ids
          );
        }
      }

      if (jmlRk > 0) {
        await conn.query(
          `UPDATE peminjaman
           SET rencana_kembali = NULL
           WHERE status = 'dipinjam'
             AND rencana_kembali IS NOT NULL
             AND (rencana_kembali < ? OR (rencana_kembali = ? AND ? = 1))`,
          [hariIni, hariIni, sudahTutup]
        );
      }

      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  /** Memuat daftar buku untuk kumpulan id_pengajuan dalam satu query. */
  static async muatItemBukuPengajuan(idsPengajuan: number[]): Promise<Map<number, Peminjaman[]>> {
    const mapItems = new Map<number, Peminjaman[]>();
    if (idsPengajuan.length === 0) return mapItems;

    const ph = idsPengajuan.map(() => '?').join(', ');
    const [itemRows] = await db.query<RowDataPacket[]>(
      `SELECT pm.id_peminjaman, pm.id_pengajuan, pm.id_buku, pm.status,
              b.judul, b.penulis, b.cover
       FROM peminjaman pm
       JOIN buku b ON b.id_buku = pm.id_buku
       WHERE pm.id_pengajuan IN (${ph})
       ORDER BY pm.id_peminjaman ASC`,
      idsPengajuan
    );

    for (const item of itemRows) {
      const idPg = Number(item.id_pengajuan);
      const list = mapItems.get(idPg) ?? [];
      list.push({
        id_peminjaman: Number(item.id_peminjaman),
        id_pengajuan: idPg,
        id_buku: Number(item.id_buku),
        status: item.status,
        tanggal_pinjam: null,
        jatuh_tempo: null,
        jumlah_perpanjangan: 0,
        rencana_kembali: null,
        tanggal_kembali: null,
        kondisi: null,
        perubahan_skor: null,
        judul: String(item.judul),
        penulis: String(item.penulis),
        cover: (item.cover as string | null) ?? null,
      });
      mapItems.set(idPg, list);
    }

    return mapItems;
  }

  /** Menghitung skor, kuota, sisa kuota, jumlah keranjang, dan denda belum lunas member. */
  static async infoKuotaMember(idMember: number): Promise<InfoKuotaMember> {
    await this.periksaKedaluwarsa();

    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT u.skor,
              (SELECT COUNT(*)
               FROM peminjaman pm
               JOIN pengajuan pg ON pg.id_pengajuan = pm.id_pengajuan
               WHERE pg.id_member = u.id_pengguna
                 AND pm.status IN ('diajukan', 'dipinjam')) AS sedang_aktif,
              (SELECT COUNT(*)
               FROM keranjang k
               JOIN buku bk ON bk.id_buku = k.id_buku
               WHERE k.id_pengguna = u.id_pengguna AND bk.diarsipkan = 0) AS jumlah_keranjang,
              (SELECT COALESCE(SUM(d.nominal), 0)
               FROM denda d
               JOIN peminjaman pm2 ON pm2.id_peminjaman = d.id_peminjaman
               JOIN pengajuan pg2 ON pg2.id_pengajuan = pm2.id_pengajuan
               WHERE pg2.id_member = u.id_pengguna
                 AND d.status = 'belum_lunas') AS total_denda_belum_lunas,
              (SELECT COUNT(*)
               FROM denda d
               JOIN peminjaman pm2 ON pm2.id_peminjaman = d.id_peminjaman
               JOIN pengajuan pg2 ON pg2.id_pengajuan = pm2.id_pengajuan
               WHERE pg2.id_member = u.id_pengguna
                 AND d.status = 'belum_lunas') AS jumlah_denda_belum_lunas
       FROM pengguna u
       WHERE u.id_pengguna = ?
       LIMIT 1`,
      [idMember]
    );

    const skor = Number(rows[0]?.skor ?? 100);
    const kuota_maks = skor >= 50 ? 3 : 1;
    const sedang_aktif = Number(rows[0]?.sedang_aktif ?? 0);

    return {
      skor,
      kuota_maks,
      sedang_aktif,
      sisa_kuota: Math.max(0, kuota_maks - sedang_aktif),
      jumlah_keranjang: Number(rows[0]?.jumlah_keranjang ?? 0),
      total_denda_belum_lunas: Number(rows[0]?.total_denda_belum_lunas ?? 0),
      jumlah_denda_belum_lunas: Number(rows[0]?.jumlah_denda_belum_lunas ?? 0),
    };
  }

  /** Mengecek status satu buku terhadap member (di keranjang / sedang diajukan atau dipinjam). */
  static async statusBukuUntukMember(
    idMember: number,
    idBuku: number
  ): Promise<{ diKeranjang: boolean; sedangAktif: boolean }> {
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT
        EXISTS(SELECT 1 FROM keranjang WHERE id_pengguna = ? AND id_buku = ?) AS di_keranjang,
        EXISTS(
          SELECT 1
          FROM peminjaman pm
          JOIN pengajuan pg ON pg.id_pengajuan = pm.id_pengajuan
          WHERE pg.id_member = ? AND pm.id_buku = ? AND pm.status IN ('diajukan', 'dipinjam')
        ) AS sedang_aktif`,
      [idMember, idBuku, idMember, idBuku]
    );

    return {
      diKeranjang: Number(rows[0]?.di_keranjang ?? 0) === 1,
      sedangAktif: Number(rows[0]?.sedang_aktif ?? 0) === 1,
    };
  }

  static async daftarKeranjang(idMember: number): Promise<KeranjangItem[]> {
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT k.id_pengguna, k.id_buku,
              DATE_FORMAT(k.ditambahkan_pada, '%Y-%m-%d %H:%i:%s') AS ditambahkan_pada,
              b.judul, b.penulis, b.cover, b.stok_tersedia,
              kat.nama_kategori
       FROM keranjang k
       JOIN buku b ON b.id_buku = k.id_buku
       JOIN kategori kat ON kat.id_kategori = b.id_kategori
       WHERE k.id_pengguna = ? AND b.diarsipkan = 0
       ORDER BY k.ditambahkan_pada DESC`,
      [idMember]
    );

    return rows.map((r) => ({
      id_pengguna: Number(r.id_pengguna),
      id_buku: Number(r.id_buku),
      ditambahkan_pada: String(r.ditambahkan_pada),
      judul: String(r.judul),
      penulis: String(r.penulis),
      nama_kategori: String(r.nama_kategori),
      cover: (r.cover as string | null) ?? null,
      stok_tersedia: Number(r.stok_tersedia),
    }));
  }

  /** Menambahkan buku ke keranjang tanpa mengurangi stok (FR-08). */
  static async tambahKeKeranjang(idMember: number, idBuku: number): Promise<HasilPengajuan> {
    const info = await this.infoKuotaMember(idMember);
    if (info.sisa_kuota <= 0) {
      return {
        sukses: false,
        pesan: `Kuota peminjaman Anda (${info.kuota_maks} buku) sedang penuh.`,
      };
    }

    const [bukuRows] = await db.query<RowDataPacket[]>(
      'SELECT id_buku, judul, stok_tersedia, diarsipkan FROM buku WHERE id_buku = ? LIMIT 1',
      [idBuku]
    );
    if (bukuRows.length === 0 || Number(bukuRows[0].diarsipkan) === 1) {
      return { sukses: false, pesan: 'Buku tidak ditemukan di katalog.' };
    }
    if (Number(bukuRows[0].stok_tersedia) <= 0) {
      return { sukses: false, pesan: 'Stok buku ini sedang habis.' };
    }

    const status = await this.statusBukuUntukMember(idMember, idBuku);
    if (status.sedangAktif) {
      return { sukses: false, pesan: 'Buku ini sedang Anda ajukan atau sedang Anda pinjam.' };
    }
    if (status.diKeranjang) {
      return { sukses: false, pesan: 'Buku ini sudah ada di Daftar Pinjam Anda.' };
    }

    if (info.jumlah_keranjang >= info.sisa_kuota) {
      return {
        sukses: false,
        pesan: `Daftar Pinjam sudah mencapai batas sisa kuota Anda (${info.sisa_kuota} buku).`,
      };
    }

    await db.query(
      'INSERT IGNORE INTO keranjang (id_pengguna, id_buku) VALUES (?, ?)',
      [idMember, idBuku]
    );

    return {
      sukses: true,
      pesan: `"${bukuRows[0].judul}" ditambahkan ke Daftar Pinjam.`,
    };
  }

  static async hapusDariKeranjang(idMember: number, idBuku: number): Promise<HasilPengajuan> {
    await db.query('DELETE FROM keranjang WHERE id_pengguna = ? AND id_buku = ?', [
      idMember,
      idBuku,
    ]);
    return { sukses: true, pesan: 'Buku dihapus dari Daftar Pinjam.' };
  }

  /**
   * Membuat pengajuan peminjaman dari keranjang atau "Pinjam Sekarang" (FR-09, NFR-17).
   * Dijalankan dalam satu transaksi database dengan penguncian baris (FOR UPDATE).
   */
  static async buatPengajuan(
    idMember: number,
    tanggalAmbil: string,
    idBukuLangsung?: number
  ): Promise<HasilPengajuan> {
    await this.periksaKedaluwarsa();

    const hariBukaValid = daftarHariBukaKeDepan(3);
    if (!hariBukaValid.includes(tanggalAmbil)) {
      return {
        sukses: false,
        pesan: 'Tanggal pengambilan harus hari buka (Senin–Sabtu), maksimal 3 hari buka ke depan.',
      };
    }

    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();

      const [userRows] = await conn.query<RowDataPacket[]>(
        "SELECT id_pengguna, skor, status FROM pengguna WHERE id_pengguna = ? AND role = 'member' FOR UPDATE",
        [idMember]
      );
      if (userRows.length === 0 || userRows[0].status !== 'aktif') {
        await conn.rollback();
        return { sukses: false, pesan: 'Akun anggota tidak aktif.' };
      }

      const [dendaRows] = await conn.query<RowDataPacket[]>(
        `SELECT COUNT(*) AS jml
         FROM denda d
         JOIN peminjaman pm ON pm.id_peminjaman = d.id_peminjaman
         JOIN pengajuan pg ON pg.id_pengajuan = pm.id_pengajuan
         WHERE pg.id_member = ? AND d.status = 'belum_lunas'`,
        [idMember]
      );
      if (Number(dendaRows[0]?.jml ?? 0) > 0) {
        await conn.rollback();
        return {
          sukses: false,
          pesan: 'Anda masih memiliki denda yang belum lunas. Silakan selesaikan di meja layanan.',
        };
      }

      let idBukuList: number[] = [];
      if (idBukuLangsung) {
        idBukuList = [idBukuLangsung];
      } else {
        const [cartRows] = await conn.query<RowDataPacket[]>(
          `SELECT k.id_buku
           FROM keranjang k
           JOIN buku b ON b.id_buku = k.id_buku
           WHERE k.id_pengguna = ? AND b.diarsipkan = 0
           ORDER BY k.ditambahkan_pada ASC`,
          [idMember]
        );
        idBukuList = cartRows.map((r) => Number(r.id_buku));
      }

      if (idBukuList.length === 0) {
        await conn.rollback();
        return { sukses: false, pesan: 'Daftar Pinjam masih kosong.' };
      }

      const kuotaMaks = Number(userRows[0].skor) >= 50 ? 3 : 1;
      const [aktifRows] = await conn.query<RowDataPacket[]>(
        `SELECT pm.id_buku
         FROM peminjaman pm
         JOIN pengajuan pg ON pg.id_pengajuan = pm.id_pengajuan
         WHERE pg.id_member = ? AND pm.status IN ('diajukan', 'dipinjam')`,
        [idMember]
      );

      const sisaKuota = Math.max(0, kuotaMaks - aktifRows.length);
      if (idBukuList.length > sisaKuota) {
        await conn.rollback();
        return {
          sukses: false,
          pesan: `Jumlah buku (${idBukuList.length}) melebihi sisa kuota Anda (${sisaKuota} dari maks ${kuotaMaks} buku).`,
        };
      }

      const aktifSet = new Set(aktifRows.map((r) => Number(r.id_buku)));
      if (idBukuList.some((idB) => aktifSet.has(idB))) {
        await conn.rollback();
        return {
          sukses: false,
          pesan: 'Salah satu buku yang dipilih sedang Anda ajukan atau sedang Anda pinjam.',
        };
      }

      const ph = idBukuList.map(() => '?').join(', ');
      const [bukuRows] = await conn.query<RowDataPacket[]>(
        `SELECT id_buku, judul, stok_tersedia, diarsipkan
         FROM buku
         WHERE id_buku IN (${ph})
         FOR UPDATE`,
        idBukuList
      );

      if (bukuRows.length !== idBukuList.length) {
        await conn.rollback();
        return { sukses: false, pesan: 'Salah satu buku tidak ditemukan.' };
      }

      for (const b of bukuRows) {
        if (Number(b.diarsipkan) === 1) {
          await conn.rollback();
          return { sukses: false, pesan: `Buku "${b.judul}" sudah tidak tersedia di katalog.` };
        }
        if (Number(b.stok_tersedia) < 1) {
          await conn.rollback();
          return { sukses: false, pesan: `Stok buku "${b.judul}" baru saja habis.` };
        }
      }

      let kodePengajuan = '';
      for (let i = 0; i < 15; i++) {
        const kandidat = `PJ-${Math.floor(1000 + Math.random() * 9000)}`;
        const [cekKode] = await conn.query<RowDataPacket[]>(
          'SELECT 1 FROM pengajuan WHERE kode_pengajuan = ? LIMIT 1',
          [kandidat]
        );
        if (cekKode.length === 0) {
          kodePengajuan = kandidat;
          break;
        }
      }
      if (!kodePengajuan) {
        kodePengajuan = `PJ-${Date.now().toString().slice(-4)}`;
      }

      const [insPengajuan] = await conn.query<ResultSetHeader>(
        `INSERT INTO pengajuan (kode_pengajuan, id_member, tanggal_ambil, status)
         VALUES (?, ?, ?, 'diajukan')`,
        [kodePengajuan, idMember, tanggalAmbil]
      );
      const idPengajuan = insPengajuan.insertId;

      for (const idBuku of idBukuList) {
        await conn.query(
          `INSERT INTO peminjaman (id_pengajuan, id_buku, status) VALUES (?, ?, 'diajukan')`,
          [idPengajuan, idBuku]
        );
        await conn.query(
          'UPDATE buku SET stok_tersedia = stok_tersedia - 1 WHERE id_buku = ?',
          [idBuku]
        );
      }

      await conn.query(
        `DELETE FROM keranjang WHERE id_pengguna = ? AND id_buku IN (${ph})`,
        [idMember, ...idBukuList]
      );

      await conn.commit();
      return {
        sukses: true,
        kode_pengajuan: kodePengajuan,
        id_pengajuan: idPengajuan,
        pesan: `Pengajuan ${kodePengajuan} berhasil dibuat.`,
      };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  /** Pembatalan pengajuan oleh member selama buku belum diambil (FR-10). */
  static async batalkanPengajuan(idMember: number, idPengajuan: number): Promise<HasilPengajuan> {
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();

      const [pgRows] = await conn.query<RowDataPacket[]>(
        'SELECT id_pengajuan, kode_pengajuan, status FROM pengajuan WHERE id_pengajuan = ? AND id_member = ? FOR UPDATE',
        [idPengajuan, idMember]
      );
      if (pgRows.length === 0) {
        await conn.rollback();
        return { sukses: false, pesan: 'Data pengajuan tidak ditemukan.' };
      }
      if (pgRows[0].status !== 'diajukan') {
        await conn.rollback();
        return { sukses: false, pesan: 'Pengajuan ini sudah diproses dan tidak dapat dibatalkan.' };
      }

      const [itemRows] = await conn.query<RowDataPacket[]>(
        "SELECT id_buku FROM peminjaman WHERE id_pengajuan = ? AND status = 'diajukan' FOR UPDATE",
        [idPengajuan]
      );

      for (const item of itemRows) {
        await conn.query(
          'UPDATE buku SET stok_tersedia = LEAST(jumlah_eksemplar, stok_tersedia + 1) WHERE id_buku = ?',
          [Number(item.id_buku)]
        );
      }

      await conn.query(
        "UPDATE peminjaman SET status = 'batal' WHERE id_pengajuan = ? AND status = 'diajukan'",
        [idPengajuan]
      );
      await conn.query(
        "UPDATE pengajuan SET status = 'dibatalkan', diproses_pada = NOW() WHERE id_pengajuan = ?",
        [idPengajuan]
      );

      await conn.commit();
      return {
        sukses: true,
        pesan: `Pengajuan ${pgRows[0].kode_pengajuan} dibatalkan dan stok buku dikembalikan.`,
      };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  /** Daftar antrean pengambilan buku untuk petugas (FR-15). */
  static async daftarAntreanPengambilan(opsi?: {
    tanggal?: string;
    q?: string;
    semuaTanggal?: boolean;
  }): Promise<Pengajuan[]> {
    await this.periksaKedaluwarsa();

    const kondisi: string[] = ["pg.status = 'diajukan'"];
    const params: (string | number)[] = [];

    if (!opsi?.semuaTanggal && opsi?.tanggal) {
      kondisi.push('pg.tanggal_ambil = ?');
      params.push(opsi.tanggal);
    }

    if (opsi?.q?.trim()) {
      const pola = `%${opsi.q.trim()}%`;
      kondisi.push('(pg.kode_pengajuan LIKE ? OR u.username LIKE ?)');
      params.push(pola, pola);
    }

    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT pg.id_pengajuan, pg.kode_pengajuan, pg.id_member,
              DATE_FORMAT(pg.tanggal_ambil, '%Y-%m-%d') AS tanggal_ambil,
              pg.status, pg.alasan_tolak, pg.id_petugas,
              DATE_FORMAT(pg.diajukan_pada, '%Y-%m-%d %H:%i') AS diajukan_pada,
              u.username, u.no_hp, u.hp_terverifikasi, u.skor,
              (SELECT COUNT(*)
               FROM denda d
               JOIN peminjaman pm2 ON pm2.id_peminjaman = d.id_peminjaman
               JOIN pengajuan pg2 ON pg2.id_pengajuan = pm2.id_pengajuan
               WHERE pg2.id_member = u.id_pengguna AND d.status = 'belum_lunas') AS jumlah_denda_belum_lunas
       FROM pengajuan pg
       JOIN pengguna u ON u.id_pengguna = pg.id_member
       WHERE ${kondisi.join(' AND ')}
       ORDER BY pg.tanggal_ambil ASC, pg.diajukan_pada ASC`,
      params
    );

    if (rows.length === 0) return [];

    const ids = rows.map((r) => Number(r.id_pengajuan));
    const mapItems = await this.muatItemBukuPengajuan(ids);

    return rows.map((r) => ({
      id_pengajuan: Number(r.id_pengajuan),
      kode_pengajuan: String(r.kode_pengajuan),
      id_member: Number(r.id_member),
      tanggal_ambil: String(r.tanggal_ambil),
      status: r.status,
      alasan_tolak: r.alasan_tolak ?? null,
      id_petugas: r.id_petugas ? Number(r.id_petugas) : null,
      diajukan_pada: String(r.diajukan_pada),
      diproses_pada: null,
      username: String(r.username),
      no_hp: String(r.no_hp),
      hp_terverifikasi: Number(r.hp_terverifikasi),
      skor: Number(r.skor),
      jumlah_denda_belum_lunas: Number(r.jumlah_denda_belum_lunas ?? 0),
      buku_items: mapItems.get(Number(r.id_pengajuan)) ?? [],
    }));
  }

  /** Persetujuan pengajuan dalam satu langkah + opsional verifikasi HP (FR-16, FR-17). */
  static async setujuiPengajuan(
    idPengajuan: number,
    idPetugas: number,
    verifikasiHp: boolean
  ): Promise<HasilPengajuan> {
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();

      const [pgRows] = await conn.query<RowDataPacket[]>(
        `SELECT pg.id_pengajuan, pg.kode_pengajuan, pg.id_member, pg.status,
                u.status AS status_member,
                (SELECT COUNT(*)
                 FROM denda d
                 JOIN peminjaman pm2 ON pm2.id_peminjaman = d.id_peminjaman
                 JOIN pengajuan pg2 ON pg2.id_pengajuan = pm2.id_pengajuan
                 WHERE pg2.id_member = pg.id_member AND d.status = 'belum_lunas') AS denda_aktif
         FROM pengajuan pg
         JOIN pengguna u ON u.id_pengguna = pg.id_member
         WHERE pg.id_pengajuan = ?
         FOR UPDATE`,
        [idPengajuan]
      );

      if (pgRows.length === 0) {
        await conn.rollback();
        return { sukses: false, pesan: 'Pengajuan tidak ditemukan.' };
      }
      if (pgRows[0].status !== 'diajukan') {
        await conn.rollback();
        return { sukses: false, pesan: 'Pengajuan ini sudah diproses sebelumnya.' };
      }
      if (pgRows[0].status_member !== 'aktif') {
        await conn.rollback();
        return { sukses: false, pesan: 'Akun anggota tidak aktif atau sedang diban.' };
      }
      if (Number(pgRows[0].denda_aktif ?? 0) > 0) {
        await conn.rollback();
        return {
          sukses: false,
          pesan: 'Anggota masih memiliki denda belum lunas. Selesaikan denda terlebih dahulu.',
        };
      }

      const { tanggal: tanggalPinjam } = ambilWaktuWibSekarang();
      const jatuhTempo = hitungJatuhTempoAwal(tanggalPinjam);

      await conn.query(
        `UPDATE pengajuan
         SET status = 'disetujui', id_petugas = ?, diproses_pada = NOW()
         WHERE id_pengajuan = ?`,
        [idPetugas, idPengajuan]
      );

      await conn.query(
        `UPDATE peminjaman
         SET status = 'dipinjam', tanggal_pinjam = ?, jatuh_tempo = ?
         WHERE id_pengajuan = ? AND status = 'diajukan'`,
        [tanggalPinjam, jatuhTempo, idPengajuan]
      );

      if (verifikasiHp) {
        await conn.query(
          'UPDATE pengguna SET hp_terverifikasi = 1, diubah_pada = CURRENT_TIMESTAMP WHERE id_pengguna = ?',
          [Number(pgRows[0].id_member)]
        );
      }

      await conn.commit();
      return {
        sukses: true,
        pesan: `Pengajuan ${pgRows[0].kode_pengajuan} disetujui. Jatuh tempo: ${jatuhTempo}.`,
      };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  /** Penolakan pengajuan dengan alasan wajib dan pengembalian stok (FR-16). */
  static async tolakPengajuan(
    idPengajuan: number,
    idPetugas: number,
    alasanTolak: string
  ): Promise<HasilPengajuan> {
    const alasan = alasanTolak.trim();
    if (!alasan || alasan.length > 255) {
      return { sukses: false, pesan: 'Alasan penolakan wajib diisi (maksimal 255 karakter).' };
    }

    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();

      const [pgRows] = await conn.query<RowDataPacket[]>(
        'SELECT id_pengajuan, kode_pengajuan, status FROM pengajuan WHERE id_pengajuan = ? FOR UPDATE',
        [idPengajuan]
      );
      if (pgRows.length === 0) {
        await conn.rollback();
        return { sukses: false, pesan: 'Pengajuan tidak ditemukan.' };
      }
      if (pgRows[0].status !== 'diajukan') {
        await conn.rollback();
        return { sukses: false, pesan: 'Pengajuan ini sudah diproses sebelumnya.' };
      }

      const [itemRows] = await conn.query<RowDataPacket[]>(
        "SELECT id_buku FROM peminjaman WHERE id_pengajuan = ? AND status = 'diajukan' FOR UPDATE",
        [idPengajuan]
      );

      for (const item of itemRows) {
        await conn.query(
          'UPDATE buku SET stok_tersedia = LEAST(jumlah_eksemplar, stok_tersedia + 1) WHERE id_buku = ?',
          [Number(item.id_buku)]
        );
      }

      await conn.query(
        "UPDATE peminjaman SET status = 'batal' WHERE id_pengajuan = ? AND status = 'diajukan'",
        [idPengajuan]
      );
      await conn.query(
        `UPDATE pengajuan
         SET status = 'ditolak', alasan_tolak = ?, id_petugas = ?, diproses_pada = NOW()
         WHERE id_pengajuan = ?`,
        [alasan, idPetugas, idPengajuan]
      );

      await conn.commit();
      return {
        sukses: true,
        pesan: `Pengajuan ${pgRows[0].kode_pengajuan} ditolak dan stok buku dikembalikan.`,
      };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }
}
