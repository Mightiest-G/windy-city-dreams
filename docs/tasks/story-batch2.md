# Windy City Dreams — Muse Story & Narrative Batch 2 (Tasks #1–#100)

- **Prepared by:** Story Editor
- **Date:** 2026-12-26 (America/Chicago)
- **Repo baseline audited:** `Mightiest-G/windy-city-dreams` `origin/main` @ `324374a` (`324374abb56d863711c89de1b66ca804c81f8770`, *"WCD pre-81 fixes + tasks 81-100: canon stubs, Acts IX-X data, 25 endings, audio/QA (rc12-tasks81-100)"*)
- **Follows:** `docs/tasks/story-batch1.md` (Story Batch 1, tasks 1–100). Batch 2 carries forward every Story Batch 1 item that is still open at `324374a` and adds the fixes found in the `324374a` review.
- **Scope:** Windy City Dreams story & narrative only. Do **not** mix with Rich Integrity, Creamy Chronicles, or Digital Delta. Do **not** edit read-only originals (`WCD_Story_Prose.txt`, `WCD_Story_Beats.txt`), `src/lib/`, `server/`, auth, or `.vercel/`. Keep **0 `.glb` files** in git and `.output`.
- **Standing Canon Locks (do not alter):**
  - 293 scenes total (scene 184 = Lily's nightmare; scene 192 = Jess's "I've been cleared" phone call; steroid planter stays a mystery). Act ranges: I 1–37, II 38–77, III 78–100, IV 101–119, V 120–164, VI 165–172, VII 173–190, VIII 191–216, IX 217–255, X 256–293.
  - 25 endings (7 × Good/Neutral/Bad + True, Loser, Sigma, Loner); affinity `−500..+500` (starts 0); gates `≥0 / ≥+20 / ≥+40`; Bad `≤−150`, Good `+290`, TRUE `+320` + Alexa let go at 253–255; wheel `+10/+7/+4/0/−4/−7/−10` raw; pop-ups Stay `+5`, Help `+10`, Leave `−15` raw; no per-woman multiplier; no pop-up halving; Riley `+1.5` on canon picks; Gift `+5`.
  - Turn-away rule: no reopen, no make-up, skipped scenes score nobody; global old-save turn-away stands.
  - Approved turn-away rulings: Lily plays 138–144 with the approved one-line bridge on 138; Olivia skips 198–199 & softens 286 after both turn-aways; Amber skips 203–204; all 5 drafted turn-away/bridge lines approved.
  - Lily chocolate = scene 66 story item, offered once after her first date (accept `+5` & `+25%` max DE; refuse `−5`).
  - Locked combat numbers untouched: 200 HP, floor enemies, softer Mirror reflect, Body spear/gloves, 2-phase fear shield.
- **No invented prose.** Use verbatim canon text from the repo sources below. Where a scene has no canon prose in the repo, wire its structure, flags, gates and scoring only, mark the text as a GAP in the report, and do not write replacement dialogue. Every ADAPTED line stays flagged pending Gabriel.

> **Repo spec paths (`main`):**
> - Canon prose reference: `docs/story/wcd_canon_prose_stubs_and_81_100.md` (Part 1 stub scenes incl. scene 65 pass script and scene 66 rules; Part 2 scenes 217–293; Part 3 Alexa choice, Hold On, scene 286, 25 endings)
> - Story packs: `docs/story-packs/act1_v4_2b/`, `docs/story-packs/act2_v1_1b/`, `docs/story-packs/anya_pre52_v3_3/`, `docs/story-packs/riley_pre65_v3/`, `docs/story-packs/six_women_pregate_audit_v1/`, `docs/story-packs/muse_story_pack_v1_1/`, `docs/story-packs/v4.3.3_handoff/` (incl. `loc/en.later_gates.v4_3_3.json`), `docs/story-packs/diner_mall_v3/`
> - Story & canon specs: `docs/story/WCD_Canon_Rulings.md`, `docs/story/WCD_Scene_List_293.txt`, `docs/story/WCD_291_Scene_Dialogue_Assignment_v2_scored.txt`, `docs/story/WCD_Dialogue_Spec.md`, `docs/story/WCD_Master_Design_Bible.md`, `docs/story/canon-draft-alexa-refuse.md`
> - Note: `docs/tasks81-100-reports.md` says `act2_v1_1b/` and `v4.3.3_handoff/` are not in the repo. That is wrong: both are on `main` under `docs/story-packs/`.

## Review findings on `324374a` that Batch 2 must fix

- Scene 66 (`lily_bench`) no longer opens right after `lily_date_done`, but `src/game/content.ts:2000-2001` opens it as soon as Lily's Act I scenes 8/13/18/19/26 are done or missed, before Act II scenes 57/64/65. The bench conversation belongs in Act II, after 57/64/65.
- The early chocolate offer after Lily's first date (canon L142 allows it) was removed; `talkNode` now returns `link_lily_1` after `lily_date_done`. Only legacy saves that finished the bench still get `lily_chocolate`.
- Help/Leave pop-ups for scenes 18, 26 and 27 belong before the wheel, and Leave ends the scene. The store still fires them after the wheel (known gap noted in `content.ts`).
- Story Batch 1 Phase A items still open: Scene 52 duplicate line (`LOC_S052_ALEX_RXNEMPATHETIC_01` still equals `LOC_S052_ALEX_LINE_13`), post-wheel pagination, Scene 53, `dialogue.gen.ts` still covers only scenes 1–77, Gift extra not wired.
- Only 44 of 293 scenes are mapped in `GROK_SCENES` (49 node entries). Scenes 78–216 have no playable nodes; scenes 217–293 exist only as data in `src/game/act9-10.gen.ts`.

## Phase A — Fixes and regressions from `324374a` (Tasks 1–14)

1. Move Scene 66 (`lily_bench`) to its Act II position: in `src/game/content.ts` `activeStory` (L2000-2001), open the bench conversation and wheel only after scenes 57 (`amber_failed`), 64 (`sarah_flyers`) and 65 (`riley_home`) are done, missed, or turned away, per `docs/story/wcd_canon_prose_stubs_and_81_100.md` Part 1 "Scene 66 placement" and `docs/story-packs/act2_v1_1b/`.
2. Restore the early chocolate offer: after `lily_date_done`, the next Lily talk offers `lily_chocolate` once (canon L142, "offered once after her first date"), unless scene 66 has already played or been skipped. Keep flags `lily_chocolate_done` / `lily_chocolate_taken`, accept `+5` and `+25%` max DE, refuse `−5`.
3. Keep chocolate before the wheel inside scene 66, and skip the chocolate beat entirely (no offer, no `+5/−5`, no DE) when `lily_chocolate_done` is already set. If scene 66 is skipped there is no later chocolate by text (GM ruling Nov 29, 2026).
4. Update `scripts/pre81-stubs.test.mjs` ("pre81 scene 66 gated after Lily Act I scenes") so it asserts the Act II placement after 57/64/65 and the restored early chocolate offer, and add probes for: Act I done but 57/64/65 not resolved → no `lily_bench`; chocolate taken early → scene 66 with no chocolate beat.
5. Fix Help/Leave pop-up order for scenes 18 (`lily_lockout`), 26 (`lily_sink`) and 27 (`sarah_reform`): show the pop-up before the wheel where the script places it (`docs/story/wcd_canon_prose_stubs_and_81_100.md` Part 1), and make Leave end the scene without playing the wheel. Keep Stay/Help `+10`/`+5` and Leave `−15` raw.
6. Fix the Scene 52 duplicate line (Story Batch 1 task 1): `LOC_S052_ALEX_RXNEMPATHETIC_01` in `src/game/story-loc.gen.ts` still verbatim-duplicates `LOC_S052_ALEX_LINE_13`; Empathetic must play only the distinct reaction before line 13.
7. Replace the single-block post-wheel text with paginated line-by-line advancement (Story Batch 1 task 2) in `src/game/overlay.tsx` (`PostWheelText`) and `src/game/store.ts`, so Scene 52 lines 13–31 and all long post-wheel scripts, including the new PRE81 reaction nodes, advance line by line.
8. Add the Scene 52 Low/Empathetic regression test (Story Batch 1 task 3) asserting no duplicate line-13 text and full step-by-step display of lines 13–31.
9. Paginate the PRE81 reaction nodes (`lily_romcom_<flavor>` … `olivia_criticism_<flavor>`, `lily_bench_choc_yes/no`) so Alex's line, her reaction and the post text are separate speaker-attributed steps instead of one joined paragraph, without changing any text.
10. Extend `src/game/dialogue.gen.ts` from scenes 1–77 to all 293 scenes (Story Batch 1 task 6) from `docs/story/WCD_291_Scene_Dialogue_Assignment_v2_scored.txt` in 293-scene numbering, and verify `validateScene()` returns 0 errors on every scene.
11. Wire Scene 53 ("Anya's apartment — Talking about dreams") from `docs/story-packs/act2_v1_1b/` into `content.ts`, `scenes.ts` (`GROK_SCENES`) and `story-loc.gen.ts`, gated behind `!anyaSkips53(save)` (Story Batch 1 task 5).
12. Wire the Gift extra (`+5` raw, once per woman per act, no canon bonus; Story Batch 1 task 12) with per-act save tracking and unit tests. The `$25` price stays a proposal (`GIFT_COST`), not charged as canon.
13. Correct `docs/tasks81-100-reports.md` items 83 and 87 and the README note in item 100: `docs/story-packs/act2_v1_1b/` and `docs/story-packs/v4.3.3_handoff/` are on `main`, and `src/game/build.ts` `BUILD_TAG` is `rc12-tasks81-100`. Keep both `BUILD_TAG` test assertions in sync with `src/game/build.ts` on every future bump.
14. Run the Phase A gate: `npm test`, `anya_pre52_bt.test.mjs` (54/0, 2 todo), `riley_pre65_bt.test.mjs` (37/37), `npx tsc --noEmit`, `npm run build` (0 GLBs), and report exact counts.

## Phase B — Rest of Act II and Acts III–VI, pre-gate and mid-arc canon scenes (Tasks 15–40)

15. Wire Scene 65 (`riley_home`) pass script **only if Gabriel resolves the conflict** between Story Batch 1 task 4 (replace the stub) and GM Batch 2 task 79 (keep the stub). Until then keep the invite-line stub; the canon pass script and 7-flavor wheel are in `docs/story/wcd_canon_prose_stubs_and_81_100.md` Part 1, Scene 65. Keep the approved 3-line turn-away.
16. Wire the remaining Act II waking scenes 47, 48, 49, 51, 54, 55, 56, 58, 59, 61, 62 and 63 from `docs/story-packs/act2_v1_1b/` (`WCD_Act2_script.v1_1a.md`, `loc/`) into `content.ts`, `scenes.ts` and `story-loc.gen.ts`, with v2 scoring where the scene has a wheel.
17. Wire Scene 38 crossroads with the canon crossroads prose from `act2_v1_1b` (the live `alexa_intro` is Grok-authored guide text, per `muse_story_pack_v1_1/03_291_BEATS_ALIGNMENT_v1.md`), keeping the combat tutorial mechanics.
18. Wire the unmapped Act I scenes 24, 35 and 37 (or record why each is a transition with no dialogue) from `docs/story-packs/act1_v4_2b/` and `docs/story/WCD_Scene_List_293.txt`.
19. Upgrade Jess scene 5 (`jess_room`) and Sarah scene 10 (`sarah_room`) from raw Grok text to the canon first-date scripts in `docs/story-packs/muse_story_pack_v1_1/01_MISSING_FIRST_DATES_v1.md`, keeping ADAPTED wheel lines flagged pending Gabriel.
20. Wire Amber scene 78 ("Downtown café — Helping Amber") and Amber home gate scene 83 (`≥+20`, "Amber's studio apartment — Pitch preparation") with the approved turn-away (`LOC_S083_*` in `v4.3.3_handoff/loc/en.later_gates.v4_3_3.json`).
21. Add Amber's phone invite chain with a configurable finish-by schedule, and guard legacy padding (`amber_2_stood/flirt/person`, `amber_return`) behind a config flag, ready to strip only on Gabriel's go-ahead.
22. Add `scripts/amber-pre83.test.mjs`: arrival ledger at 83 (`min −135 / canon 50 / max 110`), scene 12 second-date skip, scene 83 turn-away, burnout before deadline.
23. Wire Jess pre-home scenes 80, 91, 92 and 165 ("Park — Alex finds Jess") into `content.ts`, `scenes.ts` and `story-loc.gen.ts`.
24. Wire Jess home gate scene 166 (`≥+20`) with its turn-away node and loc (`LOC_S166_*`), so `gateTurnAway` no longer returns null (GM report item 81), plus post-home Act VI scenes 167–172.
25. Add `scripts/jess-pre166.test.mjs`: arrival ledger at 166 (`min −130 / canon 44 / max 115`), scene 15 gate skip, scene 166 turn-away, burnout resolution.
26. Wire Sarah pre-home scenes 79 and 84 into `content.ts` and `story-loc.gen.ts`.
27. Wire Sarah home gate scene 93 (`≥+20`, "Sarah's house — Celebration") with its turn-away node and loc (`LOC_S093_*`), plus scene 94.
28. Add Sarah's phone invite chain with a configurable finish-by schedule and burnout handling via `expirePackNodes`.
29. Add `scripts/sarah-pre93.test.mjs`: arrival ledger at 93 (`min −105 / canon 80 / max 90`), scene 22 gate skip, scene 93 turn-away, burnout resolution.
30. Wire Olivia pre-second-date scene 95 and scene 96 (second-date gate `≥0`, "Olivia's front steps — Walking her home", "Second date skipped." below 0).
31. Wire Olivia Act V scenes 123–127 and 141–142 so her Act VIII repair (197) and home (205) gates are canonically reachable.
32. Guard legacy `olivia_room` padding behind a config flag and enforce Olivia's non-sequential gate order (second 96 → repair 197 → home 205).
33. Add `scripts/olivia-pre96.test.mjs`: arrival ledger at 96 (`min −30 / canon 12 / max 30`), mandatory scene 30 trigger, gate-order checks.
34. Wire Lily Act III–V pre-home scenes 89, 90, 100, 132 and 133 into `content.ts`, `scenes.ts` and `story-loc.gen.ts`.
35. Wire Lily home gate scene 134 (`≥+20`) with its turn-away (`LOC_S134_*`), plus post-home scenes 135–137, including the scene 136 `boundary` extra (`+5` raw).
36. Add `scripts/lily-pre134.test.mjs`: arrival ledger at 134 (`min −250 / canon 131 / max 175`), scene 8 gate skip, scene 134 turn-away, scene 136 boundary bonus.
37. Wire Act IV waking-world transitions and scene 119 ("Parents' basement — Genuine awakening").
38. Wire the Act V Anya performance arc, scenes 120 ("The Rusty Note — Anya performs") through 164 ("Club lounge — Alex talks privately with Anya").
39. Wire Riley's Act V viral-video arc, scenes 145–155, including scene 152 (`boundary +5` and `rileyVideo` extra), and Amber's Act III–V scenes 88, 98, 130–131 and 156.
40. Add `scripts/six-women-gates.test.mjs` confirming all 7 women reach second-date (`≥0`) and home (`≥+20`) gates at canon and max without legacy padding, and run `npm test`, `tsc` and `npm run build` (0 GLBs).

## Phase C — Acts VII–VIII, Lily 138–144 and 184, Jess 192, all 14 later gates, Diner 221 (Tasks 41–60)

41. Wire Lily scenes 138–144 ("Boundary confrontation" → "Settling Lily back in"): if Lily turned Alex away at 134, still play 138–144 with the approved one-line bridge `LOC_S138_LILY_BRIDGE_01` replacing scene 138's opening.
42. Wire Sarah's Act VII political-pressure arc, scenes 173–175 ("Sarah's café meeting — Political pressure").
43. Wire the Act VII Nightmare waking bridge, scenes 176–177, and keep exact 293-scene numbering into the Nightmare Realm.
44. Wire scene 184 ("String arena — Lily's nightmare boss form") as scene 184, with 185+ aligned (Lily's nightmare has no beat; Jess call inserted at 192).
45. Wire Act VIII opener scene 191 ("Alex's basement — Waking from the nightmare") and post-nightmare waking-world flags.
46. Wire Jess's Act VIII repair gate scene 192 ("Street — Jess's call: cleared", `≥+40`) with `LOC_S192_*` turn-away below `+40`; keep who planted the steroids a mystery.
47. Wire Riley's Act VIII repair gate scene 193 (`≥+40`) with `LOC_S193_*` turn-away and follow-up scene 194.
48. Wire Sarah's Act VIII repair gate scene 195 (`≥+40`) with `LOC_S195_*` turn-away, scene 196, and the `justify` extra (`−10` raw).
49. Wire Olivia's Act VIII repair gate scene 197 (`≥+40`): below `+40`, play `LOC_S197_*` turn-away, skip 198–199 and score nobody; set `olivia_repair_turnaway`.
50. Wire Olivia's Act VIII pass scenes 198–199 (played only when repair gate 197 passes).
51. Wire Amber's Act VIII repair gate scene 201 (`≥+40`): below `+40`, play `LOC_S201_*` turn-away, skip 203–204 and score nobody.
52. Wire Amber/Riley Act VIII pass scenes 202–204 (played when repair gate 201 passes).
53. Wire Olivia's Act VIII home gate scene 205 (`≥+20`) with `LOC_S205_*` turn-away, checked independently of repair gate 197, and set `olivia_home_turnaway` so scene 286 can soften only when both are set.
54. Wire Anya's Act VIII repair gate scene 208 (`≥+40`) with `LOC_S208_*` turn-away and follow-up scene 210 ("Riley's driveway — Arriving with Anya").
55. Wire Lily's Act VIII repair gate scene 214 (`≥+40`) with `LOC_S214_*` turn-away and Act VIII closer scene 216 ("Lily's bedroom — Morning").
56. Wire the remaining Act VIII scenes 200, 206, 207, 209, 211, 212, 213 and 215 from `docs/story/WCD_Scene_List_293.txt` and `v4.3.3_handoff/`, keeping turn-away skips scoring nobody.
57. Port all 14 home/repair turn-away LOC keys, continuity variants, the Lily 138 bridge, the Olivia 286 softened line, and the Anya journal/later-talk keys from `docs/story-packs/v4.3.3_handoff/loc/en.later_gates.v4_3_3.json` into `src/game/story-loc.gen.ts`.
58. Wire Act IX opener scenes 217–220 as playable nodes from `src/game/act9-10.gen.ts` (verbatim prose), and Diner scene 221 ("Diner — Anya's bizarre milkshake") at the Diner-Mall v3 `north-7` diner. Scene 221 is summary-only in canon: play its one recap sentence, do not write diner dialogue.
59. Add `scripts/later-gates-v433.test.mjs` testing all 14 home/repair gates (`+20`/`+40`: homes 52, 65, 83, 93, 134, 166, 205; repairs 192, 193, 195, 197, 201, 208, 214), independence of home vs. repair checks, Lily 138–144 bridge, Olivia 198–199 skip, Amber 203–204 skip, Jess 192 cleared call, and zero scoring on skipped scenes.
60. Run Phase C verification: `npm test`, `later-gates-v433.test.mjs`, all woman pack suites, `npx tsc --noEmit`, `npm run build` (0 GLBs).

## Phase D — Four Dream Realms story beats and boss dialogue (Tasks 61–78)

61. Wire Dream Factory floor beats for scenes 39 (path), 40 (entrance) and 41 (machinery hall) from `docs/story-packs/act2_v1_1b/`, keeping the 5-floor roster and locked combat numbers.
62. Wire Dream Factory F4 Mirror chamber prose (scene 42) before the 3 Mirror Selves fight, and decouple the Memory Palace unlock from the legacy `mirror_dead` path.
63. Wire Dream Factory F5 Real Alex pre-fight and mirror break-object prose (scene 43) so `real_alex_gate` opens on F5 entry.
64. Wire Dream Factory exit scenes 44 ("The Reality door"), 45 ("White-light threshold") and 46 ("Awakening with the stone") from `muse_story_pack_v1_1/05_THREE_SKIPPED_BEATS_v1.md`, replacing the bare `hallEpilogue("factory")` journal line. The 43/44/45 identification is "probable, not confirmed": wire behind a config flag until Gabriel/GM confirms.
65. Wire Memory Palace entry and corridor beats, scenes 68–72 (crossroads return, Palace exterior, Hall of Memories, forgotten memories), from `act2_v1_1b`.
66. Wire the Memory Palace Puppetmaster sequence, scenes 73–76 (meeting, refusing surrender, Lily light-form ally, string-mass break and victory).
67. Wire scene 77 ("Alex's bedroom — Awakening") as the Memory Palace exit.
68. Wire Memory Palace floor beats per `muse_story_pack_v1_1/02_DREAM_FLOORS_STORY_SPEC_v1.md`; keep the repo floor count until Gabriel rules on Palace 5 floors vs. Canon §8's 4, and flag any change separately.
69. Wire Conscious Labyrinth entry, high-school memories and central chamber beats, scenes 101–105.
70. Wire Conscious Labyrinth climax and exit, scenes 106–112, including scene 111 ("Plain door — Choosing uncertainty") and scene 112 ("Field of stars"); no mid-fight flee (Canon §2). Keep the Labyrinth boss order as built until ruled.
71. Wire Nightmare Realm Act VII entry and boss beats for Riley (178–180, chest camera), Anya (181, correct chains; wrong chain 100 HP warning) and Amber (182–183, golden heart).
72. Wire Nightmare Realm boss beats for Lily (184, dependency strings), Jess (185–186, Break only after Overextended turn 6+), Sarah (187–188, Reject replaces Break if no `justify` line) and Olivia (189–190, scepter and crown).
73. Wire the `nightmareReject` extra (`+10` raw, once per woman, rejecting without insulting her) across all 7 Nightmare boss resolutions.
74. Wire the dream defeat and checkpoint beat (Canon §2): wake at the Crossroads or the Act IX hospital bed, zero affinity drop, `shaken` flag blocking weaving for 1 waking day.
75. Replace generic floor-transition lines with canon text where the dream spec or Act II script supplies it; where none exists, leave the current line and list it as a GAP.
76. Wire Act IX Death realm beats, scenes 229–243 (Graveyard, scythe form and braziers, ferryman and barge chains, solid ground), from `src/game/act9-10.gen.ts`.
77. Wire Act IX Death realm beats, scenes 244–252 (celestial courtroom, judgment arena, scales, cosmic void, recovering memories, Death's glowing heart).
78. Add `scripts/dream-realms-story.test.mjs` verifying all 4 realms' story beats, break-object hooks, scenes 43–46 exit flow, `nightmareReject` once-per-woman cap, `shaken` flag, and unchanged combat locks (200 HP, floor enemies, softer reflect, Body spear/gloves, 2-phase fear shield).

## Phase E — Acts IX–X playable scenes 217–293, Alexa choice, 25 endings, full route-coverage QA (Tasks 79–100)

79. Hook scenes 217–228 (outing, roadside crash, hospital recovery 228; no health-bar fight in waking scenes per Canon §1) as playable dialogue nodes from `src/game/act9-10.gen.ts`, and map them in `GROK_SCENES`. Scenes 219–220 are summary-only: play the recap sentence only.
80. Hook Death realm scenes 229–252 as playable story nodes between combat phases, using the verbatim prose in `act9-10.gen.ts`.
81. Wire the playable Alexa choice at scenes 253–255: Death's question "Do you accept the fragility of life, or will you cling to what must be let go?", options "Let her go" (`chooseAlexa("let-go")`) and "Hold on" (`chooseAlexa("hold")`). No prompt framing beyond Death's question.
82. Play the Let her go path with the verbatim canon prose of 253–255 and set `ALEXA_SACRIFICED` / `ALEXA_CHOICE_LET_GO` and the cosmic reward only on this path.
83. Wire the Hold On branch as mechanics and flags only (`TRUE_LOCKED`, ember, 2-week coma, ledger persistence across manual/slot loads, valid story end and never a loss). **No Hold On prose exists in canon: do not write any.** Show the mechanics summary only until Gabriel supplies text.
84. Hook Act X scenes 256–282 (hospital wake 256 through the visits) as playable nodes from `act9-10.gen.ts`.
85. Hook scenes 283–287, including scene 286 with `scene286Lines()`: the approved softened line only when both `olivia_repair_turnaway` and `olivia_home_turnaway` are set, standard text otherwise. Scenes 283–285 share one adapted paragraph (L9989); keep it as is.
86. Hook finale scenes 287–293 and trigger ending resolution at the Act X climax; on the stays-asleep variant, replace 288–293 only per `STAYS_ASLEEP` and show no invented text.
87. Connect `playEnding()` to the story climax so the ending flow runs after scene 293 (or after Hold On at 255), not only from the Journal "See ending summary" button.
88. Keep the 7 Good endings (`≥ +290`) on summary cards. **No canon epilogue prose exists for per-woman endings: do not write any;** keep the GAP notice until Gabriel supplies text.
89. Keep the 7 Neutral endings (`−149 .. +289`) on summary cards with the GAP notice; no invented epilogue prose.
90. Keep the 7 Bad endings (`≤ −150`) on summary cards with the GAP notice; no invented epilogue prose.
91. Keep TRUE (Let her go at 253–255 and all seven `≥ +320`) with priority over all other endings, showing the canon group finale 288–293.
92. Keep SIGMA, LONER and LOSER selection with thresholds isolated in `ENDINGS_CONFIG` (GDD-author proposals, pending Gabriel); GAP notice instead of epilogue prose. Do not adopt the scene 293 scoring note's "90 affinity" line; locked bands win.
93. Keep the ending card and Return to Title flow clearing the session-only Conversation Log (L3), and the Journal `EndingsPanel` listing all 25 endings with spoiler-safe locked rows.
94. Extend `scripts/endings-25.test.mjs` with playable-path checks: reaching the choice through scenes 253–255, both options, Hold On across reload, scene 286 variant through real turn-away flags, and ending flow triggered by the climax.
95. Extend `scripts/vn-route-coverage-qa.mjs` from Acts IX–X to all 293 scenes: walk `SCENES`, `GROK_SCENES`, `LINES`, `story-loc.gen.ts` and `endings.ts`, and assert 0 orphan nodes, 0 dead jumps, 0 missing `LOC_*` keys and 0 unreachable endings; report every unwired scene and prose GAP.
96. Extend `scripts/timeline-293.test.mjs` and `scripts/conversation-log-293.test.mjs` to all 293 scenes: `SCENE_COUNT === 293`, 184 = Lily nightmare, 192 = Jess cleared call, act ranges, and valid "Scene N · Act A · Location · Title" headers with L1–L8 log rules.
97. Extend `scripts/story-loc-lint.test.mjs` to catch duplicate consecutive lines (Scene 52 regression), truncated strings, title-as-dialogue stubs, and remaining invite title stubs (`lily_romcom_invite`, `lily_visit_invite`, `lily_inside_invite`, `jess_hill_invite`, `jess_door_invite`, `sarah_flyers_invite`, `amber_lookbook_invite`), which stay stubs pending Gabriel.
98. Run regression checks: Diner-Mall v3 (`south-16` clearance, `north-7`/`north-10`, `PARKS_SAMPLE_ON = false`, WCD-2780 held), RG7 single level-up banner, `publish-infra` R2 URLs, real audio (`scripts/audio.test.mjs`), and old-save global turn-away.
99. Run the scope and hygiene check: `src/lib/`, `server/`, auth, `.vercel/` and read-only originals untouched, **0 `.glb` files** in git or `.output`, and no secrets.
100. Run the full Batch 2 acceptance suite (`npm test`, both BT suites, all new Phase A–E scripts, `node scripts/vn-route-coverage-qa.mjs`, `npx tsc --noEmit`, `npm run build` with 0 GLBs) and report exact pass counts, commit hash, wired-scene count out of 293, and every remaining GAP for Story Editor and Game Master review.

---

## Pending Gabriel Decisions (keep gated; do not invent canon prose)

- **Hold On branch prose** (toll, longer coma, "stays asleep"): mechanics and flags are canon; no approved prose exists.
- **Epilogue prose for the 21 per-woman endings and SIGMA / LONER / LOSER:** canon prose only has the group finale (scenes 288–293).
- **Scene 65 (`riley_home`):** Story Batch 1 task 4 says replace the stub; GM Batch 2 task 79 says keep it. Keep the stub until Gabriel rules.
- **ADAPTED wheel, reaction, invite and continuity lines** (PRE81 scenes, first dates Anya 4 / Jess 5 / Sarah 10 / Olivia 30, scene 28 variants, scene 66 refuse and opener variants): wired but pending approval.
- **Invite title stubs with no canon invite text:** Lily 8/13/19, Jess 36/60, Sarah 64, Amber 50. Do not invent invite text.
- **Optional finish-by days** for Amber, Jess, Sarah, Olivia and Lily, and **legacy beat stripping** (`*_2_*`, `lily_return`, `amber_return`, `olivia_room`): keep behind config flags.
- **Special-ending thresholds** (SIGMA / LONER / LOSER, `FREE_LOOP_CAP_PER_DAY`) and the stays-asleep trigger: proposals in `ENDINGS_CONFIG`.
- **Dream floor counts and order** (Palace 5 vs. Canon §8 4, Labyrinth boss order, Nightmare pairing) and the **three skipped beats** identification (43/44/45): pending ruling.
- **Acts III–VIII prose source:** the public repo has scene titles, beats alignment and v2 scoring for scenes 78–216, but no full scripted prose pack like `act1_v4_2b` or `act2_v1_1b`. Where verbatim prose is not available in the repo, wire structure, flags, gates and scoring only and report the prose GAP; do not draft dialogue.
