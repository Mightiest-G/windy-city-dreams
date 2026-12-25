#!/usr/bin/env bash
# rc7-diner-mall Part A. Run from the Windy City Dreams project root BEFORE applying anything.
# Usage: bash partA.sh [project-root]
# Judge the result by the READY / STOP_TOTAL text. Any STOP prints STOP_TOTAL and exits 1 with no READY. Any crash is a STOP.
set -uo pipefail
# EXPECTED_STACK lives in readback_lib.py (the one-line change if hall-cam or another
# predecessor drops out). Default: Act I, affinity, Act II, hall-cam, later-gates.
# Part A accepts ONLY the last tag in that list, and only when every stack marker is present.

SCRIPT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
LIB="$SCRIPT_DIR/readback_lib.py"
ROOT="${1:-.}"
cd "$ROOT" || { echo "STOP: cannot cd to $ROOT"; echo "STOP_TOTAL=1"; exit 1; }
ROOT=$(pwd)
for f in readback_lib.py probe.mjs safe.diff SHA256SUMS; do
  if [ ! -f "$SCRIPT_DIR/$f" ]; then echo "STOP: $f is not next to partA.sh ($SCRIPT_DIR)"; echo "STOP_TOTAL=1"; exit 1; fi
done
export PYTHONPATH="$SCRIPT_DIR${PYTHONPATH:+:$PYTHONPATH}"
KEY=$(printf '%s' "$ROOT" | sha256sum | cut -c1-12)
SNAP_DIR="${DINER_MALL_SNAP_DIR:-/tmp}"
SNAP_SHAS="$SNAP_DIR/dm_snap_$KEY.shas"
SNAP_JSON="$SNAP_DIR/dm_snap_$KEY.json"
B=src/game/build.ts
K=src/game/city-kits.ts
V=src/game/city-view.tsx
STOPS=0
pass() { echo "PASS: $*"; }
stop() { echo "STOP: $*"; STOPS=$((STOPS + 1)); }
py() { # name, then python source on stdin; any non-zero exit or traceback is a STOP
  local name="$1"; local src; src=$(cat)
  python3 -c "$src"
  local rc=$?
  if [ "$rc" -ne 0 ]; then stop "$name failed (exit $rc)"; fi
}

echo "== A0 upload set intact (sha256sum -c SHA256SUMS in the package folder)"
if (cd "$SCRIPT_DIR" && sha256sum -c --quiet SHA256SUMS); then pass "A0 every file in SHA256SUMS matches"; else stop "A0 SHA256SUMS does not verify; re-upload the package"; fi

echo "== A1 starting tag, lower-package markers, H1_EXPECT"
py A1 << 'PY'
import sys
from pathlib import Path
from readback_lib import EXPECTED_STACK, predecessor_tag, export_tag, markers, count_h1_asserts, missing_stack_markers
tag = export_tag("src/game/build.ts")
want = predecessor_tag()
print("EXPECTED_STACK=%s" % ", ".join("%s=%s" % pair for pair in EXPECTED_STACK))
print("PREDECESSOR_TAG=%s" % want)
print("PRE_TAG=%s" % tag)
if tag != want:
    print("STOP: PRE_TAG %r is not the fully stacked predecessor %s; diner-mall applies to nothing lower than that tree (EXPECTED_STACK in readback_lib.py)" % (tag, want)); sys.exit(1)
m = markers(Path("."))
print("markers: %s" % m)
miss = missing_stack_markers(m)
if miss:
    print("STOP: full-stack markers missing: %s (AND markers; affinity.ts is not a marker because it already exists in Act I)" % ", ".join(miss)); sys.exit(1)
n = count_h1_asserts("scripts", tag)
print("H1_EXPECT=%d (assert.equal(BUILD_TAG, \"%s\") occurrences in scripts/*.mjs; do not assume 18)" % (n, tag))
if n < 1:
    print("STOP: no BUILD_TAG assertion names the starting tag"); sys.exit(1)
print("PASS: A1 PRE_TAG %s accepted, markers consistent" % tag)
PY

echo "== A2 nothing of this package is on the tree yet"
for f in src/game/storefront-assets.ts src/game/optional-kit.ts scripts/wcd-rc7-diner-mall.test.mjs; do
  if [ -e "$f" ]; then stop "A2 $f already exists (a partial earlier apply? STOP and paste)"; else pass "A2 $f absent"; fi
done
N2776=$(grep -rIl 'WCD-2776' src 2>/dev/null | wc -l)
echo "files under src naming WCD-2776 = $N2776"
if [ "$N2776" = 0 ]; then pass "A2 no source file names WCD-2776"; else stop "A2 WCD-2776 already named in src ($N2776 files)"; fi
for d in storefronts diner parks; do
  c=$(ls public/models/$d 2>/dev/null | wc -l)
  if [ "$c" = 0 ]; then pass "A2 public/models/$d empty or absent"; else stop "A2 public/models/$d already holds $c files"; fi
done

echo "== A3 patch anchors (code only, comments skipped)"
py A3 << 'PY'
import sys
from readback_lib import count_code
want = [("src/game/city-kits.ts", "export function cityLots(", 1), ("src/game/city-kits.ts", "export function skylineLots(", 1),
        ("src/game/city-kits.ts", "export function lotBoxes(", 1), ("src/game/city-kits.ts", "usedHero.size !== 45", 1),
        ("src/game/city-view.tsx", "LOTS.map((lot)", 1), ("src/game/city-view.tsx", "SKY.map((lot)", 1)]
bad = 0
for f, needle, w in want:
    n = count_code(f, needle)
    print("%s %-30s count=%d (want %d)" % ("PASS:" if n == w else "STOP:", needle, n, w))
    bad += n != w
sys.exit(1 if bad else 0)
PY

echo "== A4 forbidden-file shas (recorded for Part B; this package must change none of them)"
py A4 << PY
import sys
from readback_lib import snapshot_lines
lines = snapshot_lines()
open("$SNAP_SHAS", "w", encoding="utf-8").write("\n".join(lines) + "\n")
print("\n".join(lines))
print("PASS: A4 recorded %d shas in $SNAP_SHAS" % len(lines))
PY

echo "== A5 patch -p1 --dry-run of safe.diff (nothing is written)"
if command -v patch >/dev/null 2>&1; then
  DRY=$(patch -p1 --dry-run --fuzz=0 --no-backup-if-mismatch < "$SCRIPT_DIR/safe.diff" 2>&1); rc=$?
  echo "$DRY"
  if [ $rc -ne 0 ] || echo "$DRY" | grep -q 'FAILED'; then stop "A5 safe.diff does not apply cleanly (rc=$rc); paste and wait, do not hand-merge"; else pass "A5 safe.diff dry-run applies (fuzz is refused; report any offset lines above)"; fi
else
  stop "A5 patch is not installed"
fi

echo "== A6 the lot, block (3, 3), and the industrial building (probe, runs the project's own src)"
if node "$SCRIPT_DIR/probe.mjs" pre "$SNAP_JSON"; then pass "A6 pre probe"; else stop "A6 pre probe failed"; fi

echo "== A7 suite baseline (record, do not skip)"
echo "Run: node --test 'scripts/**/*.test.mjs'   PRE_FAIL must be 48 on Grok (8 on the local sim, grok-pwa-plugin env). Record PRE_TOTAL; the expected total after the merge is PRE_TOTAL + 22."
pass "A7 recording rule stated (fill PRE_FAIL and PRE_TOTAL from the suite print)"

echo "== A8 planted-tag check (throwaway file; this tree is not edited)"
TMP=$(mktemp -d /tmp/dm_a8.XXXXXX)
printf 'export const BUILD_TAG = "rc7-planted-fail";\n' > "$TMP/build.ts"
py A8 << PY
import sys
from readback_lib import export_tag, predecessor_tag
p = export_tag("$TMP/build.ts"); live = export_tag("$B")
if p == predecessor_tag(): print("STOP: planted tag accepted as predecessor"); sys.exit(1)
if live == "rc7-planted-fail": print("STOP: live build.ts edited"); sys.exit(1)
print("PASS: A8 plant %s is refused by the A1 rule (live BUILD_TAG remains %s)" % (p, live))
PY
rm -rf "$TMP"

echo
if [ "$STOPS" -gt 0 ]; then
  echo "STOP_TOTAL=$STOPS"
  echo "Part A halted. Do not merge. Judge by this STOP_TOTAL / READY line, not by a pipeline's exit code."
  exit 1
fi
echo "READY"
exit 0
