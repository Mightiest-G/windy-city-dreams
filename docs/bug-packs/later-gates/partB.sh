#!/usr/bin/env bash
# rc7-later-gates Part B. Run from the project root AFTER safe.diff and H1 (bash h1.sh):
#   bash partB.sh [project-root]
# Judge by the final READY / STOP_TOTAL text: any STOP, non-zero step or traceback means no READY.
# No exec, tee or exit is used, so it never closes your shell.
set -uo pipefail
LG_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
LG_ROOT="${1:-.}"
LG_TESTS=29
STOPS=0
pass() { echo "PASS: $*"; }
stop() { echo "STOP: $*"; STOPS=$((STOPS + 1)); }
py() {
  local name="$1" src rc out
  src=$(cat)
  out=$(PYTHONPATH="$LG_DIR${PYTHONPATH:+:$PYTHONPATH}" python3 -c "$src" 2>&1); rc=$?
  [ -n "$out" ] && echo "$out"
  if [ "$rc" -ne 0 ] || echo "$out" | grep -q 'Traceback (most recent call last)'; then stop "$name failed (exit $rc)"; fi
}

lg_part_b() {
  if ! cd "$LG_ROOT" 2>/dev/null; then stop "cannot cd to $LG_ROOT"; return; fi
  local KEY SNAP
  KEY=$(printf '%s' "$(pwd)" | sha256sum | cut -c1-12)
  SNAP="${LATER_GATES_SNAP_DIR:-/tmp}/lg_snap_$KEY.shas"

  echo "== B0 BUILD_TAG and leftover H1 assertions"
  py B0 <<'PY'
import sys
from pathlib import Path
from readback_lib import ACCEPTED_TAGS, FINAL_TAG, export_tag, count_h1_asserts, markers
tag = export_tag("src/game/build.ts")
bad = 0
print("BUILD_TAG=%s" % tag)
if tag != FINAL_TAG: print("STOP: BUILD_TAG is %r, expected %s (run h1.sh)" % (tag, FINAL_TAG)); bad += 1
for t in ACCEPTED_TAGS:
    n = count_h1_asserts("scripts", t)
    if n: print("STOP: %d assertion(s) still name %s" % (n, t)); bad += 1
m = markers(Path("."))
if not (m["act1"] and m["affinity"] and m["act2"]): print("STOP: earlier-package markers missing %s" % m); bad += 1
if bad: sys.exit(1)
print("PASS: B0 BUILD_TAG %s, no leftover starting-tag assertions, Act I + affinity + Act II markers present" % FINAL_TAG)
PY

  echo "== B1 new files present"
  local f
  for f in src/game/later-gates.ts src/game/later-gates.data.ts scripts/wcd-rc7-later-gates.test.mjs; do
    if [ -f "$f" ]; then pass "B1 $f present"; else stop "B1 $f missing"; fi
  done

  echo "== B2 hooks in code (comments skipped; each exactly once)"
  py B2 <<'PY'
import sys
from readback_lib import count_code_lines
want = [
    ("src/game/endings.data.ts", '  home: ["riley", "amber", "lily", "jess", "sarah", "olivia"],'),
    ("src/game/endings.data.ts", "  actVIIIRepair: WOMEN,"),
    ("src/game/affinity.ts", 'const hits = enforcedGatesAt(scene).filter((h) => h.who === who && h.gate === "secondDate");'),
    ("src/game/affinity.ts", 'const hits = enforcedGatesAt(scene).filter((h) => h.gate === "secondDate" && (who ? h.who === who : true));'),
    ("src/game/dialogue.ts", "if (!laterSceneScores(save, pick?.scene ?? scene)) return { save, delta: 0, score: 0, value: before, raw: 0, canon: false };"),
    ("src/game/store.ts", "if (laterSceneSkipped(opened, scene) || laterGateTurnedAway(opened, scene, who ?? undefined)) {"),
    ("src/game/store.ts", "const later = enterLaterGateScene(opened, scene, who ?? undefined);"),
    ("src/game/store.ts", "const r = applyAffinity(save, popup.target, option, POPUP_DELTA[option], undefined, popup.scene);"),
    ("src/game/logic.ts", "return migrateLaterGates(migrateAct2V11a(migrateAct1V42b(complete ? save : drafted)));"),
    ("src/game/content.ts", "...LATER_GATE_LINES,"),
    ("src/game/act2-v11a.ts", 'export const ACT2_ANYA_HOME_MODE: Act2AnyaHomeMode = "hold";'),
]
bad = 0
for f, needle in want:
    n = count_code_lines(f, needle)
    print("%s %s :: %s count=%d (want 1)" % ("PASS:" if n == 1 else "STOP:", f, needle[:90], n))
    bad += n != 1
for f in ("src/game/content.ts", "src/game/logic.ts"):
    import re
    from readback_lib import read
    if re.search(r"gate_?makeup|turn_?away", read(f), re.I):
        print("STOP: %s spells a later-gate word the Act I scope test forbids" % f); bad += 1
sys.exit(1 if bad else 0)
PY

  echo "== B3 forbidden files unchanged since Part A"
  if [ -f "$SNAP" ]; then
    py B3 <<PY
import sys
from readback_lib import snapshot_lines
now = snapshot_lines(); was = open("$SNAP", encoding="utf-8").read().split("\n")
was = [l for l in was if l.strip()]
diff = [a for a, b in zip(now, was) if a != b]
if len(now) != len(was) or diff:
    print("STOP: changed since Part A: %s" % (diff or "count")); sys.exit(1)
print("PASS: B3 %d forbidden files unchanged" % len(now))
PY
  else
    stop "B3 no Part A snapshot for this tree ($SNAP); run partA.sh first on the same path"
  fi

  echo "== B4 post probe (gates, thresholds, flags, skips, scoring, loc, variants, old saves)"
  if node "$LG_DIR/probe.mjs" post; then pass "B4 post probe"; else stop "B4 post probe failed"; fi

  echo "== B5 the package test file"
  local OUT rc np nf
  OUT=$(node --test scripts/wcd-rc7-later-gates.test.mjs 2>&1); rc=$?
  np=$(echo "$OUT" | grep -E '^(ℹ|#) pass ' | awk '{print $3}' | tail -1)
  nf=$(echo "$OUT" | grep -E '^(ℹ|#) fail ' | awk '{print $3}' | tail -1)
  echo "later-gates tests: pass=${np:-?} fail=${nf:-?} rc=$rc"
  if [ "$rc" -eq 0 ] && [ "${np:-0}" = "$LG_TESTS" ] && [ "${nf:-1}" = 0 ]; then pass "B5 $LG_TESTS/$LG_TESTS pass"; else echo "$OUT" | grep -E '^(✖|not ok)' | head -20; stop "B5 expected $LG_TESTS passing and 0 failing"; fi
}

lg_part_b
echo
if [ "$STOPS" -gt 0 ]; then
  echo "STOP_TOTAL=$STOPS"
  echo "Part B halted. Do not publish. Paste this output and wait."
else
  echo "READY"
  echo "Next: tsc, vite build, full suite (failures stay PRE_FAIL, total = PRE_TOTAL + $LG_TESTS)."
fi
[ "$STOPS" -eq 0 ]
