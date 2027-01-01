import {
  createContext,
  Suspense,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { clone as cloneSkeleton } from "three/addons/utils/SkeletonUtils.js";
import * as THREE from "three";
import { clearPresses, consumeHeld, gridKey, held, look, sim, stick, takePress } from "./input";
import { isContextLost } from "./context-loss";
import { ambienceForScene, setAmbience, setMusic, tickAudio, trackForScene } from "./audio";
import { SOFT_GL as soft } from "./perf";
import { capTextures } from "./textures";
import { CAMERA_SNAP_FRAMES, keepCameraOut, orbitFree, shouldSnapCamera, talkOpened } from "./camera";
import {
  BASEMENT_RETURN,
  BRONZEVILLE_BOUNDS,
  BRONZEVILLE_WALL,
  BUNGALOW_DOOR,
  DOOR_BEACON,
  clampScene,
  colliders,
  gridStats,
  moveCircle,
  sky,
  spawnPose,
  wakeDiscAt,
} from "./logic";
import { carsAt, hitCar } from "./city";
import { hallEpilogue, shownPressLog, stepBanner, stepDream, syncSim, driverColor } from "./dungeon";
import { CITY_KIT_URLS, CITY_PED_URLS, CityStreets } from "./city-view";
import { assetPlan, createWarmer, releaseTracked, trackGltf } from "./assets";
import { cityLoading, registerLoadProgress, useCityLoading } from "./loading";
import { cityGroundY } from "./city-ground";
import { DungeonFloor } from "./dungeon-view";
import { npcVisible } from "./content";
import { gridResults, checkpointAutosave, useGame } from "./store";
import { SKY_PATH } from "./story-packs";
import { assetUrl } from "./asset-url";
import type { CharacterId, SceneId } from "./types";
import { followPose } from "./camera"; // rc5-bal9 (kept off the long ./camera line above so the jiggle patch context still matches)

/**
 * Room follow camera while walking (Visual Mastery fix11 #3). The room clamp holds the boom to about 2.5 m
 * (cafe: 2.55 m from the spawn), and at height 2.05 aimed at 1.2 m with fov 46 Alex's feet sat at ~98% of
 * the screen height, behind the action bar, while he filled half the frame. Higher camera, aim lower on his
 * body and a 52 deg lens: at the cafe boom his feet land at ~77% of the height (above the bar and the name
 * pill) and his head at ~15%. The orbit is untouched (same yaw/pitch input and wall clamp).
 */
export const ROOM_CAM = { height: 2.4, aim: 0.9, fov: 52 } as const;
const BASE_FOV = 46;

function talkingIndoor(mode: string, scene: SceneId) {
  return mode === "dialogue" && isIndoor(scene);
}

function isIndoor(scene: SceneId) {
  return (
    scene !== "bronzeville" &&
    scene !== "crossroads" &&
    scene !== "factory" &&
    scene !== "city" &&
    scene !== "dungeon"
  );
}

const ReadyCtx = createContext<string[]>([]);

function useTextures() {
  return useMemo(() => {
    const brickC = document.createElement("canvas");
    brickC.width = 128;
    brickC.height = 128;
    const bg = brickC.getContext("2d");
    if (!bg) throw new Error("canvas");
    bg.fillStyle = "#6a332c";
    bg.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 8; y += 1) {
      for (let x = 0; x < 4; x += 1) {
        const ox = (y % 2) * 16;
        bg.fillStyle = (x + y) % 2 === 0 ? "#8a3e34" : "#74362d";
        bg.fillRect(ox + x * 32 + 1, y * 16 + 1, 30, 14);
      }
    }
    const brick = new THREE.CanvasTexture(brickC);
    brick.wrapS = brick.wrapT = THREE.RepeatWrapping;
    brick.colorSpace = THREE.SRGBColorSpace;
    brick.repeat.set(2, 2);

    const winC = document.createElement("canvas");
    winC.width = 64;
    winC.height = 96;
    const wg = winC.getContext("2d");
    if (!wg) throw new Error("canvas");
    wg.fillStyle = "#171410";
    wg.fillRect(0, 0, 64, 96);
    wg.fillStyle = "#e2a04a";
    for (let y = 0; y < 4; y += 1) {
      for (let x = 0; x < 2; x += 1) {
        if ((x * 3 + y) % 2 === 0) wg.fillRect(8 + x * 28, 8 + y * 22, 16, 14);
      }
    }
    const windows = new THREE.CanvasTexture(winC);
    windows.colorSpace = THREE.SRGBColorSpace;
    return { brick, windows };
  }, []);
}

function pickClip(names: string[], walking: boolean) {
  const lower = (n: string) => n.toLowerCase();
  const idle =
    names.find((n) => lower(n) === "idle") ??
    names.find((n) => lower(n).includes("idle") && !lower(n).includes("sit"));
  const walk =
    names.find((n) => lower(n).includes("casual")) ??
    names.find(
      (n) =>
        lower(n).includes("walk") && !/fight|phone|sit|injured|monster|orc|unsteady/.test(lower(n)),
    );
  return walking && walk ? walk : (idle ?? null);
}

const AMBIENT: Record<string, string[]> = {
  riley: ["Wave", "Laugh", "Weight_Shift", "Point"],
  amber: ["Hands_On_Hips", "Cross_Arms", "Shrug"],
  lily: ["Shrug", "Think", "Nod", "Look_Around"],
  anya: ["Look_Around", "Lean", "Stretch"],
  jess: ["Stretch", "Hands_On_Hips", "Weight_Shift"],
  sarah: ["Cross_Arms", "Nod", "Hands_At_Sides"],
  olivia: ["Lean", "Hands_On_Hips", "Look_Around"],
};

function clipNamed(clips: THREE.AnimationClip[], name: string) {
  const exact = clips.find((c) => c.name === name);
  if (exact) return exact;
  const lower = name.toLowerCase();
  return (
    clips.find((c) => c.name.toLowerCase() === lower) ??
    clips.find((c) => c.name.toLowerCase().includes(lower)) ??
    null
  );
}

function Fitted({
  url,
  height,
  move,
  who,
  facing = 0,
}: {
  url: string;
  height: number;
  move: "still" | "player";
  who?: string;
  /** Yaw that turns the model file's own front to the actor's local +Z. */
  facing?: number;
}) {
  const gltf = useGLTF(assetUrl(url));
  const group = useRef<THREE.Group>(null);
  const playing = useRef<THREE.AnimationAction | null>(null);
  const oneshot = useRef(false);
  const acc = useRef(0);
  const emote = useGame((s) => s.emote);
  // Clone and fit in one memo. A separate clone memo plus a fit memo scaled the same clone
  // twice under StrictMode (dev runs memos twice): the second pass measured the already
  // scaled body and set the scale back to ~1, so the ~0.98 m Tripo models drew half size.
  const fitted = useMemo(() => {
    // Cap the Tripo character maps (3 x 4096^2, ~256 MB GPU each) before the first upload.
    capTextures(gltf.scene);
    const clip = cloneSkeleton(gltf.scene);
    clip.scale.setScalar(1);
    clip.position.set(0, 0, 0);
    clip.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(clip);
    const h = Math.max(0.001, box.max.y - box.min.y);
    const s = height / h;
    const cx = (box.min.x + box.max.x) / 2;
    const cz = (box.min.z + box.max.z) / 2;
    clip.scale.setScalar(s);
    clip.position.set(-cx * s, -box.min.y * s, -cz * s);
    clip.traverse((child: THREE.Object3D) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    return clip;
  }, [gltf.scene, height]);
  const mixer = useMemo(() => new THREE.AnimationMixer(fitted), [fitted]);
  // rc5-bal8c: stop the mixer and free this clone's bone textures when the actor unmounts (scene change). The shared
  // geometry / textures stay with the cached model; three re-uploads a disposed skeleton texture on its next draw.
  useEffect(
    () => () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(fitted);
      fitted.traverse((o) => (o as THREE.SkinnedMesh).skeleton?.dispose());
    },
    [mixer, fitted],
  );
  const [walking, setWalking] = useState(false);
  const playNamed = (name: string, once: boolean) => {
    // Not every rig ships every clip (lily has no Agree_Gesture, Big_Wave_Hello or
    // Talk_with_Hands_Open), so fall back to Talk, then Idle, instead of freezing.
    const data =
      clipNamed(gltf.animations, name) ??
      clipNamed(gltf.animations, "Talk") ??
      clipNamed(gltf.animations, "Idle");
    if (!data) return false;
    const next = mixer.clipAction(data);
    if (!once && playing.current === next && next.isRunning()) return true;
    next.enabled = true;
    next.reset().setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
    next.clampWhenFinished = once;
    next.fadeIn(0.12).play();
    if (playing.current && playing.current !== next) playing.current.fadeOut(0.12);
    playing.current = next;
    oneshot.current = once;
    return true;
  };
  const playBase = () => {
    const name = pickClip(
      gltf.animations.map((a) => a.name),
      move === "player" && walking,
    );
    if (name) playNamed(name, false);
  };
  useFrame((_, dt) => {
    mixer.update(dt);
    if (move === "player") {
      const on = sim.speed > 0.45;
      setWalking((prev) => (prev === on ? prev : on));
      return;
    }
    if (!who || oneshot.current) return;
    const st = useGame.getState();
    const talking = st.mode === "dialogue" && Boolean(st.node?.includes(who));
    if (talking) return;
    const cur = playing.current?.getClip().name ?? "";
    const base = /idle|walk/i.test(cur);
    if (playing.current && !base) {
      playBase();
      return;
    }
    const list = AMBIENT[who];
    if (!list?.length) return;
    const wait = 8 + (who.charCodeAt(0) % 4);
    acc.current += dt;
    if (acc.current < wait) return;
    acc.current = 0;
    const pick = list[Math.floor((who.charCodeAt(0) + Date.now() / 1000) % list.length)] ?? list[0];
    if (pick) playNamed(pick, true);
  });
  useEffect(() => {
    if (oneshot.current) return;
    playBase();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mixer, walking, move]);
  useEffect(() => {
    if (!emote || !who || emote.id !== who) return;
    playNamed(emote.clip, who === "alex");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mixer, emote, who]);
  useEffect(() => {
    const onDone = (event: { action: THREE.AnimationAction }) => {
      if (event.action !== playing.current) return;
      if (event.action.loop !== THREE.LoopOnce) return;
      oneshot.current = false;
      playing.current = null;
      playBase();
    };
    mixer.addEventListener("finished", onDone);
    return () => mixer.removeEventListener("finished", onDone);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mixer, walking, move]);
  return (
    <group ref={group}>
      <group rotation={[0, facing, 0]}>
        <primitive object={fitted} />
      </group>
    </group>
  );
}

function Proxy({ color, tall = 1 }: { color: string; tall?: number }) {
  return (
    <group scale={tall}>
      <mesh position={[0, 0.86, 0]} castShadow>
        <capsuleGeometry args={[0.26, 0.62, 6, 10]} />
        <meshStandardMaterial color={color} roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.5, 0]} castShadow>
        <sphereGeometry args={[0.2, 16, 12]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
    </group>
  );
}

// Fitted scales a model so its bounding box matches the canon height, and the box
// includes hair. A bun or big hair would make the body render short, so this adds back
// the hair volume above the skull, measured per model file (neck height vs. bounding
// box, calibrated on short-haired models). Keyed by the model actually shown, so a
// date outfit with different hair gets its own value. Round 5 rebuilt riley, amber,
// anya, sarah and alex from the canon project refs; round 8 rebuilt jess, lily and olivia.
// How the values are measured (/workspace/wcd/tools/hair_allowance.mjs prints them):
//   f = (bind-pose world Y of the "neck" joint - mesh min Y) / (mesh max Y - mesh min Y)
//   short-haired reference models (olivia, amber pre-round-5) give f ~= 0.82
//   allowance = 0.82 / f - 1, rounded; models with f >= ~0.815 get no entry.
// Heels/boots are inside the box too, so this is a hair+footwear correction, not exact.
// Round 8 re-ran the script after jess, lily and olivia were rebuilt from canon and alex's
// afro and riley's hair were reshaped; all values below are the script's output.
// (olivia and sarah measure f >= 0.815, so they get no entry.)
const HAIR_ALLOWANCE: Record<string, number> = {
  jess: 0.021,
  jess_alt: 0.025,
  riley: 0.048,
  amber: 0.046,
  anya: 0.03,
  alex: 0.063,
  alex_late: 0.042,
};

// The Tripo rebuilds at the top of public/models face along X in their own files; the older
// *_alt.glb and peds/ models face +Z like everything else. Measured from the bind-pose rig
// (left foot -> toe and the shoulder line agree, and Idle/Casual_Walk keep it): alex,
// alex_late, amber, jess and sarah face +X; anya, lily, olivia and riley face -X. This yaw
// turns each one to +Z so it walks and talks the way the actor is turned.
const MODEL_FACING: Record<string, number> = {
  alex: -Math.PI / 2,
  alex_late: -Math.PI / 2,
  amber: -Math.PI / 2,
  jess: -Math.PI / 2,
  sarah: -Math.PI / 2,
  anya: Math.PI / 2,
  lily: Math.PI / 2,
  olivia: Math.PI / 2,
  riley: Math.PI / 2,
};

// Alex has two canon looks: "beginning" (heavyset, afro) and "late game" (fit, polo).
// He switches to alex_late once the save has the alex_late flag, which dungeon.ts
// (markNightmareDown) sets when all seven nightmare forms of the love interests are defeated.
function alexIsLate(save: { flags: Record<string, unknown> }) {
  return Boolean(save.flags.alex_late);
}

// TODO(canon date outfits): riley, amber, anya and sarah (round 5) and jess, lily and olivia
// (round 8) were rebuilt from the canon project refs, but their *_alt.glb date outfits are still the old pre-canon
// look (different hair). Their entries are disabled so the canon base model shows
// everywhere; the *_alt.glb files and the outfit_* flags in store.ts are kept. Re-enable
// each line once its date outfit has been rebuilt on the canon model.
const DATE_ALT: Record<string, { flag: string; scene?: SceneId }> = {
  // riley: { flag: "outfit_riley", scene: "theater" },
  // lily: { flag: "outfit_lily", scene: "laundry" },
  // amber: { flag: "outfit_amber", scene: "cafe" },
  // anya: { flag: "outfit_anya" },
  // jess: { flag: "outfit_jess" },
  // sarah: { flag: "outfit_sarah" },
  // olivia: { flag: "outfit_olivia" },
};

function Actor({
  id,
  color,
  height,
  yaw = 0,
  inherit = false,
  move = "still",
}: {
  id?: string;
  color: string;
  height: number;
  yaw?: number;
  inherit?: boolean;
  move?: "still" | "player";
}) {
  const ready = useContext(ReadyCtx);
  const scene = useGame((s) => s.save.scene);
  const flags = useGame((s) => s.save.flags);
  const alt = id ? DATE_ALT[id] : undefined;
  const altId = id ? `${id}_alt` : "";
  const alexLate = useGame((s) => (id === "alex" ? alexIsLate(s.save) : false));
  const model =
    id === "alex" && alexLate && ready.includes("alex_late")
      ? "alex_late"
      : id && alt && flags[alt.flag] && (!alt.scene || scene === alt.scene) && ready.includes(altId)
        ? altId
        : id;
  const show = model ? ready.includes(model) : false;
  return (
    <group rotation={inherit ? [0, 0, 0] : [0, yaw + Math.PI, 0]}>
      {show && model ? (
        <Suspense fallback={<Proxy color={color} tall={height / 1.7} />}>
          <Fitted
            url={`/models/${model}.glb`}
            height={height * (1 + (HAIR_ALLOWANCE[model] ?? 0))}
            move={move}
            who={id}
            facing={MODEL_FACING[model] ?? 0}
          />
        </Suspense>
      ) : (
        <Proxy color={color} tall={height / 1.7} />
      )}
    </group>
  );
}

function Kit({
  url,
  position,
  rotation,
}: {
  url: string;
  position: [number, number, number];
  rotation?: [number, number, number];
}) {
  const resolved = assetUrl(url);
  const gltf = useGLTF(resolved);
  const object = useMemo(() => {
    capTextures(gltf.scene);
    trackGltf(resolved, gltf.scene);
    const o = gltf.scene.clone(true);
    o.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    return o;
  }, [gltf.scene, resolved]);
  return <primitive object={object} position={position} rotation={rotation} />;
}

function Block({
  position,
  size,
  map,
  color,
  emissive,
  emissiveMap,
}: {
  position: [number, number, number];
  size: [number, number, number];
  map?: THREE.Texture;
  color?: string;
  emissive?: string;
  emissiveMap?: THREE.Texture;
}) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial
        map={map}
        color={color ?? "#ffffff"}
        emissive={emissive ?? "#000000"}
        emissiveMap={emissiveMap}
        emissiveIntensity={emissive ? 0.55 : 0}
        roughness={0.86}
      />
    </mesh>
  );
}

function Simulation() {
  const hop = useGame((s) => s.hop);
  const scene = useGame((s) => s.save.scene);
  const bumped = useRef(0);
  const onWake = useRef(false);
  useEffect(() => {
    const st = useGame.getState();
    if (st.save.scene === "dungeon" && st.save.dreamRun) {
      syncSim(st.save.dreamRun, sim);
      return;
    }
    const p = spawnPose(
      st.save.scene,
      st.entryFrom,
      st.save.ward,
      st.save.scene === "city" ? st.save.mark : null,
    );
    sim.x = p.x;
    sim.z = p.z;
    sim.yaw = p.yaw;
    sim.speed = 0;
  }, [hop, scene]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const st = useGame.getState();
    // Task 179: story-state BGM (Act II dream floors, Act IX tension, Act X finale/endings).
    setMusic(trackForScene(st.save.scene, st.save.ward, st.mode, {
      storyScene: st.popup?.scene ?? null,
      node: st.node,
      ending: Boolean(st.ending),
      dungeon: st.save.dreamRun?.dungeon ?? null,
      floor: st.save.dreamRun?.floor ?? null,
      bossDown: st.save.dreamRun?.bossDown,
    }));
    setAmbience(st.mode === "title" ? null : ambienceForScene(st.save.scene, st.save.ward));
    tickAudio(dt, { scene: st.save.scene, ward: st.save.ward, mode: st.mode, speed: sim.speed });
    // Always consume, so time spent in dialogue/menus isn't replayed as movement afterwards.
    const secs = consumeHeld(performance.now(), dt);
    // Frozen while the city's models are still loading (the loading screen covers the scene).
    // Playtest-21: also frozen while the graphics context is lost —
    // Alex/grid/traffic/wake-disc must not move blind behind the banner.
    if (st.mode !== "play" || cityLoading() || isContextLost()) {
      sim.speed = 0;
      clearPresses(); // a key hit during a dialogue / menu must not walk Alex later
      return;
    }
    if (st.save.scene === "dungeon" && st.save.dreamRun) {
      // Batch4 208: movement waits while paced enemy-phase lines show
      // (Shift fast-forward / Enter skip in overlay.tsx stay live).
      if (st.phaseInputLocked) { sim.speed = 0; clearPresses(); return; }
      // rc5-bal8c: one queued keydown per frame (see input.ts), not "is the key down right now" - a tap that starts
      // and ends between two frames used to vanish.
      const code = takePress((c) => gridKey(c) !== null);
      const input = code ? gridKey(code) : null;
      if (!input) {
        sim.speed = 0;
        return;
      }
      const rawStepped = stepDream(st.save, input, gridStats(st.save));
      // Tasks 30-34: hall end / floor clear / defeat on a step routes to Results;
      // a defeat is never a floor checkpoint, so it must not autosave (1-20 flaw).
      const defeatedStep = Boolean(st.save.dreamRun) && !rawStepped.save.dreamRun &&
        rawStepped.save.scene === "basement" && stepBanner(rawStepped) !== hallEpilogue(st.save.dreamRun!.dungeon);
      const ck = defeatedStep ? { save: rawStepped.save, saved: false } : checkpointAutosave(st.save, rawStepped.save, stepBanner(rawStepped));
      const stepResults0 = gridResults(st.save, ck.save, stepBanner(rawStepped), ck.saved);
      const stepResults = stepResults0?.kind === "defeat" ? gridResults(st.save, rawStepped.save, stepBanner(rawStepped), false) : stepResults0;
      const stepped = { ...rawStepped, save: stepResults?.kind === "defeat" ? rawStepped.save : ck.save };
      if (stepped.save.scene !== st.save.scene) {
        const p = spawnPose(
          stepped.save.scene,
          "dungeon",
          stepped.save.ward,
          stepped.save.scene === "city" ? stepped.save.mark : null,
        );
        sim.x = p.x;
        sim.z = p.z;
        sim.yaw = p.yaw;
        sim.speed = 0;
        useGame.setState({
          save: stepped.save,
          phaseInputLocked: false,
          banner: stepResults ? null : stepBanner(stepped),
          hop: st.hop + 1,
          entryFrom: "dungeon",
          mode: stepResults ? "results" : "play",
          results: stepResults,
        });
        return;
      }
      if (stepped.save.dreamRun) syncSim(stepped.save.dreamRun, sim);
      sim.speed = input === "forward" ? 2.2 : 0;
      useGame.setState({
        save: stepped.save,
        phaseInputLocked: !stepResults && st.settings.gameplay.enemyPhaseSpeed !== "instant" &&
          Boolean(stepped.save.dreamRun) && shownPressLog(stepped.save.dreamRun!).length >= 2,
        banner: stepResults ? null : stepBanner(stepped),
        hop: st.hop,
        entryFrom: st.entryFrom,
        ...(stepResults ? { mode: "results" as const, results: stepResults } : {}),
      });
      return;
    }
    clearPresses(); // rc5-bal8c: queued grid presses never carry into the city / rooms
    // Time-based key holds (approved gm4): key-hold seconds since the last frame, not "held this frame",
    // so a 400 ms tap moves 400 ms worth even when a slow (software GL) frame takes 200+ ms. Stick is per frame.
    const either = (a: string, b: string) => Math.max(secs(a), secs(b));
    const steerT = Math.max(
      -1,
      Math.min(1, either("KeyA", "ArrowLeft") - either("KeyD", "ArrowRight") - stick.x * dt),
    );
    const throttleT = Math.max(
      -1,
      Math.min(1, either("KeyW", "ArrowUp") - either("KeyS", "ArrowDown") + stick.y * dt),
    );
    const driving = Boolean(st.save.drive) && st.save.scene === "city";
    const speed = driving ? 9 : 4.4;
    const prevX = sim.x;
    const prevZ = sim.z;
    let nx = sim.x;
    let nz = sim.z;
    const span = Math.max(Math.abs(steerT), Math.abs(throttleT));
    if (span > 0) {
      // Sub-step (<= 50 ms) so long slow frames still collide and turn smoothly.
      const n = Math.max(1, Math.ceil(span / 0.05));
      const boxes = colliders(st.save.scene);
      for (let i = 0; i < n; i += 1) {
        sim.yaw += (steerT / n) * 2.5;
        const fx = -Math.sin(sim.yaw);
        const fz = -Math.cos(sim.yaw);
        const d = (throttleT / n) * speed;
        const step = moveCircle(nx, nz, fx * d, fz * d, 0.34, boxes);
        const clamped = clampScene(st.save.scene, step.x, step.z);
        nx = clamped.x;
        nz = clamped.z;
      }
    }
    if (st.save.scene === "city") {
      const traffic = carsAt(state.clock.elapsedTime, nx, nz);
      if (hitCar(nx, nz, traffic)) {
        nx = prevX;
        nz = prevZ;
        if (state.clock.elapsedTime - bumped.current > 1.4) {
          bumped.current = state.clock.elapsedTime;
          useGame.setState({ banner: "A hood stops you. The lane does not care." });
        }
      }
    }
    const moved = Math.hypot(nx - sim.x, nz - sim.z);
    sim.x = nx;
    sim.z = nz;
    // rc5-bal6: stepping onto the crossroads wake disc wakes (once per arrival on the disc).
    const wakeTo = wakeDiscAt(st.save.scene, nx, nz);
    if (wakeTo && !onWake.current && st.mode === "play") {
      onWake.current = true;
      useGame.getState().travel(wakeTo);
    } else if (!wakeTo) onWake.current = false;
    sim.speed = delta > 0 ? moved / Math.max(delta, 1e-3) : 0;
  });
  return null;
}

function wrapPi(a: number) {
  const t = Math.PI * 2;
  return ((a + Math.PI) % t + t) % t - Math.PI;
}

/** rc5-bal7: grid camera settle rate (per second). 5 left the view easing for most of a second after each press. */
export const GRID_CAM_RATE = 24;

function CameraRig() {
  const lookAt = useMemo(() => new THREE.Vector3(), []);
  const desired = useMemo(() => new THREE.Vector3(), []);
  const lastMode = useRef<string | null>(null);
  const seen = useRef<{ hop: number; scene: string } | null>(null);
  const snapLeft = useRef(0);
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    const el = gl.domElement;
    let down = false;
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      down = true;
      el.setPointerCapture(e.pointerId);
    };
    const onUp = () => {
      down = false;
    };
    const onMove = (e: PointerEvent) => {
      // Drag orbits only where the wall clamp holds; dialogue is locked (fix12 #1).
      if (!down || isContextLost() || !orbitFree(useGame.getState().mode)) return; // playtest-21
      // Full circle. The old ±1.1 rad clamp stopped the boom before you could see a face from the side.
      sim.orbit = wrapPi(sim.orbit - e.movementX * 0.01);
      sim.pitch = Math.max(-0.55, Math.min(0.85, sim.pitch + e.movementY * 0.005));
    };
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    el.addEventListener("pointermove", onMove);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointermove", onMove);
    };
  }, [gl]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const st = useGame.getState();
    const scene: SceneId = st.save.scene;
    const indoor = isIndoor(scene);
    const dream = scene === "crossroads" || scene === "factory" || scene === "dungeon";
    const grid = scene === "dungeon";
    // A talk always opens on Grok's straight framing: drop any orbit or tilt carried in from play (fix12 #1).
    if (talkOpened(lastMode.current, st.mode)) {
      sim.orbit = 0;
      sim.pitch = 0;
    }
    lastMode.current = st.mode;
    if (st.mode === "title") {
      const t = state.clock.elapsedTime;
      desired.set(8 + Math.sin(t * 0.1) * 1.2, 4.4, 15);
      lookAt.set(-7, 3, 4);
    } else {
      // rc5-bal7: no free orbit on the grid. The camera always looks the way Alex faces, so "in front" on screen is
      // the tile W and Strike use (an orbited camera made the model look like it faced another tile).
      if (grid) {
        sim.orbit = 0;
        sim.pitch = 0;
      } else if (orbitFree(st.mode) && !isContextLost()) { // playtest-21: Q/R/look orbit held blind
        const keys = held();
        let spin = look.x;
        if (keys.has("KeyQ")) spin -= 1;
        if (keys.has("KeyR")) spin += 1;
        if (spin) sim.orbit = wrapPi(sim.orbit - spin * 1.8 * dt);
        if (look.y) sim.pitch = Math.max(-0.55, Math.min(0.85, sim.pitch + look.y * 1.1 * dt));
      }
      const talking = st.mode === "dialogue" && indoor;
      // rc5-bal8d: the pose lives in camera.ts (followPose) so the first frame after a hop is testable.
      const pose = followPose({
        scene,
        talking,
        indoor,
        dream,
        grid,
        x: sim.x,
        z: sim.z,
        yaw: sim.yaw,
        orbit: sim.orbit,
        pitch: sim.pitch,
        roomCam: ROOM_CAM,
      });
      desired.set(...pose.pos);
      lookAt.set(...pose.look);
    }
    // rc5-bal7: on the grid the camera settles in ~0.15 s (was ~0.9 s to 99%), so a turn or step reads at once.
    const k = 1 - Math.exp(-(grid && st.mode !== "title" ? GRID_CAM_RATE : 5) * dt);
    // Rooms walk with a slightly wider lens (fix11 #3); talk framing and every outdoor scene keep fov 46.
    const cam = state.camera as THREE.PerspectiveCamera;
    const fov = st.mode !== "title" && indoor && !talkingIndoor(st.mode, scene) ? ROOM_CAM.fov : BASE_FOV;
    if (cam.isPerspectiveCamera && Math.abs(cam.fov - fov) > 0.01) {
      cam.fov += (fov - cam.fov) * k;
      cam.updateProjectionMatrix();
    }
    // rc5-bal8c: a spawn / teleport (scene or hop change, first load) snaps the camera to its clamped spot instead of
    // easing from the old scene's pose. It holds for a few frames, because Simulation moves Alex in an effect that
    // can land a frame after the scene changes.
    const now = { hop: st.hop, scene };
    if (shouldSnapCamera(seen.current, now)) snapLeft.current = CAMERA_SNAP_FRAMES;
    seen.current = now;
    if (snapLeft.current > 0 && st.mode !== "title") {
      snapLeft.current -= 1;
      state.camera.position.copy(desired);
      const pc = state.camera as THREE.PerspectiveCamera;
      if (pc.isPerspectiveCamera && Math.abs(pc.fov - fov) > 0.01) {
        pc.fov = fov;
        pc.updateProjectionMatrix();
      }
    } else state.camera.position.lerp(desired, k);
    // Playtest-5: re-check the lerped point in dialogue/popup too — the talk
    // transition eased through walls because only play mode was re-clamped.
    if ((st.mode === "play" || st.mode === "dialogue" || st.mode === "popup") && !grid) {
      const kept = keepCameraOut(scene, state.camera.position.x, state.camera.position.z, { x: sim.x, z: sim.z });
      state.camera.position.x = kept.x;
      state.camera.position.z = kept.z;
    }
    state.camera.lookAt(lookAt);
  });
  return null;
}

function TrainCar() {
  const stripe = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (stripe.current) stripe.current.position.x = ((state.clock.elapsedTime * 4) % 8) - 4;
  });
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4.2, 8]} />
        <meshStandardMaterial color="#3e4650" roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.4, -3.6]}>
        <boxGeometry args={[4.2, 2.8, 0.2]} />
        <meshStandardMaterial color="#d7d2c8" />
      </mesh>
      <mesh position={[-1.9, 1.3, 0]}>
        <boxGeometry args={[0.15, 1.6, 6]} />
        <meshStandardMaterial color="#8aa0b8" emissive="#67b0c4" emissiveIntensity={0.25} />
      </mesh>
      <mesh ref={stripe} position={[0, 1.2, -3.45]}>
        <boxGeometry args={[1.2, 0.08, 0.05]} />
        <meshStandardMaterial color="#e2a04a" emissive="#e2a04a" emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[-0.7, 0.45, -0.4]}>
        <boxGeometry args={[0.7, 0.4, 0.7]} />
        <meshStandardMaterial color="#243044" />
      </mesh>
      <mesh position={[0.7, 0.45, -0.4]}>
        <boxGeometry args={[0.7, 0.4, 0.7]} />
        <meshStandardMaterial color="#243044" />
      </mesh>
    </group>
  );
}
function PlayerBody() {
  const ref = useRef<THREE.Group>(null);
  const drive = useGame((s) => s.save.drive);
  const scene = useGame((s) => s.save.scene);
  const hop = useGame((s) => s.hop);
  // Hidden while the city loads, so Alex never stands alone on the clear colour.
  const loading = useCityLoading();
  // Feet follow the drawn surface in the city (sidewalk tiles 0.18, asphalt ~0.02).
  // Eased so a curb is a quick step, not a pop; snapped after a scene change or respawn.
  const ground = useRef<number | null>(null);
  useEffect(() => {
    ground.current = null;
  }, [hop, scene]);
  useFrame((state, delta) => {
    const g = ref.current;
    if (!g) return;
    const target = scene === "city" ? cityGroundY(sim.x, sim.z) : 0;
    const was = ground.current;
    const k = 1 - Math.exp(-14 * Math.min(delta, 0.1));
    ground.current =
      was === null || Math.abs(target - was) > 0.6 ? target : was + (target - was) * k;
    const bob = sim.speed > 0.4 ? Math.abs(Math.sin(state.clock.elapsedTime * 9)) * 0.045 : 0;
    g.position.set(sim.x, ground.current + bob, sim.z);
    g.rotation.y = sim.yaw + Math.PI;
  });
  const riding = Boolean(drive) && scene === "city";
  return (
    <group ref={ref} visible={!loading}>
      {riding && (
        <mesh position={[0, 0.35, 0.2]}>
          <boxGeometry args={[1.7, 0.55, 3.3]} />
          <meshStandardMaterial
            color={drive ? driverColor(drive) : "#1c1c1c"}
            roughness={0.45}
            metalness={0.35}
          />
        </mesh>
      )}
      {riding && drive && (
        <group position={[0.55, 0, -0.2]}>
          <Actor id={drive} color={driverColor(drive)} height={1.62} inherit />
        </group>
      )}
      <Actor id="alex" color="#5c6b7a" height={1.78} inherit move="player" />
    </group>
  );
}

const WALL_H = 4;
/**
 * rc5-bal8c (PF: "the alley dead-end wall renders near-black instead of brown"): #4a3b33 lit by the dawn rig (physical
 * lights: hemisphere 0.62, ambient 0.32, sun 0.75) read as ~(23,16,13). A lighter albedo plus a faint warm emissive
 * (Block's emissive is 0.55) keeps it brown at every hour; the exported values are what the test checks.
 */
export const PERIMETER_WALL = { color: "#8a7260", emissive: "#3a2c22" };
const WALLS = (() => {
  const b = BRONZEVILLE_BOUNDS;
  const t = BRONZEVILLE_WALL;
  const cx = (b.minX + b.maxX) / 2;
  const cz = (b.minZ + b.maxZ) / 2;
  const w = b.maxX - b.minX + 2 * t;
  const d = b.maxZ - b.minZ + 2 * t;
  const y = WALL_H / 2;
  type Wall = { key: string; position: [number, number, number]; size: [number, number, number] };
  const walls: Wall[] = [
    { key: "w", position: [b.minX - t / 2, y, cz], size: [t, WALL_H, d] },
    { key: "e", position: [b.maxX + t / 2, y, cz], size: [t, WALL_H, d] },
    { key: "s", position: [cx, y, b.minZ - t / 2], size: [w, WALL_H, t] },
    { key: "n", position: [cx, y, b.maxZ + t / 2], size: [w, WALL_H, t] },
  ];
  return walls;
})();

function Bronzeville() {
  const tex = useTextures();
  const slot = useGame((s) => s.save.slot);
  const mood = sky(slot);
  const night = mood === "night";
  const dim = mood === "dawn" || mood === "dusk" || night;
  const winEmissive = dim ? "#e2a04a" : "#3a2a16";
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -6]} receiveShadow>
        <planeGeometry args={[48, 78]} />
        <meshStandardMaterial color="#6a645b" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -6]} receiveShadow>
        <planeGeometry args={[8, 70]} />
        <meshStandardMaterial color="#2a2e33" roughness={0.9} />
      </mesh>
      <Suspense fallback={null}>
        <Kit
          url="/models/shells/parents-house-ext.glb"
          position={[-7.2, 0.98, 4]}
          rotation={[0, Math.PI / 2, 0]}
        />
        <Kit url="/models/kit/lamp.glb" position={[-5.5, 0, -2]} />
        <Kit url="/models/kit/lamp.glb" position={[5.5, 0, 2]} />
        <Kit url="/models/kit/lamp.glb" position={[-5.5, 0, 16]} />
        <Kit url="/models/kit/lamp.glb" position={[5.5, 0, -18]} />
      </Suspense>
      <Block position={[-11.3, 4.2, -11]} size={[9.4, 8.4, 14]} map={tex.brick} />
      <Block position={[-11.3, 2.4, -11]} size={[9.5, 1.2, 14.1]} color="#cbbba4" />
      <Block
        position={[-6.5, 3.2, -11]}
        size={[0.12, 4.2, 8]}
        color="#1a1714"
        emissive={winEmissive}
        emissiveMap={tex.windows}
        map={tex.windows}
      />
      <Block position={[-11.3, 3.6, 18]} size={[9.4, 7.2, 12]} map={tex.brick} />
      <Block
        position={[-6.5, 2.8, 18]}
        size={[0.12, 3.6, 7]}
        color="#1a1714"
        emissive={winEmissive}
        emissiveMap={tex.windows}
        map={tex.windows}
      />
      <Block position={[11.3, 4.4, 1]} size={[9.4, 8.8, 30]} map={tex.brick} />
      <Block
        position={[6.55, 3.2, 1]}
        size={[0.12, 4.4, 16]}
        color="#1a1714"
        emissive={winEmissive}
        emissiveMap={tex.windows}
        map={tex.windows}
      />
      <Block position={[10.5, 2.4, -21]} size={[7.8, 4.8, 10]} color="#6d4a3a" />
      <Block position={[6.55, 1.6, -21]} size={[0.15, 2.2, 2.2]} color="#143028" />
      <Block position={[-5.15, 3, -34.2]} size={[5.6, 6, 7.4]} color="#3e4650" />
      <Block position={[5.15, 3, -34.2]} size={[5.6, 6, 7.4]} color="#3e4650" />
      <Block position={[0, 4.6, -33.2]} size={[6, 0.25, 4]} color="#2c333b" />
      <Block position={[2.25, 0.7, 8.3]} size={[1.8, 1.3, 4]} color="#1e3a4a" />
      <Block position={[-13.3, 0.5, 14.7]} size={[1.2, 1, 1.2]} color="#3a3f36" />
      {/* Perimeter wall (colliders in logic.ts, BRONZEVILLE_BOUNDS): every gap between the buildings ends at a
          wall, not bare ground and sky. 4 m: above the 2.5 m follow camera, so no ground edge shows over it. */}
      {WALLS.map((w) => (
        <Block key={w.key} position={w.position} size={w.size} color={PERIMETER_WALL.color} emissive={PERIMETER_WALL.emissive} />
      ))}
      {/* Basement door beacon, same idea as the paper box: an amber lamp over the porch door and a ground ring
          plus light pillar at the foot of the steps, where the door prompt shows (BUNGALOW_DOOR in logic.ts),
          and a second pillar at the alley mouth on the street, in view from the Start spawn. Shown by day too:
          this door is the only way into the dream loop. */}
      <Block
        position={[BUNGALOW_DOOR.x, 2.6, BUNGALOW_DOOR.z - 0.12]}
        size={[0.6, 0.14, 0.08]}
        color="#e2a04a"
        emissive="#e2a04a"
      />
      <group position={[BASEMENT_RETURN.x, 0, BASEMENT_RETURN.z - 0.1]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
          <ringGeometry args={[0.45, 0.6, 24]} />
          <meshBasicMaterial
            color="#e2a04a"
            transparent
            opacity={dim ? 0.9 : 0.45}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 3, 0]}>
          <cylinderGeometry args={[0.35, 0.5, 6, 16, 1, true]} />
          <meshBasicMaterial
            color="#e2a04a"
            transparent
            opacity={night ? 0.6 : dim ? 0.5 : 0.4}
            side={THREE.DoubleSide}
            depthWrite={false}
            fog={false}
            toneMapped={false}
          />
        </mesh>
      </group>
      <group position={[DOOR_BEACON.x, 0, DOOR_BEACON.z]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
          <ringGeometry args={[0.45, 0.6, 24]} />
          <meshBasicMaterial
            color="#e2a04a"
            transparent
            opacity={dim ? 0.9 : 0.45}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 3, 0]}>
          <cylinderGeometry args={[0.35, 0.5, 6, 16, 1, true]} />
          <meshBasicMaterial
            color="#e2a04a"
            transparent
            opacity={night ? 0.6 : dim ? 0.5 : 0.4}
            side={THREE.DoubleSide}
            depthWrite={false}
            fog={false}
            toneMapped={false}
          />
        </mesh>
      </group>
      {/* Paper box (interactable at -5.2, -8). At night: emissive box, bright ground ring and a tall light pillar
          (same idea as the Dream Factory pad's column) so it reads from the L arrival point ~19 m away. */}
      <group position={[-5.2, 0, -8]}>
        <Block
          position={[0, 0.5, 0]}
          size={[0.5, 1, 0.45]}
          color="#2f4a6a"
          emissive={night ? "#e2a04a" : undefined}
        />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
          <ringGeometry args={[0.45, 0.6, 24]} />
          <meshBasicMaterial
            color="#e2a04a"
            transparent
            opacity={night ? 0.8 : 0.2}
            depthWrite={false}
          />
        </mesh>
        {night && (
          <mesh position={[0, 3, 0]}>
            <cylinderGeometry args={[0.35, 0.5, 6, 16, 1, true]} />
            <meshBasicMaterial
              color="#e2a04a"
              transparent
              opacity={0.28}
              side={THREE.DoubleSide}
              depthWrite={false}
              fog={false}
            />
          </mesh>
        )}
      </group>
      {dim && !soft && (
        <>
          <pointLight
            position={[-5.5, 3.1, -2]}
            color="#e2a04a"
            intensity={night ? 8 : 3}
            distance={12}
          />
          <pointLight
            position={[5.5, 3.1, 2]}
            color="#e2a04a"
            intensity={night ? 8 : 3}
            distance={12}
          />
        </>
      )}
    </group>
  );
}

function RoomShell({
  w,
  d,
  floor,
  wall,
  front = false,
}: {
  w: number;
  d: number;
  floor: string;
  wall: string;
  /** Close the +Z side too (basement: backing up to it showed the sky-blue clear color past the floor). */
  front?: boolean;
}) {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial color={floor} roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.6, -d / 2]} receiveShadow>
        <boxGeometry args={[w, 3.2, 0.3]} />
        <meshStandardMaterial color={wall} roughness={0.85} />
      </mesh>
      <mesh position={[-w / 2, 1.6, 0]} receiveShadow>
        <boxGeometry args={[0.3, 3.2, d]} />
        <meshStandardMaterial color={wall} roughness={0.85} />
      </mesh>
      <mesh position={[w / 2, 1.6, 0]} receiveShadow>
        <boxGeometry args={[0.3, 3.2, d]} />
        <meshStandardMaterial color={wall} roughness={0.85} />
      </mesh>
      {front && (
        <mesh position={[0, 1.6, d / 2]} receiveShadow>
          <boxGeometry args={[w, 3.2, 0.3]} />
          <meshStandardMaterial color={wall} roughness={0.85} />
        </mesh>
      )}
      {/* Ceiling (playtest Oct 12 #7): the walls stop at 3.2 m, so the follow camera saw the sky-blue
          clear color over them. Faces down, casts no shadow, so the room lighting is unchanged. */}
      <mesh position={[0, 3.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial color={wall} roughness={0.95} />
      </mesh>
    </group>
  );
}

function Woman({
  id,
  color,
  height,
  position,
}: {
  id: CharacterId;
  color: string;
  height: number;
  position: [number, number, number];
}) {
  const save = useGame((s) => s.save);
  if (!npcVisible(id, save)) return null;
  return (
    <group position={position}>
      <Actor id={id} color={color} height={height} yaw={Math.PI} />
    </group>
  );
}
const CRACK: [number, number, number, number][] = [
  // x, y, length, tilt (rad)
  [-0.05, 1.95, 0.5, 0.35],
  [0.04, 1.5, 0.45, -0.25],
  [-0.02, 1.08, 0.42, 0.3],
];

function BasementCrack() {
  const night = useGame((s) => sky(s.save.slot) === "night");
  // Spec: the crack reads only at night; by day there is nothing on the wall.
  if (!night) return null;
  return (
    <group position={[-2.4, 0, -3.13]}>
      {CRACK.map(([x, y, len, tilt]) => (
        <mesh key={y} position={[x, y, 0]} rotation={[0, 0, tilt]}>
          <planeGeometry args={[0.05, len]} />
          <meshBasicMaterial color="#c4503c" />
        </mesh>
      ))}
    </group>
  );
}

function Interior({ scene }: { scene: SceneId }) {
  if (scene === "parents") {
    // Gabriel approval 11 (2026-12-27): R2 parents-house interior GLB wired.
    return (
      <group>
        <RoomShell w={10} d={7} floor="#6a5a4a" wall="#d8cbb8" front />
        <Suspense fallback={null}>
          <Kit url="/models/shells/parents-house-int.glb" position={[0, 0, 0]} />
        </Suspense>
      </group>
    );
  }
  if (scene === "basement") {
    return (
      <group>
        <RoomShell w={9} d={6.6} floor="#5a5148" wall="#6e6258" front />
        {/* Stair door in the front wall, where "Up to the street" shows (collider block x -1.3..1.3). */}
        <Block position={[0, 1.05, 3.13]} size={[1.1, 2.1, 0.06]} color="#3a2e24" />
        <Block position={[-2.4, 0.35, -1.9]} size={[2.1, 0.7, 1.4]} color="#243044" />
        <Block position={[2.5, 0.7, -1.8]} size={[2.2, 1.4, 1.1]} color="#2a241c" />
        <Block
          position={[2.5, 1.15, -2.2]}
          size={[1.1, 0.7, 0.08]}
          color="#67b0c4"
          emissive="#1a4a55"
        />
        {/* The crack by the bed: a few thin jagged segments 2 cm proud of the back wall (inner face z -3.15).
            It used to be a solid 1.2x1.6 red-emissive quad, coplanar with the wall (z-fighting into a stray
            red plane). It only shows at night and late night, when the bed offers the crack. */}
        <BasementCrack />
      </group>
    );
  }
  if (scene === "store") {
    return (
      <group>
        <RoomShell w={8} d={6} floor="#d7c7a4" wall="#efe4d2" />
        <Block position={[0, 0.55, -1.1]} size={[3.4, 1.1, 0.7]} color="#6a5344" />
        <group position={[0, 0, -1.9]}>
          <Actor color="#6a5344" height={1.7} yaw={Math.PI} />
        </group>
      </group>
    );
  }
  if (scene === "theater") {
    return (
      <group>
        <RoomShell w={14} d={10} floor="#6a4844" wall="#8a5554" />
        <Block position={[-3.6, 0.45, -0.2]} size={[2.6, 0.9, 1.4]} color="#4a2424" />
        <Block position={[3.6, 0.45, -0.2]} size={[2.6, 0.9, 1.4]} color="#4a2424" />
        <Woman id="riley" color="#c43b55" height={1.57} position={[0, 0, -2.2]} />
      </group>
    );
  }
  if (scene === "laundry") {
    return (
      <group>
        <RoomShell w={10} d={6.6} floor="#cfc6b8" wall="#e7e0d4" />
        <Block position={[-3.6, 0.8, -2]} size={[1.6, 1.6, 1.2]} color="#d8d2c8" />
        <Block position={[3.4, 0.8, -2]} size={[1.6, 1.6, 1.2]} color="#bfc6c8" />
        <Woman id="lily" color="#c4894a" height={1.52} position={[-1.2, 0, -1.4]} />
      </group>
    );
  }
  if (scene === "cafe") {
    return (
      <group>
        <RoomShell w={10} d={7} floor="#6a5648" wall="#efe6d8" />
        {/* Counter top at 0.95 m and only 0.7 m deep, right in front of Amber, so from the
            follow camera it covers her below the waist instead of the 1.4 m deep block
            (which read as chest high and hid her). Still inside roomBoxes()' counter box. */}
        <Block position={[0.65, 0.475, -0.95]} size={[1.3, 0.95, 0.7]} color="#4a342c" />
        {/* Off Alex's line (he enters at x 0.15) so the follow camera sees her past him.
            Keep in sync with the cafe "amber" interact spot in logic.ts. */}
        <Woman id="amber" color="#3f6b45" height={1.63} position={[0.85, 0, -1.55]} />
      </group>
    );
  }
  if (scene === "argyle" || scene === "track" || scene === "wells" || scene === "edgewater") {
    const look =
      scene === "argyle"
        ? {
            id: "anya",
            color: "#6a4e86",
            height: 1.68,
            floor: "#4a3d46",
            wall: "#d8c8d4",
            prop: "#3a2a32",
          }
        : scene === "track"
          ? {
              id: "jess",
              color: "#b5523c",
              height: 1.73,
              floor: "#6a6848",
              wall: "#d9d3c4",
              prop: "#8a3a2c",
            }
          : scene === "wells"
            ? {
                id: "sarah",
                color: "#314158",
                height: 1.78,
                floor: "#5a5e66",
                wall: "#d7d3cc",
                prop: "#2c3440",
              }
            : {
                id: "olivia",
                color: "#2a2a2a",
                height: 1.83,
                floor: "#3e3a36",
                wall: "#cfc6b4",
                prop: "#1c1c1c",
              };
    return (
      <group>
        <RoomShell w={10} d={7} floor={look.floor} wall={look.wall} />
        <Block position={[0.1, 0.4, -0.7]} size={[1.2, 0.8, 1.2]} color={look.prop} />
        <Woman
          id={look.id as CharacterId}
          color={look.color}
          height={look.height}
          position={[0.2, 0, -1.6]}
        />
      </group>
    );
  }
  return null;
}

function Dream() {
  const scene = useGame((s) => s.save.scene);
  const flags = useGame((s) => s.save.flags);
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (ref.current) ref.current.rotation.y = state.clock.elapsedTime * 0.15;
  });
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[scene === "factory" ? 8.4 : 7.4, 48]} />
        <meshStandardMaterial color={scene === "factory" ? "#5c4e3e" : "#6a5c48"} roughness={0.7} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, scene === "factory" ? 7 : 5.2]}>
        <circleGeometry args={[0.8, 20]} />
        <meshStandardMaterial color="#e2a04a" emissive="#e2a04a" emissiveIntensity={0.5} />
      </mesh>
      {scene === "crossroads" && (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, -2.6]}>
            <circleGeometry args={[0.7, 20]} />
            <meshStandardMaterial color="#8a3e34" emissive="#8a3e34" emissiveIntensity={0.45} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.8, 0.04, 0.2]}>
            <circleGeometry args={[0.7, 20]} />
            <meshStandardMaterial color="#e2a04a" emissive="#e2a04a" emissiveIntensity={0.4} />
          </mesh>
          {flags.dung_palace && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 3.2]}>
              <circleGeometry args={[0.7, 20]} />
              <meshStandardMaterial color="#3d6a6a" emissive="#3d6a6a" emissiveIntensity={0.4} />
            </mesh>
          )}
          {flags.dung_labyrinth && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2.8, 0.04, 0.2]}>
              <circleGeometry args={[0.7, 20]} />
              <meshStandardMaterial color="#4a2a4a" emissive="#6a3058" emissiveIntensity={0.45} />
            </mesh>
          )}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -4.6]}>
            <circleGeometry args={[0.9, 20]} />
            <meshStandardMaterial color="#c4503c" emissive="#c4503c" emissiveIntensity={0.45} />
          </mesh>
        </>
      )}
      <group ref={ref}>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh
            key={i}
            position={[Math.cos(i) * 5.5, 2.2 + (i % 3) * 0.4, Math.sin(i * 1.4) * 5.5]}
          >
            <boxGeometry args={[0.5, 0.15, 1.2]} />
            <meshStandardMaterial color="#c4503c" emissive="#c4503c" emissiveIntensity={0.25} />
          </mesh>
        ))}
      </group>
      {scene === "crossroads" && (
        <group position={[0, 0, 0.4]}>
          <Actor id="alexa" color="#e2a04a" height={0.28} yaw={Math.PI} />
        </group>
      )}
      {scene === "factory" && !flags.moth_dead && (
        <mesh position={[0, 1.1, -0.2]}>
          <octahedronGeometry args={[0.55, 0]} />
          <meshStandardMaterial color="#d7d2c8" emissive="#e2a04a" emissiveIntensity={0.4} />
        </mesh>
      )}
      {scene === "factory" && flags.moth_dead && !flags.mirror_dead && (
        <group position={[0, 0, -0.2]}>
          <Actor id="mirror" color="#1a1c22" height={2.05} yaw={Math.PI} />
        </group>
      )}
    </group>
  );
}

function Cast() {
  const scene = useGame((s) => s.save.scene);
  const slot = useGame((s) => s.save.slot);
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    const g = ref.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    g.children[0]?.position.set(3.3, 0, -4 + Math.sin(t * 0.35) * 6);
    g.children[1]?.position.set(-3.5, 0, 16 + Math.sin(t * 0.28 + 1) * 4);
  });
  if (scene !== "bronzeville") return null;
  return (
    <group ref={ref}>
      <group>
        <Actor color="#314158" height={1.75} yaw={0} />
      </group>
      <group>
        <Actor color="#8a6a4a" height={1.6} yaw={Math.PI} />
      </group>
      {slot === "morning" && (
        <group position={[-5.3, 0, 6.1]}>
          <Actor color="#a07858" height={1.62} yaw={-Math.PI / 2} />
        </group>
      )}
      <group position={[5.1, 0, -6]}>
        <Actor color="#3e6a62" height={1.78} yaw={Math.PI / 2} />
      </group>
    </group>
  );
}

/** Minimum night ambient, same on GPU and software paths (gm3: the GPU path was near-black). */
const NIGHT_AMBIENT_MIN = 1.0;

function SkyDome() {
  const tex = useMemo(() => { const t = new THREE.TextureLoader().load(assetUrl(SKY_PATH)); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; return t; }, []);
  return <mesh scale={[-1,1,1]}><sphereGeometry args={[160,32,16]} /><meshBasicMaterial map={tex} side={THREE.BackSide} fog={false} /></mesh>;
}
function Lights() {
  const scene = useGame((s) => s.save.scene);
  const slot = useGame((s) => s.save.slot);
  const mood = sky(slot);
  const dream = scene === "crossroads" || scene === "factory" || scene === "dungeon";
  const city = scene === "city";
  const indoor = isIndoor(scene);
  const night = mood === "night" && !dream && !indoor;
  const dawn = mood === "dawn" && !dream && !indoor;
  const dusk = mood === "dusk" && !dream && !indoor;
  // Approved gm2/gm3 night floor (street at night was near-black). Applied to Bronzeville only; Grok's
  // 224 m city keeps its own night values until it is checked on screen.
  const nightFloor = night && !city;
  const bg = dream
    ? "#241c2c"
    : night
      ? nightFloor
        ? "#2a3444"
        : "#1c2430"
      : dawn
        ? "#8ea0b4"
        : dusk
          ? "#6e5a68"
          : city
            ? "#9aabba"
            : "#b7c4ce";
  const dim = night || dawn || dusk;
  const sun = useRef<THREE.DirectionalLight>(null);
  // The shadow box is 60 m wide; in the 224 m city it has to travel with the walker or shadows stop at the Loop.
  useFrame(() => {
    const light = sun.current;
    if (!light) return;
    const x = city ? sim.x : 0;
    const z = city ? sim.z : 0;
    light.position.set(x + 18, 24, z + 10);
    light.target.position.set(x, 0, z);
    light.target.updateMatrixWorld();
  });
  return (
    <>
      <color attach="background" args={[bg]} />
      {(dream || night) && <SkyDome />}
      <fog
        attach="fog"
        args={[bg, city ? 36 : dream ? 18 : dim ? 22 : 28, city ? 180 : dream ? 46 : dim ? 70 : 80]}
      />
      <hemisphereLight
        args={[
          dream ? "#c4b0d4" : night ? "#8aa0b8" : dawn ? "#d5e2ee" : dusk ? "#e7b89a" : "#f3eadc",
          "#3a2a24",
          dream ? 0.85 : night ? (nightFloor ? 1.6 : 0.55) : dawn ? 0.62 : 0.75,
        ]}
      />
      <ambientLight
        intensity={dream ? 0.55 : night ? (nightFloor ? NIGHT_AMBIENT_MIN : 0.32) : 0.32}
      />
      <directionalLight
        ref={sun}
        position={[18, 24, 10]}
        intensity={
          dream ? 1.05 : night ? (nightFloor ? 0.9 : 0.55) : dawn ? 0.75 : dusk ? 0.7 : 1.2
        }
        castShadow={!soft}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={80}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-bias={-0.0004}
      />
    </>
  );
}

declare const __WCD_READY_MODELS__: string[];
/** Build-time list from public/models/ready.json (vite.config.ts `define`). */
const BAKED_MODELS: string[] =
  typeof __WCD_READY_MODELS__ !== "undefined" ? __WCD_READY_MODELS__ : [];

function ReadyProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>(BAKED_MODELS);
  useEffect(() => {
    // Prod: the list is baked in at build time, so there is no request at all (no model server needed).
    // DEV: poll while models land; failures (server restarting, ERR_CONNECTION_REFUSED) back off
    // silently and the baked list / proxies stay in place.
    if (!import.meta.env.DEV) return;
    let stop = false;
    let timer = 0;
    let fails = 0;
    const tick = async () => {
      let ok = false;
      try {
        const res = await fetch(`${assetUrl("/models/ready.json")}?ts=${Date.now()}`, { cache: "no-store" });
        const type = res.headers.get("content-type") ?? "";
        if (res.ok && type.includes("json")) {
          const data = (await res.json()) as unknown;
          if (Array.isArray(data)) {
            ok = true;
            if (!stop) setIds(data.filter((x): x is string => typeof x === "string"));
          }
        }
      } catch {
        /* transient network error: back off below */
      }
      if (stop) return;
      fails = ok ? 0 : fails + 1;
      const wait = ok ? 5000 : Math.min(60000, 2000 * 2 ** (fails - 1));
      timer = window.setTimeout(() => void tick(), wait);
    };
    void tick();
    return () => {
      stop = true;
      window.clearTimeout(timer);
    };
  }, []);
  return <ReadyCtx.Provider value={ids}>{children}</ReadyCtx.Provider>;
}

registerLoadProgress(THREE.DefaultLoadingManager);
// Playtest-4 mobile data split: kits warm gently in walkable scenes (they are
// the city Alex is about to enter), but the pedestrian models (~14 MB) only
// warm once Alex is actually in the city — spawning in Bronzeville or sitting
// on the title no longer downloads the whole crowd. Data-saver / 2G
// connections skip warming entirely; the city loading screen covers the wait.
const kitWarmer = createWarmer(CITY_KIT_URLS, (u) => useGLTF.preload(assetUrl(u)));
const pedWarmer = createWarmer(CITY_PED_URLS, (u) => useGLTF.preload(assetUrl(u)), {
  batch: 2,
  every: 900,
  delay: 1500,
});
export function warmingAllowed(): boolean {
  if (typeof navigator === "undefined") return true;
  const conn = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (!conn) return true;
  return !conn.saveData && !/^(slow-)?2g$/.test(conn.effectiveType ?? "");
}

/** rc5-bal8c: warm the city kits only while a non-dream scene is up; a dream scene releases them (see assets.ts). */
function AssetBudget() {
  const scene = useGame((s) => s.save.scene);
  useEffect(() => {
    if (assetPlan(scene) === "warm") {
      if (warmingAllowed()) {
        kitWarmer.start();
        if (scene === "city") pedWarmer.start();
      }
      return () => {
        kitWarmer.stop();
        pedWarmer.stop();
      };
    }
    kitWarmer.reset();
    pedWarmer.reset();
    releaseTracked((u) => useGLTF.clear(u));
    return undefined;
  }, [scene]);
  return null;
}

export function Experience() {
  const scene = useGame((s) => s.save.scene);
  const dream = scene === "crossroads" || scene === "factory";
  const room = isIndoor(scene) && scene !== "train";
  return (
    <ReadyProvider>
      <Lights />
      <AssetBudget />
      <Simulation />
      <CameraRig />
      <PlayerBody />
      {scene === "bronzeville" && <Bronzeville />}
      {scene === "bronzeville" && <Cast />}
      {/* City models load lazily. Keep the suspension inside the Canvas, or it unmounts the whole game and re-runs its mount effects. */}
      {scene === "city" && (
        <Suspense fallback={null}>
          <CityStreets />
        </Suspense>
      )}
      {scene === "train" && <TrainCar />}
      {scene === "dungeon" && <DungeonFloor />}
      {room && (
        <>
          <Interior scene={scene} />
          <pointLight position={[0, 2.8, 0.4]} color="#f3eadc" intensity={22} distance={18} />
        </>
      )}
      {dream && <Dream />}
    </ReadyProvider>
  );
}
