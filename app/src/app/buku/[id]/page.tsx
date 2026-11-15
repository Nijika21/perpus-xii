import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { ArrowLeft, BookOpen, BookmarkPlus, Send } from 'lucide-react';
import { getSession } from '@/lib/session';
import { BukuService } from '@/services/BukuService';

type ParamsProps = Promise<{
  id: string;
}>;

async function DetailBukuKonten({ params }: { params: ParamsProps }) {
  await connection();
  const { id } = await params;
  const idBuku = Number(id);

  if (!idBuku || Number.isNaN(idBuku)) {
    notFound();
  }

  const [buku, session] = await Promise.all([
    BukuService.detailBuku(idBuku),
    getSession(),
  ]);

  if (!buku) {
    notFound();
  }

  const tersedia = buku.stok_tersedia > 0;
  const loginRedirectUrl = `/login?redirect=${encodeURIComponent(`/buku/${buku.id_buku}`)}`;

  return (
    <div className="overflow-hidden rounded-2xl border border-[#66584E]/15 bg-white">
      <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-3 md:p-8">
        <div className="md:col-span-1">
          <div className="flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-2xl border border-[#66584E]/15 bg-[#EFE7DA]">
            {buku.cover ? (
              <img
                src={buku.cover}
                alt={`Sampul ${buku.judul}`}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-3 px-6 text-center text-[#5C3D2E]/70">
                <BookOpen className="h-14 w-14" strokeWidth={1.5} />
                <span className="text-sm font-medium">{buku.judul}</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-6 md:col-span-2">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-[#EFE7DA] px-3 py-1 text-xs font-semibold text-[#5C3D2E]">
                {buku.nama_kategori || 'Umum'}
              </span>
              {tersedia ? (
                <span className="rounded-lg bg-[#E6F3EC] px-3 py-1 font-mono text-xs font-semibold tabular-nums text-[#2D5A43]">
                  Tersedia ({buku.stok_tersedia} dari {buku.jumlah_eksemplar})
                </span>
              ) : (
                <span className="rounded-lg bg-[#FCEAEA] px-3 py-1 font-mono text-xs font-semibold tabular-nums text-[#9E2A2B]">
                  Stok Habis (0 dari {buku.jumlah_eksemplar})
                </span>
              )}
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#261C15]">
                {buku.judul}
              </h1>
              <p className="mt-1 text-sm text-[#66584E]">
                Penulis: <span className="font-medium text-[#261C15]">{buku.penulis}</span>
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-4 rounded-xl bg-[#FAF9F7] p-4 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-xs text-[#66584E]">Penerbit</dt>
                <dd className="mt-0.5 font-medium text-[#261C15]">
                  {buku.penerbit || '-'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#66584E]">Tahun Terbit</dt>
                <dd className="mt-0.5 font-mono tabular-nums font-medium text-[#261C15]">
                  {buku.tahun_terbit || '-'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#66584E]">Total Eksemplar</dt>
                <dd className="mt-0.5 font-mono tabular-nums font-medium text-[#261C15]">
                  {buku.jumlah_eksemplar} buku
                </dd>
              </div>
            </dl>

            <div>
              <h2 className="text-sm font-semibold text-[#261C15]">Sinopsis</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#66584E]">
                {buku.sinopsis || 'Sinopsis buku belum tersedia.'}
              </p>
            </div>
          </div>

          <div className="border-t border-[#66584E]/15 pt-6">
            {!session ? (
              tersedia ? (
                <div className="flex flex-wrap gap-3">
                  <Link
                    href={loginRedirectUrl}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#5C3D2E] px-5 text-sm font-semibold text-[#5C3D2E] hover:bg-[#EFE7DA]"
                  >
                    <BookmarkPlus className="h-4 w-4" />
                    <span>+ Daftar Pinjam</span>
                  </Link>
                  <Link
                    href={loginRedirectUrl}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#5C3D2E] px-6 text-sm font-semibold text-white hover:bg-[#3E271D]"
                  >
                    <Send className="h-4 w-4" />
                    <span>Pinjam Sekarang</span>
                  </Link>
                </div>
              ) : (
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled
                    className="inline-flex min-h-[44px] cursor-not-allowed items-center gap-2 rounded-xl border border-[#66584E]/20 px-5 text-sm font-semibold text-[#66584E]/50"
                  >
                    <BookmarkPlus className="h-4 w-4" />
                    <span>+ Daftar Pinjam</span>
                  </button>
                  <button
                    type="button"
                    disabled
                    className="inline-flex min-h-[44px] cursor-not-allowed items-center gap-2 rounded-xl bg-[#66584E]/20 px-6 text-sm font-semibold text-[#66584E]"
                  >
                    <Send className="h-4 w-4" />
                    <span>Stok Habis</span>
                  </button>
                </div>
              )
            ) : session.role === 'member' ? (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={!tersedia}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#5C3D2E] px-5 text-sm font-semibold text-[#5C3D2E] hover:bg-[#EFE7DA] disabled:cursor-not-allowed disabled:border-[#66584E]/20 disabled:text-[#66584E]/50"
                  >
                    <BookmarkPlus className="h-4 w-4" />
                    <span>+ Daftar Pinjam</span>
                  </button>
                  <button
                    type="button"
                    disabled={!tersedia}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#5C3D2E] px-6 text-sm font-semibold text-white hover:bg-[#3E271D] disabled:cursor-not-allowed disabled:bg-[#66584E]/20 disabled:text-[#66584E]"
                  >
                    <Send className="h-4 w-4" />
                    <span>{tersedia ? 'Pinjam Sekarang' : 'Stok Habis'}</span>
                  </button>
                </div>
                <p className="text-xs text-[#66584E]">
                  Fitur pengajuan dan keranjang peminjaman diaktifkan pada tahap
                  transaksi berikutnya.
                </p>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#66584E]">
                  Anda sedang masuk sebagai pengelola perpustakaan.
                </span>
                <Link
                  href="/petugas/buku"
                  className="inline-flex min-h-[44px] items-center rounded-xl border border-[#5C3D2E] px-5 text-sm font-semibold text-[#5C3D2E] hover:bg-[#EFE7DA]"
                >
                  Kelola Buku Ini
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DetailBukuPage({ params }: { params: ParamsProps }) {
  return (
    <div className="min-h-screen bg-[#FAF9F7] text-[#261C15]">
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#66584E]/20 bg-white px-4 text-sm font-medium text-[#261C15] hover:bg-[#EFE7DA]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Katalog</span>
        </Link>

        <Suspense
          fallback={
            <div className="rounded-2xl border border-[#66584E]/15 bg-white p-8 text-sm text-[#66584E]">
              Memuat detail buku...
            </div>
          }
        >
          <DetailBukuKonten params={params} />
        </Suspense>
      </div>
    </div>
  );
}

