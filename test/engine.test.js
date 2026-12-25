import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { recommend } from '../engine/recommender.js';
import { buildLab } from '../engine/lab.js';
import { handle } from '../engine/http.js';
import { matmul, transpose, determinant, solve } from '../engine/linalg.js';

const r4 = (x) => Math.round(x * 1e4) / 1e4;
const r2 = (x) => Math.round(x * 100) / 100;

test('Skenario 1 · matriks awal, Pengguna A: cosine & prediksi sesuai spesifikasi', () => {
  const out = recommend({ profile: 'A' });
  const cos = Object.fromEntries(out.similarities.map((s) => [s.user, r4(s.cos)]));
  assert.deepEqual(cos, { B: 0.9815, C: 0.908, D: 0.9553, E: 0.9778 });
  assert.deepEqual(out.top.map((p) => [p.item, r2(p.score)]), [['F4', 4.33], ['F3', 4.32], ['F6', 3.5]]);
  const lab = buildLab({ profile: 'A' });
  assert.equal(lab.modules.spl.w.join(','), '3/17,1,9/17');
  assert.equal(lab.modules.det.value, '-17');
  assert.equal(lab.modules.det.cofactor, -17);
  assert.equal(lab.modules.spl.check.join(','), '5,4,3');
  assert.equal(lab.modules.det.singularDemo.value, '0');
  assert.ok(lab.modules.eigen.residual < 1e-8, 'A·v = λ·v');
  assert.equal(lab.modules.ops.gramStep.value, 51); // r_A · r_B
});

test('Skenario 2 · pengunjung menilai F4 = 1 sebagai A: matriks & rekomendasi berubah', () => {
  const body = { profile: 'A', overrides: { A: { F4: 1 } } };
  const out = recommend(body);
  assert.equal(out.R[0][3], 1);
  assert.equal(out.delta[0][3], 1);
  assert.ok(!out.top.some((p) => p.item === 'F4'), 'F4 sudah dinilai, tidak direkomendasikan');
  assert.deepEqual(out.top.map((p) => p.item), ['F3', 'F6']);
  const c = out.similarities.find((s) => s.user === 'C');
  assert.ok(c.coRated.includes('F4') && r4(c.cos) !== 0.908, 'cosine A–C ikut berubah');
  const lab = buildLab(body);
  assert.equal(lab.modules.ops.changed, 1);
  assert.equal(lab.R[0][3], 1);
});

test('Skenario 3 · kasus tepi: input salah, profil kosong, sistem singular', () => {
  assert.equal(handle('recommend', 'POST', { profile: 'Z' }).status, 400);
  assert.equal(handle('recommend', 'POST', { overrides: { A: { F9: 3 } } }).status, 400);
  assert.equal(handle('recommend', 'POST', { overrides: { A: { F1: 7 } } }).status, 400);
  const empty = { A: { F1: 0, F2: 0, F5: 0 } };
  const out = recommend({ profile: 'A', overrides: empty });
  assert.equal(out.top.length, 0, 'tanpa rating tidak ada prediksi');
  assert.equal(buildLab({ profile: 'A', overrides: empty }).modules.spl, null);
  const s = solve([[1, 2], [2, 4]], [3, 6]);
  assert.equal(s.unique, false);
  assert.equal(determinant([[1, 2], [2, 4]]).singular, true);
  // perkalian manual = definisi
  const A = [[1, 2, 3], [4, 5, 6]];
  assert.deepEqual(matmul(A, transpose(A)).C, [[14, 32], [32, 77]]);
});

test('Dataset uji · data/dataset-uji-matriks-5x6.json sinkron dengan mesin hitung', () => {
  const ds = JSON.parse(fs.readFileSync(new URL('../data/dataset-uji-matriks-5x6.json', import.meta.url), 'utf8'));
  const s1Ref = ds.acuan_pengujian.skenario_1_awal_pengguna_A;
  const s1Out = recommend(s1Ref.input);
  assert.deepEqual(s1Out.R, ds.matriks_R0);
  assert.deepEqual(
    Object.fromEntries(s1Out.similarities.map((s) => [s.user, r4(s.cos)])),
    s1Ref.cosine_co_rated
  );
  assert.deepEqual(
    s1Out.top.map((p) => [p.item, r2(p.score)]),
    s1Ref.rekomendasi_top_3.map((x) => [x.kode, x.prediksi])
  );
  const s2Ref = ds.acuan_pengujian.skenario_2_ubah_rating_A_F4_ke_1;
  const s2Out = recommend(s2Ref.input);
  assert.deepEqual(
    Object.fromEntries(s2Out.similarities.map((s) => [s.user, r4(s.cos)])),
    s2Ref.cosine_co_rated
  );
  assert.deepEqual(
    s2Out.top.map((p) => [p.item, r2(p.score)]),
    s2Ref.rekomendasi_tersisa.map((x) => [x.kode, x.prediksi])
  );
});
