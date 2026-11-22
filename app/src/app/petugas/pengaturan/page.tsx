import { wajibLogin } from '@/lib/auth-guard';
import { PenggunaService } from '@/services/PenggunaService';
import { FilterUrlBar } from '@/components/petugas/FilterUrlBar';
import KelolaPetugasClient from './KelolaPetugasClient';

// Halaman pengaturan yang memuat daftar akun petugas sesuai filter pencarian.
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
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-tinta">Kelola Akun Petugas</h1>
        <p className="mt-1 text-xs text-tinta-2">
          Total <span className="font-mono font-semibold">{daftarPetugas.length}</span> akun petugas
          terdaftar.
        </p>
      </div>

      <FilterUrlBar
        basePath="/petugas/pengaturan"
        initialQ={q}
        tampilkanCari
        placeholderCari="Cari username atau nomor HP..."
      />

      <KelolaPetugasClient
        daftarPetugas={daftarPetugas}
        idPetugasAktif={petugasAktif.id_pengguna}
      />
    </div>
  );
}
