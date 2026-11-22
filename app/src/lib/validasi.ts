export const MIN_PASSWORD_LENGTH = 8;

// Memvalidasi format username (3-30 karakter huruf kecil, angka, atau garis bawah)
export function validasiUsername(raw: string): { valid: boolean; nilai: string; pesan?: string } {
  const nilai = raw.trim().toLowerCase();
  if (!/^[a-z0-9_]{3,30}$/.test(nilai)) {
    return {
      valid: false,
      nilai,
      pesan: 'Username harus berupa 3–30 karakter (huruf kecil, angka, atau garis bawah).',
    };
  }
  return { valid: true, nilai };
}

// Memvalidasi nomor HP (10-15 digit angka)
export function validasiNoHp(raw: string): { valid: boolean; nilai: string; pesan?: string } {
  const nilai = raw.trim().replace(/[^0-9]/g, '');
  if (nilai.length < 10 || nilai.length > 15) {
    return {
      valid: false,
      nilai,
      pesan: 'Nomor telepon seluler tidak valid (harus 10–15 angka).',
    };
  }
  return { valid: true, nilai };
}

// Memvalidasi alamat email opsional (boleh kosong, jika diisi harus format email valid)
export function validasiEmailOpsional(raw?: string | null): {
  valid: boolean;
  nilai: string | null;
  pesan?: string;
} {
  if (!raw || !raw.trim()) {
    return { valid: true, nilai: null };
  }
  const nilai = raw.trim().toLowerCase();
  if (nilai.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nilai)) {
    return { valid: false, nilai, pesan: 'Format alamat email tidak valid.' };
  }
  return { valid: true, nilai };
}

// Memvalidasi panjang minimal kata sandi baru (8 karakter)
export function validasiPasswordBaru(password: string): { valid: boolean; pesan?: string } {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return {
      valid: false,
      pesan: `Kata sandi minimal terdiri dari ${MIN_PASSWORD_LENGTH} karakter.`,
    };
  }
  return { valid: true };
}

/**
 * Memvalidasi gabungan username, nomor HP, dan email opsional sekaligus.
 */
export function validasiIdentitasAkun(data: {
  username: string;
  no_hp: string;
  email?: string | null;
}):
  | { valid: true; username: string; no_hp: string; email: string | null }
  | { valid: false; pesan: string } {
  const cekUser = validasiUsername(data.username);
  if (!cekUser.valid) return { valid: false, pesan: cekUser.pesan! };

  const cekHp = validasiNoHp(data.no_hp);
  if (!cekHp.valid) return { valid: false, pesan: cekHp.pesan! };

  const cekEmail = validasiEmailOpsional(data.email);
  if (!cekEmail.valid) return { valid: false, pesan: cekEmail.pesan! };

  return {
    valid: true,
    username: cekUser.nilai,
    no_hp: cekHp.nilai,
    email: cekEmail.nilai,
  };
}

/**
 * Mengambil bilangan bulat positif dari input FormData atau string.
 */
export function parseIdPositif(raw: FormDataEntryValue | string | number | null): number | null {
  const num = Number(raw);
  return Number.isInteger(num) && num > 0 ? num : null;
}
