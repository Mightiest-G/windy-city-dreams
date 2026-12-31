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

/** Playtest-18: an error alone is not a stall while other pieces still arrive. */
export const LOAD_ERROR_GRACE_MS = 8_000;

export function loadStalled(now: number, lastProgressAt: number, errors: number): boolean {
  return now - lastProgressAt >= (errors > 0 ? LOAD_ERROR_GRACE_MS : LOAD_STALL_MS);
}

/** Whole-number percent for the bar; never 100 while something is still pending. */
export function loadPercent(loaded: number, total: number): number {
  if (!(total > 0)) return 0;
  return Math.max(0, Math.min(99, Math.floor((loaded / total) * 100)));
}

/**
 * Playtest-4 mobile split: load progress without drei. The overlay used to
 * import useProgress from @react-three/drei, which dragged three.js into the
 * first-paint bundle. This store is fed by registerLoadProgress() from the
 * lazy 3D chunk (world.tsx), chaining whatever handlers three/drei set.
 */
type LoadProgress = { loaded: number; total: number; errors: number };
export const useLoadProgress = create<LoadProgress>(() => ({ loaded: 0, total: 0, errors: 0 }));

type LoadingManagerLike = {
  onStart?: ((url: string, loaded: number, total: number) => void) | null;
  onProgress?: ((url: string, loaded: number, total: number) => void) | null;
  onError?: ((url: string) => void) | null;
};
let progressRegistered = false;
export function registerLoadProgress(manager: LoadingManagerLike): void {
  if (progressRegistered) return;
  progressRegistered = true;
  const prevStart = manager.onStart;
  const prevProgress = manager.onProgress;
  const prevError = manager.onError;
  manager.onStart = (url, loaded, total) => {
    prevStart?.(url, loaded, total);
    // Playtest-18: a fresh batch (nothing loaded yet) clears the
    // previous batch's errors — they were cumulative for the whole
    // session, so one failed GLB poisoned every later city load.
    useLoadProgress.setState(loaded === 0 ? { loaded, total, errors: 0 } : { loaded, total });
  };
  manager.onProgress = (url, loaded, total) => {
    prevProgress?.(url, loaded, total);
    useLoadProgress.setState({ loaded, total });
  };
  manager.onError = (url) => {
    prevError?.(url);
    useLoadProgress.setState((s) => ({ errors: s.errors + 1 }));
  };
}

/**
 * Pedestrian stream-in (playtest-5): spots mount one at a time instead of
 * the whole crowd popping in when the last model lands. Delay grows with
 * spot index and caps, so the far sidewalk fills in over ~4 s while the
 * nearest peds (first spots) appear almost at once. Each ped also has its
 * own Suspense boundary (city-view), so one slow model blocks nobody else.
 */
export function pedMountDelay(index: number): number {
  return Math.min(4000, Math.max(0, index) * 350);
}
/** Scale-in ease for a mounting ped: 0.92 -> 1 over the first 0.6 s (no material/opacity surgery). */
export function pedGrow(ageSeconds: number): number {
  const t = Math.max(0, Math.min(1, ageSeconds / 0.6));
  return 0.92 + 0.08 * (1 - (1 - t) * (1 - t));
}
