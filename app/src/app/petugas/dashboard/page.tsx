import { Suspense } from 'react';
import Link from 'next/link';
import { wajibLogin } from '@/lib/auth-guard';
import { Users, UserCog, BookOpen, Tags, UserCheck } from 'lucide-react';

async function PetugasHeader() {
  const petugas = await wajibLogin('petugas');

  return (
    <header className="bg-white p-6 rounded-2xl border border-garis">
      <h1 className="text-2xl font-bold text-tinta">Dashboard Petugas</h1>
      <p className="text-sm text-tinta-2 mt-1">
        Selamat bertugas, <strong className="font-mono text-tinta">{petugas.username}</strong>.
      </p>
    </header>
  );
}

export default function PetugasDashboardPage() {
  return (
    <div className="max-w-4xl flex flex-col gap-6">
      <Suspense fallback={<div className="bg-white p-6 rounded-2xl border border-garis text-sm text-tinta-2">Memuat dashboard...</div>}>
        <PetugasHeader />
      </Suspense>

      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          href="/petugas/buku"
          className="bg-white p-6 rounded-2xl border border-garis hover:border-sampul flex flex-col gap-2 transition"
        >
          <div className="flex items-center gap-2 text-base font-semibold text-tinta">
            <BookOpen className="w-5 h-5 text-sampul" />
            <span>Kelola Buku & Cover</span>
          </div>
          <p className="text-xs text-tinta-2">
            Tambah, ubah, unggah cover, arsipkan, atau pulihkan data koleksi buku perpustakaan.
          </p>
        </Link>

        <Link
          href="/petugas/kategori"
          className="bg-white p-6 rounded-2xl border border-garis hover:border-sampul flex flex-col gap-2 transition"
        >
          <div className="flex items-center gap-2 text-base font-semibold text-tinta">
            <Tags className="w-5 h-5 text-sampul" />
            <span>Kelola Kategori</span>
          </div>
          <p className="text-xs text-tinta-2">
            Atur kategori pengelompokan koleksi buku.
          </p>
        </Link>

        <Link
          href="/petugas/anggota"
          className="bg-white p-6 rounded-2xl border border-garis hover:border-sampul flex flex-col gap-2 transition"
        >
          <div className="flex items-center gap-2 text-base font-semibold text-tinta">
            <UserCheck className="w-5 h-5 text-sampul" />
            <span>Kelola Anggota</span>
          </div>
          <p className="text-xs text-tinta-2">
            Daftarkan anggota di loket, ubah data, verifikasi HP, ban/cabut ban, dan reset sandi.
          </p>
        </Link>

        <Link
          href="/petugas/pengaturan"
          className="bg-white p-6 rounded-2xl border border-garis hover:border-sampul flex flex-col gap-2 transition"
        >
          <div className="flex items-center gap-2 text-base font-semibold text-tinta">
            <Users className="w-5 h-5 text-sampul" />
            <span>Kelola Akun Petugas</span>
          </div>
          <p className="text-xs text-tinta-2">
            Tambah petugas baru, atur ulang sandi sementara, dan kelola status aktif petugas.
          </p>
        </Link>

        <Link
          href="/profil"
          className="bg-white p-6 rounded-2xl border border-garis hover:border-sampul flex flex-col gap-2 transition"
        >
          <div className="flex items-center gap-2 text-base font-semibold text-tinta">
            <UserCog className="w-5 h-5 text-sampul" />
            <span>Profil & Kata Sandi</span>
          </div>
          <p className="text-xs text-tinta-2">
            Perbarui username, nomor HP, email pemulihan, atau kata sandi akun Anda sendiri.
          </p>
        </Link>
      </section>

      <section className="bg-katalog/60 p-6 rounded-2xl border border-garis flex items-center gap-3 text-xs text-tinta-2">
        <BookOpen className="w-5 h-5 text-sampul shrink-0" />
        <span>
          Modul transaksi (Antrean Hari Ini, Pengembalian, Denda, dan Laporan Cetak) akan tersedia pada Sprint 3.
        </span>
      </section>
    </div>
  );
}
