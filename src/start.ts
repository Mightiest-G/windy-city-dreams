// Bug463: /bronzeville is a localhost-only staging route. The client
// beforeLoad guard cannot change the SSR status, so a request
// middleware answers a real 404 on non-loopback hosts before the
// router renders anything. Loopback dev is untouched; every other
// path passes through.
import { createMiddleware, createStart } from "@tanstack/react-start";
import { bronzevilleServer404 } from "./game/bronzeville-stage";
import { CSP } from "./game/csp";

const bronzevilleGate = createMiddleware({ type: "request" }).server(
  async ({ request, pathname, next }) => {
    let hostname = "";
    try {
      hostname = new URL(request.url).hostname;
    } catch {
      hostname = "";
    }
    if (bronzevilleServer404(pathname, hostname))
      return new Response("Not found", { status: 404 });
    return next();
  },
);

// Playtest-4: security headers on SSR responses (public/_headers covers the
// static side on Cloudflare Pages; keep the CSP copies identical, see csp.ts).
const securityHeaders = createMiddleware({ type: "request" }).server(async ({ next }) => {
  const result = await next();
  const headers = new Headers(result.response.headers);
  headers.set("Content-Security-Policy", CSP);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");
  return { ...result, response: new Response(result.response.body, { status: result.response.status, statusText: result.response.statusText, headers }) };
});

export const startInstance = createStart(() => ({
  requestMiddleware: [bronzevilleGate, securityHeaders],
}));
