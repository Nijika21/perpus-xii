import { wajibLogin } from '@/lib/auth-guard';
import { PenggunaService } from '@/services/PenggunaService';
import KelolaAnggotaClient from './KelolaAnggotaClient';

type SearchParamsProps = Promise<{
  q?: string;
  status?: string;
}>;

// Halaman kelola anggota yang memuat daftar member sesuai filter pencarian dan status.
export default async function KelolaAnggotaPage({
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
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-tinta">
          Kelola Anggota
        </h1>
        <p className="mt-1 text-xs text-tinta-2">
          Pendaftaran di loket, verifikasi nomor HP, reset sandi, dan status pinjaman anggota.
        </p>
      </div>

      <KelolaAnggotaClient
        daftarAnggota={daftarAnggota}
        filterAwal={{ q, status }}
      />
    </div>
  );
}
