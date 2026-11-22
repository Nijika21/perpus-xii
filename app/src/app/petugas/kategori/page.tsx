import { wajibLogin } from '@/lib/auth-guard';
import { BukuService } from '@/services/BukuService';
import KelolaKategoriClient from './KelolaKategoriClient';

// Halaman kelola kategori buku yang memuat daftar kategori dari database.
export default async function KelolaKategoriPage() {
  await wajibLogin('petugas');
  const daftarKategori = await BukuService.daftarKategori();

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-tinta">
          Kelola Kategori Buku
        </h1>
        <p className="mt-1 text-xs text-tinta-2">
          Atur pengelompokan kategori untuk katalog perpustakaan.
        </p>
      </div>

      <KelolaKategoriClient daftarKategori={daftarKategori} />
    </div>
  );
}
