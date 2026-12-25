#!/usr/bin/env bash
# Southport rename proof: no northcenter / north_center / "North Center" left on the rows of WCD-1967..1985 and WCD-2774.
# Usage: bash rename_grep_proof.sh   (local art/tracking files; Windy City Dreams only)
set -uo pipefail
STOPS=0
# file:expected number of rows for the 20 IDs (the .md lists only 1967 and 2774; PLAN_bronzeville_act1 has the 19 interior rows)
FILES=(
  /workspace/handoff/WCD_Rebuilt_Asset_Bundle_2026-11-22/REMAINING_ASSETS.tsv:20
  /workspace/handoff/WCD_Rebuilt_Asset_Bundle_2026-11-22/REMAINING_ASSETS.md:2
  /workspace/repos/WindyCityDreams/docs/incoming_nov15/WCD_Tripo_Chicago_3000_Full.csv:20
  /workspace/repos/WindyCityDreams/art/PLAN_COVERAGE_NOV10.tsv:20
  /workspace/repos/WindyCityDreams/art/bronzeville/PLAN_bronzeville_act1.tsv:19
)
for spec in "${FILES[@]}"; do
  f="${spec%:*}"; want="${spec##*:}"
  [ -f "$f" ] || { echo "STOP: missing $f"; STOPS=$((STOPS+1)); continue; }
  rows=$(grep -E 'WCD-(19(6[7-9]|7[0-9]|8[0-5])|2774)\b' "$f" | wc -l)
  bad=$(grep -E 'WCD-(19(6[7-9]|7[0-9]|8[0-5])|2774)\b' "$f" | grep -i -E 'north[ _-]?center' | wc -l)
  sp=$(grep -E 'WCD-(19(6[7-9]|7[0-9]|8[0-5])|2774)\b' "$f" | grep -c -i 'southport')
  if [ "$bad" = 0 ] && [ "$rows" = "$want" ] && [ "$sp" = "$want" ]; then echo "PASS: $(basename "$f"): $rows rows for the 20 IDs, $sp say southport, 0 say northcenter"; else echo "STOP: $(basename "$f"): rows=$rows southport=$sp northcenter=$bad"; STOPS=$((STOPS+1)); fi
done
# the game source (outside the alias table in storefront-assets.ts)
for d in /workspace/diner_mall_sim/src; do
  n=$(grep -RIl -i -E 'northcenter|north_center' "$d" 2>/dev/null | grep -v 'storefront-assets.ts' | wc -l)
  if [ "$n" = 0 ]; then echo "PASS: game src: 0 files outside the alias table say northcenter / north_center"; else echo "STOP: game src: $n files"; STOPS=$((STOPS+1)); fi
done
echo "NOTE (not a STOP): 'North Center' still appears on other IDs: the Brown Line L rows (real neighbourhood) and the north-11 hood blurb ('North Center uses it'). They are not diner rows."
echo "STOP_TOTAL=$STOPS"
[ "$STOPS" = 0 ] && echo "RENAME PROOF OK" || echo "RENAME PROOF FAILED"
