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
    <div className="overflow-hidden rounded-2xl border border-tinta-2/15 bg-white">
      <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-3 md:p-8">
        <div className="md:col-span-1">
          <div className="flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-2xl border border-tinta-2/15 bg-katalog">
            {buku.cover ? (
              <img
                src={buku.cover}
                alt={`Sampul ${buku.judul}`}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center gap-3 px-6 text-center text-sampul/70">
                <BookOpen className="h-14 w-14" strokeWidth={1.5} />
                <span className="text-sm font-medium">{buku.judul}</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-6 md:col-span-2">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-katalog px-3 py-1 text-xs font-semibold text-sampul">
                {buku.nama_kategori || 'Umum'}
              </span>
              {tersedia ? (
                <span className="rounded-lg bg-tersedia-muda px-3 py-1 font-mono text-xs font-semibold tabular-nums text-tersedia">
                  Tersedia ({buku.stok_tersedia} dari {buku.jumlah_eksemplar})
                </span>
              ) : (
                <span className="rounded-lg bg-terlambat-muda px-3 py-1 font-mono text-xs font-semibold tabular-nums text-terlambat">
                  Stok Habis (0 dari {buku.jumlah_eksemplar})
                </span>
              )}
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-tinta">
                {buku.judul}
              </h1>
              <p className="mt-1 text-sm text-tinta-2">
                Penulis: <span className="font-medium text-tinta">{buku.penulis}</span>
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-4 rounded-xl bg-latar p-4 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-xs text-tinta-2">Penerbit</dt>
                <dd className="mt-0.5 font-medium text-tinta">
                  {buku.penerbit || '-'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-tinta-2">Tahun Terbit</dt>
                <dd className="mt-0.5 font-mono tabular-nums font-medium text-tinta">
                  {buku.tahun_terbit || '-'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-tinta-2">Total Eksemplar</dt>
                <dd className="mt-0.5 font-mono tabular-nums font-medium text-tinta">
                  {buku.jumlah_eksemplar} buku
                </dd>
              </div>
            </dl>

            <div>
              <h2 className="text-sm font-semibold text-tinta">Sinopsis</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-tinta-2">
                {buku.sinopsis || 'Sinopsis buku belum tersedia.'}
              </p>
            </div>
          </div>

          <div className="border-t border-tinta-2/15 pt-6">
            {!session ? (
              tersedia ? (
                <div className="flex flex-wrap gap-3">
                  <Link
                    href={loginRedirectUrl}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-sampul px-5 text-sm font-semibold text-sampul hover:bg-katalog"
                  >
                    <BookmarkPlus className="h-4 w-4" />
                    <span>+ Daftar Pinjam</span>
                  </Link>
                  <Link
                    href={loginRedirectUrl}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-sampul px-6 text-sm font-semibold text-white hover:bg-sampul-tekan"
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
                    className="inline-flex min-h-[44px] cursor-not-allowed items-center gap-2 rounded-xl border border-tinta-2/20 px-5 text-sm font-semibold text-tinta-2/50"
                  >
                    <BookmarkPlus className="h-4 w-4" />
                    <span>+ Daftar Pinjam</span>
                  </button>
                  <button
                    type="button"
                    disabled
                    className="inline-flex min-h-[44px] cursor-not-allowed items-center gap-2 rounded-xl bg-tinta-2/20 px-6 text-sm font-semibold text-tinta-2"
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
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-sampul px-5 text-sm font-semibold text-sampul hover:bg-katalog disabled:cursor-not-allowed disabled:border-tinta-2/20 disabled:text-tinta-2/50"
                  >
                    <BookmarkPlus className="h-4 w-4" />
                    <span>+ Daftar Pinjam</span>
                  </button>
                  <button
                    type="button"
                    disabled={!tersedia}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-sampul px-6 text-sm font-semibold text-white hover:bg-sampul-tekan disabled:cursor-not-allowed disabled:bg-tinta-2/20 disabled:text-tinta-2"
                  >
                    <Send className="h-4 w-4" />
                    <span>{tersedia ? 'Pinjam Sekarang' : 'Stok Habis'}</span>
                  </button>
                </div>
                <p className="text-xs text-tinta-2">
                  Fitur pengajuan dan keranjang peminjaman diaktifkan pada tahap
                  transaksi berikutnya.
                </p>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-tinta-2">
                  Anda sedang masuk sebagai pengelola perpustakaan.
                </span>
                <Link
                  href="/petugas/buku"
                  className="inline-flex min-h-[44px] items-center rounded-xl border border-sampul px-5 text-sm font-semibold text-sampul hover:bg-katalog"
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
    <div className="min-h-screen bg-latar text-tinta">
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-tinta-2/20 bg-white px-4 text-sm font-medium text-tinta hover:bg-katalog"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Katalog</span>
        </Link>

        <Suspense
          fallback={
            <div className="rounded-2xl border border-tinta-2/15 bg-white p-8 text-sm text-tinta-2">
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

