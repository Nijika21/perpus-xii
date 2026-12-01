'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { daftarAction } from '@/actions/auth';
import {
  MAX_EMAIL_LENGTH,
  MAX_NO_HP_LENGTH,
  MAX_PASSWORD_LENGTH,
  MAX_USERNAME_LENGTH,
  batasPanjangInput,
  cekEmailRealtime,
  cekKonfirmasiPasswordRealtime,
  cekNoHpRealtime,
  cekPasswordRealtime,
  cekUsernameRealtime,
} from '@/lib/validasi';
import { User, Phone, Mail, Lock, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { TombolKembali } from '@/components/ui/TombolKembali';

const borderClass = (adaError: boolean) =>
  adaError
    ? 'border-terlambat focus:border-terlambat'
    : 'border-garis-input focus:border-sampul';

// Menampilkan halaman formulir pendaftaran akun anggota baru dengan validasi real-time per kolom.
export default function DaftarPage() {
  const [state, formAction, isPending] = useActionState(daftarAction, {});
  const [showPassword, setShowPassword] = useState(false);

  const [values, setValues] = useState({
    username: '',
    no_hp: '',
    email: '',
    password: '',
    konfirmasi: '',
  });

  const [touched, setTouched] = useState({
    username: false,
    no_hp: false,
    email: false,
    password: false,
    konfirmasi: false,
  });

  const [errors, setErrors] = useState<{
    username: string | null;
    no_hp: string | null;
    email: string | null;
    password: string | null;
    konfirmasi: string | null;
  }>({
    username: null,
    no_hp: null,
    email: null,
    password: null,
    konfirmasi: null,
  });

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { nilai, terpotong } = batasPanjangInput(e.target.value, MAX_USERNAME_LENGTH);
    setValues((prev) => ({ ...prev, username: nilai }));
    setErrors((prev) => ({
      ...prev,
      username: cekUsernameRealtime(nilai, { cekMinimal: touched.username, terpotong }),
    }));
  };

  const handleNoHpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { nilai, terpotong } = batasPanjangInput(e.target.value, MAX_NO_HP_LENGTH);
    setValues((prev) => ({ ...prev, no_hp: nilai }));
    setErrors((prev) => ({
      ...prev,
      no_hp: cekNoHpRealtime(nilai, { cekMinimal: touched.no_hp, terpotong }),
    }));
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { nilai, terpotong } = batasPanjangInput(e.target.value, MAX_EMAIL_LENGTH);
    setValues((prev) => ({ ...prev, email: nilai }));
    setErrors((prev) => ({
      ...prev,
      email: cekEmailRealtime(nilai, { cekFormat: touched.email, terpotong }),
    }));
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { nilai, terpotong } = batasPanjangInput(e.target.value, MAX_PASSWORD_LENGTH);
    setValues((prev) => ({ ...prev, password: nilai }));
    setErrors((prev) => ({
      ...prev,
      password: cekPasswordRealtime(nilai, { cekMinimal: touched.password, terpotong }),
      konfirmasi:
        values.konfirmasi || touched.konfirmasi
          ? cekKonfirmasiPasswordRealtime(nilai, values.konfirmasi, touched.konfirmasi)
          : null,
    }));
  };

  const handleKonfirmasiChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { nilai } = batasPanjangInput(e.target.value, MAX_PASSWORD_LENGTH);
    setValues((prev) => ({ ...prev, konfirmasi: nilai }));
    setErrors((prev) => ({
      ...prev,
      konfirmasi: cekKonfirmasiPasswordRealtime(values.password, nilai, touched.konfirmasi),
    }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const nextErrors = {
      username: cekUsernameRealtime(values.username, { cekMinimal: true }),
      no_hp: cekNoHpRealtime(values.no_hp, { cekMinimal: true }),
      email: cekEmailRealtime(values.email, { cekFormat: true }),
      password: cekPasswordRealtime(values.password, { cekMinimal: true }),
      konfirmasi: cekKonfirmasiPasswordRealtime(values.password, values.konfirmasi, true),
    };
    setTouched({
      username: true,
      no_hp: true,
      email: true,
      password: true,
      konfirmasi: true,
    });
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) {
      e.preventDefault();
    }
  };

  return (
    <div className="p-6 sm:p-8 flex flex-col gap-5">
      <TombolKembali fallback="/login" />

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-tinta">Pendaftaran Anggota</h1>
        <p className="text-xs text-tinta-2 mt-1">
          Lengkapi identitas dasar untuk mulai meminjam koleksi buku.
        </p>
      </div>

      {state?.success ? (
        <div className="p-4 rounded-xl bg-tersedia-muda border border-tersedia/30 text-tersedia flex flex-col items-center text-center gap-2">
          <CheckCircle2 className="w-8 h-8 text-tersedia" />
          <div className="text-sm font-semibold">{state.message}</div>
          <Link
            href="/login"
            className="mt-2 w-full min-h-[44px] flex items-center justify-center px-4 rounded-xl bg-tersedia hover:opacity-90 text-white text-xs font-semibold transition"
          >
            Masuk Sekarang
          </Link>
        </div>
      ) : (
        <>
          {state?.error && (
            <div role="alert" className="p-3 rounded-lg bg-terlambat-muda border border-terlambat/30 text-terlambat text-xs font-medium leading-relaxed">
              {state.error}
            </div>
          )}

          <form action={formAction} onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="username" className="text-xs font-semibold text-tinta">
                Username *
              </label>
              <div className="relative flex items-center">
                <User className="w-4 h-4 text-tinta-2 absolute left-3.5 pointer-events-none" />
                <input
                  id="username"
                  type="text"
                  name="username"
                  required
                  autoComplete="username"
                  placeholder="budi_santoso"
                  value={values.username}
                  onChange={handleUsernameChange}
                  onBlur={() => {
                    setTouched((prev) => ({ ...prev, username: true }));
                    setErrors((prev) => ({
                      ...prev,
                      username: cekUsernameRealtime(values.username, { cekMinimal: true }),
                    }));
                  }}
                  aria-invalid={Boolean(errors.username)}
                  className={`w-full min-h-[44px] pl-10 pr-3 rounded-lg border bg-white text-sm text-tinta placeholder:text-tinta-3 focus:outline-none ${borderClass(Boolean(errors.username))}`}
                />
              </div>
              {errors.username && (
                <p role="alert" className="text-xs text-terlambat">
                  {errors.username}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="no_hp" className="text-xs font-semibold text-tinta">
                Nomor HP / WhatsApp *
              </label>
              <div className="relative flex items-center">
                <Phone className="w-4 h-4 text-tinta-2 absolute left-3.5 pointer-events-none" />
                <input
                  id="no_hp"
                  type="tel"
                  inputMode="numeric"
                  name="no_hp"
                  required
                  autoComplete="tel"
                  placeholder="081234567890"
                  value={values.no_hp}
                  onChange={handleNoHpChange}
                  onBlur={() => {
                    setTouched((prev) => ({ ...prev, no_hp: true }));
                    setErrors((prev) => ({
                      ...prev,
                      no_hp: cekNoHpRealtime(values.no_hp, { cekMinimal: true }),
                    }));
                  }}
                  aria-invalid={Boolean(errors.no_hp)}
                  className={`w-full min-h-[44px] pl-10 pr-3 rounded-lg border bg-white text-sm font-mono tabular-nums text-tinta placeholder:text-tinta-3 focus:outline-none ${borderClass(Boolean(errors.no_hp))}`}
                />
              </div>
              {errors.no_hp ? (
                <p role="alert" className="text-xs text-terlambat">
                  {errors.no_hp}
                </p>
              ) : (
                <span className="text-xs text-tinta-2">
                  Diverifikasi petugas saat pengambilan buku pertama.
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="email" className="text-xs font-semibold text-tinta">
                Email (Opsional)
              </label>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-tinta-2 absolute left-3.5 pointer-events-none" />
                <input
                  id="email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="nama@example.com"
                  value={values.email}
                  onChange={handleEmailChange}
                  onBlur={() => {
                    setTouched((prev) => ({ ...prev, email: true }));
                    setErrors((prev) => ({
                      ...prev,
                      email: cekEmailRealtime(values.email, { cekFormat: true }),
                    }));
                  }}
                  aria-invalid={Boolean(errors.email)}
                  className={`w-full min-h-[44px] pl-10 pr-3 rounded-lg border bg-white text-sm text-tinta placeholder:text-tinta-3 focus:outline-none ${borderClass(Boolean(errors.email))}`}
                />
              </div>
              {errors.email && (
                <p role="alert" className="text-xs text-terlambat">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="password" className="text-xs font-semibold text-tinta">
                  Kata Sandi *
                </label>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-tinta-2 absolute left-3 pointer-events-none" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    required
                    autoComplete="new-password"
                    placeholder="Masukkan sandi"
                    value={values.password}
                    onChange={handlePasswordChange}
                    onBlur={() => {
                      setTouched((prev) => ({ ...prev, password: true }));
                      setErrors((prev) => ({
                        ...prev,
                        password: cekPasswordRealtime(values.password, { cekMinimal: true }),
                      }));
                    }}
                    aria-invalid={Boolean(errors.password)}
                    className={`w-full min-h-[44px] pl-9 pr-9 rounded-lg border bg-white text-sm text-tinta placeholder:text-tinta-3 focus:outline-none ${borderClass(Boolean(errors.password))}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Tampilkan atau sembunyikan kata sandi"
                    className="absolute right-1.5 min-h-[44px] px-1.5 text-tinta-2 hover:text-sampul inline-flex items-center cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
                {errors.password && (
                  <p role="alert" className="text-xs text-terlambat">
                    {errors.password}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="konfirmasi_password" className="text-xs font-semibold text-tinta">
                  Ulangi Sandi *
                </label>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-tinta-2 absolute left-3 pointer-events-none" />
                  <input
                    id="konfirmasi_password"
                    type={showPassword ? 'text' : 'password'}
                    name="konfirmasi_password"
                    required
                    autoComplete="new-password"
                    placeholder="Ulangi sandi"
                    value={values.konfirmasi}
                    onChange={handleKonfirmasiChange}
                    onBlur={() => {
                      setTouched((prev) => ({ ...prev, konfirmasi: true }));
                      setErrors((prev) => ({
                        ...prev,
                        konfirmasi: cekKonfirmasiPasswordRealtime(
                          values.password,
                          values.konfirmasi,
                          true
                        ),
                      }));
                    }}
                    aria-invalid={Boolean(errors.konfirmasi)}
                    className={`w-full min-h-[44px] pl-9 pr-3 rounded-lg border bg-white text-sm text-tinta placeholder:text-tinta-3 focus:outline-none ${borderClass(Boolean(errors.konfirmasi))}`}
                  />
                </div>
                {errors.konfirmasi && (
                  <p role="alert" className="text-xs text-terlambat">
                    {errors.konfirmasi}
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full min-h-[44px] mt-2 px-4 rounded-xl bg-sampul hover:bg-sampul-tekan disabled:opacity-60 text-white font-semibold text-sm transition cursor-pointer"
            >
              {isPending ? 'Mendaftarkan akun...' : 'Buat Akun Anggota'}
            </button>
          </form>

          <p className="text-xs text-tinta-2 text-center leading-relaxed">
            Dengan mendaftar, Anda menyetujui{' '}
            <Link href="/aturan" className="font-semibold text-sampul underline">
              Syarat &amp; Ketentuan Layanan Perpustakaan
            </Link>
            .
          </p>
        </>
      )}
    </div>
  );
}
