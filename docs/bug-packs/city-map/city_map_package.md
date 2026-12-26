# WCD rc7-city-map — release note (staged locally, NOT applied, NOT published)

Game: **Windy City Dreams only.** Package: `/workspace/city_map_grok/`. Source: UI/UX Designer `docs/ui/city-map.md` v0.2 §17 (+ save-settings.md §4.3 L174 for the M-only row). Gate: GM's `wcd_city_map_v01a_review.md` v0.2 section.
Ships after: Act I → affinity → Act II → hall-cam → later-gates → diner-mall (Part A accepts only `rc7-diner-mall` with every marker). Final tag `rc7-city-map`. rc7-save-settings is planned on top.

## What changed
- **Travel uses time slots from config** (`TRAVEL_SLOTS` in `src/game/city-map.ts`, every method = 1 as a **PLACEHOLDER**, flagged `TRAVEL_SLOTS_PLACEHOLDER`). No literal slot count in the code; the probe proves 0/1/2 are read from the table.
- **Fares:** walk free; **the L is free** and lands in the city (no train scene); **bus $3, always offered** (busOk gate removed; copy "five-dollar" → "three-dollar" in store, neighborhoods L367, hood-design L124); **taxi unchanged** ($30 + 5 × floor(dist/5)).
- **Confirm step** before any trip (fare + slots); Cancel costs nothing.
- **The clock waits while the map is open** (`passHour` no-ops in mode `map`).
- **City fog**, saved as `walkedCollectors`: Day 1 = Bronzeville only. Walking within 16 m of a hood pin clears it. Display-only, never blocks travel. Map rows show "· unexplored".
- **Both home stations** (L · Sox-35th, L · 35th–IIT); the player picks.
- **North-up waking minimap** (city + Bronzeville scenes): 200 px desktop / 112 px mobile, fixed N pip, chevron turns with Alex, 44 px "Map ⤢". Dungeon minimap untouched.
- **Map key:** waking **M only**, Ctrl/Cmd/Alt+M ignored; waking L no longer opens it; nothing on K. Dungeon/dream M and L unchanged.

### Old saves (choice and why)
Old saves have no fog field. They load with: Bronzeville + the hood at the saved drop point + the blocks of any woman whose home Alex has visited (her outfit flag). Reason: a returning player shouldn't see places they've obviously been as "unexplored", and we can't recover a real walk history. Since fog is display-only, getting it wrong costs nothing in play. Unknown ids are dropped and Bronzeville is always present. Saves that already have the field (and fresh saves) load unchanged; the identity tests prove that.

## Results (local)
- Sim (Act II base): suite 830 → 848 (+18), with the same 8 local failures. tsc 0, vite build 0. The new test passes 18/18.
- Full stack (`_stack/s_city` = Act II + hall-cam + later-gates + diner-mall drafts + this package): see the final report. Part A READY on s_diner (H1_EXPECT 21, H1 changed 21). Part B READY on s_city.
- prove_readback: see `_logs/prove.log`.
- Screenshots (DOM/SVG only, no WebGL): `/workspace/city_map_grok/_shots/`.

## Known issues
- The slot count per method is a placeholder (1). GM must not treat it as decided.
- 35th–IIT station has no model in the build. Its L stop lands on the home pin (placeholder), and on the minimap its glyph sits on the house glyph.
- The L to any non-home hood drops at the hood pin, not a real station.
- Dungeon M still opens the stairs/floor-exit panel, not the explored-tile sheet (gap G14, unbuilt); left as is on purpose.
- The minimap is schematic: two cross streets plus pins and fog rings. It doesn't draw real blocks the way the mock does, and the Bronzeville-scene minimap shows no pins.
- The geographic zoom map panel (§16: "not asked to ship yet") is not built. The panel is still Grok's district/hood list with new labels and a Confirm card.
- The dock button still reads "L map"/"Map" as before (no relabel).
- `arrive(ward, "ride")` (the legacy ward path) still uses the train scene. Only `goHood` changed.
- freshSave money is $42 vs Canon $40 (untouched).
- Banner copy for the L and bus is new and invented ("The L. Sox-35th, then the stairs down to the street." / "The three-dollar bus."). It needs a Story Editor look.

## Risks
- Save shape grows one optional field. Migration is covered by tests, but a wrong merge in normalizeSave's complete-check would rewrite every old save on load (the identity tests catch this).
- The waking L key stops opening the map. Players with muscle memory will notice.
- Pausing the clock covers the map only. Other panels (journal, phone) are left to rc7-save-settings.
- Overlay/store merges with later packages: the touched functions are listed in MERGE_INSTRUCTIONS §5.
- Coexistence was checked against the later-gates and diner-mall packages as they stood at 16:39 CT (safe.diff shas in the report). If either changes, re-run Part A on the new stack.

## Spec ambiguities (listed, not resolved)
1. Slots per method (placeholder 1 each). Should a late-night trip be allowed? It's currently capped at late and still allowed.
2. Whether walking home costs a slot.
3. "Collector" isn't defined in the build. I used the 16 m hood-pin reach.
4. 35th–IIT location (no station model).
5. Where the L drops in non-home hoods.
6. Dungeon M should become the explored-tile sheet (G14), and the build doesn't do that yet. Should modifiers be ignored in the dungeon too? They currently aren't.
7. Shift+M is allowed (the spec names Ctrl/Cmd/Alt only).
8. Which other panels pause the clock.
9. Minimap range (40 m placeholder) and what the Bronzeville-scene minimap should show.
10. The dock label "L map" vs "Map".
11. Whether the §16 panel is in scope.
12. New banner copy.
13. P/J modifier rules (left to save-settings).
14. Money 42 vs 40.
15. The legacy `arrive(ward, ride)` train path.

## Post-publish PF walk checklist (only after GM approves and it's published)
- [ ] In the city, **M** opens the map; **Ctrl+M / Cmd+M / Alt+M** do nothing; **L** and **K** do nothing in the city.
- [ ] Fares: Walk free; L free; **Bus $3** offered on every hood; Taxi $30 + distance; money changes exactly by the fare.
- [ ] Every trip asks for Confirm; Cancel costs nothing; each trip advances the time slot (by the configured count).
- [ ] **Clock pause:** with the map open, Pass hour/H does not advance time; after closing, it does.
- [ ] **Day 1 reveal:** new game → only Bronzeville is explored; every other row says "· unexplored".
- [ ] **Fog after reload:** walk into a new hood, save, reload → it stays explored. Load an old save → Bronzeville + visited places explored, no crash.
- [ ] **Both home stations:** "L · Sox-35th" and "L · 35th–IIT" each land in the city (no train scene), at different spots.
- [ ] **Minimap north-up:** turn Alex in a full circle → the map layer and N pip stay fixed and only the chevron turns.
- [ ] **Mobile layout:** minimap 112 px plus a 44 px "Map ⤢" button that opens the map; the Confirm card fits at 390 px wide.
- [ ] **Dungeon keys:** in a dream hall, M and L still open the hall/stairs panel as before; the dungeon minimap is unchanged.
