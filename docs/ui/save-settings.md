# Pause, Save / Load, and Settings (Windy City Dreams) · v0.2

For: the owner and the Game Master bot (reviewer). WCD only.
Status: v0.2. S1–S7 were closed by the owner on Dec 5, 2026 (see Owner decisions). v0.1a (2026-11-29) had rebased the gap table after Game Master “Needs changes” on v0.1. The pause stub, the −500..+500 affinity clamp, and the current `Save` type already exist in the live tree. The remaining screens in this pack are still a change request for the Grok Build.

These are the three “next screens” from [hud-panels.md](hud-panels.md) §8. This doc is the source for the behaviour; the mocks are sample data.

Sources: hud-panels.md §8; findings-act1.md #9 and #19; Bible L8, L71; GDD.md §7.1(b) L219, §7.1(i), §7.2(e) L451–455, Appendix A.2 (Accessibility) and L99; Canon §6 L190–192; [city-map.md](city-map.md) §8.1 and §13 (`walkedCollectors`), §11 (Map keys); style-tokens.md; dialogue-wheel.md (Leave confirm, Oct 12 Game Master). Build cites are `src/game/…` in `/workspace/wcd-rc7-city-fix3` (identical, for these files, to `wcd-rc7-city-fix2` and `wcd-rc7-house-fix2`). Slot layout follows the non-VN 3-slot pattern in the save-gallery skill; menu graph, confirm dialogs, and `settings.json` follow the menu-suite skill.

Rules, same as the rest of this pack:

- Every number has a source. Sample data in the mocks is still tagged SAMPLE DATA. S1–S7 are closed (Owner decisions, Dec 5, 2026); this doc has no remaining OPEN items.
- Tokens, type, focus, contrast, and reduce-motion behaviour come from [style-tokens.md](style-tokens.md). Desktop text ≥ 18 px, mobile ≥ 16 px. Touch targets ≥ 44 px. Mobile edge-anchored bars use `env(safe-area-inset-*)`.

## 1. Screen graph

Pause is a root (Esc / Start in play, or the HUD Menu button). Back on pause means Resume. Settings, Save, and Load are pushed on top of pause (or opened from the title/main menu: Load and Settings; New Game goes to an empty slot, not a silent overwrite).

The current build already has a pause *stub*: Resume, Notes, Title (`overlay.tsx:1448–1466`). This pack keeps that root and extends the item list (§2).

```
pause  -- Resume / Back / Pause again --> close root, restore time
       -- Save   --> save/load (Save tab)
       -- Load   --> save/load (Load tab)
       -- Settings --> settings (last tab remembered)
       -- Journal --> the existing Journal panel (hud-panels §7); pause stays under it
       -- Quit to title --> destructive confirm, then title
```

At most one confirm modal on top of Save/Load or Quit (menu-suite: at most two modals stacked; these flows only need one). Game time is frozen while pause or any of these screens is open, same rule as the panel shell (hud-panels §3). UI motion runs on unscaled time; reduce-motion is style-tokens §6.

Title / main menu is not restyled here (hud-panels §8 item 4 still lists it as later work). Until it is, Continue loads the newest timestamp across manual and auto slots, and Load opens this Load tab. New Game with any used slot opens the Save tab (empty slot writes at once; a used slot uses the overwrite confirm). The current build’s Start / Continue on a single blob is a build gap (§6 G6).

## 2. Pause

Designed items, in this order, from hud-panels §8: **Resume** (default focus) · **Save** · **Load** · **Settings** · **Journal** (shortcut) · **Quit to title**.

Reconciled with the current stub (`PausePanel` at `overlay.tsx:1448–1466`):

- The stub’s **Notes** is the Journal shortcut (`setMode("journal")` at `:1462`). The designed label is **Journal**, to match hud-panels §7–§8.
- The stub’s **Title** (`toTitle` at `:1463`; also the HUD Title button at `:1756`) becomes **Quit to title**, behind the unsaved-progress confirm. It must not leave the run with no confirm.
- **Save**, **Load**, and **Settings** are new; they are not on the stub.

Other rules:

- Resume, Back, or Pause again closes the root and restores the stored time scale (never blindly restore to 1).
- Quit uses a destructive confirm. If there is unsaved progress, the body is `Unsaved progress since {last local save time} will be lost.` The “9:14 AM” line in hud-panels §8 is an example, not a fixed string.
- Losing focus on desktop or backgrounding on mobile opens pause during play only (not on title, and not if a menu is already open).
- Esc in play already opens this root (`interact.ts:94–102` `escapeKey`; `overlay.tsx:1520–1522`). In a dungeon run, Esc currently only closes panels and does not open pause (`interact.ts:96–98`); designed behaviour is that Pause is available in play in both realms, once the stub is extended.
- Pause is not separately mocked: it is a single column of the existing button style.

## 3. Save / Load

### 3.1 Layout

One screen, two tabs (Save / Load). Shoulder buttons, Q/E, and the tab hits cycle them. Q/E cycle tabs **only while these menus are open**; in play, Q and R stay camera-orbit binds (§4.3). Desktop (1920×1080): list on the left (960 px), detail on the right (592 px preview + facts + actions), and a visible **Back** button in the footer (pointer users cannot rely on the legend alone). Mobile (390×844): the list is the screen; the focused slot’s Load / Delete (or Save) and a 44 px **Back** sit in a bottom bar, inside the safe-area inset.

The list is **3 manual slots + 1 autosave row**. Locked by the owner, Dec 5, 2026 (S1 / C1). That count was the hud-panels §8 proposal and the non-VN default in the save-gallery skill.

Each occupied row shows: slot name (“Autosave”, “Slot 1”…), a 16:9 thumbnail, location or chapter label, day and time-of-day slot, the 1–293 story-scene index and play time (S3; the placeholder header, locked Dec 5, 2026), and the local timestamp. The detail pane repeats those facts plus `game_version` and `save_schema`.

### 3.2 Slot states

| State | How it looks | Load | Save | Delete |
|---|---|---|---|---|
| Occupied | Thumb + facts | Enabled | Overwrite confirm | Delete confirm |
| Empty | Dashed thumb, “Empty” | Disabled, stays visible, reason: “Nothing saved here. On the Save tab, A saves at once.” | Writes at once, no confirm | Hidden / not offered |
| Autosave | Same as occupied, “Newest” or “Read-only” badge | Enabled | Disabled, reason: read-only | Not offered |
| Damaged | Warning badge, no thumb. Main file and backup both failed (save-gallery skill). | Disabled, reason shown | Allowed after the overwrite confirm | Delete confirm |
| Newer schema | “Made by a newer version” | Disabled | Allowed after the overwrite confirm | Delete confirm |

Autosave is one row backed by **one file**. It writes on **day advance** and **floor checkpoint** (S2 / A1, the spec’s placeholder triggers and file count, locked Dec 5, 2026). A sleep skip cannot jump past a mandatory scene (GDD §7.2(e) L451–455; 127 mandatory / 166 skippable on the 293 list). That rule is not reopened. “Day advance” includes a multi-day sleep skip, which is a `day` jump written atomically (§3.4). A floor checkpoint records mid-dungeon progress (`dreamRun.floor`). An autosave mid-scene is fine; an autosave must not be a vehicle for skipping mandatory scenes. The row is read-only and never offers Save or Delete.

A missing or broken thumbnail shows the placeholder; it never blocks a save (save-gallery skill). Sample thumbs in the mocks are existing basement / factory frames, not a live capture.

### 3.3 Confirms

All confirms are the menu-suite destructive confirm: two equal buttons, **default focus on Cancel**, Back / B / Esc = Cancel. That includes overwrite, delete, load-from-pause with unsaved progress, quit, bind conflict (Swap / Cancel), and Reset to defaults.

- **Overwrite** (Save onto a used, damaged, or newer slot): “Overwrite this save?” Body shows the old slot’s label and local time. Desktop and mobile mocks: `save-overwrite-desktop.png`, `save-overwrite-mobile.png`.
- **Delete**: removes the slot file, its `.tmp` / `.bak` fallbacks, and the thumbnail. Not offered on autosave.
- **Load from pause** with unsaved progress: the unsaved-progress confirm, then load.
- **Bind conflict** (§4.3): Swap or Cancel, same pattern, default focus Cancel.

### 3.4 Files and payload

Device-local settings stay in `settings.json` (menu-suite) and are **not** inside a slot. Slot files are one per slot (`slot_1.json`…`slot_3.json`, plus auto files) written only through atomic save I/O (economy-currency-wallet §6). The current web build’s single `localStorage` key is a build gap (§6 G2).

Header fields the menu can read without loading the run (save-gallery skill): `save_schema`, `game_version`, `timestamp_utc` (ISO 8601, stored UTC, shown local), optional `utc_offset_min`, `play_seconds`, `label_key`, `thumbnail`. These are **not** on the current `Save` type; they are new for the slot format (§6 G3).

The run payload must **round-trip the current `Save`** (`types.ts:207–249`, `version: 1 | 2`). Do not invent a second calendar field: `day` is the sleep-skip clock. `calendar.ts:29` derives the calendar from `day` (day 1 = Oct 1, rolling a 365-day year); a week / month / year skip is a `day` jump written atomically with the rest of the slot.

| Need | Current field (`types.ts` in `wcd-rc7-city-fix3`) |
|---|---|
| Affinity, including negatives | `affinity` (`:218`); also `freeAffinity` (`:220`), `ranks` (`:221`), `promises` (`:222`). Range is already −500..+500 (GDD §7.1(b) L219; Canon §6 L190–192; §6 G4). Per the user decision (Oct 18, confirmed Nov 1, 2026), affinity starts at 0 and can fall to −150 or lower, which triggers the Bad ending. Saves must store negative values unchanged, and a load must never clamp them to 0. |
| Ending / skip bookkeeping | `tally` (`:247–248`), including `skippableAttended` (`:201–202`). Mandatory scenes are never listed. |
| Time and sleep skips | `day` + `slot`. Sleep skip writes the new `day`. |
| Scene / location | `scene` (`SceneId`), plus `shop`, `ward`, `drive`, `mark`, `grid` |
| Money, stats, energy | `money`, `energy`, `xp`, `spent`, `bonus` |
| Equipment and inventory | `gear` (`:234`), `bag` (`:235`), `stones`, `dreamCoins`, `dreamStones` |
| Dungeon floor and run | `dreamRun` (`:112–184` has `floor` at `:114`, plus position, HP/DE, flags, log, `explored`, …), `dreamPool`, `soulGate` |
| Combat, flags, journal, phone | `combat`, `flags`, `journal`, `phoneChoices`, `avoidCount` |
| Waking map fog (designed) | City fog / walked collectors is reserved for the L map (`walkedCollectors` in [city-map.md](city-map.md) §8.1; also §13). The live `Save` type only has dungeon `explored` tiles (`types.ts` L181). The slot must grow `walkedCollectors` when the city-map pack lands; do not overload `explored` for the waking map. |

`save_schema` greater than the game’s: show “Made by a newer version”, do not load, overwrite only after confirm. Older schema: migrate on load (the current tree already migrates save v1 → v2 in `store.ts:804–817`); the next save writes the current schema.

The slot header includes the 1–293 story-scene index and play time (S3, locked Dec 5, 2026), as drawn in the mocks (“24 of 293”, “6h 42m”). 293 is the current scene count (user, Oct 18). The current `Save.scene` is a `SceneId` string (for example `basement`) and there is no `play_seconds`; the slot format must add `play_seconds` and a story-scene index to the header. `scene` stays the location key.

### 3.5 Input (Save / Load)

| Action | Keyboard | Gamepad | Touch |
|---|---|---|---|
| Move in the list | ↑ ↓ | D-pad / left stick | Tap a row |
| Move to detail actions (desktop) | → | D-pad → | The bottom bar is always the focused slot |
| Load, or Save on an empty slot | Enter | A | Load / Save button (≥ 44 px) |
| Delete | Del | X | Delete (≥ 44 px) |
| Back | Esc, or the visible Back button | B | Back button (≥ 44 px) |
| Swap Save / Load | Q / E (menus only) | LB / RB | Tabs |

Focus order in the Load mocks: 1 Autosave, 2–4 manual slots, 5 Load (or Save), 6 Delete, 7 Back. Disabled actions are skipped. On the overwrite modal, focus is Cancel then Overwrite only.

## 4. Settings

Four tabs: **Accessibility**, **Gameplay**, **Controls**, **Audio**. Last tab is remembered for the session. LB / RB (or Q/E, menus only) cycle tabs. Rows apply **live** (menu-suite: audio, gameplay, and accessibility apply immediately). There is **no Video tab in v1** (S7, locked Dec 5, 2026).

`settings.json` is device-local, loaded before the title draws, written atomically, and is not part of a save slot and not part of `account.json`. A missing or broken file falls back to defaults; unknown keys are ignored.

A visible **Back** button is on every Settings screen, desktop and mobile (44 px on touch).

Controls-on-touch (listen state, bind conflict, full remap table) is **not** mocked here. The pad/keyboard Controls mock is not the phone map. The phone-relevant Controls row is **Joystick side** (§4.3). A touch remap UI can be added later without moving the other tabs.

### 4.1 Accessibility (Bible L71)

| Row | Control | Default | Source |
|---|---|---|---|
| Text size | 100 / 115 / 130% | 100% | Bible L71 “text scale”. Locked at the three hud-panels §8 steps (S4 / T1, Dec 5, 2026). Layouts must still work at 130%. |
| Reduce motion | On / Off | On if `prefers-reduced-motion` | Bible L71; behaviour is already locked in style-tokens §6 (no scale / glitch / pulse; bars jump; toasts fade 120 ms; no camera shake). The in-game toggle and the system preference both apply; either one on is enough. The whole row is the touch target, not only the 36 px track. |
| Color palette | Selector | Default | Bible L71 “color-blind palettes”. Locked as **Default** + **high-distinction** (S5 / P1, Dec 5, 2026; hud-panels §8). Default is the already CVD-tuned token set (style-tokens §2.1). Colour is never the only signal. |

`settings-desktop.png` shows this tab focused, with Gameplay and Audio also visible so every non-Controls row is in one review image (including Mute). `settings-mobile.png` is the Accessibility tab only.

### 4.2 Gameplay

| Row | Control | Default | Source |
|---|---|---|---|
| Confirm Leave | On / Off | On | Game Master, Oct 12 (Leave asks for confirmation). hud-panels §8. |
| Romance framing | On / Off | On | Bible L71. Off hides romance framing and keeps the numbers (hud-panels §6). |
| Difficulty | Story / Normal | Normal | Story is the Bible’s “easy difficulty” (L71). The value is a profile id. It does not rewrite move data, item data, or prices. |

### 4.3 Controls

`settings-controls-desktop.png`. Columns: action, keyboard, gamepad. A device tab can swap the visible bind column on a handheld.

- **Joystick side:** Left / Right, default Left, matching the mobile HUD (hud-panels §2; findings #19). The joystick itself already keys off `pointer: coarse` only (`touch.ts:9` `TOUCH_QUERY`); window width no longer counts. The remaining gap is the missing side-swap setting (§6 G7).
- Rebinding uses the input skill’s API; this screen only starts a listen, draws the live glyph, and shows a conflict. Pause and UI navigation (Back, tab cycle, list move) **cannot be rebound** and show a locked bind.
- Listen state: “Press a button. Esc or Start cancels.”
- Conflict: highlight both bindings, then the same Cancel-default confirm as overwrite (§3.3), offering Swap or Cancel. The mock uses a *rebind* of Phone onto E, which conflicts with Interact — not Bonds vs menu Back. **Bonds vs Back is not a default conflict:** Back is only active in menus; a Bonds bind (if added) is only active in play. The Bonds panel’s own B-for-Close is the same contextual reading.
- Reset to defaults is a destructive confirm, same pattern.
- **Modifier rule:** Phone, Journal, and Map binds must ignore the key when Ctrl, Cmd (`metaKey`), or Alt is held. The live overlay has no such check (`overlay.tsx:1526–1528`), so Ctrl+L / Cmd+L, Ctrl+J, and Ctrl+P still open those panels. That is a build gap (§6 G7).
- **Q/E vs camera:** Q/E cycle Settings and Save/Load tabs only while these menus are open. In play, **Q and R orbit the camera** (`world.tsx:712–713`).
- **Wheel Log is not L.** `KeyL` is not a free key: the live overlay binds it with M to open the map (`overlay.tsx:1526`). **Decided** (the owner's question-card answer to "Which button should open the conversation log in Windy City Dreams?" (asked Dec 5, 2026; recorded Dec 12, 2026): picked "K on keyboard, View on controller" (reply: "Use K on keyboard and View on controller for the log"); also covered by the defaults card, owner's question-card answer recorded Dec 12, 2026 (asked Dec 5): picked "Yes, use the defaults"), see dialogue-wheel.md §4 and §14 and [conversation-log.md](conversation-log.md) v0.2: keyboard `K`, gamepad **View** (Xbox View / PlayStation Create; Select on older pads). Start stays Pause. This does not clash with A, B, LB/RB, stick, or D-pad. In-panel B remains Close / Back on Bonds (contextual, not a default bind conflict).

Default / live map (cite the current tree; hud-panels proposals are labelled as such):

| Action | Keyboard | Gamepad | Notes |
|---|---|---|---|
| Move | W A S D | L-stick | Live (`input.ts`). |
| Orbit camera | Q / R | Right stick | Live (`world.tsx:712–713`). Menus do not steal this in play. |
| Crouch | C (`KeyC`) | (pad bind TBD) | Live locomotion uses `KeyC`. This snapshot’s keyboard map does not list it; touch crouch is hold Move (`input.ts:8–9`, `gait.crouch`). Include it in the table so a rebind cannot land on C by accident. |
| Run | Shift | (pad bind TBD) | Live (`input.ts:182–183` `shiftRunHeld()`; `world.tsx` ORs it into the run check). Touch run is a separate gait toggle. |
| Interact / Talk | E | A | Live (`input.ts` KeyE). |
| Pause / Menu | Esc | Start | Live (`escapeKey`). **Reserved, cannot rebind.** |
| Phone | P | X (proposal) | Live (`overlay.tsx:1528`). Must ignore modifiers. |
| Map (waking) | **M** only | Y (proposal) | Designed: waking Map is **M** only, matching [city-map.md](city-map.md) v0.2 §11 and hud-panels.md §1. L is not a waking map key. Must ignore Ctrl/Cmd/Alt. The live overlay also binds L with no modifier check (`overlay.tsx:1526`) — build gap. If L is ever added as a second waking Map bind, it uses the same modifier rule. |
| Map (dungeon) | M = explored-tile sheet; L = stairs | — | [grid-combat.md](grid-combat.md) §6 and city-map.md §11. These are not the waking Map action. Live “both keys open map mode” is grid-combat G14. |
| Journal | J | LB (proposal) | Live (`overlay.tsx:1527`). Must ignore modifiers. |
| Bonds | B (proposal) | RB (proposal) | **Proposed** in hud-panels §2; **not** bound in the current overlay. Contextual with menu Back; not a default Swap/Cancel conflict. |
| Pass hour / Sleep | H (proposal) | L3 (proposal) | **Proposed** in hud-panels §2. Live Pass hour is a HUD button (`overlay.tsx:1748`), not a key. |
| Wheel / conversation Log | **K** | **View** | **Decided** (Log card, owner's question-card answer recorded Dec 12, 2026 (asked Dec 5): picked "K on keyboard, View on controller"). Log screen specified in [conversation-log.md](conversation-log.md) v0.2 (owner defaults, Dec 19, 2026); goes to Bug Triage only after Game Master explicitly approves v0.2. Not L: L is not free (see the note above). Start stays Pause. Does not clash with M (waking Map only; dungeon M = explored-tile sheet, L = stairs), J or P. |

### 4.4 Audio

Sliders 0–100, step 5, value shown as text. The bus set is **Master, Music, SFX** only (S6 / B1, Dec 5, 2026; hud-panels §8). **Mute** is a separate On/Off flag, drawn as its own row, and must not zero the stored slider values (menu-suite). Voice, UI, and Ambience are out of v1.

On a touch Settings Audio tab (not mocked here), the slider *hit target* is at least 44 px, not only the visual thumb.

## 5. Readability

- Type and contrast follow style-tokens. Body text uses `paper` or `mute-strong`, never `mute` on `panel` or `brick` as text. Danger text and outlines use `brick-hi`; solid danger fills use ink on `brick-hi`.
- Focus is the amber ring in style-tokens §5 (3 px, offset 2, ink halo 5), plus the numbered badges in the mocks (review aid, not a shipping widget).
- Disabled and empty slots use a dashed rim and a text reason, not colour alone. Damaged, newer-schema, and conflict use the warning icon plus text.
- Reduce motion: these screens swap instantly or cross-fade in 120 ms; no list-slide, no button scale. On touch, the whole Reduce motion row is the target.
- Mobile shells and bottom bars use `env(safe-area-inset-*)` on every edge-anchored edge (style-tokens §4). The mocks pad `max(12px, env(…))` and leave a visible inset so a notched device does not hide Back or the cite.

## 6. Gaps vs build

Build cites are `/workspace/wcd-rc7-city-fix3/src/game/…`. This is the current Act I/II rc7 tree (same `types.ts` / `overlay.tsx` / `store.ts` / `input.ts` as `wcd-rc7-city-fix2` and `wcd-rc7-house-fix2`). It is **not** the older snapshot in `research/other-game/src` that v0.1 cited. Rows marked **Build bug** are rules the build gets wrong. The others are UI work the build has not done yet. Game Master routes bugs to Bug Triage; this spec does not send them.

| # | Rule (canon / this pack) | Build today (`wcd-rc7-city-fix3`) | What the UI needs |
|---|---|---|---|
| G1 | Pause root with Resume, Save, Load, Settings, Journal, and Quit to title with a confirm (hud-panels §8) | A **stub** already exists, not a missing pause. `Mode` includes `"pause"` (`types.ts:31`). Esc in play opens it (`interact.ts:94–102`; `overlay.tsx:1520–1522`). `PausePanel` (`overlay.tsx:1448–1466`) has Resume, Notes (journal), and Title. There are no Save, Load, or Settings. Title leaves with no confirm (`toTitle` at `:1463` and the HUD Title button at `:1756`). In a dungeon run, Esc only closes panels (`interact.ts:96–98`). | Keep the stub as the root. Add Save / Load / Settings. Relabel Notes → Journal. Turn Title into Quit to title with the unsaved-progress confirm. Open pause from Esc in the dungeon as well. |
| G2 | 3 manual slots + 1 autosave file, visible feedback, overwrite / delete confirms (S1, S2) | One `localStorage` blob named `wcd-save-v1` (`store.ts:804`), `version: SAVE_VERSION` (2), with migrate + `partialize` still a single `save` (`store.ts:804–817`). No slot files, no thumbs, no timestamps in a menu, no autosave, no confirms. | One file per manual slot plus one autosave file, atomic write/read, the list and confirms in §3. Autosave fires on day advance and floor checkpoint. |
| G3 | Slot header fields, including story-scene index and play time (S3), + a full round-trip of the current `Save` (§3.4) | `Save` is `types.ts:207–249`, `version: 1 | 2`, and already holds `gear`, `bag`, `dreamRun`, `tally`, `ranks`, `promises`, and the rest of the table in §3.4. It has no `timestamp_utc`, `play_seconds`, story-scene index, or thumbnail. Neighborhood fog `walkedCollectors` (city-map.md §8.1, §13) is not on `Save`; only `dreamRun.explored` (`types.ts` L181) exists. | Add the header fields for the menu, including `play_seconds` and a 1–293 story-scene index. Persist every current `Save` field, including `dreamRun.floor` and `day`. Add `walkedCollectors` when the city-map pack lands. |
| G4 | **Closed against the current rc7 tree.** Affinity starts at 0, range −500..+500, and legal negatives are kept (Bad ending at −150 or lower; user decision Oct 18 / Nov 1, 2026). The cap is locked by GDD §7.1(b) L219 and Canon §6 L190–192, not TBD. This overrides older 0–100 text and findings-act1.md #23 (the −20..100 snapshot). | Already matches in `/workspace/wcd-rc7-city-fix3` (identical `affinity.ts` in `wcd-rc7-city-fix2`): `clampAffinity` at `affinity.ts:42–44` is −500..+500 (`endings.data.ts:15` `AFFINITY_RANGE`), `START_AFFINITY = 0` (`endings.data.ts:19`); `logic.ts` applies it on writes (e.g. `:782`); the Bonds bar is `value={affinity - AFFINITY_RANGE.min}` over the full span (`overlay.tsx:963–965`); save v2 at `store.ts:804–817` migrates Grok v1 once and does not move legal negatives to 0. | Already matches. Do not clamp to 0–100. Do not migrate legal negatives to 0. Do not send a “set the cap” bug. Signed numerals and the bipolar bar are in hud-panels.md §6. The remaining UI work is to persist negatives unchanged in the new slot format. |
| G5 | Settings in §4 (Bible L71; GDD Appendix A.2 Accessibility: “None”; S4–S7) | No text scale, reduce motion, palette, romance toggle, Story / Normal difficulty, bind screen, Mute, or volume sliders. | `settings.json` and the four tabs (no Video tab), including 100/115/130% text, Default + high-distinction, Master/Music/SFX, and a drawn Mute row. |
| G6 | Continue = newest timestamp; Load opens slots; New Game does not silently overwrite | Title has Start and, if `started`, Continue (`overlay.tsx:290–340`). `newGame` writes `freshSave()` over the persisted save (`store.ts:299–311`). | Continue / Load / New Game as in §1. |
| G7 | Gamepad glyphs, remaps, modifier-safe panel binds, joystick side-swap (§4.3) | No Gamepad API and no remap UI. The joystick already uses `pointer: coarse` only (`touch.ts:9`); the missing piece of findings #19 is the side-swap setting. Panel keys M/L, J, and P have no `ctrlKey` / `metaKey` / `altKey` check (`overlay.tsx:1526–1528`). Waking Map is designed as M only (city-map.md §11); the live bind also treats L as Map. | The Controls tab; side-swap; ignore modifiers on panel binds; waking Map = M only; dungeon M / L as in §4.3. |
| G8 | Platform path for shipping slots | GDD.md L99: the current build saves in browser `localStorage`. Persist is `store.ts:804`. Bible L8 is PC first, then PS5, then mobile. | Slot files in the platform persistent path when the shipping client exists; `settings.json` stays device-local. This doc does not pick the engine. |

## 7. Owner decisions, Dec 5, 2026

The owner answered on Dec 5, 2026, at 4:11 PM CT (America/Chicago). The offer on the table was that a reply like “defaults are fine” would take the first option on each question, or the spec’s placeholder where a question had no options.

Exact reply:

> Yes the defaults are fine and yes you can keep busy with those other assignments

S1–S7 are closed. None of these reopens GDD §7.2(e).

| ID | Decision |
|---|---|
| **S1** | **C1.** 3 manual slots + 1 autosave row. Locked. |
| **S2** | **A1**, the spec’s placeholder triggers and file count: autosave on day advance and floor checkpoint, one file behind the row. A sleep skip still cannot jump past a mandatory scene (GDD §7.2(e) L451–455; 127 mandatory / 166 skippable on the 293 list). “Day advance” includes a multi-day sleep skip (`day` jump). This rule is not reopened. |
| **S3** | The placeholder slot header as drawn: location, day, time slot, local timestamp, plus the 1–293 story-scene index and play time (mocks: “24 of 293”, “6h 42m”). 293 is the current scene count (user, Oct 18). |
| **S4** | **T1.** Text size 100 / 115 / 130%. Layouts must still work at 130%. |
| **S5** | **P1.** Two palettes: Default (the current CVD-tuned tokens, style-tokens §2.1) and high-distinction. Colour is never the only signal. |
| **S6** | **B1.** Master, Music, and SFX only. Mute stays a separate flag and must not zero the sliders. Voice / UI / Ambience are out of v1. |
| **S7** | No Video tab in v1. |

## 8. Mocks (v0.2)

Sources in `mocks/src/`: `ss.css`, `ss.js`, `gen_ss.py` (writes `*.tpl.html`), then `build.py`. Desktop 1920×1080, mobile 390×844. Sample data only. OPEN chips are removed; S1–S7 are closed.

| PNG | What it shows |
|---|---|
| `mocks/save-load-desktop.png` | Load tab: autosave (newest, Floor 2), Slot 1 focused (basement, Day 3 evening), Slot 2 damaged, Slot 3 **newer schema**. Detail for Slot 1, including scene 24 of 293 and 6h 42m. Visible Back (focus 7). |
| `mocks/save-load-mobile.png` | Autosave, Slot 1, damaged, **empty**. 44 px Load / Delete / Back, safe-area inset. |
| `mocks/save-overwrite-desktop.png` | Save tab, Slot 1 chosen, destructive overwrite confirm, default focus Cancel. Autosave is read-only. Visible Back in the chrome under the scrim. |
| `mocks/save-overwrite-mobile.png` | The same confirm on the phone: two equal 44 px buttons, Cancel focused, safe-area inset. |
| `mocks/settings-desktop.png` | Accessibility focused (text size 115%, reduce motion on, Default palette) plus Gameplay and Audio so every non-Controls row is visible, including **Mute**. Visible Back. Apply live. |
| `mocks/settings-controls-desktop.png` | Controls tab: joystick side; Move, orbit Q/R, crouch C, run Shift, Interact, locked Pause, Phone, waking Map M, dungeon M/L note, Journal; a Phone→E conflict with Interact (Cancel-default confirm). Visible Back. |
| `mocks/settings-mobile.png` | Accessibility tab, 2×2 tab grid, 115% preview, 44 px Back, safe-area inset. Controls-on-touch is deferred (§4). |

## 9. Build handoff (Grok Build, `/workspace/wcd-rc7-city-fix3`)

Changes for the live Act I/II tree. Paths are `src/game/…`. This is a change request, not a patch. Do not edit this tree from the UI pack. Do not reopen the affinity cap (G4; findings-act1.md #23 is stale) or GDD §7.2(e).

### Pause

Start from the existing stub, do not replace it. `Mode` already includes `"pause"` (`types.ts:31`). Esc in waking play already opens it (`interact.ts:94–102` `escapeKey`; `overlay.tsx:1520–1522`). `PausePanel` (`overlay.tsx:1448–1466`) is Resume, Notes, Title.

- Keep that root and the Resume item.
- Add **Save**, **Load**, and **Settings** (push the screens in §3 and §4).
- Relabel **Notes** to **Journal** (it already calls `setMode("journal")` at `:1462`).
- Turn **Title** into **Quit to title** with the unsaved-progress confirm. Today `toTitle` at `:1463` and the HUD Title button at `:1756` leave with no confirm.
- In a dungeon run, Esc should also open pause once panels are closed. Today it only calls `closePanels()` (`interact.ts:96–98`).

### Save / Load

Replace the single blob with the locked 3+1 list.

- Persist today is one `localStorage` key `wcd-save-v1` (`store.ts:804–817`), `SAVE_VERSION` 2, `partialize` = `{ save }`. Split this into `slot_1.json`…`slot_3.json` plus one autosave file, written atomically (economy-currency-wallet §6). Keep the v1→v2 migrate for each slot.
- Autosave writes on day advance and floor checkpoint, one file (S2). A day advance includes a multi-day sleep skip (`day` in `types.ts`; `calendar.ts:29`). A floor checkpoint records `dreamRun.floor` (`types.ts:114`). Never use autosave to jump past a mandatory scene (GDD §7.2(e) L451–455). The row is read-only (no Save, no Delete).
- Round-trip the current `Save` (`types.ts:207–249`), including `affinity` (negatives unchanged, never clamp to 0), `gear`, `bag`, `tally`, `dreamRun` (including `floor` and `explored`), and `day` as the sleep-skip clock. Add `walkedCollectors` when the city-map pack lands (city-map.md §8.1); do not overload `explored`.
- Add menu header fields the list can read without loading the run: `save_schema`, `game_version`, `timestamp_utc`, optional `utc_offset_min`, `play_seconds`, story-scene index (1–293), `label_key`, `thumbnail` (S3). `Save.scene` stays a `SceneId`.
- Slot states and confirms as in §3.2–§3.3 (empty, damaged, newer schema, overwrite / delete / unsaved-load; default focus Cancel).
- Title / Continue / New Game (G6): Continue loads the newest timestamp across manual and auto slots. Load opens this tab. `newGame` today writes `freshSave()` over the single blob (`store.ts:299–311`); it must not silently overwrite a used slot.

### Settings

There is no settings UI or `settings.json` yet (G5). Bible L71; GDD Appendix A.2 Accessibility is “None”.

- Add device-local `settings.json`, loaded before the title draws, written atomically, not part of a slot.
- Four tabs only: Accessibility, Gameplay, Controls, Audio. **No Video tab** (S7). Last tab remembered for the session. Rows apply live. Visible Back on every screen, 44 px on touch.
- Accessibility: text size **100 / 115 / 130%** (S4); Reduce motion (on if `prefers-reduced-motion`; style-tokens §6); palette **Default** + **high-distinction** (S5). Colour is never the only signal. Layouts must still work at 130%.
- Gameplay: Confirm Leave (default on), Romance framing, Difficulty Story / Normal.
- Controls: joystick side-swap (the stick itself already keys off `pointer: coarse` only, `touch.ts:9`); remap with listen and a Cancel-default conflict confirm; Pause and UI navigation locked. Ignore Ctrl / Cmd / Alt on Phone, Journal, and Map (`overlay.tsx:1526–1528` currently has no modifier check — build bug). Waking Map is **M** only; dungeon M is the explored-tile sheet and L is stairs (§4.3). Q/E cycle tabs only while these menus are open; in play, Q/R stay camera orbit (`world.tsx:712–713`).
- Audio: **Master, Music, SFX** only (S6), plus a Mute flag that does not zero the stored slider values.

### Shared (do not regress)

- Affinity is already −500..+500 starting at 0 (`affinity.ts:42–44`; `endings.data.ts:15,19`; Bonds bar `overlay.tsx:963–965`). Do not send a cap change and do not clamp legal negatives to 0 on load.
- Platform path for shipping slot files is G8 (GDD.md L99; persist is `store.ts:804`). `settings.json` stays device-local. This doc does not pick the engine.

## 10. Next steps

- This pack is a change request for the Grok Build (§9). findings #9 is partly done (the stub exists); #19 is partly done (pointer: coarse).
- Do not reopen GDD §7.2(e) or the affinity cap (findings #23 is stale against this tree).
