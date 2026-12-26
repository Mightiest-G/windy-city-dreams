#!/usr/bin/env bash
# rc7-save-settings: prove Part A / Part B. Every plant must print STOP_TOTAL (no READY); the two controls must print READY.
# Local only (not uploaded). Trees: city_map_grok/_stack (Act II -> hall-cam -> later-gates -> diner-mall draft) and ss_pre
# (= later-gates -> diner-mall v3 -> city-map, tag rc7-city-map: the real stack before save-settings).
set -uo pipefail
PKG=/workspace/save_settings_grok
ST=/workspace/city_map_grok/_stack
BASE=/workspace/ss_pre
OUT=$PKG/_proof; rm -rf "$OUT"; mkdir -p "$OUT"
export SAVE_SETTINGS_SNAP_DIR=$OUT/snaps; mkdir -p "$SAVE_SETTINGS_SNAP_DIR"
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
rmtree() { rm -rf "$1"; }

echo "==== Part A: a lower stack (each must STOP) ===="
d=$OUT/a_act1;  copy_tree "$ACT1" "$d"; runA A_act1_only "$d" STOP; rmtree "$d"
d=$OUT/a_act2;  copy_tree "$ACT2" "$d"; runA A_act2_only "$d" STOP; rmtree "$d"
d=$OUT/a_hall;  copy_tree "$ST/s_hall" "$d"; runA A_hallcam_top "$d" STOP; rmtree "$d"
d=$OUT/a_later; copy_tree "$ST/s_later" "$d"; runA A_latergates_top "$d" STOP; rmtree "$d"
d=$OUT/a_diner; copy_tree "$ST/s_diner" "$d"; runA A_dinermall_top_no_citymap "$d" STOP; rmtree "$d"
echo "==== Part A: the city-map tag forced onto incomplete trees (each must STOP) ===="
for src in a_act1:$ACT1 a_act2:$ACT2 a_hall:$ST/s_hall a_later:$ST/s_later a_diner:$ST/s_diner; do
  n=${src%%:*}; d=$OUT/t_$n; copy_tree "${src#*:}" "$d"; settag "$d" rc7-city-map; runA "A_tag_on_${n#a_}" "$d" STOP; rmtree "$d"
done
echo "==== Part A: one missing predecessor marker on the full stack (each must STOP) ===="
for m in src/game/act1-v42b.ts scripts/wcd-rc7-act1-v42b.test.mjs scripts/wcd-affinity-raw.test.mjs src/game/act2-v11a.ts \
         scripts/wcd-rc7-act2-v11a.test.mjs scripts/wcd-rc7-hall-cam.test.mjs src/game/later-gates.ts src/game/later-gates.data.ts \
         scripts/wcd-rc7-later-gates.test.mjs src/game/storefront-assets.ts src/game/optional-kit.ts scripts/wcd-rc7-diner-mall.test.mjs \
         src/game/city-map.ts src/game/city-minimap-view.tsx scripts/wcd-rc7-city-map.test.mjs; do
  n=$(basename "$m" | tr '.' '_'); d=$OUT/m_$n; copy_tree "$BASE" "$d"; rm -f "$d/$m"; runA "A_missing_$n" "$d" STOP; rmtree "$d"
done
for cm in affinity.ts:enforcedGatesAt camera.ts:housePreferSpot city-map.ts:mapKeyOpens city-map.ts:migrateWalked; do
  f=${cm%%:*}; fn=${cm#*:}; d=$OUT/mc_${fn}; copy_tree "$BASE" "$d"
  sed -i "s/export function $fn(/function $fn(/" "$d/src/game/$f"; runA "A_missing_code_marker_$fn" "$d" STOP; rmtree "$d"
done
for cm in DINER_2774 LEGACY_ASSET_NAMES HOTDOG_2780_SLOT; do
  d=$OUT/mv_$cm; copy_tree "$BASE" "$d"; sed -i "s/export const $cm\b/const $cm/" "$d/src/game/storefront-assets.ts"; runA "A_diner_v3_marker_$cm" "$d" STOP; rmtree "$d"
done
d=$OUT/m_hall_comment; copy_tree "$BASE" "$d"; sed -i 's/export function housePreferSpot(/\/\/ export function housePreferSpot(\nfunction housePreferSpot(/' "$d/src/game/camera.ts"; runA A_marker_only_in_comment "$d" STOP; rmtree "$d"
echo "==== Part A: other plants (each must STOP) ===="
d=$OUT/p_applied; copy_tree "$BASE" "$d"; echo "export const X = 1;" > "$d/src/game/save-slots.ts"; runA A_partial_apply "$d" STOP; rmtree "$d"
d=$OUT/p_anchor; copy_tree "$BASE" "$d"; sed -i 's/if (option === "leave" \&\& !popup.armed) {/if (option === "leave" \&\& !popup.armed ) {/' "$d/src/game/store.ts"; runA A_anchor_moved "$d" STOP; rmtree "$d"
d=$OUT/p_esc; copy_tree "$BASE" "$d"; sed -i 's/st.closePanels();/st.setMode("pause");/' "$d/src/game/interact.ts"; runA A_dungeon_esc_changed "$d" STOP; rmtree "$d"
d=$OUT/p_crashA; copy_tree "$BASE" "$d"; printf '\n// invalid utf8: \xff\n' >> "$d/src/game/overlay.tsx"; runA A_crash_utf8 "$d" STOP; rmtree "$d"
d=$OUT/p_porch1; copy_tree "$BASE" "$d"; settag "$d" rc7-porch1; runA A_porch1_tag "$d" STOP; rmtree "$d"
d=$OUT/p_ssTag; copy_tree "$BASE" "$d"; settag "$d" rc7-save-settings; runA A_already_final_tag "$d" STOP; rmtree "$d"
d=$OUT/p_pre_probe; copy_tree "$BASE" "$d"; sed -i 's/export function clampAffinity(/function clampAffinityX(/' "$d/src/game/affinity.ts"; runA A_probe_pre_affinity_broken "$d" STOP; rmtree "$d"
echo "==== Part A control on the full stack (must be READY) ===="
d=$OUT/c_A; copy_tree "$BASE" "$d"; runA A_full_stack_control "$d" READY; rmtree "$d"

echo "==== Part B: applied full stack, then one fault (each must STOP) ===="
applied() { # dir -> Part A snapshot, apply, H1
  copy_tree "$BASE" "$1"
  bash "$PKG/partA.sh" "$1" > "$1.partA.txt" 2>&1
  ( cd "$1" && patch -p1 -s --fuzz=0 --no-backup-if-mismatch < "$PKG/safe.diff" && bash "$PKG/h1.sh" > /dev/null )
}
plantB() { local n="$1"; shift; local d=$OUT/b_$n; applied "$d"; ( cd "$d" && "$@" ); runB "B_$n" "$d" STOP; rmtree "$d"; }
py_sub() { python3 - "$@" <<'PY'
import sys
from pathlib import Path
f, old, new = sys.argv[1], sys.argv[2], sys.argv[3]
t = Path(f).read_text(encoding="utf-8"); assert t.count(old) >= 1, (f, old)
Path(f).write_text(t.replace(old, new, 1), encoding="utf-8")
PY
}
plantB fog_fixture_object_shape py_sub scripts/wcd-rc7-save-settings.test.mjs 'walkedCollectors: ["south-0", "south-3", "south-5"],' 'walkedCollectors: { bronzeville: [1, 2, 3], loop: [7] },'
plantB fog_test_skipped        py_sub scripts/wcd-rc7-save-settings.test.mjs 'test("city-map fog is a list' 'test.skip("city-map fog is a list'
plantB fog_touched_by_slots    bash -c 'printf "\nexport const FOG = (s: { walkedCollectors?: unknown }) => s.walkedCollectors;\n" >> src/game/save-slots.ts'
plantB fog_dropped_on_load     py_sub src/game/save-slots.ts 'const normal = normalizeSave({ ...rec.save, started: true });' 'const normal = normalizeSave({ ...rec.save, started: true, walkedCollectors: undefined });'
plantB affinity_clamped_on_load py_sub src/game/save-slots.ts 'return reconcileManualLoad(normal, readLedger(s));' 'return reconcileManualLoad({ ...normal, affinity: Object.fromEntries(Object.entries(normal.affinity).map(([k, v]) => [k, Math.max(0, v as number)])) } as Save, readLedger(s));'
plantB held_key_guard_removed  py_sub src/game/save-slots.ts 'return ensureMigrated().status !== "hold";' 'return true;'
plantB autosave_second_file    py_sub src/game/save-slots.ts 'id === "auto" ? "wcd/auto.json"' 'id === "auto" ? "wcd/auto_2.json"'
plantB autosave_not_written    py_sub src/game/save-slots.ts 'return writeRecord("auto",' 'return writeRecord(1,'
plantB video_tab_added         py_sub src/game/settings.ts 'export const SETTINGS_TABS = ["accessibility", "gameplay", "controls", "audio"] as const;' 'export const SETTINGS_TABS = ["accessibility", "gameplay", "controls", "audio", "video"] as const;'
plantB quit_copy_old_promise   py_sub src/game/save-settings-view.tsx '? `Unsaved progress since ${last ?? "you started"} will be lost.`' '? `Progress since your last save (${last ?? "none yet"}) is not in a slot. Continue on the title still resumes it until a new game starts.`'
plantB quit_copy_reworded      py_sub src/game/save-settings-view.tsx '? `Unsaved progress since ' '? `Your unsaved progress since '
plantB quit_copy_test_skipped  py_sub scripts/wcd-rc7-save-settings.test.mjs 'test("quit-confirm copy' 'test.skip("quit-confirm copy'
plantB text_sizes_changed      py_sub src/game/settings.ts 'export const TEXT_SIZES = [100, 115, 130] as const;' 'export const TEXT_SIZES = [100, 125, 150] as const;'
plantB mute_not_silent         py_sub src/game/settings.ts 'if (s.mute) return 0;' 'if (s.mute) return 0.1;'
plantB confirm_leave_ungated   py_sub src/game/store.ts ' && getSettings().confirmLeave' ''
plantB persist_guard_removed   py_sub src/game/store.ts '!legacyWriteAllowed(name) ? undefined : localStorage.setItem(name, value)' 'localStorage.setItem(name, value)'
plantB quit_without_confirm    py_sub src/game/overlay.tsx '<Btn onClick={askQuit}>Quit to title</Btn>' '<Btn onClick={toTitle}>Quit to title</Btn>'
plantB pause_label_old         py_sub src/game/overlay.tsx '<Btn onClick={askQuit}>Quit to title</Btn>' '<Btn onClick={askQuit}>Title</Btn>'
plantB layer_unmounted         py_sub src/game/overlay.tsx '<SaveSettingsLayer />' ''
plantB forbidden_types         bash -c 'echo "// planted" >> src/game/types.ts'
plantB forbidden_citymap       bash -c 'echo "// planted" >> src/game/city-map.ts'
plantB forbidden_logic         bash -c 'echo "// planted" >> src/game/logic.ts'
plantB missing_marker_post     rm -f src/game/later-gates.data.ts
plantB missing_new_file        rm -f src/game/save-menu.ts
plantB crash_utf8              bash -c 'printf "\n// invalid utf8: \xff\n" >> src/game/save-slots.ts'
plantB tag_not_bumped          sed -i 's/export const BUILD_TAG = "rc7-save-settings";/export const BUILD_TAG = "rc7-city-map";/' src/game/build.ts
plantB leftover_old_tag_assert bash -c 'printf "\nassert.equal(BUILD_TAG, \"rc7-city-map\");\n" >> scripts/wcd-rc7-city-map.test.mjs'
echo "==== Part B control (must be READY) ===="
d=$OUT/c_B; applied "$d"; runB B_full_stack_control "$d" READY; rmtree "$d"

echo
echo "PROVE_OUT=$OUT"
echo "PROVE_PASS=$PASSN PROVE_FAIL=$FAILN"
[ "$FAILN" -eq 0 ]
