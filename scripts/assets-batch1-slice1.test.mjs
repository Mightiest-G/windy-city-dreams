// Assets Batch 1 slice 1 (tasks 1-20, rc50-assets81-100): meshopt+WebP
// instead of KTX2 (no KTX2Loader in the game; drei useGLTF enables Meshopt
// by default — Alex precedent). Guards the holds this slice must not break:
// WCD-2780 absolutely held (slot url/sha256 null, absent from the asset
// catalogue, no GLB in the repo), parks OFF, no GLB/audio in built output,
// and the slice doc carrying the size table + Alex parity record.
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

test("slice doc records deviation, holds, Alex parity and the size table", () => {
  const doc = read("docs/assets-batch1-slice1.md");
  assert.match(doc, /no\s+`KTX2Loader`/);
  assert.match(doc, /meshopt \(high\) \+ WebP/);
  assert.match(doc, /WCD-2780 absolutely held/);
  assert.match(doc, /PARKS_SAMPLE_ON = false/);
  // Task 10: Alex pair byte-identical, not re-uploaded.
  assert.match(doc, /8e2032c0f74a860c3c90a896fa8791d8/);
  assert.match(doc, /2,754,456/);
  // All 19 primary keys with before/after totals.
  for (const k of [
    "models/peds/alex.glb", "models/anya.glb", "models/jess.glb",
    "models/lily.glb", "models/olivia.glb", "models/riley.glb",
    "models/amber.glb", "models/alex_late.glb", "models/sarah.glb",
    ...Array.from({ length: 10 }, (_, i) => `models/diner/WCD-${1967 + i}.glb`),
  ]) assert.ok(doc.includes("`" + k + "`"), k);
  assert.match(doc, /109,435,496/);
  assert.match(doc, /16,055,496/);
  assert.match(doc, /93,380,000/);
  assert.match(doc, /169,051,620/);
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
  assert.ok(existsSync(join(root, "docs/assets-batch1-slice1.md")));
});
