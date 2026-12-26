# Windy City Dreams — Bug Triage ordered 100-task batch 3 for Muse

- **Prepared by:** Bug Triage
- **Date:** 2026-12-26 (America/Chicago)
- **Export path:** `docs/tasks/bug-batch3.md`
- **Audited:** `ed5cd7d` ("WCD pre-181 fixes + tasks181-200: home prose/turnaways, Act IX entry, QA/release", Dec 26, 2026, 3:33 PM CT). `main` later gained docs-only commits `d6b0957` (`docs/tasks/batch4.md`) and `341885c` (`docs/tasks/story-batch3.md`); no code changed after `ed5cd7d`.
- **Follows:** `docs/tasks/bug-batch2.md` (tasks 1–100). Items verified done at `ed5cd7d` are left out; open items are carried forward and renumbered.
- **Scope:** Windy City Dreams only. Keep the two games separate. Do not invent canon prose. Keep 0 GLBs and 0 audio files in git and in `.output`.
- **Dec 19 locks (do not change):** 200 HP at L1, floor enemies (Factory F1–F3 mobs, F4 three Mirror Selves, F5 Real Alex), softer Mirror reflect, spear and gloves are Body, 2-phase fear shield, round half up by default with defeat-loss and Guard rounding down, global old-save turn-away with no grandfathering.
- Items marked *(Waits on Gabriel.)* are report-only or blocked until Gabriel rules. Do not wire them.

## Audit verdict on ed5cd7d

| Check | Result |
|---|---|
| `npx tsc --noEmit` | exit 0 |
| `npm test` | exit 0. Game suites: **402 tests, 398 pass, 0 fail, 4 skipped** (local-GLB tests). App-data/auth: **55/55 pass**. Muse's "402+55" is the test total; 398 actually passed. |
| `npm run build` | exit 0. `.output` **7,767,732 bytes (7.5 MB)**. **0 GLB, 0 MP3/WAV/OGG**. |
| `node server/index.mjs` + `GET /` | HTTP 200, **0** `unhandledRejection` lines. `GET /bronzeville` still **200** (client-side localhost gate only). |
| `scripts/headless-smoke.mjs` with `/usr/bin/google-chrome` | Real Chrome path ran: Title, New game, Phone/Map/Bonds/Journal, 0 failed requests, WCD-2780 and parks never requested, 0 console errors. Dialogue/Log still UNVERIFIED (no dialogue prompt at spawn). Screenshots at 1280×800, 390×844, 844×390 captured. |
| R2 | 83/83 nested diner/parks/storefronts GLBs 200; `WCD-2780` 404 (held). |
| CI | `.github/workflows/` still absent. |

**Fixed since bug-batch2 (verified):** gamepad B/Back now handled and dialogue/pop-up/Results focus scoped to `data-pad-scope` (`overlay.tsx` L2721–2742); home scenes 83/93/134/166 wired with verbatim prose and corrected ranges, turn-away strings for Amber/Sarah/Lily/Jess match `docs/story-packs/v4.3.3_handoff/loc/en.later_gates.v4_3_3.json` byte-for-byte; home completion no longer sets `*_room_done`; Acts IX–X playable from the basement crack; `dialogue.gen` spec covers scenes 1–293; south-16 slow-lerp clearance ≥ 0.30 m; Results `checkpointSaved` no longer hardcoded and `foesBroken` structured; Pause order + quit confirm text; Phone signed affinity/unread; Difficulty labelled preview-only; `BUILD_TAG` `rc17-tasks181-200`; stale `rc11` doc note corrected.

**New findings in ed5cd7d:**
- N1. **Defeat overwrites Autosave on the movement path.** `checkpointAutosave` (`store.ts` L90–99) treats any dungeon → crossroads exit as a checkpoint, and defeat (`dreamDefeat`, `dungeon.ts` L564–575) exits to the crossroads. `world.tsx` L531 calls it before checking for defeat (the store grid path guards it at L1164–1165). Probe: a defeat state returned `saved = true` and wrote the post-defeat state into slot `auto`.
- N2. **Early chocolate preempts pending Lily scenes.** `talkNode` (`content.ts` L2187) returns `lily_chocolate` before `activeStory`. Probe: with `lily_visit` / `lily_lockout` / `lily_inside` / `lily_sink` / `lily_romcom` / `lily_return` pending, talking to Lily opens the chocolate offer instead.
- N3. **Scene 66 can be blocked forever.** `activeStory` (`content.ts` L2153–2155) requires `amber_failed`, `sarah_flyers` and `riley_home` resolved. Probe: Riley cold/closed/never met, declining Amber's lookbook invite (57 never offered), or declining Sarah's reform invite (64 never offered) all leave `lily_bench` unreachable.
- N4. **Results "Foes broken" carries across floors.** `brokenFoes` is spread into the next floor (`dungeon.ts` L763–789) while `kills` resets to 0.
- N5. **Act IX entry skips Acts III–VIII.** `act9-entry` (`logic.ts` L1645) opens scene 217 as soon as Jess 166 resolves, although Acts III–VIII are mostly unwired (155 of 293 scenes mapped in `GROK_SCENES`). *(Waits on Gabriel: keep as a temporary bridge or hide until Acts III–VIII are wired.)*
- N6. Landscape 844×390 screenshot: the minimap overlaps the status card and hides the Dream Energy bar. Portrait 390×844: minimap label reads "Bronze" (truncated) and the bottom action row (Talk/Next phase/Pause) is not visible.
- N7. Smoke panel walk (`headless-smoke.mjs` L105–109) checks `getByText(name)`, which also matches the HUD button, so "visible" does not prove the panel opened; screenshots are written into `docs/screenshots/`.
- N8. Zoom-2 map lists neighbouring hood names as "Cross street: <hood>" (`city-map.ts` L121, `overlay.tsx` L1377). *(Waits on Gabriel: zoom-1 hub vs 180-hood names.)*

**Still open from bug-batch2:** audio error recording, SFX cap/reuse, tab-show `|| a.paused`, hidden-tab `playSfx`, crossfade `done` callback, gamepad scope for title/pause/journal/bonds/map/phone, duplicate `HOTDOG_2780_SLOT` / `PARKS_SAMPLE_ON`, `/bronzeville` 200, scene 52 viewport check, camera/pin/minimap/loading checks, `act1-v42b` migration (`riley_cold` still set at `content.ts` L1187), save/settings edge tests, mobile touch measurement, R2 check scripts, behavioral combat tests, `shops.ts` stub, Olivia home 205 and Act VIII repair gates (no nodes), 293-scene coverage, CI, route coverage, perf numbers, release checklist.

## Phase 1 — Regressions and new bugs in ed5cd7d (1–12)
1. `src/game/store.ts` `checkpointAutosave` (L90–99): do not treat a defeat exit (dungeon → crossroads with a non-epilogue banner) as a floor checkpoint. Accept: defeat never writes slot `auto`; test added.
2. `src/game/world.tsx` L528–534: compute defeat before calling `checkpointAutosave`, matching the store guard at `store.ts` L1164–1165. Accept: movement/enemy-phase defeat leaves the previous Autosave intact.
3. Add a regression test that drives a defeat through the `world.tsx` step path and asserts slot `auto` is unchanged and Results `checkpointSaved` is false. Accept: test fails on `ed5cd7d`, passes after #1–#2.
4. Autosave toggle off: test `checkpointAutosave` returns `saved: false` and writes nothing when `settings.gameplay.autosave` is false, on both floor clear and hall end. Accept: test passes.
5. `src/game/content.ts` `talkNode` (L2187): offer early `lily_chocolate` only when `activeStory("lily")` is null, so pending Lily scenes play first. Accept: probe with each pending Lily node returns that node.
6. Early chocolate: test it still appears once after Lily's first date when no Lily story is pending, and the bench then uses the no-chocolate variant (`content.ts` L2444–2446). Accept: test passes.
7. `src/game/content.ts` `activeStory` scene 66 gate (L2153–2155): treat a prerequisite that can no longer happen (Riley cold/closed, upstream invite declined so 57/64 is never offered) as resolved. Accept: probes in N3 return `lily_bench`; story order preserved when prerequisites are still reachable.
8. Scene 66 gate: add a table test for every decline/cold/closed combination of Amber 57, Sarah 64 and Riley 65. Accept: no combination leaves `lily_bench` unreachable.
9. `src/game/dungeon.ts` next-floor transition (L763–789): reset `brokenFoes` to `[]` with `kills: 0`. Accept: floor-2 Results lists only floor-2 foes; test passes.
10. `src/game/store.ts` `gridResults` (L225): old saves without `brokenFoes` show an empty list, not stale names. Accept: test with a pre-`ed5cd7d` run object.
11. `src/styles.css` `.minimap-landscape-inset` (L167–170) and HUD layout: at 844×390 the minimap must not cover the status card or Dream Energy bar. Accept: landscape screenshot with both fully visible.
12. Portrait 390×844 HUD: fix truncated minimap label "Bronze" and confirm Talk / Next phase / Pause are reachable (visible or inside Menu). Accept: portrait screenshot + note listing each control's location.

## Phase 2 — Still-open bug-batch2 Phase 1 items (13–24)
13. `src/game/audio.ts` `el()` (L309–311): add an `error` listener recording failed URLs once in an exported `audioErrors` list (bug-batch2 #1). Accept: bad URL recorded, playback continues, test passes.
14. `src/game/audio.ts` `playSfx` (L358–365): cap concurrent one-shots (e.g. 8) and reuse one element per SFX id (bug-batch2 #2). Accept: 50 rapid calls stay within the cap; test.
15. `src/game/audio.ts` `handleVisibilityChange` (L404): resume only elements in `pausedByHide`; drop `|| a.paused` (bug-batch2 #3). Accept: loop paused for another reason stays paused; test.
16. `src/game/audio.ts` `playSfx` (L358): return early while `hidden` (bug-batch2 #4). Accept: test with hidden document records no play.
17. `src/game/audio.ts` `fadeTo` (L312–325) + `setAudioVolumes` (L302): keep a pending pause `done` callback when volume changes mid-crossfade (bug-batch2 #5). Accept: old track still pauses; test.
18. `src/game/overlay.tsx` gamepad poll (L2741–2742): scope title/pause/journal/bonds/map/phone to the open panel root, not all `.game-root` buttons (bug-batch2 #6). Accept: D-pad focus never lands on HUD behind a panel.
19. Gamepad: verify Back from Save/Load/Settings sub-views (`overlay.tsx` `view` state) returns to Pause, and A is ignored while the log is open (bug-batch2 #7–#8). Accept: test or DOM check.
20. `src/game/story-packs.ts` L79 vs `src/game/storefront-assets.ts` L291: one `HOTDOG_2780_SLOT` definition, re-exported (bug-batch2 #9). Accept: one definition; 2780 unplaced and never requested.
21. `src/game/story-packs.ts` L78 vs `src/game/storefront-assets.ts` L277: one `PARKS_SAMPLE_ON` (false) (bug-batch2 #10). Accept: one definition; parks OFF.
22. `src/routes/bronzeville.tsx` (L16): production `GET /bronzeville` returns 200 while `models/bronzeville/*.glb` are 404 on R2. Return 404 server-side outside dev or render the fallback without console errors (bug-batch2 #11). Accept: production status/fallback verified.
23. `src/game/neighborhoods.ts` L330: non-canon "The door is open." still present; keep flagged (bug-batch2 #13). Accept: note only. *(Waits on Gabriel.)*
24. `src/game/overlay.tsx` `PostWheelText` (L919) scene 52: verify end reachable and Continue visible at 1280×720, 390×844, 844×390 in real Chrome (bug-batch2 #14). Accept: screenshots.

## Phase 3 — Camera, collision, map and loading (25–36)
25. `src/game/camera.ts` `pullCityCamera` (L105): swung-camera test at south-16 and Six Corners never inside a collider (bug-batch2 #15). Accept: test.
26. `src/game/camera.ts` `cityBuildingBoxes` (L99): diner 2774 / mall 2776 / ring 2777 colliders present (bug-batch2 #16). Accept: test.
27. Camera orbit sweep around diner 2774 and mall 2776 at lerp rates 0.05/0.10/0.18, same ≥ 0.30 m rule as task 189 (bug-batch2 #17). Accept: tests.
28. `src/game/camera.ts` `talkCamera` (L238): city talk framing outside walls at three spots (bug-batch2 #18). Accept: test.
29. `src/game/city-map.ts` `travelOptions` (L39): every travel pin outside collision boxes (bug-batch2 #19). Accept: test.
30. `src/game/minimap.ts` / `minimap-view.tsx`: diner, mall and south-16 pins (bug-batch2 #20). Accept: screenshot.
31. `src/game/city-map.ts` fog + `recordWalkedCollector`: walking clears fog; map travel keeps Conversation Log L5 (bug-batch2 #21). Accept: test.
32. `src/game/loading.ts` `loadStalled` (L48): stalled R2 load shows Retry/Title (`overlay.tsx` L560–572) instead of hanging (bug-batch2 #22). Accept: test.
33. Forced-404 GLB falls back to plain-block stand-in with one recorded failure (bug-batch2 #23). Accept: test.
34. `src/game/bronzeville-stage.ts` L51 `WCD-0316`: report R2 HEAD status (bug-batch2 #24). Accept: report. *(Placement waits on Gabriel.)*
35. Bundle 2 `WCD-0318`..`WCD-0366` rename vs remap (`docs/assets/bundle2/`) (bug-batch2 #25). Accept: report only. *(Waits on Gabriel.)*
36. `src/game/world.tsx` L354 date-outfit note: list characters whose `*_alt.glb` is pre-canon (bug-batch2 #26). Accept: list only. *(Waits on Gabriel/Assets.)*

## Phase 4 — Save/load, settings, UI, mobile and accessibility (37–52)
37. Port Act I v4.2b old-save migration (`docs/bug-packs/act1-v42b/safe.diff`): scene-1 "Be careful." (`content.ts` L1187) and `riley_cold` on old saves (bug-batch2 #27). Accept: old save reopens Riley's thread; test.
38. Act I v4.2b: scene-1 replies change no affinity (bug-batch2 #28). Accept: test.
39. `src/game/save-slots.ts` `readSlot` (L96): damaged slot never overwritten (bug-batch2 #29). Accept: test.
40. Legacy `wcd-save-v1` backup (`store.ts` L140, L1268) keeps −500..+500 affinity and flags (bug-batch2 #30). Accept: round-trip test.
41. Loading Autosave after a defeat restores the pre-defeat checkpoint (after #1–#2) (bug-batch2 #31). Accept: test.
42. `src/game/settings.ts`: damaged JSON falls back to defaults (bug-batch2 #32). Accept: test.
43. Settings Audio: sliders/mute persist and apply before first sound (bug-batch2 #33). Accept: test + reload check.
44. Settings Controls: rebind conflict rejected or swapped predictably (bug-batch2 #34). Accept: test.
45. `src/game/results.ts`: Results owns input until Continue on keyboard, touch, gamepad (bug-batch2 #35). Accept: test.
46. `src/game/bonds.ts` `bondPct` / `BOND_TICKS` (L4) boundaries −500..+500 (bug-batch2 #36). Accept: test.
47. Phone beats never enter the Conversation Log (L8), including the new signed-affinity/unread row (`overlay.tsx` L1069) (bug-batch2 #37). Accept: test.
48. Conversation Log 200-line cap across post-wheel, Acts IX–X chains and endings (bug-batch2 #38). Accept: test with 250 entries.
49. `src/game/conversation-log.ts` `sceneHeader` (L81): Act IX–X headers repeat the place ("Basement · Alex's home — …"). Report whether the place label should be dropped. Accept: note. *(Waits on Gabriel if it changes approved log format.)*
50. Pause "Quit to title" confirm (`overlay.tsx` L2573): `newestSlot()` time is correct when only Autosave exists and when no slot exists ("your last local save"). Accept: test/DOM check.
51. Touch targets at 390×844 and 844×390 measured in real Chrome (bug-batch2 #41). Accept: table, all ≥ 44 pt.
52. Keyboard focus ring and focus trap in open dialogs; reduce-motion covers JS-timed motion (`reduce-motion.ts` L27) (bug-batch2 #43–#44). Accept: notes + test.

## Phase 5 — Audio edge cases, R2 resilience, headless smoke (53–64)
53. `scripts/publish-smoke.mjs`: cover `/audio/ambient_fiend.mp3` and nested models, 110 audio + 83 models (bug-batch2 #45). Accept: counts.
54. Add `scripts/r2-head-check.mjs` with browser User-Agent, held `WCD-2780` reported separately (bug-batch2 #46). Accept: counts.
55. District BGM swap while hidden starts only on show (bug-batch2 #47). Accept: test.
56. `setAmbience` (`audio.ts` L349–355) swaps never stack elements (bug-batch2 #48). Accept: test.
57. Footsteps stop indoors and release `stepEl` (`audio.ts` L377–378) (bug-batch2 #49). Accept: test.
58. Muting during a crossfade silences both tracks (bug-batch2 #50). Accept: test.
59. `src/game/asset-url.ts`: every runtime model/art/audio path goes through `assetUrl` (bug-batch2 #51). Accept: grep test.
60. R2 CORS `Access-Control-Allow-Origin` on audio and models (bug-batch2 #53). Accept: report.
61. `scripts/headless-smoke.mjs` L52: include `/usr/bin/google-chrome` in candidates so Chrome is found without `WCD_CHROMIUM_PATH`. Accept: default run uses Chrome.
62. `scripts/headless-smoke.mjs` panel walk (L105–109): assert the panel dialog (`role="dialog"`/aria-label) opened, not the HUD button text (N7). Accept: each panel verified or UNVERIFIED.
63. `scripts/headless-smoke.mjs`: write screenshots outside the repo (e.g. `/tmp`) or gitignore `docs/screenshots/`. Accept: `git status` clean after a run.
64. `scripts/headless-smoke.mjs`: reach a dialogue (walk to the basement door / Talk) so dialogue and Conversation Log steps are verified. Accept: dialogue + Log checks pass in Chrome.

## Phase 6 — Combat, dream floors, shops, progression (65–78)
65. `src/game/dungeon.ts` fear shield (L811, L867): behavioral test, fear end and Focus lift give 2 enemy phases of immunity (bug-batch2 #55). Accept: test.
66. `src/game/dungeon.ts` Guard (L1769): behavioral round-down test (bug-batch2 #56). Accept: test.
67. `src/game/dream.ts` `alexHpMax` (L199): L2–L5 growth from 200 (bug-batch2 #57). Accept: test.
68. Waking stone heals 20% max HP capped (bug-batch2 #58). Accept: test.
69. Dreamstone restores 10% DE or exits, no HP heal (bug-batch2 #59). Accept: test.
70. Mid-floor save/load keeps HP, floor, gear, statuses, and `brokenFoes` (bug-batch2 #60). Accept: round-trip test.
71. `src/game/shops.ts` (stub `export {};`): inventory from `GEAR.price` in Dreamage (bug-batch2 #61). Accept: exports; tsc clean. *(World wiring waits on Gabriel if it depends on later gates.)*
72. Shop buy flow: deduct Dreamage, add gear, refuse when short (bug-batch2 #62). Accept: tests.
73. Shop sell flow only if spec allows, else document (bug-batch2 #63). Accept: test or note.
74. `src/game/dream.ts` `STORY_ROSTER` (L575): Palace/Labyrinth/Nightmare roster diff vs Canon §8 (bug-batch2 #64). Accept: diff doc. *(Waits on Gabriel.)*
75. T2 armor +1 and Confusion on 1 of 3 Mirror Selves (bug-batch2 #65–#66). Accept: tests only after ruling. *(Waits on Gabriel.)*
76. Lethal reflect timing (`dungeon.ts`) and Item Steal defeat rule (`status.ts` L8) notes (bug-batch2 #67–#68). Accept: notes. *(Waits on Gabriel.)*
77. Item Steal mid-phase (`dungeon.ts` L1136): stolen stone counts write back (bug-batch2 #69). Accept: test.
78. Defeat loss follows `defeatKeep` (`dungeon.ts` L565–575), gear untouched (bug-batch2 #70). Accept: test.

## Phase 7 — Story, gates, endings and progression integrity (79–90)
79. Later gates: port `docs/bug-packs/later-gates/` per `GATE_TURNAWAY_SPEC_v4_3_3.md` for gates not yet covered by the home pass (bug-batch2 #71). Accept: later-gates tests pass.
80. Olivia home 205 (`endings.data.ts` L115): no node or trigger exists. Wire structure/flags/turn-away only with verbatim repo text; mark GAP otherwise (bug-batch2 #73). Accept: below +20 turns away permanently.
81. Act VIII repair gates 192/193/195/197/201/208/214 (≥ +40): report which are wired; none are mapped in `GROK_SCENES` today (bug-batch2 #74). Accept: table.
82. Act VIII repair turn-away strings (192–214) are in the loc pack but absent from `LOC_STRINGS` in `story-loc.gen.ts`. Load them verbatim when their gates are wired. Accept: strings match the pack.
83. `act9-entry` (`logic.ts` L1645): report that scene 217 opens right after Jess 166 while Acts III–VIII are unwired (N5). Accept: note only. *(Waits on Gabriel.)*
84. Amber legacy beats `amber_return` (`content.ts` L899), `amber_2_stood` (L1367), `amber_2_flirt` (L1394), `amber_2_person` (L1421): stage strip behind a flag only (bug-batch2 #75). Accept: proposal. *(Waits on Gabriel.)*
85. Scenes 43–45 identification and Factory-exit chain (bug-batch2 #76–#77). Accept: question recorded. *(Waits on Gabriel.)*
86. Riley scene 65 `riley_home` (`content.ts` L820) vs prose doc Part 1 (bug-batch2 #78). Accept: report, no invented prose.
87. Anya scene 4 `anya_gig` wheel gap (bug-batch2 #79). Accept: report. *(Waits on Gabriel for ADAPTED lines.)*
88. Scene coverage table for all 293 scenes, extending `docs/act3-8-manifest.md`: 155 mapped today, 138 unmapped (bug-batch2 #80). Accept: table with counts.
89. `src/game/endings.ts` `selectEnding` (L331): all 25 endings reachable, including from old saves and from the scene 293 → `playEnding` path (`store.ts` L722) (bug-batch2 #84). Accept: test list.
90. Turn-away permanence after reload/slot load for all seven women, including the new `*_home_played` flag (`story-packs.ts` `applyGateTurnAwayPermanent`) (bug-batch2 #86). Accept: test.

## Phase 8 — CI, E2E, perf and release readiness (91–100)
91. Add `.github/workflows/ci.yml`: `npm ci`, `npx tsc --noEmit`, `npm test`, `npm run build` on push and PR (bug-batch2 #87). Accept: workflow passes.
92. CI prints skipped count and uploads the test log (bug-batch2 #88). Accept: shows 4 skipped.
93. CI asserts 0 GLB/MP3/WAV/OGG in `.output` and records size (7.5 MB now) (bug-batch2 #89). Accept: step output.
94. Server smoke: start `server/index.mjs`, GET `/`, assert no `unhandledRejection` (bug-batch2 #90). Accept: passes.
95. Headless Chrome smoke covering Pause, Save slot, Settings, Map, Journal (bug-batch2 #92). Accept: passes, 0 console errors.
96. Route coverage for Anya/Riley, then Jess/Sarah/Olivia/Lily/Amber, using `scripts/vn-route-coverage-qa.mjs` (bug-batch2 #94–#95). Accept: coverage output.
97. Extend `scripts/vn-route-coverage-qa.mjs` to all 293 scenes (bug-batch2 #96). Accept: per-act counts.
98. Perf: city FPS/draw calls near the mall and JS chunk sizes in real Chrome (`docs/perf-baseline.md`) (bug-batch2 #97–#98). Accept: numbers; no split without review.
99. Mobile perf at 390×844: time to Title and to city (bug-batch2 #99). Accept: numbers.
100. Release checklist script: tsc, tests, build, bundle size, 0 GLB/audio, BUILD_TAG, open High/Critical bugs (bug-batch2 #100). Accept: checklist output for Game Master.
