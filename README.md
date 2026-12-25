# Proyeksi — Sistem Rekomendasi Film Aljabar Matriks

Implementasi **Aljabar Matriks** pada sistem rekomendasi film berbasis *Cosine Similarity Co-Rated* dan prediksi rating berbobot, dilengkapi halaman **Lab Matriks** yang menayangkan seluruh proses perhitungan secara transparan langkah demi langkah tanpa pustaka *solver* eksternal.

- **Demo Publik (GitHub Pages):** https://by48y.github.io/sistem-rekomendasi-film-matriks/
- **Repositori GitHub:** https://github.com/by48y/sistem-rekomendasi-film-matriks
- **Laporan Akhir (Format PA 2026):** [PDF](laporan/Laporan_PA_Aljabar_Matriks_Proyeksi.pdf) · [DOCX](laporan/Laporan_PA_Aljabar_Matriks_Proyeksi.docx)
- **Laporan Penggunaan AI:** [PDF](laporan/Laporan_Penggunaan_AI_Aljabar_Matriks_Proyeksi.pdf) · [DOCX](laporan/Laporan_Penggunaan_AI_Aljabar_Matriks_Proyeksi.docx)

---

## Identitas Projek

| Keterangan | Detail |
|---|---|
| **Judul Projek** | Implementasi Aljabar Matriks pada Sistem Rekomendasi Film Berbasis *Cosine Similarity Co-Rated* (Proyeksi) |
| **Anggota 1** | **Aby Amanullah** — NIM. `2555301002` |
| **Anggota 2** | **Muhammad Syauqi Atthaya** — NIM. `2555301133` |
| **Kelas** | `2 TI B` |
| **Mata Kuliah** | Aljabar Matriks (Projek Akhir Semester) |
| **Dosen Pengampu** | **Mona Elviyenti, S.Si., M.Si.** — NIDN. `1031128405` |
| **Program Studi** | Teknik Informatika, Politeknik Caltex Riau (2026) |

---

## Tangkapan Layar Aplikasi

Seluruh tangkapan layar berikut diambil langsung dari aplikasi jadi yang berjalan di peramban (tanpa *mockup*).

### Tampilan Laptop (1440 px)

**1. Halaman Utama — Pemilih Profil, Matriks Rating 5×6, dan Ringkasan Pengguna A**

![Halaman Utama dan Matriks Rating 5x6](docs/screenshots/desktop-beranda-matriks.png)

**2. Rel Rekomendasi "Untuk Kamu" (Top-3 Pengguna A: Parasite 4,33 · Spirited Away 4,32 · La La Land 3,50)**

![Rekomendasi Untuk Kamu Top-3 Pengguna A](docs/screenshots/desktop-untuk-kamu.png)

**3. Katalog 26 Film Nyata — Pencarian, Filter 13 Genre, Suasana, dan Urutan Rating**

![Katalog 26 Film dengan Pencarian dan Filter](docs/screenshots/desktop-katalog.png)

**4. Panel Detail Film & Rating Bintang 1–5 (Langsung Menggerakkan Matriks R)**

![Detail Film Parasite dan Rating 1 sampai 5](docs/screenshots/desktop-detail-rating.png)

**5. Lab Matriks — Mesin Inti (Matriks R 5×6, Editor Cepat Baris, dan Stepper Cosine Co-Rated)**

![Lab Matriks Mesin Inti](docs/screenshots/desktop-lab-mesin-inti.png)

**6. Lab Matriks — Modul Eksplorasi (Determinan `-17` vs Singular `0` dan Stepper OBE/SPL)**

![Lab Matriks Determinan dan Eliminasi Gauss-Jordan OBE](docs/screenshots/desktop-lab-obe-determinan.png)

**7. Lab Matriks — Modul Eksplorasi (Verifikasi Eigen `S·v = λ·v` dan Plot 2D Transformasi Linear)**

![Lab Matriks Eigen dan Plot 2D Transformasi Linear](docs/screenshots/desktop-lab-eigen-transformasi.png)

### Tampilan Ponsel (375 px)

| Beranda & Matriks 5×6 | Detail Film & Rating 1–5 | Lab Matriks Interaktif |
| :---: | :---: | :---: |
| <img src="docs/screenshots/mobile-beranda.png" alt="Beranda Mobile 375px" width="240" /> | <img src="docs/screenshots/mobile-detail-rating.png" alt="Detail Rating Mobile 375px" width="240" /> | <img src="docs/screenshots/mobile-lab-matriks.png" alt="Lab Matriks Mobile 375px" width="240" /> |

---

## Fitur Utama

1. **Mesin Rekomendasi Inti (Matriks 5×6 Reaktif):**
   - Pemilih profil aktif `A` hingga `E` yang langsung mengganti vektor pengguna, matriks kemiripan, dan rekomendasi **Untuk Kamu**.
   - Setiap kartu rekomendasi Top-3 menampilkan skor prediksi (skala `5`) sekaligus alasan numerik dari setiap tetangga penyumbang (`rating` dan `cos`).
2. **Katalog 26 Film Nyata & Persistensi Lokal:**
   - Metadata 26 film nyata dari Wikidata & IMDb (`public/data/films.json`) dengan 26 poster lokal resmi di `public/posters/` (kredit tercatat di [POSTERS.md](POSTERS.md)).
   - Pencarian judul/sutradara, filter 13 genre dan suasana, pengurutan berdasarkan rating IMDb atau tahun rilis, panel detail `<dialog>`, rating bintang `1–5` (atau hapus rating), serta rak **Favorit** dan **Tonton Nanti** yang tersimpan di `localStorage`.
3. **Lab Matriks Langkah demi Langkah (`#/lab`):**
   - Memisahkan secara tegas blok **Mesin Inti (01–04)** yang dipakai langsung oleh Beranda dan blok **Modul Eksplorasi (05–10)** yang memvisualisasikan tujuh topik aljabar matriks pada data yang sama.
   - Editor cepat baris profil aktif di Lab Matriks sinkron dua arah dengan Katalog.
   - Pemutar langkah interaktif (*Putar / Jeda / Langkah / Awal / Akhir*) untuk cosine *co-rated*, perkalian matriks manual 3-kalang `R·Rᵀ`, dan 9 langkah eliminasi Gauss-Jordan (OBE) pecahan eksak.
   - Plot SVG 2D interaktif untuk proyeksi selera `T: ℝ⁶ → ℝ²` dengan uji aditivitas `T(u + v) = T(u) + T(v)`.
4. **Backend Stateless Tanpa Dependensi Pihak Ketiga:**
   - Mesin hitung (`engine/`) dan server lokal (`server.js`) berjalan murni di Node.js `>= 18` tanpa perlu `npm install`.
   - Adapter serverless `api/recommend.js` dan `api/lab.js` siap dihubungkan ke Vercel, sementara pada GitHub Pages statis peramban otomatis memanggil modul `engine/http.js` yang sama agar perhitungan tetap identik.

---

## Landasan Aljabar Matriks & Contoh Hitungan (Pengguna A)

Seluruh perhitungan diimplementasikan manual di [`engine/linalg.js`](engine/linalg.js), [`engine/recommender.js`](engine/recommender.js), dan [`engine/lab.js`](engine/lab.js) tanpa pustaka aljabar linear instan.

### 1. Representasi Matriks Rating dan Vektor Pengguna

Data rating lima pengguna (`A–E`) terhadap enam film inti (`F1–F6`) direpresentasikan sebagai matriks $R_0 \in \mathbb{R}^{5 \times 6}$ dengan nilai `0` menandakan film belum dinilai:

| Pengguna | `F1` Inception | `F2` The Dark Knight | `F3` Spirited Away | `F4` Parasite | `F5` Mad Max | `F6` La La Land |
|---|---:|---:|---:|---:|---:|---:|
| **A** | 5 | 4 | 0 | 0 | 3 | 0 |
| **B** | 5 | 5 | 4 | 0 | 2 | 3 |
| **C** | 1 | 2 | 5 | 5 | 0 | 4 |
| **D** | 4 | 4 | 0 | 3 | 5 | 2 |
| **E** | 2 | 1 | 4 | 5 | 0 | 5 |

Setiap baris adalah vektor selera pengguna, misalnya $\mathbf{r}_A = [5,\ 4,\ 0,\ 0,\ 3,\ 0]^T \in \mathbb{R}^6$. Ketika pengunjung mengubah bintang pada film inti, sistem membentuk matriks perubahan $\Delta R$ dan matriks aktif:

$$R = R_0 + \Delta R$$

### 2. Dot Product, Norma Vektor, dan Cosine Similarity *Co-Rated*

Untuk membandingkan dua pengguna $u$ dan $v$ tanpa mendistorsi nilai `0` (belum dinilai) sebagai rating buruk, kemiripan dihitung hanya pada himpunan irisan film yang dinilai keduanya, $I(u, v) = \{j \mid r_{u,j} > 0 \land r_{v,j} > 0\}$:

$$\cos(\mathbf{u}, \mathbf{v}) = \frac{\mathbf{u} \cdot \mathbf{v}}{\|\mathbf{u}\|\,\|\mathbf{v}\|} = \frac{\sum_{j \in I(u,v)} r_{u,j}\,r_{v,j}}{\sqrt{\sum_{j \in I(u,v)} r_{u,j}^2}\,\sqrt{\sum_{j \in I(u,v)} r_{v,j}^2}}$$

Hasil hitungan untuk **Pengguna A** pada matriks awal $R_0$:

| Pasangan | Irisan *Co-Rated* $I(A, v)$ | $\mathbf{u} \cdot \mathbf{v}$ | $\lVert \mathbf{u} \rVert$ | $\lVert \mathbf{v} \rVert$ | $\cos(A, v)$ |
|---|---|---:|---:|---:|---:|
| **A – B** | `{F1, F2, F5}` | $5(5)+4(5)+3(2) = 51$ | $\sqrt{50}$ | $\sqrt{54}$ | **0,9815** |
| **A – C** | `{F1, F2}` | $5(1)+4(2) = 13$ | $\sqrt{41}$ | $\sqrt{5}$ | **0,9080** |
| **A – D** | `{F1, F2, F5}` | $5(4)+4(4)+3(5) = 51$ | $\sqrt{50}$ | $\sqrt{57}$ | **0,9553** |
| **A – E** | `{F1, F2}` | $5(2)+4(1) = 14$ | $\sqrt{41}$ | $\sqrt{5}$ | **0,9778** |

### 3. Prediksi Rating Berbobot & Peringkat Top-3 Pengguna A

Film yang belum dinilai Pengguna A (`F3`, `F4`, `F6`) diprediksi menggunakan rata-rata rating tetangga yang menilai film tersebut, dibobotkan oleh $\cos(A, v) > 0$:

$$\hat{r}(u, j) = \frac{\sum_{v \in N_j} \cos(u, v)\,r_{v,j}}{\sum_{v \in N_j} \cos(u, v)}$$

| Peringkat | Film | Tetangga Penyumbang | Pembilang / Penyebut | Prediksi $\hat{r}(A, j)$ |
|---:|---|---|---|---:|
| **#1** | **F4 · Parasite** | C (`5`), D (`3`), E (`5`) | $12{,}2949 / 2{,}8411$ | **4,33** |
| **#2** | **F3 · Spirited Away** | B (`4`), C (`5`), E (`4`) | $12{,}3772 / 2{,}8673$ | **4,32** |
| **#3** | **F6 · La La Land** | B (`3`), C (`4`), D (`2`), E (`5`) | $13{,}3762 / 3{,}8226$ | **3,50** |

### 4. Tujuh Modul Eksplorasi di Lab Matriks

Selain Mesin Inti di atas, halaman Lab Matriks mengolah matriks aktif $R$ melalui tujuh topik Aljabar Matriks secara langsung:

| Topik | Rumus / Metode Manual (`engine/linalg.js`) | Nilai Nyata (Pengguna A, $R_0$) |
|---|---|---|
| **Operasi & Transpose** | $R = R_0 + \Delta R$, $R^T \in \mathbb{R}^{6\times 5}$, dan perkalian manual 3-kalang $G = R\cdot R^T$ (150 perkalian) | $G[A, B] = 5(5)+4(5)+3(2) = 51$ |
| **Determinan & Kontras Singular** | Hasil kali pivot OBE dan aturan Sarrus $3\times 3$ pada submatriks $M$ (`B, E, D` pada `F1, F2, F5`) | $\det(M) = -17 \neq 0$; kontras $M_{\text{singular}}$ ($k_3 = k_1+k_2$) $\Rightarrow \det = 0$ |
| **Eliminasi Gauss-Jordan (OBE) & SPL** | Penyelesaian $M\cdot \mathbf{w} = \mathbf{b}$ memakai pecahan eksak `Frac(n, d)` dengan FPB Euclid (9 langkah OBE) | $\mathbf{w} = \left[\frac{3}{17},\ 1,\ \frac{9}{17}\right]^T$, uji balik $M\cdot \mathbf{w} = [5,\ 4,\ 3]^T$ |
| **Ruang Vektor** | Reduksi RREF terhadap $R$ untuk menentukan *rank*, *nullity*, basis kolom pivot, dan uji *span* | $\text{rank}(R) = 5$, $\text{nullity}(R) = 1$, $\mathbf{r}_A \notin \text{span}(\mathbf{r}_B,\dots,\mathbf{r}_E)$ |
| **Nilai & Vektor Eigen** | *Power iteration* pada matriks kemiripan simetris $S \in \mathbb{R}^{5\times 5}$ hingga $`\lVert \mathbf{v}_k - \mathbf{v}_{k-1} \rVert < 10^{-10}`$ | Konvergen iterasi ke-8, $\lambda_1 = 4{,}5231$, residu $`\lVert S\mathbf{v} - \lambda_1\mathbf{v} \rVert = 3{,}02\times 10^{-11}`$ |
| **Transformasi Linear** | Proyeksi $T(\mathbf{r}) = P\cdot \mathbf{r}$ dengan $P \in \mathbb{R}^{2\times 6}$ ke sumbu *Aksi · sains* dan *Drama · animasi* | $T(\mathbf{r}_A) = [4{,}0;\ 0{,}0]$, uji aditivitas $T(\mathbf{r}_A+\mathbf{r}_B) = [8{,}0000;\ 2{,}3333]$ |

---

## Struktur Folder

```text
sistem-rekomendasi-film-matriks/
├── api/
│   ├── recommend.js                 # Adapter serverless POST /api/recommend (Vercel)
│   └── lab.js                       # Adapter serverless POST /api/lab (Vercel)
├── data/
│   └── dataset-uji-matriks-5x6.json # Dataset uji terkunci R0 + angka acuan 3 skenario
├── docs/
│   └── screenshots/                 # 10 tangkapan layar asli (laptop 1440 px & HP 375 px)
├── engine/
│   ├── linalg.js                    # Frac, transpose, matmul 3-kalang, RREF/OBE, det, SPL, eigen
│   ├── recommender.js               # Validasi input, matriks R = R0 + ΔR, cosine co-rated, prediksi
│   ├── lab.js                       # Penyusun payload lengkap 10 bagian Lab Matriks
│   └── http.js                      # Handler stateless bersama (lokal, Vercel, fallback statis)
├── laporan/
│   ├── Laporan_PA_Aljabar_Matriks_Proyeksi.pdf
│   ├── Laporan_PA_Aljabar_Matriks_Proyeksi.docx
│   ├── Laporan_Penggunaan_AI_Aljabar_Matriks_Proyeksi.pdf
│   └── Laporan_Penggunaan_AI_Aljabar_Matriks_Proyeksi.docx
├── public/
│   ├── index.html                   # SPA Katalog + Lab Matriks tanpa framework
│   ├── css/app.css                  # Tema gelap Ruang Proyeksi (lihat DESIGN.md)
│   ├── js/                          # app.js, api.js, store.js, ui.js, home.js, lab.js
│   ├── data/films.json              # 26 film nyata (Wikidata + IMDb)
│   ├── posters/                     # 26 berkas poster lokal resmi
│   ├── fonts/                       # Archivo Variable & JetBrains Mono lokal
│   └── vendor/gsap.min.js           # GSAP lokal untuk transisi halus
├── scripts/
│   ├── fetch-films.mjs              # Skrip kurasi metadata & unduh poster lokal
│   └── films.seed.json              # Daftar kurasi awal 26 film
├── test/
│   └── engine.test.js               # Pengujian otomatis 3 skenario (Node test runner)
├── .github/workflows/pages.yml      # Alur deploy otomatis ke GitHub Pages
├── DESIGN.md                        # Arah visual, palet, tipografi, dan aturan antarmuka
├── POSTERS.md                       # Kredit & tautan sumber resmi tiap poster film
├── PRD.md                           # Spesifikasi produk dan kriteria penerimaan
├── package.json                     # Konfigurasi ESM & skrip dev/test (0 dependensi luar)
├── server.js                        # Server HTTP lokal Node.js murni
└── vercel.json                      # Konfigurasi routing Vercel Serverless
```

---

## Cara Menjalankan Lokal (Langkah demi Langkah)

Prasyarat: **Node.js versi 18 atau lebih baru** (tidak memerlukan `npm install` karena proyek memakai modul bawaan Node.js).

1. **Kloning repositori atau ekstrak berkas ZIP pengumpulan:**
   ```bash
   git clone https://github.com/by48y/sistem-rekomendasi-film-matriks.git
   cd sistem-rekomendasi-film-matriks
   ```
   *(Jika membuka dari berkas ZIP pengumpulan, cukup ekstrak folder lalu buka terminal di dalam folder hasil ekstrak.)*

2. **Pastikan versi Node.js memadai:**
   ```bash
   node -v
   ```

3. **Jalankan server lokal:**
   ```bash
   npm run dev
   ```
   Terminal akan menampilkan `http://localhost:5173`. *(Port dapat diganti lewat variabel lingkungan `PORT`, misalnya `PORT=3000 node server.js`.)*

4. **Buka aplikasi di peramban:**
   - Katalog & Rekomendasi: `http://localhost:5173/`
   - Lab Matriks interaktif: `http://localhost:5173/#/lab`
   - Coba klik film **Parasite (F4)**, beri rating `1`, lalu perhatikan matriks `R`, rel **Untuk Kamu** (berubah ke **Spirited Away `4,25`** dan **La La Land `3,22`**), dan seluruh perhitungan di **Lab Matriks** ikut berubah seketika.

5. **Opsional — uji endpoint API HTTP langsung dari terminal:**
   ```bash
   curl -X POST http://localhost:5173/api/recommend \
     -H "Content-Type: application/json" \
     -d '{"profile":"A","overrides":{"A":{"F4":1}}}'
   ```

---

## Cara Pengujian

Jalankan seluruh rangkaian uji otomatis menggunakan *test runner* bawaan Node.js:

```bash
npm test
```

Rangkaian uji pada [`test/engine.test.js`](test/engine.test.js) memverifikasi **3 skenario utama** terhadap angka acuan di [`data/dataset-uji-matriks-5x6.json`](data/dataset-uji-matriks-5x6.json):

| Skenario | Yang Diuji | Kriteria Lulus |
|---|---|---|
| **Skenario 1** | Matriks awal $R_0$, Pengguna A | Cosine cocok 4 desimal (`B: 0,9815`, `C: 0,9080`, `D: 0,9553`, `E: 0,9778`), Top-3 (`F4: 4,33`, `F3: 4,32`, `F6: 3,50`), `det(M) = -17`, `w = [3/17, 1, 9/17]`, `M·w = [5, 4, 3]`, `G[A,B] = 51`, dan residu eigen `< 1e-8`. |
| **Skenario 2** | Pengguna A menilai `F4 = 1` | `R[0][3] = 1`, `ΔR[0][3] = 1`, `F4` keluar dari rekomendasi, Top-2 menjadi `F3 (4,25)` dan `F6 (3,22)`, dan cosine `A–C` turun ke `0,5071`. |
| **Skenario 3** | Kasus tepi & validasi ketat | Profil `Z`, film `F9`, dan rating `7` ditolak HTTP `400`; profil kosong mengembalikan `top = []` dan `spl = null` tanpa `NaN`; matriks singular `[[1,2],[2,4]]` terdeteksi `singular = true` dan `unique = false`; hasil `matmul` 3-kalang cocok definisi. |

---

## Tautan Deploy

- **GitHub Pages (Aktif):** https://by48y.github.io/sistem-rekomendasi-film-matriks/ — dibangun otomatis oleh workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml) yang menyalin `public/` dan `engine/` agar seluruh perhitungan matriks berjalan identik di sisi klien saat tanpa server Node.
- **Vercel Serverless (Siap Pakai):** Cukup impor repositori `by48y/sistem-rekomendasi-film-matriks` di Vercel; `vercel.json` sudah mengarahkan `POST /api/recommend` ke `api/recommend.js` dan `POST /api/lab` ke `api/lab.js`.

---

## Pembagian Tugas Anggota Tim

Total kontribusi tim terbagi **50% : 50%** (selaras dengan Tabel A.1 pada Laporan Akhir). **Aby Amanullah** memegang hampir seluruh pekerjaan *front end*, desain visual, deployment repositori `by48y`, laporan akhir, dan satu bagian *backend* HTTP/server; **Muhammad Syauqi Atthaya** memegang *backend* mesin hitung aljabar linear, mesin rekomendasi inti, payload Lab Matriks, pengujian otomatis, dan dokumentasi teknis.

| No. | Rincian Tugas | Penanggung Jawab | Kontribusi |
|---:|---|---|---:|
| 1 | Perancangan `PRD.md`, arah visual `DESIGN.md`, kurasi 26 film nyata, dan unduh poster lokal | Aby Amanullah | 10% |
| 2 | Implementasi antarmuka halaman Katalog, detail film, rating 1–5, pencarian, filter, dan persistensi `localStorage` | Aby Amanullah | 14% |
| 3 | Implementasi antarmuka halaman Lab Matriks, stepper Mesin Inti, dan Modul Eksplorasi plot SVG 2D | Aby Amanullah | 12% |
| 4 | Deployment GitHub Pages pada repositori `by48y`, verifikasi tautan publik, dan penyusunan laporan Format PA 2026 (DOCX & PDF) | Aby Amanullah | 8% |
| 5 | Implementasi *backend* HTTP (`engine/http.js`), validasi payload, server lokal (`server.js`), dan adapter Vercel (`api/*.js`) | Aby Amanullah | 6% |
| 6 | Implementasi mesin aljabar linear manual (`engine/linalg.js`: pecahan eksak `Frac`, perkalian 3-kalang, OBE/RREF, determinan, SPL, eigen) | Muhammad Syauqi Atthaya | 15% |
| 7 | Implementasi mesin rekomendasi inti (`engine/recommender.js`) dan penyusun payload Lab Matriks (`engine/lab.js`) | Muhammad Syauqi Atthaya | 13% |
| 8 | Pengujian otomatis 3 skenario (`test/engine.test.js`), verifikasi hitungan tangan, dan audit UI 1440 px & 375 px | Muhammad Syauqi Atthaya | 12% |
| 9 | Dokumentasi teknis backend, dataset uji, dan panduan menjalankan aplikasi (`README.md`) | Muhammad Syauqi Atthaya | 10% |
| | **Rekap Total** | **Aby Amanullah (50%) · Muhammad Syauqi Atthaya (50%)** | **100%** |

---

## Keterbatasan Sistem

1. **Cosine Mentah Mengabaikan Skala Rating:** Pada matriks awal $R_0$, pasangan **A–E** meraih $\cos(A, E) = 0{,}9778$ meskipun rating mereka pada `F1` berselisih 3 poin (`5` lawan `2`). Hal ini terjadi karena vektor $[5, 4]$ dan $[2, 1]$ berarah hampir sejajar. Pendekatan *adjusted cosine* atau *Pearson correlation* (dikurangi rata-rata tiap pengguna) akan lebih peka terhadap bias skala.
2. **Cold Start pada Pengguna Tanpa Rating:** Jika semua rating profil aktif dihapus menjadi `0`, himpunan irisan *co-rated* kosong sehingga prediksi tidak dapat dihitung (`top = []`, `spl = null`).
3. **Ukuran Matriks Inti Dibatasi 5×6:** Enam film inti (`F1–F6`) dikunci agar seluruh langkah eliminasi Gauss-Jordan (9 langkah OBE), determinan $3\times 3$, dan validasi manual mudah diaudit; 20 film katalog lainnya berperan sebagai koleksi eksplorasi dan metadata nyata.
4. **Penyimpanan Perubahan di Sisi Peramban:** Rating baru, Favorit, dan Tonton Nanti disimpan pada `localStorage` tiap peramban (bukan basis data terpusat) sehingga bersifat lokal per perangkat.

---

## Dokumen Pendukung

- [DESIGN.md](DESIGN.md) — spesifikasi arah visual, token warna, tipografi, gerak, dan audit antarmuka
- [PRD.md](PRD.md) — ringkasan produk, alur pengguna, dan kriteria penerimaan
- [POSTERS.md](POSTERS.md) — kredit dan sumber resmi 26 poster lokal & metadata film
- [data/dataset-uji-matriks-5x6.json](data/dataset-uji-matriks-5x6.json) — matriks terkunci $R_0$ beserta nilai acuan pengujian
