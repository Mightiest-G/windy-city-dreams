# WCD rc7-diner-mall v2 read-back

Two scripts. **Part A runs BEFORE anything is applied** and its paste goes to Game Master before any merge. **Part B** runs after the diff, the GLB copy and the H1 BUILD_TAG bump. Both use `set -o pipefail`, halt on any non-zero exit or traceback, print `STOP_TOTAL=N` and never print `READY` if a check failed. Searches skip `//` and `/* */` comments. Paste both outputs verbatim.

```
bash partA.sh [project-root]
bash partB.sh [project-root]
```

## Part A

- **A0** `sha256sum -c SHA256SUMS` in the package folder (83 GLBs, no 2780).
- **A1** Prints `EXPECTED_STACK` and `PREDECESSOR_TAG` from `readback_lib.py`. Accepts **only** that predecessor tag (default `rc7-later-gates`) and only when **all** stack markers are present (AND). `affinity.ts` is not a marker. Prints `H1_EXPECT`. An Act-I-only tree, a hall-cam-only tree, or an Act II / affinity tree with a test or Act II source missing is a STOP.
- **A2** This package is not on the tree yet (`storefront-assets.ts`, `optional-kit.ts`, the test absent; no `src` file names `WCD-2776`; the three model folders empty or absent).
- **A3** Patch anchors in code (comment-skipping): `cityLots(`, `skylineLots(`, `lotBoxes(`, `usedHero.size !== 45`, `LOTS.map((lot)`, `SKY.map((lot)` once each.
- **A4** Records sha256 of `city.ts`, `shops.ts`, `dress.ts`, `neighborhoods.ts`, `city-ground.ts`, `camera.ts`, `world.tsx` (hood-design.ts is allowed to change: two blurbs).
- **A5** `patch -p1 --dry-run --fuzz=0` of `safe.diff`. Fuzz is a STOP.
- **A6** `probe.mjs pre`: block (3, 3) lot holds `ind-h` at (127.7755, 123.47); no 2776 / 2777 yet.
- **A7** Record PRE_FAIL (48 on Grok, 8 on the local sim) and PRE_TOTAL. Expected total after the merge is PRE_TOTAL + 22.
- **A8** Throwaway planted tag is refused; live `build.ts` is not edited.

## Part B

- **B0** `BUILD_TAG` is `rc7-diner-mall`; no leftover H1 assertion names a predecessor tag.
- **B1** The new files exist; no stray `northcenter` / `north_center` outside the alias table and the test.
- **B2** 83 GLBs match SHA256SUMS; nothing extra; **WCD-2780.glb is refused** if present.
- **B3** The Part A shas of the seven forbidden files are unchanged.
- **B4** `probe.mjs post`: 2776 at (130.68, 124.30), yaw PI, industrial building gone, one-for-one plus the diner (places outside the open block = pre + 1); 2777 at (−118.5, −297); **2774 at (−43.56, −53.37), yaw PI, setback once**; front on the north lot line facing the street; Fulton Market sky-a still on the Loop-facing side; diner bbox does not overlap that shell or a sidewalk tile (gap to Fulton ≈ 12.82 m); parks sample off; 83 assets; no 2780; southport names and the alias table; the mall-front ind-e cover is gone and the ind-g cover remains.
- **B5** `node --test scripts/wcd-rc7-diner-mall.test.mjs` — **22 / 22**.

Then tsc, vite build, and the full suite (PRE_TOTAL + 22).

## Proof

`bash prove_readback.sh` includes Game Master's seven v1 plants (each must STOP): Act I only; hall-cam only (no affinity, no Act II); Act II with the affinity test deleted; affinity with its test deleted; Act II with `act2-v11a.ts` deleted; Act II with the Act II test deleted; Act II with both Act II files deleted. Also a later-gates tag on incomplete trees, 2780 present, parks switch planted ON, 2774 double setback, 2774 missing, and the earlier geometry / checksum plants.
