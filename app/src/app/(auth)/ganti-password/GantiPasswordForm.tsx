'use client';

import { useActionState, useState } from 'react';
import { gantiPasswordAction, logoutAction } from '@/actions/auth';
import {
  MAX_PASSWORD_LENGTH,
  batasPanjangInput,
  cekKonfirmasiPasswordRealtime,
  cekPasswordRealtime,
} from '@/lib/validasi';
import { Lock, Eye, EyeOff, ShieldAlert, LogOut } from 'lucide-react';

const borderClass = (adaError: boolean) =>
  adaError
    ? 'border-terlambat focus:border-terlambat focus:ring-terlambat/20'
    : 'border-garis-input focus:border-sampul focus:ring-sampul/30';

// Menampilkan formulir penggantian kata sandi baru setelah reset sementara.
export default function GantiPasswordForm() {
  const [state, formAction, isPending] = useActionState(gantiPasswordAction, {});
  const [showPassword, setShowPassword] = useState(false);

  const [passwordBaru, setPasswordBaru] = useState('');
  const [konfirmasi, setKonfirmasi] = useState('');
  const [touched, setTouched] = useState({ passwordBaru: false, konfirmasi: false });
  const [errors, setErrors] = useState<{ passwordBaru: string | null; konfirmasi: string | null }>({
    passwordBaru: null,
    konfirmasi: null,
  });

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { nilai, terpotong } = batasPanjangInput(e.target.value, MAX_PASSWORD_LENGTH);
    setPasswordBaru(nilai);
    setErrors((prev) => ({
      ...prev,
      passwordBaru: cekPasswordRealtime(nilai, { cekMinimal: touched.passwordBaru, terpotong }),
      konfirmasi:
        konfirmasi || touched.konfirmasi
          ? cekKonfirmasiPasswordRealtime(nilai, konfirmasi, touched.konfirmasi)
          : null,
    }));
  };

  const handleKonfirmasiChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { nilai } = batasPanjangInput(e.target.value, MAX_PASSWORD_LENGTH);
    setKonfirmasi(nilai);
    setErrors((prev) => ({
      ...prev,
      konfirmasi: cekKonfirmasiPasswordRealtime(passwordBaru, nilai, touched.konfirmasi),
    }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const errPass = cekPasswordRealtime(passwordBaru, { cekMinimal: true });
    const errKonf = cekKonfirmasiPasswordRealtime(passwordBaru, konfirmasi, true);
    setTouched({ passwordBaru: true, konfirmasi: true });
    setErrors({ passwordBaru: errPass, konfirmasi: errKonf });
    if (errPass || errKonf) {
      e.preventDefault();
    }
  };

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
        <div role="alert" className="p-3 rounded-xl bg-terlambat-muda border border-terlambat/30 text-terlambat text-xs font-medium leading-relaxed">
          {state.error}
        </div>
      )}

      <form action={formAction} onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="password_baru" className="text-xs font-bold text-tinta">
            Kata Sandi Baru <span className="text-terlambat">*</span>
          </label>
          <div className="relative flex items-center">
            <Lock className="w-4 h-4 text-tinta-2 absolute left-3.5 pointer-events-none" />
            <input
              id="password_baru"
              type={showPassword ? 'text' : 'password'}
              name="password_baru"
              required
              autoFocus
              autoComplete="new-password"
              placeholder="Masukkan kata sandi baru"
              value={passwordBaru}
              onChange={handlePasswordChange}
              onBlur={() => {
                setTouched((prev) => ({ ...prev, passwordBaru: true }));
                setErrors((prev) => ({
                  ...prev,
                  passwordBaru: cekPasswordRealtime(passwordBaru, { cekMinimal: true }),
                }));
              }}
              aria-invalid={Boolean(errors.passwordBaru)}
              className={`w-full min-h-[44px] pl-10 pr-12 py-2.5 rounded-xl border bg-white text-sm text-tinta placeholder:text-tinta-3 focus:outline-none focus:ring-2 transition tracking-wider ${borderClass(Boolean(errors.passwordBaru))}`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
              className="absolute right-3 text-tinta-2 hover:text-sampul p-1 cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.passwordBaru && (
            <p role="alert" className="text-xs text-terlambat">
              {errors.passwordBaru}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="konfirmasi_password" className="text-xs font-bold text-tinta">
            Ulangi Kata Sandi Baru <span className="text-terlambat">*</span>
          </label>
          <div className="relative flex items-center">
            <Lock className="w-4 h-4 text-tinta-2 absolute left-3.5 pointer-events-none" />
            <input
              id="konfirmasi_password"
              type={showPassword ? 'text' : 'password'}
              name="konfirmasi_password"
              required
              autoComplete="new-password"
              placeholder="Ketik ulang kata sandi baru"
              value={konfirmasi}
              onChange={handleKonfirmasiChange}
              onBlur={() => {
                setTouched((prev) => ({ ...prev, konfirmasi: true }));
                setErrors((prev) => ({
                  ...prev,
                  konfirmasi: cekKonfirmasiPasswordRealtime(passwordBaru, konfirmasi, true),
                }));
              }}
              aria-invalid={Boolean(errors.konfirmasi)}
              className={`w-full min-h-[44px] pl-10 pr-3 py-2.5 rounded-xl border bg-white text-sm text-tinta placeholder:text-tinta-3 focus:outline-none focus:ring-2 transition tracking-wider ${borderClass(Boolean(errors.konfirmasi))}`}
            />
          </div>
          {errors.konfirmasi && (
            <p role="alert" className="text-xs text-terlambat">
              {errors.konfirmasi}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full min-h-[44px] mt-2 py-3 px-4 rounded-xl bg-sampul hover:bg-sampul-tekan disabled:opacity-60 text-white font-bold text-sm shadow-sm transition active:scale-[0.99] cursor-pointer"
        >
          {isPending ? 'Menyimpan kata sandi...' : 'Simpan Sandi Baru & Lanjutkan'}
        </button>
      </form>
    </div>
  );
}

