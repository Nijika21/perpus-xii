import test from 'node:test';
import assert from 'node:assert/strict';
import {
  daftarHariBukaKeDepan,
  geserJikaMinggu,
  hitungHariBukaTerlambat,
  hitungJatuhTempoAwal,
  hitungPerubahanSkor,
} from '../tanggal.ts';

test('geserJikaMinggu menggeser hari Minggu ke Senin dan mempertahankan hari buka', () => {
  // 2026-11-22 adalah Minggu
  assert.equal(geserJikaMinggu('2026-11-22'), '2026-11-23');
  assert.equal(geserJikaMinggu('2026-11-21'), '2026-11-21');
});

test('hitungJatuhTempoAwal menambah 7 hari dan menggeser jika jatuh Minggu', () => {
  // 2026-11-15 (Minggu) + 7 = 2026-11-22 (Minggu) -> digeser ke 2026-11-23 (Senin)
  assert.equal(hitungJatuhTempoAwal('2026-11-15'), '2026-11-23');
  assert.equal(hitungJatuhTempoAwal('2026-11-19'), '2026-11-26');
});

test('daftarHariBukaKeDepan melewatkan Minggu dan mulai besok jika >= 15.00 WIB', () => {
  // Sabtu 2026-11-21 pukul 10.00 WIB -> [Sabtu 21, Senin 23, Selasa 24]
  const sabtuPagi = Date.UTC(2026, 10, 21, 3, 0, 0);
  assert.deepEqual(daftarHariBukaKeDepan(3, sabtuPagi), ['2026-11-21', '2026-11-23', '2026-11-24']);

  // Sabtu 2026-11-21 pukul 15.30 WIB -> mulai Senin 23
  const sabtuSore = Date.UTC(2026, 10, 21, 8, 30, 0);
  assert.deepEqual(daftarHariBukaKeDepan(3, sabtuSore), ['2026-11-23', '2026-11-24', '2026-11-25']);
});

test('hitungHariBukaTerlambat tidak menghitung hari Minggu', () => {
  // Jatuh tempo Sabtu 2026-11-21, kembali Senin 2026-11-23 -> hanya 1 hari buka (Senin)
  assert.equal(hitungHariBukaTerlambat('2026-11-21', '2026-11-23'), 1);
  // Tepat waktu atau lebih awal -> 0
  assert.equal(hitungHariBukaTerlambat('2026-11-21', '2026-11-21'), 0);
});

test('hitungPerubahanSkor mengikuti aturan bisnis dan clamp 0..150', () => {
  assert.deepEqual(hitungPerubahanSkor(false, 'baik', 100), { perubahan: 5, skorBaru: 105 });
  assert.deepEqual(hitungPerubahanSkor(false, 'baik', 148), { perubahan: 5, skorBaru: 150 });
  assert.deepEqual(hitungPerubahanSkor(true, 'baik', 100), { perubahan: -5, skorBaru: 95 });
  assert.deepEqual(hitungPerubahanSkor(true, 'rusak', 100), { perubahan: -20, skorBaru: 80 });
  assert.deepEqual(hitungPerubahanSkor(true, 'hilang', 10), { perubahan: -25, skorBaru: 0 });
});
