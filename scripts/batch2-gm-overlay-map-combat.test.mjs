// GM 6 items: Dreamstone exit, confirm focus/Esc, text scale, map/minimap/fog,
// combat regions + tile overlays, wheel/popup/toast/text floor/safe-area.
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { readFileSync, readdirSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
const { freshSave } = await import("../src/game/content.ts");
const MAP = await import("../src/game/city-map.ts");
const GRID = await import("../src/game/grid-ui.ts");
const SET = await import("../src/game/settings.ts");
const { HOODS } = await import("../src/game/neighborhoods.ts");
const { useExitStone } = await import("../src/game/dungeon.ts");
const src = (f) => readFileSync(new URL(`../src/game/${f}`, import.meta.url), "utf8");
const overlay = src("overlay.tsx");
const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
const started = (extra = {}) => ({ ...freshSave(), started: true, ...extra });

test("59 Dreamstone exit row exits the dungeon, restore row restores DE", () => {
  assert.equal(GRID.itemActionId("exit"), "exit");
  assert.equal(GRID.itemActionId("dreamstone"), "dreamstone");
  assert.ok(!overlay.includes('row.id === "exit" ? "dreamstone"'), "exit must not call the DE-restore action");
  assert.match(overlay, /itemActionId\(row\.id\) === "exit" \? leaveHall\(\)/);
  const before = started({ scene: "dungeon", dreamStones: 2, dreamRun: null });
  const after = useExitStone(before);
  assert.equal(after.scene, "crossroads");
  assert.equal(after.dreamStones, 1);
  assert.equal(after.dreamRun, null);
});

test("17/27 Cancel is default focus; Esc/Back cancels New Game confirm", () => {
  // Task 101: check the Save/Load confirm's Cancel specifically — the travel
  // confirm's autoFocus Cancel must not satisfy this assertion by accident.
  const saveLoad = overlay.slice(overlay.indexOf("function SaveLoadPanel"), overlay.indexOf("function SettingsPanel"));
  assert.match(saveLoad, /<Btn autoFocus onClick=\{\(\) => setConfirm\(null\)\}>Cancel<\/Btn>/, "Save/Load Cancel autoFocus");
  const title = overlay.slice(overlay.indexOf("function Title"), overlay.indexOf("function LoadingScreen"));
  assert.match(title, /<Btn autoFocus onClick=\{\(\) => setConfirmSlot\(null\)\}>Cancel<\/Btn>/, "New Game Cancel autoFocus");
  assert.match(overlay, /if \(!confirmSlot\) return;[\s\S]*?e\.code === "Escape"[\s\S]*?setConfirmSlot\(null\)/);
  assert.match(overlay, /confirmSlot \? setConfirmSlot\(null\) : setView\("menu"\)/);
  assert.match(title, /usePadBack\(/, "Title B-back cancels confirm / steps to menu");
  assert.match(saveLoad, /usePadBack\(/, "Save/Load B-back cancels confirm");
});

test("20 Conversation Log rows and post-wheel text scale with Text Scale", () => {
  assert.ok(!overlay.includes("text-[16pt]"), "no fixed 16pt log rows");
  assert.match(overlay, /scaledPt\(16, textScale as 100 \| 115 \| 130\)/);
  assert.match(overlay, /<PostWheelText text=\{postWheel\.text\} textScale=\{textScale\} onDone=\{advance\} \/>/);
  assert.match(overlay, /function PostWheelText\(\{ text, textScale, onDone \}/);
  assert.ok(SET.scaledPt(16, 130) > SET.scaledPt(16, 100));
  assert.ok(SET.scaledPt(12, 115) > SET.scaledPt(12, 100));
});

test("41-45 you-are-here, zoom 1-2 maps, in-world fog, live minimap", () => {
  const south = HOODS.find((h) => h.id === "south-0");
  const north = HOODS.find((h) => h.id === "far-north-0");
  const ps = MAP.cityMapPoint(south.x, south.z);
  const pn = MAP.cityMapPoint(north.x, north.z);
  assert.ok(pn.top < ps.top, "north hood sits above Bronzeville on the zoom-0 map");
  assert.notDeepEqual(ps, { left: 46, top: 78 });
  assert.ok(!overlay.includes('left: "46%"'));
  assert.match(overlay, /data-testid="you-are-here"/);
  assert.match(overlay, /district map/);
  assert.match(overlay, /neighborhood map/);
  assert.match(overlay, /districtMapPoint\(h\)/);
  assert.match(overlay, /hoodStreets\(hood\)/);
  for (const h of [south, north]) {
    const pt = MAP.districtMapPoint(h);
    assert.ok(pt.left >= 3 && pt.left <= 97 && pt.top >= 3 && pt.top <= 97);
  }
  // Walking a collector in the world clears fog; standing far away does not.
  const save = started();
  assert.equal(MAP.isFogged(save, north.id), true);
  const walked = MAP.recordWalkedCollector(save, north.x, north.z);
  assert.equal(MAP.isFogged(walked, north.id), false);
  assert.equal(MAP.recordWalkedCollector(save, 9999, 9999), save);
  assert.match(overlay, /recordWalkedCollector\(st\.save, sim\.x, sim\.z\)/);
  // Minimap: Alex moves inside the current-neighborhood window.
  const centre = { x: south.x, z: south.z };
  const a = MAP.minimapPoint(south.x, south.z, centre);
  const b = MAP.minimapPoint(south.x + 36, south.z + 18, centre);
  assert.deepEqual([a.left, a.top], [50, 50]);
  assert.ok(b.left > a.left && b.top > a.top && b.visible);
  assert.match(overlay, /data-testid="minimap-alex"/);
  assert.match(overlay, /const place = hood\?\.name/);
});

test("57/58/60 combat regions per form factor and patterned tile overlays", () => {
  for (const [name, rows] of Object.entries(GRID.COMBAT_LAYOUTS)) {
    const areas = rows.join(" ");
    // minimap is the Map button on phone portrait (§3.3) and the HUD inset in landscape; inline region on desktop
    for (const region of GRID.GRID_REGIONS) assert.ok(areas.includes(region) || (region === "minimap" && name !== "desktop"), `${name} missing ${region}`);
    for (const row of rows) assert.ok(css.includes(`"${row}"`), `styles.css missing ${name} row ${row}`);
  }
  assert.match(css, /@media \(orientation: landscape\) and \(max-height: 500px\)[\s\S]*?\.combat-regions/);
  assert.match(css, /@media \(min-width: 1024px\)[\s\S]*?\.combat-regions/);
  assert.match(overlay, /className="combat-regions/);
  assert.ok(!overlay.includes('data-hud="dream-panel" data-regions={GRID_REGIONS.join(" ")} className="pointer-events-auto max-h-'), "not one stacked panel");
  const view = src("dungeon-view.tsx");
  for (const t of ["hatchSegments()", "crossHatchSegments()", "dotGridPoints()", "cornerBracketSegments()", "danger-x-", "reach-hatch", "cursor-brackets", "sight-dot-"])
    assert.ok(view.includes(t), t);
  assert.ok(!view.includes("ringGeometry"), "no plain rings");
  assert.ok(GRID.hatchSegments().length >= 4);
  assert.ok(GRID.crossHatchSegments().length > GRID.hatchSegments().length);
  assert.equal(GRID.dotGridPoints().length, 9);
  assert.equal(GRID.cornerBracketSegments().length, 8);
  for (const seg of [...GRID.hatchSegments(), ...GRID.cornerBracketSegments()])
    for (const v of [seg.x1, seg.z1, seg.x2, seg.z2]) assert.ok(Math.abs(v) <= 0.52);
});

test("46-50 landscape wheel/popup, toast icons+pause, 14px floor, safe-area", () => {
  assert.match(css, /grid-template-areas: "card wheel say"/);
  assert.match(css, /grid-template-areas: "head options" "dismiss options"/);
  assert.match(overlay, /className="say-it/);
  assert.match(overlay, /wheel-preview/);
  assert.match(overlay, /data-pad-scope="popup"/, "pop-up gamepad nav scope (B dismisses via padBackAction)");
  for (const t of ["TrendingUp", "TrendingDown", "Minus", "onMouseEnter={() => setPaused(true)}", "onFocus={() => setPaused(true)}", "remaining.current"])
    assert.ok(overlay.includes(t), t);
  const tsx = [];
  const walk = (dir) => { for (const e of readdirSync(dir, { withFileTypes: true })) e.isDirectory() ? walk(`${dir}/${e.name}`) : e.name.endsWith(".tsx") && tsx.push(`${dir}/${e.name}`); };
  walk(new URL("../src", import.meta.url).pathname);
  for (const f of tsx) {
    const text = readFileSync(f, "utf8");
    assert.ok(!/text-xs|text-\[1[01]px\]/.test(text), `${f} has sub-14px text`);
  }
  // Safe-area: Dialogue + post-wheel (safe-pad), Log sides, HUD top/bottom sides.
  assert.ok((overlay.match(/safe-pad pointer-events-none absolute inset-x-0 bottom-0/g) ?? []).length >= 2);
  assert.match(overlay, /pr-\[env\(safe-area-inset-right\)\][\s\S]*?pl-\[env\(safe-area-inset-left\)\]/);
  assert.match(overlay, /data-hud="top"/);
  assert.match(overlay, /data-hud="bottom"/);
  assert.ok((overlay.match(/env\(safe-area-inset-left\)/g) ?? []).length >= 4);
  assert.ok((overlay.match(/env\(safe-area-inset-right\)/g) ?? []).length >= 4);
});
