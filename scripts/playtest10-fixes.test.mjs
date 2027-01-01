// Playtest-10 fixes (Gabriel loop tenth round, 2026-12-29): camera
// clamp in ALL indoor scenes + train with orbit/talk sweep and
// MIN_BOOM, legacy save import + legacy undo, truthful text-mode copy,
// SW LRU churn / navigate-500 shell overwrite, lint config actually
// running (conditional-hooks bugs it found fixed). Approvals asserted
// unchanged. SW behavior exercised in a vm with fake caches/fetch.
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { readFileSync } from "node:fs";
import vm from "node:vm";

register("./ts-loader.mjs", import.meta.url);
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const C = await import("../src/game/content.ts");
const SS = await import("../src/game/save-slots.ts");
const CAM = await import("../src/game/camera.ts");
const L = await import("../src/game/logic.ts");

function fakeStorage() {
  const map = new Map();
  return {
    map,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}
const save = (day, extra = {}) => ({ ...C.freshSave(), started: true, day, scene: "bronzeville", ...extra });

test("camera sweep: every indoor room + train, orbit x pitch x talk, in bounds, out of furniture, boom >= MIN_BOOM", () => {
  const rooms = ["basement", "parents", "store", "theater", "laundry", "cafe", "argyle", "track", "wells", "edgewater", "train"];
  assert.deepEqual([...CAM.CLAMPED_ROOMS].sort(), [...rooms].sort());
  let checked = 0;
  for (const scene of rooms) {
    const lo = L.clampScene(scene, -999, -999);
    const hi = L.clampScene(scene, 999, 999);
    const boxes = L.colliders(scene);
    for (let x = lo.x; x <= hi.x; x += 1.1) {
      for (let z = lo.z; z <= hi.z; z += 1.1) {
        if (boxes.some((b) => x > b.minX - 0.34 && x < b.maxX + 0.34 && z > b.minZ - 0.34 && z < b.maxZ + 0.34)) continue;
        for (let k = 0; k < 12; k += 1) {
          for (const pitch of [-0.55, 0.85]) {
            for (const talking of [false, true]) {
              const pose = CAM.followPose({
                scene, talking, indoor: true, dream: false, grid: false,
                x, z, yaw: 0.7, orbit: (k / 12) * Math.PI * 2, pitch,
                roomCam: { height: 2.4, aim: 0.9 },
              });
              const [px, py, pz] = pose.pos;
              const c = L.clampScene(scene, px, pz);
              assert.ok(Math.abs(c.x - px) < 1e-6 && Math.abs(c.z - pz) < 1e-6,
                `${scene} talk=${talking} Alex ${x},${z} orbit ${k} -> outside ${px},${pz}`);
              assert.ok(!boxes.some((b) => px > b.minX && px < b.maxX && pz > b.minZ && pz < b.maxZ),
                `${scene} talk=${talking} Alex ${x},${z} orbit ${k} -> inside collider ${px},${pz}`);
              assert.ok(Math.hypot(px - x, pz - z) >= CAM.MIN_BOOM,
                `${scene} boom ${Math.hypot(px - x, pz - z)} < MIN_BOOM at ${x},${z} orbit ${k}`);
              assert.ok(py >= 0.45, `${scene} camera under floor ${py}`);
              checked += 1;
            }
          }
        }
        // Lerped point re-check stays in the room too.
        const kept = CAM.keepCameraOut(scene, x + 3.7, z - 3.7, { x, z });
        const kc = L.clampScene(scene, kept.x, kept.z);
        assert.ok(Math.abs(kc.x - kept.x) < 1e-6 && Math.abs(kc.z - kept.z) < 1e-6,
          `${scene} keepCameraOut left room ${kept.x},${kept.z}`);
      }
    }
  }
  assert.ok(checked > 5000, `sweep too thin: ${checked}`);
});

test("legacy save files import as the autosave (zustand blob, {save}, bare Save)", () => {
  const legacySave = save(17, { scene: "parents" });
  for (const text of [
    JSON.stringify({ state: { save: legacySave }, version: 2 }),
    JSON.stringify({ save: legacySave }),
    JSON.stringify(legacySave),
  ]) {
    const data = SS.parseSaveExport(text);
    assert.ok(data, "legacy shape parses");
    assert.equal(data.legacy, true);
    assert.equal(data.slots.auto.save.day, 17);
    const st = fakeStorage();
    assert.deepEqual(SS.importSaveExport(data, st), ["auto"]);
    assert.equal(SS.readSlot("auto", st).record.save.day, 17);
  }
  // Corrupt / unstarted legacy saves still reject.
  assert.equal(SS.parseSaveExport(JSON.stringify({ state: { save: { ...legacySave, started: false } } })), null);
  assert.equal(SS.parseSaveExport(JSON.stringify({ state: { save: { ...legacySave, money: "x" } } })), null);
  assert.equal(SS.parseSaveExport("not json"), null);
});

test("importing an autosave over a legacy-only save keeps the legacy save as undo", () => {
  const st = fakeStorage();
  st.setItem(SS.LEGACY_SAVE_KEY, JSON.stringify({ state: { save: save(9) }, version: 2 }));
  const src = fakeStorage();
  SS.writeSlot("auto", save(20), { storage: src });
  const data = SS.parseSaveExport(JSON.stringify(SS.buildSaveExport(src)));
  assert.deepEqual(SS.importSaveExport(data, st), ["auto"]);
  assert.equal(SS.readSlot("auto", st).record.save.day, 20);
  assert.equal(SS.readSlot("auto2", st).record.save.day, 9, "legacy Continue save kept on previous-autosave chain");
  // Panel copy claims backups / previous autosaves, not backups alone.
  assert.match(read("src/game/overlay.tsx"), /rotating backups \/ previous autosaves/);
  assert.match(read("src/game/overlay.tsx"), /legacy single save; it is now your Autosave/);
});

test("text-mode copy is truthful about why 3D is off", () => {
  const perf = read("src/game/perf.ts");
  assert.match(perf, /webglOffReason/);
  assert.match(perf, /"text" \| "forced" \| "unavailable" \| null/);
  const app = read("src/game/GameApp.tsx");
  assert.match(app, /you chose it with \?text=1/);
  assert.match(app, /3D view is off \(\?webgl=0/);
  assert.match(app, /could not start WebGL/);
});

// --- SW harness (same shape as playtest9) ------------------------------
function makeSw({ fetchImpl } = {}) {
  const handlers = {};
  const stores = new Map();
  const cacheFor = (name) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const map = stores.get(name);
    return {
      map,
      async add(path) {
        const res = await fetchImpl(new Request(new URL(path, "https://wcd.test")));
        if (!res.ok) throw new Error("add failed " + path);
        map.set(new URL(path, "https://wcd.test").href, res);
      },
      async match(req, opts) {
        let url = typeof req === "string" ? new URL(req, "https://wcd.test").href : req.url;
        if (opts?.ignoreSearch) url = url.split("?")[0];
        for (const [k, v] of map) {
          const kk = opts?.ignoreSearch ? k.split("?")[0] : k;
          if (kk === url) return v.clone();
        }
        return undefined;
      },
      async put(req, res) {
        if (res.status === 206) throw new Error("cache.put rejects 206");
        const url = typeof req === "string" ? new URL(req, "https://wcd.test").href : req.url;
        map.set(url, res);
      },
      async keys() { return [...map.keys()].map((u) => new Request(u)); },
      async delete(req) { return map.delete(typeof req === "string" ? req : req.url); },
    };
  };
  const self = {
    location: { origin: "https://wcd.test" },
    addEventListener: (type, fn) => { handlers[type] = fn; },
    skipWaiting: async () => {},
    clients: { matchAll: async () => [], claim: async () => {} },
  };
  const sandbox = {
    self, console, URL, Headers, Request, Response, Promise, Date, JSON, Map, Set,
    fetch: fetchImpl,
    caches: {
      open: async (name) => cacheFor(name),
      keys: async () => [...stores.keys()],
      delete: async (name) => stores.delete(name),
      match: async (req, opts) => {
        for (const name of stores.keys()) {
          const hit = await cacheFor(name).match(req, opts);
          if (hit) return hit;
        }
        return undefined;
      },
    },
  };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(read("public/sw.js").replaceAll("__WCD_BUILD__", "testbuild10"), sandbox);
  const fetchEvent = (request) => {
    let responded = null; const waits = [];
    handlers.fetch({
      request,
      respondWith: (p) => { responded = Promise.resolve(p); },
      waitUntil: (p) => waits.push(Promise.resolve(p).catch(() => {})),
    });
    return { responded, settle: async () => { await Promise.all(waits); } };
  };
  return { handlers, stores, cacheFor, fetchEvent };
}
const mp3 = "https://pub-x.r2.dev/audio/bgm/the-loop.mp3";

test("SW navigate 500: this build's shell answers, never a previous build's; OK overwrite lands via waitUntil", async () => {
  let mode = "error";
  const { cacheFor, fetchEvent } = makeSw({
    fetchImpl: async () => mode === "error"
      ? new Response("server error", { status: 500 })
      : new Response("<html>new shell</html>", { status: 200 }),
  });
  await cacheFor("wcd-shell-oldbuild").put("/", new Response("<html>OLD shell</html>"));
  await cacheFor("wcd-shell-testbuild10").put("/", new Response("<html>current shell</html>"));
  const nav = () => ({ url: "https://wcd.test/", method: "GET", mode: "navigate", headers: new Headers() });
  const res500 = await fetchEvent(nav()).responded;
  assert.equal(await res500.text(), "<html>current shell</html>", "500 served current shell, not old build");
  mode = "ok";
  const ev = fetchEvent(nav());
  assert.equal(await (await ev.responded).text(), "<html>new shell</html>");
  await ev.settle();
  const stored = await cacheFor("wcd-shell-testbuild10").match("/");
  assert.equal(await stored.text(), "<html>new shell</html>", "shell overwrite landed");
});

test("SW LRU: repeated hits do not rewrite the stamp map (throttled touch)", async () => {
  const { cacheFor, fetchEvent, stores } = makeSw({
    fetchImpl: async () => { throw new Error("cache hit must not fetch"); },
  });
  await cacheFor("wcd-runtime-media-v1").put(new Request(mp3),
    new Response("0123456789", { status: 200, headers: { "content-length": "10" } }));
  for (let i = 0; i < 5; i += 1) {
    const ev = fetchEvent(new Request(mp3));
    assert.equal((await ev.responded).status, 200);
    await ev.settle();
  }
  const meta = stores.get("wcd-sw-meta-v1");
  assert.ok(meta, "stamp written once");
  // One stamp entry, written on the first hit; later hits are throttled
  // in memory and do not churn the meta cache.
  const lruRes = [...meta.values()][0];
  const lru = JSON.parse(await lruRes.clone().text());
  assert.deepEqual(Object.keys(lru), [mp3]);
  assert.match(read("public/sw.js"), /60_000/);
  assert.match(read("public/sw.js"), /put \+ stamp \+ trim as one serialized job/);
});

test("lint config exists and the conditional-hooks bugs it found are fixed", () => {
  const cfg = read("eslint.config.mjs");
  assert.match(cfg, /react-hooks/);
  assert.match(cfg, /typescript-eslint/);
  const overlay = read("src/game/overlay.tsx");
  const mapPanel = overlay.slice(overlay.indexOf("function MapPanel()"), overlay.indexOf("function MapPanel()") + 2600);
  assert.ok(mapPanel.indexOf("useState<MapZoom>") < mapPanel.indexOf('if (save.scene === "dungeon")'),
    "MapPanel hooks above early return");
  const results = overlay.slice(overlay.indexOf("function ResultsPanel()"), overlay.indexOf("function ResultsPanel()") + 700);
  assert.ok(results.indexOf("useState(false)") < results.indexOf("if (!results) return null"),
    "ResultsPanel hooks above early return");
});

test("build tag rc67-playtest22; approvals / Bronzeville guard / 2780 / parks unchanged", async () => {
  assert.match(read("src/game/build.ts"), /rc67-playtest22/);
  assert.ok(read("README.md").includes("Build tag: `rc67-playtest22`"));
  assert.match(read("docs/RELEASE_NOTES.md"), /Current build tag: `rc67-playtest22`/);
  assert.match(read("docs/RELEASE_NOTES.md"), /Approvals 1-13\+15 unchanged, WCD-2780 held, PARKS_SAMPLE_ON=false/);
  const assets = await import("../src/game/storefront-assets.ts");
  assert.equal(assets.PARKS_SAMPLE_ON, false);
  assert.equal(assets.HOTDOG_2780_SLOT.url, null);
  assert.equal(assets.HOTDOG_2780_SLOT.sha256, null);
  const stage = await import("../src/game/bronzeville-stage.ts");
  const guardValues = Object.entries(stage).filter(([, v]) => typeof v === "boolean");
  assert.ok(guardValues.length && guardValues.every(([, v]) => v === false),
    `Bronzeville staging guard stays off: ${JSON.stringify(guardValues)}`);
});
