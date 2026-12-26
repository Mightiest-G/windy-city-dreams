// Batch4 task 211: Dec 19 lock-regression suite. Every assertion is a locked
// ruling; a failure here means a lock moved, not that the test is stale.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync, readdirSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts");
const SC = await import("../src/game/scenes.ts");
const SP = await import("../src/game/story-packs.ts");
const SA = await import("../src/game/storefront-assets.ts");
const DR = await import("../src/game/dream.ts");
const ST = await import("../src/game/status.ts");
const DUN = await import("../src/game/dungeon.ts");
const GU = await import("../src/game/grid-ui.ts");
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

test("211 lock: 200 HP at level 1", () => {
  assert.equal(DR.alexHpMax(3, 1), 200);
  assert.equal(L.sheet(C.freshSave()).hp, 200);
});

test("211 lock: floor enemy roster (Factory F1-3 mobs, F4 three Mirror Selves, F5 Real Alex)", () => {
  assert.equal(DR.hallFloors("factory"), 5);
  for (const f of [1, 2, 3]) {
    assert.deepEqual(DR.floorBossIds("factory", f), [], `F${f} no boss`);
    assert.equal(DR.floorHasMobs("factory", f), true, `F${f} mobs`);
  }
  assert.deepEqual(DR.floorBossIds("factory", 4), ["mirror-self", "mirror-self", "mirror-self"]);
  assert.equal(DR.floorHasMobs("factory", 4), false, "F4 boss-only");
  assert.deepEqual(DR.floorBossIds("factory", 5), ["real-alex"]);
  assert.equal(DR.floorHasMobs("factory", 5), false, "F5 Real Alex alone");
  assert.deepEqual(DR.FLOOR_MOB_POOLS.factory[1], ["gearling", "steelwing-moth"]);
  assert.equal(DR.FLOOR_MOB_POOLS.factory[3], "all");
  assert.equal(DR.bookFor("mirror-self").trick, "gallery");
});

test("211 lock: softer Mirror reflect max(0, round(25% hit - 0.45 stat)), typed stat", () => {
  assert.equal(ST.reflectReduce(40, 0), 10);
  assert.equal(ST.reflectReduce(40, 10), 6); // round(10 - 4.5) half up
  assert.equal(ST.reflectReduce(10, 20), 0, "can be 0, no min 1");
  assert.equal(ST.reflectDamage(40, "physical", { def: 10, mentalResist: 0 }), 6);
  assert.equal(ST.reflectDamage(40, "dream", { def: 0, mentalResist: 10 }), 6);
  assert.equal(ST.reflectDamage(40, "physical", { def: 0, mentalResist: 10 }), 10, "physical reads DEF");
});

test("211 lock: spear/gloves are Body element", () => {
  assert.equal(DR.gearById("spear").element, "body");
  assert.equal(DR.gearById("gloves").element, "body");
});

test("211 lock: 2-phase fear shield", () => {
  const src = read("src/game/dungeon.ts");
  assert.match(src, /if \(run\.fear === 0\) run\.fearImmune = 2;/, "fear lift grants 2 immune phases");
  assert.match(src, /run\.fearImmune = Math\.max\(fearShield\(run\), 2\);/, "Focus lift grants at least 2");
});

test("211 lock: round-half-up default; defeat-loss and Guard round down", () => {
  assert.equal(DR.alexBase(5), 7); // round(6.5) half up
  assert.equal(DR.realAlexAtk(11, false), 29);
  assert.equal(ST.reflectReduce(30, 0), 8); // round(7.5) half up
  assert.deepEqual([1, 2, 3, 5, 10].map(DUN.defeatKeep), [1, 1, 2, 3, 5], "defeat keeps ceil(n/2)");
  assert.match(read("src/game/dungeon.ts"), /guard \? Math\.max\(1, Math\.floor\(rolled \* 0\.4\)\)/, "Guard rounds down");
});

test("211 lock: Weaving costs Recall Volley 7 / Lull Wave 8 DE", () => {
  assert.equal(GU.WEAVINGS.bow.name, "Recall Volley"); assert.equal(GU.WEAVINGS.bow.deCost, 7);
  assert.equal(GU.WEAVINGS.staff.name, "Lull Wave"); assert.equal(GU.WEAVINGS.staff.deCost, 8);
  assert.equal(GU.weavingCost("bow", 6), 7);
  assert.equal(GU.weavingCost("staff", 6), 8);
});

test("211 lock: 4 legacy Riley beats stripped", () => {
  assert.deepEqual([...SP.RILEY_LEGACY_REMOVED], ["riley_2_true", "riley_2_bit", "riley_2_bail", "riley_return"]);
  for (const node of SP.RILEY_LEGACY_REMOVED) {
    assert.equal(C.LINES[node], undefined, node + " not a dialogue node");
    assert.equal(SC.GROK_SCENES[node], undefined, node + " not scene-mapped");
  }
});

test("211 lock: PARKS_SAMPLE_ON false; WCD-2780 unwired", () => {
  assert.equal(SP.PARKS_SAMPLE_ON, false);
  assert.equal(SA.PARKS_SAMPLE_ON, false);
  assert.equal(SP.HOTDOG_2780_SLOT.url, null, "held slot ships no URL");
  const loaders = readdirSync(new URL("../src/game", import.meta.url))
    .filter((f) => /\.(ts|tsx)$/.test(f) && !["story-packs.ts", "storefront-assets.ts"].includes(f));
  for (const f of loaders) {
    const src = read("src/game/" + f);
    assert.ok(!/WCD-2780|HOTDOG_2780/.test(src), f + " must not reference WCD-2780");
  }
});
