import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { capTextures } from "./textures";
import { trackGltf } from "./assets";
import { MTLLoader } from "three/examples/jsm/loaders/MTLLoader.js";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import * as THREE from "three";
import { clone as cloneSkeleton } from "three/addons/utils/SkeletonUtils.js";
import { CAR_COUNT, carsAt, CITY_LIMIT, GRID_SCALE, LAMPS, WARDS } from "./city";
import { cityLots, hoodCover, LAKE_SHORE, skylineLots, streetLots } from "./city-kits";
import { cityGroundY } from "./city-ground";
import { CityReadyMark, pedGrow, pedMountDelay } from "./loading";
import { streetDress } from "./dress";
import { DISTRICT_STREETS, uniqueMarks } from "./neighborhoods";
import { sim } from "./input";
import { KitBoundary } from "./optional-kit";
import { optionalKitSize } from "./storefront-assets";
import { assetUrl } from "./asset-url";

const MARKS = uniqueMarks();
const LOTS = cityLots();
const SKY = skylineLots();
const ROADS = streetLots();
const COVER = hoodCover();
const DRESS = streetDress();
/** Ground reaches past the skyline rows (±166) on the land sides. */
const GROUND_FAR = 200 * GRID_SCALE;
type Place = { x: number; z: number; yaw: number; scale?: number; y?: number };

function InstancedKit({ url, places }: { url: string; places: Place[] }) {
  const resolved = assetUrl(url);
  const gltf = useGLTF(resolved);
  const parts = useMemo(() => {
    capTextures(gltf.scene);
    trackGltf(resolved, gltf.scene);
    gltf.scene.updateMatrixWorld(true);
    const found: { geometry: THREE.BufferGeometry; material: THREE.Material | THREE.Material[] }[] =
      [];
    gltf.scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      const geometry = mesh.geometry.clone();
      geometry.applyMatrix4(mesh.matrixWorld);
      const flip = mesh.matrixWorld.determinant() < 0;
      const material = Array.isArray(mesh.material)
        ? mesh.material.map((m) => {
            const clone = m.clone();
            if (flip) clone.side = THREE.DoubleSide;
            return clone;
          })
        : mesh.material.clone();
      if (!Array.isArray(material) && flip) material.side = THREE.DoubleSide;
      found.push({ geometry, material });
    });
    return found;
  }, [gltf, resolved]);
  // rc5-bal8c: these geometry / material clones are passed as props, which R3F never disposes; each visit to the city
  // left a full copy of every kit on the GPU. (Textures are shared with the cached model and are freed by its release.)
  useEffect(
    () => () => {
      for (const part of parts) {
        part.geometry.dispose();
        for (const m of Array.isArray(part.material) ? part.material : [part.material]) m.dispose();
      }
    },
    [parts],
  );
  const refs = useRef<THREE.InstancedMesh[]>([]);
  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    places.forEach((p, i) => {
      dummy.position.set(p.x, p.y ?? 0, p.z);
      dummy.rotation.set(0, p.yaw, 0);
      dummy.scale.set(p.scale ?? 1, p.scale ?? 1, p.scale ?? 1);
      dummy.updateMatrix();
      for (const mesh of refs.current) mesh.setMatrixAt(i, dummy.matrix);
    });
    for (const mesh of refs.current) {
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
  }, [places]);
  if (!places.length) return null;
  return (
    <group>
      {parts.map((part, i) => (
        <instancedMesh
          key={i}
          ref={(el) => {
            if (el) refs.current[i] = el;
          }}
          args={[part.geometry, part.material, places.length]}
          frustumCulled={false}
          castShadow
          receiveShadow
        />
      ))}
    </group>
  );
}

/** rc7-diner-mall: plain box standing on the ground at each base-centre place; the stand-in if an optional GLB fails to load. */
function BlockFallback({ places, width, height, depth }: { places: Place[]; width: number; height: number; depth: number }) {
  return (
    <group>
      {places.map((p, i) => (
        <mesh key={i} position={[p.x, (p.y ?? 0) + height / 2, p.z]} rotation={[0, p.yaw, 0]} castShadow receiveShadow>
          <boxGeometry args={[width, height, depth]} />
          <meshStandardMaterial color="#8d867a" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

/** rc7-diner-mall: the user's storefront / parks GLBs are optional; a failed load draws a plain block instead of blanking the app. */
function Kit({ url, places }: { url: string; places: Place[] }) {
  const size = optionalKitSize(url);
  if (!size) return <InstancedKit url={url} places={places} />;
  return (
    <KitBoundary fallback={<BlockFallback places={places} width={size.width} height={size.height} depth={size.depth} />}>
      <InstancedKit url={url} places={places} />
    </KitBoundary>
  );
}

function useCar(name: string) {
  const materials = useLoader(MTLLoader, assetUrl(`/models/cars/${name}.mtl`));
  return useLoader(OBJLoader, assetUrl(`/models/cars/${name}.obj`), (loader) => {
    materials.preload();
    loader.setMaterials(materials);
  });
}

function Traffic() {
  const taxi = useCar("Taxi");
  const normalA = useCar("NormalCar1");
  const normalB = useCar("NormalCar2");
  const suv = useCar("SUV");
  const sport = useCar("SportsCar");
  const clones = useMemo(() => {
    const templates = [taxi, normalA, normalB, suv, sport];
    return Array.from({ length: CAR_COUNT }, (_, i) => templates[i % templates.length].clone(true));
  }, [taxi, normalA, normalB, suv, sport]);
  // Wheel bottoms sit a few mm off each OBJ's origin, so lift by the measured min y.
  const bottoms = useMemo(
    () => clones.map((obj) => new THREE.Box3().setFromObject(obj).min.y),
    [clones],
  );
  const lift = useRef<(number | null)[]>([]);
  useFrame((state, delta) => {
    const list = carsAt(state.clock.elapsedTime, sim.x, sim.z);
    const k = 1 - Math.exp(-10 * Math.min(delta, 0.1));
    list.forEach((car, i) => {
      const mesh = clones[i];
      if (!mesh) return;
      // Rest on the highest surface under the nose, middle or tail (asphalt ~0.02, the
      // 4-lane tiles' concrete bands 0.16), eased so a band is a ramp, not a jump.
      const fx = Math.sin(car.yaw) * 1.8;
      const fz = Math.cos(car.yaw) * 1.8;
      const target = Math.max(
        cityGroundY(car.x, car.z),
        cityGroundY(car.x + fx, car.z + fz),
        cityGroundY(car.x - fx, car.z - fz),
      );
      const was = lift.current[i];
      const y = was == null || Math.abs(target - was) > 0.6 ? target : was + (target - was) * k;
      lift.current[i] = y;
      mesh.position.set(car.x, y - (bottoms[i] ?? 0), car.z);
      mesh.rotation.y = car.yaw;
    });
  });
  return (
    <group>
      {clones.map((obj, i) => (
        <primitive key={i} object={obj} />
      ))}
    </group>
  );
}

export function CityStreets() {
  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[(LAKE_SHORE - GROUND_FAR) / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[LAKE_SHORE + GROUND_FAR, GROUND_FAR * 2]} />
        <meshStandardMaterial color="#6d675e" roughness={0.96} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[LAKE_SHORE + 150, -0.35, 0]}>
        <planeGeometry args={[300, GROUND_FAR * 2 + 200]} />
        <meshStandardMaterial color="#3d5c6a" roughness={0.35} metalness={0.2} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <planeGeometry args={[28 * GRID_SCALE, CITY_LIMIT * 2]} />
        <meshStandardMaterial color="#2a2e33" roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <planeGeometry args={[CITY_LIMIT * 2, 28 * GRID_SCALE]} />
        <meshStandardMaterial color="#2a2e33" roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[30 * GRID_SCALE, 0.025, 0]}>
        <planeGeometry args={[6 * GRID_SCALE, CITY_LIMIT * 2]} />
        <meshStandardMaterial color="#343a40" roughness={0.92} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-30 * GRID_SCALE, 0.025, 0]}>
        <planeGeometry args={[6 * GRID_SCALE, CITY_LIMIT * 2]} />
        <meshStandardMaterial color="#343a40" roughness={0.92} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 30 * GRID_SCALE]}>
        <planeGeometry args={[CITY_LIMIT * 2, 6 * GRID_SCALE]} />
        <meshStandardMaterial color="#343a40" roughness={0.92} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, -30 * GRID_SCALE]}>
        <planeGeometry args={[CITY_LIMIT * 2, 6 * GRID_SCALE]} />
        <meshStandardMaterial color="#343a40" roughness={0.92} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[14.4 * GRID_SCALE, 0.05, 0]}>
        <planeGeometry args={[3.2 * GRID_SCALE, CITY_LIMIT * 2]} />
        <meshStandardMaterial color="#7c756c" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-14.4 * GRID_SCALE, 0.05, 0]}>
        <planeGeometry args={[3.2 * GRID_SCALE, CITY_LIMIT * 2]} />
        <meshStandardMaterial color="#7c756c" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 14.4 * GRID_SCALE]}>
        <planeGeometry args={[CITY_LIMIT * 2, 3.2 * GRID_SCALE]} />
        <meshStandardMaterial color="#7c756c" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, -14.4 * GRID_SCALE]}>
        <planeGeometry args={[CITY_LIMIT * 2, 3.2 * GRID_SCALE]} />
        <meshStandardMaterial color="#7c756c" roughness={0.95} />
      </mesh>
      {DISTRICT_STREETS.map((street) => (
        <mesh
          key={street.id}
          rotation={[-Math.PI / 2, 0, 0]}
          position={street.axis === "z" ? [0, 0.06, street.at] : [street.at, 0.06, 0]}
        >
          <planeGeometry
            args={street.axis === "z" ? [CITY_LIMIT * 2, 1.15] : [1.15, CITY_LIMIT * 2]}
          />
          <meshStandardMaterial color={street.color} roughness={0.96} />
        </mesh>
      ))}
      {MARKS.map((mark) => (
        <mesh key={mark.id} rotation={[-Math.PI / 2, 0, 0]} position={[mark.x, 0.09, mark.z]}>
          <ringGeometry args={[0.28, 0.46, 20]} />
          <meshStandardMaterial color={mark.color} emissive={mark.color} emissiveIntensity={0.28} />
        </mesh>
      ))}
      {/* Kits get their own boundary (playtest Oct 12 #6): one suspending GLB used to blank the ground,
          roads and rings too, leaving Alex on the clear color until every kit had loaded.
          The loading screen stays up until the kits are in as well (CityReadyMark, loading.ts). */}
      <Suspense fallback={null}>
      {ROADS.map((lot) => (
        <InstancedKit key={lot.url} url={lot.url} places={lot.places} />
      ))}
      {LOTS.map((lot) => (
        <Kit key={lot.url} url={lot.url} places={lot.places} />
      ))}
      {COVER.groups.map((lot) => (
        <InstancedKit key={`hood-${lot.url}`} url={lot.url} places={lot.places} />
      ))}
      {SKY.map((lot) => (
        <Kit key={`sky-${lot.url}`} url={lot.url} places={lot.places} />
      ))}
      {DRESS.map((lot) => (
        <InstancedKit key={`dress-${lot.url}`} url={lot.url} places={lot.places} />
      ))}
      <InstancedKit url="/models/kit/lamp.glb" places={LAMPS} />
      <CityReadyMark />
      </Suspense>
      {WARDS.map((ward) => (
        <mesh key={ward.id} rotation={[-Math.PI / 2, 0, 0]} position={[ward.x, 0.08, ward.z]}>
          <ringGeometry args={[0.7, 1.15, 24]} />
          <meshStandardMaterial color="#e2a04a" emissive="#e2a04a" emissiveIntensity={0.7} />
        </mesh>
      ))}
      <Traffic />
      <Pedestrians />
    </group>
  );
}

// Alex first (rc4 PF pass 2): these module-scope preloads queue ~120 city GLBs at page load, and Alex's 11.6 MB
// model used to wait behind them, so a reload + Continue in a non-city scene showed the proxy capsule for ~30 s+.
useGLTF.preload(assetUrl("/models/alex.glb"));
// rc5-bal8c: the ~125 city / pedestrian GLBs are no longer queued at import (every scene paid for them, the dungeon
// too). world.tsx warms this list in small batches while a non-dream scene is up, and releases it on a dream scene.
// (The list itself is built below, after PED_IDS.)

/** The old duty meshes, kept as the sidewalk crowd instead of a procedural person generator. */
const PED_IDS = ["riley", "lily", "amber", "anya", "jess", "sarah", "olivia", "alex", "alex_late"];

/** Canon heights (m), as in the Actor heights in world.tsx. */
const PED_HEIGHT: Record<string, number> = {
  alex: 1.78,
  alex_late: 1.78,
  riley: 1.57,
  lily: 1.52,
  amber: 1.63,
  anya: 1.68,
  jess: 1.73,
  sarah: 1.78,
  olivia: 1.83,
};
const PED_LINE = 10.2;

/** Stable per-spot factor in [0.95, 1.05], so the crowd is not nine cloned heights. */
function pedJitter(i: number) {
  const h = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return 0.95 + 0.1 * (h - Math.floor(h));
}

function pedSpots() {
  const spots: {
    url: string;
    x: number;
    y: number;
    z: number;
    yaw: number;
    walk: boolean;
    height: number;
  }[] = [];
  const along = [-96, -66, -36, 36, 66, 96];
  let n = 0;
  for (const a of along) {
    const places = [
      // On the 0.18 m sidewalk tiles (streetLots: centred ±10.5, 9..12 from the axis), 1.2 m
      // in from the kerb. ±12.8 was the seam between the tile edge (12), the dark avenue
      // plane and the pale strip (12.8..16), so half of each body stood over the dark band.
      { x: PED_LINE, z: a, yaw: n % 2 ? 0 : Math.PI },
      { x: -PED_LINE, z: a, yaw: n % 2 ? Math.PI : 0 },
      { x: a, z: PED_LINE, yaw: Math.PI / 2 },
      { x: a, z: -PED_LINE, yaw: -Math.PI / 2 },
    ];
    for (const place of places) {
      if (n % 2 === 1) {
        n += 1;
        continue;
      }
      spots.push({
        ...place,
        // Feet on whatever is drawn there (the 0.18 sidewalk tile), not a fixed 0.2.
        y: cityGroundY(place.x, place.z),
        url: `/models/peds/${PED_IDS[n % PED_IDS.length]}.glb`,
        walk: n % 4 === 0,
        height: (PED_HEIGHT[PED_IDS[n % PED_IDS.length]] ?? 1.7) * pedJitter(n),
      });
      n += 1;
    }
  }
  return spots;
}

const PED_SPOTS = pedSpots();

function Ped({ url, walk, height }: { url: string; walk: boolean; height: number }) {
  const resolved = assetUrl(url);
  const gltf = useGLTF(resolved);
  const fitted = useMemo(() => {
    capTextures(gltf.scene);
    trackGltf(resolved, gltf.scene);
    const body = cloneSkeleton(gltf.scene);
    body.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(body);
    const h = Math.max(0.001, box.max.y - box.min.y);
    const s = height / h;
    body.scale.setScalar(s);
    body.position.set(-((box.min.x + box.max.x) / 2) * s, -box.min.y * s, -((box.min.z + box.max.z) / 2) * s);
    body.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    return body;
  }, [gltf.scene, height, resolved]);
  const mixer = useMemo(() => new THREE.AnimationMixer(fitted), [fitted]);
  // rc5-bal8c: a pedestrian that unmounts stops its mixer and frees its own bone textures.
  useEffect(
    () => () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(fitted);
      fitted.traverse((o) => (o as THREE.SkinnedMesh).skeleton?.dispose());
    },
    [mixer, fitted],
  );
  useEffect(() => {
    const clip =
      gltf.animations.find((a) => (walk ? /casual|walk/i.test(a.name) && !/fight|phone/i.test(a.name) : a.name === "Idle")) ??
      gltf.animations.find((a) => a.name === "Idle");
    if (!clip) return;
    mixer.clipAction(clip).play();
  }, [gltf.animations, mixer, walk]);
  const born = useRef<number | null>(null);
  const baseScale = useRef(fitted.scale.x);
  useFrame((state, dt) => {
    mixer.update(dt);
    // Playtest-5: grow in over 0.6 s so a streamed ped eases onto the
    // sidewalk instead of popping at full size.
    born.current ??= state.clock.elapsedTime;
    fitted.scale.setScalar(baseScale.current * pedGrow(state.clock.elapsedTime - born.current));
  });
  return <primitive object={fitted} />;
}

function PedSpot({ spot, index }: { spot: (typeof PED_SPOTS)[number]; index: number }) {
  const [on, setOn] = useState(index === 0);
  useEffect(() => {
    if (on) return;
    const id = window.setTimeout(() => setOn(true), pedMountDelay(index));
    return () => window.clearTimeout(id);
  }, [index, on]);
  if (!on) return null;
  return (
    <group position={[spot.x, spot.y, spot.z]} rotation={[0, spot.yaw, 0]}>
      {/* Own boundary per ped (playtest-5): one slow model no longer holds
          the whole crowd hostage, and each arrival grows in (Ped). */}
      <Suspense fallback={null}>
        <Ped url={spot.url} walk={spot.walk} height={spot.height} />
      </Suspense>
    </group>
  );
}

function Pedestrians() {
  return (
    <group>
      {PED_SPOTS.map((spot, i) => (
        <PedSpot key={i} spot={spot} index={i} />
      ))}
    </group>
  );
}

/** City kit models, in warm order. Playtest-4: warmed ahead of entering the city. */
export const CITY_KIT_URLS: string[] = [
  ...LOTS.map((l) => l.url),
  ...COVER.groups.map((l) => l.url),
  ...SKY.map((l) => l.url),
  ...ROADS.map((l) => l.url),
  ...DRESS.map((l) => l.url),
  "/models/kit/lamp.glb",
].filter((u, i, all) => all.indexOf(u) === i);

/** Pedestrian models (~14 MB): warmed only once Alex is in the city (world.tsx). */
export const CITY_PED_URLS: string[] = PED_IDS.map((id) => `/models/peds/${id}.glb`);

/** Every city kit and pedestrian model (kept for audits/tests). */
export const CITY_PRELOAD_URLS: string[] = [...CITY_KIT_URLS, ...CITY_PED_URLS];
