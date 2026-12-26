# WCD later-gate turn-away package v4.3.3

Start with CHANGES_v4_3_3.md, then GATE_TURNAWAY_SPEC_v4_3_3.md. This folder is a copy of v4.3.2 with the GM review text changes (L1–L4, N5 vs R6). v4.3, v4.3.1, and v4.3.2 are left untouched. This package is not part of the Act I handoff, and it has not been sent to Bug Triage.

**The route graph covers only the 14 home and repair gates.** The second-date skip (below 0, the date is skipped) is unchanged and lives in the reachability simulation, not in `wcd_later_gates_route.v4_3_3.json`. Do not read the route file as the full gate set.

The five ADAPTED lines (138 bridge, 286, N6, Lily 214 line 2, and the scene 54 Alexa variant) were approved by the user on the card "Are these five lines okay?", answering "Approve all five lines as written". This handoff folder is a copy of v4.3.3; v4.3.3 itself is left untouched.

## Deliverables
- GATE_TURNAWAY_SPEC_v4_3_3.md
- later_gates.v4_3_3.json
- wcd_later_gates_route.v4_3_3.json
- loc/en.later_gates.v4_3_3.json
- CHANGES_v4_3_3.md
- reachability_raw_v4_3_3.json (simulation evidence)
- SHA256SUMS

## Rebuild (run in this folder)

```
python3 later_gates_v4_3_3.py && python3 reachability_raw_v4_3_3.py && python3 route_coverage_v4_3_3.py && python3 make_gate_spec_md_v4_3_3.py
```
