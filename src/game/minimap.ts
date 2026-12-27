// rc5-bal9-minimap: the dungeon minimap's rules (pure; no React, no three). Explored tiles are stored on the run
// (`DreamRun.explored`, optional) tagged with the hall / floor / seed they belong to, so a stale set from another floor
// is ignored and an old save with no field simply starts exploring from where Alex stands.
import type { FloorMap } from "./dungeon";
import type { DreamRun, DungeonId } from "./types";

/** How far Alex sees on the grid (tiles). Line of sight: a wall is seen, the tiles behind it are not. */
export const SEE_RADIUS = 3;

export type Explored = { d: DungeonId; f: number; s: number; t: number[] };

/** Same rule as dungeon.ts wallTiles (a non-floor tile touching floor, 8 neighbours); kept here so dungeon.ts can import this file. */
export function isWallTile(map: FloorMap, x: number, z: number): boolean {
  if (x < 0 || z < 0 || x >= map.w || z >= map.h) return true; // bug589: out of bounds is solid rock
  if (map.floor[z]?.[x] !== false) return false;
  for (let dz = -1; dz <= 1; dz += 1) for (let dx = -1; dx <= 1; dx += 1) if (map.floor[z + dz]?.[x + dx]) return true;
  return false;
}

export const tileIndex = (map: { w: number }, x: number, z: number) => z * map.w + x;

const inside = (map: { w: number; h: number }, x: number, z: number) => Number.isInteger(x) && Number.isInteger(z) && x >= 0 && z >= 0 && x < map.w && z < map.h;

/** Bresenham walk from (x0,z0) to (x1,z1): true when every tile strictly between them is open floor. */
function clear(map: FloorMap, x0: number, z0: number, x1: number, z1: number): boolean {
  let x = x0;
  let z = z0;
  const dx = Math.abs(x1 - x0);
  const dz = Math.abs(z1 - z0);
  const sx = x0 < x1 ? 1 : -1;
  const sz = z0 < z1 ? 1 : -1;
  let err = dx - dz;
  while (x !== x1 || z !== z1) {
    const e2 = 2 * err;
    if (e2 > -dz) {
      err -= dz;
      x += sx;
    }
    if (e2 < dx) {
      err += dx;
      z += sz;
    }
    if (x === x1 && z === z1) break;
    if (!map.floor[z]?.[x]) return false;
  }
  return true;
}

/** Tile indices Alex can see from (x, z): the tile itself, plus everything within the radius with a clear line. */
export function visibleFrom(map: FloorMap, x: number, z: number, radius = SEE_RADIUS): number[] {
  const out: number[] = [];
  if (!inside(map, x, z)) return out;
  for (let tz = z - radius; tz <= z + radius; tz += 1) {
    for (let tx = x - radius; tx <= x + radius; tx += 1) {
      if (!inside(map, tx, tz)) continue;
      if ((tx - x) ** 2 + (tz - z) ** 2 > radius * radius + 1) continue;
      if (clear(map, x, z, tx, tz)) out.push(tileIndex(map, tx, tz));
    }
  }
  return out;
}

export const exploredTag = (run: Pick<DreamRun, "dungeon" | "floor" | "seed">) => ({ d: run.dungeon, f: run.floor, s: run.seed });

/**
 * The explored set a run actually has: the saved one if it is tagged for THIS hall, floor and seed (indices
 * sanitised: integers inside the grid only), else empty. A malformed or foreign field reads as nothing explored.
 */
export function savedExplored(run: DreamRun, map: { w: number; h: number }): Set<number> {
  const e = run.explored as Partial<Explored> | undefined;
  const out = new Set<number>();
  if (!e || typeof e !== "object" || e.d !== run.dungeon || e.f !== run.floor || e.s !== run.seed || !Array.isArray(e.t)) return out;
  const n = map.w * map.h;
  for (const i of e.t) if (Number.isInteger(i) && i >= 0 && i < n) out.add(i);
  return out;
}

/** What the minimap shows: the saved set plus what Alex sees from his tile right now (covers entry and old saves). */
export function exploredSet(run: DreamRun, map: FloorMap): Set<number> {
  const set = savedExplored(run, map);
  for (const i of visibleFrom(map, run.x, run.z)) set.add(i);
  return set;
}

/**
 * Write the explored set onto `next` (the run after a press) from what `prev` had explored plus what Alex sees from
 * `next`'s tile. Returns `next` untouched when nothing changed, so an idle press does not churn the save.
 */
export function withExplored(prev: DreamRun | null | undefined, next: DreamRun | null | undefined, map: FloorMap): DreamRun | null | undefined {
  if (!next) return next;
  const sameFloor = prev && prev.dungeon === next.dungeon && prev.floor === next.floor && prev.seed === next.seed;
  const set = sameFloor ? exploredSet(prev, map) : savedExplored(next, map);
  const before = set.size;
  for (const i of visibleFrom(map, next.x, next.z)) set.add(i);
  const cur = savedExplored(next, map);
  if (set.size === before && cur.size === set.size && [...set].every((i) => cur.has(i))) return next;
  const explored: Explored = { ...exploredTag(next), t: [...set].sort((a, b) => a - b) };
  return { ...next, explored };
}

export type MiniCell = "fog" | "floor" | "wall";
export type Minimap = {
  w: number;
  h: number;
  cells: MiniCell[];
  /** The part of the grid worth drawing: the floor's bounding box plus a one-tile wall margin (the rest is solid rock). */
  view: { x0: number; z0: number; w: number; h: number };
  player: { x: number; z: number };
  /** Degrees clockwise from "up" (north, -z). facing 0 = up; a left turn (facing + 1) turns the arrow counter-clockwise. */
  arrowDeg: number;
  /** Once explored. `open` = the stairs can be taken (run.bossDown, the flag takeTile checks); false = foes remain. */
  stairs: { x: number; z: number; open: boolean } | null;
  seen: number;
  /** Task 62 (§8 proposal adopted as display): diamond+letter for foes Alex can see right now (visibleFrom). */
  foes: { x: number; z: number; letter: string }[];
};

/** Everything the overlay draws, from the run + the floor's map. Unexplored = fog; stairs only once their tile is explored. */
export function floorBounds(map: FloorMap): { x0: number; z0: number; w: number; h: number } {
  let x0 = map.w;
  let z0 = map.h;
  let x1 = -1;
  let z1 = -1;
  for (let z = 0; z < map.h; z += 1) {
    for (let x = 0; x < map.w; x += 1) {
      if (!map.floor[z][x]) continue;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      z0 = Math.min(z0, z);
      z1 = Math.max(z1, z);
    }
  }
  if (x1 < 0) return { x0: 0, z0: 0, w: map.w, h: map.h };
  x0 = Math.max(0, x0 - 1);
  z0 = Math.max(0, z0 - 1);
  x1 = Math.min(map.w - 1, x1 + 1);
  z1 = Math.min(map.h - 1, z1 + 1);
  return { x0, z0, w: x1 - x0 + 1, h: z1 - z0 + 1 };
}

export function minimapOf(run: DreamRun, map: FloorMap): Minimap {
  const set = exploredSet(run, map);
  const cells: MiniCell[] = [];
  for (let z = 0; z < map.h; z += 1) {
    for (let x = 0; x < map.w; x += 1) {
      const i = tileIndex(map, x, z);
      cells.push(!set.has(i) ? "fog" : map.floor[z][x] ? "floor" : isWallTile(map, x, z) ? "wall" : "fog");
    }
  }
  const living = map.ents.filter((e) => (e.kind === "enemy" || e.kind === "boss") && !run.cleared.includes(e.id));
  const visible = new Set(visibleFrom(map, run.x, run.z));
  const foes = living.flatMap((e, i) => {
    const p = run.positions?.[e.id] ?? { x: e.x, z: e.z };
    return visible.has(tileIndex(map, p.x, p.z)) ? [{ x: p.x, z: p.z, letter: String.fromCharCode(65 + (i % 26)) }] : [];
  });
  const st = map.ents.find((e) => e.kind === "stairs");
  const stairs = st && set.has(tileIndex(map, st.x, st.z)) ? { x: st.x, z: st.z, open: Boolean(run.bossDown) } : null;
  return { w: map.w, h: map.h, cells, view: floorBounds(map), player: { x: run.x, z: run.z }, arrowDeg: (((-run.facing * 90) % 360) + 360) % 360, stairs, seen: set.size, foes };
}

export type Rect = { x0: number; z0: number; w: number; h: number };

/**
 * The window the inline map shows: `cols` x `rows` tiles centred on the player, slid back inside the floor's bounding
 * box (never past it, so no empty rock), and cut down to the box when the floor is smaller than the window. Its size
 * depends only on the floor, never on how much is explored, so the panel does not grow or jump while Alex walks.
 */
export function focusWindow(view: Rect, player: { x: number; z: number }, cols: number, rows: number): Rect {
  const w = Math.max(1, Math.min(cols, view.w));
  const h = Math.max(1, Math.min(rows, view.h));
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
  return {
    x0: clamp(player.x - Math.floor(w / 2), view.x0, view.x0 + view.w - w),
    z0: clamp(player.z - Math.floor(h / 2), view.z0, view.z0 + view.h - h),
    w,
    h,
  };
}

/** Inline (wide screens) map window, in tiles, and the on-screen size of one tile. */
export const INLINE = { cols: 21, rows: 9, cellPx: 14 };

/** Room left for a map body above the dream panel (px): the panel's top minus the body's top, less 12px of padding and gap. */
export function roomAbove(panelTop: number | null, bodyTop: number, viewportH: number): number {
  const limit = panelTop ?? viewportH * 0.55;
  return Math.max(0, Math.floor(limit - bodyTop - 12));
}

/** Does the inline window fit above the dream panel? (When it does not, the chip opens the full-screen map instead.) */
export const fitsInline = (room: number, win: Rect) => room >= win.h * INLINE.cellPx;
