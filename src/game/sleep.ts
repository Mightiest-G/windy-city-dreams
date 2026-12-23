import { isLate } from "./logic";
import type { SceneId, Slot } from "./types";

/**
 * Sleep gate (GM ruling, Oct 18: Sleep is bed-only, per the GDD; the approved time-skip is bed-only).
 * Grok's night-only rule stays (night and late night). On top of it, Sleep needs Alex at his bed: the
 * basement bed spot Grok's own bed interacts use (-2.4, -1.8), which the night crack sits behind.
 * "Near" is the same 1.85 m reach `nearest()` uses for the bed prompt.
 */
export const BED = { scene: "basement" as SceneId, x: -2.4, z: -1.8 };
export const BED_REACH = 1.85;
export const SLEEP_HINT = "Go to bed to sleep";

/** Night or late night, outside the dream: the Sleep button has a slot. */
export function sleepHour(slot: Slot, scene: SceneId): boolean {
  return (
    (slot === "night" || isLate(slot)) &&
    scene !== "dungeon" &&
    scene !== "crossroads" &&
    scene !== "factory"
  );
}

export function atBed(scene: SceneId, x: number, z: number): boolean {
  return scene === BED.scene && Math.hypot(x - BED.x, z - BED.z) < BED_REACH;
}

/** Sleep is usable: sleep hour and at the bed. */
export function canSleep(slot: Slot, scene: SceneId, x: number, z: number): boolean {
  return sleepHour(slot, scene) && atBed(scene, x, z);
}
