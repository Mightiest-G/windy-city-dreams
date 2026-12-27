// Transport tiers (Gabriel, 2026-12-27): bus cheapest, L train mid-tier,
// Uber/taxi most; every paid fare scales with distance. Uber/taxi event
// arrival +affinity only for Olivia/Amber/Sarah, only the destination woman.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
globalThis.Audio = class { constructor() { this.volume = 1; this.loop = false; this.paused = true; } play() { return Promise.resolve(); } pause() {} };
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden: false, addEventListener() {}, documentElement: { style: {}, dataset: {} } };
const C = await import("../src/game/content.ts");
const CM = await import("../src/game/city-map.ts");
const NB = await import("../src/game/neighborhoods.ts");
const { useGame } = await import("../src/game/store.ts");
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const reset = (save) => useGame.setState({ save, mode: "play", node: null, popup: null, toast: null, postWheel: null, banner: null, log: [], logOpen: false, ending: null, results: null });
const home = NB.hoodById("south-0");
const WOMEN = ["riley", "amber", "lily", "anya", "jess", "sarah", "olivia"];

test("fares: bus < train < Uber/taxi at every hood/distance, all scale with distance", () => {
  for (const origin of [home, { x: 0, z: 0 }, { x: -150, z: -150 }, { x: 150, z: 150 }]) {
    for (const hood of NB.HOODS) {
      const bus = NB.busFare(origin.x, origin.z, hood);
      const train = NB.trainFare(origin.x, origin.z, hood);
      const taxi = NB.taxiFare(origin.x, origin.z, hood);
      assert.ok(bus < train && train < taxi, `${hood.id} bus ${bus} train ${train} taxi ${taxi}`);
      assert.equal(NB.transportFare("bus", origin.x, origin.z, hood), bus);
      assert.equal(NB.transportFare("ride", origin.x, origin.z, hood), train);
      assert.equal(NB.transportFare("taxi", origin.x, origin.z, hood), taxi);
    }
  }
  // Exact formulas + monotonic scaling along one ray.
  const hood = { id: "x", district: "south", x: 0, z: 0 };
  assert.equal(NB.busFare(0, 0, hood), 3);
  assert.equal(NB.trainFare(0, 0, hood), 6);
  assert.equal(NB.taxiFare(0, 0, hood), 30);
  let prev = [0, 0, 0];
  for (const d of [0, 10, 20, 50, 100, 200, 400]) {
    const fares = [NB.busFare(d, 0, hood), NB.trainFare(d, 0, hood), NB.taxiFare(d, 0, hood)];
    fares.forEach((f, i) => assert.ok(f >= prev[i], `fare ${i} scales at ${d}`));
    assert.ok(fares[0] < fares[1] && fares[1] < fares[2]);
    prev = fares;
  }
  assert.ok(NB.busFare(400, 0, hood) > NB.busFare(0, 0, hood), "bus scales");
  assert.ok(NB.trainFare(400, 0, hood) > NB.trainFare(0, 0, hood), "train scales");
  assert.ok(NB.taxiFare(400, 0, hood) > NB.taxiFare(0, 0, hood), "Uber/taxi scales");
});

test("map options: paid tiers cheapest-first, quoted = fare functions, disabled when short", () => {
  const hood = NB.hoodById("central-0");
  const rich = { ...C.freshSave(), money: 10000 };
  const opts = CM.travelOptions(rich, hood, home);
  const paid = opts.filter((o) => o.how !== "walk");
  assert.deepEqual(paid.map((o) => o.how), ["bus", "ride", "taxi"]);
  assert.equal(paid[0].cost, NB.busFare(home.x, home.z, hood));
  assert.equal(paid[1].cost, NB.trainFare(home.x, home.z, hood));
  assert.equal(paid[2].cost, NB.taxiFare(home.x, home.z, hood));
  assert.match(paid[0].label, /^Bus \$/);
  assert.match(paid[1].label, /L train \$/);
  assert.match(paid[2].label, /^Uber\/taxi \$/);
  assert.ok(!opts.some((o) => /free/.test(o.label) && o.how !== "walk"), "no paid tier is free");
  const poor = CM.travelOptions({ ...rich, money: paid[0].cost }, hood, home);
  assert.equal(poor.find((o) => o.how === "bus").disabled, false);
  assert.equal(poor.find((o) => o.how === "ride").disabled, true);
  assert.equal(poor.find((o) => o.how === "taxi").disabled, true);
  // South home stations keep both names, now with the train fare.
  const south = CM.travelOptions(rich, home, home).filter((o) => o.how === "ride");
  assert.equal(south.length, 2);
  assert.ok(south.every((o) => o.cost === NB.trainFare(home.x, home.z, home) && o.label.includes(`$${o.cost}`)));
  const ov = read("src/game/overlay.tsx");
  assert.ok(ov.includes("Bus cheapest · L train mid-tier · Uber/taxi most"));
  assert.ok(!ov.includes("L free") && !ov.includes("Bus $3"));
});

test("goHood charges quote for bus/train/Uber, 1 slot each; short fare refused", () => {
  for (const how of ["bus", "ride", "taxi"]) {
    const hood = NB.hoodById("central-0");
    const fare = NB.transportFare(how, home.x, home.z, hood);
    reset({ ...C.freshSave(), started: true, scene: "bronzeville", slot: "morning", money: 1000 });
    useGame.getState().goHood(hood.id, how);
    assert.equal(1000 - useGame.getState().save.money, fare, `${how} quote = charge`);
    assert.equal(useGame.getState().save.slot, "afternoon", `${how} uses 1 slot`);
    reset({ ...C.freshSave(), started: true, scene: "bronzeville", slot: "morning", money: fare - 1 });
    useGame.getState().goHood(hood.id, how);
    assert.equal(useGame.getState().save.money, fare - 1, `${how} short fare refused`);
    assert.equal(useGame.getState().save.scene, "bronzeville", `${how} refusal does not move Alex`);
    assert.equal(useGame.getState().save.slot, "morning", `${how} refusal uses no slot`);
  }
});

test("Uber arrival bump: only Olivia/Amber/Sarah, only her, once per day", () => {
  assert.deepEqual([...NB.LUXURY_ARRIVAL_WOMEN].sort(), ["amber", "olivia", "sarah"]);
  const save = { ...C.freshSave(), started: true, day: 4 };
  for (const who of WOMEN) {
    const hood = NB.HOODS.find((h) => h.who === who);
    assert.ok(hood, `${who} has a block`);
    const bumped = NB.taxiBump(save, hood);
    if (NB.LUXURY_ARRIVAL_WOMEN.includes(who)) {
      assert.equal(bumped.affinity[who], save.affinity[who] + NB.UBER_ARRIVAL_AFFINITY, `${who} +${NB.UBER_ARRIVAL_AFFINITY}`);
      assert.ok(bumped.note && bumped.note.includes(who[0].toUpperCase() + who.slice(1)), `${who} note`);
    } else {
      assert.deepEqual(bumped.affinity, save.affinity, `${who} gets no Uber bump`);
      assert.equal(bumped.note, null);
    }
    for (const other of WOMEN.filter((w) => w !== who)) {
      assert.equal(bumped.affinity[other], save.affinity[other], `${other} untouched by ${who} arrival`);
    }
  }
  // Plain and event hoods (no woman) bump nobody; no destination bumps nobody.
  for (const hood of [NB.HOODS.find((h) => h.event && !h.who), NB.HOODS.find((h) => !h.event && !h.who && !h.home), undefined]) {
    const bumped = NB.taxiBump(save, hood);
    assert.deepEqual(bumped.affinity, save.affinity);
    assert.equal(bumped.note, null);
  }
  // Once per woman per day; a new day can earn it again.
  const sarahHood = NB.HOODS.find((h) => h.who === "sarah");
  const first = NB.taxiBump(save, sarahHood);
  const again = NB.taxiBump({ ...save, affinity: first.affinity, flags: first.flags, freeAffinity: first.freeAffinity }, sarahHood);
  assert.equal(again.note, null);
  assert.deepEqual(again.affinity, first.affinity);
  const nextDay = NB.taxiBump({ ...save, day: 5, affinity: first.affinity, flags: first.flags, freeAffinity: first.freeAffinity }, sarahHood);
  assert.equal(nextDay.affinity.sarah, first.affinity.sarah + NB.UBER_ARRIVAL_AFFINITY);
});

test("store: Uber to Sarah bumps Sarah only; bus/train/other women do not", () => {
  const base = { ...C.freshSave(), started: true, scene: "bronzeville", slot: "morning", money: 10000 };
  reset(base);
  useGame.getState().goHood("central-1", "taxi"); // Sarah, Wells
  let s = useGame.getState().save;
  assert.equal(s.affinity.sarah, base.affinity.sarah + NB.UBER_ARRIVAL_AFFINITY);
  for (const who of WOMEN.filter((w) => w !== "sarah")) assert.equal(s.affinity[who], base.affinity[who], who);
  assert.match(useGame.getState().banner, /Sarah/);
  for (const how of ["bus", "ride"]) {
    reset(base);
    useGame.getState().goHood("central-1", how);
    assert.deepEqual(useGame.getState().save.affinity, base.affinity, `${how} arrival gives no bump`);
  }
  reset(base);
  useGame.getState().goHood("central-0", "taxi"); // Amber
  s = useGame.getState().save;
  assert.equal(s.affinity.amber, base.affinity.amber + NB.UBER_ARRIVAL_AFFINITY);
  assert.equal(s.affinity.olivia, base.affinity.olivia, "no global Amber/Olivia receipt bump");
  assert.equal(s.affinity.sarah, base.affinity.sarah);
});
