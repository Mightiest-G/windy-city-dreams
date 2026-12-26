# WCD rc7-affinity-popup-bonds read-back

Two scripts. **Part A runs before anything is applied**; its paste goes to Game Master before any merge. **Part B** runs after `safe.diff` and H1 (`bash h1.sh`). Both use `set -o pipefail`, treat any non-zero step or Python traceback as STOP, print PASS / STOP per check, skip `//` and `/* */` comments when searching, and never end your shell. **Any STOP, non-zero exit or traceback means no READY.**

```
bash partA.sh [project-root]
bash h1.sh            # after the diff, from the project root
bash partB.sh [project-root]
```

## Part A (change nothing)

- **A0** `sha256sum -c SHA256SUMS` in the package folder (the scripts need `SHA256SUMS` next to them).
- **A1** `EXPECTED_STACK` (eight packages, in `readback_lib.py`): `PRE_TAG` must be exactly `rc7-save-settings` and **every** marker (Act I, affinity, Act II, hall-cam, later-gates, diner-mall, city-map, save-settings) must be present together. A partial stack or a lower tag is refused. Prints H1_EXPECT (23 on the local stack).
- **A2** Nothing of this package is on the tree (3 new files absent; no hook in `overlay.tsx`).
- **A3** The code anchors the diff edits (`overlay.tsx`: BUILD_TAG, city-map and save-settings imports, the Journal `tab` state, the Bonds branch, the `AffinityPopup` mount) and do-not-regress lines, each exactly once.
- **A4** The starting tree has no `KeyK` handler, no View/Back pad bind, no Log screen, and affinity is not clamped to 0.
- **A5** Records the shas of 22 files and 5 trees this package must not change (`store.ts`, `affinity.ts`, `endings*`, `dialogue*`, `input.ts`, `touch.ts`, `content.ts`, city-map and save-settings files, `src/lib`, `server`, `.vercel`, `src/routes`, `public`; H1 asserts normalised) in a temp snapshot keyed to the project path.
- **A6** `patch -p1 --dry-run --fuzz=0 < safe.diff`. Any FAILED, fuzz or skip is a STOP; offsets are printed.
- **A7** `probe.mjs pre` (runs the project's own `src`): affinity range −500..+500, `clampAffinity` keeps legal negatives, pop-up deltas +5 / +10 / −15, old v1 and v2 saves keep negatives, Leave asks once more, dismiss changes nothing.
- **A8** Record PRE_FAIL (48 on Grok; 8 locally plus the save-settings `walkedCollectors` round-trip test until its parallel fix lands) and PRE_TOTAL. After the merge: failures stay PRE_FAIL, total = PRE_TOTAL + 9.

## Part B (after the diff and H1)

- **B-1** `SHA256SUMS` still matches.
- **B0** `BUILD_TAG` is `rc7-affinity-popup-bonds`; no `assert.equal(BUILD_TAG, …)` still names `rc7-save-settings`; all eight stack markers still present.
- **B1** The three new files exist; no `.rej` / `.orig`.
- **B2** Hooks in code, each once: the import, `usePhoneLandscape` in `JournalPanel`, the Bonds landscape branch, `AffinityPopupFollowups` mounted for `mode === "popup"`, the Gamepad API read (`navigator.getGamepads` once), `role="radiogroup"` twice; plus the layout rules: phone-landscape pop-up rows >= 56 pt, Bonds rows and Close >= 44 pt; **no `KeyK` handler, no View/Back (button 8) bind, no Log screen; affinity stays −500..+500 with no clamp to 0.**
- **B3** The A5 files and trees are unchanged (27).
- **B4** `probe.mjs post`: A7's checks plus pad A chooses / B dismisses / D-pad and stick move focus / button 8 unbound; default focus is the first option; Bonds shows negatives with their sign; More cue follows overflow; query is landscape + short height.
- **B5** `node --test scripts/wcd-rc7-affinity-popup-bonds.test.mjs` reports exactly 9 passing, 0 failing.

Then tsc, vite build and the full suite (MERGE_INSTRUCTIONS step 3).

## Proof

`bash prove_readback.sh` (local only; needs a full stack tree as `BASE_ROOT`) runs Part A and Part B on correct trees and on planted-bad trees. Required plants STOP: touch targets under 44 pt on phone landscape (and rows under 56), the controller pop-up missing, `KeyK` present (handler added, and already on the start tree), View-button bind, a Log screen, a clamp to 0, the wrong stack (missing marker, wrong tag, partial stack), forbidden file touched, context fuzz, a `.rej` left, a wrong test count, and a crash (traceback). See `prove.txt` result in the release note.
