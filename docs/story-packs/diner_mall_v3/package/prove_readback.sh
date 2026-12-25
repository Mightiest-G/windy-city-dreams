#!/usr/bin/env bash
# Prove Part A / Part B on correct trees and on planted-bad trees (one plant per check).
# Includes Game Master's seven v1 plants (diner_mall_review.md, Dec 5, 4:11 PM CT), each of which must STOP.
# Does not edit the live sim trees: every run uses its own copy under a private temp dir.
# Usage: bash prove_readback.sh
# Optional roots: ACT1_ROOT, AFF_ROOT, ACT2_ROOT, HALL_ONLY_ROOT (Act I + hall-cam only), LATER_ROOT (full stack)
set -uo pipefail
PKG="$(cd "$(dirname "$0")" && pwd)"; export PKG
ACT1="${ACT1_ROOT:-/workspace/diner_mall_pre}"
AFF="${AFF_ROOT:-/workspace/diner_mall_stk/p2}"
ACT2="${ACT2_ROOT:-/workspace/diner_mall_stk/p3}"
HALL_ONLY="${HALL_ONLY_ROOT:-/workspace/diner_mall_stk/ph}"
LATER="${LATER_ROOT:-}"
if [ -z "$LATER" ] && [ -f /workspace/later_gates_grok/safe.diff ] && [ -d /workspace/diner_mall_v3_stk/later_full ]; then
  LATER=/workspace/diner_mall_v3_stk/later_full
fi
OUT=$(mktemp -d /tmp/dm_v2_prove.XXXXXX)
export DINER_MALL_SNAP_DIR="$OUT/snaps"; mkdir -p "$DINER_MALL_SNAP_DIR"
PASS=0; FAIL=0
echo "PROVE_OUT=$OUT"

report() {
  local name="$1" file="$2" expect="$3" got=STOP
  if [ ! -s "$file" ]; then echo "FAIL $name: empty or missing output"; FAIL=$((FAIL+1)); return; fi
  grep -q '^READY$' "$file" && got=READY
  grep -q '^STOP_TOTAL=' "$file" && got=STOP
  if grep -q '^READY$' "$file" && { grep -q '^STOP:' "$file" || grep -q '^STOP_TOTAL=' "$file"; }; then echo "FAIL $name: READY printed with a STOP"; FAIL=$((FAIL+1)); return; fi
  if [ "$got" != "$expect" ]; then echo "FAIL $name: expected $expect, got $got (see $file)"; FAIL=$((FAIL+1)); return; fi
  if [ "$expect" = STOP ] && ! grep -q '^STOP:' "$file"; then echo "FAIL $name: STOP_TOTAL without a STOP: line"; FAIL=$((FAIL+1)); return; fi
  echo "OK   $name (got $expect)"; PASS=$((PASS+1))
}

copy_tree() {
  local s="$1" d="$2"; rm -rf "$d"; mkdir -p "$d/public/models"
  cp -a "$s/src" "$s/scripts" "$s/package.json" "$d/"
  ln -s "$(cd "$s" && pwd)/node_modules" "$d/node_modules" 2>/dev/null || ln -s /workspace/wcd-rc7-check/node_modules "$d/node_modules"
}

H1() {
  ( cd "$1" && sed -i "s/export const BUILD_TAG = \"$2\";/export const BUILD_TAG = \"$3\";/" src/game/build.ts && sed -i "s/assert.equal(BUILD_TAG, \"$2\")/assert.equal(BUILD_TAG, \"$3\")/" scripts/*.mjs )
}
apply_pkg() {
  ( cd "$1" && patch -p1 -s --no-backup-if-mismatch < "$PKG/safe.diff" ) || echo "APPLY FAILED in $1"
  cp -a "$PKG/public/models/." "$1/public/models/"
  H1 "$1" "$2" rc7-diner-mall
}

runA() { bash "$PKG/partA.sh" "$2" > "$OUT/$1.txt" 2>&1 || true; report "$1" "$OUT/$1.txt" "$3"; }
runB() { bash "$PKG/partB.sh" "$2" > "$OUT/$1.txt" 2>&1 || true; report "$1" "$OUT/$1.txt" "$3"; }

echo "==== Game Master v1 plants (each must STOP) ===="
# GM1: Act-I-only tree (tag rc7-act1-v42b, no affinity package)
d="$OUT/gm1"; copy_tree "$ACT1" "$d"; runA GM1_act1_only "$d" STOP

# GM2: Hall-cam tree (Act I + hall-cam, no affinity, no Act II)
if [ -d "$HALL_ONLY/src" ]; then
  d="$OUT/gm2"; copy_tree "$HALL_ONLY" "$d"; runA GM2_hallcam_only "$d" STOP
else
  echo "FAIL GM2_hallcam_only: HALL_ONLY_ROOT $HALL_ONLY is missing"; FAIL=$((FAIL+1))
fi

# GM3: Act II tree with wcd-affinity-raw.test.mjs deleted
d="$OUT/gm3"; copy_tree "$ACT2" "$d"; rm -f "$d/scripts/wcd-affinity-raw.test.mjs"; runA GM3_act2_aff_test_deleted "$d" STOP

# GM4: Affinity tree with wcd-affinity-raw.test.mjs deleted
d="$OUT/gm4"; copy_tree "$AFF" "$d"; rm -f "$d/scripts/wcd-affinity-raw.test.mjs"; runA GM4_aff_test_deleted "$d" STOP

# GM5: Act II tree with act2-v11a.ts deleted (test left)
d="$OUT/gm5"; copy_tree "$ACT2" "$d"; rm -f "$d/src/game/act2-v11a.ts"; runA GM5_act2_ts_deleted "$d" STOP

# GM6: Act II tree with the Act II test deleted (.ts left)
d="$OUT/gm6"; copy_tree "$ACT2" "$d"; rm -f "$d/scripts/wcd-rc7-act2-v11a.test.mjs"; runA GM6_act2_test_deleted "$d" STOP

# GM7: Act II tree with both Act II files deleted
d="$OUT/gm7"; copy_tree "$ACT2" "$d"; rm -f "$d/src/game/act2-v11a.ts" "$d/scripts/wcd-rc7-act2-v11a.test.mjs"; runA GM7_act2_both_deleted "$d" STOP

echo "==== Other Part A plants ===="
plantA() { local n="$1"; shift; local d="$OUT/p_$n"; copy_tree "$ACT1" "$d"; ( cd "$d"; "$@" ); runA "$n" "$d" STOP; }
plantA A1_tag sed -i 's/rc7-act1-v42b/rc7-planted-tag/' src/game/build.ts
plantA A1_porch1 sed -i 's/export const BUILD_TAG = ".*";/export const BUILD_TAG = "rc7-porch1";/' src/game/build.ts
plantA A2_applied_file bash -c 'echo "export const X = 1;" > src/game/storefront-assets.ts'
plantA A2_applied_glb bash -c 'mkdir -p public/models/parks && echo x > public/models/parks/WCD-2917.glb'
plantA A2_2776_named bash -c 'echo "// WCD-2776" >> src/game/dress.ts'
plantA A3_anchor sed -i 's/usedHero.size !== 45/usedHero.size !== 46/' src/game/city-kits.ts
plantA A5_dry bash -c 'python3 - << PY
from pathlib import Path
t=Path("src/game/city-kits.ts").read_text()
t=t.replace("usedHero.size !== 45", "usedHero.size !== 45 /* planted */", 1)
Path("src/game/city-kits.ts").write_text(t)
PY'
plantA A6_scale sed -i 's/GRID_SCALE = 1.98/GRID_SCALE = 2.0/' src/game/city.ts
plantA A_crash_utf8 bash -c 'printf "\n// invalid utf8: \xff\n" >> src/game/city-kits.ts'
# later-gates tag on an Act I tree (missing every later marker)
plantA A_latergates_missing_earlier bash -c 'sed -i "s/export const BUILD_TAG = \".*\";/export const BUILD_TAG = \"rc7-later-gates\";/" src/game/build.ts'
# later-gates tag on a full Act II tree still missing hall-cam and later-gates markers
d="$OUT/p_later_on_act2"; copy_tree "$ACT2" "$d"
sed -i 's/export const BUILD_TAG = ".*";/export const BUILD_TAG = "rc7-later-gates";/' "$d/src/game/build.ts"
runA A_latergates_on_act2_missing_later "$d" STOP

echo "==== Part A on a fully stacked tree (READY only if later-gates is present) ===="
if [ -n "$LATER" ] && [ -d "$LATER/src" ]; then
  d="$OUT/t_later"; copy_tree "$LATER" "$d"; runA A_latergates_full "$d" READY
else
  echo "NOTE: later-gates package is not available; no READY Part A tree in this run (PENDING)"
fi

echo "==== Part B on a fully stacked applied tree ===="
if [ -n "$LATER" ] && [ -d "$LATER/src" ]; then
  d="$OUT/b_later"; copy_tree "$LATER" "$d"
  bash "$PKG/partA.sh" "$d" > "$OUT/preA_later.txt" 2>&1 || echo "NOTE: Part A not READY for later stack"
  apply_pkg "$d" rc7-later-gates
  runB B_latergates "$d" READY
else
  echo "NOTE: later-gates package is not available; Part B READY on the full stack is PENDING"
fi

echo "==== Part B plants (apply on Act II tree, then one fault; each must STOP) ===="
# Part B plants do not need Part A READY (Act II is not the predecessor tag).
# Write a Part A-style forbidden-file snapshot before apply so B3 can compare
# (Part A itself would STOP at A1 on these trees and would not record A4).
write_snap() {
  local d; d=$(cd "$1" && pwd)
  local key; key=$(printf '%s' "$d" | sha256sum | cut -c1-12)
  ( cd "$d" && PYTHONPATH="$PKG${PYTHONPATH:+:$PYTHONPATH}" python3 -c "
from readback_lib import snapshot_lines
open(\"$DINER_MALL_SNAP_DIR/dm_snap_${key}.shas\", \"w\", encoding=\"utf-8\").write(\"\\n\".join(snapshot_lines()) + \"\\n\")
" )
}
mkB_act2() {
  local n="$1"; local d="$OUT/b_$n"
  copy_tree "$ACT2" "$d"
  write_snap "$d"
  apply_pkg "$d" rc7-act2-v11a
  echo "$d"
}
plantB() {
  local n="$1"; shift
  local d="$OUT/b_$n"
  copy_tree "$ACT2" "$d"
  write_snap "$d"
  apply_pkg "$d" rc7-act2-v11a
  ( cd "$d"; "$@" )
  runB "$n" "$d" STOP
}
plantB B_tag sed -i 's/rc7-diner-mall/rc7-wrong/' src/game/build.ts
plantB B_missing_rename sed -i 's/Interior_diner_southport_pie_case/Interior_diner_northcenter_pie_case/' src/game/storefront-assets.ts
plantB B_wrong_yaw sed -i 's/yaw: facade.yaw, scale: 1, y: 0 };/yaw: 0, scale: 1, y: 0 };/' src/game/city-kits.ts
plantB B_origin_at_front sed -i 's/const back = MALL_ENTRY.depth \/ 2;/const back = 0;/' src/game/city-kits.ts
plantB B_industrial_left bash -c 'python3 - << "PY"
from pathlib import Path
p=Path("src/game/city-kits.ts"); t=p.read_text()
a="push(groups, MALL_ENTRY.url, mallOnLot(facade));\n      return;"
assert t.count(a)==1, t.count(a)
p.write_text(t.replace(a,"push(groups, MALL_ENTRY.url, mallOnLot(facade));"))
PY'
plantB B_2780_present bash -c 'cp /workspace/diner_mall_sim/public/models/storefronts/WCD-2780.glb public/models/storefronts/WCD-2780.glb'
plantB B_parks_on sed -i 's/export const PARKS_SAMPLE_ON = false;/export const PARKS_SAMPLE_ON = true;/' src/game/storefront-assets.ts
plantB B_2774_origin_double bash -c 'python3 - << "PY"
from pathlib import Path
p=Path("src/game/storefront-assets.ts"); t=p.read_text()
old="return originFor(a, { x: DINER_2774.front.x, z: DINER_2774.front.z, yaw: DINER_2774.yaw });"
new="const o = originFor(a, { x: DINER_2774.front.x, z: DINER_2774.front.z, yaw: DINER_2774.yaw }); return { ...o, z: o.z + 2.07 };"
assert t.count(old)==1
p.write_text(t.replace(old,new))
PY'
plantB B_2774_missing bash -c 'python3 - << "PY"
from pathlib import Path
p=Path("src/game/city-kits.ts"); t=p.read_text()
t=t.replace("push(groups, asset.url, { x: at.x, z: at.z, yaw: at.yaw, scale: 1, y: at.y });","// planted: diner not placed",1)
p.write_text(t)
PY'
plantB B_glb_missing rm public/models/diner/WCD-1970.glb
plantB B_lod1_extra bash -c 'cp public/models/storefronts/WCD-2757.glb public/models/storefronts/WCD-2757_LOD1.glb'
plantB B_forbidden_city bash -c 'echo "// planted" >> src/game/city.ts'
plantB B_ind_e_present sed -i "s/dropCoverAtMallFront(file, box)/false/" src/game/city-kits.ts
plantB B_crash_utf8 bash -c 'printf "\n// invalid utf8: \xff\n" >> scripts/house-rig.mjs'

echo
echo "PROVE_OUT=$OUT"
echo "PROVE_PASS=$PASS PROVE_FAIL=$FAIL"
[ "$FAIL" -gt 0 ] && exit 1
exit 0
