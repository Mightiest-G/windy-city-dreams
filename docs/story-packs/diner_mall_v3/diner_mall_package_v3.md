# WCD rc7-diner-mall v3 (local package)

Staged Saturday, Dec 5, 2026, America/Chicago. Local only: nothing was edited, uploaded, or published on grok.com, and no messages were sent. The v1 package at `/workspace/diner_mall_grok/` and the v2 package at `/workspace/diner_mall_grok_v2/` were left untouched. This v3 package lives in `/workspace/diner_mall_grok_v3/`.

This is its **own release**. Confirmed ship order: Act I, affinity, Act II, hall-cam, later-gates, **diner-mall**, city-map, save-settings. Diner-mall still applies to **nothing lower** than the fully stacked predecessor tree (Act I + affinity + Act II + hall-cam + later-gates). `EXPECTED_STACK` is unchanged from v2.

## What changed from v2

The ind-e hood-cover shell at the Ford City mall front is dropped in `city-kits.ts`. Its footprint sits within 1.5 m of the 2776 front face and will clip. The ind-g cover (gap 1.382 m) is kept until PF's walk decides. Other ind-e covers (two remain) and every ind-e lot shell (four) stay. The slot is not backfilled. A package test, a Part B / probe check, and a `prove_readback` plant (`B_ind_e_present`, must STOP) cover this. Everything else is as in v2: Part A requires the full stack; 2774 on north-7; 2780 held; parks OFF.

## Ind-e removal evidence

The earlier 0.105 m figure centered the AABB on the visual pivot and did not invert `KIT_CENTER` (ind-e `z = 0.249` × scale 5 = 1.245 m). The actual hood-cover footprint / collision box, after that offset, is minX 114.591, maxX 123.009, minZ 111.000, maxZ 117.450 at layout centre (118.8, 114.225), visual place (118.8, 115.47), yaw π, scale 5. **Footprint gap to the 2776 front (z = 118.80, x 120.68–140.68) is 1.35 m**, still under the 1.5 m drop threshold, and the box overlaps the left end of the 20 m front. It is dropped.

ind-g stays at (138.6, 114.209), box 134.405..142.795 × 111.000..117.418, gap **1.382 m**, overlapping the right end of the front.

**Block edge:** block (3, 3) still has exactly one lot box — the mall itself (120.68..140.68 × 118.80..129.80) — filling the north lot line. No other lot shell is within 4 m of that block. The dropped shell was a street-side hood cover in front of the west end of the facade, not a lot-line building, so removing it leaves no hole or gap in the block edge. After the drop, the only cover box within 4 m of the block is the kept ind-g.

### Before / after city hashes and place counts

Canonical sha256 of each place list (url, x, z, yaw, scale, y), computed the same way before and after.

| List | places before | places after | sha256 before | sha256 after |
|---|---:|---:|---|---|
| cityLots | 133 | 133 (unchanged) | `e02ce0ec5c1aaafeeb0b4be0a47e5a163440326a3edea62e981411c124d9175f` | **same** |
| hoodCover | 154 | **153** | `038deb6ea41578ba7049f22233b89fc0e2c394c580c5b500a62eb4239a92ebe9` | `06d421c4cbc31198b50497d2ee079576e1e369815e12b06ec8ddd2f00ddfd891` |
| skylineLots | 58 | 58 (unchanged) | `5e723fe098b89860bde6afe7105ea3d3c2319edef75bb956a97b7dcc9902c7fd` | **same** |
| streetDress | 97 | 97 (unchanged) | `c4470e8125712d755ca18b1a216ced322bfa05274f902f18dbe9611e2143ea76` | **same** |
| combined |  |  | `d013039b3e8a58fde1b62ea8d9199485f5839169b0689e7dd87c8e9224d1d4e3` | `5aa53545031940ae6da42534ea7cc7adac2a0f99f95c55e4566da607ea00d2ac` |

hoodCover boxes 154 → 153. Cover ind-e 3 → 2. Cover ind-g still 4. Lot ind-e still 4, lot ind-g still 3. cityLots / skyline / dress hashes unchanged, as expected.

## SHAs

`SHA256SUMS` lists **10 files plus the 83 GLBs**. `SHA256SUMS` itself is not listed. `GROK_PROMPT.txt` and this release note are not in it. The Grok project CSV is not in the upload set. 2780 is not in SUMS.

| File | sha256 |
|---|---|
| `safe.diff` | `3790da9413a205ccf6be76f90d7f6a1ca00ef421491bf76963d33c846c1edb36` |
| `MERGE_INSTRUCTIONS.md` | `387dd8cb8422143ab13c393b722b0a795680846ea24c57f2c939acdb8544c9bf` |
| `READBACK.md` | `9f6f5dda2d54de9ef0db152f0066f961d031bdd56ac85caa9213629da74a33ba` |
| `partA.sh` | `d083b0e9e20e1f2e0a5fcd5cae050a92951e381b5e0d7260acd51936fd9d1046` |
| `partB.sh` | `869618105a4a9c6257bc80fe2edcc4db71280daaca9fcad1d5f912e4a10b6cce` |
| `readback_lib.py` | `a74fe23b91c0ea571f20a5b644eb7d0326d8fc8e349153eedf304fd9394c32af` |
| `probe.mjs` | `f5123b0c7f5084d1ab64d4b9f8c89b785a0419e3946c683427864d0cec76e964` |
| `prove_readback.sh` | `c8b150724922e71a827b1064bdbc41407497a7b8ae52af24a30ff286a85ff05f` |
| `wcd-rc7-diner-mall.test.mjs` | `5fbdbe1b7d921c86d1d66cf8417dc43730d4e75072b47ec78705cc083774676b` |
| `manifest.csv` | `82fc807228e65947179d71dfcc2bf8dccd9048f405345b89c933fbda029c66d0` (unchanged from v2; 2780 still held) |
| `GROK_PROMPT.txt` (not in SUMS) | `a2072d6ba2fd89920360b34cb75bf1f0622a44a0fd89e6044aae7c27cad2a10a` |
| `art_rename/art_rename.diff` (supporting; not in SUMS) | `8de36ae06e3d5e89981de46aaf9922dafb427c94047470040b8d61b07585e115` |

v2 `safe.diff` (untouched): `c6b550e5ceaabe106ade9ad9f7afcaef8036d6d6a9474c0292ffa610f8a88c33`.
v1 `safe.diff` (untouched): `43dd5470d0c3c985999acbd2790cd575e2194e2a84707733eceebab73bdaa45f`.

Upload size unchanged: 83 LOD0 GLBs, **22,040,840 bytes** with parks files on disk; 58 GLBs, **15,586,988 bytes** without parks. No WCD-2780.glb.

## Everything else (unchanged from v2)

- `EXPECTED_STACK` defaults to Act I, affinity, Act II, hall-cam, later-gates. Part A accepts only `rc7-later-gates` and requires every marker (AND). `affinity.ts` is not a marker. Hall-cam may still drop from that one list if it does not ship first.
- 2774 on block (−1, −1), north face, front (−43.56, −55.44), yaw π, origin (−43.56, −53.37), setback once. Hood **north-7, Park West** from `hudHoodAt` (`neighborhoods.ts` L244–247). Fulton Market stays. Scene n=221 / s292=220, no runtime binding. Grok CSV is still the user's edit (`Shop_diner_north_center` → `Shop_diner_southport`, `North-10;` → `North-7;` on L2775).
- `PARKS_SAMPLE_ON = false`. `HOTDOG_2780_SLOT.sha256` is still `null`. The touched-up LOD0 at `fix_2780/WCD-2780.glb` (`5d23141c90f07bf4151048c7006d1cc0862fb01950f2372e8cd861cfbf98a103`) is recorded in the v2/v3 manifest slot and is **not** shipped. The one-line fill and the SUMS entry are in the v2 note; Part B still refuses any `WCD-2780.glb`.
- 2777 0.15 m overhang accepted. GPU estimates unchanged (48 MiB for 2774+2776+2777 at 1024 until PF measures).
- Package tests: **22** (21 from v2 plus the ind-e/ind-g cover test). Expected suite total after merge: **PRE_TOTAL + 22**.

## v2 s4 full-suite result (later-gates + hall-cam + diner-mall v2)

The v2 run left going at 4:21 PM CT finished at 4:32 PM CT (America/Chicago). **892 tests, 884 pass, 8 fail.** The eight failures are the same local grok-pwa-plugin / og:image tests as on s1–s3, not diner-mall or hall-cam or later-gates:

- platform chrome overwrites share-card metas and always sets og:title
- published grok.me slug is still a title fallback
- emits og:image for a public host and prefers a custom card
- placeholder og:image appends site.color when it is 6-digit hex
- document title entities are not double-escaped on og:title
- injects into documents with no head element
- streaming injector matches `</HEAD>` case-insensitively
- uses the app name in the injected title tag

Implied PRE_TOTAL on that predecessor: 871 (= 892 − 21). tsc=0, vite build=0, apply rc=0, H1 20 asserts, 83 kit GLBs, no 2780.

## Verification (v3)

All times America/Chicago, Saturday Dec 5, 2026. v1 and v2 `safe.diff` hashes unchanged. The Grok project CSV was not touched.

**prove_readback:** `PROVE_PASS=34 PROVE_FAIL=0`. GM1–GM7 all STOP. `A_latergates_full` and `B_latergates` READY (H1_EXPECT=20, B5 22/22). New plant `B_ind_e_present` STOP. All other A/B plants STOP, including `B_2780_present` and `B_parks_on`.

**Compatibility stacks** (apply rc=0, fuzz 0, 0 FAILED, no WCD-2780.glb). tsc=0 and vite build=0 on s1, s2, s3, and s4. Suite failures are the same 8 local og:image / grok-pwa-plugin tests; no new fails. Totals are PRE_TOTAL + 22:

| Stack | tests | pass | fail | implied PRE_TOTAL |
|---|---:|---:|---:|---:|
| s1 Act I + diner-mall | 796 | 788 | 8 | 774 |
| s2 + affinity | 808 | 800 | 8 | 786 |
| s3 + Act II | 852 | 844 | 8 | 830 |
| s4 later-gates + hall-cam + diner-mall | 893 | 885 | 8 | 871 |

s4 apply rc=0, H1 20 asserts, 83 kit GLBs. The new “ind-e cover shell at the mall front is dropped; ind-g remains” test passed on s4 (20 ms).

**hall-cam v4 coexistence** (both orders, Act I / +affinity / +Act II): all 12 applies rc=0 fuzz 0, all 6 tsc=0, 0 src-file differences between orders.

**later-gates coexistence** (both orders on Act II; hall-cam ↔ diner-mall on the later-gates tree): all applies rc=0 fuzz 0, tsc=0, 0 src-file differences between orders.

SHA256SUMS verifies (93 lines: 10 files plus 83 GLBs; no 2780). Nothing uploaded or published.
