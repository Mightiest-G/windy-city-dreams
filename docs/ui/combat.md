# Dream combat screen (turn-based, sheet scale)

> **ON HOLD: superseded pending the grid-combat spec (user decision, Oct 18, 2026).** Dream combat is now a Guided Fate Paradox-style grid fight on the dungeon floor (Attack / Weave / Item / Move / Guard / Soul Gate / End turn; Alex acts, then every enemy acts). This separate battle screen (rev 8.1) and its mocks are kept for reference only, so the damage preview, reflect chip, best-net star and Weaving coverage can be reused in the grid spec. Don't build from this file. The currency is **Dreamage**. Dreamstone is only the item that restores 10% DE or exits the dungeon (exit only while Alex is unspotted).
>
> Pointer: the grid-combat draft is [grid-combat.md](grid-combat.md) (v0.1, for Game Master review).


Mocks: `mocks/combat-desktop.png`, `mocks/combat-mobile.png`.

## 1. What the screen must express (sources)
- Turn-based, psychological; one player fighter (Alex); Alexa is a support stone; fixed round: Alex, then enemies in list order; SPD is evasion only; hit = HIT/(HIT+SPD) clamped 5–95% (Canon §1).
- Grid rooms; Alex spends MOV; melee only when adjacent; 2+ spaces needs ranged/weave (Canon §8, §11).
- Ends: Break, Reject (boss, after break object), Defeat (wake at checkpoint, no affinity loss, "Shaken" blocks weaving 1 day), Exit (scene doors only). No flee (Canon §2).
- Dream wheel options (Canon §12): Move, Attack, Iron rod, Weave strike, Weave path (12 DE), Time slow (18 DE), Item, Reject, Wait, Alexa.
- DE regen 4 per Alex turn only (Canon §5). Status strengths (Canon §5) and icon art direction (Specials & Status txt).
- Action log lines in Canon §11 voice; log keeps the current floor only.
- Scale: sheet numbers (user decision). Act II fights in scope: Dream Factory floors (Gearling HP 100 … Dream Smelter HP 350), Mirror Self HP 450 (sc 42), Real Alex HP 900 (sc 43), Memory Palace enemies, Puppetmaster (sc 73–76) (Enemy Book, Story Bosses, Canon §4).

## 2. Layout (desktop 1920×1080)
| Region | Content |
|---|---|
| Top-left: **Alex plate** (440px) | Name, Lv, Willpower, MOV; HP bar + "164 / 192"; DE bar + "36 / 56"; status chips; Alexa hint count; Dreamstones |
| Top-center: **turn strip** | "Round 4", then numbered chips **1 · Alex**, 2 · first enemy, 3 · second enemy… in list order; the current actor is amber with ▶. Caption under it: "Fixed order every round: Alex first, then enemies in list order · SPD never reorders (evasion only)" (Canon §1). Broken or dead enemies drop out without renumbering the rest; Stun or Confusion show on the chip ("skips") but never move it. Mobile: the same numbered chips + "fixed · SPD ≠ order". |
| Under strip | realm · floor · room · scene (e.g. "Dream Factory · Floor 4 · Mirror chamber · Scene 42 · Boss room") |
| Top-right: **enemy plate** | Name, role (Boss/Add), sub-name, HP bar + numerals, DE pool bar (thin: "a casting pool, not a second health bar", Canon §10), status chips; boss adds break-object line (e.g. Real Alex: "Break object: the mirror he is fused to ▢") |
| Center: **grid room** | tiles 78px, tokens labelled with name (not color-only), valid targets dashed DE-blue, move range filled amber-tint when Move is focused |
| Right: **action wheel** | 10 slots on a ring (r 210), keys 1–9,0; hub shows the focused action's numbers |
| Left-bottom: **action log** | current floor, newest last, round tag + icon + sentence |
| Bottom: input hints | keys for current device |

Multi-enemy rooms (Canon §11: up to 6 enemies, e.g. Factory floor 3 room 4): the enemy plate becomes a **stack**: the targeted enemy expanded (full plate), others as one-line rows "Gearling · HP 100/100 · 2 statuses". Up to 6 rows fit in 1080p above the wheel.

## 3. Bars and numerals at sheet scale
- Every bar has a text label (HP / Dream Energy) and `current / max` in tabular numerals; width reserved for "9,999 / 9,999" so 3–4 digit values never reflow.
- HP: `--color-hp` #e8765f on `--hp-track`; DE: `--color-de` #72b8f0 on `--de-track`. Damage leaves a paper-tint "ghost" segment that drains in 360ms (instant with reduced motion).
- Thousands separator from 1,000 up (Act III+ bosses such as Conscious Core HP 6,500 already fit).
- Low HP (≤25%): plate gets "Low" text + icon, not only color.
- Floating numbers over tokens: "−15", "Miss", "Reflect 3"; 20px Outfit 600, ink outline; off with reduced motion → log only.

## 4. Action wheel (10 slots, separate from the dialogue wheel)
| Key | Action | Sub-label | Dimmed when (shows reason) |
|---|---|---|---|
| 1 | Move | MOV left | MOV spent / Immobilized |
| 2 | Attack (power 1.0) | — | not adjacent ("not adjacent"); Immobilized (no melee) |
| 3 | Iron rod (1.3) | — | not found yet (graveyard grants it, Canon §12; Act II: always dimmed) · Disarm → shows "power 1.0" |
| 4 | Weave strike (1.6, range 2+) | DE cost | DE short; Shaken flag; **cost not in canon (OPEN)** |
| 5 | Weave path | 12 DE | DE short; no path tile in room |
| 6 | Time slow (3 turns) | 18 DE | DE short |
| 7 | Item | count | no items (shard, chocolate, necklace; story items can't be dropped). Lily's chocolate (scene 66, a once-only offer after her first date) is a story choice, not a Shaken cure. Its tooltip, if shown, reads 'From Lily · +25% max DE'. It does **not** clear Shaken (user, via Story Editor, Nov 1). |
| 8 | Reject | WP+10 vs INT | not a boss, or break object not gone ("no break obj." for Mirror Self, which has none, Stats L370) |
| 9 | Wait | +4 DE | — |
| 0 | Alexa | hints left | spent / before scene 38 |

Hub readout for the focused action: hit % (with modifiers named, e.g. "Blur applied"), damage range from Canon §5 formula ±5% variance, cost, range. Reject shows "Willpower 14 + 10 vs INT 55 · fail costs 15 HP" (Real Alex). Hit % **is** shown in combat (the build already shows it, overlay.tsx L469); the no-preview rule is for dialogue only.
Flow: pick action → targets highlight on grid → pick target (click tile / arrows / stick) → Confirm (Enter/A/second tap). Esc/B steps back one stage.
Mobile: a 5×2 command deck (same order and numbers) instead of a ring: a 10-slot ring at 390px would need slots under 68px apart. Confirm bar above the deck shows the hub readout.
Synthesis (15 DE + shard, Canon §5) is not on the §12 wheel; OPEN: under Item, or its own slot.

## 5. Input
Keyboard 1–0, ←→ rotate the wheel, Tab to grid, arrows move the grid cursor, Enter confirm, Esc back. Mouse: hover/click slots and tiles; right-click back. Touch: tap deck, tap tile, Confirm. Gamepad: right stick = wheel, left stick/D-pad = grid cursor, A confirm, B back, Y = log expand.

## 6. Status effects (Canon §5 strengths, Specials & Status icons)
Chip = circular badge (art direction: "circular badges … above or beside portraits/HP bars") + **text name** + turns left. Tooltip/long-press gives the Canon §5 strength.

| Status | Chip text | lucide stand-in until art | Badge color (Specials doc) | Canon §5 |
|---|---|---|---|---|
| Poison | Poison n | `FlaskConical` | toxic green | 5% max HP/turn, 3 turns |
| Bleeding | Bleed n | `Droplet` | crimson | 4%, 3 turns |
| Confusion | Confused n | `Shell` (spiral) | purple/cyan | 30% waste turn, 2 turns |
| Blur | Blur · HIT×0.7 n | `EyeOff` | gray-blue | 3 turns |
| Buff Erase | (instant, log only) | `StarOff` | gold/void | strips newest buff |
| Immobilize | Webbed n | `Grid2x2X` | pale blue | MOV 0, no melee, 2 turns |
| INT Drain | INT −20% n | `BrainCircuit` | electric blue | 3 turns |
| Fear | Fear n | `Ghost` | black + red | ATK & SPD −20%, 2 turns |
| Stun | Stunned | `Clock` | yellow-gold | lose next turn |
| Defense Down | DEF −25% n | `ShieldMinus` | gray + red | 3 turns |
| Speed Down | SPD −30% n | `Snail` | gray + blue | 2 turns |
| Curse | Curse n | `Hexagon` | void + purple | healing ×0.5, 3 turns |
| Disarm | Disarmed n | `HandMetal` | gray + red | rod power 1.0, 2 turns |
| Item Steal | (instant) | `ShoppingBag` | purple + gold | one non-story item, once |
| Overclock | SPD +40% n | `Gauge` | orange | 3 turns |
| Ally Buff | ATK +15% n | `ChevronsUp` | gold | 3 turns |
| Heal over time | Regen n | `HeartPulse` | soft green | 6%/turn, 3 turns |
| Invulnerable | Invuln. 1 | `ShieldCheck` | gold | 1 turn |
| Reflect | Reflect 25% | `FlipHorizontal2` | silver + red | returns 25% of hit |
| Magic Res Up | RES +30% n | `Gem` | deep blue | 3 turns |
| Protection | Protected | `Shield` | gold + blue | redirect 40% |

Debuff chips sit on the left of a plate's chip row, buffs on the right, with a hairline divider, so the list reads by position too. Specials named in the sheets (Smog, Wing Shard, …) appear in the log and as a 1.5s banner over the caster ("Smoke Wraith cast Smog"), not as chips. Lucide names above are stand-ins until the Specials-doc badge art exists; all were checked to exist in lucide-static 0.510.0 (same version as the project's lucide-react ^0.510.0).

## 7. Log
Panel in the dungeon HUD only (Canon §11), current floor only, archived to the dream journal on floor change. Each line: round tag, icon, sentence in Canon voice ("Alex attacked Gearling. Hit. 18 damage."), numbers in tabular bold. Color supports, icon carries meaning (✕ miss, sword hit, mirror reflect). `aria-live="polite"`, one announcement per resolved action. Desktop shows 6 lines + scroll; mobile shows the last 2, tap to expand to a sheet.

## 8. Win / lose / end states
| End | Screen |
|---|---|
| Break | Enemy plate cracks (static frame with reduced motion), log line "{Enemy} comes apart." Result card: dream XP (Canon §5 formula), +1 Dreamstone (Factory drop 1), journal line; "Continue" (Enter/A). Boss break: card title "The mirror chamber shatters" etc. |
| Reject | Wheel slot 8 enabled only after break object; success card "Rejected." with the ×1.25 note for next clean hit if the fight continues in a later phase; failure: −15 HP float + log. |
| Defeat | Desaturate, "Alex woke at the floor door." Card: no affinity loss, no loot loss, floor resets, "Shaken: no weaving for one waking day" chip if applied; buttons "Retry from floor door", "Wake up". |
| Exit | Not a combat button. Reality door (sc 44) is a scene choice after Real Alex. |
| Level up | Separate card after XP: new stat values (Canon §5 growth) + 1 skill point, link to skill tree. |

## 9. Numbers used in the mocks (all from docs)
**Rev 8:** Lucid Flurry back to 1.8× per hit × 2 = 3.24× base (user reversal, Oct 18); star unchanged. **Rev 7:** star on Sundering Drop (all legal actions compared). **Rev 6:** the combat mocks use the O.9 Mirror preview at L6 (mechanics-review/sim/mirror_preview_o9.md L45–48; §11.1, §12.7). Rev 4–5 used pre-O.9 expected values (notes.md L887); rev 3 used raw per-hit values. The L5 canon-formula figures below are kept for reference only.

Mirror Self (Peanut Gallery): HP 450, DE 90, ATK 35, DEF 30, INT 40, RES 35, SPD 25, HIT 50, MOV 4; Confusion, Buff Erase, accuracy down, stronger as mirrors break, reflects physical (Story Bosses L3–11). Alex Lv 5 computed from Canon §5: HP 192, DE 56, ATK 20, INT 22, HIT 81, Willpower 14. Weave strike vs Mirror: 22×1.6×100/135 ≈ 26 (±5% → 25–27); hit 81×0.7 / (81×0.7+25) ≈ 69% with Blur. Mid-fight HP (318/450, 164/192) is a sample state.

## 10. OPEN
1. Number of Mirror Selves and whether they share the 450 HP (Stats & Dungeons L1101 says 3 is a proposal; HP sharing unstated). Mock shows one shared plate with a "selves 2/3" counter.
2. Weave strike DE cost (Canon §5 says "costs DE", no number).
3. Alex's level at each floor (only the 1–6 band is canon); enemy level per floor (proposal only).
4. ~~Grid size per room and distance metric.~~ **Closed (rev 5):** 7×7 with five obstacles (GDD.md L2198–2199, locked L2080); 4-neighbour Manhattan (§12.1a).
5. Whether Synthesis is a wheel slot.
6. Real Alex phase indicator: 3 phases (Bosses L19–22) → proposal: three pips on the plate.
7. Lily light (sc 75): ally plate under Alex's, "Summon · no turn" (Canon §1); her stats are not in canon (half-parent rule needs a parent).

## 11. Damage preview & reflect (rev 4)

**Why:** against the Mirror Self, players pick the axe because its raw hit looks bigger, but the reflect makes it the worse choice (mechanics-review/notes.md L813, L816–818). Rev 4 applies Game Master's rulings of Oct 18, 2026: expected net as the main number, a data-driven reflect chip, the Weave strike DE cost read from data, and a lethal-reflect warning. Rev 5 (Game Master review, Oct 18) moves the mocks to the locked 7×7 room and drops the Proposal label: the Dream axe and every O.9 Weaving were locked by the user on Oct 13 (GDD.md L2080, L2122).

### 11.1 Numbers (O.9, Alex L6 vs one Mirror self; source `mechanics-review/sim/mirror_preview_o9.md`, cross-checked by the engine)
Definitions (mirror_preview_o9.md L29–38): **expected** = hit% × raw/hit × hits; **reflect** = 25% of the pre-element hit, physical only; **max reflect/hit** = reflect at the +5% variance roll; **net** = expected damage − expected reflect. The engine's own `net` field is per landed hit with no hit chance (mirror_preview_o9.md L38), so it is **not** the headline number.

| Action | Raw/hit | Hit % | Expected dmg | Expected reflect | Max reflect/hit | **Expected net** | Source |
|---|---|---|---|---|---|---|---|
| Axe, basic attack (power 1.5, HIT −10%, Body) | 75.00 | 75.4 | 56.53 | 11.31 | 15.75 | **45.22** | mirror_preview_o9.md L45; harness_out L2; notes.md L1168 |
| Weave strike (dream line, 2.0 with Dream Manipulation) | 60.74 | 77.3 | 46.94 | 0 | 0 | **46.94** | mirror_preview_o9.md L46; harness_out L3; notes.md L1169 |
| Sundering Drop (Weaving, axe) | 120.00 | 75.4 | 90.44 | 18.09 | 25.20 | **72.35** | mirror_preview_o9.md L48; harness_out L5; notes.md L1170 |

Other inputs: Alex L6 ATK 52, INT 41, HIT 85, HP 325 (mirror_preview_o9.md L15); Mirror self DEF 30, RES 35, SPD 25, Mind, 450 HP shared (L17); reflect 25% of the base hit, physical only, not reduced by Alex's DEF in harness or engine (L21). Gear doesn't change any row (L40; harness_out L2–12 = L14–24). The engine (`mirror_preview_o9_engine.json`) matches the harness within 1e-9 (mirror_preview_o9.md L9). The Weave strike row assumes the harness's 9 DE / power 2.0 (harness_out L1); the UI still reads the cost from data (K47).

**Best net (rev 7, Game Master ruling):** the star compares **every action Alex can take this turn**, including the equipped weapon's Dream Weaving. In the mock state: Sundering Drop 72.35 (10 DE, Alex has 54, off cooldown) > Weave strike 46.94 > axe 45.22 (mirror_preview_o9.md L45, L46, L48). **Sundering Drop gets the star**, 25.41 clear of Weave strike, so there's no tie; Weave strike loses its star.

**Main number = expected net:**
`expected_net = P(hit) × (avg_damage − reflect_if_applies)`, where `reflect_if_applies = reflect_rate × base_damage` only when `enemy.reflectType == action.damageType`. A miss deals 0 and reflects 0.

### 11.2 Data the preview reads (no hard-coded text)
| Field | From | Used for |
|---|---|---|
| `enemy.reflect.rate`, `enemy.reflect.type` (`physical` / `magic` / none) | enemy data | chip text, reflect line |
| `action.damageType` (`physical` / `dream`), `action.power`, `action.hit` | action / weapon data | match test, expected values |
| `action.deCost` | action data (Weave strike: **TBD**, 12 or 9 with Intelligence, notes.md L894–897; GDD K47) | cost readout, disabled state |
| `alex.hp.current` | live state | lethal-reflect test |

The chip template is `Reflects {rate}% of base damage · {type}`, e.g. Mirror Self "Reflects 25% of base damage · physical" and Fragmented Mind "… · magic". **The old "not Weave" text is removed.** Weave is not guaranteed safe: it is unreflected only when its damage type differs from the enemy's reflect type, and Weave strike's damage type is itself still pending (dream/magic proposed, GDD K47). Against Fragmented Mind a dream-line Weave **is** reflected and gets the ↻ line like any other action.

### 11.3 What the player sees
- **Enemy plate:** reflect chip, lucide `Repeat` icon + the template text above. Mobile: "Reflects 25% · physical", long-press for the full line.
- **Action slot** (ring or deck): sub-label shows the **expected net** with `≈`. If this action matches the enemy's reflect type: `Repeat` icon + "≈45.22 net" in brick text. If not: just the number.
- **Hub / confirm bar:** "Expected dmg ≈56.53 / ↻ Reflected ≈−11.31 / **Expected net ≈45.22**", then "hit 75.4% · avg, not guaranteed", plus a small line "max reflect 15.75/hit" (mirror_preview_o9.md L45). The pre-O.9 tag is removed (rev 6).
- **Weave strike cost:** the slot shows `{deCost} DE` from data. While the value is unset, it shows "DE: TBD (data)" and the slot stays selectable in mocks only. In the build, an unset cost is a data error, not a UI state.
- **Best net marker (rule):** the `Star` + "Best net" text + green rim goes to the action with the highest expected net among **every action Alex can take this turn**: the wheel actions with a legal target **and** the equipped weapon's Dream Weaving.
  - **Excluded:** any action that is disabled (DE short, cooldown > 0, Shaken, no target in reach or line of sight, not adjacent, Immobilized for melee) or has no expected-net value in data. A Weaving with too little DE or on cooldown never gets the star, even if its net is the highest.
  - **Weaving star:** when the star lands on a Weaving, its DE cost is shown next to it: star + "Best net" + "10 DE" on the Weaving bar (mobile: on the Weaving strip). The Attack slot keeps its own figure, without a star.
  - **Tie rule (unchanged):** every action within 0.5 of the top value also gets the star. Examples: Sundering Drop 72.35 vs Weave strike 46.94 → only Sundering Drop. With Sundering Drop on cooldown: Weave strike 46.94 vs axe 45.22, a 1.72 gap → only Weave strike. Two actions 46.94 and 46.60 (gap 0.34) → both starred.
  - Advisory only: no auto-select, no dimming, no confirm nag.
- **Lethal-reflect warning:** shown when **expected reflect ≥ Alex's current HP or max reflect ≥ Alex's current HP**. Max reflect = reflect on the top variance roll (105%, Canon §5). It is a brick-outlined row in the hub / confirm bar with the lucide `TriangleAlert` icon and the text **"Reflect could KO Alex"**, plus a second line from the ruling: "A hit that clears the room still wins (ruling pending user)". The slot gets the same icon. It never blocks the action. The screen reader adds "Warning: the reflect could knock Alex out." In the mock Alex is at 262 HP, so the warning is inactive; it appears in the state legend only.
- **Win before death (Proposed ruling, pending the user):** a hit that breaks or clears the room wins even if its reflect would bring Alex to 0. The warning copy depends on this: if the user rules death-first, the second line becomes "Alex would wake up before the win". C# currently checks death first (notes.md L899); the sims check the win first (notes.md L900; GDD K48).
- **Colour-blind safe:** reflect = icon + "↻" + minus sign + the word "Reflected"; best = star + text; lethal = triangle icon + text + outline. Colour only reinforces.

### 11.4 Input and focus
Preview updates on focus (keyboard 1–0 and arrows, mouse hover, gamepad right stick) and re-computes per target tile. Mobile: first tap focuses and fills the confirm bar; second tap or Confirm commits. Screen reader: "Attack, axe. Expected net about 45.2: 56.5 expected, minus 11.3 reflected. Hit 75 percent. Best net: Dream Weaving, Sundering Drop, about 72.4, costs 10 DE." When the star is on a Weaving, the screen reader always reads its DE cost.

### 11.5 The axe
The Dream axe (power 1.50, HIT −10%, drop at Factory F4 R2) is locked by the user, Oct 13, 2026 (GDD.md L2080, L2122). It sits on slot 2 "Attack" as the equipped weapon ("Attack · Axe"), with no extra label. Its numbers are the O.9 values (§11.1); the pre-O.9 tag was removed in rev 6.

### 11.6 OPEN
**Bundled for the user (rev 7):** #2–#5 (K47, K49, K48, DEF vs reflect) go to the user together. #6 is non-blocking.
1. ~~O.9 values for the axe.~~ **Closed (rev 6):** mirror_preview_o9.md L45–48.
2. **K47** (pending the user): Weave strike DE cost (12, or 9 with Intelligence) and damage line. Read from data. The Weave strike row is conditional on it (mirror_preview_o9.md L27, L95).
3. **K49** (pending the user): reflect by damage type. Every reflect figure, and Weave/Lull Wave at 0, is conditional on it (mirror_preview_o9.md L23–26, L95).
4. **K48** (pending the user): win before death on a lethal reflect. Proposed ruling; the UI keeps data-driven placeholders.
5. Whether Alex's DEF reduces reflect: canon §5 is silent; harness and engine apply none (mirror_preview_o9.md L92).
6. **Non-blocking:** how often 2–3 selves fall inside a multi-target shape: the Mirror sim is not on the grid (mirror_preview_o9.md L87, L94).

## 12. Dream Weaving (GDD O.9(a): GDD.md L2078–2113; locked by the user Oct 13, 2026)

**Source:** User decision, Oct 12, 2026: "each weapon has exactly one ability, called a Dream Weaving. Every Dream Weaving costs DE. Some are ranged multi-tile attacks … others are close range" (GDD.md L2090). The table values are locked (GDD.md L2080). The canon Weave strike stays a separate wheel action (GDD.md L2097).

### 12.1 One action per weapon (from O.9(a); nothing added)
| Weapon | Dream Weaving | DE | Tiles | Power | Status | Cooldown |
|---|---|---|---|---|---|---|
| Dream sword | Seam Cleave | 12 | Close: 3-tile arc (front + both front diagonals) | 1.40 phys | none | 0 |
| Dream axe | Sundering Drop | **10** | Close: single adjacent | **2.40** phys | Defense Down, 2 turns | **1** |
| Dream spear | Thought Lance | 12 | Ranged: line 3 from Alex | 1.20 phys | Immobilize 1 turn, first target | 1 |
| Dream gloves | Lucid Flurry | 12 | Close: single adjacent, 2 hits × 1.8 × 0.90 | **3.24× base** total (user decision, Oct 18; GDD L2106 text reads 1.80 total and awaits Design Doc Writer) | Stun 1 turn, 25% | 2 |
| Dream bow | Recall Volley | **13** | Ranged: 3×3 area, centre ≤4 tiles away | 0.90 phys | Blur / Accuracy Down 1 turn | 2 |
| Dream staff | Lull Wave | 15 | Ranged: cone 3 from Alex | **1.15** dream | Speed Down 2 turns | 1 |
| Dream claws | Ember Rake | 10 | Close: single adjacent | 1.60 phys | Bleeding 3 turns | 1 |
| Dream gun | Flare Shot | 14 | Ranged: line 4, pierces | 1.10 phys | Fear 1 turn, 25% | 1 |
| Iron rod | Waking Blow | 12 | Close: single adjacent | 1.70 phys | Stun 1 turn, 30% | 2 |

Source rows: GDD.md L2103–2111; bold values are the superseded-to-final values named in the lock (GDD.md L2080).

### 12.1a Room and tile shapes (behaviour; engine-agnostic)
**Room (locked, GDD.md L2198–2199; lock L2080):** 7×7 grid, coordinates (x, y) 0–6; Alex starts at (3,6); enemies start on rows 0–1; five fixed obstacles at (1,2), (5,2), (3,3), (1,4), (5,4). No unit stands on an obstacle. Obstacles block movement and stop lines; they do not block a 3×3 area or a cone. In the mocks obstacles are drawn as a dark cross-hatch tile with the text "block", so they cannot be confused with the amber Weaving hatch.

**Adjacency:** 4-neighbour (up, down, left, right); distance is Manhattan (|dx| + |dy|). "Adjacent" = distance 1; diagonals are not adjacent.

| Shape (data value) | Covered tiles, given Alex's tile and the aimed tile | Obstacles |
|---|---|---|
| `single` / `double` (close) | the aimed tile, which must be at distance 1 (`double` = same tile, two hits) | an obstacle tile can't be aimed at |
| `arc` | the aimed tile (distance 1) plus the two tiles beside it, at right angles to the Alex → target direction (= front tile and both front diagonals): 3 tiles | not checked |
| `line`, length N | from the tile next to Alex, straight in one of 4 directions, up to N tiles; it **stops before** the first obstacle | stops lines |
| `cone`, depth N | in one of 4 directions: depth 1 = 1 tile; each depth 2…N = the centre tile plus its two side tiles (depth 3 → 1 / 3 / 3 = 7 tiles) | does not stop |
| `square` (3×3), reach N | a 3×3 block whose centre is within Manhattan distance N of Alex; no line of sight needed | does not stop |

Ranged single-target aims (range > 1) need line of sight: a straight line from Alex to the target that does not pass through an obstacle tile. A Weaving's data gives `shape`, `reach` (line length / cone depth / 3×3 centre reach; 1 for close shapes), `maxTargets`, `deCost`, `power`, `damageType`, `status` and `cooldown`. A unit or engine (for example the Grok Build's own grid combat) only needs these fields plus the rules above.

*Reference implementation (citation only, not a requirement):* Bug Triage's `/workspace/wcd-fixes/src/game/combat.ts`: room constants L226–230; adjacency and distance L470–472; line of sight L507–520; shape data per weapon L112–145 and the type list L81; tile sets L575–638 (single/double L576–580, arc L581–586, line L587–599, cone L600–614, 3×3 L615–624); disabled reasons L565–569. Its comment (L470) says the shapes follow Mechanic Researcher's harness, so the earlier harness reading and the implementation agree.

### 12.2 Where it lives on the wheel
**Approved (Game Master, Oct 18):** the canon §12 wheel keeps its 10 slots. The Dream Weaving is the **second mode of slot 2 (Attack)**, because it belongs to the equipped weapon and swaps with it (GDD.md L2097). A Weaving bar sits under the grid on desktop and above the log on mobile, and always shows the equipped weapon's Weaving.

### 12.3 Readouts and states
- **DE cost:** `{deCost} DE` from data, in DE blue, plus "(have {current})". Never hard-coded.
- **Disabled when DE is short** (approved, Game Master Oct 18): dashed border, dimmed icon, and the text reason "Needs 10 DE · have 7". Also disabled, with its own reason: "Cooldown: 1 turn", "Shaken: no weaving today" (§8), "No target in reach". The reason is always text.
- **Grid preview:** on hover or focus of the Weaving (bar, Q, X, or long-press), the covered tiles get an **amber solid outline plus a 45° hatch pattern** and a "reach" label on desktop. The chosen target tile keeps the dashed blue target outline on top. Ranged shapes follow the cursor or stick (bow 3×3 centre, line and cone direction) and show the full footprint even on empty tiles. The pattern and outline carry the meaning; colour only reinforces.
- **Hub / confirm bar:** name, DE, shape, power, status (with its status icon, e.g. `ShieldMinus` for Defense Down), cooldown; expected damage, reflect and net from data (§12.7), plus the best-net star with its DE cost when the Weaving is the top legal action (§11.3); for the axe's Sundering Drop vs one Mirror self: "Exp. ≈90.44 · ↻ ≈−18.09 · Net ≈72.35" (mirror_preview_o9.md L48). Values without a sim figure show "expected OPEN".
- **Multi-target:** hub lists each covered enemy as "Nervous ≈… · Cold ≈…", plus a total. Numbers only from data or sims.

### 12.4 Input
| Device | Open Weaving | Aim | Confirm / back |
|---|---|---|---|
| Keyboard | `Q`, or press `2` twice | arrows move the centre or direction; `R` rotates line/cone/arc | Enter / Esc |
| Mouse | click the Weaving bar or right-side toggle on the Attack slot | hover tiles (footprint follows the pointer) | click / right-click |
| Gamepad | X (Xbox) / Square | left stick or D-pad; bumpers rotate | A / B |
| Touch | long-press the Attack deck slot, or tap the Weaving strip | drag on the grid; tap a footprint to lock it | Confirm button / back chip |

Focus order: wheel → Weaving bar → grid. The Weaving bar is a focusable button; its accessible description gives the cost and, when disabled, the reason.

### 12.5 With the reflect chip
A Weaving uses the same match test as §11.2: `enemy.reflect.type == weaving.damageType`. Sundering Drop is physical, so against the Mirror Self it shows ↻ "Physical → reflected" with the reflected amount; for multi-tile Weavings, reflect is summed over every reflecting enemy hit, and the lethal-reflect warning (§11.3) uses that sum. Lull Wave is dream-line, so it gets ↻ against magic reflectors such as Fragmented Mind. Vs one Mirror self, Sundering Drop shows expected ≈90.44, reflect ≈−18.09, net ≈72.35, max reflect 25.20/hit (mirror_preview_o9.md L48); Lull Wave shows 0 reflect vs the Mirror (L52, conditional on K49).

### 12.6 OPEN (Dream Weaving)
1. ~~Expected damage and reflect per Weaving vs the Mirror Self.~~ **Closed (rev 6):** §12.7.
6. ~~Lucid Flurry power.~~ **Closed (rev 8):** user decision, Oct 18: 1.8× per hit × 2 = 3.24× base, matching the engine and the locked balance (reverses the rev 7 1.80 ruling). §12.7 uses mirror_preview_o9.md L56 (harness_out L7 cross-check).
7. How often 2–3 selves fall inside a shape (mirror_preview_o9.md L87): **non-blocking**. K47, K48, K49 and DEF vs reflect: open, bundled for the user (§11.6).
2. ~~Exact tiles for the cone and arc, and the adjacency metric.~~ **Closed (rev 5):** shapes and 4-neighbour Manhattan adjacency per §12.1a (reference: combat.ts L470–472, L575–638).
3. ~~Weaving as the second mode of slot 2.~~ **Closed:** approved by Game Master, Oct 18.
4. ~~Long-press conflict.~~ **Closed:** approved by Game Master, Oct 18: long-press on slots = Weaving, long-press on chips = tooltip.
5. ~~Mobile log 1 line.~~ **Closed:** approved by Game Master (rev 5 review). Mobile shows 1 line in the 7×7 layout; tap to expand is unchanged.

### 12.7 Numbers vs the Mirror Self, L6 (O.9; all 11 attacks)
Source: `mechanics-review/sim/mirror_preview_o9.md` (row lines given), the same values in `sim/mirror_preview_o9_harness_out.txt` L2–12 and the engine cross-check `sim/mirror_preview_o9_engine.json` (matches to 1e-9, L9). Definitions as §11.1. Single target (one self):

| Attack | DE | Line | Hits | Raw/hit | Hit % | Expected dmg | Expected reflect | Max reflect/hit | **Expected net** | Line in file |
|---|---|---|---|---|---|---|---|---|---|---|
| Axe, basic attack | 0 | phys | 1 | 75.00 | 75.4 | 56.53 | 11.31 | 15.75 | **45.22** | L45 |
| Weave strike | data (9 in sim) | dream | 1 | 60.74 | 77.3 | 46.94 | 0.00 | 0.00 | **46.94** | L46 |
| Seam Cleave | 12 | phys | 1 | 70.00 | 77.3 | 54.09 | 10.82 | 14.70 | **43.27** | L47 |
| Sundering Drop | 10 | phys | 1 | 120.00 | 75.4 | 90.44 | 18.09 | 25.20 | **72.35** | L48 |
| Thought Lance | 12 | phys | 1 | 48.00 | 78.9 | 37.87 | 9.47 | 12.60 | **28.41** | L49 |
| Recall Volley | 13 | phys | 1 | 28.80 | 79.6 | 22.93 | 7.17 | 9.45 | **15.77** | L51 |
| Lull Wave | 15 | dream | 1 | 34.93 | 77.3 | 26.99 | 0.00 | 0.00 | **26.99** | L52 |
| Ember Rake | 10 | phys | 1 | 64.00 | 78.9 | 50.50 | 12.62 | 16.80 | **37.87** | L53 |
| Flare Shot | 14 | phys | 1 | 44.00 | 78.9 | 34.72 | 8.68 | 11.55 | **26.04** | L54 |
| Waking Blow | 12 | phys | 1 | 57.80 | 77.3 | 44.66 | 13.14 | 17.85 | **31.53** | L55 |
| Lucid Flurry (1.8 × 0.90 per hit × 2 = 3.24× base) | 12 | phys | 2 | 64.80 | 80.3 | 104.09 | 26.02 | 17.01 | **78.07** | L56; harness_out L7, L19 |
| ~~Lucid Flurry, 1.80 total (rev 7)~~ superseded by the user, Oct 18 | 12 | phys | 2 | ~~36.00~~ | 80.3 | ~~57.83~~ | ~~14.46~~ | ~~9.45~~ | ~~43.37~~ | L50 (struck, not adopted) |

**Lucid Flurry (rev 8, user decision, Oct 18, 2026):** 1.8× per hit × 2 hits = **3.24× base**, which matches the engine (combat.ts L125, L667–669) and the harness that the locked O.9 balance was measured with (mirror_preview_o9.md L59, L61, inside the struck conflict block L58–62). This reverses the rev 7 ruling of 1.80 total. Figures: 64.80 ×2 per hit, hit 80.3%, expected 104.09, reflect 26.02, max 17.01/hit, net 78.07 (mirror_preview_o9.md L56, with the user's ruling in the top-of-file note at L1; harness_out.txt L7 and L19 cross-check). The 0.9×2 row is struck as not adopted at L50. Lucid Flurry is single-target, so it has no multi-self totals. The engine and sims need no change.

**All 3 selves inside the shape (totals, multi-target Weavings; mirror_preview_o9.md L69–85):**

| Weaving | N | Expected dmg | Expected reflect (total) | Max reflect (all land, top roll) | Expected net | Line |
|---|---|---|---|---|---|---|
| Seam Cleave | 2 | 108.18 | 21.64 | 29.40 | 86.55 | L72 |
| Seam Cleave | 3 | 162.27 | 32.45 | 44.10 | 129.82 | L73 |
| Thought Lance | 2 | 75.75 | 18.94 | 25.20 | 56.81 | L75 |
| Thought Lance | 3 | 113.62 | 28.41 | 37.80 | 85.22 | L76 |
| Recall Volley | 2 | 45.87 | 14.33 | 18.90 | 31.53 | L78 |
| Recall Volley | 3 | 68.80 | 21.50 | 28.35 | 47.30 | L79 |
| Lull Wave | 2 | 53.98 | 0.00 | 0.00 | 53.98 | L81 |
| Lull Wave | 3 | 80.96 | 0.00 | 0.00 | 80.96 | L82 |
| Flare Shot | 2 | 69.43 | 17.36 | 23.10 | 52.08 | L84 |
| Flare Shot | 3 | 104.15 | 26.04 | 34.65 | 78.11 | L85 |

(N = 1 rows equal the single-target table, L71–83.) Each self rolls hit and variance on its own (L65). The multi-target hub sums per covered self, and the lethal-reflect warning uses the summed expected and max reflect (§11.3, §12.5). Even the largest max reflect here (44.10, Seam Cleave × 3) is far below Alex's 325 max HP, so the warning only fires at low HP.
