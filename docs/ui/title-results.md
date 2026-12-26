# Title / main menu and post-fight Results (Windy City Dreams) · v0.2

For: the owner and the Game Master bot (reviewer). WCD only.
Status: **v0.2, 2026-12-12.** T1–T4 and R1–R5 are closed on their marked (default) options by the owner's question-card answer to "Go with these defaults?" (asked Dec 5, 2026; recorded Dec 12, 2026): picked "Yes, use the defaults" (reply: "Yes, use the defaults for the title, results and log button"). The same answer also covers the conversation Log bind (K / View), which is decided but blocked (dialogue-wheel.md §4, §14). v0.1a (2026-12-05) was the v0.1 draft revised after the Game Master's review, `research/release-gate/wcd_title_results_v01_review.md` (changes under §9). §6 is now the build handoff. Not yet built. Nothing here is built, and the live tree has no results screen and a one-card title. No game code was changed.

These are two of the "later" screens in [hud-panels.md](hud-panels.md) §8 item 4 ("Title screen restyle"; the level-up card stays later, the Results screen only carries a level-up line).

Sources: [save-settings.md](save-settings.md) v0.2 (re-read 2026-12-05 4:15 PM CT, file time 16:15; S1–S7 closed by the owner Dec 5, 2026); [grid-combat.md](grid-combat.md) v0.3 §1, §2, §11; [style-tokens.md](style-tokens.md); [hud-panels.md](hud-panels.md) §3, §8; `docs/GDD.md` §9.2, §9.5, §9.7 (grid combat outline for UI/UX), Appendix K row 12, O.5, and C.6 (a **superseded snapshot**: its 40 XP per level, moth 24 XP, affinity −20..100 and `logic.ts` cites are old and are not used here); `docs/WCD_Canon_Rulings.md` §2, §5, §8; Bible L8, L71. Build cites are `src/game/…` in `/workspace/wcd-rc7-city-fix3` (`BUILD_TAG` `rc7-city-fix3`, `build.ts:2`). Menu rules follow the ui-menu-suite skill (§3–§4); widgets, motion and accessibility follow ux-ui-family.

Rules, same as the rest of this pack:

- Every number has a source. A number that has no source is marked **OPEN** or **TBD**. Every figure in a mock is tagged SAMPLE.
- T1–T4 and R1–R5 are decided (owner, Dec 12, 2026; §5). The only related question still open is the GDD canon-vs-build XP rule (GDD Appendix K row 12), which is a GDD question, not a UI one.
- Desktop text ≥ 18 px, phone text ≥ 16 pt, contrast ≥ 4.5:1, touch targets ≥ 44, safe-area insets on every edge-anchored element, focus is the amber ring in style-tokens §5, and no meaning rests on colour alone (▲ / ▼, icons and words go with every green or red).

## 1. What the live build does today

| Area | Build today (`/workspace/wcd-rc7-city-fix3/src/game/…`) |
|---|---|
| Title | One card, mounted when `mode === "title"` (`overlay.tsx:1584`). Eyebrow "Act I · The Mundane" (`:296`), the name, a three-line pitch, a **Start** button (calls `unlockAudio()` then `newGame()`, `:304–313`), a **Continue** button only if `save.started` (`:314–324`), a controls paragraph (`:325–328`) and a 10 px build tag (`:330`). Text is `text-xs` / `text-sm` / `text-[10px]`. |
| Start | `newGame` builds `freshSave()` and sets it as the live save (`store.ts:299–307`). The persisted single `wcd-save-v1` blob is overwritten on the next persist (`store.ts:804–817`). **There is no confirm.** |
| Continue | `continueGame` re-places the one save (`store.ts:308–317`). It has no preview of what it loads. |
| Back / Esc | Esc on the title does nothing (`interact.ts:100`). That matches the menu rule: a stray Back never leaves the title. |
| Sound | `unlockAudio()` (`audio.ts:5–9`) must run from a user gesture. The Start and Continue buttons call it today, and the page also calls it on `visibilitychange` (`overlay.tsx:1531–1536`). |
| After the title | A city that is still loading shows `LoadingScreen` with a stall fallback (Retry, Title) (the component is `overlay.tsx:339–389`, with Retry / Title at about `:350–389`; it is mounted at `:1577`). |
| Quit to title | `toTitle` sets `mode: "title"` over the live scene with no confirm (`store.ts:318`; pause stub `overlay.tsx:1463`). save-settings.md §2 already makes this a confirmed **Quit to title**. |
| End of a grid fight | No screen. A foe that reaches 0 returns the banner `<name> breaks.` and a run-log line (`dungeon.ts:949–950`). The reward is applied silently in `onDreamWin` (`dungeon.ts:394–434`). When the floor's bosses are down, the log says "The floor's bosses are down. The stairs open." or "The floor is clear. The stairs open." (`dungeon.ts:443–444`). |
| Last floor of a hall | Stepping on the open stairs of the last floor writes a journal entry (`HALL_NAME` + `hallEpilogue`), sets `dung_<hall>` and drops Alex at the crossroads with a banner (`dungeon.ts:733–762`). Every hall is 5 floors (`dream.ts:590–593`). |
| Defeat | `dreamDefeat` halves each consumable stack and Dreamage, clears `dreamRun`, returns HP and DE to full and sets `scene: "crossroads"` (`dungeon.ts:550–580`). The banner is the last log line that has a number plus `FALL_LINE` (`dungeon.ts:1720–1729`). |
| Legacy 1v1 panel | `CombatPanel` still exists with its own end buttons "Crossroads" / "Stand up" (`overlay.tsx:1112–1156`, `store.ts:621–725`). Grid fights run in mode `play` instead (`interact.ts:90–93`). |

## 2. Title and main menu

### 2.1 Flow

```mermaid
flowchart TD
    B([Page loads]) --> S[settings.json loads first<br/>text size, palette, reduce motion apply]
    S --> P[Title state 1: logo + Press any key / click / tap<br/>Back and Esc do nothing]
    P -- any key, A, Start, click, tap --> U[unlockAudio on that press<br/>menu opens after the press is released]
    U --> M[Title state 2: main menu]
    M -- Back, B, Esc --> P
    M -- Continue --> L1[Loading screen] --> G([Game: the newest save, any of the 4 rows])
    M -- New game --> Q{Any save in the 4 rows?}
    Q -- No --> N0[Start at once] --> L1
    Q -- Yes --> NS[New game: choose a slot<br/>same list as Save, autosave read-only]
    NS -- empty slot, A --> N0
    NS -- used slot, A --> OC[Overwrite and start?<br/>Cancel is the default focus]
    OC -- Cancel, Back, B, Esc --> NS
    OC -- Overwrite and start --> N0
    NS -- Back --> M
    M -- Load --> LT[Load tab of save-settings.md §3] -- Back --> M
    M -- Settings --> ST[Settings, 4 tabs, save-settings.md §4] -- Back --> M
    M -- Credits --> CR[Credits] -- Back --> M
    M -- Quit game<br/>PC client only --> QC[Confirm, then close]
    Q2([Quit to title from Pause]) --> M
```

- **Two states of one screen.** State 1 is the logo and one prompt (`title-press-desktop.png`). State 2 is the menu (`title-desktop.png`). State 1 exists because the first press must be a user gesture for `unlockAudio()` (`audio.ts:5–9`); it replaces the 10 px "Start" button.
- **Quit to title** (save-settings.md §2) lands on state 2, not state 1. Audio is already unlocked, so no press-start is needed.
- The menu opens only after the starting press is released, so the same press does not also Select the first row (menu-suite §4).
- Settings load before the title draws (save-settings.md §4), so the first frame already has the right text size, palette and reduce-motion state.

### 2.2 Items

| # | Item | Shown when | Does | Notes |
|---|---|---|---|---|
| 1 | **Continue** | Any of the 4 rows (3 slots + autosave) holds a loadable save. Hidden otherwise. | Loads the newest by timestamp across manual and auto rows (save-settings.md §1, §9). | Two sub-lines say what it loads: row name + location, then day, time slot and saved time. Default focus when shown. |
| 2 | **New game** | Always. | §3. | Default focus when Continue is hidden. |
| 3 | **Load** | Always. | Opens the Load tab (save-settings.md §3). | With no saves it stays visible and disabled, with the reason "No saves yet" (menu-suite §3 rule 6). |
| 4 | **Settings** | Always. | Opens Settings, last tab remembered (save-settings.md §4). | Four tabs, no Video tab (S7). |
| 5 | **Credits** | Always. | Opens the credits roll. | Placeholder roll until names and licences are supplied (T3a, owner Dec 12, 2026). |
| 6 | **Quit game** | PC client only. Hidden in the web build and on phones. | Destructive confirm, then closes. | The build is a web app today; a closed tab is the quit. Decided: PC client only (T2a, owner Dec 12, 2026). |

Not on the title in v1: Extras / gallery (hud-panels §6 lists a relationship gallery as OPEN), and **New Game Plus**, which the user decided unlocks after "the right ending" (GDD O.8(f)). A row for it would appear only once that ending exists; it needs no layout change (a seventh row).

The build's controls paragraph (`overlay.tsx:325–328`) leaves the title. The pause stub already carries the same text (`overlay.tsx:1455–1460`), and onboarding is a separate piece of work.

### 2.3 Input, focus and Back

| | Press-start state | Main menu |
|---|---|---|
| Keyboard | Any key starts. Esc does nothing. | ↑ ↓ move, Enter selects, Esc = Back (to the press-start state). |
| Gamepad | A or Start starts. B does nothing. | D-pad or stick move, A selects, B = Back. |
| Mouse | Click anywhere (the prompt is also a ≥ 64 px button). | Hover moves focus, click selects. If focus is lost, the next navigate input re-selects the last row. |
| Touch | Tap anywhere. | Tap a row (rows ≥ 56 pt). |
| Default focus | The prompt. | Continue, else New game. |
| Back | Nothing. A stray Back never quits or navigates. | Returns to the press-start state. |
| Focus return | — | After any child screen closes, focus returns to the row that opened it, not to the first row. |

Focus order, top to bottom: Continue, New game, Load, Settings, Credits, (Quit game). Disabled rows are skipped by focus, but stay visible with their reason.

**Reduce motion.** Honour both `prefers-reduced-motion` and the in-game toggle (style-tokens §6). With either on there is no prompt pulse and no slide; the menu fades in over ≤ 120 ms or simply appears. With motion on, the prompt may breathe by opacity, at most one cycle every 2 s (style-tokens §6, status badges rule).

**Mobile (390 × 844, `title-mobile.png`).** The brand block sits at the top and the menu stacks at the bottom, where the thumb is. No Quit. Rows are 56 pt, the Continue row 88 pt. The build tag is 16 pt. Safe-area insets pad all four edges (the mock shows a sample 47 pt top and 34 pt bottom). At 130% text the brand block shrinks first (the pitch can collapse to one line behind a "More" tap); menu rows grow, and the menu scrolls in one direction if it must.

**Text size.** All text ≥ 18 px desktop / 16 pt phone at 100%. Layouts hold at 130% (S4).

## 3. New game

Follows save-settings.md §1 and §9 ("New Game with any used slot opens the Save tab; an empty slot writes at once; a used slot uses the overwrite confirm").

1. **No saves at all:** New game starts at once, with no confirm. There is nothing to overwrite.
2. **Any save in the 4 rows:** open **New game · Choose a slot** (`title-newgame-desktop.png`). It is the Save tab's list (3 manual slots, plus the autosave row, read-only), with a visible Back.
3. **Empty slot:** A starts the new game there at once. No confirm.
4. **Used, damaged or newer-schema slot:** the confirm "Start a new game in Slot N?" shows the old slot's label and saved time, and the line "The save in Slot N will be replaced by the new game. This cannot be undone." Two equal buttons: **Cancel** (default focus) and **Overwrite and start**. Back, B and Esc = Cancel. This is one modal, within the two-modal limit.
5. Nothing is deleted before the confirm, and a cancelled confirm returns to the slot list with the same row focused.

Phone: the same list and the same confirm as `save-overwrite-mobile.png` (two equal 44 pt buttons, Cancel focused, inside the safe area), with the title "Start a new game in Slot N?".

**The autosave caveat (T1, decided).** The autosave is one file, written on day advance and floor checkpoint (S2 / A1). A new run will therefore replace the old run's autosave at its first checkpoint, even if the player picked a manual slot. The mock shows a one-line warning on the read-only autosave row, which is not a modal. Decided (defaults card, owner's question-card answer recorded Dec 12, 2026 (asked Dec 5): picked "Yes, use the defaults"): the one-line warning only (W1). There is no second confirm.

## 4. Results screen (after a grid-combat dream fight)

### 4.1 When it shows

A grid fight has no separate battle screen (grid-combat.md §1; Canon §8 "grid rooms"), and today a kill is a banner plus a log line (§1). A results screen cannot show after every kill without slowing the floor. Decided (R1a, see below):

| Moment | Screen | Why |
|---|---|---|
| The floor's bosses are down (stairs open), including a sealed boss arena such as F4 (three Mirror Selves) and F5 (Real Alex) | **Victory** | This is the "Floor or arena cleared → clear banner, stairs open" node of the grid-combat turn flow (§2). The results screen extends that banner. |
| The last floor of a hall, stairs taken | **Victory**, with the hall epilogue text and the button "Return to the crossroads" | The build already writes the hall journal entry and moves Alex to the crossroads here (`dungeon.ts:733–762`). |
| Alex's HP hits 0 | **Defeat**, before the drop to the crossroads | `dreamDefeat` (`dungeon.ts:564`). |
| An ordinary foe breaks | No screen. Banner and log line, as today. | Keeps the floor fast. |

Decided (defaults card, owner's question-card answer recorded Dec 12, 2026 (asked Dec 5): picked "Yes, use the defaults"): **R1a**, the table above. Results shows after a floor or sealed-arena clear, at the end of a hall, and on defeat; an ordinary kill stays a banner.

```mermaid
flowchart TD
    G[Grid floor, player and enemy phases] --> R{Result of a press}
    R -- foe breaks, floor not clear --> B[Banner + log line only]
    B --> G
    R -- floor's bosses down --> V[Victory results<br/>stairs open]
    V -- Continue --> G2([Back on the floor, Alex stays put])
    R -- last floor's stairs taken --> H[Victory results, hall epilogue]
    H -- Return to the crossroads --> X([Crossroads])
    R -- Alex at 0 HP --> D[Defeat results<br/>what was lost, what stayed]
    D -- Wake at the crossroads --> X
    R -- Dreamstone exit while unspotted --> E([Leave the dungeon, no results screen])
```

The Dreamstone exit is not a fight end and gets no results screen.

### 4.2 What Victory shows

Only things the game, canon or GDD define. Every figure in the mock is a SAMPLE.

| Row | Defined by | Status |
|---|---|---|
| **Header:** hall name, "Floor N of 5", the foes broken | `HALL_NAME` (`dungeon.ts:2055`); `hallFloors` = 5 (`dream.ts:591`); foe names from the enemy book, lettered A / B / C when they share a name (grid-combat §3.2, G13) | Defined |
| **Status line:** "The floor's bosses are down. The stairs open." | Build text, `STAIRS_OPEN_LINE` (`dungeon.ts:443`). A boss-less floor uses `FLOOR_CLEAR_LINE` (`:444`). | Defined |
| **XP gained** (+N), the level bar (have / need) | The build pays 8 × floor per foe and 18 × floor per boss (`dungeon.ts:419`). A level needs 100 × the current level (`levelFromXp`, `dream.ts:696–706`). Canon §5 says win XP = 20 × enemy level × (1 + 0.25 if boss) and the threshold 100 × level² (Canon L170–171). | Decided for the UI (defaults card, owner's question-card answer recorded Dec 12, 2026 (asked Dec 5): picked "Yes, use the defaults"): **R2a**, keep the build rule (8 / 18 × floor; 100 × current level) for now. **The GDD canon-vs-build XP question is still open in the GDD (Appendix K row 12, "Open question 4")**; if the GDD settles on another rule, this row follows it. The mock shows `+216 XP` as a SAMPLE worked out from the build rule (3 bosses × 18 × floor 4). |
| **Level up** line | Build: "Level N. Spend the point in the journal." (`store.ts:135–140`) and "Level up. Max HP a → b." (`dream.ts:745–748`). | Wording is the build's; the numbers in the mock are SAMPLE but follow the live formulas. Level 3 → 4 with Physical 3 and no extra points: max HP `alexHpMax` = `alexBase(26 + 4 × phy + 2 × level) + 148` = L2 203, L3 205, **L4 208** (`dream.ts:197–200`), so the line reads "Max HP 205 → 208". The XP bar is consistent with it: before the fight Level 3 with 150 / 300; 150 + 216 = 366; 300 goes to Level 4 (`levelFromXp`, `dream.ts:696–706`: 300 = 100 × 3); 66 is left over on the Level 4 bar of 400. |
| **Dreamage gained** and the new total | The build pays 0–2 per foe (a fixed hash of the enemy id) plus 2 per boss (`dungeon.ts:363–369`, `:416`). The currency is **Dreamage** (user, Oct 18; `CURRENCY`, `dream.ts:162`; GDD §9.2(a)). | Defined; the amount is SAMPLE. Decided (owner, Dec 12, 2026, R3a): canon's realm drops (1 / 2 / 3 / 4 Dreamstones) do **not** become Dreamage drops. |
| **Items:** waking stone (the build gives one for some foes, chosen by a fixed hash of the enemy id, `dungeon.ts:417`). A row "returned: a thief fell" is drawn only on a floor that has mobs and a thief foe. | Stone: `dungeon.ts:417`. Return rule: `dungeon.ts:402–417` (Item Steal, GDD §9.4 #9); the thief is the Bolt Gremlin (`dream.ts:391`). The F4 sample has no thief row, because F4 is boss-only (three Mirror Selves): `floorHasMobs` is false (`dream.ts:533–535`), `STORY_ROSTER.factory` F4 (`dream.ts:575–578`), GDD §9.7. | Defined; the amounts are SAMPLE. |
| **Dreamstone** | Canon §2: "Victory reward: dream XP, one Dreamstone, a journal line." The build does not grant one on a win (only recovers a stolen one, `dungeon.ts:414`). | **Not shown.** Decided R3a (owner, Dec 12, 2026): no Dreamstone on a floor win, as the build. |
| **Journal line** | Canon §2 (as above). The build writes a journal entry at the end of a hall, not on a floor clear (`dungeon.ts:742–748`). | **Not shown.** Decided R3a (owner, Dec 12, 2026): no journal line on a floor win. |
| **This floor:** foes broken, turns, HP left, DE left, stairs state | `run.kills` (`types.ts:128`, "enemies finished on this floor"), `run.turnNo` (`types.ts:132`, "Alex's turn on this floor"), `run.hp`, `run.de` against the sheet maximums. All floor-scoped, not fight-scoped. Maximums: HP `alexHpMax` (208 at Level 4, Physical 3, `dream.ts:199–200`; `logic.ts:502`); DE `alexBase(10 + 2 × Dream + PRE_MERGE_DE_WIL)` = **21** at the default Dream 2, and it does not grow with level (`logic.ts:458, 511`). The sample shows HP 118 / 208 and DE 13 / 21. | Defined, and labelled "on this floor". |
| **Damage dealt / taken, hit rate** | No counter exists in the build. | **Not shown in v1.** Decided R4a (owner, Dec 12, 2026). |
| **Checkpoint saved** | Autosave on floor checkpoint (save-settings.md §3.2, S2 / A1); Canon §8 "Clearing writes a checkpoint at the floor door." | Defined |

No waking money is shown (Canon §2). Gear drops are a GDD proposal only (GDD O.7(c) drop-table proposal, L2208) and are not drawn.

### 4.3 Buttons, input and Back (Victory)

| Button | Does |
|---|---|
| **Continue** (default focus) | Closes the screen. Alex stays on the floor where he stood. After the last floor, the label is **Return to the crossroads**. |
| **Review log** | Optional. Shows the lines the build keeps for the floor. The run log keeps only the last 6 lines (`dungeon.ts:523`), so this is a short recap, not a fight replay. Decided R5a (owner, Dec 12, 2026): keep the optional button as drawn. |
| **Journal** | Opens the Journal panel (hud-panels §7) and returns here on close. It carries a "1 point" badge after a level-up, because the build says "Spend the point in the journal" (`store.ts:139`; the range is `:135–140`). On the phone the badge sits on the top right corner of the Journal button (`results-mobile.png`). |

| Input | Behaviour |
|---|---|
| Keyboard | ← → (or Tab) move between the buttons, Enter selects, Esc = Continue. |
| Gamepad | D-pad moves focus, A selects, B = Continue. |
| Mouse / touch | Click or tap a button. The mobile buttons are 44 pt or more and stay pinned while the card scrolls. |
| Focus order | 1 Continue, 2 Review log, 3 Journal. |
| Input guard | The screen ignores presses until every button is released, so a mashed Confirm on the killing blow cannot dismiss it (the same rule as the title's start press, menu-suite §4). It never auto-dismisses on a timer. |
| Game state | Game time is frozen while it is open (hud-panels §3). UI motion runs on unscaled time. |

**Reduce motion.** With either the system preference or the in-game toggle on, the XP bar and the numbers show their final values at once, with no count-up, no pulse on the level-up line and no slide. Without it: the panel enters in 200 ms and the bar fills in 360 ms (style-tokens §6 `--dur-base`, `--dur-slow`).

**Mobile (390 × 844, `results-mobile.png`).** One card in the safe area, with Continue, Review log and Journal pinned underneath (52 pt buttons). At 130% text the card scrolls in one direction and the buttons stay put.

**Controller variant** (`results-controller.png`): focus ring on Continue, numbered focus order, pad glyphs in the footer.

### 4.4 Defeat

`results-defeat-desktop.png`. It shows what was lost, because there are no rewards.

- **Status line:** "You fall through. Half of what you carried is gone. You land whole." (`FALL_LINE`, `dungeon.ts:1720`).
- **Lost table** (item, before, after, lost): Dreamage, waking stones, Dreamstones and the bag's consumable rows (food and the like). Each stack is halved and the loss rounds down, so a single item is kept (`defeatKeep`, `dungeon.ts:557`; GDD §9.5 (a), L761; user Oct 25 11:31 AM CT). The mock's stack sizes are SAMPLE.
- **Kept list:** equipped gear, key and story items, waking money, affinity (GDD §9.5 (b), L762; `dungeon.ts:559–563`).
- **XP:** none, and level and XP are unchanged.
- **Landing:** "You land at the crossroads. HP and DE are full." (`dungeon.ts:559–563`, `dreamPool: null`).
- **Button:** **Wake at the crossroads** (default focus) and the optional Review log. **Back, B and Esc do nothing here**, so a mashed button cannot skip the loss list. The screen waits for every button to be released before accepting any press.
- There is no Journal button on Defeat.

## 5. Owner decisions, Dec 12, 2026 (T1–T4, R1–R5 closed)

This is the owner's question-card answer to "Go with these defaults?" (asked Dec 5, 2026; recorded Dec 12, 2026): picked "Yes, use the defaults" (reply: "Yes, use the defaults for the title, results and log button"). Every item below takes its marked (default) option.

| ID | Question | Decision (default option) |
|---|---|---|
| ~~T1~~ | Is a one-line warning enough when a new run will replace the old autosave? | **W1.** The warning line on the read-only autosave row only; no second confirm. |
| ~~T2~~ | Does the shipping client show **Quit game**? | **T2a.** PC client only; hidden in the web build and on phones. |
| ~~T3~~ | Credits content and licences | **T3a.** Credits row with a placeholder roll (scrolling at 60 px/s, hold Submit for 4×, Back exits, menu-suite §4). No names are invented; names and asset / font licences are filled in later. |
| ~~T4~~ | Keep the eyebrow "Act I · The Mundane"? | **T4a.** Keep the build's text (`overlay.tsx:296`). The GDD L30 caveat (the name is the Bible's for Act 1 only) is noted but does not change the label. |
| ~~R1~~ | When does Results show? | **R1a.** After a floor or sealed-arena clear, at the end of a hall, and on defeat. An ordinary kill stays a banner. |
| ~~R2~~ | Which XP rule and level threshold? | **R2a.** The UI uses the build rule for now (8 / 18 × floor; 100 × current level). **The GDD canon-vs-build XP question is still open in the GDD (Appendix K row 12).** If the GDD picks the canon rule (20 × enemy level, × 1.25 for bosses; 100 × level²), the screen keeps showing "+N XP" and "have / need" from whatever the engine computes. |
| ~~R3~~ | Dreamstone and journal line on a win? Realm drops become Dreamage? | **R3a.** No Dreamstone and no journal line on a floor win (as the build). Canon's realm drops do not become Dreamage (the separate yes / no, answered no by the default). The dashed Dreamstone and journal-line TBD rows are dropped from the mocks. The Dreamage row stays. |
| ~~R4~~ | Show damage dealt / taken and hit rate? | **R4a.** No such row in v1. The dashed TBD row is dropped. |
| ~~R5~~ | Keep "Review log"? | **R5a.** Keep the optional button as drawn (the last 6 lines, `dungeon.ts:523`). |

The same answer also accepts the conversation Log bind: K on keyboard, View on controller (Log card, owner's question-card answer recorded Dec 12, 2026 (asked Dec 5): picked "K on keyboard, View on controller"). The bind is decided but blocked until a separate conversation Log screen spec exists and is approved (dialogue-wheel.md §4, §14).

Closed earlier, not asked again: 3 manual slots + 1 autosave row, autosave on day advance and floor checkpoint with one file, the slot header fields, text size 100 / 115 / 130%, Default + high-distinction palettes, Master / Music / SFX only, no Video tab (S1–S7, owner Dec 5, 2026); the defeat loss rule and the Dreamage currency (user, Oct 18 and Oct 25).

## 6. Build handoff by screen (live tree `/workspace/wcd-rc7-city-fix3`)

A change request for the Grok Build, not a patch. **No game code was edited in this pass.** Paths are `src/game/…` in `/workspace/wcd-rc7-city-fix3`. It goes to Bug Triage only after Game Master approves v0.2, and any live build comes back to Game Master as a release package.

**Dependency:** this handoff depends on **save-settings v0.2 landing first**. The title's Continue, Load, New game and Settings, the slot list and the overwrite confirm, and `settings.json` all come from that pack (save-settings.md §9). Do not build the title flows before the 3+1 slot list and settings exist.

### Title / main menu (§2)

- Replace the one-card title (`overlay.tsx:290–333`, mounted at `:1584`) with the two-state title: press-start, then the menu. The first press of state 1 calls `unlockAudio()` (`audio.ts:5–9`); keep the `visibilitychange` call (`overlay.tsx:1531–1536`). Esc / Back do nothing on press-start (`interact.ts:100`).
- Menu rows: Continue (newest timestamp across the 3 slots + autosave, with the two-line summary; default focus), New game, Load (disabled with "No saves yet" when empty), Settings, Credits (placeholder roll, T3a), and Quit game **only in a PC client** (T2a).
- Keep the eyebrow "Act I · The Mundane" (T4a, `overlay.tsx:296`). Drop the controls paragraph (`:325–328`).
- Text ≥ 18 px desktop / 16 pt phone (today `text-xs`, `text-sm`, `text-[10px]`, `:296, 300, 330`). Focus-managed menu for arrows and gamepad (no Gamepad API in the live tree). Honour reduce motion from settings.
- Quit to title from pause lands on the menu state, not press-start.

### New game (§3)

- **Build bug** today: `newGame` writes `freshSave()` over the single save with no confirm (`store.ts:299–307`; persist `:804–817`).
- With no saves, start at once. With any save, open the save-settings slot list (autosave row read-only). An empty slot starts at once; a used slot gets the "Start a new game in Slot N?" confirm with Cancel focused.
- The autosave row shows the one-line warning "This run replaces it at its first checkpoint." No second confirm (T1 W1).

### Load and Settings from the title

- Load opens the Load tab and Settings opens Settings from save-settings v0.2. Settings load before the title draws.

### Credits

- New credits screen with the placeholder roll (T3a). Back returns to Credits on the menu.

### Results: Victory (§4.1–§4.3)

- Add a results mode that freezes game time and owns UI input. `Mode` has none today (`types.ts:31`).
- Show it after a floor or sealed-arena clear (stairs open), at the end of a hall (with the epilogue and "Return to the crossroads"), and on defeat (R1a). An ordinary kill stays the banner + log line (`dungeon.ts:949–950`).
- Record what was gained on the floor: rewards are applied inside `onDreamWin` with no record (`dungeon.ts:394–434`). Snapshot XP, Dreamage, stones and bag rows at floor start and diff at the clear, or return an event list.
- Rows: header, status line, XP and level bar, level-up line (one place; `store.ts:135–140`, `overlay.tsx:1264–1280`), Dreamage, items, This floor, Checkpoint saved. **No Dreamstone row and no journal line on a win** (R3a); realm drops do not become Dreamage. **No damage / hit-rate row** (R4a).
- XP uses the build rule for now (R2a: `dungeon.ts:419`; `levelFromXp`, `dream.ts:696–706`). The GDD canon-vs-build question stays open (Appendix K row 12).
- Buttons: Continue (default focus), Review log (kept, R5a, last 6 lines `dungeon.ts:523`), Journal with the "1 point" badge after a level-up. Input waits until every button is released.

### Results: Defeat (§4.4)

- `dreamDefeat` clears `dreamRun` before a panel can read it (`dungeon.ts:550–580`). Capture the pre-defeat stacks and log, then draw the Lost table (before / after / lost, `defeatKeep`, `dungeon.ts:557`) and the Kept list.
- Buttons: Wake at the crossroads and Review log. Back, B and Esc do nothing.

### Legacy panel

- Check whether the 1v1 `CombatPanel` end buttons ("Crossroads" / "Stand up", `overlay.tsx:1149–1156`; `finishFight`, `store.ts:692–725`) are still reachable. If so, route them to the Results card or retire them.

### Gap table (reference)

Rows marked **Build bug** are rules the build gets wrong. The others are UI work not yet done.


| # | Rule (canon / this pack) | Build today | What the UI needs |
|---|---|---|---|
| **TG1** | Title with Continue, New game, Load, Settings, Credits, (Quit) | One card with Start and Continue (`overlay.tsx:290–333`). No Load, Settings, Credits or Quit. | The menu in §2.2. Load and Settings arrive with save-settings.md. |
| **TG2** | **Build bug.** New game must not overwrite silently (save-settings.md G6) | `newGame` replaces the persisted save with no confirm (`store.ts:299–307`; persist `:804–817`). | §3 flow. Needs the slot list first. |
| **TG3** | Continue = newest of the 4 rows, with a preview | Shown only if `save.started`, loads the single blob (`overlay.tsx:314`; `store.ts:308–317`). | Row summary from the slot header fields (save-settings.md §3.4). |
| **TG4** | Press-start state that unlocks audio | None. The Start and Continue buttons call `unlockAudio()` (`overlay.tsx:308`, `:317`). | Make the first press of state 1 call it. Keep the `visibilitychange` call (`:1531–1536`). |
| **TG5** | Text ≥ 18 px desktop / 16 pt phone | Eyebrow `text-xs`, pitch `text-sm`, build tag `text-[10px]` (`overlay.tsx:296, 300, 330`). | Token sizes (style-tokens §3). |
| **TG6** | Controller-first, arrow keys | No Gamepad API (grid-combat G10); no arrow-key list navigation on the card. | A focus-managed menu, A / B / D-pad. |
| **TG7** | Reduce motion in-game toggle | Only the global CSS kill switch (`styles.css:35–39`); no toggle (save-settings.md G5). | The toggle, then the title honours both. |
| **TG8** | Credits | Nothing exists. | A credits screen with a placeholder roll (T3a). |
| **TG9** | Settings before the title | No settings file (save-settings.md G5). | Load `settings.json` first. |
| **RG1** | A results screen after a floor clear and a defeat | None. Kill = banner + log line (`dungeon.ts:949–950`). `Mode` has no results mode (`types.ts:31`). | A new mode that freezes time and owns the UI input map. |
| **RG2** | A per-floor tally of what was gained | Rewards are applied inside `onDreamWin` with no record (`dungeon.ts:394–434`). | Snapshot XP, Dreamage, stones, Dreamstones and bag rows when the floor starts, and diff them at the clear. Or return an event list from `onDreamWin`. |
| **RG3** | **Closed, not needed.** Damage dealt / taken, hit rate (R4a: no row in v1) | No counters. Only `run.kills` and `run.turnNo` (`types.ts:128, 132`), both floor-scoped. | None. |
| **RG4** | Defeat shows what was lost | `dreamDefeat` clears `dreamRun` before any panel can read it; the code already notes the lethal hit never reaches the log (`dungeon.ts:1720–1729`). | Capture the pre-defeat stacks and log, then build the Lost table from before / after. |
| **RG5** | XP and level rule (R2a) | Build rule differs from canon (§4.2). | Keep the build rule for now. The GDD question stays open (Appendix K row 12); change only if the GDD rules otherwise. |
| **RG6** | **Closed.** Dreamstone and journal line on a win (R3a) | Neither is granted (`dungeon.ts:394–434`). | Nothing to add. |
| **RG7** | Level-up note in one place | A banner "Level N. Spend the point in the journal." (`store.ts:135–140`) and a separate HP note "Level up. Max HP a → b." in the dream panel (`overlay.tsx:1264–1280`, text `dream.ts:745–748`). The title / results build (`/workspace/tsim_new`) adds a Results level-up block on top of both (`results-view.tsx:131–137`). | Placement rule in §11: on a normal kill the banner is the one place (it gains the Max HP change, the dream-panel HP note goes); when Results opens, one level-up block on the card (Level X → Y, Max HP before → after) plus the Journal "1 point" badge, with no banner and no HP note. |
| **RG8** | Text ≥ 18 px / 16 pt on the dream panel | `text-xs` throughout (grid-combat G12). | Token sizes. |
| **RG9** | The legacy `CombatPanel` end buttons | "Crossroads" / "Stand up" (`overlay.tsx:1149–1156`), `finishFight` (`store.ts:692–725`). | Check whether the 1v1 panel is still reachable. If so, route it to the same Results card or retire it. |

## 7. Mocks (v0.2)

Sources in `mocks/src/`: `tr.css`, `gen_tr.py` (writes the `*.tpl.html`), then `python3 mocks/src/build.py title- results-`. It reuses `shared.css` and `ss.css`. Desktop 1920×1080, mobile 390×844. Sample data only. The size / contrast audit (`ss.js`, `?audit=1`) reports 0 failures on all eight.

| PNG | What it shows |
|---|---|
| `mocks/title-press-desktop.png` | Title state 1: logo, one "Press any key, click, or tap to start" prompt (focused), build tag, input hints. |
| `mocks/title-desktop.png` | Title state 2: Continue (focused, with a save summary), New game, Load, Settings, Credits and a dashed PC-only Quit. Focus order 1–5. |
| `mocks/title-mobile.png` | Phone: brand block, five 56 pt rows (no Quit), 16 pt build tag, safe-area insets. |
| `mocks/title-newgame-desktop.png` | New game · Choose a slot, with the Cancel-default "Start a new game in Slot 1?" confirm. The autosave row shows the warning line only (T1 W1). |
| `mocks/results-desktop.png` | Victory after a sealed boss floor (F4, three Mirror Selves), SAMPLE values (Level 3 → 4, Max HP 205 → 208, HP 118 / 208, DE 13 / 21), no Dreamstone, journal-line or damage TBD rows, no OPEN chips, Continue focused. |
| `mocks/results-controller.png` | The same Victory as a pad-focus state: ring, numbered focus order, A / B / D-pad glyphs. |
| `mocks/results-defeat-desktop.png` | Defeat: Lost table with before / after, Kept list, the crossroads landing, Wake at the crossroads focused. |
| `mocks/results-mobile.png` | Phone Victory: one card with pinned 52 pt buttons, the Journal "1 point" badge and a safe-area inset. |

## 8. Next steps

- Send v0.2 to Game Master with the owner's question-card answer (defaults card, owner's question-card answer recorded Dec 12, 2026 (asked Dec 5): picked "Yes, use the defaults"). Bug Triage gets §6 only after Game Master approves, and after save-settings v0.2 has landed.

## 9. Changes in v0.1a (Game Master review, Dec 5, 2026)

1. **Level-up SAMPLE** now follows the live HP formula: Level 3 → 4, Max HP **205 → 208** (L2 203, L3 205, L4 208; `dream.ts:197–200`). The XP bar is consistent: Level 3, 150 / 300, plus 216 gives Level 4, 66 / 400. HP left is 118 / 208. See §4.2.
2. **DE SAMPLE** is 13 / 21. Max DE is 21 at the default Dream 2 and does not grow with level (`logic.ts:458, 511`). The old 31 / 90 is gone.
3. **F4 has no mobs** (`dream.ts:533–535, 575–578`; GDD §9.7), so the "Dream food returned: a thief fell" row is dropped from every Victory mock. A thief row stays in the Items rule (§4.2) for floors that have mobs.
4. **Every OPEN item has a first option marked (default):** T1 W1, T2 T2a, T3 T3a, T4 T4a, R1 R1a, R2 R2a, R3 R3a, R4 R4a, R5 R5a (§5). Dreamage no longer carries the OPEN-R3 chip; the dashed Dreamstone and journal rows do.
5. **Mobile Victory** now shows the Journal "1 point" badge (§4.3).
6. **Nits:** GDD §9.7 added to Sources; C.6 marked a superseded snapshot; the "Spend the point in the journal" cite is `store.ts:139` (range `:135–140`); LoadingScreen is `overlay.tsx:339–389`, mounted at `:1577`.
7. **Re-rendered:** `results-desktop`, `results-controller` and `results-mobile` (the defeat and title mocks are unchanged). The `ss.js` audit reports 0 failures on all eight.

## 10. Changes in v0.2 (owner decisions, Dec 12, 2026)

1. T1–T4 and R1–R5 closed on their (default) options: the owner's question-card answer to "Go with these defaults?" (asked Dec 5, 2026; recorded Dec 12, 2026): picked "Yes, use the defaults" (reply: "Yes, use the defaults for the title, results and log button") (§5).
2. R2 keeps the note that the GDD canon-vs-build XP question is still open in the GDD (Appendix K row 12). The UI uses the build rule for now.
3. R3: no Dreamstone or journal line on a win; realm drops do not become Dreamage. R4: no damage-stats row. The dashed TBD rows and all OPEN chips are removed from the mocks.
4. §6 is a build handoff by screen against `/workspace/wcd-rc7-city-fix3`, and states that it depends on save-settings v0.2 landing first.
5. Re-rendered `title-desktop`, `title-newgame-desktop`, `results-desktop`, `results-controller`, `results-mobile` from `gen_tr.py`. The `ss.js` audit reports 0 failures on all eight title / results mocks.

## 11. RG7 · where level-up info lives (placement spec, 2026-12-19)

Status: placement rule written by UI/UX for Game Master review. It is not an owner decision and adds no new owner question. It settles the "one place" item Game Master left open for UI/UX (`research/release-gate/wcd_title_results_package_review.md` call 5 and N7).

### 11.1 What the builds do today

Cites are `src/game/…`. Two trees were checked: `/workspace/wcd-rc7-city-fix3` (`rc7-city-fix3`) and the newer title / results tree `/workspace/tsim_new` (`rc7-title-results`). No newer WCD tree with results was found in `/workspace`.

| Piece | rc7-city-fix3 | rc7-title-results (`/workspace/tsim_new`) | Text |
|---|---|---|---|
| Top banner | `store.ts:135–140` (`levelNote`) | `store.ts:142–147` | "Level {now}. Spend the point in the journal." It **replaces** the normal banner text when the level rose. Called after grid actions (`store.ts:794`), dream fight wins (`:716`), legacy fight wins (`:724`), sleep (`:259`), phone choices (`:497`) and dialogue choices (`:280`). It clears after 5 s (`overlay.tsx:1553–1559` in title-results; drawn at `overlay.tsx:1642–1651`). |
| Dream-panel HP note | `overlay.tsx:1264–1280`, drawn `:1310–1313`; text `dream.ts:745–748` | `overlay.tsx:1262–1275`, drawn `:1304–1307`; text `dream.ts:745–748` | "Level up. Max HP {before} → {after}." Shown in `DreamBar` for 4 s whenever max HP rises while in the dungeon. |
| Results level-up block | none | `results-view.tsx:131–137`; data `results.ts:192` | "▲ Level up · Level {before} → {after}" and "Max HP {hpBefore} → {hpAfter}. {points} point(s) to spend in the Journal." |
| Journal badge | none | `results-view.tsx:313–315` | "{points} point(s)" on the Journal button. `points` is the unspent count, `max(0, level − 1 − spent)` (`logic.ts:499`). |

So a level-up on the killing blow of a floor can show up to three places: the banner, the HP note, and the Results block. The banner and HP note sit under the Results layer (`overlay.tsx:1774`), and either can still be on screen when Continue closes Results, because they run on 5 s and 4 s timers.

### 11.2 Placement rule

**A. Normal kill (Results does not open; R1a: an ordinary kill stays a banner).**
- The **top banner is the only level-up notice.** When the level rose, it reads: "Level {now}. Max HP {before} → {after}. Spend the point in the journal." It keeps the build's level and journal wording and adds the Max HP change that the dream-panel note used to carry, so no information is lost.
- The dream-panel HP note (`data-testid="level-up"`) is **not shown**.
- The same banner rule applies to any other level-up outside Results (sleep, phone, dialogue choices, legacy fights): the banner is the one place, with the Max HP part only when max HP rose.

**B. Results opens (floor or sealed-arena clear, hall end) and the level rose during it.**
- **One level-up block** on the Results card, in the XP card under the level bar, as built (`results-view.tsx:131–137`):
  - line 1: "▲ Level up · Level {X} → {Y}"
  - line 2: "Max HP {before} → {after}."
- The **Journal "1 point" badge** stays on the Journal button (`results-view.tsx:313–315`), on desktop and phone. It is the pointer to where the point is spent, not a second level-up note.
- The sentence "{points} point(s) to spend in the Journal." inside the block repeats the badge. Remove it from the block, so the block holds only Level X → Y and Max HP before → after.
- **No top banner** with "Level N…" and **no dream-panel HP note** while Results is open. Both are cleared when Results opens, so neither appears after Continue.
- If more than one level was gained, the block shows the first and last level ("Level 3 → 5") and the Max HP before the first and after the last.

**C. Results opens with no level-up.** No level-up block, no badge unless unspent points remain from earlier (the badge shows unspent points, `logic.ts:499`), no banner change.

**D. Defeat.** The Defeat card has no level-up block (`results.ts` builds Defeat with `level: null`, `results.ts:239`). No level-up banner or HP note is shown over or after Defeat.

### 11.3 Checks for the build

1. Normal kill with a level-up: exactly one level-up text on screen, the banner, containing Level and Max HP before → after. No `level-up` element in the dream panel.
2. Floor clear with a level-up: exactly one level-up block on Results, with Level X → Y and Max HP before → after; the Journal badge is present; no banner and no dream-panel note while Results is open or right after Continue.
3. Floor clear without a level-up: no level-up block.
4. Reduce motion: no change to placement.
