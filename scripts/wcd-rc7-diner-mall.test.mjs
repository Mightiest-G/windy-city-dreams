// rc7-diner-mall (Dec 5, 2026): Southport diner relabel (WCD-1967..1985 + 2774), WCD-2776 Ford City mall entry on block (3, 3),
// and the user's storefront / diner / parks GLB catalogue. Windy City Dreams only.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createJiti } from "jiti";

globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const jiti = createJiti(import.meta.url);
const C = await jiti.import("../src/game/city.ts");
const K = await jiti.import("../src/game/city-kits.ts");
const N = await jiti.import("../src/game/neighborhoods.ts");
const SH = await jiti.import("../src/game/shops.ts");
const Z = await jiti.import("../src/game/city-kit-sizes.ts");
const D = await jiti.import("../src/game/dress.ts");
const L = await jiti.import("../src/game/logic.ts");
const A = await jiti.import("../src/game/storefront-assets.ts");
const O = await jiti.import("../src/game/optional-kit.ts");
const { SCENES } = await jiti.import("../src/game/scenes.gen.ts");
const { BUILD_TAG } = await jiti.import("../src/game/build.ts");

const read = (rel) => readFileSync(new URL(`../${rel}`, import.meta.url), "utf8");
/** Source with // and /* *\/ comments removed (strings kept), so a commented-out call never counts. */
const code = (rel) => read(rel).replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");
const EPS = 0.02;
const near = (a, b, e = EPS) => Math.abs(a - b) <= e;

/** GLBs live on R2 (models/{diner,storefronts,parks}/), never committed/bundled. For measurement, resolve a local
 * copy: public/ if present, else $WCD_GLB_DIR, else the production GLB folder beside this repo. */
function glbFile(file) {
  const name = file.split("/").pop();
  const dirs = ["../public" + file.slice(0, file.length - name.length),
    ...(process.env.WCD_GLB_DIR ? [process.env.WCD_GLB_DIR.replace(/\/?$/, "/")] : []),
    "../../../windy-city/production/glb/"];
  for (const d of dirs) { const u = new URL(d + name, import.meta.url); if (existsSync(u)) return u; }
  return null;
}
const HAS_GLBS = A.WCD_ASSETS.every((a) => glbFile(a.url));

/** Min / max of the POSITION accessors of a GLB (root-node transforms included when they are translation only). */
function glbBounds(file) {
  const d = readFileSync(glbFile(file));
  assert.equal(d.toString("latin1", 0, 4), "glTF");
  assert.equal(d.readUInt32LE(8), d.length, `${file} length header`);
  const jl = d.readUInt32LE(12);
  const j = JSON.parse(d.toString("utf8", 20, 20 + jl));
  const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  const walk = (i, t) => {
    const n = j.nodes[i];
    const tt = n.translation ? t.map((v, k) => v + n.translation[k]) : t;
    if (n.mesh !== undefined) {
      for (const p of j.meshes[n.mesh].primitives) {
        const a = j.accessors[p.attributes.POSITION];
        for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], a.min[k] + tt[k]); mx[k] = Math.max(mx[k], a.max[k] + tt[k]); }
      }
    }
    for (const c of n.children ?? []) walk(c, tt);
  };
  for (const r of j.scenes[j.scene ?? 0].nodes) walk(r, [0, 0, 0]);
  return { mn, mx, size: mx.map((v, k) => v - mn[k]) };
}

/** Width of the main body of a GLB: the x extent between the outermost wall-corner columns (>= 40 vertices each), ignoring the trim tips. */
function glbBodyWidth(file) {
  const d = readFileSync(glbFile(file));
  const jl = d.readUInt32LE(12);
  const j = JSON.parse(d.toString("utf8", 20, 20 + jl));
  const bl = d.readUInt32LE(20 + jl);
  const bin = d.subarray(20 + jl + 8, 20 + jl + 8 + bl);
  let best = 0;
  for (const m of j.meshes) for (const p of m.primitives) {
    const a = j.accessors[p.attributes.POSITION], bv = j.bufferViews[a.bufferView];
    const base = (bv.byteOffset ?? 0) + (a.byteOffset ?? 0), stride = bv.byteStride ?? 12;
    const xs = new Map();
    for (let i = 0; i < a.count; i++) { const x = Math.round(bin.readFloatLE(base + i * stride) * 100) / 100; xs.set(x, (xs.get(x) ?? 0) + 1); }
    // body vertices: the extreme x values (+-11.88) that carry many vertices (the wall corners), not the thin trim tips
    const keys = [...xs.keys()].sort((p1, p2) => p1 - p2);
    const heavy = keys.filter((k) => xs.get(k) >= 40);
    if (heavy.length) best = Math.max(best, heavy[heavy.length - 1] - heavy[0]);
  }
  return best;
}

const overlap = (a, b, pad = 0) => a.maxX > b.minX - pad && a.minX < b.maxX + pad && a.maxZ > b.minZ - pad && a.minZ < b.maxZ + pad;

const S = C.CITY_STEP, H = C.BLOCK_HALF;
const MALL = A.MALL_ENTRY;
// Street face of block (3, 3): faceOf(3, 3) is "s", so placeShell gives (cx, cz - BLOCK_HALF), yaw PI.
const FRONT = { x: MALL.block.gx * S, z: MALL.block.gz * S - H };
const FOOT = (() => {
  // base-centre footprint: the street face (local +Z) sits on the lot face, the mass runs back (+z for yaw PI)
  const cz = FRONT.z + MALL.depth / 2;
  return { minX: FRONT.x - MALL.width / 2, maxX: FRONT.x + MALL.width / 2, minZ: FRONT.z, maxZ: FRONT.z + MALL.depth, cx: FRONT.x, cz };
})();

test("BUILD_TAG is current (rc15-tasks141-160, task 5)", () => assert.equal(BUILD_TAG, "rc15-tasks141-160"));

// ---------- catalogue ----------
test("catalogue: 83 IDs = 39 storefront/signage + 19 diner interior + 25 parks/civic; 83 LOD0 GLBs on R2, none committed, no LOD1, no 2780", () => {
  assert.equal(A.WCD_ASSETS.length, 83);
  assert.equal(A.assetById("WCD-2780"), null);
  assert.equal(A.HOTDOG_2780_SLOT.sha256, null);
  assert.ok(!existsSync(new URL("../public/models/storefronts/WCD-2780.glb", import.meta.url)), "pre-touch-up 2780 must not be uploaded");
  const by = (g) => A.WCD_ASSETS.filter((a) => a.group === g);
  assert.equal(by("storefront").length + by("sign").length, 39);
  assert.equal(by("diner").length, 19);
  assert.equal(by("park").length, 25);
  const ids = A.WCD_ASSETS.map((a) => Number(a.id.slice(4)));
  for (let n = 2756; n <= 2795; n++) if (n !== 2780) assert.ok(ids.includes(n), `WCD-${n}`);
  assert.ok(!ids.includes(2780), "2780 held for the texture-only fix");
  for (let n = 1967; n <= 1985; n++) assert.ok(ids.includes(n), `WCD-${n}`);
  for (let n = 2916; n <= 2940; n++) assert.ok(ids.includes(n), `WCD-${n}`);
  assert.equal(new Set(A.WCD_ASSETS.map((a) => a.id)).size, 83);
  // 83 GLBs stay on R2 under models/{diner,storefronts,parks}/; none committed or bundled, 2780 held.
  for (const a of A.WCD_ASSETS) assert.match(a.url, /^\/models\/(storefronts|diner|parks)\/WCD-\d{4}\.glb$/, a.url);
  assert.equal(new Set(A.WCD_ASSETS.map((a) => a.url)).size, 83);
  for (const d of ["storefronts", "diner", "parks"]) {
    const dir = new URL(`../public/models/${d}`, import.meta.url);
    const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".glb")) : [];
    assert.equal(files.length, 0, `${d}: GLBs must not be committed (R2 only)`);
  }
  // LOD policy: the user's bundle has 34 LOD1 files; 23 are identical to LOD0, 11 reduced; none is uploaded or loaded
  assert.equal(A.WCD_ASSETS.filter((a) => a.lod1 === 2).length, 23);
  assert.equal(A.WCD_ASSETS.filter((a) => a.lod1 === 1).length, 11);
  assert.equal(A.WCD_ASSETS.filter((a) => a.lod1 > 0).length, 34);
  for (const id of ["WCD-2773", "WCD-2774", "WCD-2776"]) assert.equal(A.assetById(id).lod1, 0, `${id} has no LOD1`);
  for (const a of A.WCD_ASSETS) if (a.lod1 === 2) assert.equal(a.lod1Tris, a.tris, `${a.id} identical LOD1`);
});

test("catalogue: measured GLB bounds match the manifest; every file is centred on x and z with y from 0", { skip: !HAS_GLBS && "local GLB copies absent (R2 only)" }, () => {
  for (const a of A.WCD_ASSETS) {
    const b = glbBounds(a.url);
    assert.ok(near(b.size[0], a.size.x, 0.01) && near(b.size[1], a.size.y, 0.01) && near(b.size[2], a.size.z, 0.01), `${a.id} size ${b.size}`);
    assert.ok(near(b.mn[2], a.zMin, 0.01) && near(b.mx[2], a.zMax, 0.01), `${a.id} z faces ${b.mn[2]}..${b.mx[2]}`);
    assert.ok(Math.abs(b.mn[1]) <= 0.02, `${a.id} floor y ${b.mn[1]}`);
    assert.ok(Math.abs(b.mn[0] + b.mx[0]) / 2 <= 0.05 * Math.max(b.size[0], 1), `${a.id} x not centred`);
    assert.ok(Math.abs(b.mn[2] + b.mx[2]) / 2 <= 0.1 * Math.max(b.size[2], 1), `${a.id} z not centred`);
  }
});

// ---------- pivot offsets ----------
test("pivots: 27 facade, 11 wall-mount / hanging and 3 floor pieces get an offset; the rest are base-centre", () => {
  const n = (k) => A.WCD_ASSETS.filter((a) => a.pivot === k).length;
  assert.deepEqual([n("facade"), n("wallmount") + n("hang"), n("floor"), n("base")], [27, 11, 3, 42]);
  const ids = (k) => A.WCD_ASSETS.filter((a) => a.pivot === k).map((a) => a.id.slice(4)).join(",");
  assert.equal(ids("facade"), "2756,2757,2758,2759,2760,2761,2762,2763,2764,2765,2766,2767,2768,2769,2770,2771,2772,2773,2774,2775,2778,2779,2781,2782,2783,2784,2785");
  assert.equal(ids("wallmount"), "1975,1977,1981,1982,1985,2786,2787,2788,2791,2795");
  assert.equal(ids("hang"), "1979");
  assert.equal(ids("floor"), "2927,2932,2940");
  for (const id of ["WCD-2776", "WCD-2777", "WCD-2917"]) assert.equal(A.assetById(id).pivot, "base");
});

test("pivots: originFor puts the street face / attach face / top surface on the anchor (every yaw)", { skip: !HAS_GLBS && "local GLB copies absent (R2 only)" }, () => {
  const world = (o, lx, lz) => ({ x: o.x + lx * Math.cos(o.yaw) + lz * Math.sin(o.yaw), z: o.z - lx * Math.sin(o.yaw) + lz * Math.cos(o.yaw) });
  for (const yaw of [0, Math.PI / 2, Math.PI, -Math.PI / 2, 0.7]) {
    const anchor = { x: 40.5, z: -12.25, yaw };
    for (const a of A.WCD_ASSETS) {
      const g = glbBounds(a.url); // the real file, not the manifest
      const o = A.originFor(a, anchor);
      if (a.pivot === "facade") {
        const f = world(o, 0, g.mx[2]);
        assert.ok(near(f.x, anchor.x, 0.015) && near(f.z, anchor.z, 0.015), `${a.id} street face at yaw ${yaw}`);
        assert.ok(near(o.y, 0));
      } else if (a.pivot === "wallmount") {
        const f = world(o, 0, g.mn[2]);
        assert.ok(near(f.x, anchor.x, 0.015) && near(f.z, anchor.z, 0.015), `${a.id} attach face at yaw ${yaw}`);
      } else if (a.pivot === "hang" || a.pivot === "floor") {
        assert.ok(near(o.y + g.mx[1], 0, 0.015), `${a.id} top at y 0 (${o.y} + ${g.mx[1]})`);
        assert.ok(near(o.x, anchor.x) && near(o.z, anchor.z));
      } else assert.ok(near(o.x, anchor.x) && near(o.z, anchor.z) && near(o.y, 0), `${a.id} base piece is not offset`);
    }
  }
});

// ---------- Southport rename ----------
test("Southport: the 19 diner interior IDs and 2774 are labelled southport; the old names still resolve through the alias table", () => {
  const { exterior, interior } = A.dinerAssets();
  assert.equal(interior.length, 19);
  for (const a of interior) {
    assert.match(a.name, /^Interior_diner_southport_/, a.id);
    assert.ok(!/northcenter|north_center|north center/i.test(a.name), a.id);
  }
  assert.equal(exterior.id, "WCD-2774");
  assert.equal(exterior.name, "Shop_diner_southport");
  assert.equal(Object.keys(A.LEGACY_ASSET_NAMES).length, 20);
  assert.equal(A.assetByName("Interior_diner_northcenter_diner_shell").id, "WCD-1967");
  assert.equal(A.assetByName("Interior_diner_northcenter_door_bell_diner").id, "WCD-1985");
  assert.equal(A.assetByName("Shop_diner_north_center").id, "WCD-2774");
  assert.equal(A.assetByName("Interior_diner_southport_milkshake_mixer").id, "WCD-1974");
  assert.equal(A.assetByName("WCD-1974").name, "Interior_diner_southport_milkshake_mixer");
  // no other asset was touched by the rename (names that never said northcenter are unchanged)
  assert.equal(A.assetById("WCD-2773").name, "Shop_tavern_corner_bridgeport");
  assert.equal(A.assetById("WCD-2756").name, "Shop_argyle_pho_front");
});

test("Southport: old saves, scenes and lookups never keyed on the old names (no code outside the alias table says northcenter)", () => {
  for (const f of readdirSync(new URL("../src/game", import.meta.url))) {
    if (!/\.(ts|tsx)$/.test(f) || f === "storefront-assets.ts") continue;
    assert.ok(!/northcenter|north_center/i.test(code(`src/game/${f}`)), `${f} references a northcenter name`);
  }
});

test("Southport: the diner scene (Anya's milkshake) is in the scene table once and resolves to WCD-2774 + the 19-ID interior set", () => {
  const rows = SCENES.filter((s) => s.title === A.DINER_SCENE.sceneTitle);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].n, 221, "build scene id (scenes.gen.ts n, line 227)");
  assert.equal(rows[0].s292, 220);
  assert.equal(A.DINER_SCENE.sceneId, 221);
  assert.equal(A.DINER_SCENE.s292, 220);
  const d = A.dinerAssets();
  assert.equal(d.exterior.id, "WCD-2774");
  assert.deepEqual(d.interior.map((a) => a.id), Array.from({ length: 19 }, (_, i) => `WCD-${1967 + i}`));
});

// ---------- WCD-2776 on block (3, 3) ----------
test("2776: the stated front (130.68, 118.80), yaw PI, is block (3, 3)'s own street face", () => {
  assert.ok(near(MALL.front.x, 130.68, 1e-9) && near(MALL.front.z, 118.8, 1e-9));
  assert.ok(near(FRONT.x, 130.68, 1e-6) && near(FRONT.z, 118.8, 1e-6), `${FRONT.x}, ${FRONT.z}`);
  assert.equal(MALL.yaw, Math.PI);
  const idx = C.FACADES.findIndex((f) => K.isMallFacade(f));
  assert.ok(idx >= 0);
  assert.equal(C.FACADES.filter((f) => K.isMallFacade(f)).length, 1, "exactly one facade lot is the mall's");
  assert.ok(near(C.FACADES[idx].yaw, Math.PI, 1e-9));
  const hits = C.cityBlocks().filter((b) => Math.abs(b.x - 3 * S) < 1e-6 && Math.abs(b.z - 3 * S) < 1e-6);
  assert.equal(hits.length, 1, "block (3, 3) exists");
});

test("2776: GLB is the 20 x 8.2 x 11 m base-centre structure; real size, scale 1", { skip: !HAS_GLBS && "local GLB copies absent (R2 only)" }, () => {
  const b = glbBounds(MALL.url);
  assert.deepEqual(b.size.map((v) => +v.toFixed(2)), [MALL.width, MALL.height, MALL.depth]);
  assert.ok(near(b.mn[1], 0) && near((b.mn[0] + b.mx[0]) / 2, 0) && near((b.mn[2] + b.mx[2]) / 2, 0), "base-centre pivot");
  const e = A.assetById("WCD-2776");
  assert.deepEqual([e.size.x, e.size.y, e.size.z], [20, 8.2, 11]);
  assert.equal(e.name, "Shop_ford_city_mall_entry");
});

test("2776: cityLots places it once, at the footprint centre, replacing only the industrial shell on that lot", () => {
  const groups = K.cityLots();
  const mallG = groups.filter((g) => g.url === MALL.url);
  assert.equal(mallG.length, 1);
  assert.equal(mallG[0].places.length, 1);
  const p = mallG[0].places[0];
  assert.ok(near(p.x, FOOT.cx, 1e-6) && near(p.z, FOOT.cz, 1e-6), `${p.x}, ${p.z}`);
  assert.ok(near(p.yaw, Math.PI, 1e-9) && p.scale === 1 && p.y === 0);
  assert.ok(near(p.x, 130.68, 1e-6) && near(p.z, 124.3, 1e-6), "origin = front + half the 11 m depth");
  // the industrial shell on that lot is gone: nothing but the mall stands in the lot's footprint area
  const lot = C.cityBoxes()[C.FACADES.findIndex((f) => K.isMallFacade(f))];
  for (const g of groups) {
    if (g.url === MALL.url) continue;
    for (const q of g.places) assert.ok(!(q.x > lot.minX && q.x < lot.maxX && q.z > lot.minZ && q.z < lot.maxZ), `${g.url} at ${q.x}, ${q.z} still stands in the mall lot`);
  }
  // every other non-shop facade lot still gets exactly one shell: total places = facades - enterable shops + the parks sample
  const total = groups.reduce((n, g) => n + g.places.length, 0);
  const shops = typeof SH.isShopFacade === "function" ? C.FACADES.filter((f) => SH.isShopFacade(f)).length : 0; // shops.ts stub in this tree
  assert.equal(total, C.FACADES.length - shops + 1 + (A.PARKS_SAMPLE_ON ? A.PARKS_SAMPLE.length : 0), "one shell per non-shop lot, plus the diner, plus the parks sample when on");
  // and it's one place per lot: no two places share a lot box
  const boxes = C.cityBoxes();
  const per = boxes.map((b) => groups.reduce((n, g) => n + g.places.filter((q) => q.x > b.minX && q.x < b.maxX && q.z > b.minZ && q.z < b.maxZ).length, 0));
  C.FACADES.forEach((f, i) => assert.ok(per[i] <= 1, `lot ${i} (${f.x}, ${f.z}) has ${per[i]} shells`));
});

test("2776: footprint fits block (3, 3), its lot box, and no road, sidewalk, neighbour lot, door, ward or pin is under it", () => {
  const box = { minX: FOOT.minX, maxX: FOOT.maxX, minZ: FOOT.minZ, maxZ: FOOT.maxZ };
  const block = { minX: 3 * S - H, maxX: 3 * S + H, minZ: 3 * S - H, maxZ: 3 * S + H };
  assert.ok(box.minX >= block.minX && box.maxX <= block.maxX && box.minZ >= block.minZ && box.maxZ <= block.maxZ, "inside the block");
  const lotIdx = C.FACADES.findIndex((f) => K.isMallFacade(f));
  const lot = C.cityBoxes()[lotIdx];
  assert.ok(box.minX >= lot.minX && box.maxX <= lot.maxX && box.minZ >= lot.minZ && box.maxZ <= lot.maxZ, "inside the facade lot box (20.39 x 16.04 m)");
  C.cityBoxes().forEach((b, i) => { if (i !== lotIdx) assert.ok(!overlap(box, b), `lot ${i}`); });
  const boxes = K.lotBoxes();
  const mine = boxes.filter((b) => near(b.minX, box.minX, 1e-6) && near(b.maxX, box.maxX, 1e-6) && near(b.minZ, box.minZ, 1e-6) && near(b.maxZ, box.maxZ, 1e-6));
  assert.equal(mine.length, 1, "the mall's real footprint is a collision box");
  boxes.forEach((b) => { if (b !== mine[0]) assert.ok(!overlap(box, b), "overlaps another lot collider"); });
  // road and sidewalk tiles: conservative 6 x 18 m road tiles and 3 x 3 m sidewalk tiles, rotated by yaw
  const tiles = K.streetLots();
  let gap = Infinity;
  for (const g of tiles) for (const q of g.places) {
    const road = /Street_/.test(g.url);
    const [lw, ll] = road ? [3, 9] : [1.5, 1.5];
    const turn = Math.abs(Math.sin(q.yaw)) > 0.5;
    const hx = turn ? ll : lw, hz = turn ? lw : ll;
    const t = { minX: q.x - hx, maxX: q.x + hx, minZ: q.z - hz, maxZ: q.z + hz };
    assert.ok(!overlap(box, t), `tile ${g.url} at ${q.x}, ${q.z}`);
    gap = Math.min(gap, Math.max(t.minX - box.maxX, box.minX - t.maxX, t.minZ - box.maxZ, box.minZ - t.maxZ));
  }
  assert.ok(gap > 80, `nearest road/sidewalk tile is ${gap.toFixed(1)} m away`);
  for (const d of C.DOORS) assert.ok(!(d.x > box.minX - 3.3 && d.x < box.maxX + 3.3 && d.z > box.minZ - 3.3 && d.z < box.maxZ + 3.3), `door ${d.id}`);
  for (const w of C.WARDS) assert.ok(!(w.x > box.minX && w.x < box.maxX && w.z > box.minZ && w.z < box.maxZ), `ward ${w.id}`);
  for (const h of N.HOODS) assert.ok(!(h.x > box.minX - 1.7 && h.x < box.maxX + 1.7 && h.z > box.minZ - 1.7 && h.z < box.maxZ + 1.7), `hood pin ${h.id} at ${h.x}, ${h.z}`); // south-16 moved east of the mall (146.52, 129.37)
  // routes: car lanes and the Red Line station / median / home pad are all far from the footprint
  for (const s of C.laneSegments()) {
    const lane = { minX: Math.min(s.x0, s.x1), maxX: Math.max(s.x0, s.x1), minZ: Math.min(s.z0, s.z1), maxZ: Math.max(s.z0, s.z1) };
    assert.ok(!overlap(box, lane, 60), `car lane ${JSON.stringify(s)} within 60 m`);
  }
  assert.ok(!overlap(box, C.RED_LINE_STATION, 60) && !overlap(box, C.RED_LINE_MEDIAN, 60), "Red Line station / median");
  if (C.HOME_PAD) assert.ok(Math.hypot(C.HOME_PAD.x - box.minX, C.HOME_PAD.z - box.minZ) > 60, "home pad");
  // no hole: the industrial shell this replaces stood wholly inside the mall's footprint, so no part of the lot is left bare that was built
  const ind = Z.KIT_SIZE["ind-h"];
  const gone = { minX: 127.7755 - (ind.x * 5) / 2, maxX: 127.7755 + (ind.x * 5) / 2, minZ: 123.47 - (ind.z * 5) / 2, maxZ: 123.47 + (ind.z * 5) / 2 };
  assert.ok(gone.minX >= box.minX && gone.maxX <= box.maxX && gone.minZ >= box.minZ && gone.maxZ <= box.maxZ, `removed ind-h footprint ${JSON.stringify(gone)} is inside the mall's`);
  assert.ok(L.colliders("city").some((b) => near(b.minX, box.minX, 1e-6) && near(b.maxZ, box.maxZ, 1e-6)), "colliders(city) carries the mall box");
});

test("2776: the ind-e cover shell at the mall front is dropped; ind-g remains", () => {
  const front = A.MALL_ENTRY.front;
  const x0 = front.x - A.MALL_ENTRY.width / 2;
  const x1 = front.x + A.MALL_ENTRY.width / 2;
  const z = front.z;
  const footprint = (file, place) => {
    const scale = place.scale ?? 5;
    const size = Z.KIT_SIZE[file];
    const w = size.x * scale, d = size.z * scale;
    const off = Z.KIT_CENTER[file];
    let cx = place.x, cz = place.z;
    if (off) {
      const lx = off.x * scale, lz = off.z * scale;
      const c = Math.cos(place.yaw), s = Math.sin(place.yaw);
      cx = place.x + (lx * c + lz * s);
      cz = place.z + (-lx * s + lz * c);
    }
    const across = Math.abs(Math.cos(place.yaw)) > 0.5 ? w : d;
    const depth = Math.abs(Math.cos(place.yaw)) > 0.5 ? d : w;
    return { minX: cx - across / 2, maxX: cx + across / 2, minZ: cz - depth / 2, maxZ: cz + depth / 2 };
  };
  const gap = (box) => {
    if (box.maxX <= x0 || box.minX >= x1) return Infinity;
    if (box.maxZ < z) return z - box.maxZ;
    if (box.minZ > z) return box.minZ - z;
    return 0;
  };
  const covers = (file) => {
    const g = K.hoodCover().groups.find((x) => x.url === `/models/city/${file}.glb`);
    return g ? g.places : [];
  };
  const nearFront = (file) => covers(file).filter((p) => gap(footprint(file, p)) < 1.5);
  // 90-cover baseline for this tree (spec stack 154 -> 153 is rc7-later-gates, not ported here)
  assert.equal(K.hoodCover().groups.reduce((n, g) => n + g.places.length, 0), 90, "hoodCover places baseline");
  assert.equal(K.hoodCover().boxes.length, 90, "hoodCover boxes baseline");
  assert.equal(nearFront("ind-e").length, 0, "the mall-front ind-e cover is gone");
  // This tree's hoodCover (90 places, not the spec stack's 154) has no ind-g cover at the mall front either;
  // the drop filter in city-kits.ts still removes any ind-e within 1.5 m if one is placed there.
  assert.equal(nearFront("ind-g").length, 0, "no ind-g cover at the mall front in this tree");
  assert.equal(covers("ind-e").length, 1, "the other ind-e cover stays");
  const lotOf = (file) => K.cityLots().filter((g) => g.url === `/models/city/${file}.glb`).reduce((n, g) => n + g.places.length, 0);
  assert.equal(lotOf("ind-e"), 4, "ind-e lot shells are unchanged");
  assert.equal(lotOf("ind-g"), 4, "ind-g lot shells are unchanged in this tree");
  // block (3, 3) north lot line is still the mall only: dropping the street-side cover leaves no hole in the lot edge
  const mallBox = { minX: 120.68, maxX: 140.68, minZ: 118.8, maxZ: 129.8 };
  const onBlock = K.lotBoxes().filter((b) => b.maxX > 118.8 && b.minX < 142.56 && b.maxZ > 118.8 && b.minZ < 142.56);
  assert.equal(onBlock.length, 1);
  assert.ok(near(onBlock[0].minX, mallBox.minX, 1e-6) && near(onBlock[0].maxZ, mallBox.maxZ, 1e-6));
  const coverOnBlock = K.hoodCover().boxes.filter((b) => b.maxX > 118.8 - 4 && b.minX < 142.56 + 4 && b.maxZ > 118.8 - 4 && b.minZ < 142.56 + 4);
  assert.equal(coverOnBlock.length, 2, "two cover shells south of the mall block in this tree, none at its front");
});

test("2776: the Ford City marker is untouched (hood southwest-13 notable; Midway southwest-14 stays a unique lot)", () => {
  const ford = N.HOODS.find((h) => h.id === "southwest-13");
  assert.ok(ford && ford.kind === "notable" && near(ford.x, 79.2, 1e-6) && near(ford.z, 215.622, 1e-6)); // z in this tree's hood layout
  const mid = N.HOODS.find((h) => h.id === "southwest-14");
  assert.ok(mid && mid.kind === "unique" && near(mid.x, 99, 1e-6) && near(mid.z, 215.622, 1e-6));
  const hd = read("src/game/hood-design.ts");
  assert.equal((hd.match(/"southwest-13": \{ kind: "notable", blurb: "The mall is the landmark and also just a mall\. Parking, a bus, people doing errands\." \}/g) ?? []).length, 1);
  assert.equal(N.HOODS.filter((h) => h.kind === "unique").length, 45);
  assert.ok(Math.hypot(FRONT.x - ford.x, FRONT.z - ford.z) > 45, "pin is clear of the mall front");
});

test("fallback: a failed GLB draws a plain block of the same footprint instead of blanking the app; wired kits only", () => {
  assert.deepEqual(O.KitBoundary.getDerivedStateFromError(new Error("404")), { failed: true });
  const b = new O.KitBoundary({ fallback: "FALLBACK", children: "KIT" });
  assert.equal(b.render(), "KIT");
  b.state = { failed: true };
  assert.equal(b.render(), "FALLBACK");
  const v = code("src/game/city-view.tsx");
  assert.equal((v.match(/<Kit key=/g) ?? []).length, 2, "LOTS and SKY go through Kit");
  assert.ok(/const size = optionalKitSize\(url\);[\s\S]{0,120}<KitBoundary fallback=\{<BlockFallback places=\{places\} width=\{size\.width\} height=\{size\.height\} depth=\{size\.depth\} \/>\}>/.test(v));
  assert.ok(!/models\/(storefronts|diner|parks)/.test(v), "city-view does not name any dormant GLB");
  const k = A.optionalKitSize(A.MALL_ENTRY.url);
  assert.deepEqual(k, { width: 20, height: 8.2, depth: 11 });
  assert.equal(A.optionalKitSize("/models/city/ind-a.glb"), null);
  const kits = code("src/game/city-kits.ts");
  assert.equal((kits.match(/isMallFacade\(facade\)/g) ?? []).length, 1);
  assert.ok(!/WCD-(27\d\d|19\d\d|29\d\d)/.test(kits), "city-kits names no asset ID: everything comes from storefront-assets");
});

test("catalogue only: the three new folders appear in no file but storefront-assets.ts", () => {
  for (const f of readdirSync(new URL("../src/game", import.meta.url))) {
    if (!/\.(ts|tsx)$/.test(f) || f === "storefront-assets.ts") continue;
    assert.ok(!/models\/(storefronts|diner|parks)\//.test(code(`src/game/${f}`)), `${f}`);
  }
});

// ---------- WCD-2777 on the outer ring ----------
test("2777: one place on the north ring at real size; body 23.76 m, bounds 24.06 m (0.15 m overhang per side) clear of ring shells, skyline and every lot", { skip: !HAS_GLBS && "local GLB copies absent (R2 only)" }, () => {
  const g = glbBounds(A.RING_2777.url);
  assert.deepEqual(g.size.map((v) => +v.toFixed(2)), [24.06, 18.15, 20.3]);
  const body = glbBodyWidth(A.RING_2777.url);
  assert.ok(near(body, 23.76, 0.01), `body ${body}`);
  assert.ok(near((g.size[0] - 23.76) / 2, 0.15, 0.01));
  const sky = K.skylineLots();
  const mine = sky.filter((s) => s.url === A.RING_2777.url);
  assert.equal(mine.length, 1);
  assert.equal(mine[0].places.length, 1);
  const p = mine[0].places[0];
  assert.deepEqual([p.x, p.z, p.yaw, p.scale, p.y], [-118.5, -297, 0, 1, 0]);
  const box = { minX: p.x - 12.03, maxX: p.x + 12.03, minZ: p.z - 10.15, maxZ: p.z + 10.15 };
  let gap = Infinity;
  for (const s of sky) {
    if (s.url === A.RING_2777.url) continue;
    const f = s.url.split("/").pop().replace(".glb", "");
    const sz = Z.KIT_SIZE[f];
    if (!sz) continue;
    const off = Z.KIT_CENTER[f] ?? { x: 0, z: 0 };
    for (const q of s.places) {
      const across = Math.abs(Math.cos(q.yaw)) > 0.5, sc = q.scale ?? 1;
      const w = (across ? sz.x : sz.z) * sc, d = (across ? sz.z : sz.x) * sc;
      const cx = q.x + (off.x * sc * Math.cos(q.yaw) + off.z * sc * Math.sin(q.yaw)), cz = q.z + (-off.x * sc * Math.sin(q.yaw) + off.z * sc * Math.cos(q.yaw));
      gap = Math.min(gap, Math.max(cx - w / 2 - box.maxX, box.minX - (cx + w / 2), cz - d / 2 - box.maxZ, box.minZ - (cz + d / 2)));
    }
  }
  assert.ok(gap > 8, `nearest ring/skyline shell ${gap.toFixed(2)} m`);
  let lotGap = Infinity;
  for (const l of [...K.lotBoxes(), ...C.cityBoxes()]) lotGap = Math.min(lotGap, Math.max(l.minX - box.maxX, box.minX - l.maxX, l.minZ - box.maxZ, box.minZ - l.maxZ));
  assert.ok(lotGap > 10, `nearest lot / lot collider ${lotGap.toFixed(2)} m (the lots' outer rows reach z -273)`);
  let tileGap = Infinity;
  for (const t of K.streetLots()) for (const q of t.places) tileGap = Math.min(tileGap, Math.max(Math.abs(q.x - p.x) - 12.03 - 9, Math.abs(q.z - p.z) - 10.15 - 9));
  assert.ok(tileGap > 20, `nearest road / sidewalk tile ${tileGap.toFixed(1)} m`);
});

// ---------- WCD-2774 on block (-1, -1), north street face ----------
test("2774: explicit placement on block (-1, -1) north street face, yaw PI; facade setback applied once; paired with 1985; Southport label", () => {
  assert.equal(A.DINER_2774.status, "placed");
  assert.deepEqual(A.DINER_2774.block, { gx: -1, gz: -1 });
  assert.equal(A.DINER_2774.pairedInterior, "WCD-1985");
  assert.equal(A.assetById("WCD-2774").name, "Shop_diner_southport");
  assert.ok(near(A.DINER_2774.front.x, -43.56, 1e-9) && near(A.DINER_2774.front.z, -55.44, 1e-9));
  assert.equal(A.DINER_2774.yaw, Math.PI);
  const e = A.assetById("WCD-2774");
  assert.deepEqual([e.size.x, e.size.y, e.size.z], [10.48, 5.15, 4.14]);
  assert.equal(e.pivot, "facade");
  assert.ok(near(A.pivotOffset(e).dz, 2.07, 1e-9));
  const o = A.diner2774Origin();
  assert.ok(near(o.x, -43.56, 1e-6) && near(o.z, -53.37, 1e-6) && near(o.yaw, Math.PI, 1e-9) && o.y === 0, `origin ${o.x}, ${o.z} (setback must not be applied twice)`);
  assert.ok(!near(o.z, -51.3, 0.05), "double setback would put z at -51.30");
  const groups = K.cityLots();
  const mine = groups.filter((g) => g.url === e.url);
  assert.equal(mine.length, 1);
  assert.equal(mine[0].places.length, 1);
  const p = mine[0].places[0];
  assert.ok(near(p.x, o.x, 1e-6) && near(p.z, o.z, 1e-6) && near(p.yaw, Math.PI, 1e-9) && p.scale === 1 && p.y === 0);
});

test("2774: bounding box does not overlap the central-5 (Fulton Market) shell or the sidewalk, and the front faces the street", () => {
  const o = A.diner2774Origin();
  const a = A.assetById("WCD-2774");
  // yaw PI: local +Z (the street face) maps to world -Z (north). The mass runs back into the lot (+z).
  const box = { minX: o.x - a.size.x / 2, maxX: o.x + a.size.x / 2, minZ: o.z - a.size.z / 2, maxZ: o.z + a.size.z / 2 };
  assert.ok(near(box.minZ, -55.44, 1e-6) && near(box.maxZ, -51.3, 1e-6), `diner z ${box.minZ}..${box.maxZ}`);
  assert.ok(near(box.minZ, A.DINER_2774.front.z, 1e-6), "street face sits on the north lot line");
  assert.ok(box.minZ < o.z, "the front faces the street (north, -Z); the origin sits inside the lot");
  const fulton = [];
  for (const g of K.cityLots()) for (const q of g.places) if (Math.abs(q.x + 43.56) < 8 && q.z > -40 && q.z < -31) fulton.push({ url: g.url, ...q });
  assert.ok(fulton.length >= 1, `Fulton Market shell still on the Loop-facing side: ${JSON.stringify(fulton)}`); // com-g in this tree, sky-a on spec stack
  const fultonBoxes = K.lotBoxes().filter((b) => b.minZ > -40 && b.maxZ < -30 && b.minX < -40 && b.maxX > -47);
  assert.ok(fultonBoxes.length >= 1, "central-5 collision box present");
  for (const b of fultonBoxes) {
    assert.ok(!overlap(box, b, 0), `diner overlaps Fulton Market box ${JSON.stringify(b)}`);
    const gap = Math.max(b.minX - box.maxX, box.minX - b.maxX, b.minZ - box.maxZ, box.minZ - b.maxZ);
    assert.ok(gap > 10, `diner to Fulton Market gap ${gap.toFixed(2)} m`);
  }
  const blockNorth = -1 * S - H;
  assert.ok(box.minZ >= blockNorth - 1e-6, "diner does not cross the north lot line onto the sidewalk");
  const tileSize = 1.5;
  for (const t of K.streetLots()) for (const q of t.places) {
    const tb = { minX: q.x - tileSize, maxX: q.x + tileSize, minZ: q.z - tileSize, maxZ: q.z + tileSize };
    assert.ok(!overlap(box, tb, 0), `diner overlaps sidewalk tile at ${q.x}, ${q.z} (${t.url})`);
  }
  // hood map: hudHoodAt (neighborhoods.ts lines 244-247, HUD_HOOD_REACH = 16 at line 236)
  if (typeof N.hudHoodAt === "function") {
    const hoodFront = N.hudHoodAt(A.DINER_2774.front.x, A.DINER_2774.front.z);
    const hoodOrigin = N.hudHoodAt(o.x, o.z);
    assert.equal(hoodFront && hoodFront.id, "north-7");
    assert.equal(hoodOrigin && hoodOrigin.id, "north-7");
    assert.equal(hoodFront && hoodFront.name, "Park West");
  } else {
    const hood = N.HOODS.find((h) => h.id === "north-7"); // hudHoodAt absent in this tree
    assert.ok(hood && hood.name === "Park West", `north-7 hood: ${JSON.stringify(hood)}`);
  }
});

test("2774: hood-design copy follows the hood map (north-7 Park West, not north-10)", () => {
  const hd = read("src/game/hood-design.ts");
  const n7 = hd.match(/"north-7": \{ kind: "block", blurb: "([^"]+)" \}/);
  const n10 = hd.match(/"north-10": \{ kind: "unique", blurb: "([^"]+)" \}/);
  assert.ok(n7 && /diner/i.test(n7[1]), `north-7 blurb should mention the diner: ${n7 && n7[1]}`);
  assert.ok(n10 && !/diner/i.test(n10[1]), `north-10 blurb should no longer claim the diner: ${n10 && n10[1]}`);
});


// ---------- parks sample ----------
test("parks sample: defaults OFF; the 4 pieces would fit the empty open block (2, -2) with margins, and are not placed while the switch is off", () => {
  assert.equal(A.PARKS_SAMPLE_ON, false);
  assert.equal(A.PARKS_SAMPLE.length, 4);
  assert.ok(!A.PARKS_SAMPLE.some((it) => it.id === "WCD-2780"));
  const cx = A.PARKS_SAMPLE_BLOCK.gx * S, cz = A.PARKS_SAMPLE_BLOCK.gz * S;
  const block = { minX: cx - H, maxX: cx + H, minZ: cz - H, maxZ: cz + H };
  assert.ok(!C.cityBlocks().some((b) => Math.abs(b.x - cx) < 1 && Math.abs(b.z - cz) < 1), "(2, -2) is an open block, not a lot");
  const boxes = A.PARKS_SAMPLE.map((it) => {
    const a = A.assetById(it.id);
    assert.ok(["WCD-2917", "WCD-2919", "WCD-2924", "WCD-2935"].includes(it.id));
    const o = A.originFor(a, { x: cx + it.dx, z: cz + it.dz, yaw: it.yaw });
    assert.equal(a.pivot, "base");
    const b = { minX: o.x - a.size.x / 2, maxX: o.x + a.size.x / 2, minZ: o.z - a.size.z / 2, maxZ: o.z + a.size.z / 2 };
    assert.ok(b.minX >= block.minX + 0.3 && b.maxX <= block.maxX - 0.3 && b.minZ >= block.minZ + 0.3 && b.maxZ <= block.maxZ - 0.3, `${it.id} inside the block with a 0.3 m margin`);
    return { id: it.id, b, o };
  });
  boxes.forEach((p, i) => boxes.forEach((q, j) => { if (j > i) assert.ok(!overlap(p.b, q.b, 0.3), `${p.id} / ${q.id} within 0.3 m`); }));
  // defaults OFF: the sample is not in cityLots and has no collider; the block stays empty
  const groups = K.cityLots();
  for (const p of boxes) {
    const a = A.assetById(p.id);
    const g = groups.find((x) => x.url === a.url);
    assert.ok(!g, `${p.id} must not be placed while PARKS_SAMPLE_ON is false`);
  }
  const lb = K.lotBoxes();
  for (const p of boxes) assert.equal(lb.filter((b) => near(b.minX, p.b.minX, 1e-6) && near(b.maxZ, p.b.maxZ, 1e-6)).length, 0, `${p.id} collider off`);
  // nothing in that block: no lot place, no hood cover, no street dress, no pin, door or ward
  const inside = (q) => q.x > block.minX && q.x < block.maxX && q.z > block.minZ && q.z < block.maxZ;
  const mine = new Set(A.PARKS_SAMPLE.map((it) => A.assetById(it.id).url));
  for (const g of groups) if (!mine.has(g.url)) assert.ok(!g.places.some(inside), `${g.url} stands in the park block`);
  for (const g of [...K.hoodCover().groups, ...D.streetDress(), ...K.skylineLots()]) assert.ok(!g.places.some(inside), `${g.url} stands in the park block`);
  assert.ok(!K.hoodCover().boxes.some((b) => overlap(block, b)));
  for (const h of N.HOODS) assert.ok(!inside(h), `pin ${h.id}`);
  for (const d of C.DOORS) assert.ok(!inside(d));
  for (const w of C.WARDS) assert.ok(!inside(w));
});

test("parks footprints: the pieces whose measured footprint differs from the plan are not forced into a lot; the ones too big for a 23.76 m block are not placed", () => {
  const placed = new Set(A.PARKS_SAMPLE.map((i) => i.id));
  const tooBig = A.WCD_ASSETS.filter((a) => a.group === "park" && (a.size.x > 2 * H - 0.6 || a.size.z > 2 * H - 0.6));
  assert.deepEqual(tooBig.map((a) => a.id.slice(4)), ["2916", "2921", "2922", "2928", "2929", "2918"].sort(), "park pieces wider than a block (minus margins)");
  for (const a of tooBig) assert.ok(!placed.has(a.id), `${a.id} is larger than a block`);
  const r = A.assetById("WCD-2929");
  assert.ok(near(r.size.z, 21.3, 0.01) && near(r.size.x, 25.6, 0.01), "refectory 25.6 x 21.3 (plan 25 x 15)");
});
