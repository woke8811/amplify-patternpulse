// PatternPulse core: preset patterns, seeded sample data, similarity matching.
// All computation is client-side; no backend, no paid market data.

export const WINDOW = 40; // points per pattern window

// ---- Seeded RNG (deterministic sample dataset) ----
export function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- Preset patterns: control points (x: 0..1, y: 0..1, 1 = top of chart) ----
export const PRESETS = [
  {
    id: "head-shoulders",
    name: "Head & Shoulders",
    blurb: "Three peaks, middle tallest — classic reversal top.",
    points: [[0, 0.55], [0.12, 0.3], [0.22, 0.55], [0.35, 0.42], [0.5, 0.12], [0.65, 0.42], [0.78, 0.55], [0.88, 0.3], [1, 0.62]],
  },
  {
    id: "inv-head-shoulders",
    name: "Inverse Head & Shoulders",
    blurb: "Three troughs, middle deepest — classic reversal bottom.",
    points: [[0, 0.45], [0.12, 0.7], [0.22, 0.45], [0.35, 0.58], [0.5, 0.88], [0.65, 0.58], [0.78, 0.45], [0.88, 0.7], [1, 0.38]],
  },
  {
    id: "double-bottom",
    name: "Double Bottom",
    blurb: "Two equal lows with a bounce between — a 'W' bottom.",
    points: [[0, 0.35], [0.15, 0.5], [0.25, 0.85], [0.4, 0.5], [0.5, 0.32], [0.65, 0.5], [0.75, 0.85], [0.9, 0.5], [1, 0.3]],
  },
  {
    id: "double-top",
    name: "Double Top",
    blurb: "Two equal highs — an 'M' top that often precedes a drop.",
    points: [[0, 0.65], [0.15, 0.5], [0.25, 0.15], [0.4, 0.5], [0.5, 0.68], [0.65, 0.5], [0.75, 0.15], [0.9, 0.5], [1, 0.7]],
  },
  {
    id: "ascending-triangle",
    name: "Ascending Triangle",
    blurb: "Flat top, rising lows — pressure building for a breakout.",
    points: [[0, 0.85], [0.1, 0.2], [0.25, 0.6], [0.4, 0.2], [0.55, 0.42], [0.7, 0.2], [0.85, 0.3], [1, 0.18]],
  },
  {
    id: "breakout",
    name: "Breakout",
    blurb: "Long flat base, then a sharp leg up.",
    points: [[0, 0.6], [0.15, 0.55], [0.3, 0.65], [0.45, 0.58], [0.6, 0.62], [0.7, 0.55], [0.8, 0.3], [0.9, 0.15], [1, 0.08]],
  },
  {
    id: "v-recovery",
    name: "V-Recovery",
    blurb: "Sharp crash, immediate snap-back.",
    points: [[0, 0.3], [0.2, 0.38], [0.4, 0.85], [0.55, 0.6], [0.7, 0.35], [0.85, 0.2], [1, 0.12]],
  },
  {
    id: "rounded-bottom",
    name: "Rounded Bottom",
    blurb: "A slow 'U' — gradual accumulation, gentle turn up.",
    points: [[0, 0.3], [0.15, 0.45], [0.3, 0.65], [0.45, 0.78], [0.6, 0.72], [0.75, 0.55], [0.9, 0.35], [1, 0.22]],
  },
  {
    id: "falling-wedge",
    name: "Falling Wedge",
    blurb: "Downtrend that narrows — often ends in an upside break.",
    points: [[0, 0.15], [0.15, 0.45], [0.3, 0.3], [0.45, 0.6], [0.6, 0.45], [0.75, 0.68], [0.9, 0.58], [1, 0.7]],
  },
  {
    id: "bull-flag",
    name: "Bull Flag",
    blurb: "Steep rally, tight sideways drift, then the next leg.",
    points: [[0, 0.8], [0.12, 0.3], [0.25, 0.18], [0.4, 0.35], [0.55, 0.28], [0.7, 0.4], [0.82, 0.32], [0.9, 0.15], [1, 0.05]],
  },
];

export function presetSeries(preset, n = WINDOW) {
  const pts = preset.points;
  const out = [];
  for (let i = 0; i < n; i++) {
    const x = i / (n - 1);
    let j = 0;
    while (j < pts.length - 2 && pts[j + 1][0] < x) j++;
    const [x0, y0] = pts[j];
    const [x1, y1] = pts[j + 1];
    const t = x1 === x0 ? 0 : (x - x0) / (x1 - x0);
    out.push(y0 + (y1 - y0) * Math.min(1, Math.max(0, t)));
  }
  return out;
}

// ---- Normalization & similarity ----
// Normalize a series to mean 0 / std 1, then similarity = 1 - RMSE/2 clamped 0..1.
export function normalize(series) {
  const mean = series.reduce((a, b) => a + b, 0) / series.length;
  const variance = series.reduce((a, b) => a + (b - mean) ** 2, 0) / series.length;
  const std = Math.sqrt(variance) || 1;
  return series.map((v) => (v - mean) / std);
}

export function resample(series, n = WINDOW) {
  if (series.length === n) return [...series];
  const out = [];
  for (let i = 0; i < n; i++) {
    const pos = (i / (n - 1)) * (series.length - 1);
    const lo = Math.floor(pos);
    const hi = Math.min(series.length - 1, lo + 1);
    out.push(series[lo] + (series[hi] - series[lo]) * (pos - lo));
  }
  return out;
}

export function similarity(a, b) {
  const na = normalize(a);
  const nb = normalize(b);
  let sum = 0;
  for (let i = 0; i < na.length; i++) sum += (na[i] - nb[i]) ** 2;
  const rmse = Math.sqrt(sum / na.length);
  return Math.max(0, Math.min(1, 1 - rmse / 2));
}

// Slide the query over a stock's history; return best window + score.
export function bestMatch(query, prices, step = 4) {
  const q = resample(query, WINDOW);
  let best = { score: -1, start: 0 };
  for (let start = 0; start + WINDOW <= prices.length; start += step) {
    const s = similarity(q, prices.slice(start, start + WINDOW));
    if (s > best.score) best = { score: s, start };
  }
  // Always also try the most recent window.
  const last = prices.length - WINDOW;
  const sLast = similarity(q, prices.slice(last));
  if (sLast > best.score) best = { score: sLast, start: last };
  return best;
}

// ---- Sample dataset: 48 generated "stocks", 120 days each ----
// Seeded, deterministic, clearly labelled as simulated data — no paid market feed.
const TICKERS = [
  ["NOVA", "Nova Robotics", "Technology"], ["HELX", "Helix Bio", "Healthcare"],
  ["ORBT", "Orbit Logistics", "Industrials"], ["SOLR", "Solara Energy", "Energy"],
  ["FINX", "FinX Payments", "Financials"], ["GRIN", "GreenHarvest Foods", "Consumer"],
  ["ATLS", "Atlas Mining", "Materials"], ["CLOU", "CloudNine SaaS", "Technology"],
  ["MEDI", "MediCore Devices", "Healthcare"], ["VOLT", "Volt Motors", "Consumer"],
  ["AERO", "AeroDynamics", "Industrials"], ["WIND", "WindPeak Renewables", "Energy"],
  ["BANK", "Bank of Meridian", "Financials"], ["SHOP", "ShopSphere Retail", "Consumer"],
  ["CHIP", "ChipFab Semi", "Technology"], ["GENE", "GeneWorks Labs", "Healthcare"],
  ["RAIL", "RailLink Freight", "Industrials"], ["OILX", "OilX Exploration", "Energy"],
  ["INSU", "InsureAll Group", "Financials"], ["DRNK", "DrinkCo Beverages", "Consumer"],
  ["STEEL", "SteelCore Metals", "Materials"], ["DATA", "DataHarbor Cloud", "Technology"],
  ["PHAR", "PharmaPlus", "Healthcare"], ["AUTO", "AutoDrive Inc", "Consumer"],
  ["SHIP", "ShipLine Global", "Industrials"], ["GASX", "GasX Utilities", "Energy"],
  ["CRDT", "CreditWave", "Financials"], ["GAME", "GameVerse Interactive", "Consumer"],
  ["ALUM", "Alumex Resources", "Materials"], ["SOFT", "SoftStack Systems", "Technology"],
  ["CURE", "CureGen Therapeutics", "Healthcare"], ["ELEC", "ElectroRide EV", "Consumer"],
  ["DRON", "DroneWorks", "Industrials"], ["SUNP", "SunPower Panels", "Energy"],
  ["LEND", "LendLoop", "Financials"], ["FOOD", "FoodChain Markets", "Consumer"],
  ["GOLD", "GoldRidge Mining", "Materials"], ["AIRO", "Airobotics", "Technology"],
  ["VACC", "VaxGen Bio", "Healthcare"], ["TOUR", "TourGo Travel", "Consumer"],
  ["PORT", "PortAuthority REIT", "Industrials"], ["HYDRO", "HydroFlow Power", "Energy"],
  ["MORT", "MortgageHub", "Financials"], ["FASH", "FashionForward", "Consumer"],
  ["COPR", "CopperPeak", "Materials"], ["QUANT", "QuantEdge AI", "Technology"],
  ["WAVE", "WaveCell Storage", "Energy"], ["ROBO", "RoboServe Systems", "Industrials"],
];

export function buildSampleStocks() {
  return TICKERS.map(([ticker, name, sector], idx) => {
    const rng = mulberry32(1000 + idx * 77);
    // Pick a "personality": drift, volatility, and an embedded pattern for some stocks.
    const drift = (rng() - 0.48) * 0.004;
    const vol = 0.012 + rng() * 0.02;
    const patternIdx = idx % PRESETS.length;
    const hasEmbedded = idx % 3 !== 2; // 2/3 of stocks carry a faint embedded pattern
    const embedded = hasEmbedded ? presetSeries(PRESETS[patternIdx], 60) : null;
    let price = 20 + rng() * 180;
    const prices = [];
    for (let d = 0; d < 120; d++) {
      let change = drift + (rng() - 0.5) * 2 * vol;
      if (embedded && d >= 45 && d < 105) {
        // Gently steer the walk toward the embedded pattern shape.
        const target = embedded[d - 45];
        const currentNorm = (price - 20) / 180;
        change += (target - currentNorm) * 0.02;
      }
      price = Math.max(2, price * (1 + change));
      prices.push(+price.toFixed(2));
    }
    const first = prices[0];
    const last = prices[prices.length - 1];
    return {
      ticker, name, sector, prices,
      changePct: +(((last - first) / first) * 100).toFixed(1),
      lastPrice: last,
      embeddedPattern: hasEmbedded ? PRESETS[patternIdx].id : null,
      simulated: true,
    };
  });
}

// ---- CSV parsing: user pastes closing prices (one per line, or comma-separated) ----
export function parseCsvPrices(text) {
  const nums = text
    .split(/[\n,;\t ]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map(Number)
    .filter((n) => Number.isFinite(n) && n > 0);
  return nums;
}
