# Anya affinity before scene 52: ledger and gate analysis (v2)

Story Editor. Windy City Dreams only. Raw values, no per-woman multiplier, pop-ups at face value, no-show -15 on date-flagged scenes only, Anya canon bonus 0. Every number below comes from the game-ready scene data (Act I v4.2b scenes 4, 9, 14, 20, 29 and Act II v1.1b scene 52) and is rebuilt by `anya_affinity_analysis.py`.

## 1. The answer

| | Arrival at scene 52 | How |
|---|---:|---|
| **Maximum** | **60** | best pick every wheel + Stay at 9 and 29 (10 + 15 + 10 + 10 + 15) |
| **Canon** | **48** | Witty 10, Deflect 7 + Stay 5, Deflect 7, Witty 10, Empathetic 4 + Stay 5 (matches the Act I v4.2b canon end for Anya, 48.0) |
| **Typical positive** | **30 to 60** (mean about 45) | a player who picks a positive option every time (+4 / +7 / +10) and Stays at both pop-ups: floor 30, ceiling 60. With every pop-up dismissed the floor is exactly 20 |
| **Minimum** | **-70** | Flirt (0) at 4 so the second date still opens, then the worst pick everywhere and Leave at 9 and 29 |

The gate is Anya >= +20 when scene 52 starts (user-locked). **+20 is reachable on the scripted path with 28 points to spare on canon**, and a player who picks a positive option each time clears it even if he dismisses every pop-up, **provided he attends all five scenes and keeps both date invites** (+4 everywhere: 20 with both pop-ups dismissed, 30 with Stay). If he skips the two optional scenes 14 and 20 he arrives at 12 (dismiss) or 22 (Stay) and, at 12, is turned away (T12, T13).

**But it is not reachable in the STAGED build today (rc7-act2-v11a, /workspace/act2_v11a_aff_sim).** That tree has no node for Anya's scenes 4, 9, 14, 20 or 29 (GROK_SCENES maps only `anya_room` = 52 for her; `scenes.ts` says "first meeting is scene 4 (not in this package)"), the Act II v1.1a package removed the `anya_2` +8/-6 effects that used to pad her number, and `anya_1` gives no affinity. Anya therefore arrives at 52 with **0 in that tree**, and a +20 gate would turn away every player. (The older rc7-city-fix2 tree, /workspace/wcd-rc7-check, is different: there anya_1 still gives +8 or +6 and anya_2 +8 or -6, so Anya arrives with up to 16 and no home gate exists. The statement "arrives at 0" is true only of the staged tree.) That is why 52 is held "until her earlier scenes and the gate ship". What is missing is the five live nodes, not new story: all five scenes already exist as game-ready scripts in v4.2b.

## 2. Every Anya affinity source before 52

| Scene | Anya scene | Flag | Wheel values (canon is marked with a star in the ledger below) | Pop-up | Gate / no-show |
|---|---|---|---|---|---|
| 4 | West Side bar — Anya's "gig" | mandatory | witty +10, deflect +7, empathetic +4, flirt 0, sigma -4, direct -7, aggressive -10 | none | no no-show |
| 9 | Lakefront — Anya's relaxed hangout | date | witty +10, deflect +7, empathetic +4, flirt 0, sigma -4, direct -7, aggressive -10 | Stay +5 / Leave -15 / dismiss 0 | second-date gate >= 0 before the scene; no-show -15 |
| 14 | Lakefront art session — Anya's "paint the universe" idea | optional | witty +10, deflect +7, empathetic +4, flirt 0, direct -4, sigma -7, aggressive -10 | none | no no-show |
| 20 | Sound-healing venue — Anya's sound bath | promised | witty +10, deflect +7, empathetic +4, flirt 0, sigma -4, direct -7, aggressive -10 | none | no no-show |
| 29 | Indie bar — Anya's open-mic performance | date | witty +10, deflect +7, empathetic +4, flirt 0, sigma -4, direct -7, aggressive -10 | Stay +5 / Leave -15 / dismiss 0 | no-show -15 |

Act II scenes 38-51 hold no Anya source at all (checked in code: no Anya wheel or pop-up). The only other source is **Gift +5, once per woman per act** ($25; GDD L407 proposal), up to +10 before 52 (Act I and Act II). It is left out of every number in this file; with two gifts the maximum would be 70.

### Ledger (scene, choice, value)

| Scene | Source | Choice | Value |
|---|---|---|---:|
| 4 | West Side bar — Anya's "gig" | witty ★ | +10 |
| 4 | West Side bar — Anya's "gig" | deflect | +7 |
| 4 | West Side bar — Anya's "gig" | empathetic | +4 |
| 4 | West Side bar — Anya's "gig" | flirt | 0 |
| 4 | West Side bar — Anya's "gig" | sigma | -4 |
| 4 | West Side bar — Anya's "gig" | direct | -7 |
| 4 | West Side bar — Anya's "gig" | aggressive | -10 |
| 9 | Lakefront | witty | +10 |
| 9 | Lakefront | deflect ★ | +7 |
| 9 | Lakefront | empathetic | +4 |
| 9 | Lakefront | flirt | 0 |
| 9 | Lakefront | sigma | -4 |
| 9 | Lakefront | direct | -7 |
| 9 | Lakefront | aggressive | -10 |
| 9 | pop-up (end) | Stay | +5 |
| 9 | pop-up (end) | Leave | -15 |
| 9 | pop-up (end) | dismiss | 0 |
| 9 | no-show (date scene accepted, then missed: burnout or deadline expiry, gate passed) | skip | -15 |
| 14 | Lakefront art session | witty | +10 |
| 14 | Lakefront art session | deflect ★ | +7 |
| 14 | Lakefront art session | empathetic | +4 |
| 14 | Lakefront art session | flirt | 0 |
| 14 | Lakefront art session | direct | -4 |
| 14 | Lakefront art session | sigma | -7 |
| 14 | Lakefront art session | aggressive | -10 |
| 20 | Sound-healing venue | witty ★ | +10 |
| 20 | Sound-healing venue | deflect | +7 |
| 20 | Sound-healing venue | empathetic | +4 |
| 20 | Sound-healing venue | flirt | 0 |
| 20 | Sound-healing venue | sigma | -4 |
| 20 | Sound-healing venue | direct | -7 |
| 20 | Sound-healing venue | aggressive | -10 |
| 29 | Indie bar | witty | +10 |
| 29 | Indie bar | deflect | +7 |
| 29 | Indie bar | empathetic ★ | +4 |
| 29 | Indie bar | flirt | 0 |
| 29 | Indie bar | sigma | -4 |
| 29 | Indie bar | direct | -7 |
| 29 | Indie bar | aggressive | -10 |
| 29 | pop-up (end) | Stay | +5 |
| 29 | pop-up (end) | Leave | -15 |
| 29 | pop-up (end) | dismiss | 0 |
| 29 | no-show (date scene accepted, then missed: burnout or deadline expiry, gate passed) | skip | -15 |
| 38-51 | Act II before 52 | (no Anya wheel, pop-up, extra or phone effect) | 0 |

## 3. Second-date gate for Anya (>= 0)

It applies at **scene 9** (Lakefront), read just before the scene. At that moment the only thing that has changed Anya's number is the scene-4 pick, so:

- Passing picks at scene 4: witty +10, deflect +7, empathetic +4, flirt 0.
- **Failing picks: sigma -4, direct -7, aggressive -10.** Anya is below 0, so she does not invite him, scene 9 is skipped, and there is no no-show (user, Nov 15, 2026).
- Recovery after a fail: scenes 14, 20 and 29 can still reach +20 on good play (best arrival after a Sigma fail 31, after Direct 28, after Aggressive 25), but +4 picks no longer clear it (Sigma fail, +4 everywhere, Stay: 13). A rude first impression costs real points but does not close the gate.
- The gate is not read again before 14, 20, 29 or 52 (only the home gate at 52 and the Act VIII repair gate at 208).

## 4. Is it fair? (exact odds under simple player models)

| Player model | Arrives at >= +20 |
|---|---:|
| random wheel, random pop-up (Stay/Dismiss/Leave equally likely), attends everything | 8.4% |
| random wheel, always Stay | 24.3% |
| random wheel, always dismisses pop-ups | 10.4% |
| positive wheel picks only (+10/+7/+4 equally likely), pop-up Stay or dismiss | 100.0% |
| positive wheel picks only, always Stay | 100.0% |
| never picks a negative option (+10/+7/+4/0 equally likely), always Stay | 97.9% |
| never picks a negative option, Stay or dismiss equally | 89.9% |
| never picks a negative option, always dismisses pop-ups | 78.4% |
| mostly positive: 75% of picks positive, pop-up Stay 70% / dismiss 25% / Leave 5% | 62.8% |
| positive wheel picks only (+10/+7/+4 equally likely), Stay or dismiss, always skips 14 and 20 | 88.9% |
| positive wheel picks only, always Stay, always skips 14 and 20 | 100.0% |
| random wheel, Stay or dismiss, skips each optional scene 14/20 half the time | 14.2% |

Reading: a player who answers kindly (positive or neutral options only) and stays is through almost every time; a player who answers at random is usually turned away. That matches the turn-away rule: below the gate she turns him away, the phase is skipped, and the story continues.

## 5. Worked test vectors (for Bug Triage's playthrough tests)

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

## 6. What "her earlier scenes" need

| Option | Scenes live before 52 | Max | Canon | Canon margin over +20 | Floor, positive picks + Stay | Floor, positive picks + dismiss |
|---|---|---:|---:|---:|---:|---|
| A: all five (4, 9, 14, 20, 29) | 4, 9, 14, 20, 29 | 60 | 48 | 28 | 30 | 20 (passes) |
| B: lean three (4, 9, 29) | 4, 9, 29 | 40 | 31 | 11 | 22 | 12 (fails) |
| C: first meeting and second date only (4, 9) | 4, 9 | 25 | 22 | 2 | 13 | 8 (fails) |
| D: first meeting only (4) | 4 | 10 | 10 | -10 | 4 | 4 (fails) |
| E: current live build (no Anya scene before 52) | none | 0 | 0 | -20 | 0 | 0 (fails) |

**Recommendation: Option A (all five).** It is the only option where a player who is never negative passes even when he dismisses every pop-up (provided he attends all five and keeps both date invites; skipping 14 and 20 drops that player to 12, T12), and all five scenes are already written, scored and GM-reviewed (Act I v4.2b); the live work is wiring, not writing. Option B passes canon but a +4-everywhere player fails when he dismisses pop-ups. Option C clears canon by 2 and nothing else. D and E cannot pass canon: the gate would turn away everyone.

No new wheel moment inside an existing Anya scene is needed, so none is proposed. (The live package for the other six women is a separate question: see CHANGES, open items.)

## 7. Cross-checks

- v4.3.3 reachability sim (re-run in a temp copy, byte-identical to the shipped JSON): Anya at 52 on the best path 60, canon path 48, second-best 35; second-date value 10 on best and canon. Matches this ledger.
- The sim's "worst individual" path reads -55 at 52 because it takes the worst pick at every step, which fails the second date at scene 4. The true minimum is **-70** (Flirt at 4, then worst + Leave). Both are far below the gate; no gate or ending result changes. Treat -70 as the correct floor.
- Good (+290): from the lowest arrival (-70) the scenes after 52 can still add +678 (excluding 53); from the narrow and deep turn-away misses the sim still reaches Good. Bad (<= -150): from the highest arrival (+60) the remaining scenes can still lose 850.

## 8. Never-accepted versus accepted-then-missed invites (Game Master confirmed UQ-1)

The ledger's -15 "no-show" on scenes 9 and 29 matches the live engine only for an invite that was **accepted** and then missed (the open flag survives to burnout or to a day deadline, and the spec -15 applies). An invite that is never accepted opens no promise, so the live engine charges nothing (the same is true today for Riley, Lily and Amber dates). T14: canon with the scene-9 invite never accepted arrives at 36 instead of 21. The route graph carries both edges (SKIP_9 / SKIP_29 at -15, IGNORE_9 / IGNORE_29 at 0). This does not change max, canon, min or the pass/fail of any positive player; it only means "decline = -15" is not fully true. If Game Master wants a never-accepted date invite to cost -15 as well, that is a rule change for all seven women, not an Anya change. Game Master confirmed UQ-1 on Dec 12, 2026: this is the current live behaviour for all seven women, not a new rule. The docs say "accepted, then missed".

## 9. The six other women

Game Master's Dec 12 scan found the same missing-live-scene gap for every other woman: Riley (home gate 65), Amber (83), Sarah (93), and the Lily (134), Jess (166) and Olivia (205) home scenes each have only her first-meeting wheel live (Olivia none), so a +20 home gate at any of those scenes could not be reached from live play. It is dormant today because those home scenes have no live node. **Any future home-gate wiring for a woman must ship her earlier scenes the same way as this package (and run this ledger for her first).** No numbers for them are claimed here.
