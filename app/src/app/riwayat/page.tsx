import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { wajibLogin } from '@/lib/auth-guard';
import { buatPayloadSesi } from '@/lib/session';
import { formatRupiah, formatTanggalSingkat } from '@/lib/tanggal';
import { LaporanService } from '@/services/LaporanService';
import { PengajuanService } from '@/services/PengajuanService';
import { BadgeStatus, type VarianStatus } from '@/components/ui/BadgeStatus';
import { MemberBottomNav, MemberHeader } from '@/components/member/MemberNav';

function labelStatusPinjam(status: string, statusPengajuan?: string): { teks: string; varian: VarianStatus } {
  if (status === 'dikembalikan') return { teks: 'Dikembalikan', varian: 'tersedia' };
  if (status === 'dipinjam') return { teks: 'Dipinjam', varian: 'proses' };
  if (status === 'diajukan') return { teks: 'Diajukan', varian: 'tenggat' };
  if (statusPengajuan === 'ditolak') return { teks: 'Ditolak', varian: 'terlambat' };
  if (statusPengajuan === 'kedaluwarsa') return { teks: 'Kedaluwarsa', varian: 'selesai' };
  return { teks: 'Dibatalkan', varian: 'selesai' };
}

export default async function RiwayatMemberPage() {
  const user = await wajibLogin('member');
  const [kuota, { riwayatPinjaman, riwayatDenda }] = await Promise.all([
    PengajuanService.infoKuotaMember(user.id_pengguna),
    LaporanService.riwayatMember(user.id_pengguna),
  ]);

  return (
    <div className="min-h-screen bg-latar text-tinta">
      <MemberHeader
        session={buatPayloadSesi(user)}
        jumlahKeranjang={kuota.jumlah_keranjang}
        aktif="pinjaman"
      />

      <main className="mx-auto max-w-3xl space-y-6 px-4 py-6 pb-24 sm:px-6 sm:py-8 sm:pb-12">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-tinta">Riwayat Peminjaman</h1>
            <p className="mt-1 text-xs text-tinta-2">
              Catatan seluruh peminjaman, perubahan skor, dan denda akun Anda.
            </p>
          </div>
          <Link
            href="/pinjaman-saya"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-garis bg-white px-4 text-sm font-medium text-tinta hover:bg-redup"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Pinjaman Saya</span>
          </Link>
        </div>

        <section className="space-y-3">
          <h2 className="text-base font-semibold text-tinta">
            Transaksi Peminjaman ({riwayatPinjaman.length})
          </h2>

          {riwayatPinjaman.length === 0 ? (
            <div className="rounded-2xl border border-garis bg-white p-6 text-sm text-tinta-2">
              Belum ada riwayat peminjaman.
            </div>
          ) : (
            <div className="space-y-3">
              {riwayatPinjaman.map((item) => {
                const badge = labelStatusPinjam(item.status, item.status_pengajuan);
                return (
                  <div key={item.id_peminjaman} className="rounded-2xl border border-garis bg-white p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold text-tinta">{item.judul}</div>
                        <div className="mt-0.5 text-xs text-tinta-2">
                          <span className="font-mono">{item.kode_pengajuan}</span> · {item.penulis}
                        </div>
                      </div>
                      <BadgeStatus varian={badge.varian}>{badge.teks}</BadgeStatus>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-tinta-2">
                      <span>
                        Ambil: <strong className="font-mono text-tinta">{formatTanggalSingkat(item.tanggal_ambil)}</strong>
                      </span>
                      {item.tanggal_pinjam && (
                        <span>
                          Pinjam: <strong className="font-mono text-tinta">{formatTanggalSingkat(item.tanggal_pinjam)}</strong>
                        </span>
                      )}
                      {item.tanggal_kembali && (
                        <span>
                          Kembali: <strong className="font-mono text-tinta">{formatTanggalSingkat(item.tanggal_kembali)}</strong>
                        </span>
                      )}
                      {item.kondisi && (
                        <span>
                          Kondisi: <strong className="capitalize text-tinta">{item.kondisi}</strong>
                        </span>
                      )}
                      {item.perubahan_skor !== null && (
                        <span>
                          Skor:{' '}
                          <strong
                            className={`font-mono tabular-nums ${
                              item.perubahan_skor >= 0 ? 'text-tersedia' : 'text-terlambat'
                            }`}
                          >
                            {item.perubahan_skor >= 0 ? `+${item.perubahan_skor}` : item.perubahan_skor}
                          </strong>
                        </span>
                      )}
                    </div>

                    {item.alasan_tolak && (
                      <div className="mt-2 text-xs text-terlambat">
                        Alasan penolakan: {item.alasan_tolak}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-semibold text-tinta">Riwayat Denda ({riwayatDenda.length})</h2>
          {riwayatDenda.length === 0 ? (
            <div className="rounded-2xl border border-garis bg-white p-6 text-sm text-tinta-2">
              Tidak ada catatan denda.
            </div>
          ) : (
            <div className="divide-y divide-garis rounded-2xl border border-garis bg-white">
              {riwayatDenda.map((d) => (
                <div key={d.id_denda} className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div>
                    <div className="text-sm font-semibold text-tinta">{d.judul}</div>
                    <div className="text-xs text-tinta-2">
                      <span className="font-mono">{d.kode_pengajuan}</span> · Denda {d.jenis} ·{' '}
                      <span className="font-mono">{d.dibuat_pada}</span>
                    </div>
                    {d.alasan_hapus && (
                      <div className="mt-1 text-xs text-tinta-2">Catatan: {d.alasan_hapus}</div>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold tabular-nums text-tinta">
                      {formatRupiah(d.nominal)}
                    </span>
                    <BadgeStatus
                      varian={
                        d.status === 'lunas'
                          ? 'tersedia'
                          : d.status === 'dihapuskan'
                            ? 'selesai'
                            : 'terlambat'
                      }
                    >
                      {d.status === 'lunas'
                        ? 'Lunas'
                        : d.status === 'dihapuskan'
                          ? 'Dihapuskan'
                          : 'Belum Lunas'}
                    </BadgeStatus>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <MemberBottomNav aktif="pinjaman" jumlahKeranjang={kuota.jumlah_keranjang} />
    </div>
  );
}
