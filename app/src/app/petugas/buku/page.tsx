import { Suspense } from 'react';
import { wajibLogin } from '@/lib/auth-guard';
import { BukuService } from '@/services/BukuService';
import KelolaBukuClient from './KelolaBukuClient';

type SearchParamsProps = Promise<{
  q?: string;
  kategori?: string;
  status?: string;
}>;

async function KelolaBukuKonten({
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
    <KelolaBukuClient
      daftarBuku={daftarBuku}
      daftarKategori={daftarKategori}
      filterAwal={{ q, kategoriId: kategoriStr, statusArsip }}
    />
  );
}

export default function KelolaBukuPage({
  searchParams,
}: {
  searchParams: SearchParamsProps;
}) {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-[#261C15]">
          Kelola Koleksi Buku
        </h1>
        <p className="mt-1 text-sm text-[#66584E]">
          Tambah, ubah, unggah sampul, arsipkan, atau pulihkan koleksi buku.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="rounded-2xl border border-[#66584E]/15 bg-white p-8 text-sm text-[#66584E]">
            Memuat koleksi buku...
          </div>
        }
      >
        <KelolaBukuKonten searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

