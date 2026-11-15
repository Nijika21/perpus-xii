import { Suspense } from 'react';
import { wajibLogin } from '@/lib/auth-guard';
import { PenggunaService } from '@/services/PenggunaService';
import KelolaAnggotaClient from './KelolaAnggotaClient';

type SearchParamsProps = Promise<{
  q?: string;
  status?: string;
}>;

async function KelolaAnggotaKonten({
  searchParams,
}: {
  searchParams: SearchParamsProps;
}) {
  await wajibLogin('petugas');
  const params = await searchParams;
  const q = params.q?.trim() ?? '';
  const status =
    params.status === 'aktif' || params.status === 'diban'
      ? params.status
      : 'semua';

  const daftarAnggota = await PenggunaService.daftarAnggota({ q, status });

  return (
    <KelolaAnggotaClient
      daftarAnggota={daftarAnggota}
      filterAwal={{ q, status }}
    />
  );
}

export default function KelolaAnggotaPage({
  searchParams,
}: {
  searchParams: SearchParamsProps;
}) {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-[#261C15]">
          Kelola Anggota
        </h1>
        <p className="mt-1 text-sm text-[#66584E]">
          Pendaftaran di loket, verifikasi nomor HP, pengaturan ulang kata sandi,
          dan status keanggotaan.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="rounded-2xl border border-[#66584E]/15 bg-white p-8 text-sm text-[#66584E]">
            Memuat data anggota...
          </div>
        }
      >
        <KelolaAnggotaKonten searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

