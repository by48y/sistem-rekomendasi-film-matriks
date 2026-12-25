// Entry point: router hash (#/ dan #/lab), pemilih profil A–E, sinkronisasi backend & state.
import { USERS, loadState, saveState, setCoreRating, setExtraRating, resetOverrides, toggleList } from './store.js';
import { fetchFilms, fetchRecommend, fetchLab } from './api.js';
import { toast, fmt } from './ui.js';
import { createHome } from './home.js';
import { createLab } from './lab.js';

const state = loadState();
let films = [];
let rec = null, recErr = null, recLoading = true;
let lab = null, labMs = 0, labErr = null, labLoading = false;
let reqSeq = 0;

function parseRoute() {
  const h = (location.hash || '#/').replace(/^#/, '');
  if (h.startsWith('/lab')) {
    const sec = h.split('/')[2] || null;
    return { view: 'lab', sec };
  }
  return { view: 'home', sec: null };
}

function renderProfiles() {
  const el = document.getElementById('profiles');
  el.innerHTML = `<span class="profiles__label">Pengguna</span>` + USERS.map((u) =>
    `<button type="button" role="radio" data-profile="${u}" aria-checked="${u === state.profile}" aria-label="Pengguna ${u}">${u}</button>`
  ).join('');
}

const home = createHome({
  state,
  getFilms: () => films,
  getRec: () => rec,
  getRecError: () => recErr,
  isRecLoading: () => recLoading,
  onRate: async (film, val) => {
    if (film.core) {
      setCoreRating(state, state.profile, film.core, val);
      labView.flashCell(state.profile, film.core);
      toast(`${state.profile} · <span class="num">${film.core}</span> = <span class="num">${val || '·'}</span> — matriks diperbarui`);
      await syncBackend({ animateRail: true });
    } else {
      setExtraRating(state, state.profile, film.id, val);
      toast(`${film.title}: <span class="num">${val ? `${val}/5` : 'dihapus'}</span> (catatan pribadi)`);
      home.render();
    }
  },
  onResetProfile: async () => {
    resetOverrides(state, state.profile);
    toast(`Rating matriks Pengguna <span class="num">${state.profile}</span> dikembalikan`);
    await syncBackend({ animateRail: true });
  },
  onToggleList: (key, filmId) => {
    const added = toggleList(state, key, filmId);
    const label = key === 'favorites' ? 'Favorit' : 'Tonton nanti';
    toast(added ? `Ditambahkan ke ${label}` : `Dihapus dari ${label}`);
    home.render();
  },
  onRetry: () => syncBackend({ animateRail: true }),
});

const labView = createLab({
  state,
  getFilms: () => films,
  getLab: () => lab,
  getLabMs: () => labMs,
  getLabError: () => labErr,
  isLabLoading: () => labLoading,
  onQuickRate: async (code, val) => {
    setCoreRating(state, state.profile, code, val);
    toast(`${state.profile} · <span class="num">${code}</span> = <span class="num">${val || '·'}</span> — Lab &amp; Beranda diperbarui`);
    await syncBackend({ animateRail: false });
  },
  onResetAll: async () => {
    resetOverrides(state);
    toast('Seluruh matriks dikembalikan ke data awal');
    await syncBackend({ animateRail: false });
  },
  onRetry: () => syncBackend({ animateRail: false }),
});

async function syncBackend({ animateRail = false, scrollSec = null } = {}) {
  const seq = ++reqSeq;
  const route = parseRoute();
  recLoading = !rec;
  recErr = null;
  if (route.view === 'lab') { labLoading = !lab; labErr = null; }
  if (route.view === 'home') home.render();
  else labView.render();

  const tasks = [fetchRecommend(state.profile, state.overrides)];
  if (route.view === 'lab') tasks.push(fetchLab(state.profile, state.overrides));

  const results = await Promise.allSettled(tasks);
  if (seq !== reqSeq) return;

  recLoading = false;
  if (results[0].status === 'fulfilled') {
    rec = results[0].value.data;
    recErr = null;
  } else {
    recErr = results[0].reason?.message || 'Gagal menghubungi /api/recommend';
  }

  if (route.view === 'lab') {
    labLoading = false;
    if (results[1]?.status === 'fulfilled') {
      lab = results[1].value.data;
      labMs = results[1].value.ms;
      labErr = null;
    } else {
      labErr = results[1]?.reason?.message || 'Gagal menghubungi /api/lab';
    }
  }

  if (route.view === 'home') home.render({ animateRail });
  else labView.render(scrollSec);
}

function applyRoute() {
  const { view, sec } = parseRoute();
  const vHome = document.getElementById('view-home');
  const vLab = document.getElementById('view-lab');
  document.querySelectorAll('.nav a').forEach((a) => {
    a.setAttribute('aria-current', a.dataset.nav === view ? 'page' : 'false');
  });
  if (view === 'lab') {
    home.closeSheet();
    vHome.hidden = true;
    vLab.hidden = false;
    vLab.classList.remove('is-in'); void vLab.offsetWidth; vLab.classList.add('is-in');
    if (!sec) window.scrollTo(0, 0);
    syncBackend({ scrollSec: sec });
  } else {
    labView.stopTimers();
    vLab.hidden = true;
    vHome.hidden = false;
    vHome.classList.remove('is-in'); void vHome.offsetWidth; vHome.classList.add('is-in');
    window.scrollTo(0, 0);
    if (rec && rec.profile === state.profile) home.render();
    else syncBackend({ animateRail: true });
  }
}

document.getElementById('profiles').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-profile]');
  if (!btn || btn.dataset.profile === state.profile) return;
  state.profile = btn.dataset.profile;
  saveState(state);
  renderProfiles();
  rec = null; lab = null;
  toast(`Beralih ke Pengguna <span class="num">${state.profile}</span>`);
  syncBackend({ animateRail: true });
});

window.addEventListener('hashchange', applyRoute);

// Inisialisasi
renderProfiles();
(async () => {
  try {
    const payload = await fetchFilms();
    films = payload.films || [];
    const fa = document.getElementById('fetchedAt');
    if (fa && payload.fetchedAt) fa.textContent = payload.fetchedAt;
    applyRoute();
  } catch (e) {
    recLoading = false;
    recErr = `Gagal memuat katalog film: ${e.message}`;
    document.getElementById('view-home').hidden = false;
    document.getElementById('railList').innerHTML = `<div class="err"><p><strong>Data katalog gagal dimuat</strong><small>${e.message}</small></p><button type="button" class="btn btn--solid" onclick="location.reload()">Muat ulang</button></div>`;
  }
})();
