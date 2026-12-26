# Windy City Dreams — Muse Batch #1 (Ordered Tasks 1–100)

Baseline audited commit: `4c7d71d` on `Mightiest-G/windy-city-dreams` (`main`).

## Phase A: Open bugs & audio polish (1–12)

1. `src/game/camera.ts` / `world.tsx` L727: keep the city camera outside building colliders along the lerped path while orbiting (`Q`/`R`) so Six Corners (`-118.5, -214`) never clips inside geometry.
2. `src/game/camera.ts`: apply the same orbit/default camera clamp at the `south-16` pin (`146.52, 129.37`) so the camera doesn't sit inside Alex's back or clip into walls, and add a collider-based test for both spots.
3. `src/game/story-loc.gen.ts` L391/L370: fix scene 52 Empathetic + Stay so `"She started playing, the melody soft..."` renders once (drop the duplicate from post-wheel text without changing approved wording).
4. `src/game/overlay.tsx` L699: add a visible scroll cue (fade or scrollbar) on the post-wheel box when text exceeds `45dvh`.
5. `src/game/build.ts` L2: update `BUILD_TAG` from stale `"rc7-diner-mall"` to the current build tag shown on Title (`overlay.tsx` L322/L384).
6. `server/index.mjs`: fix the Node v24 `[unhandledRejection] ReferenceError: ProgressEvent is not defined` logged on `GET /`.
7. `src/game/neighborhoods.ts` `hoodLine` / `hood-design.ts` L26: update `far-north-0` Uptown text so it stops saying the door is shut once `riley_date` is set.
8. `src/game/conversation-log.ts` L35–37: use a true minus sign (`−`) on negative deltas (`"▼ −6 Riley"`, per `conversation-log.md` L40).
9. `src/game/overlay.tsx` ConversationLog: render the spec footer hints (`conversation-log.md` L49–50).
10. `src/game/overlay.tsx` L1694 gamepad poll: support D-pad ↑/↓ and right-stick scrolling in the open Conversation Log (`conversation-log.md` L59).
11. `src/game/audio.ts` L196–210: give each fading track its own fade timer so rapid track switches don't stall volume, and fade out the old track instead of hard-cutting at 900 ms.
12. `scripts/audio.test.mjs`: add behavioral tests with a stubbed `Audio` for track choice, crossfade, `dur` SFX slicing, and volume/mute.

## Phase B: UI/UX, Title/Results, menus & accessibility (13–42)

13. `src/game/overlay.tsx` L1589 `PausePanel`: add Save, Load, and Settings, and relabel Notes to Journal (`save-settings.md` G1).
14. `PausePanel`: change Title to `"Quit to title"` with an unsaved-progress confirm (`save-settings.md` G1).
15. `src/game/interact.ts`: allow `Esc` to open Pause during a dungeon run (`save-settings.md` G1).
16. `src/game/store.ts` L954: implement 3 manual save slots + 1 autosave as separate records, preserving all `Save` fields and legal negative affinity (`save-settings.md` G2/G4).
17. Save/Load screen: empty, used, and damaged slot states plus overwrite/delete confirms (`save-settings.md` §3.2–3.3).
18. Save slot header: timestamp, `play_seconds`, and story-scene index (`1–293`, `save-settings.md` G3).
19. Autosave on day advance and on floor checkpoint (`save-settings.md` G2).
20. Settings Accessibility tab: text scale `100/115/130%`, reduce motion, and high-distinction palette (`save-settings.md` §4.1).
21. Settings Gameplay tab per `save-settings.md` §4.2.
22. Settings Controls tab: remaps, joystick side-swap, ignore `Ctrl`/`Meta`/`Alt` on panel binds, and open waking Map on `M` only (drop `L` at `overlay.tsx` L1675, `save-settings.md` G7).
23. Settings Audio tab: Master, Music, and SFX sliders (`0–100`, step 5) plus separate Mute that doesn't zero sliders, wired to `src/game/audio.ts` (`save-settings.md` §4.4).
24. Persist Settings in a device-local record separate from save slots (`save-settings.md` G8).
25. Title screen: press-start state → menu; first press calls `unlockAudio()` (`title-results.md` §2.1).
26. Title menu: Continue (newest save + summary), New game, Load (disabled `"No saves yet"` when empty), Settings, and Credits; keep `"Act I · The Mundane"`, drop the controls paragraph (`title-results.md` §2.2, §6).
27. New game: confirm before replacing a used slot (never silently overwrite, `title-results.md` §3).
28. Credits screen with placeholder roll and Back to title menu (`title-results.md` §6).
29. Add `results` mode that freezes game time and owns UI input (`title-results.md` §6).
30. Results Victory screen after floor/sealed-arena clear and hall end with §4.2 rows (no Dreamstone, journal, or damage rows).
31. Results Defeat screen: snapshot stacks and log before `dreamDefeat` clears `dreamRun`, then display Lost and Kept lists (`title-results.md` §4.4).
32. RG7 rule B: single level-up block on Results (`"▲ Level up · Level X → Y"`, `"Max HP before → after"`), Journal point badge, and no banner or dream-panel HP note while Results is open or after Continue (`title-results.md` §11.2).
33. RG7 rule C: Results with no level-up renders no level-up block (`title-results.md` §11.2).
34. RG7 rule D: Defeat renders no level-up block, banner, or HP note (`title-results.md` §11.2).
35. Audit legacy `CombatPanel` end buttons: route to Results or retire (`title-results.md` §6).
36. Mobile HUD at `390×844` decluttered per `hud-panels.md` §2.
37. Shared panel shell for Phone, Map, Journal, and Bonds (`hud-panels.md` §3).
38. Bonds (Relationships) panel per `hud-panels.md` §6 (desktop, phone portrait, phone landscape).
39. Phone panel per `hud-panels.md` §4 (messages remain excluded from Conversation Log per L8).
40. Journal panel per `hud-panels.md` §7.
41. City map zoom 0 with you-are-here marker (`city-map.md` §4).
42. District/neighborhood map zooms 1–2 with district cards, locks, and pins (`city-map.md` §5–6).

## Phase C: World, camera, interiors, storefronts & parks (43–56)

43. Fog of war: add `walkedCollectors` to `Save` and render unvisited areas fogged (`city-map.md` §8).
44. Waking HUD minimap per `city-map.md` §9.
45. Map travel and home-station wording per `city-map.md` §7.
46. Seven-slot dialogue wheel layout on phone portrait, phone landscape, and controller, with all 7 always selectable (`dialogue-wheel.md` §2–4).
47. Affinity pop-up layout and focus on phone landscape and controller (`dialogue-wheel.md` §14).
48. Outcome toast for wheel and pop-up per `dialogue-wheel.md` §8.
49. Text, contrast, and focus-ring fixes from `style-tokens.md`.
50. Safe-area insets on edge-anchored mobile UI (`save-settings.md` §5).
51. `scripts/wcd-rc7-diner-mall.test.mjs`: either fetch/verify the 4 R2 GLB measurement checks automatically or keep them cleanly reported as skipped (separate from passes).
52. Keep `docs/diner-mall-90-cover-baseline.md` and empty `src/game/shops.ts` as-is unless Gabriel approves porting `rc7-later-gates`.
53. `src/game/storefront-assets.ts` L277: keep `PARKS_SAMPLE_ON = false` until a real-GPU low-memory pass, with a test asserting it stays off.
54. Keep `WCD-2780` (hot dog) unwired, with a test asserting no `src/` file places it.
55. Parents' house (`world.tsx` L862 draws exterior only): audit and report what interior wiring needs (`house.ts`, `parents-house.ts`) before porting.
56. Add a camera-collider regression sweep orbiting near the mall (`WCD-2776`), diner (`WCD-2774`), and ring (`WCD-2777`).

## Phase D: Combat, dream fights & progression — respecting all Dec 19 locks (57–70)

57. Grid combat desktop screen regions per `grid-combat.md` §3.1–3.2.
58. Grid combat mobile portrait & landscape layouts per `grid-combat.md` §3.3–3.4.
59. Action menu: core actions, Weave submenu, and Item submenu per `grid-combat.md` §4.1–4.3.
60. Tile overlays and contrast on every floor per `grid-combat.md` §5.
61. Foe info and status pips per `grid-combat.md` §7.
62. Dungeon minimap per `grid-combat.md` §8.
63. Enemy-phase pacing per `grid-combat.md` §10.
64. Damage preview and reflect chip per `combat.md` §11 (keeping the softer Mirror reflect lock).
65. Dream Weaving readouts and states per `combat.md` §12.3 (keeping 7 DE / 8 DE locked costs).
66. Fixed turn-order strip in combat per `ui/combat.md` §2.
67. Add a mechanics-lock regression test asserting 200 HP, floor enemies, spear/gloves as Body, live 2-phase fear shield, softer Mirror reflect, Weaving 7/8 DE, and round-half-up + defeat/Guard exceptions stay intact.
68. T2 armor: run the full-run sim for small T2 armor (+1/piece) and report numbers only — do not wire T2 gear/prices until Game Master reviews the sim (GDD L585).
69. Mirror Self Confusion: run the sim for giving Confusion to 1 of 3 Mirror Selves and report only — do not alter Mirror behavior before review.
70. Leave `TODO(pending user)` items in `dungeon.ts` L1089 and `status.ts` L8–9 untouched and list them in the batch summary for Gabriel.

## Phase E: Story, scenes, dialogue & character routes (71–88)

71. `jess_room` (scene 5): wire canon scene 5 script + wheel while keeping live flags (`muse_story_pack_v1_1/01_MISSING_FIRST_DATES_v1.md`).
72. `sarah_room` (scene 10): wire canon scene 10 script + wheel while keeping live flags (same pack).
73. Add `olivia_call` node for scene 30, Olivia's mandatory first phone call (same pack).
74. Amber pre-83: wire staged scenes 12, 17, 28, 50, and 57 (`six_women_pregate_audit_v1`).
75. Sarah pre-93: wire staged scenes 22, 27, and 64 (`six_women_pregate_audit_v1`).
76. Lily pre-134: wire staged scenes 8, 13, 18, 19, and 26, plus the missing scene 66 wheel (`six_women_pregate_audit_v1`).
77. Jess pre-166: wire staged scenes 15, 21, 25, 36, and 60 (`six_women_pregate_audit_v1`).
78. Olivia: wire staged scenes 30 and 67 (`six_women_pregate_audit_v1`).
79. Scene 65 `riley_home` (`content.ts` L598–600): keep the invite-line stub until Gabriel decides (do not invent prose).
80. Add a regression test verifying the 4 stripped legacy Riley beats (`riley_2_true`, `riley_2_bit`, `riley_2_bail`, `riley_return`) remain absent (Dec 19 lock).
81. Add behavioral `store.ts` tests for the real Jess (scene 166) and Sarah (scene 93) home turn-away paths once wired.
82. Add a unit test asserting every approved Riley invite label, including decline labels.
83. Act II (`act2_v1_1b`): inventory which Act II scenes are wired in `src/game/` vs missing and report before wiring.
84. Endings (`endings.ts` L7–8): list canon text sources for scenes 253–255 (Alexa choice) and 288–293 and report before wiring.
85. Dream-floor story beats (`muse_story_pack_v1_1/02_DREAM_FLOORS_STORY_SPEC_v1.md`): report which beats are wired vs missing.
86. Apply Amber pre-83 cleanup items (`muse_story_pack_v1_1/04_AMBER_PRE83_CLEANUP_v1.md`).
87. Audit the three skipped beats (`muse_story_pack_v1_1/05_THREE_SKIPPED_BEATS_v1.md`) against canon and report status.
88. Old saves: add a regression test confirming pre-change turn-aways stand globally across Anya, Riley, and later women (Dec 19 lock).

## Phase F: Audio, gamepad, performance & automated QA (89–100)

89. `src/game/audio.ts`: pause/duck music and ambience on `visibilitychange` (tab hidden) and resume on return.
90. `src/game/audio.ts` L255+: stop playing `footsteps-concrete` indoors on non-concrete surfaces.
91. Review stand-in SFX mappings in `store.ts` (dialogue advance, stat spend, fight win) and propose better picks from the 103 R2 SFX without altering audio files.
92. `publish-smoke`: add checks verifying all 6 BGM and 103 SFX R2 URLs return HTTP 200.
93. Gamepad: extend navigation (`overlay.tsx` L1694) beyond Conversation Log to Title, Pause, and main panels.
94. Touch targets: verify ≥ 44 pt minimum on Log, dialogue, and menu buttons at phone sizes.
95. Reduce motion: wire the Accessibility reduce-motion setting into dialogue, log, and panel transitions.
96. Add `package-lock.json` so `npm ci` works cleanly.
97. Run diner-mall, story-pack, Conversation Log, and audio suites together in `npm test`, printing skipped counts separately from passes.
98. Add a headless browser smoke test that loads Title, starts New game, opens dialogue, and opens Conversation Log with 0 console/page errors.
99. Performance baseline: measure load time and FPS in the city with live R2 models and record it in `docs/`.
100. Update `README.md` with the current build tag, test commands, R2 asset base, and server start steps.

---

## Before Muse starts Phases B–E

- **Missing specs in the repo:** `Mightiest-G/windy-city-dreams/docs/` currently has only the Anya, Riley, and `diner-mall` packs. The UI specs (`docs/ui/*.md`), `GDD.md`, and story packs (`muse_story_pack_v1_1/`, `six_women_pregate_audit_v1/`, `act2_v1_1b/`) are still only in `/workspace/` (not yet exported into this repo).
- **Review cadence:** Push in milestone commits (or at the end of Batch #1) with `tsc --noEmit`, `npm run build` (`0` GLBs), `npm test`, and Anya/Riley packs green. Game Master will audit each batch before assigning Batch #2.
