// Playtest-22 (Gabriel loop round 22, three-part process):
// Banner: first idea keep "Trying to restore" + Reload. Better:
// record the stall (shared flag) so wording turns truthful after
// the last restore attempt, Reload warns it restarts from the
// last save, Export saves joins the exits. Third pass: focus
// tracked via focusin (inert commit blurred activeElement before
// the loss effect read it, so restore never fired), restore
// fallback landmark, banner Tab trap over its exits.
// Record: live-tag-check crawls ALL chunks and collects every
// tag — the early stop could pass a half-stale deploy (new entry,
// old lazy GameApp). Tag rc69-playtest24 (code changed).
// Holds: Bronzeville guarded, WCD-2780 held, parks off, date
// outfits off, bungalow/greystone undecided — all untouched.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const { BUILD_TAG } = await import("../src/game/build.ts");

test("build tag rc69-playtest24 everywhere current", () => {
  assert.equal(BUILD_TAG, "rc69-playtest24");
  assert.ok(read("README.md").includes("Build tag: `rc69-playtest24`"));
  assert.match(read("docs/RELEASE_NOTES.md"), /Current build tag: `rc69-playtest24`/);
});

test("banner: stall record, truthful Reload, Export exit, Tab trap", () => {
  const cl = read("src/game/context-loss.ts");
  assert.match(cl, /export function isContextStalled/);
  assert.match(cl, /export function useContextStalled/);
  const canvas = read("src/game/world-canvas.tsx");
  assert.match(canvas, /setContextLost\(true, true\)/);
  assert.match(canvas, /\}, 8000\)\);/);
  const app = read("src/game/GameApp.tsx");
  assert.match(app, /has not come back\. Controls are held/);
  assert.match(app, /reloading restarts from your last save/);
  assert.match(app, /Export saves/);
  assert.match(app, /aria-describedby="wcd-context-reason"/);
  assert.match(app, /e\.code !== "Tab"/);
  assert.match(app, /data-context-banner/);
});

test("focus: focusin tracking + restore fallback, never body", () => {
  const app = read("src/game/GameApp.tsx");
  assert.match(app, /addEventListener\("focusin", onIn\)/);
  assert.match(app, /focusBeforeLoss\.current = t;/);
  assert.match(app, /const usable =/);
  assert.match(app, /fallback\?\.focus\(\)/);
  assert.match(app, /\[data-context-reload\]/);
});

test("record: live-tag full crawl, rendered banner checks, manifest", () => {
  const check = read("scripts/live-tag-check.mjs");
  assert.match(check, /seen\.size < 64/);
  assert.doesNotMatch(check, /if \(found\.size\) continue/);
  const rendered = read("scripts/rendered-pass.mjs");
  assert.match(rendered, /context banner held wording \+ Reload focused \+ Export offered/);
  assert.ok(read("docs/screenshots/README.md").includes("08-context-lost.png"));
});

test("holds intact: parks off, 2780 slot null, Bronzeville guarded, bungalow", () => {
  const assets = read("src/game/storefront-assets.ts");
  assert.ok(assets.includes("PARKS_SAMPLE_ON = false"));
  assert.match(assets, /HOTDOG_2780_SLOT[\s\S]{0,400}url: null/);
  assert.ok(read("scripts/rendered-pass.mjs").includes("no Bronzeville GLB"));
  assert.ok(read("docs/RELEASE_NOTES.md").includes("bungalow-vs-"));
});
