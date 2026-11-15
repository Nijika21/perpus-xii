'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { daftarAction } from '@/actions/auth';
import { ArrowLeft, User, Phone, Mail, Lock, Eye, EyeOff, CheckCircle2 } from 'lucide-react';

export default function DaftarPage() {
  const [state, formAction, isPending] = useActionState(daftarAction, {});
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="p-6 sm:p-8 flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#66584E] hover:text-[#5C3D2E] transition-colors min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Masuk</span>
        </Link>
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#261C15]">Pendaftaran Anggota</h1>
        <p className="text-xs text-[#66584E] mt-1">
          Lengkapi identitas dasar untuk mulai meminjam koleksi buku.
        </p>
      </div>

      {state?.success ? (
        <div className="p-4 rounded-xl bg-[#E6F3EC] border border-[#BCE2CD] text-[#2D5A43] flex flex-col items-center text-center gap-2">
          <CheckCircle2 className="w-8 h-8 text-[#2D5A43]" />
          <div className="text-sm font-semibold">{state.message}</div>
          <Link
            href="/login"
            className="mt-2 w-full min-h-[44px] flex items-center justify-center px-4 rounded-xl bg-[#2D5A43] hover:bg-[#234634] text-white text-xs font-semibold transition"
          >
            Masuk Sekarang
          </Link>
        </div>
      ) : (
        <>
          {state?.error && (
            <div className="p-3 rounded-lg bg-[#FCEAEA] border border-[#F5C2C2] text-[#9E2A2B] text-xs font-medium leading-relaxed">
              {state.error}
            </div>
          )}

          <form action={formAction} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="username" className="text-xs font-semibold text-[#261C15]">
                Username *
              </label>
              <div className="relative flex items-center">
                <User className="w-4 h-4 text-[#66584E] absolute left-3.5 pointer-events-none" />
                <input
                  id="username"
                  type="text"
                  name="username"
                  required
                  placeholder="budi_santoso"
                  className="w-full min-h-[44px] pl-10 pr-3 rounded-lg border border-[#9A8C7C] bg-[#FFFFFF] text-sm text-[#261C15] placeholder:text-[#7A6C61] focus:outline-none focus:border-[#5C3D2E]"
                />
              </div>
              <span className="text-xs text-[#66584E]">
                3–30 karakter (huruf kecil, angka, atau garis bawah).
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="no_hp" className="text-xs font-semibold text-[#261C15]">
                Nomor HP / WhatsApp *
              </label>
              <div className="relative flex items-center">
                <Phone className="w-4 h-4 text-[#66584E] absolute left-3.5 pointer-events-none" />
                <input
                  id="no_hp"
                  type="tel"
                  name="no_hp"
                  required
                  placeholder="081234567890"
                  className="w-full min-h-[44px] pl-10 pr-3 rounded-lg border border-[#9A8C7C] bg-[#FFFFFF] text-sm font-mono tabular-nums text-[#261C15] placeholder:text-[#7A6C61] focus:outline-none focus:border-[#5C3D2E]"
                />
              </div>
              <span className="text-xs text-[#66584E]">
                Diverifikasi petugas saat pengambilan buku pertama.
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="email" className="text-xs font-semibold text-[#261C15]">
                Email (Opsional)
              </label>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-[#66584E] absolute left-3.5 pointer-events-none" />
                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="nama@example.com"
                  className="w-full min-h-[44px] pl-10 pr-3 rounded-lg border border-[#9A8C7C] bg-[#FFFFFF] text-sm text-[#261C15] placeholder:text-[#7A6C61] focus:outline-none focus:border-[#5C3D2E]"
                />
              </div>
              <span className="text-xs text-[#66584E]">
                Digunakan untuk pemulihan kata sandi mandiri.
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="password" className="text-xs font-semibold text-[#261C15]">
                  Kata Sandi *
                </label>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-[#66584E] absolute left-3 pointer-events-none" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    required
                    minLength={8}
                    placeholder="Min. 8 karakter"
                    className="w-full min-h-[44px] pl-9 pr-9 rounded-lg border border-[#9A8C7C] bg-[#FFFFFF] text-sm text-[#261C15] placeholder:text-[#7A6C61] focus:outline-none focus:border-[#5C3D2E]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Tampilkan atau sembunyikan kata sandi"
                    className="absolute right-1.5 min-h-[44px] px-1.5 text-[#66584E] hover:text-[#5C3D2E] inline-flex items-center"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="konfirmasi_password" className="text-xs font-semibold text-[#261C15]">
                  Ulangi Sandi *
                </label>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-[#66584E] absolute left-3 pointer-events-none" />
                  <input
                    id="konfirmasi_password"
                    type={showPassword ? 'text' : 'password'}
                    name="konfirmasi_password"
                    required
                    minLength={8}
                    placeholder="Ulangi sandi"
                    className="w-full min-h-[44px] pl-9 pr-3 rounded-lg border border-[#9A8C7C] bg-[#FFFFFF] text-sm text-[#261C15] placeholder:text-[#7A6C61] focus:outline-none focus:border-[#5C3D2E]"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full min-h-[44px] mt-2 px-4 rounded-xl bg-[#5C3D2E] hover:bg-[#3E271D] disabled:opacity-60 text-white font-semibold text-sm transition cursor-pointer"
            >
              {isPending ? 'Mendaftarkan akun...' : 'Buat Akun Anggota'}
            </button>
          </form>

          <p className="text-xs text-[#66584E] text-center leading-relaxed">
            Dengan mendaftar, Anda menyetujui{' '}
            <Link href="/aturan" className="font-semibold text-[#5C3D2E] underline">
              Syarat &amp; Ketentuan Layanan Perpustakaan
            </Link>
            .
          </p>
        </>
      )}
    </div>
  );
}
