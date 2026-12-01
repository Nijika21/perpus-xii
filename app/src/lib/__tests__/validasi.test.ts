import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_EMAIL_LENGTH,
  MAX_NO_HP_LENGTH,
  MAX_PASSWORD_LENGTH,
  MAX_USERNAME_LENGTH,
  batasPanjangInput,
  cekEmailRealtime,
  cekKonfirmasiPasswordRealtime,
  cekNoHpRealtime,
  cekPasswordRealtime,
  cekUsernameRealtime,
  validasiUsername,
  validasiNoHp,
  validasiEmailOpsional,
  validasiPasswordBaru,
  validasiIdentitasAkun,
  parseIdPositif,
} from '../validasi.ts';
import { deteksiFormatGambar } from '../upload.ts';
import {
  cekStatusRateLimit,
  catatKegagalanRateLimit,
  resetRateLimit,
} from '../rate-limit.ts';

test('validasi identitas akun dan parseIdPositif', () => {
  assert.equal(validasiUsername('Budi_01').valid, true);
  assert.equal(validasiUsername('Budi_01').nilai, 'budi_01');
  assert.equal(validasiUsername('ab').valid, false);
  assert.equal(validasiUsername('budi spasi').valid, false);

  assert.equal(validasiNoHp('0812-3456-7890').nilai, '081234567890');
  assert.equal(validasiNoHp('12345').valid, false);

  assert.equal(validasiEmailOpsional('').nilai, null);
  assert.equal(validasiEmailOpsional('User@Example.com').nilai, 'user@example.com');
  assert.equal(validasiEmailOpsional('bukan-email').valid, false);

  assert.equal(validasiPasswordBaru('1234567').valid, false);
  assert.equal(validasiPasswordBaru('12345678').valid, true);

  const gabungan = validasiIdentitasAkun({
    username: ' Rina_99 ',
    no_hp: '0812 3456 7899',
    email: ' ',
  });
  assert.equal(gabungan.valid, true);
  if (gabungan.valid) {
    assert.equal(gabungan.username, 'rina_99');
    assert.equal(gabungan.no_hp, '081234567899');
    assert.equal(gabungan.email, null);
  }

  assert.equal(parseIdPositif('12'), 12);
  assert.equal(parseIdPositif('0'), null);
  assert.equal(parseIdPositif('-5'), null);
  assert.equal(parseIdPositif('abc'), null);
});

test('deteksiFormatGambar memverifikasi magic bytes biner (anti MIME spoofing)', () => {
  const fakeJpg = new TextEncoder().encode('<script>alert(1)</script>');
  assert.equal(deteksiFormatGambar(fakeJpg), null);

  const validJpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
  assert.equal(deteksiFormatGambar(validJpg), 'jpg');

  const validPng = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
  assert.equal(deteksiFormatGambar(validPng), 'png');

  const validWebp = new Uint8Array([
    0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
  ]);
  assert.equal(deteksiFormatGambar(validWebp), 'webp');
});

test('rate-limit mengunci tepat pada kegagalan ke-5 dan dapat di-reset', () => {
  const key = 'test:127.0.0.1:uji_user';
  resetRateLimit(key);

  for (let i = 1; i <= 4; i++) {
    const status = catatKegagalanRateLimit(key, 5, 60_000);
    assert.equal(status.terkunci, false);
    assert.equal(status.jumlah, i);
  }

  const keLima = catatKegagalanRateLimit(key, 5, 60_000);
  assert.equal(keLima.terkunci, true);
  assert.ok(keLima.sisaDetik > 0);

  resetRateLimit(key);
  assert.equal(cekStatusRateLimit(key).terkunci, false);
});

test('validasi real-time per kolom dan batas panjang sesuai skema DB', () => {
  // batasPanjangInput memotong sesuai batas maksimum
  const pot = batasPanjangInput('a'.repeat(35), MAX_USERNAME_LENGTH);
  assert.equal(pot.nilai.length, 30);
  assert.equal(pot.terpotong, true);

  // Username: disembunyikan saat mengetik normal, langsung peringatkan karakter terlarang & batas 30
  assert.equal(cekUsernameRealtime('ab'), null);
  assert.match(cekUsernameRealtime('ab', { cekMinimal: true }) ?? '', /minimal 3/i);
  assert.match(cekUsernameRealtime('Budi') ?? '', /huruf kecil/i);
  assert.match(cekUsernameRealtime('budi@') ?? '', /huruf kecil/i);
  assert.match(
    cekUsernameRealtime('a'.repeat(30), { terpotong: true }) ?? '',
    /maksimal 30/i
  );
  assert.equal(cekUsernameRealtime('budi_01', { cekMinimal: true }), null);

  // Nomor HP: hanya angka, 10-15 digit
  assert.equal(cekNoHpRealtime('0812'), null);
  assert.match(cekNoHpRealtime('0812a') ?? '', /hanya boleh berisi angka/i);
  assert.match(cekNoHpRealtime('0812', { cekMinimal: true }) ?? '', /minimal 10/i);
  assert.match(
    cekNoHpRealtime('0'.repeat(MAX_NO_HP_LENGTH), { terpotong: true }) ?? '',
    /maksimal 15/i
  );
  assert.equal(cekNoHpRealtime('081234567890', { cekMinimal: true }), null);

  // Email opsional: kosong valid, spasi langsung ditolak, format dicek saat blur
  assert.equal(cekEmailRealtime('', { cekFormat: true }), null);
  assert.match(cekEmailRealtime('a b@c.com') ?? '', /spasi/i);
  assert.equal(cekEmailRealtime('budi@'), null);
  assert.match(cekEmailRealtime('budi@', { cekFormat: true }) ?? '', /tidak valid/i);
  assert.match(
    cekEmailRealtime('a'.repeat(MAX_EMAIL_LENGTH), { terpotong: true }) ?? '',
    /maksimal 100/i
  );

  // Password & konfirmasi
  assert.equal(cekPasswordRealtime('1234'), null);
  assert.match(cekPasswordRealtime('1234', { cekMinimal: true }) ?? '', /minimal 8/i);
  assert.match(
    cekPasswordRealtime('a'.repeat(MAX_PASSWORD_LENGTH), { terpotong: true }) ?? '',
    /maksimal 72/i
  );
  assert.equal(validasiPasswordBaru('a'.repeat(73)).valid, false);
  assert.match(cekKonfirmasiPasswordRealtime('rahasia1', 'rahasia2') ?? '', /tidak sama/i);
  assert.equal(cekKonfirmasiPasswordRealtime('rahasia1', 'rahasia1', true), null);
});
