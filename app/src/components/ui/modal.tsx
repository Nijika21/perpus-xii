'use client';

import { useActionState } from 'react';
import { X } from 'lucide-react';
import type { ActionState } from '@/actions/auth';

const INITIAL_STATE: ActionState = {};

// Hook pembantu untuk menghubungkan Server Action dengan auto-close modal saat berhasil.
export function useModalAction(
  serverAction: (prev: ActionState, fd: FormData) => Promise<ActionState>,
  onSuccess: () => void,
  onError: (pesan: string) => void
) {
  return useActionState(async (prev: ActionState, fd: FormData) => {
    const res = await serverAction(prev, fd);
    if (res.success) {
      onSuccess();
    } else if (res.error) {
      onError(res.error);
    }
    return res;
  }, INITIAL_STATE);
}

// Dialog modal dasar dengan tombol tutup, overlay klik luar, dan dukungan tombol Escape.
export function Modal({
  title,
  subtitle,
  error,
  maxWidth = 'max-w-md',
  onClose,
  children,
}: {
  title: string;
  subtitle?: string;
  error?: string | null;
  maxWidth?: 'max-w-md' | 'max-w-xl';
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
      <div className={`my-8 w-full ${maxWidth} rounded-2xl bg-white p-6 shadow-xl`}>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-lg font-semibold text-tinta">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-tinta-2 hover:bg-katalog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {subtitle && <p className="mt-1 text-xs text-tinta-2">{subtitle}</p>}

        {error && (
          <div
            role="alert"
            className="mt-3 rounded-xl border border-terlambat/30 bg-terlambat-muda px-3 py-2 text-xs text-terlambat"
          >
            {error}
          </div>
        )}

        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

// Dialog modal konfirmasi siap pakai untuk aksi penting seperti hapus, tolak, atau ban.
export function ConfirmModal({
  title,
  description,
  error,
  hiddenName,
  hiddenValue,
  confirmLabel,
  pendingLabel = 'Memproses...',
  pending,
  variant = 'danger',
  action,
  onClose,
}: {
  title: string;
  description: React.ReactNode;
  error?: string | null;
  hiddenName: string;
  hiddenValue: string | number;
  confirmLabel: string;
  pendingLabel?: string;
  pending: boolean;
  variant?: 'danger' | 'success';
  action: (payload: FormData) => void;
  onClose: () => void;
}) {
  const btnColor =
    variant === 'success'
      ? 'bg-tersedia hover:opacity-90'
      : 'bg-terlambat hover:opacity-90';

  return (
    <Modal title={title} error={error} onClose={onClose}>
      <p className="text-sm text-tinta-2">{description}</p>
      <form action={action} className="mt-6 flex justify-end gap-2">
        <input type="hidden" name={hiddenName} value={hiddenValue} />
        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] rounded-xl border border-tinta-2/25 px-4 text-sm font-medium text-tinta hover:bg-katalog"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={pending}
          className={`min-h-[44px] rounded-xl px-5 text-sm font-semibold text-white disabled:opacity-60 ${btnColor}`}
        >
          {pending ? pendingLabel : confirmLabel}
        </button>
      </form>
    </Modal>
  );
}
