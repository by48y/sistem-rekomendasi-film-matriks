// Klien API ke backend /api/recommend dan /api/lab + data film lokal.
// Saat dideploy di host statis (*.github.io) tanpa runtime Node, memakai modul engine/http.js yang sama.
const IS_STATIC_PAGES = location.hostname.endsWith('.github.io');
let localEngine = null;

async function callEngine(name, body) {
  if (!localEngine) localEngine = await import('../engine/http.js');
  const out = localEngine.handle(name, 'POST', body);
  if (out.status >= 400) throw new Error(out.json?.error || `HTTP ${out.status}`);
  return out.json;
}

async function request(url, opts = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12000);
  try {
    const res = await fetch(url, { ...opts, signal: ctrl.signal });
    let payload = null;
    try { payload = await res.json(); } catch {}
    if (!res.ok) {
      const err = new Error(payload?.error || `HTTP ${res.status}`);
      err.status = res.status;
      throw err;
    }
    return payload;
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('Permintaan melampaui batas waktu');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchFilms() {
  return request('./data/films.json', { cache: 'default' });
}

async function postApi(name, body) {
  if (IS_STATIC_PAGES) return callEngine(name, body);
  return request(`./api/${name}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

export async function fetchRecommend(profile, overrides) {
  return postApi('recommend', { profile, overrides });
}

export async function fetchLab(profile, overrides) {
  return postApi('lab', { profile, overrides });
}
