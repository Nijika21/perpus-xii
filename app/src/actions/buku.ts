'use server';

import { wajibLogin } from '@/lib/auth-guard';
import { BukuService, InputBuku } from '@/services/BukuService';
import { hapusCoverLokal, simpanCoverBuku } from '@/lib/upload';
import { parseIdPositif } from '@/lib/validasi';
import { ActionState } from '@/actions/auth';
import { revalidatePath } from 'next/cache';

// Menyegarkan cache halaman katalog dan daftar buku petugas setelah perubahan data.
function revalidateKatalogDanBuku(idBuku?: number) {
  revalidatePath('/petugas/buku');
  if (idBuku) revalidatePath(`/buku/${idBuku}`);
  revalidatePath('/');
}

// Memproses penambahan kategori buku baru oleh petugas.
export async function tambahKategoriAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await wajibLogin('petugas');
  const nama = (formData.get('nama_kategori') as string) || '';

  const hasil = await BukuService.tambahKategori(nama);
  if (!hasil.sukses) return { error: hasil.pesan };

  revalidatePath('/petugas/kategori');
  revalidateKatalogDanBuku();
  return { success: true, message: hasil.pesan };
}

// Memproses perubahan nama kategori buku oleh petugas.
export async function ubahKategoriAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await wajibLogin('petugas');
  const idKategori = parseIdPositif(formData.get('id_kategori'));
  if (!idKategori) return { error: 'ID kategori tidak valid.' };

  const nama = (formData.get('nama_kategori') as string) || '';
  const hasil = await BukuService.ubahKategori(idKategori, nama);
  if (!hasil.sukses) return { error: hasil.pesan };

  revalidatePath('/petugas/kategori');
  revalidateKatalogDanBuku();
  return { success: true, message: hasil.pesan };
}

// Memproses penghapusan kategori buku yang tidak lagi dipakai.
export async function hapusKategoriAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await wajibLogin('petugas');
  const idKategori = parseIdPositif(formData.get('id_kategori'));
  if (!idKategori) return { error: 'ID kategori tidak valid.' };

  const hasil = await BukuService.hapusKategori(idKategori);
  if (!hasil.sukses) return { error: hasil.pesan };

  revalidatePath('/petugas/kategori');
  return { success: true, message: hasil.pesan };
}

// Membaca, memvalidasi isian form buku, dan menyimpan file cover jika ada unggahan baru.
async function parseDanValidasiBukuDariForm(
  formData: FormData
): Promise<{ data?: InputBuku; error?: string }> {
  const id_kategori = Number(formData.get('id_kategori'));
  const judul = (formData.get('judul') as string) || '';
  const penulis = (formData.get('penulis') as string) || '';
  const penerbit = (formData.get('penerbit') as string | null) || null;
  const tahunRaw = (formData.get('tahun_terbit') as string | null)?.trim();
  let tahun_terbit: number | null = null;
  if (tahunRaw) {
    const parsedTahun = Number(tahunRaw);
    if (!Number.isInteger(parsedTahun)) {
      return { error: 'Tahun terbit harus berupa angka bulat yang valid.' };
    }
    tahun_terbit = parsedTahun;
  }
  const sinopsis = (formData.get('sinopsis') as string | null) || null;
  const jumlah_eksemplar = Number(formData.get('jumlah_eksemplar'));

  const dataDasar: InputBuku = {
    id_kategori,
    judul,
    penulis,
    penerbit,
    tahun_terbit,
    sinopsis,
    cover: null,
    jumlah_eksemplar,
  };

  // Validasi kolom teks/angka terlebih dahulu sebelum menulis berkas cover ke disk
  const errorInput = BukuService.validasiInputBuku(dataDasar);
  if (errorInput) {
    return { error: errorInput };
  }

  const coverFile = formData.get('cover');
  if (coverFile instanceof File && coverFile.size > 0) {
    const upload = await simpanCoverBuku(coverFile);
    if (!upload.sukses) {
      return { error: upload.pesan || 'Gagal mengunggah cover.' };
    }
    dataDasar.cover = upload.pathPublik ?? null;
  }

  return { data: dataDasar };
}

// Memproses penambahan buku baru beserta unggahan cover opsional.
export async function tambahBukuAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await wajibLogin('petugas');
  const parsed = await parseDanValidasiBukuDariForm(formData);
  if (!parsed.data) return { error: parsed.error };

  try {
    const hasil = await BukuService.tambahBuku(parsed.data);
    if (!hasil.sukses) {
      if (parsed.data.cover) await hapusCoverLokal(parsed.data.cover);
      return { error: hasil.pesan };
    }

    revalidateKatalogDanBuku();
    return { success: true, message: hasil.pesan };
  } catch (error) {
    if (parsed.data.cover) await hapusCoverLokal(parsed.data.cover);
    throw error;
  }
}

// Memproses pembaruan data buku dan pengelolaan cover lama/baru oleh petugas.
export async function ubahBukuAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await wajibLogin('petugas');
  const idBuku = parseIdPositif(formData.get('id_buku'));
  if (!idBuku) return { error: 'ID buku tidak valid.' };

  const parsed = await parseDanValidasiBukuDariForm(formData);
  if (!parsed.data) return { error: parsed.error };

  const hapusCover = formData.get('hapus_cover') === '1';
  try {
    const hasil = await BukuService.ubahBuku(idBuku, {
      ...parsed.data,
      hapusCover,
    });

    if (!hasil.sukses) {
      if (parsed.data.cover) await hapusCoverLokal(parsed.data.cover);
      return { error: hasil.pesan };
    }

    revalidateKatalogDanBuku(idBuku);
    return { success: true, message: hasil.pesan };
  } catch (error) {
    if (parsed.data.cover) await hapusCoverLokal(parsed.data.cover);
    throw error;
  }
}

// Memproses pengarsipan atau penghapusan permanen buku oleh petugas.
export async function arsipAtauHapusBukuAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await wajibLogin('petugas');
  const idBuku = parseIdPositif(formData.get('id_buku'));
  if (!idBuku) return { error: 'ID buku tidak valid.' };

  const hasil = await BukuService.arsipAtauHapusBuku(idBuku);
  if (!hasil.sukses) return { error: hasil.pesan };

  revalidateKatalogDanBuku(idBuku);
  return { success: true, message: hasil.pesan };
}

// Memulihkan buku yang sebelumnya diarsipkan agar tampil kembali di katalog.
export async function pulihkanBukuAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await wajibLogin('petugas');
  const idBuku = parseIdPositif(formData.get('id_buku'));
  if (!idBuku) return { error: 'ID buku tidak valid.' };

  const hasil = await BukuService.pulihkanBuku(idBuku);
  if (!hasil.sukses) return { error: hasil.pesan };

  revalidateKatalogDanBuku(idBuku);
  return { success: true, message: hasil.pesan };
}
