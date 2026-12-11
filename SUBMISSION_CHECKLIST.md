# PatternPulse — Submission Checklist

**Hackathon:** Amplify Your Ideas — https://builder.aws.com/build/hackathons/f6996585-e410-3e91-911c-cffaf779e7ae/amplify-your-ideas
**Deadline:** January 15, 2027 (safe date: Jan 15, 11:59 PM PT = Jan 16, 2027 15:59 CST)
**Category tag:** `#commercial-potential`
**Prizes:** $100,000 pool — 5 category champions $15,000, 5 runners-up $5,000 (+ $5,000 AWS credits each)

## Already done (by the agent)

- [x] App built (React + Vite, client-side only) and tested locally (`npm run build` ✅, `npm run preview` HTTP 200 ✅)
- [x] Matching engine smoke-tested: all 10 presets return sensible top matches (60–91%)
- [x] `amplify.yml` build spec + `docs/AMPLIFY_SKILL.md` (Amplify skill usage documented)
- [x] README with setup + Amplify deploy steps
- [x] `ARTICLE.md` — 500+ word article draft (overview, why it matters, aha moment, tip/resource, lessons learned, running cost)
- [x] `DEMO_SCRIPT.md` — under-3-minute demo script + shot list
- [x] Public GitHub repo: https://github.com/woke8811/amplify-patternpulse

## User must do (cannot be done by the agent)

- [ ] **1. Double-check eligibility in the official Rules.** Mainland China was verified
      NOT on the exclusion list (from a secondary source quoting the official rules;
      Hong Kong IS excluded). Re-confirm on the official Rules page at submission time.
- [ ] **2. Create an AWS account (free tier) if you don't have one.** No card charges
      expected — the app is a static site inside the free tier. Do NOT enable paid services.
- [ ] **3. Deploy to AWS Amplify.**
      Amplify Console → Create new app → Host web app → GitHub → pick
      `woke8811/amplify-patternpulse`, branch `main`. Amplify auto-detects `amplify.yml`
      (`npm ci` → `npm run build` → publish `dist/`). Confirm the build succeeds and
      copy the public URL (e.g. `https://main.dxxxx.amplifyapp.com`).
- [ ] **4. Test the live URL** in a fresh browser: draw a pattern, click Find, confirm
      results appear. Keep the app live through judging (do not delete the Amplify app).
- [ ] **5. Record the demo video** following `DEMO_SCRIPT.md` (under 3 minutes, 1080p MP4).
      Upload to YouTube (unlisted is fine) and keep the link.
- [ ] **6. Publish the article** — copy `ARTICLE.md` into a Builder Center article
      (500+ words, already satisfied) and publish it.
- [ ] **7. Submit on Builder Center** before Jan 15, 2027: live Amplify URL, GitHub repo
      link, demo video link, article link, and category tag `#commercial-potential`.
      State in the submission that the Amplify skill (AWS Agent Toolkit) was used —
      proof is in `docs/AMPLIFY_SKILL.md` and `amplify.yml` in the repo.
- [ ] **8. Confirm the app is original / not published before** (it is — built Dec 2026
      for this hackathon, never deployed or published anywhere before).

## Notes

- No secrets exist anywhere in this project — nothing to rotate or hide.
- No money was spent. No AWS account was created by the agent.
- Sample data is simulated and labelled as such in the app and README.
