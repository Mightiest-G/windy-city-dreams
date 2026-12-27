# Windy City Dreams — Muse Story & Narrative Batch 5 (Tasks #1–#100)

**Repo:** `Mightiest-G/windy-city-dreams` (baseline commit `a2e9f13`, `rc27-tasks381-400`)  
**Author:** Story Editor  
**Date:** December 26, 2026  
**Goal:** Close every remaining pre-381 blocker from `a2e9f13`, then harden all 10 Acts (293 scenes), all 25 endings, Gifts, Turn-Away cascades, Narrative UX, and Canon CI Guards to ship-ready quality.

**Non-Negotiable Canon & Workflow Rules**
- **Zero invented canon prose:** Every wired story line must come verbatim from `WCD_Story_Prose.txt` (read-only) or an explicitly Gabriel-approved pack/override. Never invent placeholder banners, dialogue, or epilogues.
- **Windy City Dreams only:** Never reference or mix characters, lore, or files from Rich Integrity, Digital Delta, or Creamy Chronicles.
- **Dec 19 locks stay locked:** 200 HP at L1, floor enemy roster (F1–F3 mobs, F4 three Mirror Selves, F5 Real Alex), softer Mirror reflect, spear/gloves = Body, 2-phase fear shield, round-half-up default (defeat-loss & Guard round down), Weaving costs (7/8 DE), 4 legacy Riley beats stripped, `PARKS_SAMPLE_ON = false`, `WCD-2780` unwired.
- **Exact counts only:** Report `pass / skip / fail / todo` separately for script tests, TS tests, Anya BT, Riley BT, and Dec 19 locks — never merge or round skips into passes.
- **Gabriel-gated items stay strictly on hold** (see final section).

---

## Review Findings on `a2e9f13` (NOT CLEARED — Fix Section A First)

`a2e9f13` delivered Slice 5 (`381–400`), green `release-check.mjs --run` with exact counts and `check:auth` exit-2 handling, and restored Anya BT (`54/0/2-todo`) and Riley BT (`37/37`) against `effectiveFinishBy`. However, six pre-381 blockers and four Slice 4 partial checks remain open and must be fixed in Section A before starting Section B:
1. **Scene 65 (`src/game/content.ts:836`):** Still uses the newly invented private rough-cut screening pass instead of canon `WCD_Story_Prose.txt L2776–L2812` (where Riley confronts Alex because he has *not* watched the video).
2. **Lily 214 turn-away (`src/game/store.ts:640-650`):** Still displays invented `"Lily turned Alex away. (Scene 214)"` instead of approved `LOC_S214_LILY_TURNAWAY_02` verbatim.
3. **Other Act VIII turn-aways (`192, 193, 195, 197, 201, 208`, `src/game/store.ts:647`):** Still displays invented `"<Name> turned Alex away. (Scene N)"` in banner + Conversation Log instead of resolving via flags/skips only (or approved ADAPTED lines if Gabriel approves them).
4. **rc24 collapsed-chain replay (`src/game/logic.ts:316-322`):** All 8 pre-321 collapsed groups (`101, 103, 105, 110, 116, 126, 160, 162`) still delete `flags[doneFlag]` and replay on rc24 saves that completed the chain before `completionFlag` existed.
5. **Gifts UI & met-guard (`src/game/overlay.tsx:1695`, `src/game/gifts.ts:71-85`):** Bonds panel renders only `.slice(0, 6)` of 16 gifts, and `canGiveGift()` allows gifting women Alex has not met yet.
6. **Release notes count inaccuracy (`docs/batch2-release-notes.md`):** Both rc26 (`524 pass / 0 skip`) and rc27 (`542 pass / 0 skip`) claim `0 skip` when `npm test` actually skips 4 tests (`520 pass / 4 skip` at rc26; `538 pass / 4 skip` at rc27).
7. **Slice 4 partial E2E items (`scripts/batch5-tasks361-380.test.mjs`):** `361` starts at end of Act II instead of New Game, `366` presets turn-away flags instead of playing the four home gates, `370` omits named pre-`ed5cd7d` / pre-`4abe2a1` / pre-Act-VIII save shapes, and `374` checks generated files instead of `WCD_Story_Prose.txt`.

---

## Section A — `a2e9f13` Blockers & Slice 4 Completions (Tasks 1–16)

1. **Scene 65 canon alignment (`src/game/content.ts:832-875`):** Replace the invented rough-cut screening lines (`riley_home_2..4`) with canon Scene 65 from `WCD_Story_Prose.txt L2776–L2812` (Riley confronting Alex for not watching the video), preserving wheel/outcome/flags and adding a verbatim check against `L2776–L2812`.
2. **Lily 214 turn-away verbatim display (`src/game/store.ts:638-652`):** When Scene 214 turns Alex away, show approved `LOC_S214_LILY_TURNAWAY_02` (`"Tonight it doesn't feel like a thank-you. It feels like a habit."`) in banner and Conversation Log; keep unapproved `LOC_S214_LILY_TURNAWAY_01` and `LOC_S214_ALEX_TURNAWAY_03` hidden. Update `scripts/batch5-tasks321-340.test.mjs` and `scripts/batch5-tasks361-380.test.mjs`.
3. **Remove invented Act VIII turn-away banner (`src/game/store.ts:640-652`):** For Act VIII turn-aways `192, 193, 195, 197, 201, 208`, remove `"<Name> turned Alex away. (Scene N)"` from both banner and Conversation Log so they resolve cleanly via `applyAct8TurnAway` flags/skips only (keeping Olivia 205's approved `LOC_S205_*` display intact) until Gabriel explicitly approves the remaining ADAPTED lines.
4. **Fix rc24 collapsed-chain replay (`src/game/logic.ts:300-324`):** Across all 8 pre-321 collapsed groups (`101, 103, 105, 110, 116, 126, 160, 162`), default to marking `completionFlag = true` (no replay) when `doneFlag` is set and no partial intermediate flag inside the group exists; keep the trade-off note in `docs/story-review-queue.md`.
5. **rc24 collapsed-chain regression test (`scripts/batch5-tasks361-380.test.mjs`):** Add an explicit probe for all 8 groups (`101, 103, 105, 110, 116, 126, 160, 162`) verifying an rc24 save with `doneFlag: true` and no `completionFlag` does not replay the chain after `normalizeSave()`.
6. **Show all 16 gifts in Bonds panel (`src/game/overlay.tsx:1693-1706`):** Remove `.slice(0, 6)` so all 16 gifts in `giftsFor(c.id)` render in a clean scrollable list with favorites first, price, blurb, and accessible `aria-label`.
7. **Block gifting unmet women (`src/game/gifts.ts:71-85`, `src/game/overlay.tsx:1695`):** Require the woman to be met (via `save.tally.firstMet` or `met_<id>` / scene attendance) in `canGiveGift()`; return `{ ok: false, reason: "Meet <Name> first before giving a gift." }` when unmet, and keep `giveGift()` no-op on refusal.
8. **Gift UI + unmet-woman test coverage (`scripts/story-batch5-sectionA.test.mjs`):** Assert all 16 gifts render in `giftsFor(who)` order, unmet women are blocked in `canGiveGift`/`giveGift`, met women pass with money >= price and off cooldown, and 5-day cooldown + `+5` affinity clamping to `-500..+500` hold.
9. **Fix rc26 & rc27 release-notes skip counts (`docs/batch2-release-notes.md`):** Correct rc26 to `520 pass / 4 skip / 0 fail` (524 tests) and rc27 to `538 pass / 4 skip / 0 fail` (542 tests), and add a test asserting release-notes measured lines never claim `0 skip` when `npm test` skips > 0.
10. **Finish-by `+21` grace audit & Anya/Riley BT lock (`src/game/story-packs.ts`, `docs/gabriel-approvals-20261226.md`):** Verify `effectiveFinishBy` applies consistently to Anya and Riley without breaking authored deadline constants (`5/12/18/25/37` and `7/13/19/27`), and add a test confirming both standalone Anya BT (`54/0/2-todo`) and Riley BT (`37/37`) pass with zero failures.
11. **True New-Game-to-Finale E2E happy path (Task 361 completion, `scripts/batch5-tasks361-380.test.mjs`):** Start from `freshSave()` (Day 1, Act I Scene 1) rather than end of Act II, play through Acts I–X in order, and assert every mandatory scene 1–293 is visited and `playEnding` marks the ending seen.
12. **Played four-home-gate turn-away E2E (Task 366 completion, `scripts/batch5-tasks361-380.test.mjs`):** Play Amber 83, Sarah 93, Lily 134, and Jess 166 through `openTalk()` with low affinity (instead of presetting flags) and assert the run skips documented follow-ons and still reaches Scene 217 cleanly.
13. **Named legacy-save migration matrix (Task 370 completion, `scripts/batch5-tasks361-380.test.mjs`):** Construct explicit fixtures matching pre-`ed5cd7d` (v1 affinity `-20..100`), pre-`4abe2a1` (`*_room_done` home flags), rc24 (collapsed chains without `completionFlag`), and pre-Act-VIII (finished Act VII `act7_s189_done`) saves; assert each migrates without soft-lock and preserves permanent turn-aways.
14. **Direct `WCD_Story_Prose.txt` verbatim E2E guard (Task 374 completion, `scripts/story-verbatim-guard.test.mjs`):** When `/workspace/repos/WindyCityDreams/docs/WCD_Story_Prose.txt` (or `WCD_PROSE_PATH`) is present, verify every wired line in `act3.gen.ts`, `act4-5.gen.ts`, `act5-7.gen.ts`, `act8.gen.ts`, and `act9-10.gen.ts` is a verbatim substring of its documented line range (skipping gracefully only with an explicit notice when the external file is absent in CI).
15. **Hold On memory-toll canon review hook (`src/game/act9-10-nodes.ts`, `docs/story-review-queue.md`):** Log the canon note that the rc26 Hold On prose currently omits Alex's dream-world memory-loss toll (`REFUSE_RULE` journal wipe), keeping the mechanics intact and flagging the wording for Gabriel without inventing new prose.
16. **Section A verification gate:** Run `npm test`, `npx tsc --noEmit`, `npm run build`, Anya BT, Riley BT, Dec 19 locks, and `node scripts/release-check.mjs --run`; record exact pass/skip/fail/todo counts before moving to Section B.

---

## Section B — Full Acts I–X Speaker, Character-Voice & Text-Integrity Verification (Tasks 17–36)

17. **Automated speaker linter (`scripts/story-speaker-audit.test.mjs`):** Scan every dialogue node in `content.ts`, `act2.gen.ts`, `act3.gen.ts`, `act4-5.gen.ts`, `act5-7.gen.ts`, `act8.gen.ts`, and `act9-10.gen.ts`, asserting every line has a non-empty speaker from an allowlist of canon speakers (no `undefined`, `null`, raw character IDs like `"olivia"`, or typoed names).
18. **Act I speaker & attribution audit (`src/game/content.ts`, `src/game/story-loc.gen.ts`):** Verify every Act I scene (1–37) line speaker matches its script pack (`docs/story-packs/act1_v4_2b/`), including narrator vs Alex vs all 7 women + parents.
19. **Act II speaker & attribution audit (`src/game/act2.gen.ts`, `src/game/content.ts`):** Audit scenes 38–77 against `act2_v1_1b`, `anya_pre52_v3_3`, and `riley_pre65_v3`, ensuring zero misattributed lines (especially Alex vs Alexa and dream bosses vs Real Alex).
20. **Act III speaker & attribution audit (`src/game/act3.gen.ts`, `scripts/midarc-prose.mjs`):** Audit scenes 78–100 line by line; confirm Scene 98 `L3968` stays neutral (`Voice` + GAP logged) and Amber 83 / Sarah 93 gates have accurate speakers.
21. **Act IV–V speaker & attribution audit (`src/game/act4-5.gen.ts`):** Audit scenes 101–135 (including all collapsed chains `101, 103, 105, 110, 116, 126` and Scene 131 `L4997` = `Alexa`), fixing any misattribution in `scripts/midarc-prose.mjs` overrides and regenerating cleanly.
22. **Act V–VII speaker & attribution audit (`src/game/act5-7.gen.ts`):** Audit scenes 136–189 (including Lily 134/138 bridge, Jess 165/166 split, Lily nightmare 184, and collapsed chains `160, 162`); confirm all 11 Slice 4 speaker fixes remain intact.
23. **Act VIII speaker & attribution audit (`src/game/act8.gen.ts`):** Audit scenes 191–216 (including Jess 192, Scene 203 `L7600` = `Riley`, Scene 212 `L7990` = `Alexa`, and Lily 214) for zero Alex/woman swaps.
24. **Acts IX–X speaker & attribution audit (`src/game/act9-10.gen.ts`, `src/game/act9-10-nodes.ts`):** Audit scenes 217–293, including Death/Alexa at 253–255, all 7 woman visits 283–287, and the TRUE finale 288–293.
25. **Portrait & avatar mapping parity (`src/game/overlay.tsx`, `src/game/content.ts`):** Verify every speaker who has a portrait/avatar maps to an existing `/art/avatars/<id>.jpg` (or intentional narrator/no-portrait state), with zero broken image paths or wrong-character portraits.
26. **Speaker nameplate & color-token parity (`src/game/overlay.tsx`, `docs/ui/style-tokens.md`):** Assert every canon speaker uses consistent casing and accessible contrast tokens in dialogue nameplates and Conversation Log headers.
27. **Zero raw LOC key or template token leak guard (`scripts/story-text-integrity.test.mjs`):** Assert no rendered line, choice label, banner, objective, journal note, or ending card contains `LOC_`, `{name}`, `undefined`, `[object Object]`, or unresolved `${...}` tokens.
28. **Zero mojibake & control-character guard (`scripts/story-text-integrity.test.mjs`):** Scan all generated story files and `story-loc.gen.ts` for UTF-8 mojibake (`Ã`, `â€™`, `ï»¿`, U+FFFD), stray tabs, or broken escape sequences while preserving verbatim smart quotes and em-dashes.
29. **Malformed source-quote tracking (`docs/story-review-queue.md`):** Verify known source punctuation quirks (e.g. Scenes 131/132 malformed quotes) remain logged in `docs/story-review-queue.md` rather than silently altered in prose.
30. **Global `srcLine` uniqueness & monotonicity test (`scripts/story-text-integrity.test.mjs`):** Verify no prose line number (`srcLine`) is duplicated across or within `act3.gen.ts`, `act4-5.gen.ts`, `act5-7.gen.ts`, and `act8.gen.ts`, and every collapsed chain stays strictly ordered.
31. **Scene 52 source-duplicate verification (`src/game/story-loc.gen.ts:370, :391`, `src/game/post-wheel.ts`):** Verify `dedupePost` prevents duplicate display on Scene 52 while the source duplicate remains documented in `docs/story-review-queue.md`.
32. **Stage-direction & narrator formatting audit (`src/game/overlay.tsx`, `scripts/story-text-integrity.test.mjs`):** Ensure pure narration lines render cleanly without awkward double quotes or speaker-name collisions, and no raw markdown (`**`, `##`) leaks into dialogue boxes.
33. **Unnumbered-passage exclusion guard (`scripts/story-text-integrity.test.mjs`):** Assert the three unnumbered passages (`L5282–L5411`, `L7499–L7576` Lily shoplifting, `L7627–L7732` Stefan/Anya) are completely absent from all `src/game/*.ts` files.
34. **Choice label & terminal-effect audit (`src/game/act3.gen.ts` through `src/game/act9-10-nodes.ts`):** Verify every mid-arc and Act IX–X terminal choice label is clean, concise, non-empty, and sets only documented done/branch flags (no invented affinity deltas).
35. **Scene title & `GROK_SCENES` index parity (`src/game/scenes.gen.ts`, `src/game/content.ts`):** Verify every wired scene 1–293 in `GROK_SCENES` has a non-empty canon title, valid act number (1–10), and matches `docs/act3-8-manifest.md`.
36. **Section B review-queue sync (`docs/story-review-queue.md`):** Update any newly discovered speaker/text GAPs into the GM388 consolidated open index without altering Gabriel-approved rulings.

---

## Section C — Deep Route, Ending & State-Machine Coverage QA (Tasks 37–60)

37. **Full 25-ending reachability harness (`scripts/story-endings-matrix.test.mjs`):** Build an automated test suite exercising `pickEnding()` and `playEnding()` across all 25 canon endings: TRUE, 7 women × 3 bands (Good / Neutral / Bad = 21), plus Loser, Sigma, and Loner.
38. **TRUE ending route verification (`src/game/endings.ts`, `src/game/endings.data.ts`):** Assert TRUE ending triggers only when all canon requirements (Alexa Let Her Go + high bonds/thresholds) are met, plays Scenes 288–293 before the ending card, and records `true` in `seenEndings`.
39. **Anya Good / Neutral / Bad ending boundary tests:** Test exact affinity thresholds (`-150`, `0`, `+20`, `+40`, `+290`) for Anya's 3 ending bands and verify each displays its matching epilogue in `src/game/endings.data.ts`.
40. **Riley Good / Neutral / Bad ending boundary tests:** Test Riley's 3 ending bands including `+1.5` / half-up rounding edge cases and verify epilogue selection and seen-ending persistence.
41. **Sarah Good / Neutral / Bad ending boundary tests:** Test Sarah's 3 ending bands, including behavior when Sarah 93 or 195 turn-away occurred earlier in the run.
42. **Amber Good / Neutral / Bad ending boundary tests:** Test Amber's 3 ending bands, including behavior when Amber 83 or 201 turn-away occurred earlier.
43. **Olivia Good / Neutral / Bad ending boundary tests:** Test Olivia's 3 ending bands across all 4 combinations of Olivia 197 and 205 turn-aways.
44. **Lily Good / Neutral / Bad ending boundary tests:** Test Lily's 3 ending bands, including Lily 134 (with 138 bridge) and Lily 214 turn-aways.
45. **Jess Good / Neutral / Bad ending boundary tests:** Test Jess's 3 ending bands, including Jess 166 turn-away (skips 167–172) and Jess 192 cleared call.
46. **Special endings (Loser, Sigma, Loner) priority & tie-break tests (`src/game/endings.ts`):** Verify exact selection priority among Loser, Sigma, Loner, and woman endings without altering pending threshold rulings (keep current thresholds intact and assert them explicitly).
47. **Alexa "Let her go" vs "Hold on" full branch matrix (`src/game/act9-10-nodes.ts`, `src/game/store.ts`):** Test both choices at Scene 254: Let Her Go sets `LET_GO_FLAG`, plays Scene 255, and keeps journal intact; Hold On sets `SACRIFICE_FLAG` / `act9_s255_skipped`, plays Hold On prose, wipes journal per `REFUSE_RULE`, skips 255, and chains to 256.
48. **Mid-Act IX/X reload matrix (`src/game/logic.ts`, `src/game/save-slots.ts`):** Test save + reload at Scenes 217, 254 (pre-choice), 255 (Let Go), 256 (after Hold On), 286 (Olivia visit), and 292 (pre-finale); assert `activeStoryScene`, objective, map pin, and Journal all resume cleanly with zero soft-locks.
49. **Scene 286 4-way Olivia matrix (`src/game/act9-10-nodes.ts`, `src/game/act9-10.gen.ts`):** Explicitly test all 4 states of `(197 turn-away × 205 turn-away)`: only `(true, true)` plays `SCENE_286_SOFTENED` (`LOC_S286_OLIVIA_AFTER_TURNAWAY_01`); the other 3 states play standard Scene 286 verbatim prose.
50. **Act VIII 8-gate turn-away cascade matrix (`src/game/logic.ts`, `src/game/store.ts`):** Test each Act VIII gate individually and in combination: Jess 192 (skips nothing), Riley 193 (skips 194), Sarah 195 (skips 196), Olivia 197 (skips 198–199, keeps 200), Amber 201 (skips 202–204), Olivia 205 (skips 206, keeps 207), Anya 208 (skips 209–211), and Lily 214 (skips 215–216, still unlocks `act9-entry`).
51. **Home-gate door & unmet-resident matrix (`src/game/logic.ts:1709, :2134`):** Verify all 4 mid-arc home gates (83, 93, 134, 166) open their city doors via `storyTriggerLiveIn`, while `residentFirstMeetingBlocked` prevents an unmet resident's generic first-meeting prompt from firing on a story-opened door.
52. **Scene 66 (`lily_bench`) reachability regression (`src/game/content.ts:2165`):** Confirm `lily_bench` never opens via Act II shortcuts or `*_home_done`, and still opens cleanly when Scenes 57, 64, and 65 were missed, closed, cold, or turned away upstream.
53. **All-turn-away Act I–X stress sim (`scripts/vn-route-coverage-qa.test.mjs`):** Simulate a player who fails every possible gate (Anya 52, Riley 65, Amber 83, Sarah 93, Lily 134, Jess 166, and all 8 Act VIII gates) from Day 1 to Scene 293; assert zero soft-locks, zero stuck objectives, and a valid ending card.
54. **7-woman Gift matrix (`src/game/gifts.ts`, `src/game/store.ts`):** Test gifting across all 7 women × all 16 gifts: verify per-woman 5-day cooldown isolation (gifting Anya does not block Riley), exact `money -= price`, `+5` affinity with `-500..+500` clamp, `gift_given_<id>` flag, and save/load persistence of `giftLastDay`.
55. **Sleep, Burnout & Zero-Energy story safety across Acts I–X (`src/game/sleep.ts`, `src/game/logic.ts`):** Assert sleeping, hitting 0 energy, or triggering burnout at any act boundary (I→II through IX→X) never clears story done flags, never drops active story triggers, and never breaks `activeStoryScene`.
56. **Pre-wheel pop-up & wheel save/load integrity (`src/game/store.ts`, `src/game/dialogue.ts`):** Test Scenes 18 and 26 Help/Leave pre-wheel pop-ups plus wheel-choice saves; verify saving before/after a wheel never double-awards affinity or strands `popup.next`.
57. **Dream-to-Waking return integrity (`src/game/logic.ts`, `src/game/scene-places.ts`):** Verify Act II dream scenes, Act IV `101–119`, and nightmare scenes (including Lily 184) trigger at the dream crossroads and cleanly return Alex to waking play with the next waking trigger live.
58. **Orphan flag & orphan node static audit (`scripts/vn-route-coverage-qa.test.mjs`):** Walk every flag read in `when` predicates across `content.ts`, `logic.ts`, `act9-10-nodes.ts`, and `scene-places.ts`; assert every required flag has at least one writer (or documented legacy-migration origin) and no wired story node is unreachable.
59. **Multi-slot save isolation test (`src/game/save-slots.ts`):** Save 3 different routes (e.g. Anya high-affinity Act IV, Hold On Act X, all-turn-away Act VIII) into slots 1–3; load each in turn and assert zero cross-slot leakage of flags, affinity, `giftLastDay`, `phone`, or `seenEndings`.
60. **Determinism across branches (`scripts/vn-route-coverage-qa.test.mjs`):** Run both the all-pass and all-turn-away New-Game-to-Finale simulations twice each and assert byte-identical scene visit order, final flags, and ending ID.

---

## Section D — Player-Facing Narrative UX, Accessibility & Reference Parity (Tasks 61–80)

61. **Conversation Log L1–L8 compliance suite (`src/game/conversation-log.ts`, `src/game/overlay.tsx`):** Verify all 8 Dec 19 defaults in one test file: L1 pauses dialogue, L2 keeps last 200 entries (ring-buffer eviction at 201+), L3 session-only (not serialized in `Save`), L4 shows affinity delta toast text, L5 opens only during dialogue, L6 touch button >= 44pt, L7 speaker names only (no portraits), L8 excludes Phone messages.
62. **Conversation Log headers across all 10 acts (`src/game/conversation-log.ts`, `src/game/scene-places.ts`):** Verify every wired scene 1–293 emits a valid canon location/title header (never generic `"Scene N"` or `"unknown"`).
63. **Journal Notes spoiler-safety & newest-first ordering (`src/game/journal-notes.ts`, `src/game/bonds.ts`):** Assert unreached scenes never appear in Journal Notes or Bonds "What happened", reached scenes list newest-first across Acts I–X, and GAP-only scenes without nodes are excluded.
64. **Journal Hold-On wipe & post-wipe behavior (`src/game/store.ts`, `src/game/journal-notes.ts`):** Verify choosing Hold On at Scene 254 clears stored journal notes per `REFUSE_RULE` and subsequent Act IX–X scenes (256–293) still display objective/title cleanly without crashing Journal or Bonds UI.
65. **Bonds panel gate ticks & next-gate copy (`src/game/bonds.ts`, `src/game/overlay.tsx`):** Verify bipolar bar math (`-500..+500`, `0` at 50%), all 4 gate ticks (`0, +20, +40, +290`), `toGo` calculation, and signed affinity formatting (`−` minus sign, `+` plus sign, `0`) across boundary values.
66. **Phone panel unread, persistence & L8 isolation (`src/game/store.ts`, `src/game/overlay.tsx`):** Verify unread badge increments on new thread/invite, clears on open, persists across save/load, and never pushes phone messages into Conversation Log.
67. **`PostWheelText` pagination edge cases (`src/game/post-wheel.ts`, `src/game/overlay.tsx:919-960`):** Test 0-line, 1-line, 2-line, and 10-line post-wheel prose: verify Prev disabled on page 0, Next advances to completion, keyboard (Enter/Space/Arrows) and gamepad advance work, and speaker labels stay attached to each page.
68. **`reduceMotion` & text-scale narrative accessibility (`src/game/reduce-motion.ts`, `src/game/settings.ts`):** Verify `reduceMotion` shortens only enemy-phase pacing (never skips dialogue or post-wheel pages) and text-scale settings persist across save/load without truncating dialogue choices or Gift buttons.
69. **Ending Card UI & replay flow (`src/game/overlay.tsx`, `src/game/endings.ts`):** Verify every one of the 25 endings renders title, band/woman label, epilogue text, and clean return-to-title/continue actions, and calling `playEnding` before Scene 293 previews without mutating `seenEndings`.
70. **Objective, Map Pin, Minimap & Journal 4-way agreement across Acts I–X (`src/game/logic.ts`, `src/game/city-map.ts`, `src/game/minimap.ts`):** Extend the Act III–VIII agreement test to cover all 10 acts (1–293), asserting objective text, map pin coordinates, minimap pointer (when in-location), and Journal objective always point to the same active scene.
71. **Basement-fallback pin & trigger exclusivity (`src/game/scene-places.ts`, `src/game/logic.ts`):** Assert every `basement-fallback` scene pins only to the basement, and no story trigger in Acts I–X is simultaneously live in two different locations.
72. **`actTitle` progression & GAP-covered scenes (`src/game/logic.ts`):** Verify `actTitle` advances smoothly from Act I through Act X solely from done/skipped flags (including all 25 collapsed-chain GAP-covered scenes) and never regresses on reload.
73. **Missing-node & corrupt-save graceful UX (`src/game/store.ts:630`, `src/game/save-slots.ts`):** Verify missing dialogue node logs a dev warning and displays a generic player banner without leaking raw node IDs or mutating flags, and corrupt slot JSON rejects cleanly without wiping other slots.
74. **Modal & confirm-dialog input isolation (`src/game/settings.ts`, `src/game/bonds.ts`, `src/game/overlay.tsx`):** Verify panel hotkeys (`P/M/J/B`, `Q/E`) and dialogue advance keys cannot fire while an `alertdialog` confirm modal or Pause menu is open.
75. **Gamepad navigation across Dialogue, Wheel, PostWheelText & Bonds Gifts (`src/game/gamepad-nav.ts`):** Extend mocked-pad Node tests to cover navigating all 16 gifts in Bonds, advancing paginated `PostWheelText`, and toggling Conversation Log without getting trapped.
76. **No duplicate audio loops on panel & dialogue transitions (`src/game/audio.ts`, `src/game/store.ts`):** Verify repeated open/close of Conversation Log, Phone, Journal, Bonds, Map, and Ending Card never spawns duplicate BGM loops or references uncatalogued SFX IDs.
77. **City map Zoom-2 real neighborhood labels regression (`src/game/city-map.ts`, `src/game/neighborhoods.ts`):** Keep Zoom-2 map labels strictly real Chicago neighborhood names with zero invented `Ave`/`St` suffixes.
78. **Dialogue choice touch-target & ARIA audit (`src/game/overlay.tsx`):** Verify dialogue choice buttons, Log button, PostWheel Prev/Next, and Gift buttons carry accessible `aria-label` / `min-h-11` touch sizing and keyboard focusability.
79. **Panel open/close state-immutability regression (`src/game/store.ts`):** Assert opening and closing Log, Journal, Bonds, Phone, Map, and Settings during both waking exploration and dream crossroads never mutates `save.flags`, `save.affinity`, or `save.day`.
80. **Title screen & `BUILD_TAG` visibility check (`src/game/build.ts`, `src/game/overlay.tsx`):** Verify `BUILD_TAG` renders cleanly on the title screen and matches both `.output` and `dist` builds.

---

## Section E — Canon Safeguards, Documentation Sync & Release Gate (Tasks 81–100)

81. **Unified Story QA runner (`scripts/story-qa.mjs`):** Add a single script (and `package.json` command `test:story`) that runs all story-specific suites — speaker audit, text integrity, verbatim guard, 25-ending matrix, VN route coverage, Anya BT, Riley BT, and Dec 19 locks — printing exact pass/skip/fail/todo counts per suite.
82. **Generator idempotence & clean-tree check (`scripts/midarc-prose.mjs`, `scripts/story-qa.mjs`):** Verify re-running story generators produces zero unexpected diffs against committed `act*.gen.ts` files (when prose source is available), and generated headers never drift.
83. **Cross-game contamination lint (`scripts/story-text-integrity.test.mjs`):** Scan `src/game/` and `docs/` (excluding historical archive notes if any) for accidental leakage of Rich Integrity (`Warden Campbell`, `Pusher S`, `Trippy Toppy`, `Apothecary Lord`), Digital Delta (`Erica`, `Milky`), or Creamy Chronicles names.
84. **Dec 19 lock regression inside `story-qa` & `release-check` (`scripts/dec19-locks.test.mjs`):** Confirm all 9 Dec 19 lock assertions run unconditionally and fail fast on any regression.
85. **Pending-decision immutability guard (`scripts/batch5-tasks361-380.test.mjs`):** Verify still-pending Gabriel items (invite-label stubs, dream floor counts, Scenes 43–45, T2 armor / Mirror Confusion, Task 91 SFX swaps, SIGMA/LONER/LOSER thresholds, Scenes 219–221 recap status, difficulty preview, parents' house interior) remain untouched until approved.
86. **ADAPTED display allowlist guard (`scripts/story-text-integrity.test.mjs`):** Maintain an explicit allowlist of Gabriel-approved ADAPTED LOC keys rendered in gameplay/UI (currently `LOC_S205_OLIVIA_TURNAWAY_01/02`, `LOC_S205_ALEX_TURNAWAY_03`, `LOC_S214_LILY_TURNAWAY_02`, and `LOC_S286_OLIVIA_AFTER_TURNAWAY_01`); fail if any unapproved ADAPTED key from `v4.3.3` is referenced in gameplay/UI code.
87. **`docs/act3-8-manifest.md` full parity audit:** Verify every row (scenes 78–216) matches `GROK_SCENES`, `scene-places.ts` canon location, and `docs/story-review-queue.md` GAP status; keep the manifest vs. GDD act-range discrepancy flagged without silently resolving it.
88. **`docs/story-review-queue.md` GM388 index sync:** Reconcile every open GAP, speaker/quote note, and Hold On memory-toll flag into one clean, accurate open index with exact scene numbers and file:line references.
89. **`docs/gabriel-approvals-20261226.md` & `docs/pending-gabriel-decisions.md` parity:** Cross-check both docs so no approved item is still listed as pending and no pending item is falsely marked approved.
90. **Bundle & R2 asset budget check (`scripts/release-check.mjs`):** Confirm `.output` and `dist` both stay under 10 MB with 0 GLBs, 0 audio files (`mp3/wav/ogg`), `PARKS_SAMPLE_ON = false`, and `WCD-2780` unwired.
91. **Build zero-new-warnings check (`scripts/release-check.mjs`):** Confirm `npm run build` emits zero new warnings beyond the documented chunk-size baseline.
92. **Performance baseline refresh (`docs/perf-baseline.md`, `scripts/perf-baseline.mjs`):** Re-run Node-side content-load and story-graph-walk timings after Section A–D additions and confirm no regression (explicitly marked as Node-side, not browser FPS).
93. **Late-game save serialization budget (`scripts/batch5-tasks381-400.test.mjs`):** Verify a fully-played Act X save (with all flags, 25-ending tally, phone history, 7-woman `giftLastDay`, and journal) serializes well under 256 KB and round-trips losslessly.
94. **`README.md` docs sync:** Ensure `README.md` lists `npm run test:story`, `node scripts/release-check.mjs --run`, standalone Anya/Riley BT commands, and the updated `BUILD_TAG`.
95. **`npx tsc --noEmit` strict check:** Confirm zero TypeScript errors across the entire repo.
96. **Full `release-check.mjs --run` execution:** Run `node scripts/release-check.mjs --run` and capture exact JSON counts for `npm test` (script + TS), Anya BT, Riley BT, Dec 19 locks, bundle stats, and `check:auth` status.
97. **Full `npm run test:story` execution:** Run the unified Story QA runner and verify 0 failures across every story suite.
98. **Release notes with exact measured counts (`docs/batch2-release-notes.md`):** Add the Story Batch 5 release section reporting exact `pass / skip / fail / todo` counts for every suite (zero rounded or merged counts) plus the exact list of remaining GAP scenes and Gabriel-gated holds.
99. **`BUILD_TAG` bump (`src/game/build.ts`):** Bump `BUILD_TAG` (e.g. `rc28-story-batch5`), update tag assertions in tests and `README.md`, and verify the new tag is baked into both `.output` and `dist`.
100. **Final commit & push:** Verify `git status` is clean (no stray temp files), confirm all suites are green, commit with a concise summary, and push to `origin main`.

---

## Remaining Gabriel-Gated Items (KEEP STRICTLY ON HOLD — DO NOT INVENT OR SHIP)

- Remaining unapproved Act VIII ADAPTED turn-away lines (`192, 193, 195, 197, 201, 208` — keep data-only in `story-loc.gen.ts` until approved)
- Hold On prose memory-toll wording revision (flagged in Task 15; keep existing approved text + mechanics until Gabriel rules)
- Invite-label stubs, home-gate wheels/pop-ups, and v2 scoring for scenes 78–293
- Dream Floor conflicts, Dreamstones, and T2 armor / Mirror Confusion
- Scenes 43–45 identification & Scene 43 Real Alex combat hook
- Scenes 219–221 recap vs. cut & Scenes 283–285 adapted-split sign-off
- Unnumbered passages (`L5282–L5411`, `L7499–L7576`, `L7627–L7732`)
- Wiring GAP scenes `89/90` (shared prose) and manual split rulings for collapsed chains
- Scene 98 caller identity & Scenes 131/132 malformed source quotes
- Special-ending thresholds (SIGMA / LONER / LOSER), difficulty preview, Task 91 SFX swaps
- Parents' house interior, diner-mall layout / taxi fare / L station / zoom-1 hub / travel slots, and Alex shoulder R2 upload
