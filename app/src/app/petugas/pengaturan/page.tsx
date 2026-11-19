import { Search } from 'lucide-react';
import { wajibLogin } from '@/lib/auth-guard';
import { PenggunaService } from '@/services/PenggunaService';
import KelolaPetugasClient from './KelolaPetugasClient';

export default async function PetugasPengaturanPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const petugasAktif = await wajibLogin('petugas');
  const { q = '' } = await searchParams;
  const daftarPetugas = await PenggunaService.daftarPetugas(q);

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-tinta">
            Kelola Akun Petugas
          </h1>
          <p className="mt-1 text-xs text-tinta-2">
            Total <span className="font-mono font-semibold">{daftarPetugas.length}</span> akun petugas terdaftar.
          </p>
        </div>

        <form method="GET" className="flex items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-tinta-2" />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Cari username atau no HP..."
              className="min-h-[44px] rounded-lg border border-garis-input bg-white pr-3 pl-9 text-sm text-tinta outline-none focus:border-sampul"
            />
          </div>
          <button
            type="submit"
            className="min-h-[44px] cursor-pointer rounded-xl border border-garis-input bg-white px-4 text-sm font-semibold text-tinta hover:bg-redup"
          >
            Cari
          </button>
        </form>
      </div>

      <KelolaPetugasClient
        daftarPetugas={daftarPetugas}
        idPetugasAktif={petugasAktif.id_pengguna}
      />
    </div>
  );
}
