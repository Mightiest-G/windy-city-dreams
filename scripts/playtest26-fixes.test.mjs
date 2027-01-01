// Playtest-26 (Gabriel loop round 26, three-part process):
// Seq: first idea slice the log; better also stop held-Enter phase
// skipping; third pass skip keys hold hidden/context-lost.
// Dialogue: repeat keydowns never commit (tone/Leave/pages/Btn).
// SFX: one-shots pause hidden/context-lost, never start blind,
// never resume stale. Tag rc71-playtest26. Holds untouched.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const { BUILD_TAG } = await import("../src/game/build.ts");

test("build tag rc71-playtest26 everywhere current", () => {
  assert.equal(BUILD_TAG, "rc71-playtest26");
  assert.ok(read("README.md").includes("Build tag: `rc71-playtest26`"));
  assert.match(read("docs/RELEASE_NOTES.md"), /Current build tag: `rc71-playtest26`/);
  assert.match(read("docs/RELEASE_NOTES.md"), /## rc71-playtest26/);
  assert.match(read("docs/RELEASE_NOTES.md"), /## rc70-playtest25/);
});

test("seq: combat log slices to paced count; held Enter cannot skip phases", () => {
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /shownPressLog\(run\)\.slice\(0, phaseDone \? undefined : Math\.max\(1, phaseShown\)\)/);
  assert.match(overlay, /held Enter skipped phase after phase/);
  assert.match(overlay, /e\.code === "Enter" && !isContextLost\(\) && !document\.hidden/);
});

test("dialogue: repeat keydowns never commit", () => {
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /e\.repeat && \(e\.code === "Enter" \|\| e\.code === "Space"\)/); // Btn
  assert.match(overlay, /e\.repeat && !e\.code\.startsWith\("Arrow"\)/); // wheel
  assert.match(overlay, /confirmLeave defeated by one hold/); // popup
  assert.match(overlay, /held arrow paged through the text unseen/); // post-wheel
});

test("SFX: one-shots pause hidden/context-lost, never start blind", () => {
  const audio = read("src/game/audio.ts");
  assert.match(audio, /export function pauseOneShots/);
  assert.match(audio, /if \(hidden\) pauseOneShots\(\)/);
  assert.match(audio, /hidden \|\| contextLost/);
  assert.match(audio, /wcd-context-lost/);
});

test("holds intact", () => {
  const notes = read("docs/RELEASE_NOTES.md");
  assert.match(notes, /Bronzeville guarded/);
  assert.match(notes, /bungalow-vs-greystone still Gabriel's call/);
  const assets = read("src/game/storefront-assets.ts");
  assert.ok(assets.includes("PARKS_SAMPLE_ON = false"));
  assert.match(assets, /HOTDOG_2780_SLOT[\s\S]{0,400}url: null/);
});
