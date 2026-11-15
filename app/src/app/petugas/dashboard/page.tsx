import { Suspense } from 'react';
import Link from 'next/link';
import { wajibLogin } from '@/lib/auth-guard';
import { Users, UserCog, BookOpen, Tags, UserCheck } from 'lucide-react';

async function PetugasHeader() {
  const petugas = await wajibLogin('petugas');

  return (
    <header className="bg-white p-6 rounded-2xl border border-[#E4DED6]">
      <h1 className="text-2xl font-bold text-[#261C15]">Dashboard Petugas</h1>
      <p className="text-sm text-[#66584E] mt-1">
        Selamat bertugas, <strong className="font-mono text-[#261C15]">{petugas.username}</strong>.
      </p>
    </header>
  );
}

export default function PetugasDashboardPage() {
  return (
    <div className="max-w-4xl flex flex-col gap-6">
      <Suspense fallback={<div className="bg-white p-6 rounded-2xl border border-[#E4DED6] text-sm text-[#66584E]">Memuat dashboard...</div>}>
        <PetugasHeader />
      </Suspense>

      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          href="/petugas/buku"
          className="bg-white p-6 rounded-2xl border border-[#E4DED6] hover:border-[#5C3D2E] flex flex-col gap-2 transition"
        >
          <div className="flex items-center gap-2 text-base font-semibold text-[#261C15]">
            <BookOpen className="w-5 h-5 text-[#5C3D2E]" />
            <span>Kelola Buku & Cover</span>
          </div>
          <p className="text-xs text-[#66584E]">
            Tambah, ubah, unggah cover, arsipkan, atau pulihkan data koleksi buku perpustakaan.
          </p>
        </Link>

        <Link
          href="/petugas/kategori"
          className="bg-white p-6 rounded-2xl border border-[#E4DED6] hover:border-[#5C3D2E] flex flex-col gap-2 transition"
        >
          <div className="flex items-center gap-2 text-base font-semibold text-[#261C15]">
            <Tags className="w-5 h-5 text-[#5C3D2E]" />
            <span>Kelola Kategori</span>
          </div>
          <p className="text-xs text-[#66584E]">
            Atur kategori pengelompokan koleksi buku.
          </p>
        </Link>

        <Link
          href="/petugas/anggota"
          className="bg-white p-6 rounded-2xl border border-[#E4DED6] hover:border-[#5C3D2E] flex flex-col gap-2 transition"
        >
          <div className="flex items-center gap-2 text-base font-semibold text-[#261C15]">
            <UserCheck className="w-5 h-5 text-[#5C3D2E]" />
            <span>Kelola Anggota</span>
          </div>
          <p className="text-xs text-[#66584E]">
            Daftarkan anggota di loket, ubah data, verifikasi HP, ban/cabut ban, dan reset sandi.
          </p>
        </Link>

        <Link
          href="/petugas/pengaturan"
          className="bg-white p-6 rounded-2xl border border-[#E4DED6] hover:border-[#5C3D2E] flex flex-col gap-2 transition"
        >
          <div className="flex items-center gap-2 text-base font-semibold text-[#261C15]">
            <Users className="w-5 h-5 text-[#5C3D2E]" />
            <span>Kelola Akun Petugas</span>
          </div>
          <p className="text-xs text-[#66584E]">
            Tambah petugas baru, atur ulang sandi sementara, dan kelola status aktif petugas.
          </p>
        </Link>

        <Link
          href="/profil"
          className="bg-white p-6 rounded-2xl border border-[#E4DED6] hover:border-[#5C3D2E] flex flex-col gap-2 transition"
        >
          <div className="flex items-center gap-2 text-base font-semibold text-[#261C15]">
            <UserCog className="w-5 h-5 text-[#5C3D2E]" />
            <span>Profil & Kata Sandi</span>
          </div>
          <p className="text-xs text-[#66584E]">
            Perbarui username, nomor HP, email pemulihan, atau kata sandi akun Anda sendiri.
          </p>
        </Link>
      </section>

      <section className="bg-[#EFE7DA]/60 p-6 rounded-2xl border border-[#E4DED6] flex items-center gap-3 text-xs text-[#66584E]">
        <BookOpen className="w-5 h-5 text-[#5C3D2E] shrink-0" />
        <span>
          Modul transaksi (Antrean Hari Ini, Pengembalian, Denda, dan Laporan Cetak) akan tersedia pada Sprint 3.
        </span>
      </section>
    </div>
  );
}
