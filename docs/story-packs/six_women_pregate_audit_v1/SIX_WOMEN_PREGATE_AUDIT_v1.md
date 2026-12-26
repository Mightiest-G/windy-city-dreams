# WCD Six-Woman Pre-Gate Audit (v1)

**Windy City Dreams only. Written by Story Editor.** Read-only audit of the six remaining women (**Riley, Amber, Sarah, Lily, Jess, Olivia**) from Day 1 through their second-date (>=0), home (+20), and Act VIII repair (+40) gates against WCD canon (`WCD_291_Scene_Dialogue_Assignment_v2_scored.txt`, `wcd-scene-skip-table.md`, `wcd-skippable-scenes-and-true-path.md`, `v4.2b`, `act2_v1_1b`, `v4.3.3`) and the staged tree `/workspace/act2_v11a_aff_sim` (`rc7-act2-v11a`).

All canon arrivals (`max` and `canon`) match `v4.3.3/reachability_raw_v4_3_3.json` (`best_ind` and `canon_ind`) to the exact decimal. Gifts (+5/act) are excluded from the baseline.

## 1. Executive Summary & Reachability Matrix

| Rollout | Woman | Gate | Scene (Act) | Req | Pre-Scenes (Live / Partial / Staged / Missing) | Canon (Min / Canon / Max) | Staged Live-Numbered (Min / Canon / Max) | Staged Reachable? (Max / Canon) | Gap (Max / Canon) |
|---:|---|---|---|---:|---|---|---|---|---|
| 1 | **Riley** | second | 6 (Act 1) | +0 | 1 (1 / 0 / 0 / 0) | -10 / 11.5 / 11.5 | -10 / 11.5 / 11.5 | YES / YES | 0 / 0 |
| 1 | **Riley** | home | 65 (Act 2) | +20 | 9 (1 / 0 / 8 / 0) | -120 / 47.5 / 104.5 | -10 / 11.5 / 11.5 | NO / NO | 8.5 / 8.5 |
| 1 | **Riley** | repair | 193 (Act 8) | +40 | 23 (1 / 0 / 9 / 13) | -375 / 147 / 308.5 | -10 / 11.5 / 11.5 | NO / NO | 28.5 / 28.5 |
| 2 | **Amber** | second | 12 (Act 1) | +0 | 1 (1 / 0 / 0 / 0) | -10 / 4 / 10 | -10 / 4 / 10 | YES / YES | 0 / 0 |
| 2 | **Amber** | home | 83 (Act 3) | +20 | 7 (1 / 0 / 5 / 1) | -135 / 50 / 110 | -10 / 4 / 10 | NO / NO | 10 / 16 |
| 2 | **Amber** | repair | 201 (Act 8) | +40 | 15 (1 / 0 / 5 / 9) | -295 / 151 / 238 | -10 / 4 / 10 | NO / NO | 30 / 36 |
| 3 | **Sarah** | second | 22 (Act 1) | +0 | 1 (1 / 0 / 0 / 0) | -10 / 0 / 10 | -10 / 0 / 10 | YES / YES | 0 / 0 |
| 3 | **Sarah** | home | 93 (Act 3) | +20 | 6 (1 / 0 / 3 / 2) | -105 / 80 / 90 | -10 / 0 / 10 | NO / NO | 10 / 20 |
| 3 | **Sarah** | repair | 195 (Act 8) | +40 | 12 (1 / 0 / 3 / 8) | -210 / 146 / 173 | -10 / 0 / 10 | NO / NO | 30 / 40 |
| 4 | **Lily** | second | 8 (Act 1) | +0 | 1 (1 / 0 / 0 / 0) | -25 / 12 / 15 | -25 / 12 / 15 | YES / YES | 0 / 0 |
| 4 | **Lily** | home | 134 (Act 5) | +20 | 12 (1 / 1 / 5 / 5) | -250 / 131 / 175 | -30 / 17 / 20 | YES / NO | 0 / 3 |
| 4 | **Lily** | repair | 214 (Act 8) | +40 | 21 (1 / 1 / 5 / 14) | -390 / 239 / 303 | -30 / 17 / 20 | NO / NO | 20 / 23 |
| 5 | **Jess** | second | 15 (Act 1) | +0 | 1 (1 / 0 / 0 / 0) | -10 / 7 / 10 | -10 / 7 / 10 | YES / YES | 0 / 0 |
| 5 | **Jess** | home | 166 (Act 6) | +20 | 10 (1 / 0 / 5 / 4) | -130 / 44 / 115 | -10 / 7 / 10 | NO / NO | 10 / 13 |
| 5 | **Jess** | repair | 192 (Act 8) | +40 | 18 (1 / 0 / 5 / 12) | -305 / 173 / 263 | -10 / 7 / 10 | NO / NO | 30 / 33 |
| 6 | **Olivia** | second | 96 (Act 3) | +0 | 3 (0 / 0 / 2 / 1) | -30 / 12 / 30 | 0 / 0 / 0 | YES / YES | 0 / 0 |
| 6 | **Olivia** | repair | 197 (Act 8) | +40 | 12 (0 / 0 / 2 / 10) | -155 / 72 / 148 | 0 / 0 / 0 | NO / NO | 40 / 40 |
| 6 | **Olivia** | home | 205 (Act 8) | +20 | 15 (0 / 0 / 2 / 13) | -200 / 104 / 183 | 0 / 0 / 0 | NO / NO | 20 / 20 |

### Key Findings

1. **Second-date gates (>=0):** Reachable at max and canon in the staged tree for **all six women** (Riley 11.5, Amber 4/10, Sarah 0/10, Lily 12/15, Jess 7/10, Olivia 0/0 — Olivia passes >=0 trivially at 0 only because none of her three pre-96 scenes are live yet).
2. **Home gates (+20):** **UNREACHABLE** in the staged tree (canonical numbered scenes) for **5 of 6 women at max** (Riley max 11.5, Amber 10, Sarah 10, Jess 10, Olivia 0) and **ALL 6 women at canon** (Lily reaches 20 only on max + Stay + chocolate, and fails at **17 on canon** because scene 66's wheel is missing).
3. **Act VIII repair gates (+40):** **UNREACHABLE** in the staged tree for **all 6 women** at both max and canon (shortfalls of 20 to 40 points).
4. **Next package to build:** **Riley pre-65** is strictly first after Anya 52 by beat order (home gate scene 65, Act II) AND is the only woman whose entire pre-home gap (8 missing scenes: 6, 11, 16, 23, 31, 32, 33, 34) is already scripted in Act I `v4.2b`.

## 2. Recommended Rollout Order

1. **Riley** — Home gate **scene 65** (Act II). 1 live (2), **8 staged in Act I v4.2b** (6, 11, 16, 23, 31, 32, 33, 34), 0 Act II–III missing. Ready for immediate v1 live-node package.
2. **Amber** — Home gate **scene 83** (Act III). 1 live (7), 5 staged (Act I: 12, 17, 28; Act II: 50, 57), **1 Act III script needed** (78).
3. **Sarah** — Home gate **scene 93** (Act III). 1 live (10), 3 staged (Act I: 22, 27; Act II: 64), **2 Act III scripts needed** (79, 84).
4. **Lily** — Home gate **scene 134** (Act V). 1 live (3), 1 partial (66 chocolate only; wheel missing), 5 staged (Act I: 8, 13, 18, 19, 26), **5 Act III–V scripts needed** (89, 90, 100, 132, 133).
5. **Jess** — Home gate **scene 166** (Act VI). 1 live (5), 5 staged (Act I: 15, 21, 25, 36; Act II: 60), **4 Act III–VI scripts needed** (80, 91, 92, 165).
6. **Olivia** — Repair gate **scene 197** (+40) BEFORE home gate **scene 205** (+20). 0 live, 2 staged (Act I: 30; Act II: 67), **13 Act III–VIII scripts needed** (95, 96, 123–127, 141–142, 190, 197–199).

## 3. Canon Discrepancies & Pending User Decisions

- **D1 (olivia, structural):** Olivia's Act VIII repair gate (scene 197, +40) occurs BEFORE her home gate (scene 205, +20), and she has ZERO numbered canon scenes live in the staged tree (olivia_room is explicitly unnumbered in scenes.ts).
- **D2 (lily, partial-live):** Lily's scene 66 (lily_chocolate) is live for the Oct 25 chocolate offer (+5/-5) only; its Dialogue v2 wheel (+10/-10) is not wired in content.ts. Because of that, Lily's live-numbered arrival at her home gate (134) reaches max 20 (exactly +20 on best-everything + Stay + accept chocolate) but ONLY 17 on canon (fails +20 by 3 points).
- **D3 (all_six, legacy-padding):** Unlike Anya (whose legacy anya_2 +8/-6 effects were stripped in act2-v11a.ts), all six remaining women still have unnumbered legacy Grok affinity padding in content.ts (*_2_* phone beats and *_return / olivia_room nodes) plus links.ts rank beats (+4/+8) and quests (+5). Each woman's pre-gate live-node package must strip or replace her legacy padding when her canonical pre-gate scenes ship, just as Anya pre-52 did.
- **D4 (riley, ready-now):** Riley is the earliest woman after Anya (home gate scene 65, Act II) and the ONLY remaining woman whose entire pre-home scene set (all 8 missing scenes: 6, 11, 16, 23, 31, 32, 33, 34) is already scripted and game-ready in Act I v4.2b. Zero Riley scenes appear in Act II between 38 and 64.
- **D5 (amber_sarah_lily_jess_olivia, script-gap):** Amber (scene 78), Sarah (79, 84), Lily (89, 90, 100, 132, 133), Jess (80, 91, 92, 165), and Olivia (95, 96, 123-127, 141-142, 190, 197-199) all require Act III+ game-ready scene scripts that have not yet been packaged (only Act I v4.2b and Act II v1.1b exist today).

### Pending User Decisions

- Per-woman old-save policy (grandfather vs turn-away) and deadline-day schedules (plus whether sleep-expiry applies per woman or globally) — same two pending config gates as Anya pre-52 v3.1.
- Approval of any newly written ADAPTED phone-invite or bridge lines for each woman's live-node package (never silently rewrite canon).
- Confirmation on stripping legacy Grok *_2_* phone affinity and *_return / olivia_room padding as each woman's canonical pre-gate package ships.

## 4. Per-Woman Pre-Gate Scene Ledgers

### 4.1. Riley (Rollout #1)

- **Gates (chronological):** second: scene 6 (Act 1, req +0), home: scene 65 (Act 2, req +20), repair: scene 193 (Act 8, req +40)
- **Legacy unnumbered Grok padding still in staged `content.ts`:** Only one riley_2_* branch opens per save depending on riley_date outcome; max legacy phone+return = +8 + +12 = +20.

| Scene | Act | Title | Mandatory / Flag | Pop-up / Extra | Canon Pick | Canon Δ (Min/Can/Max) | Staged Status | Live Δ (Min/Can/Max) |
|---:|---:|---|---|---|---|---|---|---|
| 2 | 1 | Abandoned theater — Riley's ghost hunt | mandatory | — | witty | -10 / 11.5 / 11.5 | `live` | -10 / 11.5 / 11.5 |
| 6 | 1 | Hot-wing challenge location — Riley's food vlog | promised | — | direct | -10 / 1.5 / 10 | `staged` | 0 / 0 / 0 |
| 11 | 1 | Parking-garage rooftop — Riley's rooftop challenge | promised | — | witty | -10 / 11.5 / 11.5 | `staged` | 0 / 0 / 0 |
| 16 | 1 | Wrigley Field — Riley's nighttime break-in | promised | — | witty | -10 / 5.5 / 10 | `staged` | 0 / 0 / 0 |
| 23 | 1 | VIP nightclub — Riley's infiltration | promised | — | sigma | -10 / 11.5 / 11.5 | `staged` | 0 / 0 / 0 |
| 31 | 1 | Helicopter pad — Riley's next adventure | mandatory | — | direct | -10 / -5.5 / 10 | `staged` | 0 / 0 / 0 |
| 32 | 1 | Helicopter — Chicago from above | mandatory | stay/leave | witty + Stay | -25 / 10.5 / 15 | `staged` | 0 / 0 / 0 |
| 33 | 1 | Helicopter landing area — After the flight | mandatory | stay/leave | direct + Stay | -25 / 6.5 / 15 | `staged` | 0 / 0 / 0 |
| 34 | 1 | Car ride with Riley — Returning home | - | — | empathetic | -10 / -5.5 / 10 | `staged` | 0 / 0 / 0 |
| 65 | 2 | Riley's place — The unfinished video | date | stay/help/leave | empathetic + Help + Stay | -25 / 21.5 / 21.5 | `staged` | 0 / 0 / 0 |
| 87 | 3 | Riley's place — Reviewing her vlog | promised | stay/leave | direct + Stay | -25 / 6.5 / 15 | `missing` | 0 / 0 / 0 |
| 99 | 3 | Riley's living room — Riley celebrates | date | stay/leave | deflect + Stay | -25 / 2.5 / 15 | `missing` | 0 / 0 / 0 |
| 146 | 5 | Water-tower site — Riley's dangerous stunt | mandatory | — | direct | -10 / -5.5 / 10 | `missing` | 0 / 0 / 0 |
| 147 | 5 | Ground beneath the water tower — Alex takes responsibility | mandatory | — | direct | -10 / 1.5 / 10 | `missing` | 0 / 0 / 0 |
| 149 | 5 | Riley's driveway — Riley apologizes | - | stay/help/leave | aggressive + Help + Stay | -25 / 18.5 / 20 | `missing` | 0 / 0 / 0 |
| 150 | 5 | Riley's apartment — Riley tries to apologize | mandatory | stay/help/leave | deflect + Help + Stay | -25 / 7.5 / 20 | `missing` | 0 / 0 / 0 |
| 151 | 5 | Riley's living room — Riley's apology | - | — | witty | -10 / 11.5 / 11.5 | `missing` | 0 / 0 / 0 |
| 152 | 5 | Alex's bedroom — Viral-video humiliation | mandatory | Boundary +5 / Riley video -20 | aggressive | -30 / -3.5 / 15 | `missing` | 0 / 0 / 0 |
| 153 | 5 | Alex's living room — Riley apologizes in person | mandatory | — | aggressive | -10 / -8.5 / 10 | `missing` | 0 / 0 / 0 |
| 154 | 5 | Alex's living room — Rebuilding trust | - | — | direct | -10 / 1.5 / 10 | `missing` | 0 / 0 / 0 |
| 155 | 5 | Alex's living room — Gaming with Riley | date | stay/leave | witty + Stay | -25 / 16.5 / 16.5 | `missing` | 0 / 0 / 0 |
| 157 | 5 | Riley's place — Filming preparation | promised | help/leave | sigma + Help | -25 / 21.5 / 21.5 | `missing` | 0 / 0 / 0 |
| 180 | 7 | Volcanic coliseum — Riley's nightmare | mandatory | Nightmare reject +8 | — | 0 / 8 / 8 | `missing` | 0 / 0 / 0 |

### 4.2. Amber (Rollout #2)

- **Gates (chronological):** second: scene 12 (Act 1, req +0), home: scene 83 (Act 3, req +20), repair: scene 201 (Act 8, req +40)
- **Legacy unnumbered Grok padding still in staged `content.ts`:** Only one amber_2_* branch opens per save; max legacy phone+return = +8 + +14 = +22.

| Scene | Act | Title | Mandatory / Flag | Pop-up / Extra | Canon Pick | Canon Δ (Min/Can/Max) | Staged Status | Live Δ (Min/Can/Max) |
|---:|---:|---|---|---|---|---|---|---|
| 7 | 1 | Downtown café — Amber's business discussion | mandatory | — | deflect | -10 / 4 / 10 | `live` | -10 / 4 / 10 |
| 12 | 1 | Fancy restaurant — Amber's investor dinner | date | — | deflect | -15 / 4 / 10 | `staged` | 0 / 0 / 0 |
| 17 | 1 | Amber's product-testing meeting | promised | — | witty | -10 / -7 / 10 | `staged` | 0 / 0 / 0 |
| 28 | 1 | Amber's investor meeting — Business pressure | promised | help/leave | witty + Help | -25 / 6 / 20 | `staged` | 0 / 0 / 0 |
| 50 | 2 | Downtown café — Amber's meeting | promised | help/leave | direct + Help | -25 / 20 / 20 | `staged` | 0 / 0 / 0 |
| 57 | 2 | Amber's investor meeting — The failed pitch | promised | help/leave | deflect + Help | -25 / 3 / 20 | `staged` | 0 / 0 / 0 |
| 78 | 3 | Downtown café — Helping Amber | - | help/leave | direct + Help | -25 / 20 / 20 | `missing` | 0 / 0 / 0 |
| 83 | 3 | Amber's studio apartment — Pitch preparation | promised | help/leave | direct + Help | -25 / 20 / 20 | `missing` | 0 / 0 / 0 |
| 88 | 3 | Amber's place — Product review | promised | — | deflect | -10 / 0 / 10 | `missing` | 0 / 0 / 0 |
| 98 | 3 | Amber's investor meeting — Her breakthrough | promised | help/leave | direct + Help | -25 / 20 / 20 | `missing` | 0 / 0 / 0 |
| 130 | 5 | Downtown café — Amber's investor ultimatum | mandatory | help/leave; Amber special -15 | direct + Help | -40 / 20 / 20 | `missing` | 0 / 0 / 0 |
| 131 | 5 | Street outside café — Alex leaves Amber | - | — | direct | -10 / 10 / 10 | `missing` | 0 / 0 / 0 |
| 145 | 5 | Outside Lily's apartment — Amber confronts Alex | - | help/leave | empathetic + Help | -25 / 3 / 20 | `missing` | 0 / 0 / 0 |
| 156 | 5 | Amber's house — Business brainstorming | promised | help/leave | direct + Help | -25 / 20 / 20 | `missing` | 0 / 0 / 0 |
| 182 | 7 | Volcanic coliseum — Amber's nightmare | mandatory | Nightmare reject +8 | — | 0 / 8 / 8 | `missing` | 0 / 0 / 0 |

### 4.3. Sarah (Rollout #3)

- **Gates (chronological):** second: scene 22 (Act 1, req +0), home: scene 93 (Act 3, req +20), repair: scene 195 (Act 8, req +40)
- **Legacy unnumbered Grok padding still in staged `content.ts`:** sarah_2_* opens sarah_room (scene 10); legacy phone beat adds +8/+6 or -6.

| Scene | Act | Title | Mandatory / Flag | Pop-up / Extra | Canon Pick | Canon Δ (Min/Can/Max) | Staged Status | Live Δ (Min/Can/Max) |
|---:|---:|---|---|---|---|---|---|---|
| 10 | 1 | Community meeting — Sarah's political world | mandatory | — | deflect | -10 / 0 / 10 | `live` | -10 / 0 / 10 |
| 22 | 1 | City Hall — Sarah's protest | promised | — | direct | -10 / 10 / 10 | `staged` | 0 / 0 / 0 |
| 27 | 1 | Police station — Sarah's reform meeting | promised | help/leave | direct + Help | -25 / 20 / 20 | `staged` | 0 / 0 / 0 |
| 64 | 2 | Sarah's campaign office — Unfinished flyers | promised | — | direct | -10 / 10 / 10 | `staged` | 0 / 0 / 0 |
| 79 | 3 | Sarah's office — Improving her campaign speech | promised | help/leave | direct + Help | -25 / 20 / 20 | `missing` | 0 / 0 / 0 |
| 84 | 3 | Community center — Sarah's speech | promised | help/leave | direct + Help | -25 / 20 / 20 | `missing` | 0 / 0 / 0 |
| 93 | 3 | Sarah's house — Celebration | date | stay/leave | witty + Stay | -25 / -2 / 15 | `missing` | 0 / 0 / 0 |
| 94 | 3 | Sarah's bedroom — Sarah reveals her past | - | — | empathetic | -10 / 10 / 10 | `missing` | 0 / 0 / 0 |
| 173 | 7 | Sarah's café meeting — Political pressure | - | help/leave | empathetic + Help | -25 / 20 / 20 | `missing` | 0 / 0 / 0 |
| 174 | 7 | Alex's basement — Sarah's necklace | - | help/leave | direct + Help | -25 / 20 / 20 | `missing` | 0 / 0 / 0 |
| 175 | 7 | Sarah's car — Leaving Alex's home | - | — | direct | -10 / 10 / 10 | `missing` | 0 / 0 / 0 |
| 188 | 7 | Paper-storm arena — Confronting Sarah's nightmare | mandatory | Nightmare reject +8 / Justify -10 | — | -10 / 8 / 8 | `missing` | 0 / 0 / 0 |

### 4.4. Lily (Rollout #4)

- **Gates (chronological):** second: scene 8 (Act 1, req +0), home: scene 134 (Act 5, req +20), repair: scene 214 (Act 8, req +40)
- **Legacy unnumbered Grok padding still in staged `content.ts`:** Only one lily_2_* branch opens per save; max legacy phone+return = +8 + +14 = +22.

| Scene | Act | Title | Mandatory / Flag | Pop-up / Extra | Canon Pick | Canon Δ (Min/Can/Max) | Staged Status | Live Δ (Min/Can/Max) |
|---:|---:|---|---|---|---|---|---|---|
| 3 | 1 | Lily's apartment — First visit | mandatory | stay/leave | witty + Stay | -25 / 12 / 15 | `live` | -25 / 12 / 15 |
| 8 | 1 | Lily's apartment — Rom-com night | date | stay/leave | witty + Stay | -25 / 15 / 15 | `staged` | 0 / 0 / 0 |
| 13 | 1 | Lily's apartment — Another chaotic visit | - | stay/leave | witty + Stay | -25 / 12 / 15 | `staged` | 0 / 0 / 0 |
| 18 | 1 | Outside Lily's apartment — Locked out again | - | help/leave | witty + Help | -25 / 14 / 20 | `staged` | 0 / 0 / 0 |
| 19 | 1 | Inside Lily's apartment — After the lockout | - | stay/leave | empathetic + Stay | -25 / 15 / 15 | `staged` | 0 / 0 / 0 |
| 26 | 1 | Lily's apartment — The broken sink | - | help/leave | empathetic + Help | -25 / 20 / 20 | `staged` | 0 / 0 / 0 |
| 66 | 2 | Coffee-shop bench — Lily finds Alex | - | Chocolate accept +5 (+25% max DE) / refuse -5 | flirt | -15 / 5 / 15 | `live_partial` | -5 / 5 / 5 |
| 89 | 3 | Lily's apartment — Movie night | date | stay/leave | witty + Stay | -25 / 15 / 15 | `missing` | 0 / 0 / 0 |
| 90 | 3 | Lily's apartment — Growing emotional closeness | date | stay/leave | empathetic + Stay | -25 / 5 / 15 | `missing` | 0 / 0 / 0 |
| 100 | 3 | Alex's bedroom — Lily's interview | - | — | empathetic | -10 / 4 / 10 | `missing` | 0 / 0 / 0 |
| 132 | 5 | Street — Lily finds him | - | — | deflect | -10 / 10 / 10 | `missing` | 0 / 0 / 0 |
| 133 | 5 | Lily's apartment living room — Dancing | date | — | deflect | -15 / 4 / 10 | `missing` | 0 / 0 / 0 |
| 134 | 5 | Lily's bedroom — Lily's emotional confession | date | stay/leave | empathetic + Stay | -25 / 15 / 15 | `missing` | 0 / 0 / 0 |
| 135 | 5 | Lily's bedroom — Morning aftermath | - | — | empathetic | -10 / 10 / 10 | `missing` | 0 / 0 / 0 |
| 136 | 5 | Lily's bathroom — Lily's crisis | mandatory | help/leave; Boundary +5 | empathetic + Help | -25 / 25 / 25 | `missing` | 0 / 0 / 0 |
| 137 | 5 | Lily's bedroom — Recovery conversation | - | stay/help/leave | empathetic + Help + Stay | -25 / 20 / 20 | `missing` | 0 / 0 / 0 |
| 138 | 5 | Lily's apartment — Boundary confrontation | mandatory | help/leave | direct + Help | -25 / 0 / 20 | `missing` | 0 / 0 / 0 |
| 140 | 5 | Kitchen — Lily's disastrous breakfast | - | — | empathetic | -10 / 10 / 10 | `missing` | 0 / 0 / 0 |
| 143 | 5 | Alex's bedroom — Lily's morning goodbye | - | — | empathetic | -10 / 10 / 10 | `missing` | 0 / 0 / 0 |
| 144 | 5 | Lily's apartment — Settling Lily back in | - | — | empathetic | -10 / 10 / 10 | `missing` | 0 / 0 / 0 |
| 184 | 7 | String arena — Lily's nightmare boss form | mandatory | Nightmare reject +8 | — | 0 / 8 / 8 | `missing` | 0 / 0 / 0 |

### 4.5. Jess (Rollout #5)

- **Gates (chronological):** second: scene 15 (Act 1, req +0), home: scene 166 (Act 6, req +20), repair: scene 192 (Act 8, req +40)
- **Legacy unnumbered Grok padding still in staged `content.ts`:** jess_2_* opens jess_room (scene 5); legacy phone beat adds +8/+6 or -6.

| Scene | Act | Title | Mandatory / Flag | Pop-up / Extra | Canon Pick | Canon Δ (Min/Can/Max) | Staged Status | Live Δ (Min/Can/Max) |
|---:|---:|---|---|---|---|---|---|---|
| 5 | 1 | Track — Jess's first workout | mandatory | — | witty | -10 / 7 / 10 | `live` | -10 / 7 / 10 |
| 15 | 1 | Jess's training area — Preparing for the 5K | promised | — | witty | -10 / -4 / 10 | `staged` | 0 / 0 / 0 |
| 21 | 1 | Hill-training area — Jess's hill sprints | promised | — | direct | -10 / 10 / 10 | `staged` | 0 / 0 / 0 |
| 25 | 1 | Park — Jess's military-style boot camp | promised | — | witty | -10 / 7 / 10 | `staged` | 0 / 0 / 0 |
| 36 | 1 | Park — Jess's hill workout | promised | — | witty | -10 / 4 / 10 | `staged` | 0 / 0 / 0 |
| 60 | 2 | Upstairs/front door — Jess arrives | - | — | empathetic | -10 / -4 / 10 | `staged` | 0 / 0 / 0 |
| 80 | 3 | Track — Supporting Jess | promised | help/leave | witty + Help | -25 / 3 / 20 | `missing` | 0 / 0 / 0 |
| 91 | 3 | Jess's Olympic tryout venue — Jess competes | promised | — | direct | -10 / 10 / 10 | `missing` | 0 / 0 / 0 |
| 92 | 3 | Outside the arena — Jess celebrates | - | stay/leave | empathetic + Stay | -25 / 1 / 15 | `missing` | 0 / 0 / 0 |
| 165 | 6 | Park — Alex finds Jess | - | — | empathetic | -10 / 10 / 10 | `missing` | 0 / 0 / 0 |
| 166 | 6 | Jess's apartment — Investigating the doping accusation | promised | help/leave | empathetic + Help | -25 / 20 / 20 | `missing` | 0 / 0 / 0 |
| 167 | 6 | Training facility — Security-footage search | promised | help/leave | sigma + Help | -25 / 17 / 20 | `missing` | 0 / 0 / 0 |
| 168 | 6 | Jess's apartment — Reviewing the evidence | - | help/leave | direct + Help | -25 / 14 / 20 | `missing` | 0 / 0 / 0 |
| 169 | 6 | Training facility coach's office — Confronting the coach | - | help/leave | direct + Help | -25 / 10 / 20 | `missing` | 0 / 0 / 0 |
| 170 | 6 | Jess's apartment — Relief | - | stay/help/leave | empathetic + Help + Stay | -25 / 20 / 20 | `missing` | 0 / 0 / 0 |
| 171 | 6 | Training facility — Continued investigation | - | help/leave | empathetic + Help | -25 / 20 / 20 | `missing` | 0 / 0 / 0 |
| 172 | 6 | Jess's apartment — Preparing for the review | - | stay/help/leave | empathetic + Help + Stay | -25 / 20 / 20 | `missing` | 0 / 0 / 0 |
| 186 | 7 | Olympic stadium — Fighting Jess's nightmare | mandatory | Nightmare reject +8 | — | 0 / 8 / 8 | `missing` | 0 / 0 / 0 |

### 4.6. Olivia (Rollout #6)

- **Gates (chronological):** second: scene 96 (Act 3, req +0), repair: scene 197 (Act 8, req +40), home: scene 205 (Act 8, req +20)
- **Legacy unnumbered Grok padding still in staged `content.ts`:** olivia_room is explicitly unnumbered in scenes.ts; legacy phone+room = up to +6 + +8 = +14.

| Scene | Act | Title | Mandatory / Flag | Pop-up / Extra | Canon Pick | Canon Δ (Min/Can/Max) | Staged Status | Live Δ (Min/Can/Max) |
|---:|---:|---|---|---|---|---|---|---|
| 30 | 1 | Alex's home — Waiting for Riley / Olivia's call | mandatory | — | empathetic | -10 / 4 / 10 | `staged` | 0 / 0 / 0 |
| 67 | 2 | Alex's bedroom — Olivia's criticism | - | — | deflect | -10 / 4 / 10 | `staged` | 0 / 0 / 0 |
| 95 | 3 | Street near the park — Alex encounters Olivia | - | — | witty | -10 / 4 / 10 | `missing` | 0 / 0 / 0 |
| 96 | 3 | Olivia's front steps — Walking her home | - | — | empathetic | -10 / 10 / 10 | `missing` | 0 / 0 / 0 |
| 123 | 5 | Lincoln Park — Olivia's father-related threat | mandatory | help/leave | aggressive + Help | -25 / 17 / 20 | `missing` | 0 / 0 / 0 |
| 124 | 5 | Lincoln Park — Alex intervenes | mandatory | help/leave | direct + Help | -25 / 6 / 20 | `missing` | 0 / 0 / 0 |
| 125 | 5 | Lincoln Park — Drive-by attack | mandatory | — | witty | -10 / -7 / 10 | `missing` | 0 / 0 / 0 |
| 126 | 5 | Lincoln Park — Aftermath | mandatory | — | direct | -10 / 0 / 10 | `missing` | 0 / 0 / 0 |
| 127 | 5 | Lincoln Park — Olivia explains her situation | mandatory | — | empathetic | -10 / 10 / 10 | `missing` | 0 / 0 / 0 |
| 141 | 5 | Park — Olivia with another man | - | — | empathetic | -10 / 10 / 10 | `missing` | 0 / 0 / 0 |
| 142 | 5 | Park — Alex confronts Olivia | - | help/leave | direct + Help | -25 / 6 / 20 | `missing` | 0 / 0 / 0 |
| 190 | 7 | Nightmare coliseum — Facing Olivia's trauma | mandatory | Nightmare reject +8 | — | 0 / 8 / 8 | `missing` | 0 / 0 / 0 |
| 197 | 8 | Street — Olivia on the bench | - | — | empathetic | -10 / 10 / 10 | `missing` | 0 / 0 / 0 |
| 198 | 8 | Bench — Olivia opens up | - | stay/leave | direct + Stay | -25 / 12 / 15 | `missing` | 0 / 0 / 0 |
| 199 | 8 | Street — Olivia chooses herself | - | — | empathetic | -10 / 10 / 10 | `missing` | 0 / 0 / 0 |

## 5. Staged Tree Reference (`rc7-act2-v11a`)

`/workspace/act2_v11a_aff_sim/src/game/` file SHA-256 checksums at audit time:

- `content.ts`: `feb2ad8d1b86ef00e62980137e6bb4fa2650ac197b06c8c8b530bc2930215a81`
- `act2-v11a.ts`: `dd54919c0f89758f2a917ec323a9b6c5de1f26e1babd549c677bcf0f8f9aa0c3`
- `logic.ts`: `e24fcfa2760e88d6782f269223655bcd49a272690683ee70abb2d369d369ef2c`
- `scenes.ts`: `9e7f745c4446a6a53d32e9a4e36af52f73b9681a286b354730d7bc0a081a5afc`
- `store.ts`: `994bb26f08b8dae3d5557bbbb5b8b9ff755369cecb6443a0ff8216314d8e4ef2`
- `endings.data.ts`: `85d9e1de1451b40b66119b3582b04cd2b5a5d85831ad198507309c8f5dd928d8`
- `affinity.ts`: `d74d16afb3e12cce6251e62503238d1fe756622f04e8e8d7d1ddd2dc97f420fc`
