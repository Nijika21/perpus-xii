'use client';

import { useActionState, useState } from 'react';
import { ubahProfilAction, ubahPasswordMandiriAction } from '@/actions/pengguna';
import { Pengguna } from '@/types/database';
import { Eye, EyeOff } from 'lucide-react';

// Menampilkan formulir ubah profil dan ganti kata sandi mandiri pengguna.
export default function ProfilForms({ user }: { user: Pengguna }) {
  const [profilState, profilAction, profilPending] = useActionState(ubahProfilAction, {});
  const [passState, passAction, passPending] = useActionState(ubahPasswordMandiriAction, {});
  const [showPass, setShowPass] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <form
        key={`${user.username}:${user.no_hp}:${user.email ?? ''}`}
        action={profilAction}
        className="bg-white p-6 rounded-2xl border border-garis flex flex-col gap-4"
      >
        <h2 className="text-lg font-semibold text-tinta">Data Akun</h2>

        {profilState?.error && (
          <div className="p-3 rounded-lg bg-terlambat-muda border border-terlambat/30 text-terlambat text-xs font-medium">
            {profilState.error}
          </div>
        )}
        {profilState?.success && (
          <div className="p-3 rounded-lg bg-tersedia-muda border border-tersedia/30 text-tersedia text-xs font-medium">
            {profilState.message}
          </div>
        )}

        <div className="flex flex-col gap-1">
          <label htmlFor="username" className="text-xs font-semibold text-tinta">
            Username
          </label>
          <input
            id="username"
            name="username"
            type="text"
            required
            defaultValue={user.username}
            className="w-full min-h-[44px] px-3 rounded-lg border border-garis-input bg-white text-sm text-tinta focus:outline-none focus:border-sampul"
          />
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <label htmlFor="no_hp" className="text-xs font-semibold text-tinta">
              Nomor HP / WhatsApp
            </label>
            {user.role === 'member' && (
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-lg ${
                  user.hp_terverifikasi === 1
                    ? 'bg-tersedia-muda text-tersedia'
                    : 'bg-tenggat-muda text-tenggat'
                }`}
              >
                {user.hp_terverifikasi === 1 ? 'Terverifikasi' : 'Belum Terverifikasi'}
              </span>
            )}
          </div>
          <input
            id="no_hp"
            name="no_hp"
            type="tel"
            required
            defaultValue={user.no_hp}
            className="w-full min-h-[44px] px-3 rounded-lg border border-garis-input bg-white text-sm text-tinta font-mono tabular-nums focus:outline-none focus:border-sampul"
          />
          {user.role === 'member' && (
            <span className="text-xs text-tinta-2">
              Mengubah nomor HP akan mengatur ulang status verifikasi hingga dicek di meja layanan.
            </span>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="email" className="text-xs font-semibold text-tinta">
            Email (Opsional)
          </label>
          <input
            id="email"
            name="email"
            type="email"
            defaultValue={user.email ?? ''}
            placeholder="nama@example.com"
            className="w-full min-h-[44px] px-3 rounded-lg border border-garis-input bg-white text-sm text-tinta focus:outline-none focus:border-sampul"
          />
        </div>

        <button
          type="submit"
          disabled={profilPending}
          className="min-h-[44px] px-4 rounded-xl bg-sampul hover:bg-sampul-tekan disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
        >
          {profilPending ? 'Menyimpan...' : 'Simpan Perubahan Profil'}
        </button>
      </form>

      <form action={passAction} className="bg-white p-6 rounded-2xl border border-garis flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-tinta">Ganti Kata Sandi</h2>
          <button
            type="button"
            onClick={() => setShowPass(!showPass)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-tinta-2 hover:text-sampul min-h-[44px] px-2 cursor-pointer"
          >
            {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span>{showPass ? 'Sembunyikan' : 'Lihat'}</span>
          </button>
        </div>

        {passState?.error && (
          <div className="p-3 rounded-lg bg-terlambat-muda border border-terlambat/30 text-terlambat text-xs font-medium">
            {passState.error}
          </div>
        )}
        {passState?.success && (
          <div className="p-3 rounded-lg bg-tersedia-muda border border-tersedia/30 text-tersedia text-xs font-medium">
            {passState.message}
          </div>
        )}

        <div className="flex flex-col gap-1">
          <label htmlFor="password_lama" className="text-xs font-semibold text-tinta">
            Kata Sandi Saat Ini
          </label>
          <input
            id="password_lama"
            name="password_lama"
            type={showPass ? 'text' : 'password'}
            required
            className="w-full min-h-[44px] px-3 rounded-lg border border-garis-input bg-white text-sm text-tinta focus:outline-none focus:border-sampul"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="password_baru" className="text-xs font-semibold text-tinta">
            Kata Sandi Baru (Minimal 8 Karakter)
          </label>
          <input
            id="password_baru"
            name="password_baru"
            type={showPass ? 'text' : 'password'}
            required
            minLength={8}
            className="w-full min-h-[44px] px-3 rounded-lg border border-garis-input bg-white text-sm text-tinta focus:outline-none focus:border-sampul"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="konfirmasi_password" className="text-xs font-semibold text-tinta">
            Ulangi Kata Sandi Baru
          </label>
          <input
            id="konfirmasi_password"
            name="konfirmasi_password"
            type={showPass ? 'text' : 'password'}
            required
            minLength={8}
            className="w-full min-h-[44px] px-3 rounded-lg border border-garis-input bg-white text-sm text-tinta focus:outline-none focus:border-sampul"
          />
        </div>

        <button
          type="submit"
          disabled={passPending}
          className="min-h-[44px] px-4 rounded-xl border border-sampul text-sampul hover:bg-sampul-muda disabled:opacity-60 text-sm font-semibold cursor-pointer"
        >
          {passPending ? 'Memperbarui...' : 'Perbarui Kata Sandi'}
        </button>
      </form>
    </div>
  );
}
