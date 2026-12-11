# PatternPulse: Draw a Chart Pattern, Find the Stocks That Match It

## Overview

PatternPulse is a web app that flips stock screening on its head. Instead of typing a
ticker and staring at a chart, you **draw the chart shape you believe in** — a double
bottom, a breakout, a head and shoulders — and the app finds the stocks whose recent
price history looks like that shape, ranked by similarity.

Open the app and you get a blank canvas. Sketch with your mouse or finger, or pick one
of ten classic presets. Hit "Find matching stocks" and within a second you see the top
eight matches, each with a sparkline chart and the best-matching window highlighted, plus
a similarity score. You can also paste your own closing prices (CSV, one per line) and
have your own series searched alongside the built-in set — nothing is uploaded, it never
leaves your browser.

Under the hood the math is deliberately simple and transparent. Your sketch is sampled
into 40 points, and every 40-day window of every stock's 120-day history is compared
against it. Both sides are normalized first (mean zero, standard deviation one), so a
$12 stock and a $400 stock can match the same shape — price level is irrelevant, only
the shape matters. The comparison is normalized root-mean-square error, converted into
a similarity percentage, and a sliding window keeps the best match per stock. The whole
thing runs client-side in React + Vite; there is no backend at all.

The 48 built-in stocks are simulated — seeded, deterministic series generated in the
browser — which is an honest trade-off I want to be upfront about: real market data
feeds cost real money, and this hackathon entry is designed to run at $0. The matching
engine itself is data-agnostic, and the paste-your-own-prices feature is the bridge to
real data without any vendor lock-in.

## Why it matters

Traders genuinely think in shapes. Ask any chart reader what they're looking for and
they won't recite a formula — they'll sketch a "W" in the air, or a flat base that
suddenly breaks upward. But the tools they get are the opposite of that intuition:
endless dropdowns of indicators, screener forms with twenty numeric filters, and
alerts that require you to already know the ticker. The idea is trapped in your head
and the tool has no way to receive it.

PatternPulse closes that gap by making the sketch itself the query. That matters for
two groups in particular. First, retail traders and students learning technical
analysis, who know what a double bottom *looks like* long before they can describe it
in numbers. Second, anyone who spots a pattern on one chart and wonders "where else is
this happening right now?" — a question today's screeners simply cannot answer, because
they filter on numbers, not shapes.

This is why I entered it under **#commercial-potential**. A shape-based screener is a
real product idea: a freemium screener where the free tier searches a built-in universe
and the paid tier adds live market data, watchlists, and alerts when a new stock starts
matching your saved shape. The core interaction — draw, match, rank — is the kind of
thing people show their friends, which is exactly how a niche tool grows.

## The "aha" moment

The aha moment came when I stopped trying to be clever about the matching algorithm.
My first instinct was dynamic time warping — the textbook algorithm for comparing
time series of different speeds. I spent an afternoon on it before realizing it was
solving a problem I didn't have: my query and my windows are both exactly 40 points
long, so plain normalized RMSE after z-score normalization does the job, runs in
milliseconds, and — critically — is explainable. When a user asks "why did this stock
score 82%?", the honest answer is "because after removing price level and volatility,
its shape is 82% the same as yours." That explainability is a feature, not a
compromise. Simpler won, and the app got faster and easier to trust at the same time.

The second aha was smaller but just as important: normalizing per *window*, not per
*stock*. Normalizing the whole 120-day series would let a stock's long-term trend leak
into every window's score. Normalizing each 40-day window independently means every
window is judged purely on its own shape — which is what the user actually drew.

## A tip that helped

The single most useful resource was the **AWS Amplify documentation on static web
hosting with a custom `amplify.yml`** — specifically, the pattern of `npm ci` in
`preBuild`, `npm run build` in `build`, and `dist/` as the artifact directory. I had
assumed Amplify needed a backend or a framework adapter to be worth using; the docs
showed that a plain Vite static site deploys in minutes with a four-line build spec,
continuous deployment from GitHub, and a free-tier allowance that covers this app many
times over. If you're building a hackathon entry, read the Amplify hosting docs *before*
you design your architecture — knowing the free tier covers static hosting so
generously is what let me commit to a zero-backend design with confidence instead of
over-engineering a server I didn't need. The Amplify skill in the AWS Agent Toolkit
encodes the same guidance; following it meant the repo's build spec matched what the
console expected with zero manual configuration. (Full walkthrough: `docs/AMPLIFY_SKILL.md`.)

## What I learned — and what I'd do differently

I learned that the hardest part of a "simple" app is deciding what *not* to build.
PatternPulse could have had user accounts, saved patterns, live data, alerts, and a
database — and every one of those would have made the demo worse by making the core
interaction harder to reach. Cutting them was the best engineering decision in the
project. I also learned how much a deterministic seeded dataset helps development: every
run produces the same 48 stocks, so a bug in the matcher shows up as a changed ranking
instead of a shrug.

What I'd do differently: I would add a small "why this matched" overlay — showing the
user's sketch superimposed on the matched window — because that one visual would make
the similarity score feel true instead of abstract. And for a real launch, the obvious
next step is a live-data adapter (for example a free-tier market API) so the built-in
universe stops being simulated.

## What it costs to run

**$0.** PatternPulse is a static Vite site hosted on the AWS Amplify free tier: 1,000
build minutes, 15 GB served, and 5 GB stored per month, all included. There is no
backend, no database, no paid market-data feed, and no API key anywhere in the repo.
The only cost is the builder's time — and the only thing standing between this demo
and a real product is a market-data subscription, which is a business decision, not a
technical one.

---

*PatternPulse was built for the AWS Amplify "Amplify Your Ideas" hackathon. Category:
#commercial-potential. Live app, repo, and demo video are linked from the project page.
Sample data is simulated; PatternPulse is not investment advice.*
