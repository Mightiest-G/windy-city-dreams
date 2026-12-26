# Windy City Dreams — Bug Triage ordered 100-task batch 2 for Muse

- **Prepared by:** Bug Triage
- **Date:** 2026-12-26 (America/Chicago)
- **Export path:** `docs/tasks/bug-batch2.md`
- **Audited:** `324374a` ("WCD pre-81 fixes + tasks 81-100: canon stubs, Acts IX-X data, 25 endings, audio/QA (rc12-tasks81-100)", Dec 26, 2026, 1:21 PM CT). `main` later gained docs-only commits `fb8c41d` (Story Batch 2) and `eb07d42` (GM Batch #2, `docs/tasks/batch3.md`); no code changed after `324374a`.
- **Follows:** `docs/tasks/bug-batch1.md` (tasks 1–100). Every bug-batch1 item already done at `324374a` is left out. Open items are carried forward and renumbered.
- **Scope:** Windy City Dreams only. Keep the two games separate. Do not invent canon prose. Keep 0 GLBs and 0 audio files in git and in `.output`.
- **Dec 19 locks (do not change):** 200 HP at L1, floor enemies (Factory F1–F3 mobs, F4 three Mirror Selves, F5 Real Alex), softer Mirror reflect, spear and gloves are Body, 2-phase fear shield, round half up by default with defeat-loss and Guard rounding down, global old-save turn-away with no grandfathering.
- Items marked *(Waits on Gabriel.)* are report-only or blocked until Gabriel rules. Do not wire them.

## Audit verdict on 324374a

| Check | Result |
|---|---|
| `npx tsc --noEmit` | exit 0 |
| `npm test` | exit 0. Game suites: **328 tests, 324 pass, 0 fail, 4 skipped** (the 4 skips are local-GLB tests, "local GLB copies absent (R2 only)"). App-data/auth: **55/55 pass**. Muse's "328+55" is the test total, not the pass count. |
| `npm run build` | exit 0. `.output` **7,464,261 bytes (7.3 MB)**, up from 6.5 MB at `4c7d71d`. **0 GLB, 0 MP3/WAV/OGG** in `.output`. |
| `node server/index.mjs` + `GET /` | HTTP 200, **0** `unhandledRejection` / `ProgressEvent` lines (polyfill at `server/index.mjs` L14–21). |
| `npm run smoke` (online) | all checks pass; 109/109 BGM+SFX R2 URLs HEAD 200. |
| `npm run smoke:headless` | fetch fallback only; dialogue/log steps UNVERIFIED (Playwright Chromium not installed). |
| Headless Chrome 1280×720 | Title renders; label reads "build rc12-tasks81-100". |
| R2 | 83/83 nested diner/parks/storefronts GLBs 200. `models/storefronts/WCD-2780.glb` and flat `models/WCD-2780.glb` are now **404** (held, not referenced by placement). `/bronzeville` staging libraries `models/bronzeville/*.glb` are 404. |

**Fixed since bug-batch1 (verified in code/tests):** BUILD_TAG (bug-batch1 #1); ProgressEvent (#2); scene 52 duplicate removed at render by `dedupePost` (`story-loc.gen.ts` L636–640, `store.ts` L705) (#3); post-wheel scroll + "Scroll ↓" cue (`overlay.tsx` `PostWheelText` L911–946) (#4); Six Corners / south-16 city camera pull + swing and post-lerp city correction (`camera.ts` `keepCameraOut` L55–61, `pullCityCamera` L105–131) with sweep tests (#5–#7, #99); Uptown blurb reads `riley_date`/`riley_date_done` (`neighborhoods.ts` L328–330) (#8); per-element fade timers and fade-complete pause (`audio.ts` L208, L239–251, L263–274) (#9–#10); mute + master/music/SFX volume persisted through `settings.ts` L199–205 (#11–#12, #32); tab-hidden pause (#14, GM 89); audio tests (#16); Dec 19 lock tests (`scripts/batch2-tasks61-70.test.mjs` L117–150) (#17–#23); T2/Confusion sims (`docs/sim-t2-armor-mirror-confusion-20261226.md`) (#24–#25); old-save no-grandfather test (#28); city-map, save/settings slots, title/results, bonds, conversation log L2/L5/L8 (#29–#31, #33–#37, #40–#41, #43); title unlock (#35); Jess 5 / Sarah 10 / Olivia 30 canon first dates and Amber 12/17/28/50/57 (#49–#58 partly); 25 endings + band boundaries (#67–#68); Dreamstone (#79); GLB fallback (#87); sky wired (`world.tsx` L1352) (#92).

**Still open or partial from bug-batch1:** #13 audio error recording; #15 SFX concurrency cap; #26–#27 (waits on Gabriel); #38–#39, #42, #46 visual mobile checks; #44 later-gates (no `later-gates.ts`; Jess 166 / Sarah 93 / Amber 83 / Lily 134 / Olivia 205 home nodes absent); #45 Act I v4.2b old-save migration (scene-1 lockout "Be careful." still sets `riley_cold`, `content.ts` L1034–1041); #47–#48 Anya 4 wheel ruling; #59 Amber gate 83; #60–#63; #64–#66 coverage; #69–#78; #80–#86; #88–#91; #93–#98; #100.

**New findings in 324374a:**
- F1. Gamepad nav (`overlay.tsx` L2663–2673) only covers modes title/pause/journal/bonds/map/phone, ignores `back`, and moves focus across **all** visible `.game-root` buttons, so focus can land on HUD controls behind the open panel.
- F2. Tab-show resume (`audio.ts` L331) restarts every paused loop (`pausedByHide.has(a) || a.paused`), not only loops paused by the hide. `playSfx` (L285–291) does not check `hidden`.
- F3. `HOTDOG_2780_SLOT` is defined twice with different `url` (`story-packs.ts` L79 `null` vs `storefront-assets.ts` L291 path), and `PARKS_SAMPLE_ON` twice (`story-packs.ts` L78, `storefront-assets.ts` L277).
- F4. `/bronzeville` (test-only staging route) is served with HTTP 200 by `server/index.mjs`, and its four library GLBs are 404 on R2.
- F5. Scene 66 placement and the early chocolate offer (see Story Batch 2 Phase A) — story-owned; bug batch only adds regression coverage.
- F6. `docs/tasks81-100-reports.md` item 100 says BUILD_TAG is `rc11-tasks61-80`; it is `rc12-tasks81-100`.
- F7. Uptown replacement line "The door is open." (`neighborhoods.ts` L330) is new wording, not canon. Flag only.

## Phase 1 — Regressions, partial fixes and open bugs from 324374a (1–14)
1. `src/game/audio.ts` `el()` (L236–237): add an `error` listener that records the failed URL in an exported `audioErrors` list (bug-batch1 #13). Accept: a bad URL is recorded once, playback continues, unit test passes.
2. `src/game/audio.ts` `playSfx` (L285–291): cap concurrent one-shots (e.g. 8) and reuse one element per SFX id (bug-batch1 #15). Accept: 50 rapid calls create no more than the cap; test asserts it.
3. `src/game/audio.ts` `handleVisibilityChange` (L331): resume only elements in `pausedByHide`; drop the `|| a.paused` clause. Accept: a loop paused for another reason stays paused on tab show; test added.
4. `src/game/audio.ts` `playSfx` (L285): return early when `hidden` is true so one-shots do not start in a hidden tab. Accept: test with fake document hidden records no play.
5. `src/game/audio.ts` `fadeTo` (L239–251): when `setAudioVolumes` (L229) retargets a fading-out old track, keep its pending pause callback. Accept: changing volume mid-crossfade still pauses the old track; test added.
6. `src/game/overlay.tsx` gamepad poll (L2663–2673): scope `els` to the open panel/dialog root (like `sectionRef` at L204) instead of all `.game-root` buttons. Accept: D-pad focus never leaves the open panel; test or DOM check.
7. `src/game/overlay.tsx` L2666: honor `padNavAction` result `"back"` by calling the panel's existing close/back handler (Pause → resume, Journal/Bonds from Pause → Pause). Accept: B/Back closes the top panel; log rules unchanged.
8. `src/game/overlay.tsx` L2663: extend gamepad nav to dialogue choices, flavor wheel, affinity pop-up and Results. Accept: each screen is fully operable by pad; A ignored while log open.
9. `src/game/story-packs.ts` L79 vs `src/game/storefront-assets.ts` L291: keep one `HOTDOG_2780_SLOT` definition and re-export it (bug-batch1 #84). Accept: one definition; `WCD-2780` still unplaced and never requested.
10. `src/game/story-packs.ts` L78 vs `src/game/storefront-assets.ts` L277: keep one `PARKS_SAMPLE_ON` (false). Accept: one definition; parks stay OFF.
11. `src/routes/bronzeville.tsx`: the test-only staging route answers 200 in the production server while `models/bronzeville/*.glb` are 404 on R2. Make it return 404 outside dev/localhost, or show a clear "assets unavailable" state. Accept: production `GET /bronzeville` is 404 or shows the fallback, no console errors.
12. `docs/tasks81-100-reports.md` item 100 and `README.md`: correct the stale BUILD_TAG note to `rc12-tasks81-100`. Accept: docs match `src/game/build.ts` L2.
13. `src/game/neighborhoods.ts` L330: report the non-canon replacement line "The door is open." to Gabriel; do not change text. Accept: note only. *(Waits on Gabriel.)*
14. `src/game/overlay.tsx` `PostWheelText` (L911–946) + post-wheel section (L958–968): verify at 1280×720, 390×844 and 844×390 that scene 52's end is reachable and Continue stays visible (bug-batch1 #4 visual check). Accept: screenshots; if Continue scrolls away, pin it below the scroll area.

## Phase 2 — Camera, collision, 3D city, Bronzeville and interiors (15–26)
15. `src/game/camera.ts` `pullCityCamera` swing branch (L118–129): add a test that the swung camera at south-16 and Six Corners never lands inside a collider and keeps ≥ `MIN_BOOM` where possible. Accept: test passes.
16. `src/game/camera.ts` `cityBuildingBoxes` (L99–103): confirm diner 2774 / mall 2776 / ring 2777 colliders are included. Accept: test lists each hero collider present.
17. Camera: orbit sweep around diner 2774 and mall 2776 like the Six Corners test in `scripts/batch2-tasks1-20.test.mjs` L37. Accept: tests pass.
18. `src/game/camera.ts` `talkCamera` (L238): check talk framing in the city stays outside walls. Accept: test at three city talk spots.
19. Travel pins: test every hood travel destination (`city-map.ts` `travelOptions` L39) is outside city collision boxes (bug-batch1 #89). Accept: test over all pins.
20. `src/game/minimap.ts` / `minimap-view.tsx`: verify diner 2774, mall 2776 and south-16 pins (bug-batch1 #88). Accept: screenshot.
21. `src/game/city-map.ts` fog (L81): test walking clears fog and map travel does not break Conversation Log L5. Accept: test passes.
22. `src/game/loading.ts` `loadStalled` (L48) / `LOAD_STALL_MS`: test a stalled R2 load shows the retry/stand-in path instead of hanging. Accept: test passes.
23. `src/game/loading.ts` + city-view fallback: forced-404 GLB test asserts the plain-block stand-in and one recorded failure (bug-batch1 #87 follow-up). Accept: test passes.
24. `src/game/bronzeville-stage.ts` L51 `WCD-0316`: report R2 status of the loader path (bug-batch1 #86). Accept: HEAD status reported. *(Placement waits on Gabriel.)*
25. Bundle 2 prep: report `WCD-0318`..`WCD-0366` rename vs loader remap (`docs/assets/bundle2/bundle2_keepers.tsv`, `bundle2_keepers_notes.md`) (bug-batch1 #85). Accept: report only. *(Waits on Gabriel.)*
26. `src/game/world.tsx` L353 date-outfit TODO: list characters whose `*_alt.glb` is disabled (bug-batch1 #91). Accept: list only. *(Waits on Gabriel/Assets.)*

## Phase 3 — UI/UX, save/load, settings, phone/bonds/log/results, mobile and accessibility (27–44)
27. Port Act I v4.2b old-save migration (`docs/bug-packs/act1-v42b/safe.diff`, test `wcd-rc7-act1-v42b.test.mjs`): remove scene-1 lockout replies and drop `riley_cold` on old saves (`content.ts` L1009, L1034–1041) (bug-batch1 #45). Accept: old save with `riley_cold` reopens Riley's thread; test passes.
28. Act I v4.2b: scene-1 replies give no affinity (canon forbids invented affinity). Accept: test shows scene-1 replies change no affinity.
29. `src/game/save-slots.ts` `readSlot` (L96): damaged-slot path never overwrites the stored record. Accept: test.
30. Save slots: legacy `wcd-save-v1` backup (`store.ts` L1185 `backupLegacySave`) keeps −500..+500 affinity and flags. Accept: migration round-trip test.
31. Autosave slot: loading Autosave after a defeat restores the pre-defeat checkpoint only if defeat never autosaves. Accept: test.
32. `src/game/settings.ts`: settings record survives a damaged JSON value by falling back to defaults. Accept: test.
33. Settings Audio tab: sliders and mute persist across reload and apply before first sound. Accept: test + reload check.
34. Settings Controls: rebind conflict handling (same key on two actions) is rejected or swapped predictably. Accept: test.
35. `src/game/results.ts` `victoryResults` (L64) / `defeatResults` (L121): Results owns input until Continue on keyboard, touch and gamepad. Accept: test.
36. `src/game/bonds.ts` `bondPct` (L12): bars map −500..+500 and ticks `BOND_TICKS` (L3) line up. Accept: boundary test.
37. Phone panel: phone beats never enter the Conversation Log (L8) after the new title/results port. Accept: test.
38. Conversation Log: 200-line cap holds across post-wheel and ending flows. Accept: test with 250 entries.
39. Affinity pop-up on phone landscape 844×390: option rows ≥ 56 pt, safe-area insets (bug-batch1 #38). Accept: screenshot.
40. Bonds on phone landscape 844×390: rows ≥ 44 pt, bipolar bars (bug-batch1 #39). Accept: screenshot.
41. `src/game/touch.ts` + overlay buttons: measure touch targets at 390×844 and 844×390 in a real browser (bug-batch1 #42; current audit is static). Accept: table of targets and sizes, all ≥ 44 pt.
42. Mobile portrait smoke 390×844: title → new game → dialogue → log → pause, no clipped panels (bug-batch1 #46). Accept: screenshots.
43. Keyboard focus: visible focus ring on every overlay button and focus trapped inside open dialogs. Accept: keyboard walk-through notes + CSS check.
44. `src/game/reduce-motion.ts` `uiTransitionMs`: confirm reduce-motion also stops JS-timed UI motion (toast/popup timers), since the helper is not imported by `overlay.tsx` and only CSS transitions are disabled (`styles.css` L50–54). Accept: report + test.

## Phase 4 — Audio edge cases, asset/R2 resilience, Bundle 2 prep (45–54)
45. `scripts/publish-smoke.mjs`: add the dream layer `/audio/ambient_fiend.mp3` and nested model list so online smoke covers 110 audio URLs and 83 models (bug-batch1 #95). Accept: reports 110/110 and 83/83.
46. Add `scripts/r2-head-check.mjs` with a browser User-Agent, reporting held `WCD-2780` separately. Accept: output lists counts.
47. `src/game/audio.ts`: district BGM swap during a hidden tab starts the new track only on show. Accept: test.
48. `src/game/audio.ts` `setAmbience` (L276–282): ambience swaps do not stack elements. Accept: test counts live ambience elements = 1.
49. `src/game/audio.ts` footsteps (L304–306): stopping indoors pauses and releases `stepEl`. Accept: test.
50. `src/game/audio.ts` mute: muting during a crossfade silences both tracks. Accept: test.
51. `src/game/asset-url.ts`: every runtime model/art/audio path goes through `assetUrl`. Accept: grep test finds no site-relative GLB fetch.
52. `src/game/storefront-assets.ts` `HOTDOG_2780_SLOT`: assert zero runtime requests for 2780 (bug-batch1 #83). Accept: network log in headless run. *(Placement waits on Gabriel's v2 approval.)*
53. R2 CORS: check `Access-Control-Allow-Origin` on audio and model responses used by the game. Accept: report.
54. Bundle 2 dry run: list which kept GLBs would change URL if remap is chosen; no uploads. Accept: report only. *(Waits on Gabriel.)*

## Phase 5 — Combat, dream floors, dungeon, shops, progression (55–70)
55. `src/game/dungeon.ts` fear shield (L867, L879, L1759): replace the source-regex check with a behavioral test that fear end and Focus lift give 2 enemy phases of immunity. Accept: behavioral test passes.
56. `src/game/dungeon.ts` Guard (L628): behavioral test that Guard rounds down. Accept: test passes.
57. `src/game/dream.ts` `alexHpMax` (L199): level-up growth from the 200 baseline (bug-batch1 #81). Accept: test for L2–L5.
58. Waking stone (`dungeon.ts` L1818): heals 20% max HP, capped (bug-batch1 #80). Accept: test.
59. Dreamstone: restore 10% DE or exit, no HP heal (bug-batch1 #79 follow-up in grid combat). Accept: test.
60. Mid-floor save/load keeps HP, floor, gear, statuses (bug-batch1 #82). Accept: round-trip test.
61. `src/game/shops.ts` (stub `export {};`): define shop inventory from `GEAR.price` in Dreamage (bug-batch1 #74). Accept: exports inventory; tsc clean. *(Wiring a shop into the world waits on Gabriel if it depends on later-gates.)*
62. Shops buy flow: deduct Dreamage, add gear, refuse when short (bug-batch1 #75). Accept: tests.
63. Shops sell flow: implement only if spec allows, else document (bug-batch1 #76). Accept: test or note.
64. `src/game/dream.ts` `STORY_ROSTER` (L575–588): Palace/Labyrinth/Nightmare roster diff vs Canon §8 (bug-batch1 #69). Accept: diff doc. *(Waits on Gabriel, option A vs B.)*
65. T2 armor +1 per piece: apply only after approval (bug-batch1 #26). Accept: gear test. *(Waits on Gabriel.)*
66. Confusion on 1 of 3 Mirror Selves (bug-batch1 #27). Accept: test. *(Waits on Gabriel.)*
67. `src/game/dungeon.ts` L1089 lethal reflect timing note (bug-batch1 #77). Accept: note only. *(Waits on Gabriel.)*
68. `src/game/status.ts` L8 Item Steal defeat rule note (bug-batch1 #78). Accept: note only. *(Waits on Gabriel.)*
69. Item Steal mid-phase (`dungeon.ts` L1136): test stolen waking stones/Dreamstones counts write back correctly. Accept: test.
70. Defeat loss: Dreamage/items kept follow `defeatKeep` (L557) and gear untouched. Accept: test.

## Phase 6 — Story, scene, ending, flag and turn-away integrity (71–86)
71. Later gates: port `docs/bug-packs/later-gates/` (`later-gates.ts`, `later-gates.data.ts`) per `docs/story-packs/v4.3.3_handoff/GATE_TURNAWAY_SPEC_v4_3_3.md` (bug-batch1 #44). Accept: later-gates tests pass.
72. Home gates Jess 166 / Sarah 93: currently no nodes (`docs/tasks81-100-reports.md` item 81). Wire structure/flags/turn-away only with verbatim text from the repo; mark GAP if no prose. Accept: below +20 turns away permanently.
73. Home gates Amber 83 / Lily 134 / Olivia 205: same as 72. Accept: gate tests.
74. Act VIII repair gates (193, 201, 214, 208, 192, 195, 197; ≥ +40): report which are wired. Accept: table.
75. Amber legacy beats `amber_2_stood`/`amber_2_flirt`/`amber_2_person` (`content.ts` L1218, L1245, L1272) and `amber_return` (L750): stage strip behind a flag only (bug-batch1 #60). Accept: proposal. *(Waits on Gabriel.)*
76. Three skipped beats 43–45 (bug-batch1 #61). Accept: question recorded. *(Waits on Gabriel.)*
77. Scenes 43–46 on Factory exit, verbatim, if confirmed (bug-batch1 #62). Accept: chain plays. *(Waits on Gabriel.)*
78. Riley scene 65 `riley_home` (`content.ts` L674): compare with `docs/story/wcd_canon_prose_stubs_and_81_100.md` Part 1 pass script; report only (bug-batch1 #63). Accept: report, no invented prose.
79. Anya scene 4 `anya_gig` wheel (bug-batch1 #47–#48): report gap. *(Waits on Gabriel for ADAPTED lines.)*
80. Scene coverage table for all 293 scenes: live / partial / stub / missing (bug-batch1 #64). At `324374a` only 44 scene numbers are mapped in `GROK_SCENES`. Accept: CSV/MD with counts.
81. Acts IX–X: `act9-10.gen.ts` data exists but no playable node reaches scenes 217–293. Add a test that fails when a node is wired without a `GROK_SCENES` entry. Accept: test.
82. `src/game/scenes.ts` `grokScene`: exact `<node>`/`<node>_<digits>` matching regression test including phone invites returning null. Accept: test.
83. Scene 66 placement and early chocolate (`content.ts` L2000–2001, L2036): add bug-side regression probes after Story Batch 2 fixes land. Accept: tests.
84. `src/game/endings.ts` `selectEnding`: each of 25 endings reachable from a constructed save, including old saves. Accept: test list.
85. `endings.data.ts` special thresholds SIGMA/LONER/LOSER and `FREE_LOOP_CAP_PER_DAY`. Accept: note only. *(Waits on Gabriel.)*
86. Turn-away permanence: turned-away gate never reopens after reload or slot load, all seven women. Accept: test.

## Phase 7 — E2E, perf, CI and release readiness (87–100)
87. Add `.github/workflows/ci.yml`: `npm ci`, `npx tsc --noEmit`, `npm test`, `npm run build` on push and PR (bug-batch1 #93). Accept: workflow passes.
88. CI uploads the test log and prints skipped count (bug-batch1 #94). Accept: log shows 4 skipped.
89. CI asserts 0 GLB/MP3 in `.output` and records `.output` size (7.3 MB now). Accept: step output.
90. Server smoke test: start `server/index.mjs`, GET `/`, assert no `unhandledRejection` (bug-batch1 #96). Accept: passes.
91. `scripts/headless-smoke.mjs`: run with a real Chrome (`google-chrome` exists on the box) via Playwright `executablePath` so Title → New game → dialogue → Log is verified. Accept: browser path passes.
92. Headless smoke: add Pause, Save slot, Settings, Map and Journal open/close. Accept: passes with 0 console errors.
93. Headless smoke: capture console errors for missing R2 assets during a city walk. Accept: list.
94. Route coverage script for Anya and Riley pre-gate routes (bug-batch1 #97). Accept: coverage output.
95. Route coverage for Jess, Sarah, Olivia, Lily, Amber (bug-batch1 #98). Accept: coverage output.
96. `scripts/vn-route-coverage-qa.mjs`: extend from Acts IX–X to all 293 scenes. Accept: per-act counts.
97. Perf: measure city FPS and draw calls near the mall in headless Chrome (`perf.ts`) (bug-batch1 #90). Accept: numbers in `docs/perf-baseline.md`.
98. Perf: report JS chunk sizes (`routes`, `asset-url`) and propose splits; no change without review. Accept: report.
99. Mobile perf smoke at 390×844: load time to Title and to city. Accept: numbers.
100. Release checklist script: tsc, tests, build, bundle size, 0 GLB/MP3, BUILD_TAG, open High/Critical bugs (bug-batch1 #100). Accept: checklist output for Game Master.
