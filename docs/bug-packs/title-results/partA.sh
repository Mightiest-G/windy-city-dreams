#!/usr/bin/env bash
# ---------------------------------------------------------------------------------------------------------------
# EXPECTED PREDECESSOR STACK (the one explicit list; publish order before rc7-title-results). If a package drops out of the
# publish order, delete its key:tag pair HERE and nowhere else. Part A accepts ONLY the last tag in this list, and only
# when the markers of EVERY package in the list are present together (AND, never OR).
EXPECTED_STACK="act1:rc7-act1-v42b affinity:rc7-affinity-raw act2:rc7-act2-v11a hall-cam:rc7-hall-cam later-gates:rc7-later-gates diner-mall:rc7-diner-mall city-map:rc7-city-map save-settings:rc7-save-settings"
# ---------------------------------------------------------------------------------------------------------------
# rc7-title-results Part A (Windy City Dreams only). Run from the project root BEFORE anything is applied:
#   bash partA.sh [project-root]
# Prints PASS / STOP per check, then READY or STOP_TOTAL=N. Any STOP, non-zero exit or traceback means no READY.
# Searches skip // and /* */ comments. This script never ends your shell and writes nothing in the project.
set -uo pipefail
TR_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
TR_ROOT="${1:-.}"
STOPS=0
pass() { echo "PASS: $*"; }
stop() { echo "STOP: $*"; STOPS=$((STOPS + 1)); }
py() { # name; python source on stdin. STOP on rc != 0, a traceback, or any STOP: line.
  local name="$1" src out rc
  src=$(cat)
  out=$(TITLE_RESULTS_STACK="$EXPECTED_STACK" PYTHONPATH="$TR_DIR${PYTHONPATH:+:$PYTHONPATH}" python3 -c "$src" 2>&1); rc=$?
  printf '%s\n' "$out"
  local n; n=$(printf '%s\n' "$out" | grep -c '^STOP:' || true)
  STOPS=$((STOPS + n))
  if [ "$rc" -ne 0 ] || printf '%s\n' "$out" | grep -q '^Traceback'; then stop "$name crashed or failed (exit $rc)"; fi
}
run_all() {
  cd "$TR_ROOT" || { stop "cannot cd to $TR_ROOT"; return; }
  TR_ROOT=$(pwd)
  local f
  for f in readback_lib.py safe.diff SHA256SUMS partB.sh h1.sh; do
    [ -f "$TR_DIR/$f" ] || { stop "$f is not next to partA.sh ($TR_DIR)"; return; }
  done
  TR_KEY=$(printf '%s' "$TR_ROOT" | sha256sum | cut -c1-12)
  TR_SNAP="${TITLE_RESULTS_SNAP_DIR:-/tmp}/tr_snap_$TR_KEY.shas"

  echo "== A0 upload set intact (sha256sum -c SHA256SUMS in the package folder)"
  if (cd "$TR_DIR" && sha256sum -c --quiet SHA256SUMS); then pass "A0 every file in SHA256SUMS matches"; else stop "A0 SHA256SUMS does not verify; re-upload the package"; fi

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
from readback_lib import NEW_FILES, code_of, count_code
for f in NEW_FILES:
    print(("STOP: A2 %s already exists (a partial earlier apply? paste and wait)" if Path(f).exists() else "PASS: A2 %s absent") % f)
n = count_code("src/game/types.ts", '| "results"')
print("STOP: A2 types.ts already has a results mode" if n else "PASS: A2 no results mode in types.ts")
hits = [str(p) for p in Path("src").rglob("*.ts*") if any(k in code_of(str(p)) for k in ("installResults(", "wcdClient", "TitleScreen", "ResultsLayer"))]
print("STOP: A2 title / results code already present: %s" % hits if hits else "PASS: A2 no title / results code in src")
PY

  echo "== A3 patch anchors (code only, comments skipped) and live cite lines (cite drift vs title-results.md §6)"
  py A3 <<'PY'
from readback_lib import count_code, code_lines
want = [
  ("src/game/types.ts", 'export type Mode = "title" | "play" | "phone" | "map" | "journal" | "dialogue" | "combat" | "pause" | "popup";', 1, "types.ts:31 (Mode has no results mode)"),
  ("src/game/city-map.ts", 'export const TIME_PAUSED_MODES: readonly Mode[] = ["map"];', 1, None),
  ("src/game/save-menu.ts", 'const used = MANUAL_SLOTS.some((id) => readSlot(id).state !== "empty");', 1, None),
  ("src/game/save-menu.ts", "  MANUAL_SLOTS,", 1, None),
  ("src/game/save-menu.ts", "export function startNewGame(slot: ManualSlot | null): void {", 1, None),
  ("src/game/save-menu.ts", 'export function openSaveLoad(tab: "save" | "load", newGame = false): void {', 1, None),
  ("src/game/save-slots.ts", "export function newestSlot(", 1, None),
  ("src/game/save-settings-view.tsx", 'import type { Save } from "./types";', 1, None),
  ("src/game/save-settings-view.tsx", "function placeOf(save: Save): string {", 1, None),
  ("src/game/save-settings-view.tsx", "const slotName = (id: SlotId) =>", 1, None),
  ("src/game/save-settings-view.tsx", "function SlotRow({ st, selected, onPick }: { st: SlotState; selected: boolean; onPick: () => void }) {", 1, None),
  ("src/game/save-settings-view.tsx", 'const shown = tab === "save" ? slots.filter((x) => x.id !== "auto" || !newGame) : slots;', 1, None),
  ("src/game/save-settings-view.tsx", "<SlotRow key={String(x.id)} st={x} selected={x.id === sel} onPick={() => setSel(x.id)} />", 1, None),
  ("src/game/save-settings-view.tsx", 'title = "Overwrite this save?";', 1, None),
  ("src/game/save-settings-view.tsx", 'action = "Overwrite";', 1, None),
  ("src/game/save-settings-view.tsx", '<p className="mt-2 text-sm text-paper">{body}</p>', 1, None),
  ("src/game/save-settings-view.tsx", '{mode === "title" && !screen && (', 1, None),
  ("src/game/overlay.tsx", "function Title({ started }: { started: boolean }) {", 1, "overlay.tsx:290 (one-card Title)"),
  ("src/game/overlay.tsx", '{mode === "title" && <Title started={save.started} />}', 1, "overlay.tsx:1584 (Title mount)"),
  ("src/game/overlay.tsx", "function LoadingScreen({ place }: { place: string }) {", 1, "overlay.tsx:339 (LoadingScreen)"),
  ("src/game/overlay.tsx", "<SaveSettingsLayer />", 1, None),
  ("src/game/overlay.tsx", 'import { SaveSettingsLayer, askQuit, openSaveLoad, openSettings } from "./save-settings-view";', 1, None),
  ("src/game/overlay.tsx", "unlockAudio();", 3, "overlay.tsx:308 / :317 (Start / Continue) and the visibilitychange wake"),
  ("src/game/interact.ts", 'if (st.mode === "title") return;', 1, "interact.ts:100 (Esc on the title is a no-op)"),
  ("src/game/dungeon.ts", "export function onDreamWin(save: Save, enemyId: string): Save {", 1, "dungeon.ts:394 (onDreamWin)"),
  ("src/game/dungeon.ts", "export function dreamDefeat(save: Save): Save {", 1, "dungeon.ts:564 (dreamDefeat)"),
  ("src/game/dungeon.ts", 'export const FALL_LINE = "You fall through. Half of what you carried is gone. You land whole.";', 1, "dungeon.ts:1720 (FALL_LINE)"),
  ("src/game/dungeon.ts", 'export const STAIRS_OPEN_LINE = "The floor\'s bosses are down. The stairs open.";', 1, "dungeon.ts:443 (STAIRS_OPEN_LINE)"),
  ("src/game/dungeon.ts", "export const defeatKeep = (n: number) => n - Math.floor(n / 2);", 1, "dungeon.ts:557 (defeatKeep)"),
  ("src/game/dream.ts", "export function levelFromXp(xp: number): { level: number; have: number; need: number } {", 1, "dream.ts:696 (levelFromXp)"),
  ("src/game/dream.ts", "export const CURRENCY = \"Dreamage\";", 1, "dream.ts:162 (CURRENCY)"),
  ("src/game/store.ts", "The Dreamstone opens the floor. You drop at the crossroads.", 1, "store.ts leaveHall banner (a stone exit is not a fight end)"),
  ("src/game/audio.ts", "export function unlockAudio() {", 1, "audio.ts:5-9 (unlockAudio)"),
  ("src/game/store.ts", "function levelNote(prevXp: number, save: Save, banner: string | null) {", 1, "store.ts:142 (RG7 sole level-up banner)"),
  ("src/game/overlay.tsx", 'data-testid="level-up"', 1, "overlay.tsx DreamBar 4 s HP note (removed by RG7)"),
  ("scripts/wcd-rc5bal7b.test.mjs", 'data-testid="level-up"', 1, "wcd-rc5bal7b.test.mjs (updated by RG7)"),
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
open("$TR_SNAP", "w", encoding="utf-8").write("\n".join(lines) + "\n")
print("\n".join(lines))
print("PASS: A4 recorded %d entries in $TR_SNAP" % len(lines))
PY

  echo "== A5 patch -p1 --dry-run --fuzz=0 of safe.diff (nothing is written)"
  if command -v patch >/dev/null 2>&1; then
    local dry rc
    dry=$(patch -p1 --dry-run --fuzz=0 --no-backup-if-mismatch < "$TR_DIR/safe.diff" 2>&1); rc=$?
    printf '%s\n' "$dry"
    if [ "$rc" -ne 0 ] || printf '%s\n' "$dry" | grep -qE 'FAILED|fuzz|reject'; then stop "A5 safe.diff does not apply cleanly (rc=$rc); paste and wait, do not hand-merge"; else pass "A5 safe.diff dry-run applies (offsets are fine; fuzz is refused)"; fi
  else
    stop "A5 patch is not installed"
  fi

  echo "== A6 suite baseline (record, do not skip)"
  echo "Run: node --test 'scripts/**/*.test.mjs'   Record PRE_TOTAL and PRE_FAIL (Grok: 48; the local sim: 8 known og:image / grok-pwa-plugin failures)."
  echo "After the merge: failures stay exactly PRE_FAIL and total = PRE_TOTAL + 35."
  pass "A6 recording rule stated"

  echo "== A7 planted-tag check (throwaway file; this tree is not edited)"
  local tmp; tmp=$(mktemp -d /tmp/tr_a7.XXXXXX)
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
