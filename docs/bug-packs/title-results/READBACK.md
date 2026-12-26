# rc7-title-results — readback (Windy City Dreams only)

Both scripts print `PASS:` / `STOP:` per check, then `READY` or `STOP_TOTAL=N`. **Any STOP, a non-zero exit, or a traceback means not READY.** `set -o pipefail`; code searches skip `//` and `/* */` comments. Neither script writes to the project (Part A writes one sha snapshot under /tmp). They never end your shell.

## Part A — before anything is applied (`bash partA.sh`)
- **A0** `sha256sum -c SHA256SUMS`.
- **A1** PRE_TAG must be `rc7-save-settings` (the last entry of the one EXPECTED_STACK list) AND every marker of Act I, affinity, Act II, hall-cam, later-gates, diner-mall, city-map **and save-settings** must be present together; prints H1_EXPECT (count of `assert.equal(BUILD_TAG, "rc7-save-settings")`). A missing or broken save-settings = STOP.
- **A2** nothing of this package is present (new files absent, no `"results"` mode, no title / results code in `src`).
- **A3** every patch anchor found exactly once in code, with its live line and the spec cite (cite-drift readout).
- **A4** shas of the forbidden files, recorded for Part B.
- **A5** `patch -p1 --dry-run --fuzz=0`; fuzz or reject = STOP.
- **A6** baseline rule: record PRE_FAIL / PRE_TOTAL; after apply failures stay PRE_FAIL, total = PRE_TOTAL + 35.
- **A7** a planted wrong tag is refused (throwaway file).

## Part B — after safe.diff + h1.sh (`bash partB.sh`)
- **B0** BUILD_TAG `rc7-title-results`; no `assert.equal(BUILD_TAG, "rc7-save-settings")` (or any earlier tag) left.
- **B1** new files present; all predecessor markers (incl. save-settings) still present.
- **B2** forbidden files unchanged since Part A.
- **B3** code checks: Continue loads through `loadSlot` (old single-save route only as the kept-run fallback), New game opens the slot list when any of the 4 rows is used and never overwrites silently, no storage route of its own, autosave warning copy and its row, New-game confirm copy, Cancel default focus, autosave row listed, slot list / confirm not copied, Quit only with a host bridge and not on a coarse pointer, eyebrow kept, controls paragraph gone, no sub-18 px text, press-start rules, Esc never starts, overlay mounts the title and results once and the old `Title` is gone, credits placeholder (60 px/s, 4×), `"results"` mode and time frozen, no timers, no Dreamstone / journal / damage rows on a win, no XP arithmetic, build's `levelFromXp`, no extra autosave write, Esc / pad B close Victory only, no Journal on Defeat, release guard, stone exit is not a fight end, button focus order, Review log = 6 lines, affinity never touched.
- **B4** behaviour probe (`node probe.mjs`, runs the project's own src/game): rows with and without saves, Quit matrix (web / bridge / phone), credits whitelist, Continue loads the newest row, New game with an autosave opens the picker, old blob saves load with negative affinity intact, a floor clear opens Victory with the build's XP, no Dreamstone / damage on a win, time frozen, a defeat opens Defeat with `defeatKeep` numbers and `FALL_LINE`, a Dreamstone exit opens nothing.
- **B5** `node --test scripts/wcd-rc7-title-results.test.mjs` = 35 / 35.

Then: `npx tsc --noEmit`, `vite build`, full suite (failures stay PRE_FAIL, total = PRE_TOTAL + 35). Do not publish.

## Proof (local, not uploaded)
`prove_readback.sh` runs the controls (Part A READY on the full stack with save-settings; Part B READY after apply) and plants that must each STOP: save-settings stack missing or lower (six lower trees, the tag forced onto each), each missing marker (files and code), a marker only in a comment, Quit visible on the web (row and bridge), real names in credits, a Dreamstone line on a win, damage stats shown, New game without the autosave warning / with other copy / silent / with the autosave row hidden, Continue via the old route, SLOT_IDS → MANUAL_SLOTS, Defeat closing on Esc or pad B, no release guard, an auto timer on credits or Results, a stone exit opening Results, time running in Results, Journal on Defeat, XP arithmetic in Results, affinity clamped, the old Title back, save-settings view missing, a forbidden file edited (dungeon, store), an un-bumped tag, and crashes (invalid UTF-8) in both parts.
