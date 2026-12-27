# Batch #2 release notes — tasks 101–200 (rc17-tasks181-200)

Build tag `rc17-tasks181-200`. Tests (measured, batch4 task 206 correction):
398 pass / 4 skip / 0 fail script tests + 55/55 TS tests. Anya BT
(`docs/story-packs/anya_pre52_v3_3/tests/anya_pre52_bt.test.mjs`) was
53 pass / 1 fail / 2 todo at `ed5cd7d` (C5 `anya_room_done` dropped by the
shared turn-away helper); batch4 task 202 restored it to 54 pass / 0 fail /
2 todo. tsc clean. Build 7.5 MB,
0 GLBs; VERCEL=1 build 7.5 MB. Online publish smoke pass.

## 181–200
- 181 stub test; 182 endings comments match playable 253–255/288–293.
- 183/193–195 headless script expanded (panel walk, screenshots, network/
  memory, WCD-2780/parks never requested) — browser UNVERIFIED on this VM
  (Chromium launch blocked, no system chrome); fetch fallback passes.
- 184 enemy-phase pacing timers (normal/fast/instant + Fast/Skip) verified in code.
- 185 checkpointSaved = actual autosave write result; foesBroken structured
  `brokenFoes`, no log regex.
- 186 duplicate Journal badge removed. 187 quit confirm shows last-save time.
  188 Pause order Resume/Save/Load/Settings/Journal/Bonds/Quit.
- 189 south-16 camera clearance >=0.30 m at lerp 0.05/0.10/0.18 (test).
- 190 zoom-2 labels are real hood names (no invented Ave/St).
- 191 Phone list signed affinity + unread count. 192 Difficulty preview-only label.
- 196 clean npm ci verified. 197 BUILD_TAG rc17. 198 Vercel build + online smoke.
- 199 perf-baseline + README updated. 200 this file.

## Pre-181 fixes
Home prose corrected (Sarah incl. L3878; Lily L5090–5123; Jess apartment
L6401–6461), 12 v4.3.3 turn-away strings loaded (loc total 621),
`*_home_played` instead of `*_room_done`, in-play Act IX entry (basement
crack after Jess home resolves), scene 66 after 57/64/65 + early chocolate,
dialogue spec through 293, Quiet floor requires mirror_dead.

## Open owner decisions
See docs/pending-gabriel-decisions.md + docs/story-review-queue.md:
Hold On prose, per-woman epilogues, scene 65, ADAPTED lines, finish-by days,
special-ending thresholds, dream floor counts, 43–45 IDs, Gift price
($25 proposal, not wired), home-gate wheels/pop-ups, Acts III–VIII wiring.

## Batch #4 tasks 201–300 (rc22-tasks281-300)

Build tag `rc22-tasks281-300`. Slices: 201-220 turn-away/home-pass fixes +
Act III 78-84; 221-240 Act III remainder (89/90 GAP); 241-260 Act IV +
Act V 120-135; 261-280 Act V remainder + Acts VI-VII, legacy home-pass
guard; 281-300 bug281-286 gate/speaker fixes + Act VIII 191-216 wired
verbatim (`act8.gen.ts`, 25 chains / 217 lines; 208/209 shared, 209 GAP;
192 placed in scene-number order), Act IX entry moved to after scene 216
(legacy bridge is re-entry only for saves that already started Act IX —
no Act VIII skip for new saves), journal/bonds for Act VIII,
conversation-log headers, save round-trip, mandatory-chain graph test,
`scripts/release-check.mjs` (GM298; `--run` executes tsc, npm test,
cloudflare_pages build, publish smoke, Anya BT, Riley BT, lock
regression, then checks .output < 10 MB and 0 GLBs), manifest wired
column regenerated from GROK_SCENES (GDD vs batch3 act-range discrepancy
flagged in `docs/act3-8-manifest.md`, not resolved).

GAP scenes left unwired (shared unmarked prose sections, one chain on the
first scene, no duplicated lines): 89, 90, 151, 154, 171, 172, 179, 183,
186, 188, 190, 209. Olivia 205/206 turn-away text does not exist and was
not invented; both scenes play verbatim in order until Story Editor
rules. Unassigned prose L7499-L7576, L7621, L7627-L7765 stays unwired.
Detail: `docs/story-review-queue.md` Act VIII section.

Measured at rc22 (GM298 `node scripts/release-check.mjs --run`, all steps
passed): tsc clean; npm test 457 pass / 0 fail / 0 skip script tests +
55/55 TS tests; cloudflare_pages build `.output` 8.11 MB, 0 GLBs;
publish smoke pass; Anya BT 54 pass / 0 fail / 2 todo; Riley BT 37/37;
lock regression 9/9.
