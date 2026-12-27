# Performance baseline (task 99)

Measured 2026-12-26 on this VM (x86_64, Node v24.22.1), build tag
`rc12-tasks81-100`. Local measurements only — no browser binary is installed
(Playwright package present, Chromium not downloaded), so in-city FPS with live
R2 models was **not** measured; do not read these numbers as FPS.

## Build

- `npm run build`: 11.6 s wall (vite build itself 1.91 s; rest is startup +
  `db:migrate`, which skips without `DATABASE_URL`).
- `.output/` total 6.7 MB; `.output/public` 9 files.
- JS bundles: `routes-*.js` 866 KB, `asset-url-*.js` 736 KB,
  `index-*.js` 436 KB, `bronzeville-stage-view-*.js` 71 KB,
  `bronzeville-*.js` 2.7 KB (≈2.1 MB JS total, uncompressed); CSS 37 KB.
- 0 `.glb` in `.output/` (asserted by `npm run smoke`).

## Load (local server, `node server/index.mjs`)

- `GET /` (2,444 B HTML): first hit 1.88 s (cold SSR), then 0.009–0.095 s.
- R2 `HEAD /models/alex.glb`: 1.41 s from this VM.
- Online publish smoke (`WCD_SMOKE_ONLINE=1`): all 109 BGM/SFX R2 URLs HEAD 200,
  plus model/art/manifest samples 200; full run ≈31 s (concurrency 8).

## Not measured / next

- City FPS + model-streaming load time need a real browser (install Playwright
  Chromium: `npx playwright install chromium`) or a device; then extend
  `scripts/headless-smoke.mjs` with an rAF FPS sample after New game.
- Bundle weight is dominated by `routes` + `asset-url` chunks; code-splitting
  those is the obvious first lever if load time becomes a problem.

## GM 111–113 attempt (2026-12-26, rc13-tasks101-120)

- Build: 20.5 s wall, `.output` 7.2 MB, 0 GLBs. Tests 350 + 55 pass.
- 111 headless Chromium: Playwright Chromium download is proxy-blocked on
  this VM (`npx playwright install chromium` download failure). System
  Chromium at `/opt/meta-chromium/chrome` refuses launch:
  "Hatch WebGL domain policy is required for browser startup" (exit 13).
  `scripts/headless-smoke.mjs` now auto-detects `WCD_CHROMIUM_PATH` /
  `/opt/meta-chromium/chrome`, catches launch failure, and falls back to
  fetch checks (Title HTML + favicon/manifest 200) with dialogue/log steps
  explicitly UNVERIFIED — never silently passed.
- 112 city load/FPS with live R2 models: NOT measured (no launchable
  browser). Numbers above are build/server only, not FPS.
- 113 rendered touch targets at 390×844 / 844×390: NOT measured (same
  blocker). CSS min sizes are asserted in tests, rendered px are not.
- Unblock: run on a machine where `npx playwright install chromium`
  succeeds, then `node scripts/headless-smoke.mjs`.

## GM review re-attempt (2026-12-26, rc13-tasks101-120)

- Rebuilt first (`npm run build` 11.8 s wall, exit 0); tests 350 + 55 pass.
- `which google-chrome chromium` found neither (exit 1);
  `/usr/bin/google-chrome` does not exist on this VM.
- Ran exactly `WCD_CHROMIUM_PATH=/usr/bin/google-chrome node
  scripts/headless-smoke.mjs`: the named path is absent, so the script fell
  through to `/opt/meta-chromium/chrome`, whose launch failed
  ("browserType.launch: Target page, context or browser has been closed").
  Fetch fallback then passed (server up, Title HTML served,
  `/favicon.svg` + `/manifest.webmanifest` HTTP 200; smoke exit 0).
- FPS, city load time with live R2 models, and rendered touch targets were
  **NOT measured** (no launchable browser); dialogue/log steps remain
  UNVERIFIED. The fetch checks above are not FPS/load/touch numbers.

## rc17-tasks181-200 (2026-12-26)
- Build 10.0 s wall, `.output` 7.5 MB, 0 GLBs. `VERCEL=1` build same 7.5 MB.
- Tests 402 + 55 pass locally; clean-room `npm ci` (workspace temp): tsc clean,
  build 7.5 MB/0 GLBs, tests 398 pass / 4 skipped + 55/55.
- Online smoke pass (109 BGM/SFX + samples). Headless Chromium still blocked
  on this VM (launch closed; no system chrome) — FPS/load/screenshots/touch
  targets/F1-F5 overlays UNVERIFIED; smoke script now covers panel walk,
  screenshots, network/memory when a browser exists.

## rc27-tasks381-400 Node baseline (GM386, 2026-12-26)

Node-side timings only (`node scripts/perf-baseline.mjs`, this VM,
Node v24.22.1) — **not FPS** and not browser/city load with live R2
models; do not read these numbers as FPS.

- Content load (import `content.ts` + `logic.ts` + `scenes.ts` +
  reachability report): 469.58 ms; 2,443 dialogue nodes, 263 wired
  GROK scenes.
- Story graph walk: `reachabilityRows` (293 scenes) 0.6159 ms/call
  (20 reps, 12.32 ms total); `activeStoryScene` 0.0594 ms/call
  (1,000 reps); `interacts` across all 15 scenes (495 interacts)
  0.2828 ms/call (100 reps).
- Save serialize: `JSON.stringify(freshSave())` 0.0042 ms/call,
  1,022 bytes fresh; late-game save budget is tested at GM387
  (< 256 KB serialized, slot round-trip).
- Still not measured: FPS, city load/streaming with live R2 models,
  rendered touch targets (no launchable browser on this VM).

## rc32-tasks481-500 Node baseline (GM493, 2026-12-26)

Node-side timings only (`node scripts/perf-baseline.mjs`, this VM) —
**not FPS** and not browser/city load with live R2 models; do not read
these numbers as FPS.

- Content load (import `content.ts` + `logic.ts` + `scenes.ts` +
  reachability report): 403.94 ms; 2,443 dialogue nodes, 263 wired
  GROK scenes.
- Story graph walk: `reachabilityRows` (293 scenes) 0.9133 ms/call
  (20 reps, 18.27 ms total); `activeStoryScene` 0.0907 ms/call
  (1,000 reps); `interacts` across all 15 scenes (496 interacts)
  0.2335 ms/call (100 reps).
- Save serialize: `JSON.stringify(freshSave())` 0.0063 ms/call,
  1,022 bytes fresh; late-game save budget is tested at GM486
  (< 256 KB serialized, slot round-trip).
- Still not measured: FPS, city load/streaming with live R2 models,
  rendered touch targets (no launchable browser on this VM).
