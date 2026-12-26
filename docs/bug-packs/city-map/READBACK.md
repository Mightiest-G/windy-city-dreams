# rc7-city-map — readback (Windy City Dreams only)

Both scripts print `PASS:` / `STOP:` per check, then `READY` or `STOP_TOTAL=N`. **Any STOP, a non-zero exit, or a traceback means not READY.** `set -o pipefail`; code searches skip `//` and `/* */` comments. Neither script writes to the project (Part A writes one sha snapshot under /tmp). They never end your shell.

## Part A — before anything is applied (`bash partA.sh`)
- **A0** `sha256sum -c SHA256SUMS`.
- **A1** PRE_TAG must be `rc7-diner-mall` (the last entry of the one EXPECTED_STACK list) AND every marker of Act I, affinity, Act II, hall-cam, later-gates and diner-mall must be present together; prints H1_EXPECT (count of `assert.equal(BUILD_TAG, "rc7-diner-mall")`).
- **A2** nothing of this package is present (new files absent, no `walkedCollectors` in code).
- **A3** every patch anchor found exactly once in code, with its live line and the spec cite (cite-drift readout).
- **A4** shas of the forbidden files, recorded for Part B.
- **A5** `patch -p1 --dry-run --fuzz=0`; fuzz or reject = STOP.
- **A6** baseline rule: record PRE_FAIL / PRE_TOTAL; after apply failures stay 48, total = PRE_TOTAL + 18.
- **A7** a planted wrong tag is refused (throwaway file).

## Part B — after safe.diff + h1.sh (`bash partB.sh`)
- **B0** BUILD_TAG `rc7-city-map`; no `assert.equal(BUILD_TAG, "rc7-diner-mall")` left.
- **B1** new files present; all predecessor markers still present.
- **B2** forbidden files unchanged since Part A.
- **B3** code checks: BUS_FARE 3, L_FARE 0, slot table marked PLACEHOLDER, no literal slot count to `advanceSlots`, goHood spends `travelSlots(how)`, no train scene, no `busOk` gate, no literal bus fare, `passHour` paused in map mode, `mapKeyOpens` refuses Ctrl/Cmd/Alt and keeps dungeon/dream M or L, overlay uses `mapKeyOpens` once, old M-or-L waking bind gone, nothing bound to K, dungeon minimap mount unchanged, waking minimap mounted once, MapPanel calls goHood only from Confirm, no "Bus $5"/"five-dollar" copy, fog filled in normalizeSave and seeded in freshSave, minimap rotation 0.
- **B4** behaviour probe (`node probe.mjs`, runs the project's own src/game): fares, bus always offered, L → city, taxi formula, both home stations, TRAVEL_SLOTS 0/1/2 read from config, clock paused in the map, M/Ctrl/Cmd/Alt/L/K matrix, dungeon M and L, Day 1 fog, old save migration, fog survives save + load, minimap north-up at 4 facings.
- **B5** `node --test scripts/wcd-rc7-city-map.test.mjs` = 18 / 18.

Then: `npx tsc --noEmit`, `vite build`, full suite (failures 48, total = PRE_TOTAL + 18). Do not publish.

## Proof (local, not uploaded)
`prove_readback.sh` runs the controls (Part A READY on the full predecessor stack; Part B READY after apply) and plants that must each STOP: lower stacks, the predecessor tag forced onto incomplete trees, each missing marker, a hard-coded slot of 1, bus $5 (config and literal), the busOk gate back, the clock running in the map, Ctrl+M firing, dungeon M hijacked / dungeon L dropped, overlay M ignoring modifiers, a K bind, waking L back, the train scene back, fog not loaded, Day 1 over-revealed, a rotating minimap, a forbidden file edited, an un-bumped tag, and crashes (invalid UTF-8) in both parts.
