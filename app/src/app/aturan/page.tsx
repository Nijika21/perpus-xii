import Link from 'next/link';
import { ArrowLeft, Clock, BookOpen, ShieldCheck, AlertCircle } from 'lucide-react';

export default function AturanPage() {
  return (
    <main className="min-h-screen bg-latar text-tinta p-4 sm:p-8">
      <div className="max-w-2xl mx-auto flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-tinta-2 hover:text-sampul min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali</span>
          </Link>
        </div>

        <header className="bg-white p-6 rounded-2xl border border-garis">
          <h1 className="text-2xl font-bold text-tinta">Aturan, Jam Buka & Ketentuan Layanan</h1>
          <p className="text-sm text-tinta-2 mt-2">
            Panduan layanan peminjaman buku ProPusta yang dirancang sederhana dan terbuka untuk umum.
          </p>
        </header>

        <section className="bg-white p-6 rounded-2xl border border-garis flex flex-col gap-4">
          <div className="flex items-center gap-2 font-semibold text-base text-tinta">
            <Clock className="w-5 h-5 text-sampul" />
            <h2>Jam Operasional Layanan</h2>
          </div>
          <ul className="text-sm text-tinta flex flex-col gap-2 list-disc pl-5">
            <li>Senin – Sabtu: <span className="font-mono tabular-nums font-semibold">09.00 – 15.00 WIB</span></li>
            <li>Minggu: <strong>Tutup</strong> (tidak dihitung dalam denda keterlambatan)</li>
          </ul>
        </section>

        <section className="bg-white p-6 rounded-2xl border border-garis flex flex-col gap-4">
          <div className="flex items-center gap-2 font-semibold text-base text-tinta">
            <BookOpen className="w-5 h-5 text-sampul" />
            <h2>Aturan Peminjaman & Pengembalian</h2>
          </div>
          <ul className="text-sm text-tinta flex flex-col gap-2 list-disc pl-5 leading-relaxed">
            <li>Tanggal pengambilan buku dipilih pada hari buka (maksimal 3 hari buka ke depan). Pengajuan yang tidak diambil hingga jam tutup otomatis dibatalkan tanpa penalti skor.</li>
            <li>Lama peminjaman adalah <strong>7 hari</strong> (otomatis bergeser ke Senin apabila jatuh tempo pada hari Minggu).</li>
            <li>Perpanjangan mandiri melalui aplikasi maksimal <strong>2 kali</strong> (masing-masing 1–7 hari) selama belum melewati jatuh tempo.</li>
            <li>Pengembalian dapat dijadwalkan melalui aplikasi atau langsung diserahkan di meja layanan.</li>
          </ul>
        </section>

        <section className="bg-white p-6 rounded-2xl border border-garis flex flex-col gap-4">
          <div className="flex items-center gap-2 font-semibold text-base text-tinta">
            <ShieldCheck className="w-5 h-5 text-sampul" />
            <h2>Skor Kredit & Kuota Pinjam</h2>
          </div>
          <ul className="text-sm text-tinta flex flex-col gap-2 list-disc pl-5 leading-relaxed">
            <li>Skor awal anggota adalah <span className="font-mono tabular-nums font-semibold">100</span> (rentang 0–150).</li>
            <li>Skor <span className="font-mono tabular-nums font-semibold">50</span> ke atas mendapat kuota maksimal <strong>3 buku</strong>; skor di bawah <span className="font-mono tabular-nums font-semibold">50</span> mendapat kuota <strong>1 buku</strong>.</li>
            <li>Tepat waktu: <span className="font-mono tabular-nums text-tersedia font-semibold">+5</span> • Terlambat: <span className="font-mono tabular-nums text-tenggat font-semibold">-5</span> • Rusak: <span className="font-mono tabular-nums text-terlambat font-semibold">-15</span> • Hilang: <span className="font-mono tabular-nums text-terlambat font-semibold">-25</span>.</li>
          </ul>
        </section>

        <section className="bg-white p-6 rounded-2xl border border-garis flex flex-col gap-4">
          <div className="flex items-center gap-2 font-semibold text-base text-tinta">
            <AlertCircle className="w-5 h-5 text-sampul" />
            <h2>Denda & Syarat Keanggotaan</h2>
          </div>
          <ul className="text-sm text-tinta flex flex-col gap-2 list-disc pl-5 leading-relaxed">
            <li>Denda keterlambatan sebesar <span className="font-mono tabular-nums font-semibold">Rp500</span> per hari buka per buku. Denda kerusakan atau kehilangan ditetapkan petugas sesuai kondisi buku.</li>
            <li>Anggota yang memiliki denda belum lunas tidak dapat mengajukan peminjaman baru hingga diselesaikan di meja layanan.</li>
            <li>Nomor HP wajib diverifikasi oleh petugas di tempat pada peminjaman pertama dan saat anggota mengubah nomor HP.</li>
            <li>Pemulihan kata sandi dapat dilakukan lewat email (apabila dicantumkan) atau dengan menemui petugas secara langsung di meja layanan.</li>
          </ul>
        </section>
      </div>
    </main>
  );
}

