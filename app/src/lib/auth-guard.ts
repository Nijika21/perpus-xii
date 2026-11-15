import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { AuthService } from '@/services/AuthService';
import { Pengguna } from '@/types/database';

/**
 * Memverifikasi sesi login terhadap kondisi akun terkini di database (NFR-05, FR-04).
 * Pengosongan cookie diarahkan melalui Route Handler agar aman dipanggil dari Server Component maupun Server Action.
 */
export async function wajibLogin(wajibRole?: 'member' | 'petugas'): Promise<Pengguna> {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  }

  const user = await AuthService.cariBerdasarkanId(session.id_pengguna);

  // Pastikan akun masih ada dan berstatus aktif (bukan diban/nonaktif)
  if (!user || user.status !== 'aktif') {
    redirect('/api/auth/paksa-keluar');
  }

  if (user.wajib_ganti_password === 1) {
    redirect('/ganti-password');
  }

  if (wajibRole && user.role !== wajibRole) {
    redirect(user.role === 'petugas' ? '/petugas/dashboard' : '/');
  }

  return user;
}
