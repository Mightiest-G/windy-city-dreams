# Assets Batch 1 slice 1 — tasks 1–20 (rc46-assets1-20)

Date: 2026-12-27 (America/Chicago). Bucket: `windy-city-dreams-assets`
(public base `https://pub-a669fd60237044f5adcf7d75c30f8eb2.r2.dev`).

## Deviation from the task file: meshopt + WebP instead of KTX2

The batch file asks for KTX2 texture compression, but the game has **no
`KTX2Loader`** wired: models load through drei `useGLTF`, which enables the
Meshopt decoder by default and has no KTX2 transcoder path. Shipping
`KHR_texture_basisu` files would break loading. This slice therefore follows
the Alex precedent (`models/alex.glb`, task 10, already done earlier):
**glTF-Transform meshopt (high) + WebP textures, no simplification, no
flatten/join/prune of scene structure**. Character/ped textures (4096²)
were resized to max 2048² at WebP quality 90; diner textures (1024², kept
at native size) at quality 80 — quality 90 made five diner files larger
than their JPEG originals, quality 80 makes all ten smaller.

Preservation checks per file, before vs after: node names/count, mesh and
primitive count, vertex and triangle count, skin count and joint counts,
animation names and channel counts all identical; diner scene bounds moved
< 0.001 m (quantization only); character geometry bounds rescale uniformly
under quantization while skinned pose height/bone positions at t=0.5 s
match within 0.0002 (normalized), and the loader height-fits characters
and peds from the skinned box anyway. Every optimized file passes
`gltf-transform validate` with no errors (pre-existing warnings only:
generated tangent space, skinned-mesh non-root, unsupported-extension info
for `EXT_meshopt_compression`). Only smaller, valid files were uploaded.

## Holds honored

- **WCD-2780 absolutely held**: not uploaded, not wired, not placed.
  `HOTDOG_2780_SLOT.url` and `.sha256` stay `null`, `assetById("WCD-2780")`
  stays absent, and `models/storefronts/WCD-2780.glb` still returns
  **HTTP 404** on R2 (checked 2026-12-27).
- **Parks OFF**: `PARKS_SAMPLE_ON = false`, untouched.
- No GLB committed to git; optimized files live on R2 only.

## Task 10 (Alex) — parity verified, not re-uploaded

`models/alex.glb` and `models/chars/alex.glb` were already optimized in an
earlier slice (2,754,456 bytes, down from the 7,509,228-byte Dec 19
baseline) and are byte-identical: MD5 `8e2032c0f74a860c3c90a896fa8791d8`
on both keys, HEAD 200, CORS `*`, download hash verified. No re-upload.

## Size table (primary keys; chars mirrors byte-identical to primary)

| R2 key | Before bytes | Before MD5 | After bytes | After MD5 | Saved |
|---|---:|---|---:|---|---:|
| `models/peds/alex.glb` | 19,498,188 | `c8823320fea363631058d956f13ad7a5` | 2,436,332 | `a63a319d440bd3dd190263292810a076` | 17,061,856 |
| `models/anya.glb` | 13,669,656 | `cf8a1455be68124b149ff6839a6134e8` | 1,914,996 | `5476cc8334abfa7d7e8e8d30f93cab9e` | 11,754,660 |
| `models/jess.glb` | 12,291,872 | `933bc0e2026b0a0ed93c3f26ccc17dd7` | 1,612,452 | `d66f17f01f2006c87bba7cf281ecb2ff` | 10,679,420 |
| `models/lily.glb` | 12,084,496 | `714658698bd2450a718a00e41e3b302c` | 1,708,176 | `ed2ccbe8e28bd542e5b8e133b3041cc6` | 10,376,320 |
| `models/olivia.glb` | 10,955,824 | `e11d1457d86b7c150dbdb8a265a6379a` | 1,573,676 | `a443e9538d0a6b0be99b52c92cd79447` | 9,382,148 |
| `models/riley.glb` | 10,890,712 | `8215e9a4d455d806d843a0c675820d3a` | 1,518,592 | `265f378425cf2cf81011f8296e78cd75` | 9,372,120 |
| `models/amber.glb` | 10,155,628 | `a4c48f04a2ea91308115b0a884ad91fe` | 1,552,116 | `3e829e6f106957c64c2c540cf60339e2` | 8,603,512 |
| `models/alex_late.glb` | 9,110,904 | `10359fb41473a1f4d0160b9ad31496e5` | 1,226,752 | `78b39cb9976eebc05ab735daf6f6e668` | 7,884,152 |
| `models/sarah.glb` | 8,944,800 | `2ed7b4a0a1fecb0ea2d05ac8b9b6da73` | 1,325,512 | `8be7622e2bc2cf0d5c832499454a88ac` | 7,619,288 |
| `models/diner/WCD-1967.glb` | 134,764 | `ead074d665320861ba8cf8be21f8f4a5` | 54,132 | `7a35a881a91fd21eae1037fc30f2d843` | 80,632 |
| `models/diner/WCD-1968.glb` | 174,740 | `57d360823c6e1629635415e1b275b16b` | 97,512 | `43a0b0ff7b0024fd6c17a3bafa588f3b` | 77,228 |
| `models/diner/WCD-1969.glb` | 244,224 | `2c541af626f081d0c650b720decb9ba6` | 140,160 | `813c86ee69143d645f797a8c5d79e2f1` | 104,064 |
| `models/diner/WCD-1970.glb` | 121,956 | `db1886b13b5bfd1643a5729e6e6da39d` | 69,352 | `efd63dc43283c9b93b9f3f0770b2b314` | 52,604 |
| `models/diner/WCD-1971.glb` | 262,996 | `35196faf345d9bee0ec4a949acd46210` | 211,436 | `f6a166320d12323f9bae8d8e1be6d5bf` | 51,560 |
| `models/diner/WCD-1972.glb` | 209,972 | `e3f49059a3b9a687f97e72a1265542c2` | 161,516 | `baf4ef231ff61b2f4c6966c88c4c235b` | 48,456 |
| `models/diner/WCD-1973.glb` | 132,552 | `8ff3b9e46cbc4193beecc5c40c1206e8` | 61,744 | `0b8440a90602fa201cded242b1a9a7fb` | 70,808 |
| `models/diner/WCD-1974.glb` | 176,776 | `861a69e45c02f2d779c3ba401c413cce` | 120,880 | `d05da22039feaa320f6eca532c5aba9f` | 55,896 |
| `models/diner/WCD-1975.glb` | 193,244 | `effd28acca415f5dec8215b10f2de848` | 131,360 | `c0d9c537e50f9d54ce60d7dd4fef6785` | 61,884 |
| `models/diner/WCD-1976.glb` | 182,192 | `084f18b04ad5e143457c74574b610c65` | 138,800 | `eef36dd28a27ec534c20088a694d4397` | 43,392 |
| **Primary total (19 files)** | **109,435,496** | | **16,055,496** | | **93,380,000** |

Mirrors: `models/chars/{anya,jess,lily,olivia,riley,amber,alex_late,sarah}.glb`
uploaded byte-identical to their primaries (same after bytes/MD5 as above).
Counting mirrors, the 27 uploaded objects went from 197,539,388 to
28,487,768 bytes — **169,051,620 bytes saved** on R2.

## Verification manifest

All 29 keys in scope (27 uploaded + Alex pair) verified after upload:
HEAD **200**, `Access-Control-Allow-Origin: *`, content-length matching
the after bytes above, and a fresh download whose MD5 matches the after
MD5 (mirrors identical to primaries). Failures: none; no file was skipped.
