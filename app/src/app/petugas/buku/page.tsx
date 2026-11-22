import { wajibLogin } from '@/lib/auth-guard';
import { BukuService } from '@/services/BukuService';
import KelolaBukuClient from './KelolaBukuClient';

type SearchParamsProps = Promise<{
  q?: string;
  kategori?: string;
  status?: string;
}>;

// Halaman kelola koleksi buku yang memuat data buku dan kategori untuk petugas.
export default async function KelolaBukuPage({
  searchParams,
}: {
  searchParams: SearchParamsProps;
}) {
  await wajibLogin('petugas');
  const params = await searchParams;
  const q = params.q?.trim() ?? '';
  const kategoriStr = params.kategori?.trim() ?? '';
  const kategoriNum = Number(kategoriStr);
  const kategoriId =
    kategoriStr && !Number.isNaN(kategoriNum) ? kategoriNum : undefined;
  const statusArsip =
    params.status === 'aktif' || params.status === 'arsip'
      ? params.status
      : 'semua';

  const [daftarBuku, daftarKategori] = await Promise.all([
    BukuService.daftarBukuPetugas({ q, kategoriId, statusArsip }),
    BukuService.daftarKategori(),
  ]);

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-tinta">
          Kelola Koleksi Buku
        </h1>
        <p className="mt-1 text-xs text-tinta-2">
          Tambah, ubah, unggah sampul, arsipkan, atau pulihkan koleksi buku.
        </p>
      </div>

      <KelolaBukuClient
        daftarBuku={daftarBuku}
        daftarKategori={daftarKategori}
        filterAwal={{ q, kategoriId: kategoriStr, statusArsip }}
      />
    </div>
  );
}
