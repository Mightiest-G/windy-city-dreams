/**
 * Task 95: reduce-motion helpers. settings.ts already resolves the Accessibility
 * toggle (defaulting from prefers-reduced-motion) and stamps
 * html[data-reduce-motion="1"] for styles.css; overlay.tsx already reads
 * settings.reduceMotion for combat phase timing. Wiring still needed in
 * overlay.tsx: use motionDuration()/shouldAnimate() for dialogue, Conversation
 * Log and panel transitions instead of fixed durations.
 */
/** Effective setting: explicit toggle wins; otherwise the OS preference. */
export function resolveReduceMotion(setting: boolean | undefined, mediaMatches: boolean): boolean {
  return typeof setting === "boolean" ? setting : mediaMatches;
}

/** Transition duration in ms: 0 (instant) under reduce-motion, else `baseMs`. */
export function motionDuration(baseMs: number, reduceMotion: boolean): number {
  return reduceMotion ? 0 : Math.max(0, baseMs);
}

export function shouldAnimate(reduceMotion: boolean): boolean {
  return !reduceMotion;
}

/** Named UI transitions (dialogue/log/panels) resolved through motionDuration. */
export const UI_TRANSITION_MS = { dialogue: 180, log: 160, panel: 200 } as const;
export type UiTransition = keyof typeof UI_TRANSITION_MS;
export function uiTransitionMs(kind: UiTransition, reduceMotion: boolean): number {
  return motionDuration(UI_TRANSITION_MS[kind], reduceMotion);
}
