#!/usr/bin/env bash
# EXPECTED_STACK is the one explicit list at the top of readback_lib.py (next to this script):
#   act1 rc7-act1-v42b, affinity rc7-affinity-raw, act2 rc7-act2-v11a, hall-cam rc7-hall-cam,
#   later-gates rc7-later-gates, diner-mall rc7-diner-mall, city-map rc7-city-map, save-settings rc7-save-settings.
# rc7-affinity-popup-bonds Part A (Windy City Dreams only). Run from the project root BEFORE anything is applied:
#   bash partA.sh [project-root]        (run it with bash; never source it)
# Prints PASS / STOP per check, then READY or STOP_TOTAL=N. Any STOP, non-zero step or traceback means no READY.
# Searches skip // and /* */ comments. This script never ends your shell and writes nothing in the project.
set -uo pipefail

SCRIPT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
ROOT="${1:-.}"
STOPS=0
pass() { echo "PASS: $*"; }
stop() { echo "STOP: $*"; STOPS=$((STOPS + 1)); }
py() {
  local name="$1"; local src; src=$(cat)
  python3 -c "$src"
  local rc=$?
  if [ "$rc" -ne 0 ]; then stop "$name failed (exit $rc)"; fi
}

if ! cd "$ROOT"; then stop "cannot cd to $ROOT"; fi
ROOT=$(pwd)
for f in readback_lib.py probe.mjs safe.diff SHA256SUMS; do
  [ -f "$SCRIPT_DIR/$f" ] || stop "$f is not next to partA.sh ($SCRIPT_DIR)"
done
export PYTHONPATH="$SCRIPT_DIR${PYTHONPATH:+:$PYTHONPATH}"
KEY=$(printf '%s' "$ROOT" | sha256sum | cut -c1-12)
SNAP_SHAS="${APB_SNAP_DIR:-/tmp}/apb_snap_$KEY.shas"

if [ "$STOPS" -eq 0 ]; then

echo "== A0 upload set intact (sha256sum -c SHA256SUMS in the package folder)"
if (cd "$SCRIPT_DIR" && sha256sum -c --quiet SHA256SUMS); then pass "A0 every file in SHA256SUMS matches"; else stop "A0 SHA256SUMS does not verify; re-upload the package"; fi

echo "== A1 expected stack, starting tag, ALL predecessor markers (AND), H1_EXPECT"
py A1 << 'PY'
import sys
from pathlib import Path
from readback_lib import EXPECTED_STACK, STACK_MARKERS, predecessor_tag, export_tag, markers, count_h1_asserts, missing_stack_markers
print("EXPECTED_STACK=%s" % ", ".join("%s=%s" % pair for pair in EXPECTED_STACK))
want = predecessor_tag()
tag = export_tag("src/game/build.ts")
print("PREDECESSOR_TAG=%s" % want)
print("PRE_TAG=%s" % tag)
m = markers(Path("."))
for key, _t in EXPECTED_STACK:
    print("marker %-14s %s  (%s)" % (key, "present" if m[key] else "MISSING", ", ".join(STACK_MARKERS[key])))
bad = 0
if tag != want:
    print("STOP: PRE_TAG %r is not the fully stacked predecessor %s; this package applies to nothing lower" % (tag, want)); bad += 1
miss = missing_stack_markers(m)
if miss:
    print("STOP: predecessor markers missing (ALL are required together): %s" % "; ".join(miss)); bad += 1
n = count_h1_asserts("scripts", tag) if tag else 0
print("H1_EXPECT=%d (assert.equal(BUILD_TAG, \"%s\") in scripts/*.mjs; do not assume a number)" % (n, tag))
if n < 1:
    print("STOP: no BUILD_TAG assertion names the starting tag"); bad += 1
if bad:
    sys.exit(1)
print("PASS: A1 PRE_TAG %s accepted with every stack marker present" % tag)
PY

echo "== A2 nothing of this package is on the tree yet"
for f in src/game/affinity-popup-bonds.ts src/game/affinity-popup-bonds-view.tsx scripts/wcd-rc7-affinity-popup-bonds.test.mjs; do
  if [ -e "$f" ]; then stop "A2 $f already exists (a partial earlier apply? paste and wait)"; else pass "A2 $f absent"; fi
done
if grep -q "affinity-popup-bonds" src/game/overlay.tsx 2>/dev/null; then stop "A2 overlay.tsx already names affinity-popup-bonds"; else pass "A2 overlay.tsx has no affinity-popup-bonds hook"; fi

echo "== A3 patch anchors and do-not-regress lines (code only, comments skipped)"
py A3 << 'PY'
import sys
from readback_lib import count_code, code_of
want = [
    ("src/game/overlay.tsx", 'import { BUILD_TAG } from "./build";', 1),
    ("src/game/overlay.tsx", 'import { WakingMinimapSlot } from "./city-minimap-view";', 1),
    ("src/game/overlay.tsx", '{mode === "popup" && <AffinityPopup />}', 1),
    ("src/game/overlay.tsx", 'function AffinityPopup() {', 1),
    ("src/game/overlay.tsx", 'function JournalPanel() {', 1),
    ("src/game/overlay.tsx", '  const [sheetId, setSheetId] = useState<string | null>(null);', 1),
    ("src/game/overlay.tsx", '        {tab === "bonds" && (', 1),
    ("src/game/overlay.tsx", 'value={save.affinity[c.id] - AFFINITY_RANGE.min}', 1),
    ("src/game/overlay.tsx", '<SaveSettingsLayer />', 1),
    ("src/game/store.ts", 'if (option === "leave" && !popup.armed && getSettings().confirmLeave) {', 1),
    ("src/game/affinity.ts", 'Math.max(AFFINITY_RANGE.min, Math.min(AFFINITY_RANGE.max, n))', 1),
]
bad = 0
for f, needle, w in want:
    try:
        n = count_code(f, needle)
    except Exception as e:
        n = -1
    ok = n == w
    print("%s %s :: %s count=%d (want %d)" % ("PASS:" if ok else "STOP:", f, needle, n, w))
    bad += not ok
sys.exit(1 if bad else 0)
PY

echo "== A4 no conversation Log bind on the starting tree (KeyK handler, View/Back pad button, Log screen)"
py A4 << 'PY'
import sys
from readback_lib import log_bind_findings, clamp_zero_findings
f = log_bind_findings()
for x in f: print("FOUND " + x)
c = clamp_zero_findings()
for x in c: print("FOUND " + x)
if f or c:
    print("STOP: A4 the starting tree already has a Log bind / Log screen or a clamp to 0; paste and wait"); sys.exit(1)
print("PASS: A4 no KeyK handler, no Log screen, affinity clamp is -500..+500")
PY

echo "== A5 forbidden-file and forbidden-tree shas (recorded for Part B; this package changes none of them)"
py A5 << PY
from readback_lib import snapshot_lines
lines = snapshot_lines()
open("$SNAP_SHAS", "w", encoding="utf-8").write("\n".join(lines) + "\n")
print("\n".join(lines))
print("PASS: A5 recorded %d shas in $SNAP_SHAS" % len(lines))
PY

echo "== A6 patch -p1 --dry-run --fuzz=0 of safe.diff (nothing is written)"
if command -v patch >/dev/null 2>&1; then
  DRY=$(patch -p1 --dry-run --fuzz=0 --no-backup-if-mismatch < "$SCRIPT_DIR/safe.diff" 2>&1); rc=$?
  echo "$DRY"
  if [ $rc -ne 0 ] || printf '%s\n' "$DRY" | grep -q 'FAILED'; then stop "A6 safe.diff does not apply cleanly (rc=$rc); paste and wait, do not hand-merge"; else pass "A6 safe.diff dry-run applies (fuzz refused; offsets listed above are fine)"; fi
else
  stop "A6 patch is not installed"
fi

echo "== A7 probe (pre): pop-up rules, Leave confirm, dismiss, affinity range, old saves"
if node "$SCRIPT_DIR/probe.mjs" pre; then pass "A7 pre probe"; else stop "A7 pre probe failed"; fi

echo "== A8 suite baseline (record, do not skip)"
echo "Run: node --test 'scripts/**/*.test.mjs'   PRE_FAIL must be 48 on Grok. Record PRE_TOTAL; after the merge the total must be PRE_TOTAL + 9 and failures still PRE_FAIL."
pass "A8 recording rule stated (fill PRE_FAIL and PRE_TOTAL from the suite print)"

fi

echo
if [ "$STOPS" -gt 0 ]; then
  echo "STOP_TOTAL=$STOPS"
  echo "Part A halted. Do not merge. Paste this output to Bug Triage."
else
  echo "READY"
fi
