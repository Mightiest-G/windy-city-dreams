# rc7-title-results — merge instructions (Windy City Dreams only)

Source: UI/UX Designer, `docs/ui/title-results.md` v0.2 (§6 build handoff, written against rc7-city-fix3, not the Grok stack). Mocks: `docs/ui/mocks/title-*` and `results-*`.
Gate: Game Master's v0.1 review (`wcd_title_results_v01_review.md` §6). Owner decisions T1–T4 / R1–R5 (Dec 12, 2026) via UI/UX Designer.
**Do not publish.** Stage only. A STOP anywhere means paste the output and wait; never hand-merge.
No `exec`, `tee` or `exit` in the shell. Nothing here touches `src/lib`, `server`, auth or `.vercel`.

## 1. Where it goes in the order

One explicit list, at the top of `partA.sh` (the only place it is written; Part B and h1.sh read it from there):

```
EXPECTED_STACK="act1:rc7-act1-v42b affinity:rc7-affinity-raw act2:rc7-act2-v11a hall-cam:rc7-hall-cam later-gates:rc7-later-gates diner-mall:rc7-diner-mall city-map:rc7-city-map save-settings:rc7-save-settings"
```

Part A accepts ONLY the last tag (`rc7-save-settings`) and only when the markers of EVERY package are present together (AND). **save-settings v0.2 is a hard dependency**: Continue, Load and New game use its 3 manual + 1 autosave rows and its overwrite confirm. If it is missing or broken, Part A STOPs; nothing here re-creates it.

| package | markers (all required) |
|---|---|
| Act I | `src/game/act1-v42b.ts`, `scripts/wcd-rc7-act1-v42b.test.mjs` |
| affinity | `scripts/wcd-affinity-raw.test.mjs`, `export function enforcedGatesAt(` in `affinity.ts` (code) |
| Act II | `src/game/act2-v11a.ts`, `scripts/wcd-rc7-act2-v11a.test.mjs` |
| hall-cam | `scripts/wcd-rc7-hall-cam.test.mjs`, `export function housePreferSpot(` in `camera.ts` |
| later-gates | `later-gates.ts`, `later-gates.data.ts`, `scripts/wcd-rc7-later-gates.test.mjs` |
| diner-mall | `storefront-assets.ts`, `optional-kit.ts`, `scripts/wcd-rc7-diner-mall.test.mjs`, `export const DINER_2774` |
| city-map | `city-map.ts`, `city-minimap-view.tsx`, `scripts/wcd-rc7-city-map.test.mjs`, `export function mapKeyOpens(` |
| save-settings | `save-slots.ts`, `settings.ts`, `save-menu.ts`, `save-settings-view.tsx`, `scripts/wcd-rc7-save-settings.test.mjs`, and in code: `installSaveMenu(`, `startNewGame(`, `openSaveLoad(`, `newestSlot(`, `SaveSettingsLayer(` |

## 2. Steps (in order)

1. `sha256sum -c SHA256SUMS` (every package file, including GROK_PROMPT.txt and prove_readback.sh).
2. `bash partA.sh` → must print `READY`. Record PRE_FAIL / PRE_TOTAL (`node --test 'scripts/**/*.test.mjs'`), H1_EXPECT, and the A3 anchor lines. Paste and wait for Game Master.
3. When told to apply: `patch -p1 --dry-run --fuzz=0 < safe.diff`, then `patch -p1 --fuzz=0 --no-backup-if-mismatch < safe.diff`. Offsets are fine; fuzz or a reject is a STOP.
4. **H1 (hand step):** `bash h1.sh`. Sets `BUILD_TAG` to `rc7-title-results` and retags every `assert.equal(BUILD_TAG, "rc7-save-settings")` in `scripts/`. `asserts_changed` must equal Part A's H1_EXPECT (23 on the local stack). It refuses (changes nothing) unless the tag is `rc7-save-settings` with all markers.
5. `bash partB.sh` → must print `READY`.
6. `npx tsc --noEmit` (exit 0); `vite build` with `node_modules/.bin` on PATH (exit 0); full suite: failures stay PRE_FAIL, total = PRE_TOTAL + 35. **Do not re-run city-map's Part B after this package** (TIME_PAUSED_MODES now includes `"results"` by design; GM ruling 8).
7. Do not publish.

Roll back: `patch -p1 -R --fuzz=0 < safe.diff`, then restore BUILD_TAG and the H1 assertions to `rc7-save-settings`. Do not revert earlier packages.

## 3. Files (13; 6 new incl. test, 7 edited)

New: `src/game/title-menu.ts` (pure logic, copy, credits placeholder, Quit routing, gamepad edges), `src/game/title-view.tsx` (TitleScreen: press-start, menu, credits, quit confirm), `src/game/menu-pad.ts` (minimal gamepad bridge helpers for save-settings sub-screens, GM N5), `src/game/results.ts` (tally, end detection, card model, store), `src/game/results-view.tsx` (ResultsScreen + ResultsLayer), `scripts/wcd-rc7-title-results.test.mjs` (35 tests).
Edited: `types.ts` (Mode + `"results"`), `city-map.ts` (one line: `TIME_PAUSED_MODES` gains `"results"`), `store.ts` (RG7: `levelNote` exported and adds Max HP before → after as the sole non-Results level-up banner), `save-menu.ts` (newGame wrapper counts all 4 rows; import `SLOT_IDS`), `save-settings-view.tsx` (autosave row listed in New game with warning; New-game confirm wording; `placeOf` / `slotName` exported; arrow-key selection; interim title buttons removed; N5 minimal gamepad bridge for Load / Save / New game / Settings / confirms), `overlay.tsx` (old one-card `Title` removed; `<TitleScreen />` and `<ResultsLayer />` mounted; RG7 separate 4 s DreamBar HP note removed), `scripts/wcd-rc5bal7b.test.mjs` (2 lines updated for RG7).
Not touched (Part B checks their shas): `dungeon.ts`, `dream.ts`, `logic.ts`, `content.ts`, `interact.ts`, `input.ts`, `world.tsx`, `camera.ts`, `audio.ts`, `affinity.ts`, `save-slots.ts`, `settings.ts`, `src/styles.css`, `src/lib/**`, `server/**`, `.vercel/**`, `src/routes/**`. Grok's extras are kept. No new Save fields; old saves load unchanged.

## 4. What changes (owner decisions in brackets)

- **Title** is two states. Press-start (any key / click / tap / pad A or Start; Esc and a lone modifier never start; audio unlocks on the first press; the menu opens after release). Menu rows: Continue (only with a save; first and focused), New game, Load (disabled "No saves yet" when empty), Settings, Credits, and **Quit game only in a PC client** [T2a]: a `window.wcdClient.quit` host bridge must exist and the pointer must not be coarse; never on the web or a phone.
- **Eyebrow** "Act I · The Mundane" kept [T4a]; the old controls paragraph is gone; the build tag line stays.
- **Continue** loads the newest timestamp across the 4 rows through save-settings' `loadSlot` (autosave counts). If no row is loadable but the live store holds a started run, Continue resumes it (kept-run fallback, see §6 ambiguity 2).
- **New game**: no row used → starts at once. Any of the 4 rows used → save-settings' slot list opens in New game mode with the **autosave row listed** and a line "This run replaces it at its first checkpoint." [T1 W1]; a used manual slot asks "Start a new game in Slot N?" / "The save in Slot N will be replaced by the new game. This cannot be undone." / **Overwrite and start**, Cancel focused.
- **Credits**: placeholder roll, no names ("[Name to be added]") [T3a], 60 px/s, hold Enter 4×, Esc closes, never auto-closes.
- **Results** (new `"results"` mode, game time frozen): **Victory** after a floor or sealed-arena clear and at a hall end; **Defeat** after a fall. XP is the build's own (`onDreamWin` paid; Results only reads the before/after) [R2a]; level-up box, Dreamage gained and total, items (waking stones and bag rows; **no Dreamstone row and no journal line on a win** [R3a]; realm drops are not Dreamage), "This floor" turns / time, **no damage stats** [R4a]. Defeat shows before / after / lost (build's `defeatKeep` halves) and the Kept list. Buttons: Continue (or "Return to the crossroads" / "Wake at the crossroads"), **Review log** (last 6 lines) [R5a kept], Journal (badge when points are unspent; not on Defeat). Esc and pad B = Continue on Victory only; Defeat ignores both. Held keys are swallowed until released; it never auto-closes. A Dreamstone exit and any save load never open Results.
- **Detection** without touching `dungeon.ts` / `interact.ts` / `world.tsx` / `store.ts`: a `useGame.subscribe` (like autosave) watches play→play presses: `bossDown` false→true = floor clear; run cleared + crossroads + last floor = hall end; run cleared + crossroads otherwise = defeat.

## 5. Functions touched

`overlay.tsx`: import block (adds `title-view` and `results-view`); `Title` deleted whole; the `Title` mount line; `<ResultsLayer />` after `<SaveSettingsLayer />`. `save-settings-view.tsx`: import, `placeOf`, `slotName`, `SlotRow` (optional `warn` prop), `SaveLoadScreen` list (`shown`, arrow keys), `ConfirmModal` strings, `SaveSettingsLayer` (interim buttons removed). `save-menu.ts`: the SLOT_IDS import and the `newGame` wrapper. `city-map.ts`: line 27. `types.ts`: the `Mode` union. Nothing else.

## 6. Spec ambiguities — listed, NOT resolved (decision for UI/UX Designer / Game Master)

1. **Quit "PC client" detection**: the spec names no mechanism; this build uses a host bridge `window.wcdClient.quit` and refuses a coarse pointer. Until a desktop client defines the bridge, Quit never shows.
2. **Continue vs the quit-confirm promise**: save-settings' quit confirm says Continue resumes unsaved progress; the title spec says Continue loads the newest of 4 rows. Built per the title spec, with a kept-run fallback only when no row is loadable. The save-settings copy was not edited.
3. **"Checkpoint saved" row**: autosave fires only at the stairs; Results adds no extra write (`CHECKPOINT_ON_CLEAR = false`) and shows the row only when a checkpoint truly was written.
4. A thief-returned Dreamstone has no row on a win (R3a read literally).
5. The legacy `CombatPanel` (RG9) reachability was not verified; it is unchanged.
6. The level-up note appears in the banner, the HUD note and Results (RG7 "one place" not enforced; those files are not touched).
7. No gamepad navigation inside the save-settings slot list (arrow keys added only).
8. The tally starts at load / floor entry, so a mid-floor load understates the floor's gains.
9. A gamepad press may not unlock audio (browsers require a user gesture on the page).
10. `tickPlay` counts play time while Results is open.
11. city-map's own Part B check of `TIME_PAUSED_MODES = ["map"]` would STOP if re-run after this package (the list now has `"results"`).
12. The spec is written against rc7-city-fix3, not the Grok stack; anchors were re-derived on the stack (A3 prints each).
13. Hall-end card shows hall totals since load/entry only.

## 7. GM rulings (Dec 12 / Dec 19, 2026)
- **PC client Quit contract (ruling 1):** `window.wcdClient.quit(): void` on a non-coarse pointer; never shown on web or phone.
- **Continue vs quit-confirm (ruling 2 / N2):** Continue kept as built; save-settings quit-confirm copy fixed to exact spec.
- **Thief-returned items (ruling 4 / N3):** netted out of gains in `gainBetween` via `returnedBetween`.
- **18 px desktop floor (N4):** all five `text-base` lines raised to `text-base sm:text-lg`; test and Part B catch bare `text-base`.
- **No pad trap (N5):** minimal pad bridge (`menu-pad.ts` + `save-settings-view.tsx`) for New game with saves, Load, Settings, and confirms; glyph bar deferred.
- **Mid-floor load note (ruling 6 / N6):** shows "Counted since you loaded this save" when tally began on a load.
- **Play time (ruling 7):** `tickPlay` is NOT paused during Results (only the in-world clock is frozen).
- **city-map Part B (ruling 8):** do NOT re-run city-map's Part B after this package (`TIME_PAUSED_MODES` is now `["map", "results"]`).
- **RG7 level-up placement (Dec 19, 2026):** normal kill / non-Results level-up uses the top banner (`store.ts`) as the sole notice with Max HP before → after (DreamBar 4 s HP note removed from `overlay.tsx`); Results shows one consolidated block (`▲ Level up · Level X → Y`, `Max HP before → after`) paired with the Journal badge, drops the redundant Journal sentence, and clears the top banner on open; Defeat shows no level-up block or banner.
