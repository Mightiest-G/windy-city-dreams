# Windy City Dreams story packs (export for Muse)

Copies of local packages, exported unchanged. Each pack keeps its own `SHA256SUMS`.

## Shipped / Verified Packs (Dec 24, 2026)

- `anya_pre52_v3_3/` from `/workspace/research/wcd-scenes/anya_pre52_v3_3/`. Start with `README_anya_pre52_v3.md` and `BUG_TRIAGE_HANDOFF_anya_pre52_v3.md`. Tests: `tests/anya_pre52_bt.test.mjs`.
- `riley_pre65_v3/` from `/workspace/research/wcd-scenes/riley_pre65_v3/`. Start with `README_riley_pre65_v3.md` and `BUG_TRIAGE_HANDOFF_riley_pre65_v3.md`. Tests: `tests/riley_pre65_bt.test.mjs`.
- `diner_mall_v3/` rc7-diner-mall v3. `diner_mall_package_v3.md` is the release-gate v3 writeup. `package/` holds the package docs, `safe.diff`, scripts, manifest and test from `/workspace/diner_mall_grok_v3/`.
  The 83 GLBs under `public/models/` (diner, parks, storefronts) are not in this repo; they are on the R2 bucket `windy-city-dreams-assets`. `package/SHA256SUMS` still lists them, so check those 83 against R2. `art_rename/backup/`, `_logs/` and `_stacks/` are omitted. WCD-2780 stays held.

## Additional Story Packs Exported for Story Batch 1 & Batch 2 Phase E (Dec 26, 2026)

- `six_women_pregate_audit_v1/`: pre-gate route audit and staged scenes for Amber (12, 17, 28, 50, 57), Sarah (22, 27, 64), Lily (8, 13, 18, 19, 26, 66), Jess (15, 21, 25, 36, 60), and Olivia (30, 67). (Note: separate per-woman standalone packages like `anya_pre52_v3_3/` / `riley_pre65_v3/` have not been authored yet; this audit + `muse_story_pack_v1_1/` + `v4.3.3_handoff/` are the active staged specs for those five women.)
- `muse_story_pack_v1_1/`:
  - `01_MISSING_FIRST_DATES_v1.md` / `.json` (Anya 4, Jess 5, Sarah 10, Olivia 30)
  - `02_DREAM_FLOORS_STORY_SPEC_v1.md` / `.json` (Palace, Labyrinth, Nightmare, Final Dream)
  - `03_291_BEATS_ALIGNMENT_v1.md` / `.json` (291→293 beat alignment)
  - `04_AMBER_PRE83_CLEANUP_v1.md` / `.json` (Amber pre-83 cleanup & Scene 28 variants)
  - `05_THREE_SKIPPED_BEATS_v1.md` / `.json`
  - **Pending Gabriel creative sign-off:** Keep ADAPTED wheel lines, Scene 28 continuity variants, per-woman finish-by schedules, and Palace/Labyrinth/Nightmare floor-count alignment behind config flags until Gabriel rules.
- `v4.3.3_handoff/`: later-gate home/repair turn-away spec, reachability/coverage, and `loc/en.later_gates.v4_3_3.json` for all 7 women.
- `act2_v1_1b/`: latest Act II script, loc, route, and playthrough package (supersedes `act2_v1_1a/`, incorporating GM N5/N6 rulings in `CHANGES_v1_1b.md`).

## Story & Canon Reference Specs (`docs/story/`)

- `docs/story/WCD_Canon_Rulings.md`
- `docs/story/WCD_Scene_List_293.txt`
- `docs/story/WCD_291_Scene_Dialogue_Assignment_v2_scored.txt`
- `docs/story/WCD_Dialogue_Spec.md`
- `docs/story/WCD_Master_Design_Bible.md`
- `docs/story/canon-draft-alexa-refuse.md`
