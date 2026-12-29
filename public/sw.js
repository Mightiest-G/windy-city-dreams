/* Windy City Dreams offline shell (playtest-8).
 * Truthful scope: this is a REPEAT-VISIT shell. A first visit needs the
 * network; after that, the page shell and the small assets the player has
 * actually fetched are cached, so a return visit — or a train tunnel —
 * reopens the game. It does not pre-download the whole city, and unvisited
 * R2 models still need network.
 *
 * Versioning (playtest-7): BUILD is stamped at build time (vite plugin:
 * Cloudflare commit SHA, else the build tag). Only the SHELL cache is
 * per-build; the R2 media cache has a STABLE name and survives deploys, so
 * a version bump no longer wipes every cached model/audio file and forces
 * a full re-download. Activate migrates entries out of the old per-build
 * runtime caches (pre-playtest-7 naming) into the stable one, then evicts
 * the previous shell/runtime generations.
 * Navigations: network-first; only an OK response for "/" is kept as the
 * offline shell (a 404/500 used to poison the cached shell), and a non-OK
 * network answer falls back to the cached shell when one exists.
 * Hashed /assets/*: cache-first (immutable by name), shell cache trimmed.
 * Fonts/icons/manifest + small R2 art/json: stale-while-revalidate.
 * R2 models/audio (.glb/.mp3): cache-first with NO fetch at all on a hit
 * (playtest-7: the refresh fetch used to be created unconditionally before
 * the hit check, so every repeat visit re-downloaded the full file even
 * though the response was discarded). Entries over MEDIA_MAX_BYTES are
 * never stored; the runtime cache is capped by COUNT and by total BYTES
 * (oldest-first eviction), so 80 near-cap files cannot fill the device.
 * Install: shell files are added one by one — cache add-all is
 * all-or-nothing, so one 404 used to fail the whole install silently.
 * Failures are persisted in a meta cache (playtest-7: the in-memory list
 * died with the worker, so a later status request always answered
 * "no failures"), logged, reported to open pages, and answered on request.
 * Saves live in localStorage and are never touched here.
 *
 * Playtest-8: the shell trim protects "/" and the install shell files
 * (they were the oldest entries, so the trim evicted the offline shell
 * itself first); runtime eviction is least-recently-USED (hits refresh
 * recency in a meta LRU map), not oldest-inserted, so a model played
 * every day is not evicted for one downloaded once; a clean install
 * broadcasts an empty failure list so a stale title note clears, and a
 * persisted status from another build is never reported as current;
 * media is stored in the background after the response is returned
 * (awaiting cache.put delayed first byte), and the size gate reads the
 * actual decoded bytes, so a missing/compressed content-length neither
 * blocks caching nor lets an oversize body in.
 */
const BUILD = "__WCD_BUILD__";
const SHELL_CACHE = `wcd-shell-${BUILD}`;
const RUNTIME_CACHE = "wcd-runtime-media-v1";
const META_CACHE = "wcd-sw-meta-v1";
const STATUS_KEY = "/__wcd_sw_status__";
const LRU_KEY = "/__wcd_runtime_lru__";
const RUNTIME_MAX = 80;
const RUNTIME_MAX_BYTES = 48 * 1024 * 1024;
const SHELL_MAX = 90;
const MEDIA_MAX_BYTES = 6 * 1024 * 1024;
const SHELL = ["/", "/manifest.webmanifest", "/favicon.svg", "/icon-192.png", "/icon-512.png", "/icon-maskable-512.png"];
let installFailures = [];

async function persistInstallStatus() {
  try {
    const cache = await caches.open(META_CACHE);
    await cache.put(
      STATUS_KEY,
      new Response(JSON.stringify({ build: BUILD, failures: installFailures }), {
        headers: { "Content-Type": "application/json" },
      }),
    );
  } catch { /* status persistence is best-effort; the console warning stands */ }
}

async function readInstallStatus() {
  try {
    const cache = await caches.open(META_CACHE);
    const hit = await cache.match(STATUS_KEY);
    if (hit) {
      const data = await hit.json();
      // A status persisted by a previous build must not be reported as
      // this build's (playtest-8): stale failures kept the title note up
      // after a clean deploy.
      if (data && data.build === BUILD && Array.isArray(data.failures)) return data;
    }
  } catch { /* fall through to the in-memory list */ }
  return { build: BUILD, failures: installFailures };
}

let lruChain = Promise.resolve();
function withLru(fn) {
  lruChain = lruChain.then(fn, fn).catch(() => {});
  return lruChain;
}
async function readLru(cache) {
  try {
    const hit = await cache.match(LRU_KEY);
    if (hit) {
      const data = await hit.json();
      if (data && typeof data === "object") return data;
    }
  } catch { /* start fresh */ }
  return {};
}
async function writeLru(cache, lru) {
  await cache.put(
    LRU_KEY,
    new Response(JSON.stringify(lru), { headers: { "Content-Type": "application/json" } }),
  ).catch(() => {});
}
/** Refresh a runtime entry's recency (playtest-8 LRU eviction). */
function touchRuntime(url) {
  return withLru(async () => {
    const cache = await caches.open(META_CACHE);
    const lru = await readLru(cache);
    lru[url] = Date.now();
    await writeLru(cache, lru);
  });
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then(async (cache) => {
        const results = await Promise.allSettled(SHELL.map((path) => cache.add(path)));
        installFailures = SHELL.filter((_, i) => results[i].status === "rejected");
        await persistInstallStatus();
        if (installFailures.length)
          console.warn("[wcd-sw] shell install incomplete, missing:", installFailures.join(", "));
        // Broadcast even when clean (playtest-8): an empty list is how a
        // title note left by a previous build's failure gets cleared.
        const clients = await self.clients.matchAll({ includeUncontrolled: true });
        for (const client of clients)
          client.postMessage({ type: "wcd-sw-install", build: BUILD, failures: installFailures });
      })
      .catch(async (err) => {
        installFailures = [...SHELL];
        await persistInstallStatus();
        console.warn("[wcd-sw] shell cache unavailable:", err);
      })
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "wcd-sw-status" && event.source) {
    const source = event.source;
    event.waitUntil(
      readInstallStatus().then((status) =>
        source.postMessage({ type: "wcd-sw-install", build: status.build, failures: status.failures }),
      ),
    );
  }
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      // Migrate media out of pre-playtest-7 per-build runtime caches into
      // the stable cache before deleting them, so this deploy (and every
      // later one) keeps the player's downloaded models/audio.
      const legacy = keys.filter((key) => key.startsWith("wcd-runtime-") && key !== RUNTIME_CACHE);
      if (legacy.length) {
        const target = await caches.open(RUNTIME_CACHE);
        for (const key of legacy) {
          try {
            const old = await caches.open(key);
            for (const request of await old.keys()) {
              if (await target.match(request)) continue;
              const response = await old.match(request);
              if (response) await target.put(request, response).catch(() => {});
            }
          } catch { /* one unreadable legacy cache must not block activation */ }
        }
        await trimRuntime(target).catch(() => {});
      }
      await Promise.all(
        keys
          .filter((key) => key !== SHELL_CACHE && key !== RUNTIME_CACHE && key !== META_CACHE)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

async function trim(cache, max) {
  // Playtest-8: never evict the install shell — "/" was inserted first,
  // so oldest-first trimming deleted the offline shell before any asset.
  const keys = await cache.keys();
  let excess = keys.length - max;
  for (const request of keys) {
    if (excess <= 0) break;
    if (SHELL.includes(new URL(request.url).pathname)) continue;
    await cache.delete(request);
    excess -= 1;
  }
}

/** Runtime trim: count cap AND total-byte cap, least-recently-used first
 * (playtest-8; oldest-inserted evicted daily-played models). Entries with
 * no LRU stamp (pre-playtest-8) count as oldest. */
async function trimRuntime(cache) {
  const keys = await cache.keys();
  const sizes = new Map();
  let total = 0;
  for (const request of keys) {
    let size = 0;
    try {
      const hit = await cache.match(request);
      size = Number(hit?.headers.get("content-length") || 0);
      if (!(size > 0) && hit) size = (await hit.blob()).size;
    } catch { size = 0; }
    sizes.set(request.url, size);
    total += size;
  }
  let count = keys.length;
  if (count <= RUNTIME_MAX && total <= RUNTIME_MAX_BYTES) return;
  await withLru(async () => {
    const meta = await caches.open(META_CACHE);
    const lru = await readLru(meta);
    const order = [...keys].sort((a, b) => (lru[a.url] || 0) - (lru[b.url] || 0));
    for (const request of order) {
      if (count <= RUNTIME_MAX && total <= RUNTIME_MAX_BYTES) break;
      await cache.delete(request);
      delete lru[request.url];
      total -= sizes.get(request.url) || 0;
      count -= 1;
    }
    // Prune stamps for entries already gone so the map cannot grow forever.
    const alive = new Set((await cache.keys()).map((r) => r.url));
    for (const url of Object.keys(lru)) if (!alive.has(url)) delete lru[url];
    await writeLru(meta, lru);
  });
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);
          if (response.ok && url.pathname === "/") {
            const copy = response.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put("/", copy)).catch(() => {});
            return response;
          }
          if (!response.ok) {
            // A server error must not replace (or be served over) a good
            // cached shell; only cache OK shell responses.
            const hit = await caches.match("/", { ignoreSearch: true });
            if (hit) return hit;
          }
          return response;
        } catch {
          const hit = await caches.match("/", { ignoreSearch: true });
          return (
            hit ??
            new Response(
              "Windy City Dreams needs a network connection for its first visit. Reconnect once and the game shell will be kept for repeat visits.",
              { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } },
            )
          );
        }
      })(),
    );
    return;
  }

  const sameOrigin = url.origin === self.location.origin;
  const hashedAsset = sameOrigin && url.pathname.startsWith("/assets/");
  const shellFile =
    sameOrigin &&
    (url.pathname.startsWith("/fonts/") || /\.(?:png|svg|webmanifest|woff2)$/.test(url.pathname));
  const r2Media = url.hostname.endsWith(".r2.dev") && /\.(?:glb|mp3)$/.test(url.pathname);
  const r2Small = url.hostname.endsWith(".r2.dev") && /\.(?:jpg|png|json|woff2)$/.test(url.pathname);
  if (!hashedAsset && !shellFile && !r2Media && !r2Small) return;

  const isRuntime = r2Media || r2Small;
  const cacheName = isRuntime ? RUNTIME_CACHE : SHELL_CACHE;
  // Cache-first (no revalidation download) for hashed assets and for R2
  // models/audio; stale-while-revalidate only for small files.
  const revalidate = !hashedAsset && !r2Media;
  event.respondWith(
    caches.open(cacheName).then(async (cache) => {
      const hit = await cache.match(request, { ignoreSearch: hashedAsset || shellFile });
      // Playtest-7: no fetch is created on a cache-first hit. Creating the
      // refresh promise unconditionally re-downloaded every GLB/MP3 on
      // every repeat visit and threw the bytes away.
      if (hit && !revalidate) {
        if (isRuntime) event.waitUntil(touchRuntime(request.url));
        return hit;
      }
      // Playtest-8: storing happens in the background from a clone, after
      // the response is on its way to the page — awaiting cache.put used
      // to hold first byte until the whole file was written to disk. The
      // media size gate measures the decoded body itself: content-length
      // may be absent (chunked) or compressed, so it is only an early
      // bail-out for absurd sizes, never the verdict.
      const store = async (response) => {
        if (!response.ok) return;
        try {
          if (r2Media) {
            const len = Number(response.headers.get("content-length") || 0);
            if (len > MEDIA_MAX_BYTES * 4) return;
            const blob = await response.blob();
            if (blob.size > MEDIA_MAX_BYTES) return;
            const headers = new Headers(response.headers);
            headers.delete("content-encoding");
            headers.set("content-length", String(blob.size));
            await cache.put(request, new Response(blob, { status: response.status, headers }));
          } else {
            await cache.put(request, response);
          }
          if (isRuntime) {
            await touchRuntime(request.url);
            await trimRuntime(cache);
          } else await trim(cache, SHELL_MAX);
        } catch { /* caching is best-effort; the page already has its bytes */ }
      };
      const refresh = fetch(request).catch(() => null);
      if (hit) {
        event.waitUntil(refresh.then((response) => response && store(response.clone())));
        if (isRuntime) event.waitUntil(touchRuntime(request.url));
        return hit;
      }
      const response = await refresh;
      if (!response) return Response.error();
      event.waitUntil(store(response.clone()));
      return response;
    }),
  );
});
