# Windy City Dreams — Scaling Spec (for Tripo asset generation)

Extracted 2026-11-12 from the rc6 code zip (`WCD_code_rc6_bronzeville_grid_src.zip`, verified complete — 91 files, 1.02 MB uncompressed) and the asset lists (`WCD_Tripo_Chicago_3000_Full.txt/.csv`). All numbers verbatim from those files.

## World law
- Units: **meters, Y-up**. Origin at the Loop river bend. Size = X (width) × Z (depth) × Y (height).
- Map extents: X −2250 to +2250, Z −2250 to +2250. Full city ~22.5 km².
- **GRID_SCALE = 1.98** (city.ts). CITY_STEP = 22 × 1.98 = **43.56 m** (block pitch). CITY_LIMIT = 112 × 1.98 = **221.76 m**. BLOCK_HALF = 6 × 1.98 = 11.88 m → block **23.76 × 23.76 m**.
- Block heights (procedural): 5.3–10.5 m.
- Lake shore at 160 × 1.98 = **316.8 m** east.

## Reference character heights (game canon — the game auto-fits character models to these, so file-space size does NOT matter for characters)
- Alex **1.78 m**, Riley **1.57**, Lily **1.52**, Amber **1.63** (mesh pipeline used 1.65), Anya **1.68**, Jess **1.73**, Sarah **1.78**, Olivia **1.83**. Driver 1.62, Alexa 0.28, mirror 2.05, generic NPC 1.7 / 1.75.
- Game fits characters via `s = height / bboxHeight` (world.tsx Fitted). Tripo character files were ~0.98 m in file space.
- Hair allowance (added to height): alex 0.063, riley 0.048, amber 0.046, anya 0.03, jess 0.021, alex_late 0.042.
- Facing: alex/alex_late/amber/jess/sarah face +X in file; anya/lily/olivia/riley face −X; older *_alt.glb and peds/ face +Z.
- Riley's local GLB measures 2.0 units tall in file space (normalized) — the game scales it to 1.57 m.

## Camera (for judging scale in play tests)
- City follow: boom 7.4 m, height 3.6 m, aim 1.2 m. Bronzeville/outdoor walk: boom 6.2 m, height 2.5 m, aim 1.2 m. Indoor walk 3.7 m; indoor talk 5.8 m at 1.65 m. Dream 7.4 m / 3.2 m. Grid 8.6 m / 9.4 m. MIN_BOOM 1.2 m. Alex radius 0.34 m. ROOM_CAM height 2.4, aim 0.9, fov 52.

## Roads / sidewalks (the widths law)
- Arterial **18 m**, collector **11 m**, local **8 m**, alley **5 m** curb-to-curb.
- Sidewalks: arterial 2.5 m, collector 2.5 m, local 1.8 m, alley none.
- Lane spacing: 3.4 m per travel lane, 2.2 m curb buffers on the 18 m arterial.
- Tripo module sizes (X × Z × Y): arterial straight 18×20×0.3; collector straight 11×20×0.3; local straight 8×20×0.25; alley strip 5×20×0.2; arterial 4-way 18×18×0.3; local 4-way 8×8×0.25; diagonal 6-way 30×30×0.3; sidewalk straight 3×10×0.2; sidewalk corner 6×6×0.2; tree pit 3×3×0.25; parkway 5×10×0.25.
- Road tiles are 20 m long ("tiles evenly along the 22 m city step"). Pivot at centerline, Y = 0.
- In-game Quaternius pieces (scale 1, already metric): Street_4Lane 6×18 m, placed every 18 m at y 0.16; Sidewalk_Straight_3m 3 m, every 3 m at y 0.18; Street_4WayIntersection ±12.33 m at (0,0) y 0.17.

## Facades
- **Default lot width 10 m.** Two-flat 10×8×9 m. Three-flat greystone 10×9×12 m (bay projects 0.9 m past lot line). Bungalow-row 10×8×6 m. Courtyard wing 10×10×12 m. 16 m variants exist.
- Pivot at bottom center of street face; door on local +Z face; mass sits back inside the lot; back face flat.
- In-game facade shell footprint: 20.39 m wide × 16.04 m deep (city.ts facadeBox).
- Bronzeville parcels: 9 m wide (2.4 m drive + 6.6 m house).
- Height caps: Loop/Streeterville/Gold Coast 180 m; River North/Near North 90 m; North/West hubs 28 m + one 45 m accent; Far North lakefront 60 m; NW/SW/South supporting 12–16 m; Far South 10–14 m; Near West industrial 18 m warehouses, 40 m hospital towers.
- Kenney kits: KENNEY_SCALE = 5 (frozen). Lot fit: size.x×5 ≤ 9.4 m and size.z×5 ≤ 7.6 m. KIT_SIZE is in meters before lot scale.

## Elevated L
- Deck straight 16 m: 8×16×1.6. Deck straight 20 m: 8×20×1.6. Curve 45°: 14×14×1.6. Column single: 0.8×0.8×6. Column paired: 8×0.8×6. Side platform: 3×40×1. Station house brick: 10×8×6. Station stairs: 2×8×6. L car: 2.9×14.6×3.7. Third rail: 3×16×0.4. Platform canopy: 3×10×3.5. Crossover: 8×30×1.6.
- WakingWorld: env_el_straight 8 m wide, 16–20 m long, columns to 6 m clearance; columns on the sidewalk, not in the 18 m lanes.
- Green Line: rail-top 6.0 m / platform 7.1 m; island 4.57 m wide, 129.2 m historic platform length.
- Red Line station (code): 14.7 m wide × 162.66 m long; median 18 m wide × 166.4 m long.

## House rooms
- Stairs: 13 risers, 2.6 m rise, 0.24 m run; shaft 0.95 m wide; landing 0.95 m deep. Entry/living depth 4.85 m. Door openings 1.1–1.2 m. Capsule 1.83 m height / 0.30 m radius.

## Generation rules for new Tripo assets
- Generate at the exact metric sizes above (X×Z×Y, Y-up, 1 unit = 1 m). Force exact bounds in Blender after generation.
- Share materials; 3,000 unique meshes is fine, 3,000 unique materials is not.
- Poly targets from the list (e.g. road ~2,300 tris + 550-tri LOD1; facade ~5,800 tris + 1,450-tri LOD1). Textures 2048² PBR (roads/facades) or 1024² (sidewalks), on shared district atlas where noted.
- Characters stay a separate pipeline — everything in the 3,000 list is non-explicit environment/props.
- Cost: 30 credits/asset in the list's estimate; 90,000 total for 3,000 (112,500 with 25% retry buffer). **REAL cost (verified 2026-11-12 on Tripo, pimjpmaster Max plan): 65 credits per H3.1 Best Quality text-to-3D generation with 8K Texture on; H3.0 Fast & Balanced 50; H2.5 Legacy 50. 8K Texture off drops H3.1 to 55, H3.0 to 40.** So the list's 30-credit estimate is wrong — real cost for 3,000 at H3.1 = 195,000 credits. Balance 2026-11-12: **17,840 credits** (down from 19,535 on 2026-11-10; Max plan = 25,000/month). At 65 credits, 17,840 covers ~274 assets; at 50, ~356. **Monthly credits restore on the 17th of each month — next restore Nov 17, 2026** (fresh 25,000; current monthly credits expire 2026/11/17; 1,255 expired credits shown). Max plan is $540/year, current period ends 2027-10-16. **Recent generation quality: uniformly H3.1 Best Quality, 8K texture, PBR** — all 15 most recent assets (Nov 11 Creamy Chronicles tactical female models) carry the "8K·PBR·Tripo H3.1" badge; no H3.0/H2.5 in the recent set. Workspace defaults are H3.1 + 8K on.

## Sources
- `~/workspace/windy-city/scale-review/WCD_Tripo_Chicago_3000_Full.txt` (+ .csv, same sizes)
- `~/workspace/windy-city/scale-review/WCD_WakingWorld_Asset_Assignment.md`
- `~/workspace/windy-city/scale-review/wcd-code/` (rc6 zip): src/game/city.ts, city-ground.ts, city-kit-sizes.ts, city-kits.ts, camera.ts, bronzeville-stage.ts, world.tsx, WINDY_CITY_DREAMS.md
- `~/workspace/windy-city/scale-review/PROGRESS_bronzeville.md`, `PROGRESS_bronzeville_stations.md`, `REPORT_jiggle_cast.md`
