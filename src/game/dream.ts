import type { CharacterId, DungeonId, Save, StatId } from "./types";

export type ElementId = "body" | "mind" | "memory" | "dream" | "heat";
export type GearSlot = "weapon" | "head" | "chest" | "arms" | "legs" | "feet";
export type PatternStep = "close" | "strike" | "mind" | "fear" | "blur" | "brace" | "charge" | "reject" | "drain";

export type Trick =
  | "poison"
  | "overclock"
  | "shock"
  | "absorb"
  | "steal"
  | "buff"
  | "reflect"
  | "reflectMind"
  | "reflectAny"
  | "nullify"
  | "mimic"
  | "bleed"
  | "summon"
  | "pull"
  | "mend"
  | "web"
  | "leech"
  | "shell"
  | "revive"
  | "twice"
  | "venom"
  | "ambush"
  | "tremor"
  | "harden"
  | "scream"
  | "erase"
  | "aura"
  | "gallery"
  | "dominant"
  | "regret"
  | "puppet"
  | "linked"
  | "light"
  | "maze"
  | "camera"
  | "chains"
  | "heart"
  | "strings"
  | "rush"
  | "honest"
  | "crown"
  | "phases";

export type PhaseStats = {
  name: string;
  hp: number;
  atk: number;
  def: number;
  int: number;
  res: number;
  spd: number;
  hit: number;
};

export type BookEntry = {
  id: string;
  name: string;
  hall?: DungeonId;
  role?: "mob" | "boss" | "support";
  apex?: boolean;
  /** Story-sheet bosses. The journal prints the sheet. Combat squeezes those numbers onto the grid. */
  story?: boolean;
  phases?: PhaseStats[];
  element: ElementId;
  mov: number;
  range?: number;
  pattern: PatternStep[];
  look: string;
  note: string;
  hp: number;
  de: number;
  atk: number;
  def: number;
  int: number;
  res: number;
  spd: number;
  hit: number;
  weak?: ElementId;
  resist?: ElementId;
  trick?: Trick;
};

export type GearDef = {
  id: string;
  name: string;
  slot: GearSlot;
  element?: ElementId;
  atk?: number;
  def?: number;
  int?: number;
  res?: number;
  hit?: number;
  spd?: number;
  mov?: number;
  range?: number;
  price: number;
  blurb: string;
};

/** Body beats Mind, Mind beats Memory, Memory beats Dream, Dream beats Heat, Heat beats Body. */
const BEATS: Record<ElementId, ElementId> = {
  body: "mind",
  mind: "memory",
  memory: "dream",
  dream: "heat",
  heat: "body",
};

export const ELEMENT_CHART: { from: string; beats: string }[] = [
  { from: "Body", beats: "Mind" },
  { from: "Mind", beats: "Memory" },
  { from: "Memory", beats: "Dream" },
  { from: "Dream", beats: "Heat" },
  { from: "Heat", beats: "Body" },
];

export function elementMod(from: ElementId, against: ElementId): number {
  if (BEATS[from] === against) return 1.25;
  if (BEATS[against] === from) return 0.8;
  return 1;
}

// Gear stats x1.3 (rounded half away from 0; MOV, range, price unscaled) to match Alex's +30% base (grid_items2_1025 gear scaling, user-confirmed Oct 25, 2026).
export const GEAR: GearDef[] = [
  { id: "sword", name: "Dream sword", slot: "weapon", element: "body", atk: 4, range: 1, price: 12, blurb: "A plain edge. Body against whatever is in front." },
  { id: "axe", name: "Dream axe", slot: "weapon", element: "body", atk: 5, hit: -1, range: 1, price: 14, blurb: "Heavy. Easier to see coming." },
  { id: "spear", name: "Dream spear", slot: "weapon", element: "body", atk: 3, hit: 1, range: 2, price: 14, blurb: "Two tiles, straight ahead." },
  { id: "staff", name: "Dream staff", slot: "weapon", element: "dream", int: 4, range: 2, price: 14, blurb: "Dream against Heat. The weave likes it." },
  { id: "bow", name: "Dream bow", slot: "weapon", element: "memory", atk: 3, hit: 3, range: 3, price: 16, blurb: "Memory, three tiles down the line." },
  { id: "gun", name: "Dream gun", slot: "weapon", element: "heat", atk: 4, hit: 1, range: 3, price: 18, blurb: "Heat. Loud in a place that should be quiet." },
  { id: "gloves", name: "Dream gloves", slot: "weapon", element: "body", atk: 3, spd: 1, range: 1, price: 10, blurb: "Close. A little quicker." },
  { id: "claws", name: "Dream claws", slot: "weapon", element: "heat", atk: 4, spd: 1, range: 1, price: 12, blurb: "Heat in the hands." },
  { id: "cap", name: "Cap", slot: "head", def: 1, price: 8, blurb: "A little off the top of a hit." },
  { id: "coat", name: "Coat", slot: "chest", def: 3, price: 12, blurb: "The honest piece of armor." },
  { id: "wraps", name: "Wraps", slot: "arms", res: 1, price: 8, blurb: "Against the story, not the fist." },
  { id: "trousers", name: "Trousers", slot: "legs", def: 1, price: 8, blurb: "Enough to matter on a bad tile." },
  { id: "boots", name: "Boots", slot: "feet", mov: 1, spd: 1, price: 10, blurb: "One more tile on your turn." },
];

const GEAR_BY_ID = new Map(GEAR.map((g) => [g.id, g]));

export function gearById(id: string): GearDef | undefined {
  return GEAR_BY_ID.get(id);
}

export function emptyGear(): Record<GearSlot, string | null> {
  return { weapon: null, head: null, chest: null, arms: null, legs: null, feet: null };
}

/**
 * Dream currency (User decision, Oct 18, 2026, 3:48 PM CT; GDD 9.2(a)): Dreamage. The save keeps the field name
 * `dreamCoins` (and the effect op `dreamCoin`) so every old `wcd-save-v1` save loads unchanged; only the name shown
 * to the player changed.
 */
export const CURRENCY = "Dreamage";

/**
 * Dreamstone (User decision, Oct 18, 2026, 3:27 / 3:28 PM CT; GDD 9.1): a use item with two options, restore 10% of
 * dream energy or exit the dungeon (Disgaea-style). No HP heal. "Of max DE" is the GDD author's reading.
 */
export const DREAMSTONE_HEAL = 16;
export const DREAMSTONE_DREAMAGE = 6;
export const DREAMSTONE: { deShare: number; exitMidFight: boolean } = {
  deShare: 0.1,
  /**
   * Locked (default false): the exit works only while no enemy has spotted Alex. Known stand-in until the sight
   * spec lands: "spotted" is approximated by dungeon.ts engaged() (a living enemy within min(6, move) plus reach,
   * Chebyshev, walls ignored), not real sight. Flip to true to allow the exit at any time.
   */
  exitMidFight: false,
};

/**
 * Balance lock (user, Oct 25, 2026; grid_final_1025 / grid_items2_1025): DE regen is 5% of max DE, only on turns
 * Alex ends on the tile he started on (replaces the flat +4 per turn). Alex base HP/DE/ATK/DEF/INT/RES/SPD/HIT are
 * x1.3 (WIL is merged into RES as Willpower, Oct 25 11:00 AM CT). Gear is scaled separately (GEAR table x1.3) and added after the base multiplier.
 */
export const DE_REGEN_SHARE = 0.05;
export const ALEX_BASE_MULT = 1.3;

/** DE regained at the start of a player turn: round(5% of max DE), at least 1, and 0 if Alex moved. */
export function deRegen(maxDe: number, stayed: boolean): number {
  return stayed ? Math.max(1, Math.round(maxDe * DE_REGEN_SHARE)) : 0;
}

/**
 * rc5-bal (user, Oct 25 2026 11:59 AM CT via GM; spec "Alex HP, floor mob pools and reflect"): Alex's L1 max HP in
 * the build is 200 after the x1.3, replacing 52. The build's level growth is kept (alexBase(26 + 4 x Physical + 2L),
 * ~+2.6 per level), so this flat amount sits on top of it: alexBase(40) = 52 at L1, + 148 = 200. Always read max HP
 * from sheet()/gridStats() at runtime; never copy the 200.
 */
export const ALEX_HP_FLAT = 148;
/** Max HP before rc5-bal (no flat add): old saves' run HP is scaled by newMax / oldMax on load. */
export function alexHpMax(phy: number, level: number, flat = true): number {
  return alexBase(26 + phy * 4 + level * 2) + (flat ? ALEX_HP_FLAT : 0);
}

/** Alex's base stat x1.3, rounded half up. */
export function alexBase(n: number): number {
  return Math.round(n * ALEX_BASE_MULT);
}

/**
 * Combat-scale enemy INT (GM add-on, Oct 25 2026; MR grid_scale_1025.md "mixed-scale bug"). Raw sheet INT
 * (BookEntry.int, e.g. Mirror Self 40 / Real Alex 55) must never reach fearLandChance / rejectChance: against a
 * build Willpower of ~5 it would read 89-92% fear and 8-11% Reject. Only scaledBook's band() / mob path mints this
 * brand (plus authoredCombatInt for the old battle's hand-made ENEMIES table, already at combat scale).
 */
declare const SCALED_INT: unique symbol;
export type ScaledInt = number & { readonly [SCALED_INT]: true };
/** Highest INT any scaled enemy can have: band() tops out at 14; mobs are sheet/5 (max 10); ENEMIES max 9. */
export const SCALED_INT_MAX = 14;

function scaledInt(n: number): ScaledInt {
  return n as ScaledInt;
}

/** Old-battle ENEMIES (content.ts) are authored at combat scale already; brand them through the same guard. */
export function authoredCombatInt(n: number): ScaledInt {
  return assertScaledInt(n);
}

/**
 * Strict mode for the scaled-INT guard: throw in dev/test, clamp in production (GM, Oct 25 2026: a throw mid-fight
 * would crash the game). A test can force either mode with globalThis.__WCD_STRICT_INT__ (true / false); otherwise
 * Vite's import.meta.env.DEV decides. Under node --test import.meta.env is undefined, which reads as production.
 */
function strictInt(): boolean {
  const flag = (globalThis as { __WCD_STRICT_INT__?: boolean }).__WCD_STRICT_INT__;
  if (typeof flag === "boolean") return flag;
  return (import.meta as { env?: { DEV?: boolean } }).env?.DEV === true;
}

const warnedInt = new Set<string>();

/**
 * Runtime backstop for the brand: a value above SCALED_INT_MAX can only be a raw sheet INT. Dev/test: throws.
 * Production: clamps to 0..SCALED_INT_MAX (NaN -> 0) and warns once per offending value.
 */
export function assertScaledInt(n: number): ScaledInt {
  if (Number.isFinite(n) && n >= 0 && n <= SCALED_INT_MAX) return n as ScaledInt;
  const msg = `enemy INT ${n} is not combat-scale (max ${SCALED_INT_MAX}); pass the scaledBook value, not BookEntry.int`;
  if (strictInt()) throw new RangeError(msg);
  const key = String(n);
  if (!warnedInt.has(key)) {
    warnedInt.add(key);
    console.warn(`[wcd] ${msg}. Clamped.`);
  }
  const clamped = Number.isNaN(n) ? 0 : Math.min(SCALED_INT_MAX, Math.max(0, n));
  return clamped as ScaledInt;
}

/**
 * Pair-ratio resist chance (Oct 25, 2026 status spec, "Resist formulas"): attack / (attack + resist), as a whole
 * percent rounded to nearest, clamped 5-95%. Returned as a 0..1 probability. Used with Willpower vs INT for fear
 * and Reject here; the status-effects diff reuses it for DEF vs ATK and SPD vs HIT.
 */
export function resistChance(attack: number, resist: number): number {
  const a = Math.max(0, attack);
  const r = Math.max(0, resist);
  const pct = a + r > 0 ? Math.round((100 * a) / (a + r)) : 50;
  return Math.min(95, Math.max(5, pct)) / 100;
}

/** Willpower resist (fear, and later Confusion/Stun/Curse/Buff Erase): enemy INT / (INT + Alex Willpower), 5-95%. */
export function willpowerResist(enemyInt: number, willpower: number): number {
  return resistChance(enemyInt, willpower);
}

/** Fear land chance (user ruling Oct 25 10:31 AM CT, F1): enemy INT / (INT + Alex Willpower), clamped 5-95%. */
export function fearLandChance(enemyInt: ScaledInt, willpower: number): number {
  return willpowerResist(assertScaledInt(enemyInt), willpower);
}

/** Reject R3 (user ruling Oct 25 11:01 AM CT): Willpower / (Willpower + enemy INT), clamped 5-95% (GM ruling). */
export function rejectChance(willpower: number, enemyInt: ScaledInt): number {
  return resistChance(willpower, assertScaledInt(enemyInt));
}

/** A failed Reject costs a flat 15 HP (R3, canon). */
export const REJECT_FAIL_HP = 15;

/** One probability roll. Kept as a single seam so tests can stub Math.random. */
export function chanceRoll(p: number): boolean {
  return Math.random() < p;
}

/** Dream food (GDD O.7(b), user-confirmed Oct 25, 2026; was flat +12 HP / +6 DE): 10% max HP and 15% max DE, each at least 1. */
export const FOOD = { hpShare: 0.1, deShare: 0.15 };
export function foodHeal(maxHp: number, maxDe: number): { hp: number; de: number } {
  return { hp: Math.max(1, Math.round(maxHp * FOOD.hpShare)), de: Math.max(1, Math.round(maxDe * FOOD.deShare)) };
}

/**
 * Lily's chocolate (user, Oct 25 2026 11:37 / 11:41 / 11:42 AM CT; spec L66-69): accepting refills 25% of Alex's
 * CURRENT max DE, read at runtime, rounded half up (max 21 -> 5; sheet max 78 -> 20). Never hard-code the 20.
 * It no longer clears Shaken; nothing causes Shaken any more.
 */
export const CHOCOLATE = { deShare: 0.25, affinity: 5 };
export function chocolateDe(maxDe: number): number {
  return Math.round(maxDe * CHOCOLATE.deShare);
}

/** DE a Dreamstone restores: round(10% of max DE), at least 1. */
export function dreamstoneDe(maxDe: number): number {
  return Math.max(1, Math.round(maxDe * DREAMSTONE.deShare));
}

/**
 * rc5-bal7 (PF: Pack said 6 stones, the Stone button 7): the one source for every stone count on screen (Pack,
 * crossroads Pack, Stone button, header, L screen). A legacy bag row "stone"/"dreamstone" folds into the counter
 * and is not listed again as a bag row.
 */
export function packCounts(save: { stones?: number; dreamStones?: number; bag?: { id: string; qty: number }[] }) {
  const bag = save.bag ?? [];
  const extra = (id: string) => bag.filter((r) => r.id === id).reduce((n, r) => n + r.qty, 0);
  return {
    stones: Math.max(0, (save.stones ?? 0) + extra("stone")),
    dreamStones: Math.max(0, (save.dreamStones ?? 0) + extra("dreamstone")),
    rows: bag.filter((r) => r.id !== "stone" && r.id !== "dreamstone"),
  };
}

/** rc5-bal7: a bag row's display name (gear, or a shop item such as "Dream food"); the raw id only as a last resort. */
export function bagName(id: string): string {
  return gearById(id)?.name ?? SHOP.find((s) => s.id === id)?.name ?? id;
}

export const SHOP = [
  { id: "food", name: "Dream food", price: 4, blurb: "Restores health and dream energy. Not heat." },
  { id: "stone", name: "Waking stone", price: 8, blurb: "The pocket stone. It heals in a fight." },
  ...GEAR.filter((g) => ["sword", "staff", "bow", "cap", "coat", "boots"].includes(g.id)).map((g) => ({
    id: g.id,
    name: g.name,
    price: g.price,
    blurb: g.blurb,
  })),
];

export const DROP_GEAR = ["sword", "axe", "spear", "staff", "bow", "gloves", "claws", "cap", "coat", "wraps", "trousers", "boots"];

/** The enemy book. Printed stats are the sheet. The hall scales them onto the grid. */
function foe(
  hall: DungeonId,
  id: string,
  name: string,
  element: ElementId,
  stats: [number, number, number, number, number, number, number, number, number],
  pattern: PatternStep[],
  look: string,
  note: string,
  extra?: Partial<BookEntry>,
): BookEntry {
  const [hp, de, atk, def, intel, res, spd, hit, mov] = stats;
  return {
    id,
    name,
    hall,
    role: "mob",
    element,
    hp,
    de,
    atk,
    def,
    int: intel,
    res,
    spd,
    hit,
    mov,
    pattern,
    look,
    note,
    ...extra,
  };
}

export const ENEMY_BOOK: BookEntry[] = [
  foe("factory", "gearling", "Gearling", "body", [100, 50, 20, 10, 15, 10, 25, 75, 3], ["close", "strike", "blur"], "Small clockwork thing. The head is a spinning gear.", "Moves off the line, then the gear. Weak to magic.", { weak: "mind" }),
  foe("factory", "smoke-wraith", "Smoke Wraith", "mind", [120, 60, 15, 20, 20, 15, 20, 70, 4], ["blur", "mind", "close"], "Smoke with mechanical eyes.", "Smog cuts visibility. The poison stays after the hit.", { trick: "poison" }),
  foe("factory", "cog-titan", "Cog Titan", "body", [300, 80, 50, 40, 10, 20, 10, 90, 2], ["charge", "strike", "strike"], "A robot with cogs in the chest.", "Slow, then not. Below half health it overclocks.", { trick: "overclock" }),
  foe("factory", "wireling", "Wireling", "heat", [150, 40, 25, 15, 25, 10, 30, 80, 5], ["close", "strike", "mind"], "A person made of sparking wire.", "Weak to a plain hit. Breaking it shocks whoever is close.", { weak: "body", trick: "shock" }),
  foe("factory", "holo-worker", "Holo-Worker", "dream", [80, 30, 10, 5, 30, 25, 40, 85, 6], ["blur", "blur", "mind"], "A glitch in a wrench, holding itself together.", "Copies of it get in the way. Weak to a focused mind.", { weak: "mind" }),
  foe("factory", "forge-sentinel", "Forge Sentinel", "heat", [200, 90, 40, 30, 10, 35, 15, 85, 3], ["close", "strike", "strike"], "A flaming frame. Metal drips off it.", "Fire around its tile. Heat barely touches it.", { resist: "heat", trick: "tremor" }),
  foe("factory", "dream-smelter", "Dream Smelter", "body", [350, 100, 60, 50, 5, 30, 5, 60, 1], ["strike", "close", "strike"], "A furnace with claw arms.", "Swallows a hurt thing nearby and mends. The sheet calls it weak to cold. This hall has no cold.", { trick: "absorb" }),
  foe("factory", "steelwing-moth", "Steelwing Moth", "body", [90, 40, 30, 10, 20, 10, 50, 80, 7], ["strike", "close", "strike"], "A moth with razor wings.", "Fast. The shards reach three tiles.", { range: 3 }),
  foe("factory", "bolt-gremlin", "Bolt Gremlin", "heat", [60, 20, 15, 5, 10, 10, 60, 75, 8], ["close", "strike", "blur"], "Bolts and wire, and too quick.", "A chance to pull the weapon off you, or a Dreamage if the hands are empty.", { trick: "steal" }),
  foe("factory", "overseer-drone", "Overseer Drone", "mind", [100, 50, 20, 20, 40, 30, 30, 90, 4], ["mind", "brace", "strike"], "A hovering orb of lenses.", "Buffs whatever stands near it. Weak to a focused mind.", { weak: "mind", trick: "buff", range: 2 }),

  foe("palace", "fragment-warden", "Fragment Warden", "body", [120, 70, 25, 25, 15, 15, 20, 85, 4], ["brace", "strike", "close"], "A knight of glass shards.", "A share of a physical hit comes back.", { trick: "reflect" }),
  foe("palace", "faded-figure", "Faded Figure", "memory", [100, 40, 10, 10, 30, 20, 25, 75, 5], ["blur", "mind", "fear"], "A silhouette with the face rubbed out.", "Wipes a guard and blurs the next swing.", { trick: "erase" }),
  foe("palace", "timekeeper", "Timekeeper Apparition", "memory", [200, 60, 15, 20, 50, 40, 15, 70, 3], ["brace", "mind", "reject"], "A clock with hands for arms.", "The first hit that lands does nothing.", { trick: "nullify" }),
  foe("palace", "echo-lurker", "Echo Lurker", "mind", [80, 30, 20, 10, 25, 10, 35, 85, 6], ["strike", "mind", "close"], "A shadow that answers in your voice.", "Hits back at half of what you just did.", { trick: "mimic" }),
  foe("palace", "memory-phantasm", "Memory Phantasm", "dream", [150, 50, 25, 15, 40, 30, 20, 80, 4], ["fear", "mind", "blur"], "A photograph that will not hold still.", "Fear, then the story, then the blur."),
  foe("palace", "paper-sentinel", "Paper Sentinel", "body", [50, 20, 10, 5, 20, 15, 30, 70, 4], ["close", "strike", "blur"], "A person of crumpled paper.", "Thin. Heat ruins it. The cut keeps bleeding.", { weak: "heat", trick: "bleed" }),
  foe("palace", "shattered-ideal", "Shattered Ideal", "body", [250, 80, 30, 50, 10, 20, 10, 85, 2], ["brace", "strike", "strike"], "A cracked gold statue with light in the cracks.", "Harder when something else is still standing. Magic slides off.", { resist: "mind", trick: "aura" }),
  foe("palace", "memory-keeper", "Memory Keeper", "memory", [120, 60, 20, 20, 50, 40, 15, 80, 3], ["mind", "close", "brace"], "A librarian with books for hands.", "A lost memory swings with it, at half the force.", { trick: "summon" }),
  foe("palace", "repressed-guardian", "Repressed Guardian", "body", [200, 100, 40, 30, 15, 25, 20, 75, 3], ["close", "strike", "fear"], "Armor, and chains off the arms.", "Drags you a tile closer, then the hit.", { trick: "pull" }),
  foe("palace", "nostalgia-sprite", "Nostalgia Sprite", "dream", [50, 20, 10, 5, 50, 30, 50, 90, 8], ["mind", "close", "blur"], "A small light that will not pick a color.", "Mends a hurt ally a little, every turn it can.", { trick: "mend" }),

  foe("labyrinth", "maze-walker", "Maze Walker", "mind", [140, 50, 20, 20, 25, 20, 30, 80, 5], ["close", "brace", "strike"], "A body written over with shifting corridors.", "Closes a path on you. The next turn your feet stay.", { trick: "web" }),
  foe("labyrinth", "thought-devourer", "Thought Devourer", "mind", [100, 70, 15, 10, 40, 30, 20, 75, 4], ["mind", "drain", "close"], "A brain with tendrils.", "Takes dream energy, then the thought."),
  foe("labyrinth", "fragmented-mind", "Fragmented Mind", "memory", [180, 60, 25, 25, 30, 15, 15, 70, 4], ["mind", "brace", "strike"], "Mirror shards, and faces that are not yours.", "Sends part of a mental hit back.", { trick: "reflectMind" }),
  foe("labyrinth", "memory-spider", "Memory Spider", "body", [80, 40, 15, 10, 20, 15, 40, 85, 6], ["close", "strike", "blur"], "Translucent legs, a glowing core.", "The web holds your next step. Heat ruins the silk.", { weak: "heat", trick: "web" }),
  foe("labyrinth", "lost-shadow", "Lost Shadow", "heat", [120, 30, 30, 10, 20, 15, 25, 80, 5], ["close", "strike", "strike"], "Black, with eyes that flicker.", "A melee hit gives some of the hurt back to it.", { trick: "leech" }),
  foe("labyrinth", "ego-shield", "Ego Shield", "body", [200, 80, 35, 40, 10, 20, 10, 85, 3], ["brace", "strike", "close"], "Gold, cracked, too bright.", "Once it is under half, one hit does not land.", { trick: "shell" }),
  foe("labyrinth", "dream-weaver", "Dream Weaver", "dream", [90, 50, 20, 10, 40, 30, 20, 85, 4], ["mind", "close", "brace"], "Thread for arms. It stitches the air.", "Mends the hurt and can pull one fallen thing back up.", { trick: "revive" }),
  foe("labyrinth", "mind-maw", "Mind Maw", "body", [250, 70, 40, 30, 20, 20, 15, 75, 2], ["close", "strike", "strike"], "A mouth with the eyes on the inside.", "Pulls you in, then bites.", { trick: "pull" }),
  foe("labyrinth", "flicker-phantom", "Flicker Phantom", "mind", [100, 30, 10, 10, 50, 40, 50, 90, 6], ["blur", "fear", "mind"], "Here, then a tile over, then not.", "Blur, fear, then the story."),
  foe("labyrinth", "subconscious-soldier", "Subconscious Soldier", "body", [300, 100, 50, 50, 15, 25, 10, 80, 2], ["brace", "strike", "strike"], "Faceless, and covered in runes.", "Stands in front of the smaller ones. A share of any hit comes back.", { trick: "reflectAny" }),

  foe("nightmare", "shadow-beast", "Shadow Beast", "heat", [180, 60, 40, 30, 15, 20, 35, 85, 6], ["close", "strike", "charge"], "A wolf of shadow. The eyes are the solid part.", "It closes, then hits. The sheet says a dark hit makes it worse. This hall has no dark."),
  foe("nightmare", "hollow-specter", "Hollow Specter", "memory", [100, 40, 20, 10, 30, 30, 25, 80, 5], ["drain", "mind", "fear"], "Bone under a torn black robe.", "The hit takes life with it.", { trick: "leech" }),
  foe("nightmare", "nightmare-rider", "Nightmare Rider", "heat", [250, 80, 50, 40, 20, 25, 30, 85, 7], ["charge", "strike", "strike"], "A figure on a black horse that is on fire.", "The charge is the point. A plain weapon skates.", { resist: "body" }),
  foe("nightmare", "wailing-widow", "Wailing Widow", "mind", [120, 40, 15, 10, 50, 40, 15, 85, 4], ["fear", "mind", "strike"], "Pale, in a black dress, eyes full of light.", "The scream is fear, and the cut after it.", { trick: "scream" }),
  foe("nightmare", "void-serpent", "Void Serpent", "dream", [200, 70, 35, 30, 20, 30, 40, 90, 5], ["strike", "strike", "mind"], "A snake with starry scales.", "Strikes twice, and the bite stays. The sheet's dark speed isn't in this hall.", { trick: "venom" }),
  foe("nightmare", "umbra-knight", "Umbra Knight", "body", [300, 100, 60, 50, 10, 30, 15, 80, 3], ["strike", "charge", "strike"], "Black plate. Red where the eyes should be.", "The sword is the whole argument. Below half, magic finds less.", { trick: "harden" }),
  foe("nightmare", "creeping-fear", "Creeping Fear", "mind", [150, 50, 20, 20, 40, 40, 20, 85, 4], ["fear", "mind", "close"], "Dark, and the hands in it.", "Fear first. Then the thought."),
  foe("nightmare", "twilight-stalker", "Twilight Stalker", "heat", [120, 30, 30, 10, 30, 20, 50, 85, 6], ["close", "strike", "blur"], "It is the shadow until the eyes.", "The first hit from hiding is the one that matters.", { trick: "ambush" }),
  foe("nightmare", "rift-lurker", "Rift Lurker", "dream", [110, 50, 25, 15, 35, 30, 25, 80, 5], ["mind", "close", "strike"], "Too many joints. Runes on the chest.", "Something small comes out of it and swings too.", { trick: "summon" }),
  foe("nightmare", "abyss-titan", "Abyss Titan", "heat", [500, 120, 70, 60, 25, 40, 10, 75, 2], ["charge", "strike", "strike"], "A shadow big enough to have weather. Light in the cracks.", "Slow. The floor shakes a tile past its hands.", { trick: "tremor" }),

  foe("factory", "mirror-self", "Mirror Self", "mind", [450, 90, 35, 30, 40, 35, 25, 50, 4], ["fear", "blur", "strike"], "Glass versions of you. One slouched, one nervous, one cold.", "They trade which self is speaking. Fear, a blur, and a share of a physical hit comes back. Break one and the others hit harder.", { role: "boss", story: true, trick: "gallery" }),
  foe("factory", "real-alex", "Real Alex", "mind", [900, 220, 85, 60, 55, 45, 30, 60, 4], ["fear", "drain", "strike"], "The colder draft. Gears in the ribs, mirror in the skin.", "Three moods on one health bar. Fear and a drain, then clones in the swing, then the room. A heavy hit buys him a moment where the next one fails. Will in the sheet makes the cut land harder. The fifth floor.", { role: "boss", apex: true, story: true, trick: "dominant", weak: "mind" }),

  foe("palace", "puppetmaster", "The Puppetmaster", "mind", [1600, 880, 110, 80, 190, 70, 135, 188, 5], ["fear", "mind", "strike"], "Ink in your shape. Strings where the hands should be.", "The strings hold your next step and wipe a guard. Below half the strings snap: he hits harder and takes hits harder. Lily's light, if she is still up, keeps a share of it off you. Will and a focused mind land cleaner.", { role: "boss", story: true, trick: "puppet", weak: "mind" }),
  foe("palace", "lily-light", "Lily's Light", "dream", [800, 800, 40, 50, 70, 180, 130, 90, 4], ["brace"], "Lily, if the light got to her first. White-gold, and not aiming at you.", "She does not fight you. She takes fear off, gives a little health back, and stands in front of part of his hit. If the light breaks, he is worse.", { role: "support", story: true }),
  foe("palace", "conscious-core", "Conscious Core", "memory", [6500, 6600, 80, 100, 220, 110, 15, 80, 1], ["mind", "fear", "blur"], "A sphere of old failures, with books and torn photographs in orbit.", "Regret lowers the next swing. A plain hit does less. Focus and Weave do more. That is the acceptance. Until it is worn down, a Weave does not stun it. The fifth floor.", { role: "boss", apex: true, story: true, trick: "regret", weak: "mind" }),

  foe("labyrinth", "what-if-ceo", "CEO Alex", "mind", [3800, 420, 90, 95, 185, 70, 60, 190, 3], ["strike", "mind", "fear"], "The older one in a clean suit. None of the warmth.", "One of three doors. They fight together. Dropping one takes a quarter off the other two.", { role: "boss", story: true, trick: "linked" }),
  foe("labyrinth", "what-if-musician", "Musician Alex", "dream", [3500, 1380, 100, 60, 75, 165, 145, 188, 5], ["strike", "mind", "close"], "Hollow eyes, and a guitar that does not sound like music.", "One of three doors. Fast. Dropping one takes a quarter off the other two.", { role: "boss", story: true, trick: "linked" }),
  foe("labyrinth", "what-if-love", "Love-Consumed Alex", "mind", [3200, 350, 70, 155, 60, 80, 225, 85, 3], ["fear", "strike", "mind"], "Soft, and already gone. Nothing left that is only his.", "One of three doors. Hard to move. Dropping one takes a quarter off the other two.", { role: "boss", story: true, trick: "linked" }),
  foe("labyrinth", "black-eye", "Black-Eye Alex", "mind", [7800, 2700, 230, 90, 100, 95, 140, 292, 5], ["fear", "mind", "strike"], "Your face. The eyes are only black.", "Fear, then the accusation. Focus and Weave hit much harder. A plain weapon is the long way.", { role: "boss", story: true, trick: "light", weak: "mind" }),
  foe("labyrinth", "living-maze", "Subconscious Core", "memory", [5500, 7950, 180, 150, 360, 230, 25, 85, 0], ["mind", "fear", "brace"], "Corridors and doors pulled into a body. It does not walk.", "It does not take a step. It takes yours, shuts the pack for a turn, and slides you off your tile. The fifth floor. Killing it drops this layer.", { role: "boss", apex: true, story: true, trick: "maze" }),

  foe("nightmare", "night-riley", "Nightmare Riley", "mind", [7800, 4480, 460, 90, 130, 110, 255, 292, 6], ["fear", "blur", "strike"], "Riley built out of tripods, wire, and lenses. A camera where the heart is.", "Holograms of a worse memory. Fear and a blur, then the wire. Below half the camera cracks and the hits get thin.", { role: "boss", story: true, trick: "camera" }),
  foe("nightmare", "night-anya", "Nightmare Anya", "dream", [7600, 7460, 340, 85, 460, 340, 145, 388, 5], ["mind", "strike", "blur"], "Anya in chains that move. The face swaps with a doll mask.", "Sound and chain. Some strikes are the wrong link and bite you back. A focused hit does not.", { role: "boss", story: true, trick: "chains" }),
  foe("nightmare", "night-amber", "Nightmare Amber", "heat", [8400, 4520, 480, 160, 600, 130, 135, 188, 4], ["strike", "brace", "mind"], "Amber in gold that cuts. The heart is still visible.", "Above half she offers a guard that turns into a heavier hit. Below half the heart is open and your hits land harder.", { role: "boss", story: true, trick: "heart" }),
  foe("nightmare", "night-lily", "Nightmare Lily", "mind", [7900, 5470, 130, 120, 150, 640, 440, 385, 4], ["fear", "strike", "mind"], "A porcelain Lily, cracked, leaking black. Strings on the limbs.", "The strings hold your next step and put fear on you. Break her down and the strings stop. She takes the hit worse after that.", { role: "boss", story: true, trick: "strings" }),
  foe("nightmare", "night-jess", "Nightmare Jess", "body", [13200, 4500, 610, 130, 80, 110, 770, 194, 7], ["charge", "strike", "strike"], "Jess with the limbs gone too far. Blades for the run.", "She closes, then she hits, and every turn she has already taken makes the next one worse. She overextends if you last.", { role: "boss", story: true, trick: "rush" }),
  foe("nightmare", "night-sarah", "Nightmare Sarah", "heat", [13600, 4550, 570, 770, 150, 350, 140, 190, 4], ["strike", "fear", "strike"], "Sarah in riot gear that is not hers. Paper in a storm.", "A plain argument makes her stronger and your strike weaker. Focus and Weave are the honest cut. They do not feed her.", { role: "boss", story: true, trick: "honest" }),
  foe("nightmare", "night-olivia", "Nightmare Olivia", "dream", [6300, 10510, 160, 140, 760, 760, 145, 290, 4], ["mind", "fear", "drain"], "Olivia as a queen of a dead court. Crown of stars, scepter in the hand.", "Fear, a drain, and something of her father's room swinging with her. Below half the crown and the scepter fail. She is much less after that.", { role: "boss", story: true, trick: "crown" }),
  foe(
    "nightmare",
    "death",
    "Death",
    "dream",
    [18500, 11400, 1320, 820, 580, 560, 535, 592, 4],
    ["strike", "fear", "drain", "mind"],
    "The last thing in the hall. It does not stay one shape.",
    "Four bodies, one after another. The Reaper sweeps and calls wolves. The Ferryman takes a Dreamage if you have one. The Judge wants a Reject. The last form is the heart. A waking stone, spent on that form, is Alexa. It finishes the heart. The fifth floor.",
    {
      role: "boss",
      apex: true,
      story: true,
      trick: "phases",
      phases: [
        { name: "Death, the Reaper", hp: 18500, atk: 1320, def: 820, int: 580, res: 560, spd: 535, hit: 592 },
        { name: "Death, the Ferryman", hp: 22000, atk: 1380, def: 1260, int: 620, res: 600, spd: 640, hit: 890 },
        { name: "Death, the Judge", hp: 25000, atk: 2350, def: 1280, int: 2260, res: 1240, spd: 730, hit: 1088 },
        { name: "Death, the Inevitable", hp: 50000, atk: 5000, def: 5000, int: 5000, res: 5000, spd: 5000, hit: 5000 },
      ],
    },
  ),

  {
    id: "moth",
    name: "Glitch Moth",
    element: "dream",
    mov: 0,
    pattern: ["strike", "mind", "blur"],
    look: "A scrap of factory that learned a posture.",
    note: "Posture, then the story, then a blur. The old floor, not a hall tile.",
    hp: 28,
    de: 10,
    atk: 7,
    def: 2,
    int: 5,
    res: 2,
    spd: 4,
    hit: 7,
  },
  {
    id: "mirror",
    name: "Mirror Self",
    element: "mind",
    mov: 0,
    pattern: ["strike", "reject", "mind"],
    look: "The draft of you that never took the stairs.",
    note: "A hit, a Reject check, then the version that stayed.",
    hp: 52,
    de: 16,
    atk: 10,
    def: 4,
    int: 9,
    res: 5,
    spd: 6,
    hit: 10,
  },
];

const BOOK_BY_ID = new Map(ENEMY_BOOK.map((b) => [b.id, b]));

export function hallMobs(hall: DungeonId): BookEntry[] {
  return ENEMY_BOOK.filter((e) => e.hall === hall && e.role !== "boss" && e.role !== "support");
}

/**
 * rc5-bal floor mob pools (user, Oct 25 2026 11:59 AM CT via GM; MR sim grid_buildscale_1025.py L84-85). Only the
 * pick list changes: mob count (3-5), spawn rooms and bosses stay as genFloor has them. "all" = every hall mob.
 */
export const FLOOR_MOB_POOLS: Partial<Record<DungeonId, Record<number, string[] | "all">>> = {
  factory: {
    1: ["gearling", "steelwing-moth"],
    2: ["wireling", "bolt-gremlin", "gearling", "holo-worker", "smoke-wraith", "overseer-drone"],
    3: "all",
    4: ["holo-worker", "wireling", "forge-sentinel", "overseer-drone", "cog-titan", "bolt-gremlin"],
    // PLACEHOLDER, not canon: F5 = the F4 pool is the Mechanic Researcher's proposal. Whether F5 has mobs at all is
    // undecided by the user: see F5_HAS_MOBS.
    5: ["holo-worker", "wireling", "forge-sentinel", "overseer-drone", "cog-titan", "bolt-gremlin"],
  },
};

/**
 * Open switch (user, Oct 25 2026 12:07 PM CT: undecided). true = Real Alex's F5 also has mobs from the F5 pool
 * above (MR placeholder); false (default, rev 2) = F5 is Real Alex alone. Spawn count/rooms are unchanged when on.
 */
export const FACTORY_F5 = { hasMobs: false }; // rc5-bal rev 2 (user 12:14 PM CT): F5 is Real Alex alone; switch kept.
export function floorHasMobs(hall: DungeonId, floor: number): boolean {
  if (hall !== "factory") return true;
  if (floor === 4) return false; // rc5-bal rev 2: F4 is boss-only (three Mirror Selves); its pool above is unused.
  return !(floor === 5 && !FACTORY_F5.hasMobs);
}

/**
 * Real Alex regen (user 12:14 PM CT switch; 12:17 PM CT: ON, every 4 turns). On every `every`-th of Real Alex's own
 * turns (his own counter: each enemy phase he is on the floor for, at the start of his step, so Weave/Reject
 * step-skips don't move it) he heals round(share x his max HP), half up (9 at max 89), capped at max, with a log line.
 * Matches MR's model, sim/grid_bossonly_1025.py L15-18 ("regen 10%/4").
 */
export const REAL_ALEX_REGEN = { on: true, every: 4, share: 0.1 };
/**
 * Real Alex enrage. GM ruling (Nov 1 2026 5:39 AM CT, user option C via GM) per MR's row "C enrage t8 x4" in
 * sim/grid_realalex_1025.py (L83: enrage=8, ra_atk=4/1.5). Two steps, both from the sim:
 *  - from his FIRST own turn his ATK is round(base x preMult) = round(11 x 4/1.5) = 29;
 *  - on his `turn`-th own turn (8th) he enrages for the rest of the fight: strike steps only (no fear or sap step) and
 *    ATK = round(29 x mult) = round(29 x 1.5) = 44 (= 4x the 11 build ATK, as ruled).
 * Own turns are counted like the regen clock: a step lost to Weave / Reject is not one of his turns. Slip, regen and
 * the sap's amount are untouched; the sap simply stops being used once he enrages. Rounding is half up (sim jround).
 */
export const REAL_ALEX_ENRAGE = { preMult: 4 / 1.5, turn: 8, mult: 1.5 };
export const REAL_ALEX_ENRAGE_LINE = "Real Alex enrages! He drops his tricks and strikes harder.";
/** Real Alex's strike ATK for a build ATK `base`: the pre-enrage value, or the enraged one. */
export function realAlexAtk(base: number, enraged: boolean): number {
  const pre = Math.floor(base * REAL_ALEX_ENRAGE.preMult + 0.5);
  return enraged ? Math.floor(pre * REAL_ALEX_ENRAGE.mult + 0.5) : pre;
}
export function realAlexRegen(maxHp: number): number {
  return Math.round(maxHp * REAL_ALEX_REGEN.share);
}

/** The mob pick list for one floor: the configured pool, or every hall mob when none is set. */
export function floorMobs(hall: DungeonId, floor: number): BookEntry[] {
  const all = hallMobs(hall);
  const pool = FLOOR_MOB_POOLS[hall]?.[floor];
  if (!pool || pool === "all") return all;
  const picked = pool.map((id) => all.find((e) => e.id === id)).filter((e): e is BookEntry => Boolean(e));
  return picked.length ? picked : all;
}

const STORY_ROSTER: Record<DungeonId, string[][]> = {
  // rc5-bal rev 2 (user rulings Oct 25 2026 12:07 / 12:14 PM CT, story version): 5 floors. F1-F3 mobs only, no
  // Mirror Self; F4 boss-only, three Mirror Selves; F5 boss-only, Real Alex alone.
  factory: [[], [], [], ["mirror-self", "mirror-self", "mirror-self"], ["real-alex"]],
  palace: [["puppetmaster"], ["conscious-core"], ["puppetmaster"], ["conscious-core"], ["conscious-core"]],
  labyrinth: [
    ["what-if-ceo", "what-if-musician", "what-if-love"],
    ["black-eye"],
    ["what-if-ceo", "what-if-musician", "what-if-love"],
    ["black-eye"],
    ["living-maze"],
  ],
  nightmare: [["night-riley"], ["night-anya", "night-amber"], ["night-lily", "night-jess"], ["night-sarah", "night-olivia"], ["death"]],
};

/** Floors per hall (the last floor's stairs end the hall). Every hall is 5 floors. */
export function hallFloors(hall: DungeonId): number {
  return STORY_ROSTER[hall]?.length ?? 5;
}

export function floorBossIds(hall: DungeonId, floor: number): string[] {
  const table = STORY_ROSTER[hall];
  return table[Math.min(table.length, Math.max(1, floor)) - 1] ?? table[0];
}

export function hallBoss(hall: DungeonId, floor: number): BookEntry {
  const id = floorBossIds(hall, floor)[0];
  return BOOK_BY_ID.get(id ?? "") ?? ENEMY_BOOK[0];
}

export function bookFor(enemyId: string): BookEntry {
  const direct = BOOK_BY_ID.get(enemyId);
  if (direct) return direct;
  const parts = enemyId.split(":");
  if (parts[0] === "dng" && parts.length >= 4) {
    const species = BOOK_BY_ID.get(parts[3] ?? "");
    if (species) return species;
    const hall = (parts[1] as DungeonId) || "factory";
    if (parts[3] === "boss") return hallBoss(hall, Number(parts[2]) || 1);
    return hallMobs(hall)[0] ?? ENEMY_BOOK[0];
  }
  return ENEMY_BOOK[0];
}

/** Book numbers are a sheet. Combat uses this smaller scale, then the floor multiplier on health. */
function band(n: number, lo: number, hi: number, outLo: number, outHi: number): number {
  const t = Math.log(Math.max(n, lo) / lo) / Math.log(hi / lo);
  const c = Math.max(0, Math.min(1, t));
  return outLo + (outHi - outLo) * c;
}

export function scaledBook(entry: BookEntry, floor: number, phase = 0) {
  const scale = 1 + (Math.max(1, floor) - 1) * 0.22;
  const src = entry.phases?.[phase];
  if (entry.story) {
    const hp = src?.hp ?? entry.hp;
    const atk = src?.atk ?? entry.atk;
    const def = src?.def ?? entry.def;
    const intel = src?.int ?? entry.int;
    const res = src?.res ?? entry.res;
    const spd = src?.spd ?? entry.spd;
    const hit = src?.hit ?? entry.hit;
    return {
      name: src?.name ?? entry.name,
      hp: Math.max(12, Math.round(band(hp, 450, 50000, 42, 78) * scale)),
      atk: Math.max(4, Math.round(band(atk, 35, 5000, 8, 16) + (floor - 1) * 0.35)),
      def: Math.round(band(def, 30, 5000, 2, 7)),
      int: scaledInt(Math.max(2, Math.round(band(intel, 40, 5000, 4, 14)))),
      res: Math.round(band(res, 35, 5000, 2, 6)),
      spd: Math.max(2, Math.round(band(spd, 15, 5000, 3, 12))),
      hit: Math.max(6, Math.round(band(hit, 50, 5000, 7, 14))),
      mov: entry.mov <= 0 ? 0 : Math.min(6, entry.mov),
      intro: entry.look,
    };
  }
  return {
    name: entry.name,
    hp: Math.max(8, Math.round((entry.hp / 7) * scale)),
    atk: Math.max(3, Math.round(entry.atk / 4 + (floor - 1) * 0.3)),
    def: Math.round(entry.def / 12),
    int: scaledInt(Math.max(1, Math.round(entry.int / 5))),
    res: Math.round(entry.res / 12),
    spd: Math.max(2, Math.round(entry.spd / 8)),
    hit: Math.max(5, Math.round(entry.hit / 10)),
    mov: Math.min(6, Math.max(1, entry.mov)),
    intro: entry.look,
  };
}

export function invested(save: Save, id: StatId): boolean {
  return (save.spent[id] ?? 0) + (save.bonus[id] ?? 0) >= 1;
}

export function seenCast(save: Save): CharacterId[] {
  const ids: CharacterId[] = ["riley", "amber", "lily", "anya", "jess", "sarah", "olivia"];
  return ids.filter(
    (id) =>
      Boolean(save.flags[`${id}_met`] || save.flags[`${id}_date`] || save.flags[`${id}_date_done`] || save.flags[`${id}_room`]) ||
      (save.ranks?.[id] ?? 0) > 0,
  );
}

export function traceWho(save: Save, floor: number): CharacterId | null {
  const seen = seenCast(save);
  if (!seen.length) return null;
  return seen[(floor - 1) % seen.length] ?? null;
}

export function traceLine(who: CharacterId): string {
  const name: Record<CharacterId, string> = {
    riley: "Riley",
    amber: "Amber",
    lily: "Lily",
    anya: "Anya",
    jess: "Jess",
    sarah: "Sarah",
    olivia: "Olivia",
  };
  return `The room keeps an hour of ${name[who]}. She is not in the hall.`;
}

export function levelFromXp(xp: number): { level: number; have: number; need: number } {
  let level = 1;
  let rest = Math.max(0, xp);
  let need = 100 * level;
  while (rest >= need) {
    rest -= need;
    level += 1;
    need = 100 * level;
  }
  return { level, have: rest, need };
}

export function gearMods(save: Save): {
  atk: number;
  def: number;
  int: number;
  res: number;
  hit: number;
  spd: number;
  mov: number;
  range: number;
  element: ElementId;
} {
  const out = { atk: 0, def: 0, int: 0, res: 0, hit: 0, spd: 0, mov: 0, range: 1, element: "body" as ElementId };
  const gear = save.gear ?? emptyGear();
  for (const id of Object.values(gear)) {
    if (!id) continue;
    const g = gearById(id);
    if (!g) continue;
    out.atk += g.atk ?? 0;
    out.def += g.def ?? 0;
    out.int += g.int ?? 0;
    out.res += g.res ?? 0;
    out.hit += g.hit ?? 0;
    out.spd += g.spd ?? 0;
    out.mov += g.mov ?? 0;
    if (g.slot === "weapon") {
      out.range = g.range ?? 1;
      out.element = g.element ?? "body";
    }
  }
  return out;
}

export function bagQty(save: Save, id: string): number {
  return save.bag?.find((row) => row.id === id)?.qty ?? 0;
}

/** RG7: sole level-up notice outside Results. Max HP sentence only when max HP rose; never on defeat. */
export function rg7LevelBanner(
  prevLevel: number,
  nowLevel: number,
  prevMaxHp: number,
  maxHp: number,
  fallback: string | null,
  defeated = false,
): string | null {
  if (defeated || nowLevel <= prevLevel) return fallback;
  const hp = maxHp > prevMaxHp ? ` Max HP ${prevMaxHp} → ${maxHp}.` : "";
  return `Level ${nowLevel}.${hp} Spend the point in the journal.`;
}
