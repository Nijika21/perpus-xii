import { wajibLogin } from '@/lib/auth-guard';
import { PengembalianService } from '@/services/PengembalianService';
import { KelolaDendaClient } from './KelolaDendaClient';

type SearchParamsProps = Promise<{
  status?: string;
  q?: string;
}>;

// Halaman kelola denda yang memuat daftar tagihan sesuai filter status dan pencarian.
export default async function KelolaDendaPage({
  searchParams,
}: {
  searchParams: SearchParamsProps;
}) {
  await wajibLogin('petugas');
  const params = await searchParams;

  const statusFilter =
    params.status === 'belum_lunas' ||
    params.status === 'lunas' ||
    params.status === 'dihapuskan'
      ? params.status
      : 'semua';
  const q = params.q?.trim() || '';

  const daftarDenda = await PengembalianService.daftarDenda({
    status: statusFilter,
    q,
  });

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-tinta">Kelola Denda</h1>
        <p className="mt-1 text-xs text-tinta-2">
          Tandai pembayaran lunas, ubah nominal, atau hapuskan tagihan dengan alasan tercatat.
        </p>
      </div>

      <KelolaDendaClient
        daftarDenda={daftarDenda}
        statusFilter={statusFilter}
        kataKunci={q}
      />
    </div>
  );
}
