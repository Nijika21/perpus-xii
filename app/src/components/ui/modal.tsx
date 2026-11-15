'use client';

import { useActionState } from 'react';
import { X } from 'lucide-react';
import type { ActionState } from '@/actions/auth';

const INITIAL_STATE: ActionState = {};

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
          <h3 className="text-lg font-semibold text-[#261C15]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#66584E] hover:bg-[#EFE7DA]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {subtitle && <p className="mt-1 text-xs text-[#66584E]">{subtitle}</p>}

        {error && (
          <div
            role="alert"
            className="mt-3 rounded-xl border border-[#9E2A2B]/30 bg-[#FCEAEA] px-3 py-2 text-xs text-[#9E2A2B]"
          >
            {error}
          </div>
        )}

        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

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
      ? 'bg-[#2D5A43] hover:bg-[#234735]'
      : 'bg-[#9E2A2B] hover:bg-[#7D2021]';

  return (
    <Modal title={title} error={error} onClose={onClose}>
      <p className="text-sm text-[#66584E]">{description}</p>
      <form action={action} className="mt-6 flex justify-end gap-2">
        <input type="hidden" name={hiddenName} value={hiddenValue} />
        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] rounded-xl border border-[#66584E]/25 px-4 text-sm font-medium text-[#261C15] hover:bg-[#EFE7DA]"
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
