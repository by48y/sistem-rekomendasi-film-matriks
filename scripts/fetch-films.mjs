// Ambil poster resmi (infobox Wikipedia), metadata Wikidata, rating IMDb (dataset resmi).
// Jalankan: node scripts/fetch-films.mjs   -> public/posters/*.jpg, public/data/films.json, POSTERS.md
import fs from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const UA = 'AljabarFilmLab/1.0 (https://github.com/by48y; tugas aljabar linear)';
const seed = JSON.parse(await fs.readFile(path.join(ROOT, 'scripts/films.seed.json'), 'utf8'));
const get = async (url, type = 'json') => {
  for (let i = 0; i < 3; i++) {
    const r = await fetch(url, { headers: { 'User-Agent': UA } });
    if (r.ok) return type === 'json' ? r.json() : Buffer.from(await r.arrayBuffer());
    await new Promise((s) => setTimeout(s, 1500 * (i + 1)));
  }
  throw new Error('Gagal ' + url);
};
const claim = (e, p) => e.claims?.[p]?.[0]?.mainsnak?.datavalue?.value;

await fs.mkdir(path.join(ROOT, 'public/posters'), { recursive: true });
await fs.mkdir(path.join(ROOT, 'public/data'), { recursive: true });

const films = [];
for (const s of seed) {
  const q = await get(`https://en.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageimages|pageprops&piprop=original|name&pilicense=any&titles=${encodeURIComponent(s.wiki)}`);
  const page = Object.values(q.query.pages)[0];
  const img = page.original;
  const file = page.pageimage;
  const qid = page.pageprops.wikibase_item;
  const wd = (await get(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=claims|labels&languages=en&ids=${qid}`)).entities[qid];
  const dirIds = (wd.claims.P57 || []).map((c) => c.mainsnak.datavalue.value.id);
  const dirs = dirIds.length ? (await get(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=labels&languages=en|mul&ids=${dirIds.join('|')}`)).entities : {};
  const dates = (wd.claims.P577 || []).map((c) => c.mainsnak.datavalue.value.time).sort();
  const dur = claim(wd, 'P2047');
  const ext = path.extname(new URL(img.source).pathname).toLowerCase() || '.jpg';
  const out = `posters/${s.id}${ext}`;
  await fs.writeFile(path.join(ROOT, 'public', out), await get(img.source, 'buf'));
  films.push({
    id: s.id,
    title: s.title || page.title.replace(/ \((\d{4} )?film\)$/, ''),
    original: page.title.replace(/ \((\d{4} )?film\)$/, ''),
    core: s.core || null,
    year: Number(dates[0]?.slice(1, 5)),
    runtime: dur ? Math.round(Number(dur.amount)) : null,
    director: dirIds.map((d) => (dirs[d]?.labels?.en ?? dirs[d]?.labels?.mul)?.value).filter(Boolean).join(', '),
    genres: s.genres,
    mood: s.mood,
    line: s.line,
    imdbId: claim(wd, 'P345'),
    poster: out,
    posterW: img.width,
    posterH: img.height,
    source: {
      file: `https://en.wikipedia.org/wiki/File:${encodeURIComponent(file)}`,
      article: `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, '_'))}`,
      wikidata: `https://www.wikidata.org/wiki/${qid}`,
    },
  });
  console.log('ok', s.id, img.width + 'x' + img.height);
}

// Rating IMDb dari dataset resmi non-komersial
const gz = await get('https://datasets.imdbws.com/title.ratings.tsv.gz', 'buf');
const want = new Map(films.map((f) => [f.imdbId, f]));
for (const line of zlib.gunzipSync(gz).toString('utf8').split('\n')) {
  const [id, avg, votes] = line.split('\t');
  const f = want.get(id);
  if (f) { f.imdb = Number(avg); f.votes = Number(votes); }
}
const fetchedAt = new Date().toISOString().slice(0, 10);
await fs.writeFile(path.join(ROOT, 'public/data/films.json'), JSON.stringify({ fetchedAt, films }, null, 1));

const md = [
  '# Sumber Poster & Data Film',
  '',
  `Diambil ${fetchedAt} lewat \`node scripts/fetch-films.mjs\`. Poster disimpan lokal di \`public/posters/\`, website tidak memuat gambar dari luar.`,
  '',
  '- Poster: poster rilis resmi dari infobox Wikipedia (berkas non-bebas, dipakai terbatas untuk identifikasi film / tujuan edukasi). Hak cipta milik studio/distributor masing-masing.',
  '- Tahun, durasi, sutradara, ID IMDb: Wikidata.',
  '- Rating & jumlah suara: dataset resmi IMDb `title.ratings.tsv.gz` (https://developer.imdb.com/non-commercial-datasets/).',
  '',
  '| # | Film | Tahun | IMDb | Berkas poster | Sumber |',
  '|---|------|-------|------|---------------|--------|',
  ...films.map((f, i) => `| ${i + 1} | ${f.title}${f.core ? ` (${f.core})` : ''} | ${f.year} | ${f.imdb ?? '-'} | \`${f.poster}\` | [file](${f.source.file}) Â· [artikel](${f.source.article}) Â· [wikidata](${f.source.wikidata}) |`),
  '',
];
await fs.writeFile(path.join(ROOT, 'POSTERS.md'), md.join('\n'));
console.log('selesai', films.length);
