'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, BookOpen, Calendar, CheckCircle2, Send } from 'lucide-react';
import { buatPengajuanAction } from '@/actions/transaksi';
import type { ActionState } from '@/actions/auth';
import { formatRupiah, formatTanggalSingkat } from '@/lib/tanggal';
import type { InfoKuotaMember } from '@/types/database';

export interface BukuCalonPinjam {
  id_buku: number;
  judul: string;
  penulis: string;
  cover: string | null;
  stok_tersedia: number;
}

const INITIAL_STATE: ActionState = {};

// Komponen interaktif untuk memilih tanggal ambil dan mengirim pengajuan pinjaman.
export function AjukanClient({
  daftarBuku,
  pilihanHariBuka,
  kuota,
  idBukuLangsung,
}: {
  daftarBuku: BukuCalonPinjam[];
  pilihanHariBuka: string[];
  kuota: InfoKuotaMember;
  idBukuLangsung?: number;
}) {
  const [tanggalDipilih, setTanggalDipilih] = useState(pilihanHariBuka[0] ?? '');
  const [state, formAction, pending] = useActionState(buatPengajuanAction, INITIAL_STATE);

  if (state.success && state.kode_pengajuan) {
    return (
      <div className="space-y-6 rounded-2xl border border-garis bg-white p-6 text-center sm:p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-tersedia-muda text-tersedia">
          <CheckCircle2 className="h-6 w-6" />
        </div>

        <div>
          <h2 className="text-xl font-bold text-tinta">Pengajuan Berhasil Dibuat</h2>
          <p className="mt-1 text-sm text-tinta-2">
            Tunjukkan kode ini di meja petugas saat mengambil buku.
          </p>
        </div>

        <div className="mx-auto max-w-xs rounded-xl border border-garis bg-katalog px-6 py-4">
          <div className="text-xs font-medium text-tinta-2">Kode Pengajuan</div>
          <div className="mt-1 font-mono text-2xl font-bold tracking-wider tabular-nums text-sampul">
            {state.kode_pengajuan}
          </div>
          <div className="mt-2 text-xs text-tinta-2">
            Ambil pada{' '}
            <strong className="font-mono text-tinta">
              {formatTanggalSingkat(tanggalDipilih)}
            </strong>{' '}
            (09.00–15.00 WIB)
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/pinjaman-saya"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-sampul px-6 text-sm font-semibold text-white hover:bg-sampul-tekan"
          >
            Lihat Pinjaman Saya
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-garis-input bg-white px-5 text-sm font-semibold text-tinta hover:bg-redup"
          >
            Kembali ke Katalog
          </Link>
        </div>
      </div>
    );
  }

  const adaDenda = kuota.jumlah_denda_belum_lunas > 0;
  const melebihiKuota = daftarBuku.length > kuota.sisa_kuota;
  const adaHabis = daftarBuku.some((b) => b.stok_tersedia <= 0);
  const terkendala = daftarBuku.length === 0 || adaDenda || melebihiKuota || adaHabis;

  return (
    <form action={formAction} className="space-y-6">
      {idBukuLangsung && (
        <input type="hidden" name="id_buku_langsung" value={idBukuLangsung} />
      )}
      <input type="hidden" name="tanggal_ambil" value={tanggalDipilih} />

      {state.error && (
        <div role="alert" className="rounded-xl bg-terlambat-muda p-4 text-sm text-terlambat">
          {state.error}
        </div>
      )}

      {adaDenda && (
        <div role="alert" className="flex items-start gap-3 rounded-xl bg-terlambat-muda p-4 text-sm text-terlambat">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            Anda masih memiliki denda belum lunas ({formatRupiah(kuota.total_denda_belum_lunas)}).
            Selesaikan di meja layanan sebelum meminjam lagi.
          </div>
        </div>
      )}

      {melebihiKuota && (
        <div role="alert" className="flex items-start gap-3 rounded-xl bg-tenggat-muda p-4 text-sm text-tenggat">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            Jumlah buku ({daftarBuku.length}) melebihi sisa kuota Anda ({kuota.sisa_kuota} dari{' '}
            {kuota.kuota_maks} buku).
          </div>
        </div>
      )}

      <section className="rounded-2xl border border-garis bg-white p-5">
        <h2 className="text-sm font-semibold text-tinta">
          Buku yang Diajukan ({daftarBuku.length})
        </h2>

        {daftarBuku.length === 0 ? (
          <div className="mt-4 text-sm text-tinta-2">
            Belum ada buku dipilih.{' '}
            <Link href="/" className="font-semibold text-sampul hover:underline">
              Pilih buku di katalog
            </Link>
            .
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-garis">
            {daftarBuku.map((buku) => (
              <li key={buku.id_buku} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <div className="flex h-14 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-garis bg-katalog">
                  {buku.cover ? (
                    <img
                      src={buku.cover}
                      alt={`Sampul ${buku.judul}`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <BookOpen className="h-4 w-4 text-sampul/70" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="line-clamp-1 text-sm font-semibold text-tinta">{buku.judul}</div>
                  <div className="line-clamp-1 text-xs text-tinta-2">{buku.penulis}</div>
                </div>
                {buku.stok_tersedia <= 0 && (
                  <span className="rounded-lg bg-terlambat-muda px-2 py-1 text-[11px] font-semibold text-terlambat">
                    Habis
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-2xl border border-garis bg-white p-5">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-sampul" />
          <h2 className="text-sm font-semibold text-tinta">Pilih Tanggal Pengambilan</h2>
        </div>
        <p className="mt-1 text-xs text-tinta-2">
          Hanya hari buka (Senin–Sabtu, 09.00–15.00 WIB), maksimal 3 hari buka ke depan.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {pilihanHariBuka.map((tgl) => {
            const aktif = tanggalDipilih === tgl;
            return (
              <button
                key={tgl}
                type="button"
                onClick={() => setTanggalDipilih(tgl)}
                className={`min-h-[56px] cursor-pointer rounded-xl border px-4 py-3 text-left transition ${
                  aktif
                    ? 'border-sampul bg-sampul-muda text-sampul'
                    : 'border-garis-input bg-white text-tinta hover:bg-redup'
                }`}
              >
                <div className="font-mono text-sm font-semibold tabular-nums">
                  {formatTanggalSingkat(tgl)}
                </div>
                <div className="mt-0.5 text-[11px] text-tinta-2">09.00 – 15.00 WIB</div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={idBukuLangsung ? `/buku/${idBukuLangsung}` : '/keranjang'}
          className="inline-flex min-h-[44px] items-center rounded-xl border border-garis-input bg-white px-5 text-sm font-semibold text-tinta hover:bg-redup"
        >
          Kembali
        </Link>

        <button
          type="submit"
          disabled={terkendala || pending || !tanggalDipilih}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-sampul px-6 text-sm font-semibold text-white hover:bg-sampul-tekan disabled:cursor-not-allowed disabled:bg-redup disabled:text-tinta-3"
        >
          <Send className="h-4 w-4" />
          <span>{pending ? 'Memproses...' : 'Ajukan Peminjaman'}</span>
        </button>
      </div>
    </form>
  );
}
