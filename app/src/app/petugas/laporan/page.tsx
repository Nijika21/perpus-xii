import { wajibLogin } from '@/lib/auth-guard';
import { formatRupiah, formatTanggalSingkat } from '@/lib/tanggal';
import { LaporanService } from '@/services/LaporanService';
import { TombolCetak } from './TombolCetak';

type SearchParamsProps = Promise<{
  dari?: string;
  sampai?: string;
}>;

export default async function LaporanPetugasPage({
  searchParams,
}: {
  searchParams: SearchParamsProps;
}) {
  await wajibLogin('petugas');
  const params = await searchParams;
  const rekap = await LaporanService.rekapLaporanCetak({
    dari: params.dari,
    sampai: params.sampai,
  });

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-tinta">
            Laporan Layanan Perpustakaan
          </h1>
          <p className="mt-1 font-mono text-xs tabular-nums text-tinta-2">
            Periode: {formatTanggalSingkat(rekap.dari)} s.d. {formatTanggalSingkat(rekap.sampai)}
          </p>
        </div>
        <TombolCetak />
      </div>

      <form
        method="GET"
        className="no-print flex flex-wrap items-end gap-3 rounded-2xl border border-garis bg-white p-4"
      >
        <div className="space-y-1">
          <label htmlFor="dari" className="text-xs font-semibold text-tinta-2">
            Dari Tanggal
          </label>
          <input
            id="dari"
            name="dari"
            type="date"
            defaultValue={rekap.dari}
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
            defaultValue={rekap.sampai}
            className="min-h-[44px] rounded-lg border border-garis-input bg-white px-3 font-mono text-sm text-tinta outline-none focus:border-sampul"
          />
        </div>
        <button
          type="submit"
          className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl border border-garis-input bg-white px-5 text-sm font-semibold text-tinta hover:bg-redup"
        >
          Tampilkan Periode
        </button>
      </form>

      {/* Ringkasan Angka */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-garis bg-white p-4">
          <div className="text-xs text-tinta-2">Total Pengajuan</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-tinta">
            {rekap.statistik.totalPengajuan}
          </div>
        </div>
        <div className="rounded-2xl border border-garis bg-white p-4">
          <div className="text-xs text-tinta-2">Sedang Dipinjam</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-tinta">
            {rekap.statistik.totalDipinjam}
          </div>
        </div>
        <div className="rounded-2xl border border-garis bg-white p-4">
          <div className="text-xs text-tinta-2">Dikembalikan</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-tersedia">
            {rekap.statistik.totalDikembalikan}
          </div>
        </div>
        <div className="rounded-2xl border border-garis bg-white p-4">
          <div className="text-xs text-tinta-2">Kas Denda Lunas</div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums text-tersedia">
            {formatRupiah(rekap.statistik.totalDendaLunas)}
          </div>
        </div>
        <div className="rounded-2xl border border-garis bg-white p-4">
          <div className="text-xs text-tinta-2">Denda Belum Lunas</div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums text-terlambat">
            {formatRupiah(rekap.statistik.totalDendaBelumLunas)}
          </div>
        </div>
        <div className="rounded-2xl border border-garis bg-white p-4">
          <div className="text-xs text-tinta-2">Denda Dihapuskan (tidak dihitung)</div>
          <div className="mt-1 font-mono text-xl font-bold tabular-nums text-tinta-2">
            {rekap.statistik.jumlahDendaDihapuskan} catatan
          </div>
        </div>
      </section>

      {/* Tabel Transaksi */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-tinta">
          Daftar Transaksi Peminjaman ({rekap.daftarTransaksi.length})
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-garis bg-white">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-garis bg-redup text-tinta-2">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Kode</th>
                <th className="px-4 py-2.5 font-semibold">Anggota</th>
                <th className="px-4 py-2.5 font-semibold">Judul Buku</th>
                <th className="px-4 py-2.5 font-semibold">Pinjam</th>
                <th className="px-4 py-2.5 font-semibold">Kembali</th>
                <th className="px-4 py-2.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-garis">
              {rekap.daftarTransaksi.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-tinta-2">
                    Tidak ada transaksi pada periode ini.
                  </td>
                </tr>
              ) : (
                rekap.daftarTransaksi.map((t) => (
                  <tr key={t.id_peminjaman}>
                    <td className="px-4 py-2.5 font-mono">{t.kode_pengajuan}</td>
                    <td className="px-4 py-2.5">{t.username}</td>
                    <td className="px-4 py-2.5">{t.judul}</td>
                    <td className="px-4 py-2.5 font-mono tabular-nums">
                      {t.tanggal_pinjam || '-'}
                    </td>
                    <td className="px-4 py-2.5 font-mono tabular-nums">
                      {t.tanggal_kembali || '-'}
                    </td>
                    <td className="px-4 py-2.5 capitalize">{t.status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Tabel Denda (hanya lunas & belum_lunas; status dihapuskan tidak dihitung) */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-tinta">
          Rekap Denda Aktif &amp; Lunas ({rekap.daftarDenda.length})
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-garis bg-white">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-garis bg-redup text-tinta-2">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Kode</th>
                <th className="px-4 py-2.5 font-semibold">Anggota</th>
                <th className="px-4 py-2.5 font-semibold">Jenis</th>
                <th className="px-4 py-2.5 font-semibold">Status</th>
                <th className="px-4 py-2.5 text-right font-semibold">Nominal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-garis">
              {rekap.daftarDenda.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-tinta-2">
                    Tidak ada catatan denda pada periode ini.
                  </td>
                </tr>
              ) : (
                rekap.daftarDenda.map((d) => (
                  <tr key={d.id_denda}>
                    <td className="px-4 py-2.5 font-mono">{d.kode_pengajuan}</td>
                    <td className="px-4 py-2.5">{d.username}</td>
                    <td className="px-4 py-2.5 capitalize">{d.jenis}</td>
                    <td className="px-4 py-2.5">
                      {d.status === 'lunas' ? 'Lunas' : 'Belum Lunas'}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono font-semibold tabular-nums">
                      {formatRupiah(d.nominal)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
