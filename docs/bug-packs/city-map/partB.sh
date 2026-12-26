#!/usr/bin/env bash
# rc7-city-map Part B (Windy City Dreams only). Run from the project root AFTER safe.diff and h1.sh:
#   bash partB.sh [project-root]
# Prints PASS / STOP per check, then READY or STOP_TOTAL=N. Any STOP, non-zero exit or traceback means no READY.
# Searches skip // and /* */ comments. The stack list is read from the EXPECTED_STACK line of partA.sh (one list).
set -uo pipefail
CM_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
CM_ROOT="${1:-.}"
EXPECTED_STACK=$(sed -n 's/^EXPECTED_STACK="\(.*\)"$/\1/p' "$CM_DIR/partA.sh" | head -1)
STOPS=0
pass() { echo "PASS: $*"; }
stop() { echo "STOP: $*"; STOPS=$((STOPS + 1)); }
py() {
  local name="$1" src out rc
  src=$(cat)
  out=$(CITY_MAP_STACK="$EXPECTED_STACK" PYTHONPATH="$CM_DIR${PYTHONPATH:+:$PYTHONPATH}" python3 -c "$src" 2>&1); rc=$?
  printf '%s\n' "$out"
  local n; n=$(printf '%s\n' "$out" | grep -c '^STOP:' || true)
  STOPS=$((STOPS + n))
  if [ "$rc" -ne 0 ] || printf '%s\n' "$out" | grep -q '^Traceback'; then stop "$name crashed or failed (exit $rc)"; fi
}
run_all() {
  [ -n "$EXPECTED_STACK" ] || { stop "no EXPECTED_STACK line in $CM_DIR/partA.sh"; return; }
  local f0
  for f0 in readback_lib.py probe.mjs; do [ -f "$CM_DIR/$f0" ] || { stop "$f0 is not next to partB.sh ($CM_DIR)"; return; }; done
  cd "$CM_ROOT" || { stop "cannot cd to $CM_ROOT"; return; }
  CM_ROOT=$(pwd)
  CM_KEY=$(printf '%s' "$CM_ROOT" | sha256sum | cut -c1-12)
  CM_SNAP="${CITY_MAP_SNAP_DIR:-/tmp}/cm_snap_$CM_KEY.shas"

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
  if [ ! -f "$CM_SNAP" ]; then
    stop "B2 no Part A snapshot at $CM_SNAP (run partA.sh on this tree first)"
  else
    py B2 <<PY
from readback_lib import snapshot_lines
before = dict(l.split(" ", 1) for l in open("$CM_SNAP", encoding="utf-8").read().splitlines() if l.strip())
for l in snapshot_lines():
    f, h = l.split(" ", 1)
    print(("PASS: B2 %s unchanged" if before.get(f) == h else "STOP: B2 %s changed since Part A") % f)
PY
  fi

  echo "== B3 code checks (comments skipped)"
  py B3 <<'PY'
import re
from readback_lib import code_of, fn_body, count_code
def chk(ok, msg): print(("PASS: B3 " if ok else "STOP: B3 ") + msg)
cm = code_of("src/game/city-map.ts"); st = code_of("src/game/store.ts"); ov = code_of("src/game/overlay.tsx")
chk("export const BUS_FARE = 3;" in cm, "BUS_FARE = 3 (Canon §6 L211)")
chk("export const L_FARE = 0;" in cm, "L_FARE = 0 (OPEN-2)")
chk("export const TRAVEL_SLOTS_PLACEHOLDER = true;" in cm, "slot count labelled PLACEHOLDER")
chk('export const TIME_PAUSED_MODES: readonly Mode[] = ["map"];' in cm, "TIME_PAUSED_MODES = [\"map\"]")
chk('export const WAKING_MAP_KEY = "KeyM";' in cm, "WAKING_MAP_KEY = KeyM")
mk = fn_body(cm, "export function mapKeyOpens(", "): boolean")
chk("if (e.ctrlKey || e.metaKey || e.altKey) return false;" in mk, "mapKeyOpens refuses Ctrl / Cmd / Alt")
chk('if (scene === "dungeon" || isDreamScene(scene)) return e.code === "KeyM" || e.code === "KeyL";' in mk, "dungeon / dream keys unchanged (M or L)")
gh = fn_body(st, "goHood: (id, how, station) => {")
chk("advanceSlots(get().save, travelSlots(how))" in gh, "goHood spends travelSlots(how)")
chk(not re.search(r"advanceSlots\([^()]*,\s*\d+\s*\)", st), "no literal slot count passed to advanceSlots")
chk('"train"' not in gh, "goHood never enters the train scene")
chk("busOk(" not in st, "store no longer gates the bus on busOk")
chk(not re.search(r'how === "bus" \? \d', st), "no literal bus fare in store")
chk('how === "bus" ? BUS_FARE' in gh, "bus fare reads BUS_FARE")
ph = fn_body(st, "passHour: () => {")
chk("if (timePaused(get().mode)) return;" in ph, "passHour returns while the map is open")
chk(count_code("src/game/overlay.tsx", 'if (mapKeyOpens(e, st.save.scene)) st.setMode("map");') == 1, "overlay key handler uses mapKeyOpens once")
chk('e.code === "KeyM" || e.code === "KeyL"' not in ov, "old M-or-L waking bind removed")
chk('"KeyK"' not in ov, "overlay binds nothing to K")
chk(count_code("src/game/overlay.tsx", '{save.scene === "dungeon" && <DungeonMinimap />}') == 1, "dungeon minimap mount unchanged")
chk(count_code("src/game/overlay.tsx", "<WakingMinimapSlot scene={save.scene}>") == 1, "waking minimap mounted once")
mp = fn_body(ov, "function MapPanel()")
chk(mp.count("goHood(") == 1, "MapPanel calls goHood only from Confirm")
chk("Bus $5" not in ov, "no Bus $5 label")
txt = "".join(open(p, encoding="utf-8").read() for p in ["src/game/store.ts", "src/game/overlay.tsx", "src/game/neighborhoods.ts", "src/game/hood-design.ts"])
chk(not re.search(r"five-dollar|five dollars", txt), "no five-dollar bus copy left")
chk("walkedCollectors: migrateWalked(save, migrateMark(save))" in code_of("src/game/logic.ts"), "normalizeSave fills walkedCollectors")
chk("walkedCollectors: [...CITY_FOG_DAY1]" in code_of("src/game/content.ts"), "freshSave starts with Bronzeville only")
chk("walkedCollectors?: string[];" in code_of("src/game/types.ts"), "Save.walkedCollectors declared")
mv = code_of("src/game/city-minimap-view.tsx")
chk("rotate(${mini.rotation})" in mv and "rotation: 0" in cm, "minimap map layer uses rotation 0 (north-up)")
PY

  echo "== B4 behaviour probe (runs the project's own src/game)"
  local out rc
  out=$(node "$CM_DIR/probe.mjs" "$CM_ROOT" 2>&1); rc=$?
  printf '%s\n' "$out"
  STOPS=$((STOPS + $(printf '%s\n' "$out" | grep -c '^STOP:' || true)))
  [ "$rc" -eq 0 ] || stop "B4 probe crashed (exit $rc)"

  echo "== B5 node --test scripts/wcd-rc7-city-map.test.mjs (want 18 / 18)"
  out=$(node --test scripts/wcd-rc7-city-map.test.mjs 2>&1); rc=$?
  printf '%s\n' "$out" | grep -E '^(✔|✖|ℹ (tests|pass|fail))' || true
  local t p f
  t=$(printf '%s\n' "$out" | sed -n 's/^ℹ tests \([0-9]*\)$/\1/p'); p=$(printf '%s\n' "$out" | sed -n 's/^ℹ pass \([0-9]*\)$/\1/p'); f=$(printf '%s\n' "$out" | sed -n 's/^ℹ fail \([0-9]*\)$/\1/p')
  if [ "$rc" -eq 0 ] && [ "$t" = 18 ] && [ "$p" = 18 ] && [ "$f" = 0 ]; then pass "B5 18 / 18"; else stop "B5 tests=$t pass=$p fail=$f rc=$rc (want 18 / 18 / 0)"; fi
}
run_all
echo
if [ "$STOPS" -gt 0 ]; then
  echo "STOP_TOTAL=$STOPS"
  echo "Part B failed. Do not publish. Paste this whole output and wait."
else
  echo "READY (then tsc, vite build and the full suite: failures 48, total = PRE_TOTAL + 18)"
fi
[ "$STOPS" -eq 0 ]
