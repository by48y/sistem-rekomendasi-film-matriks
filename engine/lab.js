// Jejak lengkap untuk halaman Lab Matriks: mesin inti + tujuh modul eksplorasi.
import { transpose, matmul, add, rref, determinant, det3, solve, powerIteration, matVec, Frac } from './linalg.js';
import { USERS, ITEMS, SEED, validate, buildMatrix, similarities, predict, fullCosine, coRatedCosine } from './recommender.js';

const fr = (x) => x.toString();
// Sumbu selera untuk transformasi linear: F1, F2, F5 (aksi/sains) vs F3, F4, F6 (drama/animasi)
const AXES = ['Aksi · sains', 'Drama · animasi'];
const P = [
  [1 / 3, 1 / 3, 0, 0, 1 / 3, 0],
  [0, 0, 1 / 3, 1 / 3, 0, 1 / 3],
];

export function buildLab(body) {
  const { profile, overrides } = validate(body);
  const { R, delta } = buildMatrix(overrides);
  const ui = USERS.indexOf(profile);
  const u = R[ui];

  // ---------- MESIN INTI ----------
  const simsFull = similarities(R, ui);
  const sims = simsFull.map((s) => ({
    user: s.user,
    coRated: s.idx.map((j) => ITEMS[j]),
    u: s.u, v: s.v,
    terms: s.u.map((x, k) => [x, s.v[k]]),
    dot: s.dot, normU: s.normU, normV: s.normV, cos: s.cos,
    fullCos: fullCosine(u, R[USERS.indexOf(s.user)]),
  }));
  const predictions = predict(R, ui, simsFull);
  const top = predictions.filter((p) => p.score !== null).slice(0, 3);

  // ---------- 1. Operasi & transpose ----------
  const Rt = transpose(R);
  const ranked = [...sims].sort((a, b) => b.cos - a.cos);
  const best = ranked[0];
  const bi = best ? USERS.indexOf(best.user) : (ui + 1) % USERS.length;
  const gram = matmul(R, Rt, [[ui, bi]]);
  const ops = {
    Rt, delta, seed: SEED, sumCheck: add(SEED, delta),
    changed: delta.flat().filter((x) => x !== 0).length,
    gram: gram.C, gramStep: gram.steps[0], gramOps: gram.ops, pair: [profile, USERS[bi]],
  };

  // ---------- 4–5. SPL M·w = b dengan OBE ----------
  const rated = ITEMS.map((_, j) => j).filter((j) => u[j] > 0);
  const nbrs = ranked.filter((s) => s.cos > 0);
  const n = Math.min(3, rated.length, nbrs.length);
  let spl = null, det = null;
  if (n >= 2) {
    const rows = rated.slice(0, n), cols = nbrs.slice(0, n).map((s) => s.user);
    const M = rows.map((j) => cols.map((c) => R[USERS.indexOf(c)][j]));
    const b = rows.map((j) => u[j]);
    const sol = solve(M, b);
    const d = determinant(M);
    let check = null;
    if (sol.unique) {
      check = M.map((row) => row.reduce((acc, x, k) => acc.add(sol.w[k].mul(x)), new Frac(0)).toString());
    }
    spl = {
      rows: rows.map((j) => ITEMS[j]), cols, M, b,
      steps: sol.steps, unique: sol.unique, inconsistent: sol.inconsistent, rank: sol.rank,
      w: sol.w ? sol.w.map(fr) : null, wNum: sol.w ? sol.w.map((x) => x.value()) : null, check,
    };
    // Kontras: ganti kolom terakhir dengan jumlah dua kolom pertama → pasti singular
    const Ms = M.map((r) => [...r.slice(0, n - 1), r[0] + r[1]].slice(0, n));
    if (n === 2) Ms.forEach((r) => (r[1] = 2 * r[0]));
    const ds = determinant(Ms);
    det = {
      M, value: fr(d.det), singular: d.singular, swaps: d.swaps, pivotProduct: fr(d.pivotProduct),
      steps: d.steps, cofactor: n === 3 ? det3(M) : M[0][0] * M[1][1] - M[0][1] * M[1][0],
      singularDemo: { M: Ms, value: fr(ds.det), rank: ds.rank, rule: n === 2 ? 'k2 = 2·k1' : `k${n} = k1 + k2` },
    };
  }

  // ---------- 6. Ruang vektor ----------
  const red = rref(R);
  const others = R.filter((_, i) => i !== ui);
  const rOthers = rref(others).rank;
  const rWith = rref([...others, u]).rank;
  const space = {
    rank: red.rank, pivots: red.pivots.map((c) => ITEMS[c]), nullity: ITEMS.length - red.rank,
    rref: red.M.map((r) => r.map(fr)), steps: red.steps.length,
    rankOthers: rOthers, rankWith: rWith, inSpan: rOthers === rWith,
  };

  // ---------- 7. Eigen: matriks kemiripan S (5×5) ----------
  const S = USERS.map((_, i) => USERS.map((__, j) => (i === j ? 1 : coRatedCosine(R[i], R[j]).cos)));
  const eig = powerIteration(S);
  const eigen = {
    S, lambda: eig.lambda, v: eig.v, Sv: eig.Sv, lv: eig.lv, residual: eig.residual,
    iters: eig.iters.slice(0, 6).concat(eig.iters.length > 6 ? [eig.iters[eig.iters.length - 1]] : []),
    count: eig.iters.length,
  };

  // ---------- 8. Transformasi linear T: R^6 → R^2 ----------
  const pts = USERS.map((name, i) => ({ user: name, xy: matVec(P, R[i]) }));
  const sumV = u.map((x, k) => x + R[bi][k]);
  const transform = {
    P, axes: AXES, points: pts,
    linearity: {
      pair: [profile, USERS[bi]],
      left: matVec(P, sumV),
      right: matVec(P, u).map((x, k) => x + matVec(P, R[bi])[k]),
    },
  };

  // ---------- Keterbatasan cosine (angka nyata) ----------
  const limits = sims.map((s) => {
    const diffs = s.u.map((x, k) => Math.abs(x - s.v[k]));
    return { user: s.user, n: s.coRated.length, cos: s.cos, fullCos: s.fullCos, maxDiff: Math.max(0, ...diffs),
      worst: s.coRated[diffs.indexOf(Math.max(...diffs))] ?? null };
  });

  return {
    profile, users: USERS, items: ITEMS, R, vector: u,
    core: { sims, predictions, top },
    modules: { ops, det, spl, space, eigen, transform },
    limits,
  };
}
