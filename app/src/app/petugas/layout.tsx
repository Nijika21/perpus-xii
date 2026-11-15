import { Suspense } from 'react';
import Link from 'next/link';
import { wajibLogin } from '@/lib/auth-guard';
import { logoutAction } from '@/actions/auth';
import { LayoutDashboard, BookOpen, Tags, Users, UserCheck, UserCog, LogOut } from 'lucide-react';

async function PetugasFooterUser() {
  const petugas = await wajibLogin('petugas');

  return (
    <div className="pt-4 border-t border-garis flex items-center justify-between gap-2">
      <div className="min-w-0">
        <div className="text-xs font-semibold truncate font-mono">{petugas.username}</div>
        <div className="text-[11px] text-tinta-2">Petugas Aktif</div>
      </div>
      <form action={logoutAction}>
        <button
          type="submit"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#9E2A2B] hover:underline min-h-[44px] px-2 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar</span>
        </button>
      </form>
    </div>
  );
}

export default function PetugasLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#FAF9F7] text-[#261C15] flex flex-col md:flex-row">
      <aside className="w-full md:w-64 md:sticky md:top-0 md:h-screen md:shrink-0 md:overflow-y-auto bg-white border-r border-garis p-6 flex flex-col justify-between gap-6">
        <div className="flex flex-col gap-6">
          <div>
            <div className="text-lg font-bold tracking-tight">ProPusta</div>
            <div className="text-xs text-tinta-2 mt-0.5">Panel Petugas</div>
          </div>

          <nav className="flex flex-col gap-1">
            <Link
              href="/petugas/dashboard"
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-tinta hover:bg-redup min-h-[44px]"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </Link>
            <Link
              href="/petugas/buku"
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-tinta hover:bg-redup min-h-[44px]"
            >
              <BookOpen className="w-4 h-4" />
              <span>Kelola Buku</span>
            </Link>
            <Link
              href="/petugas/kategori"
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-tinta hover:bg-redup min-h-[44px]"
            >
              <Tags className="w-4 h-4" />
              <span>Kelola Kategori</span>
            </Link>
            <Link
              href="/petugas/anggota"
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-tinta hover:bg-redup min-h-[44px]"
            >
              <UserCheck className="w-4 h-4" />
              <span>Kelola Anggota</span>
            </Link>
            <Link
              href="/petugas/pengaturan"
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-tinta hover:bg-redup min-h-[44px]"
            >
              <Users className="w-4 h-4" />
              <span>Kelola Petugas</span>
            </Link>
            <Link
              href="/profil"
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-tinta hover:bg-redup min-h-[44px]"
            >
              <UserCog className="w-4 h-4" />
              <span>Profil Saya</span>
            </Link>
          </nav>
        </div>

        <Suspense fallback={<div className="text-xs text-tinta-2">Memuat akun...</div>}>
          <PetugasFooterUser />
        </Suspense>
      </aside>

      <main className="flex-1 min-w-0 p-4 sm:p-8">{children}</main>
    </div>
  );
}
