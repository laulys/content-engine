# Content Engine

**A full content strategy. From one brief. In one minute.**

Content Engine is an AI content-strategy generator: you describe a brand, and the engine returns four content pillars, a tone-of-voice guide and a ready-to-use 7-day content calendar — built on Claude, designed by a marketer.

Live in the lab of [Laura Lys](https://github.com/laulys).

## Problem / Solution / Output

- **Problem** — A usable content strategy normally takes hours of workshops and a strategist. Small brands skip it and post at random.
- **Solution** — A structured brief (brand, sector, audience, objective, tone, channels, language) feeding a carefully constrained prompt to Claude, which acts as the strategist.
- **Output** — Four content pillars, a tone-of-voice guide (3 adjectives + do/don't), and a Mon–Sun calendar with a specific idea, format and opening hook per day, distributed only across the channels you selected. Available in English, Spanish and Portuguese. Copyable as plain text.

## Architecture

```
┌────────────────────────┐
│  Browser (Vite build)  │   vanilla JS + plain CSS — no framework
│  index.html            │
│  src/main.js           │   state + orchestration
│  src/form.js           │   brief validation + completeness gauge
│  src/sequence.js       │   generation-phase readout
│  src/output.js         │   render + staggered reveal + copy-as-text
└──────────┬─────────────┘
           │  POST /api/generate  { brief }        ← no key here, ever
           ▼
┌────────────────────────┐
│  Vercel serverless     │
│  api/generate.js       │   validate → rate-limit → call Claude → parse
│  api/prompt.js         │   the versioned system prompt (the product)
└──────────┬─────────────┘
           │  ANTHROPIC_API_KEY (env var, server-side only)
           ▼
┌────────────────────────┐
│  Anthropic API         │   model: claude-sonnet-4-6
│  /v1/messages          │   responds with strict minified JSON
└────────────────────────┘
```

## Run locally

You need the [Vercel CLI](https://vercel.com/docs/cli) so the serverless function runs alongside the Vite dev server:

```bash
npm install
cp .env.example .env        # add your real ANTHROPIC_API_KEY
npx vercel dev              # serves the app + /api/generate on localhost:3000
```

`npm run dev` alone starts Vite but **not** the API — use it only for pure UI work.

## Deploy

```bash
npx vercel                  # link the project
npx vercel env add ANTHROPIC_API_KEY   # paste the key (Production)
npx vercel --prod
```

Vercel detects Vite, builds to `dist/`, and deploys `api/generate.js` as a serverless function automatically.

## Decisions

### 1. Why the API key lives server-side

Anything shipped to the browser is public: bundles can be read, network calls inspected. If the Anthropic key were used client-side, anyone could lift it and spend the credits. So the frontend only ever talks to `/api/generate`; the key is read from `process.env.ANTHROPIC_API_KEY` inside the serverless function and never appears in any file Vite bundles. The function also carries a light per-IP cooldown (15 s), so even the public endpoint can't be hammered cheaply.

### 2. Why the prompt requests strict minified JSON — and how failures are handled

The output is rendered as structured UI (pillar cards, a tone block, a calendar table), so the model's answer must be machine-readable, not prose. The prompt ([`api/prompt.js`](api/prompt.js)) pins down the exact shape with a literal example, forbids markdown fences and preambles, and fixes the counts (4 pillars, 7 days) so the renderer never guesses.

LLMs still occasionally drift, so parsing is defensive: the server strips accidental ``` fences, runs `JSON.parse` inside try/catch, and validates that `pillars`, `tone` and `calendar` actually exist before returning. Any failure — empty response, malformed JSON, wrong shape, upstream error — becomes a clean `{ error }` object with a friendly, retryable message; the raw model output is only ever logged server-side.

### 3. Why vanilla JS

The app is one form, one API call and one render. A framework would add a build-time dependency tree, hydration, and hundreds of kilobytes to solve problems this app doesn't have. Vanilla ES modules keep the repo readable end-to-end in one sitting — which matters, because this repo is meant to be read — and the entire client ships as a few KB of JS. Vite provides the dev server and production bundling; the code stays plain.

## Repo map

```
api/generate.js    the only server-side code — validation, rate limit, Claude call, parsing
api/prompt.js      the versioned prompt, documented constraint by constraint
src/main.js        bootstrap + generation cycle + batch counter
src/form.js        brief form, gauge, validation
src/sequence.js    "READING BRIEF… / MAPPING AUDIENCE…" instrument readout
src/output.js      strategy rendering, staggered reveal, plain-text export
src/styles.css     the entire "instrument panel" design system
```

---

CONTENT ENGINE · UNIT 001 · BUILT BY LAURA LYS
