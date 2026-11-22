import Link from 'next/link';
import { BookOpen } from 'lucide-react';

// Menampilkan halaman 404 saat alamat atau data yang dicari tidak ditemukan.
export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-latar p-6 text-center text-tinta">
      <div className="max-w-sm space-y-4 rounded-2xl border border-garis bg-white p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-sampul-muda text-sampul">
          <BookOpen className="h-6 w-6" />
        </div>
        <div className="font-mono text-sm font-semibold text-tinta-2">404</div>
        <h1 className="text-xl font-bold text-tinta">Halaman Tidak Ditemukan</h1>
        <p className="text-sm text-tinta-2">
          Halaman atau buku yang Anda cari tidak tersedia di katalog ProPusta.
        </p>
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-sampul px-5 text-sm font-semibold text-white hover:bg-sampul-tekan"
        >
          Kembali ke Katalog
        </Link>
      </div>
    </main>
  );
}
