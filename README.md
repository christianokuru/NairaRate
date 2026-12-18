# NairaRate

NGN ⇄ any currency using **official CBN rates** and **parallel (black) market rates**.

```
packages/shared   types, zod schemas, conversion math (used by app + worker)
worker/           Cloudflare Worker (Hono): hourly cron → KV → GET /rates
app/              Expo app (coming next)
```

## Requirements
Node ≥ 22, a Cloudflare account, a free [Mansa API](https://mansaapi.com/docs#get-api-key) key.

```bash
npm install
npm test          # shared + worker unit tests
npm run typecheck
```

## Worker

### Data flow (every hour at :05)
1. Fetch in parallel (8s timeout, 2 retries with backoff):
   - CBN official via Frankfurter (13 currencies, **EUR base**, converted to NGN per unit)
   - Mansa parallel USD/NGN buy/sell (rejected if `confidence ≠ ok` or the book is crossed)
   - fawazahmed0 mid-market USD cross rates (jsDelivr → Cloudflare Pages fallback, fiat only)
2. zod validation → merge (`services/ratesBuilder.ts`, a pure function).
3. Black market rates for other currencies are estimates: `ngnPerX = parallelNgnPerUsd ÷ X per USD` → `estimate: true`.
4. Currencies CBN doesn't publish → `official: null`.
5. **Sanity gate:** a move of more than 15% is quarantined and the old value is kept (`stale: true`, warning logged). If **3 consecutive runs** confirm the move (within 5% of each other), it's accepted, so a real devaluation can't freeze the app.
6. A failed source keeps its last good values; its status gets `stale: true`.
7. One JSON blob is written to KV `rates:v1` (ETag in KV metadata).

### API
| Route | Notes |
|---|---|
| `GET /rates` | KV blob · `Cache-Control: public, max-age=300` · `ETag`, returns 304 on `If-None-Match` |
| `GET /health` | `ok` / `degraded` (a source failed or data is older than 90 min) / `down` (503, no data or older than 3h) |

Security: 60 req/min per IP (Workers Rate Limiting binding), CORS allowlist (GET/HEAD only), strict security headers, a 1 MB cap on upstream responses, and JSON logs with error codes only (no secrets or upstream bodies).

### Deploy
```bash
cd worker
npx wrangler login
npx wrangler kv namespace create RATES_KV     # paste the id into wrangler.jsonc
npx wrangler secret put MANSA_API_KEY         # never commit it, never ship it in the app
npx wrangler deploy
```
Then edit `ALLOWED_ORIGINS` in `wrangler.jsonc` (comma-separated web origins; native apps send no Origin).

First data: wait for the cron, or trigger it locally:
```bash
cp .dev.vars.example .dev.vars   # add your key
npm run dev                      # then: curl "http://localhost:8787/cdn-cgi/handler/scheduled"
```

Live check against the real APIs: `MANSA_API_KEY=... npm run test:live`.

**Free-tier budget:** Mansa 24 of 100 calls/day · KV ≤ 48 writes/day (limit 1,000) · reads are cut down by the 5-min client cache, ETag 304s and KV `cacheTtl`.
**Scaling:** put the Worker on a custom domain and add a Cache Rule for `/rates` to serve it from the CDN.

## App (Expo SDK 58)

### Design tokens (`app/src/theme`)
| Layer | File | Purpose |
|---|---|---|
| Primitives | `tokens/primitives.ts` | Raw palette (neutral, naira green, amber, blue, red). UI never reads it directly. |
| Semantic | `tokens/semantic.ts` | Role-based colors for light and dark (`surface`, `textMuted`, `warningBg`…). |
| Scale | `tokens/scale.ts` | 4-pt spacing, radii, type scale, motion, 48dp touch target. |
| Theme | `theme.ts` | Text styles (`amount` uses tabular numbers) and elevation. |

- `ThemeProvider` follows the system scheme, with an override (`system | light | dark`) saved in MMKV.
- `makeStyles((t) => ({...}))` gives theme-aware, memoized styles.
- WCAG AA contrast for every text pair is enforced by a test: `npm test -w @nairarate/app`.
- When design.md arrives, only `primitives.ts` and `semantic.ts` change.

### Structure
```
src/app/          routes only: index (converter), picker (modal), _layout
src/components/   presentational: AmountField, ResultCard, SwapButton, SegmentedControl, Badge…
src/hooks/        useRates, useConverter, useFavourites, useCurrencyList, useNow
src/services/     ratesApi (fetch + zod + ETag), ratesStore (offline-first), preferences, MMKV storage
src/utils/        pure + unit-tested: conversion view model, formatting, input sanitizing, search
```
- **Offline first:** the last good rates are read from MMKV on the first render. The app revalidates in the background on launch, when it returns to the foreground, and on pull-to-refresh. Requests send `If-None-Match`, so unchanged data costs a 304 with no body.
- **Black market side:** converting FX → NGN uses the dealer **buy** rate; NGN → FX uses the dealer **sell** rate. Both are shown.
- No CBN rate → the app says so plainly and links to the black market rate (nothing is faked).

### Run locally
```bash
cp app/.env.example app/.env      # set EXPO_PUBLIC_API_URL (public, never a secret)
cd app && npx expo start          # press a = Android (needs a dev build: MMKV is a native module)
```

### Android build (EAS)
```bash
npm i -g eas-cli && eas login
cd app && eas init                # links the project, writes the projectId
# set EXPO_PUBLIC_API_URL in eas.json (preview/production) to your Worker URL
eas build -p android --profile development   # dev client APK
eas build -p android --profile preview       # installable APK for testers
eas build -p android --profile production    # AAB for Play Store
eas submit -p android --profile production
```

## Phase 2 (planned)
Android home-screen widget (`react-native-android-widget`, reads the MMKV snapshot) · rate alerts (D1 + Expo Push from the Worker cron) · AdMob (`react-native-google-mobile-ads`) · premium tier (RevenueCat).
