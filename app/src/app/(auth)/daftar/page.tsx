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
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-tinta-2 hover:text-sampul transition-colors min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Masuk</span>
        </Link>
      </div>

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
            <div className="p-3 rounded-lg bg-terlambat-muda border border-terlambat/30 text-terlambat text-xs font-medium leading-relaxed">
              {state.error}
            </div>
          )}

          <form action={formAction} className="flex flex-col gap-3">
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
                  placeholder="budi_santoso"
                  className="w-full min-h-[44px] pl-10 pr-3 rounded-lg border border-garis-input bg-white text-sm text-tinta placeholder:text-tinta-3 focus:outline-none focus:border-sampul"
                />
              </div>
              <span className="text-xs text-tinta-2">
                3–30 karakter (huruf kecil, angka, atau garis bawah).
              </span>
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
                  name="no_hp"
                  required
                  placeholder="081234567890"
                  className="w-full min-h-[44px] pl-10 pr-3 rounded-lg border border-garis-input bg-white text-sm font-mono tabular-nums text-tinta placeholder:text-tinta-3 focus:outline-none focus:border-sampul"
                />
              </div>
              <span className="text-xs text-tinta-2">
                Diverifikasi petugas saat pengambilan buku pertama.
              </span>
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
                  placeholder="nama@example.com"
                  className="w-full min-h-[44px] pl-10 pr-3 rounded-lg border border-garis-input bg-white text-sm text-tinta placeholder:text-tinta-3 focus:outline-none focus:border-sampul"
                />
              </div>
              <span className="text-xs text-tinta-2">
                Digunakan untuk pemulihan kata sandi mandiri.
              </span>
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
                    minLength={8}
                    placeholder="Min. 8 karakter"
                    className="w-full min-h-[44px] pl-9 pr-9 rounded-lg border border-garis-input bg-white text-sm text-tinta placeholder:text-tinta-3 focus:outline-none focus:border-sampul"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Tampilkan atau sembunyikan kata sandi"
                    className="absolute right-1.5 min-h-[44px] px-1.5 text-tinta-2 hover:text-sampul inline-flex items-center"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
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
                    minLength={8}
                    placeholder="Ulangi sandi"
                    className="w-full min-h-[44px] pl-9 pr-3 rounded-lg border border-garis-input bg-white text-sm text-tinta placeholder:text-tinta-3 focus:outline-none focus:border-sampul"
                  />
                </div>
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
