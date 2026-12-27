# Windy City Dreams — batch 7 tasks 501–600

Draft for Muse. Grounded in the repo at `41e5092` (rc32-tasks481-500). Do not invent story prose, do not add Chrome-only tasks, do not weaken Dec 19 locks, do not decide items still open in `docs/pending-gabriel-decisions.md`, and do not upload to R2. Keep `WCD-2780` held (`HOTDOG_2780_SLOT.url` and `sha256` null) and `PARKS_SAMPLE_ON = false`. Do not push unless the parent instruction says so.

Audit of `41e5092`: Needs changes. Clean-box `npm test` exits 1: script tests 642 pass / 4 skip / 1 fail (647 tests). The failure is `bug466 CI workflow` at `scripts/batch7-tasks461-480.test.mjs:116`, which still reads missing `.github/workflows/ci.yml`. The TS block does not run under `npm test`; run directly it is 55/55. `node scripts/release-check.mjs --run` exits 1.

## Slice 1 — Open fixes from 41e5092, then scenes 89/90 and played-state tests (501–520)

501. Make `bug466 CI workflow` stop failing the suite while `.github/workflows/ci.yml` is absent. `scripts/batch7-tasks461-480.test.mjs:116-120` still calls `read(".github/workflows/ci.yml")` and throws ENOENT. If the workflow still cannot be added, skip that test only when the file is absent and record the hold "workflow held: no workflows permission". If the file is added later, keep asserting `push:`, `pull_request:`, `npm ci`, `npx tsc --noEmit`, `npm test`, `npm run build`, and exact test counts. Acceptance: `npm test` exit 0 and both summary blocks printed.
502. Stop the docs from saying the CI workflow shipped. `docs/batch2-release-notes.md:340-342` and `docs/RELEASE_NOTES.md:46` still list CI workflow `.github/workflows/ci.yml` as delivered. Say it is held and absent, unless task 501 actually adds the file.
503. Correct the rc30 headline in `docs/batch2-release-notes.md:316-317` from `601 pass / 0 skip / 0 fail` to `597 pass / 4 skip / 0 fail` script tests + `55/55` TS. The with-GLB count may stay only as a parenthetical.
504. Correct the rc31 headline in `docs/batch2-release-notes.md:372-374`. It says `627 pass / 0 skip / 0 fail` and "clean-box 623 pass / 4 skip expected". The clean-box measurement at `343677a` was 622 pass / 4 skip / 1 fail, and the TS block did not run under `npm test` (direct run 55/55).
505. Correct the rc32 headline in `docs/batch2-release-notes.md:418-421`, `docs/RELEASE_NOTES.md:26-29`, and `docs/batch6-tasks481-500-audit.md` (task 500 suites). They say `647 pass / 0 skip / 0 fail` + `55/55` TS, "clean-box 643 pass / 4 skip expected", and sizes dist 8,232,431 / .output 8,283,090. Clean-box at `41e5092` is 642 pass / 4 skip / 1 fail, TS block not run under `npm test` (direct 55/55), `.output` 8,291,468 bytes, `dist` 8,236,713 bytes, 0 GLBs. Record the CI failure instead of "all steps passed".
506. Make the `/bronzeville` server 404 case-insensitive. `src/game/bronzeville-stage.ts:96-99` compares `path === "/bronzeville"`, so `/Bronzeville` and `/BRONZEVILLE` return false on a non-loopback host. Compare `path.toLowerCase()`, keep trailing-slash handling, and keep loopback dev allowed. Test `/bronzeville`, `/Bronzeville`, `/BRONZEVILLE`, and `/bronzeville/` on loopback and non-loopback hosts.
507. Drop corrupt `bag` rows in `normalizeSave`. `src/game/logic.ts:342` keeps `bag` as-is when it is an array, so `bag: [null, { id: "sword", qty: 1 }]` survives and `bagQty` (`src/game/dream.ts:740-741`) and `buyGear` (`src/game/shops.ts:58`) throw `Cannot read properties of null (reading 'id')`. Keep only plain objects with a string `id` and a finite `qty > 0`, in order. Test the slot round-trip and that valid rows are unchanged.
508. Coerce non-finite `dreamCoins`, `dreamStones`, and `energy` in `normalizeSave`. `src/game/logic.ts:373` keeps `dreamCoins: "abc"`, and `energy: "x"` survives. Use finite defaults, keep valid values and the normal energy range, and make `buyGear` refuse a non-finite wallet without mutating the save. Add these cases to the corrupt-save tests.
509. Port scene 89 from the shared canon prose. `docs/story/WCD_Story_Prose.txt` L3737–L3751 is the approved approximate first half of the shared L3737–L3767 range (`docs/gabriel-approvals-20261226.md:26-28`, split ~L3752). Copy those lines verbatim into a new `act3_s089` node. Do not rewrite, and do not duplicate lines into scene 90.
510. Port scene 90 from L3752–L3767 of the same shared range, verbatim, into `act3_s090`. Keep the approved approximate split at ~L3752. Do not invent a speaker or a choice that is not in the prose.
511. Wire the play order 88 → 89 → 90 → 91. `src/game/scenes.ts:98-99` currently maps `act3_s088` then `act3_s091`, and `src/game/act3.gen.ts:35` says scene 91 follows `act3_s088_done` while 89/90 stay unwired. After 88 is done, the next active scene must be 89, then 90, then 91. Add `act3_s089` and `act3_s090` to `GROK_SCENES`.
512. Update the GAP records after 89/90 are wired: `scripts/reachability-report.mjs:36` returns null for 89/90, `docs/act3-8-manifest.md:22-23` marks both Wired no, and the GM388 open index in `docs/story-review-queue.md` lists them as shared-prose unwired. Move only 89 and 90. Leave the other 25 GAP scenes and documented unwired 24/35/37 unchanged. Do not change prose outside L3737–L3767.
513. Play scenes 89 and 90 through the store from a save that has finished scene 88. Assert verbatim lines from L3737 and L3752, terminal done flags, no duplicated line across the two scenes, and that scene 91 is next. Do not jump the save to `act3_s091`.
514. Tighten the Olivia scene 205 turn-away into a played-state check. `scripts/batch5-tasks321-340.test.mjs:77` checks the banner contains `LOC_S205_OLIVIA_TURNAWAY_01`. Also assert `LOC_S205_OLIVIA_TURNAWAY_02` and `LOC_S205_ALEX_TURNAWAY_03` appear in the banner and the Conversation Log after `openTalk`, the turn-away flags are set, and a later save/load does not replay the turn-away.
515. Tighten the fogged-pin minimap check. `scripts/batch6-tasks441-460.test.mjs:145-153` finds the pin and then matches overlay source `pointerPt && active && (`. Drive the same pointer helper the minimap uses for a fogged hood and assert the pointer target is the active story pin, including an interior or basement scene if that helper is shared. Do not rely on a source regex alone.
516. Play slot Continue/load and assert the finale does not replay. Write a mid-story slot, call the same Continue/load path the title uses, and assert the restored node is the saved scene, not scene 288–293, and that ending flags are unchanged. Cover manual slots 1–3 and autosave.
517. Play Journal and HUD consistency. After a played scene, open Journal and read the HUD scene label from store state. Assert the journal entry, `storySceneIndex`, and HUD label name the same scene, and that opening and closing Journal does not change flags. Include one Act VIII–X scene.
518. After 501, rerun `npm test` and confirm both blocks run: script tests with 0 fail, and the TS block 55/55. Record the clean-box pass/skip/fail split, not the with-GLB count.
519. Run `node scripts/release-check.mjs --run` standalone with no manually started dev server. It must exit 0 and print exact script, TS, Anya, Riley, and lock counts. `check:auth` exit 2 with no dev server stays reported, not failed.
520. Record slice 1: exact counts, whether 89/90 are wired, and that pending decisions, `WCD-2780`, and `PARKS_SAMPLE_ON` are unchanged. Do not push.

## Slice 2 — 293-scene canon integrity and dialogue graph (521–540)

521. Sweep every dialogue node reachable from the wired scene entries and list nodes whose `next` or choice target is missing. Fail on any broken target. Do not count documented unwired 24/35/37 as broken.
522. List dialogue nodes that no entry, `next`, or choice can reach, excluding the four stripped legacy Riley beats (`riley_2_true`, `riley_2_bit`, `riley_2_bail`, `riley_return`) and other documented stripped padding. Fail if a non-stripped node is unreachable.
523. Sweep every dialogue line for an empty speaker or empty text. Report the node id and line index. Do not fill gaps with new prose.
524. Assert every wired scene in `GROK_SCENES` has a non-empty entry node, and every entry node maps back to that scene number.
525. Play a Conversation Log session longer than 200 lines through `appendLog` (`src/game/conversation-log.ts:11`, `LOG_CAP = 200`). Assert the oldest lines drop, the newest 200 remain in order, and the input array is not mutated.
526. Assert Conversation Log L1: opening the log pauses dialogue advance, and closing it resumes the same node. Use store actions, not source text.
527. Assert L3 and L5: the log is session-only and is not written into the save slot, and it opens only during dialogue (`canOpenLog`).
528. Assert L4: a past choice in the log shows the affinity delta toast text from `deltaText`, including a negative delta and zero.
529. Assert L7 and L8: log rows show speaker names with no portraits, and phone messages stay out of the log and in the phone panel.
530. Assert L2 and L6 in code: the stored log keeps choices as well as lines, and the touch Log control meets the existing 44 pt rule in the overlay source. No screenshot task.
531. For every scored wheel in Acts I–II, assert exactly 7 slots and that the seven scores are a permutation of +10/+7/+4/0/−4/−7/−10 (`SCORE_SET` in `src/game/dialogue.ts`).
532. Assert the affinity toast after a wheel choice matches the scaled delta applied to that woman, across a sample from each act that has a wheel. Acts IX–X wheel scoring stays deferred; do not invent scores.
533. Assert speaker names on played lines match the node speaker, and narration uses the existing narration rule (`isNarration`), for one played scene in each act I–X.
534. Sweep `sceneHeader` for scenes 1–293 and fail on empty, `undefined`, or a raw node id.
535. Assert home gates stay consistent after reload: Amber 83, Sarah 93, Lily 134, Jess 166, plus the other recorded home gates. A turned-away gate stays turned away on a pre-gate old save (Dec 19: do not grandfather).
536. Assert scene 65 pass-chain and Alexa Hold On prose resume after reload without replaying skipped lines, using the existing BT342 behavior.
537. Assert the four legacy Riley beats stay absent from play once the canonical pre-65 scenes are present.
538. Assert `sceneTriggerLabel` for every wired trigger in scenes 1–293 is non-empty and is not a raw node id. List scenes that fall back to `Scene N` without inventing titles.
539. Assert no canon line from L3737–L3767 appears twice after 89/90 are wired, and that scene 88 still ends at L3734.
540. Record slice 2 graph counts: broken targets, unreachable non-stripped nodes, empty lines, and log-cap result. Do not change pending story rulings.

## Slice 3 — Economy, shops, inventory, equipment, stats, progression (541–560)

541. Test every `DREAMAGE_SHOP` item in `src/game/shops.ts`: `buyGear` succeeds when coins cover the price, deducts the exact price, and adds the item once.
542. Test `buyGear` refuses a short wallet, an already-owned item, and an unknown id, and leaves the save unchanged. Keep the shop unwired from the world unless a later approval wires it.
543. Add pure `sellGear` beside `buyGear` only as an unwired helper: selling an owned unequipped item returns coins and removes it; selling a missing item is refused without mutation. Do not wire it into the HUD.
544. Add pure `equipGear` with slot validation: wrong slot refused, duplicate equip refused, unequip returns the item to the bag. Keep it unwired.
545. Assert money never goes below 0 through gifts, shop buys, and travel costs that already exist. A purchase that would go negative is refused.
546. Assert gift rules stay as approved: 16 gifts, price $25–$150, +5 affinity, 1 per woman per 5 days. Day +4 refused, day +5 allowed, and one woman does not block another.
547. Assert job or shift rewards that already exist in content change money only by the documented amount and advance the time slot once. Do not add a new job economy; SIGMA stays unreachable while the K51 job economy is not ported (`src/game/endings.ts:381`).
548. Assert activity energy cost cannot drive `energy` below 0, and a refused activity leaves day, slot, and money unchanged.
549. Assert `waitHour` (`src/game/logic.ts:819`) advances one slot and triggers burnout only under the existing rule.
550. Assert `sleep` (`src/game/logic.ts:760`) is bed-only, rolls the day forward by 1, and restores energy under the existing rule.
551. Assert burnout (`src/game/logic.ts:696`) does not double-apply on reload and does not clear story flags.
552. Assert T1 equipment stat math uses round half up, with the defeat-loss and Guard round-down exceptions unchanged.
553. Assert spear and gloves stay Body, max HP stays 200, and equipping T1 gear does not change those locks.
554. Keep T2 armor report-only. Run `scripts/sim-t2-mirror-confusion.mjs` and assert finite output for the +1 per piece proposal and 1-of-3 Mirror Self Confusion. Do not apply T2 stats or Confusion in combat.
555. Assert bag quantity stays consistent after buy, equip, and unequip: no negative qty, no duplicate bag rows for the same id unless the existing model stacks them.
556. Assert Dreamage/`dreamCoins` and `money` are separate wallets: a gear buy does not spend `money`, and a gift does not spend `dreamCoins`.
557. Assert carried Dream Energy clamps to max, and the chocolate note fires only when DE actually increases.
558. Assert level-up and results do not write negative XP or currency, and defeat loss keeps its round-down exception.
559. Assert inventory and gear survive save/load, including a bag that `normalizeSave` has cleaned of corrupt rows.
560. Record slice 3: shop guards, wallet separation, sleep/burnout, T1 rounding, and T2 still report-only.

## Slice 4 — Save/load migration, multi-slot isolation, fuzzing, SSR smoke (561–580)

561. Build a migration matrix for legacy saves named in existing tests: porch1, act1, act2, and rc20 through rc31 fixtures if those fixtures exist. Load each through `normalizeSave` and assert no throw, story flags kept, and affinity scale migrated once.
562. Assert a pre-gate old save keeps the turn-away globally across Anya, Riley, and later women. Do not grandfather missed early scenes.
563. Assert `migrateRunHp` and `migrateWillpower` keep HP at or below 200 and do not lose spent stat points.
564. Assert `normalizeTally` initializes a legacy partial tally and does not double-count on reload.
565. Write different progress into slots 1, 2, 3, and auto. Overwrite slot 2 and assert slots 1, 3, and auto are byte-identical.
566. Delete one slot and assert the others stay used, and Continue/newest resolves to the newest remaining used slot.
567. Assert a damaged slot does not become the Continue target, and loading it does not wipe other slots.
568. Fuzz every top-level `Save` field in `src/game/types.ts:206` with null, a string, a number, an array, and a wrong object. `normalizeSave` must not throw, and a later `bagQty`, `buyGear`, and `waitHour` must not throw.
569. Fuzz truncated JSON, empty string, and non-object slot payloads. The slot reads damaged or empty, never throws.
570. Assert extra unknown keys survive `normalizeSave` and valid story flags stay set.
571. Assert a late-game save stays under the documented 256 KB budget and reloads scene, flags, affinity, gear, bag, tally, and `giftLastDay`.
572. Assert quota failure on `writeSlot` does not corrupt an existing slot.
573. Start `node server/index.mjs` from the test and GET `/`. Expect HTTP 200 and no `unhandledRejection`.
574. GET `/bronzeville`, `/Bronzeville`, and `/BRONZEVILLE` with a non-loopback Host and expect 404; loopback stays 200.
575. GET `/favicon.svg`, `/manifest.webmanifest`, and `/robots.txt` and expect HTTP 200.
576. Assert SSR of `/` includes the game title and does not embed a GLB.
577. Assert an unknown route returns the existing not-found behavior without an unhandled rejection.
578. Assert save version 1 affinity migrates to the −500..+500 scale once, and a version 2 save is not migrated again.
579. Assert Conversation Log contents are not present in a written slot record.
580. Record slice 4: migration matrix rows, fuzz cases, and server status codes. Do not upload assets.

## Slice 5 — Full-run simulation, cleanup, parity, and gold-master gate (581–600)

581. Play a deterministic run from `newGame()` through Acts I–II before Act III. Do not start from `act2_s077_done`. Skip only documented unwired 24/35/37.
582. Continue that run through Acts III–VIII, taking the played scene path, including newly wired 89/90 if slice 1 landed.
583. Continue through Acts IX–X to an ending. Record the ending id and the scenes visited.
584. Drive a TRUE ending branch with the kept threshold TRUE all ≥ +320, and assert the canon finale prose path.
585. Drive a Good ending branch at ≥ +290 and a Neutral branch between the kept bands, without changing thresholds.
586. Drive a Bad ending branch at ≤ −150.
587. Drive Hold On and Let Go / Let Her Go branches and assert Hold On toll applies once and the journal wipe matches the existing rule.
588. Report SIGMA, LONER, and LOSER reachability from `selectEnding` without changing their pending rules. SIGMA remains unreachable while the job economy is not ported, unless the code already says otherwise.
589. Assert the 25 ending epilogues stay non-empty and gallery lock order is unchanged.
590. Audit unused files under `src/game/` that no tracked import reaches, and list them only. Do not delete behavior in this slice.
591. Run `npx tsc --noEmit` and fix only real type errors introduced by this batch. Do not loosen strictness to hide an error.
592. Assert `.output` stays under 10 MB with 0 GLBs and 0 mp3/wav/ogg, and built bundles reference only the catalogued R2 base.
593. Assert the audio catalog still parses to 6 BGM + 103 SFX, and online smoke still reports all 109 BGM/SFX R2 URLs HEAD 200. Do not upload.
594. Assert `docs/act3-8-manifest.md` Wired column matches `GROK_SCENES`, including 89/90 after they are wired.
595. Assert `docs/pending-gabriel-decisions.md` is unchanged by this batch, and the open items stay listed undecided.
596. Assert `PARKS_SAMPLE_ON === false` and `WCD-2780` stays unplaced (`url` and `sha256` null). Assert no new R2 upload is recorded.
597. Assert `BUILD_TAG` and the README subtitle name the same current tag for this batch, and release notes use the clean-box pass/skip/fail split plus 55/55 TS.
598. Run Anya BT, Riley BT, and `scripts/dec19-locks.test.mjs`. Record exact pass/fail/todo counts. Dec 19 locks stay 200 HP, floor enemies, softer Mirror reflect, spear/gloves Body, 2-phase fear shield, and round half up with the documented exceptions.
599. Run the gold-master gate: tsc, build, `npm test` with both blocks, Anya, Riley, Dec 19 locks, online publish-smoke, and standalone `node scripts/release-check.mjs --run` with no manual dev server. Record exact counts and exit codes.
600. Final record: suites green or exact failures, remaining GAP scenes, owner decisions still open, and holds unchanged. Do not push.
