# Dashboard Cuaca 16 Kota Indonesia 2025

> Dashboard web interaktif untuk mengeksplorasi suhu, curah hujan, dan kecepatan angin harian di 16 kota Indonesia (7 wilayah) sepanjang tahun 2025 menggunakan dataset statis `data.js` hasil reanalisis Open-Meteo Historical Weather API (ERA5).

🌐 Demo: https://uasvisdat-pearl.vercel.app/
📦 Repository: https://github.com/muhammadraafialhafiidh/UAS_VISDAT

## Isi Dashboard
- **KPI Utama (6 metrik dengan count-up):** jumlah data harian, suhu rata-rata (°C), suhu maksimum tertinggi (°C), total hujan per kota (mm), hari hujan lebat (>50 mm), dan angin maksimum rata-rata (km/jam).
- **Peta 01 (Leaflet + Esri World Gray Canvas):** sebaran 16 kota berwarna per wilayah dengan ukuran titik mengikuti metrik pilihan (`Total hujan`, `Suhu rata-rata`, `Hari lebat`, `Angin maks`), tooltip ringkas, tombol `Reset peta`, dan klik marker untuk memfilter seluruh dashboard.
- **Chart 1 (`Fig. 01` · Line):** tren suhu rata-rata bulanan per wilayah atau kota.
- **Chart 2 (`Fig. 02` · Combo Bar + Line):** curah hujan per kota (mm) dan suhu rata-rata (°C) bulanan.
- **Chart 3 (`Fig. 03` · Horizontal Bar):** peringkat total curah hujan per kota pada rentang bulan aktif.
- **Chart 4 (`Fig. 04` · Stacked Bar 100%):** komposisi persentase hari menurut kategori intensitas hujan harian BMKG per kota.
- **Chart 5 (`Fig. 05` · Doughnut):** proporsi hari berdasarkan kategori hujan harian pada filter aktif.
- **Chart 6 (`Fig. 06` · Scatter):** hubungan suhu maksimum harian dan curah hujan harian (disampel tiap 3 hari).
- **Chart 7 (`Fig. 07` · Radar):** profil perbandingan relatif (indeks 0–100) antar 7 wilayah.
- **Chart 8 (`Fig. 08` · Bubble):** posisi kota berdasarkan suhu rata-rata vs total curah hujan (ukuran lingkaran = jumlah hari hujan lebat >50 mm).
- **Chart 9 (`Fig. 09` · Line — Perbandingan 2 Kota):** tren suhu rata-rata bulanan `Kota A` vs `Kota B`.
- **Chart 10 (`Fig. 10` · Grouped Bar — Perbandingan 2 Kota):** curah hujan bulanan `Kota A` vs `Kota B` beserta kartu selisih 6 metrik utama dan tombol tukar posisi (`⇄`).
- **Tambahan:** `Matriks 01` (heatmap curah hujan bulanan, bulan di luar filter diredupkan), `Tabel 01` (ringkasan per kota yang dapat diurutkan), `Tabel 02` (10 hari hujan terekstrem), dan `Catatan Analisis` (temuan utama otomatis).
- **Fitur interaktif:** tooltip hover peta & grafik, filter wilayah (chip), dropdown kota, filter rentang bulan (`Dari`–`Sampai`, Jan–Des), tombol `Reset`, klik marker/nama kota untuk memfilter, toggle legenda grafik, pengurutan tabel (`aria-sort`), perbandingan 2 kota, toggle mode terang/gelap (`localStorage`), tombol `Unduh CSV` sesuai filter aktif, tombol `PNG` di tiap grafik, dan tombol `Salin ringkasan`.
- **Animasi:** entrance Chart.js, count-up angka KPI, skeleton shimmer saat memuat, dan scroll reveal (`IntersectionObserver`), dengan dukungan `prefers-reduced-motion`.

## Sumber Data
- **Nama dataset:** Open-Meteo Historical Weather API (ERA5, data reanalisis)
- **URL sumber:** https://open-meteo.com/en/docs/historical-weather-api
- **Cakupan:** 16 kota di 7 wilayah Indonesia, 1 Januari – 31 Desember 2025 (`5.840` baris harian), disimpan secara lokal di `data.js` hasil ekspor `analisis.ipynb`.
- **Variabel:** suhu maksimum (`temperature_2m_max`), suhu rata-rata (`temperature_2m_mean`), curah hujan harian (`precipitation_sum`), dan kecepatan angin maksimum (`wind_speed_10m_max`). Notebook `analisis.ipynb` juga menganalisis suhu minimum (`temperature_2m_min`).
- **Kategori hujan harian (acuan BMKG):** Tidak hujan (`<0,5 mm`), Ringan (`0,5–20 mm`), Sedang (`>20–50 mm`), Lebat (`>50–100 mm`), Sangat lebat (`>100 mm`).
- **Atribusi:** Open-Meteo.com, Leaflet, Esri & OpenStreetMap.

## Cara Jalankan di Lokal
Proyek ini menggunakan **Jalur A (static)** dan tidak memerlukan `npm install` maupun server Node.js.

### Jalur A (static)
Buka `index.html` langsung di browser (atau gunakan ekstensi **Live Server** di VS Code).

Alternatif lewat server lokal Python:
```bash
python -m http.server 8000
# Buka http://localhost:8000
```

> **Catatan:** Jangan menjalankan `node app.js` langsung di terminal karena `app.js` adalah skrip frontend browser yang membutuhkan DOM (`document`).

### Regenerasi `data.js` (opsional)
1. Pastikan Python terpasang dengan paket `pandas` dan `requests`.
2. Jalankan seluruh sel di `analisis.ipynb`.

## Teknologi
- Chart.js v4.4.1 (visualisasi grafik interaktif)
- Leaflet v1.9.4 + Esri World Gray Canvas / OpenStreetMap (peta interaktif)
- HTML5 + CSS3 + Vanilla JavaScript (tanpa build step)
- Python, pandas, dan requests (`analisis.ipynb`)
- Vercel (deployment static) & GitHub (repository publik)

## Struktur Folder
```text
UAS_VISDAT/
├── index.html        # Halaman utama dashboard
├── style.css         # Desain editorial responsif, tema terang/gelap, animasi
├── app.js            # Logika baca data.js, filter, peta, 10 grafik, ekspor
├── data.js           # Dataset nyata 16 kota 2025 (diekspor dari analisis.ipynb)
├── analisis.ipynb    # Analisis Python, ekspor data.js, Deklarasi AI & Daftar Pustaka
└── README.md         # Dokumentasi proyek
```

## Anggota
Kelas: **IF-11-02**
- Anisa Yasaroh (2311102063)
- Fitri Kusumaningtyas (2311102068)
- Muhammad Raafi Al Hafiidh (2311102070)
- Trie Nabilla Farhah (2311102071)
- Anisah Syifa Mustika R. (2311102080)

## Deklarasi Penggunaan AI
> “Kami, Anisa Yasaroh / 2311102063, Fitri Kusumaningtyas / 2311102068, Muhammad Raafi Al Hafiidh / 2311102070, Trie Nabilla Farhah / 2311102071, Anisah Syifa Mustika R. / 2311102080, menyatakan bahwa kami menggunakan alat AI generatif dalam pengerjaan tugas ini. Seluruh interpretasi, insight, dan kesimpulan yang disampaikan merupakan hasil pemahaman kami sendiri.”

| No | Nama Tools AI | Bagian yang Dibantu | Bentuk Bantuan / Tujuan Prompt | Tingkat Ketergantungan |
|---|---|---|---|---|
| 1 | ChatGPT | `app.js` baris 87 | Menanyakan penyebab error | Rendah |
| 2 | ChatGPT | `app.js` | Mengetahui letak error `document is not defined` | Rendah |
| 3 | ChatGPT | `app.js` | Mengecek letak error yang masih muncul | Rendah |
| 4 | ChatGPT | `app.js` | Mengecek kembali letak error yang sama | Rendah |

- **Lampiran bukti screenshot prompting:** dikumpulkan terpisah dalam berkas PDF bernama `Screenshot_AI_[063, 068, 070, 071, 080].pdf` (metode **(b)** sesuai ketentuan `Final_Project.pdf`).
- Deklarasi lengkap juga disertakan pada sel markdown akhir di `analisis.ipynb` sebelum Daftar Pustaka.
