import { wajibLogin } from '@/lib/auth-guard';
import { buatPayloadSesi } from '@/lib/session';
import { PengajuanService } from '@/services/PengajuanService';
import { MemberBottomNav, MemberHeader } from '@/components/member/MemberNav';
import { KeranjangClient } from './KeranjangClient';

// Halaman keranjang pinjam yang memuat isi keranjang dan info kuota member.
export default async function KeranjangPage() {
  const user = await wajibLogin('member');
  const [items, kuota] = await Promise.all([
    PengajuanService.daftarKeranjang(user.id_pengguna),
    PengajuanService.infoKuotaMember(user.id_pengguna),
  ]);

  return (
    <div className="min-h-screen bg-latar text-tinta">
      <MemberHeader
        session={buatPayloadSesi(user)}
        jumlahKeranjang={kuota.jumlah_keranjang}
        aktif="keranjang"
      />

      <main className="mx-auto max-w-2xl space-y-6 px-4 py-6 pb-24 sm:px-6 sm:py-8 sm:pb-12">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-tinta">Daftar Pinjam</h1>
          <p className="mt-1 text-xs text-tinta-2">
            Simpan buku yang ingin dipinjam sekaligus sebelum memilih tanggal pengambilan.
          </p>
        </div>

        <KeranjangClient items={items} kuota={kuota} />
      </main>

      <MemberBottomNav aktif="keranjang" jumlahKeranjang={kuota.jumlah_keranjang} />
    </div>
  );
}
