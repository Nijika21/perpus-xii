import Link from 'next/link';
import { ArrowLeft, LogOut } from 'lucide-react';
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
      {isMember && (
        <MemberHeader
          session={buatPayloadSesi(user)}
          jumlahKeranjang={jumlahKeranjang}
          aktif="profil"
        />
      )}

      <main className={`mx-auto max-w-xl space-y-6 p-4 sm:p-8 ${isMember ? 'pb-24 sm:pb-12' : ''}`}>
        {!isMember && (
          <div className="flex items-center justify-between">
            <Link
              href="/petugas/dashboard"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-tinta-2 hover:text-sampul"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Kembali ke Panel Petugas</span>
            </Link>

            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 px-3 text-sm font-semibold text-terlambat hover:underline"
              >
                <LogOut className="h-4 w-4" />
                <span>Keluar</span>
              </button>
            </form>
          </div>
        )}

        <header className="flex items-center justify-between gap-4 rounded-2xl border border-garis bg-white p-6">
          <div>
            <h1 className="text-2xl font-bold text-tinta">Profil Saya</h1>
            <p className="mt-1 text-xs text-tinta-2">
              Masuk sebagai <strong className="font-mono text-tinta">{user.username}</strong>
            </p>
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
