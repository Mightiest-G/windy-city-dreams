# Grid combat UI spec (Windy City Dreams) · v0.3

> **Status: v0.3 (2026-11-15). Game Master approved mocks v0.1 with small fixes; those are applied here and in the mocks (§14): phone key numbers, facing badge, landscape minimap inset, foe-stack text, F4 foe name, Confusion status. v0.2: Game Master's v0.1a review fixes are applied (`research/release-gate/grid_combat_ui_v01a_review.md` §7). Approved by Game Master for mocks. Updated the same day with the user's Nov 15 rulings on C1 (base MOV 3) and C6 (build damage formula).**
> **Citation note:** GDD §9.7 (GDD.md:L770–809) is now applied in the GDD. Every `GDD.md:Lnnn` citation was re-checked against the current file on 2026-11-15. Build citations are to the live tree `/workspace/wcd-rc7-city-fix3` (shortened to `src/game/…`).
> **Order of authority:** Canon (`docs/WCD_Canon_Rulings.md`) overrides the GDD, and the GDD overrides the build, except where the GDD records a later user decision that overwrites a canon line (for example GDD.md:L587, which overwrites Canon L233).

Windy City Dreams only. This file replaces the separate battle screen in `combat.md` (ON HOLD). It reuses that file's approved pieces: the expected-damage preview, the reflect warning, the best-net star and the disabled-action style (combat.md §11.3, §12.3).

Rules for this file:
- Every number has a source. A number without one is marked **OPEN** or **TBD (no source)**.
- Numbers shown in wireframes (`999 / 999`, `Lv 99`, `Turn 99`, `MOV 9`) are **width placeholders, not values**. In particular `MOV 9` is not a MOV value; Alex's base MOV is 3 (§1).
- Nothing here decides an OPEN item. Where options are sketched, they are labelled **options for the user**.
- Mocks are in `mocks/` (§14). No Figma files yet.

---

## 1. What the screen must express (sources)

| Rule | Source |
|---|---|
| Combat happens on the dungeon floor grid, not on a separate battle screen, like *The Guided Fate Paradox*. | GDD.md:L774, L576 (user, Oct 18 3:48 PM CT) |
| Each player turn is **one action**. The user's four core actions are **Attack, Weave, Use Item, Move**. | GDD.md:L576, L594 (user, Oct 18 3:48 PM CT) |
| Guard, Soul Gate and End turn were added to the menu later. Game Master treats them as optional slots for this spec; Guard and Soul Gate are Open. | GDD.md:L776, L597–605; Game Master condition 1 (Nov 15) |
| Attack is the build's Strike. Focus and Reject become Weaves. Waking stone, dream food and Dreamstone are used from Item. | GDD.md:L777–779, L598–601 |
| Move covers up to Alex's move stat. Turning is free. | GDD.md:L795, L622 (user, Oct 24 5:45 PM CT) |
| Alex acts first, then every enemy on the floor acts. | GDD.md:L783, L806 (user, Oct 24 5:45 PM CT) |
| Boss fights are **sealed arenas**: no other floor enemies act or enter. | GDD.md:L639 (§9.2 point 17), L783 |
| The floor grid is **34 × 18**. The old 7×7 room is superseded. | GDD.md:L785; `src/game/dungeon.ts:7–8` |
| Each enemy's sight tiles are shown on the floor, and walls block them. | GDD.md:L788, L610 (user, Oct 24 5:45 PM CT) |
| F4 is three **Mirror Selves** fought together (Game Master reading). F5 is Real Alex. Both are sealed arenas. The foe's canon name is **Mirror Self** (plural Mirror Selves); the GDD's "Mirror Alex" (the user's own words, GDD.md:L759, L762, L809) is not used on screen. | floors: GDD.md:L759–760, L762, L809; name: Canon L221, L261 ("mirror selves"), WCD_Story_Bosses.txt:L3 and WCD_Stats_and_Dungeons.md:L367 ("Mirror Self (The Peanut Gallery)"), Bible L200, build `src/game/content.ts:2441` (`name: "Mirror Self"`) |
| The dream currency is **Dreamage**. The Dreamstone restores 10% DE or exits the dungeon; the exit works only while no enemy has spotted Alex. | GDD.md:L574, L799, L642 |
| Waking stone heals 20% of health. Dream food heals 10% HP and 15% DE. | GDD.md:L799, L619 |
| DE regenerates 5% per turn, only on turns Alex stays on the same tile. | GDD.md:L803, L637 (user, Oct 25 9:24 AM CT) |
| Defeat: Alex returns to the crossroads and loses 50% of his inventory. | GDD.md:L641, L729 (user, Oct 25 11:24 AM CT) |
| Reflect: 25% of the hit minus 0.45 × DEF (physical) or Willpower/RES (dream), minimum 0. | GDD.md:L766, L682 |
| Real Alex enrages at his 8th turn. | GDD.md:L764 (user, Nov 1 5:39 AM CT) |
| Focus clears fear, but only when Focus is usable (a foe in Focus reach and DE ≥ 4). | GDD.md:L798, L807 (user, Nov 1 6:45 / 6:59 AM CT); build `src/game/dungeon.ts:1751–1760` |
| A minimap of explored tiles. | GDD.md:L791 (user, Nov 1); Game Master condition 3; build `src/game/minimap.ts:1–8` |
| Focus costs 4 DE (locked) and is greyed out unless a foe is within Focus reach, as defined in data, and DE ≥ 4. The reason shows as text. | GDD.md:L798 (Nov 1 usability lock); Game Master condition 4 and C2 ruling (Nov 15); build `src/game/dungeon.ts:1718`, `:1883` |
| The named Dream Weavings' DE costs and Lucid Flurry's 1.8× per hit × 2 are locked by O.9(a). | GDD.md:L798 |
| Hit chance = HIT / (HIT + target SPD), clamped 5–95%. The preview uses this clamp. | Canon L247; Game Master ruling C5 (Nov 15) |
| Alex's base MOV is **3** (the build value; canon's 4 is not used). Dexterity +1 and gear (boots +1) add to it. **Decided by user Nov 15 (via Game Master), 12:38 PM CT.** | user ruling Nov 15; build `src/game/logic.ts:512`; GDD.md:L796 |
| Hit damage uses the **build formula**: `max(1, round(ATK − 0.45 × DEF))` plus a random 0–2; Guard then ×0.4, floored, minimum 1. **Decided by user Nov 15 (via Game Master), 12:38 PM CT.** | user ruling Nov 15; build `hurt`, `src/game/dungeon.ts:625–628` |

## 2. Turn flow

```mermaid
flowchart TD
    A([Player phase starts]) --> B[Start-of-turn ticks:<br/>DE regen, poison, bleed, stun, fear<br/>build: dungeon.ts:804-884]
    B --> C{Is Alex locked?}
    C -- Stunned --> P[Banner: Stunned. Turn passes.]
    P --> H
    C -- Feared --> F[Menu opens in Feared state<br/>Focus clears fear if usable<br/>Move under fear: OPEN-8]
    C -- No --> M[Action menu<br/>Attack · Weave · Item · Move<br/>optional: Guard · Soul Gate · End turn]
    F --> M
    M -- Turn left or right: free, no action spent --> M
    M --> K{Choose action}
    K -- Attack or a Weave --> T[Target mode<br/>reach tiles + tile cursor<br/>display: OPEN-2]
    K -- Item --> I[Item list<br/>pick an item]
    K -- Move --> V[Move mode<br/>move range + destination cursor<br/>range = MOV, base 3]
    K -- Guard / Soul Gate / End turn<br/>optional --> Q
    T --> Q[Confirm bar<br/>preview, warnings, disabled reasons]
    I --> Q
    V --> Q
    Q -- Back --> M
    Q -- Confirm --> R[Alex's action resolves]
    R --> W{Result}
    W -- Alex at 0 HP --> D([Defeat: crossroads,<br/>lose 50% of inventory])
    W -- Dreamstone exit --> X([Leave the dungeon])
    W -- Floor or arena cleared --> Y([Clear banner, stairs open])
    W -- Otherwise --> H[Enemy phase<br/>every living foe on the floor acts<br/>sealed arena: only the arena's foes]
    H --> S[Phase summary<br/>what each foe did]
    S --> A
```

Notes on the flow:
- **One action per turn.** Move is the action. After a Move resolves, the turn goes to the enemy phase (GDD.md:L795). The build is different: it gives a free step budget *plus* one action (`src/game/dungeon.ts:818`, `1680–1711`). See §11.
- **Turning is free** and can happen any time in the player phase, before or between choosing actions. It never ends the turn (GDD.md:L795; build `src/game/dungeon.ts:1688–1690`).
- **Choosing a target turns Alex to face it**, because turning is free. This keeps the cursor model working whether or not facing matters for attacks (that question is open, GDD.md:L611 point 3).
- **Back always returns one step**: confirm bar → target/move/item mode → menu. Nothing is spent until Confirm.
- **Fear.** In the build, fear takes the action and any action press passes the turn, except Focus, which clears the fear when it's usable (GDD.md:L798, L807; `src/game/dungeon.ts:1748–1766`). Under the GDD's Move-as-action rule, whether fear still allows Move is **OPEN-8**. The flow leaves a slot for either answer.
- **Stun** passes the turn (`src/game/dungeon.ts:856–870`).
- **Enemy order** inside the enemy phase is list order in the build (`enemyPhase`, `src/game/dungeon.ts:1126`). That order is a GDD author proposal, pending the user (GDD.md:L783). The UI shows whatever order the engine uses and doesn't promise one.

## 3. Screen regions

### 3.1 Region list

The ux-ui-family skill (§8) allows at most 4 persistent widgets. Here they are: **Alex plate, turn/phase banner, minimap, action menu**. The foe stack, log, confirm bar and tile labels are contextual.

| Region | Content | Persistent? |
|---|---|---|
| **Alex plate** | Name, level, HP bar + `999 / 999`, DE bar + `999 / 999`, MOV value (base 3), status pips, DE regen hint | yes |
| **Turn and phase banner** | `Turn 99 · Your turn` or `Enemy phase · 2 of 3`, realm · floor, `Sealed arena` tag when it applies, spotted indicator (OPEN-1) | yes |
| **Minimap** | Explored tiles around Alex, facing arrow, stairs mark; expands to a full-floor sheet | yes (collapsible) |
| **Action menu** | Core group: Attack, Weave, Item, Move. Separate group under a divider: Guard, Soul Gate, End turn (optional slots) | yes in the player phase; collapses to a 1-line phase strip in the enemy phase |
| **Foe stack** | Up to 3 foe cards: the focused foe as a full card, the others as one-line rows | contextual: shown while a foe is seen, targeted or acting |
| **Confirm bar** | Focused action's name, target, expected-damage preview, warnings, disabled reason | contextual: menu focus, target mode, move mode |
| **Log** | Lines from the last press, newest last | contextual: 1 line at rest, expands on demand |
| **Tile overlays** | Move range, attack/Weave reach, enemy sight, danger, cursor, facing marker | world-space (§5) |

### 3.2 Desktop 16:9 (1920 × 1080 reference)

12-column grid, 24 px gutter, 64 px outer margin (ux-ui-family §3). Safe area: everything critical inside the centre 90% when on a TV.

```
+------------------------------------------------------------------------------------------------+
|  ALEX PLATE (cols 1-3)          TURN / PHASE BANNER (cols 5-8)            MINIMAP (cols 10-12)   |
|  +-------------------------+    +------------------------------+        +---------------------+ |
|  | Alex · Lv 99            |    |  Turn 99 · YOUR TURN  ▶       |        | ▓▓░░░▓▓▓░░░▓▓▓░░░▓▓ | |
|  | HP ██████████░░ 999/999 |    |  Dream Factory · Floor 4     |        | ▓░░░░░▲░░░░▓▓▓░░░▓▓ | |
|  | DE ██████░░░░░░ 999/999 |    |  [▣ Sealed arena]            |        | ▓▓░░░▓▓▓░░░▓▓▓░░⌂▓▓ | |
|  | MOV 9 (width)           |    |  [◉ Spotted · rule OPEN-1]   |        |  Map ⤢ (M)          | |
|  | [Fear 1][DEF− 2]|[Regen]|    +------------------------------+        +---------------------+ |
|  | ↺ Moved: no DE regen    |                                            FOE STACK (cols 10-12)   |
|  +-------------------------+                                            +---------------------+ |
|                                                                         | ▶ A · Mirror Self   | |
|                                                                         |   Boss · HP 999/999 | |
|                                                                         |   ███████████░░░░░  | |
|                      FLOOR GRID (3D, follow camera)                     |   [↻ Reflects 25%·  | |
|                                                                         |    physical]        | |
|               . . . ▒ ▒ ▒ . . . .                                       |   [Confusion 1]     | |
|               . . ▒[B]▒ ▒ . . . .         [B] = foe token, letter       +---------------------+ |
|               . ░ ░ ▒ ▒ ░ ░ . . .          ▒  = enemy sight (dotted)    | B · Mirror Self     | |
|               . ░ ░ ░ ▲ ░ ░ ░ . .          ░  = move range (dot)        |   HP 999/999 · 1 st.| |
|               . . ░ ░ ░ ░ ░ . . .          ▲  = Alex + facing chevron   | C · Mirror Self     | |
|               . . . ░ ░ ░ . [C] .                                       |   HP 999/999 · 0 st.| |
|               . . . . ░ . . . . .                                       +---------------------+ |
|                                                                                                  |
|  LOG (cols 1-4, 1 line at rest)                                CONFIRM BAR (cols 8-12)           |
|  +--------------------------------+                            +-------------------------------+ |
|  | ▸ Strike for 99. 999 left.     |                            | Attack → A · Mirror Self      | |
|  |   (Tab/L-click to expand: 6)   |                            | Exp. ≈99.9 · ↻ ≈−9.9          | |
|  +--------------------------------+                            | Net ≈99.9 ★ Best net          | |
|                                                                | hit 99% · avg, not guaranteed | |
|                                                                | ⚠ Reflect could KO Alex       | |
|                                                                +-------------------------------+ |
|                                                                ACTION MENU (cols 10-12)          |
|                                                                +-------------------------------+ |
|                                                                | 1 ⚔ Attack             ★ 99.9 | |
|                                                                | 2 ✦ Weave                   ▸ | |
|                                                                | 3 ◧ Item                    ▸ | |
|                                                                | 4 ➜ Move          up to 9     | |
|                                                                |──────────── MORE ─────────────| |
|                                                                | 5 ⛨ Guard       (OPEN-5)      | |
|                                                                | 6 ◎ Soul Gate   (OPEN-6)      | |
|                                                                | 7 ⏭ End turn                  | |
|                                                                +-------------------------------+ |
|  INPUT HINTS (bottom edge, live glyphs):  Ⓐ Confirm   Ⓑ Back   LB/RB Turn   Ⓨ Inspect   ☰ Pause |
+------------------------------------------------------------------------------------------------+
```

- **Placeholders.** `MOV 9`, `Lv 99`, `Turn 99` and `999 / 999` only show the widest expected text. They are not values (base MOV is 3).
- **Optional group.** Guard, Soul Gate and End turn sit below a `MORE` divider. The core four never move when that group shrinks or is removed. If all three are cut, the divider and group disappear and nothing else changes size or position. Key numbers stay fixed (1–4 core, 5–7 optional), so a cut never renumbers the core. **Key numbers are hints for keyboard and controller only** (Game Master, Nov 15): touch layouts may drop them where space is tight.
- **3 foes at once (F4).** Three Mirror Selves share one name, so every foe gets a **letter** (A, B, C) on its floor token, its card and its log lines. Letters follow the engine's list order and never re-letter when a foe falls; a fallen foe's row shows `Broken` and greys out. Colour is never the only way to tell them apart.
- **Foe stack** shows **1 full card** (the focused foe) plus **1 compact row per other foe** (2 on F4), as in the wireframe. It fits inside 1080 above the action menu with room for up to 5 compact rows, so it also works on mob floors (Canon L101 trio; combat.md §2 had up to 6 rows). Focusing another foe swaps which one gets the full card; nothing else moves.
- **Numerals** use `--text-num` with tabular figures. Bars reserve width for `9,999 / 9,999` (style-tokens §3, combat.md §3), so three-digit stat values never reflow.

### 3.3 Mobile portrait (390 × 844 pt reference)

```
+--------------------------------------+
| [≡] Turn 99 · YOUR TURN ▶  [Map ⤢]   |  ← banner + Menu (44pt) + minimap button
| HP ███████░░ 999/999  DE ████ 999/999|  ← Alex plate, compact
| MOV 9 · [Fear 1][DEF−2] · ↺ no regen |
| [▣ Sealed] [◉ Spotted · OPEN-1]       |
+--------------------------------------+
| [A ▶ Mirror Self 999/999 ↻] [B 999] [C 999] |  ← foe chips; tap to expand to a card
+--------------------------------------+
|                                      |
|            FLOOR GRID (3D)           |
|        (two-finger drag = pan,       |
|          pinch = zoom)               |
|                                      |
|                                      |
+--------------------------------------+
| ▸ Strike for 99. 999 left.    [Log]  |  ← 1 log line, tap to expand
+--------------------------------------+
| Attack → A · Net ≈99.9 ★  hit 99%    |  ← confirm bar (shown in target/move/item mode)
| ⚠ Reflect could KO Alex              |
|  [ Back ]                [ Confirm ] |  ← 48pt buttons
+--------------------------------------+
|  ⟲ Turn   [5 Guard] [6 Soul] [7 End]   ⟳ Turn |  ← optional row (smaller, 44pt) + free turn
| [1 ⚔ Attack] [2 ✦ Weave]             |
| [3 ◧ Item  ] [4 ➜ Move ]             |  ← core 2×2 deck, 64pt tall, thumb zone
+--------------------------------------+
```

- `MOV 9` and the other numbers are width placeholders, as on desktop.
- The minimap is a **button that opens the full-floor sheet**. This keeps the build's phone rule: under 640 px wide there's no inline card, because the top corner sits under the dream panel (`src/game/minimap-view.tsx:155–161`).
- **Phone labels (Game Master, Nov 15):** the optional row drops the 5/6/7 key numbers (they are keyboard/controller hints only, §3.2). Portrait shows `Guard`, `Soul Gate`, `End turn`; landscape shortens End turn to `End`. The core deck keeps 1–4 as hints for a paired keyboard or controller.
- If the optional row is cut, the core 2×2 deck stays where it is and the turn buttons move into the gap left by the optional row.
- Touch targets are at least 44 pt with 8 pt gaps (ux-ui-family §4; style-tokens §4). Edge-anchored parts use `env(safe-area-inset-*)`.

### 3.4 Mobile landscape (844 × 390 pt reference)

```
+--------------------------------------------------------------------------------+
| HP ███░ 999/999   Turn 99 · YOUR TURN ▶   [▣ Sealed] [◉ OPEN-1]           [≡]  |
| DE ██░░ 999/999   MOV 9 · [Fear 1][DEF−2] · ↺ no regen                          |
+----------------------+-------------------------------------+-------------------+
| A ▶ Mirror Self      | [▓░▲░] ← minimap inset (tap = sheet)| 1 ⚔ Attack        |
|   999/999 ↻ phys     |                                     | 2 ✦ Weave       ▸ |
| B Mirror Self 999    |          FLOOR GRID (3D)            | 3 ◧ Item        ▸ |
| C Mirror Self 999    |                                     | 4 ➜ Move          |
|----------------------|                                     |--- MORE ----------|
| ▸ Strike for 99.     |                                     | 5 Guard 6 Soul 7 End |
+----------------------+-------------------------------------+-------------------+
| ⟲  Attack → A · Net ≈99.9 ★ · hit 99% · ⚠ Reflect could KO   [Back] [Confirm] ⟳ |
+--------------------------------------------------------------------------------+
```

- Left column: foe stack and 1 log line. Right column: action menu. The confirm bar spans the bottom.
- **Minimap inset (always shown).** A small explored-tiles inset sits in the floor's top-left corner, 5 pt per tile (F4 arena: 120 × 80 pt plus a 4 pt frame), with Alex's arrow. It has no text, so it can't break the 16 pt minimum, and it sits over the floor, not over the menu, foe stack or confirm bar. The whole inset is the tap target for the full-floor sheet (≥ 44 pt), so landscape needs no separate Map button. Larger floors scroll the inset window around Alex (same window rule as desktop, §8). Portrait keeps the Map button.
- Height is the tight axis (390 pt). The optional group sits on one row of three 44 pt buttons, so cutting it frees one row and moves nothing else.

## 4. Action menu details

### 4.1 Core actions

| # | Action | Icon (lucide-react) | Sub-label | What happens | Disabled reasons (always text) |
|---|---|---|---|---|---|
| 1 | **Attack** | `Sword` | expected net of the best legal target, with `★` if it's the best-net action | target mode, reach tiles (OPEN-2) | `No foe in reach` · `Disarmed: weapon bonus off` (state only, Attack still works; `src/game/dungeon.ts:631`) |
| 2 | **Weave** | `Sparkles` | `▸` opens the submenu | Weave list (§4.2) | Never disabled as a whole; each Weave row shows its own reason, so the player can open the list and read why |
| 3 | **Item** | `Backpack` | `▸` opens the item list | item list (§4.3) | `Pack sealed (maze)` (build line `The maze has the pack shut.`, `src/game/dungeon.ts:1777`) · `Pack empty` |
| 4 | **Move** | `Footprints` | `up to {MOV}` (base 3 + Dexterity + gear, from data) | move mode: move range + destination cursor; confirming ends the turn | `Immobilized` (`src/game/dungeon.ts:819–825`) · `The maze wall holds` (build log line "The maze wall holds. Break the walker to move.", `:826–833`) · fear: **OPEN-8** |

### 4.2 Weave submenu

Rows come from data, so new Weaves need no layout change. Each row shows: name, DE cost, reach, sub-label (expected net), and a reason when disabled.

| Row | DE cost shown | Reach shown | Enable rule |
|---|---|---|---|
| **Focus** | **4 DE, locked** (GDD.md:L798, Nov 1 usability lock; build `src/game/dungeon.ts:1718`, `:1881`). The reason text still reads `{cost}` from data. | **Focus reach, as defined in data**. Today's data: 2 tiles straight ahead (`foeInFront(run, map, 2)`, `src/game/dungeon.ts:1883`; GDD.md:L636 default) | **Greyed out unless a foe is within Focus reach and DE ≥ 4** (Game Master condition 4, C2 ruling). Reasons: `No foe in Focus reach` and `Needs 4 DE · have 3` (both can show, one per line). |
| **Weave** (the build's weave strike) | from data; build `weaveCost` 6, or 3 with Intelligence (`src/game/logic.ts:514`); build value, not GDD-locked: **OPEN-4** | from data; build 1 tile (`src/game/dungeon.ts:1883`) | `Needs {cost} DE · have {de}` · `No foe in reach` |
| **Reject** | from data; build 2 (`src/game/dungeon.ts:1826`); build value, not GDD-locked: **OPEN-4** | from data; build 1 tile (`:1827`) | `Needs 2 DE · have 1` · `Nothing in front to reject` |
| Weapon Weavings (O.9(a)) | locked by O.9(a) (GDD.md:L798); read from the O.9(a) table data (combat.md §12) | the locked shapes (GDD.md:L636 proposal) | same style; reasons from data |

- **Feared state:** while feared, the Focus row gets a `Clears fear` tag when Focus is usable. Focus clears fear only when usable (GDD.md:L798, L807; `src/game/dungeon.ts:1751–1760`). If Focus can't be done, the reason line ends with `Fear stays.` (`src/game/dungeon.ts:1719`, `:1743`).
- **Disabled style** (approved, combat.md §12.3): dashed border, dimmed icon, and the reason as text. The row stays focusable so the reason can be read (screen reader: the reason is the accessible description).

### 4.3 Item submenu

| Row | Effect text | Disabled reasons |
|---|---|---|
| Waking stone · `×n` | `Heals 20% of health` (user, GDD.md:L619; "of max HP" is a proposal) | `None left` · `HP is full` (build refuses at full HP, `src/game/dungeon.ts:1817`) |
| Dream food · `×n` | `Heals 10% HP and 15% DE` (GDD.md:L799) | `None left` |
| Dreamstone · restore DE · `×n` | `Restores 10% DE` (GDD.md:L799) | `None left` · `DE is full` (`src/game/dungeon.ts:1714`, `:1797`). **Never blocked by being spotted** (Game Master ruling C4). The build's refusal while engaged is a build bug (G8). |
| Dreamstone · exit dungeon · `×n` | `Leave the dungeon` | **`Can't exit: an enemy has you spotted`** while spotted (GDD.md:L642; build line `src/game/dungeon.ts:1713`). What "spotted" means is **OPEN-1**. In a sealed arena: see OPEN-C. |

- **Only the exit is blocked while spotted** (GDD.md:L799, L642). The UI never shows a "can't restore while spotted" reason.
- The two Dreamstone rows share one count. The exit row stays visible when unavailable, with the dashed disabled style and its reason, so the player learns the rule.
- Using an item is the turn's action (GDD.md:L799).
- The Lily chocolate (scene 66) is a waking-scene choice, not a dungeon item (README CHANGELOG 2026-11-01). It doesn't appear here.

### 4.4 Optional slots (may be cut; the core layout doesn't depend on them)

| # | Slot | Status | What the slot shows |
|---|---|---|---|
| 5 | **Guard** (`Shield`) | On the menu by user decision (GDD.md:L597); **effect OPEN-5** (GDD.md:L800) | Sub-label `effect OPEN` until decided. Build reference only: next hit ×0.4, Dream Heat +2 (`src/game/dungeon.ts:625–628`, `:1769–1774`). |
| 6 | **Soul Gate** (`DoorOpen`) | On the menu (GDD.md:L801); **ready-checks OPEN-6** | Disabled reason slot reads from data. Build reference only: `Soul Gate · 2/3` on the button (`src/game/overlay.tsx:1289`; `· 2/3 down` in `src/game/logic.ts:881`), `health too high`, `dream heat low`, `spent` (`src/game/overlay.tsx:1286–1294`). |
| 7 | **End turn** (`SkipForward`) | User added it (GDD.md:L594, L802); optional per Game Master condition 1 | No cost; skips to the enemy phase. |

- **Dream Heat** is a build stat used only by Guard and Soul Gate (GDD.md:L800–801). The Alex plate gets a DH row **only if** one of those slots stays and still uses it. Until then the row is reserved but hidden.

### 4.5 Confirm bar and preview (reused from combat.md §11, approved)

- **Main number = expected net:** `P(hit) × (average damage − reflect if it applies)`. The hit chance is inside the main number (combat.md §11.1, §11.3).
- Line format: `Exp. ≈99.9 · ↻ ≈−9.9 · Net ≈99.9`, then `hit 99% · avg, not guaranteed`.
- **Hit chance uses the Canon L247 clamp: HIT / (HIT + target SPD), clamped 5–95%** (Game Master ruling C5). The shown % never goes below 5 or above 95. The build doesn't clamp yet (G9, build bug).
- **Reflect** reads from data with the GDD formula: 25% of the hit minus 0.45 × DEF (physical) or Willpower/RES (dream), minimum 0 (GDD.md:L766). The reflect chip on a foe card reads `Reflects 25% · physical` from data (combat.md §11.2 template).
- **Lethal-reflect warning:** `TriangleAlert` + **`Reflect could KO Alex`** when expected reflect or max reflect ≥ Alex's current HP (combat.md §11.3). It never blocks the action. The second line about who wins first stays a placeholder: **win before death (K48) is still open** (GDD.md:L682).
- **Best-net star:** `Star` + `Best net` text + green rim on the legal action with the highest expected net, Weaves included; disabled actions never get it (combat.md §11.3). When it lands on a Weave, its DE cost shows next to the star.
- **Multi-target Weaves** (3 Mirror Selves): the bar lists each covered foe by letter (`A ≈… · B ≈…`) and a total; the reflect warning uses the summed reflect (combat.md §12.3, §12.5).
- **Move confirm:** `Move to (x, z) · 3 tiles` plus `Ends your turn`. If moving would put Alex on a sight or danger tile, the bar adds `Eye` + `In sight of B` or `TriangleAlert` + `A can reach this tile`. Whether that tile means "spotted" stays **OPEN-1**.
- **DE regen hint** (Alex plate). The rule is the Oct 25 one: 5% per turn, only on turns Alex stays on the same tile (GDD.md:L803; Game Master ruling C7). After a Move the hint reads `↺ Moved: no DE regen`, which is sourced. For turning in place, Guard, Weave and Item the hint reads `↺ DE regen: rule OPEN-7`. **OPEN-7 stays fully open; only the user can close it.** The GDD's current wording is: "whether a turn spent turning in place, or using Guard, Weave or Item without moving, counts as 'staying'" (GDD.md:L803). When stayed regen clearly applies, the hint reads `↺ +5% DE next turn`. Build detail, not a lock: the build gives at least 1 DE when Alex stayed and 0 if he moved (`src/game/dream.ts:186–189`).
- **The build preview doesn't exist yet.** The preview must use the same hit and damage code as the action itself. The build has no preview function today (§11).
- **Damage formula (Decided by user Nov 15 (via Game Master)):** the build's `max(1, round(ATK − 0.45 × DEF))` plus a random 0–2 (`hurt`, `src/game/dungeon.ts:625–628`), not Canon L110–112. The preview calls the same code as the hit, so its average uses +1 for the 0–2 roll. The preview shows numbers only where the attacker's ATK and target's DEF come from data; mocks without sourced stats tag them `placeholder`.

## 5. Tile overlays

### 5.1 Layers

Every layer has its own **pattern and edge shape**, so the floor reads in grayscale and for every colour-vision type. Colour only reinforces. Colours are existing tokens (style-tokens §1).

| Layer | Meaning | Edge | Fill pattern | Icon / label | Colour token | Source of the rule |
|---|---|---|---|---|---|---|
| **Move range** | tiles Alex can reach with one Move | solid 3 px | centre **dot** per tile | `Footprints` on the cursor tile + `3 tiles` label | `--color-de` #72b8f0 | GDD.md:L795 (range = MOV, base 3) |
| **Attack / Weave reach** | tiles the focused attack or Weave covers | solid 3 px | **45° hatch** | `Crosshair` on legal targets; `reach` label | `--color-amber` #e2a04a | approved Weaving preview style, combat.md §12.3; when it shows: **OPEN-2** |
| **Enemy sight** | tiles a foe can see; walls block | **dotted** 3 px (round dots) | sparse **dot grid**, low fill | `Eye` on the foe's edge tiles; foe letter on hover | `--color-paper` #f3eadc | GDD.md:L788 (shown on the floor, walls block); values **OPEN-1** |
| **Danger** | tiles a foe could attack in the next enemy phase | **double** line | **cross-hatch (X)** | `TriangleAlert` on the zone edge; foe letters | `--color-brick-hi` #e8765f | design proposal; depends on OPEN-1 (enemies attack once Alex is spotted, GDD.md:L576) |
| **Target cursor** | the tile the cursor is on | 4 **corner brackets**, 4 px | none | coordinates in the confirm bar | `--color-paper` + ink keyline | design |
| **Facing marker** | the tile Alex faces | **open tile:** stroke-only **chevron** on the faced tile. **Foe (or other token) on the faced tile:** an **edge badge** on that tile's edge nearest Alex: round ink disc, 2 px paper ring, **filled arrowhead** (Game Master, Nov 15). Shape tells the two apart, not colour alone | none | — | open: `--color-amber` + ink keyline. Badge: arrowhead `--color-brick-hi` on ink (6.08:1); paper ring 7.87 / 1.57 / 10.80 / 12.43 on Factory / Palace / Labyrinth / Nightmare, with the 2 px ink outer edge carrying it on Palace (9.47:1) | build marks it with colour only (`src/game/dungeon-view.tsx:79–91`); chevron and badge add shape. Legend: `mocks/grid-overlays-legend.png` |

- **Stacking (top to bottom):** cursor → facing chevron → attack/Weave reach → move range → danger → sight. Edges inset so all stacked edges stay visible: cursor outside, reach edge at 0 px, move edge inset 3 px, danger double line inset 6 px, sight dots inset 9 px. Patterns combine (a tile can show dots + cross-hatch).
- **Sight is always drawn** (user decision). The layer button (§6) only switches between `All foes` and `Focused foe` (others dimmed to 50% but still drawn). It never hides sight.
- **Mode rules.** In Move mode, move range is bright and reach is hidden. In target mode, reach is bright and move range is hidden. Sight and danger stay in both.
- **Labels on tiles** sit on an ink chip (paper on ink, 14.91:1), never straight on the floor texture.

### 5.2 Contrast on every floor

Floor colours come from the build (`src/game/dungeon-view.tsx:7–12`). Ratios were computed for this doc with `workflows/color/scripts/check_contrast.py`. The bar for overlay edges is 3:1 (UI parts).

| Edge colour | Factory #5c4034 | Palace #cbbba4 | Labyrinth #24343c | Nightmare #3a2028 |
|---|---|---|---|---|
| de #72b8f0 | 4.39 | **1.14** | 6.03 | 6.94 |
| amber #e2a04a | 4.18 | **1.19** | 5.74 | 6.61 |
| paper #f3eadc | 7.87 | **1.57** | 10.80 | 12.43 |
| brick-hi #e8765f | 3.21 | **1.56** | 4.41 | 5.07 |
| ink keyline #141820 | 1.89 | **9.47** | 1.38 | 1.20 |

**Rule:** every overlay edge is drawn as a **two-tone stroke**: the colour stroke plus a 2 px ink (#141820) keyline outside it. On the three dark floors the colour stroke passes 3:1. On the light Palace floor the colour strokes fail, and the ink keyline carries the edge at 9.47:1. Every edge passes on every floor this way. Brick-hi on Factory (3.21) is the tightest pass.

### 5.3 Colour-vision check

Checked with `workflows/color/scripts/simulate_cvd.py`:
- `--color-de` vs `--color-dream` (#b4a6f5): **indistinguishable under deuteranopia** (distance 0.039) and difficult under protanopia (0.09). So `--color-dream` is **not** used for any overlay, and sight uses paper instead.
- de vs amber, de vs brick-hi, amber vs brick-hi, and de/amber/dream vs paper: distinguishable under protanopia, deuteranopia and tritanopia. Amber vs brick-hi is the closest pair (0.172 deutan), so those two layers also differ by pattern (hatch vs cross-hatch) and edge (solid vs double).
- No chromostereopsis flags for these pairs.
- The Settings "high-distinction palette" (hud-panels.md §8.3) may swap colours later through token variants. Patterns and edges never change.

## 6. Input

Controller first. Glyphs show the live device and binding (ux-ui-family §7; game-input-and-camera rebind table). Every action except Pause is rebindable. The build has **no gamepad support today** (no Gamepad API calls in `src/`), and it has no keyboard shortcuts for combat actions (only the turn/step keys, `src/game/input.ts:92–98`). See §11.

### 6.1 Mapping

| Command | Gamepad (Xbox · PS) | Keyboard | Mouse | Touch |
|---|---|---|---|---|
| Move menu focus | D-pad / left stick ↑↓ | W/S or ↑/↓ | hover | — (tap directly) |
| Pick core action | — (focus + A) | 1 Attack · 2 Weave · 3 Item · 4 Move | click | tap deck button |
| Pick optional action | — (focus + A) | 5 Guard · 6 Soul Gate · 7 End turn | click | tap optional row |
| Move tile cursor (move / target mode) | D-pad / left stick, one tile per press, repeat on hold | W A S D or arrows | hover a tile | tap a tile (1st tap = focus + preview) |
| Next / previous target | RB / LB | Tab / Shift+Tab | — | tap a foe chip |
| Confirm | A · Cross | Enter or Space | left-click (on a focused tile or the Confirm button) | 2nd tap on the same tile, or Confirm button |
| Back / cancel | B · Circle | Backspace | right-click | Back button |
| Turn left / right (free) | LB / RB | Q / R | — (buttons in the menu) | ⟲ / ⟳ buttons |
| Inspect foe (full card) | Y · Triangle | I | click the foe token | long-press the foe token or chip |
| Overlay layer: all foes / focused foe | X · Square | V | — | `Layers` chip |
| Camera pan | right stick | — | middle-drag | two-finger drag |
| Camera zoom | LT / RT (player phase) | − / = | wheel | pinch |
| Camera recenter on Alex | R3 | C | double-click Alex | double-tap Alex |
| Enemy phase: fast forward (hold) | RT (hold) | Shift (hold) | — | `Fast` toggle chip |
| Enemy phase: skip to summary | A · Cross | Enter or Space | click `Skip` | tap `Skip` |
| Minimap full sheet | View · Touchpad | M | click `Map ⤢` | tap `Map ⤢` |
| L screen (stairs) | — (from Pause) | L | dock button | dock button |
| Expand log | Y while the log has focus | G | click the log | tap the log |
| Pause | Menu · Options | Esc (when nothing is open) | — | `≡` button |

- **Esc layering:** Esc first closes the topmost layer (sheet, then submenu, then target mode). With nothing open, it pauses. This matches the build's minimap sheet (`src/game/minimap-view.tsx:198–209`). Backspace is the plain Back key and never pauses.
- **Turning in target mode.** LB/RB (Q/R) cycle targets; choosing a target turns Alex to face it, so free turning still happens. Outside target mode, LB/RB turn Alex.
- **Camera rotation is not offered** in this spec. The build locks the orbit in the grid because an orbited camera made Alex look like he faced another tile (`src/game/world.tsx:705–708`). Pan, zoom and recenter keep facing readable. Rotation could come back later as a setting.
- **Deadzone** 0.15 for the left stick, 0.2 for look (game-input-and-camera action map). **Hold-to-toggle** option for every hold (RT/Shift fast forward) per ux-ui-family §6.
- **Stale presses.** The build drops queued presses older than 3,000 ms (`PRESS_TTL_MS`, `src/game/input.ts:72`). Presses made during the enemy phase must not carry into the player phase. The queue is cleared when the player phase starts.

### 6.2 Double-binding check (per context)

One key has one meaning per context. A key may mean different things in different contexts only if the contexts can't be open at the same time.

| Key / button | Menu | Move / target mode | Enemy phase | Sheet / submenu open |
|---|---|---|---|---|
| A / Enter / Space | confirm focused action | confirm tile | skip to summary | confirm row |
| B / Backspace | — (nothing to back out of) | back to menu | — | close / back |
| LB / RB | turn left / right | previous / next target | — | previous / next tab |
| Q / R | turn left / right | turn left / right (target cycling is Tab) | — | — |
| Tab / Shift+Tab | — | next / previous target | — | focus order (trapped in sheet) |
| W A S D / arrows | menu focus (W/S, ↑/↓) | tile cursor | — | list focus |
| X / V | layer toggle | layer toggle | layer toggle | — |
| Y / I | inspect cursor foe | inspect cursor foe | — | — |
| RT / Shift | zoom in (RT) / — | zoom in (RT) / — | fast forward (hold) | — |
| LT | zoom out | zoom out | — | — |
| G | expand log | expand log | expand log | — |
| M | minimap sheet | minimap sheet | minimap sheet | close (same key) |
| C / R3 | recenter | recenter | recenter | — |
| Esc / Menu | pause | close mode, then pause | pause after the current foe's step | close sheet |

Fixes made during this check (so the table above has none left):
1. **Keyboard Q/R in target mode:** Q/R keep turning Alex. Target cycling is Tab only on keyboard. On gamepad, LB/RB cycle targets in target mode and turn Alex in the menu; those two contexts can't be open together.
2. **Log expand** got its own key (G). Tab is target cycling and stays out of the log.
3. **RT** is zoom in the player phase and fast forward in the enemy phase. The two phases never overlap.
4. **M and L.** The build binds both M and L to the same map mode (`src/game/overlay.tsx:1526`). Here M opens the minimap sheet and L keeps the L screen (stairs info, `stairsHint`, `src/game/dungeon.ts:1981–2016`). This is a build gap (§11).
5. **E** (interact, `src/game/input.ts:137`) and **Shift** (run, free roam only, `src/game/input.ts:177–184`) are not used by grid combat. **J** (journal) and **P** (phone) keep their build meaning (`src/game/overlay.tsx:1527–1528`). Digits 1–7 are used today only by the dialogue wheel, in dialogue mode (`src/game/overlay.tsx:418–431`), so they're free in the dungeon.

## 7. Foe info and status pips

- **Full card** (focused foe): letter + name, role (Boss/Mob), HP bar + `999 / 999`, a thin DE pool bar (canon: "a casting pool, not a second health bar", Canon L238), status pips, reflect chip, and a sight state line (`Sees you` / `Doesn't see you`, rule **OPEN-1**).
- **Compact row**: `B · Mirror Self · HP 999/999 · 2 statuses`. Each foe other than the focused one gets one compact row (§3.2).
- **Real Alex (F5)** gets an enrage line from data: `Enrages on his turn 8 · 3 to go`, then `Enraged` with an icon (GDD.md:L764). Turn count is his own turns, as the ruling says.
- **Status names** use the §9.4 names, e.g. **Confusion** (GDD.md:L665; approved duration 1 turn, no stack, then 1 turn immunity, GDD.md:L694; build `src/game/status.ts:35`, log line `{name} overwhelms you. Confused.` at `src/game/dungeon.ts:1513`). The pip reads `Confusion 1`; the log keeps the build's wording.
- **Status pips** (Alex plate and foe cards): circular badge + **text name** + turns left (combat.md §6 style). Debuffs on the left of a divider, buffs on the right, so they read by position too. Durations come from data in grid turns (GDD.md:L807; §9.4 table L655–728 still has many Open fields, so the pip shows `—` while a duration is open; Game Master ruling C11). This doesn't decide any duration (OPEN-J).
- **When pips tick** (for the "turns left" number): Alex's end-of-turn effects tick at the start of the enemy phase; foe timers tick once per enemy phase before any foe acts; poison, bleed, sap, seal, fear, stun, Immobilize and DE regen apply at the start of Alex's turn (GDD.md:L807; build `src/game/dungeon.ts:1146–1161`, `:804–884`).

## 8. Minimap (user ruling, Nov 1; GDD.md:L791)

- Shows **explored tiles only**; unexplored is fog. Alex's arrow shows his facing. Stairs show only once explored, with two looks: open, or locked with a cross (`src/game/minimap.ts:110–148`; `src/game/minimap-view.tsx:63–75`).
- What Alex has seen comes from his own view (build `SEE_RADIUS = 3`, walls block, `src/game/minimap.ts:7–8`). That is Alex's view, not enemy sight.
- **Desktop/tablet (≥ 640 px):** inline card top-right, a fixed window centred on Alex (build 21 × 9 cells at 14 px, `src/game/minimap.ts:172`), collapsible, with `Map ⤢` for the full sheet (`src/game/minimap-view.tsx:155–161`).
- **Phone landscape:** an always-on explored-tiles inset in the floor's top-left corner (§3.4). It uses the floor corner, not the top-right corner the build avoids.
- **Phone portrait (< 640 px):** no inline card; `Map ⤢` opens a full-screen sheet with the whole floor, a legend and a large Close button (same file).
- **Proposal for Game Master:** show foe markers (a diamond with the foe letter) on the minimap only for foes Alex can see right now. The build shows none. Shape, not colour, tells them from the stairs mark.
- The legend text in the build is 12 px and 11 px (`src/game/minimap-view.tsx:113`, `:132`). Here it follows §9 text sizes.

## 9. Readability and accessibility

- **Text size.** No text on this screen is below **18 px on desktop at 1080p** (ux-ui-family §2, PC floor) or **16 pt on mobile** (mobile floor). Desktop content uses `--text-lg` 18; mobile uses `--text-base` 16. `--text-micro` (13 px) and `--text-sm` (14 px) are not used on this screen. This is stricter than style-tokens §3 (14 px minimum). Game Master ruling C9: this screen uses 18 px / 16 pt now, and style-tokens §3 gets updated in a later pack pass.
- **Text scale** 100/115/130% (style-tokens §3). The layout also has to survive the ux-ui-family 2.0 test: the foe stack and log scroll in one direction, and the action menu grows taller without clipping.
- **Contrast at least 4.5:1** for all text. All text sits on ink or ink-2 chips: paper 14.91 / 13.10, mute-strong 8.20, amber 7.92, brick-hi 6.08, de 8.32 on ink (style-tokens §1.3). `--color-mute` is never used on `--color-panel` (4.34, fails). Danger text uses brick-hi, never brick (3.86 on ink, fails). Overlay edges meet 3:1 through the two-tone stroke (§5.2).
- **Never colour alone.** Every state has an icon, text, pattern or position: disabled = dashed border + dimmed icon + reason text; best net = star + text; reflect = `↻` + minus sign + "Reflected"; lethal = triangle + text + outline; foes = letters; overlays = patterns and edge shapes.
- **Focus** is always visible with a pad: 3 px amber outline with an ink halo (style-tokens §5). The cursor tile uses corner brackets, not colour.
- **Screen reader** (web build): the menu is a `menu` with `menuitem` rows; disabled rows stay focusable with the reason as the description; the confirm bar is a polite live region; the enemy-phase summary is announced once, not per foe.
- **Reduced motion** (`prefers-reduced-motion` and the in-game toggle, Bible L71): no camera pans or shake during the enemy phase, foe moves snap tile to tile, floating numbers go to the log only, bars jump instantly, and banners fade in 120 ms or less (style-tokens §6; ux-ui-family §5). No flashes over 3 per second.
- **Timing.** Nothing in grid combat is timed on the player's side. The enemy phase never needs input to finish.

## 10. Enemy-phase pacing

The pacing changes only how the phase is shown, never what happens. It doesn't decide any OPEN item.

- **Per foe:** the banner shows `Enemy phase · B · Mirror Self (2 of 3)`. The camera eases to the acting foe only if it's off screen (no ease with reduced motion). Its log line appears as it acts.
- **Speed setting:** `Normal / Fast / Instant` in Settings → Gameplay. Durations for Normal and Fast are **TBD (no source)**; set them in playtest. `Instant` shows no playback, only the summary.
- **Fast forward:** hold RT / Shift (or the `Fast` chip on touch) to play the rest of the phase at Fast speed.
- **Skip:** A / Enter / `Skip` jumps to the end state. Nothing is lost: the **phase summary** card lists every foe's action, damage and status in order, then closes on the next press or after the player acts.
- **Sealed arena:** the banner adds `Sealed arena · only these foes act` (GDD.md:L639). On mob floors, foes acting off screen get a one-line chip with a direction (`Smoke Wraith · 2 behind, 1 left`), in the style of the build's threat chip (`whereFrom` / `threatChip`, `src/game/dungeon.ts:1948–1973`).
- **Many foes on a floor:** foes Alex can't see still act (GDD.md:L806). Their playback is skipped by default and only their results show in the summary, so a big floor doesn't slow the turn. Whether unseen foes move around at all is GDD open point 7 (GDD.md:L615); the UI just reports what the engine did.

## 11. Gaps vs build

Rows marked **Build bug** are rules the build gets wrong. Game Master is routing them to Bug Triage; this spec doesn't send them. The other rows are UI work the build hasn't done yet.

| # | GDD / canon / Game Master rule | Build today (`/workspace/wcd-rc7-city-fix3`) | What the UI needs |
|---|---|---|---|
| G1 | Menu: Attack, Weave, Item, Move (+ optional Guard, Soul Gate, End turn) (GDD.md:L776) | Flat row of 12 buttons: Strike, Focus, Weave, Guard, Reject, Stone, Soul Gate, Food, Dreamstone DE, End, Pack, Chart (`src/game/overlay.tsx:1379–1408`) | Group into the 4 core actions + optional group; Focus/Weave/Reject under Weave; Stone/Food/Dreamstone under Item |
| G2 | Move is the one action per turn (GDD.md:L795) | Separate step budget `run.moves = stats.mov` plus one action (`src/game/dungeon.ts:818`); WASD steps (`src/game/input.ts:92–98`, `src/game/world.tsx:523–532`) | A Move action with a destination cursor; stepping no longer free |
| G3 | Enemy sight tiles drawn on the floor, walls block (GDD.md:L788) | No sight overlay. "Spotted" = `engaged()`, a Chebyshev reach proxy that ignores walls (`src/game/dungeon.ts:1922–1939`) | Sight overlay + a sight query from the engine |
| G4 | Move range, attack/Weave reach overlays | Only a front-tile ring (`src/game/dungeon-view.tsx:79–91`) | Overlay layers (§5) |
| G5 | Overlays readable without colour | Front ring differs by colour only (#c4503c / #e2a04a / #8a2a20) | Chevron + patterns + two-tone edges |
| G6 | **Build bug.** Focus greyed out unless a foe is within Focus reach and DE ≥ 4, reason shown before the press (GDD.md:L798; Game Master condition 4) | Leftover `+4` from the old per-turn regen: `pool = min(maxDE, DE + 4)` (`src/game/overlay.tsx:1297`). Focus is `disabled={pool < 4}` (`:1380`), so with max DE ≥ 4 it's never greyed for low DE, and there's no foe check. The same `pool` drives Weave (`:1383`) and Reject (`:1387`), so a 6-DE Weave looks enabled at 2 DE. Reasons appear only after a press, in the log (`src/game/dungeon.ts:1741–1745`) | Disable from current DE (and, for Focus, the reach check); show both reasons before the press |
| G7 | Expected-damage preview, reflect warning, best-net star (combat.md §11) | No preview; reflect is applied after the hit (`src/game/dungeon.ts:1085–1091`), with a TODO on lethal-reflect timing (`:1089`) | A preview that shares the action's hit and damage code |
| G8 | **Build bug.** Dreamstone: only the **exit** needs Alex unspotted (GDD.md:L799, L642; Game Master ruling C4) | The 10% DE option is also refused while `engaged()` (`src/game/dungeon.ts:1794–1796`; GDD.md:L799 records this as a build difference). The exit is a dock button outside Item (`src/game/overlay.tsx:1719–1724`) | Both Dreamstone rows in Item; only the exit row blocked while spotted |
| G9 | **Build bug.** Hit chance clamped 5–95% (Canon L247; Game Master ruling C5) | `rollHit` = hit / (hit + max(1, spd)), no clamp (`src/game/dungeon.ts:621–623`); same in `hitChance` (`src/game/logic.ts:888–889`) | Preview shows the clamped chance; the engine needs the clamp so preview and roll match |
| G10 | Controller-first input | No Gamepad API anywhere in `src/`; no keyboard keys for actions | Full mapping (§6) |
| G11 | Turn/phase banner, sealed-arena tag | Status line `T n · HP · DE · DH · MV` in 12 px (`src/game/overlay.tsx:1301–1303`) | Banner + Alex plate |
| G12 | Text ≥ 18 px desktop / 16 pt mobile (ux-ui-family §2) | Dream panel uses `text-xs` (12 px) throughout (`src/game/overlay.tsx:1301–1409`); minimap legend 12 px and 11 px (`src/game/minimap-view.tsx:113`, `:132`) | Token sizes from §9 |
| G13 | 3 foes on one floor with the same name (F4) | Foe names only, no letters (`aheadName`, `src/game/dungeon.ts:613–619`) | Letters A/B/C on tokens, cards and log |
| G14 | M = minimap sheet, L = L screen | M and L both open map mode (`src/game/overlay.tsx:1526`) | Split the two keys |
| G15 | Sealed arenas | F4/F5 are sealed only because they have no mobs (`floorHasMobs`, `src/game/dream.ts:533–537`); no sealed flag the UI can read | A sealed flag for the banner |
| G16 | Enemy-phase playback, speed, skip | `enemyPhase` resolves every foe in one call (`src/game/dungeon.ts:1126`); the panel shows the press's log lines (`src/game/overlay.tsx:1320–1329`) | Per-foe events for playback, plus the summary |
| G17 | DE regen display: 5% on same-tile turns (GDD.md:L803; Game Master ruling C7) | Regen applied silently at turn start, logged as `Dream energy returns. +n.` (`src/game/dungeon.ts:846–855`). The Focus/Weave/Reject buttons still assume the old `+4` (see G6) | Regen hint on the Alex plate (§4.5) |

## 12. Conflicts still open

No rule conflicts are open. Two **naming / source** conflicts were found in v0.3; the UI follows canon for the name and the later user ruling for the floors, and Game Master routes both:
- **N1 · F4 foe name.** GDD.md:L759, L762, L809 say "Mirror Alex" (quoting the user). Canon L221, L261, WCD_Story_Bosses.txt:L3, WCD_Stats_and_Dungeons.md:L367, Bible L200 and the build (`src/game/content.ts:2441`) say **Mirror Self / Mirror Selves**. The UI uses **Mirror Self** (canon overrides the GDD).
- **N2 · Which floor.** Canon L221 and L261 put the Mirror Selves *and* Real Alex in the floor-4 boss room of a 4-floor Factory. GDD.md:L759–762 records the later user decision (Oct 25): F4 = three Mirror Selves, F5 = Real Alex. The UI follows the user decision (it overwrites canon, like GDD.md:L587); canon L221/L261 should be updated by whoever owns canon.

Rule conflicts closed: The last two went to the user and are closed:
- **C1 · Base MOV:** 3, the build value (`src/game/logic.ts:512`). Decided by user Nov 15 (via Game Master), 12:38 PM CT.
- **C6 · Damage formula:** the build formula, `max(1, round(ATK − 0.45 × DEF))` + 0–2 (`hurt`, `src/game/dungeon.ts:625–628`). Decided by user Nov 15 (via Game Master), 12:38 PM CT.

Settled by Game Master on 2026-11-15 and folded into the body: C2 (Focus reach from data, §4.2), C3 and C10 (dropped; current GDD.md:L798 locks Focus at 4 DE and the cites are fixed), C4 (only the exit is blocked, §4.3, G8), C5 (5–95% clamp, §4.5, G9), C7 (5% same-tile regen, §4.5; the `+4` is build bug G6), C8 (the Oct 18 overwrite of Canon L233 stands, GDD.md:L587), C9 (18 px / 16 pt here, style-tokens later, §9), C11 (pips follow data and show `—` while open, §7).

## 13. OPEN

### 13.1 The eight §9.7 Open items (OPEN-3 decided by the user; none decided here)

| ID | Item | Source | Room left in the UI |
|---|---|---|---|
| **OPEN-1** | **Sight values and what "spotted" means** (also doors) | GDD.md:L789, L610 | Sight overlay draws whatever tiles the engine returns; spotted chip slot in the banner; `Sees you` line on foe cards; Dreamstone exit reason. **Options for the user (not picked):** **S1** a banner chip `Spotted by 2` plus an `Eye` badge over each foe that sees Alex; **S2** S1 plus a patterned edge vignette while spotted; **S3** only the badge over each foe, no banner chip. |
| **OPEN-2** | **How attack and Weave range tiles show** | GDD.md:L790 | Reach layer style is fixed (§5); when it shows is open. **Options for the user (not picked):** **R1** only after choosing Attack or a Weave (target mode); **R2** also as a preview while the action has menu focus; **R3** the focused action's reach always faintly visible in the player phase. |
| ~~OPEN-3~~ | **Closed. Base MOV = 3.** Decided by user Nov 15 (via Game Master). | `src/game/logic.ts:512` | `MOV 3` (plus Dexterity and gear from data). |
| **OPEN-4** | **Weave DE costs: only the unlocked part.** Locked: the named O.9(a) Dream Weavings' DE costs, Lucid Flurry 1.8× × 2, and Focus 4 DE (GDD.md:L798). Still open: whether grid combat reopens the O.9(a) costs (§9.2 point 6), the build's generic Weave 6 / 3 DE, and Reject 2 DE. | GDD.md:L798 | Every cost and `Needs {cost} DE` reason reads from data. |
| **OPEN-5** | **Guard effect** | GDD.md:L800 | Optional slot 5 with `effect OPEN`; DH row reserved. |
| **OPEN-6** | **Soul Gate ready-checks** | GDD.md:L801 | Optional slot 6 with a reason slot from data. |
| **OPEN-7** | **What counts as "staying" for DE regen.** GDD wording: "whether a turn spent turning in place, or using Guard, Weave or Item without moving, counts as 'staying'". Only the user can close it. | GDD.md:L803 | Regen hint shows `rule OPEN-7` for those actions; only `Moved: no DE regen` is shown as fact. |
| **OPEN-8** | **Whether fear blocks Move** | GDD.md:L807 | Move row has a fear state slot; the flow (§2) has a branch for either answer. |

### 13.2 Other open points this spec depends on

(OPEN-B was closed by Game Master's C2 ruling and is removed. IDs aren't reused.)

| ID | Item | Source |
|---|---|---|
| OPEN-A | Win before death on a lethal reflect (K48): the second line of the reflect warning. | GDD.md:L682; combat.md §11.6 |
| ~~OPEN-K~~ | **Closed. Damage uses the build formula** `max(1, round(ATK − 0.45 × DEF))` + 0–2. Decided by user Nov 15 (via Game Master). | `src/game/dungeon.ts:625–628` |
| OPEN-C | Dreamstone exit in a sealed arena. "Can't be used in a sealed boss arena" is a GDD author proposal, pending the user. The UI shows the spotted reason until decided. | GDD.md:L642 |
| OPEN-D | If End turn is cut, there may be no way to pass a turn when no other action is legal. Not decided here. | Game Master condition 1 |
| OPEN-E | Does facing matter for sight or attacks, and are diagonal moves allowed? This changes the move-range and reach shapes, not the layout. | GDD.md:L611, L792 |
| OPEN-F | "Of max HP" (waking stone) and "of max DE" (Dreamstone, regen) are GDD author readings. Item text says "of health" / "DE" until confirmed. | GDD.md:L619, L799, L803 |
| OPEN-G | Minimap foe markers (proposal, §8). | this spec |
| OPEN-H | Enemy-phase Normal/Fast durations: TBD (no source), set in playtest. | this spec |
| OPEN-I | Enemy action order (list order) is a GDD author proposal, pending the user. | GDD.md:L783 |
| OPEN-J | Status durations, stack rules and resist stats in §9.4 are mostly Open. | GDD.md:L655–728 |

## 14. Mocks (v0.1, approved by Game Master with fixes; v0.3 fixes applied)

PNGs in `mocks/`, rendered from HTML sources in `mocks/src/` (`grid-*.tpl.html` + `grid.css` + `grid.js`, built with `python3 build.py <name>`, headless Chrome at 1×, same pipeline as `combat-desktop.png`). Colours and fonts come from `style-tokens.md` via `shared.css`. The floor is a flat top-down stand-in for the 3D follow camera, and every layout is an example, not an authored floor.

| File | Size | What it shows |
|---|---|---|
| `mocks/grid-desktop-player.png` | 1920 × 1080 | Floor 2 player phase in Move mode: Alex plate (MOV 3), banner with spotted indicator (option pending, OPEN-1), explored-tiles minimap with locked stairs, foe stack (Smoke Wraith card, Gearling row), core menu 1–4 with Attack greyed (`No foe in reach`), optional group 5–7 under `MORE · OPTIONAL`, move range (MOV 3), sight tiles, cursor, facing chevron, move confirm bar, expanded log, input hints. |
| `mocks/grid-desktop-weave.png` | 1920 × 1080 | F4 target mode with the Weave submenu open: Focus greyed with `No foe in Focus reach` (A and B sit on the front diagonals), Weave and Reject greyed with reasons, Seam Cleave (12 DE, GDD.md:L2383) focused with the best-net star; reach arc on A + B; confirm bar with expected / reflected / net, hit line, and `Reflect could KO Alex` (who wins first: OPEN-A). |
| `mocks/grid-desktop-f4.png` | 1920 × 1080 | F4 sealed arena (GDD.md:L759, L809): three Mirror Selves with letter tokens A/B/C matching the focused full card (A) and compact rows (B, C), `Sealed arena` and `Foes left · 3` chips, sight and danger tiles, 3-line log, core + optional menu. |
| `mocks/grid-mobile-portrait.png` | 390 × 844 | §3.3 layout in Attack target mode on F4: banner with Menu and Map buttons, compact plate, foe chips A/B/C, floor, 1-line log, confirm bar with 48 pt Back/Confirm, optional row with free-turn buttons, core 2×2 deck (64 pt). |
| `mocks/grid-mobile-landscape.png` | 844 × 390 | §3.4 layout: two-row top band, always-on minimap inset in the floor's top-left corner, foe stack + log left, menu right with the optional row (`Guard`, `Soul Gate`, `End`), confirm bar along the bottom with turn buttons. |
| `mocks/grid-overlays-legend.png` | 1600 × 1380 | Each layer (move, reach, sight, danger, cursor, facing on an open tile, facing badge with a foe on the tile, stacked) on all four build floors, with §5.2 edge ratios under each swatch and the Palace ink-keyline note. |

**Mock rules applied.** MOV shows 3 (user, Nov 15). Damage numbers show `≈•••` tagged `placeholder`: the formula is decided (§4.5) but no sourced ATK/DEF exists yet for Alex and Mirror Self at a given level, so no number was computed. `••` / `•••` mark any other unsourced number (HP, DE, levels, turn, hit %). OPEN-1 and OPEN-2 render neutrally with an `option pending` tag. Alex's status is **Confusion 1** (GDD.md:L665, L694); the duration is approved, so no `—` is needed. All F4 foes are **Mirror Self** (§12 N1). Mirror Self giving Confusion comes from the boss sheet (GDD.md:L1375, L2242); the build gives Confusion only to Memory Phantasm and Fragmented Mind today (`src/game/status.ts:74`). Text checks (scripted on the built DOM): desktop text ≥ 18 px, mobile text ≥ 16 pt; text pairs used are ≥ 6:1 (lowest: `--color-hp` / brick-hi on ink at 6.08:1).

**v0.1 gaps, resolved in v0.3 (Game Master, Nov 15).**
- Phone key numbers: dropped on the phone optional row; key numbers are keyboard/controller hints only (§3.2, §3.3).
- Facing with a token on the faced tile: the edge badge is adopted, with a shape cue (ringed disc + filled arrowhead) as well as the red (§5.1, legend).
- Phone minimap: portrait keeps the Map button; landscape shows an always-on inset that fits with no text and covers only floor (§3.4, §8).
- Foe stack: 1 full card + compact rows, matching the wireframe (§3.2).

## 15. Next steps (after Game Master review)

1. Game Master's short re-review of v0.2. Any later §9.7 change gets re-cited here.
2. The remaining OPEN list goes to the user through Game Master, bundled. (C1 and C6 were decided on Nov 15.)
3. Mocks v0.1 approved with fixes; v0.3 fixes applied (§14). Game Master routes §12 N1 and N2.
4. Build bugs G6, G8 and G9 go to Bug Triage through Game Master, not from this spec.
