// GM batch 3, task 115: carry-over fixes 101-107 — Save/Load Cancel focus,
// geographic zoom-0 marker, desktop combat minimap mount, faced-tile chevron,
// live 7/8 DE Weave spend, gamepad back/dialogue/results, reduce-motion wiring.
// (Same coverage as scripts/batch3-tasks101-107.test.mjs, under the task-115 name.)
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { readFileSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
const { freshSave } = await import("../src/game/content.ts");
const MAP = await import("../src/game/city-map.ts");
const GRID = await import("../src/game/grid-ui.ts");
const DUN = await import("../src/game/dungeon.ts");
const GP = await import("../src/game/gamepad-nav.ts");
const RM = await import("../src/game/reduce-motion.ts");
const { sheet, gridStats } = await import("../src/game/logic.ts");
const { HOODS, NINE } = await import("../src/game/neighborhoods.ts");
const src = (f) => readFileSync(new URL(`../src/game/${f}`, import.meta.url), "utf8");
const overlay = src("overlay.tsx");
const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
const started = (extra = {}) => ({ ...freshSave(), started: true, ...extra });
const withWeapon = (weapon, extra = {}) =>
  started({ gear: { weapon, head: null, chest: null, arms: null, legs: null, feet: null }, ...extra });

test("101 Save/Load Cancel is the autoFocus default (not the travel confirm)", () => {
  const saveLoad = overlay.slice(overlay.indexOf("function SaveLoadPanel"), overlay.indexOf("function SettingsPanel"));
  assert.match(saveLoad, /<Btn autoFocus onClick=\{\(\) => setConfirm\(null\)\}>Cancel<\/Btn>/);
  // The travel confirm keeps its own autoFocus Cancel, outside SaveLoadPanel.
  const mapPanel = overlay.slice(overlay.indexOf("function MapPanel"), overlay.indexOf("function WakingMinimap"));
  assert.match(mapPanel, /aria-label="Travel confirm"[\s\S]*?<Btn autoFocus onClick=\{\(\) => setConfirm\(null\)\}>Cancel<\/Btn>/);
});

test("102 zoom-0 sides sit geographically; you-are-here sits on the current side", () => {
  const a = MAP.SIDE_ANCHORS;
  assert.deepEqual(Object.keys(a).sort(), NINE.map((d) => d.id).sort(), "every side has an anchor");
  // North up: Far North above North above Central above South above Far Southeast.
  assert.ok(a["far-north"].top < a.north.top && a.north.top < a.central.top);
  assert.ok(a.central.top < a.south.top && a.south.top < a["far-southeast"].top);
  // West sides west of Central; Near West between West and Central; Southwest south-west.
  assert.ok(a.northwest.left < a.central.left && a.west.left < a["near-west"].left);
  assert.ok(a["near-west"].left < a.central.left && a.southwest.left < a.south.left);
  assert.ok(a.northwest.top < a.west.top && a.west.top < a.southwest.top);
  // No two side buttons share a spot (the old 3x3 index grid is gone).
  const spots = new Set(Object.values(a).map((p) => `${p.left},${p.top}`));
  assert.equal(spots.size, 9);
  assert.ok(!overlay.includes("(i % 3) * 32"), "no 3x3 zoom-0 grid");
  assert.match(overlay, /const at = sideAnchor\(d\.id\)/);
  // Day 1: Bronzeville (South) — the chevron lands on the South side button.
  const bronzeville = HOODS.find((h) => h.id === "south-0");
  assert.deepEqual(MAP.youAreHereSidePoint(bronzeville), MAP.sideAnchor("south"));
  for (const hood of HOODS) assert.deepEqual(MAP.youAreHereSidePoint(hood), MAP.sideAnchor(hood.district));
  assert.match(overlay, /youAreHereSidePoint\(hereHood\)/);
  assert.match(overlay, /data-testid="you-are-here" data-side=\{hereHood\?\.district\}/);
});

test("103 desktop combat minimap region mounts the live MinimapView", () => {
  assert.match(overlay, /<div data-region="minimap"[^>]*>\s*<MinimapView \/>/);
  assert.ok(!overlay.includes('<div data-region="minimap" aria-hidden'), "no empty minimap region");
  const view = src("minimap-view.tsx");
  assert.match(view, /export function MinimapView\(\)/);
  assert.match(view, /data-testid="combat-minimap"/);
  assert.match(view, /minimapOf\(run, map\)/, "live run data, not a placeholder");
  // Desktop shows the region; the top-column inline card hides there so the map never doubles.
  assert.match(css, /@media \(min-width: 1024px\)[\s\S]*?\.combat-regions \[data-region="minimap"\] \{ display: block; \}/);
  assert.match(view, /lg:hidden/, "DungeonMinimap inline card hides on desktop");
});

test("104 facing chevron sits on the faced tile; foe gets the badge; wall gets neither", () => {
  assert.deepEqual(GRID.facingMarker({ x: 5, z: 4, open: true, foe: false }), { kind: "chevron", x: 5, z: 4 });
  assert.deepEqual(GRID.facingMarker({ x: 5, z: 4, open: false, foe: true }), { kind: "badge", x: 5, z: 4 });
  assert.equal(GRID.facingMarker({ x: 5, z: 4, open: false, foe: false }), null);
  const view = src("dungeon-view.tsx");
  assert.match(view, /facingMarker\(front\)\?\.kind === "chevron"[\s\S]*?position=\{\[front\.x \* TILE/);
  assert.ok(!view.includes("position={[run.x * TILE, 0.2, run.z * TILE]}"), "no chevron on Alex's tile");
});

test("105 live Weave spend uses the locked Dec 19 costs (bow 7, staff 8)", () => {
  assert.equal(GRID.weavingCost("bow", 6), 7, "Recall Volley 7 DE");
  assert.equal(GRID.weavingCost("staff", 6), 8, "Lull Wave 8 DE");
  assert.equal(GRID.weavingCost(null, 6), 6, "unarmed keeps the generic cost");
  assert.equal(sheet(withWeapon("bow")).weaveCost, 7);
  assert.equal(sheet(withWeapon("staff")).weaveCost, 8);
  assert.equal(sheet(withWeapon(null)).weaveCost, 6);
  // Intelligence invested no longer undercuts a weapon's locked cost; unarmed it still discounts.
  assert.equal(sheet(withWeapon("staff", { spent: { int: 1 } })).weaveCost, 8);
  assert.equal(sheet(withWeapon(null, { spent: { int: 1 } })).weaveCost, 3);
  // Behavioral: a real grid Weave press spends exactly the locked cost, and a
  // short DE pool refuses without spending (movedThisTurn blocks DE regen).
  const weave = (weapon, de) => {
    const save = withWeapon(weapon, { scene: "dungeon" });
    const run = DUN.emptyRun("factory", "stone", 1);
    Object.assign(run, { x: 8, z: 5, facing: 3, hp: 200, de, moves: 3, movedThisTurn: true, turn: "player", acted: false });
    save.dreamRun = run;
    return DUN.gridAct(save, "weave", gridStats(save));
  };
  assert.equal(weave("bow", 20).save.dreamRun.de, 13, "bow Weave spends 7 DE live");
  assert.equal(weave("staff", 20).save.dreamRun.de, 12, "staff Weave spends 8 DE live");
  const short = weave("staff", 7);
  assert.equal(short.banner, "Not enough dream energy.");
  assert.equal(short.save.dreamRun.de, 7, "refused Weave spends nothing");
  assert.equal(weave("bow", 6).save.dreamRun.de, 6, "6 DE cannot pay Recall Volley's 7");
});

test("106 gamepad nav + B-back reach dialogue, affinity pop-ups and Results", () => {
  for (const mode of ["dialogue", "popup", "results"]) {
    assert.equal(GP.padNavAction(13, { mode, logOpen: false }), "down", mode);
    assert.equal(GP.padNavAction(0, { mode, logOpen: false }), "confirm", mode);
    assert.equal(GP.padNavAction(1, { mode, logOpen: false }), "back", mode);
  }
  assert.equal(GP.padBackAction("popup"), "dismissPopup");
  assert.equal(GP.padBackAction("results"), "closeResults");
  assert.equal(GP.padBackAction("dialogue"), "unfocusDialogue");
  assert.equal(GP.padBackAction("journal"), "closePanels");
  assert.equal(GP.padBackAction("play"), "none");
  // Polling no longer skips back, and the three modes are in the nav set + scoped.
  assert.ok(!overlay.includes('a === "back" ||'), "back is not skipped in polling");
  assert.match(overlay, /\["title","pause","journal","bonds","map","phone","dialogue","popup","results"\]/);
  assert.match(overlay, /padBackHandlers\][\s\S]*?\.reverse\(\)/, "innermost B-back handler first");
  assert.match(overlay, /act === "dismissPopup"\) st\.popupDismiss\(\)/);
  assert.match(overlay, /act === "closeResults"\) st\.closeResults\(\)/);
  for (const scope of ["dialogue", "popup", "results"])
    assert.ok(overlay.includes(`data-pad-scope="${scope}"`), `${scope} pad scope`);
  assert.match(overlay, /data-pad-skip/, "Log button stays on View, out of pad focus order");
  // Dialogue B unfocuses the wheel; pop-up focus state follows pad focus.
  assert.match(overlay, /usePadBack\(\(\) => \{\s*setWheelFocus\(null\);/);
  assert.match(overlay, /onFocus=\{\(\) => setFocusIdx\(idx\)\}/);
  assert.match(overlay, /onFocus=\{\(\) => setFocus\(w\.id\)\}/);
});

test("107 reduce-motion helper drives dialogue, log and panel transitions", () => {
  for (const kind of ["dialogue", "log", "panel"]) {
    assert.equal(RM.uiTransitionMs(kind, true), 0, `${kind} instant under reduce-motion`);
    assert.ok(RM.uiTransitionMs(kind, false) > 0, `${kind} animates otherwise`);
  }
  assert.match(overlay, /uiTransitionMs\("dialogue", reduceMotion\)/);
  assert.match(overlay, /uiTransitionMs\("log", reduceMotion\)/);
  assert.match(overlay, /uiTransitionMs\("panel", reduceMotion\)/);
  assert.match(css, /@keyframes wcd-ui-enter/);
  assert.match(css, /\.ui-enter \{/);
  // The CSS kill-switches stay as the OS-preference backstop.
  assert.match(css, /html\[data-reduce-motion="1"\][\s\S]*?animation: none !important/);
});
