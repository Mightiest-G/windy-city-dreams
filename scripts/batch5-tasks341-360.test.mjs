// Bug Triage 341-349 (pre-341 blockers from review of ad48b5f) +
// GM batch5 slice 3 tasks 341-360: combat lock/turn order/status/roster,
// Dream Floor brokenFoes/checkpoints, equipment/inventory/Dreamstones,
// Results checkpointSaved, Pause, Save/Load, accessibility, gamepad,
// audio catalog/loops, camera clearance, city-map labels.
// Gabriel-gated items (Gift price, Scene 65, Hold On prose, epilogues,
// Dreamstone heal/exitMidFight, ADAPTED lines, SFX swaps) are asserted
// unchanged, never decided here.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync, readdirSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os"; import { join } from "node:path";
register("./ts-loader.mjs", import.meta.url);
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
const audioInstances = [];
globalThis.Audio = class {
  constructor(src) { this.src = src; this.volume = 1; this.loop = false; this.paused = true; this.playbackRate = 1; audioInstances.push(this); }
  play() { this.paused = false; return Promise.resolve(); }
  pause() { this.paused = true; }
};
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden: false, addEventListener() {}, documentElement: { style: {}, dataset: {} } };
const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts");
const DUN = await import("../src/game/dungeon.ts");
const DR = await import("../src/game/dream.ts");
const GU = await import("../src/game/grid-ui.ts");
const FX = await import("../src/game/status.ts");
const SET = await import("../src/game/settings.ts");
const SLOTS = await import("../src/game/save-slots.ts");
const JN = await import("../src/game/journal-notes.ts");
const CM = await import("../src/game/city-map.ts");
const NB = await import("../src/game/neighborhoods.ts");
const CAM = await import("../src/game/camera.ts");
const GP = await import("../src/game/gamepad-nav.ts");
const AU = await import("../src/game/audio.ts");
const { BUILD_TAG } = await import("../src/game/build.ts");
const { useGame, checkpointAutosave, gridResults } = await import("../src/game/store.ts");
const { outputStats, RELEASE_STEPS } = await import("./release-check.mjs");
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const pad = (n) => String(n).padStart(3, "0");
const mk = (flags = {}, extra = {}) => ({
  ...C.freshSave(), started: true, day: 6, slot: "afternoon",
  flags: { clock6: true, ...flags }, ...extra,
});
const resetStore = (save, extra = {}) => useGame.setState({
  save, mode: "play", node: null, popup: null, toast: null, postWheel: null,
  banner: null, log: [], logOpen: false, phaseInputLocked: false, results: null, ...extra,
});
const act9Through = (n, extra = {}) => {
  const flags = { act8_s216_done: true, ...extra };
  for (let i = 217; i <= n; i++) flags[`${i >= 256 ? "act10" : "act9"}_s${pad(i)}_done`] = true;
  return flags;
};
const resumeIds = (flags) => L.interacts("basement")
  .filter((i) => i.id.startsWith("act9-") && i.when(mk(flags))).map((i) => i.id);
const freshRun = (extra = {}) => ({ ...DUN.emptyRun("factory", "none", 6), hp: 200, de: 20, moves: 3, ...extra });
const calmSave = (runExtra = {}, extra = {}) => {
  const run = freshRun(runExtra);
  const cleared = DUN.floorOf(run).ents
    .filter((e) => e.kind === "enemy" || e.kind === "boss").map((e) => e.id);
  return { ...mk(), scene: "dungeon", dreamRun: { ...run, cleared }, ...extra };
};
const stairsStep = (runExtra = {}) => {
  const run = freshRun({ bossDown: true, kills: 3, ...runExtra });
  const map = DUN.floorOf(run);
  const stairs = map.ents.find((e) => e.kind === "stairs");
  const dirs = [{ x: 0, z: -1, f: 0 }, { x: -1, z: 0, f: 1 }, { x: 0, z: 1, f: 2 }, { x: 1, z: 0, f: 3 }];
  const spot = dirs.map((d) => ({ ...d, x: stairs.x - d.x, z: stairs.z - d.z }))
    .find((p) => map.floor[p.z]?.[p.x] && !map.ents.some((e) => e.x === p.x && e.z === p.z && e.kind !== "stairs"));
  assert.ok(spot, "passable tile beside stairs");
  const save = { ...mk(), scene: "dungeon", dreamRun: { ...run, x: spot.x, z: spot.z, facing: spot.f } };
  return DUN.stepDream(save, "forward", L.gridStats(save));
};

// ---- Bug Triage 341 + rc51 GAP-25 split migration ----
test("BT341 split legacy: partial replays, completion/last/later stamp covered, mid resumes", () => {
  const actOf = (n) => n <= 100 ? 3 : n <= 119 ? 4 : n <= 164 ? 5 : n <= 172 ? 6 : n <= 190 ? 7 : 8;
  const through = (n) => {
    const flags = { amber_home_done: true, sarah_home_done: true, lily_home_done: true, lily_home_played: true, jess_home_done: true, jess_home_played: true };
    for (let i = 78; i <= n; i++) flags[`act${actOf(i)}_s${pad(i)}_done`] = true;
    return flags;
  };
  const groups = [
    [101, 102, 103], [103, 104, 105], [105, 109, 110], [110, 112, 113],
    [116, 119, 120], [126, 127, 128], [160, 161, 162], [162, 164, 165],
  ];
  for (const [chain, last, next] of groups) {
    const done = L.collapsedDoneFlag(chain);
    // Partial legacy (pre-321 group, head done only): replay split scenes.
    const partial = L.normalizeSave(mk({ ...through(chain - 1), [done]: true }));
    assert.equal(partial.flags[done], undefined, `${chain} partial clears head done`);
    assert.equal(L.activeStoryScene(partial)?.scene, chain, `${chain} partial replays`);
    // Post-rc24 finished chain (completion stamp): covered stamped, no replay.
    const finished = L.normalizeSave(mk({ ...through(chain - 1), [done]: true, [L.collapsedCompletionFlag(chain)]: true }));
    assert.ok(finished.flags[done] && finished.flags[L.collapsedDoneFlag(last)], `${chain} completion stamps covered`);
    assert.equal(L.activeStoryScene(finished)?.scene, next, `${chain} completion advances to ${next}`);
    // Legacy save that finished the group's last scene: group stamped.
    const legacyLast = L.normalizeSave(mk({ ...through(chain - 1), [L.collapsedDoneFlag(last)]: true }));
    assert.ok(legacyLast.flags[done], `${chain} legacy last=${last} stamps group`);
    assert.equal(L.activeStoryScene(legacyLast)?.scene, next, `${chain} legacy-last advances`);
    // Later scene done (rc24 save progressed): never replay.
    const progressed = L.normalizeSave(mk({ ...through(chain - 1), [done]: true, [L.collapsedDoneFlag(next)]: true }));
    assert.ok(progressed.flags[done] && progressed.flags[L.collapsedDoneFlag(last)], `${chain} later-done stamps covered`);
  }
  // Mid-group post-split progress resumes at first unfinished scene.
  for (const [chain, mid, resume] of [[105, 107, 106], [116, 118, 117], [162, 163, 164]]) {
    const flags = { ...through(chain), [L.collapsedDoneFlag(mid)]: true };
    if (mid === 163) flags[L.collapsedDoneFlag(164)] = false, delete flags[L.collapsedDoneFlag(164)];
    const s = L.normalizeSave(mk(flags));
    assert.equal(L.activeStoryScene(s)?.scene, resume, `mid ${mid} resumes ${resume}`);
  }
  // Earlier shared chains were already collapsed: 189 done alone is a
  // completion (190 stamped, no nightmare replay), and 208 turn-away
  // resolves 208/209.
  const legacy189 = L.normalizeSave(mk({ ...through(188), act7_s189_done: true }));
  assert.ok(legacy189.flags.act7_s189_done && legacy189.flags.act7_s190_done, "189 stamps 190");
  assert.equal(L.activeStoryScene(legacy189)?.scene, 191, "189 legacy advances to 191");
  const turned = L.normalizeSave(L.applyAct8TurnAway(mk({ ...through(207) }), 208));
  assert.ok(turned.flags.act8_s208_done && turned.flags.act8_s209_skipped, "208 turn-away kept");
  assert.equal(L.activeStoryScene(turned)?.scene, 212, "208 turn-away advances past skips");
});

// ---- Bug Triage 342/343/346: Act IX/X resume ----
test("BT342 Hold On 255 skipped never replays; exactly one resume; Let Her Go unchanged", () => {
  const hold = { act9_s255_skipped: true };
  // Bug448: Hold On prose unfinished resumes act9_hold_on_1, not 256;
  // BT342 preserved: 255 skipped, never replayed.
  assert.deepEqual(resumeIds(act9Through(254, hold)), ["act9-hold-on-resume"], "no 255/256 resume during Hold On prose");
  assert.ok(L.interacts("basement").some((i) => i.id === "act9-hold-on-resume" && i.when(mk(act9Through(254, hold)))), "hold-on resume live");
  assert.equal(L.activeStoryScene(mk(act9Through(254, hold)))?.node, "act9_hold_on_1", "pointer at Hold On, not 255");
  assert.deepEqual(resumeIds(act9Through(254, { ...hold, act9_hold_on_done: true })), ["act9-resume-256"], "Hold On done -> 256");
  assert.deepEqual(resumeIds(act9Through(256, hold)), ["act9-resume-257"], "after 256 done");
  assert.deepEqual(resumeIds(act9Through(270, hold)), ["act9-resume-271"], "after 270 done");
  assert.deepEqual(resumeIds(act9Through(255)), ["act9-resume-256"], "Let Her Go: 255 done -> 256");
  assert.deepEqual(resumeIds(act9Through(254)), ["act9-resume-255"], "no skip: 255 still plays");
});

test("BT343 legacy Act IX/X resume without 189/216; not-started stays blocked; BT346 scene 191 via 190", () => {
  assert.deepEqual(resumeIds({ act9_s217_done: true, act9_s218_done: true }), ["act9-resume-219"], "legacy IX");
  assert.deepEqual(resumeIds({ act10_s260_done: true }).filter((id) => id !== "act9-entry"),
    ["act9-resume-261"], "legacy X resumes at first unfinished after 260");
  assert.deepEqual(resumeIds({ act7_s189_done: true }), [], "189 only blocked");
  assert.deepEqual(resumeIds({}), [], "not started blocked");
  assert.deepEqual(resumeIds({ act8_s216_done: true }), ["act9-entry"], "216 opens entry");
  // BT346 + rc51 split: 191 opens after 190; a legacy 189-chain save
  // stamps 190 in normalizeSave and then opens 191.
  assert.equal(L.activeStoryScene(mk({ act7_s190_done: true }))?.scene, 191, "191 via 190");
  assert.notEqual(L.activeStoryScene(mk({ act7_s189_done: true }))?.scene, 191, "189 alone does not open 191 (rc51)");
  assert.ok(L.normalizeSave(mk({ act7_s189_done: true })).flags.act7_s190_done, "legacy 189 stamps 190");
});

// ---- Bug Triage 344/345: door-open-only-by-story guard + home gates ----
test("BT344 story-open door does not offer unmet resident first meeting (all seven)", () => {
  const cases = [
    ["amber", "cafe", { act2_s077_done: true }, 0.85, -1.55],
    ["sarah", "wells", { act3_s078_done: true }, 0.2, -1.6],
    ["jess", "track", { act3_s079_done: true }, 0.2, -1.6],
    ["anya", "argyle", { act3_s084_done: true, act3_s082_done: true }, 0.2, -1.6],
    ["riley", "theater", { act3_s086_done: true }, 0, -2.2],
    ["lily", "laundry", { act5_s132_done: true }, -1.2, -1.4],
    ["olivia", "edgewater", { act3_s095_done: true }, 0.2, -1.6],
  ];
  for (const [who, scene, flags, x, z] of cases) {
    const save = mk(flags);
    assert.equal(C.talkNode(who, save), `greet_${who}`, `${who} unmet greet would offer first meeting`);
    assert.ok(L.storyTriggerLiveIn(scene, save), `${who} story trigger live in ${scene}`);
    assert.ok(L.residentFirstMeetingBlocked(scene, who, save), `${who} first meeting blocked`);
    const hit = L.nearest(scene, save, x, z);
    assert.notEqual(hit?.node, `greet_${who}`, `${who} prompt is not greet`);
    assert.notEqual(hit?.id, who, `${who} cast prompt suppressed`);
    // Story trigger itself stays reachable inside.
    assert.ok(L.interacts(scene).some((i) => /^act\d-s\d{3}$/.test(i.id) && i.when(save)),
      `${who} story trigger reachable in ${scene}`);
    // No affinity / date / room / gig change from the suppressed prompt:
    // nothing to open, and the save is untouched by nearest().
    assert.equal(save.affinity[who], C.freshSave().affinity[who], `${who} affinity untouched`);
    for (const k of [`${who}_date_done`, `${who}_room_done`, `${who}_gig_done`])
      assert.equal(save.flags[k], undefined, `${who} ${k} unset`);
    // Met resident: guard lifts.
    const met = mk({ ...flags, [`${who}_met`]: true });
    assert.equal(L.residentFirstMeetingBlocked(scene, who, met), false, `${who} met not blocked`);
  }
});

test("BT345 home gates count in storyTriggerLiveIn; doors open; Beverly rank unchanged", () => {
  const cases = [
    ["cafe", { act3_s082_done: true }, ["door-cafe", "door-loft"]],
    ["wells", { act3_s092_done: true }, ["door-wells"]],
    ["laundry", { act5_s133_done: true }, ["door-laundry"]],
    ["track", { act6_s165_done: true }, ["door-track"]],
  ];
  for (const [scene, flags, doors] of cases) {
    const save = mk(flags);
    assert.ok(L.storyTriggerLiveIn(scene, save), `${scene} home gate live`);
    for (const door of doors)
      assert.ok(L.interacts("city").find((i) => i.id === door)?.when(save), `${door} open for home gate`);
    // BT344 guard still applies inside: unmet resident greet suppressed.
    const who = { cafe: "amber", wells: "sarah", laundry: "lily", track: "jess" }[scene];
    assert.ok(L.residentFirstMeetingBlocked(scene, who, save), `${who} greet blocked at home gate`);
  }
  // Beverly rank rule: story live in edgewater (205) opens the non-rank
  // door only; the rank-8 Beverly door stays shut.
  const bev = mk({ act8_s204_done: true });
  assert.ok(L.interacts("city").find((i) => i.id === "door-edgewater")?.when(bev), "edgewater open");
  assert.equal(L.interacts("city").find((i) => i.id === "door-beverly")?.when(bev), false, "beverly rank shut");
  assert.ok(L.interacts("city").find((i) => i.id === "shut-beverly")?.when(bev), "beverly shut prompt");
});

// ---- Bug Triage 347: release-check audio counts + check:auth ----
test("BT347 release-check counts mp3/wav/ogg + glb, fails on any, includes check:auth", () => {
  assert.ok(RELEASE_STEPS.some((s) => s.name === "check:auth" && s.cmd === "npm" && s.args.join(" ") === "run check:auth"),
    "check:auth step");
  const dir = mkdtempSync(join(tmpdir(), "wcd-output-"));
  try {
    mkdirSync(join(dir, "sub"));
    writeFileSync(join(dir, "a.glb"), "1234");
    writeFileSync(join(dir, "sub", "b.MP3"), "12");
    writeFileSync(join(dir, "c.wav"), "1");
    writeFileSync(join(dir, "d.ogg"), "123");
    writeFileSync(join(dir, "e.js"), "12345");
    const st = outputStats(dir);
    assert.deepEqual(
      { glbs: st.glbs, mp3s: st.mp3s, wavs: st.wavs, oggs: st.oggs, audio: st.audio, bytes: st.bytes, exists: st.exists },
      { glbs: 1, mp3s: 1, wavs: 1, oggs: 1, audio: 3, bytes: 15, exists: true });
    assert.deepEqual(outputStats(join(dir, "missing")),
      { bytes: 0, glbs: 0, mp3s: 0, wavs: 0, oggs: 0, audio: 0, exists: false });
  } finally { rmSync(dir, { recursive: true, force: true }); }
  assert.match(read("scripts/release-check.mjs"), /st\.audio !== 0/, "release check fails on audio in .output");
});

// ---- Bug Triage 348/349: journal 217-293 + co-owners ----
test("BT348 journal notes include 217/255(done+skipped)/293; BT349 co-owners 204/210/211", () => {
  for (const n of [217, 255, 293]) assert.ok(JN.JOURNAL_NOTE_SCENES.includes(n), `${n} in journal scenes`);
  assert.deepEqual(JN.sceneNotes(mk({ act9_s217_done: true })).map((n) => [n.scene, n.resolution]), [[217, "done"]]);
  const skipped = JN.sceneNotes(mk({ act9_s255_skipped: true }));
  assert.deepEqual(skipped.map((n) => [n.scene, n.resolution, n.title]), [[255, "skipped", "Scene 255"]],
    "255 skipped note, spoiler-safe title");
  assert.deepEqual(JN.sceneNotes(mk({ act9_s255_done: true })).map((n) => n.resolution), ["done"]);
  assert.deepEqual(JN.sceneNotes(mk({ act10_s293_done: true })).map((n) => n.scene), [293]);
  const notes = JN.sceneNotes(mk({ act8_s204_done: true, act8_s210_done: true, act8_s211_done: true }));
  assert.deepEqual(notes.map((n) => [n.scene, n.who]), [
    [211, ["riley", "anya", "amber"]], [210, ["riley", "anya"]], [204, ["amber", "riley"]],
  ]);
  for (const who of ["amber", "riley"]) assert.ok(JN.sceneBondHistory(mk({ act8_s204_done: true }), who).some((h) => h.includes("Scene 204")), `204 in ${who} bonds`);
  for (const who of ["riley", "anya", "amber"]) assert.ok(JN.sceneBondHistory(mk({ act8_s211_done: true }), who).some((h) => h.includes("Scene 211")), `211 in ${who} bonds`);
});

// ---- GM341: enemy-phase input lock release ----
test("GM341 lock releases normal/fast/instant/Skip/Close and after leaving floor", () => {
  assert.equal(GU.enemyPhaseInputLocked("normal", 1, 4, false), true);
  assert.equal(GU.enemyPhaseInputLocked("fast", 2, 4, false), true);
  assert.equal(GU.enemyPhaseInputLocked("instant", 0, 4, false), false, "instant never locks");
  assert.equal(GU.enemyPhaseInputLocked("normal", 4, 4, false), false, "Skip/finished unlocks");
  assert.equal(GU.enemyPhaseInputLocked("fast", 4, 4, false), false, "fast finished unlocks");
  assert.equal(GU.enemyPhaseInputLocked("normal", 1, 4, true), false, "Close unlocks");
  assert.equal(GU.phaseStepMs("normal"), 900);
  assert.equal(GU.phaseStepMs("fast"), 250);
  assert.equal(GU.phaseStepMs("instant"), 0);
  assert.equal(GU.phaseStepMs("normal", true), 250, "Shift fast-forward");
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /setPhaseShown\(pressLines\.length\); setPhaseInputLocked\(false\); \}\}>Skip/);
  assert.match(overlay, /setPhaseDone\(true\); setPhaseInputLocked\(false\); \}\}>Close/);
  assert.match(overlay, /useEffect\(\(\) => \(\) => setPhaseInputLocked\(false\)/, "unmount unlocks");
  assert.match(read("src/game/world.tsx"), /phaseInputLocked: false,/, "leaving floor by step unlocks");
  // Store behavior at each speed: a paced enemy phase locks, instant does not.
  SET.saveSettings(SET.DEFAULT_SETTINGS);
  for (const [speed, locked] of [["normal", true], ["fast", true], ["instant", false]]) {
    const save = { ...mk(), scene: "dungeon", dreamRun: freshRun() };
    resetStore(save, { settings: { ...SET.DEFAULT_SETTINGS, gameplay: { ...SET.DEFAULT_SETTINGS.gameplay, enemyPhaseSpeed: speed } } });
    useGame.getState().gridAct("guard");
    assert.equal(useGame.getState().phaseInputLocked, locked, `${speed} lock=${locked}`);
    // Skip/Close release through the same setter the buttons call.
    useGame.getState().setPhaseInputLocked(false);
    assert.equal(useGame.getState().phaseInputLocked, false, `${speed} released`);
  }
  // Never stays locked after leaving the floor / title / load.
  const exitSave = { ...calmSave(), dreamStones: 1 };
  resetStore(exitSave);
  useGame.getState().leaveHall();
  assert.equal(useGame.getState().save.scene, "crossroads");
  assert.equal(useGame.getState().phaseInputLocked, false, "leaveHall unlocked");
  resetStore(exitSave, { phaseInputLocked: true });
  useGame.getState().toTitle();
  assert.equal(useGame.getState().phaseInputLocked, false, "toTitle unlocked");
  mem.clear(); SET.saveSettings(SET.DEFAULT_SETTINGS);
  resetStore(mk(), { phaseInputLocked: true });
  assert.ok(useGame.getState().saveToSlot(1));
  useGame.setState({ phaseInputLocked: true });
  assert.ok(useGame.getState().loadFromSlot(1));
  assert.equal(useGame.getState().phaseInputLocked, false, "load unlocked");
});

// ---- GM342: fixed turn order ----
test("GM342 fixed turn order Alex first, enemies list order, SPD never reorders", () => {
  const foes = [
    { id: "slow", name: "Slow", spd: 1 }, { id: "fast", name: "Fast", spd: 99 },
    { id: "mid", name: "Mid", spd: 50, skips: true }, { id: "dead", name: "Dead", spd: 80, dead: true },
  ];
  const order = GU.turnOrder(3, foes, "fast");
  assert.deepEqual(order.chips.map((c) => c.id), ["alex", "slow", "fast", "mid"], "list order, dead dropped");
  assert.deepEqual(order.chips.map((c) => c.n), [1, 2, 3, 4], "no renumbering past dead slot order");
  assert.equal(order.chips[0].label, "1 · Alex");
  assert.ok(order.chips[3].label.includes("(skips)"), "skip shown, chip unmoved");
  assert.match(order.caption, /SPD never reorders/);
  // Reversing SPD values changes nothing.
  const flipped = GU.turnOrder(3, foes.map((f) => ({ ...f, spd: 100 - f.spd })), "alex");
  assert.deepEqual(flipped.chips.map((c) => c.id), order.chips.map((c) => c.id));
});

// ---- GM343: status durations + no persist across floors ----
test("GM343 status durations expire on documented turn; none persist across floors", () => {
  let st = { confusion: 1, defDown: 2, defDownTurns: 1, spdDown: 1, spdDownTurns: 3, curse: 1, disarm: 2 };
  st = FX.tickAlexEndOfTurn(st);
  assert.deepEqual(
    { c: st.confusion, ci: st.confusionImmune, dd: st.defDown, sd: st.spdDown, sdt: st.spdDownTurns, curse: st.curse, disarm: st.disarm },
    { c: 0, ci: true, dd: 0, sd: 1, sdt: 2, curse: 0, disarm: 1 }, "turn 1 expiry");
  st = FX.tickAlexEndOfTurn(FX.tickAlexEndOfTurn(st));
  assert.equal(st.spdDown, 0, "spdDown stacks drop when timer ends");
  assert.equal(st.disarm, 0, "disarm 2 turns expired");
  assert.deepEqual(FX.addDebuff(0, 0), { stacks: 1, turns: 3 }, "debuff shared 3-turn timer");
  assert.deepEqual(FX.addDebuff(5, 3), { stacks: 5, turns: 3 }, "debuff caps");
  // Poison/bleed tick at player-turn start and expire.
  const poisoned = calmSave({ hp: 100, de: 5, poison: 1, bleed: 2 });
  let r = DUN.gridAct(poisoned, "guard", L.gridStats(poisoned));
  assert.equal(r.save.dreamRun.hp, 97, "poison 2 + bleed 1");
  assert.equal(r.save.dreamRun.poison, 0); assert.equal(r.save.dreamRun.bleed, 1);
  r = DUN.gridAct(r.save, "guard", L.gridStats(r.save));
  assert.equal(r.save.dreamRun.bleed, 0, "bleed expired");
  // Next floor: every Alex/foe status cleared.
  const stepped = stairsStep({
    brokenFoes: ["Imp"], status: { confusion: 1, curse: 2, barrier: "x" },
    fear: 2, fearImmune: 1, blur: 1, poison: 2, bleed: 1, webbed: 1, guard: true,
    foeFx: { a: { hot: 2 } }, marks: { shell: true },
  });
  const run = stepped.save.dreamRun;
  assert.equal(run.floor, 2);
  assert.deepEqual(run.status, {}); assert.deepEqual(run.foeFx, {}); assert.deepEqual(run.marks, {});
  assert.deepEqual([run.fear, run.blur, run.poison, run.bleed, run.webbed, run.guard], [0, 0, 0, 0, 0, false]);
});

// ---- GM344: Factory roster ----
test("GM344 Factory F4 three Mirror Selves + F5 Real Alex roster (Dec 19)", () => {
  assert.deepEqual(DR.floorBossIds("factory", 4), ["mirror-self", "mirror-self", "mirror-self"]);
  assert.deepEqual(DR.floorBossIds("factory", 5), ["real-alex"]);
  assert.equal(DR.floorHasMobs("factory", 4), false);
  assert.equal(DR.floorHasMobs("factory", 5), false);
  for (const seed of [1, 42, 123, 999]) {
    const f4 = DUN.genFloor("factory", 4, seed).ents.filter((e) => e.kind === "boss" || e.kind === "enemy");
    assert.deepEqual(f4.map((e) => e.enemyId), [0, 1, 2].map((i) => `dng:factory:4:mirror-self:${i}`), `F4 seed ${seed}`);
    const f5 = DUN.genFloor("factory", 5, seed).ents.filter((e) => e.kind === "boss" || e.kind === "enemy");
    assert.deepEqual(f5.map((e) => e.enemyId), ["dng:factory:5:real-alex:0"], `F5 seed ${seed}`);
  }
});

// ---- GM345: brokenFoes reset / Results only that floor ----
test("GM345 brokenFoes resets next floor; Results lists only that floor's foes", () => {
  const stepped = stairsStep({ brokenFoes: ["Gearling", "Imp"] });
  assert.deepEqual(stepped.save.dreamRun.brokenFoes, [], "reset on next floor");
  const prev = { ...mk(), scene: "dungeon", dreamRun: { dungeon: "factory", floor: 2, bossDown: false, kills: 2, hp: 100, de: 10, brokenFoes: ["Wireling"], log: [] } };
  const next = { ...mk(), scene: "dungeon", dreamRun: { ...prev.dreamRun, bossDown: true, kills: 3, brokenFoes: ["Wireling", "Cog Titan"] } };
  assert.deepEqual(gridResults(prev, next, "x", false).foesBroken, ["Wireling", "Cog Titan"],
    "floor Results: this floor only, no prior-floor names");
  const hallPrev = { ...mk(), scene: "dungeon", dreamRun: { dungeon: "factory", floor: 5, bossDown: true, kills: 1, hp: 100, de: 10, brokenFoes: ["Real Alex"], log: [] } };
  const hallNext = { ...mk({ dung_factory: true }), scene: "crossroads", dreamRun: null };
  assert.deepEqual(gridResults(hallPrev, hallNext, DUN.hallEpilogue("factory"), true).foesBroken, ["Real Alex"]);
});

// ---- GM346 + GM350 + BT350: defeat/checkpoints/checkpointSaved ----
test("GM346/BT350 defeat never writes Autosave; floor/hall checkpoints only when autosave on", () => {
  mem.clear(); SET.saveSettings(SET.DEFAULT_SETTINGS);
  SLOTS.writeSlot("auto", { ...mk(), day: 7 });
  const before = mem.get(SLOTS.slotKey("auto"));
  // Behavioral store defeat: poison finishes Alex on a calm floor.
  const dying = calmSave({ hp: 2, de: 5, poison: 1 }, { dreamStones: 1 });
  resetStore(dying);
  useGame.getState().gridAct("guard");
  const st = useGame.getState();
  assert.equal(st.mode, "results"); assert.equal(st.results.kind, "defeat");
  assert.equal(st.results.checkpointSaved, false, "defeat checkpointSaved false");
  assert.equal(st.save.scene, "basement"); assert.equal(st.save.dreamRun, null);
  assert.equal(mem.get(SLOTS.slotKey("auto")), before, "Autosave untouched by defeat");
  assert.equal(st.phaseInputLocked, false, "defeat unlocks");
  // Guard-removal sensitivity: both transition paths gate on defeat first.
  assert.match(read("src/game/world.tsx"), /defeatedStep \? \{ save: rawStepped\.save, saved: false \}/);
  assert.match(read("src/game/store.ts"), /defeated0 \? \{ save: result\.save, saved: false \}/);
  // Floor/hall checkpoints write only when autosave is on.
  const run = { dungeon: "factory", floor: 3, bossDown: true, kills: 3, hp: 100, de: 10, brokenFoes: [], log: [] };
  const prev = { ...mk(), scene: "dungeon", dreamRun: run };
  const floorNext = { ...mk(), scene: "dungeon", dreamRun: { ...run, floor: 4 } };
  const hallNext = { ...mk({ dung_factory: true }), scene: "crossroads", dreamRun: null, day: 9 };
  const defeatNext = { ...mk(), scene: "basement", dreamRun: null, day: 9 };
  assert.equal(checkpointAutosave(prev, defeatNext, "fall").saved, false, "defeat no checkpoint");
  assert.equal(mem.get(SLOTS.slotKey("auto")), before);
  assert.equal(checkpointAutosave(prev, floorNext).saved, true, "floor checkpoint on");
  assert.equal(SLOTS.readSlot("auto").record.save.dreamRun.floor, 4);
  assert.equal(checkpointAutosave(prev, hallNext, DUN.hallEpilogue("factory")).saved, true, "hall checkpoint on");
  SET.saveSettings({ ...SET.DEFAULT_SETTINGS, gameplay: { ...SET.DEFAULT_SETTINGS.gameplay, autosave: false } });
  const offBefore = mem.get(SLOTS.slotKey("auto"));
  assert.equal(checkpointAutosave(prev, floorNext).saved, false, "floor checkpoint off");
  assert.equal(checkpointAutosave(prev, hallNext, DUN.hallEpilogue("factory")).saved, false, "hall checkpoint off");
  assert.equal(mem.get(SLOTS.slotKey("auto")), offBefore, "autosave off writes nothing");
  SET.saveSettings(SET.DEFAULT_SETTINGS);
});

test("GM350 checkpointSaved reflects actual autosave on floor clear, hall clear, defeat", () => {
  mem.clear(); SET.saveSettings(SET.DEFAULT_SETTINGS);
  const run = { dungeon: "factory", floor: 2, bossDown: false, kills: 2, hp: 100, de: 10, brokenFoes: ["Imp"], log: [] };
  const prev = { ...mk(), scene: "dungeon", dreamRun: run };
  // Floor clear (bossDown, same floor): no checkpoint write yet, so false.
  const clearNext = { ...mk(), scene: "dungeon", dreamRun: { ...run, bossDown: true } };
  let ck = checkpointAutosave(prev, clearNext);
  assert.equal(ck.saved, false, "floor-clear Results precedes the stairs checkpoint");
  assert.equal(gridResults(prev, clearNext, "x", ck.saved).checkpointSaved, false);
  // Hall clear: actual write result, on then off.
  const hallPrev = { ...mk(), scene: "dungeon", dreamRun: { ...run, floor: 5, bossDown: true } };
  const hallNext = { ...mk({ dung_factory: true }), scene: "crossroads", dreamRun: null };
  ck = checkpointAutosave(hallPrev, hallNext, DUN.hallEpilogue("factory"));
  assert.equal(ck.saved, true);
  assert.equal(gridResults(hallPrev, hallNext, DUN.hallEpilogue("factory"), ck.saved).checkpointSaved, true);
  SET.saveSettings({ ...SET.DEFAULT_SETTINGS, gameplay: { ...SET.DEFAULT_SETTINGS.gameplay, autosave: false } });
  ck = checkpointAutosave(hallPrev, hallNext, DUN.hallEpilogue("factory"));
  assert.equal(ck.saved, false);
  assert.equal(gridResults(hallPrev, hallNext, DUN.hallEpilogue("factory"), ck.saved).checkpointSaved, false);
  SET.saveSettings(SET.DEFAULT_SETTINGS);
  // Defeat: always false, even if a caller passes true.
  const defeatNext = { ...mk(), scene: "basement", dreamRun: null };
  assert.equal(gridResults(prev, defeatNext, "fall", true).checkpointSaved, false);
});

// ---- GM347: equipment ----
test("GM347 equip/unequip updates stats and persists through save/load", () => {
  mem.clear(); SET.saveSettings(SET.DEFAULT_SETTINGS);
  const save = { ...mk(), scene: "dungeon", dreamRun: freshRun(), bag: [{ id: "sword", qty: 1 }, { id: "food", qty: 2 }] };
  resetStore(save);
  const baseAtk = L.sheet(save).atk;
  useGame.getState().equip("sword");
  let st = useGame.getState();
  assert.equal(st.save.gear.weapon, "sword");
  assert.equal(L.sheet(st.save).atk, baseAtk + DR.gearById("sword").atk, "atk includes gear");
  assert.deepEqual(st.save.bag, [{ id: "food", qty: 2 }], "sword leaves bag");
  assert.ok(st.saveToSlot ? true : true);
  assert.ok(useGame.getState().saveToSlot(2), "save equipped");
  resetStore(mk());
  assert.ok(useGame.getState().loadFromSlot(2), "load equipped");
  st = useGame.getState();
  assert.equal(st.save.gear.weapon, "sword", "gear persists");
  assert.equal(L.sheet(st.save).atk, baseAtk + DR.gearById("sword").atk, "stats persist");
  useGame.getState().equip("sword"); // unequip
  st = useGame.getState();
  assert.equal(st.save.gear.weapon, null);
  assert.equal(L.sheet(st.save).atk, baseAtk, "atk back to base");
  assert.ok(st.save.bag.some((r) => r.id === "sword" && r.qty === 1), "sword back in bag");
});

// ---- GM348: inventory ----
test("GM348 item use consumes, never below zero, respects full HP/DE", () => {
  const hurt = calmSave({ hp: 100, de: 5 }, { bag: [{ id: "food", qty: 1 }], stones: 1, dreamStones: 1 });
  let r = DUN.gridAct(hurt, "food", L.gridStats(hurt));
  assert.deepEqual(r.save.bag, [], "food consumed");
  assert.equal(r.save.dreamRun.hp, 120, "food +10% max HP");
  assert.equal(r.save.dreamRun.de, 9, "food +15% max DE + turn regen");
  r = DUN.gridAct(r.save, "food", L.gridStats(r.save));
  assert.equal(r.banner, "No dream food."); assert.deepEqual(r.save.bag, [], "never below zero");
  const full = calmSave({ hp: 200, de: 21 }, { bag: [{ id: "food", qty: 1 }], stones: 1, dreamStones: 1 });
  r = DUN.gridAct(full, "food", L.gridStats(full));
  assert.equal(r.banner, DUN.FOOD_FULL_LINE); assert.deepEqual(r.save.bag, [{ id: "food", qty: 1 }], "full food not spent");
  assert.equal(GU.itemRows({ stones: 1, food: 1, dreamStones: 1, hpFull: true, deFull: true, spotted: false })
    .find((x) => x.id === "food").disabled, true, "food row disabled at full HP+DE");
  r = DUN.gridAct(full, "stone", L.gridStats(full));
  assert.equal(r.banner, DUN.STONE_FULL_LINE); assert.equal(r.save.stones, 1, "full-HP stone not spent");
  r = DUN.gridAct(hurt, "stone", L.gridStats(hurt));
  assert.equal(r.save.stones, 0); assert.equal(r.save.dreamRun.hp, 140, "stone +20% max HP");
  r = DUN.gridAct(r.save, "stone", L.gridStats(r.save));
  assert.equal(r.banner, "No waking stone."); assert.equal(r.save.stones, 0, "stones never below zero");
  r = DUN.gridAct(full, "dreamstone", L.gridStats(full));
  assert.equal(r.banner, DUN.DREAMSTONE_FULL_LINE); assert.equal(r.save.dreamStones, 1, "full-HP Dreamstone not spent");
  r = DUN.gridAct(hurt, "dreamstone", L.gridStats(hurt));
  assert.equal(r.save.dreamStones, 0); assert.equal(r.save.dreamRun.hp, 116, "Dreamstone heals 16 (approval 8)");
  r = DUN.gridAct(r.save, "dreamstone", L.gridStats(r.save));
  assert.equal(r.banner, "No Dreamstone."); assert.equal(r.save.dreamStones, 0);
});

// ---- GM349: Dreamstone exit ----
test("GM349 Dreamstone exit refuses while enemy on Alex; pending decision unchanged", () => {
  assert.equal(DR.DREAMSTONE.exitMidFight, false, "exitMidFight still locked off");
  assert.equal(DR.DREAMSTONE_HEAL, 16, "approval 8 heal");
  assert.match(read("docs/gabriel-approvals-20261226.md"), /Dreamstone heal or Dreamage/);
  const run = freshRun();
  const foe = DUN.floorOf(run).ents.find((e) => e.kind === "enemy");
  const onAlex = { ...mk(), scene: "dungeon", dreamStones: 2,
    dreamRun: { ...run, positions: { [foe.id]: { x: run.x, z: run.z } } } };
  assert.ok(DUN.engaged(onAlex)); assert.ok(DUN.exitBlocked(onAlex));
  assert.equal(DUN.useExitStone(onAlex), onAlex, "exit refused, save untouched");
  resetStore(onAlex);
  useGame.getState().leaveHall();
  assert.equal(useGame.getState().save.scene, "dungeon");
  assert.equal(useGame.getState().save.dreamStones, 2, "stone not spent on refused exit");
  assert.match(useGame.getState().banner, /Not while something/);
  const clear = calmSave({}, { dreamStones: 2 });
  assert.equal(DUN.exitBlocked(clear), false);
  const left = DUN.useExitStone(clear);
  assert.equal(left.scene, "crossroads"); assert.equal(left.dreamStones, 1); assert.equal(left.dreamRun, null);
});

// ---- GM351: Pause order ----
test("GM351 Pause order Resume/Save/Load/Settings/Journal/Bonds/Quit + unsaved confirm", () => {
  const overlay = read("src/game/overlay.tsx");
  const pause = overlay.slice(overlay.indexOf("function PausePanel"), overlay.indexOf("export function Overlay"));
  const labels = [">Resume<", ">Save<", ">Load<", ">Settings<", ">Journal<", ">Bonds<", ">Quit to title<"];
  const idx = labels.map((l) => pause.indexOf(l));
  assert.ok(idx.every((i) => i >= 0), `pause labels present ${idx}`);
  assert.deepEqual(idx, [...idx].sort((a, b) => a - b), "pause order");
  assert.match(pause, /dirty && confirmQuitSetting \? setConfirmQuit\(true\) : toTitle\(\)/, "unsaved confirm gate");
  assert.match(pause, /Unsaved progress since/);
  assert.match(pause, />Stay</, "confirm can stay");
});

// ---- GM352/353: Save/Load ----
test("GM352 loading a slot restores scene, flags, affinity, gear, bag exactly", () => {
  mem.clear(); SET.saveSettings(SET.DEFAULT_SETTINGS);
  const save = { ...mk({ act3_s078_done: true, amber_met: true, anya_pre52_build: true, riley_pre65_build: true, act1_v42b_build: true }, {
    scene: "cafe", day: 9, slot: "evening", money: 123,
    affinity: { ...C.freshSave().affinity, amber: 77, riley: -12 },
    gear: { ...DR.emptyGear(), weapon: "sword", head: "cap" },
    bag: [{ id: "food", qty: 3 }, { id: "boots", qty: 1 }],
  }) };
  resetStore(save);
  assert.ok(useGame.getState().saveToSlot(1));
  resetStore(mk({ other: true }, { scene: "basement" }));
  assert.ok(useGame.getState().loadFromSlot(1));
  const loaded = useGame.getState().save;
  assert.equal(loaded.scene, "cafe"); assert.equal(loaded.day, 9); assert.equal(loaded.slot, "evening");
  assert.deepEqual(loaded.flags, save.flags);
  assert.deepEqual(loaded.affinity, save.affinity);
  assert.deepEqual(loaded.gear, save.gear);
  assert.deepEqual(loaded.bag, save.bag);
  assert.equal(loaded.money, 123);
});

test("GM353 corrupt/missing slot rejected without wiping other slots", () => {
  mem.clear(); SET.saveSettings(SET.DEFAULT_SETTINGS);
  resetStore(mk({}, { scene: "cafe", day: 8 }));
  assert.ok(useGame.getState().saveToSlot(1));
  SLOTS.writeSlot("auto", { ...mk(), day: 7 });
  mem.set(SLOTS.slotKey(2), "{corrupt json");
  mem.set(SLOTS.slotKey(3), JSON.stringify({ v: 1, savedAt: "nope", save: {} }));
  assert.equal(SLOTS.readSlot(2).state, "damaged");
  assert.equal(SLOTS.readSlot(3).state, "damaged");
  mem.delete(SLOTS.slotKey(3));
  assert.equal(SLOTS.readSlot(3).state, "empty");
  const beforeSave = useGame.getState().save;
  assert.equal(useGame.getState().loadFromSlot(2), false, "corrupt rejected");
  assert.equal(useGame.getState().loadFromSlot(3), false, "missing rejected");
  assert.equal(useGame.getState().save, beforeSave, "state untouched by rejected loads");
  assert.equal(SLOTS.readSlot(1).state, "used", "slot 1 intact");
  assert.equal(SLOTS.readSlot("auto").state, "used", "autosave intact");
  assert.ok(useGame.getState().loadFromSlot(1), "slot 1 still loads");
  assert.equal(useGame.getState().save.day, 8);
});

// ---- GM354: accessibility ----
test("GM354 text scale + reduce-motion persist; reduce-motion shortens enemy pacing only", () => {
  mem.clear();
  const next = { ...SET.DEFAULT_SETTINGS, textScale: 130, reduceMotion: true };
  SET.saveSettings(next);
  const loaded = SET.loadSettings();
  assert.equal(loaded.textScale, 130); assert.equal(loaded.reduceMotion, true);
  assert.equal(SET.normalizeSettings({ textScale: 999 }).textScale, 100, "invalid scale rejected");
  resetStore(mk(), { settings: SET.DEFAULT_SETTINGS });
  useGame.getState().setSettings({ textScale: 115, reduceMotion: true });
  assert.equal(SET.loadSettings().textScale, 115, "store setSettings persists scale");
  assert.equal(SET.loadSettings().reduceMotion, true, "store setSettings persists reduce-motion");
  assert.equal(GU.phaseStepMs("normal", false, false), 900);
  assert.equal(GU.phaseStepMs("normal", false, true), 400, "reduce-motion shortens pacing");
  assert.equal(GU.phaseStepMs("fast", false, true), 250, "fast unchanged");
  assert.equal(GU.phaseStepMs("instant", false, true), 0, "instant unchanged");
  assert.equal(GU.enemyPhaseInputLocked("normal", 1, 4, false), true, "lock rule unchanged by reduce-motion");
  SET.saveSettings(SET.DEFAULT_SETTINGS);
});

// ---- GM355: gamepad mapping, mocked pad ----
test("GM355 gamepad navigation mapping for menus and dialogue (mocked pad)", () => {
  const pad = (pressed) => Array.from({ length: 16 }, (_, i) => ({ pressed: pressed.includes(i) }));
  assert.deepEqual(GP.pressedEdges(Array(16).fill(false), pad([0, 13])), [0, 13], "edges");
  assert.deepEqual(GP.pressedEdges(pad([0, 13]).map((b) => b.pressed), pad([0, 13])), [], "held = no edge");
  for (const mode of ["title", "pause", "journal", "bonds", "map", "phone", "dialogue", "popup", "results"]) {
    assert.equal(GP.padNavAction(12, { mode, logOpen: false }), "up", `${mode} up`);
    assert.equal(GP.padNavAction(13, { mode, logOpen: false }), "down", `${mode} down`);
    assert.equal(GP.padNavAction(14, { mode, logOpen: false }), "left", `${mode} left`);
    assert.equal(GP.padNavAction(15, { mode, logOpen: false }), "right", `${mode} right`);
    assert.equal(GP.padNavAction(0, { mode, logOpen: false }), "confirm", `${mode} A confirm`);
    assert.equal(GP.padNavAction(1, { mode, logOpen: false }), "back", `${mode} B back`);
  }
  assert.equal(GP.padNavAction(0, { mode: "play", logOpen: false }), null, "play: no menu nav");
  assert.equal(GP.padNavAction(8, { mode: "dialogue", logOpen: false }), "openLog", "View opens log in dialogue");
  assert.equal(GP.padNavAction(8, { mode: "pause", logOpen: false }), null, "View no log in pause");
  assert.equal(GP.padNavAction(1, { mode: "dialogue", logOpen: true }), "closeLog");
  assert.equal(GP.padNavAction(8, { mode: "dialogue", logOpen: true }), "closeLog");
  assert.equal(GP.padNavAction(0, { mode: "dialogue", logOpen: true }), null, "A ignored while log open");
  assert.equal(GP.padBackAction("popup"), "dismissPopup");
  assert.equal(GP.padBackAction("results"), "closeResults");
  assert.equal(GP.padBackAction("dialogue"), "unfocusDialogue");
  assert.equal(GP.padBackAction("pause"), "panelBack");
  assert.equal(GP.focusNextIndex(0, 3, -1), 2, "focus wraps up");
  assert.equal(GP.focusNextIndex(2, 3, 1), 0, "focus wraps down");
  assert.equal(GP.focusNextIndex(-1, 3, 1), 0);
  assert.equal(GP.focusNextIndex(0, 0, 1), -1, "empty focus");
  assert.equal(GP.stickDirection(0, -0.9), "up");
  assert.equal(GP.stickDirection(0.9, 0.1), "right");
  assert.equal(GP.stickDirection(0.2, 0.2), null, "deadzone");
});

// ---- GM356: audio catalog ----
test("GM356 every BGM/SFX id referenced by code exists in catalog; no pending SFX swap applied", () => {
  const sfx = new Set(AU.SFX_IDS);
  const bgm = new Set(Object.keys(AU.BGM_TRACKS));
  assert.equal(bgm.size, 6); assert.equal(sfx.size, 103);
  const files = readdirSync(new URL("../src/game", import.meta.url))
    .filter((f) => /\.(ts|tsx)$/.test(f));
  const referencedSfx = new Set(); const referencedBgm = new Set();
  for (const f of files) {
    const src = read(`src/game/${f}`);
    for (const line of src.split("\n")) {
      if (!line.includes("playSfx(")) continue;
      const call = line.slice(line.indexOf("playSfx(")).replace(/===?\s*"[a-z0-9-]+"/g, "");
      for (const q of call.matchAll(/"([a-z0-9-]+)"/g)) referencedSfx.add(q[1]);
    }
    for (const m of src.matchAll(/setMusic\("([a-z0-9-]+)"/g)) referencedBgm.add(m[1]);
    for (const m of src.matchAll(/setAmbience\("([a-z0-9-]+)"/g)) referencedSfx.add(m[1]);
  }
  assert.ok(referencedSfx.size >= 10, `referenced SFX found: ${referencedSfx.size}`);
  for (const id of referencedSfx) assert.ok(sfx.has(id), `SFX id in catalog: ${id}`);
  for (const id of referencedBgm) assert.ok(id === "off" || bgm.has(id), `BGM id in catalog: ${id}`);
  for (const scene of ["bronzeville", "basement", "store", "theater", "laundry", "cafe", "argyle", "track", "wells", "edgewater", "crossroads", "factory", "city", "train", "dungeon"])
    for (const ward of ["south", "central", "north", "farnorth", "edgewater", "west", "northwest", "nearwest", "southwest", "beverly"]) {
      assert.ok(bgm.has(AU.trackForScene(scene, ward, "play")), `track ${scene}/${ward}`);
      const amb = AU.ambienceForScene(scene, ward);
      if (amb) assert.ok(sfx.has(amb), `ambience ${scene}/${ward}`);
    }
  for (const id of AU.CITY_EVENT_POOL) assert.ok(sfx.has(id), `city pool ${id}`);
  for (const pool of Object.values(AU.WARD_EVENT_POOL)) for (const id of pool) assert.ok(sfx.has(id), `ward pool ${id}`);
  assert.match(read("docs/pending-gabriel-decisions.md"), /Task 91 SFX swaps\nProposals only, none applied\./,
    "pending SFX swaps still unapplied");
});

// ---- GM357: no duplicate audio loops on log/phone open/close ----
test("GM357 Conversation Log + Phone repeated open/close start no duplicate audio loops", () => {
  AU.unlockAudio();
  AU.setMusic("the-loop", true);
  AU.setAmbience("coffee-shop-ambience", true);
  const count = audioInstances.length;
  const musicLoops = audioInstances.filter((a) => a.loop && /the-loop/.test(a.src ?? "")).length;
  for (let i = 0; i < 3; i++) {
    resetStore(mk(), { mode: "dialogue", node: "computer" });
    useGame.getState().openLog();
    assert.equal(useGame.getState().logOpen, true);
    useGame.getState().closeLog();
    useGame.setState({ mode: "play", node: null });
    useGame.getState().setMode("phone");
    assert.equal(useGame.getState().mode, "phone");
    useGame.getState().closePanels();
    // Same track/ambience re-requested every frame by world.tsx: idempotent.
    AU.setMusic(AU.trackForScene("cafe", "central", "phone"));
    AU.setAmbience(AU.ambienceForScene("cafe", "central"));
    AU.tickAudio(0.016, { scene: "cafe", ward: "central", mode: "phone", speed: 0 });
  }
  assert.equal(audioInstances.length, count, "no new audio elements");
  assert.equal(audioInstances.filter((a) => a.loop && /the-loop/.test(a.src ?? "")).length, musicLoops,
    "single music loop");
  assert.equal(AU._audioState().musicId, "the-loop");
  assert.equal(AU._audioState().ambId, "coffee-shop-ambience");
});

// ---- GM358: camera clearance ----
test("GM358 south-16 clearance at lerp 0.05/0.10/0.18 + one interior case", () => {
  const at = { x: 146.52, z: 129.37 };
  const boxes = CAM.cityBuildingBoxes();
  const dist = (x, z, b) => Math.hypot(x - Math.max(b.minX, Math.min(x, b.maxX)), z - Math.max(b.minZ, Math.min(z, b.maxZ)));
  for (const rate of [0.05, 0.10, 0.18]) {
    let cam = { x: at.x, z: at.z + 7.4 };
    for (let deg = 0; deg < 360; deg += 10) {
      const a = deg * Math.PI / 180;
      const target = CAM.pullCityCamera(at.x + Math.sin(a) * 7.4, at.z + Math.cos(a) * 7.4, at);
      for (let f = 0; f < 30; f++) {
        cam = { x: cam.x + (target.x - cam.x) * rate, z: cam.z + (target.z - cam.z) * rate };
        cam = CAM.keepCameraOut("city", cam.x, cam.z, at);
        for (const b of boxes)
          assert.ok(dist(cam.x, cam.z, b) >= 0.30, `rate ${rate} deg ${deg} clearance ${dist(cam.x, cam.z, b)}`);
      }
    }
  }
  // Interior: basement corner, lerp toward a full orbit; camera stays in
  // the room clamp and never collapses onto Alex.
  const alex = { x: 3.8, z: -2.4 };
  for (const rate of [0.05, 0.10, 0.18]) {
    let cam = { x: alex.x, z: alex.z + 3 };
    for (let deg = 0; deg < 360; deg += 15) {
      const a = deg * Math.PI / 180;
      const target = CAM.clampCamera("basement", alex.x + Math.sin(a) * 5.8, alex.z + Math.cos(a) * 5.8, alex);
      for (let f = 0; f < 30; f++) {
        cam = { x: cam.x + (target.x - cam.x) * rate, z: cam.z + (target.z - cam.z) * rate };
        cam = CAM.clampCamera("basement", cam.x, cam.z, alex);
        assert.ok(cam.x >= -4.2 && cam.x <= 4.2 && cam.z >= -2.8 && cam.z <= 2.45,
          `interior rate ${rate} deg ${deg} in room ${cam.x},${cam.z}`);
        assert.ok(Math.hypot(cam.x - alex.x, cam.z - alex.z) > 0.5, "boom not collapsed");
      }
    }
  }
});

// ---- GM359: city map zoom-2 labels ----
test("GM359 zoom-2 labels are real neighborhood names, no invented Ave/St suffixes", () => {
  const names = new Set(NB.HOODS.map((h) => h.name));
  assert.ok(NB.HOODS.length > 100, `hoods ${NB.HOODS.length}`);
  for (const hood of NB.HOODS) {
    const streets = CM.hoodStreets(hood);
    assert.equal(streets.collector, hood.name, `${hood.id} collector is hood name`);
    for (const label of [streets.collector, ...streets.cross]) {
      assert.ok(names.has(label), `${hood.id} label is a real hood name: ${label}`);
      assert.ok(!/ (Ave|St|Blvd|Rd)\.?$/.test(label), `${hood.id} no invented Ave/St suffix: ${label}`); // full-word names (LaSalle Street) are listed hood names, checked above
    }
  }
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /zoom === 2 && \(\(\) => \{\s*const streets = hoodStreets\(hood\);/, "zoom-2 uses hoodStreets");
});

// ---- GM360: slice checks ----
test("GM360 build tag current + README + release notes section", () => {
  assert.equal(BUILD_TAG, "rc51-sigma-gap25");
  assert.ok(read("README.md").includes("rc51-sigma-gap25"));
  const notes = read("docs/batch2-release-notes.md");
  assert.ok(notes.includes("rc24-tasks321-340"), "rc24 history kept");
  assert.ok(notes.includes("rc25-tasks341-360"), "rc25 history kept");
  assert.ok(notes.includes("rc27-tasks381-400"), "rc26 section");
  assert.ok(notes.includes("481 pass"), "rc24 measured counts kept");
});
