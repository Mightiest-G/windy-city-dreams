import type * as THREE from "three";
import type { SceneId } from "./types";

/**
 * rc5-bal8c (PF: "Aw, Snap! error code 9" on F5 after chocolate -> alley -> F1 -> F5 loaded in one tab). Error code 9 is
 * the OS killing the renderer (out of memory). Headless runs could not reproduce a leak across reloads (renderer RSS
 * stayed ~480-530 MB over 10 loads, JS heap ~15 MB), but the working set was far larger than any scene needs:
 *  - every page load queued ~125 city / Bronzeville GLBs at module import (city-view.tsx), in every scene, even the
 *    dungeon grid that draws only cubes and Alex;
 *  - nothing ever released them: drei keeps every GLTF forever, and three never got a dispose() for the cloned
 *    geometries / materials / skeletons of a scene that unmounted.
 * This module warms the city kits gently (a few per tick, never in a dream scene) and releases + disposes them when a
 * dream scene (dungeon, crossroads, factory) takes over, so the grid runs on Alex alone.
 */

/** "warm": scenes that may walk into the city soon. "release": dream scenes, which never draw a city kit. */
export function assetPlan(scene: SceneId | string): "warm" | "release" {
  return scene === "dungeon" || scene === "crossroads" || scene === "factory" ? "release" : "warm";
}

type Timers = { set: (fn: () => void, ms: number) => unknown; clear: (id: unknown) => void };
const realTimers: Timers = { set: (fn, ms) => setTimeout(fn, ms), clear: (id) => clearTimeout(id as ReturnType<typeof setTimeout>) };

/**
 * Warms `urls` in small batches after a head start, so the characters of the current scene (Alex 11.6 MB, Lily
 * 12 MB ...) are not queued behind ~120 city GLBs. stop() pauses (a dream scene); start() resumes where it left off;
 * reset() forgets what was warmed (after a release).
 */
export function createWarmer(
  urls: readonly string[],
  warm: (url: string) => void,
  opts: { batch: number; every: number; delay: number } = { batch: 3, every: 700, delay: 5000 },
  timers: Timers = realTimers,
) {
  let next = 0;
  let timer: unknown = null;
  const tick = () => {
    timer = null;
    for (let i = 0; i < opts.batch && next < urls.length; i += 1) warm(urls[next++]);
    if (next < urls.length) timer = timers.set(tick, opts.every);
  };
  return {
    start() {
      if (timer === null && next < urls.length) timer = timers.set(tick, next === 0 ? opts.delay : opts.every);
    },
    stop() {
      if (timer !== null) timers.clear(timer);
      timer = null;
    },
    reset() {
      this.stop();
      next = 0;
    },
    get warmed() {
      return next;
    },
    get running() {
      return timer !== null;
    },
  };
}

/** Free the GPU side of everything a loaded model owns (geometry, materials, their textures, skeleton bone textures). */
export function disposeObject(root: THREE.Object3D): number {
  let n = 0;
  const seen = new Set<unknown>();
  const dispose = (r: unknown) => {
    if (!r || seen.has(r)) return;
    seen.add(r);
    (r as { dispose?: () => void }).dispose?.();
    n += 1;
  };
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh & { skeleton?: { dispose?: () => void } };
    if (mesh.geometry) dispose(mesh.geometry);
    const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
    for (const mat of mats) {
      for (const value of Object.values(mat as unknown as Record<string, unknown>)) {
        if (value && typeof value === "object" && (value as { isTexture?: boolean }).isTexture) dispose(value);
      }
      dispose(mat);
    }
    if (mesh.skeleton) dispose(mesh.skeleton);
  });
  return n;
}

const tracked = new Map<string, Set<THREE.Object3D>>();
/** Remember a loaded model's scene so a later release can dispose it. */
export function trackGltf(url: string, root: THREE.Object3D): void {
  const set = tracked.get(url) ?? new Set();
  set.add(root);
  tracked.set(url, set);
}
export function trackedCount(): number {
  return tracked.size;
}
/** Dispose every tracked model and drop it from the loader cache (`clear` = useGLTF.clear). Returns how many models. */
export function releaseTracked(clear: (url: string) => void): number {
  const urls = [...tracked.keys()];
  for (const url of urls) {
    for (const root of tracked.get(url) ?? []) disposeObject(root);
    clear(url);
  }
  tracked.clear();
  return urls.length;
}

/**
 * Task 95 (Assets Batch 1): LOD1 meshes reuse LOD0 materials/textures in memory
 * instead of loading duplicate embedded textures. Matches by material name;
 * returns how many LOD1 mesh materials were replaced with the shared LOD0 one.
 */
export function shareLodMaterials(lod0: THREE.Object3D, lod1: THREE.Object3D): number {
  const byName = new Map<string, THREE.Material>();
  lod0.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    const mats = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
    for (const m of mats) if (m.name && !byName.has(m.name)) byName.set(m.name, m);
  });
  let shared = 0;
  lod1.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.material) return;
    if (Array.isArray(mesh.material)) {
      mesh.material = mesh.material.map((m) => {
        const hit = m.name ? byName.get(m.name) : undefined;
        if (hit && hit !== m) shared += 1;
        return hit ?? m;
      });
    } else {
      const hit = mesh.material.name ? byName.get(mesh.material.name) : undefined;
      if (hit && hit !== mesh.material) {
        mesh.material = hit;
        shared += 1;
      }
    }
  });
  return shared;
}
