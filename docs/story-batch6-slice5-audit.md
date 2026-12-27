# Story Batch 6 Slice 5 Audit — Tasks 581–600 (rc45-story581-600)

Legacy save matrices, bundle hygiene, canon guards, doc sync, gold-master
gate. Suite: `scripts/story-batch6-slice5.test.mjs` (20 tests, one per
task 581–600). Zero invented canon prose; no story line was added or
changed in this slice (wired gen files hash-pinned in task 590).

Gabriel approvals supersede the old holds in the task file: Dreamstone
heal or Dreamage currency, no stat boost; grid combat 16x16 with the
defeat rule (wake in basement, lose half of stones/Dreamstones/Dreamage
and bag inventory except story items, Move costs the turn); home-gate
wheels/pop-ups; parents' house R2 interior wired; 153-cover layout;
transport bus < L train < Uber/taxi, all distance-scaled, quote = charge,
1 slot per trip, Uber event-arrival +1 affinity only for
Olivia/Amber/Sarah (destination woman, once per day); Alex shoulder R2
uploaded/swapped (`models/alex.glb`); GAP 89/90 wired; gifts $25–150
variety, 1 per woman per 5 days, +5; thresholds TRUE ≥ +320 /
Good ≥ +290 / Bad ≤ −150; `PARKS_SAMPLE_ON=false`; `WCD-2780` held
awaiting Assets Dev (Dec 31), url/sha256 null, unplaced.

## Per task

- **581** Legacy matrix: named fixtures pre-`ed5cd7d` (v1 affinity),
  pre-`4abe2a1` (`*_room_done` + legacy padding), rc24 collapsed chains,
  pre-Act-VIII, and pre-gate old saves all load through `normalizeSave`
  with no throw, story flags kept, turn-aways permanent, legacy padding
  stripped, `activeStoryScene` non-null (no soft-lock), and reload-stable
  affinity/active scene. Pre-gate saves are not grandfathered.
- **582** Affinity migration once: v1 −20..100 migrates into −500..+500
  (keep-mode points preserved), stamps v2, second load identical; genuine
  v2 saves clamp to −500..+500 only and are never rescaled.
- **583** Act I v4.2b marker: `migrateAct1V42b` stamps
  `act1_v42b_build` once, zero affinity change, no scene flag set/cleared,
  `riley_cold` stays and still blocks `riley_1`; lockout replies
  (riley_1 alive/scary/wrong, lily_1, amber_1, sarah_1) stay live. The
  pack migration is not applied (held conflict).
- **584** Turn-away state in old saves: a pre-502/503 save with Act VIII
  turn-aways resolved loads with every flag unchanged, no banner or log
  text resurrected; replaying silent gates 192/193/195/197/201/208 shows
  no invented line; Olivia 205 and Lily 214 show only the approved
  `LOC_S205_*` / `LOC_S214_LILY_TURNAWAY_02` lines.
- **585** Slot isolation: high-affinity Act IV, Hold On Act X, and
  all-turn-away Act VIII routes in slots 1–3 load back with no leakage of
  flags, affinity, `giftLastDay`, phone state, or day.
- **586** Corrupt slots: invalid JSON, wrong-shape, and null records read
  as damaged, missing autosave reads empty, and good slots keep their
  story flags through every corrupt read.
- **587** Save budget: a late-game save (through scene 216, 120 journal
  entries) stays under 256 KB and reloads scene, flags, affinity, gear,
  bag, tally, and `giftLastDay` exactly.
- **588** Bundle hygiene without dist dependence: single catalogued R2
  base, `/models/` and `/audio/` resolve to R2, Vite publish trim ignores
  `public/models|art|audio`, 10 MB budget gate rejects absent output and
  any GLB/audio; built `dist`/`.output` are checked against the budget
  when present (clean box: absent, source checks still pass).
- **589** Originals untouched: `docs/story/WCD_Story_Prose.txt` is
  untracked and `41e5092` is not an object in this repo, so the guard is a
  SHA-256 hash pin of the prose as received (skips when the file is
  absent); no beats file is present or edited.
- **590** Canon prose diff guard: the nine wired story gen files
  (act2/3/4-5/5-7/8/9-10, story-loc, dialogue, endings.canon) are
  SHA-256 hash-pinned — zero wired lines changed in this batch. The only
  batch-6 line changes remain the Lily 26 restoration (512, both places,
  unapproved reword absent) and the approved turn-away display (502);
  the invented Act VIII banner is absent.
- **591** ADAPTED allowlist: displayed turn-away lines are exactly the
  Olivia 205 trio and `LOC_S214_LILY_TURNAWAY_02`; `_01`/`_03` stay
  hidden; unapproved Act VIII ADAPTED lines for 192/193/195/197/201/208
  stay data-only (no display path in store/logic).
- **592** Manifest sync: `docs/act3-8-manifest.md` Wired column matches
  `GROK_SCENES` for all 139 rows (78–216); GAP 89/90 are wired; the
  unwired rows are exactly the 25 GAP scenes.
- **593** Review queue sync: rc24 trade-off (506, all 8 groups), journal
  turn-away system-note listing (516), and Lily 26 record (539) present;
  GAP index lists exactly the 25 GAP scenes.
- **594** Pending decisions truthful: invite-label stubs, scenes 43–45,
  T2 armor/Mirror Self Confusion, Task 91 SFX swaps, SIGMA/LONER/LOSER
  thresholds, and difficulty preview remain open and undecided; Gabriel
  approvals (Dreamstone/grid, home wheels, parents' interior, 153-cover,
  transport + Uber bump, Alex R2 uploaded, GAP 89/90 wired) are recorded
  as decided in both `docs/pending-gabriel-decisions.md` and
  `docs/story-review-queue.md`, with stale holds (pending upload, taxi
  fare formula, 90-cover, parents' interior unwired) removed.
- **595** Held assets truthful: `PARKS_SAMPLE_ON=false`,
  `WCD-2780` held awaiting Assets Dev (Dec 31) with url/sha256 null and
  no placement; Alex R2 swap is uploaded and live (`models/alex.glb`);
  transport ordering bus < train < Uber and the Olivia/Amber/Sarah +1
  bump set verified live.
- **596** Dec 19 locks: `scripts/dec19-locks.test.mjs` exists and is
  release-gated; run recorded below (dec19 locks 9/9).
- **597** Pack suites: Anya BT and Riley BT exist and are release-gated;
  counts recorded below.
- **598** Build tag and docs: `BUILD_TAG` bumped to
  `rc45-story581-600` in build, README, release notes, and every tag
  assertion; exact counts and measured bundle sizes below.
- **599** Gold-master gate: tsc, build, `npm test` (both blocks), Anya
  BT, Riley BT, Dec 19 locks, publish smoke, and
  `release-check.mjs --run` — exact counts and exit codes below.
- **600** Final record: suites green or exact failures below; 25 GAP
  scenes remain covered by collapsed chains (89/90 wired); owner
  decisions still open are the 594 list; holds unchanged
  (`PARKS_SAMPLE_ON=false`, `WCD-2780` held awaiting Assets Dev (Dec 31));
  zero invented canon prose. Commit local only; parent handles push.

## Measured (rc45)

tsc clean; new suite 20/20; `npm test` local 868 pass / 0 skip / 0 fail
script tests + 55/55 TS (clean-box derived 853 pass / 15 skip / 0 fail +
55/55: local minus the 4 GLB-present, bug466 CI-absent, server
.output-absent, task 374 prose-absent, 8 slice-2 prose/pack-absent, and
task 589 prose-absent tests); Cloudflare `dist` 8,251,920 bytes,
`.output` 8,302,151 bytes, 0 GLB/audio in either, rc45 tag baked in;
Anya BT 54 pass / 0 fail / 2 todo; Riley BT 37/37; dec19 locks 9/9;
`release-check.mjs --run` exit 0 (check:auth exit 2 reported).
Browser QA not run. No real bug was found in this slice; the only code
change is the build tag, plus truthful pending/review-queue doc sync
(594) and this suite/audit.
