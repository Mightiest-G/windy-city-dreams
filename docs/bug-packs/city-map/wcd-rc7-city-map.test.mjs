// rc7-city-map (Windy City Dreams): docs/ui/city-map.md v0.2 §17, owner decisions Dec 5 2026 4:11 PM CT, GM v0.2 review.
// Fares (L 0, bus 3 always offered, taxi live formula), travel time slots from config (placeholder, never a literal),
// clock paused while the map is open, Day 1 Bronzeville-only fog saved / loaded / migrated, both home stations with no
// train scene, waking map key M only (Ctrl/Cmd/Alt ignored; L and K never; dungeon keys unchanged), north-up minimap.
// Standalone: imports src/game only (no src/lib).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createJiti } from "jiti";

const mem = new Map();
globalThis.localStorage ??= {
  getItem: (k) => mem.get(k) ?? null,
  setItem: (k, v) => void mem.set(k, String(v)),
  removeItem: (k) => void mem.delete(k),
};
globalThis.window ??= globalThis;
const jiti = createJiti(import.meta.url);
const { BUILD_TAG } = await jiti.import("../src/game/build.ts");
const CM = await jiti.import("../src/game/city-map.ts");
const { freshSave } = await jiti.import("../src/game/content.ts");
const { normalizeSave, streetBlocked } = await jiti.import("../src/game/logic.ts");
const N = await jiti.import("../src/game/neighborhoods.ts");
const { GRID_SCALE } = await jiti.import("../src/game/city.ts");
const { CTA_STAIR_FEET } = await jiti.import("../src/game/station.ts");
const { useGame } = await jiti.import("../src/game/store.ts");
const { sim } = await jiti.import("../src/game/input.ts");

const raw = (f) => readFileSync(new URL(`../src/game/${f}`, import.meta.url), "utf8");
const code = (f) => raw(f).replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
const fnBody = (src, start) => {
  const i = src.indexOf(start);
  assert.ok(i >= 0, `missing ${start}`);
  let depth = 0;
  for (let j = src.indexOf("{", i); j < src.length; j += 1) {
    if (src[j] === "{") depth += 1;
    else if (src[j] === "}" && --depth === 0) return src.slice(i, j + 1);
  }
  return src.slice(i);
};
const HOME = N.HOODS.find((h) => h.home);
const plain = N.HOODS.find((h) => !h.who && !h.event && !h.home && h.district === "central"); // busOk false
const mk = (patch = {}) => ({ ...freshSave(), started: true, scene: "city", ward: "south", slot: "morning", money: 100, ...patch });
const go = (save, ...args) => {
  useGame.setState({ save, mode: "map", node: null });
  useGame.getState().goHood(...args);
  return useGame.getState();
};
const withSlots = (patch, fn) => {
  const keep = { ...CM.TRAVEL_SLOTS };
  Object.assign(CM.TRAVEL_SLOTS, patch);
  try { fn(); } finally { Object.assign(CM.TRAVEL_SLOTS, keep); }
};

test("BUILD_TAG is rc7-city-map", () => assert.equal(BUILD_TAG, "rc7-city-map"));

// ---- fares ------------------------------------------------------------------------------------------------
test("fares: the L is free, the bus is $3, both read from config", () => {
  assert.equal(CM.L_FARE, 0);
  assert.equal(CM.BUS_FARE, 3);
  sim.x = HOME.x; sim.z = HOME.z;
  assert.equal(go(mk({ money: 50 }), plain.id, "ride").save.money, 50, "L ride costs nothing");
  assert.equal(go(mk({ money: 50 }), plain.id, "bus").save.money, 47, "bus costs $3");
  assert.equal(go(mk({ money: 2 }), plain.id, "bus").save.scene, "city");
  assert.equal(useGame.getState().save.money, 2, "under $3: no bus");
});

test("fares: the bus is always offered (a hood with no woman and no event still takes the bus)", () => {
  assert.equal(N.busOk(plain), false, "fixture: the old busOk gate would refuse this hood");
  const st = go(mk({ money: 10, mark: null }), plain.id, "bus");
  assert.equal(st.save.money, 7);
  assert.deepEqual(st.save.mark, { x: plain.x, z: plain.z });
  assert.match(st.banner ?? "", /three-dollar bus/);
  const store = code("store.ts");
  assert.ok(!/busOk\s*\(/.test(store), "store no longer gates the bus on busOk");
  assert.ok(!/how === "bus" \? 5\b/.test(store), "no $5 literal");
  assert.ok(!/Bus \$5|five-dollar|five dollars/.test(raw("overlay.tsx") + raw("store.ts") + raw("neighborhoods.ts")));
});

test("fares: taxi keeps $30 + 5 × floor(dist / 5) with dist in rc5 metres (/ GRID_SCALE)", () => {
  assert.equal(GRID_SCALE, 1.98);
  for (const [x, z] of [[0, 0], [HOME.x, HOME.z], [120, -300]]) {
    const dist = Math.hypot(plain.x - x, plain.z - z) / 1.98;
    assert.equal(N.taxiFare(x, z, plain), 30 + Math.floor(dist / 5) * 5);
  }
  sim.x = 0; sim.z = 0;
  const fare = N.taxiFare(0, 0, plain);
  assert.equal(go(mk({ money: 500 }), plain.id, "taxi").save.money, 500 - fare);
});

// ---- time slots -------------------------------------------------------------------------------------------
test("time slots: every method spends TRAVEL_SLOTS[how] (config placeholder), not a literal", () => {
  assert.equal(CM.TRAVEL_SLOTS_PLACEHOLDER, true);
  for (const how of ["walk", "ride", "bus", "taxi"]) assert.ok(how in CM.TRAVEL_SLOTS, how);
  for (const n of [0, 1, 2, 3]) {
    withSlots({ walk: n, ride: n, bus: n, taxi: n }, () => {
      for (const how of ["walk", "ride", "bus", "taxi"]) {
        sim.x = 0; sim.z = 0;
        const st = go(mk({ slot: "early", money: 999 }), plain.id, how);
        const want = ["early", "morning", "afternoon", "evening", "night", "late"][Math.min(5, n)];
        assert.equal(st.save.slot, want, `${how} with ${n} slot(s)`);
      }
    });
  }
});

test("time slots: walking home to the bungalow also spends the configured slots; capped at late night", () => {
  withSlots({ walk: 2 }, () => {
    const st = go(mk({ slot: "morning" }), HOME.id, "walk");
    assert.equal(st.save.scene, "bronzeville");
    assert.equal(st.save.slot, "evening");
    assert.equal(go(mk({ slot: "night" }), HOME.id, "walk").save.slot, "late");
  });
  const body = fnBody(code("store.ts"), "goHood: (id, how, station)");
  assert.match(body, /advanceSlots\(get\(\)\.save, travelSlots\(how\)\)/);
  assert.ok(!/advanceSlots\([^)]*,\s*\d+\s*\)/.test(body), "no literal slot count");
});

// ---- clock paused while the map is open --------------------------------------------------------------------
test("clock: Next phase does nothing while the map is open, and works in play", () => {
  assert.equal(CM.timePaused("map"), true);
  assert.equal(CM.timePaused("play"), false);
  useGame.setState({ save: mk({ slot: "morning", energy: 100, scene: "bronzeville" }), mode: "map" });
  useGame.getState().passHour();
  assert.equal(useGame.getState().save.slot, "morning");
  assert.equal(useGame.getState().save.energy, 100);
  assert.equal(useGame.getState().mode, "map");
  useGame.setState({ mode: "play" });
  useGame.getState().passHour();
  assert.equal(useGame.getState().save.slot, "afternoon");
});

test("clock: browsing the map and cancelling costs no time (travel only on Confirm)", () => {
  const panel = fnBody(code("overlay.tsx"), "function MapPanel()");
  const calls = panel.match(/goHood\(/g) ?? [];
  assert.equal(calls.length, 1, "goHood is called once, from Confirm");
  assert.match(panel, /Confirm/);
  assert.match(panel, /setPending\(null\)/);
});

// ---- fog ---------------------------------------------------------------------------------------------------
test("Day 1: only Bronzeville is revealed", () => {
  assert.deepEqual([...CM.CITY_FOG_DAY1], [HOME.id]);
  assert.equal(HOME.name, "Bronzeville");
  assert.deepEqual([...CM.fogCleared(freshSave())], [HOME.id]);
  assert.deepEqual(normalizeSave({ ...freshSave(), started: true }).walkedCollectors, [HOME.id]);
  useGame.getState().newGame();
  assert.deepEqual([...CM.fogCleared(useGame.getState().save)], [HOME.id]);
});

test("fog: walking a collector clears that neighborhood once, unknown ids are ignored", () => {
  useGame.setState({ save: mk({ walkedCollectors: [HOME.id] }), mode: "play" });
  useGame.getState().walkCollector(plain.id);
  useGame.getState().walkCollector(plain.id);
  useGame.getState().walkCollector("nowhere-9");
  assert.deepEqual(useGame.getState().save.walkedCollectors, [HOME.id, plain.id]);
  assert.match(code("overlay.tsx"), /st\.walkCollector\(at\.id\)/);
});

test("fog: saved in the slot and restored on load", () => {
  const save = mk({ walkedCollectors: [HOME.id, plain.id] });
  useGame.setState({ save, mode: "play" });
  const persisted = useGame.persist.getOptions().partialize(useGame.getState());
  const back = normalizeSave(JSON.parse(JSON.stringify(persisted.save)));
  assert.deepEqual(back.walkedCollectors, [HOME.id, plain.id]);
});

test("fog: old saves (no field) load with Bronzeville + the drop point's hood + places she has had him", () => {
  const amberHoods = N.HOODS.filter((h) => h.who === "amber").map((h) => h.id);
  const old = { ...mk(), flags: { clock6: true, outfit_amber: true }, mark: { x: plain.x, z: plain.z } };
  delete old.walkedCollectors;
  const got = normalizeSave(old).walkedCollectors;
  assert.ok(got.includes(HOME.id));
  assert.ok(got.includes(plain.id), "hood at the saved drop point");
  for (const id of amberHoods) assert.ok(got.includes(id), id);
  const bare = { ...mk(), flags: { clock6: true }, mark: null };
  delete bare.walkedCollectors;
  assert.deepEqual(normalizeSave(bare).walkedCollectors, [HOME.id]);
  // junk is dropped and Bronzeville always comes back
  assert.deepEqual(normalizeSave({ ...mk(), walkedCollectors: ["x", 7, plain.id, plain.id] }).walkedCollectors, [HOME.id, plain.id]);
  // the persist migrate path (pre-v2 Grok save) also fills it
  const migrated = useGame.persist.getOptions().migrate({ save: bare }, 0);
  assert.deepEqual(migrated.save.walkedCollectors, [HOME.id]);
});

// ---- home stations, no train scene ----------------------------------------------------------------------
test("both home stations: the player picks; each drops Alex at its own point in the city", () => {
  const stops = CM.lStops(HOME);
  assert.deepEqual(stops.map((s) => s.station), ["sox-35th", "35th-iit"]);
  assert.deepEqual(stops.map((s) => s.label), ["L · Sox-35th", "L · 35th–IIT"]);
  const foot = CTA_STAIR_FEET.find((f) => f.id === "35th-west");
  const a = go(mk({ scene: "basement" }), HOME.id, "ride", "sox-35th").save;
  assert.equal(a.scene, "city");
  assert.deepEqual(a.mark, { x: foot.x, z: foot.z });
  const b = go(mk({ scene: "basement" }), HOME.id, "ride", "35th-iit").save;
  assert.equal(b.scene, "city");
  assert.notDeepEqual(a.mark, b.mark);
  for (const s of CM.HOME_STATIONS) assert.equal(streetBlocked(s.x, s.z), false, `${s.name} drop is walkable`);
  assert.equal(CM.homeStation("35th-iit").placeholder, true, "IIT has no station model yet: labelled placeholder");
});

test("no train scene: every L ride lands in the city", () => {
  for (const h of [plain, HOME, N.HOODS.find((x) => x.who === "riley")]) {
    const st = go(mk(), h.id, "ride", h.home ? "sox-35th" : null);
    assert.equal(st.save.scene, "city", h.id);
    assert.notEqual(st.save.scene, "train");
  }
  const body = fnBody(code("store.ts"), "goHood: (id, how, station)");
  assert.ok(!/"train"/.test(body), "goHood never names the train scene");
  assert.equal(go(mk(), plain.id, "ride").save.mark.x, plain.x);
});

// ---- keys ---------------------------------------------------------------------------------------------------
test("waking map key: M opens; Ctrl/Cmd/Alt+M do not; L and K do not", () => {
  for (const scene of ["city", "bronzeville", "basement", "shop"]) {
    assert.equal(CM.mapKeyOpens({ code: "KeyM" }, scene), true, scene);
    assert.equal(CM.mapKeyOpens({ code: "KeyM", shiftKey: true }, scene), true, "Shift is not a blocking modifier");
    for (const m of ["ctrlKey", "metaKey", "altKey"]) assert.equal(CM.mapKeyOpens({ code: "KeyM", [m]: true }, scene), false, `${m}+M ${scene}`);
    assert.equal(CM.mapKeyOpens({ code: "KeyL" }, scene), false, `L ${scene}`);
    assert.equal(CM.mapKeyOpens({ code: "KeyK" }, scene), false, `K ${scene}`);
  }
  assert.equal(CM.WAKING_MAP_KEY, "KeyM");
  assert.notEqual(CM.WAKING_MAP_KEY, CM.WHEEL_LOG_KEY_PROPOSED);
});

test("dungeon keys unchanged: M and L still open the dungeon map; K never", () => {
  assert.equal(CM.mapKeyOpens({ code: "KeyM" }, "dungeon"), true);
  assert.equal(CM.mapKeyOpens({ code: "KeyL" }, "dungeon"), true);
  assert.equal(CM.mapKeyOpens({ code: "KeyK" }, "dungeon"), false);
  assert.equal(CM.mapKeyOpens({ code: "KeyM" }, "crossroads"), true);
  const ov = code("overlay.tsx");
  assert.match(ov, /if \(mapKeyOpens\(e, st\.save\.scene\)\) st\.setMode\("map"\);/);
  assert.ok(!/e\.code === "KeyM" \|\| e\.code === "KeyL"/.test(ov), "old waking M-or-L bind removed");
  assert.ok(!/"KeyK"/.test(ov), "overlay binds nothing to K");
  assert.match(fnBody(ov, "function MapPanel()"), /if \(save\.scene === "dungeon"\) \{\s*const hint = stairsHint\(save\);/, "dungeon map panel (stairs) untouched");
});

// ---- minimap ------------------------------------------------------------------------------------------------
test("waking minimap is north-up: the map never rotates; north is up, east is right", () => {
  const save = mk({ walkedCollectors: [HOME.id] });
  for (const yaw of [0, 0.7, Math.PI / 2, Math.PI, -2.1]) {
    const m = CM.wakingMini(save, HOME.x, HOME.z, yaw);
    assert.equal(m.rotation, 0);
    assert.equal(m.north, "top");
  }
  assert.equal(CM.wakingMini(save, 0, 0, 0).chevron, 0);
  assert.equal(CM.wakingMini(save, 0, 0, Math.PI / 2).chevron, -90, "facing west (-x) points the chevron left");
  assert.ok(CM.toMini(0, 0, 0, -10).dy < 0, "north (-z) is up");
  assert.ok(CM.toMini(0, 0, 10, 0).dx > 0, "east (+x) is right");
  const view = raw("city-minimap-view.tsx");
  assert.match(view, /rotate\(\$\{mini\.rotation\}\)/);
  assert.match(view, />N</);
  assert.match(code("overlay.tsx"), /<WakingMinimapSlot scene=\{save\.scene\}>/);
});

test("waking minimap: Day 1 label Bronzeville, home stations and fog in range, scenes city + bronzeville only", () => {
  const save = mk({ walkedCollectors: [HOME.id] });
  const m = CM.wakingMini(save, HOME.x, HOME.z, 0);
  assert.equal(m.label, "Bronzeville");
  assert.ok(m.pins.some((p) => p.kind === "house"));
  assert.ok(m.pins.some((p) => p.kind === "rail" && p.label === "Sox-35th"));
  assert.equal(CM.wakingMini({ ...save, scene: "bronzeville" }, 0, 0, 0).label, "Bronzeville");
  assert.deepEqual([...CM.MINIMAP_SCENES], ["city", "bronzeville"]);
  assert.equal(CM.MINIMAP_RANGE_M > 0, true);
});
