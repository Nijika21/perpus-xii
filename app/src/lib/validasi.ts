export const MIN_USERNAME_LENGTH = 3;
export const MAX_USERNAME_LENGTH = 30;
export const MIN_NO_HP_LENGTH = 10;
export const MAX_NO_HP_LENGTH = 15;
export const MAX_EMAIL_LENGTH = 100;
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 72;

// Memotong nilai input bila melebihi batas panjang maksimum kolom database.
export function batasPanjangInput(
  nilai: string,
  maks: number
): { nilai: string; terpotong: boolean } {
  if (nilai.length > maks) {
    return { nilai: nilai.slice(0, maks), terpotong: true };
  }
  return { nilai, terpotong: false };
}

// Validasi real-time username pada sisi klien (hanya muncul pesan saat dilanggar).
export function cekUsernameRealtime(
  nilai: string,
  opsi?: { cekMinimal?: boolean; terpotong?: boolean }
): string | null {
  if (opsi?.terpotong || nilai.length > MAX_USERNAME_LENGTH) {
    return `Username maksimal ${MAX_USERNAME_LENGTH} karakter.`;
  }
  if (!nilai) {
    return opsi?.cekMinimal ? 'Username wajib diisi.' : null;
  }
  if (/[^a-z0-9_]/.test(nilai)) {
    return 'Username hanya boleh huruf kecil, angka, atau garis bawah (_).';
  }
  if (opsi?.cekMinimal && nilai.length < MIN_USERNAME_LENGTH) {
    return `Username minimal ${MIN_USERNAME_LENGTH} karakter.`;
  }
  return null;
}

// Validasi real-time nomor HP pada sisi klien (hanya angka 10-15 digit).
export function cekNoHpRealtime(
  nilai: string,
  opsi?: { cekMinimal?: boolean; terpotong?: boolean }
): string | null {
  if (opsi?.terpotong || nilai.length > MAX_NO_HP_LENGTH) {
    return `Nomor HP maksimal ${MAX_NO_HP_LENGTH} digit.`;
  }
  if (!nilai) {
    return opsi?.cekMinimal ? 'Nomor HP wajib diisi.' : null;
  }
  if (/[^0-9]/.test(nilai)) {
    return 'Nomor HP hanya boleh berisi angka.';
  }
  if (opsi?.cekMinimal && nilai.length < MIN_NO_HP_LENGTH) {
    return `Nomor HP minimal ${MIN_NO_HP_LENGTH} digit.`;
  }
  return null;
}

// Validasi real-time email opsional pada sisi klien.
export function cekEmailRealtime(
  nilai: string,
  opsi?: { cekFormat?: boolean; terpotong?: boolean }
): string | null {
  if (opsi?.terpotong || nilai.length > MAX_EMAIL_LENGTH) {
    return `Alamat email maksimal ${MAX_EMAIL_LENGTH} karakter.`;
  }
  if (!nilai.trim()) {
    return null;
  }
  if (/\s/.test(nilai)) {
    return 'Alamat email tidak boleh mengandung spasi.';
  }
  if (opsi?.cekFormat && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nilai.trim())) {
    return 'Format alamat email tidak valid.';
  }
  return null;
}

// Validasi real-time kata sandi pada sisi klien.
export function cekPasswordRealtime(
  nilai: string,
  opsi?: { cekMinimal?: boolean; terpotong?: boolean; wajibSaja?: boolean }
): string | null {
  if (opsi?.terpotong || nilai.length > MAX_PASSWORD_LENGTH) {
    return `Kata sandi maksimal ${MAX_PASSWORD_LENGTH} karakter.`;
  }
  if (!nilai) {
    return opsi?.cekMinimal || opsi?.wajibSaja ? 'Kata sandi wajib diisi.' : null;
  }
  if (!opsi?.wajibSaja && opsi?.cekMinimal && nilai.length < MIN_PASSWORD_LENGTH) {
    return `Kata sandi minimal ${MIN_PASSWORD_LENGTH} karakter.`;
  }
  return null;
}

// Validasi real-time konfirmasi kata sandi pada sisi klien.
export function cekKonfirmasiPasswordRealtime(
  password: string,
  konfirmasi: string,
  cekWajib = false
): string | null {
  if (!konfirmasi) {
    return cekWajib ? 'Konfirmasi kata sandi wajib diisi.' : null;
  }
  if (password !== konfirmasi) {
    return 'Konfirmasi kata sandi tidak sama.';
  }
  return null;
}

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

// Memvalidasi panjang minimal dan maksimal kata sandi baru (8-72 karakter)
export function validasiPasswordBaru(password: string): { valid: boolean; pesan?: string } {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return {
      valid: false,
      pesan: `Kata sandi minimal terdiri dari ${MIN_PASSWORD_LENGTH} karakter.`,
    };
  }
  if (password.length > MAX_PASSWORD_LENGTH) {
    return {
      valid: false,
      pesan: `Kata sandi maksimal terdiri dari ${MAX_PASSWORD_LENGTH} karakter.`,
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
