// Batch 7 slice 4 tasks 561-580 (rc36): save/load migration matrix,
// pre-gate turn-away (no grandfathering), migrateRunHp/migrateWillpower,
// normalizeTally, slot isolation/delete/Continue-newest, damaged slots,
// top-level Save field fuzz + slot payload fuzz, extra keys, late-game
// <256KB round-trip incl giftLastDay, quota failure, server/SSR smoke
// (skips when .output is absent, e.g. clean box before build), v1->v2
// affinity migration once, Conversation Log not in written slot.
// Holds: gifts $25-$150 variety 1/woman/5days +5; TRUE >= +320 /
// Good >= +290 / Bad <= -150; PARKS_SAMPLE_ON=false; WCD-2780 held
// unplaced; pending Gabriel decisions untouched; no R2 upload;
// scenes 89/90 wired at approved GAP split; sellGear/equipGear pure
// unwired; T2 report-only.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync, existsSync } from "node:fs";
import { spawn } from "node:child_process";
import { request } from "node:http";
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
const EN = await import("../src/game/endings.ts");
const ED = await import("../src/game/endings.data.ts");
const AF = await import("../src/game/affinity.ts");
const SLOTS = await import("../src/game/save-slots.ts");
const SA = await import("../src/game/storefront-assets.ts");
const SC = await import("../src/game/scenes.ts");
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

// ---------- 561: migration matrix ----------
// No rc20-rc31 (or porch1/act1/act2) save fixture files exist in the repo
// (git ls-files has no save fixtures), so each row is the legacy shape the
// existing tests use for that era: fields added later are absent, v1 rows
// carry Grok-scale affinity, and story flags must survive normalizeSave.
test("561 migration matrix porch1/act1/act2/rc20-rc31: no throw, flags kept, affinity migrated once", () => {
  const strip = (save, fields) => { const s = { ...save }; for (const f of fields) delete s[f]; return s; };
  const lateFields = ["tally", "giftLastDay", "phoneRead", "walkedCollectors", "play_seconds", "freeAffinity"];
  const rows = [
    ["porch1", strip(mk({ computer_done: true }, {
      version: 1, day: 1, slot: "night",
      flags: { computer_done: true },
      affinity: Object.fromEntries(W.map((w) => [w, 15])),
    }), [...lateFields, "mark", "ward", "soulGate", "drive", "dreamPool", "dreamCoins", "dreamStones", "gear", "bag", "combat", "avoidCount", "phoneChoices"]),
     ["computer_done"]],
    ["act1", strip(mk({ computer_done: true, riley_date_done: true, amber_date_done: true }, {
      version: 1, day: 5, affinity: Object.fromEntries(W.map((w) => [w, 40])),
    }), lateFields), ["computer_done", "riley_date_done", "amber_date_done"]],
    ["act2", strip(mk({ act2_s077_done: true, mirror_dead: true }, {
      version: 1, day: 20, affinity: Object.fromEntries(W.map((w) => [w, 80])),
    }), lateFields), ["act2_s077_done", "mirror_dead"]],
  ];
  // rc20-rc31 era rows: v2 affinity, progressively fewer absent late fields.
  for (let rc = 20; rc <= 31; rc++) {
    const absent = lateFields.slice(0, Math.max(0, 31 - rc - 5));
    rows.push([`rc${rc}`, strip(mk({ act2_s077_done: true, [`era_rc${rc}`]: true }, {
      version: 2, day: 30 + rc, affinity: Object.fromEntries(W.map((w) => [w, 120])),
    }), absent), ["act2_s077_done", `era_rc${rc}`]]);
  }
  assert.equal(rows.length, 15, "3 named legacy + 12 rc-era rows");
  for (const [name, legacy, keptFlags] of rows) {
    const once = L.normalizeSave(structuredClone(legacy));
    for (const f of keptFlags) assert.ok(once.flags[f], `${name}: flag ${f} kept`);
    assert.equal(once.version, ED.SAVE_VERSION, `${name}: version migrated to current`);
    for (const w of W) {
      assert.ok(Number.isFinite(once.affinity[w]), `${name}: ${w} affinity finite`);
      assert.ok(once.affinity[w] >= -500 && once.affinity[w] <= 500, `${name}: ${w} in -500..+500`);
    }
    assert.ok(once.tally && Array.isArray(once.tally.skippableAttended), `${name}: tally filled`);
    const twice = L.normalizeSave(structuredClone(once));
    assert.deepEqual(twice.affinity, once.affinity, `${name}: affinity migrated once, not again`);
    assert.equal(twice.version, once.version, `${name}: version stable on reload`);
  }
  // porch1 pre-clock6 night slot stamps to late, never throws.
  assert.equal(L.normalizeSave(structuredClone(rows[0][1])).slot, "late");
});

// ---------- 562: pre-gate turn-away, no grandfathering ----------
test("562 pre-gate old save keeps turn-away globally (Anya/Riley/later women), no grandfathering", () => {
  const gates = [["anya_room", "anya"], ["riley_home", "riley"], ["amber_home", "amber"],
    ["sarah_home", "sarah"], ["lily_home", "lily"], ["jess_home", "jess"], ["act8_s205", "olivia"]];
  // Recorded turn-away + a stray pass flag from pre-fix code: turn-away
  // stands, played (pass-only) is cleared, for every woman.
  const flags = {};
  for (const [, who] of gates) {
    flags[`${who}_home_turnaway`] = true;
    flags[`${who}_home_done`] = true;
    flags[`${who}_home_played`] = true;
  }
  const old = L.normalizeSave(mk(flags, { version: 1, affinity: Object.fromEntries(W.map((w) => [w, 0])) }));
  for (const [, who] of gates) {
    assert.ok(old.flags[`${who}_home_turnaway`], `${who} turn-away kept`);
    assert.ok(!old.flags[`${who}_home_played`], `${who} not grandfathered into a pass`);
  }
  // Invite issued before gates were enforced, affinity below the home
  // gate: still turned away at the gate scene, invite or not.
  const invited = L.normalizeSave(mk(
    { anya_room: true, riley_home: true, amber_home: true, sarah_home: true, lily_home: true, jess_home: true },
    { version: 1, affinity: Object.fromEntries(W.map((w) => [w, 0])) },
  ));
  for (const [node, who] of gates) {
    const away = AF.gateTurnAway(invited, node, who);
    assert.ok(away && away.gate === "home", `${who} (${node}) turned away below gate, no grandfathering`);
  }
  // At/above the gate the same old save passes (turn-away is affinity, not era).
  const raised = { ...invited, affinity: Object.fromEntries(W.map((w) => [w, 100])) };
  for (const [node, who] of gates) assert.equal(AF.gateTurnAway(raised, node, who), null, `${who} passes at affinity`);
});

// ---------- 563: migrateRunHp / migrateWillpower ----------
test("563 migrateRunHp keeps HP <= 200; migrateWillpower loses no spent points", () => {
  const save = mk({});
  assert.equal(L.sheet(save).hp, 200, "fresh sheet max HP is the 200 lock");
  // Pre-rc5 run (no hpBasis) with inflated HP scales down to the cap.
  const legacy = { ...DU.emptyRun("factory", "none", 6), hp: 9999 };
  delete legacy.hpBasis;
  const migrated = L.migrateRunHp(legacy, save);
  assert.ok(migrated.hp <= 200 && migrated.hp > 0, `legacy HP ${migrated.hp} <= 200`);
  // Run already on the rc5 scale but corrupt above max: clamped, not kept.
  const corrupt = { ...DU.emptyRun("factory", "none", 6), hp: 9999, hpBasis: 200 };
  assert.ok(L.migrateRunHp(corrupt, save).hp <= 200, "hpBasis run HP clamped to max");
  // Valid mid-run HP is untouched (same object: complete-save identity).
  const valid = { ...DU.emptyRun("factory", "none", 6), hp: 137, hpBasis: 200 };
  assert.equal(L.migrateRunHp(valid, save), valid, "valid run unchanged");
  assert.equal(L.migrateRunHp(null, save), null);
  // Willpower fold: wil + res + willpower all survive, other stats kept.
  const folded = L.migrateWillpower({ wil: 3, res: 2, willpower: 1, phy: 4, cha: 2 });
  assert.deepEqual(folded, { willpower: 6, phy: 4, cha: 2 });
  assert.equal(Object.values(folded).reduce((a, b) => a + b, 0), 12, "no spent points lost in fold");
  const clean = { phy: 1, willpower: 2 };
  assert.equal(L.migrateWillpower(clean), clean, "clean spent identity");
  assert.deepEqual(L.migrateWillpower(null), {});
  // Through normalizeSave: spent total preserved.
  const normalized = L.normalizeSave(mk({}, { spent: { wil: 2, res: 1, dex: 3 }, bonus: { wil: 1, per: 1 } }));
  assert.equal(Object.values(normalized.spent).reduce((a, b) => a + b, 0), 6);
  assert.equal(Object.values(normalized.bonus).reduce((a, b) => a + b, 0), 2);
});

// ---------- 564: normalizeTally ----------
test("564 normalizeTally initializes legacy partial tally, no double-count on reload", () => {
  const partial = { earned: 500, noShows: 2 };
  const once = EN.normalizeTally(partial);
  assert.deepEqual(once, {
    earned: 500, dreamDays: 0, leaves: 0, noShows: 2,
    skippableAttended: [], firstMet: [], today: { day: 0, dreamPhases: 0, skipped: false },
  });
  const twice = EN.normalizeTally(structuredClone(once));
  assert.deepEqual(twice, once, "reload does not double-count");
  assert.equal(EN.normalizeTally(once), once, "complete tally identity");
  for (const bad of [null, undefined, "x", 42, [], { earned: "x", today: "x", firstMet: ["nobody", "riley"], skippableAttended: [52, "x"] }]) {
    const t = EN.normalizeTally(bad);
    assert.ok(Number.isFinite(t.earned) && Number.isFinite(t.noShows), "finite counters");
    assert.ok(Array.isArray(t.skippableAttended) && Array.isArray(t.firstMet));
    assert.deepEqual(EN.normalizeTally(structuredClone(t)), t, "idempotent");
  }
  assert.deepEqual(EN.normalizeTally({ firstMet: ["nobody", "riley"] }).firstMet, ["riley"]);
  // Through a slot round-trip the tally is unchanged.
  mem.clear();
  const save = mk({}, { tally: { ...EN.emptyTally(), earned: 777, noShows: 3, firstMet: ["riley", "amber"] } });
  SLOTS.writeSlot(1, save);
  const loaded = L.normalizeSave(SLOTS.readSlot(1).record.save);
  assert.equal(loaded.tally.earned, 777);
  assert.equal(loaded.tally.noShows, 3);
  assert.deepEqual(loaded.tally.firstMet, ["riley", "amber"]);
});

// ---------- 565/566/567: slot isolation ----------
test("565 slots 1/2/3/auto isolation: overwriting slot 2 leaves 1/3/auto byte-identical", () => {
  mem.clear();
  const at = (day, iso) => [mk({}, { day, money: day * 10 }), { now: new Date(iso) }];
  SLOTS.writeSlot(1, ...at(11, "2026-12-20T10:00:00Z"));
  SLOTS.writeSlot(2, ...at(22, "2026-12-21T10:00:00Z"));
  SLOTS.writeSlot(3, ...at(33, "2026-12-22T10:00:00Z"));
  SLOTS.writeSlot("auto", ...at(44, "2026-12-23T10:00:00Z"));
  const before = Object.fromEntries([1, 3, "auto"].map((id) => [id, mem.get(SLOTS.slotKey(id))]));
  SLOTS.writeSlot(2, ...at(99, "2026-12-24T10:00:00Z"));
  for (const id of [1, 3, "auto"]) assert.equal(mem.get(SLOTS.slotKey(id)), before[id], `slot ${id} byte-identical`);
  assert.equal(SLOTS.readSlot(2).record.save.day, 99, "slot 2 overwritten");
  assert.equal(SLOTS.readSlot(1).record.save.day, 11);
  assert.equal(SLOTS.readSlot(3).record.save.day, 33);
  assert.equal(SLOTS.readSlot("auto").record.save.day, 44);
});

test("566 delete one slot: others stay used, Continue resolves to newest remaining", () => {
  mem.clear();
  SLOTS.writeSlot(1, mk({}, { day: 11 }), { now: new Date("2026-12-20T10:00:00Z") });
  SLOTS.writeSlot(2, mk({}, { day: 22 }), { now: new Date("2026-12-24T10:00:00Z") });
  SLOTS.writeSlot(3, mk({}, { day: 33 }), { now: new Date("2026-12-22T10:00:00Z") });
  SLOTS.writeSlot("auto", mk({}, { day: 44 }), { now: new Date("2026-12-21T10:00:00Z") });
  assert.equal(SLOTS.newestSlot().id, 2, "newest is slot 2 before delete");
  assert.equal(SLOTS.deleteSlot(2), true);
  assert.equal(SLOTS.readSlot(2).state, "empty");
  for (const id of [1, 3, "auto"]) assert.equal(SLOTS.readSlot(id).state, "used", `slot ${id} still used`);
  assert.equal(SLOTS.newestSlot().id, 3, "newest remaining is slot 3");
  resetStore(mk({}, { day: 1 }));
  useGame.setState({ mode: "title", savedAt: "2026-12-19T10:00:00.000Z" }); // playtest-11: mirror older than slots
  useGame.getState().continueGame();
  assert.equal(useGame.getState().save.day, 33, "Continue loads newest remaining slot");
});

test("567 damaged slot is not the Continue target and loading it wipes nothing", () => {
  mem.clear();
  SLOTS.writeSlot(1, mk({}, { day: 11 }), { now: new Date("2026-12-20T10:00:00Z") });
  SLOTS.writeSlot(3, mk({}, { day: 33 }), { now: new Date("2026-12-22T10:00:00Z") });
  mem.set(SLOTS.slotKey(2), "{truncated");
  mem.set(SLOTS.slotKey("auto"), JSON.stringify({ v: 1, savedAt: "2026-12-25T10:00:00Z", save: null }));
  assert.equal(SLOTS.readSlot(2).state, "damaged");
  assert.equal(SLOTS.readSlot("auto").state, "damaged");
  assert.equal(SLOTS.newestSlot().id, 3, "damaged slots never become Continue target");
  const before1 = mem.get(SLOTS.slotKey(1));
  const before3 = mem.get(SLOTS.slotKey(3));
  resetStore(mk({}, { day: 1 }));
  assert.equal(useGame.getState().loadFromSlot(2), false, "damaged load refused");
  assert.equal(useGame.getState().loadFromSlot("auto"), false);
  assert.equal(mem.get(SLOTS.slotKey(1)), before1, "slot 1 untouched");
  assert.equal(mem.get(SLOTS.slotKey(3)), before3, "slot 3 untouched");
  useGame.setState({ mode: "title", savedAt: "2026-12-19T10:00:00.000Z" }); // playtest-11: mirror older than slots
  useGame.getState().continueGame();
  assert.equal(useGame.getState().save.day, 33, "Continue loads newest used slot, not damaged");
});

// ---------- 568: fuzz every top-level Save field ----------
test("568 fuzz every top-level Save field: normalizeSave + bagQty/buyGear/waitHour never throw", () => {
  // Field list mirrors src/game/types.ts Save (task 568).
  const fields = ["version", "started", "day", "slot", "money", "energy", "xp", "spent", "bonus",
    "affinity", "freeAffinity", "ranks", "promises", "flags", "stones", "dreamCoins", "dreamStones",
    "mark", "dreamPool", "gear", "bag", "dreamRun", "soulGate", "ward", "drive", "journal",
    "phoneChoices", "phoneRead", "giftLastDay", "scene", "combat", "avoidCount", "play_seconds",
    "walkedCollectors", "tally"];
  const typeSrc = read("src/game/types.ts");
  const saveBlock = typeSrc.slice(typeSrc.indexOf("export type Save = {"), typeSrc.indexOf("export type PhoneChoice"));
  for (const f of fields) assert.match(saveBlock, new RegExp(`\\b${f}\\??:`), `types.ts Save has ${f}`);
  const badValues = [null, "corrupt", 42, [1, 2], { bogus: true }];
  let cases = 0;
  for (const field of fields) {
    for (const bad of badValues) {
      cases++;
      const save = { ...mk({ act2_s077_done: true }, { dreamCoins: 999 }), [field]: structuredClone(bad) };
      let normalized;
      assert.doesNotThrow(() => { normalized = L.normalizeSave(save); }, `${field}=${JSON.stringify(bad)} normalizeSave`);
      assert.doesNotThrow(() => DR.bagQty(normalized, "sword"), `${field} bagQty`);
      assert.doesNotThrow(() => SH.buyGear(normalized, "sword"), `${field} buyGear`);
      assert.doesNotThrow(() => L.waitHour(normalized), `${field} waitHour`);
      assert.ok(Number.isFinite(normalized.money) && Number.isFinite(normalized.energy), `${field} finite scalars`);
      for (const w of W) assert.ok(Number.isFinite(normalized.affinity[w]), `${field} affinity ${w} finite`);
    }
  }
  assert.equal(cases, fields.length * badValues.length);
});

// ---------- 569: fuzz slot payloads ----------
test("569 fuzz truncated/empty/non-object slot payloads: damaged or empty, never throws", () => {
  const payloads = ["", " ", "{", '{"v":1,"savedAt":', "null", "42", '"x"', "true", "[]", "{}",
    '{"v":2}', '{"v":1,"savedAt":"not-a-date","play_seconds":0,"sceneIndex":1,"save":{}}',
    '{"v":1,"savedAt":"2026-12-20T10:00:00Z","play_seconds":0,"sceneIndex":999,"save":{}}'];
  for (const payload of payloads) {
    mem.clear();
    mem.set(SLOTS.slotKey(1), payload);
    let state;
    assert.doesNotThrow(() => { state = SLOTS.readSlot(1); }, JSON.stringify(payload));
    assert.ok(state.state === "damaged" || state.state === "empty", `${JSON.stringify(payload)} -> ${state.state}`);
    assert.doesNotThrow(() => SLOTS.newestSlot());
    assert.equal(SLOTS.newestSlot(), null, "no Continue target from corrupt payload");
  }
  // Storage that throws on read: damaged, never throws.
  const throwing = { getItem() { throw new Error("denied"); }, setItem() {}, removeItem() {} };
  assert.equal(SLOTS.readSlot(1, throwing).state, "damaged");
  assert.equal(SLOTS.readSlot(1, null).state, "empty");
});

// ---------- 570: extra keys ----------
test("570 extra unknown keys survive normalizeSave and slot round-trip; valid flags stay set", () => {
  const save = mk({ act2_s077_done: true, riley_date_done: true }, {
    extraFutureKey: { nested: [1, 2, 3] }, anotherKey: "keep-me", numericKey: 7,
  });
  const normalized = L.normalizeSave(structuredClone(save));
  assert.deepEqual(normalized.extraFutureKey, { nested: [1, 2, 3] });
  assert.equal(normalized.anotherKey, "keep-me");
  assert.equal(normalized.numericKey, 7);
  assert.ok(normalized.flags.act2_s077_done && normalized.flags.riley_date_done, "valid story flags stay set");
  mem.clear();
  SLOTS.writeSlot(1, save);
  const back = SLOTS.readSlot(1);
  assert.equal(back.state, "used");
  assert.deepEqual(back.record.save.extraFutureKey, { nested: [1, 2, 3] });
  assert.equal(back.record.save.anotherKey, "keep-me");
});

// ---------- 571: late-game size + round-trip ----------
test("571 late-game save under 256KB, reloads scene/flags/affinity/gear/bag/tally/giftLastDay", () => {
  const flags = Object.fromEntries(Object.keys(SC.GROK_SCENES).map((k) => [`${k}_done`, true]));
  const save = mk(flags, {
    day: 120, money: 9999, scene: "city", dreamCoins: 4321,
    affinity: Object.fromEntries(W.map((w) => [w, 340])),
    gear: { ...DR.emptyGear(), weapon: "spear", chest: "coat" },
    bag: [{ id: "sword", qty: 1 }, { id: "boots", qty: 2 }],
    journal: Array.from({ length: 200 }, (_, i) => ({ id: `j${i}`, title: `Entry ${i}`, body: "x".repeat(200) })),
    giftLastDay: Object.fromEntries(W.map((w) => [w, 115])),
    tally: { ...EN.emptyTally(), earned: 4321, dreamDays: 40, noShows: 3, firstMet: [...W] },
  });
  const bytes = Buffer.byteLength(JSON.stringify(save));
  assert.ok(bytes < 256 * 1024, `late-game save ${bytes} bytes < 262144 documented budget`);
  mem.clear();
  assert.ok(SLOTS.writeSlot(1, save), "slot written");
  assert.ok(Buffer.byteLength(mem.get(SLOTS.slotKey(1))) < 256 * 1024, "written slot record under budget");
  resetStore(mk({}));
  assert.equal(useGame.getState().loadFromSlot(1), true);
  const loaded = useGame.getState().save;
  assert.equal(loaded.scene, "city");
  assert.ok(loaded.flags.act2_s077_done && loaded.flags.act10_s293_done, "flags reload");
  for (const w of W) assert.equal(loaded.affinity[w], 340, `${w} affinity reloads`);
  assert.equal(loaded.gear.weapon, "spear");
  assert.deepEqual(loaded.bag, save.bag);
  assert.equal(loaded.tally.earned, 4321);
  assert.deepEqual(loaded.tally.firstMet, W);
  assert.deepEqual(loaded.giftLastDay, save.giftLastDay, "giftLastDay reloads");
  assert.equal(SLOTS.readSlot(1).record.sceneIndex, 293);
});

// ---------- 572: quota failure ----------
test("572 quota failure on writeSlot does not corrupt an existing slot", () => {
  const store = new Map();
  const good = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
  assert.ok(SLOTS.writeSlot(1, mk({}, { day: 11 }), { storage: good }));
  const before = store.get(SLOTS.slotKey(1));
  const quota = {
    getItem: good.getItem, removeItem: good.removeItem,
    setItem() { const e = new Error("quota"); e.name = "QuotaExceededError"; throw e; },
  };
  assert.equal(SLOTS.writeSlot(1, mk({}, { day: 99 }), { storage: quota }), null, "quota write reports failure");
  assert.equal(store.get(SLOTS.slotKey(1)), before, "existing slot byte-identical after quota failure");
  assert.equal(SLOTS.readSlot(1, good).record.save.day, 11, "existing slot still loads");
  assert.equal(SLOTS.writeSlot(2, mk({}, { day: 22 }), { storage: quota }), null);
  assert.equal(SLOTS.readSlot(2, good).state, "empty", "failed new slot stays empty, not half-written");
  assert.equal(store.get(SLOTS.slotKey(1)), before, "other slot untouched by quota failure");
});

// ---------- 573-577: server / SSR smoke ----------
const HAS_OUTPUT = existsSync(new URL("../.output/server/index.mjs", import.meta.url));
test("573-577 server smoke: / 200 title no GLB, bronzeville loopback/non-loopback, statics, unknown 404, no unhandledRejection",
  { skip: !HAS_OUTPUT && ".output absent (clean box before build); publish smoke covers after build" }, async () => {
    const port = 18097;
    const child = spawn("node", ["server/index.mjs"], {
      cwd: new URL("..", import.meta.url),
      env: { ...process.env, PORT: String(port), HOST: "127.0.0.1" },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let log = "";
    child.stdout.on("data", (d) => { log += d; });
    child.stderr.on("data", (d) => { log += d; });
    const req = (path, host) => new Promise((resolve, reject) => {
      const r = request({ host: "127.0.0.1", port, path, headers: host ? { host } : {} }, (res) => {
        let body = "";
        res.on("data", (d) => { body += d; });
        res.on("end", () => resolve({ status: res.statusCode, body }));
      });
      r.on("error", reject);
      r.end();
    });
    try {
      let home = null;
      for (let i = 0; i < 60 && !home; i++) {
        try { home = await req("/"); } catch { await new Promise((r) => setTimeout(r, 500)); }
      }
      assert.ok(home, `server came up; log: ${log.slice(-400)}`);
      assert.equal(home.status, 200, "GET / 200");
      assert.match(home.body, /Windy City Dreams/, "SSR / includes game title");
      assert.doesNotMatch(home.body, /\.glb/i, "SSR / embeds no GLB");
      for (const path of ["/bronzeville", "/Bronzeville", "/BRONZEVILLE"]) {
        assert.equal((await req(path, "example.com")).status, 404, `${path} non-loopback 404`);
        assert.equal((await req(path)).status, 200, `${path} loopback 200`);
      }
      for (const path of ["/favicon.svg", "/manifest.webmanifest", "/robots.txt"])
        assert.equal((await req(path)).status, 200, `${path} 200`);
      const unknown = await req("/no-such-route-xyz");
      assert.equal(unknown.status, 404, "unknown route is the existing not-found behavior");
      assert.doesNotMatch(log, /unhandledRejection/i, `no unhandledRejection; log: ${log.slice(-400)}`);
    } finally {
      child.kill("SIGTERM");
    }
  });

// ---------- 578: v1 affinity migration once ----------
test("578 save v1 affinity migrates to -500..+500 once; v2 is not migrated again", () => {
  const v1 = mk({}, {
    version: 1,
    affinity: { riley: 100, amber: -20, lily: 15, anya: 0, jess: 55, sarah: -5, olivia: 999 },
  });
  const migrated = L.normalizeSave(structuredClone(v1));
  assert.equal(migrated.version, 2);
  assert.deepEqual(migrated.affinity, { riley: 100, amber: -20, lily: 15, anya: 0, jess: 55, sarah: -5, olivia: 500 },
    "v1 points kept on the -500..+500 scale, clamped");
  const again = L.normalizeSave(structuredClone(migrated));
  assert.deepEqual(again.affinity, migrated.affinity, "second load does not migrate again");
  const v2 = mk({}, { version: 2, affinity: Object.fromEntries(W.map((w) => [w, 340])) });
  assert.deepEqual(L.normalizeSave(structuredClone(v2)).affinity, v2.affinity, "v2 affinity untouched");
  const v2Over = mk({}, { version: 2, affinity: Object.fromEntries(W.map((w) => [w, 999])) });
  for (const w of W) assert.equal(L.normalizeSave(structuredClone(v2Over)).affinity[w], 500, "v2 clamps, never scales");
});

// ---------- 579: Conversation Log not in slot ----------
test("579 Conversation Log contents are not present in a written slot record", () => {
  mem.clear();
  resetStore(mk({}, { day: 12 }));
  useGame.setState({ log: [{ kind: "line", speaker: "Riley", text: "LOG-SENTINEL-561-580" }], logOpen: false });
  assert.equal(useGame.getState().saveToSlot(2), true);
  const raw = mem.get(SLOTS.slotKey(2));
  assert.ok(raw && !raw.includes("LOG-SENTINEL-561-580"), "log line text not in slot record");
  const record = JSON.parse(raw);
  assert.ok(!("log" in record) && !("log" in record.save), "no log key in slot record or save");
  assert.equal(useGame.getState().log.length, 1, "session log itself untouched by saving");
});

// ---------- 580: record + holds ----------
test("580 slice record + holds: thresholds, PARKS_SAMPLE_ON, WCD-2780, build tag, release notes", () => {
  assert.equal(ED.TRUE_RULE.minAffinityAll, 320);
  assert.equal(ED.BANDS.good, 290);
  assert.equal(ED.BANDS.bad, -150);
  assert.equal(SA.PARKS_SAMPLE_ON, false);
  assert.equal(SA.HOTDOG_2780_SLOT.url, null);
  assert.equal(SA.HOTDOG_2780_SLOT.sha256, null);
  assert.match(read("src/game/build.ts"), /rc63-playtest15/);
  assert.match(read("README.md"), /Build tag: `rc63-playtest15`/);
  assert.match(read("docs/RELEASE_NOTES.md"), /Current build tag: `rc63-playtest15`/);
  assert.match(read("docs/RELEASE_NOTES.md"), /561-580/);
});
