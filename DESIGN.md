# DESIGN.md — Ruang Proyeksi

Arah visual versi proyek ini. Disusun dari referensi di bawah, bukan salinan DESIGN.md pihak lain.

## Gagasan

Ruang bioskop saat lampu dimatikan: latar nyaris hitam yang hangat, poster jadi satu-satunya sumber warna, angka matriks tampil seperti teks di layar proyektor. Antarmuka diam, poster dan angka yang bicara.

## Referensi & yang diambil

| Referensi | Sumber | Yang diambil | Yang tidak diambil |
|---|---|---|---|
| Letterboxd | https://letterboxd.com | Grid poster rapat, bintang 1–5 sebagai aksi utama, metadata kecil di bawah poster | Hijau neon khas merek |
| MUBI + studio Spin | https://mubi.com · https://spin.co.uk/work/mubi | Satu keluarga huruf, sedikit bobot, sudut tegas, warna hanya di titik interaksi | Pita hitam-putih bergantian |
| The Criterion Channel | https://www.criterionchannel.com | Ritme metadata (tahun · durasi · sutradara), latar gelap editorial | Kepadatan menu |
| A24 | https://a24films.com | Judul besar huruf sempit, poster diberi ruang napas | Layout eksperimental yang sulit di HP |
| Material Design — Dark theme | https://m2.material.io/design/color/dark-theme.html | Hindari #000, elevasi lewat permukaan lebih terang, aksen didesaturasi | Overlay putih berlapis-lapis |
| Apple HIG — Dark Mode | https://developer.apple.com/design/human-interface-guidelines/dark-mode | Kontras teks cukup, warna semantik konsisten | — |
| Emil Kowalski — animasi (skill `animate`) | https://emilkowalski.com | Kurva ease-out kuat, hanya transform/opacity, hormati reduced motion | Animasi pada aksi yang sering diulang |
| WCAG 2.2 | https://www.w3.org/TR/WCAG22/ | Kontras teks ≥ 4.5:1, fokus terlihat, target sentuh ≥ 44px | — |

Catatan: referensi dirujuk dari situs resmi dan dokumentasi publik; tidak ada aset atau kode yang disalin.

## Token

```css
--bg:        #0e0f11;  /* kanvas, hangat, bukan #000 */
--bg-1:      #15171a;  /* permukaan */
--bg-2:      #1c1f23;  /* permukaan naik (sheet, menu) */
--line:      rgba(236,232,225,.08);
--line-2:    rgba(236,232,225,.16);
--text:      #ece8e1;  /* kertas */
--text-2:    #a7a39b;
--text-3:    #6f6c67;
--amber:     #e5b567;  /* lampu proyektor: bintang, skor, status aktif */
--sage:      #8fb8a8;  /* data: sel co-rated, hasil verifikasi */
--rust:      #d9826b;  /* selisih, keterbatasan, error */
```

Gradien hanya dua, terkendali:
1. Kepala halaman: `linear-gradient(180deg, #16171a, #0e0f11 70%)`.
2. Rel Untuk Kamu: rona warna rata-rata poster teratas (diambil dari poster lokal lewat canvas) pada opasitas ≤ 0.18, memudar ke kanvas.

Dilarang: gradien ungu/indigo, blob blur, glassmorphism, teks gradien, glow.

## Tipografi

- **Archivo** variabel (sumbu lebar 62–125%). Judul: lebar 72%, bobot 640, tracking −0.01em. UI: lebar 100%, bobot 400/560.
- **JetBrains Mono** untuk semua angka matriks, skor, rating IMDb (`tabular-nums`).
- Skala: 12 · 13 · 15 · 18 · 24 · 36 · 56. Kalimat biasa, bukan huruf kapital semua, kecuali kode film (F1–F6).

## Bentuk & ruang

- Grid 4/8 px. Lebar maks 1240 px. Gutter 16 (HP) / 24 (laptop).
- Radius: poster 4, kontrol 6, sheet 14. Tanpa bayangan besar; elevasi = permukaan lebih terang + garis rambut.
- Grid poster: 2 kolom (HP), 3 (≥560), 4 (≥820), 6 (≥1120).

## Gerak

- `--ease-out: cubic-bezier(0.23,1,0.32,1)`, `--ease-io: cubic-bezier(0.77,0,0.175,1)`.
- Durasi: 140 (hover/tekan), 240 (sheet, filter), 420 (masuk halaman), langkah Lab 360.
- Hanya `transform` dan `opacity`. Tekan: `scale(.97)`. Masuk: `translateY(8px)` + fade.
- Tidak ada animasi untuk ketik pencarian atau pindah filter yang sering (hanya fade 140ms hasil).
- `prefers-reduced-motion`: semua durasi → 0, angka langsung tampil.

## Komponen kunci

- **Poster**: rasio 2:3, `object-fit: cover`, label kode F1–F6 mono kecil di pojok bila termasuk matriks inti.
- **Bintang**: 5 tombol, target 44px, warna amber, angka di sampingnya.
- **Rel Untuk Kamu**: 3 poster besar asimetris (pertama lebih besar), skor prediksi mono besar, satu baris alasan berisi angka nyata.
- **Sel matriks**: mono, 0 tampil sebagai `·` redup; sel diubah pengunjung bergaris amber; sel co-rated latar sage 12%.
- **Keadaan**: kerangka (skeleton) saat memuat, pesan error + tombol coba lagi, kosong dengan satu aksi pemulih.

## Bahasa

Label, judul, angka, alasan singkat. Tanpa kalimat promosi, tanpa statistik yang tidak bisa dibuktikan. Penjelasan panjang cara kerja ada di README, bukan di halaman.
