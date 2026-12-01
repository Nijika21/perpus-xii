import Link from 'next/link';
import { wajibLogin } from '@/lib/auth-guard';
import { formatRupiah } from '@/lib/tanggal';
import { LaporanService } from '@/services/LaporanService';
import {
  AlertTriangle,
  BookOpen,
  ClipboardList,
  FileText,
  Receipt,
  Tags,
  UserCheck,
} from 'lucide-react';

// Halaman beranda statistik petugas yang menampilkan KPI harian dan daftar keterlambatan.
export default async function PetugasDashboardPage() {
  const [petugas, stats] = await Promise.all([
    wajibLogin('petugas'),
    LaporanService.ringkasanDashboardPetugas(),
  ]);

  return (
    <div className="max-w-5xl space-y-6">
      <header className="rounded-2xl border border-garis bg-white p-6">
        <h1 className="text-2xl font-bold tracking-tight text-tinta">Dashboard Petugas</h1>
        <p className="mt-1 text-sm text-tinta-2">
          Selamat datang {' '}
          <strong className="font-mono text-tinta">{petugas.username}</strong>.
          
          Ringkasan Perpustakaan hari ini
        </p>
      </header>

      {/* Statistik Utama (FR-26) */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href="/petugas/antrean"
          className="rounded-2xl border border-garis bg-white p-5 transition hover:border-sampul"
        >
          <div className="flex items-center justify-between text-xs text-tinta-2">
            <span>Antrean Hari Ini</span>
            <ClipboardList className="h-4 w-4 text-sampul" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-tinta">
            {stats.totalAntreanHariIni}
          </div>
          <div className="mt-1 text-xs text-tinta-2">
            {stats.antreanAmbilHariIni} ambil · {stats.antreanKembaliHariIni} rencana kembali
          </div>
        </Link>

        <Link
          href="/petugas/antrean?tab=dipinjam"
          className="rounded-2xl border border-garis bg-white p-5 transition hover:border-sampul"
        >
          <div className="flex items-center justify-between text-xs text-tinta-2">
            <span>Sedang Dipinjam</span>
            <BookOpen className="h-4 w-4 text-tersedia" />
          </div>
          <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-tinta">
            {stats.sedangDipinjam}
          </div>
          <div className="mt-1 text-xs text-tinta-2">Eksemplar aktif di anggota</div>
        </Link>

        <Link
          href="/petugas/antrean?tab=dipinjam"
          className="rounded-2xl border border-garis bg-white p-5 transition hover:border-sampul"
        >
          <div className="flex items-center justify-between text-xs text-tinta-2">
            <span>Terlambat</span>
            <AlertTriangle className="h-4 w-4 text-terlambat" />
          </div>
          <div
            className={`mt-2 font-mono text-3xl font-bold tabular-nums ${
              stats.terlambat > 0 ? 'text-terlambat' : 'text-tinta'
            }`}
          >
            {stats.terlambat}
          </div>
          <div className="mt-1 text-xs text-tinta-2">Melewati tanggal jatuh tempo</div>
        </Link>

        <Link
          href="/petugas/denda?status=belum_lunas"
          className="rounded-2xl border border-garis bg-white p-5 transition hover:border-sampul"
        >
          <div className="flex items-center justify-between text-xs text-tinta-2">
            <span>Denda Belum Lunas</span>
            <Receipt className="h-4 w-4 text-tenggat" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-tinta">
            {formatRupiah(stats.nominalDendaBelumLunas)}
          </div>
          <div className="mt-1 text-xs text-tinta-2">
            {stats.jumlahDendaBelumLunas} tagihan aktif
          </div>
        </Link>
      </section>

      {/* Akses Cepat */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/petugas/antrean"
          className="flex flex-col gap-1.5 rounded-2xl border border-garis bg-white p-5 transition hover:border-sampul"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-tinta">
            <ClipboardList className="h-4 w-4 text-sampul" />
            <span>Antrean Pengambilan &amp; Kembali</span>
          </div>
          <p className="text-xs text-tinta-2">
            Setujui atau tolak pengajuan, verifikasi HP, dan proses pengembalian buku.
          </p>
        </Link>

        <Link
          href="/petugas/buku"
          className="flex flex-col gap-1.5 rounded-2xl border border-garis bg-white p-5 transition hover:border-sampul"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-tinta">
            <BookOpen className="h-4 w-4 text-sampul" />
            <span>Kelola Buku &amp; Cover</span>
          </div>
          <p className="text-xs text-tinta-2">
            Tambah, ubah, unggah cover, atau arsipkan koleksi buku perpustakaan.
          </p>
        </Link>

        <Link
          href="/petugas/anggota"
          className="flex flex-col gap-1.5 rounded-2xl border border-garis bg-white p-5 transition hover:border-sampul"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-tinta">
            <UserCheck className="h-4 w-4 text-sampul" />
            <span>Kelola Anggota</span>
          </div>
          <p className="text-xs text-tinta-2">
            Daftarkan anggota di loket, pantau status warna pinjaman, ban, dan reset sandi.
          </p>
        </Link>

        <Link
          href="/petugas/kategori"
          className="flex flex-col gap-1.5 rounded-2xl border border-garis bg-white p-5 transition hover:border-sampul"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-tinta">
            <Tags className="h-4 w-4 text-sampul" />
            <span>Kelola Kategori</span>
          </div>
          <p className="text-xs text-tinta-2">Atur kategori pengelompokan koleksi buku.</p>
        </Link>

        <Link
          href="/petugas/denda"
          className="flex flex-col gap-1.5 rounded-2xl border border-garis bg-white p-5 transition hover:border-sampul"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-tinta">
            <Receipt className="h-4 w-4 text-sampul" />
            <span>Kelola Denda</span>
          </div>
          <p className="text-xs text-tinta-2">
            Tandai denda lunas, ubah nominal, atau hapuskan tagihan dengan alasan tercatat.
          </p>
        </Link>

        <Link
          href="/petugas/laporan"
          className="flex flex-col gap-1.5 rounded-2xl border border-garis bg-white p-5 transition hover:border-sampul"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-tinta">
            <FileText className="h-4 w-4 text-sampul" />
            <span>Laporan Cetak</span>
          </div>
          <p className="text-xs text-tinta-2">
            Rekap transaksi dan denda per rentang tanggal siap cetak atau simpan PDF.
          </p>
        </Link>
      </section>
    </div>
  );
}
