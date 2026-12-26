#!/usr/bin/env node
/**
 * Production server entry: serves the Nitro build in .output/ (run `npm run build` first).
 * On Vercel the nitro "vercel" preset (vite.config.ts, VERCEL env) emits its own function
 * output instead; this entry is for a plain Node host / local publish smoke checks.
 * PORT/HOST env win; defaults match the preview port scripts/preview.mjs owns.
 */
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// Node v24 has no DOM ProgressEvent; a bundled dependency references it during SSR of
// GET /, logging "[unhandledRejection] ReferenceError: ProgressEvent is not defined".
// Install a minimal spec-shaped polyfill before importing the Nitro build (task 6).
globalThis.ProgressEvent ??= class ProgressEvent extends Event {
  constructor(type, init = {}) {
    super(type, init);
    this.lengthComputable = Boolean(init.lengthComputable);
    this.loaded = init.loaded ?? 0;
    this.total = init.total ?? 0;
  }
};

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const entry = join(root, ".output", "server", "index.mjs");
if (!existsSync(entry)) {
  console.error("[server] .output/server/index.mjs missing — run `npm run build` first.");
  process.exit(1);
}
process.env.PORT ??= "8081";
process.env.HOST ??= "127.0.0.1";
await import(pathToFileURL(entry).href);
