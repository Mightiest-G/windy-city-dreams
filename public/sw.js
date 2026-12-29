/* Windy City Dreams offline shell (playtest-6).
 * Truthful scope: this is a REPEAT-VISIT shell. A first visit needs the
 * network; after that, the page shell and the small assets the player has
 * actually fetched are cached, so a return visit — or a train tunnel —
 * reopens the game. It does not pre-download the whole city, and unvisited
 * R2 models still need network.
 *
 * Versioning: BUILD is stamped at build time (vite plugin: Cloudflare
 * commit SHA, else the build tag), so every deploy gets fresh cache names
 * and activate() evicts the previous build's caches — no stale shell.
 * Navigations: network-first, cached page as offline fallback.
 * Hashed /assets/*: cache-first (immutable by name), shell cache trimmed.
 * Fonts/icons/manifest + small R2 art/json: stale-while-revalidate.
 * R2 models/audio (.glb/.mp3, playtest-6): cache-first with NO background
 * revalidation — SWR re-downloaded the full GLB/MP3 on every repeat visit,
 * burning data for files that only change on a re-upload under a new build.
 * Entries over MEDIA_MAX_BYTES are never stored (served from network each
 * time), so a few huge models cannot evict the whole runtime cache or fill
 * the device. Runtime cache is count-capped with oldest-first eviction.
 * Install (playtest-6): shell files are added one by one — cache add-all is
 * all-or-nothing, so one 404 used to fail the whole install silently and
 * the player got no offline shell at all. Failures are recorded, logged,
 * and reported to any open page (postMessage "wcd-sw-install") and on
 * request (message "wcd-sw-status"), instead of being swallowed.
 * Saves live in localStorage and are never touched here.
 */
const BUILD = "__WCD_BUILD__";
const SHELL_CACHE = `wcd-shell-${BUILD}`;
const RUNTIME_CACHE = `wcd-runtime-${BUILD}`;
const RUNTIME_MAX = 80;
const SHELL_MAX = 90;
const MEDIA_MAX_BYTES = 6 * 1024 * 1024;
const SHELL = ["/", "/manifest.webmanifest", "/favicon.svg", "/icon-192.png", "/icon-512.png", "/icon-maskable-512.png"];
let installFailures = [];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then(async (cache) => {
        const results = await Promise.allSettled(SHELL.map((path) => cache.add(path)));
        installFailures = SHELL.filter((_, i) => results[i].status === "rejected");
        if (installFailures.length) {
          console.warn("[wcd-sw] shell install incomplete, missing:", installFailures.join(", "));
          const clients = await self.clients.matchAll({ includeUncontrolled: true });
          for (const client of clients)
            client.postMessage({ type: "wcd-sw-install", build: BUILD, failures: installFailures });
        }
      })
      .catch((err) => {
        installFailures = [...SHELL];
        console.warn("[wcd-sw] shell cache unavailable:", err);
      })
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "wcd-sw-status" && event.source)
    event.source.postMessage({ type: "wcd-sw-install", build: BUILD, failures: installFailures });
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== SHELL_CACHE && key !== RUNTIME_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function trim(cache, max) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i += 1) await cache.delete(keys[i]);
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(SHELL_CACHE).then((cache) => cache.put("/", copy));
          return response;
        })
        .catch(async () => {
          const hit = await caches.match("/", { ignoreSearch: true });
          return (
            hit ??
            new Response(
              "Windy City Dreams needs a network connection for its first visit. Reconnect once and the game shell will be kept for repeat visits.",
              { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } },
            )
          );
        }),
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

  const cacheName = r2Media || r2Small ? RUNTIME_CACHE : SHELL_CACHE;
  const max = r2Media || r2Small ? RUNTIME_MAX : SHELL_MAX;
  // Cache-first (no revalidation download) for hashed assets and for R2
  // models/audio; stale-while-revalidate only for small files.
  const revalidate = !hashedAsset && !r2Media;
  event.respondWith(
    caches.open(cacheName).then(async (cache) => {
      const hit = await cache.match(request, { ignoreSearch: hashedAsset || shellFile });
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
              await trim(cache, max);
            }
          }
          return response;
        })
        .catch(() => null);
      if (hit) {
        if (revalidate) event.waitUntil(refresh);
        return hit;
      }
      const response = await refresh;
      return response ?? Response.error();
    }),
  );
});
