import { db } from '@/lib/db';
import { buatPayloadSesi } from '@/lib/session';
import { Pengguna, SessionPayload } from '@/types/database';
import {
  validasiEmailOpsional,
  validasiIdentitasAkun,
  validasiPasswordBaru,
} from '@/lib/validasi';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';

export interface HasilLogin {
  sukses: boolean;
  pesan?: string;
  alasan?: 'kredensial' | 'diban' | 'nonaktif';
  user?: SessionPayload;
}

export interface HasilRegistrasi {
  sukses: boolean;
  pesan?: string;
  id_pengguna?: number;
}

export interface HasilResetToken {
  valid: boolean;
  id_pengguna?: number;
  username?: string;
}

const KOLOM_PENGGUNA_AMAN = `id_pengguna, username, no_hp, email, role, skor,
  hp_terverifikasi, wajib_ganti_password, status, dibuat_pada, diubah_pada`;

export class AuthService {
  private static hashToken(rawToken: string): string {
    return crypto.createHash('sha256').update(rawToken).digest('hex');
  }

  static async cariBerdasarkanUsername(username: string): Promise<Pengguna | null> {
    const [rows] = await db.query<RowDataPacket[]>(
      'SELECT * FROM pengguna WHERE username = ? LIMIT 1',
      [username.trim().toLowerCase()]
    );
    return rows.length > 0 ? (rows[0] as Pengguna) : null;
  }

  static async cariBerdasarkanId(id_pengguna: number): Promise<Pengguna | null> {
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT ${KOLOM_PENGGUNA_AMAN} FROM pengguna WHERE id_pengguna = ? LIMIT 1`,
      [id_pengguna]
    );
    return rows.length > 0 ? (rows[0] as Pengguna) : null;
  }

  static async cekDuplikatKredensial(
    username: string,
    email: string | null,
    kecualiId?: number
  ): Promise<string | null> {
    const filterId = kecualiId ? ' AND id_pengguna != ?' : '';
    const userParams = kecualiId ? [username, kecualiId] : [username];

    const [userRows] = await db.query<RowDataPacket[]>(
      `SELECT id_pengguna FROM pengguna WHERE username = ?${filterId} LIMIT 1`,
      userParams
    );
    if (userRows.length > 0) {
      return 'Username tersebut sudah terdaftar. Silakan gunakan username lain.';
    }

    if (email) {
      const emailParams = kecualiId ? [email, kecualiId] : [email];
      const [emailRows] = await db.query<RowDataPacket[]>(
        `SELECT id_pengguna FROM pengguna WHERE email = ?${filterId} LIMIT 1`,
        emailParams
      );
      if (emailRows.length > 0) {
        return 'Alamat email tersebut sudah terdaftar.';
      }
    }

    return null;
  }

  /**
   * Membuat baris pengguna baru di database setelah validasi identitas, sandi, dan keunikan.
   */
  static async buatPenggunaBaru(
    data: {
      username: string;
      no_hp: string;
      password: string;
      email?: string | null;
    },
    opsi: {
      role: 'member' | 'petugas';
      hpTerverifikasi: 0 | 1;
      wajibGantiPassword: 0 | 1;
    }
  ): Promise<{ sukses: boolean; pesan?: string; id_pengguna?: number; username?: string }> {
    const identitas = validasiIdentitasAkun(data);
    if (!identitas.valid) return { sukses: false, pesan: identitas.pesan };

    const cekPass = validasiPasswordBaru(data.password);
    if (!cekPass.valid) return { sukses: false, pesan: cekPass.pesan };

    const duplikat = await this.cekDuplikatKredensial(identitas.username, identitas.email);
    if (duplikat) return { sukses: false, pesan: duplikat };

    const passwordHash = await bcrypt.hash(data.password, 10);
    const [result] = await db.query<ResultSetHeader>(
      `INSERT INTO pengguna
        (username, no_hp, email, password, role, skor, hp_terverifikasi, wajib_ganti_password, status)
       VALUES (?, ?, ?, ?, ?, 100, ?, ?, 'aktif')`,
      [
        identitas.username,
        identitas.no_hp,
        identitas.email,
        passwordHash,
        opsi.role,
        opsi.hpTerverifikasi,
        opsi.wajibGantiPassword,
      ]
    );

    return {
      sukses: true,
      id_pengguna: result.insertId,
      username: identitas.username,
    };
  }

  static async login(username: string, passwordPolos: string): Promise<HasilLogin> {
    const user = await this.cariBerdasarkanUsername(username);
    if (!user || !user.password) {
      return { sukses: false, alasan: 'kredensial', pesan: 'Username atau kata sandi tidak cocok.' };
    }

    const passwordCocok = await bcrypt.compare(passwordPolos, user.password);
    if (!passwordCocok) {
      return { sukses: false, alasan: 'kredensial', pesan: 'Username atau kata sandi tidak cocok.' };
    }

    if (user.status === 'diban') {
      return {
        sukses: false,
        alasan: 'diban',
        pesan: 'Akun Anda sedang diblokir oleh petugas perpustakaan. Silakan temui petugas di meja layanan.',
      };
    }

    if (user.status === 'nonaktif') {
      return {
        sukses: false,
        alasan: 'nonaktif',
        pesan: 'Akun Anda sedang dinonaktifkan. Silakan hubungi petugas perpustakaan.',
      };
    }

    return { sukses: true, user: buatPayloadSesi(user) };
  }

  static async daftar(data: {
    username: string;
    no_hp: string;
    password: string;
    email?: string | null;
  }): Promise<HasilRegistrasi> {
    const hasil = await this.buatPenggunaBaru(data, {
      role: 'member',
      hpTerverifikasi: 0,
      wajibGantiPassword: 0,
    });
    if (!hasil.sukses) return { sukses: false, pesan: hasil.pesan };

    return {
      sukses: true,
      id_pengguna: hasil.id_pengguna,
      pesan: 'Pendaftaran akun berhasil! Silakan masuk dengan akun Anda.',
    };
  }

  static async gantiPassword(
    id_pengguna: number,
    passwordBaru: string
  ): Promise<{ sukses: boolean; pesan: string }> {
    const cekPass = validasiPasswordBaru(passwordBaru);
    if (!cekPass.valid) {
      return { sukses: false, pesan: cekPass.pesan || 'Kata sandi tidak memenuhi syarat.' };
    }

    const passwordHash = await bcrypt.hash(passwordBaru, 10);
    await db.query(
      `UPDATE pengguna
       SET password = ?, wajib_ganti_password = 0, diubah_pada = CURRENT_TIMESTAMP
       WHERE id_pengguna = ?`,
      [passwordHash, id_pengguna]
    );

    return { sukses: true, pesan: 'Kata sandi berhasil diperbarui.' };
  }

  static async buatTokenReset(
    emailInput: string,
    baseUrl: string
  ): Promise<{ sukses: boolean; pesan: string; devResetUrl?: string }> {
    const cekEmail = validasiEmailOpsional(emailInput);
    if (!cekEmail.valid || !cekEmail.nilai) {
      return { sukses: false, pesan: 'Masukkan alamat email yang valid.' };
    }

    const [rows] = await db.query<RowDataPacket[]>(
      'SELECT id_pengguna, username, email, status FROM pengguna WHERE email = ? LIMIT 1',
      [cekEmail.nilai]
    );

    const pesanUmum =
      'Apabila alamat email tersebut terdaftar pada akun aktif, tautan atur ulang kata sandi telah dikirim (berlaku 30 menit).';

    if (rows.length === 0 || rows[0].status !== 'aktif') {
      return { sukses: true, pesan: pesanUmum };
    }

    const user = rows[0] as Pengguna;
    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = this.hashToken(rawToken);

    await db.query(
      `UPDATE pengguna
       SET token_reset = ?, reset_kedaluwarsa = DATE_ADD(NOW(), INTERVAL 30 MINUTE)
       WHERE id_pengguna = ?`,
      [tokenHash, user.id_pengguna]
    );

    const resetUrl = `${baseUrl.replace(/\/$/, '')}/reset-password?token=${rawToken}`;
    const resendApiKey = process.env.RESEND_API_KEY;

    if (resendApiKey) {
      try {
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: process.env.RESEND_FROM_EMAIL || 'ProPusta <onboarding@resend.dev>',
            to: [cekEmail.nilai],
            subject: 'Atur Ulang Kata Sandi ProPusta',
            html: `<p>Halo <strong>${user.username}</strong>,</p>
                   <p>Kami menerima permintaan untuk mengatur ulang kata sandi akun ProPusta Anda.</p>
                   <p><a href="${resetUrl}">Klik di sini untuk membuat kata sandi baru</a></p>
                   <p>Tautan ini berlaku selama 30 menit. Abaikan email ini jika Anda tidak memintanya.</p>`,
          }),
        });
        if (!res.ok) {
          console.error('[Resend Error]', await res.text());
        }
      } catch (err) {
        console.error('[Resend Exception]', err);
      }
    } else {
      console.info(`[DEV RESET PASSWORD LINK] (${user.username}): ${resetUrl}`);
    }

    return {
      sukses: true,
      pesan: pesanUmum,
      devResetUrl: process.env.NODE_ENV !== 'production' && !resendApiKey ? resetUrl : undefined,
    };
  }

  static async validasiTokenReset(rawToken: string): Promise<HasilResetToken> {
    if (!rawToken || rawToken.length < 32) {
      return { valid: false };
    }

    const tokenHash = this.hashToken(rawToken);
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT id_pengguna, username
       FROM pengguna
       WHERE token_reset = ? AND reset_kedaluwarsa > NOW() AND status = 'aktif'
       LIMIT 1`,
      [tokenHash]
    );

    if (rows.length === 0) return { valid: false };
    return {
      valid: true,
      id_pengguna: rows[0].id_pengguna as number,
      username: rows[0].username as string,
    };
  }

  static async resetPasswordDenganToken(
    rawToken: string,
    passwordBaru: string
  ): Promise<{ sukses: boolean; pesan: string }> {
    const cekPass = validasiPasswordBaru(passwordBaru);
    if (!cekPass.valid) {
      return { sukses: false, pesan: cekPass.pesan || 'Kata sandi tidak memenuhi syarat.' };
    }

    const cekToken = await this.validasiTokenReset(rawToken);
    if (!cekToken.valid || !cekToken.id_pengguna) {
      return {
        sukses: false,
        pesan: 'Tautan atur ulang kata sandi tidak valid atau sudah kedaluwarsa.',
      };
    }

    const passwordHash = await bcrypt.hash(passwordBaru, 10);
    await db.query(
      `UPDATE pengguna
       SET password = ?, token_reset = NULL, reset_kedaluwarsa = NULL,
           wajib_ganti_password = 0, diubah_pada = CURRENT_TIMESTAMP
       WHERE id_pengguna = ?`,
      [passwordHash, cekToken.id_pengguna]
    );

    return {
      sukses: true,
      pesan: 'Kata sandi berhasil diperbarui. Silakan masuk dengan kata sandi baru Anda.',
    };
  }
}
