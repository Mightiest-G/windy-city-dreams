import type * as THREE from "three";
import { SOFT_GL } from "./perf";

/**
 * Runtime texture cap (playtest Oct 18 #1, first Start crashing the preview to a sad-face page).
 *
 * The Tripo exterior `shells/parents-house-ext.glb` carries two 4096x4096 JPEGs and a 2048x2048 one:
 * about 200 MB of GPU memory with mips, uploaded about a second after Start (Bronzeville draws it), on top
 * of the ~120 city GLBs preloaded at import. The model file is left as delivered; textures larger than
 * the cap are downsampled once, in memory, before their first upload.
 */
export const TEXTURE_CAP = SOFT_GL ? 1024 : 2048;

type Img = { width: number; height: number };
type Canvasish = Img & { getContext(kind: "2d"): { drawImage(img: unknown, x: number, y: number, w: number, h: number): void } | null };

const done = new WeakSet<object>();

/** Size a texture should be drawn at under `cap`, keeping its aspect; null when it already fits. */
export function cappedSize(w: number, h: number, cap: number): { w: number; h: number } | null {
  const big = Math.max(w, h);
  if (!(big > cap)) return null;
  const k = cap / big;
  return { w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k)) };
}

export function capTextures(
  root: THREE.Object3D,
  cap = TEXTURE_CAP,
  makeCanvas: (w: number, h: number) => Canvasish | null = (w, h) => {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  },
): number {
  let shrunk = 0;
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const mat of mats) {
      for (const value of Object.values(mat as unknown as Record<string, unknown>)) {
        const tex = value as THREE.Texture | null;
        if (!tex || typeof tex !== "object" || !(tex as { isTexture?: boolean }).isTexture || done.has(tex)) continue;
        done.add(tex);
        const img = tex.image as Img | undefined;
        const size = img && cappedSize(img.width, img.height, cap);
        if (!size) continue;
        const canvas = makeCanvas(size.w, size.h);
        const ctx = canvas?.getContext("2d");
        if (!canvas || !ctx) continue;
        ctx.drawImage(img, 0, 0, size.w, size.h);
        (img as { close?: () => void }).close?.();
        tex.image = canvas;
        tex.needsUpdate = true;
        shrunk++;
      }
    }
  });
  return shrunk;
}
