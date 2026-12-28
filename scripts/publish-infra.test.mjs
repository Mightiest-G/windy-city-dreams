// Publish-infra: R2 asset loader, ready-models manifest define, public basics, server/vercel.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { register } from "node:module";
register("./ts-loader.mjs", import.meta.url);
const A = await import("../src/game/asset-url.ts");
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("assetUrl: models/art/audio resolve to the R2 bucket, same path", () => {
  assert.equal(A.ASSET_BASE, "https://pub-a669fd60237044f5adcf7d75c30f8eb2.r2.dev");
  assert.equal(A.assetUrl("/models/city/ind-a.glb"), `${A.R2_ASSET_BASE}/models/city/ind-a.glb`);
  assert.equal(A.assetUrl("/models/storefronts/WCD-2776.glb"), `${A.R2_ASSET_BASE}/models/storefronts/WCD-2776.glb`);
  assert.equal(A.assetUrl("/art/avatars/alex.jpg"), `${A.R2_ASSET_BASE}/art/avatars/alex.jpg`);
  assert.equal(A.assetUrl("/audio/ambient_fiend.mp3"), `${A.R2_ASSET_BASE}/audio/ambient_fiend.mp3`);
  assert.equal(A.assetUrl("/models/ready.json"), `${A.R2_ASSET_BASE}/models/ready.json`);
});

test("assetUrl: absolute/data/blob and non-asset paths pass through", () => {
  const abs = `${A.R2_ASSET_BASE}/art/sky_equi_fiend.jpg`;
  assert.equal(A.assetUrl(abs), abs);
  assert.equal(A.assetUrl("data:image/png;base64,xx"), "data:image/png;base64,xx");
  assert.equal(A.assetUrl("blob:https://example.test/1"), "blob:https://example.test/1");
  assert.equal(A.assetUrl("/favicon.svg"), "/favicon.svg");
  assert.equal(A.assetUrl(""), "");
});

test("loader boundaries resolve through assetUrl (no site-relative GLB fetch)", () => {
  for (const f of ["src/game/world.tsx", "src/game/city-view.tsx", "src/game/bronzeville-stage-view.tsx", "src/game/overlay.tsx", "src/game/interact.ts", "src/game/audio.ts"]) {
    assert.match(read(f), /assetUrl\(|map\(assetUrl\)/, f);
  }
  assert.doesNotMatch(read("src/game/city-view.tsx"), /useGLTF\.preload\("\/models\//);
  assert.doesNotMatch(read("src/game/world.tsx"), /useGLTF\(url\)/);
  assert.doesNotMatch(read("src/game/city-view.tsx"), /useGLTF\(url\)/);
});

test("vite.config: ready-models define from manifest, ports, nitro publish trim", () => {
  const cfg = read("vite.config.ts");
  assert.match(cfg, /__WCD_READY_MODELS__: JSON\.stringify\(readyModels\(\)\)/);
  assert.match(cfg, /wcd_active_assets_manifest_2026-12-19\.csv/);
  assert.match(cfg, /preview: \{ host: "127\.0\.0\.1", port: 8081, strictPort: true \}/);
  assert.match(cfg, /preset: process\.env\.VERCEL \? "vercel"/);
  assert.match(cfg, /ignore: \["public\/models\/\*\*", "public\/art\/\*\*", "public\/audio\/\*\*"/);
  // The manifest derivation yields the cast ids world.tsx gates on.
  const csv = read("docs/wcd_active_assets_manifest_2026-12-19.csv");
  const ids = csv.split("\n").map((l) => l.split(",")[0]?.trim() ?? "")
    .filter((p) => /^models\/[^/]+\.glb$/.test(p)).map((p) => p.slice(7, -4));
  for (const id of ["alex", "alex_late", "riley", "riley_alt", "anya", "mirror", "alexa"]) assert.ok(ids.includes(id), id);
});

test("public basics + server entry + vercel.json", () => {
  for (const f of ["public/favicon.svg", "public/manifest.webmanifest", "public/robots.txt", "server/index.mjs", "vercel.json", "scripts/publish-smoke.mjs"]) {
    assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), f);
  }
  const manifest = JSON.parse(read("public/manifest.webmanifest"));
  assert.equal(manifest.name, "Windy City Dreams");
  assert.equal(manifest.icons[0].src, "/icon-192.png"); // PNG first (playtest-4), SVG kept
  assert.ok(manifest.icons.some((i) => i.src === "/favicon.svg"));
  assert.match(read("public/favicon.svg"), /<svg/);
  const vercel = JSON.parse(read("vercel.json"));
  assert.equal(vercel.buildCommand, "npm run build");
  assert.match(read("server/index.mjs"), /\.output.*server.*index\.mjs/);
  const root = read("src/routes/__root.tsx");
  assert.match(root, /href: "\/favicon\.svg"/);
  assert.match(root, /href: "\/manifest\.webmanifest"/);
  assert.doesNotMatch(root, /__grok\//);
});
