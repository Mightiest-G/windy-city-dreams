# Assets Batch 1 slice 4 — tasks 61–80 (rc49-assets61-80)

Date: 2026-12-27 (America/Chicago). Bucket: `windy-city-dreams-assets`
(public base `https://pub-a669fd60237044f5adcf7d75c30f8eb2.r2.dev`).

Tasks 61–80 finish the Dec 5 storefronts (`models/storefronts/WCD-2788..2795`,
tasks 61–68) and start parks/civic (`models/parks/WCD-2916..2927`, tasks
69–80), 20 files. Held WCD-2780 is not in this range and stays held.

## Deviation from the task file: meshopt + WebP instead of KTX2

Same as slices 1–3: the game has **no `KTX2Loader`** wired (drei `useGLTF`
enables the Meshopt decoder by default), so KTX2 files would break loading.
Each file: **glTF-Transform meshopt (high) + WebP textures at quality 80,
native texture size, no simplification, no flatten/join/prune of scene
structure**. Only smaller, valid files were uploaded; all 20 were smaller.

Preservation checks per file, before vs after: node names/count, mesh and
primitive count, vertex and triangle count, texture count, animation and
skin counts all identical. Every optimized file passes `gltf-transform validate`
with no errors (only the unsupported-extension info for `EXT_meshopt_compression`).

## Holds honored

- **WCD-2780 absolutely held**: not uploaded, not wired, not placed.
  `HOTDOG_2780_SLOT.url` and `.sha256` stay `null`, `assetById("WCD-2780")`
  stays absent, and `models/storefronts/WCD-2780.glb` still returns
  **HTTP 404** on R2 (checked 2026-12-27).
- **Parks OFF**: `PARKS_SAMPLE_ON = false`, untouched. Parks files were only
  compressed and re-uploaded on R2; parks are not turned on in the scene.
- No GLB committed to git; optimized files live on R2 only.

## Size table

| R2 key | Before bytes | Before MD5 | After bytes | After MD5 | Saved |
|---|---:|---|---:|---|---:|
| `models/storefronts/WCD-2788.glb` | 265,412 | `c29074351f1ab3bbadc937b34d6dd270` | 148,208 | `22cf757a7fece6427e38b8e74399ab8d` | 117,204 |
| `models/storefronts/WCD-2789.glb` | 59,676 | `65309d9ec5fe8f0306c5607278b33ff6` | 13,296 | `8c1a4c91fa08f5411bcccd60fbdee73e` | 46,380 |
| `models/storefronts/WCD-2790.glb` | 182,168 | `5080ccb2e64731909cc4454dedf0e857` | 84,012 | `24065d6a9ec542cbdcea81bba04d113e` | 98,156 |
| `models/storefronts/WCD-2791.glb` | 287,596 | `a1e0d8b1d5e1cf216dc0854f86a45415` | 210,136 | `2c373ff7b4c46a53e24aabe3cff84f73` | 77,460 |
| `models/storefronts/WCD-2792.glb` | 158,356 | `d45267038aa872a446098484e33d8f31` | 83,032 | `e761253a00d85c59cced59fd91f7e570` | 75,324 |
| `models/storefronts/WCD-2793.glb` | 254,704 | `1ad42e34e9350523e8cc2afe9160f645` | 184,956 | `2c2882f7db413744b03be0bdcffdceb0` | 69,748 |
| `models/storefronts/WCD-2794.glb` | 73,324 | `12a4176e5bcc51628d3510ca0b4ddfb1` | 16,980 | `1d4bbb00dd55fe02c34ad306a8e427e6` | 56,344 |
| `models/storefronts/WCD-2795.glb` | 150,980 | `8e61466985db446c62598de4e0f2fbc0` | 81,156 | `87db47ca6b94db19bc50a7fe8ac06165` | 69,824 |
| `models/parks/WCD-2916.glb` | 589,168 | `c5e0d55cc087dddeeecbfe4311c43aee` | 481,360 | `7d62badc86b33eb4d127d5315d586a77` | 107,808 |
| `models/parks/WCD-2917.glb` | 453,920 | `bbf82a38bf40b690bbc1209962b18c63` | 375,828 | `e2fe76f5175ce2aa0cde874e73b6bbd9` | 78,092 |
| `models/parks/WCD-2918.glb` | 184,028 | `17c3069a50b380b2cd51ea7cf15c74cf` | 72,004 | `b0d1a6450cc462ad6f74ab4300e72923` | 112,024 |
| `models/parks/WCD-2919.glb` | 200,556 | `e576ae8b27c4c0ea4207b140cd5e6d63` | 97,956 | `8abb32d6057c9128546ef0212d67db27` | 102,600 |
| `models/parks/WCD-2920.glb` | 247,868 | `0b036298f5288464af35eb244e87be7c` | 80,388 | `f4f32d7d1af4a94bc433a19cbe67d388` | 167,480 |
| `models/parks/WCD-2921.glb` | 347,424 | `d24ebd881c0b7f2bec749fb0c7d255bc` | 131,068 | `477688ec75b4830e883bb9859272c718` | 216,356 |
| `models/parks/WCD-2922.glb` | 342,100 | `216c4c7632c0d278050fed784cb275d8` | 124,244 | `635732148b6cd649cad27aa23f8d0a8c` | 217,856 |
| `models/parks/WCD-2923.glb` | 146,180 | `9fe306d9b5dacdfae31cc0725b8165af` | 48,588 | `3a0fda59826f0020409299d73ccb4145` | 97,592 |
| `models/parks/WCD-2924.glb` | 154,780 | `ff1b9c6d4194a2623fe4c2a44c8215c8` | 58,236 | `f3dfb151c9e325219e39b3a6614b9ead` | 96,544 |
| `models/parks/WCD-2925.glb` | 159,988 | `c8235283acd920de0d6f7758a3063803` | 70,492 | `91daf4b605b4aba14a18ec832daf2bf8` | 89,496 |
| `models/parks/WCD-2926.glb` | 304,680 | `12993ec5d64c8ff1562c2665383637db` | 206,432 | `a83e263c3945c980a87693de4fe18393` | 98,248 |
| `models/parks/WCD-2927.glb` | 98,384 | `d76aeb2b1d40009b923f531a9a2c48be` | 23,520 | `7379fb373a84a768f0c99bbf70ec4e9d` | 74,864 |
| **Total (20 files)** | **4,661,292** | | **2,591,892** | | **2,069,400** |

## Verification manifest

All 20 keys verified after upload: HEAD **200**,
`Access-Control-Allow-Origin: *`, content-length matching the after bytes
above, and a fresh download whose MD5 matches the after MD5. Failures:
none; no file was skipped (2780 held by design).
