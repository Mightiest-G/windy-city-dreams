// Playtest-11 fixes (Gabriel loop eleventh round, 2026-12-29): text-mode
// banner in flow above the HUD (was an absolute strip over the top
// cards) + no joysticks without a 3D view; SW small-art per-file cap
// + revalidation throttle (SWR fetched the full file on every hit);
// legacy mirror stamped with savedAt so Continue loads the newest
// dated save instead of rewinding past-checkpoint progress to a slot.
// Approvals asserted unchanged. SW exercised in a vm with fake caches.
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
const legacyBlob = (s, savedAt) =>
  JSON.stringify({ state: savedAt ? { save: s, savedAt } : { save: s }, version: 2 });

test("legacy savedAt: Continue loads stamped mirror when newer than every slot", () => {
  const st = fakeStorage();
  SS.writeSlot(1, save(5), { storage: st, now: new Date("2026-12-20T10:00:00Z") });
  SS.writeSlot("auto", save(6), { storage: st, now: new Date("2026-12-21T10:00:00Z") });
  // Progress past the checkpoint lives only in the stamped mirror.
  st.setItem(SS.LEGACY_SAVE_KEY, legacyBlob(save(9), "2026-12-22T10:00:00.000Z"));
  const target = SS.continueTarget(st);
  assert.equal(target.kind, "legacy");
  assert.equal(target.record.save.day, 9);
  assert.equal(target.record.savedAt, "2026-12-22T10:00:00.000Z", "real stamp kept, not fabricated now");
  // A newer slot still wins over an older mirror.
  SS.writeSlot(2, save(11), { storage: st, now: new Date("2026-12-23T10:00:00Z") });
  const target2 = SS.continueTarget(st);
  assert.equal(target2.kind, "slot");
  assert.equal(target2.slot.id, 2);
});

test("legacy savedAt: unstamped mirror never outranks a dated slot, still fallback alone", () => {
  const st = fakeStorage();
  SS.writeSlot(1, save(5), { storage: st, now: new Date("2026-12-20T10:00:00Z") });
  st.setItem(SS.LEGACY_SAVE_KEY, legacyBlob(save(30), null));
  assert.equal(SS.legacySavedAt(st), null);
  const target = SS.continueTarget(st);
  assert.equal(target.kind, "slot", "unknown-age mirror must not rewind/override a dated slot");
  const alone = fakeStorage();
  alone.setItem(SS.LEGACY_SAVE_KEY, legacyBlob(save(30), null));
  assert.equal(SS.continueTarget(alone).kind, "legacy");
  assert.equal(SS.continueTarget(fakeStorage()), null);
});

test("legacy savedAt: stamped legacy file import keeps its date (no Continue hijack)", () => {
  const text = legacyBlob(save(17, { scene: "parents" }), "2026-11-01T08:00:00.000Z");
  const parsed = SS.parseSaveExport(text);
  assert.equal(parsed.legacy, true);
  assert.equal(parsed.slots.auto.savedAt, "2026-11-01T08:00:00.000Z");
  const st = fakeStorage();
  SS.writeSlot(1, save(20), { storage: st, now: new Date("2026-12-20T10:00:00Z") });
  assert.deepEqual(SS.importSaveExport(parsed, st), ["auto"]);
  const target = SS.continueTarget(st);
  assert.equal(target.kind, "slot", "old imported autosave does not outrank newer manual slot");
  assert.equal(target.slot.id, 1);
});

test("store stamps the mirror on save change only; Continue uses continueTarget", () => {
  const store = read("src/game/store.ts");
  assert.match(store, /partialize: \(s\) => \(\{ save: s\.save, savedAt: stampMirror\(s\.save, s\.savedAt, s\.mode\) \}\)/);
  assert.match(store, /if \(mode !== "title"\) mirrorStamp = new Date\(\)\.toISOString\(\)/);
  assert.match(store, /json !== mirrorStampJson/);
  assert.match(store, /const target = continueTarget\(\)/);
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /Last session · \$\{slotHeader\(target\.record\)\}/);
});

// --- SW harness (same shape as playtest10) -----------------------------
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
  vm.runInContext(read("public/sw.js").replaceAll("__WCD_BUILD__", "testbuild11"), sandbox);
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

const art = "https://pub-x.r2.dev/art/sky_equi_fiend.jpg";

test("SW small-art cap: oversize art served but never stored; small art stored stamped", async () => {
  const big = "x".repeat(2 * 1024 * 1024 + 10);
  let body = big;
  const { cacheFor, fetchEvent } = makeSw({
    fetchImpl: async () => new Response(body, { status: 200 }),
  });
  const ev = fetchEvent(new Request(art));
  assert.equal((await ev.responded).status, 200, "oversize art still served");
  await ev.settle();
  assert.equal(await cacheFor("wcd-runtime-media-v1").match(art), undefined,
    "oversize small-art must not enter the runtime cache");
  body = "small-art-bytes";
  const ev2 = fetchEvent(new Request(art));
  assert.equal(await (await ev2.responded).text(), "small-art-bytes");
  await ev2.settle();
  const stored = await cacheFor("wcd-runtime-media-v1").match(art);
  assert.ok(stored, "small art stored");
  assert.ok(Number(stored.headers.get("x-wcd-cached-at")) > 0, "store stamps cached-at");
  assert.equal(stored.headers.get("content-length"), String(body.length));
});

test("SW revalidate throttle: fresh hit fetches nothing; stale hit revalidates once", async () => {
  let fetches = 0;
  const { cacheFor, fetchEvent } = makeSw({
    fetchImpl: async () => { fetches += 1; return new Response("fresh", { status: 200 }); },
  });
  await cacheFor("wcd-runtime-media-v1").put(new Request(art),
    new Response("cached", { status: 200, headers: { "x-wcd-cached-at": String(Date.now()) } }));
  for (let i = 0; i < 4; i += 1) {
    const ev = fetchEvent(new Request(art));
    assert.equal(await (await ev.responded).text(), "cached");
    await ev.settle();
  }
  assert.equal(fetches, 0, "fresh small-art hit must not re-download");
  await cacheFor("wcd-runtime-media-v1").put(new Request(art),
    new Response("cached", {
      status: 200,
      headers: { "x-wcd-cached-at": String(Date.now() - 7 * 60 * 60 * 1000) },
    }));
  const ev = fetchEvent(new Request(art));
  assert.equal(await (await ev.responded).text(), "cached", "stale hit still serves cache first");
  await ev.settle();
  assert.equal(fetches, 1, "stale hit revalidates exactly once");
  const stored = await cacheFor("wcd-runtime-media-v1").match(art);
  assert.equal(await stored.text(), "fresh", "revalidated copy replaces the stale one");
});

test("text mode: banner in flow above HUD, joysticks hidden without 3D", () => {
  const app = read("src/game/GameApp.tsx");
  assert.match(app, /data-text-banner/);
  assert.doesNotMatch(app, /absolute inset-x-0 top-0 z-30 bg-ink-2/);
  assert.match(app, /relative min-h-0 flex-1/);
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /if \(!useTouchSticks\(\) \|\| !webglSupported\(\)\) return null;/);
  assert.match(overlay, /useTouchSticks\(\) && webglSupported\(\) \? <LookPad \/>/);
});

test("build tag rc71-playtest26; approvals / Bronzeville guard / 2780 / parks unchanged", async () => {
  assert.match(read("src/game/build.ts"), /rc71-playtest26/);
  assert.ok(read("README.md").includes("Build tag: `rc71-playtest26`"));
  assert.match(read("docs/RELEASE_NOTES.md"), /Current build tag: `rc71-playtest26`/);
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
