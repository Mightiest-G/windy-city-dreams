// Playtest-19 (Gabriel loop nineteenth round): rendered version
// surface. rc65 tag unchanged (no gameplay change); the rendered
// pass now asserts the title tag it actually renders. Holds and
// bungalow/greystone untouched.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const { BUILD_TAG } = await import("../src/game/build.ts");

test("build tag still rc70-playtest25 on title + loading surfaces", () => {
  assert.equal(BUILD_TAG, "rc70-playtest25");
  const overlay = read("src/game/overlay.tsx");
  assert.equal((overlay.match(/build \{BUILD_TAG\}/g) ?? []).length, 2);
});

test("rendered pass asserts rendered title tag equals build.ts", () => {
  const rendered = read("scripts/rendered-pass.mjs");
  assert.ok(rendered.includes('check("title build tag matches build.ts"'));
  assert.ok(rendered.includes('join(ROOT, "src/game/build.ts")'));
  assert.ok(rendered.includes("shownTag === expectedTag"));
});

test("holds intact: parks off, 2780 slot null, Bronzeville guarded", () => {
  const assets = read("src/game/storefront-assets.ts");
  assert.ok(assets.includes("PARKS_SAMPLE_ON = false"));
  assert.match(assets, /HOTDOG_2780_SLOT[\s\S]{0,400}url: null/);
  assert.ok(read("scripts/rendered-pass.mjs").includes("no Bronzeville GLB"));
  assert.ok(read("docs/RELEASE_NOTES.md").includes("bungalow-vs-"));
});
