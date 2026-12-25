// Aljabar linear manual. Tidak ada solver instan: setiap operasi ditulis sebagai loop
// supaya langkahnya bisa direkam dan ditampilkan di Lab Matriks.

// ---------- Pecahan eksak (untuk OBE pada matriks rating bilangan bulat) ----------
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
export class Frac {
  constructor(n, d = 1) {
    if (d === 0) throw new Error('Pembagi nol');
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d);
    this.n = n / g; this.d = d / g;
  }
  static of(x) { return x instanceof Frac ? x : new Frac(x, 1); }
  add(o) { o = Frac.of(o); return new Frac(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { o = Frac.of(o); return new Frac(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { o = Frac.of(o); return new Frac(this.n * o.n, this.d * o.d); }
  div(o) { o = Frac.of(o); return new Frac(this.n * o.d, this.d * o.n); }
  isZero() { return this.n === 0; }
  value() { return this.n / this.d; }
  toString() { return this.d === 1 ? String(this.n) : `${this.n}/${this.d}`; }
}
const snap = (M) => M.map((r) => r.map((x) => x.toString()));

// ---------- Operasi dasar ----------
export function transpose(A) {
  const T = [];
  for (let j = 0; j < A[0].length; j++) {
    T.push([]);
    for (let i = 0; i < A.length; i++) T[j].push(A[i][j]);
  }
  return T;
}

export function add(A, B) { return A.map((r, i) => r.map((x, j) => x + B[i][j])); }
export function sub(A, B) { return A.map((r, i) => r.map((x, j) => x - B[i][j])); }
export function scale(k, A) { return A.map((r) => r.map((x) => k * x)); }

// Algoritma manual #1: perkalian matriks C = A·B dengan tiga loop.
// trace = daftar [i,j] sel yang langkah penjumlahannya direkam.
export function matmul(A, B, trace = []) {
  const n = A.length, m = A[0].length, p = B[0].length;
  if (B.length !== m) throw new Error(`Ukuran tidak cocok ${n}x${m} · ${B.length}x${p}`);
  const C = [], steps = [];
  const want = new Set(trace.map(([i, j]) => `${i},${j}`));
  for (let i = 0; i < n; i++) {
    C.push([]);
    for (let j = 0; j < p; j++) {
      let s = 0; const terms = [];
      for (let k = 0; k < m; k++) {
        s += A[i][k] * B[k][j];
        if (want.has(`${i},${j}`)) terms.push({ k, a: A[i][k], b: B[k][j], partial: s });
      }
      C[i].push(s);
      if (terms.length) steps.push({ i, j, terms, value: s });
    }
  }
  return { C, steps, ops: n * p * m };
}

export function matVec(A, v) { return matmul(A, v.map((x) => [x])).C.map((r) => r[0]); }
export function dot(u, v) { let s = 0; for (let i = 0; i < u.length; i++) s += u[i] * v[i]; return s; }
export function norm(u) { return Math.sqrt(dot(u, u)); }

// ---------- Algoritma manual #2: eliminasi Gauss-Jordan (OBE) ----------
// Mengembalikan RREF + log setiap OBE beserta snapshot matriks.
export function rref(M0, augmentedCols = 0) {
  const M = M0.map((r) => r.map(Frac.of));
  const rows = M.length, cols = M[0].length, varCols = cols - augmentedCols;
  const steps = [{ op: 'awal', text: 'Matriks awal', m: snap(M) }];
  const pivots = [];
  let swaps = 0, pivotProduct = new Frac(1), r = 0;
  for (let c = 0; c < varCols && r < rows; c++) {
    let p = r;
    while (p < rows && M[p][c].isZero()) p++;
    if (p === rows) continue;
    if (p !== r) {
      [M[p], M[r]] = [M[r], M[p]]; swaps++;
      steps.push({ op: 'tukar', text: `R${r + 1} ↔ R${p + 1}`, m: snap(M), pivot: [r, c] });
    }
    const pv = M[r][c];
    pivotProduct = pivotProduct.mul(pv);
    if (!(pv.n === 1 && pv.d === 1)) {
      M[r] = M[r].map((x) => x.div(pv));
      steps.push({ op: 'skala', text: `R${r + 1} ← R${r + 1} ÷ ${pv}`, m: snap(M), pivot: [r, c] });
    }
    for (let i = 0; i < rows; i++) {
      if (i === r || M[i][c].isZero()) continue;
      const f = M[i][c];
      M[i] = M[i].map((x, j) => x.sub(f.mul(M[r][j])));
      steps.push({ op: 'kurang', text: `R${i + 1} ← R${i + 1} − (${f})·R${r + 1}`, m: snap(M), pivot: [r, c] });
    }
    pivots.push(c); r++;
  }
  return { M, steps, pivots, rank: pivots.length, swaps, pivotProduct };
}

// Determinan lewat OBE: det = (−1)^tukar × hasil kali pivot (sebelum dinormalkan).
export function determinant(A) {
  if (A.length !== A[0].length) throw new Error('Determinan hanya untuk matriks persegi');
  const res = rref(A);
  const full = res.rank === A.length;
  const det = full ? res.pivotProduct.mul(res.swaps % 2 ? -1 : 1) : new Frac(0);
  return { det, singular: !full, swaps: res.swaps, pivotProduct: res.pivotProduct, steps: res.steps, rank: res.rank };
}

// Ekspansi kofaktor 3x3 sebagai pembanding (aturan Sarrus).
export function det3(M) {
  const [[a, b, c], [d, e, f], [g, h, i]] = M;
  return a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
}

// SPL A·w = b lewat Gauss-Jordan pada matriks diperbesar [A | b].
export function solve(A, b) {
  const aug = A.map((r, i) => [...r, b[i]]);
  const res = rref(aug, 1);
  const n = A[0].length;
  const inconsistent = res.M.some((row) => row.slice(0, n).every((x) => x.isZero()) && !row[n].isZero());
  if (res.rank < n || inconsistent) return { ...res, unique: false, inconsistent, w: null };
  const w = res.M.slice(0, n).map((row) => row[n]);
  return { ...res, unique: true, inconsistent: false, w };
}

// ---------- Eigen: iterasi pangkat (power iteration), bukan solver instan ----------
export function powerIteration(S, maxIter = 60, tol = 1e-10) {
  let v = S.map(() => 1 / Math.sqrt(S.length));
  let lambda = 0;
  const iters = [];
  for (let k = 1; k <= maxIter; k++) {
    const w = matVec(S, v);
    const nw = norm(w);
    if (nw === 0) break;
    const next = w.map((x) => x / nw);
    const lam = dot(next, matVec(S, next)); // hasil bagi Rayleigh
    const delta = norm(next.map((x, i) => x - v[i])); // perubahan vektor antariterasi
    iters.push({ k, v: next, lambda: lam, delta });
    v = next; lambda = lam;
    if (delta < tol) break;
  }
  const Sv = matVec(S, v);
  const lv = v.map((x) => lambda * x);
  const residual = norm(Sv.map((x, i) => x - lv[i]));
  return { v, lambda, iters, Sv, lv, residual };
}
