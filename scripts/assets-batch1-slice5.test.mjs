// Assets Batch 1 slice 5 (tasks 81-100, rc50-assets81-100): parks 2928-2940 +
// house/peds meshopt+WebP R2, 2780 held, parks OFF, LOD sharing, bundle2 dry-run, audit doc.
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
register("./ts-loader.mjs", import.meta.url);
const SA = await import("../src/game/storefront-assets.ts");
const { BUILD_TAG } = await import("../src/game/build.ts");
const A = await import("../src/game/assets.ts");
const B2 = await import("./bundle2-dry-run.mjs");
const root = new URL("../", import.meta.url).pathname;
const read = (p) => readFileSync(join(root, p), "utf8");

test("build tag is rc50-assets81-100", () => {
  assert.equal(BUILD_TAG, "rc50-assets81-100");
  assert.ok(read("README.md").includes("Build tag: `rc50-assets81-100`"));
  assert.match(read("docs/RELEASE_NOTES.md"), /Current build tag: `rc50-assets81-100`/);
});

test("WCD-2780 held, parks OFF, parks 2928-2940 in catalogue", () => {
  assert.equal(SA.HOTDOG_2780_SLOT.url, null);
  assert.equal(SA.HOTDOG_2780_SLOT.sha256, null);
  assert.equal(SA.assetById("WCD-2780"), null);
  assert.equal(SA.PARKS_SAMPLE_ON, false);
  for (let i = 2928; i <= 2940; i++) assert.ok(SA.assetById(`WCD-${i}`), `WCD-${i}`);
});

test("shareLodMaterials reuses LOD0 materials by name (task 95)", () => {
  const mat = (name) => ({ name });
  const shared = mat("brick");
  const node = (material, children = []) => ({ material, traverse(fn) { fn(this); children.forEach((c) => c.traverse(fn)); } });
  const lod0 = node(undefined, [node(shared)]);
  const lod1 = node(undefined, [node(mat("brick")), node([mat("brick"), mat("glass")]), node(mat("glass"))]);
  assert.equal(A.shareLodMaterials(lod0, lod1), 2);
});

test("bundle2 dry-run mapping collision-free + blockers (tasks 98-99)", () => {
  const m = B2.bundle2RenameMapping();
  assert.equal(m.length, 48);
  assert.deepEqual(m[0], { from: "WCD-0365", to: "WCD-0366" });
  assert.deepEqual(m.at(-1), { from: "WCD-0318", to: "WCD-0319" });
  assert.equal(new Set(m.map((x) => x.to)).size, 48);
  assert.ok(B2.bundle2Blockers().some((b) => b.includes("WCD-0316")));
  assert.ok(B2.bundle2Blockers().some((b) => b.includes("WCD-2736")));
});

test("slice doc records deviation, holds, totals, audit", () => {
  const doc = read("docs/assets-batch1-slice5.md");
  assert.match(doc, /no `KTX2Loader`/);
  assert.match(doc, /WCD-2780 absolutely held/);
  assert.match(doc, /PARKS_SAMPLE_ON = false/);
  assert.match(doc, /HTTP 404/);
  assert.match(doc, /13,093,272/);
  assert.match(doc, /4,796,880/);
  assert.match(doc, /8,296,392/);
  assert.match(doc, /369 unique keys/);
  for (let i = 2928; i <= 2940; i++) assert.ok(doc.includes(`models/parks/WCD-${i}.glb`), `WCD-${i}`);
  assert.ok(!doc.includes("`models/storefronts/WCD-2780.glb` |"), "2780 not in size table");
});

test("no GLB anywhere in the repo tree", () => {
  const skip = new Set(["node_modules", ".git", "dist", ".output"]);
  const glbs = [];
  const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { if (skip.has(e.name)) continue; const p = join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name.toLowerCase().endsWith(".glb")) glbs.push(p); } };
  walk(root);
  assert.deepEqual(glbs, []);
});
