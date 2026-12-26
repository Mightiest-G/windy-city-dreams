# Windy City Dreams — Muse Story & Narrative Batch 3 (Tasks #1–#100)

- Prepared by: Story Editor, 2026-12-26 (America/Chicago)
- For: Muse, to continue Windy City Dreams story implementation until done.
- Repo baseline: `Mightiest-G/windy-city-dreams` `main` @ `ed5cd7d` (Muse pre-181 fixes + tasks 181–200).
- Previous batch: `docs/tasks/story-batch2.md` (Story Batch 2). Tasks below carry forward every Story Batch 2 item that is still open, plus the new regressions found in `ed5cd7d`.
- Sources already on `main`: `docs/story/wcd_home_and_midarc_prose_ranges.md` (verbatim prose + line ranges for scenes 77–216, home-gate turn-aways), `docs/story/wcd_canon_prose_stubs_and_81_100.md` (Part 1 Act I–II stubs, Part 2 scenes 217–293, Part 3 Alexa choice / Hold On / endings), `docs/story/WCD_Story_Prose.txt`, `docs/story-packs/v4.3.3_handoff/`, `docs/story-packs/muse_story_pack_v1_1/`, `docs/story-packs/act1_v4_2b/`, `docs/story-packs/act2_v1_1b/`, `docs/story/WCD_Canon_Rulings.md`, `docs/story/WCD_Scene_List_293.txt`, `docs/story/WCD_291_Scene_Dialogue_Assignment_v2_scored.txt`, `docs/act3-8-manifest.md`.
- Rules: `docs/story/WCD_Story_Prose.txt` and the beats file are read-only. Never invent canon prose. Where a flavor/wheel/invite line is not in canon or an approved pack, leave it unwritten and list it as a GAP. Keep every Gabriel-gated item (bottom of this file) blocked.

## Review findings on `ed5cd7d` that Batch 3 must fix

Verified fixed in `ed5cd7d`:
- The 12 approved home-gate turn-away strings (`LOC_S083_*`, `LOC_S093_*`, `LOC_S134_*`, `LOC_S166_*`) are in `LOC_STRINGS` and match `docs/story-packs/v4.3.3_handoff/loc/en.later_gates.v4_3_3.json` exactly; Jess uses `LOC_S166_*`.
- Home-gate pass prose is verbatim: Amber 83 L3575–L3593, Sarah 93 L3854–L3878 (L3878 included), Lily 134 L5090–L5123 only, Jess 166 L6401–L6461; the Jess trigger label is now "Jess's apartment" (`src/game/logic.ts:1754`).
- Home gates set `*_home_played` on pass (`src/game/content.ts:318`) and no longer set `*_room_done`; GM5 tests updated. (Turn-away flag issue below.)
- Quiet floor requires `mirror_dead` (`src/game/logic.ts:2093`).
- In-play Act IX entry added at the basement crack after Jess home resolves (`src/game/logic.ts:1645`).
- `dialogue.gen.ts` now lists all 293 scenes (titles only for 78–293; v2 focus/scores still only for scenes up to 67).

Still open or regressed:
- **Scene 66 soft-lock (`src/game/content.ts:2155`):** `lily_bench` now also requires `amber_failed` (57), `sarah_flyers` (64) and `riley_home` (65) to be done, missed or turned away. Riley 65 is only reachable through Riley's pre-65 chain, and the staged scenes for Amber/Sarah/Lily have no finish-by expiry (pending Gabriel), so a player who never takes Riley's route never resolves 65 and Scene 66 never opens. Probe: Lily Act I done, 57/64 done, Act II 77 and all four home gates done, Riley never played → `activeStory("lily")` is `null`.
- **Early chocolate preempts Lily's story (`src/game/content.ts:2187`):** the restored offer runs before `activeStory`, so an accepted, pending Lily scene (8 `lily_romcom`, 13, 18, 19, 26) is replaced by `lily_chocolate`. Probe: `lily_date_done` + `lily_romcom` accepted → `talkNode("lily")` returns `lily_chocolate`.
- Scene 52: `LOC_S052_ALEX_RXNEMPATHETIC_01` still equals `LOC_S052_ALEX_LINE_13` in `src/game/story-loc.gen.ts` (L370/L391); only the display-time `dedupePost` hides it.
- Post-wheel text is still one scrollable block (`PostWheelText`, `src/game/overlay.tsx:919`), not paginated line by line.
- `dialogue.gen.ts` scenes 78–293 carry titles only; v2 focus, scores and pop-ups from `WCD_291_Scene_Dialogue_Assignment_v2_scored.txt` are not imported.
- Gift extra (`+5`, once per woman per act) is data only (`src/game/endings.data.ts:137`); nothing gives a gift.
- Later-gate LOC keys other than the 12 home-gate strings (repairs 192/193/195/197/201/208/214, Olivia 205, Lily 138 bridge, Olivia 286 softened) are not in `story-loc.gen.ts`.
- `GROK_SCENES` maps 155 of 293 scenes; unwired: 24, 35, 37, 78–82, 84–92, 94–133, 135–165, 167–216 (138 scenes).
- Task 181 test only checks four nodes, not every scripted scene.
- **Turn-away flag regression:** `applyGateTurnAwayPermanent` (`src/game/story-packs.ts:145`) sets `<who>_home_played` on a turn-away, but `GATE_TURNAWAY_SPEC_v4_3_3.md` sets `<who>_home_played` on a pass only. The shared helper also stopped setting `anya_room_done` on the Anya 52 turn-away, so Anya BT C5 fails (`anya_pre52_bt.test.mjs:230`).

## Phase A — Fixes and regressions from `ed5cd7d` (Tasks 1–12)

1. Fix the Scene 66 soft-lock in `src/game/content.ts` `activeStory` (L2155): keep Scene 66 (`lily_bench`) from opening before scenes 57/64/65 in story order, but treat 57, 64 and 65 as resolved when they are done, missed, turned away, **or can no longer happen** (their route never started or closed, e.g. Riley never met / `riley_cold`, or the Act II chain has already passed scene 65 via `act2_s067`/later `act2_sNNN_done`). Do not add finish-by expiry (pending Gabriel).
2. Add Scene 66 reachability probes to `scripts/pre181-tasks181-200.test.mjs`: Riley route never started, Riley cold, Amber/Sarah invites never accepted, and late game (Act II 77 + home gates done) must all still reach `lily_bench` once Lily's Act I scenes are resolved; 57/64/65 still pending and reachable must still hold it back.
3. Move the early chocolate offer (`src/game/content.ts:2187`) behind `activeStory`: offer `lily_chocolate` once after `lily_date_done` only when Lily has no accepted, pending story scene; never replace a pending Lily scene 8/13/18/19/26 or the first date. Keep flags `lily_chocolate_done` / `lily_chocolate_taken`, accept `+5` and `+25%` max DE, refuse `−5`.
4. Keep chocolate before the wheel inside Scene 66 and skip the chocolate beat entirely (no offer, no `+5/−5`, no DE) when `lily_chocolate_done` is set; if Scene 66 is skipped there is no later chocolate (GM ruling Nov 29, 2026). Add tests for: pending `lily_romcom` plays before chocolate; chocolate taken early → Scene 66 without chocolate beat.
5. Fix the Scene 52 source duplicate: make `LOC_S052_ALEX_RXNEMPATHETIC_01` the distinct Empathetic reaction from `docs/story-packs/act2_v1_1b/` (or, if the pack has no distinct reaction, record that in `docs/story-review-queue.md`), so the duplicate no longer depends on `dedupePost`. Keep `dedupePost` as a safety net.
6. Replace the single-block post-wheel text with paginated line-by-line advancement (Story Batch 1 task 2) in `src/game/overlay.tsx` (`PostWheelText`) and `src/game/store.ts`, so Scene 52 lines 13–31 and all long post-wheel scripts advance line by line with speaker attribution; no text changes.
7. Paginate the PRE81 reaction nodes (`lily_romcom_<flavor>` … `olivia_criticism_<flavor>`, `lily_bench_choc_yes/no`) into separate speaker-attributed steps, and add the Scene 52 Low/Empathetic regression test (no duplicate line 13, step-by-step lines 13–31).
8. Import v2 focus, recommended flavor, seven-flavor scores and optional pop-ups for scenes 78–293 into `src/game/dialogue.gen.ts` from `docs/story/WCD_291_Scene_Dialogue_Assignment_v2_scored.txt` (293 `SCENE` blocks), and verify `validateScene()` returns 0 errors on all 293.
9. Wire the Gift extra (`+5` raw, once per woman per act, no canon bonus) with per-act save tracking and unit tests. Do not charge or show the `$25` `GIFT_COST` (unapproved proposal). Use no new gift dialogue; if a gift action needs UI text, use neutral UI labels only.
10. Port the remaining v4.3.3 LOC keys into `src/game/story-loc.gen.ts`: repair-gate turn-aways `LOC_S192_*`, `LOC_S193_*`, `LOC_S195_*`, `LOC_S197_*`, `LOC_S201_*`, `LOC_S208_*`, `LOC_S214_*`, Olivia home `LOC_S205_*`, the Lily 138 bridge `LOC_S138_LILY_BRIDGE_01`, the Olivia 286 softened line, continuity variants and Anya journal/later-talk keys, verbatim from `docs/story-packs/v4.3.3_handoff/loc/en.later_gates.v4_3_3.json`, with a test comparing each string to the pack.
11. Fix home-gate turn-away flags to match `docs/story-packs/v4.3.3_handoff/GATE_TURNAWAY_SPEC_v4_3_3.md` (L41/L58/L66/L74/L85/L99): a turn-away sets only `<who>_home_done` and `<who>_home_turnaway`, and `<who>_home_played` is set on a pass only. `ed5cd7d` sets `<who>_home_played` on turn-away in `applyGateTurnAwayPermanent` (`src/game/story-packs.ts:145`). Because that helper is shared, the same change also dropped `anya_room_done` from the Anya 52 turn-away, so `docs/story-packs/anya_pre52_v3_3/tests/anya_pre52_bt.test.mjs:230` (C5) now fails (Anya BT 53 pass / 1 fail / 2 todo at `ed5cd7d`, vs 54 / 0 / 2 at `195869c`). Restore `anya_room_done` on the Anya 52 turn-away only, keep Amber/Sarah/Lily/Jess home gates free of `*_room_done`, and update the GM5 turn-away assertions in `scripts/act2-graph.test.mjs:154`, `scripts/pre181-tasks181-200.test.mjs` and `scripts/batch2-tasks81-100.test.mjs:45` (which currently expect `anya_home_played` on turn-away and no `anya_room_done`). Also strengthen the task 181 test so it checks every scripted scene, not just four nodes, and lists Scene 65 separately as Gabriel-gated.
12. Run the Phase A gate: `npm test`, `anya_pre52_bt.test.mjs`, `riley_pre65_bt.test.mjs`, `npx tsc --noEmit`, `npm run build` (0 GLBs); report exact counts and keep `BUILD_TAG` assertions in sync.

## Phase B — Acts III–V, scenes 78–164 (Tasks 13–38)

Use `docs/story/wcd_home_and_midarc_prose_ranges.md` Part 3 (index) and Part 4 (verbatim prose) for every scene; wire by scene number, not prose file order (156–157 appear before 146–149 in the prose). Where one passage covers several scenes, split only at the lines the index marks and keep shared passages verbatim. v2 scoring from `dialogue.gen.ts` (task 8). No invented wheel, reaction or invite lines.

13. Wire Scene 78 ("Downtown café — Helping Amber") and scenes 81–82 (Alex's exhausted night, morning with Mom) after Act II scene 77, continuing the Act II one-at-a-time chain.
14. Wire Amber scene 88 ("Amber's place — Product review") and scenes 97–98 (preparing for Amber, investor meeting breakthrough).
15. Keep Amber home gate 83 (`amber_home`) as wired; add its place in the Acts III chain so it opens after 82 and before 84 in story order, with `*_home_played` flags unchanged.
16. Add Amber's phone invite chain with a configurable finish-by schedule (no expiry until Gabriel rules), and guard legacy padding (`amber_2_stood/flirt/person`, `amber_return`) behind a config flag, ready to strip only on Gabriel's go-ahead.
17. Add `scripts/amber-pre83.test.mjs`: arrival ledger at 83 (`min −135 / canon 50 / max 110`), scene 12 second-date skip, scene 83 turn-away, burnout before deadline.
18. Wire Sarah scenes 79 ("Sarah's office — Improving her campaign speech") and 84 ("Community center — Sarah's speech").
19. Wire Sarah scene 94 ("Sarah's bedroom — Sarah reveals her past", L3881–L3887) as the follow-on of home gate 93; skip 94 on a 93 turn-away and score nobody on the skip.
20. Add Sarah's phone invite chain with a configurable finish-by schedule and burnout handling via `expirePackNodes`, without enabling expiry before Gabriel rules.
21. Add `scripts/sarah-pre93.test.mjs`: arrival ledger at 93 (`min −105 / canon 80 / max 90`), scene 22 gate skip, scene 93 turn-away, 94 skip on turn-away.
22. Wire Jess scenes 80 ("Track — Supporting Jess"), 91 ("Jess's Olympic tryout venue — Jess competes") and 92 ("Outside the arena — Jess celebrates").
23. Wire Anya scenes 85 ("Anya's rehearsal space — Filming her music") and Riley scenes 87 ("Riley's place — Reviewing her vlog") and 99 ("Riley's living room — Riley celebrates").
24. Wire Lily scenes 89 ("Lily's apartment — Movie night") and 90 ("Growing emotional closeness") from the shared passage L3737–L3767, and scene 100 ("Alex's bedroom — Lily's interview").
25. Wire Olivia scenes 95 ("Street near the park — Alex encounters Olivia") and 96 ("Olivia's front steps — Walking her home", second-date gate `≥0`, "Second date skipped." below 0).
26. Guard legacy `olivia_room` padding behind a config flag and enforce Olivia's non-sequential gate order (second 96 → repair 197 → home 205).
27. Add `scripts/olivia-pre96.test.mjs`: arrival ledger at 96 (`min −30 / canon 12 / max 30`), mandatory scene 30 trigger, gate-order checks.
28. Wire Act IV Conscious Labyrinth entry scenes 101–105 (crossroads, path, maze, high-school memories, central chamber) from L4046–L4121.
29. Wire Act IV Labyrinth scenes 106–112 (Room of Regrets, CEO / musician / love realities, choices collapse, plain door choosing uncertainty, field of stars) from L4124–L4280; no mid-fight flee (Canon §2).
30. Wire Act IV false-awakening scenes 113–119 (false awakening, wrong reflection, false Mom, Other Alex returns, confrontation, breaking the illusion, genuine awakening) from L4286–L4523.
31. Wire Anya's Act V arc scenes 120–122 (The Rusty Note performance, backstage, the warning) from L4529–L4598.
32. Wire Olivia's Act V arc scenes 123–127 (Lincoln Park threat, intervention, drive-by attack, aftermath, explanation) from L4604–L4802.
33. Wire scenes 128–129 (walk home reflection, returning home) from L4808–L4880.
34. Wire Amber scenes 130–131 (investor ultimatum, Alex leaves Amber) and Lily scenes 132–133 (Lily finds him, dancing L5075–L5087).
35. Keep Lily home gate 134 (`lily_home`, L5090–L5123) as wired; wire post-home scenes 135–137 (morning aftermath, crisis, recovery conversation), skip 136–137 on a 134 turn-away, and apply the scene 136 `boundary` extra (`+5` raw).
36. Add `scripts/lily-pre134.test.mjs`: arrival ledger at 134 (`min −250 / canon 131 / max 175`), scene 8 gate skip, scene 134 turn-away, scene 136 boundary bonus.
37. Wire Riley's Act V viral-video arc scenes 145–155 (including scene 152 `boundary +5` and `rileyVideo` extra) and Amber/Riley scenes 156–157, respecting prose order vs scene order.
38. Wire Anya's Act V club/studio arc scenes 158–164 (finds Anya, private performance, controlled career, reveals the abuse, performs under pressure, confronts the situation, private talk) from L6134–L6320.

## Phase C — Acts VI–VIII, scenes 165–216, all 14 later gates, Lily 138–144/184, Jess 192, Olivia 205/286, Diner 221 (Tasks 39–60)

39. Wire Lily scenes 138–144 ("Boundary confrontation" → "Settling Lily back in") from Part 2 of `docs/story/wcd_home_and_midarc_prose_ranges.md`; if Lily turned Alex away at 134, still play 138–144 with the approved bridge `LOC_S138_LILY_BRIDGE_01` replacing the L5246 opening.
40. Wire Jess scene 165 ("Park — Alex finds Jess", L6326–L6395) before home gate 166, so the steroids explanation (L6344) is heard in the park first.
41. Keep Jess home gate 166 (`jess_home`, apartment L6401–L6461) as wired; wire post-home scenes 167–172 (security-footage search, reviewing evidence, confronting the coach, relief / continued investigation / preparing for review). 170–172 share compressed L6557–L6569: play that passage once across them, do not split or invent lines.
42. Add `scripts/jess-pre166.test.mjs`: arrival ledger at 166 (`min −130 / canon 44 / max 115`), scene 15 gate skip, scene 166 turn-away, 165 → 166 order.
43. Wire Sarah's Act VII arc scenes 173–175 (café meeting political pressure, Sarah's necklace, leaving) from L6575–L6671.
44. Wire Act VII scenes 176–177 (Alex processes the gift, messages arrive) from L6677–L6764 as the Nightmare Realm bridge, keeping 293-scene numbering.
45. Wire Nightmare Realm entry and boss scenes 178–184 (crossroads, volcano approach, Riley, Anya, Amber ×2, Lily 184 "String arena — Lily's nightmare boss form"); 184 stays scene 184 with 185+ aligned.
46. Wire Nightmare Realm boss scenes 185–190 (Jess ×2, Sarah ×2, Olivia ×2) from L6989–L7184.
47. Wire Act VIII opener scene 191 ("Alex's basement — Waking from the nightmare", L7190–L7193) and post-nightmare waking flags.
48. Wire Jess repair gate scene 192 ("Street — Jess's call: cleared", `≥+40`, L7579–L7588) with `LOC_S192_*` turn-away below `+40`; keep who planted the steroids a mystery.
49. Wire Riley repair gate scene 193 (`≥+40`) with `LOC_S193_*` turn-away and follow-up scene 194 (L7196–L7250).
50. Wire Sarah repair gate scene 195 (`≥+40`) with `LOC_S195_*` turn-away, scene 196, and the `justify` extra (`−10` raw).
51. Wire Olivia repair gate scene 197 (`≥+40`): below `+40` play `LOC_S197_*` turn-away, skip 198–199 and score nobody; set `olivia_repair_turnaway`. Wire pass scenes 198–199 only when 197 passes.
52. Wire Amber repair gate scene 201 (`≥+40`): below `+40` play `LOC_S201_*` turn-away, skip 203–204 and score nobody; wire pass scenes 202–204 when 201 passes (204 uses L7771–L7786 + L7792–L7834).
53. Wire Olivia home gate scene 205 (`≥+20`, L7840–L7873) with `LOC_S205_*` turn-away, checked independently of repair gate 197; set `olivia_home_turnaway`; wire follow-on 206 (skip on 205 turn-away).
54. Wire scene 286 Olivia softened variant so it plays only when both `olivia_repair_turnaway` and `olivia_home_turnaway` are set, using the approved v4.3.3 line.
55. Wire Anya repair gate scene 208 (`≥+40`) with `LOC_S208_*` turn-away, scenes 207 and 209, and follow-ups 210–211 ("Riley's driveway — Arriving with Anya", music collaboration).
56. Wire Lily repair gate scene 214 (`≥+40`, L8002–L8059) with `LOC_S214_*` turn-away, scenes 212–213 and 215, and Act VIII closer 216 ("Lily's bedroom — Morning").
57. Wire scene 200 ("Alex's home — Returning after Olivia", one line L7412) and keep every turn-away skip scoring nobody.
58. Replace the interim Act IX entry (`src/game/logic.ts:1645`, basement crack after Jess home) so scene 217 opens only after Act VIII scene 216 resolves; keep a save-compatible fallback for saves that already entered Acts IX–X early.
59. Wire Act IX opener scenes 217–220 from `src/game/act9-10.gen.ts` in story flow, and Diner scene 221 ("Diner — Anya's bizarre milkshake") at the Diner-Mall v3 `north-7` diner; 219–221 are summary-only: play the one recap sentence, do not write dialogue.
60. Add `scripts/later-gates-v433.test.mjs` for all 14 home/repair gates (`+20`/`+40`: homes 52, 65, 83, 93, 134, 166, 205; repairs 192, 193, 195, 197, 201, 208, 214), home vs repair independence, Lily 138 bridge, Olivia 198–199 skip, Amber 203–204 skip, Jess 192 cleared call, zero scoring on skipped scenes; then run Phase C verification (`npm test`, `tsc`, build, 0 GLBs).

## Phase D — Four Dream Realms story beats and boss dialogue (Tasks 61–76)

61. Verify Dream Factory floor beats for scenes 39–41 (path, entrance, machinery hall) play their `act2_v1_1b` prose in the dungeon, keeping the 5-floor roster and locked combat numbers.
62. Verify Dream Factory F4 Mirror chamber prose (scene 42) plays before the 3 Mirror Selves fight.
63. Verify Dream Factory F5 Real Alex pre-fight and mirror break-object prose (scene 43) and `real_alex_gate` on F5 entry.
64. Verify Dream Factory exit scenes 44–46 (Reality door, white-light threshold, awakening with the stone) from `muse_story_pack_v1_1/05_THREE_SKIPPED_BEATS_v1.md`; the 43/44/45 identification stays "probable, not confirmed" behind a config flag until Gabriel/GM confirms.
65. Verify Memory Palace scenes 68–72 and Puppetmaster scenes 73–77 play in dungeon order from `act2_v1_1b`.
66. Wire Memory Palace floor beats per `muse_story_pack_v1_1/02_DREAM_FLOORS_STORY_SPEC_v1.md`; keep the repo floor count until Gabriel rules on Palace 5 floors vs Canon §8's 4.
67. Connect Act IV Labyrinth story scenes 101–112 (Phase B tasks 28–29) to the Subconscious Labyrinth floors and boss, keeping the built boss order until ruled.
68. Connect Nightmare Realm story scenes 178–190 (Phase C tasks 45–46) to the Nightmare boss fights: Riley chest camera, Anya chains (wrong chain 100 HP warning), Amber golden heart, Lily dependency strings, Jess Break only after Overextended turn 6+, Sarah Reject replaces Break if no `justify` line, Olivia scepter and crown.
69. Wire the `nightmareReject` extra (`+10` raw, once per woman, rejecting without insulting her) across all 7 Nightmare boss resolutions.
70. Wire the dream defeat and checkpoint beat (Canon §2): wake at the Crossroads or the Act IX hospital bed, zero affinity drop, `shaken` flag blocking weaving for 1 waking day.
71. Replace generic floor-transition lines with canon text where the dream spec or scripts supply it; where none exists, leave the current line and list it as a GAP.
72. Verify Act IX Death realm scenes 229–243 (Graveyard, scythe form and braziers, ferryman and barge chains, solid ground) play verbatim from `act9-10.gen.ts` in story flow.
73. Verify Act IX Death realm scenes 244–252 (celestial courtroom, judgment arena, scales, cosmic void, recovering memories, Death's glowing heart) play verbatim in story flow.
74. Keep Dec 19 combat locks untouched (200 HP, floor enemies, softer Mirror reflect, Body spear/gloves, live 2-phase fear shield, round half up with defeat-loss and Guard round-down exceptions).
75. Add `scripts/dream-realms-story.test.mjs` verifying all 4 realms' story beats, break-object hooks, scenes 43–46 exit flow, `nightmareReject` once-per-woman cap, `shaken` flag, and unchanged combat locks.
76. Add `scripts/six-women-gates.test.mjs` confirming all 7 women reach second-date (`≥0`), home (`≥+20`) and repair (`≥+40`) gates at canon and max without legacy padding.

## Phase E — Full 293-scene wiring: GROK_SCENES, dialogue spec, Journal, Bonds, Conversation Log, Acts IX–X, endings (Tasks 77–90)

77. Map every wired scene 1–293 in `GROK_SCENES` (`src/game/scenes.ts`), including chain variants, and report the wired count out of 293 after each phase.
78. Record Act I scenes 24, 35 and 37 (unmapped) as wired or as transitions with no dialogue, from `docs/story-packs/act1_v4_2b/` and `docs/story/WCD_Scene_List_293.txt`; record Scene 38 crossroads status against `muse_story_pack_v1_1/03_291_BEATS_ALIGNMENT_v1.md`.
79. Extend `storySceneIndex` (`src/game/save-slots.ts`) so save slots show the correct scene across Acts III–VIII as well as IX–X.
80. Extend Journal Notes "What happened" entries to Acts III–VIII scenes, later gates and repair gates, spoiler-safe (no unreached scenes).
81. Extend Bonds "What happened" per woman to Acts III–VIII, including turn-away outcomes with the approved v4.3.3 lines.
82. Extend the Conversation Log to Acts III–VIII with "Scene N · Act A · Location · Title" headers and L1–L8 rules (session-only, speaker names only, Phone excluded).
83. Verify Acts IX–X scenes 217–293 play in order from the Act VIII exit (task 58), with Alexa 253–255 choice, Hold On flags/mechanics, and the missing Hold On prose flagged, not written.
84. Verify finale 288–293 terminal Continue feeds `playEnding`, TRUE priority, and Credits → Title.
85. Keep the 7 Good (`≥ +290`), 7 Neutral (`−149 .. +289`) and 7 Bad (`≤ −150`) endings on summary cards with the GAP notice; **no canon epilogue prose exists for per-woman endings: do not write any.**
86. Keep SIGMA, LONER and LOSER selection with thresholds isolated in `ENDINGS_CONFIG` (proposals pending Gabriel); GAP notice instead of epilogue prose; locked bands win over the scene 293 "90 affinity" note.
87. Keep the ending card and Return to Title clearing the session-only Conversation Log (L3), and Journal `EndingsPanel` listing all 25 endings with spoiler-safe locked rows.
88. Add an Act I → Act VIII → Acts IX–X save-compatibility test: old saves load, global turn-away stands (Dec 19 ruling), early Act IX entrants are not stranded.
89. Update `docs/act3-8-manifest.md` wired column and `docs/story-review-queue.md` with every newly wired scene, ADAPTED line and GAP.
90. Flag the act-range discrepancy noted in `docs/act3-8-manifest.md` (GDD act ranges vs 293 table) for Design Doc Writer; do not change act ranges.

## Phase F — 293-scene route-coverage QA and acceptance (Tasks 91–100)

91. Extend `scripts/vn-route-coverage-qa.mjs` from Acts IX–X to all 293 scenes: walk `SCENES`, `GROK_SCENES`, `LINES`, `story-loc.gen.ts`, `dialogue.gen.ts` and `endings.ts`; assert 0 orphan nodes, 0 dead jumps, 0 missing `LOC_*` keys, 0 unreachable endings; list every unwired scene and prose GAP.
92. Add soft-lock checks to the QA walk: every optional scene (including Scene 66 and each later gate) stays reachable when other women's optional routes are never started.
93. Extend `scripts/timeline-293.test.mjs` to all 293 scenes: `SCENE_COUNT === 293`, 184 = Lily nightmare, 192 = Jess cleared call, act ranges.
94. Extend `scripts/conversation-log-293.test.mjs` to all 293 scenes with valid headers and L1–L8 rules.
95. Extend `scripts/endings-25.test.mjs` with playable-path checks from Act VIII through 253–255, both Alexa options, Hold On across reload, scene 286 variant through real turn-away flags, and ending flow from the climax.
96. Extend `scripts/story-loc-lint.test.mjs` to catch duplicate consecutive lines (Scene 52), truncated strings, title-as-dialogue stubs, and the 7 invite title stubs (`lily_romcom_invite`, `lily_visit_invite`, `lily_inside_invite`, `jess_hill_invite`, `jess_door_invite`, `sarah_flyers_invite`, `amber_lookbook_invite`), which stay stubs pending Gabriel.
97. Check every quoted line in newly wired scenes 78–216 against `docs/story/WCD_Story_Prose.txt` at the ranges in `docs/story/wcd_home_and_midarc_prose_ranges.md` (script comparison, 0 mismatches).
98. Run regression checks: Diner-Mall v3 (`south-16` clearance, `north-7`/`north-10`, `PARKS_SAMPLE_ON = false`, WCD-2780 held), RG7 single level-up banner, real audio, old-save global turn-away, Dec 19 combat locks.
99. Run the scope and hygiene check: `src/lib/`, `server/`, auth and read-only originals untouched, **0 `.glb` files** in git or build output, no secrets.
100. Run the full Story Batch 3 acceptance suite (`npm test`, both BT suites, all new Phase A–F scripts, `node scripts/vn-route-coverage-qa.mjs`, `npx tsc --noEmit`, `npm run build` with 0 GLBs) and report exact pass counts, commit hash, wired-scene count out of 293, and every remaining GAP for Story Editor and Game Master review.

## Pending Gabriel Decisions (keep gated; do not invent canon prose)

- **Hold On branch prose** (toll, longer coma, "stays asleep"): mechanics and flags are canon; no approved prose exists.
- **Epilogue prose for the 21 per-woman endings and SIGMA / LONER / LOSER:** canon prose only has the group finale (scenes 288–293).
- **Scene 65 (`riley_home`):** Story Batch 1 task 4 says replace the stub; GM Batch 2 task 79 says keep it. Keep the stub until Gabriel rules.
- **ADAPTED wheel, reaction, invite and continuity lines** (PRE81 scenes, first dates Anya 4 / Jess 5 / Sarah 10 / Olivia 30, scene 28 variants, scene 66 refuse and opener variants): wired but pending approval.
- **Invite title stubs with no canon invite text:** Lily 8/13/19, Jess 36/60, Sarah 64, Amber 50. Do not invent invite text.
- **Optional finish-by days** for Amber, Jess, Sarah, Olivia and Lily, and **legacy beat stripping** (`*_2_*`, `lily_return`, `amber_return`, `olivia_room`): keep behind config flags.
- **Special-ending thresholds** (SIGMA / LONER / LOSER, `FREE_LOOP_CAP_PER_DAY`) and the stays-asleep trigger: proposals in `ENDINGS_CONFIG`.
- **Dream floor counts and order** (Palace 5 vs Canon §8 4, Labyrinth boss order, Nightmare pairing) and the **three skipped beats** identification (43/44/45): pending ruling.
- **Three unnumbered prose passages** (Lily shoplifting L7499–L7576, Stefan/Anya L7627–L7732, Amber L5282–L5411): not mapped to any scene until Gabriel rules; do not wire them.
- **Home-gate wheels/pop-ups for 83/93/134/166:** not specified; home gates keep terminal Continue with no invented wheel or affinity.
- **Gift price** (`$25` `GIFT_COST`): proposal only.
