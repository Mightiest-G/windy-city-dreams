// Dialogue v2: seven-flavor scored wheel, optional affinity pop-up, no-show rule. Ported from the approved local
// build (wcd-fixes dialogue.ts). Replaces the affinity numbers on Grok's story choices for the scenes that have v2
// data and a Grok node (scenes.ts GROK_SCENES); Grok's choice outcomes (flags, journal, stats, time) are kept and
// reached through the wheel (content.ts `wheel.outcome`).
// Source: docs/WCD_291_Scene_Dialogue_Assignment_v2_scored.txt via dialogue.gen.ts (scenes 1-77, 293-scene
// numbering), WCD_Dialogue_Spec.md §6-8, §11, docs/ui/dialogue-wheel.md.
import { SPEC_SCENES } from "./dialogue.gen";
import { band, clampAffinity, fmtAffinity, isCanonPick, scaleDelta } from "./affinity";
import { AFFINITY_RANGE, TOAST_MILESTONES } from "./endings.data";
import type { FlavorId } from "./scenes";
import type { CharacterId, Choice, Line, Save } from "./types";

export type { FlavorId };
export { clampAffinity };

export type PopupOption = "stay" | "help" | "leave";
export type SpecScene = {
  scene: number;
  title: string;
  group: boolean;
  focus: { who: string; rec: string; scores: Record<string, number> }[];
  popup?: { target: string | null; options: string[]; targetFromNote: boolean };
  noShow: boolean;
};

/** Fixed wheel order, clockwise from 12 o'clock (dialogue-wheel.md §2); key = index + 1. */
export const WHEEL: { id: FlavorId; label: string; hint: string }[] = [
  { id: "direct", label: "Direct", hint: "candid, practical clarity" },
  { id: "witty", label: "Witty", hint: "playful humor" },
  { id: "flirt", label: "Flirt", hint: "romantic, playful interest" },
  { id: "aggressive", label: "Aggressive", hint: "confrontational pressure" },
  { id: "sigma", label: "Sigma", hint: "self-possessed independence" },
  { id: "deflect", label: "Deflect", hint: "gentle redirection" },
  { id: "empathetic", label: "Empathetic", hint: "emotional validation" },
];

/** Raw v2 values (§4.1 L135-137). They are scaled per woman in affinity.ts (§7.1(c1)) before they reach affinity. */
export const SCORE_SET = [10, 7, 4, 0, -4, -7, -10] as const;
export const POPUP_DELTA: Record<PopupOption, number> = { stay: 5, help: 10, leave: -15 };
export const NO_SHOW_DELTA = -15;
/** Per-event cap for wheel flavors and Stay/Help; Leave and no-show are exempt (Dialogue spec §11). */
export const EVENT_CAP = 10;

export type AffinityEvent = "flavor" | PopupOption | "noshow";

export function capDelta(kind: AffinityEvent, n: number): number {
  if (kind === "leave" || kind === "noshow") return n;
  return Math.max(-EVENT_CAP, Math.min(EVENT_CAP, n));
}

/**
 * Applies one affinity event to a copy of the save: raw v2 value -> cap -> scaling (pop-ups half, x m, canon bonus
 * for a flavor pick that matches her canon pick in `pick.scene`) -> clamp ±500 (affinity.ts).
 */
export function applyAffinity(save: Save, who: CharacterId, kind: AffinityEvent, n: number, pick?: { scene: number; flavor: FlavorId }) {
  const before = save.affinity[who] ?? 0;
  const raw = capDelta(kind, n);
  const canon = kind === "flavor" && pick ? isCanonPick(pick.scene, who, pick.flavor) : false;
  const score = scaleDelta(who, kind, raw, canon);
  const value = clampAffinity(before + score);
  // `score` is the event's scaled delta (what the toast shows); `delta` is the post-clamp change; `raw` the v2 value.
  return { save: { ...save, affinity: { ...save.affinity, [who]: value } }, delta: value - before, score, value, raw, canon };
}

/** Each map uses +10/+7/+4/0/-4/-7/-10 once over all seven flavors. Returns problems (empty = valid). */
export function validateScene(s: SpecScene): string[] {
  const out: string[] = [];
  for (const f of s.focus) {
    const vals = WHEEL.map((w) => f.scores[w.id]);
    if (vals.some((v) => typeof v !== "number")) out.push(`${s.scene} ${f.who}: missing flavor`);
    const sorted = [...vals].sort((a, b) => (b ?? 0) - (a ?? 0));
    if (sorted.join() !== SCORE_SET.join()) out.push(`${s.scene} ${f.who}: not a permutation of the score set`);
  }
  for (const o of s.popup?.options ?? []) if (!(o in POPUP_DELTA)) out.push(`${s.scene}: unknown pop-up option ${o}`);
  return out;
}

/** Gabriel approval 10 (2026-12-27): home-gate wheels/pop-ups for scenes
 * 83/93/134/166. Scores are a permutation of SCORE_SET; empathetic is the
 * home-visit canon pick, aggressive the cold one. Pop-up Stay/Help/Leave
 * follows the wheel and the canon home chain then continues either way. */
export const HOME_WHEEL_SCENES: SpecScene[] = [
  [83, "amber"], [93, "sarah"], [134, "lily"], [166, "jess"],
].map(([scene, who]) => ({
  scene: scene as number,
  title: `${who} home`,
  group: false,
  focus: [{ who: who as string, rec: "empathetic", scores: { empathetic: 10, direct: 7, witty: 4, flirt: 0, deflect: -4, sigma: -7, aggressive: -10 } }],
  popup: { target: who as string, options: ["stay", "help", "leave"], targetFromNote: false },
  noShow: false,
}));
export function specScene(n: number): SpecScene | undefined {
  return HOME_WHEEL_SCENES.find((s) => s.scene === n) ?? SPEC_SCENES.find((s) => s.scene === n);
}

/**
 * The Grok choice a flavor leads to (content.ts `wheel.outcome`: flavor -> Grok choice label, `default` for the
 * rest), with Grok's own affinity effects for the women in focus removed: the v2 score replaces them.
 */
export function wheelChoice(line: Line, flavor: FlavorId, focus: readonly string[]): Choice | null {
  const w = line.wheel;
  if (!w) return null;
  const label = w.outcome[flavor] ?? w.outcome.default;
  const choice = line.choices?.find((c) => c.label === label);
  if (!choice) return null;
  return { ...choice, effects: (choice.effects ?? []).filter((e) => !(e.op === "affinity" && focus.includes(e.id))) };
}

export function name(who: string): string {
  return who.charAt(0).toUpperCase() + who.slice(1);
}

/** Outcome toast on-screen time (Dialogue spec §8), counted from first paint. */
export const TOAST_MS = 4000;

export type Toast = { text: string; sub: string; tone: "up" | "flat" | "down" };

/** Outcome toast (Dialogue spec §8): the scored change, the new value on ±500, the band and the next milestone. */
export function toastFor(who: string, delta: number, value: number, label: string): Toast {
  const d = fmtAffinity(delta);
  const sign = delta > 0 ? `▲ +${d}` : delta < 0 ? `▼ ${d}` : "0";
  const next = TOAST_MILESTONES.find((t) => t.at > value);
  const edge = value <= AFFINITY_RANGE.min && delta <= 0 ? " (floor)" : value >= AFFINITY_RANGE.max && delta >= 0 ? " (ceiling)" : "";
  const v = fmtAffinity(value);
  const b = band(value);
  return {
    text: `${sign} ${name(who)} · ${label}`,
    sub: `Affinity ${value > 0 ? `+${v}` : v}${edge} · ${b[0]!.toUpperCase()}${b.slice(1)}${next ? ` · ${next.at > 0 ? "+" : ""}${next.at} opens ${next.label}` : ""}`,
    tone: delta > 0 ? "up" : delta < 0 ? "down" : "flat",
  };
}
