// Playtest-21 (Gabriel loop round 21, three-part process):
// Issue: context-loss input/entry gates. First idea: inert overlay
// only (window key handlers, pad poll, movement, timers kept acting
// blind). Better: shared context-loss flag checked by input, world
// Simulation/CameraRig, overlay pad/timers. Third pass: capture-phase
// key gate registered at module import (ahead of component handlers),
// overlay inert, banner truthful ("controls are held"), focus to
// Reload on loss and back on restore, latched holds/presses/sticks
// cleared so nothing replays. Round-20 audit: live-tag/screenshot
// contract kept, tag bumped rc71-playtest26 (gameplay change).
// Holds: Bronzeville guarded, WCD-2780 held, parks off,
// bungalow/greystone undecided — all untouched.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const { BUILD_TAG } = await import("../src/game/build.ts");

test("build tag rc71-playtest26", () => {
  assert.equal(BUILD_TAG, "rc71-playtest26");
  assert.ok(read("README.md").includes("rc71-playtest26"));
});

test("shared flag + capture key gate, banner exits live", () => {
  const cl = read("src/game/context-loss.ts");
  assert.match(cl, /export function isContextLost/);
  assert.match(cl, /addEventListener\(\s*"keydown"/);
  assert.match(cl, /e\.code === "Tab"/);
  assert.match(cl, /data-context-banner/);
  assert.match(cl, /stopImmediatePropagation/);
  const app = read("src/game/GameApp.tsx");
  assert.ok(app.indexOf('from "./context-loss"') < app.indexOf('from "./overlay"'), "gate registers before overlay");
  assert.match(app, /inert=\{contextLost\}/);
  assert.match(app, /controls are held/);
  assert.match(app, /data-context-reload/);
  assert.match(app, /focusBeforeLoss/);
});

test("input/world/overlay gates; latched state cleared", () => {
  const input = read("src/game/input.ts");
  assert.match(input, /if \(isContextLost\(\)\) return;/);
  assert.match(input, /subscribeContextLost/);
  assert.match(input, /clearPresses\(\);/);
  const world = read("src/game/world.tsx");
  assert.match(world, /cityLoading\(\) \|\| isContextLost\(\)/);
  assert.match(world, /orbitFree\(st\.mode\) && !isContextLost\(\)/);
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /if \(isContextLost\(\) \|\| document\.hidden\) \{/);
  assert.match(overlay, /contextLost \|\| tabHidden\) return;/); // toast/phase timers
  const canvas = read("src/game/world-canvas.tsx");
  assert.match(canvas, /setContextLost\(true\)/);
  assert.match(canvas, /setContextLost\(false\)/);
  assert.match(canvas, /WEBGL_lose_context/); // capture-before-loss kept
});

test("holds intact: parks off, 2780 slot null, Bronzeville guarded", () => {
  const assets = read("src/game/storefront-assets.ts");
  assert.ok(assets.includes("PARKS_SAMPLE_ON = false"));
  assert.match(assets, /HOTDOG_2780_SLOT[\s\S]{0,400}url: null/);
  assert.ok(read("scripts/rendered-pass.mjs").includes("no Bronzeville GLB"));
  assert.ok(read("docs/RELEASE_NOTES.md").includes("bungalow-vs-"));
});
