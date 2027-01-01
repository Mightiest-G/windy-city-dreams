import { useSyncExternalStore } from "react";

/**
 * Playtest-21 (Gabriel loop round 21, three-part process): context-loss
 * input/entry gate. First idea: inert the overlay only — keyboard
 * handlers on window, the gamepad poll, movement and timers all kept
 * acting blind behind the banner. Better: one shared flag every input
 * layer checks (input.ts, world Simulation/CameraRig, overlay pad +
 * timers, GameApp inert + focus). Third pass: a capture-phase key
 * gate registered at module import (before any component effect can
 * register a window keydown handler), so dialogue/panel/title keys
 * cannot advance the game while graphics are gone; Tab and the
 * banner's own Reload / text-mode exits stay live, and focus is
 * handed to Reload on loss and back on restore (GameApp).
 */
let lost = false;
// Playtest-22: restore-stalled is part of the shared record —
// the banner used to say "Trying to restore it" forever after
// the last restore attempt (2.5s) had already failed.
let stalled = false;
const listeners = new Set<() => void>();

export function isContextLost(): boolean {
  return lost;
}

export function isContextStalled(): boolean {
  return lost && stalled;
}

export function setContextLost(next: boolean, nextStalled = false): void {
  const stall = next && nextStalled;
  if (lost === next && stalled === stall) return;
  const wasLost = lost;
  lost = next;
  stalled = stall;
  if (wasLost === next) {
    // Stall flip only: notify banner subscribers, no lost/restored event.
    for (const fn of listeners) fn();
    return;
  }
  for (const fn of listeners) fn();
  if (typeof window !== "undefined" && typeof window.dispatchEvent === "function") {
    window.dispatchEvent(new CustomEvent(next ? "wcd-context-lost" : "wcd-context-restored"));
  }
}

export function subscribeContextLost(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useContextLost(): boolean {
  return useSyncExternalStore(subscribeContextLost, isContextLost, () => false);
}

export function useContextStalled(): boolean {
  return useSyncExternalStore(subscribeContextLost, isContextStalled, () => false);
}

/** Playtest-24: browser reload keys must never be swallowed by
 * the gate — F5 / Ctrl+R / Cmd+R (incl. Shift hard-reload) are
 * the player's own exit when restore stalls, and preventDefault
 * on them left the banner's Reload button as the only way out. */
export function isBrowserReloadKey(e: {
  code?: string; key?: string; ctrlKey?: boolean; metaKey?: boolean; altKey?: boolean;
}): boolean {
  if (e.code === "F5" || e.key === "F5") return true;
  const r = e.code === "KeyR" || (e.key ?? "").toLowerCase() === "r";
  return r && !!(e.ctrlKey || e.metaKey) && !e.altKey;
}

// Capture gate: registered on first import of this module (GameApp
// imports it before the overlay mounts), so it runs ahead of every
// component-registered window keydown handler. While lost, only Tab
// (focus travel to the banner exits) and keys aimed at the banner
// itself (Enter/Space on Reload / text-mode link) pass.
if (
  typeof window !== "undefined" &&
  typeof window.addEventListener === "function" &&
  !(window as unknown as { __wcdContextGate?: boolean }).__wcdContextGate
) {
  (window as unknown as { __wcdContextGate?: boolean }).__wcdContextGate = true;
  window.addEventListener(
    "keydown",
    (e) => {
      if (!lost) return;
      if (e.code === "Tab" || isBrowserReloadKey(e)) return;
      const t = e.target as HTMLElement | null;
      if (t && typeof t.closest === "function" && t.closest("[data-context-banner]")) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    true,
  );
}
