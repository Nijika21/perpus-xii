'use client';

import { useActionState, useEffect, useState } from 'react';
import {
  Archive,
  BookOpen,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import type { ActionState } from '@/actions/auth';
import {
  arsipAtauHapusBukuAction,
  pulihkanBukuAction,
  tambahBukuAction,
  ubahBukuAction,
} from '@/actions/buku';
import { ConfirmModal, Modal, useModalAction } from '@/components/ui/modal';
import type { Buku, Kategori } from '@/types/database';

const INITIAL_STATE: ActionState = {};
const BATAS_TAHUN_TERBIT = new Date().getFullYear() + 1;

type FilterAwal = {
  q: string;
  kategoriId: string;
  statusArsip: 'semua' | 'aktif' | 'arsip';
};

type ModalBuku =
  | { mode: 'tambah' }
  | { mode: 'ubah'; buku: Buku }
  | { mode: 'hapus'; buku: Buku }
  | null;

export default function KelolaBukuClient({
  daftarBuku,
  daftarKategori,
  filterAwal,
}: {
  daftarBuku: Buku[];
  daftarKategori: Kategori[];
  filterAwal: FilterAwal;
}) {
  const [modal, setModal] = useState<ModalBuku>(null);
  const [previewCover, setPreviewCover] = useState<string | null>(null);
  const [hapusCoverEdit, setHapusCoverEdit] = useState(false);
  const [errorModal, setErrorModal] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewCover) URL.revokeObjectURL(previewCover);
    };
  }, [previewCover]);

  const tutupModal = () => {
    setModal(null);
    setPreviewCover(null);
    setHapusCoverEdit(false);
    setErrorModal(null);
  };

  const bukaModal = (target: ModalBuku) => {
    setPreviewCover(null);
    setHapusCoverEdit(false);
    setErrorModal(null);
    setModal(target);
  };

  const [stateTambah, formTambah, pendingTambah] = useModalAction(
    tambahBukuAction,
    tutupModal,
    setErrorModal
  );
  const [stateUbah, formUbah, pendingUbah] = useModalAction(
    ubahBukuAction,
    tutupModal,
    setErrorModal
  );
  const [stateHapus, formHapus, pendingHapus] = useModalAction(
    arsipAtauHapusBukuAction,
    tutupModal,
    setErrorModal
  );
  const [statePulihkan, formPulihkan, pendingPulihkan] = useActionState(
    pulihkanBukuAction,
    INITIAL_STATE
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (previewCover) URL.revokeObjectURL(previewCover);
    setHapusCoverEdit(false);
    const file = e.target.files?.[0];
    setPreviewCover(file ? URL.createObjectURL(file) : null);
  };

  const pesanSukses =
    stateTambah.message ||
    stateUbah.message ||
    stateHapus.message ||
    statePulihkan.message;

  const bukuEdit = modal?.mode === 'ubah' ? modal.buku : null;
  const sedangFormModal = modal?.mode === 'tambah' || modal?.mode === 'ubah';
  const pendingForm = modal?.mode === 'ubah' ? pendingUbah : pendingTambah;
  const coverTampil =
    previewCover || (!hapusCoverEdit && bukuEdit?.cover ? bukuEdit.cover : null);

  return (
    <div className="space-y-6">
      {statePulihkan.error && (
        <div
          role="alert"
          className="rounded-xl border border-[#9E2A2B]/30 bg-[#FCEAEA] px-4 py-3 text-sm text-[#9E2A2B]"
        >
          {statePulihkan.error}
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
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <form
            method="GET"
            action="/petugas/buku"
            className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#66584E]" />
              <input
                type="text"
                name="q"
                defaultValue={filterAwal.q}
                placeholder="Cari judul atau penulis..."
                className="min-h-[44px] w-full rounded-lg border border-[#66584E]/25 bg-[#FAF9F7]/50 pr-3 pl-9 text-sm text-[#261C15] outline-none focus:border-[#5C3D2E] focus:bg-white"
              />
            </div>

            <select
              name="kategori"
              defaultValue={filterAwal.kategoriId}
              className="min-h-[44px] rounded-lg border border-[#66584E]/25 bg-[#FAF9F7]/50 px-3 text-sm text-[#261C15] outline-none focus:border-[#5C3D2E]"
            >
              <option value="">Semua Kategori</option>
              {daftarKategori.map((kat) => (
                <option key={kat.id_kategori} value={kat.id_kategori}>
                  {kat.nama_kategori}
                </option>
              ))}
            </select>

            <select
              name="status"
              defaultValue={filterAwal.statusArsip}
              className="min-h-[44px] rounded-lg border border-[#66584E]/25 bg-[#FAF9F7]/50 px-3 text-sm text-[#261C15] outline-none focus:border-[#5C3D2E]"
            >
              <option value="semua">Semua Status</option>
              <option value="aktif">Aktif di Katalog</option>
              <option value="arsip">Diarsipkan</option>
            </select>

            <button
              type="submit"
              className="min-h-[44px] rounded-xl border border-[#66584E]/25 bg-[#EFE7DA] px-4 text-sm font-medium text-[#261C15] hover:bg-[#EFE7DA]/70"
            >
              Terapkan
            </button>
          </form>

          <button
            type="button"
            onClick={() => bukaModal({ mode: 'tambah' })}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#5C3D2E] px-5 text-sm font-semibold text-white transition hover:bg-[#3E271D]"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Buku</span>
          </button>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#66584E]/15 bg-white">
        <div className="border-b border-[#66584E]/10 px-6 py-4">
          <h2 className="text-base font-semibold text-[#261C15]">
            Koleksi Buku ({daftarBuku.length})
          </h2>
        </div>

        {daftarBuku.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#66584E]">
            Tidak ada buku yang sesuai filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#EFE7DA]/60 text-xs font-semibold uppercase tracking-wide text-[#66584E]">
                <tr>
                  <th className="px-6 py-3">Buku</th>
                  <th className="px-6 py-3">Kategori</th>
                  <th className="px-6 py-3">Stok</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#66584E]/10">
                {daftarBuku.map((buku) => {
                  const sedangDipakai = buku.sedang_dipakai ?? 0;
                  const totalRiwayat = buku.total_riwayat ?? 0;
                  const diarsipkan = buku.diarsipkan === 1;

                  return (
                    <tr key={buku.id_buku} className="hover:bg-[#FAF9F7]/50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {buku.cover ? (
                            <img
                              src={buku.cover}
                              alt={`Sampul ${buku.judul}`}
                              className="h-14 w-10 shrink-0 rounded-lg border border-[#66584E]/15 object-cover"
                            />
                          ) : (
                            <div className="flex h-14 w-10 shrink-0 items-center justify-center rounded-lg border border-[#66584E]/15 bg-[#EFE7DA] text-[#5C3D2E]">
                              <BookOpen className="h-4 w-4" />
                            </div>
                          )}
                          <div>
                            <div className="font-semibold text-[#261C15]">{buku.judul}</div>
                            <div className="text-xs text-[#66584E]">
                              {buku.penulis}
                              {buku.tahun_terbit ? ` · ${buku.tahun_terbit}` : ''}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs text-[#66584E]">
                        {buku.nama_kategori || '-'}
                      </td>
                      <td className="px-6 py-4 font-mono tabular-nums text-xs text-[#261C15]">
                        <div>
                          {buku.stok_tersedia} / {buku.jumlah_eksemplar} tersedia
                        </div>
                        {sedangDipakai > 0 && (
                          <div className="text-[#945610]">
                            {sedangDipakai} sedang dipinjam/diajukan
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {diarsipkan ? (
                          <span className="inline-flex rounded-lg bg-[#EFE7DA] px-2.5 py-1 text-[11px] font-semibold text-[#66584E]">
                            Diarsipkan
                          </span>
                        ) : (
                          <span className="inline-flex rounded-lg bg-[#E6F3EC] px-2.5 py-1 text-[11px] font-semibold text-[#2D5A43]">
                            Aktif
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => bukaModal({ mode: 'ubah', buku })}
                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#66584E]/25 px-3 text-xs font-medium text-[#261C15] hover:bg-[#EFE7DA]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>Ubah</span>
                          </button>

                          {diarsipkan ? (
                            <form action={formPulihkan}>
                              <input type="hidden" name="id_buku" value={buku.id_buku} />
                              <button
                                type="submit"
                                disabled={pendingPulihkan}
                                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#2D5A43]/30 px-3 text-xs font-medium text-[#2D5A43] hover:bg-[#E6F3EC] disabled:opacity-60"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                                <span>{pendingPulihkan ? 'Memulihkan...' : 'Pulihkan'}</span>
                              </button>
                            </form>
                          ) : (
                            <button
                              type="button"
                              onClick={() => bukaModal({ mode: 'hapus', buku })}
                              disabled={sedangDipakai > 0}
                              title={
                                sedangDipakai > 0
                                  ? 'Buku masih dalam transaksi aktif'
                                  : totalRiwayat > 0
                                    ? 'Arsipkan buku'
                                    : 'Hapus buku'
                              }
                              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#9E2A2B]/25 px-3 text-xs font-medium text-[#9E2A2B] hover:bg-[#FCEAEA] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              {totalRiwayat > 0 ? (
                                <Archive className="h-3.5 w-3.5" />
                              ) : (
                                <Trash2 className="h-3.5 w-3.5" />
                              )}
                              <span>{totalRiwayat > 0 ? 'Arsipkan' : 'Hapus'}</span>
                            </button>
                          )}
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

      {sedangFormModal && (
        <Modal
          title={bukuEdit ? 'Ubah Data Buku' : 'Tambah Buku Baru'}
          error={errorModal}
          maxWidth="max-w-xl"
          onClose={tutupModal}
        >
          <form
            key={bukuEdit ? `edit-${bukuEdit.id_buku}` : 'tambah'}
            action={bukuEdit ? formUbah : formTambah}
            className="space-y-4"
          >
            {bukuEdit && <input type="hidden" name="id_buku" value={bukuEdit.id_buku} />}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-[#66584E]">
                  Judul Buku *
                </label>
                <input
                  type="text"
                  name="judul"
                  required
                  maxLength={150}
                  defaultValue={bukuEdit?.judul ?? ''}
                  className="min-h-[44px] w-full rounded-lg border border-[#66584E]/25 px-3 text-sm text-[#261C15] outline-none focus:border-[#5C3D2E]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#66584E]">
                  Penulis *
                </label>
                <input
                  type="text"
                  name="penulis"
                  required
                  maxLength={100}
                  defaultValue={bukuEdit?.penulis ?? ''}
                  className="min-h-[44px] w-full rounded-lg border border-[#66584E]/25 px-3 text-sm text-[#261C15] outline-none focus:border-[#5C3D2E]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#66584E]">
                  Kategori *
                </label>
                <select
                  name="id_kategori"
                  required
                  defaultValue={bukuEdit?.id_kategori ?? ''}
                  className="min-h-[44px] w-full rounded-lg border border-[#66584E]/25 px-3 text-sm text-[#261C15] outline-none focus:border-[#5C3D2E]"
                >
                  {!bukuEdit && <option value="">Pilih kategori</option>}
                  {daftarKategori.map((kat) => (
                    <option key={kat.id_kategori} value={kat.id_kategori}>
                      {kat.nama_kategori}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#66584E]">
                  Penerbit
                </label>
                <input
                  type="text"
                  name="penerbit"
                  maxLength={100}
                  defaultValue={bukuEdit?.penerbit ?? ''}
                  className="min-h-[44px] w-full rounded-lg border border-[#66584E]/25 px-3 text-sm text-[#261C15] outline-none focus:border-[#5C3D2E]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#66584E]">
                    Tahun Terbit
                  </label>
                  <input
                    type="number"
                    name="tahun_terbit"
                    min={1901}
                    max={BATAS_TAHUN_TERBIT}
                    defaultValue={bukuEdit?.tahun_terbit ?? ''}
                    className="min-h-[44px] w-full rounded-lg border border-[#66584E]/25 px-3 font-mono text-sm text-[#261C15] outline-none focus:border-[#5C3D2E]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#66584E]">
                    Jumlah Eksemplar *
                  </label>
                  <input
                    type="number"
                    name="jumlah_eksemplar"
                    required
                    min={Math.max(1, bukuEdit?.sedang_dipakai ?? 0)}
                    defaultValue={bukuEdit?.jumlah_eksemplar ?? 1}
                    className="min-h-[44px] w-full rounded-lg border border-[#66584E]/25 px-3 font-mono text-sm text-[#261C15] outline-none focus:border-[#5C3D2E]"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-[#66584E]">
                  Sinopsis
                </label>
                <textarea
                  name="sinopsis"
                  rows={3}
                  defaultValue={bukuEdit?.sinopsis ?? ''}
                  className="w-full rounded-lg border border-[#66584E]/25 p-3 text-sm text-[#261C15] outline-none focus:border-[#5C3D2E]"
                />
              </div>

              <div className="sm:col-span-2 space-y-2">
                <label className="block text-xs font-medium text-[#66584E]">
                  Sampul Buku (JPG, PNG, WEBP, maks. 2 MB)
                </label>
                <div className="flex items-center gap-4">
                  {coverTampil && (
                    <img
                      src={coverTampil}
                      alt="Pratinjau sampul"
                      className="h-16 w-12 rounded-lg border border-[#66584E]/20 object-cover"
                    />
                  )}
                  <input
                    type="file"
                    name="cover"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="block w-full text-xs text-[#66584E] file:mr-3 file:min-h-[44px] file:rounded-xl file:border-0 file:bg-[#EFE7DA] file:px-4 file:text-xs file:font-semibold file:text-[#261C15]"
                  />
                </div>
                {bukuEdit?.cover && !previewCover && (
                  <label className="inline-flex items-center gap-2 text-xs text-[#9E2A2B]">
                    <input
                      type="checkbox"
                      name="hapus_cover"
                      value="1"
                      checked={hapusCoverEdit}
                      onChange={(e) => setHapusCoverEdit(e.target.checked)}
                    />
                    <span>Hapus sampul saat ini</span>
                  </label>
                )}
              </div>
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
                disabled={pendingForm}
                className="min-h-[44px] rounded-xl bg-[#5C3D2E] px-5 text-sm font-semibold text-white hover:bg-[#3E271D] disabled:opacity-60"
              >
                {pendingForm
                  ? 'Menyimpan...'
                  : bukuEdit
                    ? 'Simpan Perubahan'
                    : 'Simpan Buku'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modal?.mode === 'hapus' && (
        <ConfirmModal
          title={
            (modal.buku.total_riwayat ?? 0) > 0
              ? 'Konfirmasi Arsipkan Buku'
              : 'Konfirmasi Hapus Buku'
          }
          description={
            (modal.buku.total_riwayat ?? 0) > 0 ? (
              <>
                Buku <span className="font-semibold text-[#261C15]">{modal.buku.judul}</span>{' '}
                memiliki riwayat peminjaman sehingga akan diarsipkan (disembunyikan dari katalog
                publik, riwayat tetap terjaga).
              </>
            ) : (
              <>
                Buku <span className="font-semibold text-[#261C15]">{modal.buku.judul}</span> belum
                memiliki riwayat transaksi dan akan dihapus permanen.
              </>
            )
          }
          error={errorModal}
          hiddenName="id_buku"
          hiddenValue={modal.buku.id_buku}
          confirmLabel={
            (modal.buku.total_riwayat ?? 0) > 0 ? 'Ya, Arsipkan' : 'Ya, Hapus'
          }
          pending={pendingHapus}
          action={formHapus}
          onClose={tutupModal}
        />
      )}
    </div>
  );
}
