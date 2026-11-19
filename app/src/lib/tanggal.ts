/**
 * Helper tanggal, jam operasional (Senin-Sabtu 09.00-15.00 WIB), denda keterlambatan,
 * dan perhitungan skor kredit. Seluruh perhitungan menggunakan WIB (+07:00) agar
 * konsisten baik di lokal maupun saat database cloud memakai zona waktu UTC.
 */

const WIB_OFFSET_MS = 7 * 3600 * 1000;
const DAY_MS = 86_400_000;
const HARI_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const BULAN_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function parseUtcDate(ymd: string): Date {
  const [y, m, d] = ymd.slice(0, 10).split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function formatYmdUtc(dt: Date): string {
  return dt.toISOString().slice(0, 10);
}

/** Mengambil tanggal (YYYY-MM-DD) dan jam (0..23) saat ini dalam zona WIB. */
export function ambilWaktuWibSekarang(nowMs = Date.now()): { tanggal: string; jam: number } {
  const wib = new Date(nowMs + WIB_OFFSET_MS);
  return {
    tanggal: formatYmdUtc(wib),
    jam: wib.getUTCHours(),
  };
}

export function apakahHariMinggu(ymd: string): boolean {
  return parseUtcDate(ymd).getUTCDay() === 0;
}

export function tambahHariKalender(ymd: string, hari: number): string {
  const dt = parseUtcDate(ymd);
  dt.setUTCDate(dt.getUTCDate() + hari);
  return formatYmdUtc(dt);
}

/** Jatuh tempo pada hari Minggu otomatis digeser ke Senin (FR-09, FR-11). */
export function geserJikaMinggu(ymd: string): string {
  return apakahHariMinggu(ymd) ? tambahHariKalender(ymd, 1) : ymd;
}

export function hitungJatuhTempoAwal(tanggalPinjamYmd: string): string {
  return geserJikaMinggu(tambahHariKalender(tanggalPinjamYmd, 7));
}

export function hitungJatuhTempoPerpanjangan(jatuhTempoLamaYmd: string, tambahHari: number): string {
  return geserJikaMinggu(tambahHariKalender(jatuhTempoLamaYmd, tambahHari));
}

/**
 * Menghasilkan daftar N hari buka (Senin-Sabtu) ke depan dalam zona WIB.
 * Jika sudah pukul 15.00 WIB atau lebih, hari buka dimulai dari besok.
 */
export function daftarHariBukaKeDepan(jumlah = 3, nowMs = Date.now()): string[] {
  const { tanggal, jam } = ambilWaktuWibSekarang(nowMs);
  let kursor = jam >= 15 ? tambahHariKalender(tanggal, 1) : tanggal;
  const hasil: string[] = [];

  while (hasil.length < jumlah) {
    if (!apakahHariMinggu(kursor)) {
      hasil.push(kursor);
    }
    kursor = tambahHariKalender(kursor, 1);
  }
  return hasil;
}

/**
 * Menghitung jumlah hari buka (Senin-Sabtu) terlambat antara jatuh tempo dan tanggal kembali.
 * Hari Minggu tidak dihitung sebagai keterlambatan (FR-18).
 */
export function hitungHariBukaTerlambat(jatuhTempoYmd: string, tanggalKembaliYmd: string): number {
  const jt = parseUtcDate(jatuhTempoYmd).getTime();
  const kembali = parseUtcDate(tanggalKembaliYmd).getTime();
  if (kembali <= jt) return 0;

  let hariBuka = 0;
  for (let t = jt + DAY_MS; t <= kembali; t += DAY_MS) {
    if (new Date(t).getUTCDay() !== 0) hariBuka++;
  }
  return hariBuka;
}

/**
 * Menghitung perubahan skor kredit dan skor baru (rentang 0..150) sesuai aturan bisnis:
 * - Hilang: -25 (tanpa perubahan ketepatan waktu)
 * - Baik/Rusak: tepat waktu +5, terlambat -5; jika rusak ditambah -15
 */
export function hitungPerubahanSkor(
  terlambat: boolean,
  kondisi: 'baik' | 'rusak' | 'hilang',
  skorSaatIni: number
): { perubahan: number; skorBaru: number } {
  let perubahan = 0;
  if (kondisi === 'hilang') {
    perubahan = -25;
  } else {
    perubahan = terlambat ? -5 : 5;
    if (kondisi === 'rusak') perubahan -= 15;
  }
  const skorBaru = Math.min(150, Math.max(0, skorSaatIni + perubahan));
  return { perubahan, skorBaru };
}

export function formatTanggalSingkat(ymd?: string | null): string {
  if (!ymd) return '-';
  const bersih = String(ymd).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(bersih)) return bersih;
  const dt = parseUtcDate(bersih);
  return `${HARI_ID[dt.getUTCDay()]}, ${dt.getUTCDate()} ${BULAN_ID[dt.getUTCMonth()]} ${dt.getUTCFullYear()}`;
}

export function formatRupiah(nominal: number): string {
  return `Rp${Number(nominal || 0).toLocaleString('id-ID')}`;
}
