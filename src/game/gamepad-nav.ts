/**
 * Task 93: gamepad navigation helpers for Title / Pause / main panels.
 * Pure logic only — overlay.tsx polls the pad in its existing interval, feeds
 * button states through pressedEdges(), maps each edge with padNavAction(), and
 * moves DOM focus with focusNextIndex() over the panel's focusable buttons
 * (confirm = click focused). Task 106: B-back is no longer skipped — the
 * innermost registered panel handler runs first (confirm cancels, map zoom
 * steps back, phone thread returns to the list, dialogue unfocuses), then
 * padBackAction() is the mode-level fallback. Dialogue, affinity pop-ups and
 * Results are in the navigation set alongside Title/Pause/panels.
 * Standard mapping: A=0 confirm, B=1 back, View=8 log, d-pad 12/13/14/15.
 */
export type PadNavAction = "up" | "down" | "left" | "right" | "confirm" | "back" | "openLog" | "closeLog" | null;
export type PadNavContext = { mode: string; logOpen: boolean };

const NAV_MODES = new Set(["title", "pause", "journal", "bonds", "map", "phone", "dialogue", "popup", "results"]);

/** Map one edge-pressed button to a navigation action for the current UI context. */
export function padNavAction(button: number, ctx: PadNavContext): PadNavAction {
  if (ctx.logOpen) {
    if (button === 1 || button === 8) return "closeLog";
    if (button === 12) return "up";
    if (button === 13) return "down";
    return null; // A ignored while the log is open (existing L-rule)
  }
  if (button === 8) return ctx.mode === "dialogue" || ctx.mode === "popup" ? "openLog" : null;
  if (!NAV_MODES.has(ctx.mode)) return null;
  switch (button) {
    case 12: return "up";
    case 13: return "down";
    case 14: return "left";
    case 15: return "right";
    case 0: return "confirm";
    case 1: return "back";
    default: return null;
  }
}

export type PadBackAction = "dismissPopup" | "closeResults" | "unfocusDialogue" | "closePanels" | "panelBack" | "none";

/**
 * Mode-level B-back fallback (task 106), used when no inner panel handler took
 * the press: pop-up B dismisses (no change), Results B continues, dialogue B
 * unfocuses the wheel (a dialogue choice is not cancellable), Journal/Bonds B
 * closes the panel. Title/Map/Phone/Pause own sub-views, so their handlers run
 * first ("panelBack"); with none registered they fall back to closing the
 * panel — except Title, which never drops into play.
 */
export function padBackAction(mode: string): PadBackAction {
  switch (mode) {
    case "popup": return "dismissPopup";
    case "results": return "closeResults";
    case "dialogue": return "unfocusDialogue";
    case "journal":
    case "bonds": return "closePanels";
    case "title":
    case "map":
    case "phone":
    case "pause": return "panelBack";
    default: return "none";
  }
}

/** Indices pressed this poll that were not pressed last poll (edge detection). */
export function pressedEdges(prev: readonly boolean[], buttons: readonly { pressed: boolean }[]): number[] {
  const out: number[] = [];
  buttons.forEach((b, i) => { if (b.pressed && !prev[i]) out.push(i); });
  return out;
}

/** Next focus index moving `dir` (+1/-1) through `count` items, wrapping; -1 when empty. */
export function focusNextIndex(current: number, count: number, dir: 1 | -1): number {
  if (count <= 0) return -1;
  if (current < 0 || current >= count) return dir === 1 ? 0 : count - 1;
  return (current + dir + count) % count;
}

/** Left-stick direction with deadzone, for panels that prefer stick nav. */
export function stickDirection(x: number, y: number, deadzone = 0.5): "up" | "down" | "left" | "right" | null {
  if (Math.abs(y) >= Math.abs(x) && Math.abs(y) > deadzone) return y < 0 ? "up" : "down";
  if (Math.abs(x) > deadzone) return x < 0 ? "left" : "right";
  return null;
}

/**
 * Bug457: D-pad focus is scoped to the open panel's [data-pad-scope]
 * element for every nav mode (title/pause/panels/dialogue/popup/results),
 * never the whole .game-root HUD behind it. Returns the selector to query.
 */
export function padScopeSelector(mode: string): string {
  return NAV_MODES.has(mode) ? `[data-pad-scope="${mode}"]` : ".game-root";
}
