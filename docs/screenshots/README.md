# Rendered screenshots — expected evidence (playtest-20)

Screenshots are gitignored (`*.png`) and ride the CI
`rendered-screenshots` artifact + job-summary frame hashes; they
are NOT committed. This manifest is the committed contract: the
rendered pass (`scripts/rendered-pass.mjs`, `npm run
smoke:rendered`) must produce every shot below into
`docs/screenshots/rendered/` (override `WCD_SHOT_DIR`), and
`scripts/playtest20-fixes.test.mjs` fails if the script's shot
names drift from this list — a missing/renamed screenshot is a
stale-evidence gap, not a silent pass.

| Shot | Proves |
|---|---|
| 01-title.png | Title screen + build tag (asserted == src/game/build.ts) |
| 02-menu.png | Menu after Press start |
| 03-spawn.png | Basement spawn HUD |
| 04-walk.png | Walk movement |
| 05-camera-orbit.png | Camera orbit |
| 06-dialogue.png | Context-prompt dialogue card open |
| 07-phone.png / 07-map.png / 07-bonds.png / 07-journal.png | Panel walk, each scope visible |
| 08-context-lost.png | Forced WebGL context loss handled |
| 09-context-restored.png | Context restore recovers |
| 10-bronzeville-staging.png | Bronzeville staging (localhost-only, pooled GLBs guarded, note-level) |
| 11-shell-fallback.png | Shell watchdog fallback with Reload |
| 12-outfit-theater.png | Seeded outfit-theater date |
| 99-failure.png | Failure state (only on a failed run) |

Plus `result.json` (every check line) and
`walkthrough-summary.md` (frame hashes) in the same directory.

Live tag without a browser: `node scripts/live-tag-check.mjs`
walks live HTML -> chunks and asserts the baked rc tag equals
`src/game/build.ts`. Rendered verdict still needs CI/Chromium;
the tag check does not replace it.
