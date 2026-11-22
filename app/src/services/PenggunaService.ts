import { db, jalankanTransaksi } from '@/lib/db';
import { ambilWaktuWibSekarang, tambahHariKalender } from '@/lib/tanggal';
import { Pengguna, AnggotaRingkas } from '@/types/database';
import { AuthService } from '@/services/AuthService';
import { validasiIdentitasAkun, validasiPasswordBaru } from '@/lib/validasi';
import bcrypt from 'bcryptjs';
import { RowDataPacket } from 'mysql2/promise';

export interface HasilOperasiPengguna {
  sukses: boolean;
  pesan: string;
  pengguna?: Pengguna;
}

export class PenggunaService {
  // Memperbarui data profil pengguna sendiri dan mereset verifikasi HP jika nomor HP member berubah.
  static async ubahProfil(
    idPengguna: number,
    data: { username: string; no_hp: string; email?: string | null }
  ): Promise<HasilOperasiPengguna> {
    const identitas = validasiIdentitasAkun(data);
    if (!identitas.valid) return { sukses: false, pesan: identitas.pesan };

    const saatIni = await AuthService.cariBerdasarkanId(idPengguna);
    if (!saatIni) {
      return { sukses: false, pesan: 'Data pengguna tidak ditemukan.' };
    }

    const duplikat = await AuthService.cekDuplikatKredensial(
      identitas.username,
      identitas.email,
      idPengguna
    );
    if (duplikat) return { sukses: false, pesan: duplikat };

    const nomorBerubah = identitas.no_hp !== saatIni.no_hp;
    const hpTerverifikasiBaru =
      saatIni.role === 'member' && nomorBerubah ? 0 : saatIni.hp_terverifikasi;

    await db.query(
      `UPDATE pengguna
       SET username = ?, no_hp = ?, email = ?, hp_terverifikasi = ?, diubah_pada = CURRENT_TIMESTAMP
       WHERE id_pengguna = ?`,
      [identitas.username, identitas.no_hp, identitas.email, hpTerverifikasiBaru, idPengguna]
    );

    const diperbarui = await AuthService.cariBerdasarkanId(idPengguna);
    const pesanTambahan =
      saatIni.role === 'member' && nomorBerubah
        ? ' Nomor HP berubah sehingga perlu diverifikasi ulang oleh petugas saat peminjaman berikutnya.'
        : '';

    return {
      sukses: true,
      pesan: `Profil berhasil diperbarui.${pesanTambahan}`,
      pengguna: diperbarui ?? undefined,
    };
  }

  // Mengubah kata sandi pengguna secara mandiri setelah memverifikasi kata sandi lama.
  static async ubahPasswordMandiri(
    idPengguna: number,
    passwordLama: string,
    passwordBaru: string
  ): Promise<HasilOperasiPengguna> {
    const [rows] = await db.query<RowDataPacket[]>(
      'SELECT password FROM pengguna WHERE id_pengguna = ? LIMIT 1',
      [idPengguna]
    );
    if (rows.length === 0) {
      return { sukses: false, pesan: 'Akun tidak ditemukan.' };
    }

    const cocok = await bcrypt.compare(passwordLama, rows[0].password as string);
    if (!cocok) {
      return { sukses: false, pesan: 'Kata sandi saat ini tidak sesuai.' };
    }

    const hasil = await AuthService.gantiPassword(idPengguna, passwordBaru);
    if (!hasil.sukses) return hasil;

    return { sukses: true, pesan: 'Kata sandi berhasil diubah.' };
  }

  // Mengambil daftar semua akun petugas dengan opsi filter pencarian username atau nomor HP.
  static async daftarPetugas(pencarian?: string): Promise<Pengguna[]> {
    const kataKunci = pencarian?.trim();
    const kondisi = ["role = 'petugas'"];
    const params: string[] = [];

    if (kataKunci) {
      const pola = `%${kataKunci}%`;
      kondisi.push('(username LIKE ? OR no_hp LIKE ?)');
      params.push(pola, pola);
    }

    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT id_pengguna, username, no_hp, email, role, skor, hp_terverifikasi,
              wajib_ganti_password, status, dibuat_pada, diubah_pada
       FROM pengguna
       WHERE ${kondisi.join(' AND ')}
       ORDER BY dibuat_pada DESC`,
      params
    );
    return rows as Pengguna[];
  }

  // Helper internal untuk membuat akun petugas atau anggota di loket dengan kata sandi sementara.
  private static async buatAkunOlehPetugas(
    role: 'petugas' | 'member',
    data: {
      username: string;
      no_hp: string;
      email?: string | null;
      passwordSementara: string;
    }
  ): Promise<HasilOperasiPengguna> {
    const hasil = await AuthService.buatPenggunaBaru(
      {
        username: data.username,
        no_hp: data.no_hp,
        email: data.email,
        password: data.passwordSementara,
      },
      {
        role,
        hpTerverifikasi: 1,
        wajibGantiPassword: 1,
      }
    );

    if (!hasil.sukses || !hasil.id_pengguna) {
      return { sukses: false, pesan: hasil.pesan || 'Gagal membuat akun.' };
    }

    const akunBaru = await AuthService.cariBerdasarkanId(hasil.id_pengguna);
    const labelRole = role === 'petugas' ? 'petugas' : 'anggota';
    return {
      sukses: true,
      pesan: `Akun ${labelRole} "${hasil.username}" berhasil dibuat dengan kata sandi sementara.`,
      pengguna: akunBaru ?? undefined,
    };
  }

  // Helper internal untuk menyetel ulang kata sandi sementara sesuai role target.
  private static async resetPasswordSementaraByRole(
    idTarget: number,
    roleTarget: 'petugas' | 'member',
    passwordSementara: string
  ): Promise<HasilOperasiPengguna> {
    const cekPass = validasiPasswordBaru(passwordSementara);
    if (!cekPass.valid) return { sukses: false, pesan: cekPass.pesan! };

    const target = await AuthService.cariBerdasarkanId(idTarget);
    if (!target || target.role !== roleTarget) {
      return {
        sukses: false,
        pesan: `Akun ${roleTarget === 'petugas' ? 'petugas' : 'anggota'} tidak ditemukan.`,
      };
    }

    const passwordHash = await bcrypt.hash(passwordSementara, 10);
    await db.query(
      `UPDATE pengguna
       SET password = ?, wajib_ganti_password = 1, diubah_pada = CURRENT_TIMESTAMP
       WHERE id_pengguna = ? AND role = ?`,
      [passwordHash, idTarget, roleTarget]
    );

    return {
      sukses: true,
      pesan: `Kata sandi sementara untuk "${target.username}" berhasil disimpan.`,
    };
  }

  // Menambahkan akun petugas baru.
  static async tambahPetugas(data: {
    username: string;
    no_hp: string;
    email?: string | null;
    passwordSementara: string;
  }): Promise<HasilOperasiPengguna> {
    return this.buatAkunOlehPetugas('petugas', data);
  }

  // Menyetel kata sandi sementara untuk akun petugas lain.
  static async resetPasswordPetugas(
    idTarget: number,
    idPelaku: number,
    passwordSementara: string
  ): Promise<HasilOperasiPengguna> {
    if (idTarget === idPelaku) {
      return {
        sukses: false,
        pesan: 'Gunakan halaman Profil untuk mengubah kata sandi akun Anda sendiri.',
      };
    }

    return this.resetPasswordSementaraByRole(idTarget, 'petugas', passwordSementara);
  }

  // Mengaktifkan atau menonaktifkan akun petugas lain.
  static async ubahStatusPetugas(
    idTarget: number,
    idPelaku: number,
    statusBaru: 'aktif' | 'nonaktif'
  ): Promise<HasilOperasiPengguna> {
    if (idTarget === idPelaku) {
      return {
        sukses: false,
        pesan: 'Anda tidak dapat menonaktifkan akun Anda sendiri.',
      };
    }

    const target = await AuthService.cariBerdasarkanId(idTarget);
    if (!target || target.role !== 'petugas') {
      return { sukses: false, pesan: 'Akun petugas tidak ditemukan.' };
    }

    await db.query(
      `UPDATE pengguna
       SET status = ?, diubah_pada = CURRENT_TIMESTAMP
       WHERE id_pengguna = ? AND role = 'petugas'`,
      [statusBaru, idTarget]
    );

    return {
      sukses: true,
      pesan:
        statusBaru === 'aktif'
          ? `Akun petugas "${target.username}" kembali diaktifkan.`
          : `Akun petugas "${target.username}" telah dinonaktifkan.`,
    };
  }

  // =========================================================================
  // KELOLA ANGGOTA / MEMBER OLEH PETUGAS (FR-22)
  // =========================================================================

  // Mengambil daftar anggota beserta ringkasan pinjaman, denda, dan indikator warna status.
  static async daftarAnggota(opsi?: {
    q?: string;
    status?: 'semua' | 'aktif' | 'diban';
  }): Promise<AnggotaRingkas[]> {
    const kondisi: string[] = ["u.role = 'member'"];
    const params: string[] = [];

    if (opsi?.q?.trim()) {
      const pola = `%${opsi.q.trim()}%`;
      kondisi.push('(u.username LIKE ? OR u.no_hp LIKE ?)');
      params.push(pola, pola);
    }

    if (opsi?.status === 'aktif' || opsi?.status === 'diban') {
      kondisi.push('u.status = ?');
      params.push(opsi.status);
    }

    const { tanggal: hariIni } = ambilWaktuWibSekarang();
    const besok = tambahHariKalender(hariIni, 1);

    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT u.id_pengguna, u.username, u.no_hp, u.email, u.role, u.skor,
              u.hp_terverifikasi, u.wajib_ganti_password, u.status,
              u.dibuat_pada, u.diubah_pada,
              COUNT(DISTINCT CASE WHEN pg.status = 'diajukan' THEN pg.id_pengajuan END) AS jumlah_diajukan,
              COUNT(DISTINCT CASE WHEN pm.status = 'dipinjam' THEN pm.id_peminjaman END) AS jumlah_dipinjam,
              COUNT(DISTINCT pg.id_pengajuan) AS jumlah_riwayat,
              COUNT(DISTINCT CASE WHEN d.status = 'belum_lunas' THEN d.id_denda END) AS jumlah_denda_belum_lunas,
              MAX(CASE WHEN pm.status = 'dipinjam' AND pm.jatuh_tempo < ? THEN 1 ELSE 0 END) AS ada_terlambat,
              MAX(CASE WHEN pm.status = 'dipinjam' AND pm.jatuh_tempo BETWEEN ? AND ? THEN 1 ELSE 0 END) AS ada_h1,
              MAX(CASE WHEN pm.status = 'dipinjam' AND pm.jumlah_perpanjangan > 0 THEN 1 ELSE 0 END) AS ada_diperpanjang
       FROM pengguna u
       LEFT JOIN pengajuan pg ON pg.id_member = u.id_pengguna
       LEFT JOIN peminjaman pm ON pm.id_pengajuan = pg.id_pengajuan
       LEFT JOIN denda d ON d.id_peminjaman = pm.id_peminjaman
       WHERE ${kondisi.join(' AND ')}
       GROUP BY u.id_pengguna, u.username, u.no_hp, u.email, u.role, u.skor,
                u.hp_terverifikasi, u.wajib_ganti_password, u.status,
                u.dibuat_pada, u.diubah_pada
       ORDER BY u.dibuat_pada DESC`,
      [hariIni, hariIni, besok, ...params]
    );

    return rows.map((row) => {
      const dipinjam = Number(row.jumlah_dipinjam ?? 0);
      const warna_pinjaman =
        Number(row.ada_terlambat ?? 0) === 1
          ? 'merah'
          : Number(row.ada_h1 ?? 0) === 1
            ? 'kuning'
            : dipinjam > 0
              ? 'hijau'
              : 'normal';

      return {
        ...(row as Pengguna),
        jumlah_diajukan: Number(row.jumlah_diajukan ?? 0),
        jumlah_dipinjam: dipinjam,
        jumlah_riwayat: Number(row.jumlah_riwayat ?? 0),
        jumlah_denda_belum_lunas: Number(row.jumlah_denda_belum_lunas ?? 0),
        warna_pinjaman,
        ada_diperpanjang: Number(row.ada_diperpanjang ?? 0) === 1,
      };
    });
  }

  // Mendaftarkan akun anggota baru langsung dari loket petugas.
  static async tambahAnggotaOlehPetugas(data: {
    username: string;
    no_hp: string;
    email?: string | null;
    passwordSementara: string;
  }): Promise<HasilOperasiPengguna> {
    return this.buatAkunOlehPetugas('member', data);
  }

  // Memperbarui data identitas dan status verifikasi HP anggota oleh petugas.
  static async ubahAnggotaOlehPetugas(
    idMember: number,
    data: {
      username: string;
      no_hp: string;
      email?: string | null;
      hp_terverifikasi: number;
    }
  ): Promise<HasilOperasiPengguna> {
    const identitas = validasiIdentitasAkun(data);
    if (!identitas.valid) return { sukses: false, pesan: identitas.pesan };

    const target = await AuthService.cariBerdasarkanId(idMember);
    if (!target || target.role !== 'member') {
      return { sukses: false, pesan: 'Data anggota tidak ditemukan.' };
    }

    const duplikat = await AuthService.cekDuplikatKredensial(
      identitas.username,
      identitas.email,
      idMember
    );
    if (duplikat) return { sukses: false, pesan: duplikat };

    await db.query(
      `UPDATE pengguna
       SET username = ?, no_hp = ?, email = ?, hp_terverifikasi = ?, diubah_pada = CURRENT_TIMESTAMP
       WHERE id_pengguna = ? AND role = 'member'`,
      [identitas.username, identitas.no_hp, identitas.email, data.hp_terverifikasi ? 1 : 0, idMember]
    );

    return { sukses: true, pesan: `Data anggota "${identitas.username}" berhasil diperbarui.` };
  }

  // Menyetel kata sandi sementara untuk anggota yang lupa kata sandi di loket.
  static async resetPasswordAnggota(
    idMember: number,
    passwordSementara: string
  ): Promise<HasilOperasiPengguna> {
    return this.resetPasswordSementaraByRole(idMember, 'member', passwordSementara);
  }

  // Mem-ban anggota, membatalkan pengajuan yang masih antre, dan mengembalikan stok bukunya.
  static async banAnggota(idMember: number, idPetugas: number): Promise<HasilOperasiPengguna> {
    return jalankanTransaksi<HasilOperasiPengguna>(async (conn) => {
      const [memberRows] = await conn.query<RowDataPacket[]>(
        "SELECT id_pengguna, username, status FROM pengguna WHERE id_pengguna = ? AND role = 'member' FOR UPDATE",
        [idMember]
      );
      if (memberRows.length === 0) {
        return { sukses: false, pesan: 'Data anggota tidak ditemukan.' };
      }

      if (memberRows[0].status === 'diban') {
        return { sukses: false, pesan: 'Anggota ini sudah dalam status diban.' };
      }

      const usernameMember = memberRows[0].username as string;
      let jumlahPengajuanDibatalkan = 0;

      await conn.query(
        "UPDATE pengguna SET status = 'diban', diubah_pada = CURRENT_TIMESTAMP WHERE id_pengguna = ?",
        [idMember]
      );

      const [pengajuanRows] = await conn.query<RowDataPacket[]>(
        "SELECT id_pengajuan FROM pengajuan WHERE id_member = ? AND status = 'diajukan' FOR UPDATE",
        [idMember]
      );

      if (pengajuanRows.length > 0) {
        jumlahPengajuanDibatalkan = pengajuanRows.length;
        const idsPengajuan = pengajuanRows.map((row) => row.id_pengajuan as number);
        const placeholders = idsPengajuan.map(() => '?').join(', ');

        const [itemRows] = await conn.query<RowDataPacket[]>(
          `SELECT id_buku, COUNT(*) AS qty
           FROM peminjaman
           WHERE id_pengajuan IN (${placeholders}) AND status = 'diajukan'
           GROUP BY id_buku`,
          idsPengajuan
        );

        for (const item of itemRows) {
          await conn.query(
            `UPDATE buku
             SET stok_tersedia = LEAST(jumlah_eksemplar, stok_tersedia + ?)
             WHERE id_buku = ?`,
            [Number(item.qty), item.id_buku]
          );
        }

        await conn.query(
          `UPDATE peminjaman
           SET status = 'batal'
           WHERE id_pengajuan IN (${placeholders}) AND status = 'diajukan'`,
          idsPengajuan
        );

        await conn.query(
          `UPDATE pengajuan
           SET status = 'dibatalkan', id_petugas = ?, diproses_pada = NOW(),
               alasan_tolak = 'Akun anggota dinonaktifkan (ban)'
           WHERE id_pengajuan IN (${placeholders})`,
          [idPetugas, ...idsPengajuan]
        );
      }

      const infoBatal =
        jumlahPengajuanDibatalkan > 0
          ? ` ${jumlahPengajuanDibatalkan} pengajuan aktif dibatalkan dan stok dikembalikan.`
          : '';

      return {
        sukses: true,
        pesan: `Anggota "${usernameMember}" berhasil diban.${infoBatal}`,
      };
    });
  }

  // Mengaktifkan kembali akun anggota yang sebelumnya berstatus diban.
  static async cabutBanAnggota(idMember: number): Promise<HasilOperasiPengguna> {
    const target = await AuthService.cariBerdasarkanId(idMember);
    if (!target || target.role !== 'member') {
      return { sukses: false, pesan: 'Data anggota tidak ditemukan.' };
    }

    await db.query(
      "UPDATE pengguna SET status = 'aktif', diubah_pada = CURRENT_TIMESTAMP WHERE id_pengguna = ? AND role = 'member'",
      [idMember]
    );

    return {
      sukses: true,
      pesan: `Ban untuk anggota "${target.username}" berhasil dicabut.`,
    };
  }

  // Menghapus akun anggota secara permanen jika belum memiliki riwayat transaksi.
  static async hapusAnggota(idMember: number): Promise<HasilOperasiPengguna> {
    return jalankanTransaksi<HasilOperasiPengguna>(async (conn) => {
      const [memberRows] = await conn.query<RowDataPacket[]>(
        "SELECT id_pengguna, username FROM pengguna WHERE id_pengguna = ? AND role = 'member' FOR UPDATE",
        [idMember]
      );
      if (memberRows.length === 0) {
        return { sukses: false, pesan: 'Data anggota tidak ditemukan.' };
      }

      const usernameMember = memberRows[0].username as string;

      const [riwayatRows] = await conn.query<RowDataPacket[]>(
        'SELECT COUNT(*) AS total FROM pengajuan WHERE id_member = ?',
        [idMember]
      );
      if (Number(riwayatRows[0]?.total ?? 0) > 0) {
        return {
          sukses: false,
          pesan: `Anggota "${usernameMember}" memiliki riwayat transaksi sehingga tidak dapat dihapus. Gunakan Ban untuk menonaktifkannya.`,
        };
      }

      await conn.query('DELETE FROM keranjang WHERE id_pengguna = ?', [idMember]);
      await conn.query("DELETE FROM pengguna WHERE id_pengguna = ? AND role = 'member'", [idMember]);

      return {
        sukses: true,
        pesan: `Akun anggota "${usernameMember}" berhasil dihapus permanen.`,
      };
    });
  }
}
