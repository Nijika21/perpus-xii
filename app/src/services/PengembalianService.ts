import { db, jalankanTransaksi } from '@/lib/db';
import {
  ambilWaktuWibSekarang,
  daftarHariBukaKeDepan,
  formatRupiah,
  hitungHariBukaTerlambat,
  hitungJatuhTempoPerpanjangan,
  hitungPerubahanSkor,
} from '@/lib/tanggal';
import { PengajuanService } from '@/services/PengajuanService';
import type { Denda, Peminjaman } from '@/types/database';
import { ResultSetHeader, RowDataPacket } from 'mysql2/promise';

export interface HasilPengembalian {
  sukses: boolean;
  pesan: string;
}

/**
 * Layanan OOP untuk perpanjangan, penjadwalan kembali, proses pengembalian buku,
 * perhitungan denda/skor kredit, serta pengelolaan data denda.
 */
export class PengembalianService {
  // Memperpanjang jatuh tempo pinjaman aktif (maks 2x, 1-7 hari, hanya jika belum terlambat)
  static async perpanjangPinjaman(
    idMember: number,
    idPeminjaman: number,
    tambahHari: number
  ): Promise<HasilPengembalian> {
    if (!Number.isInteger(tambahHari) || tambahHari < 1 || tambahHari > 7) {
      return { sukses: false, pesan: 'Durasi perpanjangan harus antara 1 hingga 7 hari.' };
    }

    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT pm.id_peminjaman, pm.status, pm.jumlah_perpanjangan,
              DATE_FORMAT(pm.jatuh_tempo, '%Y-%m-%d') AS jatuh_tempo,
              b.judul
       FROM peminjaman pm
       JOIN pengajuan pg ON pg.id_pengajuan = pm.id_pengajuan
       JOIN buku b ON b.id_buku = pm.id_buku
       WHERE pm.id_peminjaman = ? AND pg.id_member = ?
       LIMIT 1`,
      [idPeminjaman, idMember]
    );

    if (rows.length === 0 || rows[0].status !== 'dipinjam') {
      return { sukses: false, pesan: 'Data pinjaman aktif tidak ditemukan.' };
    }

    const jumlahPerpanjangan = Number(rows[0].jumlah_perpanjangan);
    if (jumlahPerpanjangan >= 2) {
      return {
        sukses: false,
        pesan: 'Batas maksimal perpanjangan (2 kali) untuk buku ini telah tercapai.',
      };
    }

    const jatuhTempoLama = String(rows[0].jatuh_tempo);
    const { tanggal: hariIni } = ambilWaktuWibSekarang();
    if (jatuhTempoLama < hariIni) {
      return {
        sukses: false,
        pesan: 'Pinjaman yang sudah melewati jatuh tempo tidak dapat diperpanjang.',
      };
    }

    const jatuhTempoBaru = hitungJatuhTempoPerpanjangan(jatuhTempoLama, tambahHari);
    const [upd] = await db.query<ResultSetHeader>(
      `UPDATE peminjaman
       SET jatuh_tempo = ?, jumlah_perpanjangan = jumlah_perpanjangan + 1
       WHERE id_peminjaman = ? AND status = 'dipinjam' AND jumlah_perpanjangan = ?`,
      [jatuhTempoBaru, idPeminjaman, jumlahPerpanjangan]
    );

    if (upd.affectedRows === 0) {
      return { sukses: false, pesan: 'Gagal memproses perpanjangan. Silakan coba lagi.' };
    }

    return {
      sukses: true,
      pesan: `Pinjaman "${rows[0].judul}" diperpanjang hingga ${jatuhTempoBaru}.`,
    };
  }

  // Mencatat tanggal rencana pengembalian buku oleh member agar masuk antrean petugas
  static async jadwalkanKembali(
    idMember: number,
    idPeminjaman: number,
    tanggalRencana: string
  ): Promise<HasilPengembalian> {
    const hariBukaValid = daftarHariBukaKeDepan(3);
    if (!hariBukaValid.includes(tanggalRencana)) {
      return {
        sukses: false,
        pesan: 'Tanggal rencana kembali harus hari buka (Senin–Sabtu), maks 3 hari buka ke depan.',
      };
    }

    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT pm.id_peminjaman, pm.status, b.judul
       FROM peminjaman pm
       JOIN pengajuan pg ON pg.id_pengajuan = pm.id_pengajuan
       JOIN buku b ON b.id_buku = pm.id_buku
       WHERE pm.id_peminjaman = ? AND pg.id_member = ?
       LIMIT 1`,
      [idPeminjaman, idMember]
    );

    if (rows.length === 0 || rows[0].status !== 'dipinjam') {
      return { sukses: false, pesan: 'Data pinjaman aktif tidak ditemukan.' };
    }

    await db.query('UPDATE peminjaman SET rencana_kembali = ? WHERE id_peminjaman = ?', [
      tanggalRencana,
      idPeminjaman,
    ]);

    return {
      sukses: true,
      pesan: `Jadwal kembali "${rows[0].judul}" tercatat untuk ${tanggalRencana} (sebelum 15.00 WIB).`,
    };
  }

  // Mengambil daftar pinjaman aktif atau antrean rencana kembali untuk petugas
  static async daftarPinjamanAktifPetugas(opsi?: {
    tanggalRencana?: string;
    hanyaRencana?: boolean;
    q?: string;
  }): Promise<Peminjaman[]> {
    await PengajuanService.periksaKedaluwarsa();

    const kondisi: string[] = ["pm.status = 'dipinjam'"];
    const params: (string | number)[] = [];

    if (opsi?.hanyaRencana) {
      if (opsi.tanggalRencana) {
        kondisi.push('pm.rencana_kembali = ?');
        params.push(opsi.tanggalRencana);
      } else {
        kondisi.push('pm.rencana_kembali IS NOT NULL');
      }
    }

    if (opsi?.q?.trim()) {
      const pola = `%${opsi.q.trim()}%`;
      kondisi.push('(pg.kode_pengajuan LIKE ? OR u.username LIKE ? OR b.judul LIKE ?)');
      params.push(pola, pola, pola);
    }

    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT pm.id_peminjaman, pm.id_buku, pm.id_pengajuan, pm.status,
              DATE_FORMAT(pm.tanggal_pinjam, '%Y-%m-%d') AS tanggal_pinjam,
              DATE_FORMAT(pm.jatuh_tempo, '%Y-%m-%d') AS jatuh_tempo,
              pm.jumlah_perpanjangan,
              DATE_FORMAT(pm.rencana_kembali, '%Y-%m-%d') AS rencana_kembali,
              b.judul, b.penulis, b.cover,
              pg.kode_pengajuan, pg.id_member,
              u.username, u.no_hp, u.skor, u.hp_terverifikasi
       FROM peminjaman pm
       JOIN pengajuan pg ON pg.id_pengajuan = pm.id_pengajuan
       JOIN buku b ON b.id_buku = pm.id_buku
       JOIN pengguna u ON u.id_pengguna = pg.id_member
       WHERE ${kondisi.join(' AND ')}
       ORDER BY pm.jatuh_tempo ASC, pm.id_peminjaman ASC`,
      params
    );

    const { tanggal: hariIni } = ambilWaktuWibSekarang();

    return rows.map((r) => {
      const jatuhTempo = String(r.jatuh_tempo);
      const hariTerlambat = hitungHariBukaTerlambat(jatuhTempo, hariIni);
      return {
        id_peminjaman: Number(r.id_peminjaman),
        id_buku: Number(r.id_buku),
        id_pengajuan: Number(r.id_pengajuan),
        status: r.status,
        tanggal_pinjam: String(r.tanggal_pinjam),
        jatuh_tempo: jatuhTempo,
        jumlah_perpanjangan: Number(r.jumlah_perpanjangan),
        rencana_kembali: r.rencana_kembali ? String(r.rencana_kembali) : null,
        tanggal_kembali: null,
        kondisi: null,
        perubahan_skor: null,
        judul: String(r.judul),
        penulis: String(r.penulis),
        cover: (r.cover as string | null) ?? null,
        kode_pengajuan: String(r.kode_pengajuan),
        id_member: Number(r.id_member),
        username: String(r.username),
        no_hp: String(r.no_hp),
        skor: Number(r.skor),
        hp_terverifikasi: Number(r.hp_terverifikasi),
        hari_terlambat: hariTerlambat,
        estimasi_denda_telat: hariTerlambat * 500,
      };
    });
  }

  // Memproses pengembalian buku, menghitung denda telat/fisik, memperbarui stok dan skor
  static async prosesPengembalian(params: {
    idPeminjaman: number;
    kondisi: 'baik' | 'rusak' | 'hilang';
    nominalDendaFisik?: number;
    langsungLunas?: boolean;
  }): Promise<HasilPengembalian> {
    const { idPeminjaman, kondisi, nominalDendaFisik = 0, langsungLunas = false } = params;

    if (!['baik', 'rusak', 'hilang'].includes(kondisi)) {
      return { sukses: false, pesan: 'Kondisi fisik buku tidak valid.' };
    }
    if (
      (kondisi === 'rusak' || kondisi === 'hilang') &&
      (!Number.isInteger(nominalDendaFisik) || nominalDendaFisik <= 0)
    ) {
      return {
        sukses: false,
        pesan: `Nominal denda untuk buku ${kondisi} wajib diisi lebih dari Rp0.`,
      };
    }

    return jalankanTransaksi(async (conn) => {
      const [rows] = await conn.query<RowDataPacket[]>(
        `SELECT pm.id_peminjaman, pm.id_buku, pm.status,
                DATE_FORMAT(pm.jatuh_tempo, '%Y-%m-%d') AS jatuh_tempo,
                pg.id_member, u.skor, u.username, b.judul
         FROM peminjaman pm
         JOIN pengajuan pg ON pg.id_pengajuan = pm.id_pengajuan
         JOIN pengguna u ON u.id_pengguna = pg.id_member
         JOIN buku b ON b.id_buku = pm.id_buku
         WHERE pm.id_peminjaman = ?
         FOR UPDATE`,
        [idPeminjaman]
      );

      if (rows.length === 0 || rows[0].status !== 'dipinjam') {
        return { sukses: false, pesan: 'Peminjaman ini sudah dikembalikan atau tidak ditemukan.' };
      }

      const row = rows[0];
      const { tanggal: tanggalKembali } = ambilWaktuWibSekarang();
      const hariTerlambat = hitungHariBukaTerlambat(String(row.jatuh_tempo), tanggalKembali);
      const dendaTelat = hariTerlambat * 500;
      const { perubahan, skorBaru } = hitungPerubahanSkor(
        hariTerlambat > 0,
        kondisi,
        Number(row.skor)
      );

      await conn.query(
        `UPDATE peminjaman
         SET status = 'dikembalikan',
             tanggal_kembali = ?,
             kondisi = ?,
             perubahan_skor = ?,
             rencana_kembali = NULL
         WHERE id_peminjaman = ?`,
        [tanggalKembali, kondisi, perubahan, idPeminjaman]
      );

      if (kondisi === 'hilang') {
        // Evaluasi stok_tersedia dulu karena MySQL mengeksekusi SET dari kiri ke kanan
        await conn.query(
          `UPDATE buku
           SET stok_tersedia = LEAST(GREATEST(0, jumlah_eksemplar - 1), stok_tersedia),
               jumlah_eksemplar = GREATEST(0, jumlah_eksemplar - 1)
           WHERE id_buku = ?`,
          [Number(row.id_buku)]
        );
      } else {
        await conn.query(
          `UPDATE buku
           SET stok_tersedia = LEAST(jumlah_eksemplar, stok_tersedia + 1)
           WHERE id_buku = ?`,
          [Number(row.id_buku)]
        );
      }

      await conn.query(
        'UPDATE pengguna SET skor = ?, diubah_pada = CURRENT_TIMESTAMP WHERE id_pengguna = ?',
        [skorBaru, Number(row.id_member)]
      );

      const statusDenda = langsungLunas ? 'lunas' : 'belum_lunas';
      if (dendaTelat > 0) {
        await conn.query(
          `INSERT INTO denda (id_peminjaman, jenis, nominal, status, dibayar_pada)
           VALUES (?, 'telat', ?, ?, ${langsungLunas ? 'NOW()' : 'NULL'})`,
          [idPeminjaman, dendaTelat, statusDenda]
        );
      }

      if ((kondisi === 'rusak' || kondisi === 'hilang') && nominalDendaFisik > 0) {
        await conn.query(
          `INSERT INTO denda (id_peminjaman, jenis, nominal, status, dibayar_pada)
           VALUES (?, ?, ?, ?, ${langsungLunas ? 'NOW()' : 'NULL'})`,
          [idPeminjaman, kondisi, nominalDendaFisik, statusDenda]
        );
      }

      const totalDenda = dendaTelat + (kondisi !== 'baik' ? nominalDendaFisik : 0);
      const infoDenda =
        totalDenda > 0
          ? ` Total denda ${formatRupiah(totalDenda)} (${langsungLunas ? 'Lunas' : 'Belum Lunas'}).`
          : '';
      const tandaSkor = perubahan >= 0 ? `+${perubahan}` : `${perubahan}`;

      return {
        sukses: true,
        pesan: `Pengembalian "${row.judul}" (${row.username}) selesai. Skor: ${tandaSkor} (menjadi ${skorBaru}).${infoDenda}`,
      };
    });
  }

  // Mengambil daftar seluruh denda dengan filter status dan kata kunci pencarian
  static async daftarDenda(opsi?: {
    status?: 'semua' | 'belum_lunas' | 'lunas' | 'dihapuskan';
    q?: string;
  }): Promise<Denda[]> {
    const kondisi: string[] = ['1=1'];
    const params: string[] = [];

    if (
      opsi?.status === 'belum_lunas' ||
      opsi?.status === 'lunas' ||
      opsi?.status === 'dihapuskan'
    ) {
      kondisi.push('d.status = ?');
      params.push(opsi.status);
    }

    if (opsi?.q?.trim()) {
      const pola = `%${opsi.q.trim()}%`;
      kondisi.push('(u.username LIKE ? OR pg.kode_pengajuan LIKE ? OR b.judul LIKE ?)');
      params.push(pola, pola, pola);
    }

    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT d.id_denda, d.id_peminjaman, d.jenis, d.nominal, d.status, d.alasan_hapus,
              DATE_FORMAT(d.dibuat_pada, '%Y-%m-%d %H:%i') AS dibuat_pada,
              DATE_FORMAT(d.dibayar_pada, '%Y-%m-%d %H:%i') AS dibayar_pada,
              pm.id_buku, DATE_FORMAT(pm.tanggal_kembali, '%Y-%m-%d') AS tanggal_kembali,
              b.judul, pg.kode_pengajuan, pg.id_member, u.username
       FROM denda d
       JOIN peminjaman pm ON pm.id_peminjaman = d.id_peminjaman
       JOIN pengajuan pg ON pg.id_pengajuan = pm.id_pengajuan
       JOIN buku b ON b.id_buku = pm.id_buku
       JOIN pengguna u ON u.id_pengguna = pg.id_member
       WHERE ${kondisi.join(' AND ')}
       ORDER BY FIELD(d.status, 'belum_lunas', 'lunas', 'dihapuskan'), d.dibuat_pada DESC`,
      params
    );

    return rows.map((r) => ({
      id_denda: Number(r.id_denda),
      id_peminjaman: Number(r.id_peminjaman),
      jenis: r.jenis,
      nominal: Number(r.nominal),
      status: r.status,
      alasan_hapus: r.alasan_hapus ?? null,
      dibuat_pada: String(r.dibuat_pada),
      dibayar_pada: r.dibayar_pada ? String(r.dibayar_pada) : null,
      id_buku: Number(r.id_buku),
      judul: String(r.judul),
      kode_pengajuan: String(r.kode_pengajuan),
      id_member: Number(r.id_member),
      username: String(r.username),
      tanggal_kembali: r.tanggal_kembali ? String(r.tanggal_kembali) : null,
    }));
  }

  // Menandai satu tagihan denda belum lunas menjadi lunas beserta waktu bayar
  static async tandaiLunasDenda(idDenda: number): Promise<HasilPengembalian> {
    const [rows] = await db.query<RowDataPacket[]>(
      'SELECT id_denda, status, nominal FROM denda WHERE id_denda = ? LIMIT 1',
      [idDenda]
    );
    if (rows.length === 0) return { sukses: false, pesan: 'Data denda tidak ditemukan.' };
    if (rows[0].status !== 'belum_lunas') {
      return { sukses: false, pesan: 'Hanya denda belum lunas yang dapat ditandai lunas.' };
    }

    await db.query("UPDATE denda SET status = 'lunas', dibayar_pada = NOW() WHERE id_denda = ?", [
      idDenda,
    ]);
    return {
      sukses: true,
      pesan: `Tagihan denda ${formatRupiah(Number(rows[0].nominal))} ditandai lunas.`,
    };
  }

  // Mengubah nominal tagihan denda yang belum dihapuskan
  static async ubahNominalDenda(idDenda: number, nominalBaru: number): Promise<HasilPengembalian> {
    if (!Number.isInteger(nominalBaru) || nominalBaru <= 0) {
      return { sukses: false, pesan: 'Nominal denda harus angka bulat lebih dari Rp0.' };
    }

    const [rows] = await db.query<RowDataPacket[]>(
      'SELECT id_denda, status FROM denda WHERE id_denda = ? LIMIT 1',
      [idDenda]
    );
    if (rows.length === 0) return { sukses: false, pesan: 'Data denda tidak ditemukan.' };
    if (rows[0].status === 'dihapuskan') {
      return { sukses: false, pesan: 'Denda yang sudah dihapuskan tidak dapat diubah nominalnya.' };
    }

    await db.query('UPDATE denda SET nominal = ? WHERE id_denda = ?', [nominalBaru, idDenda]);
    return {
      sukses: true,
      pesan: `Nominal denda diperbarui menjadi ${formatRupiah(nominalBaru)}.`,
    };
  }

  // Menghapuskan tagihan denda (soft-delete status 'dihapuskan') dengan alasan wajib
  static async hapuskanDenda(idDenda: number, alasanHapus: string): Promise<HasilPengembalian> {
    const alasan = alasanHapus.trim();
    if (!alasan || alasan.length > 255) {
      return { sukses: false, pesan: 'Alasan penghapusan wajib diisi (maks 255 karakter).' };
    }

    const [rows] = await db.query<RowDataPacket[]>(
      'SELECT id_denda, status FROM denda WHERE id_denda = ? LIMIT 1',
      [idDenda]
    );
    if (rows.length === 0) return { sukses: false, pesan: 'Data denda tidak ditemukan.' };
    if (rows[0].status === 'dihapuskan') {
      return { sukses: false, pesan: 'Denda ini sudah berstatus dihapuskan.' };
    }

    await db.query(
      "UPDATE denda SET status = 'dihapuskan', alasan_hapus = ?, dibayar_pada = NULL WHERE id_denda = ?",
      [alasan, idDenda]
    );
    return { sukses: true, pesan: 'Tagihan denda berhasil dihapuskan dari tunggakan aktif.' };
  }
}
