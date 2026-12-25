# Changes: Riley pre-65 v2 -> v3

Story Editor. Windy City Dreams only. Built from riley_pre65_v2. riley_pre65_v1 and riley_pre65_v2 are untouched (both SHA256SUMS still verify). The partial riley_pre65_v2_1 folder (an untouched copy of v2, never changed) was removed.

## 1. Legacy Riley beats removed (user reversal)

Earlier on Dec 19, 2026 the user said "Keep legacy Riley beats" (recorded in v2). At Dec 19, 2026, 2:39 PM CT the user reversed that: "Yeah get rid of the legacy beats". v3 follows the later answer.

- Handoff C3: now says Remove riley_2_true, riley_2_bit, riley_2_bail (from content.ts THREADS) and the riley_return node (from LINES); delete the activeStory branch that returns riley_return; delete the riley_return objective branch and OPEN_PROMISES entry in logic.ts. riley_later (no affinity) stays. The one-release line now includes the removal. The C9 sleep-expiry note no longer says the legacy promise is kept.
- Tests: v2's three GREEN-NOW "kept" tests are replaced by four RED-NOW strip tests (the three phone beats gone from THREADS; riley_return gone from LINES; activeStory never returns riley_return on a save with it open; burnout does not charge a pending riley_return) plus one GREEN-NOW test that the legacy ids and riley_later stay unnumbered (grokScene null).
- Arrival at scene 65 is the clean canonical figure again: max 104.5, canon 47.5, constrained min -110. v2's legacy figures are removed from the README, handoff and ledger.
- Ledger JSON: legacy_riley_beats_kept replaced by legacy_riley_beats_removed. Script JSON: U4 records the earlier answer and the reversal.
- Old saves (turn-away stands): stored Riley affinity is kept, including legacy points already earned. A save with riley_return still open loses that pending visit with no affinity change. Old saves with riley_closed and scene 2 not done keep Riley unmeetable, as today; noted, not changed.

## 2. Other three user decisions kept (Dec 19, 2026, card t79s354)

- Old saves: "Let the turn-away stand on old saves globally across Anya, Riley, and future women". RILEY_OLD_SAVE_POLICY = "turnaway", RILEY_OLD_SAVE_POLICY_PENDING_USER = false.
- Finish-by days: "Use the estimated finish-by days for Riley's optional scenes: scene 6 by day 7, 11 by 13, 16 by 19, 23 by 27, with sleep-expiry". RILEY_PRE65_DEADLINE_PENDING_USER = false; mandatory 31-33 never expire.
- Invites: "Approve all six invite beats as written". All 16 invite LOC keys approved; _meta.pending_user_approval_keys = []; text unchanged.

## 3. Game Master fixes

- Fix #2, RILEY_AFFINITY_LEDGER_v3.md: section 3 passing picks now witty (+11.5), flirt (+7), sigma (+4), deflect (0); failing picks empathetic (-4), direct (-7), aggressive (-10); post-Aggressive recovery +73.0; the minimum row now says "Deflect (0) at 2".
- Cleanup: build_output.v3.json generated_at_local refreshed.
- Cleanup: stale "pending-user release gate" comment in the test file removed.
- Cleanup: LIVE_NODE_PACKAGE scene 34 expiry label now "none (optional, chained after mandatory 33; skipped if Alex Left at 33; no finish-by day)".

Status: all user decisions settled, including the legacy-beat reversal; zero pending. After Bug Triage applies the changes, every test must pass, with no exceptions. Not sent to Bug Triage; waiting for Game Master final verification.
