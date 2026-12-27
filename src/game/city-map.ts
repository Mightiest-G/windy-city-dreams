/** City map data (tasks 41-45, city-map.md): zooms, locks, pins, fog, travel. */
import { DISTRICTS } from "./content";
import { HOODS, NINE, busFare, taxiFare, trainFare, type DistrictId, type Hood } from "./neighborhoods";
import type { Save } from "./types";

export type MapZoom = 0 | 1 | 2;
export const HOME_STATIONS = ["Sox-35th", "35th-Bronzeville-IIT"] as const;
/** Bus base fare; the charged fare scales with distance (neighborhoods.ts busFare). */
export const BUS_FARE = 3;

export function districtLock(id: DistrictId, save: Save): { locked: boolean; reason: string } {
  const d = DISTRICTS.find((x) => x.id === id);
  if (!d) return { locked: false, reason: "" };
  const open = d.open(save);
  return { locked: !open, reason: open ? "" : d.closed };
}
export type MapPin = { hoodId: string; icon: string; label: string };
export function districtPins(id: DistrictId): MapPin[] {
  const pins: MapPin[] = [];
  for (const h of HOODS.filter((x) => x.district === id)) {
    if (h.home) pins.push({ hoodId: h.id, icon: "⌂", label: `${h.name} · parents' bungalow` });
    else if (h.who) pins.push({ hoodId: h.id, icon: "★", label: `${h.name} · her block` });
    else if (h.event) pins.push({ hoodId: h.id, icon: "◆", label: `${h.name} · event` });
    else if (h.kind === "unique") pins.push({ hoodId: h.id, icon: "●", label: h.name });
  }
  if (id === "south") for (const st of HOME_STATIONS) pins.push({ hoodId: "south-0", icon: "🚆", label: `${st} station` });
  return pins;
}
/** Fog (task 43): Day 1 Bronzeville only; walked collectors clear their hood. */
export function walkedSet(save: Save): Set<string> {
  return new Set(save.walkedCollectors?.length ? save.walkedCollectors : ["south-0"]);
}
export const isFogged = (save: Save, hoodId: string) => !walkedSet(save).has(hoodId);
export function withWalked(save: Save, hoodId: string): Save {
  const set = walkedSet(save);
  if (set.has(hoodId)) return save;
  return { ...save, walkedCollectors: [...set, hoodId] };
}
export type TravelOption = { how: "walk" | "ride" | "bus" | "taxi"; label: string; cost: number; disabled: boolean; station?: string };
/** Paid tiers cheapest-first: bus < L train < Uber/taxi, all distance-scaled. Walk stays free. */
export function travelOptions(save: Save, hood: Hood, origin: { x: number; z: number }): TravelOption[] {
  const bus = busFare(origin.x, origin.z, hood);
  const train = trainFare(origin.x, origin.z, hood);
  const taxi = taxiFare(origin.x, origin.z, hood);
  const opts: TravelOption[] = [{ how: "walk", label: "Walk · free", cost: 0, disabled: false }];
  opts.push({ how: "bus", label: `Bus $${bus}`, cost: bus, disabled: save.money < bus });
  if (hood.district === "south") {
    for (const st of HOME_STATIONS) opts.push({ how: "ride", label: `L · ${st} · $${train}`, cost: train, disabled: save.money < train, station: st });
  } else opts.push({ how: "ride", label: `L train $${train}`, cost: train, disabled: save.money < train });
  opts.push({ how: "taxi", label: `Uber/taxi $${taxi}`, cost: taxi, disabled: save.money < taxi });
  return opts;
}
export const districtCard = (id: DistrictId) => NINE.find((d) => d.id === id)!;
/** Zoom step helper: Back/Esc returns one step (city-map §3). */
export const zoomBack = (z: MapZoom): MapZoom => (z === 2 ? 1 : 0);

/** Zoom-0 projection (task 41): world x east / z south -> % on the city map, north up. */
export const WORLD_BOUNDS = {
  minX: Math.min(...HOODS.map((h) => h.x)), maxX: Math.max(...HOODS.map((h) => h.x)),
  minZ: Math.min(...HOODS.map((h) => h.z)), maxZ: Math.max(...HOODS.map((h) => h.z)),
};
const clampPct = (n: number) => Math.max(3, Math.min(97, n));
export function mapPointInBounds(x: number, z: number, b: typeof WORLD_BOUNDS): { left: number; top: number } {
  return {
    left: clampPct(((x - b.minX) / Math.max(1, b.maxX - b.minX)) * 100),
    top: clampPct(((z - b.minZ) / Math.max(1, b.maxZ - b.minZ)) * 100),
  };
}
export const cityMapPoint = (x: number, z: number) => mapPointInBounds(x, z, WORLD_BOUNDS);
/**
 * Zoom-0 side placement (task 102, city-map.md §4.3): each side button sits at its
 * geographic place on the city map (north up, lake east), not in a 3×3 index grid,
 * so the you-are-here chevron lands on the side Alex is actually standing in.
 */
export const SIDE_ANCHORS: Record<DistrictId, { left: number; top: number }> = {
  "far-north": { left: 60, top: 8 },
  northwest: { left: 18, top: 14 },
  north: { left: 58, top: 24 },
  west: { left: 16, top: 40 },
  central: { left: 58, top: 42 },
  "near-west": { left: 34, top: 56 },
  south: { left: 56, top: 64 },
  southwest: { left: 22, top: 80 },
  "far-southeast": { left: 68, top: 86 },
};
export const sideAnchor = (id: DistrictId) => SIDE_ANCHORS[id];
/** You-are-here on zoom 0: the anchor of the current hood's side (§4.3). */
export const youAreHereSidePoint = (hood: Hood) => sideAnchor(hood.district);
/** Zoom-1 projection: a hood's place inside its own district's bounds (padded so edge pins stay on the map). */
export function districtMapPoint(hood: Hood): { left: number; top: number } {
  const peers = HOODS.filter((h) => h.district === hood.district);
  const pad = 24;
  return mapPointInBounds(hood.x, hood.z, {
    minX: Math.min(...peers.map((h) => h.x)) - pad, maxX: Math.max(...peers.map((h) => h.x)) + pad,
    minZ: Math.min(...peers.map((h) => h.z)) - pad, maxZ: Math.max(...peers.map((h) => h.z)) + pad,
  });
}
/** Nearest neighborhood pin to a world position, or null past maxDist. */
export function nearestHoodAt(x: number, z: number, maxDist = 16): Hood | null {
  let best: Hood | null = null; let bestD = maxDist;
  for (const h of HOODS) { const d = Math.hypot(h.x - x, h.z - z); if (d < bestD) { bestD = d; best = h; } }
  return best;
}
/** Fog (task 44): walking a neighborhood's collector in the world clears it, not only map-travel Walk. */
export const COLLECTOR_RADIUS = 14;
export const collectorHoodAt = (x: number, z: number) => nearestHoodAt(x, z, COLLECTOR_RADIUS);
export function recordWalkedCollector(save: Save, x: number, z: number): Save {
  const hood = collectorHoodAt(x, z);
  return hood ? withWalked(save, hood.id) : save;
}
/** Waking minimap projection (task 45): one-neighborhood window centred on the current hood, north up. */
export const MINIMAP_RANGE = 72;
export function minimapPoint(x: number, z: number, centre: { x: number; z: number }, range = MINIMAP_RANGE) {
  const left = 50 + ((x - centre.x) / range) * 50;
  const top = 50 + ((z - centre.z) / range) * 50;
  return { left, top, visible: left >= -4 && left <= 104 && top >= -4 && top <= 104 };
}
/** Zoom-2 street labels: the collector through the hood plus its cross streets (neighbouring hoods). */
export function hoodStreets(hood: Hood): { collector: string; cross: string[]; eastWest: boolean } {
  const peers = HOODS.filter((h) => h.district === hood.district);
  const eastWest = Math.max(...peers.map((h) => h.x)) - Math.min(...peers.map((h) => h.x))
    >= Math.max(...peers.map((h) => h.z)) - Math.min(...peers.map((h) => h.z));
  const sorted = [...peers].sort((a, b) => (eastWest ? a.x - b.x : a.z - b.z));
  const i = sorted.findIndex((h) => h.id === hood.id);
  const cross = [sorted[i - 1], sorted[i + 1]].filter(Boolean).map((h) => h!.name);
  return { collector: hood.name, cross, eastWest };
}

/**
 * GM323: waking-map pin for the active story scene (logic.ts resolver).
 * Basement-fallback and dream/crossroads scenes pin at the parents'
 * bungalow (south-0) only — no invented city location beyond the basement.
 */
export type ActiveScenePin = { hoodId: string; district: DistrictId; label: string; left: number; top: number };
const PLACE_HOOD: Record<string, string> = {
  cafe: "central-0", laundry: "northwest-0", theater: "far-north-0",
  argyle: "far-north-1", track: "near-west-0", wells: "central-1",
  edgewater: "far-north-2", basement: "south-0", "basement-fallback": "south-0",
  crossroads: "south-0", bronzeville: "south-0", store: "south-0",
};
const CITY_SCENE_HOOD: Record<number, string> = {
  95: "far-north-2", 122: "far-north-1", 123: "far-north-2", 124: "far-north-2",
  125: "far-north-2", 126: "far-north-2", 128: "south-0", 131: "central-0",
  132: "northwest-0", 141: "far-north-2", 142: "far-north-2", 145: "central-0",
  165: "near-west-0", 192: "near-west-0", 197: "far-north-2", 198: "far-north-2",
  199: "far-north-2", 207: "south-0", 212: "south-0",
};
export function activeSceneMapPin(active: { scene: number; title: string; place: string } | null): ActiveScenePin | null {
  if (!active) return null;
  const hoodId = active.place === "city" ? (CITY_SCENE_HOOD[active.scene] ?? "south-0") : (PLACE_HOOD[active.place] ?? "south-0");
  const hood = HOODS.find((h) => h.id === hoodId) ?? HOODS.find((h) => h.id === "south-0")!;
  const pt = sideAnchor(hood.district);
  return {
    hoodId: hood.id,
    district: hood.district,
    label: `★ Story: ${active.title} (Scene ${active.scene}) · ${hood.name}`,
    left: pt.left,
    top: pt.top,
  };
}
