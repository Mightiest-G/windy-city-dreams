# Questions for Grok — WCD asset pipeline spec reconciliation

Written 2026-11-17, after Grok's verdict on the 215-GLB bundle (too heavy, center-pivoted, spec mismatches live city code). Paste into the Grok WCD project. My spec numbers below are from WCD-Scaling-Spec.md (rc6 code); Grok's live code is the authority.

1. **Map scale:** My spec says map X/Z ±2250 m, CITY_STEP 43.56 m, block 23.76×23.76 m. You said the spec assumes a map 10× bigger. What are the live numbers — map extents, block pitch, block size?
2. **Lot width:** Spec says default lot 10 m (two-flat 10×8×9, greystone 10×9×12). What's the live lot width?
3. **Road widths:** Spec says arterial 18 / collector 11 / local 8 / alley 5 m curb-to-curb. What are the live widths, and sidewalk widths?
4. **Facade pivot:** Spec says bottom-center of the street face, door on +Z face. You found 208/215 center-pivoted, pushing facades ~4 m into the sidewalk. Confirm the exact anchor you need (front-bottom-center at ground level? Which axis faces the street, +Z?).
5. **Per-model budget:** Your rebuild came to 192 models / 316k tris / 103 MB with 1K textures. What are the hard caps per model — max tris for a facade, for a prop, for a road tile? One 1K texture per model, or a shared atlas?
6. **Coordinates:** Y-up, meters, 1 unit = 1 m — still right? Which way should a facade face in file space (+Z?)?
7. **Missing IDs:** 215 in, 192 rebuilt. Which IDs were NOT rebuilt, and why for each — broken, duplicate, or dropped? Which ones need a fresh Tripo pass from me?
8. **The 4 rotated files:** Which IDs, and what was wrong with their rotation?
9. **Road tiles:** Spec says 20 m long, pivot at centerline. You found tiles up to 1 m short of planned size. What's the exact planned tile length in the live code?
10. **Delivery format going forward:** Do you want the next batches (0265+) delivered already light — baked 1K-texture shells at your budget — or raw Tripo models for you to rebake? Confirm the naming/ID convention for new files.
11. **0724's white blotches:** Are you handling that one, or should I fix it?

## After Grok answers
- Rewrite WCD-Scaling-Spec.md to the live numbers.
- Update the tripo_game_asset_production skill (budget, pivot, texture size) to match.
- Then resume batches 0265+ to the new spec.
