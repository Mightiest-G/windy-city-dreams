// Bug463: /bronzeville is a localhost-only staging route. The client
// beforeLoad guard cannot change the SSR status, so a request
// middleware answers a real 404 on non-loopback hosts before the
// router renders anything. Loopback dev is untouched; every other
// path passes through.
import { createMiddleware, createStart } from "@tanstack/react-start";
import { bronzevilleServer404 } from "./game/bronzeville-stage";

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

export const startInstance = createStart(() => ({
  requestMiddleware: [bronzevilleGate],
}));
