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
Measured at rc24: tsc clean; npm test 477 pass / 4 skip / 0 fail script
tests + 55/55 TS tests (clean-box count; with local GLBs present the
4 GLB tests also pass, 481 pass / 0 skip); cloudflare_pages build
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
Measured at rc25: tsc clean; new slice file 27/27; npm test 504 pass /
4 skip / 0 fail script tests + 55/55 TS tests (clean-box count; with
local GLBs present the 4 GLB tests also pass, 508 pass / 0 skip);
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
decisions, gifts, check:auth, determinism. Measured at rc26: tsc clean; new slice file 16/16; npm test 520 pass /
4 skip / 0 fail script tests + 55/55 TS tests (clean-box count; with
local GLBs present the 4 GLB tests also pass, 524 pass / 0 skip); cloudflare_pages build
`dist` 8,213,613 bytes, 0 GLBs, rc26 tag baked in; default build +
publish smoke all checks pass; check:auth exit 0 against the dev server
(/__app-env served), exit 2 indeterminate with no dev server. Browser/FPS/screenshot QA not run (no live browser in
this environment).

## Batch #5 tasks 381–400 (rc27-tasks381-400)

Build tag `rc27-tasks381-400`. Budgets, release gate, docs: bundle budget
test (.output/dist under 10 MB, 0 GLBs, 0 audio; GM381), R2 budget test
(only catalogued asset URLs — active-assets manifest + WCD_ASSETS + audio
catalogue + documented exceptions; `PARKS_SAMPLE_ON = false` in both
modules, WCD-2780 unwired with null URL/sha; GM382), release-check exact
counts (script and TS blocks parsed and printed separately, never merged;
GM383), pack-suite failure gate with Anya todo reported separately
(GM384), build-warning baseline (chunk-size warning baselined, any new
warning fails; GM385), Node perf baseline in `docs/perf-baseline.md`
(content load + story-graph walk, marked not FPS; GM386), late-game save
size budget (< 256 KB serialized, slot round-trip; GM387), consolidated
story review-queue open index with scene numbers (GM388), act3-8 manifest
Wired-column sync test vs GROK_SCENES (139 rows; GM389), README build tag
+ test commands incl. release-check (GM390). Error handling/input/
accessibility/regression: missing dialogue node logs a diagnostic and
shows no raw node id (GM393), failed optional GLB loads keep the plain
fallback block (GM394), keyboard panel shortcuts (panel binds + panel
tab keys) do not fire while a confirm alertdialog is open (GM395),
story trigger labels carry canon location titles, never generic
`Scene N` (GM396), Conversation Log/Journal/Bonds/Phone/Map open+close
without changing story flags (GM397), ending tally inputs survive
save/load through the finale (GM398). Gift cooldown tests from rc26
verified present (1 gift per woman per 5 days, $25-$150, +5).
Measured at rc27: tsc clean; new slice file 18/18; npm test 538 pass /
4 skip / 0 fail script tests + 55/55 TS tests (clean-box count; with
local GLBs present the 4 GLB tests also pass, 542 pass / 0 skip); cloudflare_pages build
`dist` 8,214,224 bytes and `.output` 8,264,905 bytes, 0 GLBs, 0 mp3/wav/ogg in either, rc27 tag baked in both;
publish smoke all checks pass; Anya BT 54 pass / 0 fail / 2 todo;
Riley BT 37/37; dec19 locks 9/9; release-check --run all steps passed
with exact counts (check:auth indeterminate exit 2 with no dev server,
reported not failed; diverged exit 1 still fails). Pre-381 fix: Anya BT
(50 pass / 4 fail) and Riley BT (36/1) deadline-expiry expectations
updated to the approved generous finish-by effective days
(authored + 21 grace), restoring 54/0/2-todo and 37/37. Browser/FPS/screenshot QA not run (no live browser
in this environment).
Remaining GAP scenes (27): 89, 90, 102, 104, 106, 107, 108, 109, 111,
112, 117, 118, 119, 127, 151, 154, 161, 163, 164, 171, 172, 179, 183,
186, 188, 190, 209 (25 covered by collapsed chains with approved
approximate splits; 89/90 shared-prose unwired; documented unwired
24, 35, 37). Remaining owner decisions: invite-label stubs, Dream Floor
conflicts + Dreamstones, scenes 43-45 identification, T2 armor /
Confusion, Task 91 SFX swaps, special-ending thresholds + difficulty
preview, parents' house interior, Alex shoulder R2 upload, diner-mall
layout / taxi fare / L station / zoom-1 hub / travel slots — see
`docs/pending-gabriel-decisions.md` and the GM388 index in
`docs/story-review-queue.md`.

## Batch #6 tasks 401–420 (rc28-tasks401-420)

Build tag `rc28-tasks401-420`. Slice 1 of batch6 (GM401-500), deduped
against story-batch5 Section A and bug-401-500 overlaps (story A6-A9 =
GM404/405/407 + unmet-woman guard; bug #404 = GM404/405, #406 = GM407 +
unmet guard, #424 = GM409/410/412 gift unit tests — each done once).
GM401: interior/basement story pointer (`interiorStoryPointer` in
`logic.ts`, chip in `overlay.tsx` WakingMinimap) when the active trigger
is in the current interior — cafe/wells/laundry/track/basement tested,
same `activeStoryScene` resolver as objective/map/Journal. GM402-405:
rc24-rc27 headlines corrected to clean-box counts (477/4, 504/4, 520/4,
538/4 pass/skip, 0 fail, + 55/55 TS), with-GLB counts kept secondary.
GM406: happy-path simulation now plays wired Acts I-II scenes 1-77 from
`newGame()` (documented unwired 24/35/37 excluded; scene 65 plays the
approved `riley_home_2..4` pass chain) before Act III scene 78; no
`act2_s077_done` preset. GM407-419: Bonds shows all 16 gifts (scrollable,
favorites first); gifts refused to unmet women (`tally.firstMet` /
`met_<id>` / legacy `gift_given_<id>`), unknown gift/woman refused
without mutation; cooldown day+4 refused / day+5 allowed, per woman
never global (Gabriel approval: $25+ variety catalogue $25-$150, 1 per
woman per 5 days, +5 affinity, favorites display/sort only, no favorite
bonus); wallet exact-price/one-short, normalize/legacy/round-trip,
button disabled-with-reason, order and price-label tests in
`scripts/batch6-tasks401-420.test.mjs` (10/10).
Measured at rc28: tsc clean; new slice file 10/10; npm test 548 pass /
4 skip / 0 fail script tests + 55/55 TS tests (clean-box count; with
local GLBs present the 4 GLB tests also pass, 552 pass / 0 skip);
build exit 0, `.output` 8,269,311 bytes and `dist` 8,218,630 bytes,
0 GLBs, 0 mp3/wav/ogg in either, rc28 tag baked in; Anya BT 54 pass /
0 fail / 2 todo; Riley BT 37/37; dec19 locks 9/9;
`release-check.mjs --run` all steps passed with exact counts
(check:auth indeterminate exit 2 with no dev server, reported not
failed). Browser/FPS/screenshot QA not run (no live browser in this
environment); interior pointer verified by unit tests + source, not
screenshot. Alex shoulder R2 upload still pending (approval 15, no
upload route in repo); GAP/unwired scenes and remaining owner decisions
unchanged from rc27.

## Batch #6 tasks 421–440 (rc29-tasks421-440)
Build tag `rc29-tasks421-440`. Slice 2 endings/epilogues/gallery/reset
(`scripts/batch6-tasks421-440.test.mjs`, 13/13) + bug421 gift-met fix
(legacy date/room flags, rank, numbered owned scene e.g. Scene 78 count
as met; fresh save still refused; affinity alone does not count).
Measured at rc29: tsc clean; npm test 561 pass / 4 skip / 0 fail script
tests + 55/55 TS (clean-box; with local GLBs 565 pass / 0 skip);
Cloudflare build dist 8,219,672 bytes, 0 GLBs/audio; Anya BT 54/0/2
todo; Riley 37/37; locks 9/9; release-check --run all steps passed.
Browser/FPS/screenshot QA not run. Alex shoulder R2 upload pending.

## Batch #6 tasks 441–460 (rc30-tasks441-460)
Build tag `rc30-tasks441-460`. Slice 3 world/interiors/doors/map/pointer
agreement (`scripts/batch6-tasks441-460.test.mjs`) + Bug Triage 441–460:
gift-met in-person only (Scene 48 Alex-alone and Olivia 67 phone excluded;
61/75/78 and six Act II in-person done flags count; affinity alone never),
runChoice missing-node guard, release-check both npm-test summary blocks
+ required `.output` + Vite-only warning scan, PanelShell confirm-open
document-wide alertdialog selector, Scene 65 pass-chain and Hold On
prose resume after reload (BT342: 255 skipped, never replayed), HUD
short-landscape minimap/stick shrink and portrait label wrap +
Talk/Next phase/Pause right rail, audio error log / one-shot cap+reuse /
visibility resume / hidden no-op / crossfade pause preservation,
gamepad D-pad panel scope, HOTDOG_2780_SLOT/PARKS_SAMPLE_ON dedupe
(false/unplaced), /bronzeville 404 on non-loopback hosts,
migrateAct1V42b marker in normalizeSave (zero affinity change).
Bug449: rc24 collapsed-chain saves are indistinguishable from legacy
partial saves (identical flags: chain done, last covered not done, no
completion stamp, nothing later), so normalizeSave keeps replaying the
chain rather than risk losing legacy covered prose — documented for
Gabriel, no behavior change. Alex shoulder R2 upload still pending
(approval 15, not uploaded). Measured at rc30: tsc clean; new slice file 36/36; npm test 597 pass /
4 skip / 0 fail script tests (clean-box) + 55/55 TS (with-GLB local
count 601 pass / 0 skip / 0 fail, parenthetical only); Cloudflare build dist 8,228,189 bytes and
.output 8,278,848 bytes, 0 GLBs, 0 mp3/wav/ogg in either; Anya BT
54 pass / 0 fail / 2 todo; Riley BT 37/37; dec19 locks 9/9;
release-check --run all steps passed (check:auth indeterminate exit 2).
Bug450/451 HUD fixes are UNVERIFIED by screenshot: headless Chromium
(/opt/meta-chromium/chrome via Playwright) fails to launch in this
environment ("Target page, context or browser has been closed"), so
844x390 / 390x844 screenshots could not be taken; verified by unit
tests + CSS/source only.

## Batch #7 tasks 461–480 (rc31-tasks461-480)
Build tag `rc31-tasks461-480`. Bug Triage 461-480 + GM batch 7
verification (`scripts/batch7-tasks461-480.test.mjs`, deduped):
portrait HUD duplicate Pause/Next phase removed (status-card
Menu/Pass hour dropped; right-rail Talk/Next phase/Pause only;
Dream Energy bar now shows at every width), dungeon/crossroads map
panels gamepad-scoped (`padScope="map"` -> `data-pad-scope="map"`),
/bronzeville server 404 on non-loopback hosts (request middleware
`src/start.ts` + pure `bronzevilleServer404` gate; loopback dev and
the client "Not available." fallback unchanged), Dreamage gear shop
(`src/game/shops.ts` DREAMAGE_SHOP from GEAR + pure `buyGear`
refusing short wallet / already-owned / unknown without mutation;
not wired into the world), CI workflow held: no workflows permission
(`.github/workflows/ci.yml` absent on the clean-box export; the bug466
test skips only when the file is absent, task 501), corrupt-save recovery in `normalizeSave` (null/missing/
corrupt flags, affinity, journal, spent/bonus, gear, dreamRun,
ranks/promises recover instead of throwing), and verification
sweeps: gifts ±500 clamp / exact money / per-woman day / unknown
unmutated / gift-then-gift same day, furthestScene/actTitle and
storySceneIndex/save labels Acts VIII-X, save-slot
QuotaExceededError/malformed JSON, conversation-log 200 cap and
phone exclusion, sceneHeader sweep 78-293, bonds/journal order and
home gates passed vs turned-away plus gate after reload, affinity
rounding/clamp/HUD bounds, all 25 endings/epilogues, Hold On
toll-once + journal wipe, Let Her Go/Refuse/Sacrifice,
normalizeTally no double-count, gallery/ending reset clearing
seen flags/journal/epilogue card, phone 7 contacts + unread dot,
map district pin gating (6 locked fresh), bed-only sleep + pass
hour + sleep/DE HUD, dialogue validateScene/capDelta sweep across
dialogue.gen with toast agreement. Story Editor: Alex's "cute mess"
flirt line to Lily reworded ("You're a mess I don't mind, though.")
— Alex never calls a woman cute; the other flagged blocker phrases
("for him to notice", "you look cute", "first time you have
noticed") and the act8/act6 voice warnings do not exist in the
tracked code under those names/lines (act1.ts/act2.ts/act6-nodes.ts/
act8-nodes.ts are not in this repo; equivalents are content.ts and
the verbatim-canon .gen.ts files, left untouched), so no further
prose edit was made. Bug464: Act I v4.2b migration NOT applied —
conflict recorded in `docs/story-review-queue.md` (lockout replies
and `riley_cold` still live); marker-only `act1_v42b_build` kept,
zero affinity change. Gabriel approvals stand: gifts $25-$150,
1 per woman per 5 days, +5 affinity; TRUE >= +320 / Good >= +290 /
Bad <= -150; PARKS_SAMPLE_ON=false; WCD-2780 held/unplaced; Alex
shoulder R2 upload still pending (approval 15).
Measured at rc31 (clean-box at 343677a, corrected task 504): tsc
clean; new slice file 26/26; npm test 622 pass / 4 skip / 1 fail
script tests (bug466 CI workflow ENOENT; the TS block did not run
under npm test, direct run 55/55); Anya BT 54 pass / 0 fail / 2 todo;
Riley BT 37/37; dec19 locks 9/9; release-check --run did not pass
while the CI test failed (check:auth indeterminate exit 2). Live
server check: GET / 200, GET /bronzeville 200 on loopback and 404
with a non-loopback Host header.
Bug461 portrait HUD is UNVERIFIED by screenshot (headless Chromium
launch still blocked in this environment); verified by unit/source
tests only, same as Bug450/451 at rc30.

## Batch #6 tasks 481–500 (rc32-tasks481-500)
Build tag `rc32-tasks481-500`. GM batch 6 slice 5 hygiene, save
resilience, docs, and gold-master gate
(`scripts/batch6-tasks481-500.test.mjs`, deduped against earlier
slices; audit `docs/batch6-tasks481-500-audit.md` for tasks
481/482/498/500): unused-export audit of `gifts.ts`/`endings.ts`/
`scene-places.ts` (14 of 57 exports unused externally, all used
in-file, none deleted), duplicate user-facing string audit (3 overlay
literals quoted verbatim in tracked docs, listed only), corrupt slot
JSON and missing slot data rejected as damaged without wiping other
slots, `normalizeSave` on empty/partial/extra-key saves without
throwing and keeping story flags, late-game save under the documented
256 KB budget with slot reload, save/load round trip restoring scene,
flags, affinity, gear, bag, tally, and `giftLastDay`, `.output`/`dist`
under 10 MB with 0 GLBs and 0 mp3/wav/ogg, built bundles referencing
only the catalogued R2 base, release-check exact script/TS/Anya/Riley/
lock counts with Anya todo separate, release-check failing on
pack-suite failure and real auth divergence while no-dev-server
check:auth exit 2 is reported, build warnings beyond baseline failing
the gate, perf baseline remeasured and kept marked Node timings not
FPS, GM388 open index aligned with the 27 GAP scenes, act3-8 manifest
Wired column in sync with `GROK_SCENES`, README build tag +
release-check command, and Conversation Log/Journal/Bonds/Phone/Map
open/close without changing story flags. Remaining GAP scenes (27):
89, 90, 102, 104, 106, 107, 108, 109, 111, 112, 117, 118, 119, 127, 151, 154, 161, 163, 164, 171, 172, 179, 183, 186, 188, 190, 209. Documented unwired: 24, 35, 37. Owner decisions still open and
undecided (audit task 498): invite labels, Dream Floor conflicts,
scenes 43-45, T2 armor / Confusion, SFX swaps, special-ending
thresholds, difficulty preview, parents' house, Alex shoulder upload.
Gabriel approvals stand: gifts $25-$150, 1 per woman per 5 days, +5
affinity; TRUE >= +320 / Good >= +290 / Bad <= -150;
PARKS_SAMPLE_ON=false; WCD-2780 held/unplaced; Alex shoulder R2 upload
still pending (approval 15). Task 500: committed locally only, not
pushed by this slice.
Measured at rc32 (clean-box at 41e5092, corrected task 505): tsc
clean; new slice file 20/20; npm test 642 pass / 4 skip / 1 fail
script tests (bug466 CI workflow ENOENT; TS block did not run under
npm test, direct run 55/55); Cloudflare build dist 8,236,713 bytes
and .output 8,291,468 bytes, 0 GLBs, 0 mp3/wav/ogg in either, rc32
tag baked in; Anya BT 54 pass / 0 fail / 2 todo; Riley BT 37/37;
dec19 locks 9/9; release-check --run exit 1 at the npm test step
(CI failure recorded, not "all steps passed"; check:auth
indeterminate exit 2, no dev server); online publish smoke
(WCD_SMOKE_ONLINE=1) all checks pass, all 109 BGM/SFX R2 URLs
HEAD 200 plus model/art/manifest samples.

## Batch #7 tasks 501–520 (rc33-tasks501-520)
Build tag `rc33-tasks501-520`. Batch 7 slice 1 (deduped with story-batch6 501/519 and bug-501-600 501-506): CI test skips only when `.github/workflows/ci.yml` is absent ("workflow held: no workflows permission"), rc30/rc31/rc32 doc counts corrected above, `/bronzeville` server 404 case-insensitive, `normalizeSave` corrupt-bag drop + non-finite scalar coercion, `buyGear` non-finite wallet refusal, `dist/`+`.wrangler/` gitignored, scenes 89/90 wired verbatim L3737-L3767 at the approved split ~L3752 (play order 88 -> 89 -> 90 -> 91, GAP records moved for 89/90 only, legacy past-91 saves stamp 89/90), played-state tests 513-517 in `scripts/batch7-tasks501-520.test.mjs`. Gabriel approvals stand: gifts $25-$150, 1 per woman per 5 days, +5; TRUE >= +320 / Good >= +290 / Bad <= -150; PARKS_SAMPLE_ON=false; WCD-2780 held/unplaced; pending Gabriel decisions untouched; Alex shoulder R2 upload still pending, no upload.
Measured at rc33: tsc clean; new slice 14/14; npm test clean-box 656 pass / 5 skip / 0 fail script tests (4 GLB + bug466 CI absent) + 55/55 TS, both blocks (local with GLBs + CI file present: 661 pass / 0 skip / 0 fail + 55/55); Cloudflare dist 8,237,470 bytes, .output 8,287,701 bytes, 0 GLB/audio in either, rc33 tag baked in; Anya BT 54 pass / 0 fail / 2 todo; Riley BT 37/37; dec19 locks 9/9; release-check --run exit 0, all steps passed (check:auth indeterminate exit 2, no dev server — reported, not failed). Scenes 89/90 wired; remaining GAP scenes (25): 102, 104, 106, 107, 108, 109, 111, 112, 117, 118, 119, 127, 151, 154, 161, 163, 164, 171, 172, 179, 183, 186, 188, 190, 209. Documented unwired: 24, 35, 37. Pending Gabriel decisions, WCD-2780, and PARKS_SAMPLE_ON unchanged. Committed locally only, not pushed by this slice.

## Batch #7 tasks 521–540 (rc34-tasks521-540)
Build tag `rc34-tasks521-540`. Batch 7 slice 2 (deduped across GM
batch7 521-540, story-batch6 521-540, bug-521-540; bug528=GM538,
bug539=GM543/544, bug540=GM554): bug521-526 corrupt-save fixes
(combat/phoneChoices/mark/avoidCount/ranks/ward, legacy 89/90
Journal `*_legacy_skip`, stale 89/90 record corrected — wired rc33 under the
Gabriel-approved GAP split ~L3752), dialogue graph 0 broken /
documented orphans only / 0 empty lines, Conversation Log L1-L8 +
cap 200, wheel SCORE_SET permutation + toast agreement, home gates
and scene 65/Hold On after reload, Act II 411 + Acts IX-X 500
verbatim guards, encoding/whitespace/LOC guards (2 verbatim
trailing spaces in prose source kept), unnumbered passages unwired,
carried bug527-540 pure helpers incl. unwired sellGear/equipGear,
sim-t2 report-only (full run 7 finite JSON rows). Gabriel approvals
stand: gifts $25-$150, 1 per woman per 5 days, +5; TRUE >= +320 /
Good >= +290 / Bad <= -150; PARKS_SAMPLE_ON=false; WCD-2780
held/unplaced; pending Gabriel decisions untouched; Alex shoulder
R2 upload still pending, no upload. Live site not verified.
Measured at rc34: tsc clean; new slice 31/31; npm test clean-box
687 pass / 5 skip / 0 fail script tests (4 GLB + bug466 CI absent)
+ 55/55 TS, both blocks (local 692/0/0 + 55/55); Cloudflare dist
8,239,534 bytes, .output 8,289,765 bytes, 0 GLB/audio in either,
rc34 tag baked in; Anya BT 54 pass / 0 fail / 2 todo; Riley BT
37/37; dec19 locks 9/9; release-check --run exit 0, all steps
passed (check:auth indeterminate exit 2, no dev server — reported,
not failed). Scenes 89/90 wired; remaining GAP scenes (25): 102,
104, 106, 107, 108, 109, 111, 112, 117, 118, 119, 127, 151, 154,
161, 163, 164, 171, 172, 179, 183, 186, 188, 190, 209. Documented
unwired: 24, 35, 37.

## Batch #7 tasks 541–560 (rc35-tasks541-560)
Build tag `rc35-tasks541-560`. Batch 7 slice 3 (economy/shops/inventory/equipment/stats, tasks 541-560 in `scripts/batch7-tasks541-560.test.mjs`) plus pre-541 blockers: played scene chain 88->101,103 sequential through the store (97 before 98, 91->92 live, GAP 102/104 covered by collapsed 101/103, no node; no "Open envelope" label in repo), legacy gap saves stamp done + `*_legacy_skip` (89/90/91/92/93/94/95-101/103/105/110/113-116, Journal no Finished for unplayed, turn-away resolution kept), approvals doc item 5 records 89/90 wired rc33 under the Gabriel-approved GAP split ~L3752 with wiring directed by batch7 509-511 (no separate wiring approval claimed; rc34 overclaim phrasing removed), corrupt-save `dreamPool`/`spent`/`bonus`/`drive` sanitize + combat `pde`/`pdemax`/`round` defaults. Slice 3: shop buy exact/refusals unwired, pure unwired sellGear/equipGear/unequipGear, money/energy floors, gifts 16 x $25-$150 +5 1/woman/5days, clerk shift +$48/one slot + SIGMA unreachable (K51 not ported), waitHour/sleep bed-only/burnout, T1 round-half-up (defeat/Guard round-down), spear/gloves Body + max HP 200, T2 sim report-only finite (7 rows, small-N in-suite), bag/wallet separation, DE clamp/chocolate note, level/results non-negative, inventory save/load. Gabriel approvals stand: gifts $25-$150, 1 per woman per 5 days, +5; TRUE >= +320 / Good >= +290 / Bad <= -150; PARKS_SAMPLE_ON=false; WCD-2780 held/unplaced; pending Gabriel decisions untouched; Alex shoulder R2 upload still pending, no upload. Browser QA not run; live site not re-verified.
Measured at rc35: tsc clean; new slice 26/26; npm test clean-box 713 pass / 5 skip / 0 fail script tests (4 GLB + bug466 CI absent; derived from local 718/0/0 minus those 5) + 55/55 TS, both blocks; Cloudflare dist 8,241,914 bytes, .output 8,292,145 bytes, 0 GLB/audio in either, rc35 tag baked in; Anya BT 54 pass / 0 fail / 2 todo; Riley BT 37/37; dec19 locks 9/9; release-check --run exit 0, all steps passed (check:auth indeterminate exit 2, no dev server — reported, not failed). Remaining GAP scenes (25): 102, 104, 106, 107, 108, 109, 111, 112, 117, 118, 119, 127, 151, 154, 161, 163, 164, 171, 172, 179, 183, 186, 188, 190, 209. Documented unwired: 24, 35, 37.

## Batch #7 tasks 561–580 (rc36-tasks561-580)
Build tag `rc36-tasks561-580`. Batch 7 slice 4 (save/load migration, multi-slot isolation, fuzzing, SSR smoke, tasks 561-580 in `scripts/batch7-tasks561-580.test.mjs`): migration matrix porch1/act1/act2 + rc20-rc31 era shapes (no save fixture files in repo) through normalizeSave, flags kept, affinity migrated once; pre-gate turn-away global across Anya/Riley/Amber/Sarah/Lily/Jess/Olivia, no grandfathering; migrateRunHp HP <= sheet max (200 fresh, corrupt hpBasis HP clamped — the one code fix this slice) + migrateWillpower no spent points lost; normalizeTally partial init, no double-count; slots 1/2/3/auto isolation (overwrite 2 byte-identical others), delete + Continue newest remaining, damaged slot never Continue target; fuzz all 35 top-level Save fields x null/string/number/array/wrong-object (normalizeSave + bagQty/buyGear/waitHour no throw) and truncated/empty/non-object slot payloads; extra keys survive; late-game <256KB round-trip incl giftLastDay; quota writeSlot failure leaves existing slot byte-identical; server smoke GET / 200 title/no-GLB, /bronzeville variants 404 non-loopback / 200 loopback, favicon/manifest/robots 200, unknown 404, no unhandledRejection (skips pre-build when .output absent); v1 affinity to -500..+500 once, v2 not again; Conversation Log absent from written slot. Gabriel approvals stand: gifts $25-$150, 1 per woman per 5 days, +5; TRUE >= +320 / Good >= +290 / Bad <= -150; PARKS_SAMPLE_ON=false; WCD-2780 held/unplaced; pending Gabriel decisions untouched; Alex shoulder R2 upload still pending, no upload; scenes 89/90 wired at approved GAP split; sellGear/equipGear pure unwired; T2 report-only. Browser QA not run; live site not re-verified.
Measured at rc36: tsc clean; new slice 16/16 local; npm test clean-box 728 pass / 6 skip / 0 fail script tests (4 GLB + bug466 CI absent + server .output absent pre-build; derived from local 734/0/0 minus those 6) + 55/55 TS, both blocks; Cloudflare dist 8,242,109 bytes, .output 8,292,340 bytes, 0 GLB/audio in either, rc36 tag baked in; Anya BT 54 pass / 0 fail / 2 todo; Riley BT 37/37; dec19 locks 9/9; release-check --run exit 0, all steps passed (check:auth indeterminate exit 2, no dev server — reported, not failed). Remaining GAP scenes (25): 102, 104, 106, 107, 108, 109, 111, 112, 117, 118, 119, 127, 151, 154, 161, 163, 164, 171, 172, 179, 183, 186, 188, 190, 209. Documented unwired: 24, 35, 37.

## Batch #7 tasks 581–600 (rc37-tasks581-600)
Build tag `rc37-tasks581-600`. Batch 7 slice 5 (full-run simulation, endings, cleanup audit, parity, gold-master gate, tasks 581-600 in `scripts/batch7-tasks581-600.test.mjs`; story-batch6 slice 5 overlaps deduped with batch7 561-580): deterministic run from `newGame()` through Acts I-II (unwired 24/35/37 skipped, no act2 preset), Acts III-VIII played path incl 89/90 wired at approved GAP split, Acts IX-X to an ending with ending id + scenes visited recorded; TRUE all >= +320 canon finale 288-293, Good >= +290 / Neutral between bands / Bad <= -150 thresholds unchanged (+319 blocks TRUE); Hold On approved prose, 255 skipped, TRUE locked, toll once (trunc x0.85, negatives untouched), journal wiped, XP/Dreamstones kept, no cosmic reward, valid end not loss; Let Go idempotent; SIGMA/LONER/LOSER reachability reported (SIGMA unreachable in-build, K51 job economy not ported; LOSER skippable clause listed; pending rules unchanged); 25 epilogues non-empty (24 short + TRUE canon finale), gallery order unchanged; unused `src/game/` list-only: `shops.ts` only (pure/unwired, nothing deleted); bundle <10 MB 0 GLB/audio when built, only catalogued R2 base, audio catalog 6 BGM + 103 SFX; manifest Wired parity with GROK_SCENES incl 89/90, 25 GAP remain; pending Gabriel decisions unchanged/undecided; PARKS_SAMPLE_ON=false, WCD-2780 unplaced url/sha null, no R2 upload (Alex shoulder pending). Bug581-600 pure-function tests: dungeon foeInFront/disarmedStats (never negative)/markNightmareDown/onDreamWin idempotent no-affinity/threatChip/stepBanner, city carsAt/hitCar/wardById, city-map nearest/collector/districtCard/walkedSet, neighborhoods hood/hoodsIn/isDreamScene/openJobs/openDistrictQuests/jobEffects/taxiBump, minimap floorBounds/isWallTile OOB walls/tileIndex, camera rig/talk finite + boom >= MIN_BOOM, endings counters/attendScene/endingChecks, affinity breakdown/freeGain/migrateAffinity, scenes mandatory 31-33 disjoint, content weather/bond/schedule/phase, input gridKey/pendingPresses TTL, story-packs expiredOnSleep/rileyInviteReady, settings bindLabel/prefersReducedMotion, sleep sleepHour/canSleep bed-only, release-check bug600 failing-suite exact counts + failing names + nonzero exit. Small fixes: onDreamWin cleared idempotent, disarmedStats zero clamp, minimap OOB walls. Gabriel approvals stand: gifts $25-$150 variety, 1 per woman per 5 days, +5; TRUE >= +320 / Good >= +290 / Bad <= -150; PARKS_SAMPLE_ON=false; WCD-2780 held/unplaced; pending Gabriel decisions untouched; Alex shoulder R2 upload still pending, no upload; scenes 89/90 wired at approved GAP split; sellGear/equipGear pure unwired; T2 report-only. Browser QA not run; live site not re-verified.
Measured at rc37: tsc clean; new slice 27/27 local; npm test clean-box 755 pass / 6 skip / 0 fail script tests (4 GLB + bug466 CI absent + server .output absent pre-build; derived from local 761/0/0 minus those 6) + 55/55 TS, both blocks; Cloudflare dist 8,242,393 bytes, .output 8,292,624 bytes, 0 GLB/audio in either, rc37 tag baked in; Anya BT 54 pass / 0 fail / 2 todo; Riley BT 37/37; dec19 locks 9/9; release-check --run exit 0, all steps passed (check:auth indeterminate exit 2, no dev server — reported, not failed); online publish-smoke 109 audio HEAD 200, no upload. Remaining GAP scenes (25): 102, 104, 106, 107, 108, 109, 111, 112, 117, 118, 119, 127, 151, 154, 161, 163, 164, 171, 172, 179, 183, 186, 188, 190, 209. Documented unwired: 24, 35, 37.
