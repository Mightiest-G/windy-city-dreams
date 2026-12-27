# Windy City Dreams — Muse Story & Narrative Batch 6 (Tasks 501–600)

**Repo:** `Mightiest-G/windy-city-dreams` (baseline commit `41e5092`, `rc32-tasks481-500`; `origin/main` later added `docs/tasks/batch7.md` in `841095f`, which does not change game code)  
**Author:** Story Editor  
**Date:** December 26, 2026  
**Goal:** Close every remaining blocker from `41e5092`, then harden dialogue fidelity, route/turn-away/ending behavior, story UI surfaces, legacy saves, and canon guards across all 10 Acts (293 scenes).

This is the **story** queue. `docs/tasks/batch7.md` (GM/Bug Triage batch 7) reuses the numbers 501–600 for different work. Where a story task below overlaps a batch 7 task, do it once and cite both numbers in the release record. Story Batch 6 does **not** ask Muse to wire GAP scenes 89/90 (see holds).

**Non-Negotiable Canon & Workflow Rules**
- **Zero invented canon prose:** Every wired story line must come verbatim from `docs/story/WCD_Story_Prose.txt` (read-only) or an explicitly Gabriel-approved pack/override. Never invent placeholder banners, dialogue, journal lines, or epilogues. Never edit `WCD_Story_Prose.txt` or `WCD_Story_Beats.txt`.
- **Windy City Dreams only:** Never reference or mix characters, lore, or files from Rich Integrity, Digital Delta, or Creamy Chronicles.
- **Dec 19 locks stay locked:** 200 HP at L1, floor enemy roster (F1–F3 mobs, F4 three Mirror Selves, F5 Real Alex), softer Mirror reflect, spear/gloves = Body, 2-phase fear shield, round-half-up default (defeat-loss & Guard round down), Weaving costs (7/8 DE), 4 legacy Riley beats stripped, `PARKS_SAMPLE_ON = false`, `WCD-2780` unwired.
- **Exact counts only:** Report `pass / skip / fail / todo` separately for script tests, TS tests, Anya BT, Riley BT, and Dec 19 locks. Clean-box runs skip 4 GLB tests; never report those as passes.
- **Gabriel-gated items stay strictly on hold** (listed at the end).

---

## Review Findings on `41e5092` (NOT CLEARED — Fix Slice 1 First)

Measured on a clean box at `41e5092`: script tests **642 pass / 4 skip / 1 fail** of 647 (`npm test` exit 1); TS block **55/55** (run directly; it does not run because the script block fails); Anya BT 54 pass / 0 fail / 2 todo; Riley BT 37/37; Dec 19 locks 9/9; `tsc` clean; build OK, `dist` 8,236,719 bytes, `.output` 8,291,628 bytes, 0 GLBs, 0 audio; `release-check.mjs --run` exit 1. `BUILD_TAG` is `rc32-tasks481-500`.

Blockers:
1. **CI test (`scripts/batch7-tasks461-480.test.mjs:116-120`):** reads missing `.github/workflows/ci.yml` and throws ENOENT, so `npm test` and `release-check` fail.
2. **Lily 214 (`src/game/store.ts:659`):** still shows invented `"Lily turned Alex away. (Scene 214)"` instead of approved `LOC_S214_LILY_TURNAWAY_02`. `scripts/batch5-tasks321-340.test.mjs:79` still expects the invented banner.
3. **Act VIII turn-aways 192, 193, 195, 197, 201, 208 (`src/game/store.ts:659-661`):** still show the invented `"<Name> turned Alex away. (Scene N)"` banner and Conversation Log line. Task 438 (`scripts/batch6-tasks421-440.test.mjs:102`) still asserts it.
4. **rc24 collapsed chains:** replay is still in place (keep it), but the 8-group trade-off is not logged in `docs/story-review-queue.md`.
5. **Task 366 (`scripts/batch5-tasks361-380.test.mjs:185-195`):** still presets `*_home_turnaway` flags instead of playing Amber 83, Sarah 93, Lily 134, Jess 166 through `openTalk`.
6. **Task 370 (`scripts/batch5-tasks361-380.test.mjs:217-233`):** still has no named pre-`ed5cd7d`, pre-`4abe2a1`, rc24, or pre-Act-VIII fixtures.
7. **Task 374 (`scripts/batch5-tasks361-380.test.mjs:250-266`):** still compares generated lines to node texts, not to `docs/story/WCD_Story_Prose.txt`.
8. **Loft exit (GM444, `src/game/store.ts:972-974`):** reproduced through the store. Entering `door-loft` (west ward) and exiting lands Alex at the Loop café approach (27.72, 45.06) instead of the loft approach (−130.68, −26.22). Beverly, Edgewater, and Loop café exits are correct.
9. **Lily 26 (`src/game/content.ts:154, 170`):** still `"You're a mess I don't mind, though."` instead of `"You're a cute mess, though."`; `scripts/batch7-tasks461-480.test.mjs:434` still locks the reword.
10. **Docs:** rc32 notes (`docs/RELEASE_NOTES.md:26-29`, `docs/batch2-release-notes.md:418-421`, `docs/batch6-tasks481-500-audit.md`) claim `647 pass / 0 skip / 0 fail` and sizes 8,232,431 / 8,283,090.

Slice 5 of batch 6 (481–500) is delivered: `scripts/batch6-tasks481-500.test.mjs` 20/20. Owed batch 6 Slice 4 (461–480) was not delivered as its own suite; older GM341–357 tests cover most items, including defeat unlocking the enemy phase (`scripts/batch5-tasks341-360.test.mjs:375`), but dedicated checks for 470 (no NaN/Infinity in combat math) and 471 (Guard/item HP/DE bounds) are still missing.

---

## Slice 1 — `41e5092` Blockers, Turn-Away / Exit / Prose Regressions (501–520)

501. **Unbreak the suite (`scripts/batch7-tasks461-480.test.mjs:116-120`):** If `.github/workflows/ci.yml` still cannot be committed, skip `bug466` only when the file is absent, with the reason "CI workflow held: workflows permission missing", and log that hold. `npm test` and `node scripts/release-check.mjs --run` must both exit 0. Same work as batch 7 task 501.
502. **Lily 214 approved line (`src/game/store.ts:659`):** On a Scene 214 turn-away, show `LOC_S214_LILY_TURNAWAY_02` verbatim (`"Tonight it doesn't feel like a thank-you. It feels like a habit."`) in the banner and the Conversation Log. Keep `LOC_S214_LILY_TURNAWAY_01` and `LOC_S214_ALEX_TURNAWAY_03` hidden. Update `scripts/batch5-tasks321-340.test.mjs:79` so scene 214 asserts the approved line and asserts the invented banner is absent.
503. **Remove invented Act VIII turn-away line (`src/game/store.ts:659-661`):** For 192, 193, 195, 197, 201, 208, remove `"<Name> turned Alex away. (Scene N)"` from the banner and the Conversation Log. Resolve with `applyAct8TurnAway` flags and skips only; do not add a replacement sentence. Keep Olivia 205's approved `LOC_S205_*` display.
504. **Fix task 438 (`scripts/batch6-tasks421-440.test.mjs:98-103`):** Replace the assertion that matches the invented line with a played-state check: each of 192, 193, 195, 197, 201, 208 turned away through `openTalk` leaves no `"turned Alex away. (Scene"` text in the banner or log, keeps its flags/skips, and advances to the documented next scene.
505. **Turn-away log consistency:** After 502–503, assert the Conversation Log for Lily 214 has exactly one entry equal to `LOC_S214_LILY_TURNAWAY_02`, and the six other Act VIII turn-aways add no log entry with invented text. Reload the save and confirm flags persist and the log (session-only, L3) does not resurrect invented text.
506. **rc24 trade-off record:** Keep current collapsed-chain replay unchanged. Add a Gabriel decision entry to `docs/story-review-queue.md` covering all 8 groups (101, 103, 105, 110, 116, 126, 160, 162): pre-rc24 saves that finished only a group's first scene cannot be told apart from rc24 saves that finished the whole chain, so stopping replay would drop prose on those legacy saves.
507. **Task 366 played home gates (`scripts/batch5-tasks361-380.test.mjs:185-195`):** Play Amber 83, Sarah 93, Lily 134, and Jess 166 through `openTalk` at low affinity without presetting turn-away flags. Assert each turn-away's flags and skips, then assert scene 217 is the active scene and opens.
508. **Task 370 named fixtures (`scripts/batch5-tasks361-380.test.mjs:217-233`):** Add fixtures named pre-`ed5cd7d` (v1 affinity −20..100), pre-`4abe2a1` (`*_room_done`), rc24 collapsed chains, and pre-Act-VIII. Load each through `normalizeSave`; assert turn-aways stay permanent, legacy padding stays stripped, and `activeStoryScene` is non-null (no soft-lock).
509. **Task 374 direct prose guard (`scripts/batch5-tasks361-380.test.mjs:250-266`):** Compare wired Acts III–VIII line text directly against `docs/story/WCD_Story_Prose.txt` at each line's `srcLine` (normalize curly quotes, ellipses, and whitespace only). Fail on any mismatch. Baseline at `41e5092`: 1,285 Act III–VIII lines, 0 mismatches.
510. **Loft exit (GM444, `src/game/store.ts:972-974`, `src/game/logic.ts:1322-1336`):** Record which door Alex entered (loft vs Loop café, Beverly vs Edgewater) and return him to that door's approach on exit. Entering must not be inferred from the first `DOORS` row for the scene.
511. **Store-level exit test:** Through `useGame.travel`, enter and exit `door-loft`, `door-cafe`, `door-edgewater`, and `door-beverly`. Assert the exit ward and spawn match the entered door's approach (loft −130.68, −26.22; café 27.72, 45.06). Save and reload inside the loft, then exit, and assert the loft approach is still used.
512. **Revert unapproved Lily 26 reword (`src/game/content.ts:154, 170`):** Restore `"You're a cute mess, though."` in both places and remove the `cute-mess flirt reworded` lock at `scripts/batch7-tasks461-480.test.mjs:434`, unless Gabriel has approved the reword. Do not change any other line.
513. **Hold On resume label (`src/game/logic.ts:1858-1863`):** While the Hold On passage (`act9_hold_on_1..5`) is the first unfinished step, the objective/pointer label must name the Hold On passage, not `"<scene 256 title> (Scene 256)"`. Use only existing approved Hold On text or a neutral system label; invent no prose. Keep 255 skipped.
514. **Owed Slice 4 checks 470/471:** Add dedicated tests that combat math yields no `NaN`/`Infinity` for zero stats, full HP, and empty foe lists, and that Guard and item use cannot push HP or DE below 0 or above max. Do not change combat numbers.
515. **Owed Slice 4 record:** In one test file, cite the existing test that covers each of batch 6 tasks 461–469 and 472–479 (enemy-phase unlock after defeat included), and list any item with no behavioral test. Add a behavioral test only for gaps found.
516. **Journal turn-away note audit (`src/game/journal-notes.ts:173`):** List the journal body `"<Name> turned Alex away at the door. That door stays closed."` as system status text in `docs/story-review-queue.md`. Do not rewrite it and do not treat it as canon prose. Assert it never replaces an approved turn-away line in the banner or Conversation Log.
517. **Gift-met timing check:** `hasMetWoman` counting every `SCENE_WHO` scene marks Lily met at scene 75 and Jess met at scene 61. Add a test that records the first scene at which each of the 7 women counts as met, and report whether that matches her first meeting. Change the rule only if it lets a gift reach a woman before any meeting; otherwise report only.
518. **Turn-away banner regression sweep:** After 502–504, sweep every gate turn-away (Anya 52, Riley 65, home gates 83/93/134/166, Act VIII 192–214) through `openTalk` and assert each banner is either an approved LOC line or empty/system status, never `"turned Alex away. (Scene N)"`.
519. **Docs accuracy:** Correct rc32 counts to the clean-box result (642 pass / 4 skip / 1 fail before 501; the post-fix counts after) and sizes to measured `dist` 8,236,719 / `.output` 8,291,628, or state the measurement method. Note the Lily 26 revert in the notes. Overlaps batch 7 task 505; do it once.
520. **Slice 1 gate:** Run `npm test` (both blocks), `npx tsc --noEmit`, `npm run build`, Anya BT, Riley BT, Dec 19 locks, and `release-check.mjs --run`. Record exact pass/skip/fail/todo counts. Do not start Slice 2 until 501–512 are done.

---

## Slice 2 — Dialogue, Speaker, Punctuation, Quote & Encoding Fidelity, Acts I–X (521–540)

521. **Verbatim guard for Act II:** Act II lines carry `src: "PROSE Lnnnn"` rather than `srcLine`. Parse that field and compare all 411 `act2.gen.ts` lines to `WCD_Story_Prose.txt`. Baseline: every line is found in the prose; report any line not at its cited source line. Scenes 43–45 stay pending; check text only.
522. **Verbatim guard for Acts IX–X:** Compare all 500 `act9-10.gen.ts` prose lines to their `srcLine`, stripping only a leading speaker label and surrounding quotes. Baseline: 0 missing. Exclude the approved Hold On passage from rewording; compare it only to its approved source.
523. **Act I pack fidelity:** Compare wired Act I lines (scenes 1–37) against `docs/story-packs/act1_v4_2b/` and the canon stub doc, and report lines that match neither. Do not apply the Act I v4.2b migration (conflict recorded, held).
524. **Speaker attribution sweep, Acts III–VIII:** For each wired line, check the speaker against the prose speaker label on its source line where the prose names one. Report mismatches by scene and `srcLine`. Known rulings to keep: Scene 131 `L4997` = Alexa, Scene 203 `L7600` = Riley, Scene 212 `L7990` = Alexa. Scene 98 caller stays neutral/held.
525. **Speaker attribution sweep, Acts IX–X:** Same check for scenes 217–293, including the group scenes 217 and the seven visits 283–287. Do not decide the 283–285 split.
526. **Narration speaker rule:** Assert narration lines use the existing narration speaker (`narr`/`Narration`) consistently within each act, and that the overlay renders them without a character nameplate. Report mixed labels; do not rename speakers in prose.
527. **Quote style fidelity:** Report lines whose quote characters (straight vs curly “ ” ‘ ’) differ from the source line. Fix only by restoring the source characters; never change words.
528. **Ellipsis and dash fidelity:** Report lines where `…` vs `...`, or em dash vs hyphen, differ from the source. Restore source punctuation only.
529. **Apostrophe fidelity:** Report curly vs straight apostrophes that differ from the source in wired lines, choice labels, and epilogues. Restore source characters only.
530. **Encoding guard:** Scan `src/game/*.gen.ts`, `story-loc.gen.ts`, and `content.ts` for mojibake (`Ã`, `â€`, `ï»¿`), U+FFFD, stray BOMs, and control characters. Baseline at `41e5092`: none found. Fail on any hit.
531. **Whitespace guard:** Report wired lines with leading/trailing spaces, double spaces, or embedded newlines that the source does not have. Fix mechanically only.
532. **Choice label source check:** For every choice label in Acts I–X, record whether it is verbatim prose, approved ADAPTED, or a generic stub. List generic invite stubs (`"I'm in."` / `"Not this time."`) without changing them.
533. **Wheel option fidelity, Acts I–II:** Compare the seven wheel options per scored scene to the Act I/II packs. Report any option text that is neither verbatim nor marked ADAPTED. Do not score Acts IX–X.
534. **Post-wheel reaction fidelity:** Compare post-wheel reaction lines to their sources, and confirm Scene 52 `dedupePost` still prevents the duplicated source line from displaying twice.
535. **Epilogue text guard:** Assert the 24 short epilogues are unchanged from the approved rc26 text and contain no TODO, placeholder, or raw id. TRUE keeps canon finale scenes 288–293.
536. **LOC string guard:** Assert every `LOC_*` value in `story-loc.gen.ts` matches its source text, and no rendered banner, log line, or choice shows a raw `LOC_` key or `{token}`.
537. **Unnumbered passages stay unwired:** Assert the three unnumbered passages (`L5282–L5411`, `L7499–L7576`, `L7627–L7732`) are not wired into any node.
538. **Source line order:** Within each wired scene, assert `srcLine` values are non-decreasing, and report duplicates across scenes other than documented collapsed chains and the Scene 52 duplicate.
539. **Lily 26 and blocker-phrase record:** After 512, record in `docs/story-review-queue.md` that the Lily 26 flirt line is restored and that any "Alex never calls a woman cute" reword needs Gabriel's approval. Do not reword other lines.
540. **Slice 2 record:** Report counts per act: lines checked, mismatches by type (words, speaker, quotes, punctuation, whitespace, encoding), and fixes made. Holds untouched.

---

## Slice 3 — Route Graph, Reachability, Soft-Locks, Turn-Away & Sleep-Expiry, Endings (541–560)

541. **Broken-link sweep:** Walk every `next` and choice target reachable from wired scene entries in Acts I–X. Fail on a missing target. Documented unwired 24/35/37 are not failures.
542. **Orphan node sweep:** List nodes no entry, `next`, or choice reaches, excluding the four stripped Riley beats and documented stripped padding. Report non-stripped orphans.
543. **Active-scene uniqueness:** For saves at each act boundary, assert `activeStoryScene` returns one scene and that its trigger is live in exactly one place.
544. **All-turn-away run:** Play a run that turns away Anya 52, Riley 65, home gates 83/93/134/166, and Act VIII gates 192–214 through `openTalk`. Assert the story reaches Act IX entry and an ending with no soft-lock.
545. **All-pass run:** Play a run that passes every gate and assert every gate's follow-up scenes play and no skip flag is set for them.
546. **Mixed interleaving:** Play runs where one woman is turned away and others pass (each of the 7 women turned away alone). Assert other women's scenes and flags are unaffected.
547. **Act VIII cascade matrix:** For each Act VIII gate, assert its documented skips (193 skips 194; 195 skips 196; 197 skips 198–199; 201 skips 202–204; 205 skips 206; 208 skips 209–211; 214 skips 215–216) and the next active scene.
548. **Home-gate permanence:** Assert a home-gate turn-away stays closed after reload and after later scenes, including pre-gate old saves (do not grandfather).
549. **Sleep-expiry matrix:** For Riley pre-65 optional scenes, assert finish-by expiry uses authored day + 21 grace, expiry happens on sleep, and mandatory Anya scene 4 and Riley 31/32/33 never expire. Do not change the grace.
550. **Sleep and story flags:** Assert sleeping, burnout, and zero energy at act boundaries never clear done/skipped/turn-away flags or advance a story scene by themselves.
551. **Scene 66 guard:** Assert `lily_bench` (scene 66) does not open through Act II shortcuts or `*_home_done`. The shortcut ruling stays held; test current behavior only.
552. **Act IX/X resume:** Assert resume opens only the first unfinished scene, Hold On skips 255 and resumes its passage, and legacy Act IX saves that already started resume while unstarted ones wait for Act VIII.
553. **Scene 286 Olivia matrix:** Assert all four combinations of Olivia 197 and 205 turn-aways; only both turned away plays the approved softened line.
554. **Ending thresholds:** Assert TRUE requires all ≥ +320, Good ≥ +290, Bad ≤ −150 at the boundary values (one below, exact, one above). Do not change SIGMA/LONER/LOSER rules.
555. **Ending tie behavior:** With two women at equal affinity, record which ending `selectEnding` picks and assert it is deterministic across reloads. Do not add a new tiebreak.
556. **Alexa branch matrix:** Assert Let her go plays 255 and keeps the journal; Hold On skips 255, plays the Hold On passage, applies its toll once, and wipes the journal per the existing rule. Memory-toll wording stays held.
557. **Ending replay and seen flags:** Assert `playEnding` before the finale marks nothing seen, the gallery lists only reached endings, and Continue after an ending does not replay the finale.
558. **Epilogue selection:** For each of the 25 endings, assert the card shows that ending's epilogue exactly, with no GAP notice.
559. **Determinism:** Run the all-pass and all-turn-away simulations twice and assert identical scene order, flags, and ending id.
560. **Slice 3 record:** Report reachability summary (293 rows), soft-locks found/fixed, and matrix results.

---

## Slice 4 — Journal, Conversation Log, Phone, Bonds/Gifts, Map, UI & Accessibility Story Surfaces (561–580)

561. **Log headers:** Assert every wired scene 1–293 logs a header with its canon title or place, never a raw node id or `undefined`.
562. **Log L1–L8:** In one file, assert the eight Dec 19 log defaults: pauses dialogue, last 200 entries including choices, session-only, affinity delta text, dialogue-only opening, 44 pt touch target, speaker names without portraits, phone messages excluded.
563. **Log after turn-away:** Assert the log after each approved turn-away (home gates, Olivia 205, Lily 214 after 502) shows the approved line with the woman's name as speaker, and Act VIII silent turn-aways add no invented line.
564. **Journal spoiler safety:** Assert unreached scenes never appear, skipped/missed/turned-away notes show `Scene N` without the title, and notes are newest first.
565. **Journal after Hold On:** Assert the Hold On wipe follows the existing rule and later scenes 256–293 still show notes without errors.
566. **Journal objective agreement:** Assert the Journal objective, HUD objective, and map pin name the same active scene in basement, café, crossroads, and one Act IX/X state.
567. **Phone threads:** Assert each of the 7 contacts appears only after meeting, unread clears on read, and phone text never enters the Conversation Log.
568. **Phone invite labels:** List phone invite choices that still use generic labels. Do not replace them (held).
569. **Bonds gate history:** Assert Bonds shows each woman's gates in order, passed vs turned away, and stays correct after reload, including Act VIII repair gates.
570. **Bonds gifts:** Assert all 16 gifts show, prices are $25–$150, +5 affinity, 1 per woman per 5 days, and unmet women cannot receive gifts.
571. **Map pins and labels:** Assert story pins use canon titles plus scene numbers, basement fallbacks pin to the bungalow only, and district/zoom-2 labels are real neighborhood names.
572. **Door labels and exits:** After 510, assert city door labels match `DOORS` and each interior exit returns to its own door approach.
573. **Pointer in interiors:** Assert the story pointer shows when the active trigger is in the current interior or basement.
574. **Missing node UX:** Assert a missing dialogue node shows `"That moment isn't available yet."`, logs a diagnostic, and shows no raw id.
575. **Panel flag safety:** Assert opening and closing Log, Journal, Bonds, Phone, Map, and Settings never changes story flags, in waking and dream states.
576. **Keyboard and modal isolation:** Assert panel shortcuts do not fire while a confirm dialog is open, including during dialogue.
577. **Text scale and reduce motion:** Assert both persist and reduce motion never skips dialogue, choices, or post-wheel text.
578. **Touch and ARIA:** Assert dialogue choices, Log, post-wheel Prev/Next, and gift buttons keep accessible labels and minimum touch height.
579. **Ending card UI:** Assert each ending card shows title, band/woman label, and epilogue, and returns to title without changing the save.
580. **Slice 4 record:** Report surface checks, mismatches, and fixes.

---

## Slice 5 — Legacy Save Matrices, Bundle Hygiene, Canon Guards, Doc Sync, Gold-Master Gate (581–600)

581. **Legacy matrix:** Load named fixtures for pre-`ed5cd7d`, pre-`4abe2a1`, rc24 collapsed chains, pre-Act-VIII, and pre-gate old saves. Assert no throw, story flags kept, turn-aways permanent, and no soft-lock.
582. **Affinity migration once:** Assert v1 affinity migrates to −500..+500 once and v2 saves are not migrated again.
583. **Act I v4.2b marker:** Assert `migrateAct1V42b` stays marker-only, lockout replies stay live, and `riley_cold` stays. Do not apply the migration (held conflict).
584. **Turn-away state in old saves:** Assert saves made before 502–503 load correctly after the banner change: flags unchanged, no invented text shown on reload.
585. **Slot isolation:** Save different routes (high-affinity Act IV, Hold On Act X, all-turn-away Act VIII) in slots 1–3; load each and assert no leakage of flags, affinity, `giftLastDay`, or phone state.
586. **Corrupt slots:** Assert corrupt or missing slot data is rejected without wiping other slots, and story flags in good slots survive.
587. **Save budget:** Assert a late-game save stays under 256 KB and reloads scene, flags, affinity, gear, bag, tally, and `giftLastDay`.
588. **Bundle hygiene:** Assert `.output` and `dist` stay under 10 MB with 0 GLBs and 0 mp3/wav/ogg, and bundles reference only the catalogued R2 base.
589. **Originals untouched:** Assert `docs/story/WCD_Story_Prose.txt` is unchanged from `41e5092` (ignore nothing) and no beats file is edited.
590. **Canon prose diff guard:** Assert no wired story line changed in this batch except the Lily 26 restoration (512) and approved turn-away display (502). List every changed line in the release record.
591. **ADAPTED allowlist:** Assert only approved ADAPTED lines display: Olivia 205 `LOC_S205_*`, Lily 214 `LOC_S214_LILY_TURNAWAY_02`, and other previously approved lines. Unapproved Act VIII ADAPTED lines stay data-only.
592. **Manifest sync:** Assert `docs/act3-8-manifest.md` Wired column matches `GROK_SCENES`. GAP 89/90 stay as recorded unless Gabriel rules.
593. **Review queue sync:** Assert `docs/story-review-queue.md` includes the rc24 trade-off (506), the journal note listing (516), and the Lily 26 record (539), and its GAP index matches the 27 GAP scenes.
594. **Pending decisions unchanged:** Assert `docs/pending-gabriel-decisions.md` still lists every open item undecided.
595. **Held assets:** Assert `PARKS_SAMPLE_ON === false`, `WCD-2780` unwired, and no Alex shoulder R2 upload.
596. **Dec 19 locks:** Run `scripts/dec19-locks.test.mjs` and record 9/9 or exact failures.
597. **Pack suites:** Run Anya BT and Riley BT; record 54 pass / 2 todo and 37/37 or exact failures.
598. **Build tag and docs:** Bump `BUILD_TAG` for this batch, update README and tag assertions, and record clean-box pass/skip/fail counts and measured bundle sizes.
599. **Gold-master gate:** Run `tsc`, build, `npm test` (both blocks), Anya BT, Riley BT, Dec 19 locks, online smoke, and `release-check.mjs --run`. Record exact counts and exit codes.
600. **Final record:** Suites green or exact failures, remaining GAP scenes, owner decisions still open, and holds unchanged. Commit; push only if the parent instruction says so.

---

## Gabriel-Gated Holds (DO NOT TOUCH, INVENT, OR SHIP)

- Scene 65 rough-cut pass vs canon prose conflict
- Remaining unapproved Act VIII ADAPTED turn-away lines (192, 193, 195, 197, 201, 208 — data-only)
- Hold On memory-toll wording
- Invite-label stubs; home-gate wheels/pop-ups and v2 scores for scenes 78–293
- Dream floors, Dreamstones, T2 armor, Mirror Self Confusion
- Scenes 43–45, 219–221, 283–285 splits; the three unnumbered passages
- GAP 89/90 wiring (held in the story queue even though `docs/tasks/batch7.md` 509–513 proposes it; wait for Gabriel/parent confirmation)
- Scene 98 caller; Scenes 131/132 source quotes
- SIGMA / LONER / LOSER thresholds; difficulty preview; Task 91 SFX swaps
- Parents' house interior; diner-mall layout; Alex shoulder R2 upload
- Scene 66 shortcut ruling; gift-limit scope
- rc24 collapsed-chain replay choice (keep replay; decision logged only)
- Act I v4.2b migration conflict
- Lily 26 "cute mess" reword (revert unless Gabriel approves)
