import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { TILE, driverColor, floorOf, frontTile, wallTiles } from "./dungeon";
import { useGame } from "./store";
import type { DungeonId } from "./types";

const FLOOR_COLOR: Record<DungeonId, string> = {
  factory: "#5c4034",
  palace: "#cbbba4",
  labyrinth: "#24343c",
  nightmare: "#3a2028",
};
const WALL_COLOR: Record<DungeonId, string> = {
  factory: "#3a2a24",
  palace: "#8a7a62",
  labyrinth: "#141c20",
  nightmare: "#140c10",
};

export function DungeonFloor() {
  const run = useGame((s) => s.save.dreamRun);
  const save = useGame((s) => s.save);
  // rc5-bal7 (perf): the layout only depends on the hall, floor, seed and the trace marker; it was rebuilt (and every
  // instance matrix rewritten) on every press because run / save are new objects each time.
  const layoutKey = run ? `${run.dungeon}|${run.floor}|${run.seed}|${floorOf(run, save).ents.find((e) => e.kind === "trace")?.id ?? ""}` : "";
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const layout = useMemo(() => (run ? floorOf(run, save) : null), [layoutKey]);
  const map = layout && run ? { ...layout, ents: floorOf(run, save).ents } : layout;
  const floors = useRef<THREE.InstancedMesh>(null);
  const walls = useRef<THREE.InstancedMesh>(null);
  const wallAt = useMemo(() => (layout ? wallTiles(layout) : []), [layout]);
  const counts = useMemo(() => {
    if (!layout) return { floor: 0, wall: 0 };
    let floor = 0;
    for (const row of layout.floor) for (const t of row) if (t) floor += 1;
    return { floor, wall: wallAt.length };
  }, [layout, wallAt]);

  useLayoutEffect(() => {
    if (!layout || !floors.current || !walls.current) return;
    const dummy = new THREE.Object3D();
    let fi = 0;
    for (let z = 0; z < layout.h; z += 1) {
      for (let x = 0; x < layout.w; x += 1) {
        if (!layout.floor[z][x]) continue;
        dummy.position.set(x * TILE, 0, z * TILE);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        floors.current.setMatrixAt(fi, dummy.matrix);
        fi += 1;
      }
    }
    let wi = 0;
    for (const t of wallAt) {
      dummy.position.set(t.x * TILE, 1, t.z * TILE);
      dummy.scale.set(1, 2, 1);
      dummy.updateMatrix();
      walls.current.setMatrixAt(wi, dummy.matrix);
      wi += 1;
    }
    floors.current.count = fi;
    walls.current.count = wi;
    floors.current.instanceMatrix.needsUpdate = true;
    walls.current.instanceMatrix.needsUpdate = true;
  }, [layout, wallAt]);

  if (!run || !map) return null;
  const floorColor = FLOOR_COLOR[run.dungeon] ?? FLOOR_COLOR.factory;
  const wallColor = WALL_COLOR[run.dungeon] ?? WALL_COLOR.factory;
  const live = map.ents.filter((e) => {
    if (e.kind === "enemy" || e.kind === "boss" || e.kind === "ally") return !run.cleared.includes(e.id);
    if (e.kind === "pickup" || e.kind === "stone" || e.kind === "food" || e.kind === "gear" || e.kind === "trace") {
      return !run.looted.includes(e.id);
    }
    if (e.kind === "trap") return !run.sprung.includes(e.id);
    if (e.kind === "stairs") return true;
    return false;
  });
  // rc5-bal7 (PF: "Strike says Nothing in front while he seems to face the enemy"): mark the tile W and Strike act
  // on. Amber outline = open floor, red = a foe there, a dark red block face = wall ("Wall.").
  const front = frontTile(run, map);
  const frontColor = front.foe ? "#c4503c" : front.open ? "#e2a04a" : "#8a2a20";
  return (
    <group>
      <mesh
        position={[front.x * TILE, front.open ? 0.1 : 1.0, front.z * TILE]}
        rotation={[-Math.PI / 2, 0, 0]}
        renderOrder={2}
      >
        <ringGeometry args={[TILE * 0.36, TILE * 0.46, 4, 1, Math.PI / 4]} />
        <meshBasicMaterial color={frontColor} transparent opacity={0.85} depthTest={front.open} toneMapped={false} />
      </mesh>
      <instancedMesh ref={floors} args={[undefined, undefined, Math.max(1, counts.floor)]} frustumCulled={false}>
        <boxGeometry args={[TILE * 0.96, 0.16, TILE * 0.96]} />
        <meshStandardMaterial color={floorColor} roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={walls} args={[undefined, undefined, Math.max(1, counts.wall)]} frustumCulled={false}>
        <boxGeometry args={[TILE, 1, TILE]} />
        <meshStandardMaterial color={wallColor} roughness={0.8} />
      </instancedMesh>
      {live.map((e) => {
        const at = run.positions?.[e.id] ?? { x: e.x, z: e.z };
        const trace = e.kind === "trace" && e.who ? driverColor(e.who) : "#c4503c";
        const color =
          e.kind === "ally"
            ? "#f4efe2"
            : e.kind === "boss"
              ? "#c4503c"
              : e.kind === "enemy"
                ? "#d7d2c8"
                : e.kind === "trap"
                  ? "#6a3030"
                  : e.kind === "stairs"
                    ? "#e2a04a"
                    : e.kind === "stone"
                      ? "#f4efe2"
                      : e.kind === "food"
                        ? "#e2a04a"
                        : e.kind === "gear"
                          ? "#d7d2c8"
                          : e.kind === "trace"
                            ? trace
                            : "#67b0c4";
        return (
        <mesh key={e.id} position={[at.x * TILE, e.kind === "stairs" || e.kind === "trace" || e.kind === "trap" ? 0.15 : 0.7, at.z * TILE]}>
          {e.kind === "boss" ? (
            <octahedronGeometry args={[0.55, 0]} />
          ) : e.kind === "ally" ? (
            <sphereGeometry args={[0.32, 12, 10]} />
          ) : e.kind === "enemy" ? (
            <coneGeometry args={[0.28, 0.8, 5]} />
          ) : e.kind === "trap" ? (
            <boxGeometry args={[0.8, 0.08, 0.8]} />
          ) : e.kind === "stairs" ? (
            <boxGeometry args={[0.9, 0.2, 0.9]} />
          ) : e.kind === "stone" ? (
            <octahedronGeometry args={[0.26, 0]} />
          ) : e.kind === "food" ? (
            <sphereGeometry args={[0.2, 10, 8]} />
          ) : e.kind === "gear" ? (
            <boxGeometry args={[0.34, 0.34, 0.34]} />
          ) : e.kind === "trace" ? (
            <boxGeometry args={[0.7, 0.08, 0.7]} />
          ) : (
            <sphereGeometry args={[0.22, 10, 8]} />
          )}
          <meshStandardMaterial
            color={color}
            emissive={e.kind === "ally" ? "#f4efe2" : e.kind === "pickup" || e.kind === "stairs" || e.kind === "stone" || e.kind === "food" || e.kind === "trace" ? "#e2a04a" : "#000000"}
            emissiveIntensity={e.kind === "ally" ? 0.55 : 0.35}
          />
        </mesh>
        );
      })}
    </group>
  );
}
