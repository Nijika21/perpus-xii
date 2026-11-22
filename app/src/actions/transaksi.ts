'use server';

import { revalidatePath } from 'next/cache';
import { wajibLogin } from '@/lib/auth-guard';
import { parseIdPositif } from '@/lib/validasi';
import { PengajuanService } from '@/services/PengajuanService';
import { PengembalianService } from '@/services/PengembalianService';
import type { ActionState } from '@/actions/auth';

// Menyegarkan cache semua rute transaksi member dan petugas setelah data berubah.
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

// --- Aksi Member ---

// Menambahkan satu judul buku ke keranjang pinjam member.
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

// Menghapus satu judul buku dari keranjang pinjam member.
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

// Membuat pengajuan peminjaman baru dari keranjang atau pinjam langsung satu buku.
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

// Membatalkan pengajuan pinjam yang masih berstatus diajukan oleh member.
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

// Memperpanjang masa jatuh tempo pinjaman aktif member secara mandiri.
export async function perpanjangPinjamanAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const member = await wajibLogin('member');
  const idPeminjaman = parseIdPositif(formData.get('id_peminjaman'));
  const tambahHari = parseIdPositif(formData.get('tambah_hari'));
  if (!idPeminjaman || !tambahHari) {
    return { error: 'Data perpanjangan tidak valid.' };
  }

  const hasil = await PengembalianService.perpanjangPinjaman(
    member.id_pengguna,
    idPeminjaman,
    tambahHari
  );
  if (!hasil.sukses) return { error: hasil.pesan };

  revalidasiTransaksi();
  return { success: true, message: hasil.pesan };
}

// Menyimpan tanggal rencana pengembalian buku yang dipilih member.
export async function jadwalkanKembaliAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const member = await wajibLogin('member');
  const idPeminjaman = parseIdPositif(formData.get('id_peminjaman'));
  const tanggalRencana = ((formData.get('tanggal_rencana') as string) || '').trim();
  if (!idPeminjaman || !tanggalRencana) {
    return { error: 'Pilih tanggal rencana pengembalian terlebih dahulu.' };
  }

  const hasil = await PengembalianService.jadwalkanKembali(
    member.id_pengguna,
    idPeminjaman,
    tanggalRencana
  );
  if (!hasil.sukses) return { error: hasil.pesan };

  revalidasiTransaksi();
  return { success: true, message: hasil.pesan };
}

// --- Aksi Petugas ---

// Menyetujui pengajuan peminjaman di loket dan mengaktifkan status dipinjam.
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

// Menolak pengajuan peminjaman di loket beserta alasan penolakan.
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

// Memproses pengembalian buku fisik, penyesuaian skor, dan pencatatan denda jika ada.
export async function prosesPengembalianAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await wajibLogin('petugas');
  const idPeminjaman = parseIdPositif(formData.get('id_peminjaman'));
  const kondisiRaw = ((formData.get('kondisi') as string) || '').trim();
  if (!idPeminjaman || !['baik', 'rusak', 'hilang'].includes(kondisiRaw)) {
    return { error: 'Data pengembalian tidak valid.' };
  }

  const kondisi = kondisiRaw as 'baik' | 'rusak' | 'hilang';
  const nominalRaw = formData.get('nominal_denda_fisik');
  const nominalDendaFisik = nominalRaw ? Number(nominalRaw) : 0;
  const langsungLunas = formData.get('langsung_lunas') === '1';

  const hasil = await PengembalianService.prosesPengembalian({
    idPeminjaman,
    kondisi,
    nominalDendaFisik,
    langsungLunas,
  });
  if (!hasil.sukses) return { error: hasil.pesan };

  revalidasiTransaksi();
  return { success: true, message: hasil.pesan };
}

// Menandai tagihan denda sebagai lunas dibayar di loket.
export async function tandaiLunasDendaAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await wajibLogin('petugas');
  const idDenda = parseIdPositif(formData.get('id_denda'));
  if (!idDenda) return { error: 'ID denda tidak valid.' };

  const hasil = await PengembalianService.tandaiLunasDenda(idDenda);
  if (!hasil.sukses) return { error: hasil.pesan };

  revalidasiTransaksi();
  return { success: true, message: hasil.pesan };
}

// Mengubah nominal tagihan denda yang masih belum lunas.
export async function ubahNominalDendaAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await wajibLogin('petugas');
  const idDenda = parseIdPositif(formData.get('id_denda'));
  const nominalBaru = parseIdPositif(formData.get('nominal'));
  if (!idDenda || !nominalBaru) {
    return { error: 'Nominal denda harus berupa angka bulat lebih dari Rp0.' };
  }

  const hasil = await PengembalianService.ubahNominalDenda(idDenda, nominalBaru);
  if (!hasil.sukses) return { error: hasil.pesan };

  revalidasiTransaksi();
  return { success: true, message: hasil.pesan };
}

// Membebaskan (soft-delete) tagihan denda belum lunas disertai alasan wajib.
export async function hapuskanDendaAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await wajibLogin('petugas');
  const idDenda = parseIdPositif(formData.get('id_denda'));
  if (!idDenda) return { error: 'ID denda tidak valid.' };

  const alasanHapus = ((formData.get('alasan_hapus') as string) || '').trim();
  const hasil = await PengembalianService.hapuskanDenda(idDenda, alasanHapus);
  if (!hasil.sukses) return { error: hasil.pesan };

  revalidasiTransaksi();
  return { success: true, message: hasil.pesan };
}
