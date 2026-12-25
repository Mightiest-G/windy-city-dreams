# WCD Anya pre-52 package v3.3 (scene 52 affinity gate; all user decisions settled)

**ALL USER DECISIONS SETTLED (zero pending user decisions remain). HELD FOR GAME MASTER FINAL VERIFICATION: not sent to Bug Triage.** Windy City Dreams only. Written by Story Editor. v1, v2, v3, v3.1 and v3.2 are untouched. No original, earlier package or build was edited. Files inside this folder keep their v3 names.

## Verdict (numbers unchanged)

- Arrival at scene 52 (raw), when she has all five scenes: **max 60, canon 48, typical positive 30 to 60, minimum -70.** Scope A (scenes 4, 9, 14, 20, 29) is approved.
- **+20 is reachable** on the scripted path with 28 spare on canon. A +4-everywhere player passes (exactly 20 with both pop-ups dismissed, 30 with Stay) **only if he attends all five scenes and keeps both date invites.** If he skips 14 and 20 he arrives at 12 (dismiss) or 22 (Stay) and, at 12, is turned away (T12).
- **"She arrives at 0" is true of the staged tree only** (rc7-act2-v11a). The older rc7-city-fix2 tree gives up to 16 and has no gate.
- The three ADAPTED invite lines are user-approved.

## User decisions (all settled)

- **Old-save policy: settled by the user on Dec 19, 2026.** The user's answer: "Let the turn-away stand on old saves globally across Anya, Riley, and future women". Locked in: QQQANYA_OLD_SAVE_POLICY = "turnaway"`, QQQANYA_OLD_SAVE_POLICY_PENDING_USER = false`. Old saves are not grandfathered. The answer is global; this package implements Anya only, and Riley and future women must follow the same rule when their pre-gate scenes are built.
- **Deadline days: settled by the user.** "Use the estimated finish-by days: scene 4 by day 5, 9 by 12, 14 by 18, 20 by 25, 29 by 37". Scene 4 is mandatory and never expires by deadline (day 5 is display/estimate only). QQQANYA_PRE52_DEADLINE_PENDING_USER = false`.

## Earlier notes

v3.1 applied Game Master notes N1 to N3 (exact `grokScene` patterns, the old-save pending flag, header wording). v3.2 locked the deadline days. Earlier fixes (v1 P1 to P10, v2 R1 to R6) remain as before.

## Files

- `BUG_TRIAGE_HANDOFF_anya_pre52_v3.md`: every code item C1 to C10 as an explicit change with its tests, the old-save plan, deadlines, rulings.
- `tests/anya_pre52_bt.test.mjs` and `bt_tests_baseline.v3.json`: 54 tests plus 2 dormant todos, run against the staged tree: **47 fail today, 7 pass today**. After Bug Triage applies the changes every test must pass, including both release-gate tests.
- `ANYA_AFFINITY_LEDGER_v3.md`, `anya_affinity_ledger.v3.json`; `WCD_Anya_pre52_script.v3.md`, `wcd_anya_pre52_script.v3.json`; `LIVE_NODE_PACKAGE_anya_pre52_v3.md`.
- `loc/en.anya_pre52.v3.json`: 161 LOC keys plus the `_meta` block.
- `wcd_anya_pre52_route.v3.json`, `route_coverage_v3.json`: Anya-only route graph (21 nodes, 33 edges, 384 start-to-end paths).
- `build_output.v3.json`, `verify_output.v3.json`, `CHANGES_anya_pre52_v3.md`, `SHA256SUMS`, and the generators.

## Checks (184 in all)

- **67 build checks** (`build_output.v3.json`).
- **63 package checks** (`finalize_anya_pre52_v3.py`): documents carry each fix and both settled decisions; v1, v2, v3, v3.1 and v3.2 untouched; no story text changed.
- **54 BT tests**.

## Rebuild (run in this folder, in this order)

```
python3 build_anya_pre52_v3.py && python3 route_coverage_v3.py && python3 run_bt_tests_baseline_v3.py  && python3 make_docs_anya_pre52_v3.py && python3 make_handoff_anya_pre52_v3.py && python3 finalize_anya_pre52_v3.py
```
