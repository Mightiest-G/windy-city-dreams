import { useLayoutEffect } from "react";
import { create } from "zustand";
import { useGame } from "./store";

/**
 * City load gate (Visual Mastery follow-up a). The city GLBs resolve 50-95 s after Continue on slow
 * machines; until then the Canvas drew only Alex on the clear colour with the HUD live.
 *
 * <CityReadyMark /> sits as the last child INSIDE the city kits' Suspense, which is itself inside the
 * city's outer Suspense (world.tsx Experience), so it only mounts once both boundaries have resolved:
 * the ground, roads, buildings, skyline and lamps are all in. Until then the city counts as loading:
 * the overlay shows the loading screen instead of the HUD, PlayerBody hides Alex and Simulation freezes
 * him. The pedestrians keep their own boundary and may still stream in afterwards.
 */
type CityGate = { ready: number };

export const useCityGate = create<CityGate>(() => ({ ready: 0 }));

/** Pure rule, shared by the hook and the per-frame check. */
export function isCityLoading(scene: string, ready: number): boolean {
  return scene === "city" && ready <= 0;
}

/** Per-frame check (no React subscription). */
export function cityLoading(): boolean {
  return isCityLoading(useGame.getState().save.scene, useCityGate.getState().ready);
}

/** React hook form, for components that must re-render when the gate opens. */
export function useCityLoading(): boolean {
  const scene = useGame((s) => s.save.scene);
  const ready = useCityGate((s) => s.ready);
  return isCityLoading(scene, ready);
}

/** Mounted only when the city has resolved; counted so StrictMode's double effects stay balanced. */
export function CityReadyMark() {
  useLayoutEffect(() => {
    useCityGate.setState((s) => ({ ready: s.ready + 1 }));
    return () => useCityGate.setState((s) => ({ ready: Math.max(0, s.ready - 1) }));
  }, []);
  return null;
}

/** After this long with no load progress (or on a load error) the loading screen offers Retry and Title (fix12 #2). */
export const LOAD_STALL_MS = 25_000;

export function loadStalled(now: number, lastProgressAt: number, errors: number): boolean {
  return errors > 0 || now - lastProgressAt >= LOAD_STALL_MS;
}

/** Whole-number percent for the bar; never 100 while something is still pending. */
export function loadPercent(loaded: number, total: number): number {
  if (!(total > 0)) return 0;
  return Math.max(0, Math.min(99, Math.floor((loaded / total) * 100)));
}
