# WCD rc7-later-gates read-back

Two scripts. **Part A runs before anything is applied**; its paste goes to Game Master before any merge. **Part B** runs after `safe.diff` and H1 (`bash h1.sh`). Both use `set -o pipefail`, treat any non-zero step or Python traceback as a STOP, print `STOP_TOTAL=N` and never print `READY` if a check failed. They use no `exec`, `tee` or `exit`, so they never close your shell. Code searches mask `//` and `/* */` comments, so a commented-out call or name never counts. Paste both outputs verbatim.

```
bash partA.sh [project-root]
bash h1.sh            # after the diff, from the project root
bash partB.sh [project-root]
```

## Part A (change nothing)

- **A0** `sha256sum -c SHA256SUMS` in the package folder.
- **A1** `PRE_TAG` is `rc7-act2-v11a` or `rc7-hall-cam`. Act I (`act1-v42b.ts` + its test), affinity (`wcd-affinity-raw.test.mjs` + `POPUP_FACTOR = 1`) and Act II (`act2-v11a.ts` + its test) markers must all be present; `rc7-hall-cam` also needs `wcd-rc7-hall-cam.test.mjs`. Prints `H1_EXPECT`.
- **A2** Nothing of this package is on the tree (3 new files absent; no later-gates symbol in `src` / `scripts`).
- **A3** 14 code anchors the diff edits, each exactly once.
- **A4** Records the sha of 14 files this package must not change (H1 `BUILD_TAG` asserts normalised) in a temp snapshot keyed to the project path.
- **A5** `patch -p1 --dry-run --fuzz=0`. Any FAILED / fuzz / skip is a STOP; offsets are printed.
- **A6** `probe.mjs pre`: GATES 0 / 20 / 40, GATE_SCENES match the spec table, `ACT2_ANYA_HOME_MODE` "hold", `GATES_ENFORCED` has only `secondDate` (all seven).
- **A7** Record PRE_FAIL (48 on Grok, 8 locally) and PRE_TOTAL. After the merge: failures stay PRE_FAIL, total = PRE_TOTAL + 29.
- **A8** A throwaway `rc7-porch1` tag file is refused by the A1 rule; live `build.ts` untouched.

## Part B (after the diff and H1)

- **B0** `BUILD_TAG` is `rc7-later-gates`; no `assert.equal(BUILD_TAG, …)` still names `rc7-act2-v11a` / `rc7-hall-cam`; earlier markers still present.
- **B1** The three new files exist.
- **B2** Hooks in code, each once: `GATES_ENFORCED.home` six women (no anya), `actVIIIRepair: WOMEN`, the two `secondDate` filters in `affinity.ts`, the `applyAffinity` skip guard, the three `store.ts` hooks, `migrateLaterGates(…)` in `normalizeSave`, `...LATER_GATE_LINES`, and `ACT2_ANYA_HOME_MODE` still `"hold"`. `content.ts` / `logic.ts` must not spell `turnaway` / `gate_makeup` (the Act I scope test).
- **B3** The A4 files are unchanged.
- **B4** `probe.mjs post` (runs the project's own `src`): thresholds; `GATES_ENFORCED` lists; 14 rows vs the spec table typed into the probe (woman, kind, scene, threshold, skips, flag names); every key in loc and the canonical loc sha (bea4ba5b…, 47 keys); dialogue nodes carry the loc text; per enforced gate: pass at the threshold (done + played), turn-away at threshold − 0.1 (done + turnaway, affinity 0, slot consumed), no retry, skipped scenes score nobody for all seven women (wheel and pop-up), a pass plays the follow-ons; Anya home unenforced; 138 bridge, scene 54, Olivia 286 both-only, Lily 214 line 2; live `anya_later` unchanged; old-save migration.
- **B5** `node --test scripts/wcd-rc7-later-gates.test.mjs` reports exactly 29 passing, 0 failing.

Then tsc, vite build and the full suite (MERGE_INSTRUCTIONS step 3).

## Proof

`bash prove_readback.sh` (local only) runs Part A and Part B on correct trees (Act II; Act II + hall-cam) and on planted-bad trees. All 31 runs behave as required (4 READY on correct trees, 27 STOP on plants). Part A plants: `rc7-affinity-raw` tag, `rc7-porch1` tag, Act II tag without Act II markers, without affinity markers, `rc7-hall-cam` tag without hall-cam, a partial apply, a changed anchor, a commented-out anchor, a changed context line (fuzz refused), gates already enforced, invalid UTF-8 (crash). Part B plants: anya in home gates (literal and via spread), a missing turn-away flag, a skipped scene that still scores (Riley), the pop-up scene guard dropped, a wrong threshold in the data, a wrong threshold in GATES, a missing loc key, a changed loc text, a tag without the earlier markers, H1 skipped, a leftover H1 assertion, a forbidden file changed, a hook commented out, a syntax error (crash), invalid UTF-8 (crash).
