#!/usr/bin/env bash
# ---------------------------------------------------------------------------------------------------------------
# EXPECTED PREDECESSOR STACK (the one explicit list; publish order before rc7-save-settings). If a package drops out of the
# publish order, delete its key:tag pair HERE and nowhere else. Part A accepts ONLY the last tag in this list, and only
# when the markers of EVERY package in the list are present together (AND, never OR).
EXPECTED_STACK="act1:rc7-act1-v42b affinity:rc7-affinity-raw act2:rc7-act2-v11a hall-cam:rc7-hall-cam later-gates:rc7-later-gates diner-mall:rc7-diner-mall city-map:rc7-city-map"
# ---------------------------------------------------------------------------------------------------------------
# rc7-save-settings Part A (Windy City Dreams only). Run from the project root BEFORE anything is applied:
#   bash partA.sh [project-root]
# Prints PASS / STOP per check, then READY or STOP_TOTAL=N. Any STOP, non-zero exit or traceback means no READY.
# Searches skip // and /* */ comments. This script never ends your shell and writes nothing in the project.
set -uo pipefail
SS_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
SS_ROOT="${1:-.}"
STOPS=0
pass() { echo "PASS: $*"; }
stop() { echo "STOP: $*"; STOPS=$((STOPS + 1)); }
py() { # name; python source on stdin. STOP on rc != 0, a traceback, or any STOP: line.
  local name="$1" src out rc
  src=$(cat)
  out=$(SAVE_SETTINGS_STACK="$EXPECTED_STACK" PYTHONPATH="$SS_DIR${PYTHONPATH:+:$PYTHONPATH}" python3 -c "$src" 2>&1); rc=$?
  printf '%s\n' "$out"
  local n; n=$(printf '%s\n' "$out" | grep -c '^STOP:' || true)
  STOPS=$((STOPS + n))
  if [ "$rc" -ne 0 ] || printf '%s\n' "$out" | grep -q '^Traceback'; then stop "$name crashed or failed (exit $rc)"; fi
}
run_all() {
  cd "$SS_ROOT" || { stop "cannot cd to $SS_ROOT"; return; }
  SS_ROOT=$(pwd)
  local f
  for f in readback_lib.py probe.mjs safe.diff SHA256SUMS partB.sh h1.sh; do
    [ -f "$SS_DIR/$f" ] || { stop "$f is not next to partA.sh ($SS_DIR)"; return; }
  done
  SS_KEY=$(printf '%s' "$SS_ROOT" | sha256sum | cut -c1-12)
  SS_SNAP="${SAVE_SETTINGS_SNAP_DIR:-/tmp}/ss_snap_$SS_KEY.shas"

  echo "== A0 upload set intact (sha256sum -c SHA256SUMS in the package folder)"
  if (cd "$SS_DIR" && sha256sum -c --quiet SHA256SUMS); then pass "A0 every file in SHA256SUMS matches"; else stop "A0 SHA256SUMS does not verify; re-upload the package"; fi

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
hits = [str(p) for p in Path("src").rglob("*.ts*") if any(k in code_of(str(p)) for k in ("wcd/slot_", "wcd/auto.json"))]
print("STOP: A2 slot keys already named in %s" % hits if hits else "PASS: A2 no source names wcd/slot_ or wcd/auto.json")
PY

  echo "== A3 patch anchors and do-not-regress lines (code only, comments skipped)"
  py A3 <<'PY'
import re, sys
from readback_lib import count_code, code_of
want = [
    ("src/game/store.ts", 'setItem: (name: string, value: string) => (testSpawnActive() ? undefined : localStorage.setItem(name, value)),', 1),
    ("src/game/store.ts", 'removeItem: (name: string) => (testSpawnActive() ? undefined : localStorage.removeItem(name)),', 1),
    ("src/game/store.ts", 'if (option === "leave" && !popup.armed) {', 1),
    ("src/game/store.ts", 'name: "wcd-save-v1",', 1),
    ("src/game/store.ts", 'newGame: () => {', 1),
    ("src/game/store.ts", 'continueGame: () => {', 1),
    ("src/game/store.ts", 'toTitle: () => set({ mode: "title", node: null, popup: null }),', 1),
    ("src/game/overlay.tsx", 'import { BUILD_TAG } from "./build";', 1),
    ("src/game/overlay.tsx", 'function PausePanel()', 1),
    ("src/game/overlay.tsx", '<Btn onClick={() => setMode("journal")}>Notes</Btn>', 1),
    ("src/game/overlay.tsx", '<Btn onClick={toTitle}>Title</Btn>', 3),
    ("src/game/overlay.tsx", '{mode === "pause" && <PausePanel />}', 1),
    ("src/game/overlay.tsx", '{mode === "dialogue" && <Dialogue />}', 1),
    ("src/game/overlay.tsx", 'useGame((s) => s.newGame)', 1),
    ("src/game/overlay.tsx", 'value={save.affinity[c.id] - AFFINITY_RANGE.min}', 1),
    ("src/game/audio.ts", 'let ctx: AudioContext | null = null;', 1),
    ("src/game/audio.ts", 'gain.gain.exponentialRampToValueAtTime(kind === "dream" ? 0.028 : 0.018, ctx.currentTime + 0.04);', 1),
    ("src/game/affinity.ts", 'Math.max(AFFINITY_RANGE.min, Math.min(AFFINITY_RANGE.max, n))', 1),
]
bad = 0
for f, needle, w in want:
    n = count_code(f, needle)
    ok = n == w
    print("%s %s :: %s count=%d (want %d)" % ("PASS:" if ok else "STOP:", f, needle, n, w))
    if not ok and f == "src/game/audio.ts":
        print("STOP: audio.ts is not the house-fix2-era file (Grok's audio wiring?). Paste src/game/audio.ts to Bug Triage; do not hand-merge the audio hunk.")
    bad += not ok
# GM Oct 18: Esc in a dungeon grid run stays closePanels (wcd-bugfix.test.mjs). This package does not change it.
esc = re.search(r'if \(st\.save\.scene === "dungeon" && st\.save\.dreamRun\) \{\s*st\.closePanels\(\);\s*return;', code_of("src/game/interact.ts"))
print("%s interact.ts dungeon Esc is closePanels (GM Oct 18)" % ("PASS:" if esc else "STOP:"))
bad += not esc
sys.exit(1 if bad else 0)
PY

  echo "== A4 forbidden-file shas (recorded for Part B; this package must change none of them)"
  py A4 <<PY
from readback_lib import snapshot_lines
lines = snapshot_lines()
open("$SS_SNAP", "w", encoding="utf-8").write("\n".join(lines) + "\n")
print("\n".join(lines))
print("PASS: A4 recorded %d entries in $SS_SNAP" % len(lines))
PY

  echo "== A5 patch -p1 --dry-run --fuzz=0 of safe.diff (nothing is written)"
  if command -v patch >/dev/null 2>&1; then
    local dry rc
    dry=$(patch -p1 --dry-run --fuzz=0 --no-backup-if-mismatch < "$SS_DIR/safe.diff" 2>&1); rc=$?
    printf '%s\n' "$dry"
    if [ "$rc" -ne 0 ] || printf '%s\n' "$dry" | grep -qE 'FAILED|fuzz|reject'; then stop "A5 safe.diff does not apply cleanly (rc=$rc); paste and wait, do not hand-merge"; else pass "A5 safe.diff dry-run applies (offsets are fine; fuzz is refused)"; fi
  else
    stop "A5 patch is not installed"
  fi

  echo "== A6 probe (pre): do-not-regress affinity rules and queued-package save state, on the project's own src"
  local pout prc
  pout=$(node "$SS_DIR/probe.mjs" pre "$SS_ROOT" 2>&1); prc=$?
  printf '%s\n' "$pout"
  STOPS=$((STOPS + $(printf '%s\n' "$pout" | grep -c '^STOP:' || true)))
  [ "$prc" -eq 0 ] || stop "A6 pre probe failed (exit $prc)"

  echo "== A7 suite baseline (record, do not skip)"
  echo "Run: node --test 'scripts/**/*.test.mjs'   Record PRE_TOTAL and PRE_FAIL (Grok: 48; the local sim: 8 known og:image / grok-pwa-plugin failures)."
  echo "After the merge: failures stay exactly PRE_FAIL and total = PRE_TOTAL + 23."
  pass "A7 recording rule stated"

  echo "== A8 planted-tag check (throwaway file; this tree is not edited)"
  local tmp; tmp=$(mktemp -d /tmp/ss_a7.XXXXXX)
  printf 'export const BUILD_TAG = "rc7-planted-fail";\n' > "$tmp/build.ts"
  py A8 <<PY
from readback_lib import export_tag, predecessor_tag
p = export_tag("$tmp/build.ts"); live = export_tag("src/game/build.ts")
if p == predecessor_tag(): print("STOP: A8 planted tag accepted")
elif live == "rc7-planted-fail": print("STOP: A8 live build.ts edited")
else: print("PASS: A8 plant %s refused; live BUILD_TAG still %s" % (p, live))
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
