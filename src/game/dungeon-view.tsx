import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { TILE, driverColor, floorOf, frontTile, wallTiles } from "./dungeon";
import { useGame } from "./store";
import type { DungeonId } from "./types";
import { TILE_LAYERS, cornerBracketSegments, crossHatchSegments, dotGridPoints, facingMarker, hatchSegments, type Seg } from "./grid-ui";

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
  // Tile overlays (§5.1): each layer has its own pattern + edge shape, two-tone (colour + ink keyline).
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
  // Enemy sight: tiles a foe can see (Manhattan 3), walls block the line.
  const sight = new Map<string, { x: number; z: number }>();
  for (const e of foes) {
    const at = run.positions?.[e.id] ?? e;
    for (let dz = -3; dz <= 3; dz += 1) for (let dx = -3; dx <= 3; dx += 1) {
      if (Math.abs(dx) + Math.abs(dz) > 3 || (dx === 0 && dz === 0)) continue;
      const x = at.x + dx, z = at.z + dz;
      if (!openAt(x, z)) continue;
      let blocked = false;
      const steps = Math.max(Math.abs(dx), Math.abs(dz));
      for (let i = 1; i < steps; i += 1) {
        if (!openAt(Math.round(at.x + (dx * i) / steps), Math.round(at.z + (dz * i) / steps))) { blocked = true; break; }
      }
      if (!blocked) sight.set(`${x},${z}`, { x, z });
    }
  }
  const sightTiles = [...sight.values()];
  const segMesh = (t: { x: number; z: number }, seg: Seg, color: string, width: number, key: string, y: number) => {
    const dx = seg.x2 - seg.x1, dz = seg.z2 - seg.z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.01) return null;
    return (
      <mesh key={key} position={[(t.x + (seg.x1 + seg.x2) / 2) * TILE, y, (t.z + (seg.z1 + seg.z2) / 2) * TILE]}
        rotation={[0, -Math.atan2(dz, dx), 0]} renderOrder={3}>
        <boxGeometry args={[len * TILE, 0.02, width]} />
        <meshBasicMaterial color={color} transparent opacity={0.95} toneMapped={false} />
      </mesh>
    );
  };
  const frame = (half: number): Seg[] => [
    { x1: -half, z1: -half, x2: half, z2: -half }, { x1: half, z1: -half, x2: half, z2: half },
    { x1: half, z1: half, x2: -half, z2: half }, { x1: -half, z1: half, x2: -half, z2: -half },
  ];
  const layerSegs = (t: { x: number; z: number }, segs: Seg[], color: string, keyline: string, width: number, key: string, y: number) => [
    ...segs.map((seg, i) => segMesh(t, seg, keyline, width * 1.9, `${key}-k-${i}`, y)),
    ...segs.map((seg, i) => segMesh(t, seg, color, width, `${key}-${i}`, y + 0.01)),
  ];
  return (
    <group>
      {/* Sight: sparse dot grid + dotted edge (paper) */}
      {sightTiles.flatMap((t) => dotGridPoints().map((d, i) => (
        <mesh key={`sight-dot-${t.x}-${t.z}-${i}`} position={[(t.x + d.x) * TILE, 0.1, (t.z + d.z) * TILE]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={3}>
          <circleGeometry args={[TILE * 0.045, 8]} />
          <meshBasicMaterial color={layer.sight!.color} transparent opacity={0.8} toneMapped={false} />
        </mesh>
      )))}
      {sightTiles.flatMap((t) => [-0.42, -0.14, 0.14, 0.42].flatMap((o, i) => [
        { x: o, z: -0.46 }, { x: o, z: 0.46 }, { x: -0.46, z: o }, { x: 0.46, z: o },
      ].map((d, j) => (
        <mesh key={`sight-edge-${t.x}-${t.z}-${i}-${j}`} position={[(t.x + d.x) * TILE, 0.11, (t.z + d.z) * TILE]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={3}>
          <circleGeometry args={[TILE * 0.05, 8]} />
          <meshBasicMaterial color={layer.sight!.color} toneMapped={false} />
        </mesh>
      ))))}
      {/* Move range: centre dot + solid edge (de) */}
      {moveTiles.map((t) => (
        <mesh key={`move-dot-${t.x}-${t.z}`} position={[t.x * TILE, 0.13, t.z * TILE]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={3}>
          <circleGeometry args={[TILE * 0.09, 12]} />
          <meshBasicMaterial color={layer.move!.color} toneMapped={false} />
        </mesh>
      ))}
      {moveTiles.flatMap((t) => layerSegs(t, frame(0.44), layer.move!.color, layer.move!.keyline, 0.045, `move-edge-${t.x}-${t.z}`, 0.12))}
      {/* Danger: cross-hatch (X) + double edge (brick-hi) */}
      {[...danger.values()].flatMap((t) => layerSegs(t, crossHatchSegments(), layer.danger!.color, layer.danger!.keyline, 0.035, `danger-x-${t.x}-${t.z}`, 0.15))}
      {[...danger.values()].flatMap((t) => layerSegs(t, [...frame(0.47), ...frame(0.4)], layer.danger!.color, layer.danger!.keyline, 0.03, `danger-edge-${t.x}-${t.z}`, 0.16))}
      {/* Reach: 45-degree hatch + solid edge (amber) on the faced tile */}
      {layerSegs(front, hatchSegments(), layer.reach!.color, layer.reach!.keyline, 0.04, "reach-hatch", 0.18)}
      {layerSegs(front, frame(0.48), layer.reach!.color, layer.reach!.keyline, 0.05, "reach-edge", 0.19)}
      {/* Cursor: four corner brackets (paper + ink keyline) */}
      {layerSegs(front, cornerBracketSegments(), layer.cursor!.color, layer.cursor!.keyline, 0.06, "cursor-brackets", 0.21)}
      {/* Facing (task 104, §5.1): chevron ON the faced tile when it is open; edge badge
          (disc + arrowhead) instead when a foe stands there; nothing against a wall. */}
      {facingMarker(front)?.kind === "chevron" && (
        <mesh position={[front.x * TILE, 0.2, front.z * TILE]} rotation={[-Math.PI / 2, 0, (run.facing ?? 0) * (Math.PI / 2)]} renderOrder={4}>
          <coneGeometry args={[TILE * 0.16, TILE * 0.3, 3]} />
          <meshBasicMaterial color={layer.facing!.color} toneMapped={false} />
        </mesh>
      )}
      {facingMarker(front)?.kind === "badge" && (
        <group position={[((run.x + front.x) / 2) * TILE, 0.24, ((run.z + front.z) / 2) * TILE]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} renderOrder={5}>
            <circleGeometry args={[TILE * 0.17, 20]} />
            <meshBasicMaterial color="#141820" toneMapped={false} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, (run.facing ?? 0) * (Math.PI / 2)]} position={[0, 0.01, 0]} renderOrder={6}>
            <coneGeometry args={[TILE * 0.1, TILE * 0.2, 3]} />
            <meshBasicMaterial color="#e8765f" toneMapped={false} />
          </mesh>
        </group>
      )}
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
