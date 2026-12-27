/** Grid combat UI model (tasks 57-60, grid-combat.md §3-5): regions, menu, overlays. */
export type GridRegion = "alex-plate" | "turn-banner" | "minimap" | "action-menu" | "foe-stack" | "confirm-bar" | "log";
export const GRID_REGIONS: GridRegion[] = ["alex-plate", "turn-banner", "minimap", "action-menu", "foe-stack", "confirm-bar", "log"];
export type MenuRow = { key: number; id: string; label: string; sub: string; disabled: boolean; reason?: string; group: "core" | "more" };
export function gridMenu(opts: {
  foeInReach: boolean; weaveCost: number; de: number; stones: number; food: number; dreamStones: number;
  soulReady: boolean; soulLabel: string; mov: number; movesLeft: number;
}): MenuRow[] {
  return [
    { key: 1, id: "strike", label: "Attack", sub: opts.foeInReach ? "in reach" : "", disabled: !opts.foeInReach, reason: opts.foeInReach ? undefined : "No foe in reach", group: "core" },
    { key: 2, id: "weave-menu", label: "Weave", sub: "▸", disabled: false, group: "core" },
    { key: 3, id: "item-menu", label: "Item", sub: "▸", disabled: opts.stones + opts.food + opts.dreamStones <= 0, reason: opts.stones + opts.food + opts.dreamStones <= 0 ? "Pack empty" : undefined, group: "core" },
    { key: 4, id: "move", label: "Move", sub: `up to ${opts.mov}`, disabled: opts.movesLeft <= 0, reason: opts.movesLeft <= 0 ? "No moves left" : undefined, group: "core" },
    { key: 5, id: "guard", label: "Guard", sub: "", disabled: false, group: "more" },
    { key: 6, id: "soul", label: "Soul Gate", sub: opts.soulLabel, disabled: !opts.soulReady, reason: opts.soulReady ? undefined : opts.soulLabel, group: "more" },
    { key: 7, id: "end", label: "End turn", sub: "", disabled: false, group: "more" },
  ];
}
export function weaveRows(opts: { de: number; weaveCost: number; foeInReach: boolean; focusReach: boolean }) {
  return [
    { id: "focus", label: "Focus", cost: 4, reach: "2 tiles ahead", disabled: opts.de < 4 || !opts.focusReach,
      reason: [opts.de < 4 ? `Needs 4 DE · have ${opts.de}` : "", !opts.focusReach ? "No foe in Focus reach" : ""].filter(Boolean).join(" · ") || undefined },
    { id: "weave", label: "Weave", cost: opts.weaveCost, reach: "1 tile", disabled: opts.de < opts.weaveCost || !opts.foeInReach,
      reason: opts.de < opts.weaveCost ? `Needs ${opts.weaveCost} DE · have ${opts.de}` : !opts.foeInReach ? "No foe in reach" : undefined },
    { id: "reject", label: "Reject", cost: 2, reach: "1 tile", disabled: opts.de < 2,
      reason: opts.de < 2 ? `Needs 2 DE · have ${opts.de}` : undefined },
  ];
}
export function itemRows(opts: { stones: number; food: number; dreamStones: number; hpFull: boolean; deFull: boolean; spotted: boolean }) {
  return [
    { id: "stone", label: `Waking stone · ×${opts.stones}`, effect: "Heals 20% of health", disabled: opts.stones <= 0 || opts.hpFull, reason: opts.stones <= 0 ? "None left" : opts.hpFull ? "HP is full" : undefined },
    { id: "food", label: `Dream food · ×${opts.food}`, effect: "Heals 10% HP and 15% DE", disabled: opts.food <= 0 || (opts.hpFull && opts.deFull), reason: opts.food <= 0 ? "None left" : opts.hpFull && opts.deFull ? "HP and DE are full" : undefined },
    { id: "dreamstone", label: `Dreamstone · heal · ×${opts.dreamStones}`, effect: "Heals 16 HP", disabled: opts.dreamStones <= 0 || opts.hpFull, reason: opts.dreamStones <= 0 ? "None left" : opts.hpFull ? "HP is full" : undefined },
    { id: "dreamstone-convert", label: `Dreamstone · Dreamage · ×${opts.dreamStones}`, effect: "Break into 6 Dreamage", disabled: opts.dreamStones <= 0, reason: opts.dreamStones <= 0 ? "None left" : undefined },
    { id: "exit", label: `Dreamstone · exit dungeon · ×${opts.dreamStones}`, effect: "Leave the dungeon", disabled: opts.dreamStones <= 0 || opts.spotted, reason: opts.spotted ? "Can't exit: an enemy has you spotted" : opts.dreamStones <= 0 ? "None left" : undefined },
  ];
}
/** Tile overlay layers (§5.1): pattern + edge, two-tone stroke for every floor (§5.2). */
export const TILE_LAYERS = [
  { id: "move", edge: "solid", pattern: "centre dot", color: "#72b8f0", keyline: "#141820", inset: 3 },
  { id: "reach", edge: "solid", pattern: "45° hatch", color: "#e2a04a", keyline: "#141820", inset: 0 },
  { id: "sight", edge: "dotted", pattern: "dot grid", color: "#f3eadc", keyline: "#141820", inset: 9 },
  { id: "danger", edge: "double", pattern: "cross-hatch", color: "#e8765f", keyline: "#141820", inset: 6 },
  { id: "cursor", edge: "corner brackets", pattern: "none", color: "#f3eadc", keyline: "#141820", inset: -3 },
  { id: "facing", edge: "chevron", pattern: "none", color: "#e2a04a", keyline: "#141820", inset: 0 },
] as const;
export const FLOOR_COLORS = { factory: "#5c4034", palace: "#cbbba4", labyrinth: "#24343c", nightmare: "#3a2028" } as const;
function lum(hex: string) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
}
export function contrastRatio(a: string, b: string) {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}
/** Every layer passes 3:1 on every floor via colour stroke or ink keyline (§5.2). */
export function overlayContrastOk() {
  return TILE_LAYERS.every((l) => Object.values(FLOOR_COLORS).every((f) => Math.max(contrastRatio(l.color, f), contrastRatio(l.keyline, f)) >= 3));
}

/** Item row -> action (task 59): the exit row is its own action, never the DE-restore "dreamstone". */
export type ItemActionId = "stone" | "food" | "dreamstone" | "dreamstone-convert" | "exit";
export const itemActionId = (rowId: string): ItemActionId => (rowId === "exit" ? "exit" : (rowId as ItemActionId));

/** Combat region layouts (§3.2-3.4): grid areas per form factor; styles.css mirrors these. */
export const COMBAT_LAYOUTS = {
  desktop: ["alex-plate turn-banner minimap", "alex-plate . foe-stack", ". . confirm-bar", "log . action-menu"],
  portrait: ["turn-banner", "alex-plate", "foe-stack", ".", "log", "confirm-bar", "action-menu"],
  landscape: ["alex-plate turn-banner turn-banner", "foe-stack . action-menu", "log confirm-bar action-menu"],
} as const;

/** Tile overlay pattern geometry (§5.1), in tile-local units (-0.5..0.5): hatch, dots, cross-hatch, brackets. */
export type Seg = { x1: number; z1: number; x2: number; z2: number };
export function hatchSegments(step = 0.22): Seg[] {
  const lines: Seg[] = [];
  for (let c = -0.75; c <= 0.75; c += step) {
    const pts: [number, number][] = [];
    for (const [x, z] of [[-0.5, c + 0.5], [0.5, c - 0.5], [c + 0.5, -0.5], [c - 0.5, 0.5]] as [number, number][])
      if (x >= -0.5 && x <= 0.5 && z >= -0.5 && z <= 0.5) pts.push([x, z]);
    if (pts.length >= 2) lines.push({ x1: pts[0]![0], z1: pts[0]![1], x2: pts[1]![0], z2: pts[1]![1] });
  }
  return lines;
}
export const crossHatchSegments = (step = 0.3): Seg[] => [
  ...hatchSegments(step),
  ...hatchSegments(step).map((s) => ({ x1: s.x1, z1: -s.z1, x2: s.x2, z2: -s.z2 })),
];
export function dotGridPoints(step = 0.25): { x: number; z: number }[] {
  const out: { x: number; z: number }[] = [];
  for (let x = -step; x <= step + 1e-9; x += step) for (let z = -step; z <= step + 1e-9; z += step) out.push({ x, z });
  return out;
}
export function cornerBracketSegments(half = 0.52, arm = 0.2): Seg[] {
  const out: Seg[] = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    out.push({ x1: sx * half, z1: sz * half, x2: sx * (half - arm), z2: sz * half });
    out.push({ x1: sx * half, z1: sz * half, x2: sx * half, z2: sz * (half - arm) });
  }
  return out;
}

/** Tasks 61-66: foe info/pips (§7), enemy-phase pacing (§10), damage preview/reflect (combat §11),
 * Dream Weaving readouts (§12.3), fixed turn-order strip (combat §2). Display models only: no mechanics. */
export type StatusPip = { name: string; turns: number | null; kind: "debuff" | "buff"; icon: string };
export const pipText = (p: StatusPip) => `${p.name} ${p.turns ?? "—"}`;
/** Debuffs left of the divider, buffs right (§7): returns [debuffs, buffs]. */
export const splitPips = (pips: StatusPip[]): [StatusPip[], StatusPip[]] => [
  pips.filter((p) => p.kind === "debuff"),
  pips.filter((p) => p.kind === "buff"),
];
type AlexPipRun = {
  fear?: number; blur?: number; poison?: number; bleed?: number; webbed?: number; guard?: boolean;
  fearImmune?: number | boolean;
  status?: { confusion?: number; stun?: number; defDown?: number; defDownTurns?: number; spdDown?: number;
    spdDownTurns?: number; curse?: number; disarm?: number; barrier?: string };
};
export function alexStatusPips(run: AlexPipRun): StatusPip[] {
  const st = run.status ?? {};
  const out: StatusPip[] = [];
  const add = (name: string, turns: number | undefined, icon: string, kind: StatusPip["kind"] = "debuff") => {
    if ((turns ?? 0) > 0) out.push({ name, turns: turns!, kind, icon });
  };
  add("Fear", run.fear, "Ghost");
  add("Confusion", st.confusion, "Shell");
  add("Stun", st.stun, "Clock");
  add("Immobilize", run.webbed, "Grid2x2X");
  add("Poison", run.poison, "FlaskConical");
  add("Bleed", run.bleed, "Droplet");
  add("Blur", run.blur, "EyeOff");
  if ((st.defDown ?? 0) > 0) out.push({ name: `DEF −${5 * st.defDown!}%`, turns: st.defDownTurns ?? null, kind: "debuff", icon: "ShieldMinus" });
  if ((st.spdDown ?? 0) > 0) out.push({ name: `SPD −${5 * st.spdDown!}%`, turns: st.spdDownTurns ?? null, kind: "debuff", icon: "Snail" });
  add("Curse", st.curse, "Hexagon");
  add("Disarm", st.disarm, "HandMetal");
  if (st.barrier) out.push({ name: "Barrier", turns: null, kind: "debuff", icon: "Grid2x2X" });
  if (run.guard) out.push({ name: "Guard", turns: 1, kind: "buff", icon: "Shield" });
  const immune = typeof run.fearImmune === "number" ? run.fearImmune : run.fearImmune ? 1 : 0;
  if (immune > 0) out.push({ name: "Fear immunity", turns: immune, kind: "buff", icon: "ShieldCheck" });
  return out;
}
type FoeFxLike = { overclock?: number; allyBuff?: number; hot?: number; invuln?: number; mresUp?: boolean; atkDark?: number; spdDark?: number };
export function foeStatusPips(fx: FoeFxLike | undefined): StatusPip[] {
  if (!fx) return [];
  const out: StatusPip[] = [];
  const add = (name: string, turns: number | undefined, icon: string) => {
    if ((turns ?? 0) > 0) out.push({ name, turns: turns!, kind: "buff", icon });
  };
  add("Overclock", fx.overclock, "Gauge");
  add("Ally Buff", fx.allyBuff, "ChevronsUp");
  add("Regen", fx.hot, "HeartPulse");
  add("Invulnerable", fx.invuln, "ShieldCheck");
  if (fx.mresUp) out.push({ name: "Magic Res Up", turns: null, kind: "buff", icon: "Gem" });
  if ((fx.atkDark ?? 0) > 0) out.push({ name: `ATK up ×${fx.atkDark}`, turns: null, kind: "buff", icon: "ChevronsUp" });
  if ((fx.spdDark ?? 0) > 0) out.push({ name: `SPD up ×${fx.spdDark}`, turns: null, kind: "buff", icon: "Gauge" });
  return out;
}
export type FoeCardInput = {
  id: string; name: string; role: "Boss" | "Mob"; hp: number; hpMax: number; dePool: number;
  pips: StatusPip[]; reflect: string | null; seesYou: boolean; enrage?: string | null;
};
export type FoeCard = FoeCardInput & { letter: string; focused: boolean; compact: string };
/** §7: focused foe = full card, every other foe one compact row. Letters follow floor list order. */
export function foeCards(foes: FoeCardInput[], focusedId: string | null): FoeCard[] {
  return foes.map((f, i) => {
    const letter = String.fromCharCode(65 + (i % 26)) + (i >= 26 ? String(Math.floor(i / 26)) : "");
    const n = f.pips.length;
    return { ...f, letter, focused: f.id === focusedId,
      compact: `${letter} · ${f.name} · HP ${f.hp}/${f.hpMax} · ${n} status${n === 1 ? "" : "es"}` };
  });
}
/** Real Alex enrage line from data (§7): own turns taken so far, enrages on his turn 8. */
export function enrageLine(ownTurns: number, enrageTurn = 8): string {
  if (ownTurns >= enrageTurn) return "⚠ Enraged";
  const toGo = enrageTurn - ownTurns;
  return `Enrages on his turn ${enrageTurn} · ${toGo} to go`;
}
/** Reflect chip text from data (combat §11.2), softer live lock: 25% of the hit, typed like the attack,
 * reduced by Alex's DEF (physical) or Willpower (dream) — status.ts reflectDamage. */
export function reflectChip(trick: string | undefined): string | null {
  switch (trick) {
    case "reflect": case "gallery": return "↻ Reflects 25% of the hit · typed like your attack, cut by your DEF/Willpower";
    case "reflectMind": return "↻ Reflects 25% of a mental hit · cut by your Willpower";
    case "reflectAny": return "↻ Reflects 25% of any hit · typed like your attack, cut by your DEF/Willpower";
    default: return null;
  }
}
export const reflectApplies = (trick: string | undefined, mental: boolean) =>
  trick === "reflect" || trick === "gallery" || trick === "reflectAny" || (trick === "reflectMind" && mental);
/** Expected-value damage preview (combat §11) on live formulas: hit = HIT/(HIT+SPD);
 * avg hit = max(1, round(power − 0.45×def)) + 1 (mean of the 0–2 roll), then element/weak/resist rounding;
 * expected reflect uses the softer reflectDamage reduction. Preview only, never feeds resolution. */
export function damagePreview(opts: {
  power: number; hit: number; foeSpd: number; foeDef: number; mult?: number;
  reflect: boolean; mental: boolean; alexDef: number; alexWillpower: number; alexHp: number;
}) {
  const hitPct = opts.hit / (opts.hit + Math.max(1, opts.foeSpd));
  const base = Math.max(1, Math.round(opts.power - opts.foeDef * 0.45)) + 1;
  const avg = Math.max(1, Math.round(base * (opts.mult ?? 1)));
  const maxHit = Math.max(1, Math.round((base + 1) * (opts.mult ?? 1)));
  const stat = opts.mental ? opts.alexWillpower : opts.alexDef;
  const back = (n: number) => (opts.reflect ? Math.max(0, Math.round((n * 25 - stat * 45) / 100)) : 0);
  const expected = hitPct * avg;
  const expectedReflect = hitPct * back(avg);
  const maxReflect = back(maxHit);
  return {
    hitPct, avg, expected, expectedReflect, maxReflect, net: expected - expectedReflect,
    lethalReflect: maxReflect >= opts.alexHp,
    line: `Expected dmg ≈${expected.toFixed(2)}${opts.reflect ? ` / ↻ Reflected ≈−${expectedReflect.toFixed(2)}` : ""} / Expected net ≈${(expected - expectedReflect).toFixed(2)}`,
    sub: `hit ${(hitPct * 100).toFixed(1)}% · avg, not guaranteed${opts.reflect ? ` · max reflect ${maxReflect}/hit` : ""}`,
  };
}
/** Best-net star (combat §11.1 rev 7): highest expected net among legal actions; ties keep list order. */
export function bestNet<T extends { id: string; net: number; legal: boolean }>(rows: T[]): string | null {
  let best: T | null = null;
  for (const r of rows) if (r.legal && (!best || r.net > best.net)) best = r;
  return best?.id ?? null;
}
/** Dream Weavings per weapon (combat §12.1) with Dec 19 halved costs, round half up: Recall Volley 7, Lull Wave 8.
 * Task 105: these are the LIVE Weave costs — sheet() (logic.ts) reads them through
 * weavingCost(), so the readout, the menu row and the DE actually spent all agree. */
export const WEAVINGS: Record<string, { name: string; deCost: number; shape: string; power: number; status: string; cooldown: number; damageType: "physical" | "dream" }> = {
  sword: { name: "Seam Cleave", deCost: 6, shape: "Close: 3-tile arc", power: 1.4, status: "none", cooldown: 0, damageType: "physical" },
  axe: { name: "Sundering Drop", deCost: 5, shape: "Close: single adjacent", power: 2.4, status: "Defense Down, 2 turns", cooldown: 1, damageType: "physical" },
  spear: { name: "Thought Lance", deCost: 6, shape: "Ranged: line 3", power: 1.2, status: "Immobilize 1 turn, first target", cooldown: 1, damageType: "physical" },
  gloves: { name: "Lucid Flurry", deCost: 6, shape: "Close: single adjacent, 2 hits", power: 3.24, status: "Stun 1 turn, 25%", cooldown: 2, damageType: "physical" },
  bow: { name: "Recall Volley", deCost: 7, shape: "Ranged: 3×3 area, centre ≤4 tiles", power: 0.9, status: "Blur / Accuracy Down 1 turn", cooldown: 2, damageType: "physical" },
  staff: { name: "Lull Wave", deCost: 8, shape: "Ranged: cone 3", power: 1.15, status: "Speed Down 2 turns", cooldown: 1, damageType: "dream" },
  claws: { name: "Ember Rake", deCost: 5, shape: "Close: single adjacent", power: 1.6, status: "Bleeding 3 turns", cooldown: 1, damageType: "physical" },
  gun: { name: "Flare Shot", deCost: 7, shape: "Ranged: line 4, pierces", power: 1.1, status: "Fear 1 turn, 25%", cooldown: 1, damageType: "physical" },
  rod: { name: "Waking Blow", deCost: 6, shape: "Close: single adjacent", power: 1.7, status: "Stun 1 turn, 30%", cooldown: 2, damageType: "physical" },
};
/**
 * Live Weave DE cost (task 105): the equipped weapon's locked Dec 19 Weaving cost
 * (bow Recall Volley 7, staff Lull Wave 8, …); unarmed/unknown weapons keep the
 * generic fallback (sheet's 6, or 3 with Intelligence invested).
 */
export function weavingCost(weaponId: string | null | undefined, fallback: number): number {
  return (weaponId && WEAVINGS[weaponId]?.deCost) || fallback;
}
/**
 * Facing marker (task 104, grid-combat §5.1): an open faced tile gets the chevron
 * ON that tile; a foe on the faced tile gets the edge badge instead; a wall gets
 * neither. Never a chevron on Alex's own tile.
 */
export function facingMarker(front: { x: number; z: number; open: boolean; foe: boolean }):
  | { kind: "chevron"; x: number; z: number }
  | { kind: "badge"; x: number; z: number }
  | null {
  if (front.foe) return { kind: "badge", x: front.x, z: front.z };
  if (front.open) return { kind: "chevron", x: front.x, z: front.z };
  return null;
}
/** §12.3 readout + disabled states; reason is always text. Cooldown/Shaken are caller state (not in live engine). */
export function weavingReadout(weaponId: string | null | undefined, opts: { de: number; foeInReach: boolean; cooldown?: number; shaken?: boolean }) {
  const w = (weaponId && WEAVINGS[weaponId]) || null;
  if (!w) return null;
  const reason = opts.shaken ? "Shaken: no weaving today"
    : (opts.cooldown ?? 0) > 0 ? `Cooldown: ${opts.cooldown} turn${opts.cooldown === 1 ? "" : "s"}`
    : opts.de < w.deCost ? `Needs ${w.deCost} DE · have ${opts.de}`
    : !opts.foeInReach ? "No target in reach" : undefined;
  return { ...w, disabled: Boolean(reason), reason,
    line: `${w.name} · ${w.deCost} DE (have ${opts.de}) · ${w.shape} · power ${w.power} · ${w.status} · cooldown ${w.cooldown}` };
}
/** Fixed turn-order strip (combat §2): Alex first, then enemies in list order; SPD never reorders.
 * Dead foes drop out without renumbering; Stun/Confusion/Fear show "skips" but never move the chip. */
export type TurnChip = { n: number; id: string; label: string; current: boolean; skips: boolean; dead: boolean };
export function turnOrder(round: number, foes: { id: string; name: string; dead?: boolean; skips?: boolean }[], currentId: string | null) {
  const chips: TurnChip[] = [{ n: 1, id: "alex", label: "1 · Alex", current: currentId === "alex", skips: false, dead: false }];
  foes.forEach((f, i) => {
    if (f.dead) return;
    chips.push({ n: i + 2, id: f.id, label: `${i + 2} · ${f.name}${f.skips ? " (skips)" : ""}`,
      current: currentId === f.id, skips: Boolean(f.skips), dead: false });
  });
  return { round, chips, caption: "Fixed order every round: Alex first, then enemies in list order · SPD never reorders (evasion only)" };
}
/** Enemy-phase pacing (§10): presentation only. Durations TBD in spec; playtest values, Instant = summary only. */
export const ENEMY_PHASE_SPEEDS = ["normal", "fast", "instant"] as const;
export type EnemyPhaseSpeed = (typeof ENEMY_PHASE_SPEEDS)[number];
export const phaseStepMs = (speed: EnemyPhaseSpeed, fastForward = false, reduceMotion = false) =>
  speed === "instant" ? 0 : fastForward || speed === "fast" ? 250 : reduceMotion ? 400 : 900;
/** Batch4 208: player input is gated while paced enemy-phase lines are still
 * showing (normal/fast); instant never locks, and finishing/skipping/closing
 * the summary unlocks. Presentation timing only; no combat-rule change. */
export function enemyPhaseInputLocked(speed: EnemyPhaseSpeed, shown: number, total: number, done: boolean): boolean {
  return speed !== "instant" && !done && total >= 2 && shown < total;
}
export function enemyPhaseBanner(opts: { letter: string; name: string; index: number; total: number; sealed?: boolean }) {
  return `Enemy phase · ${opts.letter} · ${opts.name} (${opts.index + 1} of ${opts.total})${opts.sealed ? " · Sealed arena · only these foes act" : ""}`;
}
/** Phase summary card (§10): every foe action line in order; unseen foes collapse to their result lines. */
export function phaseSummary(lines: string[]): { title: string; lines: string[] } {
  return { title: "Enemy phase summary", lines: [...lines] };
}
export const offScreenChip = (name: string, where: string) => `${name} · ${where}`;
