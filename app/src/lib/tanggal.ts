// Helper kalender operasional WIB (Senin-Sabtu 09.00-15.00), denda, kuota, dan skor kredit

const WIB_OFFSET_MS = 7 * 3600 * 1000;
const DAY_MS = 86_400_000;
const HARI_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const BULAN_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

// Mengubah string tanggal YYYY-MM-DD menjadi objek Date UTC
function parseUtcDate(ymd: string): Date {
  const [y, m, d] = ymd.slice(0, 10).split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

// Mengubah objek Date UTC menjadi string YYYY-MM-DD
function formatYmdUtc(dt: Date): string {
  return dt.toISOString().slice(0, 10);
}

// Mengecek apakah suatu tanggal jatuh pada hari Minggu
function apakahHariMinggu(ymd: string): boolean {
  return parseUtcDate(ymd).getUTCDay() === 0;
}

// Mengambil tanggal (YYYY-MM-DD) dan jam (0..23) saat ini dalam zona WIB
export function ambilWaktuWibSekarang(nowMs = Date.now()): { tanggal: string; jam: number } {
  const wib = new Date(nowMs + WIB_OFFSET_MS);
  return {
    tanggal: formatYmdUtc(wib),
    jam: wib.getUTCHours(),
  };
}

// Menambah sejumlah hari kalender ke sebuah tanggal YYYY-MM-DD
export function tambahHariKalender(ymd: string, hari: number): string {
  const dt = parseUtcDate(ymd);
  dt.setUTCDate(dt.getUTCDate() + hari);
  return formatYmdUtc(dt);
}

// Menggeser tanggal jatuh tempo ke Senin jika jatuh pada hari Minggu
export function geserJikaMinggu(ymd: string): string {
  if (apakahHariMinggu(ymd)) {
    return tambahHariKalender(ymd, 1);
  }
  return ymd;
}

// Menghitung tanggal jatuh tempo awal (7 hari sejak pinjam, geser jika Minggu)
export function hitungJatuhTempoAwal(tanggalPinjamYmd: string): string {
  return geserJikaMinggu(tambahHariKalender(tanggalPinjamYmd, 7));
}

// Menghitung jatuh tempo baru setelah perpanjangan 1-7 hari dari jatuh tempo lama
export function hitungJatuhTempoPerpanjangan(jatuhTempoLamaYmd: string, tambahHari: number): string {
  return geserJikaMinggu(tambahHariKalender(jatuhTempoLamaYmd, tambahHari));
}

// Menghasilkan daftar N hari buka (Senin-Sabtu) ke depan; mulai besok jika sudah >= 15.00 WIB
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

// Menghitung jumlah hari buka (Senin-Sabtu) terlambat tanpa menghitung hari Minggu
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

// Menghitung kuota pinjam maksimal berdasarkan skor kredit (skor >= 50: 3 buku, < 50: 1 buku)
export function hitungKuotaMaks(skor: number): number {
  return skor >= 50 ? 3 : 1;
}

// Menghitung perubahan skor kredit dan membatasinya pada rentang 0..150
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

// Memformat tanggal YYYY-MM-DD menjadi format singkat Indonesia (contoh: Kam, 19 Nov 2026)
export function formatTanggalSingkat(ymd?: string | null): string {
  if (!ymd) return '-';
  const bersih = String(ymd).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(bersih)) return bersih;
  const dt = parseUtcDate(bersih);
  return `${HARI_ID[dt.getUTCDay()]}, ${dt.getUTCDate()} ${BULAN_ID[dt.getUTCMonth()]} ${dt.getUTCFullYear()}`;
}

// Memformat angka nominal menjadi format Rupiah Indonesia
export function formatRupiah(nominal: number): string {
  return `Rp${Number(nominal || 0).toLocaleString('id-ID')}`;
}
