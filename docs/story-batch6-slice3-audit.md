# Story Batch 6 Slice 3 Audit — Tasks 541–560 (rc43-story541-560)

Route graph, reachability, soft-locks, turn-away & sleep-expiry, endings.
Suite: `scripts/story-batch6-slice3.test.mjs` (20 tests, one per task
541–560). Zero invented canon prose; no story line was added or changed,
and no real bug was found in this slice — every matrix below passed
against current behavior, so the only code change is the build tag.

## Reachability summary (560)

Actual counts from `scripts/reachability-report.mjs` over all 293 rows
(the task's "293 rows" claim is exact):

| Rows | Wired | GAP covered by collapsed chain | GAP unwired | Documented unwired | Unreachable | Home gates | Reachable |
|---|---|---|---|---|---|---|---|
| 293 | 265 | 25 | 0 | 3 (24/35/37) | 0 | 7 | 290 |

Soft-locks found/fixed: none found, none fixed. The all-turn-away,
all-pass, seven mixed single-woman, and determinism runs all reach
Act IX entry (scene 217) and an ending with no dead end.

## Per task

- **541** Broken-link sweep: 308 wired scene entries, 2,428 nodes
  reachable from them, 2,454 nodes total in `LINES`, 0 broken
  `next`/choice targets (checked from the entries and across the whole
  graph). Scenes 24/35/37 have no entry and are not failures.
- **542** Orphan sweep: 26 unreachable nodes, all documented — 16 ambient
  (bed/clerk/drawer/mom/neighbor/paper/sleep_gate/etc., reached via
  talk/interact), 7 `*_later`, 3 stripped padding (`amber_return`,
  `lily_return`, `olivia_room`). Non-documented orphans: 0. The four
  stripped Riley beats are absent entirely.
- **543** Active-scene uniqueness: boundary saves for scenes 78, 101,
  120, 165, 173, 191, 217 and 256 each resolve to exactly that active
  scene, and its trigger is live in exactly one playable place.
- **544** All-turn-away run: Anya 52 and Riley 65 plus home gates
  83/93/134/166 and Act VIII gates 192–214 all turned away through
  `openTalk`. 94 of 114 wired Acts III–VIII scenes play; the 20 skipped
  are exactly the documented pass-only follow-ons (94, 135–137,
  167–170, 194, 196, 198–199, 202–204, 206, 210–211, 215–216). Reaches
  Act IX entry and an ending (`riley-neutral` at all-zero affinity), no
  soft-lock.
- **545** All-pass run: all 114 wired Acts III–VIII scenes play,
  including every gate follow-up (84, 94–95, 135–138, 167–170, 173,
  194, 196, 198–199, 202–204, 206, 210–211, 215–216); no `_skipped`
  and no `_turnaway` flag is set.
- **546** Mixed interleaving: each of the 7 women turned away alone
  (both her gates), the other six pass with no turn-away flag set, and
  every run still reaches Act IX. Gate-skipped scenes per woman:
  riley [194], amber [202–204], lily [135–137, 215–216], anya
  [210–211], jess [167–170], sarah [94, 196], olivia [198–199, 206].
- **547** Act VIII cascade matrix: 192 skips none → 193; 193 skips 194
  → 195; 195 skips 196 → 197; 197 skips 198–199 → 200; 201 skips
  202–204 → 205; 205 skips 206 → 207; 208 skips 209–211 → 212; 214
  skips 215–216 → 217. Skip-flag sets are exact, no extras.
- **548** Home-gate permanence: 83/93/134/166 stay turned away after
  save/reload, after later-scene flags, and after affinity is raised —
  the trigger is never live again and the scene is never re-offered.
  Pre-gate old saves (invite issued, low affinity) are turned away on
  `openTalk`, not grandfathered.
- **549** Sleep-expiry matrix: Riley pre-65 optional scenes 6/11/16/23
  (authored finish-by 7/13/19/27) expire on sleep at authored day + 21
  grace (effective 28/34/40/48): playable through the effective day,
  `_missed` only after sleeping past it, no flag before sleep.
  Mandatory Anya scene 4 and Riley 31/32/33 (and Riley 2) never expire,
  even sleeping at day 999. Grace unchanged at 21.
- **550** Sleep, burnout, zero-energy wait and zero-energy sleep at act
  boundaries 78/101/120/165/173/191/217 clear no done/skipped/
  turn-away/missed flag and never advance the active scene.
- **551** Scene 66 guard: `lily_bench` does not open through
  `act2_s077_done`, any single `*_home_done`, all home-done flags
  together, or a bench invite flag alone, while 57/64/65 are still
  reachable. It opens only when 57/64/65 are actually resolved. The
  shortcut ruling stays held; current behavior only.
- **552** Act IX/X resume: for every scene 217–293 the resume trigger
  opens only the first unfinished scene; Hold On skips 255 and resumes
  the Hold On passage (label "Hold On"), then 256; a legacy save that
  already started Act IX resumes at its first unfinished scene without
  216, while an unstarted save waits and plays Act VIII (191) first.
- **553** Scene 286 Olivia matrix: all four combinations of the 197
  repair and 205 home turn-aways checked through `resolveLine` and
  `scene286Lines`; only both turned away plays the approved softened
  line (speaker Olivia), the other three play the standard prose.
- **554** Ending thresholds at one-below/exact/one-above: TRUE needs
  all seven ≥ +320 (319 fails, 320/321 pass, one woman at 319 blocks
  it), Good ≥ +290 (289 neutral, 290/291 good), Bad ≤ −150 (−149
  neutral, −150/−151 bad). SIGMA/LONER/LOSER rules unchanged.
- **555** Ending tie behavior: two women tied at +300 pick the
  first-met woman (`amber-good` when Amber was met first,
  `riley-good` when Riley was), deterministic across repeats and
  reload. No new tiebreak added.
- **556** Alexa branch matrix, played from Act IX entry: Let her go
  plays 255 (done, not skipped), keeps the journal, no toll. Hold On
  skips 255, plays all five Hold On passage nodes, wipes the journal,
  and applies the toll once (340 → 289); re-entering 254 routes by the
  recorded branch with a single Continue and no second toll.
  Memory-toll wording stays held.
- **557** Ending replay/seen flags: `playEnding` before the finale
  shows the card but marks nothing seen and the gallery lists no
  reached ending; after the finale the gallery lists only the reached
  ending (TRUE), and Continue after the ending loads into play with no
  dialogue node, no ending card, 293 still done, and no active story
  scene — the finale does not replay.
- **558** Epilogue selection: all 25 ending cards show that ending's
  exact epilogue (TRUE = canon finale 288–293, the other 24 = their
  short approved epilogue) with `gap: null` — no GAP notice anywhere.
- **559** Determinism: all-pass (114 scenes, TRUE) and all-turn-away
  (94 scenes, `riley-neutral`) simulations run twice each give
  identical scene order, gate skips, story flags, and ending id.
- **560** This record. Holds untouched: scenes 24/35/37 unwired,
  WCD-2780 held (url/sha256 null), `PARKS_SAMPLE_ON=false`, gifts
  $25–150 variety 1/woman/5days +5, thresholds TRUE ≥ +320 /
  Good ≥ +290 / Bad ≤ −150, approvals 8–13 as implemented, Alex R2
  already swapped, approval 14B hot dog v2 untouched, pending Gabriel
  decisions unchanged, zero invented canon prose.

## Measured (rc43)

tsc clean; new suite 20/20; `npm test` local 828 pass / 0 skip / 0 fail script tests + 55/55 TS (clean-box derived 814 pass / 14 skip / 0 fail + 55/55: local minus the 4 GLB-present, bug466 CI-absent, server .output-absent, task 374 prose-absent, and 8 slice-2 prose/pack-absent tests); Cloudflare `dist` 8,251,692 bytes, `.output` 8,301,923 bytes, 0 GLB/audio in either, rc43 tag baked into the routes chunk; Anya BT 54 pass / 0 fail / 2 todo; Riley BT 37/37; dec19 locks 9/9; `release-check.mjs --run` exit 0 (check:auth exit 2 reported). Browser QA not run.
