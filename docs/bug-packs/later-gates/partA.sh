#!/usr/bin/env bash
# rc7-later-gates Part A. Run from the Windy City Dreams project root BEFORE applying anything:
#   bash partA.sh [project-root]
# Changes nothing in the project. Judge by the final READY / STOP_TOTAL text: any STOP, non-zero step or
# traceback means no READY. No exec, tee or exit is used, so it never closes your shell.
set -uo pipefail
LG_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
LG_ROOT="${1:-.}"
STOPS=0
pass() { echo "PASS: $*"; }
stop() { echo "STOP: $*"; STOPS=$((STOPS + 1)); }
py() { # name; python source on stdin. Non-zero exit or traceback = STOP.
  local name="$1" src rc out
  src=$(cat)
  out=$(PYTHONPATH="$LG_DIR${PYTHONPATH:+:$PYTHONPATH}" python3 -c "$src" 2>&1); rc=$?
  [ -n "$out" ] && echo "$out"
  if [ "$rc" -ne 0 ] || echo "$out" | grep -q 'Traceback (most recent call last)'; then stop "$name failed (exit $rc)"; fi
}

lg_part_a() {
  if ! cd "$LG_ROOT" 2>/dev/null; then stop "cannot cd to $LG_ROOT"; return; fi
  local f
  for f in readback_lib.py probe.mjs safe.diff SHA256SUMS h1.sh partB.sh; do
    [ -f "$LG_DIR/$f" ] || { stop "$f is not next to partA.sh ($LG_DIR)"; return; }
  done
  local KEY SNAP
  KEY=$(printf '%s' "$(pwd)" | sha256sum | cut -c1-12)
  SNAP="${LATER_GATES_SNAP_DIR:-/tmp}/lg_snap_$KEY.shas"

  echo "== A0 upload set intact (sha256sum -c SHA256SUMS in the package folder)"
  if (cd "$LG_DIR" && sha256sum -c --quiet SHA256SUMS); then pass "A0 every file in SHA256SUMS matches"; else stop "A0 SHA256SUMS does not verify; re-upload the package"; fi

  echo "== A1 starting tag, earlier-package markers, H1_EXPECT"
  py A1 <<'PY'
import sys
from pathlib import Path
from readback_lib import ACCEPTED_TAGS, export_tag, markers, count_h1_asserts
tag = export_tag("src/game/build.ts")
print("PRE_TAG=%s" % tag)
m = markers(Path("."))
print("markers: %s" % m)
bad = 0
if tag not in ACCEPTED_TAGS:
    print("STOP: PRE_TAG %r is not one of %s (Act I, affinity and Act II ship first; later-gates goes before diner-mall)" % (tag, ", ".join(ACCEPTED_TAGS))); bad += 1
for k, what in (("act1", "Act I (src/game/act1-v42b.ts + scripts/wcd-rc7-act1-v42b.test.mjs)"),
                ("affinity", "affinity (scripts/wcd-affinity-raw.test.mjs + POPUP_FACTOR = 1)"),
                ("act2", "Act II (src/game/act2-v11a.ts + scripts/wcd-rc7-act2-v11a.test.mjs)")):
    if not m[k]:
        print("STOP: %s markers missing" % what); bad += 1
if tag == "rc7-hall-cam" and not m["hallcam"]:
    print("STOP: PRE_TAG rc7-hall-cam but scripts/wcd-rc7-hall-cam.test.mjs is missing"); bad += 1
n = count_h1_asserts("scripts", tag) if tag else 0
print("H1_EXPECT=%d (assert.equal(BUILD_TAG, \"%s\") occurrences in scripts/*.mjs; do not assume 19)" % (n, tag))
if n < 1:
    print("STOP: no BUILD_TAG assertion names the starting tag"); bad += 1
if bad:
    sys.exit(1)
print("PASS: A1 PRE_TAG %s accepted, Act I + affinity + Act II markers present" % tag)
PY

  echo "== A2 nothing of this package is on the tree yet"
  for f in src/game/later-gates.ts src/game/later-gates.data.ts scripts/wcd-rc7-later-gates.test.mjs; do
    if [ -e "$f" ]; then stop "A2 $f already exists (a partial earlier apply? paste and wait)"; else pass "A2 $f absent"; fi
  done
  local n
  n=$(grep -rIl 'LOC_S065_RILEY_TURNAWAY_01\|enterLaterGateScene\|migrateLaterGates' src scripts 2>/dev/null | wc -l)
  if [ "$n" = 0 ]; then pass "A2 no source file names later-gates symbols"; else stop "A2 later-gates symbols already in $n files"; fi

  echo "== A3 patch anchors (code only, comments skipped; each exactly once)"
  py A3 <<'PY'
import sys
from readback_lib import ANCHORS, count_code_lines
bad = 0
for f, needle in ANCHORS:
    n = count_code_lines(f, needle)
    print("%s %s :: %s count=%d (want 1)" % ("PASS:" if n == 1 else "STOP:", f, needle.replace("\n", "\\n")[:90], n))
    bad += n != 1
sys.exit(1 if bad else 0)
PY

  echo "== A4 forbidden-file shas (recorded for Part B; this package must change none of them)"
  py A4 <<PY
from readback_lib import snapshot_lines
lines = snapshot_lines()
open("$SNAP", "w", encoding="utf-8").write("\n".join(lines) + "\n")
print("\n".join(lines))
print("PASS: A4 recorded %d shas in $SNAP" % len(lines))
PY

  echo "== A5 patch -p1 --dry-run --fuzz=0 of safe.diff (nothing is written)"
  if command -v patch >/dev/null 2>&1; then
    local DRY rc
    DRY=$(patch -p1 --dry-run --fuzz=0 --no-backup-if-mismatch < "$LG_DIR/safe.diff" 2>&1); rc=$?
    echo "$DRY"
    if [ "$rc" -ne 0 ] || echo "$DRY" | grep -qE 'FAILED|fuzz|reversed|Skip'; then stop "A5 safe.diff does not apply cleanly (rc=$rc); paste and wait, do not hand-merge"; else pass "A5 safe.diff dry-run applies with fuzz 0 (report any offset lines above)"; fi
  else
    stop "A5 patch is not installed"
  fi

  echo "== A6 pre probe (runs the project's own src through its jiti)"
  if node "$LG_DIR/probe.mjs" pre; then pass "A6 pre probe"; else stop "A6 pre probe failed"; fi

  echo "== A7 suite baseline (record, do not skip)"
  echo "Run: node --test 'scripts/**/*.test.mjs'   PRE_FAIL must be 48 on Grok (8 on the local sim). Record PRE_TOTAL; after the merge: failures stay PRE_FAIL, total = PRE_TOTAL + 29."
  pass "A7 recording rule stated (fill PRE_FAIL and PRE_TOTAL from the suite print)"

  echo "== A8 planted-tag check (throwaway file; this tree is not edited)"
  local TMP
  TMP=$(mktemp -d /tmp/lg_a8.XXXXXX)
  printf 'export const BUILD_TAG = "rc7-porch1";\n' > "$TMP/build.ts"
  py A8 <<PY
import sys
from readback_lib import export_tag, ACCEPTED_TAGS
p = export_tag("$TMP/build.ts"); live = export_tag("src/game/build.ts")
if p in ACCEPTED_TAGS: print("STOP: planted tag accepted"); sys.exit(1)
if live == "rc7-porch1": print("STOP: live build.ts edited"); sys.exit(1)
print("PASS: A8 plant %s is refused by the A1 rule (live BUILD_TAG remains %s)" % (p, live))
PY
  rm -rf "$TMP"
}

lg_part_a
echo
if [ "$STOPS" -gt 0 ]; then
  echo "STOP_TOTAL=$STOPS"
  echo "Part A halted. Do not merge. Paste this output and wait."
else
  echo "READY"
fi
[ "$STOPS" -eq 0 ]
