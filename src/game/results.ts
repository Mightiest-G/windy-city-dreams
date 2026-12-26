/**
 * Results mode data (tasks 29-35, title-results.md §4/§6/§11.2): the frozen end-of-run
 * screen for floor / sealed-arena / hall clears (Victory) and dream falls (Defeat).
 * Pure builders so the RG7 rules are unit-testable without rendering:
 *  B: a level-up shows ONE block on Results (plus a Journal point badge in the HUD);
 *     no banner / dream-panel HP note while Results is open or after Continue.
 *  C: no level-up -> no level-up block.  D: Defeat -> never a level-up block/banner.
 */
import { CURRENCY, bagName, levelFromXp } from "./dream";
import type { Save } from "./types";

export type ResultsRow = { label: string; value: string };
export type LevelUpBlock = {
  from: number;
  to: number;
  maxHpBefore: number;
  maxHpAfter: number;
  /** Unspent stat points after the level-up (Journal badge count). */
  points: number;
};

export type ResultsData = {
  kind: "victory" | "defeat";
  title: string;
  subtitle: string;
  /** §4.2 rows (victory) — never Dreamstone, journal or damage rows (task 30). */
  rows: ResultsRow[];
  /** Defeat only: what the fall took / what stayed (task 31). */
  lost: string[];
  kept: string[];
  /** Last log lines snapshotted before dreamDefeat cleared the run (task 31). */
  log: string[];
  levelUp: LevelUpBlock | null;
  continueLabel: string;
  header?: string; statusLine?: string; foesBroken?: string[];
  thisFloor?: ResultsRow[]; checkpointSaved?: boolean;
  table?: {label:string;before:number;after:number;lost:number}[]; fallLine?: string;
};

/** RG7 B/C/D gate: only a Victory that actually crossed a level gets the block. */
export function levelUpBlock(
  kind: "victory" | "defeat",
  prevXp: number,
  save: Save,
  maxHpBefore: number,
  maxHpAfter: number,
  points: number,
): LevelUpBlock | null {
  if (kind === "defeat") return null; // rule D
  const from = levelFromXp(prevXp).level;
  const to = levelFromXp(save.xp).level;
  if (to <= from) return null; // rule C
  return { from, to, maxHpBefore, maxHpAfter, points }; // rule B: single block
}

/** The two §11.2 lines, exactly: "▲ Level up · Level X → Y" / "Max HP before → after". */
export function levelUpLines(block: LevelUpBlock): [string, string] {
  return [
    `▲ Level up · Level ${block.from} → ${block.to}`,
    `Max HP ${block.maxHpBefore} → ${block.maxHpAfter}`,
  ];
}

export function victoryResults(opts: {
  title: string;
  subtitle: string;
  prevXp: number;
  save: Save;
  maxHpBefore: number;
  maxHpAfter: number;
  points: number;
  coinsGained?: number;
  stonesGained?: number;
  hallName?: string; floor?: number; foesBroken?: string[]; statusLine?: string;
  thisFloor?: ResultsRow[]; checkpointSaved?: boolean; log?: string[];
  continueLabel?: string;
}): ResultsData {
  const xpGained = Math.max(0, opts.save.xp - opts.prevXp);
  const lv = levelFromXp(opts.save.xp);
  const rows: ResultsRow[] = [
    { label: "Experience", value: xpGained > 0 ? `+${xpGained} XP` : "—" },
    { label: "Level", value: `${lv.level} · ${lv.have}/${lv.need} to next` },
  ];
  if (opts.coinsGained) rows.push({ label: CURRENCY, value: `+${opts.coinsGained}` });
  if (opts.stonesGained) rows.push({ label: "Waking stones", value: `+${opts.stonesGained}` });
  // Deliberately no Dreamstone / journal / damage rows (§4.2, task 30).
  return {
    kind: "victory",
    title: opts.title,
    subtitle: opts.subtitle,
    rows,
    lost: [],
    kept: [],
    log: opts.log ?? [],
    header: opts.hallName && opts.floor ? `${opts.hallName} · Floor ${opts.floor} of 5` : undefined,
    statusLine: opts.statusLine ?? "The floor's bosses are down. The stairs open.",
    foesBroken: opts.foesBroken ?? [],
    thisFloor: opts.thisFloor ?? [],
    checkpointSaved: opts.checkpointSaved ?? false,
    levelUp: levelUpBlock("victory", opts.prevXp, opts.save, opts.maxHpBefore, opts.maxHpAfter, opts.points),
    continueLabel: opts.continueLabel ?? "Continue",
  };
}

type Stack = { label: string; qty: number };
function stacks(save: Save): Stack[] {
  const out: Stack[] = [
    { label: "Waking stones", qty: save.stones ?? 0 },
    { label: CURRENCY, qty: save.dreamCoins ?? 0 },
    { label: "Dreamstones", qty: save.dreamStones ?? 0 },
  ];
  for (const row of save.bag ?? []) out.push({ label: bagName(row.id), qty: row.qty });
  return out;
}

/**
 * Defeat snapshot (task 31): diff the stacks as they were BEFORE dreamDefeat cleared
 * the run against what survived, so Lost/Kept stay truthful after dreamRun is gone.
 * `log` is the run/combat log captured before the clear.
 */
export function defeatResults(before: Save, after: Save, log: readonly string[] = [], opts: { subtitle?: string; continueLabel?: string } = {}): ResultsData {
  const afterByLabel = new Map(stacks(after).map((s) => [s.label, s.qty]));
  const lost: string[] = [];
  const kept: string[] = [];
  for (const s of stacks(before)) {
    if (s.qty <= 0) continue;
    const remain = afterByLabel.get(s.label) ?? 0;
    if (remain < s.qty) lost.push(`${s.label} × ${s.qty - remain}`);
    if (remain > 0) kept.push(`${s.label} × ${remain}`);
  }
  if ((before.money ?? 0) > 0) kept.push(`Waking money $${before.money}`);
  kept.push("Affinity and gear stay whole");
  const table = stacks(before).filter(x=>x.qty>0).map(x=>{const afterQty=afterByLabel.get(x.label)??0;return{label:x.label,before:x.qty,after:afterQty,lost:Math.max(0,x.qty-afterQty)};});
  return {
    kind: "defeat",
    table,
    fallLine: "You fall through. Half of what you carried is gone. You land whole.",
    statusLine: "You fall through. Half of what you carried is gone. You land whole.",
    title: "The dream lets go",
    subtitle: opts.subtitle ?? "Half of what you carried stays down there. You land whole.",
    rows: [],
    lost: lost.length ? lost : ["Nothing — you carried too little to halve"],
    kept,
    log: [...log].slice(-4),
    levelUp: null, // rule D
    checkpointSaved: false, // bug-batch3 1-3: a defeat never writes the Autosave checkpoint
    continueLabel: opts.continueLabel ?? "Wake at the crossroads",
  };
}

/** Journal point badge (RG7 B): unspent points, shown only when there are any. */
export function journalBadge(points: number): string | null {
  return points > 0 ? `${points} pt${points === 1 ? "" : "s"}` : null;
}
