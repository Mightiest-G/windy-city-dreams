# Windy City Dreams

Build tag: `rc37-tasks581-600` (batch 7 slice 5 tasks 581-600 full-run/endings/gold-master: deterministic run from newGame() through Acts I-II (documented unwired 24/35/37 skipped), Acts III-VIII played path incl scenes 89/90 wired at approved GAP split, Acts IX-X to an ending; TRUE all >= +320 canon finale 288-293, Good >= +290, Neutral between bands, Bad <= -150, thresholds unchanged; Hold On toll once + journal wipe (valid end, not loss) and Let Go branches; SIGMA/LONER/LOSER reachability reported (SIGMA unreachable in-build, K51 job economy not ported; pending rules unchanged); 25 epilogues/gallery order; unused src/game files list-only (shops.ts pure/unwired, nothing deleted); bundle/R2/audio catalog 6 BGM + 103 SFX; act3-8 manifest Wired parity with GROK_SCENES; pending Gabriel decisions untouched/undecided; PARKS_SAMPLE_ON=false, WCD-2780 held unplaced url/sha null, no R2 upload (Alex shoulder pending); bug581-600 pure-function tests (dungeon/city/city-map/neighborhoods/minimap/camera/endings/affinity/scenes/content/input/story-packs/settings/sleep) plus release-check failing-suite report with exact counts + failing names; small fixes: onDreamWin cleared idempotent, disarmedStats never negative, minimap out-of-bounds tiles are walls; on top of rc36 tasks 561-580). Measured rc37: tsc clean; npm test clean-box 755 pass / 6 skip / 0 fail script tests + 55/55 TS (derived: local 761/0/0 + 55/55 minus the 4 GLB-present, bug466 CI-absent, and server .output-absent skip tests); dist 8,242,393 bytes, .output 8,292,624 bytes, 0 GLB/audio; Anya BT 54 pass / 2 todo, Riley BT 37/37, dec19 locks 9/9; release-check --run exit 0 (check:auth exit 2 reported); online publish-smoke 109 audio HEAD 200. Browser QA not run; live site not re-verified.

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
