/* Windy City Dreams offline shell (playtest-14 comment accuracy;
 * behavior last changed playtest-12).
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
 * runtime caches (pre-playtest-7 naming) into the stable one, then deletes
 * ONLY this game's own previous wcd-* caches (playtest-12 origin safety:
 * foreign caches sharing the origin are never touched — see activate).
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
 * (least-recently-used eviction, playtest-8), so 80 near-cap files
 * cannot fill the device.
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
 *
 * Playtest-10: LRU stamps are throttled (a hit used to rewrite the
 * whole stamp map in the meta cache on every model/audio fetch) and
 * runtime put+stamp+trim run as ONE serialized job, so a trim can no
 * longer evict a file whose stamp was still queued behind it; the
 * trim only reads blob sizes for entries with no content-length.
 * Navigate fallback reads only THIS build's shell cache (a waiting
 * update's predecessor shell could answer a 500/offline navigation)
 * and the shell overwrite is waitUntil'd so it actually lands.
 *
 * Playtest-9: Range requests (audio seeking) are answered with a real
 * 206 slice of the cached full file, or passed to the network; a 206
 * partial is NEVER stored (cache.put rejects it, and keying a partial
 * under the full URL would poison later full reads) — only status 200
 * responses are cached. Status reporting has no race: a status request
 * that arrives while install is still running waits for it to settle
 * instead of answering "no failures" from the empty in-memory list, and
 * when no persisted status matches this build (worker restart, meta
 * cleared) the answer is probed from the shell cache itself rather
 * than guessed clean.
 *
 * Playtest-11: small R2 art/json has a 2MB decoded per-file store cap
 * (oversize is served, never stored — it evicted models/audio) and
 * stale-while-revalidate revalidates at most once per 6h per entry
 * via a cached-at stamp; hashed bundles and the install shell are
 * cap-exempt.
 *
 * Playtest-12: activate deletes ONLY wcd-* caches (the old filter
 * deleted every non-current cache on the origin, wiping other
 * apps/tools sharing it on every deploy). The current shell, the
 * stable runtime media cache, and the meta cache always survive.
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
// Playtest-11: "small" R2 art/json had NO per-file cap — one huge
// png/jpg landed in the runtime cache and evicted models/audio to
// fit the byte budget. Small means small: over this, never stored.
// Revalidation is throttled too: stale-while-revalidate fetched the
// full file on EVERY hit (every scene load, every visit).
const SMALL_MAX_BYTES = 2 * 1024 * 1024;
const REVALIDATE_MS = 6 * 60 * 60 * 1000;
const CACHED_AT = "x-wcd-cached-at";
const SHELL = ["/", "/manifest.webmanifest", "/favicon.svg", "/icon-192.png", "/icon-512.png", "/icon-maskable-512.png"];
let installFailures = [];
let installSettled = null; // playtest-9: status requests wait on this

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
  // Playtest-9: no persisted status for this build (restart / meta
  // cleared). Probe the shell cache — what is actually cached is the
  // truth; the in-memory list is empty after a restart and answering
  // from it claimed a clean shell that might not exist.
  try {
    const shell = await caches.open(SHELL_CACHE);
    const missing = [];
    for (const path of SHELL) if (!(await shell.match(path))) missing.push(path);
    return { build: BUILD, failures: missing };
  } catch {
    return { build: BUILD, failures: installFailures };
  }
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
/** Stamp a runtime entry's recency. Caller holds the LRU chain. */
const lastTouch = new Map();
async function stampRuntime(url) {
  lastTouch.set(url, Date.now());
  const cache = await caches.open(META_CACHE);
  const lru = await readLru(cache);
  lru[url] = lastTouch.get(url);
  await writeLru(cache, lru);
}
/**
 * Refresh a runtime entry's recency (playtest-8 LRU eviction),
 * throttled (playtest-10): every hit used to rewrite the whole stamp
 * map — a scene with dozens of models churned the meta cache and
 * queued dozens of waitUntil jobs per visit. One stamp a minute per
 * URL is plenty for eviction order.
 */
function touchRuntime(url) {
  const now = Date.now();
  if (now - (lastTouch.get(url) || 0) < 60_000) return Promise.resolve();
  lastTouch.set(url, now);
  return withLru(() => stampRuntime(url));
}

self.addEventListener("install", (event) => {
  installSettled = caches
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
      .then(() => self.skipWaiting());
  event.waitUntil(installSettled);
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "wcd-sw-status" && event.source) {
    const source = event.source;
    event.waitUntil(
      // Playtest-9: never answer mid-install from the empty list.
      Promise.resolve(installSettled)
        .catch(() => {})
        .then(readInstallStatus)
        .then((status) =>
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
      // Playtest-12 origin safety: delete ONLY our own wcd-* caches.
      // The old filter deleted every cache on the origin that was not
      // ours — another app/tool sharing the origin (preview host,
      // local dev, a future sibling game) lost its offline storage
      // on every WCD deploy.
      await Promise.all(
        keys
          .filter(
            (key) =>
              key.startsWith("wcd-") &&
              key !== SHELL_CACHE &&
              key !== RUNTIME_CACHE &&
              key !== META_CACHE,
          )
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
function trimRuntime(cache) {
  return withLru(() => trimRuntimeLocked(cache));
}
/** Caller holds the LRU chain (playtest-10: put+stamp+trim are one job). */
async function trimRuntimeLocked(cache) {
  const keys = await cache.keys();
  const sizes = new Map();
  let total = 0;
  const unknown = [];
  for (const request of keys) {
    let size = 0;
    try {
      const hit = await cache.match(request);
      size = Number(hit?.headers.get("content-length") || 0);
      // Playtest-10: only entries with no content-length need a blob
      // read; reading every cached file's size on every store was the
      // other half of the LRU churn.
      if (!(size > 0) && hit) unknown.push([request, hit]);
    } catch { size = 0; }
    sizes.set(request.url, size);
    total += size;
  }
  let count = keys.length;
  if (count <= RUNTIME_MAX && total <= RUNTIME_MAX_BYTES && !unknown.length) return;
  for (const [request, hit] of unknown) {
    let size = 0;
    try { size = (await hit.blob()).size; } catch { size = 0; }
    sizes.set(request.url, size);
    total += size;
  }
  if (count <= RUNTIME_MAX && total <= RUNTIME_MAX_BYTES) return;
  await (async () => {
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
  })();
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  if (request.mode === "navigate" && url.origin === self.location.origin) {
    event.respondWith(
      (async () => {
        // Playtest-10: fall back to THIS build's shell only — the old
        // caches.match searched every cache, so a previous build's
        // shell (still present while an update waits) could answer a
        // 500/offline navigation with stale HTML.
        const shellHit = async () => {
          const shell = await caches.open(SHELL_CACHE);
          return shell.match("/", { ignoreSearch: true });
        };
        try {
          const response = await fetch(request);
          if (response.ok && url.pathname === "/") {
            const copy = response.clone();
            // waitUntil: the overwrite must land before the worker is
            // terminated, or the offline shell stays a build behind.
            event.waitUntil(
              caches.open(SHELL_CACHE).then((cache) => cache.put("/", copy)).catch(() => {}),
            );
            return response;
          }
          if (!response.ok) {
            // A server error must not replace (or be served over) a good
            // cached shell; only cache OK shell responses.
            const hit = await shellHit();
            if (hit) return hit;
          }
          return response;
        } catch {
          const hit = await shellHit();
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

  // Playtest-9 Range (audio seeking): serve a real 206 slice from the
  // cached full file; on a miss pass the range to the network and cache
  // only if the server ignored the range and sent the full 200. Other
  // range requests bypass the cache entirely — answering a range with a
  // cached 200 breaks media seeking in some browsers.
  const range = request.headers.get("range");
  if (range && !r2Media) return;
  if (range && r2Media) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(RUNTIME_CACHE);
        const hit = await cache.match(request, { ignoreSearch: false });
        if (hit) {
          const blob = await hit.blob();
          const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
          if (m && (m[1] || m[2])) {
            let start = m[1] ? Number(m[1]) : Math.max(0, blob.size - Number(m[2]));
            let end = m[1] && m[2] ? Math.min(Number(m[2]), blob.size - 1) : blob.size - 1;
            if (start >= blob.size)
              return new Response(null, {
                status: 416,
                headers: { "Content-Range": `bytes */${blob.size}` },
              });
            if (end < start) end = start;
            const slice = blob.slice(start, end + 1);
            const headers = new Headers(hit.headers);
            headers.set("Content-Range", `bytes ${start}-${end}/${blob.size}`);
            headers.set("Content-Length", String(slice.size));
            headers.set("Accept-Ranges", "bytes");
            event.waitUntil(touchRuntime(request.url));
            return new Response(slice, { status: 206, headers });
          }
          return hit;
        }
        const response = await fetch(request).catch(() => null);
        if (!response) return Response.error();
        if (response.status === 200) {
          // Server ignored the range: full body may be cached (size gate
          // mirrors the normal media store path).
          const copy = response.clone();
          event.waitUntil(
            (async () => {
              try {
                const blob = await copy.blob();
                if (blob.size > MEDIA_MAX_BYTES) return;
                const headers = new Headers(copy.headers);
                headers.delete("content-encoding");
                headers.set("content-length", String(blob.size));
                await withLru(async () => {
                  await cache.put(new Request(request.url), new Response(blob, { status: 200, headers }));
                  await stampRuntime(request.url);
                  await trimRuntimeLocked(cache);
                });
              } catch { /* best-effort */ }
            })(),
          );
        }
        return response; // 206 partials are returned, never stored
      })(),
    );
    return;
  }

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
        // Playtest-9: only a full 200 may be cached. A 206 partial keyed
        // under the full URL would poison later reads (and cache.put
        // rejects 206 anyway, silently, before this guard).
        if (response.status !== 200) return;
        try {
          if (r2Media) {
            const len = Number(response.headers.get("content-length") || 0);
            if (len > MEDIA_MAX_BYTES * 4) return;
            const blob = await response.blob();
            if (blob.size > MEDIA_MAX_BYTES) return;
            const headers = new Headers(response.headers);
            headers.delete("content-encoding");
            headers.set("content-length", String(blob.size));
            const stored = new Response(blob, { status: response.status, headers });
            // Playtest-10: put + stamp + trim as one serialized job —
            // split across the chain, a trim could evict this file
            // before its stamp landed (it read as oldest).
            await withLru(async () => {
              await cache.put(request, stored);
              await stampRuntime(request.url);
              await trimRuntimeLocked(cache);
            });
          } else if (isRuntime) {
            // Playtest-11 small-art cap: measure decoded bytes like
            // media; oversize art is served, never stored.
            const len = Number(response.headers.get("content-length") || 0);
            if (len > SMALL_MAX_BYTES * 4) return;
            const blob = await response.blob();
            if (blob.size > SMALL_MAX_BYTES) return;
            const headers = new Headers(response.headers);
            headers.delete("content-encoding");
            headers.set("content-length", String(blob.size));
            headers.set(CACHED_AT, String(Date.now()));
            const stored = new Response(blob, { status: response.status, headers });
            await withLru(async () => {
              await cache.put(request, stored);
              await stampRuntime(request.url);
              await trimRuntimeLocked(cache);
            });
          } else {
            const blob = await response.blob();
            // Hashed bundles + install shell are exempt: the offline
            // shell must not break the day a chunk crosses the cap.
            if (blob.size > SMALL_MAX_BYTES && !hashedAsset && !SHELL.includes(url.pathname)) return;
            const headers = new Headers(response.headers);
            headers.delete("content-encoding");
            headers.set("content-length", String(blob.size));
            headers.set(CACHED_AT, String(Date.now()));
            await cache.put(request, new Response(blob, { status: response.status, headers }));
            await trim(cache, SHELL_MAX);
          }
        } catch { /* caching is best-effort; the page already has its bytes */ }
      };
      if (hit) {
        // Playtest-11: revalidate at most every REVALIDATE_MS per
        // entry (stamped at store time). Fresh hits fetch nothing;
        // legacy entries with no stamp revalidate once and gain one.
        const cachedAt = Number(hit.headers.get(CACHED_AT) || 0);
        if (!cachedAt || Date.now() - cachedAt > REVALIDATE_MS) {
          const refresh = fetch(request).catch(() => null);
          event.waitUntil(refresh.then((response) => response && store(response.clone())));
        }
        if (isRuntime) event.waitUntil(touchRuntime(request.url));
        return hit;
      }
      const refresh = fetch(request).catch(() => null);
      const response = await refresh;
      if (!response) return Response.error();
      event.waitUntil(store(response.clone()));
      return response;
    }),
  );
});
