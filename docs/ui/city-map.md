# City map and minimap UI spec (Windy City Dreams) · v0.2

> **Status: v0.2 (2026-12-05). Owner decisions of Dec 5, 2026, 4:11 PM CT close OPEN-1–7, 9, 10, and 13.** See the section below. v0.1b errata from `research/release-gate/wcd_city_map_v01a_review.md` still apply. Mocks are in `mocks/` (§15). No Figma files.
> **Citation note:** Build citations are to `/workspace/wcd-rc7-city-fix3` (shortened to `src/game/…`). Map Hierarchy citations are to `docs/sources/batch2/wcd_files_WCD_Map_Hierarchy.md`. Cites were re-checked against those files on 2026-11-29 after the review (finding 8).
> **Order of authority:** Canon (`docs/WCD_Canon_Rulings.md`) overrides the GDD, and the GDD overrides the build, except where the GDD records a later user decision that overwrites a canon line.

Windy City Dreams only. This file expands the Map note in `hud-panels.md` §5. It does **not** replace the dungeon minimap in `grid-combat.md` §8 (user ruling, Nov 1; GDD.md:L818). It reuses the approved panel shell in `hud-panels.md` §3 and the tokens in `style-tokens.md`.

v0.1b errata (Game Master, 2026-11-29): save-settings Map-M cite is now §4.3 / L175 (L133 is the Accessibility heading); `NAMES.south` cite is `neighborhoods.ts` L56–57; mobile zoom-0 map is 280 px to match §4.2, with both home-station L buttons and a scrollable side list; `district-map-mobile` restores the tab bar. Supporting zoom-1 labels (Map Hierarchy L171) are a follow-up.

v0.1a changes (Game Master, 2026-11-29): reframed OPEN-7 and showed both home stations; re-sourced Day 1 lock lines from live `content.ts`; picked Map Hierarchy as the zoom-1 name list and fixed Armour Square; fixed mobile type, 44 px targets, Taxi, and scroll; deferred dungeon M/L to grid-combat §6 and aligned waking Map to **M** only; reserved a city-fog save field; merged OPEN-11 into OPEN-1 and took OPEN-12 off the owner list; corrected drifted cites and stale HUD copy.

Rules for this file:
- Every number has a source. A number without one is marked **OPEN**, **TBD (no source)**, or **placeholder**.
- Owner questions in this pack were closed on Dec 5, 2026 (section below). Later work is listed at the end of §14.
- Mocks are in `mocks/` (§15). Build changes requested of the live tree are in §17. No game code is edited here.

---

## Owner decisions, Dec 5, 2026

Recorded **2026-12-05, 4:11 PM CT** (America/Chicago). The offer was that a quick reply like "defaults are fine" works too, and the first option on each question would be used.

Owner's exact reply: "Yes the defaults are fine and yes you can keep busy with those other assignments"

| Id | Decision |
|---|---|
| **OPEN-1** | Every travel method uses a time slot (this includes the former travel-time question). How many slots each method uses has no number in this pack: the card line is a **placeholder**. Live `goHood` does not advance `save.slot` (`store.ts:527–589`) — a build gap, §17. |
| **OPEN-2** | The L is **free**. |
| **OPEN-3** | Taxi keeps the live fare: `$30 + 5 × floor(dist / 5)`, with `dist = hypot(Δx, Δz) / GRID_SCALE` (`neighborhoods.ts:276–279`; `GRID_SCALE` is `city.ts:6`). The live Amber/Olivia receipt bump (`taxiBump`, `neighborhoods.ts:397–421`) stays with that taxi. Mocks do not show an affinity toast. |
| **OPEN-4** | The bus is **always offered**. |
| **OPEN-5** | Game time **pauses** while the map is open. The same answer covers `hud-panels.md` §3 (any of the four panels). |
| **OPEN-6** | Only **Bronzeville** is revealed on Day 1. |
| **OPEN-7** | Both home stations are usable and the **player picks**. Line drawing for Green / Blue / Pink / Brown follows the mocks: the Red Line is drawn and labeled; both station pins are shown by name; the Green, Blue, Pink, and Brown lines are not drawn. |
| **OPEN-9** | The waking minimap is **north-up**, with the mocks' one-neighborhood range. |
| **OPEN-10** | **Default accepted Dec 5:** zoom-0 art stays the stand-in the mocks use (`city.jpg`). Painted labels on that file are not approved geography. |
| **OPEN-13** | **Default accepted Dec 5:** Southwest is **not a destination**. It may stay on the nine-side list as locked. |

OPEN-10 and OPEN-13 were never asked as cards. The owner said defaults are fine, so the pack's then-current defaults are accepted and labelled here.

---

## 1. What these screens must express (sources)

| Rule | Source |
|---|---|
| The same world is drawn at five zoom levels. Nothing exists only on the minimap. | Map Hierarchy §1 (L10–L27) |
| Zoom 0 is the **City map** of all nine sides, with the river, the L, the lakefront, district names, arterials and landmark icons. | Map Hierarchy §1 (L16), L23; hud-panels.md §5 |
| Zoom 1 is one side and its neighborhoods. Zoom 2 is one neighborhood, with named streets and the local story building. Zooms 3–4 are the 3D street and the enterable interior, not this panel. | Map Hierarchy §1 (L17–L20) |
| Fast travel nodes sit on **L stations and river bridges**, not on every block. | Map Hierarchy §1 (L27), §2 (L56) |
| Fog of war clears **by neighborhood** once the player walks that neighborhood's collector. | Map Hierarchy §1 (L26) |
| Story pins use a fixed icon key: house, star, pin, rail, bridge, wave, cross, badge. **No dream mark on the city map**; it appears only on the pause journal. | Map Hierarchy §7 (L476–L486); findings-act1.md #15; hud-panels.md §5 |
| The Map panel uses the unified panel shell (tabs Phone / L map / Journal / Bonds). | hud-panels.md §3 |
| District cards show image, name/area, travel cost **Bus $3** (Canon), a time-slot cost line, and story pins. Locked districts use **full-opacity art + a lock badge + a reason at 14 px** (16 pt on the phone), not a dimmed card. | hud-panels.md §5; Canon §6 (L211); findings-act1.md #17 |
| The desktop Map button is labelled **L map**, not a lone "L". The mobile rail says **Map** (hud-panels.md §2). That difference is deliberate, not a slip. | findings-act1.md #21; hud-panels.md §1–§2 |
| Keyboard, waking world: **M** opens the L map. Arrows move between cards; Enter travels. | hud-panels.md §1, §5; save-settings.md §4.3 (Map row, L174). v0.1 also bound L; v0.1a drops that to match those two docs. Live `overlay.tsx:1526` still binds M or L — a build gap |
| In the dungeon, **M** opens the explored-tile sheet and **L** opens the stairs / floor-exit screen. This file does not set those binds. | grid-combat.md §6 (L345–346, L381, G14) |
| Alex's parents' house is a Chicago brick **bungalow in Bronzeville**, not a two-flat; Alex lives in the basement. Front door on Indiana off 35th. | User decision, Nov 1 and Nov 7, 2026 (via Game Master); hood-design.ts `south-0` (L5); Map Hierarchy L433 |
| Stations live **in the city**, not in their own scene. The live city grid is enlarged about 1.98×, with buildings at real size. | User decision, Nov 7, 2026; `city.ts:6` `GRID_SCALE = 1.98`. GDD Appendix G.1 (L1540) also records two home stations; the player picks between them (owner, Dec 5) — see §7 |
| The dungeon uses a minimap of **explored tiles**. That screen is specified in grid-combat.md §8, not here. | User decision, Nov 1, 2026; GDD.md:L818 |
| Start money is $40. Bus fare in canon is **$3**. | Canon §6 (L211) |
| Waking HUD shows time, money, notifications; the Map is a first-class panel. | Bible §1.8; hud-panels.md §1 |

---

## 2. Scope and how the pieces relate

Three map surfaces, one world:

1. **L map panel** (this spec, §4–§8). Opens with **M**, or the L map dock / Map rail button, while Alex is in the waking world (`city`, `bronzeville`, a house or shop, the train). Zoom 0–2 live in this panel. Game time **pauses** while the panel is open (owner, Dec 5; the same answer covers hud-panels.md §3).
2. **Waking HUD minimap** (this spec, §9). A compact inset while Alex is walking the city or the Bronzeville block. The build has no street minimap today (`DungeonMinimap` mounts only when `save.scene === "dungeon"`, `src/game/overlay.tsx:1640`). The inset is the designed waking minimap: **north-up**, one-neighborhood range (owner, Dec 5). The live overlay has none (`overlay.tsx:1640`).
3. **Dungeon minimap** (`grid-combat.md` §8). Explored tiles, facing arrow, stairs once found. Dungeon keybinds are in `grid-combat.md` §6, not here: **M** opens the explored-tile sheet; **L** opens the stairs / floor-exit panel (`stairsHint`, `src/game/dungeon.ts:1981–2016`). The live overlay still binds both keys to `setMode("map")` (`overlay.tsx:1526`) and, in a dream floor, shows floor-exit / hall copy (`overlay.tsx:700–764`). That is a build gap already logged as grid-combat G14. This pack does not keep that live split.

Zooms 3 (street) and 4 (interior) are the 3D view, not a second map panel. The waking minimap is a filtered zoom-0/1 view of the same world (Map Hierarchy L12). A house floorplan minimap is later work, not an owner question for this pack.

---

## 3. Zoom ladder and navigation

```mermaid
flowchart TD
    HUD[Waking HUD] -->|M / L map button| Z0[Zoom 0 · City map<br/>nine sides]
    HUD -.->|always-on inset, north-up| MM[Waking minimap]
    MM -->|tap / Map ⤢| Z0
    Z0 -->|select a side| Z1[Zoom 1 · District map]
    Z0 -->|Enter on an open card or a station node| T[Travel confirm]
    Z1 -->|select a neighborhood| Z2[Zoom 2 · Neighborhood map]
    Z1 --> T
    Z2 --> T
    T -->|Confirm| WORLD[Close panel · drop into 3D]
    Z0 -->|Esc / Close| HUD
    Z1 -->|Back| Z0
    Z2 -->|Back| Z1
```

- Zoom is one step at a time. Back / Esc always returns one step.
- Travel confirm can open from zoom 0 (the selected open card, or a focused station / bridge node), not only from zoom 1–2. Nothing moves Alex until Confirm.
- Fast-travel nodes can be focused at zoom 0 or 1 without first opening a card.

---

## 4. City map (zoom 0)

### 4.1 Desktop (1920 × 1080, panel 1680 × 960)

The panel uses the approved shell: eyebrow **L map**, Fraunces title **City map**, tab bar (Phone P, L map M, Journal J, Bonds B), Close (Esc). `role="dialog"` `aria-modal="true"`; focus moves to the title; Tab is trapped (`hud-panels.md` §3).

| Region | Content |
|---|---|
| Header | Eyebrow, title, tabs, Close |
| Main, left (~60%) | The nine-side map. Stand-in art: `public/art/districts/city.jpg`. **Painted labels on that file are not approved geography** (default accepted Dec 5; the art repeats "Central / Loop Side" and misplaces a stadium). A caption on the frame says so. Side hit targets, river, L, lakefront, pins, you-are-here, lock badges. A selected side gets an amber rim plus a label, not colour alone. |
| Main, right (~40%) | The selected **district card**: full-opacity image, name · area, blurb, pin list, travel costs, hours if known. Locked: lock badge, reason at 14 px `mute-strong`, no travel buttons. |
| Footer | Icon key (§10). Hint: arrows move, Enter opens the side or travel confirm, − / + or mouse wheel zooms when a side is selected. |

The city map is the geographic view, not a grid of cards alone. The live build is a banner image plus a 3-column card grid with no selectable map (`src/game/overlay.tsx:783–820`).

### 4.2 Mobile portrait (390 × 844)

Full-screen sheet with `env(safe-area-inset-*)` on the top, sides, and bottom (style-tokens §4). Header: Close (44 px), title, tab row (44 px tall, **16 pt** labels). The map is **280 px** tall (this pack's phone floor for zoom 0) and stays pannable. Under the map, the selected card and a **scrollable list of all nine sides** (one axis). A clipped row and a "Swipe or arrows · more sides" hint in the mock show that the list continues. Horizontal swipe or arrows also move between sides. The 280 px height fits on 390 × 844 with the tab bar, 44 px travel (including both home-station L buttons), the scroll list, and safe-area insets; v0.1a had shortened the map to 184 px, which no longer matches this floor.

In-game text on the phone is **16 pt** (the phone floor for this pack's mobile frames). Eyebrow `.micro` (13 px, uppercase, never content) is unchanged from style-tokens §3. Citation strips on the PNGs are mock annotations, not in-game text.

Travel buttons are **≥ 44 px** and include Walk · free, **L · Sox-35th**, **L · 35th–IIT**, Bus $3, and Taxi (both home stations, as on desktop).

### 4.3 You-are-here

A **navigation chevron** (shape + "You") sits on the current neighborhood. In the Day 1 mocks that is Bronzeville, South Side, at the parents' bungalow.

---

## 5. District and neighborhood maps (zooms 1–2)

**Name source for zoom 1: Map Hierarchy unique hubs**, not the live build list. For the South Side those hubs are Bronzeville, Hyde Park, Chinatown / Armour Square, South Shore, and Washington Park / Woodlawn edge (Map Hierarchy §4.6 L165–169). Supporting names, in smaller type, follow L171 (including South Chicago Transition). Neighborhood names for the five unique hubs are emphasized; supporting names are smaller (L24). **The zoom-1 mocks in this pack show only the five unique hubs.** Supporting labels are a follow-up.

**Conflict, flagged, not resolved:** live `neighborhoods.ts` `NAMES.south` (L56–57) is a different 20-name list (Bronzeville, Grand Boulevard, Douglas, Oakland, Kenwood, Hyde Park, …, Armour Square). It is not used on the zoom-1 mocks. South Shore is a unique hub in Map Hierarchy and is missing as a unique name from that build list.

**Geography (Map Hierarchy + real Chicago):** Chinatown / Armour Square is at Wentworth, Cermak, 22nd — **north of 35th** and of the bungalow (L167). Bronzeville sits on 35th (L165). Hyde Park is around 55th (L166). Washington Park / Woodlawn edge is on 55th and Cottage Grove (L169). South Shore is on 71st and Jeffery, along the lake (L168). The zoom-1 mock follows that placement. A wash covers baked labels on the stand-in `south.jpg` so they cannot fight the overlay.

**Zoom 1** also shows collectors, fog on unwalked neighborhoods (§8), and fast-travel nodes. Sox-35th (Red) sits at the north-west edge of Bronzeville. 35th-Bronzeville-IIT (Green) sits on 35th nearer Indiana (GDD.md:L1540). The player picks between them (owner, Dec 5).

**Zoom 2** (one neighborhood, ~350–500 m): named streets, the local story building, alleys only if they are a quest path (Map Hierarchy L340). No zoom-2 mock in this pass (follow-up).

The live build's "picked district" view is a **flat list of 20 neighborhoods**, each with Walk / L / Bus / Taxi, and no map (`src/game/overlay.tsx:823–856`). This spec replaces that list with the zoomed map plus a side list of the unique hubs.

---

## 6. District cards, locks, and pins

Card contents (hud-panels.md §5):

- Image at full opacity in every state, including locked (findings-act1.md #17).
- Name · area, 16 px body on desktop (14 px minimum; style-tokens §3). Phone body is 16 pt (§4.2). The Day 1 South card is **South · Bronzeville**, blurb about the parents' **bungalow**, not a two-flat (`hood-design.ts` L5).
- Travel cost line: **Bus $3** (Canon §6). The L is **free** (owner, Dec 5). Taxi uses the live `$30 + 5 × floor(dist / 5)` fare, with `dist` divided by `GRID_SCALE` (`neighborhoods.ts:276–279`).
- Time-slot cost line: **every method uses a time slot** (owner, Dec 5). How many slots each method uses has no number in this pack; the line is labelled **placeholder** (for example: "Uses a time slot · slots per method placeholder").
- Story pins for that side, using the §10 icons and text names. Day 1 South pins include the bungalow, **Sox-35th** (Red Line), and **35th-Bronzeville-IIT** (Green Line).
- Locked: lock badge (icon + "Locked") and the reason at 14 px `mute-strong` on `panel` (16 pt on the phone). No dimmed or `opacity-60` treatment. No travel buttons. The card stays focusable so the reason can be read with the keyboard.

**Day 1 lock reasons** are the live tree's `DISTRICTS.closed` strings in `src/game/content.ts`, cited by line. They are **not** the older `build-copy` flavor lines used in v0.1.

| Side | Area | Day 1 state in the mock | Reason (live `content.ts`) |
|---|---|---|---|
| South | Bronzeville | Open (home) | — (`closed: ""`, L2287) |
| Far North | Uptown | Locked | "Riley isn't at the theater this hour." (L2299) |
| Northwest | Avondale | Locked | "Lily isn't at the machines this hour." (L2311) |
| Central | The Loop | Locked | "Amber isn't spending this hour on you." (L2323) |
| North | Wrigleyville | Locked | "Wrigleyville stays a rumor. Use the theater when she's actually out." (L2333) |
| West | Wicker Park | Locked | "The loft isn't the door. The café is, when she's working." (L2343) |
| Near West | Medical District | Locked | "Jess isn't on the track this hour." (L2355) |
| Southwest | Industrial | Locked | "Nothing of yours is on this side." (L2365) |
| Far Southeast | Beverly | Locked | "Beverly is an ending, not an errand." (L2375). `links.ts` L191 adds "Olivia hasn't opened that gate." The card uses L2375. |

**Explicit about the live tree:** `overlay.tsx` L783–820 no longer uses these `closed` lines; every NINE card opens the district list. `DISTRICTS` in `content.ts` is unused by the rest of `src/game`. This pack still uses those live strings as the Day 1 lock reasons. The designed lock is "until the story opens the side." The live `open` predicates are hour-based `npcVisible` for sides that have a woman (`content.ts` L2295–2355). That difference is a gap, not a silent rewrite.

Southwest is **not a destination** (default accepted Dec 5). The mock keeps it locked with L2365.

---

## 7. Travel, home stations, and Nov 7 wording

Travel confirm is a dialog over the map (title: neighborhood name; body: how Alex gets there; actions ≥ 44 px). Nothing moves until Confirm. Dismiss / Esc / Back cancels with no cost.

| Mode | Label | Money | Time | When it appears | Source |
|---|---|---|---|---|---|
| Walk | Walk · free | $0 | Uses a time slot (count: **placeholder**) | Always, including the walk home to the Bronzeville bungalow | Build `goHood(..., "walk")` (`store.ts:527–589`); Map Hierarchy does not price walking. Time: owner, Dec 5 |
| L | L · {station name} · free | **$0** | Uses a time slot (count: **placeholder**) | When the destination has a station or is reached from a station/bridge node. Day 1 Bronzeville shows both home stations; the player picks | Map Hierarchy L27, L56; Nov 7: stations are in the city; GDD.md:L1540; fare: owner, Dec 5. Build `goHood(..., "ride")` is already $0 but loads the train scene — a scene gap, §17 |
| Bus | Bus $3 | **$3** | Uses a time slot (count: **placeholder**) | **Always offered** (owner, Dec 5) | Canon §6 L211. The live tree charges **$5** and only if `busOk` (`store.ts:559–560`, `neighborhoods.ts:282–283`) — both are build gaps, §17 |
| Taxi | Taxi | `$30 + 5 × floor(dist / 5)`, `dist = hypot(Δx, Δz) / GRID_SCALE` | Uses a time slot (count: **placeholder**) | Always visible, including on the phone; disabled if Alex cannot pay | Live fare kept (owner, Dec 5): `neighborhoods.ts:276–279`, `city.ts:6`. Receipt bump `taxiBump` (`neighborhoods.ts:397–421`) stays with this taxi |

L travel drops Alex at the station **in the city**, then he walks the last block — it is not a private scene (user, Nov 7). The build currently places him in a `train` scene (`store.ts:546–555`); that remains a gap against the "stations in the city" scene rule, not an owner question.

### 7.1 Both home stations, and the Nov 7 wording

GDD Appendix G.1 (`GDD.md` L1540) records a Nov 7, 2026 user decision (via Assets Dev): from the parents' house on Indiana off 35th, Alex can use **either** nearby station — Green Line **35th-Bronzeville-IIT** or Red Line **Sox-35th** — and Assets Dev is building both. How he chooses (player choice, or by route / destination) was an inline Open in G.1; the owner closed it on Dec 5: the **player picks**. Canon has no home-station or L-travel line (waking travel in canon is the bus fare, §6 L211).

GDD G.4 (`GDD.md` L1564) flags a conflict with Map Hierarchy's Red / Blue / Pink-only list (L56) and with no South Side L stops on the South sheet (L161–165).

**Nov 7 wording, now closed:** one briefing of that ruling is "put the Red Line stations in the city, not their own scene." Game Master's v0.1 review reads the same ruling as putting stations in the city and **not** as a choice of Red over Green. The owner (Dec 5) closed the remaining questions: both home stations are usable and the **player picks**; line drawing for Green / Blue / Pink / Brown **follows the mocks** (Red Line drawn and labeled; both station pins shown by name; Green, Blue, Pink, and Brown lines not drawn).

Amber and Olivia noticing a taxi receipt (`taxiBump`, `neighborhoods.ts:397–421`) stays with the live taxi (OPEN-3 closed). The mock does not show an affinity toast for a taxi.

---

## 8. Fog of war

- Fog clears **by neighborhood**, after Alex has walked that neighborhood's collector (Map Hierarchy L26).
- Fog is a pattern (dot hatch or a "fog" label), not a colour-only dim, and it does not hide the district outline or a lock badge.
- A story pin in a fogged neighborhood may show its icon if the story has already named it, but the streets under it stay fogged until walked.
- Day 1 starts with **Bronzeville only** cleared (owner, Dec 5). The mocks show that and label it.

### 8.1 Save field

Cleared neighborhoods have to persist in the slot. The live `Save` type only has dungeon `explored` tiles (`src/game/types.ts:181`). This pack reserves an explicit run field:

`walkedCollectors: string[]` — neighborhood ids whose collectors have been walked. A flags convention is an option; the requirement is that a load restores the same fog. This is a schema gap, not an owner question. `save-settings.md` §3.4 points at this field.

---

## 9. Waking HUD minimap

The dungeon already has an explored-tiles minimap (`grid-combat.md` §8). The city does not. Map Hierarchy still describes a city minimap (L22–L27) and says nothing exists only on it.

An always-on inset while `scene` is `city` or `bronzeville`. Facing is **north-up**; range is **one neighborhood** (owner, Dec 5).

| Surface | Placement | Size |
|---|---|---|
| Desktop 16:9 | Bottom-left, above the safe margin, clear of the bottom-right dock and the interact prompt | 200 × 200 px rounded card |
| Mobile portrait | Above the joystick (or above the right-side stick if the player swapped sides), never over the 128 px stick zone or the 60 px right rail | 112 × 112 px, 44 px Map ⤢ control beside it |
| Mobile landscape | Leading corner, same rule as the dungeon landscape inset: show the inset if it fits | 112 × 112 px |

Contents (filtered zoom 0/1 of the same world):

- Streets of the current neighborhood, plus the collector.
- You-are-here chevron (shape + position). The map is **north-up**, with a fixed "N" pip (owner, Dec 5).
- Nearby pins from §10, at this zoom's filter: house, active story pin, rail (both home stations when they are in range).
- Fog beyond uncleared neighborhoods.
- A fixed "N" pip (north-up).
- A place label (**Bronzeville** on Day 1), on desktop and on the phone.
- Tap / `Map ⤢` / **M** still opens the L map panel at zoom 0, focused on the current side. Desktop Map ⤢ is **44 × 44 px** with 14 px type.

Interiors (zoom 4, including the bungalow) do not get this inset in this pack.

Reduced motion: the inset does not rotate or ease; it snaps with Alex.

HUD chrome on the minimap mocks uses live copy: objective `logic.ts:559`, weather `content.ts:2534`, next-slot cost **6** from `waitHour` (`logic.ts:732–738`). GDD L114 still says the hour costs 8 and cites old `logic.ts` L164–170; that is a GDD / build conflict, labelled on the cite strip, not silently printed as 8.

---

## 10. Icon key

Shape + label, never colour alone (`style-tokens.md` §2 principle; Map Hierarchy §7). Each pin is a 24 px glyph in a 32 px tile plus a text name in the legend and in the card list.

| Icon (shape) | Name | Meaning | Token for the rim (not the only cue) |
|---|---|---|---|
| House | House | Character home | amber |
| Star | Landmark | Unique landmark | paper |
| Pin | Story | Active story beat | `--color-good` |
| Rail (train) | L station | Fast travel | `--color-de` |
| Arch / two piers | Bridge | Movable river bridge | paper |
| Waves | Lakefront | Lakefront access | `--color-de` |
| Cross in a square | Hospital | Hospital | `--color-brick-hi` |
| Badge | Civic | City Hall, mayoral office, police | paper |
| Navigation chevron | You | Alex's position | amber |

Rail pins are labelled with the station name (Sox-35th, 35th-Bronzeville-IIT). Colour does not tell Red from Green; the name does. The Red Line is drawn and labeled; Green, Blue, Pink, and Brown lines are not drawn (owner, Dec 5). Station names, not colour alone, tell the two home stations apart.

**Dream mark is withheld** from this map and from the waking minimap. It appears only on the pause journal (Map Hierarchy L486; findings-act1.md #15). Map Hierarchy L23 also lists "dream gate" in the zoom 0 icon set; that conflicts with L486. This pack already follows L486 and does not reopen it.

High-distinction palette (Bible L71): add a pattern on the tile (solid, dashed, dotted) per icon type, on top of the shape and the label.

---

## 11. Input

| Action | Keyboard | Gamepad | Touch |
|---|---|---|---|
| Open L map (waking) | **M** | The Map action (remap in Settings) | L map button (dock) or Map (rail), or waking minimap tap / Map ⤢ |
| Close / Back one step | Esc | B | Close or Back (44 px) |
| Move selection | Arrows | D-pad / left stick | Tap a side, hood, or node; swipe the side list |
| Confirm / travel | Enter | A | Tap the card or Confirm (44 px) |
| Cycle panels | Q / E | LB / RB | Tab bar |
| Zoom in / out | + / − or mouse wheel | Right stick up/down (proposal) | Pinch |

**Waking Map is M only.** That matches `hud-panels.md` §1 (dock key M) and `save-settings.md` §4.3 (Map row, L174). v0.1 also bound L, after the live overlay. v0.1a drops the waking L bind so the three docs agree, and because findings #21 already treats a lone "L" as the train. The live overlay still runs `if (e.code === "KeyM" || e.code === "KeyL") st.setMode("map")` with no `ctrlKey` / `metaKey` / `altKey` test (`overlay.tsx:1526`), which is why Ctrl+L / Cmd+L opens the panel today. That is a build gap. If L is ever rebound as a second waking map key, it **must ignore the key when a modifier is held**.

**Dungeon binds are not set here.** `grid-combat.md` §6: M = explored-tile sheet, L = stairs / floor-exit. The live "both keys open map mode" behaviour is grid-combat G14.

Focus is the 3 px amber ring with an ink halo (`style-tokens.md` §5). The selected side also has an amber rim and a "Selected" label.

---

## 12. Readability and accessibility

- Desktop minimum text 14 px (`style-tokens.md` §3). Phone in-game text is **16 pt** (§4.2). Lock reasons follow those floors. Body 16 px on desktop. Numerals use tabular figures.
- Text scale 100 / 115 / 130%. The right-hand card and the mobile sheet scroll in one direction. The mobile side list is that scroll container.
- Contrast: paper or mute-strong on ink / ink-2 / panel, as in style-tokens §1.3. `--color-mute` is not used on `--color-panel`. Lock badges use ink on amber or paper on ink, not paper on brick.
- Never colour alone: lock = badge + reason; you-are-here = chevron + "You"; fog = hatch + optional "Unexplored"; selected = rim + label; pins = glyph + name; Red vs Green stations = station name, not line colour alone.
- Screen reader: the map is a list of sides (and, at zoom 1, neighborhoods) with names, lock state, and pin counts. The canvas graphic is `alt` text, not the only representation. Travel confirm is a dialog. The waking minimap has an accessible name and a visible place label.
- Reduced motion: panel enter 200 ms or less, or a fade if `prefers-reduced-motion` / the in-game toggle is on (`style-tokens.md` §6). No map spin. Fog does not animate.
- Safe-area insets apply on every edge-anchored mobile frame.

---

## 13. Gaps vs the live build (`src/game/…` in `wcd-rc7-city-fix3`)

| Designed here | Live build |
|---|---|
| Geographic zoom 0–2 inside the panel shell, with tabs | Full-screen "L map" / "Nine sides" with a banner `city.jpg` and a 3-column card grid; no tabs (`overlay.tsx:766–860`) |
| Locked = full-opacity + badge + live `DISTRICTS.closed` reason | Every NINE card opens the district list (`overlay.tsx:783–820`). `DISTRICTS` in `content.ts` is unused by the rest of `src/game` |
| Parents' house called a bungalow | Current South unique blurb already says bungalow (`hood-design.ts` L5) |
| Desktop button "L map"; mobile rail "Map" | Dock may still show a lone "L" in older trees |
| Bus **$3**, and always offered (owner, Dec 5) | Bus **$5**, and only when `busOk` (`store.ts:559–560`) — both are build gaps, §17 |
| Travel confirm first; every method uses a time slot (count: placeholder) | `goHood` runs on the first click and does not advance `save.slot` (`store.ts:527–589`) |
| Game time pauses while the map (and the other hud-panels) is open (owner, Dec 5) | The build only advances time by explicit actions |
| L stations are nodes in the city | `ride` loads `scene: "train"` — gap against the Nov 7 scene rule, not an owner question |
| Waking HUD minimap | None (dungeon only, `overlay.tsx:1640`) |
| Fog by neighborhood, persisted as `walkedCollectors` | Not on the L map; Save has dungeon `explored` only (`types.ts:181`) |
| Icon key, no dream mark | No pin legend; no dream mark (this part already matches L486) |
| Waking Map key is **M** only; modifiers never open it | `overlay.tsx:1526` binds M or L with no modifier check |
| Dungeon M = minimap sheet, L = stairs | Both keys open map mode; the panel shows floor-exit copy (grid-combat G14) |

---

## 14. Closed owner questions (Dec 5, 2026)

OPEN-1–7, 9, 10, and 13 are closed. The rulings, the exact owner quote, and the "defaults are fine" / first-option offer are in **Owner decisions, Dec 5, 2026** (above). Bus $3 vs the live $5, "stations live in the city" as a scene rule, and the dungeon minimap itself were never owner questions for this pack.

Later work, still not on that list: a house / interior floorplan minimap (former OPEN-12); a zoom-2 mock; supporting zoom-1 labels (Map Hierarchy L171).

Source conflict already followed, not reopened: Map Hierarchy L23 (dream gate in the zoom 0 icon set) vs L486 (dream mark withheld). This pack follows L486, as in hud-panels.md §5 and findings-act1.md #15.

---

## 15. Mocks (v0.2)

Sources in `mocks/src/` (`*.tpl.html` → `build.py` → PNG). Stand-in art is `public/art/districts/*.jpg`. Each PNG has a citation strip. Rebuild: `python3 mocks/src/build.py city-map district-map minimap`.

| PNG | Size | What it shows |
|---|---|---|
| `city-map-desktop.png` | 1920×1080 | Zoom 0 in the panel shell. South · Bronzeville selected (bungalow, you-are-here). Both home stations; player picks; L is free. Taxi formula and time-slot placeholder. Locked sides at full opacity with live `closed` reasons. Southwest not a destination. Stand-in art, default accepted Dec 5. |
| `city-map-mobile.png` | 390×844 | The same state as a full-screen sheet. 280 px pannable map. 44 px travel row includes both home-station L buttons and Taxi. 16 pt in-game type. Scrollable nine-side list with a clipped next card. Safe-area insets. |
| `district-map-desktop.png` | 1920×1080 | Zoom 1, South Side, Map Hierarchy unique hubs. Armour Square north of 35th. Both stations; player picks. Bronzeville only cleared on Day 1. Travel confirm (L free, taxi formula, time-slot placeholder). |
| `district-map-mobile.png` | 390×844 | Zoom 1 + travel confirm on the phone. Tab bar. 44 px actions, 16 pt type, safe-area insets, both stations. |
| `minimap-desktop.png` | 1920×1080 | Waking HUD (Day 1 morning, Bronzeville, $40) with the 200 px north-up, one-neighborhood inset. Live objective, weather, and slot cost 6. Map ⤢ is 44 px. |
| `minimap-mobile.png` | 390×844 | Mobile HUD with the 112 px north-up inset above the stick, Bronzeville label, 44 px Map ⤢ and Pass hour, clear of the right rail. |

---

## 16. Next steps

1. Owner decisions of Dec 5, 2026 are recorded in this v0.2. Game Master already approved the v0.1a pack for those questions.
2. Bug Triage is not asked to ship the panel until a later approved revision. The live-tree gaps in §17 can be batched with that map work.

---

## 17. Build handoff (live tree `/workspace/wcd-rc7-city-fix3`)

These are the live-tree changes this pack is asking for. **No game code was edited in this pass.**

| Change | Live cite | Designed |
|---|---|---|
| Bus fare **$3**, not $5 | `store.ts:559` charges 5; the banner at L577–578 says "five-dollar bus" | Canon §6 L211. The owner did not reopen the fare. Also offer the bus **always** (owner, Dec 5): drop the `busOk` gate (`store.ts:560`, `neighborhoods.ts:282–283`). |
| L **ride** should not load the train scene | `store.ts:546–555` sets `scene: "train"` | Stations are in the city (user, Nov 7). Drop Alex at the chosen station in the city. L is free (already $0; owner, Dec 5). The player picks between the two home stations. |
| Waking Map bind is **M only**, and must ignore Ctrl / Cmd / Alt | `overlay.tsx:1526` binds `KeyM` or `KeyL` with no modifier check | save-settings.md §4.3 L174; city-map.md §11 |
| Persist city fog as `walkedCollectors: string[]` | `Save` has only dungeon `explored` (`types.ts:181`) | city-map.md §8.1. Day 1 starts with Bronzeville only (owner, Dec 5). |
| Travel consumes a **time slot**; confirm first | `goHood` (`store.ts:527–589`) does not advance `save.slot` and runs on the first click | Every method uses a time slot (owner, Dec 5). How many slots each method uses is a **placeholder** until a number is set. Nothing moves until Confirm. Game time **pauses** while the map (and the other hud-panels) is open (owner, Dec 5). |
