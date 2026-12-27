// Gabriel approvals 8-12 (2026-12-27): Dreamstone heal/Dreamage, grid
// defeat/move/dungeon, home wheels, parents interior R2, 153-cover.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts");
const DUN = await import("../src/game/dungeon.ts");
const DR = await import("../src/game/dream.ts");
const GU = await import("../src/game/grid-ui.ts");
const DI = await import("../src/game/dialogue.ts");
const K = await import("../src/game/city-kits.ts");
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const mk = (extra = {}) => ({ ...C.freshSave(), started: true, ...extra });
const calm = (runExtra = {}, extra = {}) => {
  const run = { ...DUN.emptyRun("factory", "none", 6), hp: 100, de: 5, moves: 3, ...runExtra };
  const cleared = DUN.floorOf(run).ents.filter((e) => e.kind === "enemy" || e.kind === "boss").map((e) => e.id);
  return { ...mk(), scene: "dungeon", dreamRun: { ...run, cleared }, ...extra };
};

test("8 Dreamstone heals 16 or breaks into 6 Dreamage, no stat/DE gain", () => {
  const hurt = calm({}, { dreamStones: 2, dreamCoins: 3 });
  let r = DUN.gridAct(hurt, "dreamstone", L.gridStats(hurt));
  assert.equal(r.save.dreamStones, 1); assert.equal(r.save.dreamRun.hp, 116);
  assert.equal(r.save.dreamCoins, 3);
  r = DUN.gridAct(r.save, "dreamstone-convert", L.gridStats(r.save));
  assert.equal(r.save.dreamStones, 0); assert.equal(r.save.dreamCoins, 9);
  assert.equal(DR.DREAMSTONE_HEAL, 16); assert.equal(DR.DREAMSTONE_DREAMAGE, 6);
  const rows = GU.itemRows({ stones: 0, food: 0, dreamStones: 1, hpFull: false, deFull: true, spotted: false });
  assert.equal(rows.find((x) => x.id === "dreamstone").effect, "Heals 16 HP");
  assert.equal(rows.find((x) => x.id === "dreamstone-convert").effect, "Break into 6 Dreamage");
});

test("9 defeat wakes basement, halves stones/inventory except story; dungeon rooms/corridors", () => {
  const save = mk({ scene: "dungeon", stones: 5, dreamStones: 5, dreamCoins: 5,
    bag: [{ id: "food", qty: 5 }, { id: "sword", qty: 2 }, { id: "chocolate", qty: 3 }] });
  const d = DUN.dreamDefeat(save);
  assert.equal(d.scene, "basement");
  assert.deepEqual([d.stones, d.dreamStones, d.dreamCoins], [3, 3, 3]);
  assert.deepEqual(d.bag, [{ id: "food", qty: 3 }, { id: "sword", qty: 1 }, { id: "chocolate", qty: 3 }]);
  const map = DUN.genFloor("factory", 1, 6);
  assert.ok(map.floor.flat().filter(Boolean).length > 40, "rooms+corridors floor");
  assert.match(read("src/game/dungeon.ts"), /function corridor\(/);
});

test("9 forward move costs the turn (enemy phase runs)", () => {
  // Calm floor: after a step the turn counter has advanced via enemyPhase.
  const save = calm();
  const run = save.dreamRun; const map = DUN.floorOf(run);
  const dirs = [{ x: 0, z: -1, f: 0 }, { x: -1, z: 0, f: 1 }, { x: 0, z: 1, f: 2 }, { x: 1, z: 0, f: 3 }];
  const d = dirs.find((v) => map.floor[run.z + v.z]?.[run.x + v.x] &&
    !map.ents.some((e) => e.x === run.x + v.x && e.z === run.z + v.z && e.kind !== "stairs"));
  assert.ok(d, "passable step exists");
  const before = run.turnNo ?? 1;
  const r = DUN.stepDream({ ...save, dreamRun: { ...run, facing: d.f } }, "forward",
    L.gridStats(save));
  assert.ok(r.save.dreamRun.turnNo > before, "move spent turn");
});

test("10 home gates 83/93/134/166 have wheel + Stay/Help/Leave pop-up", () => {
  for (const [node, scene] of [["amber_home",83],["sarah_home",93],["lily_home",134],["jess_home",166]]) {
    const line = C.LINES[node];
    assert.equal(line.wheel.scene, scene, node);
    assert.ok(line.choices.every((c) => c.next === `${node}_2`), `${node} continues either way`);
    const spec = DI.specScene(scene);
    assert.deepEqual(spec.popup.options, ["stay", "help", "leave"]);
    assert.deepEqual(DI.validateScene(spec), []);
  }
});

test("11 parents interior wired: door, scene, exit, R2 GLB", () => {
  assert.ok(L.interacts("bronzeville").some((i) => i.id === "parents-door" && i.scene === "parents"));
  assert.ok(L.interacts("parents").some((i) => i.scene === "bronzeville"));
  assert.equal(L.normalizeSave(mk({ scene: "parents" })).scene, "parents");
  assert.ok(L.colliders("parents").length > 0);
  assert.match(read("src/game/world.tsx"), /parents-house-int\.glb/);
});

test("12 153-cover exactly", () => {
  const c = K.hoodCover();
  assert.equal(c.groups.reduce((n, g) => n + g.places.length, 0), 153);
  assert.equal(c.boxes.length, 153);
  assert.equal(K.HOOD_COVER_TARGET, 153);
});
