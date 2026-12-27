# Batch #2 release notes — tasks 101–200 (rc17-tasks181-200)

Build tag `rc17-tasks181-200`. Tests (measured, batch4 task 206 correction):
398 pass / 4 skip / 0 fail script tests + 55/55 TS tests. Anya BT
(`docs/story-packs/anya_pre52_v3_3/tests/anya_pre52_bt.test.mjs`) was
53 pass / 1 fail / 2 todo at `ed5cd7d` (C5 `anya_room_done` dropped by the
shared turn-away helper); batch4 task 202 restored it to 54 pass / 0 fail /
2 todo. tsc clean. Build 7.5 MB,
0 GLBs; VERCEL=1 build 7.5 MB. Online publish smoke pass.

## 181–200
- 181 stub test; 182 endings comments match playable 253–255/288–293.
- 183/193–195 headless script expanded (panel walk, screenshots, network/
  memory, WCD-2780/parks never requested) — browser UNVERIFIED on this VM
  (Chromium launch blocked, no system chrome); fetch fallback passes.
- 184 enemy-phase pacing timers (normal/fast/instant + Fast/Skip) verified in code.
- 185 checkpointSaved = actual autosave write result; foesBroken structured
  `brokenFoes`, no log regex.
- 186 duplicate Journal badge removed. 187 quit confirm shows last-save time.
  188 Pause order Resume/Save/Load/Settings/Journal/Bonds/Quit.
- 189 south-16 camera clearance >=0.30 m at lerp 0.05/0.10/0.18 (test).
- 190 zoom-2 labels are real hood names (no invented Ave/St).
- 191 Phone list signed affinity + unread count. 192 Difficulty preview-only label.
- 196 clean npm ci verified. 197 BUILD_TAG rc17. 198 Vercel build + online smoke.
- 199 perf-baseline + README updated. 200 this file.

## Pre-181 fixes
Home prose corrected (Sarah incl. L3878; Lily L5090–5123; Jess apartment
L6401–6461), 12 v4.3.3 turn-away strings loaded (loc total 621),
`*_home_played` instead of `*_room_done`, in-play Act IX entry (basement
crack after Jess home resolves), scene 66 after 57/64/65 + early chocolate,
dialogue spec through 293, Quiet floor requires mirror_dead.

## Open owner decisions
See docs/pending-gabriel-decisions.md + docs/story-review-queue.md:
Hold On prose, per-woman epilogues, scene 65, ADAPTED lines, finish-by days,
special-ending thresholds, dream floor counts, 43–45 IDs, Gift price
($25 proposal, not wired), home-gate wheels/pop-ups, Acts III–VIII wiring.

## Batch #4 tasks 201–300 (rc22-tasks281-300)

Build tag `rc22-tasks281-300`. Slices: 201-220 turn-away/home-pass fixes +
Act III 78-84; 221-240 Act III remainder (89/90 GAP); 241-260 Act IV +
Act V 120-135; 261-280 Act V remainder + Acts VI-VII, legacy home-pass
guard; 281-300 bug281-286 gate/speaker fixes + Act VIII 191-216 wired
verbatim (`act8.gen.ts`, 25 chains / 217 lines; 208/209 shared, 209 GAP;
192 placed in scene-number order), Act IX entry moved to after scene 216
(legacy bridge is re-entry only for saves that already started Act IX —
no Act VIII skip for new saves), journal/bonds for Act VIII,
conversation-log headers, save round-trip, mandatory-chain graph test,
`scripts/release-check.mjs` (GM298; `--run` executes tsc, npm test,
cloudflare_pages build, publish smoke, Anya BT, Riley BT, lock
regression, then checks .output < 10 MB and 0 GLBs), manifest wired
column regenerated from GROK_SCENES (GDD vs batch3 act-range discrepancy
flagged in `docs/act3-8-manifest.md`, not resolved).

GAP scenes left unwired (shared unmarked prose sections, one chain on the
first scene, no duplicated lines): 89, 90, 151, 154, 171, 172, 179, 183,
186, 188, 190, 209. Olivia 205/206 turn-away text exists in the v4.3.3 pack
(LOC_S205_*, ADAPTED, pending approval) and was not wired; both scenes play verbatim in order until Story Editor
rules. Unassigned prose L7499-L7576, L7621, L7627-L7765 stays unwired.
Detail: `docs/story-review-queue.md` Act VIII section.

Measured at rc22 (GM298 `node scripts/release-check.mjs --run`, all steps
passed): tsc clean; npm test 453 pass / 4 skip / 0 fail script tests +
55/55 TS tests; cloudflare_pages build `.output` 8.11 MB, 0 GLBs;
publish smoke pass; Anya BT 54 pass / 0 fail / 2 todo; Riley BT 37/37;
lock regression 9/9.

## Batch #5 tasks 301–320 (rc23-tasks301-320)

Build tag `rc23-tasks301-320`. Acts III–VIII story triggers moved from the
basement generic `Scene N` prompts to their canon places
(`src/game/scene-places.ts`; inventory `docs/scene-trigger-inventory.md`):
123 generic triggers, 90 moved, 18 canon-basement, 15 basement-fallback;
Act IV 101–119 + nightmares at the dream crossroads; gates unchanged,
labels are canon title + scene number; a live story trigger opens its
non-rank city door. Playthrough/legacy/mid-dialogue-save/Act IX bridge
tests added. Story dedupe: speaker fixes 203 L7600, 212 L7990, 98 L3968
(Voice, GAP logged), 131 L4997; Lily turn-away sets
`act5_s136_skipped`/`act5_s137_skipped`; scene 66 shortcuts deferred with
reason in `docs/story-review-queue.md`. Olivia `LOC_S205_*` are ADAPTED
pending approval and remain unwired.
Measured at rc23 (GM320, bot-measured): tsc clean; npm test 463 pass /
4 skip / 0 fail script tests + 55/55 TS tests (the 4 skips are
local-GLB-absent cases; on a VM with the GLBs they pass, 467/0/0);
cloudflare_pages build `.output` 8,114,645 bytes, 0 GLBs; Anya BT
54 pass / 0 fail / 2 todo; Riley BT 37/37; dec19 locks 9/9.

## Pre-321 blockers + Batch #5 tasks 321–340 (rc24-tasks321-340)

Build tag `rc24-tasks321-340`. Pre-321 Story blockers cleared: all 47
v4.3.3 later-gate LOC keys ported verbatim (Act VIII ADAPTED turn-away
lines data-only, not displayed pending Gabriel approval); Act VIII
repair/home gates live with turn-away flags/skip sets and pass flags;
Act IX entry after Lily 214 turn-away plus mid-Act IX/X resume
triggers; Scene 66 shortcuts removed; shared Act IV–V sections
collapsed to one chain each (covers/GAP, zero duplicated lines);
PostWheelText paginated; Scene 52 source duplicate logged with
dedupePost kept; manifest/inventory synced (108 triggers, 78 moved,
18 canon-basement, 12 basement-fallback). GM321–340: active-scene
resolver drives objective, waking-map pin, minimap compass pointer,
and Journal current-objective line; day/sleep/energy/burnout
guardrails; phone history + unread-on-open persistence; Conversation
Log headers/cap; act titles incl. GAP-covered chains; Bonds/Journal
ordering; no trigger live in two locations. GAP scenes now: 89, 90,
102, 104, 106–109, 111, 112, 117–119, 127, 151, 154, 161, 163, 164,
171, 172, 179, 183, 186, 188, 190, 209.
Measured at rc24: tsc clean; npm test 481 pass / 0 skip / 0 fail script
tests + 55/55 TS tests on this VM (local GLBs present; bot environment
expected 477 pass / 4 skip / 0 fail + 55/55); cloudflare_pages build
`dist` 8,190,393 bytes, 0 GLBs, rc24 tag baked in; publish smoke all
checks pass; Anya BT 54 pass / 0 fail / 2 todo; Riley BT 37/37;
dec19 locks 9/9. Browser/FPS/screenshot QA not run (VM Chromium).

## Bug Triage 341–349 + Batch #5 tasks 341–360 (rc25-tasks341-360)

Build tag `rc25-tasks341-360`. Bug Triage fixes first: collapsed-chain
legacy mid-group saves replay the remaining covered prose while
post-rc24 completions carry a `collapsed_sNNN_done` stamp and never
replay (BT341; earlier already-collapsed chains keep chain-done as
completion); Hold On scene 255 skipped resolves the Act IX/X resume
chain so 256 opens and 255 never replays (BT342); legacy Act IX/X
saves already started resume without 189/216, not-started stays
blocked (BT343); a door opened only by a live story trigger no longer
offers an unmet resident's first date/room/gig meeting (BT344); home
gates 83/93/134/166 count in `storyTriggerLiveIn` (BT345); scene 191
accepts `act7_s190_done` (BT346); release-check counts mp3/wav/ogg
alongside GLBs, fails on any in the output, and runs `check:auth`
(BT347); Journal notes include scenes 217–293 (BT348); SCENE_WHO
co-owners 204 Amber+Riley, 210 Riley+Anya, 211 Riley+Anya+Amber
(BT349). GM341–360 regression coverage: enemy-phase input lock
release (normal/fast/instant/Skip/Close/leaving floor), fixed turn
order (Alex first, SPD never reorders), status expiry and no status
persisting across floors, Factory F4 three Mirror Selves + F5 Real
Alex, brokenFoes reset/Results per floor, defeat never writes
Autosave and floor/hall checkpoints only when autosave is on,
equip/unequip stats + save/load, inventory consume/zero/full HP-DE,
Dreamstone exit refused while an enemy is on Alex, Results
`checkpointSaved` actual (floor-clear Results precede the stairs
checkpoint, so false; hall clear reflects the write; defeat false),
Pause order + unsaved-progress confirm, slot restore exact,
corrupt/missing slot rejected without wiping others, text
scale/reduce-motion persistence (reduce-motion shortens enemy pacing
only), gamepad mapping (mocked pad), BGM/SFX catalog completeness
with pending SFX swaps still unapplied, Conversation Log/Phone no
duplicate audio loops, camera south-16 clearance at lerp
0.05/0.10/0.18 plus a basement interior case, city-map zoom-2 real
neighborhood labels. Source fixes beyond Bug Triage: Alex status
effects clear on the next floor (GM343), dream food refuses at full
HP+DE without consuming (GM348), and the phase-input lock resets on
load/new/continue/title/Close/leaving the floor (GM341). Bug Triage
351–360 (separate numbering: landscape/portrait HUD screenshots,
audio error/concurrency/visibility/fade, gamepad scope, constant
dedupe, /bronzeville 404) deferred except overlaps covered above.
Gabriel-gated items untouched: Gift price, Scene 65, Hold On prose,
epilogues, Dreamstone heal/exitMidFight, ADAPTED lines, GAP scenes.
Measured at rc25: tsc clean; new slice file 27/27; npm test 508 pass /
0 skip / 0 fail script tests + 55/55 TS tests on this VM (local GLBs
present; bot environment expected 504 pass / 4 skip / 0 fail + 55/55);
cloudflare_pages build `dist` 8,194,409 bytes, 0 GLBs, 0 mp3/wav/ogg,
rc25 tag baked in; publish smoke all checks pass; Anya BT 54 pass /
0 fail / 2 todo; Riley BT 37/37; dec19 locks 9/9. `npm run check:auth`
(BT347 release step) currently fails at local HEAD before running:
`scripts/check-auth-invariant.mjs` imports missing
`scripts/app-env-plugin.mjs` (pre-existing, not part of this slice).
Browser/FPS/screenshot QA not run (VM Chromium).

## Gabriel approvals 2026-12-26 + Batch #5 tasks 361–380 (rc26-tasks361-380)

Build tag `rc26-tasks361-380`. Approvals recorded in
`docs/gabriel-approvals-20261226.md`: scene 65 Riley home pass chain,
Alexa Hold On prose (`act9_hold_on_1..5`), short epilogues (21 per-woman +
SIGMA/LONER/LOSER; TRUE keeps canon finale), ADAPTED Olivia LOC_S205
turn-away display, GAP approximate splits documented (reachability report
`scripts/reachability-report.mjs`: 263 wired / 25 GAP-covered / 2 GAP
shared-prose unwired / 3 documented unwired / 0 unreachable of 293),
thresholds TRUE +320 / Good +290 / Bad -150 kept, legacy padding stripped
(amber_2_*/lily_2_*/olivia_2_* beats, amber_return/lily_return/olivia_room
triggers; normalize clears pending flags), generous finish-by (+21 grace
days), gifts catalogue 16 items $25-$150, 1 per woman per 5 days, +5
affinity, Bonds-panel wiring. Pre-361 blocker fixed: `npm run check:auth`
loads again (`scripts/app-env-plugin.mjs` restored, `with-app-env.mjs`
exports restored, plugin wired in vite.config). Alex shoulder R2 swap
approved but pending upload (no safe R2 write route in repo; local GLBs
exist). E2E suite `scripts/batch5-tasks361-380.test.mjs` covers happy
path, four turn-aways, all-turned-away to 217, Let her go / Hold on
finales, pre-finale playEnding, legacy migration, reachability/GAP,
verbatim/no-invention guards, ADAPTED display, dec19 locks, owner
decisions, gifts, check:auth, determinism. Measured at rc26: tsc clean; new slice file 16/16; npm test 524 pass /
0 skip / 0 fail script tests + 55/55 TS tests; cloudflare_pages build
`dist` 8,213,613 bytes, 0 GLBs, rc26 tag baked in; default build +
publish smoke all checks pass; check:auth exit 0 against the dev server
(/__app-env served), exit 2 indeterminate with no dev server. Browser/FPS/screenshot QA not run (no live browser in
this environment).
