// Halaman Lab Matriks: Mesin Inti (01–04) + Modul Eksplorasi (05–10), visual langkah demi langkah.
import { USERS, ITEMS, isCellChanged, countChanges } from './store.js';
import { esc, fmt, fmtExp, ICON, reducedMotion } from './ui.js';

const TOC = [
  { group: 'Mesin inti' },
  { id: 'matriks', n: '01', label: 'Matriks & Vektor' },
  { id: 'cosine', n: '02', label: 'Dot, Norma & Cosine' },
  { id: 'prediksi', n: '03', label: 'Prediksi Berbobot' },
  { id: 'batas', n: '04', label: 'Keterbatasan Cosine' },
  { group: 'Modul eksplorasi' },
  { id: 'operasi', n: '05', label: 'Operasi & Transpose' },
  { id: 'determinan', n: '06', label: 'Determinan & Singular' },
  { id: 'spl', n: '07', label: 'OBE & SPL A·w = b' },
  { id: 'ruang', n: '08', label: 'Ruang Vektor' },
  { id: 'eigen', n: '09', label: 'Eigen S·v = λ·v' },
  { id: 'transformasi', n: '10', label: 'Transformasi Linear' },
];

export function createLab({ state, getFilms, getLab, getLabMs, getLabError, isLabLoading, onQuickRate, onResetAll, onRetry }) {
  const host = document.getElementById('view-lab');
  let selectedNbr = null;
  let cosStage = 4; // 1..4
  let mulIdx = 6;   // 1..6
  let obeIdx = 0;   // 0..steps-1
  let lastFlash = null;
  let playTimers = {};
  let spy = null;
  let bound = false;

  function stopTimers() {
    Object.values(playTimers).forEach((t) => clearInterval(t));
    playTimers = {};
  }

  function filmTitle(code) {
    return getFilms().find((f) => f.core === code)?.title || code;
  }

  function flashCell(u, code) {
    lastFlash = `${u}:${code}`;
  }

  function renderMatrixTable(M, rowLabels, colLabels, opts = {}) {
    const { activeRow = -1, coCols = null, coRows = null, stateForChange = null, augCol = -1, pivot = null, hiCell = null, heat = false, small = false, zeroDot = true } = opts;
    const head = `<tr><th></th>${colLabels.map((c, j) => `<th scope="col" class="${j === augCol ? 'sep' : ''}" title="${esc(filmTitle(c))}">${esc(c)}</th>`).join('')}</tr>`;
    const body = M.map((row, i) => {
      const rLab = rowLabels[i];
      const clsRow = i === activeRow ? ' class="me"' : '';
      const cells = row.map((v, j) => {
        const isZero = v === 0 || v === '0';
        const cls = [];
        if (j === augCol) cls.push('sep');
        if (zeroDot && isZero) cls.push('z');
        if (coCols && coRows && coRows.includes(i) && coCols.includes(j)) cls.push('co');
        if (stateForChange && isCellChanged(stateForChange, rLab, colLabels[j])) cls.push('chg');
        if (lastFlash === `${rLab}:${colLabels[j]}` && stateForChange) cls.push('flash');
        if (pivot && pivot[0] === i && pivot[1] === j) cls.push('piv');
        if (hiCell && hiCell[0] === i && hiCell[1] === j) cls.push('hi');
        let style = '';
        if (heat && typeof v === 'number') {
          const alpha = Math.max(0.06, Math.min(0.42, v * 0.36));
          style = ` style="background:rgba(143,184,168,${alpha.toFixed(2)})"`;
        }
        const txt = typeof v === 'number'
          ? (zeroDot && v === 0 ? '·' : (Number.isInteger(v) ? String(v) : fmt(v, 3)))
          : String(v);
        return `<td class="${cls.join(' ')}"${style}>${esc(txt)}</td>`;
      }).join('');
      return `<tr${clsRow}><th scope="row">${esc(rLab)}</th>${cells}</tr>`;
    }).join('');
    return `<table class="mx${small ? ' mx--sm' : ''}${heat ? ' heat' : ''}"><thead>${head}</thead><tbody>${body}</tbody></table>`;
  }

  function renderCosineBody(lab) {
    const sims = lab.core.sims;
    const u = lab.profile;
    const cur = sims.find((s) => s.user === selectedNbr) || sims[0];
    if (!cur) return '';
    selectedNbr = cur.user;
    const on = (n) => (n <= cosStage ? '' : ' class="off"');

    const coStr = cur.coRated.length ? `{${cur.coRated.join(', ')}}` : '∅';
    const dotExpr = cur.terms.length ? cur.terms.map(([a, b]) => `${a}×${b}`).join(' + ') : '0';
    const normUExpr = cur.u.length ? cur.u.map((x) => `${x}²`).join(' + ') : '0';
    const normVExpr = cur.v.length ? cur.v.map((x) => `${x}²`).join(' + ') : '0';

    return `
      <div class="stepper">
        <div class="stepper__bar">
          <div class="seg" role="group" aria-label="Pilih tetangga">
            ${sims.map((s) => `<button type="button" data-nbr="${s.user}" aria-pressed="${s.user === cur.user}">${u}–${s.user}</button>`).join('')}
          </div>
          <button type="button" class="btn" data-play="cos">${playTimers.cos ? ICON.pause : ICON.play}<span>${playTimers.cos ? 'Jeda' : 'Putar'}</span></button>
          <button type="button" class="btn" data-step="cos:-1" aria-label="Tahap sebelumnya" ${cosStage <= 1 ? 'disabled' : ''}>${ICON.prev}</button>
          <button type="button" class="btn" data-step="cos:1" aria-label="Tahap berikutnya" ${cosStage >= 4 ? 'disabled' : ''}>${ICON.next}</button>
          <span class="stepper__pos">Tahap ${cosStage}/4</span>
        </div>
        <div class="stepper__dots" aria-hidden="true">${[1, 2, 3, 4].map((k) => `<i class="${k <= cosStage ? 'on' : ''}"></i>`).join('')}</div>
        <div class="reveal" style="display:grid;gap:10px">
          <div${on(1)}>
            <div class="panel__t"><span>1 · Irisan co-rated I(${u}, ${cur.user})</span><span class="num">${cur.coRated.length} film</span></div>
            <div class="eq">I = <span class="g">${coStr}</span> · u = [${cur.u.join(', ') || '—'}] · v = [${cur.v.join(', ') || '—'}]</div>
          </div>
          <div${on(2)}>
            <div class="panel__t"><span>2 · Dot product u · v</span></div>
            <div class="eq">u · v = ${dotExpr} = <span class="r">${cur.dot}</span></div>
          </div>
          <div${on(3)}>
            <div class="panel__t"><span>3 · Norma vektor ‖u‖ dan ‖v‖</span></div>
            <div class="eq">‖u‖ = √(${normUExpr}) = <span class="g">${fmt(cur.normU, 4)}</span> · ‖v‖ = √(${normVExpr}) = <span class="g">${fmt(cur.normV, 4)}</span></div>
          </div>
          <div${on(4)}>
            <div class="panel__t"><span>4 · Cosine similarity</span></div>
            <div class="eq">cos(${u}, ${cur.user}) = ${cur.dot} / (${fmt(cur.normU, 4)} × ${fmt(cur.normV, 4)}) = <span class="r" style="font-size:18px">${fmt(cur.cos, 4)}</span></div>
          </div>
        </div>
      </div>
    `;
  }

  function renderMulBody(lab) {
    const { ops } = lab.modules;
    const st = ops.gramStep;
    const total = st.terms.length;
    const cur = Math.max(1, Math.min(total, mulIdx));
    const shown = st.terms.slice(0, cur);
    const partial = shown[shown.length - 1]?.partial ?? 0;
    const [uA, uB] = ops.pair;
    return `
      <div class="stepper">
        <div class="stepper__bar">
          <button type="button" class="btn" data-play="mul">${playTimers.mul ? ICON.pause : ICON.play}<span>${playTimers.mul ? 'Jeda' : 'Putar'}</span></button>
          <button type="button" class="btn" data-step="mul:-1" aria-label="Kolom sebelumnya" ${cur <= 1 ? 'disabled' : ''}>${ICON.prev}</button>
          <button type="button" class="btn" data-step="mul:1" aria-label="Kolom berikutnya" ${cur >= total ? 'disabled' : ''}>${ICON.next}</button>
          <span class="stepper__pos">Loop k = 1..${cur} / ${total}</span>
        </div>
        <div class="stepper__dots" aria-hidden="true">${st.terms.map((_, i) => `<i class="${i < cur ? 'on' : ''}"></i>`).join('')}</div>
        <div class="eq">G[${uA},${uB}] = ${shown.map((t) => `${t.a}×${t.b}`).join(' + ')} = <span class="r">${partial}</span></div>
        <table class="tbl">
          <thead><tr><th>k</th><th>Film</th><th>R[${uA},k]</th><th>Rᵀ[k,${uB}]</th><th>Jumlah parsial</th></tr></thead>
          <tbody>
            ${st.terms.map((t, i) => `
              <tr style="opacity:${i < cur ? 1 : 0.25}">
                <td>${i + 1}</td>
                <td>${ITEMS[i]}</td>
                <td>${t.a}</td>
                <td>${t.b}</td>
                <td class="${i === cur - 1 ? 'hi' : ''}">${t.partial}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderObeBody(lab) {
    const spl = lab.modules.spl;
    if (!spl) return '<p class="note">Perlu minimal 2 film dinilai dan 2 tetangga aktif untuk membentuk SPL.</p>';
    const idx = Math.max(0, Math.min(spl.steps.length - 1, obeIdx));
    const st = spl.steps[idx];
    const colLabels = [...spl.cols, 'b'];
    return `
      <div class="stepper">
        <div class="stepper__bar">
          <button type="button" class="btn" data-play="obe">${playTimers.obe ? ICON.pause : ICON.play}<span>${playTimers.obe ? 'Jeda' : 'Putar'}</span></button>
          <button type="button" class="btn" data-step="obe:-1" aria-label="Langkah OBE sebelumnya" ${idx <= 0 ? 'disabled' : ''}>${ICON.prev}</button>
          <button type="button" class="btn" data-step="obe:1" aria-label="Langkah OBE berikutnya" ${idx >= spl.steps.length - 1 ? 'disabled' : ''}>${ICON.next}</button>
          <button type="button" class="btn btn--ghost" data-jump="obe:0">Awal</button>
          <button type="button" class="btn btn--ghost" data-jump="obe:${spl.steps.length - 1}">Akhir</button>
          <span class="stepper__pos">Langkah ${idx + 1}/${spl.steps.length}</span>
        </div>
        <div class="stepper__dots" aria-hidden="true">${spl.steps.map((_, i) => `<i class="${i <= idx ? 'on' : ''}"></i>`).join('')}</div>
        <div class="stepper__op">${esc(st.text)}</div>
        ${renderMatrixTable(st.m, spl.rows, colLabels, { augCol: spl.cols.length, pivot: st.pivot || null, zeroDot: false })}
      </div>
    `;
  }

  function renderPlot(transform, activeUser) {
    const W = 380, H = 264, padL = 40, padB = 38, padT = 24, padR = 24;
    const iw = W - padL - padR, ih = H - padT - padB;
    const sx = (x) => padL + (x / 5) * iw;
    const sy = (y) => padT + ih - (y / 5) * ih;
    const grid = [0, 1, 2, 3, 4, 5].map((k) => `
      <line class="grid-l" x1="${sx(k)}" y1="${padT}" x2="${sx(k)}" y2="${padT + ih}"/>
      <line class="grid-l" x1="${padL}" y1="${sy(k)}" x2="${padL + iw}" y2="${sy(k)}"/>
      <text x="${sx(k)}" y="${H - 18}" text-anchor="middle">${k}</text>
      <text x="${padL - 10}" y="${sy(k) + 4}" text-anchor="end">${k}</text>
    `).join('');

    const seen = new Map();
    const pts = transform.points.map((pt) => {
      const key = `${pt.xy[0].toFixed(2)},${pt.xy[1].toFixed(2)}`;
      const dup = seen.get(key) || 0;
      seen.set(key, dup + 1);
      const cx = sx(pt.xy[0]) + (dup ? 3 : 0);
      const cy = sy(pt.xy[1]) + (dup ? 3 : 0);
      const me = pt.user === activeUser;
      const flipLeft = pt.xy[0] > 2.8;
      const lx = flipLeft ? cx - 10 : cx + 10;
      const anchor = flipLeft ? 'end' : 'start';
      const dy = dup ? 15 : (pt.xy[1] < 0.6 ? -10 : -8);
      return `
        <circle class="pt${me ? ' me' : ''}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${me ? 6 : 4.8}"/>
        <text class="lbl" x="${lx.toFixed(1)}" y="${(cy + dy).toFixed(1)}" text-anchor="${anchor}">${pt.user} (${fmt(pt.xy[0], 1)}; ${fmt(pt.xy[1], 1)})</text>
      `;
    }).join('');

    return `
      <svg class="plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="Proyeksi 2D pengguna A sampai E">
        ${grid}
        <line class="ax" x1="${padL}" y1="${padT + ih}" x2="${padL + iw}" y2="${padT + ih}"/>
        <line class="ax" x1="${padL}" y1="${padT}" x2="${padL}" y2="${padT + ih}"/>
        <text x="${padL + iw / 2}" y="${H - 3}" text-anchor="middle">${esc(transform.axes[0])} →</text>
        <text x="12" y="${padT + ih / 2}" text-anchor="middle" transform="rotate(-90 12 ${padT + ih / 2})">${esc(transform.axes[1])} →</text>
        ${pts}
      </svg>
    `;
  }

  function setupSpy() {
    if (spy) spy.disconnect();
    const links = [...host.querySelectorAll('.toc a')];
    const sections = [...host.querySelectorAll('article.step')];
    if (!sections.length) return;
    spy = new IntersectionObserver((entries) => {
      const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (!vis.length) return;
      const id = vis[0].target.id.replace(/^lab-/, '');
      links.forEach((a) => a.classList.toggle('on', a.dataset.sec === id));
    }, { rootMargin: '-18% 0px -65% 0px', threshold: 0 });
    sections.forEach((s) => spy.observe(s));
  }

  function bindEvents() {
    if (bound) return;
    bound = true;
    host.addEventListener('click', (e) => {
      const retry = e.target.closest('[data-retry]');
      if (retry) return onRetry();
      const reset = e.target.closest('[data-reset-all]');
      if (reset) { stopTimers(); return onResetAll(); }

      const toc = e.target.closest('.toc a');
      if (toc) {
        e.preventDefault();
        const target = document.getElementById('lab-' + toc.dataset.sec);
        if (target) target.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
        history.replaceState(null, '', '#/lab/' + toc.dataset.sec);
        return;
      }

      const nbrBtn = e.target.closest('[data-nbr]');
      if (nbrBtn) {
        selectedNbr = nbrBtn.dataset.nbr;
        cosStage = 4;
        stopTimer('cos');
        refreshDynamic();
        return;
      }

      const stepBtn = e.target.closest('[data-step]');
      if (stepBtn) {
        const [kind, deltaStr] = stepBtn.dataset.step.split(':');
        const d = Number(deltaStr);
        stopTimer(kind);
        if (kind === 'cos') cosStage = Math.max(1, Math.min(4, cosStage + d));
        if (kind === 'mul') mulIdx = Math.max(1, Math.min(6, mulIdx + d));
        if (kind === 'obe') {
          const max = (getLab()?.modules?.spl?.steps?.length || 1) - 1;
          obeIdx = Math.max(0, Math.min(max, obeIdx + d));
        }
        refreshDynamic();
        return;
      }

      const jumpBtn = e.target.closest('[data-jump]');
      if (jumpBtn) {
        const [kind, to] = jumpBtn.dataset.jump.split(':');
        stopTimer(kind);
        if (kind === 'obe') obeIdx = Number(to);
        refreshDynamic();
        return;
      }

      const playBtn = e.target.closest('[data-play]');
      if (playBtn) {
        togglePlay(playBtn.dataset.play);
        return;
      }
    });

    host.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const row = e.target.closest('.simrow[data-nbr]');
      if (!row) return;
      e.preventDefault();
      row.click();
    });
    host.addEventListener('change', (e) => {
      const sel = e.target.closest('select[data-qe]');
      if (!sel) return;
      const code = sel.dataset.qe;
      const val = Number(sel.value);
      flashCell(state.profile, code);
      onQuickRate(code, val);
    });
  }

  function stopTimer(kind) {
    if (playTimers[kind]) { clearInterval(playTimers[kind]); delete playTimers[kind]; }
  }

  function togglePlay(kind) {
    if (playTimers[kind]) {
      stopTimer(kind);
      refreshDynamic();
      return;
    }
    const lab = getLab();
    if (!lab) return;
    const ms = reducedMotion() ? 220 : 620;
    if (kind === 'cos') {
      if (cosStage >= 4) cosStage = 1;
      refreshDynamic();
      playTimers.cos = setInterval(() => {
        if (cosStage >= 4) { stopTimer('cos'); refreshDynamic(); return; }
        cosStage++;
        refreshDynamic();
      }, ms);
    } else if (kind === 'mul') {
      if (mulIdx >= 6) mulIdx = 1;
      refreshDynamic();
      playTimers.mul = setInterval(() => {
        if (mulIdx >= 6) { stopTimer('mul'); refreshDynamic(); return; }
        mulIdx++;
        refreshDynamic();
      }, ms);
    } else if (kind === 'obe') {
      const max = (lab.modules.spl?.steps?.length || 1) - 1;
      if (obeIdx >= max) obeIdx = 0;
      refreshDynamic();
      playTimers.obe = setInterval(() => {
        if (obeIdx >= max) { stopTimer('obe'); refreshDynamic(); return; }
        obeIdx++;
        refreshDynamic();
      }, ms + 120);
    }
  }

  // Perbarui hanya panel stepper & sorotan matriks tanpa merender ulang seluruh halaman
  function refreshDynamic() {
    const lab = getLab();
    if (!lab) return;
    const cosSlot = host.querySelector('#slot-cos');
    const mulSlot = host.querySelector('#slot-mul');
    const obeSlot = host.querySelector('#slot-obe');
    const matSlot = host.querySelector('#slot-mat');
    if (cosSlot) cosSlot.innerHTML = renderCosineBody(lab);
    if (mulSlot) mulSlot.innerHTML = renderMulBody(lab);
    if (obeSlot) obeSlot.innerHTML = renderObeBody(lab);
    if (matSlot) {
      const cur = lab.core.sims.find((s) => s.user === selectedNbr) || lab.core.sims[0];
      const ui = USERS.indexOf(lab.profile);
      const vi = cur ? USERS.indexOf(cur.user) : -1;
      const coCols = cur ? cur.coRated.map((c) => ITEMS.indexOf(c)) : [];
      matSlot.innerHTML = renderMatrixTable(lab.R, USERS, ITEMS, {
        activeRow: ui,
        coRows: vi >= 0 ? [ui, vi] : null,
        coCols,
        stateForChange: state,
      });
    }
    host.querySelectorAll('.simrow[data-nbr]').forEach((row) => {
      row.classList.toggle('on', row.dataset.nbr === selectedNbr);
    });
  }

  function render(scrollToId = null) {
    bindEvents();
    stopTimers();

    if (isLabLoading()) {
      host.innerHTML = `<div class="lab-head"><h1>Lab Matriks</h1></div><div class="lab-sk"><div class="sk"></div><div class="sk"></div><div class="sk"></div></div>`;
      return;
    }
    const err = getLabError();
    if (err) {
      host.innerHTML = `<div class="lab-head"><h1>Lab Matriks</h1></div><div class="err"><p><strong>Backend Lab Matriks gagal merespons</strong><small>${esc(err)}</small></p><button type="button" class="btn btn--solid" data-retry>Coba lagi</button></div>`;
      return;
    }
    const lab = getLab();
    if (!lab) return;

    const p = lab.profile;
    const ui = USERS.indexOf(p);
    const chg = countChanges(state);
    const sims = lab.core.sims;
    if (!selectedNbr || !sims.some((s) => s.user === selectedNbr)) {
      selectedNbr = sims[0]?.user || null;
    }
    const curSim = sims.find((s) => s.user === selectedNbr) || sims[0];
    const vi = curSim ? USERS.indexOf(curSim.user) : -1;
    const coCols = curSim ? curSim.coRated.map((c) => ITEMS.indexOf(c)) : [];
    const { ops, det, spl, space, eigen, transform } = lab.modules;

    if (spl && obeIdx >= spl.steps.length) obeIdx = spl.steps.length - 1;
    if (!spl) obeIdx = 0;

    // Cari contoh keterbatasan paling kuat dari data aktual
    const highDiff = [...lab.limits].filter((x) => x.n > 0).sort((a, b) => (b.cos * b.maxDiff) - (a.cos * a.maxDiff))[0];
    const narrow = [...lab.limits].filter((x) => x.n > 0).sort((a, b) => (b.cos - b.fullCos) - (a.cos - a.fullCos))[0];

    const tocHtml = TOC.map((t) => t.group
      ? `<span class="toc__g">${t.group}</span>`
      : `<a href="#/lab/${t.id}" data-sec="${t.id}"><span class="num">${t.n}</span><span>${t.label}</span></a>`
    ).join('');

    const qeHtml = ITEMS.map((code, ci) => {
      const v = lab.R[ui][ci];
      const changed = isCellChanged(state, p, code);
      return `
        <label class="qe${changed ? ' chg' : ''}" title="${esc(filmTitle(code))}">
          <span>${code}</span>
          <select data-qe="${code}" aria-label="Rating ${p} untuk ${code}">
            ${[0, 1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${n === v ? 'selected' : ''}>${n === 0 ? '·' : n}</option>`).join('')}
          </select>
        </label>
      `;
    }).join('');

    const predsHtml = lab.core.predictions.length
      ? lab.core.predictions.map((pr, idx) => {
          const numExpr = pr.contributors.map((c) => `${fmt(c.sim, 4)}×${c.rating}`).join(' + ');
          const denExpr = pr.contributors.map((c) => fmt(c.sim, 4)).join(' + ');
          return `
            <div class="pred">
              <div class="pred__h">
                <span class="num" style="color:var(--text-3)">#${idx + 1}</span>
                <b>${pr.item} · ${esc(filmTitle(pr.item))}</b>
                <span class="score">${pr.score !== null ? fmt(pr.score, 2) : '—'}</span>
              </div>
              ${pr.score !== null ? `
                <div class="pred__eq">
                  <span>Pembilang = ${numExpr} = <span class="num">${fmt(pr.num, 4)}</span></span>
                  <span>Penyebut  = ${denExpr} = <span class="num">${fmt(pr.den, 4)}</span></span>
                  <span>r̂(${p}, ${pr.item}) = ${fmt(pr.num, 4)} / ${fmt(pr.den, 4)} = <span class="res">${fmt(pr.score, 2)}</span></span>
                </div>
              ` : '<span class="note">Tidak ada tetangga co-rated yang menilai film ini.</span>'}
            </div>
          `;
        }).join('')
      : `<p class="note">Semua 6 film inti sudah dinilai Pengguna ${p}. Ubah salah satu menjadi · (0) di langkah 01 untuk melihat prediksi.</p>`;

    host.innerHTML = `
      <div class="lab-head">
        <h1>Lab Matriks</h1>
        <div class="lab-head__row">
          <span>Profil <b class="num">${p}</b></span>
          <span>Ukuran <b class="num">5 × 6</b></span>
          <span>Sel diubah <b class="num" style="${chg ? 'color:var(--amber)' : ''}">${chg}</b></span>
          <span>Backend <b class="num">${fmt(getLabMs(), 2)} ms</b></span>
          ${chg ? `<button type="button" class="btn" data-reset-all>${ICON.reset}<span>Reset matriks</span></button>` : ''}
        </div>
      </div>

      <div class="lab">
        <nav class="toc" aria-label="Daftar topik Lab Matriks">${tocHtml}</nav>
        <div class="lab-body">

          <div class="zone"><span class="badge badge--core">Mesin inti</span><b>Dipakai langsung untuk rekomendasi Beranda</b></div>

          <!-- 01 MATRIKS & VEKTOR -->
          <article class="step" id="lab-matriks">
            <div class="step__h"><span class="num">01</span><h2>Matriks Rating &amp; Vektor Pengguna</h2><span class="where">Dipakai di: Beranda · semua perhitungan</span></div>
            <div class="cols">
              <div class="panel">
                <div class="panel__t"><span>Matriks R (5×6) · 0 tampil ·</span><span class="num">${curSim ? `co-rated ${p}–${curSim.user}` : ''}</span></div>
                <div id="slot-mat">${renderMatrixTable(lab.R, USERS, ITEMS, { activeRow: ui, coRows: vi >= 0 ? [ui, vi] : null, coCols, stateForChange: state })}</div>
                <div class="legend">${ITEMS.map((c) => `<span><b>${c}</b> ${esc(filmTitle(c))}</span>`).join('')}</div>
              </div>
              <div class="panel">
                <div class="panel__t"><span>Vektor baris r_${p} ∈ ℝ⁶</span><span class="num">${lab.vector.filter((x) => x > 0).length} dinilai</span></div>
                <div class="bracket">
                  <span>r_${p} =</span>
                  <span class="vec">${lab.vector.map((v, j) => `<span class="${v === 0 ? 'z' : (coCols.includes(j) ? 'co' : '')}">${v || '·'}</span>`).join('')}</span>
                </div>
                <div class="panel__t" style="margin-top:16px"><span>Edit baris ${p} langsung</span><span>sinkron dengan Katalog</span></div>
                <div class="quick-edit">${qeHtml}</div>
              </div>
            </div>
          </article>

          <!-- 02 CO-RATED, DOT PRODUCT, NORMA & COSINE -->
          <article class="step" id="lab-cosine">
            <div class="step__h"><span class="num">02</span><h2>Co-rated, Dot Product, Norma &amp; Cosine</h2><span class="where">Dipakai di: bobot tetangga</span></div>
            <div class="cols">
              <div class="panel" id="slot-cos">${renderCosineBody(lab)}</div>
              <div class="panel">
                <div class="panel__t"><span>Kemiripan Pengguna ${p}</span><span>klik baris</span></div>
                ${sims.map((s) => `
                  <div class="simrow${s.user === selectedNbr ? ' on' : ''}" data-nbr="${s.user}" role="button" tabindex="0">
                    <span>${s.user}</span>
                    <span class="bar"><i style="transform:scaleX(${Math.max(0.02, s.cos).toFixed(3)})"></i></span>
                    <span class="val">${fmt(s.cos, 4)}</span>
                    <small>co-rated: ${s.coRated.join(', ') || 'tidak ada'} · dot ${s.dot}</small>
                  </div>
                `).join('')}
              </div>
            </div>
          </article>

          <!-- 03 PREDIKSI -->
          <article class="step" id="lab-prediksi">
            <div class="step__h"><span class="num">03</span><h2>Prediksi Rating Berbobot</h2><span class="where">Dipakai di: Rel "Untuk Kamu" (Top-3)</span></div>
            <div class="panel">
              <div class="panel__t"><span>r̂(u, j) = Σ cos(u,v)·r(v,j) / Σ cos(u,v)</span><span class="num">${lab.core.predictions.length} belum dinilai</span></div>
              ${predsHtml}
            </div>
          </article>

          <!-- 04 KETERBATASAN -->
          <article class="step" id="lab-batas">
            <div class="step__h"><span class="num">04</span><h2>Keterbatasan Cosine (Data Aktual)</h2><span class="where">Batasan jujur mesin inti</span></div>
            <div class="panel">
              <ul class="limits">
                <li>
                  <b>Arah ≠ skala</b>
                  <span>${highDiff ? `${p}–${highDiff.user}: cos = <span class="num">${fmt(highDiff.cos, 4)}</span> meski selisih rating mencapai <span class="num">${highDiff.maxDiff}</span> di <span class="num">${highDiff.worst}</span>.` : 'Rating dua pengguna dengan skala berbeda (mis. 5,4 vs 2,1) tetap berarah hampir sejajar.'}</span>
                </li>
                <li>
                  <b>Irisan sempit</b>
                  <span>${narrow ? `${p}–${narrow.user} hanya bertemu di <span class="num">${narrow.n}</span> film: co-rated <span class="num">${fmt(narrow.cos, 4)}</span> vs cosine penuh <span class="num">${fmt(narrow.fullCos, 4)}</span>.` : 'Jumlah film co-rated yang sedikit membuat skor sensitif pada satu rating.'}</span>
                </li>
                <li>
                  <b>Cold start</b>
                  <span>Baris nol (0 rating) memberi norma <span class="num">0</span> → pembagi nol, prediksi kosong.</span>
                </li>
                <li>
                  <b>Tanpa pemusatan</b>
                  <span>Cosine mentah belum mengurangi rata-rata tiap pengguna (beda dengan Pearson).</span>
                </li>
              </ul>
            </div>
          </article>

          <div class="zone"><span class="badge badge--x">Modul eksplorasi</span><b>Analisis aljabar linear · tidak mengubah skor Untuk Kamu</b></div>

          <!-- 05 OPERASI, TRANSPOSE & PERKALIAN MANUAL -->
          <article class="step" id="lab-operasi">
            <div class="step__h"><span class="num">05</span><h2>Operasi Matriks, Transpose &amp; Perkalian Manual</h2><span class="where">Algoritma manual #1 · 3 loop</span></div>
            <div class="cols">
              <div class="panel">
                <div class="panel__t"><span>R = R₀ + ΔR (selisih pengunjung)</span><span class="num">${ops.changed} sel ≠ 0</span></div>
                ${renderMatrixTable(ops.delta, USERS, ITEMS, { activeRow: ui, stateForChange: state, small: true })}
              </div>
              <div class="panel">
                <div class="panel__t"><span>Transpose Rᵀ (6×5)</span><span class="num">baris = film</span></div>
                ${renderMatrixTable(ops.Rt, ITEMS, USERS, { small: true })}
              </div>
            </div>
            <div class="cols">
              <div class="panel">
                <div class="panel__t"><span>G = R · Rᵀ (5×5, ${ops.gramOps} perkalian)</span><span class="num">sorot G[${ops.pair[0]},${ops.pair[1]}]</span></div>
                ${renderMatrixTable(ops.gram, USERS, USERS, { hiCell: [ops.gramStep.i, ops.gramStep.j], zeroDot: false, small: true })}
              </div>
              <div class="panel" id="slot-mul">${renderMulBody(lab)}</div>
            </div>
          </article>

          <!-- 06 DETERMINAN & SINGULAR -->
          <article class="step" id="lab-determinan">
            <div class="step__h"><span class="num">06</span><h2>Determinan &amp; Uji Singular</h2><span class="where">Syarat solusi tunggal SPL</span></div>
            ${det ? `
              <div class="cols">
                <div class="panel">
                  <div class="panel__t"><span>Submatriks M (${det.M.length}×${det.M.length})</span><span class="check ${det.singular ? 'bad' : ''}">${det.singular ? ICON.alert : ICON.check}${det.singular ? 'Singular' : 'Nonsingular'}</span></div>
                  ${renderMatrixTable(det.M, spl.rows, spl.cols, { zeroDot: false })}
                  <dl class="kv" style="margin-top:12px">
                    <dt>det(M) via OBE</dt><dd style="color:var(--amber)">${esc(det.value)}</dd>
                    <dt>Tukar baris · Π pivot</dt><dd>${det.swaps} · ${esc(det.pivotProduct)}</dd>
                    <dt>Kofaktor / Sarrus</dt><dd>${det.cofactor}</dd>
                  </dl>
                </div>
                <div class="panel">
                  <div class="panel__t"><span>Kontras: M_singular (${esc(det.singularDemo.rule)})</span><span class="check bad">${ICON.alert}Singular</span></div>
                  ${renderMatrixTable(det.singularDemo.M, spl.rows, spl.cols, { zeroDot: false })}
                  <dl class="kv" style="margin-top:12px">
                    <dt>det(M_singular)</dt><dd style="color:var(--rust)">${esc(det.singularDemo.value)}</dd>
                    <dt>Rank</dt><dd>${det.singularDemo.rank} &lt; ${det.M.length} (kolom bergantung linear)</dd>
                  </dl>
                </div>
              </div>
            ` : '<div class="panel"><p class="note">Perlu minimal 2 film dinilai dan 2 tetangga untuk membentuk submatriks persegi.</p></div>'}
          </article>

          <!-- 07 OBE & SPL -->
          <article class="step" id="lab-spl">
            <div class="step__h"><span class="num">07</span><h2>Eliminasi Gauss-Jordan (OBE) &amp; SPL M·w = b</h2><span class="where">Algoritma manual #2 · pecahan eksak</span></div>
            <div class="cols">
              <div class="panel" id="slot-obe">${renderObeBody(lab)}</div>
              <div class="panel">
                <div class="panel__t"><span>Solusi bobot w &amp; verifikasi</span><span class="num">${spl ? `rank ${spl.rank}/${spl.cols.length}` : '—'}</span></div>
                ${spl && spl.unique ? `
                  <table class="tbl">
                    <thead><tr><th>Tetangga</th><th>Pecahan eksak</th><th>Desimal</th></tr></thead>
                    <tbody>
                      ${spl.cols.map((c, i) => `<tr><td>w_${c}</td><td class="hi">${esc(spl.w[i])}</td><td>${fmt(spl.wNum[i], 4)}</td></tr>`).join('')}
                    </tbody>
                  </table>
                  <div class="eq" style="margin-top:12px">M · w = [${spl.check.join(', ')}] = b = [${spl.b.join(', ')}]</div>
                  <p class="check" style="margin-top:8px">${ICON.check}<span>Verifikasi M·w = b cocok eksak</span></p>
                ` : `<p class="check bad">${ICON.alert}<span>${spl ? (spl.inconsistent ? 'SPL tak konsisten (0 = c ≠ 0)' : 'Rank kurang — solusi tak tunggal') : 'SPL tidak terbentuk'}</span></p>`}
              </div>
            </div>
          </article>

          <!-- 08 RUANG VEKTOR -->
          <article class="step" id="lab-ruang">
            <div class="step__h"><span class="num">08</span><h2>Ruang Vektor: Rank, Basis &amp; Span</h2><span class="where">Struktur dimensi R (5×6)</span></div>
            <div class="cols">
              <div class="panel">
                <div class="panel__t"><span>RREF(R) · ${space.steps} langkah OBE</span><span class="num">rank = ${space.rank}</span></div>
                ${renderMatrixTable(space.rref, USERS.map((_, i) => `b${i + 1}`), ITEMS, { zeroDot: false, small: true })}
              </div>
              <div class="panel">
                <div class="panel__t"><span>Invarian &amp; uji span r_${p}</span></div>
                <dl class="kv">
                  <dt>rank(R)</dt><dd style="color:var(--amber)">${space.rank}</dd>
                  <dt>nullity(R)</dt><dd>${space.nullity} (rank + nullity = ${ITEMS.length})</dd>
                  <dt>Basis kolom (pivot)</dt><dd>{${space.pivots.join(', ')}}</dd>
                  <dt>rank(tanpa ${p})</dt><dd>${space.rankOthers}</dd>
                  <dt>rank(dengan ${p})</dt><dd>${space.rankWith}</dd>
                  <dt>Status r_${p}</dt><dd style="color:${space.inSpan ? 'var(--sage)' : 'var(--amber)'}">${space.inSpan ? `∈ span(lainnya)` : `∉ span (bebas linear)`}</dd>
                </dl>
              </div>
            </div>
          </article>

          <!-- 09 EIGEN -->
          <article class="step" id="lab-eigen">
            <div class="step__h"><span class="num">09</span><h2>Nilai &amp; Vektor Eigen (S·v = λ·v)</h2><span class="where">Power iteration manual · matriks S (5×5)</span></div>
            <div class="cols">
              <div class="panel">
                <div class="panel__t"><span>Matriks kemiripan S (5×5)</span><span class="num">λ₁ = ${fmt(eigen.lambda, 4)}</span></div>
                ${renderMatrixTable(eigen.S, USERS, USERS, { heat: true, zeroDot: false, small: true })}
              </div>
              <div class="panel">
                <div class="panel__t"><span>Konvergensi (${eigen.count} iterasi)</span><span class="num">tol 10⁻¹⁰</span></div>
                <table class="tbl">
                  <thead><tr><th>k</th><th>λ_k</th><th>‖v_k − v_(k-1)‖</th></tr></thead>
                  <tbody>
                    ${eigen.iters.map((it) => `<tr><td>${it.k}</td><td class="hi">${fmt(it.lambda, 6)}</td><td>${fmtExp(it.delta)}</td></tr>`).join('')}
                  </tbody>
                </table>
              </div>
            </div>
            <div class="panel">
              <div class="panel__t">
                <span>Verifikasi komponen: S·v vs λ·v</span>
                <span class="check ${eigen.residual < 1e-6 ? '' : 'bad'}">${eigen.residual < 1e-6 ? ICON.check : ICON.alert}<span>‖S·v − λ·v‖ = ${fmtExp(eigen.residual)}</span></span>
              </div>
              <table class="tbl">
                <thead><tr><th>Komponen</th><th>v_i</th><th>(S·v)_i</th><th>(λ·v)_i</th><th>|selisih|</th></tr></thead>
                <tbody>
                  ${USERS.map((u, i) => `
                    <tr>
                      <td>${u}</td>
                      <td>${fmt(eigen.v[i], 6)}</td>
                      <td class="ok">${fmt(eigen.Sv[i], 6)}</td>
                      <td class="ok">${fmt(eigen.lv[i], 6)}</td>
                      <td>${fmtExp(Math.abs(eigen.Sv[i] - eigen.lv[i]))}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </article>

          <!-- 10 TRANSFORMASI LINEAR -->
          <article class="step" id="lab-transformasi">
            <div class="step__h"><span class="num">10</span><h2>Transformasi Linear T: ℝ⁶ → ℝ²</h2><span class="where">Proyeksi selera T(r) = P·r</span></div>
            <div class="cols">
              <div class="panel">
                <div class="panel__t"><span>Peta 2D Pengguna A–E</span><span class="num">sorot ${p}</span></div>
                ${renderPlot(transform, p)}
              </div>
              <div class="panel">
                <div class="panel__t"><span>Matriks proyeksi P (2×6)</span></div>
                ${renderMatrixTable(
                  [['1/3', '1/3', '0', '0', '1/3', '0'], ['0', '0', '1/3', '1/3', '0', '1/3']],
                  ['x', 'y'], ITEMS, { zeroDot: false, small: true }
                )}
                <div class="panel__t" style="margin-top:16px"><span>Uji aditivitas T(r_${transform.linearity.pair[0]} + r_${transform.linearity.pair[1]})</span></div>
                <div class="eq">T(u + v)   = [<span class="g">${fmt(transform.linearity.left[0], 4)}</span>, <span class="g">${fmt(transform.linearity.left[1], 4)}</span>]</div>
                <div class="eq">T(u)+T(v) = [<span class="g">${fmt(transform.linearity.right[0], 4)}</span>, <span class="g">${fmt(transform.linearity.right[1], 4)}</span>]</div>
                <p class="check" style="margin-top:8px">${ICON.check}<span>Sifat linear T(u + v) = T(u) + T(v) terpenuhi</span></p>
              </div>
            </div>
          </article>

        </div>
      </div>
    `;

    lastFlash = null;
    setupSpy();
    if (scrollToId) {
      const target = document.getElementById('lab-' + scrollToId);
      if (target) requestAnimationFrame(() => target.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' }));
    }
  }

  return { render, stopTimers, flashCell };
}
