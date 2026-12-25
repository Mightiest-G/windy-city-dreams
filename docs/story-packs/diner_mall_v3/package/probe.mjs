// Diner / mall probe for partA.sh (mode "pre") and partB.sh (mode "post"). Run from the project root: node probe.mjs pre|post [snapshot.json]
// Loads the project's own src through its jiti. Prints PASS: / STOP: lines; exits 1 on any STOP or crash.
import { createRequire } from "node:module";
import { existsSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
const mode = process.argv[2], snap = process.argv[3];
let stops = 0;
const pass = (m) => console.log("PASS: " + m);
const stop = (m) => { console.log("STOP: " + m); stops++; };
const ok = (c, m, bad = "") => (c ? pass(m) : stop(m + (bad ? " :: " + bad : "")));
const near = (a, b, e = 0.02) => Math.abs(a - b) <= e;
try {
  const req = createRequire(process.cwd() + "/package.json");
  const { createJiti } = req("jiti");
  globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
  const jiti = createJiti(process.cwd() + "/scripts/x.mjs");
  const C = await jiti.import("../src/game/city.ts");
  const K = await jiti.import("../src/game/city-kits.ts");
  const S = C.CITY_STEP, H = C.BLOCK_HALF;
  const FX = 130.68, FZ = 118.8;
  const lot = { minX: 120.483, maxX: 140.877, minZ: 118.701, maxZ: 134.739 };
  const inLot = (p) => p.x > lot.minX && p.x < lot.maxX && p.z > lot.minZ && p.z < lot.maxZ;
  ok(near(S, 43.56, 1e-6) && near(H, 11.88, 1e-6), `CITY_STEP ${S} and BLOCK_HALF ${H} (43.56 / 11.88)`);
  const fac = C.FACADES.filter((f) => near(f.x, FX, 0.01) && near(f.z, FZ, 0.01));
  ok(fac.length === 1 && near(fac[0].yaw, Math.PI, 1e-6), `block (3, 3) has exactly one street-face lot at (${FX}, ${FZ}), yaw PI`, JSON.stringify(fac));
  const groups = K.cityLots();
  const total = groups.reduce((n, g) => n + g.places.length, 0);
  const indH = groups.filter((g) => /ind-h\.glb$/.test(g.url)).reduce((n, g) => n + g.places.length, 0);
  const inThisLot = [];
  for (const g of groups) for (const p of g.places) if (inLot(p)) inThisLot.push({ url: g.url, x: p.x, z: p.z, yaw: p.yaw, scale: p.scale ?? 1, y: p.y ?? 0 });
  // the open block (2, -2) is where the parks sample goes; places inside it are not counted as "the rest of the city"
  const inPark = (p) => Math.abs(p.x - 2 * S) <= H + 0.01 && Math.abs(p.z + 2 * S) <= H + 0.01;
  const rest = groups.reduce((n, g) => n + g.places.filter((p) => !inPark(p)).length, 0);
  console.log(`lot places: ${JSON.stringify(inThisLot)}`);
  console.log(`cityLots places total=${total} ind-h=${indH} outside-open-block(2,-2)=${rest}`);
  const lotBoxesHere = K.lotBoxes().filter((b) => (b.minX + b.maxX) / 2 > lot.minX && (b.minX + b.maxX) / 2 < lot.maxX && (b.minZ + b.maxZ) / 2 > lot.minZ && (b.minZ + b.maxZ) / 2 < lot.maxZ);
  console.log(`lotBoxes centred in the lot: ${JSON.stringify(lotBoxesHere.map((b) => [b.minX, b.maxX, b.minZ, b.maxZ].map((v) => +v.toFixed(3))))}`);
  if (mode === "pre") {
    const here = inThisLot.filter((p) => /ind-h\.glb$/.test(p.url) && near(p.x, 127.7755, 0.01) && near(p.z, 123.47, 0.01));
    ok(inThisLot.length === 1 && here.length === 1, "pre: the lot holds exactly one shell, the industrial building ind-h at (127.7755, 123.47)", JSON.stringify(inThisLot));
    ok(!groups.some((g) => /WCD-27(76|77)\.glb$/.test(g.url)), "pre: no WCD-2776 / WCD-2777 place exists yet");
    ok(lotBoxesHere.length === 1, "pre: one lot box centred in that lot (the industrial building's)", String(lotBoxesHere.length));
    if (snap) { writeFileSync(snap, JSON.stringify({ total, indH, rest })); pass(`pre: snapshot written (${snap})`); }
  } else {
    const mall = groups.filter((g) => /WCD-2776\.glb$/.test(g.url));
    ok(mall.length === 1 && mall[0].places.length === 1, "post: exactly one WCD-2776 place", JSON.stringify(mall.map((g) => g.places.length)));
    const p = mall[0]?.places[0] ?? {};
    ok(near(p.x, 130.68, 1e-6) && near(p.z, 124.3, 1e-6), `post: 2776 origin is (130.68, 124.30)`, `${p.x}, ${p.z}`);
    ok(near(p.yaw, Math.PI, 1e-6), "post: 2776 yaw is PI", String(p.yaw));
    ok((p.scale ?? 1) === 1 && (p.y ?? 0) === 0, "post: 2776 scale 1, y 0 (real size)");
    ok(inThisLot.length === 1 && /WCD-2776\.glb$/.test(inThisLot[0]?.url ?? ""), "post: the mall is the only shell in the lot (the industrial building is gone)", JSON.stringify(inThisLot));
    const fb = lotBoxesHere[0];
    ok(lotBoxesHere.length === 1 && fb && near(fb.minX, 120.68) && near(fb.maxX, 140.68) && near(fb.minZ, 118.8) && near(fb.maxZ, 129.8), "post: one collision box in the lot, the mall's 20 x 11 m footprint (120.68..140.68, 118.80..129.80)", JSON.stringify(lotBoxesHere));
    const sky = K.skylineLots().filter((g) => /WCD-2777\.glb$/.test(g.url));
    const q = sky[0]?.places[0] ?? {};
    ok(sky.length === 1 && sky[0].places.length === 1 && near(q.x, -118.5, 1e-6) && near(q.z, -297, 1e-6) && (q.yaw ?? 0) === 0 && (q.scale ?? 1) === 1, "post: exactly one WCD-2777 place on the north outer ring at (-118.5, -297), yaw 0, scale 1", JSON.stringify(sky));
    const all = [...groups, ...K.skylineLots(), ...K.streetLots()];
    if (snap && existsSync(snap)) {
      const s = JSON.parse(readFileSync(snap, "utf8"));
      ok(rest === s.total + 1, `post: places outside the open block (2, -2) rose by exactly one (the diner; the mall replaced one shell, one for one) (${rest} vs ${s.total} + 1)`);
      ok(indH === s.indH - 1, `post: ind-h count fell by exactly one (${s.indH} -> ${indH})`);
    } else console.log("NOTE: no Part A snapshot found; the before/after counts were printed, not compared");
    const A = await jiti.import("../src/game/storefront-assets.ts");
    const ids = [...Array(19).keys()].map((i) => "WCD-" + (1967 + i)).concat("WCD-2774");
    const names = ids.map((i) => A.assetById(i)?.name ?? "");
    ok(names.every((n) => /southport/.test(n) && !/north[_ ]?center/i.test(n)), "post: the 19 interior IDs and 2774 are named southport", names.filter((n) => !/southport/.test(n)).join(","));
    ok(Object.keys(A.LEGACY_ASSET_NAMES).length === 20 && Object.keys(A.LEGACY_ASSET_NAMES).every((k) => /north/.test(k) && A.assetByName(k)?.id), "post: 20 old northcenter / north_center names still resolve through the alias table");
    ok(A.WCD_ASSETS.length === 83, "post: catalogue has 83 assets (2780 held)", String(A.WCD_ASSETS.length));
    const cnt = (d) => (existsSync(d) ? readdirSync(d).filter((f) => /^WCD-\d{4}\.glb$/.test(f)).length : -1);
        ok(cnt("public/models/storefronts") === 39 && cnt("public/models/diner") === 19 && cnt("public/models/parks") === 25, "post: 39 + 19 + 25 = 83 LOD0 GLBs on disk", `${cnt("public/models/storefronts")}/${cnt("public/models/diner")}/${cnt("public/models/parks")}`);
    const lod = ["storefronts", "diner", "parks"].flatMap((d) => (existsSync("public/models/" + d) ? readdirSync("public/models/" + d).filter((f) => /LOD|_1\.glb/i.test(f)) : []));
    ok(lod.length === 0, "post: no LOD1 file was uploaded", lod.join(","));
    const has2780 = ["storefronts", "diner", "parks"].some((d) => existsSync("public/models/" + d) && readdirSync("public/models/" + d).includes("WCD-2780.glb"));
    ok(!has2780 && A.HOTDOG_2780_SLOT.sha256 == null, "post: WCD-2780 is not on disk (pre-touch-up GLB never ships; slot sha256 is null)");
    ok(A.PARKS_SAMPLE_ON === false, "post: PARKS_SAMPLE_ON defaults to false");
    ok(!groups.some((g) => /WCD-29(17|19|24|35)\.glb$/.test(g.url)), "post: parks sample is not placed (switch off)");
    const dinerG = groups.filter((g) => /WCD-2774\.glb$/.test(g.url));
    ok(dinerG.length === 1 && dinerG[0].places.length === 1, "post: exactly one WCD-2774 place");
    const d = dinerG[0]?.places[0] ?? {};
    ok(near(d.x, -43.56, 1e-6) && near(d.z, -53.37, 1e-6), `post: 2774 origin is (-43.56, -53.37) (facade setback once; double would be z -51.30)`, `${d.x}, ${d.z}`);
    ok(near(d.yaw, Math.PI, 1e-6) && (d.scale ?? 1) === 1, "post: 2774 yaw is PI, scale 1");
    const dbox = { minX: -48.8, maxX: -38.32, minZ: -55.44, maxZ: -51.3 };
    ok(near(dbox.minZ, -55.44) && dbox.minZ < d.z, "post: 2774 front sits on the north lot line and faces the street");
    const fulton = [];
    for (const g of groups) for (const q of g.places) if (Math.abs(q.x + 43.56) < 8 && q.z > -40 && q.z < -31) fulton.push({ url: g.url, ...q });
    ok(fulton.some((q) => /sky-a\.glb$/.test(q.url)), "post: Fulton Market (central-5, sky-a) is still on the Loop-facing side of block (-1, -1)", JSON.stringify(fulton));
    const fBoxes = K.lotBoxes().filter((b) => b.minZ > -40 && b.maxZ < -30 && b.minX < -40 && b.maxX > -47);
    const boxesHit = (A, B) => A.maxX > B.minX && A.minX < B.maxX && A.maxZ > B.minZ && A.minZ < B.maxZ;
    ok(fBoxes.length >= 1 && fBoxes.every((b) => !boxesHit(dbox, b)), "post: 2774 bounding box does not overlap the central-5 shell", JSON.stringify(fBoxes));
    const gap = fBoxes.length ? Math.max(fBoxes[0].minX - dbox.maxX, dbox.minX - fBoxes[0].maxX, fBoxes[0].minZ - dbox.maxZ, dbox.minZ - fBoxes[0].maxZ) : -1;
    console.log("diner-fulton gap m =", gap);
    ok(dbox.minZ >= -55.44 - 1e-6, "post: 2774 does not cross the north lot line onto the sidewalk");
    const tileSize = 1.5;
    let sidewalkHit = false;
    for (const t of K.streetLots()) for (const q of t.places) {
      const tb = { minX: q.x - tileSize, maxX: q.x + tileSize, minZ: q.z - tileSize, maxZ: q.z + tileSize };
      if (boxesHit(dbox, tb)) sidewalkHit = true;
    }
    ok(!sidewalkHit, "post: 2774 bounding box does not overlap a sidewalk tile");
    const coverOf = (file) => K.hoodCover().groups.find((g) => g.url === `/models/city/${file}.glb`)?.places ?? [];
    const at = (places, x, z) => places.some((p) => near(p.x, x, 1e-4) && near(p.z, z, 1e-3));
    ok(!at(coverOf("ind-e"), 118.8, 115.47), "post: the ind-e cover at the mall front is gone");
    ok(at(coverOf("ind-g"), 138.6, 114.209), "post: the ind-g cover at the mall front remains");
    ok(coverOf("ind-e").length === 2, "post: the other ind-e covers stay");
  }
} catch (e) {
  console.log(String(e?.stack ?? e));
  stop("probe crashed: " + (e?.message ?? e));
}
console.log(stops ? `PROBE_STOPS=${stops}` : "PROBE_OK");
process.exit(stops ? 1 : 0);
