# Waking HUD, panel shell, Phone, Map, Journal, Relationships

Mocks: `mocks/hud-desktop.png`, `mocks/hud-mobile.png`, `mocks/relationships-desktop.png`, `mocks/relationships-mobile-portrait.png`, `mocks/relationships-mobile-portrait-detail.png`, `mocks/relationships-mobile-landscape.png`, `mocks/relationships-controller.png`.
Bible §1.8: "Waking HUD: time, money, notifications. Dream HUD: health, Dream Energy, objective. … Relationship gallery. Notebook journal. Map. Radial quick menu."

## 1. Desktop HUD at rest
| Zone | Content | Source |
|---|---|---|
| Top-left status card | Day N · slot (icon sun/moon), district, $ with wallet icon, Energy bar **with numeral** "100 / 100", next-slot cost line | Bible L69; logic.ts L164–169; Canon §6 ($40 start) |
| Top-right objective card | objective (18px) + weather line (15px mute-strong) | logic.ts L68–89; content.ts L909–915 |
| Top-center toast region | affinity outcomes ("▲ +10 Riley · Witty"), no-shows, unlocks, phone notifications; `role="status"` | dialogue-wheel.md §7–8 |
| Bottom-center prompt | "E Talk · Mr. Adeyemi"; appears only when something is in reach | logic.ts L547 |
| Bottom-right dock | Phone (P, unread count), L map (M), Journal (J), Bonds (B), Pass hour / Sleep (H), Menu (Esc). Icon + label + key on every button | overlay.tsx L573–623 replaced |
Dialogue mode keeps a slim strip (Day/slot, energy, $) at the top instead of hiding the HUD (finding #11). The wheel / conversation **Log** is bound to **K** on keyboard and **View** on controller (the owner's question-card answer to "Which button should open the conversation log in Windy City Dreams?" (asked Dec 5, 2026; recorded Dec 12, 2026): picked "K on keyboard, View on controller" (reply: "Use K on keyboard and View on controller for the log")). The bind is decided, and the Log screen is specified in [conversation-log.md](conversation-log.md) v0.2 (owner defaults, Dec 19, 2026). It goes to Bug Triage only after Game Master explicitly approves v0.2. This does not change the Map rules: waking Map is M only; in the dungeon, M is the explored-tile sheet and L is stairs.

## 2. Mobile HUD (390×844), decluttered
- **Top**: one card: Day, slot, $, energy numeral + 6px bar, Menu button (44px); objective under it (15px, 2 lines max, tap to expand).
- **Right rail** (thumb-reachable, vertically centered): Phone (badge), Map, Journal, Bonds — 60px icon+label buttons.
- **Bottom-left**: joystick (128px), only on `pointer: coarse`. Setting: swap sides.
- **Bottom-right**: one 112px **context button** whose label is the reachable thing ("Talk · Mr. Adeyemi", "Enter · Basement door", "Sleep" at night); hidden/disabled with nothing in reach. "Pass hour" is a smaller secondary pill above it.
- **Removed from HUD**: Title (→ Pause menu, with confirm), duplicate prompt chip (merged into context button).
Result: 6 equal buttons in 3 rows → 1 primary + 1 secondary + 4 rail icons, all ≥ 44px, none overlapping the joystick's 128px zone.

## 3. Unified panel shell (Phone, Map, Journal, Bonds; later Inventory, Skills)
- Full-screen sheet on mobile, centered 1680×960 frame on desktop, over `--color-scrim`.
- Header: eyebrow (micro), Fraunces title, **tab bar** for the four panels (keys P/M/J/B jump; Q/E or LB/RB cycle), Close (Esc / B).
- `role="dialog" aria-modal="true" aria-labelledby=title`; focus moves to the title on open, Tab is trapped, focus returns to the opener on close; tabs are `role="tablist"`.
- Body: list on the left, detail on the right (desktop); list → push detail (mobile) with Back.
- Game time is paused while any panel is open (owner, Dec 5, 2026; city-map.md). The build lets time pass only by explicit action anyway.
- One scroll container per panel; no nested scrolls.

## 4. Phone (Flirt Frenzy)
List of seven threads: avatar, name, sign, **affinity number**, unread count badge with text ("2 new"). Thread view: chat bubbles; replies use the 7-flavor chip row (OPEN, dialogue-wheel R6) or the authored 2–3 replies until decided. No reply is stat-locked. **No-show texts** land here (dialogue-wheel §7). Empty state before the computer: keep the build's line "The app is still on the basement computer…" (overlay.tsx L219).

## 5. Map (L map)
Full city-map and waking-minimap spec: [city-map.md](city-map.md) (v0.2, 2026-12-05). The short rules in this section still hold. Waking Map is M only. Game time pauses while the panel is open.
Zoom 0 "City map" of the nine sides (Map Hierarchy §1). District cards: image, name/area, travel cost "Bus $3" (Canon §6), time-slot cost, story pins (house, star, pin, rail…, Map Hierarchy §7). Locked district: full-opacity art + lock badge + reason at 14px. **No dream mark on the city map**; it appears only on the pause journal (Map Hierarchy L486). Keyboard: arrows move between cards, Enter travels.

## 6. Relationships panel (NEW, tab "Bonds")
- Left: seven rows (Riley, Amber, Lily, Anya, Jess, Sarah, Olivia; content.ts L30–98): portrait, name, sign · role, a signed affinity number with **no /100 cap**, and a bipolar bar on the documented −500..+500 scale (Canon §6 L190; GDD §7.1(b)). Ticks at −150 (Bad), **0**, **+20**, **+40**, and **+290**. A thumb marks the current value so early-game scores stay visible. Fill goes right of zero when positive and left (brick) when negative.
- Right detail: big portrait, home, signed number, distance to the next unmet gate ("10 to go · 20 opens the home interior"), unlock list with lock or check: **0** second date, **+20** home interior scene, **+40** Act VIII repair scene, **+290** her ending slide (Good band). "What happened" history (scene, event, delta).
- **Range and gates (user decision, Oct 18, 2026, confirmed Nov 1; Canon §6 L190–205; GDD §7.1(b), (i)):** start 0 after the first match; second date ≥ 0, home interior ≥ +20, Act VIII repair ≥ +40; her ending slide is the Good band, ≥ +290 (not TBD). Bad ≤ −150, so the bar must show negatives. Clamp is −500..+500, not 0–100. The 25/50/75/90 and "/ 100" readouts are superseded. The mocks show a SAMPLE after scene 2: Riley +10, everyone else 0.
- Never previews scores. "What happened" lists the player's own past results (scene, flavor or pop-up choice, signed delta with ▲/▼), including no-shows (−15).
- Flags with story weight (e.g. Riley posted video −20, later acts) appear as history lines, not hidden state.
- OPEN: Bible's "Relationship gallery" (CGs) as a sub-tab; romance toggle (Bible L71) hides romance framing but keeps the numbers.

### 6.1 Phone portrait (390 × 844)
Full-screen sheet (panel shell §3). Icon-only tab rail (Phone / L map / Journal / Bonds) with a 44 px Close. The landing view is the seven-row list (name, role, number, bar; rows ≥ 44 pt). A tap (or A, on a paired pad) **pushes** the detail page, which has a 44 px Back control, the same unlock list and "What happened" history as desktop, and Close. Back returns to the list. Production adds `env(safe-area-inset-*)`.

### 6.2 Phone landscape (844 × 390)
Two-pane, like a compact desktop: list on the left, Riley (or the focused row) detail on the right. No push. The short side is still 390 pt. Seven 44 pt rows plus a 44 pt header, a scroll cue, and a citation strip do not all fit, so the list **scrolls on one axis** rather than shrinking below 44 pt. The mock uses **44 pt rows and a 44 pt Close**. A fade at the fold and a "More" chevron cue the overflow (Olivia, and the end of Sarah, sit below the fold in the SAMPLE). The selected row stays in view (Riley, at the top). Production adds `env(safe-area-inset-*)` and keeps the same 44 pt floor.

### 6.3 Controller / keyboard focus
The selected row (the woman whose detail is showing) and the focused row can be the same. Focus uses the style-tokens §5 treatment: 3 px amber ring, 3 px offset, ink halo — not a color-only border. The desktop mouse mock keeps the 2 px amber selected border without the outer ring; the controller mock adds the ring.
| Input | List | Detail | Chrome |
|---|---|---|---|
| Keyboard | ↑/↓ move between the seven rows; the desktop / landscape detail follows | Tab into unlocks / history | P/M/J/B jump tab; Q/E cycle; Esc closes (from the list). On portrait, Enter opens detail; Esc / Back from detail returns to the list. |
| Gamepad | D-pad or left stick move; detail follows on desktop / landscape | A from the list on two-pane layouts moves focus into unlocks / history | LB/RB cycle tabs; B from detail returns to the list; B from the list closes the panel. |

### 6.4 Mocks
| PNG | Size | What it shows |
|---|---|---|
| `relationships-desktop.png` | 1920×1080 | Bonds two-pane, Riley selected at +10 (start 0 + Witty +10). Second date checked (≥ 0); home interior, Act VIII repair and ending slide locked. What happened: Sc 2 Witty ▲ +10, Sc 1 First match 0. Others at 0. Keyboard tab keys. SAMPLE after Sc 2. |
| `relationships-mobile-portrait.png` | 390×844 | Portrait list, Riley selected, "Tap a name". |
| `relationships-mobile-portrait-detail.png` | 390×844 | Pushed Riley detail with Back, unlocks, history. |
| `relationships-mobile-landscape.png` | 844×390 | Two-pane list + Riley detail. 44 pt rows and Close. The list scrolls; a fade and a More chevron cue overflow; Riley (selected) stays in view. |
| `relationships-controller.png` | 1920×1080 | Desktop Bonds as a pad-focus state: Riley has the amber ring + ink halo; LB/RB, A, B glyphs; footer hint "Focus on Riley". |

## 7. Journal (Notebook)
Tabs: Notes (journal entries, newest first), Stats (Canon §10 stats + skill points; replaces the build's +-button list), Dream log (archived floor logs, Canon §11). Bonds moves out into its own tab.

## 8. Pause, Save / Load, and Settings
Specified and mocked in [save-settings.md](save-settings.md) (v0.2; owner decisions Dec 5, 2026). Short reminder:

1. **Pause / Menu** (Esc, Start): Resume · Save · Load · Settings · Journal shortcut · Quit to title (confirm unsaved progress since the last local save time).
2. **Save / Load**: 3 manual slots + 1 autosave row (locked); autosave on day advance and floor checkpoint, one file (cannot skip a mandatory scene, GDD §7.2(e)); each slot shows location, Day, time slot, timestamp, story-scene index, and playtime; overwrite confirm, default focus Cancel. Save schema per dating-affection skill §6 (affinity + meta + log).
3. **Settings**: Text size 100/115/130%; Reduce motion (on if `prefers-reduced-motion`); Color palette Default + high-distinction; Confirm Leave on pop-ups (on by default); Romance framing on/off; Difficulty (story/normal, "easy difficulty" Bible L71); Controls (joystick side, remap keys, gamepad layout view); Audio (master, music, SFX, plus Mute). No Video tab in v1.
4. Still later, not in save-settings.md: Title screen restyle; Level-up card (level-up placement until then: title-results.md §11, RG7); Skill tree (Canon §5); Inventory (grid, Bible L70); Realm-locked state for the basement crack before scene 38.

Level-up text placement (RG7): see [title-results.md](title-results.md) §11. On a normal kill the top banner is the only level-up notice; when Results opens, one level-up block on the card plus the Journal badge.

Conversation Log screen: [conversation-log.md](conversation-log.md) v0.2, with the owner defaults decided Dec 19, 2026. The K / View Log bind goes to Bug Triage with it only after Game Master explicitly approves v0.2.
