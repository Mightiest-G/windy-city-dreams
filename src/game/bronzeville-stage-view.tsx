// TEST-ONLY viewer for the Bronzeville environment batch. Loaded lazily by src/routes/bronzeville.tsx on localhost only.
// Plain three.js (no game store, no save, no city code): loads one set's pooled library GLB, lays the selected roots out
// side by side, and writes load time and GPU-resident estimates to window.__bronzeville for the headless measurement.
// Lighting copies the game's daytime city rig (world.tsx: background #9aabba, hemisphere 0.75, ambient 0.32, sun 1.2)
// with three/r3f's default ACES tone mapping, so colours read as they would in the city.
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  ALEX_HEIGHT,
  BRONZEVILLE_GLBS_STAGED,
  ROOTS,
  SET_BYTES,
  SET_URL,
  STATION_GROUPS,
  layoutRow,
  parseStage,
  type StageQuery,
} from "./bronzeville-stage";
import { assetUrl } from "./asset-url";

declare global {
  interface Window {
    __bronzeville?: Record<string, unknown>;
  }
}

type Probe = {
  set: string;
  ready: boolean;
  error: string | null;
  bytes: number;
  /** Network (fetch + body), GLB parse incl. image decode, then first draw incl. GPU upload; firstFrameMs is the sum. */
  fetchMs: number;
  parseMs: number;
  uploadFrameMs: number;
  fetchParseMs: number;
  firstFrameMs: number;
  roots: string[];
  missingRoots: string[];
  glTextures: number;
  glGeometries: number;
  uniqueImages: number;
  maxTexturePx: number;
  textureMiB: number;
  geometryMiB: number;
  framebufferMiB: number;
  totalMiB: number;
  drawCalls: number;
  triangles: number;
  meshes: number;
  sharedClones: boolean;
};

const MIB = 1024 * 1024;

/** GPU-resident estimate for what is in the scene: unique texture sources (RGBA8, + 1/3 when mipmapped), unique geometry buffers. */
function residency(root: THREE.Object3D) {
  const sources = new Map<string, { w: number; h: number; mip: boolean }>();
  const geoms = new Set<THREE.BufferGeometry>();
  let meshes = 0;
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    meshes += 1;
    geoms.add(m.geometry);
    for (const mat of Array.isArray(m.material) ? m.material : [m.material]) {
      for (const v of Object.values(mat as unknown as Record<string, unknown>)) {
        const t = v as THREE.Texture | null;
        if (!t || typeof t !== "object" || !(t as { isTexture?: boolean }).isTexture) continue;
        const img = t.image as { width?: number; height?: number } | undefined;
        const w = img?.width ?? 0;
        const h = img?.height ?? 0;
        const mip =
          t.generateMipmaps &&
          t.minFilter !== THREE.LinearFilter &&
          t.minFilter !== THREE.NearestFilter;
        sources.set(t.source.uuid, { w, h, mip });
      }
    }
  });
  let tex = 0;
  let maxPx = 0;
  for (const s of sources.values()) {
    tex += s.w * s.h * 4 * (s.mip ? 4 / 3 : 1);
    maxPx = Math.max(maxPx, s.w, s.h);
  }
  let geo = 0;
  for (const g of geoms) {
    for (const a of Object.values(g.attributes))
      geo += (a as THREE.BufferAttribute).array.byteLength;
    if (g.index) geo += g.index.array.byteLength;
  }
  return { images: sources.size, tex, geo, maxPx, meshes };
}

function findRoot(scene: THREE.Object3D, id: string): THREE.Object3D | null {
  return scene.children.find((c) => c.userData?.asset_id === id) ?? null;
}

/** Same textures before and after clone(true): the pooled path must not duplicate maps. */
function clonesShare(a: THREE.Object3D, b: THREE.Object3D): boolean {
  const maps = (o: THREE.Object3D) => {
    const out: THREE.Texture[] = [];
    o.traverse((x) => {
      const m = x as THREE.Mesh;
      if (!m.isMesh) return;
      for (const mat of Array.isArray(m.material) ? m.material : [m.material]) {
        const map = (mat as THREE.MeshStandardMaterial).map;
        if (map) out.push(map);
      }
    });
    return out;
  };
  const x = maps(a);
  const y = maps(b);
  return x.length === y.length && x.every((t, i) => t === y[i]);
}

function scalePost(): THREE.Object3D {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: "#7c8794", roughness: 0.8 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, ALEX_HEIGHT - 0.44, 4, 12), mat);
  body.position.y = ALEX_HEIGHT / 2;
  g.add(body);
  g.name = "alex-scale-post";
  return g;
}

/** Builds the staged group for a set. Returns placed root names and any asked-for root the library lacks. */
function stage(s: StageQuery, scene: THREE.Group) {
  const out = new THREE.Group();
  const placed: string[] = [];
  const missing: string[] = [];
  let share = true;
  if (s.set === "street") {
    out.add(scene);
    scene.children.forEach((c) => placed.push(String(c.userData?.asset_id ?? c.name)));
    const post = scalePost();
    post.position.set(4.2, 0.15, 13.5);
    out.add(post);
    return { out, placed, missing, share };
  }
  const units: { name: string; obj: THREE.Object3D }[] = [];
  if (s.set === "stations") {
    for (const [name, ids] of Object.entries(STATION_GROUPS)) {
      const g = new THREE.Group();
      g.name = name;
      for (const id of ids) {
        const r = findRoot(scene, id);
        if (!r) missing.push(id);
        else {
          const c = r.clone(true);
          share &&= clonesShare(r, c);
          g.add(c);
          placed.push(id);
        }
      }
      units.push({ name, obj: g });
    }
  } else {
    for (const id of ROOTS[s.set]) {
      const r = findRoot(scene, id);
      if (!r) {
        missing.push(id);
        continue;
      }
      const c = r.clone(true);
      share &&= clonesShare(r, c);
      placed.push(id);
      units.push({ name: id, obj: c });
    }
  }
  const boxes = units.map((u) => new THREE.Box3().setFromObject(u.obj));
  const sizes = boxes.map((b) => ({ x: b.max.x - b.min.x, z: b.max.z - b.min.z }));
  const perRow = s.set === "stations" ? 2 : 8;
  const gap = s.set === "stations" ? 30 : s.set === "kit" ? 3 : 2.5;
  const slots = layoutRow(sizes, perRow, gap);
  units.forEach((u, i) => {
    const b = boxes[i];
    const wrap = new THREE.Group();
    wrap.name = `slot:${u.name}`;
    wrap.add(u.obj);
    // Box centre onto the slot; keep authored heights (roads at 0, stations' elevated decks where they were authored).
    wrap.position.set(
      slots[i].x - (b.min.x + b.max.x) / 2,
      0,
      slots[i].z - (b.min.z + b.max.z) / 2,
    );
    wrap.userData.slot = u.name;
    out.add(wrap);
    if (s.set === "facades") {
      const post = scalePost();
      post.position.set(slots[i].x + sizes[i].x / 2 - 0.4, 0, b.max.z + wrap.position.z + 1.2);
      out.add(post);
    }
  });
  if (s.set !== "facades") {
    const post = scalePost();
    const all = new THREE.Box3().setFromObject(out);
    post.position.set(all.min.x - 2, 0, all.max.z - 2);
    out.add(post);
  }
  return { out, placed, missing, share };
}

function frame(
  cam: THREE.PerspectiveCamera,
  controls: OrbitControls,
  target: THREE.Object3D,
  s: StageQuery,
) {
  if (s.cam) {
    const [x, y, z, tx, ty, tz] = s.cam;
    cam.position.set(x, y, z);
    cam.near = 0.05;
    cam.far = 2000;
    cam.updateProjectionMatrix();
    controls.target.set(tx, ty, tz);
    controls.update();
    return;
  }
  const box = new THREE.Box3().setFromObject(target);
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  const r = Math.max(sphere.radius, 1.5);
  const d = (r / Math.sin(THREE.MathUtils.degToRad(cam.fov / 2))) * 0.62 * s.dist;
  const yaw = THREE.MathUtils.degToRad(s.yaw);
  const pitch = THREE.MathUtils.degToRad(s.pitch);
  const c = sphere.center;
  cam.position.set(
    c.x + d * Math.cos(pitch) * Math.sin(yaw),
    c.y + d * Math.sin(pitch),
    c.z + d * Math.cos(pitch) * Math.cos(yaw),
  );
  cam.near = Math.max(0.05, d / 2000);
  cam.far = d * 6 + r * 4;
  cam.updateProjectionMatrix();
  controls.target.copy(c);
  controls.update();
}

export function BronzevilleStageView() {
  const host = useRef<HTMLDivElement>(null);
  const [probe, setProbe] = useState<Probe | null>(null);
  const [q, setQ] = useState<StageQuery | null>(null);
  useEffect(() => {
    const s = parseStage(window.location.search);
    setQ(s);
    const el = host.current;
    if (!el) return;
    const t0 = performance.now();
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(1);
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#9aabba");
    scene.add(new THREE.HemisphereLight("#f3eadc", "#3a2a24", 0.75));
    scene.add(new THREE.AmbientLight("#ffffff", 0.32));
    const sun = new THREE.DirectionalLight("#ffffff", 1.2);
    sun.position.set(18, 24, 10);
    scene.add(sun);
    const cam = new THREE.PerspectiveCamera(46, el.clientWidth / el.clientHeight, 0.1, 2000);
    const controls = new OrbitControls(cam, renderer.domElement);
    let raf = 0;
    let alive = true;
    const tick = () => {
      if (!alive) return;
      controls.update();
      renderer.render(scene, cam);
      raf = requestAnimationFrame(tick);
    };
    const base: Probe = {
      set: s.set,
      ready: false,
      error: null,
      bytes: SET_BYTES[s.set],
      fetchMs: 0,
      parseMs: 0,
      uploadFrameMs: 0,
      fetchParseMs: 0,
      firstFrameMs: 0,
      roots: [],
      missingRoots: [],
      glTextures: 0,
      glGeometries: 0,
      uniqueImages: 0,
      maxTexturePx: 0,
      textureMiB: 0,
      geometryMiB: 0,
      framebufferMiB: 0,
      totalMiB: 0,
      drawCalls: 0,
      triangles: 0,
      meshes: 0,
      sharedClones: true,
    };
    window.__bronzeville = { ...base };
    if (!BRONZEVILLE_GLBS_STAGED) {
      // Staging guard (bronzeville-stage.ts): no request, clear note instead.
      const p = {
        ...base,
        error:
          "staging: library GLB not uploaded yet (Assets Dev batch) — nothing is broken in the game",
      };
      window.__bronzeville = p;
      setProbe(p);
      tick();
      const onResize0 = () => {
        renderer.setSize(el.clientWidth, el.clientHeight);
        cam.aspect = el.clientWidth / el.clientHeight;
        cam.updateProjectionMatrix();
      };
      window.addEventListener("resize", onResize0);
      return () => {
        alive = false;
        cancelAnimationFrame(raf);
        window.removeEventListener("resize", onResize0);
        controls.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    }
    let tFetched = 0;
    fetch(assetUrl(SET_URL[s.set]))
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.arrayBuffer();
      })
      .then((buf) => {
        tFetched = performance.now() - t0;
        return new GLTFLoader().parseAsync(buf, assetUrl(SET_URL[s.set]).replace(/[^/]+$/, ""));
      })
      .then((gltf) => {
        if (!alive) return;
        const tParsed = performance.now() - t0;
        const { out, placed, missing, share } = stage(s, gltf.scene);
        scene.add(out);
        const focus = s.focus
          ? (out.getObjectByProperty("name", `slot:${s.focus}`) ??
            out.children.find((c) => c.userData.slot === s.focus))
          : null;
        if (focus && s.solo)
          for (const c of out.children) c.visible = c === focus || c.name === "alex-scale-post";
        frame(cam, controls, focus ?? out, s);
        renderer.render(scene, cam);
        // Force the upload + draw to finish before stopping the clock.
        const gl = renderer.getContext();
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
        const tFrame = performance.now() - t0;
        const res = residency(out);
        const w = renderer.domElement.width;
        const h = renderer.domElement.height;
        // Default framebuffer: colour + depth/stencil, x4 MSAA samples, + resolved colour (preserveDrawingBuffer).
        const fb = w * h * (4 + 4) * 4 + w * h * 4;
        const p: Probe = {
          ...base,
          ready: true,
          fetchMs: Math.round(tFetched),
          parseMs: Math.round(tParsed - tFetched),
          uploadFrameMs: Math.round(tFrame - tParsed),
          fetchParseMs: Math.round(tParsed),
          firstFrameMs: Math.round(tFrame),
          roots: placed,
          missingRoots: missing,
          glTextures: renderer.info.memory.textures,
          glGeometries: renderer.info.memory.geometries,
          uniqueImages: res.images,
          maxTexturePx: res.maxPx,
          textureMiB: +(res.tex / MIB).toFixed(2),
          geometryMiB: +(res.geo / MIB).toFixed(2),
          framebufferMiB: +(fb / MIB).toFixed(2),
          totalMiB: +((res.tex + res.geo + fb) / MIB).toFixed(2),
          drawCalls: renderer.info.render.calls,
          triangles: renderer.info.render.triangles,
          meshes: res.meshes,
          sharedClones: share,
        };
        window.__bronzeville = p;
        (window.__bronzeville as Record<string, unknown>).slots = out.children
          .filter((c) => c.userData.slot)
          .map((c) => {
            const b = new THREE.Box3().setFromObject(c);
            return {
              id: c.userData.slot,
              min: b.min.toArray().map((v) => +v.toFixed(2)),
              max: b.max.toArray().map((v) => +v.toFixed(2)),
            };
          });
        setProbe(p);
        tick();
      })
      .catch((e: unknown) => {
        const p = { ...base, error: String(e) };
        window.__bronzeville = p;
        setProbe(p);
      });
    const onResize = () => {
      renderer.setSize(el.clientWidth, el.clientHeight);
      cam.aspect = el.clientWidth / el.clientHeight;
      cam.updateProjectionMatrix();
    };
    window.addEventListener("resize", onResize);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      controls.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);
  return (
    <div
      className="relative h-dvh w-full overflow-hidden bg-black text-white"
      data-bronzeville={probe?.ready ? "ready" : probe?.error ? "error" : "loading"}
    >
      <div ref={host} className="absolute inset-0" />
      {q?.hud !== false && (
        <div className="pointer-events-none absolute bottom-1 left-2 text-sm leading-tight text-white/80 [text-shadow:0_1px_2px_#000]">
          TEST-ONLY staging &middot; Bronzeville batch &middot; set {q?.set}
          {q?.focus ? ` / ${q.focus}` : ""} &middot; not in the game &middot; grey post = Alex{" "}
          {ALEX_HEIGHT} m
          {probe?.ready &&
            ` · ${(probe.bytes / 1e6).toFixed(1)} MB · ${probe.firstFrameMs} ms · tex ${probe.textureMiB} MiB · ${probe.drawCalls} draws`}
          {probe?.error && ` · ${probe.error}`}
        </div>
      )}
    </div>
  );
}
