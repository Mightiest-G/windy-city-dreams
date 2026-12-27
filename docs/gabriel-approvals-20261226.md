# Gabriel approvals — 2026-12-26 (implemented rc26-tasks361-380)

Recorded from Gabriel's approvals relayed 2026-12-26. Each item names where
it landed in code. Items are decisions, not proposals; the pending list in
`docs/pending-gabriel-decisions.md` was updated to remove what these settle.

1. **Scene 65 Riley home pass** — write it in canon voice.
   `src/game/content.ts`: `riley_home` keeps the approved invite line and
   wheel; "Stay with it" now chains `riley_home_2` → `riley_home_3` →
   `riley_home_4` (private rough-cut pass, journal entry). Turn-away
   unchanged.
2. **Alexa "Hold On" prose** — write it.
   `src/game/act9-10-nodes.ts`: `act9_hold_on_1..5` plays after the Hold on
   choice (and on replay Continue), then chains to scene 256. Mechanics
   unchanged (TRUE_LOCKED, toll, ember, coma +2 weeks, 255 skipped).
3. **Epilogues** — short epilogue per woman (21: Good/Neutral/Bad × 7) plus
   SIGMA / LONER / LOSER. `src/game/endings.ts` `EPILOGUES`, shown by
   `endingCard`; TRUE keeps the canon finale prose (288–293).
4. **ADAPTED lines approved as canon/display**, including Olivia scene 205
   turn-away: `LOC_S205_OLIVIA_TURNAWAY_01/02` + `LOC_S205_ALEX_TURNAWAY_03`
   now display in banner + Conversation Log (`src/game/store.ts`).
5. **GAP approximate splits approved.** The GAP list stays
   89, 90, 102, 104, 106–109, 111, 112, 117–119, 127, 151, 154, 161, 163,
   164, 171, 172, 179, 183, 186, 188, 190, 209. Covered prose plays inside
   its collapsed chain; `scripts/reachability-report.mjs` documents each
   GAP scene's covering chain as the approved approximate split. 89/90
   share prose L3737–L3767 (approximate split ~L3752). Update (rc33,
   batch7 tasks 509–511): that prose range was ported verbatim and 89/90
   were wired in play order 88 → 89 → 90 → 91 under this approved split,
   as the batch7 slice-1 instruction directed. Gabriel's approval here
   is the approximate split (item 5); no separate approval of the wiring
   itself is recorded beyond item 5 plus that batch7 instruction. The
   remaining 25 GAP scenes stayed covered by their collapsed chains
   until rc51. Update (rc51-sigma-gap25): all 25 were split into their
   own nodes under this approved approximate split — chain lines
   partitioned verbatim, no duplication or loss (1142 lines before and
   after), play order unchanged; no GAP scenes remain (reachability
   290 wired / 0 GAP / 3 documented unwired / 0 unreachable of 293).
6. **Thresholds kept**: TRUE all ≥ +320, Good ≥ +290, Bad ≤ −150
   (`endings.data.ts` BANDS / TRUE_RULE unchanged). **Legacy padding
   stripped**: `amber_2_*` / `lily_2_*` / `olivia_2_*` phone beats deleted;
   `amber_return` / `lily_return` / `olivia_room` triggers removed from
   `activeStory`, objective and open promises; `normalizeSave` clears the
   pending flags (history `*_done` flags stay; nodes remain unreachable).
   **Generous finish-by**: +21 grace days on every non-mandatory pack
   deadline (`story-packs.ts` `FINISH_BY_GRACE_DAYS` / `effectiveFinishBy`).
7. **Gifts**: $25+ depending on the gift, variety catalogue, limit 1 gift
   per 5 days. Interpretation implemented and recorded here: **per woman
   per 5 days** (a gift to Riley does not lock out Amber), affinity stays
   **+5** (the existing per-act extra value). `src/game/gifts.ts`:
   16 gifts, $25–$150, per-woman favorites; cooldown stored as
   `save.giftLastDay[who]` (normalize-safe, old saves = never gifted);
   Bonds panel lists the selected woman's gifts with prices/cooldown.
15. **Alex shoulder R2 swap approved.** Local files exist
    (`~/workspace/windy-city/alex-shoulders/alex-shoulders-rigged.glb`
    14 MB, `alex-shoulders-textured.glb` 150 MB) but no safe in-repo R2
    upload route is evident (the game only reads the public R2 base;
    `models/alex.glb` is what `city-view.tsx` preloads). **Pending upload**:
    upload the rigged/decimated shoulder GLB to R2 as `models/alex.glb`
    (or a new key + one-line path change) from an environment with R2
    write credentials, then verify with publish smoke online HEAD checks.
    No code change made for this item in this slice.

## Batch 5 slice 4 (361–380) under these approvals

- 368: Hold On prose is now wired (was "stays unwired pending").
- 373: GAP list unchanged; approximate splits approved and documented
  (reachability report), not re-chained.
- 376: ADAPTED `LOC_S205_*` is now referenced/displayed (was guard-asserted
  unreferenced).
- 378: owner decisions updated — Gift, scene 65, Hold On, epilogues,
  ADAPTED, GAP splits, legacy strip, finish-by are decided above.
  Difficulty preview remains pending.

## Approvals 8-12 decided 2026-12-27 (rc40-approvals8-12)

8. **Dreamstone heal or Dreamage currency, no stat boost**: heal 16 HP
   or break into 6 Dreamage (`DREAMSTONE_HEAL`/`DREAMSTONE_DREAMAGE`).
9. **Grid combat**: 16x16; defeat wakes in the basement losing half of
   stones/Dreamstones/Dreamage and bag inventory except story items;
   a forward move costs the turn (enemy phase after the step); dungeon
   floors are rooms connected by corridors (Guided Fate Paradox style),
   no sealed arena.
10. **Home-gate wheels/pop-ups added** for scenes 83/93/134/166:
    seven-flavor wheel (empathetic canon) + Stay/Help/Leave pop-up,
    then the verbatim canon home chain continues either way.
11. **Parents' house interior wired from R2**
    (`models/shells/parents-house-int.glb`, HEAD 200): Bronzeville door
    prompt, `parents` scene, exit back outside. No occupants invented.
12. **153-cover layout**: denser hood-cover shift search + skyline-ring
    bound; exactly 153 places/boxes under the same collision checks.
