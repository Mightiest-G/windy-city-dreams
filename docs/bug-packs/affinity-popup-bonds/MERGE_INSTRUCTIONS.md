# WCD rc7-affinity-popup-bonds: merge into Grok's live tree (do NOT publish)

Windy City Dreams only. Local package, staged Dec 12, 2026 (America/Chicago). Nothing was applied, uploaded, published or sent on grok.com. Source: UI/UX Designer's build handoff `docs/ui/dialogue-wheel.md` §14, mocks `affinity-popup-mobile-landscape`, `affinity-popup-controller`, `relationships-mobile-landscape`, and Game Master's review `wcd_wheel_bonds_1129_review.md` §9 (option (a)). Game Master approved the handoff; the conversation Log bind is NOT part of it.

## What it does

- **Affinity pop-up, phone landscape (844×390):** a two-column card (title, context and "Not now" on the left; Stay / Help / Leave on the right), option rows >= 56 pt, safe-area insets, no key numbers. Shown on a short landscape screen (`(orientation: landscape) and (max-height: 500px)`).
- **Affinity pop-up, controller:** when a gamepad is connected (`navigator.getGamepads`), the desktop / portrait card becomes the pad-focus state (numbered rows, icons, the style-tokens §5 amber ring + ink halo on the focused option, A / B glyphs). **A chooses, B dismisses, D-pad / left stick up-down move focus.** Default focus is the first option, never Leave. Keyboard 1-3, Up/Down, Enter/Space, Esc also work. No other pad button is read.
- **Bonds, phone landscape:** the Journal's Bonds tab renders a two-pane layout (list left, detail right) with **44 pt rows and a 44 pt Close**; the list scrolls instead of shrinking, a fade and a "More" chevron cue the overflow, the selected row stays in view. Bipolar bar on -500..+500 with a zero tick; negatives show their sign.
- Desktop and phone portrait keep the live cards (Grok's `AffinityPopup` function and the stacked Bonds cards stay in `overlay.tsx`; only the mount points change).
- **Not built (decided but blocked):** the conversation Log bind (K on keyboard, View on controller) and the Log screen. No `KeyK`, no View/Back button, no Log screen. Part B STOPs if any appears.
- Affinity stays −500..+500, start 0, never clamped to 0 (no change to `affinity.ts`, `store.ts`, saves). Old saves load unchanged (nothing new in the save).

## Order and starting tag

Ships last in the confirmed publish order, after save-settings: **Act I, affinity, Act II, hall-cam, later-gates, diner-mall v3, city-map, save-settings, then this package.** The list is `EXPECTED_STACK` at the top of `readback_lib.py`. PRE_TAG must be `rc7-save-settings` with all eight packages' markers present together (AND). Final tag (after H1): `rc7-affinity-popup-bonds`. If a package drops out, delete its tuple in that one list.

It is independent of title-results: both orders apply with fuzz 0 (see §5).

## Upload set

`safe.diff`, `MERGE_INSTRUCTIONS.md`, `READBACK.md`, `partA.sh`, `partB.sh`, `h1.sh`, `readback_lib.py`, `probe.mjs`, `wcd-rc7-affinity-popup-bonds.test.mjs` (a copy of the test the diff adds), all in `SHA256SUMS`, in one folder. `GROK_PROMPT.txt` is not listed. `prove_readback.sh`, `gen_sums.sh` and `screens/` are local only.

`safe.diff` (4 files): 3 new (`src/game/affinity-popup-bonds.ts` pure rules, `src/game/affinity-popup-bonds-view.tsx` the views, `scripts/wcd-rc7-affinity-popup-bonds.test.mjs`) and 1 edit, `src/game/overlay.tsx` (4 small hunks):

| hunk | edit |
|---|---|
| imports | one import line after the city-map import (`WakingMinimapSlot`) |
| `JournalPanel` | `const bondsLandscape = usePhoneLandscape();` after the `sheetId` state |
| `JournalPanel` | one early return: `if (tab === "bonds" && bondsLandscape) return <BondsLandscape .../>` |
| `Overlay` render | `<AffinityPopup />` becomes `<AffinityPopupFollowups />` (Grok's `AffinityPopup` function stays, unused on this path) |

Does **not** touch `store.ts`, `affinity.ts`, `dialogue.ts`, `logic.ts`, `types.ts`, `content.ts`, `input.ts`, `build.ts` (H1 does), city / save-settings files, `public/`, `src/lib`, `server`, auth or `.vercel`. Part A records the shas of 27 files / trees; Part B proves they did not change.

**HARD RULES**
- Merge with `patch` only. Never replace a whole file. Keep every Grok extra and every earlier package comment.
- Fuzz is refused. If a hunk fails or an anchor does not count exactly 1, STOP, paste, and wait. Do not hand-merge.
- No `exec`, `tee` or `exit` in your shell. The scripts never exit your shell; judge them by their `READY` / `STOP_TOTAL` line.
- Do not publish.

## 0. Part A (before any edit)

`sha256sum -c SHA256SUMS`, then `bash partA.sh` from the project root. Paste the output verbatim (PRE_TAG, markers, H1_EXPECT, A3 anchors, A5 shas, A6 dry-run lines, PRE_FAIL and PRE_TOTAL from `node --test 'scripts/**/*.test.mjs'`). PRE_FAIL must be 48 on Grok. **Then STOP and wait** for Game Master.

## 1. Apply (only when told to)

```
sha256sum -c SHA256SUMS
patch -p1 --dry-run --fuzz=0 < safe.diff
patch -p1 --fuzz=0 --no-backup-if-mismatch < safe.diff
```

No `.orig` / `.rej` files may remain. Offsets are fine; fuzz or a reject is a STOP.

## 2. H1: BUILD_TAG (hand step; not in the diff)

`bash h1.sh` from the project root. Accepts only `rc7-save-settings` with all eight markers, sets `export const BUILD_TAG = "rc7-affinity-popup-bonds";`, retags every `assert.equal(BUILD_TAG, "rc7-save-settings")` in `scripts/*.mjs` (not the new test), prints `H1 asserts_changed=N` (must equal Part A's H1_EXPECT; 23 on the local stack) and `H1_DONE`. On a refused tag it prints `H1_STOP` and changes nothing.

## 3. Verify

1. `bash partB.sh` → `READY`.
2. `npx tsc --noEmit` (exit 0).
3. `PATH=node_modules/.bin:$PATH npx vite build` (exit 0).
4. Full suite `node --test 'scripts/**/*.test.mjs'`: failures stay PRE_FAIL (48 on Grok), total = PRE_TOTAL + 9.

## 4. Rollback

`patch -p1 -R --fuzz=0 < safe.diff`, then restore `BUILD_TAG` and the H1 assertions to `rc7-save-settings`. Do not revert earlier packages. No save data is written by this package.

## 5. Coexistence

- **title-results** (`/workspace/title_results_grok/safe.diff` e59111f5…773e, as of Dec 19, 2026 2:35 PM CT; not edited). Re-checked Dec 19 on the refreshed full stack:
  - title-results first, then this package: all 4 of this diff's files apply with fuzz 0 (overlay offsets +2 / -43 / -43 / -42); tsc 0.
  - this package first, then title-results: **1 of title-results' 7 overlay hunks FAILS** (its hunk that inserts `<ResultsLayer />` right before `{mode === "popup" && <AffinityPopup />}`, which this package changes to `<AffinityPopupFollowups />`). So the order must be **title-results, then this package**. If this package ships first, title-results needs that hunk re-anchored (its owner's call; not changed here).
  - Either way, whichever ships second needs its predecessor tag changed in its `EXPECTED_STACK`: this package accepts only `rc7-save-settings`; title-results' Part A accepts only `rc7-save-settings`.
- **city-map, save-settings:** built on them (they are in the base); applies clean on the full stack. The save-settings `walkedCollectors` round-trip test that failed on the Dec 12 stack is fixed in the current save-settings package: on the refreshed base (Dec 19) the full suite has only the 8 known local env failures, before and after this package.
