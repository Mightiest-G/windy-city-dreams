# Conversation Log screen (Windy City Dreams) · v0.2

For: the owner and the Game Master bot (reviewer). Windy City Dreams only.
Status: **v0.2, 2026-12-19.** OPEN-L1 to OPEN-L8 are closed on option 1, the marked (default), by the owner's question-card answer to "Go with these defaults for the Windy City Dreams conversation log?" (Dec 19, 2026): picked "Yes, use the defaults" (reply: "Yes, use the defaults for the conversation log") (§7). Ready for Game Master review. §9 is the build handoff; it goes to Bug Triage only after Game Master explicitly approves v0.2. Nothing here is built, and no game code was changed.

Why this doc exists: the owner decided the Log bind, **K** on keyboard and **View** on controller (the owner's question-card answer to "Which button should open the conversation log in Windy City Dreams?" (asked Dec 5, 2026; recorded Dec 12, 2026): picked "K on keyboard, View on controller" (reply: "Use K on keyboard and View on controller for the log")). Game Master then blocked the bind because no doc defined the Log screen (contents, close and Back, pausing, history size, layout, mock). This spec defines it. The owner has now answered the OPEN-L items (v0.2). **The K / View bind and the Log screen go to Bug Triage only after Game Master explicitly approves v0.2.**

Sources: [dialogue-wheel.md](dialogue-wheel.md) §4, §12, §14; [hud-panels.md](hud-panels.md) §1; [save-settings.md](save-settings.md) §4.3; [style-tokens.md](style-tokens.md); `docs/WCD_291_Scene_Dialogue_Assignment_v2_scored.txt` (v2); `docs/WCD_Scene_List_293.txt`. Build cites are `src/game/…` in `/workspace/wcd-rc7-city-fix3` (`BUILD_TAG` `rc7-city-fix3`). The newer title / results tree `/workspace/tsim_new` (`rc7-title-results`) was also checked for dialogue history.

## 1. What the build has today

- Dialogue is one line at a time. `Dialogue()` (`overlay.tsx:544` in city-fix3; `overlay.tsx:504` in tsim_new) reads the current `node`, draws `line.speaker` and `line.text`, then either the flavor wheel (`line.wheel`) or the authored choice buttons (`overlay.tsx:553–570`).
- `advanceLine` moves to `line.next` or ends dialogue (`store.ts:339–353` in city-fix3; `store.ts:391` in tsim_new). `pickChoice` runs an authored choice (`store.ts:355–365` in city-fix3; `store.ts:407` in tsim_new). `pickFlavor` scores a wheel pick and shows the affinity toast (`toastFor`, `dialogue.ts:105–113`, e.g. "▲ +10 Riley · Witty").
- **No history is kept.** There is no backlog or dialogue-history field in `store.ts`, `overlay.tsx` or `types.ts` in either tree. Only the current node is stored (`store.ts:189`).
- There is no auto-forward and no text timer: lines change only on a press.
- `KeyK` is not bound anywhere. `KeyM` and `KeyL` open the map in city-fix3 (`overlay.tsx:1526`). In tsim_new the map key goes through `mapKeyOpens` (`overlay.tsx:1506`; `city-map.ts:62–68`): waking Map is M only and ignores Ctrl/Cmd/Alt, and K never opens the map.

So the Log needs a new in-memory history list, filled when a line is shown and when a choice or flavor is picked.

## 2. Screen flow

```mermaid
flowchart TD
  D[Dialogue: line or wheel showing] -- K / View / click or tap Log --> L[Conversation log opens<br/>newest line at the bottom]
  L -- K / View again --> D
  L -- Esc / B / Close button --> D
  L -- Up / Down, wheel, swipe --> L
  D -- dialogue ends --> P[Play]
```

The log returns to exactly the dialogue state it was opened from: the same line, the same wheel focus, and any pending pop-up left as it was.

## 3. What the log shows

Oldest at the top, newest at the bottom. It opens scrolled to the bottom.

1. **Scene header** before the first line of each scene: "Scene 2 · Act I · Abandoned theater · Riley's ghost hunt". Scene number, act, place and title come from `WCD_Scene_List_293.txt`. Lines outside a numbered scene use the place name only.
2. **Spoken line**: the speaker name (amber, 22 px desktop / 17 px phone) and the line text (22 px / 18 px). Alex's own lines use the same layout with the name in paper color and a small person icon, so the speaker is not told by color alone. A line with no speaker is shown in italics with the label "Narration".
3. **Player choice**: an indented row "You chose · {choice label}". For a wheel pick it also shows the flavor as an icon + label chip (e.g. Witty) and the outcome label the flavor played (`wheel.outcome`, `content.ts:358–363`).
4. **Affinity delta** on a past choice (L4, decided): the same text as the toast, with an arrow and sign ("▲ +10 Riley", "▼ −10 Riley"), so it is not color-only. A 0 shows "0 Riley".
5. Portraits are not repeated per line. The speaker name identifies the speaker, with no portraits (L7, decided).
6. **Empty state** (no lines yet): "Nothing has been said yet."
7. Header: the title "Conversation log", a "Dialogue paused" chip while it is open (L1, decided), and a Close button.

The dream run log (last 6 lines) and the Results "Review log" are separate and are not part of this screen.

## 4. Layout

- **Desktop 1920×1080** (`mocks/conversation-log-desktop.png`): a centered panel 1200×940 over the dimmed dialogue (72% ink), with the dialogue card faintly visible behind. Header, scrolling list, and footer hints: ↑ ↓ Scroll · K Close · Esc Close, plus "Newest line at the bottom · dialogue waits until you close the log". A scrollbar on the right and a top fade show older lines above.
- **Phone portrait 390×844** (`mocks/conversation-log-mobile.png`): full screen inside the safe area (44 pt top and 20 pt bottom insets drawn). Header with the title (drawn as "Log", accessible name "Conversation log"), the "Paused" chip and a 48 pt Close button. The list scrolls by swipe and is shown at the newest line. Footer: "Swipe or drag to scroll" and "Newest at the bottom · dialogue waits until you close".
- **Phone landscape 844×390**: same as portrait, full screen, with 24 pt side padding. Not mocked in v0.2.
- Text ≥ 18 px desktop, ≥ 16 pt phone. Contrast ≥ 4.5:1. Touch targets ≥ 44 pt.

## 5. Input, focus and Back

| Input | Open | In the log |
|---|---|---|
| Keyboard | **K** during dialogue | ↑ / ↓ scroll one line, PgUp / PgDn one page, Home / End to top / bottom. **K** closes (toggle). **Esc** closes. Enter and Space do nothing, so a mash cannot advance the hidden line. |
| Gamepad | **View** during dialogue | D-pad ↑ / ↓ or right stick scroll. **View** closes (toggle). **B** closes. A does nothing. |
| Mouse | Click the Log button in the dialogue chrome (the wheel mocks already draw "Log K") | Wheel scrolls. Click Close. |
| Touch | Tap the Log button, at least 44 pt, top right of the dialogue chrome (L6, decided) | Swipe or drag scrolls. Tap Close (48 pt). |

- Opening moves focus to the log (`role="dialog"`, `aria-modal="true"`, labelled "Conversation log"). Closing returns focus to where it was.
- Esc / B in the log **only close the log**. They do not open Pause. After closing, Esc / B behave as they do in dialogue today.
- Start still opens Pause from the log. The log is not open outside dialogue (L5, decided), so K and View do nothing in play.
- Note on current behaviour: in both trees Esc during dialogue does not open Pause. `escapeKey()` sends any mode other than play or title to `closePanels()` (`interact.ts:94–103`), and `closePanels()` ends the dialogue (`store.ts:480–483` in tsim_new) unless a wheel or pop-up is open. While the log is open, Esc must be caught before that handler.
- While the log is open, the map keys (M, and L in the waking city) do nothing.
- K ignores Ctrl/Cmd/Alt, the same rule as the other waking keys.

## 6. Pause behaviour

There is no auto-forward today, so "pause" means: while the log is open, dialogue cannot advance, a flavor or choice cannot be picked, and the optional affinity pop-up cannot be answered. Decided (L1): opening the log pauses dialogue this way, and the header shows "Dialogue paused".

## 7. Design choices (owner) · closed in v0.2

All eight are closed on option 1, the marked (default), by the owner's question-card answer to "Go with these defaults for the Windy City Dreams conversation log?" (Dec 19, 2026): picked "Yes, use the defaults" (reply: "Yes, use the defaults for the conversation log").

| # | Question | Decided (option 1, default) | Not chosen |
|---|---|---|---|
| **L1** | Does opening the log pause dialogue? | **Yes.** Dialogue waits until the log closes, and the header shows "Dialogue paused". | No pause. |
| **L2** | How much history is kept? | **The last 200 lines and choices**, oldest dropped first. | Whole playthrough; current scene only. |
| **L3** | Is the history saved? | **No.** Session only, in memory, not in the save file. Loading a save or returning to the title starts an empty log. | Saved with the slot. |
| **L4** | Do past choices show their affinity delta? | **Yes**, as the toast text ("▲ +10 Riley"), with arrow and sign. | Choice and flavor only. |
| **L5** | Where can the log be opened? | **Only during dialogue.** | Also during play. |
| **L6** | How does touch open the log? | **A "Log" button of at least 44 pt** in the dialogue chrome, top right. | Swipe up on the dialogue card. |
| **L7** | Portraits in the log? | **No portraits. Speaker names only.** | Small avatars. |
| **L8** | Does the log record phone (Flirt Frenzy) messages? | **No.** Phone messages stay in the Phone panel, which already shows its own threads (`PhonePanel`, `overlay.tsx`). | Include phone messages. |

## 8. Accessibility

- Text ≥ 18 px desktop and ≥ 16 pt phone, including key caps and the citation strip. The `ss.js` audit reports 0 failures on both mocks.
- Speaker is shown by name, and Alex by name plus icon. Affinity uses arrow and sign.
- The list is a scroll region reachable by keyboard.
- Reduce motion: open and close instantly, no slide.

## 9. Build handoff (v0.2)

**Goes to Bug Triage only after Game Master explicitly approves v0.2.** Windy City Dreams only. Build against the title / results tree `/workspace/tsim_new` (`BUILD_TAG` `rc7-title-results`, `build.ts:2`), which sits on top of `/workspace/wcd-rc7-city-fix3` (`rc7-city-fix3`). Cites give both trees where the lines differ.

| # | Change | Where |
|---|---|---|
| H1 | **History buffer.** New in-memory list of log entries (scene header, spoken line with speaker, player choice with flavor and outcome label, affinity delta as toast text). Append when a line is shown (`advanceLine`) and when a choice or flavor is picked (`pickChoice`, `pickFlavor`). Keep the **last 200** entries, oldest dropped first (L2). Scene headers from `WCD_Scene_List_293.txt`. No phone messages (L8). | city-fix3 `store.ts:339–353`, `:355–365`, `:366`; tsim_new `store.ts:391`, `:407`, `:418`; toast text `dialogue.ts:105–113` |
| H2 | **Session only.** The list is not part of `Save` and is not written to any slot. Clear it on load, New game and return to title (L3). No new Save fields. | `types.ts` `Save`; save slots from save-settings.md |
| H3 | **Log screen overlay.** New layer above `Dialogue()`, mounted only while `mode === "dialogue"` (L5). Shows §3 contents, newest at the bottom, scrolled to the bottom on open. Speaker names only, no portraits (L7). `role="dialog"`, `aria-modal="true"`, focus moves in on open and returns on close. | city-fix3 `overlay.tsx:1773`; tsim_new `overlay.tsx:1757` |
| H4 | **Pause on open.** While the log is open, dialogue cannot advance, no flavor or choice can be picked, and the affinity pop-up cannot be answered. Enter / Space / A do nothing (L1). | `Dialogue()` city-fix3 `overlay.tsx:544`, tsim_new `overlay.tsx:504` |
| H5 | **K / View bind.** `KeyK` opens and closes the log during dialogue only; ignore it while Ctrl, Cmd or Alt is held. Gamepad **View** (button index 8) does the same. Neither works outside dialogue. K does not open the map (`city-map.ts:60`). | keyboard handler tsim_new `overlay.tsx:1496–1509`, city-fix3 `overlay.tsx:1518–1528`; no `KeyK` today |
| H6 | **Close / Esc / B never open Pause and never end the dialogue.** While the log is open, Esc and pad B only close the log and return to the same dialogue state. Handle them in a capture-phase listener with `stopImmediatePropagation`, before the window Esc handler that calls `escapeKey()` (which routes dialogue to `closePanels()` and would end the dialogue). Close button, K and View close the same way. | tsim_new `overlay.tsx:1499–1502`; `interact.ts:94–103`; tsim_new `store.ts:480–483`; capture-listener pattern `overlay.tsx:864–873` |
| H7 | **Touch Log button.** At least 44 pt, top right of the dialogue chrome, shown during dialogue only (L6). Close button at least 44 pt (48 pt in the phone mock). Safe-area insets on phones. | dialogue chrome |
| H8 | **Text and contrast.** ≥ 18 px desktop, ≥ 16 pt phone, contrast ≥ 4.5:1, key caps included. Reduce motion: no slide. | style-tokens.md |

Checks for Bug Triage / Playtest: K and View open and close the log in dialogue and do nothing in play; Ctrl+K does nothing; Esc and B close only the log, with the same line and wheel focus after; the dialogue cannot advance while the log is open; the 201st entry drops the oldest; loading a save gives an empty log; phone messages are not in the log; the touch Log button is at least 44 pt.

## 10. Mocks

| PNG | Size | What it shows |
|---|---|---|
| `mocks/conversation-log-desktop.png` | 1920×1080 | Log open over the dimmed scene 2 dialogue. Scene 1 lines (Alex at the computer, Mom) with authored choices, then scene 2 (Riley) with the Witty pick "Point it at me" and "▲ +10 Riley", then Riley's reply. SAMPLE. Shows the decided defaults (v0.2). `ss.js` 0 failures. |
| `mocks/conversation-log-mobile.png` | 390×844 | Phone portrait, scrolled to the newest line, Close 48 pt, safe-area insets. SAMPLE. `ss.js` 0 failures. |

Sample lines are the build's own text: `content.ts` `computer` L115, `mom` L156, `riley_date` L354, `riley_after` L414; Witty +10 Riley is the v2 scene 2 map.

## 11. Changes in v0.2 (owner decision, Dec 19, 2026)

1. OPEN-L1 to OPEN-L8 closed on option 1 (default) by the owner's question-card answer to "Go with these defaults for the Windy City Dreams conversation log?" (Dec 19, 2026): picked "Yes, use the defaults" (reply: "Yes, use the defaults for the conversation log") (§7).
2. Conditional wording removed in §2, §3, §5 and §6.
3. §9 is now the build handoff, against `/workspace/tsim_new` and `/workspace/wcd-rc7-city-fix3`. It goes to Bug Triage only after Game Master explicitly approves v0.2.
4. Added the note on current Esc behaviour in dialogue (§5).
5. Mock cite strips and the phone footer tag now say v0.2. Both PNGs re-rendered; `ss.js` 0 failures on both.
