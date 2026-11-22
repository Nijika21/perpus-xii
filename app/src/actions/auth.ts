'use server';

import { AuthService } from '@/services/AuthService';
import { buatPayloadSesi, createSession, destroySession, getSession } from '@/lib/session';
import {
  catatKegagalanRateLimit,
  cekStatusRateLimit,
  dapatkanIpKlien,
  resetRateLimit,
} from '@/lib/rate-limit';
import { MIN_PASSWORD_LENGTH } from '@/lib/validasi';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export interface ActionState {
  error?: string;
  success?: boolean;
  message?: string;
  kode_pengajuan?: string;
}

// Memproses form login, mengecek rate limit, membuat sesi cookie, lalu mengarahkan sesuai role.
export async function loginAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const username = (formData.get('username') as string) || '';
  const password = (formData.get('password') as string) || '';
  const redirectUrl = formData.get('redirect') as string | null;

  if (!username.trim() || !password) {
    return { error: 'Username dan kata sandi wajib diisi.' };
  }

  const ip = await dapatkanIpKlien();
  const limitKey = `login:${ip}:${username.trim().toLowerCase()}`;
  const limitIpKey = `login:ip:${ip}`;

  const cekUser = cekStatusRateLimit(limitKey);
  if (cekUser.terkunci) {
    return {
      error: `Terlalu banyak percobaan masuk yang gagal. Coba lagi dalam ${cekUser.sisaDetik} detik.`,
    };
  }

  const cekIp = cekStatusRateLimit(limitIpKey, 20);
  if (cekIp.terkunci) {
    return {
      error: `Terlalu banyak percobaan masuk dari perangkat ini. Coba lagi dalam ${cekIp.sisaDetik} detik.`,
    };
  }

  const hasil = await AuthService.login(username, password);
  if (!hasil.sukses || !hasil.user) {
    if (hasil.alasan === 'kredensial') {
      const catatUser = catatKegagalanRateLimit(limitKey);
      const catatIp = catatKegagalanRateLimit(limitIpKey, 20);
      if (catatUser.terkunci || catatIp.terkunci) {
        return {
          error: `Terlalu banyak percobaan masuk yang gagal. Coba lagi dalam ${Math.max(
            catatUser.sisaDetik,
            catatIp.sisaDetik
          )} detik.`,
        };
      }
    }
    return { error: hasil.pesan || 'Username atau kata sandi tidak cocok.' };
  }

  resetRateLimit(limitKey);
  await createSession(hasil.user);
  revalidatePath('/', 'layout');

  if (hasil.user.wajib_ganti_password === 1) {
    redirect('/ganti-password');
  }

  if (redirectUrl && redirectUrl.startsWith('/') && !redirectUrl.startsWith('//')) {
    redirect(redirectUrl);
  }

  redirect(hasil.user.role === 'petugas' ? '/petugas/dashboard' : '/');
}

// Memproses form pendaftaran akun anggota baru dari halaman publik.
export async function daftarAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const username = (formData.get('username') as string) || '';
  const no_hp = (formData.get('no_hp') as string) || '';
  const email = formData.get('email') as string | null;
  const password = (formData.get('password') as string) || '';
  const konfirmasi_password = (formData.get('konfirmasi_password') as string) || '';

  if (!username.trim() || !no_hp.trim() || !password) {
    return { error: 'Username, nomor HP, dan kata sandi wajib diisi.' };
  }

  if (password !== konfirmasi_password) {
    return { error: 'Konfirmasi kata sandi tidak sama dengan kata sandi.' };
  }

  const hasil = await AuthService.daftar({
    username,
    no_hp,
    password,
    email: email?.trim() ? email.trim() : null,
  });

  if (!hasil.sukses) {
    return { error: hasil.pesan };
  }

  return {
    success: true,
    message: hasil.pesan || 'Pendaftaran berhasil! Silakan masuk dengan akun baru Anda.',
  };
}

// Memproses penggantian kata sandi wajib setelah login dengan kata sandi sementara.
export async function gantiPasswordAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  const password_baru = (formData.get('password_baru') as string) || '';
  const konfirmasi_password = (formData.get('konfirmasi_password') as string) || '';

  if (!password_baru || !konfirmasi_password) {
    return { error: 'Semua kolom kata sandi wajib diisi.' };
  }

  if (password_baru !== konfirmasi_password) {
    return { error: 'Konfirmasi kata sandi tidak sama dengan kata sandi baru.' };
  }

  if (password_baru.length < MIN_PASSWORD_LENGTH) {
    return { error: `Kata sandi baru minimal terdiri dari ${MIN_PASSWORD_LENGTH} karakter.` };
  }

  const userAktif = await AuthService.cariBerdasarkanId(session.id_pengguna);
  if (!userAktif || userAktif.status !== 'aktif') {
    await destroySession();
    redirect('/login?status=nonaktif');
  }

  const hasil = await AuthService.gantiPassword(userAktif.id_pengguna, password_baru);
  if (!hasil.sukses) {
    return { error: hasil.pesan };
  }

  await createSession(buatPayloadSesi(userAktif, { wajib_ganti_password: 0 }));
  revalidatePath('/', 'layout');
  redirect(userAktif.role === 'petugas' ? '/petugas/dashboard' : '/');
}

// Menghapus sesi pengguna dan mengarahkan kembali ke halaman login.
export async function logoutAction(): Promise<void> {
  await destroySession();
  revalidatePath('/', 'layout');
  redirect('/login');
}
