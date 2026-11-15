'use client';

import { useActionState, useState } from 'react';
import type { ActionState } from '@/actions/auth';
import {
  tambahPetugasAction,
  resetPasswordPetugasAction,
  ubahStatusPetugasAction,
} from '@/actions/pengguna';
import { Pengguna } from '@/types/database';
import { UserPlus, KeyRound } from 'lucide-react';

const INITIAL_STATE: ActionState = {};

export default function KelolaPetugasClient({
  daftarPetugas,
  idPetugasAktif,
}: {
  daftarPetugas: Pengguna[];
  idPetugasAktif: number;
}) {
  const [targetResetId, setTargetResetId] = useState<number | null>(null);

  const [tambahState, tambahAction, tambahPending] = useActionState(
    tambahPetugasAction,
    INITIAL_STATE
  );
  const [resetState, resetAction, resetPending] = useActionState(
    async (prev: ActionState, fd: FormData) => {
      const res = await resetPasswordPetugasAction(prev, fd);
      if (res.success) setTargetResetId(null);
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

  return (
    <div className="flex flex-col gap-6">
      <form
        action={tambahAction}
        className="bg-white p-6 rounded-2xl border border-[#E4DED6] flex flex-col gap-4"
      >
        <div className="flex items-center gap-2 text-base font-semibold text-[#261C15]">
          <UserPlus className="w-5 h-5 text-[#5C3D2E]" />
          <h2>Tambah Akun Petugas</h2>
        </div>

        {tambahState?.error && (
          <div className="p-3 rounded-lg bg-[#FCEAEA] border border-[#F5C2C2] text-[#9E2A2B] text-xs font-medium">
            {tambahState.error}
          </div>
        )}
        {tambahState?.success && (
          <div className="p-3 rounded-lg bg-[#E6F3EC] border border-[#BCE2CD] text-[#2D5A43] text-xs font-medium">
            {tambahState.message}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="p-username" className="text-xs font-semibold text-[#261C15]">
              Username *
            </label>
            <input
              id="p-username"
              name="username"
              type="text"
              required
              placeholder="Contoh: siti_petugas"
              className="min-h-[44px] px-3 rounded-lg border border-[#9A8C7C] bg-[#FFFFFF] text-sm text-[#261C15] focus:outline-none focus:border-[#5C3D2E]"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="p-hp" className="text-xs font-semibold text-[#261C15]">
              Nomor HP *
            </label>
            <input
              id="p-hp"
              name="no_hp"
              type="tel"
              required
              placeholder="081234567890"
              className="min-h-[44px] px-3 rounded-lg border border-[#9A8C7C] bg-[#FFFFFF] text-sm text-[#261C15] font-mono tabular-nums focus:outline-none focus:border-[#5C3D2E]"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="p-email" className="text-xs font-semibold text-[#261C15]">
              Email (Opsional)
            </label>
            <input
              id="p-email"
              name="email"
              type="email"
              placeholder="petugas@example.com"
              className="min-h-[44px] px-3 rounded-lg border border-[#9A8C7C] bg-[#FFFFFF] text-sm text-[#261C15] focus:outline-none focus:border-[#5C3D2E]"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="p-sandi" className="text-xs font-semibold text-[#261C15]">
              Kata Sandi Sementara (Min. 8 Karakter) *
            </label>
            <input
              id="p-sandi"
              name="password_sementara"
              type="text"
              required
              minLength={8}
              placeholder="petugas2026"
              className="min-h-[44px] px-3 rounded-lg border border-[#9A8C7C] bg-[#FFFFFF] text-sm text-[#261C15] font-mono focus:outline-none focus:border-[#5C3D2E]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={tambahPending}
          className="self-start min-h-[44px] px-5 rounded-xl bg-[#5C3D2E] hover:bg-[#3E271D] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
        >
          {tambahPending ? 'Menyimpan...' : 'Buat Akun Petugas'}
        </button>
      </form>

      {pesanError && (
        <div className="p-3 rounded-lg bg-[#FCEAEA] border border-[#F5C2C2] text-[#9E2A2B] text-xs font-medium">
          {pesanError}
        </div>
      )}
      {pesanSukses && (
        <div className="p-3 rounded-lg bg-[#E6F3EC] border border-[#BCE2CD] text-[#2D5A43] text-xs font-medium">
          {pesanSukses}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-[#E4DED6] overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="bg-[#EFE7DA] text-[#261C15] text-xs font-semibold">
              <th className="p-3">Username</th>
              <th className="p-3">No. HP</th>
              <th className="p-3">Status</th>
              <th className="p-3">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4DED6]">
            {daftarPetugas.map((item) => {
              const adalahDiriSendiri = item.id_pengguna === idPetugasAktif;
              return (
                <tr key={item.id_pengguna} className="align-top">
                  <td className="p-3">
                    <div className="font-mono font-semibold text-[#261C15]">
                      {item.username}
                      {adalahDiriSendiri && (
                        <span className="ml-2 text-[11px] font-sans px-2 py-0.5 rounded-lg bg-[#EFE7DA] text-[#5C3D2E]">
                          Anda
                        </span>
                      )}
                    </div>
                    {item.email && (
                      <div className="text-xs text-[#66584E] mt-0.5">{item.email}</div>
                    )}
                    {item.wajib_ganti_password === 1 && (
                      <div className="text-[11px] text-[#945610] mt-1 font-medium">
                        Memakai sandi sementara
                      </div>
                    )}
                  </td>
                  <td className="p-3 font-mono tabular-nums text-xs">{item.no_hp}</td>
                  <td className="p-3">
                    <span
                      className={`inline-block text-[11px] font-semibold px-2 py-1 rounded-lg ${
                        item.status === 'aktif'
                          ? 'bg-[#E6F3EC] text-[#2D5A43]'
                          : 'bg-[#FCEAEA] text-[#9E2A2B]'
                      }`}
                    >
                      {item.status === 'aktif' ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="p-3">
                    {adalahDiriSendiri ? (
                      <span className="text-xs text-[#66584E]">Kelola di Profil</span>
                    ) : (
                      <div className="flex flex-col gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setTargetResetId(
                                targetResetId === item.id_pengguna ? null : item.id_pengguna
                              )
                            }
                            className="inline-flex items-center gap-1 min-h-[44px] px-3 rounded-lg border border-[#9A8C7C] text-xs font-semibold text-[#261C15] hover:bg-[#EFE7DA] cursor-pointer"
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
                                  ? 'bg-[#FCEAEA] text-[#9E2A2B] hover:bg-[#F8D7D7]'
                                  : 'bg-[#E6F3EC] text-[#2D5A43] hover:bg-[#D4EBDD]'
                              }`}
                            >
                              {item.status === 'aktif' ? 'Nonaktifkan' : 'Aktifkan'}
                            </button>
                          </form>
                        </div>

                        {targetResetId === item.id_pengguna && (
                          <form action={resetAction} className="flex flex-wrap items-center gap-2 pt-1">
                            <input type="hidden" name="id_pengguna" value={item.id_pengguna} />
                            <input
                              type="text"
                              name="password_sementara"
                              required
                              minLength={8}
                              placeholder="Sandi sementara (min. 8)"
                              className="min-h-[44px] px-2.5 rounded-lg border border-[#9A8C7C] bg-[#FFFFFF] text-xs font-mono"
                            />
                            <button
                              type="submit"
                              disabled={resetPending}
                              className="min-h-[44px] px-3 rounded-lg bg-[#5C3D2E] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                            >
                              {resetPending ? '...' : 'Simpan'}
                            </button>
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
