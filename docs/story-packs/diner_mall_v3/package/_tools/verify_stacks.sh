#!/usr/bin/env bash
# tsc + vite build + node --test suite on each stack; logs to _stacks/.
set -uo pipefail
G=/workspace/diner_mall_grok_v3; STK=/workspace/diner_mall_v3_stk
: > $G/_stacks/summary.log
for s in s1 s2 s3; do
  cd $STK/$s
  npx tsc --noEmit > $G/_stacks/${s}_tsc.log 2>&1; echo "$s TSC=$?" | tee -a $G/_stacks/summary.log
  rm -rf dist; npx vite build > $G/_stacks/${s}_build.log 2>&1; echo "$s BUILD=$?" | tee -a $G/_stacks/summary.log
  node --test 'scripts/**/*.test.mjs' > $G/_stacks/${s}_suite.log 2>&1; echo "$s SUITE rc=$? $(grep -E '^ℹ (tests|pass|fail) ' $G/_stacks/${s}_suite.log | tr '\n' ' ')" | tee -a $G/_stacks/summary.log
done
echo DONE >> $G/_stacks/summary.log
