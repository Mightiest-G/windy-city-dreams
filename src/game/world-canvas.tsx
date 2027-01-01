import { Canvas } from "@react-three/fiber";
import { setContextLost } from "./context-loss";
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
          // Playtest-13 (found by the CI rendered pass): capture the
          // lose-context extension NOW, while the context is alive.
          // getExtension() on an already-lost context returns null,
          // so looking it up inside the lost handler meant restore
          // was never requested and the banner never cleared.
          const loseExt = gl.getContext().getExtension("WEBGL_lose_context");
          // Playtest-23: timers belong to one loss generation. A
          // restore + second loss inside 8s let the FIRST loss's
          // stall timer mark the second loss stalled ~1s in, while
          // its restore attempts were still pending — the banner
          // claimed it had given up when it had not. Clear on
          // restore/new loss and generation-check every callback.
          let generation = 0;
          let timers: number[] = [];
          const clearTimers = () => { timers.forEach((t) => window.clearTimeout(t)); timers = []; };
          canvas.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            clearTimers();
            const gen = ++generation;
            setContextLost(true); // playtest-21: shared gate flag (+ event for listeners)
            const tryRestore = () => {
              if (gen !== generation || !gl.getContext().isContextLost()) return;
              try { loseExt?.restoreContext(); } catch { /* retry below */ }
              try { gl.forceContextRestore(); } catch { /* banner offers reload */ }
            };
            timers.push(window.setTimeout(tryRestore, 800));
            timers.push(window.setTimeout(tryRestore, 2500));
            // Playtest-22: after the last attempt, record the stall
            // so the banner stops claiming it is still trying.
            timers.push(window.setTimeout(() => {
              if (gen === generation && gl.getContext().isContextLost()) setContextLost(true, true);
            }, 8000));
          });
          canvas.addEventListener("webglcontextrestored", () => {
            generation += 1;
            clearTimers();
            setContextLost(false);
          });
        }
      }}
    >
      <Experience />
    </Canvas>
  );
}
