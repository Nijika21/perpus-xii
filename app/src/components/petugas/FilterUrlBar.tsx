'use client';

import { useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X } from 'lucide-react';

/**
 * Filter otomatis berbasis URL (debounce 200ms untuk pencarian, langsung jalan untuk tanggal).
 * Menggantikan form manual dengan tombol "Terapkan" / "Cari".
 */
export function FilterUrlBar({
  basePath,
  initialQ = '',
  initialDari = '',
  initialSampai = '',
  tampilkanCari = true,
  tampilkanTanggal = false,
  placeholderCari = 'Cari...',
  defaultDari = '',
  defaultSampai = '',
}: {
  basePath: string;
  initialQ?: string;
  initialDari?: string;
  initialSampai?: string;
  tampilkanCari?: boolean;
  tampilkanTanggal?: boolean;
  placeholderCari?: string;
  defaultDari?: string;
  defaultSampai?: string;
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [q, setQ] = useState(initialQ);
  const [dari, setDari] = useState(initialDari);
  const [sampai, setSampai] = useState(initialSampai);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const terapkan = (nextQ: string, nextDari: string, nextSampai: string) => {
    const p = new URLSearchParams();
    if (tampilkanCari && nextQ.trim()) p.set('q', nextQ.trim());
    if (tampilkanTanggal && nextDari) p.set('dari', nextDari);
    if (tampilkanTanggal && nextSampai) p.set('sampai', nextSampai);
    const qs = p.toString();
    startTransition(() => {
      router.replace(qs ? `${basePath}?${qs}` : basePath, { scroll: false });
    });
  };

  const adaFilter =
    Boolean(tampilkanCari && q.trim()) ||
    Boolean(
      tampilkanTanggal &&
        ((dari && dari !== defaultDari) || (sampai && sampai !== defaultSampai))
    );

  return (
    <div className="no-print flex flex-wrap items-end gap-3 rounded-2xl border border-garis bg-white p-4">
      {tampilkanCari && (
        <div className="min-w-[220px] flex-1">
          <label className="mb-1 block text-xs font-semibold text-tinta-2">Pencarian</label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-tinta-2" />
            <input
              type="text"
              value={q}
              onChange={(e) => {
                const val = e.target.value;
                setQ(val);
                if (timerRef.current) clearTimeout(timerRef.current);
                timerRef.current = setTimeout(() => terapkan(val, dari, sampai), 200);
              }}
              placeholder={placeholderCari}
              className="min-h-[44px] w-full rounded-lg border border-garis-input bg-white pr-3 pl-9 text-sm text-tinta placeholder:text-tinta-3 outline-none focus:border-sampul"
            />
          </div>
        </div>
      )}

      {tampilkanTanggal && (
        <>
          <div>
            <label className="mb-1 block text-xs font-semibold text-tinta-2">Dari Tanggal</label>
            <input
              type="date"
              value={dari}
              onChange={(e) => {
                const val = e.target.value;
                setDari(val);
                if (timerRef.current) clearTimeout(timerRef.current);
                terapkan(q, val, sampai);
              }}
              className="min-h-[44px] rounded-lg border border-garis-input bg-white px-3 font-mono text-sm text-tinta outline-none focus:border-sampul"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-tinta-2">Sampai Tanggal</label>
            <input
              type="date"
              value={sampai}
              onChange={(e) => {
                const val = e.target.value;
                setSampai(val);
                if (timerRef.current) clearTimeout(timerRef.current);
                terapkan(q, dari, val);
              }}
              className="min-h-[44px] rounded-lg border border-garis-input bg-white px-3 font-mono text-sm text-tinta outline-none focus:border-sampul"
            />
          </div>
        </>
      )}

      {adaFilter && (
        <button
          type="button"
          onClick={() => {
            if (timerRef.current) clearTimeout(timerRef.current);
            setQ('');
            setDari(defaultDari);
            setSampai(defaultSampai);
            terapkan('', defaultDari, defaultSampai);
          }}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-garis-input bg-white px-3.5 text-sm font-medium text-tinta hover:bg-redup"
        >
          <X className="h-4 w-4" />
          <span>Reset</span>
        </button>
      )}
    </div>
  );
}
