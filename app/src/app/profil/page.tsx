import Link from 'next/link';
import { BookOpen } from 'lucide-react';
import { wajibLogin } from '@/lib/auth-guard';
import { buatPayloadSesi } from '@/lib/session';
import { hitungKuotaMaks } from '@/lib/tanggal';
import { PengajuanService } from '@/services/PengajuanService';
import { MemberBottomNav, MemberHeader } from '@/components/member/MemberNav';
import { TombolKembali } from '@/components/ui/TombolKembali';
import ProfilForms from './ProfilForms';

// Halaman profil pengguna untuk melihat skor/kuota serta mengubah data akun dan sandi
export default async function ProfilPage() {
  const user = await wajibLogin();
  const isMember = user.role === 'member';
  const kuotaMaks = hitungKuotaMaks(user.skor);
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
        <div className="flex items-center gap-2">
          <TombolKembali fallback={isMember ? '/' : '/petugas/dashboard'} />
          {!isMember && (
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-garis bg-white px-4 text-sm font-medium text-tinta hover:bg-redup"
            >
              <BookOpen className="h-4 w-4 text-sampul" />
              <span>Katalog</span>
            </Link>
          )}
        </div>

        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-garis bg-white p-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-tinta">Profil Saya</h1>
            <p className="mt-1 text-xs text-tinta-2">
              Masuk sebagai <strong className="font-mono text-tinta">{user.username}</strong>
              {!isMember && ' · Petugas Perpustakaan'}
            </p>
          </div>

          {isMember && (
            <div className="shrink-0 text-left sm:text-right">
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
