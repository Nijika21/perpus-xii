'use server';

import { revalidatePath } from 'next/cache';
import { wajibLogin } from '@/lib/auth-guard';
import { parseIdPositif } from '@/lib/validasi';
import { PengajuanService } from '@/services/PengajuanService';
import type { ActionState } from '@/actions/auth';

function revalidasiTransaksi() {
  revalidatePath('/');
  revalidatePath('/keranjang');
  revalidatePath('/ajukan');
  revalidatePath('/pinjaman-saya');
  revalidatePath('/riwayat');
  revalidatePath('/petugas/dashboard');
  revalidatePath('/petugas/antrean');
  revalidatePath('/petugas/denda');
  revalidatePath('/petugas/riwayat');
  revalidatePath('/petugas/laporan');
  revalidatePath('/petugas/anggota');
  revalidatePath('/petugas/buku');
}

export async function tambahKeranjangAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const member = await wajibLogin('member');
  const idBuku = parseIdPositif(formData.get('id_buku'));
  if (!idBuku) return { error: 'ID buku tidak valid.' };

  const hasil = await PengajuanService.tambahKeKeranjang(member.id_pengguna, idBuku);
  if (!hasil.sukses) return { error: hasil.pesan };

  revalidatePath(`/buku/${idBuku}`);
  revalidatePath('/keranjang');
  return { success: true, message: hasil.pesan };
}

export async function hapusKeranjangAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const member = await wajibLogin('member');
  const idBuku = parseIdPositif(formData.get('id_buku'));
  if (!idBuku) return { error: 'ID buku tidak valid.' };

  const hasil = await PengajuanService.hapusDariKeranjang(member.id_pengguna, idBuku);
  if (!hasil.sukses) return { error: hasil.pesan };

  revalidatePath('/keranjang');
  revalidatePath('/ajukan');
  return { success: true, message: hasil.pesan };
}

export async function buatPengajuanAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const member = await wajibLogin('member');
  const tanggalAmbil = ((formData.get('tanggal_ambil') as string) || '').trim();
  const idBukuRaw = formData.get('id_buku_langsung');
  const idBukuLangsung = idBukuRaw ? parseIdPositif(idBukuRaw) ?? undefined : undefined;

  if (!tanggalAmbil) {
    return { error: 'Pilih tanggal pengambilan buku terlebih dahulu.' };
  }

  const hasil = await PengajuanService.buatPengajuan(
    member.id_pengguna,
    tanggalAmbil,
    idBukuLangsung
  );
  if (!hasil.sukses) return { error: hasil.pesan };

  revalidasiTransaksi();
  return {
    success: true,
    message: hasil.pesan,
    kode_pengajuan: hasil.kode_pengajuan,
  };
}

export async function batalkanPengajuanAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const member = await wajibLogin('member');
  const idPengajuan = parseIdPositif(formData.get('id_pengajuan'));
  if (!idPengajuan) return { error: 'ID pengajuan tidak valid.' };

  const hasil = await PengajuanService.batalkanPengajuan(member.id_pengguna, idPengajuan);
  if (!hasil.sukses) return { error: hasil.pesan };

  revalidasiTransaksi();
  return { success: true, message: hasil.pesan };
}

export async function setujuiPengajuanAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const petugas = await wajibLogin('petugas');
  const idPengajuan = parseIdPositif(formData.get('id_pengajuan'));
  if (!idPengajuan) return { error: 'ID pengajuan tidak valid.' };

  const verifikasiHp = formData.get('verifikasi_hp') === '1';
  const hasil = await PengajuanService.setujuiPengajuan(
    idPengajuan,
    petugas.id_pengguna,
    verifikasiHp
  );
  if (!hasil.sukses) return { error: hasil.pesan };

  revalidasiTransaksi();
  return { success: true, message: hasil.pesan };
}

export async function tolakPengajuanAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const petugas = await wajibLogin('petugas');
  const idPengajuan = parseIdPositif(formData.get('id_pengajuan'));
  if (!idPengajuan) return { error: 'ID pengajuan tidak valid.' };

  const alasanTolak = ((formData.get('alasan_tolak') as string) || '').trim();
  const hasil = await PengajuanService.tolakPengajuan(
    idPengajuan,
    petugas.id_pengguna,
    alasanTolak
  );
  if (!hasil.sukses) return { error: hasil.pesan };

  revalidasiTransaksi();
  return { success: true, message: hasil.pesan };
}
