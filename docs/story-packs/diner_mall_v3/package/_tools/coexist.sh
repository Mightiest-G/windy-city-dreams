#!/usr/bin/env bash
# hall-cam v4 coexistence with this diff, both orders, on Act I / +affinity / +Act II. Light trees (src, scripts, package.json).
set -uo pipefail
G=/workspace/diner_mall_grok_v3; HC=/workspace/hall_cam_fix_grok/safe.diff; STK=/workspace/diner_mall_stk; R=/tmp/co_v3; rm -rf $R; mkdir -p $R
mk() { mkdir -p $R/$1; cp -a $2/src $2/scripts $2/package.json /workspace/diner_mall_pre/tsconfig.json $R/$1/; ln -sfn /workspace/wcd-rc7-check/node_modules $R/$1/node_modules; }
ap() { ( cd $1; patch -p1 --no-backup-if-mismatch < $2 > $R/$3.log 2>&1; rc=$?; echo "$3 rc=$rc fuzz/offset=$(grep -c -E 'fuzz|offset' $R/$3.log) FAILED=$(grep -c FAILED $R/$3.log)" ); }
for base in act1:/workspace/diner_mall_pre aff:$STK/p2 act2:$STK/p3; do
  n=${base%%:*}; b=${base#*:}
  mk ${n}_mine_hc $b; ap $R/${n}_mine_hc $G/safe.diff ${n}_mine1; ap $R/${n}_mine_hc $HC ${n}_hc2
  mk ${n}_hc_mine $b; ap $R/${n}_hc_mine $HC ${n}_hc1; ap $R/${n}_hc_mine $G/safe.diff ${n}_mine2
  for t in mine_hc hc_mine; do
    other=$([ $t = mine_hc ] && echo hc_mine || echo mine_hc)
    ( cd $R/${n}_$t; npx tsc --noEmit > $R/${n}_${t}_tsc.log 2>&1; echo "${n}_$t tsc=$?  src-diff-vs-other-order=$(diff -rq src $R/${n}_${other}/src 2>/dev/null | wc -l)" )
  done
done
echo COEXIST_DONE
