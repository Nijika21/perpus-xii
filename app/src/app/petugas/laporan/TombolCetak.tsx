'use client';

import { Printer } from 'lucide-react';

// Tombol pemicu dialog cetak browser (window.print) untuk halaman laporan.
export function TombolCetak() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-sampul px-5 text-sm font-semibold text-white hover:bg-sampul-tekan"
    >
      <Printer className="h-4 w-4" />
      <span>Cetak / Simpan PDF</span>
    </button>
  );
}
