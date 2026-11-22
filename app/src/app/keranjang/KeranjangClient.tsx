'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { AlertTriangle, ArrowRight, BookOpen, Trash2 } from 'lucide-react';
import { hapusKeranjangAction } from '@/actions/transaksi';
import type { ActionState } from '@/actions/auth';
import { formatRupiah } from '@/lib/tanggal';
import type { InfoKuotaMember, KeranjangItem } from '@/types/database';
import { BadgeStatus } from '@/components/ui/BadgeStatus';

// Tombol untuk menghapus satu buku dari daftar keranjang pinjam.
function TombolHapusItem({ idBuku, judul }: { idBuku: number; judul: string }) {
  const [, formAction, pending] = useActionState<ActionState, FormData>(hapusKeranjangAction, {});
  return (
    <form action={formAction}>
      <input type="hidden" name="id_buku" value={idBuku} />
      <button
        type="submit"
        disabled={pending}
        aria-label={`Hapus ${judul} dari Daftar Pinjam`}
        className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-garis bg-white text-terlambat hover:bg-terlambat-muda disabled:opacity-50"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </form>
  );
}

// Menampilkan daftar buku di keranjang pinjam beserta tombol lanjut ke pengajuan.
export function KeranjangClient({
  items,
  kuota,
}: {
  items: KeranjangItem[];
  kuota: InfoKuotaMember;
}) {
  const adaHabis = items.some((i) => i.stok_tersedia <= 0);
  const adaDenda = kuota.jumlah_denda_belum_lunas > 0;
  const melebihiKuota = items.length > kuota.sisa_kuota;
  const bisaAjukan = items.length > 0 && !adaHabis && !adaDenda && !melebihiKuota;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-garis bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <div>
            <span className="text-xs text-tinta-2">Sisa kuota</span>
            <div className="font-mono text-base font-bold tabular-nums text-tinta">
              {kuota.sisa_kuota} / {kuota.kuota_maks} buku
            </div>
          </div>
          <div className="h-8 w-px bg-garis" />
          <div>
            <span className="text-xs text-tinta-2">Skor kredit</span>
            <div className="font-mono text-base font-bold tabular-nums text-tinta">
              {kuota.skor}
            </div>
          </div>
        </div>
        <span className="text-xs text-tinta-2">
          Isi Daftar Pinjam belum mengurangi stok buku.
        </span>
      </div>

      {adaDenda && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-terlambat/30 bg-terlambat-muda p-4 text-sm text-terlambat"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            Anda memiliki denda belum lunas sebesar{' '}
            <strong className="font-mono tabular-nums">
              {formatRupiah(kuota.total_denda_belum_lunas)}
            </strong>
            . Selesaikan pembayaran di meja layanan sebelum mengajukan pinjaman baru.
          </div>
        </div>
      )}

      {melebihiKuota && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-tenggat/30 bg-tenggat-muda p-4 text-sm text-tenggat"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            Jumlah buku di Daftar Pinjam ({items.length}) melebihi sisa kuota Anda ({kuota.sisa_kuota}).
            Hapus sebagian buku agar dapat melanjutkan pengajuan.
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-garis bg-white p-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sampul-muda text-sampul">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-tinta">Daftar Pinjam masih kosong</h2>
            <p className="mt-1 text-sm text-tinta-2">
              Tambahkan buku dari katalog untuk mengajukan peminjaman sekaligus.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-sampul px-5 text-sm font-semibold text-white hover:bg-sampul-tekan"
          >
            Jelajahi Katalog
          </Link>
        </div>
      ) : (
        <>
          <ul className="space-y-3">
            {items.map((item) => {
              const tersedia = item.stok_tersedia > 0;
              return (
                <li
                  key={item.id_buku}
                  className="flex items-center gap-4 rounded-2xl border border-garis bg-white p-4"
                >
                  <Link
                    href={`/buku/${item.id_buku}`}
                    className="flex h-20 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-garis bg-katalog"
                  >
                    {item.cover ? (
                      <img
                        src={item.cover}
                        alt={`Sampul ${item.judul}`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <BookOpen className="h-6 w-6 text-sampul/70" />
                    )}
                  </Link>

                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/buku/${item.id_buku}`}
                      className="line-clamp-1 text-sm font-semibold text-tinta hover:text-sampul"
                    >
                      {item.judul}
                    </Link>
                    <p className="mt-0.5 line-clamp-1 text-xs text-tinta-2">{item.penulis}</p>
                    <div className="mt-2">
                      {tersedia ? (
                        <BadgeStatus varian="tersedia" mono>
                          Tersedia ({item.stok_tersedia})
                        </BadgeStatus>
                      ) : (
                        <BadgeStatus varian="terlambat">Stok Habis</BadgeStatus>
                      )}
                    </div>
                  </div>

                  <TombolHapusItem idBuku={item.id_buku} judul={item.judul} />
                </li>
              );
            })}
          </ul>

          <div className="flex flex-col items-stretch justify-between gap-3 rounded-2xl border border-garis bg-white p-4 sm:flex-row sm:items-center sm:p-5">
            <div className="text-sm text-tinta-2">
              Total dipilih:{' '}
              <strong className="font-mono tabular-nums text-tinta">{items.length} buku</strong>
            </div>
            {bisaAjukan ? (
              <Link
                href="/ajukan"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-sampul px-6 text-sm font-semibold text-white hover:bg-sampul-tekan"
              >
                <span>Lanjut Pilih Tanggal Ambil</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <button
                type="button"
                disabled
                className="inline-flex min-h-[44px] cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-redup px-6 text-sm font-semibold text-tinta-3"
              >
                <span>Belum Dapat Diajukan</span>
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
