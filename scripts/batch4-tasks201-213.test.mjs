// GM batch4 slice 1 (201-213) + story-batch3 Phase A 1-4,11 + bug-batch3
// Phase 1 1-10. 212-213 live in scripts/batch4-act3.test.mjs (Act III child).
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
globalThis.Audio = class { constructor() { this.volume = 1; this.loop = false; this.paused = true; } play() { return Promise.resolve(); } pause() {} };
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden: false, addEventListener() {} };
const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts");
const SC = await import("../src/game/scenes.ts");
const SP = await import("../src/game/story-packs.ts");
const DUN = await import("../src/game/dungeon.ts");
const GU = await import("../src/game/grid-ui.ts");
const SET = await import("../src/game/settings.ts");
const SLOTS = await import("../src/game/save-slots.ts");
const { useGame, checkpointAutosave, gridResults } = await import("../src/game/store.ts");
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const mk = (flags = {}, aff = {}) => ({ ...C.freshSave(), started: true, day: 6, slot: "afternoon", flags, affinity: { ...C.freshSave().affinity, ...aff } });
const open = (save, node) => { useGame.setState({ save, mode: "play", node: null, popup: null, toast: null, postWheel: null, banner: null, log: [], logOpen: false, phaseInputLocked: false }); useGame.getState().openTalk(node); return useGame.getState(); };

// ---- 201-203 / story A11: home turn-away flags ----
test("201-203 turn-away: home_played pass-only for all six; anya_room_done only for Anya", () => {
  for (const who of ["amber", "sarah", "lily", "jess", "anya", "riley"]) {
    const save = mk({ [`${who}_home`]: true, [`${who}_room`]: true, [`${who}_date`]: true, [`${who}_home_played`]: true });
    const out = SP.applyGateTurnAwayPermanent(save, who);
    assert.ok(out.flags[`${who}_home_done`], who + " home_done");
    assert.ok(out.flags[`${who}_home_turnaway`], who + " turnaway");
    assert.equal(out.flags[`${who}_home_played`], undefined, who + " home_played unset");
    assert.equal(out.flags[`${who}_home`], undefined, who + " invite cleared");
    if (who === "anya") assert.ok(out.flags.anya_room_done, "anya_room_done set (scene 52 is her only home gate)");
    else assert.equal(out.flags[`${who}_room_done`], undefined, who + " no room_done from later home gate");
  }
});

// ---- story A1-2 / bug 7-8: scene 66 soft-lock ----
const LILY1 = { lily_romcom_done: true, lily_visit_done: true, lily_lockout_done: true, lily_inside_done: true, lily_sink_done: true };
test("A1/A2 scene 66: decline/cold/closed/late-game resolve; never-started holds (pre-241)", () => {
  const bench = (flags) => C.activeStory("lily", mk({ ...LILY1, ...flags })) === "lily_bench";
  assert.ok(!bench({}), "routes never started but startable hold (pre-241)");
  assert.ok(!bench({ riley_cold: true }), "Riley cold — other routes still startable hold");
  assert.ok(!bench({ riley_closed: true }), "Riley closed — other routes still startable hold");
  assert.ok(!bench({ riley_33_left: true }), "Riley left at 33 — other routes still startable hold");
  assert.ok(!bench({ amber_lookbook_missed: true }), "Amber invite declined upstream — other routes still startable hold");
  assert.ok(!bench({ amber_date_missed: true }), "Amber declined at first step — other routes still startable hold");
  assert.ok(!bench({ amber_closed: true }), "Amber closed — other routes still startable hold");
  assert.ok(!bench({ sarah_reform_missed: true }), "Sarah invite declined upstream — other routes still startable hold");
  assert.ok(!bench({ sarah_closed: true }), "Sarah closed — other routes still startable hold");
  assert.ok(bench({ amber_failed_done: true, sarah_flyers_done: true, riley_home_done: true }), "all done");
  assert.ok(bench({ amber_failed_missed: true, sarah_flyers_missed: true, riley_home_missed: true }), "all missed");
  assert.ok(bench({ amber_failed_turnaway: true, sarah_flyers_turnaway: true, riley_home_turnaway: true }), "all turned away");
  assert.ok(!bench({ act2_s077_done: true, amber_home_done: true, sarah_home_done: true }), "pre-321 A6: late-game shortcut removed, 57/64/65 unresolved hold");
  assert.ok(!bench({ act2_s067_done: true }), "pre-321 A6: Act II past-scene shortcut removed");
  // Table: every combination of terminal states for 57/64/65 opens the bench.
  const states = [
    [{ amber_failed_done: true }, { amber_failed_missed: true }, { amber_lookbook_missed: true }, { amber_closed: true }, {}],
    [{ sarah_flyers_done: true }, { sarah_flyers_missed: true }, { sarah_reform_missed: true }, { sarah_closed: true }, {}],
    [{ riley_home_done: true }, { riley_home_missed: true }, { riley_cold: true }, { riley_closed: true }, {}],
  ];
  for (const a of states[0]) for (const s of states[1]) for (const r of states[2]) {
    const flags = { ...a, ...s, ...r };
    const unstarted = [a, s, r].filter((x) => !Object.keys(x).length).length;
    assert.equal(bench(flags), unstarted === 0, JSON.stringify(flags));
  }
  // Reachable pending prerequisites still hold it back.
  assert.ok(!bench({ amber_failed: true }), "57 pending");
  assert.ok(!bench({ sarah_flyers: true }), "64 pending");
  assert.ok(!bench({ riley_home: true }), "65 pending");
  assert.ok(!bench({ amber_lookbook_done: true }), "Amber route in progress, 57 reachable");
  assert.ok(!bench({ sarah_room_done: true }), "Sarah route in progress, 64 reachable");
  assert.ok(!bench({ riley_date_done: true }), "Riley route in progress, 65 reachable");
  // Lily Act I unresolved still holds it.
  assert.notEqual(C.activeStory("lily", mk({ ...LILY1, lily_sink_done: false })), "lily_bench");
});

// ---- story A3-4 / bug 5-6: chocolate behind activeStory ----
test("A3/A4 chocolate: pending Lily story plays first; early offer once; none after bench", () => {
  for (const node of ["lily_romcom", "lily_visit", "lily_lockout", "lily_inside", "lily_sink"]) {
    const flags = { lily_date_done: true, [node]: true };
    assert.equal(C.activeStory("lily", mk(flags)), node, node + " active");
    assert.equal(C.talkNode("lily", mk(flags)), node, node + " before chocolate");
  }
  assert.equal(C.talkNode("lily", mk({ lily_date_done: true })), "lily_chocolate", "early offer after first date");
  assert.notEqual(C.talkNode("lily", mk({ lily_date_done: true, lily_chocolate_done: true })), "lily_chocolate", "once only");
  assert.notEqual(C.talkNode("lily", mk({ ...LILY1, lily_date_done: true, lily_bench_done: true })), "lily_chocolate", "no later chocolate after bench done");
  assert.notEqual(C.talkNode("lily", mk({ ...LILY1, lily_date_done: true, lily_bench_missed: true })), "lily_chocolate", "no later chocolate after bench skipped");
  // Taken early: bench uses the no-chocolate variant, no second beat.
  for (const taken of [true, false]) {
    const line = C.resolveLine("lily_bench", mk({ ...LILY1, lily_chocolate_done: true, lily_chocolate_taken: taken }));
    assert.deepEqual(line.choices.map((c) => c.next), ["lily_bench_wheel"], "bench skips chocolate beat");
  }
  // Early accept/refuse effects land once.
  let st = open(mk({ lily_date_done: true }, { lily: 10 }), "lily_chocolate");
  useGame.getState().pickChoice("Take the piece"); st = useGame.getState();
  assert.equal(st.save.affinity.lily, 15); assert.ok(st.save.flags.lily_chocolate_done && st.save.flags.lily_chocolate_taken);
  st = open(mk({ lily_date_done: true }, { lily: 10 }), "lily_chocolate");
  useGame.getState().pickChoice("I'm okay, thanks"); st = useGame.getState();
  assert.equal(st.save.affinity.lily, 5); assert.ok(st.save.flags.lily_chocolate_done && !st.save.flags.lily_chocolate_taken);
});

// ---- bug 1-4: defeat must not overwrite Autosave; toggle ----
test("bug1-4 defeat exit never writes Autosave; hall end/floor do; toggle off writes nothing", () => {
  const run = { dungeon: "factory", floor: 3, bossDown: false, kills: 1, hp: 1, de: 0, brokenFoes: ["Imp"], log: [] };
  const prev = { ...mk(), scene: "dungeon", dreamRun: run };
  const defeatNext = { ...mk({ dung_factory: false }), scene: "crossroads", dreamRun: null, day: 9 };
  const hallNext = { ...mk({ dung_factory: true }), scene: "crossroads", dreamRun: null, day: 9 };
  const floorNext = { ...mk(), scene: "dungeon", dreamRun: { ...run, floor: 4, brokenFoes: [] } };
  SET.saveSettings(SET.DEFAULT_SETTINGS);
  mem.delete(SLOTS.slotKey("auto"));
  SLOTS.writeSlot("auto", { ...mk(), day: 7 });
  const before = mem.get(SLOTS.slotKey("auto"));
  let r = checkpointAutosave(prev, defeatNext, "You fall through. Half of what you carried is gone.");
  assert.equal(r.saved, false, "defeat not saved");
  assert.equal(mem.get(SLOTS.slotKey("auto")), before, "Autosave untouched by defeat");
  r = checkpointAutosave(prev, defeatNext); // no banner: dung_ flag did not newly set
  assert.equal(r.saved, false); assert.equal(mem.get(SLOTS.slotKey("auto")), before);
  const res = gridResults(prev, defeatNext, "fall", r.saved);
  assert.equal(res.kind, "defeat"); assert.equal(res.checkpointSaved, false);
  r = checkpointAutosave(prev, hallNext, DUN.hallEpilogue("factory"));
  assert.equal(r.saved, true, "hall end saves");
  assert.equal(SLOTS.readSlot("auto").record.save.day, 9);
  r = checkpointAutosave(prev, floorNext);
  assert.equal(r.saved, true, "floor clear saves");
  assert.equal(SLOTS.readSlot("auto").record.save.dreamRun.floor, 4);
  // Toggle off: floor clear and hall end write nothing.
  SET.saveSettings({ ...SET.DEFAULT_SETTINGS, gameplay: { ...SET.DEFAULT_SETTINGS.gameplay, autosave: false } });
  const beforeOff = mem.get(SLOTS.slotKey("auto"));
  assert.equal(checkpointAutosave(prev, floorNext).saved, false, "toggle off floor");
  assert.equal(checkpointAutosave(prev, hallNext, DUN.hallEpilogue("factory")).saved, false, "toggle off hall");
  assert.equal(mem.get(SLOTS.slotKey("auto")), beforeOff, "toggle off writes nothing");
  SET.saveSettings(SET.DEFAULT_SETTINGS);
  // Movement path (world.tsx): defeat is decided before any checkpoint call.
  const world = read("src/game/world.tsx");
  const di = world.indexOf("const defeatedStep"), ci = world.indexOf("checkpointAutosave(st.save, rawStepped.save");
  assert.ok(di >= 0 && ci > di, "world step path gates checkpoint on defeat");
  assert.match(world, /defeatedStep \? \{ save: rawStepped\.save, saved: false \}/);
});

// ---- bug 9-10: brokenFoes reset / old-save empty list ----
test("bug9/10 next floor resets brokenFoes; old save without the field shows []", () => {
  const run0 = DUN.emptyRun("factory", "none", 6);
  const map = DUN.floorOf(run0);
  const stairs = map.ents.find((e) => e.kind === "stairs");
  assert.ok(stairs, "stairs ent");
  const dirs = [{ x: 0, z: -1, f: 0 }, { x: -1, z: 0, f: 1 }, { x: 0, z: 1, f: 2 }, { x: 1, z: 0, f: 3 }];
  const spot = dirs.map((d) => ({ ...d, x: stairs.x - d.x, z: stairs.z - d.z }))
    .find((p) => map.floor[p.z]?.[p.x] && !map.ents.some((e) => e.x === p.x && e.z === p.z && e.kind !== "stairs"));
  assert.ok(spot, "passable tile beside stairs");
  const run = { ...run0, x: spot.x, z: spot.z, facing: spot.f, bossDown: true, kills: 3, moves: 3, hp: 200, de: 20, brokenFoes: ["Gearling", "Imp"] };
  const save = { ...mk(), scene: "dungeon", dreamRun: run };
  const stepped = DUN.stepDream(save, "forward", L.gridStats(save));
  assert.equal(stepped.save.dreamRun.floor, 2, "advanced a floor");
  assert.deepEqual(stepped.save.dreamRun.brokenFoes, [], "brokenFoes reset");
  assert.equal(stepped.save.dreamRun.kills, 0, "kills reset");
  assert.deepEqual(stepped.save.dreamRun.brokenFoes, [], "new floor starts with an empty list");
  const clearPrev = { ...mk(), scene: "dungeon", dreamRun: { dungeon: "factory", floor: 1, bossDown: false, kills: 3, hp: 100, de: 10, brokenFoes: ["Imp"], log: [] } };
  const clearNext = { ...mk(), scene: "dungeon", dreamRun: { dungeon: "factory", floor: 1, bossDown: true, kills: 3, hp: 100, de: 10, log: [] } };
  assert.deepEqual(gridResults(clearPrev, clearNext, "x", true).foesBroken, [], "old-save floor-clear list empty, not stale");
  const hallPrev = { ...mk(), scene: "dungeon", dreamRun: { dungeon: "factory", floor: 5, bossDown: true, kills: 1, hp: 100, de: 10, brokenFoes: ["Real Alex"], log: [] } };
  const hallNext = { ...mk({ dung_factory: true }), scene: "crossroads", dreamRun: null };
  assert.deepEqual(gridResults(hallPrev, hallNext, DUN.hallEpilogue("factory"), true).foesBroken, ["Real Alex"], "hall end keeps final floor list");
});

// ---- 207: full scripted-scene scan ----
test("207 every scripted scene has a non-title node (known-unwired 24/35/37; 65 Gabriel-gated)", () => {
  const scripted = new Map(); // scene -> source
  const add = (n, src) => { if (Number.isInteger(n)) scripted.set(n, src); };
  for (const m of read("docs/story-packs/act1_v4_2b/WCD_Act1_script.v4_2b.md").matchAll(/^## Scene (\d+):/gm)) add(+m[1], "act1 script");
  const j = (p) => JSON.parse(read(p));
  for (const s of j("docs/story-packs/act2_v1_1b/wcd_act2_script.v1_1b.json").scenes) add(s.scene, "act2 script");
  for (const k of Object.keys(j("docs/story-packs/anya_pre52_v3_3/wcd_anya_pre52_script.v3.json").scenes)) add(+k, "anya pack");
  const riley = j("docs/story-packs/riley_pre65_v3/wcd_riley_pre65_script.v3.json");
  for (const s of riley.new_scenes) add(s.scene, "riley pack");
  add(riley.home_gate_65.scene, "riley home gate (Gabriel-gated)");
  for (const s of j("docs/story-packs/muse_story_pack_v1_1/01_missing_first_dates.v1.json").scenes) add(s.scene, "muse 01");
  for (const s of j("docs/story-packs/muse_story_pack_v1_1/04_amber_pre83_cleanup.v1.json").scenes) add(s.scene, "muse 04");
  for (const s of j("docs/story-packs/muse_story_pack_v1_1/05_three_skipped_beats.v1.json").resolution) add(s.scene, "muse 05");
  for (const s of SC.ACT9_10_SCENES) add(s.n ?? s.scene, "act9-10.gen");
  // Excluded with rationale: muse 03 (293 titles, not scripts), six-women audit
  // (audit data), diner-mall (assets), v4.3.3 handoff (gate strings, not scripts).
  assert.ok(scripted.size > 150, `scripted scenes found: ${scripted.size}`);
  const titles = new Map(SC.SCENES.map((r) => [r.n, r.title]));
  const unwired = [];
  for (const [n, src] of [...scripted].sort((a, b) => a[0] - b[0])) {
    const nodes = Object.keys(C.LINES).filter((k) => SC.grokScene(k) === n);
    const ok = nodes.some((k) => { const t = C.LINES[k].text?.trim(); return t && t !== titles.get(n) && t.length > 20; });
    if (!ok) unwired.push(n);
    else assert.ok(ok, `scene ${n} (${src})`);
  }
  // Scenes 24/35/37 have Act I script dialogue but no wired node yet; wiring is
  // story-batch3 Phase E task 78, outside this slice. Any NEW unwired scripted
  // scene fails here. Scene 65 is listed separately as Gabriel-gated.
  assert.ok(unwired.every((n) => [24, 35, 37, 78].includes(n)), `new unwired scripted scenes: ${unwired}`);
  assert.deepEqual(unwired.filter((n) => n !== 78), [24, 35, 37], "known-unwired scripted scenes (78 = Act III wiring in flight)");
  assert.ok(C.LINES.riley_home.text.length > 20 && C.LINES.riley_home.text !== titles.get(65), "65 Gabriel-gated, invite node wired");
});

// ---- 208: enemy-phase pacing gates player input ----
test("208 pacing lock: normal/fast lock, instant/skip/close unlock; store + UI wired", () => {
  assert.equal(GU.enemyPhaseInputLocked("normal", 1, 4, false), true);
  assert.equal(GU.enemyPhaseInputLocked("fast", 2, 4, false), true);
  assert.equal(GU.enemyPhaseInputLocked("instant", 0, 4, false), false);
  assert.equal(GU.enemyPhaseInputLocked("normal", 4, 4, false), false, "finished/skip unlocks");
  assert.equal(GU.enemyPhaseInputLocked("normal", 1, 4, true), false, "close unlocks");
  assert.equal(GU.enemyPhaseInputLocked("normal", 0, 1, false), false, "single line never locks");
  // Store gate: gridAct/equip/leaveHall are no-ops while locked.
  const run = { ...DUN.emptyRun("factory", "none", 6), hp: 200, de: 20, moves: 3, pressNo: 5 };
  const save = { ...mk(), scene: "dungeon", dreamRun: run };
  useGame.setState({ save, mode: "play", phaseInputLocked: true, banner: null });
  useGame.getState().gridAct("strike");
  assert.equal(useGame.getState().save, save, "gridAct blocked while pacing");
  useGame.getState().leaveHall();
  assert.equal(useGame.getState().save, save, "leaveHall blocked while pacing");
  useGame.setState({ phaseInputLocked: false });
  useGame.getState().gridAct("guard");
  assert.notEqual(useGame.getState().save, save, "input live again after unlock");
  // UI wiring: buttons disabled, Shift/Enter stay live, movement gated.
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /disabled=\{row\.disabled \|\| phaseLocked\}/);
  assert.match(overlay, /ShiftLeft/); assert.match(overlay, /"Enter"/);
  assert.match(read("src/game/world.tsx"), /st\.phaseInputLocked/);
});

// ---- 209: Act IX entry reachability ----
test("209 Act IX scene 217 reachable after scene 216 (GM292; legacy Act-IX-started bridge), not before/after", () => {
  const live = (flags) => L.interacts("basement").find((i) => i.id === "act9-entry")?.when(mk(flags));
  assert.equal(live({}), false, "not before Jess 166 resolves");
  assert.equal(live({ jess_home_done: true, jess_home_played: true }), false, "not after Jess pass alone");
  assert.equal(live({ jess_home_done: true, jess_home_turnaway: true }), false, "not after Jess turn-away alone");
  assert.equal(live({ act7_s189_done: true }), false, "189 alone no longer opens Act IX (Act VIII first)");
  assert.equal(live({ act8_s216_done: true }), true, "after scene 216");
  assert.equal(live({ act7_s189_done: true, act9_s218_done: true }), true, "legacy re-entry: Act IX already started");
  assert.equal(live({ act8_s216_done: true, act9_s217_done: true }), false, "not after 217 done");
  const st = open(mk({ jess_home_done: true, jess_home_turnaway: true }), "act9_s217");
  assert.equal(st.mode, "dialogue"); assert.equal(st.node, "act9_s217");
});

// ---- 210: save migration ----
test("210 pre-ed5cd7d save: resolved homes stay closed, turn-away permanent, no grandfathering", () => {
  const old = mk({
    amber_home_done: true, sarah_home_done: true, lily_home_done: true, jess_home_done: true,
    amber_room_done: true, sarah_room_done: true, lily_room_done: true, jess_room_done: true,
    jess_home_turnaway: true, amber_home: true, sarah_home: true,
  }, { amber: 12, sarah: 12, lily: 12, jess: 12 });
  const migrated = L.normalizeSave(structuredClone(old));
  const live = (scene, id) => L.interacts(scene).find((i) => i.id === id)?.when(migrated);
  assert.equal(live("cafe", "amber-home"), false, "amber home stays closed");
  assert.equal(live("wells", "sarah-home"), false, "sarah home stays closed");
  assert.equal(live("laundry", "lily-home"), false, "lily home stays closed");
  assert.equal(live("track", "jess-home"), false, "jess home stays closed");
  assert.ok(migrated.flags.jess_home_turnaway, "turn-away permanent");
  assert.equal(migrated.flags.jess_home_played, undefined, "no invented home_played");
  for (const who of ["amber", "sarah", "lily", "jess"])
    assert.equal(migrated.affinity[who], 12, who + " affinity not raised (no grandfathering)");
});
