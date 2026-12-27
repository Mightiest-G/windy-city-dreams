# Windy City Dreams

Build tag: `rc33-tasks501-520` (batch 7 slice 1 tasks 501-520: CI test skips only when the workflow file is absent, rc30/rc31/rc32 doc counts corrected to clean-box measurements, /bronzeville server 404 case-insensitive, normalizeSave drops corrupt bag rows and coerces non-finite scalars, scenes 89/90 wired verbatim at the approved split ~L3752 with play order 88->89->90->91, played-state checks for 89/90, Olivia 205 turn-away, fogged minimap pointer, slot Continue/load and Journal/HUD; on top of rc32 tasks 481-500). Measured rc33: tsc clean; npm test clean-box 656 pass / 5 skip / 0 fail script tests + 55/55 TS (local 661/0/0 + 55/55); dist 8,237,470 bytes, .output 8,287,701 bytes, 0 GLB/audio; Anya BT 54 pass / 2 todo, Riley BT 37/37, dec19 locks 9/9; release-check --run exit 0 (check:auth exit 2 reported).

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
