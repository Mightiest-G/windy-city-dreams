#!/usr/bin/env bash
# SHA256SUMS: upload files only (GROK_PROMPT.txt and the release note are not in it).
# 10 files plus the 83 GLBs; SHA256SUMS itself is not listed.
set -euo pipefail
cd /workspace/diner_mall_grok_v3
{ for f in safe.diff MERGE_INSTRUCTIONS.md READBACK.md partA.sh partB.sh readback_lib.py probe.mjs prove_readback.sh wcd-rc7-diner-mall.test.mjs manifest.csv; do sha256sum "$f"; done
  find public/models -name '*.glb' | LC_ALL=C sort | xargs sha256sum; } > SHA256SUMS
wc -l SHA256SUMS
# refuse 2780 in SUMS
if grep -q 2780 SHA256SUMS; then echo "FAIL: 2780 in SHA256SUMS"; exit 1; fi
echo "GROK_PROMPT.txt $(sha256sum GROK_PROMPT.txt)"
echo "art_rename.diff $(sha256sum art_rename.diff 2>/dev/null || true)"
