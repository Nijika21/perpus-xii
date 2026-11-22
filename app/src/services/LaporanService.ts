import { db } from '@/lib/db';
import {
  ambilWaktuWibSekarang,
  hitungHariBukaTerlambat,
  tambahHariKalender,
} from '@/lib/tanggal';
import { PengajuanService } from '@/services/PengajuanService';
import type { Denda, InfoKuotaMember, Peminjaman, Pengajuan } from '@/types/database';
import { RowDataPacket } from 'mysql2/promise';

export interface RingkasanBerandaMember {
  kuota: InfoKuotaMember;
  pengajuanAktif: Pengajuan[];
  sedangDipinjam: Peminjaman[];
  pengingatJatuhTempo: Peminjaman[];
  dendaBelumLunas: Denda[];
}

export interface RiwayatMemberData {
  riwayatPinjaman: Peminjaman[];
  riwayatDenda: Denda[];
}

export interface RingkasanDashboardPetugas {
  antreanAmbilHariIni: number;
  antreanKembaliHariIni: number;
  totalAntreanHariIni: number;
  sedangDipinjam: number;
  terlambat: number;
  nominalDendaBelumLunas: number;
  jumlahDendaBelumLunas: number;
}

export interface HasilRiwayatPetugas {
  items: Peminjaman[];
  total: number;
  halaman: number;
  totalHalaman: number;
}

export interface RekapLaporanCetak {
  dari: string;
  sampai: string;
  statistik: {
    totalPengajuan: number;
    totalDipinjam: number;
    totalDikembalikan: number;
    totalDendaLunas: number;
    totalDendaBelumLunas: number;
    jumlahDendaDihapuskan: number;
  };
  daftarTransaksi: Peminjaman[];
  daftarDenda: Denda[];
}

/**
 * Layanan OOP untuk ringkasan pinjaman member, riwayat, dashboard statistik,
 * dan laporan cetak petugas (FR-12, FR-13, FR-14, FR-24, FR-26, FR-27).
 */
export class LaporanService {
  // Mengambil ringkasan kuota, pengajuan aktif, pinjaman berjalan, pengingat, dan denda milik member.
  static async ringkasanBerandaMember(idMember: number): Promise<RingkasanBerandaMember> {
    const kuota = await PengajuanService.infoKuotaMember(idMember);
    const { tanggal: hariIni } = ambilWaktuWibSekarang();
    const besok = tambahHariKalender(hariIni, 1);

    const [pgRows, pmRows, dendaRows] = await Promise.all([
      db.query<RowDataPacket[]>(
        `SELECT id_pengajuan, kode_pengajuan, id_member,
                DATE_FORMAT(tanggal_ambil, '%Y-%m-%d') AS tanggal_ambil,
                status, alasan_tolak, id_petugas,
                DATE_FORMAT(diajukan_pada, '%Y-%m-%d %H:%i') AS diajukan_pada
         FROM pengajuan
         WHERE id_member = ? AND status = 'diajukan'
         ORDER BY tanggal_ambil ASC, diajukan_pada ASC`,
        [idMember]
      ),
      db.query<RowDataPacket[]>(
        `SELECT pm.id_peminjaman, pm.id_buku, pm.id_pengajuan, pm.status,
                DATE_FORMAT(pm.tanggal_pinjam, '%Y-%m-%d') AS tanggal_pinjam,
                DATE_FORMAT(pm.jatuh_tempo, '%Y-%m-%d') AS jatuh_tempo,
                pm.jumlah_perpanjangan,
                DATE_FORMAT(pm.rencana_kembali, '%Y-%m-%d') AS rencana_kembali,
                b.judul, b.penulis, b.cover, pg.kode_pengajuan
         FROM peminjaman pm
         JOIN pengajuan pg ON pg.id_pengajuan = pm.id_pengajuan
         JOIN buku b ON b.id_buku = pm.id_buku
         WHERE pg.id_member = ? AND pm.status = 'dipinjam'
         ORDER BY pm.jatuh_tempo ASC`,
        [idMember]
      ),
      db.query<RowDataPacket[]>(
        `SELECT d.id_denda, d.id_peminjaman, d.jenis, d.nominal, d.status, d.alasan_hapus,
                DATE_FORMAT(d.dibuat_pada, '%Y-%m-%d %H:%i') AS dibuat_pada,
                DATE_FORMAT(d.dibayar_pada, '%Y-%m-%d %H:%i') AS dibayar_pada,
                b.judul, pg.kode_pengajuan
         FROM denda d
         JOIN peminjaman pm ON pm.id_peminjaman = d.id_peminjaman
         JOIN pengajuan pg ON pg.id_pengajuan = pm.id_pengajuan
         JOIN buku b ON b.id_buku = pm.id_buku
         WHERE pg.id_member = ? AND d.status = 'belum_lunas'
         ORDER BY d.dibuat_pada DESC`,
        [idMember]
      ),
    ]);

    const idsPg = pgRows[0].map((r) => Number(r.id_pengajuan));
    const mapItems = await PengajuanService.muatItemBukuPengajuan(idsPg);

    const pengajuanAktif: Pengajuan[] = pgRows[0].map((r) => ({
      id_pengajuan: Number(r.id_pengajuan),
      kode_pengajuan: String(r.kode_pengajuan),
      id_member: Number(r.id_member),
      tanggal_ambil: String(r.tanggal_ambil),
      status: r.status,
      alasan_tolak: r.alasan_tolak ?? null,
      id_petugas: r.id_petugas ? Number(r.id_petugas) : null,
      diajukan_pada: String(r.diajukan_pada),
      diproses_pada: null,
      buku_items: mapItems.get(Number(r.id_pengajuan)) ?? [],
    }));

    const sedangDipinjam: Peminjaman[] = pmRows[0].map((r) => {
      const jt = String(r.jatuh_tempo);
      const hariTerlambat = hitungHariBukaTerlambat(jt, hariIni);
      return {
        id_peminjaman: Number(r.id_peminjaman),
        id_buku: Number(r.id_buku),
        id_pengajuan: Number(r.id_pengajuan),
        status: r.status,
        tanggal_pinjam: String(r.tanggal_pinjam),
        jatuh_tempo: jt,
        jumlah_perpanjangan: Number(r.jumlah_perpanjangan),
        rencana_kembali: r.rencana_kembali ? String(r.rencana_kembali) : null,
        tanggal_kembali: null,
        kondisi: null,
        perubahan_skor: null,
        judul: String(r.judul),
        penulis: String(r.penulis),
        cover: (r.cover as string | null) ?? null,
        kode_pengajuan: String(r.kode_pengajuan),
        hari_terlambat: hariTerlambat,
        estimasi_denda_telat: hariTerlambat * 500,
      };
    });

    // Pengingat mulai H-1 hingga hari jatuh tempo (FR-12)
    const pengingatJatuhTempo = sedangDipinjam.filter(
      (p) => p.jatuh_tempo && p.jatuh_tempo >= hariIni && p.jatuh_tempo <= besok
    );

    const dendaBelumLunas: Denda[] = dendaRows[0].map((r) => ({
      id_denda: Number(r.id_denda),
      id_peminjaman: Number(r.id_peminjaman),
      jenis: r.jenis,
      nominal: Number(r.nominal),
      status: r.status,
      alasan_hapus: r.alasan_hapus ?? null,
      dibuat_pada: String(r.dibuat_pada),
      dibayar_pada: r.dibayar_pada ? String(r.dibayar_pada) : null,
      judul: String(r.judul),
      kode_pengajuan: String(r.kode_pengajuan),
    }));

    return {
      kuota,
      pengajuanAktif,
      sedangDipinjam,
      pengingatJatuhTempo,
      dendaBelumLunas,
    };
  }

  /** Riwayat peminjaman dan denda milik member yang sedang login (FR-14). */
  static async riwayatMember(idMember: number): Promise<RiwayatMemberData> {
    await PengajuanService.periksaKedaluwarsa();

    const [[pinjamRows], [dendaRows]] = await Promise.all([
      db.query<RowDataPacket[]>(
        `SELECT pm.id_peminjaman, pm.id_buku, pm.id_pengajuan, pm.status,
                DATE_FORMAT(pm.tanggal_pinjam, '%Y-%m-%d') AS tanggal_pinjam,
                DATE_FORMAT(pm.jatuh_tempo, '%Y-%m-%d') AS jatuh_tempo,
                pm.jumlah_perpanjangan,
                DATE_FORMAT(pm.tanggal_kembali, '%Y-%m-%d') AS tanggal_kembali,
                pm.kondisi, pm.perubahan_skor,
                b.judul, b.penulis, b.cover,
                pg.kode_pengajuan, pg.status AS status_pengajuan, pg.alasan_tolak,
                DATE_FORMAT(pg.tanggal_ambil, '%Y-%m-%d') AS tanggal_ambil
         FROM peminjaman pm
         JOIN pengajuan pg ON pg.id_pengajuan = pm.id_pengajuan
         JOIN buku b ON b.id_buku = pm.id_buku
         WHERE pg.id_member = ?
         ORDER BY pm.id_peminjaman DESC
         LIMIT 100`,
        [idMember]
      ),
      db.query<RowDataPacket[]>(
        `SELECT d.id_denda, d.id_peminjaman, d.jenis, d.nominal, d.status, d.alasan_hapus,
                DATE_FORMAT(d.dibuat_pada, '%Y-%m-%d %H:%i') AS dibuat_pada,
                DATE_FORMAT(d.dibayar_pada, '%Y-%m-%d %H:%i') AS dibayar_pada,
                b.judul, pg.kode_pengajuan
         FROM denda d
         JOIN peminjaman pm ON pm.id_peminjaman = d.id_peminjaman
         JOIN pengajuan pg ON pg.id_pengajuan = pm.id_pengajuan
         JOIN buku b ON b.id_buku = pm.id_buku
         WHERE pg.id_member = ?
         ORDER BY d.dibuat_pada DESC
         LIMIT 100`,
        [idMember]
      ),
    ]);

    return {
      riwayatPinjaman: pinjamRows.map((r) => ({
        id_peminjaman: Number(r.id_peminjaman),
        id_buku: Number(r.id_buku),
        id_pengajuan: Number(r.id_pengajuan),
        status: r.status,
        tanggal_pinjam: r.tanggal_pinjam ? String(r.tanggal_pinjam) : null,
        jatuh_tempo: r.jatuh_tempo ? String(r.jatuh_tempo) : null,
        jumlah_perpanjangan: Number(r.jumlah_perpanjangan),
        rencana_kembali: null,
        tanggal_kembali: r.tanggal_kembali ? String(r.tanggal_kembali) : null,
        kondisi: r.kondisi ?? null,
        perubahan_skor: r.perubahan_skor !== null ? Number(r.perubahan_skor) : null,
        judul: String(r.judul),
        penulis: String(r.penulis),
        cover: (r.cover as string | null) ?? null,
        kode_pengajuan: String(r.kode_pengajuan),
        tanggal_ambil: String(r.tanggal_ambil),
        status_pengajuan: r.status_pengajuan,
        alasan_tolak: r.alasan_tolak ?? null,
      })),
      riwayatDenda: dendaRows.map((r) => ({
        id_denda: Number(r.id_denda),
        id_peminjaman: Number(r.id_peminjaman),
        jenis: r.jenis,
        nominal: Number(r.nominal),
        status: r.status,
        alasan_hapus: r.alasan_hapus ?? null,
        dibuat_pada: String(r.dibuat_pada),
        dibayar_pada: r.dibayar_pada ? String(r.dibayar_pada) : null,
        judul: String(r.judul),
        kode_pengajuan: String(r.kode_pengajuan),
      })),
    };
  }

  /** Statistik ringkas dashboard petugas (FR-26), memakai tanggal WIB. */
  static async ringkasanDashboardPetugas(): Promise<RingkasanDashboardPetugas> {
    await PengajuanService.periksaKedaluwarsa();
    const { tanggal: hariIni } = ambilWaktuWibSekarang();

    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT
        (SELECT COUNT(*) FROM pengajuan WHERE status = 'diajukan' AND tanggal_ambil = ?) AS ambil_hari_ini,
        (SELECT COUNT(*) FROM peminjaman WHERE status = 'dipinjam' AND rencana_kembali = ?) AS kembali_hari_ini,
        (SELECT COUNT(*) FROM peminjaman WHERE status = 'dipinjam') AS sedang_dipinjam,
        (SELECT COUNT(*) FROM peminjaman WHERE status = 'dipinjam' AND jatuh_tempo < ?) AS terlambat,
        (SELECT COALESCE(SUM(nominal), 0) FROM denda WHERE status = 'belum_lunas') AS nominal_denda,
        (SELECT COUNT(*) FROM denda WHERE status = 'belum_lunas') AS jumlah_denda`,
      [hariIni, hariIni, hariIni]
    );

    const ambil = Number(rows[0]?.ambil_hari_ini ?? 0);
    const kembali = Number(rows[0]?.kembali_hari_ini ?? 0);

    return {
      antreanAmbilHariIni: ambil,
      antreanKembaliHariIni: kembali,
      totalAntreanHariIni: ambil + kembali,
      sedangDipinjam: Number(rows[0]?.sedang_dipinjam ?? 0),
      terlambat: Number(rows[0]?.terlambat ?? 0),
      nominalDendaBelumLunas: Number(rows[0]?.nominal_denda ?? 0),
      jumlahDendaBelumLunas: Number(rows[0]?.jumlah_denda ?? 0),
    };
  }

  /** Riwayat peminjaman seluruh member dengan filter member, rentang tanggal, dan paginasi (FR-24). */
  static async riwayatSeluruhMember(opsi?: {
    q?: string;
    dari?: string;
    sampai?: string;
    halaman?: number;
    perHalaman?: number;
  }): Promise<HasilRiwayatPetugas> {
    await PengajuanService.periksaKedaluwarsa();

    const perHalaman = Math.max(5, Math.min(50, opsi?.perHalaman ?? 15));
    const halaman = Math.max(1, opsi?.halaman ?? 1);
    const offset = (halaman - 1) * perHalaman;

    const kondisi: string[] = ['1=1'];
    const params: (string | number)[] = [];

    if (opsi?.q?.trim()) {
      const pola = `%${opsi.q.trim()}%`;
      kondisi.push('(u.username LIKE ? OR pg.kode_pengajuan LIKE ? OR b.judul LIKE ?)');
      params.push(pola, pola, pola);
    }
    if (opsi?.dari?.trim()) {
      kondisi.push('DATE(pg.diajukan_pada) >= ?');
      params.push(opsi.dari.trim());
    }
    if (opsi?.sampai?.trim()) {
      kondisi.push('DATE(pg.diajukan_pada) <= ?');
      params.push(opsi.sampai.trim());
    }

    const whereSql = kondisi.join(' AND ');

    const [[countRows], [rows]] = await Promise.all([
      db.query<RowDataPacket[]>(
        `SELECT COUNT(*) AS total
         FROM peminjaman pm
         JOIN pengajuan pg ON pg.id_pengajuan = pm.id_pengajuan
         JOIN buku b ON b.id_buku = pm.id_buku
         JOIN pengguna u ON u.id_pengguna = pg.id_member
         WHERE ${whereSql}`,
        params
      ),
      db.query<RowDataPacket[]>(
        `SELECT pm.id_peminjaman, pm.id_buku, pm.id_pengajuan, pm.status,
                DATE_FORMAT(pm.tanggal_pinjam, '%Y-%m-%d') AS tanggal_pinjam,
                DATE_FORMAT(pm.jatuh_tempo, '%Y-%m-%d') AS jatuh_tempo,
                pm.jumlah_perpanjangan,
                DATE_FORMAT(pm.tanggal_kembali, '%Y-%m-%d') AS tanggal_kembali,
                pm.kondisi, pm.perubahan_skor,
                b.judul, pg.kode_pengajuan, pg.status AS status_pengajuan,
                DATE_FORMAT(pg.tanggal_ambil, '%Y-%m-%d') AS tanggal_ambil,
                u.username
         FROM peminjaman pm
         JOIN pengajuan pg ON pg.id_pengajuan = pm.id_pengajuan
         JOIN buku b ON b.id_buku = pm.id_buku
         JOIN pengguna u ON u.id_pengguna = pg.id_member
         WHERE ${whereSql}
         ORDER BY pm.id_peminjaman DESC
         LIMIT ? OFFSET ?`,
        [...params, perHalaman, offset]
      ),
    ]);

    const total = Number(countRows[0]?.total ?? 0);
    return {
      items: rows.map((r) => ({
        id_peminjaman: Number(r.id_peminjaman),
        id_buku: Number(r.id_buku),
        id_pengajuan: Number(r.id_pengajuan),
        status: r.status,
        tanggal_pinjam: r.tanggal_pinjam ? String(r.tanggal_pinjam) : null,
        jatuh_tempo: r.jatuh_tempo ? String(r.jatuh_tempo) : null,
        jumlah_perpanjangan: Number(r.jumlah_perpanjangan),
        rencana_kembali: null,
        tanggal_kembali: r.tanggal_kembali ? String(r.tanggal_kembali) : null,
        kondisi: r.kondisi ?? null,
        perubahan_skor: r.perubahan_skor !== null ? Number(r.perubahan_skor) : null,
        judul: String(r.judul),
        kode_pengajuan: String(r.kode_pengajuan),
        status_pengajuan: r.status_pengajuan,
        tanggal_ambil: String(r.tanggal_ambil),
        username: String(r.username),
      })),
      total,
      halaman,
      totalHalaman: Math.max(1, Math.ceil(total / perHalaman)),
    };
  }

  /** Rekap laporan ramah cetak per rentang tanggal; tidak menghitung denda 'dihapuskan' (FR-27). */
  static async rekapLaporanCetak(opsi?: {
    dari?: string;
    sampai?: string;
  }): Promise<RekapLaporanCetak> {
    await PengajuanService.periksaKedaluwarsa();
    const { tanggal: hariIni } = ambilWaktuWibSekarang();
    const awalBulan = `${hariIni.slice(0, 7)}-01`;
    const dari = opsi?.dari?.trim() || awalBulan;
    const sampai = opsi?.sampai?.trim() || hariIni;

    const [[statRows], [transaksiRows], [dendaRows]] = await Promise.all([
      db.query<RowDataPacket[]>(
        `SELECT
          (SELECT COUNT(*) FROM pengajuan WHERE DATE(diajukan_pada) BETWEEN ? AND ?) AS total_pengajuan,
          (SELECT COUNT(*) FROM peminjaman pm JOIN pengajuan pg ON pg.id_pengajuan = pm.id_pengajuan
           WHERE pm.status = 'dipinjam' AND DATE(pg.diajukan_pada) BETWEEN ? AND ?) AS total_dipinjam,
          (SELECT COUNT(*) FROM peminjaman
           WHERE status = 'dikembalikan' AND tanggal_kembali BETWEEN ? AND ?) AS total_dikembalikan,
          (SELECT COALESCE(SUM(nominal), 0) FROM denda
           WHERE status = 'lunas' AND DATE(dibayar_pada) BETWEEN ? AND ?) AS total_denda_lunas,
          (SELECT COALESCE(SUM(nominal), 0) FROM denda
           WHERE status = 'belum_lunas' AND DATE(dibuat_pada) BETWEEN ? AND ?) AS total_denda_belum_lunas,
          (SELECT COUNT(*) FROM denda
           WHERE status = 'dihapuskan' AND DATE(dibuat_pada) BETWEEN ? AND ?) AS jumlah_dihapuskan`,
        [dari, sampai, dari, sampai, dari, sampai, dari, sampai, dari, sampai, dari, sampai]
      ),
      db.query<RowDataPacket[]>(
        `SELECT pm.id_peminjaman, pm.id_buku, pm.id_pengajuan, pm.status,
                DATE_FORMAT(pm.tanggal_pinjam, '%Y-%m-%d') AS tanggal_pinjam,
                DATE_FORMAT(pm.jatuh_tempo, '%Y-%m-%d') AS jatuh_tempo,
                pm.jumlah_perpanjangan,
                DATE_FORMAT(pm.tanggal_kembali, '%Y-%m-%d') AS tanggal_kembali,
                pm.kondisi, pm.perubahan_skor,
                b.judul, pg.kode_pengajuan, pg.status AS status_pengajuan,
                DATE_FORMAT(pg.tanggal_ambil, '%Y-%m-%d') AS tanggal_ambil,
                u.username
         FROM peminjaman pm
         JOIN pengajuan pg ON pg.id_pengajuan = pm.id_pengajuan
         JOIN buku b ON b.id_buku = pm.id_buku
         JOIN pengguna u ON u.id_pengguna = pg.id_member
         WHERE DATE(pg.diajukan_pada) BETWEEN ? AND ?
         ORDER BY pm.id_peminjaman DESC`,
        [dari, sampai]
      ),
      db.query<RowDataPacket[]>(
        `SELECT d.id_denda, d.id_peminjaman, d.jenis, d.nominal, d.status, d.alasan_hapus,
                DATE_FORMAT(d.dibuat_pada, '%Y-%m-%d %H:%i') AS dibuat_pada,
                DATE_FORMAT(d.dibayar_pada, '%Y-%m-%d %H:%i') AS dibayar_pada,
                b.judul, pg.kode_pengajuan, u.username
         FROM denda d
         JOIN peminjaman pm ON pm.id_peminjaman = d.id_peminjaman
         JOIN pengajuan pg ON pg.id_pengajuan = pm.id_pengajuan
         JOIN buku b ON b.id_buku = pm.id_buku
         JOIN pengguna u ON u.id_pengguna = pg.id_member
         WHERE d.status IN ('belum_lunas', 'lunas')
           AND DATE(d.dibuat_pada) BETWEEN ? AND ?
         ORDER BY d.dibuat_pada DESC`,
        [dari, sampai]
      ),
    ]);

    return {
      dari,
      sampai,
      statistik: {
        totalPengajuan: Number(statRows[0]?.total_pengajuan ?? 0),
        totalDipinjam: Number(statRows[0]?.total_dipinjam ?? 0),
        totalDikembalikan: Number(statRows[0]?.total_dikembalikan ?? 0),
        totalDendaLunas: Number(statRows[0]?.total_denda_lunas ?? 0),
        totalDendaBelumLunas: Number(statRows[0]?.total_denda_belum_lunas ?? 0),
        jumlahDendaDihapuskan: Number(statRows[0]?.jumlah_dihapuskan ?? 0),
      },
      daftarTransaksi: transaksiRows.map((r) => ({
        id_peminjaman: Number(r.id_peminjaman),
        id_buku: Number(r.id_buku),
        id_pengajuan: Number(r.id_pengajuan),
        status: r.status,
        tanggal_pinjam: r.tanggal_pinjam ? String(r.tanggal_pinjam) : null,
        jatuh_tempo: r.jatuh_tempo ? String(r.jatuh_tempo) : null,
        jumlah_perpanjangan: Number(r.jumlah_perpanjangan),
        rencana_kembali: null,
        tanggal_kembali: r.tanggal_kembali ? String(r.tanggal_kembali) : null,
        kondisi: r.kondisi ?? null,
        perubahan_skor: r.perubahan_skor !== null ? Number(r.perubahan_skor) : null,
        judul: String(r.judul),
        kode_pengajuan: String(r.kode_pengajuan),
        status_pengajuan: r.status_pengajuan,
        tanggal_ambil: String(r.tanggal_ambil),
        username: String(r.username),
      })),
      daftarDenda: dendaRows.map((r) => ({
        id_denda: Number(r.id_denda),
        id_peminjaman: Number(r.id_peminjaman),
        jenis: r.jenis,
        nominal: Number(r.nominal),
        status: r.status,
        alasan_hapus: r.alasan_hapus ?? null,
        dibuat_pada: String(r.dibuat_pada),
        dibayar_pada: r.dibayar_pada ? String(r.dibayar_pada) : null,
        judul: String(r.judul),
        kode_pengajuan: String(r.kode_pengajuan),
        username: String(r.username),
      })),
    };
  }
}
