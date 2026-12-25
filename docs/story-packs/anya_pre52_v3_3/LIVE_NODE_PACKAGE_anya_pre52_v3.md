# Live node package: Anya before 52 (v2, for Bug Triage after Game Master re-review)

**REVIEW ONLY. Not sent to Bug Triage.** Windy City Dreams only. Nothing in the live code was edited. Every code change, with its test, is in `BUG_TRIAGE_HANDOFF_anya_pre52_v3.md`; this file says what the five nodes are. Live references are the Act II v1.1a stage tree `/workspace/act2_v11a_aff_sim/src/game` (BUILD_TAG rc7-act2-v11a).

## 1. What the trees have and lack

- **Staged tree (rc7-act2-v11a):** Anya has **no live node for scenes 4, 9, 14, 20 or 29**. `GROK_SCENES` maps her only to `anya_room` (52); `anya_1` sets `anya_met` and gives no affinity; `anya_2` only delivers the 52 invite; the `anya_meet` hook (`MEET.anya`) sets `anya_met` and "does not attend scene 4". Result: Anya arrives at 52 with 0 **in this tree**. Turning the home gate on ("gated" mode of `ACT2_ANYA_HOME_MODE`) before the five nodes exist would turn away every player.
- **Older tree (rc7-city-fix2, /workspace/wcd-rc7-check):** `anya_1` still gives +8 or +6 and `anya_2` +8 or -6, so arrival is up to 16 and there is no gate. The "arrives at 0" claim does not apply there.
- Act II v1.1a already ruled the +8/-6 off `anya_2` (they would pad the +20 check).

## 2. The five nodes (new)

Every node follows the Act I v4.2b live pattern: `wheel: {scene, outcome}` on one line with one internal choice (the seven-option wheel from `dialogue.gen.ts` supplies the choices and scores), flags and slot handled by the existing machinery (`attendScene`, `clearDate`, `countLeave`, `applyAffinity` kinds `noshow` / `leave`). Scene text is the v4.2b script, keys unchanged. `dialogue.gen.ts` already holds the v2 scores for scenes 4, 9, 14, 20, 29 (checked: identical to the script).

| Scene | Live node (new) | Attendance | Affinity | No-show |
|---|---|---|---|---|
| 4 | `anya_gig` | mandatory (first meeting); opens from MEET.anya; sets anya_met if not already set | wheel only (no pop-up) | none |
| 9 | `anya_lake` | date | wheel, then end pop-up (Stay +5 / Leave -15 / dismiss 0) | -15 once if the invite is accepted and the date is then missed (burnout or day-deadline expiry) after the gate passed; below 0 the expiry is a gate skip instead (no -15, R2); none when the gate failed; none if the invite is never accepted (live-engine precedent, question UQ-1) |
| 14 | `anya_art` | optional (no flag) | wheel only | none |
| 20 | `anya_sound` | optional (promised flag in the skip table; no scored penalty) | wheel only | none |
| 29 | `anya_mic` | date | wheel, then end pop-up (Stay +5 / Leave -15 / dismiss 0) | -15 once if the invite is accepted and the date is then missed (burnout or day-deadline expiry); none if the invite is never accepted (live-engine precedent, question UQ-1) |

### Phone beats

| Beat | Scene | Channel | Incoming | Sets |
|---|---|---|---|---|
| `anya_gig_meet` | 4 | MEET hook (content.ts MEET.anya, anya_meet) | in the scene | `anya_gig_done` |
| `anya_lake_invite` | 9 | phone beat after anya_gig_done | `LOC_S009_ANYA_INVITE_01` ADAPTED | `anya_lake` |
| `anya_art_invite` | 14 | phone beat after anya_lake_done (or skipped, or gate-skipped) | `LOC_S014_ANYA_INVITE_01` ADAPTED | `anya_art` |
| `anya_sound_invite` | 20 | phone beat after anya_art_done (or skipped) | `LOC_S020_ANYA_PRE_02` PROSE L712 | `anya_sound` |
| `anya_mic_invite` | 29 | phone beat after anya_sound_done (or skipped) | `LOC_S029_ANYA_PRE_02` PROSE L1084 | `anya_mic` |

The three ADAPTED lines are user-approved (card "Are Anya's three invite lines okay?", answer "Approve all three lines as written") and each has a fallback in the loc file `_meta` block. If a phone beat plays the exchange, the node starts after it (see the script file) so no line plays twice.

### Order, resolution and expiry (changed in v2)

- Order: 4, 9, 14, 20, 29. Each invite unlocks when the previous Anya scene is **resolved**. A step is resolved when it is done (`<node>_done`), missed (`<node>_missed`: an accepted date that expired), gate-skipped (scene 9: `gate_skip_secondDate_anya`), or past its day deadline (`ANYA_PRE52_DEADLINE`, one day per invite; proposal pending the user: scene 4 by day 5, 9 by 12, 14 by 18, 20 by 25, 29 by 37, from the GDD 7.2(f) estimate. **Scene 4 is mandatory and never resolves by deadline**; it resolves only when played).
- **`anya_2` (the 52 invite) opens in gated mode only when `anya_mic` is resolved** (C1). Before that, `anya_met` alone does not open it.
- **Scene 4 opens from `MEET.anya` whether or not `anya_met` is set** (C2).
- Second-date gate (scene 9, read on entry, the existing engine path): Anya < 0 when Alex enters `anya_lake` gives the banner "Second date skipped.", `applyGateSkip`, `anya_lake` closed as done, no no-show (C10). The v1 wording "no invite delivered" is withdrawn: the engine gates on entry for every woman.
- No-show: -15 once, only on 9 and 29, only for an invite that was accepted and then missed (burnout or day deadline). If the accepted scene-9 invite expires while Anya is below 0, that is a gate skip, not -15 (R2). 14 and 20 carry no penalty and stay out of the default -6 (C3). A never-accepted invite costs nothing (Game Master confirmed UQ-1: current live behaviour). Pop-up Leave = -15 and `countLeave` as in Act I v4.2b.

## 3. Scene 52 build changes

C5 to C8 in the handoff: the `hold` -> `gated` flip in the same release, the N5 code fix, the flag table (pass, turn-away, Leave and the route flag `anya_route_skip53`), and the turn-away for an accepted invite missed below the gate. Do not use `applyGateSkip` or `GATES_ENFORCED.home` for the home gate (13 gates stay enforced).

## 4. Test vectors (arrival at 52, then gate)

| Test | Steps | Arrival at 52 | Gate |
|---|---|---:|---|
| T1 canon, all five, Stay at 9 and 29 | 4 witty +10; 9 deflect +7 / stay +5; 14 deflect +7; 20 witty +10; 29 empathetic +4 / stay +5 | 48 | pass |
| T2 best pick every wheel, Stay | 4 witty +10; 9 witty +10 / stay +5; 14 witty +10; 20 witty +10; 29 witty +10 / stay +5 | 60 | pass |
| T3 lowest positive pick (+4) every wheel, Stay | 4 empathetic +4; 9 empathetic +4 / stay +5; 14 empathetic +4; 20 empathetic +4; 29 empathetic +4 / stay +5 | 30 | pass |
| T4 lowest positive pick (+4) every wheel, dismiss both pop-ups (the exact floor) | 4 empathetic +4; 9 empathetic +4 / dismiss 0; 14 empathetic +4; 20 empathetic +4; 29 empathetic +4 / dismiss 0 | 20 | pass |
| T5 Flirt (0) every wheel, Stay | 4 flirt 0; 9 flirt 0 / stay +5; 14 flirt 0; 20 flirt 0; 29 flirt 0 / stay +5 | 10 | turned away |
| T6 scene 4 Sigma (-4), then best pick everywhere, Stay (second date skipped) | 4 sigma -4; 9 skipped (gate); 14 witty +10; 20 witty +10; 29 witty +10 / stay +5 | 31 | pass |
| T7 scene 4 Aggressive (-10), then best pick everywhere (second date skipped) | 4 aggressive -10; 9 skipped (gate); 14 witty +10; 20 witty +10; 29 witty +10 / stay +5 | 25 | pass |
| T8 canon, but the scene-9 invite is accepted, then missed (no-show -15) | 4 witty +10; 9 skipped -15; 14 deflect +7; 20 witty +10; 29 empathetic +4 / stay +5 | 21 | pass |
| T9 canon, skips optional 14 and 20 only | 4 witty +10; 9 deflect +7 / stay +5; 14 skipped 0; 20 skipped 0; 29 empathetic +4 / stay +5 | 31 | pass |
| T10 canon, but Leave at the scene-29 pop-up | 4 witty +10; 9 deflect +7 / stay +5; 14 deflect +7; 20 witty +10; 29 empathetic +4 / leave -15 | 28 | pass |
| T11 Flirt at 4, then worst pick and Leave at 9 and 29, worst at 14 and 20 (the minimum) | 4 flirt 0; 9 aggressive -10 / leave -15; 14 aggressive -10; 20 aggressive -10; 29 aggressive -10 / leave -15 | -70 | turned away |
| T12 lowest positive pick (+4) every wheel, dismiss both pop-ups, but SKIPS 14 and 20 (turned away) | 4 empathetic +4; 9 empathetic +4 / dismiss 0; 14 skipped 0; 20 skipped 0; 29 empathetic +4 / dismiss 0 | 12 | turned away |
| T13 lowest positive pick (+4) every wheel, Stay at both pop-ups, skips 14 and 20 | 4 empathetic +4; 9 empathetic +4 / stay +5; 14 skipped 0; 20 skipped 0; 29 empathetic +4 / stay +5 | 22 | pass |
| T14 canon, but the scene-9 invite is never accepted (no penalty; Game Master confirmed UQ-1) | 4 witty +10; 9 ignored (never accepted) 0; 14 deflect +7; 20 witty +10; 29 empathetic +4 / stay +5 | 36 | pass |

Expected: T1 48 pass, T2 60 pass, T3 30 pass, T4 20 pass (the >= edge, **only because all five scenes are attended**), T5 10 turned away, T12 12 turned away (the same +4 player after skipping 14 and 20). A turned-away run sets `anya_home_done` + `anya_home_turnaway`, shows the three lines at 0 affinity, skips 53, plays 54 with the Alexa variant, and `anya_later` uses the variant line.

## 5. Not in this package

- No new story, no new Anya scene, no new wheel moment. No change to any affinity value, gate value, threshold or ending rule.
- **Other women, same gap:** Riley 65, Amber 83, Sarah 93, and the Lily (134), Jess (166) and Olivia (205) home scenes each have only a first-meeting wheel live. Any future home-gate wiring for them must ship their earlier scenes the same way as this package, and run this ledger for her first.
