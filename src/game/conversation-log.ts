// Conversation Log v0.2 (docs/ui/conversation-log.md, local-only spec; implemented from the
// Story Editor / Game Master assignment). Session-only record of dialogue lines and choices:
// never written into the Save (store partialize keeps only `save`), cleared on load / New game /
// title. Phone threads and dream/Results logs are separate and never append here (L8).
import { fmtAffinity } from "./affinity";
import { specScene } from "./dialogue";
import { actOf, sceneRow } from "./scenes";
import type { Mode, SceneId } from "./types";

/** L2: last 200 lines/choices, oldest at the top. */
export const LOG_CAP = 200;

export type LogEntry =
  | { kind: "line"; speaker: string; text: string; scene: number | null; place: SceneId }
  | {
      kind: "choice";
      label: string;
      /** Wheel flavor label chip, when the choice came from the seven-flavor wheel. */
      flavor?: string;
      /** The Grok outcome label the flavor played, when it differs from the spoken label. */
      outcome?: string;
      /** Affinity delta toast text, e.g. "▲ +10 Riley" / "0 Riley" (L4). */
      delta?: string;
      scene: number | null;
      place: SceneId;
    };

/** Append one entry, dropping the oldest past the 200 cap (L2). Returns a new array. */
export function appendLog(entries: readonly LogEntry[], entry: LogEntry): LogEntry[] {
  const next = [...entries, entry];
  return next.length > LOG_CAP ? next.slice(next.length - LOG_CAP) : next;
}

/** L4 delta toast text without the trailing label: "▲ +10 Riley", "▼ −6 Riley", "0 Riley" (true minus U+2212, task 8). */
export function deltaText(delta: number, who: string): string {
  const d = fmtAffinity(Math.abs(delta));
  return delta > 0 ? `▲ +${d} ${who}` : delta < 0 ? `▼ −${d} ${who}` : `0 ${who}`;
}

/**
 * L5: opens only during dialogue. The affinity pop-up is a dialogue sub-state (the pending
 * pop-up must still be there on close), so it counts; play/phone/map/journal/pause/combat/title
 * never open it. L8: phone is excluded even though it is a conversation.
 */
export function canOpenLog(mode: Mode): boolean {
  return mode === "dialogue" || mode === "popup";
}

/** Narrator lines render italic under the name "Narration"; everyone else keeps their name (L7). */
export function isNarration(speaker: string): boolean {
  return speaker === "" || speaker === "Narration" || speaker === "Narrator";
}

export const PLACE_LABEL: Record<SceneId, string> = {
  bronzeville: "Bronzeville",
  basement: "Basement",
  parents: "Parents' house",
  store: "Corner store",
  theater: "Uptown theater",
  laundry: "Laundromat",
  cafe: "Loop café",
  argyle: "Argyle walk-up",
  track: "Taylor track",
  wells: "Wells corner",
  edgewater: "Edgewater gate",
  crossroads: "Crossroads",
  factory: "Dream Factory",
  city: "Avenues",
  train: "The L",
  dungeon: "Dream hall",
};

/**
 * Per-scene header: "Scene N · Act A · Location · Title". Location/title come from the spec
 * scene's "Location — Title" when there is one, else the scene table title and the place Alex
 * is standing in. Unnumbered dialogue headers are just the place.
 */
export function sceneHeader(entry: Pick<LogEntry, "scene" | "place">): string {
  if (entry.scene == null) return PLACE_LABEL[entry.place];
  const spec = specScene(entry.scene)?.title;
  // Act IX-X spec titles are full "Location — Title" from act9-10.gen; keep whole.
  if (entry.scene >= 217 && spec) return [`Scene ${entry.scene}`, `Act ${actOf(entry.scene)}`, PLACE_LABEL[entry.place], spec].join(" · ");
  const dash = spec?.indexOf(" — ") ?? -1;
  const location = dash > 0 ? spec!.slice(0, dash) : PLACE_LABEL[entry.place];
  const title = dash > 0 ? spec!.slice(dash + 3) : (sceneRow(entry.scene)?.title ?? "");
  return [`Scene ${entry.scene}`, `Act ${actOf(entry.scene)}`, location, title].filter(Boolean).join(" · ");
}

export type LogKeyEvent = {
  code?: string;
  key?: string;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
};

export type LogKeyAction =
  | "open"
  | "close"
  | "up"
  | "down"
  | "page-up"
  | "page-down"
  | "home"
  | "end"
  | "ignore"
  | null;

/**
 * Keyboard contract: K opens (never Ctrl/Cmd/Alt+K) and closes; Esc closes while open (the
 * caller intercepts it before dialogue-exit/Pause, so closing never ends the dialogue);
 * arrows/PgUp/PgDn/Home/End scroll while open; Enter/Space and wheel digit keys are ignored
 * while open so nothing behind the modal commits.
 */
export function logKeyAction(e: LogKeyEvent, open: boolean, mode: Mode, logCode = "KeyK"): LogKeyAction {
  const code = e.code ?? "";
  if (open) {
    if (code === "Escape") return "close";
    if (code === logCode) return e.ctrlKey || e.metaKey || e.altKey ? "ignore" : "close";
    if (code === "ArrowUp") return "up";
    if (code === "ArrowDown") return "down";
    if (code === "PageUp") return "page-up";
    if (code === "PageDown") return "page-down";
    if (code === "Home") return "home";
    if (code === "End") return "end";
    if (code === "Enter" || code === "NumpadEnter" || code === "Space") return "ignore";
    if (/^(Digit|Numpad)[1-7]$/.test(code)) return "ignore";
    return null;
  }
  if (code === logCode && !e.ctrlKey && !e.metaKey && !e.altKey && canOpenLog(mode)) return "open";
  return null;
}

/** Standard-mapping gamepad buttons: A confirm, B back, View (back/select). */
export const PAD_A = 0;
export const PAD_B = 1;
export const PAD_VIEW = 8;
export const PAD_DPAD_UP = 12;
export const PAD_DPAD_DOWN = 13;

/** Controller contract: View opens/closes, B closes while open, A ignored while open, D-pad ↑/↓ scrolls (task 10). */
export function logPadAction(button: number, open: boolean, mode: Mode): LogKeyAction {
  if (button === PAD_VIEW) return open ? "close" : canOpenLog(mode) ? "open" : null;
  if (!open) return null;
  if (button === PAD_B) return "close";
  if (button === PAD_A) return "ignore";
  if (button === PAD_DPAD_UP) return "up";
  if (button === PAD_DPAD_DOWN) return "down";
  return null;
}

/** Right-stick scroll step (task 10): deadzone 0.25, proportional pixels per poll tick. */
export function logStickScroll(axisY: number): number {
  if (!Number.isFinite(axisY) || Math.abs(axisY) < 0.25) return 0;
  return Math.round(axisY * 48);
}
