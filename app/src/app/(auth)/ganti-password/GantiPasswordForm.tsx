'use client';

import { useActionState, useState } from 'react';
import { gantiPasswordAction, logoutAction } from '@/actions/auth';
import { Lock, Eye, EyeOff, ShieldAlert, LogOut } from 'lucide-react';

export default function GantiPasswordForm() {
  const [state, formAction, isPending] = useActionState(gantiPasswordAction, {});
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="p-6 sm:p-8 flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#FDF1DC] text-[#945610] inline-flex items-center gap-1.5 border border-[#F6DDAE]">
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Sandi Sementara Aktif</span>
        </span>
        <form action={logoutAction}>
          <button
            type="submit"
            className="text-xs font-semibold text-[#9E2A2B] hover:text-[#7A1D1E] inline-flex items-center gap-1 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </form>
      </div>

      <div>
        <h1 className="text-xl font-extrabold text-[#261C15]">Wajib Ganti Kata Sandi</h1>
        <p className="text-xs text-[#66584E] mt-1 leading-relaxed">
          Akun Anda saat ini menggunakan kata sandi sementara atau sandi awal sistem. Demi keamanan, Anda wajib membuat kata sandi baru untuk melanjutkan.
        </p>
      </div>

      {state?.error && (
        <div className="p-3 rounded-xl bg-[#FCEAEA] border border-[#F5C2C2] text-[#9E2A2B] text-xs font-medium leading-relaxed">
          {state.error}
        </div>
      )}

      <form action={formAction} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-[#261C15]">
            Kata Sandi Baru <span className="text-red-600">*</span>
          </label>
          <div className="relative flex items-center">
            <Lock className="w-4 h-4 text-[#66584E] absolute left-3.5 pointer-events-none" />
            <input
              type={showPassword ? 'text' : 'password'}
              name="password_baru"
              required
              minLength={8}
              autoFocus
              placeholder="Minimal 8 karakter"
              className="w-full pl-10 pr-12 py-2.5 rounded-xl border border-[#9A8C7C] bg-[#FFFFFF] text-sm text-[#261C15] placeholder:text-[#7A6C61] focus:outline-none focus:ring-2 focus:ring-[#5C3D2E]/30 focus:border-[#5C3D2E] transition tracking-wider"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 text-[#66584E] hover:text-[#5C3D2E] p-1"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <span className="text-[10.5px] text-[#66584E]">
            Gunakan kombinasi huruf dan angka yang mudah Anda ingat.
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-[#261C15]">
            Ulangi Kata Sandi Baru <span className="text-red-600">*</span>
          </label>
          <div className="relative flex items-center">
            <Lock className="w-4 h-4 text-[#66584E] absolute left-3.5 pointer-events-none" />
            <input
              type={showPassword ? 'text' : 'password'}
              name="konfirmasi_password"
              required
              minLength={8}
              placeholder="Ketik ulang kata sandi baru"
              className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-[#9A8C7C] bg-[#FFFFFF] text-sm text-[#261C15] placeholder:text-[#7A6C61] focus:outline-none focus:ring-2 focus:ring-[#5C3D2E]/30 focus:border-[#5C3D2E] transition tracking-wider"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full mt-2 py-3 px-4 rounded-xl bg-[#5C3D2E] hover:bg-[#3E271D] disabled:opacity-60 text-white font-bold text-sm shadow-sm transition active:scale-[0.99] cursor-pointer"
        >
          {isPending ? 'Menyimpan kata sandi...' : 'Simpan Sandi Baru & Lanjutkan'}
        </button>
      </form>
    </div>
  );
}

