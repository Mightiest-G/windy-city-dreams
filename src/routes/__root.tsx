import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import appCss from "../styles.css?url";

const APP_NAME = "Windy City Dreams";

// Playtest-15 shell watchdog: if the entry JS chunk fails (stale
// cached HTML pointing at a deleted hashed chunk after a deploy,
// dropped connection, blocked script), the SSR title card used to
// sit forever with no message and no way out. This inline script
// needs no app chunk: after a grace period (default 15s, slow
// networks included; ?shellwatch=<ms> overrides for tests) it
// reveals the fallback below unless the game has marked itself
// booted (window.__wcdBooted, set by GameApp on mount, which also
// hides the fallback if it booted late). CSP already allows
// inline script for TanStack hydration.
const SHELL_WATCHDOG = `(function(){var ms=15000;try{var q=new URLSearchParams(location.search).get("shellwatch");if(q){var n=parseInt(q,10);if(n>=300&&n<=60000)ms=n;}}catch(e){}setTimeout(function(){if(window.__wcdBooted)return;var el=document.getElementById("wcd-shell-fallback");if(el){el.style.display="block";var b=document.getElementById("wcd-shell-reload");if(b){b.addEventListener("click",function(){location.reload();});}}},ms);})();`;

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: APP_NAME },
      { name: "theme-color", content: "#141820" },
      {
        name: "description",
        content:
          "A narrative RPG in a compressed, fictionalized Chicago. Start on Alex's Bronzeville block, answer seven matches, and fight the story the dream factory tells about you.",
      },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/manifest.webmanifest" },
      // Fonts are same-origin (public/fonts, fetched from R2 at build time
      // by the vite plugin; @font-face in styles.css) — no third-party font request.
      // Playtest-12: preload the latin font subsets the title/body
      // actually paint with (font-display swap otherwise FOUTs the
      // title); latin-ext stays on-demand via unicode-range.
      {
        rel: "preload",
        href: "/fonts/fraunces-560-latin.woff2",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
      {
        rel: "preload",
        href: "/fonts/outfit-400-latin.woff2",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "icon", type: "image/png", sizes: "192x192", href: "/icon-192.png" },
      { rel: "icon", type: "image/png", sizes: "512x512", href: "/icon-512.png" },
    ],
  }),
  component: () => (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {/* No-JS fallback (playtest-5): the game is a JS app; a screen reader
            or browser without JavaScript gets the truth and the way in,
            instead of a silent title card. */}
        <noscript>
          <main>
            <h1>Windy City Dreams</h1>
            <p>
              A narrative RPG in a compressed, fictionalized Chicago. Alex, twenty-five,
              Bronzeville basement. Seven matches in one city. Sleep opens a factory that
              tells a worse story about you.
            </p>
            <p>
              This game needs JavaScript to play. With JavaScript on, it also offers a
              text and screen-reader mode (add ?text=1 to the address) that needs no 3D
              graphics: story, dialogue, phone, map travel and panels by button and keyboard.
            </p>
          </main>
        </noscript>
        {/* Playtest-15: shell-failure fallback, revealed only by the
            watchdog script below if the app never boots. Inline
            styles on purpose: it must read correctly even if the
            stylesheet chunk failed too. */}
        <div
          id="wcd-shell-fallback"
          role="alert"
          style={{
            display: "none",
            position: "fixed",
            inset: 0,
            zIndex: 60,
            background: "#141820",
            color: "#f2ead8",
            fontFamily: "system-ui, sans-serif",
            textAlign: "center",
            padding: "18vh 24px 24px",
          }}
        >
          <h1 style={{ fontSize: 28, margin: "0 0 12px" }}>Windy City Dreams</h1>
          <p style={{ maxWidth: 480, margin: "0 auto 10px", lineHeight: 1.5 }}>
            The game files did not finish loading, so the city cannot start yet. Your saves are
            kept in this browser and were not touched.
          </p>
          <p style={{ maxWidth: 480, margin: "0 auto 20px", lineHeight: 1.5 }}>
            Check your connection, then reload. If it keeps failing, a new version may have just
            been published — reloading picks it up.
          </p>
          <button
            id="wcd-shell-reload"
            type="button"
            style={{
              minHeight: 48,
              padding: "12px 32px",
              borderRadius: 999,
              border: 0,
              background: "#e8a33d",
              color: "#141820",
              fontSize: 17,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Reload the game
          </button>
          <p style={{ marginTop: 18 }}>
            <a href="/?text=1" style={{ color: "#e8a33d" }}>
              Try text / screen-reader mode (no 3D graphics)
            </a>
          </p>
        </div>
        <script dangerouslySetInnerHTML={{ __html: SHELL_WATCHDOG }} />
        <PreviewHostBridge />
        <AuthProvider>
          <Outlet />
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  ),
});
