'use client';

import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';

// Menampilkan halaman fallback ramah saat terjadi galat tak terduga di aplikasi.
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-latar p-6 text-center text-tinta">
      <div className="max-w-sm space-y-4 rounded-2xl border border-garis bg-white p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-terlambat-muda text-terlambat">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-bold text-tinta">Terjadi Gangguan Sistem</h1>
        <p className="text-sm text-tinta-2">
          Permintaan tidak dapat diproses saat ini. Silakan coba muat ulang halaman.
        </p>
        <div className="flex justify-center gap-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl bg-sampul px-5 text-sm font-semibold text-white hover:bg-sampul-tekan"
          >
            Coba Lagi
          </button>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-garis-input bg-white px-4 text-sm font-semibold text-tinta hover:bg-redup"
          >
            Beranda
          </Link>
        </div>
      </div>
    </main>
  );
}
