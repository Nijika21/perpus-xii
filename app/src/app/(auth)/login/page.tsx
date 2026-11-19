'use client';

import { Suspense, useActionState, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { loginAction } from '@/actions/auth';
import { Eye, EyeOff, ArrowLeft, BookOpen } from 'lucide-react';

const inputClass =
  'w-full min-h-[44px] px-3 rounded-lg border border-garis-input bg-white text-sm text-tinta placeholder:text-tinta-3 focus:outline-none focus:border-sampul focus:ring-3 focus:ring-sampul/20 transition';

function LoginForm() {
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '';
  const statusNonaktif = searchParams.get('status') === 'nonaktif';

  const [state, formAction, isPending] = useActionState(loginAction, {});
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="p-6 sm:p-8 flex flex-col gap-6">
      <Link
        href="/"
        className="inline-flex min-h-[44px] items-center gap-1 self-start text-sm font-medium text-tinta-2 hover:text-sampul"
      >
        <ArrowLeft className="w-4 h-4" />
        Katalog
      </Link>

      <div className="flex flex-col gap-3">
        <div className="w-10 h-10 rounded-xl bg-sampul text-white flex items-center justify-center">
          <BookOpen className="w-5 h-5" strokeWidth={1.75} />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Masuk ke Akun</h1>
      </div>

      {(state?.error || statusNonaktif) && (
        <div role="alert" className="p-3 rounded-lg bg-terlambat-muda text-terlambat text-sm">
          {state?.error || 'Sesi berakhir karena akun sedang tidak aktif.'}
        </div>
      )}

      <form action={formAction} className="flex flex-col gap-4">
        <input type="hidden" name="redirect" value={redirect} />

        <div className="flex flex-col gap-1">
          <label htmlFor="username" className="text-sm font-semibold">Username</label>
          <input id="username" type="text" name="username" required autoFocus autoComplete="username" className={inputClass} />
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex justify-between items-center">
            <label htmlFor="password" className="text-sm font-semibold">Kata sandi</label>
            <Link href="/lupa-password" className="text-xs font-semibold text-sampul hover:underline">
              Lupa kata sandi?
            </Link>
          </div>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              name="password"
              required
              autoComplete="current-password"
              className={`${inputClass} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
              className="absolute right-0 top-0 h-11 w-11 flex items-center justify-center text-tinta-2 hover:text-sampul cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full mt-2 min-h-[44px] rounded-xl bg-sampul hover:bg-sampul-tekan disabled:opacity-60 text-white font-semibold text-sm transition cursor-pointer"
        >
          {isPending ? 'Memeriksa…' : 'Masuk'}
        </button>
      </form>

      <div className="flex flex-col items-center gap-1 border-t border-garis pt-4 text-sm">
        <p className="text-tinta-2">
          Belum punya akun?{' '}
          <Link href="/daftar" className="font-semibold text-sampul hover:underline">Daftar</Link>
        </p>
        <Link href="/aturan" className="min-h-[44px] inline-flex items-center text-xs text-tinta-2 hover:text-sampul hover:underline">
          Aturan &amp; Jam Buka
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-tinta-2">Memuat…</div>}>
      <LoginForm />
    </Suspense>
  );
}
