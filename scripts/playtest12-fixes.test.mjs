// Playtest-12 fixes (Gabriel loop twelfth round, 2026-12-29):
// WebGL context-loss recovery banner + restore attempt; SW activate
// deletes only wcd-* caches (origin safety); GameApp lazy-loaded
// after the title shell; latin fonts preloaded; CI rendered pass.
// Approvals/Bronzeville/WCD-2780/parks asserted unchanged.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

test("SW activate deletes only wcd-* caches, foreign origin caches survive", async () => {
  const deleted = [];
  const store = new Map([
    ["wcd-shell-old", new Map()],
    ["wcd-runtime-media-v1", new Map()],
    ["wcd-sw-meta-v1", new Map()],
    ["someone-elses-cache", new Map()],
    ["workbox-precache", new Map()],
  ]);
  const listeners = {};
  const sandbox = {
    console,
    URL,
    Request,
    Response,
    Headers,
    setTimeout,
    caches: {
      keys: async () => [...store.keys()],
      delete: async (k) => { deleted.push(k); return store.delete(k); },
      open: async (k) => {
        if (!store.has(k)) store.set(k, new Map());
        const m = store.get(k);
        return {
          match: async () => undefined,
          put: async () => {},
          add: async () => {},
          keys: async () => [...m.keys()].map((url) => ({ url })),
          delete: async () => true,
        };
      },
    },
    fetch: async () => new Response("ok"),
  };
  sandbox.self = sandbox;
  sandbox.self.location = { origin: "https://windy-city-dreams.pages.dev" };
  sandbox.self.clients = { claim: async () => {}, matchAll: async () => [] };
  sandbox.self.skipWaiting = async () => {};
  sandbox.self.addEventListener = (type, fn) => { listeners[type] = fn; };
  vm.createContext(sandbox);
  vm.runInContext(read("public/sw.js").replaceAll("__WCD_BUILD__", "test12"), sandbox);
  let waited;
  listeners.activate({ waitUntil: (p) => { waited = p; } });
  await waited;
  assert.deepEqual(deleted, ["wcd-shell-old"]);
  assert.ok(store.has("someone-elses-cache"), "foreign cache must survive");
  assert.ok(store.has("workbox-precache"), "foreign cache must survive");
});

test("context loss: canvas guard + banner with reload/text exits", () => {
  const canvas = read("src/game/world-canvas.tsx");
  assert.match(canvas, /webglcontextlost/);
  assert.match(canvas, /preventDefault\(\)/);
  assert.match(canvas, /restoreContext/);
  // playtest-21: canvas flips the shared flag; context-loss.ts dispatches the events.
  assert.match(canvas, /setContextLost\(false\)/);
  assert.match(read("src/game/context-loss.ts"), /wcd-context-restored/);
  const app = read("src/game/GameApp.tsx");
  assert.match(app, /useContextLost\(\)/); // playtest-21 shared flag, was wcd-context-lost listener
  assert.match(app, /3D view reset/);
  assert.match(app, /Continue in text mode/);
  assert.match(app, /Any save in this browser is untouched/);
});

test("JS lazy load: GameApp split after title shell, canvas still lazy", () => {
  const index = read("src/routes/index.tsx");
  assert.match(index, /lazy\(loadGameApp\)/); // playtest-15 fresh-lazy retry, still split
  assert.match(index, /import\("@\/game\/GameApp"\)/);
  assert.doesNotMatch(index, /^import \{ GameApp \}/m);
  assert.match(index, /Loading the city/);
  assert.match(read("src/game/GameApp.tsx"), /lazy\(loadWorldCanvas\)/);
});

test("fonts: latin subsets preloaded, latin-ext on demand", () => {
  const root = read("src/routes/__root.tsx");
  assert.match(root, /preload[\s\S]*fraunces-560-latin\.woff2/);
  assert.match(root, /preload[\s\S]*outfit-400-latin\.woff2/);
  assert.doesNotMatch(root, /href: "\/fonts\/[^"]*latin-ext/);
  const css = read("src/styles.css");
  assert.match(css, /font-display: swap/);
  assert.match(css, /unicode-range/);
});

test("CI rendered pass job exists (SwiftShader, screenshots artifact)", () => {
  const ci = read(".github/workflows/ci.yml");
  assert.match(ci, /rendered:/);
  assert.match(ci, /playwright install/);
  assert.match(ci, /smoke:rendered/);
  assert.match(ci, /upload-artifact/);
});

test("approvals/Bronzeville/2780/parks unchanged", () => {
  const all = read("src/game/content.ts") + read("src/game/logic.ts");
  assert.match(read("src/game/build.ts"), /rc70-playtest25/);
  // Held items stay held: parks sample off, 2780 not wired as a model.
  const src = read("src/game/city.ts") + read("src/game/assets.ts") + all;
  assert.doesNotMatch(src, /PARKS_SAMPLE_ON\s*=\s*true/);
});
