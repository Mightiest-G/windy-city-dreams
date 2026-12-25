# Riley affinity before scene 65: ledger and gate analysis (v3)

Story Editor. Windy City Dreams only. Raw values, no per-woman multiplier, pop-ups at face value (Stay +5, Leave / Check out -15, dismiss 0), Riley canon-pick bonus **+1.5**, no-show -15 on `date`-flagged scenes only (Riley has **zero** `date`-flagged scenes before 65: scenes 6, 11, 16, 23, 31 are `promised`, and 32, 33, 34 are `null`).

## 1. The answer

| | Arrival at scene 65 | How |
|---|---:|---|
| **Maximum** | **104.5** | best pick every wheel (+10 x 9 = 90) + Riley canon bonus on the 3 scenes where canon is +10 (scenes 2, 11, 23: +4.5) + Stay at 32 and 33 (+10) |
| **Canon** | **47.5** | matches `v4.3.3/reachability_raw_v4_3_3.json` `canon_ind` (47.5) exactly |
| **+4 everywhere (Stay / dismiss)** | **46 / 36** | clears +20 easily even with pop-ups dismissed |
| **Mandatory-only (2, 31, 32, 33)** | **max 51.5, canon 23, +4 Stay 26** | skipping all 5 optional scenes still allows +20 on positive play (max 51.5, +4 Stay 26), though +4 dismiss lands at 16 (turned away) |
| **Minimum (constrained)** | **-110** | Deflect (0) at 2 then worst everywhere + Check out/Leave at 32 & 33 (-110); or Aggressive (-10) at 2, scene 6 skipped by second-date gate (0), then worst on 7 scenes (-110) |
| **Staged tree today (`rc7-act2-v11a`)** | **max 11.5, canon 11.5, min -10** | ONLY scene 2 (`riley_date`) is live. **UNREACHABLE for +20 (short by 8.5 even at max/canon).** |

## 2. Every Riley affinity source before 65

| Scene | Title | Mandatory / Flag | Live in Staged? | Canon Pick (with +1.5) | Pop-up | Delta (Min / Canon / Max) |
|---:|---|---|---|---|---|---|
| 2 | Abandoned theater — Riley's ghost hunt | mandatory | YES (riley_date) | witty (+10 + 1.5) | none | -10 / 11.5 / 11.5 |
| 6 | Hot-wing challenge location — Riley's food vlog | promised | NO (riley_wings) | direct (+0 + 1.5) | none | -10 / 1.5 / 10 |
| 11 | Parking-garage rooftop — Riley's rooftop challenge | promised | NO (riley_rooftop) | witty (+10 + 1.5) | none | -10 / 11.5 / 11.5 |
| 16 | Wrigley Field — Riley's nighttime break-in | promised | NO (riley_wrigley) | witty (+4 + 1.5) | none | -10 / 5.5 / 10 |
| 23 | VIP nightclub — Riley's infiltration | promised | NO (riley_vip) | sigma (+10 + 1.5) | none | -10 / 11.5 / 11.5 |
| 31 | Helicopter pad — Riley's next adventure | mandatory | NO (riley_helipad) | direct (-7 + 1.5) | none | -10 / -5.5 / 10 |
| 32 | Helicopter — Chicago from above | mandatory | NO (riley_heli) | witty (+4 + 1.5) | Stay +5 / Check out -15 | -25 / 10.5 / 15 |
| 33 | Helicopter landing area — After the flight | mandatory | NO (riley_landing) | direct (+0 + 1.5) | Stay +5 / Leave -15 | -25 / 6.5 / 15 |
| 34 | Car ride with Riley — Returning home | optional | NO (riley_car) | empathetic (-7 + 1.5) | none | -10 / -5.5 / 10 |

Act II scenes 38-64 hold **zero** Riley scenes. Gift +5 (once per act) is excluded from baseline figures.

## 3. Second-date gate (scene 6, >= 0) & recovery

- Passing picks at scene 2 (`riley_date`): `witty` (+11.5 canon), `flirt` (+7), `sigma` (+4), `deflect` (0).
- Failing picks at scene 2: `empathetic` (-4), `direct` (-7), `aggressive` (-10) -> scene 6 (`riley_wings`) is skipped via `applyGateSkip`, 0 affinity, no no-show, not counted toward LONER.
- Recovery: even after an Aggressive (-10) fail at scene 2, the best arrival at 65 is **+73.0** (remaining scenes 11-34 give up to +83.0; or **+28.0** at +4 everywhere with Stay), so +20 remains comfortably recoverable.

## Legacy Riley beats removed

Earlier on Dec 19, 2026 the user answered "Keep legacy Riley beats" (v2 recorded that). At Dec 19, 2026, 2:39 PM CT the user reversed it: "Yeah get rid of the legacy beats". v3 follows the later answer: the legacy unnumbered Riley beats `riley_2_true`, `riley_2_bit`, `riley_2_bail` and the `riley_return` node are **removed** (handoff C3).

- **Arrival at scene 65 is the clean canonical figure again:** max **104.5**, canon **47.5**, constrained min **-110**. There is no legacy bonus and no legacy way past the scene-6 second-date gate or the scene-65 home gate.
- **Staged tree today:** only scene 2 (`riley_date`) is a numbered Riley scene, so Riley's numbered arrival is max 11.5. The legacy beats still exist in the staged tree today and still add points there; they go when this release ships. The +20 home gate at 65 is not wired today.
- **Second-date gate at scene 6 (>= 0):** decided only by the scene-2 pick: `witty` (+11.5), `flirt` (+7), `sigma` (+4), `deflect` (0) pass; `empathetic` (-4), `direct` (-7), `aggressive` (-10) fail and scene 6 is skipped.
- **Old saves (turn-away stands):** an old save keeps its stored Riley affinity, including any legacy points it already earned before this release. Nothing is subtracted. A save that still has `riley_return` open loses that pending legacy visit, because the node is removed; it gets no affinity change from that.
- `riley_later` (the short line shown after `riley_return`) is not one of the four beats and is left in `content.ts`; it gives no affinity. It only shows on saves that already finished `riley_return`.
- Old saves with `riley_closed` set (a legacy phone reply that asked for the channel) and scene 2 not yet done: `canStart` keeps Riley unmeetable (`!f.riley_closed`, content.ts ~L1998). The flag is left as is; this only affects such old saves and is noted for Game Master, not changed.

Scene 2 scores follow `WCD_Dialogue_Spec.md` row 2 and the v2 scored assignment: Flirt +7, Sigma +4, Deflect 0, Empathetic -4, Direct -7, Aggressive -10, Witty +10 (+1.5 canon bonus = 11.5).
