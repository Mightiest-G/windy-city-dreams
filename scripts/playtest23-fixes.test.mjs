// Playtest-23 (Gabriel loop round 23, three-part process):
// Stall: first idea longer stall delay; better clear timers on
// restore; third pass generation token so a restore+second loss
// inside 8s cannot be marked stalled by the first loss's timer.
// Banner/loading: arrival banner + load-stall clock held while
// context lost/hidden/behind panels. Notes: journal/settings
// tab + toggle selection was colour-only — aria-pressed + named
// toggles. Text-mode Export gets the same spoken note as banner.
// Tag rc70-playtest25. Holds/bungalow untouched.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const { BUILD_TAG } = await import("../src/game/build.ts");

test("build tag rc70-playtest25 everywhere current", () => {
  assert.equal(BUILD_TAG, "rc70-playtest25");
  assert.ok(read("README.md").includes("Build tag: `rc70-playtest25`"));
  assert.match(read("docs/RELEASE_NOTES.md"), /Current build tag: `rc70-playtest25`/);
});

test("stall: generation-guarded timers cleared on restore", () => {
  const canvas = read("src/game/world-canvas.tsx");
  assert.match(canvas, /let generation = 0;/);
  assert.match(canvas, /const gen = \+\+generation;/);
  assert.match(canvas, /if \(gen !== generation \|\| !gl\.getContext\(\)\.isContextLost\(\)\) return;/);
  assert.match(canvas, /if \(gen === generation && gl\.getContext\(\)\.isContextLost\(\)\) setContextLost\(true, true\);/);
  assert.match(canvas, /webglcontextrestored[\s\S]{0,120}generation \+= 1;\s+clearTimers\(\);/);
});

test("banner + loading stall held blind, retry warns last save", () => {
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /if \(!banner \|\| bannerContextLost \|\| bannerHidden \|\| logOpen \|\| mode !== "play"\) return;/);
  assert.match(overlay, /bannerRemaining\.current = Math\.max\(0/);
  assert.match(overlay, /\[banner, clearBanner, bannerContextLost, bannerHidden, logOpen, mode\]/);
  assert.match(overlay, /useEffect\(\(\) => setSince\(Date\.now\(\)\), \[loaded, total, contextLost\]\)/);
  assert.match(overlay, /Retry by reloading the page\. Reloading restarts from your last save\./);
});

test("notes/settings selection spoken, text-mode export note", () => {
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /"aria-pressed": ariaPressed/);
  assert.equal((overlay.match(/aria-pressed=\{tab === "(notes|stats|book|endings|dream)"\}/g) ?? []).length, 5);
  assert.match(overlay, /aria-pressed=\{tab === t\}/);
  assert.match(overlay, /aria-pressed=\{on\} aria-label=\{`\$\{label\}: \$\{on \? "on" : "off"\}`\}/);
  const app = read("src/game/GameApp.tsx");
  assert.equal((app.match(/Save file downloaded\. Keep it somewhere safe\./g) ?? []).length >= 2, true);
  assert.doesNotMatch(app, /onClick=\{\(\) => downloadSaveExport\(\)\}/);
});

test("holds intact: parks off, 2780 slot null, Bronzeville guarded, bungalow", () => {
  const assets = read("src/game/storefront-assets.ts");
  assert.ok(assets.includes("PARKS_SAMPLE_ON = false"));
  assert.match(assets, /HOTDOG_2780_SLOT[\s\S]{0,400}url: null/);
  assert.ok(read("scripts/rendered-pass.mjs").includes("no Bronzeville GLB"));
  assert.ok(read("docs/RELEASE_NOTES.md").includes("bungalow-vs-"));
});
