# PatternPulse — Draw a chart pattern, find matching stocks

> **AWS Amplify "Amplify Your Ideas" hackathon entry · Category: `#commercial-potential`**
> Hackathon: https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas

Traders think in shapes — head & shoulders, double bottoms, breakouts. PatternPulse lets
you **sketch a price pattern on a canvas** (or pick one of 10 classic presets) and instantly
finds the stocks whose recent price history matches that shape, ranked by similarity.
Everything runs client-side in the browser: no account, no fees, no market-data vendor.

## What it does

1. **Sketch or pick** — draw any shape on the canvas, or choose one of 10 presets
   (Head & Shoulders, Inverse Head & Shoulders, Double Bottom, Double Top, Ascending
   Triangle, Breakout, V-Recovery, Rounded Bottom, Falling Wedge, Bull Flag).
2. **Normalize** — your shape and every 40-day window of every stock are normalized
   (mean 0, std 1), so a $12 stock and a $400 stock can match the same shape.
3. **Slide & score** — a sliding window compares your shape against 120 days of history
   per stock and keeps the best match (normalized RMSE → similarity %).
4. **Rank** — the top 8 matches are shown with the matching window highlighted on each chart.
5. **Bring your own data** — paste closing prices (CSV, one per line) and your series is
   searched too. Nothing is uploaded; it never leaves your browser.

The 48 built-in stocks are **simulated** (seeded, deterministic series generated in the
browser) so the app works with zero market-data cost. This is a pattern-shape explorer,
not investment advice.

## Run locally

```bash
npm install
npm run dev      # dev server, http://localhost:5173
npm run build    # production build -> dist/
npm run preview  # serve the production build locally
```

Requires Node.js 18+.

## Deploy on AWS Amplify (free tier)

1. Push this repo to GitHub (already done — see repo link above).
2. In the [AWS Amplify Console](https://console.aws.amazon.com/amplify/home), click
   **Create new app → Host web app → GitHub**, pick this repo and the `main` branch.
3. Amplify auto-detects `amplify.yml` in the repo root: `npm ci` → `npm run build` →
   publish `dist/`. No build settings to configure by hand.
4. Amplify gives you a public URL like `https://main.d1234567890.amplifyapp.com`.
   That URL is the live app for judging.

**Cost:** a static Vite site like this sits comfortably inside the Amplify free tier
(1,000 build minutes/month, 15 GB served/month, 5 GB stored). Expected running cost: **$0**.

## Built with the Amplify skill (AWS Agent Toolkit)

This project was built following the **Amplify skill in the AWS Agent Toolkit**
(see `docs/AMPLIFY_SKILL.md` for the full walkthrough):

- **Scaffolding:** the Amplify skill's guidance for a static React + Vite frontend —
  `npm create vite`, `amplify.yml` at the repo root, `dist/` as the publish directory.
- **Hosting:** Amplify Hosting (Git-based continuous deployment from `main`), free tier.
- **Why no backend:** the skill's "start simple" path — a fully client-side app needs no
  Amplify Data/Auth/Functions, which keeps the build and the bill at zero.
- **Verification:** `npm run build` + `npm run preview` pass locally; the Amplify build
  runs the same two commands (`npm ci`, `npm run build`) from `amplify.yml`.

## Project structure

```
amplify-patternpulse/
├── amplify.yml                 # Amplify build spec (npm ci -> npm run build -> dist/)
├── src/
│   ├── App.jsx                 # UI: draw panel, presets, results, CSV import
│   ├── App.css                 # Styling
│   ├── components/
│   │   ├── DrawCanvas.jsx      # Freehand pattern canvas (pointer events, 40-point sampling)
│   │   └── StockChart.jsx      # Sparkline with best-match window highlighted
│   └── lib/
│       └── patterns.js         # Presets, seeded sample data, normalize/similarity/sliding-window
├── docs/
│   └── AMPLIFY_SKILL.md        # How the Amplify skill was used
├── ARTICLE.md                  # 500+ word Builder Center article draft
├── DEMO_SCRIPT.md              # Under-3-minute demo video script + shot list
└── SUBMISSION_CHECKLIST.md     # What the submitter still has to do by hand
```

## Tech

- React 19 + Vite 8, plain CSS, zero runtime dependencies beyond React.
- Similarity: z-score normalization + normalized RMSE over a sliding 40-day window.
- No backend, no database, no API keys, no secrets of any kind in this repo.

## Disclaimer

Sample data is simulated. PatternPulse is a shape-matching explorer, not investment
advice. Always do your own research before trading.
