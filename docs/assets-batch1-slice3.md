# Assets Batch 1 slice 3 — tasks 41–60 (rc48-assets41-60)

Date: 2026-12-27 (America/Chicago). Bucket: `windy-city-dreams-assets`
(public base `https://pub-a669fd60237044f5adcf7d75c30f8eb2.r2.dev`).

Tasks 41–60 continue the Dec 5 storefronts (`models/storefronts/WCD-2767..2787`),
skipping held WCD-2780: 2767–2779 and 2781–2787, 20 files. Includes 2774
Southport diner, 2776 mall entry, 2777 outer ring.

## Deviation from the task file: meshopt + WebP instead of KTX2

Same as slices 1–2: the game has **no `KTX2Loader`** wired (drei `useGLTF`
enables the Meshopt decoder by default), so KTX2 files would break loading.
Each file: **glTF-Transform meshopt (high) + WebP textures at quality 80,
native texture size, no simplification, no flatten/join/prune of scene
structure**. Only smaller, valid files were uploaded; all 20 were smaller.

Preservation checks per file, before vs after: node names/count, mesh and
primitive count, vertex and triangle count, texture count, animation and
skin counts all identical. Every optimized file passes `gltf-transform validate`
with no errors (only the unsupported-extension info for `EXT_meshopt_compression`).

## Holds honored

- **WCD-2780 absolutely held**: skipped, not uploaded, not wired, not placed.
  `HOTDOG_2780_SLOT.url` and `.sha256` stay `null`, `assetById("WCD-2780")`
  stays absent, and `models/storefronts/WCD-2780.glb` still returns
  **HTTP 404** on R2 (checked 2026-12-27).
- **Parks OFF**: `PARKS_SAMPLE_ON = false`, untouched.
- No GLB committed to git; optimized files live on R2 only.

## Size table

| R2 key | Before bytes | Before MD5 | After bytes | After MD5 | Saved |
|---|---:|---|---:|---|---:|
| `models/storefronts/WCD-2767.glb` | 364,396 | `d4d03cf01a3ee5e66523c1827c182a6d` | 191,464 | `84ddf3ac71826f39ce92ddc9f5634b13` | 172,932 |
| `models/storefronts/WCD-2768.glb` | 372,508 | `ca11f3b8e5de63e66343f67d3ade74fe` | 210,668 | `d72246ae204dfa61dca1be43363d4218` | 161,840 |
| `models/storefronts/WCD-2769.glb` | 395,800 | `5d5997e4fd53abb4f9b62944b0c78014` | 220,472 | `b015483590b114cc2967a233471d8cd7` | 175,328 |
| `models/storefronts/WCD-2770.glb` | 332,192 | `ab002ac52ac69f807b5f779b30f42159` | 176,376 | `9896a97a83ef6017a807d4ea72cfcb29` | 155,816 |
| `models/storefronts/WCD-2771.glb` | 351,940 | `9057fc24278bdce420834b1768635df7` | 183,444 | `fedaf8d42c5ed5ac8b69202088c0fc53` | 168,496 |
| `models/storefronts/WCD-2772.glb` | 350,404 | `dc60d434a9139ed76b71243201111581` | 182,216 | `f6c33409fe2085ab9f4567d4c39c44f0` | 168,188 |
| `models/storefronts/WCD-2773.glb` | 338,100 | `2612f9b4a8a21e29e2e8aef015a9d512` | 175,112 | `5dd2cd770a8161fe64c73f9c01864f43` | 162,988 |
| `models/storefronts/WCD-2774.glb` | 341,760 | `3ead97213d9abb24a107da4d3e919671` | 181,060 | `bbc6f05fc54b65af1c7d08ebc07b1ad3` | 160,700 |
| `models/storefronts/WCD-2775.glb` | 347,960 | `51fcc25c3954a75b9617e2081b861cc5` | 182,908 | `c3dffd6d71dd47939909c0f7cb3984f1` | 165,052 |
| `models/storefronts/WCD-2776.glb` | 264,244 | `2233d1344da13d2119555f3e80ae3062` | 138,220 | `07334b525672e1076e6399cc846381fe` | 126,024 |
| `models/storefronts/WCD-2777.glb` | 279,136 | `9cc242490214cc681967db92cdb9e9a0` | 152,584 | `1457dba2c64b654aa6540ca9ce817630` | 126,552 |
| `models/storefronts/WCD-2778.glb` | 337,420 | `ba46ee868dc1d8390301518af77af4a4` | 187,008 | `282077b8810c067609d048d87b70706f` | 150,412 |
| `models/storefronts/WCD-2779.glb` | 339,940 | `786883088d8e27b592a00b259d942b43` | 181,744 | `dc76621ae951b2a09a560ac048382b4b` | 158,196 |
| `models/storefronts/WCD-2781.glb` | 318,856 | `26426176203c736404f70aff479f608f` | 167,108 | `59cf51530d367b1871dc8d916a356f91` | 151,748 |
| `models/storefronts/WCD-2782.glb` | 337,996 | `e7fae439e125ccccbe36aa1c492ea703` | 180,828 | `113ed5df6c1b605f8384cc896c2f3913` | 157,168 |
| `models/storefronts/WCD-2783.glb` | 302,900 | `2cda049d185d77fe8e4eddb6f64c3262` | 153,700 | `faa8f3caef30c6c632e4c28cfb39cce3` | 149,200 |
| `models/storefronts/WCD-2784.glb` | 290,572 | `c94b911ccb31b7cc2bdf887a9d3bb698` | 145,500 | `5fdc1911feaa5f9a5de59f8e429eb5e8` | 145,072 |
| `models/storefronts/WCD-2785.glb` | 308,172 | `02a68747d4b4ca928825656f9bc850f2` | 157,176 | `4c0f5111ba6d3b10991f980987d0684f` | 150,996 |
| `models/storefronts/WCD-2786.glb` | 495,292 | `9d1258d4dd4bcb267a12db8fea0cbd38` | 444,660 | `93082274d3be968dbd71eda9634b0586` | 50,632 |
| `models/storefronts/WCD-2787.glb` | 535,316 | `64d36f0be9baf1469f6483216789331c` | 481,832 | `4a76168c0f89e1b5b932d42a35e42aed` | 53,484 |
| **Total (20 files)** | **7,004,904** | | **4,094,080** | | **2,910,824** |

## Verification manifest

All 20 keys verified after upload: HEAD **200**,
`Access-Control-Allow-Origin: *`, content-length matching the after bytes
above, and a fresh download whose MD5 matches the after MD5. Failures:
none; no file was skipped (2780 held by design).
