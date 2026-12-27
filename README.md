# Windy City Dreams

Build tag: `rc35-tasks541-560` (batch 7 slice 3 tasks 541-560 economy/shops/inventory/equipment/stats + pre-541 blockers: scene chain 88->101,103 sequential through the store — 97 reachable before 98, 91->92 live, GAP 102/104 covered by collapsed 101/103 chains with no node; legacy gap saves stamp done + `*_legacy_skip` so unplayed 89/90/91/92/93/94/95-101/103/105/110/113-116 never replay or list as Journal Finished; approvals doc records 89/90 wired rc33 under Gabriel-approved GAP split ~L3752 (item 5) with wiring directed by batch7 509-511, no separate wiring approval claimed; corrupt-save `dreamPool`/`spent`/`bonus`/`drive` sanitize and combat `pde`/`pdemax`/`round` defaults; every DREAMAGE_SHOP buy exact/refusals, pure unwired sellGear/equipGear/unequipGear, money/energy floors, gifts 16 x $25-$150 +5 1/woman/5days, clerk shift +$48/one slot with SIGMA unreachable, waitHour/sleep bed-only/burnout no double-apply, T1 round-half-up with defeat/Guard round-down, spear/gloves Body + max HP 200, T2 sim report-only finite, bag/wallet separation, DE clamp + chocolate note, level/results non-negative, inventory save/load; on top of rc34 tasks 521-540). Measured rc35: tsc clean; npm test clean-box 713 pass / 5 skip / 0 fail script tests + 55/55 TS (derived: local 718/0/0 + 55/55 minus the 4 GLB-present and bug466 CI-absent skip tests); dist 8,241,914 bytes, .output 8,292,145 bytes, 0 GLB/audio; Anya BT 54 pass / 2 todo, Riley BT 37/37, dec19 locks 9/9; release-check --run exit 0 (check:auth exit 2 reported). Browser QA not run; live site not re-verified.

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
