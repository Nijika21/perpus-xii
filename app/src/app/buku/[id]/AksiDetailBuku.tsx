'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { Bookmark, BookmarkPlus, Check, Send } from 'lucide-react';
import { tambahKeranjangAction } from '@/actions/transaksi';
import type { ActionState } from '@/actions/auth';

const INITIAL_STATE: ActionState = {};

// Tombol aksi tambah ke keranjang dan pinjam langsung pada halaman detail buku.
export function AksiDetailBuku({
  idBuku,
  tersedia,
  sudahDiKeranjang,
  sedangDipinjamAtauDiajukan,
}: {
  idBuku: number;
  tersedia: boolean;
  sudahDiKeranjang: boolean;
  sedangDipinjamAtauDiajukan: boolean;
}) {
  const [state, formAction, pending] = useActionState(tambahKeranjangAction, INITIAL_STATE);
  const diKeranjang = sudahDiKeranjang || Boolean(state.success);

  if (sedangDipinjamAtauDiajukan) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-sampul-muda px-3 py-1.5 text-xs font-semibold text-sampul">
          <Check className="h-4 w-4" />
          <span>Buku ini sedang Anda ajukan atau pinjam</span>
        </span>
        <Link
          href="/pinjaman-saya"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-garis-input bg-white px-4 text-sm font-semibold text-tinta hover:bg-redup"
        >
          Lihat Pinjaman Saya
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {state.error && (
        <div role="alert" className="rounded-lg bg-terlambat-muda px-3 py-2 text-xs font-medium text-terlambat">
          {state.error}
        </div>
      )}
      {state.message && (
        <div role="status" className="rounded-lg bg-tersedia-muda px-3 py-2 text-xs font-medium text-tersedia">
          {state.message}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        {diKeranjang ? (
          <Link
            href="/keranjang"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-garis-input bg-white px-5 text-sm font-semibold text-tinta hover:bg-redup"
          >
            <Bookmark className="h-4 w-4 text-sampul" />
            <span>Lihat Daftar Pinjam</span>
          </Link>
        ) : (
          <form action={formAction}>
            <input type="hidden" name="id_buku" value={idBuku} />
            <button
              type="submit"
              disabled={!tersedia || pending}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-garis-input bg-white px-5 text-sm font-semibold text-tinta hover:bg-redup disabled:cursor-not-allowed disabled:border-transparent disabled:bg-redup disabled:text-tinta-3"
            >
              <BookmarkPlus className="h-4 w-4" />
              <span>{pending ? 'Menambahkan...' : 'Tambah ke Daftar'}</span>
            </button>
          </form>
        )}

        {tersedia ? (
          <Link
            href={`/ajukan?buku=${idBuku}`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-sampul px-6 text-sm font-semibold text-white hover:bg-sampul-tekan"
          >
            <Send className="h-4 w-4" />
            <span>Pinjam Sekarang</span>
          </Link>
        ) : (
          <button
            type="button"
            disabled
            className="inline-flex min-h-[44px] cursor-not-allowed items-center gap-2 rounded-xl bg-redup px-6 text-sm font-semibold text-tinta-3"
          >
            <Send className="h-4 w-4" />
            <span>Stok Habis</span>
          </button>
        )}
      </div>
    </div>
  );
}
