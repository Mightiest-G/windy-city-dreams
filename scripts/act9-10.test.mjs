// GM batch 3, tasks 163-178: Acts IX-X playable nodes 217-293 (act9-10-nodes.ts),
// Alexa Hold/Let-go branch, finale -> playEnding, storySceneIndex, Journal
// Endings unlock/replay, Conversation Log capture, Credits trigger, save
// compatibility, Dec 19 locks. Audio (179), review queue (180), stub audit
// (181) and endings.ts comments (182) are out of scope here.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
globalThis.Audio = class { constructor() { this.volume = 1; this.loop = false; this.paused = true; } play() { return Promise.resolve(); } pause() {} };
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden: false, addEventListener() {} };
const C = await import("../src/game/content.ts");
const N = await import("../src/game/act9-10-nodes.ts");
const SC = await import("../src/game/scenes.ts");
const SS = await import("../src/game/save-slots.ts");
const E = await import("../src/game/endings.ts");
const D = await import("../src/game/endings.data.ts");
const CL = await import("../src/game/conversation-log.ts");
const L = await import("../src/game/logic.ts");
const GRID = await import("../src/game/grid-ui.ts");
const DLG = await import("../src/game/dialogue.ts");
const AFF = await import("../src/game/affinity.ts");
const { useGame } = await import("../src/game/store.ts");

const WOMEN = D.WOMEN;
const mk = (aff = 340, flags = {}) => {
  const base = C.freshSave();
  const save = { ...base, started: true, flags: { ...base.flags, ...flags },
    affinity: Object.fromEntries(WOMEN.map((w) => [w, aff])) };
  save.tally = { ...base.tally, firstMet: [...WOMEN] };
  return save;
};
const reset = (save) => {
  mem.clear();
  useGame.setState({ save, mode: "play", node: null, popup: null, toast: null, postWheel: null,
    banner: null, log: [], logOpen: false, ending: null, titleAtMenu: false, titleCredits: false });
};
/** Walk the chain from 217 picking `branch` at 254; returns visited scenes/nodes.
 * Asserts zero dead ends: every step is dialogue with a resolvable line, until
 * the ending card. Also verifies Conversation Log capture on display (174):
 * the newest log entry is the line just shown (or the choice just made). */
function walk(branch, save = mk()) {
  reset(save);
  useGame.getState().openTalk(N.ACT9_10_ENTRY_NODE);
  const scenes = [], nodes = [];
  let steps = 0, alexaChoiceLog = null;
  while (steps++ < 2000) {
    const st = useGame.getState();
    if (st.ending) break;
    assert.equal(st.mode, "dialogue", `dead end at step ${steps}: mode ${st.mode} node ${st.node}`);
    assert.ok(st.node, `dead end at step ${steps}: no node`);
    const line = C.resolveLine(st.node, st.save);
    assert.ok(line?.text, `dead end: ${st.node} has no line`);
    nodes.push(st.node);
    const scene = SC.grokScene(st.node);
    assert.ok(scene >= 217 && scene <= 293, `${st.node} scene ${scene}`);
    if (scenes.at(-1) !== scene) scenes.push(scene);
    // Log-on-display: last entry is this exact line, tagged with its scene.
    const last = st.log.at(-1);
    assert.equal(last?.kind, "line", `${st.node} not logged on display`);
    assert.equal(last.text, line.text, `${st.node} log text`);
    assert.equal(last.scene, scene, `${st.node} log scene`);
    assert.ok(st.log.length <= CL.LOG_CAP, "log cap 200 (L2)");
    if (line.choices?.length) {
      const label = line.choices.some((c) => c.label === branch) ? branch : line.choices[0].label;
      useGame.getState().pickChoice(label);
      const after = useGame.getState();
      const choiceEntry = [...after.log].reverse().find((e) => e.kind === "choice" && e.label === label);
      assert.ok(choiceEntry, `choice "${label}" at ${st.node} not logged`);
      assert.equal(choiceEntry.scene, scene, `choice "${label}" log scene`);
      if (st.node === N.ALEXA_CHOICE_NODE) alexaChoiceLog = choiceEntry;
    } else {
      useGame.getState().advanceLine();
    }
  }
  const st = useGame.getState();
  assert.ok(st.ending, `${branch}: walk never reached playEnding`);
  return { st, scenes, nodes, steps, alexaChoiceLog };
}

test("163 verbatim: 500 gen prose lines + 5 approved Hold-on lines are the node texts", () => {
  assert.equal(SC.ACT9_10_SCENES.length, 77);
  assert.equal(Object.keys(N.ACT9_10_LINES).length, 505); // 500 verbatim + 5 Hold-on (2026-12-26)
  assert.equal(N.ACT9_10_SCENE_NODES.length, 77);
  for (const info of N.ACT9_10_SCENE_NODES) {
    const gen = SC.act910Scene(info.scene);
    assert.equal(info.base, SC.act910NodeId(info.scene));
    assert.equal(SC.grokScene(info.base), info.scene);
    assert.equal(SC.grokScene(info.terminal), info.scene);
    assert.equal(info.status, gen.status);
    gen.prose.forEach((l, i) => {
      const id = i === 0 ? info.base : `${info.base}_${i + 1}`;
      const line = C.LINES[id];
      assert.ok(line, id);
      assert.equal(line.text, l.text, `${id} verbatim (src L${l.srcLine})`);
      assert.equal(line.speaker, "Narration", id);
      assert.equal(line.wheel, undefined, `${id}: no invented wheel lines`);
      assert.equal(line.endPopup, undefined, `${id}: pop-up would strand the chain`);
      if (i < gen.prose.length - 1) assert.equal(line.next, `${info.base}_${i + 2}`, id);
    });
  }
  // Canon-review flags (164/170): summary-only 219-221, adapted 283-285.
  assert.deepEqual(N.ACT9_10_REVIEW.summaryOnly, [219, 220, 221]);
  assert.deepEqual(N.ACT9_10_REVIEW.adapted, [283, 284, 285]);
  assert.equal(N.ACT9_10_REVIEW.holdOnProseGap, false); // Hold On prose wired 2026-12-26 approval
});

test("164-170 chain: terminal Continue sets done flag and chains 217..293 sequentially", () => {
  const infos = N.ACT9_10_SCENE_NODES;
  assert.deepEqual(infos.map((i) => i.scene), Array.from({ length: 77 }, (_, i) => 217 + i));
  infos.forEach((info, i) => {
    const term = C.LINES[info.terminal];
    assert.ok(term.choices?.length, `${info.terminal} choices`);
    if (info.scene === 254) return; // branch, next test
    assert.equal(term.choices.length, 1, info.terminal);
    assert.equal(term.choices[0].label, "Continue");
    assert.deepEqual(term.choices[0].effects, [{ op: "flag", id: `${info.base}_done` }]);
    if (info.scene === 293) assert.equal(term.choices[0].next, undefined, "293 feeds playEnding, no next node");
    else assert.equal(term.choices[0].next, infos[i + 1].base, `${info.scene} -> ${info.scene + 1}`);
  });
  // Every next/choice target in the whole graph resolves (zero dead ends, static).
  for (const [id, line] of Object.entries(N.ACT9_10_LINES)) {
    if (line.next) assert.ok(C.LINES[line.next], `${id} next ${line.next}`);
    for (const c of line.choices ?? []) if (c.next) assert.ok(C.LINES[c.next], `${id} choice ${c.label} -> ${c.next}`);
  }
});

test("167 Alexa 253-255: canon labels only, Hold plays approved prose + skips 255, Let-go plays 255", () => {
  const term = C.LINES[N.ALEXA_CHOICE_NODE];
  assert.deepEqual(term.choices.map((c) => c.label), ["Let her go", "Hold on"]);
  assert.deepEqual(term.choices.map((c) => c.label), D.ALEXA_CHOICE.options.map((o) => o.label));
  assert.equal(term.choices[0].next, "act9_s255");
  assert.equal(term.choices[1].next, "act9_hold_on_1");
  assert.ok(term.choices[1].effects.some((e) => e.id === "act9_s255_skipped"));
  // Hold-on prose chain (2026-12-26 approval) exists and ends at 256.
  assert.deepEqual(Object.keys(N.HOLD_ON_LINES), ["act9_hold_on_1","act9_hold_on_2","act9_hold_on_3","act9_hold_on_4","act9_hold_on_5"]);
  assert.equal(N.HOLD_ON_LINES.act9_hold_on_5.choices[0].next, "act10_s256");
});

test("175/171 Let her go: all 77 scenes advance in order and reach playEnding (TRUE)", () => {
  const { st, scenes, nodes, alexaChoiceLog } = walk("Let her go");
  assert.deepEqual(scenes, Array.from({ length: 77 }, (_, i) => 217 + i));
  assert.equal(new Set(nodes).size, 500); // Let-go path: no Hold-on nodes
  assert.equal(st.ending.ending25, "TRUE");
  assert.equal(E.alexaChoice(st.save), "let-go");
  assert.ok(st.save.flags.act9_s255_done && !st.save.flags.act9_s255_skipped);
  assert.ok(st.save.flags.act10_s293_done);
  assert.equal(st.save.flags["ending_seen_TRUE"], true);
  assert.equal(alexaChoiceLog.label, "Let her go"); assert.equal(alexaChoiceLog.scene, 254);
});

test("175/167 Hold on: 76 scenes + 255 skipped, toll once, journal wiped, still reaches playEnding", () => {
  const { st, scenes, alexaChoiceLog } = walk("Hold on");
  assert.deepEqual(scenes, Array.from({ length: 77 }, (_, i) => 217 + i).filter((n) => n !== 255));
  assert.equal(E.alexaChoice(st.save), "hold");
  for (const f of ["TRUE_LOCKED", "DEATH_TOLL_TAKEN", "ALEXA_CHOICE_HOLD", "ALEXA_EMBER", "COMA_EXTENDED_WEEKS_2"])
    assert.equal(st.save.flags[f], true, f);
  assert.equal(st.save.flags.COSMIC_REWARD_GRANTED, undefined);
  assert.ok(st.save.flags.act9_s255_skipped && !st.save.flags.act9_s255_done);
  assert.equal(st.save.affinity.riley, 289); // trunc(340 x 0.85), applied once
  assert.deepEqual(st.save.journal, []); // REFUSE_RULE wipe, existing mechanics
  assert.notEqual(st.ending.ending25, "TRUE");
  assert.equal(st.ending.validEndNotLoss, true);
  assert.equal(alexaChoiceLog.label, "Hold on"); assert.equal(alexaChoiceLog.scene, 254);
  // Ledger persisted: a pre-choice slot load cannot undo Hold on (L316).
  assert.deepEqual(JSON.parse(mem.get(D.REFUSE_LEDGER_KEY)),
    { trueLocked: true, choice: "hold", ember: true, comaExtendedWeeks: 2 });
});

test("167/173 replay-safe: re-entering 254 routes by the recorded branch, no re-ask, no double toll", () => {
  for (const [branch, next] of [["Hold on", "act9_hold_on_1"], ["Let her go", "act9_s255"]]) {
    const { st } = walk(branch);
    const aff = st.save.affinity.riley;
    useGame.setState({ mode: "play", node: null, ending: null });
    useGame.getState().openTalk(N.ALEXA_CHOICE_NODE);
    const line = C.resolveLine(N.ALEXA_CHOICE_NODE, useGame.getState().save);
    assert.deepEqual(line.choices.map((c) => c.label), ["Continue"], branch);
    assert.equal(line.choices[0].next, next, branch);
    useGame.getState().pickChoice("Continue");
    assert.equal(useGame.getState().node, next, branch);
    assert.equal(useGame.getState().save.affinity.riley, aff, `${branch}: toll not re-applied`);
  }
});

test("170 scene 286: softened line only on dual Olivia turn-away, else verbatim L9989", () => {
  const plain = C.resolveLine("act10_s286", mk(0));
  assert.equal(plain.text, SC.act910Scene(286).prose[0].text);
  const one = C.resolveLine("act10_s286", mk(0, { olivia_repair_turnaway: true }));
  assert.equal(one.text, plain.text);
  const both = C.resolveLine("act10_s286", mk(0, { olivia_repair_turnaway: true, olivia_home_turnaway: true }));
  assert.equal(both.text, SC.SCENE_286_SOFTENED.text);
  assert.equal(both.speaker, "Olivia");
  assert.equal(both.choices[0].next, "act10_s287");
});

test("172 storySceneIndex exact through 217-293; slot header shows Scene N/293", () => {
  for (const info of N.ACT9_10_SCENE_NODES) {
    const save = mk(0, { [`${info.base}_done`]: true });
    assert.equal(SS.storySceneIndex(save), info.scene, `scene ${info.scene}`);
  }
  // Hold on: 255 skipped is not done, so the index stays exact at 254, then 256.
  assert.equal(SS.storySceneIndex(mk(0, { act9_s254_done: true, act9_s255_skipped: true })), 254);
  assert.equal(SS.storySceneIndex(mk(0, { act9_s254_done: true, act9_s255_skipped: true, act10_s256_done: true })), 256);
  const rec = SS.writeSlot(1, mk(0, { act10_s293_done: true }), { storage: { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), removeItem: (k) => mem.delete(k) } });
  assert.equal(rec.sceneIndex, 293);
  assert.match(SS.slotHeader(rec), /Scene 293\/293$/);
});

test("173 Journal Endings: unlock on finale, replay keeps it unlocked; overlay shows 253-255/288-293 state", () => {
  const { st } = walk("Let her go");
  const catalog = E.endingCatalog(st.save);
  assert.equal(catalog.find((r) => r.id === "TRUE").reached, true);
  // Replay the summary (Journal button path): same ending, still reached, no dup state.
  useGame.getState().playEnding();
  const again = useGame.getState();
  assert.equal(again.ending.ending25, "TRUE");
  assert.equal(E.endingCatalog(again.save).filter((r) => r.reached).length, 1);
  assert.equal(E.markEndingSeen(again.save, "TRUE"), again.save); // idempotent
  const overlay = readFileSync(new URL("../src/game/overlay.tsx", import.meta.url), "utf8");
  assert.match(overlay, /Alexa choice \(scenes 253–255\)/);
  assert.match(overlay, /Finale \(scenes 288–293\)/);
  assert.match(overlay, /act10_s293_done/);
});

test("174 Conversation Log: cap/session locks hold across the finale; headers exact", () => {
  const { st } = walk("Let her go");
  assert.equal(st.log.length, CL.LOG_CAP); // 500 lines + 77 choices, last 200 kept (L2)
  assert.equal(st.log.at(-1).kind, "choice");
  assert.equal(st.log.at(-1).scene, 293);
  const scenesInLog = st.log.map((e) => e.scene);
  for (let i = 1; i < scenesInLog.length; i++) assert.ok(scenesInLog[i] >= scenesInLog[i - 1]);
  assert.match(CL.sceneHeader({ scene: 254, place: "dungeon" }), /^Scene 254 · Act 9 · /);
  assert.match(CL.sceneHeader({ scene: 293, place: "city" }), /^Scene 293 · Act 10 · /);
  assert.equal(CL.canOpenLog("dialogue"), true);
  assert.equal(CL.canOpenLog("journal"), false); // L5/L8 unchanged
  // Session-only: the log is not part of the Save (partialize keeps save only).
  assert.ok(!("log" in st.save));
});

test("176 Credits trigger: post-ending card -> Title Credits view; Return to Title -> menu", () => {
  walk("Let her go");
  useGame.getState().showCreditsFromEnding();
  let st = useGame.getState();
  assert.equal(st.mode, "title"); assert.equal(st.titleAtMenu, true);
  assert.equal(st.titleCredits, true); assert.equal(st.ending, null);
  assert.deepEqual(st.log, []);
  // No ending card -> no-op; plain toTitle clears the credits flag (menu).
  useGame.getState().showCreditsFromEnding();
  assert.equal(useGame.getState().titleCredits, true);
  useGame.getState().toTitle();
  assert.equal(useGame.getState().titleCredits, false);
  // Overlay wiring: Title opens on Credits when flagged; ending card has the button.
  const overlay = readFileSync(new URL("../src/game/overlay.tsx", import.meta.url), "utf8");
  assert.match(overlay, /titleCredits \? "credits"/);
  assert.match(overlay, /showCreditsFromEnding/);
  assert.match(overlay, />\s*Credits\s*</);
});

test("177 save compatibility: Act I/II and legacy saves load cleanly, then enter 217", () => {
  // Act II-complete v2 save with no Act IX-X flags at all.
  const act2 = mk(120, { act2_s077_done: true, mirror_dead: true });
  const normalized = L.normalizeSave(act2);
  assert.equal(SS.storySceneIndex(normalized), 77);
  reset(normalized);
  assert.equal(useGame.getState().saveToSlot(1), true);
  useGame.setState({ save: mk(0), mode: "play", node: null });
  assert.equal(useGame.getState().loadFromSlot(1), true);
  assert.equal(useGame.getState().save.flags.act2_s077_done, true);
  useGame.getState().openTalk(N.ACT9_10_ENTRY_NODE);
  assert.equal(useGame.getState().mode, "dialogue");
  assert.equal(useGame.getState().node, "act9_s217");
  // Legacy v1 (Grok -20..100 affinity, missing tally/fields) migrates and loads.
  const legacy = { ...C.freshSave(), version: 1, started: true, day: 9,
    affinity: Object.fromEntries(WOMEN.map((w) => [w, 15])) };
  delete legacy.tally; delete legacy.play_seconds; delete legacy.walkedCollectors;
  const migrated = L.normalizeSave(legacy);
  assert.equal(migrated.version, D.SAVE_VERSION);
  assert.ok(WOMEN.every((w) => Number.isFinite(migrated.affinity[w])));
  assert.ok(migrated.tally && Array.isArray(migrated.tally.skippableAttended));
  reset(migrated);
  useGame.getState().openTalk(N.ACT9_10_ENTRY_NODE);
  assert.equal(useGame.getState().node, "act9_s217");
  // A late-game save round-trips through a slot with flags/ending unlock intact.
  const { st } = walk("Hold on");
  reset(st.save); // clears mem incl. ledger; save itself carries the flags
  assert.equal(useGame.getState().saveToSlot(2), true);
  useGame.setState({ save: mk(0), mode: "play", node: null, ending: null });
  assert.equal(useGame.getState().loadFromSlot(2), true);
  const loaded = useGame.getState().save;
  assert.equal(E.alexaChoice(loaded), "hold");
  assert.equal(SS.storySceneIndex(loaded), 293);
  assert.ok(Object.keys(loaded.flags).some((f) => f.startsWith("ending_seen_")));
});

test("178 Dec 19 locks untouched: no node/ending effect modifies combat, affinity or rounding", () => {
  // Every Act IX-X choice effect is a flag: no affinity/money/xp/combat/journal.
  for (const [id, line] of Object.entries(N.ACT9_10_LINES))
    for (const c of line.choices ?? [])
      for (const e of c.effects ?? []) assert.equal(e.op, "flag", `${id} ${c.label} ${e.op}`);
  // Locked Dec 19 Dream Weaving costs, live through sheet().
  assert.equal(GRID.WEAVINGS.bow.deCost, 7, "Recall Volley 7 DE");
  assert.equal(GRID.WEAVINGS.staff.deCost, 8, "Lull Wave 8 DE");
  assert.equal(GRID.weavingCost("bow", 6), 7);
  assert.equal(GRID.weavingCost("staff", 6), 8);
  const bowSave = mk(0); bowSave.gear = { ...bowSave.gear, weapon: "bow" };
  const staffSave = mk(0); staffSave.gear = { ...staffSave.gear, weapon: "staff" };
  assert.equal(L.sheet(bowSave).weaveCost, 7);
  assert.equal(L.sheet(staffSave).weaveCost, 8);
  // Affinity locks: range, pop-up deltas, per-event cap, rounding/clamp.
  assert.deepEqual({ ...D.AFFINITY_RANGE }, { min: -500, max: 500 });
  assert.deepEqual({ ...DLG.POPUP_DELTA }, { stay: 5, help: 10, leave: -15 });
  assert.equal(DLG.EVENT_CAP, 10);
  assert.equal(DLG.capDelta("flavor", 99), 10);
  assert.equal(DLG.capDelta("leave", -15), -15);
  assert.equal(AFF.clampAffinity(999), 500);
  assert.equal(AFF.clampAffinity(-999), -500);
  assert.equal(AFF.roundAffinity(1.23456), Math.round(1.23456 * 10 ** D.AFFINITY_DECIMALS) / 10 ** D.AFFINITY_DECIMALS);
  assert.equal(AFF.scaleDelta("riley", "flavor", 10, true), 11.5); // canon bonus after cap, no multiplier
  // Walking the finale changes no affinity on the Let-her-go path.
  const { st } = walk("Let her go", mk(200));
  assert.ok(WOMEN.every((w) => st.save.affinity[w] === 200));
});
