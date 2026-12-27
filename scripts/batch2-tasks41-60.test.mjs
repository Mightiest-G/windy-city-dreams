// GM fix list (9,17,18,20,21,25,27,30-32,36-38,40) behavioral + Batch #2 tasks 41-60.
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { readFileSync, existsSync, readdirSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
const { freshSave } = await import("../src/game/content.ts");
const SLOTS = await import("../src/game/save-slots.ts");
const SET = await import("../src/game/settings.ts");
const RES = await import("../src/game/results.ts");
const BONDS = await import("../src/game/bonds.ts");
const MAP = await import("../src/game/city-map.ts");
const GRID = await import("../src/game/grid-ui.ts");
const CAM = await import("../src/game/camera.ts");
const ASSETS = await import("../src/game/storefront-assets.ts");
const { toastFor } = await import("../src/game/dialogue.ts");
const { useGame } = await import("../src/game/store.ts");
const src = (f) => readFileSync(new URL(`../src/game/${f}`, import.meta.url), "utf8");
const overlay = src("overlay.tsx");
const started = (extra = {}) => ({ ...freshSave(), started: true, ...extra });

// GM 17/18/27 slots
test("GM17 autosave read-only, damaged overwrite confirms", () => {
  assert.deepEqual(SLOTS.slotActions({ id: "auto", state: "used" }, "save"), { canSave: false, canLoad: false, canDelete: false, needsOverwriteConfirm: false, readOnly: true });
  assert.equal(SLOTS.slotActions({ id: 1, state: "damaged" }, "save").needsOverwriteConfirm, true);
  assert.equal(SLOTS.slotActions({ id: 1, state: "empty" }, "save").needsOverwriteConfirm, false);
  assert.equal(SLOTS.slotActions({ id: 1, state: "used" }, "load").canDelete, true);
});
test("GM18 scene index ignores pending invites; header has location and time of day", () => {
  assert.equal(SLOTS.storySceneIndex(started({ flags: { riley_home: true } })), 1, "pending invite is not Scene 65");
  assert.equal(SLOTS.storySceneIndex(started({ flags: { riley_home_done: true } })), 65);
  const h = SLOTS.slotHeader({ save: started({ scene: "bronzeville", day: 2, slot: "evening" }), savedAt: new Date().toISOString(), play_seconds: 123, sceneIndex: 1 });
  assert.match(h, /Bronzeville · Day 2 Evening/);
  assert.match(h, /Scene \d+\/293/);
});
test("GM25/27 quit to title menu; new game copy and autosave warning present", () => {
  useGame.setState({ save: started(), mode: "play", titleAtMenu: false });
  useGame.getState().toTitle();
  assert.equal(useGame.getState().titleAtMenu, true);
  assert.match(overlay, /A new run replaces this autosave at its first checkpoint/);
  assert.match(overlay, /Overwrite and start/);
});
test("GM9/20/21/36-38/40 overlay behaviors wired", () => {
  for (const t of ["↑ ↓ Scroll · K Close · Esc Close", "Swipe or drag to scroll", "Confirm Leave", "Romance framing", "Difficulty", 'data-hud="right-rail"', 'data-hud="context"', "Dream log", "What happened", "scaledPt(12, textScale)"]) assert.ok(overlay.includes(t), t);
  assert.equal(SET.scaledPt(12, 150), 18);
  const g = SET.normalizeSettings({ gameplay: { difficulty: "bogus", confirmLeave: false } }).gameplay;
  assert.equal(g.difficulty, "normal"); assert.equal(g.confirmLeave, false); assert.equal(g.romanceFraming, true);
});
test("GM30-32 victory/defeat results data", () => {
  const v = RES.victoryResults({ title: "Floor clear", subtitle: "", prevXp: 0, save: started(), maxHpBefore: 200, maxHpAfter: 200, points: 0, hallName: "Factory", floor: 2, foesBroken: ["Imp."], thisFloor: [{ label: "Turns", value: "3" }], checkpointSaved: true, log: ["x"], continueLabel: "On" });
  assert.equal(v.header, "Factory · Floor 2 of 5"); assert.equal(v.checkpointSaved, true); assert.deepEqual(v.foesBroken, ["Imp."]);
  const d = RES.defeatResults(started({ stones: 4 }), started({ stones: 2 }), [], { continueLabel: "Wake" });
  assert.match(d.fallLine, /You fall through/); assert.equal(d.table.find((r) => r.label === "Waking stones").lost, 2);
  assert.match(overlay, /Review log/); assert.match(overlay, /Checkpoint saved/);
});
test("GM37/38 panel keys and bonds math", () => {
  assert.equal(BONDS.panelTabKey("KeyP", "map"), "phone");
  assert.equal(BONDS.panelTabKey("KeyQ", "map"), "phone");
  assert.equal(BONDS.panelTabKey("KeyE", "map"), "journal");
  assert.equal(BONDS.panelTabKey("KeyP", "map", true), null);
  assert.equal(BONDS.signedAffinity(-5), "−5"); assert.equal(BONDS.bondPct(0), 50);
  assert.deepEqual(BONDS.BOND_TICKS, [-150, 0, 20, 40, 290]);
  assert.equal(BONDS.nextBondGate(10).at, 20);
  assert.equal(BONDS.bondUnlocks(25).filter((g) => g.unlocked).length, 2);
});
// 41-45 map
test("41-45 map locks, pins, fog, travel, home stations, bus $3", () => {
  const s = started();
  assert.equal(typeof MAP.districtLock("south", s).locked, "boolean");
  assert.ok(MAP.districtPins("south").some((p) => p.label.includes("Sox-35th")));
  assert.ok(MAP.districtPins("south").some((p) => p.label.includes("35th-Bronzeville-IIT")));
  assert.equal(MAP.isFogged(s, "south-0"), false);
  assert.equal(MAP.isFogged(s, "north-0"), true);
  assert.equal(MAP.withWalked(s, "north-0").walkedCollectors.includes("north-0"), true);
  const hood = { id: "south-0", district: "south", x: 0, z: 0 };
  const opts = MAP.travelOptions({ ...s, money: 2 }, hood, { x: 0, z: 0 });
  assert.equal(opts.find((o) => o.how === "bus").cost, 3);
  assert.equal(opts.find((o) => o.how === "bus").disabled, true);
  assert.ok(opts.filter((o) => o.how === "ride").length >= 2, "both home stations offered");
  assert.equal(MAP.zoomBack(2), 1); assert.equal(MAP.zoomBack(0), 0);
  assert.match(overlay, /WakingMinimap/); assert.match(overlay, /Travel confirm/); assert.ok(!overlay.includes("Stand-in art"), "playtest: no stand-in label");
});
test("46-50 wheel/popup/toast/tokens/safe-area", () => {
  assert.match(overlay, /flavor-/); assert.match(overlay, /ArrowDown/);
  const t = toastFor("riley", 4, 500, "Stay");
  assert.match(t.sub, /ceiling/); assert.ok(!t.sub.includes("(cap)"));
  const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  for (const tok of ["--color-flavor-direct", "--color-mute-strong", "--color-brick-hi", "safe-area-inset-left", "focus-visible"]) assert.ok(css.includes(tok), tok);
});
test("51-54 diner skips clean, baseline/shops untouched, parks off, 2780 unwired", () => {
  const diner = readFileSync(new URL("./wcd-rc7-diner-mall.test.mjs", import.meta.url), "utf8");
  assert.equal((diner.match(/skip: !HAS_GLBS/g) ?? []).length, 4);
  assert.ok(existsSync(new URL("../docs/diner-mall-90-cover-baseline.md", import.meta.url)));
  // Bug465 superseded "shops untouched": shops.ts now defines the pure
  // Dreamage buyGear (still unwired into the world; batch7 suite).
  assert.match(readFileSync(new URL("../src/game/shops.ts", import.meta.url), "utf8"), /export function buyGear/);
  assert.equal(ASSETS.PARKS_SAMPLE_ON, false);
  assert.equal(ASSETS.assetById("WCD-2780"), null);
  for (const f of readdirSync(new URL("../src/game/", import.meta.url))) {
    if (!/\.(ts|tsx)$/.test(f) || f === "storefront-assets.ts" || f === "story-packs.ts") continue;
    assert.ok(!src(f).includes("WCD-2780"), `${f} places 2780`);
  }
});
test("55 parents house audit doc exists, exterior only", () => {
  const doc = readFileSync(new URL("../docs/parents-house-interior-audit.md", import.meta.url), "utf8");
  assert.match(doc, /exterior only/i); assert.match(doc, /house\.ts/);
  assert.ok(!existsSync(new URL("../src/game/parents-house.ts", import.meta.url)));
});
test("56 camera sweep mall/diner/ring", () => {
  const boxes = CAM.cityBuildingBoxes();
  const dist = (x, z, b) => Math.hypot(x - Math.max(b.minX, Math.min(x, b.maxX)), z - Math.max(b.minZ, Math.min(z, b.maxZ)));
  for (const at of [ASSETS.MALL_ENTRY.front, ASSETS.DINER_2774.front, { x: ASSETS.RING_2777.x, z: ASSETS.RING_2777.z + 14 }]) {
    let cam = { x: at.x, z: at.z + 7.4 };
    for (let deg = 0; deg < 360; deg += 10) {
      const a = (deg * Math.PI) / 180;
      const target = CAM.pullCityCamera(at.x + Math.sin(a) * 7.4, at.z + Math.cos(a) * 7.4, at);
      for (let f = 0; f < 10; f++) {
        cam = CAM.keepCameraOut("city", cam.x + (target.x - cam.x) * 0.18, cam.z + (target.z - cam.z) * 0.18, at);
        assert.ok(Math.hypot(cam.x - at.x, cam.z - at.z) >= 1.1);
        for (const b of boxes) assert.ok(dist(cam.x, cam.z, b) >= 0.29, `${deg} in collider`);
      }
    }
  }
});
test("57-60 grid regions/menu/submenus/overlay contrast", () => {
  assert.deepEqual(GRID.GRID_REGIONS, ["alex-plate", "turn-banner", "minimap", "action-menu", "foe-stack", "confirm-bar", "log"]);
  const menu = GRID.gridMenu({ foeInReach: false, weaveCost: 3, de: 1, stones: 0, food: 0, dreamStones: 0, soulReady: false, soulLabel: "Soul Gate · 0/3", mov: 3, movesLeft: 0 });
  assert.deepEqual(menu.filter((r) => r.group === "core").map((r) => r.label), ["Attack", "Weave", "Item", "Move"]);
  assert.equal(menu[0].reason, "No foe in reach"); assert.equal(menu[3].disabled, true);
  assert.match(GRID.weaveRows({ de: 1, weaveCost: 3, foeInReach: false, focusReach: false })[0].reason, /Needs 4 DE/);
  assert.match(GRID.itemRows({ stones: 1, food: 0, dreamStones: 1, hpFull: true, deFull: false, spotted: true }).find((r) => r.id === "exit").reason, /spotted/);
  assert.equal(GRID.overlayContrastOk(), true);
  assert.match(src("dungeon-view.tsx"), /TILE_LAYERS/);
});
