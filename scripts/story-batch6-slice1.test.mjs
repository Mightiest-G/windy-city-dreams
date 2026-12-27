// Story Batch 6 slice 1 (tasks 502-520; 501 CI-skip already done):
// Lily 214 approved turn-away line, invented Act VIII line removed,
// rc24 trade-off record, played home gates (366), named legacy fixtures
// (370), direct prose guard (374), loft/entered-door exit, Lily 26
// restoration, Hold On resume label, owed 470/471 combat checks, 515
// coverage record, journal note audit, gift-met timing, banner sweep.
// Holds: gifts $25-150 variety 1/woman/5days +5; TRUE>=+320 Good>=+290
// Bad<=-150; PARKS_SAMPLE_ON=false; WCD-2780 held unplaced; pending
// Gabriel decisions untouched; no R2 upload; scenes 89/90 wired; zero
// invented canon prose.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync, existsSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
globalThis.Audio = class { constructor() { this.volume = 1; this.loop = false; this.paused = true; } play() { return Promise.resolve(); } pause() {} };
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden: false, addEventListener() {}, documentElement: { style: {}, dataset: {} } };
const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts");
const LOC = await import("../src/game/story-loc.gen.ts");
const G = await import("../src/game/gifts.ts");
const JN = await import("../src/game/journal-notes.ts");
const DUN = await import("../src/game/dungeon.ts");
const PACKS = await import("../src/game/story-packs.ts");
const { DOORS } = await import("../src/game/city.ts");
const { sim } = await import("../src/game/input.ts");
const { BUILD_TAG } = await import("../src/game/build.ts");
const { useGame } = await import("../src/game/store.ts");
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const pad = (n) => String(n).padStart(3, "0");
const WOMEN = ["riley", "amber", "lily", "anya", "jess", "sarah", "olivia"];
const HOME = { 83: "amber", 93: "sarah", 134: "lily", 166: "jess" };
const GAP = [102, 104, 106, 107, 108, 109, 111, 112, 117, 118, 119, 127, 151, 154, 161, 163, 164, 171, 172, 179, 183, 186, 188, 190, 209];
const SEQ = Array.from({ length: 216 - 78 + 1 }, (_, i) => 78 + i).filter((n) => !GAP.includes(n));
const doneFlag = (n) => HOME[n] ? `${HOME[n]}_home_done` : `act${n <= 100 ? 3 : n <= 119 ? 4 : n <= 164 ? 5 : n <= 172 ? 6 : n <= 190 ? 7 : 8}_s${pad(n)}_done`;
const mk = (flags = {}, aff = 0, extra = {}) => ({ ...C.freshSave(), started: true, day: 6, slot: "afternoon",
  flags: { clock6: true, saw_computer: true, found_stone: true, mirror_dead: true, ...flags },
  affinity: Object.fromEntries(WOMEN.map((w) => [w, typeof aff === "object" ? (aff[w] ?? 0) : aff])), ...extra });
const flagsBefore = (n) => {
  const flags = { act2_s077_done: true };
  for (const m of SEQ) { if (m >= n) break; flags[doneFlag(m)] = true; if (HOME[m]) flags[`${HOME[m]}_home_played`] = true; }
  return flags;
};
const resetStore = (save) => useGame.setState({ save, mode: "play", node: null, popup: null, toast: null, postWheel: null, banner: null, log: [], logOpen: false, ending: null, results: null, phaseInputLocked: false });
const INVENTED = /turned Alex away\. \(Scene/;

test("502/505 Lily 214 approved LOC_S214_LILY_TURNAWAY_02 banner+log; reload keeps flags, no invented text", () => {
  resetStore(mk(flagsBefore(214), 0));
  useGame.getState().openTalk("act8_s214");
  const st = useGame.getState();
  const approved = LOC.LOC_STRINGS.LOC_S214_LILY_TURNAWAY_02;
  assert.equal(approved, "Tonight it doesn't feel like a thank-you. It feels like a habit.");
  assert.equal(st.banner, approved, "banner is the approved line verbatim");
  assert.deepEqual(st.log.map((e) => e.text), [approved], "exactly one log entry, the approved line");
  assert.equal(st.log[0].speaker, "Lily");
  assert.ok(!st.banner.includes(LOC.LOC_STRINGS.LOC_S214_LILY_TURNAWAY_01), "_01 hidden");
  assert.ok(!st.banner.includes(LOC.LOC_STRINGS.LOC_S214_ALEX_TURNAWAY_03), "_03 hidden");
  assert.ok(st.save.flags.lily_repair_turnaway && st.save.flags.act8_s215_skipped && st.save.flags.act8_s216_skipped);
  assert.equal(L.activeStoryScene(st.save)?.scene, 217, "advances to Act IX entry");
  // Reload: flags persist; log is session-only and resurrects nothing.
  const reloaded = L.normalizeSave(JSON.parse(JSON.stringify(st.save)));
  assert.ok(reloaded.flags.lily_repair_turnaway, "turn-away flag persists after reload");
  resetStore(reloaded);
  assert.deepEqual(useGame.getState().log, [], "log session-only (L3), no invented text on reload");
  assert.equal(useGame.getState().banner, null);
});

test("503/504/505 Act VIII 192/193/195/197/201/208 flags/skips only, no invented banner/log; Olivia 205 kept", () => {
  const cases = [[192, "jess", [], 193], [193, "riley", [194], 195], [195, "sarah", [196], 197],
    [197, "olivia", [198, 199], 200], [201, "amber", [202, 203, 204], 205], [208, "anya", [209, 210, 211], 212]];
  for (const [scene, who, skip, next] of cases) {
    resetStore(mk(flagsBefore(scene), 0));
    useGame.getState().openTalk(`act8_s${pad(scene)}`);
    const st = useGame.getState();
    assert.equal(st.banner, null, `${scene} no replacement banner`);
    assert.ok(!st.log.some((e) => INVENTED.test(e.text ?? "")), `${scene} no invented log entry`);
    assert.deepEqual(st.log, [], `${scene} adds no log entry`);
    assert.ok(st.save.flags[`${who}_repair_turnaway`] && st.save.flags[`act8_s${pad(scene)}_done`], `${scene} flags`);
    for (const n of skip) assert.ok(st.save.flags[`act8_s${pad(n)}_skipped`], `${n} skipped`);
    assert.equal(L.activeStoryScene(st.save)?.scene, next, `${scene} advances to ${next}`);
  }
  resetStore(mk(flagsBefore(205), 0));
  useGame.getState().openTalk("act8_s205");
  const st = useGame.getState();
  assert.ok(st.banner.includes(LOC.LOC_STRINGS.LOC_S205_OLIVIA_TURNAWAY_01), "205 LOC_S205 kept");
  assert.ok(st.banner.includes(LOC.LOC_STRINGS.LOC_S205_ALEX_TURNAWAY_03), "205 _03 kept");
  assert.ok(!INVENTED.test(st.banner), "205 no invented line");
});

test("506/516/512 records in story-review-queue: rc24 trade-off, journal note, Lily 26", () => {
  const q = read("docs/story-review-queue.md");
  for (const g of [101, 103, 105, 110, 116, 126, 160, 162]) assert.ok(q.includes(String(g)), `rc24 group ${g} recorded`);
  assert.match(q, /cannot be told apart/);
  assert.match(q, /stopping replay would\s+drop the covered prose/);
  assert.match(q, /system status text, not canon prose/);
  assert.match(q, /turned Alex away at the door\. That door stays closed\./);
  assert.match(q, /cute mess/);
  // 516: journal note never replaces an approved banner/log line.
  const save = mk({ ...flagsBefore(214), lily_repair_turnaway: true, act8_s214_done: true }, 0);
  const note = JN.sceneNotes(save).find((n) => n.scene === 214);
  assert.ok(note && /turned Alex away at the door/.test(note.body), "journal keeps system status note");
  resetStore(mk(flagsBefore(214), 0));
  useGame.getState().openTalk("act8_s214");
  assert.notEqual(useGame.getState().banner, note.body, "banner is approved line, not journal note");
});

test("510/511 loft exit returns to entered door (loft vs cafe, Beverly vs Edgewater) + reload inside loft", () => {
  const approach = (id) => { const d = DOORS.find((x) => x.id === id); return { x: d.x, z: d.z + 1.5, ward: d.ward }; };
  // Expected approaches from the task: loft (-130.68,-26.22), cafe (27.72,45.06).
  assert.ok(Math.abs(approach("loft").x - -130.68) < 0.01 && Math.abs(approach("loft").z - -26.22) < 0.01, "loft approach coords");
  assert.ok(Math.abs(approach("cafe").x - 27.72) < 0.01 && Math.abs(approach("cafe").z - 45.06) < 0.01, "cafe approach coords");
  for (const [doorId, scene] of [["loft", "cafe"], ["cafe", "cafe"], ["edgewater", "edgewater"], ["beverly", "edgewater"]]) {
    resetStore(mk({}, 0, { scene: "city", ward: "south", mark: null }));
    useGame.getState().travel(scene, doorId);
    let st = useGame.getState();
    assert.equal(st.save.scene, scene, `${doorId} enters ${scene}`);
    assert.equal(st.save.enteredDoor, doorId, `${doorId} recorded as entered door`);
    useGame.getState().travel("city");
    st = useGame.getState();
    const want = approach(doorId);
    assert.equal(st.save.scene, "city");
    assert.equal(st.save.ward, want.ward, `${doorId} exit ward`);
    assert.ok(Math.abs(sim.x - want.x) < 0.01 && Math.abs(sim.z - want.z) < 0.01,
      `${doorId} exit spawn (${sim.x},${sim.z}) = approach (${want.x},${want.z})`);
    assert.equal(st.save.enteredDoor, null, `${doorId} cleared after exit`);
  }
  // Save + reload inside the loft, then exit: loft approach still used.
  resetStore(mk({}, 0, { scene: "city", ward: "south", mark: null }));
  useGame.getState().travel("cafe", "loft");
  const inside = JSON.parse(JSON.stringify(useGame.getState().save));
  resetStore(L.normalizeSave(inside));
  assert.equal(useGame.getState().save.enteredDoor, "loft", "enteredDoor survives save/reload");
  useGame.getState().travel("city");
  const want = approach("loft");
  assert.equal(useGame.getState().save.ward, "west", "reload exit ward is west, not Loop cafe");
  assert.ok(Math.abs(sim.x - want.x) < 0.01 && Math.abs(sim.z - want.z) < 0.01, "reload exit at loft approach");
  // Corrupt enteredDoor is dropped on load, never crashes exit.
  assert.equal(L.normalizeSave(mk({}, 0, { enteredDoor: "nowhere" })).enteredDoor, null);
});

test("512 Lily 26 cute mess restored both places; reword + lock test gone", () => {
  const content = read("src/game/content.ts");
  assert.equal(content.split("You're a cute mess, though.").length - 1, 2, "both places restored");
  assert.ok(!content.includes("You're a mess I don't mind, though."), "unapproved reword removed");
  assert.ok(!read("scripts/batch7-tasks461-480.test.mjs").includes("cute-mess flirt reworded"), "lock test removed");
});

test("513 Hold On resume label names the passage, not scene 256; 255 stays skipped", () => {
  const flags = { act8_s216_done: true, act9_s255_skipped: true };
  for (let n = 217; n <= 254; n++) flags[`${n >= 256 ? "act10" : "act9"}_s${pad(n)}_done`] = true;
  const save = mk(flags, 0);
  const active = L.activeStoryScene(save);
  assert.equal(active?.node, "act9_hold_on_1", "first unfinished is Hold On passage");
  assert.equal(active?.label, "Hold On", "pointer label names Hold On");
  assert.equal(active?.title, "Hold On");
  assert.ok(!/Scene 256/.test(active.label), "not scene 256 title label");
  assert.equal(L.objective(save), "Hold On.", "objective names Hold On");
  assert.ok(save.flags.act9_s255_skipped && !save.flags.act9_s255_done, "255 skipped, never done");
  const done = mk({ ...flags, act9_hold_on_done: true }, 0);
  assert.equal(L.activeStoryScene(done)?.scene, 256, "Hold On done -> 256 resumes");
});

test("514 owed 470: combat math no NaN/Infinity for zero stats, full HP, empty foe lists", () => {
  const base = L.sheet(mk({}, 0));
  const zero = { ...base, cha: 0, per: 0, dex: 0, int: 0, phy: 0, dream: 0, atk: 0, def: 0,
    intAtk: 0, willpower: 0, spd: 0, hit: 0, weavePower: 0, blurCut: 0 };
  const finiteCombat = (c, label) => {
    for (const k of ["php", "pmax", "pde", "pdemax", "pdh", "pdhmax", "ehp", "emax", "fear", "blur", "round"])
      assert.ok(Number.isFinite(c[k]), `${label} ${k} finite (${c[k]})`);
    assert.ok(!c.log.some((l) => /NaN|Infinity/.test(l)), `${label} log clean`);
  };
  for (const act of ["strike", "focus", "guard", "weave", "stone", "soul"]) {
    const c0 = { ...L.startCombat(mk({}, 0), "mirror"), php: 200, pmax: 200, pde: 21, pdemax: 21 };
    finiteCombat(L.actCombat(c0, act, zero, 1).combat, `zero-stats ${act}`);
    finiteCombat(L.actCombat(c0, act, base, 0).combat, `full-HP ${act}`);
  }
  // Empty foe list: cleared floor has no engaged foes; grid acts stay finite.
  const run = { ...DUN.emptyRun("factory", "none", 6), hp: 200, de: 20, moves: 3 };
  const cleared = DUN.floorOf(run).ents.filter((e) => e.kind === "enemy" || e.kind === "boss").map((e) => e.id);
  const save = { ...mk({}, 0), scene: "dungeon", dreamRun: { ...run, cleared }, bag: [{ id: "food", qty: 1 }], stones: 1 };
  assert.equal(DUN.engaged(save), false, "empty foe list: nobody engaged");
  for (const act of ["guard", "food", "stone"]) {
    const r = DUN.gridAct(save, act, L.gridStats(save));
    assert.ok(Number.isFinite(r.save.dreamRun.hp) && Number.isFinite(r.save.dreamRun.de), `empty-foes ${act} finite`);
    assert.ok(!/NaN|Infinity/.test(r.banner ?? ""), `empty-foes ${act} banner clean`);
  }
  assert.ok(Object.values(zero).every((v) => typeof v !== "number" || Number.isFinite(v)), "zero sheet finite");
});

test("514 owed 471: Guard and item use cannot push HP/DE below 0 or above max", () => {
  const base = L.sheet(mk({}, 0));
  // Guard at full HP/DE, then enemy turn: HP/DE stay in bounds.
  const full = { ...L.startCombat(mk({}, 0), "mirror"), php: 200, pmax: 200, pde: 21, pdemax: 21, pdh: 12, pdhmax: 12 };
  let c = L.actCombat(full, "guard", base, 0).combat;
  assert.ok(c.php >= 0 && c.php <= c.pmax && c.pde >= 0 && c.pde <= c.pdemax, "guard full bounds");
  assert.ok(c.pdh <= c.pdhmax, "guard heat capped");
  // Guard at 1 HP / 0 DE: never below 0.
  const low = { ...full, php: 1, pde: 0, pdh: 0 };
  c = L.actCombat(low, "guard", base, 0).combat;
  assert.ok(c.php >= 0 && c.pde >= 0, "guard low bounds");
  // Stone (item) at full HP does not overheal; at low HP caps at max.
  c = L.actCombat(full, "stone", base, 1).combat;
  assert.ok(c.php <= c.pmax, "stone no overheal");
  c = L.actCombat({ ...full, php: 199 }, "stone", base, 1).combat;
  assert.ok(c.php <= c.pmax && c.php >= 0, "stone caps at max");
  // Grid items at full / empty bounds.
  const run = { ...DUN.emptyRun("factory", "none", 6), hp: 200, de: 20, moves: 3 };
  const cleared = DUN.floorOf(run).ents.filter((e) => e.kind === "enemy" || e.kind === "boss").map((e) => e.id);
  const mkRun = (hp, de) => ({ ...mk({}, 0), scene: "dungeon",
    dreamRun: { ...run, cleared, hp, de }, bag: [{ id: "food", qty: 2 }], stones: 2, dreamStones: 2 });
  for (const [hp, de] of [[200, 20], [1, 0], [199, 19]]) {
    for (const act of ["food", "stone", "dreamstone", "guard"]) {
      const r = DUN.gridAct(mkRun(hp, de), act, L.gridStats(mkRun(hp, de)));
      assert.ok(r.save.dreamRun.hp >= 0 && r.save.dreamRun.hp <= 200, `${act} hp bounds from ${hp}`);
      assert.ok(r.save.dreamRun.de >= 0 && r.save.dreamRun.de <= 21, `${act} de bounds from ${de}`);
    }
  }
});

test("515 coverage record: batch6 slice-4 461-469/472-479 cited; gaps are 470/471 only (now covered above)", () => {
  // Existing behavioral coverage (GM341-357 etc.), cited by file + test name:
  const record = {
    461: ["scripts/batch5-tasks341-360.test.mjs", "GM341 lock releases"],
    462: ["scripts/batch5-tasks341-360.test.mjs", "GM342 fixed turn order"],
    463: ["scripts/batch5-tasks341-360.test.mjs", "GM343 status durations"],
    464: ["scripts/batch5-tasks341-360.test.mjs", "GM344 Factory F4"],
    465: ["scripts/batch5-tasks341-360.test.mjs", "GM345 brokenFoes"],
    466: ["scripts/batch5-tasks341-360.test.mjs", "GM346/BT350 defeat never writes"],
    467: ["scripts/dec19-locks.test.mjs", "round"],
    468: ["scripts/dec19-locks.test.mjs", "Weaving"],
    469: ["scripts/dec19-locks.test.mjs", "Mirror"],
    472: ["scripts/batch5-tasks341-360.test.mjs", "GM349 Dreamstone exit"],
    473: ["scripts/batch5-tasks341-360.test.mjs", "GM356 every BGM/SFX"],
    474: ["scripts/batch5-tasks341-360.test.mjs", "GM357 Conversation Log + Phone"],
    475: ["scripts/batch5-tasks341-360.test.mjs", "GM354 text scale"],
    476: ["scripts/batch7-tasks461-480.test.mjs", "bug462"],
    477: ["scripts/batch5-tasks341-360.test.mjs", "GM355 gamepad"],
    478: ["scripts/batch5-tasks341-360.test.mjs", "GM351 Pause order"],
    479: ["scripts/batch6-tasks441-460.test.mjs", "That moment isn't available yet."],
  };
  const missing = [];
  for (const [n, [file, needle]] of Object.entries(record)) {
    if (!existsSync(new URL("../" + file, import.meta.url)) || !read(file).includes(needle)) missing.push(n);
  }
  assert.deepEqual(missing, [], `515 uncited items: ${missing.join(",")}`);
  // 470/471 had no dedicated behavioral test; added in this file (514).
  const self = read("scripts/story-batch6-slice1.test.mjs");
  assert.ok(self.includes("owed 470") && self.includes("owed 471"), "470/471 gap closed here");
});

test("517 gift-met timing: first met scene per woman recorded; no gift before meeting", () => {
  const firstMetScene = {};
  for (const who of WOMEN) {
    const scenes = Object.entries(JN.SCENE_WHO)
      .filter(([n, owners]) => owners.includes(who) && ![48, 67].includes(Number(n)))
      .map(([n]) => Number(n)).sort((a, b) => a - b);
    firstMetScene[who] = scenes[0];
    // Fresh: unmet, gift refused. After completing her first owned scene: met.
    const fresh = mk({}, 0, { money: 500 });
    fresh.tally = { ...fresh.tally, firstMet: [] };
    assert.equal(G.hasMetWoman(fresh, who), false, `${who} unmet fresh`);
    assert.equal(G.canGiveGift(fresh, who, G.giftsFor(who)[0].id).ok, false, `${who} gift refused pre-meeting`);
    const after = mk({ [`act2_s${pad(scenes[0])}_done`]: true }, 0, { money: 500 });
    after.tally = { ...after.tally, firstMet: [] };
    assert.equal(G.hasMetWoman(after, who), true, `${who} met after scene ${scenes[0]}`);
  }
  // Recorded first-met scenes (report only; each is an in-person owned
  // scene, so no gift can reach her before that meeting completes).
  assert.deepEqual(firstMetScene, { riley: 65, amber: 50, lily: 66, anya: 52, jess: 60, sarah: 64, olivia: 95 });
  // Holds: catalogue $25-$150 variety, +5, 1/woman/5days.
  assert.ok(G.GIFTS.length >= 7 && G.GIFTS.every((g) => g.price >= 25 && g.price <= 150), "gifts $25-150");
  assert.equal(G.GIFT_AFFINITY, 5); assert.equal(G.GIFT_COOLDOWN_DAYS, 5);
});

test("518 turn-away banner sweep: every gate banner approved or empty/system, never invented", () => {
  const gates = [["anya_room", "anya", {}], ["riley_home", "riley", {}],
    ...Object.entries(HOME).map(([n, who]) => [`${who}_home`, who, flagsBefore(Number(n))]),
    ...[192, 193, 195, 197, 201, 205, 208, 214].map((n) => [`act8_s${pad(n)}`, null, flagsBefore(n)])];
  for (const [node, who, flags] of gates) {
    resetStore(mk(flags, 0));
    useGame.getState().openTalk(node);
    const st = useGame.getState();
    assert.ok(!INVENTED.test(st.banner ?? ""), `${node} banner not invented: ${st.banner}`);
    assert.ok(!st.log.some((e) => INVENTED.test(e.text ?? "")), `${node} log not invented`);
    if (node === "act8_s214") assert.equal(st.banner, LOC.LOC_STRINGS.LOC_S214_LILY_TURNAWAY_02);
    if (node === "act8_s205") assert.ok(st.banner.includes(LOC.LOC_STRINGS.LOC_S205_OLIVIA_TURNAWAY_01));
    if (who) assert.ok(st.save.flags[`${who}_home_turnaway`] || st.mode === "play", `${node} resolved`);
  }
});

test("519/520 holds + docs accuracy: thresholds, parks, WCD-2780, 89/90, pending untouched, build tag", () => {
  assert.equal(BUILD_TAG, "rc38-story501-520");
  assert.ok(read("README.md").includes("rc38-story501-520"), "README tag");
  assert.match(read("docs/RELEASE_NOTES.md"), /Current build tag: `rc38-story501-520`/);
  assert.equal(PACKS.PARKS_SAMPLE_ON, false, "PARKS_SAMPLE_ON=false");
  const endingsData = read("src/game/endings.data.ts");
  assert.match(endingsData, /minAffinityAll: 320/, "TRUE >= +320 unchanged");
  assert.match(endingsData, /BANDS = \{ good: 290, bad: -150 \}/, "Good >= +290 / Bad <= -150 unchanged");
  const assets = read("src/game/storefront-assets.ts") + read("docs/story-review-queue.md");
  assert.match(assets, /WCD-2780/, "WCD-2780 still recorded held");
  const pending = read("docs/pending-gabriel-decisions.md");
  assert.match(pending, /Dreamstones heal \+16 vs currency-only/, "pending decisions untouched");
  // Scenes 89/90 stay wired.
  const reach = read("scripts/reachability-report.mjs");
  assert.ok(!/GAP[^\n]*\b89\b/.test(reach.split("GAP_SCENES")[1]?.split("]")[0] ?? ""), "89 not GAP");
  // rc32 docs carry corrected clean-box counts, not the old claim.
  const notes = read("docs/RELEASE_NOTES.md");
  assert.match(notes, /642 pass \/ 4 skip \/ 1 fail/, "rc32 corrected counts");
  assert.ok(!notes.includes("647 pass / 0 skip / 0 fail"), "old rc32 claim gone");
  assert.match(notes, /cute mess/, "Lily 26 revert noted");
});
