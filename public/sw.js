/* Windy City Dreams offline shell (playtest-7).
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
 */
const BUILD = "__WCD_BUILD__";
const SHELL_CACHE = `wcd-shell-${BUILD}`;
const RUNTIME_CACHE = "wcd-runtime-media-v1";
const META_CACHE = "wcd-sw-meta-v1";
const STATUS_KEY = "/__wcd_sw_status__";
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
      if (data && Array.isArray(data.failures)) return data;
    }
  } catch { /* fall through to the in-memory list */ }
  return { build: BUILD, failures: installFailures };
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then(async (cache) => {
        const results = await Promise.allSettled(SHELL.map((path) => cache.add(path)));
        installFailures = SHELL.filter((_, i) => results[i].status === "rejected");
        await persistInstallStatus();
        if (installFailures.length) {
          console.warn("[wcd-sw] shell install incomplete, missing:", installFailures.join(", "));
          const clients = await self.clients.matchAll({ includeUncontrolled: true });
          for (const client of clients)
            client.postMessage({ type: "wcd-sw-install", build: BUILD, failures: installFailures });
        }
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
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i += 1) await cache.delete(keys[i]);
}

/** Runtime trim: count cap AND total-byte cap, oldest first. */
async function trimRuntime(cache) {
  const keys = await cache.keys();
  const sizes = [];
  let total = 0;
  for (const request of keys) {
    let size = 0;
    try {
      const hit = await cache.match(request);
      size = Number(hit?.headers.get("content-length") || 0);
      if (!(size > 0) && hit) size = (await hit.blob()).size;
    } catch { size = 0; }
    sizes.push(size);
    total += size;
  }
  let count = keys.length;
  for (let i = 0; i < keys.length && (count > RUNTIME_MAX || total > RUNTIME_MAX_BYTES); i += 1) {
    await cache.delete(keys[i]);
    total -= sizes[i];
    count -= 1;
  }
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
      if (hit && !revalidate) return hit;
      const refresh = fetch(request)
        .then(async (response) => {
          if (response.ok) {
            const len = Number(response.headers.get("content-length") || 0);
            // Never store huge media; unknown length on media is treated
            // as huge (chunked R2 responses still carry content-length,
            // so this only bites when the size truly is unknowable).
            const tooBig = r2Media && !(len > 0 && len <= MEDIA_MAX_BYTES);
            if (!tooBig) {
              await cache.put(request, response.clone()).catch(() => {});
              if (isRuntime) await trimRuntime(cache).catch(() => {});
              else await trim(cache, SHELL_MAX);
            }
          }
          return response;
        })
        .catch(() => null);
      if (hit) {
        event.waitUntil(refresh);
        return hit;
      }
      const response = await refresh;
      return response ?? Response.error();
    }),
  );
});
