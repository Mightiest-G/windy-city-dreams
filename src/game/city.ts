import type { CharacterId, SceneId } from "./types";

/** Compressed Chicago. A plus of avenues stays open; blocks fill the rest. */
/** rc6 grid rework (Nov 7): uniform grid factor so Bronzeville facades, bungalows (16 m deep) and the
 * Red Line Sox-35th platform+entrance fit at true 1.0 scale. Smallest factor = 16 / 8.1 m lot depth = 1.9753 -> 1.98. */
export const GRID_SCALE = 1.98;
const S = GRID_SCALE;
export const CITY_STEP = 22 * S;
export const CITY_HALF = 6;
export const CITY_LIMIT = 112 * S;
export const BLOCK_HALF = 6 * S;

export type CityBlock = { x: number; z: number; w: number; d: number; h: number; tint: number };
export type Ward = { id: string; name: string; x: number; z: number };
export type Door = {
  id: string;
  who: CharacterId;
  scene: SceneId;
  ward: string;
  x: number;
  z: number;
  label: string;
  /** If set, the door stays shut until this rank. */
  rank?: number;
};

export const WARDS: Ward[] = [
  { id: "south", name: "Bronzeville edge", x: 0 * S, z: 88 * S },
  { id: "central", name: "The Loop", x: 0 * S, z: 0 * S },
  { id: "north", name: "Wrigleyville", x: 0 * S, z: -88 * S },
  { id: "farnorth", name: "Argyle", x: 0 * S, z: -48 * S },
  { id: "edgewater", name: "Edgewater", x: 88 * S, z: 0 * S },
  { id: "west", name: "Wicker Park", x: -88 * S, z: 0 * S },
  { id: "northwest", name: "Avondale", x: -48 * S, z: 0 * S },
  { id: "nearwest", name: "Medical District", x: -88 * S, z: 36 * S },
  { id: "southwest", name: "Industrial", x: 0 * S, z: 48 * S },
  { id: "beverly", name: "Beverly", x: 88 * S, z: 36 * S },
];

export const DOORS: Door[] = [
  { id: "theater", who: "riley", scene: "theater", ward: "north", x: 14 * S, z: -66 * S, label: "Uptown theater" },
  { id: "laundry", who: "lily", scene: "laundry", ward: "northwest", x: -14 * S, z: -66 * S, label: "Laundromat" },
  { id: "cafe", who: "amber", scene: "cafe", ward: "central", x: 14 * S, z: 22 * S, label: "Loop café" },
  { id: "loft", who: "amber", scene: "cafe", ward: "west", x: -66 * S, z: -14 * S, label: "Loft door" },
  { id: "argyle", who: "anya", scene: "argyle", ward: "farnorth", x: 14 * S, z: -44 * S, label: "Argyle walk-up" },
  { id: "track", who: "jess", scene: "track", ward: "nearwest", x: -66 * S, z: 14 * S, label: "Taylor track" },
  { id: "wells", who: "sarah", scene: "wells", ward: "central", x: 36 * S, z: 14 * S, label: "Wells corner" },
  { id: "edgewater", who: "olivia", scene: "edgewater", ward: "edgewater", x: 66 * S, z: 14 * S, label: "Edgewater gate" },
  { id: "beverly", who: "olivia", scene: "edgewater", ward: "beverly", x: 66 * S, z: -14 * S, label: "Beverly gate", rank: 8 },
];

export function cityBlocks(): CityBlock[] {
  const out: CityBlock[] = [];
  for (let gx = -CITY_HALF; gx <= CITY_HALF; gx += 1) {
    for (let gz = -CITY_HALF; gz <= CITY_HALF; gz += 1) {
      if (gx === 0 || gz === 0) continue;
      if ((Math.abs(gx) === 2 && Math.abs(gz) === 2) || (gx === 3 && gz === -4)) continue;
      const h = 4 + ((Math.abs(gx * 3 + gz * 5) % 5) + 1) * 1.3;
      out.push({
        x: gx * CITY_STEP,
        z: gz * CITY_STEP,
        w: BLOCK_HALF * 2,
        d: BLOCK_HALF * 2,
        h,
        tint: Math.abs(gx + gz * 2) % 4,
      });
    }
  }
  return out;
}

export type Box = { minX: number; maxX: number; minZ: number; maxZ: number };

export type Facade = { x: number; z: number; yaw: number };

type Face = "n" | "s" | "e" | "w";

function faceOf(gx: number, gz: number): Face {
  if (Math.abs(gx) < Math.abs(gz)) return gx > 0 ? "w" : "e";
  if (Math.abs(gz) < Math.abs(gx)) return gz > 0 ? "s" : "n";
  return gz > 0 ? "s" : "n";
}

function placeShell(cx: number, cz: number, face: Face): Facade {
  if (face === "s") return { x: cx, z: cz - BLOCK_HALF, yaw: Math.PI };
  if (face === "n") return { x: cx, z: cz + BLOCK_HALF, yaw: 0 };
  if (face === "e") return { x: cx + BLOCK_HALF, z: cz, yaw: Math.PI / 2 };
  if (face === "w") return { x: cx - BLOCK_HALF, z: cz, yaw: -Math.PI / 2 };
  return { x: cx, z: cz - BLOCK_HALF, yaw: Math.PI };
}

function buildFacades(): Facade[] {
  const out: Facade[] = [];
  for (const block of cityBlocks()) {
    const gx = Math.round(block.x / CITY_STEP);
    const gz = Math.round(block.z / CITY_STEP);
    out.push(placeShell(block.x, block.z, faceOf(gx, gz)));
  }
  return out;
}

/** Two-flat shells. The door is the local +Z face. The mass sits back inside the lot. */
export const FACADES: Facade[] = buildFacades();

function facadeBox(f: Facade): Box {
  const c = Math.cos(f.yaw);
  const s = Math.sin(f.yaw);
  const corners: [number, number][] = [
    [-5.15 * S, -8.05 * S],
    [5.15 * S, -8.05 * S],
    [5.15 * S, 0.05 * S],
    [-5.15 * S, 0.05 * S],
  ];
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const [lx, lz] of corners) {
    const x = f.x + lx * c + lz * s;
    const z = f.z - lx * s + lz * c;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return { minX, maxX, minZ, maxZ };
}

const BOXES: Box[] = FACADES.map(facadeBox);

export function cityBoxes(): Box[] {
  return BOXES;
}

export function wardById(id: string): Ward {
  return WARDS.find((w) => w.id === id) ?? WARDS[0];
}

export function nearestWard(x: number, z: number): Ward {
  let best = WARDS[0];
  let d = Infinity;
  for (const w of WARDS) {
    const n = (w.x - x) ** 2 + (w.z - z) ** 2;
    if (n < d) {
      d = n;
      best = w;
    }
  }
  return best;
}

export type Car = { x: number; z: number; yaw: number; id: number };

/** rc6 v2: Red Line Sox-35th sits in the gx=0 avenue median (platform + entrance at true scale, game coords). */
export const RED_LINE_STATION: Box = { minX: -7.35, maxX: 7.35, minZ: 57.27, maxZ: 219.93 };
/** Median keep-out around the station (footprint + 1.65 m): no road tile or car lane inside it. */
export const RED_LINE_MEDIAN: Box = { minX: -9, maxX: 9, minZ: 55.4, maxZ: 221.8 };
/** N-S avenue car lanes run on the outer carriageways (tiles at +-15), clear of the median on both sides. */
export const AVENUE_LANE_X = 16.5;

const LANES: { fixed: "z" | "x"; at: number; from: number; to: number; yaw: number; count: number }[] = [
  { fixed: "z", at: 5, from: -100 * S, to: 100 * S, yaw: Math.PI / 2, count: 3 },
  { fixed: "z", at: -5, from: 100 * S, to: -100 * S, yaw: -Math.PI / 2, count: 3 },
  { fixed: "x", at: AVENUE_LANE_X, from: -100 * S, to: 100 * S, yaw: 0, count: 3 },
  { fixed: "x", at: -AVENUE_LANE_X, from: 100 * S, to: -100 * S, yaw: Math.PI, count: 3 },
];

/** Every car route as a segment, for tests and debug overlays. */
export function laneSegments(): { x0: number; z0: number; x1: number; z1: number }[] {
  return LANES.map((l) =>
    l.fixed === "z" ? { x0: l.from, z0: l.at, x1: l.to, z1: l.at } : { x0: l.at, z0: l.from, x1: l.at, z1: l.to },
  );
}

export const CAR_COUNT = LANES.reduce((n, lane) => n + lane.count, 0);

function lanePos(lane: (typeof LANES)[number], u: number): { x: number; z: number } {
  const p = lane.from + (lane.to - lane.from) * u;
  if (lane.fixed === "z") return { x: p, z: lane.at };
  return { x: lane.at, z: p };
}

/** Traffic stays in the lanes, brakes when you're in front, and never cuts a block. */
export function carsAt(time: number, px: number, pz: number): Car[] {
  const cars: Car[] = [];
  let id = 0;
  for (const lane of LANES) {
    for (let i = 0; i < lane.count; i += 1) {
      const base = ((time * (0.045 / S) + i / lane.count) % 1 + 1) % 1;
      let pos = lanePos(lane, base);
      const dir = Math.sign(lane.to - lane.from);
      const ahead =
        lane.fixed === "z"
          ? dir * (px - pos.x) > 0 && dir * (px - pos.x) < 12 && Math.abs(pz - pos.z) < 3
          : dir * (pz - pos.z) > 0 && dir * (pz - pos.z) < 12 && Math.abs(px - pos.x) < 3;
      if (ahead) pos = lanePos(lane, (base - 0.02 + 1) % 1);
      cars.push({ ...pos, yaw: lane.yaw, id });
      id += 1;
    }
  }
  return cars;
}

export function hitCar(x: number, z: number, cars: Car[]): boolean {
  return cars.some((c) => (c.x - x) ** 2 + (c.z - z) ** 2 < 2.2);
}

export type Lamp = { x: number; z: number; yaw: number };

function buildLamps(): Lamp[] {
  const out: Lamp[] = [];
  for (let i = -5; i <= 5; i += 1) {
    const along = i * CITY_STEP;
    out.push({ x: 14.2 * S, z: along, yaw: Math.PI / 2 });
    out.push({ x: -14.2 * S, z: along, yaw: -Math.PI / 2 });
    out.push({ x: along, z: 14.2 * S, yaw: Math.PI });
    out.push({ x: along, z: -14.2 * S, yaw: 0 });
  }
  return out;
}

export const LAMPS: Lamp[] = buildLamps();
