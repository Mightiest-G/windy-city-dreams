import { isContextLost, subscribeContextLost } from "./context-loss";

const real = new Set<string>();
let override: Set<string> | null = null;
let interactHandler: (() => void) | null = null;
/** Interact bind (task 22 Controls remap); settings.applySettings keeps this current. */
let interactCode = "KeyE";
export function setInteractCode(code: string) { if (code) interactCode = code; }
export function getInteractCode() { return interactCode; }

export const stick = { x: 0, y: 0 };
/** Right stick. x orbits the camera, y tilts it. */
export const look = { x: 0, y: 0 };

export const sim = {
  x: -1.2,
  z: 8,
  yaw: 0,
  speed: 0,
  orbit: 0,
  pitch: 0,
};

// Time-based key holds: keydown/keyup timestamps (event.timeStamp, same clock as performance.now()) so a
// 400 ms hold moves 400 ms worth even when a software-GL frame takes 200+ ms and the key is released between frames.
const downAt = new Map<string, number>();
const pending = new Map<string, number>();
let consumedAt = 0;

function stamp(e: Event) {
  return e.timeStamp > 0 ? e.timeStamp : performance.now();
}

/**
 * rc5-bal9 (PF: town taps "move or turn a tiny amount, ~100 D taps to face a door"): a tap is time-based like a hold, so
 * a 30 ms tap turned 0.075 rad (4 deg) and stepped 13 cm. A press shorter than TAP_MIN_MS counts as TAP_MIN_MS: one tap
 * is a ~17 deg turn (0.12 s x 2.5 rad/s) or a ~0.5 m step (0.12 s x 4.4 m/s). Holds of TAP_MIN_MS or more are unchanged.
 * Free-roam only (the dungeon grid has its own one-press-one-tile queue).
 */
export const TAP_MIN_MS = 120;

function release(code: string, at: number) {
  const t0 = downAt.get(code);
  if (t0 === undefined) return;
  const measured = Math.max(0, at - Math.max(t0, consumedAt));
  const total = Math.max(0, at - t0);
  const topUp = total < TAP_MIN_MS ? TAP_MIN_MS - total : 0;
  pending.set(code, (pending.get(code) ?? 0) + measured + topUp);
  downAt.delete(code);
}

/**
 * Seconds each key was held since the previous call (one call per frame). Probe-key overrides count as held
 * for the whole frame (`frameSec`).
 */
export function consumeHeld(now: number, frameSec: number): (code: string) => number {
  if (override) {
    const o = override;
    return (code) => (o.has(code) ? frameSec : 0);
  }
  const out = new Map(pending);
  for (const [code, t0] of downAt)
    out.set(code, (out.get(code) ?? 0) + Math.max(0, now - Math.max(t0, consumedAt)));
  pending.clear();
  consumedAt = now;
  return (code) => Math.min(1, (out.get(code) ?? 0) / 1000);
}

/**
 * rc5-bal8c (PF, ?qs=floor5: "instant taps of W, W, A and D did nothing and T stayed at 1"): the grid read the keys
 * HELD at the frame, so a tap whose keydown and keyup both land between two frames (slow frames while the model is
 * still loading, or a camera easing) was never seen. Every fresh keydown is now queued and the grid consumes one per
 * frame, in order, so one short tap is always one step or turn. Presses older than PRESS_TTL_MS are dropped (a key hit
 * during a dialogue must not walk Alex later); the queue is capped.
 */
export const PRESS_TTL_MS = 3000;
export const PRESS_QUEUE_MAX = 8;
const presses: { code: string; at: number }[] = [];
export function queuePress(code: string, at: number = performance.now()): void {
  presses.push({ code, at });
  if (presses.length > PRESS_QUEUE_MAX) presses.shift();
}
/** Oldest fresh queued press whose code `accept`s, removed from the queue; null when there is none. */
export function takePress(accept: (code: string) => boolean, now: number = performance.now()): string | null {
  while (presses.length && now - presses[0].at > PRESS_TTL_MS) presses.shift();
  const i = presses.findIndex((p) => accept(p.code));
  if (i < 0) return null;
  return presses.splice(i, 1)[0].code;
}
export function clearPresses(): void {
  presses.length = 0;
}
export function pendingPresses(): number {
  return presses.length;
}
/** The grid's key map: A / left turns left, D / right turns right, W / up steps. */
export function gridKey(code: string): "left" | "right" | "forward" | null {
  if (code === "KeyA" || code === "ArrowLeft") return "left";
  if (code === "KeyD" || code === "ArrowRight") return "right";
  if (code === "KeyW" || code === "ArrowUp") return "forward";
  return null;
}

export function held(): ReadonlySet<string> {
  return override ?? real;
}

export function setProbeKeys(codes: string[]) {
  for (const c of codes) if (!override?.has(c)) queuePress(c);
  override = codes.length > 0 ? new Set(codes) : null;
  if (codes.length === 0) real.clear();
}

export function onInteract(fn: (() => void) | null) {
  interactHandler = fn;
}

/** While this returns true, E does nothing (fix12 #3: the city loading screen is up). */
let interactBlocked: () => boolean = () => false;
export function blockInteract(fn: (() => boolean) | null) {
  interactBlocked = fn ?? (() => false);
}

export function attachInput() {
  // Playtest-21: on context loss drop every latched hold/press/stick
  // so nothing replays as movement when graphics return.
  const offContext = subscribeContextLost(() => {
    if (!isContextLost()) return;
    real.clear();
    downAt.clear();
    pending.clear();
    clearPresses();
    stick.x = 0;
    stick.y = 0;
    look.x = 0;
    look.y = 0;
  });
  const down = (e: KeyboardEvent) => {
    // Playtest-21: no movement/interact latching while graphics lost.
    if (isContextLost()) return;
    if (e.repeat && e.code === interactCode) return;
    real.add(e.code);
    if (!e.repeat) queuePress(e.code, stamp(e));
    if (!downAt.has(e.code)) downAt.set(e.code, stamp(e));
    if (
      e.code === "Space" ||
      e.code === "ArrowUp" ||
      e.code === "ArrowDown" ||
      e.code === "ArrowLeft" ||
      e.code === "ArrowRight"
    ) {
      e.preventDefault();
    }
    // Panel binds ignore Ctrl/Meta/Alt chords (task 22); interact does too.
    if (e.code === interactCode && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !interactBlocked()) interactHandler?.();
  };
  const up = (e: KeyboardEvent) => {
    real.delete(e.code);
    release(e.code, stamp(e));
  };
  const blur = () => {
    const now = performance.now();
    for (const code of [...downAt.keys()]) release(code, now);
    real.clear();
  };
  window.addEventListener("keydown", down);
  window.addEventListener("keyup", up);
  window.addEventListener("blur", blur);
  const hide = () => {
    if (document.hidden) blur();
  };
  document.addEventListener("visibilitychange", hide);
  return () => {
    offContext();
    window.removeEventListener("keydown", down);
    window.removeEventListener("keyup", up);
    window.removeEventListener("blur", blur);
    document.removeEventListener("visibilitychange", hide);
  };
}

declare global {
  interface Window {
    /** DEV-only: the three.js renderer, for profiling. */
    __wcdGL?: import("three").WebGLRenderer;
    __controlsTest?: {
      getYaw: () => number;
      getSpeed: () => number;
      getX?: () => number;
      getZ?: () => number;
      setKeys?: (codes: string[]) => void;
    };
  }
}
