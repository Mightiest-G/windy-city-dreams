// Affinity on -500..+500 (GDD §7.1(b)), ported from the approved local build (wcd-fixes endings.ts) and replacing
// Grok's -20..100 clamp. One meter: Grok's rank / promise logic (links.ts) and the endings both read save.affinity.
//
// Scaled pipeline, used by dialogue v2 picks (§7.1(c1), (g)):
//   raw v2 value -> per-event cap ±10 -> + canon bonus -> clamp ±500. (Standing lock: no multiplier, no pop-up halving.)
// Grok's own authored effects (op "affinity": dates, rank beats, quests, taxi, misses) keep their values and are only
// clamped, the same rule the local build used for phone replies (open question R6).
// All values come from endings.data.ts.
import {
  AFFINITY_DECIMALS,
  AFFINITY_RANGE,
  BANDS,
  BOND_LABELS,
  CANON_BONUS,
  CANON_PICKS,
  EXTRAS,
  GATE_SCENES,
  GATES,
  GATES_ENFORCED,
  LEGACY_MIGRATION,
  LEGACY_RANGE,
  
  TOAST_MILESTONES,
  TRUE_RULE,
  type ExtraId,
  type GateId,
  FREE_LOOP_CAP_PER_DAY,
} from "./endings.data";
import { GROK_SCENES, grokScene, sceneRow } from "./scenes";
import type { CharacterId, Save } from "./types";

export type Band = "good" | "neutral" | "bad";
export type ScaledKind = "flavor" | "stay" | "help" | "leave" | "noshow";

const P = 10 ** AFFINITY_DECIMALS;
export function roundAffinity(n: number): number {
  return Math.round(n * P) / P;
}

/** Clamp to -500..+500 (§7.1(b) L219). */
export function clampAffinity(n: number): number {
  return roundAffinity(Math.max(AFFINITY_RANGE.min, Math.min(AFFINITY_RANGE.max, n)));
}

/** Good >= +290, Bad <= -150, else Neutral (§7.1(c1) L235, (d) L255). */
export function band(n: number): Band {
  if (n >= BANDS.good) return "good";
  if (n <= BANDS.bad) return "bad";
  return "neutral";
}

export function isCanonPick(scene: number, who: CharacterId, flavor: string): boolean {
  return CANON_PICKS[`${scene}:${who}`] === flavor;
}

/**
 * Scaled delta for one (already capped) raw event value. `canon` = the flavor pick matches her canon pick for the
 * scene; the bonus is added after m (§7.1(g) L288). No-shows stay raw unless NO_SHOW_SCALED.
 */
export function scaleDelta(who: CharacterId, kind: ScaledKind, raw: number, canon = false): number {
  const bonus = kind === "flavor" && canon ? (CANON_BONUS[who] ?? 0) : 0;
  return roundAffinity(raw + bonus);
}

/** Gate check (locked values, "at or above"): reads her affinity just before the gate scene. */
export function gatePasses(save: Pick<Save, "affinity">, gate: GateId, who: CharacterId): boolean {
  return (save.affinity[who] ?? 0) >= GATES[gate];
}

/** The scene where her gate is checked (GATE_SCENES, 293 numbering), or null when she has none. */
export function gateScene(gate: GateId, who: CharacterId): number | null {
  return GATE_SCENES[gate][who] ?? null;
}

/** All gates whose scene is `scene` for `who`, and whether each passes. */
export function gatesAt(save: Pick<Save, "affinity">, scene: number, who: CharacterId): { gate: GateId; pass: boolean }[] {
  return (Object.keys(GATES) as GateId[])
    .filter((g) => gateScene(g, who) === scene)
    .map((g) => ({ gate: g, pass: gatePasses(save, g, who) }));
}

/**
 * A separate extra (Boundary, Justify, nightmare reject, Riley's video, Gift): raw x m, clamped (locked values).
 * Once-limits are tracked in flags `extra_<id>_<who>[_act<n>]`. Returns applied=false (save unchanged) when the
 * extra doesn't apply to her or was already used. No Grok content fires these yet (data + helper only).
 */
export function applyExtra(save: Save, id: ExtraId, who: CharacterId, act = 1): { save: Save; applied: boolean; score: number } {
  const x = EXTRAS[id];
  if (x.who && !x.who.includes(who)) return { save, applied: false, score: 0 };
  const key = x.once === "perWomanPerAct" ? `extra_${id}_${who}_act${act}` : `extra_${id}_${who}`;
  if (x.once !== "never" && save.flags[key]) return { save, applied: false, score: 0 };
  const score = roundAffinity(x.raw);
  const value = clampAffinity((save.affinity[who] ?? 0) + score);
  return {
    save: {
      ...save,
      affinity: { ...save.affinity, [who]: value },
      flags: x.once === "never" ? save.flags : { ...save.flags, [key]: true },
    },
    applied: true,
    score,
  };
}

/**
 * Save migration for one woman's affinity from a Grok save (persist version 0, -20..100). Non-numbers become 0.
 * LEGACY_MIGRATION "keep" (default, open): same points, clamped ±500; "scale": clamp to -20..100, x m, clamp ±500.
 */
export function migrateAffinity(who: string, v: unknown, mode: "keep" | "scale" = LEGACY_MIGRATION): number {
  if (typeof v !== "number" || !Number.isFinite(v)) return 0;
  if (mode === "keep") return clampAffinity(v);
  const legacy = Math.max(LEGACY_RANGE.min, Math.min(LEGACY_RANGE.max, v));
  return clampAffinity(legacy);
}

/** Display: at most one decimal, no trailing ".0". */
export function fmtAffinity(n: number): string {
  const r = Math.round(n * 10) / 10;
  const out = Number.isInteger(r) ? String(r) : r.toFixed(1); return out.replace("-", "−");
}

/** HUD bond label on -500..+500: the GDD band (endings.data.ts BOND_LABELS; replaces Grok's 70/45/25/10/-5 labels). */
export function bondLabel(n: number): string {
  return BOND_LABELS[band(n)];
}

export type GateRow = { gate: GateId; need: number; scene: number | null; title: string | null; pass: boolean; inBuild: boolean };

export type Breakdown = {
  value: number;
  band: Band;
  label: string;
  /** Her multiplier m (MR scaling). */
  m: number;
  canonBonus: number;
  /** Next milestone above her value (out of Bad, Good, TRUE line), or null at the top. */
  next: { at: number; label: string; gap: number } | null;
  /** Points to the TRUE line (+320), 0 when at or above. */
  toTrue: number;
  /** False while the Alexa choice scenes (253-255) are not in this build: the panel must not show a TRUE gap. */
  trueInBuild: boolean;
  gates: GateRow[];
};

/** True when the game checks this woman's gate before the gate scene plays (endings.data.ts GATES_ENFORCED). */
export function gateEnforced(gate: GateId, who: CharacterId): boolean {
  return (GATES_ENFORCED[gate] ?? []).includes(who);
}

/** Scene numbers that exist as content in this build (Grok nodes mapped in scenes.ts). */
export const BUILD_SCENES: ReadonlySet<number> = new Set(Object.values(GROK_SCENES));

export function inBuild(scene: number | null): boolean {
  return scene !== null && BUILD_SCENES.has(scene);
}

/** Per-woman affinity breakdown for the Bonds panel: value, band, m, milestones and her three gates. */
export function breakdown(save: Pick<Save, "affinity">, who: CharacterId): Breakdown {
  const value = save.affinity[who] ?? 0;
  const next = TOAST_MILESTONES.find((t) => t.at > value);
  const gates = (Object.keys(GATES) as GateId[]).map((gate) => {
    const scene = gateScene(gate, who);
    return {
      gate,
      need: GATES[gate],
      scene,
      title: scene ? (sceneRow(scene)?.title ?? null) : null,
      pass: gatePasses(save, gate, who),
      // In build = enforced by the game, not merely a mapped scene number.
      inBuild: gateEnforced(gate, who),
    };
  });
  return {
    value,
    band: band(value),
    label: bondLabel(value),
    m: 1,
    canonBonus: CANON_BONUS[who] ?? 0,
    next: next ? { at: next.at, label: next.label, gap: roundAffinity(next.at - value) } : null,
    toTrue: Math.max(0, roundAffinity(TRUE_RULE.minAffinityAll - value)),
    trueInBuild: TRUE_RULE.choiceScenes.every((n) => inBuild(n)),
    gates,
  };
}

export const GATE_LABEL: Record<GateId, string> = {
  secondDate: "Second date",
  home: "Home",
  actVIIIRepair: "Act VIII repair",
};

/**
 * Proposal (Bug Triage), pending user: clips a positive gain from a repeatable no-cost source so that each woman gets
 * at most FREE_LOOP_CAP_PER_DAY from all such sources per day. Losses pass through. Returns the gain to apply and the
 * updated per-day record.
 */
export function freeGain(
  save: Pick<Save, "day" | "freeAffinity">,
  who: CharacterId,
  n: number,
): { n: number; freeAffinity: NonNullable<Save["freeAffinity"]> } {
  const rec = save.freeAffinity && save.freeAffinity.day === save.day ? save.freeAffinity : { day: save.day, got: {} };
  if (n <= 0) return { n, freeAffinity: rec };
  const got = rec.got[who] ?? 0;
  const give = Math.max(0, Math.min(n, FREE_LOOP_CAP_PER_DAY - got));
  return { n: give, freeAffinity: { day: rec.day, got: { ...rec.got, [who]: got + give } } };
}

/**
 * Turn-away check before a gate scene plays. Returns the failed enforced gate, or null to enter.
 * Old-save policy ("turnaway"): an invite/unlock issued before gates were enforced does NOT
 * grandfather entry — below-gate affinity is turned away (invite flag kept, retry after raising
 * affinity). A scene already completed/attended on an old save is never un-done or re-gated.
 */
export function gateTurnAway(
  save: Pick<Save, "affinity" | "flags" | "tally">,
  node: string,
  who: CharacterId | null,
): { gate: GateId; need: number; scene: number } | null {
  if (!who) return null;
  if (save.flags?.[`${node}_done`]) return null; // already attended: never re-gated (151)
  const scene = grokScene(node);
  if (scene == null) return null;
  for (const { gate, pass } of gatesAt(save, scene, who)) {
    // No room_done bypass (Jess/Sarah included): home gate reads affinity before the scene.
    if (save.tally?.skippableAttended?.includes(scene) && gateScene(gate, who) === scene) continue;
    if (!pass && gateEnforced(gate, who)) return { gate, need: GATES[gate], scene };
  }
  return null;
}
