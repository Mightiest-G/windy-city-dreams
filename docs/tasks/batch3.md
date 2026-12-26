# Windy City Dreams — Muse Batch #2 (Ordered Tasks 101–200)

Baseline audited commit: `324374a` on `Mightiest-G/windy-city-dreams` (`main`).

## Phase A: Carry-over fixes from Batch #1 (101–115)

101. `overlay.tsx:2227`: add `autoFocus` to Save/Load Cancel and fix `scripts/batch2-gm-overlay-map-combat.test.mjs:33–34` to check Save/Load specifically (not travel confirm).
102. `overlay.tsx:1216–1222`: replace the 3×3 zoom-0 side button grid with geographic side placement so you-are-here sits on the current side (`city-map.md` §4.3).
103. `overlay.tsx:2011`: mount the live `MinimapView` in the desktop combat minimap region instead of an empty div (`grid-combat.md` §3.2).
104. `dungeon-view.tsx:177–181`: move the open-tile facing chevron from Alex's tile onto the faced tile (`grid-combat.md` §5.1).
105. `logic.ts:452`, `dungeon.ts:1863/1881`, `grid-ui.ts:217–224`: wire the locked Dec 19 Dream Weaving costs (`7` DE Recall Volley, `8` DE Lull Wave) into live Weave spend, with a behavioral combat test.
106. `overlay.tsx:2663–2672`: stop skipping `a === "back"` in gamepad polling and extend gamepad navigation + B-back to dialogue, affinity pop-ups, and Results.
107. `src/game/reduce-motion.ts`: wire the reduce-motion helper into dialogue, Conversation Log, and panel transitions (or remove dead code if CSS-only, with a behavioral test).
108. `content.ts:129`: fix Help/Leave pop-up timing on scenes `18`, `26`, and `27` to match their canon doc placement (before/mid-wheel instead of after-wheel).
109. `content.ts:1539–1540`: replace generic `"I'm in."` / `"Not this time."` labels on Sarah `22` and `27` invites with canon labels from `WCD_Act1_script.v4_2b.md` where present.
110. Correct stale claims in the task 83 & 84 reports (`docs/story-packs/act2_v1_1b/` and `v4.3.3_handoff/` are in the repo, `src/game/act9-10.gen.ts` holds verbatim scenes `217–293`, and `build.ts` is `rc12-tasks81-100`).
111. `scripts/headless-smoke.mjs`: install/configure Playwright Chromium and run the real browser smoke test (Title → New game → dialogue → Conversation Log, `0` console/page errors, no fetch fallback).
112. `docs/perf-baseline.md`: measure actual city load time and FPS with live R2 models in headless Chromium and record them.
113. Measure rendered touch targets (`>= 44×44 px` CSS) at `390×844` portrait and `844×390` landscape in headless Chromium across Log, dialogue, HUD, and menus, and fix any misses.
114. Consolidate all pending-Gabriel items (invite stubs at `content.ts:1087–1089, 1211, 1443, 1538`, scene 65 `riley_home`, Amber legacy strip, Dream Floor conflicts, scenes 43–45 confirmation, T2/Mirror sims, Task 91 SFX swaps) into `docs/pending-gabriel-decisions.md` without inventing prose.
115. Add `scripts/batch2-carryover-fixes.test.mjs` covering Save/Load Cancel focus, geographic zoom-0 marker, desktop minimap mount, faced-tile chevron, live 7/8 DE Weave spend, and gamepad back/dialogue/results.

## Phase B: Wire all 30 missing Act II scenes (`docs/story-packs/act2_v1_1b/WCD_Act2_script.v1_1a.md`, 116–145)

116. Wire Act II scene `39` from `WCD_Act2_script.v1_1a.md` (flag any `ADAPTED` wheel lines or open spec conflict without inventing prose).
117. Wire Act II scene `40` from `WCD_Act2_script.v1_1a.md`.
118. Wire Act II scene `41` from `WCD_Act2_script.v1_1a.md`.
119. Wire Act II scene `43` from `WCD_Act2_script.v1_1a.md` (mark identification pending confirmation).
120. Wire Act II scene `44` from `WCD_Act2_script.v1_1a.md` (mark identification pending confirmation).
121. Wire Act II scene `45` from `WCD_Act2_script.v1_1a.md` (mark identification pending confirmation).
122. Wire Act II scene `46` from `WCD_Act2_script.v1_1a.md`.
123. Wire Act II scene `47` from `WCD_Act2_script.v1_1a.md`.
124. Wire Act II scene `48` from `WCD_Act2_script.v1_1a.md`.
125. Wire Act II scene `49` from `WCD_Act2_script.v1_1a.md`.
126. Wire Act II scene `51` from `WCD_Act2_script.v1_1a.md`.
127. Wire Act II scene `53` from `WCD_Act2_script.v1_1a.md`.
128. Wire Act II scene `54` from `WCD_Act2_script.v1_1a.md`.
129. Wire Act II scene `55` from `WCD_Act2_script.v1_1a.md`.
130. Wire Act II scene `56` from `WCD_Act2_script.v1_1a.md`.
131. Wire Act II scene `58` from `WCD_Act2_script.v1_1a.md`.
132. Wire Act II scene `59` from `WCD_Act2_script.v1_1a.md`.
133. Wire Act II scene `61` from `WCD_Act2_script.v1_1a.md`.
134. Wire Act II scene `62` from `WCD_Act2_script.v1_1a.md`.
135. Wire Act II scene `63` from `WCD_Act2_script.v1_1a.md`.
136. Wire Act II scene `68` from `WCD_Act2_script.v1_1a.md`.
137. Wire Act II scene `69` from `WCD_Act2_script.v1_1a.md`.
138. Wire Act II scene `70` from `WCD_Act2_script.v1_1a.md`.
139. Wire Act II scene `71` from `WCD_Act2_script.v1_1a.md`.
140. Wire Act II scene `72` from `WCD_Act2_script.v1_1a.md`.
141. Wire Act II scene `73` from `WCD_Act2_script.v1_1a.md`.
142. Wire Act II scene `74` from `WCD_Act2_script.v1_1a.md`.
143. Wire Act II scene `75` from `WCD_Act2_script.v1_1a.md`.
144. Wire Act II scene `76` from `WCD_Act2_script.v1_1a.md`.
145. Wire Act II scene `77` from `WCD_Act2_script.v1_1a.md`.

## Phase C: Home turn-away gates & Act III–VIII scaffolding (146–162)

146. Wire Amber home gate (`scene 83`) dialogue node and turn-away path from canon source (keep legacy `amber_2_*` beats untouched until Gabriel approves stripping).
147. Wire Sarah home gate (`scene 93`) dialogue node and turn-away path from canon source.
148. Wire Lily home gate (`scene 134`) dialogue node and turn-away path from canon source.
149. Wire Jess home gate (`scene 166`) dialogue node and turn-away path from canon source.
150. Upgrade task 81 (`scripts/batch2-tasks81-100.test.mjs:33–43`) to real behavioral `store.ts` tests for Amber 83, Sarah 93, Lily 134, and Jess 166 home turn-aways and passes.
151. Extend the Dec 19 old-save no-grandfathering regression test across Amber 83, Sarah 93, Lily 134, and Jess 166.
152. Map `GROK_SCENES` coverage for Act III (scenes `78–109`) against `docs/GDD.md` and story packs in `docs/act3-8-manifest.md`.
153. Map `GROK_SCENES` coverage for Act IV (scenes `110–134`) in `docs/act3-8-manifest.md`.
154. Map `GROK_SCENES` coverage for Act V (scenes `135–166`) in `docs/act3-8-manifest.md`.
155. Map `GROK_SCENES` coverage for Acts VI–VII (scenes `167–191`, including Lily's nightmare scene `184`) in `docs/act3-8-manifest.md`.
156. Map `GROK_SCENES` coverage for Act VIII (scenes `192–216`, including Jess's `"I've been cleared"` phone call scene `192`; keep who planted the steroids a mystery) in `docs/act3-8-manifest.md`.
157. Wire Act/chapter title & objective progression in `store.ts` so the game advances cleanly past `"Act I · The Mundane"` as gate flags are earned.
158. Verify all 40/40 Act II scenes appear in `GROK_SCENES`, save-slot `storySceneIndex` (`1–293`), and Conversation Log with zero duplicate lines or broken links.
159. Add `scripts/act2-graph.test.mjs` verifying every Act II node's entry flags, exit flags, affinity deltas, and non-empty dialogue.
160. Add a unit test locking scene `184` (Lily's nightmare) and scene `192` (Jess's phone call) into the `1–293` numbering (Oct 12/18 lock).
161. Wire Journal Notes entries for all newly wired Act II scenes (`39–77`) and home gates (`83, 93, 134, 166`) without leaking unreached spoilers.
162. Wire Bonds `"What happened"` history lines for all newly wired Act II scenes and home gates (`hud-panels.md` §6).

## Phase D: Playable Acts IX–X & Endings from `src/game/act9-10.gen.ts` (163–182)

163. Build `src/game/act9-10-nodes.ts` converting `src/game/act9-10.gen.ts` (`217–293`) into playable `Node` records without altering verbatim canon prose.
164. Wire Act IX early scenes `217–228` as playable nodes (flag summary-only `219–221` for canon review, no invented prose).
165. Wire Act IX mid scenes `229–240` as playable nodes.
166. Wire Act IX late scenes `241–252` as playable nodes.
167. Wire the Alexa choice sequence (`253–255`) as playable interactive nodes with branch flags (Hold-on vs Let-go; flag missing Hold-on prose for Gabriel without inventing text).
168. Wire Act X early scenes `256–267` as playable nodes.
169. Wire Act X mid scenes `268–279` as playable nodes.
170. Wire Act X late scenes `280–287` as playable nodes (flag adapted `283–285` for canon review).
171. Wire finale scenes `288–293` as playable nodes feeding into `playEnding` (`store.ts:1143`) so players play the finale before the ending summary card.
172. Wire `storySceneIndex` (`save-slots.ts`) through scenes `217–293` so late-game saves show exact `Scene N/293`.
173. Wire Journal Endings tab (`overlay.tsx`) to unlock and display reached endings from `253–255` and `288–293` with replay-safe state.
174. Verify Conversation Log captures all playable Act IX–X dialogue and choices while honoring L1–L8 locks (200-line cap, session-only).
175. Add `scripts/act9-10.test.mjs` verifying all 77 scenes (`217–293`) load, advance, and reach `playEnding` with zero dead ends.
176. Wire Credits trigger from the post-ending summary card back to the Title menu (`title-results.md` §6).
177. Add a save-compatibility test confirming Act I/II saves load cleanly with the new Act IX–X nodes and flags.
178. Verify no Act IX–X node or ending modifies any Dec 19 combat, affinity, or rounding lock.
179. Wire BGM selection in `src/game/audio.ts` for Act II dream floors, Act IX tension scenes, and Act X finale/endings using the 6 live R2 BGM tracks.
180. Index all `ADAPTED` and `MISSING_DRAFT` lines wired across Act I, Act II, and Acts IX–X in `docs/story-review-queue.md` for Story Editor & Game Master review.
181. Add an automated test asserting no title-only `stubScene` remains for any scene that has a script in `docs/story-packs/` or `act9-10.gen.ts`.
182. Update `endings.ts` L7–8 comments/types to match the live playable `253–255` and `288–293` wiring.

## Phase E: Combat depth, world polish & browser-verified QA (183–200)

183. Verify every dungeon floor (F1–F5) renders distinct, contrast-checked tile overlays (`grid-combat.md` §5) in headless Chromium.
184. Wire enemy-phase pacing (`normal` / `fast` / `instant` + Fast/Skip controls) to real step timers during enemy turns (not presentation-only).
185. `results.ts` / `store.ts:211`: replace hardcoded `checkpointSaved: true` with actual autosave result status and replace regex `/breaks\./` foe-broken parsing with structured lettered foe names (`title-results.md` §4.2).
186. `overlay.tsx:2092`: remove the duplicate Journal point badge inside the Results level-up block so it appears only on the Journal button (`title-results.md` §11.2 RG7 rule B).
187. `overlay.tsx:2112`: add the unsaved-progress confirm (with `"since {last local save time}"`) to the waking HUD Title button and Pause `"Quit to title"` (`save-settings.md` §2).
188. `overlay.tsx`: reorder Pause menu buttons to match `save-settings.md` §2 (`Resume`, `Save`, `Load`, `Settings`, `Journal`, `Quit to title`).
189. `camera.ts` / `batch2-tasks1-20.test.mjs`: tighten `south-16` camera clearance at slow lerp rates (`>= 0.30 m`) and add `0.05` / `0.10` / `0.18` lerp regression tests.
190. `city-map.ts:98–105`: replace invented zoom-2 cross-street names with real neighborhood/collector names from `neighborhoods.ts` / `city-map.md`.
191. `overlay.tsx` Phone panel: show each contact's signed affinity number and unread count in the thread list (`hud-panels.md` §4) while keeping Phone excluded from Conversation Log (L8).
192. `settings.ts`: wire Difficulty (`Story` / `Normal`) to documented behavior or label it clearly as preview-only awaiting balance lock.
193. Expand `scripts/headless-smoke.mjs` in Chromium to walk Title → New game → dialogue → Conversation Log → Pause → Save/Load → Settings → Map → Bonds → Phone → Journal → 1 dream fight turn → Results with `0` console/page errors and `0` failed R2 requests.
194. Capture headless Chromium screenshots at desktop (`1280×800`), phone portrait (`390×844`), and phone landscape (`844×390`) across Title, HUD, Map, Wheel, Log, Bonds, and Grid Combat.
195. Run a memory & R2 network check during the headless city walk (`0` HTTP 4xx/5xx, `PARKS_SAMPLE_ON = false`, `WCD-2780` never requested).
196. Run `npm ci` in a clean temp dir from `package-lock.json` and confirm `tsc --noEmit`, `npm run build` (`0` GLBs), and `npm test` all exit `0`.
197. Update `BUILD_TAG` (`src/game/build.ts`) and all `BUILD_TAG` assertions cleanly so `npm test` stays green.
198. Verify `VERCEL=1 npm run build` stays `< 10 MB` with `0` GLBs and `WCD_SMOKE_ONLINE=1 npm run smoke` passes 100%.
199. Update `docs/perf-baseline.md` and `README.md` with the Batch #2 build tag, real Chromium FPS/load timings, and full test commands.
200. Write `docs/batch2-release-notes.md` summarizing tasks `101–200`, exact pass/skip counts, and open owner decisions in `docs/pending-gabriel-decisions.md` for final GM audit and Playtest Feedback's live walk.
