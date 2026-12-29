import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import appCss from "../styles.css?url";

const APP_NAME = "Windy City Dreams";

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
        <PreviewHostBridge />
        <AuthProvider>
          <Outlet />
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  ),
});
