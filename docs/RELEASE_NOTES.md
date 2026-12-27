# Windy City Dreams — Release Notes

Current build tag: `rc32-tasks481-500`. Full per-batch history,
measured counts, and caveats live in `docs/batch2-release-notes.md`;
this file is the headline summary.

## rc32-tasks481-500 (tasks 481-500)

GM batch 6 slice 5 hygiene/save-resilience/docs/gold-master gate
(`scripts/batch6-tasks481-500.test.mjs` + audit
`docs/batch6-tasks481-500-audit.md`): unused-export audit (14 of 57
exports in gifts/endings/scene-places have no external reference, none
deleted), duplicate-string audit (3 overlay literals quoted in tracked
docs, listed only), corrupt/missing slot isolation, normalizeSave
empty/partial/extra-key safety, late-game save under the 256 KB budget,
save/load round trip (scene/flags/affinity/gear/bag/tally/giftLastDay),
bundle budget + catalogued-R2-base-only checks, release-check exact
counts / pack-failure / auth-divergence / warning-baseline gates, perf
baseline remeasured as Node timings (not FPS), GM388 GAP index and
act3-8 manifest alignment, panel open/close flag safety, and owner
decisions listed undecided. Gabriel approvals stand: gifts $25-$150,
1 per woman per 5 days, +5 affinity; TRUE >= +320 / Good >= +290 /
Bad <= -150; PARKS_SAMPLE_ON=false; WCD-2780 held; Alex shoulder R2
upload still pending.

Measured at rc32: tsc clean; new slice 20/20; npm test 647 pass /
0 skip / 0 fail + 55/55 TS (local GLBs; clean-box 643 pass / 4 skip
expected); Cloudflare dist 8,232,431 bytes, .output 8,283,090
bytes, 0 GLB/audio in either, rc32 tag baked in; Anya BT 54 pass /
0 fail / 2 todo; Riley BT 37/37; dec19 locks 9/9; release-check --run
all steps passed (check:auth indeterminate exit 2, no dev server);
online publish smoke all checks pass (109 BGM/SFX R2 HEAD 200).
Full detail: rc32 section of `docs/batch2-release-notes.md`.

## rc31-tasks461-480 (tasks 461-480)

Bug Triage 461-480 + GM batch 7 verification slice
(`scripts/batch7-tasks461-480.test.mjs`): portrait HUD duplicate
Pause/Next-phase removed (right rail only; Dream Energy bar now
shows at every width), dungeon/crossroads map panels gamepad-scoped
(`data-pad-scope="map"`), `/bronzeville` answers a real server 404
on non-loopback hosts (request middleware in `src/start.ts`;
loopback dev unchanged), Act I v4.2b migration conflict recorded
for Gabriel/Story and NOT applied (lockout replies and `riley_cold`
still live; marker kept), Dreamage gear shop `buyGear` pure and
unwired, CI workflow (`.github/workflows/ci.yml`), corrupt-save
recovery in `normalizeSave` (flags/affinity/journal/spent/gear/
dreamRun), and verification sweeps for gifts (±500 clamp, exact
money, per-woman 5-day limit), furthestScene/actTitle and save
labels Acts VIII-X, save-slot quota/malformed JSON, conversation
log cap/phone exclusion, sceneHeader 78-293, bonds/journal order
and gates, affinity rounding/clamp/HUD, all 25 endings/epilogues
and gallery reset, bed-only sleep, and dialogue
validateScene/capDelta. Story Editor: Alex's "cute mess" flirt line
reworded (Alex never calls a woman cute); the other flagged blocker
phrases are absent from the tracked code. Gabriel approvals stand:
gifts $25-$150, 1 per woman per 5 days, +5 affinity; TRUE >= +320 /
Good >= +290 / Bad <= -150; PARKS_SAMPLE_ON=false; WCD-2780 held.

Measured at rc31: tsc clean; new slice 26/26; npm test 627 pass /
0 skip / 0 fail + 55/55 TS (local GLBs; clean-box 623 pass / 4 skip
expected); Cloudflare dist 8,232,431 bytes, .output 8,283,090
bytes, 0 GLB/audio in either; release-check --run all steps passed.
Full detail: rc31 section of `docs/batch2-release-notes.md`.
