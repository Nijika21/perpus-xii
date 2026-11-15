import { Suspense } from 'react';
import { wajibLogin } from '@/lib/auth-guard';
import { PenggunaService } from '@/services/PenggunaService';
import KelolaPetugasClient from './KelolaPetugasClient';

async function KelolaPetugasContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const petugasAktif = await wajibLogin('petugas');
  const { q = '' } = await searchParams;
  const daftarPetugas = await PenggunaService.daftarPetugas(q);

  return (
    <div className="max-w-4xl flex flex-col gap-6">
      <header className="bg-white p-6 rounded-2xl border border-[#E4DED6] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#261C15]">Kelola Akun Petugas</h1>
          <p className="text-xs text-[#66584E] mt-1">
            Total <span className="font-mono font-semibold">{daftarPetugas.length}</span> akun petugas terdaftar.
          </p>
        </div>

        <form method="GET" className="flex gap-2">
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Cari username atau no HP"
            className="px-3 py-2 rounded-lg border border-[#9A8C7C] bg-[#FFFFFF] text-sm text-[#261C15] focus:outline-none focus:border-[#5C3D2E]"
          />
          <button
            type="submit"
            className="min-h-[44px] px-4 rounded-xl bg-[#EFE7DA] text-[#261C15] text-sm font-semibold cursor-pointer"
          >
            Cari
          </button>
        </form>
      </header>

      <KelolaPetugasClient
        daftarPetugas={daftarPetugas}
        idPetugasAktif={petugasAktif.id_pengguna}
      />
    </div>
  );
}

export default function PetugasPengaturanPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  return (
    <Suspense fallback={<div className="text-sm text-[#66584E]">Memuat data petugas...</div>}>
      <KelolaPetugasContent searchParams={searchParams} />
    </Suspense>
  );
}
