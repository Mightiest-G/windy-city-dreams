import { Canvas } from "@react-three/fiber";
import { SOFT_GL } from "./perf";
import { Experience } from "./world";

/**
 * Playtest-4 mobile split: the three.js Canvas + world live in this lazy chunk,
 * loaded after the title paints (GameApp). First paint no longer waits on
 * ~1 MB of 3D code; the overlay (title, dialogue, panels) is fully usable
 * while this streams in, and WebGL-less devices never download it at all.
 */
export default function WorldCanvas() {
  return (
    <Canvas
      style={{ position: "absolute", inset: 0, zIndex: 0 }}
      // "percentage" = PCFShadowMap. `true` asks for PCFSoftShadowMap, which three r18x has removed
      // (it warned and used PCFShadowMap anyway), so the look is unchanged and the warning is gone.
      shadows={SOFT_GL ? false : "percentage"}
      dpr={SOFT_GL ? 0.75 : [1, 1.6]}
      camera={{ fov: 46, position: [8, 4.4, 15], near: 0.12, far: 480 }}
      gl={{
        antialias: !SOFT_GL,
        powerPreference: "high-performance",
        preserveDrawingBuffer: false,
      }}
      onCreated={({ gl }) => {
        // DEV-only profiling handle (renderer.info, render timing); stripped from prod.
        if (import.meta.env.DEV) window.__wcdGL = gl;
        // Playtest-12 context-loss recovery: a GPU reset / tab
        // backgrounding used to leave a frozen black canvas with no
        // word. preventDefault lets the browser restore the context;
        // we also ask the lose-context extension to restore, and tell
        // GameApp so it can show a truthful banner + reload/text-mode
        // exits (save is in localStorage, untouched either way).
        const canvas = gl.domElement;
        if (!canvas.dataset.wcdContextGuard) {
          canvas.dataset.wcdContextGuard = "1";
          canvas.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            window.dispatchEvent(new CustomEvent("wcd-context-lost"));
            const ext = gl.getContext().getExtension("WEBGL_lose_context");
            window.setTimeout(() => {
              try { ext?.restoreContext(); } catch { /* banner offers reload */ }
            }, 800);
          });
          canvas.addEventListener("webglcontextrestored", () => {
            window.dispatchEvent(new CustomEvent("wcd-context-restored"));
          });
        }
      }}
    >
      <Experience />
    </Canvas>
  );
}
