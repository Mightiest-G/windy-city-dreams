# Windy City Dreams — batch 6 tasks 401–500

Draft for Muse. Grounded in the repo at `a2e9f13`. Do not invent story prose, do not add Chrome-only tasks, do not weaken Dec 19 locks, do not decide items still open in `docs/pending-gabriel-decisions.md`, and do not upload to R2.

## Slice 1 — Open fixes from a2e9f13, then gift economy and Bonds (401–420)

401. Show the story pointer when the active trigger is in the current interior or basement. `src/game/overlay.tsx:1421` still returns null from `WakingMinimap` unless `save.scene` is `city` or `bronzeville`. Add an interior/basement pointer that reads `activeStoryScene` and `compassTo`, and test cafe, wells, laundry, track, and basement.
402. Correct the rc24 headline in `docs/batch2-release-notes.md:109` from `481 pass / 0 skip` to `477 pass / 4 skip / 0 fail` script tests + `55/55` TS.
403. Correct the rc25 headline in `docs/batch2-release-notes.md:158` from `508 pass / 0 skip` to `504 pass / 4 skip / 0 fail` script tests + `55/55` TS.
404. Correct the rc26 headline in `docs/batch2-release-notes.md:190` from `524 pass / 0 skip` to `520 pass / 4 skip / 0 fail` script tests + `55/55` TS.
405. Correct the rc27 headline in `docs/batch2-release-notes.md:222` from `542 pass / 0 skip` to `538 pass / 4 skip / 0 fail` script tests + `55/55` TS, and stop later sections from repeating the with-GLB count as the headline.
406. Make the happy-path simulation play Acts I–II from `newGame()`. `scripts/batch5-tasks361-380.test.mjs:59` still replaces the new-game save with `mk({ act2_s077_done: true }, 340)`. Play wired scenes 1–77 before 78, excluding documented unwired 24/35/37 and the scene 65 path only as already documented.
407. Show all 16 gifts in Bonds. `src/game/overlay.tsx:1696` still uses `giftsFor(c.id).slice(0, 6)`. Remove the slice and test that each woman can see every catalogue gift.
408. Test gift cooldown boundaries in `src/game/gifts.ts`: same woman on day +4 refused, day +5 allowed, and a gift to one woman never blocks another.
409. Test wallet guards in `giveGift`: price exactly equal to `save.money` succeeds and leaves 0; one dollar short is refused and leaves money, affinity, and `giftLastDay` unchanged.
410. Test unknown gift ids and unknown woman ids are refused without mutating the save.
411. Test `normalizeGiftLastDay` drops non-numeric, negative, and unknown-woman entries and keeps valid per-woman days across save/load.
412. Test gift affinity stays +5 (`GIFT_AFFINITY`) and does not apply a favorite bonus, unless a later approval says otherwise. Record favorites as display-only.
413. Test Bonds gift buttons are disabled with the refusal reason when the cooldown is active or money is short, and enabled otherwise, for all 16 gifts.
414. Test giving a gift does not change story flags, day, slot, or energy.
415. Test gift cooldown survives `normalizeSave` on a legacy save that has no `giftLastDay` (treated as never gifted).
416. Test the gift list order from `giftsFor`: favorites first, then price, then id, and that the order is stable.
417. Add a save/load round trip that restores `giftLastDay`, money, and affinity after a gift.
418. Test the Bonds gift price labels match `GIFTS` prices exactly, with no price outside $25–$150.
419. Keep the recorded per-woman interpretation of the 5-day gift limit in `docs/gabriel-approvals-20261226.md`, and add a regression that a global cooldown is not applied.
420. Slice 1 checks: tsc, build, npm test, Anya BT, Riley BT, lock suite, standalone `release-check.mjs --run`; record exact clean-box pass/skip/fail counts.

## Slice 2 — Endings, epilogues, gallery, and reset hygiene (421–440)

421. Test all 24 short epilogues in `src/game/endings.ts` `EPILOGUES` are non-empty and that TRUE uses the canon finale scenes 288–293.
422. Test `endingCard` returns no GAP notice for any of the 25 ending ids.
423. Test ending thresholds stay TRUE all ≥ +320, Good ≥ +290, Bad ≤ −150 (`src/game/endings.data.ts`). Do not change SIGMA/LONER/LOSER rules, which remain pending.
424. Test ending-selection tie behavior between two women with equal affinity, and document the existing tiebreak without inventing a new rule.
425. Test Let her go and Hold on both reach `playEnding`, and Hold on plays `act9_hold_on_1..5` then continues, with 255 skipped.
426. Test `playEnding` before the finale shows the card and marks no `ending_seen_*` flag.
427. Test the Journal Endings gallery lists reached endings and does not mark unseen endings as reached.
428. Test ending tally inputs survive save/load through the finale, extending the GM398 check to both Alexa branches.
429. Test New Game after an ending clears `ending_seen_*`, tally, gift cooldowns, and story done flags.
430. Test Continue/load after an ending restores the saved ending state without replaying the finale.
431. Test Credits can be opened from the ending flow and returns to title without changing the save.
432. Test Hold on is not presented as a loss (`validEndNotLoss`).
433. Test epilogue text shown on the card matches `EPILOGUES` exactly, with no extra invented lines.
434. Test scene 65 Riley home pass chain `riley_home_2` → `riley_home_4` still plays, and the turn-away path is unchanged.
435. Test legacy padding stays stripped: `amber_2_*`, `lily_2_*`, `olivia_2_*` beats absent, and `amber_return` / `lily_return` / `olivia_room` pending flags cleared on load.
436. Test generous finish-by: optional pack deadlines expire only after authored day + 21, and mandatory Anya scene 4 and Riley 31/32/33 never expire by day.
437. Test Olivia scene 205 turn-away still displays the three approved `LOC_S205_*` lines in banner and Conversation Log.
438. Test other Act VIII turn-aways still use the neutral status line unless their approved display text is already wired.
439. Test the endings panel label says short epilogue, not GAP, for non-TRUE endings.
440. Slice 2 checks with exact counts, including Anya BT 54 pass / 2 todo and Riley BT 37/37.

## Slice 3 — World, interiors, doors, map, and pointer agreement (441–460)

441. After the interior pointer exists, test objective, map pin, Journal line, and pointer name the same active scene in basement, cafe, and crossroads.
442. Inventory the basement-fallback rows in `src/game/scene-places.ts` and confirm each still has no matching playable place. Do not invent locations.
443. Test basement-fallback and crossroads map pins stay at the bungalow (`south-0`) only.
444. Test interior exit returns Alex to the matching city door approach, for cafe, wells, laundry, track, theater, argyle, and edgewater.
445. Test a live home gate 83/93/134/166 opens its non-rank door when the woman is unmet.
446. Test a door opened only by a story trigger does not offer an unmet resident's first meeting (`residentFirstMeetingBlocked`).
447. Test the Beverly rank-8 door stays shut when a story trigger is live in edgewater.
448. Test story trigger labels remain canon title plus scene number, never generic `Scene N`.
449. Test no Acts III–VIII story trigger is live in two locations at once after turn-aways.
450. Test district and zoom-2 map labels stay real neighborhood names with no invented Ave/St suffixes.
451. Test minimap fog does not hide the story pin for the active scene.
452. Test NPC prompt priority: a live story trigger is reachable and is not replaced by a resident greet.
453. Test the player cannot be left inside a closed building after a door rule changes; if the door shuts, an exit remains available.
454. Test storefront and interior bounds keep Alex inside walkable space for basement and one shop interior.
455. Test city door labels match `DOORS` in `src/game/city.ts`.
456. Test Act IX/X resume opens only the first unfinished scene, including Hold On skipping 255.
457. Test legacy Act IX saves that already started resume, and saves that have not started stay blocked before Act VIII is done.
458. Test `PARKS_SAMPLE_ON` stays false and WCD-2780 stays unwired.
459. Do not upload the Alex shoulder model. Record that approval 15 is still pending upload.
460. Slice 3 checks with exact counts.

## Slice 4 — Combat, audio, accessibility, and input hardening (461–480)

461. Test enemy-phase input lock releases after normal, fast, instant, Skip, Close, defeat, and leaving the floor.
462. Test turn order stays Alex first, then enemies in list order, and SPD never reorders.
463. Test status durations expire on the documented turn and do not persist across floors.
464. Test Factory F4 is three Mirror Selves and F5 is Real Alex.
465. Test `brokenFoes` resets on the next floor and Results lists only that floor's foes.
466. Test defeat never writes the Autosave, and floor/hall checkpoints write only when autosave is on.
467. Test round-half-up remains the default, with defeat-loss and Guard rounding down.
468. Test Weaving costs stay Recall Volley 7 DE and Lull Wave 8 DE.
469. Test softer Mirror reflect stays max(0, round(25% hit − 0.45 stat)).
470. Test combat math produces no NaN or Infinity for zero stats, full HP, and empty foe lists.
471. Test Guard and item use cannot drive HP or DE below 0 or above max.
472. Test Dreamstone exit is refused while an enemy is on Alex, and pending Dreamstone decisions stay unchanged.
473. Test every referenced BGM/SFX id exists in the 6 BGM + 103 SFX catalog, and pending SFX swaps stay unapplied.
474. Test Conversation Log and Phone repeated open/close do not start duplicate audio loops.
475. Test text scale and reduce-motion persist, and reduce-motion shortens only normal enemy-phase pacing.
476. Test keyboard panel shortcuts do not fire while a confirm alertdialog is open.
477. Test mocked gamepad navigation for menus and dialogue, with no browser.
478. Test focus order in Pause stays Resume, Save, Load, Settings, Journal, Bonds, Quit to title.
479. Test missing dialogue nodes show no raw node id and log a diagnostic.
480. Slice 4 checks with exact counts.

## Slice 5 — Hygiene, save resilience, docs, and gold-master gate (481–500)

481. Audit unused exports in `src/game/gifts.ts`, `src/game/endings.ts`, and `src/game/scene-places.ts`, and list any that are unused without deleting behavior.
482. Audit duplicate user-facing strings between `src/game/overlay.tsx` and docs, and list duplicates only.
483. Test corrupt slot JSON is rejected without wiping other slots.
484. Test missing slot data is rejected without wiping other slots.
485. Test `normalizeSave` on empty, partial, and extra-key saves does not throw and keeps story flags.
486. Test a late-game save stays under the documented 256 KB budget and reloads.
487. Test save/load restores scene, flags, affinity, gear, bag, tally, and `giftLastDay`.
488. Test `.output` stays under 10 MB with 0 GLBs and 0 mp3/wav/ogg.
489. Test built bundles reference only the catalogued R2 base.
490. Test `scripts/release-check.mjs --run` prints exact script, TS, Anya, Riley, and lock counts, with Anya todo separate.
491. Test release-check fails on a pack-suite failure and on a real auth divergence, while no-dev-server check:auth exit 2 is reported.
492. Test build warnings beyond the baseline fail the release check.
493. Keep `docs/perf-baseline.md` marked as Node timings, not FPS, and refresh the rc tag if timings are remeasured.
494. Keep the GM388 open index in `docs/story-review-queue.md` aligned with the 27 GAP scenes.
495. Keep `docs/act3-8-manifest.md` Wired column in sync with `GROK_SCENES`.
496. Test README lists the current build tag and the release-check command.
497. Test Conversation Log, Journal, Bonds, Phone, and Map open and close without changing story flags.
498. List remaining owner decisions from `docs/pending-gabriel-decisions.md` without deciding them: invite labels, Dream Floor conflicts, scenes 43–45, T2 armor / Confusion, SFX swaps, special-ending thresholds, difficulty preview, parents' house, shoulder upload.
499. Run the full gold-master gate: tsc, build, npm test, Anya BT, Riley BT, Dec 19 locks, online smoke, and standalone release-check; record exact counts.
500. Final slice record: suites green or exact failures, remaining GAP scenes, and owner decisions still open. Do not push.

