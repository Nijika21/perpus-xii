'use client';

import { useActionState, useState } from 'react';
import type { ActionState } from '@/actions/auth';
import {
  tambahPetugasAction,
  resetPasswordPetugasAction,
  ubahStatusPetugasAction,
} from '@/actions/pengguna';
import {
  MAX_EMAIL_LENGTH,
  MAX_NO_HP_LENGTH,
  MAX_PASSWORD_LENGTH,
  MAX_USERNAME_LENGTH,
  batasPanjangInput,
  cekEmailRealtime,
  cekNoHpRealtime,
  cekPasswordRealtime,
  cekUsernameRealtime,
} from '@/lib/validasi';
import { Pengguna } from '@/types/database';
import { UserPlus, KeyRound } from 'lucide-react';

const INITIAL_STATE: ActionState = {};

const borderInput = (adaError: boolean) =>
  adaError ? 'border-terlambat focus:border-terlambat' : 'border-garis-input focus:border-sampul';

// Komponen tabel dan modal manajemen akun petugas (tambah, reset sandi, aktif/nonaktif).
export default function KelolaPetugasClient({
  daftarPetugas,
  idPetugasAktif,
}: {
  daftarPetugas: Pengguna[];
  idPetugasAktif: number;
}) {
  const [targetResetId, setTargetResetId] = useState<number | null>(null);
  const [resetPass, setResetPass] = useState('');
  const [resetTouched, setResetTouched] = useState(false);
  const [resetErr, setResetErr] = useState<string | null>(null);

  const [form, setForm] = useState({
    username: '',
    no_hp: '',
    email: '',
    password_sementara: '',
  });
  const [touched, setTouched] = useState({
    username: false,
    no_hp: false,
    email: false,
    password_sementara: false,
  });
  const [errors, setErrors] = useState<{
    username: string | null;
    no_hp: string | null;
    email: string | null;
    password_sementara: string | null;
  }>({ username: null, no_hp: null, email: null, password_sementara: null });

  const [tambahState, tambahAction, tambahPending] = useActionState(
    async (prev: ActionState, fd: FormData) => {
      const res = await tambahPetugasAction(prev, fd);
      if (res.success) {
        setForm({ username: '', no_hp: '', email: '', password_sementara: '' });
        setTouched({ username: false, no_hp: false, email: false, password_sementara: false });
        setErrors({ username: null, no_hp: null, email: null, password_sementara: null });
      }
      return res;
    },
    INITIAL_STATE
  );
  const [resetState, resetAction, resetPending] = useActionState(
    async (prev: ActionState, fd: FormData) => {
      const res = await resetPasswordPetugasAction(prev, fd);
      if (res.success) {
        setTargetResetId(null);
        setResetPass('');
        setResetTouched(false);
        setResetErr(null);
      }
      return res;
    },
    INITIAL_STATE
  );
  const [statusState, statusAction, statusPending] = useActionState(
    ubahStatusPetugasAction,
    INITIAL_STATE
  );

  const pesanError = resetState?.error || statusState?.error;
  const pesanSukses = resetState?.message || statusState?.message;

  const handleTambahSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const nextErrors = {
      username: cekUsernameRealtime(form.username, { cekMinimal: true }),
      no_hp: cekNoHpRealtime(form.no_hp, { cekMinimal: true }),
      email: cekEmailRealtime(form.email, { cekFormat: true }),
      password_sementara: cekPasswordRealtime(form.password_sementara, { cekMinimal: true }),
    };
    setTouched({ username: true, no_hp: true, email: true, password_sementara: true });
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) {
      e.preventDefault();
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <form
        action={tambahAction}
        onSubmit={handleTambahSubmit}
        noValidate
        className="bg-white p-6 rounded-2xl border border-garis flex flex-col gap-4"
      >
        <div className="flex items-center gap-2 text-base font-semibold text-tinta">
          <UserPlus className="w-5 h-5 text-sampul" />
          <h2>Tambah Akun Petugas</h2>
        </div>

        {tambahState?.error && (
          <div role="alert" className="p-3 rounded-lg bg-terlambat-muda border border-terlambat/30 text-terlambat text-xs font-medium">
            {tambahState.error}
          </div>
        )}
        {tambahState?.success && (
          <div role="status" className="p-3 rounded-lg bg-tersedia-muda border border-tersedia/30 text-tersedia text-xs font-medium">
            {tambahState.message}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="p-username" className="text-xs font-semibold text-tinta">
              Username *
            </label>
            <input
              id="p-username"
              name="username"
              type="text"
              required
              placeholder="Contoh: siti_petugas"
              value={form.username}
              onChange={(e) => {
                const { nilai, terpotong } = batasPanjangInput(e.target.value, MAX_USERNAME_LENGTH);
                setForm((prev) => ({ ...prev, username: nilai }));
                setErrors((prev) => ({
                  ...prev,
                  username: cekUsernameRealtime(nilai, { cekMinimal: touched.username, terpotong }),
                }));
              }}
              onBlur={() => {
                setTouched((prev) => ({ ...prev, username: true }));
                setErrors((prev) => ({
                  ...prev,
                  username: cekUsernameRealtime(form.username, { cekMinimal: true }),
                }));
              }}
              aria-invalid={Boolean(errors.username)}
              className={`min-h-[44px] px-3 rounded-lg border bg-white text-sm text-tinta focus:outline-none ${borderInput(Boolean(errors.username))}`}
            />
            {errors.username && (
              <p role="alert" className="text-xs text-terlambat">
                {errors.username}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="p-hp" className="text-xs font-semibold text-tinta">
              Nomor HP *
            </label>
            <input
              id="p-hp"
              name="no_hp"
              type="tel"
              inputMode="numeric"
              required
              placeholder="081234567890"
              value={form.no_hp}
              onChange={(e) => {
                const { nilai, terpotong } = batasPanjangInput(e.target.value, MAX_NO_HP_LENGTH);
                setForm((prev) => ({ ...prev, no_hp: nilai }));
                setErrors((prev) => ({
                  ...prev,
                  no_hp: cekNoHpRealtime(nilai, { cekMinimal: touched.no_hp, terpotong }),
                }));
              }}
              onBlur={() => {
                setTouched((prev) => ({ ...prev, no_hp: true }));
                setErrors((prev) => ({
                  ...prev,
                  no_hp: cekNoHpRealtime(form.no_hp, { cekMinimal: true }),
                }));
              }}
              aria-invalid={Boolean(errors.no_hp)}
              className={`min-h-[44px] px-3 rounded-lg border bg-white text-sm text-tinta font-mono tabular-nums focus:outline-none ${borderInput(Boolean(errors.no_hp))}`}
            />
            {errors.no_hp && (
              <p role="alert" className="text-xs text-terlambat">
                {errors.no_hp}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="p-email" className="text-xs font-semibold text-tinta">
              Email (Opsional)
            </label>
            <input
              id="p-email"
              name="email"
              type="email"
              placeholder="petugas@example.com"
              value={form.email}
              onChange={(e) => {
                const { nilai, terpotong } = batasPanjangInput(e.target.value, MAX_EMAIL_LENGTH);
                setForm((prev) => ({ ...prev, email: nilai }));
                setErrors((prev) => ({
                  ...prev,
                  email: cekEmailRealtime(nilai, { cekFormat: touched.email, terpotong }),
                }));
              }}
              onBlur={() => {
                setTouched((prev) => ({ ...prev, email: true }));
                setErrors((prev) => ({
                  ...prev,
                  email: cekEmailRealtime(form.email, { cekFormat: true }),
                }));
              }}
              aria-invalid={Boolean(errors.email)}
              className={`min-h-[44px] px-3 rounded-lg border bg-white text-sm text-tinta focus:outline-none ${borderInput(Boolean(errors.email))}`}
            />
            {errors.email && (
              <p role="alert" className="text-xs text-terlambat">
                {errors.email}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="p-sandi" className="text-xs font-semibold text-tinta">
              Kata Sandi Sementara *
            </label>
            <input
              id="p-sandi"
              name="password_sementara"
              type="text"
              required
              placeholder="petugas2026"
              value={form.password_sementara}
              onChange={(e) => {
                const { nilai, terpotong } = batasPanjangInput(e.target.value, MAX_PASSWORD_LENGTH);
                setForm((prev) => ({ ...prev, password_sementara: nilai }));
                setErrors((prev) => ({
                  ...prev,
                  password_sementara: cekPasswordRealtime(nilai, {
                    cekMinimal: touched.password_sementara,
                    terpotong,
                  }),
                }));
              }}
              onBlur={() => {
                setTouched((prev) => ({ ...prev, password_sementara: true }));
                setErrors((prev) => ({
                  ...prev,
                  password_sementara: cekPasswordRealtime(form.password_sementara, {
                    cekMinimal: true,
                  }),
                }));
              }}
              aria-invalid={Boolean(errors.password_sementara)}
              className={`min-h-[44px] px-3 rounded-lg border bg-white text-sm text-tinta font-mono focus:outline-none ${borderInput(Boolean(errors.password_sementara))}`}
            />
            {errors.password_sementara && (
              <p role="alert" className="text-xs text-terlambat">
                {errors.password_sementara}
              </p>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={tambahPending}
          className="self-start min-h-[44px] px-5 rounded-xl bg-sampul hover:bg-sampul-tekan disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
        >
          {tambahPending ? 'Menyimpan...' : 'Buat Akun Petugas'}
        </button>
      </form>

      {pesanError && (
        <div className="p-3 rounded-lg bg-terlambat-muda border border-terlambat/30 text-terlambat text-xs font-medium">
          {pesanError}
        </div>
      )}
      {pesanSukses && (
        <div className="p-3 rounded-lg bg-tersedia-muda border border-tersedia/30 text-tersedia text-xs font-medium">
          {pesanSukses}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-garis overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b border-garis bg-redup text-tinta-2 text-xs font-semibold">
              <th className="px-4 py-3">Username</th>
              <th className="px-4 py-3">No. HP</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-garis">
            {daftarPetugas.map((item) => {
              const adalahDiriSendiri = item.id_pengguna === idPetugasAktif;
              return (
                <tr key={item.id_pengguna} className="align-top">
                  <td className="p-3">
                    <div className="font-mono font-semibold text-tinta">
                      {item.username}
                      {adalahDiriSendiri && (
                        <span className="ml-2 text-[11px] font-sans px-2 py-0.5 rounded-lg bg-katalog text-sampul">
                          Anda
                        </span>
                      )}
                    </div>
                    {item.email && (
                      <div className="text-xs text-tinta-2 mt-0.5">{item.email}</div>
                    )}
                    {item.wajib_ganti_password === 1 && (
                      <div className="text-[11px] text-tenggat mt-1 font-medium">
                        Memakai sandi sementara
                      </div>
                    )}
                  </td>
                  <td className="p-3 font-mono tabular-nums text-xs">{item.no_hp}</td>
                  <td className="p-3">
                    <span
                      className={`inline-block text-[11px] font-semibold px-2 py-1 rounded-lg ${
                        item.status === 'aktif'
                          ? 'bg-tersedia-muda text-tersedia'
                          : 'bg-terlambat-muda text-terlambat'
                      }`}
                    >
                      {item.status === 'aktif' ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="p-3">
                    {adalahDiriSendiri ? (
                      <span className="text-xs text-tinta-2">Kelola di Profil</span>
                    ) : (
                      <div className="flex flex-col gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setTargetResetId(
                                targetResetId === item.id_pengguna ? null : item.id_pengguna
                              );
                              setResetPass('');
                              setResetTouched(false);
                              setResetErr(null);
                            }}
                            className="inline-flex items-center gap-1 min-h-[44px] px-3 rounded-lg border border-garis-input text-xs font-semibold text-tinta hover:bg-katalog cursor-pointer"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                            <span>Reset Sandi</span>
                          </button>

                          <form action={statusAction}>
                            <input type="hidden" name="id_pengguna" value={item.id_pengguna} />
                            <input
                              type="hidden"
                              name="status_baru"
                              value={item.status === 'aktif' ? 'nonaktif' : 'aktif'}
                            />
                            <button
                              type="submit"
                              disabled={statusPending}
                              className={`min-h-[44px] px-3 rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-60 ${
                                item.status === 'aktif'
                                  ? 'bg-terlambat-muda text-terlambat hover:opacity-85'
                                  : 'bg-tersedia-muda text-tersedia hover:opacity-85'
                              }`}
                            >
                              {item.status === 'aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                            </button>
                          </form>
                        </div>

                        {targetResetId === item.id_pengguna && (
                          <form
                            action={resetAction}
                            onSubmit={(e) => {
                              const err = cekPasswordRealtime(resetPass, { cekMinimal: true });
                              setResetTouched(true);
                              setResetErr(err);
                              if (err) e.preventDefault();
                            }}
                            noValidate
                            className="flex flex-col gap-1 pt-1"
                          >
                            <div className="flex flex-wrap items-center gap-2">
                              <input type="hidden" name="id_pengguna" value={item.id_pengguna} />
                              <input
                                type="text"
                                name="password_sementara"
                                required
                                placeholder="Sandi sementara"
                                value={resetPass}
                                onChange={(e) => {
                                  const { nilai, terpotong } = batasPanjangInput(
                                    e.target.value,
                                    MAX_PASSWORD_LENGTH
                                  );
                                  setResetPass(nilai);
                                  setResetErr(
                                    cekPasswordRealtime(nilai, {
                                      cekMinimal: resetTouched,
                                      terpotong,
                                    })
                                  );
                                }}
                                onBlur={() => {
                                  setResetTouched(true);
                                  setResetErr(cekPasswordRealtime(resetPass, { cekMinimal: true }));
                                }}
                                aria-invalid={Boolean(resetErr)}
                                className={`min-h-[44px] px-2.5 rounded-lg border bg-white text-xs font-mono focus:outline-none ${borderInput(Boolean(resetErr))}`}
                              />
                              <button
                                type="submit"
                                disabled={resetPending}
                                className="min-h-[44px] px-3 rounded-lg bg-sampul text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                              >
                                {resetPending ? '...' : 'Simpan'}
                              </button>
                            </div>
                            {resetErr && (
                              <p role="alert" className="text-xs text-terlambat">
                                {resetErr}
                              </p>
                            )}
                          </form>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
