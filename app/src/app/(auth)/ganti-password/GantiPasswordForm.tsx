'use client';

import { useActionState, useState } from 'react';
import { gantiPasswordAction, logoutAction } from '@/actions/auth';
import { Lock, Eye, EyeOff, ShieldAlert, LogOut } from 'lucide-react';

// Menampilkan formulir penggantian kata sandi baru setelah reset sementara.
export default function GantiPasswordForm() {
  const [state, formAction, isPending] = useActionState(gantiPasswordAction, {});
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="p-6 sm:p-8 flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-tenggat-muda text-tenggat inline-flex items-center gap-1.5 border border-tenggat/30">
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Sandi Sementara Aktif</span>
        </span>
        <form action={logoutAction}>
          <button
            type="submit"
            className="text-xs font-semibold text-terlambat hover:opacity-80 inline-flex items-center gap-1 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </form>
      </div>

      <div>
        <h1 className="text-xl font-extrabold text-tinta">Wajib Ganti Kata Sandi</h1>
        <p className="text-xs text-tinta-2 mt-1 leading-relaxed">
          Akun Anda saat ini menggunakan kata sandi sementara atau sandi awal sistem. Demi keamanan, Anda wajib membuat kata sandi baru untuk melanjutkan.
        </p>
      </div>

      {state?.error && (
        <div className="p-3 rounded-xl bg-terlambat-muda border border-terlambat/30 text-terlambat text-xs font-medium leading-relaxed">
          {state.error}
        </div>
      )}

      <form action={formAction} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-tinta">
            Kata Sandi Baru <span className="text-red-600">*</span>
          </label>
          <div className="relative flex items-center">
            <Lock className="w-4 h-4 text-tinta-2 absolute left-3.5 pointer-events-none" />
            <input
              type={showPassword ? 'text' : 'password'}
              name="password_baru"
              required
              minLength={8}
              autoFocus
              placeholder="Minimal 8 karakter"
              className="w-full pl-10 pr-12 py-2.5 rounded-xl border border-garis-input bg-white text-sm text-tinta placeholder:text-tinta-3 focus:outline-none focus:ring-2 focus:ring-sampul/30 focus:border-sampul transition tracking-wider"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 text-tinta-2 hover:text-sampul p-1"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <span className="text-[10.5px] text-tinta-2">
            Gunakan kombinasi huruf dan angka yang mudah Anda ingat.
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-tinta">
            Ulangi Kata Sandi Baru <span className="text-red-600">*</span>
          </label>
          <div className="relative flex items-center">
            <Lock className="w-4 h-4 text-tinta-2 absolute left-3.5 pointer-events-none" />
            <input
              type={showPassword ? 'text' : 'password'}
              name="konfirmasi_password"
              required
              minLength={8}
              placeholder="Ketik ulang kata sandi baru"
              className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-garis-input bg-white text-sm text-tinta placeholder:text-tinta-3 focus:outline-none focus:ring-2 focus:ring-sampul/30 focus:border-sampul transition tracking-wider"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full mt-2 py-3 px-4 rounded-xl bg-sampul hover:bg-sampul-tekan disabled:opacity-60 text-white font-bold text-sm shadow-sm transition active:scale-[0.99] cursor-pointer"
        >
          {isPending ? 'Menyimpan kata sandi...' : 'Simpan Sandi Baru & Lanjutkan'}
        </button>
      </form>
    </div>
  );
}

