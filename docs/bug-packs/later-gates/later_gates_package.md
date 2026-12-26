# WCD rc7-later-gates (local package)

Staged Saturday, Dec 5, 2026 (CT, America/Chicago). This is local only: nothing was applied, uploaded, published or sent in chat on grok.com, and no messages were sent. The package is in `/workspace/later_gates_grok/`. The sim tree is `/workspace/later_gates_sim/`, copied from `/workspace/act2_v11a_aff_sim`, which was left untouched.

Source: Story Editor's v4.3.3 handoff `/workspace/research/wcd-scenes/v4.3.3_handoff/`. GM approved it for handoff on Dec 5 at 4:00 PM CT, and the user approved SE's five new lines. `sha256sum -c` passed on all three files:
- later_gates.v4_3_3.json `49cf3ec83f724d172a1e76d84392370979278c1de9ae381421e7e31e686bc5e2`
- loc/en.later_gates.v4_3_3.json `d3ae1ccb1d1a370c3f012b75c5591abbcf8707a2cd70eaa196312153b388ec33` (47 keys, copied verbatim)
- wcd_later_gates_route.v4_3_3.json `adb97bd1b81b2a8aab69332dbf42fd77a4a4aec76aeb44c8b7f84b4dc3a7e7e4`

Ship order: Act I, affinity, Act II, hall-cam, **later-gates**, diner-mall, city-map, save-settings. Part A accepts `rc7-act2-v11a` or `rc7-hall-cam`, and only when the Act I, affinity and Act II markers are all present (AND). H1 sets BUILD_TAG to `rc7-later-gates` and retags 19 asserts.

## What changed
- **Gates enforced:** second date ≥ 0 (unchanged, already enforced by the affinity package), home ≥ +20 and Act VIII repair ≥ +40.
  - `GATES_ENFORCED.home` covers riley, amber, lily, jess, sarah and olivia. **Anya is left out while 52 holds.**
  - `actVIIIRepair` covers all seven women. That makes 13 enforced later gates.
- **Nov 22 turn-away rule** (new `src/game/later-gates.ts`):
  - A missed gate sets `<w>_<gate>_done` and `<w>_<gate>_turnaway`, then plays SE's 3-line turn-away chain (`lg_*` nodes).
  - Same-visit follow-ons are skipped.
  - Skipped scenes score nobody, Riley included (`applyAffinity` returns 0 through `laterSceneScores`).
  - There is no retry or make-up, and her route stays open.
- **Per-route outcomes:**
  - Lily: a 134 turn-away skips 135–137, and 138–144 play, with the bridge (`s138_lily_bridge`) replacing the 138 opener.
  - Olivia: 198–199 stay skipped. 286 is softened only if both 197 and 205 were turn-aways.
  - Amber: a 201 turn-away skips 202–204.
  - Scene 54: Alexa variant after Anya's 52 turn-away.
  - Lily 214: new line 2.
  - Anya later line: loc key and resolver only (see Known issues).
- **Data:** `src/game/later-gates.data.ts` is generated from the handoff. It holds 14 gate rows, 4 variants and all 47 loc keys verbatim, and the generator asserts that the text equals the loc.
- **Old saves:** `migrateLaterGates` runs after the Act I and Act II migrations on load and only touches enforced gates.
  - It marks a gate `_done` if the save already shows that phase happened: the gate scene, a follow-on or a still-play scene is attended, or a stray `_played`/`_turnaway` flag exists. It sets `_played` too unless a turn-away was recorded.
  - A phase that already happened therefore can never trip the gate on load.
  - The migration is idempotent and returns the same object when nothing changes.
  - No live save can have reached these scenes yet, because they have no nodes in the build.

## Files (safe.diff, 11 files)
- **Modified:** `src/game/affinity.ts`, `content.ts`, `dialogue.ts`, `endings.data.ts`, `logic.ts`, `store.ts`, `scripts/wcd-adv-affinity.test.mjs`, `scripts/wcd-affinity-raw.test.mjs`
- **New:** `src/game/later-gates.ts`, `src/game/later-gates.data.ts`, `scripts/wcd-rc7-later-gates.test.mjs` (29 tests)
- Not touched: src/lib, server, auth, .vercel and Grok's extras.

| File | sha256 |
|---|---|
| safe.diff | 84f402b2669dddbddc90c026333afea383b277b3e8a8ade1789cb2bba5eb5772 |
| MERGE_INSTRUCTIONS.md | 49de3d74eb96306ded898d6404580d63cafbe47704a5a48672849704c2319d66 |
| READBACK.md | c9f31247bf482a96aeb69b70d841dccb7628894a88fbe4448eaf8e3f9e5417c4 |
| partA.sh | e6f9eefb48be993c5e21ea6879ec5aaa0891beb85894ba31114981c11b306685 |
| partB.sh | 4127717f2b3c3b9b7dec41d664d16a269e24eef0cc8a3fe5a035a8b2ab7bf5d2 |
| h1.sh | a69c3257a129075685b74971cc1dda21b165044969364e946f0c1a013e731a73 |
| readback_lib.py | 2d98843522c72a2d3bdb2c6551085f56702ad05c614520b254563e1c7d9c7f89 |
| probe.mjs | 23433f9496ecef9e0aa74e76f8b61b56d82ba70f47af2747de2223b588828e4d |
| wcd-rc7-later-gates.test.mjs | b973cf0af02c52bec43645adad8e4ec316abd469b2012ba6de608fbf55877e86 |
| GROK_PROMPT.txt (not uploaded) | aa20b4e452199bb69b795260dd2524aa80ddbcee8e7f31ddc053035c22bdfc76 |
| prove_readback.sh (local) | 559e01dee940f44727fc4bbd469706b244cd98410429dcd8de6e04c71cb05a90 |

SHA256SUMS covers the 9 upload files, and `sha256sum -c` passes on all of them.

## Verification
- **Act II tree + later-gates:** tsc 0, vite build 0. Full suite 859 tests, 851 pass, 8 fail. The base was 830 tests with the same 8 failures, all local grok-pwa-plugin / og:image tests. Grok's gate holds: failures stay at 48, and the total equals PRE_TOTAL plus 29.
- **Hall-cam full tree + later-gates:** Part A READY (PRE_TAG rc7-hall-cam, H1_EXPECT=19). Part B READY (165 PASS). tsc 0, build 0. Full suite 871 tests, 863 pass, 8 fail; the base was 842 tests with the same 8 failures (identical names).
- **New tests (29):**
  - Every gate path at the threshold and one below.
  - Follow-on skips and no scoring on skipped scenes (Riley included).
  - Each variant, Anya home not enforced, 52 still on hold, and old-save migration.
  - One sim per route with a turn-away.
- **prove_readback:** 31/31 OK. Correct trees return READY 4 times and every plant returns STOP (27). The plants are:
  - anya in home gates
  - missing turnaway flag
  - skipped scene still scoring
  - wrong threshold
  - missing loc key
  - tag without earlier markers
  - crash

## Coexistence
- **Hall-cam v4** (`fda145cc…`): no files are shared. Each applies with fuzz 0 on top of the other.
- **Diner-mall:** v1 (`43dd5470…`), v2 (`c6b550e5…`) and v3 (`3790da94…`) all dry-run with fuzz 0 on the hall-cam + later-gates tree.
  - Diner v3 Part A on that tree returns PRE_TAG rc7-later-gates, all five markers true, READY. Its markers match this package's file names (`src/game/later-gates.ts`, `scripts/wcd-rc7-later-gates.test.mjs`).
  - v1's ACCEPTED_TAGS lacks rc7-later-gates, so use v2 or v3.
  - Diner v2/v3 also require the hall-cam marker. If hall-cam does not ship before later-gates, diner's EXPECTED_STACK needs hall-cam dropped.

## Known issues
- **N5/N6 are pending with scene 52** and were not built. 52 stays on hold (`ACT2_ANYA_HOME_MODE 'hold'`) and Anya's home gate is not enforced.
- **The Anya later-line variant is not wired** to a live node (`LATER_ANYA_LATER_WIRED = false`). Its loc key and resolver ship.
- **The later-act scenes (beyond 77) have no live nodes.** Except for the held 52, every gate effect stays dormant in the live game until that content arrives. PF cannot trigger a turn-away live yet.
- When 52 is built, act2's `applyAnyaHomeTurnaway` must be reconciled with the generic engine.

## Risks
- `applyAffinity` gained an optional 6th parameter, `scene`. Existing callers are unchanged, and the popup now passes its scene.
- The migration runs on every load. It is idempotent and returns the same object when nothing changes.
- A missing loc key throws at module import. This is deliberate so a broken loc fails loudly, but a bad merge would crash on load. Part B checks all 47 keys.
- A turn-away calls `attendScene` and `advanceDateSlot` (following the Act II precedent), which affects the LOSER tally and slot use.
- The Bonds panel is unchanged (`inBuild` stays false for later scenes).

## Post-publish PF checklist
**Now (live):**
- [ ] The game loads, and a fresh save and an old (pre-later-gates) save both load without errors.
- [ ] Scene 52 is still held, with the invite pending and no Anya home gate.
- [ ] Second-date gate behaviour is unchanged (≥ 0 passes, −1 turns away).
- [ ] Wheel and popup scoring are unchanged in Acts I and II, and the Bonds panel is unchanged.

**Once the later-act scenes are live:**
- [ ] A turn-away at a home gate (e.g. Riley 65 at +19), and a pass at exactly +20.
- [ ] A turn-away at a repair gate (e.g. Jess 192 at +39), and a pass at exactly +40.
- [ ] Lily: after a 134 turn-away, 135–137 are skipped, 138 opens with the bridge line, and 139–144 play.
- [ ] Amber: a 201 turn-away skips 202–204, with no affinity change for anyone.
- [ ] Olivia: 198–199 skipped, and 286 is softened only after both 197 and 205 turn-aways.
- [ ] Scene 54 Alexa variant after Anya's 52 turn-away (once 52 ships).
- [ ] Lily 214: new line 2.
- [ ] The route stays open after each turn-away, with no make-up visit.

## Revision: Dec 12, 2026 (CT)
- Game Master's review (`later_gates_review.md`, Dec 12 ~3:10 PM CT): **Needs changes (small); the code is fine.** Publish is not approved yet. Still pending: PF's "Now (live)" smoke, and on the real Grok tree Part A READY with PRE_FAIL 48 and PRE_TOTAL recorded, then total = PRE_TOTAL + 29 with failures still 48.
- **Doc fix:** the note said "Lily: 136 is skipped". It now says **135–137 skipped, 138–144 play**. The spec, data (`skips: [135, 136, 137]`) and code agree. MERGE_INSTRUCTIONS.md already said 135–137. READBACK.md, GROK_PROMPT.txt and safe.diff don't mention 136 being the only skipped scene. The only 136 in safe.diff is the correct comment about Lily's Boundary +5 at 136. No upload file changed, so SHA256SUMS is unchanged.
- **Apply order (GM):** hall-cam is optional before this package. Diner-mall must be v2 or v3, not v1, and it is still on GM's Needs changes list, so later-gates ships first.

## GM rulings (Dec 12, 2026, CT)
- **13 enforced gates**, of 14 data rows (7 home + 7 repair). Anya's home gate (52) stays out while `ACT2_ANYA_HOME_MODE` is "hold".
- **Anya's repair gate 208 is enforced.** The hold covers only home 52.
- **A turn-away counts as attended**, including toward LOSER's "attend at least 1 skippable scene". GM flagged it for the user: if turn-aways should count as "nothing significant", that is a separate user decision.
- **A turn-away uses up the date slot** (no-op at "late").
- **Replaying a passed gate is OK, and refusing a turned-away gate is OK** (no make-up).
- **The Anya later-line key and resolver ship unwired** until the 52 build (N6).
- GM also accepted: limited old-save evidence (safe direction); reconciling `applyAnyaHomeTurnaway` in the 52 build brief; the loc-key throw at import; shipping as groundwork with little live effect.

## Spec ambiguities (listed at staging; GM ruled on all of them, see above)
1. "Anya variant later line" is N6, and the brief says not to build N6. Only the key and resolver ship.
2. "14 gates" means 7 home + 7 repair. Second date was already enforced. With Anya's home gate held, 13 are enforced.
3. Anya's repair gate (208) is enforced, because the hold covers only home 52.
4. A turn-away calls attendScene, which counts for LOSER. The spec is silent.
5. A turn-away consumes the date slot (a no-op at "late").
6. Scene 136 is mandatory in the scene table but skipped per the spec. 138 is mandatory and plays. A 134 turn-away skips 135–137, and 138–144 play (GM confirmed this is correct per the user's Nov 29, 6:25 PM CT call).
7. Old-save evidence is limited to skippableAttended plus stray flags (mandatory scenes are not recorded).
8. Re-entering a passed gate scene plays it again. A turned-away gate is refused.
9. The future 52 build must reconcile act2's applyAnyaHomeTurnaway with the generic engine.
10. A missing loc key throws at import.
11. The live effect is minimal because later scenes have no nodes.

## Staged smoke build for PF (Dec 12, 2026, CT)
- **Full stack** (Act I, affinity, Act II, hall-cam, later-gates), built from a copy at `/workspace/later_gates_smoke/stack`: vite preview on 0.0.0.0:4781, **http://172.30.0.2:4781/**, PID 527362.
- **Comparison build** without later-gates (rc7-hall-cam), copy at `/workspace/later_gates_smoke/pre`: 0.0.0.0:4782, http://172.30.0.2:4782/, PID 527355.
- Fixtures and load instructions: `/workspace/later_gates_smoke/fixtures/` (`LOAD_INSTRUCTIONS.md`).
- Headless pre-check (headless Chrome):
  - A fresh save (Start) and both old saves (Continue) load on both builds. The stored save and the screen text are identical between the two builds.
  - No console errors. The only warnings are THREE.Clock deprecation and a GPU ReadPixels performance message.
  - Scene 52 is still held: `ACT2_ANYA_HOME_MODE` "hold". Opening `anya_room`, `anya_room_2` or `anya_home_turnaway` at anya −30/0/15/50 does nothing, and the pending `anya_room` flag stays pending. `anya_later` still opens. Results are identical on the pre build.
  - Scoring in scenes 1–77 is unchanged:
    - `applyAffinity`: 59,290 cases (10 affinity levels × 7 women × wheel/stay/help/leave/no-show × scenes 1–77), identical.
    - Extras: 70 cases, identical.
    - Store dialogue walks: 1,032 shared walks, 16,104 states, identical. They cover every live node, and the visited numbered scenes are 1, 2, 3, 5, 7, 10, 38, 42, 43, 66 and 69, plus the unnumbered later-talk nodes.
    - The only nodes added are the 39 `lg_*` turn-away nodes.
  - Second-date gate: 56 cases, identical (−1 turns away and sets the skip flags; 0 passes).
