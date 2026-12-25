// Mesin inti: matriks rating → vektor pengguna → cosine co-rated → prediksi berbobot.
import { dot, norm } from './linalg.js';

export const USERS = ['A', 'B', 'C', 'D', 'E'];
export const ITEMS = ['F1', 'F2', 'F3', 'F4', 'F5', 'F6'];
// 0 = belum menilai
export const SEED = [
  [5, 4, 0, 0, 3, 0],
  [5, 5, 4, 0, 2, 3],
  [1, 2, 5, 5, 0, 4],
  [4, 4, 0, 3, 5, 2],
  [2, 1, 4, 5, 0, 5],
];

export class InputError extends Error {}

// overrides: { A: { F4: 5 }, ... } — rating dari pengunjung. 0 = hapus rating.
export function validate(body) {
  const profile = body?.profile ?? 'A';
  if (!USERS.includes(profile)) throw new InputError('Profil harus A–E');
  const overrides = body?.overrides ?? {};
  if (typeof overrides !== 'object' || Array.isArray(overrides)) throw new InputError('overrides harus objek');
  for (const [u, row] of Object.entries(overrides)) {
    if (!USERS.includes(u)) throw new InputError(`Pengguna tidak dikenal: ${u}`);
    for (const [it, v] of Object.entries(row ?? {})) {
      if (!ITEMS.includes(it)) throw new InputError(`Film tidak dikenal: ${it}`);
      if (!Number.isInteger(v) || v < 0 || v > 5) throw new InputError(`Rating ${u}.${it} harus 0–5`);
    }
  }
  return { profile, overrides };
}

export function buildMatrix(overrides = {}) {
  const R = SEED.map((r) => [...r]);
  for (const [u, row] of Object.entries(overrides)) {
    for (const [it, v] of Object.entries(row)) R[USERS.indexOf(u)][ITEMS.indexOf(it)] = v;
  }
  const delta = R.map((r, i) => r.map((x, j) => x - SEED[i][j]));
  return { R, delta };
}

// Cosine hanya pada film yang dinilai keduanya (co-rated).
export function coRatedCosine(u, v) {
  const idx = [];
  for (let j = 0; j < u.length; j++) if (u[j] > 0 && v[j] > 0) idx.push(j);
  const us = idx.map((j) => u[j]), vs = idx.map((j) => v[j]);
  const d = dot(us, vs), nu = norm(us), nv = norm(vs);
  const cos = idx.length && nu && nv ? d / (nu * nv) : 0;
  return { idx, u: us, v: vs, dot: d, normU: nu, normV: nv, cos };
}

export function fullCosine(u, v) {
  const nu = norm(u), nv = norm(v);
  return nu && nv ? dot(u, v) / (nu * nv) : 0;
}

export function similarities(R, ui) {
  return USERS.map((name, vi) => (vi === ui ? null : { user: name, ...coRatedCosine(R[ui], R[vi]) })).filter(Boolean);
}

// r̂(u,j) = Σ sim(u,v)·r(v,j) / Σ sim(u,v), untuk tetangga v yang menilai j dan sim > 0.
export function predict(R, ui, sims) {
  const out = [];
  for (let j = 0; j < ITEMS.length; j++) {
    if (R[ui][j] > 0) continue;
    const contributors = sims
      .filter((s) => s.cos > 0 && R[USERS.indexOf(s.user)][j] > 0)
      .map((s) => ({ user: s.user, sim: s.cos, rating: R[USERS.indexOf(s.user)][j] }));
    const num = contributors.reduce((a, c) => a + c.sim * c.rating, 0);
    const den = contributors.reduce((a, c) => a + c.sim, 0);
    out.push({ item: ITEMS[j], col: j, score: den ? num / den : null, num, den, contributors });
  }
  return out.sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
}

export function recommend(body) {
  const { profile, overrides } = validate(body);
  const { R, delta } = buildMatrix(overrides);
  const ui = USERS.indexOf(profile);
  const sims = similarities(R, ui);
  const predictions = predict(R, ui, sims);
  return {
    profile, users: USERS, items: ITEMS, R, delta,
    vector: R[ui],
    similarities: sims.map(({ user, cos, idx }) => ({ user, cos, coRated: idx.map((j) => ITEMS[j]) })),
    predictions,
    top: predictions.filter((p) => p.score !== null).slice(0, 3),
  };
}
