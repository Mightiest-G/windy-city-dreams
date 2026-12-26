# Windy City Dreams — Muse Story & Narrative Batch 1 (Tasks #1–#100)

- **Prepared by:** Story Editor
- **Date:** 2026-12-26 (America/Chicago)
- **Repo baseline audited:** `Mightiest-G/windy-city-dreams` `origin/main` @ `4c7d71d` (`4c7d71d11fb4668d4e54d691cf8864851636df80`, *"Real audio: 6 BGM title/district + 103 SFX mapped, replace procedural tones"*)
- **Scope:** Windy City Dreams story & narrative only. Do **not** mix with Rich Integrity, Creamy Chronicles, or Digital Delta. Do **not** edit read-only originals (`WCD_Story_Prose.txt`, `WCD_Story_Beats.txt`), `src/lib/`, `server/`, auth, or `.vercel/`. Keep **0 `.glb` files** in git and `.output`.
- **Standing Canon Locks (do not alter):**
  - 293 scenes total (scene 184 = Lily's nightmare; scene 192 = Jess's "I've been cleared" phone call; steroid planter stays a mystery).
  - 25 endings (7 × Good/Neutral/Bad + True, Loser, Sigma, Loner); affinity `−500..+500` (starts 0); gates `≥0 / ≥+20 / ≥+40`; Bad `≤−150`, Good `+290`, TRUE `+320` + Alexa sacrificed at 253–255; wheel `+10/+7/+4/0/−4/−7/−10` raw; pop-ups Stay `+5`, Help `+10`, Leave `−15` raw; no per-woman multiplier; no pop-up halving; Riley `+1.5` on canon picks; Gift `+5`.
  - Turn-away rule: no reopen, no make-up, skipped scenes score nobody; global old-save turn-away stands.
  - Approved turn-away rulings: Lily plays 138–144 with the approved one-line bridge on 138; Olivia skips 198–199 & softens 286 after both turn-aways; Amber skips 203–204; all 5 drafted turn-away/bridge lines approved.
  - Lily chocolate = scene 66 (accept `+5` & `+25%` max DE; refuse `−5`).
  - Locked combat numbers untouched: 200 HP, floor enemies, softer Mirror reflect, Body spear/gloves, 2-phase fear shield.

---

> **Repo Spec Paths (`main`):**
> - Story packs: `docs/story-packs/anya_pre52_v3_3/`, `docs/story-packs/riley_pre65_v3/`, `docs/story-packs/six_women_pregate_audit_v1/`, `docs/story-packs/muse_story_pack_v1_1/`, `docs/story-packs/v4.3.3_handoff/`, `docs/story-packs/act2_v1_1b/`
> - Story & canon specs: `docs/story/WCD_Canon_Rulings.md`, `docs/story/WCD_Scene_List_293.txt`, `docs/story/WCD_291_Scene_Dialogue_Assignment_v2_scored.txt`, `docs/story/WCD_Dialogue_Spec.md`, `docs/story/WCD_Master_Design_Bible.md`, `docs/story/canon-draft-alexa-refuse.md`
> - Raw user manuscripts (`WCD_Story_Prose.txt`, `WCD_Story_Beats.txt`) remain read-only originals in private archive (`gabriel-archive-private`) and are intentionally not committed to this public repo.
## Phase A — Immediate Story Bug Fixes & Runtime Polish (Tasks 1–15)

1. Fix Scene 52 duplicate line in `src/game/story-loc.gen.ts` (`LOC_S052_ALEX_RXNEMPATHETIC_01` verbatim-duplicates `LOC_S052_ALEX_LINE_13`) so picking Empathetic plays only the distinct reaction before line 13.
2. Replace the single-block `postWheel.text` dump in `src/game/overlay.tsx:699` and `src/game/store.ts` with paginated/line-by-line advancement so Scene 52 lines 13–31 (and all long post-wheel scripts) never clip at `"Like I wasn't just"`.
3. Add a Scene 52 Low/Empathetic regression test in `scripts/story-packs.test.mjs` asserting zero duplicate line-13 text and full step-by-step display of lines 13–31.
4. Replace the `riley_home` Scene 65 stub in `src/game/content.ts` and `src/game/story-loc.gen.ts` with canon prose, 7-flavor wheel (`specScene(65)`), and post-wheel dialogue while keeping the approved 3-line turn-away (`LOC_S065_RILEY_TURNAWAY_01/02`, `LOC_S065_ALEX_TURNAWAY_03`).
5. Wire Scene 53 (`"Anya's apartment — Talking about dreams"`) into `src/game/content.ts`, `src/game/scenes.ts` (`GROK_SCENES`), and `src/game/story-loc.gen.ts`, gated behind `!anyaSkips53(save)` (skipped on Leave or home turn-away).
6. Extend `src/game/dialogue.gen.ts` from scenes 1–77 to all 293 scenes (from `WCD_291_Scene_Dialogue_Assignment_v2_scored.txt` in 293-scene numbering) and verify `validateScene()` returns 0 errors on every scene.
7. Update `sceneHeader()` in `src/game/conversation-log.ts` so all 293 scenes render `"Scene N · Act A · Location · Title"` from `SCENES` metadata even when a scene has no wheel entry in `dialogue.gen.ts`.
8. Update Conversation Log wiring in `src/game/store.ts` and `src/game/conversation-log.ts` so each paginated `postWheel` line logs once on display with no duplicates and retains wheel flavor chip + outcome + L4 delta toast.
9. Add a strict `GROK_SCENES` / `grokScene()` registry test in `scripts/story-packs.test.mjs` verifying every mapped node exists in `src/game/content.ts`, no unnumbered `_return`/`_later` nodes match, and `GROK_PHONE_SCENES` never count as attendance.
10. Extract shared second-date, home, repair, and burnout-expiry helpers in `src/game/story-packs.ts` and `src/game/logic.ts` so all 7 women reuse the proven Anya/Riley gate and burnout state machine.
11. Lock standing affinity/gate invariants in `scripts/story-packs.test.mjs`: `GATES_ENFORCED` on all 7 women (`≥0 / ≥+20 / ≥+40`), global old-save turn-away (no grandfathering), no per-woman multiplier, no pop-up halving, and Riley `+1.5` canon bonus only.
12. Wire the `Gift` extra (`+5` raw, once per woman per act, no canon bonus) in `src/game/affinity.ts`, `src/game/store.ts`, and `src/game/content.ts` with per-act save tracking and unit tests.
13. Enforce `FREE_LOOP_CAP_PER_DAY` in `src/game/affinity.ts` and `src/game/logic.ts` so repeatable no-cost tone talks and taxi bumps cannot farm affinity past the daily cap, with unit tests.
14. Verify optional affinity pop-up controls (`Stay +5`, `Help +10`, `Leave −15` raw; `Leave` requires second press; `Dismiss` = 0) work across all newly wired scenes in `src/game/overlay.tsx` and `src/game/store.ts` with unit tests.
15. Run Phase A gate check: `npm test`, `anya_pre52_bt.test.mjs` (54/0), `riley_pre65_bt.test.mjs` (37/37), `npx tsc --noEmit`, and `npm run build` (0 GLBs).

---

## Phase B — Remaining 5 Women Pre-Gate & Early-Act Routes (Tasks 16–40)

16. Wire Amber scene 12 (second-date gate `≥0`: `"Fancy restaurant — Amber's investor dinner"`, `"Second date skipped."` below 0) and scene 17 into `src/game/content.ts`, `src/game/scenes.ts`, and `src/game/story-loc.gen.ts` using canon prose (`muse_story_pack_v1_1/04_amber_pre83_cleanup.v1.json`).
17. Wire Amber pre-home scenes 28, 50, 57, and 78 (`"Downtown café — Helping Amber"`) with 7-flavor wheels and pop-ups in `src/game/content.ts` and `src/game/story-loc.gen.ts` (keep scene-28 continuity variants cleanly flagged pending Gabriel approval).
18. Wire Amber home gate scene 83 (`≥+20`: `"Amber's studio apartment — Pitch preparation"`) + turn-away path (no reopen, no make-up, skips home phase) in `src/game/story-packs.ts`, `src/game/content.ts`, and `src/game/logic.ts`.
19. Add Amber's phone invite chain with configurable finish-by schedule and guard legacy padding (`amber_2_stood/flirt/person`, `amber_return`) behind a config flag ready to strip on Gabriel's go-ahead.
20. Add `scripts/amber-pre83.test.mjs` verifying Amber's arrival ledger at scene 83 (`min −135 / canon 50 / max 110`), scene 12 second-date skip, scene 83 turn-away, and burnout-before-deadline handling.
21. Upgrade Jess scene 5 (`jess_room`, dawn track) in `src/game/content.ts` and `src/game/story-loc.gen.ts` from raw Grok text to canon prose with 7-flavor wheel (`specScene(5)`, Jess front-load rescore, no canon bonus).
22. Wire Jess scene 15 (second-date gate `≥0`: `"Jess's training area — Preparing for the 5K"`, `"Second date skipped."` below 0) plus Act I scenes 21, 25, and 36 with wheels and pop-ups.
23. Wire Jess pre-home scenes 60, 80, 91, 92, and 165 (`"Park — Alex finds Jess"`) into `src/game/content.ts`, `src/game/scenes.ts`, and `src/game/story-loc.gen.ts`.
24. Wire Jess home gate scene 166 (`≥+20`) + turn-away path + post-home Act VI scenes 167–172 (`"Jess's apartment — Preparing for the review"`) in `src/game/story-packs.ts` and `src/game/content.ts`.
25. Add `scripts/jess-pre166.test.mjs` verifying Jess's arrival ledger at scene 166 (`min −130 / canon 44 / max 115`), scene 15 gate skip, scene 166 turn-away, and burnout resolution.
26. Upgrade Sarah scene 10 (`sarah_room`) in `src/game/content.ts` and `src/game/story-loc.gen.ts` from raw Grok text to canon prose with 7-flavor wheel (`specScene(10)`).
27. Wire Sarah scene 22 (second-date gate `≥0`: `"City Hall — Sarah's protest"`, `"Second date skipped."` below 0) plus pre-home scenes 27, 64, 79, and 84 into `src/game/content.ts` and `src/game/story-loc.gen.ts`.
28. Wire Sarah home gate scene 93 (`≥+20`: `"Sarah's house — Celebration"`) + turn-away path + scene 94 into `src/game/story-packs.ts`, `src/game/content.ts`, and `src/game/scenes.ts`.
29. Add Sarah's phone invite chain with configurable finish-by schedule and burnout handling via `expirePackNodes` in `src/game/story-packs.ts` and `src/game/logic.ts`.
30. Add `scripts/sarah-pre93.test.mjs` verifying Sarah's arrival ledger at scene 93 (`min −105 / canon 80 / max 90`), scene 22 gate skip, scene 93 turn-away, and burnout resolution.
31. Wire Olivia's mandatory first scene 30 (phone call, `muse_story_pack_v1_1/01_missing_first_dates.v1.json`) into `src/game/content.ts`, `src/game/scenes.ts`, and `src/game/story-loc.gen.ts` with 7-flavor wheel.
32. Wire Olivia pre-second-date scenes 67 and 95 plus scene 96 (second-date gate `≥0`: `"Olivia's front steps — Walking her home"`, `"Second date skipped."` below 0).
33. Wire Olivia Act V scenes 123–127 and 141–142 into `src/game/content.ts`, `src/game/scenes.ts`, and `src/game/story-loc.gen.ts` so her Act VIII repair (`197`) and home (`205`) gates are canonically reachable.
34. Guard legacy `olivia_room` unnumbered padding behind a config flag and enforce Olivia's non-sequential gate order (second `96` → repair `197` → home `205`) in `src/game/story-packs.ts`.
35. Add `scripts/olivia-pre96.test.mjs` verifying Olivia's arrival ledger at scene 96 (`min −30 / canon 12 / max 30`), mandatory scene 30 trigger, and non-sequential gate order checks.
36. Wire Lily scene 8 (second-date gate `≥0`: `"Lily's apartment — Rom-com night"`, `"Second date skipped."` below 0) plus Act I scenes 13, 18, 19, and 26 into `src/game/content.ts` and `src/game/story-loc.gen.ts`.
37. Wire Lily Act III–V pre-home scenes 89, 90, 100, 132, and 133 into `src/game/content.ts`, `src/game/scenes.ts`, and `src/game/story-loc.gen.ts`.
38. Wire Lily home gate scene 134 (`≥+20`) + turn-away path + post-home scenes 135–137 (including scene 136 `boundary` extra `+5` raw in `src/game/affinity.ts`) in `src/game/story-packs.ts` and `src/game/content.ts`.
39. Add `scripts/lily-pre134.test.mjs` verifying Lily's arrival ledger at scene 134 (`min −250 / canon 131 / max 175`), scene 8 gate skip, scene 134 turn-away, and scene 136 boundary bonus.
40. Add `scripts/six-women-gates.test.mjs` confirming all 7 women reach second-date (`≥0`) and home (`≥+20`) gates at canon and max without legacy padding, and verify `npm test`, `tsc`, and `npm run build` (0 GLBs) pass.

---

## Phase C — Mid-Game & Late-Game Story Arcs: Acts IV–VIII (Tasks 41–65)

41. Wire Lily chocolate scene 66 (`"Coffee-shop bench — Lily finds Alex"`) in `src/game/content.ts`, `src/game/store.ts`, and `src/game/story-loc.gen.ts`: canon 7-flavor wheel + chocolate choice (accept = `+5` affinity & `+25%` max DE; refuse = `−5` affinity), with unit test.
42. Wire Act IV waking-world transitions and scene 119 (`"Parents' basement — Genuine awakening"`) into `src/game/content.ts`, `src/game/scenes.ts`, and `src/game/logic.ts`.
43. Wire Act V Anya performance arc (scenes 120 `"The Rusty Note — Anya performs"` through 164 `"Club lounge — Alex talks privately with Anya"`) into `src/game/content.ts`, `src/game/scenes.ts`, and `src/game/story-loc.gen.ts`.
44. Wire Lily scenes 138–144 (`"Boundary confrontation"` → `"Settling Lily back in"`) with the approved turn-away rule: if Lily turned Alex away at 134, still play 138–144 using the approved one-line bridge replacement for scene 138's opening (`v4.3.3_handoff/loc/en.later_gates.v4_3_3.json`).
45. Wire Riley's Act V viral-video arc (scenes 145–155, including scene 152 `"Alex's bedroom — Viral-video humiliation"` with `boundary +5` and `rileyVideo` extra in `src/game/affinity.ts`) into `src/game/content.ts` and `src/game/scenes.ts`.
46. Wire Amber's Act III–V scenes 88, 98, 130–131, 145, and 156 into `src/game/content.ts`, `src/game/scenes.ts`, and `src/game/story-loc.gen.ts`.
47. Wire Sarah's Act VII political-pressure arc (scenes 173–175 `"Sarah's café meeting — Political pressure"`) into `src/game/content.ts`, `src/game/scenes.ts`, and `src/game/story-loc.gen.ts`.
48. Wire Act VII Nightmare waking-bridge and scene 184 (`"String arena — Lily's nightmare boss form"`) ensuring exact 293-scene numbering (`184` = Lily nightmare, `185+` aligned) across `src/game/scenes.ts`, `src/game/content.ts`, and `src/game/dream.ts`.
49. Wire Act VIII opener scene 191 (`"Alex's basement — Waking from the nightmare"`) and post-nightmare waking-world flags in `src/game/logic.ts` and `src/game/content.ts`.
50. Wire Jess's Act VIII repair gate scene 192 (`"Street — Jess's call: cleared"`, `≥+40`) in `src/game/story-packs.ts`, `src/game/content.ts`, and `src/game/story-loc.gen.ts`: keep who planted the steroids a mystery and apply turn-away skip below `+40`.
51. Wire Riley's Act VIII repair gate scene 193 (`"Riley's apartment — Riley is struggling"`, `≥+40`) + approved turn-away and follow-up scene 194 in `src/game/story-packs.ts` and `src/game/content.ts`.
52. Wire Sarah's Act VIII repair gate scene 195 (`"Sarah's house — Sarah's blackmail crisis"`, `≥+40`) + scene 196 + `justify` extra (`−10` raw in `src/game/affinity.ts`) + approved turn-away in `src/game/story-packs.ts` and `src/game/content.ts`.
53. Wire Olivia's Act VIII repair gate scene 197 (`"Street — Olivia on the bench"`, `≥+40`) + approved turn-away rule: below `+40`, skip scenes 198–199 (`"Bench — Olivia opens up"`, `"Street — Olivia chooses herself"`) and score nobody.
54. Wire Olivia's Act VIII pass scenes 198–199 (played when repair gate 197 passes) into `src/game/content.ts`, `src/game/scenes.ts`, and `src/game/story-loc.gen.ts`.
55. Wire Amber's Act VIII repair gate scene 201 (`"Amber's apartment — Amber's illicit plan"`, `≥+40`) + approved turn-away rule: below `+40`, skip scenes 203–204 (`"Business collaboration"`, `"Amber and Riley agree"`) and score nobody.
56. Wire Amber/Riley Act VIII pass scenes 202–204 (played when Amber repair gate 201 passes) into `src/game/content.ts`, `src/game/scenes.ts`, and `src/game/story-loc.gen.ts`.
57. Wire Olivia's Act VIII home gate scene 205 (`"Olivia's new home — Alex offers help"`, `≥+20`) + approved turn-away (checked independently of repair gate 197) and set the dual-turn-away flag for softened scene 286.
58. Wire Anya's Act VIII repair gate scene 208 (`≥+40`) + approved turn-away + follow-up scene 210 (`"Riley's driveway — Arriving with Anya"`) in `src/game/story-packs.ts` and `src/game/content.ts`.
59. Wire Lily's Act VIII repair gate scene 214 (`≥+40`) + approved turn-away + Act VIII closer scene 216 (`"Lily's bedroom — Morning"`) in `src/game/story-packs.ts` and `src/game/content.ts`.
60. Port all 14 home/repair turn-away LOC keys, continuity variants, Lily 138 bridge, Olivia 286 softened lines, and Anya journal/later-talk keys from `v4.3.3_handoff/loc/en.later_gates.v4_3_3.json` into `src/game/story-loc.gen.ts`.
61. Wire Act IX opener scenes 217–220 (`"Alex's home — Riley's outing arrives"` through road-trip setup) into `src/game/content.ts` and `src/game/scenes.ts`.
62. Wire Diner scene 221 (`"Diner — Anya's bizarre milkshake"`) tied to the Diner-Mall v3 `north-7` diner location in `src/game/content.ts`, `src/game/story-loc.gen.ts`, and `src/game/scenes.ts`.
63. Wire Act IX roadside crash and hospital recovery scenes 222–228 (`"Hospital — Alex's first recovery"`, waking-world scenes with no health-bar fight per `WCD_Canon_Rulings.md` §1) into `src/game/content.ts` and `src/game/logic.ts`.
64. Add `scripts/later-gates-v433.test.mjs` testing all 14 home/repair gates (`+20`/`+40`), independence of home vs. repair checks, Lily 138–144 bridge, Olivia 198–199 skip, Amber 203–204 skip, Jess 192 cleared call, and zero scoring on skipped scenes.
65. Run Phase C verification: `npm test`, `later-gates-v433.test.mjs`, all woman pack suites, `npx tsc --noEmit`, and `npm run build` (0 GLBs).

---

## Phase D — Four Dream Realms & Boss Narrative Beats (Tasks 66–80)

66. Wire Dream Factory floor narrative beats for scenes 39 (path), 40 (entrance), and 41 (machinery hall) on floors F1–F3 in `src/game/dream.ts`, `src/game/dungeon.ts`, and `src/game/content.ts` (keep 5-floor roster and locked combat numbers untouched).
67. Wire Dream Factory F4 Mirror chamber prose (scene 42, `act2_v1_1b` L1648–1753) before the 3 Mirror Selves boss fight and decouple Memory Palace unlock from the legacy `"Old factory floor"` `mirror_dead` path (`src/game/dungeon.ts:2074`, `src/game/logic.ts:1805`).
68. Wire Dream Factory F5 Real Alex pre-fight & mirror break-object prose (scene 43, `act2_v1_1b` L1759–1852) so `real_alex_gate` opens automatically on F5 entry (`src/game/act2-v11a.ts`, `src/game/dungeon.ts`).
69. Wire Dream Factory exit scenes 44 (`"The Reality door"`), 45 (`"White-light threshold"`), and 46 (`"Awakening with the stone"`) from `muse_story_pack_v1_1/05_three_skipped_beats.v1.json`, replacing the bare `hallEpilogue("factory")` journal line.
70. Wire Memory Palace entry and corridor story beats (scenes 68–72: Crossroads return, Palace exterior, Hall of Memories, forgotten memories) in `src/game/dream.ts` and `src/game/content.ts`.
71. Wire Memory Palace Puppetmaster boss story sequence (scenes 73–76: meeting Puppetmaster, refusing surrender, Lily light-form ally summon appearance, string-mass break & victory) in `src/game/dream.ts`, `src/game/dungeon.ts`, and `src/game/content.ts`.
72. Wire Memory Palace floor narrative beats per `muse_story_pack_v1_1/02_dream_floors_story_spec.v1.json` (preserve locked combat stats; flag any floor-count change separately if a balance sim is required).
73. Wire Conscious Labyrinth entry, high-school memories, and central chamber story beats (scenes 101–105) in `src/game/dream.ts` and `src/game/content.ts`.
74. Wire Conscious Labyrinth climax and exit choice (scenes 106–112, including scene 111 `"Plain door — Choosing uncertainty"` exit choice and scene 112 `"Field of stars"`) in `src/game/content.ts` and `src/game/dungeon.ts` (no mid-fight flee per `WCD_Canon_Rulings.md` §2).
75. Wire Nightmare Realm Act VII entry and boss story beats for Riley (178–180, chest camera break object), Anya (181, correct chains break object / wrong chain 100 HP warning), and Amber (182–183, golden heart break object) in `src/game/dream.ts` and `src/game/content.ts`.
76. Wire Nightmare Realm Act VII boss story beats for Lily (184, dependency strings break object), Jess (185–186, Break only after Overextended turn 6+), Sarah (187–188, Reject replaces Break if no `justify` line used), and Olivia (189–190, scepter & crown break object) in `src/game/dream.ts` and `src/game/content.ts`.
77. Wire `nightmareReject` extra (`+10` raw once per woman when rejecting her nightmare without insulting her, `src/game/affinity.ts` and `src/game/endings.data.ts`) across all 7 Nightmare Realm boss resolutions.
78. Wire Dream defeat & checkpoint narrative beat (`WCD_Canon_Rulings.md` §2: wake at Crossroads or Act IX hospital bed, zero affinity drop, `"shaken"` flag blocking weaving for 1 waking day) in `src/game/logic.ts` and `src/game/dream.ts`.
79. Wire Act IX Death realm story beats (scenes 229–252: Graveyard, Scythe form + braziers, Ferryman + barge chains, Judge + scales, Cosmic void + recovering memories + Death's glowing heart) in `src/game/dream.ts` and `src/game/content.ts`.
80. Add `scripts/dream-realms-story.test.mjs` verifying all 4 realms' story beats, break-object narrative hooks, scenes 43–46 exit flow, `nightmareReject` once-per-woman cap, `"shaken"` defeat flag, and unchanged combat locks (200 HP, floor enemies, softer reflect, Body spear/gloves, 2-phase fear shield).

---

## Phase E — Acts IX–X Climax, All 25 Endings & 293-Scene Route-Coverage QA (Tasks 81–100)

81. Wire Cosmic Void Alexa sacrifice choice (scenes 253–255: Death's question `"Do you accept the fragility of life, or will you cling to what must be let go?"`, **Let her go** → `sacrificeAlexa` vs. **Hold on** → `refuseAlexa`) in `src/game/content.ts`, `src/game/store.ts`, and `src/game/endings.ts`.
82. Enforce `REFUSE_RULE` (`TRUE_LOCKED`, cross-load `REFUSE_LEDGER_KEY` persistence, Hold on = valid story end, never a loss/game-over) in `src/game/store.ts` and `src/game/endings.ts` with unit tests covering manual save reload.
83. Wire Act X waking recovery and group/woman visit scenes 256–285 (Hospital wake 256, Amber surprise outfit 270, Olympic stadium celebration 280, and remaining Act X beats) into `src/game/content.ts`, `src/game/scenes.ts`, and `src/game/story-loc.gen.ts`.
84. Wire scene 286 (`"Olivia's place — Visiting Olivia"`) with the approved dual-turn-away softened variant (`v4.3.3_handoff/loc/en.later_gates.v4_3_3.json`) when both Olivia 197 and 205 were turned away, vs. standard canon text otherwise.
85. Wire Act X finale scenes 287–293 (`"Entering his new home"` 290, `"Everyone explains their contribution"` 291, `"The final celebration"` 292, `"Alex's new family"` 293) and trigger ending resolution at the Act X climax in `src/game/store.ts` and `src/game/endings.ts`.
86. Wire all 7 **Good** endings (`≥ +290` affinity) with canon epilogue scripts and summary cards in `src/game/endings.ts`, `src/game/endings.data.ts`, and `src/game/overlay.tsx`.
87. Wire all 7 **Neutral** endings (`−149 .. +289` affinity) with canon epilogue scripts and summary cards in `src/game/endings.ts` and `src/game/overlay.tsx`.
88. Wire all 7 **Bad** endings (`≤ −150` affinity) with canon epilogue scripts and summary cards in `src/game/endings.ts` and `src/game/overlay.tsx`.
89. Wire the **TRUE** ending (`sacrificeAlexa` at 253–255 AND all 7 women `≥ +320`) with exact priority over all individual Good and special endings in `src/game/endings.ts` and `src/game/overlay.tsx`.
90. Wire the **Loser**, **Sigma**, and **Loner** special endings (`dreamDays`, `leaves`, `noShows`, `skippableAttended`, tie-breaking order) in `src/game/endings.ts` and `src/game/endings.data.ts`, keeping any unruled GDD-proposal thresholds isolated in `ENDINGS_CONFIG`.
91. Build the playable Ending Epilogue & Credits flow in `src/game/overlay.tsx` and `src/game/store.ts` so completing Act X (or Hold On at 255) renders the resolved ending prose, summary card, unlocked ending badge, and Return to Title (clearing session-only Conversation Log per L3).
92. Update the Journal `EndingsPanel` (`src/game/overlay.tsx:1354`) to list all 25 endings (7×3 woman tiers + True, Loser, Sigma, Loner) with live eligibility checks and spoiler-safe locked titles before Act X.
93. Add `scripts/endings-25.test.mjs` testing reachability of all 25 endings, exact boundary thresholds (`−150`, `−149`, `+289`, `+290`, `+319`, `+320`), `TRUE` priority, `REFUSE_RULE` lock, tie-breakers, and Hold On non-loss resolution.
94. Add a 293-scene route-coverage QA script (`scripts/vn-route-coverage-qa.mjs`) walking `SCENES`, `GROK_SCENES`, `LINES`, `story-loc.gen.ts`, and `endings.ts` to assert 0 orphan dialogue nodes, 0 dead jumps, 0 missing `LOC_*` keys, and 0 unreachable endings.
95. Add `scripts/timeline-293.test.mjs` verifying `SCENE_COUNT === 293`, scene 184 = Lily nightmare, scene 192 = Jess cleared call, `from292()` shift accuracy, and exact Act I–X scene ranges (`1–37` through `256–293`).
96. Add `scripts/conversation-log-293.test.mjs` verifying every scene 1–293 produces a valid `"Scene N · Act A · Location · Title"` header and L1–L8 invariants hold through pop-ups and ending transitions.
97. Add `scripts/story-loc-lint.test.mjs` scanning `src/game/story-loc.gen.ts` for duplicate consecutive lines (preventing regressions of the Scene 52 bug), truncated strings, or unapproved placeholder prose.
98. Run regression checks confirming Diner-Mall v3 (`south-16` clearance, `north-7`/`north-10`, `PARKS_SAMPLE_ON = false`, WCD-2780 held), RG7 single level-up banner, `publish-infra` R2 URLs, and real audio (`scripts/audio.test.mjs`) remain 100% green.
99. Run scope & hygiene check confirming `src/lib/`, `server/`, auth, `.vercel/`, and read-only user originals (`WCD_Story_Prose.txt`, `WCD_Story_Beats.txt`) are untouched and **0 `.glb` files** exist in git or `.output`.
100. Run full Batch 1 acceptance suite (`npm test`, `anya_pre52_bt.test.mjs`, `riley_pre65_bt.test.mjs`, all new Phase B–E test scripts, `WCD_SMOKE_ONLINE=1 npm run smoke`, `npx tsc --noEmit`, `npm run build` with 0 GLBs) and report exact pass counts + commit hash for Story Editor & Game Master review.

---

## Pending Gabriel Decisions (Keep Gated / Do Not Silently Invent)

- **Per-woman finish-by day schedules & legacy-beat stripping (Amber, Jess, Sarah, Olivia, Lily):** Confirm optional finish-by days (matching Riley's sleep-expiry pattern) and confirm stripping legacy Grok `*_2_*` / `*_return` / `olivia_room` affinity padding as each woman's canonical pre-gate package ships.
- **ADAPTED wheel options, phone invites, & Scene 28 continuity variants:** Approve the drafted ADAPTED wheel lines for the 4 missing first dates (Anya 4, Jess 5, Sarah 10, Olivia 30) and the Scene 28 Amber continuity variants (`muse_story_pack_v1_1/`).
- **Palace / Labyrinth / Nightmare floor-count alignment vs. 5-floor combat roster:** Confirm whether Palace, Labyrinth, and Nightmare keep the repo's 5-floor combat structure with canon story beats layered on top, or adopt Canon §8's exact floor counts after a combat sim.
- **Special-ending proposal thresholds (`ENDINGS_CONFIG`):** Confirm or adjust the GDD-author proposal thresholds for Loser, Sigma, Loner, and `FREE_LOOP_CAP_PER_DAY` (currently isolated in `src/game/endings.data.ts`).
