// Playtest-25 (Gabriel loop round 25, three-part process):
// Hidden cue: first idea hold toast/banner expiry (done); better
// hold enemy-phase pacing + pad + collector too; third pass
// announcers re-speak on return and banner keeps its remainder.
// Phase: confirm bar + context/loading wording truthful while
// held. Reasons: every disabled control names why, spoken.
// Tag rc71-playtest26. Holds/bungalow untouched.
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
  assert.match(read("docs/RELEASE_NOTES.md"), /## rc69-playtest24/);
});

test("hidden tab holds pacing, banner remainder, pad, collector, toast-off", () => {
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /function useTabHidden/);
  assert.match(overlay, /contextLost \|\| tabHidden\) return;/);
  assert.match(overlay, /bannerRemaining\.current = Math\.max\(0/);
  assert.match(overlay, /isContextLost\(\) \|\| document\.hidden\) \{\s+\/\/ Playtest-25: pad presses/);
  assert.match(overlay, /no prompt\/collector updates blind\/hidden/);
  assert.match(overlay, /!showToasts \|\| logOpen/);
});

test("announcers re-speak on return", () => {
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /-announce`\} role="status" aria-live="polite" className="sr-only">\{toast\.text\}/);
  assert.match(overlay, /-announce`\} role="status" aria-live="polite" className="sr-only">\{banner\}/);
  assert.match(overlay, /key=\{`\$\{node\}-\$\{tabHidden\}-\$\{contextLost\}`\}/);
  assert.match(overlay, /key=\{`\$\{state\.page\}-\$\{tabHidden\}-\$\{contextLost\}`\}/);
});

test("phase-truthful wording + spoken disabled reasons", () => {
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /Enemy phase — actions held until it finishes/);
  assert.match(overlay, /Held while the 3D view recovers/);
  assert.match(read("src/game/GameApp.tsx"), /if you have one/);
  for (const re of [/Continue, no save to continue yet/, /Say it, pick a tone first/,
    /already on the first page/, /needs \$\$\{o\.cost\}, you have/, /no points to spend/,
    /needs 4 DE, you have/, /no waking stones left/, /held during the enemy phase/,
    /damaged save, cannot be loaded/]) assert.match(overlay, re);
});

test("holds intact", () => {
  const notes = read("docs/RELEASE_NOTES.md");
  assert.match(notes, /Bronzeville guarded/);
  assert.match(notes, /bungalow-vs-greystone still Gabriel's call/);
  const assets = read("src/game/storefront-assets.ts");
  assert.ok(assets.includes("PARKS_SAMPLE_ON = false"));
  assert.match(assets, /HOTDOG_2780_SLOT[\s\S]{0,400}url: null/);
});
