/**
 * Dev-only Vite plugin serving the resolved app env at /__app-env, so
 * scripts/check-auth-invariant.mjs can compare what the running dev server
 * resolved against what the next build will resolve. Restored 2026-12-26
 * (pre-361 blocker: check:auth imported this missing module).
 */
import { mergeAppEnv, readAppEnv } from "./with-app-env.mjs";

export const APP_ENV_ROUTE = "/__app-env";

/** Only non-secret, client-visible keys are ever served. */
const SERVED_KEYS = ["VITE_AUTH_ENABLED"];

export function appEnvPayload(env = mergeAppEnv(readAppEnv(), process.env)) {
  const out = {};
  for (const key of SERVED_KEYS) if (env[key] !== undefined) out[key] = String(env[key]);
  return out;
}

export function appEnvPlugin() {
  return {
    name: "wcd-app-env",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use(APP_ENV_ROUTE, (_req, res) => {
        res.setHeader("content-type", "application/json");
        res.end(JSON.stringify(appEnvPayload()));
      });
    },
  };
}

export default appEnvPlugin;
