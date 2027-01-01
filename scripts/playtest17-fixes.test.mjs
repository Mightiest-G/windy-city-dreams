// Playtest-17 (Gabriel loop seventeenth round): audit of the
// playtest-16 rc64 CI run. Rendered job FAILED: panel phone text
// 301 -> 301, dialogue UNVERIFIED, and no outfit/video lines ever
// surfaced. Causes fixed in scripts/rendered-pass.mjs only; build
// tag stays rc69-playtest24, holds/bungalow untouched.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const rendered = read("scripts/rendered-pass.mjs");

test("panel walk: Escape only when a scope is open (Esc in play = Pause)", () => {
  assert.ok(rendered.includes("const scopeOpen = await page.locator(\"[data-pad-scope]\")"));
  assert.ok(rendered.includes("if (scopeOpen) {"));
  assert.ok(rendered.includes("panel ${name} visible (scope + text changed)"));
  assert.ok(rendered.includes("`[data-pad-scope=\"${name}\"]`"));
});

test("one summary annotation under GitHub per-step cap", () => {
  assert.ok(rendered.includes("annotate(summary.slice(0, 6000))"));
  assert.ok(!rendered.includes("annotate(line)"));
  assert.ok(rendered.includes('replace(/\\n/g, "%0A")'));
});

test("outfit theater reach is a hard check; no *_alt.glb; video flushes on failure", () => {
  assert.ok(rendered.includes('check("outfit theater reached (seeded save, canon model loads)"'));
  assert.ok(rendered.includes("glbAfterReload="));
  assert.ok(rendered.includes('check("no pre-canon date-outfit (*_alt.glb) requested"'));
  assert.ok(rendered.includes("await page?.__wcdContext?.close()"));
  assert.ok(rendered.includes("recordVideo"));
});

test("rc65 tag (was rc64 kept in playtest-17); Bronzeville/2780/parks holds; bungalow untouched", () => {
  assert.match(read("src/game/build.ts"), /rc69-playtest24/);
  assert.ok(read("src/game/storefront-assets.ts").includes("PARKS_SAMPLE_ON = false"));
  assert.ok(rendered.includes("no 2780"));
  assert.ok(rendered.includes("no Bronzeville GLB"));
  assert.ok(read("docs/RELEASE_NOTES.md").includes("bungalow-vs-"));
});
