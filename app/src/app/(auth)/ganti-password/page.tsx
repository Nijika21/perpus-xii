import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { AuthService } from '@/services/AuthService';
import GantiPasswordForm from './GantiPasswordForm';

// Memeriksa sesi dan menampilkan formulir ganti kata sandi wajib.
async function GantiPasswordKonten() {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  const user = await AuthService.cariBerdasarkanId(session.id_pengguna);
  if (!user || user.status !== 'aktif') {
    redirect('/api/auth/paksa-keluar');
  }

  if (user.wajib_ganti_password === 0) {
    redirect(user.role === 'petugas' ? '/petugas/dashboard' : '/');
  }

  return <GantiPasswordForm />;
}

// Halaman ganti kata sandi wajib dengan pembungkus Suspense.
export default function GantiPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-xs text-tinta-2">
          Memeriksa status akun...
        </div>
      }
    >
      <GantiPasswordKonten />
    </Suspense>
  );
}
