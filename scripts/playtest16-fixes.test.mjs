// Playtest-16 (Gabriel loop sixteenth round, 2026-12-30): rendered
// outfit evidence. Date outfits (*_alt.glb) are still pre-canon and
// DATE_ALT stays disabled; the rendered pass seeds a theater date
// save, screenshots it for Gabriel's eye, and hard-checks no
// *_alt.glb is requested. Approvals / Bronzeville guard / WCD-2780 /
// parks unchanged; bungalow vs greystone undecided, untouched.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const rendered = read("scripts/rendered-pass.mjs");
const world = read("src/game/world.tsx");

test("rendered pass screenshots a seeded theater date outfit", () => {
  assert.ok(rendered.includes("12-outfit-theater.png"));
  assert.ok(rendered.includes('v.scene = "theater"'));
  assert.ok(rendered.includes("v.flags.outfit_riley = true"));
  assert.ok(rendered.includes("outfit theater reached"));
  // playtest-17: theater reach is a hard check, not note-level
  assert.ok(rendered.includes('check("outfit theater reached (seeded save, canon model loads)"'));
});

test("no pre-canon *_alt.glb may be requested; DATE_ALT stays disabled", () => {
  assert.ok(rendered.includes('check("no pre-canon date-outfit (*_alt.glb) requested"'));
  assert.ok(rendered.includes('u.includes("_alt.glb")'));
  assert.ok(world.includes('// riley: { flag: "outfit_riley", scene: "theater" }'));
  assert.ok(world.includes("TODO(canon date outfits)"));
});

test("build tag rc64-playtest16; holds unchanged, bungalow untouched", () => {
  assert.match(read("src/game/build.ts"), /rc64-playtest16/);
  assert.ok(read("README.md").includes("Build tag: `rc64-playtest16`"));
  assert.match(read("docs/RELEASE_NOTES.md"), /Current build tag: `rc64-playtest16`/);
  assert.ok(read("src/game/storefront-assets.ts").includes("PARKS_SAMPLE_ON = false"));
  assert.ok(rendered.includes("no 2780"));
  assert.ok(rendered.includes("no Bronzeville GLB"));
});
