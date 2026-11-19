'use client';

import { useRouter } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';

/** Tombol kembali ringkas (ikon "<" saja) menuju halaman sebelumnya. */
export function TombolKembali({ fallback = '/' }: { fallback?: string }) {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => {
        if (window.history.length > 1) {
          router.back();
        } else {
          router.push(fallback);
        }
      }}
      aria-label="Kembali ke halaman sebelumnya"
      className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-garis bg-white text-tinta transition hover:bg-redup"
    >
      <ChevronLeft className="h-5 w-5" />
    </button>
  );
}
