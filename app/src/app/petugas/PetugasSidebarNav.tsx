'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  ClipboardList,
  ExternalLink,
  FileText,
  History,
  LayoutDashboard,
  Receipt,
  Tags,
  UserCheck,
  UserCog,
  Users,
} from 'lucide-react';

const MENU_UTAMA = [
  { href: '/petugas/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/petugas/antrean', label: 'Antrean Layanan', icon: ClipboardList },
  { href: '/petugas/denda', label: 'Kelola Denda', icon: Receipt },
  { href: '/petugas/riwayat', label: 'Riwayat Transaksi', icon: History },
  { href: '/petugas/laporan', label: 'Laporan Cetak', icon: FileText },
];

const MENU_MASTER = [
  { href: '/petugas/buku', label: 'Kelola Buku', icon: BookOpen },
  { href: '/petugas/kategori', label: 'Kelola Kategori', icon: Tags },
  { href: '/petugas/anggota', label: 'Kelola Anggota', icon: UserCheck },
  { href: '/petugas/pengaturan', label: 'Kelola Petugas', icon: Users },
  { href: '/profil', label: 'Profil Saya', icon: UserCog },
];

// Menu navigasi sidebar petugas dengan indikator aktif sesuai rute saat ini.
export function PetugasSidebarNav() {
  const pathname = usePathname();

  const itemClass = (href: string) => {
    const aktif = pathname === href || pathname.startsWith(`${href}/`);
    return `flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 py-2 text-sm transition ${
      aktif
        ? 'bg-sampul-muda font-semibold text-sampul'
        : 'font-medium text-tinta hover:bg-redup'
    }`;
  };

  return (
    <nav aria-label="Menu Petugas" className="flex flex-col gap-1">
      {MENU_UTAMA.map((item) => {
        const Icon = item.icon;
        const aktif = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link key={item.href} href={item.href} className={itemClass(item.href)}>
            <Icon className={`h-4 w-4 ${aktif ? 'text-sampul' : 'text-tinta-2'}`} />
            <span>{item.label}</span>
          </Link>
        );
      })}

      <div className="my-2 border-t border-garis" />

      {MENU_MASTER.map((item) => {
        const Icon = item.icon;
        const aktif = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link key={item.href} href={item.href} className={itemClass(item.href)}>
            <Icon className={`h-4 w-4 ${aktif ? 'text-sampul' : 'text-tinta-2'}`} />
            <span>{item.label}</span>
          </Link>
        );
      })}

      <div className="my-2 border-t border-garis" />

      <Link
        href="/"
        className="flex min-h-[44px] items-center gap-2.5 rounded-xl border border-garis bg-latar px-3 py-2 text-sm font-medium text-tinta transition hover:bg-redup"
      >
        <ExternalLink className="h-4 w-4 text-sampul" />
        <span>Lihat Katalog Publik</span>
      </Link>
    </nav>
  );
}
