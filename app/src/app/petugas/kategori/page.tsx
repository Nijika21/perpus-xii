import { Suspense } from 'react';
import { wajibLogin } from '@/lib/auth-guard';
import { BukuService } from '@/services/BukuService';
import KelolaKategoriClient from './KelolaKategoriClient';

async function KelolaKategoriKonten() {
  await wajibLogin('petugas');
  const daftarKategori = await BukuService.daftarKategori();

  return <KelolaKategoriClient daftarKategori={daftarKategori} />;
}

export default function KelolaKategoriPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-[#261C15]">
          Kelola Kategori Buku
        </h1>
        <p className="mt-1 text-sm text-[#66584E]">
          Atur pengelompokan kategori untuk katalog perpustakaan.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="rounded-2xl border border-[#66584E]/15 bg-white p-8 text-sm text-[#66584E]">
            Memuat daftar kategori...
          </div>
        }
      >
        <KelolaKategoriKonten />
      </Suspense>
    </div>
  );
}

