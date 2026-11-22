'use server';

import { wajibLogin } from '@/lib/auth-guard';
import { buatPayloadSesi, createSession } from '@/lib/session';
import { parseIdPositif } from '@/lib/validasi';
import { PenggunaService } from '@/services/PenggunaService';
import { ActionState } from '@/actions/auth';
import { revalidatePath } from 'next/cache';

// Membaca field identitas akun standar dari FormData.
function ambilDataAkunForm(formData: FormData) {
  return {
    username: (formData.get('username') as string) || '',
    no_hp: (formData.get('no_hp') as string) || '',
    email: (formData.get('email') as string | null) || null,
    passwordSementara: (formData.get('password_sementara') as string) || '',
  };
}

// Memproses pembaruan profil pengguna sendiri dan menyegarkan sesi cookie.
export async function ubahProfilAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await wajibLogin();
  const { username, no_hp, email } = ambilDataAkunForm(formData);

  const hasil = await PenggunaService.ubahProfil(user.id_pengguna, {
    username,
    no_hp,
    email,
  });

  if (!hasil.sukses || !hasil.pengguna) {
    return { error: hasil.pesan };
  }

  await createSession(buatPayloadSesi(hasil.pengguna));
  revalidatePath('/profil');
  return { success: true, message: hasil.pesan };
}

// Memproses perubahan kata sandi mandiri dari halaman profil.
export async function ubahPasswordMandiriAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await wajibLogin();

  const password_lama = (formData.get('password_lama') as string) || '';
  const password_baru = (formData.get('password_baru') as string) || '';
  const konfirmasi_password = (formData.get('konfirmasi_password') as string) || '';

  if (!password_lama || !password_baru || !konfirmasi_password) {
    return { error: 'Semua kolom kata sandi wajib diisi.' };
  }

  if (password_baru !== konfirmasi_password) {
    return { error: 'Konfirmasi kata sandi baru tidak cocok.' };
  }

  const hasil = await PenggunaService.ubahPasswordMandiri(
    user.id_pengguna,
    password_lama,
    password_baru
  );
  if (!hasil.sukses) return { error: hasil.pesan };

  return { success: true, message: hasil.pesan };
}

// Memproses penambahan akun petugas baru dari halaman pengaturan.
export async function tambahPetugasAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await wajibLogin('petugas');
  const hasil = await PenggunaService.tambahPetugas(ambilDataAkunForm(formData));
  if (!hasil.sukses) return { error: hasil.pesan };

  revalidatePath('/petugas/pengaturan');
  return { success: true, message: hasil.pesan };
}

// Memproses reset kata sandi sementara untuk akun petugas lain.
export async function resetPasswordPetugasAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const pelaku = await wajibLogin('petugas');
  const idTarget = parseIdPositif(formData.get('id_pengguna'));
  if (!idTarget) return { error: 'Target petugas tidak valid.' };

  const passwordSementara = (formData.get('password_sementara') as string) || '';
  const hasil = await PenggunaService.resetPasswordPetugas(
    idTarget,
    pelaku.id_pengguna,
    passwordSementara
  );
  if (!hasil.sukses) return { error: hasil.pesan };

  revalidatePath('/petugas/pengaturan');
  return { success: true, message: hasil.pesan };
}

// Memproses pengaktifan atau penonaktifan akun petugas lain.
export async function ubahStatusPetugasAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const pelaku = await wajibLogin('petugas');
  const idTarget = parseIdPositif(formData.get('id_pengguna'));
  const statusBaru = formData.get('status_baru') as 'aktif' | 'nonaktif';

  if (!idTarget || (statusBaru !== 'aktif' && statusBaru !== 'nonaktif')) {
    return { error: 'Permintaan perubahan status petugas tidak valid.' };
  }

  const hasil = await PenggunaService.ubahStatusPetugas(
    idTarget,
    pelaku.id_pengguna,
    statusBaru
  );
  if (!hasil.sukses) return { error: hasil.pesan };

  revalidatePath('/petugas/pengaturan');
  return { success: true, message: hasil.pesan };
}

// Memproses pendaftaran akun anggota baru di loket oleh petugas.
export async function tambahAnggotaAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await wajibLogin('petugas');
  const hasil = await PenggunaService.tambahAnggotaOlehPetugas(ambilDataAkunForm(formData));
  if (!hasil.sukses) return { error: hasil.pesan };

  revalidatePath('/petugas/anggota');
  return { success: true, message: hasil.pesan };
}

// Memproses pembaruan data anggota dan status verifikasi nomor HP oleh petugas.
export async function ubahAnggotaAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await wajibLogin('petugas');
  const idMember = parseIdPositif(formData.get('id_pengguna'));
  if (!idMember) return { error: 'ID anggota tidak valid.' };

  const { username, no_hp, email } = ambilDataAkunForm(formData);
  const hp_terverifikasi = formData.get('hp_terverifikasi') === '1' ? 1 : 0;

  const hasil = await PenggunaService.ubahAnggotaOlehPetugas(idMember, {
    username,
    no_hp,
    email,
    hp_terverifikasi,
  });
  if (!hasil.sukses) return { error: hasil.pesan };

  revalidatePath('/petugas/anggota');
  return { success: true, message: hasil.pesan };
}

// Memproses reset kata sandi sementara untuk akun anggota oleh petugas.
export async function resetPasswordAnggotaAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await wajibLogin('petugas');
  const idMember = parseIdPositif(formData.get('id_pengguna'));
  if (!idMember) return { error: 'ID anggota tidak valid.' };

  const passwordSementara = (formData.get('password_sementara') as string) || '';
  const hasil = await PenggunaService.resetPasswordAnggota(idMember, passwordSementara);
  if (!hasil.sukses) return { error: hasil.pesan };

  revalidatePath('/petugas/anggota');
  return { success: true, message: hasil.pesan };
}

// Memproses pemblokiran (ban) akun anggota oleh petugas.
export async function banAnggotaAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const petugas = await wajibLogin('petugas');
  const idMember = parseIdPositif(formData.get('id_pengguna'));
  if (!idMember) return { error: 'ID anggota tidak valid.' };

  const hasil = await PenggunaService.banAnggota(idMember, petugas.id_pengguna);
  if (!hasil.sukses) return { error: hasil.pesan };

  revalidatePath('/petugas/anggota');
  revalidatePath('/');
  return { success: true, message: hasil.pesan };
}

// Memproses pencabutan status ban akun anggota oleh petugas.
export async function cabutBanAnggotaAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await wajibLogin('petugas');
  const idMember = parseIdPositif(formData.get('id_pengguna'));
  if (!idMember) return { error: 'ID anggota tidak valid.' };

  const hasil = await PenggunaService.cabutBanAnggota(idMember);
  if (!hasil.sukses) return { error: hasil.pesan };

  revalidatePath('/petugas/anggota');
  return { success: true, message: hasil.pesan };
}

// Memproses penghapusan permanen akun anggota yang belum memiliki riwayat transaksi.
export async function hapusAnggotaAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await wajibLogin('petugas');
  const idMember = parseIdPositif(formData.get('id_pengguna'));
  if (!idMember) return { error: 'ID anggota tidak valid.' };

  const hasil = await PenggunaService.hapusAnggota(idMember);
  if (!hasil.sukses) return { error: hasil.pesan };

  revalidatePath('/petugas/anggota');
  return { success: true, message: hasil.pesan };
}
