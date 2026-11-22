import Link from 'next/link';
import { Clock, MapPin } from 'lucide-react';
import { TombolKembali } from '@/components/ui/TombolKembali';

// Menampilkan panduan reset kata sandi melalui loket petugas perpustakaan.
export default function LupaPasswordPage() {
  return (
    <div className="flex flex-col gap-5 p-6 sm:p-8">
      <TombolKembali fallback="/login" />

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-tinta">Lupa Kata Sandi</h1>
        <p className="mt-1 text-xs text-tinta-2">
          Pengaturan ulang kata sandi dilakukan langsung di meja layanan perpustakaan.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-garis bg-katalog/50 p-4 text-sm text-tinta">
        <div className="flex items-center gap-2 font-semibold">
          <MapPin className="h-4 w-4 text-sampul" />
          <span>Langkah Pemulihan Akun</span>
        </div>
        <ol className="list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-tinta-2">
          <li>Datang ke meja layanan perpustakaan ProPusta.</li>
          <li>Sebutkan <strong className="text-tinta">username</strong> dan <strong className="text-tinta">nomor HP</strong> yang terdaftar.</li>
          <li>Petugas akan memberikan <strong className="text-tinta">kata sandi sementara</strong> untuk masuk kembali.</li>
          <li>Ganti kata sandi sementara dengan kata sandi baru saat login pertama.</li>
        </ol>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-garis bg-white px-4 py-3 text-xs text-tinta-2">
        <Clock className="h-4 w-4 shrink-0 text-sampul" />
        <span>
          Jam layanan: <strong className="font-mono text-tinta">Senin–Sabtu, 09.00–15.00 WIB</strong>
        </span>
      </div>

      <Link
        href="/login"
        className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-sampul px-4 text-sm font-semibold text-white transition hover:bg-sampul-tekan"
      >
        Kembali ke Halaman Masuk
      </Link>
    </div>
  );
}
