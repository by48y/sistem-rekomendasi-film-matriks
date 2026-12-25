// Klien API ke backend /api/recommend dan /api/lab + data film lokal.
async function request(url, opts = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12000);
  try {
    const res = await fetch(url, { ...opts, signal: ctrl.signal });
    let payload = null;
    try { payload = await res.json(); } catch {}
    if (!res.ok) {
      throw new Error(payload?.error || `HTTP ${res.status}`);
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
  return request('/data/films.json', { cache: 'default' });
}

export async function fetchRecommend(profile, overrides) {
  return request('/api/recommend', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ profile, overrides }),
  });
}

export async function fetchLab(profile, overrides) {
  return request('/api/lab', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ profile, overrides }),
  });
}
