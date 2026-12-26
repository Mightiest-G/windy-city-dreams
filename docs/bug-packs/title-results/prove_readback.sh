#!/usr/bin/env bash
# rc7-title-results: prove Part A / Part B. Every plant must print STOP_TOTAL (no READY); the two controls must print READY.
# Local only (not uploaded). Trees: city_map_grok/_stack (Act II -> ... -> city-map) and title_results_base (= + save-settings, tag rc7-save-settings).
set -uo pipefail
PKG=/workspace/title_results_grok
ST=/workspace/city_map_grok/_stack
BASE=/workspace/ss_apply
OUT=$PKG/_proof; rm -rf "$OUT"; mkdir -p "$OUT"
export TITLE_RESULTS_SNAP_DIR=$OUT/snaps; mkdir -p "$TITLE_RESULTS_SNAP_DIR"
ACT1=/workspace/act1_v42b_sim; ACT2=/workspace/city_map_base
PASSN=0; FAILN=0
copy_tree() { rm -rf "$2"; mkdir -p "$2"; ( cd "$1" && tar --exclude=./Art --exclude=./public --exclude=./.vercel -cf - . ) | ( cd "$2" && tar -xf - ); ln -s "$1/public" "$2/public" 2>/dev/null || true; }
verdict() { # name file want
  local got=OTHER
  grep -q '^READY' "$2" && got=READY
  grep -q '^STOP_TOTAL=' "$2" && got=STOP
  if [ "$got" = "$3" ]; then PASSN=$((PASSN+1)); echo "ok   $1 -> $got"; else FAILN=$((FAILN+1)); echo "FAIL $1 -> $got (want $3)  [$2]"; fi
}
runA() { bash "$PKG/partA.sh" "$2" > "$OUT/$1.txt" 2>&1; verdict "$1" "$OUT/$1.txt" "$3"; }
runB() { bash "$PKG/partB.sh" "$2" > "$OUT/$1.txt" 2>&1; verdict "$1" "$OUT/$1.txt" "$3"; }
settag() { sed -i "s/export const BUILD_TAG = \".*\";/export const BUILD_TAG = \"$2\";/" "$1/src/game/build.ts"; }

echo "==== Part A: the save-settings stack is missing or lower (each must STOP) ===="
d=$OUT/a_act1;  copy_tree "$ACT1" "$d"; runA A_act1_only "$d" STOP
d=$OUT/a_act2;  copy_tree "$ACT2" "$d"; runA A_act2_only "$d" STOP
d=$OUT/a_hall;  copy_tree "$ST/s_hall" "$d"; runA A_hallcam_top "$d" STOP
d=$OUT/a_later; copy_tree "$ST/s_later" "$d"; runA A_latergates_top "$d" STOP
d=$OUT/a_diner; copy_tree "$ST/s_diner" "$d"; runA A_dinermall_top "$d" STOP
d=$OUT/a_city;  copy_tree "$ST/s_city" "$d"; runA A_citymap_top_no_save_settings "$d" STOP
echo "==== Part A: the save-settings tag forced onto incomplete trees (each must STOP) ===="
for src in a_act1:$ACT1 a_act2:$ACT2 a_hall:$ST/s_hall a_later:$ST/s_later a_diner:$ST/s_diner a_city:$ST/s_city; do
  n=${src%%:*}; d=$OUT/t_$n; copy_tree "${src#*:}" "$d"; settag "$d" rc7-save-settings; runA "A_tag_on_${n#a_}" "$d" STOP
done
echo "==== Part A: one missing predecessor marker on the full stack (each must STOP) ===="
for m in src/game/act1-v42b.ts scripts/wcd-rc7-act1-v42b.test.mjs scripts/wcd-affinity-raw.test.mjs src/game/act2-v11a.ts \
         scripts/wcd-rc7-act2-v11a.test.mjs scripts/wcd-rc7-hall-cam.test.mjs src/game/later-gates.ts src/game/later-gates.data.ts \
         scripts/wcd-rc7-later-gates.test.mjs src/game/storefront-assets.ts src/game/optional-kit.ts scripts/wcd-rc7-diner-mall.test.mjs \
         src/game/city-map.ts src/game/city-minimap-view.tsx scripts/wcd-rc7-city-map.test.mjs \
         src/game/save-slots.ts src/game/settings.ts src/game/save-menu.ts src/game/save-settings-view.tsx scripts/wcd-rc7-save-settings.test.mjs; do
  n=$(basename "$m" | tr '.' '_'); d=$OUT/m_$n; copy_tree "$BASE" "$d"; rm -f "$d/$m"; runA "A_missing_$n" "$d" STOP
done
for cm in affinity.ts:enforcedGatesAt camera.ts:housePreferSpot city-map.ts:mapKeyOpens save-menu.ts:installSaveMenu save-menu.ts:startNewGame save-menu.ts:openSaveLoad save-slots.ts:newestSlot save-settings-view.tsx:SaveSettingsLayer; do
  f=${cm%%:*}; fn=${cm#*:}; d=$OUT/mc_${fn}; copy_tree "$BASE" "$d"
  sed -i "s/export function $fn(/function $fn(/" "$d/src/game/$f"; runA "A_missing_code_marker_$fn" "$d" STOP
done
d=$OUT/m_hall_comment; copy_tree "$BASE" "$d"; sed -i 's/export function housePreferSpot(/\/\/ export function housePreferSpot(\nfunction housePreferSpot(/' "$d/src/game/camera.ts"; runA A_marker_only_in_comment "$d" STOP
echo "==== Part A: other plants (each must STOP) ===="
d=$OUT/p_applied; copy_tree "$BASE" "$d"; echo "export const X = 1;" > "$d/src/game/title-menu.ts"; runA A_partial_apply "$d" STOP
d=$OUT/p_results; copy_tree "$BASE" "$d"; sed -i 's/^export type Mode = "title" | /export type Mode = "title" | "results" | /' "$d/src/game/types.ts"; runA A_results_mode_already "$d" STOP
d=$OUT/p_anchor; copy_tree "$BASE" "$d"; sed -i 's/function placeOf(save: Save): string {/function placeOf(save: Save): string  {/' "$d/src/game/save-settings-view.tsx"; runA A_anchor_moved "$d" STOP
d=$OUT/p_crashA; copy_tree "$BASE" "$d"; printf '\n// invalid utf8: \xff\n' >> "$d/src/game/overlay.tsx"; runA A_crash_utf8 "$d" STOP
d=$OUT/p_porch1; copy_tree "$BASE" "$d"; settag "$d" rc7-porch1; runA A_porch1_tag "$d" STOP
d=$OUT/p_citytag; copy_tree "$BASE" "$d"; settag "$d" rc7-city-map; runA A_old_citymap_tag_on_full_stack "$d" STOP
echo "==== Part A control on the full stack (must be READY) ===="
d=$OUT/c_A; copy_tree "$BASE" "$d"; runA A_full_stack_control "$d" READY

echo "==== Part B: applied full stack, then one fault (each must STOP) ===="
applied() { # dir -> Part A snapshot, apply, H1
  copy_tree "$BASE" "$1"
  bash "$PKG/partA.sh" "$1" > "$1.partA.txt" 2>&1
  ( cd "$1" && patch -p1 -s --fuzz=0 --no-backup-if-mismatch < "$PKG/safe.diff" && bash "$PKG/h1.sh" > /dev/null )
}
plantB() { local n="$1"; shift; local d=$OUT/b_$n; applied "$d"; ( cd "$d" && "$@" ); runB "B_$n" "$d" STOP; }
py_sub() { python3 - "$@" <<'PY'
import sys
from pathlib import Path
f, old, new = sys.argv[1], sys.argv[2], sys.argv[3]
t = Path(f).read_text(encoding="utf-8"); assert t.count(old) >= 1, (f, old)
Path(f).write_text(t.replace(old, new, 1), encoding="utf-8")
PY
}
plantB quit_visible_web_row     py_sub src/game/title-menu.ts '  if (o.pc) rows.push({ id: "quit"' '  rows.push({ id: "quit"'
plantB quit_visible_web_bridge  py_sub src/game/title-menu.ts '  if (!hostBridge(g)) return false;
' ''
plantB credits_real_names       py_sub src/game/title-menu.ts 'CREDITS_NAME_LINE = "[Name to be added]"' 'CREDITS_NAME_LINE = "Gabriel Wright"'
plantB dreamstone_line_on_win   py_sub src/game/results.ts '  return out;
}

const lastLines' '  out.push({ id: "dreamstone", label: "Dreamstone", qty: 1 });
  return out;
}

const lastLines'
plantB damage_stats_shown       bash -c 'printf "\nconst DMG = \"Damage dealt\";\n" >> src/game/results-view.tsx'
plantB new_game_no_warning      py_sub src/game/save-settings-view.tsx ' warn={newGame && x.id === "auto" && x.state !== "empty" ? AUTOSAVE_WARNING : undefined}' ''
plantB new_game_warning_text    py_sub src/game/title-menu.ts 'AUTOSAVE_WARNING = "This run replaces it at its first checkpoint."' 'AUTOSAVE_WARNING = "Careful."'
plantB new_game_silent          py_sub src/game/title-menu.ts '  if (usedRows(listSlots())) openSaveLoad("save", true);
  else startNewGame(null);' '  startNewGame(null);'
plantB continue_old_route       py_sub src/game/title-menu.ts '  if (target.kind === "slot") return loadSlot(target.id);
' ''
plantB autosave_row_hidden      py_sub src/game/save-settings-view.tsx 'const shown = slots;' 'const shown = tab === "save" ? slots.filter((x) => x.id !== "auto" || !newGame) : slots;'
plantB slot_ids_to_manual       py_sub src/game/save-menu.ts 'SLOT_IDS.some((id)' 'MANUAL_SLOTS.some((id)'
plantB defeat_esc_closes        py_sub src/game/results-view.tsx 'else if (r.kind !== "defeat") closeResults(); // Esc' 'else closeResults(); // Esc'
plantB defeat_pad_b_closes      py_sub src/game/results-view.tsx 'else if (r.kind !== "defeat") closeResults(); // B' 'else closeResults(); // B'
plantB no_release_guard         py_sub src/game/results-view.tsx 'if (!guardReady()) {' 'if (false) {'
plantB credits_auto_timer       bash -c 'printf "\nwindow.setTimeout(() => closeCredits(), 5000);\n" >> src/game/title-view.tsx'
plantB results_auto_close       bash -c 'printf "\nwindow.setTimeout(() => closeResults(), 5000);\n" >> src/game/results-view.tsx'
plantB stone_exit_opens         py_sub src/game/results.ts ' || isStoneExit(next.banner)' ''
plantB time_runs_in_results     py_sub src/game/city-map.ts '["map", "results"]' '["map"]'
plantB journal_on_defeat        py_sub src/game/results.ts 'kind === "defeat") return' 'kind === "xdefeat") return'
plantB xp_arithmetic            bash -c 'printf "\nexport const BAD_XP = (n: number) => n * 18;\n" >> src/game/results.ts'
plantB affinity_clamped         bash -c 'printf "\nexport const affinityClamp = (a: number) => Math.max(0, a);\n" >> src/game/results.ts'
plantB overlay_old_title_back   bash -c 'printf "\nfunction Title({ started }: { started: boolean }) { return null; }\n" >> src/game/overlay.tsx'
plantB missing_save_settings    rm -f src/game/save-settings-view.tsx
plantB missing_marker_post      rm -f src/game/later-gates.data.ts
plantB forbidden_dungeon        bash -c 'echo "// planted" >> src/game/dungeon.ts'
plantB forbidden_dream          bash -c 'echo "// planted" >> src/game/dream.ts'
plantB n3_thief_return_gain     py_sub src/game/results.ts 'const net = row.qty - had - (back.bag[row.id] ?? 0);' 'const net = row.qty - had;'
plantB n4_bare_text_base        py_sub src/game/title-view.tsx 'text-base sm:text-lg text-mute' 'text-base text-mute'
plantB n5_no_pad_bridge         py_sub src/game/save-settings-view.tsx 'data-pad-root="screen"' 'data-pad-root="off"'
plantB n6_no_midfloor_note      py_sub src/game/results-view.tsx 'data-note="from-load"' 'data-note="off"'
plantB rg7_dreambar_note_back   bash -c 'printf "\nconst LEGACY = \"data-testid=\\\"level-up\\\"\";\n" >> src/game/overlay.tsx'
plantB rg7_results_banner_left  py_sub src/game/results.ts 'useGame.setState({ mode: "results", banner: null });' 'useGame.setState({ mode: "results" });'
plantB rg7_redundant_journal    py_sub src/game/results-view.tsx 'Max HP {r.level.hpBefore} → {r.level.hpAfter}' 'Max HP {r.level.hpBefore} → {r.level.hpAfter}. 1 point to spend in the Journal.'
plantB crash_utf8               bash -c 'printf "\n// invalid utf8: \xff\n" >> src/game/results.ts'
plantB tag_not_bumped           sed -i 's/export const BUILD_TAG = "rc7-title-results";/export const BUILD_TAG = "rc7-save-settings";/' src/game/build.ts
echo "==== Part B control (must be READY) ===="
d=$OUT/c_B; applied "$d"; runB B_full_stack_control "$d" READY

echo
echo "PROVE_OUT=$OUT"
echo "PROVE_PASS=$PASSN PROVE_FAIL=$FAILN"
[ "$FAILN" -eq 0 ]
