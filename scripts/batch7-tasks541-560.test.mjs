// Batch 7 slice 3 tasks 541-560 (rc35) + pre-541 blockers: scene chain
// 88..104 sequential in normal play (97 reachable, 91->92 live, GAP
// 102/104 covered by collapsed 101/103 chains, no node), legacy saves
// past those scenes stamp done + *_legacy_skip (Journal never lists
// unplayed scenes as Finished), approvals wording for 89/90 (Gabriel
// approved the GAP split ~L3752, item 5; wiring directed by batch7
// 509-511, no separate wiring approval recorded), corrupt-save
// dreamPool/spent/bonus/drive sanitize + combat pde/pdemax/round
// defaults. Slice 3: economy/shops/inventory/equipment/stats.
// Holds: gifts $25-$150 variety 1/woman/5days +5; TRUE >= +320 /
// Good >= +290 / Bad <= -150; PARKS_SAMPLE_ON=false; WCD-2780 held
// unplaced; pending Gabriel decisions untouched; no R2 upload;
// sellGear/equipGear pure + unwired; T2 report-only.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
register("./ts-loader.mjs", import.meta.url);
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
globalThis.Audio = class { constructor() { this.volume = 1; this.loop = false; this.paused = true; } play() { return Promise.resolve(); } pause() {} };
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden: false, addEventListener() {}, documentElement: { style: {}, dataset: {} } };
const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts");
const SH = await import("../src/game/shops.ts");
const DR = await import("../src/game/dream.ts");
const DU = await import("../src/game/dungeon.ts");
const G = await import("../src/game/gifts.ts");
const RS = await import("../src/game/results.ts");
const SLOTS = await import("../src/game/save-slots.ts");
const JN = await import("../src/game/journal-notes.ts");
const NB = await import("../src/game/neighborhoods.ts");
const ED = await import("../src/game/endings.data.ts");
const EN = await import("../src/game/endings.ts");
const SA = await import("../src/game/storefront-assets.ts");
const { useGame } = await import("../src/game/store.ts");
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const W = ["riley", "amber", "lily", "anya", "jess", "sarah", "olivia"];
const mk = (flags = {}, extra = {}) => ({
  ...C.freshSave(), started: true, day: 6, slot: "afternoon",
  flags: { clock6: true, saw_computer: true, found_stone: true, mirror_dead: true, ...flags },
  affinity: Object.fromEntries(W.map((w) => [w, 100])),
  ...extra,
});
const resetStore = (save) => useGame.setState({
  save, mode: "play", node: null, popup: null, toast: null, postWheel: null,
  banner: null, log: [], logOpen: false, ending: null, results: null, panelReturn: null,
});
function playNode(node) {
  useGame.getState().openTalk(node);
  for (let i = 0; i < 60; i++) {
    const st = useGame.getState();
    if (!st.node) break;
    const line = C.LINES[st.node];
    assert.ok(line, `${st.node} resolves`);
    if (line.choices?.length) st.pickChoice(line.choices[0].label);
    else st.advanceLine();
  }
  assert.equal(useGame.getState().node, null, `${node} chain ends`);
}

// ---------- Pre-541: scene chain 88..104 ----------
test("pre541 chain 88->104 sequential through the store; 97 reachable, 91->92 live, split 102/104 own nodes (rc51)", () => {
  resetStore(mk({ act3_s087_done: true }));
  const visited = [];
  for (let i = 0; i < 20; i++) {
    const active = L.activeStoryScene(useGame.getState().save);
    assert.ok(active, "a next scene is always live in 88..103");
    visited.push(active.scene);
    if (active.scene === 104) { playNode(active.node); break; }
    if (active.scene === 93) {
      // Sarah home gate pass (its own wheel/gate tests live in 521-540).
      const s = useGame.getState().save;
      useGame.setState({ save: { ...s, flags: { ...s.flags, sarah_home_played: true, sarah_home_done: true } } });
    } else playNode(active.node);
  }
  assert.deepEqual(visited, [88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104],
    "no bypass: 90 does not jump to 98, 97 plays before 98, 102/104 split scenes play in order (rc51)");
  const save = useGame.getState().save;
  for (const n of [88, 89, 90, 91, 92, 94, 95, 96, 97, 98, 99, 100])
    assert.ok(save.flags[`act3_s${String(n).padStart(3, "0")}_done`], `scene ${n} done`);
  assert.ok(save.flags.act4_s101_done && save.flags.act4_s102_done && save.flags.act4_s103_done && save.flags.act4_s104_done);
  assert.equal(L.activeStoryScene(save)?.scene, 105, "105 next after split 104");
  assert.ok(C.LINES.act4_s102 && C.LINES.act4_s104, "split 102/104 have own nodes (rc51)");
});

test("pre541 Sarah turn-away path still reaches 95->96->97->98 in order", () => {
  let save = mk({ act3_s092_done: true, sarah_home_turnaway: true, sarah_home_done: true });
  for (const n of [95, 96, 97, 98]) {
    assert.equal(L.activeStoryScene(save)?.scene, n, `scene ${n} next`);
    save = { ...save, flags: { ...save.flags, [`act3_s${String(n).padStart(3, "0")}_done`]: true } };
  }
  assert.equal(L.activeStoryScene(save)?.scene, 99);
});

test("pre541 legacy saves past 97/103 stamp done, never replay, Journal lists no Finished for unplayed", () => {
  const legacy = L.normalizeSave(mk({ act3_s098_done: true }));
  for (const n of [89, 90, 91, 92, 95, 96, 97]) {
    const base = `act3_s${String(n).padStart(3, "0")}`;
    assert.ok(legacy.flags[`${base}_done`] && legacy.flags[`${base}_legacy_skip`], `${n} stamped legacy skip`);
    assert.equal(JN.sceneResolution(legacy, n), null, `journal: no Finished for unplayed ${n}`);
  }
  assert.ok(!legacy.flags.act3_s098_legacy_skip, "played 98 keeps its note");
  assert.equal(JN.sceneResolution(legacy, 98), "done");
  assert.equal(L.activeStoryScene(legacy)?.scene, 99, "no replay of stamped scenes");
  assert.ok(!JN.sceneNotes(legacy).some((note) => [89, 90, 97].includes(note.scene)));
  const past103 = L.normalizeSave(mk({ act4_s105_done: true }));
  for (const base of ["act4_s101", "act4_s103"]) {
    assert.ok(past103.flags[`${base}_done`] && past103.flags[`${base}_legacy_skip`], `${base} stamped`);
  }
  assert.equal(JN.sceneResolution(past103, 101), null);
  assert.equal(JN.sceneResolution(past103, 103), null);
  assert.equal(L.activeStoryScene(past103)?.scene, 105,
    "101/103 stamped, no replay; 105 collapsed chain replays its covered prose (pre-321 rule)");
  const past113 = L.normalizeSave(mk({ act4_s113_done: true }));
  assert.ok(past113.flags.act4_s101_legacy_skip && past113.flags.act4_s103_legacy_skip
    && past113.flags.act4_s105_legacy_skip && past113.flags.act4_s110_legacy_skip);
  assert.equal(L.activeStoryScene(past113)?.scene, 114, "past-113 legacy resumes at 114, no chain replay");
  // A genuinely played 97 keeps its Finished note; in-progress saves untouched.
  const played = L.normalizeSave(mk({ act3_s096_done: true, act3_s097_done: true }));
  assert.ok(!played.flags.act3_s097_legacy_skip);
  assert.equal(JN.sceneResolution(played, 97), "done");
  const mid = L.normalizeSave(mk({ act3_s090_done: true }));
  assert.equal(L.activeStoryScene(mid)?.scene, 91, "mid-chain save not stamped forward");
  assert.ok(!mid.flags.act3_s091_done);
});

test("pre541 approvals doc records 89/90 wired rc33 under approved split, no separate wiring approval claimed", () => {
  const doc = read("docs/gabriel-approvals-20261226.md");
  assert.match(doc, /89\/90\s+were wired in play order 88 → 89 → 90 → 91 under this approved split/);
  assert.match(doc, /no separate approval of the wiring\s+itself is recorded beyond item 5 plus that batch7 instruction/);
  assert.doesNotMatch(doc, /remain unwired/);
  for (const f of ["docs/story-review-queue.md", "docs/RELEASE_NOTES.md", "docs/batch2-release-notes.md"])
    assert.doesNotMatch(read(f), /approved keeping the GAP split wired/, `${f}: no overclaim`);
});

// ---------- Pre-541: corrupt save ----------
test("pre541 corrupt dreamPool/spent/bonus/drive sanitize; sheet and carried DE finite", () => {
  for (const bad of ["abc", {}, [], NaN, Infinity, true])
    assert.equal(L.normalizeSave(mk({}, { dreamPool: bad })).dreamPool, null, `dreamPool ${String(bad)}`);
  assert.equal(L.normalizeSave(mk({}, { dreamPool: -5 })).dreamPool, 0);
  assert.equal(L.normalizeSave(mk({}, { dreamPool: 7 })).dreamPool, 7, "valid pool kept");
  const corrupt = L.normalizeSave(mk({}, {
    dreamPool: "abc",
    spent: { phy: "x", dex: NaN, int: -3, cha: 2.9, bogus: 9 },
    bonus: { dream: Infinity, per: 1 },
    drive: "nobody",
  }));
  assert.deepEqual(corrupt.spent, { phy: 0, dex: 0, int: 0, cha: 2 });
  assert.deepEqual(corrupt.bonus, { dream: 0, per: 1 });
  assert.equal(corrupt.drive, null);
  const sheet = L.sheet(corrupt);
  for (const [k, v] of Object.entries(sheet)) if (typeof v === "number") assert.ok(Number.isFinite(v), `sheet.${k} finite`);
  assert.ok(Number.isFinite(L.carriedDe(corrupt).de));
  for (const bad of [5, {}, [], true, ""])
    assert.equal(L.normalizeSave(mk({}, { drive: bad })).drive, null);
  assert.equal(L.normalizeSave(mk({}, { drive: "riley" })).drive, "riley", "valid drive kept");
  // wil/res fold still works and sanitizes.
  assert.deepEqual(L.migrateWillpower({ wil: 2, res: "x", willpower: 1, phy: 1 }), { willpower: 3, phy: 1 });
  const clean = { phy: 1, cha: 0 };
  assert.equal(L.migrateWillpower(clean), clean, "clean spent identity (complete-save check)");
});

test("pre541 combat missing pde/pdemax/round defaults; no DE undefined", () => {
  const base = { enemyId: "mirror", php: 80, pmax: 200, pdh: 4, pdhmax: 12,
    ehp: 30, emax: 60, pguard: false, eguard: false, estun: false, soulUsed: false,
    script: 1, fear: 0, blur: 0, charge: false, log: ["hit"], phase: "player", settled: false };
  const migrated = L.normalizeSave(mk({}, { combat: { ...base } })).combat;
  assert.ok(Number.isFinite(migrated.pde) && Number.isFinite(migrated.pdemax) && migrated.pdemax > 0);
  assert.equal(migrated.pde, migrated.pdemax, "missing DE defaults full");
  assert.equal(migrated.round, 1);
  const partial = L.normalizeSave(mk({}, { combat: { ...base, pde: 999, pdemax: 21, round: "x" } })).combat;
  assert.equal(partial.pde, 21, "pde clamped to pdemax");
  assert.equal(partial.round, 1);
  const valid = { ...base, pde: 10, pdemax: 21, round: 3 };
  assert.deepEqual(L.normalizeSave(mk({}, { combat: valid })).combat, valid, "valid combat unchanged");
});

// ---------- Slice 3: 541-560 ----------
test("541 every DREAMAGE_SHOP item buys at exact price, added once", () => {
  assert.ok(SH.DREAMAGE_SHOP.length >= 12);
  for (const item of SH.DREAMAGE_SHOP) {
    const save = mk({}, { dreamCoins: item.price, money: 77, bag: [] });
    const r = SH.buyGear(save, item.id);
    assert.ok(r.ok, item.id);
    assert.equal(r.save.dreamCoins, 0, `${item.id} exact price deducted`);
    assert.deepEqual(r.save.bag, [{ id: item.id, qty: 1 }]);
    assert.equal(r.save.money, 77, "money untouched");
  }
});

test("542 buyGear refuses short wallet / owned / unknown without mutation; shop unwired", () => {
  const item = SH.DREAMAGE_SHOP[0];
  for (const save of [
    mk({}, { dreamCoins: item.price - 1, bag: [] }),
    mk({}, { dreamCoins: 999, bag: [{ id: item.id, qty: 1 }] }),
    mk({}, { dreamCoins: 999, bag: [], gear: { ...DR.emptyGear(), [item.slot]: item.id } }),
  ]) {
    const r = SH.buyGear(save, item.id);
    assert.equal(r.ok, false); assert.equal(r.save, save, "save returned unchanged");
  }
  const save = mk({}, { dreamCoins: 999 });
  const r = SH.buyGear(save, "no-such-gear");
  assert.equal(r.ok, false); assert.equal(r.save, save);
  for (const f of ["src/game/overlay.tsx", "src/game/world.tsx", "src/game/GameApp.tsx"])
    assert.doesNotMatch(read(f), /buyGear|sellGear|equipGear/, `${f}: shop helpers unwired`);
});

test("543 pure sellGear: owned unequipped returns coins and removes; missing/equipped refused", () => {
  const item = SH.DREAMAGE_SHOP.find((i) => i.id === "sword");
  const save = mk({}, { dreamCoins: 5, bag: [{ id: "sword", qty: 1 }] });
  const r = SH.sellGear(save, "sword");
  assert.ok(r.ok); assert.equal(r.save.dreamCoins, 5 + item.price);
  assert.deepEqual(r.save.bag, []);
  for (const [s, id] of [
    [mk({}, { dreamCoins: 5, bag: [] }), "sword"],
    [mk({}, { dreamCoins: 5, bag: [], gear: { ...DR.emptyGear(), weapon: "sword" } }), "sword"],
    [save, "no-such-gear"],
  ]) {
    const refused = SH.sellGear(s, id);
    assert.equal(refused.ok, false); assert.equal(refused.save, s, "no mutation on refusal");
  }
});

test("544 pure equipGear slot validation, duplicate refused, unequip returns to bag", () => {
  const save = mk({}, { bag: [{ id: "spear", qty: 1 }, { id: "sword", qty: 1 }] });
  const wrong = SH.equipGear(save, "spear", "head");
  assert.equal(wrong.ok, false); assert.equal(wrong.save, save);
  const equipped = SH.equipGear(save, "spear", "weapon");
  assert.ok(equipped.ok); assert.equal(equipped.save.gear.weapon, "spear");
  assert.deepEqual(equipped.save.bag, [{ id: "sword", qty: 1 }]);
  const dup = SH.equipGear(equipped.save, "spear");
  assert.equal(dup.ok, false); assert.equal(dup.save, equipped.save);
  const swapped = SH.equipGear(equipped.save, "sword");
  assert.ok(swapped.ok); assert.equal(swapped.save.gear.weapon, "sword");
  assert.deepEqual(swapped.save.bag, [{ id: "spear", qty: 1 }], "replaced piece returns to bag");
  const unequipped = SH.unequipGear(swapped.save, "sword");
  assert.ok(unequipped.ok); assert.equal(unequipped.save.gear.weapon, null);
  assert.equal(DR.bagQty(unequipped.save, "sword"), 1);
  assert.equal(SH.unequipGear(unequipped.save, "sword").ok, false);
  assert.equal(SH.equipGear(save, "no-such-gear").ok, false);
});

test("545 money never below 0: gift, shop buy, bus fare refusals", () => {
  const poor = mk({}, { money: 10, dreamCoins: 0, flags: { clock6: true, met_riley: true } });
  const gift = G.giveGift(poor, "riley", G.GIFTS[0].id);
  assert.equal(gift.ok, false); assert.equal(gift.save.money, 10);
  assert.equal(SH.buyGear(poor, SH.DREAMAGE_SHOP[0].id).save.dreamCoins, 0);
  const hood = NB.HOODS.find((h) => !h.home);
  const home = NB.HOODS.find((h) => h.id === "south-0");
  const fare = NB.busFare(home.x, home.z, hood); // distance-scaled (2026-12-27 transport tiers)
  resetStore(mk({}, { money: fare - 1, scene: "bronzeville" }));
  useGame.getState().goHood(hood.id, "bus");
  assert.equal(useGame.getState().save.money, fare - 1, "short fare refused, money unchanged");
  resetStore(mk({}, { money: fare, scene: "bronzeville" }));
  useGame.getState().goHood(hood.id, "bus");
  assert.equal(useGame.getState().save.money, 0, "exact fare lands at 0, never negative");
  const floored = L.applyEffects(mk({}, { money: 5 }), [{ op: "money", n: -99 }]).save;
  assert.equal(floored.money, 0);
});

test("546 gift rules: 16 gifts $25-$150, +5, 1/woman/5days, day+4 refused day+5 allowed, women independent", () => {
  assert.equal(G.GIFTS.length, 16);
  for (const g of G.GIFTS) assert.ok(g.price >= 25 && g.price <= 150, g.id);
  assert.equal(Math.min(...G.GIFTS.map((g) => g.price)), 25);
  assert.equal(Math.max(...G.GIFTS.map((g) => g.price)), 150);
  assert.equal(G.GIFT_AFFINITY, 5);
  const save = mk({ met_riley: true, met_amber: true }, { day: 10, money: 500, dreamCoins: 33 });
  const first = G.giveGift(save, "riley", "camera-strap");
  assert.ok(first.ok);
  assert.equal(first.save.affinity.riley, save.affinity.riley + 5);
  assert.equal(first.save.money, 500 - 45);
  assert.equal(first.save.dreamCoins, 33, "gift does not spend dreamCoins");
  const day14 = { ...first.save, day: 14 };
  assert.equal(G.giveGift(day14, "riley", "camera-strap").ok, false, "day +4 refused");
  const day15 = { ...first.save, day: 15 };
  assert.ok(G.giveGift(day15, "riley", "camera-strap").ok, "day +5 allowed");
  assert.ok(G.giveGift(first.save, "amber", "fabric-shears").ok, "one woman does not block another");
});

test("547 clerk shift reward: +$48, one slot, worked_today; SIGMA reachable via work levels (rc51)", () => {
  const choice = C.LINES.clerk.choices.find((c) => c.label === "Take the shift");
  assert.ok(choice);
  const save = mk({}, { money: 10, energy: 90, slot: "morning" });
  const r = L.applyEffects(save, choice.effects);
  assert.equal(r.save.money, 58, "documented $48 only");
  assert.equal(r.save.slot, "afternoon", "exactly one slot advanced");
  assert.ok(r.save.flags.worked_today);
  assert.equal(EN.unreachable().SIGMA, undefined, "SIGMA reachable since rc51 work-level scaling");
});

test("548 activity energy cost cannot drive energy below 0; refused activity burns out instead", () => {
  const save = mk({}, { energy: 10, day: 6, slot: "afternoon", money: 40 });
  const r = L.applyEffects(save, [{ op: "energy", n: -28 }, { op: "money", n: 48 }]);
  assert.equal(r.burned, true, "unaffordable activity refused via burnout rule");
  assert.ok(r.save.energy >= 0);
  assert.equal(r.save.money, 40, "refused activity pays nothing");
  const ok = L.applyEffects(mk({}, { energy: 30 }), [{ op: "energy", n: -28 }]);
  assert.equal(ok.burned, false); assert.equal(ok.save.energy, 2);
  const floored = L.applyEffects(mk({}, { energy: 30 }), [{ op: "energy", n: -30 }]);
  assert.equal(floored.save.energy, 0, "exact cost lands at 0");
});

test("549 waitHour advances one slot, -6 energy, burnout only under existing rule", () => {
  const r = L.waitHour(mk({}, { energy: 50, slot: "morning" }));
  assert.equal(r.burned, false); assert.equal(r.save.slot, "afternoon"); assert.equal(r.save.energy, 44);
  const late = L.waitHour(mk({}, { energy: 50, slot: "late" }));
  assert.equal(late.burned, false); assert.equal(late.save.slot, "late"); assert.equal(late.save.energy, 50);
  const tired = L.waitHour(mk({}, { energy: 5, slot: "evening" }));
  assert.equal(tired.burned, true); assert.equal(tired.save.energy, 18, "burnout restores to 18, late slot");
  assert.equal(tired.save.slot, "late");
  const edge = L.waitHour(mk({}, { energy: 6, slot: "evening" }));
  assert.equal(edge.burned, false); assert.equal(edge.save.energy, 0);
});

test("550 sleep is bed-only, day +1, energy restored", () => {
  assert.equal(C.LINES.bed_night.choices.find((c) => c.label === "Enter the dream").next, "sleep_gate");
  const rest = C.LINES.sleep_gate.choices.find((c) => c.label === "Sleep until morning");
  assert.deepEqual(rest.effects, [{ op: "rest" }], "only the bed sleep_gate carries rest");
  const save = mk({ dreamed_today: true }, { day: 6, energy: 12, slot: "late" });
  const slept = L.sleep(save);
  assert.equal(slept.day, 7); assert.equal(slept.energy, 100);
  assert.equal(slept.slot, "early"); assert.equal(slept.scene, "basement");
  assert.ok(!slept.flags.dreamed_today);
});

test("551 burnout does not double-apply on reload and does not clear story flags", () => {
  const save = mk({ act3_s090_done: true, riley_date: true }, { energy: 3, day: 6 });
  const burned = L.burnout(save);
  assert.ok(burned.flags.act3_s090_done, "story flags kept");
  assert.equal(burned.energy, 18);
  const reloaded = L.normalizeSave(JSON.parse(JSON.stringify(burned)));
  assert.equal(reloaded.energy, 18);
  assert.equal(reloaded.affinity.riley, burned.affinity.riley, "no second affinity hit on reload");
  assert.equal(reloaded.journal.filter((j) => j.id === "burn_6").length, 1, "one burnout journal entry");
  const again = L.burnout(reloaded);
  assert.equal(again.journal.filter((j) => j.id === "burn_6").length, 1, "same-day burnout journal not duplicated");
});

test("552 T1 stat math round half up; defeat-loss and Guard round-down exceptions unchanged", () => {
  assert.equal(DR.alexBase(5), 7, "round(6.5) half up");
  assert.equal(DR.alexBase(15), 20, "round(19.5) half up");
  const sheet = L.sheet(mk({}, { gear: { ...DR.emptyGear(), weapon: "spear", chest: "coat" } }));
  const bare = L.sheet(mk({}));
  assert.equal(sheet.atk - bare.atk, DR.gearById("spear").atk);
  assert.equal(sheet.def - bare.def, DR.gearById("coat").def);
  assert.deepEqual([1, 2, 3, 5, 10].map(DU.defeatKeep), [1, 1, 2, 3, 5], "defeat loss rounds down");
  assert.match(read("src/game/dungeon.ts"), /guard \? Math\.max\(1, Math\.floor\(rolled \* 0\.4\)\)/, "Guard rounds down");
});

test("553 spear/gloves stay Body, max HP 200, T1 equip does not change locks", () => {
  assert.equal(DR.gearById("spear").element, "body");
  assert.equal(DR.gearById("gloves").element, "body");
  assert.equal(L.sheet(C.freshSave()).hp, 200);
  for (const id of ["spear", "gloves"]) {
    const save = mk({}, { bag: [{ id, qty: 1 }] });
    const equipped = SH.equipGear(save, id).save;
    assert.equal(L.sheet(equipped).hp, 200, `${id} equip keeps max HP 200`);
    assert.equal(L.sheet(equipped).element, "body");
  }
});

test("554 T2 report-only: sim finite for +1/piece and 1-of-3 confusion; no T2/Confusion in combat code", () => {
  const out = execFileSync(process.execPath, ["scripts/sim-t2-mirror-confusion.mjs", "2"],
    { cwd: new URL("..", import.meta.url), encoding: "utf8", timeout: 120000 });
  const rows = out.split("\n").filter((l) => l.startsWith("{")).map((l) => JSON.parse(l));
  assert.equal(rows.length, 7);
  for (const row of rows)
    for (const [k, v] of Object.entries(row))
      if (typeof v === "number") assert.ok(Number.isFinite(v), `${row.label}.${k} finite`);
  assert.ok(rows.some((r) => r.label.includes("small T2 (+1/piece)")));
  assert.ok(rows.some((r) => r.label.includes("confusion 1 phase on 1 self")));
  // Existing status Confusion (GDD 9.4) is separate; the T2 Mirror Self
  // Confusion proposal stays report-only and no T2 gear exists.
  for (const f of ["src/game/dungeon.ts", "src/game/logic.ts", "src/game/dream.ts"])
    assert.doesNotMatch(read(f), /mirror[^\n]*confusion|confusion[^\n]*mirror/i, `${f}: Mirror Self Confusion not applied`);
  assert.ok(!DR.GEAR.some((g) => /t2/i.test(g.id)), "no T2 gear in catalogue");
});

test("555 bag qty consistent after buy/equip/unequip/sell: no negative, no duplicate rows", () => {
  let save = mk({}, { dreamCoins: 999, bag: [] });
  for (const id of ["sword", "spear", "cap"]) save = SH.buyGear(save, id).save;
  save = SH.equipGear(save, "sword").save;
  save = SH.equipGear(save, "spear").save; // sword returns to bag
  save = SH.unequipGear(save, "spear").save;
  save = SH.sellGear(save, "cap").save;
  const ids = save.bag.map((r) => r.id);
  assert.equal(new Set(ids).size, ids.length, "no duplicate bag rows");
  for (const row of save.bag) assert.ok(row.qty > 0, "no negative/zero qty rows");
  assert.deepEqual(Object.fromEntries(save.bag.map((r) => [r.id, r.qty])), { sword: 1, spear: 1 });
});

test("556 wallet separation: gear buy spends dreamCoins only, gift spends money only", () => {
  const save = mk({ met_riley: true }, { money: 200, dreamCoins: 50 });
  const bought = SH.buyGear(save, "sword").save;
  assert.equal(bought.money, 200); assert.equal(bought.dreamCoins, 50 - DR.gearById("sword").price);
  const gifted = G.giveGift(save, "riley", "camera-strap").save;
  assert.equal(gifted.dreamCoins, 50); assert.equal(gifted.money, 200 - 45);
  const sold = SH.sellGear(mk({}, { money: 9, dreamCoins: 0, bag: [{ id: "sword", qty: 1 }] }), "sword").save;
  assert.equal(sold.money, 9, "sell returns Dreamage, not money");
});

test("557 carried DE clamps to max; chocolate note only when DE actually increases", () => {
  const max = L.sheet(mk({})).de;
  assert.equal(L.carriedDe(mk({}, { dreamPool: max + 50 })).de, max, "clamped to max");
  const full = mk({}, { dreamPool: null });
  const afterFull = L.applyEffects(full, [{ op: "chocolate", accept: true }]).save;
  assert.match(L.chocolateNote(full, afterFull), /already full/);
  const low = mk({}, { dreamPool: 0 });
  const afterLow = L.applyEffects(low, [{ op: "chocolate", accept: true }]).save;
  assert.ok(afterLow.dreamPool > 0 && afterLow.dreamPool <= max);
  assert.match(L.chocolateNote(low, afterLow), /Dream energy \+\d+/);
  const nearFull = mk({}, { dreamPool: max - 1 });
  const capped = L.applyEffects(nearFull, [{ op: "chocolate", accept: true }]).save;
  assert.equal(capped.dreamPool, max, "chocolate gain clamps at max");
});

test("558 level/results never negative XP or currency; defeat loss round-down", () => {
  const save = mk({}, { xp: 90, dreamCoins: 3, stones: 3, dreamStones: 1, bag: [{ id: "food", qty: 3 }] });
  const victory = RS.victoryResults({ title: "t", subtitle: "s", prevXp: 200, save, maxHpBefore: 200, maxHpAfter: 200, points: 0, coinsGained: 0 });
  assert.ok(!victory.rows.some((r) => /-\d/.test(r.value)), "no negative result rows");
  assert.equal(RS.levelUpBlock("defeat", 0, mk({}, { xp: 500 }), 200, 210, 1), null, "defeat never level-up block");
  const defeated = DU.dreamDefeat(save);
  assert.equal(defeated.dreamCoins, 2, "3 coins: loss floor(3/2)=1, keep 2");
  assert.equal(defeated.stones, 2);
  assert.equal(defeated.dreamStones, 1);
  assert.ok(defeated.xp >= 0 && defeated.money >= 0);
  const table = RS.defeatResults(save, defeated).table;
  for (const row of table) assert.ok(row.lost >= 0 && row.after >= 0);
});

test("559 inventory/gear survive save/load, incl. normalizeSave-cleaned corrupt bag", () => {
  mem.clear();
  const save = mk({}, {
    dreamCoins: 42, money: 60,
    gear: { ...DR.emptyGear(), weapon: "spear", chest: "coat" },
    bag: [{ id: "sword", qty: 1 }, null, { id: 7, qty: 1 }, { id: "cap", qty: -1 }, { id: "boots", qty: 2 }],
  });
  SLOTS.writeSlot(1, save);
  resetStore(mk({}));
  assert.equal(useGame.getState().loadFromSlot(1), true);
  const loaded = useGame.getState().save;
  assert.equal(loaded.gear.weapon, "spear");
  assert.equal(loaded.gear.chest, "coat");
  assert.deepEqual(loaded.bag, [{ id: "sword", qty: 1 }, { id: "boots", qty: 2 }], "corrupt rows dropped, valid kept");
  assert.equal(loaded.dreamCoins, 42);
  assert.equal(DR.bagQty(loaded, "boots"), 2);
});

test("560 slice record + holds: thresholds, PARKS_SAMPLE_ON, WCD-2780, pending decisions", () => {
  assert.equal(ED.TRUE_RULE.minAffinityAll, 320);
  assert.equal(ED.BANDS.good, 290);
  assert.equal(ED.BANDS.bad, -150);
  assert.equal(SA.PARKS_SAMPLE_ON, false);
  assert.equal(SA.HOTDOG_2780_SLOT.url, null);
  assert.equal(SA.HOTDOG_2780_SLOT.sha256, null);
  assert.match(read("docs/RELEASE_NOTES.md"), /rc35-tasks541-560/);
});
