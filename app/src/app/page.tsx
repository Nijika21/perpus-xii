import Link from 'next/link';
import { BookOpen } from 'lucide-react';
import { FilterKatalog } from './FilterKatalog';
import { getSession } from '@/lib/session';
import { BukuService } from '@/services/BukuService';
import { PengajuanService } from '@/services/PengajuanService';
import { BadgeStatus } from '@/components/ui/BadgeStatus';
import { MemberBottomNav, MemberHeader } from '@/components/member/MemberNav';
import type { Buku } from '@/types/database';

type SearchParamsProps = Promise<{
  q?: string;
  kategori?: string;
}>;

// Menampilkan satu kartu ringkasan buku pada grid katalog publik.
function KartuBuku({ buku }: { buku: Buku }) {
  const tersedia = buku.stok_tersedia > 0;
  return (
    <Link
      href={`/buku/${buku.id_buku}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-garis bg-white transition hover:border-sampul/40"
    >
      <div className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden bg-katalog">
        {buku.cover ? (
          <img
            src={buku.cover}
            alt={`Sampul ${buku.judul}`}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 px-4 text-center text-sampul/70">
            <BookOpen className="h-10 w-10" strokeWidth={1.5} />
            <span className="line-clamp-2 text-xs font-medium">{buku.judul}</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div>
          <div className="text-[11px] font-semibold tracking-wide text-tinta-2">
            {buku.nama_kategori || 'Umum'}
          </div>
          <h3 className="mt-1 line-clamp-2 text-sm font-semibold text-tinta group-hover:text-sampul">
            {buku.judul}
          </h3>
          <p className="mt-1 line-clamp-1 text-xs text-tinta-2">{buku.penulis}</p>
        </div>

        <div>
          {tersedia ? (
            <BadgeStatus varian="tersedia" mono>
              Tersedia ({buku.stok_tersedia})
            </BadgeStatus>
          ) : (
            <BadgeStatus varian="terlambat">Stok Habis</BadgeStatus>
          )}
        </div>
      </div>
    </Link>
  );
}

// Halaman utama katalog publik yang menampilkan pencarian, buku populer, dan buku terbaru.
export default async function Home({ searchParams }: { searchParams: SearchParamsProps }) {
  const [params, session, daftarKategori] = await Promise.all([
    searchParams,
    getSession(),
    BukuService.daftarKategori(),
  ]);

  const q = params.q?.trim() ?? '';
  const kategoriStr = params.kategori?.trim() ?? '';
  const kategoriNum = Number(kategoriStr);
  const kategoriId =
    kategoriStr && !Number.isNaN(kategoriNum) ? kategoriNum : undefined;
  const sedangFilter = Boolean(q || kategoriId);

  const [jumlahKeranjang, hasilCari, bukuPopuler, bukuTerbaru] = await Promise.all([
    session?.role === 'member'
      ? PengajuanService.infoKuotaMember(session.id_pengguna).then((k) => k.jumlah_keranjang)
      : Promise.resolve(0),
    sedangFilter
      ? BukuService.cariKatalog({ q, kategoriId, urut: 'terbaru' })
      : Promise.resolve([] as Buku[]),
    sedangFilter
      ? Promise.resolve([] as Buku[])
      : BukuService.cariKatalog({ urut: 'populer', limit: 4 }),
    sedangFilter
      ? Promise.resolve([] as Buku[])
      : BukuService.cariKatalog({ urut: 'terbaru', limit: 12 }),
  ]);

  return (
    <div className="min-h-screen bg-latar text-tinta">
      <MemberHeader session={session} jumlahKeranjang={jumlahKeranjang} aktif="katalog" />

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-6 pb-24 sm:px-6 sm:py-8 sm:pb-12">
        <FilterKatalog
          initialQ={q}
          initialKategori={kategoriStr}
          daftarKategori={daftarKategori}
        />

        {sedangFilter ? (
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-tinta">
              Hasil Pencarian ({hasilCari.length})
            </h2>

            {hasilCari.length === 0 ? (
              <div className="rounded-2xl border border-garis bg-white p-8 text-center text-sm text-tinta-2">
                Tidak ditemukan buku yang sesuai dengan kata kunci atau kategori tersebut.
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
              <h2 className="text-lg font-semibold text-tinta">Buku Populer</h2>
              {bukuPopuler.length === 0 ? (
                <div className="rounded-2xl border border-garis bg-white p-8 text-center text-sm text-tinta-2">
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
              <h2 className="text-lg font-semibold text-tinta">Koleksi Terbaru</h2>
              {bukuTerbaru.length === 0 ? (
                <div className="rounded-2xl border border-garis bg-white p-8 text-center text-sm text-tinta-2">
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
      </main>

      {session?.role === 'member' && (
        <MemberBottomNav aktif="katalog" jumlahKeranjang={jumlahKeranjang} />
      )}
    </div>
  );
}
