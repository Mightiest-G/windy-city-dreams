import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { nitro } from "nitro/vite";

// Publish trim (bots): models/art/audio live on Cloudflare R2, never in the
// published bundle. Nitro must ignore them if present under public/.
export default defineConfig({
  resolve: { alias: { "@": new URL("./src", import.meta.url).pathname } },
  plugins: [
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
