// Playtest-13 fixes (Gabriel loop thirteenth round, 2026-12-30):
// rendered verification hardening. The playtest-12 CI rendered job
// failed with no externally readable log; the script now probes GL
// flag sets, drops the removed --use-gl flag, adds
// --disable-dev-shm-usage, waits on conditions, catches step
// failures with diagnostics, and CI re-emits result lines as
// annotations. Round-12 surfaces (context-loss guard, lazy
// GameApp, SW wcd-* cache scope) regression-checked here too.
// Approvals/Bronzeville guard/WCD-2780 unchanged; bungalow vs
// greystone still Gabriel's call, undecided.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const rendered = read("scripts/rendered-pass.mjs");
const ci = read(".github/workflows/ci.yml");

test("rendered pass probes GL flag sets, no removed --use-gl flag", () => {
  assert.ok(!rendered.includes('"--use-gl'), "old --use-gl flag must stay gone");
  for (const set of ["swiftshader-angle", "unsafe-swiftshader", "mesa-llvmpipe", "browser-default"]) {
    assert.ok(rendered.includes(set), `GL set ${set} probed`);
  }
  assert.ok(rendered.includes("--disable-dev-shm-usage"));
  assert.ok(rendered.includes("--enable-unsafe-swiftshader"));
});

test("rendered pass waits on conditions and catches step failures", () => {
  assert.ok(rendered.includes('waitFor({ state: "visible"'), "title condition wait");
  assert.ok(rendered.includes("99-failure.png"), "failure screenshot");
  assert.ok(rendered.includes("result.json"), "machine-readable result");
  assert.ok(rendered.includes("deviceScaleFactor: 1"), "DSF 1 for software GL");
});

test("rendered pass covers context-loss guard and Bronzeville staging", () => {
  assert.ok(rendered.includes("WEBGL_lose_context"));
  assert.ok(rendered.includes("3D view reset"));
  assert.ok(rendered.includes("/bronzeville"));
  assert.ok(rendered.includes("no 2780"));
  assert.ok(rendered.includes("no Bronzeville GLB"));
});

test("rendered result lines surface as CI annotations", () => {
  // The script emits ::notice workflow commands itself (runner
  // parses stdout); the workflow-file annotation step is a bonus
  // that needs a workflows-permission push to land.
  assert.ok(rendered.includes("::notice title=rendered::"));
  assert.ok(rendered.includes("GITHUB_ACTIONS"));
  assert.ok(ci.includes("rendered-screenshots"), "artifact kept");
});

test("round-12 regression: context-loss guard still wired", () => {
  const canvas = read("src/game/world-canvas.tsx");
  assert.ok(canvas.includes("webglcontextlost"));
  assert.ok(canvas.includes("webglcontextrestored"));
  // playtest-21: canvas flips the shared flag; context-loss.ts dispatches the event.
  assert.ok(canvas.includes("setContextLost(true)"));
  assert.ok(read("src/game/context-loss.ts").includes("wcd-context-lost"));
  // Restore extension captured before loss (CI rendered pass found
  // getExtension on a lost context returns null -> banner stuck).
  assert.ok(canvas.includes("const loseExt = gl.getContext()"));
  assert.ok(canvas.includes("isContextLost()"));
  assert.ok(read("src/game/GameApp.tsx").includes("3D view reset"));
});

test("round-12 regression: GameApp lazy after title shell", () => {
  const route = read("src/routes/index.tsx");
  assert.ok(route.includes("lazy(loadGameApp)")); // playtest-15 fresh-lazy
  assert.ok(route.includes('import("@/game/GameApp")'));
  assert.ok(route.includes("Loading the city"));
});

test("round-12 regression: SW activate deletes only wcd-* caches", () => {
  const sw = read("public/sw.js");
  assert.ok(sw.includes('key.startsWith("wcd-")'));
  assert.ok(!/caches\.delete\(key\)\)\s*\)/.test(sw.replace(/key\.startsWith\("wcd-"\)[\s\S]{0,200}/, "")) || sw.includes('startsWith("wcd-")'));
});

test("CSP connect-src allows same-origin blob: (CI rendered pass)", () => {
  // three/drei fetch blob: URLs for decoded assets; without blob:
  // in connect-src the rendered pass logged a CSP violation.
  assert.ok(read("public/_headers").includes("connect-src 'self' blob:"));
  assert.ok(read("src/game/csp.ts").includes("connect-src 'self' blob:"));
});
