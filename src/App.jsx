import { useMemo, useState } from "react";
import DrawCanvas from "./components/DrawCanvas";
import StockChart from "./components/StockChart";
import {
  PRESETS, presetSeries, bestMatch, buildSampleStocks, parseCsvPrices, WINDOW,
} from "./lib/patterns";
import "./App.css";

const STOCKS = buildSampleStocks();

export default function App() {
  const [query, setQuery] = useState(() => presetSeries(PRESETS[2])); // Double Bottom default
  const [activePreset, setActivePreset] = useState("double-bottom");
  const [results, setResults] = useState(null);
  const [searched, setSearched] = useState(false);
  const [csvText, setCsvText] = useState("");
  const [csvMsg, setCsvMsg] = useState("");
  const [customSeries, setCustomSeries] = useState(null);

  const runSearch = (q) => {
    const ranked = STOCKS.map((s) => {
      const m = bestMatch(q, s.prices);
      return { ...s, score: m.score, matchStart: m.start };
    }).sort((a, b) => b.score - a.score);
    setResults(ranked.slice(0, 8));
    setSearched(true);
  };

  const pickPreset = (p) => {
    setActivePreset(p.id);
    const s = presetSeries(p);
    setQuery(s);
    runSearch(s);
  };

  const onDraw = (series) => {
    setActivePreset(null);
    setQuery(series);
    runSearch(series);
  };

  const addCsv = () => {
    const nums = parseCsvPrices(csvText);
    if (nums.length < WINDOW) {
      setCsvMsg(`Need at least ${WINDOW} closing prices — you pasted ${nums.length}.`);
      return;
    }
    setCustomSeries(nums);
    setCsvMsg(`Loaded ${nums.length} prices as "Your data". It will be searched too.`);
  };

  const allResults = useMemo(() => {
    if (!results) return null;
    if (!customSeries) return results;
    const m = bestMatch(query, customSeries);
    const mine = {
      ticker: "YOURS", name: "Your pasted data", sector: "Custom",
      prices: customSeries, changePct: 0, lastPrice: customSeries[customSeries.length - 1],
      score: m.score, matchStart: m.start, simulated: false, custom: true,
    };
    return [...results, mine].sort((a, b) => b.score - a.score).slice(0, 8);
  }, [results, customSeries, query]);

  return (
    <div className="app">
      <header className="hero">
        <div className="hero-inner">
          <div className="logo">📈 PatternPulse</div>
          <h1>Draw a chart pattern.<br />Find the stocks that match it.</h1>
          <p className="tagline">
            Traders think in shapes — head &amp; shoulders, double bottoms, breakouts.
            Sketch the shape you believe in and PatternPulse scans 48 stocks for the
            closest recent match, ranked by similarity. No account, no fees, no data
            vendor — everything runs in your browser.
          </p>
          <div className="badges">
            <span>⚡ 100% client-side</span>
            <span>🆓 Free — no market-data subscription</span>
            <span>🔒 Your data never leaves your browser</span>
          </div>
        </div>
      </header>

      <main className="layout">
        <section className="panel draw-panel">
          <h2>1 · Sketch your pattern</h2>
          <DrawCanvas series={query} onChange={onDraw} />
          <div className="preset-grid">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                className={activePreset === p.id ? "preset active" : "preset"}
                onClick={() => pickPreset(p)}
                title={p.blurb}
              >
                {p.name}
              </button>
            ))}
          </div>
          <button className="primary" onClick={() => runSearch(query)}>
            🔍 Find matching stocks
          </button>
          <button
            className="ghost"
            onClick={() => { setQuery(presetSeries(PRESETS[2])); setActivePreset("double-bottom"); setResults(null); setSearched(false); }}
          >
            Reset
          </button>

          <h2 className="sub">2 · Or paste your own prices</h2>
          <p className="hint">
            Paste closing prices (one per line or comma-separated) from any ticker you
            follow. PatternPulse adds it as a searchable series — nothing is uploaded.
          </p>
          <textarea
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder={"e.g.\n102.4\n103.1\n101.8\n…"}
            rows={4}
          />
          <button className="secondary" onClick={addCsv}>Add my prices</button>
          {csvMsg && <p className="msg">{csvMsg}</p>}
        </section>

        <section className="panel results-panel">
          <h2>3 · Closest matches</h2>
          {!searched && (
            <div className="empty">
              <p>👆 Draw a shape or pick a preset, then hit <b>Find matching stocks</b>.</p>
              <p className="hint">
                Similarity is computed by normalizing both shapes (mean 0, std 1) and
                comparing them with a sliding 40-day window over each stock&apos;s last
                120 days. The highlighted part of each chart is the best-matching window.
              </p>
            </div>
          )}
          {allResults && allResults.map((s, i) => (
            <article key={s.ticker + i} className="result">
              <div className="rank">#{i + 1}</div>
              <div className="result-main">
                <div className="result-head">
                  <span className="ticker">{s.ticker}</span>
                  <span className="name">{s.name}</span>
                  <span className="sector">{s.sector}</span>
                  {s.custom && <span className="custom-tag">your data</span>}
                </div>
                <StockChart prices={s.prices} matchStart={s.matchStart} />
                <div className="result-meta">
                  <span>Last: ${s.lastPrice.toFixed(2)}</span>
                  {!s.custom && <span>120d: {s.changePct > 0 ? "+" : ""}{s.changePct}%</span>}
                  <span>Best window starts at day {s.matchStart} of 120</span>
                </div>
              </div>
              <div className="score">
                <div className="score-num">{Math.round(s.score * 100)}%</div>
                <div className="score-label">match</div>
                <div className="score-bar"><div style={{ width: `${Math.round(s.score * 100)}%` }} /></div>
              </div>
            </article>
          ))}
          {searched && (
            <p className="disclaimer">
              ⚠️ Demo data: the 48 stocks are <b>simulated</b> (seeded, deterministic
              series generated in your browser) so the app works with zero market-data
              cost. This is a pattern-shape explorer, not investment advice — always do
              your own research before trading.
            </p>
          )}
        </section>
      </main>

      <section className="how">
        <h2>How it works</h2>
        <ol>
          <li><b>Sketch or pick.</b> Draw any shape on the canvas or choose one of 10 classic patterns.</li>
          <li><b>Normalize.</b> Your shape and every 40-day window of every stock are normalized (mean 0, std 1), so a $12 stock and a $400 stock can match the same shape.</li>
          <li><b>Slide &amp; score.</b> A sliding window compares your shape against 120 days of history per stock and keeps the best match.</li>
          <li><b>Rank.</b> The top 8 matches are shown with the matching window highlighted on each chart.</li>
        </ol>
      </section>

      <footer>
        <p>
          PatternPulse — built for the AWS Amplify “Amplify Your Ideas” hackathon ·
          Category: <b>#commercial-potential</b> · React + Vite, hosted on AWS Amplify free tier ·
          Sample data is simulated; not investment advice.
        </p>
      </footer>
    </div>
  );
}
