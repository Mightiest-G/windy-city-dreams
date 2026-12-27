# Pending Gabriel decisions (GM task 114)

Consolidated 2026-12-26 from Batch 2/3 reports. Nothing here is invented
prose; each item waits on Gabriel (or GM/Story where noted).

## Invite-label stubs (generic "I'm in." / "Not this time.")
- `src/game/content.ts:1087-1092` Lily invites (romcom/visit/lockout/inside/sink)
- `src/game/content.ts:1215` amber_lookbook invite
- `src/game/content.ts:1443-1448` Jess invites (5k/hills/bootcamp/hill/door)
- `src/game/content.ts:1538-1541` Sarah invites (protest 22 / reform 27 / flyers 64)
  — GM 109: replace 22/27 with canon labels where present in Act I script.
- `src/game/content.ts:1637` olivia_criticism invite
Decision: approve canon/ADAPTED labels per invite, or keep generic.

## Decided 2026-12-26 (see docs/gabriel-approvals-20261226.md)
Scene 65 Riley home pass written; Alexa Hold On prose written; short
epilogues (21 per-woman + SIGMA/LONER/LOSER); ADAPTED lines incl. Olivia
LOC_S205 turn-away display; GAP approximate splits; thresholds TRUE +320 /
Good +290 / Bad -150 kept; legacy padding stripped (amber_2_*/amber_return/
lily_return/olivia_room); generous finish-by (+21 grace days); gifts $25+
variety catalogue, 1 per woman per 5 days, +5 affinity; Alex shoulder R2
swap approved and uploaded to R2 (`models/alex.glb` is the swapped model).

## Dream Floor conflicts
Memory Palace 5 floors vs Canon §8 4; Labyrinth boss order; Nightmare
pairing; hall locks tied to legacy `*_room_done`/`mirror_dead`; generic
floor transition lines; alignment options A/B in dream-floors spec.
Dreamstone/grid decided 2026-12-27 (approvals 8-9).

## Scenes 43-45 identification
43 Real Alex prose, 44 Reality door, 45 white-light threshold —
"probable, not confirmed" (pack 05). Confirm identification before/with
wiring (GM 119-121 wire with pending-confirmation marks).

## T2 armor / Mirror Self Confusion sims
Report-only (`docs/sim-t2-armor-mirror-confusion-20261226.md`): small T2
win 89.5% vs T1 84.0% / no armor 78.0%; Confusion no measurable effect at
fresh entry. Decision: adopt T2 gear/prices? Keep/drop Confusion?

## Task 91 SFX swaps
Proposals only, none applied. Decision: approve swaps or keep current SFX.

## Endings remaining
Special-ending thresholds beyond TRUE/Good/Bad (SIGMA/LONER/LOSER rules in
ENDINGS_CONFIG) still GDD proposals; summary-only 219-221; difficulty
preview still pending. Update (rc51-sigma-gap25): SIGMA is now reachable
in-build via work-level job pay scaling (dedicated grind reaches $300k
day 277 in sim; rule unchanged: >= $300,000 and max affinity < 250);
the SIGMA/LONER/LOSER rule values themselves remain as recorded.

## Parents' house
Decided 2026-12-27 (approval 11): R2 interior wired, no occupants invented.

## Decided 2026-12-27 (approvals 8-13 + transport)
Dreamstone heal or Dreamage currency, no stat boost (approval 8); grid
combat 16x16, defeat wakes in the basement losing half of
stones/Dreamstones/Dreamage and bag inventory except story items, Move
costs the turn (approval 9); home-gate wheels/pop-ups for 83/93/134/166
(approval 10); parents' house R2 interior wired (approval 11);
153-cover layout (approval 12); transport bus < L train < Uber/taxi, all
distance-scaled, quote = charge, 1 slot per trip, Uber event-arrival
+1 affinity only for Olivia/Amber/Sarah, destination woman only,
once per day. GAP 89/90 wired. None of these is open below.

## Held assets (not pending decisions)
`PARKS_SAMPLE_ON=false`; `WCD-2780` held unwired (url/sha256 null)
awaiting Assets Dev (Dec 31). Do not place either without release.

## Other open rulings
L named-station drop; zoom-1 hub vs 180-hood names.
