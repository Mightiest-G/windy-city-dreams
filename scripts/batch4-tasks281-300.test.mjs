// GM 281-300 + bug281-286: gate prereqs, speaker pins, Act VIII 191-216
// verbatim wiring, sequential triggers, journal/bonds, Act IX entry after
// 216 (legacy re-entry bridge), conversation-log headers, save round-trip,
// manifest/GAP/release readiness.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.Audio = class { constructor() { this.volume = 1; this.loop = false; this.paused = true; } play() { return Promise.resolve(); } pause() {} };
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden: false, addEventListener() {} };
const M = await import("./midarc-prose.mjs");
const A57 = await import("../src/game/act5-7.gen.ts");
const A8 = await import("../src/game/act8.gen.ts");
const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts");
const SC = await import("../src/game/scenes.ts");
const JN = await import("../src/game/journal-notes.ts");
const SLOTS = await import("../src/game/save-slots.ts");
const CL = await import("../src/game/conversation-log.ts");
const SP = await import("../src/game/scene-places.ts"); // GM310-317 trigger places
const { BUILD_TAG } = await import("../src/game/build.ts");
const RC = await import("./release-check.mjs");
const mk = (flags = {}) => ({ ...C.freshSave(), started: true, day: 6, slot: "afternoon", flags });
const pad = (n) => String(n).padStart(3, "0");
const live = (scene, save, id) => L.interacts(scene).find((i) => i.id === id)?.when(save);
const WIRED = A8.ACT8_SCENES.map((s) => s.scene);
const ORDER = [191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216]; // rc51: 209 split in

test("bug281-282/284-286 gate prereqs: 138 turn-away, 167, 135, 94, 85", () => {
  // 281: turn-away path needs 133; pass path (137) unchanged.
  assert.equal(live("laundry", mk({ lily_home_turnaway: true, lily_home_done: true }), "act5-s138"), false);
  assert.equal(live("laundry", mk({ lily_home_turnaway: true, lily_home_done: true, act5_s133_done: true }), "act5-s138"), true);
  assert.equal(live("laundry", mk({ act5_s137_done: true }), "act5-s138"), true);
  // 282: 167 needs Jess pass AND 165.
  assert.equal(live("track", mk({ jess_home_played: true }), "act6-s167"), false);
  assert.equal(live("track", mk({ act6_s165_done: true }), "act6-s167"), false);
  assert.equal(live("track", mk({ jess_home_played: true, act6_s165_done: true }), "act6-s167"), true);
  assert.equal(live("track", mk({ jess_home_done: true, act6_s165_done: true }), "act6-s167"), true, "legacy pass");
  assert.equal(live("track", mk({ jess_home_done: true, jess_home_turnaway: true, act6_s165_done: true }), "act6-s167"), false);
  // 284: 135 needs Lily pass AND 133.
  assert.equal(live("laundry", mk({ lily_home_played: true }), "act5-s135"), false);
  assert.equal(live("laundry", mk({ lily_home_played: true, act5_s133_done: true }), "act5-s135"), true);
  assert.equal(live("laundry", mk({ lily_home_done: true, act5_s133_done: true }), "act5-s135"), true, "legacy pass");
  // 285: 94 needs Sarah pass AND 92.
  assert.equal(live("wells", mk({ sarah_home_played: true }), "act3-s094"), false);
  assert.equal(live("wells", mk({ sarah_home_played: true, act3_s092_done: true }), "act3-s094"), true);
  assert.equal(live("wells", mk({ sarah_home_done: true, act3_s092_done: true }), "act3-s094"), true, "legacy pass");
  // 286: 85 needs 84 AND 82.
  assert.equal(live("argyle", mk({ act3_s084_done: true }), "act3-s085"), false);
  assert.equal(live("argyle", mk({ act3_s082_done: true }), "act3-s085"), false);
  assert.equal(live("argyle", mk({ act3_s082_done: true, act3_s084_done: true }), "act3-s085"), true);
  assert.equal(live("argyle", mk({ act3_s082_done: true, act3_s084_done: true, act3_s085_done: true }), "act3-s085"), false);
});

test("bug283 speaker pins in regenerated act5-7 chains", () => {
  const pins = {
    139: { 5456: "Alexa" }, 142: { 5600: "Lily" },
    145: { 5654: "Amber", 5657: "Amber", 5660: "Amber" },
    155: { 6113: "Riley", 6119: "Riley" },
    156: { 5723: "Amber", 5726: "Alex", 5759: "Amber" },
    157: { 5792: "Riley", 5804: "Riley" },
    176: { 6689: "Sarah" }, 179: { 6791: "Alexa" }, // rc51: L6791 sits in split scene 179
  };
  for (const [scene, byLine] of Object.entries(pins)) {
    const s = A57.ACT57_SCENES.find((x) => x.scene === Number(scene));
    for (const [srcLine, speaker] of Object.entries(byLine)) {
      assert.equal(s.lines.find((l) => l.srcLine === Number(srcLine))?.speaker, speaker,
        `scene ${scene} L${srcLine}`);
      assert.equal(M.rowsForScene(Number(scene)).find((l) => l.srcLine === Number(srcLine))?.speaker, speaker);
    }
  }
});

test("281-291 Act VIII wired verbatim, mapping, covers/GAP, no dup srcLines vs act5-7", () => {
  assert.deepEqual(WIRED, ORDER);
  const seen = new Set(A57.ACT57_SCENES.flatMap((s) => s.lines.map((l) => l.srcLine)));
  for (const s of A8.ACT8_SCENES) {
    M.assertVerbatim(s.scene, s.lines);
    assert.equal(s.nodeId, `act8_s${pad(s.scene)}`);
    assert.equal(s.terminalFlag, `act8_s${pad(s.scene)}_done`);
    assert.ok(C.LINES[s.nodeId], s.nodeId + " in LINES");
    assert.equal(SC.GROK_SCENES[s.nodeId], s.scene);
    assert.equal(SC.grokScene(`${s.nodeId}_2`), s.scene, "chain variants resolve");
    assert.equal(SLOTS.storySceneIndex(mk({ [s.terminalFlag]: true })), s.scene);
    for (const l of s.lines) { assert.ok(!seen.has(l.srcLine), `dup srcLine ${l.srcLine}`); seen.add(l.srcLine); }
  }
  // rc51 split: 190 is act7_s190 (act5-7), 209 is its own Act VIII node.
  assert.equal(C.LINES.act8_s190, undefined);
  assert.ok(C.LINES.act7_s190, "190 own node");
  assert.ok(C.LINES.act8_s209, "209 split node exists");
  assert.equal(SC.GROK_SCENES.act8_s209, 209, "209 split mapped");
  assert.deepEqual(A8.ACT8_SCENES.find((s) => s.scene === 208).covers, [208]);
  const covered = A8.ACT8_SCENES.flatMap((s) => s.covers);
  assert.deepEqual([...covered].sort((a, b) => a - b),
    Array.from({ length: 216 - 191 + 1 }, (_, i) => 191 + i));
  // 192 scene-number order data, 204 two ranges, 205/206 ranges.
  assert.deepEqual(A8.ACT8_SCENES.find((s) => s.scene === 192).proseRanges, [[7579, 7588]]);
  assert.deepEqual(A8.ACT8_SCENES.find((s) => s.scene === 204).proseRanges, [[7771, 7786], [7792, 7834]]);
  assert.deepEqual(A8.ACT8_SCENES.find((s) => s.scene === 205).proseRanges, [[7840, 7873]]);
  assert.deepEqual(A8.ACT8_SCENES.find((s) => s.scene === 206).proseRanges, [[7876, 7882]]);
  // Act VIII speaker audit spot pins.
  const sp = (scene, srcLine) => A8.ACT8_SCENES.find((s) => s.scene === scene)
    .lines.find((l) => l.srcLine === srcLine)?.speaker;
  assert.equal(sp(194, 7211), "Riley"); assert.equal(sp(195, 7292), "Alex");
  assert.equal(sp(199, 7388), "Man"); assert.equal(sp(201, 7421), "Alexa");
  assert.equal(sp(202, 7481), "Alex"); assert.equal(sp(204, 7807), "Alex");
  assert.equal(sp(204, 7825), "Riley"); assert.equal(sp(206, 7876), "Olivia");
  assert.equal(sp(207, 7894), "Olivia"); assert.equal(sp(211, 7942), "Amber");
  assert.equal(sp(211, 7963), "Anya"); assert.equal(sp(214, 8020), "Alex");
});

test("281-291 chains walk to terminal Continue + done flag only (no wheel/affinity)", () => {
  const lines = A8.buildAct8Lines();
  assert.equal(Object.keys(lines).length, A8.ACT8_SCENES.reduce((a, s) => a + s.lines.length, 0));
  for (const s of A8.ACT8_SCENES) {
    let id = s.nodeId, steps = 0;
    while (lines[id].next) { id = lines[id].next; steps++; assert.ok(steps < 60); assert.equal(lines[id].wheel, undefined); }
    assert.deepEqual(lines[id].choices, [{ label: "Continue", effects: [{ op: "flag", id: s.terminalFlag }] }]);
  }
});

test("297 mandatory chain 191-216 reachable sequentially, then 217; Olivia 206 after 205", () => {
  const flags = {};
  assert.equal(live("basement", mk(flags), "act8-s191"), false, "191 waits for 190");
  flags.act7_s189_done = true;
  assert.equal(live("basement", mk(flags), "act8-s191"), false, "189 alone does not open 191 (rc51 split)");
  flags.act7_s190_done = true;
  for (const n of ORDER) {
    const id = `act8-s${pad(n)}`;
    assert.equal(live(SP.triggerScene(n), mk({ ...flags }), id), true, `${id} live in order`);
    // The next scene is not live early (sequential, no skipping).
    const next = ORDER[ORDER.indexOf(n) + 1];
    if (next) assert.equal(live(SP.triggerScene(next), mk({ ...flags }), `act8-s${pad(next)}`), false, `${next} not early`);
    flags[`act8_s${pad(n)}_done`] = true;
    assert.equal(live(SP.triggerScene(n), mk({ ...flags }), id), false, `${id} closes when done`);
  }
  assert.equal(live("basement", mk(flags), "act9-entry"), true, "217 after 216");
  // Documented order details: 192 after 191, 209 after 208, 210 after 209
  // (rc51 split; an Anya 208 turn-away skips 209-211 instead).
  assert.equal(live("city", mk({ act8_s191_done: true }), "act8-s192"), true);
  assert.equal(live("argyle", mk({ act8_s208_done: true }), "act8-s209"), true);
  assert.equal(live("theater", mk({ act8_s208_done: true }), "act8-s210"), false, "210 waits for 209");
  assert.equal(live("theater", mk({ act8_s209_done: true }), "act8-s210"), true);
  assert.equal(live("theater", mk({ act8_s207_done: true }), "act8-s210"), false);
});

test("292 Act IX entry: 216 done, legacy re-entry bridge, no new-save skip", () => {
  const entry = (flags) => live("basement", mk(flags), "act9-entry");
  assert.equal(entry({}), false);
  assert.equal(entry({ jess_home_done: true, jess_home_played: true }), false);
  assert.equal(entry({ act7_s189_done: true }), false, "189 alone must play Act VIII");
  assert.equal(entry({ act7_s189_done: true, act8_s191_done: true }), false, "started VIII must finish 216");
  assert.equal(entry({ act8_s216_done: true }), true);
  assert.equal(entry({ act8_s216_done: true, act9_s217_done: true }), false, "not after 217");
  // Legacy bridge: pre-wiring save already in Act IX may re-enter 217.
  assert.equal(entry({ act7_s189_done: true, act9_s218_done: true }), true, "legacy re-entry");
  assert.equal(entry({ act7_s189_done: true, act9_s218_done: true, act9_s217_done: true }), false);
  assert.equal(entry({ act9_s218_done: true }), true, "BT343 legacy started resumes without 189/216");
});

test("293/294/300 manifest wired column, journal/bonds/actTitle, split list (rc51)", () => {
  const manifest = readFileSync(new URL("../docs/act3-8-manifest.md", import.meta.url), "utf8");
  assert.match(manifest, /GDD act ranges differ.*discrepancy flagged, not resolved/s);
  for (const n of ORDER) assert.match(manifest, new RegExp(`^\\| ${n} \\|[^|]+\\| (yes|no) \\| yes \\|`, "m"), `${n} wired`);
  const GAP = [102, 104, 106, 107, 108, 109, 111, 112, 117, 118, 119, 127, 151, 154, 161, 163, 164, 171, 172, 179, 183, 186, 188, 190, 209];
  for (const n of GAP) {
    assert.match(manifest, new RegExp(`^\\| ${n} \\|[^|]+\\| (yes|no) \\| yes \\|`, "m"), `${n} split wired (rc51)`);
    assert.ok(JN.JOURNAL_NOTE_SCENES.includes(n), `${n} journal note scope (rc51)`);
  }
  const save = mk({ act8_s192_done: true, act8_s194_done: true, act8_s205_done: true, act8_s208_done: true, act8_s216_done: true });
  assert.deepEqual(JN.sceneNotes(save).map((n) => n.scene), [216, 208, 205, 194, 192]);
  assert.ok(JN.sceneBondHistory(save, "jess").some((x) => x.includes("Scene 192")));
  assert.ok(JN.sceneBondHistory(save, "riley").some((x) => x.includes("Scene 194")));
  assert.ok(JN.sceneBondHistory(save, "olivia").some((x) => x.includes("Scene 205")));
  assert.ok(JN.sceneBondHistory(save, "anya").some((x) => x.includes("Scene 208")));
  assert.ok(JN.sceneBondHistory(save, "lily").some((x) => x.includes("Scene 216")));
  for (const n of [191, 200, 207, 212, 213])
    assert.deepEqual(JN.sceneNotes(mk({ [`act8_s${pad(n)}_done`]: true }))[0].who, [], `${n} no bond owner`);
  assert.equal(JN.sceneResolution(mk({ act8_s191_done: true }), 191), "done");
  assert.equal(L.actTitle(mk({ act7_s190_done: true })), "Act VIII");
  assert.equal(L.actTitle(mk({ act8_s191_done: true })), "Act VIII");
  assert.equal(L.actTitle(mk({ act8_s215_done: true })), "Act VIII");
  assert.equal(L.actTitle(mk({ act8_s216_done: true })), "Act IX");
  assert.equal(L.actTitle(mk({ act9_s217_done: true })), "Act IX");
  const queue = readFileSync(new URL("../docs/story-review-queue.md", import.meta.url), "utf8");
  for (const needle of ["Scene 192 prose placement", "L7499-L7576", "L7627-L7765",
    "Olivia 205/206 turn-away pending", "208/209 GAP", "193/194", "195/196",
    "197-200", "201/202", "210/211", "212/213", "215/216", "GM292 Act IX entry"])
    assert.ok(queue.includes(needle), `review queue logs ${needle}`);
});

test("295 conversation-log headers for Act VIII; phone stays out (L8)", () => {
  assert.match(CL.sceneHeader({ scene: 192, place: "basement" }), /^Scene 192 · Act 8 · Street · /);
  assert.match(CL.sceneHeader({ scene: 216, place: "basement" }), /^Scene 216 · Act 8 · /);
  assert.equal(CL.canOpenLog("dialogue"), true);
  assert.equal(CL.canOpenLog("phone"), false);
});

test("296 save round-trip mid-Act-VIII-chain: node flags, journal, slot header", () => {
  const flags = { act7_s189_done: true };
  for (const n of ORDER.filter((x) => x <= 204)) flags[`act8_s${pad(n)}_done`] = true;
  const save = { ...mk(flags), scene: "basement", journal: [{ id: "x", title: "T", body: "B" }] };
  const revived = L.normalizeSave(JSON.parse(JSON.stringify(save)));
  for (const [k, v] of Object.entries(flags)) assert.equal(revived.flags[k], v, k);
  assert.deepEqual(revived.journal, save.journal);
  assert.equal(SLOTS.storySceneIndex(revived), 204);
  assert.equal(live("edgewater", revived, "act8-s205"), true, "continue at 205 after reload");
  assert.equal(live("cafe", revived, "act8-s204"), false);
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) };
  const rec = SLOTS.writeSlot(1, revived, { storage, now: new Date("2026-12-26T12:00:00Z") });
  assert.equal(rec.sceneIndex, 204);
  const back = SLOTS.readSlot(1, storage);
  assert.equal(back.state, "used");
  assert.equal(back.record.save.flags.act8_s204_done, true);
  assert.match(SLOTS.slotHeader(back.record), /Scene 204\/293/);
});

test("298/299 release-check steps, build tag, release notes GAP list", () => {
  assert.deepEqual(RC.RELEASE_STEPS.map((s) => s.name),
    ["typecheck", "check:auth", "npm test", "build (cloudflare_pages)", "publish smoke", "Anya BT", "Riley BT", "lock regression"]);
  assert.deepEqual(RC.outputStats(".output-does-not-exist"),
    { bytes: 0, glbs: 0, mp3s: 0, wavs: 0, oggs: 0, audio: 0, exists: false }); // BT347
  assert.equal(BUILD_TAG, "rc51-sigma-gap25");
  const notes = readFileSync(new URL("../docs/batch2-release-notes.md", import.meta.url), "utf8");
  assert.ok(notes.includes("rc24-tasks321-340"));
  assert.ok(notes.includes("89, 90, 151, 154, 171, 172, 179, 183,"));
  assert.ok(notes.includes("186, 188, 190, 209"));
});
