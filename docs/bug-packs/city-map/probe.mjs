// rc7-city-map Part B behaviour probe. Runs the project's own src/game through its own jiti. Prints PASS / STOP lines.
// Usage (from partB.sh): node probe.mjs <project-root>
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(process.argv[2] ?? ".");
const req = createRequire(join(root, "package.json"));
const { createJiti } = await import(pathToFileURL(req.resolve("jiti")).href);
const mem = new Map();
globalThis.localStorage ??= { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => void mem.set(k, String(v)), removeItem: (k) => void mem.delete(k) };
globalThis.window ??= globalThis;
const jiti = createJiti(join(root, "package.json"));
const g = (f) => jiti.import(join(root, "src/game", f));
const CM = await g("city-map.ts");
const { freshSave } = await g("content.ts");
const { normalizeSave } = await g("logic.ts");
const N = await g("neighborhoods.ts");
const { useGame } = await g("store.ts");
const { sim } = await g("input.ts");

let bad = 0;
const check = (ok, msg) => { console.log(`${ok ? "PASS" : "STOP"}: B4 ${msg}`); if (!ok) bad += 1; };
const HOME = N.HOODS.find((h) => h.home);
const plain = N.HOODS.find((h) => !h.who && !h.event && !h.home && h.district === "central");
const mk = (p = {}) => ({ ...freshSave(), started: true, scene: "city", ward: "south", slot: "early", money: 100, ...p });
const go = (save, ...a) => { useGame.setState({ save, mode: "map", node: null }); useGame.getState().goHood(...a); return useGame.getState(); };
const ORDER = ["early", "morning", "afternoon", "evening", "night", "late"];
sim.x = 0; sim.z = 0;

check(CM.BUS_FARE === 3 && CM.L_FARE === 0, `config fares bus=${CM.BUS_FARE} L=${CM.L_FARE} (want 3 / 0)`);
let s = go(mk({ money: 10 }), plain.id, "bus");
check(s.save.money === 7 && s.save.scene === "city", `bus to ${plain.id} (no woman, no event): money 10 -> ${s.save.money} (want 7), always offered`);
s = go(mk({ money: 10 }), plain.id, "ride");
check(s.save.money === 10 && s.save.scene === "city", `L to ${plain.id}: money ${s.save.money} (want 10), scene ${s.save.scene} (want city, no train)`);
sim.x = 0; sim.z = 0;
const fare = N.taxiFare(0, 0, plain);
const dist = Math.hypot(plain.x, plain.z) / 1.98;
s = go(mk({ money: 500 }), plain.id, "taxi");
check(fare === 30 + Math.floor(dist / 5) * 5 && s.save.money === 500 - fare, `taxi $${fare} = 30 + 5 x floor(dist/5)`);
const a = go(mk({ scene: "basement" }), HOME.id, "ride", "sox-35th").save;
const b = go(mk({ scene: "basement" }), HOME.id, "ride", "35th-iit").save;
check(a.scene === "city" && b.scene === "city" && JSON.stringify(a.mark) !== JSON.stringify(b.mark), `both home stations land in the city at different points (${JSON.stringify(a.mark)} / ${JSON.stringify(b.mark)})`);
for (const n of [0, 2]) {
  const keep = { ...CM.TRAVEL_SLOTS };
  Object.assign(CM.TRAVEL_SLOTS, { walk: n, ride: n, bus: n, taxi: n });
  const got = ["walk", "ride", "bus", "taxi"].map((how) => go(mk({ money: 999 }), plain.id, how).save.slot);
  Object.assign(CM.TRAVEL_SLOTS, keep);
  check(got.every((x) => x === ORDER[n]), `TRAVEL_SLOTS = ${n} -> slots after travel ${got.join("/")} (want ${ORDER[n]}; config read, no literal)`);
}
check(CM.TRAVEL_SLOTS_PLACEHOLDER === true, "slot count still labelled PLACEHOLDER");
useGame.setState({ save: mk({ slot: "morning", scene: "bronzeville" }), mode: "map" });
useGame.getState().passHour();
const paused = useGame.getState().save.slot;
useGame.setState({ mode: "play" });
useGame.getState().passHour();
check(paused === "morning" && useGame.getState().save.slot === "afternoon", `clock: map open ${paused} (want morning), play -> ${useGame.getState().save.slot} (want afternoon)`);
const k = (code, scene, mods = {}) => CM.mapKeyOpens({ code, ...mods }, scene);
check(k("KeyM", "city") && k("KeyM", "bronzeville"), "waking M opens the map");
check(!k("KeyM", "city", { ctrlKey: true }) && !k("KeyM", "city", { metaKey: true }) && !k("KeyM", "city", { altKey: true }), "Ctrl / Cmd / Alt + M do not open it");
check(!k("KeyL", "city") && !k("KeyK", "city") && !k("KeyK", "dungeon"), "waking L, and K anywhere, do not open it");
check(k("KeyM", "dungeon") && k("KeyL", "dungeon"), "dungeon M and L unchanged (still open the dungeon map panel)");
check(JSON.stringify(freshSave().walkedCollectors) === JSON.stringify([HOME.id]), `Day 1 fog cleared = ${JSON.stringify(freshSave().walkedCollectors)} (want ["${HOME.id}"] Bronzeville)`);
const old = { ...mk(), mark: null, flags: { clock6: true } }; delete old.walkedCollectors;
check(JSON.stringify(normalizeSave(old).walkedCollectors) === JSON.stringify([HOME.id]), "old save without the field loads with Bronzeville");
useGame.setState({ save: mk({ walkedCollectors: [HOME.id, plain.id] }), mode: "play" });
const per = useGame.persist.getOptions().partialize(useGame.getState());
check(JSON.stringify(normalizeSave(JSON.parse(JSON.stringify(per.save))).walkedCollectors) === JSON.stringify([HOME.id, plain.id]), "fog survives save + load");
check([0, 1.3, Math.PI, -2].every((y) => CM.wakingMini(mk(), HOME.x, HOME.z, y).rotation === 0), "waking minimap rotation is 0 at every facing (north-up)");
console.log(bad ? `STOP: B4 probe found ${bad} problem(s)` : "PASS: B4 probe clean");
