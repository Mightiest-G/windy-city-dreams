// Playtest-24 (Gabriel loop round 24, three-part process):
// Reload keys: first idea exempt F5 only; better F5+Ctrl/Cmd+R;
// third pass pure isBrowserReloadKey (Shift hard-reload too,
// Alt+R still gated) used by the capture gate. Banner/focus:
// shorter height-capped banner, focus fallback checks
// visibility/usability not rects alone. Stall: wording names
// the 8s error grace, visible last-save warning, hidden-tab
// clock restart. Arrival banner held behind Conversation Log,
// named dismiss; toast held hidden. Records synced (bots update
// sent Dec 31, Assets zip exported, holds stand). Tag
// rc71-playtest26. Holds/bungalow untouched.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const { BUILD_TAG } = await import("../src/game/build.ts");
const { isBrowserReloadKey } = await import("../src/game/context-loss.ts");

test("build tag rc71-playtest26 everywhere current", () => {
  assert.equal(BUILD_TAG, "rc71-playtest26");
  assert.ok(read("README.md").includes("Build tag: `rc71-playtest26`"));
  assert.match(read("docs/RELEASE_NOTES.md"), /Current build tag: `rc71-playtest26`/);
  assert.match(read("docs/RELEASE_NOTES.md"), /## rc71-playtest26/);
  assert.match(read("docs/RELEASE_NOTES.md"), /## rc68-playtest23/);
});

test("F5/Ctrl+R/Cmd+R pass the context-loss gate, game keys still held", () => {
  assert.equal(isBrowserReloadKey({ code: "F5" }), true);
  assert.equal(isBrowserReloadKey({ code: "KeyR", ctrlKey: true }), true);
  assert.equal(isBrowserReloadKey({ code: "KeyR", metaKey: true, shiftKey: true }), true);
  assert.equal(isBrowserReloadKey({ code: "KeyR" }), false);
  assert.equal(isBrowserReloadKey({ code: "KeyR", altKey: true, ctrlKey: true }), false);
  assert.equal(isBrowserReloadKey({ code: "KeyW", ctrlKey: true }), false);
  assert.match(read("src/game/context-loss.ts"), /e\.code === "Tab" \|\| isBrowserReloadKey\(e\)/);
});

test("banner crowding/wording + focus fallback visibility", () => {
  const app = read("src/game/GameApp.tsx");
  assert.match(app, /3D view reset and has not come back\. Controls are held/);
  assert.match(app, /max-h-\[calc\(100dvh-1rem\)\] overflow-y-auto/);
  assert.match(app, /getComputedStyle\(n\)\.visibility !== "hidden"/);
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /Playtest-24 focus fallback/);
  assert.match(overlay, /!n\.closest\("\[data-panel-shell\]"\)/);
});

test("stall wording/timing, arrival banner + toast held", () => {
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /nothing new has arrived for \$\{Math\.round\(LOAD_ERROR_GRACE_MS \/ 1000\)\} seconds/);
  assert.match(overlay, /Retry reloads the page and restarts from your last save\./);
  assert.match(overlay, /visibilitychange", onVis/);
  assert.match(overlay, /if \(!banner \|\| bannerContextLost \|\| bannerHidden \|\| logOpen \|\| mode !== "play"\) return;/);
  assert.match(overlay, /data-arrival-banner/);
  assert.match(overlay, /aria-label=\{`\$\{banner\} Dismiss\.`\}/);
  assert.match(overlay, /contextLost \|\| hidden\) return;/);
});

test("records synced, holds intact", () => {
  const notes = read("docs/RELEASE_NOTES.md");
  assert.match(notes, /sent Dec 31 to Game/);
  assert.match(notes, /Bronzeville zip — holds stand, nothing swapped live/);
  assert.match(notes, /Rendered WebGL\/CI\s+verdict still unconfirmed/);
  const assets = read("src/game/storefront-assets.ts");
  assert.ok(assets.includes("PARKS_SAMPLE_ON = false"));
  assert.match(assets, /HOTDOG_2780_SLOT[\s\S]{0,400}url: null/);
  assert.ok(notes.includes("bungalow-vs-greystone still Gabriel's call"));
});
