#!/usr/bin/env bash
# ---------------------------------------------------------------------------------------------------------------
# EXPECTED PREDECESSOR STACK (the one explicit list; publish order before rc7-city-map). If a package drops out of the
# publish order, delete its key:tag pair HERE and nowhere else. Part A accepts ONLY the last tag in this list, and only
# when the markers of EVERY package in the list are present together (AND, never OR).
EXPECTED_STACK="act1:rc7-act1-v42b affinity:rc7-affinity-raw act2:rc7-act2-v11a hall-cam:rc7-hall-cam later-gates:rc7-later-gates diner-mall:rc7-diner-mall"
# ---------------------------------------------------------------------------------------------------------------
# rc7-city-map Part A (Windy City Dreams only). Run from the project root BEFORE anything is applied:
#   bash partA.sh [project-root]
# Prints PASS / STOP per check, then READY or STOP_TOTAL=N. Any STOP, non-zero exit or traceback means no READY.
# Searches skip // and /* */ comments. This script never ends your shell and writes nothing in the project.
set -uo pipefail
CM_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
CM_ROOT="${1:-.}"
STOPS=0
pass() { echo "PASS: $*"; }
stop() { echo "STOP: $*"; STOPS=$((STOPS + 1)); }
py() { # name; python source on stdin. STOP on rc != 0, a traceback, or any STOP: line.
  local name="$1" src out rc
  src=$(cat)
  out=$(CITY_MAP_STACK="$EXPECTED_STACK" PYTHONPATH="$CM_DIR${PYTHONPATH:+:$PYTHONPATH}" python3 -c "$src" 2>&1); rc=$?
  printf '%s\n' "$out"
  local n; n=$(printf '%s\n' "$out" | grep -c '^STOP:' || true)
  STOPS=$((STOPS + n))
  if [ "$rc" -ne 0 ] || printf '%s\n' "$out" | grep -q '^Traceback'; then stop "$name crashed or failed (exit $rc)"; fi
}
run_all() {
  cd "$CM_ROOT" || { stop "cannot cd to $CM_ROOT"; return; }
  CM_ROOT=$(pwd)
  local f
  for f in readback_lib.py safe.diff SHA256SUMS partB.sh h1.sh; do
    [ -f "$CM_DIR/$f" ] || { stop "$f is not next to partA.sh ($CM_DIR)"; return; }
  done
  CM_KEY=$(printf '%s' "$CM_ROOT" | sha256sum | cut -c1-12)
  CM_SNAP="${CITY_MAP_SNAP_DIR:-/tmp}/cm_snap_$CM_KEY.shas"

  echo "== A0 upload set intact (sha256sum -c SHA256SUMS in the package folder)"
  if (cd "$CM_DIR" && sha256sum -c --quiet SHA256SUMS); then pass "A0 every file in SHA256SUMS matches"; else stop "A0 SHA256SUMS does not verify; re-upload the package"; fi

  echo "== A1 starting tag = the fully stacked predecessor, and ALL earlier markers together"
  py A1 <<'PY'
from readback_lib import expected_stack, predecessor_tag, export_tag, marker_report, missing_markers, count_h1_asserts
st = expected_stack()
print("EXPECTED_STACK=" + ", ".join("%s=%s" % p for p in st))
tag = export_tag("src/game/build.ts"); want = predecessor_tag()
print("PREDECESSOR_TAG=%s" % want); print("PRE_TAG=%s" % tag)
if tag != want:
    print("STOP: A1 PRE_TAG %r is not the fully stacked predecessor %s (only that tag is accepted)" % (tag, want))
rep = marker_report(".")
for key, _t in st:
    for desc, ok in rep[key]:
        print("  marker %-11s %-70s %s" % (key, desc, "present" if ok else "MISSING"))
miss = missing_markers(".")
if miss:
    print("STOP: A1 earlier-package markers missing (all are required together): " + "; ".join(miss))
n = count_h1_asserts("scripts", tag) if tag else 0
print("H1_EXPECT=%d (assert.equal(BUILD_TAG, \"%s\") in scripts/*.mjs; h1.sh must change exactly this many)" % (n, tag))
if n < 1:
    print("STOP: A1 no BUILD_TAG assertion names the starting tag")
if tag == want and not miss and n >= 1:
    print("PASS: A1 PRE_TAG %s accepted with every marker of %d packages" % (tag, len(st)))
PY

  echo "== A2 nothing of this package is on the tree yet"
  py A2 <<'PY'
from pathlib import Path
from readback_lib import NEW_FILES, code_of
for f in NEW_FILES:
    print(("STOP: A2 %s already exists (a partial earlier apply? paste and wait)" if Path(f).exists() else "PASS: A2 %s absent") % f)
hits = [str(p) for p in Path("src").rglob("*.ts*") if "walkedCollectors" in code_of(str(p))]
print("STOP: A2 walkedCollectors already in code: %s" % hits if hits else "PASS: A2 no walkedCollectors in src code")
PY

  echo "== A3 patch anchors (code only, comments skipped) and live cite lines (cite drift vs city-map.md §17)"
  py A3 <<'PY'
from readback_lib import count_code, code_lines
want = [
  ("src/game/store.ts", 'goHood: (id: string, how: "walk" | "ride" | "bus" | "taxi") => void;', 1, None),
  ("src/game/store.ts", "goHood: (id, how) => {", 1, "store.ts:527 (goHood)"),
  ("src/game/store.ts", 'place("train", from, ward);', 1, "store.ts:547 (ride -> train)"),
  ("src/game/store.ts", 'const fare = how === "bus" ? 5 : how === "taxi" ? taxiFare(origin.x, origin.z, hood) : 0;', 1, "store.ts:559 (bus 5)"),
  ("src/game/store.ts", 'if (how === "bus" && !busOk(hood)) return;', 1, "store.ts:560 (busOk gate)"),
  ("src/game/store.ts", "The five-dollar bus. ${hood.name}.", 1, "store.ts:578 (banner)"),
  ("src/game/store.ts", "passHour: () => {", 1, None),
  ("src/game/store.ts", 'import { persistScene } from "./house";', 1, None),
  ("src/game/overlay.tsx", 'if (e.code === "KeyM" || e.code === "KeyL") st.setMode("map");', 1, "overlay.tsx:1526 (M or L)"),
  ("src/game/overlay.tsx", '{save.scene === "dungeon" && <DungeonMinimap />}', 1, "overlay.tsx:1640 (DungeonMinimap)"),
  ("src/game/overlay.tsx", "function MapPanel() {", 1, None),
  ("src/game/overlay.tsx", "Bus $5", 1, None),
  ("src/game/overlay.tsx", "const bus = busOk(hood);", 1, None),
  ("src/game/types.ts", "explored?: { d: DungeonId; f: number; s: number; t: number[] };", 1, "types.ts:181 (dungeon explored)"),
  ("src/game/neighborhoods.ts", "export function taxiFare(x: number, z: number, hood: Hood): number {", 1, "neighborhoods.ts:276 (taxiFare)"),
  ("src/game/neighborhoods.ts", "export function busOk(hood: Hood): boolean {", 1, "neighborhoods.ts:282 (busOk)"),
  ("src/game/neighborhoods.ts", "The five-dollar bus stops here.", 1, None),
  ("src/game/hood-design.ts", "The bus is five dollars, not a tour.", 1, None),
  ("src/game/logic.ts", "mark: migrateMark(save),", 1, None),
  ("src/game/logic.ts", 'typeof save.soulGate === "boolean" &&', 1, None),
  ("src/game/content.ts", "tally: emptyTally(),", 1, None),
  ("src/game/city.ts", "GRID_SCALE = 1.98", 1, "city.ts:6 (GRID_SCALE)"),
]
bad = 0
for f, needle, w, cite in want:
    n = count_code(f, needle)
    ok = n == w
    bad += not ok
    at = ",".join(str(x) for x in code_lines(f, needle))
    print("%s A3 %-34s count=%d (want %d) at L%s%s" % ("PASS:" if ok else "STOP:", f.split("/")[-1], n, w, at or "-", ("  [spec cite %s]" % cite) if cite else ""))
    if not ok: print("      needle: %s" % needle)
PY

  echo "== A4 forbidden-file shas (recorded for Part B; this package must change none of them)"
  py A4 <<PY
from readback_lib import snapshot_lines
lines = snapshot_lines()
open("$CM_SNAP", "w", encoding="utf-8").write("\n".join(lines) + "\n")
print("\n".join(lines))
print("PASS: A4 recorded %d entries in $CM_SNAP" % len(lines))
PY

  echo "== A5 patch -p1 --dry-run --fuzz=0 of safe.diff (nothing is written)"
  if command -v patch >/dev/null 2>&1; then
    local dry rc
    dry=$(patch -p1 --dry-run --fuzz=0 --no-backup-if-mismatch < "$CM_DIR/safe.diff" 2>&1); rc=$?
    printf '%s\n' "$dry"
    if [ "$rc" -ne 0 ] || printf '%s\n' "$dry" | grep -qE 'FAILED|fuzz|reject'; then stop "A5 safe.diff does not apply cleanly (rc=$rc); paste and wait, do not hand-merge"; else pass "A5 safe.diff dry-run applies (offsets are fine; fuzz is refused)"; fi
  else
    stop "A5 patch is not installed"
  fi

  echo "== A6 suite baseline (record, do not skip)"
  echo "Run: node --test 'scripts/**/*.test.mjs'   Record PRE_TOTAL and PRE_FAIL. PRE_FAIL must be 48 on Grok (8 on the local sim)."
  echo "After the merge: failures stay 48 and total = PRE_TOTAL + 18."
  pass "A6 recording rule stated"

  echo "== A7 planted-tag check (throwaway file; this tree is not edited)"
  local tmp; tmp=$(mktemp -d /tmp/cm_a7.XXXXXX)
  printf 'export const BUILD_TAG = "rc7-planted-fail";\n' > "$tmp/build.ts"
  py A7 <<PY
from readback_lib import export_tag, predecessor_tag
p = export_tag("$tmp/build.ts"); live = export_tag("src/game/build.ts")
if p == predecessor_tag(): print("STOP: A7 planted tag accepted")
elif live == "rc7-planted-fail": print("STOP: A7 live build.ts edited")
else: print("PASS: A7 plant %s refused; live BUILD_TAG still %s" % (p, live))
PY
  rm -rf "$tmp"
}
run_all
echo
if [ "$STOPS" -gt 0 ]; then
  echo "STOP_TOTAL=$STOPS"
  echo "Part A halted. Do not merge. Paste this whole output and wait."
else
  echo "READY"
fi
[ "$STOPS" -eq 0 ]
