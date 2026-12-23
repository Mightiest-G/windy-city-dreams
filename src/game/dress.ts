import { cityBoxes, DOORS, GRID_SCALE, WARDS, type Box } from "./city";
import { hoodCover, KENNEY_SCALE } from "./city-kits";
import { HOODS } from "./neighborhoods";
import type { LotGroup, LotPlace } from "./city-kits";

const dress = (name: string) => `/models/dress/${name}.glb`;

/** Furniture sits next to a 1.78 m walker. Nature stays on the city-kit scale. */
const PROP = 2.2;
const BITE = 1.15;
const TABLE_TOP = 0.327 * PROP;
const COFFEE_TOP = 0.23 * PROP;

function blocked(x: number, z: number, pad = 1.25): boolean {
  if (Math.abs(x) < 11 * GRID_SCALE || Math.abs(z) < 11 * GRID_SCALE) return true;
  if (Math.abs(Math.abs(x) - 30 * GRID_SCALE) < 4.2 * GRID_SCALE || Math.abs(Math.abs(z) - 30 * GRID_SCALE) < 4.2 * GRID_SCALE) return true;
  for (const box of cityBoxes()) {
    if (x > box.minX - pad && x < box.maxX + pad && z > box.minZ - pad && z < box.maxZ + pad)
      return true;
  }
  for (const box of hoodCover().boxes) {
    if (x > box.minX - pad && x < box.maxX + pad && z > box.minZ - pad && z < box.maxZ + pad)
      return true;
  }
  for (const hood of HOODS) {
    if (Math.hypot(hood.x - x, hood.z - z) < 2.6) return true;
  }
  for (const door of DOORS) {
    if (Math.hypot(door.x - x, door.z - z) < 3.1) return true;
  }
  for (const ward of WARDS) {
    if (Math.hypot(ward.x - x, ward.z - z) < 2.5) return true;
  }
  const pins = [
    { x: 0, z: 100 * GRID_SCALE },
    { x: 8, z: 8 },
    { x: -8, z: 8 },
    { x: 0, z: 12 },
  ];
  for (const pin of pins) {
    if (Math.hypot(pin.x - x, pin.z - z) < 2.4) return true;
  }
  return false;
}

const taken: { x: number; z: number; r: number }[] = [];

/** Horizontal reach of each dress model from its pivot, in model units (measured from the GLBs). */
const REACH: Record<string, number> = {
  bed: 1.125,
  bench: 0.4,
  bookcase: 0.4,
  "bush-large": 0.187,
  bush: 0.198,
  container: 0.411,
  desk: 0.725,
  dryer: 0.39,
  dumpster: 0.185,
  fence: 0.237,
  fridge: 0.43,
  grass: 0.239,
  "rock-large": 0.508,
  "rock-small": 0.18,
  rug: 1.57,
  sofa: 0.98,
  stove: 0.45,
  "table-coffee": 0.461,
  table: 0.842,
  toilet: 0.477,
  "tree-default": 0.378,
  "tree-fat": 0.378,
  "tree-oak": 0.37,
  "tree-small": 0.205,
  washer: 0.39,
  "water-tower": 0.426,
};

/** A round canopy still grazes a box corner at exactly its reach, so trees keep extra room. */
const canopy = (name: string) => (name.startsWith("tree-") || name.startsWith("bush") ? 1.25 : 1);

/** Solid props the walker should bump into: trunk, rock, container, tower, dumpster. Half-size in meters. */
function solidHalf(name: string, scale: number): number | null {
  if (name.startsWith("tree-")) return 0.35;
  if (
    name === "rock-large" ||
    name === "container" ||
    name === "water-tower" ||
    name === "dumpster"
  ) {
    return (REACH[name] ?? 0) * scale * 0.85;
  }
  return null;
}

const solids: Box[] = [];

/** Collision for solid street dress. Valid after streetDress() has run. */
export function dressBoxes(): Box[] {
  if (!solids.length) streetDress();
  return solids;
}

function clear(x: number, z: number, pad: number): boolean {
  if (blocked(x, z, pad)) return false;
  for (const spot of taken) {
    if (Math.hypot(spot.x - x, spot.z - z) < spot.r + pad * 0.45) return false;
  }
  return true;
}

function push(groups: Map<string, LotPlace[]>, name: string, place: LotPlace) {
  const url = dress(name);
  const list = groups.get(url) ?? [];
  list.push(place);
  groups.set(url, list);
}

function put(
  groups: Map<string, LotPlace[]>,
  name: string,
  x: number,
  z: number,
  scale: number,
  yaw = 0,
  pad = 0.8,
  y = 0,
  stack = false,
): boolean {
  const reach = Math.max(pad, (REACH[name] ?? 0) * scale * canopy(name));
  if (stack) {
    if (blocked(x, z, 0.15)) return false;
  } else if (!clear(x, z, reach)) return false;
  push(groups, name, { x, z, yaw, scale, y });
  const half = stack ? null : solidHalf(name, scale);
  if (half) solids.push({ minX: x - half, maxX: x + half, minZ: z - half, maxZ: z + half });
  if (!stack) taken.push({ x, z, r: Math.min(pad, 0.75) });
  return true;
}

type Piece = {
  name: string;
  dx: number;
  dz: number;
  yaw: number;
  scale: number;
  pad: number;
  y?: number;
};

function plantCluster(
  groups: Map<string, LotPlace[]>,
  pieces: Piece[],
  x: number,
  z: number,
  spin = 0,
): boolean {
  const c = Math.cos(spin);
  const s = Math.sin(spin);
  const world = pieces.map((piece) => ({
    ...piece,
    x: x + piece.dx * c - piece.dz * s,
    z: z + piece.dx * s + piece.dz * c,
    yaw: piece.yaw + spin,
  }));
  const blockedPiece = world.find(
    (piece) =>
      !clear(
        piece.x,
        piece.z,
        piece.y
          ? 0.15
          : Math.max(piece.pad, (REACH[piece.name] ?? 0) * piece.scale * canopy(piece.name)),
      ),
  );
  if (blockedPiece) return false;
  for (const piece of world)
    put(
      groups,
      piece.name,
      piece.x,
      piece.z,
      piece.scale,
      piece.yaw,
      piece.pad,
      piece.y ?? 0,
      (piece.y ?? 0) > 0,
    );
  return true;
}

/** Parks, the lake edge, sidewalk trees, café sets, and the furniture the fill kits were holding. */
export function streetDress(): LotGroup[] {
  taken.length = 0;
  solids.length = 0;
  const groups = new Map<string, LotPlace[]>();
  const parks = [
    { x: 44, z: 44 },
    { x: -44, z: 44 },
    { x: 44, z: -44 },
    { x: -44, z: -44 },
    { x: 66, z: -88 },
  ];
  const cluster: [number, number, string][] = [
    [0, 0, "tree-oak"],
    [3.1, 1.6, "tree-default"],
    [-2.8, 2.1, "tree-fat"],
    [1.4, -3.1, "tree-small"],
    [2.2, 2.6, "bush"],
    [-1.8, -1.6, "bush-large"],
    [-3.2, -0.4, "rock-large"],
    [2.6, -0.8, "rock-small"],
    [0.6, 2.2, "grass"],
    [-0.4, -2.6, "flower"],
    [3.4, -2.2, "grass"],
  ];
  parks.forEach((park, parkIndex) => {
    for (const [dx, dz, name] of cluster) {
      put(groups, name, park.x + dx, park.z + dz, KENNEY_SCALE, parkIndex * 0.4, 0.9);
    }
  });

  const picnic: Piece[] = [
    { name: "table", dx: 0, dz: 0, yaw: 0.2, scale: PROP, pad: 0.9 },
    { name: "chair", dx: 1.35, dz: 0.15, yaw: -Math.PI / 2, scale: PROP, pad: 0.45 },
    { name: "chair", dx: -1.35, dz: -0.1, yaw: Math.PI / 2, scale: PROP, pad: 0.45 },
    { name: "plate", dx: 0.35, dz: 0.15, yaw: 0.4, scale: BITE, pad: 0.25, y: TABLE_TOP },
    { name: "burger", dx: -0.28, dz: 0.22, yaw: 0.6, scale: BITE, pad: 0.25, y: TABLE_TOP },
    { name: "cup", dx: 0.05, dz: -0.28, yaw: 0, scale: BITE, pad: 0.2, y: TABLE_TOP },
  ];
  const lounge: Piece[] = [
    { name: "rug", dx: 0, dz: 0, yaw: 0.3, scale: PROP, pad: 0.7 },
    { name: "sofa", dx: 0, dz: -0.85, yaw: 0, scale: PROP, pad: 0.7 },
    { name: "table-coffee", dx: 0.15, dz: 0.55, yaw: 0.2, scale: PROP, pad: 0.55 },
    { name: "lamp", dx: 1.35, dz: -0.7, yaw: 0, scale: PROP, pad: 0.35 },
    { name: "plant", dx: -1.4, dz: -0.45, yaw: 0.8, scale: PROP, pad: 0.4 },
    { name: "glass", dx: 0.35, dz: 0.55, yaw: 0, scale: BITE, pad: 0.15, y: COFFEE_TOP },
    { name: "pizza", dx: -0.15, dz: 0.62, yaw: 0.5, scale: BITE * 0.85, pad: 0.2, y: COFFEE_TOP },
  ];
  parks.forEach((park, parkIndex) => {
    const spin = parkIndex * 0.4;
    const seats = [
      [-5.2, 4.4],
      [6.4, 5.2],
      [-6.4, -5.6],
    ] as const;
    for (const [dx, dz] of seats) {
      if (plantCluster(groups, picnic, park.x + dx, park.z + dz, spin)) break;
    }
    const rooms = [
      [5.4, -4.2],
      [-6.6, 5.8],
      [6.8, 6.2],
      [-5.2, -6.4],
    ] as const;
    for (const [dx, dz] of rooms) {
      if (plantCluster(groups, lounge, park.x + dx, park.z + dz, spin + 0.3)) break;
    }
  });

  const trees = ["tree-oak", "tree-default", "tree-small", "tree-fat"];
  const rows: { axis: "x" | "z"; at: number }[] = [
    { axis: "z", at: 37 },
    { axis: "z", at: 59 },
    { axis: "z", at: 81 },
    { axis: "z", at: -37 },
    { axis: "z", at: -59 },
    { axis: "x", at: -37 },
    { axis: "x", at: -59 },
    { axis: "x", at: -81 },
  ];
  rows.forEach((row, rowIndex) => {
    for (let along = -96; along <= 96; along += 16) {
      const x = row.axis === "z" ? along : row.at;
      const z = row.axis === "z" ? row.at : along;
      put(groups, trees[(along / 16 + rowIndex) & 3] ?? "tree-oak", x, z, KENNEY_SCALE, 0, 1.1);
      if (along % 32 === 0) {
        put(
          groups,
          "bush",
          x + (row.axis === "z" ? 1.6 : 0),
          z + (row.axis === "x" ? 1.6 : 0),
          KENNEY_SCALE,
          0,
          0.8,
        );
        put(
          groups,
          "flower",
          x + (row.axis === "z" ? -1.5 : 0),
          z + (row.axis === "x" ? -1.5 : 0),
          KENNEY_SCALE * 0.85,
          0.4,
          0.45,
        );
      }
    }
  });

  for (let z = -96; z <= 96; z += 14) {
    put(groups, z % 28 === 0 ? "tree-oak" : "tree-default", 148, z, KENNEY_SCALE, 0, 0.6);
    put(groups, "rock-large", 156, z + 5, KENNEY_SCALE * 0.85, 0.4, 0.4);
    put(groups, "grass", 146, z + 2, KENNEY_SCALE, 0, 0.4);
    if (z % 28 === 0) put(groups, "bush-large", 142, z - 3, KENNEY_SCALE, 0.6, 0.5);
  }

  const curb = 13.15;
  const walks: { x: number; z: number; yaw: number; outX: number; outZ: number }[] = [];
  for (let along = -96; along <= 96; along += 18) {
    if (Math.abs(along) < 20) continue;
    walks.push({ x: curb, z: along, yaw: Math.PI / 2, outX: 1, outZ: 0 });
    walks.push({ x: -curb, z: along, yaw: -Math.PI / 2, outX: -1, outZ: 0 });
    walks.push({ x: along, z: curb, yaw: Math.PI, outX: 0, outZ: 1 });
    walks.push({ x: along, z: -curb, yaw: 0, outX: 0, outZ: -1 });
  }
  const bites = ["burger", "pizza", "cup", "glass", "plate"] as const;
  walks.forEach((walk, index) => {
    const kind = Math.abs(index) % 6;
    if (kind === 0) put(groups, "bench", walk.x, walk.z, PROP, walk.yaw, 0.7);
    if (kind === 1)
      put(
        groups,
        "plant",
        walk.x + walk.outX * 0.4,
        walk.z + walk.outZ * 0.4,
        PROP,
        walk.yaw,
        0.45,
      );
    if (kind === 2) {
      put(groups, "bench", walk.x, walk.z, PROP, walk.yaw, 0.7);
      put(
        groups,
        "flower",
        walk.x + walk.outX * 1.1,
        walk.z + walk.outZ * 1.1,
        PROP * 1.4,
        0.2,
        0.35,
      );
    }
    if (kind === 3) {
      const tableX = walk.x + walk.outX * 0.7;
      const tableZ = walk.z + walk.outZ * 0.7;
      if (
        plantCluster(
          groups,
          [
            { name: "table", dx: 0, dz: 0, yaw: walk.yaw, scale: PROP, pad: 0.85 },
            { name: "chair", dx: 1.25, dz: 0, yaw: walk.yaw + Math.PI / 2, scale: PROP, pad: 0.4 },
            { name: "chair", dx: -1.25, dz: 0, yaw: walk.yaw - Math.PI / 2, scale: PROP, pad: 0.4 },
            {
              name: bites[index % bites.length],
              dx: 0.2,
              dz: 0.15,
              yaw: 0.4,
              scale: BITE,
              pad: 0.2,
              y: TABLE_TOP,
            },
            {
              name: index % 2 === 0 ? "cup" : "glass",
              dx: -0.28,
              dz: -0.12,
              yaw: 0,
              scale: BITE,
              pad: 0.15,
              y: TABLE_TOP,
            },
          ],
          tableX,
          tableZ,
          0,
        )
      ) {
        /* café set claimed the curb */
      }
    }
    if (kind === 4) {
      put(groups, "lamp", walk.x, walk.z, PROP, walk.yaw, 0.4);
      put(groups, "plant", walk.x + walk.outX * 1.15, walk.z + walk.outZ * 1.15, PROP, 0.5, 0.4);
    }
    if (kind === 5) put(groups, "bush", walk.x, walk.z, KENNEY_SCALE * 0.7, 0.3, 0.55);
  });

  const props: [string, number, number, number, number, number][] = [
    ["dumpster", 40, 48, 6, 0.2, 1.3],
    ["dumpster", -36, 62, 6, 1.2, 1.3],
    ["dumpster", 52, -40, 6, 0.6, 1.3],
    ["dumpster", -48, -52, 6, 2.1, 1.3],
    ["cone", 36, 52, 10, 0, 0.45],
    ["cone", 37.4, 52.6, 10, 0.4, 0.4],
    ["cone", -42, 36, 10, 0.2, 0.4],
    ["barrier", 34, 54, 8, 0.3, 0.7],
    ["barrier", -40, 38, 8, 1.1, 0.7],
    ["container", 48, 58, 7.2, 0.15, 2.2],
    ["container", -52, 70, 7.2, 1.4, 2.2],
    ["container", 70, -62, 7.2, 0.8, 2.2],
  ];
  for (const [name, x, z, scale, yaw, pad] of props) put(groups, name, x, z, scale, yaw, pad);

  for (const [x, z] of [
    [-70, 22],
    [-64, 18],
    [-76, 16],
    [-58, 26],
    [-82, 28],
    [78, 24],
  ] as const) {
    if (put(groups, "water-tower", x, z, KENNEY_SCALE, 0.3, 2.2)) break;
  }
  for (let i = 0; i < 5; i += 1) {
    put(groups, "fence", 70 + i * 2.4, 70, KENNEY_SCALE, 0, 0.5);
    put(groups, "fence", -78, -20 + i * 2.4, KENNEY_SCALE, Math.PI / 2, 0.5);
  }

  const alley: Piece[] = [
    { name: "bed", dx: 0, dz: 0, yaw: 0.4, scale: PROP, pad: 1.1 },
    { name: "bookcase", dx: 2.3, dz: 0.2, yaw: 1.4, scale: PROP, pad: 0.55 },
    { name: "desk", dx: -2.2, dz: 0.5, yaw: 0.2, scale: PROP, pad: 0.8 },
    { name: "screen", dx: -2.1, dz: 1.5, yaw: 0.2, scale: PROP, pad: 0.35 },
    { name: "fridge", dx: 2.2, dz: -1.6, yaw: 2.2, scale: PROP, pad: 0.6 },
    { name: "stove", dx: 3.5, dz: -1.5, yaw: 2.2, scale: PROP, pad: 0.55 },
    { name: "washer", dx: -1.2, dz: -1.8, yaw: 0.8, scale: PROP, pad: 0.5 },
    { name: "dryer", dx: 0.1, dz: -1.9, yaw: 0.7, scale: PROP, pad: 0.5 },
    { name: "toilet", dx: 1.4, dz: 1.7, yaw: 1.1, scale: PROP, pad: 0.5 },
  ];
  const alleyAnchors = [
    [58, 78],
    [62, 86],
    [-62, 78],
    [78, 58],
    [-78, 62],
    [86, -58],
    [-18, 78],
    [18, -78],
  ] as const;
  let alleySet = false;
  for (const [x, z] of alleyAnchors) {
    if (plantCluster(groups, alley, x, z, 0.4)) {
      alleySet = true;
      break;
    }
  }
  if (!alleySet) {
    for (const piece of alley) {
      for (let x = -96; x <= 96 && !groups.get(dress(piece.name))?.length; x += 8) {
        for (let z = 40; z <= 96; z += 8) {
          if (
            put(groups, piece.name, x + piece.dx, z + piece.dz, piece.scale, piece.yaw, piece.pad)
          )
            break;
        }
      }
    }
  }

  const lights = [
    [9.4, 9.4, 0.8],
    [-9.4, 9.4, -0.8],
    [9.4, -9.4, 2.2],
    [-9.4, -9.4, -2.2],
  ] as const;
  for (const [x, z, yaw] of lights) {
    let hit = false;
    for (const box of cityBoxes()) {
      if (x > box.minX - 1 && x < box.maxX + 1 && z > box.minZ - 1 && z < box.maxZ + 1) hit = true;
    }
    if (!hit && Math.hypot(x, z) > 8) push(groups, "signal", { x, z, yaw, scale: 8, y: 0 });
  }

  const must: [string, number, number][] = [
    ["barrier", 8, 0.7],
    ["burger", BITE, 0.3],
    ["cup", BITE, 0.25],
    ["glass", BITE, 0.25],
    ["pizza", BITE, 0.35],
    ["plate", BITE, 0.35],
    ["sofa", PROP, 0.8],
    ["table-coffee", PROP, 0.6],
    ["container", 7.2, 2],
    ["dumpster", 6, 1.2],
    ["water-tower", KENNEY_SCALE, 2.2],
  ];
  for (const [name, scale, pad] of must) {
    if ((groups.get(dress(name))?.length ?? 0) > 0) continue;
    for (let x = -96; x <= 96; x += 5) {
      for (let z = -96; z <= 96; z += 5) {
        if (put(groups, name, x, z, scale, 0.4, pad)) break;
      }
      if ((groups.get(dress(name))?.length ?? 0) > 0) break;
    }
  }

  return [...groups.entries()].map(([url, places]) => ({ url, places }));
}
