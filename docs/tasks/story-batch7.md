# Windy City Dreams — Muse Story & Narrative Batch 7 (Tasks S7-001–S7-100)

> **WORK THIS FILE FIRST.** Execute `docs/tasks/story-batch7.md` in strict slice order (Slice 1 → Slice 5) before any other batch or Bug Triage list. Muse followed `docs/tasks/batch7.md` / Bug Triage lists instead of `docs/tasks/story-batch6.md` four slices running (`rc33–rc37`); do not skip this file.

**Repo:** `Mightiest-G/windy-city-dreams` (baseline HEAD `1ea45a8`, live tag `rc65-playtest18`; supersedes `7410e47` / `rc37-tasks581-600`)  
**Author:** Story Editor  
**Date:** December 31, 2026  
**Numbering scheme:** `S7-001`–`S7-100` (prefixed to avoid any collision with future GM/Bug Triage batch 8 `601–700`).  
**Goal:** Close every remaining story doc/test blocker at `1ea45a8`, reconcile docs with Gabriel's December 31 holds, and harden story fidelity, route/ending integrity, story UI surfaces (including `?text=1` and recovery paths), and pre-rc51/rc65 save migration across all 10 Acts (293 scenes: 290 wired, 0 GAP, 3 documented unwired `24/35/37`).

---

## Do Not Touch — Active Holds & Binding Rules (December 31, 2026)

**Approvals are LOCKED.** Do not approve any open item, and do not write code, tests, or docs that treat any pending item as newly approved.

**Loop round 21 context-input fix (IN PROGRESS / IN REVIEW — DO NOT DUPLICATE):**
- Do **not** modify rendered-pass dialogue context-input probing in `scripts/rendered-pass.mjs` or the `rendered` job in `.github/workflows/ci.yml`.
- **Rendered dialogue CI is UNCONFIRMED** — do not claim it is verified or confirmed in docs or release notes.

**December 31, 2026 Holds (keep strictly untouched; tasks below may only verify they stay untouched):**
- **Bronzeville guarded GLBs missing:** `BRONZEVILLE_GLBS_STAGED` stays `false` (`src/game/bronzeville-stage.ts:19`).
- **WCD-2780 held:** `HOTDOG_2780_SLOT` stays unplaced with `url: null` and `sha256: null` (`src/game/storefront-assets.ts:291`).
- **Parks and date outfits OFF:** `PARKS_SAMPLE_ON` stays `false` (`src/game/storefront-assets.ts:277`); `DATE_ALT` stays off and no `*_alt.glb` is requested.
- **Bungalow (parents' house exterior/interior decision) UNDECIDED:** Do not change bungalow/parents' house assets, scenes, or wiring, and do not claim the bungalow decision is closed.

**All Prior Gabriel-Gated Holds (keep strictly untouched; zero invented canon prose):**
- **Scene 65 rough cut vs. canon** (`WCD_Story_Prose.txt L2776–L2812` vs. current pass — leave as-is).
- **Remaining Act VIII ADAPTED turn-away lines** (`192, 193, 195, 197, 201, 208` stay data-only in `story-loc.gen.ts`; never display them in banner/log/dialogue).
- **Hold On memory-toll wording** (do not revise).
- **Invite-label stubs** (keep generic `"I'm in."` / `"Not this time."` unchanged).
- **Home-gate wheels/pop-ups & v2 scores for scenes 78–293** (do not invent or expand beyond current build).
- **Dream floors / Dreamstones / T2 armor / Mirror Self Confusion** (do not alter; report-only sims stay report-only).
- **Scenes 43–45, 219–221, and 283–285 splits** (leave as-is).
- **Three unnumbered prose passages** (`L5282–L5411`, `L7499–L7576`, `L7627–L7732` stay unwired).
- **GAP 89/90 keep-or-revert & no other GAP wiring** (keep current wiring untouched, state `awaits Gabriel's keep-or-revert` in docs; wire no other GAP scene).
- **Scene 98 caller** (keep neutral `"Voice"` label) and **malformed quotes at 131/132** (do not rewrite source).
- **SIGMA / LONER / LOSER thresholds** (do not change rule values).
- **Difficulty preview** and **Task 91 SFX swaps** (keep unapplied).
- **Diner-mall 90/153 layout** and **Alex shoulder R2 upload** (do not alter).
- **Scene 66 shortcut ruling** (keep current `benchPrereqResolved` behavior; do not re-add shortcuts).
- **Gift-limit scope** (keep `$25–$150`, `+5`, 1 per woman per 5 days unchanged).
- **rc24 collapsed-chain replay choice** (keep replay for pre-rc24 partial saves; logged as Gabriel decision).
- **Act I v4.2b migration** (keep `migrateAct1V42b` marker-only; keep lockout replies and `riley_cold` live).
- **Lily 26 reword** (keep `"You're a cute mess, though."` in both places in `src/game/content.ts:154,170`; never restore `"mess I don't mind"`).
- **rc35 legacy auto-stamping** (`*_legacy_skip` in `src/game/logic.ts:314-385`; do not extend; document for Gabriel).

**Non-Negotiable Canon & Gate Rules:**
- **Never edit user originals:** `docs/story/WCD_Story_Prose.txt` and `WCD_Story_Beats.txt` are strictly read-only.
- **Zero invented canon prose:** Every wired story line must come verbatim from `WCD_Story_Prose.txt` or an explicitly recorded Gabriel-approved pack/override.
- **Windy City Dreams only:** Never reference or mix characters, lore, or files from Rich Integrity, Digital Delta, or Creamy Chronicles.
- **Dec 19 locks stay locked:** 200 HP at L1, floor enemy roster (F1–F3 mobs, F4 three Mirror Selves, F5 Real Alex), softer Mirror reflect, spear/gloves = Body, 2-phase fear shield, round-half-up default (defeat-loss & Guard round down), Weaving costs (7/8 DE), 4 legacy Riley beats stripped, L1–L8 Conversation Log defaults.
- **Exact counts only:** Report `pass / skip / fail / todo` separately for `scripts/*.test.mjs`, `src/lib/*.test.ts`, Anya BT, Riley BT, and Dec 19 locks. Build before `npm test` (`npm run build && npm test`).

---

## Slice 1 (S7-001–S7-020): Open Blockers, Doc/Hold Reconciliation & Task 438 Played Upgrade

*Every still-open blocker from the `1ea45a8` (`rc65-playtest18`) audit with exact `file:line`. These are documentation/test fixes for existing canon wiring, not new approvals.*

- **S7-001.** **GAP 89/90 keep-or-revert wording in `docs/story-review-queue.md`:** Update `docs/story-review-queue.md:242-245` to state explicitly `"wired in rc33 from batch7 tasks 509–511; awaits Gabriel's keep-or-revert"`, and remove `"GAP 89/90 wired"` from the `"Decided 2026-12-27 (not open)"` bullet at `docs/story-review-queue.md:528`. Keep 89/90 code untouched.
- **S7-002.** **GAP 89/90 keep-or-revert wording in `docs/pending-gabriel-decisions.md` and `docs/gabriel-approvals-20261226.md`:** Remove `"GAP 89/90 wired"` from `"Decided 2026-12-27"` at `docs/pending-gabriel-decisions.md:64` and add it under `"Other open rulings"` as `"wired in rc33 from batch7 509–511; awaits Gabriel's keep-or-revert"`; align `docs/gabriel-approvals-20261226.md:30-35` with the same wording.
- **S7-003.** **GAP 89/90 code comment accuracy (`src/game/logic.ts:314-319`):** Update the comment block at `src/game/logic.ts:314-319` to note that 89/90 wiring awaits Gabriel's keep-or-revert (comment-only; zero runtime logic change).
- **S7-004.** **GAP 89/90 wording regression test:** Add a test in `scripts/story-batch7-slice1.test.mjs` asserting that `docs/story-review-queue.md`, `docs/pending-gabriel-decisions.md`, and `docs/gabriel-approvals-20261226.md` all carry the `"awaits Gabriel's keep-or-revert"` status for 89/90 and never claim 89/90 wiring was separately approved.
- **S7-005.** **rc35 legacy auto-stamping Gabriel decision entry:** Add a dedicated entry under `docs/story-review-queue.md` documenting `src/game/logic.ts:314-385` (`*_legacy_skip` auto-stamping for `89–116` and rc51 GAP-25 split scenes), stating before/after behavior and that extending or reverting it requires Gabriel's ruling.
- **S7-006.** **rc33-saved 89/90 Journal limitation entry:** In the same `docs/story-review-queue.md` decision entry, explicitly record the rc33-saved `{act3_s089_done, act3_s090_done, act3_s091_done}` limitation (rc33 persisted `_done` without `_legacy_skip`, so Journal still lists 89/90 as Finished; no marker distinguishes played vs. stamped saves; do not guess).
- **S7-007.** **Played test for rc33-saved 89/90 + rc35 legacy stamping:** Add a test in `scripts/story-batch7-slice1.test.mjs` loading both a pre-rc33 save past 91 (asserts `*_legacy_skip` stamped and 89/90 hidden from Finished notes) and an rc33-stamped `{act3_s089_done, act3_s090_done, act3_s091_done}` save (asserts no replay and documented Journal behavior).
- **S7-008.** **Reconcile bungalow hold in `docs/story-review-queue.md`:** Update `docs/story-review-queue.md:526` so it does not contradict Gabriel's Dec 31 hold (`"bungalow is undecided"`); record clearly that the bungalow exterior/interior decision remains undecided by Gabriel (keep existing code untouched).
- **S7-009.** **Reconcile bungalow hold in `docs/pending-gabriel-decisions.md`:** Update `docs/pending-gabriel-decisions.md:52,59` to reflect Gabriel's Dec 31 status (`"bungalow is undecided"`, approvals locked) without changing code or removing historical traceability.
- **S7-010.** **Bungalow hold doc-consistency test:** Add a test in `scripts/story-batch7-slice1.test.mjs` verifying `docs/RELEASE_NOTES.md`, `docs/story-review-queue.md`, and `docs/pending-gabriel-decisions.md` all agree that the bungalow decision remains undecided and approvals are locked.
- **S7-011.** **Fix stale Gift entry in `docs/story-review-queue.md:223`:** Mark the old Pre-181 line at `docs/story-review-queue.md:223` (`"Gift extra: data/helper only; $25 price is an unapproved proposal — not wired for sale"`) as superseded by Gabriel's Dec 26 approval (`$25–$150`, `+5`, 1 per woman per 5 days, wired in `src/game/gifts.ts`).
- **S7-012.** **Fix stale Olivia 205 entry in `docs/story-review-queue.md:364-370`:** Mark the Act VIII note at `docs/story-review-queue.md:364-370` (`"Olivia 205/206 turn-away pending approval ... It is NOT wired"`) as superseded by Gabriel's Dec 26 item 4 approval (`LOC_S205_*` wired in `src/game/store.ts:688-694`), matching `docs/story-review-queue.md:456`.
- **S7-013.** **Fix stale GAP list at `docs/story-review-queue.md:394`:** Add a clear cross-reference on the historical 12-GAP list at `docs/story-review-queue.md:394` pointing to the rc51 resolution (`290 wired / 0 GAP / 3 documented unwired 24,35,37`) so readers do not mistake the historical list for current reachability.
- **S7-014.** **Upgrade Task 438 (`scripts/batch6-tasks421-440.test.mjs:98-105`) to a played test:** Keep the static assertions in `scripts/batch6-tasks421-440.test.mjs:98-105` and add a played `openTalk` execution at low affinity for all six silent Act VIII gates (`192, 193, 195, 197, 201, 208`) asserting `banner === null` and zero invented log lines, while Olivia 205 and Lily 214 display their exact approved `LOC_S205_*` / `LOC_S214_LILY_TURNAWAY_02` strings.
- **S7-015.** **Dec 31 Hold Guard — Bronzeville & WCD-2780:** Add a test in `scripts/story-batch7-slice1.test.mjs` asserting `BRONZEVILLE_GLBS_STAGED === false` (`src/game/bronzeville-stage.ts:19`) and `HOTDOG_2780_SLOT.url === null && HOTDOG_2780_SLOT.sha256 === null` (`src/game/storefront-assets.ts:291`).
- **S7-016.** **Dec 31 Hold Guard — Parks & Date Outfits OFF:** Add a test asserting `PARKS_SAMPLE_ON === false` (`src/game/storefront-assets.ts:277`) and that date outfit alt models (`*_alt.glb` / `DATE_ALT`) remain disabled.
- **S7-017.** **Dec 31 Hold Guard — Approvals Locked & Rendered Dialogue CI Truthfulness:** Add a test asserting `docs/RELEASE_NOTES.md` and `docs/story-review-queue.md` do not claim rendered dialogue CI is confirmed and do not list any post-Dec-31 approvals.
- **S7-018.** **Verify Lily 26, Lily 214, Loft Exit & Hold On Resume Regression:** Add a compact smoke guard in `scripts/story-batch7-slice1.test.mjs` confirming all previously closed blockers remain intact at `rc65-playtest18` (Lily 26 `"You're a cute mess, though."` ×2, Lily 214 `LOC_S214_LILY_TURNAWAY_02`, loft exit `enteredDoor`, Hold On label `"Hold On"`).
- **S7-019.** **Verify `docs/RELEASE_NOTES.md` & `docs/batch2-release-notes.md` exact rc65 counts:** Audit both docs against measured `release-check.mjs --run` output and fix any stale or derived test/bundle count.
- **S7-020.** **Slice 1 audit record:** Write `docs/story-batch7-slice1-audit.md` recording every doc/test fix in `S7-001..S7-019`, exact gate counts, and confirming zero code changes to held systems or Loop round 21 context-input code.

---

## Slice 2 (S7-021–S7-040): Post-rc51 GAP-25 Split Verbatim & Speaker Fidelity (All 290 Wired Scenes)

*Commit `dcf3f0b` (`rc51-sigma-gap25`) split all 25 former GAP scenes (`102, 104, 106–109, 111, 112, 117–119, 127, 151, 154, 161, 163, 164, 171, 172, 179, 183, 186, 188, 190, 209`) into individual nodes after Story Batch 6 Slice 2 (`rc42`) ran. Verify verbatim fidelity across all 290 wired scenes.*

- **S7-021.** **GAP-25 split inventory:** Assert in `scripts/story-batch7-slice2.test.mjs` that all 25 newly split scenes have their own dialogue entry node, done flag, and non-empty line list in `src/game/act4-5.gen.ts`, `src/game/act5-7.gen.ts`, and `src/game/act8.gen.ts`.
- **S7-022.** **Raw verbatim match for Act IV split scenes (`102, 104, 106–109, 111, 112, 117–119`):** Compare every line of those 11 split scenes directly against `docs/story/WCD_Story_Prose.txt` at its cited `srcLine` with raw string equality (no `norm()` stripping quotes/punctuation).
- **S7-023.** **Raw verbatim match for Act V split scenes (`127, 151, 154, 161, 163, 164`):** Same raw verbatim check at `srcLine` against `WCD_Story_Prose.txt` for all 6 Act V split scenes.
- **S7-024.** **Raw verbatim match for Acts VI–VIII split scenes (`171, 172, 179, 183, 186, 188, 190, 209`):** Same raw verbatim check at `srcLine` against `WCD_Story_Prose.txt` for all 8 Acts VI–VIII split scenes.
- **S7-025.** **Line conservation across parent + split pairs:** Assert that total wired line counts across Acts IV–VIII remain exact (zero dropped lines, zero duplicated lines between any parent scene and its split children).
- **S7-026.** **Strict `srcLine` ordering across split boundaries:** Assert that for every parent→child split pair (e.g., `101→102`, `105→106→107→108→109`, `170→171→172`, `208→209`), the last `srcLine` of scene `N` is strictly less than the first `srcLine` of scene `N+1`.
- **S7-027.** **Zero prose overlap with unnumbered passages:** Re-verify after rc51 that no wired scene (including all 25 split scenes) cites any `srcLine` inside the three held unnumbered passages (`L5282–L5411`, `L7499–L7576`, `L7627–L7732`).
- **S7-028.** **Speaker attribution audit on all 25 split scenes:** Assert every dialogue line in the 25 split scenes has a valid canon speaker or `"Alex"` narration label matching prose attribution, with zero `undefined`, empty, or raw-id speakers.
- **S7-029.** **Narration rule check across Acts I–X post-rc51:** Assert narration uses `"Alex"` in Acts I–VIII (including all 25 split scenes) and `"Narration"` in Acts IX–X, with no character nameplate attached to pure narration.
- **S7-030.** **Raw quote, ellipsis, dash, and apostrophe parity on split scenes:** Assert exact source characters (straight/curly quotes, `…` vs `...`, em-dash vs hyphen) match `WCD_Story_Prose.txt` on all 25 split scenes with 0 diffs.
- **S7-031.** **Encoding & whitespace guard across all 290 wired scenes:** Assert 0 mojibake, 0 `U+FFFD`, 0 BOM, 0 stray control characters, and no new trailing whitespace outside the 2 source-faithful lines documented in `docs/story-batch6-slice2-audit.md`.
- **S7-032.** **`covers` metadata cleanup verification:** Assert no wired chain still declares stale `covers` arrays for scenes that now have their own nodes after rc51.
- **S7-033.** **`dialogue.gen.ts` title parity for all 25 split scenes:** Assert every split scene `N` has a non-empty canon title in `src/game/dialogue.gen.ts` matching `WCD_Story_Beats.txt` / `docs/scene-trigger-inventory.md`, never `"Scene N"` fallback or `undefined`.
- **S7-034.** **`scene-places.ts` canon placement for all 25 split scenes:** Assert every split scene maps to a valid canon playable place or documented basement/crossroads fallback (never an invented location or unreachable door).
- **S7-035.** **Scene 89 & 90 verbatim + split boundary re-check:** Re-assert scenes 89 (`L3737–L3751`) and 90 (`L3752–L3767`) remain verbatim with 0 duplicated lines and no other GAP scenes were altered.
- **S7-036.** **Scene 98 caller & 131/132 quote holds:** Assert scene 98 keeps neutral `"Voice"` speaker label and scenes 131/132 source quotes remain unmodified.
- **S7-037.** **Home-gate wheel prose audit (post-rc40 `e273dec`):** Verify home-gate wheels for `83, 93, 134, 166` contain no placeholder strings, raw LOC keys, or `{token}` artifacts, and record exact choice/reaction counts in the Slice 2 audit doc without altering any wording.
- **S7-038.** **Scene 52 dedupe & Acts IX–X / Hold On hash parity:** Assert `dedupePost` still prevents double display on Scene 52 and all 500 Acts IX–X lines + 5 Hold On lines + 24 short epilogues match their pinned verbatim hashes.
- **S7-039.** **Update `docs/story-batch6-slice2-audit.md` cross-reference & stale counts:** Leave `docs/story-batch6-slice2-audit.md` intact as historical rc42 record and add a 1-line header pointer to `docs/story-batch7-slice2-audit.md` for post-rc51 counts.
- **S7-040.** **Slice 2 audit record:** Write `docs/story-batch7-slice2-audit.md` with per-act verbatim/speaker/punctuation counts across all 290 wired scenes and exact gate results.

---

## Slice 3 (S7-041–S7-060): Post-rc51 Route Graph, Reachability, Turn-Away & Ending Matrix

*Verify the full 293-row route graph after rc51's GAP-25 split, SIGMA work-pay scaling, and rc41 transport changes.*

- **S7-041.** **293-row reachability report parity:** Run `scripts/reachability-report.mjs` logic in `scripts/story-batch7-slice3.test.mjs` and assert exact counts: `293 rows / 290 wired / 0 GAP-covered / 0 GAP-unwired / 3 documented unwired (24, 35, 37) / 0 unreachable`.
- **S7-042.** **Broken-link sweep across all 290 wired scenes:** Assert every `next` and `choice.next` target reachable from any wired Act I–X entry resolves to an existing node or valid terminal transition.
- **S7-043.** **Orphan-node sweep post-rc51:** Assert no newly orphaned nodes were left behind by the rc51 GAP-25 split; only documented ambient/later/stripped-padding nodes remain unreachable.
- **S7-044.** **Active-scene uniqueness across Act IV split chains:** Step through `101→102→103→104→105→106→107→108→109→110→111→112` and `116→117→118→119`, asserting `activeStoryScene` returns exactly one scene live in one place at every step.
- **S7-045.** **Active-scene uniqueness across Act V–VIII split chains:** Step through `126→127`, `150→151`, `153→154`, `160→161`, `162→163→164`, `170→171→172`, `178→179`, `182→183→184→185→186→187→188→189→190`, and `208→209→210`, asserting one live scene in one place at every step.
- **S7-046.** **Jess 166 turn-away cascade over split `170→171→172`:** Play Jess 166 turn-away via `openTalk` at low affinity; assert `167–172` (including newly split `171` and `172`) are all skipped and `activeStoryScene` advances cleanly to `173`.
- **S7-047.** **Anya 208 turn-away cascade over split `209`:** Play Anya 208 turn-away via `openTalk` at low affinity; assert `209, 210, 211` are all skipped with zero invented banner/log text and `activeStoryScene` advances cleanly to `212`.
- **S7-048.** **Full Act VIII cascade re-verification post-rc51:** Re-run the full 7-gate Act VIII cascade matrix (`192, 193, 195, 197, 201, 205, 208, 214`) confirming every skip flag and next active scene matches `GATE_TURNAWAY_SPEC_v4_3_3.md`.
- **S7-049.** **Full all-turn-away playthrough (290 wired scenes):** Play from `newGame()` turning away every gate via `openTalk` (52, 65, all home gates, all Act VIII gates); assert zero soft-locks through all 25 split scenes, reaching Act IX (217) and a valid ending.
- **S7-050.** **Full all-pass playthrough (290 wired scenes):** Play from `newGame()` passing every gate; assert all 25 split scenes play in exact order with zero skip flags set and reach a valid ending.
- **S7-051.** **Mixed single-woman turn-away isolation post-rc51:** Turn away each of the 7 women alone across Acts II–VIII; assert the other 6 women's scenes (including split scenes) and flags remain unaffected.
- **S7-052.** **Sleep, burnout & zero-energy invariance at split boundaries:** Trigger sleep, burnout, and 0 energy immediately before and after split scenes `102, 111, 151, 171, 183, 209`; assert no story flag is cleared and no scene advances prematurely.
- **S7-053.** **Scene 66 `lily_bench` & Riley/Anya sleep-expiry guard:** Re-verify Scene 66 has no Act II / `*_home_done` shortcuts and Riley/Anya optional finish-by days keep `+21` grace while mandatory scenes (`Anya 4`, `Riley 31–33`) never expire.
- **S7-054.** **Scene 286 Olivia 4-way matrix & Alexa Let-her-go / Hold-On matrix:** Re-verify `197 × 205` four-way branching at Scene 286 and Alexa 253–255 Let-her-go vs. Hold-On (`255` skipped, Hold On resume, toll once, journal wipe capped at 255).
- **S7-055.** **Ending threshold locks & SIGMA reachability regression (post-rc51):** Assert `TRUE ≥ +320`, `Good ≥ +290`, `Bad ≤ −150`, and `SIGMA` (`≥ $300,000` and max affinity `< 250`) remain unchanged; assert SIGMA triggers cleanly with work-level pay without altering any threshold constant.
- **S7-056.** **Ending tie-break & all-25 epilogue selection post-rc51:** Assert equal-affinity tie picks first-met deterministically across reloads, and all 25 endings select their distinct epilogue with no GAP notice.
- **S7-057.** **Transport arrival bump story-safety check (post-rc41 `794725d`):** Assert Uber/luxury arrival `+1` applies only to Olivia/Amber/Sarah, destination woman only, once per day, never fires for unmet women, and never mutates story flags or bypasses turn-aways.
- **S7-058.** **Gift system story-safety check:** Assert all 16 gifts (`$25–$150`, `+5`, 1 per woman per 5 days) remain blocked for unmet women and never reopen a turned-away gate.
- **S7-059.** **Two-run route simulation determinism:** Run both all-pass and all-turn-away simulations twice from `newGame()` and assert identical scene order (including all 25 split scenes), flags, and ending IDs.
- **S7-060.** **Slice 3 audit record:** Write `docs/story-batch7-slice3-audit.md` recording the 290/0/3 reachability table, split-scene route results, and exact gate counts.

---

## Slice 4 (S7-061–S7-080): Story UI Surfaces, Journal, Conversation Log, `?text=1` & Recovery Parity

*Verify every player-facing story surface at `rc65-playtest18`, including the 25 newly split scenes and the `?text=1` / recovery modes added in playtest rounds 4–20.*

- **S7-061.** **Conversation Log headers for all 25 split scenes:** Assert in `scripts/story-batch7-slice4.test.mjs` that logging any line from each of the 25 split scenes displays `Scene N`, exact Act, and canon title/place — never a raw node ID or `undefined`.
- **S7-062.** **Conversation Log L1–L8 defaults re-check:** Re-verify all 8 Dec 19 defaults (L1 pause, L2 200-entry cap incl. choices, L3 session-only, L4 affinity delta toast text, L5 dialogue-only open, L6 `≥ 44 pt` touch target, L7 speaker names with no portraits, L8 phone messages excluded).
- **S7-063.** **Journal notes for all 25 split scenes (spoiler safety):** Assert unreached split scenes never appear in Journal; completed split scenes show canon title; skipped/turned-away split scenes (e.g., `171, 172, 209`) show `Scene N` without title spoilers, newest first.
- **S7-064.** **Journal after Hold On wipe + split scenes:** Assert Hold On suppresses pre-wipe notes through Scene 255 (including all 25 split scenes) while Act X `256–293` notes continue to appear newest-first with zero errors.
- **S7-065.** **Journal / HUD / Map objective agreement at split-scene boundaries:** Assert `objective()`, map pin, minimap pointer, and Journal current-objective agree on the same scene and place when active scene is `102, 111, 151, 171, 183, 209`.
- **S7-066.** **Map pins for split scenes & basement/crossroads fallbacks:** Assert split scenes at the dream crossroads or basement fallbacks pin to the bungalow (`south-0`) only and never display raw internal scene IDs or fake neighborhood names.
- **S7-067.** **Door labels & interior exit approaches (including loft, café, Beverly, Edgewater):** Re-verify every interior exit returns Alex to the entered door's approach and never strands Alex behind a locked door when a story trigger is live inside.
- **S7-068.** **Story pointer visibility inside interiors & basement:** Assert the story pointer renders when an active split scene or Act IX/X trigger is inside the current interior or basement and hides when outside.
- **S7-069.** **`?text=1` text/screen-reader mode — dialogue & choices parity:** Verify the text-mode UI surface (`src/game/overlay.tsx` / text-mode view) renders current speaker, verbatim dialogue line, choice buttons, and post-wheel Prev/Next pagination without truncating or inventing story text.
- **S7-070.** **`?text=1` text/screen-reader mode — story panels & ending card:** Verify Journal, Conversation Log, Phone, Bonds, and Ending Card remain accessible and accurate in `?text=1` mode with no joysticks or 3D assumptions required.
- **S7-071.** **WebGL context-loss recovery story safety:** Verify that triggering WebGL context-loss / recovery banner state never clears active story flags, dialogue progress, or turn-away state.
- **S7-072.** **Offline / Service Worker reload story safety:** Verify that loading a save after an offline/cached shell reload preserves all story flags, `enteredDoor`, `phoneRead`, and `giftLastDay` without mutating dialogue state.
- **S7-073.** **Missing-node UX fallback guard:** Assert opening an invalid/missing dialogue node still shows the generic `"That moment isn't available yet."` banner, logs a diagnostic, never displays a raw node ID, and mutates zero story flags.
- **S7-074.** **Panel open/close flag invariance:** Assert opening and closing Log, Journal, Bonds, Phone, Map, and Settings during waking, interior, dream, and Act IX/X states never mutates any story flag.
- **S7-075.** **Modal & Escape/Pause shortcut isolation (post-playtest-17):** Assert panel shortcuts never fire while a confirm dialog or Pause menu is open, and pressing Escape during dialogue cannot bypass a mandatory choice or turn-away.
- **S7-076.** **Phone threads & unread state parity:** Assert all 7 contacts appear only after meeting, beats stay day/chain-gated, unread clears on open and persists in `phoneRead`, generic invite stubs remain untouched, and phone messages never enter Conversation Log.
- **S7-077.** **Bonds gate history parity post-rc51:** Assert Bonds shows each woman's gates in chronological order (passed vs. turned away, including Act VIII repair/home gates) accurately before and after reload.
- **S7-078.** **Text scale, reduce-motion & ARIA/touch target parity:** Assert text scale and reduce-motion persist across reload, reduce-motion never skips dialogue/choices/post-wheel text, and all dialogue choices, Log, post-wheel Prev/Next, and Gift buttons keep accessible labels and `≥ 44 pt` touch height.
- **S7-079.** **Ending card & return-to-title safety:** Assert all 25 ending cards display title, band/woman label, and exact epilogue, and returning to title never mutates the underlying save slot.
- **S7-080.** **Slice 4 audit record:** Write `docs/story-batch7-slice4-audit.md` summarizing all UI, `?text=1`, and recovery story-surface checks and exact gate counts.

---

## Slice 5 (S7-081–S7-100): Save Migration, Backup/Import Integrity, Hold Guards & Gold-Master Doc Sync

*Harden save compatibility across pre-rc51 and rc65 saves, verify the backup/import/undo pipeline preserves story state, and close the gold-master gate.*

- **S7-081.** **Pre-rc51 (pre-GAP-25) completed-chain migration matrix:** In `scripts/story-batch7-slice5.test.mjs`, load pre-rc51 saves with completed collapsed chains (`101, 103, 105, 110, 116, 126, 150, 153, 160, 162, 170, 178, 182, 185, 187, 189, 208`) and assert covered split scenes stamp `_done` + `_legacy_skip`, Journal stays spoiler-free, and next active scene is exact.
- **S7-082.** **Pre-321 partial-chain replay preservation:** Load pre-321 saves with only a group head done (no post-rc24 completion stamp, no later scene) and assert the split scenes replay from the head cleanly (matching the logged rc24 trade-off).
- **S7-083.** **Full legacy save matrix (`pre-ed5cd7d`, `pre-4abe2a1`, `rc24`, `rc33`, `rc35`, `rc45`, `pre-rc51`, `rc65`):** Load named fixtures from every era and assert turn-aways stay permanent (no grandfathering), flags stay intact, and no soft-lock occurs.
- **S7-084.** **Affinity migration once & Act I v4.2b marker-only re-check:** Assert v1 `-20..100` affinity migrates once into `-500..+500`, v2 saves never re-migrate, and `migrateAct1V42b` stays marker-only with lockout replies and `riley_cold` intact.
- **S7-085.** **3-deep rotating autosave backup (`auto2`/`auto3`) story integrity:** Save across three distinct story acts/routes into rotating backups and assert each backup restores exact flags, affinity, `giftLastDay`, `enteredDoor`, and `phoneRead` without cross-contamination.
- **S7-086.** **Save export / import round-trip story integrity:** Export a late-game Act IX/X save (including turn-aways, Hold On flags, and split-scene flags), re-import it, and assert byte-equivalent story state and valid active objective.
- **S7-087.** **Legacy `wcd-save-v1` import & undo backup chain story integrity:** Import a legacy `wcd-save-v1` payload, verify story migration succeeds cleanly, and verify triggering undo restores the exact pre-import story slot without losing flags.
- **S7-088.** **Corrupt slot & quota failure story safety:** Feed truncated/invalid JSON and simulated storage quota failure into slot save/import helpers; assert damaged slots are rejected cleanly and healthy story slots remain untouched.
- **S7-089.** **256 KB late-game save budget post-rc51:** Serialize a maximally populated late-game save (all 290 wired scene flags, split flags, journal state, gifts, phone, gear, bag) and assert payload stays well under 256 KB.
- **S7-090.** **Originals untouched guard:** Re-verify `docs/story/WCD_Story_Prose.txt` matches its pinned SHA-256 hash and `WCD_Story_Beats.txt` is never wired or modified.
- **S7-091.** **Canon prose hash-pin guard across all wired gen files:** Assert `act2.gen.ts`, `act4-5.gen.ts`, `act5-7.gen.ts`, `act8.gen.ts`, `act9-10-nodes.ts`, and `story-loc.gen.ts` match expected verbatim hashes with zero unapproved edits.
- **S7-092.** **ADAPTED display allowlist guard:** Assert only Gabriel-approved display turn-away lines (home gates, Olivia 205 `LOC_S205_*`, Lily 214 `LOC_S214_LILY_TURNAWAY_02`, Scene 286 softened dual-turn-away) can ever reach banner, dialogue, or Conversation Log; all other Act VIII ADAPTED keys stay data-only.
- **S7-093.** **Manifest & `docs/scene-trigger-inventory.md` sync:** Assert every wired scene in `GROK_SCENES` matches `docs/scene-trigger-inventory.md` and `scripts/reachability-report.mjs` (290 wired / 0 GAP / 3 documented unwired).
- **S7-094.** **Dec 19 + Dec 31 unified hold guard:** Assert in one clear test that all Dec 19 locks (9/9) AND all Dec 31 holds (Bronzeville guard `false`, `WCD-2780` null, `PARKS_SAMPLE_ON` `false`, `DATE_ALT` off, bungalow undecided in docs, approvals locked) hold simultaneously.
- **S7-095.** **Bundle hygiene & zero-GLB/audio output check:** Verify `dist` and `.output` remain R2-only (0 GLBs, 0 audio files) and within the release-check budget.
- **S7-096.** **Pack suites & Dec 19 locks wired into `release-check.mjs`:** Run `node scripts/release-check.mjs --run` and verify Anya BT (`54/0/2`), Riley BT (`37/37`), Dec 19 locks (`9/9`), `scripts/*.test.mjs`, `src/lib/*.test.ts`, `tsc`, and `npm run build` all pass with exact counts.
- **S7-097.** **Live-tag check & build tag consistency:** Verify `src/game/build.ts`, `README.md`, and `docs/RELEASE_NOTES.md` agree on the current build tag (do not claim rendered dialogue CI is confirmed; do not touch Loop round 21 context-input code).
- **S7-098.** **`docs/story-review-queue.md` & `docs/pending-gabriel-decisions.md` final consistency pass:** Assert zero internal contradictions remain across both docs (GAP 89/90 keep-or-revert, rc35 legacy stamping, bungalow undecided, Olivia 205/Gifts closed, rc51 290/0/3 reachability).
- **S7-099.** **Gold-master full gate run:** Run `npx tsc --noEmit`, `npm run build`, `npm test`, `node scripts/release-check.mjs --run`, Anya BT, Riley BT, and Dec 19 locks on a clean state and record exact `pass / skip / fail / todo` counts and measured `dist` / `.output` byte sizes.
- **S7-100.** **Slice 5 final audit record:** Write `docs/story-batch7-slice5-audit.md` summarizing all 100 tasks (`S7-001..S7-100`), exact gate counts, every remaining Gabriel-gated hold, and confirming zero duplicate Loop round 21 work and zero unapproved changes.
