import { Component, useEffect, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { attachInput, setProbeKeys, sim } from "./input";
import { Overlay } from "./overlay";
import { useGame } from "./store";
import { SOFT_GL } from "./perf";
import { Experience } from "./world";

class Boundary extends Component<{ children: ReactNode }, { message: string | null }> {
  state = { message: null as string | null };
  static getDerivedStateFromError(error: Error) {
    return { message: error.message || "The city failed to draw." };
  }
  render() {
    if (this.state.message) {
      return (
        <main className="grid h-dvh place-items-center bg-ink px-6 text-center text-paper">
          <p>{this.state.message}</p>
        </main>
      );
    }
    return this.props.children;
  }
}

export function GameApp() {
  useEffect(() => {
    const detach = attachInput();
    if (import.meta.env.DEV) {
      window.__controlsTest = {
        getYaw: () => sim.yaw,
        getSpeed: () => sim.speed,
        setKeys: setProbeKeys,
        getX: () => sim.x,
        getZ: () => sim.z,
      };
    }
    // Load the save once per page. A remount must not reload it over a game in progress.
    if (!useGame.persist.hasHydrated()) void useGame.persist.rehydrate();
    return () => {
      detach();
      if (import.meta.env.DEV) delete window.__controlsTest;
    };
  }, []);

  return (
    <Boundary>
      <div className="game-root relative h-dvh w-full overflow-hidden bg-ink font-sans text-paper">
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
        <Overlay />
      </div>
    </Boundary>
  );
}
