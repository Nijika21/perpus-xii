import { wajibLogin } from '@/lib/auth-guard';
import { buatPayloadSesi } from '@/lib/session';
import { daftarHariBukaKeDepan } from '@/lib/tanggal';
import { LaporanService } from '@/services/LaporanService';
import { MemberBottomNav, MemberHeader } from '@/components/member/MemberNav';
import { PinjamanSayaClient } from './PinjamanSayaClient';

// Halaman pinjaman aktif, pengajuan menunggu, pengingat jatuh tempo, dan denda member.
export default async function PinjamanSayaPage() {
  const user = await wajibLogin('member');
  const ringkasan = await LaporanService.ringkasanBerandaMember(user.id_pengguna);
  const pilihanHariBuka = daftarHariBukaKeDepan(3);

  return (
    <div className="min-h-screen bg-latar text-tinta">
      <MemberHeader
        session={buatPayloadSesi(user)}
        jumlahKeranjang={ringkasan.kuota.jumlah_keranjang}
        aktif="pinjaman"
      />

      <main className="mx-auto max-w-3xl space-y-6 px-4 py-6 pb-24 sm:px-6 sm:py-8 sm:pb-12">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-tinta">Pinjaman Saya</h1>
          <p className="mt-1 text-xs text-tinta-2">
            Pantau skor kredit, pengajuan aktif, jatuh tempo, dan perpanjangan buku Anda.
          </p>
        </div>

        <PinjamanSayaClient ringkasan={ringkasan} pilihanHariBuka={pilihanHariBuka} />
      </main>

      <MemberBottomNav aktif="pinjaman" jumlahKeranjang={ringkasan.kuota.jumlah_keranjang} />
    </div>
  );
}
