import { BASEMENT_RETURN, BRONZEVILLE_BOUNDS, DOOR_BEACON, clampScene, colliders, type Box } from "./logic";
import type { SceneId } from "./types";

/**
 * Follow-camera wall clamp (ported from the approved WCD fixes: base clamp + Game Master round gm1).
 *
 * Scope: Bronzeville (street blocks, the two-flat wall behind the paper box), EVERY indoor
 * scene (CLAMPED_ROOMS — playtest-10: parents/argyle/track/wells/edgewater/train were
 * missing, so the walk orbit there used the raw boom through the walls), and the 224 m
 * city (pull-in/swing, see `pullCityCamera`). Talks clamp the same
 * way in those scenes since playtest-5; only the dream scenes (crossroads/factory/dungeon, no wall
 * colliders on the boom) and the dream grid keep the raw boom.
 */
export const CLAMPED_ROOMS: readonly SceneId[] = [
  "basement",
  "parents",
  "store",
  "theater",
  "laundry",
  "cafe",
  "argyle",
  "track",
  "wells",
  "edgewater",
  "train",
];

/**
 * rc5-bal6: camera-only blockers. The two basement-door light pillars (open, double-sided, 0.5 m radius) are
 * not walk colliders, so the follow camera passed through the alley-mouth one and a translucent orange slab
 * covered part of the screen. The camera keeps 0.3 m + this half-size off their axes.
 */
/**
 * rc5-bal6: extra back-off along the boom when it meets a wall. The clamp kept 0.3 m off a collider box, but the
 * bungalow mesh sits right on its box, so at the back of the alley the camera stood 0.3-0.4 m off the house wall
 * and the near plane cut into it (PF: "dark-brown void").
 */
export const CAMERA_BACKOFF = 0.45;

export const CAMERA_ONLY: readonly Box[] = [DOOR_BEACON, BASEMENT_RETURN].map((p) => ({
  minX: p.x - 0.55,
  maxX: p.x + 0.55,
  minZ: p.z - 0.55,
  maxZ: p.z + 0.55,
}));

/**
 * rc5-bal8d (PF alley: "Up to the street" left the camera upside down inside Alex's back for dozens of W taps):
 * "Up to the street" spawns Alex ON the basement-return pillar's camera-only box (BASEMENT_RETURN, +-0.55 m). The
 * boom march treated that box as a wall, backed off into it again and collapsed to zero length, so the camera sat on
 * Alex's own position looking straight down (degenerate up vector) until he walked out of the box. A camera-only box
 * Alex is standing inside of is not an obstacle for his own boom (beside it, it still is).
 */
export function cameraOnlyAround(from: { x: number; z: number }): Box[] {
  return CAMERA_ONLY.filter((b) => !(from.x >= b.minX && from.x <= b.maxX && from.z >= b.minZ && from.z <= b.maxZ));
}

/**
 * rc5-bal6: the rig lerps the camera toward the clamped target, and that straight line can cut a wall corner
 * when Alex turns in a narrow gap (the alley). Re-check the lerped point from Alex: if the Alex->camera line
 * hits a wall, pull it in before that wall. Bronzeville only (the scene the alley is in).
 */
export function keepCameraOut(scene: SceneId, x: number, z: number, from: { x: number; z: number }) {
  // Tasks 1-2: the lerped city camera (orbit Q/R) is re-checked every frame, not just its
  // desired endpoint, so the straight lerp line cannot cut through a building corner
  // (Six Corners) or collapse into Alex's back at a pin like south-16.
  if (scene === "city") return pullCityCamera(x, z, from);
  // Playtest-10: the lerped point is re-checked in rooms/train too — the
  // straight lerp between two clamped endpoints can cut a furniture
  // corner or leave the room bounds mid-swing.
  if (CLAMPED_ROOMS.includes(scene)) return keepRoomCameraOut(scene, x, z, from);
  if (scene !== "bronzeville") return { x, z };
  const boxes = [...colliders(scene), ...cameraOnlyAround(from)];
  return marchOut(from, x, z, (cx, cz) => blocked(cx, cz, 0.3, boxes));
}

/**
 * March from Alex toward (tx, tz); at the first blocked sample, stop CAMERA_BACKOFF short of it along the line.
 * The back-off keeps the near plane off the wall (the bungalow mesh sits right on its collider box).
 */
function marchOut(from: { x: number; z: number }, tx: number, tz: number, hit: (x: number, z: number) => boolean) {
  const len = Math.hypot(tx - from.x, tz - from.z);
  if (len < 1e-6) return { x: tx, z: tz };
  const step = Math.min(0.05, 0.1 / len); // every 10 cm, so a grazed corner or pillar is not skipped
  for (let t = step; t <= 1.0001; t += step) {
    // Alex can stand inside the 0.3 m test radius of a wall (his own radius is 0.34), so the first 0.5 m of the
    // boom is never a hit; otherwise a wall at his back pinned the camera inside his head.
    if (t * len > 0.5 && hit(from.x + (tx - from.x) * t, from.z + (tz - from.z) * t)) {
      // Back off along the boom, then keep stepping in until the point itself is clear (Alex's own tile counts as clear).
      for (let d = Math.max(0, t * len - CAMERA_BACKOFF); d > 0; d -= 0.02) {
        const c = { x: from.x + ((tx - from.x) * d) / len, z: from.z + ((tz - from.z) * d) / len };
        if (!hit(c.x, c.z)) return c;
      }
      return { x: from.x, z: from.z };
    }
  }
  return { x: tx, z: tz };
}

export function cameraClamped(scene: SceneId): boolean {
  return scene === "bronzeville" || scene === "city" || CLAMPED_ROOMS.includes(scene);
}

let cityBoxes: Box[] | null = null;

/**
 * City follow camera (playtest Oct 12 #8, the "flat grey fog" in Uptown): the 7.4 m boom went straight
 * through buildings, so the screen filled with the inside of a lot model. Pull the camera in along the
 * Alex->camera line until it clears every collider; no swing, Grok's city framing is otherwise unchanged.
 */
export function cityBuildingBoxes(): Box[] {
  // Buildings only: street dress (hydrants, lamps, benches) would make the boom twitch as Alex walks by.
  cityBoxes ??= colliders("city").filter((b) => (b.maxX - b.minX) * (b.maxZ - b.minZ) >= 4);
  return cityBoxes;
}

export function pullCityCamera(x: number, z: number, from: { x: number; z: number }) {
  const dist = Math.hypot(x - from.x, z - from.z);
  // Only boxes that can touch the boom/swing circle around Alex (per-frame cost).
  const reach = Math.max(dist, MIN_BOOM) + 1;
  const boxes = cityBuildingBoxes().filter(
    (b) => b.maxX > from.x - reach && b.minX < from.x + reach && b.maxZ > from.z - reach && b.minZ < from.z + reach,
  );
  if (dist < 1e-6) return { x, z };
  // March OUT from Alex and stop before the first blocked sample (like Bronzeville).
  // The old far-end pull could land on the far side of a building when the orbit target
  // was past it, filming the inside/back of the geometry.
  const pull = (tx: number, tz: number) => marchOut(from, tx, tz, (cx, cz) => blocked(cx, cz, 0.38, boxes)); // task 189: >=0.30m clearance at slow lerp
  const best = pull(x, z);
  const boom = (c: { x: number; z: number }) => Math.hypot(c.x - from.x, c.z - from.z);
  // A wall right behind Alex must not collapse the boom into his back: swing the boom
  // around him to the nearest clear angle, keeping at least MIN_BOOM of separation.
  if (boom(best) >= Math.max(MIN_BOOM, dist * 0.5)) return best;
  const radius = Math.max(dist, MIN_BOOM);
  const base = Math.atan2(x - from.x, z - from.z);
  let longest = best;
  for (const da of [0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4, 1.75, -1.75, 2.1, -2.1, 2.45, -2.45, 2.8, -2.8, Math.PI]) {
    const c = pull(from.x + Math.sin(base + da) * radius, from.z + Math.cos(base + da) * radius);
    if (boom(c) >= Math.max(MIN_BOOM, radius * 0.5)) return c;
    if (boom(c) > boom(longest)) longest = c;
  }
  return longest;
}

function blocked(x: number, z: number, r: number, boxes: Box[]) {
  for (const b of boxes) {
    const cx = Math.max(b.minX, Math.min(x, b.maxX));
    const cz = Math.max(b.minZ, Math.min(z, b.maxZ));
    const dx = x - cx;
    const dz = z - cz;
    if (dx * dx + dz * dz < r * r) return true;
  }
  return false;
}

/**
 * Keep the follow camera out of walls. Rooms: clamp to the room. Bronzeville, when the player position
 * is given: pull the camera along the player->camera line until it clears every collider (+0.3 margin);
 * if that leaves less than half the boom (a wall right behind Alex), swing the boom around him instead.
 */
export function clampCamera(
  scene: SceneId,
  x: number,
  z: number,
  from?: { x: number; z: number },
): { x: number; z: number } {
  if (CLAMPED_ROOMS.includes(scene)) return from ? swingRoom(scene, x, z, from) : clampScene(scene, x, z);
  if (scene === "city" && from) return pullCityCamera(x, z, from);
  if (scene !== "bronzeville" || !from) return { x, z };
  const boxes = [...colliders(scene), ...cameraOnlyAround(from)];
  // The perimeter wall is 0.5 m thin: a full 6.2 m boom from Alex standing at it, facing in, ended up clear of
  // every collider on the far side, so the camera filmed the wall's back and the bare ground outside. Points
  // outside the walled block count as blocked too.
  const b = BRONZEVILLE_BOUNDS;
  const out = (cx: number, cz: number) =>
    cx < b.minX + 0.3 || cx > b.maxX - 0.3 || cz < b.minZ + 0.3 || cz > b.maxZ - 0.3;
  // rc5-bal6 (PF alley pass): march OUT from Alex and stop before the first blocked sample. The old pull walked
  // in from the far end and kept the first clear point, which could be on the far side of a building (the camera
  // "ended up inside the wall": it was behind the brick block / perimeter wall, filming its back face).
  const pull = (tx: number, tz: number) => marchOut(from, tx, tz, (cx, cz) => out(cx, cz) || blocked(cx, cz, 0.3, boxes));
  const best = pull(x, z);
  const dist = Math.hypot(x - from.x, z - from.z);
  // A wall right behind Alex (e.g. the paper box against the two-flat) used to collapse the boom onto
  // his head: a top-down camera that stayed pinned until a respawn. Swing the boom around Alex instead.
  if (dist < 1e-6 || Math.hypot(best.x - from.x, best.z - from.z) >= dist * 0.5) return best;
  const base = Math.atan2(x - from.x, z - from.z);
  const boom = (c: { x: number; z: number }) => Math.hypot(c.x - from.x, c.z - from.z);
  let longest = best;
  for (const da of [0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4, 1.75, -1.75, 2.1, -2.1]) {
    const c = pull(from.x + Math.sin(base + da) * dist, from.z + Math.cos(base + da) * dist);
    if (boom(c) >= dist * 0.5) return c;
    if (boom(c) > boom(longest)) longest = c;
  }
  // rc5-bal6: backed into a corner (alley dead end), take the longest boom found, not the one into the wall.
  return longest;
}

/**
 * Indoor rooms + train (playtest-10, generalising the basement swing):
 * clamp to the room bounds, march out from Alex so the boom stops before
 * interior furniture (desks, counters, seat rows, laundry machines —
 * the rectangular clamp alone put the camera inside them), and when that
 * leaves less than half the boom or less than MIN_BOOM (Alex backed up
 * to a wall, so the clamp put the camera on top of him and it filmed
 * the inside of his mesh), swing the boom around him — a full circle in
 * fine steps, nearest angle first — to the side with room. The result
 * is always inside the room bounds and, in every room the game has,
 * at least MIN_BOOM from Alex.
 */
function roomFurniture(scene: SceneId): Box[] {
  // Wall slabs span a whole side (>= 5 m on one axis); furniture does not.
  return colliders(scene).filter((b) => b.maxX - b.minX < 5 && b.maxZ - b.minZ < 5);
}

function roomPoint(scene: SceneId, x: number, z: number, from: { x: number; z: number }) {
  const c = clampScene(scene, x, z);
  const furniture = roomFurniture(scene);
  if (!furniture.length) return c;
  return marchOut(from, c.x, c.z, (cx, cz) => blocked(cx, cz, 0.15, furniture));
}

/** Lerped-point re-check for rooms: bounds + furniture, swing only to rescue a collapsed boom. */
function keepRoomCameraOut(scene: SceneId, x: number, z: number, from: { x: number; z: number }) {
  const c = roomPoint(scene, x, z, from);
  if (Math.hypot(c.x - from.x, c.z - from.z) >= MIN_BOOM) return c;
  return swingRoom(scene, x, z, from);
}

function swingRoom(scene: SceneId, x: number, z: number, from: { x: number; z: number }) {
  const best = roomPoint(scene, x, z, from);
  const dist = Math.hypot(x - from.x, z - from.z);
  const boom = (c: { x: number; z: number }) => Math.hypot(c.x - from.x, c.z - from.z);
  const need = Math.max(MIN_BOOM, dist * 0.5);
  if (dist < 1e-6 || boom(best) >= need) return best;
  const base = Math.atan2(x - from.x, z - from.z);
  let longest = best;
  // Nearest swing first, full circle: a cornered Alex (train end, room
  // corner) may only have room behind him, past the old +-2.1 rad arc.
  for (let k = 1; k <= 18; k += 1) {
    for (const da of [(k * Math.PI) / 18, -(k * Math.PI) / 18]) {
      const c = roomPoint(scene, from.x + Math.sin(base + da) * dist, from.z + Math.cos(base + da) * dist, from);
      if (boom(c) >= need) return c;
      if (boom(c) > boom(longest)) longest = c;
    }
  }
  if (boom(longest) >= MIN_BOOM) return longest;
  // Still collapsed (tiny pocket): any in-bounds point a full MIN_BOOM
  // away beats filming inside Alex — search that ring directly.
  for (let k = 0; k < 36; k += 1) {
    const a = base + (k * Math.PI) / 18;
    const c = roomPoint(scene, from.x + Math.sin(a) * MIN_BOOM, from.z + Math.cos(a) * MIN_BOOM, from);
    if (boom(c) > boom(longest)) longest = c;
    if (boom(longest) >= MIN_BOOM) return longest;
  }
  return longest;
}

/**
 * Free orbit and tilt (fix12 #1). Allowed in play and on the affinity popup, both of which use the wall
 * clamp. Locked in dialogue: talk framing is a fixed boom (5.8 m indoors, scene boom outdoors) that
 * clamps indoors since rc4 and in Bronzeville/city since playtest-5, so a free 360° orbit or tilt
 * could push the camera through a wall or past the bounds.
 */
/**
 * rc5-bal8c (PF: "Up to the street": the camera sat above Alex looking into his torso, orange-brown void, for ~1.5 s
 * until a W press). The rig eased from wherever the old scene left it. It must jump to its clamped spot on the first
 * frames after a spawn / teleport (scene or hop change) and on first load, and ease only inside a scene.
 */
export const CAMERA_SNAP_FRAMES = 3;
export function shouldSnapCamera(prev: { hop: number; scene: string } | null, now: { hop: number; scene: string }): boolean {
  return prev === null || prev.hop !== now.hop || prev.scene !== now.scene;
}

export function orbitFree(mode: string): boolean {
  return mode === "play" || mode === "popup";
}

/** True on the frame a talk opens; the rig then recentres orbit and tilt (fix12 #1). */
export function talkOpened(prev: string | null, mode: string): boolean {
  return mode === "dialogue" && prev !== "dialogue";
}

/**
 * Indoor talk camera (playtest Oct 25, rc4: basement self-talk filmed the desk from outside against the sky).
 * Grok's talk framing is a 5.8 m boom at 1.65 m, which is longer than most rooms are deep, and since door2 it
 * skipped the wall clamp. Now it goes through the same clamp as the walk camera in every
 * indoor scene (playtest-10). Inside the room it is unchanged.
 * Indoor scenes only: rigCamera sends outdoor talks to clampCamera (Bronzeville/city) or the raw boom.
 */
export function talkCamera(scene: SceneId, x: number, z: number, from: { x: number; z: number }) {
  return CLAMPED_ROOMS.includes(scene) ? clampCamera(scene, x, z, from) : clampScene(scene, x, z);
}

/** Outdoor scenes (same list as world.tsx isIndoor). Bronzeville/city talks clamp like walks
 * (playtest-5); the dream scenes keep the raw boom (no wall colliders on it). */
export const OUTDOOR_SCENES: readonly SceneId[] = ["bronzeville", "crossroads", "factory", "city", "dungeon"];

/**
 * Follow-camera position for the CameraRig. Walk: the approved wall clamp where cameraClamped(scene), else raw.
 * Talk: indoor scenes go through talkCamera (rc4); Bronzeville/city talks clamp like walks
 * (playtest-5, wall clip); dream-scene talks keep the raw boom. Returns null when the raw boom is used.
 */
export function rigCamera(
  scene: SceneId,
  talking: boolean,
  x: number,
  z: number,
  from: { x: number; z: number },
): { x: number; z: number } | null {
  // Playtest-5: an outdoor talk used to keep the raw boom, so talking beside
  // a Bronzeville two-flat or a city building filmed through the wall. The
  // clamped outdoor scenes (Bronzeville, city) now clamp talks exactly like
  // walks; only the dream scenes (crossroads/factory/dungeon, no wall
  // colliders on the boom) keep the raw framing.
  if (talking && !cameraClamped(scene))
    return OUTDOOR_SCENES.includes(scene) ? null : talkCamera(scene, x, z, from);
  return cameraClamped(scene) ? clampCamera(scene, x, z, from) : null;
}

/** Keep the pitch when a wall shortens the boom, so a pulled-in camera never turns top-down. */
export function boomHeight(height: number, boom: number, dist: number): number {
  return 1.2 + (height - 1.2) * Math.max(0.35, Math.min(1, boom / dist));
}

/**
 * rc5-bal8d: the rig's follow pose, pulled out of CameraRig so the first frame after a hop can be tested. Returns the
 * camera spot and the look-at point for every non-title mode. Never lets the camera sit on Alex: a boom shorter than
 * MIN_BOOM (a wall or pillar swallowing it) is pushed back along his facing so lookAt never degenerates (camera
 * straight above its target = undefined "up").
 */
export const MIN_BOOM = 1.2;
export function followPose(a: {
  scene: SceneId;
  talking: boolean;
  indoor: boolean;
  dream: boolean;
  grid: boolean;
  x: number;
  z: number;
  yaw: number;
  orbit: number;
  pitch: number;
  roomCam: { height: number; aim: number };
}): { pos: [number, number, number]; look: [number, number, number] } {
  const { scene, talking, indoor, dream, grid } = a;
  const dist = grid ? 8.6 : dream ? 7.4 : indoor ? (talking ? 5.8 : 3.7) : scene === "city" ? 7.4 : 6.2;
  const height = grid ? 9.4 : dream ? 3.2 : indoor ? (talking ? 1.65 : a.roomCam.height) : scene === "city" ? 3.6 : 2.5;
  const yaw = a.yaw + a.orbit;
  const fx = -Math.sin(yaw);
  const fz = -Math.cos(yaw);
  const lift = Math.sin(a.pitch) * 2.2;
  const from = { x: a.x, z: a.z };
  const cam = rigCamera(scene, talking, a.x - fx * dist, a.z - fz * dist, from);
  let px: number;
  let pz: number;
  let py: number;
  if (cam) {
    const boom = Math.hypot(cam.x - a.x, cam.z - a.z);
    px = cam.x;
    pz = cam.z;
    py = Math.max(0.45, boomHeight(height, boom, dist) + lift);
  } else {
    px = a.x - fx * dist;
    pz = a.z - fz * dist;
    py = Math.max(0.45, height + lift);
  }
  if (!grid && Math.hypot(px - a.x, pz - a.z) < MIN_BOOM) {
    const pushX = a.x - fx * MIN_BOOM;
    const pushZ = a.z - fz * MIN_BOOM;
    // Re-clamp the pushed-out point: the push itself must not put the
    // camera in a wall. Playtest-10: the old rule kept the raw push
    // whenever the re-clamp came back under half of MIN_BOOM, which put
    // the camera OUTSIDE the room in store/theater/laundry/cafe (the
    // sweep found hundreds of out-of-bounds poses). A clamped scene
    // keeps the clamped point — in-bounds always wins over boom length,
    // and swingRoom already guarantees MIN_BOOM in every indoor scene.
    const reclamped = rigCamera(scene, talking, pushX, pushZ, from);
    if (reclamped) {
      if (Math.hypot(reclamped.x - a.x, reclamped.z - a.z) > Math.hypot(px - a.x, pz - a.z)) {
        px = reclamped.x;
        pz = reclamped.z;
      }
    } else {
      px = pushX;
      pz = pushZ;
    }
  }
  const aim = talking ? 0.2 : indoor ? a.roomCam.aim : 1.2;
  return { pos: [px, py, pz], look: [a.x, aim - a.pitch * 0.35, a.z] };
}
