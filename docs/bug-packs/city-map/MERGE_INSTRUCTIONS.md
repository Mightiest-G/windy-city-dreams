# rc7-city-map — merge instructions (Windy City Dreams only)

Source: UI/UX Designer, `docs/ui/city-map.md` v0.2, §17 handoff; M-only row now cites `docs/ui/save-settings.md` §4.3 L174.
Gate: Game Master's v0.2 review (`wcd_city_map_v01a_review.md`, v0.2 section).
**Do not publish.** Stage only. A STOP anywhere means paste the output and wait; never hand-merge.
No `exec`, `tee` or `exit` in the shell. Nothing here touches `src/lib`, `server`, auth or `.vercel`.

## 1. Where it goes in the order

One explicit list, at the top of `partA.sh` (the only place it is written; Part B and h1.sh read it from there):

```
EXPECTED_STACK="act1:rc7-act1-v42b affinity:rc7-affinity-raw act2:rc7-act2-v11a hall-cam:rc7-hall-cam later-gates:rc7-later-gates diner-mall:rc7-diner-mall"
```

Part A accepts ONLY the last tag (`rc7-diner-mall`) and only when the markers of EVERY package are present together (AND):

| package | markers (all required) |
|---|---|
| Act I | `src/game/act1-v42b.ts`, `scripts/wcd-rc7-act1-v42b.test.mjs` |
| affinity | `scripts/wcd-affinity-raw.test.mjs`, `export function enforcedGatesAt(` in `affinity.ts` (code, not a comment) |
| Act II | `src/game/act2-v11a.ts`, `scripts/wcd-rc7-act2-v11a.test.mjs` |
| hall-cam | `scripts/wcd-rc7-hall-cam.test.mjs`, `export function housePreferSpot(` in `camera.ts` |
| later-gates | `src/game/later-gates.ts`, `src/game/later-gates.data.ts`, `scripts/wcd-rc7-later-gates.test.mjs` |
| diner-mall | `src/game/storefront-assets.ts`, `src/game/optional-kit.ts`, `scripts/wcd-rc7-diner-mall.test.mjs`, `export const DINER_2774` |

If a package is dropped from the publish order, delete its `key:tag` pair in that one line (and re-run gen_sums); nothing else changes.
rc7-save-settings is planned to ship after this package and merge on top (see §5).

## 2. Steps (in order)

1. `sha256sum -c SHA256SUMS` (upload set only).
2. `bash partA.sh` → must print `READY`. Record PRE_FAIL / PRE_TOTAL (`node --test 'scripts/**/*.test.mjs'`), H1_EXPECT, and the A3 anchor lines. Paste and wait for Game Master.
3. When told to apply: `patch -p1 --dry-run --fuzz=0 < safe.diff`, then `patch -p1 --fuzz=0 --no-backup-if-mismatch < safe.diff`. Offsets are fine; fuzz or a reject is a STOP.
4. **H1 (hand step):** `bash h1.sh`. It sets `BUILD_TAG` to `rc7-city-map` and retags every `assert.equal(BUILD_TAG, "rc7-diner-mall")` in `scripts/`. `asserts_changed` must equal Part A's H1_EXPECT. It refuses (changes nothing) unless the tag is `rc7-diner-mall` with all markers.
5. `bash partB.sh` → must print `READY`.
6. `npx tsc --noEmit` (exit 0); `vite build` with `node_modules/.bin` on PATH (exit 0); full suite: failures stay PRE_FAIL (48), total = PRE_TOTAL + 18.
7. Do not publish.

Roll back: `patch -p1 -R --fuzz=0 < safe.diff`, then restore BUILD_TAG and the H1 assertions to `rc7-diner-mall`. Do not revert earlier packages.

## 3. Files (10; 3 new, 7 edited)

New: `src/game/city-map.ts` (config + pure helpers), `src/game/city-minimap-view.tsx` (waking minimap), `scripts/wcd-rc7-city-map.test.mjs` (18 tests).
Edited: `types.ts` (optional `walkedCollectors?: string[]` at the end of Save), `logic.ts` (import + normalizeSave fill + complete-check), `content.ts` (import + freshSave seed), `store.ts`, `overlay.tsx`, `neighborhoods.ts` L367 and `hood-design.ts` L124 (bus copy "five" → "three" dollars).
Not touched (Part B checks their shas): `city.ts`, `station.ts`, `input.ts`, `world.tsx`, `camera.ts`, `minimap-view.tsx`, `minimap.ts`, `dungeon.ts`, `city-kits.ts`, `storefront-assets.ts`, `later-gates.ts`, `interact.ts`, `src/lib/**`, `server/**`, `.vercel/**`. Grok's extras are kept.

## 4. What changes

- **Config, `city-map.ts`:** `TRAVEL_SLOTS = { walk: 1, ride: 1, bus: 1, taxi: 1 }` **PLACEHOLDER** (`TRAVEL_SLOTS_PLACEHOLDER = true`; GM: the count is not decided, do not treat it as 1 — the code reads the table, never a literal). `BUS_FARE = 3`, `L_FARE = 0`, `TIME_PAUSED_MODES = ["map"]`, `WAKING_MAP_KEY = "KeyM"`, `WHEEL_LOG_KEY_PROPOSED = "KeyK"` (documentation only; nothing binds K), `MINIMAP_RANGE_M = 40` (placeholder).
- **Travel:** every method spends `travelSlots(how)` (capped at late). Walk free; L free, lands in the **city** (no train scene) at the chosen home station or the hood pin; bus $3, always offered (`busOk` gate dropped); taxi unchanged ($30 + distance).
- **Confirm step:** MapPanel shows a travel-confirm card (fare + slots); nothing moves or is charged until Confirm.
- **Clock:** `passHour` does nothing while mode is `map`.
- **Fog:** `walkedCollectors` saved; fresh save = `["south-0"]` (Bronzeville). Old saves: Bronzeville + the hood at the saved drop point + the blocks of women whose home Alex has visited (outfit flags). Display-only; it never gates travel. Walking within 16 m of a hood pin clears it.
- **Home stations:** "L · Sox-35th" (35th-west stair foot) and "L · 35th–IIT" (no model in the build; lands on the home pin, labelled placeholder). The player picks.
- **Minimap:** waking city/bronzeville only, north-up (map layer rotation 0, fixed N pip), chevron turns with Alex; 112 px mobile / 200 px desktop, 44 px "Map ⤢" button. Dungeon minimap unchanged.
- **Keys:** waking M opens the map; Ctrl/Cmd/Alt+M do nothing; waking L no longer opens it; dungeon and dream scenes keep M or L exactly as before.

## 5. Functions touched (for rc7-save-settings to merge on top)

**store.ts:** import block (drop `busOk`, add city-map import after the persistScene import); `State` type (`goHood` gains optional `station`; new `walkCollector`); `goHood` (slots, L → city at the station, bus $3 no gate, new banners); new action `walkCollector`; `passHour` (first line `if (timePaused(get().mode)) return;`). Nothing else.

**overlay.tsx:** import block (drop `busOk`, add city-map and city-minimap-view imports); `MapPanel` (pending state + travel-confirm card, labels, "· unexplored" tag, intro copy; the dungeon branch is unchanged); `HUD` (its 160 ms interval calls `walkCollector`); `Overlay` key handler (`onKey`: one line `if (mapKeyOpens(e, st.save.scene)) st.setMode("map");`); `Overlay` render (non-dungeon `Joystick` wrapped in `<WakingMinimapSlot>`). Nothing else.

**logic.ts:** import; `normalizeSave` (drafted field + complete-check line after the soulGate line). **content.ts:** import after `} from "./types";`; `freshSave`.

Placement avoids later-gates' hunks (store imports 45–50, openTalk ~354, popup ~427; logic import 27–33, return ~403; content import L9, ~940) and diner-mall's `hood-design.ts` 93–102.

## 6. Live anchors (A3 prints the line it finds; numbers drift with the stack)

porch1 (live bundle routes-ndRnYJ4u.js) matches every §17 cite (store 527/547/559/560/578, overlay 1526/1640, neighborhoods 276/282/56–57/397, types 181, city.ts 6). On the full stack the same anchors sit lower (see Part A's A3 output); offsets are expected.
