# Windy City Dreams

Build tag: `rc36-tasks561-580` (batch 7 slice 4 tasks 561-580 save/load migration/multi-slot/fuzz/SSR smoke: migration matrix porch1/act1/act2/rc20-rc31 era shapes (no save fixture files exist in repo) through normalizeSave with flags kept and affinity migrated once; pre-gate turn-away kept globally for Anya/Riley/Amber/Sarah/Lily/Jess/Olivia with no grandfathering; migrateRunHp clamps corrupt hpBasis HP to sheet max (<=200 fresh) and migrateWillpower loses no spent points; normalizeTally partial init with no double-count on reload; slots 1/2/3/auto isolation (overwrite slot 2 byte-identical others), delete + Continue newest remaining, damaged slot never Continue target; fuzz of all 35 top-level Save fields x null/string/number/array/wrong-object through normalizeSave + bagQty/buyGear/waitHour, truncated/empty/non-object slot payloads damaged-or-empty; extra keys survive; late-game save <256KB round-trip incl giftLastDay; quota writeSlot failure leaves existing slot byte-identical; server smoke node server/index.mjs GET / 200 title/no-GLB, /bronzeville variants 404 non-loopback / 200 loopback, favicon/manifest/robots 200, unknown route 404, no unhandledRejection (skips pre-build when .output absent); v1 affinity migrates to -500..+500 once, v2 not again; Conversation Log absent from written slot; on top of rc35 tasks 541-560). Measured rc36: tsc clean; npm test clean-box 728 pass / 6 skip / 0 fail script tests + 55/55 TS (derived: local 734/0/0 + 55/55 minus the 4 GLB-present, bug466 CI-absent, and server .output-absent skip tests); dist 8,242,109 bytes, .output 8,292,340 bytes, 0 GLB/audio; Anya BT 54 pass / 2 todo, Riley BT 37/37, dec19 locks 9/9; release-check --run exit 0 (check:auth exit 2 reported). Browser QA not run; live site not re-verified.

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
