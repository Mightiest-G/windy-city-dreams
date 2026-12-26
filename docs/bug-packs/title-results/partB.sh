#!/usr/bin/env bash
# rc7-title-results Part B (Windy City Dreams only). Run from the project root AFTER safe.diff and h1.sh:
#   bash partB.sh [project-root]
# Prints PASS / STOP per check, then READY or STOP_TOTAL=N. Any STOP, non-zero exit or traceback means no READY.
# Searches skip // and /* */ comments. The stack list is read from the EXPECTED_STACK line of partA.sh (one list).
set -uo pipefail
TR_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
TR_ROOT="${1:-.}"
EXPECTED_STACK=$(sed -n 's/^EXPECTED_STACK="\(.*\)"$/\1/p' "$TR_DIR/partA.sh" | head -1)
STOPS=0
pass() { echo "PASS: $*"; }
stop() { echo "STOP: $*"; STOPS=$((STOPS + 1)); }
py() {
  local name="$1" src out rc
  src=$(cat)
  out=$(TITLE_RESULTS_STACK="$EXPECTED_STACK" PYTHONPATH="$TR_DIR${PYTHONPATH:+:$PYTHONPATH}" python3 -c "$src" 2>&1); rc=$?
  printf '%s\n' "$out"
  local n; n=$(printf '%s\n' "$out" | grep -c '^STOP:' || true)
  STOPS=$((STOPS + n))
  if [ "$rc" -ne 0 ] || printf '%s\n' "$out" | grep -q '^Traceback'; then stop "$name crashed or failed (exit $rc)"; fi
}
run_all() {
  [ -n "$EXPECTED_STACK" ] || { stop "no EXPECTED_STACK line in $TR_DIR/partA.sh"; return; }
  local f0
  for f0 in readback_lib.py probe.mjs; do [ -f "$TR_DIR/$f0" ] || { stop "$f0 is not next to partB.sh ($TR_DIR)"; return; }; done
  cd "$TR_ROOT" || { stop "cannot cd to $TR_ROOT"; return; }
  TR_ROOT=$(pwd)
  TR_KEY=$(printf '%s' "$TR_ROOT" | sha256sum | cut -c1-12)
  TR_SNAP="${TITLE_RESULTS_SNAP_DIR:-/tmp}/tr_snap_$TR_KEY.shas"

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
  if [ ! -f "$TR_SNAP" ]; then
    stop "B2 no Part A snapshot at $TR_SNAP (run partA.sh on this tree first)"
  else
    py B2 <<PY
from readback_lib import snapshot_lines
before = dict(l.split(" ", 1) for l in open("$TR_SNAP", encoding="utf-8").read().splitlines() if l.strip())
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
tm = code_of("src/game/title-menu.ts"); tv = code_of("src/game/title-view.tsx"); rs = code_of("src/game/results.ts"); rv = code_of("src/game/results-view.tsx")
ov = code_of("src/game/overlay.tsx"); ssv = code_of("src/game/save-settings-view.tsx"); sm = code_of("src/game/save-menu.ts")
# --- title: Continue, New game, Load go through save-settings' rows
cf = fn_body(tm, "export function continueFromTitle(")
chk("continueTarget(listSlots()" in cf and "loadSlot(target.id)" in cf, "Continue loads the newest of the 4 rows through loadSlot (save-settings' slot route)")
chk(cf.count("continueGame()") == 1 and "target.kind" in cf and cf.index("loadSlot(") < cf.index("continueGame()"), "the old single-save route is only the kept-run fallback, after the slot route")
ng = fn_body(tm, "export function newGameFromTitle(")
chk('usedRows(listSlots())' in ng and 'openSaveLoad("save", true)' in ng and "startNewGame(null)" in ng, "New game: any of the 4 rows used opens the slot picker; none starts at once")
chk(".newGame()" not in ng and "freshSave" not in ng, "New game never calls store.newGame directly (silent overwrite)")
chk(not re.search(r"localStorage|wcd/slot_|wcd/auto|wcd-save-v1|LEGACY_KEY", tm + tv), "no slot storage route of its own in the title")
chk('export const AUTOSAVE_WARNING = "This run replaces it at its first checkpoint.";' in tm, "autosave warning copy (T1 W1)")
chk('export const NEW_GAME_CONFIRM_ACTION = "Overwrite and start";' in tm and '"Start a new game in Slot "' in tm and "will be replaced by the new game. This cannot be undone." in tm, "New game confirm copy")
chk(count_code("src/game/save-settings-view.tsx", 'warn={newGame && x.id === "auto" && x.state !== "empty" ? AUTOSAVE_WARNING : undefined}') == 1 and "⚠ {warn}" in ssv, "the autosave row shows the warning line in New game")
chk("NEW_GAME_CONFIRM_TITLE(confirm.slot)" in ssv and "NEW_GAME_CONFIRM_ACTION" in ssv and "NEW_GAME_CONFIRM_BODY(confirm.slot)" in ssv, "the slot confirm is reused and worded for New game")
chk("ref={cancelRef}" in ssv and "cancelRef.current?.focus()" in ssv, "Cancel keeps the default focus")
chk('const shown = tab === "save"' not in ssv and "const shown = slots;" in ssv, "the autosave row is listed in New game (read-only)")
chk('<MenuBtn onClick={() => openSaveLoad("load")}>Load</MenuBtn>' not in ssv, "the interim top-right Load / Settings buttons are gone")
chk("SLOT_IDS.some((id) => readSlot(id).state !== \"empty\")" in sm and "MANUAL_SLOTS" not in sm, "save-menu's newGame wrapper counts the autosave row")
chk("export function SlotRow" not in ssv and "function SlotRow(" in ssv and "function ConfirmModal(" in ssv and not re.search(r"function (SlotRow|ConfirmModal)", tv), "slot list and confirm are save-settings' own, not copied")
# --- title: Quit only in a PC client, credits, eyebrow, press-start
chk("isPcClient()" in tv and 'rows.push({ id: "quit"' in tm and "if (o.pc)" in tm, "Quit row only when pc")
pc = fn_body(tm, "export function isPcClient(")
chk("hostBridge(g)" in pc and "(pointer: coarse)" in pc, "isPcClient needs a host bridge and refuses a phone")
chk("export function hostBridge(" in tm and "wcdClient" in tm, "the bridge is window.wcdClient")
chk('export const EYEBROW = "Act I · The Mundane";' in tm and "EYEBROW" in tv, "eyebrow kept (T4a)")
chk(not re.search(r"W walks|A turns left|The L opens when", tv), "controls paragraph left the title")
chk(not re.search(r"text-xs|text-sm|text-\[10px\]", tv + rv) and not re.search(r"\btext-base\b(?!\s+sm:text-lg\b)", tv + rv), "N4: no sub-18 px text classes (or bare text-base without sm:text-lg) in title-view or results-view")
ps = tv[tv.index("function PressStart"):tv.index("function TitleMenu")]
chk("pressStart()" in ps and "openMenu()" in ps and '"keyup"' in ps and "onPointerUp" in ps, "press-start: unlock on the press, menu on release")
chk('a === "back"' not in ps, "press-start: B / Back does nothing")
chk(re.search(r'e.code === "Escape"[^;]{0,40}backToPress\(\)', tv) is not None or "else if (e.code === \"Escape\") backToPress();" in tv, "menu Esc returns to press-start")
chk("export function isStartKey" in tm and 'e.code === "Escape"' in fn_body(tm, "export function isStartKey(", "): boolean"), "Esc never starts")
chk(count_code("src/game/overlay.tsx", "<TitleScreen />") == 1 and not re.search(r"function Title\(", ov) and "<Title " not in ov, "overlay mounts TitleScreen once; the one-card Title is gone")
chk(count_code("src/game/overlay.tsx", "<ResultsLayer />") == 1, "overlay mounts ResultsLayer once")
chk('document.addEventListener("visibilitychange", wake)' in ov, "the visibilitychange unlockAudio stays")
cr = code_of("src/game/title-menu.ts")
chk('CREDITS_NAME_LINE = "[Name to be added]"' in cr and "CREDITS_SCROLL_PX_S = 60" in cr and "CREDITS_FAST_FACTOR = 4" in cr, "credits: placeholder name line, 60 px/s, 4x")
# --- results
chk('| "results";' in code_of("src/game/types.ts"), "Mode has results")
chk('TIME_PAUSED_MODES: readonly Mode[] = ["map", "results"]' in code_of("src/game/city-map.ts"), "game time is frozen in results")
chk("setTimeout" not in rv + rs + tv + tm and "setInterval" not in rv + rs + tv + tm, "no timers in the title or Results (no auto-close, no auto credits)")
win = fn_body(rs, "function itemsOf(")
chk(win != "" and not re.search(r"dreamStones|dreamstone|Dreamstone", win), "win items carry no Dreamstone row (R3a)")
chk(not re.search(r"Dreamstone|Journal line|journal line|hit rate|Hit rate|damage|Damage", rv.replace("Journal", "")), "Results view has no Dreamstone, journal-line or damage rows (R3a / R4a)")
chk(not re.search(r"\* ?18|18 ?\*|\* ?8\b|100 \*|\*\* ?2", rs), "Results holds no XP arithmetic (R2a: the build rule)")
chk("levelFromXp(" in rs and "gainBetween(" in rs, "XP and level read the build's own functions")
chk("export const CHECKPOINT_ON_CLEAR = false;" in rs and "autosaveNow" not in rs + rv, "Results adds no autosave write")
chk(re.search(r'e.code === "Escape"[\s\S]{0,260}r.kind !== "defeat"[\s\S]{0,40}closeResults\(\)', rv) is not None, "Esc closes Victory only; Defeat ignores it")
chk(re.search(r'a === "back"[\s\S]{0,260}r.kind !== "defeat"[\s\S]{0,40}closeResults\(\)', rv) is not None, "pad B closes Victory only; Defeat ignores it")
chk("export function openJournalFromResults" in rs and 'kind === "defeat") return' in rs, "no Journal on Defeat")
chk("if (!guardReady()) {" in rv and rv.count("guardReady()") >= 2 and "stopImmediatePropagation()" in rv and "inputDown(" in rv, "release guard and swallowed play binds")
chk("isStoneExit(next.banner)" in rs and "Dreamstone opens the floor" in rs, "a Dreamstone exit is not a fight end")
chk('["continue", "log", "journal"]' in rv and '["continue", "log"]' in rv, "button focus order 1 Continue, 2 Review log, 3 Journal (Defeat: no Journal)")
chk("REVIEW_LOG_LINES = 6" in rs, "Review log keeps the last 6 lines")
chk("affinity" not in (rs + tm + tv + rv), "title and Results never touch affinity (stays -500..+500, no clamp to 0)")
# --- GM review fixes: N3, N5, N6, RG7
mp = code_of("src/game/menu-pad.ts")
st = code_of("src/game/store.ts")
chk("export function returnedBetween(" in rs and "back.stones" in rs and "back.bag[row.id]" in rs, "N3: thief-returned items netted out of gains in gainBetween")
chk("export function menuPadAct(" in mp and "export function stepIndex(" in mp and "export function nudgeValue(" in mp, "N5: menu-pad bridge helpers present")
chk(ssv.count('data-pad-root="screen"') >= 2 and ssv.count('data-pad-root="confirm"') >= 2 and "menuPadAct(" in ssv and "padEdges(" in ssv and "menuBack()" in ssv, "N5: save-settings-view mounts pad bridge for screens and confirms")
chk('export const LOAD_NOTE = "Counted since you loaded this save";' in rs and 'data-note="from-load"' in rv and "LOAD_NOTE" in rv, "N6: mid-floor load note present")
chk("export function levelNote(" in st and "sheet({ ...save, xp: prevXp }).hp" in st and "Max HP ${before} → ${after}." in st, "RG7: store.ts levelNote is the sole normal-kill level-up banner with Max HP")
chk('data-testid="level-up"' not in ov and "levelUpNote(" not in ov, "RG7: separate 4 s DreamBar HP note removed from overlay.tsx")
chk('useGame.setState({ mode: "results", banner: null });' in rs, "RG7: openResults clears the top banner so nothing lingers")
chk('data-level-up="results"' in rv and "to spend in the Journal" not in rv, "RG7: Results level-up block drops redundant Journal sentence")
PY

  echo "== B4 behaviour probe (runs the project's own src/game)"
  local out rc
  out=$(node "$TR_DIR/probe.mjs" "$TR_ROOT" 2>&1); rc=$?
  printf '%s\n' "$out"
  STOPS=$((STOPS + $(printf '%s\n' "$out" | grep -c '^STOP:' || true)))
  [ "$rc" -eq 0 ] || stop "B4 probe crashed (exit $rc)"

  echo "== B5 node --test scripts/wcd-rc7-title-results.test.mjs (want 35 / 35)"
  out=$(node --test scripts/wcd-rc7-title-results.test.mjs 2>&1); rc=$?
  printf '%s\n' "$out" | grep -E '^(✔|✖|ℹ (tests|pass|fail))' || true
  local t p f
  t=$(printf '%s\n' "$out" | sed -n 's/^ℹ tests \([0-9]*\)$/\1/p'); p=$(printf '%s\n' "$out" | sed -n 's/^ℹ pass \([0-9]*\)$/\1/p'); f=$(printf '%s\n' "$out" | sed -n 's/^ℹ fail \([0-9]*\)$/\1/p')
  if [ "$rc" -eq 0 ] && [ "$t" = 35 ] && [ "$p" = 35 ] && [ "$f" = 0 ]; then pass "B5 35 / 35"; else stop "B5 tests=$t pass=$p fail=$f rc=$rc (want 35 / 35 / 0)"; fi
}
run_all
echo
if [ "$STOPS" -gt 0 ]; then
  echo "STOP_TOTAL=$STOPS"
  echo "Part B failed. Do not publish. Paste this whole output and wait."
else
  echo "READY (then tsc, vite build and the full suite: failures stay PRE_FAIL, total = PRE_TOTAL + 35; do NOT re-run city-map Part B after this package)"
fi
[ "$STOPS" -eq 0 ]
