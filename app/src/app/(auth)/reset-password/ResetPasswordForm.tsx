'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { resetPasswordTokenAction } from '@/actions/auth';
import { Lock, Eye, EyeOff, CheckCircle2 } from 'lucide-react';

export default function ResetPasswordForm({
  token,
  username,
}: {
  token: string;
  username: string;
}) {
  const [state, formAction, isPending] = useActionState(resetPasswordTokenAction, {});
  const [showPassword, setShowPassword] = useState(false);

  if (state?.success) {
    return (
      <div className="p-4 rounded-xl bg-[#E6F3EC] border border-[#BCE2CD] text-[#2D5A43] flex flex-col items-center text-center gap-3">
        <CheckCircle2 className="w-7 h-7" />
        <p className="text-sm font-semibold">{state.message}</p>
        <Link
          href="/login"
          className="w-full min-h-[44px] flex items-center justify-center rounded-xl bg-[#5C3D2E] text-white text-sm font-semibold"
        >
          Masuk Sekarang
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="token" value={token} />

      <div className="p-3 rounded-lg bg-[#EFE7DA]/70 border border-[#DFD3C0] text-xs text-[#261C15]">
        Akun terverifikasi: <strong className="font-mono">{username}</strong>
      </div>

      {state?.error && (
        <div className="p-3 rounded-lg bg-[#FCEAEA] border border-[#F5C2C2] text-[#9E2A2B] text-xs font-medium">
          {state.error}
        </div>
      )}

      <div className="flex flex-col gap-1">
        <label htmlFor="password_baru" className="text-xs font-semibold text-[#261C15]">
          Kata Sandi Baru
        </label>
        <div className="relative flex items-center">
          <Lock className="w-4 h-4 text-[#66584E] absolute left-3 pointer-events-none" />
          <input
            id="password_baru"
            type={showPassword ? 'text' : 'password'}
            name="password_baru"
            required
            minLength={8}
            placeholder="Minimal 8 karakter"
            className="w-full pl-9 pr-11 py-2.5 rounded-lg border border-[#9A8C7C] bg-[#FFFFFF] text-sm text-[#261C15] focus:outline-none focus:border-[#5C3D2E]"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label="Tampilkan kata sandi"
            className="absolute right-2 p-2 text-[#66584E]"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="konfirmasi_password" className="text-xs font-semibold text-[#261C15]">
          Ulangi Kata Sandi Baru
        </label>
        <div className="relative flex items-center">
          <Lock className="w-4 h-4 text-[#66584E] absolute left-3 pointer-events-none" />
          <input
            id="konfirmasi_password"
            type={showPassword ? 'text' : 'password'}
            name="konfirmasi_password"
            required
            minLength={8}
            placeholder="Ketik ulang kata sandi baru"
            className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-[#9A8C7C] bg-[#FFFFFF] text-sm text-[#261C15] focus:outline-none focus:border-[#5C3D2E]"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full min-h-[44px] rounded-xl bg-[#5C3D2E] hover:bg-[#3E271D] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
      >
        {isPending ? 'Menyimpan...' : 'Simpan Kata Sandi Baru'}
      </button>
    </form>
  );
}

