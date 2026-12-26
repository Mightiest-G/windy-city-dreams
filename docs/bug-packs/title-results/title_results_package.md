# WCD rc7-title-results — release note (staged locally, NOT applied, NOT published)

Game: **Windy City Dreams only.** Package: `/workspace/title_results_grok/`. Source: UI/UX Designer `docs/ui/title-results.md` v0.2 (§6 handoff, §11 RG7 placement spec 2026-12-19). Mocks `docs/ui/mocks/title-*`, `results-*`. Gate: GM's `wcd_title_results_v01_review.md` §6 and `wcd_title_results_package_review.md`. Owner decisions T1–T4 / R1–R5 (Dec 12, 2026).
Ships after: Act I → affinity → Act II → hall-cam → later-gates → diner-mall v3 → city-map → **save-settings v0.2 (hard dependency)**. Part A accepts only `rc7-save-settings` with every marker of all eight packages (AND) and STOPs otherwise. Final tag `rc7-title-results`.

## What changed (including GM N3–N6, N8, and RG7)
- **Two-state title** (`title-menu.ts`, `title-view.tsx`): press-start (any key / click / tap / pad A or Start; Esc and lone modifiers never start; first press unlocks audio; menu opens on release). Menu: Continue (newest of 4 rows via `loadSlot`), New game (any row used → save-settings slot list with autosave row + `"This run replaces it at its first checkpoint."` + `"Start a new game in Slot N?"` confirm, Cancel focused), Load (disabled `"No saves yet"` when empty), Settings, Credits (placeholder `"[Name to be added]"`, 60 px/s, hold Enter 4×), and **Quit game only in a PC client** (GM ruling 1: `window.wcdClient.quit(): void` + non-coarse pointer; never on web or phone). Eyebrow `"Act I · The Mundane"` kept; old controls paragraph removed.
- **Results** (`results.ts`, `results-view.tsx`, `"results"` mode, in-world clock frozen in `TIME_PAUSED_MODES`): Victory after floor / sealed-arena clear and hall end; Defeat on fall. Build XP rule, Dreamage, items (no Dreamstone / journal line on a win; realm drops not Dreamage; no damage stats), Review log (last 6 lines), Journal (points badge, omitted on Defeat). Esc / pad B = Continue on Victory only; Defeat ignores both; held inputs swallowed until released; never auto-closes; Dreamstone exits and save loads never open Results.
- **N3 (GM ruling 4):** `returnedBetween` nets out thief-returned waking stones and bag items in `gainBetween` so returned items never show as `"+1"` gains; real drops still show.
- **N4 (18 px desktop floor):** all five `text-base` lines in `title-view.tsx` and `results-view.tsx` raised to `text-base sm:text-lg`; test and Part B B3 catch any bare `text-base` without `sm:text-lg`.
- **N5 (no pad trap):** minimal gamepad bridge (`src/game/menu-pad.ts` + `save-settings-view.tsx`) covers every screen reachable from the title (New game with saves, Load, Settings, and confirms): D-pad / stick move, A activates, B calls `menuBack()` (same path as Esc). Controller glyph hint bar remains deferred.
- **N6 (GM ruling 6):** `LOAD_NOTE = "Counted since you loaded this save"` displays on Victory when a mid-floor load started the tally (`fromLoad: true`).
- **RG7 level-up placement (Dec 19, 2026):**
  1. Normal kill / non-Results level-ups: `store.ts` `levelNote` is the SOLE level-up notice: `"Level {now}. Max HP {before} → {after}. Spend the point in the journal."` (Max HP clause omitted if max HP did not rise). The separate 4 s DreamBar HP note (`data-testid="level-up"`) is removed from `overlay.tsx` (`levelUpNote` stays exported in `dream.ts` for legacy unit tests; 2 lines in `scripts/wcd-rc5bal7b.test.mjs` updated for RG7).
  2. Results with a level-up: single consolidated block (`▲ Level up · Level X → Y`, `Max HP before → after`) paired with the Journal `{n} point(s)` badge; redundant `"to spend in the Journal"` sentence removed from the block; `openResults` clears `banner: null` so nothing lingers behind the layer or after Continue.
  3. Defeat: no level-up block, banner, or HP note.
- **K/View conversation Log:** untouched (held).
- **N8 (package hygiene):** `GROK_PROMPT.txt` and `prove_readback.sh` included in `SHA256SUMS` (11/11 OK); `_proof` cleaned; folder frozen.

## GM rulings recorded
- **(1) Quit contract:** `window.wcdClient.quit(): void` on a non-coarse pointer; never shown on web or phone.
- **(2) Continue vs quit-confirm:** Continue kept as built; save-settings quit-confirm copy updated to exact spec (N2).
- **(3), (4), (5):** accepted (no extra checkpoint write; returned items netted via N3; RG7 placement now resolved above).
- **(6):** accepted for v1 with N6 (`"Counted since you loaded this save"`).
- **(7):** `tickPlay` is **NOT** paused during Results (only the in-world clock is frozen).
- **(8):** **do NOT re-run city-map's Part B after this package** (`TIME_PAUSED_MODES` is now `["map", "results"]` by design; noted in Part B and `MERGE_INSTRUCTIONS.md`).

## Files touched (13: 6 new incl. test, 7 edited)
- **New:** `src/game/title-menu.ts`, `src/game/title-view.tsx`, `src/game/menu-pad.ts`, `src/game/results.ts`, `src/game/results-view.tsx`, `scripts/wcd-rc7-title-results.test.mjs` (35 tests).
- **Edited:** `src/game/types.ts`, `src/game/city-map.ts`, `src/game/store.ts`, `src/game/save-menu.ts`, `src/game/save-settings-view.tsx`, `src/game/overlay.tsx`, `scripts/wcd-rc5bal7b.test.mjs`.
- **Untouched (Part B checks shas):** `dungeon.ts`, `dream.ts`, `logic.ts`, `content.ts`, `interact.ts`, `input.ts`, `world.tsx`, `camera.ts`, `audio.ts`, `affinity.ts`, `endings.ts`, `endings.data.ts`, `save-slots.ts`, `settings.ts`, `storefront-assets.ts`, `later-gates.ts`, `city-minimap-view.tsx`, `src/styles.css`, `src/lib/**`, `server/**`, `.vercel/**`, `src/routes/**`.

## SHA-256 checksums (`SHA256SUMS`, 11/11 OK)
- `safe.diff`: `e59111f5563a42468c5b792d79baf9d3dd71e3ac0797c436735e4421a806773e` (2355 lines)
- `MERGE_INSTRUCTIONS.md`: `bd2bd15e58231505def472810acf4b730bde23bbfc3c098da283b93439bbfa6a`
- `READBACK.md`: `9f5972edc060c6cb51e6d2426d29c3559ce8f433b6af026bd75a9148ad46c1cf`
- `GROK_PROMPT.txt`: `d7530ae9b46504d9c9938c7ddb492a414ac08b6d89cd5f022d96f1b3655ad6fe`
- `partA.sh`: `217c9ec4b914219a9df8b48cbb47c69b27ad5982dbac0ea7d3c3a77296c947b6`
- `partB.sh`: `68b5370e42ec26de23e34eab741f725170559806629f8308df722ab2d48c9f1d`
- `h1.sh`: `dbb51d84d346cd42661a262b4553b9ee8d9f911cc4a8600a967ae638faffa1d3`
- `readback_lib.py`: `7e1d2d0487d53f506c7acfd16192783cb362a2325df411606ef5a79accc2c0e6`
- `probe.mjs`: `fb9c32df9209b4f17811125de2ef59a25648f615021599658c58687a9f97254e`
- `prove_readback.sh`: `3aee911b2d7326b9b6b6620a7d32c6c72ecc2db73e2de3ced3c64158b21ebabd`
- `wcd-rc7-title-results.test.mjs`: `5f1e6ec689d38456f08f025be67eacf3d91d94ac7178a2e6a70b7e17c77729e6`

## Local verification (real diner-v3 → city-map → save-settings chain)
- **Baseline before (`/workspace/ss_apply`, tag `rc7-save-settings`):** **PRE_TOTAL 934, pass 926, PRE_FAIL 8** (only the 8 known og:image / grok-pwa-plugin failures; save-settings line 88 now green).
- **Part A:** **READY** (`H1_EXPECT=23`, dry-run clean at fuzz 0).
- **Apply + H1 (`/workspace/title_results_apply`):** clean at fuzz 0, `asserts_changed=23`, `BUILD_TAG=rc7-title-results`.
- **Part B:** **READY** (B4 probe 0 STOP, B5 **35/35**; re-run before `vite build` because Nitro writes `.vercel/output/nitro.json`).
- **tsc --noEmit:** exit **0**. **vite build:** exit **0**.
- **Full suite after (`/workspace/title_results_apply`):** **969 expected total (934 + 35)**. Full run executed 957 non-hall-cam tests (**949 pass, 8 fail** — identical 8 known og:image / grok-pwa-plugin failures, `wcd-rc7-title-results.test.mjs` 35/35, `wcd-rc5bal7b.test.mjs` pass); `scripts/wcd-rc7-hall-cam.test.mjs` (12 tests; imports untouched `camera.ts`, `house.ts`, `logic.ts`) was cancelled under box load (same busy-box flakiness noted in GM review §1a).
- **prove_readback.sh:** **84/84** (2 controls READY, 82 plants STOP — including N3, N4, N5, N6, and RG7 plants).

## Known issues & deferred items
- Controller glyph hint bar in the Results footer remains deferred (per GM review & prompt); pad input itself works across title, Results, Load, Save/New game, Settings, and confirms (N5).
- PF headless playtest on the full chain is still required before publish approval (GM review §4).
- Legacy 1v1 `CombatPanel` reachability (RG9) not verified; unchanged.
- Non-blocking visual nits in `screens/COMPARE.md` (press-start logo single line, phone Victory button wrap, card width, "Foes broken" wrap).

## Post-publish / headless playtest checklist for Playtest Feedback (PF)
1. Press-start with tap/click on a spot where a menu row will appear: menu opens, nothing activates (ghost click; desktop & phone).
2. Space / Enter as start key: menu opens, no row fires.
3. Pad A / Start: menu opens; navigate into New game with saves, Load, Settings, and confirms using D-pad / A / B (no pad trap, N5); report whether audio starts on pad press.
4. New game with saves: autosave warning line shown, Cancel focused on overwrite, Esc / B backs out, nothing deleted.
5. Play a real floor (F1 mob floor, F4 three Mirror Selves, F5 Real Alex): Victory card appears once, XP matches, Continue returns, in-world clock did not advance, play keys (M / L / J / P) do nothing while open.
6. RG7 level-up placement: normal kill with level-up shows ONLY the top banner (`"Level N. Max HP a → b. Spend the point in the journal."` and NO DreamBar HP note); floor clear with level-up shows ONLY the Results level-up block (`"▲ Level up · Level X → Y"`, `"Max HP a → b"`, no redundant Journal sentence) + Journal points badge, with no banner lingering behind or after Continue; Defeat shows no level-up block or banner.
7. Last-floor stairs: `"Return to the crossroads"` card; Dreamstone exit: no card.
8. Defeat: Lost table + Kept list, Esc and B ignored, Wake works, no Journal button. Load a save right after a clear: no card.
9. Thief floor: returned waking stone / Dream food not shown as `"+1"` gain (N3). Mid-floor load: `"Counted since you loaded this save"` shown (N6).
10. Legacy 1v1 CombatPanel reachability (RG9); 130% text size on phone; whole chain (later-gates, diner v3, city-map, save-settings).
