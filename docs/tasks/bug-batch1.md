# Windy City Dreams — Bug Triage ordered 100-task batch for Muse

- **Prepared by:** Bug Triage
- **Date:** 2026-12-26 (America/Chicago)
- **Export path:** `docs/tasks/bug-batch1.md`
- **Source batch:** the Dec 26, 2026 audit of `4c7d71d` plus ordered tasks 1–100, preserved below.
- **Repo paths added beside box paths:** staged packages that lived only under `/workspace` are now in this repo so Muse can execute from `main`. Original `/workspace/...` wording is kept.

## Repo files for this batch

| Task | What Muse needs | Repo path on `main` |
|---|---|---|
| 29 | city-map diff + test | `docs/bug-packs/city-map/safe.diff`, `docs/bug-packs/city-map/wcd-rc7-city-map.test.mjs` |
| 31 | save-settings diff + test | `docs/bug-packs/save-settings/safe.diff`, `docs/bug-packs/save-settings/wcd-rc7-save-settings.test.mjs` |
| 34 | title-results diff + test | `docs/bug-packs/title-results/safe.diff`, `docs/bug-packs/title-results/wcd-rc7-title-results.test.mjs` |
| 37 | affinity-popup-bonds diff + test | `docs/bug-packs/affinity-popup-bonds/safe.diff`, `docs/bug-packs/affinity-popup-bonds/wcd-rc7-affinity-popup-bonds.test.mjs` |
| 44 | later-gates diff + test + v4.3.3 spec | `docs/bug-packs/later-gates/safe.diff`, `docs/bug-packs/later-gates/wcd-rc7-later-gates.test.mjs`, `docs/story-packs/v4.3.3_handoff/` |
| 45 | act1-v42b diff + test | `docs/bug-packs/act1-v42b/safe.diff`, `docs/bug-packs/act1-v42b/wcd-rc7-act1-v42b.test.mjs` |
| 47, 53 | first-dates spec | `docs/story-packs/muse_story_pack_v1_1/01_MISSING_FIRST_DATES_v1.md` |
| 55 | Amber pre-83 spec | `docs/story-packs/muse_story_pack_v1_1/04_AMBER_PRE83_CLEANUP_v1.md` |
| 61 | three skipped beats | `docs/story-packs/muse_story_pack_v1_1/05_THREE_SKIPPED_BEATS_v1.md` |
| 65 | beats alignment | `docs/story-packs/muse_story_pack_v1_1/03_291_BEATS_ALIGNMENT_v1.md` |
| 69–70 | dream floors spec | `docs/story-packs/muse_story_pack_v1_1/02_DREAM_FLOORS_STORY_SPEC_v1.md` |
| 85 | Bundle 2 keeper / shift list | `docs/assets/bundle2/bundle2_keepers.tsv`, `docs/assets/bundle2/bundle2_keepers_notes.md` |
| UI sources cited by the packages | city-map, save-settings, title-results, dialogue-wheel, hud-panels | `docs/ui/city-map.md`, `docs/ui/save-settings.md`, `docs/ui/title-results.md`, `docs/ui/dialogue-wheel.md`, `docs/ui/hud-panels.md` |

Each bug-pack folder also has `MERGE_INSTRUCTIONS.md`, `READBACK.md`, and the release-gate package note. Package scripts named in `SHA256SUMS` are included where they are text. Binary screenshots, logs, `.glb`, and audio are not in the repo.

The staged diffs were built against older stack tags. Port them onto current `main` and rebase over the audio changes; do not apply them blindly if a hunk fails.

---

# WCD — audit of 4c7d71d + ordered 100-task batch for Muse (Dec 26, 2026)

Repo: `Mightiest-G/windy-city-dreams`, HEAD `4c7d71d` "Real audio: 6 BGM title/district + 103 SFX mapped, replace procedural tones" (Fri Dec 25, 2026, 12:34 PM CT). Shallow clone (`--depth=10`) in `/tmp/wcd-audit`; `node_modules` symlinked from `/workspace/wcd-c54b1c8-playtest/node_modules` (`/workspace/wcd-rc7-check/node_modules` is empty). WCD only.

## 1. Audit verdict on 4c7d71d

**Commit scope** (`git show --stat`): 4 files, +343/−38 — `src/game/audio.ts` (+314), `src/game/store.ts` (+19, `playSfx` calls), `src/game/world.tsx` (+7/−, `trackForScene`/`setAmbience`/`tickAudio(dt, {...})`), new `scripts/audio.test.mjs` (4 tests).

**Audio on R2** (`https://pub-a669fd60237044f5adcf7d75c30f8eb2.r2.dev`): every audio URL referenced by `src/game/audio.ts` = 6 BGM (`BGM_TRACKS`, L11-18) + 103 SFX (`SFX_IDS`, L22-126, 103 unique) + `/audio/ambient_fiend.mp3` (dream layer, L259) = **110 URLs: 110 × HTTP 200, 0 × 404**, all `audio/mpeg`, `Access-Control-Allow-Origin: *`, 37,781,713 bytes total. Note: Python `urllib` without a User-Agent gets 403 from R2 on every URL; with a browser UA (or curl) all return 200. The 403s are the checker, not missing files.

**Audio code review (`src/game/audio.ts`)**
- Paths: all go through `assetUrl()` (L204), which maps `/audio/` to R2 (`asset-url.ts` L16). No broken relative paths.
- Autoplay unlock: present — `pointerdown`/`keydown` listeners (L279-283) call `unlockAudio()` (L216-221); `playSfx` also unlocks (L247).
- Error fallback: **missing**. Every `play()` rejection is swallowed (`void ….play().catch(() => {})`, L217, 231, 241, 250, 259, 263) and there is no `error` listener, no retry, and no fallback. A failed BGM load is silent with no record.
- Mute/volume: **missing**. No mute, no volume state, no persistence anywhere in `src/game` (the only `localStorage` users are the minimap pref, the refuse ledger and the save). Volumes are constants `MUSIC_VOL = 0.32`, `AMB_VOL = 0.14` (L200).
- Bug: `setMusic("off")` (L229) fades `old` to 0 with a callback that pauses it, but the single shared `fadeTimer` (L196, L207) is cleared by the next `fadeTo` call, so the old element can be left playing at low volume.
- Bug: crossfade (L233) pauses the old track with a fixed 900 ms `setTimeout` while the new track fades in; rapid district changes can stack elements.
- One-shots: `playSfx` (L245-252) creates a new `Audio` per call and never reuses or caps them; city events fire every 16-42 s (L267-274).
- No pause on tab hide (`visibilitychange` is handled in `input.ts` L152 and `overlay.tsx` L1684, not in audio).

**Typecheck / tests / build**
- `npx tsc --noEmit`: exit 0, no output.
- `npm test`: exit 0. `scripts/**/*.test.mjs`: 174 tests, **170 pass, 0 fail, 4 skipped** (the 4 GLB-measurement tests in the diner-mall suite skip because local GLB copies are absent, R2 only). App-data/auth suite: 55 tests, 55 pass, 0 fail. The old local baseline of 8 `og:image`/`grok-pwa-plugin` failures does not appear in this repo.
- `npm run build`: exit 0; `.output` is 6.5 MB, 0 GLBs, 0 MP3s.
- `node server/index.mjs` (port 8099): serves `/` with 200, but logs `[unhandledRejection] ReferenceError: ProgressEvent is not defined` from `.output/server/_libs/@react-three/drei+….mjs:31605` — Playtest bug 5 reproduced on 4c7d71d.

**R2 models**: the 83 nested diner-mall GLBs (`models/diner/` 19, `models/storefronts/` 39, `models/parks/` 25) are **83/83 HTTP 200**. `models/storefronts/WCD-2780.glb` is **404** (and flat `models/WCD-2780.glb` 404). It is held (`HOTDOG_2780_SLOT.sha256 = null`, `storefront-assets.ts` L291-296) and not placed, so not a live regression, but the slot URL points at a missing object. `art/sky_equi_fiend.jpg` is now **200**. The 4 `models/bronzeville/*_library.glb` / `sample_street.glb` are 404 but only the localhost-only `/bronzeville` viewer uses them (`bronzeville-stage.ts` L2).

**Playtest bugs (c54b1c8, Dec 25) — all 6 still present on 4c7d71d**
1-2. Camera: `keepCameraOut` returns unchanged unless `scene === "bronzeville"` (`camera.ts` L57), and the post-lerp call in `world.tsx` L726-728 only runs in play mode. The city uses `pullCityCamera` (`camera.ts` L95), which only considers colliders with footprint ≥ 4 m² and marches in from the far end.
3. Scene 52: `LOC_S052_ALEX_RXNEMPATHETIC_01` (`story-loc.gen.ts` L391) is identical to `LOC_S052_ALEX_LINE_13` (L370); `sceneLocParts` puts LINE ≥ 13 into `post` for scene 52 (L428-432), so Empathetic plays the paragraph twice. Post-wheel text sits in `max-h-[45dvh] overflow-y-auto` (`overlay.tsx` L699).
4. `src/game/build.ts` L2: `BUILD_TAG = "rc7-diner-mall"`, shown at `overlay.tsx` L322 and L384.
5. Server rejection reproduced (above).
6. `hood-design.ts` L26 `far-north-0` blurb is static: "…The door stays shut until she asks." No flag check.

## 2. Package / lock status on 4c7d71d

| Item | Status | Evidence |
|---|---|---|
| conversation-log L1-L8 | IN | `conversation-log.ts` L10-11 `LOG_CAP = 200`, L4/L7 comments; `store.ts` L202-203 session-only, L965 `partialize` keeps only `save`; `overlay.tsx` L500 L1 pause, L529-537 Log button `min-h-11 min-w-11` |
| anya_pre52 v3.3 | IN | `story-packs.ts` L1, L3 `ANYA_PRE52` |
| riley_pre65 v3 | IN (scene 65 pass is a stub) | `content.ts` L598-601: "Confirmed stub: approved invite line only" |
| diner-mall v3 (2780 held, parks OFF) | IN | `story-packs.ts` L37-44 `PARKS_SAMPLE_ON = false`; `storefront-assets.ts` |
| city-map / minimap package | MISSING | no `city-map.ts` / `city-minimap-view.tsx` (only `minimap.ts`, `minimap-view.tsx`) |
| save-settings | MISSING | no `save-slots.ts`, `save-menu.ts`, `settings.ts`, `save-settings-view.tsx` |
| title-results | MISSING | no `title-menu.ts`, `title-view.tsx`, `results.ts`, `results-view.tsx`, `menu-pad.ts` |
| affinity-popup-bonds | MISSING | no `affinity-popup-bonds.ts` / `-view.tsx` |
| rc7-later-gates / act1-v42b modules | MISSING | `city-kits.ts` L511: "rc7-later-gates tree, which is not ported here"; `riley_cold` still live (`content.ts` L921, L950) |
| 200 HP | IN | `dream.ts` L196 `ALEX_HP_FLAT = 148` |
| floor enemies | IN | `dream.ts` L533 `floorHasMobs` |
| softer Mirror reflect | IN | `status.ts` L186-189; `dungeon.ts` L1085-1093 |
| spear/gloves Body | IN | `dream.ts` L134, L138 |
| 2-phase fear shield | IN | `dungeon.ts` L867, L879, L1759 `fearImmune = Math.max(fearShield(run), 2)` |
| half-up rounding, defeat/Guard down | IN (spot check) | `dream.ts` L203-205; `dungeon.ts` L557 `defeatKeep`, L628 Guard `Math.floor` |
| small T2 armor | MISSING (gated on sim) | `GEAR` `dream.ts` L131-143 has no tiers |
| Confusion on 1 of 3 Mirror Selves | MISSING (gated on sim) | `status.ts` L74 `confusion: ["memory-phantasm", "fragmented-mind"]` |
| global old-save turn-away | IN | `story-packs.ts` L34; `affinity.ts` L210-214 |
| first dates | PARTIAL | `anya_gig` (scene 4) exists as Stay/Leave (`content.ts` L584); `jess_room` (L771) and `sarah_room` (L818) are Grok text with plain choices, no wheel; `olivia_call` (scene 30) absent |
| dream floors | PARTIAL | `dream.ts` L576-588 `STORY_ROSTER`: palace 5 floors repeating puppetmaster/conscious-core; labyrinth order; nightmare pairs women |
| 293 scene beats | PARTIAL | `scenes.gen.ts` lists 293 rows; `story-loc.gen.ts` has LOC text for 16 scenes (4, 6, 9, 11, 14, 16, 20, 23, 29, 31, 32, 33, 34, 52, 54, 65) |
| Amber pre-83 | MISSING | legacy `amber_2_stood`, `amber_2_flirt` still in `content.ts` L1116, L1143; `amber_return` L677 |
| shops | STUB | `src/game/shops.ts` = 11 bytes (`export {};`) |
| endings | PARTIAL | `endings.ts` `selectEnding` shown in Journal endings tab (`overlay.tsx` L1025, L1356); no results screen |
| CI | MISSING | no `.github/` directory |
| markers | — | `world.tsx` L353 TODO canon date outfits; `dungeon.ts` L1089 TODO lethal reflect timing; `dungeon.ts` L1626 TODO dark element; `status.ts` L8-9 TODO defeat rule / dark element; `story-packs.ts` L46 sky/WAV gap note |

Staged package sources on the box: `/workspace/city_map_grok/safe.diff` (repo: `docs/bug-packs/city-map/safe.diff`), `/workspace/save_settings_grok/safe.diff` (repo: `docs/bug-packs/save-settings/safe.diff`), `/workspace/title_results_grok/` (repo: `docs/bug-packs/title-results/safe.diff`) (see `release-gate/title_results_package.md` (repo: `docs/bug-packs/title-results/title_results_package.md`)), `/workspace/affinity_popup_bonds_work/work/src/game/affinity-popup-bonds*.tsx` (repo package: `docs/bug-packs/affinity-popup-bonds/safe.diff`). Story specs: `/workspace/research/wcd-scenes/muse_story_pack_v1_1/` (repo: `docs/story-packs/muse_story_pack_v1_1/`).

## 3. Ordered 100-task batch for Muse

Rules for every task: WCD repo only; keep Dec 19 locks; never invent dialogue (new lines are ADAPTED and pending Gabriel); each task ends with `tsc --noEmit` exit 0 and `npm test` 0 fail, and reports skipped counts.

### Phase 1 — 4c7d71d audio/build audit + Playtest bugs (#1-#16)
1. `src/game/build.ts` L2: change `BUILD_TAG` from `"rc7-diner-mall"` to the current batch id. Accept: title screen (`overlay.tsx` L322/L384) no longer shows `rc7-diner-mall`; add a test asserting `BUILD_TAG` is not `rc7-diner-mall`.
2. `server/index.mjs`: before importing `.output/server/index.mjs`, define `globalThis.ProgressEvent` if missing. Accept: `node server/index.mjs` start + `GET /` logs no `ProgressEvent is not defined`.
3. `src/game/story-loc.gen.ts` `sceneLocParts` (L428-432): for scene 52, drop from `post` any LINE whose text equals the chosen reaction. Accept: Empathetic + Stay shows "She started playing, the melody soft and haunting..." once; unit test on `sceneLoc(52, "empathetic")`.
4. `src/game/overlay.tsx` L692-701 post-wheel panel: make the long scene 52 post block fully readable (visible scroll cue / taller max height on short viewports). Accept: at 1280×720 and 390×844 the text through the end of the block is reachable and Continue stays visible.
5. `src/game/camera.ts` `pullCityCamera` (L95) + `world.tsx` L726: stop the city camera entering geometry while orbiting at Six Corners (`DINER_MALL.sixCorners`, WCD-2777, `story-packs.ts` L43). Accept: daytime save at (-118.5, -214), orbit Q steps q5-q8 keep the camera outside walls/awnings and outside Alex's head; add a camera unit test with those poses.
6. `src/game/camera.ts` `pullCityCamera` / `clampCamera` city branch (L138): fix the default and q1 camera at the `south-16` pin (146.52, 129.37). Accept: default camera is behind Alex, not inside his back; q1 is outside the wall; pin stays at (146.52, 129.37).
7. `src/game/camera.ts`: run the post-lerp camera correction for `scene === "city"` too (today `keepCameraOut` L57 is bronzeville-only), without changing bronzeville behaviour. Accept: existing bronzeville camera tests unchanged; new city test passes.
8. `src/game/hood-design.ts` L26 / `src/game/neighborhoods.ts` L134: make the `far-north-0` Uptown "The block" blurb depend on Riley flags. Accept: with `riley_date` or `riley_date_done` set, the text no longer says "The door stays shut until she asks"; before the invite it is unchanged.
9. `src/game/audio.ts` `setMusic("off")` (L229) + shared `fadeTimer` (L196, L207): give each fading element its own timer so the off-fade's pause callback always runs. Accept: unit test switching music to "off" then to a track leaves the old element paused.
10. `src/game/audio.ts` L233: replace the fixed 900 ms old-track pause with the fade completion, and stop any older element on rapid switches. Accept: 5 quick district changes leave exactly one BGM element playing.
11. `src/game/audio.ts`: add mute state + `setMuted`, persisted in `localStorage`. Accept: muted silences BGM, ambience, dream layer, footsteps and SFX; reload keeps mute; test covers it.
12. `src/game/audio.ts`: add music and SFX volume levels (0-1) persisted in `localStorage`, applied to live elements. Accept: changing volume updates playing BGM/ambience immediately and survives reload.
13. `src/game/audio.ts`: add an `error` handler on BGM/ambience/SFX elements that records the failed URL (e.g. a small `audioErrors` list) instead of only swallowing `play()` rejections. Accept: pointing one track at a bad URL records it and the game keeps running.
14. `src/game/audio.ts`: pause BGM/ambience/loops on `visibilitychange` hidden and resume on visible (only if unlocked and not muted). Accept: manual check + unit test with a fake document.
15. `src/game/audio.ts` `playSfx` (L245-252): cap concurrent one-shots and reuse elements per id. Accept: 50 rapid `playSfx` calls create no more than the cap of elements; test asserts the cap.
16. `scripts/audio.test.mjs`: add tests for #9-#15 and a check that every `BGM_TRACKS`/`sfxPath` value starts with `/audio/` (assetUrl-routable). Accept: new tests pass in `npm test`.

### Phase 2 — Dec 19 combat/mechanics locks & balance sims (#17-#28)
17. `src/game/dream.ts` `alexHpMax` (L196-200): add a regression test that L1 max HP is 200. Accept: test passes.
18. `src/game/dream.ts` `floorHasMobs` (L533-537): test Factory F1-F3 have floor mobs, F4 boss-only, F5 Real Alex alone. Accept: test passes.
19. `src/game/status.ts` `reflectReduce` (L188): test softer reflect (25% minus 0.45×stat, half up, can be 0) for `gallery` Mirror Self. Accept: test passes.
20. `src/game/dream.ts` L134/L138: test spear and gloves `element === "body"`. Accept: test passes.
21. `src/game/dungeon.ts` fear shield (L867, L879, L1759): test fear end and Focus lift grant 2 enemy phases of immunity. Accept: test passes.
22. `src/game/dream.ts` `alexBase` (L203) and gear scaling: test half-up rounding including .5 cases. Accept: test passes.
23. `src/game/dungeon.ts` `defeatKeep` (L557) and Guard (L628): test both still round down. Accept: test passes.
24. Full-run balance sim for small T2 armor (+1 per piece): write a sim script under `scripts/` that runs full dream runs with and without +1 per armor piece and reports win rate/turns. Accept: sim output saved; no gameplay change until Gabriel rules.
25. Full-run sim for Confusion on 1 of 3 Mirror Selves (`dream.ts` L578 factory F4): report outcome differences. Accept: sim output saved; no gameplay change until Gabriel rules.
26. After Gabriel approves #24: add T2 armor pieces to `GEAR` (`dream.ts` L131-143) at +1 per piece. Accept: gear test shows +1 DEF/RES per T2 piece. (Waits on Gabriel.)
27. After Gabriel approves #25: add `mirror-self` for one of the three selves to `STATUS_SOURCES.confusion` (`status.ts` L74). Accept: test shows exactly one of three Mirror Selves can inflict Confusion. (Waits on Gabriel.)
28. `src/game/affinity.ts` `gateTurnAway` (L215) + `story-packs.ts` `applyGateTurnAwayPermanent`: add an old-save test that a pre-gate save below gate is turned away for Anya and Riley with no grandfathering. Accept: test passes.

### Phase 3 — UI / save / settings / title / bonds polish & mobile (#29-#46)
29. Port `city-map` from `/workspace/city_map_grok/safe.diff` (repo: `docs/bug-packs/city-map/safe.diff`; test `docs/bug-packs/city-map/wcd-rc7-city-map.test.mjs`; notes `docs/bug-packs/city-map/MERGE_INSTRUCTIONS.md`, `docs/bug-packs/city-map/city_map_package.md`; UI spec `docs/ui/city-map.md`) (`src/game/city-map.ts`, `city-minimap-view.tsx` + edits) onto 4c7d71d, rebasing over the audio changes in `store.ts`. Accept: `scripts/wcd-rc7-city-map.test.mjs` passes; tsc/build clean.
30. City-map: verify the map pauses the in-world clock and does not break conversation-log L5. Accept: map opens in play, log still only opens in dialogue.
31. Port `save-settings` from `/workspace/save_settings_grok/safe.diff` (repo: `docs/bug-packs/save-settings/safe.diff`; test `docs/bug-packs/save-settings/wcd-rc7-save-settings.test.mjs`; notes `docs/bug-packs/save-settings/MERGE_INSTRUCTIONS.md`, `docs/bug-packs/save-settings/save_settings_package.md`; UI spec `docs/ui/save-settings.md`) (`save-slots.ts`, `save-menu.ts`, `settings.ts`, `save-settings-view.tsx`). Accept: `scripts/wcd-rc7-save-settings.test.mjs` passes.
32. Save-settings Audio tab: bind its mute/volume controls to the audio state from #11-#12 (the package edits `audio.ts`, which 4c7d71d rewrote). Accept: sliders change real BGM/SFX volume; mute preserves slider values.
33. Save-settings: verify legacy `wcd-save-v1` migration into Slot 1 keeps negative affinity (−500..+500). Accept: migration test passes.
34. Port `title-results` (`/workspace/title_results_grok/`, repo: `docs/bug-packs/title-results/safe.diff`; test `docs/bug-packs/title-results/wcd-rc7-title-results.test.mjs`; notes `docs/bug-packs/title-results/title_results_package.md`; UI spec `docs/ui/title-results.md`; depends on save-settings): `title-menu.ts`, `title-view.tsx`, `menu-pad.ts`, `results.ts`, `results-view.tsx`. Accept: `scripts/wcd-rc7-title-results.test.mjs` passes.
35. Title-results: first press on the press-start screen calls `unlockAudio()` so the main theme starts. Accept: manual check, title music plays after first key/tap.
36. Title-results RG7: `store.ts` `levelNote` is the only level-up notice outside Results. Accept: no duplicate level-up note in dungeon HUD.
37. Port `affinity-popup-bonds` (`affinity-popup-bonds.ts`, `affinity-popup-bonds-view.tsx`, `overlay.tsx`) from repo `docs/bug-packs/affinity-popup-bonds/safe.diff` (test `docs/bug-packs/affinity-popup-bonds/wcd-rc7-affinity-popup-bonds.test.mjs`; notes `docs/bug-packs/affinity-popup-bonds/affinity_popup_bonds_package.md`; UI specs `docs/ui/dialogue-wheel.md` §14 and `docs/ui/hud-panels.md` §6.2). Accept: `scripts/wcd-rc7-affinity-popup-bonds.test.mjs` passes.
38. Affinity pop-up on phone landscape: option rows ≥ 56 pt, safe-area insets. Accept: screenshot at 844×390.
39. Bonds on phone landscape: 44 pt rows, bipolar −500..+500 bars. Accept: screenshot at 844×390.
40. Conversation log: verify L8 (phone messages excluded) with a test that a phone beat adds no log entry. Accept: test passes.
41. Conversation log: verify L2 cap keeps the newest 200 across a long scene. Accept: test with 250 entries keeps 200.
42. Touch controls (`src/game/touch.ts`): audit all touch targets ≥ 44 pt including new save/settings/title buttons. Accept: list of targets with sizes.
43. `src/game/overlay.tsx` title: keep `BUILD_TAG` visible after title-results port. Accept: build label present on new title.
44. Port `later-gates` (`later-gates.ts`, `later-gates.data.ts` from the staged stack; repo: `docs/bug-packs/later-gates/safe.diff`; test `docs/bug-packs/later-gates/wcd-rc7-later-gates.test.mjs`; spec `docs/story-packs/v4.3.3_handoff/GATE_TURNAWAY_SPEC_v4_3_3.md`) so home/Act VIII turn-aways match the v4.3.3 spec for all women. Accept: later-gates tests pass; `city-kits.ts` L511 note revisited.
45. Port `act1-v42b.ts` old-save migration (repo: `docs/bug-packs/act1-v42b/safe.diff`; test `docs/bug-packs/act1-v42b/wcd-rc7-act1-v42b.test.mjs`; notes `docs/bug-packs/act1-v42b/act1_v42b_package.md`) (scene-1 lockout replies removed, `riley_cold` dropped). Accept: old save with `riley_cold` reopens the thread; test passes.
46. Mobile portrait smoke: title → new game → dialogue → log → pause on 390×844 with no clipped panels. Accept: screenshots.

### Phase 4 — First dates, Amber pre-83, skipped beats, story/ending parity (#47-#68)
47. `src/game/content.ts` L584 `anya_gig` (scene 4): compare against `muse_story_pack_v1_1/01_MISSING_FIRST_DATES_v1.md` (repo: `docs/story-packs/muse_story_pack_v1_1/01_MISSING_FIRST_DATES_v1.md`); report gaps (wheel flavors vs Stay/Leave). Accept: gap list, no text invented.
48. Scene 4: if Gabriel approves the ADAPTED wheel lines, wire the full wheel for `anya_gig`. Accept: wheel shows approved options; flags unchanged. (Waits on Gabriel.)
49. `src/game/content.ts` L771 `jess_room` (scene 5): report gap vs canon first-date text and wheel. Accept: gap list.
50. Scene 5: after approval, re-text `jess_room` to canon and add the wheel, keeping live flags (`jess_room_done`, `jess_untime`). Accept: tests on flags. (Waits on Gabriel.)
51. `src/game/content.ts` L818 `sarah_room` (scene 10): report gap vs canon. Accept: gap list.
52. Scene 10: after approval, re-text `sarah_room` and add the wheel, keeping `sarah_room_done`, `sarah_names`. Accept: tests. (Waits on Gabriel.)
53. Add `olivia_call` (scene 30, mandatory phone call) per item 01, verbatim lines only (repo: `docs/story-packs/muse_story_pack_v1_1/01_MISSING_FIRST_DATES_v1.md`). Accept: node exists, `grokScene("olivia_call") === 30`, test passes.
54. `src/game/scenes.ts` `GROK_SCENES`/`GROK_PHONE_SCENES`: map new first-date nodes with exact `<node>`/`<node>_<digits>` matching. Accept: mapping test passes.
55. Amber pre-83: list missing scenes 12, 17, 28, 50, 57, 78 and gate 83 against `04_AMBER_PRE83_CLEANUP_v1.md` (repo: `docs/story-packs/muse_story_pack_v1_1/04_AMBER_PRE83_CLEANUP_v1.md`). Accept: gap list.
56. Amber scenes 12 and 17: add nodes with verbatim prose; ADAPTED invites flagged pending. Accept: nodes reachable in order. (ADAPTED lines wait on Gabriel.)
57. Amber scenes 28 and 50: same. Accept: nodes reachable.
58. Amber scenes 57 and 78: same. Accept: nodes reachable.
59. Amber gate 83: enforce home gate ≥ +20 with turn-away text. Accept: below +20 turns away permanently.
60. Amber legacy beats `amber_2_stood`, `amber_2_flirt`, `amber_2_person`, `amber_return` (`content.ts` L1116, L1143, L677): prepare the strip behind a flag; do not strip until Gabriel decides. Accept: proposal + diff ready. (Waits on Gabriel.)
61. Three skipped beats: confirm with Gabriel whether they are scenes 43-45 (`05_THREE_SKIPPED_BEATS_v1.md`; repo: `docs/story-packs/muse_story_pack_v1_1/05_THREE_SKIPPED_BEATS_v1.md`). Accept: question recorded. (Waits on Gabriel.)
62. If confirmed: wire scenes 43-46 on the Factory exit with verbatim lines. Accept: chain plays 43→46.
63. Riley scene 65 `riley_home` (`content.ts` L598-601) is a stub: report that the pass script is not in the approved pack. Accept: report; no invented prose.
64. Scene coverage report: generate a table of all 293 `scenes.gen.ts` rows with live/partial/stub/missing status from `content.ts` + `story-loc.gen.ts`. Accept: CSV/MD with counts.
65. Acts III-X: add verbatim beat text for the next 10 missing mandatory scenes from item 03 (repo: `docs/story-packs/muse_story_pack_v1_1/03_291_BEATS_ALIGNMENT_v1.md`). Accept: coverage count rises by 10.
66. Acts III-X: next 10 mandatory scenes. Accept: +10.
67. `src/game/endings.ts` `selectEnding` / Journal endings tab (`overlay.tsx` L1356): test each ending (TRUE, Good, Bad, Sigma, Loner, Loser, per-woman) is reachable from a constructed save. Accept: test lists each ending reached.
68. Endings: check TRUE ≥ +320, Good ≥ +290, Bad ≤ −150 thresholds in `endings.data.ts`. Accept: boundary tests pass.

### Phase 5 — Dream floors, dungeon combat, shops & progression (#69-#82)
69. `src/game/dream.ts` `STORY_ROSTER` (L576-588): write the Palace/Labyrinth/Nightmare roster diff vs Canon §8 (item 02; repo: `docs/story-packs/muse_story_pack_v1_1/02_DREAM_FLOORS_STORY_SPEC_v1.md`). Accept: diff doc; no change until Gabriel picks option A or B. (Waits on Gabriel.)
70. Dream floor story text for Factory scenes 39-42 from item 02, verbatim (repo: `docs/story-packs/muse_story_pack_v1_1/02_DREAM_FLOORS_STORY_SPEC_v1.md`). Accept: text shows on floor entry.
71. Palace story text (after roster ruling). Accept: text present.
72. Labyrinth story text (after roster ruling). Accept: text present.
73. Nightmare story text (after roster ruling). Accept: text present.
74. `src/game/shops.ts` (11-byte stub): define the shop data shape (Dreamage prices from `GEAR.price`). Accept: module exports shop inventory; tsc clean.
75. Shops: add a buy flow that deducts Dreamage and adds gear to the bag. Accept: unit test buy/insufficient funds.
76. Shops: sell flow if the spec allows; otherwise document. Accept: test or note.
77. `src/game/dungeon.ts` L1089 TODO lethal reflect timing: write up current behaviour for Gabriel. Accept: note only. (Waits on Gabriel.)
78. `src/game/status.ts` L8 TODO defeat rule (Item Steal return-on-kill): write up for Gabriel. Accept: note only. (Waits on Gabriel.)
79. Dreamstone: verify use restores 10% DE or exits, no HP heal, in grid combat. Accept: test passes.
80. Waking stone: verify 20% max HP heal in grid combat. Accept: test passes.
81. Level growth: verify level-up raises max HP from the 200 baseline by the kept growth. Accept: test passes.
82. Dungeon save/load mid-floor keeps HP, floor, gear and statuses. Accept: round-trip test passes.

### Phase 6 — 3D city camera, navigation, asset loading & perf (#83-#92)
83. `storefront-assets.ts` L291 `HOTDOG_2780_SLOT`: `models/storefronts/WCD-2780.glb` is 404 on R2; keep held and make sure nothing requests it. Accept: network log shows no 2780 request. (Placement waits on Gabriel's v2 approval.)
84. Remove or reconcile the duplicate `HOTDOG_2780_SLOT` in `story-packs.ts` L39 (url null) vs `storefront-assets.ts` L291. Accept: one definition.
85. Bundle 2 prep (non-destructive): list `WCD-0318`..`WCD-0366` rename vs loader remap options (repo: `docs/assets/bundle2/bundle2_keepers.tsv`, `docs/assets/bundle2/bundle2_keepers_notes.md`). Accept: report only. (Waits on Gabriel.)
86. Bundle 2 prep: check `WCD-0316` (`bronzeville-stage.ts` L51) loader path on R2. Accept: HEAD status reported. (Placement waits on Gabriel.)
87. `src/game/loading.ts`: verify failed R2 GLB falls back to the plain-block stand-in (`storefront-assets.ts` "plain-block stand-in"). Accept: test with a forced 404.
88. Minimap (`minimap.ts`, `minimap-view.tsx`): verify diner-mall pins (2774, 2776, south-16) are correct. Accept: screenshot.
89. Travel pins: verify every hood pin is outside collision boxes. Accept: test over all pins.
90. Perf (`perf.ts`): record draw calls/triangles in the city near the mall. Accept: numbers reported.
91. `src/game/world.tsx` L353 TODO canon date outfits: list which characters lack date outfits. Accept: list only. (Waits on Gabriel/Assets.)
92. Sky: `art/sky_equi_fiend.jpg` is 200 on R2; check whether `SKY_PATH` (`story-packs.ts` L48) is actually used by a loader. Accept: report wired or unused.

### Phase 7 — Automated tests, route coverage QA & GitHub Actions CI (#93-#100)
93. Add `.github/workflows/ci.yml` running `npm ci`, `tsc --noEmit`, `npm test`, `npm run build` on push and PR. Accept: workflow passes on a branch.
94. CI: upload test log and report skipped count (4 GLB tests skip without local GLBs). Accept: log shows skipped.
95. Add `scripts/r2-head-check.mjs` that HEADs every audio URL and nested model URL with a browser User-Agent. Accept: reports 110/110 audio and 83/83 models 200.
96. Add a server smoke test: start `server/index.mjs`, GET `/`, assert no `unhandledRejection`. Accept: passes after #2.
97. Route coverage QA: script that walks Anya and Riley pre-gate routes and asserts gates and turn-aways. Accept: coverage output.
98. Route coverage QA: same for Jess, Sarah, Olivia once first dates land. Accept: coverage output.
99. Add camera regression tests for Six Corners and south-16 poses (#5, #6). Accept: tests pass.
100. Release checklist script: tsc, test, build, bundle size, 0 GLB/MP3 in `.output`, BUILD_TAG, open High/Critical bugs. Accept: checklist output for Game Master.
