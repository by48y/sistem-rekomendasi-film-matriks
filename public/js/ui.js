// Pembantu DOM, format angka Indonesia, ikon vektor seragam, tinta poster, animasi GSAP.
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function fmt(n, dec = 2) {
  if (n === null || n === undefined || Number.isNaN(n)) return '—';
  return Number(n).toFixed(dec).replace('.', ',');
}

export function fmtExp(n) {
  if (n === 0) return '0';
  if (Math.abs(n) < 1e-4) return n.toExponential(2).replace('.', ',');
  return fmt(n, 4);
}

export function fmtVotes(n) {
  if (!n) return '';
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace('.', ',') + ' jt';
  if (n >= 1e3) return Math.round(n / 1e3) + ' rb';
  return String(n);
}

export const ICON = {
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.4 2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 17.3 6.6 20.2l1-6.1-4.4-4.3 6.1-.9z"/></svg>',
  heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.2s-7.5-4.7-9.2-9C1.5 7.9 3.9 4.5 7.3 4.5c2 0 3.6 1.1 4.7 2.6 1.1-1.5 2.7-2.6 4.7-2.6 3.4 0 5.8 3.4 4.5 6.7-1.7 4.3-9.2 9-9.2 9z"/></svg>',
  bookmark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4h11a1 1 0 0 1 1 1v15.5L12 16.8l-6.5 3.7V5a1 1 0 0 1 1-1z"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  alert: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5h.01"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 5.5 18.5 12l-11 6.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13M16 5.5v13"/></svg>',
  prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6-6 6 6 6"/></svg>',
  next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 6 6 6-6 6"/></svg>',
  reset: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9M4.5 4.5V9H9"/></svg>',
};

let toastTimer = null;
export function toast(html) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.innerHTML = html;
  el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), 2600);
}

// Ambil warna rata-rata poster lokal untuk rona lembut di rel Untuk Kamu (<= 16% opasitas).
const tintCache = new Map();
export function applyPosterTint(src) {
  if (!src) return;
  const set = (rgb) => document.documentElement.style.setProperty('--tint', rgb);
  if (tintCache.has(src)) return set(tintCache.get(src));
  const img = new Image();
  img.onload = () => {
    try {
      const c = document.createElement('canvas');
      c.width = 8; c.height = 12;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, 8, 12);
      const d = ctx.getImageData(0, 0, 8, 12).data;
      let r = 0, g = 0, b = 0, n = 0;
      for (let i = 0; i < d.length; i += 4) {
        const lum = 0.21 * d[i] + 0.72 * d[i + 1] + 0.07 * d[i + 2];
        if (lum < 20 || lum > 235) continue;
        r += d[i]; g += d[i + 1]; b += d[i + 2]; n++;
      }
      if (!n) return;
      // Desaturasi sedikit agar tidak mencolok di tema gelap
      const avg = (r + g + b) / (3 * n);
      const mix = (ch) => Math.round((ch / n) * 0.65 + avg * 0.35);
      const rgb = `${mix(r)},${mix(g)},${mix(b)}`;
      tintCache.set(src, rgb);
      set(rgb);
    } catch {}
  };
  img.src = src;
}

// Animasi halus angka dengan GSAP (hormat reduced-motion)
export function animateNumbers(root) {
  if (reducedMotion() || !window.gsap) return;
  root.querySelectorAll('[data-count]').forEach((el) => {
    const target = Number(el.dataset.count);
    const dec = Number(el.dataset.dec ?? 2);
    if (!Number.isFinite(target)) return;
    const obj = { v: 0 };
    window.gsap.to(obj, {
      v: target, duration: 0.42, ease: 'power3.out',
      onUpdate: () => { el.textContent = fmt(obj.v, dec); },
    });
  });
}

export function staggerIn(els) {
  if (reducedMotion() || !window.gsap || !els?.length) return;
  window.gsap.fromTo(els,
    { opacity: 0, y: 10 },
    { opacity: 1, y: 0, duration: 0.36, stagger: 0.05, ease: 'power3.out', clearProps: 'transform,opacity' },
  );
}
