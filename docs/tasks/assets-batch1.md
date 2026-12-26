# Windy City Dreams — Assets Dev Batch 1 (Ordered Tasks 1–100)

- **Prepared by:** Assets Dev
- **Date:** 2026-12-26 (America/Chicago)
- **Export path:** `docs/tasks/assets-batch1.md`
- **Repo baseline:** `Mightiest-G/windy-city-dreams` `main` @ `77ad93e` (Bug Triage export). Last game build audited: `4c7d71d` ("Real audio: 6 BGM title/district + 103 SFX mapped, replace procedural tones").
- **Source batch:** Assets Dev Batch 1, Tasks 1–100, as assigned to Muse on Dec 26, 2026. Same 100 tasks, same order; `/workspace/...` references are replaced by in-repo paths.
- **R2 bucket:** `https://pub-a669fd60237044f5adcf7d75c30f8eb2.r2.dev` (the live loader maps `/models/...`, `/art/...`, `/audio/...` 1:1 to R2 keys). Note: Python `urllib` without a User-Agent gets 403 from R2; use curl or a browser User-Agent when checking.

## Holds & rules (apply to every task)

- **WCD only.** Keep Rich Integrity strictly separate. Digital Delta stays paused.
- **`WCD-2780` (hot dog stand) is HELD** pending Gabriel's approval. Do not upload it to R2, do not wire or place it, and do not commit the GLB to git. `models/storefronts/WCD-2780.glb` is 404 on R2 by design (held). Task 94 is a local staging check only.
- **Parks stay OFF in the live scene.** `PARKS_SAMPLE_ON = false` in `src/game/storefront-assets.ts` (L277). Tasks 69–93 only compress and re-upload the `models/parks/` files on R2; they do not turn parks on.
- **Bundle 2 is dry-run only.** No live R2 mutations and no renames of Bundle 2 files until Gabriel approves the `+1` facade renames, `WCD-0316`, and `WCD-2736`.
- **Dec 19 locks stand** (200 HP, floor enemies, softer Mirror reflect). This batch does not touch gameplay numbers.
- **No binaries in git.** Keep 0 `.glb` files in the repo and in `.output`. Compressed GLBs go to R2 only.
- **Mirrors:** every character GLB that exists both at `models/<name>.glb` and `models/chars/<name>.glb` must stay byte-identical after upload.
- **Report back** with a size-delta table (before/after bytes + MD5 per file) and a HEAD 200/CORS manifest so Assets Dev can audit the batch.

## Repo files for this batch

| Tasks | What Muse needs | Repo path on `main` |
|---|---|---|
| 11–29, 30–68, 69–93, 100 | The 83 nested Dec 5 GLB keys on R2 (`models/diner/` 19, `models/parks/` 25, `models/storefronts/` 39, `WCD-2780` excluded) | `docs/assets/queued_extra.txt` |
| 1–10, 96, 97, 100 | 277 active WCD asset paths with byte sizes and MD5s (Dec 19, 2026 baseline) | `docs/wcd_active_assets_manifest_2026-12-19.csv` |
| 98, 99 | Bundle 2 keeper & `+1` shift table (95 rows) | `docs/assets/bundle2/bundle2_keepers.tsv` |
| 98, 99 | Bundle 2 keeper notes, tangent audit, open decisions | `docs/assets/bundle2/bundle2_keepers_notes.md` |
| 94 | `WCD-2780` v2 hold metadata (below in this file) | `docs/tasks/assets-batch1.md` (Task 94) |
| 30–68 | Storefront pivots/bounds for 2774, 2776, 2777 | `docs/WCD-Scaling-Spec.md`, `docs/story-packs/diner_mall_v3/` |

### `WCD-2780` v2 hold metadata (binary not committed)

| File (Assets Dev staging, not in git) | Bytes | MD5 |
|---|---|---|
| `WCD-2780_KTX2.glb` (menu-board v2, KTX2) | 661,800 | `0524cf47e355ec92b4578ae14093c001` |
| `WCD-2780.glb` (menu-board v2, standard textures) | 1,101,800 | `e2e8e1149622128b3e86f8eed666399e` |

Status: **held**. Not on R2, not in git, not placed. Upload only after Gabriel approves v2.

---

## Part 1 — Live Character & Ped KTX2 Compression (Tasks 1–10)

Convert embedded 4096² PNG/JPEG textures to KTX2 (UASTC/ETC1S as appropriate), verify Three.js `KTX2Loader` rendering with no dark/flipped normals, upload to `pub-a669fd60237044f5adcf7d75c30f8eb2.r2.dev`, and keep `models/` and `models/chars/` byte-identical. Baseline sizes are from `docs/wcd_active_assets_manifest_2026-12-19.csv`.

1. KTX2-compress `models/peds/alex.glb` (19,498,188 bytes, ~18.59 MiB baseline) + verify R2 200.
2. KTX2-compress `models/anya.glb` (13,669,656 bytes, ~13.04 MiB) + mirror `models/chars/anya.glb`.
3. KTX2-compress `models/jess.glb` (12,291,872 bytes, ~11.72 MiB) + mirror `models/chars/jess.glb`.
4. KTX2-compress `models/lily.glb` (12,084,496 bytes, ~11.52 MiB) + mirror `models/chars/lily.glb`.
5. KTX2-compress `models/olivia.glb` (10,955,824 bytes, ~10.45 MiB) + mirror `models/chars/olivia.glb`.
6. KTX2-compress `models/riley.glb` (10,890,712 bytes, ~10.39 MiB) + mirror `models/chars/riley.glb`.
7. KTX2-compress `models/amber.glb` (10,155,628 bytes, ~9.69 MiB) + mirror `models/chars/amber.glb`.
8. KTX2-compress `models/alex_late.glb` (9,110,904 bytes, ~8.69 MiB) + mirror `models/chars/alex_late.glb`.
9. KTX2-compress `models/sarah.glb` (8,944,800 bytes, ~8.53 MiB) + mirror `models/chars/sarah.glb`.
10. KTX2-compress `models/alex.glb` (7,509,228 bytes, ~7.16 MiB), mirror `models/chars/alex.glb`, and verify 18/18 MD5 parity across `models/*.glb` and `models/chars/*.glb`.

## Part 2 — Southport Diner Interior KTX2 & R2 Parity (Tasks 11–29)

For each GLB under `models/diner/` (listed in `docs/assets/queued_extra.txt`), KTX2-compress textures, preserve pivot/scale, upload to R2 at the exact nested key, and verify HTTP 200 + CORS `*` + smaller byte size:
11. `models/diner/WCD-1967.glb`
12. `models/diner/WCD-1968.glb`
13. `models/diner/WCD-1969.glb`
14. `models/diner/WCD-1970.glb`
15. `models/diner/WCD-1971.glb`
16. `models/diner/WCD-1972.glb`
17. `models/diner/WCD-1973.glb`
18. `models/diner/WCD-1974.glb`
19. `models/diner/WCD-1975.glb`
20. `models/diner/WCD-1976.glb`
21. `models/diner/WCD-1977.glb`
22. `models/diner/WCD-1978.glb`
23. `models/diner/WCD-1979.glb`
24. `models/diner/WCD-1980.glb`
25. `models/diner/WCD-1981.glb`
26. `models/diner/WCD-1982.glb`
27. `models/diner/WCD-1983.glb`
28. `models/diner/WCD-1984.glb`
29. `models/diner/WCD-1985.glb`

## Part 3 — Dec 5 Storefronts KTX2 & R2 Parity (Tasks 30–68; `WCD-2780` stays held)

For each GLB under `models/storefronts/` (listed in `docs/assets/queued_extra.txt`), KTX2-compress textures, preserve pivot/bounding box (especially `2774` Southport diner, `2776` mall entry, `2777` outer ring), upload to R2 at the exact nested key, and verify HTTP 200 + CORS `*`. Skip `WCD-2780` (held):
30. `models/storefronts/WCD-2756.glb`
31. `models/storefronts/WCD-2757.glb`
32. `models/storefronts/WCD-2758.glb`
33. `models/storefronts/WCD-2759.glb`
34. `models/storefronts/WCD-2760.glb`
35. `models/storefronts/WCD-2761.glb`
36. `models/storefronts/WCD-2762.glb`
37. `models/storefronts/WCD-2763.glb`
38. `models/storefronts/WCD-2764.glb`
39. `models/storefronts/WCD-2765.glb`
40. `models/storefronts/WCD-2766.glb`
41. `models/storefronts/WCD-2767.glb`
42. `models/storefronts/WCD-2768.glb`
43. `models/storefronts/WCD-2769.glb`
44. `models/storefronts/WCD-2770.glb`
45. `models/storefronts/WCD-2771.glb`
46. `models/storefronts/WCD-2772.glb`
47. `models/storefronts/WCD-2773.glb`
48. `models/storefronts/WCD-2774.glb`
49. `models/storefronts/WCD-2775.glb`
50. `models/storefronts/WCD-2776.glb`
51. `models/storefronts/WCD-2777.glb`
52. `models/storefronts/WCD-2778.glb`
53. `models/storefronts/WCD-2779.glb`
54. `models/storefronts/WCD-2781.glb`
55. `models/storefronts/WCD-2782.glb`
56. `models/storefronts/WCD-2783.glb`
57. `models/storefronts/WCD-2784.glb`
58. `models/storefronts/WCD-2785.glb`
59. `models/storefronts/WCD-2786.glb`
60. `models/storefronts/WCD-2787.glb`
61. `models/storefronts/WCD-2788.glb`
62. `models/storefronts/WCD-2789.glb`
63. `models/storefronts/WCD-2790.glb`
64. `models/storefronts/WCD-2791.glb`
65. `models/storefronts/WCD-2792.glb`
66. `models/storefronts/WCD-2793.glb`
67. `models/storefronts/WCD-2794.glb`
68. `models/storefronts/WCD-2795.glb`

## Part 4 — Dec 5 Parks & Civic KTX2 & R2 Parity (Tasks 69–93; keep parks OFF in scene)

For each GLB under `models/parks/` (listed in `docs/assets/queued_extra.txt`), KTX2-compress textures, preserve pivot/scale, upload to R2 at the exact nested key, and verify HTTP 200 + CORS `*`. Keep `PARKS_SAMPLE_ON = false`:
69. `models/parks/WCD-2916.glb`
70. `models/parks/WCD-2917.glb`
71. `models/parks/WCD-2918.glb`
72. `models/parks/WCD-2919.glb`
73. `models/parks/WCD-2920.glb`
74. `models/parks/WCD-2921.glb`
75. `models/parks/WCD-2922.glb`
76. `models/parks/WCD-2923.glb`
77. `models/parks/WCD-2924.glb`
78. `models/parks/WCD-2925.glb`
79. `models/parks/WCD-2926.glb`
80. `models/parks/WCD-2927.glb`
81. `models/parks/WCD-2928.glb`
82. `models/parks/WCD-2929.glb`
83. `models/parks/WCD-2930.glb`
84. `models/parks/WCD-2931.glb`
85. `models/parks/WCD-2932.glb`
86. `models/parks/WCD-2933.glb`
87. `models/parks/WCD-2934.glb`
88. `models/parks/WCD-2935.glb`
89. `models/parks/WCD-2936.glb`
90. `models/parks/WCD-2937.glb`
91. `models/parks/WCD-2938.glb`
92. `models/parks/WCD-2939.glb`
93. `models/parks/WCD-2940.glb`

## Part 5 — Runtime Asset Pipeline, Remaining Heavy Assets & Bundle 2 Dry-Run Prep (Tasks 94–100)

94. **Stage `WCD-2780` v2 as ready-to-flip (do not publish live yet):** Verify the staged `WCD-2780_KTX2.glb` (661,800 bytes, MD5 `0524cf47e355ec92b4578ae14093c001`; see the hold metadata above) loads cleanly in the local preview harness so it is a one-step upload once Gabriel approves. Do not upload it to R2, wire it, or commit it.
95. **LOD1 runtime texture sharing:** Update the WCD Three.js model loader so LOD1 meshes (especially the 192 Nov 15 rebuilt models) reuse LOD0 materials/textures in memory instead of loading duplicate embedded textures.
96. **Compress heavy house/decal assets:** KTX2-compress `models/house/basement.glb` (3,611,952 bytes) and `models/house/kitchen.glb` (1,970,732 bytes), and optimize `models/q/T_Street_Decals.png` (2,233,893 bytes) without losing crispness; upload to R2 and verify 200.
97. **Compress remaining heavy peds:** KTX2-compress `models/peds/riley.glb` (2,201,632 bytes) and `models/peds/lily.glb` (2,084,180 bytes), upload to R2, and verify 200.
98. **Bundle 2 dry-run rename & keeper manifest (no live R2 changes):** Write and run a dry-run script validating the `+1` descending facade rename (`0365→0366` down to `0318→0319`) and all 95 rows of `docs/assets/bundle2/bundle2_keepers.tsv` (archiving 21 `-procedural` and rejected `-v1` alternates; leaving zero-length tangents untouched, per `docs/assets/bundle2/bundle2_keepers_notes.md`), outputting a deterministic mapping JSON.
99. **Bundle 2 KTX2 budget & blocker report (dry-run):** Benchmark KTX2 compression ratios across Bundle 2 (831 GLBs, ~914.6 MiB JPEG baseline) and emit a structured blocker report flagging `1043` height (`3.67 m` vs `1.6 m`), missing true `0318` (`threeflat_greystone` FarSoutheast), and open Gabriel calls (`WCD-0316`, `WCD-2736`).
100. **Full WCD R2 & publish-bundle audit:** Run a single automated verification script confirming every path in `models/ready.json` + the 277 active assets in `docs/wcd_active_assets_manifest_2026-12-19.csv` + the 83 nested Dec 5 GLBs in `docs/assets/queued_extra.txt` + 18 `models/chars/` returns HTTP 200 with CORS `*`, zero flat `models/WCD-*.glb` leftovers exist, `models/storefronts/WCD-2780.glb` stays absent (held), and the Nitro publish output contains zero GLBs/art/audio.
