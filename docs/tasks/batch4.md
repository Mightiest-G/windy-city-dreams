# Windy City Dreams — Muse Batch #4 (Ordered Tasks 201–300)

Baseline audited commit: `ed5cd7d` on `Mightiest-G/windy-city-dreams` (`main`).
Sources: `docs/story/wcd_home_and_midarc_prose_ranges.md` (ranges), `docs/story/WCD_Story_Prose.txt` (verbatim prose), `docs/act3-8-manifest.md`, `docs/story-packs/v4.3.3_handoff/GATE_TURNAWAY_SPEC_v4_3_3.md`, `docs/pending-gabriel-decisions.md`.
Rules for every task: verbatim canon prose only, no invented lines, affinity, or wheel flavors. Unmarked shared-section splits and missing passages go to `docs/story-review-queue.md` as GAP, not guessed. Do not change Dec 19 locks (200 HP, floor enemies, softer Mirror reflect, spear/gloves Body, 2-phase fear shield, round-half-up with defeat-loss and Guard round-down, Weaving 7/8 DE, 4 legacy Riley beats stripped, pre-gate old saves not grandfathered, Conversation Log L1–L8, `PARKS_SAMPLE_ON = false`, WCD-2780 unwired). Do not decide anything listed in `docs/pending-gabriel-decisions.md`. All tasks run in Node/TS; browser checks are out of this batch.

## Slice 1 — Fixes from ed5cd7d, then Act III start (201–220)

201. `src/game/story-packs.ts:145` `applyGateTurnAwayPermanent`: stop setting `<who>_home_played` on a turn-away. Per `GATE_TURNAWAY_SPEC_v4_3_3.md` L41/L58/L66/L74, turn-away sets only `<who>_home_done` + `<who>_home_turnaway`; `<who>_home_played` is pass-only.
202. Restore `anya_room_done` on the Anya 52 turn-away (`applyAnyaHomeTurnaway`, `src/game/act2-v11a.ts:19`) so `docs/story-packs/anya_pre52_v3_3/tests/anya_pre52_bt.test.mjs:230` passes again (Anya BT is 53 pass / 1 fail / 2 todo at ed5cd7d). Do not set `anya_room_done` from the later home gates 83/93/134/166.
203. Update `scripts/act2-graph.test.mjs` "GM5 home turn-away" assertion that now requires `<who>_home_played` on turn-away, and add a test that turn-away leaves `<who>_home_played` unset for amber, sarah, lily, jess, anya, riley.
204. Strengthen tests 158–159 in `scripts/act2-graph.test.mjs:76-86`: for each Act II scene 39–77 play the chain and assert Conversation Log entries (scene header, speakers, lines), entry/exit flags, and affinity deltas equal to the wired effects (0 where none are wired).
205. `docs/story-review-queue.md`: add a "Deferred" note that Acts IX–X scoring wheels and pop-ups are not wired (dialogue spec 78–293 is titles only, focus unscored) and stay deferred until approved packs land.
206. `docs/batch2-release-notes.md`: correct "402 + 55 pass, 0 fail/skip locally" to the measured 398 pass / 4 skip / 0 fail script tests + 55/55 TS, and record the Anya BT result.
207. Task 181 test (`scripts/pre181-tasks181-200.test.mjs:52`): replace the 4-node spot check with a full scan that every scene with a script in `docs/story-packs/` or `act9-10.gen.ts` has a non-title dialogue node.
208. Task 184: enemy-phase pacing is still presentation-only (`src/game/overlay.tsx:1927` comment, `src/game/grid-ui.ts:274`). Gate player input until the paced enemy-phase lines finish for normal/fast, keep instant immediate, and keep Shift fast-forward and Enter skip. Presentation timing only; no combat-rule change.
209. Add a regression test that `act9_s217` is reachable in play from the basement crack (`src/game/logic.ts:1645`) after Jess 166 pass and after Jess 166 turn-away, and not before.
210. Add a save-migration test: a pre-ed5cd7d save with `amber_home_done`/`sarah_home_done`/`lily_home_done`/`jess_home_done` and the old `*_room_done` home flag loads without reopening a resolved gate, and the pre-gate turn-away stays permanent (Dec 19 old-save rule).
211. Add a lock-regression test file asserting 200 HP, floor enemy roster, softer Mirror reflect, spear/gloves Body, 2-phase fear shield, round-half-up with the defeat-loss and Guard round-down exceptions, Weaving 7/8 DE, legacy Riley beats absent, `PARKS_SAMPLE_ON === false`, WCD-2780 not referenced by loaders.
212. Add `scripts/midarc-prose.mjs`: given a scene number, return the exact `WCD_Story_Prose.txt` lines for its range in `docs/story/wcd_home_and_midarc_prose_ranges.md` Part 3, split into speaker/text rows, with a test that the four home gates reproduce the wired chains.
213. Add a verbatim checker test helper that fails if any wired Acts III–VIII line is not a substring of its scene's prose range (after quote normalization).
214. Wire scene 78 "Downtown café — Helping Amber" from prose L3452–L3467 as `act3_s078` chain; map it in `GROK_SCENES`.
215. Wire scene 79 "Sarah's office — Improving her campaign speech" from L3473–L3485 as `act3_s079`; map in `GROK_SCENES`.
216. Wire scene 80 "Track — Supporting Jess" from L3491–L3506 as `act3_s080`; map in `GROK_SCENES`.
217. Wire scene 81 "Alex's bedroom — Another exhausted night" from L3512–L3521 as `act3_s081`; map in `GROK_SCENES`.
218. Wire scene 82 "Kitchen — Morning with Mom" from L3527–L3569 as `act3_s082`; map in `GROK_SCENES`.
219. Wire scene 84 "Community center — Sarah's speech" from L3599–L3620 as `act3_s084`; map in `GROK_SCENES`.
220. Slice 1 tests: verbatim + chain + `GROK_SCENES` coverage for 78–82 and 84; run tsc, build, npm test, Anya BT, Riley BT; commit as one slice.

## Slice 2 — Act III remainder (221–240)

221. Wire scene 85 "Anya's rehearsal space — Filming her music" from L3626–L3641.
222. Wire scene 86 "Alex's bedroom — Falling asleep" from L3647–L3662.
223. Wire scene 87 "Riley's place — Reviewing her vlog" from L3668–L3701.
224. Wire scene 88 "Amber's place — Product review" from the shared section L3707–L3767, using only the lines the ranges doc assigns to 88; if the 88/89 boundary is not explicit, wire the whole shared section under 88 and log the split as GAP.
225. Scenes 89–90 "Lily's apartment — Movie night / Growing emotional closeness" share L3737–L3767 and the 89/90 split is not marked: do not duplicate lines; log the unmarked split in `docs/story-review-queue.md` and leave 89/90 unsplit until Story Editor rules.
226. Wire scene 91 "Jess's Olympic tryout venue — Jess competes" from L3803–L3815.
227. Wire scene 92 "Outside the arena — Jess celebrates" from L3818–L3848.
228. Wire scene 94 "Sarah's bedroom — Sarah reveals her past" from L3881–L3887, reachable only after a scene 93 pass (`sarah_home_played`), skipped when `sarah_home_turnaway`.
229. Wire scene 95 "Street near the park — Alex encounters Olivia" from L3893–L3920.
230. Wire scene 96 "Olivia's front steps — Walking her home" from L3926–L3935.
231. Wire scenes 97–98 (shared section, 97 L3941–L3947, 98 L3950–L3968) as two chains with the documented split.
232. Wire scene 99 "Riley's living room — Riley celebrates" from L3974–L4016.
233. Wire scene 100 "Alex's bedroom — Lily's interview" from L4022–L4040.
234. Map every wired Act III scene (78–100) in `GROK_SCENES` and `storySceneIndex`, with no duplicate scene numbers.
235. Act III location triggers: add in-play interacts at the matching locations for each wired Act III scene, gated on the previous Act III scene done, following the Act II resume pattern in `src/game/logic.ts`.
236. Act III day/act progression: `actTitle` shows Act III once scene 77 is done and Act IV once scene 100 is done, derived from flags only.
237. Journal Notes: add derived notes for reached Act III scenes from scene titles (no new prose), merged by the existing `journal-notes.ts` path.
238. Bonds "What happened": show reached Act III scenes per woman from the same reached-scene source, without changing affinity display.
239. Act III graph test: every wired Act III node has non-empty verbatim text, a next or terminal Continue, and terminal flags `act3_sNNN_done`.
240. Slice 2 tests: reachability from scene 77 through scene 100 on the pass path and on each home turn-away path; run all suites; commit.

## Slice 3 — Act IV dream arc and Act V start (241–260)

241. Wire scenes 101–102 (shared L4046–L4073) as one chain attributed per the ranges doc; if the split is unmarked, keep one chain and log GAP.
242. Wire scenes 103–104 (shared L4079–L4100) the same way.
243. Wire scenes 105–109 (L4106–L4211; internal splits marked approximate): wire each scene only where its range boundaries are explicit; otherwise one chain plus a GAP entry.
244. Wire scenes 110–112 (L4217–L4280) with the same rule.
245. Wire scenes 113–115 false-awakening block (L4286–L4358) with the same rule.
246. Wire scenes 116–119 Other Alex block (L4364–L4523) with the same rule.
247. Act IV entry trigger: open scene 101 from the dream entry after Act III completes, without changing Dream Floor counts or hall locks (pending decisions).
248. Act IV exit: after scene 119, return to waking play and advance `actTitle` to Act V.
249. Map wired Act IV scenes in `GROK_SCENES` / `storySceneIndex`.
250. Wire scenes 120–122 Rusty Note block (120 L4529–L4541, 121 L4544–L4589, 122 L4592–L4598).
251. Wire scenes 123–125 Lincoln Park block (123 L4604–L4625, 124 L4628–L4688, 125 L4691–L4706).
252. Wire scenes 126–127 (126 L4712–L4751, 127 L4754–L4802; split approximate — log GAP if boundary unclear).
253. Wire scenes 128–129 (128 L4808–L4862, 129 L4865–L4880).
254. Wire scene 130 "Downtown café — Amber's investor ultimatum" from L4886–L4976.
255. Wire scenes 131–132 (131 L4982–L5021, 132 L5024–L5069).
256. Wire scene 133 "Lily's apartment living room — Dancing" from L5075–L5087, kept separate from Lily home 134 (L5090–L5123), and chain 133 into the existing `lily_home` gate.
257. Lily 134 turn-away: scenes 136–137 are skipped on a 134 turn-away; add the skip flags only, no prose changes.
258. Wire scene 135 "Lily's bedroom — Morning aftermath" from L5129–L5141.
259. Wire scenes 136–137 (136 L5147–L5177, 137 L5183–L5234), gated off when `lily_home_turnaway`.
260. Slice 3 tests: Act IV–V verbatim, mapping, triggers, Lily turn-away skip; run all suites; commit.

## Slice 4 — Act V remainder and Acts VI–VII (261–280)

261. Wire scene 138 from L5240–L5276; on a 134 turn-away use approved bridge `LOC_S138_LILY_BRIDGE_01` in place of the L5246 opening, otherwise verbatim.
262. Wire scene 139 from its two sections L5417–L5441 and L5447–L5459, in prose order, and log the prose-order vs scene-order difference in the review queue.
263. Wire scenes 140–142 (140 L5465–L5477, 141 L5480–L5516, 142 L5519–L5615).
264. Wire scenes 143–145 (143 L5621–L5639, 144 L5642–L5648, 145 L5651–L5687).
265. Wire scenes 156–157 (156 L5690–L5780, 157 L5783–L5807) and log that the prose places them before water-tower scenes 146–149; keep scene-number order unless Story Editor rules otherwise.
266. Wire scenes 146–149 water-tower block (146 L5813–L5849, 147 L5852–L5867, 148 L5870 one line, 149 L5873–L5897).
267. Wire scenes 150–151 (shared L5903–L5963, split not marked): one chain plus GAP entry unless the boundary is explicit.
268. Wire scenes 152–154 (152 L5969–L6026, 153–154 shared L6029–L6086 with unmarked split: GAP if unclear).
269. Wire scene 155 from L6092–L6125.
270. Wire scenes 158–159 (158 L6134–L6155, 159 L6158–L6197).
271. Wire scenes 160–161 (160 L6203–L6224, 161 L6227–L6242; approximate split — GAP if unclear).
272. Wire scenes 162–164 (L6248–L6320; approximate splits — GAP if unclear).
273. Wire scene 165 "Park — Alex finds Jess" from L6326–L6395, kept separate from Jess apartment 166, and chain 165 into the existing `jess_home` gate.
274. Wire scenes 167–168 (167 L6467–L6485, 168 L6488–L6524).
275. Wire scenes 169–172 (169 L6530–L6554; 170–172 compressed into L6557–L6569 with no separate passages): wire 169 and one chain for 170–172, and log 171/172 as having no separate prose.
276. Wire scenes 173–176 (173 L6575–L6635, 174 L6641–L6647, 175 L6653–L6671, 176 L6677–L6731).
277. Wire scene 177 "Alex's basement — Messages arrive" from L6737–L6764.
278. Wire scenes 178–179 (shared L6770–L6797) with the unmarked-split rule.
279. Wire nightmare scenes 180–190 (180 L6803–L6848, 181 L6851–L6884, 182–183 L6890–L6944, 184 L6947–L6983, 185–186 L6989–L7043, 187–188 L7049–L7112, 189–190 L7118–L7184), logging each unmarked split; scene 184 stays Lily's nightmare.
280. Slice 4 tests: verbatim, mapping, nightmare order, scene 165/166 separation; run all suites; commit.

## Slice 5 — Act VIII, cross-act systems, release readiness (281–300)

281. Wire scenes 191, 193, 194 (191 L7190–L7193, 193 L7196–L7205, 194 L7208–L7250).
282. Wire scenes 195–196 (195 L7256–L7298, 196 L7301–L7328; approximate split — GAP if unclear).
283. Wire scenes 197–200 (197 L7334–L7358, 198 L7361–L7382, 199 L7385–L7409, 200 L7412 one line).
284. Wire scenes 201–202 (201 L7418–L7466, 202 L7469–L7493).
285. Wire scene 192 "Street — Jess's call: cleared" from L7579–L7588 as its own scene, placed in scene-number order, and log that the prose puts the call inside L7499–L7621.
286. Wire scene 203 from L7591–L7618.
287. Wire scene 204 from its two sections L7771–L7786 and L7792–L7834.
288. Wire scenes 205–206 Olivia home gate (205 L7840–L7873, 206 L7876–L7882). Do not invent Olivia turn-away lines; if no approved Olivia turn-away text exists for this gate, log it as pending.
289. Wire scenes 207–209 (207 L7888–L7909, 208–209 shared L7912–L7924).
290. Wire scenes 210–213 (210 L7930–L7939, 211 L7942–L7969, 212 L7975–L7993, 213 L7996 one line).
291. Wire scenes 214–216 (214 L8002–L8059 Lily repair gate, 215 L8065–L8074, 216 L8077–L8101).
292. Move the Act IX entry: `act9-entry` (`src/game/logic.ts:1645`) should require scene 216 done once Acts III–VIII are wired, while still allowing the Jess-resolved bridge for saves that predate the wiring; add tests for both.
293. Map all wired scenes 78–216 in `GROK_SCENES` and `storySceneIndex`; update `docs/act3-8-manifest.md` Wired column; flag the manifest vs GDD act-range discrepancy without resolving it.
294. Journal Notes and Bonds "What happened" for reached Acts IV–VIII scenes, titles only.
295. Conversation Log headers for scenes 78–216 use the spec title location/title split, and Phone messages stay out of the log (L8).
296. Save/load round-trip test across Acts III–VIII: save mid-chain, reload, and continue with the same node, flags, and log.
297. Full story graph test: from New Game, every mandatory scene 1–293 is reachable on the all-pass path, and turn-away paths skip only the documented follow-ons.
298. Release-readiness script: tsc, build with 0 GLBs and `.output` under 10 MB, npm test with exact pass/skip/fail, Anya BT, Riley BT, and the lock-regression test, summarized in one report.
299. Update `docs/batch2-release-notes.md` (or a batch4 notes file) with tasks 201–300, exact counts, GAP entries added, and open owner decisions; bump `BUILD_TAG`.
300. Final slice commit with all suites green; list any scenes left unwired because of GAP splits.
