import { Suspense } from 'react';
import Link from 'next/link';
import { wajibLogin } from '@/lib/auth-guard';
import { logoutAction } from '@/actions/auth';
import {
  BookOpen,
  ClipboardList,
  FileText,
  History,
  LayoutDashboard,
  LogOut,
  Receipt,
  Tags,
  UserCheck,
  UserCog,
  Users,
} from 'lucide-react';

async function PetugasFooterUser() {
  const petugas = await wajibLogin('petugas');

  return (
    <div className="flex items-center justify-between gap-2 border-t border-garis pt-4">
      <div className="min-w-0">
        <div className="truncate font-mono text-xs font-semibold text-tinta">
          {petugas.username}
        </div>
        <div className="text-[11px] text-tinta-2">Petugas Aktif</div>
      </div>
      <form action={logoutAction}>
        <button
          type="submit"
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 px-2 text-xs font-semibold text-terlambat hover:underline"
        >
          <LogOut className="h-4 w-4" />
          <span>Keluar</span>
        </button>
      </form>
    </div>
  );
}

const navLinkClass =
  'flex min-h-[44px] items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-tinta hover:bg-redup';

export default function PetugasLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-latar text-tinta md:flex-row">
      <aside className="no-print flex w-full flex-col justify-between gap-6 border-b border-garis bg-white p-6 md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:overflow-y-auto md:border-r md:border-b-0">
        <div className="flex flex-col gap-6">
          <div>
            <Link href="/petugas/dashboard" className="text-lg font-bold tracking-tight text-tinta">
              ProPusta
            </Link>
            <div className="mt-0.5 text-xs text-tinta-2">Panel Petugas</div>
          </div>

          <nav className="flex flex-col gap-1">
            <Link href="/petugas/dashboard" className={navLinkClass}>
              <LayoutDashboard className="h-4 w-4 text-sampul" />
              <span>Dashboard</span>
            </Link>
            <Link href="/petugas/antrean" className={navLinkClass}>
              <ClipboardList className="h-4 w-4 text-sampul" />
              <span>Antrean Layanan</span>
            </Link>
            <Link href="/petugas/denda" className={navLinkClass}>
              <Receipt className="h-4 w-4 text-sampul" />
              <span>Kelola Denda</span>
            </Link>
            <Link href="/petugas/riwayat" className={navLinkClass}>
              <History className="h-4 w-4 text-sampul" />
              <span>Riwayat Transaksi</span>
            </Link>
            <Link href="/petugas/laporan" className={navLinkClass}>
              <FileText className="h-4 w-4 text-sampul" />
              <span>Laporan Cetak</span>
            </Link>

            <div className="my-2 border-t border-garis" />

            <Link href="/petugas/buku" className={navLinkClass}>
              <BookOpen className="h-4 w-4 text-tinta-2" />
              <span>Kelola Buku</span>
            </Link>
            <Link href="/petugas/kategori" className={navLinkClass}>
              <Tags className="h-4 w-4 text-tinta-2" />
              <span>Kelola Kategori</span>
            </Link>
            <Link href="/petugas/anggota" className={navLinkClass}>
              <UserCheck className="h-4 w-4 text-tinta-2" />
              <span>Kelola Anggota</span>
            </Link>
            <Link href="/petugas/pengaturan" className={navLinkClass}>
              <Users className="h-4 w-4 text-tinta-2" />
              <span>Kelola Petugas</span>
            </Link>
            <Link href="/profil" className={navLinkClass}>
              <UserCog className="h-4 w-4 text-tinta-2" />
              <span>Profil Saya</span>
            </Link>
          </nav>
        </div>

        <Suspense fallback={<div className="text-xs text-tinta-2">Memuat akun...</div>}>
          <PetugasFooterUser />
        </Suspense>
      </aside>

      <main className="min-w-0 flex-1 p-4 sm:p-8">{children}</main>
    </div>
  );
}
