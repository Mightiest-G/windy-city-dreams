# WCD rc7-save-settings — release note (staged locally, NOT applied, NOT published)

Game: **Windy City Dreams only.** Package: `/workspace/save_settings_grok/`. Source: UI/UX Designer `docs/ui/save-settings.md` v0.2 (§9 handoff; owner decisions S1–S7, Dec 5, 2026). Gate: GM's `wcd_save_settings_v01a_review.md` and `wcd_title_results_package_review.md` (N1, N2, ruling 2).
Ships after: Act I → affinity → Act II → hall-cam → later-gates → diner-mall v3 → city-map. Part A accepts only `rc7-city-map` with every marker of all seven packages (AND). Final tag `rc7-save-settings`.

## What changed (including GM N1 / N2 fixes)
- **Pause root** (`SaveSettingsLayer`): Resume / Save / Load / Settings / Journal / Quit to title.
- **3 manual slots + 1 autosave row** (`save-slots.ts`, `save-menu.ts`, `save-settings-view.tsx`): atomic writes, overwrite / delete / quit confirms (Cancel default focus), and one-time verified migration of legacy `wcd-save-v1` into Slot 1 without clamping negative affinity (−500..+500).
- **Device-local Settings** (`settings.ts`): four tabs (Audio, Display, Controls, Accessibility), no Video tab, Mute preserves sliders.
- **N1 (test fixture fix):** updated stale `walkedCollectors` fixture in `scripts/wcd-rc7-save-settings.test.mjs` (lines 51, 88) from an object to city-map's hood-id list `["south-0", "south-3", "south-5"]`, plus tests for unseeded legacy saves and list round-trip (23 tests total). Completed the package folder (`MERGE_INSTRUCTIONS.md`, `READBACK.md`, `GROK_PROMPT.txt`, `prove_readback.sh`, `wcd-rc7-save-settings.test.mjs`, `SHA256SUMS`).
- **N2 / GM ruling 2 (quit-confirm copy):** changed quit-confirm body in `save-settings-view.tsx` to exact spec: `"Unsaved progress since {time} will be lost."` (removing the non-spec promise that Continue resumes unsaved progress). Updated test and Part B B3 pin.
- **N8 (package hygiene):** `GROK_PROMPT.txt` and `prove_readback.sh` included in `SHA256SUMS` (11/11 OK); `_proof` cleaned; folder frozen.

## Files touched (8: 5 new incl. test, 3 edited)
- **New:** `src/game/save-slots.ts`, `src/game/settings.ts`, `src/game/save-menu.ts`, `src/game/save-settings-view.tsx`, `scripts/wcd-rc7-save-settings.test.mjs` (23 tests).
- **Edited:** `src/game/audio.ts`, `src/game/store.ts`, `src/game/overlay.tsx`.
- **Untouched (Part B checks shas):** `types.ts`, `city-map.ts`, `logic.ts`, `content.ts`, `dungeon.ts`, `dream.ts`, `affinity.ts`, `src/lib/**`, `server/**`, `.vercel/**`, `src/routes/**`.

## SHA-256 checksums (`SHA256SUMS`, 11/11 OK)
- `safe.diff`: `081a879ffceef596fee5e74b9097498758dd702505ecdd07fa1ec6bc698067a1`
- `MERGE_INSTRUCTIONS.md`: `520b80144ae6909cb98b71fb1f651908c643f1c84eeb74dd58de8012bb874c4d`
- `READBACK.md`: `ca8e69769100154dd35af7452eea262c671756363defac6ab9b5e0d44d8933e0`
- `GROK_PROMPT.txt`: `6f1734631dc5776965d7397e08454a8457c3ffc19fec52669e1194e8eecdd8f6`
- `partA.sh`: `caeeab9f7dc796fff0cc247b2278334b992c712810933dee4352d1b0e91761e9`
- `partB.sh`: `31132a20dddac770144a3a67909f8110103c9690de604bd05e0bfb1e1684d6f3`
- `h1.sh`: `522e86c936fc9141d322a4e7ab78bd5153c3dd223577f6f73a631cb434df41f0`
- `readback_lib.py`: `c390e308d3f3219f90c5851a49dcec3ec54fef8e1d0d0719ff0454c888f816ca`
- `probe.mjs`: `542d1f2497f0cfe1de82277810ce30d0056b11fa6ebc946d569716307a786254`
- `prove_readback.sh`: `2699943bf8054056b09607c6e1a6d4b45ff394a4d7dc4ccff195599f3a56e318`
- `wcd-rc7-save-settings.test.mjs`: `12be7d00d472076bd3ffe8e12dfdc9c73a34e1863097f86343e2df032f494320`

## Local verification (real diner-v3 → city-map chain)
- **Baseline before (`/workspace/ss_pre`, tag `rc7-city-map`):** **PRE_TOTAL 911, pass 903, PRE_FAIL 8** (only the 8 known og:image / grok-pwa-plugin failures).
- **Part A:** **READY** (`H1_EXPECT=22`, dry-run clean at fuzz 0).
- **Apply + H1 (`/workspace/ss_apply`):** clean at fuzz 0, `asserts_changed=22`, `BUILD_TAG=rc7-save-settings`.
- **Part B:** **READY** (B4 probe 0 STOP, B5 **23/23**).
- **tsc --noEmit:** exit **0**. **vite build:** exit **0**.
- **Full suite after (`/workspace/ss_apply`):** **934 tests (911 + 23), pass 926, fail 8** — identical 8 failing test names.
- **prove_readback.sh:** **69/69** (2 controls READY, 67 plants STOP).

## Known issues & risks
- Save-settings screens use `text-sm` / `text-xs` (pre-existing, flagged by GM for a later save-settings typography follow-up; not a regression).
- Quit-to-title confirm now states `"Unsaved progress since {time} will be lost."` per spec; `rc7-title-results` sits on top of this package.

## Post-publish checklist for Playtest Feedback (PF)
1. Pause menu shows Resume / Save / Load / Settings / Journal / Quit to title.
2. Save to Slots 1–3, overwrite confirm (Cancel focused), delete confirm, and autosave row.
3. Quit to title shows `"Unsaved progress since {time} will be lost."` when unsaved.
4. Settings: 4 tabs, no Video tab; Mute silences audio without zeroing sliders.
5. Old single-blob save migrates into Slot 1 without clamping negative affinity.
