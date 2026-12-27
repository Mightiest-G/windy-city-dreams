// GM batch 5 slice 4 (361-380) E2E simulations, updated for Gabriel's
// 2026-12-26 approvals (docs/gabriel-approvals-20261226.md): 368 Hold On
// prose wired, 373 GAP approximate splits documented, 376 ADAPTED LOC_S205
// displayed, 378 owner decisions decided. Plus scene 65 pass chain,
// epilogues, legacy strip, generous finish-by, gifts, check:auth restore.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync, existsSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
register("./ts-loader.mjs", import.meta.url);
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
globalThis.Audio = class { constructor() { this.volume = 1; this.loop = false; this.paused = true; } play() { return Promise.resolve(); } pause() {} };
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden: false, addEventListener() {}, documentElement: { style: {}, dataset: {} } };
const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts");
const SC = await import("../src/game/scenes.ts");
const E = await import("../src/game/endings.ts");
const D = await import("../src/game/endings.data.ts");
const G = await import("../src/game/gifts.ts");
const PACKS = await import("../src/game/story-packs.ts");
const N = await import("../src/game/act9-10-nodes.ts");
const LOC = await import("../src/game/story-loc.gen.ts");
const REACH = await import("./reachability-report.mjs");
const { BUILD_TAG } = await import("../src/game/build.ts");
const { useGame } = await import("../src/game/store.ts");
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const pad = (n) => String(n).padStart(3, "0");
const WOMEN = ["riley", "amber", "lily", "anya", "jess", "sarah", "olivia"];
const mk = (flags = {}, aff = 100, extra = {}) => ({ ...C.freshSave(), started: true, day: 6, slot: "afternoon", flags: { clock6: true, ...flags },
  affinity: Object.fromEntries(WOMEN.map((w) => [w, typeof aff === "object" ? (aff[w] ?? 100) : aff])), ...extra });
const GAP = REACH.GAP_SCENES;
const HOME = { 83: "amber", 93: "sarah", 134: "lily", 166: "jess" };
const SEQ = Array.from({ length: 216 - 78 + 1 }, (_, i) => 78 + i); // rc51 GAP-25 split: all wired
const SCENE_IDS = ["bronzeville", "basement", "store", "theater", "laundry", "cafe", "argyle", "track", "wells", "edgewater", "crossroads", "factory", "city", "train", "dungeon"];
const triggerId = (n) => HOME[n] ? `${HOME[n]}-home` : `act${n <= 100 ? 3 : n <= 119 ? 4 : n <= 164 ? 5 : n <= 172 ? 6 : n <= 190 ? 7 : 8}-s${pad(n)}`;
const findTrigger = (n) => SCENE_IDS.flatMap((scene) => L.interacts(scene).filter((i) => i.id === triggerId(n)).map((i) => ({ scene, ...i })))[0];
const doneFlag = (n) => HOME[n] ? `${HOME[n]}_home_done` : `act${n <= 100 ? 3 : n <= 119 ? 4 : n <= 164 ? 5 : n <= 172 ? 6 : n <= 190 ? 7 : 8}_s${pad(n)}_done`;
const resetStore = (save) => useGame.setState({ save, mode: "play", node: null, popup: null, toast: null, postWheel: null, banner: null, log: [], logOpen: false, ending: null, results: null, phaseInputLocked: false });
function walkDialogue(branchLabel = null, stopScene = null) {
  const visited = [];
  let steps = 0;
  while (steps++ < 3000) {
    const st = useGame.getState();
    if (st.popup) {
      if (!st.popup.ready) { useGame.getState().clearToast(); continue; }
      const opt = st.popup.options.find((o) => o !== "leave") ?? st.popup.options[0];
      useGame.getState().popupChoose(opt); continue;
    }
    if (st.postWheel) { useGame.getState().advanceLine(); continue; }
    if (st.mode !== "dialogue" || !st.node) break;
    // GM406: a chain may cross into the next numbered scene (39->40);
    // stop there so each scene is opened and asserted on its own.
    const gs = SC.grokScene(st.node);
    if (stopScene != null && visited.length && gs != null && gs !== stopScene) break;
    const line = C.resolveLine(st.node, st.save);
    assert.ok(line?.text, `line at ${st.node}`);
    visited.push(st.node);
    if (line.wheel) { useGame.getState().pickFlavor("empathetic"); continue; }
    if (line.choices?.length) {
      const pick = (branchLabel && line.choices.find((c) => c.label === branchLabel))
        ?? line.choices.find((c) => ["Continue", "Stay with it", "Help", "Take the piece", "Back up"].includes(c.label))
        ?? line.choices[0];
      useGame.getState().pickChoice(pick.label);
    } else useGame.getState().advanceLine();
  }
  assert.ok(steps < 3000, "dialogue walk terminates");
  return visited;
}
// GM406: wired Acts I-II entry nodes, played in scene order from newGame().
// Documented unwired 24/35/37 have no entry; scene 65 plays the approved
// riley_home_2..4 pass chain (Gabriel approval 1).
const ACT12_ENTRY = { 1: "computer", 2: "riley_date", 3: "lily_date", 4: "anya_gig", 5: "jess_room",
  6: "riley_wings", 7: "amber_date", 8: "lily_romcom", 9: "anya_lake", 10: "sarah_room",
  11: "riley_rooftop", 12: "amber_dinner", 13: "lily_visit", 14: "anya_art", 15: "jess_5k",
  16: "riley_wrigley", 17: "amber_testing", 18: "lily_lockout", 19: "lily_inside", 20: "anya_sound",
  21: "jess_hills", 22: "sarah_protest", 23: "riley_vip", 25: "jess_bootcamp", 26: "lily_sink",
  27: "sarah_reform", 28: "amber_pressure", 29: "anya_mic", 30: "olivia_call", 31: "riley_helipad",
  32: "riley_heli", 33: "riley_landing", 34: "riley_car", 36: "jess_hill", 38: "alexa_intro",
  42: "mirror_gate", 50: "amber_lookbook", 52: "anya_room", 57: "amber_failed", 60: "jess_door",
  64: "sarah_flyers", 65: "riley_home", 66: "lily_bench", 67: "olivia_criticism" };
for (let n = 39; n <= 77; n++) ACT12_ENTRY[n] ??= `act2_s${pad(n)}`;
function happyPath(branch) {
  mem.clear(); useGame.getState().newGame();
  assert.equal(useGame.getState().save.started, true, "361 New Game");
  // GM406: play Acts I-II from the new-game save (no act2_s077_done preset).
  // Affinity is topped to the same +340 ending-threshold setup the Act III
  // walk always used, so gate scenes (6, 65) play their pass path; every
  // flag below is earned by playing the scene, none are preset.
  const fresh = useGame.getState().save;
  assert.ok(!fresh.flags.act2_s077_done, "406 no Act II preset");
  useGame.setState({ save: { ...fresh, affinity: Object.fromEntries(WOMEN.map((w) => [w, 340])) } });
  const played12 = [];
  for (let n = 1; n <= 77; n++) {
    if ([24, 35, 37].includes(n)) {
      assert.equal(ACT12_ENTRY[n], undefined, `406 scene ${n} documented unwired`);
      continue;
    }
    const entry = ACT12_ENTRY[n];
    assert.ok(entry && C.LINES[entry], `406 scene ${n} entry ${entry}`);
    useGame.setState({ mode: "play", node: null, popup: null, postWheel: null, banner: null });
    useGame.getState().openTalk(entry);
    assert.equal(useGame.getState().mode, "dialogue", `406 scene ${n} opens (${entry}): ${useGame.getState().banner}`);
    const nodes = walkDialogue(null, n);
    assert.ok(nodes.includes(entry), `406 scene ${n} played ${entry}`);
    if (n === 65) for (const id of ["riley_home_2", "riley_home_3", "riley_home_4"])
      assert.ok(nodes.includes(id), `406 scene 65 pass chain ${id}`);
    // 1/38/42 are intro/combat gates with no <entry>_done flag (documented).
    if (![1, 38, 42].includes(n))
      assert.ok(useGame.getState().save.flags[`${entry}_done`], `406 scene ${n} done flag`);
    played12.push(n);
  }
  assert.deepEqual(played12, Array.from({ length: 77 }, (_, i) => i + 1).filter((n) => ![24, 35, 37].includes(n)), "406 wired 1-77 played");
  let save = useGame.getState().save;
  assert.ok(save.flags.act2_s077_done, "406 Act II earned, not preset");
  // Restore the +340 floor for the TRUE-threshold Act III-X walk.
  save = { ...save, day: 6, slot: "afternoon",
    affinity: Object.fromEntries(WOMEN.map((w) => [w, Math.max(340, save.affinity[w])])) };
  const visitedScenes = [];
  for (const n of SEQ) {
    const hit = findTrigger(n);
    assert.ok(hit?.when(save), `361 scene ${n} trigger live`);
    resetStore({ ...save, scene: hit.scene });
    useGame.getState().openTalk(hit.node);
    walkDialogue();
    save = useGame.getState().save;
    assert.ok(save.flags[doneFlag(n)], `361 scene ${n} done`);
    visitedScenes.push(n);
  }
  // Acts IX-X chain from the Act IX entry.
  resetStore({ ...save, scene: "basement" });
  useGame.getState().openTalk("act9_s217");
  const nodes = walkDialogue(branch);
  save = useGame.getState().save;
  return { save, visitedScenes, nodes, ending: useGame.getState().ending };
}

test("406/361/367 E2E happy path Acts I-X from newGame, Let her go reaches playEnding + ending seen", () => {
  const { save, visitedScenes, ending } = happyPath("Let her go");
  assert.deepEqual(visitedScenes, SEQ);
  assert.ok(save.flags.act10_s293_done, "finale done");
  assert.ok(ending, "ending card shown");
  assert.equal(ending.ending25, "TRUE", "all +340 + Let her go = TRUE");
  assert.equal(save.flags.ending_seen_TRUE, true, "367 ending marked seen");
  assert.deepEqual(ending.epilogue.map((s) => s.scene), [288, 289, 290, 291, 292, 293]);
});

test("368 E2E Hold on: approved prose plays, 255 skipped, playEnding, valid end not loss", () => {
  const { save, nodes, ending } = happyPath("Hold on");
  for (const id of ["act9_hold_on_1", "act9_hold_on_2", "act9_hold_on_3", "act9_hold_on_4", "act9_hold_on_5"])
    assert.ok(nodes.includes(id), `368 ${id} visited`);
  assert.ok(!nodes.includes("act9_s255"), "255 prose skipped on Hold on");
  assert.ok(save.flags.act9_s255_skipped && save.flags.act9_hold_on_done);
  assert.ok(save.flags.TRUE_LOCKED && save.flags.ALEXA_EMBER);
  assert.ok(ending && ending.validEndNotLoss, "368 ending card, not a loss");
  assert.notEqual(ending.ending25, "TRUE");
  assert.equal(N.ACT9_10_REVIEW.holdOnProseGap, false);
});

test("362-365 turn-away paths reach documented next scene", () => {
  const cases = [[83, "amber", 84], [93, "sarah", 95], [134, "lily", 138], [166, "jess", 173]];
  for (const [gate, who, next] of cases) {
    const flags = { act2_s077_done: true };
    for (const n of SEQ.filter((x) => x < gate)) {
      flags[doneFlag(n)] = true;
      if (HOME[n]) flags[`${HOME[n]}_home_played`] = true;
    }
    const save = mk(flags, { [who]: 0 });
    resetStore(save);
    useGame.getState().openTalk(`${who}_home`);
    const st = useGame.getState();
    assert.ok(st.save.flags[`${who}_home_turnaway`], `${gate} turn-away recorded`);
    assert.equal(L.activeStoryScene(st.save)?.scene, next, `${gate} turn-away -> ${next}`);
    if (gate === 93) assert.equal(findTrigger(94).when(st.save), false, "363 scene 94 skipped");
    if (gate === 134) {
      for (const n of [135, 136, 137]) assert.equal(findTrigger(n).when(st.save), false, `364 scene ${n} skipped`);
      const bridge = Object.keys(C.LINES).filter((id) => id.startsWith("act5_s138"))
        .map((id) => C.resolveLine(id, st.save)?.text);
      assert.ok(bridge.includes(LOC.loc("LOC_S138_LILY_BRIDGE_01")), "364 approved bridge line in 138 chain");
    }
    if (gate === 166) for (const n of [167, 168, 169, 170]) assert.equal(findTrigger(n).when(st.save), false, `365 scene ${n} skipped`);
  }
});

test("366 all four home gates played through openTalk still reaches scene 217 (story-batch6 507)", () => {
  // Played, not preset: each home gate is opened at low affinity through
  // the store; intervening non-gate scenes are marked done between gates.
  let save = mk({ act2_s077_done: true }, 0);
  const skips = { 83: [], 93: [94], 134: [135, 136, 137], 166: [167, 168, 169, 170] };
  for (const n of SEQ) {
    if (HOME[n]) {
      assert.ok(!save.flags[`${HOME[n]}_home_turnaway`], `${n} turn-away not preset`);
      resetStore(save);
      useGame.getState().openTalk(`${HOME[n]}_home`);
      const st = useGame.getState();
      assert.equal(st.mode, "play", `${n} turn-away does not enter dialogue`);
      assert.ok(st.save.flags[`${HOME[n]}_home_turnaway`], `${n} turn-away recorded`);
      assert.ok(st.save.flags[`${HOME[n]}_home_done`], `${n} home resolved`);
      save = st.save;
      for (const s of skips[n]) assert.equal(findTrigger(s).when(save), false, `${s} skipped after ${n}`);
    } else {
      save = { ...save, flags: { ...save.flags, [doneFlag(n)]: true } };
    }
  }
  save = L.normalizeSave(save);
  assert.equal(L.activeStoryScene(save)?.scene, 217, "366 Act IX entry live");
  resetStore({ ...save, scene: "basement" });
  useGame.getState().openTalk("act9_s217");
  assert.equal(useGame.getState().mode, "dialogue");
  assert.equal(useGame.getState().node, "act9_s217");
});

test("369 playEnding before finale shows card without marking seen; epilogues for all endings", () => {
  const save = mk({}, { riley: 300 });
  resetStore(save);
  useGame.getState().playEnding();
  const st = useGame.getState();
  assert.ok(st.ending, "card shown pre-finale");
  assert.equal(st.save.flags.ending_seen_TRUE, undefined);
  assert.ok(!Object.keys(st.save.flags).some((f) => f.startsWith("ending_seen_")), "369 nothing marked seen");
  // Epilogues: 21 per-woman + SIGMA/LONER/LOSER short, TRUE canon finale.
  assert.equal(Object.keys(E.EPILOGUES).length, 24);
  for (const row of D.ENDINGS_25.filter((r) => r.id !== "TRUE")) {
    assert.ok(E.EPILOGUES[row.id]?.length > 80, `${row.id} epilogue`);
    const card = E.endingCard({ id: row.kind === "perWoman" ? "PER_WOMAN" : row.id, ending25: row.id, woman: row.woman, band: row.band, refused: false }, mk({}, 0));
    assert.equal(card.gap, null, `${row.id} no GAP`);
    assert.equal(card.epilogue[0].lines[0], E.EPILOGUES[row.id]);
  }
});

test("370/371 named legacy fixtures load, turn-aways permanent, no soft-lock (story-batch6 508)", () => {
  const through = (upto) => {
    const flags = { act2_s077_done: true };
    for (const n of SEQ) { if (n > upto) break; flags[doneFlag(n)] = true; if (HOME[n]) flags[`${HOME[n]}_home_played`] = true; }
    return flags;
  };
  const fixtures = {
    // v1 affinity -20..100, pre-ed5cd7d shape.
    "pre-ed5cd7d": mk({ act2_s077_done: true, amber_home_turnaway: true, amber_home_done: true }, 0,
      { version: 1, affinity: { riley: 100, amber: -20, lily: 0, anya: 55, jess: 20, sarah: 20, olivia: 20 } }),
    // *_room_done history + legacy padding, pre-4abe2a1 shape.
    "pre-4abe2a1": mk({ act2_s077_done: true, sarah_home_turnaway: true, sarah_home_done: true,
      anya_room_done: true, jess_room_done: true, sarah_room_done: true, olivia_room_done: true,
      amber_return: true, lily_return: true, olivia_room: true }, 0),
    // rc24 collapsed chain: only the group's first scene finished.
    "rc24-collapsed-chains": mk({ ...through(100), act4_s101_done: true }, 0),
    // Everything through Act VII, Act VIII not started.
    "pre-Act-VIII": mk({ ...through(190), lily_home_turnaway: true, jess_home_turnaway: true }, 0),
  };
  for (const [name, fixture] of Object.entries(fixtures)) {
    const loaded = L.normalizeSave(fixture);
    assert.ok(L.activeStoryScene(loaded), `${name}: activeStoryScene non-null (no soft-lock)`);
    assert.equal(loaded.flags.amber_return, undefined, `${name}: legacy padding stripped`);
    assert.equal(loaded.flags.lily_return, undefined, `${name}: legacy padding stripped`);
    assert.equal(loaded.flags.olivia_room, undefined, `${name}: legacy padding stripped`);
  }
  const v1 = L.normalizeSave(fixtures["pre-ed5cd7d"]);
  assert.equal(v1.version, 2, "pre-ed5cd7d migrates to v2");
  assert.ok(Object.values(v1.affinity).every((v) => Number.isFinite(v) && v >= -500 && v <= 500), "v1 affinity in v2 range");
  assert.ok(v1.flags.amber_home_turnaway, "pre-ed5cd7d turn-away permanent");
  const room = L.normalizeSave(fixtures["pre-4abe2a1"]);
  assert.ok(room.flags.sarah_home_turnaway && room.flags.olivia_room_done, "pre-4abe2a1 history kept");
  assert.equal(C.activeStory("amber", room), null);
  assert.equal(C.activeStory("olivia", room), null);
  const rc24 = L.normalizeSave(fixtures["rc24-collapsed-chains"]);
  assert.ok(!rc24.flags.act4_s101_done, "rc24 partial chain replays (done cleared)");
  assert.equal(L.activeStoryScene(rc24)?.scene, 101, "rc24 replay is the chain scene");
  const pre8 = L.normalizeSave(fixtures["pre-Act-VIII"]);
  assert.ok(pre8.flags.lily_home_turnaway && pre8.flags.jess_home_turnaway, "pre-Act-VIII turn-aways permanent");
  assert.ok(L.activeStoryScene(pre8).scene >= 191, "pre-Act-VIII resumes in Act VIII");
});

test("372/373 reachability report + GAP list with approved approximate splits", () => {
  const rows = REACH.reachabilityRows();
  assert.equal(rows.length, 293);
  const summary = REACH.reachabilitySummary(rows);
  assert.equal(summary.unreachable, 0, JSON.stringify(summary));
  assert.equal(summary.wired, 290); // 89/90 batch7 + 25 rc51 GAP-25 split
  assert.equal(summary.gapCovered + summary.gapUnwired, 0);
  assert.deepEqual(GAP, [], "no GAP scenes remain (rc51 split)");
  for (const n of [102, 104, 106, 107, 108, 109, 111, 112, 117, 118, 119, 127, 151, 154, 161, 163, 164, 171, 172, 179, 183, 186, 188, 190, 209])
    assert.equal(rows.find((r) => r.scene === n).status, "wired", `${n} split scene wired`);
  assert.ok(!GAP.includes(89) && !GAP.includes(90), "89/90 wired, no longer GAP");
  const out = execFileSync("node", ["scripts/reachability-report.mjs"], { encoding: "utf8" });
  assert.ok(out.includes("summary") && out.includes('"total":293'), "372 script prints report");
  assert.ok(read("docs/gabriel-approvals-20261226.md").includes("GAP approximate splits approved"));
});

test("374 direct prose guard: Acts III-VIII lines vs WCD_Story_Prose.txt at srcLine (story-batch6 509)", async (t2) => {
  const prosePath = new URL("../docs/story/WCD_Story_Prose.txt", import.meta.url);
  if (!existsSync(prosePath)) { t2.skip("canon prose held untracked: docs/story/WCD_Story_Prose.txt absent"); return; }
  const prose = readFileSync(prosePath, "utf8").split("\n");
  const norm = (s) => s.replace(/[\u201c\u201d]/g, '"').replace(/[\u2018\u2019]/g, "'").replace(/\u2026/g, "...").replace(/\s+/g, " ").trim();
  const gens = [
    await import("../src/game/act3.gen.ts"), await import("../src/game/act4-5.gen.ts"),
    await import("../src/game/act5-7.gen.ts"), await import("../src/game/act8.gen.ts"),
  ];
  let checked = 0; const mismatches = [];
  for (const gen of gens) {
    const scenes = gen.ACT3_SCENES ?? gen.ACT45_SCENES ?? gen.ACT57_SCENES ?? gen.ACT8_SCENES;
    for (const scene of scenes) for (const line of scene.lines) {
      checked++;
      // Speaker lives in its own field; strip the prose "Name:" /
      // "Name (softly):" label, then curly/ellipsis/whitespace only.
      const src = (prose[line.srcLine - 1] ?? "").replace(/^(?:[^:\n]{1,30}(?:\s*\([^)]*\))?|[\u201c"][^)\n]{1,30}\)):\s+(?=[\u201c"])/, "");
      if (norm(line.text) !== norm(src) && norm(line.text) !== norm(prose[line.srcLine - 1] ?? ""))
        mismatches.push(`${scene.scene} L${line.srcLine}`);
    }
  }
  assert.ok(checked >= 1285, `374 checked ${checked} Act III-VIII lines`);
  assert.deepEqual(mismatches, [], `374 prose mismatches: ${mismatches.slice(0, 10).join(", ")}`);
});

test("375 no-invention guard: Acts III-VIII terminal choices set only flags, no affinity", async () => {
  const gens = [
    await import("../src/game/act3.gen.ts"), await import("../src/game/act4-5.gen.ts"),
    await import("../src/game/act5-7.gen.ts"), await import("../src/game/act8.gen.ts"),
  ];
  for (const gen of gens) {
    const scenes = gen.ACT3_SCENES ?? gen.ACT45_SCENES ?? gen.ACT57_SCENES ?? gen.ACT8_SCENES;
    for (const scene of scenes) {
      const termId = scene.lines.length > 1 ? `${scene.nodeId}_${scene.lines.length}` : scene.nodeId;
      const term = C.LINES[termId];
      if (!term?.choices) continue;
      for (const choice of term.choices)
        for (const e of choice.effects ?? [])
          assert.notEqual(e.op, "affinity", `${termId} terminal has no affinity effect`);
    }
  }
});

test("376 ADAPTED guard updated: Olivia LOC_S205 displayed on 205 turn-away", () => {
  assert.ok(read("src/game/store.ts").includes("LOC_S205_OLIVIA_TURNAWAY_01"));
  const flags = { act2_s077_done: true };
  for (const n of SEQ.filter((x) => x < 205)) { flags[doneFlag(n)] = true; if (HOME[n]) flags[`${HOME[n]}_home_played`] = true; }
  resetStore(mk(flags, { olivia: 0 }));
  useGame.getState().openTalk("act8_s205");
  const st = useGame.getState();
  assert.ok(st.save.flags.olivia_home_turnaway, "205 turn-away recorded");
  assert.ok(st.banner.includes(LOC.loc("LOC_S205_OLIVIA_TURNAWAY_01")), "376 ADAPTED line 01 displayed");
  assert.ok(st.banner.includes(LOC.loc("LOC_S205_OLIVIA_TURNAWAY_02")), "376 ADAPTED line 02 displayed");
  assert.ok(st.banner.includes(LOC.loc("LOC_S205_ALEX_TURNAWAY_03")), "376 ADAPTED Alex line displayed");
  assert.ok(st.log.some((e) => e.text?.includes("Don't look at the boxes")), "376 log carries display text");
});

test("377 lock guard: dec19 locks suite passes inside E2E entry point", () => {
  const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
  const r = spawnSync("node", ["--test", "scripts/dec19-locks.test.mjs"], { encoding: "utf8", env });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout + r.stderr, /fail 0/);
});

test("378 owner decisions updated + thresholds kept + scene65/legacy/finish-by", () => {
  const approvals = read("docs/gabriel-approvals-20261226.md");
  for (const s of ["Scene 65", "Hold On", "Epilogues", "ADAPTED", "GAP approximate splits", "Legacy padding", "Generous finish-by", "Gifts", "Alex shoulder"])
    assert.ok(approvals.includes(s), `approval recorded: ${s}`);
  const pending = read("docs/pending-gabriel-decisions.md");
  assert.ok(pending.includes("Decided 2026-12-26"));
  assert.ok(!pending.includes("strip is\nPENDING USER"));
  assert.equal(D.TRUE_RULE.minAffinityAll, 320);
  assert.deepEqual({ ...D.BANDS }, { good: 290, bad: -150 });
  // Scene 65 pass chain.
  assert.equal(C.LINES.riley_home.choices[0].next, "riley_home_2");
  assert.equal(C.LINES.riley_home_2.next, "riley_home_3");
  assert.equal(C.LINES.riley_home_3.next, "riley_home_4");
  assert.ok(C.LINES.riley_home_4.text.length > 200);
  // Legacy beats deleted + never ready.
  const beatIds = C.THREADS.flatMap((t) => t.beats.map((b) => b.id));
  for (const id of L.LEGACY_STRIPPED_BEATS) assert.ok(!beatIds.includes(id), `${id} beat stripped`);
  // Generous finish-by.
  assert.equal(PACKS.FINISH_BY_GRACE_DAYS, 21);
  assert.equal(PACKS.effectiveFinishBy(12), 33);
  assert.equal(PACKS.expirePackNodes(mk({ anya_lake: true }, 33), 33).flags.anya_lake, true, "still playable on generous deadline");
  assert.ok(PACKS.expirePackNodes(mk({ anya_lake: true }, 34), 34).flags.anya_lake_missed, "expires after grace");
});

test("gifts: catalogue variety/price, per-woman 5-day cooldown, +5, store wiring, normalize-safe", () => {
  assert.ok(G.GIFTS.length >= 12, "catalogue >= 12");
  assert.ok(G.GIFTS.every((g) => g.price >= 25 && g.price <= 150), "prices $25-$150");
  assert.ok(new Set(G.GIFTS.map((g) => g.price)).size >= 8, "price variety");
  for (const w of WOMEN) assert.ok(G.GIFTS.filter((g) => g.likedBy.includes(w)).length >= 2, `${w} has favorites`);
  assert.equal(G.GIFT_AFFINITY, 5);
  assert.equal(G.GIFT_COOLDOWN_DAYS, 5);
  const save = { ...mk({}, 10), day: 10, money: 500, tally: { ...mk({}, 10).tally, firstMet: [...WOMEN] } };
  const r1 = G.giveGift(save, "riley", "camera-strap");
  assert.ok(r1.ok); assert.equal(r1.save.money, 455); assert.equal(r1.save.affinity.riley, 15);
  assert.equal(r1.save.giftLastDay.riley, 10);
  const r2 = G.giveGift(r1.save, "riley", "concert-tickets");
  assert.equal(r2.ok, false, "same woman inside 5 days refused");
  assert.equal(r2.save, r1.save, "refusal leaves save unchanged");
  const r3 = G.giveGift(r1.save, "amber", "fabric-shears");
  assert.ok(r3.ok, "per-woman limit: Amber not locked out by Riley's gift");
  const day15 = { ...r1.save, day: 15 };
  assert.ok(G.giveGift(day15, "riley", "concert-tickets").ok, "day +5 allowed again");
  assert.equal(G.giveGift({ ...save, money: 10 }, "lily", "chocolate-box").ok, false, "cannot afford refused");
  assert.equal(G.giveGift(save, "lily", "nope").ok, false, "unknown gift refused");
  // Store wiring + normalize.
  resetStore({ ...mk({}, 0), day: 3, money: 200, tally: { ...mk({}, 0).tally, firstMet: ["lily"] } });
  useGame.getState().giveGift("lily", "chocolate-box");
  assert.equal(useGame.getState().save.affinity.lily, 5);
  assert.equal(useGame.getState().save.giftLastDay.lily, 3);
  const norm = L.normalizeSave({ ...mk({}, 0), giftLastDay: { riley: 4, bogus: 9, amber: "x" } });
  assert.deepEqual(norm.giftLastDay, { riley: 4 }, "normalize sanitizes cooldown record");
  assert.deepEqual(L.normalizeSave(mk({}, 0)).giftLastDay, {}, "old save = never gifted");
});

test("check:auth restored: app-env plugin + with-app-env exports load", async () => {
  assert.ok(existsSync(new URL("./app-env-plugin.mjs", import.meta.url)));
  const plugin = await import("./app-env-plugin.mjs");
  assert.equal(plugin.APP_ENV_ROUTE, "/__app-env");
  assert.equal(plugin.appEnvPlugin().name, "wcd-app-env");
  const auth = await import("./check-auth-invariant.mjs");
  assert.equal(auth.compareAuthInvariant({ devAuthEnabled: true, buildAuthEnabled: true }).status, "ok");
  assert.equal(auth.compareAuthInvariant({ devAuthEnabled: false, buildAuthEnabled: true }).status, "diverged");
});

test("379 determinism: happy-path simulation twice, identical scene order + flags", () => {
  const a = happyPath("Let her go");
  const b = happyPath("Let her go");
  assert.deepEqual(a.visitedScenes, b.visitedScenes);
  assert.deepEqual(a.nodes, b.nodes);
  assert.deepEqual(Object.keys(a.save.flags).sort(), Object.keys(b.save.flags).sort());
  assert.deepEqual(a.save.affinity, b.save.affinity);
});

test("380 build tag rc51-sigma-gap25", () => {
  assert.equal(BUILD_TAG, "rc51-sigma-gap25");
  assert.ok(read("README.md").includes("rc51-sigma-gap25"));
});
