'use client';

import { useActionState, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { ActionState } from '@/actions/auth';
import {
  hapusKategoriAction,
  tambahKategoriAction,
  ubahKategoriAction,
} from '@/actions/buku';
import { ConfirmModal, Modal, useModalAction } from '@/components/ui/modal';
import type { Kategori } from '@/types/database';

const INITIAL_STATE: ActionState = {};

type ModalKategori =
  | { mode: 'ubah'; item: Kategori }
  | { mode: 'hapus'; item: Kategori }
  | null;

export default function KelolaKategoriClient({
  daftarKategori,
}: {
  daftarKategori: Kategori[];
}) {
  const [modal, setModal] = useState<ModalKategori>(null);
  const [errorModal, setErrorModal] = useState<string | null>(null);

  const tutupModal = () => {
    setModal(null);
    setErrorModal(null);
  };

  const [stateTambah, formTambah, pendingTambah] = useActionState(
    tambahKategoriAction,
    INITIAL_STATE
  );
  const [stateUbah, formUbah, pendingUbah] = useModalAction(
    ubahKategoriAction,
    tutupModal,
    setErrorModal
  );
  const [stateHapus, formHapus, pendingHapus] = useModalAction(
    hapusKategoriAction,
    tutupModal,
    setErrorModal
  );

  const pesanSukses = stateTambah.message || stateUbah.message || stateHapus.message;

  return (
    <div className="space-y-6">
      {stateTambah.error && (
        <div
          role="alert"
          className="rounded-xl border border-[#9E2A2B]/30 bg-[#FCEAEA] px-4 py-3 text-sm text-[#9E2A2B]"
        >
          {stateTambah.error}
        </div>
      )}

      {pesanSukses && (
        <div
          role="status"
          className="rounded-xl border border-[#2D5A43]/30 bg-[#E6F3EC] px-4 py-3 text-sm text-[#2D5A43]"
        >
          {pesanSukses}
        </div>
      )}

      <section className="rounded-2xl border border-[#66584E]/15 bg-white p-6">
        <h2 className="text-base font-semibold text-[#261C15]">Tambah Kategori Baru</h2>
        <form
          action={formTambah}
          className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center"
        >
          <input
            type="text"
            name="nama_kategori"
            required
            minLength={2}
            maxLength={50}
            placeholder="Contoh: Sains & Matematika"
            className="min-h-[44px] flex-1 rounded-lg border border-[#66584E]/25 bg-[#FAF9F7]/50 px-3 text-sm text-[#261C15] outline-none focus:border-[#5C3D2E] focus:bg-white"
          />
          <button
            type="submit"
            disabled={pendingTambah}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#5C3D2E] px-5 text-sm font-semibold text-white transition hover:bg-[#3E271D] disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            <span>{pendingTambah ? 'Menyimpan...' : 'Tambah Kategori'}</span>
          </button>
        </form>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#66584E]/15 bg-white">
        <div className="border-b border-[#66584E]/10 px-6 py-4">
          <h2 className="text-base font-semibold text-[#261C15]">
            Daftar Kategori ({daftarKategori.length})
          </h2>
        </div>

        {daftarKategori.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#66584E]">
            Belum ada kategori terdaftar.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#EFE7DA]/60 text-xs font-semibold uppercase tracking-wide text-[#66584E]">
                <tr>
                  <th className="px-6 py-3">ID</th>
                  <th className="px-6 py-3">Nama Kategori</th>
                  <th className="px-6 py-3">Jumlah Buku</th>
                  <th className="px-6 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#66584E]/10">
                {daftarKategori.map((kat) => {
                  const jmlBuku = kat.jumlah_buku ?? 0;
                  return (
                    <tr key={kat.id_kategori} className="hover:bg-[#FAF9F7]/50">
                      <td className="px-6 py-4 font-mono tabular-nums text-xs text-[#66584E]">
                        #{kat.id_kategori}
                      </td>
                      <td className="px-6 py-4 font-medium text-[#261C15]">
                        {kat.nama_kategori}
                      </td>
                      <td className="px-6 py-4 font-mono tabular-nums text-[#66584E]">
                        {jmlBuku} judul
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setErrorModal(null);
                              setModal({ mode: 'ubah', item: kat });
                            }}
                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#66584E]/25 px-3 text-xs font-medium text-[#261C15] transition hover:bg-[#EFE7DA]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>Ubah</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setErrorModal(null);
                              setModal({ mode: 'hapus', item: kat });
                            }}
                            disabled={jmlBuku > 0}
                            title={
                              jmlBuku > 0
                                ? 'Kategori yang masih memiliki buku tidak dapat dihapus'
                                : 'Hapus kategori'
                            }
                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#9E2A2B]/25 px-3 text-xs font-medium text-[#9E2A2B] transition hover:bg-[#FCEAEA] disabled:cursor-not-allowed disabled:opacity-40"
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

      {modal?.mode === 'ubah' && (
        <Modal title="Ubah Nama Kategori" error={errorModal} onClose={tutupModal}>
          <form
            key={modal.item.id_kategori}
            action={formUbah}
            className="space-y-4"
          >
            <input type="hidden" name="id_kategori" value={modal.item.id_kategori} />
            <div>
              <label
                htmlFor="edit_nama_kategori"
                className="mb-1.5 block text-xs font-medium text-[#66584E]"
              >
                Nama Kategori
              </label>
              <input
                id="edit_nama_kategori"
                type="text"
                name="nama_kategori"
                defaultValue={modal.item.nama_kategori}
                required
                minLength={2}
                maxLength={50}
                className="min-h-[44px] w-full rounded-lg border border-[#66584E]/25 px-3 text-sm text-[#261C15] outline-none focus:border-[#5C3D2E]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={tutupModal}
                className="min-h-[44px] rounded-xl border border-[#66584E]/25 px-4 text-sm font-medium text-[#261C15] hover:bg-[#EFE7DA]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={pendingUbah}
                className="min-h-[44px] rounded-xl bg-[#5C3D2E] px-5 text-sm font-semibold text-white hover:bg-[#3E271D] disabled:opacity-60"
              >
                {pendingUbah ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modal?.mode === 'hapus' && (
        <ConfirmModal
          title="Konfirmasi Hapus Kategori"
          description={
            <>
              Kategori{' '}
              <span className="font-semibold text-[#261C15]">
                {modal.item.nama_kategori}
              </span>{' '}
              akan dihapus permanen dari sistem.
            </>
          }
          error={errorModal}
          hiddenName="id_kategori"
          hiddenValue={modal.item.id_kategori}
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
