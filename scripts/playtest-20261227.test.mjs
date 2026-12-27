// Playtest 2026-12-27 (live rc38): bugs found by live crawl + simulated
// playthrough + UI/logic audits, fixed in rc40-approvals8-12.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
globalThis.Audio = class { constructor() { this.volume = 1; this.loop = false; this.paused = true; } play() { return Promise.resolve(); } pause() {} };
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden: false, addEventListener() {}, documentElement: { style: {}, dataset: {} } };
const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts");
const DU = await import("../src/game/dungeon.ts");
const CM = await import("../src/game/city-map.ts");
const NB = await import("../src/game/neighborhoods.ts");
const { useGame } = await import("../src/game/store.ts");
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const reset = (save) => useGame.setState({ save, mode: "play", node: null, popup: null, toast: null, postWheel: null, banner: null, log: [], logOpen: false, ending: null, results: null });

test("travel uses exactly 1 slot, capped at late; no placeholder text", () => {
  assert.equal(L.travelSlotAdvance({ ...C.freshSave(), slot: "morning" }).slot, "afternoon");
  assert.equal(L.travelSlotAdvance({ ...C.freshSave(), slot: "late" }).slot, "late");
  const ov = read("src/game/overlay.tsx");
  assert.ok(!ov.includes("slots per method placeholder"));
  assert.ok(!ov.includes("Stand-in art"));
  reset({ ...C.freshSave(), started: true, scene: "bronzeville", slot: "morning", money: 500 });
  useGame.getState().goHood("central-0", "taxi");
  assert.equal(useGame.getState().save.slot, "afternoon");
});

test("locked district cannot be entered via goHood; map zoom respects lock", () => {
  reset({ ...C.freshSave(), started: true, scene: "bronzeville", money: 500 });
  assert.equal(CM.districtLock("far-southeast", useGame.getState().save).locked, true);
  useGame.getState().goHood("far-southeast-0", "walk");
  assert.equal(useGame.getState().save.scene, "bronzeville");
  assert.match(read("src/game/overlay.tsx"), /NumpadAdd"\) && zoom < 2 && !lock\.locked/);
});

test("taxi quote from Bronzeville equals charge", () => {
  const save = { ...C.freshSave(), started: true, scene: "bronzeville", money: 1000 };
  const hood = NB.hoodById("central-0");
  const origin = NB.HOODS.find((h) => h.id === "south-0");
  const quoted = CM.travelOptions(save, hood, origin).find((o) => o.how === "taxi").cost;
  reset(save);
  useGame.getState().goHood("central-0", "taxi");
  assert.equal(1000 - useGame.getState().save.money, quoted);
});

test("passHour does nothing in dungeon; portrait rail has Sleep and dungeon guard", () => {
  reset({ ...C.freshSave(), started: true, scene: "dungeon", slot: "morning", energy: 3 });
  useGame.getState().passHour();
  assert.equal(useGame.getState().save.slot, "morning");
  assert.equal(useGame.getState().save.scene, "dungeon");
  const ov = read("src/game/overlay.tsx");
  assert.match(ov, /sleepHour\(save\.slot, save\.scene\)[\s\S]{0,300}openTalk\("sleep_gate"\)/);
  assert.ok(ov.includes('save.scene !== "dungeon" && <Btn onClick={passHour}>Next phase</Btn>'));
});

test("dungeon floors have no stacked entities", () => {
  for (const d of ["factory", "crossroads", "mirror", "puppet"]) {
    for (let floor = 1; floor <= 5; floor++) for (let seed = 1; seed <= 40; seed++) {
      let map; try { map = DU.genFloor(d, floor, seed); } catch { continue; }
      const seen = new Set();
      for (const e of map.ents) {
        const k = `${e.x},${e.z}`;
        assert.ok(!seen.has(k), `${d} f${floor} s${seed} stacked at ${k}: ${e.kind}`);
        seen.add(k);
      }
    }
  }
});

test("legacy bag stone/dreamstone rows fold into counters", () => {
  const save = L.normalizeSave({ ...C.freshSave(), stones: 1, dreamStones: 0, bag: [{ id: "stone", qty: 2 }, { id: "dreamstone", qty: 1 }, { id: "food", qty: 1 }] });
  assert.equal(save.stones, 3);
  assert.equal(save.dreamStones, 1);
  assert.deepEqual(save.bag, [{ id: "food", qty: 1 }]);
});

test("corrupt phone choice does not softlock; bogus choice not recorded", () => {
  reset({ ...C.freshSave(), started: true, phoneChoices: { riley_wings_invite: "bogus" } });
  useGame.getState().phoneReply("riley_wings_invite", "yes");
  assert.equal(useGame.getState().save.phoneChoices.riley_wings_invite, "yes");
  reset({ ...C.freshSave(), started: true });
  useGame.getState().phoneReply("riley_wings_invite", "nope");
  assert.equal(useGame.getState().save.phoneChoices.riley_wings_invite, undefined);
});

test("UI: Btn forwards aria-label, dialogue scrolls+announces, Enter not hijacked", () => {
  const ov = read("src/game/overlay.tsx");
  assert.ok(ov.includes('aria-label={ariaLabel}'));
  assert.ok(ov.includes('max-h-[92dvh] max-w-2xl overflow-y-auto'));
  assert.ok(ov.includes('aria-live="polite"'));
  assert.ok(ov.includes('e.target.closest("button,input,select,textarea,a")'));
  assert.match(read("src/styles.css"), /min-width: 720px/);
});
