# Assets Batch 1 slice 2 — tasks 21–40 (rc47-assets21-40)

Date: 2026-12-27 (America/Chicago). Bucket: `windy-city-dreams-assets`
(public base `https://pub-a669fd60237044f5adcf7d75c30f8eb2.r2.dev`).

Tasks 21–29 finish the Southport diner interior (`models/diner/WCD-1977..1985`);
tasks 30–40 start the Dec 5 storefronts (`models/storefronts/WCD-2756..2766`).

## Deviation from the task file: meshopt + WebP instead of KTX2

Same as slice 1: the game has **no `KTX2Loader`** wired (drei `useGLTF`
enables the Meshopt decoder by default), so KTX2 files would break loading.
Each file: **glTF-Transform meshopt (high) + WebP textures at quality 80,
native texture size, no simplification, no flatten/join/prune of scene
structure**. Only smaller, valid files were uploaded; all 20 were smaller.

Preservation checks per file, before vs after: node names/count, mesh and
primitive count, vertex and triangle count, texture count, animation and
skin counts all identical; scene bounds drift ≤ 0.000362 m (quantization
only). Every optimized file passes `gltf-transform validate` with no errors
(only the unsupported-extension info for `EXT_meshopt_compression`).

## Holds honored

- **WCD-2780 absolutely held**: not uploaded, not wired, not placed.
  `HOTDOG_2780_SLOT.url` and `.sha256` stay `null`, `assetById("WCD-2780")`
  stays absent, and `models/storefronts/WCD-2780.glb` still returns
  **HTTP 404** on R2 (checked 2026-12-27).
- **Parks OFF**: `PARKS_SAMPLE_ON = false`, untouched.
- No GLB committed to git; optimized files live on R2 only.

## Size table

| R2 key | Before bytes | Before MD5 | After bytes | After MD5 | Saved |
|---|---:|---|---:|---|---:|
| `models/diner/WCD-1977.glb` | 145,220 | `a76bce194f29ae6a8875bf2fd39092ad` | 74,052 | `0827096b4b59b97c1998e03685f6c414` | 71,168 |
| `models/diner/WCD-1978.glb` | 252,064 | `560c020bc1e393e9ba55ddf75e153f79` | 193,152 | `abcd837880fbe99f54b584746f5c2ca4` | 58,912 |
| `models/diner/WCD-1979.glb` | 101,932 | `babf5270bfb96b3b499226eb10c8ee29` | 32,092 | `e514f76e216f6c36c25af80b138a3c02` | 69,840 |
| `models/diner/WCD-1980.glb` | 61,676 | `ad5f49cf0a66f26dcf041b7a5a6cbf39` | 12,168 | `33114c959c6aaa92d7b72a98915a7f2b` | 49,508 |
| `models/diner/WCD-1981.glb` | 129,556 | `882d8e855b658d4bd6cdf5e0168262f7` | 64,392 | `458e4ffc71d099fe229584a557c652f0` | 65,164 |
| `models/diner/WCD-1982.glb` | 156,764 | `21fe49151efc45d7c4c7905d6c2b9d6c` | 86,752 | `b69ddfdb741d05eae8b469e529425dac` | 70,012 |
| `models/diner/WCD-1983.glb` | 122,792 | `007fa96e62bd6513be2e18eaca6ea199` | 55,212 | `2f92f35b0abd54b44e7857c21f42e974` | 67,580 |
| `models/diner/WCD-1984.glb` | 144,188 | `29be42c589091d771ff603a44ad2431a` | 81,164 | `633b0db3b6c995a1783fab5dd5712d0e` | 63,024 |
| `models/diner/WCD-1985.glb` | 158,660 | `79e6d660f28224ebc1dc64859b622434` | 97,312 | `6d45a85712d850ab20c5dd202e9fe235` | 61,348 |
| `models/storefronts/WCD-2756.glb` | 357,748 | `037c829bd30362894d35bf358ae2aba4` | 189,456 | `2c63211b14e3503e2ed3c04a39c75d08` | 168,292 |
| `models/storefronts/WCD-2757.glb` | 355,864 | `ab275b76f8051e9508e36438668df4c3` | 182,648 | `df9d2a9dd91faaed5865af3cec8c0198` | 173,216 |
| `models/storefronts/WCD-2758.glb` | 357,020 | `dd8d79d79c2f49d7cd7b14dbfa386b34` | 186,296 | `671c5db54d61078f6810421fcc47cf1f` | 170,724 |
| `models/storefronts/WCD-2759.glb` | 351,760 | `41bcd69c9ae2391b08e0d4d03a09dc55` | 181,476 | `85ef1eac2b825ef7fae0e9bcac439db9` | 170,284 |
| `models/storefronts/WCD-2760.glb` | 363,608 | `e063a7cb81d15e7ba92971871c512991` | 196,592 | `1afd1294e0e85157cec2620f4e7ee3d5` | 167,016 |
| `models/storefronts/WCD-2761.glb` | 353,692 | `da6a48660caf26ed8cc62cb627b6104d` | 180,276 | `da62de6fbf511354d38282b833eb4b18` | 173,416 |
| `models/storefronts/WCD-2762.glb` | 354,912 | `a013605b3860192bc3671ad82b9f82fe` | 186,760 | `110f1cf8d262bc49cb2f82dc1c566084` | 168,152 |
| `models/storefronts/WCD-2763.glb` | 356,384 | `7266447dfccc8459e00411527c73b9b5` | 184,740 | `83bfec03b0d2ecb9d318b3a61a04874e` | 171,644 |
| `models/storefronts/WCD-2764.glb` | 414,244 | `289a1b9f1075ec9a3bae058eea52d88e` | 220,360 | `cb893988becd582918ff19639cbe5fe0` | 193,884 |
| `models/storefronts/WCD-2765.glb` | 423,244 | `5c230ff937fb45687bc08c5c7cf7f8c6` | 226,288 | `b774fa49ea3de64cde335d513eff31f0` | 196,956 |
| `models/storefronts/WCD-2766.glb` | 355,124 | `dfccf084854b18fcd6af073da71f8044` | 181,676 | `e471b9979d40deabd58029c07c440acd` | 173,448 |
| **Total (20 files)** | **5,316,452** | | **2,812,864** | | **2,503,588** |

## Verification manifest

All 20 keys verified after upload: HEAD **200**,
`Access-Control-Allow-Origin: *`, content-length matching the after bytes
above, and a fresh download whose MD5 matches the after MD5. Failures:
none; no file was skipped.
