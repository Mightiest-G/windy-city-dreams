#!/usr/bin/env bash
# later-gates coexistence with diner-mall v2, plus a full predecessor tree (later-gates + hall-cam).
set -uo pipefail
G=/workspace/diner_mall_grok_v3
LG=/workspace/later_gates_grok/safe.diff
HC=/workspace/hall_cam_fix_grok/safe.diff
STK=/workspace/diner_mall_v3_stk
PRE=/workspace/diner_mall_stk/p3          # Act II
LGSIM=/workspace/later_gates_sim
R=/tmp/co_later_v3
LOG=$G/_logs/coexist_later.log
rm -rf "$R"; mkdir -p "$R" "$STK" "$G/_logs"
exec > >(tee "$LOG") 2>&1

mk_light() {
  mkdir -p "$R/$1"
  cp -a "$2/src" "$2/scripts" "$2/package.json" /workspace/diner_mall_pre/tsconfig.json "$R/$1/"
  ln -sfn /workspace/wcd-rc7-check/node_modules "$R/$1/node_modules"
}
ap() {
  local dir="$1" diff="$2" name="$3"
  ( cd "$dir" && patch -p1 --no-backup-if-mismatch < "$diff" > "$R/${name}.log" 2>&1
    rc=$?
    echo "$name rc=$rc fuzz/offset=$(grep -c -E 'fuzz|offset' "$R/${name}.log") FAILED=$(grep -c FAILED "$R/${name}.log")"
    return $rc
  )
}

echo "==== both orders on Act II (p3) ===="
mk_light act2_dm_lg "$PRE"
ap "$R/act2_dm_lg" "$G/safe.diff" act2_dm1
ap "$R/act2_dm_lg" "$LG" act2_lg2
mk_light act2_lg_dm "$PRE"
ap "$R/act2_lg_dm" "$LG" act2_lg1
ap "$R/act2_lg_dm" "$G/safe.diff" act2_dm2
( cd "$R/act2_dm_lg" && npx tsc --noEmit > "$R/act2_dm_lg_tsc.log" 2>&1; echo "act2_dm_lg tsc=$?" )
( cd "$R/act2_lg_dm" && npx tsc --noEmit > "$R/act2_lg_dm_tsc.log" 2>&1; echo "act2_lg_dm tsc=$?" )
echo "act2 src-diff-vs-other-order=$(diff -rq "$R/act2_dm_lg/src" "$R/act2_lg_dm/src" | wc -l)"

echo "==== later_full = later_gates_sim + hall-cam (tag stays rc7-later-gates) ===="
rm -rf "$STK/later_full"
mkdir -p "$STK/later_full"
( cd "$LGSIM" && tar cf - --exclude=./node_modules --exclude=./dist . ) | ( cd "$STK/later_full" && tar xf - )
ln -sfn /workspace/wcd-rc7-check/node_modules "$STK/later_full/node_modules"
( cd "$STK/later_full" && patch -p1 --no-backup-if-mismatch < "$HC" > "$G/_logs/later_full_hallcam.log" 2>&1
  echo "later_full hall-cam rc=$? fuzz/offset=$(grep -c -E 'fuzz|offset' "$G/_logs/later_full_hallcam.log") FAILED=$(grep -c FAILED "$G/_logs/later_full_hallcam.log")" )
echo "later_full BUILD_TAG=$(rg -N 'export const BUILD_TAG' "$STK/later_full/src/game/build.ts")"
echo "later_full hall-cam test=$([ -f $STK/later_full/scripts/wcd-rc7-hall-cam.test.mjs ] && echo yes || echo NO)"
echo "later_full later-gates test=$([ -f $STK/later_full/scripts/wcd-rc7-later-gates.test.mjs ] && echo yes || echo NO)"

echo "==== both orders on later_gates_sim (already later-gates; add diner-mall only, and hall-cam+diner-mall) ===="
# diner-mall on later_gates_sim (no hall-cam) — code coexist; Part A would still STOP (missing hall-cam)
mk_light lgsim_dm "$LGSIM"
ap "$R/lgsim_dm" "$G/safe.diff" lgsim_dm
( cd "$R/lgsim_dm" && npx tsc --noEmit > "$R/lgsim_dm_tsc.log" 2>&1; echo "lgsim_dm tsc=$?" )

# diner-mall on later_full (hall-cam already applied after later-gates)
mk_light full_dm "$STK/later_full"
ap "$R/full_dm" "$G/safe.diff" full_dm
( cd "$R/full_dm" && npx tsc --noEmit > "$R/full_dm_tsc.log" 2>&1; echo "full_dm tsc=$?" )

# hall-cam then diner-mall vs diner-mall then hall-cam, on later_gates_sim
mk_light lg_hc_dm "$LGSIM"
ap "$R/lg_hc_dm" "$HC" lg_hc1
ap "$R/lg_hc_dm" "$G/safe.diff" lg_dm2
mk_light lg_dm_hc "$LGSIM"
ap "$R/lg_dm_hc" "$G/safe.diff" lg_dm1
ap "$R/lg_dm_hc" "$HC" lg_hc2
( cd "$R/lg_hc_dm" && npx tsc --noEmit > "$R/lg_hc_dm_tsc.log" 2>&1; echo "lg_hc_dm tsc=$?" )
( cd "$R/lg_dm_hc" && npx tsc --noEmit > "$R/lg_dm_hc_tsc.log" 2>&1; echo "lg_dm_hc tsc=$?" )
echo "lg+hc+dm src-diff-vs-other-order=$(diff -rq "$R/lg_hc_dm/src" "$R/lg_dm_hc/src" | wc -l)"

echo COEXIST_LATER_DONE
