#!/usr/bin/env bash
# Rebuild safe.diff from the pristine Act I copy (diner_mall_base) and the v3 working tree (diner_mall_v3_sim).
set -euo pipefail
B=/workspace/diner_mall_base; S=/workspace/diner_mall_v3_sim; OUT=/workspace/diner_mall_grok_v3/safe.diff
: > "$OUT"
for f in scripts/wcd-rc7-diner-mall.test.mjs src/game/city-kits.ts src/game/city-view.tsx src/game/optional-kit.ts src/game/storefront-assets.ts src/game/hood-design.ts; do
  a=$B/$f; al="a/$f"; if [ ! -f "$a" ]; then a=/dev/null; al=/dev/null; fi
  diff -u --label "$al" --label "b/$f" "$a" "$S/$f" >> "$OUT" || [ $? -eq 1 ]
done
wc -c "$OUT"; sha256sum "$OUT"
