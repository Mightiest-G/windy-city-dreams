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
      }}
    >
      <Experience />
    </Canvas>
  );
}
