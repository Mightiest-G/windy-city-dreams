// GM 241-260: pre-241 fixes (scene66 hold, speakers, lily gate, journal labels)
// + Act IV 101-119 / Act V 120-133,135 wiring.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
register("./ts-loader.mjs", import.meta.url);
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.Audio = class { constructor() { this.volume = 1; this.loop = false; this.paused = true; } play() { return Promise.resolve(); } pause() {} };
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden: false, addEventListener() {} };
const M = await import("./midarc-prose.mjs");
const A = await import("../src/game/act4-5.gen.ts");
const A3 = await import("../src/game/act3.gen.ts");
const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts");
const SC = await import("../src/game/scenes.ts");
const JN = await import("../src/game/journal-notes.ts");
const SLOTS = await import("../src/game/save-slots.ts");
const mk = (flags = {}) => ({ ...C.freshSave(), started: true, day: 6, slot: "afternoon", flags });
const WIRED = [...Array.from({length:19},(_,i)=>101+i),120,121,122,123,124,125,126,127,128,129,130,131,132,133,135]; // rc51 GAP-25 split: every scene wired
const pad = (n) => String(n).padStart(3, "0");
const live = (scene, save, id) => L.interacts(scene).find((i) => i.id === id)?.when(save);

test("pre241 scene66 holds while 57/64/65 routes unstarted-but-startable", () => {
  const LILY1 = { lily_romcom_done: true, lily_visit_done: true, lily_lockout_done: true, lily_inside_done: true, lily_sink_done: true };
  assert.notEqual(C.activeStory("lily", mk({ ...LILY1 })), "lily_bench", "never-started routes hold");
  assert.notEqual(C.activeStory("lily", mk({ ...LILY1, amber_closed: true, sarah_closed: true })), "lily_bench", "Riley still startable");
  assert.equal(C.activeStory("lily", mk({ ...LILY1, amber_closed: true, sarah_closed: true, riley_cold: true })), "lily_bench", "all routes closed/cold releases");
  assert.equal(C.activeStory("lily", mk({ ...LILY1, amber_failed_done: true, sarah_flyers_done: true, riley_home_done: true })), "lily_bench");
});

test("pre241 speaker labels: scene 87 Alexa/Riley, scene 98 Voice call (A7)", () => {
  const s87 = Object.fromEntries(A3.ACT3_SCENES.find((s) => s.scene === 87).lines.map((l) => [l.srcLine, l.speaker]));
  assert.equal(s87[3671], "Alexa"); assert.equal(s87[3677], "Alexa");
  assert.equal(s87[3698], "Riley"); assert.equal(s87[3701], "Alex");
  const s98 = Object.fromEntries(A3.ACT3_SCENES.find((s) => s.scene === 98).lines.map((l) => [l.srcLine, l.speaker]));
  assert.equal(s98[3968], "Voice");
  // rowsForScene agrees (overrides, not hand-edited gen only)
  assert.equal(M.rowsForScene(87).find((l) => l.srcLine === 3671).speaker, "Alexa");
  assert.equal(M.rowsForScene(98).find((l) => l.srcLine === 3968).speaker, "Voice");
});

test("241-260 Act IV/V wired verbatim, no duplicated prose lines", () => {
  assert.deepEqual(A.ACT45_SCENES.map((s) => s.scene), WIRED);
  const seen = new Set();
  for (const s of A.ACT45_SCENES) {
    for (const n of s.covers) M.assertVerbatim(n, s.lines.filter((l) => M.rowsForScene(n).some((r) => r.srcLine === l.srcLine)));
    const act = s.scene <= 119 ? 4 : 5;
    assert.equal(s.nodeId, `act${act}_s${pad(s.scene)}`);
    assert.equal(s.terminalFlag, `act${act}_s${pad(s.scene)}_done`);
    assert.ok(C.LINES[s.nodeId], s.nodeId + " in LINES");
    assert.equal(SC.GROK_SCENES[s.nodeId], s.scene);
    for (const l of s.lines) { assert.ok(!seen.has(l.srcLine), `dup srcLine ${l.srcLine}`); seen.add(l.srcLine); }
  }
  assert.equal(C.LINES.act5_s134, undefined, "134 is lily_home gate");
  assert.equal(SC.GROK_SCENES.lily_home, 134);
});

test("241-260 chains walk to terminal Continue + done flag only", () => {
  const lines = A.buildAct45Lines();
  assert.equal(Object.keys(lines).length, A.ACT45_SCENES.reduce((a, s) => a + s.lines.length, 0));
  for (const s of A.ACT45_SCENES) {
    let id = s.nodeId, steps = 0;
    while (lines[id].next) { id = lines[id].next; steps++; assert.ok(steps < 60); }
    assert.deepEqual(lines[id].choices, [{ label: "Continue", effects: [{ op: "flag", id: s.terminalFlag }] }]);
  }
});

test("241-260 triggers in story order; lily gate held until 133; 135 pass-only", () => {
  assert.equal(live("crossroads", mk({}), "act4-s101"), false);
  assert.equal(live("crossroads", mk({ act3_s100_done: true }), "act4-s101"), true);
  assert.equal(live("crossroads", mk({ act3_s100_done: true, act4_s101_done: true }), "act4-s102"), true, "102 own trigger (rc51 split)");
  assert.equal(live("crossroads", mk({ act3_s100_done: true, act4_s101_done: true }), "act4-s103"), false, "103 waits for 102");
  assert.equal(live("crossroads", mk({ act4_s101_done: true, act4_s102_done: true }), "act4-s103"), true);
  assert.equal(live("basement", mk({ act4_s116_done: true }), "act5-s120"), false, "120 waits for 117-119 (rc51 split)");
  assert.equal(live("basement", mk({ act4_s119_done: true }), "act5-s120"), true, "120 after 119");
  assert.equal(live("laundry", mk({ act5_s132_done: true }), "act5-s133"), true);
  // Lily home: not during Act III / on sarah resolved / on invite flag alone.
  assert.equal(live("laundry", mk({ sarah_home_done: true }), "lily-home"), false);
  assert.equal(live("laundry", mk({ sarah_home_done: true, lily_home: true }), "lily-home"), false);
  assert.equal(live("laundry", mk({ act5_s133_done: true }), "lily-home"), true);
  assert.equal(live("laundry", mk({ act5_s133_done: true, lily_home_done: true }), "lily-home"), false);
  assert.equal(live("laundry", mk({ lily_home_turnaway: true, lily_home_done: true }), "act5-s135"), false);
  assert.equal(live("laundry", mk({ lily_home_played: true, act5_s133_done: true }), "act5-s135"), true); // bug284
});

test("241-260 journal/bonds/index/actTitle for Act IV/V + Act III labels", () => {
  const save = mk({ act3_s085_done: true, act4_s116_done: true, act5_s121_done: true, act5_s135_done: true });
  const notes = JN.sceneNotes(save);
  assert.deepEqual(notes.map((n) => n.scene), [135, 121, 116, 85]);
  assert.ok(notes.find((n) => n.scene === 85).title.startsWith("Scene 85 — "));
  assert.ok(JN.sceneBondHistory(save, "anya").some((x) => x.includes("Scene 121")));
  assert.ok(JN.sceneBondHistory(save, "lily").some((x) => x.includes("Scene 135")));
  assert.equal(SLOTS.storySceneIndex(save), 135);
  assert.equal(SC.actOf(85), 3); assert.equal(SC.actOf(101), 4); assert.equal(SC.actOf(120), 5);
  assert.equal(L.actTitle(mk({ act3_s100_done: true })), "Act IV");
  assert.equal(L.actTitle(mk({ act4_s116_done: true })), "Act IV", "116 alone no longer covers 119 (rc51 split)");
  assert.equal(L.actTitle(mk({ act4_s119_done: true })), "Act V", "119 ends Act IV");
  assert.equal(L.actTitle(mk({ act5_s133_done: true })), "Act V", "no early Act V jump from lily gate alone");
});
