// Playtest-14 fixes (Gabriel loop fourteenth round, 2026-12-30):
// rendered evidence honesty + SW comment accuracy. The playtest-13
// CI rendered job passed on live rc61, but note-level lines never
// became annotations (invisible outside auth-gated logs/artifacts)
// and the dialogue check asserted true unconditionally. Context-
// loss guard kept; date outfits still pending canon *_alt rebuild.
// Approvals/Bronzeville guard/WCD-2780/parks unchanged; bungalow
// vs greystone still Gabriel's call, undecided.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const rendered = read("scripts/rendered-pass.mjs");
const sw = read("public/sw.js");

test("rendered notes annotate like checks (evidence visible outside auth-gated logs)", () => {
  // Playtest-17: per-line annotations hit GitHub's per-step cap
  // (~10) and hid later evidence; notes/checks now ride one
  // summary annotation emitted at the end.
  assert.ok(rendered.includes("annotate(summary.slice(0, 6000))"));
  assert.ok(rendered.includes("::notice title=rendered::"));
});

test("dialogue check verifies the real dialogue card, never asserts true", () => {
  assert.ok(rendered.includes('[data-pad-scope="dialogue"]'));
  assert.ok(rendered.includes('check("dialogue opens from context prompt", dialogueUp)'));
  assert.ok(!rendered.includes('check("dialogue opens from context prompt", true)'));
  // The marker must exist in the game UI it probes.
  assert.ok(read("src/game/overlay.tsx").includes('data-pad-scope="dialogue"'));
});

test("canvas check asserts size and live context, panels assert visible", () => {
  assert.ok(rendered.includes("canvasInfo.w > 0"));
  assert.ok(rendered.includes("canvasInfo.lost === false"));
  // Playtest-15: panel note upgraded to a real visible-panel check.
  assert.ok(rendered.includes("check(`panel ${name} visible"));
});

test("SW header truthful: activate deletes only wcd-* caches", () => {
  assert.ok(sw.includes("activate deletes ONLY wcd-* caches"));
  assert.ok(sw.includes("foreign caches sharing the origin are never touched"));
  assert.ok(sw.includes("Playtest-11:"));
  assert.ok(sw.includes("Playtest-12:"));
  // Behavior matches the comment.
  assert.ok(sw.includes('key.startsWith("wcd-")'));
  assert.ok(sw.includes("key !== SHELL_CACHE"));
  assert.ok(sw.includes("key !== RUNTIME_CACHE"));
  assert.ok(sw.includes("key !== META_CACHE"));
});

test("context-loss guard kept (capture-before-loss + banner exits)", () => {
  const canvas = read("src/game/world-canvas.tsx");
  assert.ok(canvas.includes("const loseExt = gl.getContext()"));
  assert.ok(canvas.includes("webglcontextlost"));
  assert.ok(canvas.includes("webglcontextrestored"));
  assert.ok(read("src/game/GameApp.tsx").includes("3D view reset"));
});

test("date outfits still pending canon rebuild; flags kept, alt disabled", () => {
  const world = read("src/game/world.tsx");
  assert.ok(world.includes("TODO(canon date outfits)"));
  assert.ok(world.includes("// riley: { flag: \"outfit_riley\""));
  assert.ok(read("src/game/store.ts").includes("flags.outfit_riley = true"));
});

test("build tag rc71-playtest26; approvals / Bronzeville guard / 2780 / parks unchanged", () => {
  assert.match(read("src/game/build.ts"), /rc71-playtest26/);
  assert.ok(read("README.md").includes("Build tag: `rc71-playtest26`"));
  assert.match(read("docs/RELEASE_NOTES.md"), /Current build tag: `rc71-playtest26`/);
  assert.ok(read("src/game/storefront-assets.ts").includes("PARKS_SAMPLE_ON = false"));
  assert.ok(rendered.includes("no 2780"));
  assert.ok(rendered.includes("no Bronzeville GLB"));
});
