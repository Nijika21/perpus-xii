import Link from 'next/link';
import { ArrowLeft, BookOpen, LayoutDashboard, LogOut } from 'lucide-react';
import { wajibLogin } from '@/lib/auth-guard';
import { buatPayloadSesi } from '@/lib/session';
import { logoutAction } from '@/actions/auth';
import { PengajuanService } from '@/services/PengajuanService';
import { MemberBottomNav, MemberHeader } from '@/components/member/MemberNav';
import ProfilForms from './ProfilForms';

export default async function ProfilPage() {
  const user = await wajibLogin();
  const isMember = user.role === 'member';
  const kuotaMaks = user.skor >= 50 ? 3 : 1;
  const jumlahKeranjang = isMember
    ? (await PengajuanService.infoKuotaMember(user.id_pengguna)).jumlah_keranjang
    : 0;

  return (
    <div className="min-h-screen bg-latar text-tinta">
      <MemberHeader
        session={buatPayloadSesi(user)}
        jumlahKeranjang={jumlahKeranjang}
        aktif="profil"
      />

      <main className={`mx-auto max-w-2xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 ${isMember ? 'pb-24 sm:pb-12' : ''}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-garis bg-white px-4 text-sm font-medium text-tinta hover:bg-redup"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Kembali ke Katalog</span>
            </Link>

            {!isMember && (
              <Link
                href="/petugas/dashboard"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-garis bg-white px-4 text-sm font-medium text-tinta hover:bg-redup"
              >
                <LayoutDashboard className="h-4 w-4 text-sampul" />
                <span>Panel Petugas</span>
              </Link>
            )}
          </div>

          {!isMember && (
            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-terlambat/30 bg-white px-4 text-sm font-semibold text-terlambat hover:bg-terlambat-muda"
              >
                <LogOut className="h-4 w-4" />
                <span>Keluar</span>
              </button>
            </form>
          )}
        </div>

        <header className="flex items-center justify-between gap-4 rounded-2xl border border-garis bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sampul-muda text-sampul">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-tinta">Profil Saya</h1>
              <p className="mt-0.5 text-xs text-tinta-2">
                Masuk sebagai <strong className="font-mono text-tinta">{user.username}</strong>
                {!isMember && ' · Petugas Perpustakaan'}
              </p>
            </div>
          </div>

          {isMember && (
            <div className="text-right">
              <div className="text-xs text-tinta-2">Skor Kredit</div>
              <div className="font-mono text-xl font-bold tabular-nums text-sampul">
                {user.skor}
              </div>
              <div className="text-[11px] font-semibold text-tinta-2">
                Kuota maks {kuotaMaks} buku
              </div>
            </div>
          )}
        </header>

        <ProfilForms user={user} />
      </main>

      {isMember && <MemberBottomNav aktif="profil" jumlahKeranjang={jumlahKeranjang} />}
    </div>
  );
}
