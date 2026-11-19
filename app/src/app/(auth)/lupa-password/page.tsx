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
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-tinta-2 hover:text-sampul min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Masuk</span>
        </Link>
      </div>

      <div>
        <h1 className="text-xl font-bold text-tinta">Pemulihan Kata Sandi</h1>
        <p className="text-xs text-tinta-2 mt-1">
          Pilih jalur pemulihan sesuai data akun yang terdaftar.
        </p>
      </div>

      {state?.error && (
        <div className="p-3 rounded-lg bg-terlambat-muda border border-terlambat/30 text-terlambat text-xs font-medium">
          {state.error}
        </div>
      )}

      {state?.success && (
        <div className="p-3 rounded-lg bg-tersedia-muda border border-tersedia/30 text-tersedia text-xs font-medium flex flex-col gap-2">
          <p>{state.message}</p>
          {state.devResetUrl && (
            <div className="p-2 rounded bg-white border border-tersedia/30 break-all">
              <span className="block font-semibold mb-1">Tautan Uji Lokal (Resend belum aktif):</span>
              <Link href={state.devResetUrl} className="underline text-sampul">
                {state.devResetUrl}
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Jalur 1: Reset Mandiri via Email */}
      <form action={formAction} className="flex flex-col gap-3 p-4 rounded-xl border border-garis bg-white">
        <div className="flex items-center gap-2 text-sm font-semibold text-tinta">
          <Mail className="w-4 h-4 text-sampul" />
          <span>Pemulihan via Email</span>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="email" className="text-xs font-semibold text-tinta">
            Alamat Email Terdaftar
          </label>
          <input
            id="email"
            type="email"
            name="email"
            required
            placeholder="nama@example.com"
            className="w-full px-3 py-2.5 rounded-lg border border-garis-input bg-white text-sm text-tinta focus:outline-none focus:border-sampul"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full min-h-[44px] px-4 rounded-xl bg-sampul hover:bg-sampul-tekan disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
        >
          {isPending ? 'Mengirim tautan...' : 'Kirim Tautan Atur Ulang'}
        </button>
      </form>

      {/* Jalur 2: Tanpa Email (Datang ke Perpustakaan) */}
      <div className="p-4 rounded-xl border border-garis bg-katalog/60 flex flex-col gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-tinta">
          <MapPin className="w-4 h-4 text-sampul" />
          <span>Akun Tanpa Email</span>
        </div>
        <p className="text-xs text-tinta-2 leading-relaxed">
          Kunjungi meja layanan perpustakaan (Senin–Sabtu, 09.00–15.00 WIB) dengan menyebutkan username dan nomor HP terdaftar untuk mendapatkan kata sandi sementara.
        </p>
      </div>
    </div>
  );
}

