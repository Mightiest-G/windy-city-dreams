# WCD Riley pre-65 package v3 (scene 65 home affinity gate; Anya v3.1 + N1-N3 pattern)

**FOR GAME MASTER FINAL VERIFICATION. Not sent to Bug Triage.** All user decisions settled (Dec 19, 2026). Windy City Dreams only. Written by Story Editor. No original, earlier package (including `riley_pre65_v1` and `riley_pre65_v2`), or build was edited.

## Verdict

- Arrival at scene 65 (raw, with Riley +1.5 canon bonus), when she has all 9 pre-65 scenes (2, 6, 11, 16, 23, 31, 32, 33, 34): **max 104.5, canon 47.5, +4 everywhere 36 (dismiss) / 46 (Stay), constrained minimum -110.**
- **+20 is reachable** on the scripted path with **27.5 points to spare on canon** (47.5 vs 20).
- **In the staged tree today (`rc7-act2-v11a`), Riley arrives at max 11.5 / canon 11.5** (only scene 2 `riley_date` is numbered and live), so on numbered scenes alone a +20 home gate at scene 65 is **unreachable by 8.5 points** until her 8 missing Act I scenes ship. With the legacy beats removed, nothing is added on top.
- All 8 missing scenes (6, 11, 16, 23, 31, 32, 33, 34) already exist verbatim as game-ready scripts in Act I `v4.2b`, and scene 65's turn-away exists verbatim in `later_gates.v4_3_3.json`.

- **Legacy beats removed (user reversal, Dec 19, 2026, 2:39 PM CT: "Yeah get rid of the legacy beats"):** arrival at 65 is the clean canonical figure: max 104.5, canon 47.5, min -110. See the ledger.

## User decisions (all settled, Dec 19, 2026, card t79s354)

1. **Old-save policy (global):** "Let the turn-away stand on old saves globally across Anya, Riley, and future women". Applied: `RILEY_OLD_SAVE_POLICY = "turnaway"`, `RILEY_OLD_SAVE_POLICY_PENDING_USER = false`.
2. **Riley optional finish-by days:** "Use the estimated finish-by days for Riley's optional scenes: scene 6 by day 7, 11 by 13, 16 by 19, 23 by 27, with sleep-expiry". Applied: `RILEY_PRE65_DEADLINE = { riley_wings: 7, riley_rooftop: 13, riley_wrigley: 19, riley_vip: 27 }`, sleep-expiry on for these four only, mandatory 31/32/33 never expire, `RILEY_PRE65_DEADLINE_PENDING_USER = false`.
3. **Six ADAPTED phone invite beats:** "Approve all six invite beats as written". Applied: all 16 invite LOC keys marked user-approved, text unchanged.
4. **Legacy unnumbered Riley beats:** first "Keep legacy Riley beats" (Dec 19, 2026, card t79s354), then reversed at Dec 19, 2026, 2:39 PM CT: "Yeah get rid of the legacy beats". Applied in v3: `riley_2_true`, `riley_2_bit`, `riley_2_bail` and `riley_return` are removed.

**Zero user decisions remain pending for Riley pre-65.**

## Legacy Riley beats removed

Earlier on Dec 19, 2026 the user answered "Keep legacy Riley beats" (v2 recorded that). At Dec 19, 2026, 2:39 PM CT the user reversed it: "Yeah get rid of the legacy beats". v3 follows the later answer: the legacy unnumbered Riley beats `riley_2_true`, `riley_2_bit`, `riley_2_bail` and the `riley_return` node are **removed** (handoff C3).

- **Arrival at scene 65 is the clean canonical figure again:** max **104.5**, canon **47.5**, constrained min **-110**. There is no legacy bonus and no legacy way past the scene-6 second-date gate or the scene-65 home gate.
- **Staged tree today:** only scene 2 (`riley_date`) is a numbered Riley scene, so Riley's numbered arrival is max 11.5. The legacy beats still exist in the staged tree today and still add points there; they go when this release ships. The +20 home gate at 65 is not wired today.
- **Second-date gate at scene 6 (>= 0):** decided only by the scene-2 pick: `witty` (+11.5), `flirt` (+7), `sigma` (+4), `deflect` (0) pass; `empathetic` (-4), `direct` (-7), `aggressive` (-10) fail and scene 6 is skipped.
- **Old saves (turn-away stands):** an old save keeps its stored Riley affinity, including any legacy points it already earned before this release. Nothing is subtracted. A save that still has `riley_return` open loses that pending legacy visit, because the node is removed; it gets no affinity change from that.
- `riley_later` (the short line shown after `riley_return`) is not one of the four beats and is left in `content.ts`; it gives no affinity. It only shows on saves that already finished `riley_return`.
- Old saves with `riley_closed` set (a legacy phone reply that asked for the channel) and scene 2 not yet done: `canStart` keeps Riley unmeetable (`!f.riley_closed`, content.ts ~L1998). The flag is left as is; this only affects such old saves and is noted for Game Master, not changed.

## Files

- `BUG_TRIAGE_HANDOFF_riley_pre65_v3.md`: C1-C10 explicit code changes.
- `tests/riley_pre65_bt.test.mjs`, `run_bt_tests_baseline_v3.py`, `bt_tests_baseline.v3.json`: BT test suite run against the staged tree.
- `RILEY_AFFINITY_LEDGER_v3.md`, `riley_affinity_ledger.v3.json`: exact ledger & recovery math.
- `WCD_Riley_pre65_script.v3.md`, `wcd_riley_pre65_script.v3.json`: verbatim scripts + user-approved ADAPTED invites.
- `LIVE_NODE_PACKAGE_riley_pre65_v3.md`: node, flag, and regex specs.
- `loc/en.riley_pre65.v3.json`: all canon + user-approved invite LOC keys with `_meta`.
- `wcd_riley_pre65_route.v3.json`, `route_coverage_v3.json`: Riley-only route graph.
- `build_riley_pre65_v3.py` (v3 updater); `apply_user_decisions_v2.py`, `write_v2_docs.py` (v2 updaters, kept as copied, do not rerun); `build_riley_pre65_v1.py` (v1 generator, kept as copied, do not rerun), `verify_riley_pre65_v3.py`, `build_output.v3.json`, `verify_output.v3.json`, `CHANGES_riley_pre65_v3.md`, `SHA256SUMS`.
