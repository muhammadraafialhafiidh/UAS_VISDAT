# Dashboard Cuaca 16 Kota Indonesia 2025

> Dashboard interaktif berbasis web untuk mengeksplorasi suhu, curah hujan, dan angin harian di 16 kota Indonesia (7 wilayah) sepanjang 2025 menggunakan dataset statis `data.js` (hasil reanalisis Open-Meteo ERA5 dari `analisis.ipynb`), lengkap dengan peta interaktif, perbandingan 2 kota, mode gelap/terang, dan ekspor CSV/PNG.

🌐 Demo: https://uasvisdat-pearl.vercel.app/

## Isi Dashboard
- **KPI Utama (6 kartu dengan count-up):** jumlah data harian, suhu rata-rata, suhu maks tertinggi, total hujan per kota, hari hujan lebat (>50 mm), dan angin maks rata-rata.
- **Peta Sebaran Interaktif (Leaflet):** 16 marker kota berwarna per wilayah dengan ukuran proporsional berdasarkan metrik pilihan (`Total hujan`, `Suhu rata-rata`, `Hari lebat`, `Angin maks`), tooltip ringkas, reset zoom, dan klik marker untuk memfilter seluruh dashboard.
- **Chart 1 (Line):** tren suhu rata-rata bulanan per wilayah/kota.
- **Chart 2 (Combo Bar + Line):** curah hujan dan suhu rata-rata bulanan.
- **Chart 3 (Horizontal Bar):** peringkat total curah hujan per kota.
- **Chart 4 (Stacked Bar 100%):** komposisi intensitas hujan harian per kota (acuan BMKG).
- **Chart 5 (Doughnut):** proporsi hari berdasarkan kategori hujan harian.
- **Chart 6 (Scatter):** hubungan suhu maksimum dan curah hujan harian (sampel tiap 3 hari).
- **Chart 7 (Radar):** profil perbandingan relatif 0–100 antar wilayah.
- **Chart 8 (Bubble):** posisi kota (suhu rata-rata vs total hujan, ukuran = hari hujan lebat).
- **Perbandingan Langsung 2 Kota:** kartu delta 6 metrik + 2 chart bulanan berdampingan (`Kota A vs Kota B`) lengkap dengan tombol tukar posisi.
- **Tambahan:** heatmap hujan bulanan (bulan luar filter diredupkan), tabel ringkasan per kota yang bisa diurutkan, tabel 10 hari hujan terekstrem, dan insight otomatis yang ikut berubah sesuai filter.
- **Fitur Interaktif:** tooltip hover peta & chart, filter wilayah (chip), dropdown kota, filter rentang bulan (Jan–Des), reset filter, klik marker/nama kota untuk memfilter, toggle legenda chart, pengurutan tabel (dengan `aria-sort`), toggle mode terang/gelap, unduh CSV sesuai filter, unduh PNG tiap grafik, dan salin insight.
- **Animasi & Loading:** entrance Chart.js, count-up angka KPI, gradien hero animasi, skeleton shimmer saat memuat, dan CSS scroll reveal (`prefers-reduced-motion` didukung).
- **Sumber Data Lokal:** seluruh data dibaca langsung dari `data.js` tanpa memanggil API eksternal saat dashboard dibuka, sehingga pemuatan instan dan stabil.

## Sumber Data
- **Nama dataset:** Open-Meteo Historical Weather API (ERA5, data reanalisis)
- **URL sumber:** https://open-meteo.com/en/docs/historical-weather-api
- **Cakupan:** 16 kota (7 wilayah), 1 Januari – 31 Desember 2025 (5.840 baris harian)
- **Variabel:** suhu maksimum (`temperature_2m_max`), suhu rata-rata (`temperature_2m_mean`), curah hujan harian (`precipitation_sum`), dan kecepatan angin maksimum (`wind_speed_10m_max`). Notebook analisis juga memeriksa suhu minimum (`temperature_2m_min`).
- **Kategori Hujan Harian (acuan BMKG):** Tidak hujan (`<0,5 mm`), Ringan (`0,5–20 mm`), Sedang (`>20–50 mm`), Lebat (`>50–100 mm`), Sangat lebat (`>100 mm`).
- **Atribusi:** Open-Meteo.com, Leaflet, Esri & OpenStreetMap.

## Struktur Folder
```text
1/
├── index.html        # Halaman utama dashboard
├── style.css         # Desain responsif, tema terang/gelap, skeleton, animasi
├── app.js            # Logika baca data.js, filter, peta, 10 chart, ekspor
├── data.js           # Dataset nyata 16 kota 2025 (diekspor dari analisis.ipynb)
├── analisis.ipynb    # Analisis Python, ekspor data.js, Deklarasi AI & Daftar Pustaka
└── README.md         # Dokumentasi proyek
```

## Cara Jalankan di Lokal
# Jalur A (static):
Buka `index.html` langsung di browser (atau gunakan Live Server di VS Code / `python -m http.server 8000`).
- Seluruh dataset dibaca langsung secara lokal dari `data.js` (CDN Chart.js & Leaflet diperlukan untuk visualisasi grafik dan basemap peta).

# Regenerasi `data.js` (opsional):
1. Pastikan Python terpasang dengan paket `pandas` dan `requests`.
2. Jalankan seluruh sel di `analisis.ipynb`.

## Teknologi
- Chart.js v4.4.1 (visualisasi grafik interaktif)
- Leaflet v1.9.4 + Esri World Gray Canvas / OpenStreetMap basemap (peta interaktif)
- HTML5 + CSS3 + Vanilla JavaScript (tanpa build step)
- Python / pandas / requests (`analisis.ipynb`)
- Vercel (deployment static)

## Anggota
- [Nama 1] ([NIM 1])
- [Nama 2] ([NIM 2])
- [Nama 3] ([NIM 3])
- [Nama 4] ([NIM 4])
- [Nama 5] ([NIM 5])  ← hapus jika kelompok 4 orang
