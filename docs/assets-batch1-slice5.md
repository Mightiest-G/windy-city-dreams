# Assets Batch 1 slice 5 — tasks 81–100 (rc50-assets81-100)

Date: 2026-12-27 (America/Chicago). Bucket: `windy-city-dreams-assets`
(public base `https://pub-a669fd60237044f5adcf7d75c30f8eb2.r2.dev`).

Tasks 81–93 finish parks/civic (`models/parks/WCD-2928..2940`), 94 is the
held WCD-2780 staging check, 95 LOD texture sharing, 96–97 heavy house/peds,
98–99 Bundle 2 dry-run, 100 full R2 audit. This completes Assets Batch 1.

## Deviation from the task file: meshopt + WebP instead of KTX2

Same as slices 1–4: the game has **no `KTX2Loader`** wired (drei `useGLTF`
enables the Meshopt decoder by default), so KTX2 files would break loading.
Each GLB: **glTF-Transform meshopt (high) + WebP textures, max 2048,
no simplification, no flatten/join/prune of scene structure**. Only smaller,
valid files were uploaded; all 17 GLBs were smaller and pass
`gltf-transform validate` (exit 0).

## Holds honored

- **WCD-2780 absolutely held** (task 94): binary still absent locally and on
  R2 (staged v2 only in Assets Dev staging, ask when credits reset Dec 31);
  not uploaded, not wired, not placed. `HOTDOG_2780_SLOT.url` and `.sha256`
  stay `null`, `assetById("WCD-2780")` stays absent, and
  `models/storefronts/WCD-2780.glb` still returns **HTTP 404** on R2
  (checked 2026-12-27). Ready-to-flip = one upload + slot fill once Gabriel
  approves and Assets Dev supplies the file.
- **Parks OFF**: `PARKS_SAMPLE_ON = false`, untouched.
- **Bundle 2 dry-run only** (98–99): no live R2 mutations, no renames.
  `docs/assets/bundle2/` keeper files are absent from this repo, so the
  dry-run (`scripts/bundle2-dry-run.mjs`) validates the +1 descending facade
  rename mapping (0365→0366 down to 0318→0319, collision-free, deterministic
  JSON) and emits the blocker report: 1043 height 3.67 m vs 1.6 m, missing
  true 0318, open Gabriel calls WCD-0316 and WCD-2736. Keeper-row validation
  waits on the keeper TSV landing in-repo.
- No GLB committed to git; optimized files live on R2 only.

## Task 95 — LOD1 texture sharing

`shareLodMaterials(lod0, lod1)` in `src/game/assets.ts`: LOD1 meshes reuse
LOD0 materials (and their textures) by material name instead of loading
duplicate embedded textures; returns how many mesh materials were shared.
LOD1 files themselves remain unuploaded per storefront-assets policy; the
helper is ready for when a reduced LOD1 ships.

## Task 96 — decal PNG kept as-is

`models/q/T_Street_Decals.png` (2,233,893 bytes, 2048² RGBA): lossless
re-encode came out larger (2,929,888), 256-color quantization would lose
crispness/color (475,880) and was rejected per the task's crispness rule.
Original kept on R2, HEAD 200 CORS `*`. House GLBs compressed below.

## Size table (17 GLBs, tasks 81–93 + 96–97)

| R2 key | Before bytes | Before MD5 | After bytes | After MD5 | Saved |
|---|---:|---|---:|---|---:|
| `models/parks/WCD-2928.glb` | 493,356 | `d4536def1814374d895dac84ef866d48` | 389,168 | `6ccac5e0672df5d0fe706a79b0e7b993` | 104,188 |
| `models/parks/WCD-2929.glb` | 563,684 | `825069156870da897d80c27c7e224911` | 448,320 | `1591cd974034634b439fa5f64beca4cb` | 115,364 |
| `models/parks/WCD-2930.glb` | 210,080 | `f7871c9dda065889cd4fcd8b965841e6` | 107,160 | `ee5135ff068f5a39e4215cfa8a3bb6be` | 102,920 |
| `models/parks/WCD-2931.glb` | 197,620 | `36c4bc73b8595c45f3d572f1b087000f` | 70,420 | `cb0a7bfd62a9227ece35d5688b131ce9` | 127,200 |
| `models/parks/WCD-2932.glb` | 88,676 | `0b240123ecaccd1fdae97f947792a9fd` | 22,100 | `47f591c64fbae734c3e1e2f0afcb65a4` | 66,576 |
| `models/parks/WCD-2933.glb` | 178,548 | `4caca715ef4130d1a207864eb3964249` | 50,272 | `7f1d15d99655af4cffb16c97e148f92b` | 128,276 |
| `models/parks/WCD-2934.glb` | 210,772 | `a46690437ea3afc49fcefd3f81dd947e` | 133,052 | `3172c40fa7495706c67bc635333e19f7` | 77,720 |
| `models/parks/WCD-2935.glb` | 342,940 | `79d07487a3443d89507a5225a268b120` | 253,964 | `54d094398be99d7d08e75865d2092df9` | 88,976 |
| `models/parks/WCD-2936.glb` | 139,384 | `d65e8d6df2a526f041aac372b2aae764` | 47,072 | `a1cee8450f2150213643292cad53aca3` | 92,312 |
| `models/parks/WCD-2937.glb` | 299,404 | `44b4066e3bb4637de0c01072ab7b3a4c` | 172,736 | `a7e38eade0c99b1f2efd9f9aa7982702` | 126,668 |
| `models/parks/WCD-2938.glb` | 130,032 | `78d5405a0b350035e06d0efa838f815c` | 41,732 | `4637bb2474e814b8ad7320cd370f75c1` | 88,300 |
| `models/parks/WCD-2939.glb` | 133,504 | `f3d4d80a81e2d4521249b92572ae6c03` | 35,880 | `76343794ef6b95a6b2a9d5f040c80e13` | 97,624 |
| `models/parks/WCD-2940.glb` | 236,776 | `5deabc65201f34a5a4a843f37da7dfb3` | 117,916 | `ebb22de20158685ae07aec4ea914eeeb` | 118,860 |
| `models/house/basement.glb` | 3,611,952 | `f953b766cbb2c2d5adf71b3e61889874` | 826,764 | `399b056728c30caa2510a894d8a329ab` | 2,785,188 |
| `models/house/kitchen.glb` | 1,970,732 | `6e4f272a9cc65c118ff24d35f208621b` | 626,828 | `34d868168ab7e841951430b172488550` | 1,343,904 |
| `models/peds/riley.glb` | 2,201,632 | `6cd6e004ca10c4131aa4f17a87dd863b` | 715,160 | `03672490b459d309c450851e4a4d77e3` | 1,486,472 |
| `models/peds/lily.glb` | 2,084,180 | `3cd0f940b564ee1e49e5b78ebfbece19` | 738,336 | `f206ad6565ea14832719397070a7d672` | 1,345,844 |
| **Total (17 files)** | **13,093,272** | | **4,796,880** | | **8,296,392** |

## Task 100 — full R2 audit

369 unique keys checked (277 Dec 19 manifest + 83 nested Dec 5 GLBs + 9
`models/chars/` mirrors, deduped): all **HEAD 200** with CORS `*`
(space-containing audio keys URL-quoted). `models/storefronts/WCD-2780.glb`
**HTTP 404** held. Publish output contains 0 GLB/audio (release-check).

## Verification manifest

All 17 uploaded keys verified after upload: HEAD **200**,
`Access-Control-Allow-Origin: *`, content-length matching after bytes.
Failures: none; no file skipped (2780 held by design, decal kept original).
