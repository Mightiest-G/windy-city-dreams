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
