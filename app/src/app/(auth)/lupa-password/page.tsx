'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { mintaResetPasswordAction } from '@/actions/auth';
import { ArrowLeft, Mail, MapPin } from 'lucide-react';

export default function LupaPasswordPage() {
  const [state, formAction, isPending] = useActionState(mintaResetPasswordAction, {});

  return (
    <div className="p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#66584E] hover:text-[#5C3D2E] min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Masuk</span>
        </Link>
      </div>

      <div>
        <h1 className="text-xl font-bold text-[#261C15]">Pemulihan Kata Sandi</h1>
        <p className="text-xs text-[#66584E] mt-1">
          Pilih jalur pemulihan sesuai data akun yang terdaftar.
        </p>
      </div>

      {state?.error && (
        <div className="p-3 rounded-lg bg-[#FCEAEA] border border-[#F5C2C2] text-[#9E2A2B] text-xs font-medium">
          {state.error}
        </div>
      )}

      {state?.success && (
        <div className="p-3 rounded-lg bg-[#E6F3EC] border border-[#BCE2CD] text-[#2D5A43] text-xs font-medium flex flex-col gap-2">
          <p>{state.message}</p>
          {state.devResetUrl && (
            <div className="p-2 rounded bg-white border border-[#BCE2CD] break-all">
              <span className="block font-semibold mb-1">Tautan Uji Lokal (Resend belum aktif):</span>
              <Link href={state.devResetUrl} className="underline text-[#5C3D2E]">
                {state.devResetUrl}
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Jalur 1: Reset Mandiri via Email */}
      <form action={formAction} className="flex flex-col gap-3 p-4 rounded-xl border border-[#E4DED6] bg-[#FFFFFF]">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#261C15]">
          <Mail className="w-4 h-4 text-[#5C3D2E]" />
          <span>Pemulihan via Email</span>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="email" className="text-xs font-semibold text-[#261C15]">
            Alamat Email Terdaftar
          </label>
          <input
            id="email"
            type="email"
            name="email"
            required
            placeholder="nama@example.com"
            className="w-full px-3 py-2.5 rounded-lg border border-[#9A8C7C] bg-white text-sm text-[#261C15] focus:outline-none focus:border-[#5C3D2E]"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full min-h-[44px] px-4 rounded-xl bg-[#5C3D2E] hover:bg-[#3E271D] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
        >
          {isPending ? 'Mengirim tautan...' : 'Kirim Tautan Atur Ulang'}
        </button>
      </form>

      {/* Jalur 2: Tanpa Email (Datang ke Perpustakaan) */}
      <div className="p-4 rounded-xl border border-[#E4DED6] bg-[#EFE7DA]/60 flex flex-col gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#261C15]">
          <MapPin className="w-4 h-4 text-[#5C3D2E]" />
          <span>Akun Tanpa Email</span>
        </div>
        <p className="text-xs text-[#66584E] leading-relaxed">
          Kunjungi meja layanan perpustakaan (Senin–Sabtu, 09.00–15.00 WIB) dengan menyebutkan username dan nomor HP terdaftar untuk mendapatkan kata sandi sementara.
        </p>
      </div>
    </div>
  );
}

