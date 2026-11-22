// Simpan catatan percobaan login di memori agar bertahan saat hot-reload
declare global {
  var __rateLimitStore: Map<string, number[]> | undefined;
}

const store = globalThis.__rateLimitStore ?? new Map<string, number[]>();
globalThis.__rateLimitStore = store;

const MAX_STORE_KEYS = 1000;

// Membersihkan kunci lama jika penyimpanan memori sudah terlalu besar
function sapuKunciKedaluwarsa(jendelaMs: number, sekarang: number): void {
  if (store.size <= MAX_STORE_KEYS) return;
  for (const [key, timestamps] of store.entries()) {
    const aktif = timestamps.filter((waktu) => sekarang - waktu < jendelaMs);
    if (aktif.length === 0) {
      store.delete(key);
    } else {
      store.set(key, aktif);
    }
  }
}

// Menyaring daftar timestamp agar hanya menyisakan percobaan dalam jendela waktu aktif
function bersihkanJendela(key: string, jendelaMs: number, sekarang: number): number[] {
  const timestamps = store.get(key);
  if (!timestamps) return [];
  const aktif = timestamps.filter((waktu) => sekarang - waktu < jendelaMs);
  if (aktif.length === 0) {
    store.delete(key);
  } else {
    store.set(key, aktif);
  }
  return aktif;
}

// Menghitung sisa detik kunci sampai percobaan login diizinkan kembali
function hitungSisaDetik(timestamps: number[], jendelaMs: number, sekarang: number): number {
  if (timestamps.length === 0) return 0;
  return Math.max(1, Math.ceil((jendelaMs - (sekarang - timestamps[0])) / 1000));
}

// Mengambil alamat IP klien dari header HTTP request
export async function dapatkanIpKlien(): Promise<string> {
  const { headers } = await import('next/headers');
  const headerList = await headers();
  const forwardedFor = headerList.get('x-forwarded-for');
  const ip = forwardedFor
    ? forwardedFor.split(',')[0].trim()
    : headerList.get('x-real-ip') || '127.0.0.1';

  return ip === '::1' || ip === '::ffff:127.0.0.1' ? '127.0.0.1' : ip;
}

// Memeriksa apakah suatu kunci (user/IP) sedang terkunci rate limit
export function cekStatusRateLimit(
  key: string,
  maksPercobaan = 5,
  jendelaMs = 60_000
): { terkunci: boolean; sisaDetik: number; jumlah: number } {
  const sekarang = Date.now();
  const aktif = bersihkanJendela(key, jendelaMs, sekarang);
  const terkunci = aktif.length >= maksPercobaan;
  return {
    terkunci,
    sisaDetik: terkunci ? hitungSisaDetik(aktif, jendelaMs, sekarang) : 0,
    jumlah: aktif.length,
  };
}

// Mencatat satu kali percobaan gagal dan mengembalikan status kunci terbaru
export function catatKegagalanRateLimit(
  key: string,
  maksPercobaan = 5,
  jendelaMs = 60_000
): { terkunci: boolean; sisaDetik: number; jumlah: number } {
  const sekarang = Date.now();
  sapuKunciKedaluwarsa(jendelaMs, sekarang);
  const aktif = bersihkanJendela(key, jendelaMs, sekarang);
  aktif.push(sekarang);
  store.set(key, aktif);

  const terkunci = aktif.length >= maksPercobaan;
  return {
    terkunci,
    sisaDetik: terkunci ? hitungSisaDetik(aktif, jendelaMs, sekarang) : 0,
    jumlah: aktif.length,
  };
}

// Menghapus catatan kegagalan setelah pengguna berhasil login
export function resetRateLimit(key: string): void {
  store.delete(key);
}
