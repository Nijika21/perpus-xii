import Link from 'next/link';
import { wajibLogin } from '@/lib/auth-guard';
import { formatTanggalSingkat } from '@/lib/tanggal';
import { LaporanService } from '@/services/LaporanService';
import { BadgeStatus, type VarianStatus } from '@/components/ui/BadgeStatus';

type SearchParamsProps = Promise<{
  q?: string;
  dari?: string;
  sampai?: string;
  halaman?: string;
}>;

function statusBadge(status: string, statusPengajuan?: string): { teks: string; varian: VarianStatus } {
  if (status === 'dikembalikan') return { teks: 'Dikembalikan', varian: 'tersedia' };
  if (status === 'dipinjam') return { teks: 'Dipinjam', varian: 'proses' };
  if (status === 'diajukan') return { teks: 'Diajukan', varian: 'tenggat' };
  if (statusPengajuan === 'ditolak') return { teks: 'Ditolak', varian: 'terlambat' };
  if (statusPengajuan === 'kedaluwarsa') return { teks: 'Kedaluwarsa', varian: 'selesai' };
  return { teks: 'Dibatalkan', varian: 'selesai' };
}

export default async function RiwayatPetugasPage({
  searchParams,
}: {
  searchParams: SearchParamsProps;
}) {
  await wajibLogin('petugas');
  const params = await searchParams;

  const q = params.q?.trim() || '';
  const dari = params.dari?.trim() || '';
  const sampai = params.sampai?.trim() || '';
  const halaman = Math.max(1, Number(params.halaman) || 1);

  const hasil = await LaporanService.riwayatSeluruhMember({ q, dari, sampai, halaman });

  const buatLinkHalaman = (hal: number) => {
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    if (dari) p.set('dari', dari);
    if (sampai) p.set('sampai', sampai);
    p.set('halaman', String(hal));
    return `/petugas/riwayat?${p.toString()}`;
  };

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-tinta">Riwayat Transaksi</h1>
        <p className="mt-1 text-xs text-tinta-2">
          Telusuri seluruh riwayat peminjaman per anggota dan rentang tanggal ({hasil.total} catatan).
        </p>
      </div>

      <form
        method="GET"
        className="flex flex-wrap items-end gap-3 rounded-2xl border border-garis bg-white p-4"
      >
        <div className="min-w-[200px] flex-1 space-y-1">
          <label htmlFor="q" className="text-xs font-semibold text-tinta-2">
            Anggota / Kode / Judul
          </label>
          <input
            id="q"
            name="q"
            type="text"
            defaultValue={q}
            placeholder="Cari username, PJ-XXXX, judul..."
            className="min-h-[44px] w-full rounded-lg border border-garis-input bg-white px-3 text-sm text-tinta outline-none focus:border-sampul"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="dari" className="text-xs font-semibold text-tinta-2">
            Dari Tanggal
          </label>
          <input
            id="dari"
            name="dari"
            type="date"
            defaultValue={dari}
            className="min-h-[44px] rounded-lg border border-garis-input bg-white px-3 font-mono text-sm text-tinta outline-none focus:border-sampul"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="sampai" className="text-xs font-semibold text-tinta-2">
            Sampai Tanggal
          </label>
          <input
            id="sampai"
            name="sampai"
            type="date"
            defaultValue={sampai}
            className="min-h-[44px] rounded-lg border border-garis-input bg-white px-3 font-mono text-sm text-tinta outline-none focus:border-sampul"
          />
        </div>

        <button
          type="submit"
          className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl bg-sampul px-5 text-sm font-semibold text-white hover:bg-sampul-tekan"
        >
          Terapkan
        </button>

        {(q || dari || sampai) && (
          <Link
            href="/petugas/riwayat"
            className="inline-flex min-h-[44px] items-center rounded-xl border border-garis px-4 text-sm font-medium text-tinta-2 hover:bg-redup"
          >
            Reset
          </Link>
        )}
      </form>

      <div className="overflow-x-auto rounded-2xl border border-garis bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-garis bg-redup text-xs text-tinta-2">
            <tr>
              <th className="px-4 py-3 font-semibold">Kode</th>
              <th className="px-4 py-3 font-semibold">Anggota</th>
              <th className="px-4 py-3 font-semibold">Buku</th>
              <th className="px-4 py-3 font-semibold">Tanggal</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 text-right font-semibold">Skor</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-garis">
            {hasil.items.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm text-tinta-2">
                  Belum ada riwayat transaksi sesuai filter.
                </td>
              </tr>
            ) : (
              hasil.items.map((item) => {
                const badge = statusBadge(item.status, item.status_pengajuan);
                return (
                  <tr key={item.id_peminjaman} className="hover:bg-latar">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-sampul">
                      {item.kode_pengajuan}
                    </td>
                    <td className="px-4 py-3 font-medium text-tinta">{item.username}</td>
                    <td className="px-4 py-3 text-tinta">{item.judul}</td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-tinta-2">
                      <div>Ambil: {formatTanggalSingkat(item.tanggal_ambil)}</div>
                      {item.tanggal_kembali && (
                        <div>Kembali: {formatTanggalSingkat(item.tanggal_kembali)}</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <BadgeStatus varian={badge.varian}>{badge.teks}</BadgeStatus>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-xs font-semibold tabular-nums">
                      {item.perubahan_skor !== null ? (
                        <span
                          className={
                            item.perubahan_skor >= 0 ? 'text-tersedia' : 'text-terlambat'
                          }
                        >
                          {item.perubahan_skor >= 0
                            ? `+${item.perubahan_skor}`
                            : item.perubahan_skor}
                        </span>
                      ) : (
                        <span className="text-tinta-3">-</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {hasil.totalHalaman > 1 && (
        <div className="flex items-center justify-between text-xs text-tinta-2">
          <span className="font-mono tabular-nums">
            Halaman {hasil.halaman} dari {hasil.totalHalaman}
          </span>
          <div className="flex gap-2">
            {hasil.halaman > 1 && (
              <Link
                href={buatLinkHalaman(hasil.halaman - 1)}
                className="inline-flex min-h-[40px] items-center rounded-xl border border-garis-input bg-white px-4 font-semibold text-tinta hover:bg-redup"
              >
                Sebelumnya
              </Link>
            )}
            {hasil.halaman < hasil.totalHalaman && (
              <Link
                href={buatLinkHalaman(hasil.halaman + 1)}
                className="inline-flex min-h-[40px] items-center rounded-xl border border-garis-input bg-white px-4 font-semibold text-tinta hover:bg-redup"
              >
                Berikutnya
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
