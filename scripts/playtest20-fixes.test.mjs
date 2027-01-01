// Playtest-20 (Gabriel loop twentieth round): live rendered tag +
// screenshots. rc69-playtest24 tag kept (no gameplay change);
// live-tag-check proves the live bundle tag without a browser,
// and the screenshot manifest is a committed contract so a
// renamed/missing rendered shot fails here instead of passing
// as stale evidence. Holds and bungalow/greystone untouched.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const { BUILD_TAG } = await import("../src/game/build.ts");
const { tagsIn, chunkRefs, lazyRefs } = await import("./live-tag-check.mjs");

test("build tag still rc69-playtest24", () => {
  assert.equal(BUILD_TAG, "rc69-playtest24");
});

test("live-tag parser finds tag in lazy chunk refs, not entry", () => {
  const html = '<script src="/assets/index-AbC123.js"></script><link href="/assets/routes-XyZ789.js">';
  assert.deepEqual(chunkRefs(html), ["/assets/index-AbC123.js", "/assets/routes-XyZ789.js"]);
  assert.deepEqual(tagsIn(html), []);
  const routes = 'import("./GameApp-DhXkgSsc.js");import("./asset-url-w7MX_aN9.js")';
  assert.ok(lazyRefs(routes).includes("GameApp-DhXkgSsc.js"));
  assert.deepEqual(tagsIn('build "rc69-playtest24" and rc69-playtest24'), ["rc69-playtest24"]);
  assert.deepEqual(tagsIn("no tag here"), []);
});

test("screenshot manifest matches rendered-pass shot names", () => {
  const manifest = read("docs/screenshots/README.md");
  const rendered = read("scripts/rendered-pass.mjs");
  const shots = [...rendered.matchAll(/shot\("([0-9]{2}-[a-z-]+\.png)"\)/g)].map((m) => m[1]);
  shots.push(...[...rendered.matchAll(/"([0-9]{2}-[a-z-]+\.png)"/g)].map((m) => m[1]));
  for (const name of ["phone", "map", "bonds", "journal"]) shots.push(`07-${name}.png`);
  assert.ok(rendered.includes("07-${name}.png"), "panel shots templated");
  for (const shot of new Set(shots)) {
    assert.ok(manifest.includes(shot), `manifest missing ${shot}`);
  }
  for (const shot of ["01-title.png", "03-spawn.png", "06-dialogue.png",
    "10-bronzeville-staging.png", "11-shell-fallback.png", "12-outfit-theater.png"]) {
    assert.ok(shots.includes(shot), `rendered-pass missing ${shot}`);
  }
});

test("holds intact: parks off, 2780 slot null, Bronzeville guarded", () => {
  const assets = read("src/game/storefront-assets.ts");
  assert.ok(assets.includes("PARKS_SAMPLE_ON = false"));
  assert.match(assets, /HOTDOG_2780_SLOT[\s\S]{0,400}url: null/);
  assert.ok(read("scripts/rendered-pass.mjs").includes("no Bronzeville GLB"));
  assert.ok(read("docs/RELEASE_NOTES.md").includes("bungalow-vs-"));
});
