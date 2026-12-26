// Tasks 68-69 sims (report only; no gear/behavior wired). Drives real engine: dungeon.ts gridAct/stepDream,
// dream.ts scaledBook/gearMods via logic.ts sheet/gridStats. Seeded RNG replaces Math.random for the whole run.
// Bot policy (stated assumption): BFS to nearest living foe, face it, Strike; Weave vs bosses when DE allows;
// waking stone below 40% HP, dream food below 50% HP; stairs when open; no Guard/Focus/Reject/Soul Gate;
// level-up points unspent (sheet HP growth only); pickups only if stepped on. Factory hall, sword equipped.
import { register } from "node:module";
register("./ts-loader.mjs", import.meta.url);
const { freshSave } = await import("../src/game/content.ts");
const D = await import("../src/game/dungeon.ts");
const L = await import("../src/game/logic.ts");

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const FWD = [{ x: 0, z: -1 }, { x: -1, z: 0 }, { x: 0, z: 1 }, { x: 1, z: 0 }]; // facing 0..3, dungeon forward()
const living = (run, e) => (e.kind === "enemy" || e.kind === "boss") && !run.cleared.includes(e.id);
const posOf = (run, e) => run.positions?.[e.id] ?? { x: e.x, z: e.z };

function bfsNext(map, run, targets) {
  const key = (x, z) => z * map.w + x;
  const blocked = new Set(map.ents.filter((e) => living(run, e)).map((e) => { const p = posOf(run, e); return key(p.x, p.z); }));
  const prev = new Map([[key(run.x, run.z), null]]);
  const q = [{ x: run.x, z: run.z }];
  while (q.length) {
    const cur = q.shift();
    if (targets.has(key(cur.x, cur.z)) && !(cur.x === run.x && cur.z === run.z)) {
      let node = cur, first = cur;
      while (prev.get(key(node.x, node.z))) { first = node; node = prev.get(key(node.x, node.z)); }
      return first;
    }
    for (const d of FWD) {
      const nx = cur.x + d.x, nz = cur.z + d.z;
      if (!map.floor[nz]?.[nx] || prev.has(key(nx, nz)) || blocked.has(key(nx, nz))) continue;
      prev.set(key(nx, nz), cur); q.push({ x: nx, z: nz });
    }
  }
  return null;
}
function faceToward(save, stats, dx, dz) {
  const want = FWD.findIndex((d) => d.x === Math.sign(dx) && d.z === Math.sign(dz) && (dx === 0 || dz === 0));
  if (want < 0) return save;
  let guard = 0;
  while (save.dreamRun && save.dreamRun.facing !== want && guard++ < 4)
    save = D.stepDream(save, "left", stats).save;
  return save;
}

/** One full Factory run (or from startFloor). armor: "t1" | "t2" | "none"; confusion: null | {phases:number} */
function runOnce(seed, { armor = "t1", startFloor = 1, confusionPhases = 0, stopAtFloor = 99 } = {}) {
  Math.random = mulberry32(seed);
  const confRng = mulberry32(seed ^ 0x9e3779b9);
  let save = { ...freshSave(), started: true, scene: "dungeon", stones: 2, bag: [{ id: "food", qty: 2 }] };
  save.gear = { weapon: "sword", head: armor === "none" ? null : "cap", chest: armor === "none" ? null : "coat",
    arms: armor === "none" ? null : "wraps", legs: armor === "none" ? null : "trousers", feet: armor === "none" ? null : "boots" };
  const stats0 = L.gridStats(save);
  // Small T2 = T1 +1/piece (GDD L585): cap/coat/trousers DEF +1 each, wraps Willpower +1, boots SPD +1 (MOV same).
  const stats = armor === "t2" ? { ...stats0, def: stats0.def + 3, willpower: stats0.willpower + 1, spd: stats0.spd + 1 } : stats0;
  const run = D.emptyRun("factory", "stone", 1);
  run.seed = seed % 100000;
  { const map = D.genFloor("factory", startFloor, run.seed);
    run.floor = startFloor; run.x = map.entry.x; run.z = map.entry.z; }
  run.hp = stats.hp; run.hpBasis = stats.hp; run.de = stats.de; run.dh = Math.round(stats.dhMax * 0.35);
  run.moves = stats.mov; run.turn = "player";
  save = { ...save, dreamRun: run };
  let turns = 0, phases = 0, lastHp = stats.hp, damageTaken = 0, prevHp = stats.hp, confusedId = null, wasteRolls = 0, wastes = 0;
  const floorReached = () => save.dreamRun?.floor ?? startFloor;
  let maxFloor = startFloor, hpAtFloor = {};
  for (let press = 0; press < 4000; press++) {
    const r = save.dreamRun;
    if (!r) return { win: save.scene === "crossroads" && Boolean(save.flags.dung_factory), died: save.scene === "crossroads" && !save.flags.dung_factory,
      turns, maxFloor, hpLeft: lastHp, damageTaken, hpAtFloor, wasteRolls, wastes };
    maxFloor = Math.max(maxFloor, r.floor);
    if (r.floor >= stopAtFloor) return { win: true, died: false, turns, maxFloor, hpLeft: r.hp, damageTaken, hpAtFloor, wasteRolls, wastes };
    if (r.hp < prevHp) damageTaken += prevHp - r.hp;
    prevHp = r.hp; lastHp = r.hp;
    if (hpAtFloor[r.floor] == null) hpAtFloor[r.floor] = r.hp;
    const map = D.floorOf(r, save);
    const foes = map.ents.filter((e) => living(r, e));
    if (confusionPhases > 0 && !confusedId && foes.length) confusedId = foes[0].id;
    // Confusion approximation (stated): on a wasted phase the confused self is parked on the floor tile
    // farthest from Alex for that enemy phase only, then its position is restored. (Marking it cleared
    // would falsely trigger the gallery +25% in dungeon.ts.) Its pattern step still advances. 30% waste, combat.md §6.
    const act = (a) => {
      turns++;
      let s = save;
      const applyConfusion = confusionPhases > 0 && confusedId && phases < confusionPhases
        && s.dreamRun && !s.dreamRun.cleared.includes(confusedId);
      if (applyConfusion) {
        wasteRolls++;
        if (confRng() < 0.3) {
          wastes++;
          const r0 = s.dreamRun, m0 = D.floorOf(r0, s);
          let far = { x: r0.x, z: r0.z }, best = -1;
          for (let z = 0; z < m0.h; z++) for (let x = 0; x < m0.w; x++)
            if (m0.floor[z][x] && Math.abs(x - r0.x) + Math.abs(z - r0.z) > best) { best = Math.abs(x - r0.x) + Math.abs(z - r0.z); far = { x, z }; }
          const origPos = r0.positions?.[confusedId];
          s = { ...s, dreamRun: { ...r0, positions: { ...r0.positions, [confusedId]: far } } };
          const out = D.gridAct(s, a, stats).save;
          phases++;
          if (out.dreamRun) {
            const positions = { ...out.dreamRun.positions };
            if (origPos) positions[confusedId] = origPos; else delete positions[confusedId];
            out.dreamRun = { ...out.dreamRun, positions };
          }
          save = out; return;
        }
      }
      save = D.gridAct(s, a, stats).save; phases++;
    };
    if (r.hp <= stats.hp * 0.4 && save.stones > 0 && foes.length) { act("stone"); continue; }
    const food = save.bag.find((b) => b.id === "food")?.qty ?? 0;
    if (r.hp <= stats.hp * 0.5 && food > 0 && foes.length) { act("food"); continue; }
    const ahead = D.foeInFront(r, map, stats.range);
    if (ahead && !r.acted) {
      const boss = ahead.kind === "boss";
      act(boss && r.de >= stats.weaveCost ? "weave" : "strike");
      continue;
    }
    if (r.acted || r.moves <= 0) { act("end"); continue; }
    // Move: to a tile adjacent to nearest foe, or stairs when open / no foes.
    let targets;
    if (!foes.length || r.bossDown) {
      const st = map.ents.find((e) => e.kind === "stairs");
      targets = new Set(st ? [st.z * map.w + st.x] : []);
    } else {
      targets = new Set();
      for (const e of foes) { const p = posOf(r, e);
        for (const d of FWD) { const x = p.x + d.x, z = p.z + d.z; if (map.floor[z]?.[x]) targets.add(z * map.w + x); } }
    }
    const adjacentFoe = foes.find((e) => { const p = posOf(r, e); return Math.abs(p.x - r.x) + Math.abs(p.z - r.z) === 1; });
    if (adjacentFoe && !ahead) {
      const p = posOf(r, adjacentFoe);
      save = faceToward(save, stats, p.x - r.x, p.z - r.z);
      continue;
    }
    const next = bfsNext(map, r, targets);
    if (!next) { act("end"); continue; }
    save = faceToward(save, stats, next.x - r.x, next.z - r.z);
    const before = save.dreamRun;
    save = D.stepDream(save, "forward", stats).save;
    if (save.dreamRun && before && save.dreamRun.x === before.x && save.dreamRun.z === before.z && save.dreamRun.floor === before.floor)
      act("end"); // blocked (wall/foe/stairs shut): pass turn so foes move / state changes
  }
  return { win: false, died: false, timeout: true, turns, maxFloor, hpLeft: lastHp, damageTaken, hpAtFloor, wasteRolls, wastes, stuckFloor: save.dreamRun?.floor };
}

function batch(label, n, opts, seedBase) {
  const rows = [];
  for (let i = 0; i < n; i++) rows.push(runOnce(seedBase + i * 7919, opts));
  const pct = (f) => (100 * rows.filter(f).length / n).toFixed(1);
  const mean = (f) => (rows.reduce((s, r) => s + f(r), 0) / n).toFixed(1);
  console.log(JSON.stringify({ label, n, winPct: +pct((r) => r.win), diedPct: +pct((r) => r.died),
    timeoutPct: +pct((r) => r.timeout), meanTurns: +mean((r) => r.turns), meanMaxFloor: +mean((r) => r.maxFloor),
    reachF4Pct: +pct((r) => r.maxFloor >= 4), reachF5Pct: +pct((r) => r.maxFloor >= 5),
    meanHpLeftWinners: +(rows.filter((r) => r.win).reduce((s, r) => s + (r.hpLeft ?? 0), 0) / Math.max(1, rows.filter((r) => r.win).length)).toFixed(1),
    meanDamageTaken: +mean((r) => r.damageTaken ?? 0),
    meanHpAtF4: +(rows.filter((r) => r.hpAtFloor[4] != null).reduce((s, r) => s + r.hpAtFloor[4], 0) / Math.max(1, rows.filter((r) => r.hpAtFloor[4] != null).length)).toFixed(1),
    stuckFloors: rows.filter((r) => r.timeout).map((r) => r.stuckFloor),
    wastes: rows.reduce((s, r) => s + r.wastes, 0), wasteRolls: rows.reduce((s, r) => s + r.wasteRolls, 0) }));
  return rows;
}
const N = Number(process.argv[2] ?? 300);
console.log("T2 full-run sim: Factory F1-F5, sword, 2 stones + 2 food, bot policy in header");
batch("no armor", N, { armor: "none" }, 20261226);
batch("T1 full set", N, { armor: "t1" }, 20261226);
batch("small T2 (+1/piece)", N, { armor: "t2" }, 20261226);
console.log("Mirror Confusion sim: F4 only (3 Mirror Selves), T1 set, stop at F5 entry; win = F4 cleared");
batch("mirror baseline (no confusion)", N, { armor: "t1", startFloor: 4, stopAtFloor: 5 }, 20261227);
batch("confusion 1 phase on 1 self", N, { armor: "t1", startFloor: 4, confusionPhases: 1, stopAtFloor: 5 }, 20261227);
batch("confusion 2 phases on 1 self", N, { armor: "t1", startFloor: 4, confusionPhases: 2, stopAtFloor: 5 }, 20261227);
batch("confusion sustained (every phase) on 1 self", N, { armor: "t1", startFloor: 4, confusionPhases: 9999, stopAtFloor: 5 }, 20261227);
