const TAHUN = 2025;
const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const BULAN_PENUH = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

// Daftar 16 kota & 7 wilayah — identik dengan analisis.ipynb
const KOTA = [
  { n: "Medan",      w: "Sumatera",   lat: 3.5952,  lon: 98.6722 },
  { n: "Padang",     w: "Sumatera",   lat: -0.9471, lon: 100.4172 },
  { n: "Palembang",  w: "Sumatera",   lat: -2.9761, lon: 104.7754 },
  { n: "Jakarta",    w: "Jawa",       lat: -6.2088, lon: 106.8456 },
  { n: "Bandung",    w: "Jawa",       lat: -6.9175, lon: 107.6191 },
  { n: "Purwokerto", w: "Jawa",       lat: -7.4242, lon: 109.2303 },
  { n: "Semarang",   w: "Jawa",       lat: -6.9667, lon: 110.4167 },
  { n: "Yogyakarta", w: "Jawa",       lat: -7.7956, lon: 110.3695 },
  { n: "Surabaya",   w: "Jawa",       lat: -7.2575, lon: 112.7521 },
  { n: "Denpasar",   w: "Bali & NT",  lat: -8.6705, lon: 115.2126 },
  { n: "Pontianak",  w: "Kalimantan", lat: -0.0263, lon: 109.3425 },
  { n: "Balikpapan", w: "Kalimantan", lat: -1.2379, lon: 116.8529 },
  { n: "Makassar",   w: "Sulawesi",   lat: -5.1477, lon: 119.4327 },
  { n: "Manado",     w: "Sulawesi",   lat: 1.4748,  lon: 124.8421 },
  { n: "Ambon",      w: "Maluku",     lat: -3.6954, lon: 128.1814 },
  { n: "Jayapura",   w: "Papua",      lat: -2.5333, lon: 140.7167 },
];

// Palet kartografis diredam — selaras dengan estetika editorial/atlas
const WARNA_W = {
  "Sumatera":   "#2b5b84",
  "Jawa":       "#2e7d6b",
  "Bali & NT":  "#b8862b",
  "Kalimantan": "#b34b3d",
  "Sulawesi":   "#6a5a8e",
  "Maluku":     "#2a7e94",
  "Papua":      "#a45373",
};
const WIL = Object.keys(WARNA_W);

// Kategori intensitas hujan harian BMKG — identik dengan analisis.ipynb
// Tidak hujan: <0.5 | Ringan: 0.5–20 | Sedang: >20–50 | Lebat: >50–100 | Sangat lebat: >100
const KATEGORI = [
  { s: "Tidak hujan",  label: "Tidak hujan (<0,5 mm)",  check: mm => mm < 0.5,  warna: "#dadad4", darkInk: true },
  { s: "Ringan",       label: "Ringan (0,5–20 mm)",     check: mm => mm <= 20,  warna: "#b3c9e3", darkInk: true },
  { s: "Sedang",       label: "Sedang (>20–50 mm)",     check: mm => mm <= 50,  warna: "#6d96c8", darkInk: true },
  { s: "Lebat",        label: "Lebat (>50–100 mm)",     check: mm => mm <= 100, warna: "#2f63a8", darkInk: false },
  { s: "Sangat lebat", label: "Sangat lebat (>100 mm)", check: () => true,      warna: "#163664", darkInk: false },
];

const INDONESIA_BOUNDS = [[-11.2, 94.5], [6.5, 141.5]];
const TILES = {
  light: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
  dark:  "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
};

const ICON_MOON = `<svg viewBox="0 0 20 20" fill="none"><path d="M16.5 12.2A7 7 0 0 1 7.8 3.5a7 7 0 1 0 8.7 8.7Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
const ICON_SUN = `<svg viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="3.5" stroke="currentColor" stroke-width="1.8"/><path d="M10 2.5v2m0 11v2M2.5 10h2m11 0h2M4.7 4.7l1.4 1.4m7.8 7.8 1.4 1.4m0-10.6-1.4 1.4M6.1 13.9l-1.4 1.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`;

// ---------- Helper umum ----------
const $ = id => document.getElementById(id);
const fmt = (n, d = 0) => Number.isFinite(n)
  ? n.toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d })
  : "-";
const sum = (r, f) => r.reduce((a, x) => a + x[f], 0);
const mean = (r, f) => r.length ? sum(r, f) / r.length : 0;
const idxKat = mm => KATEGORI.findIndex(k => k.check(mm));
const wilayahDari = n => KOTA.find(k => k.n === n).w;
const ck = (n, a = 1) => `hsla(${Math.round((KOTA.findIndex(k => k.n === n) * 137.5) % 360)},72%,56%,${a})`;
const prefersReducedMotion = () =>
  Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const stagger = ms => prefersReducedMotion()
  ? false
  : { delay: c => (c.type === "data" && c.mode === "default") ? c.dataIndex * ms : 0 };

function parseLocalDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}
function formatTanggalID(iso, monthStyle = "short") {
  return parseLocalDate(iso).toLocaleDateString("id-ID", { day: "numeric", month: monthStyle });
}
function escCsv(val) {
  const s = String(val ?? "");
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
function isDark() {
  return document.documentElement.getAttribute("data-theme") === "dark";
}
function themeColors() {
  const dark = isDark();
  return {
    dark,
    text: dark ? "#cfd3d8" : "#34383d",
    muted: dark ? "#989ea6" : "#5c6066",
    grid: dark ? "rgba(255, 255, 255, 0.08)" : "rgba(17, 19, 21, 0.08)",
    cardBg: dark ? "#15181c" : "#ffffff",
    tooltipBg: dark ? "#efefef" : "#111315",
    tooltipInk: dark ? "#111315" : "#f5f5f2",
    borderWhite: dark ? "#15181c" : "#ffffff",
    cmpA: dark ? "#7da2f5" : "#1d4ed8",
    cmpB: dark ? "#e08675" : "#b34b3d",
    barRain: dark ? "rgba(125, 162, 245, 0.72)" : "rgba(43, 91, 132, 0.76)",
    lineTemp: dark ? "#e08675" : "#b34b3d",
    heatRgb: dark ? "125, 162, 245" : "29, 78, 216",
  };
}
function applyChartThemeDefaults() {
  if (typeof Chart === "undefined") return;
  const tc = themeColors();
  Chart.defaults.font.family = "'IBM Plex Sans', system-ui, -apple-system, 'Segoe UI', sans-serif";
  Chart.defaults.font.size = 11.5;
  Chart.defaults.color = tc.text;
  Chart.defaults.borderColor = tc.grid;
  Chart.defaults.animation = prefersReducedMotion() ? false : { duration: 700, easing: "easeOutQuart" };
  Chart.defaults.plugins.legend.labels.usePointStyle = true;
  Chart.defaults.plugins.legend.labels.pointStyle = "rect";
  Chart.defaults.plugins.legend.labels.boxWidth = 9;
  Chart.defaults.plugins.legend.labels.boxHeight = 9;
  Chart.defaults.plugins.legend.labels.color = tc.text;
  Chart.defaults.plugins.tooltip.backgroundColor = tc.tooltipBg;
  Chart.defaults.plugins.tooltip.titleColor = tc.tooltipInk;
  Chart.defaults.plugins.tooltip.bodyColor = tc.tooltipInk;
  Chart.defaults.plugins.tooltip.padding = 9;
  Chart.defaults.plugins.tooltip.cornerRadius = 3;
  Chart.defaults.elements.point.pointStyle = "circle";
}

// ---------- State ----------
let ROWS = [];           // Semua data harian (16 kota x 365 hari)
let BY_ALL = {};         // Dikelompokkan per kota (semua bulan)
let BY = {};             // Dikelompokkan per kota (rentang bulan aktif)
let SUM = [];            // Ringkasan per kota (rentang bulan aktif)
let sel = "all";
let mStart = 0;
let mEnd = 11;
let SC = new Set();
let sortKey = "rain";
let sortDir = -1;
let mapMetric = "rain";
let cmpA = "Ambon";
let cmpB = "Semarang";
let dataGeneratedAt = "";
let uiInitialized = false;
let copyTimer = null;

const charts = {};
let map = null;
let tileLayer = null;
let tileErrorCount = 0;
let markerLayer = null;
const markersByCity = {};

// ---------- Selektor data ----------
const monthIndices = () => {
  const arr = [];
  for (let i = mStart; i <= mEnd; i++) arr.push(i);
  return arr;
};
const monthLabels = () => monthIndices().map(i => BULAN[i]);
const rangeText = () => mStart === mEnd ? BULAN_PENUH[mStart] : `${BULAN[mStart]}–${BULAN[mEnd]}`;
const selCities = () => sel === "all"
  ? KOTA.map(k => k.n)
  : sel.startsWith("w:")
    ? KOTA.filter(k => k.w === sel.slice(2)).map(k => k.n)
    : [sel.slice(2)];
const activeRows = () => ROWS.filter(r => r.m >= mStart && r.m <= mEnd);
const selRows = () => activeRows().filter(r => SC.has(r.c));

// ---------- Pengambilan Data (100% dari data.js) ----------
function loadLocalData() {
  const ds = window.WEATHER_FALLBACK_DATA;
  if (!ds || !Array.isArray(ds.dates) || !Array.isArray(ds.cities)) {
    throw new Error("Berkas data.js tidak ditemukan atau formatnya tidak valid.");
  }
  const rows = [];
  ds.cities.forEach(city => {
    (city.daily || []).forEach(([dateIdx, mx, av, rn, wd], j) => {
      const t = ds.dates[dateIdx];
      if (!t || [mx, av, rn, wd].some(v => v == null || Number.isNaN(Number(v)))) return;
      rows.push({ c: city.n, w: city.w, d: t, j, m: +t.slice(5, 7) - 1, mx: +mx, av: +av, rn: +rn, wd: +wd });
    });
  });
  if (!rows.length) throw new Error("Isi data.js kosong.");
  dataGeneratedAt = ds.generatedAt || "";
  return rows;
}

function indexAllRows() {
  BY_ALL = {};
  KOTA.forEach(k => { BY_ALL[k.n] = ROWS.filter(r => r.c === k.n); });
}

function recomputeSummary() {
  BY = {};
  SUM = KOTA.map(k => {
    const r = (BY_ALL[k.n] || []).filter(x => x.m >= mStart && x.m <= mEnd);
    BY[k.n] = r;
    const kat = Array(KATEGORI.length).fill(0);
    r.forEach(x => kat[idxKat(x.rn)]++);
    const top = r.length ? r.reduce((a, x) => x.mx > a.mx ? x : a, r[0]) : { mx: 0, d: `${TAHUN}-01-01` };
    return {
      n: k.n,
      w: k.w,
      hari: r.length,
      avg: mean(r, "av"),
      mx: top.mx,
      tglMx: top.d,
      rain: sum(r, "rn"),
      hh: r.filter(x => x.rn >= 0.5).length,
      lebat: r.filter(x => x.rn > 50).length,
      wind: mean(r, "wd"),
      kat,
    };
  });
}

// Perhitungan bulanan aman jika ada kota dengan data kosong pada bulan tertentu
function bulananSeries(cities, field, mode, useAllMonths = false) {
  const source = useAllMonths ? BY_ALL : BY;
  const indices = useAllMonths ? Array.from({ length: 12 }, (_, i) => i) : monthIndices();
  return indices.map(mIdx => {
    if (mode === "mean") {
      let total = 0, count = 0;
      cities.forEach(c => {
        (source[c] || []).forEach(r => {
          if (r.m === mIdx) { total += r[field]; count++; }
        });
      });
      return count ? +(total / count).toFixed(2) : null;
    }
    let total = 0, activeCities = 0;
    cities.forEach(c => {
      const monthRows = (source[c] || []).filter(r => r.m === mIdx);
      if (monthRows.length) {
        total += sum(monthRows, field);
        activeCities++;
      }
    });
    return activeCities ? +(total / activeCities).toFixed(2) : null;
  });
}

function groups() {
  if (sel === "all") {
    return WIL.map(w => ({
      label: w,
      color: WARNA_W[w],
      soft: WARNA_W[w] + "aa",
      cities: KOTA.filter(k => k.w === w).map(k => k.n),
    }));
  }
  return selCities().map(c => ({
    label: c,
    color: ck(c),
    soft: ck(c, 0.65),
    cities: [c],
  }));
}

function korelasi(r) {
  if (!r.length) return 0;
  const mx = mean(r, "mx"), my = mean(r, "rn");
  let a = 0, b = 0, c = 0;
  r.forEach(x => {
    const dx = x.mx - mx, dy = x.rn - my;
    a += dx * dy; b += dx * dx; c += dy * dy;
  });
  return (b && c) ? a / Math.sqrt(b * c) : 0;
}

// ---------- Plugin label kota pada bubble (anti-tumpuk sederhana) ----------
const labelPlugin = {
  id: "lbl",
  afterDatasetsDraw(ch) {
    const ctx = ch.ctx;
    const tc = themeColors();
    const area = ch.chartArea;
    if (!area) return;
    const placed = [];

    ctx.save();
    ctx.font = "500 10.5px 'IBM Plex Sans', system-ui, sans-serif";
    ctx.fillStyle = tc.text;
    ctx.textAlign = "center";

    ch.data.datasets.forEach((d, i) => {
      if (!ch.isDatasetVisible(i)) return;
      ch.getDatasetMeta(i).data.forEach((el, j) => {
        const label = d.data[j].n;
        const w = ctx.measureText(label).width;
        const x = Math.max(area.left + w / 2 + 2, Math.min(area.right - w / 2 - 2, el.x));
        let y = el.y - el.options.radius - 5;
        if (y < area.top + 11) y = el.y + el.options.radius + 12;

        // Geser vertikal jika bertabrakan dengan label lain
        for (let tries = 0; tries < 4; tries++) {
          const hit = placed.some(p => Math.abs(p.x - x) < (p.w + w) / 2 + 4 && Math.abs(p.y - y) < 12);
          if (!hit) break;
          y = y > el.y ? y + 12 : y - 12;
        }
        y = Math.max(area.top + 11, Math.min(area.bottom - 4, y));
        placed.push({ x, y, w });
        ctx.fillText(label, x, y);
      });
    });
    ctx.restore();
  },
};

const baseOpts = (extra = {}) => ({ responsive: true, maintainAspectRatio: false, ...extra });

// ---------- Definisi 8 chart utama + 2 chart perbandingan ----------
const BUILD = {
  suhu: () => {
    const tc = themeColors();
    return {
      type: "line",
      data: {
        labels: monthLabels(),
        datasets: groups().map(g => ({
          label: g.label,
          data: bulananSeries(g.cities, "av", "mean"),
          borderColor: g.color,
          backgroundColor: g.soft,
          tension: 0.32,
          borderWidth: 2.4,
          pointRadius: 4,
          pointHoverRadius: 7,
        })),
      },
      options: baseOpts({
        interaction: { mode: "index", intersect: false },
        plugins: {
          tooltip: { callbacks: { label: c => `${c.dataset.label}: ${fmt(c.parsed.y, 1)} °C` } },
        },
        scales: {
          x: { grid: { color: tc.grid }, ticks: { color: tc.text } },
          y: { grid: { color: tc.grid }, ticks: { color: tc.text }, title: { display: true, text: "Suhu rata-rata (°C)", color: tc.muted } },
        },
      }),
    };
  },

  kombo: () => {
    const tc = themeColors();
    const cs = [...SC];
    return {
      type: "bar",
      data: {
        labels: monthLabels(),
        datasets: [
          {
            type: "bar",
            label: "Curah hujan (mm/kota)",
            data: bulananSeries(cs, "rn", "sumPerCity"),
            backgroundColor: tc.barRain,
            borderRadius: 2,
            yAxisID: "y",
            order: 2,
          },
          {
            type: "line",
            label: "Suhu rata-rata (°C)",
            data: bulananSeries(cs, "av", "mean"),
            borderColor: tc.lineTemp,
            backgroundColor: tc.lineTemp,
            tension: 0.32,
            borderWidth: 2.8,
            pointRadius: 4.5,
            yAxisID: "y1",
            order: 1,
          },
        ],
      },
      options: baseOpts({
        interaction: { mode: "index", intersect: false },
        animation: stagger(45),
        scales: {
          x: { grid: { color: tc.grid }, ticks: { color: tc.text } },
          y: { beginAtZero: true, grid: { color: tc.grid }, ticks: { color: tc.text }, title: { display: true, text: "mm", color: tc.muted } },
          y1: { position: "right", grid: { drawOnChartArea: false }, ticks: { color: tc.text }, title: { display: true, text: "°C", color: tc.muted } },
        },
      }),
    };
  },

  hujan: () => {
    const tc = themeColors();
    const u = [...SUM].sort((a, b) => b.rain - a.rain);
    return {
      type: "bar",
      data: {
        labels: u.map(x => x.n),
        datasets: [{
          label: "Total curah hujan (mm)",
          data: u.map(x => +x.rain.toFixed(1)),
          backgroundColor: u.map(x => WARNA_W[x.w] + (SC.has(x.n) ? "" : "38")),
          borderRadius: 2,
        }],
      },
      options: baseOpts({
        indexAxis: "y",
        animation: stagger(45),
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: c => `${fmt(c.parsed.x, 1)} mm · ${u[c.dataIndex].w}` } },
        },
        scales: {
          x: { beginAtZero: true, grid: { color: tc.grid }, ticks: { color: tc.text }, title: { display: true, text: "mm pada rentang aktif", color: tc.muted } },
          y: { grid: { display: false }, ticks: { color: tc.text } },
        },
      }),
    };
  },

  komposisi: () => {
    const tc = themeColors();
    const u = [...SUM].sort((a, b) => (a.hari ? a.kat[0] / a.hari : 0) - (b.hari ? b.kat[0] / b.hari : 0));
    return {
      type: "bar",
      data: {
        labels: u.map(x => x.n),
        datasets: KATEGORI.map((k, i) => ({
          label: k.s,
          data: u.map(x => x.hari ? x.kat[i] / x.hari * 100 : 0),
          backgroundColor: k.warna,
          borderWidth: 0,
        })),
      },
      options: baseOpts({
        indexAxis: "y",
        animation: stagger(40),
        scales: {
          x: { stacked: true, max: 100, grid: { color: tc.grid }, ticks: { color: tc.text, callback: v => v + "%" } },
          y: { stacked: true, grid: { display: false }, ticks: { color: tc.text } },
        },
        plugins: {
          tooltip: {
            callbacks: {
              label: c => `${c.dataset.label}: ${fmt(c.parsed.x, 1)}% (${u[c.dataIndex].kat[c.datasetIndex]} hari)`,
            },
          },
        },
      }),
    };
  },

  kategori: () => {
    const tc = themeColors();
    const counts = Array(KATEGORI.length).fill(0);
    selRows().forEach(r => counts[idxKat(r.rn)]++);
    return {
      type: "doughnut",
      data: {
        labels: KATEGORI.map(k => k.label),
        datasets: [{
          data: counts,
          backgroundColor: KATEGORI.map(k => k.warna),
          borderColor: tc.borderWhite,
          borderWidth: 2,
          hoverOffset: 10,
        }],
      },
      options: baseOpts({
        cutout: "56%",
        animation: prefersReducedMotion() ? false : { animateRotate: true, animateScale: true, duration: 750 },
        plugins: {
          legend: { position: "bottom", labels: { color: tc.text, boxWidth: 12, padding: 10 } },
          tooltip: {
            callbacks: {
              label: x => {
                const t = x.dataset.data.reduce((a, b) => a + b, 0);
                return `${x.label}: ${fmt(x.parsed)} hari (${t ? fmt(x.parsed / t * 100, 1) : 0}%)`;
              },
            },
          },
        },
      }),
    };
  },

  scatter: () => {
    const tc = themeColors();
    return {
      type: "scatter",
      data: {
        datasets: groups().map(g => ({
          label: g.label,
          backgroundColor: g.soft,
          pointRadius: 3.8,
          pointHoverRadius: 7.5,
          data: g.cities.flatMap(c => (BY[c] || []).filter(r => r.j % 3 === 0).map(r => ({ x: r.mx, y: r.rn, d: r.d, c: r.c }))),
        })),
      },
      options: baseOpts({
        plugins: {
          tooltip: {
            callbacks: {
              label: c => `${c.raw.c} (${formatTanggalID(c.raw.d)}): ${fmt(c.raw.x, 1)} °C, ${fmt(c.raw.y, 1)} mm`,
            },
          },
        },
        scales: {
          x: { grid: { color: tc.grid }, ticks: { color: tc.text }, title: { display: true, text: "Suhu maksimum harian (°C)", color: tc.muted } },
          y: { beginAtZero: true, grid: { color: tc.grid }, ticks: { color: tc.text }, title: { display: true, text: "Curah hujan harian (mm)", color: tc.muted } },
        },
      }),
    };
  },

  radar: () => {
    const tc = themeColors();
    const act = new Set(selCities().map(wilayahDari));
    const R = WIL.map(w => {
      const s = SUM.filter(x => x.w === w);
      const m = f => s.length ? s.reduce((a, x) => a + x[f], 0) / s.length : 0;
      return { w, v: [m("avg"), m("rain"), m("hh"), m("lebat"), m("wind")] };
    });
    const rg = [0, 1, 2, 3, 4].map(i => {
      const vals = R.map(r => r.v[i]);
      return [Math.min(...vals), Math.max(...vals)];
    });
    const unit = [
      v => fmt(v, 1) + " °C",
      v => fmt(v) + " mm",
      v => fmt(v) + " hari",
      v => fmt(v, 1) + " hari",
      v => fmt(v, 1) + " km/jam",
    ];
    return {
      type: "radar",
      data: {
        labels: ["Suhu", "Total hujan", "Hari hujan", "Hari lebat", "Angin"],
        datasets: R.map(r => ({
          label: r.w,
          borderColor: WARNA_W[r.w],
          backgroundColor: WARNA_W[r.w] + (act.has(r.w) ? "30" : "0d"),
          borderWidth: act.has(r.w) ? 2.6 : 1,
          pointRadius: act.has(r.w) ? 3.5 : 0,
          data: r.v.map((v, i) => rg[i][1] === rg[i][0] ? 50 : (v - rg[i][0]) / (rg[i][1] - rg[i][0]) * 100),
          _raw: r.v.map((v, i) => unit[i](v)),
        })),
      },
      options: baseOpts({
        scales: {
          r: {
            min: 0,
            max: 100,
            ticks: { display: false },
            grid: { color: tc.grid },
            angleLines: { color: tc.grid },
            pointLabels: { color: tc.text, font: { size: 11, weight: "600" } },
          },
        },
        plugins: {
          tooltip: { callbacks: { label: c => `${c.dataset.label}: ${c.dataset._raw[c.dataIndex]}` } },
        },
      }),
    };
  },

  bubble: () => {
    const tc = themeColors();
    return {
      type: "bubble",
      plugins: [labelPlugin],
      data: {
        datasets: WIL.map(w => {
          const s = SUM.filter(x => x.w === w);
          return {
            label: w,
            borderColor: WARNA_W[w],
            pointStyle: "circle",
            backgroundColor: s.map(x => WARNA_W[w] + (SC.has(x.n) ? "cc" : "30")),
            data: s.map(x => ({
              x: +x.avg.toFixed(2),
              y: +x.rain.toFixed(0),
              r: 6 + Math.sqrt(x.lebat) * 2.4,
              n: x.n,
              lebat: x.lebat,
            })),
          };
        }),
      },
      options: baseOpts({
        layout: { padding: { top: 20, right: 16, left: 8 } },
        plugins: {
          tooltip: {
            callbacks: {
              label: c => `${c.raw.n}: ${fmt(c.raw.x, 1)} °C · ${fmt(c.raw.y)} mm · ${c.raw.lebat} hari lebat`,
            },
          },
        },
        scales: {
          x: { grid: { color: tc.grid }, ticks: { color: tc.text }, title: { display: true, text: "Suhu rata-rata (°C)", color: tc.muted } },
          y: { beginAtZero: true, grid: { color: tc.grid }, ticks: { color: tc.text }, title: { display: true, text: "Total curah hujan (mm)", color: tc.muted } },
        },
      }),
    };
  },

  "cmp-suhu": () => {
    const tc = themeColors();
    return {
      type: "line",
      data: {
        labels: monthLabels(),
        datasets: [
          {
            label: cmpA,
            data: bulananSeries([cmpA], "av", "mean"),
            borderColor: tc.cmpA,
            backgroundColor: tc.cmpA,
            tension: 0.3,
            borderWidth: 2.6,
            pointRadius: 4,
          },
          {
            label: cmpB,
            data: bulananSeries([cmpB], "av", "mean"),
            borderColor: tc.cmpB,
            backgroundColor: tc.cmpB,
            tension: 0.3,
            borderWidth: 2.6,
            pointRadius: 4,
          },
        ],
      },
      options: baseOpts({
        interaction: { mode: "index", intersect: false },
        plugins: {
          tooltip: { callbacks: { label: c => `${c.dataset.label}: ${fmt(c.parsed.y, 1)} °C` } },
        },
        scales: {
          x: { grid: { color: tc.grid }, ticks: { color: tc.text } },
          y: { grid: { color: tc.grid }, ticks: { color: tc.text }, title: { display: true, text: "°C", color: tc.muted } },
        },
      }),
    };
  },

  "cmp-hujan": () => {
    const tc = themeColors();
    return {
      type: "bar",
      data: {
        labels: monthLabels(),
        datasets: [
          {
            label: cmpA,
            data: bulananSeries([cmpA], "rn", "sumPerCity"),
            backgroundColor: tc.cmpA,
            borderRadius: 2,
          },
          {
            label: cmpB,
            data: bulananSeries([cmpB], "rn", "sumPerCity"),
            backgroundColor: tc.cmpB,
            borderRadius: 2,
          },
        ],
      },
      options: baseOpts({
        interaction: { mode: "index", intersect: false },
        plugins: {
          tooltip: { callbacks: { label: c => `${c.dataset.label}: ${fmt(c.parsed.y, 1)} mm` } },
        },
        scales: {
          x: { grid: { color: tc.grid }, ticks: { color: tc.text } },
          y: { beginAtZero: true, grid: { color: tc.grid }, ticks: { color: tc.text }, title: { display: true, text: "mm", color: tc.muted } },
        },
      }),
    };
  },
};

function drawChart(id, forceRecreate = false) {
  if (!ROWS.length) return;
  let el = $(id);
  if (!el) return;
  const box = el.parentNode;

  if (typeof Chart === "undefined") {
    if (box && box.querySelector && !box.querySelector(".chart-error")) {
      const msg = document.createElement("div");
      msg.className = "chart-error";
      msg.textContent = "Pustaka grafik Chart.js gagal dimuat. Periksa koneksi internet lalu refresh halaman.";
      box.appendChild(msg);
    }
    return;
  }

  try {
    const existingErr = box && box.querySelector ? box.querySelector(".chart-error") : null;
    if (existingErr) existingErr.remove();

    const cfg = BUILD[id]();
    const existing = charts[id];

    // Reuse instance Chart.js saat filter berubah (tanpa menyalin Proxy internal options!)
    if (!forceRecreate && existing && existing.canvas === el && existing.config && existing.config.type === cfg.type) {
      existing.data = cfg.data;
      // Perbarui callback tooltip agar closure data terbaru (mis. urutan bar hujan/komposisi) tetap akurat
      const nextCb = cfg.options && cfg.options.plugins && cfg.options.plugins.tooltip && cfg.options.plugins.tooltip.callbacks;
      if (nextCb) {
        existing.options.plugins.tooltip.callbacks = nextCb;
      }
      // Pastikan seluruh dataset kembali terlihat saat dataset berubah
      existing.data.datasets.forEach((_, i) => {
        if (existing.getDatasetMeta(i)) existing.setDatasetVisibility(i, true);
      });
      existing.update("none");
      return;
    }

    // Recreate (mis. saat ganti tema): ganti node <canvas> segar supaya bebas bug Chart.js v4 reuse canvas
    if (existing) {
      existing.destroy();
      delete charts[id];
      if (box && box.replaceChild && el.cloneNode) {
        const fresh = el.cloneNode(false);
        fresh.removeAttribute("style");
        fresh.removeAttribute("width");
        fresh.removeAttribute("height");
        box.replaceChild(fresh, el);
        el = fresh;
      }
    }

    charts[id] = new Chart(el, cfg);
  } catch (err) {
    console.error(`Gagal menggambar chart "${id}":`, err);
    if (box && box.querySelector && !box.querySelector(".chart-error")) {
      const msg = document.createElement("div");
      msg.className = "chart-error";
      msg.textContent = `Grafik gagal dirender (${err.message}).`;
      box.appendChild(msg);
    }
  }
}

// ---------- Peta Interaktif Leaflet ----------
function initMap() {
  const container = $("map");
  if (!container) return;

  if (typeof L === "undefined") {
    container.classList.add("offline-grid");
    container.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;height:100%;padding:20px;text-align:center;color:var(--muted);font-size:0.86rem;">Pustaka peta Leaflet tidak dapat dimuat (kemungkinan offline). Seluruh grafik, tabel, filter, dan perbandingan tetap berjalan normal.</div>`;
    return;
  }

  map = L.map(container, { scrollWheelZoom: false, minZoom: 4, maxZoom: 11 });
  map.fitBounds(INDONESIA_BOUNDS, { padding: [14, 14] });
  markerLayer = L.layerGroup().addTo(map);
  setMapTiles();

  const legendEl = $("map-legend");
  if (legendEl) {
    legendEl.innerHTML = WIL.map(w =>
      `<span class="map-legend-item"><span class="dot" style="background:${WARNA_W[w]};margin:0"></span>${w}</span>`
    ).join("");
  }
}

function setMapTiles() {
  if (!map || typeof L === "undefined") return;
  tileErrorCount = 0;
  const container = $("map");
  container.classList.remove("offline-grid");
  if (tileLayer) map.removeLayer(tileLayer);

  const url = isDark() ? TILES.dark : TILES.light;
  tileLayer = L.tileLayer(url, {
    attribution: 'Tiles &copy; <a href="https://www.esri.com/" target="_blank" rel="noopener noreferrer">Esri</a> &mdash; Esri, HERE, Garmin, &copy; OpenStreetMap',
    maxZoom: 16,
  });

  tileLayer.on("tileerror", () => {
    tileErrorCount++;
    if (tileErrorCount >= 4) {
      container.classList.add("offline-grid");
      $("map-note").textContent = "Basemap tile tidak tersedia (offline) · marker 16 kota tetap aktif dan bisa diklik.";
    }
  });
  tileLayer.on("tileload", () => {
    $("map-note").textContent = "Klik marker untuk memfilter · basemap © Esri & OpenStreetMap";
  });
  tileLayer.addTo(map);
}

function updateMapMarkers() {
  if (!map || !markerLayer || !SUM.length) return;
  markerLayer.clearLayers();

  const vals = SUM.map(s => s[mapMetric]);
  const vMin = Math.min(...vals);
  const vMax = Math.max(...vals);
  const metricLabel = {
    rain:  v => `${fmt(v, 1)} mm`,
    avg:   v => `${fmt(v, 1)} °C`,
    lebat: v => `${fmt(v)} hari lebat`,
    wind:  v => `${fmt(v, 1)} km/jam`,
  }[mapMetric];

  const strokeColor = isDark() ? "#0f172a" : "#ffffff";

  KOTA.forEach(k => {
    const s = SUM.find(x => x.n === k.n);
    if (!s) return;
    const norm = vMax === vMin ? 0.5 : (s[mapMetric] - vMin) / (vMax - vMin);
    const radius = 8 + norm * 16;
    const active = SC.has(k.n);
    const color = WARNA_W[k.w];

    const marker = L.circleMarker([k.lat, k.lon], {
      radius,
      fillColor: color,
      color: active ? strokeColor : color,
      weight: active ? 2.4 : 1,
      opacity: active ? 1 : 0.45,
      fillOpacity: active ? 0.86 : 0.25,
    });

    marker.bindTooltip(
      `<div class="map-tip-title">${k.n}</div>` +
      `<div class="map-tip-sub">${k.w} · ${rangeText()}</div>` +
      `<div class="map-tip-val">${metricLabel(s[mapMetric])}</div>` +
      `<div class="map-tip-val">Suhu ${fmt(s.avg, 1)} °C · Hujan ${fmt(s.rain)} mm</div>`,
      { direction: "top", offset: [0, -radius / 2] }
    );
    marker.on("click", () => setFilter("c:" + k.n));
    marker.addTo(markerLayer);
    markersByCity[k.n] = marker;
  });
}

// ---------- Mode Perbandingan Side-by-Side 2 Kota ----------
function populateCompareSelectors() {
  const opts = KOTA.map(k => `<option value="${k.n}">${k.n} (${k.w})</option>`).join("");
  $("cmp-a").innerHTML = opts;
  $("cmp-b").innerHTML = opts;

  // Set default ke kota terbasah vs terkering bila ada
  if (SUM.length >= 2) {
    const sorted = [...SUM].sort((a, b) => b.rain - a.rain);
    cmpA = sorted[0].n;
    cmpB = sorted[sorted.length - 1].n;
  }
  $("cmp-a").value = cmpA;
  $("cmp-b").value = cmpB;
}

function renderCompare() {
  const a = SUM.find(x => x.n === cmpA);
  const b = SUM.find(x => x.n === cmpB);
  if (!a || !b) return;

  const specs = [
    { lbl: "Suhu rata-rata", key: "avg", unit: "°C", dec: 1 },
    { lbl: "Suhu maks tertinggi", key: "mx", unit: "°C", dec: 1 },
    { lbl: "Total curah hujan", key: "rain", unit: "mm", dec: 0 },
    { lbl: "Hari hujan (≥0,5 mm)", key: "hh", unit: "hari", dec: 0 },
    { lbl: "Hari hujan lebat (>50 mm)", key: "lebat", unit: "hari", dec: 0 },
    { lbl: "Angin maks rata-rata", key: "wind", unit: "km/jam", dec: 1 },
  ];

  $("cmp-metrics").innerHTML = specs.map(sp => {
    const va = a[sp.key], vb = b[sp.key];
    const total = va + vb;
    const pctA = total > 0 ? (va / total * 100) : 50;
    const diff = va - vb;
    const diffAbs = Math.abs(diff);
    const diffTxt = diffAbs < 0.05
      ? "Setara"
      : `${diff > 0 ? a.n : b.n} lebih tinggi ${fmt(diffAbs, sp.dec)} ${sp.unit}`;

    return `
      <div class="cmp-item">
        <div class="cmp-item-lbl">${sp.lbl}</div>
        <div class="cmp-pair">
          <span class="cmp-num a" title="${a.n}">${fmt(va, sp.dec)}</span>
          <span class="cmp-num b" title="${b.n}">${fmt(vb, sp.dec)}</span>
        </div>
        <div class="cmp-bar" aria-hidden="true">
          <div class="cmp-bar-a" style="width:${pctA.toFixed(1)}%"></div>
          <div class="cmp-bar-b" style="width:${(100 - pctA).toFixed(1)}%"></div>
        </div>
        <div class="cmp-diff">${diffTxt}</div>
      </div>`;
  }).join("");

  drawChart("cmp-suhu");
  drawChart("cmp-hujan");
}

// ---------- Count-up KPI ----------
function countUp(el, target, dec = 0) {
  const from = parseFloat(el.dataset.val || 0);
  el.dataset.val = target;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    el.textContent = fmt(target, dec);
    return;
  }
  const t0 = performance.now();
  const step = t => {
    const p = Math.min((t - t0) / 850, 1);
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = fmt(from + (target - from) * e, dec);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---------- Heatmap, Tabel, Ekstrem, Insight ----------
function renderHeatmap() {
  const tc = themeColors();
  const MON = KOTA.map(k => ({ k, v: bulananSeries([k.n], "rn", "sumPerCity", true) }));
  const allVals = MON.flatMap(x => x.v).filter(v => v != null);
  const max = allVals.length ? Math.max(...allVals) : 1;

  $("heatmap").innerHTML =
    `<table><thead><tr><th>Kota</th>${BULAN.map((b, i) =>
      `<th class="${i < mStart || i > mEnd ? "dimmed" : ""}" style="text-align:center">${b}</th>`
    ).join("")}</tr></thead><tbody>` +
    MON.map(({ k, v }) => {
      const isRowAct = sel !== "all" && SC.has(k.n);
      return `<tr class="${isRowAct ? "aktif" : ""}">` +
        `<td data-kota="${k.n}"><span class="dot" style="background:${WARNA_W[k.w]}"></span>${k.n}</td>` +
        v.map((x, i) => {
          const val = x ?? 0;
          const a = 0.1 + 0.82 * (val / max);
          const dim = i < mStart || i > mEnd;
          const txtColor = a > 0.56 ? "#ffffff" : (tc.dark ? "#f1f5f9" : "#0f172a");
          return `<td class="${dim ? "dimmed" : ""}" style="background:rgba(${tc.heatRgb},${a.toFixed(2)});color:${txtColor}" title="${k.n} ${BULAN_PENUH[i]}: ${fmt(val, 1)} mm">${fmt(val)}</td>`;
        }).join("") +
        `</tr>`;
    }).join("") +
    `</tbody></table>`;
}

const COLS = [
  ["n", "Kota", "text"],
  ["w", "Wilayah", "text"],
  ["avg", "Suhu rata (°C)", "num"],
  ["mx", "Suhu maks (°C)", "num"],
  ["rain", "Total hujan (mm)", "num"],
  ["hh", "Hari hujan", "num"],
  ["lebat", "Hari lebat", "num"],
  ["wind", "Angin maks (km/jam)", "num"],
];

function renderTable() {
  $("tabel-head").innerHTML = "<tr>" + COLS.map(([k, l]) => {
    const ariaSort = sortKey === k ? (sortDir > 0 ? "ascending" : "descending") : "none";
    const arrow = sortKey === k ? (sortDir > 0 ? " ▲" : " ▼") : "";
    return `<th data-sort="${k}" aria-sort="${ariaSort}" scope="col">${l}${arrow}</th>`;
  }).join("") + "</tr>";

  const u = [...SUM].sort((a, b) => (
    typeof a[sortKey] === "string"
      ? a[sortKey].localeCompare(b[sortKey], "id")
      : a[sortKey] - b[sortKey]
  ) * sortDir);

  $("tabel-body").innerHTML = u.map(s => {
    const active = sel !== "all" && SC.has(s.n);
    return `<tr class="${active ? "aktif" : ""}">` +
      `<td data-kota="${s.n}"><span class="dot" style="background:${WARNA_W[s.w]}"></span>${s.n}</td>` +
      `<td>${s.w}</td>` +
      `<td>${fmt(s.avg, 1)}</td>` +
      `<td>${fmt(s.mx, 1)}</td>` +
      `<td>${fmt(s.rain)}</td>` +
      `<td>${fmt(s.hh)}</td>` +
      `<td>${fmt(s.lebat)}</td>` +
      `<td>${fmt(s.wind, 1)}</td>` +
      `</tr>`;
  }).join("");
}

function renderExtreme(rows) {
  const top = [...rows].sort((a, b) => b.rn - a.rn).slice(0, 10);
  if (!top.length) {
    $("ekstrem-body").innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--muted)">Tidak ada data pada filter ini.</td></tr>`;
    return;
  }
  $("ekstrem-body").innerHTML = top.map((r, i) => {
    const ki = idxKat(r.rn);
    const k = KATEGORI[ki];
    return `<tr>` +
      `<td>${i + 1}</td>` +
      `<td data-kota="${r.c}">${r.c}</td>` +
      `<td>${formatTanggalID(r.d)}</td>` +
      `<td>${fmt(r.rn, 1)}</td>` +
      `<td><span class="badge" style="background:${k.warna};color:${k.darkInk ? "#0f172a" : "#ffffff"}">${k.s}</span></td>` +
      `</tr>`;
  }).join("");
}

function renderInsight(rows, cities) {
  if (!rows.length) {
    $("insight").innerHTML = `<li>Tidak ada data untuk kombinasi filter saat ini.</li>`;
    return;
  }
  const s = SUM.filter(x => SC.has(x.n));
  const mLabels = monthLabels();
  const bh = bulananSeries(cities, "rn", "sumPerCity");
  const validBh = bh.map((v, i) => ({ v: v ?? 0, m: mLabels[i] }));
  const mMax = validBh.reduce((a, x) => x.v > a.v ? x : a, validBh[0]);
  const mMin = validBh.reduce((a, x) => x.v < a.v ? x : a, validBh[0]);
  const top = rows.reduce((a, x) => x.mx > a.mx ? x : a, rows[0]);
  const r = korelasi(rows), ar = Math.abs(r);
  const kuat = ar < 0.2 ? "sangat lemah" : ar < 0.4 ? "lemah" : ar < 0.6 ? "sedang" : "kuat";
  const pct = rows.filter(x => x.rn >= 0.5).length / rows.length * 100;
  const lebatCount = rows.filter(x => x.rn > 50).length;

  const li = [];
  if (s.length > 1) {
    const sorted = [...s].sort((a, b) => b.rain - a.rain);
    const wet = sorted[0], dry = sorted[sorted.length - 1];
    li.push(`Pada periode <strong>${rangeText()} ${TAHUN}</strong>, kota terbasah adalah <strong>${wet.n}</strong> (${fmt(wet.rain, 1)} mm) dan terkering adalah <strong>${dry.n}</strong> (${fmt(dry.rain, 1)} mm).`);
  } else {
    li.push(`Total curah hujan <strong>${s[0].n}</strong> selama <strong>${rangeText()} ${TAHUN}</strong> tercatat <strong>${fmt(s[0].rain, 1)} mm</strong> (${fmt(s[0].hh)} hari hujan).`);
  }
  if (mLabels.length > 1) {
    li.push(`Bulan terbasah: <strong>${mMax.m}</strong> (${fmt(mMax.v, 1)} mm${s.length > 1 ? " per kota" : ""}), bulan terkering: <strong>${mMin.m}</strong> (${fmt(mMin.v, 1)} mm).`);
  } else {
    li.push(`Rata-rata curah hujan pada <strong>${mMax.m}</strong>: <strong>${fmt(mMax.v, 1)} mm</strong>${s.length > 1 ? " per kota" : ""}.`);
  }
  li.push(`Suhu maksimum tertinggi: <strong>${fmt(top.mx, 1)} °C</strong> di <strong>${top.c}</strong> pada ${formatTanggalID(top.d, "long")}.`);
  li.push(`Hari hujan (≥0,5 mm) mencapai <strong>${fmt(pct, 1)}%</strong> dari seluruh data aktif, dengan <strong>${fmt(lebatCount)} hari</strong> hujan lebat/sangat lebat (&gt;50 mm).`);
  li.push(`Korelasi Pearson suhu maksimum dan curah hujan harian: r = <strong>${fmt(r, 2)}</strong> (${kuat}, ${r < 0 ? "negatif" : "positif"}). Korelasi tidak membuktikan hubungan sebab-akibat.`);

  $("insight").innerHTML = li.map(x => `<li>${x}</li>`).join("");
}

// ---------- Filter summary & Reset state ----------
function updateToolbarSummary(rowCount) {
  const isDefault = sel === "all" && mStart === 0 && mEnd === 11;
  $("btn-reset").disabled = isDefault;
  $("btn-csv").disabled = rowCount === 0;

  const target = sel === "all"
    ? `Semua kota (${KOTA.length})`
    : sel.startsWith("w:")
      ? `Wilayah ${sel.slice(2)} (${SC.size} kota)`
      : `Kota ${sel.slice(2)}`;
  $("filter-summary").textContent = `Menampilkan: ${target} · ${rangeText()} ${TAHUN} · ${fmt(rowCount)} baris harian`;
  $("jumlah-baris").textContent = fmt(rowCount);
}

// ---------- Render utama ----------
function renderAll() {
  if (!ROWS.length) return;
  recomputeSummary();
  SC = new Set(selCities());
  const rows = selRows();
  const cities = [...SC];
  const n = Math.max(cities.length, 1);

  const top = rows.length ? rows.reduce((a, x) => x.mx > a.mx ? x : a, rows[0]) : { mx: 0, c: "-", d: `${TAHUN}-01-01` };
  const lebatTotal = rows.filter(r => r.rn > 50).length;
  const hhTotal = rows.filter(r => r.rn >= 0.5).length;

  countUp($("kpi-hari"), rows.length);
  countUp($("kpi-suhu"), mean(rows, "av"), 1);
  countUp($("kpi-mx"), top.mx, 1);
  countUp($("kpi-hujan"), sum(rows, "rn") / n);
  countUp($("kpi-lebat"), lebatTotal);
  countUp($("kpi-angin"), mean(rows, "wd"), 1);

  $("lbl-mx").textContent = `Suhu maks tertinggi (°C)`;
  $("lbl-hujan").textContent = cities.length > 1 ? "Total hujan per kota (mm)" : `Total hujan ${cities[0]} (mm)`;

  $("sub-hari").textContent = `${cities.length} kota · ${rangeText()}`;
  $("sub-suhu").textContent = cities.length > 1 ? `Rata-rata ${cities.length} kota` : cities[0];
  $("sub-mx").textContent = `${top.c} · ${formatTanggalID(top.d)}`;
  $("sub-hujan").textContent = `${fmt(hhTotal)} hari hujan (≥0,5 mm)`;
  $("sub-lebat").textContent = `${rows.length ? fmt(lebatTotal / rows.length * 100, 2) : "0,00"}% dari hari data`;
  $("sub-angin").textContent = `Periode ${rangeText()} ${TAHUN}`;

  updateToolbarSummary(rows.length);
  updateMapMarkers();
  Object.keys(BUILD).filter(id => !id.startsWith("cmp-")).forEach(id => drawChart(id));
  renderCompare();
  renderHeatmap();
  renderTable();
  renderExtreme(rows);
  renderInsight(rows, cities);
}

// ---------- Filter UI ----------
function setFilter(v) {
  sel = v;
  const dd = $("filter-kota");
  if ([...dd.options].some(o => o.value === v)) dd.value = v;
  document.querySelectorAll(".chip").forEach(c => c.classList.toggle("on", c.dataset.f === v));
  renderAll();
}

function populateCityDropdown() {
  const groupsHtml = WIL.map(w => {
    const list = KOTA.filter(k => k.w === w);
    return `<optgroup label="${w}"><option value="w:${w}">Seluruh ${w}</option>` +
      list.map(k => `<option value="c:${k.n}">${k.n}</option>`).join("") +
      `</optgroup>`;
  }).join("");

  $("filter-kota").innerHTML = `<option value="all">Semua kota (${KOTA.length})</option>` + groupsHtml;
  if ([...$("filter-kota").options].some(o => o.value === sel)) {
    $("filter-kota").value = sel;
  }
}

function setupControls() {
  if (uiInitialized) return;
  uiInitialized = true;

  // Chips wilayah
  const chips = $("chips");
  chips.innerHTML = `<button type="button" class="chip on" data-f="all">Semua kota</button>` +
    WIL.map(w => `<button type="button" class="chip" data-f="w:${w}"><span class="dot" style="background:${WARNA_W[w]}"></span>${w}</button>`).join("");
  chips.addEventListener("click", e => {
    const b = e.target.closest(".chip");
    if (b) setFilter(b.dataset.f);
  });

  populateCityDropdown();
  $("filter-kota").addEventListener("change", e => setFilter(e.target.value));

  // Filter rentang bulan
  const monthOpts = BULAN_PENUH.map((b, i) => `<option value="${i}">${b}</option>`).join("");
  $("bulan-dari").innerHTML = monthOpts;
  $("bulan-sampai").innerHTML = monthOpts;
  $("bulan-dari").value = String(mStart);
  $("bulan-sampai").value = String(mEnd);

  $("bulan-dari").addEventListener("change", e => {
    mStart = +e.target.value;
    if (mStart > mEnd) {
      mEnd = mStart;
      $("bulan-sampai").value = String(mEnd);
    }
    renderAll();
  });
  $("bulan-sampai").addEventListener("change", e => {
    mEnd = +e.target.value;
    if (mEnd < mStart) {
      mStart = mEnd;
      $("bulan-dari").value = String(mStart);
    }
    renderAll();
  });

  // Reset & Ekspor CSV
  $("btn-reset").addEventListener("click", () => {
    mStart = 0;
    mEnd = 11;
    $("bulan-dari").value = "0";
    $("bulan-sampai").value = "11";
    setFilter("all");
  });
  $("btn-csv").addEventListener("click", exportCSV);

  // Kontrol peta
  $("map-metric").addEventListener("change", e => {
    mapMetric = e.target.value;
    updateMapMarkers();
  });
  $("btn-map-fit").addEventListener("click", () => {
    if (map) map.fitBounds(INDONESIA_BOUNDS, { padding: [14, 14] });
  });

  // Kontrol perbandingan 2 kota
  $("cmp-a").addEventListener("change", e => { cmpA = e.target.value; renderCompare(); });
  $("cmp-b").addEventListener("change", e => { cmpB = e.target.value; renderCompare(); });
  $("btn-swap-cmp").addEventListener("click", () => {
    [cmpA, cmpB] = [cmpB, cmpA];
    $("cmp-a").value = cmpA;
    $("cmp-b").value = cmpB;
    renderCompare();
  });

  // Salin insight
  $("btn-copy-insight").addEventListener("click", copyInsight);

  // Event delegasi global: klik nama kota, sort tabel, unduh PNG chart
  document.addEventListener("click", e => {
    const pngBtn = e.target.closest("[data-export-png]");
    if (pngBtn) return exportChartPNG(pngBtn.dataset.exportPng);

    const cityCell = e.target.closest("[data-kota]");
    if (cityCell) return setFilter("c:" + cityCell.dataset.kota);

    const th = e.target.closest("[data-sort]");
    if (th) {
      const key = th.dataset.sort;
      const colMeta = COLS.find(c => c[0] === key);
      if (sortKey === key) {
        sortDir = -sortDir;
      } else {
        sortKey = key;
        sortDir = colMeta && colMeta[2] === "text" ? 1 : -1;
      }
      renderTable();
    }
  });
}

// ---------- Ekspor CSV, PNG, & Salin Insight ----------
function exportCSV() {
  const rows = selRows();
  if (!rows.length) return;
  const header = [
    "Kota", "Wilayah", "Tanggal", "Suhu Maks (C)",
    "Suhu Rata-rata (C)", "Curah Hujan (mm)", "Kategori Hujan BMKG", "Angin Maks (km/jam)",
  ];
  const lines = [header.join(",")];
  rows.forEach(r => {
    lines.push([
      escCsv(r.c),
      escCsv(r.w),
      r.d,
      r.mx.toFixed(1),
      r.av.toFixed(1),
      r.rn.toFixed(1),
      escCsv(KATEGORI[idxKat(r.rn)].s),
      r.wd.toFixed(1),
    ].join(","));
  });

  const slugSel = sel === "all" ? "semua-kota" : sel.slice(2).toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const slugBulan = `${BULAN[mStart].toLowerCase()}-${BULAN[mEnd].toLowerCase()}`;
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `cuaca-indonesia-${TAHUN}-${slugSel}-${slugBulan}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function exportChartPNG(id) {
  const ch = charts[id];
  if (!ch) return;
  const srcCanvas = ch.canvas;
  const out = document.createElement("canvas");
  out.width = srcCanvas.width;
  out.height = srcCanvas.height;
  const ctx = out.getContext("2d");
  ctx.fillStyle = themeColors().cardBg;
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(srcCanvas, 0, 0);

  const a = document.createElement("a");
  a.href = out.toDataURL("image/png");
  a.download = `chart-${id}-${TAHUN}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

async function copyInsight() {
  const items = [...document.querySelectorAll("#insight li")].map(el => `- ${el.innerText.trim()}`);
  if (!items.length) return;
  const text = `Insight Cuaca Indonesia ${TAHUN} (${$("filter-summary").textContent})\n${items.join("\n")}`;

  let ok = false;
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch (_) {}
  }
  if (!ok) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try { ok = document.execCommand("copy"); } catch (_) {}
    ta.remove();
  }

  const fb = $("copy-feedback");
  fb.textContent = ok ? "Tersalin" : "Gagal menyalin";
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => { fb.textContent = ""; }, 2600);
}

// ---------- Toggle Tema Terang / Gelap ----------
function syncThemeButton() {
  const dark = isDark();
  const btn = $("theme-toggle");
  $("theme-icon").innerHTML = dark ? ICON_SUN : ICON_MOON;
  $("theme-label").textContent = dark ? "Mode terang" : "Mode gelap";
  btn.setAttribute("aria-label", dark ? "Ganti ke mode terang" : "Ganti ke mode gelap");
  btn.setAttribute("aria-pressed", String(dark));
}

function toggleTheme() {
  const next = isDark() ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  try { localStorage.setItem("weather-theme", next); } catch (_) {}
  syncThemeButton();
  applyChartThemeDefaults();
  setMapTiles();
  if (ROWS.length) {
    updateMapMarkers();
    Object.keys(BUILD).forEach(id => drawChart(id, true));
    renderHeatmap();
  }
}

// ---------- Animasi muncul saat scroll (chart selalu langsung dirender) ----------
function observeReveals() {
  const els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || prefersReducedMotion()) {
    els.forEach(el => el.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("in");
    io.unobserve(entry.target);
  }), { threshold: 0.08 });
  els.forEach(el => io.observe(el));
}

// ---------- Status Banner & Source Badge ----------
function updateStatusUI(mode, message) {
  const status = $("status");
  const text = $("status-text");

  status.classList.remove("hidden", "warn", "error");

  if (mode === "local") {
    status.classList.add("hidden");
    $("sumber-mode").textContent = `Data statis lokal (data.js${dataGeneratedAt ? `, diekspor ${dataGeneratedAt}` : ""})`;
  } else {
    status.classList.add("error");
    text.textContent = message;
    $("sumber-mode").textContent = "Tidak tersedia";
  }
}

// ---------- Inisialisasi Utama ----------
function loadData() {
  try {
    ROWS = loadLocalData();
    updateStatusUI("local");
  } catch (err) {
    updateStatusUI("error", `Gagal memuat data dari data.js: ${err.message}`);
    $("skeleton-state").classList.add("hidden");
    return;
  }

  indexAllRows();
  recomputeSummary();
  setupControls();
  populateCompareSelectors();

  $("skeleton-state").classList.add("hidden");
  $("dashboard-content").classList.remove("hidden");

  initMap();
  renderAll();
  observeReveals();
  setTimeout(() => { if (map) map.invalidateSize(); }, 250);
}

// Sinkronkan tinggi sticky topbar agar filter toolbar menempel tepat di bawahnya
function syncStickyOffset() {
  const bar = $("topbar");
  if (!bar) return;
  const update = () => {
    document.documentElement.style.setProperty("--topbar-h", `${Math.ceil(bar.getBoundingClientRect().height)}px`);
  };
  update();
  if ("ResizeObserver" in window) {
    new ResizeObserver(update).observe(bar);
  } else {
    window.addEventListener("resize", update);
  }
}

// Bootstrap saat DOM siap
syncThemeButton();
syncStickyOffset();
applyChartThemeDefaults();
$("theme-toggle").addEventListener("click", toggleTheme);
loadData();
