import { NextRequest, NextResponse } from 'next/server';

/**
 * Menghapus cookie sesi secara aman dari Route Handler ketika akun sudah tidak aktif atau terhapus.
 */
export async function GET(request: NextRequest) {
  const url = new URL('/login?status=nonaktif', request.url);
  const response = NextResponse.redirect(url);
  response.cookies.delete('session_token');
  return response;
}

