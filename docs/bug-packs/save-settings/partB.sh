#!/usr/bin/env bash
# rc7-save-settings Part B (Windy City Dreams only). Run from the project root AFTER safe.diff and h1.sh:
#   bash partB.sh [project-root]
# Prints PASS / STOP per check, then READY or STOP_TOTAL=N. Any STOP, non-zero exit or traceback means no READY.
# Searches skip // and /* */ comments. The stack list is read from the EXPECTED_STACK line of partA.sh (one list).
set -uo pipefail
SS_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
SS_ROOT="${1:-.}"
EXPECTED_STACK=$(sed -n 's/^EXPECTED_STACK="\(.*\)"$/\1/p' "$SS_DIR/partA.sh" | head -1)
STOPS=0
pass() { echo "PASS: $*"; }
stop() { echo "STOP: $*"; STOPS=$((STOPS + 1)); }
py() {
  local name="$1" src out rc
  src=$(cat)
  out=$(SAVE_SETTINGS_STACK="$EXPECTED_STACK" PYTHONPATH="$SS_DIR${PYTHONPATH:+:$PYTHONPATH}" python3 -c "$src" 2>&1); rc=$?
  printf '%s\n' "$out"
  local n; n=$(printf '%s\n' "$out" | grep -c '^STOP:' || true)
  STOPS=$((STOPS + n))
  if [ "$rc" -ne 0 ] || printf '%s\n' "$out" | grep -q '^Traceback'; then stop "$name crashed or failed (exit $rc)"; fi
}
run_all() {
  [ -n "$EXPECTED_STACK" ] || { stop "no EXPECTED_STACK line in $SS_DIR/partA.sh"; return; }
  local f0
  for f0 in readback_lib.py probe.mjs; do [ -f "$SS_DIR/$f0" ] || { stop "$f0 is not next to partB.sh ($SS_DIR)"; return; }; done
  cd "$SS_ROOT" || { stop "cannot cd to $SS_ROOT"; return; }
  SS_ROOT=$(pwd)
  SS_KEY=$(printf '%s' "$SS_ROOT" | sha256sum | cut -c1-12)
  SS_SNAP="${SAVE_SETTINGS_SNAP_DIR:-/tmp}/ss_snap_$SS_KEY.shas"

  echo "== B0 BUILD_TAG and leftover H1 assertions"
  py B0 <<'PY'
from readback_lib import export_tag, count_h1_asserts, expected_stack, FINAL_TAG
tag = export_tag("src/game/build.ts")
print("BUILD_TAG=%s" % tag)
print(("PASS: B0 BUILD_TAG %s" if tag == FINAL_TAG else "STOP: B0 BUILD_TAG is %r, expected " + FINAL_TAG) % tag)
for _k, t in expected_stack():
    n = count_h1_asserts("scripts", t)
    print("%s B0 assert.equal(BUILD_TAG, \"%s\") left = %d (want 0)" % ("PASS:" if n == 0 else "STOP:", t, n))
print("B0 assert.equal(BUILD_TAG, \"%s\") count = %d" % (FINAL_TAG, count_h1_asserts("scripts", FINAL_TAG)))
PY

  echo "== B1 new files present, every earlier marker still present"
  py B1 <<'PY'
from pathlib import Path
from readback_lib import NEW_FILES, missing_markers
for f in NEW_FILES:
    print(("PASS: B1 %s present" if Path(f).is_file() else "STOP: B1 %s missing") % f)
m = missing_markers(".")
print("STOP: B1 earlier markers missing: %s" % "; ".join(m) if m else "PASS: B1 all earlier markers present")
PY

  echo "== B2 forbidden files unchanged since Part A"
  if [ ! -f "$SS_SNAP" ]; then
    stop "B2 no Part A snapshot at $SS_SNAP (run partA.sh on this tree first)"
  else
    py B2 <<PY
from readback_lib import snapshot_lines
before = dict(l.split(" ", 1) for l in open("$SS_SNAP", encoding="utf-8").read().splitlines() if l.strip())
for l in snapshot_lines():
    f, h = l.split(" ", 1)
    print(("PASS: B2 %s unchanged" if before.get(f) == h else "STOP: B2 %s changed since Part A") % f)
PY
  fi

  echo "== B3 hooks in code (comments skipped; exact counts)"
  py B3 <<'PY'
import re, sys
from readback_lib import count_code, code_of
want = [
    ("src/game/store.ts", 'import { legacyWriteAllowed } from "./save-slots";', 1),
    ("src/game/store.ts", '!legacyWriteAllowed(name) ? undefined : localStorage.setItem(name, value)', 1),
    ("src/game/store.ts", '!legacyWriteAllowed(name) ? undefined : localStorage.removeItem(name)', 1),
    ("src/game/store.ts", 'if (option === "leave" && !popup.armed && getSettings().confirmLeave) {', 1),
    ("src/game/store.ts", 'name: "wcd-save-v1",', 1),
    ("src/game/overlay.tsx", '<SaveSettingsLayer />', 1),
    ("src/game/overlay.tsx", '<Btn onClick={askQuit}>Quit to title</Btn>', 1),
    ("src/game/overlay.tsx", '<Btn onClick={askQuit}>Title</Btn>', 1),
    ("src/game/overlay.tsx", '<Btn onClick={toTitle}>Title</Btn>', 1),
    ("src/game/audio.ts", 'busGain("music")', 1),
    ("src/game/save-slots.ts", 'return writeRecord("auto",', 1),
]
bad = 0
for f, needle, w in want:
    n = count_code(f, needle)
    ok = n == w
    print("%s %s :: %s count=%d (want %d)" % ("PASS:" if ok else "STOP:", f, needle, n, w))
    bad += not ok
o = code_of("src/game/overlay.tsx")
p = o[o.find("function PausePanel()"):o.find("export function Overlay()")]
labels = [m.strip() for m in re.findall(r'>([^<>{}]+)</Btn>', p)]
okp = labels == ["Resume", "Save", "Load", "Settings", "Journal", "Quit to title"]
print("%s pause root order %s" % ("PASS:" if okp else "STOP:", labels))
bad += not okp
tabs = re.search(r'SETTINGS_TABS = \[([^\]]*)\]', code_of("src/game/settings.ts"))
okt = bool(tabs) and re.findall(r'"([^"]+)"', tabs.group(1)) == ["accessibility", "gameplay", "controls", "audio"]
print("%s Settings tabs %s (no Video tab)" % ("PASS:" if okt else "STOP:", tabs.group(1) if tabs else None))
bad += not okt
for f in ("src/game/save-settings-view.tsx", "src/game/settings.ts", "src/game/save-menu.ts"):
    if re.search(r'video', code_of(f), re.I):
        print("STOP: B3 %s mentions a Video tab in code" % f); bad += 1
for f in ("src/game/save-slots.ts", "src/game/save-menu.ts", "src/game/save-settings-view.tsx"):
    if re.search(r'Math\.max\(\s*0\s*,[^)]*affinity|affinity[^;\n]*Math\.max\(\s*0', code_of(f)):
        print("STOP: %s clamps affinity at 0" % f); bad += 1

# city-map fog is a list of hood ids; save-settings never reshapes it, and its own tests / probe use the list.
for f in ("src/game/save-slots.ts", "src/game/save-menu.ts", "src/game/save-settings-view.tsx", "src/game/settings.ts"):
    if "walkedCollectors" in code_of(f):
        print("STOP: B3 %s touches walkedCollectors (the fog list is city-map's)" % f); bad += 1
# quit-confirm copy is the spec sentence (save-settings.md section 2); no promise that Continue resumes the run
vcode = code_of("src/game/save-settings-view.tsx")
SENT = 'Unsaved progress since ${last ?? "you started"} will be lost.'
n_sent = vcode.count(SENT)
okq = n_sent == 2 and "still resumes" not in vcode and "Continue on the title" not in vcode and "Your progress is in a save slot." in vcode
qi = vcode.find("Quit to title?")
okq = okq and qi >= 0 and SENT in vcode[qi:qi + 400]
print("%s quit-confirm copy: spec sentence x%d (want 2: Load and Quit), no 'still resumes'" % ("PASS:" if okq else "STOP: B3", n_sent))
bad += not okq
tcode = code_of("scripts/wcd-rc7-save-settings.test.mjs")
okf = 'walkedCollectors: ["south-0", "south-3", "south-5"],' in tcode
print("%s test fixture uses city-map's hood-id list for the fog" % ("PASS:" if okf else "STOP: B3"))
bad += not okf
sys.exit(1 if bad else 0)
PY

  echo "== B4 behaviour probe (runs the project's own src/game)"
  local out rc
  out=$(node "$SS_DIR/probe.mjs" post "$SS_ROOT" 2>&1); rc=$?
  printf '%s\n' "$out"
  STOPS=$((STOPS + $(printf '%s\n' "$out" | grep -c '^STOP:' || true)))
  [ "$rc" -eq 0 ] || stop "B4 probe crashed (exit $rc)"

  echo "== B5 node --test scripts/wcd-rc7-save-settings.test.mjs (want 23 / 23)"
  out=$(node --test scripts/wcd-rc7-save-settings.test.mjs 2>&1); rc=$?
  printf '%s\n' "$out" | grep -E '^(✔|✖|ℹ (tests|pass|fail))' || true
  local t p f
  t=$(printf '%s\n' "$out" | sed -n 's/^ℹ tests \([0-9]*\)$/\1/p'); p=$(printf '%s\n' "$out" | sed -n 's/^ℹ pass \([0-9]*\)$/\1/p'); f=$(printf '%s\n' "$out" | sed -n 's/^ℹ fail \([0-9]*\)$/\1/p')
  if [ "$rc" -eq 0 ] && [ "$t" = 23 ] && [ "$p" = 23 ] && [ "$f" = 0 ]; then pass "B5 23 / 23"; else stop "B5 tests=$t pass=$p fail=$f rc=$rc (want 23 / 23 / 0)"; fi
}
run_all
echo
if [ "$STOPS" -gt 0 ]; then
  echo "STOP_TOTAL=$STOPS"
  echo "Part B failed. Do not publish. Paste this whole output and wait."
else
  echo "READY (then tsc, vite build and the full suite: failures stay PRE_FAIL, total = PRE_TOTAL + 23)"
fi
[ "$STOPS" -eq 0 ]
