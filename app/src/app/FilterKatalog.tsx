'use client';

import { useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X } from 'lucide-react';
import type { Kategori } from '@/types/database';

type Props = {
  initialQ: string;
  initialKategori: string;
  daftarKategori: Kategori[];
};

export function FilterKatalog({ initialQ, initialKategori, daftarKategori }: Props) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [q, setQ] = useState(initialQ);
  const [kategori, setKategori] = useState(initialKategori);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const terapkanFilter = (nextQ: string, nextKat: string) => {
    const params = new URLSearchParams();
    if (nextQ.trim()) params.set('q', nextQ.trim());
    if (nextKat) params.set('kategori', nextKat);
    const qs = params.toString();
    startTransition(() => {
      router.replace(qs ? `/?${qs}` : '/', { scroll: false });
    });
  };

  const sedangFilter = Boolean(q.trim() || kategori);

  return (
    <section className="rounded-2xl border border-tinta-2/15 bg-white p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-tinta-2" />
          <input
            type="text"
            value={q}
            onChange={(e) => {
              const val = e.target.value;
              setQ(val);
              if (timerRef.current) clearTimeout(timerRef.current);
              timerRef.current = setTimeout(() => terapkanFilter(val, kategori), 200);
            }}
            placeholder="Cari judul buku atau nama penulis..."
            className="min-h-[44px] w-full rounded-lg border border-tinta-2/25 bg-latar/50 pr-3 pl-9 text-sm text-tinta outline-none focus:border-sampul focus:bg-white"
          />
        </div>

        <select
          value={kategori}
          onChange={(e) => {
            const val = e.target.value;
            setKategori(val);
            if (timerRef.current) clearTimeout(timerRef.current);
            terapkanFilter(q, val);
          }}
          className="min-h-[44px] rounded-lg border border-tinta-2/25 bg-latar/50 px-3 text-sm text-tinta outline-none focus:border-sampul"
        >
          <option value="">Semua Kategori</option>
          {daftarKategori.map((kat) => (
            <option key={kat.id_kategori} value={kat.id_kategori}>
              {kat.nama_kategori}
            </option>
          ))}
        </select>

        {sedangFilter && (
          <button
            type="button"
            onClick={() => {
              if (timerRef.current) clearTimeout(timerRef.current);
              setQ('');
              setKategori('');
              terapkanFilter('', '');
            }}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-tinta-2/25 px-4 text-sm font-medium text-tinta hover:bg-katalog"
          >
            <X className="h-4 w-4" />
            <span>Reset</span>
          </button>
        )}
      </div>
    </section>
  );
}
