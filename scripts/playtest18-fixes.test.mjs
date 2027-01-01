// Playtest-18 (Gabriel loop eighteenth round): load-error stall,
// tag distinguishability, rendered dialogue evidence. Holds and
// bungalow/greystone untouched.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const { BUILD_TAG } = await import("../src/game/build.ts");

test("build tag rc67-playtest22 in code, README, release notes", () => {
  assert.equal(BUILD_TAG, "rc67-playtest22");
  assert.ok(read("README.md").includes("Build tag: `rc67-playtest22`"));
  assert.match(read("docs/RELEASE_NOTES.md"), /Current build tag: `rc67-playtest22`/);
});

test("load errors reset per batch; error stall needs 8s no progress", () => {
  const loading = read("src/game/loading.ts");
  assert.ok(loading.includes("loaded === 0 ? { loaded, total, errors: 0 }"));
  assert.ok(loading.includes("LOAD_ERROR_GRACE_MS = 8_000"));
  assert.ok(loading.includes("errors > 0 ? LOAD_ERROR_GRACE_MS : LOAD_STALL_MS"));
  assert.ok(!loading.includes("return errors > 0 ||"));
});

test("rendered pass searches four directions for dialogue prompt", () => {
  const rendered = read("scripts/rendered-pass.mjs");
  assert.ok(rendered.includes('for (const dir of ["s", "a", "d", "w"])'));
  assert.ok(rendered.includes('check("dialogue opens from context prompt", dialogueUp)'));
});

test("holds intact: parks off, 2780 slot null, Bronzeville guarded", () => {
  const assets = read("src/game/storefront-assets.ts");
  assert.ok(assets.includes("PARKS_SAMPLE_ON = false"));
  assert.match(assets, /HOTDOG_2780_SLOT[\s\S]{0,400}url: null/);
  assert.ok(read("scripts/rendered-pass.mjs").includes("no Bronzeville GLB"));
  assert.ok(read("docs/RELEASE_NOTES.md").includes("bungalow-vs-"));
});
