// Pembungkus HTTP yang sama untuk Vercel (api/*.js) dan server lokal (server.js).
import { recommend, InputError } from './recommender.js';
import { buildLab } from './lab.js';

const routes = { recommend, lab: buildLab };

export function handle(name, method, body) {
  const fn = routes[name];
  if (!fn) return { status: 404, json: { error: 'Endpoint tidak ada' } };
  if (method !== 'POST' && method !== 'GET') return { status: 405, json: { error: 'Pakai POST' } };
  try {
    const t0 = performance.now();
    const data = fn(method === 'GET' ? {} : body || {});
    return { status: 200, json: { ok: true, ms: +(performance.now() - t0).toFixed(2), data } };
  } catch (e) {
    if (e instanceof InputError) return { status: 400, json: { error: e.message } };
    return { status: 500, json: { error: 'Mesin gagal menghitung', detail: String(e.message || e) } };
  }
}

export function vercelHandler(name) {
  return (req, res) => {
    let body = req.body;
    if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = null; } }
    const out = handle(name, req.method, body);
    res.setHeader('Cache-Control', 'no-store');
    res.status(out.status).json(out.json);
  };
}
