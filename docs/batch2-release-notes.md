# Batch #2 release notes — tasks 101–200 (rc17-tasks181-200)

Build tag `rc17-tasks181-200`. Tests: 402 + 55 pass, 0 fail/skip locally
(clean-room npm ci: 398 pass / 4 skipped + 55). tsc clean. Build 7.5 MB,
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
