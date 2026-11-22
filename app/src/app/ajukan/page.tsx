import { redirect } from 'next/navigation';
import { wajibLogin } from '@/lib/auth-guard';
import { buatPayloadSesi } from '@/lib/session';
import { daftarHariBukaKeDepan } from '@/lib/tanggal';
import { parseIdPositif } from '@/lib/validasi';
import { MemberBottomNav, MemberHeader } from '@/components/member/MemberNav';
import { BukuService } from '@/services/BukuService';
import { PengajuanService } from '@/services/PengajuanService';
import { AjukanClient, type BukuCalonPinjam } from './AjukanClient';

type SearchParamsProps = Promise<{
  buku?: string;
}>;

// Halaman pengajuan pinjam buku dari keranjang atau pinjam langsung satu judul.
export default async function AjukanPage({ searchParams }: { searchParams: SearchParamsProps }) {
  const [user, params] = await Promise.all([wajibLogin('member'), searchParams]);
  const idBukuLangsung = params.buku ? parseIdPositif(params.buku) ?? undefined : undefined;

  const kuota = await PengajuanService.infoKuotaMember(user.id_pengguna);
  let daftarBuku: BukuCalonPinjam[] = [];

  if (idBukuLangsung) {
    const b = await BukuService.detailBuku(idBukuLangsung);
    if (!b) redirect('/');
    daftarBuku = [
      {
        id_buku: b.id_buku,
        judul: b.judul,
        penulis: b.penulis,
        cover: b.cover,
        stok_tersedia: b.stok_tersedia,
      },
    ];
  } else {
    const cart = await PengajuanService.daftarKeranjang(user.id_pengguna);
    daftarBuku = cart.map((c) => ({
      id_buku: c.id_buku,
      judul: c.judul,
      penulis: c.penulis,
      cover: c.cover,
      stok_tersedia: c.stok_tersedia,
    }));
  }

  const pilihanHariBuka = daftarHariBukaKeDepan(3);

  return (
    <div className="min-h-screen bg-latar text-tinta">
      <MemberHeader
        session={buatPayloadSesi(user)}
        jumlahKeranjang={kuota.jumlah_keranjang}
        aktif="keranjang"
      />

      <main className="mx-auto max-w-2xl space-y-6 px-4 py-6 pb-24 sm:px-6 sm:py-8 sm:pb-12">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-tinta">
            Konfirmasi &amp; Pilih Tanggal Ambil
          </h1>
          <p className="mt-1 text-xs text-tinta-2">
            Stok buku langsung ditahan setelah pengajuan berhasil dibuat.
          </p>
        </div>

        <AjukanClient
          daftarBuku={daftarBuku}
          pilihanHariBuka={pilihanHariBuka}
          kuota={kuota}
          idBukuLangsung={idBukuLangsung}
        />
      </main>

      <MemberBottomNav aktif="keranjang" jumlahKeranjang={kuota.jumlah_keranjang} />
    </div>
  );
}
