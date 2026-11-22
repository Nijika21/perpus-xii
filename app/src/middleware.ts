import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { decryptSession } from '@/lib/session';

// Menyaring setiap request masuk untuk proteksi halaman member, petugas, dan wajib ganti sandi.
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('session_token')?.value;
  const session = token ? await decryptSession(token) : null;

  // 1. Pengguna sedang memiliki password sementara (wajib_ganti_password = 1)
  // Harus menyelesaikan ganti password sebelum mengakses fitur lain (FR-04, NFR-05)
  if (
    session &&
    session.wajib_ganti_password === 1 &&
    pathname !== '/ganti-password' &&
    !pathname.startsWith('/api/auth/')
  ) {
    return NextResponse.redirect(new URL('/ganti-password', request.url));
  }

  // 2. Proteksi Halaman Khusus Petugas (/petugas/*)
  if (pathname.startsWith('/petugas')) {
    if (!session) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (session.role !== 'petugas') {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  // 3. Proteksi Halaman Khusus Member Terdaftar
  const protectedMemberRoutes = ['/pinjaman-saya', '/profil', '/keranjang', '/ajukan', '/riwayat'];
  const isProtectedMember = protectedMemberRoutes.some((route) => pathname.startsWith(route));

  if (isProtectedMember) {
    if (!session) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // 4. Halaman Tamu (Guest only: /login, /daftar)
  if ((pathname === '/login' || pathname === '/daftar') && session) {
    if (session.wajib_ganti_password === 1) {
      return NextResponse.redirect(new URL('/ganti-password', request.url));
    }
    if (session.role === 'petugas') {
      return NextResponse.redirect(new URL('/petugas/dashboard', request.url));
    }
    return NextResponse.redirect(new URL('/', request.url));
  }

  // 5. Halaman /ganti-password membutuhkan sesi login (pemeriksaan status DB dilakukan oleh page.tsx)
  if (pathname === '/ganti-password' && !session) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Cocokkan semua path kecuali:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, images, assets
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
