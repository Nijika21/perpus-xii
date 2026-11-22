import Link from 'next/link';
import {
  BookOpen,
  Bookmark,
  Clock,
  LayoutDashboard,
  ListChecks,
  LogIn,
  LogOut,
  User,
  UserPlus,
} from 'lucide-react';
import { logoutAction } from '@/actions/auth';
import type { SessionPayload } from '@/types/database';

export type TabMember = 'katalog' | 'keranjang' | 'pinjaman' | 'profil';

// Header navigasi atas untuk katalog publik dan halaman member.
export function MemberHeader({
  session,
  jumlahKeranjang = 0,
  aktif = 'katalog',
}: {
  session: SessionPayload | null;
  jumlahKeranjang?: number;
  aktif?: TabMember;
}) {
  const isMember = session?.role === 'member';

  return (
    <header className="sticky top-0 z-30 border-b border-garis bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sampul text-white">
            <BookOpen className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div>
            <div className="text-base font-bold tracking-tight text-tinta">ProPusta</div>
            <div className="text-[11px] text-tinta-2">Perpustakaan Umum</div>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 sm:flex">
          <Link
            href="/"
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3.5 text-sm font-medium transition ${
              aktif === 'katalog'
                ? 'bg-sampul-muda text-sampul font-semibold'
                : 'text-tinta-2 hover:bg-redup hover:text-tinta'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>Katalog</span>
          </Link>

          <Link
            href="/aturan"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 text-sm font-medium text-tinta-2 transition hover:bg-redup hover:text-tinta"
          >
            <Clock className="h-4 w-4" />
            <span>Aturan &amp; Jam Buka</span>
          </Link>

          {isMember && (
            <>
              <Link
                href="/keranjang"
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3.5 text-sm font-medium transition ${
                  aktif === 'keranjang'
                    ? 'bg-sampul-muda text-sampul font-semibold'
                    : 'text-tinta-2 hover:bg-redup hover:text-tinta'
                }`}
              >
                <Bookmark className="h-4 w-4" />
                <span>Daftar Pinjam</span>
                {jumlahKeranjang > 0 && (
                  <span className="rounded-md bg-sampul px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-white">
                    {jumlahKeranjang}
                  </span>
                )}
              </Link>

              <Link
                href="/pinjaman-saya"
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3.5 text-sm font-medium transition ${
                  aktif === 'pinjaman'
                    ? 'bg-sampul-muda text-sampul font-semibold'
                    : 'text-tinta-2 hover:bg-redup hover:text-tinta'
                }`}
              >
                <ListChecks className="h-4 w-4" />
                <span>Pinjaman Saya</span>
              </Link>
            </>
          )}
        </nav>

        <div className="flex items-center gap-2">
          {!session ? (
            <>
              <Link
                href="/login"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-sampul px-4 text-sm font-semibold text-white transition hover:bg-sampul-tekan"
              >
                <LogIn className="h-4 w-4" />
                <span>Masuk</span>
              </Link>
              <Link
                href="/daftar"
                className="hidden min-h-[44px] items-center gap-2 rounded-xl border border-garis-input bg-white px-4 text-sm font-semibold text-tinta transition hover:bg-redup sm:inline-flex"
              >
                <UserPlus className="h-4 w-4" />
                <span>Daftar</span>
              </Link>
            </>
          ) : (
            <>
              {session.role === 'petugas' && (
                <Link
                  href="/petugas/dashboard"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-sampul px-4 text-sm font-semibold text-white transition hover:bg-sampul-tekan"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Panel Petugas</span>
                </Link>
              )}
              <Link
                href="/profil"
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-sm font-semibold transition ${
                  aktif === 'profil'
                    ? 'border-sampul bg-sampul-muda text-sampul'
                    : 'border-garis-input bg-white text-tinta hover:bg-redup'
                }`}
              >
                <User className="h-4 w-4" />
                <span className="max-w-[120px] truncate">{session.username}</span>
              </Link>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-garis px-3 text-sm font-medium text-terlambat transition hover:bg-terlambat-muda"
                  aria-label="Keluar dari akun"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden md:inline">Keluar</span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

/** Navigasi bawah khusus mobile (4 tab sesuai desain UI/UX). */
export function MemberBottomNav({
  aktif,
  jumlahKeranjang = 0,
}: {
  aktif: TabMember;
  jumlahKeranjang?: number;
}) {
  const itemClass = (key: TabMember) =>
    `relative flex min-h-[52px] flex-1 flex-col items-center justify-center gap-1 text-[11px] font-semibold transition ${
      aktif === key ? 'text-sampul' : 'text-tinta-2 hover:text-tinta'
    }`;

  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed right-0 bottom-0 left-0 z-30 flex border-t border-garis bg-white sm:hidden"
    >
      <Link href="/" className={itemClass('katalog')}>
        <BookOpen className="h-5 w-5" />
        <span>Katalog</span>
      </Link>
      <Link href="/keranjang" className={itemClass('keranjang')}>
        <span className="relative">
          <Bookmark className="h-5 w-5" />
          {jumlahKeranjang > 0 && (
            <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-sampul px-1 font-mono text-[10px] font-semibold tabular-nums text-white">
              {jumlahKeranjang}
            </span>
          )}
        </span>
        <span>Daftar Pinjam</span>
      </Link>
      <Link href="/pinjaman-saya" className={itemClass('pinjaman')}>
        <ListChecks className="h-5 w-5" />
        <span>Pinjaman</span>
      </Link>
      <Link href="/profil" className={itemClass('profil')}>
        <User className="h-5 w-5" />
        <span>Profil</span>
      </Link>
    </nav>
  );
}
