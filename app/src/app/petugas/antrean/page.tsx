import { wajibLogin } from '@/lib/auth-guard';
import { ambilWaktuWibSekarang } from '@/lib/tanggal';
import { PengajuanService } from '@/services/PengajuanService';
import { PengembalianService } from '@/services/PengembalianService';
import { AntreanPetugasClient } from './AntreanPetugasClient';

type SearchParamsProps = Promise<{
  tab?: string;
  tanggal?: string;
  semua?: string;
  q?: string;
}>;

export default async function AntreanPetugasPage({
  searchParams,
}: {
  searchParams: SearchParamsProps;
}) {
  await wajibLogin('petugas');
  const params = await searchParams;
  const { tanggal: hariIni } = ambilWaktuWibSekarang();

  const tanggalFilter = params.tanggal?.trim() || hariIni;
  const semuaTanggal = params.semua === '1';
  const q = params.q?.trim() || '';
  const tabAwal =
    params.tab === 'kembali' || params.tab === 'dipinjam' ? params.tab : 'ambil';

  const [antreanAmbil, antreanKembali, semuaDipinjam] = await Promise.all([
    PengajuanService.daftarAntreanPengambilan({
      tanggal: tanggalFilter,
      semuaTanggal,
      q,
    }),
    PengembalianService.daftarPinjamanAktifPetugas({
      hanyaRencana: true,
      tanggalRencana: semuaTanggal ? undefined : tanggalFilter,
      q,
    }),
    PengembalianService.daftarPinjamanAktifPetugas({ q }),
  ]);

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-tinta">Antrean Layanan</h1>
        <p className="mt-1 text-xs text-tinta-2">
          Konfirmasi pengambilan buku, jadwal pengembalian hari ini, dan pengembalian langsung di meja.
        </p>
      </div>

      <AntreanPetugasClient
        antreanAmbil={antreanAmbil}
        antreanKembali={antreanKembali}
        semuaDipinjam={semuaDipinjam}
        tanggalFilter={tanggalFilter}
        semuaTanggal={semuaTanggal}
        kataKunci={q}
        tabAwal={tabAwal}
      />
    </div>
  );
}
