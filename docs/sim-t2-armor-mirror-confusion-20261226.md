# Sims for tasks 68–69 (report only — nothing wired)

Date: 2026-12-26. Script: `scripts/sim-t2-mirror-confusion.mjs` (re-run: `node scripts/sim-t2-mirror-confusion.mjs 200`).
No T2 gear/prices were wired and Mirror behavior was not altered. Numbers below are for Game Master review.

## Method (both sims)

- Real engine functions: `dungeon.ts` `gridAct` / `stepDream` / `floorOf` / `foeInFront`, `logic.ts`
  `sheet` / `gridStats` (so `dream.ts` `scaledBook`, gear mods, reflect, fear shield, etc. all run live).
- Seeded RNG: `Math.random` replaced with mulberry32 per run; paired seeds across arms
  (T2 arms seed base 20261226, Mirror arms 20261227, step 7919). N = 200 runs per arm.
- Bot policy (assumption, stated plainly): BFS to nearest living foe, face it, Strike; Weave vs bosses
  when DE allows; waking stone below 40% HP, dream food below 50% HP; stairs when open. No Guard /
  Focus / Reject / Soul Gate. Level-up points unspent (sheet HP growth only). Pickups only if stepped on.
  Sword equipped; start with 2 waking stones + 2 dream food. This is a competent-but-simple player,
  not an optimal one, so absolute win rates are bot-relative; arm-to-arm deltas are the signal.

## Task 68 — small T2 armor (+1/piece), full Factory run F1–F5

T2 candidate (GDD L585): cap DEF 2, coat DEF 4, trousers DEF 2, wraps Willpower 2, boots SPD +2 / MOV +1.
Implemented in-sim as a stat delta on the T1 set (DEF +3, Willpower +1, SPD +1); no gear rows added.

| Arm | Win % | Died % | Mean turns | Reach F4 % | HP left (winners) | Mean damage taken | Mean HP at F4 entry |
|---|---|---|---|---|---|---|---|
| No armor | 78.0 | 22.0 | 103.9 | 87.5 | 86.4 | 337.0 | 113.1 |
| T1 full set | 84.0 | 16.0 | 98.6 | 90.0 | 97.7 | 281.9 | 121.6 |
| Small T2 (+1/piece) | 89.5 | 10.5 | 97.6 | 90.5 | 102.2 | 239.8 | 128.9 |

Reading: small T2 vs T1 is +5.5 pts win rate, −42 mean damage taken over the run (−15%), +7.3 HP at
F4 entry, about 1 turn faster. It is a real but not run-trivializing step: roughly the same size as
no-armor → T1 (+6.0 pts). Against the 33% whole-floor-clear bar (GDD), all arms are far above it under
this bot; the decision is about feel/pricing, which stays with Game Master. No prices proposed here.

Caveats: one hall (Factory), one weapon, unspent level points, fixed consumables, bot never Guards
(Guard would compress armor deltas). Other halls / builds not simmed.

## Task 69 — Confusion on 1 of 3 Mirror Selves (F4 only)

Setup: start at F4 entry at full HP/DE with the T1 set, stop at F5 entry (win = F4 cleared).
Confusion model: 30% chance to waste the turn (combat.md §6). The live engine has no foe-side
Confusion, so this is an engine-driven approximation, stated plainly: on a wasted phase the confused
self is parked on the floor tile farthest from Alex for that enemy phase only, then its position is
restored (marking it cleared would falsely trigger the gallery +25%). Its pattern step still advances.
Durations tested: 1 phase (grid lock duration), 2 phases (combat.md §6 canon), and sustained
(reapplied every phase, an upper bound).

| Arm | F4 clear % | Mean turns | HP left | Mean damage taken | Wasted phases |
|---|---|---|---|---|---|
| Baseline (no Confusion) | 100 | 30.1 | 167.8 | 32.2 | — |
| Confusion 1 phase, 1 self | 100 | 30.1 | 167.6 | 32.4 | 64 / 200 rolls |
| Confusion 2 phases, 1 self | 100 | 30.3 | 167.6 | 32.4 | 131 / 400 rolls |
| Confusion sustained, 1 self | 100 | 32.6 | 167.5 | 32.5 | 1558 / 5094 rolls |

Reading: at a fresh-HP F4 entry the fight is not close under this bot (~32 damage taken of 200 HP),
so Confusion on one self moves neither clear rate nor HP in any duration; sustained Confusion only
lengthens the fight (+2.5 turns). If Confusion is meant to matter here, it would need to land when
Alex enters F4 already hurt (mean HP at F4 entry in the full-run sim was ~122–129, still comfortable)
or affect more than one self. No behavior change made; decision stays with Game Master.

Caveats: approximation above; bot Weaves vs bosses, which shortens F4; entered at full HP/DE with
consumables in reserve.

## Task 70 — TODO(pending user) items left untouched

- `src/game/dungeon.ts` ~L1089: `TODO(pending user): timing of a lethal reflect on Alex's own turn
  (today it is checked right after the hit; the defeat itself goes through dreamDefeat). The spec
  defeat section (L59-64) does not rule on this timing.`
- `src/game/status.ts` L8: `TODO(pending user): defeat rule (Item Steal return-on-kill only covers a
  thief beaten on the same floor).`
- (Adjacent, not in task 70's list, also untouched: `src/game/status.ts` L9
  `TODO(pending: dark element): Attack Power Up / SPD Gain (Dark) triggers; the game has no dark element.`)
