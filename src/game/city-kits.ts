import { CITY_STEP, DOORS, FACADES, GRID_SCALE, RED_LINE_MEDIAN, WARDS, cityBoxes, type Box, type Facade } from "./city";
import { KIT_CENTER, KIT_SIZE } from "./city-kit-sizes";
import { HOODS, type DistrictId } from "./neighborhoods";
import { DINER_2774, MALL_ENTRY, PARKS_SAMPLE, PARKS_SAMPLE_BLOCK, PARKS_SAMPLE_ON, RING_2777, assetById, diner2774Origin, originFor } from "./storefront-assets";

/**
 * Kenney city kits are stylized. One frozen scale, measured so a house sits in the
 * existing lot instead of a new mesh per block. Quaternius streets and metal faces stay at 1.
 * Skyscrapers are far cards only.
 */
export const KENNEY_SCALE = 5;

/** Ground runs east to the lake shore; the lake starts here. */
export const LAKE_SHORE = 160 * GRID_SCALE;

export type LotPlace = { x: number; z: number; yaw: number; scale: number; y?: number };
export type LotGroup = { url: string; places: LotPlace[] };

const SUBURBAN_CYCLE = [
  "suburb-h",
  "suburb-i",
  "suburb-j",
  "suburb-s",
  "suburb-t",
  "suburb-a",
  "suburb-b",
  "suburb-e",
  "suburb-g",
  "suburb-k",
  "suburb-l",
  "suburb-n",
  "suburb-o",
  "suburb-p",
  "suburb-q",
  "suburb-u",
];
const INDUSTRIAL_CYCLE = [
  "ind-d",
  "ind-h",
  "ind-i",
  "ind-k",
  "ind-o",
  "ind-e",
  "ind-f",
  "ind-g",
  "ind-j",
  "ind-n",
  "ind-p",
  "ind-t",
];
/** Storefronts. The wide commercial shells do not fit a lot, so they stay on the outer ring. */
const COMMERCIAL_CYCLE = [
  "com-a",
  "com-b",
  "com-c",
  "com-d",
  "com-e",
  "com-f",
  "com-g",
  "com-h",
  "com-i",
  "com-l",
  "com-m",
];

/** Named shells from the waking-world assignment. The other unique blocks pick the next house in that side's set. */
const NAMED: Record<string, string> = {
  "south-17": "suburb-f",
  "northwest-0": "suburb-c",
  "far-north-1": "suburb-m",
  "far-southeast-0": "suburb-d",
  "far-southeast-9": "ind-e",
};

const UNIQUE_POOL: Record<DistrictId, string[]> = {
  south: ["suburb-a", "suburb-b", "suburb-e", "suburb-f", "suburb-g"],
  "far-north": ["suburb-k", "suburb-m", "suburb-l", "suburb-n", "suburb-o"],
  northwest: ["suburb-c", "suburb-o", "suburb-p", "suburb-q", "suburb-r"],
  north: ["suburb-u", "suburb-p", "suburb-q", "suburb-r", "suburb-n"],
  west: ["suburb-g", "suburb-l", "suburb-m", "suburb-n", "suburb-o"],
  "far-southeast": ["suburb-d", "suburb-a", "suburb-f", "ind-e", "ind-p"],
  southwest: ["ind-e", "ind-f", "ind-g", "ind-n", "ind-p"],
  "near-west": ["ind-j", "ind-t", "ind-f", "ind-g", "ind-n"],
  central: [],
};

const STREETS: { id: DistrictId; axis: "x" | "z"; at: number }[] = [
  { id: "south", axis: "z", at: 33 * GRID_SCALE },
  { id: "southwest", axis: "z", at: 55 * GRID_SCALE },
  { id: "far-southeast", axis: "z", at: 77 * GRID_SCALE },
  { id: "north", axis: "z", at: -33 * GRID_SCALE },
  { id: "far-north", axis: "z", at: -55 * GRID_SCALE },
  { id: "central", axis: "z", at: 0 * GRID_SCALE },
  { id: "west", axis: "x", at: -33 * GRID_SCALE },
  { id: "near-west", axis: "x", at: -55 * GRID_SCALE },
  { id: "northwest", axis: "x", at: -77 * GRID_SCALE },
];

function districtAt(x: number, z: number): DistrictId {
  let best: DistrictId = "central";
  let bestD = Infinity;
  let bestAbs = Infinity;
  for (const street of STREETS) {
    const dist = street.axis === "z" ? Math.abs(z - street.at) : Math.abs(x - street.at);
    const abs = Math.abs(street.at);
    if (dist < bestD - 0.01 || (Math.abs(dist - bestD) <= 0.01 && abs < bestAbs)) {
      best = street.id;
      bestD = dist;
      bestAbs = abs;
    }
  }
  return best;
}

function fits(file: string): boolean {
  const size = KIT_SIZE[file];
  if (!size) return false;
  return size.x * KENNEY_SCALE <= 9.4 && size.z * KENNEY_SCALE <= 7.6;
}

/** Instance origin so the kit's footprint centre lands on (x, z) after yaw and scale. */
function centred(
  file: string,
  x: number,
  z: number,
  yaw: number,
  scale: number,
): { x: number; z: number } {
  const off = KIT_CENTER[file];
  if (!off) return { x, z };
  const lx = off.x * scale;
  const lz = off.z * scale;
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  return { x: x - (lx * c + lz * s), z: z - (-lx * s + lz * c) };
}

function push(groups: Map<string, LotPlace[]>, url: string, place: LotPlace) {
  const list = groups.get(url) ?? [];
  list.push(place);
  groups.set(url, list);
}

const LOT_BOXES: Box[] = [];

/** Collision for the facade lots: the shell's real footprint, not the full lot. Valid after cityLots(). */
export function lotBoxes(): Box[] {
  if (!LOT_BOXES.length) cityLots();
  return LOT_BOXES;
}

function kenneyOnLot(file: string, facade: Facade): LotPlace {
  const size = KIT_SIZE[file];
  if (!size) throw new Error(`Missing kit size for ${file}`);
  const depth = size.z * KENNEY_SCALE;
  const back = depth / 2;
  const cx = facade.x - Math.sin(facade.yaw) * back;
  const cz = facade.z - Math.cos(facade.yaw) * back;
  const across = Math.abs(Math.cos(facade.yaw)) > 0.5;
  const hx = ((across ? size.x : size.z) * KENNEY_SCALE) / 2;
  const hz = ((across ? size.z : size.x) * KENNEY_SCALE) / 2;
  LOT_BOXES.push({ minX: cx - hx, maxX: cx + hx, minZ: cz - hz, maxZ: cz + hz });
  const at = centred(
    file,
    facade.x - Math.sin(facade.yaw) * back,
    facade.z - Math.cos(facade.yaw) * back,
    facade.yaw,
    KENNEY_SCALE,
  );
  return {
    x: at.x,
    z: at.z,
    yaw: facade.yaw,
    scale: KENNEY_SCALE,
  };
}

/** rc7-diner-mall: the facade lot WCD-2776 (Ford City mall entry) takes: block (3, 3), street face (130.68, 118.80). */
export function isMallFacade(facade: Facade): boolean {
  return Math.hypot(facade.x - MALL_ENTRY.front.x, facade.z - MALL_ENTRY.front.z) < 0.2;
}

/**
 * rc7-diner-mall: WCD-2776 is a base-centre structure (20 x 11 m footprint, 8.2 m high), not a door-threshold facade.
 * Its street face (local +Z) sits on the lot's street face and the footprint runs back into the lot. Returns the
 * place for the GLB origin (the footprint centre) and records the real footprint for collision, like kenneyOnLot.
 */
function mallOnLot(facade: Facade): LotPlace {
  const back = MALL_ENTRY.depth / 2;
  const cx = facade.x - Math.sin(facade.yaw) * back;
  const cz = facade.z - Math.cos(facade.yaw) * back;
  const across = Math.abs(Math.cos(facade.yaw)) > 0.5;
  const hx = (across ? MALL_ENTRY.width : MALL_ENTRY.depth) / 2;
  const hz = (across ? MALL_ENTRY.depth : MALL_ENTRY.width) / 2;
  LOT_BOXES.push({ minX: cx - hx, maxX: cx + hx, minZ: cz - hz, maxZ: cz + hz });
  return { x: cx, z: cz, yaw: facade.yaw, scale: 1, y: 0 };
}

/** The Loop: Kenney towers on the downtown lots. Unique blocks get the tallest shells. */
const LOOP_HERO = ["sky-d", "sky-b", "sky-c", "sky-e", "sky-a"];
const LOOP_CYCLE = [
  "com-m",
  "sky-a",
  "com-l",
  "sky-e",
  "com-g",
  "sky-c",
  "com-f",
  "sky-b",
  "com-i",
  "sky-d",
];

export function cityLots(): LotGroup[] {
  LOT_BOXES.length = 0;
  for (const file of [
    ...SUBURBAN_CYCLE,
    ...INDUSTRIAL_CYCLE,
    ...COMMERCIAL_CYCLE,
    ...Object.values(NAMED),
  ]) {
    if (!fits(file)) throw new Error(`${file} does not fit a lot at the frozen Kenney scale`);
  }
  const groups = new Map<string, LotPlace[]>();
  const claimed = new Set<number>();
  const uniques = HOODS.filter((hood) => hood.kind === "unique");
  if (uniques.length !== 45)
    throw new Error(`Expected 45 unique neighborhoods, found ${uniques.length}`);
  const usedHero = new Map<string, string>();
  uniques.forEach((hood, index) => {
    let best = -1;
    let bestD = Infinity;
    FACADES.forEach((facade, facadeIndex) => {
      if (claimed.has(facadeIndex)) return;
      const dist = Math.hypot(facade.x - hood.x, facade.z - hood.z);
      if (dist < bestD) {
        bestD = dist;
        best = facadeIndex;
      }
    });
    if (best < 0) throw new Error(`No lot for ${hood.id}`);
    claimed.add(best);
    const facade = FACADES[best];
    if (hood.district === "central") {
      const tower = LOOP_HERO[index % LOOP_HERO.length];
      push(groups, `/models/city/${tower}.glb`, kenneyOnLot(tower, facade));
      usedHero.set(hood.id, tower);
      return;
    }
    if (hood.id === "south-0") {
      // 90k Meshy bungalow. Origin is the door threshold, porch faces +Z.
      // Steps hang 0.98 m below the threshold and reach 0.49 m toward the street.
      const yaw = facade.yaw;
      const setback = 0.49;
      const into = 3.36;
      push(groups, "/models/shells/parents-house-ext.glb", {
        x: facade.x - Math.sin(yaw) * setback,
        z: facade.z - Math.cos(yaw) * setback,
        yaw,
        scale: 1,
        y: 0.98,
      });
      const cx = facade.x - Math.sin(yaw) * into;
      const cz = facade.z - Math.cos(yaw) * into;
      const across = Math.abs(Math.cos(yaw)) > 0.5;
      const hx = (across ? 9 : 6.71) / 2;
      const hz = (across ? 6.71 : 9) / 2;
      LOT_BOXES.push({ minX: cx - hx, maxX: cx + hx, minZ: cz - hz, maxZ: cz + hz });
      usedHero.set(hood.id, "parents-house");
      return;
    }
    const pool = UNIQUE_POOL[hood.district];
    const named = NAMED[hood.id];
    const file = named && fits(named) ? named : pool[index % pool.length];
    if (!file || !fits(file)) throw new Error(`No shell for ${hood.id}`);
    push(groups, `/models/city/${file}.glb`, kenneyOnLot(file, facade));
    usedHero.set(hood.id, file);
  });
  const cursor: Partial<Record<DistrictId, number>> = {};
  FACADES.forEach((facade, index) => {
    if (claimed.has(index)) return;
    const district = districtAt(facade.x, facade.z);
    if (district === "central") {
      const n = cursor.central ?? 0;
      cursor.central = n + 1;
      const tower = LOOP_CYCLE[n % LOOP_CYCLE.length];
      push(groups, `/models/city/${tower}.glb`, kenneyOnLot(tower, facade));
      return;
    }
    const pool =
      district === "southwest" || district === "near-west" || district === "far-southeast"
        ? INDUSTRIAL_CYCLE
        : district === "north" || district === "west"
          ? COMMERCIAL_CYCLE
          : SUBURBAN_CYCLE;
    const n = cursor[district] ?? 0;
    cursor[district] = n + 1;
    const file = pool[n % pool.length];
    // rc7-diner-mall: the cursor above has already advanced, so every other industrial lot keeps its shell.
    if (isMallFacade(facade)) {
      push(groups, MALL_ENTRY.url, mallOnLot(facade));
      return;
    }
    push(groups, `/models/city/${file}.glb`, kenneyOnLot(file, facade));
  });
  // rc7-diner-mall: WCD-2774 on the north street face of block (-1, -1). Explicit override; does not take the
  // Loop-facing unique lot (Fulton Market / central-5, sky-a). originFor / diner2774Origin applies the 2.07 m
  // facade setback once; the GLB origin is the footprint centre.
  {
    const asset = assetById(DINER_2774.id);
    if (!asset) throw new Error("Missing diner exterior asset");
    const at = diner2774Origin();
    const across = Math.abs(Math.cos(at.yaw)) > 0.5;
    const hx = (across ? asset.size.x : asset.size.z) / 2;
    const hz = (across ? asset.size.z : asset.size.x) / 2;
    LOT_BOXES.push({ minX: at.x - hx, maxX: at.x + hx, minZ: at.z - hz, maxZ: at.z + hz });
    push(groups, asset.url, { x: at.x, z: at.z, yaw: at.yaw, scale: 1, y: at.y });
  }
  // rc7-diner-mall: parks sample on the empty open block (2, -2). Base-centre pieces at real size; footprints collide.
  if (PARKS_SAMPLE_ON) {
    const bx = PARKS_SAMPLE_BLOCK.gx * CITY_STEP;
    const bz = PARKS_SAMPLE_BLOCK.gz * CITY_STEP;
    for (const item of PARKS_SAMPLE) {
      const asset = assetById(item.id);
      if (!asset) throw new Error(`Missing asset ${item.id}`);
      const at = originFor(asset, { x: bx + item.dx, z: bz + item.dz, yaw: item.yaw });
      const across = Math.abs(Math.cos(item.yaw)) > 0.5;
      const hx = (across ? asset.size.x : asset.size.z) / 2;
      const hz = (across ? asset.size.z : asset.size.x) / 2;
      LOT_BOXES.push({ minX: at.x - hx, maxX: at.x + hx, minZ: at.z - hz, maxZ: at.z + hz });
      push(groups, asset.url, { x: at.x, z: at.z, yaw: at.yaw, scale: 1, y: at.y });
    }
  }
  if (usedHero.size !== 45) throw new Error(`Hero shells ${usedHero.size}`);
  return [...groups.entries()].map(([url, places]) => ({ url, places }));
}

/** 6 m tiles, three across, so the avenue reads as an 18 m arterial. Scale 1. */
export function streetLots(): LotGroup[] {
  const road = "/models/q/Street_4Lane.gltf";
  const walk = "/models/q/Sidewalk_Straight_3m.gltf";
  const cross = "/models/q/Street_4WayIntersection.gltf";
  const groups = new Map<string, LotPlace[]>();
  const inMedian = (x: number, z: number, hx: number, hz: number) =>
    x + hx > RED_LINE_MEDIAN.minX && x - hx < RED_LINE_MEDIAN.maxX && z + hz > RED_LINE_MEDIAN.minZ && z - hz < RED_LINE_MEDIAN.maxZ;
  for (let along = -108 * GRID_SCALE; along <= 108 * GRID_SCALE; along += 18) {
    if (Math.abs(along) < 12) continue;
    // rc6 v2: centre carriageway (-6/0/6) plus outer carriageways at +-15 and +-21 (parking/curb lane) on both avenues.
    for (const side of [-21, -15, -6, 0, 6, 15, 21]) {
      // N-S avenue: the Red Line median replaces the centre tiles between z 55 and 222.
      if (!inMedian(side, along, 3, 9)) push(groups, road, { x: side, z: along, yaw: 0, scale: 1, y: 0.16 });
      push(groups, road, { x: along, z: side, yaw: Math.PI / 2, scale: 1, y: 0.16 });
    }
  }
  push(groups, cross, { x: 0, z: 0, yaw: 0, scale: 1, y: 0.17 });
  for (let along = -108 * GRID_SCALE; along <= 108 * GRID_SCALE; along += 3) {
    if (Math.abs(along) < 15) continue;
    for (const side of [-10.5, 10.5]) {
      push(groups, walk, { x: side, z: along, yaw: 0, scale: 1, y: 0.18 });
      push(groups, walk, { x: along, z: side, yaw: Math.PI / 2, scale: 1, y: 0.18 });
    }
    // rc6 v2: outer sidewalks fill the strip between the outer carriageway (24) and the block edge (16 * S).
    if (Math.abs(along) < 16 * GRID_SCALE) continue;
    for (const side of [-30.18, -28.5, -25.5, 25.5, 28.5, 30.18]) {
      push(groups, walk, { x: side, z: along, yaw: 0, scale: 1, y: 0.18 });
      push(groups, walk, { x: along, z: side, yaw: Math.PI / 2, scale: 1, y: 0.18 });
    }
  }
  return [...groups.entries()].map(([url, places]) => ({ url, places }));
}

/** Shells that are too wide for a walkable lot. They ring the map past the curb. */
const OUTER_RING = [
  "house-a",
  "house-b",
  "house-c",
  "com-j",
  "com-k",
  "com-n",
  "ind-a",
  "ind-b",
  "ind-c",
  "ind-l",
  "ind-m",
  "ind-q",
  "ind-r",
  "ind-s",
  "low-a",
  "low-b",
  "low-c",
  "low-d",
  "low-e",
  "low-f",
  "low-g",
  "low-h",
  "low-i",
  "low-j",
  "low-k",
  "low-l",
  "low-m",
  "low-n",
  "low-wide-a",
  "low-wide-b",
];

/** Kenney towers only past the walk. Same frozen scale as the houses. */
export function skylineLots(): LotGroup[] {
  const files = ["sky-a", "sky-b", "sky-c", "sky-d", "sky-e"];
  const groups = new Map<string, LotPlace[]>();
  let n = 0;
  for (let i = -4; i <= 4; i += 1) {
    // The lake is east (shore at LAKE_SHORE), so the skyline rows stand west, north and south only.
    const spots = [
      { x: -164 * GRID_SCALE, z: i * 30 * GRID_SCALE, yaw: Math.PI / 2 },
      { x: i * 28 * GRID_SCALE, z: -164 * GRID_SCALE, yaw: 0 },
      { x: i * 28 * GRID_SCALE, z: 166 * GRID_SCALE, yaw: Math.PI },
    ];
    for (const spot of spots) {
      const file = files[n % files.length];
      n += 1;
      push(groups, `/models/city/${file}.glb`, {
        ...spot,
        ...centred(file, spot.x, spot.z, spot.yaw, KENNEY_SCALE),
        scale: KENNEY_SCALE,
        y: 0,
      });
    }
  }
  // Ring: a square band at ±150, past the last block row (lots reach ±138) and inside the skyline rows.
  // West, north and south sides only; the east side is the lakefront park.
  const band = 150 * GRID_SCALE;
  const perSide = Math.ceil(OUTER_RING.length / 3);
  OUTER_RING.forEach((file, i) => {
    const side = Math.floor(i / perSide);
    const t = ((i % perSide) + 0.5) / perSide;
    const along = -band + t * band * 2;
    const spot =
      side === 0
        ? { x: -band, z: along, yaw: Math.PI / 2 }
        : side === 1
          ? { x: along, z: -band, yaw: 0 }
          : { x: along, z: band, yaw: Math.PI };
    push(groups, `/models/city/${file}.glb`, {
      ...centred(file, spot.x, spot.z, spot.yaw, KENNEY_SCALE),
      yaw: spot.yaw,
      scale: KENNEY_SCALE,
      y: 0,
    });
  });
  // rc7-diner-mall: WCD-2777 (Six Corners shell) on its own north-side ring slot, real size, base-centre pivot.
  push(groups, RING_2777.url, { x: RING_2777.x, z: RING_2777.z, yaw: RING_2777.yaw, scale: 1, y: 0 });
  return [...groups.entries()].map(([url, places]) => ({ url, places }));
}

const ROAD_BANDS: [number, number][] = [
  [-13.2 * GRID_SCALE, 13.2 * GRID_SCALE],
  [26.7 * GRID_SCALE, 33.3 * GRID_SCALE],
  [-33.3 * GRID_SCALE, -26.7 * GRID_SCALE],
];

function bandsOverlap(min: number, max: number): boolean {
  return ROAD_BANDS.some(([a, b]) => max > a && min < b);
}

function pinInRoad(x: number, z: number): boolean {
  return ROAD_BANDS.some(([a, b]) => (x > a && x < b) || (z > a && z < b));
}

function shellsFor(district: DistrictId): string[] {
  return Object.keys(KIT_SIZE).filter((file) => {
    if (!fits(file)) return false;
    if (file.startsWith("sky") || file.startsWith("low")) return false;
    if (district === "southwest" || district === "near-west" || district === "far-southeast")
      return file.startsWith("ind");
    if (district === "central" || district === "north" || district === "west")
      return file.startsWith("com") || file.startsWith("suburb");
    return file.startsWith("suburb");
  });
}

type Cover = { groups: LotGroup[]; boxes: Box[] };

let cover: Cover | null = null;

/**
 * Distance from a cover shell's footprint to the mall's front face (a 20 m segment at
 * MALL_ENTRY.front, yaw PI, facing -Z). Infinity if the footprint does not overlap the
 * face in X. rc7-diner-mall: drop ind-e when this is under 1.5 m (it will clip). Keep
 * ind-g until PF's walk decides.
 */
const MALL_FRONT_DROP_M = 1.5;
const MALL_FRONT_DROP_FILES = new Set(["ind-e"]);

function mallFrontGap(box: Box): number {
  const half = MALL_ENTRY.width / 2;
  const x0 = MALL_ENTRY.front.x - half;
  const x1 = MALL_ENTRY.front.x + half;
  const z = MALL_ENTRY.front.z;
  if (box.maxX <= x0 || box.minX >= x1) return Infinity;
  if (box.maxZ < z) return z - box.maxZ;
  if (box.minZ > z) return box.minZ - z;
  return 0;
}

function dropCoverAtMallFront(file: string, box: Box): boolean {
  return MALL_FRONT_DROP_FILES.has(file) && mallFrontGap(box) < MALL_FRONT_DROP_M;
}

/** A kit shell beside each neighborhood that has room off the avenues. The block grid holds the lots; this fills the other streets.
 * Baseline in this tree: 90 cover places / 90 boxes (asserted in scripts/wcd-rc7-diner-mall.test.mjs).
 * The diner-mall v3 spec stack's 154 -> 153 came from the rc7-later-gates tree, which is not ported here
 * (shops.ts is a stub, no hudHoodAt/HOME_PAD); do not chase 153 in this tree. See docs/diner-mall-90-cover-baseline.md. */
export function hoodCover(): Cover {
  if (cover) return cover;
  const groups = new Map<string, LotPlace[]>();
  const boxes: Box[] = [];
  const streetOf = new Map(STREETS.map((street) => [street.id, street]));
  const thin = ["low-wide-a", "low-wide-b", "low-n", "low-h", "low-a"];
  HOODS.forEach((hood, index) => {
    const street = streetOf.get(hood.district);
    if (!street) return;
    const real = shellsFor(hood.district).sort();
    const files = real.length
      ? [...real.map((_, i) => real[(index + i) % real.length]), ...thin]
      : thin;
    const shifts = pinInRoad(hood.x, hood.z)
      ? [0, 12, -12, 16, -16, 20, -20, 8, -8]
      : [0, 2.2, -2.2, 4.2, -4.2];
    let placed = false;
    for (let attempt = 0; attempt < files.length && !placed; attempt += 1) {
      const file = files[(index + attempt) % files.length];
      const size = KIT_SIZE[file];
      if (!size || !fits(file)) continue;
      const w = size.x * KENNEY_SCALE;
      const d = size.z * KENNEY_SCALE;
      for (const shift of shifts) {
        if (placed) break;
        for (const side of [1, -1]) {
          if (placed) break;
          for (const gap of [2.1, 3.1, 4.3, 5.7, 7.2]) {
            let x: number;
            let z: number;
            let yaw: number;
            if (street.axis === "z") {
              yaw = side > 0 ? Math.PI : 0;
              z = hood.z + side * (gap + d / 2);
              x = hood.x + shift;
            } else {
              yaw = side > 0 ? -Math.PI / 2 : Math.PI / 2;
              x = hood.x + side * (gap + d / 2);
              z = hood.z + shift;
            }
            if (Math.hypot(x - hood.x, z - hood.z) > 24) continue;
            const across = street.axis === "z" ? w : d;
            const depth = street.axis === "z" ? d : w;
            const box: Box = {
              minX: x - across / 2,
              maxX: x + across / 2,
              minZ: z - depth / 2,
              maxZ: z + depth / 2,
            };
            if (bandsOverlap(box.minX, box.maxX) || bandsOverlap(box.minZ, box.maxZ)) continue;
            if (Math.abs(x) > 118 * GRID_SCALE || Math.abs(z) > 118 * GRID_SCALE) continue;
            const cx = (box.minX + box.maxX) / 2;
            const cz = (box.minZ + box.maxZ) / 2;
            if (
              cityBoxes().some(
                (b) =>
                  box.maxX > b.minX - 0.35 &&
                  box.minX < b.maxX + 0.35 &&
                  box.maxZ > b.minZ - 0.35 &&
                  box.minZ < b.maxZ + 0.35,
              )
            ) {
              continue;
            }
            if (
              boxes.some(
                (b) =>
                  box.maxX > b.minX - 0.3 &&
                  box.minX < b.maxX + 0.3 &&
                  box.maxZ > b.minZ - 0.3 &&
                  box.minZ < b.maxZ + 0.3,
              )
            )
              continue;
            if (
              DOORS.some(
                (door) =>
                  box.minX < door.x + 3.3 &&
                  box.maxX > door.x - 3.3 &&
                  box.minZ < door.z + 3.3 &&
                  box.maxZ > door.z - 3.3,
              )
            )
              continue;
            if (WARDS.some((ward) => Math.hypot(cx - ward.x, cz - ward.z) < 2.6)) continue;
            if (
              HOODS.some(
                (pin) =>
                  box.minX < pin.x + 1.7 &&
                  box.maxX > pin.x - 1.7 &&
                  box.minZ < pin.z + 1.7 &&
                  box.maxZ > pin.z - 1.7,
              )
            )
              continue;
            push(groups, `/models/city/${file}.glb`, {
              ...centred(file, x, z, yaw, KENNEY_SCALE),
              yaw,
              scale: KENNEY_SCALE,
              y: 0,
            });
            boxes.push(box);
            placed = true;
            break;
          }
        }
      }
    }
  });
  // MALL_FRONT_DROP_IND_E: remove the ind-e cover whose footprint is within 1.5 m of the
  // mall front. Do not backfill the slot (a replacement would clip too). Other ind-e
  // covers, every ind-g cover, and every ind-e lot shell stay.
  const droppedBoxes: Box[] = [];
  const filtered = new Map<string, LotPlace[]>();
  for (const [url, places] of groups) {
    const file = url.replace(/^\/models\/city\//, "").replace(/\.glb$/, "");
    const kept: LotPlace[] = [];
    for (const place of places) {
      const scale = place.scale ?? KENNEY_SCALE;
      const size = KIT_SIZE[file];
      const w = size.x * scale;
      const d = size.z * scale;
      const off = KIT_CENTER[file];
      let cx = place.x;
      let cz = place.z;
      if (off) {
        const lx = off.x * scale;
        const lz = off.z * scale;
        const c = Math.cos(place.yaw);
        const s = Math.sin(place.yaw);
        cx = place.x + (lx * c + lz * s);
        cz = place.z + (-lx * s + lz * c);
      }
      const across = Math.abs(Math.cos(place.yaw)) > 0.5 ? w : d;
      const depth = Math.abs(Math.cos(place.yaw)) > 0.5 ? d : w;
      const box: Box = {
        minX: cx - across / 2,
        maxX: cx + across / 2,
        minZ: cz - depth / 2,
        maxZ: cz + depth / 2,
      };
      if (dropCoverAtMallFront(file, box)) {
        droppedBoxes.push(box);
        continue;
      }
      kept.push(place);
    }
    if (kept.length) filtered.set(url, kept);
  }
  const nextBoxes = boxes.filter(
    (b) =>
      !droppedBoxes.some(
        (d) =>
          Math.abs(d.minX - b.minX) < 1e-6 &&
          Math.abs(d.maxX - b.maxX) < 1e-6 &&
          Math.abs(d.minZ - b.minZ) < 1e-6 &&
          Math.abs(d.maxZ - b.maxZ) < 1e-6,
      ),
  );
  cover = { groups: [...filtered.entries()].map(([url, places]) => ({ url, places })), boxes: nextBoxes };
  return cover;
}
