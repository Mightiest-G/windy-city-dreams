// Assets Batch 1 slice 4 (tasks 61-80, rc50-assets81-100): meshopt+WebP q80
// instead of KTX2 (no KTX2Loader in the game). Storefronts WCD-2788..2795 + parks WCD-2916..2927 re-uploaded to R2. Guards holds: WCD-2780
// absolutely held, parks OFF, no GLB in repo/output, slice doc size table.
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
register("./ts-loader.mjs", import.meta.url);
const SA = await import("../src/game/storefront-assets.ts");
const { BUILD_TAG } = await import("../src/game/build.ts");
const RC = await import("./release-check.mjs");
const root = new URL("../", import.meta.url).pathname;
const read = (p) => readFileSync(join(root, p), "utf8");

test("build tag is rc50-assets81-100", () => {
  assert.equal(BUILD_TAG, "rc50-assets81-100");
  assert.ok(read("README.md").includes("Build tag: `rc50-assets81-100`"));
  assert.match(read("docs/RELEASE_NOTES.md"), /Current build tag: `rc50-assets81-100`/);
});

test("WCD-2780 held: slot url/sha256 null, absent from catalogue and parks sample", () => {
  assert.equal(SA.HOTDOG_2780_SLOT.id, "WCD-2780");
  assert.equal(SA.HOTDOG_2780_SLOT.url, null);
  assert.equal(SA.HOTDOG_2780_SLOT.sha256, null);
  assert.equal(SA.assetById("WCD-2780"), null);
  assert.ok(!SA.WCD_ASSETS.some((a) => a.id === "WCD-2780"));
  assert.ok(!SA.PARKS_SAMPLE.some((p) => p.id === "WCD-2780"));
});

test("parks stay OFF", () => {
  assert.equal(SA.PARKS_SAMPLE_ON, false);
});

test("slice 4 assets are in the catalogue (storefronts 2788-2795, parks 2916-2927)", () => {
  for (let i = 2788; i <= 2795; i++) assert.ok(SA.assetById(`WCD-${i}`), `WCD-${i}`);
  for (let i = 2916; i <= 2927; i++) assert.ok(SA.assetById(`WCD-${i}`), `WCD-${i}`);
  assert.equal(SA.assetById("WCD-2780"), null);
});

test("no GLB anywhere in the repo tree (binaries live on R2 only)", () => {
  const skip = new Set(["node_modules", ".git", "dist", ".output"]);
  const glbs = [];
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (skip.has(e.name)) continue;
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.toLowerCase().endsWith(".glb")) glbs.push(p);
    }
  };
  walk(root);
  assert.deepEqual(glbs, []);
});

test("built outputs, when present, contain 0 GLB and 0 audio (release-check logic)", () => {
  for (const dir of ["dist", ".output"]) {
    const st = RC.outputStats(join(root, dir));
    if (!st.exists) continue;
    assert.equal(st.glbs, 0, `${dir} GLBs`);
    assert.equal(st.audio, 0, `${dir} audio`);
  }
});

test("slice doc records deviation, holds and the size table", () => {
  const doc = read("docs/assets-batch1-slice4.md");
  assert.match(doc, /no `KTX2Loader`/);
  assert.match(doc, /meshopt \(high\) \+ WebP textures at quality 80/);
  assert.match(doc, /WCD-2780 absolutely held/);
  assert.match(doc, /PARKS_SAMPLE_ON = false/);
  assert.match(doc, /HTTP 404/);
  for (const k of [
    ...Array.from({ length: 8 }, (_, i) => `models/storefronts/WCD-${2788 + i}.glb`),
    ...Array.from({ length: 12 }, (_, i) => `models/parks/WCD-${2916 + i}.glb`),
  ]) assert.ok(doc.includes("`" + k + "`"), k);
  assert.ok(!doc.includes("`models/storefronts/WCD-2780.glb` |"), "2780 not in size table");
  assert.match(doc, /4,661,292/);
  assert.match(doc, /2,591,892/);
  assert.match(doc, /2,069,400/);
  assert.match(doc, /HEAD \*\*200\*\*/);
});

test("no KTX2Loader crept into src (deviation premise still true)", () => {
  const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => {
    const p = join(d, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
  for (const f of walk(join(root, "src"))) {
    if (/\.(ts|tsx)$/.test(f)) assert.ok(!readFileSync(f, "utf8").includes("KTX2Loader"), f);
  }
  assert.ok(existsSync(join(root, "docs/assets-batch1-slice4.md")));
});
