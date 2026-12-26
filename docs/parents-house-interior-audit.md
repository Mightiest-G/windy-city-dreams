# Parents' house interior audit (task 55)

Status: audit only, no port. Canon conflict on the parents' house is still Gabriel's call.

## What exists

- Exterior only: `src/game/world.tsx` (`Bronzeville()`) draws
  `/models/shells/parents-house-ext.glb` at `[-7.2, 0.98, 4]`, yaw 90°, plus lamps and
  neighbouring blocks. No door interact, no interior scene, no entry trigger.
- No `src/game/house.ts` and no `src/game/parents-house.ts` exist.
- Alex's basement is the only Bronzeville interior wired today.

## What interior wiring needs (before any port)

1. Canon ruling first: whose house, who is home, and when Alex can enter (the open
   parents'-house canon conflict). Do not invent occupants or beats.
2. `house.ts`: interior layout data (rooms, colliders, spawn/return points, interact
   anchors) mirroring the basement pattern, plus a scene id and save fields if state
   must persist.
3. `parents-house.ts`: content/wiring (door prompt on the exterior, enter/leave,
   occupants' dialogue hooks, time-of-day gating) kept separate from layout.
4. World hookup: door interact in `Bronzeville()`, camera room bounds, minimap/label
   ("Parents' house"), and a return spawn on the block.
5. Tests: enter/leave round-trip, collider sweep indoors, no soft-lock when entering
   at night, save/load inside the house.

Until Gabriel rules on canon, the exterior stays as-is.
