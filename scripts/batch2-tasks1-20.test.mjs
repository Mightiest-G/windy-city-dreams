// Batch #2 tasks 1-20 (docs/tasks/batch2.md Phase A 1-12, Phase B 13-20).
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { readFileSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);

// Fake localStorage before importing the store (slot records + settings live there).
const mem = new Map();
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
  removeItem: (k) => mem.delete(k),
};

const CAM = await import("../src/game/camera.ts");
const { colliders } = await import("../src/game/logic.ts");
const { sceneLoc, dedupePost } = await import("../src/game/story-loc.gen.ts");
const { hoodLine } = await import("../src/game/neighborhoods.ts");
const { freshSave } = await import("../src/game/content.ts");
const CL = await import("../src/game/conversation-log.ts");
const SLOTS = await import("../src/game/save-slots.ts");
const SET = await import("../src/game/settings.ts");
const { useGame, autosaveIfFloorCheckpoint } = await import("../src/game/store.ts");
const { escapeKey } = await import("../src/game/interact.ts");
const { BUILD_TAG } = await import("../src/game/build.ts");

const src = (f) => readFileSync(new URL(`../src/game/${f}`, import.meta.url), "utf8");

// --- Tasks 1-2: city camera orbit/lerp never inside building colliders, never in Alex's back.
function distToBox(x, z, b) {
  const cx = Math.max(b.minX, Math.min(x, b.maxX));
  const cz = Math.max(b.minZ, Math.min(z, b.maxZ));
  return Math.hypot(x - cx, z - cz);
}
for (const [name, at] of [["Six Corners", { x: -118.5, z: -214 }], ["south-16 pin", { x: 146.52, z: 129.37 }]]) {
  test(`tasks 1-2 camera orbit+lerp sweep clear of colliders at ${name}`, () => {
    const boxes = CAM.cityBuildingBoxes();
    assert.ok(boxes.length > 50);
    let cam = { x: at.x, z: at.z + 7.4 };
    for (let deg = 0; deg < 360; deg += 5) {
      const a = (deg * Math.PI) / 180;
      const desired = { x: at.x + Math.sin(a) * 7.4, z: at.z + Math.cos(a) * 7.4 };
      // Desired endpoint through the clamp, then simulate the lerp toward it frame by frame.
      const target = CAM.pullCityCamera(desired.x, desired.z, at);
      for (let f = 0; f < 12; f++) {
        cam = { x: cam.x + (target.x - cam.x) * 0.18, z: cam.z + (target.z - cam.z) * 0.18 };
        cam = CAM.keepCameraOut("city", cam.x, cam.z, at);
        const boom = Math.hypot(cam.x - at.x, cam.z - at.z);
        assert.ok(boom >= 1.1, `${name} ${deg}° boom ${boom.toFixed(2)} (inside Alex's back)`);
        for (const b of boxes) {
          assert.ok(distToBox(cam.x, cam.z, b) >= 0.29, `${name} ${deg}° camera inside collider ${JSON.stringify(b)} at ${cam.x},${cam.z}`);
        }
      }
      // followPose default/orbit framing at this spot too.
      const pose = CAM.followPose({
        scene: "city", talking: false, indoor: false, dream: false, grid: false,
        x: at.x, z: at.z, yaw: a, orbit: a, pitch: 0, roomCam: { height: 2, aim: 1 },
      });
      assert.ok(Math.hypot(pose.pos[0] - at.x, pose.pos[2] - at.z) >= 1.1, `${name} followPose boom`);
      for (const b of boxes) assert.ok(distToBox(pose.pos[0], pose.pos[2], b) >= 0.29, `${name} followPose in collider`);
    }
  });
}

test("task 3 scene 52 Empathetic post-wheel renders the playing line once", () => {
  const emp = sceneLoc(52, "empathetic");
  assert.equal(emp.split("She started playing").length - 1, 1, emp);
  const witty = sceneLoc(52, "witty");
  assert.equal(witty.split("She started playing").length - 1, 1, witty);
  assert.equal(dedupePost("abc", "abc def"), "def");
  assert.equal(dedupePost("xyz", "abc def"), "abc def");
});

test("task 4/A13 post-wheel paginated in overlay (scroll cue replaced pre-321)", () => {
  const o = src("overlay.tsx");
  assert.match(o, /PostWheelText/);
  assert.match(o, /paginatePostWheel/);
  assert.match(o, /Next →/);
  assert.ok(!o.includes("Scroll ↓"), "no scrollable post-wheel paragraph");
});

test("task 5 BUILD_TAG is current, not stale rc7-diner-mall", () => {
  assert.equal(BUILD_TAG, "rc40-approvals8-12");
});

test("task 6 server installs ProgressEvent polyfill before importing Nitro build", () => {
  const s = readFileSync(new URL("../server/index.mjs", import.meta.url), "utf8");
  assert.match(s, /globalThis\.ProgressEvent \?\?=/);
  assert.ok(s.indexOf("ProgressEvent") < s.indexOf("await import"), "polyfill precedes import");
});

test("task 7 far-north-0 stops saying door is shut once riley_date is set", () => {
  const before = hoodLine("far-north-0", freshSave());
  assert.match(before.text, /door stays shut/);
  const after = hoodLine("far-north-0", { ...freshSave(), flags: { ...freshSave().flags, riley_date: true } });
  assert.doesNotMatch(after.text, /shut/);
  assert.match(after.text, /Uptown theater/);
});

test("task 8 deltaText uses true minus U+2212", () => {
  assert.equal(CL.deltaText(-6, "Riley"), "▼ −6 Riley");
  assert.equal(CL.deltaText(-2.5, "Anya"), "▼ −2.5 Anya");
  assert.equal(CL.deltaText(10, "Riley"), "▲ +10 Riley");
});

test("task 9 conversation log footer hints rendered", () => {
  const o = src("overlay.tsx");
  assert.ok(o.includes("↑ ↓ Scroll · K Close · Esc Close"));
  assert.ok(o.includes("Newest line at the bottom · dialogue waits until you close the log"));
  assert.ok(o.includes("Swipe or drag to scroll"));
});

test("task 10 gamepad D-pad + right stick scroll the open log", () => {
  assert.equal(CL.logPadAction(CL.PAD_DPAD_UP, true, "dialogue"), "up");
  assert.equal(CL.logPadAction(CL.PAD_DPAD_DOWN, true, "dialogue"), "down");
  assert.equal(CL.logPadAction(CL.PAD_DPAD_DOWN, false, "dialogue"), null);
  assert.equal(CL.logStickScroll(0.1), 0);
  assert.ok(CL.logStickScroll(1) > 0 && CL.logStickScroll(-1) < 0);
  const o = src("overlay.tsx");
  assert.match(o, /logStickScroll\(pad\.axes\[3\]/);
  assert.match(o, /conversation-log-scroll/);
});

test("tasks 13-14 Pause has Save/Load/Settings/Journal + Quit to title with confirm", () => {
  const o = src("overlay.tsx");
  const pause = o.slice(o.indexOf("function PausePanel"), o.indexOf("export function Overlay"));
  for (const label of [">Save<", ">Load<", ">Settings<", ">Journal<", "Quit to title", "Unsaved progress since"]) {
    assert.ok(pause.includes(label), label);
  }
  assert.doesNotMatch(pause, />Notes</);
  assert.doesNotMatch(pause, />Title</);
});

test("task 15 Esc opens Pause during a dungeon run", () => {
  useGame.setState({
    mode: "play", logOpen: false,
    save: { ...freshSave(), started: true, scene: "dungeon", dreamRun: { dungeon: "factory", floor: 1 } },
  });
  escapeKey();
  assert.equal(useGame.getState().mode, "pause");
  useGame.setState({ mode: "play", save: { ...freshSave(), started: true } });
});

test("tasks 16-18 slots: empty/used/damaged, header, negative affinity preserved, delete", () => {
  mem.clear();
  assert.equal(SLOTS.readSlot(1).state, "empty");
  const save = { ...freshSave(), started: true, day: 9, play_seconds: 3661, flags: { ...freshSave().flags, riley_date_done: true } };
  save.affinity = { ...save.affinity, riley: -123 };
  const rec = SLOTS.writeSlot(1, save, { now: new Date("2026-12-26T12:00:00Z") });
  assert.equal(rec.savedAt, "2026-12-26T12:00:00.000Z");
  assert.equal(rec.play_seconds, 3661);
  assert.ok(rec.sceneIndex >= 2 && rec.sceneIndex <= 293, `sceneIndex ${rec.sceneIndex}`);
  const used = SLOTS.readSlot(1);
  assert.equal(used.state, "used");
  assert.equal(used.record.save.affinity.riley, -123, "legal negative affinity preserved");
  assert.equal(used.record.save.day, 9);
  assert.match(SLOTS.slotHeader(used.record), /Day 9 \w+ · .* · Scene \d+\/293/);
  assert.match(SLOTS.slotHeader(used.record), /1h 01m/);
  // Separate records: writing slot 2 / auto does not touch slot 1.
  SLOTS.writeSlot(2, { ...save, day: 10 });
  SLOTS.writeSlot("auto", { ...save, day: 11 });
  assert.equal(SLOTS.readSlot(1).record.save.day, 9);
  assert.equal(SLOTS.readSlot(2).record.save.day, 10);
  assert.equal(SLOTS.readSlot("auto").record.save.day, 11);
  // Damaged: corrupt JSON and invalid shape both read damaged, never throw.
  mem.set(SLOTS.slotKey(3), "{not json");
  assert.equal(SLOTS.readSlot(3).state, "damaged");
  mem.set(SLOTS.slotKey(3), JSON.stringify({ v: 1, savedAt: "x", save: {} }));
  assert.equal(SLOTS.readSlot(3).state, "damaged");
  assert.equal(SLOTS.deleteSlot(3), true);
  assert.equal(SLOTS.readSlot(3).state, "empty");
});

test("tasks 16-17 store saveToSlot/loadFromSlot round-trip + damaged load refused", () => {
  mem.clear();
  const save = { ...freshSave(), started: true, day: 7, money: 99 };
  save.affinity = { ...save.affinity, anya: -45 };
  useGame.setState({ save, mode: "pause", dirtySinceSave: true });
  assert.equal(useGame.getState().saveToSlot(2), true);
  assert.equal(useGame.getState().dirtySinceSave, false);
  useGame.setState({ save: { ...freshSave(), started: true, day: 1, money: 1 } });
  assert.equal(useGame.getState().dirtySinceSave, true, "progress after save is dirty (quit confirm)");
  assert.equal(useGame.getState().loadFromSlot(2), true);
  const loaded = useGame.getState().save;
  assert.equal(loaded.day, 7);
  assert.equal(loaded.money, 99);
  assert.equal(loaded.affinity.anya, -45);
  assert.equal(useGame.getState().dirtySinceSave, false);
  mem.set(SLOTS.slotKey(1), "garbage");
  assert.equal(useGame.getState().loadFromSlot(1), false);
  assert.equal(useGame.getState().saveToSlot("auto"), false, "autosave is not a manual slot");
});

test("task 19 autosave on day advance (rest) and floor checkpoint", () => {
  mem.clear();
  useGame.setState({ save: { ...freshSave(), started: true, day: 4, scene: "basement" }, mode: "play" });
  useGame.getState().rest();
  const auto = SLOTS.readSlot("auto");
  assert.equal(auto.state, "used");
  assert.equal(auto.record.save.day, 5);
  // Floor checkpoint helper: floor 1 -> 2 autosaves; same floor does not.
  mem.clear();
  const run = { dungeon: "factory", floor: 1 };
  const prev = { ...freshSave(), started: true, scene: "dungeon", dreamRun: run };
  const same = autosaveIfFloorCheckpoint(prev, { ...prev, dreamRun: { ...run } });
  assert.equal(SLOTS.readSlot("auto").state, "empty");
  const next = autosaveIfFloorCheckpoint(prev, { ...prev, dreamRun: { ...run, floor: 2 } });
  assert.equal(next.dreamRun.floor, 2);
  assert.equal(SLOTS.readSlot("auto").state, "used");
  assert.equal(SLOTS.readSlot("auto").record.save.dreamRun.floor, 2);
});

test("task 20 settings accessibility: scales, toggles, separate record, apply", () => {
  mem.clear();
  assert.deepEqual(SET.loadSettings(), SET.DEFAULT_SETTINGS);
  const saved = SET.saveSettings({ ...SET.DEFAULT_SETTINGS, textScale: 130, reduceMotion: true, highDistinction: true });
  assert.deepEqual(SET.loadSettings(), saved);
  assert.ok(mem.has(SET.SETTINGS_KEY));
  assert.ok(![...mem.keys()].some((k) => k.startsWith("wcd-slot-")), "settings separate from slots");
  assert.equal(SET.normalizeSettings({ textScale: 999 }).textScale, 100);
  assert.equal(SET.normalizeSettings({ textScale: 115 }).textScale, 115);
  const doc = { documentElement: { style: {}, dataset: {} } };
  SET.applySettings(saved, doc);
  assert.equal(doc.documentElement.style.fontSize, "20.8px");
  assert.equal(doc.documentElement.dataset.reduceMotion, "1");
  assert.equal(doc.documentElement.dataset.highDistinction, "1");
  // Store wiring persists + overlay offers 100/115/130.
  useGame.getState().setSettings({ textScale: 115 });
  assert.equal(useGame.getState().settings.textScale, 115);
  assert.equal(SET.loadSettings().textScale, 115);
  const o = src("overlay.tsx");
  assert.match(o, /Accessibility/);
  assert.match(o, /Reduce motion/);
  assert.match(o, /High-distinction palette/);
  const css = readFileSync(new URL("../src/styles.css", import.meta.url), "utf8");
  assert.match(css, /data-high-distinction/);
  assert.match(css, /data-reduce-motion/);
});
