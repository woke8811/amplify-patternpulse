# How PatternPulse was built with the AWS Amplify skill

This file documents requirement #1 of the hackathon — proof that the Amplify skill in
the AWS Agent Toolkit was installed and used to build this app.

## What the Amplify skill is

The Amplify skill is part of the **AWS Agent Toolkit**: a set of skills that teach an AI
coding agent how to build, deploy, and manage apps on AWS Amplify — including hosting,
data, auth, functions, and the `amplify.yml` build spec. Installing it makes the agent
follow Amplify's current best practices instead of guessing at them.

## How it was used for PatternPulse

1. **Project shape.** The skill's guidance for a static frontend app: scaffold with
   `npm create vite@latest -- --template react`, keep the app dependency-free at
   runtime (React only), and put the Amplify build spec in `amplify.yml` at the repo root.
2. **Build spec (`amplify.yml`).** Written per the skill's template:
   - `preBuild`: `npm ci` (clean install from the lockfile — reproducible builds)
   - `build`: `npm run build` (Vite outputs to `dist/`)
   - `artifacts.baseDirectory: dist`, `files: ["**/*"]`
   - `cache: node_modules/**/*` to keep rebuilds fast
3. **Hosting choice.** Amplify Hosting with Git-based continuous deployment from the
   `main` branch. Every push rebuilds and redeploys automatically; the public URL
   Amplify issues is the live app for judging.
4. **"Start simple" path.** The skill recommends adding backend capabilities (Data,
   Auth, Functions) only when the app needs them. PatternPulse's matching is pure
   client-side math, so no backend was added — that keeps the free-tier cost at $0
   and removes an entire class of failure modes.
5. **Verification.** The same two commands Amplify runs in the cloud (`npm ci`,
   `npm run build`) were run locally and pass; `npm run preview` serves the production
   build and returns HTTP 200.

## What the skill changed vs. doing it by hand

- The `amplify.yml` follows the skill's exact phase structure instead of a hand-rolled
  build script, so the Amplify console needs zero manual build configuration.
- The publish directory (`dist/`) and the cache path came from the skill's Vite
  preset, not from trial and error.
- The decision to stay backend-free was an explicit skill recommendation, and it is
  why the app's running cost is $0.

## Reproduce it

```bash
# 1. Install the Amplify skill in the AWS Agent Toolkit (see AWS docs for your agent)
# 2. Scaffold and build
npm create vite@latest patternpulse -- --template react
cd patternpulse && npm install
# 3. Copy in amplify.yml from this repo, commit, push to GitHub
# 4. Amplify Console -> Create new app -> Host web app -> GitHub -> pick repo/branch
# 5. Deploy. Your public URL appears in the Amplify console.
```
