import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import {
  BookOpen,
  Clock,
  LayoutDashboard,
  LogIn,
  LogOut,
  Search,
  UserCog,
  UserPlus,
} from 'lucide-react';
import { logoutAction } from '@/actions/auth';
import { getSession } from '@/lib/session';
import { BukuService } from '@/services/BukuService';
import type { Buku } from '@/types/database';

type SearchParamsProps = Promise<{
  q?: string;
  kategori?: string;
}>;

function KartuBuku({ buku }: { buku: Buku }) {
  const tersedia = buku.stok_tersedia > 0;
  return (
    <Link
      href={`/buku/${buku.id_buku}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#66584E]/15 bg-white transition hover:border-[#5C3D2E]/40"
    >
      <div className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden bg-[#EFE7DA]">
        {buku.cover ? (
          <img
            src={buku.cover}
            alt={`Sampul ${buku.judul}`}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 px-4 text-center text-[#5C3D2E]/70">
            <BookOpen className="h-10 w-10" strokeWidth={1.5} />
            <span className="line-clamp-2 text-xs font-medium">
              {buku.judul}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div>
          <div className="text-[11px] font-semibold tracking-wide text-[#66584E]">
            {buku.nama_kategori || 'Umum'}
          </div>
          <h3 className="mt-1 line-clamp-2 text-sm font-semibold text-[#261C15] group-hover:text-[#5C3D2E]">
            {buku.judul}
          </h3>
          <p className="mt-1 line-clamp-1 text-xs text-[#66584E]">
            {buku.penulis}
          </p>
        </div>

        <div>
          {tersedia ? (
            <span className="inline-flex rounded-lg bg-[#E6F3EC] px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums text-[#2D5A43]">
              Tersedia ({buku.stok_tersedia})
            </span>
          ) : (
            <span className="inline-flex rounded-lg bg-[#FCEAEA] px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums text-[#9E2A2B]">
              Stok Habis
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

async function NavigasiHeader() {
  const session = await getSession();

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link
        href="/aturan"
        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#66584E]/20 px-4 text-sm font-medium text-[#261C15] hover:bg-[#EFE7DA]"
      >
        <Clock className="h-4 w-4 text-[#5C3D2E]" />
        <span>Aturan & Jam Buka</span>
      </Link>

      {!session ? (
        <>
          <Link
            href="/login"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#5C3D2E] px-4 text-sm font-semibold text-white hover:bg-[#3E271D]"
          >
            <LogIn className="h-4 w-4" />
            <span>Masuk</span>
          </Link>
          <Link
            href="/daftar"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#5C3D2E] px-4 text-sm font-semibold text-[#5C3D2E] hover:bg-[#EFE7DA]"
          >
            <UserPlus className="h-4 w-4" />
            <span>Daftar Anggota</span>
          </Link>
        </>
      ) : (
        <>
          {session.role === 'petugas' && (
            <Link
              href="/petugas/dashboard"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#5C3D2E] px-4 text-sm font-semibold text-white hover:bg-[#3E271D]"
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>Panel Petugas</span>
            </Link>
          )}
          <Link
            href="/profil"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#5C3D2E]/30 px-4 text-sm font-semibold text-[#261C15] hover:bg-[#EFE7DA]"
          >
            <UserCog className="h-4 w-4 text-[#5C3D2E]" />
            <span>{session.username}</span>
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-[#FCEAEA] px-4 text-sm font-semibold text-[#9E2A2B] hover:bg-[#FCEAEA]/80"
            >
              <LogOut className="h-4 w-4" />
              <span>Keluar</span>
            </button>
          </form>
        </>
      )}
    </div>
  );
}

async function KatalogKonten({
  searchParams,
}: {
  searchParams: SearchParamsProps;
}) {
  await connection();
  const params = await searchParams;
  const q = params.q?.trim() ?? '';
  const kategoriStr = params.kategori?.trim() ?? '';
  const kategoriNum = Number(kategoriStr);
  const kategoriId =
    kategoriStr && !Number.isNaN(kategoriNum) ? kategoriNum : undefined;

  const sedangFilter = Boolean(q || kategoriId);
  const daftarKategori = await BukuService.daftarKategori();

  const [hasilCari, bukuPopuler, bukuTerbaru] = sedangFilter
    ? [
        await BukuService.cariKatalog({ q, kategoriId, urut: 'terbaru' }),
        [] as Buku[],
        [] as Buku[],
      ]
    : await Promise.all([
        Promise.resolve([] as Buku[]),
        BukuService.cariKatalog({ urut: 'populer', limit: 4 }),
        BukuService.cariKatalog({ urut: 'terbaru', limit: 12 }),
      ]);

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-[#66584E]/15 bg-white p-6">
        <form
          method="GET"
          action="/"
          className="flex flex-col gap-3 md:flex-row md:items-center"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#66584E]" />
            <input
              type="text"
              name="q"
              defaultValue={q}
              placeholder="Cari judul buku atau nama penulis..."
              className="min-h-[44px] w-full rounded-lg border border-[#66584E]/25 bg-[#FAF9F7]/50 pr-3 pl-9 text-sm text-[#261C15] outline-none focus:border-[#5C3D2E] focus:bg-white"
            />
          </div>

          <select
            name="kategori"
            defaultValue={kategoriStr}
            className="min-h-[44px] rounded-lg border border-[#66584E]/25 bg-[#FAF9F7]/50 px-3 text-sm text-[#261C15] outline-none focus:border-[#5C3D2E]"
          >
            <option value="">Semua Kategori</option>
            {daftarKategori.map((kat) => (
              <option key={kat.id_kategori} value={kat.id_kategori}>
                {kat.nama_kategori}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="min-h-[44px] rounded-xl bg-[#5C3D2E] px-6 text-sm font-semibold text-white hover:bg-[#3E271D]"
          >
            Cari Buku
          </button>

          {sedangFilter && (
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#66584E]/25 px-4 text-sm font-medium text-[#261C15] hover:bg-[#EFE7DA]"
            >
              Reset
            </Link>
          )}
        </form>
      </section>

      {sedangFilter ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#261C15]">
              Hasil Pencarian ({hasilCari.length})
            </h2>
          </div>

          {hasilCari.length === 0 ? (
            <div className="rounded-2xl border border-[#66584E]/15 bg-white p-8 text-center text-sm text-[#66584E]">
              Tidak ditemukan buku yang sesuai dengan kata kunci atau kategori
              tersebut.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {hasilCari.map((buku) => (
                <KartuBuku key={buku.id_buku} buku={buku} />
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-[#261C15]">
              Buku Populer
            </h2>
            {bukuPopuler.length === 0 ? (
              <div className="rounded-2xl border border-[#66584E]/15 bg-white p-8 text-center text-sm text-[#66584E]">
                Belum ada koleksi buku tersedia.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {bukuPopuler.map((buku) => (
                  <KartuBuku key={buku.id_buku} buku={buku} />
                ))}
              </div>
            )}
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-[#261C15]">
              Koleksi Terbaru
            </h2>
            {bukuTerbaru.length === 0 ? (
              <div className="rounded-2xl border border-[#66584E]/15 bg-white p-8 text-center text-sm text-[#66584E]">
                Belum ada koleksi buku tersedia.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {bukuTerbaru.map((buku) => (
                  <KartuBuku key={buku.id_buku} buku={buku} />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default function Home({
  searchParams,
}: {
  searchParams: SearchParamsProps;
}) {
  return (
    <div className="min-h-screen bg-[#FAF9F7] text-[#261C15]">
      <header className="border-b border-[#66584E]/15 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#5C3D2E] text-white">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-[#261C15]">
                ProPusta
              </h1>
              <p className="text-xs text-[#66584E]">
                Katalog Perpustakaan Umum
              </p>
            </div>
          </Link>

          <Suspense
            fallback={
              <div className="h-11 w-48 animate-pulse rounded-xl bg-[#EFE7DA]" />
            }
          >
            <NavigasiHeader />
          </Suspense>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Suspense
          fallback={
            <div className="rounded-2xl border border-[#66584E]/15 bg-white p-8 text-sm text-[#66584E]">
              Memuat katalog buku...
            </div>
          }
        >
          <KatalogKonten searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
