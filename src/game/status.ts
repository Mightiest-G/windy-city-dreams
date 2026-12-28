/**
 * Grid status effects (GDD §9.4 L687-712; build spec tmp/WCD_status_effects_spec_1025.md; user decision Oct 25 2026
 * 10:51 AM CT, debuff stacking revised 10:54 AM CT). Pure helpers; dungeon.ts wires them into the grid turn.
 * Rounding: nearest whole number (user decision Oct 25 2026 10:21 AM CT).
 *
 * Willpower = RES points (user, 11:00 AM CT), Reject R3 (11:01 AM CT) and the fear land chance come from the F1 diff;
 * in rc4-full the status resist rolls call F1's willpowerResist / resistChance (see landChance below).
 * Decided rules (playtest-4, behavior unchanged): Item Steal returns stolen
 * goods only when the thief is beaten on the same floor — on defeat or leaving
 * the floor they are gone. Attack Power Up / SPD Gain (Dark) stack only when
 * hit by a dark attack; the game has no dark element, so the ramp is dormant
 * by design and its math (foeEffective/DARK_MAX) is unit-tested ready.
 */

import { assertScaledInt, resistChance, willpowerResist, type ScaledInt } from "./dream";

/** Swappable RNG so tests can force rolls. */
export const statusRng = { next: (): number => Math.random() };
export const roll = (chance: number) => statusRng.next() < chance;

export const clampChance = (c: number) => Math.min(0.95, Math.max(0.05, Number.isFinite(c) ? c : 0.05));
/**
 * rc4-full merge (status rev 3 + F1): every status resist roll goes through F1's helpers in dream.ts. Mental rolls
 * use willpowerResist(enemy INT, Alex Willpower); the enemy INT must be ScaledInt (the scaledBook value), checked by
 * F1's assertScaledInt. DEF and SPD rolls use F1's resistChance (whole percent, clamped 5-95%).
 */
export function landChance(
  kind: "res" | "def" | "spd",
  foe: { int: ScaledInt; atk: number; hit: number },
  alex: { willpower: number; def: number; spd: number },
): number {
  if (kind === "res") return willpowerResist(assertScaledInt(foe.int), alex.willpower);
  return kind === "def" ? resistChance(foe.atk, alex.def) : resistChance(foe.hit, alex.spd);
}

/** Statuses on Alex. Every field optional so old saves read 0/false. */
export type AlexStatus = {
  confusion?: number;
  confusionImmune?: boolean;
  stun?: number;
  stunImmune?: boolean;
  /** Immobilize uses DreamRun.webbed for the turn count; this is its 1-turn immunity. */
  webImmune?: boolean;
  /** Stat debuffs: -5% per stack, max 5 stacks (-25%), shared 3-turn timer (10:54 AM CT ruling). */
  defDown?: number;
  defDownTurns?: number;
  spdDown?: number;
  spdDownTurns?: number;
  curse?: number;
  disarm?: number;
  /** Maze Walker barrier: id of the walker whose barrier holds Alex's movement until it is defeated. */
  barrier?: string;
  /** True on the player turn a stun took (for the "turn passes" log line). */
  stunnedTurn?: boolean;
};

export type FoeStatus = {
  overclock?: number;
  overclockUsed?: boolean;
  allyBuff?: number;
  hot?: number;
  invuln?: number;
  invulnUsed?: boolean;
  mresUp?: boolean;
  atkDark?: number;
  spdDark?: number;
  revived?: boolean;
};

export const DEBUFF_STEP = 0.05;
export const DEBUFF_MAX = 5;
export const DEBUFF_TURNS = 3;
export const DARK_MAX = 3;

/** Which book ids carry which new effect (source enemies per spec table). */
export const STATUS_SOURCES = {
  confusion: ["memory-phantasm", "fragmented-mind"],
  buffErase: ["faded-figure"],
  immobilize: ["memory-spider", "maze-walker"],
  stun: ["wailing-widow"],
  defDown: ["wailing-widow"],
  spdDown: ["flicker-phantom"],
  curse: ["hollow-specter"],
  disarm: ["bolt-gremlin"],
  itemSteal: ["bolt-gremlin"],
  overclock: ["cog-titan"],
  allyBuff: ["overseer-drone", "nostalgia-sprite", "shattered-ideal"],
  hot: ["nostalgia-sprite"],
  healInstant: ["dream-weaver", "dream-smelter"],
  revive: ["dream-weaver"],
  invuln: ["ego-shield"],
  reflect: ["fragment-warden", "fragmented-mind", "subconscious-soldier"],
  mresUp: ["umbra-knight"],
  atkDark: ["shadow-beast"],
  spdDark: ["void-serpent"],
  protection: ["subconscious-soldier"],
} as const;
export type StatusKey = keyof typeof STATUS_SOURCES;
export const has = (key: StatusKey, bookId: string) => (STATUS_SOURCES[key] as readonly string[]).includes(bookId);

/**
 * Lock effects (Confusion, Stun, Immobilize; same pattern as Fear): no stack, no refresh, then 1 turn of immunity.
 * Returns the new count, or null when it does not land (immune, already on, or the roll fails).
 */
export function tryLock(current: number | undefined, immune: boolean | undefined, chance: number): 1 | null {
  if (immune || (current ?? 0) > 0) return null;
  return roll(chance) ? 1 : null;
}

/**
 * Stat debuff stacking (user ruling Oct 25 2026 10:56 AM CT): one shared timer per debuff. The first application
 * sets it to 3; each new stack adds +1 turn, capped at 3 (no reset). Stacks max 5. When the timer ends all stacks
 * drop together.
 */
export function addDebuff(stacks: number | undefined, turns?: number): { stacks: number; turns: number } {
  const had = (stacks ?? 0) > 0 && (turns ?? 0) > 0;
  if (!had) return { stacks: 1, turns: DEBUFF_TURNS };
  return { stacks: Math.min(DEBUFF_MAX, (stacks ?? 0) + 1), turns: Math.min(DEBUFF_TURNS, (turns ?? 0) + 1) };
}
/** Reduction = round(stat x 5% x stacks), total rounded half up (10:56 AM CT ruling). DEF 26 at 5 stacks: -7. */
export function debuffCut(stat: number, stacks: number | undefined): number {
  const n = Math.min(DEBUFF_MAX, Math.max(0, stacks ?? 0));
  return Math.round(stat * DEBUFF_STEP * n);
}
export const debuffed = (stat: number, stacks: number | undefined) => Math.max(0, stat - debuffCut(stat, stacks));

/** Refreshing timed effect (Curse 3, Ally Buff 3, HoT 3): reapply resets to full. */
export const refresh = (turns: number) => turns;
/** Non-refreshing timed effect (Disarm 2): only lands when not already on. */
export const noRefresh = (current: number | undefined, turns: number) => ((current ?? 0) > 0 ? (current as number) : turns);

/** End of Alex's turn: tick his timed statuses. Confusion ending grants its immunity for the next enemy phase. */
export function tickAlexEndOfTurn(st: AlexStatus): AlexStatus {
  const s = { ...st };
  if ((s.confusion ?? 0) > 0) {
    s.confusion = (s.confusion ?? 0) - 1;
    if (s.confusion === 0) s.confusionImmune = true;
  }
  for (const k of ["defDown", "spdDown"] as const) {
    const t = `${k}Turns` as const;
    if ((s[t] ?? 0) > 0) {
      s[t] = (s[t] ?? 0) - 1;
      if (s[t] === 0) s[k] = 0;
    }
  }
  if ((s.curse ?? 0) > 0) s.curse = (s.curse ?? 0) - 1;
  if ((s.disarm ?? 0) > 0) s.disarm = (s.disarm ?? 0) - 1;
  return s;
}

/** Alex's effective stats under debuffs. */
export function alexEffective<T extends { def: number; spd: number }>(stats: T, st: AlexStatus | undefined): T {
  if (!st) return stats;
  return { ...stats, def: debuffed(stats.def, st.defDown), spd: debuffed(stats.spd, st.spdDown) };
}

/** Foe effective stats: Ally Buff ATK/DEF +15%, Overclock SPD +30%, Dark stacks +10% each, MRes Up RES +30%. */
export function foeEffective<T extends { atk: number; def: number; res: number; spd: number }>(e: T, fs: FoeStatus | undefined): T {
  if (!fs) return e;
  const atkMul = 1 + ((fs.allyBuff ?? 0) > 0 ? 0.15 : 0) + 0.1 * Math.min(DARK_MAX, fs.atkDark ?? 0);
  const defMul = 1 + ((fs.allyBuff ?? 0) > 0 ? 0.15 : 0);
  const spdMul = 1 + ((fs.overclock ?? 0) > 0 ? 0.3 : 0) + 0.1 * Math.min(DARK_MAX, fs.spdDark ?? 0);
  const resMul = fs.mresUp ? 1.3 : 1;
  return { ...e, atk: Math.round(e.atk * atkMul), def: Math.round(e.def * defMul), spd: Math.round(e.spd * spdMul), res: Math.round(e.res * resMul) };
}

/** Low-HP once-per-fight triggers at <=50% HP. */
export const lowHp = (cur: number, max: number) => cur * 2 <= max;
/** Strictly below 50% (Ego Shield: "below 50% HP", sheet L28). */
export const belowHalf = (cur: number, max: number) => cur * 2 < max;

/** Heal magnitudes: HoT 10% max HP per turn, instant 20%, revive 25%. Item steal 25% per hit; reflect 25%. */
export const hotTick = (max: number) => Math.max(1, Math.round(max * 0.1));
export const instantHeal = (max: number) => Math.max(1, Math.round(max * 0.2));
export const reviveHp = (max: number) => Math.max(1, Math.round(max * 0.25));
export const STEAL_CHANCE = 0.25;
export const reflectShare = (n: number) => Math.max(1, Math.round(n * 0.25));
/**
 * Damage Reflect (user decision Oct 25 2026 11:23 AM CT, spec row 15): 25% of the hit, with the triggering attack's
 * type. Physical: reduced by the defender's DEF. Dream/INT: reduced by the defender's mental resist (Alex: Willpower;
 * an enemy defender: its RES). The reduction is the grid's own hurt() rule without its random 0-2: share - 0.45 x
 * stat, one rounding half up, floor 0 (rc5-bal: was round(share) - 0.45 x stat, at least 1).
 */
export function reflectDamage(n: number, kind: "physical" | "dream", defender: { def: number; mentalResist: number }): number {
  const stat = kind === "physical" ? defender.def : defender.mentalResist;
  return reflectReduce(n, Math.max(0, stat));
}
/**
 * The one place the reflect reduction lives (GM review): max(0, round(25% of the hit - 0.45 x stat)), half up.
 */
export function reflectReduce(hit: number, stat: number): number {
  // rc5-bal (user, Oct 25 2026 11:59 AM CT via GM; MR grid_buildscale_1025.py L388 "a3"): one rounding of
  // 25% of the hit minus 0.45 x stat, half up, and it CAN be 0 (no min 1). Integer form avoids float drift.
  return Math.max(0, Math.round((hit * 25 - stat * 45) / 100));
}
/** Protection: half of the damage to the protected ally goes to the protector. */
export const protectSplit = (n: number) => {
  const toProtector = Math.round(n * 0.5);
  return { ally: n - toProtector, protector: toProtector };
};
