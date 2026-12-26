# WCD Bundle 2: shifted facade IDs, alternates re-check, tangent test (Assets Dev, Dec 12, 2026)

Windy City Dreams only. Read-only on all assets; nothing moved, renamed, archived or deleted. Renders were done in /tmp and deleted.
Companion file: bundle2_keepers.tsv (95 rows: 45 alternate IDs keyed by file ID, plus the 50 true IDs 0318-0367 keyed by TRUE ID).

## (a) Shifted range 0318-0366: a clean +1 offset
File WCD-N.glb holds the asset planned for ID N+1, for every N from 0318 to 0366 (49 files). Evidence:
- Actual size matches plan size of ID N+1 for all 49 files; none of the size-unique files matches plan N. Size-unique matches: 31 of 49 (doors 1.4x0.4x3.1, glass doors, bays, arched pairs, cornices, entry stairs, bungalow 8x8x6, threeflat 8x9x12, courtyard 8x10x12). The other 19 share a size with the neighbour type (8x8x9 twoflat/storefront/tavern, 8x8x8 industrial/plain box, 8x8x12 corner L/R).
- Renders confirm the type: e.g. WCD-0322 is a wooden transom door, 0323 a glass shop door, 0324 a bay window, 0325 an arched window pair, 0326 a cornice, 0327 entry stairs, 0328/0344/0360 a two-flat with stoop, 0329/0345/0361 a storefront, 0330/0346/0362 an industrial block, 0331/0347/0363 a bungalow, 0332/0348/0364 a plain box.
- The pattern repeats every 16 IDs (the plan's cycle length), so 0318-0366 is three full cycles plus one.
- Starts at 0318 (0317 and earlier hold their own plan content; 0290-0317 all match their own ID).
- Ends at 0366: file 0367 holds its own content (cream-yellow courtyard_wing, plan NearWest) and 0368-0372 and 0373-0471 match their own IDs (no other shifted range: a size check of all 738 base IDs against the plan found nothing else offset; the remaining mismatches are the placeholders 21, 46, 1043, 1047, 2800, 2802, 2805, 2810, 2813, 2821, 2822, 2826, 2828, 2832, 2833, 2835).
- Net effect: the content for true ID 0318 (threeflat_greystone_8m_FarSoutheast, 8x9x12) is NOT in the bundle. Two courtyard files exist for ID 0367 (file 0366 red brick, file 0367 cream-yellow); file 0367 is the NearWest one.
- BT's "14 files have X and Z swapped" is an artefact of the shift: after correcting the ID, every one of those files matches its true plan size exactly (no yaw needed). 1043 is a 14 m round curve (13.78 x 13.82), not swapped (its issue is height 3.67 vs 1.6 m and 1047 is 6.49 m deep vs 8 m).
- The corner_L_tall / corner_R_tall pieces are plain tall brick boxes with windows on all four sides, not L-shaped corners; L vs R cannot be told apart from geometry, so those assignments come from the sequence (neighbours on both sides are proven).

### Rename procedure (not done; for the user/BT)
Rename in DESCENDING order to avoid collisions: WCD-0365 -> WCD-0366, 0364 -> 0365, ... 0318 -> 0319. Do the same for the textures if they are named per file (they are embedded in the GLBs). WCD-0366 (red courtyard) would collide with nothing after the shift moves it, but it duplicates ID 0367: keep it as spare, do not rename it to 0367. ID 0318 stays empty (regenerate 1 asset). Alternates: 0337-v1 and 0352-v1/0352 and 0361-v1/0361 belong to true IDs 0338, 0353 and 0362 (see below).

Table: file ID, plan name (plan size) of the file's own ID, actual file size (X x Z x Y m), TRUE ID of its content, true name. Hood suffixes do not affect geometry; the Tripo hood colours are not diagnostic.

| file | planned for that ID | actual | true ID | true name |
|---|---|---|---|---|
| 0317 | plain_box_8m_Southwest (8x8x8) | 7.99x8x8.01 | 0317 | plain_box_8m_Southwest |
| 0318 | threeflat_greystone_8m_FarSoutheast (8x9x12) | 8x10x11.99 | 0319 | courtyard_wing_8m_FarNorth |
| 0319 | courtyard_wing_8m_FarNorth (8x10x12) | 8x8.01x9.01 | 0320 | corner_tavern_8m_North |
| 0320 | corner_tavern_8m_North (8x8x9) | 8.01x8x12.01 | 0321 | corner_L_tall_West |
| 0321 | corner_L_tall_West (8x8x12) | 8x8x12 | 0322 | corner_R_tall_NearWest |
| 0322 | corner_R_tall_NearWest (8x8x12) | 1.4x0.4x3.1 | 0323 | door_wooden_transom_Northwest |
| 0323 | door_wooden_transom_Northwest (1.4x0.4x3.1) | 2.2x0.4x2.6 | 0324 | door_glass_sidelight_Central |
| 0324 | door_glass_sidelight_Central (2.2x0.4x2.6) | 2.6x0.8x2.4 | 0325 | window_bay_oriel_South |
| 0325 | window_bay_oriel_South (2.6x0.8x2.4) | 2.4x0.3x2 | 0326 | window_pair_arched_Southwest |
| 0326 | window_pair_arched_Southwest (2.4x0.3x2) | 2x0.6x0.8 | 0327 | cornice_L_FarSoutheast |
| 0327 | cornice_L_FarSoutheast (2x0.6x0.8) | 2.4x2.4x1.5 | 0328 | twoflat_entry_stairs_wide_FarNorth |
| 0328 | twoflat_entry_stairs_wide_FarNorth (2.4x2.4x1.5) | 8x8x9 | 0329 | twoflat_8m_Northwest |
| 0329 | twoflat_8m_Northwest (8x8x9) | 8x8.01x9 | 0330 | storefront_8m_Central |
| 0330 | storefront_8m_Central (8x8x9) | 8.01x8x8 | 0331 | industrial_edge_8m_South |
| 0331 | industrial_edge_8m_South (8x8x8) | 8.01x8.01x6 | 0332 | bungalow_row_8m_Southwest |
| 0332 | bungalow_row_8m_Southwest (8x8x6) | 8x8x8.01 | 0333 | plain_box_8m_FarSoutheast |
| 0333 | plain_box_8m_FarSoutheast (8x8x8) | 8x9x12 | 0334 | threeflat_greystone_8m_FarNorth |
| 0334 | threeflat_greystone_8m_FarNorth (8x9x12) | 8.02x9.99x12.01 | 0335 | courtyard_wing_8m_North |
| 0335 | courtyard_wing_8m_North (8x10x12) | 8x8x9 | 0336 | corner_tavern_8m_West |
| 0336 | corner_tavern_8m_West (8x8x9) | 8x8x12 | 0337 | corner_L_tall_NearWest |
| 0337 | corner_L_tall_NearWest (8x8x12) | 8.01x8x12.01 | 0338 | corner_R_tall_Northwest |
| 0338 | corner_R_tall_Northwest (8x8x12) | 1.4x0.4x3.1 | 0339 | door_wooden_transom_Central |
| 0339 | door_wooden_transom_Central (1.4x0.4x3.1) | 2.2x0.4x2.6 | 0340 | door_glass_sidelight_South |
| 0340 | door_glass_sidelight_South (2.2x0.4x2.6) | 2.6x0.8x2.4 | 0341 | window_bay_oriel_Southwest |
| 0341 | window_bay_oriel_Southwest (2.6x0.8x2.4) | 2.4x0.3x2 | 0342 | window_pair_arched_FarSoutheast |
| 0342 | window_pair_arched_FarSoutheast (2.4x0.3x2) | 2x0.6x0.8 | 0343 | cornice_L_FarNorth |
| 0343 | cornice_L_FarNorth (2x0.6x0.8) | 2.4x2.4x1.5 | 0344 | twoflat_entry_stairs_wide_North |
| 0344 | twoflat_entry_stairs_wide_North (2.4x2.4x1.5) | 8x8.01x8.99 | 0345 | twoflat_8m_Central |
| 0345 | twoflat_8m_Central (8x8x9) | 7.99x8x9.01 | 0346 | storefront_8m_South |
| 0346 | storefront_8m_South (8x8x9) | 8.01x8x7.99 | 0347 | industrial_edge_8m_Southwest |
| 0347 | industrial_edge_8m_Southwest (8x8x8) | 8x8.01x6.01 | 0348 | bungalow_row_8m_FarSoutheast |
| 0348 | bungalow_row_8m_FarSoutheast (8x8x6) | 8x8x8.01 | 0349 | plain_box_8m_FarNorth |
| 0349 | plain_box_8m_FarNorth (8x8x8) | 8.01x9x11.99 | 0350 | threeflat_greystone_8m_North |
| 0350 | threeflat_greystone_8m_North (8x9x12) | 8x10x12 | 0351 | courtyard_wing_8m_West |
| 0351 | courtyard_wing_8m_West (8x10x12) | 8x8.01x9.02 | 0352 | corner_tavern_8m_NearWest |
| 0352 | corner_tavern_8m_NearWest (8x8x9) | 8.01x8.01x12 | 0353 | corner_L_tall_Northwest |
| 0353 | corner_L_tall_Northwest (8x8x12) | 8x8x12 | 0354 | corner_R_tall_Central |
| 0354 | corner_R_tall_Central (8x8x12) | 1.4x0.4x3.1 | 0355 | door_wooden_transom_South |
| 0355 | door_wooden_transom_South (1.4x0.4x3.1) | 2.2x0.4x2.6 | 0356 | door_glass_sidelight_Southwest |
| 0356 | door_glass_sidelight_Southwest (2.2x0.4x2.6) | 2.6x0.8x2.4 | 0357 | window_bay_oriel_FarSoutheast |
| 0357 | window_bay_oriel_FarSoutheast (2.6x0.8x2.4) | 2.4x0.3x2 | 0358 | window_pair_arched_FarNorth |
| 0358 | window_pair_arched_FarNorth (2.4x0.3x2) | 2x0.6x0.8 | 0359 | cornice_L_North |
| 0359 | cornice_L_North (2x0.6x0.8) | 2.4x2.4x1.5 | 0360 | twoflat_entry_stairs_wide_West |
| 0360 | twoflat_entry_stairs_wide_West (2.4x2.4x1.5) | 8x8x9 | 0361 | twoflat_8m_South |
| 0361 | twoflat_8m_South (8x8x9) | 8x8x9 | 0362 | storefront_8m_Southwest |
| 0362 | storefront_8m_Southwest (8x8x9) | 8x8x8 | 0363 | industrial_edge_8m_FarSoutheast |
| 0363 | industrial_edge_8m_FarSoutheast (8x8x8) | 8x8x6 | 0364 | bungalow_row_8m_FarNorth |
| 0364 | bungalow_row_8m_FarNorth (8x8x6) | 8x8x8 | 0365 | plain_box_8m_North |
| 0365 | plain_box_8m_North (8x8x8) | 8x9x12 | 0366 | threeflat_greystone_8m_West |
| 0366 | threeflat_greystone_8m_West (8x9x12) | 8x9.99x12.01 | 0367 | courtyard_wing_8m_NearWest |
| 0367 | courtyard_wing_8m_NearWest (8x10x12) | 8x10x12 | 0367 | courtyard_wing_8m_NearWest |

## (b) Re-check of 0352, 0361, 0403, 0421
- 0352 (plain and -v1): both are 8x8x12 m. They are NOT the corner_tavern (8x8x9) planned for 0352. Both hold ID 0353 content (corner_L_tall, spec 8x8x12, so the "12 m vs 9 m" flag disappears: 12 m is correct for 0353). True 0352 (corner_tavern NearWest) is file WCD-0351. For true 0353 keep -v1 (three storeys as the plan says; plain has four); archive plain. Neither file is wrong in size.
- 0361 (plain and -v1): both are 8x8x9 m (NOT 12 m; only the 0352 pair is 12 m). Both are STOREFRONTS (shop windows at street level), so they hold ID 0362 (storefront_8m_Southwest). True 0361 (twoflat_8m_South) is file WCD-0360. Earlier choice of -v1 was based on the two-storey wording of 0361; with the corrected ID the better file for 0362 is the plain one (complete shopfront on all faces; -v1 has an awning slab and blank half-built side walls). Judgement call, close.
- 0403: outside the shifted range (0402 and 0404 match their own IDs). Plain is a rusted iron gate/grille between two brick piers, not a door; -v1 is the real wooden panelled door with glass transom. -v1 is the correct file (stronger reason than the smeared texture).
- 0421: outside the shifted range. Plain is a flat brick-framed window set with holes in the mesh (sky visible through the wall), not a bay. -v1 is the real squared bay in cream brick (NearWest). -v1 is the correct file.
- 0337 vs 0337-v1: both hold ID 0338 content (corner_R_tall box); near-equal, plain kept. True 0337 (corner_L_tall NearWest) is file WCD-0336.

## (c) Tangents: harmless in three.js
Game: React + three ^0.186.1 (react-three-fiber), models loaded with drei useGLTF/GLTFLoader, no material overrides, no computeTangents call anywhere in src (grep of /workspace/wcd-rc7-city-fix3/src; MeshStandardMaterial is used for the GLB materials by GLTFLoader and every heavy Tripo material has a normalTexture).
three.js behaviour (0.187 source, same as 0.186): vertexTangents = !!geometry.attributes.tangent && hasNormalMap, so provided tangents ARE used; the shader does normalize(vTangent), normalize(vBitangent) per fragment, so non-unit length is irrelevant, only a zero-length tangent could matter.
Full scan of all 283 Tripo-listed files (parsing every TANGENT accessor):
- 250 files have TANGENT; 234 are the validator-flagged files (184 facades/inserts + 50 vehicles); 33 facades have no tangent (three derives one).
- 9,770,552 tangents in the 234 files: 860 are zero-length (0.0088%, 1 to 14 per file, median about 6), and 0 are merely off-unit (every non-zero tangent is unit length within 1e-4). So the validator errors are all exact zero vectors. BT's "about 9% off-unit" was not reproduced.
- 196 tangents (0.002%) are more than ~78 degrees from perpendicular to the normal (|t.n| > 0.2): harmless skew.
- 815 triangles (of 8.5M) touch one zero tangent; 0 triangles have all three, so interpolation never yields a zero vector over a fragment area; only the exact vertex position is undefined.
- w is exactly +-1 everywhere.
Render test (three 0.187, headless Chrome with SwiftShader, 6 files with the most zero tangents: 0277, 0421, 0380, 1593, 1595, 0336; directional + hemisphere light): provided tangents vs MikkTSpace recomputed (three addon) are pixel identical on the full view (mean diff 0.00, max 1/255); the provided tangents are already MikkTSpace. A close-up on the first zero-tangent vertex of 3 files showed no black spot or shading artefact in provided, stripped or recomputed modes. Deleting the tangent attribute (three falls back to its screen-space derivative frame) changes about 0.01% to 2% of pixels by up to about 50-180/255 on edges and seams, so stripping is slightly worse, not better.
Caveat: SwiftShader, not a real GPU; a real GPU treats normalize(0) at the single vertex the same way (undefined at that point only).
Recommendation: HARMLESS, no action. Do not strip (it would lose Mikk-quality tangents and save only 16 bytes per vertex, about 0.65 MB per file). If a clean validator run is wanted, patch only the zero tangents (set to any unit vector perpendicular to the normal, w=1) with a gltf-transform script; no regeneration or re-export needed. The mesh-level artefacts to worry about are different: pivots, 2K textures and the 35-39k triangles.

## Other findings
- Degenerate faces (plain vehicles): 1569 has 2 zero-area triangles, 1574 has 4, 1575 has 1, 1586 has 4, 1573 has 0 exact (12 slivers) out of about 38.8k: negligible.
- 0421 plain has holes in the mesh (sky visible), another reason to take -v1.
- No files were written except bundle2_keepers.tsv and this notes file. /tmp renders deleted.
