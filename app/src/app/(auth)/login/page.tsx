'use client';

import { Suspense, useActionState, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { loginAction } from '@/actions/auth';
import {
  MAX_PASSWORD_LENGTH,
  MAX_USERNAME_LENGTH,
  batasPanjangInput,
  cekPasswordRealtime,
  cekUsernameRealtime,
} from '@/lib/validasi';
import { Eye, EyeOff, BookOpen } from 'lucide-react';
import { TombolKembali } from '@/components/ui/TombolKembali';

const inputBase =
  'w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm text-tinta placeholder:text-tinta-3 focus:outline-none focus:ring-3 transition';
const inputNormal = `${inputBase} border-garis-input focus:border-sampul focus:ring-sampul/20`;
const inputError = `${inputBase} border-terlambat focus:border-terlambat focus:ring-terlambat/20`;

// Menampilkan formulir masuk akun dengan validasi real-time per kolom dan pesan status dari URL.
function LoginForm() {
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '';
  const statusNonaktif = searchParams.get('status') === 'nonaktif';

  const [state, formAction, isPending] = useActionState(loginAction, {});
  const [showPassword, setShowPassword] = useState(false);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({ username: false, password: false });
  const [errors, setErrors] = useState<{ username: string | null; password: string | null }>({
    username: null,
    password: null,
  });

  const validasiUsernameLogin = (nilai: string, cekWajib: boolean, terpotong = false) => {
    const errFormat = cekUsernameRealtime(nilai, { cekMinimal: false, terpotong });
    if (errFormat) return errFormat;
    if (cekWajib && !nilai.trim()) return 'Username wajib diisi.';
    return null;
  };

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { nilai, terpotong } = batasPanjangInput(e.target.value, MAX_USERNAME_LENGTH);
    setUsername(nilai);
    setErrors((prev) => ({
      ...prev,
      username: validasiUsernameLogin(nilai, touched.username, terpotong),
    }));
  };

  const handleUsernameBlur = () => {
    setTouched((prev) => ({ ...prev, username: true }));
    setErrors((prev) => ({
      ...prev,
      username: validasiUsernameLogin(username, true),
    }));
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { nilai, terpotong } = batasPanjangInput(e.target.value, MAX_PASSWORD_LENGTH);
    setPassword(nilai);
    setErrors((prev) => ({
      ...prev,
      password: cekPasswordRealtime(nilai, { wajibSaja: touched.password, terpotong }),
    }));
  };

  const handlePasswordBlur = () => {
    setTouched((prev) => ({ ...prev, password: true }));
    setErrors((prev) => ({
      ...prev,
      password: cekPasswordRealtime(password, { wajibSaja: true }),
    }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const errUser = validasiUsernameLogin(username, true);
    const errPass = cekPasswordRealtime(password, { wajibSaja: true });
    setTouched({ username: true, password: true });
    setErrors({ username: errUser, password: errPass });
    if (errUser || errPass) {
      e.preventDefault();
    }
  };

  return (
    <div className="p-6 sm:p-8 flex flex-col gap-6">
      <TombolKembali fallback="/" />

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

      <form action={formAction} onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <input type="hidden" name="redirect" value={redirect} />

        <div className="flex flex-col gap-1">
          <label htmlFor="username" className="text-sm font-semibold">Username</label>
          <input
            id="username"
            type="text"
            name="username"
            required
            autoFocus
            autoComplete="username"
            value={username}
            onChange={handleUsernameChange}
            onBlur={handleUsernameBlur}
            aria-invalid={Boolean(errors.username)}
            className={errors.username ? inputError : inputNormal}
          />
          {errors.username && (
            <p role="alert" className="text-xs text-terlambat">
              {errors.username}
            </p>
          )}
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
              value={password}
              onChange={handlePasswordChange}
              onBlur={handlePasswordBlur}
              aria-invalid={Boolean(errors.password)}
              className={`${errors.password ? inputError : inputNormal} pr-12`}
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
          {errors.password && (
            <p role="alert" className="text-xs text-terlambat">
              {errors.password}
            </p>
          )}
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

// Halaman masuk akun publik dengan pembungkus Suspense.
export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-tinta-2">Memuat…</div>}>
      <LoginForm />
    </Suspense>
  );
}
