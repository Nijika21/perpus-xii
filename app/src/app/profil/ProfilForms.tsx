'use client';

import { useActionState, useState } from 'react';
import { ubahProfilAction, ubahPasswordMandiriAction } from '@/actions/pengguna';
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
import { Pengguna } from '@/types/database';
import { Eye, EyeOff } from 'lucide-react';

const borderClass = (adaError: boolean) =>
  adaError
    ? 'border-terlambat focus:border-terlambat'
    : 'border-garis-input focus:border-sampul';

// Menampilkan formulir ubah profil dan ganti kata sandi mandiri pengguna dengan validasi real-time.
export default function ProfilForms({ user }: { user: Pengguna }) {
  const [profilState, profilAction, profilPending] = useActionState(ubahProfilAction, {});
  const [passState, passAction, passPending] = useActionState(ubahPasswordMandiriAction, {});
  const [showPass, setShowPass] = useState(false);

  const [profil, setProfil] = useState({
    username: user.username,
    no_hp: user.no_hp,
    email: user.email ?? '',
  });
  const [profilTouched, setProfilTouched] = useState({
    username: false,
    no_hp: false,
    email: false,
  });
  const [profilErrors, setProfilErrors] = useState<{
    username: string | null;
    no_hp: string | null;
    email: string | null;
  }>({ username: null, no_hp: null, email: null });

  const [sandi, setSandi] = useState({
    password_lama: '',
    password_baru: '',
    konfirmasi: '',
  });
  const [sandiTouched, setSandiTouched] = useState({
    password_lama: false,
    password_baru: false,
    konfirmasi: false,
  });
  const [sandiErrors, setSandiErrors] = useState<{
    password_lama: string | null;
    password_baru: string | null;
    konfirmasi: string | null;
  }>({ password_lama: null, password_baru: null, konfirmasi: null });

  const handleProfilSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const nextErrors = {
      username: cekUsernameRealtime(profil.username, { cekMinimal: true }),
      no_hp: cekNoHpRealtime(profil.no_hp, { cekMinimal: true }),
      email: cekEmailRealtime(profil.email, { cekFormat: true }),
    };
    setProfilTouched({ username: true, no_hp: true, email: true });
    setProfilErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) {
      e.preventDefault();
    }
  };

  const handleSandiSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const nextErrors = {
      password_lama: cekPasswordRealtime(sandi.password_lama, { wajibSaja: true }),
      password_baru: cekPasswordRealtime(sandi.password_baru, { cekMinimal: true }),
      konfirmasi: cekKonfirmasiPasswordRealtime(sandi.password_baru, sandi.konfirmasi, true),
    };
    setSandiTouched({ password_lama: true, password_baru: true, konfirmasi: true });
    setSandiErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) {
      e.preventDefault();
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <form
        action={profilAction}
        onSubmit={handleProfilSubmit}
        noValidate
        className="bg-white p-6 rounded-2xl border border-garis flex flex-col gap-4"
      >
        <h2 className="text-lg font-semibold text-tinta">Data Akun</h2>

        {profilState?.error && (
          <div role="alert" className="p-3 rounded-lg bg-terlambat-muda border border-terlambat/30 text-terlambat text-xs font-medium">
            {profilState.error}
          </div>
        )}
        {profilState?.success && (
          <div role="status" className="p-3 rounded-lg bg-tersedia-muda border border-tersedia/30 text-tersedia text-xs font-medium">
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
            value={profil.username}
            onChange={(e) => {
              const { nilai, terpotong } = batasPanjangInput(e.target.value, MAX_USERNAME_LENGTH);
              setProfil((prev) => ({ ...prev, username: nilai }));
              setProfilErrors((prev) => ({
                ...prev,
                username: cekUsernameRealtime(nilai, {
                  cekMinimal: profilTouched.username,
                  terpotong,
                }),
              }));
            }}
            onBlur={() => {
              setProfilTouched((prev) => ({ ...prev, username: true }));
              setProfilErrors((prev) => ({
                ...prev,
                username: cekUsernameRealtime(profil.username, { cekMinimal: true }),
              }));
            }}
            aria-invalid={Boolean(profilErrors.username)}
            className={`w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm text-tinta focus:outline-none ${borderClass(Boolean(profilErrors.username))}`}
          />
          {profilErrors.username && (
            <p role="alert" className="text-xs text-terlambat">
              {profilErrors.username}
            </p>
          )}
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
            inputMode="numeric"
            required
            value={profil.no_hp}
            onChange={(e) => {
              const { nilai, terpotong } = batasPanjangInput(e.target.value, MAX_NO_HP_LENGTH);
              setProfil((prev) => ({ ...prev, no_hp: nilai }));
              setProfilErrors((prev) => ({
                ...prev,
                no_hp: cekNoHpRealtime(nilai, { cekMinimal: profilTouched.no_hp, terpotong }),
              }));
            }}
            onBlur={() => {
              setProfilTouched((prev) => ({ ...prev, no_hp: true }));
              setProfilErrors((prev) => ({
                ...prev,
                no_hp: cekNoHpRealtime(profil.no_hp, { cekMinimal: true }),
              }));
            }}
            aria-invalid={Boolean(profilErrors.no_hp)}
            className={`w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm text-tinta font-mono tabular-nums focus:outline-none ${borderClass(Boolean(profilErrors.no_hp))}`}
          />
          {profilErrors.no_hp ? (
            <p role="alert" className="text-xs text-terlambat">
              {profilErrors.no_hp}
            </p>
          ) : (
            user.role === 'member' && (
              <span className="text-xs text-tinta-2">
                Mengubah nomor HP akan mengatur ulang status verifikasi hingga dicek di meja layanan.
              </span>
            )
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
            value={profil.email}
            onChange={(e) => {
              const { nilai, terpotong } = batasPanjangInput(e.target.value, MAX_EMAIL_LENGTH);
              setProfil((prev) => ({ ...prev, email: nilai }));
              setProfilErrors((prev) => ({
                ...prev,
                email: cekEmailRealtime(nilai, { cekFormat: profilTouched.email, terpotong }),
              }));
            }}
            onBlur={() => {
              setProfilTouched((prev) => ({ ...prev, email: true }));
              setProfilErrors((prev) => ({
                ...prev,
                email: cekEmailRealtime(profil.email, { cekFormat: true }),
              }));
            }}
            aria-invalid={Boolean(profilErrors.email)}
            placeholder="nama@example.com"
            className={`w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm text-tinta focus:outline-none ${borderClass(Boolean(profilErrors.email))}`}
          />
          {profilErrors.email && (
            <p role="alert" className="text-xs text-terlambat">
              {profilErrors.email}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={profilPending}
          className="min-h-[44px] px-4 rounded-xl bg-sampul hover:bg-sampul-tekan disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
        >
          {profilPending ? 'Menyimpan...' : 'Simpan Perubahan Profil'}
        </button>
      </form>

      <form
        action={passAction}
        onSubmit={handleSandiSubmit}
        noValidate
        className="bg-white p-6 rounded-2xl border border-garis flex flex-col gap-4"
      >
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
          <div role="alert" className="p-3 rounded-lg bg-terlambat-muda border border-terlambat/30 text-terlambat text-xs font-medium">
            {passState.error}
          </div>
        )}
        {passState?.success && (
          <div role="status" className="p-3 rounded-lg bg-tersedia-muda border border-tersedia/30 text-tersedia text-xs font-medium">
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
            value={sandi.password_lama}
            onChange={(e) => {
              const { nilai, terpotong } = batasPanjangInput(e.target.value, MAX_PASSWORD_LENGTH);
              setSandi((prev) => ({ ...prev, password_lama: nilai }));
              setSandiErrors((prev) => ({
                ...prev,
                password_lama: cekPasswordRealtime(nilai, {
                  wajibSaja: sandiTouched.password_lama,
                  terpotong,
                }),
              }));
            }}
            onBlur={() => {
              setSandiTouched((prev) => ({ ...prev, password_lama: true }));
              setSandiErrors((prev) => ({
                ...prev,
                password_lama: cekPasswordRealtime(sandi.password_lama, { wajibSaja: true }),
              }));
            }}
            aria-invalid={Boolean(sandiErrors.password_lama)}
            className={`w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm text-tinta focus:outline-none ${borderClass(Boolean(sandiErrors.password_lama))}`}
          />
          {sandiErrors.password_lama && (
            <p role="alert" className="text-xs text-terlambat">
              {sandiErrors.password_lama}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="password_baru" className="text-xs font-semibold text-tinta">
            Kata Sandi Baru
          </label>
          <input
            id="password_baru"
            name="password_baru"
            type={showPass ? 'text' : 'password'}
            required
            value={sandi.password_baru}
            onChange={(e) => {
              const { nilai, terpotong } = batasPanjangInput(e.target.value, MAX_PASSWORD_LENGTH);
              setSandi((prev) => ({ ...prev, password_baru: nilai }));
              setSandiErrors((prev) => ({
                ...prev,
                password_baru: cekPasswordRealtime(nilai, {
                  cekMinimal: sandiTouched.password_baru,
                  terpotong,
                }),
                konfirmasi:
                  sandi.konfirmasi || sandiTouched.konfirmasi
                    ? cekKonfirmasiPasswordRealtime(nilai, sandi.konfirmasi, sandiTouched.konfirmasi)
                    : null,
              }));
            }}
            onBlur={() => {
              setSandiTouched((prev) => ({ ...prev, password_baru: true }));
              setSandiErrors((prev) => ({
                ...prev,
                password_baru: cekPasswordRealtime(sandi.password_baru, { cekMinimal: true }),
              }));
            }}
            aria-invalid={Boolean(sandiErrors.password_baru)}
            className={`w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm text-tinta focus:outline-none ${borderClass(Boolean(sandiErrors.password_baru))}`}
          />
          {sandiErrors.password_baru && (
            <p role="alert" className="text-xs text-terlambat">
              {sandiErrors.password_baru}
            </p>
          )}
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
            value={sandi.konfirmasi}
            onChange={(e) => {
              const { nilai } = batasPanjangInput(e.target.value, MAX_PASSWORD_LENGTH);
              setSandi((prev) => ({ ...prev, konfirmasi: nilai }));
              setSandiErrors((prev) => ({
                ...prev,
                konfirmasi: cekKonfirmasiPasswordRealtime(
                  sandi.password_baru,
                  nilai,
                  sandiTouched.konfirmasi
                ),
              }));
            }}
            onBlur={() => {
              setSandiTouched((prev) => ({ ...prev, konfirmasi: true }));
              setSandiErrors((prev) => ({
                ...prev,
                konfirmasi: cekKonfirmasiPasswordRealtime(
                  sandi.password_baru,
                  sandi.konfirmasi,
                  true
                ),
              }));
            }}
            aria-invalid={Boolean(sandiErrors.konfirmasi)}
            className={`w-full min-h-[44px] px-3 rounded-lg border bg-white text-sm text-tinta focus:outline-none ${borderClass(Boolean(sandiErrors.konfirmasi))}`}
          />
          {sandiErrors.konfirmasi && (
            <p role="alert" className="text-xs text-terlambat">
              {sandiErrors.konfirmasi}
            </p>
          )}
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
