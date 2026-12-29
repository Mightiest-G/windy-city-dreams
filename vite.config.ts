import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { nitro } from "nitro/vite";
import { appEnvPlugin } from "./scripts/app-env-plugin.mjs";

/**
 * Build-time ready-models manifest (__WCD_READY_MODELS__, read in world.tsx): the character
 * model ids whose GLBs are live on R2, derived from the active-assets manifest so the list
 * cannot drift from what was uploaded. Top-level models/<id>.glb rows only — those are the
 * cast/alts world.tsx gates on; city/kit/diner GLBs load unconditionally through assetUrl().
 */
function readyModels(): string[] {
  try {
    const csv = readFileSync(new URL("./docs/wcd_active_assets_manifest_2026-12-19.csv", import.meta.url), "utf8");
    return csv
      .split("\n")
      .map((line) => line.split(",")[0]?.trim() ?? "")
      .filter((path) => /^models\/[^/]+\.glb$/.test(path))
      .map((path) => path.slice("models/".length, -".glb".length))
      .sort();
  } catch {
    return [];
  }
}

// Publish trim (bots): models/art/audio live on Cloudflare R2, never in the
// published bundle. Nitro must ignore them if present under public/.
export default defineConfig({
  resolve: { alias: { "@": new URL("./src", import.meta.url).pathname } },
  define: {
    __WCD_READY_MODELS__: JSON.stringify(readyModels()),
  },
  server: { host: "0.0.0.0", port: 8080 },
  // scripts/preview.mjs owns :8081 and expects strictPort.
  preview: { host: "127.0.0.1", port: 8081, strictPort: true },
  plugins: [
    // Playtest-4: PWA PNG icons are generated (binary cannot ride the UTF-8
    // snapshot push). Hook buildStart so EVERY vite build emits them into
    // public/ before the public-assets copy — Cloudflare Pages' build does
    // not run the npm `build` chain, which is how they 404'd live in rc52.
    {
      name: "wcd-gen-icons",
      buildStart() {
        execFileSync(process.execPath, [new URL("./scripts/gen-icons.mjs", import.meta.url).pathname], {
          stdio: "inherit",
        });
        // Playtest-5: same-origin fonts, fetched from R2 into public/fonts
        // before the public-assets copy (best-effort inside the script).
        execFileSync(process.execPath, [new URL("./scripts/fetch-fonts.mjs", import.meta.url).pathname], {
          stdio: "inherit",
        });
      },
    },
    {
      // Playtest-5: stamp the service worker with this build's identity
      // (Cloudflare commit SHA on Pages, else the build tag) so cache names
      // rotate per deploy and activate() evicts the old build's caches.
      name: "wcd-stamp-sw",
      closeBundle() {
        const tag = readFileSync(new URL("./src/game/build.ts", import.meta.url), "utf8").match(
          /BUILD_TAG = "([^"]+)"/,
        )?.[1];
        const build = process.env.CF_PAGES_COMMIT_SHA?.slice(0, 12) || tag || "dev";
        for (const rel of ["./dist/sw.js", "./.output/public/sw.js"]) {
          const file = new URL(rel, import.meta.url).pathname;
          if (!existsSync(file)) continue;
          const sw = readFileSync(file, "utf8");
          if (sw.includes("__WCD_BUILD__")) {
            writeFileSync(file, sw.replaceAll("__WCD_BUILD__", build));
            console.log(`wcd-stamp-sw: ${rel} build=${build}`);
          }
        }
      },
    },
    appEnvPlugin(),
    tanstackStart(),
    nitro({
      preset: process.env.VERCEL ? "vercel" : undefined,
      ignore: ["public/models/**", "public/art/**", "public/audio/**", "models/**", "art/**", "audio/**"],
      publicAssets: [{ dir: "public", maxAge: 0, ignore: ["models/**", "art/**", "audio/**"] }],
    }),
    react(),
    tailwindcss(),
  ],
});
