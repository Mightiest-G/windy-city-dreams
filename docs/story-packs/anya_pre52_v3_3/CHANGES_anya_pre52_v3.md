# CHANGES: Anya pre-52 package v3.3 (vs v3.2)

Reason: the user answered the last open question, the old-save policy, on Dec 19, 2026. Their answer: "Let the turn-away stand on old saves globally across Anya, Riley, and future women".

## Changed
- **Old-save policy locked in:** `ANYA_OLD_SAVE_POLICY = "turnaway"` and `ANYA_OLD_SAVE_POLICY_PENDING_USER` flipped from true to false. The value is the same as the old placeholder; what changed is that it is now the user's decision. The PLACEHOLDER comment is replaced by the user's decision.
- The user's exact answer is quoted in the handoff (status, section 0, C7, section 4), README and here.
- Status, header, section 0, C7, section 4, the test-file header, README and CHANGES now say all user decisions are settled (zero pending user decisions remain) and that every test in `tests/anya_pre52_bt.test.mjs` must pass after Bug Triage applies the changes.
- Scope note added: the answer covers Anya, Riley and future women; this package implements Anya only.

## Not changed
The grandfather branch stays in the spec and its tests stay, because the tests run both policies through `setAnyaOldSavePolicyForTests`; the shipped constant is "turnaway". Deadline days (already settled in v3.2). Every wheel value, pop-up value, gate value, ending threshold, all scene text, loc text, route graph and ledger (identical to v3.2), the Nov 22 turn-away rule. Test titles and count unchanged. v1, v2, v3, v3.1 and v3.2 folders.

## Open
- Game Master final verification of v3.3 with the user's verbatim answer. Bug Triage handoff stays held until then.
- Riley and future women: apply the same turn-away-stands rule for old saves when their pre-gate scenes are built.
- Before any other woman's home gate is turned on: run this ledger for her.
