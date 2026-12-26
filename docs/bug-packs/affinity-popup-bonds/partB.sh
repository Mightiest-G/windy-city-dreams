#!/usr/bin/env bash
# rc7-affinity-popup-bonds Part B (Windy City Dreams only). Run from the project root AFTER safe.diff and h1.sh:
#   bash partB.sh [project-root]     (run with bash; never source it)
# READY only when every check passes. Any STOP, non-zero step or traceback = no READY. Never ends your shell.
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
for f in readback_lib.py probe.mjs SHA256SUMS; do
  [ -f "$SCRIPT_DIR/$f" ] || stop "$f is not next to partB.sh ($SCRIPT_DIR)"
done
export PYTHONPATH="$SCRIPT_DIR${PYTHONPATH:+:$PYTHONPATH}"
KEY=$(printf '%s' "$ROOT" | sha256sum | cut -c1-12)
SNAP_SHAS="${APB_SNAP_DIR:-/tmp}/apb_snap_$KEY.shas"

if [ "$STOPS" -eq 0 ]; then

echo "== B-1 upload set intact"
if (cd "$SCRIPT_DIR" && sha256sum -c --quiet SHA256SUMS); then pass "SHA256SUMS matches"; else stop "SHA256SUMS does not verify"; fi

echo "== B0 BUILD_TAG, leftover starting-tag assertions, stack markers still present (AND)"
py B0 << 'PY'
import sys, re
from pathlib import Path
from readback_lib import FINAL_TAG, EXPECTED_STACK, export_tag, markers, missing_stack_markers, mask_comments
tag = export_tag("src/game/build.ts")
print("BUILD_TAG=%s" % tag)
bad = 0
if tag != FINAL_TAG:
    print("STOP: BUILD_TAG is %r, expected %s (run h1.sh)" % (tag, FINAL_TAG)); bad += 1
left = []
for p in sorted(Path("scripts").rglob("*.mjs")):
    code = mask_comments(p.read_text(encoding="utf-8"))
    for m in re.finditer(r'assert\.equal\(BUILD_TAG, "([^"]+)"\)', code):
        if m.group(1) != FINAL_TAG:
            left.append("%s: %s" % (p, m.group(0)))
for row in left:
    print("CODE " + row)
if left:
    print("STOP: leftover BUILD_TAG assertions name an older tag"); bad += 1
miss = missing_stack_markers(markers(Path(".")))
if miss:
    print("STOP: stack markers missing after the merge: %s" % "; ".join(miss)); bad += 1
if bad:
    sys.exit(1)
print("PASS: B0 %s, no leftover tag assertions, all %d stack markers present" % (FINAL_TAG, len(EXPECTED_STACK)))
PY

echo "== B1 new files present; no patch leftovers"
for f in src/game/affinity-popup-bonds.ts src/game/affinity-popup-bonds-view.tsx scripts/wcd-rc7-affinity-popup-bonds.test.mjs; do
  if [ -f "$f" ]; then pass "B1 $f present"; else stop "B1 $f missing"; fi
done
LEFT=$(find src scripts -name '*.rej' -o -name '*.orig' 2>/dev/null | wc -l)
if [ "$LEFT" = 0 ]; then pass "B1 no .rej / .orig files"; else stop "B1 $LEFT .rej / .orig files left"; fi

echo "== B2 hooks and layout rules in code (comments skipped)"
py B2 << 'PY'
import sys
from pathlib import Path
from readback_lib import count_code, code_of, numeric_const, log_bind_findings, clamp_zero_findings
want = [
    ("src/game/overlay.tsx", 'from "./affinity-popup-bonds-view";', 1),
    ("src/game/overlay.tsx", '{mode === "popup" && <AffinityPopupFollowups />}', 1),
    ("src/game/overlay.tsx", '{mode === "popup" && <AffinityPopup />}', 0),
    ("src/game/overlay.tsx", 'function AffinityPopup() {', 1),
    ("src/game/overlay.tsx", 'if (tab === "bonds" && bondsLandscape) return <BondsLandscape save={save} close={close} />;', 1),
    ("src/game/overlay.tsx", '{tab === "bonds" && (', 1),
    ("src/game/overlay.tsx", 'value={save.affinity[c.id] - AFFINITY_RANGE.min}', 1),
    ("src/game/overlay.tsx", '<SaveSettingsLayer />', 1),
    ("src/game/affinity-popup-bonds-view.tsx", 'data-apb="popup-landscape"', 1),
    ("src/game/affinity-popup-bonds-view.tsx", 'data-apb={pad ? "popup-controller" : "popup"}', 1),
    ("src/game/affinity-popup-bonds-view.tsx", 'data-apb="bonds-landscape"', 1),
    ("src/game/affinity-popup-bonds-view.tsx", "navigator.getGamepads", 4),
    ("src/game/affinity-popup-bonds-view.tsx", "env(safe-area-inset-left)", 1),
    ("src/game/affinity-popup-bonds-view.tsx", "scrollIntoView", 1),
    ("src/game/affinity-popup-bonds-view.tsx", 'role="dialog"', 3),
    ("src/game/affinity-popup-bonds-view.tsx", 'role="radiogroup"', 2),
]
bad = 0
for f, needle, w in want:
    try:
        n = count_code(f, needle)
    except Exception:
        n = -1
    ok = n == w
    print("%s %s :: %s count=%d (want %d)" % ("PASS:" if ok else "STOP:", f, needle, n, w))
    bad += not ok
row = numeric_const("src/game/affinity-popup-bonds.ts", "POPUP_LANDSCAPE_ROW_MIN") if Path("src/game/affinity-popup-bonds.ts").is_file() else None
ok = row is not None and row >= 56
print("%s phone-landscape pop-up option row min = %s pt (>= 56)" % ("PASS:" if ok else "STOP:", row)); bad += not ok
bt = numeric_const("src/game/affinity-popup-bonds.ts", "BONDS_LANDSCAPE_TARGET_MIN") if Path("src/game/affinity-popup-bonds.ts").is_file() else None
ok = bt is not None and bt >= 44
print("%s phone-landscape Bonds row / Close min = %s pt (>= 44)" % ("PASS:" if ok else "STOP:", bt)); bad += not ok
f = log_bind_findings()
for x in f: print("FOUND " + x)
print("%s no KeyK handler, no View/Back pad bind, no Log screen" % ("PASS:" if not f else "STOP:")); bad += bool(f)
c = clamp_zero_findings()
for x in c: print("FOUND " + x)
print("%s affinity stays -500..+500, no clamp to 0" % ("PASS:" if not c else "STOP:")); bad += bool(c)
sys.exit(1 if bad else 0)
PY

echo "== B3 forbidden files and trees unchanged since Part A"
if [ -f "$SNAP_SHAS" ]; then
  py B3 << PY
import sys
from readback_lib import snapshot_lines
now = snapshot_lines()
was = [l for l in open("$SNAP_SHAS", encoding="utf-8").read().split("\n") if l.strip()]
bad = [l for l in now if l not in was]
for l in bad: print("CHANGED " + l)
if bad: print("STOP: B3 %d forbidden files/trees changed" % len(bad)); sys.exit(1)
print("PASS: B3 %d forbidden shas unchanged" % len(now))
PY
else
  stop "B3 no Part A snapshot at $SNAP_SHAS (run Part A on this same folder first)"
fi

echo "== B4 probe (post)"
if node "$SCRIPT_DIR/probe.mjs" post; then pass "B4 post probe"; else stop "B4 post probe failed"; fi

echo "== B5 node --test scripts/wcd-rc7-affinity-popup-bonds.test.mjs (9 / 9)"
OUT=$(node --test scripts/wcd-rc7-affinity-popup-bonds.test.mjs 2>&1); rc=$?
printf '%s\n' "$OUT" | grep -E '^(ℹ (tests|pass|fail)|✖ )'
if [ $rc -eq 0 ] && printf '%s\n' "$OUT" | grep -qE '^ℹ tests 9$' && printf '%s\n' "$OUT" | grep -qE '^ℹ pass 9$'; then pass "B5 9 / 9"; else stop "B5 package test is not 9 / 9 (rc=$rc)"; fi

fi

echo
echo "Then run: npx tsc --noEmit (0), the build (0), and node --test 'scripts/**/*.test.mjs' (total = PRE_TOTAL + 9, failures stay PRE_FAIL)."
if [ "$STOPS" -gt 0 ]; then
  echo "STOP_TOTAL=$STOPS"
  echo "Part B halted. Do not publish. Paste this output to Bug Triage."
else
  echo "READY"
fi
