// Playtest-15 fixes (Gabriel loop fifteenth round, 2026-12-30):
// shell JS failure must not die silent. Entry chunk failure left
// the SSR title card forever (no message, no exit); a failed
// GameApp chunk threw to the router's generic error page; and
// React.lazy caches rejected imports, so the in-game boundary's
// Retry re-threw the same chunk failure instantly. Approvals /
// Bronzeville guard / WCD-2780 / parks unchanged; bungalow vs
// greystone still Gabriel's call, undecided, untouched.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const root = read("src/routes/__root.tsx");
const index = read("src/routes/index.tsx");
const gameApp = read("src/game/GameApp.tsx");
const rendered = read("scripts/rendered-pass.mjs");

test("shell watchdog: inline, chunk-independent, truthful fallback with reload", () => {
  assert.ok(root.includes("SHELL_WATCHDOG"));
  assert.ok(root.includes('id="wcd-shell-fallback"'));
  assert.ok(root.includes("did not finish loading"));
  assert.ok(root.includes("Reload the game"));
  assert.ok(root.includes("saves are"));
  assert.ok(root.includes("were not touched"));
  assert.ok(root.includes('href="/?text=1"'));
  // Watchdog only reveals when the game never booted, and the
  // grace period is overridable for the rendered check.
  assert.ok(root.includes("window.__wcdBooted"));
  assert.ok(root.includes("shellwatch"));
  assert.ok(root.includes("15000"));
});

test("GameApp marks booted and hides a late-shown fallback", () => {
  assert.ok(gameApp.includes("__wcdBooted = true"));
  assert.ok(gameApp.includes('getElementById("wcd-shell-fallback")'));
});

test("GameApp chunk failure: boundary with fresh-lazy retry, reload, text mode", () => {
  assert.ok(index.includes("ChunkBoundary"));
  assert.ok(index.includes("useMemo(() => lazy(loadGameApp), [attempt])"));
  assert.ok(index.includes("Try loading again"));
  assert.ok(index.includes("Reload page"));
  assert.ok(index.includes('href="/?text=1"'));
});

test("canvas chunk retry builds a fresh lazy (cached rejection cannot re-throw)", () => {
  assert.ok(gameApp.includes("loadWorldCanvas"));
  assert.ok(gameApp.includes("useMemo(() => lazy(loadWorldCanvas), [canvasAttempt])"));
  assert.ok(gameApp.includes("onRetry={() => setCanvasAttempt"));
  assert.ok(!gameApp.includes("const WorldCanvas = lazy("));
});

test("router error page has reload + text-mode exits, not a dead message", () => {
  const err = read("src/lib/error-component.tsx");
  assert.ok(err.includes("Reload page"));
  assert.ok(err.includes('href="/?text=1"'));
});

test("rendered pass verifies shell failure + booted flag, keeps prior evidence", () => {
  assert.ok(rendered.includes("shell JS failure shows fallback with reload"));
  assert.ok(rendered.includes('shell.route("**/assets/*.js"'));
  assert.ok(rendered.includes("11-shell-fallback.png"));
  assert.ok(rendered.includes("shell watchdog booted flag set"));
  // Round-14 evidence kept: dialogue card, canvas, Bronzeville, context-loss.
  assert.ok(rendered.includes('[data-pad-scope="dialogue"]'));
  assert.ok(rendered.includes("canvasInfo.lost === false"));
  assert.ok(rendered.includes("no Bronzeville GLB"));
  assert.ok(rendered.includes("context-loss banner shows"));
});

test("build tag rc63-playtest15; holds unchanged, bungalow untouched", () => {
  assert.match(read("src/game/build.ts"), /rc63-playtest15/);
  assert.ok(read("README.md").includes("Build tag: `rc63-playtest15`"));
  assert.match(read("docs/RELEASE_NOTES.md"), /Current build tag: `rc63-playtest15`/);
  assert.ok(read("src/game/storefront-assets.ts").includes("PARKS_SAMPLE_ON = false"));
  assert.ok(rendered.includes("no 2780"));
});

test("rendered walkthrough records video + summary hashes, panel assertions", () => {
  const rendered = read("scripts/rendered-pass.mjs");
  assert.match(rendered, /recordVideo/);
  assert.match(rendered, /walkthrough-summary\.md/);
  assert.match(rendered, /GITHUB_STEP_SUMMARY/);
  assert.match(rendered, /createHash\("sha256"\)/);
  assert.match(rendered, /check\(`panel \$\{name\} visible/);
});
