# Windy City Dreams

Build tag: `rc31-tasks461-480` (Bug Triage 461-480 + GM batch 7 verification: portrait HUD dedupe, map gamepad scope, /bronzeville server 404, act1-v42b conflict recorded, Dreamage buyGear, CI workflow, corrupt-save recovery, gifts/endings/bonds/affinity/dialogue/sleep/log/save-slot sweeps; on top of rc30 tasks 441-460).

Game code (`src/`, `package.json`). Assets (models/audio/art) live on Cloudflare R2
bucket `windy-city-dreams-assets` and load at runtime — not in this repo. See `docs/`
for the scaling spec and asset manifest.

## Build & run

```sh
npm ci            # or npm install
npm run build     # vite build + db:migrate -> .output/
npm start         # node server/index.mjs (PORT/HOST env; default 8081/127.0.0.1)
npm run dev       # vite dev on :8080
```

## Test & smoke

```sh
npm test              # all scripts/**/*.test.mjs + app-data/auth suites (skipped counted separately)
npm run test:game     # diner-mall, story-pack, Conversation Log, audio, tasks81-100 suites
npm run smoke         # publish smoke (offline); WCD_SMOKE_ONLINE=1 adds R2 HEAD checks incl. all 6 BGM + 103 SFX
npm run smoke:headless # headless browser smoke (Playwright if its Chromium is installed, else fetch fallback)
npm run typecheck
node scripts/release-check.mjs          # print release steps
node scripts/release-check.mjs --run    # full gate: exact script/TS/pack counts, build warnings, bundle budget
node scripts/perf-baseline.mjs          # Node-side timings (not FPS)
node scripts/reachability-report.mjs    # scene 1-293 wired/GAP/unwired report
```

## Assets / R2

Runtime assets load from the public R2 base baked into the bundle
(`https://pub-a669fd60237044f5adcf7d75c30f8eb2.r2.dev`): `/models/…`, `/art/…`,
`/audio/bgm/…` (6 tracks), `/audio/sfx/…` (103 SFX). No GLBs are tracked in git or
shipped in `.output/` — `npm run smoke` asserts both.
