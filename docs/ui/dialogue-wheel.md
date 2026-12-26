# Waking dialogue wheel (seven flavors), affinity pop-ups, no-show notice

Mocks: `mocks/dialogue-wheel-desktop.png`, `mocks/dialogue-wheel-mobile.png` (phone portrait), `mocks/dialogue-wheel-mobile-landscape.png`, `mocks/dialogue-wheel-controller.png`, plus `mocks/affinity-popup-desktop.png`, `mocks/affinity-popup-mobile.png`, `mocks/affinity-popup-mobile-landscape.png`, and `mocks/affinity-popup-controller.png`.
**Source of truth:** `docs/WCD_291_Scene_Dialogue_Assignment_v2_scored.txt` ("v2"). It supersedes the H/M/L/U labels of the v1 assignment doc and of Canon §13 (v2 policy items 1, 4, 6).

## 1. Rules this spec implements
- Seven flavors, one per slot: Flirt, Sigma, Direct, Deflect, Witty, Aggressive, Empathetic (v2 Flavor key).
- **No flavor is ever locked, dimmed, unavailable or stat-gated.** All seven can be selected in every waking relationship dialogue scene (v2 policy 5, 9).
- **Scoring:** each scene's map gives each of +10, +7, +4, 0, −4, −7, −10 exactly once (v2 "Affinity scoring"). Checked: all **339** maps in v2 use each value once, and **no U remains** (0 occurrences).
- Any flavor can be best. Aggressive can rank positively when aimed at injustice, coercion or a harmful choice (v2 guidance for Amber, Anya, Jess, Sarah, Olivia). Its icon and copy are therefore neutral ("pressure"), not "bad".
- Scores are **hidden before choosing**. After the choice, the toast shows the delta, the new value and the next threshold.
- Context wording still matters (v2 policy 6, scene "Context note"). Each slot shows one authored line, and that line's wording is what the score was ranked against.
- Combat never uses this wheel (v2 policy 9; Canon §12 "No third wheel").

## 2. Layout and fixed slot positions
Seven slots on a ring, clockwise from 12 o'clock, 51.4° apart. The position never changes between scenes.

| Key | Angle | Flavor | Icon (lucide-react) | Token (style-tokens §2) |
|---|---|---|---|---|
| 1 | 0° (top) | Direct | `Target` | #abdfff |
| 2 | 51° | Witty | `Laugh` | #f2cf5b |
| 3 | 103° | Flirt | `Heart` | #f98aaa |
| 4 | 154° | Aggressive | `Flame` | #ff7046 |
| 5 | 206° | Sigma | `Anchor` | #b6a4f3 |
| 6 | 257° | Deflect | `CornerUpRight` | #5fd0c0 |
| 7 | 309° | Empathetic | `HandHeart` | #bde39f |

Desktop: the wheel sits right of center (r = 250px, 64px pills). The hub (300px) shows the focused flavor's actual line. The dialogue card is bottom-left and the portrait is left. Phone portrait (390×844): dialogue card at the top, a preview strip for the focused line, the wheel (r = 112, 88×62 slots, icon over label), and a full-width "Say it · {flavor}" button in the thumb zone. There are no special-choice chips in scenes 1–77 (see §5).

### 2.1 Phone landscape (844 × 390)
The short side is still 390, so the 16 px body floor and 44 pt targets still apply, and production must add `env(safe-area-inset-*)` on the notched edge and home indicator.
- **Left (~360 px):** compact Riley card (portrait, name, affinity, the spoken line) with the focused-line preview pinned to the bottom of the card.
- **Right:** the same seven-slot wheel (r = 108, 78×54 slots, icon over label, no key numbers — they are keyboard/controller hints, same rule as the portrait mock).
- **Far right, thumb zone:** a 64 px-tall "Say it · {flavor}" button, not a full-width bar (the bar would collide with the wheel at this height).
- Key numbers stay hidden. A paired keyboard or pad still works; the on-screen chrome does not show 1–7.

## 3. Slot states (complete list)
| State | Visual | ARIA |
|---|---|---|
| Available (always, all 7) | 2px solid flavor rim, tinted icon disc, paper label, key chip | `role="radio"`, `aria-label="Witty, 2"` |
| Focused (mouse, keyboard, or gamepad) | scale 1.08, flavor-tinted fill, 3px amber ring + ink halo (style-tokens §5); the hub (desktop / controller) or preview strip (phone) shows the full line. Focus is never color-only. | `aria-checked="true"` |
| Chosen | the slot keeps its focused look for 400ms, the others fade to 40%, the wheel closes, then the toast plays | toast `role="status"` |

**Removed in this revision:** "Not in this scene", "Stat-locked / Needs CHA", "Context lock", "Locked −8", and the "U unresolved" dev chip. None of them can occur under v2.

Group-response scenes ("Dialogue focus: Amber, Riley (group response)", e.g. scene 203, v2 number 202): one pick, scored against each woman's own map, with one stacked toast line per woman. None fall inside scenes 1–77.

## 4. Input mapping
| Input | Focus | Commit | Other |
|---|---|---|---|
| Mouse | hover a slot, or the pointer angle from the wheel center outside a 60px dead-zone | click | right-click: unfocus |
| Keyboard | 1–7 jump to a slot; ←/→ (and ↑/↓) rotate focus | Enter / Space / E (dialogue context only; in play, E is Interact); pressing the same number twice commits | Esc opens Pause (a dialogue choice is not cancellable). **Decided:** `K` opens Log (the owner's question-card answer to "Which button should open the conversation log in Windy City Dreams?" (asked Dec 5, 2026; recorded Dec 12, 2026): picked "K on keyboard, View on controller" (reply: "Use K on keyboard and View on controller for the log")). The Log screen is specified in [conversation-log.md](conversation-log.md) v0.2 (§9 build handoff); it goes to Bug Triage only after Game Master explicitly approves v0.2. Do not keep Log on `L`: `KeyL` (with `KeyM`) already opens the city map (`overlay.tsx:1526`). |
| Touch | tap a slot to focus it and show the line in the preview strip | tap the same slot again, or "Say it" | slots ≥ 56px; swipe from the hub toward a slot also focuses |
| Gamepad (Gamepad API) | left stick angle (dead-zone 0.35) picks the nearest slot; D-pad rotates; 1–7 still jump if a keyboard is also connected | A | B: unfocus. **Start** opens Pause (same as Esc; hud-panels §8). **Decided:** **View** (Xbox View / PlayStation Create, Select on older pads) opens Log (the owner's question-card answer to "Which button should open the conversation log in Windy City Dreams?" (asked Dec 5, 2026; recorded Dec 12, 2026): picked "K on keyboard, View on controller" (reply: "Use K on keyboard and View on controller for the log"); also covered by the defaults card, owner's question-card answer recorded Dec 12, 2026 (asked Dec 5): picked "Yes, use the defaults"). The Log screen is specified in [conversation-log.md](conversation-log.md) v0.2 (§9 build handoff), ready for Game Master approval. This does not steal Start, A, B, LB/RB, the stick, or the D-pad (hud-panels §8; save-settings §4.3). Stick and D-pad stay on the wheel; View is a direct bind, not a chrome-focus path. The Log button shows the View glyph. |

Commit always needs a second deliberate action, so drifting across a slot never commits it.

## 5. Special choices: what v2 still uses
| Special | In v2? | In scenes 1–77? | Treatment |
|---|---|---|---|
| Boundary (+5) | Yes, 39 scenes, first at **136** (v2 e.g. L993) | No | Chip row under the wheel, only in flagged scenes (Act III+) |
| Justify (−10) | Yes, Sarah 187–188, 194–195 (v2 numbers 186–187, 193–194; v2 L1402–1457) | No | Same chip row, with a warning rim |
| Accept collateral (−15, blocks Amber's 90 ending) | Yes, scene 130 (v2 L942) | No | Same chip row, with a warning rim |
| Gift ($25, +5) | **Not mentioned in v2** (0 hits). Still in Canon §12 and §6 | — | Removed from the wheel mocks. **TBD (user)**: dropped, or moved elsewhere? |
| Leave | **Moved to the affinity pop-up** (−15), off the wheel | — | §6 |

So in scenes 1–77 the wheel has no special-choice row at all.

## 6. Optional affinity pop-up (separate from the wheel)
**When:** only in scenes where v2 has an "OPTIONAL AFFINITY POP-UP" block. Options come from that block: **Stay +5** ("remain present and spend the scene time"), **Help +10** ("actively helps with the task, problem, or emotional need"), **Leave −15**. "Dismissing/skipping the pop-up makes no change" (v2, e.g. L506–508). Each scene lists 2 or 3 of these.
**Timing (proposal, v2 does not specify):** after the flavor toast, at the scene's natural decision beat, before the scene ends. Never on top of the wheel.

**Pop-up scenes in 1–77 (18 scenes; 107 in the whole doc):**
| Scene | Focus | Options |
|---|---|---|
| 3, 8, 13, 19 | Lily | Stay / Leave |
| 18, 26 | Lily | Help / Leave |
| 9, 29, 52, 53 | Anya | Stay / Leave |
| 27 | Sarah | Help / Leave |
| 28, 50, 57 | Amber | Help / Leave |
| 32, 33 | Riley | Stay / Leave |
| 48 | **none established** (Sarah's speech) | Help / Leave |
| 65 | Riley | Stay / Help / Leave |

**Design (mocks: affinity-popup-*):**
- Desktop: a centered 800px modal over a 55% scrim, amber rim, eyebrow "Optional · not part of the tone wheel", Fraunces question, one line of context, 3 option rows (key chip, icon, name, one-line effect, delta with an ▲/▼ icon and the woman's name), and a "Not now · no change" button.
- Mobile portrait: a bottom sheet with 64px option rows and a full-width "Not now" button.
- Phone landscape (844×390): a wide two-column card over a 50% scrim — title, context, and "Not now" on the left; Stay / Help / Leave rows on the right. No key numbers. Option rows ≥ 56 pt. Production adds `env(safe-area-inset-*)`.
- Controller (1920×1080): the desktop layout with pad glyphs. Help has the style-tokens §5 ring (the mock shows Help after moving off Stay; default focus is still the first option, never Leave). A chooses, B dismisses. Chrome: **Log = View** (decided, Log screen in conversation-log.md v0.2, Log card, owner's question-card answer recorded Dec 12, 2026 (asked Dec 5): picked "K on keyboard, View on controller"; keyboard **K**; L opens the map), **Start** = Pause. The no-show reference card stays on the side, same example as desktop (start 0 then only that −15).
- The deltas **are shown** on the pop-up. These are explicit commitment choices with fixed published values, not the hidden flavor score. OPEN for the user (alternative: hide them too).
- Icons: Stay `Armchair`, Help `LifeBuoy` (avoids reusing Empathetic's `HandHeart`), Leave `DoorOpen` with a `brick-hi` rim.
- **Leave asks once more** (the row changes to "Press again to leave · −15 Riley"), because it is the only option that costs affinity.
- Input: 1–3 or ↑/↓/stick to focus; Enter/A to choose; Esc / B / × / tap outside / swipe-down to dismiss (no change). Focus opens on the first option, never on Leave. `role="dialog"`, options are a `radiogroup`.
- Result: the same toast as the wheel ("▲ +10 Riley · Help · Affinity {new} · {next gate} opens {unlock}"). Do not invent a scene-65 total. If she was at 0, Help +10 would read "Affinity +10 · 20 opens the home interior".

## 7. Date / scheduled-meeting attendance and the no-show notice
Rule (v2, e.g. L60, L99; Scene 65 at L509): if the game flags a scene as a date or scheduled personal meeting, **showing up gives no automatic bonus**, and **not showing up applies −15** with the woman who expected Alex. It does not apply to work meetings, public events, group scenes, or dream/combat scenes unless they are flagged as a date.
Scenes 1–77 with the date-rule block: **3, 8, 9, 12, 29, 52, 53, 65** (8 scenes; the whole doc has 27 blocks). Whether a scene is a date is decided "in-game", so the flag must be set in scene data.
**No-show notice:**
1. When the date's time slot passes without Alex there, she sends a **Flirt Frenzy text** (phone badge +1, the message is in her thread).
2. A **toast**: dashed `brick-hi` rim, ▼ icon, "▼ −15 Lily · missed Rom-com night", sub "Affinity {new} · {next gate} opens {unlock}". The desktop pop-up mock's total is an example of start 0 then only this −15 (Affinity −15 · 0 opens the second date), not a computed scene 8 total.
3. A line in Bonds › What happened and in the Journal.
4. Before the slot passes: the HUD objective names the date, and Pass hour / Sleep asks for confirmation if it would skip a pending date ("Lily expects you at Rom-com night. Skip it? −15").
The mock's message copy is placeholder.

## 8. Outcome toast (wheel and pop-up)
Text + icon + sign, never color only: `▲ +7 Riley · Flirt` (`TrendingUp`, green rim) / `0 Riley · Deflect` (neutral rim, `Minus` icon) / `▼ −10 Riley · Aggressive` (`TrendingDown`, `brick-hi` rim, dashed). The second line reads "Affinity {new} · {next threshold} opens {unlock}" using Canon §6 L205 gates: second date ≥ 0, home interior ≥ +20, Act VIII repair ≥ +40, her ending slide (Good) ≥ +290. There is no "/ 100". The value is clamped to −500..+500 (Canon §6 L190; GDD §7.1(b)), and the toast says "Affinity −500 (floor)" or "Affinity +500 (ceiling)" only when that clamp applies. Because start is 0, the second-date gate is already met until a negative result drops below 0; after a +10 from 0 the next unmet gate is home interior +20. Tier crossings add a line ("Second date unlocked"). It lasts 4s and pauses on hover/focus. With reduced motion it only fades. The same entry is written to Bonds › What happened.
**Mock consistency:** scene 2 Riley map (v2 L47) is Flirt +7, Sigma +4, Direct −7, Deflect 0, **Witty +10**, Aggressive −10, Empathetic −4. The mock focuses Witty, and its feedback examples are "+10 Riley → +10" (start 0, Canon §6 L192; next gate +20 home interior) and, for contrast, "−10 Riley → −10" for Aggressive (next gate 0, second date). The on-wheel chip shows the current value, 0, before the choice.

## 9. Tone hints setting: dropped
Every useful in-wheel hint would reveal part of the hidden ranking, which breaks the user decision. The player's own past results stay visible in Bonds › What happened, which is history, not a preview.

## 10. Reconciliation
| ID | Item | Status |
|---|---|---|
| R1 | Canon §12 7-option waking wheel (Stay/Help/Boundary/Gift/Leave/Justify/Accept) vs flavors | Flavors are the wheel. Stay/Help/Leave → the optional pop-up (v2). Boundary/Justify/Accept → specials (Act III+). Gift → OPEN. |
| R2 | Canon §13 hit +5 / miss 0 / lock −8 | Superseded by v2 scoring (v2 policy 1, 4). Canon §6 "show up +5, help +10, miss promised −8" are also superseded for these cases: show up = 0, help = +10 (pop-up), no-show = −15. |
| R3 | U outcomes | Gone (verified 0 in v2). U handling removed. |
| R4 | Canon §12 "illegal options dimmed" | Not applicable to the waking wheel (no illegal flavors). Still applies to the combat wheel. |
| R5 | Affinity range | −500..+500, start 0 (user decision Oct 12 and Oct 18, confirmed Nov 1; Canon §6 L190, L192; GDD §7.1(b), (i)). The earlier 0–100 / start 10 / 25/50/75/90 values and the Game Master 0–100 ruling are superseded. Findings #23 was rewritten: do not send a 0–100 clamp or a “migrate negatives to 0” fix to Bug Triage. The claim that the current build still clamps to −20..100 is retracted. That range is the findings-era snapshot and Grok v1 only (`LEGACY_RANGE`, migration). The current rc7 tree (`/workspace/wcd-rc7-city-fix3`; identical `affinity.ts` in `wcd-rc7-city-fix2`) already matches: `clampAffinity` at `affinity.ts:43–44` uses `AFFINITY_RANGE` −500..+500 (`endings.data.ts:15`), `START_AFFINITY = 0` (`endings.data.ts:19`); Bonds bar at `overlay.tsx:963–965`; save v2 at `store.ts:804–817`. |
| R6 | Phone replies | OPEN: whether Flirt Frenzy texts use the seven flavors (v2 lists scenes, not texts). |
| R7 | Scene numbering | **Resolved (user):** scene 184 = Lily's nightmare, old 184–291 +1 (292 total). v2's 183b (policy 8) is superseded; v2 scene numbers ≥184 are +1 here. |

## 11. Data per scene
```ts
type FlavorId = "direct"|"witty"|"flirt"|"aggressive"|"sigma"|"deflect"|"empathetic";
type Score = 10|7|4|0|-4|-7|-10;               // each used exactly once per map (validate on load)
type WheelScene = { scene: number; focus: CharacterId[]; group?: boolean;
  slots: Record<FlavorId, { lineKey: string; score: Score }>;
  popup?: { target: CharacterId; options: ("stay"|"help"|"leave")[] };
  isDate?: boolean;                               // drives the −15 no-show rule
  specials?: ("boundary"|"justify"|"accept_collateral")[] };
```
Line keys follow `LOC_<SCENE>_PLAYER_<FLAVOR>_01`. Deltas go through one event table (`evt_flavor_score` with the per-scene value, `evt_popup_stay` +5, `evt_popup_help` +10, `evt_popup_leave` −15, `evt_date_noshow` −15). The dating-affection skill's ±10 per-event cap holds for flavors; Leave and no-show are −15, and are **exempt** from that cap. The cap applies to wheel flavors only (Game Master ruling, 2026-10-12).

## 12. Backlog
1. Author the seven player lines per focus scene for 1–77 (the mock lines are placeholders).
2. Scene-data pass: set `isDate` for the 8 date-rule scenes. Scene 48 pop-up target: **TBD (user)**. Scene 12 has the date rule but no pop-up: **TBD (user)**.
3. Gift: **TBD (user)**. Phone-reply flavors: OPEN. Pop-up shows fixed +5/+10/−15 values and appears after the flavor toast (approved by Game Master, 2026-10-12).
4. Usability test: do players notice the pop-up is optional? Is Leave's confirm step annoying?
5. Localization: label widths +35%.
6. Affinity pop-up phone-landscape and controller-focus mocks are done (2026-12-05). Wheel Log bind is **decided**: View on controller, K on keyboard (the owner's question-card answer to "Which button should open the conversation log in Windy City Dreams?" (asked Dec 5, 2026; recorded Dec 12, 2026): picked "K on keyboard, View on controller" (reply: "Use K on keyboard and View on controller for the log")). The Log screen is specified in conversation-log.md v0.2 (see §14); it goes to Bug Triage only after Game Master approves v0.2. L already opens the map.

## 13. Mocks
| PNG | Size | What it shows |
|---|---|---|
| `dialogue-wheel-desktop.png` | 1920×1080 | Scene 2, Riley, Witty focused (key 2 / Enter). All seven flavors selectable. Legend: available, focused, +10 and −10 toast examples. Scores hidden on the wheel. |
| `dialogue-wheel-mobile.png` | 390×844 | Phone portrait of the same beat: preview strip + wheel + full-width Say it control. No key numbers. |
| `dialogue-wheel-mobile-landscape.png` | 844×390 | Phone landscape: left dialogue/preview card, wheel, right-edge Say it in the thumb zone. No key numbers. |
| `dialogue-wheel-controller.png` | 1920×1080 | Same desktop layout as a pad-focus state: Witty has the amber ring + scale + hub line; A / B / Start glyphs; Log shows the **decided** View glyph (not L; L opens the map); stick/D-pad copy; 1-7 still shown as jump keys. |
| `affinity-popup-desktop.png` | 1920×1080 | Scene 65 optional Stay / Help / Leave pop-up, plus the no-show notice reference. |
| `affinity-popup-mobile.png` | 390×844 | Same pop-up as a phone-portrait bottom sheet. |
| `affinity-popup-mobile-landscape.png` | 844×390 | Same pop-up as a two-column landscape card. No key numbers. Help focused. |
| `affinity-popup-controller.png` | 1920×1080 | Desktop pop-up as a pad-focus state: Help has the amber ring; A / B / Start / decided View (Log) glyphs; no-show reference card. |

## 14. Build handoff: pop-up and Bonds follow-ups (live tree `/workspace/wcd-rc7-city-fix3`)

A change request for the Grok Build, not a patch. **No game code was edited in this pass.** Paths are `src/game/…` in `/workspace/wcd-rc7-city-fix3`. It goes to Bug Triage only after Game Master approves the final version, and any live build comes back to Game Master as a release package.

This handoff covers only three follow-ups: the phone-landscape affinity pop-up, the controller affinity pop-up, and the 44 pt phone-landscape Bonds.

### Affinity pop-up, phone landscape and controller (§6)

- Live: `AffinityPopup` (`overlay.tsx:472–507`) is mounted in mode `popup` (`:1774`). Leave already asks twice (`store.ts:396–398`), and dismiss makes no change (`store.ts:413–418`). Option text uses `text-xs` in places (`:487`).
- **Phone landscape** (844×390): add the two-column card (title, context and "Not now" on the left; Stay / Help / Leave on the right). Option rows ≥ 56 pt, with safe-area insets.
- **Controller** (1920×1080): add the pad-focus state. The focused option gets the style-tokens §5 ring; A chooses, B dismisses; default focus is on the first option, never Leave.
- Desktop and phone portrait stay as specified in §6. Pop-up cites for Scene 65 are v2 L506–508.
- Affinity values stay as the live tree has them: start 0, −500..+500 (`affinity.ts:42–44`). Do not clamp negatives to 0.

### Bonds, phone landscape (hud-panels.md §6.2)

- Live: Bonds is a tab inside the Journal panel (`overlay.tsx:867`, `:918`, `:942`), drawn as a stacked list of cards with `text-xs` lines, not the two-pane Relationships panel in hud-panels §6.
- Phone landscape (844×390): two-pane list and detail, **44 pt rows and a 44 pt Close**. The list scrolls instead of shrinking, with a fade and a More chevron, and the selected row stays in view.

### Conversation Log bind (specified separately in conversation-log.md v0.2)

- The Log bind (**K** on keyboard, **View** on controller) is **decided**. The Log screen is specified in [conversation-log.md](conversation-log.md) **v0.2** (2026-12-19), which closes OPEN-L1 to OPEN-L8 on their defaults by the owner's question-card answer to "Go with these defaults for the Windy City Dreams conversation log?" (Dec 19, 2026): picked "Yes, use the defaults" (reply: "Yes, use the defaults for the conversation log"). v0.2 is ready for Game Master approval, and its §9 is the build handoff for the bind and the Log screen.
- Bug Triage gets the Log bind and Log screen from conversation-log.md §9 only after Game Master explicitly approves v0.2, not as part of this pop-up and Bonds handoff.
