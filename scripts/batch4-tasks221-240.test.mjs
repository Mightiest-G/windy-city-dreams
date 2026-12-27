// GM batch4 slice 2 (221-240) + scene66 gate + bug-221/223/224 fixes.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
register("./ts-loader.mjs", import.meta.url);
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
globalThis.Audio = class { constructor() { this.volume = 1; this.loop = false; this.paused = true; } play() { return Promise.resolve(); } pause() {} };
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden: false, addEventListener() {} };
const M = await import("./midarc-prose.mjs");
const A = await import("../src/game/act3.gen.ts");
const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts");
const SC = await import("../src/game/scenes.ts");
const JN = await import("../src/game/journal-notes.ts");
const SLOTS = await import("../src/game/save-slots.ts");
const { useGame } = await import("../src/game/store.ts");
const mk = (flags = {}) => ({ ...C.freshSave(), started: true, day: 6, slot: "afternoon", flags });
const WIRED = [78,79,80,81,82,84,85,86,87,88,89,90,91,92,94,95,96,97,98,99,100];
const pad = (n) => String(n).padStart(3, "0");

test("221-233 Act III 85-100 wired verbatim; 89/90 wired batch7 509-511", () => {
  assert.deepEqual(A.ACT3_SCENES.map((s) => s.scene), WIRED);
  for (const s of A.ACT3_SCENES) {
    M.assertVerbatim(s.scene, s.lines);
    assert.equal(s.nodeId, `act3_s${pad(s.scene)}`);
    assert.equal(s.terminalFlag, `act3_s${pad(s.scene)}_done`);
    assert.ok(s.lines.length > 0 && s.lines.every((l) => l.text.trim()), `scene ${s.scene}`);
  }
  assert.ok(C.LINES.act3_s089 && C.LINES.act3_s090, "89/90 nodes wired");
  // 88 stops at its assigned range; 89/90 prose not duplicated into it.
  const s88 = A.ACT3_SCENES.find((s) => s.scene === 88);
  assert.ok(s88.lines.every((l) => l.srcLine <= 3734));
});

test("234/239 GROK_SCENES + storySceneIndex + chains terminal flag only", () => {
  for (const n of WIRED) {
    assert.equal(SC.GROK_SCENES[`act3_s${pad(n)}`], n);
    assert.equal(SLOTS.storySceneIndex(mk({ [`act3_s${pad(n)}_done`]: true })), n);
    let id = `act3_s${pad(n)}`, steps = 0;
    while (C.LINES[id]?.next) { id = C.LINES[id].next; assert.ok(++steps < 60, id); }
    assert.deepEqual(C.LINES[id].choices, [{ label: "Continue", effects: [{ op: "flag", id: `act3_s${pad(n)}_done` }] }]);
  }
  const nums = Object.values(SC.GROK_SCENES);
  assert.equal(new Set(nums.filter((n) => n >= 78 && n <= 100)).size, nums.filter((n) => n >= 78 && n <= 100).length, "no duplicate Act III scene numbers");
});

test("235/240 triggers in story order; 84 needs 82+83; 94 pass-only; 95 after turn-away", () => {
  const live = (scene, flags) => L.interacts(scene).filter((i) => i.when(mk(flags))).map((i) => i.id);
  assert.ok(!live("basement", { amber_home_done: true }).includes("act3-s084"), "bug223: 84 before 82");
  assert.ok(live("basement", { amber_home_done: true, act3_s082_done: true }).includes("act3-s084"));
  assert.ok(live("basement", { amber_home_turnaway: true, act3_s082_done: true }).includes("act3-s084"), "83 turn-away still opens 84");
  assert.ok(live("laundry", { act3_s088_done: true }).includes("act3-s089"), "89 follows 88");
  assert.ok(!live("track", { act3_s088_done: true }).includes("act3-s091"), "91 waits for 89/90");
  assert.ok(live("track", { act3_s088_done: true, act3_s089_done: true, act3_s090_done: true }).includes("act3-s091"), "91 follows 90");
  assert.ok(!live("wells", { act3_s091_done: true }).includes("sarah-home"));
  assert.ok(live("wells", { act3_s092_done: true }).includes("sarah-home"));
  assert.ok(!live("wells", { sarah_home_turnaway: true, sarah_home_done: true }).includes("act3-s094"), "94 skipped on turn-away");
  assert.ok(live("wells", { sarah_home_played: true, act3_s092_done: true }).includes("act3-s094")); // bug285
  assert.ok(live("city", { act3_s092_done: true, sarah_home_turnaway: true }).includes("act3-s095"));
  assert.ok(!live("city", { act3_s092_done: true, sarah_home_played: true }).includes("act3-s095"), "95 waits for 94 on pass path");
  assert.ok(live("basement", { act3_s099_done: true }).includes("act3-s100"));
});

test("236 actTitle III after 77, IV after 100", () => {
  assert.equal(L.actTitle(mk({ act2_s077_done: true })), "Act III");
  assert.equal(L.actTitle(mk({ act3_s099_done: true })), "Act III");
  assert.equal(L.actTitle(mk({ act3_s100_done: true })), "Act IV");
});

test("237-238 journal/bonds reached Act III only", () => {
  const save = mk({ act3_s085_done: true, act3_s100_done: true });
  const notes = JN.sceneNotes(save);
  assert.deepEqual(notes.map((n) => n.scene), [100, 85]);
  assert.ok(JN.sceneBondHistory(save, "anya").some((x) => x.includes("Scene 85")));
  assert.ok(JN.sceneBondHistory(save, "lily").some((x) => x.includes("Scene 100")));
  assert.equal(JN.sceneNotes(mk({})).length, 0);
});

test("scene66 gate: invite flag alone never opens bench before 57/64/65 resolve", () => {
  const LILY1 = { lily_romcom_done: true, lily_visit_done: true, lily_lockout_done: true, lily_inside_done: true, lily_sink_done: true };
  assert.notEqual(C.activeStory("lily", mk({ ...LILY1, lily_bench: true, amber_failed: true })), "lily_bench");
  assert.notEqual(C.activeStory("lily", mk({ ...LILY1, lily_bench: true, sarah_flyers: true })), "lily_bench");
  assert.notEqual(C.activeStory("lily", mk({ ...LILY1, lily_bench: true, riley_home: true })), "lily_bench");
  assert.notEqual(C.activeStory("lily", mk({ ...LILY1, lily_bench: true })), "lily_bench", "never-started startable routes hold (pre-241)");
});

test("bug221 playEnding preview pre-finale marks nothing; after 293 marks seen", () => {
  useGame.setState({ save: mk({}), mode: "play", node: null, ending: null });
  useGame.getState().playEnding();
  assert.ok(useGame.getState().ending, "card previews");
  assert.ok(!Object.keys(useGame.getState().save.flags).some((k) => k.startsWith("ending_seen_")), "nothing marked");
  const fin = mk({ act10_s293_done: true }); fin.tally = { ...fin.tally, firstMet: ["riley","amber","lily","anya","jess","sarah","olivia"] }; fin.affinity = { riley: 300, amber: 0, lily: 0, anya: 0, jess: 0, sarah: 0, olivia: 0 }; useGame.setState({ save: fin, mode: "play", node: null, ending: null });
  useGame.getState().playEnding();
  assert.ok(Object.keys(useGame.getState().save.flags).some((k) => k.startsWith("ending_seen_")), "marked after finale");
});

test("bug224 normalizeSave clears home_played on turn-away, keeps pass", () => {
  const out = L.normalizeSave(mk({ jess_home_turnaway: true, jess_home_played: true, amber_home_played: true, clock6: true }));
  assert.equal(out.flags.jess_home_played, undefined);
  assert.ok(out.flags.amber_home_played);
});
