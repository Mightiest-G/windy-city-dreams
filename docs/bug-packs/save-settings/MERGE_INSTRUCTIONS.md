# rc7-save-settings — merge instructions (Windy City Dreams only)

Source: UI/UX Designer, `docs/ui/save-settings.md` v0.2 (§9 build handoff; owner decisions S1–S7, Dec 5, 2026). Gate: Game Master's v0.1a review (`wcd_save_settings_v01a_review.md`).
**Do not publish.** Stage only. A STOP anywhere means paste the output and wait; never hand-merge.
No `exec`, `tee` or `exit` in the shell. Nothing here touches `src/lib`, `server`, auth or `.vercel`.

## 1. Where it goes in the order

One explicit list, at the top of `partA.sh` (the only place it is written; Part B and h1.sh read it from there):

```
EXPECTED_STACK="act1:rc7-act1-v42b affinity:rc7-affinity-raw act2:rc7-act2-v11a hall-cam:rc7-hall-cam later-gates:rc7-later-gates diner-mall:rc7-diner-mall city-map:rc7-city-map"
```

Part A accepts ONLY the last tag (`rc7-city-map`) and only when the markers of EVERY package are present together (AND). save-settings ships after city-map, so it must accept city-map's save shape (see §4, **walkedCollectors**).

| package | markers (all required) |
|---|---|
| Act I | `src/game/act1-v42b.ts`, `scripts/wcd-rc7-act1-v42b.test.mjs` |
| affinity | `scripts/wcd-affinity-raw.test.mjs`, `export function enforcedGatesAt(` in `affinity.ts` (code) |
| Act II | `src/game/act2-v11a.ts`, `scripts/wcd-rc7-act2-v11a.test.mjs` |
| hall-cam | `scripts/wcd-rc7-hall-cam.test.mjs`, `export function housePreferSpot(` in `camera.ts` |
| later-gates | `later-gates.ts`, `later-gates.data.ts`, `scripts/wcd-rc7-later-gates.test.mjs` |
| diner-mall v3 | `storefront-assets.ts`, `optional-kit.ts`, `scripts/wcd-rc7-diner-mall.test.mjs`, and in code `export const DINER_2774`, `export const LEGACY_ASSET_NAMES`, `export const HOTDOG_2780_SLOT` (the last two are v3-only) |
| city-map | `city-map.ts`, `city-minimap-view.tsx`, `scripts/wcd-rc7-city-map.test.mjs`, and in code `export function mapKeyOpens(`, `export function migrateWalked(` |

If a package is dropped from the publish order, delete its `key:tag` pair in that one line (and re-run gen_sums); nothing else changes. rc7-title-results ships after this package and builds on it.

## 2. Steps (in order)

1. `sha256sum -c SHA256SUMS` (every package file, including GROK_PROMPT.txt and prove_readback.sh).
2. `bash partA.sh` → must print `READY`. Record PRE_FAIL / PRE_TOTAL (`node --test 'scripts/**/*.test.mjs'`), H1_EXPECT, and the A3 anchor lines. Paste and wait for Game Master.
3. When told to apply: `patch -p1 --dry-run --fuzz=0 < safe.diff`, then `patch -p1 --fuzz=0 --no-backup-if-mismatch < safe.diff`. Offsets are fine; fuzz or a reject is a STOP.
4. **H1 (hand step):** `bash h1.sh`. Sets `BUILD_TAG` to `rc7-save-settings` and retags every `assert.equal(BUILD_TAG, "rc7-city-map")` in `scripts/`. `asserts_changed` must equal Part A's H1_EXPECT. It refuses (changes nothing) unless the tag is `rc7-city-map` with all markers and safe.diff is applied.
5. `bash partB.sh` → must print `READY`.
6. `npx tsc --noEmit` (exit 0); `vite build` with `node_modules/.bin` on PATH (exit 0); full suite: failures stay PRE_FAIL, total = PRE_TOTAL + 23.
7. Do not publish.

Roll back: `patch -p1 -R --fuzz=0 < safe.diff`, then restore BUILD_TAG and the H1 assertions to `rc7-city-map`. Do not revert earlier packages. The old single save key `wcd-save-v1` is never deleted or rewritten by this package, so a rollback loses nothing.

## 3. Files (8; 5 new incl. test, 3 edited)

New: `src/game/save-slots.ts` (3 manual + 1 autosave records, atomic writes with .tmp / .bak, migration of the old single save), `src/game/settings.ts` (device-local settings, four tabs, text size, palette, audio buses), `src/game/save-menu.ts` (menu store, Save / Load / New game / Quit routes, autosave hook), `src/game/save-settings-view.tsx` (Save / Load screen, overwrite / delete / quit confirms, Settings screens), `scripts/wcd-rc7-save-settings.test.mjs` (23 tests).
Edited: `store.ts` (+7/−3: persist guard `legacyWriteAllowed`, Confirm Leave gate), `overlay.tsx` (+8/−3: pause root Resume / Save / Load / Settings / Journal / Quit to title, `<SaveSettingsLayer />` mount, HUD Title asks first), `audio.ts` (+2/−1: music bus gain from Settings).
Not touched (Part B checks their shas): `types.ts`, `logic.ts`, `interact.ts`, `input.ts`, `world.tsx`, `camera.ts`, `affinity.ts`, `endings*.ts`, `dungeon.ts`, `content.ts`, `touch.ts`, `city-map.ts`, `city-minimap-view.tsx`, `later-gates.ts`, `storefront-assets.ts`, `neighborhoods.ts`, `src/styles.css`, `src/lib/**`, `server/**`, `.vercel/**`, `src/routes/**`. Grok's extras are kept. No new Save fields.

## 4. What changes, and the walkedCollectors fix

- **Slots (S1, S2, S3):** 3 manual slots + 1 autosave row. Autosave writes on a day advance and on a floor checkpoint, one file. Each record carries save_schema, game_version, timestamp_utc, play_seconds, story-scene index (1–293), label_key. Used-slot overwrite and delete ask first with Cancel focused; a damaged slot falls back to its .bak; a newer-schema slot is refused.
- **Old save:** today's single `wcd-save-v1` blob is copied into Slot 1 once, verified, with the old key left byte-identical; a storage failure holds the old key (the persist guard stops writing it) and retries next launch.
- **Affinity** stays −500..+500; negatives are stored and loaded unchanged (never clamped to 0).
- **Settings (S4–S7):** four tabs (Accessibility, Gameplay, Controls, Audio), no Video tab; text size 100 / 115 / 130; Default and high-distinction palettes; Master / Music / SFX with Mute as its own flag that keeps the sliders; Confirm Leave.
- **Quit-confirm copy (N2):** "Unsaved progress since {time} will be lost." (spec save-settings.md section 2); the old "Continue ... still resumes it" promise is gone.
- **Pause:** Resume, Save, Load, Settings, Journal, Quit to title (asks first). Esc in a dungeon run still only closes panels (unchanged).
- **walkedCollectors (fix in this revision):** city-map ships before this package and defines the field as a **list of hood ids** (`types.ts` `walkedCollectors?: string[]`; `migrateWalked` keeps known ids, adds Bronzeville, seeds a save that has none or a non-list). The first draft of this package's test and probe used an earlier object shape (`{ bronzeville: [1,2,3], loop: [7] }`), which made "slot save then load round-trips…" fail on the city-map stack. The save-settings **code was correct** (it stores whatever `normalizeSave` produced and never reads the field); only the fixture was stale. The test and probe now use `["south-0", "south-3", "south-5"]`, a 22nd test checks that the list round-trips, that an old save without it loads seeded, and that an old object-shaped value is replaced and never thrown on. Part B now STOPs if any save-settings source touches `walkedCollectors` or if the fixture goes back to an object.

## 5. Functions touched

`store.ts`: import (`legacyWriteAllowed`, `getSettings`); persist `setItem` / `removeItem` (guard); `popup` leave branch (Confirm Leave). `overlay.tsx`: import block; `PausePanel` items; HUD Title button; `<SaveSettingsLayer />` mount after the dialogue mount. `audio.ts`: the music gain line. Nothing else.

## 6. Spec ambiguities and gaps — listed, NOT resolved

1. Slot-file path / platform storage (G8): localStorage keys `wcd/slot_N.json` and `wcd/auto.json` stand in for files.
2. Placeholder story-scene index (1–293) and label key; thumbnail not written.
3. High-distinction palette token values are provisional (the spec names none).
4. Joystick side-swap, remap UI, gamepad binds and the Ctrl / Cmd / Alt modifier rule for Phone / Journal / Map are not built here (Controls tab copy only); city-map owns the Map modifier rule.
5. Dungeon M / L still both open the map mode (G14 unbuilt).
6. The Settings Gameplay rows other than Confirm Leave (Romance framing, Difficulty) are stored but gate nothing yet.
7. Quit-confirm copy: RESOLVED (Game Master ruling, Dec 12, 2026, N2). The first draft promised "Continue on the title still resumes it"; that sentence is not in the spec and rc7-title-results' Continue loads the newest slot, so it is replaced by the spec text. When the run is not in a slot the body reads exactly "Unsaved progress since {time} will be lost." (the same sentence as the Load confirm; with no save yet {time} reads "you started"); a saved run keeps "Your progress is in a save slot." Continue stays as built in rc7-title-results (kept-run fallback when no row is loadable). Test 23 and Part B B3 pin it.
