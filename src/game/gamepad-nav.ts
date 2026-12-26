/**
 * Task 93: gamepad navigation helpers for Title / Pause / main panels.
 * Pure logic only — overlay.tsx (owned elsewhere) still needs wiring: poll the pad
 * in its existing interval, feed button states through pressedEdges(), map each
 * edge with padNavAction(), and move DOM focus with focusNextIndex() over the
 * panel's focusable buttons (confirm = click focused, back = existing handlers).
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
