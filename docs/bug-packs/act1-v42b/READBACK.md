# WCD rc7-act1-v42b: Grok read-back

Two parts. **Part A runs BEFORE anything is applied** (it re-runs the house-fix1 and house-fix2 invariant greps against your current tree, pins the live input import, checks the Act I patch anchors, and records PRE_TAG / the suite totals / alex.glb). Part B runs after `safe.diff` and the H1 BUILD_TAG bump. Keep `safe.diff` in the project root. Paste both outputs **verbatim**. If any required print is missing, STOP.

Do **not** hard-code world.tsx or camera.ts line numbers (keepCameraOffPlayer may have moved them). Quote what grep prints.

Expected counts in the invariant table come from `/workspace/research/release-gate/readback_baseline_rc7_house_fix2.md` (post house-fix2, pre porch1 / keepCameraOffPlayer / cameraFillLocal / audio / v16e). Known updates on the current tree, not treated as regressions: `BUILD_TAG` is `rc7-porch1` or `rc7-hall-cam` (whichever is live); alex.glb is v16e; the pre-v16d input import and stick-zero / mixer lines stay 0; city-camera hashes and some outdoor-camera counts may differ because keepCameraOffPlayer / cameraFillLocal are approved ride-along (user confirmed in Game Master's chat, Nov 29, 2026, 3:46 PM CT). The squash line must be 1. A missing squash line is a STOP (one rule, same as C5). A2 pins the fix2 call and import separately and must be `1,1,1,1,1`.

**STOP** if a house-fix1 / house-fix2 structural invariant is broken (houseKeepClear, houseFinalCamera call/import, hide/squash C5, ORDER, Smelter, lookAt, pull names, snap branch, Act I anchors, PRE_TAG, A_INPUT syncKeyCrouch, alex.glb v16e, or a must-keep extra dropped with no ride-along explanation). **FLAG** a mismatch, record expected vs actual, and continue only when it is a keepCameraOffPlayer / cameraFillLocal / audio ride-along delta (say so in the paste). A4: the pre-fix2 `HOUSE_CAM_MIN_XZ = 0.6` literal returning is a STOP. A7: `1,1,1` is OK; otherwise FLAG if a ride-along symbol is present, else STOP. A5c with no pre-camera copy line is a FLAG (quote the lines). A later `g.visible` after the C5 hide block is a STOP.

## Part A (before applying; nothing changed yet)

```bash
mkdir -p /tmp/act1v42b
W=src/game/world.tsx; C=src/game/camera.ts; S=src/game/status.ts; I=src/game/input.ts
cp src/game/world.tsx /tmp/act1v42b/world.before.tsx
cp src/game/camera.ts /tmp/act1v42b/camera.before.ts
cp src/game/input.ts /tmp/act1v42b/input.before.ts
cp src/game/status.ts /tmp/act1v42b/status.before.ts
cp src/game/overlay.tsx /tmp/act1v42b/overlay.before.tsx
cp src/game/build.ts /tmp/act1v42b/build.before.ts

# --- extras.sh: the same fix1/fix2 strings (from the house-fix2 READBACK / baseline) ---
cat > /tmp/act1v42b/extras.sh <<'XEOF'
W=src/game/world.tsx; C=src/game/camera.ts; I=src/game/input.ts; O=src/game/overlay.tsx; LD=src/game/loading.ts
c() { printf '%-4s %-62s %s\n' "$(grep -cF -- "$2" "$1")" "$2" "$1"; }
c $W 'driving ? 9 : gait.crouch ? 1.7 : (gait.run || shiftRunHeld()) ? 7.6 : 4.4'
c $W 'gait.crouch ? 0 : stick.x'
c $W 'gait.crouch ? 0 : stick.y'
c $W 'g.scale.y = crouch ? 0.68 : 1;'
c $W 'if (gait.hop > 0) gait.hop'
c $W 'gait.run || shiftRunHeld()'
c $W 'gait.'
c $W 'let spin = look.x * 2.4;'
c $W 'Math.max(PITCH_MIN, Math.min(PITCH_MAX'
c $W 'keepCameraOut(scene, state.camera.position.x'
c $W 'state.camera.position.y = easeCityCameraY('
c $W 'cityGroundY(sim.x, sim.z, lastFeetY)'
c $W 'cameraFloorY('
c $W 'lerp(desired'
c $I 'export const gait = { crouch: false, run: false, hop: 0 };'
c $I 'export function shiftRunHeld('
c $C '/** How far the follow camera may tilt. Positive looks up at the sky; negative looks down at the ground. */'
c $C 'export const PITCH_MIN = -1.2;'
c $C 'export const PITCH_MAX = 1.15;'
c $C 'const lift = a.pitch * 1.35;'
c $C 'const gaze = a.pitch * 3.6;'
c $C 'aim + gaze'
c $C 'export function easeCityCameraY('
c $C 'export function keepCameraOut('
c $C 'export function fitCityCamera('
c $O 'L Train'
c $O 'Look. Up looks up, down looks down'
c $O 'Move. Tap to hop, hold to crouch.'
c $O 'max-w-[14rem]'
c $O '<SpawnReadout />'
c $O 'LOAD_POLL_MS'
c $LD 'export const LOAD_POLL_MS = 250;'
c2() { printf 'C1 world.tsx=%s camera.ts=%s  %s\n' "$(grep -cF -- "$1" $W)" "$(grep -cF -- "$1" $C)" "$1"; }
c2 'mixer.timeScale = gait.crouch ? 0.65 : (gait.run || shiftRunHeld()) && on ? 1.65 : 1;'
c2 'sim.pitch - e.movementY * 0.007'
c2 'alphaTest={rx != null ? 0.4 : 0}'
c2 '<cylinderGeometry args={[0.07, 0.1, 2.3, 12, 1, true]} />'
c2 'clipRay'
c2 'closestSphereHit('
c2 'cameraPullDistance('
c2 'import { RUN_SPEED, shiftRunHeld, clearPresses, consumeHeld, gait, gridKey, held, look, sim, stick, takePress } from "./input";'
XEOF
bash /tmp/act1v42b/extras.sh | tee /tmp/act1v42b/extras.before.txt

echo "== INVARIANTS expected vs actual (house-fix2 baseline; record every line)"
python3 - <<'ENDCMP'
import re, subprocess
from pathlib import Path

def cf(path, s):
    try:
        return Path(path).read_text(encoding="utf-8").count(s)
    except FileNotFoundError:
        return "MISSING"

# (kind, file, needle, expected, rule)
# rule: exact | ge | squash (1 is OK; missing/other is STOP, same single rule as C5) | zero (must stay 0)
rows = [
    ("extra", "src/game/world.tsx", "driving ? 9 : gait.crouch ? 1.7 : (gait.run || shiftRunHeld()) ? 7.6 : 4.4", 1, "exact"),
    ("extra", "src/game/world.tsx", "gait.crouch ? 0 : stick.x", 0, "zero"),
    ("extra", "src/game/world.tsx", "gait.crouch ? 0 : stick.y", 0, "zero"),
    ("extra", "src/game/world.tsx", "g.scale.y = crouch ? 0.68 : 1;", 1, "squash"),
    ("extra", "src/game/world.tsx", "if (gait.hop > 0) gait.hop", 1, "exact"),
    ("extra", "src/game/world.tsx", "gait.run || shiftRunHeld()", 3, "ge"),
    ("extra", "src/game/world.tsx", "gait.", 10, "ge"),
    ("extra", "src/game/world.tsx", "let spin = look.x * 2.4;", 1, "exact"),
    ("extra", "src/game/world.tsx", "Math.max(PITCH_MIN, Math.min(PITCH_MAX", 2, "exact"),
    ("extra", "src/game/world.tsx", "keepCameraOut(scene, state.camera.position.x", 1, "camera_call"),
    ("extra", "src/game/world.tsx", "state.camera.position.y = easeCityCameraY(", 1, "camera_call"),
    ("extra", "src/game/world.tsx", "cityGroundY(sim.x, sim.z, lastFeetY)", 2, "ge"),
    ("extra", "src/game/world.tsx", "cameraFloorY(", 2, "ge"),
    ("extra", "src/game/world.tsx", "lerp(desired", 2, "ge"),
    ("extra", "src/game/input.ts", "export const gait = { crouch: false, run: false, hop: 0 };", 1, "exact"),
    ("extra", "src/game/input.ts", "export function shiftRunHeld(", 1, "exact"),
    ("extra", "src/game/camera.ts", "/** How far the follow camera may tilt. Positive looks up at the sky; negative looks down at the ground. */", 1, "exact"),
    ("extra", "src/game/camera.ts", "export const PITCH_MIN = -1.2;", 1, "exact"),
    ("extra", "src/game/camera.ts", "export const PITCH_MAX = 1.15;", 1, "exact"),
    ("extra", "src/game/camera.ts", "const lift = a.pitch * 1.35;", 1, "exact"),
    ("extra", "src/game/camera.ts", "const gaze = a.pitch * 3.6;", 1, "exact"),
    ("extra", "src/game/camera.ts", "aim + gaze", 1, "exact"),
    ("extra", "src/game/camera.ts", "export function easeCityCameraY(", 1, "ge"),
    ("extra", "src/game/camera.ts", "export function keepCameraOut(", 1, "ge"),
    ("extra", "src/game/camera.ts", "export function fitCityCamera(", 1, "ge"),
    ("extra", "src/game/overlay.tsx", "L Train", 2, "ge"),
    ("extra", "src/game/overlay.tsx", "Look. Up looks up, down looks down", 1, "exact"),
    ("extra", "src/game/overlay.tsx", "Move. Tap to hop, hold to crouch.", 1, "exact"),
    ("extra", "src/game/overlay.tsx", "max-w-[14rem]", 1, "exact"),
    ("extra", "src/game/overlay.tsx", "<SpawnReadout />", 1, "exact"),
    ("extra", "src/game/overlay.tsx", "LOAD_POLL_MS", 3, "ge"),
    ("extra", "src/game/loading.ts", "export const LOAD_POLL_MS = 250;", 1, "exact"),
]
c1 = [
    ("mixer.timeScale = gait.crouch ? 0.65 : (gait.run || shiftRunHeld()) && on ? 1.65 : 1;", 0, 0, "zero"),
    ("sim.pitch - e.movementY * 0.007", 1, 0, "exact"),
    ("alphaTest={rx != null ? 0.4 : 0}", 1, 0, "exact"),
    ("<cylinderGeometry args={[0.07, 0.1, 2.3, 12, 1, true]} />", 2, 0, "ge"),
    ("clipRay", 2, 0, "ge"),
    ("closestSphereHit(", 2, 0, "ge"),
    ("cameraPullDistance(", 1, 1, "ge"),
    ('import { RUN_SPEED, shiftRunHeld, clearPresses, consumeHeld, gait, gridKey, held, look, sim, stick, takePress } from "./input";', 0, 0, "zero"),
]
W, C = Path("src/game/world.tsx"), Path("src/game/camera.ts")
wt, ct = W.read_text(encoding="utf-8"), C.read_text(encoding="utf-8")
ride = ("keepCameraOffPlayer" in wt+ct) or ("cameraFillLocal" in wt+ct)
print("ride_along_symbols: keepCameraOffPlayer=%s cameraFillLocal=%s" % (
    "keepCameraOffPlayer" in wt+ct, "cameraFillLocal" in wt+ct))

stops, flags = [], []

def verdict(rule, exp, act, ride, label):
    if act == "MISSING":
        return "STOP"
    if rule == "zero":
        return "OK" if act == 0 else "STOP"
    if rule == "squash":
        # missing squash is STOP (one rule, same as C5)
        return "OK" if act == exp else "STOP"
    if rule == "exact":
        if act == exp:
            return "OK"
        return "FLAG" if ride and act > exp else "STOP"
    if rule == "ge":
        if act == exp:
            return "OK"
        if act > exp:
            return "FLAG"
        return "STOP"
    if rule == "camera_call":
        if act == exp:
            return "OK"
        if ride:
            return "FLAG"
        return "STOP"
    return "STOP"

print("%-6s %-8s %-8s %-4s %s" % ("STATUS", "expect", "actual", "rule", "string / file"))
for kind, path, needle, exp, rule in rows:
    act = cf(path, needle)
    st = verdict(rule, exp, act, ride, needle)
    print("%-6s %-8s %-8s %-4s %s  %s" % (st, exp, act, rule, needle[:70], path))
    if st == "STOP":
        stops.append(needle)
    elif st == "FLAG":
        flags.append(needle)

print("-- C1 (world.tsx / camera.ts separately) --")
for needle, ew, ec, rule in c1:
    aw, ac = wt.count(needle), ct.count(needle)
    stw = verdict(rule, ew, aw, ride, needle)
    stc = verdict(rule, ec, ac, ride, needle)
    st = "STOP" if "STOP" in (stw, stc) else ("FLAG" if "FLAG" in (stw, stc) else "OK")
    print("%-6s expect %s/%s actual %s/%s  %s" % (st, ew, ec, aw, ac, needle[:90]))
    if st == "STOP":
        stops.append(needle)
    elif st == "FLAG":
        flags.append(needle)

print("INVARIANT_STOPS=%s" % len(stops))
print("INVARIANT_FLAGS=%s" % len(flags))
if stops:
    print("STOP: invariant misses:")
    for s in stops:
        print(" -", s[:120])
print("Every FLAG must be attributed to keepCameraOffPlayer, cameraFillLocal, audio, or a documented sim-vs-baseline difference. A FLAG Grok cannot attribute is a STOP.")
ENDCMP

W=src/game/world.tsx; C=src/game/camera.ts; S=src/game/status.ts
echo "== A_INPUT pin the live input import (quote the full line; do not assume the pre-v16d symbol list)"
IL=$(grep -F 'from "./input"' $W)
echo "A_INPUT line: $IL"
IN_W=$(grep -cF 'from "./input"' $W)
IN_C=$(grep -cF 'from "./input"' $C)
echo "A_INPUT counts world/camera (expect 1 0) = $IN_W $IN_C"
if [ "$IN_W" != 1 ] || [ "$IN_C" != 0 ]; then echo "STOP: input import count is not 1 / 0"; fi
echo "$IL" | grep -qF 'syncKeyCrouch' && echo "A_INPUT syncKeyCrouch OK" || echo "STOP: live input import has no syncKeyCrouch"
SK=$(grep -cF 'syncKeyCrouch(!inDungeon && keysHeld().has("KeyC"));' $W)
echo "crouch call count (expect 1) = $SK"
[ "$SK" = 1 ] || echo "STOP: v16d crouch call missing"
OLDIMP=$(grep -cF 'import { RUN_SPEED, shiftRunHeld, clearPresses, consumeHeld, gait, gridKey, held, look, sim, stick, takePress } from "./input";' $W)
echo "pre-v16d import (expect 0) = $OLDIMP"
[ "$OLDIMP" = 0 ] || echo "STOP: pre-v16d import returned"
echo "-- camera.ts from \"./input\" (expect none) --"
grep -nF 'from "./input"' $C || echo "(none, expected)"

echo "== A_CITY hashes vs house-fix2 baseline (FLAG if keepCameraOffPlayer changed them; STOP if they changed and that symbol is absent)"
cat > /tmp/act1v42b/city.js <<'JEOF'
const fs=require("fs"); const t=fs.readFileSync("src/game/camera.ts","utf8");
const fn=(n)=>{ const i=t.indexOf("export function "+n+"("); if(i<0) return "MISSING"; const j=t.indexOf("\n}\n", i); return t.slice(i, j); };
for (const n of ["easeCityCameraY","fitCityCamera","keepCameraOut","pullCityCamera","cityCameraCeiling"]) {
  const body=fn(n);
  const h=body==="MISSING"?"MISSING":require("crypto").createHash("sha256").update(body).digest("hex").slice(0,12);
  console.log(n, h);
}
JEOF
node /tmp/act1v42b/city.js | tee /tmp/act1v42b/city.before.txt
python3 - <<'ENDCITY'
from pathlib import Path
exp = {
    "easeCityCameraY": "c3b3c828cc0e",
    "fitCityCamera": "3f0604318672",
    "keepCameraOut": "0e2448846a42",
    "pullCityCamera": "9b79a8df1f87",
    "cityCameraCeiling": "7b0e62b67082",
}
got = {}
for line in Path("/tmp/act1v42b/city.before.txt").read_text().splitlines():
    if not line.strip():
        continue
    n, h = line.split()
    got[n] = h
cam = Path("src/game/camera.ts").read_text() + Path("src/game/world.tsx").read_text()
ride = "keepCameraOffPlayer" in cam or "cameraFillLocal" in cam
flags = stops = 0
for n, e in exp.items():
    a = got.get(n, "MISSING")
    if a == e:
        st = "OK"
    elif ride:
        st = "FLAG"
        flags += 1
    else:
        st = "STOP"
        stops += 1
    print("%s %s expect=%s actual=%s" % (st, n, e, a))
print("CITY_FLAGS=%s CITY_STOPS=%s" % (flags, stops))
if stops:
    print("STOP: city camera hash changed without keepCameraOffPlayer/cameraFillLocal present")
ENDCITY

W=src/game/world.tsx; C=src/game/camera.ts; S=src/game/status.ts
echo "== A1 BUILD_TAG (must be rc7-porch1 or rc7-hall-cam) and houseKeepClear (must print A1 = 3 1)"
grep -F 'BUILD_TAG =' src/game/build.ts
PRE_TAG=$(sed -n 's/^export const BUILD_TAG = "\(.*\)";/\1/p' src/game/build.ts)
echo "PRE_TAG=$PRE_TAG"
printf '%s\n' "$PRE_TAG" > /tmp/act1v42b/PRE_TAG
export PRE="$PRE_TAG"
echo "A1 = $(grep -cF 'houseKeepClear' $W) $(grep -cF 'export function houseKeepClear(' $C)"
case "$PRE_TAG" in
  rc7-porch1|rc7-hall-cam) echo "PRE_TAG accepted ($PRE_TAG)" ;;
  *) echo "STOP: BUILD_TAG is $PRE_TAG, expected rc7-porch1 or rc7-hall-cam" ;;
esac
if [ "$(grep -cF 'houseKeepClear' $W) $(grep -cF 'export function houseKeepClear(' $C)" != "3 1" ]; then echo "STOP: A1 houseKeepClear is not 3 1"; fi
echo "== A2 W anchors after fix2. Pins the fix2 call and import, not a bare houseFinalCamera count. Do not use line numbers."
A2="$(grep -cF 'import { houseKeepClear } from "./camera"; // rc7-house-fix1: house-only camera floor off Alex (camera.ts)' $W),$(grep -cF 'state.camera.lookAt(lookAt);' $W),$(grep -cF 'g.visible = !loading && !houseLoading(scene); // rc7-house-fix1: hidden while a house room loads, as the city load does' $W),$(grep -cF 'const fin = houseFinalCamera(' $W),$(grep -cF 'import { houseAlexHidden, houseCameraReset, houseFinalCamera, housePitch } from "./camera";' $W)"
echo "A2 fix1import,lookAt,fix1hide,fix2call,fix2import (expect 1,1,1,1,1) = $A2"
[ "$A2" = "1,1,1,1,1" ] || echo "STOP: A2 is not 1,1,1,1,1"
HG=$(grep -cF 'houseGroundY' $W)
echo "houseGroundY count (expect >= 1) = $HG"
if [ "$HG" -lt 1 ]; then echo "STOP: houseGroundY count < 1"; fi

echo "== A3 names the house guard uses, all in scope in the CameraRig (each count >= 1). Counts only; no line numbers."
for s in 'const desired = ' 'const lookAt = ' 'const dt = Math.min(delta, 0.1);' 'isHouseRoom' 'import * as THREE'; do
  n=$(grep -cF -- "$s" $W)
  printf '%-4s %s\n' "$n" "$s"
  if [ "$n" -lt 1 ]; then echo "STOP: A3 missing $s"; fi
done

echo "== A4 camera.ts anchors after fix2. The literal 'export const HOUSE_CAM_MIN_XZ = 0.6;' is gone; re-pin symbols, no line numbers."
echo "A4 pitch/destructure/aim (expect 1,1,1) = $(grep -cF '/** How far the follow camera may tilt. Positive looks up at the sky; negative looks down at the ground. */' $C),$(grep -cF 'const { scene, talking, indoor, dream, grid } = a;' $C),$(grep -cF 'const aim = talking ? 0.2 : indoor ? a.roomCam.aim : 1.2;' $C)"
echo "A4 pre-fix2 literal HOUSE_CAM_MIN_XZ = 0.6 count (expect 0): $(grep -cF 'export const HOUSE_CAM_MIN_XZ = 0.6;' $C)"
echo "A4 HOUSE_CAM_MIN_XZ mentions (re-pin, print count): $(grep -cF 'HOUSE_CAM_MIN_XZ' $C)"
echo "A4 HOUSE_CAPSULE_R / HOUSE_CAM_CLEAR (re-pin, print counts): $(grep -cF 'HOUSE_CAPSULE_R' $C) $(grep -cF 'HOUSE_CAM_CLEAR' $C)"
A4="$(grep -cF '/** How far the follow camera may tilt. Positive looks up at the sky; negative looks down at the ground. */' $C),$(grep -cF 'const { scene, talking, indoor, dream, grid } = a;' $C),$(grep -cF 'const aim = talking ? 0.2 : indoor ? a.roomCam.aim : 1.2;' $C)"
if [ "$A4" != "1,1,1" ]; then echo "STOP: A4 pitch/destructure/aim is not 1,1,1"; fi
if [ "$(grep -cF 'export const HOUSE_CAM_MIN_XZ = 0.6;' $C)" != 0 ]; then echo "STOP: pre-fix2 HOUSE_CAM_MIN_XZ = 0.6 literal returned"; fi

echo "== A5 pull helpers (counts / quoted lines only, no assumed line numbers)"
echo "A5 pulled / OCC_PREV / cameraPullDistance:"
grep -nF -e 'pulled' -e 'OCC_PREV' -e 'cameraPullDistance(' $W || true
echo "A5b live pull names _preCam / clipWas (need at least one of each on this tree):"
grep -nF -e _preCam -e clipWas $W || true
PREN=$(grep -cF '_preCam' $W || true); CLIPN=$(grep -cF 'clipWas' $W || true)
PULN=$(grep -cF 'pulled' $W || true); OCCN=$(grep -cF 'OCC_PREV' $W || true)
echo "A5b counts _preCam=$PREN clipWas=$CLIPN pulled=$PULN OCC_PREV=$OCCN"
if [ "$PREN" -lt 1 ] && [ "$CLIPN" -lt 1 ] && [ "$PULN" -lt 1 ] && [ "$OCCN" -lt 1 ]; then
  echo "STOP: the pull cannot be located (_preCam/clipWas and pulled/OCC_PREV all missing)"
fi
echo "A5c 6 lines above the snap branch (re-find the line; do not use a saved number)"
SNAP=$(grep -nF 'if (snapLeft.current > 0 && st.mode !== "title")' $W | head -1 | cut -d: -f1)
if [ -z "$SNAP" ]; then
  echo "STOP: snap branch not found"
else
  awk -v s="$SNAP" 'NR>=s-6 && NR<=s {printf "%d: %s\n", NR, $0}' $W
  PRE=$(grep -nE '_preCam\.copy|_preCam =|OCC_PREV\.copy' $W | head -1 | cut -d: -f1)
  if [ -z "$PRE" ]; then echo "FLAG: NO PRE-CAMERA COPY LINE FOUND; quote the A5c lines above"
  elif [ "$PRE" -gt "$SNAP" ]; then echo "COPY AFTER SNAP"
  else echo "COPY BEFORE SNAP"; fi
fi

echo "== A6 / B12 Smelter (expect old=0 new=1)"
A6O=$(grep -cF 'healInstant: ["dream-weaver", "dream-smelter"],' $S)
A6N=$(grep -cF 'healInstant: ["dream-weaver"],' $S)
echo "A6 old=$A6O new=$A6N (expect old=0 new=1)"
{ [ "$A6N" = 1 ] && [ "$A6O" = 0 ]; } || echo "STOP: Smelter absorb-only invariant failed"

echo "== A7 followPose trailing context (expect 1,1,1). Rule: 1,1,1 is OK; otherwise FLAG if a ride-along symbol is present, else STOP."
RIDE=$(cat $W $C | grep -cE 'keepCameraOffPlayer|cameraFillLocal')
A7="$(grep -cF 'const feet = scene === "city" ? (a.feetY ?? 0) : 0;' $C),$(grep -cF 'const dist = grid ? 8.6 : dream ? 7.4 : indoor ? (talking ? 5.8 : 3.7) : scene === "city" ? 7.4 : 6.2;' $C),$(grep -cF 'const height = grid ? 9.4 : dream ? 3.2 : indoor ? (talking ? 1.65 : a.roomCam.height) : scene === "city" ? 3.6 : 2.5;' $C)"
echo "A7 = $A7 (expect 1,1,1)"
if [ "$A7" != "1,1,1" ]; then
  if [ "$RIDE" -gt 0 ]; then echo "FLAG: A7 changed with ride-along present; quote the new followPose lines"
  else echo "STOP: A7 changed with no ride-along symbol"
  fi
fi

echo "== ORDER (fix2 rule): fix1guard < keepCameraOut < pull < fix2guard < lookAt. The house camera guard must be the last writer before lookAt (keepCameraOffPlayer touches this path)."
F1=$(grep -nF 'const clear = houseKeepClear(' $W | head -1 | cut -d: -f1)
K=$(grep -nF 'keepCameraOut(scene, state.camera.position.x' $W | head -1 | cut -d: -f1)
P=$(grep -nF 'cameraPullDistance(' $W | tail -1 | cut -d: -f1)
G=$(grep -nF 'const fin = houseFinalCamera(' $W | head -1 | cut -d: -f1)
L=$(grep -nF 'state.camera.lookAt(lookAt);' $W | head -1 | cut -d: -f1)
echo "ORDER fix1guard=$F1 keepCameraOut=$K pull=$P fix2guard=$G lookAt=$L"
if [ -n "$F1" ] && [ -n "$K" ] && [ -n "$P" ] && [ -n "$G" ] && [ -n "$L" ] && [ "$F1" -lt "$K" ] && [ "$K" -lt "$P" ] && [ "$P" -lt "$G" ] && [ "$G" -lt "$L" ]; then echo "ORDER OK"
else echo "STOP: ORDER BAD"
fi
echo "camera writes / keepCameraOffPlayer between fix2guard and lookAt (only the guard's own set() may appear):"
awk -v g="$G" -v l="$L" 'NR>g && NR<l && /state\.camera\.position\.|keepCameraOffPlayer\(/ {printf "%d: %s\n", NR, $0}' $W
LATE=$(awk -v g="$G" -v l="$L" 'NR>g && NR<l && /keepCameraOffPlayer\(/' $W | wc -l)
[ "$LATE" = 0 ] || echo "STOP: keepCameraOffPlayer runs after the house guard; the guard must stay the last writer in house rooms"
echo "all keepCameraOffPlayer lines:"
grep -nF 'keepCameraOffPlayer' $W $C || echo "(none)"

echo "== C5 hide/squash rule: exactly squash, fix1 hide and fix2 hide, on consecutive lines, with no other g.visible / g.scale.y line. A missing squash line FAILS (STOP). Later g.visible after the block is STOP."
grep -nE "g\.visible|g\.scale\.y" $W > /tmp/act1v42b/c5.txt
cat /tmp/act1v42b/c5.txt
python3 - <<'PY'
L=[l.rstrip("\n") for l in open("/tmp/act1v42b/c5.txt")]
want=["g.scale.y = crouch ? 0.68 : 1;","g.visible = !loading && !houseLoading(scene); // rc7-house-fix1","if (houseAlexHidden()) g.visible = false; // rc7-house-fix2"]
nums=[int(l.split(":",1)[0]) for l in L]
txt=[l.split(":",1)[1] for l in L]
ok=len(L)==3 and all(w in t for w,t in zip(want,txt)) and nums==[nums[0],nums[0]+1,nums[0]+2]
print("C5 OK" if ok else "STOP: C5 is not exactly squash / fix1 hide / fix2 hide on consecutive lines")
if len(L)>3:
    print("STOP: later g.visible / g.scale.y lines after the hide block (A_HIDE)")
PY

echo "== A_RIDE approved ride-along presence (may ride along; not a blocker)"
echo "keepCameraOffPlayer counts world/camera: $(grep -cF 'keepCameraOffPlayer' $W) $(grep -cF 'keepCameraOffPlayer' $C)"
echo "cameraFillLocal counts world/camera: $(grep -cF 'cameraFillLocal' $W) $(grep -cF 'cameraFillLocal' $C)"
echo "audio wiring: $(grep -cF 'from "./audio"' $W) import(s) in world.tsx"
if [ -d public/audio ]; then echo "public/audio file count: $(find public/audio -type f | wc -l) (expect 106 if the unpublished audio is in the tree)"
else echo "FLAG: public/audio ABSENT (not a STOP; audio was reported unpublished / not in the live bundle)"
fi

echo "== A_INFO affinity rules in this tree (record only; this package does not change them)"
if [ -f src/game/endings.data.ts ]; then
  grep -nE 'export const (POPUP_FACTOR|GATES_ENFORCED|LEGACY_MIGRATION|AFFINITY_RANGE)' src/game/endings.data.ts || true
else
  echo "A_INFO: src/game/endings.data.ts not present (record only)"
fi

echo "== A_ACT1 patch anchors (each must be 1, or STOP: the live Act I text this diff expects is not uniquely present)"
python3 - <<'ENDANC'
from pathlib import Path
checks = [
    ("src/game/logic.ts", 'import { clampAffinity, freeGain, migrateAffinity } from "./affinity";', 1),
    ("src/game/logic.ts", "  if (complete) return save;\n  return drafted;", 1),
    ("src/game/overlay.tsx", '  laundry: "Laundromat",\n', 1),
    ("src/game/overlay.tsx", '  wells: "Wells corner",\n', 1),
    ("src/game/overlay.tsx", '                    <p className="max-w-[90%] rounded-card bg-panel px-3 py-2 text-sm">\n                      {beat.incoming}', 1),
    ("src/game/overlay.tsx", '                        <p className="max-w-[90%] rounded-card bg-panel px-3 py-2 text-sm">\n                          {choice.reply}', 1),
    ("src/game/city.ts", 'ward: "northwest", x: -14 * S, z: -66 * S, label: "Laundromat" }', 1),
    ("src/game/city.ts", 'ward: "central", x: 36 * S, z: 14 * S, label: "Wells corner" }', 1),
    ("src/game/content.ts", 'label: "Fold with her",', 1),
    ("src/game/content.ts", 'label: "Ask about the beans",', 1),
    ("src/game/content.ts", 'label: "You need a better job",', 1),
    ("src/game/content.ts", "label: \"I'll watch. No speech\",", 1),
    ("src/game/content.ts", 'label: "Stand still and let her work",', 1),
    ("src/game/content.ts", 'label: "Flirt with the tape measure",', 1),
    ("src/game/content.ts", "label: \"I'm not a model\",", 1),
    ("src/game/content.ts", 'label: "Learn their names",', 1),
    ("src/game/content.ts", 'label: "You should run for it",', 1),
    ("src/game/content.ts", "I'll stand. I won't waste it.", 1),
    ("src/game/content.ts", "Off duty. I'll be direct.", 1),
    ("src/game/types.ts", "export type PhoneChoice = {\n  id: string;\n  label: string;\n  reply: string;\n", 1),
]
stops=0
for path, needle, exp in checks:
    act = Path(path).read_text(encoding="utf-8").count(needle)
    st = "OK" if act==exp else "STOP"
    if st=="STOP":
        stops += 1
    print("%s expect=%s actual=%s  %s  %s" % (st, exp, act, path, needle[:80].replace("\n"," / ")))
# print the affinity import line so the logic.ts insertion is pinned by read-back
for i,l in enumerate(Path("src/game/logic.ts").read_text(encoding="utf-8").splitlines(), 1):
    if 'from "./affinity"' in l:
        print("AFFINITY_IMPORT_LINE %s: %s" % (i, l))
print("ACT1_ANCHOR_STOPS=%s" % stops)
if stops:
    print("STOP: one or more Act I patch anchors are not uniquely present")
ENDANC

echo "== C5 alex.glb (current tree: v16e, md5 a4429f4f2f6cdb6d29bc8d488daa1c2b, 7509228 bytes, clips Idle Casual_Walk Crouch_Idle Crouch_Walk Jump Run)"
python3 - <<'ENDGLB'
import hashlib, struct, json
from pathlib import Path
p = Path("public/models/alex.glb")
if not p.exists():
    print("STOP: public/models/alex.glb missing")
else:
    data = p.read_bytes()
    md5 = hashlib.md5(data).hexdigest()
    print("bytes", len(data), "md5", md5)
    exp = "a4429f4f2f6cdb6d29bc8d488daa1c2b"
    if md5 != exp or len(data) != 7509228:
        print("STOP: alex.glb is not the v16e file (expected md5 %s, 7509228 bytes)" % exp)
    # clip names from GLB JSON chunk
    try:
        magic, ver, size = struct.unpack_from("<4sII", data, 0)
        clen, ctype = struct.unpack_from("<I4s", data, 12)
        chunk = data[20:20+clen]
        j = json.loads(chunk)
        names = [a.get("name") for a in j.get("animations", [])]
        print("clips:", names)
        need = ["Idle", "Casual_Walk", "Crouch_Idle", "Crouch_Walk", "Jump", "Run"]
        missing = [n for n in need if n not in names]
        if missing:
            print("MISSING CLIP:", missing)
            print("STOP: required clip missing")
        else:
            print("CLIPS OK")
    except Exception as e:
        print("STOP: could not parse GLB clips:", e)
ENDGLB
echo "== C5 missing-clip warnings in the tree (must print nothing, or STOP)"
grep -nE 'MISSING CLIP:|missing-clip warning' src/game/world.tsx src/game/input.ts scripts/wcd-alex-loco.test.mjs 2>/dev/null || true
echo "== C5 crouch/hop block: paste the locomotion block that sits just before the dungeon branch (re-grep, do not use a saved line number):"
grep -nE 'syncKeyCrouch|requestPlayerHop|inDungeon' src/game/world.tsx | head -20

echo "== PRE_TAG recorded above. Now run the pre-merge suite and write PRE_TOTAL / PRE_FAIL (failures must be 48):"
echo "  node --test 'scripts/**/*.test.mjs'"
echo "Print the ℹ tests / pass / fail / skipped lines. PRE_TOTAL is the tests count, PRE_FAIL is the fail count."
```

After the suite, paste `PRE_TAG=...`, `PRE_TOTAL=...`, `PRE_FAIL=...`. PRE_TAG must be `rc7-porch1` or `rc7-hall-cam`. PRE_FAIL must be 48. 1 skipped as before (if your suite still skips 1). A reported Nov 29 total was 734 tests, 685 pass, 48 fail, 1 skipped; use whatever Part A actually prints, not that number as a second gate.

**STOP and paste the output (do not patch)** if any STOP line appeared: PRE_TAG is not `rc7-porch1` or `rc7-hall-cam`; A1 is not `3 1`; A2 is not `1,1,1,1,1`; houseGroundY < 1; C5 is not exactly squash / fix1 hide / fix2 hide on consecutive lines; ORDER is not OK, or `keepCameraOffPlayer(` sits between the fix2 guard and lookAt; A3 any count < 1; A4 pitch/destructure/aim is not `1,1,1`, or the pre-fix2 `HOUSE_CAM_MIN_XZ = 0.6` literal returned; snap branch not found; pull names missing; Smelter is not old=0 new=1; an Act I anchor is not count 1; A_INPUT is not 1/0, the quoted import lacks `syncKeyCrouch`, the crouch call is not 1, or the pre-v16d import is not 0; alex.glb is not v16e or a required clip is missing; a must-keep extra dropped; or INVARIANT_STOPS / CITY_STOPS / ACT1_ANCHOR_STOPS > 0.

FLAG lines (city hashes, outdoor camera call sites, A7 when a ride-along symbol is present, higher `gait.` counts, audio file count, A5c with no pre-camera copy line) are recorded and are not a STOP when the approved ride-along symbols are present or the reason is documented. Paste them. A FLAG that cannot be attributed is a STOP.

If A5c prints `COPY AFTER SNAP`, do not stop: leave that line in the paste. If A5c prints `FLAG: NO PRE-CAMERA COPY LINE FOUND`, that is a FLAG (quote the A5c lines), not a STOP.

## Part B (after safe.diff + H1)

```bash
W=src/game/world.tsx; C=src/game/camera.ts; S=src/game/status.ts
echo "== B1 Grok extras + C1 live extras unchanged by this package (must print EXTRAS SAME)"
bash /tmp/act1v42b/extras.sh > /tmp/act1v42b/extras.after.txt
if cmp -s /tmp/act1v42b/extras.before.txt /tmp/act1v42b/extras.after.txt; then echo "EXTRAS SAME"; else
  echo "EXTRAS DIFFER (before -> after):"; diff /tmp/act1v42b/extras.before.txt /tmp/act1v42b/extras.after.txt | grep '^[<>]'
  echo "STOP: a Grok extra changed. This package must not edit world.tsx / camera.ts / input.ts / overlay extras / loading.ts."; fi

echo "== B2 world.tsx / camera.ts / input.ts / status.ts byte-identical to Part A (must print WORLD SAME, CAMERA SAME, INPUT SAME, STATUS SAME)"
cmp -s src/game/world.tsx /tmp/act1v42b/world.before.tsx && echo "WORLD SAME" || echo "STOP: WORLD DIFFERS"
cmp -s src/game/camera.ts /tmp/act1v42b/camera.before.ts && echo "CAMERA SAME" || echo "STOP: CAMERA DIFFERS"
cmp -s src/game/input.ts /tmp/act1v42b/input.before.ts && echo "INPUT SAME" || echo "STOP: INPUT DIFFERS"
cmp -s src/game/status.ts /tmp/act1v42b/status.before.ts && echo "STATUS SAME" || echo "STOP: STATUS DIFFERS"

echo "== B3 city hashes unchanged since Part A (must print CITY SAME AS PART A)"
node /tmp/act1v42b/city.js > /tmp/act1v42b/city.after.txt
if cmp -s /tmp/act1v42b/city.before.txt /tmp/act1v42b/city.after.txt; then echo "CITY SAME AS PART A"; else
  echo "STOP: city hashes changed during this merge:"; diff /tmp/act1v42b/city.before.txt /tmp/act1v42b/city.after.txt; fi

echo "== B4 BUILD_TAG is rc7-act1-v42b; no leftover Part A PRE tag in the export or assert.equal"
PRE=$(cat /tmp/act1v42b/PRE_TAG 2>/dev/null || true)
if [ -z "$PRE" ]; then PRE=$(sed -n 's/^export const BUILD_TAG = "\(.*\)";/\1/p' /tmp/act1v42b/build.before.ts); fi
export PRE
echo "B4 using Part A PRE_TAG=$PRE"
grep -F 'BUILD_TAG =' src/game/build.ts
echo "B4 export new=$(grep -cF 'export const BUILD_TAG = "rc7-act1-v42b";' src/game/build.ts)"
echo "B4 leftover PRE export=$(grep -cF "export const BUILD_TAG = \"$PRE\";" src/game/build.ts)"
B4LA=$(grep -RhoF "assert.equal(BUILD_TAG, \"$PRE\")" scripts --include='*.mjs' 2>/dev/null | wc -l)
B4LA=${B4LA// /}
echo "B4 leftover PRE asserts=$B4LA (expect 0)"
echo "B4 new test asserts act1-v42b=$(grep -cF 'assert.equal(BUILD_TAG, "rc7-act1-v42b")' scripts/wcd-rc7-act1-v42b.test.mjs)"
[ "$(grep -cF 'export const BUILD_TAG = "rc7-act1-v42b";' src/game/build.ts)" = 1 ] || echo "STOP: B4 export new is not 1"
[ "$(grep -cF "export const BUILD_TAG = \"$PRE\";" src/game/build.ts)" = 0 ] || echo "STOP: leftover $PRE export"
[ "$B4LA" = 0 ] || echo "STOP: leftover $PRE asserts remain ($B4LA)"
echo "== B4 leftover $PRE in src/ and scripts/ (after H1 must print nothing, or only listed titles/comments; TITLE only if the tag appears only in the test name)"
grep -RnF "$PRE" src scripts || echo "(none)"
python3 - <<'ENDP1'
from pathlib import Path
import os, re
TAG = os.environ.get("PRE") or Path("/tmp/act1v42b/PRE_TAG").read_text().strip()
TITLE_RE = re.compile(r'^\s*(?:test|it|describe)(?:\.\w+)?\s*\(\s*(["\'])((?:(?!\1).)*)\1')
hits = []
for root in ("src", "scripts"):
    p = Path(root)
    if not p.exists():
        continue
    for f in p.rglob("*"):
        if not f.is_file():
            continue
        try:
            text = f.read_text(encoding="utf-8")
        except Exception:
            continue
        for i, line in enumerate(text.splitlines(), 1):
            if TAG not in line:
                continue
            s = line.strip()
            kind = "CODE"
            if s.startswith(("//", "#", "*", "/*")):
                kind = "COMMENT"
            else:
                m = TITLE_RE.match(line)
                # TITLE only if the tag is inside the test/it/describe title string and nowhere else on the line
                if m and TAG in m.group(2) and TAG not in line[m.end():]:
                    kind = "TITLE"
            hits.append((kind, "%s:%s:%s" % (f, i, line)))
if not hits:
    print("B4 leftover %s: none" % TAG)
else:
    for kind, row in hits:
        print("%s %s" % (kind, row))
    if any(k == "CODE" for k, _ in hits):
        print("STOP: leftover %s is not only titles/comments" % TAG)
    else:
        print("B4 leftover %s: only listed titles/comments" % TAG)
ENDP1
echo "== B5 v4.2b strings and preserved ids (quick grep; the 21 tests are the real gate)"
echo "Anya opener: $(grep -cF 'The next day, I met Anya.' src/game/content.ts)"
echo "Olivia opener: $(grep -cF 'Day three, last but not least, there was Olivia.' src/game/content.ts)"
echo "retired Option 1 cues (expect 0): $(grep -cF 'That was day one' src/game/content.ts) $(grep -cF 'Day two brought' src/game/content.ts)"
echo "old openers (expect 0): $(grep -cF 'Then, I met Anya.' src/game/content.ts) $(grep -cF 'Last, there was Olivia.' src/game/content.ts)"
echo "migrate hook: $(grep -cF 'migrateAct1V42b' src/game/logic.ts)"

echo "== B6 no .orig/.rej; changed-file list must stay inside the Act I set + build.ts + tag assertions"
find . -name '*.orig' -o -name '*.rej' | sed 's|^\./||' | sort || true
echo "B7 files this package may have edited (informational): src/game/act1-v42b.ts src/game/content.ts src/game/types.ts src/game/overlay.tsx src/game/logic.ts src/game/city.ts src/game/hood-design.ts src/game/links.ts src/game/build.ts scripts/wcd-rc7-act1-v42b.test.mjs scripts/wcd-adv-dialogue.test.mjs plus the 17 BUILD_TAG assertion files. Nothing in world.tsx, camera.ts, input.ts, status.ts, src/lib, server, auth, .vercel, public/."

echo "== B8 re-run C5 visible/scale grep after the merge (must be the same three consecutive squash / fix1 hide / fix2 hide lines)"
grep -nE "g\.visible|g\.scale\.y" $W > /tmp/act1v42b/c5.after.txt
cat /tmp/act1v42b/c5.after.txt
if cmp -s /tmp/act1v42b/c5.txt /tmp/act1v42b/c5.after.txt; then echo "B8 C5 SAME AS PART A"
else echo "STOP: B8 C5 changed during this merge"; diff /tmp/act1v42b/c5.txt /tmp/act1v42b/c5.after.txt; fi
python3 - <<'PY'
L=[l.rstrip("\n") for l in open("/tmp/act1v42b/c5.after.txt")]
want=["g.scale.y = crouch ? 0.68 : 1;","g.visible = !loading && !houseLoading(scene); // rc7-house-fix1","if (houseAlexHidden()) g.visible = false; // rc7-house-fix2"]
nums=[int(l.split(":",1)[0]) for l in L]
txt=[l.split(":",1)[1] for l in L]
ok=len(L)==3 and all(w in t for w,t in zip(want,txt)) and nums==[nums[0],nums[0]+1,nums[0]+2]
print("C5 OK" if ok else "STOP: C5 is not exactly squash / fix1 hide / fix2 hide on consecutive lines")
PY
```

Then `npx tsc --noEmit` (exit 0), `npx vite build` (exit 0), the named test files (21/21 + the list in MERGE_INSTRUCTIONS §4), and `node --test 'scripts/**/*.test.mjs'`. Confirm post-merge total = PRE_TOTAL + 21 and failures = 48. Paste the exit codes and the summaries. Do not publish.

## What must match

- Part A: every invariant line printed with STATUS / expect / actual; PRE_TAG `rc7-porch1` or `rc7-hall-cam`; A1 `3 1`; A2 `1,1,1,1,1`; A3 all >= 1; A4 `1,1,1` plus the 0.6 literal = 0; A6 old=0 new=1; ORDER OK with no `keepCameraOffPlayer(` between the fix2 guard and lookAt; C5 OK; A_INPUT line quoted, containing `syncKeyCrouch`, crouch call 1, pre-v16d import 0; alex.glb v16e; Act I anchors all 1; PRE_FAIL 48.
- Part B: EXTRAS SAME; WORLD / CAMERA / INPUT / STATUS SAME; CITY SAME AS PART A; B4 export new=1, new test asserts=1, leftover PRE asserts=0; leftover classifier on the Part A PRE_TAG prints nothing or only listed titles/comments; B5 Anya/Olivia openers present and the two retired cues absent; B8 C5 is the same three lines; tsc 0; build 0; 21/21 new tests; failures 48; total PRE_TOTAL + 21.

Turn-away: this package implements neither a turn-away nor a make-up. The verified user rule (Nov 22, 2026, 1:58 PM CT) is: when Alex does not reach the threshold, the women turn him away, the phase is skipped as if the event occurred, and the story continues. Story Editor's v4.3 / v4.3.1 implements that later.

## Merge-output conditions (C1–C7)

- **C1.** `sha256sum -c` OK for all 3 files (`safe.diff`, `MERGE_INSTRUCTIONS.md`, `READBACK.md`; do not use `--ignore-missing`). `GROK_PROMPT.txt` is not listed; its sha is recorded in the release note. safe.diff sha unchanged at `8b7c38b6…5733`.
- **C2.** Part A, pasted verbatim, before any edit:
  - PRE_TAG `rc7-porch1` or `rc7-hall-cam`; A1 `3 1`; A2 `1,1,1,1,1`; A3 all ≥1; A4 `1,1,1` plus the 0.6 literal = 0; A6 `old=0 new=1`
  - ORDER OK, with no `keepCameraOffPlayer(` between the fix2 guard and lookAt
  - C5 OK; A_INPUT line quoted, containing `syncKeyCrouch`, crouch call 1, pre-v16d import 0
  - A5b/A5c quoted (C3 style)
  - INVARIANT_STOPS = 0, ACT1_ANCHOR_STOPS = 0, alex.glb md5 `a4429f4f…` / 7,509,228 bytes with 6 clips
  - Every FLAG quoted and attributed to keepCameraOffPlayer, cameraFillLocal or audio. Any FLAG Grok can't attribute is a STOP.
- **C3.** Dry run: no FAILED hunks (offsets are fine). After apply: no .orig/.rej.
  - H1 prints `asserts_changed=17`, export `new=1 old=0`.
  - Leftover classifier on the Part A PRE_TAG (`rc7-porch1` or `rc7-hall-cam`) prints nothing, or only listed titles/comments. A line is TITLE only when the tag appears only in the test/it/describe name; `TITLE_TAG`, includes() asserts and stale asserts inside titles are CODE and STOP.
  - Grok lists every file H1 touched.
- **C4.** Part B:
  - EXTRAS SAME; WORLD, CAMERA, INPUT and STATUS SAME; CITY SAME AS PART A
  - B4 `export new=1`, `new test asserts=1`, leftover PRE asserts=0, no leftover PRE export
  - B5 openers 1/1 and retired cues/old openers 0/0
  - B8 C5 is the same three lines
- **C5.** tsc 0, vite build 0.
  - Named: `wcd-rc7-act1-v42b` 21/21, `wcd-adv-dialogue` all pass, `wcd-alex-loco` 7/7, house-fix2 26/26, house-fix1 13/13, city-fix3 7/7, city-fix2 13/13, Smelter 4/4.
  - Full suite: PRE_FAIL = 48, post failures exactly 48, total = PRE_TOTAL + 21, skipped as before. BUILD_TAG `rc7-act1-v42b`.
- **C6.** Nothing published. Publishing needs a separate explicit GM approval for this game and this build after GM reads the merge output. Ride-along keepCameraOffPlayer, cameraFillLocal and audio are user-approved (Nov 29, 3:46 PM CT) and are expected FLAG sources only.
- **C7.** The release note gains three things:
  - the migration penalty note (finding 3)
  - the turn-away pointer to the Nov 22 user rule and SE v4.3/v4.3.1 (finding 8)
  - a rollback line: republish the tree that was live before this publish (the Part A PRE_TAG) if L-checks hit the High threshold

## Walk plan (P0–P5)

- **P0 (before publish, on whatever tag is live — `rc7-porch1` or `rc7-hall-cam`).** PF makes and keeps three real saves in the live browser storage:
  - (a) day 1: answer Riley "Be careful." and Amber "Nah."
  - (b) day 2–3: Sarah "I recycle?" and Lily "Kind of busy."
  - (c) after scene 3 and scene 7 are played (old journals "Third shirt" / "Ontario café" written)
  - Screenshot the phone, the Bonds values and the journal for each.
- **P1. Migration (after publish).** Load (a), (b) and (c):
  - the four threads show again and can be answered
  - Riley "Be careful." no longer appears as a reply
  - the negative values carry over unchanged
  - the journals now read "Lived-in" / "Loop café"
  - reload twice: nothing changes again, and 0 console errors
  - in save (a), continue to Riley's second date (scene 6) and **record** whether it plays at −8. The user rule says skip; this build may not enforce gates. Record it, don't file it.
- **P2. Scene 1, new game.**
  - Day 1: Riley, Amber and Lily threads, each showing italic intro/outro narration.
  - Day 2: Anya opens with "The next day, I met Anya."
  - Day 3: Olivia opens with "Day three, last but not least, there was Olivia."
  - No "That was day one" or "Day two brought" lines.
  - Each thread has exactly two replies and **no affinity toast**. Sarah "Ask me in person." gives +8 xp.
- **P3. Scenes 2, 3, 5, 7, 10 through the real entry path.**
  - Use the MEET buttons: Amber "I'll hear you out.", Sarah "I'll come to the meeting."
  - Use the pins: "Lily's walk-up", "Community meeting (Wells)". Check the objective hints match.
  - In each scene, play the canon pick and one negative pick (two saves):
    - Scene 2 Witty → "Point it at me"; Aggressive → "Be careful" (riley_bailed)
    - Scene 3 Deflect + the stay/leave pop-up
    - Scene 5 Direct → "Show up at six" (journal "6 AM"); Sigma → "Try to get out of it"
    - Scene 7 Deflect → "Hear her out"; Flirt → "Flirt instead of answering"
    - Scene 10 Deflect → "Say you're in" (+16 xp); Witty → "Brush it off"
  - Record the toast value against SE's raw table, and record (not fail) any scaling.
  - Check the wheel with keyboard, touch (mobile) and gamepad on scenes 5 and 10, the two new wheels.
- **P4. Re-hooks.** `jess_2_walk` (day 3), `sarah_2_real` (CHA 6, day 3) and `olivia_2_job` (day 4) arrive after the alternate scene-1 replies.
- **P5. Footer/title** show `rc7-act1-v42b` and nothing still says the Part A PRE_TAG. Record the new bundle name and CT timestamps.
