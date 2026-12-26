# WCD rc7-affinity-popup-bonds: release package (staged locally, NOT sent, NOT published)

Windy City Dreams only. Staged Dec 12, 2026; re-verified Saturday, Dec 19, 2026 (America/Chicago). Nothing was opened, applied, uploaded or published on grok.com, and nothing was sent. Package: `/workspace/affinity_popup_bonds_grok/`.

Source: UI/UX Designer's handoff `docs/ui/dialogue-wheel.md` §14 (phone-landscape and controller affinity pop-ups, 44 pt phone-landscape Bonds), `hud-panels.md` §6.2, mocks `affinity-popup-mobile-landscape`, `affinity-popup-controller`, `relationships-mobile-landscape`; Game Master review `wcd_wheel_bonds_1129_review.md` §9. The K / View conversation Log bind and a Log screen are **not** included.

## Base and stack

`EXPECTED_STACK` (top of `readback_lib.py`): Act I `rc7-act1-v42b`, affinity `rc7-affinity-raw`, Act II `rc7-act2-v11a`, hall-cam `rc7-hall-cam`, later-gates `rc7-later-gates`, diner-mall v3 `rc7-diner-mall`, city-map `rc7-city-map`, save-settings `rc7-save-settings`. Part A accepts only `rc7-save-settings` (the end of the confirmed stack) with all eight markers present together (AND). Final tag after H1: `rc7-affinity-popup-bonds`.

Local base (`/workspace/affinity_popup_bonds_work/base_new`): diner-mall v3 stack + city-map + the **current** save-settings package. On Dec 19 the save-settings package had changed since Dec 12 (its `walkedCollectors` round-trip test and one line of `save-settings-view.tsx`); the Dec 12 base still had the old copy, which failed that test. Rebuilt with the current package, the base passes except the 8 known local env failures.

## What changed

`safe.diff` touches 4 files: new `src/game/affinity-popup-bonds.ts` (pure rules), new `src/game/affinity-popup-bonds-view.tsx` (views), new `scripts/wcd-rc7-affinity-popup-bonds.test.mjs` (9 tests), and `src/game/overlay.tsx` (one import, `usePhoneLandscape` in `JournalPanel`, an early return to `BondsLandscape` for the Bonds tab on phone landscape, and the `mode === "popup"` mount switched to `AffinityPopupFollowups`).

- Phone-landscape pop-up: two-column card, option rows >= 56 pt, safe-area insets, no key numbers, tap outside dismisses (no change).
- Controller pop-up: when a pad is connected, pad-focus card with the amber focus ring; A chooses, B dismisses, D-pad / left stick move focus; default focus is the first option, never Leave. Keyboard 1–3, arrows, Enter, Esc also work.
- Bonds on phone landscape: two panes, 44 pt rows and 44 pt Close, scrolling list with fade and "More" cue, selected row kept in view, bipolar −500..+500 bars, unlocks 0 / 20 / 40 / 290.
- Unchanged: desktop and portrait layouts, store, affinity math, saves. Leave still asks twice; dismiss changes nothing. Grok's `AffinityPopup` function and stacked Bonds cards stay in `overlay.tsx`.
- Not touched: `src/lib`, `server`, auth, `.vercel`, `store.ts`, `affinity.ts`. No KeyK, no View/Back bind, no Log screen.

## Verification (Dec 19, 2026, local)

| step | result |
|---|---|
| `sha256sum -c SHA256SUMS` | all OK |
| Part A on the base | READY (PRE_TAG rc7-save-settings, 8/8 markers, H1_EXPECT=23) |
| `patch -p1 --fuzz=0` | clean, no .rej/.orig |
| `h1.sh` | H1_DONE, asserts_changed=23 |
| Part B | READY (package test 9/9) |
| `npx tsc --noEmit` | exit 0 |
| vite build | exit 0 |
| full suite, base | 934 tests, 926 pass, 8 fail (the 8 known og:image / grok-pwa-plugin env failures) |
| full suite, after | 943 tests, 935 pass, 8 fail (same 8). 934 + 9 = 943 |
| `prove_readback.sh` | 36 / 36 as required: 2 READY on correct trees, 34 plants STOP (incl. rows under 56 / targets under 44, controller pop-up missing, KeyK handler, View button, Log screen, clamp to 0, negative display clamped, wrong stack, context fuzz, forbidden file, crashes) |

Grok gate expectation: failures stay at 48, total = PRE_TOTAL + 9.

## Coexistence (dry-run, fuzz 0)

- **title-results** (`safe.diff` e59111f5…773e, updated Dec 19 2:35 PM CT): title-results first, then this package: applies clean, tsc 0. This package first, then title-results: **1 of its 7 overlay hunks fails** (it anchors on `<AffinityPopup />`, which this package renames at the mount). Order must be title-results → this package, or title-results' hunk must be re-anchored. The Dec 12 note saying both orders apply is out of date. Whichever ships second also needs its `EXPECTED_STACK` predecessor tag updated, since both accept only `rc7-save-settings`.
- **city-map, save-settings**: in the base; this package applies clean on top.

## Known issues

- The touch look stick overlaps the top-right corner of the phone-landscape pop-up card in the saved screenshot. The landscape card now has `z-40`, but the screenshot still shows the stick on top, so the fix is unconfirmed; needs a fresh render and a PF check.
- Screenshots were taken on the Lily scene 3 pop-up (Stay / Leave); scene 65 is not live. See `screens/COMPARE.md`.
- Landscape Bonds has no "What happened" history (no per-event history in the save) and keeps the Journal's header instead of the mock's tab rail.
- Pop-up context copy is generic (scene title + name), not the mock's scene-specific line.

## Risks

- Order conflict with title-results (above).
- Gamepad polling is new code in the overlay path; a pad left connected switches the pop-up to the controller layout on desktop.
- Phone-landscape detection by media query may catch small desktop windows.
- Stack assumption: this package expects save-settings to be live first. If title-results ships in between, Part A will STOP on the tag until `EXPECTED_STACK` is updated.

## PF post-publish checklist

1. Live link loads; build tag reads `rc7-affinity-popup-bonds`.
2. Phone landscape 844×390: trigger a pop-up; two-column card, rows easy to tap (>= 56 pt), "Not now" dismisses with no affinity change; look stick does not cover the card.
3. Phone landscape: Journal → Bonds shows two panes, 44 pt rows and Close, list scrolls with More cue, negative affinity shows a minus sign.
4. Controller: connect a pad, open a pop-up; focus ring on the first option (never Leave), D-pad moves, A chooses, B dismisses. No Log / View button appears; K does nothing new.
5. Leave asks twice before applying −15.
6. Desktop and phone portrait pop-ups unchanged.
7. Old saves load; negative affinity stays negative.
8. Title / Continue / Load / Settings (save-settings) and the city map still work.

## Spec ambiguities (listed, not resolved)

1. GM review §9 ends "Needs changes" and names no "option (a)"; taken as: build the three §14 follow-ups without the Log bind / screen.
2. Landscape breakpoint (max-height 500 px) is a build choice.
3. Whether the controller layout should appear on connection alone.
4. Bonds "What happened" data source.
5. Bonds landscape header / tab rail.
6. Pop-up context copy per scene.

## Files and shas

See `SHA256SUMS` in the package (upload set: safe.diff, MERGE_INSTRUCTIONS.md, READBACK.md, partA.sh, partB.sh, h1.sh, readback_lib.py, probe.mjs, the test file). Per the existing package convention and `gen_sums.sh`, `GROK_PROMPT.txt` and the local-only `prove_readback.sh` are not listed; their shas are recorded in the hand-back.
