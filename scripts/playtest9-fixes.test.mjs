// Playtest-9 fixes (Gabriel loop ninth round, 2026-12-29): title
// overflow + long SW note, flaky wall-clock audio test, stale
// notes/comments, SW status race, Range/206 caching. SW behavior is
// exercised for real in a vm with fake caches/fetch, not just grepped.
// Approvals asserted unchanged.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

// --- minimal SW harness -------------------------------------------------
function makeSw({ fetchImpl } = {}) {
  const handlers = {};
  const stores = new Map(); // cache name -> Map(url -> Response)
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
      async match(req) {
        const url = typeof req === "string" ? new URL(req, "https://wcd.test").href : req.url;
        const hit = map.get(url);
        return hit ? hit.clone() : undefined;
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
      match: async (req) => {
        for (const name of stores.keys()) {
          const hit = await cacheFor(name).match(req);
          if (hit) return hit;
        }
        return undefined;
      },
    },
  };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(read("public/sw.js").replaceAll("__WCD_BUILD__", "testbuild9"), sandbox);
  const fire = (type, event) => handlers[type](event);
  const fetchEvent = (request) => {
    let responded = null; const waits = [];
    fire("fetch", {
      request,
      respondWith: (p) => { responded = Promise.resolve(p); },
      waitUntil: (p) => waits.push(Promise.resolve(p).catch(() => {})),
    });
    return { responded, settle: async () => { await Promise.all(waits); } };
  };
  return { handlers, stores, cacheFor, fire, fetchEvent };
}
const mp3 = "https://pub-x.r2.dev/audio/bgm/the-loop.mp3";

test("SW range: cached full file answers a real 206 slice (audio seeking)", async () => {
  const { cacheFor, fetchEvent } = makeSw({ fetchImpl: async () => { throw new Error("network must not be hit"); } });
  await cacheFor("wcd-runtime-media-v1").put(new Request(mp3),
    new Response("0123456789", { status: 200, headers: { "content-type": "audio/mpeg" } }));
  const { responded } = fetchEvent(new Request(mp3, { headers: { range: "bytes=2-5" } }));
  const res = await responded;
  assert.equal(res.status, 206);
  assert.equal(res.headers.get("content-range"), "bytes 2-5/10");
  assert.equal(await res.text(), "2345");
  // Suffix range + unsatisfiable range.
  const suf = await fetchEvent(new Request(mp3, { headers: { range: "bytes=-3" } })).responded;
  assert.equal(await suf.text(), "789");
  const bad = await fetchEvent(new Request(mp3, { headers: { range: "bytes=99-" } })).responded;
  assert.equal(bad.status, 416);
});

test("SW range: network 206 partial is returned but NEVER cached; full 200 is", async () => {
  let mode = "partial";
  const { stores, fetchEvent } = makeSw({
    fetchImpl: async () => mode === "partial"
      ? new Response("2345", { status: 206, headers: { "content-range": "bytes 2-5/10" } })
      : new Response("0123456789", { status: 200 }),
  });
  const first = fetchEvent(new Request(mp3, { headers: { range: "bytes=2-5" } }));
  assert.equal((await first.responded).status, 206);
  await first.settle();
  assert.equal(stores.get("wcd-runtime-media-v1")?.size ?? 0, 0, "206 partial not stored");
  mode = "full"; // server ignores range -> full body may be cached
  const second = fetchEvent(new Request(mp3, { headers: { range: "bytes=2-5" } }));
  assert.equal((await second.responded).status, 200);
  await second.settle();
  assert.equal(stores.get("wcd-runtime-media-v1")?.size, 1, "full 200 stored for later seeks");
});

test("SW status: request mid-install waits, restart answer probed from shell cache", async () => {
  let release;
  const gate = new Promise((r) => { release = r; });
  const { fire, cacheFor } = makeSw({
    fetchImpl: async (req) => {
      await gate;
      return new URL(req.url).pathname === "/icon-512.png"
        ? new Response("nope", { status: 404 })
        : new Response("ok", { status: 200 });
    },
  });
  let installDone;
  fire("install", { waitUntil: (p) => { installDone = p; } });
  const replies = [];
  let statusDone;
  fire("message", {
    data: { type: "wcd-sw-status" },
    source: { postMessage: (m) => replies.push(m) },
    waitUntil: (p) => { statusDone = p; },
  });
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(replies.length, 0, "no premature clean answer while install runs");
  release();
  await installDone; await statusDone;
  assert.deepEqual([...replies[0].failures], ["/icon-512.png"]);
  // Restart: fresh worker, meta status wiped -> probe shell cache truth.
  const sw2 = makeSw({ fetchImpl: async () => new Response("ok") });
  const shell = sw2.cacheFor("wcd-shell-testbuild9");
  for (const path of ["/", "/manifest.webmanifest", "/favicon.svg", "/icon-192.png", "/icon-maskable-512.png"])
    await shell.put(new Request(new URL(path, "https://wcd.test")), new Response("ok"));
  const replies2 = [];
  let done2;
  sw2.fire("message", {
    data: { type: "wcd-sw-status" },
    source: { postMessage: (m) => replies2.push(m) },
    waitUntil: (p) => { done2 = p; },
  });
  await done2;
  assert.deepEqual([...replies2[0].failures], ["/icon-512.png"], "probed, not guessed clean");
});

test("page asks newest worker first and re-asks on controllerchange", () => {
  const app = read("src/game/GameApp.tsx");
  assert.match(app, /reg\.installing \?\? reg\.waiting \?\? reg\.active/);
  assert.match(app, /controllerchange/);
});

test("title: card capped for note+tag, note is one short line, container scrolls", () => {
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /max-h-\[calc\(100dvh-6\.5rem\)\]/);
  assert.match(overlay, /Offline copy incomplete \(\{swFailures\.length\} missing\)/);
  assert.ok(!overlay.includes("did not cache) — the game still plays"), "long note gone");
  assert.match(overlay, /data-pad-scope="title" className="[^"]*overflow-y-auto/);
});

test("audio test is deterministic: fake timers, no wall-clock waits/polling", () => {
  const audio = read("scripts/audio.test.mjs");
  assert.match(audio, /mock\.timers\.enable/);
  assert.ok(!audio.includes("await wait("), "no real-timer waits");
  assert.ok(!audio.includes("Poll instead"), "no polling loop");
});

test("stale notes corrected: rc56/rc55 headings, SW eviction wording", () => {
  const notes = read("docs/RELEASE_NOTES.md");
  assert.match(notes, /## rc56-playtest8 \(playtest-8 fix-all\)/);
  assert.match(notes, /## rc55-playtest7 \(playtest-7 fix-all\)/);
  assert.ok(!read("public/sw.js").includes("(oldest-first eviction)"));
});

test("build tag rc60-playtest12 + approvals/holds unchanged", async () => {
  const { BUILD_TAG } = await import("../src/game/build.ts").catch(() => ({}));
  if (BUILD_TAG) assert.equal(BUILD_TAG, "rc60-playtest12");
  assert.ok(read("README.md").includes("Build tag: `rc60-playtest12`"));
  assert.match(read("docs/RELEASE_NOTES.md"), /Current build tag: `rc60-playtest12`/);
  const all = read("README.md") + read("docs/RELEASE_NOTES.md");
  assert.match(all, /WCD-2780 held/);
  assert.match(all, /PARKS_SAMPLE_ON=false/);
});
