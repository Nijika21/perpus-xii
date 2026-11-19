'use client';

import { useActionState, useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Phone,
  RefreshCw,
  RotateCcw,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import {
  prosesPengembalianAction,
  setujuiPengajuanAction,
  tolakPengajuanAction,
} from '@/actions/transaksi';
import type { ActionState } from '@/actions/auth';
import { formatRupiah, formatTanggalSingkat } from '@/lib/tanggal';
import type { Peminjaman, Pengajuan } from '@/types/database';
import { BadgeStatus } from '@/components/ui/BadgeStatus';
import { Modal } from '@/components/ui/modal';

const INITIAL_STATE: ActionState = {};

type TabAntrean = 'ambil' | 'kembali' | 'dipinjam';

export function AntreanPetugasClient({
  antreanAmbil,
  antreanKembali,
  semuaDipinjam,
  tanggalFilter,
  semuaTanggal,
  kataKunci,
  tabAwal,
}: {
  antreanAmbil: Pengajuan[];
  antreanKembali: Peminjaman[];
  semuaDipinjam: Peminjaman[];
  tanggalFilter: string;
  semuaTanggal: boolean;
  kataKunci: string;
  tabAwal: TabAntrean;
}) {
  const router = useRouter();
  const [isRefreshing, startTransition] = useTransition();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [tab, setTab] = useState<TabAntrean>(tabAwal);
  const [q, setQ] = useState(kataKunci);
  const [tgl, setTgl] = useState(tanggalFilter);

  // Muat ulang antrean otomatis saat tab browser kembali aktif agar pengajuan baru langsung muncul.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        startTransition(() => router.refresh());
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [router]);

  const [tolakTarget, setTolakTarget] = useState<Pengajuan | null>(null);
  const [alasanTolak, setAlasanTolak] = useState('');

  const [kembaliTarget, setKembaliTarget] = useState<Peminjaman | null>(null);
  const [kondisi, setKondisi] = useState<'baik' | 'rusak' | 'hilang'>('baik');
  const [nominalFisik, setNominalFisik] = useState('');
  const [langsungLunas, setLangsungLunas] = useState(true);

  const [stateSetujui, aksiSetujui, pendingSetujui] = useActionState(
    setujuiPengajuanAction,
    INITIAL_STATE
  );
  const [stateTolak, aksiTolak, pendingTolak] = useActionState(
    tolakPengajuanAction,
    INITIAL_STATE
  );
  const [stateKembali, aksiKembali, pendingKembali] = useActionState(
    prosesPengembalianAction,
    INITIAL_STATE
  );

  const pesanSukses = stateSetujui.message || stateTolak.message || stateKembali.message;
  const pesanError = stateSetujui.error || stateTolak.error || stateKembali.error;

  const terapkanFilter = (nextTab: TabAntrean, nextQ: string, nextTgl: string, allDate: boolean) => {
    const p = new URLSearchParams();
    p.set('tab', nextTab);
    if (nextQ.trim()) p.set('q', nextQ.trim());
    if (allDate) {
      p.set('semua', '1');
    } else if (nextTgl) {
      p.set('tanggal', nextTgl);
    }
    router.replace(`/petugas/antrean?${p.toString()}`, { scroll: false });
  };

  const bukaModalKembali = (pm: Peminjaman) => {
    setKembaliTarget(pm);
    setKondisi('baik');
    setNominalFisik('');
    setLangsungLunas(true);
  };

  const estimasiTotalDenda =
    (kembaliTarget?.estimasi_denda_telat ?? 0) +
    (kondisi !== 'baik' ? Number(nominalFisik || 0) : 0);

  return (
    <div className="space-y-6">
      {/* Bar Pencarian & Tanggal */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-garis bg-white p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-tinta-2" />
          <input
            type="text"
            value={q}
            onChange={(e) => {
              const val = e.target.value;
              setQ(val);
              if (timerRef.current) clearTimeout(timerRef.current);
              timerRef.current = setTimeout(() => terapkanFilter(tab, val, tgl, semuaTanggal), 200);
            }}
            placeholder="Cari username, kode PJ-XXXX, atau judul..."
            className="min-h-[44px] w-full rounded-lg border border-garis-input bg-white pr-3 pl-9 text-sm text-tinta outline-none focus:border-sampul"
          />
        </div>

        <input
          type="date"
          value={tgl}
          onChange={(e) => {
            setTgl(e.target.value);
            if (timerRef.current) clearTimeout(timerRef.current);
            terapkanFilter(tab, q, e.target.value, false);
          }}
          className="min-h-[44px] rounded-lg border border-garis-input bg-white px-3 font-mono text-sm text-tinta outline-none focus:border-sampul"
        />

        <button
          type="button"
          onClick={() => terapkanFilter(tab, q, tgl, !semuaTanggal)}
          className={`inline-flex min-h-[44px] cursor-pointer items-center rounded-xl border px-4 text-xs font-semibold transition ${
            semuaTanggal
              ? 'border-sampul bg-sampul-muda text-sampul'
              : 'border-garis-input bg-white text-tinta hover:bg-redup'
          }`}
        >
          {semuaTanggal ? 'Semua Tanggal' : 'Lihat Semua Tanggal'}
        </button>

        <button
          type="button"
          onClick={() => startTransition(() => router.refresh())}
          disabled={isRefreshing}
          aria-label="Muat ulang antrean"
          title="Muat ulang antrean"
          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-garis-input bg-white text-tinta hover:bg-redup disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
        </button>

        {(q || semuaTanggal) && (
          <button
            type="button"
            onClick={() => {
              if (timerRef.current) clearTimeout(timerRef.current);
              setQ('');
              terapkanFilter(tab, '', tanggalFilter, false);
            }}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-xl border border-garis px-3 text-xs font-medium text-tinta-2 hover:bg-redup"
          >
            <X className="h-4 w-4" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Tab Navigasi */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: 'ambil', label: `Antrean Pengambilan (${antreanAmbil.length})` },
            { key: 'kembali', label: `Rencana Kembali (${antreanKembali.length})` },
            { key: 'dipinjam', label: `Semua Dipinjam (${semuaDipinjam.length})` },
          ] as const
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => {
              setTab(item.key);
              terapkanFilter(item.key, q, tgl, semuaTanggal);
            }}
            className={`min-h-[44px] cursor-pointer rounded-xl px-4 text-sm font-semibold transition ${
              tab === item.key
                ? 'bg-sampul text-white'
                : 'border border-garis bg-white text-tinta hover:bg-redup'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {pesanError && (
        <div role="alert" className="rounded-xl bg-terlambat-muda p-4 text-sm text-terlambat">
          {pesanError}
        </div>
      )}
      {pesanSukses && (
        <div role="status" className="rounded-xl bg-tersedia-muda p-4 text-sm text-tersedia">
          {pesanSukses}
        </div>
      )}

      {/* TAB 1: ANTREAN PENGAMBILAN (FR-15, FR-16, FR-17) */}
      {tab === 'ambil' && (
        <div className="space-y-4">
          {antreanAmbil.length === 0 ? (
            <div className="rounded-2xl border border-garis bg-white p-8 text-center text-sm text-tinta-2">
              Tidak ada antrean pengambilan pada filter ini.
            </div>
          ) : (
            antreanAmbil.map((pg) => {
              const skorRendah = (pg.skor ?? 100) < 50;
              const belumVerif = pg.hp_terverifikasi !== 1;
              const adaDenda = (pg.jumlah_denda_belum_lunas ?? 0) > 0;

              return (
                <div key={pg.id_pengajuan} className="rounded-2xl border border-garis bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-garis pb-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-katalog px-2.5 py-1 font-mono text-sm font-bold tabular-nums text-sampul">
                          {pg.kode_pengajuan}
                        </span>
                        <span className="text-base font-semibold text-tinta">{pg.username}</span>
                        <BadgeStatus varian={skorRendah ? 'terlambat' : 'tersedia'} mono>
                          Skor {pg.skor}
                        </BadgeStatus>
                        {belumVerif ? (
                          <BadgeStatus varian="tenggat">HP Belum Verifikasi</BadgeStatus>
                        ) : (
                          <BadgeStatus varian="tersedia">HP Terverifikasi</BadgeStatus>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-tinta-2">
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                          <Phone className="h-3.5 w-3.5" />
                          {pg.no_hp}
                        </span>
                        <span>
                          Ambil:{' '}
                          <strong className="font-mono text-tinta">
                            {formatTanggalSingkat(pg.tanggal_ambil)}
                          </strong>
                        </span>
                      </div>

                      {skorRendah && (
                        <div className="inline-flex items-center gap-1.5 rounded-lg bg-terlambat-muda px-2.5 py-1 text-xs font-medium text-terlambat">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          <span>Peringatan: Skor kredit anggota di bawah 50.</span>
                        </div>
                      )}
                      {adaDenda && (
                        <div className="inline-flex items-center gap-1.5 rounded-lg bg-terlambat-muda px-2.5 py-1 text-xs font-medium text-terlambat">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          <span>Anggota memiliki denda belum lunas — selesaikan dahulu.</span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <form action={aksiSetujui} className="flex flex-col items-end gap-2">
                        <input type="hidden" name="id_pengajuan" value={pg.id_pengajuan} />
                        {belumVerif && (
                          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-tinta">
                            <input
                              type="checkbox"
                              name="verifikasi_hp"
                              value="1"
                              defaultChecked
                              className="h-4 w-4 accent-sampul"
                            />
                            <span>Tandai nomor HP terverifikasi</span>
                          </label>
                        )}
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setTolakTarget(pg);
                              setAlasanTolak('');
                            }}
                            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-terlambat/30 bg-white px-4 text-xs font-semibold text-terlambat hover:bg-terlambat-muda"
                          >
                            <XCircle className="h-4 w-4" />
                            <span>Tolak</span>
                          </button>
                          <button
                            type="submit"
                            disabled={pendingSetujui || adaDenda}
                            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl bg-sampul px-5 text-xs font-semibold text-white hover:bg-sampul-tekan disabled:cursor-not-allowed disabled:bg-redup disabled:text-tinta-3"
                          >
                            <Check className="h-4 w-4" />
                            <span>Setujui &amp; Serahkan</span>
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>

                  <ul className="mt-3 space-y-1.5 text-sm">
                    {(pg.buku_items ?? []).map((b) => (
                      <li key={b.id_peminjaman} className="text-tinta">
                        <span className="font-medium">{b.judul}</span>{' '}
                        <span className="text-xs text-tinta-2">— {b.penulis}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2 & TAB 3: RENCANA KEMBALI & SEMUA DIPINJAM (FR-15, FR-18) */}
      {(tab === 'kembali' || tab === 'dipinjam') && (
        <div className="overflow-x-auto rounded-2xl border border-garis bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-garis bg-redup text-xs text-tinta-2">
              <tr>
                <th className="px-4 py-3 font-semibold">Kode &amp; Buku</th>
                <th className="px-4 py-3 font-semibold">Anggota</th>
                <th className="px-4 py-3 font-semibold">Jatuh Tempo</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-garis">
              {(tab === 'kembali' ? antreanKembali : semuaDipinjam).length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm text-tinta-2">
                    Tidak ada data peminjaman aktif pada filter ini.
                  </td>
                </tr>
              ) : (
                (tab === 'kembali' ? antreanKembali : semuaDipinjam).map((pm) => {
                  const telat = (pm.hari_terlambat ?? 0) > 0;
                  return (
                    <tr key={pm.id_peminjaman} className="hover:bg-latar">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-tinta">{pm.judul}</div>
                        <div className="font-mono text-xs text-tinta-2">{pm.kode_pengajuan}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-tinta">{pm.username}</div>
                        <div className="font-mono text-xs text-tinta-2">
                          Skor {pm.skor} · {pm.no_hp}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums">
                        <div className={telat ? 'font-semibold text-terlambat' : 'text-tinta'}>
                          {formatTanggalSingkat(pm.jatuh_tempo)}
                        </div>
                        {pm.rencana_kembali && (
                          <div className="text-sampul">
                            Jadwal: {formatTanggalSingkat(pm.rencana_kembali)}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {telat ? (
                            <BadgeStatus varian="terlambat" mono>
                              Telat {pm.hari_terlambat} hr ({formatRupiah(pm.estimasi_denda_telat ?? 0)})
                            </BadgeStatus>
                          ) : (
                            <BadgeStatus varian="tersedia">Aktif</BadgeStatus>
                          )}
                          {pm.jumlah_perpanjangan > 0 && (
                            <BadgeStatus varian="garis">Diperpanjang {pm.jumlah_perpanjangan}×</BadgeStatus>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => bukaModalKembali(pm)}
                          className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl bg-sampul px-4 text-xs font-semibold text-white hover:bg-sampul-tekan"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Proses Kembali</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Tolak Pengajuan (FR-16, NFR-09) */}
      {tolakTarget && (
        <Modal title="Tolak Pengajuan" onClose={() => setTolakTarget(null)}>
          <form
            action={(fd) => {
              aksiTolak(fd);
              setTolakTarget(null);
            }}
            className="space-y-4"
          >
            <input type="hidden" name="id_pengajuan" value={tolakTarget.id_pengajuan} />
            <p className="text-sm text-tinta-2">
              Pengajuan <strong className="font-mono text-tinta">{tolakTarget.kode_pengajuan}</strong>{' '}
              milik <strong className="text-tinta">{tolakTarget.username}</strong> akan ditolak dan
              stok buku dikembalikan.
            </p>

            <div className="space-y-1">
              <label htmlFor="alasan_tolak" className="text-xs font-semibold text-tinta">
                Alasan Penolakan (wajib)
              </label>
              <textarea
                id="alasan_tolak"
                name="alasan_tolak"
                required
                maxLength={255}
                rows={3}
                value={alasanTolak}
                onChange={(e) => setAlasanTolak(e.target.value)}
                placeholder="Contoh: Anggota ingin mengganti pilihan buku."
                className="w-full rounded-lg border border-garis-input bg-white p-3 text-sm text-tinta outline-none focus:border-sampul"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setTolakTarget(null)}
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl border border-garis-input bg-white px-4 text-sm font-semibold text-tinta hover:bg-redup"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={pendingTolak || !alasanTolak.trim()}
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl bg-terlambat px-5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
              >
                {pendingTolak ? 'Memproses...' : 'Konfirmasi Tolak'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Modal Proses Pengembalian (FR-18) */}
      {kembaliTarget && (
        <Modal title="Konfirmasi Pengembalian Buku" onClose={() => setKembaliTarget(null)}>
          <form
            action={(fd) => {
              aksiKembali(fd);
              setKembaliTarget(null);
            }}
            className="space-y-4"
          >
            <input type="hidden" name="id_peminjaman" value={kembaliTarget.id_peminjaman} />
            <input type="hidden" name="kondisi" value={kondisi} />

            <div className="rounded-xl bg-latar p-3 text-sm">
              <div className="font-semibold text-tinta">{kembaliTarget.judul}</div>
              <div className="mt-0.5 text-xs text-tinta-2">
                {kembaliTarget.username} · Jatuh tempo{' '}
                <span className="font-mono">{formatTanggalSingkat(kembaliTarget.jatuh_tempo)}</span>
              </div>
              {(kembaliTarget.hari_terlambat ?? 0) > 0 && (
                <div className="mt-1 font-mono text-xs font-semibold text-terlambat">
                  Terlambat {kembaliTarget.hari_terlambat} hari buka — denda otomatis{' '}
                  {formatRupiah(kembaliTarget.estimasi_denda_telat ?? 0)}
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-tinta">Kondisi Buku</div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { key: 'baik', label: 'Baik' },
                    { key: 'rusak', label: 'Rusak (-15)' },
                    { key: 'hilang', label: 'Hilang (-25)' },
                  ] as const
                ).map((opsi) => (
                  <button
                    key={opsi.key}
                    type="button"
                    onClick={() => setKondisi(opsi.key)}
                    className={`min-h-[44px] cursor-pointer rounded-xl border text-xs font-semibold transition ${
                      kondisi === opsi.key
                        ? 'border-sampul bg-sampul-muda text-sampul'
                        : 'border-garis-input bg-white text-tinta hover:bg-redup'
                    }`}
                  >
                    {opsi.label}
                  </button>
                ))}
              </div>
            </div>

            {(kondisi === 'rusak' || kondisi === 'hilang') && (
              <div className="space-y-1">
                <label htmlFor="nominal_denda_fisik" className="text-xs font-semibold text-tinta">
                  Nominal Denda {kondisi === 'rusak' ? 'Kerusakan' : 'Kehilangan'} (Rp)
                </label>
                <input
                  id="nominal_denda_fisik"
                  name="nominal_denda_fisik"
                  type="number"
                  min={1}
                  step={500}
                  required
                  value={nominalFisik}
                  onChange={(e) => setNominalFisik(e.target.value)}
                  placeholder="Contoh: 25000"
                  className="min-h-[44px] w-full rounded-lg border border-garis-input bg-white px-3 font-mono text-sm text-tinta outline-none focus:border-sampul"
                />
                {kondisi === 'hilang' && (
                  <p className="text-[11px] text-terlambat">
                    Jumlah eksemplar buku otomatis berkurang 1 dan stok tidak dikembalikan.
                  </p>
                )}
              </div>
            )}

            {estimasiTotalDenda > 0 && (
              <div className="space-y-2 rounded-xl border border-garis bg-katalog/50 p-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-tinta-2">Total Denda</span>
                  <strong className="font-mono tabular-nums text-tinta">
                    {formatRupiah(estimasiTotalDenda)}
                  </strong>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-tinta">
                  <input
                    type="checkbox"
                    name="langsung_lunas"
                    value="1"
                    checked={langsungLunas}
                    onChange={(e) => setLangsungLunas(e.target.checked)}
                    className="h-4 w-4 accent-sampul"
                  />
                  <span>Dibayar lunas sekarang di tempat</span>
                </label>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setKembaliTarget(null)}
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl border border-garis-input bg-white px-4 text-sm font-semibold text-tinta hover:bg-redup"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={pendingKembali}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl bg-sampul px-5 text-sm font-semibold text-white hover:bg-sampul-tekan disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{pendingKembali ? 'Menyimpan...' : 'Selesaikan Pengembalian'}</span>
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
