// Halaman Katalog (beranda): hero + peta matriks, rel Untuk Kamu, saringan katalog, rak, detail film.
import { USERS, ITEMS, seedValue, getFilmRating, isCellChanged, countChanges, hasInList } from './store.js';
import { esc, fmt, fmtVotes, ICON, applyPosterTint, animateNumbers, staggerIn, reducedMotion } from './ui.js';

export function createHome({ state, getFilms, getRec, getRecError, isRecLoading, onRate, onResetProfile, onToggleList, onRetry }) {
  const filter = { q: '', genre: '', mood: '', sort: 'imdb', shelf: 'favorites' };
  let openFilmId = null;
  let controlsBound = false;

  const $ = (id) => document.getElementById(id);

  function filmByCode(code) {
    return getFilms().find((f) => f.core === code);
  }
  function filmById(id) {
    return getFilms().find((f) => f.id === id);
  }

  function bindControls() {
    if (controlsBound) return;
    controlsBound = true;
    const films = getFilms();
    const moods = [...new Set(films.map((f) => f.mood))];
    $('mood').innerHTML = '<option value="">Semua</option>' + moods.map((m) => `<option value="${esc(m)}">${esc(m)}</option>`).join('');
    const genres = [...new Set(films.flatMap((f) => f.genres))].sort();
    $('genres').innerHTML = ['Semua', ...genres].map((g) => {
      const val = g === 'Semua' ? '' : g;
      return `<button type="button" class="chip" data-genre="${esc(val)}" aria-pressed="${val === ''}">${esc(g)}</button>`;
    }).join('');

    $('q').addEventListener('input', (e) => { filter.q = e.target.value.trim().toLowerCase(); renderGrid(); });
    $('mood').addEventListener('change', (e) => { filter.mood = e.target.value; renderGrid(); });
    $('sort').addEventListener('change', (e) => { filter.sort = e.target.value; renderGrid(); });
    $('genres').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-genre]');
      if (!btn) return;
      filter.genre = btn.dataset.genre;
      $('genres').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.genre === filter.genre)));
      renderGrid();
    });

    const openHandler = (e) => {
      const btn = e.target.closest('[data-open]');
      if (btn) openSheet(btn.dataset.open);
    };
    $('railList').addEventListener('click', (e) => {
      if (e.target.closest('[data-retry]')) return onRetry();
      if (e.target.closest('[data-reset-profile]')) return onResetProfile();
      openHandler(e);
    });
    $('grid').addEventListener('click', (e) => {
      if (e.target.closest('[data-clear-filter]')) {
        filter.q = ''; filter.genre = ''; filter.mood = '';
        $('q').value = ''; $('mood').value = '';
        $('genres').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.genre === '')));
        renderGrid();
        return;
      }
      openHandler(e);
    });
    $('shelfList').addEventListener('click', openHandler);
    $('shelfTabs').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-shelf]');
      if (!btn) return;
      filter.shelf = btn.dataset.shelf;
      renderShelf();
    });

    // Tutup dialog lewat backdrop atau tombol tutup
    const sheet = $('sheet');
    sheet.addEventListener('click', (e) => {
      if (e.target === sheet || e.target.closest('[data-close]')) closeSheet();
      const star = e.target.closest('[data-star]');
      if (star && openFilmId) {
        const film = filmById(openFilmId);
        const val = Number(star.dataset.star);
        onRate(film, val);
      }
      const act = e.target.closest('[data-list]');
      if (act && openFilmId) {
        onToggleList(act.dataset.list, openFilmId);
      }
    });
    sheet.addEventListener('cancel', (e) => {
      e.preventDefault();
      closeSheet();
    });
  }

  function renderHero() {
    const rec = getRec();
    const p = state.profile;
    const chg = countChanges(state, p);
    $('heroKicker').textContent = `Pengguna ${p} · Matriks R ∈ ℝ⁵ˣ⁶${chg ? ` · ${chg} sel diubah` : ''}`;

    const rated = rec ? rec.vector.filter((x) => x > 0).length : 0;
    const bestSim = rec ? [...rec.similarities].sort((a, b) => b.cos - a.cos)[0] : null;
    const top1 = rec?.top?.[0] || null;
    $('heroFacts').innerHTML = `
      <div><dt>Film inti dinilai</dt><dd>${rec ? `${rated} / 6` : '—'}</dd></div>
      <div><dt>Tetangga terdekat</dt><dd>${bestSim && bestSim.cos > 0 ? `${bestSim.user} · ${fmt(bestSim.cos, 4)}` : '—'}</dd></div>
      <div><dt>Prediksi teratas</dt><dd>${top1 ? `${top1.item} · ${fmt(top1.score, 2)}` : (rated === 6 ? 'Lengkap' : '—')}</dd></div>
    `;

    // Mini peta matriks 5×6
    const predSet = new Set((rec?.top || []).map((t) => t.item));
    const R = rec?.R;
    let html = '<span class="hm-h" aria-hidden="true"></span>' + ITEMS.map((c) => `<span class="hm-h">${c}</span>`).join('');
    USERS.forEach((u, ui) => {
      const isMeRow = u === p;
      html += `<span class="hm-u${isMeRow ? ' hm-row-on' : ''}">${u}</span>`;
      ITEMS.forEach((code, ci) => {
        const v = R ? R[ui][ci] : seedValue(u, code);
        const changed = isCellChanged(state, u, code);
        const isPred = isMeRow && v === 0 && predSet.has(code);
        const cls = ['hm-c', isMeRow ? 'hm-row-on' : '', changed ? 'is-me' : '', isPred ? 'is-pred' : ''].filter(Boolean).join(' ');
        html += `<span class="${cls}" data-v="${v}" title="${u} · ${code}: ${v || 'belum dinilai'}">${v || '·'}</span>`;
      });
    });
    html += `<span class="hm-cap"><span>Matriks rating 5×6</span><span class="num">Lab Matriks →</span></span>`;
    $('heroMatrix').innerHTML = html;
  }

  function renderRail(animate = false) {
    const el = $('railList');
    if (isRecLoading()) {
      el.innerHTML = [1, 2, 3].map(() => '<div class="pick"><div class="pick__poster sk"></div><div class="sk" style="height:56px"></div></div>').join('');
      return;
    }
    const err = getRecError();
    if (err) {
      el.innerHTML = `<div class="err"><p><strong>Mesin matriks gagal merespons</strong><small>${esc(err)}</small></p><button type="button" class="btn btn--solid" data-retry>Coba lagi</button></div>`;
      return;
    }
    const rec = getRec();
    if (!rec) return;
    const p = state.profile;
    const top = rec.top;
    if (!top.length) {
      const rated = rec.vector.filter((x) => x > 0).length;
      const chg = countChanges(state, p);
      el.innerHTML = `
        <div class="pick--empty wide">
          <strong>${rated === 6 ? `Semua 6 film matriks sudah dinilai Pengguna ${p}` : `Belum ada prediksi untuk Pengguna ${p}`}</strong>
          <span>${rated === 6 ? 'Hapus satu bintang pada film F1–F6 atau ganti profil untuk melihat prediksi.' : 'Beri bintang 1–5 pada minimal satu film berlabel F1–F6 agar cosine co-rated dapat dihitung.'}</span>
          ${chg ? '<button type="button" class="btn" data-reset-profile>Reset rating profil</button>' : ''}
        </div>
      `;
      return;
    }

    const firstFilm = filmByCode(top[0].item);
    if (firstFilm) applyPosterTint('./' + firstFilm.poster);

    let html = top.map((item, idx) => {
      const film = filmByCode(item.item);
      if (!film) return '';
      const why = item.contributors
        .slice()
        .sort((a, b) => b.sim - a.sim)
        .map((c) => `${c.user}: <span class="num">${c.rating}</span> (${fmt(c.sim, 2)})`)
        .join(' · ');
      const bars = item.contributors
        .map((c) => `<span title="${c.user} · cos ${fmt(c.sim, 4)}"><i style="transform:scaleX(${Math.max(0.05, c.sim).toFixed(3)})"></i></span>`)
        .join('');
      return `
        <button type="button" class="pick" data-open="${esc(film.id)}">
          <div class="pick__poster">
            <img src="./${esc(film.poster)}" alt="Poster ${esc(film.title)}" width="${film.posterW}" height="${film.posterH}">
            <span class="pick__rank">#${idx + 1} · ${item.item}</span>
          </div>
          <div>
            <div class="pick__score"><span data-count="${item.score}" data-dec="2">${fmt(item.score, 2)}</span><small>/ 5</small></div>
            <h3 class="pick__title">${esc(film.title)}</h3>
            <p class="pick__why">${why}</p>
            <div class="pick__bars" aria-hidden="true">${bars}</div>
          </div>
        </button>
      `;
    }).join('');

    if (top.length < 3) {
      html += `<div class="pick--empty"><strong>${top.length} film tersisa</strong><span>Film F1–F6 lain sudah dinilai Pengguna ${p}.</span></div>`;
    }
    el.innerHTML = html;
    if (animate) {
      staggerIn(el.querySelectorAll('.pick'));
      animateNumbers(el);
    }
  }

  function renderFilmCard(f, eager = false) {
    const rating = getFilmRating(state, f);
    const fav = hasInList(state, 'favorites', f.id);
    const wl = hasInList(state, 'watchlist', f.id);
    return `
      <button type="button" class="film" data-open="${esc(f.id)}">
        <div class="film__poster">
          <img src="./${esc(f.poster)}" alt="Poster ${esc(f.title)}" width="${f.posterW}" height="${f.posterH}" loading="${eager ? 'eager' : 'lazy'}">
          ${f.core ? `<span class="tag-core">${f.core}</span>` : ''}
          ${fav || wl ? `<span class="film__marks">${fav ? `<span>${ICON.heart}</span>` : ''}${wl ? `<span>${ICON.bookmark}</span>` : ''}</span>` : ''}
        </div>
        <h3 class="film__title">${esc(f.title)}</h3>
        <div class="film__meta">
          <span>${f.year}</span>
          <span class="num">${fmt(f.imdb, 1)}</span>
          ${rating ? `<span class="film__mine">${ICON.star}${rating}</span>` : ''}
        </div>
      </button>
    `;
  }

  function renderGrid() {
    const films = getFilms();
    let list = films.filter((f) => {
      if (filter.genre && !f.genres.includes(filter.genre)) return false;
      if (filter.mood && f.mood !== filter.mood) return false;
      if (filter.q) {
        const hay = `${f.title} ${f.original} ${f.director} ${f.core || ''} ${f.genres.join(' ')} ${f.mood}`.toLowerCase();
        if (!hay.includes(filter.q)) return false;
      }
      return true;
    });

    list = [...list].sort((a, b) => {
      if (filter.sort === 'imdb') return (b.imdb - a.imdb) || (b.votes - a.votes);
      if (filter.sort === 'new') return (b.year - a.year) || (b.imdb - a.imdb);
      if (filter.sort === 'old') return (a.year - b.year) || (b.imdb - a.imdb);
      return a.title.localeCompare(b.title, 'id');
    });

    $('catCount').textContent = `${list.length} / ${films.length}`;
    if (!list.length) {
      $('grid').innerHTML = `
        <div class="empty">
          <strong>Tidak ada film yang cocok</strong>
          <span>Ubah kata kunci atau lepas saringan genre/suasana.</span>
          <button type="button" class="btn" data-clear-filter>Reset saringan</button>
        </div>
      `;
      return;
    }
    $('grid').innerHTML = list.map((f, i) => renderFilmCard(f, i < 6)).join('');
  }

  function renderShelf() {
    const films = getFilms();
    const p = state.profile;
    const favIds = state.favorites?.[p] || [];
    const wlIds = state.watchlist?.[p] || [];
    const ratedFilms = films.filter((f) => getFilmRating(state, f) > 0);
    const tabs = [
      { id: 'favorites', label: 'Favorit', count: favIds.length },
      { id: 'watchlist', label: 'Tonton nanti', count: wlIds.length },
      { id: 'rated', label: 'Dinilai', count: ratedFilms.length },
    ];
    $('shelfTabs').innerHTML = tabs.map((t) =>
      `<button type="button" role="tab" data-shelf="${t.id}" aria-selected="${filter.shelf === t.id}">${t.label}<span class="num">${t.count}</span></button>`
    ).join('');

    let items = [];
    if (filter.shelf === 'favorites') items = favIds.map(filmById).filter(Boolean);
    else if (filter.shelf === 'watchlist') items = wlIds.map(filmById).filter(Boolean);
    else items = ratedFilms;

    if (!items.length) {
      const label = tabs.find((t) => t.id === filter.shelf)?.label || '';
      $('shelfList').innerHTML = `<div class="empty"><strong>${label} kosong</strong><span>Pilih film di katalog untuk menyimpannya di profil Pengguna ${p}.</span></div>`;
      return;
    }
    $('shelfList').innerHTML = items.map((f) => renderFilmCard(f)).join('');
  }

  function renderSheetContent(film) {
    const p = state.profile;
    const rec = getRec();
    const rating = getFilmRating(state, film);
    const fav = hasInList(state, 'favorites', film.id);
    const wl = hasInList(state, 'watchlist', film.id);
    const pred = film.core && rec ? rec.predictions.find((x) => x.item === film.core) : null;
    const seed = film.core ? seedValue(p, film.core) : 0;
    const changed = film.core && isCellChanged(state, p, film.core);

    const stars = [1, 2, 3, 4, 5].map((n) =>
      `<button type="button" class="${n <= rating ? 'on' : ''}" data-star="${n}" aria-label="${n} bintang">${ICON.star}</button>`
    ).join('');

    let colBlock = '';
    if (film.core) {
      const ci = ITEMS.indexOf(film.core);
      const R = rec?.R;
      const cells = USERS.map((u, ui) => {
        const v = R ? R[ui][ci] : seedValue(u, film.core);
        return `<div class="${u === p ? 'me' : ''}"><span>${u}</span><b class="${v ? '' : 'z'}">${v || '·'}</b></div>`;
      }).join('');
      const predNote = pred && pred.score !== null
        ? `<p class="note">Prediksi Pengguna ${p}: <span class="num">${fmt(pred.score, 2)} / 5</span> · <a class="link" href="#/lab/prediksi" data-close>Lihat hitungan</a></p>`
        : (rating > 0 ? `<p class="note">Sudah dinilai Pengguna ${p} (<span class="num">${rating}</span>), ikut membentuk cosine co-rated.</p>`
          : `<p class="note">Belum cukup tetangga co-rated untuk memprediksi film ini.</p>`);
      colBlock = `
        <div class="block">
          <div class="block__h"><span>Kolom ${film.core} di matriks R</span><span class="mono">5 × 1</span></div>
          <div class="colvec">${cells}</div>
          ${predNote}
        </div>
      `;
    }

    $('sheet').innerHTML = `
      <div class="sheet__bar">
        <span class="grab" aria-hidden="true"></span>
        <span class="mono" style="font-size:12px;color:var(--text-3)">${film.core ? `Matriks inti · ${film.core}` : 'Katalog · di luar matriks 5×6'}</span>
        <button type="button" class="btn btn--ghost" data-close aria-label="Tutup" style="width:40px;padding:0">${ICON.close}</button>
      </div>
      <div class="sheet__body">
        <div class="sheet__head">
          <div class="sheet__poster"><img src="./${esc(film.poster)}" alt="Poster ${esc(film.title)}"></div>
          <div>
            <h2 id="sheetTitle">${esc(film.title)}</h2>
            ${film.original && film.original !== film.title ? `<p class="sheet__orig">${esc(film.original)}</p>` : ''}
            <div class="meta-row">
              <span>${film.year}</span>
              ${film.runtime ? `<span>${film.runtime} mnt</span>` : ''}
              <span>IMDb <span class="num">${fmt(film.imdb, 1)}</span> (${fmtVotes(film.votes)})</span>
            </div>
            ${film.director ? `<div class="meta-row" style="margin-top:4px"><span>${esc(film.director)}</span></div>` : ''}
            <div class="pills">
              ${film.genres.map((g) => `<span class="pill">${esc(g)}</span>`).join('')}
              <span class="pill pill--mood">${esc(film.mood)}</span>
            </div>
          </div>
        </div>
        <p class="sheet__line">${esc(film.line)}</p>
        <div class="block">
          <div class="block__h">
            <span>Rating Pengguna ${p}</span>
            <span>${film.core ? (changed ? `diubah · asal ${seed || '·'}` : 'menggerakkan matriks') : 'catatan pribadi'}</span>
          </div>
          <div class="stars" role="group" aria-label="Beri rating 1 sampai 5">
            ${stars}
            <span class="val">${rating ? `${rating}/5` : '—'}</span>
            ${rating ? `<button type="button" class="clear" data-star="0">Hapus</button>` : ''}
          </div>
        </div>
        <div class="actions">
          <button type="button" class="btn" data-list="favorites" aria-pressed="${fav}">${ICON.heart}<span>${fav ? 'Di Favorit' : 'Favorit'}</span></button>
          <button type="button" class="btn" data-list="watchlist" aria-pressed="${wl}">${ICON.bookmark}<span>${wl ? 'Di Tonton Nanti' : 'Tonton nanti'}</span></button>
        </div>
        ${colBlock}
        <p class="src">Poster: <a href="${esc(film.source.file)}" target="_blank" rel="noopener">${film.source.tmdb ? 'TMDB' : 'Wikipedia'}</a> · Info: <a href="${esc(film.source.wikidata)}" target="_blank" rel="noopener">Wikidata</a></p>
      </div>
    `;
  }

  function openSheet(id) {
    const film = filmById(id);
    if (!film) return;
    openFilmId = id;
    renderSheetContent(film);
    const sheet = $('sheet');
    sheet.classList.remove('is-closing');
    if (!sheet.open) sheet.showModal();
  }

  function closeSheet() {
    const sheet = $('sheet');
    if (!sheet.open) return;
    openFilmId = null;
    if (reducedMotion()) { sheet.close(); return; }
    sheet.classList.add('is-closing');
    sheet.addEventListener('animationend', () => {
      sheet.classList.remove('is-closing');
      if (sheet.open) sheet.close();
    }, { once: true });
  }

  function render({ animateRail = false } = {}) {
    bindControls();
    renderHero();
    renderRail(animateRail);
    renderGrid();
    renderShelf();
    if (openFilmId && $('sheet').open) {
      const f = filmById(openFilmId);
      if (f) renderSheetContent(f);
    }
  }

  return { render, closeSheet };
}
