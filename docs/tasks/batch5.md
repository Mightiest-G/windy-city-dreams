# Windy City Dreams — Muse Batch #5 (Ordered Tasks 301–400)

Baseline audited commit: `3edbfc1` on `Mightiest-G/windy-city-dreams` (`main`).
Rules: Node/TS only, no browser-only tasks. No invented prose. Do not wire unapproved ADAPTED lines, including `LOC_S205_*`. Do not change Dec 19 locks or decide items in `docs/pending-gabriel-decisions.md`.

## Slice 1 — Fixes from 3edbfc1, then story trigger placement (301–320)

301. Correct `docs/batch2-release-notes.md` rc22 counts: it says "457 pass / 0 fail / 0 skip script tests"; measured is 453 pass / 4 skip / 0 fail script tests + 55/55 TS. The 4 skips are local-GLB-absent cases.
302. Task 297 gap: `scripts/batch4-tasks281-300.test.mjs:121` only walks Act VIII 191–216 by setting flags. Add a playthrough test that starts from New Game and advances dialogue through the store until every mandatory scene 1–293 is reached on the all-pass path.
303. Correct the Olivia note in `docs/story-review-queue.md` (Act VIII section): `LOC_S205_OLIVIA_TURNAWAY_01/02` and `LOC_S205_ALEX_TURNAWAY_03` exist in the v4.3.3 pack and are marked ADAPTED (`GATE_TURNAWAY_SPEC_v4_3_3.md:161-162`). Say they are pending approval, not that no text exists. Do not wire them.
304. Extend the save round-trip test (`scripts/batch4-tasks281-300.test.mjs:194`) to save in the middle of a dialogue chain, reload through the slot reader, and assert the same node, flags, and Conversation Log entries.
305. Add a legacy-save test: a pre-Act-VIII save with `act2_s077_done` and Jess resolved, but no Act III–VIII flags, can reach scene 78 and continue to scene 216 and the Act IX entry.
306. Add a test that the Act IX legacy re-entry bridge (`act9EntryWhen` in `src/game/logic.ts`) never opens 217 for a save that has not started Act IX and has not finished scene 216.
307. Inventory every Acts III–VIII story trigger in `src/game/logic.ts` whose label is the generic `Scene N` (lines 1700–1711, 1766, 1823) and write the list with scene number, current scene id, and current coordinates to `docs/scene-trigger-inventory.md`.
308. Add a data table `src/game/scene-places.ts` mapping each wired scene 78–216 to its canon location title from `docs/story/wcd_home_and_midarc_prose_ranges.md` Part 3, with no new prose.
309. Map each canon location in `scene-places.ts` to an existing playable `SceneId` or city district already used by the game (`src/game/types.ts` SceneId, `src/game/city.ts`). Where no matching place exists, mark it `basement-fallback` and log it; do not invent locations.
310. Move Act III triggers 78–82 and 84 from the basement fallback to their mapped places where a place exists, keeping the same story-order gates.
311. Move Act III triggers 85–92 to their mapped places where a place exists, keeping the same gates, including 91 after 88.
312. Move Act III triggers 95–100 to their mapped places where a place exists, keeping 95 after 94 or a Sarah turn-away.
313. Keep Act IV dream scenes 101–119 on their dream-side triggers; only relabel them from `Scene N` to the canon location title.
314. Move Act V triggers 120–133 and 135–145 to their mapped places where a place exists, keeping Lily pass/turn-away gates.
315. Move Act V triggers 146–164 to their mapped places where a place exists, keeping scene-number order for 156–157.
316. Move Acts VI–VII triggers 165, 167–189 to their mapped places where a place exists, keeping Jess pass-only follow-ons.
317. Move Act VIII triggers 191–216 to their mapped places where a place exists, keeping 192 in scene-number order and 210 after 208.
318. Replace remaining generic `Scene N` trigger labels with the canon location title plus scene number, for triggers that stay on the basement fallback.
319. Add a test that every moved trigger keeps its previous gate: for each scene, the flag states that made it live before the move still make it live, and no earlier scene becomes skippable.
320. Slice 1 checks: tsc, build, npm test, Anya BT, Riley BT, lock suite; record exact counts.

## Slice 2 — Objective pointer and waking-loop integration (321–340)

321. Add an active-scene resolver that returns the next live story trigger across all locations, derived from the existing `when` gates, with no new story text.
322. Objective tracker: when no earlier objective applies, `objective()` (`src/game/logic.ts:543`) names the active scene's canon location title and scene number.
323. Add a map pin for the active story scene on the waking map, using the mapped place from `scene-places.ts`; no pin for `basement-fallback` scenes beyond the basement.
324. Add a minimap/compass pointer toward the active story trigger when it is in the current location.
325. Journal: show the active scene's canon location and scene number as the current objective line, titles only.
326. Test that the objective, map pin, and Journal pointer always agree on the same active scene across Acts III–VIII.
327. Test that after each turn-away (Amber 83, Sarah 93, Lily 134, Jess 166) the pointer advances to the documented next scene and never points at a skipped follow-on.
328. Day/time progression: test that finishing a waking story scene advances time only where the existing slot rules already do, and does not skip days.
329. Sleep guardrail: test that sleeping advances to the next day and does not clear story done flags for Acts III–VIII.
330. Energy guardrail: test that energy reaching zero routes to the existing rest/sleep behavior and does not drop an active story trigger.
331. Burnout guardrail: test the existing burnout state cannot soft-lock the story chain; the next story trigger remains reachable after recovery.
332. Phone thread history: test that phone threads keep their message history across save/load and stay excluded from the Conversation Log (L8).
333. Phone unread count: test the unread marker clears when the thread is opened and survives reload.
334. Conversation Log headers for scenes 78–216: test every wired scene header uses the spec location/title split.
335. Conversation Log cap: test the log keeps the last 200 lines and choices (L2) and is session-only (L3).
336. Act titles: test `actTitle` advances III through X only from done flags, including GAP-covered scenes.
337. Bonds "What happened": test each woman's list includes reached Acts III–VIII scenes and excludes GAP scenes with no node.
338. Journal Notes ordering: test reached scenes list newest first across Acts II–VIII.
339. Add a test that no story trigger from Acts III–VIII is live in two locations at once.
340. Slice 2 checks with exact counts.

## Slice 3 — Combat, equipment, UI, accessibility, audio (341–360)

341. Combat: add a regression test that enemy-phase input lock releases after normal, fast, instant, Skip, and Close, and never stays locked after leaving the floor.
342. Combat: test fixed turn order stays Alex first, then enemies in list order, and SPD never reorders.
343. Status effects: test existing status durations expire on the documented turn and do not persist across floors.
344. Boss encounters: test Factory F4 three Mirror Selves and F5 Real Alex still match the Dec 19 floor roster.
345. Dream Floor: test `brokenFoes` resets on the next floor and Results lists only that floor's foes.
346. Dream Floor: test defeat never writes the Autosave checkpoint, and floor/hall checkpoints write only when autosave is on.
347. Equipment: test equip/unequip updates stats and persists through save/load.
348. Inventory: test item use consumes quantity, cannot go below zero, and respects full HP/DE.
349. Dreamstones: test the existing exit rule refuses exit while an enemy is on Alex, without changing pending Dreamstone decisions.
350. Results: test `checkpointSaved` reflects the actual autosave result on floor clear, hall clear, and defeat.
351. HUD: test Pause order remains Resume, Save, Load, Settings, Journal, Bonds, Quit to title, with the unsaved-progress confirm.
352. Save/Load: test loading a slot restores scene, flags, affinity, gear, and bag exactly.
353. Save/Load: test corrupt or missing slot data is rejected without wiping other slots.
354. Accessibility: test text scale and reduce-motion settings persist and reduce-motion shortens enemy-phase pacing only.
355. Gamepad: add a Node test of the gamepad navigation mapping for menus and dialogue using a mocked pad state, without a browser.
356. Audio: test every BGM/SFX id referenced by code exists in the audio catalog, and no pending SFX swap from `docs/pending-gabriel-decisions.md` is applied.
357. Audio: test Conversation Log and Phone do not start duplicate audio loops when opened and closed repeatedly.
358. Camera: keep the south-16 clearance regression at lerp 0.05/0.10/0.18 and add one interior case.
359. City map: test zoom-2 labels remain real neighborhood names with no invented Ave/St suffixes.
360. Slice 3 checks with exact counts.

## Slice 4 — End-to-end playthrough simulations (361–380)

361. E2E simulation: full Act I to X happy path from New Game through the finale, asserting each mandatory scene is visited in order.
362. E2E simulation: Amber 83 turn-away path reaches the next documented scene.
363. E2E simulation: Sarah 93 turn-away skips 94 and reaches 95.
364. E2E simulation: Lily 134 turn-away skips 135–137 and opens 138 with the approved bridge line.
365. E2E simulation: Jess 166 turn-away skips 167–172 and reaches 173.
366. E2E simulation: all four home gates turned away in one run still reaches scene 217.
367. E2E simulation: Alexa "Let her go" finale reaches `playEnding` and marks the ending seen.
368. E2E simulation: Alexa "Hold on" finale reaches `playEnding`, and Hold-on prose stays unwired (pending).
369. E2E simulation: `playEnding` before the finale shows the card without marking an ending seen.
370. Legacy migration simulation: pre-ed5cd7d, pre-4abe2a1, and pre-Act-VIII saves load, keep permanent turn-aways, and do not soft-lock.
371. Legacy migration simulation: old saves with `*_room_done` home flags do not reopen resolved gates.
372. Reachability report: write a script that prints every scene 1–293 and whether it is reachable, wired, a home gate, or a logged GAP.
373. GAP guard: test the unwired GAP list stays exactly 89, 90, 151, 154, 171, 172, 179, 183, 186, 188, 190, 209 unless the review queue changes.
374. Verbatim guard: test every wired Acts III–VIII line is a substring of its prose range.
375. No-invention guard: test Acts III–VIII terminal choices set only done flags, with no affinity effects.
376. ADAPTED guard: test `LOC_S205_*` Olivia turn-away lines are not referenced by `src/game`.
377. Lock guard: run `scripts/dec19-locks.test.mjs` inside the E2E suite entry point.
378. Owner-decision guard: test pending items (Gift $25, Difficulty preview, scene 65 stub, Amber legacy strip) are unchanged.
379. Determinism: run the happy-path simulation twice and assert identical scene order and flags.
380. Slice 4 checks with exact counts.

## Slice 5 — Budgets, release gate, docs (381–400)

381. Bundle budget: test `.output` stays under 10 MB and contains 0 GLBs.
382. R2 budget: test the built bundle references only catalogued R2 asset URLs, with `PARKS_SAMPLE_ON = false` and WCD-2780 unwired.
383. Release check: make `scripts/release-check.mjs --run` print exact pass/skip/fail counts for script and TS tests.
384. Release check: fail if any pack suite has a failure, and print the Anya todo count separately.
385. Zero-warning build: capture build stderr and fail the release check on new warnings, listing existing ones as a baseline.
386. Performance baseline: record Node-side timings for content load and story graph walk in `docs/perf-baseline.md`, marked as not FPS.
387. Save size: test a late-game save serializes under a documented size and reloads.
388. Story review queue: consolidate open GAP and pending entries into one index with scene numbers.
389. Manifest: keep `docs/act3-8-manifest.md` Wired column in sync with `GROK_SCENES` via a test.
390. Docs: update the README build tag subtitle and list test commands including release-check.
391. Release notes: add a batch 5 section with exact measured counts, not rounded claims.
392. Build tag: bump `BUILD_TAG` for the batch 5 slice and update assertions.
393. Error handling: test a missing dialogue node shows no raw node id to the player and logs a diagnostic.
394. Error handling: test failed asset loads keep the existing fallback block behavior.
395. Input: test keyboard panel shortcuts do not fire while a confirm dialog is open.
396. Accessibility: test story trigger labels use canon location titles rather than generic `Scene N`.
397. Regression: test Conversation Log, Journal, Bonds, Phone, and Map open and close without changing story flags.
398. Regression: test ending selection inputs (tally) survive save/load through the finale.
399. Final release-readiness run: `node scripts/release-check.mjs --run` plus E2E simulations, exact counts recorded.
400. Final slice commit with all suites green; list remaining GAP scenes and owner decisions.
