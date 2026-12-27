/** Bonds helpers (task 38, hud-panels §6): bipolar -500..+500 bar, gates, history. */
import type { Save } from "./types";
import { characterIdForName, sceneBondHistory } from "./journal-notes";
export const BOND_TICKS = [-150, 0, 20, 40, 290] as const;
export const BOND_GATES = [
  { at: 0, label: "Second date" },
  { at: 20, label: "Home interior scene" },
  { at: 40, label: "Act VIII repair scene" },
  { at: 290, label: "Her ending slide (Good band)" },
] as const;
export const signedAffinity = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : "0");
/** Percent across the bipolar bar; 0 sits at 50%. */
export const bondPct = (n: number) => ((Math.max(-500, Math.min(500, n)) + 500) / 1000) * 100;
export function bondUnlocks(value: number) {
  return BOND_GATES.map((g) => ({ ...g, unlocked: value >= g.at, toGo: Math.max(0, g.at - value) }));
}
export function nextBondGate(value: number) {
  return bondUnlocks(value).find((g) => !g.unlocked) ?? null;
}
/**
 * "What happened" (hud-panels §6; task 162): reached Act II / home-gate scene
 * history for her (journal-notes.ts, spoiler-safe: only resolved scenes),
 * then stored journal entries naming her, newest first within each group.
 * Scene lines already covered by a stored entry naming the same scene are
 * de-duplicated by their "Scene N —" prefix.
 */
export function bondHistory(save: Save, name: string): string[] {
  const stored = [...(save.journal ?? [])]
    .reverse()
    .filter((j) => `${j.title} ${j.body}`.includes(name))
    .map((j) => `${j.title} — ${j.body}`);
  const who = characterIdForName(name);
  const scenes = who ? sceneBondHistory(save, who) : [];
  const covered = new Set(stored.map((h) => h.match(/^Scene \d+/)?.[0]).filter(Boolean));
  return [...scenes.filter((h) => !covered.has(h.match(/^Scene \d+/)?.[0])), ...stored];
}
export const PANEL_TABS = [
  { id: "phone", label: "Phone", key: "P" },
  { id: "map", label: "L map", key: "M" },
  { id: "journal", label: "Journal", key: "J" },
  { id: "bonds", label: "Bonds", key: "B" },
] as const;
export type PanelTabId = (typeof PANEL_TABS)[number]["id"];
/** Bug445: one confirm-open detection everywhere — any [role="alertdialog"]
 * in the document (PanelShell, Pause, Title, Map travel), not only inside
 * the panel section that happens to own the key handler. */
export const CONFIRM_DIALOG_SELECTOR = '[role="alertdialog"]';
export function confirmDialogOpen(root: { querySelector: (sel: string) => unknown } | null | undefined): boolean {
  return Boolean(root?.querySelector(CONFIRM_DIALOG_SELECTOR));
}

/** Q/E (and LB/RB) cycle; P/M/J/B jump. Returns null for other keys / modifiers. */
export function panelTabKey(code: string, current: PanelTabId, mods = false, confirmOpen = false): PanelTabId | null {
  // GM395: panel tab shortcuts never fire while a confirm dialog is open.
  if (mods || confirmOpen) return null;
  const jump = PANEL_TABS.find((t) => `Key${t.key}` === code);
  if (jump) return jump.id;
  const i = PANEL_TABS.findIndex((t) => t.id === current);
  if (code === "KeyE") return PANEL_TABS[(i + 1) % PANEL_TABS.length]!.id;
  if (code === "KeyQ") return PANEL_TABS[(i + PANEL_TABS.length - 1) % PANEL_TABS.length]!.id;
  return null;
}
