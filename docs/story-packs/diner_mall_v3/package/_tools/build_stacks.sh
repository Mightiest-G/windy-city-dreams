#!/usr/bin/env bash
# Build the three stacks: s1 = Act I + diner-mall, s2 = Act I + affinity + diner-mall, s3 = Act I + affinity + Act II + diner-mall.
# These are compatibility trees (Part A would STOP on them because later-gates is the required predecessor).
set -uo pipefail
G=/workspace/diner_mall_grok_v3; PRE=/workspace/diner_mall_pre; STK=/workspace/diner_mall_v3_stk
AFF=/workspace/affinity_raw_grok/safe.diff; A2=/workspace/act2_v11a_grok/safe.diff; MINE=$G/safe.diff
mkdir -p "$G/_stacks"
mk() {
  rm -rf "$STK/$1"; mkdir -p "$STK/$1"
  (cd "$PRE" && tar cf - --exclude=./node_modules --exclude=./dist .) | (cd "$STK/$1" && tar xf -)
  ln -sfn /workspace/wcd-rc7-check/node_modules "$STK/$1/node_modules"
}
gl() { mkdir -p "$STK/$1/public/models"; cp -a /workspace/diner_mall_v3_sim/public/models/storefronts /workspace/diner_mall_v3_sim/public/models/diner /workspace/diner_mall_v3_sim/public/models/parks "$STK/$1/public/models/";
  rm -f "$STK/$1/public/models"/*/*/WCD-2780.glb "$STK/$1/public/models"/*/WCD-2780.glb
}
for s in s1 s2 s3; do
  mk $s; cd "$STK/$s"; tag=rc7-act1-v42b
  if [ $s != s1 ]; then patch -p1 --no-backup-if-mismatch < $AFF > $G/_stacks/${s}_aff.log 2>&1; echo "$s aff rc=$?"; python3 $G/_tools/h1.py $tag rc7-affinity-raw; tag=rc7-affinity-raw; fi
  if [ $s = s3 ]; then patch -p1 --no-backup-if-mismatch < $A2 > $G/_stacks/${s}_act2.log 2>&1; echo "$s act2 rc=$?"; python3 $G/_tools/h1.py $tag rc7-act2-v11a; tag=rc7-act2-v11a; fi
  patch -p1 --no-backup-if-mismatch < $MINE > $G/_stacks/${s}_apply.log 2>&1; echo "$s mine rc=$? (fuzz/offset: $(grep -c -E 'fuzz|offset' $G/_stacks/${s}_apply.log), FAILED: $(grep -c FAILED $G/_stacks/${s}_apply.log))"
  python3 $G/_tools/h1.py $tag rc7-diner-mall; gl $s
  echo "$s 2780 in tree: $(find $STK/$s/public/models -name 'WCD-2780.glb' | wc -l)  glb=$(find $STK/$s/public/models -name '*.glb' | wc -l)"
done
