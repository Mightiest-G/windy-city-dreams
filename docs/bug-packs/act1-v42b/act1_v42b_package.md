# rc7-act1-v42b package (local, NOT published, NOT sent to Grok)

Windy City Dreams only. Act I script package combining v4.2a and v4.2b, staged locally on Nov 29, 2026 (America/Chicago). Upload set: `/workspace/act1_v42b_grok/`. Nothing was edited on grok.com, and GROK_PROMPT.txt was prepared but not sent.

Game Master reviewed the first package at 4:09 PM CT (America/Chicago) as NEEDS CHANGES on the read-back only, then re-reviewed at 4:25 PM CT as NEEDS CHANGES (docs only, N1–N3 plus nits). `safe.diff` (sha256 `8b7c38b6c629d6a4d97353b3f4c8adf8ef875b16924401d77d5ab246f9ab5733`) is approved as is and was not changed. This note records the N1–N3 / nit pass: SHA256SUMS lists only the 3 uploaded files; the leftover classifier is GM's tested rule; the starting tag may be `rc7-porch1` or `rc7-hall-cam`; rollback goes to whatever was live.

Sources: `/workspace/research/wcd-scenes/v4.2a/` (GM approved for handoff Nov 15, never applied) and `/workspace/research/wcd-scenes/v4.2b/` (user Option 2 day-split, Nov 22). Current Grok tree, as reported by Grok's chat on Nov 29, sits on top of rc7-house-fix2 (baseline `/workspace/research/release-gate/readback_baseline_rc7_house_fix2.md`) with live rc7-porch1 and v16e `alex.glb`. Later Grok edits (porch1, keepCameraOffPlayer, cameraFillLocal, audio, v16e) are **not** in the local simulation; the package therefore uses Part A pre-greps that STOP on a mismatch, does not hard-code world.tsx / camera.ts line positions, and pins the live `from "./input"` import by reading it back.

## Status

- **Staged locally only.** `safe.diff` dry-run and apply are clean on a house-fix2-era content tree. The H1 BUILD_TAG bump is a hand step so it can retarget `rc7-porch1` on Grok (the local sim still had `rc7-house-fix2`; bumping 17 `assert.equal(BUILD_TAG, …)` sites produced a tree byte-identical to the prepared sim).
- Local gates, after apply + bump: `tsc --noEmit` exit 0, `vite build` exit 0 (BUILD_TAG `rc7-act1-v42b`), `scripts/wcd-rc7-act1-v42b.test.mjs` **21/21**, `wcd-adv-dialogue.test.mjs` included in a **32/32** named run with the new file, full suite **774 tests / 766 pass / 8 fail / 0 skipped**. The 8 failures are the same local grok-pwa og:image baseline failures as the pre-merge sim (753 / 745 / 8). They are **not** Grok's 48.
- Grok suite gate (C5 in the revised C1–C7 set): pre-merge failures exactly 48; post-merge failures exactly 48; post-merge total = PRE_TOTAL + 21. A Nov 29 report of Grok's tree was 734 tests, 685 pass, 48 fail, 1 skipped; use whatever Part A prints, not 734 as a second gate.
- **Not sent, not published, not live-verified.** The unpublished camera / audio work may ride along when this is published (user confirmed in Game Master's chat, Nov 29, 2026, 3:46 PM CT); it is listed below as approved ride-along, not as a blocker. Publishing still needs a separate explicit Game Master approval after the merge output is read (C6).
- Revised Part A was re-run on the pre-merge sim after N1–N3. Full output: `/workspace/act1_v42b_grok/_partA_n1n3_on_sim.txt`. Planted missing squash (C5 and the invariant table both STOP): `/workspace/act1_v42b_grok/_partA_planted_squash_stop.txt`. Planted TITLE_TAG-style leftover (CODE + STOP): `/workspace/act1_v42b_grok/_partA_planted_title_tag_stop.txt`. Hall-cam start tag (PRE_TAG accepted, no start-tag STOP): `/workspace/act1_v42b_grok/_partA_hallcam_start_tag.txt`. The only STOPs on the unpatched sim were the documented sim-only ones (tag house-fix2, v16d import/crouch, alex.glb, stick zeros, mixer, L Train). A2 printed `1,1,1,1,1`, A6 `old=0 new=1`, A7 `1,1,1`, ORDER OK, C5 OK.

## What changed

v4.2a replaces the text of live Act I scenes 1, 2, 3, 5, 7 and 10 and remaps their wheel choices. Live node ids, flag ids, journal ids, and non-affinity effects (xp, stats, slots) stay. v4.2a also gives Sarah's scene-1 canon reply `person` xp 8 (same as the live `real` reply; neither gives affinity) and re-texts two MEET button labels (Amber "I'll hear you out.", Sarah "I'll come to the meeting."). Scenes 5 and 10 gain a wheel. Scene 2 Aggressive maps to `riley_bailed`. Scene-1 lockout replies are removed and old saves that already picked one are reopened.

v4.2b is exactly four LOC edits on top of v4.2a (verified against `loc/en.act1.v4_2a.json` / `loc/en.act1.v4_2b.json`; no other key added, removed, or changed). sha256 of `loc/en.act1.v4_2b.json` is `578e228a3cc858f44d86f0e705e026cbdb450c21d3f5a29e3f9f0ea208a3e580`.

- Removed: `LOC_S001_ALEX_LINEP06_08` ("That was day one…") and `LOC_S001_ALEX_LINEP09_06` ("Day two brought three more…").
- Opener of `LOC_S001_ALEX_LINEP07_01` is now "The next day, I met Anya." (rest of the line unchanged).
- Opener of `LOC_S001_ALEX_LINEP10_01` is now "Day three, last but not least, there was Olivia." (rest of the line unchanged).

Unlock days are unchanged: Riley / Lily / Amber day 1, Anya / Jess / Sarah day 2, Olivia day 3. The Act I loc key count is 910 (was 912). The Act I route graph is identical to v4.2a except the title string. Later-gate files are **not** in this package (v4.2a parent steering: Act I only).

### Files the package touches

In `safe.diff` (10 files, 79 hunks):

| file | change |
|---|---|
| `src/game/content.ts` | Scene 1 threads (intro / outro, two live replies, no affinity / lockouts), scenes 2 / 3 / 5 / 7 / 10 text, wheel maps, journals, MEET labels, revisit tails |
| `src/game/types.ts` | optional `intro?: string[]` on a phone beat and `outro?: string[]` on a phone choice |
| `src/game/overlay.tsx` | render intro / outro; door labels "Lily's walk-up" and "Community meeting (Wells)" |
| `src/game/logic.ts` | `migrateAct1V42b` hook at the end of `normalizeSave`; four date-hint strings |
| `src/game/act1-v42b.ts` | **new** — save migration (reopen lockouts, drop `riley_cold`, re-text journals only on an exact old title+body match) |
| `src/game/city.ts` | two door **labels** only (ids, wards, x / z unchanged) |
| `src/game/hood-design.ts` | Act I blurbs re-texted (laundromat / Wells corner / tape language) |
| `src/game/links.ts` | rank-line re-texts from the v4.2a live package (R1) |
| `scripts/wcd-rc7-act1-v42b.test.mjs` | **new**, 21 tests: the four v4.2b strings, preserved ids / flags / xp, wheel maps, migration, scope |
| `scripts/wcd-adv-dialogue.test.mjs` | wheels now include `jess_room` and `sarah_room`; Riley Aggressive → `riley_bailed`; Lily labels |

Hand step H1 only (not in the diff): `src/game/build.ts` `BUILD_TAG` → `rc7-act1-v42b`, and every existing `assert.equal(BUILD_TAG, "<PRE_TAG>")`. The 17 tag assertions already existed before porch1; porch1 retagged them (and added a title screen). After H1, `grep -RnF 'rc7-porch1' src scripts` must print nothing, or only listed titles/comments (C3).

Not touched: `world.tsx`, `camera.ts`, `input.ts`, `status.ts`, `src/lib`, `server`, auth, `.vercel`, `public/` (including `alex.glb` and `public/audio/`).

## Turn-away (this package implements neither)

The verified user rule is the Nov 22, 2026, 1:58 PM CT wording: when Alex does not reach the threshold, the women turn him away, the phase is skipped as if the event occurred, and the story continues. Story Editor's v4.3 (`/workspace/research/wcd-scenes/v4.3/GATE_TURNAWAY_SPEC_v4_3.md`) and v4.3.1 implement that later. Later gate work must follow v4.3 / v4.3.1.

This package implements neither a turn-away nor a make-up. There is no gate, shut, retry or make-up code (the new tests assert that), and all 14 home/repair gates fall after Act I (earliest is scene 52). No story change is made here.

Related, outside this package (local sim; confirm on Grok with a read-only look at `src/game/endings.data.ts` and `affinity.ts`): `GATES_ENFORCED = {}` (endings.data.ts:252), so the user's second-date rule ("a failed gate skips that date") is not enforced in the local tree. `POPUP_FACTOR = 0.5` (endings.data.ts:47) and per-woman `MULTIPLIER` scaling also contradict the verified raw-score / full-value pop-up rules. Those need their own package. PF should not judge Act I affinity numbers against SE's raw tables until then; record (do not fail) any scaling, and in P1 record whether Riley's scene 6 plays at −8.

## TREE-vs-LIVE ride-along list

Everything in Grok's tree that is not confirmed live, and that would go out with a publish of this package. The user confirmed in Game Master's chat on Nov 29, 2026, 3:46 PM CT that the unpublished camera / audio work **is theirs and may ride along**. It is **approved ride-along, not a blocker**. This package does not edit those files. Part A still re-runs the house-fix1 / house-fix2 invariant greps and will FLAG (not silently ignore) camera-hash or outdoor-call deltas from keepCameraOffPlayer.

| item | live? | evidence | rides with this publish? |
|---|---|---|---|
| **keepCameraOffPlayer** (0.9 m min outdoor offset, 2.3 m lift when blocked) | **unknown** (reported unpublished) | Grok's build chat, Nov 29: present in the unpublished tree; live status not confirmed. PF was asked to note whether the outdoor camera already holds ≥0.9 m and lifts when blocked. | **Yes, approved ride-along.** |
| **cameraFillLocal** (camera-side face fill light) | **unknown** (reported unpublished) | Same Nov 29 Grok chat. Distinct from the earlier loco rim/fill lights on the player group. PF was asked to note whether a face fill light is already visible. | **Yes, approved ride-along.** |
| **Audio** (106 files in `public/audio/`, sfx and music wiring) | **not live** | Grok's Nov 29 chat: present in the tree, reported unpublished, and **not in the live bundle**. Local house-fix2-era trees have an `import { setMusic, tickAudio } from "./audio"` in world.tsx but no `public/audio/` directory, so the 106 files are a later tree-only addition. | **Yes, approved ride-along.** They will go out with this publish. |
| rc7-porch1 (`BUILD_TAG` + title screen; the 17 tag assertions already existed and were retagged) | **live** | Live site tag is `rc7-porch1`. Reported as a BUILD_TAG-only change on top of house-fix2. | Already live (unless hall-cam landed first). H1 **replaces** whichever starting tag is live with `rc7-act1-v42b`. After the bump, the leftover classifier on that printed PRE_TAG must print nothing, or only listed titles/comments. |
| rc7-house-fix2 house camera + Smelter absorb-only | **live** | Went out inside rc7-porch1 (porch1 came after fix2 in Grok's chat and was reported as a tag change only). | Already live. Part A requires the fix2 hide / `houseFinalCamera` / Smelter invariants to still hold. |
| Alex `alex.glb` v16e (md5 `a4429f4f2f6cdb6d29bc8d488daa1c2b`, 7,509,228 bytes; clips Idle, Casual_Walk, Crouch_Idle, Crouch_Walk, Jump, Run). `alex_v16d.glb.bak` is a backup in the tree. | **appears live** | Nov 29: the live site was serving v16e. Part A C5 STOPS if the tree's file is not this md5. | Already appears live. The backup is not a ship concern. |
| v16e / v16d locomotion wiring (crouch, run, jump, player-group rim/fill lights, `wcd-alex-loco` 7/7) | **appears live** | Applied under house-fix2, then porch1 published on that tree. Separate from `cameraFillLocal`. | Already appears live. Package must not edit it. |

No other unpublished tree items were identified from the Nov 29 Grok report. If Part A finds further files that differ from the house-fix2 baseline (beyond the approved ride-along symbols and the known tag / v16e updates), list them in the merge reply before publish.

## Part A invariants (fix1 + fix2 greps on the current Grok tree, R1–R9 revised)

READBACK.md Part A was revised for R1–R9 (quoting bugs removed; A2 pins the fix2 call and import, not a bare `houseFinalCamera` count). It re-runs the extras.sh / C1 strings from the house-fix2 READBACK and the counts in `readback_baseline_rc7_house_fix2.md` and the house-fix1 review (the eight C1 greps: old mixer `timeScale`, inverted mouse pitch, `alphaTest`, street-light beams, `clipRay`, `closestSphereHit(`, `cameraPullDistance(`, and the pre-v16d input import). Every line is printed as STATUS / expect / actual.

- **A2** must be `1,1,1,1,1` (fix1 import, lookAt, fix1 hide, `const fin = houseFinalCamera(`, fix2 import).
- **ORDER:** fix1guard < keepCameraOut < pull < fix2guard < lookAt. STOP if `keepCameraOffPlayer(` sits between the fix2 guard and lookAt. Print every `keepCameraOffPlayer` line.
- **C5 / invariant table:** a missing squash line is a STOP (one rule). C5 also requires exactly squash, fix1 hide and fix2 hide, on consecutive lines, with no other `g.visible` / `g.scale.y` line. Part B B8 must print the same three lines.
- **A_INPUT:** quote the live `from "./input"` line. STOP unless it contains `syncKeyCrouch`, the crouch call `syncKeyCrouch(!inDungeon && keysHeld().has("KeyC"));` = 1, and the pre-v16d import = 0. Do not assume the symbol list or a line number.
- Single rules: A4, the pre-fix2 `HOUSE_CAM_MIN_XZ = 0.6` literal returning is a STOP. A7 is `1,1,1` OK; otherwise FLAG if a ride-along symbol is present, else STOP. A5c with no pre-camera copy line is a FLAG (quote the lines). A later `g.visible` after the C5 hide block is a STOP.
- **STOP** if a house / Smelter / hide / ORDER / pull / Act I-anchor / PRE_TAG / v16e / A_INPUT invariant breaks, or a must-keep extra is dropped without a ride-along explanation.
- **FLAG** if city-camera function hashes differ from the baseline prefixes (`easeCityCameraY c3b3c828cc0e`, `fitCityCamera 3f0604318672`, `keepCameraOut 0e2448846a42`, `pullCityCamera 9b79a8df1f87`, `cityCameraCeiling 7b0e62b67082`), or if outdoor call sites / A7 followPose context changed, when `keepCameraOffPlayer` or `cameraFillLocal` is present. Those FLAGs are expected possible ride-along deltas, not a reason to hold the package, but they must be recorded and attributed. A FLAG that cannot be attributed is a STOP.
- Record-only (R8): `POPUP_FACTOR`, `GATES_ENFORCED`, `LEGACY_MIGRATION` and `AFFINITY_RANGE` from `endings.data.ts`.
- Part B then requires EXTRAS SAME and city hashes **same as Part A** (the package itself must not move camera code), B4 export new=1 with no leftover porch1, and B8 C5 unchanged.

## Known issues and risks

- **Ride-along publish surface.** A publish of `rc7-act1-v42b` will also ship keepCameraOffPlayer, cameraFillLocal, and 106 audio files that are not confirmed live today (audio is confirmed absent from the live bundle). That is approved, but it is a larger live delta than the Act I script alone. PF must walk those items (below).
- **Patch anchors on a later tree.** `safe.diff` was made from a house-fix2-era content tree. Act I strings in `content.ts` / `links.ts` / `hood-design.ts` / `city.ts` should still match, because those later edits were camera, audio, tag, and model work. Part A STOPS if an old-string anchor is not uniquely present. `overlay.tsx` and `logic.ts` are the riskier hunks if Grok edited near the phone UI or `normalizeSave`.
- **BUILD_TAG hand step.** The diff cannot hard-code `rc7-house-fix2` → `rc7-act1-v42b` or it would fail on porch1. H1 STOPS if PRE_TAG is not `rc7-porch1`, then rewrites that exact string in build.ts and 17 assertions. After the bump, leftover `rc7-porch1` in `src/` and `scripts/` that is not a title or comment is a STOP.
- **Local suite ≠ Grok suite.** Local 774 / 8 fail / 0 skipped versus Grok 734 / 48 fail / 1 skipped. The gate is PRE_TOTAL + 21 and failures exactly 48, not the local numbers.
- **Migration penalty (finding 3, not a defect).** A save that already took a removed lockout keeps that penalty (Riley −8, Amber −6, Sarah −4, Lily −3), but a fresh save never can. This follows the raw-scores / keep-negative-affinity rule (LEGACY_MIGRATION `"keep"`). Riley's second-date check (scene 6, gate ≥ 0) could fail for such a save. PF must not file that as a bug; P1 records whether scene 6 plays at −8.
- **Turn-away** is out of scope: this package implements neither a turn-away nor a make-up. Later work follows the Nov 22 user rule and SE v4.3 / v4.3.1.
- **Affinity / gates** (local tree; confirm on Grok) still scale pop-ups by half and by per-woman multipliers, and `GATES_ENFORCED` is empty. Out of scope here; needs a separate package.
- House-fix2 known limitations still apply on the live walk (basement-stairs hide until Alex steps off; L5 fade tolerances).
- **Rollback.** If the L-checks hit a High threshold (L5: over 35% hidden, or any hide > 5 s outside the basement stairs), do not leave `rc7-act1-v42b` live: republish the tree that was live before this publish (the Part A PRE_TAG, `rc7-porch1` or `rc7-hall-cam`). A hotfix instead of that rollback needs a new explicit Game Master approval.

## Walk plan (P0 before publish; P1–P5 and L1–L7 after)

P0 is done on whatever tag is live (`rc7-porch1` or `rc7-hall-cam`) **before publish**. P1–P5, L1–L7 (with the (b) thresholds, leave-and-re-enter, and the real-clip / crouch-walk L7 checks against v16e), and the ride-along checks run after Game Master approves and the tag is published. If L-checks hit High, republish the tree that was live before this publish (see Rollback above).

- **P0 (before publish, on whatever tag is live — `rc7-porch1` or `rc7-hall-cam`).** PF makes and keeps three real saves in the live browser storage:
  - (a) day 1: answer Riley "Be careful." and Amber "Nah."
  - (b) day 2–3: Sarah "I recycle?" and Lily "Kind of busy."
  - (c) after scene 3 and scene 7 are played (old journals "Third shirt" / "Ontario café" written)
  - Screenshot the phone, the Bonds values and the journal for each.

- **L1.** Basement from the kitchen stairs: frames at 0.5 s, 3 s, 9 s. Alex hidden is expected until he steps off; the camera must not sit over his back; he must reappear within 0.5 s of leaving the stair zone. Basement from the front-door spawn: visible, no belly.
- **L2.** Upstairs from the front hall, at the real frame rate: every frame from 0 to 2 s shows the room (no pale blue, no wall). Front hall from upstairs: frames at 1 s, 6 s, 12 s idle, no camera in his belly, lens wide but framed.
- **L3.** Q / R held 4–5 s in kitchen, hall, upstairs, living: the view turns through at least a half turn each way, never a box-edge slide.
- **L4.** Pitch full up / full down in each room: stays in the room, Alex in frame (or hidden), no ceiling-only or floor-only view.
- **L5 (b thresholds).** 60 s walking loop in kitchen and upstairs (door, table, fridge, stairs, corners). Record % of time hidden (pass ≤ 20%), longest hide outside the basement stairs (pass ≤ 2 s), toggles per second (pass ≤ 2). Over 35%, or any hide > 5 s outside the stairs: new High, roll back or hotfix.
- **L6.** One conversation in each room that has an NPC, especially upstairs: Alex stays visible (or report). Also leave and re-enter each house room: camera valid on arrival, no pale-blue void.
- **L7.** Regression: city walk and orbit; crouch-walk now moves at 1.7 (it used to stand still); real Crouch_Idle, Crouch_Walk, Jump and Run clips play with no T-pose or foot slide; a Smelter fight (absorb still heals the Smelter, no party heal); Weaver still heals/revives.
- **Outdoor camera (ride-along).** The outdoor camera holds ≥ 0.9 m off Alex and lifts when blocked.
- **Face fill light (ride-along).** The face fill light is present.
- **Audio (ride-along).** Audio plays, 0 console errors, and all 106 audio files load (no 404s).
- **P1. Migration (after publish).** Load the three P0 saves (a), (b) and (c):
  - the four threads show again and can be answered
  - Riley "Be careful." no longer appears as a reply
  - the negative values carry over unchanged
  - the journals now read "Lived-in" / "Loop café"
  - reload twice: nothing changes again, and 0 console errors
  - in save (a), continue to Riley's second date (scene 6) and **record** whether it plays at −8. The user rule says skip; this build may not enforce gates. Record it, don't file it.
- **P2. Scene 1, new game.**
  - Day 1: Riley, Amber and Lily threads, each showing italic intro/outro narration.
  - Day 2: Anya opens with "The next day, I met Anya."
  - Day 3: Olivia opens with "Day three, last but not least, there was Olivia."
  - No "That was day one" or "Day two brought" lines.
  - Each thread has exactly two replies and **no affinity toast**. Sarah "Ask me in person." gives +8 xp.
- **P3. Scenes 2, 3, 5, 7, 10 through the real entry path.**
  - Use the MEET buttons: Amber "I'll hear you out.", Sarah "I'll come to the meeting."
  - Use the pins: "Lily's walk-up", "Community meeting (Wells)". Check the objective hints match.
  - In each scene, play the canon pick and one negative pick (two saves):
    - Scene 2 Witty → "Point it at me"; Aggressive → "Be careful" (riley_bailed)
    - Scene 3 Deflect + the stay/leave pop-up
    - Scene 5 Direct → "Show up at six" (journal "6 AM"); Sigma → "Try to get out of it"
    - Scene 7 Deflect → "Hear her out"; Flirt → "Flirt instead of answering"
    - Scene 10 Deflect → "Say you're in" (+16 xp); Witty → "Brush it off"
  - Record the toast value against SE's raw table, and record (not fail) any scaling.
  - Check the wheel with keyboard, touch (mobile) and gamepad on scenes 5 and 10, the two new wheels.
- **P4. Re-hooks.** `jess_2_walk` (day 3), `sarah_2_real` (CHA 6, day 3) and `olivia_2_job` (day 4) arrive after the alternate scene-1 replies.
- **P5. Footer/title** show `rc7-act1-v42b` and nothing still says the Part A PRE_TAG. Record the new bundle name and CT timestamps.

## Checksums and fresh-run paths

`sha256sum -c SHA256SUMS` must print OK for all 3 listed files (`safe.diff`, `MERGE_INSTRUCTIONS.md`, `READBACK.md`). Do not use `--ignore-missing`. `safe.diff` is approved as is and must stay `8b7c38b6…5733`. `GROK_PROMPT.txt` is not listed in SHA256SUMS (it is the chat prompt, not an upload); its sha is recorded here only.

| file | sha256 |
|---|---|
| `safe.diff` | `8b7c38b6c629d6a4d97353b3f4c8adf8ef875b16924401d77d5ab246f9ab5733` (unchanged) |
| `MERGE_INSTRUCTIONS.md` | `c06fef5e4967e3ffaebbc5067def4800fba795ee797c017af91e883475e20171` |
| `READBACK.md` | `ede8b8b2d5aa215a064a64ed24e294b497d9a6f6e99d3644f54a76d94ec26ebb` |
| `GROK_PROMPT.txt` (not in SHA256SUMS) | `2c0e889010be97513c0aabdadee1d3849521849dcbe4551b1f7ea6f8ce6396bd` |

Fresh runs (N1–N3): `/workspace/act1_v42b_grok/_partA_n1n3_on_sim.txt` (Part A on `/workspace/act1_v42b_sim_base`); `/workspace/act1_v42b_grok/_partA_planted_squash_stop.txt`; `/workspace/act1_v42b_grok/_partA_planted_title_tag_stop.txt`; `/workspace/act1_v42b_grok/_partA_hallcam_start_tag.txt`.

## Merge-output conditions (C1–C7)

- **C1.** `sha256sum -c` OK for all 3 files (`safe.diff`, `MERGE_INSTRUCTIONS.md`, `READBACK.md`; do not use `--ignore-missing`). `GROK_PROMPT.txt` is not listed; its sha is recorded in this note. safe.diff sha unchanged at `8b7c38b6…5733`.
- **C2.** Part A, pasted verbatim, before any edit: PRE_TAG `rc7-porch1` or `rc7-hall-cam`; A1 `3 1`; A2 `1,1,1,1,1`; A3 all ≥1; A4 `1,1,1` plus the 0.6 literal = 0; A6 `old=0 new=1`; ORDER OK with no `keepCameraOffPlayer(` between the fix2 guard and lookAt; C5 OK; A_INPUT line quoted, containing `syncKeyCrouch`, crouch call 1, pre-v16d import 0; A5b/A5c quoted; INVARIANT_STOPS = 0, ACT1_ANCHOR_STOPS = 0, alex.glb md5 `a4429f4f…` / 7,509,228 bytes with 6 clips. Every FLAG quoted and attributed to keepCameraOffPlayer, cameraFillLocal or audio. Any FLAG Grok can't attribute is a STOP.
- **C3.** Dry run: no FAILED hunks (offsets are fine). After apply: no .orig/.rej. H1 prints `asserts_changed=17`, export `new=1 old=0`. `grep -RnF 'rc7-porch1' src scripts` prints nothing, or only listed titles/comments. Grok lists every file H1 touched.
- **C4.** Part B: EXTRAS SAME; WORLD, CAMERA, INPUT and STATUS SAME; CITY SAME AS PART A; B4 `export new=1`, `new test asserts=1`, no leftover porch1; B5 openers 1/1 and retired cues/old openers 0/0; B8 C5 is the same three lines.
- **C5.** tsc 0, vite build 0. Named: `wcd-rc7-act1-v42b` 21/21, `wcd-adv-dialogue` all pass, `wcd-alex-loco` 7/7, house-fix2 26/26, house-fix1 13/13, city-fix3 7/7, city-fix2 13/13, Smelter 4/4. Full suite: PRE_FAIL = 48, post failures exactly 48, total = PRE_TOTAL + 21, skipped as before. BUILD_TAG `rc7-act1-v42b`.
- **C6.** Nothing published. Publishing needs a separate explicit GM approval for this game and this build after GM reads the merge output. Ride-along keepCameraOffPlayer, cameraFillLocal and audio are user-approved (Nov 29, 3:46 PM CT) and are expected FLAG sources only.
- **C7.** This release note now has the migration-penalty note (finding 3), the turn-away pointer to the Nov 22 user rule and SE v4.3/v4.3.1, and the rollback line: republish the tree that was live before this publish (the Part A PRE_TAG) if L-checks hit the High threshold.

## Upload set `/workspace/act1_v42b_grok/`

| file | role |
|---|---|
| `safe.diff` | Act I content diff (10 files). No BUILD_TAG, no world.tsx / camera.ts. Approved as is. |
| `MERGE_INSTRUCTIONS.md` | Apply steps, H1 tag bump, hard rules, C1–C7 and P0–P5. |
| `READBACK.md` | Part A / Part B, R1–R9 revised (quoting, A2, ORDER, C5, A_INPUT, leftover porch1 grep). |
| `GROK_PROMPT.txt` | Prepared prompt. **Not sent. Not listed in SHA256SUMS**; sha recorded in this note. |
| `SHA256SUMS` | Checksums of the 3 uploaded files (`safe.diff`, `MERGE_INSTRUCTIONS.md`, `READBACK.md`). |
| `wcd-rc7-act1-v42b.test.mjs` | Local copy of the new 21-test file (also inside `safe.diff`). |
| `_partA_n1n3_on_sim.txt`, `_partA_planted_squash_stop.txt`, `_partA_planted_title_tag_stop.txt`, `_partA_hallcam_start_tag.txt` | Fresh N1–N3 Part A run and planted checks. |
| `_tools/`, `_*.log` | Earlier restage attempt; reused where valid (p1–p6 produced the sim that this diff was taken from; `_run2.log` already had 774 / 766 / 8). |

Do not publish until Game Master explicitly approves this package on the tree Part A describes, with no critical bugs and nothing that breaks the main loop. If L-checks then hit High, republish the tree that was live before this publish (the Part A PRE_TAG).
