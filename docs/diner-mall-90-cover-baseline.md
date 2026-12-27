# Diner-mall — 153-cover (Gabriel approval 12, 2026-12-27; was 90-cover baseline)

Accepted baseline for the GitHub tree (`Mightiest-G/windy-city-dreams`), Dec 25, 2026 review round:

- `hoodCover()` = **153 places / 153 boxes**, asserted in `scripts/wcd-rc7-diner-mall.test.mjs` and `scripts/approvals8-12.test.mjs`.
- The diner-mall v3 package's readback numbers (hoodCover 154 → 153, cover ind-e 3 → 2,
  ind-g 4) were measured on the Grok rc7-later-gates stack tree. That stack is **not ported
  here**: `shops.ts` is a stub, there is no `hudHoodAt`/`HOME_PAD`, and hood pins use this
  tree's layout. `prove_readback.sh` needs those stack trees and cannot run here.
- In this tree there is no ind-e/ind-g cover at the mall front, so the mall-front drop
  filter in `city-kits.ts` is wired but currently a no-op; cover ind-e = 1, ind-g = 2.
- South-16 (Park Boulevard) pin moved east of the WCD-2776 mall footprint to
  (146.52, 129.37); the full hood-pin assertion runs unskipped.
- GLB measurement tests in the diner-mall suite **skip** (4) on a fresh clone without
  local GLBs (`WCD_GLB_DIR` / production folder); 22/22 only with local GLBs present.
  Report them as skipped, not passed.

Porting rc7-later-gates (to reach the 153-cover layout) is a separate decision, not part
of diner-mall v3 clearance in this tree.
