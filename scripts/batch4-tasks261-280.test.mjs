// GM 261-280: legacy home-pass guard, Act V remainder + Acts VI-VII wiring,
// scene 138 bridge both branches, shared-section GAP chains, nightmare order.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.Audio = class { constructor() { this.volume = 1; this.loop = false; this.paused = true; } play() { return Promise.resolve(); } pause() {} };
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden: false, addEventListener() {} };
const M = await import("./midarc-prose.mjs");
const A = await import("../src/game/act5-7.gen.ts");
const A45 = await import("../src/game/act4-5.gen.ts");
const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts");
const SC = await import("../src/game/scenes.ts");
const JN = await import("../src/game/journal-notes.ts");
const SLOTS = await import("../src/game/save-slots.ts");
const LOC = await import("../src/game/story-loc.gen.ts");
const mk = (flags = {}) => ({ ...C.freshSave(), started: true, day: 6, slot: "afternoon", flags });
const pad = (n) => String(n).padStart(3, "0");
const act = (n) => (n <= 164 ? 5 : n <= 172 ? 6 : 7);
const live = (scene, save, id) => L.interacts(scene).find((i) => i.id === id)?.when(save);
const WIRED = A.ACT57_SCENES.map((s) => s.scene);
const GAP = [151, 154, 161, 163, 164, 171, 172, 179, 183, 186, 188, 190]; // rc51: split, own nodes

test("261 legacy pass: done && !turnaway opens 94/135 without _home_played; migration stamps it", () => {
  // Behavioral guard on un-normalized saves.
  assert.equal(live("wells", mk({ sarah_home_done: true, act3_s092_done: true }), "act3-s094"), true); // bug285: +92
  assert.equal(live("wells", mk({ sarah_home_done: true, sarah_home_turnaway: true, act3_s092_done: true }), "act3-s094"), false);
  assert.equal(live("laundry", mk({ lily_home_done: true, act5_s133_done: true }), "act5-s135"), true); // bug284: +133
  assert.equal(live("laundry", mk({ lily_home_done: true, lily_home_turnaway: true, act5_s133_done: true }), "act5-s135"), false);
  assert.equal(live("laundry", mk({ lily_home_played: true, act5_s133_done: true }), "act5-s135"), true);
  // 95 still waits for 94 on the legacy pass path, opens on turn-away.
  assert.equal(live("city", mk({ act3_s092_done: true, sarah_home_done: true }), "act3-s095"), false);
  assert.equal(live("city", mk({ act3_s092_done: true, sarah_home_turnaway: true }), "act3-s095"), true);
  // Migration: normalizeSave stamps _home_played for legacy passes only.
  const mig = L.normalizeSave(mk({ sarah_home_done: true, lily_home_done: true, jess_home_done: true, clock6: true }));
  assert.equal(mig.flags.sarah_home_played, true);
  assert.equal(mig.flags.lily_home_played, true);
  assert.equal(mig.flags.jess_home_played, true);
  const migT = L.normalizeSave(mk({ sarah_home_done: true, sarah_home_turnaway: true, clock6: true }));
  assert.equal(migT.flags.sarah_home_played, undefined, "turn-away never gains played");
});

test("261-279 wired verbatim, mapping, covers/GAP, no duplicated prose lines", () => {
  assert.deepEqual(WIRED, [...Array.from({length:29},(_,i)=>136+i),165,167,168,169,170,171,172,...Array.from({length:18},(_,i)=>173+i)]); // rc51 split: 136-190 minus 166 gate
  const seen = new Set(A45.ACT45_SCENES.flatMap((s) => s.lines.map((l) => l.srcLine)));
  for (const s of A.ACT57_SCENES) {
    for (const n of s.covers) M.assertVerbatim(n, s.lines.filter((l) => M.rowsForScene(n).some((r) => r.srcLine === l.srcLine)));
    assert.equal(s.nodeId, `act${act(s.scene)}_s${pad(s.scene)}`);
    assert.equal(s.terminalFlag, `act${act(s.scene)}_s${pad(s.scene)}_done`);
    assert.ok(C.LINES[s.nodeId], s.nodeId + " in LINES");
    assert.equal(SC.GROK_SCENES[s.nodeId], s.scene);
    assert.equal(SLOTS.storySceneIndex(mk({ [s.terminalFlag]: true })), s.scene);
    for (const l of s.lines) { assert.ok(!seen.has(l.srcLine), `dup srcLine ${l.srcLine}`); seen.add(l.srcLine); }
  }
  // rc51 GAP-25 split: formerly GAP scenes have their own node/mapping.
  for (const n of GAP) {
    assert.ok(C.LINES[`act${act(n)}_s${pad(n)}`], `${n} split node exists`);
    assert.equal(SC.GROK_SCENES[`act${act(n)}_s${pad(n)}`], n, `${n} split mapped`);
  }
  assert.deepEqual(A.ACT57_SCENES.find((s) => s.scene === 150).covers, [150]);
  assert.deepEqual(A.ACT57_SCENES.find((s) => s.scene === 170).covers, [170]);
  assert.deepEqual(A.ACT57_SCENES.find((s) => s.scene === 189).covers, [189]);
  assert.equal(C.LINES.act6_s166, undefined, "166 is jess_home gate");
  assert.equal(SC.GROK_SCENES.jess_home, 166);
  // Every covered scene 136-190 is accounted for exactly once.
  const covered = A.ACT57_SCENES.flatMap((s) => s.covers);
  assert.deepEqual([...covered].sort((a, b) => a - b),
    Array.from({ length: 190 - 136 + 1 }, (_, i) => 136 + i).filter((n) => n !== 166));
});

test("261-279 chains walk to terminal Continue + done flag only (no wheel/affinity)", () => {
  const lines = A.buildAct57Lines();
  assert.equal(Object.keys(lines).length, A.ACT57_SCENES.reduce((a, s) => a + s.lines.length, 0));
  for (const s of A.ACT57_SCENES) {
    let id = s.nodeId, steps = 0;
    while (lines[id].next) { id = lines[id].next; steps++; assert.ok(steps < 60); assert.equal(lines[id].wheel, undefined); }
    assert.deepEqual(lines[id].choices, [{ label: "Continue", effects: [{ op: "flag", id: s.terminalFlag }] }]);
  }
});

test("261 scene 138 bridge on turn-away, verbatim on pass; both branches reach 138", () => {
  assert.equal(LOC.loc("LOC_S138_LILY_BRIDGE_01"),
    "I know I said I couldn't the other night. I just needed to see you anyway. Being alone is...");
  const s138 = A.ACT57_SCENES.find((s) => s.scene === 138);
  const openIdx = s138.lines.findIndex((l) => l.srcLine === 5246);
  assert.ok(openIdx >= 0);
  const openNode = openIdx === 0 ? s138.nodeId : `${s138.nodeId}_${openIdx + 1}`;
  const pass = C.resolveLine(openNode, mk({ lily_home_played: true }));
  assert.match(pass.text, /I just needed to see you\. Being alone is/);
  const away = C.resolveLine(openNode, mk({ lily_home_turnaway: true, lily_home_done: true }));
  assert.equal(away.text, LOC.loc("LOC_S138_LILY_BRIDGE_01"));
  assert.equal(away.speaker, "Lily");
  assert.ok(!away.text.includes("Being alone is…"), "canon opening does not also play");
  // Triggers: pass path 135 -> 136 -> 137 -> 138; turn-away skips to 138.
  assert.equal(live("laundry", mk({ act5_s135_done: true }), "act5-s136"), true);
  assert.equal(live("laundry", mk({ lily_home_turnaway: true }), "act5-s136"), false);
  assert.equal(live("laundry", mk({ act5_s136_done: true }), "act5-s137"), true);
  assert.equal(live("laundry", mk({ act5_s137_done: true }), "act5-s138"), true);
  assert.equal(live("laundry", mk({ lily_home_turnaway: true, lily_home_done: true, act5_s133_done: true }), "act5-s138"), true); // bug281: +133
  assert.equal(live("laundry", mk({ lily_home_done: true }), "act5-s138"), false, "legacy pass goes through 135-137 first");
  assert.equal(live("laundry", mk({ act5_s138_done: true, lily_home_turnaway: true }), "act5-s138"), false);
});

test("262/265 prose order logged; triggers keep scene-number order", () => {
  const s139 = A.ACT57_SCENES.find((s) => s.scene === 139);
  assert.deepEqual(s139.proseRanges, [[5417, 5441], [5447, 5459]]);
  const src = s139.lines.map((l) => l.srcLine);
  assert.deepEqual(src, [...src].sort((a, b) => a - b), "139 prose order");
  // 156-157 after 155, not before 146.
  assert.equal(live("basement", mk({ act5_s145_done: true }), "act5-s146"), true);
  assert.equal(live("cafe", mk({ act5_s145_done: true }), "act5-s156"), false);
  assert.equal(live("cafe", mk({ act5_s155_done: true }), "act5-s156"), true);
  assert.equal(live("theater", mk({ act5_s156_done: true }), "act5-s157"), true);
  assert.equal(live("basement", mk({ act5_s157_done: true }), "act5-s158"), true);
  const queue = readFileSync(new URL("../docs/story-review-queue.md", import.meta.url), "utf8");
  for (const needle of ["101/102", "103/104", "105-109", "110-112", "116-119", "126/127",
    "Scene 139 prose order", "156-157", "150/151", "153/154", "170-172", "178/179",
    "182/183", "185/186", "187/188", "189/190", "171 and 172", "Story review"])
    assert.ok(queue.includes(needle), `review queue logs ${needle}`);
});

test("273-274 scene 165 separate from Jess 166; 167-172 pass-only; 173 both branches", () => {
  const s165 = A.ACT57_SCENES.find((s) => s.scene === 165);
  assert.deepEqual(s165.proseRanges, [[6326, 6395]]);
  assert.ok(!s165.lines.some((l) => l.srcLine >= 6401), "165 excludes apartment prose");
  assert.ok(!/walking through the park/.test(C.LINES.jess_home.text), "166 excludes park prose");
  assert.equal(live("city", mk({ act5_s162_done: true }), "act6-s165"), false, "165 waits for 163/164 (rc51 split)");
  assert.equal(live("city", mk({ act5_s164_done: true }), "act6-s165"), true, "165 after 164");
  assert.equal(live("track", mk({ lily_home_done: true }), "jess-home"), false, "no direct-after-Lily");
  assert.equal(live("track", mk({ act6_s165_done: true }), "jess-home"), true);
  assert.equal(live("track", mk({ act6_s165_done: true, jess_home_done: true }), "jess-home"), false);
  assert.equal(live("track", mk({ jess_home_played: true, act6_s165_done: true }), "act6-s167"), true); // bug282: +165
  assert.equal(live("track", mk({ jess_home_done: true, act6_s165_done: true }), "act6-s167"), true, "legacy Jess pass");
  assert.equal(live("track", mk({ jess_home_done: true, jess_home_turnaway: true, act6_s165_done: true }), "act6-s167"), false, "turn-away skips 167-172");
  assert.equal(live("cafe", mk({ act6_s170_done: true }), "act7-s173"), false, "173 waits for 171/172 (rc51 split)");
  assert.equal(live("cafe", mk({ act6_s172_done: true }), "act7-s173"), true);
  assert.equal(live("cafe", mk({ act6_s165_done: true, jess_home_turnaway: true }), "act7-s173"), true);
  assert.equal(live("cafe", mk({ jess_home_turnaway: true }), "act7-s173"), false, "173 waits for 165 on legacy turn-away");
});

test("279 nightmare order 178 -> 179 -> 180 -> 181 -> 182 -> 183 -> 184 Lily -> 185 -> 186 -> 187 -> 188 -> 189 -> 190 -> Act IX", () => {
  const order = [[177, "act7-s178"], [178, "act7-s179"], [179, "act7-s180"], [180, "act7-s181"], [181, "act7-s182"],
    [182, "act7-s183"], [183, "act7-s184"], [184, "act7-s185"], [185, "act7-s186"], [186, "act7-s187"], [187, "act7-s188"], [188, "act7-s189"], [189, "act7-s190"]];
  for (const [prev, id] of order) {
    assert.equal(live("crossroads", mk({}), id), false, `${id} not early`);
    assert.equal(live("crossroads", mk({ [`act7_s${pad(prev)}_done`]: true }), id), true, `${id} after ${prev}`);
  }
  const s184 = A.ACT57_SCENES.find((s) => s.scene === 184);
  assert.match(s184.title, /Lily/);
  assert.ok(s184.lines.some((l) => l.speaker === "Lily"));
  assert.equal(live("basement", mk({ jess_home_done: true, jess_home_played: true }), "act9-entry"), false);
  assert.equal(live("basement", mk({ act7_s189_done: true }), "act9-entry"), false, "GM292: Act VIII 191-216 first");
  assert.equal(live("basement", mk({ act8_s216_done: true }), "act9-entry"), true);
  assert.equal(live("basement", mk({ act8_s216_done: true, act9_s217_done: true }), "act9-entry"), false);
});

test("280 journal/bonds/actTitle for Acts V-VII, split scenes included (rc51)", () => {
  const save = mk({ act5_s138_done: true, act5_s150_done: true, act6_s165_done: true, act7_s184_done: true, act7_s189_done: true });
  const notes = JN.sceneNotes(save);
  assert.deepEqual(notes.map((n) => n.scene), [189, 184, 165, 150, 138]);
  assert.ok(JN.sceneBondHistory(save, "lily").some((x) => x.includes("Scene 184")));
  assert.ok(JN.sceneBondHistory(save, "jess").some((x) => x.includes("Scene 165")));
  assert.ok(JN.sceneBondHistory(save, "riley").some((x) => x.includes("Scene 150")));
  for (const n of GAP) assert.ok(JN.JOURNAL_NOTE_SCENES.includes(n), `${n} journal note scope (rc51 split)`);
  assert.equal(L.actTitle(mk({ act5_s164_done: true })), "Act VI");
  assert.equal(L.actTitle(mk({ act6_s165_done: true })), "Act VI");
  assert.equal(L.actTitle(mk({ act6_s172_done: true })), "Act VII");
  assert.equal(L.actTitle(mk({ act7_s173_done: true })), "Act VII");
  assert.equal(L.actTitle(mk({ act7_s190_done: true })), "Act VIII");
  assert.equal(SC.actOf(164), 5); assert.equal(SC.actOf(165), 6);
  assert.equal(SC.actOf(172), 6); assert.equal(SC.actOf(173), 7); assert.equal(SC.actOf(190), 7);
});
