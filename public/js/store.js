// Penyimpanan lokal browser per profil (A–E): rating matriks, rating katalog, favorit, tonton nanti.
const KEY = 'proyeksi_v1';
export const USERS = ['A', 'B', 'C', 'D', 'E'];
export const ITEMS = ['F1', 'F2', 'F3', 'F4', 'F5', 'F6'];
export const SEED = [
  [5, 4, 0, 0, 3, 0],
  [5, 5, 4, 0, 2, 3],
  [1, 2, 5, 5, 0, 4],
  [4, 4, 0, 3, 5, 2],
  [2, 1, 4, 5, 0, 5],
];

const blank = () => ({ profile: 'A', overrides: {}, extraRatings: {}, favorites: {}, watchlist: {} });

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    const d = JSON.parse(raw);
    return {
      profile: USERS.includes(d?.profile) ? d.profile : 'A',
      overrides: d?.overrides && typeof d.overrides === 'object' ? d.overrides : {},
      extraRatings: d?.extraRatings && typeof d.extraRatings === 'object' ? d.extraRatings : {},
      favorites: d?.favorites && typeof d.favorites === 'object' ? d.favorites : {},
      watchlist: d?.watchlist && typeof d.watchlist === 'object' ? d.watchlist : {},
    };
  } catch {
    return blank();
  }
}

export function saveState(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
}

export function seedValue(profile, code) {
  const ui = USERS.indexOf(profile), ci = ITEMS.indexOf(code);
  return ui >= 0 && ci >= 0 ? SEED[ui][ci] : 0;
}

export function getFilmRating(state, film) {
  const p = state.profile;
  if (film.core) {
    const ov = state.overrides?.[p]?.[film.core];
    return typeof ov === 'number' ? ov : seedValue(p, film.core);
  }
  return state.extraRatings?.[p]?.[film.id] ?? 0;
}

export function isCellChanged(state, profile, code) {
  const ov = state.overrides?.[profile]?.[code];
  return typeof ov === 'number' && ov !== seedValue(profile, code);
}

export function countChanges(state, profile = null) {
  const list = profile ? [profile] : USERS;
  let n = 0;
  for (const u of list) {
    const row = state.overrides?.[u] || {};
    for (const [k, v] of Object.entries(row)) {
      if (v !== seedValue(u, k)) n++;
    }
  }
  return n;
}

export function setCoreRating(state, profile, code, val) {
  const next = { ...state.overrides, [profile]: { ...(state.overrides[profile] || {}) } };
  if (val === seedValue(profile, code)) {
    delete next[profile][code];
    if (!Object.keys(next[profile]).length) delete next[profile];
  } else {
    next[profile][code] = val;
  }
  state.overrides = next;
  saveState(state);
}

export function setExtraRating(state, profile, filmId, val) {
  const row = { ...(state.extraRatings[profile] || {}) };
  if (!val) delete row[filmId];
  else row[filmId] = val;
  state.extraRatings = { ...state.extraRatings, [profile]: row };
  saveState(state);
}

export function resetOverrides(state, profile = null) {
  if (profile) {
    const next = { ...state.overrides };
    delete next[profile];
    state.overrides = next;
  } else {
    state.overrides = {};
  }
  saveState(state);
}

export function toggleList(state, key, filmId) {
  const p = state.profile;
  const cur = new Set(state[key]?.[p] || []);
  const added = !cur.has(filmId);
  if (added) cur.add(filmId); else cur.delete(filmId);
  state[key] = { ...state[key], [p]: [...cur] };
  saveState(state);
  return added;
}

export function hasInList(state, key, filmId) {
  return (state[key]?.[state.profile] || []).includes(filmId);
}
