import type { CharacterId, DreamRun, DungeonId, Line, Save } from "./types";
import * as fx from "./status";
import { withExplored } from "./minimap";
import { REAL_ALEX_ENRAGE, REAL_ALEX_ENRAGE_LINE, realAlexAtk, REAL_ALEX_REGEN, realAlexRegen, floorHasMobs, hallFloors, DROP_GEAR, floorMobs, bookFor, elementMod, emptyGear, floorBossIds, gearById, hallMobs, DREAMSTONE, DREAMSTONE_DREAMAGE, DREAMSTONE_HEAL, deRegen, foodHeal, scaledBook, traceLine, traceWho, chanceRoll, fearLandChance, rejectChance, REJECT_FAIL_HP, type ElementId, type ScaledInt } from "./dream";

export const TILE = 2;
const W = 34;
const H = 18;

export type FloorEnt = {
  id: string;
  kind: "enemy" | "boss" | "ally" | "trap" | "pickup" | "stone" | "food" | "gear" | "trace" | "stairs" | "entry";
  x: number;
  z: number;
  enemyId?: string;
  gearId?: string;
  who?: CharacterId;
};

export type FloorMap = {
  w: number;
  h: number;
  floor: boolean[][];
  ents: FloorEnt[];
  entry: { x: number; z: number };
};

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(dungeon: DungeonId, floor: number, salt: number) {
  const tag = dungeon.split("").reduce((s, ch) => s + ch.charCodeAt(0), 0);
  return (salt + 1) * 1000 + floor * 97 + tag * 13;
}

function carve(floor: boolean[][], x0: number, z0: number, w: number, h: number) {
  for (let z = z0; z < z0 + h; z += 1) {
    for (let x = x0; x < x0 + w; x += 1) {
      if (floor[z]?.[x] !== undefined) floor[z][x] = true;
    }
  }
}

function corridor(floor: boolean[][], x1: number, z1: number, x2: number, z2: number) {
  let x = x1;
  let z = z1;
  while (x !== x2) {
    if (floor[z]) floor[z][x] = true;
    x += Math.sign(x2 - x);
  }
  while (z !== z2) {
    if (floor[z]) floor[z][x] = true;
    z += Math.sign(z2 - z);
  }
  if (floor[z2]) floor[z2][x2] = true;
}

export function genFloor(dungeon: DungeonId, floorNum: number, seed: number): FloorMap {
  const rng = mulberry32(hashSeed(dungeon, floorNum, seed));
  const floor: boolean[][] = Array.from({ length: H }, () => Array.from({ length: W }, () => false));
  const rooms = 5 + Math.floor(rng() * 3);
  const centers: { x: number; z: number }[] = [];
  let cx = 3;
  let cz = 4 + Math.floor(rng() * 4);
  for (let i = 0; i < rooms; i += 1) {
    const rw = 3 + Math.floor(rng() * 2);
    const rh = 3 + Math.floor(rng() * 2);
    const x0 = Math.max(1, Math.min(W - rw - 2, cx));
    const z0 = Math.max(1, Math.min(H - rh - 2, cz - 1));
    carve(floor, x0, z0, rw, rh);
    const c = { x: x0 + Math.floor(rw / 2), z: z0 + Math.floor(rh / 2) };
    if (centers.length) corridor(floor, centers[centers.length - 1].x, centers[centers.length - 1].z, c.x, c.z);
    centers.push(c);
    cx += rw + 2;
    if (cx > W - 6) {
      cx = 3 + Math.floor(rng() * 3);
      cz = Math.min(H - 5, cz + 5);
    }
  }
  const entry = centers[0] ?? { x: 3, z: 4 };
  const bossAt = centers[centers.length - 1] ?? { x: 8, z: 4 };
  const bosses = floorBossIds(dungeon, floorNum);
  const ents: FloorEnt[] = [
    { id: "entry", kind: "entry", x: entry.x, z: entry.z },
    { id: "stairs", kind: "stairs", x: Math.min(W - 2, bossAt.x + 1), z: bossAt.z },
  ];
  // rc4-fix2: the stairs tile is reserved, so no boss spawns on it (the second boss always stood on the stairs).
  const taken = new Set<string>([`${ents[0].x},${ents[0].z}`, `${ents[1].x},${ents[1].z}`]);
  const offsets = [
    [0, 0],
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
    [2, 0],
    [0, 2],
  ];
  const claimAt = (cx: number, cz: number, i: number) => {
    for (let k = 0; k < offsets.length; k += 1) {
      const o = offsets[(i + k) % offsets.length] ?? [0, 0];
      const x = cx + o[0];
      const z = cz + o[1];
      const key = `${x},${z}`;
      if (floor[z]?.[x] && !taken.has(key)) {
        taken.add(key);
        return { x, z };
      }
    }
    return { x: cx, z: cz };
  };
  const claim = (i: number) => claimAt(bossAt.x, bossAt.z, i);
  bosses.forEach((id, i) => {
    const at = claim(i);
    ents.push({
      id: `boss-${floorNum}-${i}`,
      kind: "boss",
      x: at.x,
      z: at.z,
      enemyId: `dng:${dungeon}:${floorNum}:${id}:${i}`,
    });
  });
  if (bosses.includes("puppetmaster")) {
    const at = claim(bosses.length);
    ents.push({
      id: `ally-lily-${floorNum}`,
      kind: "ally",
      x: at.x,
      z: at.z,
      enemyId: `dng:${dungeon}:${floorNum}:lily-light:0`,
    });
  }
  const mobs = floorMobs(dungeon, floorNum);
  const mites = 3 + Math.floor(rng() * 3);
  const withMobs = floorHasMobs(dungeon, floorNum);
  for (let i = 0; i < mites; i += 1) {
    const room = centers[1 + (i % Math.max(1, centers.length - 2))] ?? centers[0];
    const pick = mobs[(i + Math.floor(rng() * Math.max(1, mobs.length))) % Math.max(1, mobs.length)] ?? mobs[0];
    // F5_HAS_MOBS off: the rolls still run (same traps/loot layout), only the mob is not placed.
    if (!withMobs) continue;
    const at = claimAt(room.x, room.z, i);
    ents.push({
      id: `e-${floorNum}-${i}`,
      kind: "enemy",
      x: at.x,
      z: at.z,
      enemyId: `dng:${dungeon}:${floorNum}:${pick?.id ?? "gearling"}:${i}`,
    });
  }
  for (let i = 0; i < 3; i += 1) {
    const room = centers[i % centers.length];
    const at = claimAt(room?.x ?? 3, room?.z ?? 4, i + 3);
    ents.push({ id: `trap-${floorNum}-${i}`, kind: "trap", x: at.x, z: at.z });
  }
  for (let i = 0; i < 2; i += 1) {
    const room = centers[(i + 1) % centers.length];
    const at = claimAt(room?.x ?? 4, room?.z ?? 4, i + 2);
    ents.push({ id: `pick-${floorNum}-${i}`, kind: "pickup", x: at.x, z: at.z });
  }
  if (rng() < 0.16) {
    const room = centers[1] ?? centers[0];
    const at = claimAt(room?.x ?? 4, room?.z ?? 4, 1);
    ents.push({ id: `stone-${floorNum}`, kind: "stone", x: at.x, z: at.z });
  }
  if (rng() < 0.7) {
    const gearId = DROP_GEAR[Math.floor(rng() * DROP_GEAR.length)] ?? "cap";
    const room = centers[2] ?? centers[0];
    const at = claimAt(room?.x ?? 4, room?.z ?? 4, 4);
    ents.push({ id: `gear-${floorNum}`, kind: "gear", gearId, x: at.x, z: at.z });
  }
  const foodRoom = centers[Math.min(2, centers.length - 1)] ?? centers[0];
  const foodAt = claimAt(foodRoom?.x ?? 3, foodRoom?.z ?? 4, 2);
  ents.push({ id: `food-${floorNum}`, kind: "food", x: foodAt.x, z: foodAt.z });
  return { w: W, h: H, floor, ents, entry };
}

export function floorOf(run: DreamRun, save?: Save): FloorMap {
  const map = genFloor(run.dungeon, run.floor, run.seed);
  if (!save) return map;
  const who = traceWho(save, run.floor);
  if (!who) return map;
  const tx = Math.min(W - 2, map.entry.x + 1);
  const tz = map.entry.z;
  if (map.floor[tz]?.[tx]) map.ents.push({ id: `trace-${who}`, kind: "trace", x: tx, z: tz, who });
  return map;
}

export function emptyRun(dungeon: DungeonId, boon: DreamRun["boon"], day: number): DreamRun {
  const seed = day * 17 + dungeon.length * 3;
  const map = genFloor(dungeon, 1, seed);
  return {
    dungeon,
    floor: 1,
    seed,
    x: map.entry.x,
    z: map.entry.z,
    facing: 0,
    boon,
    exitCharges: 0,
    bossDown: false,
    cleared: [],
    looted: [],
    sprung: [],
    positions: {},
    kills: 0,
    hp: 0,
    de: 0,
    dh: 0,
    moves: 0,
    turn: "player",
    acted: false,
    fear: 0,
    blur: 0,
    guard: false,
    soulUsed: false,
    scripts: {},
    charges: {},
    guards: {},
    wounds: {},
    log: [],
    status: {},
    foeFx: {},
    stolen: {},
  };
}

function passable(map: FloorMap, x: number, z: number) {
  return Boolean(map.floor[z]?.[x]);
}

function tileOf(run: DreamRun, ent: FloorEnt) {
  return run.positions?.[ent.id] ?? { x: ent.x, z: ent.z };
}

/**
 * rc5-bal stairs rule: a floor with bosses opens when every boss is down (unchanged). The build had no rule for a
 * boss-less floor (bossDown stayed false forever), so F1-F3 now open once every regular enemy is cleared.
 */
/**
 * rc5-bal6: the HUD header. It used to read "{kills}/3 down", which is the Soul Gate's kill counter, so F5 (one
 * boss) said "0/3 down". It now counts the floor's real bosses (or its mobs on a boss-less floor).
 */
export function floorHeader(run: DreamRun, save?: Save): string {
  const map = floorOf(run, save);
  const bosses = map.ents.filter((e) => e.kind === "boss");
  const pool = bosses.length ? bosses : map.ents.filter((e) => e.kind === "enemy");
  const down = pool.filter((e) => run.cleared.includes(e.id)).length;
  const what = bosses.length ? (bosses.length === 1 ? "boss" : "bosses") : "down";
  const count = bosses.length ? `${down}/${pool.length} ${what} down` : `${down}/${pool.length} down`;
  return `${HALL_NAME[run.dungeon] ?? run.dungeon} · floor ${run.floor} · ${count}${run.bossDown ? " · stairs open" : ""}`;
}

/** rc5-bal6: HP / DE outside a run (crossroads). HP is not carried between runs: the next run starts at max. */
export function restVitals(save: Save, stats: { hp: number; de: number }): { hp: number; hpMax: number; de: number; deMax: number } {
  return { hp: stats.hp, hpMax: stats.hp, de: save.dreamPool ?? stats.de, deMax: stats.de };
}

/** rc5-bal7: a press log is shown for this many presses (including the one that wrote it), then it clears. */
export const PRESS_LOG_PRESSES = 3;
export function shownPressLog(run: DreamRun): string[] {
  if (!run.pressLog?.length) return [];
  if (run.pressNo != null && run.pressLogAt != null && run.pressNo - run.pressLogAt >= PRESS_LOG_PRESSES) return [];
  return run.pressLog.slice(0, 8);
}

/**
 * rc5-bal7 (PF: "the corridor looks open but W says Wall"): the tiles that get a wall block. Every non-walkable
 * tile that touches a walkable one (8 neighbours), border included. The old rule drew every inner non-floor tile
 * and skipped the outer ring entirely, so a floor next to the border would show a hole.
 */
export function wallTiles(map: FloorMap): { x: number; z: number }[] {
  const out: { x: number; z: number }[] = [];
  for (let z = 0; z < map.h; z += 1) {
    for (let x = 0; x < map.w; x += 1) {
      if (map.floor[z][x]) continue;
      let near = false;
      for (let dz = -1; dz <= 1 && !near; dz += 1) for (let dx = -1; dx <= 1; dx += 1) if (map.floor[z + dz]?.[x + dx]) near = true;
      if (near) out.push({ x, z });
    }
  }
  return out;
}

/** rc5-bal7: the tile W / Strike act on, and whether W can step there (drawn as the front marker). */
export function frontTile(run: DreamRun, map: FloorMap): { x: number; z: number; open: boolean; foe: boolean } {
  const d = forward(run.facing);
  const x = run.x + d.x;
  const z = run.z + d.z;
  return { x, z, open: passable(map, x, z), foe: Boolean(foeAt(run, map, x, z)) };
}

export function floorOpen(map: FloorMap, cleared: string[]): boolean {
  const bosses = map.ents.filter((e) => e.kind === "boss");
  if (bosses.length) return bosses.every((b) => cleared.includes(b.id));
  return map.ents.filter((e) => e.kind === "enemy").every((e) => cleared.includes(e.id));
}

function living(run: DreamRun, ent: FloorEnt) {
  if (ent.kind === "enemy" || ent.kind === "boss" || ent.kind === "ally") return !run.cleared.includes(ent.id);
  if (ent.kind === "trap") return !run.sprung.includes(ent.id);
  if (ent.kind === "pickup" || ent.kind === "stone" || ent.kind === "food" || ent.kind === "gear" || ent.kind === "trace") {
    return !run.looted.includes(ent.id);
  }
  return true;
}

function forward(facing: number): { x: number; z: number } {
  const yaw = facing * (Math.PI / 2);
  return { x: Math.round(-Math.sin(yaw)), z: Math.round(-Math.cos(yaw)) };
}

export type DreamEnemy = {
  name: string;
  hp: number;
  atk: number;
  def: number;
  /** Combat-scale INT from scaledBook (never the raw sheet BookEntry.int). */
  int: ScaledInt;
  res: number;
  spd: number;
  hit: number;
  intro: string;
};

export function dreamEnemy(id: string, phase = 0): DreamEnemy | null {
  const parts = id.split(":");
  if (parts[0] !== "dng" || parts.length < 4) return null;
  const floor = Number(parts[2]) || 1;
  const book = bookFor(id);
  return scaledBook(book, floor, phase);
}

function dropCoins(id: string): number {
  const n = id.split("").reduce((s, ch) => s + ch.charCodeAt(0), 0);
  const roll = n % 10;
  if (roll < 2) return 0;
  if (roll < 7) return 1;
  return 2;
}

/** The seven love interests' nightmare forms (dream.ts, Nightmare Realm floors 1-4). */
export const NIGHTMARE_FORMS = [
  "night-riley",
  "night-anya",
  "night-amber",
  "night-lily",
  "night-jess",
  "night-sarah",
  "night-olivia",
] as const;

/**
 * Records a defeated nightmare form as a persistent save flag (`nightmare_down_<id>`), and
 * sets `alex_late` (late-game Alex model) once all seven are down. Flags live in the save,
 * so this persists across runs and reloads.
 */
export function markNightmareDown(flags: Record<string, boolean>, bookId: string): Record<string, boolean> {
  if (!(NIGHTMARE_FORMS as readonly string[]).includes(bookId)) return flags;
  const next = { ...flags, [`nightmare_down_${bookId}`]: true };
  if (NIGHTMARE_FORMS.every((id) => next[`nightmare_down_${id}`])) next.alex_late = true;
  return next;
}

export function onDreamWin(save: Save, enemyId: string): Save {
  const run = save.dreamRun;
  if (!run) return save;
  const map = floorOf(run, save);
  const ent = map.ents.find((e) => e.enemyId === enemyId);
  const cleared = ent && (ent.kind === "enemy" || ent.kind === "boss") && !run.cleared.includes(ent.id) ? [...run.cleared, ent.id] : run.cleared; // bug582: idempotent
  // Item Steal (GDD §9.4 #9): a thief defeated on this floor gives back what it took.
  const back = ent ? (run.stolen?.[ent.id] ?? []) : [];
  let bagBack = save.bag;
  let stonesBack = 0;
  let dsBack = 0;
  for (const id of back) {
    if (id === "stone") stonesBack += 1;
    else if (id === "dreamstone") dsBack += 1;
    else {
      bagBack = (bagBack ?? []).map((r) => ({ ...r }));
      const row = bagBack.find((r) => r.id === id);
      if (row) row.qty += 1;
      else bagBack.push({ id, qty: 1 });
    }
  }
  const stolen = ent && back.length ? { ...(run.stolen ?? {}), [ent.id]: [] } : run.stolen;
  const coins = dropCoins(enemyId) + (ent?.kind === "boss" ? 2 : 0);
  const stone = dropCoins(enemyId + "s") === 2 ? 1 : 0;
  const floor = Number(enemyId.split(":")[2]) || run.floor;
  const xp = (ent?.kind === "boss" ? 18 : 8) * Math.max(1, floor);
  const bosses = map.ents.filter((e) => e.kind === "boss");
  const bossDown = floorOpen(map, cleared);
  let flags = bossDown && run.floor >= hallFloors(run.dungeon) ? { ...save.flags, [`dung_${run.dungeon}`]: true } : save.flags;
  if (ent?.kind === "boss") flags = markNightmareDown(flags, enemyId.split(":")[3] ?? "");
  return {
    ...save,
    flags,
    stones: save.stones + stone + stonesBack,
    dreamStones: (save.dreamStones ?? 0) + dsBack,
    bag: bagBack,
    dreamCoins: save.dreamCoins + coins,
    xp: save.xp + xp,
    dreamRun: withBossNote({ ...run, cleared, bossDown, kills: (run.kills ?? 0) + 1, soulUsed: false, stolen }, map, ent, !run.bossDown && bossDown),
  };
}

/** rc4-fix2 / rc5-bal: after a boss falls, how many still hold the stairs; and when the stairs open. */
function withBossNote(run: DreamRun, map: FloorMap, ent: FloorEnt | undefined, opened: boolean): DreamRun {
  const left = map.ents.filter((e) => e.kind === "boss" && !run.cleared.includes(e.id)).length;
  if (ent?.kind === "boss" && left > 0) pushRunLog(run, `${left} more holding the stairs.`);
  if (opened) pushRunLog(run, map.ents.some((e) => e.kind === "boss") ? STAIRS_OPEN_LINE : FLOOR_CLEAR_LINE);
  return run;
}
export const STAIRS_OPEN_LINE = "The floor's bosses are down. The stairs open.";
export const FLOOR_CLEAR_LINE = "The floor is clear. The stairs open.";

export type GridStats = {
  hp: number;
  atk: number;
  def: number;
  intAtk: number;
  /** Willpower (WIL merged into RES, Oct 25 2026). Resists INT damage, fear and Reject. */
  willpower: number;
  spd: number;
  hit: number;
  dream: number;
  de: number;
  dhMax: number;
  mov: number;
  weaveCost: number;
  weavePower: number;
  range: number;
  element: ElementId;
  fearTurns: number;
  blurCut: number;
};

export type GridAct = "strike" | "focus" | "weave" | "guard" | "reject" | "stone" | "soul" | "food" | "dreamstone" | "dreamstone-convert" | "end";
export type GridResult = { save: Save; banner: string | null };

/**
 * Lines already logged during the current player press (gridAct / stepDream: Alex's action, the enemy phase and the
 * next turn start). rc4-full PF retest item 3: two Mirror Selves used to log "blurs the next swing" / "shakes off
 * the fear" twice each; an identical line within one press is logged once.
 */
let seenThisPress: Set<string> | null = null;
/**
 * rc5-bal5 (PF F5 pass): every line logged during one button press, in order. The panel used to show
 * run.log.slice(-3), and on F5 a press logs 4-5 lines (your Strike/dodge/slip, sap, fear, regen, DE back), so the
 * player's own line (the first) was always cut. The panel now shows this press's lines instead.
 */
let pressLines: string[] | null = null;
function withPressLog(fn: () => GridResult): GridResult {
  const top = pressLines === null;
  if (top) pressLines = [];
  try {
    const out = fn();
    const lines = pressLines ?? [];
    if (top && out.save.dreamRun) {
      // rc5-bal7: every press (step, turn, action, refused press) counts, so a stale press log fades out.
      const run = out.save.dreamRun;
      const pressNo = (run.pressNo ?? 0) + 1;
      const fresh = lines.length ? { pressLog: [...lines], pressLogAt: pressNo } : {};
      return { ...out, save: { ...out.save, dreamRun: { ...run, pressNo, ...fresh } } };
    }
    return out;
  } finally {
    if (top) pressLines = null;
  }
}
function withLogDedupe<T>(fn: () => T): T {
  const outer = seenThisPress;
  seenThisPress = outer ?? new Set();
  try {
    return fn();
  } finally {
    seenThisPress = outer;
  }
}

/**
 * GM review (rc4-full): only notice/status lines are de-duped. A damage or hit line (any number, or a hit/miss/
 * reflect verb) always shows, so Void Serpent's double hit or two Mirrors hitting for the same amount both log.
 */
export function dedupeable(line: string): boolean {
  return !/\d|\b(hits?|miss(es)?|strikes?|bites?|sends|answers|drains?|takes dream energy|stuns)\b/i.test(line);
}

function pushRunLog(run: DreamRun, line: string) {
  if (seenThisPress && dedupeable(line)) {
    if (seenThisPress.has(line)) return;
    seenThisPress.add(line);
  }
  run.log = [...(run.log ?? []), line].slice(-6);
  pressLines?.push(line);
}

/** The one line for a turn a lock takes (PF retest item 2): logged once, when that turn is passed. */
/**
 * rc5-bal7 (PF F5: Strike turns T11/T12/T18-20/T22/T23 showed no "Strike for N"): every Strike / Focus / Weave
 * press now logs one line that starts with the action's name, whatever the outcome (hit: "Strike for N. X left.";
 * otherwise one of these). Text only; no numbers or odds change.
 */
export type ActOutcome = "miss" | "slip" | "lock" | "nullified" | "fear" | "stun" | "empty" | "none";
export function actOutcomeLine(mode: string, outcome: ActOutcome, who = "They"): string {
  const label = mode === "focus" ? "Focus" : mode === "weave" ? "Weave" : mode === "soul" ? "Soul Gate" : "Strike";
  switch (outcome) {
    case "miss": return `${label} misses: ${who} dodges. 0 damage.`;
    case "slip": return `${label} lands for 0: ${who} slips it.`;
    case "lock": return `${label} lands for 0: ${who} is locked.`;
    case "nullified": return `${label} lands for 0: ${who} nullifies it.`;
    case "fear": return `${label} does not happen: fear holds the action.`;
    case "stun": return `${label} does not happen: stunned.`;
    case "empty": return `${label} goes into an empty tile. 0 damage.`;
    default: return `${label}: nothing in front.`;
  }
}
export const FEAR_PASS_LINE = "Fear holds the action. The turn passes.";
export const STUN_PASS_LINE = "Stunned. The turn passes.";

/** Gabriel approval 9 (2026-12-27): defeat loses half of inventory except story items.
 * Spare gear in the bag halves too; equipped gear is worn, not bag inventory. */
export function defeatHalves(id: string): boolean {
  return !DEFEAT_KEEP.has(id);
}
/** Key/story bag ids kept whole on defeat. */
export const DEFEAT_KEEP = new Set<string>(["chocolate", "key", "story-key"]);
/** Halve a stack, rounding the LOSS down: 1 -> 1, 2 -> 1, 3 -> 2, 5 -> 3. */
export const defeatKeep = (n: number) => n - Math.floor(n / 2);

/**
 * Defeat (Gabriel approval 9, 2026-12-27): wake in the basement; half of
 * stones, Dreamstones, Dreamage and every bag stack except story items is
 * lost (loss rounded down). Story flags, equipped gear, waking money and
 * affinity are untouched. HP and DE return to full (dreamPool null).
 */
export function dreamDefeat(save: Save): Save {
  const bag = (save.bag ?? [])
    .map((row) => (defeatHalves(row.id) ? { ...row, qty: defeatKeep(row.qty) } : row))
    .filter((row) => row.qty > 0);
  return {
    ...save,
    combat: null,
    dreamRun: null,
    scene: "basement",
    stones: defeatKeep(save.stones),
    dreamCoins: defeatKeep(save.dreamCoins),
    dreamStones: defeatKeep(save.dreamStones ?? 0),
    bag,
    dreamPool: null,
  };
}

function foeAt(run: DreamRun, map: FloorMap, x: number, z: number): FloorEnt | null {
  return (
    map.ents.find((ent) => {
      if (ent.kind !== "enemy" && ent.kind !== "boss") return false;
      if (!living(run, ent)) return false;
      const p = tileOf(run, ent);
      return p.x === x && p.z === z;
    }) ?? null
  );
}

function occupied(run: DreamRun, map: FloorMap, x: number, z: number): boolean {
  return map.ents.some((ent) => {
    if (ent.kind !== "enemy" && ent.kind !== "boss" && ent.kind !== "ally") return false;
    if (!living(run, ent)) return false;
    const p = tileOf(run, ent);
    return p.x === x && p.z === z;
  });
}

export function foeInFront(run: DreamRun, map: FloorMap, range: number): FloorEnt | null {
  const dir = forward(run.facing);
  for (let i = 1; i <= range; i += 1) {
    const x = run.x + dir.x * i;
    const z = run.z + dir.z * i;
    const foe = foeAt(run, map, x, z);
    if (foe) return foe;
    if (!passable(map, x, z)) break;
  }
  return null;
}

export function aheadName(save: Save, range = 1): string | null {
  const run = save.dreamRun;
  if (!run) return null;
  const foe = foeInFront(run, floorOf(run, save), range);
  if (!foe) return null;
  return dreamEnemy(foe.enemyId ?? "", phaseIndex(run, foe.id))?.name ?? bookFor(foe.enemyId ?? "").name;
}

function rollHit(hit: number, spd: number) {
  return Math.random() < hit / (hit + Math.max(1, spd));
}

function hurt(atk: number, def: number, guard: boolean) {
  const base = Math.max(1, Math.round(atk - def * 0.45));
  const rolled = base + Math.floor(Math.random() * 3);
  return guard ? Math.max(1, Math.floor(rolled * 0.4)) : rolled;
}

/** Disarm (GDD §9.4 #8): the weapon's bonus (and its weave stats, e.g. the staff's INT) is off; Attack still works. */
export function disarmedStats(stats: GridStats, weaponId: string | null | undefined): GridStats {
  const w = weaponId ? gearById(weaponId) : undefined;
  if (!w) return stats;
  return {
    ...stats,
    // bug581: disarmed stats never go negative (hit/mov keep their floor of 1).
    atk: Math.max(0, stats.atk - (w.atk ?? 0)),
    def: Math.max(0, stats.def - (w.def ?? 0)),
    intAtk: Math.max(0, stats.intAtk - (w.int ?? 0)),
    willpower: Math.max(0, stats.willpower - (w.res ?? 0)),
    hit: Math.max(1, stats.hit - (w.hit ?? 0)),
    spd: Math.max(0, stats.spd - (w.spd ?? 0)),
    mov: Math.max(1, stats.mov - (w.mov ?? 0)),
    range: 1,
    element: w.element && stats.element === w.element ? "body" : stats.element,
  };
}

function foeFx(run: DreamRun, id: string): fx.FoeStatus {
  run.foeFx ??= {};
  return (run.foeFx[id] ??= {});
}

function cloneRun(run: DreamRun): DreamRun {
  return {
    ...run,
    cleared: [...run.cleared],
    looted: [...run.looted],
    sprung: [...run.sprung],
    status: { ...(run.status ?? {}) },
    foeFx: Object.fromEntries(Object.entries(run.foeFx ?? {}).map(([k, v]) => [k, { ...v }])),
    stolen: Object.fromEntries(Object.entries(run.stolen ?? {}).map(([k, v]) => [k, [...v]])),
    positions: { ...(run.positions ?? {}) },
    scripts: { ...(run.scripts ?? {}) },
    charges: { ...(run.charges ?? {}) },
    guards: { ...(run.guards ?? {}) },
    wounds: { ...(run.wounds ?? {}) },
    marks: { ...(run.marks ?? {}) },
    log: [...(run.log ?? [])],
  };
}

function takeTile(save: Save, run: DreamRun, map: FloorMap, x: number, z: number, stats?: GridStats): { save: Save; banner: string | null; stop: boolean } {
  const here = map.ents.filter((e) => living(run, e) && tileOf(run, e).x === x && tileOf(run, e).z === z);
  let banner: string | null = null;
  let stones = save.stones;
  let dreamCoins = save.dreamCoins;
  let dreamStones = save.dreamStones ?? 0;
  let energy = save.energy;
  const bag = (save.bag ?? []).map((row) => ({ ...row }));
  const addBag = (id: string) => {
    const row = bag.find((b) => b.id === id);
    if (row) row.qty += 1;
    else bag.push({ id, qty: 1 });
  };
  const trap = here.find((e) => e.kind === "trap");
  if (trap) {
    run.sprung.push(trap.id);
    energy = Math.max(0, energy - 8);
    banner = "A trap takes eight energy. The tile is spent.";
  }
  const gem = here.find((e) => e.kind === "stone");
  if (gem) {
    run.looted.push(gem.id);
    dreamStones += 1;
    banner = "A Dreamstone. Rare. Heal with it, or break it into Dreamage.";
  }
  const food = here.find((e) => e.kind === "food");
  if (food) {
    run.looted.push(food.id);
    addBag("food");
    banner = "Dream food. It restores health and dream energy.";
  }
  const gear = here.find((e) => e.kind === "gear");
  if (gear?.gearId) {
    run.looted.push(gear.id);
    addBag(gear.gearId);
    banner = `${gearById(gear.gearId)?.name ?? "Gear"} on the tile.`;
  }
  const pick = here.find((e) => e.kind === "pickup");
  if (pick) {
    run.looted.push(pick.id);
    if (pick.id.endsWith("0")) {
      dreamCoins += 1;
      banner = "Dreamage on the tile.";
    } else {
      stones += 1;
      banner = "A waking stone, dreaming of a pocket.";
    }
  }
  const trace = here.find((e) => e.kind === "trace");
  if (trace?.who) {
    run.looted.push(trace.id);
    if (trace.who === "lily") run.de = Math.min(stats?.de ?? run.de + 4, run.de + 4);
    if (trace.who === "amber") dreamCoins += 2;
    if (trace.who === "riley") dreamCoins += 1;
    if (trace.who === "anya") run.dh = Math.min(stats?.dhMax ?? run.dh + 2, run.dh + 2);
    if (trace.who === "jess") run.hp = Math.min(stats?.hp ?? run.hp + 2, run.hp + 2);
    if (trace.who === "sarah") run.fear = 0;
    if (trace.who === "olivia") dreamCoins += 3;
    banner = traceLine(trace.who);
  }
  const stairs = here.find((e) => e.kind === "stairs");
  if (stairs) {
    if (!run.bossDown) {
      const shut = floorOf(run, save).ents.some((e) => e.kind === "boss")
        ? "The stairs stay shut until the floor's boss is down."
        : "The stairs stay shut until the floor is clear.";
      return { save, banner: shut, stop: true };
    }
    if (run.floor >= hallFloors(run.dungeon)) {
      const id = `hall_${run.dungeon}`;
      const journal = save.journal.some((j) => j.id === id)
        ? save.journal
        : [{ id, title: HALL_NAME[run.dungeon], body: hallEpilogue(run.dungeon) }, ...save.journal];
      return {
        save: {
          ...save,
          stones,
          dreamCoins,
          dreamStones,
          energy,
          bag,
          dreamRun: null,
          scene: "crossroads",
          flags: { ...save.flags, [`dung_${run.dungeon}`]: true },
          journal,
        },
        banner: hallEpilogue(run.dungeon),
        stop: true,
      };
    }
    const nextFloor = run.floor + 1;
    const next = genFloor(run.dungeon, nextFloor, run.seed);
    const stepped: DreamRun = {
      ...run,
      floor: nextFloor,
      x: next.entry.x,
      z: next.entry.z,
      facing: 0,
      bossDown: false,
      cleared: [],
      looted: [],
      sprung: [],
      positions: {},
      kills: 0,
      brokenFoes: [], // bug-batch3 9: Results lists only this floor's broken foes
      wounds: {},
      scripts: {},
      charges: {},
      guards: {},
      soulUsed: false,
      turnNo: 1,
      // Floor-scoped status state (GM343): foe buffs, anything a thief still
      // holds, and Alex's statuses (fear/blur/poison/bleed/web/guard/marks)
      // do not persist across floors.
      foeFx: {},
      stolen: {},
      status: {},
      fear: 0,
      fearImmune: 0,
      blur: 0,
      poison: 0,
      bleed: 0,
      webbed: 0,
      guard: false,
      marks: {},
      fearedTurn: false,
      turn: "player" as const,
      acted: false,
      moves: stats?.mov ?? run.moves,
      // New floor: the turn tile restarts at the entry and the moved flag clears (GM rev 2).
      turnFrom: { x: next.entry.x, z: next.entry.z },
      movedThisTurn: false,
    };
    // rc5-bal9-minimap: a new floor starts unexplored (the entry's surroundings are added by the press wrapper).
    delete stepped.explored;
    return {
      save: { ...save, stones, dreamCoins, dreamStones, energy, bag, dreamRun: stepped },
      banner: `Floor ${nextFloor}.`,
      stop: true,
    };
  }
  run.x = x;
  run.z = z;
  return { save: { ...save, stones, dreamCoins, dreamStones, energy, bag, dreamRun: run }, banner, stop: false };
}

function beginPlayerTurn(run: DreamRun, stats: GridStats): string | null {
  run.turn = "player";
  run.turnNo = (run.turnNo ?? 1) + 1; // rc5-bal4: per-floor turn counter for the status line

  run.acted = false;
  run.fearedTurn = false;
  // Each player turn start uses up one enemy phase of fear immunity (see types.ts fearImmune).
  run.fearImmune = Math.max(0, fearShield(run) - 1);
  const st = (run.status = { ...(run.status ?? {}) });
  // Lock immunities (Confusion, Stun, Immobilize) last one enemy phase.
  st.confusionImmune = false;
  st.stunImmune = false;
  st.webImmune = false;
  st.stunnedTurn = false;
  run.moves = stats.mov;
  if (run.webbed) {
    run.moves = 0;
    run.webbed = 0;
    // Immobilize (GDD §9.4 #3): 1 turn, then 1 turn of immunity.
    st.webImmune = true;
    pushRunLog(run, "The web takes the step.");
  }
  if (st.barrier) {
    // Maze Walker barrier (GDD §9.4 #3, sheet L23 "until defeated"): no movement while its maker lives.
    if (run.cleared.includes(st.barrier)) st.barrier = undefined;
    else {
      run.moves = 0;
      pushRunLog(run, "The maze wall holds. Break the walker to move.");
    }
  }
  if ((run.scripts.seal ?? 0) > 0) run.scripts.seal -= 1;
  if ((run.scripts.sap ?? 0) > 0) run.scripts.sap -= 1;
  if ((run.poison ?? 0) > 0) {
    run.poison = (run.poison ?? 0) - 1;
    run.hp = Math.max(0, run.hp - 2);
    pushRunLog(run, "The smog stays. 2.");
  }
  if ((run.bleed ?? 0) > 0) {
    run.bleed = (run.bleed ?? 0) - 1;
    run.hp = Math.max(0, run.hp - 1);
    pushRunLog(run, "The cut keeps going.");
  }
  const before = run.de;
  // Same-tile rule: regen only if Alex took no step last turn AND is still on the tile he started it on (an enemy
  // drag/slide also cancels it; known, kept). Old saves (no turnFrom / movedThisTurn) get it once.
  const stayed = !run.movedThisTurn && (!run.turnFrom || (run.turnFrom.x === run.x && run.turnFrom.z === run.z));
  // Curse (GDD §9.4 #7): no DE regen while cursed.
  if ((st.curse ?? 0) <= 0) run.de = Math.min(stats.de, run.de + deRegen(stats.de, stayed));
  else pushRunLog(run, "The curse keeps the dream energy out.");
  run.turnFrom = { x: run.x, z: run.z };
  run.movedThisTurn = false;
  if (run.de > before) pushRunLog(run, `Dream energy returns. +${run.de - before}.`);
  if ((st.stun ?? 0) > 0) {
    // Stun (GDD §9.4 #4): Alex loses his turn (action and move), then 1 turn of immunity. Stun and Fear are one
    // action-lock group (see enemyPhase), so a stun turn is never followed by a fresh fear turn and vice versa.
    run.acted = true;
    run.moves = 0;
    st.stun = (st.stun ?? 0) - 1;
    if (st.stun === 0) st.stunImmune = true;
    st.stunnedTurn = true;
    // An old save could carry both; the stunned turn spends a fear stack too, so the turns never add up.
    if (run.fear > 0) {
      run.fear -= 1;
      if (run.fear === 0) run.fearImmune = 2;
    }
    // The turn's log line comes when it is passed (gridAct), so the press that let the stun land shows no block line.
    return "Stunned.";
  }
  if (run.fear > 0) {
    run.acted = true;
    run.fearedTurn = true;
    run.fear -= 1;
    // Fear just ran out: the enemy phase after this turn can't put it straight back (Oct 25 ruling).
    // Covers the enemy phase after this blocked turn and the one after the first free turn (rc4 PF pass 3:
    // with one phase, the free turn's own enemy phase re-landed fear, so the free action never read as free).
    if (run.fear === 0) run.fearImmune = 2;
    // PF retest items 1-2: fear costs exactly 2 of Alex's actions from the moment it lands. The press during which it
    // landed already acted, so no block line here; each blocked turn logs FEAR_PASS_LINE once, when it is passed.
    return "Feared. You can still move.";
  }
  return null;
}

/** Enemy phases of fear immunity left. A legacy boolean `true` from an older save counts as 1. */
function fearShield(run: DreamRun): number {
  const v = run.fearImmune;
  return typeof v === "number" ? Math.max(0, v) : v ? 1 : 0;
}

function phaseIndex(run: DreamRun, foeId: string): number {
  return run.scripts[`ph:${foeId}`] ?? 0;
}

function fellBoss(save: Save, run: DreamRun, foe: FloorEnt, left: number): { save: Save; banner: string } {
  const book = bookFor(foe.enemyId ?? "");
  const floor = Number((foe.enemyId ?? "").split(":")[2]) || run.floor;
  const ph = phaseIndex(run, foe.id);
  if (left <= 0 && book.trick === "phases" && book.phases && ph + 1 < book.phases.length) {
    const nextPh = ph + 1;
    run.scripts[`ph:${foe.id}`] = nextPh;
    run.wounds[foe.id] = scaledBook(book, floor, nextPh).hp;
    const name = book.phases[nextPh]?.name ?? book.name;
    pushRunLog(run, name);
    return { save: { ...save, dreamRun: run }, banner: name };
  }
  if (left <= 0) {
    delete run.wounds[foe.id];
    let next = onDreamWin({ ...save, dreamRun: run }, foe.enemyId ?? "");
    if (book.trick === "shock" && next.dreamRun) {
      const shocked = next.dreamRun;
      const p = shocked.positions?.[foe.id] ?? { x: foe.x, z: foe.z };
      if (Math.max(Math.abs(p.x - shocked.x), Math.abs(p.z - shocked.z)) <= 2) {
        shocked.hp = Math.max(0, shocked.hp - 4);
        pushRunLog(shocked, `${book.name} breaks and the wire jumps.`);
        next = { ...next, dreamRun: shocked };
        if (shocked.hp <= 0) return { save: dreamDefeat(next), banner: "The shock takes you with it." };
      }
    }
    if (book.trick === "linked" && next.dreamRun) {
      const run2 = next.dreamRun;
      const map2 = floorOf(run2, next);
      for (const other of map2.ents) {
        if (other.kind !== "boss" || other.id === foe.id || !living(run2, other)) continue;
        if (bookFor(other.enemyId ?? "").trick !== "linked") continue;
        const max = dreamEnemy(other.enemyId ?? "")?.hp ?? 1;
        const cur = run2.wounds[other.id] ?? max;
        const left2 = cur - Math.max(1, Math.round(max * 0.25));
        if (left2 <= 0) {
          if (!run2.cleared.includes(other.id)) run2.cleared.push(other.id);
          delete run2.wounds[other.id];
          pushRunLog(run2, `${bookFor(other.enemyId ?? "").name} comes apart with them.`);
        } else {
          run2.wounds[other.id] = left2;
          pushRunLog(run2, `${bookFor(other.enemyId ?? "").name} weakens.`);
        }
      }
      const wasDown = run2.bossDown;
      run2.bossDown = floorOpen(map2, run2.cleared);
      if (run2.bossDown && !wasDown) pushRunLog(run2, STAIRS_OPEN_LINE);
      next = {
        ...next,
        flags: run2.bossDown && run2.floor >= hallFloors(run2.dungeon) ? { ...next.flags, [`dung_${run2.dungeon}`]: true } : next.flags,
        dreamRun: run2,
      };
    }
    if (next.dreamRun) { pushRunLog(next.dreamRun, `${book.name} breaks.`); next.dreamRun.brokenFoes = [...(next.dreamRun.brokenFoes ?? []), book.name]; }
    return { save: next, banner: `${book.name} breaks.` };
  }
  run.wounds[foe.id] = left;
  return { save: { ...save, dreamRun: run }, banner: `${left} left on ${book.name}.` };
}

function strikeFoe(
  save: Save,
  run: DreamRun,
  stats: GridStats,
  foe: FloorEnt,
  mode: "strike" | "focus" | "weave" | "soul",
): { save: Save; banner: string } {
  const book = bookFor(foe.enemyId ?? "");
  const enemy0 = dreamEnemy(foe.enemyId ?? "", phaseIndex(run, foe.id));
  if (!enemy0) return { save: { ...save, dreamRun: run }, banner: "Nothing there." };
  // Ally Buff / Overclock / Magic Resistance Up / Dark stacks (GDD §9.4 #10, #11, #16-18). hp stays the base max.
  const enemy = fx.foeEffective(enemy0, run.foeFx?.[foe.id]);
  if (mode === "soul") {
    const low = run.hp * 100 <= stats.hp * 40;
    const hot = run.dh * 100 >= stats.dhMax * 65;
    if (run.soulUsed || (run.kills ?? 0) < 3 || !low || !hot) {
      return { save: { ...save, dreamRun: run }, banner: "Soul Gate stays shut." };
    }
    run.soulUsed = true;
    run.dh = 0;
    const hit = stats.hit + stats.dream + (run.boon === "strike" ? 1 : 0);
    if (!rollHit(hit, enemy.spd)) {
      pushRunLog(run, "Soul Gate opens. They step out of the cut. The heat is gone.");
      return { save: { ...save, dreamRun: run }, banner: "Soul Gate misses. The heat is gone." };
    }
    const next = onDreamWin({ ...save, dreamRun: run }, foe.enemyId ?? "");
    if (next.dreamRun) pushRunLog(next.dreamRun, "Soul Gate. The floor finishes them.");
    return { save: next, banner: "Soul Gate. That one is finished." };
  }
  let hit = stats.hit + (mode === "focus" ? 1 : 0) + (run.boon === "strike" && mode === "strike" ? 1 : 0);
  if (run.blur > 0) {
    hit -= Math.round(4 * stats.blurCut);
    run.blur = 0;
  }
  if (!rollHit(Math.max(1, hit), enemy.spd)) {
    // rc5-bal4: this is the hit roll (HIT vs SPD), i.e. a dodge; the old "not on the tile you struck" read like a
    // targeting bug. The struck tile is always the faced, adjacent foe (foeInFront, same as "In front").
    pushRunLog(run, `${book.name} dodges. Miss.`);
    pushRunLog(run, actOutcomeLine(mode, "miss", book.name));
    if (book.trick === "dominant") run.scripts[`streak:${foe.id}`] = 0; // a miss/dodge breaks the streak
    return { save: { ...save, dreamRun: run }, banner: `Miss. ${book.name} dodges.` };
  }
  const mental = mode !== "strike";
  const power = mental ? stats.intAtk * (mode === "weave" ? stats.weavePower : 1) : stats.atk + (run.boon === "strike" ? 4 : 0);
  let n = hurt(power, mental ? enemy.res : enemy.def, Boolean(run.guards?.[foe.id]));
  if (run.guards) run.guards[foe.id] = false;
  const el: ElementId = mode === "strike" ? stats.element : mode === "focus" ? "mind" : "dream";
  n = Math.max(1, Math.round(n * elementMod(el, book.element)));
  if (book.weak === el) n = Math.max(1, Math.round(n * 1.25));
  if (book.resist === el) n = Math.max(1, Math.round(n * 0.35));
  // Umbra Knight's old "harden" x0.6 is replaced by Magic Resistance Up (RES +30% at <=50% HP, GDD §9.4 #16),
  // applied through foeEffective above.
  if (book.trick === "dominant" && stats.fearTurns === 1) n = Math.round(n * 1.25);
  // User ruling Oct 25 2026 1:10 PM CT (replaces the "hit of 8+ locks the next hit" rule): after REAL_ALEX_SLIP.after
  // landed hits in a row, the next landed hit does no damage. A miss/dodge resets the count; so does the blocked hit.
  if (book.trick === "dominant") {
    const key = `streak:${foe.id}`;
    if ((run.scripts[key] ?? 0) >= REAL_ALEX_SLIP.after) {
      run.scripts[key] = 0;
      pushRunLog(run, REAL_ALEX_SLIP_LINE);
      pushRunLog(run, actOutcomeLine(mode, "slip", book.name));
      return { save: { ...save, dreamRun: run }, banner: `${book.name} slips the hit.` };
    }
    run.scripts[key] = (run.scripts[key] ?? 0) + 1;
  }
  if (book.trick === "light" && mental) n = Math.round(n * 1.75);
  if (book.trick === "regret" && mental) n = Math.round(n * 1.35);
  if (book.trick === "regret" && !mental) n = Math.max(1, Math.round(n * 0.75));
  if (book.trick === "heart") {
    const cur = run.wounds[foe.id] ?? enemy.hp;
    if (cur * 2 <= enemy.hp) n = Math.round(n * 1.4);
  }
  if (book.trick === "strings" || book.trick === "puppet") {
    const cur = run.wounds[foe.id] ?? enemy.hp;
    if (cur * 2 <= enemy.hp) n = Math.round(n * 1.25);
  }
  if (book.trick === "honest" && !mental) n = Math.max(1, Math.round(n * 0.75));
  if (book.trick === "honest" && mental) n = Math.round(n * 1.35);
  if ((run.scripts.sap ?? 0) > 0) n = Math.max(1, Math.round(n * 0.85));
  if (book.trick === "nullify" && !run.marks?.[`null:${foe.id}`]) {
    run.marks = { ...(run.marks ?? {}), [`null:${foe.id}`]: true };
    pushRunLog(run, actOutcomeLine(mode, "nullified", book.name));
    pushRunLog(run, `${book.name} nullifies the first hit.`);
    return { save: { ...save, dreamRun: run }, banner: `${book.name} nullifies the first hit.` };
  }
  const curHp = run.wounds[foe.id] ?? enemy.hp;
  const ffx = foeFx(run, foe.id);
  // Invulnerability (GDD §9.4 #14): Ego Shield, once per fight, once strictly below 50% HP. The hit that takes it
  // below lands; then it takes no damage through Alex's next turn (2 = ticked at the next two phase starts).
  // The old "shell" mark is replaced by this.
  if ((ffx.invuln ?? 0) > 0) {
    pushRunLog(run, actOutcomeLine(mode, "lock", book.name));
    pushRunLog(run, `${book.name} locks. That hit does not land.`);
    return { save: { ...save, dreamRun: run }, banner: `${book.name} locks for a turn.` };
  }
  // Protection (GDD §9.4 #19; sheet L77 "shields weaker allies"): a living Subconscious Soldier (never a boss)
  // adjacent to a weaker, non-boss target takes half of the hit. Weaker = lower max HP than the soldier. Checked on
  // each hit, which is the spec's "1 turn, renewed each turn the protector is adjacent".
  const guardian = floorOf(run, save).ents.find((o) => {
    if (o.id === foe.id || o.kind !== "enemy" || foe.kind === "boss" || !living(run, o)) return false;
    if (!fx.has("protection", bookFor(o.enemyId ?? "").id)) return false;
    if ((dreamEnemy(o.enemyId ?? "")?.hp ?? 0) <= enemy.hp) return false;
    const a = tileOf(run, o);
    const b = tileOf(run, foe);
    return Math.max(Math.abs(a.x - b.x), Math.abs(a.z - b.z)) === 1;
  });
  if (guardian) {
    const split = fx.protectSplit(n);
    n = split.ally;
    const gMax = dreamEnemy(guardian.enemyId ?? "")?.hp ?? 1;
    const gLeft = (run.wounds[guardian.id] ?? gMax) - split.protector;
    pushRunLog(run, `${bookFor(guardian.enemyId ?? "").name} takes ${split.protector} of it.`);
    if (gLeft <= 0) {
      // A protector killed by shared damage goes through the normal defeat path: XP, coins, drops, stolen items back.
      delete run.wounds[guardian.id];
      save = onDreamWin({ ...save, dreamRun: run }, guardian.enemyId ?? "");
      run = save.dreamRun ?? run;
      { const bn = bookFor(guardian.enemyId ?? "").name; pushRunLog(run, `${bn} breaks.`); run.brokenFoes = [...(run.brokenFoes ?? []), bn]; }
    } else run.wounds[guardian.id] = gLeft;
  }
  let left = curHp - n;
  if (fx.has("invuln", book.id) && !ffx.invulnUsed && fx.belowHalf(left, enemy.hp) && left > 0) {
    ffx.invulnUsed = true;
    ffx.invuln = 2;
    pushRunLog(run, `${book.name} locks. Nothing will land next turn.`);
  }
  // Magic Resistance Up: once per fight, from the moment Umbra Knight is at or under half (rest of the fight).
  if (fx.has("mresUp", book.id) && fx.lowHp(left, enemy.hp)) ffx.mresUp = true;
  if (book.trick === "leech") left = Math.min(enemy.hp, left + Math.ceil(n / 2));
  if (book.trick === "reflect" || book.trick === "gallery" || book.trick === "reflectMind" || book.trick === "reflectAny") {
    // Damage Reflect (GDD §9.4 #15; user decision Oct 25 2026 11:23 AM CT): 25% of the hit, typed like the attack
    // that triggered it. A physical Strike comes back physical, reduced by Alex's DEF; Focus / Weave (dream/INT)
    // comes back as dream damage, reduced by Alex's Willpower. Replaces the old fixed per-enemy physical/mental split.
    // TODO(pending user): timing of a lethal reflect on Alex's own turn (today it is checked right after the hit; the defeat itself goes through dreamDefeat). The spec defeat section (L59-64) does not rule on this timing.
    const eff = fx.alexEffective(stats, run.status);
    const back = fx.reflectDamage(n, mental ? "dream" : "physical", { def: eff.def, mentalResist: eff.willpower });
    run.hp = Math.max(0, run.hp - back);
    pushRunLog(run, `${book.name} sends ${back} back.`);
  }
  if (book.trick === "chains" && !mental && Math.random() < 0.34) {
    run.hp = Math.max(0, run.hp - 3);
    pushRunLog(run, "The wrong chain bites back.");
  }
  if (book.trick === "honest" && !mental) run.scripts[`grow:${foe.id}`] = (run.scripts[`grow:${foe.id}`] ?? 0) + 1;
  if (book.trick === "mimic") {
    run.hp = Math.max(0, run.hp - Math.max(1, Math.floor(n / 2)));
    pushRunLog(run, `${book.name} answers at half.`);
  }
  // rc5-bal5: the killing (or Alex-felling) hit used to log no player line at all ("Real Alex breaks." only).
  if (left <= 0 || run.hp <= 0) pushRunLog(run, `${mode === "strike" ? "Strike" : mode === "focus" ? "Focus" : "Weave"} for ${n}.`);
  if (run.hp <= 0) {
    return {
      save: dreamDefeat({ ...save, dreamRun: run }),
      banner: fallBanner(run),
    };
  }
  if (left <= 0) return fellBoss(save, run, foe, left);
  run.wounds[foe.id] = left;
  const worn = run.wounds[foe.id] ?? enemy.hp;
  const shellUp = book.trick === "regret" && worn * 10 > enemy.hp * 7;
  if (mode === "weave" && !shellUp && Math.random() < Math.min(0.88, 0.34 + stats.dream * 0.06)) {
    run.scripts[foe.id] = (run.scripts[foe.id] ?? 0) + 1;
    run.scripts[`lost:${foe.id}`] = 1; // rc5-bal2: the lost step is not a turn for Real Alex's regen clock
    pushRunLog(run, `Weave for ${n}. ${left} left. They lose the next step.`);
  } else {
    pushRunLog(run, `${mode === "strike" ? "Strike" : mode === "focus" ? "Focus" : "Weave"} for ${n}. ${left} left.`);
  }
  return { save: { ...save, dreamRun: run }, banner: `${n} on ${book.name}.` };
}

function enemyPhase(save: Save, stats: GridStats): GridResult {
  let run = save.dreamRun;
  if (!run) return { save, banner: null };
  run = cloneRun(run);
  const map = floorOf(run, save);
  const foes = map.ents.filter((e) => (e.kind === "enemy" || e.kind === "boss") && living(run, e));
  let banner: string | null = null;
  let gear = save.gear;
  let bag = save.bag;
  let dreamCoins = save.dreamCoins;
  // Item Steal can take waking stones / Dreamstones mid-phase; packed() writes the counts back with the bag.
  let stonesTaken = 0;
  let dsTaken = 0;
  const packed = () => ({
    gear,
    bag,
    dreamCoins,
    stones: Math.max(0, (save.stones ?? 0) - stonesTaken),
    dreamStones: Math.max(0, (save.dreamStones ?? 0) - dsTaken),
  });
  // End of Alex's turn: Confusion ends (then immunity), debuff timers, Curse, Disarm tick down (GDD §9.4).
  run.status = fx.tickAlexEndOfTurn(run.status ?? {});
  const st = run.status;
  // Debuffed stats are recomputed on every use, so a stack landed earlier in this phase counts for later hits.
  const effNow = () => fx.alexEffective(stats, st);
  // PF retest item 4: "It's already on you" only when fear was on Alex before this phase, not when an earlier foe
  // landed it this same phase.
  let fearLandedThisPhase = false;
  // Foe status timers tick once per enemy phase, before any foe acts, so a buff's length never depends on the
  // order foes act in (review #4). Ally Buff, Overclock and HoT are applied in this same pass.
  {
    const runNow = run;
    for (const f of foes) {
      const fz = foeFx(runNow, f.id);
      for (const k of ["overclock", "allyBuff", "invuln"] as const) if ((fz[k] ?? 0) > 0) fz[k] = (fz[k] ?? 0) - 1;
    }
    for (const f of foes) {
      const b = bookFor(f.enemyId ?? "");
      const e0 = dreamEnemy(f.enemyId ?? "", phaseIndex(runNow, f.id));
      if (!e0) continue;
      const fz = foeFx(runNow, f.id);
      if ((fz.hot ?? 0) > 0) {
        // Heal over time (GDD §9.4 #12): 10% max HP per phase, 3 phases.
        fz.hot = (fz.hot ?? 0) - 1;
        const cur0 = runNow.wounds[f.id];
        if (cur0 != null) runNow.wounds[f.id] = Math.min(e0.hp, cur0 + fx.hotTick(e0.hp));
      }
      const cur0 = runNow.wounds[f.id] ?? e0.hp;
      // Overclock (GDD §9.4 #10): once per fight at <=50% HP, SPD +30% for 3 turns.
      if (fx.has("overclock", b.id) && !fz.overclockUsed && fx.lowHp(cur0, e0.hp)) {
        fz.overclockUsed = true;
        fz.overclock = 3;
        pushRunLog(runNow, `${b.name} overclocks.`);
      }
      if (fx.has("mresUp", b.id) && fx.lowHp(cur0, e0.hp)) fz.mresUp = true;
      // Invulnerability can also trip from damage outside Alex's hit (reflect, shared damage): 1 = through Alex's
      // next turn (ticked at the next phase start).
      if (fx.has("invuln", b.id) && !fz.invulnUsed && fx.belowHalf(cur0, e0.hp)) {
        fz.invulnUsed = true;
        fz.invuln = 1;
      }
      if (fx.has("allyBuff", b.id)) {
        // Ally Buff (GDD §9.4 #11): ATK and DEF +15% for allies within 2 tiles, 3 turns, reapply refreshes.
        const bp = tileOf(runNow, f);
        for (const other of foes) {
          if (other.id === f.id || !living(runNow, other)) continue;
          const op = tileOf(runNow, other);
          if (Math.max(Math.abs(op.x - bp.x), Math.abs(op.z - bp.z)) <= 2) foeFx(runNow, other.id).allyBuff = fx.refresh(3);
        }
      }
    }
  }
  const light = map.ents.find((e) => e.kind === "ally" && living(run, e));
  if (light && run.hp > 0) {
    if (run.fear > 0) {
      run.fear = 0;
      pushRunLog(run, "Lily's light takes the fear.");
    }
    const healed = Math.min(stats.hp, run.hp + 3) - run.hp;
    run.hp += healed;
    if (healed > 0) pushRunLog(run, "Lily's light holds.");
  }
  for (const foe of foes) {
    if (!run || run.hp <= 0) break;
    if (!living(run, foe)) continue;
    const book = bookFor(foe.enemyId ?? "");
    const ph = phaseIndex(run, foe.id);
    const enemy0 = dreamEnemy(foe.enemyId ?? "", ph);
    if (!enemy0) continue;
    const ffx = foeFx(run, foe.id);
    const enemy = fx.foeEffective(enemy0, ffx);
    let step = book.pattern[(run.scripts[foe.id] ?? 0) % book.pattern.length] ?? "strike";
    if (book.trick === "phases") step = (["strike", "strike", "fear", "mind"] as const)[ph] ?? "strike";
    // Spec L75: a turn lost to Weave / Reject is not one of his own turns, so it does not advance the regen clock.
    const lostStep = (run.scripts[`lost:${foe.id}`] ?? 0) > 0;
    delete run.scripts[`lost:${foe.id}`];
    if (book.id === "real-alex" && REAL_ALEX_REGEN.on && !lostStep) {
      // rc5-bal rev 2 switch (on, user 12:17 PM CT): heal 10% of max every 4th of his own turns, capped, logged.
      const tick = (run.scripts[`regen:${foe.id}`] ?? 0) + 1;
      run.scripts[`regen:${foe.id}`] = tick;
      const cur = run.wounds[foe.id];
      if (tick % REAL_ALEX_REGEN.every === 0 && cur != null && cur < enemy0.hp) {
        const next = Math.min(enemy0.hp, cur + realAlexRegen(enemy0.hp));
        run.wounds[foe.id] = next;
        pushRunLog(run, `${book.name} pulls himself back together. +${next - cur}.`);
      }
    }
    // rc5-bal8: Real Alex's own-turn counter (same rule as the regen clock: lost steps do not count) and the enrage.
    let enraged = false;
    if (book.id === "real-alex") {
      const own = (run.scripts[`own:${foe.id}`] ?? 0) + (lostStep ? 0 : 1);
      run.scripts[`own:${foe.id}`] = own;
      enraged = own >= REAL_ALEX_ENRAGE.turn;
      if (enraged && !lostStep && own === REAL_ALEX_ENRAGE.turn) pushRunLog(run, REAL_ALEX_ENRAGE_LINE);
    }
    const curHp = run.wounds[foe.id] ?? enemy.hp;
    const alexPh = curHp * 3 <= enemy.hp ? 2 : curHp * 3 <= enemy.hp * 2 ? 1 : 0;
    if (book.trick === "dominant") step = alexPh === 0 ? "fear" : "strike";
    if (enraged) step = "strike"; // enrage: strikes only, no fear / sap step
    run.scripts[foe.id] = (run.scripts[foe.id] ?? 0) + 1;
    const pos = tileOf(run, foe);
    let moveBudget = Math.min(6, book.mov);
    if (book.trick === "overclock") {
      const cur = run.wounds[foe.id] ?? enemy.hp;
      if (cur * 2 <= enemy.hp) moveBudget = Math.min(6, moveBudget + 2);
    }
    const toward = () => {
      let cur = { ...pos };
      const steps = moveBudget;
      for (let i = 0; i < steps; i += 1) {
        if (Math.abs(run.x - cur.x) + Math.abs(run.z - cur.z) <= 1) break;
        const dx = Math.sign(run.x - cur.x);
        const dz = Math.sign(run.z - cur.z);
        const options =
          Math.abs(run.x - cur.x) >= Math.abs(run.z - cur.z)
            ? [
                { x: cur.x + dx, z: cur.z },
                { x: cur.x, z: cur.z + dz },
              ]
            : [
                { x: cur.x, z: cur.z + dz },
                { x: cur.x + dx, z: cur.z },
              ];
        const next = options.find(
          (o) => passable(map, o.x, o.z) && !occupied(run, map, o.x, o.z) && !(o.x === run.x && o.z === run.z),
        );
        if (!next) break;
        cur = next;
      }
      run.positions[foe.id] = cur;
      return cur;
    };
    const adjacent = () => {
      const p = tileOf(run, foe);
      return Math.abs(p.x - run.x) + Math.abs(p.z - run.z) === 1;
    };
    const near = (n: number) => {
      const p = tileOf(run, foe);
      return Math.max(Math.abs(p.x - run.x), Math.abs(p.z - run.z)) <= n;
    };
    if (book.trick === "regret") run.scripts.sap = 2;
    if (book.trick === "maze") {
      run.webbed = 1;
      run.scripts.seal = 2;
      const dirs = [
        { x: run.x + 1, z: run.z },
        { x: run.x - 1, z: run.z },
        { x: run.x, z: run.z + 1 },
        { x: run.x, z: run.z - 1 },
      ];
      const slide = dirs.find((o) => passable(map, o.x, o.z) && !occupied(run, map, o.x, o.z));
      if (slide) {
        run.x = slide.x;
        run.z = slide.z;
      }
      pushRunLog(run, "The maze slides. The pack will not open.");
      banner = "The maze slides. The pack will not open.";
    }
    if (book.trick === "absorb") {
      const snack = foes.find((other) => {
        if (other.id === foe.id || other.kind === "boss" || !living(run, other)) return false;
        const op = tileOf(run, other);
        if (Math.max(Math.abs(op.x - pos.x), Math.abs(op.z - pos.z)) > 2) return false;
        const otherBook = dreamEnemy(other.enemyId ?? "");
        const left = run.wounds[other.id] ?? otherBook?.hp ?? 1;
        return otherBook ? left * 10 <= otherBook.hp * 4 : false;
      });
      if (snack) {
        run.cleared.push(snack.id);
        const cur = run.wounds[foe.id] ?? enemy.hp;
        // Instant heal (GDD §9.4 #12): Dream Smelter, 20% max HP (was +8).
        run.wounds[foe.id] = Math.min(enemy.hp, cur + fx.instantHeal(enemy.hp));
        pushRunLog(run, `${book.name} swallows something smaller.`);
        banner = `${book.name} swallows something smaller.`;
      }
    }
    if (fx.has("hot", book.id) || fx.has("healInstant", book.id)) {
      const hurt = foes.find((other) => other.id !== foe.id && living(run, other) && run.wounds[other.id] != null);
      if (hurt) {
        const max = dreamEnemy(hurt.enemyId ?? "")?.hp ?? run.wounds[hurt.id];
        if (fx.has("hot", book.id)) {
          // HoT 3 turns, reapply refreshes (Nostalgia Sprite).
          foeFx(run, hurt.id).hot = fx.refresh(3);
          pushRunLog(run, `${book.name} starts mending something still standing.`);
        } else {
          // Instant 20% (Dream Weaver).
          run.wounds[hurt.id] = Math.min(max, run.wounds[hurt.id] + fx.instantHeal(max));
          pushRunLog(run, `${book.name} mends something still standing.`);
        }
      }
    }
    if (fx.has("revive", book.id)) {
      // Revive (GDD §9.4 #13): once per fallen enemy, at 25% max HP. One revive per step.
      const backId = [...run.cleared].reverse().find((id) => {
        const e = map.ents.find((x) => x.id === id);
        return e?.kind === "enemy" && !run.foeFx?.[id]?.revived;
      });
      if (backId) {
        const back = map.ents.find((e) => e.id === backId)!;
        run.cleared = run.cleared.filter((id) => id !== backId);
        const max = dreamEnemy(back.enemyId ?? "")?.hp ?? 8;
        run.wounds[backId] = fx.reviveHp(max);
        run.foeFx = { ...(run.foeFx ?? {}), [backId]: { revived: true } };
        pushRunLog(run, `${book.name} pulls one back up.`);
        banner = `${book.name} pulls one back up.`;
      }
    }
    if (step === "close" || step === "strike" || step === "charge") toward();
    if (step === "brace") {
      run.guards[foe.id] = true;
      const cur = run.wounds[foe.id] ?? enemy.hp;
      if (book.trick === "heart" && cur * 2 > enemy.hp) {
        run.guard = true;
        run.marks = { ...(run.marks ?? {}), [`curse:${foe.id}`]: true };
        pushRunLog(run, `${book.name} offers a guard. It will not stay kind.`);
        banner = `${book.name} offers a guard.`;
      } else {
        pushRunLog(run, `${book.name} braces.`);
        banner = `${book.name} braces.`;
      }
      continue;
    }
    if (step === "charge") {
      run.charges[foe.id] = true;
      pushRunLog(run, `${book.name} winds up.`);
      banner = `${book.name} winds up.`;
      continue;
    }
    if (step === "fear" || step === "blur" || step === "mind" || step === "reject" || step === "drain") {
      if (!near(2)) toward();
    }
    if (step === "fear" && near(2)) {
      // Oct 25 ruling (1 turn of immunity after fear ends). Fear that is already on Alex runs its course
      // instead of being topped back up, so it can end; the enemy phase right after it ends can't re-land it.
      // Only the fear stack is affected; the trick's other effects below still apply.
      // Stun (GDD §9.4 #4), Wailing Widow's scream: RES roll, 1 turn, no stack/refresh, then 1 turn immunity.
      // Stun and Fear share one action lock so Alex never loses more consecutive actions than one of them allows:
      // a stun can't land on a feared / fear-immune Alex, and a stun (or its immunity) blocks fear landing.
      let stunnedNow = false;
      if (fx.has("stun", book.id) && run.fear <= 0 && fearShield(run) === 0) {
        const s1 = fx.tryLock(st.stun, st.stunImmune, fx.landChance("res", enemy, effNow()));
        if (s1) {
          st.stun = s1;
          stunnedNow = true;
          pushRunLog(run, `${book.name}'s scream stuns you.`);
        }
      }
      const stunLock = stunnedNow || (st.stun ?? 0) > 0 || Boolean(st.stunImmune);
      const immune = fearShield(run) > 0 || stunLock;
      const fearNote = stunLock
        ? `${book.name}'s fear finds you already reeling.`
        : immune
          ? "Alex shakes off the fear."
          : run.fear > 0
            ? fearLandedThisPhase
              ? ""
              : `${book.name} reaches for the fear. It's already on you.`
            : null;
      // F1 (Oct 25 10:31 AM CT): it lands on INT / (INT + Willpower), clamped 5-95%; immunity/no-refresh unchanged.
      // rc4-full merge: the status diff's Stun/Fear shared lock (stunLock) counts as immunity here.
      const landed = !immune && run.fear <= 0 && chanceRoll(fearLandChance(enemy.int, stats.willpower));
      if (landed) {
        run.fear = stats.fearTurns;
        fearLandedThisPhase = true;
      }
      if (book.trick === "scream") {
        run.guard = false;
        run.bleed = Math.max(run.bleed ?? 0, 2);
      }
      if (book.trick === "dominant") {
        // Real Alex's "dominant" fear step saps 3 DE (and sets the 2-turn sap) whether or not the fear lands. It was
        // silent (rc5-bal4, PF F5 pass: DE 21 -> 1 with only "+1" regen lines showing); it now always logs the amount.
        const before = run.de;
        run.de = Math.max(0, run.de - SAP_DE);
        run.scripts.sap = 2;
        // rc5-bal7 (PF): the sap also lands from 2 tiles away (fear reach), often from behind or off-screen, so the
        // line says when it is at range and where he is, and run.threat drives an on-screen "behind you" chip.
        const p = tileOf(run, foe);
        const where = whereFrom(run, p);
        const ranged = !adjacent();
        run.threat = { who: book.name, where, ranged, at: (run.pressNo ?? 0) + 1 };
        pushRunLog(run, sapLine(book.name, before - run.de, ranged, where));
      }
      if ((book.trick === "puppet" || (book.trick === "strings" && (run.wounds[foe.id] ?? enemy.hp) * 2 > enemy.hp)) && adjacent()) {
        run.webbed = 1;
        run.guard = false;
      }
      const line = fearNote ?? (landed ? `${book.name} puts fear on you.` : `${book.name} reaches for the fear. Your willpower holds.`);
      if (line) pushRunLog(run, line);
      banner = !line ? (banner ?? "Fear.") : immune || (!fearNote && !landed) ? line : "Fear.";
      continue;
    }
    if (step === "blur" && near(2)) {
      run.blur = 1;
      // Buff Erase (GDD §9.4 #2): RES roll; strips Alex's positive statuses (the guard is the only one he has).
      if (fx.has("buffErase", book.id) && run.guard && fx.roll(fx.landChance("res", enemy, effNow()))) {
        run.guard = false;
        pushRunLog(run, `${book.name} wipes the guard.`);
      }
      pushRunLog(run, `${book.name} blurs the next swing.`);
      banner = "Blurred.";
      continue;
    }
    if (step === "drain" && near(2)) {
      run.de = Math.max(0, run.de - 4);
      pushRunLog(run, `${book.name} takes dream energy.`);
      if (fx.has("curse", book.id) && fx.roll(fx.landChance("res", enemy, effNow()))) {
        st.curse = fx.refresh(3);
        pushRunLog(run, "Cursed. Dream energy will not come back.");
      }
      banner = "Dream energy taken.";
      continue;
    }
    if (step === "reject" && near(2)) {
      // Enemy reject step: the old compare, with Willpower in place of the dropped WIL (GM, Oct 25 2026). R3 and
      // the 15 HP fail apply to Alex's own Reject only.
      const will = stats.willpower + (stats.fearTurns === 1 ? 1 : 0);
      if (will >= enemy.int) {
        pushRunLog(run, `You reject ${book.name}.`);
        banner = "Rejected.";
      } else {
        const n = hurt(enemy.int, effNow().willpower, run.guard);
        run.guard = false;
        run.hp = Math.max(0, run.hp - n);
        run.dh = Math.min(stats.dhMax, run.dh + 2);
        pushRunLog(run, `The reject fails. ${n}.`);
        banner = `Reject fails for ${n}.`;
      }
      continue;
    }
    if ((book.trick === "pull") && near(3) && !adjacent()) {
      const p = tileOf(run, foe);
      const dx = Math.sign(p.x - run.x);
      const dz = Math.sign(p.z - run.z);
      const stepTo =
        Math.abs(p.x - run.x) >= Math.abs(p.z - run.z)
          ? { x: run.x + dx, z: run.z }
          : { x: run.x, z: run.z + dz };
      if (passable(map, stepTo.x, stepTo.z) && !occupied(run, map, stepTo.x, stepTo.z)) {
        run.x = stepTo.x;
        run.z = stepTo.z;
        pushRunLog(run, `${book.name} drags you closer.`);
      }
    }
    const halfUp = (run.wounds[foe.id] ?? enemy.hp) * 2 > enemy.hp;
    if ((book.trick === "web" || book.trick === "puppet" || (book.trick === "strings" && halfUp)) && adjacent()) {
      // Immobilize (GDD §9.4 #3): Memory Spider / Maze Walker roll SPD (enemy HIT / (HIT + Alex SPD)); every web
      // respects the 1-turn immunity and does not stack or refresh.
      const chance = fx.has("immobilize", book.id) ? fx.landChance("spd", enemy, effNow()) : 1;
      if (book.id === "maze-walker") {
        // Maze Walker barrier: "restrict movement until defeated" (sheet L23, spec row 3). Same SPD roll; no stack
        // (one barrier at a time); lasts until this walker is defeated, then clears at the next turn start.
        if (!st.barrier && fx.roll(chance)) {
          st.barrier = foe.id;
          pushRunLog(run, `${book.name} closes the maze around you.`);
        }
      } else {
        const w = fx.tryLock(run.webbed, st.webImmune, chance);
        if (w) run.webbed = w;
      }
      if (book.trick === "puppet" || book.trick === "strings") run.guard = false;
    }
    if (step === "mind" && near(2) && fx.has("confusion", book.id)) {
      // Confusion (GDD §9.4 #1): RES roll; 1 turn, no stack/refresh, then 1 turn immunity.
      const c = fx.tryLock(st.confusion, st.confusionImmune, fx.landChance("res", enemy, effNow()));
      if (c) {
        st.confusion = c;
        pushRunLog(run, `${book.name} overwhelms you. Confused.`);
      }
    }
    const reach = book.range ?? 1;
    const melee = reach > 1 ? near(reach) : adjacent();
    const hitting = step === "strike" || step === "mind" || step === "close";
    const area =
      (book.trick === "tremor" && step === "strike" && near(2)) ||
      (book.trick === "dominant" && alexPh === 2 && near(2)) ||
      (book.trick === "phases" && (ph === 0 || ph === 3) && near(2));
    if ((hitting && (melee || (step === "mind" && near(2)))) || area) {
      const mental = step === "mind";
      const farTremor = area && !adjacent() && step === "strike";
      const strikeOnce = () => {
        if (!rollHit(enemy.hit, effNow().spd)) {
          pushRunLog(run, `${book.name} misses.`);
          banner = `${book.name} misses.`;
          return;
        }
        let n = hurt(mental ? enemy.int : (book.id === "real-alex" ? realAlexAtk(enemy.atk, enraged) : enemy.atk), mental ? effNow().willpower : effNow().def, run.guard);
        if (farTremor) n = Math.max(1, Math.floor(n / 2));
        if (run.charges[foe.id] && !mental) {
          n *= 2;
          run.charges[foe.id] = false;
        }
        if (book.trick === "ambush" && !mental && !run.marks?.[`amb:${foe.id}`]) {
          n *= 2;
          run.marks = { ...(run.marks ?? {}), [`amb:${foe.id}`]: true };
        }
        if (book.trick === "overclock" && !mental) {
          const cur = run.wounds[foe.id] ?? enemy.hp;
          if (cur * 2 <= enemy.hp) n = Math.round(n * 1.5);
        }
        if (book.trick === "aura" && !mental && foes.some((other) => other.id !== foe.id && living(run, other) && Math.max(Math.abs(tileOf(run, other).x - tileOf(run, foe).x), Math.abs(tileOf(run, other).z - tileOf(run, foe).z)) <= 2)) {
          n += 2;
        }
        if (book.trick === "camera") {
          const cur = run.wounds[foe.id] ?? enemy.hp;
          if (cur * 2 <= enemy.hp) n = Math.max(1, Math.round(n * 0.6));
        }
        if (book.trick === "crown") {
          const cur = run.wounds[foe.id] ?? enemy.hp;
          if (cur * 2 <= enemy.hp) n = Math.max(1, Math.round(n * 0.55));
        }
        if (book.trick === "rush") n += Math.min(8, run.scripts[foe.id] ?? 0);
        if (book.trick === "honest") n += Math.min(8, run.scripts[`grow:${foe.id}`] ?? 0);
        if (book.trick === "gallery" && run.cleared.length) n = Math.round(n * 1.25);
        if (run.marks?.[`curse:${foe.id}`]) {
          n = Math.round(n * 1.5);
          run.marks = { ...(run.marks ?? {}), [`curse:${foe.id}`]: false };
        }
        if (book.trick === "puppet" && light && living(run, light)) n = Math.max(1, Math.round(n * 0.8));
        if (book.trick === "phases" && ph === 0 && run.cleared.length) n = Math.round(n * 1.2);
        if (book.trick === "phases" && ph === 3) n = Math.round(n * 1.15);
        n = Math.max(1, Math.round(n * elementMod(book.element, stats.element)));
        if (light && living(run, light)) {
          const share = Math.max(1, Math.round(n * 0.4));
          const lilyMax = dreamEnemy(light.enemyId ?? "")?.hp ?? 1;
          const lilyCur = run.wounds[light.id] ?? lilyMax;
          const lilyLeft = lilyCur - share;
          if (lilyLeft <= 0) {
            delete run.wounds[light.id];
            if (!run.cleared.includes(light.id)) run.cleared.push(light.id);
            pushRunLog(run, "Lily's light breaks.");
          } else {
            run.wounds[light.id] = lilyLeft;
          }
          n = Math.max(0, n - share);
        }
        if (book.trick === "phases" && ph === 1 && dreamCoins > 0) {
          dreamCoins -= 1;
          pushRunLog(run, "The Ferryman takes the toll.");
        }
        run.guard = false;
        run.hp = Math.max(0, run.hp - n);
        run.dh = Math.min(stats.dhMax, run.dh + 2);
        if (book.trick === "poison" || book.trick === "venom") run.poison = Math.max(run.poison ?? 0, 3);
        if (book.trick === "bleed") run.bleed = Math.max(run.bleed ?? 0, 3);
        if (book.trick === "leech") {
          const cur = run.wounds[foe.id] ?? enemy.hp;
          run.wounds[foe.id] = Math.min(enemy.hp, cur + Math.ceil(n / 2));
        }
        // On-hit statuses (GDD §9.4). The old Bolt Gremlin weapon pull is replaced by Disarm + Item Steal.
        if (fx.has("defDown", book.id)) {
          const d = fx.addDebuff(st.defDown, st.defDownTurns);
          st.defDown = d.stacks;
          st.defDownTurns = d.turns;
        }
        if (fx.has("spdDown", book.id)) {
          const d = fx.addDebuff(st.spdDown, st.spdDownTurns);
          st.spdDown = d.stacks;
          st.spdDownTurns = d.turns;
        }
        if (fx.has("curse", book.id) && fx.roll(fx.landChance("res", enemy, effNow()))) st.curse = fx.refresh(3);
        if (fx.has("disarm", book.id) && (st.disarm ?? 0) <= 0 && gear?.weapon && fx.roll(fx.landChance("def", enemy, effNow()))) {
          st.disarm = fx.noRefresh(st.disarm, 2);
          pushRunLog(run, `${book.name} knocks the weapon aside.`);
        }
        if (fx.has("itemSteal", book.id) && fx.roll(fx.STEAL_CHANCE) && fx.roll(fx.landChance("spd", enemy, effNow()))) {
          const pool: string[] = [];
          for (const row of bag ?? []) if (!gearById(row.id)) for (let i = 0; i < row.qty; i += 1) pool.push(row.id);
          // Waking stones and Dreamstones are Item-menu consumables too (GDD L598/L601/L619), so they are stealable.
          for (let i = 0; i < (save.stones ?? 0) - stonesTaken; i += 1) pool.push("stone");
          for (let i = 0; i < (save.dreamStones ?? 0) - dsTaken; i += 1) pool.push("dreamstone");
          if (pool.length) {
            const id = pool[Math.min(pool.length - 1, Math.floor(fx.statusRng.next() * pool.length))];
            if (id === "stone") stonesTaken += 1;
            else if (id === "dreamstone") dsTaken += 1;
            else bag = (bag ?? []).map((r) => (r.id === id ? { ...r, qty: r.qty - 1 } : r)).filter((r) => r.qty > 0);
            run.stolen = { ...(run.stolen ?? {}), [foe.id]: [...(run.stolen?.[foe.id] ?? []), id] };
            pushRunLog(run, `${book.name} takes something from the pack.`);
          }
        }
        // TODO(dark element, pending): Attack Power Up / SPD Gain (Dark) stack when Shadow Beast / Void Serpent ARE
        // HIT by a dark attack (sheet L34-35, L39-40). The game has no dark element, so the ramp stays dormant; the
        // stacking math is ready in status.ts (foeEffective / DARK_MAX).
        pushRunLog(run, `${book.name} hits for ${n}.`);
        banner = `${book.name} hits for ${n}.`;
      };
      strikeOnce();
      if ((book.trick === "twice" || book.trick === "venom") && step === "strike" && run.hp > 0) strikeOnce();
      if (
        run.hp > 0 &&
        near(2) &&
        (book.trick === "summon" ||
          (book.trick === "dominant" && alexPh === 1) ||
          (book.trick === "phases" && ph === 0) ||
          book.trick === "crown" ||
          book.trick === "puppet")
      ) {
        const extra = Math.max(1, Math.round(hurt(Math.max(1, Math.floor(enemy.int / 2)), effNow().willpower, run.guard) * 0.5));
        run.hp = Math.max(0, run.hp - extra);
        // rc5-bal6: for Real Alex this is his own phase-2 follow-up (no second unit exists); the old
        // "Something smaller" read like an invisible enemy. Summoner / crown / puppet bosses keep the old line.
        pushRunLog(run, book.trick === "dominant" ? `${book.name} follows up for ${extra}.` : `Something smaller hits for ${extra}.`);
      }
    }
  }
  if (run.hp <= 0) {
    pushRunLog(run, "The floor goes out from under you.");
    return {
      save: dreamDefeat({ ...save, ...packed(), dreamRun: run }),
      banner: fallBanner(run),
    };
  }
  const note = beginPlayerTurn(run, stats);
  if (run.hp <= 0) {
    return {
      save: dreamDefeat({ ...save, ...packed(), dreamRun: run }),
      banner: fallBanner(run),
    };
  }
  return { save: { ...save, ...packed(), dreamRun: run }, banner: note ?? banner };
}

/**
 * rc5-bal9-minimap: after a press, record what Alex now sees on the run (display only; the rules never read it).
 * A press that leaves the grid (run gone) is returned as is.
 */
function exploring(save: Save, result: GridResult): GridResult {
  const before = save.dreamRun;
  const after = result.save.dreamRun;
  if (!after || result.save.scene !== "dungeon") return result;
  const marked = withExplored(before, after, floorOf(after, result.save));
  return marked === after ? result : { ...result, save: { ...result.save, dreamRun: marked ?? after } };
}

export function stepDream(save: Save, input: "left" | "right" | "forward", stats: GridStats): GridResult {
  return exploring(save, withPressLog(() => withLogDedupe(() => stepDreamInner(save, input, stats))));
}

function stepDreamInner(save: Save, input: "left" | "right" | "forward", stats: GridStats): GridResult {
  const run0 = save.dreamRun;
  if (!run0 || run0.turn !== "player") return { save, banner: null };
  const run = cloneRun(run0);
  if (input === "left") run.facing = (run.facing + 1) % 4;
  if (input === "right") run.facing = (run.facing + 3) % 4;
  if (input !== "forward") return { save: { ...save, dreamRun: run }, banner: null };
  if (run.moves <= 0) return { save, banner: "No movement left." };
  // First step of a run/floor with no recorded turn tile: record the tile this turn started on.
  run.turnFrom ??= { x: run.x, z: run.z };
  const map = floorOf(run, save);
  const dir = forward(run.facing);
  const nx = run.x + dir.x;
  const nz = run.z + dir.z;
  if (!passable(map, nx, nz)) return { save, banner: "Wall." };
  if (occupied(run, map, nx, nz)) {
    const ally = map.ents.find((ent) => {
      if (ent.kind !== "ally" || !living(run, ent)) return false;
      const p = tileOf(run, ent);
      return p.x === nx && p.z === nz;
    });
    return { save, banner: ally ? "Lily's light holds that tile." : "They're on that tile. Strike, or turn." };
  }
  run.moves -= 1;
  run.movedThisTurn = true;
  const stepped = takeTile(save, run, map, nx, nz, stats);
  if (stepped.stop || stepped.save.scene !== "dungeon" || !stepped.save.dreamRun) return { save: stepped.save, banner: stepped.banner };
  // Gabriel approval 9: a forward step costs the turn, so foes act after it.
  const after = enemyPhase(stepped.save, stats);
  return { save: after.save, banner: after.banner ?? stepped.banner };
}

export const DREAMSTONE_SPOTTED_LINE = "Not while something on this floor has you spotted. The Dreamstone stays in the pack.";
export const DREAMSTONE_FULL_LINE = "Health is already full. The Dreamstone stays in the pack.";
export const FOCUS_CLEARS_FEAR_LINE = "Focus clears the fear.";
/** rc5-bal9: the reason lines for a refused Focus (it used to show only a toast). While feared they end with FEAR_STAYS. */
export const FOCUS_NEEDS_FOE_LINE = "Focus needs a foe in front.";
export const FOCUS_NEEDS_DE_LINE = "Focus needs 4 DE.";
export const FEAR_STAYS = "Fear stays.";
export const FALL_LINE = "You wake in the basement. Half of what you carried is gone, story items aside.";

/**
 * rc4-fix2: the defeat clears dreamRun, so the lethal hit never reached the panel log; the panel kept showing
 * older hits while HP read 1. The fall banner now names the hit that did it.
 */
function fallBanner(run: DreamRun): string {
  const last = [...(run.log ?? [])].reverse().find((l) => /\d/.test(l));
  return last ? `${last} ${FALL_LINE}` : FALL_LINE;
}

export function gridAct(save: Save, act: GridAct, stats0: GridStats): GridResult {
  return exploring(save, withPressLog(() => withLogDedupe(() => gridActInner(save, act, stats0))));
}

function gridActInner(save: Save, act: GridAct, stats0: GridStats): GridResult {
  const run0 = save.dreamRun;
  if (!run0 || run0.turn !== "player") return { save, banner: null };
  const run = cloneRun(run0);
  // rc5-bal9: a refused Focus logs its reason (plus "Fear stays." while feared) on the UNTOUCHED run, so a refusal
  // changes nothing but the log (no fear lift, no DE, the turn is still Alex's).
  const refuseFocus = (reason: string, banner: string): GridResult => {
    const r = cloneRun(run0);
    pushRunLog(r, focusLiftedFear ? `${reason} ${FEAR_STAYS}` : reason);
    return { save: { ...save, dreamRun: r }, banner };
  };
  // Disarm (GDD §9.4 #8): while it lasts the weapon's bonus is off for Alex's own actions.
  const stats = (run.status?.disarm ?? 0) > 0 ? disarmedStats(stats0, save.gear?.weapon) : stats0;
  // rc4 PF pass 3: fear took this turn's action, so an action press passes the turn like End. It used to bounce
  // ("End the turn...") without passing, so pressing Strike/Guard/Stone/Reject/Food never let fear run out.
  // rc4-full: End on a blocked turn logs the same single line, so every blocked turn reads the same.
  // rc5-bal9 (user ruling Nov 1, via GM): Focus clears fear. On a turn fear has taken, Focus lifts the fear (the same
  // 1-turn immunity as a fear that ran out) and the action goes through as Focus. If Focus can't be done (no DE, nothing
  // in range) the refusal returns the untouched save, so the fear stays. Stun is not lifted.
  let focusLiftedFear = false;
  if (act === "focus" && run.acted && run.fearedTurn && !run.status?.stunnedTurn) {
    run.acted = false;
    run.fearedTurn = false;
    run.fear = 0;
    run.fearImmune = Math.max(fearShield(run), 2);
    focusLiftedFear = true;
  }
  if (run.acted) {
    pushRunLog(run, run.status?.stunnedTurn ? STUN_PASS_LINE : FEAR_PASS_LINE);
    if (act === "strike" || act === "focus" || act === "weave") pushRunLog(run, actOutcomeLine(act, run.status?.stunnedTurn ? "stun" : "fear"));
    return enemyPhase({ ...save, dreamRun: run }, stats);
  }
  if (act === "end") return enemyPhase({ ...save, dreamRun: run }, stats);
  const map = floorOf(run, save);
  if (act === "guard") {
    run.guard = true;
    run.dh = Math.min(stats.dhMax, run.dh + 2);
    run.acted = true;
    pushRunLog(run, "You keep your feet. Heat rises.");
    return enemyPhase({ ...save, dreamRun: run }, stats);
  }
  if (act === "food") {
    if ((run.scripts.seal ?? 0) > 0) return { save, banner: "The maze has the pack shut." };
    const bag = (save.bag ?? []).map((b) => ({ ...b }));
    const row = bag.find((b) => b.id === "food");
    if (!row || row.qty <= 0) return { save, banner: "No dream food." };
    // GM348: at full HP and full DE food would heal +0/+0; refuse without
    // spending the item or the turn (stone/Dreamstone full rules below).
    if (run.hp >= stats.hp && run.de >= stats.de) return { save, banner: FOOD_FULL_LINE };
    row.qty -= 1;
    const bagLeft = bag.filter((b) => b.qty > 0);
    const meal = foodHeal(stats.hp, stats.de);
    run.hp = Math.min(stats.hp, run.hp + meal.hp);
    run.de = Math.min(stats.de, run.de + meal.de);
    run.acted = true;
    pushRunLog(run, "Dream food. Health and dream energy, not heat.");
    return enemyPhase({ ...save, bag: bagLeft, dreamRun: run }, stats);
  }
  if (act === "dreamstone" || act === "dreamstone-convert") {
    // Gabriel approval 8 (2026-12-27): heal OR Dreamage currency, no stat boost.
    if ((run.scripts.seal ?? 0) > 0) return { save, banner: "The maze has the pack shut." };
    if ((save.dreamStones ?? 0) <= 0) return { save, banner: "No Dreamstone." };
    if (engaged(save)) return { save, banner: DREAMSTONE_SPOTTED_LINE };
    if (act === "dreamstone" && run.hp >= stats.hp) return { save, banner: DREAMSTONE_FULL_LINE };
    run.acted = true;
    if (act === "dreamstone-convert") {
      pushRunLog(run, `The Dreamstone breaks into ${DREAMSTONE_DREAMAGE} Dreamage.`);
      return enemyPhase({ ...save, dreamStones: save.dreamStones - 1, dreamCoins: save.dreamCoins + DREAMSTONE_DREAMAGE, dreamRun: run }, stats);
    }
    const before = run.hp;
    run.hp = Math.min(stats.hp, run.hp + DREAMSTONE_HEAL);
    pushRunLog(run, `The Dreamstone heals. +${run.hp - before} HP.`);
    return enemyPhase({ ...save, dreamStones: save.dreamStones - 1, dreamRun: run }, stats);
  }
  if (act === "stone") {
    if ((run.scripts.seal ?? 0) > 0) return { save, banner: "The maze has the pack shut." };
    if (save.stones <= 0) return { save, banner: "No waking stone." };
    const death = map.ents.find(
      (e) => e.kind === "boss" && living(run, e) && bookFor(e.enemyId ?? "").trick === "phases" && phaseIndex(run, e.id) >= 3,
    );
    if (death) {
      run.acted = true;
      pushRunLog(run, "The stone goes into the heart. Alexa spends herself.");
      const fell = fellBoss(save, run, death, 0);
      return enemyPhase({ ...fell.save, stones: Math.max(0, fell.save.stones - 1) }, stats);
    }
    // rc5-bal5: at full HP it used to spend the stone for "+0"; it now refuses without spending stone or turn.
    if (run.hp >= stats.hp) return { save, banner: STONE_FULL_LINE };
    // Waking stone heals 20% of max HP (user ruling Oct 18, 2026; GDD open point 11 / O.4), capped at max.
    const before = run.hp;
    run.hp = Math.min(stats.hp, run.hp + Math.round(stats.hp * 0.2));
    run.acted = true;
    pushRunLog(run, `The stone spends itself. +${run.hp - before}.`);
    return enemyPhase({ ...save, stones: save.stones - 1, dreamRun: run }, stats);
  }
  if (act === "reject") {
    if (run.de < 2) return { save, banner: "Reject needs 2 dream energy." };
    const foe = foeInFront(run, map, 1);
    if (!foe) return { save, banner: "Nothing in front to reject." };
    run.de -= 2;
    run.acted = true;
    const enemy = dreamEnemy(foe.enemyId ?? "", phaseIndex(run, foe.id));
    // R3 (Oct 25 11:01 AM CT): pass = Willpower / (Willpower + INT), clamped 5-95%; a fail costs 15 HP.
    if (enemy && chanceRoll(rejectChance(stats.willpower, enemy.int))) {
      run.scripts[foe.id] = (run.scripts[foe.id] ?? 0) + 1;
      const judged = bookFor(foe.enemyId ?? "").trick === "phases" && phaseIndex(run, foe.id) === 2;
      if (judged) {
        const n = 8 + stats.willpower;
        const cur = run.wounds[foe.id] ?? enemy.hp;
        pushRunLog(run, "You reject the false charge.");
        const fell = fellBoss(save, run, foe, cur - n);
        return enemyPhase(fell.save, stats);
      }
      run.scripts[`lost:${foe.id}`] = 1; // rc5-bal2: the lost step is not a turn for Real Alex's regen clock
      pushRunLog(run, "Rejected. They lose the next step.");
    } else {
      run.hp = Math.max(0, run.hp - REJECT_FAIL_HP);
      pushRunLog(run, `The reject does not land. ${REJECT_FAIL_HP}.`);
    }
    return enemyPhase({ ...save, dreamRun: run }, stats);
  }
  if ((act === "strike" || act === "focus" || act === "weave") && (run.status?.confusion ?? 0) > 0 && fx.roll(0.5)) {
    // Confusion (GDD §9.4 #1): 50% of the time the action hits a random adjacent tile instead (an empty tile wastes
    // it). Soul Gate is left out: its own gate checks run first and a wasted gate would be permanent.
    const dirs = [
      { x: 1, z: 0 },
      { x: -1, z: 0 },
      { x: 0, z: 1 },
      { x: 0, z: -1 },
    ];
    const d = dirs[Math.min(3, Math.floor(fx.statusRng.next() * 4))];
    const target = foeAt(run, map, run.x + d.x, run.z + d.z);
    if (act === "focus" || act === "weave") {
      const cost = act === "focus" ? 4 : stats.weaveCost;
      if (run.de < cost) return act === "focus" ? refuseFocus(FOCUS_NEEDS_DE_LINE, "Not enough dream energy.") : { save, banner: "Not enough dream energy." };
      run.de -= cost;
      run.dh = Math.min(stats.dhMax, run.dh + 1);
    }
    run.acted = true;
    if (focusLiftedFear) pushRunLog(run, FOCUS_CLEARS_FEAR_LINE);
    if (!target) {
      pushRunLog(run, actOutcomeLine(act, "empty"));
      pushRunLog(run, "Confused. The action goes into an empty tile.");
      return enemyPhase({ ...save, dreamRun: run }, stats);
    }
    pushRunLog(run, "Confused. The action lands on the wrong tile.");
    const hit = strikeFoe(save, run, stats, target, act);
    if (hit.save.scene === "crossroads") return hit;
    return enemyPhase(hit.save, stats);
  }
  if (act === "focus" || act === "weave") {
    const cost = act === "focus" ? 4 : stats.weaveCost;
    if (run.de < cost) return act === "focus" ? refuseFocus(FOCUS_NEEDS_DE_LINE, "Not enough dream energy.") : { save, banner: "Not enough dream energy." };
    const foe = foeInFront(run, map, act === "focus" ? 2 : 1);
    if (!foe) {
      // rc5-bal9: a refused Focus does not lift fear and says why (the untouched run comes back, plus the log line).
      if (act === "focus") return refuseFocus(FOCUS_NEEDS_FOE_LINE, "Nothing in front.");
      pushRunLog(run, actOutcomeLine(act, "none"));
      return { save: { ...save, dreamRun: run }, banner: "Nothing in front." };
    }
    run.de -= cost;
    run.dh = Math.min(stats.dhMax, run.dh + 1);
    run.acted = true;
    if (focusLiftedFear) pushRunLog(run, FOCUS_CLEARS_FEAR_LINE);
    const hit = strikeFoe(save, run, stats, foe, act);
    return enemyPhase(hit.save, stats);
  }
  if (act === "soul" || act === "strike") {
    const foe = foeInFront(run, map, act === "strike" ? stats.range : 1);
    if (!foe) {
      if (act === "strike") {
        pushRunLog(run, actOutcomeLine(act, "none"));
        return { save: { ...save, dreamRun: run }, banner: "Nothing in front." };
      }
      return { save, banner: "Nothing in front." };
    }
    if (act === "soul") {
      const low = run.hp * 100 <= stats.hp * 40;
      const hot = run.dh * 100 >= Math.max(1, stats.dhMax) * 65;
      if (run.soulUsed) return { save, banner: "Soul Gate spent" };
      if ((run.kills ?? 0) < 3) return { save, banner: `Soul Gate · ${run.kills ?? 0}/3 down` };
      if (!low) return { save, banner: "Soul Gate · health too high" };
      if (!hot) return { save, banner: "Soul Gate · dream heat low" };
    }
    run.acted = true;
    const hit = strikeFoe(save, run, stats, foe, act);
    if (hit.save.scene === "crossroads") return hit;
    return enemyPhase(hit.save, stats);
  }
  return { save, banner: null };
}

/**
 * True while a living enemy or boss on this floor is within min(6, its move) plus its reach of Alex. Conservative
 * Chebyshev proxy, ignores walls: enemyPhase itself walks 4-way Manhattan steps and checks adjacency, so this can
 * block an exit through a wall or diagonally where that enemy could not actually hit. Stand-in for "spotted" until
 * the sight spec exists (GDD 9.2 open points 2 and 7).
 */
export function engaged(save: Save): boolean {
  const run = save.dreamRun;
  if (!run) return false;
  const map = floorOf(run, save);
  return map.ents.some((e) => {
    if ((e.kind !== "enemy" && e.kind !== "boss") || !living(run, e)) return false;
    const book = bookFor(e.enemyId ?? "");
    const p = tileOf(run, e);
    const reach = Math.max(0, Math.min(6, book.mov)) + (book.range ?? 1);
    return Math.max(Math.abs(p.x - run.x), Math.abs(p.z - run.z)) <= reach;
  });
}

/**
 * Dreamstone exit option. Default (exitMidFight false): refused whenever engaged() is true. Flag on: always allowed.
 */
/**
 * rc5-bal3 (PF floor-1 pass): what the L screen says about the stairs. Shut: what opens them. Open: where they are,
 * as a tile and as steps relative to the way Alex faces (ahead/behind, left/right), so it needs no minimap.
 */
/** rc5-bal7: where tile p is relative to Alex's facing, e.g. "2 behind, 1 left" ("ahead" when in front). */
export function whereFrom(run: { x: number; z: number; facing: number }, p: { x: number; z: number }): string {
  const dx = p.x - run.x;
  const dz = p.z - run.z;
  const f = forward(run.facing);
  const r = forward((run.facing + 3) % 4);
  const ahead = dx * f.x + dz * f.z;
  const right = dx * r.x + dz * r.z;
  const parts: string[] = [];
  if (ahead) parts.push(`${Math.abs(ahead)} ${ahead > 0 ? "ahead" : "behind"}`);
  if (right) parts.push(`${Math.abs(right)} ${right > 0 ? "right" : "left"}`);
  return parts.join(", ") || "here";
}
/** rc5-bal7: the sap line. At range it says so, with where he stands; adjacent it keeps the old wording plus where. */
export function sapLine(name: string, n: number, ranged: boolean, where: string): string {
  return ranged
    ? `${name} saps your dream energy at range (${where}). -${n}.`
    : `${name} saps your dream energy (${where}). -${n}.`;
}
/** rc5-bal7: the off-screen chip text, or null. Shown for the press the sap happened in. */
export function threatChip(run: { threat?: { who: string; where: string; ranged: boolean; at: number }; pressNo?: number }): string | null {
  const t = run.threat;
  if (!t || t.at !== (run.pressNo ?? 0)) return null;
  if (/ahead/.test(t.where) && !/behind|left|right/.test(t.where)) return null; // in front: on screen already
  return `${t.who} · ${t.where}${t.ranged ? " · at range" : ""}`;
}
/** Real Alex's fear-step DE sap (dominant trick). Unchanged amount; named so the log line and tests share it. */
export const SAP_DE = 3;
/** Real Alex's slip (user, Oct 25 2026 1:10 PM CT): hits in a row before the next one does no damage. */
export const REAL_ALEX_SLIP = { after: 4 };
export const REAL_ALEX_SLIP_LINE = "Real Alex slips this hit: four clean hits in a row, the next one does not land.";
export const STONE_FULL_LINE = "Health is already full. The waking stone stays in your pocket.";
export const FOOD_FULL_LINE = "Health and dream energy are already full. The dream food stays in the pack.";

export function stairsHint(save: Save): { open: boolean; title: string; where: string | null; body: string } | null {
  const run = save.dreamRun;
  if (!run) return null;
  const map = floorOf(run, save);
  const st = map.ents.find((e) => e.kind === "stairs");
  const hasBoss = map.ents.some((e) => e.kind === "boss");
  const last = run.floor >= hallFloors(run.dungeon);
  if (!run.bossDown || !st) {
    const left = map.ents.filter((e) => (hasBoss ? e.kind === "boss" : e.kind === "enemy") && !run.cleared.includes(e.id)).length;
    // rc5-bal8c (PF: F1 showed only "No way out yet"): the stairs are known from the start, so the L screen points at
    // them even while they are shut, and says what opens them.
    const where = st ? `Stairs ${whereFrom(run, st)} · tile ${st.x}, ${st.z}` : null;
    const what = hasBoss ? (left === 1 ? "boss" : "bosses") : left === 1 ? "foe" : "foes";
    return {
      open: false,
      title: "No way out yet",
      where: where && where.replace("Stairs here ·", "You are on the stairs ·"),
      body: `Clear the floor to open them (${left} ${what} left).`,
    };
  }
  const dx = st.x - run.x;
  const dz = st.z - run.z;
  const f = forward(run.facing);
  const r = forward((run.facing + 3) % 4); // a "right" turn is facing + 3 (stepDream)
  const ahead = dx * f.x + dz * f.z;
  const right = dx * r.x + dz * r.z;
  const parts: string[] = [];
  if (ahead) parts.push(`${Math.abs(ahead)} ${ahead > 0 ? "ahead" : "behind"}`);
  if (right) parts.push(`${Math.abs(right)} ${right > 0 ? "right" : "left"}`);
  return {
    open: true,
    title: "The stairs are open",
    where: parts.length ? `Stairs ${parts.join(", ")} · tile ${st.x}, ${st.z}` : `You are on the stairs · tile ${st.x}, ${st.z}`,
    body: last ? "They end the hall." : `They go down to floor ${run.floor + 1}.`,
  };
}

/**
 * rc5-bal8c (PF: MV dropped on a press while the banner still said "Wall."): the grid kept the previous press's banner
 * when a step produced none, so a stale "Wall." sat over a step that had spent a move. A bump never spends a move
 * (stepDream returns the save untouched); the banner now always belongs to the press that just ran.
 */
export function stepBanner(r: { banner?: string | null }): string | null {
  return r.banner ?? null;
}

export function exitBlocked(save: Save): boolean {
  return !DREAMSTONE.exitMidFight && engaged(save);
}

export function useExitStone(save: Save): Save {
  if (save.scene !== "dungeon" || (save.dreamStones ?? 0) < 1 || exitBlocked(save)) return save;
  return { ...save, dreamStones: save.dreamStones - 1, dreamRun: null, scene: "crossroads" };
}

export function resetEntry(save: Save): Save {
  const run = save.dreamRun;
  if (!run) return { ...save, scene: "crossroads", combat: null };
  const map = floorOf(run, save);
  return {
    ...save,
    scene: "dungeon",
    combat: null,
    dreamRun: { ...run, x: map.entry.x, z: map.entry.z, facing: 0 },
  };
}

export function syncSim(run: DreamRun, sim: { x: number; z: number; yaw: number; speed: number }) {
  sim.x = run.x * TILE;
  sim.z = run.z * TILE;
  sim.yaw = run.facing * (Math.PI / 2);
  sim.speed = 0;
}

export const HALL_NAME: Record<DungeonId, string> = {
  factory: "Dream Factory",
  palace: "Memory Palace",
  labyrinth: "Subconscious Labyrinth",
  nightmare: "Nightmare Realm",
};

export const DUNGEON_BLURB: Record<DungeonId, string> = {
  factory: "Dream Factory. The shift that builds a worse you.",
  palace: "Memory Palace. Rooms that remember you wrong.",
  labyrinth: "Subconscious Labyrinth. Every turn is a thought you did not finish.",
  nightmare: "Nightmare Realm. The city with the lights off inside your head.",
};

const LATER_ROOMS = ["anya_room_done", "jess_room_done", "sarah_room_done", "olivia_room_done"] as const;

export function hallLock(id: DungeonId, save: Save): string | null {
  if (id === "factory") return null;
  if (id === "palace") {
    if (save.flags.dung_factory && save.flags.mirror_dead) return null;
    return "The Memory Palace is later. Walk the Dream Factory to its last floor, and put the mirror on the old factory floor down.";
  }
  if (id === "labyrinth") {
    if (!save.flags.dung_palace) return "The Subconscious Labyrinth opens after the Memory Palace. Not before.";
    if (!LATER_ROOMS.some((f) => save.flags[f])) {
      return "The labyrinth waits on the city. One later room has to be real first. Argyle, Taylor, Wells, or the Edgewater gate.";
    }
    return null;
  }
  if (!save.flags.dung_labyrinth) return "The Nightmare Realm is last. The labyrinth has to be walked to the end.";
  if (LATER_ROOMS.filter((f) => save.flags[f]).length < 2) {
    return "The nightmare needs more of that later story. Two of those rooms, not one.";
  }
  return null;
}

export function hallEpilogue(id: DungeonId): string {
  if (id === "factory") return "The Dream Factory is done. The Memory Palace stays shut until the old factory’s mirror is down.";
  if (id === "palace") return "The Memory Palace is done. The Subconscious Labyrinth waits until a later room in the city is real.";
  if (id === "labyrinth") return "The labyrinth is done. The Nightmare Realm is last, and it wants a second of those later rooms.";
  return "The Nightmare Realm goes quiet. Death breaks. That was the last hall.";
}

export function dreamPadLine(dungeon: DungeonId, save: Save): Line {
  const run = save.dreamRun;
  const name = HALL_NAME[dungeon];
  if (run && run.dungeon !== dungeon) {
    return { speaker: "Alexa", text: "One hall at a time. Finish it, or wake up. The crossroads will not stack two dreams." };
  }
  if (run && run.dungeon === dungeon) {
    return {
      speaker: "Alexa",
      text: `${name}. Floor ${run.floor} is still open.`,
      choices: [{ label: "Go back in", effects: [{ op: "scene", id: "dungeon" }] }],
    };
  }
  const locked = hallLock(dungeon, save);
  if (locked) return { speaker: "Alexa", text: locked };
  return {
    speaker: "Alexa",
    text: `${DUNGEON_BLURB[dungeon]} Five floors, fought on the tiles. Dream energy pays for the weave and comes back a little each turn. Dream heat is only for Soul Gate. A rare Dreamstone gives back a tenth of your dream energy, or opens the way out. Falling costs half of what you carry and drops you here, whole. The stall takes Dreamage.`,
    choices: [
      { label: "Harder strike", effects: [{ op: "dreamEnter", dungeon, boon: "strike" }] },
      { label: "Extra guard", effects: [{ op: "dreamEnter", dungeon, boon: "guard" }] },
      { label: "Dreamage cache", effects: [{ op: "dreamEnter", dungeon, boon: "stone" }] },
    ],
  };
}

export function driverColor(id: CharacterId): string {
  const map: Record<CharacterId, string> = {
    riley: "#c43b55",
    amber: "#3f6b45",
    lily: "#c4894a",
    anya: "#6a4e86",
    jess: "#b5523c",
    sarah: "#314158",
    olivia: "#2a2a2a",
  };
  return map[id];
}
