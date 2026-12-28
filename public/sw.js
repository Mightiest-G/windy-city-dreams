/* Windy City Dreams offline shell (playtest-4).
 * Navigations: network-first, cached page as the offline fallback (never a
 * stale game when online). Hashed /assets/*, fonts and icons: cache-first
 * (immutable by name). R2 models/art/audio: cache-first with a capped runtime
 * cache so a repeat visit — or a train tunnel — does not re-download the city.
 * Bump SHELL_VERSION when this file's strategy changes; old caches are dropped
 * on activate. Saves live in localStorage and are never touched here.
 */
const SHELL_VERSION = "wcd-shell-v1";
const RUNTIME = "wcd-runtime-v1";
const RUNTIME_MAX = 160;
const SHELL = ["/", "/manifest.webmanifest", "/favicon.svg", "/icon-192.png", "/icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_VERSION)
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
            .filter((key) => key !== SHELL_VERSION && key !== RUNTIME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function trimRuntime(cache) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - RUNTIME_MAX; i += 1) await cache.delete(keys[i]);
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
          caches.open(SHELL_VERSION).then((cache) => cache.put("/", copy));
          return response;
        })
        .catch(() => caches.match("/", { ignoreSearch: true })),
    );
    return;
  }

  const sameOrigin = url.origin === self.location.origin;
  const isAsset =
    sameOrigin &&
    (url.pathname.startsWith("/assets/") ||
      url.pathname.startsWith("/fonts/") ||
      /\.(?:png|svg|webmanifest|woff2)$/.test(url.pathname));
  const isR2Asset =
    url.hostname.endsWith(".r2.dev") && /\.(?:glb|mp3|jpg|png|json|woff2)$/.test(url.pathname);
  if (!isAsset && !isR2Asset) return;

  event.respondWith(
    caches.open(isR2Asset ? RUNTIME : SHELL_VERSION).then(async (cache) => {
      const hit = await cache.match(request, { ignoreSearch: isAsset });
      if (hit) return hit;
      const response = await fetch(request);
      if (response.ok) {
        await cache.put(request, response.clone());
        if (isR2Asset) await trimRuntime(cache);
      }
      return response;
    }),
  );
});
