'use client';

import { useActionState, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Ban, Check, Pencil, Search } from 'lucide-react';
import {
  hapuskanDendaAction,
  tandaiLunasDendaAction,
  ubahNominalDendaAction,
} from '@/actions/transaksi';
import type { ActionState } from '@/actions/auth';
import { formatRupiah } from '@/lib/tanggal';
import type { Denda } from '@/types/database';
import { BadgeStatus } from '@/components/ui/BadgeStatus';
import { Modal } from '@/components/ui/modal';

const INITIAL_STATE: ActionState = {};

// Komponen tabel dan modal pengelolaan denda (tandai lunas, ubah nominal, hapuskan).
export function KelolaDendaClient({
  daftarDenda,
  statusFilter,
  kataKunci,
}: {
  daftarDenda: Denda[];
  statusFilter: 'semua' | 'belum_lunas' | 'lunas' | 'dihapuskan';
  kataKunci: string;
}) {
  const router = useRouter();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [q, setQ] = useState(kataKunci);
  const [ubahTarget, setUbahTarget] = useState<Denda | null>(null);
  const [nominalBaru, setNominalBaru] = useState('');
  const [hapusTarget, setHapusTarget] = useState<Denda | null>(null);
  const [alasanHapus, setAlasanHapus] = useState('');

  const [stateLunas, aksiLunas, pendingLunas] = useActionState(
    tandaiLunasDendaAction,
    INITIAL_STATE
  );
  const [stateUbah, aksiUbah, pendingUbah] = useActionState(
    ubahNominalDendaAction,
    INITIAL_STATE
  );
  const [stateHapus, aksiHapus, pendingHapus] = useActionState(
    hapuskanDendaAction,
    INITIAL_STATE
  );

  const pesanSukses = stateLunas.message || stateUbah.message || stateHapus.message;
  const pesanError = stateLunas.error || stateUbah.error || stateHapus.error;

  const terapkanFilter = (nextStatus: string, nextQ: string) => {
    const p = new URLSearchParams();
    if (nextStatus && nextStatus !== 'semua') p.set('status', nextStatus);
    if (nextQ.trim()) p.set('q', nextQ.trim());
    const qs = p.toString();
    router.replace(qs ? `/petugas/denda?${qs}` : '/petugas/denda', { scroll: false });
  };

  return (
    <div className="space-y-6">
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
              timerRef.current = setTimeout(() => terapkanFilter(statusFilter, val), 200);
            }}
            placeholder="Cari username, kode PJ-XXXX, atau judul buku..."
            className="min-h-[44px] w-full rounded-lg border border-garis-input bg-white pr-3 pl-9 text-sm text-tinta outline-none focus:border-sampul"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { key: 'semua', label: 'Semua' },
              { key: 'belum_lunas', label: 'Belum Lunas' },
              { key: 'lunas', label: 'Lunas' },
              { key: 'dihapuskan', label: 'Dihapuskan' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => terapkanFilter(item.key, q)}
              className={`min-h-[40px] cursor-pointer rounded-xl px-3.5 text-xs font-semibold transition ${
                statusFilter === item.key
                  ? 'bg-sampul text-white'
                  : 'border border-garis bg-white text-tinta hover:bg-redup'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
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

      <div className="overflow-x-auto rounded-2xl border border-garis bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-garis bg-redup text-xs text-tinta-2">
            <tr>
              <th className="px-4 py-3 font-semibold">Anggota &amp; Buku</th>
              <th className="px-4 py-3 font-semibold">Jenis</th>
              <th className="px-4 py-3 font-semibold">Nominal</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 text-right font-semibold">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-garis">
            {daftarDenda.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-sm text-tinta-2">
                  Tidak ada data denda sesuai filter.
                </td>
              </tr>
            ) : (
              daftarDenda.map((d) => (
                <tr key={d.id_denda} className="hover:bg-latar">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-tinta">{d.username}</div>
                    <div className="text-xs text-tinta-2">
                      {d.judul} · <span className="font-mono">{d.kode_pengajuan}</span>
                    </div>
                    {d.alasan_hapus && (
                      <div className="mt-1 text-xs text-tinta-2">
                        Alasan hapus: {d.alasan_hapus}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 capitalize text-tinta">{d.jenis}</td>
                  <td className="px-4 py-3 font-mono font-semibold tabular-nums text-tinta">
                    {formatRupiah(d.nominal)}
                  </td>
                  <td className="px-4 py-3">
                    <BadgeStatus
                      varian={
                        d.status === 'lunas'
                          ? 'tersedia'
                          : d.status === 'dihapuskan'
                            ? 'selesai'
                            : 'terlambat'
                      }
                    >
                      {d.status === 'lunas'
                        ? 'Lunas'
                        : d.status === 'dihapuskan'
                          ? 'Dihapuskan'
                          : 'Belum Lunas'}
                    </BadgeStatus>
                    {d.dibayar_pada && (
                      <div className="mt-1 font-mono text-[11px] text-tinta-2">
                        Bayar: {d.dibayar_pada}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {d.status !== 'dihapuskan' ? (
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        {d.status === 'belum_lunas' && (
                          <form action={aksiLunas}>
                            <input type="hidden" name="id_denda" value={d.id_denda} />
                            <button
                              type="submit"
                              disabled={pendingLunas}
                              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg bg-sampul px-3 text-xs font-semibold text-white hover:bg-sampul-tekan disabled:opacity-50"
                            >
                              <Check className="h-3.5 w-3.5" />
                              <span>Lunas</span>
                            </button>
                          </form>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setUbahTarget(d);
                            setNominalBaru(String(d.nominal));
                          }}
                          className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg border border-garis-input bg-white px-3 text-xs font-semibold text-tinta hover:bg-redup"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Ubah</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setHapusTarget(d);
                            setAlasanHapus('');
                          }}
                          className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg border border-terlambat/30 bg-white px-3 text-xs font-semibold text-terlambat hover:bg-terlambat-muda"
                        >
                          <Ban className="h-3.5 w-3.5" />
                          <span>Hapuskan</span>
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-tinta-3">Arsip</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Ubah Nominal */}
      {ubahTarget && (
        <Modal title="Ubah Nominal Denda" onClose={() => setUbahTarget(null)}>
          <form
            action={(fd) => {
              aksiUbah(fd);
              setUbahTarget(null);
            }}
            className="space-y-4"
          >
            <input type="hidden" name="id_denda" value={ubahTarget.id_denda} />
            <div className="space-y-1">
              <label htmlFor="nominal_baru" className="text-xs font-semibold text-tinta">
                Nominal Baru (Rp)
              </label>
              <input
                id="nominal_baru"
                name="nominal"
                type="number"
                min={1}
                step={1}
                required
                value={nominalBaru}
                onChange={(e) => setNominalBaru(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-garis-input bg-white px-3 font-mono text-sm text-tinta outline-none focus:border-sampul"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setUbahTarget(null)}
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl border border-garis-input bg-white px-4 text-sm font-semibold text-tinta hover:bg-redup"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={pendingUbah}
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl bg-sampul px-5 text-sm font-semibold text-white hover:bg-sampul-tekan disabled:opacity-50"
              >
                {pendingUbah ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Modal Hapuskan Denda (Soft-delete, alasan wajib) */}
      {hapusTarget && (
        <Modal title="Hapuskan Tagihan Denda?" onClose={() => setHapusTarget(null)}>
          <form
            action={(fd) => {
              aksiHapus(fd);
              setHapusTarget(null);
            }}
            className="space-y-4"
          >
            <input type="hidden" name="id_denda" value={hapusTarget.id_denda} />
            <p className="text-sm text-tinta-2">
              Denda sebesar{' '}
              <strong className="font-mono text-tinta">{formatRupiah(hapusTarget.nominal)}</strong>{' '}
              milik <strong className="text-tinta">{hapusTarget.username}</strong> akan diubah
              menjadi <strong>Dihapuskan</strong>. Catatan tetap tersimpan sebagai audit dan tidak
              dihitung pada tunggakan maupun laporan kas.
            </p>
            <div className="space-y-1">
              <label htmlFor="alasan_hapus" className="text-xs font-semibold text-tinta">
                Alasan Penghapusan (wajib)
              </label>
              <textarea
                id="alasan_hapus"
                name="alasan_hapus"
                required
                maxLength={255}
                rows={3}
                value={alasanHapus}
                onChange={(e) => setAlasanHapus(e.target.value)}
                placeholder="Contoh: Kesalahan input nominal atau dispensasi pimpinan."
                className="w-full rounded-lg border border-garis-input bg-white p-3 text-sm text-tinta outline-none focus:border-sampul"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setHapusTarget(null)}
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl border border-garis-input bg-white px-4 text-sm font-semibold text-tinta hover:bg-redup"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={pendingHapus || !alasanHapus.trim()}
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl bg-terlambat px-5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
              >
                {pendingHapus ? 'Memproses...' : 'Hapuskan Denda'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
