# Windy City Dreams

Build tag: `rc34-tasks521-540` (batch 7 slice 2 tasks 521-540, deduped across GM/story/bug lists: bug521-526 corrupt-save fixes — combat/phoneChoices/mark/avoidCount/ranks/ward, legacy 89/90 Journal legacy-skip, stale 89/90 record corrected with Gabriel-approved GAP split kept wired; 293-scene dialogue graph 0 broken targets, Conversation Log L1-L8, wheel SCORE_SET permutation, home gates/scene 65/Hold On after reload, Act II 411 + Acts IX-X 500 verbatim guards, encoding/LOC guards, carried bug527-540 helpers incl. unwired sellGear/equipGear, T2 sim report-only; on top of rc33 tasks 501-520). Measured rc34: tsc clean; npm test clean-box 687 pass / 5 skip / 0 fail script tests + 55/55 TS (local 692/0/0 + 55/55); dist 8,239,534 bytes, .output 8,289,765 bytes, 0 GLB/audio; Anya BT 54 pass / 2 todo, Riley BT 37/37, dec19 locks 9/9; release-check --run exit 0 (check:auth exit 2 reported).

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
