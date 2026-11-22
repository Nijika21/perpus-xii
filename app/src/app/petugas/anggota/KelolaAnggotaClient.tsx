'use client';

import { useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  Ban,
  CheckCircle2,
  KeyRound,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  banAnggotaAction,
  cabutBanAnggotaAction,
  hapusAnggotaAction,
  resetPasswordAnggotaAction,
  tambahAnggotaAction,
  ubahAnggotaAction,
} from '@/actions/pengguna';
import { ConfirmModal, Modal, useModalAction } from '@/components/ui/modal';
import type { AnggotaRingkas } from '@/types/database';

type FilterAwal = {
  q: string;
  status: 'semua' | 'aktif' | 'diban';
};

type ModalAnggota =
  | { mode: 'tambah' }
  | { mode: 'ubah'; target: AnggotaRingkas }
  | { mode: 'reset'; target: AnggotaRingkas }
  | { mode: 'ban'; target: AnggotaRingkas }
  | { mode: 'cabut_ban'; target: AnggotaRingkas }
  | { mode: 'hapus'; target: AnggotaRingkas }
  | null;

// Komponen tabel dan modal CRUD anggota (tambah, ubah, reset sandi, ban, hapus) untuk petugas.
export default function KelolaAnggotaClient({
  daftarAnggota,
  filterAwal,
}: {
  daftarAnggota: AnggotaRingkas[];
  filterAwal: FilterAwal;
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [q, setQ] = useState(filterAwal.q);
  const [statusFilter, setStatusFilter] = useState(filterAwal.status);
  const [modal, setModal] = useState<ModalAnggota>(null);

  const terapkanFilter = (nextQ: string, nextStatus: string) => {
    const p = new URLSearchParams();
    if (nextQ.trim()) p.set('q', nextQ.trim());
    if (nextStatus && nextStatus !== 'semua') p.set('status', nextStatus);
    const qs = p.toString();
    startTransition(() => {
      router.replace(qs ? `/petugas/anggota?${qs}` : '/petugas/anggota', { scroll: false });
    });
  };
  const [errorModal, setErrorModal] = useState<string | null>(null);

  const tutupModal = () => {
    setModal(null);
    setErrorModal(null);
  };

  const bukaModal = (next: ModalAnggota) => {
    setErrorModal(null);
    setModal(next);
  };

  const [stateTambah, formTambah, pendingTambah] = useModalAction(
    tambahAnggotaAction,
    tutupModal,
    setErrorModal
  );
  const [stateUbah, formUbah, pendingUbah] = useModalAction(
    ubahAnggotaAction,
    tutupModal,
    setErrorModal
  );
  const [stateReset, formReset, pendingReset] = useModalAction(
    resetPasswordAnggotaAction,
    tutupModal,
    setErrorModal
  );
  const [stateBan, formBan, pendingBan] = useModalAction(
    banAnggotaAction,
    tutupModal,
    setErrorModal
  );
  const [stateCabutBan, formCabutBan, pendingCabutBan] = useModalAction(
    cabutBanAnggotaAction,
    tutupModal,
    setErrorModal
  );
  const [stateHapus, formHapus, pendingHapus] = useModalAction(
    hapusAnggotaAction,
    tutupModal,
    setErrorModal
  );

  const pesanSukses =
    stateTambah.message ||
    stateUbah.message ||
    stateReset.message ||
    stateBan.message ||
    stateCabutBan.message ||
    stateHapus.message;

  const sedangFormAkun = modal?.mode === 'tambah' || modal?.mode === 'ubah';
  const targetEdit = modal?.mode === 'ubah' ? modal.target : null;

  return (
    <div className="space-y-6">
      {pesanSukses && (
        <div
          role="status"
          className="rounded-xl border border-tersedia/30 bg-tersedia-muda px-4 py-3 text-sm text-tersedia"
        >
          {pesanSukses}
        </div>
      )}

      <section className="rounded-2xl border border-garis bg-white p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-tinta-2" />
              <input
                type="text"
                value={q}
                onChange={(e) => {
                  const val = e.target.value;
                  setQ(val);
                  if (timerRef.current) clearTimeout(timerRef.current);
                  timerRef.current = setTimeout(() => terapkanFilter(val, statusFilter), 200);
                }}
                placeholder="Cari username atau no. HP..."
                className="min-h-[44px] w-full rounded-lg border border-garis-input bg-white pr-3 pl-9 text-sm text-tinta outline-none focus:border-sampul"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                const val = e.target.value as 'semua' | 'aktif' | 'diban';
                setStatusFilter(val);
                if (timerRef.current) clearTimeout(timerRef.current);
                terapkanFilter(q, val);
              }}
              className="min-h-[44px] rounded-lg border border-garis-input bg-white px-3 text-sm text-tinta outline-none focus:border-sampul"
            >
              <option value="semua">Semua Status</option>
              <option value="aktif">Aktif</option>
              <option value="diban">Diban</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => bukaModal({ mode: 'tambah' })}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-sampul px-5 text-sm font-semibold text-white transition hover:bg-sampul-tekan"
          >
            <Plus className="h-4 w-4" />
            <span>Daftarkan Anggota</span>
          </button>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-garis bg-white">
        <div className="border-b border-garis px-5 py-4">
          <h2 className="text-base font-semibold text-tinta">
            Daftar Anggota ({daftarAnggota.length})
          </h2>
        </div>

        {daftarAnggota.length === 0 ? (
          <div className="p-8 text-center text-sm text-tinta-2">
            Tidak ada anggota yang sesuai filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-garis bg-redup text-xs font-semibold text-tinta-2">
                <tr>
                  <th className="px-5 py-3">Anggota</th>
                  <th className="px-5 py-3">Kontak &amp; Verifikasi</th>
                  <th className="px-5 py-3">Skor &amp; Status</th>
                  <th className="px-5 py-3">Aktivitas</th>
                  <th className="px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-garis">
                {daftarAnggota.map((m) => {
                  const diban = m.status === 'diban';
                  return (
                    <tr key={m.id_pengguna} className="hover:bg-latar">
                      <td className="px-5 py-4">
                        <div className="font-semibold text-tinta">{m.username}</div>
                        <div className="text-xs text-tinta-2">
                          {m.email || 'Tanpa email'}
                        </div>
                        {m.wajib_ganti_password === 1 && (
                          <span className="mt-1 inline-flex rounded-md bg-tenggat-muda px-2 py-0.5 text-[11px] font-semibold text-tenggat">
                            Wajib ganti sandi
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <div className="font-mono tabular-nums text-xs text-tinta">
                          {m.no_hp}
                        </div>
                        <div className="mt-1">
                          {m.hp_terverifikasi === 1 ? (
                            <span className="inline-flex items-center gap-1 rounded-md bg-tersedia-muda px-2 py-0.5 text-[11px] font-semibold text-tersedia">
                              <CheckCircle2 className="h-3 w-3" />
                              Terverifikasi
                            </span>
                          ) : (
                            <span className="inline-flex rounded-md bg-tenggat-muda px-2 py-0.5 text-[11px] font-semibold text-tenggat">
                              Belum Verifikasi
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="font-mono tabular-nums text-xs font-semibold text-tinta">
                          Skor: {m.skor}
                        </div>
                        <div className="mt-1">
                          {diban ? (
                            <span className="inline-flex rounded-md bg-terlambat-muda px-2 py-0.5 text-[11px] font-semibold text-terlambat">
                              Diban
                            </span>
                          ) : (
                            <span className="inline-flex rounded-md bg-tersedia-muda px-2 py-0.5 text-[11px] font-semibold text-tersedia">
                              Aktif
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-4 font-mono tabular-nums text-xs text-tinta-2">
                        <div className="mb-1 flex flex-wrap gap-1 font-sans">
                          {m.warna_pinjaman === 'merah' && (
                            <span className="inline-flex rounded-md bg-terlambat-muda px-2 py-0.5 text-[11px] font-semibold text-terlambat">
                              Terlambat
                            </span>
                          )}
                          {m.warna_pinjaman === 'kuning' && (
                            <span className="inline-flex rounded-md bg-tenggat-muda px-2 py-0.5 text-[11px] font-semibold text-tenggat">
                              Mendekati Jatuh Tempo
                            </span>
                          )}
                          {m.warna_pinjaman === 'hijau' && (
                            <span className="inline-flex rounded-md bg-tersedia-muda px-2 py-0.5 text-[11px] font-semibold text-tersedia">
                              Sedang Meminjam
                            </span>
                          )}
                          {m.ada_diperpanjang && (
                            <span className="inline-flex rounded-md border border-garis-input px-2 py-0.5 text-[11px] font-semibold text-tinta-2">
                              Diperpanjang
                            </span>
                          )}
                        </div>
                        <div>
                          Dipinjam: {m.jumlah_dipinjam} · Diajukan: {m.jumlah_diajukan}
                        </div>
                        <div>
                          Riwayat: {m.jumlah_riwayat}
                          {m.jumlah_denda_belum_lunas > 0 && (
                            <span className="ml-2 font-semibold text-terlambat">
                              · {m.jumlah_denda_belum_lunas} denda aktif
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex flex-wrap justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => bukaModal({ mode: 'ubah', target: m })}
                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-tinta-2/25 px-3 text-xs font-medium text-tinta hover:bg-katalog"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>Ubah</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => bukaModal({ mode: 'reset', target: m })}
                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-tinta-2/25 px-3 text-xs font-medium text-tinta hover:bg-katalog"
                          >
                            <KeyRound className="h-3.5 w-3.5" />
                            <span>Reset Sandi</span>
                          </button>

                          {diban ? (
                            <button
                              type="button"
                              onClick={() => bukaModal({ mode: 'cabut_ban', target: m })}
                              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-tersedia/30 px-3 text-xs font-medium text-tersedia hover:bg-tersedia-muda"
                            >
                              <ShieldCheck className="h-3.5 w-3.5" />
                              <span>Cabut Ban</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => bukaModal({ mode: 'ban', target: m })}
                              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-terlambat/25 px-3 text-xs font-medium text-terlambat hover:bg-terlambat-muda"
                            >
                              <Ban className="h-3.5 w-3.5" />
                              <span>Ban</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => bukaModal({ mode: 'hapus', target: m })}
                            disabled={m.jumlah_riwayat > 0}
                            title={
                              m.jumlah_riwayat > 0
                                ? 'Anggota yang memiliki riwayat transaksi tidak dapat dihapus'
                                : 'Hapus akun anggota'
                            }
                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-terlambat/25 px-3 text-xs font-medium text-terlambat hover:bg-terlambat-muda disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {sedangFormAkun && (
        <Modal
          title={targetEdit ? 'Ubah Data Anggota' : 'Daftarkan Anggota di Loket'}
          subtitle={
            targetEdit
              ? undefined
              : 'Nomor HP langsung ditandai terverifikasi. Anggota wajib mengganti kata sandi sementara saat login pertama.'
          }
          error={errorModal}
          onClose={tutupModal}
        >
          <form
            key={targetEdit ? `edit-${targetEdit.id_pengguna}` : 'tambah'}
            action={targetEdit ? formUbah : formTambah}
            className="space-y-4"
          >
            {targetEdit && (
              <input type="hidden" name="id_pengguna" value={targetEdit.id_pengguna} />
            )}
            <div>
              <label className="mb-1 block text-xs font-medium text-tinta-2">
                Username *
              </label>
              <input
                type="text"
                name="username"
                required
                minLength={3}
                maxLength={30}
                defaultValue={targetEdit?.username ?? ''}
                className="min-h-[44px] w-full rounded-lg border border-tinta-2/25 px-3 text-sm text-tinta outline-none focus:border-sampul"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-tinta-2">
                Nomor HP *
              </label>
              <input
                type="tel"
                name="no_hp"
                required
                maxLength={20}
                placeholder="08xxxxxxxxxx"
                defaultValue={targetEdit?.no_hp ?? ''}
                className="min-h-[44px] w-full rounded-lg border border-tinta-2/25 px-3 font-mono text-sm text-tinta outline-none focus:border-sampul"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-tinta-2">
                Email (Opsional)
              </label>
              <input
                type="email"
                name="email"
                maxLength={100}
                defaultValue={targetEdit?.email ?? ''}
                className="min-h-[44px] w-full rounded-lg border border-tinta-2/25 px-3 text-sm text-tinta outline-none focus:border-sampul"
              />
            </div>
            {targetEdit ? (
              <label className="flex min-h-[44px] items-center gap-2 text-sm text-tinta">
                <input
                  type="checkbox"
                  name="hp_terverifikasi"
                  value="1"
                  defaultChecked={targetEdit.hp_terverifikasi === 1}
                />
                <span>Nomor HP sudah diverifikasi di loket</span>
              </label>
            ) : (
              <div>
                <label className="mb-1 block text-xs font-medium text-tinta-2">
                  Kata Sandi Sementara (min. 8 karakter) *
                </label>
                <input
                  type="text"
                  name="password_sementara"
                  required
                  minLength={8}
                  className="min-h-[44px] w-full rounded-lg border border-tinta-2/25 px-3 font-mono text-sm text-tinta outline-none focus:border-sampul"
                />
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={tutupModal}
                className="min-h-[44px] rounded-xl border border-tinta-2/25 px-4 text-sm font-medium text-tinta hover:bg-katalog"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={targetEdit ? pendingUbah : pendingTambah}
                className="min-h-[44px] rounded-xl bg-sampul px-5 text-sm font-semibold text-white hover:bg-sampul-tekan disabled:opacity-60"
              >
                {(targetEdit ? pendingUbah : pendingTambah)
                  ? 'Menyimpan...'
                  : targetEdit
                    ? 'Simpan Perubahan'
                    : 'Daftarkan'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modal?.mode === 'reset' && (
        <Modal
          title="Reset Kata Sandi Anggota"
          subtitle={`Atur kata sandi sementara untuk ${modal.target.username}. Anggota wajib menggantinya saat masuk kembali.`}
          error={errorModal}
          onClose={tutupModal}
        >
          <form action={formReset} className="space-y-4">
            <input type="hidden" name="id_pengguna" value={modal.target.id_pengguna} />
            <div>
              <label className="mb-1 block text-xs font-medium text-tinta-2">
                Kata Sandi Sementara (min. 8 karakter) *
              </label>
              <input
                type="text"
                name="password_sementara"
                required
                minLength={8}
                className="min-h-[44px] w-full rounded-lg border border-tinta-2/25 px-3 font-mono text-sm text-tinta outline-none focus:border-sampul"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={tutupModal}
                className="min-h-[44px] rounded-xl border border-tinta-2/25 px-4 text-sm font-medium text-tinta hover:bg-katalog"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={pendingReset}
                className="min-h-[44px] rounded-xl bg-sampul px-5 text-sm font-semibold text-white hover:bg-sampul-tekan disabled:opacity-60"
              >
                {pendingReset ? 'Memproses...' : 'Reset Kata Sandi'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modal?.mode === 'ban' && (
        <ConfirmModal
          title="Konfirmasi Ban Anggota"
          description={
            <>
              Akun <span className="font-semibold text-tinta">{modal.target.username}</span>{' '}
              akan diblokir dari peminjaman. Seluruh pengajuan berstatus{' '}
              <span className="font-semibold text-tinta">diajukan</span> miliknya otomatis
              dibatalkan dan stok buku dikembalikan ke katalog. Buku yang sedang berstatus dipinjam
              tetap wajib dikembalikan ke loket.
            </>
          }
          error={errorModal}
          hiddenName="id_pengguna"
          hiddenValue={modal.target.id_pengguna}
          confirmLabel="Ya, Ban Anggota"
          pending={pendingBan}
          action={formBan}
          onClose={tutupModal}
        />
      )}

      {modal?.mode === 'cabut_ban' && (
        <ConfirmModal
          title="Konfirmasi Cabut Ban"
          description={
            <>
              Aktifkan kembali akun{' '}
              <span className="font-semibold text-tinta">{modal.target.username}</span> agar
              dapat menggunakan layanan perpustakaan?
            </>
          }
          error={errorModal}
          hiddenName="id_pengguna"
          hiddenValue={modal.target.id_pengguna}
          confirmLabel="Ya, Aktifkan Kembali"
          pending={pendingCabutBan}
          variant="success"
          action={formCabutBan}
          onClose={tutupModal}
        />
      )}

      {modal?.mode === 'hapus' && (
        <ConfirmModal
          title="Konfirmasi Hapus Anggota"
          description={
            <>
              Akun <span className="font-semibold text-tinta">{modal.target.username}</span>{' '}
              belum memiliki riwayat peminjaman dan akan dihapus permanen.
            </>
          }
          error={errorModal}
          hiddenName="id_pengguna"
          hiddenValue={modal.target.id_pengguna}
          confirmLabel="Ya, Hapus"
          pendingLabel="Menghapus..."
          pending={pendingHapus}
          action={formHapus}
          onClose={tutupModal}
        />
      )}
    </div>
  );
}
