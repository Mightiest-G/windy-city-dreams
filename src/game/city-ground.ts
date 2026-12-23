import { streetLots } from "./city-kits";
import { DISTRICT_STREETS } from "./neighborhoods";
import { CITY_LIMIT, GRID_SCALE } from "./city";

/**
 * Height of the walkable top surface in the city, so Alex, the sidewalk crowd and the
 * traffic stand on what is drawn instead of a fixed y.
 *
 * Kit tops were measured from the upward faces of the glTF files in public/models/q
 * (local y, before the placement y in streetLots()):
 *   Sidewalk_Straight_3m     concrete top 0 over x/z ±1.5                 -> placed 0.18 => 0.18
 *   Street_4Lane (6 x 18)    asphalt -0.15 for |local z| < 6;
 *                            concrete bands 0 for 6 <= |local z| <= 9      -> placed 0.16 => 0.01 / 0.16
 *   Street_4WayIntersection  asphalt -0.15 over ±9, decals -0.148 to ±12.33,
 *                            corner islands 0 at 6.5..9 from the centre    -> placed 0.17 => 0.02 / 0.022 / 0.17
 * The flat planes are the ones CityStreets draws in city-view.tsx (keep the two in sync).
 */
type Flat = { minX: number; maxX: number; minZ: number; maxZ: number; y: number };

const SIDEWALK = "/models/q/Sidewalk_Straight_3m.gltf";
const ROAD = "/models/q/Street_4Lane.gltf";
const CROSS = "/models/q/Street_4WayIntersection.gltf";

/** Kit-local rectangles (x0, x1, z0, z1, top y in model units). */
const KIT_TOPS: Record<string, [number, number, number, number, number][]> = {
  [SIDEWALK]: [[-1.5, 1.5, -1.5, 1.51, 0]],
  [ROAD]: [
    [-3, 3, -6, 6, -0.15],
    [-3, 3, -9, -6, 0],
    [-3, 3, 6, 9, 0],
  ],
  [CROSS]: [
    [-12.33, 12.33, -12.33, 12.33, -0.148],
    [-9, 9, -9, 9, -0.146],
    [6.5, 9, 6.5, 9, 0],
    [-9, -6.5, 6.5, 9, 0],
    [6.5, 9, -9, -6.5, 0],
    [-9, -6.5, -9, -6.5, 0],
  ],
};

function placedRect(
  [x0, x1, z0, z1, y]: [number, number, number, number, number],
  p: { x: number; z: number; yaw: number; scale?: number; y?: number },
): Flat {
  const s = p.scale ?? 1;
  const c = Math.cos(p.yaw);
  const n = Math.sin(p.yaw);
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const [lx, lz] of [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ] as const) {
    // Same rotation as Object3D.rotation.y.
    const wx = p.x + (lx * c + lz * n) * s;
    const wz = p.z + (-lx * n + lz * c) * s;
    minX = Math.min(minX, wx);
    maxX = Math.max(maxX, wx);
    minZ = Math.min(minZ, wz);
    maxZ = Math.max(maxZ, wz);
  }
  return { minX, maxX, minZ, maxZ, y: (p.y ?? 0) + y * s };
}

function buildFlats(): Flat[] {
  const L = CITY_LIMIT;
  const flats: Flat[] = [
    // Avenue asphalt planes (city-view: 28 m wide at y 0.02 and 0.03).
    { minX: -14 * GRID_SCALE, maxX: 14 * GRID_SCALE, minZ: -L, maxZ: L, y: 0.02 },
    { minX: -L, maxX: L, minZ: -14 * GRID_SCALE, maxZ: 14 * GRID_SCALE, y: 0.03 },
    // Side streets at ±30, 6 m wide, y 0.025.
    { minX: 27 * GRID_SCALE, maxX: 33 * GRID_SCALE, minZ: -L, maxZ: L, y: 0.025 },
    { minX: -33 * GRID_SCALE, maxX: -27 * GRID_SCALE, minZ: -L, maxZ: L, y: 0.025 },
    { minX: -L, maxX: L, minZ: 27 * GRID_SCALE, maxZ: 33 * GRID_SCALE, y: 0.025 },
    { minX: -L, maxX: L, minZ: -33 * GRID_SCALE, maxZ: -27 * GRID_SCALE, y: 0.025 },
    // Pale walk strips centred at ±14.4, 3.2 m wide, y 0.05.
    { minX: 12.8 * GRID_SCALE, maxX: 16 * GRID_SCALE, minZ: -L, maxZ: L, y: 0.05 },
    { minX: -16 * GRID_SCALE, maxX: -12.8 * GRID_SCALE, minZ: -L, maxZ: L, y: 0.05 },
    { minX: -L, maxX: L, minZ: 12.8 * GRID_SCALE, maxZ: 16 * GRID_SCALE, y: 0.05 },
    { minX: -L, maxX: L, minZ: -16 * GRID_SCALE, maxZ: -12.8 * GRID_SCALE, y: 0.05 },
  ];
  // District street bands, 1.15 m wide at y 0.06.
  for (const street of DISTRICT_STREETS) {
    flats.push(
      street.axis === "z"
        ? { minX: -L, maxX: L, minZ: street.at - 0.575, maxZ: street.at + 0.575, y: 0.06 }
        : { minX: street.at - 0.575, maxX: street.at + 0.575, minZ: -L, maxZ: L, y: 0.06 },
    );
  }
  for (const lot of streetLots()) {
    const tops = KIT_TOPS[lot.url];
    if (!tops) continue;
    for (const place of lot.places) for (const top of tops) flats.push(placedRect(top, place));
  }
  return flats;
}

let FLATS: Flat[] | null = null;

/** Top of whatever is drawn under (x, z) in the city; 0 is the bare ground plane. */
export function cityGroundY(x: number, z: number): number {
  FLATS ??= buildFlats();
  let y = 0;
  for (const f of FLATS) {
    if (f.y > y && x >= f.minX && x <= f.maxX && z >= f.minZ && z <= f.maxZ) y = f.y;
  }
  return y;
}
