# rc7-save-settings — readback (Windy City Dreams only)

Both scripts print `PASS:` / `STOP:` per check, then `READY` or `STOP_TOTAL=N`. **Any STOP, a non-zero exit, or a traceback means not READY.** `set -o pipefail`; code searches skip `//` and `/* */` comments. Neither script writes to the project (Part A writes one sha snapshot under /tmp). They never end your shell.

## Part A — before anything is applied (`bash partA.sh`)
- **A0** `sha256sum -c SHA256SUMS`.
- **A1** PRE_TAG must be `rc7-city-map` (the last entry of the one EXPECTED_STACK list) AND every marker of Act I, affinity, Act II, hall-cam, later-gates, diner-mall v3 and city-map must be present together; prints H1_EXPECT (count of `assert.equal(BUILD_TAG, "rc7-city-map")`).
- **A2** nothing of this package is present (new files absent; no source names `wcd/slot_` or `wcd/auto.json`).
- **A3** every patch anchor and do-not-regress line found exactly once in code (store persist, leave branch, `newGame`, `continueGame`, `toTitle`, overlay pause stub and its Title buttons, audio context and gain, affinity clamp), and the dungeon Esc is still `closePanels`.
- **A4** shas of the forbidden files and trees, recorded for Part B.
- **A5** `patch -p1 --dry-run --fuzz=0`; fuzz or reject = STOP.
- **A6** probe (pre): affinity −500..+500 start 0, legal negatives kept, SAVE_VERSION 2, queued-package state (flags, city-map fog list) survives `normalizeSave`, no `save-slots.ts` yet.
- **A7** baseline rule: record PRE_FAIL / PRE_TOTAL; after apply failures stay PRE_FAIL, total = PRE_TOTAL + 23.
- **A8** a planted wrong tag is refused (throwaway file).

## Part B — after safe.diff + h1.sh (`bash partB.sh`)
- **B0** BUILD_TAG `rc7-save-settings`; no `assert.equal(BUILD_TAG, ...)` left naming any earlier tag.
- **B1** new files present; all predecessor markers still present.
- **B2** forbidden files and trees unchanged since Part A.
- **B3** hooks in code (exact counts): the quit-confirm copy (spec sentence, twice), persist guard, Confirm Leave gate, overlay mount and Quit / Title asks, music bus, autosave record; pause root order, four Settings tabs and no Video, no affinity clamp at 0, **no save-settings source touches `walkedCollectors`, and the test fixture uses city-map's hood-id list**.
- **B4** behaviour probe (`node probe.mjs post`, runs the project's own src/game): old save moved into Slot 1 with the old key byte-identical, negatives and fog list intact, an old save without the fog list loads seeded, autosave single record, slot keys, four tabs, text / palette / audio values, Mute keeps the sliders, a failed slot write holds the old key.
- **B5** `node --test scripts/wcd-rc7-save-settings.test.mjs` = 23 / 23.

Then: `npx tsc --noEmit`, `vite build`, full suite (failures stay PRE_FAIL, total = PRE_TOTAL + 23). Do not publish.

## Proof (local, not uploaded)
`prove_readback.sh` runs the controls (Part A READY on the full stack; Part B READY after apply) and plants that must each STOP: five lower stacks, the city-map tag forced onto each, each missing marker (files and code), the diner v3-only markers removed, a marker only in a comment, a partial apply, an anchor moved, dungeon Esc changed, an already-final tag, a broken pre probe, an object-shaped fog fixture, the fog test skipped, the fog touched or dropped by the slot code, affinity clamped on load, the held-key guard removed, a second autosave file, autosave unwired, a Video tab, changed text sizes, Mute not silent, Confirm Leave ungated, the persist guard removed, Quit without a confirm, the old Title label, the layer unmounted, forbidden files edited (types, city-map, logic), a missing marker or new file after apply, an un-bumped tag, a leftover old-tag assertion, and crashes (invalid UTF-8) in both parts.
