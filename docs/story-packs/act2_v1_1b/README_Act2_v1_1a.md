# WCD Act II script v1.1a: README (scenes 38–77, REVIEW ONLY)

> **PROVISIONAL, pending Grok source sync.** Built from the local `/workspace/repos/WindyCityDreams/docs` snapshot (full hashes are in `wcd_act2_script.v1_1a.json` → `sources_sha256`). It is not claimed as current live canon, has not been sent to Bug Triage, and is not for implementation or publication. No official source files were changed.

This is a **new v1.1a package**. It applies the Game Master QC of Act II v1.1 (November 29, 2026): remaining items 1–4 and rulings R1–R6, on top of the v1.1 fixes. The v1 files in `/workspace/research/wcd-scenes/act2_v1/` and the v1.1 files in `/workspace/research/wcd-scenes/act2_v1_1/` were left untouched.

Act I remains in `/workspace/research/wcd-scenes/v4.2b/` and was not modified. Live tree cited for mapping: `/workspace/wcd-rc7-city-fix3/src/game` (the v1.1 QC notes that `content.ts`, `scenes.ts`, `logic.ts`, `endings.data.ts`, `dungeon.ts`, `dream.ts` and `store.ts` have the same md5 as in `wcd-rc7-house-fix2`).

## Act II package

- `WCD_Act2_script.v1_1a.md` — reviewable script
- `wcd_act2_script.v1_1a.json` — the same content as data, with LOC keys, raw scores, provenance and validation
- `loc/en.act2.v1_1a.json` — LOC strings (`LOC_S###_<SPEAKER>_<INTENT>_NN`)
- `wcd_act2_route.v1_1a.json` — scene-level attend/skip/home-gate graph
- `act2_playthroughs.v1_1a.json` — three walked playthroughs (canon all-attend, mandatory-only, Anya home-gate fail)
- `LIVE_REPLACEMENT_PACKAGE_v1_1a.md` — live nodes 38 (`alexa_intro`), 42 (`mirror_gate`), 52 (`anya_room`), plus the scene-66 `lily_chocolate` map, rulings R1–R4, and flagged live conflicts
- `CHANGES_v1_1a.md` — per-fix status against the v1.1 review

## Supporting files

- Validation: `build_output.v1_1a.json`, `route_coverage_v1_1a.json`
- Generators: `act2_data.py`, `build_act2_script_v1_1a.py`, `route_coverage_v1_1a.py`

Later-gates files stay in `/workspace/research/wcd-scenes/v4.3/` and were not modified. This package **reuses** the v4.3 turn-away lines for `anya_home_052` and `riley_home_065`; it does not rewrite that package. **Scene 52 ships with or after the later-gates package** (ruling R1). The gates package has to be approved before or with the release that puts 52 live.

## Rebuild (run in this folder)

```
python3 build_act2_script_v1_1a.py > /tmp/act2_v11a_build.log && python3 route_coverage_v1_1a.py
```

## Coverage (actual)

- **40 scenes, all scripted** (38–77). Act range from `WCD_Scene_List_293.txt` L3.
- **9 scored wheels** (50, 52, 53, 57, 60, 64, 65, 66, 67) and **31 no-wheel scenes**.
- **63 wheel options: 7 for every wheel, none missing.** 9 are verbatim prose (the canon pick in every wheel). 54 are ADAPTED. All 9 canon options are verbatim.
- Pop-ups: 48, 50, 52, 53, 57, and 65. Scene 65 is **one choice only**; the canon pick is Help (+10), plus Riley’s canon-pick bonus +1.5. Face values Stay +5 / Help +10 / Leave −15 (user, Oct 12, 2026).
- No-show −15 applies only on date-flagged scenes: **52, 53, 65**. Skipping 52 costs −15 once; the auto-skip of 53 does not add a second no-show.
- **Chocolate, scene 66**, mapped onto live `lily_chocolate` (not new content). If 66 is skipped, there is no later chocolate by text.
- **Home gates** at Anya 52 and Riley 65 (threshold +20). Turn-away (user, Nov 22, 2026, 1:58 PM CT): below the gate she turns Alex away, that phase is skipped as if it happened, and the story continues. There is no make-up, and the route is not shut. **Q1 is settled.**
- **No endings in Act II.**

## Scoring

Raw v2 scores. No per-woman multiplier (user, Nov 15, 2026). Starting affinity is the Act I v4.2b raw end: Riley 47.5, Amber 7.0, Lily 88.0, Anya 48.0, Jess 24.0, Sarah 30.0, Olivia 4.0.

Canon path at the end of Act II:

| Woman | Act I end | Act II delta | Act II end |
|---|---:|---:|---:|
| Riley | 47.5 | +21.5 (Empathetic +10, Help +10 at 65, canon bonus +1.5) | **69.0** |
| Amber | 7.0 | +23 (Direct +10 and Help +10 at 50; Deflect −7 and Help +10 at 57) | 30.0 |
| Lily | 88.0 | +5 (Flirt 0 at 66, chocolate accept +5) | 93.0 |
| Anya | 48.0 | +24 (Empathetic +10 and Stay +5 at 52; Empathetic +4 and Stay +5 at 53) | 72.0 |
| Jess | 24.0 | −4 (Empathetic at 60) | 20.0 |
| Sarah | 30.0 | +20 (Help +10 at 48; Direct +10 at 64) | 50.0 |
| Olivia | 4.0 | +4 (Deflect at 67) | 8.0 |

Jess ending Act II at +20 is **not a gate event**. Her home gate is scene 166. Help at scene 57 stays +10.

## Erratum (ruling (e), carried from v1.1)

True-path §3 cites “real talent… worth the risk” for scene 53; those words are in scene 52 (prose L2239, L2260). Scene 53’s canon option remains the Empathetic answer at L2305. The five true-path wheels are kept.

## Validations (script, all passing)

- 0 errors and 0 warnings. Every `PROSE Lnnn` verbatim line is a substring of `WCD_Story_Prose.txt`.
- Speaker-attribution check: all 61 TSV rows match `should_be`. L3014 (“Remember, Alex, the palace isn’t here to help you…”) is Alexa, with LOC re-keyed to `LOC_S069_ALEXA_LINE_08`. The vocative check now catches mid-line names (`Remember, Alex, …`) and runs on lines, wheel options, reactions, chocolate lines and variants. L1711 is Real Alex (confirmed, R5).
- `route_graph.py check` returns **ok**. `loc_keys.py check` returns **756 keys, 0 issues**. Route coverage: **acyclic**, **0** edges not on a complete path, 15,925,248 start→end paths.
- Three playthroughs: canon all-attend (40 scenes, Riley ends at 69.0), mandatory-only (38–46 and 68–77), and Anya home-gate fail (turn-away, 53 skipped, 54 and 55 still play).

## Implementation notes

- Combat hooks (ruling (a)): 42 = chamber lines then the floor-4 Mirror Self fight (`mirror` / `mirror_dead` stay at 42); 43 = new floor-5 Real Alex hook (`real-alex`).
- Dungeon layout is the Oct 25, 2026 12:14 PM CT user ruling (GDD L785–787, L837). Floor 4 is three Mirror Selves; floor 5 is Real Alex. The user’s words: “And both of these floors you only fight the bosses.”
- Scenes 38 and 69 play the prose verbatim; the live hub layout stays (R2). Bug Triage should stage the camera so Alexa’s gesture matches the screen.
- The drawer stone (`found_stone`) is the same stone he holds at 38. Live dream access is kept by default (R3).
- Setup texts still arrive if their source scene is skipped (50, 53, 56). Scene 54 has a skip/turn-away variant. Spoken variants for “57 if 50 skipped” and “64 if 48 skipped” remain deferred (R6); that does not block the handoff.

## Open questions

Only the two optional items left in `WCD_Act2_script.v1_1a.md` (whether dream access should wait until Act I ends — GM default is to keep live access; and whether the unnumbered 57 extra penalty should ever score — only a user number would make it score).
