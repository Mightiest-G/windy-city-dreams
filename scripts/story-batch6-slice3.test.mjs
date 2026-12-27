// Story Batch 6 slice 3 (tasks 541-560): route graph, reachability,
// soft-locks, turn-away & sleep-expiry, endings. Played runs go through
// openTalk/walkDialogue (pattern: batch7-tasks581-600 happyPath); graph
// checks extend GM521-524 without duplicating its log/wheel coverage.
// Holds: scenes 24/35/37 unwired; WCD-2780 held; PARKS_SAMPLE_ON=false;
// gifts $25-150 variety 1/woman/5days +5; TRUE>=+320 Good>=+290
// Bad<=-150; approvals 8-13 as implemented; Alex R2 already swapped;
// zero invented canon prose (no story line added or changed here).
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
globalThis.Audio = class { constructor() { this.volume = 1; this.loop = false; this.paused = true; } play() { return Promise.resolve(); } pause() {} };
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden: false, addEventListener() {}, documentElement: { style: {}, dataset: {} } };
const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts");
const SC = await import("../src/game/scenes.ts");
const EN = await import("../src/game/endings.ts");
const ED = await import("../src/game/endings.data.ts");
const P = await import("../src/game/story-packs.ts");
const G = await import("../src/game/gifts.ts");
const SA = await import("../src/game/storefront-assets.ts");
const REACH = await import("./reachability-report.mjs");
const N910 = await import("../src/game/act9-10-nodes.ts");
const { BUILD_TAG } = await import("../src/game/build.ts");
const { useGame } = await import("../src/game/store.ts");
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const pad = (n) => String(n).padStart(3, "0");
const WOMEN = ["riley", "amber", "lily", "anya", "jess", "sarah", "olivia"];
const HOME = { 83: "amber", 93: "sarah", 134: "lily", 166: "jess" };
const GAP = [102, 104, 106, 107, 108, 109, 111, 112, 117, 118, 119, 127, 151, 154, 161, 163, 164, 171, 172, 179, 183, 186, 188, 190, 209];
const SEQ = Array.from({ length: 216 - 78 + 1 }, (_, i) => 78 + i); // rc51 GAP-25 split: all wired
const SCENE_IDS = ["bronzeville", "basement", "store", "theater", "laundry", "cafe", "argyle", "track", "wells", "edgewater", "crossroads", "factory", "city", "train", "dungeon", "parents"];
const mk = (flags = {}, aff = 0, extra = {}) => {
  const save = { ...C.freshSave(), started: true, day: 6, slot: "afternoon",
    flags: { clock6: true, saw_computer: true, found_stone: true, mirror_dead: true, ...flags },
    affinity: Object.fromEntries(WOMEN.map((w) => [w, typeof aff === "object" ? (aff[w] ?? 0) : aff])), ...extra };
  save.tally = { ...save.tally, firstMet: [...WOMEN], ...(extra.tally ?? {}) };
  return save;
};
const doneFlag = (n) => HOME[n] ? `${HOME[n]}_home_done` : `act${n <= 100 ? 3 : n <= 119 ? 4 : n <= 164 ? 5 : n <= 172 ? 6 : n <= 190 ? 7 : 8}_s${pad(n)}_done`;
const flagsBefore = (n) => {
  const flags = { act2_s077_done: true };
  for (const m of SEQ) { if (m >= n) break; flags[doneFlag(m)] = true; if (HOME[m]) flags[`${HOME[m]}_home_played`] = true; }
  return flags;
};
const resetStore = (save) => useGame.setState({ save, mode: "play", node: null, popup: null, toast: null, postWheel: null, banner: null, log: [], logOpen: false, ending: null, results: null, panelReturn: null, phaseInputLocked: false });
const triggerId = (n) => HOME[n] ? `${HOME[n]}-home` : `act${n <= 100 ? 3 : n <= 119 ? 4 : n <= 164 ? 5 : n <= 172 ? 6 : n <= 190 ? 7 : 8}-s${pad(n)}`;
const findTrigger = (n, save) => SCENE_IDS.flatMap((scene) => L.interacts(scene).filter((i) => i.id === triggerId(n)).map((i) => ({ scene, ...i })))
  .find((i) => !save || i.when(save));
function walkDialogue(branchLabel = null) {
  const visited = []; let steps = 0;
  while (steps++ < 3000) {
    const st = useGame.getState();
    if (st.ending) break;
    if (st.popup) {
      if (!st.popup.ready) { useGame.getState().clearToast(); continue; }
      const opt = st.popup.options.find((o) => o !== "leave") ?? st.popup.options[0];
      useGame.getState().popupChoose(opt); continue;
    }
    if (st.postWheel) { useGame.getState().advanceLine(); continue; }
    if (st.mode !== "dialogue" || !st.node) break;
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
// Played Acts III-VIII run. `low` = women held at 0 affinity at their gates
// (turned away); everyone else is topped to 340 before each scene so only
// the named women fail gates. Scenes whose trigger is not live are the
// documented gate-skip follow-ons; they are recorded, never forced.
function playSeq(low = []) {
  let save = mk({ act2_s077_done: true }, 340);
  const played = [], gateSkipped = [], nodes = [];
  for (const n of SEQ) {
    save = { ...save, affinity: Object.fromEntries(WOMEN.map((w) => [w, low.includes(w) ? 0 : 340])) };
    const hit = findTrigger(n, save);
    if (!hit) { gateSkipped.push(n); continue; }
    resetStore({ ...save, scene: hit.scene });
    useGame.getState().openTalk(hit.node);
    nodes.push(...walkDialogue());
    save = useGame.getState().save;
    assert.ok(save.flags[doneFlag(n)], `scene ${n} resolved (done flag)`);
    played.push(n);
  }
  return { save, played, gateSkipped, nodes };
}
function playEarlyGates(low = []) {
  // Anya 52 + Riley 65 through openTalk, affinity set per woman.
  const out = {};
  for (const [node, who] of [["anya_room", "anya"], ["riley_home", "riley"]]) {
    resetStore(mk({}, Object.fromEntries(WOMEN.map((w) => [w, low.includes(w) ? 0 : 340]))));
    useGame.getState().openTalk(node);
    walkDialogue();
    out[who] = useGame.getState().save;
  }
  return out;
}
function playAct9(save, branch = "Let her go") {
  resetStore({ ...save, scene: "basement" });
  assert.equal(L.activeStoryScene(useGame.getState().save)?.scene, 217, "Act IX entry is active");
  useGame.getState().openTalk("act9_s217");
  const nodes = walkDialogue(branch);
  const st = useGame.getState();
  return { save: st.save, nodes, ending: st.ending };
}
const storyFlags = (save) => Object.fromEntries(Object.entries(save.flags).filter(([k, v]) => v && /(_done|_skipped|_turnaway|_missed)$/.test(k)).sort());

test("541 broken-link sweep: every next/choice target from wired Acts I-X entries resolves; 24/35/37 unwired", () => {
  const entries = Object.keys(SC.GROK_SCENES).filter((e) => C.LINES[e]);
  assert.ok(C.LINES.act9_hold_on_1, "Hold On chain entry wired");
  const seen = new Set(); const stack = [...entries, "act9_hold_on_1"]; const broken = [];
  while (stack.length) {
    const id = stack.pop(); if (seen.has(id)) continue; seen.add(id);
    const line = C.LINES[id]; if (!line) { broken.push(`entry ${id}`); continue; }
    for (const t of [line.next, ...(line.choices ?? []).map((c) => c.next)].filter(Boolean)) {
      if (!C.LINES[t]) broken.push(`${id} -> ${t}`); else stack.push(t);
    }
  }
  assert.deepEqual(broken, [], "0 broken links from wired entries");
  // Stronger: no node anywhere in LINES points at a missing target.
  const allBroken = [];
  for (const [id, line] of Object.entries(C.LINES))
    for (const t of [line.next, ...(line.choices ?? []).map((c) => c.next)].filter(Boolean))
      if (!C.LINES[t]) allBroken.push(`${id} -> ${t}`);
  assert.deepEqual(allBroken, [], "0 broken links in the whole node graph");
  for (const n of [24, 35, 37])
    assert.ok(!Object.values(SC.GROK_SCENES).includes(n), `scene ${n} documented unwired, not a failure`);
  console.log(`541 graph: entries=${entries.length} reachableNodes=${seen.size} totalNodes=${Object.keys(C.LINES).length} broken=0`);
});

test("542 orphan sweep: only documented ambient/later/stripped-padding nodes are unreachable; stripped Riley beats absent", () => {
  const entries = Object.keys(SC.GROK_SCENES).filter((e) => C.LINES[e]);
  const seen = new Set(); const stack = [...entries, "act9_hold_on_1"];
  while (stack.length) {
    const id = stack.pop(); if (seen.has(id) || !C.LINES[id]) continue; seen.add(id);
    for (const t of [C.LINES[id].next, ...(C.LINES[id].choices ?? []).map((c) => c.next)].filter(Boolean)) stack.push(t);
  }
  const orphans = Object.keys(C.LINES).filter((id) => !seen.has(id)).sort();
  const ambient = ["alexa_again", "bed_day", "bed_night", "bed_return", "clerk", "clerk_done",
    "drawer", "factory_quiet", "lily_chocolate", "mom", "mom_after", "moth_gate", "neighbor", "neighbor_after",
    "sleep_gate", "paper"];
  const later = WOMEN.map((w) => `${w}_later`);
  const strippedPadding = ["amber_return", "lily_return", "olivia_room"];
  assert.deepEqual(orphans, [...ambient, ...later, ...strippedPadding].sort(),
    "non-stripped orphans: none beyond documented ambient/later nodes");
  for (const id of P.RILEY_LEGACY_REMOVED) assert.equal(C.LINES[id], undefined, `${id} stripped beat absent`);
  console.log(`542 orphans=${orphans.length} (ambient=${ambient.length} later=${later.length} strippedPadding=${strippedPadding.length}) nonDocumented=0`);
});

test("543 active-scene uniqueness at act boundaries: one active scene, trigger live in exactly one place", () => {
  const boundaries = [78, 101, 120, 165, 173, 191, 217];
  for (const n of boundaries) {
    const save = n === 217 ? mk({ ...flagsBefore(217), act8_s216_done: true }, 340) : mk(flagsBefore(n), 340);
    const active = L.activeStoryScene(save);
    assert.equal(active?.scene, n, `boundary save active scene is ${n}`);
    const live = SCENE_IDS.flatMap((scene) => L.interacts(scene)
      .filter((i) => i.id === active.triggerId && i.when(save)).map((i) => `${scene}:${i.id}`));
    assert.deepEqual(live, [`${active.playableScene}:${active.triggerId}`], `scene ${n} trigger live exactly once`);
  }
  // Act X boundary: 217-255 done (Let her go) -> 256, one live resume trigger.
  const flags = { act8_s216_done: true };
  for (let n = 217; n <= 255; n++) flags[`act9_s${pad(n)}_done`] = true;
  const save = mk(flags, 340);
  const active = L.activeStoryScene(save);
  assert.equal(active?.scene, 256, "Act X boundary active scene is 256");
  const live = SCENE_IDS.flatMap((scene) => L.interacts(scene)
    .filter((i) => i.id === active.triggerId && i.when(save)).map((i) => `${scene}:${i.id}`));
  assert.deepEqual(live, [`basement:${active.triggerId}`], "256 trigger live exactly once");
});

test("544 all-turn-away run: 52/65/home/Act VIII gates turned away via openTalk, reaches Act IX and an ending, no soft-lock", () => {
  const early = playEarlyGates(WOMEN);
  assert.ok(early.anya.flags.anya_home_turnaway, "Anya 52 turned away");
  assert.ok(early.riley.flags.riley_home_turnaway, "Riley 65 turned away");
  const { save, played, gateSkipped } = playSeq(WOMEN);
  for (const who of ["amber", "sarah", "lily", "jess"]) assert.ok(save.flags[`${who}_home_turnaway`], `${who} home gate turned away`);
  for (const who of ["jess", "riley", "sarah", "olivia", "amber", "anya", "lily"])
    assert.ok(save.flags[`${who}_repair_turnaway`] || (who === "olivia" && save.flags.olivia_home_turnaway), `${who} Act VIII gate turned away`);
  assert.ok(save.flags.olivia_home_turnaway, "Olivia 205 turned away");
  // Documented pass-only follow-ons never play; everything else does.
  assert.deepEqual(gateSkipped, [94, 135, 136, 137, 167, 168, 169, 170, 171, 172, 194, 196, 198, 199, 202, 203, 204, 206, 209, 210, 211, 215, 216], // +171/172/209 rc51 split follow-ons
    "only documented gate-skip follow-ons are skipped");
  assert.equal(L.activeStoryScene(save)?.scene, 217, "story reaches Act IX entry");
  const end = playAct9({ ...save, affinity: Object.fromEntries(WOMEN.map((w) => [w, 0])) });
  assert.ok(end.save.flags.act10_s293_done, "finale scene 293 done");
  assert.ok(end.ending?.ending25, `ending reached (${end.ending?.ending25})`);
  console.log(`544 all-turn-away: played=${played.length} gateSkipped=${gateSkipped.length} ending=${end.ending.ending25}`);
});

test("545 all-pass run: every gate passes, follow-up scenes play, no skip flag set", () => {
  const early = playEarlyGates([]);
  assert.ok(!early.anya.flags.anya_home_turnaway && !early.riley.flags.riley_home_turnaway, "52/65 pass");
  const { save, played, gateSkipped } = playSeq([]);
  assert.deepEqual(gateSkipped, [], "no scene skipped on all-pass");
  assert.deepEqual(played, SEQ, "every wired Acts III-VIII scene played");
  const followUps = [84, 94, 95, 135, 136, 137, 138, 167, 168, 169, 170, 173, 194, 196, 198, 199, 202, 203, 204, 206, 210, 211, 215, 216];
  for (const n of followUps) assert.ok(save.flags[doneFlag(n)], `follow-up scene ${n} played`);
  assert.deepEqual(Object.keys(save.flags).filter((k) => k.endsWith("_skipped") && save.flags[k]), [], "no skip flag set");
  assert.deepEqual(Object.keys(save.flags).filter((k) => k.endsWith("_turnaway") && save.flags[k]), [], "no turn-away flag set");
  assert.equal(L.activeStoryScene(save)?.scene, 217, "all-pass reaches Act IX entry");
});

test("546 mixed interleaving: each woman turned away alone, other women's scenes and flags unaffected", () => {
  const gateFlags = {
    riley: ["riley_home_turnaway", "riley_repair_turnaway"], amber: ["amber_home_turnaway", "amber_repair_turnaway"],
    lily: ["lily_home_turnaway", "lily_repair_turnaway"], anya: ["anya_home_turnaway", "anya_repair_turnaway"],
    jess: ["jess_home_turnaway", "jess_repair_turnaway"], sarah: ["sarah_home_turnaway", "sarah_repair_turnaway"],
    olivia: ["olivia_repair_turnaway", "olivia_home_turnaway"],
  };
  for (const who of WOMEN) {
    const early = playEarlyGates([who]);
    const { save, gateSkipped } = playSeq([who]);
    const flags = { ...early.anya.flags, ...early.riley.flags, ...save.flags };
    for (const f of gateFlags[who]) assert.ok(flags[f], `${who} alone: ${f} set`);
    for (const other of WOMEN.filter((w) => w !== who))
      for (const f of gateFlags[other]) assert.ok(!flags[f], `${who} alone: ${other} unaffected (${f} unset)`);
    assert.equal(L.activeStoryScene(save)?.scene, 217, `${who} alone: still reaches Act IX`);
    console.log(`546 ${who} alone: gateSkipped=[${gateSkipped.join(",")}]`);
  }
});

test("547 Act VIII cascade matrix: documented skips and next active scene per gate", () => {
  const cases = [
    [192, "jess", [], 193], [193, "riley", [194], 195], [195, "sarah", [196], 197],
    [197, "olivia", [198, 199], 200], [201, "amber", [202, 203, 204], 205],
    [205, "olivia", [206], 207], [208, "anya", [209, 210, 211], 212], [214, "lily", [215, 216], 217],
  ];
  for (const [scene, who, skip, next] of cases) {
    resetStore(mk(flagsBefore(scene), 0));
    useGame.getState().openTalk(`act8_s${pad(scene)}`);
    const st = useGame.getState();
    const kind = scene === 205 ? "home" : "repair";
    assert.ok(st.save.flags[`${who}_${kind}_turnaway`], `${scene} ${who} ${kind} turn-away`);
    assert.ok(st.save.flags[`act8_s${pad(scene)}_done`], `${scene} resolved`);
    const skipped = Object.keys(st.save.flags).filter((k) => /^act8_s\d+_skipped$/.test(k) && st.save.flags[k])
      .map((k) => Number(k.slice(6, 9))).sort((a, b) => a - b);
    assert.deepEqual(skipped, skip, `${scene} skips exactly [${skip}]`);
    assert.equal(L.activeStoryScene(st.save)?.scene, next, `${scene} next active is ${next}`);
  }
});

test("548 home-gate permanence: stays closed after reload and later scenes; pre-gate old save not grandfathered", () => {
  for (const [scene, who] of Object.entries(HOME)) {
    resetStore(mk(flagsBefore(Number(scene)), 0));
    useGame.getState().openTalk(`${who}_home`);
    let save = useGame.getState().save;
    assert.ok(save.flags[`${who}_home_turnaway`], `${scene} ${who} turned away`);
    // Reload + later scenes + raised affinity: door stays closed.
    save = L.normalizeSave(JSON.parse(JSON.stringify(save)));
    save = { ...save, flags: { ...save.flags, act8_s216_done: true },
      affinity: Object.fromEntries(WOMEN.map((w) => [w, 340])) };
    assert.ok(save.flags[`${who}_home_turnaway`] && !save.flags[`${who}_home_played`], `${who} stays turned away after reload/later scenes`);
    const live = SCENE_IDS.flatMap((s) => L.interacts(s).filter((i) => i.id === `${who}-home` && i.when(save)));
    assert.deepEqual(live, [], `${who} home trigger never live again`);
    assert.notEqual(C.activeStory(who, save), `${who}_home`, `${who} home never re-offered`);
    // Pre-gate old save: invite issued before gates, low affinity -> turned
    // away on openTalk, never grandfathered in.
    resetStore(mk({ [`${who}_home`]: true }, 0));
    useGame.getState().openTalk(`${who}_home`);
    assert.ok(useGame.getState().save.flags[`${who}_home_turnaway`], `${who} pre-gate old save not grandfathered`);
    assert.equal(useGame.getState().mode, "play", `${who} old save does not enter the scene`);
  }
});

test("549 sleep-expiry matrix: Riley pre-65 optional scenes expire on sleep at authored day + 21 grace; mandatory never expire", () => {
  assert.equal(P.FINISH_BY_GRACE_DAYS, 21, "grace unchanged");
  const optional = P.RILEY_PRE65.filter((x) => !x.mandatory && x.finishBy != null);
  assert.deepEqual(optional.map((x) => [x.node, x.scene, x.finishBy]),
    [["riley_wings", 6, 7], ["riley_rooftop", 11, 13], ["riley_wrigley", 16, 19], ["riley_vip", 23, 27]]);
  for (const x of optional) {
    const eff = P.effectiveFinishBy(x.finishBy);
    assert.equal(eff, x.finishBy + 21, `${x.node} effective finish-by = authored + 21`);
    assert.equal(P.expiredOnSleep(eff, x.finishBy, false), false, `${x.node} playable through effective day`);
    assert.equal(P.expiredOnSleep(eff + 1, x.finishBy, false), true, `${x.node} expires the day after`);
    // Expiry happens on sleep: sleeping into eff+1 marks missed; sleeping
    // into eff does not; merely holding a later day sets no flag.
    const open = mk({ [x.node]: true }, 100, { day: eff });
    assert.ok(!open.flags[`${x.node}_missed`], `${x.node} not expired before sleep`);
    assert.ok(L.sleep(open).flags[`${x.node}_missed`], `${x.node} expires on sleep into day ${eff + 1}`);
    assert.ok(!L.sleep({ ...open, day: eff - 1 }).flags[`${x.node}_missed`], `${x.node} survives sleep into day ${eff}`);
  }
  // Mandatory Anya 4 and Riley 31/32/33 never expire, however late.
  const mandatory = [...P.ANYA_PRE52.filter((x) => x.mandatory), ...P.RILEY_PRE65.filter((x) => x.mandatory)];
  assert.deepEqual(mandatory.map((x) => x.scene), [4, 2, 31, 32, 33], "mandatory set incl. Anya 4, Riley 31/32/33");
  for (const x of mandatory) {
    assert.equal(P.expiredOnSleep(9999, x.finishBy, true), false, `${x.node} mandatory never expires`);
    const late = L.sleep(mk({ [x.node]: true }, 100, { day: 999 }));
    assert.ok(!late.flags[`${x.node}_missed`], `${x.node} not missed after very late sleep`);
  }
});

test("550 sleep/burnout/zero energy at act boundaries never clear story flags or advance a scene", () => {
  for (const n of [78, 101, 120, 165, 173, 191, 217]) {
    const base = n === 217 ? mk({ ...flagsBefore(217), act8_s216_done: true, lily_repair_turnaway: true, act8_s215_skipped: true, act8_s216_skipped: true }, 340)
      : mk(flagsBefore(n), 340);
    const before = storyFlags(base);
    for (const [label, after] of [
      ["sleep", L.sleep(base)],
      ["burnout", L.burnout(base)],
      ["zero-energy wait", L.waitHour({ ...base, energy: 0 }).save],
      ["zero-energy sleep", L.sleep({ ...base, energy: 0 })],
    ]) {
      for (const [k, v] of Object.entries(before))
        assert.equal(after.flags[k], v, `${label} at boundary ${n} keeps ${k}`);
      assert.equal(L.activeStoryScene(after)?.scene, n, `${label} at boundary ${n} does not advance the story`);
    }
  }
});

test("551 scene 66 guard: lily_bench does not open through Act II shortcuts or *_home_done (current behavior only)", () => {
  const lilyPre = { lily_romcom_done: true, lily_visit_done: true, lily_lockout_done: true, lily_inside_done: true, lily_sink_done: true, lily_date_done: true };
  const shortcuts = [
    ["Act II chain done", { act2_s077_done: true }],
    ["amber_home_done", { amber_home_done: true }],
    ["sarah_home_done", { sarah_home_done: true }],
    ["lily_home_done", { lily_home_done: true }],
    ["jess_home_done", { jess_home_done: true }],
    ["all home_done + Act II done", { act2_s077_done: true, amber_home_done: true, sarah_home_done: true, lily_home_done: true, jess_home_done: true }],
    ["bench invite flag alone", { lily_bench: true }],
  ];
  for (const [label, flags] of shortcuts)
    assert.notEqual(C.activeStory("lily", mk({ ...lilyPre, ...flags })), "lily_bench", `${label} does not open scene 66`);
  // Positive control: 57/64/65 actually resolved opens it.
  assert.equal(C.activeStory("lily", mk({ ...lilyPre, amber_failed_done: true, sarah_flyers_done: true, riley_home_done: true })),
    "lily_bench", "resolved 57/64/65 opens scene 66");
});

test("552 Act IX/X resume: only first unfinished scene; Hold On skips 255; legacy started resumes, unstarted waits", () => {
  for (let n = 217; n <= 293; n++) {
    const flags = { act8_s216_done: true };
    for (let m = 217; m < n; m++) flags[`${m >= 256 ? "act10" : "act9"}_s${pad(m)}_done`] = true;
    const active = L.activeStoryScene(mk(flags, 340));
    assert.equal(active?.scene, n, `resume opens first unfinished ${n}`);
    assert.equal(active?.node, `${n >= 256 ? "act10" : "act9"}_s${pad(n)}`, `resume node for ${n}`);
  }
  // Hold On: 255 skipped, passage resumes, then 256.
  const holdFlags = { act8_s216_done: true, act9_s255_skipped: true };
  for (let n = 217; n <= 254; n++) holdFlags[`act9_s${pad(n)}_done`] = true;
  const hold = L.activeStoryScene(mk(holdFlags, 340));
  assert.equal(hold?.node, "act9_hold_on_1", "Hold On passage resumes");
  assert.equal(hold?.label, "Hold On", "Hold On label, not scene 256");
  assert.equal(L.activeStoryScene(mk({ ...holdFlags, act9_hold_on_done: true }, 340))?.scene, 256, "Hold On done -> 256");
  // Legacy Act IX save already started resumes without 216...
  const legacy = L.activeStoryScene(mk({ act9_s230_done: true }, 340));
  assert.equal(legacy?.scene, 217, "legacy started Act IX resumes at first unfinished");
  // ...while an unstarted save waits for Act VIII (191 next, never 217).
  const unstarted = L.activeStoryScene(mk({ ...flagsBefore(191) }, 340));
  assert.equal(unstarted?.scene, 191, "unstarted legacy save plays Act VIII first");
  assert.notEqual(L.activeStoryScene(mk({}, 340))?.scene, 217, "fresh save never jumps to Act IX");
});

test("553 scene 286 Olivia matrix: only both 197+205 turn-aways play the approved softened line", () => {
  const standard = SC.act910Scene(286).prose[0].text;
  const combos = [
    [false, false, standard], [true, false, standard], [false, true, standard],
    [true, true, SC.SCENE_286_SOFTENED.text],
  ];
  for (const [repair, home, want] of combos) {
    const flags = { ...(repair ? { olivia_repair_turnaway: true } : {}), ...(home ? { olivia_home_turnaway: true } : {}) };
    const line = C.resolveLine("act10_s286", mk(flags, 0));
    assert.equal(line.text, want, `286 repair=${repair} home=${home}`);
    assert.equal(SC.scene286Lines(flags)[0].text, want, `286 lines repair=${repair} home=${home}`);
    if (repair && home) assert.equal(line.speaker, "Olivia", "softened line speaker is Olivia");
  }
});

test("554 ending thresholds at boundary values: TRUE all >= +320, Good >= +290, Bad <= -150 (SIGMA/LONER/LOSER unchanged)", () => {
  assert.equal(ED.TRUE_RULE.minAffinityAll, 320);
  assert.deepEqual({ ...ED.BANDS }, { good: 290, bad: -150 });
  for (const [aff, want] of [[319, false], [320, true], [321, true]]) {
    const save = EN.sacrificeAlexa(mk({}, aff));
    assert.equal(EN.trueQualifies(save), want, `TRUE all at ${aff}`);
    assert.equal(EN.selectEnding(save).ending25 === "TRUE", want, `TRUE select at ${aff}`);
  }
  const oneShort = EN.sacrificeAlexa(mk({}, { ...Object.fromEntries(WOMEN.map((w) => [w, 321])), olivia: 319 }));
  assert.equal(EN.trueQualifies(oneShort), false, "one woman at 319 blocks TRUE");
  const pick = (n) => EN.selectEnding(mk({}, { riley: n, amber: -400, lily: -400, anya: -400, jess: -400, sarah: -400, olivia: -400 })).ending25;
  assert.equal(pick(289), "riley-neutral", "Good one below");
  assert.equal(pick(290), "riley-good", "Good exact");
  assert.equal(pick(291), "riley-good", "Good one above");
  assert.equal(pick(-149), "riley-neutral", "Bad one above");
  assert.equal(pick(-150), "riley-bad", "Bad exact");
  assert.equal(pick(-151), "riley-bad", "Bad one below");
  assert.deepEqual(ED.SPECIAL_RULES.sigma, { minMoney: 300_000, maxAnyAffinity: 250 }, "SIGMA rule unchanged");
  assert.deepEqual(ED.SPECIAL_RULES.loner, { minDreamDayShare: 0.5, minNoShowsOrLeaves: 10 }, "LONER rule unchanged");
  assert.equal(ED.SPECIAL_RULES.loser.dayReached, 365, "LOSER rule unchanged");
});

test("555 ending tie behavior: equal affinity picks first-met, deterministic across reloads (no new tiebreak)", () => {
  const save = mk({}, { riley: 300, amber: 300, lily: 0, anya: 0, jess: 0, sarah: 0, olivia: 0 });
  save.tally = { ...save.tally, firstMet: ["amber", "riley", "lily", "anya", "jess", "sarah", "olivia"] };
  const first = EN.selectEnding(save).ending25;
  assert.equal(first, "amber-good", "tie at +300 picks first-met (amber before riley)");
  for (let i = 0; i < 5; i++) assert.equal(EN.selectEnding(save).ending25, first, "deterministic repeat");
  const reloaded = L.normalizeSave(JSON.parse(JSON.stringify(save)));
  assert.equal(EN.selectEnding(reloaded).ending25, first, "deterministic across reload");
  const flipped = { ...save, tally: { ...save.tally, firstMet: ["riley", "amber", "lily", "anya", "jess", "sarah", "olivia"] } };
  assert.equal(EN.selectEnding(flipped).ending25, "riley-good", "tie follows first-met order, nothing else");
  console.log(`555 tie at +300: firstMet amber-first -> ${first}; riley-first -> riley-good`);
});

test("556 Alexa branch matrix: Let her go plays 255 + keeps journal; Hold On skips 255, passage, toll once, journal wiped", () => {
  const journal = [{ id: "j1", title: "T", body: "B" }];
  const start = () => ({ ...mk({ act8_s216_done: true }, 340), journal: [...journal] });
  const letGo = playAct9(start(), "Let her go");
  assert.ok(letGo.nodes.includes("act9_s255"), "Let her go plays scene 255");
  assert.ok(letGo.save.flags.act9_s255_done && !letGo.save.flags.act9_s255_skipped, "255 done, not skipped");
  assert.deepEqual(letGo.save.journal, journal, "Let her go keeps the journal");
  assert.ok(WOMEN.every((w) => letGo.save.affinity[w] === 340), "Let her go: no toll");
  const hold = playAct9(start(), "Hold on");
  assert.ok(!hold.nodes.includes("act9_s255"), "Hold On does not play 255");
  for (const id of ["act9_hold_on_1", "act9_hold_on_2", "act9_hold_on_3", "act9_hold_on_4", "act9_hold_on_5"])
    assert.ok(hold.nodes.includes(id), `Hold On passage ${id} plays`);
  assert.ok(hold.save.flags.act9_s255_skipped && !hold.save.flags.act9_s255_done, "255 skipped, never done");
  assert.deepEqual(hold.save.journal, [], "Hold On wipes the journal (existing rule)");
  assert.ok(WOMEN.every((w) => hold.save.affinity[w] === 289), "toll trunc(340 x 0.85) = 289 applied once");
  // Re-entering 254 routes by the recorded branch; toll never re-applies.
  useGame.setState({ mode: "play", node: null, ending: null });
  useGame.getState().openTalk(N910.ALEXA_CHOICE_NODE);
  const line = C.resolveLine(N910.ALEXA_CHOICE_NODE, useGame.getState().save);
  assert.deepEqual(line.choices.map((c) => c.label), ["Continue"], "no re-ask after Hold On");
  useGame.getState().pickChoice("Continue");
  assert.equal(useGame.getState().node, "act9_hold_on_1", "replay routes to Hold On passage");
  assert.ok(WOMEN.every((w) => useGame.getState().save.affinity[w] === 289), "toll not re-applied on replay");
});

test("557 ending replay/seen flags: playEnding before finale marks nothing; gallery only reached; Continue does not replay finale", () => {
  mem.clear();
  resetStore(mk({}, { riley: 300, amber: 0, lily: 0, anya: 0, jess: 0, sarah: 0, olivia: 0 }));
  useGame.getState().playEnding();
  let st = useGame.getState();
  assert.equal(st.ending.ending25, "riley-good", "pre-finale preview card shows");
  assert.deepEqual(Object.keys(st.save.flags).filter((k) => k.startsWith("ending_seen_")), [], "pre-finale marks nothing seen");
  assert.deepEqual(EN.endingCatalog(st.save).filter((r) => r.reached), [], "gallery lists no reached ending pre-finale");
  // Finish the finale, then Continue: loads post-ending save, no replay.
  const end = playAct9(mk({ act8_s216_done: true }, 340), "Let her go");
  assert.equal(end.ending.ending25, "TRUE");
  assert.equal(EN.endingCatalog(end.save).filter((r) => r.reached).map((r) => r.id).join(), "TRUE", "gallery lists only the reached ending");
  mem.clear();
  resetStore(end.save);
  assert.equal(useGame.getState().saveToSlot(1), true);
  useGame.getState().toTitle();
  useGame.getState().continueGame();
  st = useGame.getState();
  assert.equal(st.mode, "play", "Continue lands in play, not dialogue");
  assert.equal(st.node, null, "Continue does not replay the finale");
  assert.equal(st.ending, null, "Continue does not re-show the ending card");
  assert.ok(st.save.flags.act10_s293_done, "finale stays done after Continue");
  assert.equal(L.activeStoryScene(st.save), null, "no active story scene after the ending");
});

test("558 epilogue selection: each of the 25 endings shows its exact epilogue, no GAP notice", () => {
  assert.equal(ED.ENDINGS_25.length, 25);
  for (const row of ED.ENDINGS_25) {
    const card = EN.endingCard(
      { id: row.kind === "perWoman" ? "PER_WOMAN" : row.id, ending25: row.id, woman: row.woman, band: row.band, refused: false },
      mk({}, 0));
    assert.equal(card.ending25, row.id, `${row.id} card id`);
    assert.equal(card.gap, null, `${row.id} no GAP notice`);
    if (row.id === "TRUE") {
      assert.deepEqual(card.epilogue.map((s) => s.scene), [288, 289, 290, 291, 292, 293], "TRUE canon finale epilogue");
      assert.deepEqual(card.epilogue, SC.finaleProse(), "TRUE epilogue exact");
    } else {
      assert.equal(card.epilogue.length, 1, `${row.id} one epilogue card`);
      assert.equal(card.epilogue[0].lines[0], EN.EPILOGUES[row.id], `${row.id} epilogue exact`);
    }
  }
});

test("559 determinism: all-pass and all-turn-away simulations twice give identical scene order, flags, ending id", () => {
  const runAll = (low) => {
    const { save, played, gateSkipped } = playSeq(low);
    const end = playAct9({ ...save, affinity: Object.fromEntries(WOMEN.map((w) => [w, low.length ? 0 : 340])) });
    return { played, gateSkipped, flags: storyFlags(end.save), ending: end.ending.ending25 };
  };
  for (const [label, low] of [["all-pass", []], ["all-turn-away", WOMEN]]) {
    const a = runAll(low); const b = runAll(low);
    assert.deepEqual(b.played, a.played, `${label} scene order identical`);
    assert.deepEqual(b.gateSkipped, a.gateSkipped, `${label} gate skips identical`);
    assert.deepEqual(b.flags, a.flags, `${label} flags identical`);
    assert.equal(b.ending, a.ending, `${label} ending identical (${a.ending})`);
    console.log(`559 ${label}: played=${a.played.length} ending=${a.ending} deterministic`);
  }
});

test("560 slice 3 record: 293-row reachability summary, holds unchanged, rc43 tag/docs agree", () => {
  const rows = REACH.reachabilityRows();
  const summary = REACH.reachabilitySummary(rows);
  assert.equal(rows.length, 293, "293 reachability rows");
  assert.deepEqual(summary, { total: 293, wired: 290, gapCovered: 0, gapUnwired: 0, documentedUnwired: 3, unreachable: 0, homeGates: 7, reachable: 290 },
    "reachability summary actual counts");
  assert.deepEqual(rows.filter((r) => r.status.startsWith("documented")).map((r) => r.scene), [24, 35, 37], "documented unwired rows");
  assert.equal(SA.PARKS_SAMPLE_ON, false, "PARKS_SAMPLE_ON=false held");
  assert.equal(SA.HOTDOG_2780_SLOT.id, "WCD-2780");
  assert.equal(SA.HOTDOG_2780_SLOT.url, null, "WCD-2780 held unplaced");
  assert.equal(SA.HOTDOG_2780_SLOT.sha256, null, "WCD-2780 sha held");
  assert.ok(G.GIFTS.every((g) => g.price >= 25 && g.price <= 150), "gifts $25-150");
  assert.equal(G.GIFT_AFFINITY, 5, "gift +5");
  assert.equal(G.GIFT_COOLDOWN_DAYS, 5, "gift 1 per woman per 5 days");
  assert.equal(BUILD_TAG, "rc51-sigma-gap25");
  assert.ok(read("README.md").includes("rc51-sigma-gap25"), "README tag");
  assert.match(read("docs/RELEASE_NOTES.md"), /Current build tag: `rc51-sigma-gap25`/);
  const audit = read("docs/story-batch6-slice3-audit.md");
  for (const n of [541, 545, 550, 555, 560]) assert.ok(audit.includes(String(n)), `audit records task ${n}`);
  assert.match(audit, /293/, "audit reachability rows");
  console.log(`560 reachability ${JSON.stringify(summary)}`);
});
