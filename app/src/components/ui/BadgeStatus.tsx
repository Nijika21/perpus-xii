import type { ReactNode } from 'react';

export type VarianStatus =
  | 'tersedia'
  | 'tenggat'
  | 'terlambat'
  | 'proses'
  | 'selesai'
  | 'garis';

const KELAS_VARIAN: Record<VarianStatus, string> = {
  tersedia: 'bg-tersedia-muda text-tersedia',
  tenggat: 'bg-tenggat-muda text-tenggat',
  terlambat: 'bg-terlambat-muda text-terlambat',
  proses: 'bg-sampul-muda text-sampul',
  selesai: 'bg-selesai-muda text-tinta-2',
  garis: 'border border-garis-input bg-transparent text-tinta-2',
};

// Memetakan status peminjaman dan pengajuan menjadi teks dan warna badge
export function labelStatusPinjam(
  status: string,
  statusPengajuan?: string
): { teks: string; varian: VarianStatus } {
  if (status === 'dikembalikan') return { teks: 'Dikembalikan', varian: 'tersedia' };
  if (status === 'dipinjam') return { teks: 'Dipinjam', varian: 'proses' };
  if (status === 'diajukan') return { teks: 'Diajukan', varian: 'tenggat' };
  if (statusPengajuan === 'ditolak') return { teks: 'Ditolak', varian: 'terlambat' };
  if (statusPengajuan === 'kedaluwarsa') return { teks: 'Kedaluwarsa', varian: 'selesai' };
  return { teks: 'Dibatalkan', varian: 'selesai' };
}

// Komponen badge status semantik dengan teks agar tidak bergantung pada warna saja
export function BadgeStatus({
  varian,
  ikon,
  mono = false,
  className = '',
  children,
}: {
  varian: VarianStatus;
  ikon?: ReactNode;
  mono?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex h-6 items-center gap-1 rounded-lg px-2 text-[11px] font-semibold tracking-wide whitespace-nowrap ${
        mono ? 'font-mono tabular-nums' : ''
      } ${KELAS_VARIAN[varian]} ${className}`.trim()}
    >
      {ikon}
      <span>{children}</span>
    </span>
  );
}
