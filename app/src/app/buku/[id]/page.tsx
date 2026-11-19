import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, BookOpen, BookmarkPlus, Send } from 'lucide-react';
import { getSession } from '@/lib/session';
import { BukuService } from '@/services/BukuService';
import { PengajuanService } from '@/services/PengajuanService';
import { BadgeStatus } from '@/components/ui/BadgeStatus';
import { MemberBottomNav, MemberHeader } from '@/components/member/MemberNav';
import { AksiDetailBuku } from './AksiDetailBuku';

type ParamsProps = Promise<{
  id: string;
}>;

export default async function DetailBukuPage({ params }: { params: ParamsProps }) {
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

  let jumlahKeranjang = 0;
  let statusBuku = { diKeranjang: false, sedangAktif: false };

  if (session?.role === 'member') {
    const [kuota, status] = await Promise.all([
      PengajuanService.infoKuotaMember(session.id_pengguna),
      PengajuanService.statusBukuUntukMember(session.id_pengguna, buku.id_buku),
    ]);
    jumlahKeranjang = kuota.jumlah_keranjang;
    statusBuku = status;
  }

  const tersedia = buku.stok_tersedia > 0;
  const loginRedirectUrl = `/login?redirect=${encodeURIComponent(`/buku/${buku.id_buku}`)}`;

  return (
    <div className="min-h-screen bg-latar text-tinta">
      <MemberHeader session={session} jumlahKeranjang={jumlahKeranjang} aktif="katalog" />

      <main className="mx-auto max-w-4xl space-y-6 px-4 py-6 pb-24 sm:px-6 sm:py-8 sm:pb-12">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-garis bg-white px-4 text-sm font-medium text-tinta hover:bg-redup"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Katalog</span>
        </Link>

        <div className="overflow-hidden rounded-2xl border border-garis bg-white">
          <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-3 md:p-8">
            <div className="md:col-span-1">
              <div className="flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-2xl border border-garis bg-katalog">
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
                  <BadgeStatus varian="proses">{buku.nama_kategori || 'Umum'}</BadgeStatus>
                  {tersedia ? (
                    <BadgeStatus varian="tersedia" mono>
                      Tersedia ({buku.stok_tersedia} dari {buku.jumlah_eksemplar})
                    </BadgeStatus>
                  ) : (
                    <BadgeStatus varian="terlambat" mono>
                      Stok Habis (0 dari {buku.jumlah_eksemplar})
                    </BadgeStatus>
                  )}
                </div>

                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-tinta">{buku.judul}</h1>
                  <p className="mt-1 text-sm text-tinta-2">
                    Penulis: <span className="font-medium text-tinta">{buku.penulis}</span>
                  </p>
                </div>

                <dl className="grid grid-cols-2 gap-4 rounded-xl bg-latar p-4 text-sm sm:grid-cols-3">
                  <div>
                    <dt className="text-xs text-tinta-2">Penerbit</dt>
                    <dd className="mt-0.5 font-medium text-tinta">{buku.penerbit || '-'}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-tinta-2">Tahun Terbit</dt>
                    <dd className="mt-0.5 font-mono font-medium tabular-nums text-tinta">
                      {buku.tahun_terbit || '-'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-tinta-2">Total Eksemplar</dt>
                    <dd className="mt-0.5 font-mono font-medium tabular-nums text-tinta">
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

              <div className="border-t border-garis pt-6">
                {!session ? (
                  tersedia ? (
                    <div className="flex flex-wrap gap-3">
                      <Link
                        href={loginRedirectUrl}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-garis-input bg-white px-5 text-sm font-semibold text-tinta hover:bg-redup"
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
                        className="inline-flex min-h-[44px] cursor-not-allowed items-center gap-2 rounded-xl bg-redup px-5 text-sm font-semibold text-tinta-3"
                      >
                        <BookmarkPlus className="h-4 w-4" />
                        <span>+ Daftar Pinjam</span>
                      </button>
                      <button
                        type="button"
                        disabled
                        className="inline-flex min-h-[44px] cursor-not-allowed items-center gap-2 rounded-xl bg-redup px-6 text-sm font-semibold text-tinta-3"
                      >
                        <Send className="h-4 w-4" />
                        <span>Stok Habis</span>
                      </button>
                    </div>
                  )
                ) : session.role === 'member' ? (
                  <AksiDetailBuku
                    idBuku={buku.id_buku}
                    tersedia={tersedia}
                    sudahDiKeranjang={statusBuku.diKeranjang}
                    sedangDipinjamAtauDiajukan={statusBuku.sedangAktif}
                  />
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-tinta-2">
                      Anda sedang masuk sebagai pengelola perpustakaan.
                    </span>
                    <Link
                      href="/petugas/buku"
                      className="inline-flex min-h-[44px] items-center rounded-xl border border-garis-input bg-white px-5 text-sm font-semibold text-tinta hover:bg-redup"
                    >
                      Kelola Buku Ini
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {session?.role === 'member' && (
        <MemberBottomNav aktif="katalog" jumlahKeranjang={jumlahKeranjang} />
      )}
    </div>
  );
}
