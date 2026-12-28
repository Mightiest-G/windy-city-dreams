// Batch #2 tasks 61-70: foe info/pips, minimap, enemy-phase pacing, preview/reflect, Weaving
// readouts, turn-order strip, mechanics-lock regression (67). Sims 68-69: scripts/sim-t2-mirror-confusion.mjs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { readFileSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
const G = await import("../src/game/grid-ui.ts");
const DREAM = await import("../src/game/dream.ts");
const DUN = await import("../src/game/dungeon.ts");
const STATUS = await import("../src/game/status.ts");
const MINI = await import("../src/game/minimap.ts");
const SET = await import("../src/game/settings.ts");
const { freshSave } = await import("../src/game/content.ts");
const { sheet, gridStats } = await import("../src/game/logic.ts");
const src = (f) => readFileSync(new URL(`../src/game/${f}`, import.meta.url), "utf8");
const overlay = src("overlay.tsx");

test("61 foe cards: focused full, others compact; pips split debuff/buff; enrage line", () => {
  const cards = G.foeCards([
    { id: "a", name: "Gearling", role: "Mob", hp: 9, hpMax: 12, dePool: 10, pips: [], reflect: null, seesYou: true },
    { id: "b", name: "Mirror Self", role: "Boss", hp: 40, hpMax: 70, dePool: 90,
      pips: G.foeStatusPips({ invuln: 1, mresUp: true }), reflect: G.reflectChip("gallery"), seesYou: false },
  ], "b");
  assert.equal(cards[0].compact, "A · Gearling · HP 9/12 · 0 statuses");
  assert.equal(cards[1].focused, true);
  assert.match(cards[1].reflect, /Reflects 25%/);
  assert.deepEqual(cards[1].pips.map(G.pipText), ["Invulnerable 1", "Magic Res Up —"]);
  const [debuffs, buffs] = G.splitPips(G.alexStatusPips({
    fear: 1, poison: 2, guard: true, fearImmune: 2,
    status: { confusion: 1, defDown: 2, defDownTurns: 3 },
  }));
  assert.deepEqual(debuffs.map(G.pipText), ["Fear 1", "Confusion 1", "Poison 2", "DEF −10% 3"]);
  assert.deepEqual(buffs.map(G.pipText), ["Guard 1", "Fear immunity 2"]);
  assert.equal(G.enrageLine(5), "Enrages on his turn 8 · 3 to go");
  assert.equal(G.enrageLine(8), "⚠ Enraged");
  assert.match(overlay, /data-testid="foe-card"/);
  assert.match(overlay, /Sees you/);
  assert.match(overlay, /data-testid="alex-pips"/);
});

test("62 minimap: explored only, stairs after explored, foe diamonds only for visible foes", () => {
  const save = { ...freshSave(), started: true, scene: "dungeon" };
  const run = DUN.emptyRun("factory", "stone", 1);
  run.hp = 200; run.de = 21; run.moves = 3;
  const map = DUN.floorOf(run, save);
  const mini = MINI.minimapOf(run, map);
  assert.ok(mini.cells.includes("fog"), "unexplored is fog");
  assert.equal(mini.stairs, null, "stairs hidden until explored");
  const visible = new Set(MINI.visibleFrom(map, run.x, run.z));
  for (const f of mini.foes) assert.ok(visible.has(f.z * map.w + f.x), "foe marker only when Alex can see it");
  assert.match(src("minimap-view.tsx"), /minimap-foe/);
  assert.match(src("minimap-view.tsx"), /minimap-landscape-inset/);
  assert.match(overlay, /LandscapeMinimapInset/);
});

test("63 enemy-phase pacing: speeds, banner, summary, settings round-trip", () => {
  assert.equal(G.phaseStepMs("instant"), 0);
  assert.ok(G.phaseStepMs("fast") < G.phaseStepMs("normal"));
  assert.equal(G.phaseStepMs("normal", true), G.phaseStepMs("fast"));
  assert.equal(G.enemyPhaseBanner({ letter: "B", name: "Mirror Self", index: 1, total: 3 }),
    "Enemy phase · B · Mirror Self (2 of 3)");
  assert.match(G.enemyPhaseBanner({ letter: "A", name: "Real Alex", index: 0, total: 1, sealed: true }), /Sealed arena/);
  assert.deepEqual(G.phaseSummary(["a", "b"]).lines, ["a", "b"]);
  assert.equal(SET.normalizeSettings({ gameplay: { enemyPhaseSpeed: "instant" } }).gameplay.enemyPhaseSpeed, "instant");
  assert.equal(SET.normalizeSettings({ gameplay: { enemyPhaseSpeed: "bogus" } }).gameplay.enemyPhaseSpeed, "normal");
  assert.match(overlay, /Enemy phase speed/);
  assert.match(overlay, /data-testid="phase-summary"/);
});

test("64 damage preview + reflect chip: expected net, softer reflect, best-net star, lethal warning", () => {
  // Mirror Self (gallery): physical strike reflects, reduced by Alex DEF (softer lock).
  const p = G.damagePreview({ power: 20, hit: 13, foeSpd: 3, foeDef: 3, reflect: true, mental: false,
    alexDef: 9, alexWillpower: 6, alexHp: 200 });
  assert.ok(p.expected > p.net && p.expectedReflect > 0);
  assert.equal(p.maxReflect, STATUS.reflectDamage(p.avg + 1, "physical", { def: 9, mentalResist: 6 }));
  assert.match(p.line, /↻ Reflected ≈−/);
  assert.equal(G.reflectApplies("gallery", false), true);
  assert.equal(G.reflectApplies("reflectMind", false), false);
  assert.equal(G.reflectApplies("reflectMind", true), true);
  assert.equal(G.reflectChip("strike"), null);
  const lethal = G.damagePreview({ power: 60, hit: 13, foeSpd: 3, foeDef: 0, reflect: true, mental: false,
    alexDef: 0, alexWillpower: 0, alexHp: 5 });
  assert.equal(lethal.lethalReflect, true);
  assert.equal(G.bestNet([{ id: "strike", net: 10, legal: true }, { id: "weave", net: 12, legal: true }]), "weave");
  assert.equal(G.bestNet([{ id: "strike", net: 10, legal: true }, { id: "weave", net: 12, legal: false }]), "strike");
  assert.match(overlay, /data-testid="damage-preview"/);
  assert.match(overlay, /best net/);
});

test("65 Dream Weaving readouts/states: 7/8 DE locks, disabled reasons as text", () => {
  assert.equal(G.WEAVINGS.bow.deCost, 7, "Recall Volley 7 DE (Dec 19 round half up)");
  assert.equal(G.WEAVINGS.staff.deCost, 8, "Lull Wave 8 DE (Dec 19 round half up)");
  const short = G.weavingReadout("staff", { de: 7, foeInReach: true });
  assert.equal(short.disabled, true);
  assert.equal(short.reason, "Needs 8 DE · have 7");
  assert.match(short.line, /Lull Wave · 8 DE \(have 7\)/);
  assert.equal(G.weavingReadout("bow", { de: 20, foeInReach: false }).reason, "No target in reach");
  assert.equal(G.weavingReadout("axe", { de: 20, foeInReach: true, cooldown: 1 }).reason, "Cooldown: 1 turn");
  assert.equal(G.weavingReadout("axe", { de: 20, foeInReach: true, shaken: true }).reason, "Shaken: no weaving today");
  assert.equal(G.weavingReadout(null, { de: 20, foeInReach: true }), null);
  assert.match(overlay, /data-testid="weaving-readout"/);
});

test("66 fixed turn-order strip: Alex first, list order, dead drop without renumbering, skips marked", () => {
  const o = G.turnOrder(4, [
    { id: "a", name: "Gearling" }, { id: "b", name: "Wireling", dead: true }, { id: "c", name: "Mirror Self", skips: true },
  ], "alex");
  assert.deepEqual(o.chips.map((c) => c.label), ["1 · Alex", "2 · Gearling", "4 · Mirror Self (skips)"]);
  assert.equal(o.chips[0].current, true);
  assert.match(o.caption, /SPD never reorders/);
  assert.match(overlay, /data-testid="turn-order"/);
});

test("67 mechanics locks: 200 HP, floor enemies, spear/gloves Body, fear shield, softer reflect, 7/8 DE, rounding exceptions", () => {
  const save = { ...freshSave(), started: true };
  assert.equal(sheet(save).hp, 200, "L1 max HP 200");
  assert.equal(DREAM.alexHpMax(3, 1), 200);
  // Floor enemies: F1-F3 mobs, F4 three Mirror Selves, F5 Real Alex alone.
  assert.equal(DREAM.floorHasMobs("factory", 1), true);
  assert.equal(DREAM.floorHasMobs("factory", 4), false);
  assert.deepEqual(DREAM.floorBossIds("factory", 4), ["mirror-self", "mirror-self", "mirror-self"]);
  assert.deepEqual(DREAM.floorBossIds("factory", 5), ["real-alex"]);
  assert.ok(DREAM.floorMobs("factory", 1).length > 0);
  // Spear/gloves are Body.
  assert.equal(DREAM.gearById("spear").element, "body");
  assert.equal(DREAM.gearById("gloves").element, "body");
  // Live 2-phase fear shield: fear running out sets fearImmune=2 in beginPlayerTurn (dungeon.ts).
  assert.match(src("dungeon.ts"), /if \(run\.fear === 0\) run\.fearImmune = 2;/);
  // Softer Mirror reflect: 25% of hit minus 0.45x stat, can be 0, typed like the attack.
  assert.equal(STATUS.reflectDamage(20, "physical", { def: 9, mentalResist: 0 }), 1);
  assert.equal(STATUS.reflectDamage(4, "physical", { def: 9, mentalResist: 0 }), 0);
  assert.equal(STATUS.reflectDamage(20, "dream", { def: 99, mentalResist: 6 }), 2);
  const mirror = DREAM.bookFor("mirror-self");
  assert.equal(mirror.trick, "gallery");
  // Weaving 7/8 DE.
  assert.equal(G.WEAVINGS.bow.deCost, 7);
  assert.equal(G.WEAVINGS.staff.deCost, 8);
  // Round half up default; defeat-loss and Guard exceptions round down.
  assert.equal(DREAM.alexBase(75), 98, "97.5 rounds half up to 98");
  assert.equal(Math.round(2.5), 3);
  assert.equal(DUN.defeatKeep(5), 3, "defeat loss rounds down: lose 2 of 5");
  assert.equal(DUN.defeatKeep(1), 1);
  assert.match(src("dungeon.ts"), /guard \? Math\.max\(1, Math\.floor\(rolled \* 0\.4\)\)/, "Guard cut rounds down");
  // No T2 gear wired (task 68 report only): gear table still T1 pieces only.
  assert.equal(DREAM.GEAR.filter((g) => g.slot !== "weapon").length, 5);
  assert.equal(gridStats(save).hp, 200);
});

test("70 TODO(pending user) items decided and documented (playtest-4)", () => {
  // Gabriel "Fix all errors" playtest-4: lethal-reflect timing and the defeat/
  // item-steal rule are decided in code comments, behavior unchanged.
  assert.match(src("dungeon.ts"), /Decided \(playtest-4\): a lethal reflect/);
  assert.match(src("status.ts"), /Decided rules \(playtest-4/);
  assert.doesNotMatch(src("dungeon.ts"), /TODO\(pending user\)/);
  assert.doesNotMatch(src("status.ts"), /TODO\(pending user\)/);
});
