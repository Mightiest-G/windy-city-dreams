# WCD rc7-diner-mall v3: Southport diner placement, Ford City mall entry, Six Corners shell, storefront / diner / parks GLBs

Windy City Dreams only. Local package, staged Dec 5, 2026 (America/Chicago). Upload set: `/workspace/diner_mall_grok_v3/`. The v1 folder `/workspace/diner_mall_grok/` and the v2 folder `/workspace/diner_mall_grok_v2/` are untouched. Nothing was edited on grok.com. GROK_PROMPT.txt was prepared and not sent. **Do not publish.** The release goes to Game Master first.

This is its **own release** and ships after Act I, affinity, Act II, hall-cam and later-gates, and **before** city-map and save-settings (confirmed order: Act I, affinity, Act II, hall-cam, later-gates, diner-mall, city-map, save-settings). It applies to **nothing lower** than the fully stacked predecessor tree.

## Expected stack (one-line change)

The publish order before diner-mall is the `EXPECTED_STACK` tuple at the top of `readback_lib.py` (Part A prints it). **Default assumption:** Act I, then affinity, then Act II, then hall-cam, then later-gates, then diner-mall last. Hall-cam is not yet approved and may not ship before this package; if it drops out, delete the `hall-cam` tuple from that one list and do not change anything else.

Part A accepts **only** the last tag in that list (by default `rc7-later-gates`), and only when **every** stack marker is present together (AND, not OR):

- Act I: `src/game/act1-v42b.ts` **and** `scripts/wcd-rc7-act1-v42b.test.mjs`
- affinity: `scripts/wcd-affinity-raw.test.mjs` (not `affinity.ts` — that file already exists in plain Act I)
- Act II: `src/game/act2-v11a.ts` **and** `scripts/wcd-rc7-act2-v11a.test.mjs`
- hall-cam (while in the list): `scripts/wcd-rc7-hall-cam.test.mjs`
- later-gates (while in the list): `scripts/wcd-rc7-later-gates.test.mjs` (or a clearly named later-gates / turn-away test or source file)

A tree that is only Act I, or Act I + hall-cam, or Act II with the affinity test or either Act II file missing, must STOP. Do not apply diner-mall on it: none of the lower packages accept the final tag `rc7-diner-mall`.

The final tag after H1 is `rc7-diner-mall`. **H1** (hand step, not in the diff): set `BUILD_TAG` to `rc7-diner-mall` in `src/game/build.ts` and retag every `assert.equal(BUILD_TAG, "<PRE_TAG>")` in `scripts/*.mjs`. The expected count is **H1_EXPECT from Part A**. Do not hard-code 18.

**Do not add `rc7-diner-mall` to the other packages' accept lists, and do not edit those packages.** This one stays last.

## What it does

1. **Southport rename (labels only)** of WCD-1967..1985 and WCD-2774, with a 20-name alias table. No save, scene or item key changes. The Grok project CSV is **not** in this upload and is not edited; the user makes that change (exact text in the release note).
2. **WCD-2774 diner exterior placed** on block (−1, −1), north street face, front (−43.56, −55.44), yaw PI, origin (−43.56, −53.37). The GLB is centre-based 10.48 × 5.15 × 4.14 m; `originFor` applies the facade pivot **once** (dz = zMax = 2.07 m). Do not add the setback again. Fulton Market (central-5, sky-a) stays on the Loop-facing side of the same block. Paired with interior 1985; Southport label kept. Hood tag **north-7 (Park West)** from `hudHoodAt` in `neighborhoods.ts` lines 244–247 (`HUD_HOOD_REACH = 16` at line 236). The diner blurb in `hood-design.ts` moved from north-10 to north-7 (L99 / L96).
3. **WCD-2776 Ford City mall entry** on block (3, 3): front (130.68, 118.80), yaw PI, origin (130.68, 124.30), replacing the one industrial building on that lot. The ind-e hood-cover shell that sat within 1.5 m of that front (footprint gap 1.35 m) is dropped so it cannot clip the facade. The ind-g cover (gap 1.382 m) stays until PF's walk. Other ind-e covers and every ind-e lot shell stay. The block (3, 3) north lot line is still the mall only; dropping the street-side cover leaves no hole in the lot edge.
4. **WCD-2777 Six Corners shell** on a new north outer-ring slot (−118.5, −297), real size. Body 23.76 m; 0.15 m overhang per side accepted.
5. **Parks sample defaults OFF** (`PARKS_SAMPLE_ON = false`). Four parks pieces stay wired behind the switch. They may ship ON in a later package after PF's low-memory walk.
6. **WCD-2780 is not shipped.** The pre-touch-up GLB is never uploaded. `HOTDOG_2780_SLOT` is a one-line slot for the touched-up file and its sha.
7. Catalogue of 83 uploaded LOD0 GLBs (39 storefront/signage + 19 diner + 25 parks). Pivot offsets in code, no re-exports. 2940's origin stays flagged for the user. Load-failure fallback block for wired kits. LOD: 84 IDs in the user zips, 34 LOD1 files not uploaded (same policy as v1); 2780 held out of the 84.

Hand-merge rules: keep Grok's extras; do not touch `src/lib`, `server`, auth, `.vercel`. The diff changes **six files**: `src/game/city-kits.ts`, `src/game/city-view.tsx`, `src/game/hood-design.ts` (two blurbs only), new `src/game/storefront-assets.ts`, new `src/game/optional-kit.ts`, new `scripts/wcd-rc7-diner-mall.test.mjs`, plus the 83 GLBs. No file of `city.ts`, `shops.ts`, `dress.ts`, `neighborhoods.ts`, `city-ground.ts`, `camera.ts` or `world.tsx` changes. Old saves load unchanged.

## Upload set

`safe.diff`, `MERGE_INSTRUCTIONS.md`, `READBACK.md`, `partA.sh`, `partB.sh`, `readback_lib.py`, `probe.mjs`, `prove_readback.sh`, `wcd-rc7-diner-mall.test.mjs`, `manifest.csv`, `SHA256SUMS`, `GROK_PROMPT.txt`, and `public/models/{storefronts,diner,parks}/WCD-####.glb` (**83 GLBs, 22,040,840 bytes**; without the 25 parks files: 58 GLBs, 15,586,988 bytes). `SHA256SUMS` lists every upload file except itself and GROK_PROMPT.txt (10 files plus the 83 GLBs; the prompt's sha is in the release note). The Grok project CSV is not in this set.

## Steps (Part A first; nothing is applied until Game Master has read the paste)

1. In the package folder: `sha256sum -c SHA256SUMS`.
2. From the project root: `bash <package>/partA.sh`. Paste verbatim and **STOP**. Part A must print `PREDECESSOR_TAG=rc7-later-gates` (unless EXPECTED_STACK was edited) and accept only that tag with every stack marker present.
3. After Game Master says go: `patch -p1 --dry-run --fuzz=0 < safe.diff`, then `patch -p1 --no-backup-if-mismatch < safe.diff`. If a hunk fails, STOP and paste.
4. `cp -a <package>/public/models/. public/models/` (do not copy any WCD-2780.glb).
5. H1 (BUILD_TAG and the retag, count = H1_EXPECT).
6. `bash <package>/partB.sh` (22 package tests; 83 GLB shas; refuses 2780; 2774 bbox vs Fulton Market and the sidewalk; parks switch off). Paste verbatim.
7. `tsc --noEmit` = 0; vite build = 0; full suite failures exactly PRE_FAIL (48 on Grok), total = **PRE_TOTAL + 22**.
8. Do not publish.

## Switches

- `PARKS_SAMPLE_ON = false` by default. Set true only after PF's low-memory walk, in a later package.
- `HOTDOG_2780_SLOT`: drop the touched-up GLB at `url`, set `sha256`, add the line to SHA256SUMS, optionally push `{ id, dx, dz, yaw }` onto `PARKS_SAMPLE`.

## Rollback (this package only)

Reverse only this diff; do not revert Act I, affinity, Act II, hall-cam or later-gates:

```
patch -p1 -R --dry-run < safe.diff
patch -p1 -R --no-backup-if-mismatch < safe.diff
rm -rf public/models/storefronts public/models/diner public/models/parks
```

Then restore `BUILD_TAG` and the H1 assertions to the PRE_TAG recorded in Part A. After rollback, Part A must again STOP on any tree that is not the full stack, and READY on the restored predecessor tag.
