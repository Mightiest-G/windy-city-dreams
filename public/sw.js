/* Windy City Dreams offline shell (playtest-5).
 * Truthful scope: this is a REPEAT-VISIT shell. A first visit needs the
 * network; after that, the page shell and the assets/models/audio the
 * player has actually fetched are cached, so a return visit — or a train
 * tunnel — reopens the game and the places already visited. It does not
 * pre-download the whole city, and unvisited R2 models still need network.
 *
 * Versioning: BUILD is stamped at build time (vite plugin: Cloudflare
 * commit SHA, else the build tag), so every deploy gets fresh cache names
 * and activate() evicts the previous build's caches — no stale shell.
 * Navigations: network-first, cached page as offline fallback.
 * Hashed /assets/*: cache-first (immutable by name), shell cache trimmed.
 * Fonts/icons/manifest + R2 models/art/audio: stale-while-revalidate —
 * served from cache at once, refreshed in the background, so an R2 file
 * replaced under the same URL heals on the next visit instead of being
 * pinned forever (playtest-4 was cache-first with no revalidation).
 * Runtime cache is count-capped with oldest-first eviction.
 * Saves live in localStorage and are never touched here.
 */
const BUILD = "__WCD_BUILD__";
const SHELL_CACHE = `wcd-shell-${BUILD}`;
const RUNTIME_CACHE = `wcd-runtime-${BUILD}`;
const RUNTIME_MAX = 120;
const SHELL_MAX = 90;
const SHELL = ["/", "/manifest.webmanifest", "/favicon.svg", "/icon-192.png", "/icon-512.png", "/icon-maskable-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting()),
  );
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
  const r2Asset =
    url.hostname.endsWith(".r2.dev") && /\.(?:glb|mp3|jpg|png|json|woff2)$/.test(url.pathname);
  if (!hashedAsset && !shellFile && !r2Asset) return;

  const cacheName = r2Asset ? RUNTIME_CACHE : SHELL_CACHE;
  const max = r2Asset ? RUNTIME_MAX : SHELL_MAX;
  event.respondWith(
    caches.open(cacheName).then(async (cache) => {
      const hit = await cache.match(request, { ignoreSearch: hashedAsset || shellFile });
      const refresh = fetch(request)
        .then(async (response) => {
          if (response.ok) {
            await cache.put(request, response.clone());
            await trim(cache, max);
          }
          return response;
        })
        .catch(() => null);
      if (hit) {
        // Stale-while-revalidate for everything not content-hashed; hashed
        // assets are immutable, so no background refresh for them.
        if (!hashedAsset) event.waitUntil(refresh);
        return hit;
      }
      const response = await refresh;
      return response ?? Response.error();
    }),
  );
});
