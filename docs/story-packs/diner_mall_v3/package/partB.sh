#!/usr/bin/env bash
# rc7-diner-mall Part B. Run from the project root AFTER safe.diff, the GLB copy and the H1 BUILD_TAG bump.
# Usage: bash partB.sh [project-root]
# Judge the result by the READY / STOP_TOTAL text. Any STOP prints STOP_TOTAL and exits 1 with no READY. Any crash is a STOP.
set -uo pipefail
SCRIPT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
ROOT="${1:-.}"
cd "$ROOT" || { echo "STOP: cannot cd to $ROOT"; echo "STOP_TOTAL=1"; exit 1; }
ROOT=$(pwd)
for f in readback_lib.py probe.mjs SHA256SUMS; do
  if [ ! -f "$SCRIPT_DIR/$f" ]; then echo "STOP: $f is not next to partB.sh ($SCRIPT_DIR)"; echo "STOP_TOTAL=1"; exit 1; fi
done
export PYTHONPATH="$SCRIPT_DIR${PYTHONPATH:+:$PYTHONPATH}"
KEY=$(printf '%s' "$ROOT" | sha256sum | cut -c1-12)
SNAP_DIR="${DINER_MALL_SNAP_DIR:-/tmp}"
SNAP_SHAS="$SNAP_DIR/dm_snap_$KEY.shas"
SNAP_JSON="$SNAP_DIR/dm_snap_$KEY.json"
STOPS=0
pass() { echo "PASS: $*"; }
stop() { echo "STOP: $*"; STOPS=$((STOPS + 1)); }
py() { local name="$1"; local src; src=$(cat); python3 -c "$src"; local rc=$?; if [ "$rc" -ne 0 ]; then stop "$name failed (exit $rc)"; fi; }

echo "== B0 BUILD_TAG and H1"
py B0 << 'PY'
import sys
from readback_lib import export_tag, count_h1_asserts, ACCEPTED_TAGS, FINAL_TAG
tag = export_tag("src/game/build.ts")
print("BUILD_TAG=%s" % tag)
if tag != FINAL_TAG:
    print("STOP: BUILD_TAG is %r, expected %s" % (tag, FINAL_TAG)); sys.exit(1)
bad = 0
for t in ACCEPTED_TAGS:
    n = count_h1_asserts("scripts", t)
    print("%s assert.equal(BUILD_TAG, \"%s\") left in scripts = %d (want 0)" % ("PASS:" if n == 0 else "STOP:", t, n))
    bad += n != 0
print("assert.equal(BUILD_TAG, \"%s\") count = %d" % (FINAL_TAG, count_h1_asserts("scripts", FINAL_TAG)))
sys.exit(1 if bad else 0)
PY

echo "== B1 new files present, and no other file names the old northcenter diner names (the alias table and the test are the two allowed places)"
for f in src/game/storefront-assets.ts src/game/optional-kit.ts scripts/wcd-rc7-diner-mall.test.mjs; do
  if [ -f "$f" ]; then pass "B1 $f present"; else stop "B1 $f missing"; fi
done
LEFT=$(grep -rIl -i -E 'northcenter|north_center' src scripts 2>/dev/null | grep -v -E 'storefront-assets.ts$|wcd-rc7-diner-mall.test.mjs$' | wc -l)
echo "other files naming northcenter / north_center = $LEFT"
if [ "$LEFT" = 0 ]; then pass "B1 no stray northcenter / north_center"; else stop "B1 $LEFT other files still say northcenter / north_center"; grep -rIl -i -E 'northcenter|north_center' src scripts | grep -v -E 'storefront-assets.ts$|wcd-rc7-diner-mall.test.mjs$'; fi

echo "== B2 the 83 GLBs are the shipped ones (and 2780 is refused) (sha256 vs SHA256SUMS, project paths)"
py B2 << PY
import sys
from pathlib import Path
from readback_lib import sums_entries, sha
want = sums_entries("$SCRIPT_DIR/SHA256SUMS")
print("GLB entries in SHA256SUMS = %d" % len(want))
bad = 0
if len(want) != 83:
    print("STOP: SHA256SUMS lists %d GLBs, expected 83" % len(want)); bad += 1
for rel, h in sorted(want.items()):
    p = Path(rel)
    if not p.exists(): print("STOP: missing %s" % rel); bad += 1
    elif sha(rel) != h: print("STOP: sha differs %s" % rel); bad += 1
extra = [str(p) for d in ("storefronts", "diner", "parks") if Path("public/models/" + d).exists() for p in Path("public/models/" + d).iterdir() if str(p) not in want]
for e in extra: print("STOP: unlisted file %s" % e); bad += 1
for d in ("storefronts", "diner", "parks"):
    if Path("public/models/%s/WCD-2780.glb" % d).exists():
        print("STOP: WCD-2780.glb is present under public/models/%s (pre-touch-up file must not be uploaded)" % d)
        bad += 1
print("PASS: all 83 GLBs present, byte-identical, nothing extra, 2780 absent" if not bad else "STOP: GLB check found %d problems" % bad)
sys.exit(1 if bad else 0)
PY

echo "== B3 forbidden files unchanged since Part A (build.ts may differ only in the H1 tag)"
if [ ! -f "$SNAP_SHAS" ]; then
  echo "NOTE: no Part A snapshot ($SNAP_SHAS); printing the current shas only"
  python3 -c "from readback_lib import snapshot_lines; print('\n'.join(snapshot_lines()))" || stop "B3 could not read a forbidden file"
  pass "B3 shas printed (no snapshot to compare)"
else
  py B3 << PY
import sys
from readback_lib import snapshot_lines
old = dict(l.split() for l in open("$SNAP_SHAS", encoding="utf-8").read().split("\n") if l.strip())
new = dict(l.split() for l in snapshot_lines())
bad = 0
for f in old:
    same = old[f] == new.get(f)
    print("%s %s" % ("PASS:" if same else "STOP:", f))
    bad += not same
sys.exit(1 if bad else 0)
PY
fi

echo "== B4 placements, collisions, rename and counts (probe, the project's own src)"
if node "$SCRIPT_DIR/probe.mjs" post "$SNAP_JSON"; then pass "B4 post probe"; else stop "B4 post probe failed"; fi

echo "== B5 the package's own tests (22)"
OUT=$(node --test scripts/wcd-rc7-diner-mall.test.mjs 2>&1); rc=$?
echo "$OUT" | grep -E '^ℹ (tests|pass|fail) '
NP=$(echo "$OUT" | sed -n 's/^ℹ pass \([0-9]*\)$/\1/p')
if [ $rc -eq 0 ] && [ "$NP" = 22 ]; then pass "B5 22 / 22 pass"; else stop "B5 diner-mall tests: rc=$rc pass=${NP:-?} (want 22)"; fi

echo
if [ "$STOPS" -gt 0 ]; then
  echo "STOP_TOTAL=$STOPS"
  echo "Part B halted. Do not publish. Judge by this STOP_TOTAL / READY line, not by a pipeline's exit code."
  exit 1
fi
echo "READY"
echo "Next: tsc 0, vite build 0, full suite failures = PRE_FAIL, total = PRE_TOTAL + 22."
exit 0
