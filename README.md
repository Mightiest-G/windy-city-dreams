# Windy City Dreams

Build tag: `rc42-story521-540` (Story Batch 6 slice 2 tasks 521-540: dialogue/speaker/punctuation/quote/encoding fidelity Acts I-X, audit in docs/story-batch6-slice2-audit.md, suite scripts/story-batch6-slice2.test.mjs. Act II 411/411 and Acts IX-X 500/500 lines exact at cited prose lines, Acts III-VIII 1296 exact; 0 word/speaker/quote/punctuation diffs, nothing to restore; 2 trailing-space lines faithful to source; Act I 115 nodes, 49/1414 sentences match neither pack nor stub (report only, migration held, 24/35/37 unwired); narration Alex I-VIII / Narration IX-X; encoding clean; choice labels 458 classified, phone invite stubs 19+20 held; wheel 22 LOC scenes x7 + PRE81 105 in stub doc, scene 52 dedupePost holds; 24 epilogues hash-pinned, TRUE finale 288-293; LOC 647 (410 exact vs tracked packs, no raw key/token rendered); unnumbered passages unwired; srcLine order clean with documented shares only. Holds: gifts $25-150 variety 1/woman/5days +5; TRUE>=+320 Good>=+290 Bad<=-150; PARKS_SAMPLE_ON=false; WCD-2780 held; zero invented canon prose. Measured rc42: tsc clean; new suite 16/16 local; npm test 807 pass / 1 skip / 0 fail + 55/55 TS (clean-box derived 794/14/0 + 55/55); dist 8,251,692 bytes, .output 8,301,923 bytes, 0 GLB/audio; Anya BT 54 pass / 2 todo, Riley BT 37/37, dec19 locks 9/9; release-check --run exit 0. Browser QA not run. Previous rc41-transport: Transport tiers 2026-12-27: bus cheapest $3+$1/20 units, L train mid $6+$1/10, Uber/taxi most $30+$5/5, all distance-scaled, quote=charge, 1 slot/trip; Uber event-arrival +1 affinity only Olivia/Amber/Sarah, only destination woman, once/day. Previous rc40-approvals8-12: Playtest 2026-12-27 fixes: travel 1 slot/trip + placeholder text removed, locked districts unenterable, taxi quote=charge, no Next phase in dungeon, portrait Sleep, dungeon entity stacking, stairs moves reset, trace clamp, legacy bag stone fold, phone-choice softlock, shop duplicate gear, dialogue scroll/live, Enter hijack, Btn aria-label, mute contrast, landscape wheel guard. Previous rc38: Story Batch 6 slice 1 tasks 502-520, 501 already done: Lily 214 turn-away shows approved LOC_S214_LILY_TURNAWAY_02 in banner+log (_01/_03 hidden); invented "<Name> turned Alex away. (Scene N)" removed for Act VIII 192/193/195/197/201/208 (flags/skips only, Olivia 205 LOC_S205_* kept); rc24 collapsed-chain trade-off + journal turn-away system-note audit + Lily 26 record in docs/story-review-queue.md; home gates 83/93/134/166 played through openTalk (366), named legacy fixtures (370), direct Acts III-VIII prose guard vs docs/story/WCD_Story_Prose.txt (374, skips when the untracked prose file is absent); loft/cafe and Beverly/Edgewater exits return to the entered door (enteredDoor persisted); Lily 26 "You're a cute mess, though." restored both places, cute-mess lock test removed; Hold On resume objective/pointer label names the Hold On passage (255 stays skipped); owed 470/471 combat tests + 515 coverage record; gift-met timing recorded (first owned scene per woman, no gift before meeting); turn-away banner sweep. Holds: gifts $25-150 variety 1/woman/5days +5; TRUE>=+320 Good>=+290 Bad<=-150; PARKS_SAMPLE_ON=false; WCD-2780 held unplaced; pending Gabriel decisions untouched; no R2 upload; scenes 89/90 stay wired; zero invented canon prose. Measured rc38: tsc clean; new suite 12/12; npm test local 773 pass / 0 skip / 0 fail script tests + 55/55 TS (clean-box derived 766 pass / 7 skip / 0 fail + 55/55: local minus the 4 GLB-present, bug466 CI-absent, server .output-absent, and 374 prose-absent skip tests); Cloudflare dist 8,243,201 bytes, .output 8,293,432 bytes, 0 GLB/audio in either, rc38 tag baked in; Anya BT 54 pass / 0 fail / 2 todo; Riley BT 37/37; dec19 locks 9/9; release-check --run exit 0 (check:auth exit 2 reported). Browser QA not run; live site not re-verified. Previous: rc37-tasks581-600)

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
