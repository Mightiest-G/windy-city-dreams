#!/usr/bin/env node
/**
 * Same-origin fonts (playtest-5): Fraunces/Outfit woff2 live on the game's
 * R2 bucket (binary cannot ride the UTF-8 snapshot push), but @font-face now
 * points at /fonts/* so font-src can be 'self' and the SW can cache them
 * with the shell. This fetches them into public/fonts at build time (vite
 * buildStart, like gen-icons) — Cloudflare Pages builds included. A failed
 * fetch warns and leaves system-font fallback; it never fails the build.
 */
import { existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "fonts");
const BASE = "https://pub-a669fd60237044f5adcf7d75c30f8eb2.r2.dev/fonts";
export const FONT_FILES = [
  "fraunces-560-latin.woff2",
  "fraunces-560-latin-ext.woff2",
  "outfit-400-latin.woff2",
  "outfit-400-latin-ext.woff2",
];

mkdirSync(DIR, { recursive: true });
for (const file of FONT_FILES) {
  const dest = join(DIR, file);
  if (existsSync(dest) && statSync(dest).size > 1000) continue;
  try {
    const res = await fetch(`${BASE}/${file}`, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 1000 || buf.subarray(0, 4).toString() !== "wOF2") throw new Error("not woff2");
    writeFileSync(dest, buf);
    console.log(`fetch-fonts: public/fonts/${file} ${buf.length} bytes`);
  } catch (e) {
    console.warn(`fetch-fonts: WARNING ${file} not fetched (${e.message}); system font fallback`);
  }
}
