# Batch 2 tasks 81–100 — reports

Build tag `rc12-tasks81-100`. Tests: `scripts/batch2-tasks81-100.test.mjs`
(+ `scripts/audio.test.mjs`). No prose invented; report-only items below.

## 81 Jess 166 / Sarah 93 home turn-away — NOT wired, asserted as-is
Gate data exists (`GATE_SCENES.home` jess=166, sarah=93; home gate ≥20;
`GATES_ENFORCED.home` = all women; `JESS_HOME_SCENE`/`SARAH_HOME_SCENE` in
story-packs.ts) but there is no `jess_home`/`sarah_home` (or `amber_home` 83 /
`lily_home` 134) node in `LINES`, no `GROK_SCENES` mapping, and no loc text
(`sceneLocParts(166/93)` empty), so `gateTurnAway` returns null and `openTalk`
is a no-op. The test asserts this current state so wiring them later fails
loudly and gets real behavioral tests. Wired home gates verified behaviorally:
Anya 52 / Riley 65 turn away below 20 (permanent flags), enter at 20.

## 82 Riley invite labels — tested exact
wings yes "I'll survive the wings" / no "Sit this challenge out"; rooftop
"Meet her on the roof" / "Pass on the heights"; wrigley "Meet her at Wrigley"
/ "Skip the break-in"; vip "Meet her at the club" / "Skip the club tonight";
helipad "Head to the helipad" (mandatory, no decline); home "Head over to
Riley's place" (no decline).

## 83 Act II inventory (scenes 38–77) — report only
Wired (node in `GROK_SCENES`): 38 alexa_intro, 39 act2_s039, 40 act2_s040,
41 act2_s041, 42 mirror_gate, 43 act2_s043, 44 act2_s044,
50 amber_lookbook, 52 anya_room, 57 amber_failed, 60 jess_door,
64 sarah_flyers, 65 riley_home(+turnaway), 66 lily_bench, 67 olivia_criticism
(15 of 40; 39/40/41/43/44 wired in batch 3, tasks 116–120). Missing: 45, 46,
47, 48, 49, 51, 53, 54, 55, 56, 58, 59, 61, 62, 63, 68, 69, 70, 71, 72, 73,
74, 75, 76, 77.
Correction (GM task 110): `docs/story-packs/act2_v1_1b/` and
`docs/story-packs/v4.3.3_handoff/` ARE in the repo (remote main); the earlier
claim they were absent was stale (local checkout had not pulled them).
`src/game/act2-v11a.ts` is a story-packs re-export shim, not Act II scene content.

## 84 Endings canon sources (253–255, 288–293) — report only
Correction (GM task 110): `src/game/act9-10.gen.ts` holds verbatim scenes
217–293 (500 lines, parsed from the canon prose doc); they are data-wired,
not yet playable dialogue nodes. No nodes/mappings/loc for 253–255 or
288–293 in LINES/GROK_SCENES yet. What exists: evaluation only —
`selectEnding`, `refuseAlexa`/`sacrificeAlexa`, store `chooseAlexa`;
`endings.data.ts` TRUE_RULE (choiceScenes 253–255, all ≥+320), STAYS_ASLEEP
(replacesScenes 288–293); `endings.canon.gen.ts` CANON_PICKS includes 288
flavors (generated from `/workspace/story-health/wcd-skippable-scenes-and-true-path.md`
§3, per its header). Canon text sources named in-repo: GDD §7.1
(endings.ts/endings.data.ts comments), scene titles in `scenes.gen.ts`
(from WCD_Scene_List_293.txt). Verbatim prose is in `src/game/act9-10.gen.ts`; playable-node wiring is Batch 3 Phase D, not invented prose.

## 85 Dream-floor story beats — report only
Spec: `docs/story-packs/muse_story_pack_v1_1/02_DREAM_FLOORS_STORY_SPEC_v1.md`.
Wired: 38 crossroads (alexa_intro), 42 mirror chamber (mirror_gate), plus
unnumbered moth_gate/factory_quiet/mom_after/alexa_again; dungeon halls/floors
play as combat. Missing story beats: 45–46 (see 87; 39–41 factory
approach/entrance/hallway and 43–44 wired in batch 3, tasks 116–120),
68–77 (Memory Palace return through awakening). Spec issues
still open: Palace 5 floors vs Canon §8 4, Labyrinth boss order, Nightmare
pairing, hall locks tied to legacy `*_room_done`/`mirror_dead`, generic floor
transition lines. Alignment options A/B in the spec need a user/GM ruling.

## 86 Amber pre-83 cleanup — nothing safe to apply outside content
Pack 04 items are all content or pending-user: legacy strip
(amber_2_stood/flirt/person, amber_return — still present in content.ts;
strip is PENDING USER), finish-by days (PENDING USER), ADAPTED wheel/invite/
pop-up lines (pending approval), scene 78 + gate scene 83 unwired. Tasks
71–80 already wired 12/17/28/50/57. No non-content cleanup applied.

## 87 Three skipped beats — audit status
Pack 05 identification stands: scenes 43 (Real Alex prose), 44 (Reality door),
45 (white-light threshold), "probable, not confirmed". Update (batch 3, tasks
119–120): 43/44 are now wired as act2_s043/act2_s044 (identification still
pending confirmation); 45 still missing (no nodes/mappings/loc; 46 awakening
also missing, mom_after is not scene 46).
Canon prose exists per pack 05 (`docs/story-packs/act2_v1_1b/` IS in the repo; correction GM task 110). Needs Gabriel/GM
confirmation of the identification before wiring.

## 88 Old-save turnaway — regression test added
Migration stamps build markers only, grants no affinity/flags; below-gate
Anya/Riley home and Amber/Sarah/Lily/Jess second-date turn away on old saves;
already-attended scenes are never re-gated; permanent turnaway flags verified.

## 89 Audio visibility — implemented in audio.ts
`handleVisibilityChange` wired to `visibilitychange`: hidden pauses music,
ambience, dream layer, footsteps; visible resumes what was playing (tracks
requested while hidden start on return). Tested behaviorally.

## 90 Footsteps indoors — implemented in audio.ts
`footstepsForScene`: `footsteps-concrete` only in bronzeville/city/argyle;
silent in basement/store/theater/laundry/cafe/wells/train/track/edgewater and
dream scenes (catalog has no indoor footstep clip). Tested behaviorally.

## 91 SFX mapping proposals — report only, nothing changed
Current stand-ins in store.ts: dialogue advance `crosswalk-signal-beep`
(0.07/0.15s), choice `atm-beep`, flavor `jazz-sax-stinger`, stat spend
`slot-machine-win`, fight win `stadium-crowd-cheer`, popup `cash-register`/
`blues-guitar-riff`, new game `jazz-sax-stinger`.
Proposals from the 103 (no new files): dialogue advance → keep
`crosswalk-signal-beep` sliced (no soft UI click exists; `atm-beep` is the
only alternative and is already choice) or `elevator-ding` sliced shorter;
stat spend → `cash-register` (spend semantics) freeing `slot-machine-win` for
level-up/results; fight win (dream) → `boxing-bell-ring` or keep crowd cheer
only for stadium-flavored wins, `defeat-stinger` already covers losses;
flavor pick → keep sax stinger (signature). Needs Gabriel's ear before wiring.

## 92 Publish-smoke audio URLs — implemented + verified online
Smoke parses 6 BGM + 103 SFX from audio.ts (offline count check);
`WCD_SMOKE_ONLINE=1` HEADs all 109 (concurrency 8). Verified 2026-12-26:
all 109 returned HTTP 200.

## 93 Gamepad Title/Pause/panels — helper + test, wiring needed
New `src/game/gamepad-nav.ts` (padNavAction/pressedEdges/focusNextIndex/
stickDirection) + tests. Wiring needed in overlay.tsx (other owner): in the
existing pad poll, map edges via padNavAction for title/pause/journal/bonds/
map/phone/dialogue/popup/results and move DOM focus with focusNextIndex;
confirm clicks focused, back reuses existing handlers. Log rules preserved
(A ignored while log open).

## 94 Touch targets — audit test added
Shared Btn min-h-11 (44px), Log 44×44, log close 48×48, tone wheel 56px,
dialogue advance 56px, popup 64/56px, panel tabs 44px; no sized min-h below
11 anywhere in overlay.tsx. Static audit only (no browser binary for layout
measurement at phone sizes).

## 95 Reduce motion — helper + test, wiring needed
New `src/game/reduce-motion.ts` (resolveReduceMotion/motionDuration/
uiTransitionMs) + tests. Already live: settings toggle + OS default,
`html[data-reduce-motion]` CSS, combat phase timing. Wiring needed in
overlay.tsx: dialogue/log/panel transitions through uiTransitionMs.

## 96 package-lock — done
`npm install --package-lock-only --ignore-scripts` → `package-lock.json`
(lockfileVersion 3); `npm ci` should now work.

## 97 npm test suites — done
`npm test` already globs all `scripts/**/*.test.mjs` (diner-mall, story-pack,
Conversation Log, audio included) + app-data/auth; Node's reporter prints
skipped separately from passes. Added explicit `npm run test:game`.

## 98 Headless smoke — script added, browser steps unverified here
`scripts/headless-smoke.mjs` (`npm run smoke:headless`): Playwright path loads
Title → Press start → New game → dialogue prompt → Log, fails on console/page
errors. Playwright Chromium binary is not installed on this VM, so the run
here used the fetch fallback (Title HTML + assets 200) and dialogue/log steps
are UNVERIFIED. Install with `npx playwright install chromium` to enable.

## 99 Perf baseline — docs/perf-baseline.md
Build 11.6 s, .output 6.7 MB, JS ≈2.1 MB, local GET / 0.009–0.095 s warm,
R2 HEAD alex.glb 1.41 s. City FPS not measured (no browser binary).

## 100 README — done
Build tag `rc12-tasks81-100`, build/test/smoke commands, R2 asset layout,
server entry. `src/game/build.ts` BUILD_TAG is `rc12-tasks81-100` (correction GM task 110).
