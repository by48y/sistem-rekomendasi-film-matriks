# PRD — Lab Matriks Film

## Tujuan
Rekomendasi film yang seluruh hitungannya bisa dibuka: setiap skor di beranda dapat ditelusuri ke matriks rating, vektor, dot product, norma, cosine, dan rata-rata berbobot di halaman Lab Matriks.

## Pengguna
Mahasiswa/dosen aljabar linear yang ingin melihat konsep matriks bekerja pada data nyata; penonton yang ingin rekomendasi beralasan.

## Ruang lingkup

### Beranda (katalog)
- Kepala halaman: pemilih profil Pengguna A–E, peta matriks 5×6 mini.
- Rel **Untuk Kamu**: top-3 film belum dinilai, poster besar, skor prediksi, alasan berangka (tetangga, rating, kemiripan).
- Katalog 26 film nyata, poster lokal (sumber di `POSTERS.md`).
- Pencarian judul/sutradara, saring genre & suasana, urut rating IMDb / tahun / judul.
- Detail film: metadata, rating bintang 1–5, favorit, tonton nanti, kolom matriks bila film inti.
- Rak per profil: Favorit, Tonton nanti (localStorage).
- Keadaan memuat, kosong, error dengan coba lagi.

### Lab Matriks
- **Mesin inti** (dipakai rekomendasi): matriks R, vektor pengguna, co-rated, dot product, norma, cosine, prediksi berbobot, peringkat.
- **Modul eksplorasi** (tidak memengaruhi rekomendasi): operasi & transpose, determinan, OBE, SPL A·w = b, ruang vektor, eigen (A·v = λ·v), transformasi linear.
- Dua algoritma manual: perkalian matriks tiga loop dan eliminasi Gauss-Jordan, langkah demi langkah.
- Keterbatasan cosine dengan angka dari data.
- Matriks berubah saat pengunjung memberi rating; sel yang berubah ditandai, ΔR ditampilkan.

### Backend
- `POST /api/recommend` dan `POST /api/lab`, body `{ profile, overrides }`.
- Tanpa state di server: rating pengunjung disimpan di browser, dikirim tiap permintaan, divalidasi (A–E, F1–F6, bilangan bulat 0–5).

## Angka acuan (wajib cocok, diuji otomatis)
| Besaran | Nilai |
|---|---|
| cos(A,B) · cos(A,C) · cos(A,D) · cos(A,E) | 0,9815 · 0,9080 · 0,9553 · 0,9778 |
| r̂(A,F4) · r̂(A,F3) · r̂(A,F6) | 4,33 · 4,32 · 3,50 |

## Di luar ruang lingkup
Akun/login, penyimpanan server, film di luar F1–F6 sebagai kolom matriks (rating untuk film lain disimpan sebagai catatan pribadi dan ditandai “di luar matriks”).

## Kriteria selesai
- 3 skenario uji lulus (`npm test`).
- Tampilan rapi di 375 px dan 1440 px, tanpa scroll horizontal.
- Deploy publik dapat dibuka, API merespons.
