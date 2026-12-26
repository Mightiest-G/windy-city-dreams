import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { TILE, driverColor, floorOf, frontTile, wallTiles } from "./dungeon";
import { useGame } from "./store";
import type { DungeonId } from "./types";
import { TILE_LAYERS } from "./grid-ui";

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
  // Tile overlays (task 60): move / reach / sight / danger / cursor / facing, pattern+edge per TILE_LAYERS.
  const layer = Object.fromEntries(TILE_LAYERS.map((l) => [l.id, l]));
  const openAt = (x: number, z: number) => Boolean(map.floor[z]?.[x]);
  const moveTiles: { x: number; z: number }[] = [];
  const seen = new Set([`${run.x},${run.z}`]);
  let frontier = [{ x: run.x, z: run.z }];
  for (let step = 0; step < Math.max(0, run.moves); step += 1) {
    const next: { x: number; z: number }[] = [];
    for (const t of frontier) for (const [dx, dz] of [[1,0],[-1,0],[0,1],[0,-1]] as const) {
      const x = t.x + dx, z = t.z + dz, k = `${x},${z}`;
      if (seen.has(k) || !openAt(x, z)) continue;
      seen.add(k); next.push({ x, z }); moveTiles.push({ x, z });
    }
    frontier = next;
  }
  const foes = live.filter((e) => e.kind === "enemy" || e.kind === "boss");
  const danger = new Map<string, { x: number; z: number }>();
  for (const e of foes) {
    const at = run.positions?.[e.id] ?? e;
    for (const [dx, dz] of [[1,0],[-1,0],[0,1],[0,-1]] as const) {
      const x = at.x + dx, z = at.z + dz;
      if (openAt(x, z)) danger.set(`${x},${z}`, { x, z });
    }
  }
  const sightTiles: { x: number; z: number }[] = [];
  for (let dz = -3; dz <= 3; dz += 1) for (let dx = -3; dx <= 3; dx += 1) {
    if (Math.abs(dx) + Math.abs(dz) > 3 || (dx === 0 && dz === 0)) continue;
    if (openAt(run.x + dx, run.z + dz)) sightTiles.push({ x: run.x + dx, z: run.z + dz });
  }
  const ring = (t: { x: number; z: number }, color: string, inner: number, outer: number, key: string, y = 0.12) => (
    <mesh key={key} position={[t.x * TILE, y, t.z * TILE]} rotation={[-Math.PI / 2, 0, Math.PI / 4]} renderOrder={3}>
      <ringGeometry args={[TILE * inner, TILE * outer, 4]} />
      <meshBasicMaterial color={color} transparent opacity={0.9} toneMapped={false} />
    </mesh>
  );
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
      {sightTiles.map((t) => ring(t, layer.sight!.keyline, 0.44, 0.47, `sight-k-${t.x}-${t.z}`, 0.1))}
      {sightTiles.map((t) => ring(t, layer.sight!.color, 0.45, 0.46, `sight-${t.x}-${t.z}`, 0.11))}
      {moveTiles.map((t) => (
        <mesh key={`move-${t.x}-${t.z}`} position={[t.x * TILE, 0.13, t.z * TILE]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={3}>
          <circleGeometry args={[TILE * 0.09, 12]} />
          <meshBasicMaterial color={layer.move!.color} toneMapped={false} />
        </mesh>
      ))}
      {moveTiles.map((t) => ring(t, layer.move!.keyline, 0.4, 0.44, `move-k-${t.x}-${t.z}`))}
      {moveTiles.map((t) => ring(t, layer.move!.color, 0.41, 0.43, `move-r-${t.x}-${t.z}`, 0.14))}
      {[...danger.values()].map((t) => ring(t, layer.danger!.keyline, 0.34, 0.46, `danger-k-${t.x}-${t.z}`, 0.15))}
      {[...danger.values()].map((t) => ring(t, layer.danger!.color, 0.36, 0.44, `danger-${t.x}-${t.z}`, 0.16))}
      {ring(front, layer.reach!.keyline, 0.4, 0.5, "reach-k", 0.17)}
      {ring(front, layer.reach!.color, 0.42, 0.48, "reach", 0.18)}
      {ring(front, layer.cursor!.color, 0.5, 0.54, "cursor", 0.19)}
      <mesh position={[run.x * TILE, 0.2, run.z * TILE]} rotation={[-Math.PI / 2, 0, (run.facing ?? 0) * (Math.PI / 2)]} renderOrder={4}>
        <coneGeometry args={[TILE * 0.16, TILE * 0.3, 3]} />
        <meshBasicMaterial color={layer.facing!.color} toneMapped={false} />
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
