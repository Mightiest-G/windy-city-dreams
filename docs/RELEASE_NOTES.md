# Windy City Dreams — Release Notes

Current build tag: `rc31-tasks461-480`. Full per-batch history,
measured counts, and caveats live in `docs/batch2-release-notes.md`;
this file is the headline summary.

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
