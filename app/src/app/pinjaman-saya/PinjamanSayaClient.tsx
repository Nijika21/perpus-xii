'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Bell,
  BookOpen,
  Calendar,
  CalendarPlus,
  History,
  XCircle,
} from 'lucide-react';
import {
  batalkanPengajuanAction,
  jadwalkanKembaliAction,
  perpanjangPinjamanAction,
} from '@/actions/transaksi';
import type { ActionState } from '@/actions/auth';
import { formatRupiah, formatTanggalSingkat } from '@/lib/tanggal';
import type { Peminjaman, Pengajuan } from '@/types/database';
import type { RingkasanBerandaMember } from '@/services/LaporanService';
import { BadgeStatus } from '@/components/ui/BadgeStatus';
import { Modal } from '@/components/ui/modal';

const INITIAL_STATE: ActionState = {};

// Komponen interaktif untuk membatalkan pengajuan, memperpanjang pinjaman, dan menjadwalkan pengembalian.
export function PinjamanSayaClient({
  ringkasan,
  pilihanHariBuka,
}: {
  ringkasan: RingkasanBerandaMember;
  pilihanHariBuka: string[];
}) {
  const { kuota, pengajuanAktif, sedangDipinjam, pengingatJatuhTempo, dendaBelumLunas } = ringkasan;

  const [batalTarget, setBatalTarget] = useState<Pengajuan | null>(null);
  const [perpanjangTarget, setPerpanjangTarget] = useState<Peminjaman | null>(null);
  const [tambahHari, setTambahHari] = useState(7);
  const [jadwalTarget, setJadwalTarget] = useState<Peminjaman | null>(null);
  const [tanggalRencana, setTanggalRencana] = useState(pilihanHariBuka[0] ?? '');

  const [stateBatal, aksiBatal, pendingBatal] = useActionState(batalkanPengajuanAction, INITIAL_STATE);
  const [statePerpanjang, aksiPerpanjang, pendingPerpanjang] = useActionState(
    perpanjangPinjamanAction,
    INITIAL_STATE
  );
  const [stateJadwal, aksiJadwal, pendingJadwal] = useActionState(
    jadwalkanKembaliAction,
    INITIAL_STATE
  );

  const pesanSukses = stateBatal.message || statePerpanjang.message || stateJadwal.message;
  const pesanError = stateBatal.error || statePerpanjang.error || stateJadwal.error;

  return (
    <div className="space-y-6">
      {/* Ringkasan Skor & Kuota (FR-13) */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-garis bg-white p-4">
          <div className="text-xs text-tinta-2">Skor Kredit</div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold tabular-nums text-tinta">
              {kuota.skor}
            </span>
            <span className="text-xs text-tinta-2">/ 150</span>
          </div>
          {kuota.skor < 50 && (
            <div className="mt-1 text-[11px] font-medium text-tenggat">
              Skor di bawah 50: kuota 1 buku
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-garis bg-white p-4">
          <div className="text-xs text-tinta-2">Sisa Kuota Pinjam</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-tinta">
            {kuota.sisa_kuota}{' '}
            <span className="text-sm font-normal text-tinta-2">/ {kuota.kuota_maks}</span>
          </div>
          <div className="mt-1 text-[11px] text-tinta-2">{kuota.sedang_aktif} buku aktif</div>
        </div>

        <div className="col-span-2 rounded-2xl border border-garis bg-white p-4 sm:col-span-1">
          <div className="text-xs text-tinta-2">Denda Belum Lunas</div>
          <div
            className={`mt-1 font-mono text-2xl font-bold tabular-nums ${
              kuota.total_denda_belum_lunas > 0 ? 'text-terlambat' : 'text-tersedia'
            }`}
          >
            {formatRupiah(kuota.total_denda_belum_lunas)}
          </div>
          <div className="mt-1 text-[11px] text-tinta-2">
            {kuota.jumlah_denda_belum_lunas > 0
              ? `${kuota.jumlah_denda_belum_lunas} tagihan aktif`
              : 'Tidak ada tunggakan'}
          </div>
        </div>
      </section>

      {pesanError && (
        <div role="alert" className="rounded-xl bg-terlambat-muda p-4 text-sm text-terlambat">
          {pesanError}
        </div>
      )}
      {pesanSukses && (
        <div role="status" className="rounded-xl bg-tersedia-muda p-4 text-sm text-tersedia">
          {pesanSukses}
        </div>
      )}

      {/* Pengingat Jatuh Tempo H-1 hingga Hari H (FR-12) */}
      {pengingatJatuhTempo.length > 0 && (
        <section className="rounded-2xl border border-tenggat/30 bg-tenggat-muda p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <Bell className="mt-0.5 h-5 w-5 shrink-0 text-tenggat" />
            <div className="flex-1 space-y-3">
              <div>
                <h2 className="text-sm font-semibold text-tenggat">Pengingat Jatuh Tempo</h2>
                <p className="mt-0.5 text-xs text-tinta-2">
                  {pengingatJatuhTempo.length} buku mendekati atau tepat hari jatuh tempo.
                </p>
              </div>
              <div className="space-y-2">
                {pengingatJatuhTempo.map((p) => (
                  <div
                    key={p.id_peminjaman}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-3"
                  >
                    <div>
                      <div className="text-sm font-semibold text-tinta">{p.judul}</div>
                      <div className="font-mono text-xs tabular-nums text-tenggat">
                        Jatuh tempo: {formatTanggalSingkat(p.jatuh_tempo)}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {p.jumlah_perpanjangan < 2 && (
                        <button
                          type="button"
                          onClick={() => {
                            setPerpanjangTarget(p);
                            setTambahHari(7);
                          }}
                          className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-garis-input bg-white px-3 text-xs font-semibold text-tinta hover:bg-redup"
                        >
                          <CalendarPlus className="h-3.5 w-3.5" />
                          <span>Perpanjang</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setJadwalTarget(p);
                          setTanggalRencana(pilihanHariBuka[0] ?? '');
                        }}
                        className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg bg-sampul px-3 text-xs font-semibold text-white hover:bg-sampul-tekan"
                      >
                        <Calendar className="h-3.5 w-3.5" />
                        <span>Jadwalkan Kembali</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Denda Belum Lunas */}
      {dendaBelumLunas.length > 0 && (
        <section className="rounded-2xl border border-terlambat/30 bg-white p-5">
          <div className="flex items-center gap-2 text-terlambat">
            <AlertTriangle className="h-4 w-4" />
            <h2 className="text-sm font-semibold">Tagihan Denda Belum Lunas</h2>
          </div>
          <p className="mt-1 text-xs text-tinta-2">
            Bayar di meja layanan perpustakaan agar Anda dapat mengajukan peminjaman baru.
          </p>
          <ul className="mt-4 divide-y divide-garis">
            {dendaBelumLunas.map((d) => (
              <li key={d.id_denda} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div>
                  <div className="text-sm font-semibold text-tinta">{d.judul}</div>
                  <div className="text-xs text-tinta-2">
                    Kode <span className="font-mono">{d.kode_pengajuan}</span> · Denda {d.jenis}
                  </div>
                </div>
                <span className="font-mono text-sm font-bold tabular-nums text-terlambat">
                  {formatRupiah(d.nominal)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Pengajuan Menunggu Diambil (FR-10, FR-13) */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-tinta">
          Pengajuan Menunggu Diambil ({pengajuanAktif.length})
        </h2>

        {pengajuanAktif.length === 0 ? (
          <div className="rounded-2xl border border-garis bg-white p-6 text-sm text-tinta-2">
            Tidak ada pengajuan aktif saat ini.
          </div>
        ) : (
          <div className="space-y-3">
            {pengajuanAktif.map((pg) => (
              <div key={pg.id_pengajuan} className="rounded-2xl border border-garis bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-garis pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-lg bg-katalog px-2.5 py-1 font-mono text-sm font-bold tabular-nums text-sampul">
                      {pg.kode_pengajuan}
                    </span>
                    <BadgeStatus varian="proses">Menunggu Diambil</BadgeStatus>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-tinta-2">
                    Ambil: {formatTanggalSingkat(pg.tanggal_ambil)} (09.00–15.00 WIB)
                  </span>
                </div>

                <ul className="mt-3 space-y-2">
                  {(pg.buku_items ?? []).map((item) => (
                    <li key={item.id_peminjaman} className="flex items-start gap-2.5 text-sm">
                      <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-sampul" />
                      <div className="min-w-0">
                        <span className="font-medium text-tinta">{item.judul}</span>{' '}
                        <span className="text-xs text-tinta-2">— {item.penulis}</span>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setBatalTarget(pg)}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-terlambat/30 bg-white px-4 text-xs font-semibold text-terlambat hover:bg-terlambat-muda"
                  >
                    <XCircle className="h-4 w-4" />
                    <span>Batalkan Pengajuan</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Sedang Dipinjam (FR-11, FR-13) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-tinta">
            Sedang Dipinjam ({sedangDipinjam.length})
          </h2>
          <Link
            href="/riwayat"
            className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-sampul hover:underline"
          >
            <History className="h-4 w-4" />
            <span>Lihat Riwayat Lengkap</span>
          </Link>
        </div>

        {sedangDipinjam.length === 0 ? (
          <div className="rounded-2xl border border-garis bg-white p-6 text-sm text-tinta-2">
            Belum ada buku yang sedang dipinjam.{' '}
            <Link href="/" className="font-semibold text-sampul hover:underline">
              Cari buku di katalog
            </Link>
            .
          </div>
        ) : (
          <div className="space-y-3">
            {sedangDipinjam.map((pm) => {
              const terlambat = (pm.hari_terlambat ?? 0) > 0;
              const bisaPerpanjang = !terlambat && pm.jumlah_perpanjangan < 2;

              return (
                <div key={pm.id_peminjaman} className="rounded-2xl border border-garis bg-white p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-tinta">{pm.judul}</h3>
                        {terlambat ? (
                          <BadgeStatus varian="terlambat" mono>
                            Terlambat {pm.hari_terlambat} hari buka
                          </BadgeStatus>
                        ) : (
                          <BadgeStatus varian="tersedia">Sedang Dipinjam</BadgeStatus>
                        )}
                        {pm.jumlah_perpanjangan > 0 && (
                          <BadgeStatus varian="garis">
                            Diperpanjang {pm.jumlah_perpanjangan}×
                          </BadgeStatus>
                        )}
                      </div>
                      <p className="text-xs text-tinta-2">
                        {pm.penulis} · Kode <span className="font-mono">{pm.kode_pengajuan}</span>
                      </p>
                    </div>

                    <div className="shrink-0 text-left text-xs sm:text-right">
                      <div className="text-tinta-2">Jatuh tempo</div>
                      <div
                        className={`font-mono text-sm font-semibold tabular-nums ${
                          terlambat ? 'text-terlambat' : 'text-tinta'
                        }`}
                      >
                        {formatTanggalSingkat(pm.jatuh_tempo)}
                      </div>
                      {terlambat && (
                        <div className="font-mono text-[11px] tabular-nums text-terlambat">
                          Est. denda {formatRupiah(pm.estimasi_denda_telat ?? 0)}
                        </div>
                      )}
                    </div>
                  </div>

                  {pm.rencana_kembali && (
                    <div className="mt-3 rounded-lg bg-sampul-muda px-3 py-2 text-xs text-sampul">
                      Jadwal pengembalian tercatat:{' '}
                      <strong className="font-mono">
                        {formatTanggalSingkat(pm.rencana_kembali)}
                      </strong>{' '}
                      (sebelum 15.00 WIB).
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-2 sm:justify-end">
                    {bisaPerpanjang && (
                      <button
                        type="button"
                        onClick={() => {
                          setPerpanjangTarget(pm);
                          setTambahHari(7);
                        }}
                        className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl border border-garis-input bg-white px-4 text-xs font-semibold text-tinta hover:bg-redup"
                      >
                        <CalendarPlus className="h-4 w-4" />
                        <span>Perpanjang ({2 - pm.jumlah_perpanjangan}× tersisa)</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setJadwalTarget(pm);
                        setTanggalRencana(pm.rencana_kembali || pilihanHariBuka[0] || '');
                      }}
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-xl bg-sampul px-4 text-xs font-semibold text-white hover:bg-sampul-tekan"
                    >
                      <Calendar className="h-4 w-4" />
                      <span>{pm.rencana_kembali ? 'Ubah Jadwal Kembali' : 'Kembalikan'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Modal Konfirmasi Batal Pengajuan (NFR-09) */}
      {batalTarget && (
        <Modal title="Batalkan Pengajuan?" onClose={() => setBatalTarget(null)}>
          <form
            action={(fd) => {
              aksiBatal(fd);
              setBatalTarget(null);
            }}
            className="space-y-4"
          >
            <input type="hidden" name="id_pengajuan" value={batalTarget.id_pengajuan} />
            <p className="text-sm text-tinta-2">
              Pengajuan <strong className="font-mono text-tinta">{batalTarget.kode_pengajuan}</strong>{' '}
              akan dibatalkan dan stok buku dikembalikan ke katalog. Skor kredit Anda tidak berubah.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setBatalTarget(null)}
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl border border-garis-input bg-white px-4 text-sm font-semibold text-tinta hover:bg-redup"
              >
                Tutup
              </button>
              <button
                type="submit"
                disabled={pendingBatal}
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl bg-terlambat px-5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
              >
                {pendingBatal ? 'Membatalkan...' : 'Ya, Batalkan'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Modal Perpanjangan 1-7 Hari */}
      {perpanjangTarget && (
        <Modal title="Perpanjang Pinjaman" onClose={() => setPerpanjangTarget(null)}>
          <form
            action={(fd) => {
              aksiPerpanjang(fd);
              setPerpanjangTarget(null);
            }}
            className="space-y-4"
          >
            <input type="hidden" name="id_peminjaman" value={perpanjangTarget.id_peminjaman} />
            <input type="hidden" name="tambah_hari" value={tambahHari} />

            <div className="text-sm text-tinta-2">
              <strong className="text-tinta">{perpanjangTarget.judul}</strong> — jatuh tempo saat
              ini{' '}
              <span className="font-mono font-semibold text-tinta">
                {formatTanggalSingkat(perpanjangTarget.jatuh_tempo)}
              </span>
              . Tambahan dihitung dari jatuh tempo sebelumnya.
            </div>

            <div className="grid grid-cols-7 gap-2">
              {[1, 2, 3, 4, 5, 6, 7].map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => setTambahHari(h)}
                  className={`min-h-[44px] cursor-pointer rounded-xl border font-mono text-sm font-semibold tabular-nums transition ${
                    tambahHari === h
                      ? 'border-sampul bg-sampul text-white'
                      : 'border-garis-input bg-white text-tinta hover:bg-redup'
                  }`}
                >
                  +{h}
                </button>
              ))}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPerpanjangTarget(null)}
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl border border-garis-input bg-white px-4 text-sm font-semibold text-tinta hover:bg-redup"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={pendingPerpanjang}
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl bg-sampul px-5 text-sm font-semibold text-white hover:bg-sampul-tekan disabled:opacity-50"
              >
                {pendingPerpanjang ? 'Menyimpan...' : `Perpanjang +${tambahHari} Hari`}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Modal Jadwalkan Pengembalian */}
      {jadwalTarget && (
        <Modal title="Jadwalkan Pengembalian" onClose={() => setJadwalTarget(null)}>
          <form
            action={(fd) => {
              aksiJadwal(fd);
              setJadwalTarget(null);
            }}
            className="space-y-4"
          >
            <input type="hidden" name="id_peminjaman" value={jadwalTarget.id_peminjaman} />
            <input type="hidden" name="tanggal_rencana" value={tanggalRencana} />

            <p className="text-sm text-tinta-2">
              Pilih hari buka untuk mengembalikan{' '}
              <strong className="text-tinta">{jadwalTarget.judul}</strong> agar langsung masuk ke
              antrean petugas.
            </p>

            <div className="space-y-2">
              {pilihanHariBuka.map((tgl) => (
                <button
                  key={tgl}
                  type="button"
                  onClick={() => setTanggalRencana(tgl)}
                  className={`flex min-h-[48px] w-full cursor-pointer items-center justify-between rounded-xl border px-4 text-left text-sm transition ${
                    tanggalRencana === tgl
                      ? 'border-sampul bg-sampul-muda font-semibold text-sampul'
                      : 'border-garis-input bg-white text-tinta hover:bg-redup'
                  }`}
                >
                  <span className="font-mono tabular-nums">{formatTanggalSingkat(tgl)}</span>
                  <span className="text-xs text-tinta-2">09.00–15.00 WIB</span>
                </button>
              ))}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setJadwalTarget(null)}
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl border border-garis-input bg-white px-4 text-sm font-semibold text-tinta hover:bg-redup"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={pendingJadwal || !tanggalRencana}
                className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl bg-sampul px-5 text-sm font-semibold text-white hover:bg-sampul-tekan disabled:opacity-50"
              >
                {pendingJadwal ? 'Menyimpan...' : 'Simpan Jadwal'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
