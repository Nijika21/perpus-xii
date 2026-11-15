import { Suspense } from 'react';
import Link from 'next/link';
import { connection } from 'next/server';
import { AuthService } from '@/services/AuthService';
import ResetPasswordForm from './ResetPasswordForm';
import { ArrowLeft } from 'lucide-react';

async function ResetPasswordContent({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  await connection();
  const { token = '' } = await searchParams;
  const hasil = await AuthService.validasiTokenReset(token);

  if (!hasil.valid || !hasil.username) {
    return (
      <div className="p-4 rounded-xl bg-[#FCEAEA] border border-[#F5C2C2] text-[#9E2A2B] text-xs flex flex-col gap-3">
        <p>
          Tautan atur ulang kata sandi tidak valid atau sudah kedaluwarsa (batas berlaku 30 menit).
        </p>
        <Link
          href="/lupa-password"
          className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl bg-[#5C3D2E] text-white font-semibold"
        >
          Minta Tautan Baru
        </Link>
      </div>
    );
  }

  return <ResetPasswordForm token={token} username={hasil.username} />;
}

export default function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  return (
    <div className="p-6 flex flex-col gap-4">
      <div>
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#66584E] hover:text-[#5C3D2E] min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Masuk</span>
        </Link>
        <h1 className="text-xl font-bold text-[#261C15] mt-1">Atur Ulang Kata Sandi</h1>
      </div>

      <Suspense fallback={<div className="text-xs text-[#66584E]">Memeriksa tautan...</div>}>
        <ResetPasswordContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
