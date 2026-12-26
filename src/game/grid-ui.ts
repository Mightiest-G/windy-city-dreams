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
    { id: "food", label: `Dream food · ×${opts.food}`, effect: "Heals 10% HP and 15% DE", disabled: opts.food <= 0, reason: opts.food <= 0 ? "None left" : undefined },
    { id: "dreamstone", label: `Dreamstone · restore DE · ×${opts.dreamStones}`, effect: "Restores 10% DE", disabled: opts.dreamStones <= 0 || opts.deFull, reason: opts.dreamStones <= 0 ? "None left" : opts.deFull ? "DE is full" : undefined },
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
