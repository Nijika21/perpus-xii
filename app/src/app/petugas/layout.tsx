import Link from 'next/link';
import { BookOpen, LogOut } from 'lucide-react';
import { wajibLogin } from '@/lib/auth-guard';
import { logoutAction } from '@/actions/auth';
import { PetugasSidebarNav } from './PetugasSidebarNav';

// Layout area petugas dengan sidebar navigasi dan header identitas petugas aktif.
export default async function PetugasLayout({ children }: { children: React.ReactNode }) {
  const petugas = await wajibLogin('petugas');

  return (
    <div className="flex min-h-screen flex-col bg-latar text-tinta md:flex-row">
      <aside className="no-print flex w-full flex-col justify-between gap-6 border-b border-garis bg-white p-6 md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:overflow-y-auto md:border-r md:border-b-0">
        <div className="flex flex-col gap-6">
          <Link href="/petugas/dashboard" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sampul text-white">
              <BookOpen className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div>
              <div className="text-base font-bold tracking-tight text-tinta">ProPusta</div>
              <div className="text-[11px] text-tinta-2">Panel Petugas</div>
            </div>
          </Link>

          <PetugasSidebarNav />
        </div>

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
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-terlambat hover:bg-terlambat-muda"
            >
              <LogOut className="h-4 w-4" />
              <span>Keluar</span>
            </button>
          </form>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-4 sm:p-8">{children}</main>
    </div>
  );
}
