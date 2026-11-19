import { Suspense } from 'react';
import Link from 'next/link';
import { wajibLogin } from '@/lib/auth-guard';
import { logoutAction } from '@/actions/auth';
import ProfilForms from './ProfilForms';
import { ArrowLeft, LogOut } from 'lucide-react';

async function ProfilContent() {
  const user = await wajibLogin();
  const kuotaMaks = user.skor >= 50 ? 3 : 1;

  return (
    <>
      <div className="flex items-center justify-between">
        <Link
          href={user.role === 'petugas' ? '/petugas/dashboard' : '/'}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-tinta-2 hover:text-sampul min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali</span>
        </Link>

        <form action={logoutAction}>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-terlambat hover:underline min-h-[44px] px-3 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar</span>
          </button>
        </form>
      </div>

      <header className="bg-white p-6 rounded-2xl border border-garis flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-tinta">Profil Saya</h1>
          <p className="text-xs text-tinta-2 mt-1">
            Masuk sebagai <strong className="font-mono text-tinta">{user.username}</strong>
          </p>
        </div>
        {user.role === 'member' && (
          <div className="text-right">
            <div className="text-xs text-tinta-2">Skor Kredit</div>
            <div className="text-xl font-bold font-mono tabular-nums text-sampul">
              {user.skor}
            </div>
            <div className="text-[11px] font-semibold text-tinta-2">
              Kuota maks {kuotaMaks} buku
            </div>
          </div>
        )}
      </header>

      <ProfilForms user={user} />
    </>
  );
}

export default function ProfilPage() {
  return (
    <main className="min-h-screen bg-latar text-tinta p-4 sm:p-8">
      <div className="max-w-xl mx-auto flex flex-col gap-6">
        <Suspense fallback={<div className="text-sm text-tinta-2">Memuat data profil...</div>}>
          <ProfilContent />
        </Suspense>
      </div>
    </main>
  );
}
