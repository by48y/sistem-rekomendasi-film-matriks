# Proyeksi — Sistem Rekomendasi Film Aljabar Matriks

Aplikasi rekomendasi film berbasis aljabar linear (cosine similarity *co-rated* & prediksi rating berbobot) dengan halaman **Lab Matriks** yang memperlihatkan seluruh perhitungan langkah demi langkah.

- **Demo publik (GitHub Pages):** https://by48y.github.io/sistem-rekomendasi-film-matriks/
- **Repositori:** https://github.com/by48y/sistem-rekomendasi-film-matriks
- **Siap deploy serverless (Vercel):** `api/recommend.js` & `api/lab.js` + `vercel.json` (tinggal hubungkan repo ke Vercel untuk runtime Node serverless; pada GitHub Pages statis, frontend otomatis memakai modul `engine/http.js` yang sama).

## Struktur Proyek

```
engine/
  linalg.js        # Pecahan eksak (Frac), transpose, perkalian matriks manual (3 loop),
                   # eliminasi Gauss-Jordan (OBE), determinan, SPL, power iteration (eigen)
  recommender.js   # Mesin inti: matriks 5×6, vektor pengguna, cosine co-rated, prediksi berbobot
  lab.js           # Payload lengkap Lab Matriks (mesin inti + 7 topik eksplorasi)
  http.js          # Handler HTTP bersama untuk server lokal & Vercel Serverless
api/
  recommend.js     # POST /api/recommend
  lab.js           # POST /api/lab
public/
  index.html       # Halaman Katalog + Lab Matriks (SPA ringan tanpa framework)
  css/app.css      # Token tema gelap (lihat DESIGN.md)
  js/              # store.js, api.js, ui.js, home.js, lab.js, app.js
  data/films.json  # 26 film nyata (Wikidata + IMDb dataset)
  posters/         # 26 poster lokal resmi (sumber tercatat di POSTERS.md)
  fonts/           # Archivo Variable + JetBrains Mono lokal
  vendor/          # GSAP lokal
test/
  engine.test.js   # Uji otomatis 3 skenario utama + kasus tepi
server.js          # Server pengembangan Node.js tanpa dependensi
```

## Menjalankan Lokal

Prasyarat: Node.js ≥ 18.

```bash
npm run dev      # http://localhost:5173
npm test         # jalankan 3 skenario uji otomatis
```

## API Backend

- `POST /api/recommend` — body `{ "profile": "A", "overrides": { "A": { "F4": 1 } } }`
- `POST /api/lab` — body sama, mengembalikan seluruh jejak langkah Mesin Inti dan Modul Eksplorasi.

Server bersifat *stateless*: perubahan rating pengunjung disimpan di `localStorage` browser per profil (`A`–`E`) dan dikirim pada setiap permintaan, sehingga setiap bintang pada film inti (`F1`–`F6`) langsung mengubah matriks `R`, cosine, rekomendasi **Untuk Kamu**, dan seluruh perhitungan di **Lab Matriks**.

## Angka Acuan (Profil A, Matriks Awal)

Matriks `R` (`5 × 6`, `0` = belum dinilai):

| Pengguna | F1 Inception | F2 The Dark Knight | F3 Spirited Away | F4 Parasite | F5 Mad Max | F6 La La Land |
|---|---:|---:|---:|---:|---:|---:|
| **A** | 5 | 4 | 0 | 0 | 3 | 0 |
| **B** | 5 | 5 | 4 | 0 | 2 | 3 |
| **C** | 1 | 2 | 5 | 5 | 0 | 4 |
| **D** | 4 | 4 | 0 | 3 | 5 | 2 |
| **E** | 2 | 1 | 4 | 5 | 0 | 5 |

- **Cosine co-rated:** `A–B = 0,9815` · `A–C = 0,9080` · `A–D = 0,9553` · `A–E = 0,9778`
- **Prediksi berbobot A:** `F4 = 4,33` · `F3 = 4,32` · `F6 = 3,50`
- **Modul eksplorasi:** `det(M) = -17`, SPL `M·w = b` → `w = [3/17, 1, 9/17]`, `rank(R) = 5`, `λ₁(S) = 4,5231` (`‖S·v − λ·v‖ < 10⁻¹⁰`).

## Dokumen Terkait

- [DESIGN.md](DESIGN.md) — arah visual, token warna, tipografi, gerak, dan sumber referensi
- [PRD.md](PRD.md) — spesifikasi produk dan kriteria penerimaan
- [POSTERS.md](POSTERS.md) — kredit dan tautan sumber resmi tiap poster & metadata film
