import Link from 'next/link';
import { AlertCircle, ArrowLeft, BookOpen, Clock, LayoutDashboard, ShieldCheck } from 'lucide-react';
import { getSession } from '@/lib/session';
import { PengajuanService } from '@/services/PengajuanService';
import { MemberBottomNav, MemberHeader } from '@/components/member/MemberNav';

export default async function AturanPage() {
  const session = await getSession();
  const isMember = session?.role === 'member';
  const jumlahKeranjang = isMember
    ? (await PengajuanService.infoKuotaMember(session.id_pengguna)).jumlah_keranjang
    : 0;

  return (
    <div className="min-h-screen bg-latar text-tinta">
      <MemberHeader session={session} jumlahKeranjang={jumlahKeranjang} aktif="katalog" />

      <main className={`mx-auto max-w-2xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 ${isMember ? 'pb-24 sm:pb-12' : ''}`}>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-garis bg-white px-4 text-sm font-medium text-tinta hover:bg-redup"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Katalog</span>
          </Link>
          {session?.role === 'petugas' && (
            <Link
              href="/petugas/dashboard"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-garis bg-white px-4 text-sm font-medium text-tinta hover:bg-redup"
            >
              <LayoutDashboard className="h-4 w-4 text-sampul" />
              <span>Panel Petugas</span>
            </Link>
          )}
        </div>

        <header className="rounded-2xl border border-garis bg-white p-6">
          <h1 className="text-2xl font-bold tracking-tight text-tinta">
            Aturan, Jam Buka &amp; Ketentuan Layanan
          </h1>
          <p className="mt-2 text-sm text-tinta-2">
            Panduan layanan peminjaman buku ProPusta yang dirancang sederhana dan terbuka untuk umum.
          </p>
        </header>

        <section className="flex flex-col gap-4 rounded-2xl border border-garis bg-white p-6">
          <div className="flex items-center gap-2 text-base font-semibold text-tinta">
            <Clock className="h-5 w-5 text-sampul" />
            <h2>Jam Operasional Layanan</h2>
          </div>
          <ul className="flex list-disc flex-col gap-2 pl-5 text-sm text-tinta">
            <li>
              Senin – Sabtu:{' '}
              <span className="font-mono font-semibold tabular-nums">09.00 – 15.00 WIB</span>
            </li>
            <li>
              Minggu: <strong>Tutup</strong> (tidak dihitung dalam denda keterlambatan)
            </li>
          </ul>
        </section>

        <section className="flex flex-col gap-4 rounded-2xl border border-garis bg-white p-6">
          <div className="flex items-center gap-2 text-base font-semibold text-tinta">
            <BookOpen className="h-5 w-5 text-sampul" />
            <h2>Aturan Peminjaman &amp; Pengembalian</h2>
          </div>
          <ul className="flex list-disc flex-col gap-2 pl-5 text-sm leading-relaxed text-tinta">
            <li>
              Tanggal pengambilan buku dipilih pada hari buka (maksimal 3 hari buka ke depan).
              Pengajuan yang tidak diambil hingga jam tutup otomatis dibatalkan tanpa penalti skor.
            </li>
            <li>
              Lama peminjaman adalah <strong>7 hari</strong> (otomatis bergeser ke Senin apabila
              jatuh tempo pada hari Minggu).
            </li>
            <li>
              Perpanjangan mandiri melalui aplikasi maksimal <strong>2 kali</strong> (masing-masing
              1–7 hari) selama belum melewati jatuh tempo.
            </li>
            <li>
              Pengembalian dapat dijadwalkan melalui aplikasi atau langsung diserahkan di meja
              layanan.
            </li>
          </ul>
        </section>

        <section className="flex flex-col gap-4 rounded-2xl border border-garis bg-white p-6">
          <div className="flex items-center gap-2 text-base font-semibold text-tinta">
            <ShieldCheck className="h-5 w-5 text-sampul" />
            <h2>Skor Kredit &amp; Kuota Pinjam</h2>
          </div>
          <ul className="flex list-disc flex-col gap-2 pl-5 text-sm leading-relaxed text-tinta">
            <li>
              Skor awal anggota adalah <span className="font-mono font-semibold tabular-nums">100</span>{' '}
              (rentang 0–150).
            </li>
            <li>
              Skor <span className="font-mono font-semibold tabular-nums">50</span> ke atas mendapat
              kuota maksimal <strong>3 buku</strong>; skor di bawah{' '}
              <span className="font-mono font-semibold tabular-nums">50</span> mendapat kuota{' '}
              <strong>1 buku</strong>.
            </li>
            <li>
              Tepat waktu: <span className="font-mono font-semibold tabular-nums text-tersedia">+5</span>{' '}
              • Terlambat: <span className="font-mono font-semibold tabular-nums text-tenggat">-5</span>{' '}
              • Rusak: <span className="font-mono font-semibold tabular-nums text-terlambat">-15</span>{' '}
              • Hilang: <span className="font-mono font-semibold tabular-nums text-terlambat">-25</span>.
            </li>
          </ul>
        </section>

        <section className="flex flex-col gap-4 rounded-2xl border border-garis bg-white p-6">
          <div className="flex items-center gap-2 text-base font-semibold text-tinta">
            <AlertCircle className="h-5 w-5 text-sampul" />
            <h2>Denda &amp; Syarat Keanggotaan</h2>
          </div>
          <ul className="flex list-disc flex-col gap-2 pl-5 text-sm leading-relaxed text-tinta">
            <li>
              Denda keterlambatan sebesar{' '}
              <span className="font-mono font-semibold tabular-nums">Rp500</span> per hari buka per
              buku. Denda kerusakan atau kehilangan ditetapkan petugas sesuai kondisi buku.
            </li>
            <li>
              Anggota yang memiliki denda belum lunas tidak dapat mengajukan peminjaman baru hingga
              diselesaikan di meja layanan.
            </li>
            <li>
              Nomor HP wajib diverifikasi oleh petugas di tempat pada peminjaman pertama dan saat
              anggota mengubah nomor HP.
            </li>
            <li>
              Pemulihan kata sandi dapat dilakukan lewat email (apabila dicantumkan) atau dengan
              menemui petugas secara langsung di meja layanan.
            </li>
          </ul>
        </section>
      </main>

      {isMember && <MemberBottomNav aktif="katalog" jumlahKeranjang={jumlahKeranjang} />}
    </div>
  );
}
