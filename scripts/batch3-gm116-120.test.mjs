// GM batch 3, tasks 116-120 (+108/109): Act II scenes 39/40/41/43/44 wired verbatim
// (mandatory, no wheel) as chained Line nodes; 39->40->41->mirror_gate (42),
// 43 after mirror_dead ->44 ->45 (tasks 121-140 continue the chain to 72, covered by
// scripts/batch3-tasks121-140.test.mjs); factory trigger gating;
// Help/Leave pop-ups for 18/26 before the wheel, Leave ends the scene (27 is
// NOT pre-wheel per GM review: its pop-up fires after the wheel);
// Sarah 22/27 invite labels flagged (no canon labels in the Act I script).
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { readFileSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
globalThis.window ??= globalThis;
const C = await import("../src/game/content.ts");
const { ACT2_SCENES } = await import("../src/game/act2.gen.ts");
const S = await import("../src/game/scenes.ts");
const { interacts } = await import("../src/game/logic.ts");
const { useGame, PRE_WHEEL_POPUP_SCENES } = await import("../src/game/store.ts");
const mk = (flags = {}, aff = {}) => ({ ...C.freshSave(), started: true, day: 6, slot: "afternoon", flags, affinity: { ...C.freshSave().affinity, ...aff } });
const open = (save, node) => { useGame.setState({ save, mode: "play", node: null, popup: null, toast: null, postWheel: null, banner: null, log: [], logOpen: false }); useGame.getState().openTalk(node); return useGame.getState(); };
// Walk a next-chain to its terminal Continue choice, then take it. Returns visited node ids.
const walkChain = () => {
  const visited = [];
  for (let i = 0; i < 200; i++) {
    const st = useGame.getState();
    if (st.mode !== "dialogue" || !st.node) break;
    visited.push(st.node);
    const line = C.resolveLine(st.node, st.save);
    if (line?.choices?.length) { useGame.getState().pickChoice(line.choices[0].label); break; }
    useGame.getState().advanceLine();
  }
  return visited;
};

test("116-120 act2.gen.ts: scenes 39/40/41/43/44 verbatim, mandatory, no wheel", () => {
  assert.deepEqual(ACT2_SCENES.slice(0, 5).map((s) => s.scene), [39, 40, 41, 43, 44]);
  assert.deepEqual(ACT2_SCENES.slice(0, 5).map((s) => s.lines.length), [11, 3, 4, 32, 25]);
  for (const s of ACT2_SCENES.slice(0, 5)) {
    assert.equal(s.mandatory, true, `scene ${s.scene} mandatory`);
    assert.ok(s.lines.every((l) => l.prov === "verbatim" && l.text && l.speaker), `scene ${s.scene} verbatim lines`);
  }
  // 43/44 identification pending confirmation; 39/40/41 are not flagged.
  assert.equal(ACT2_SCENES.find((s) => s.scene === 43).identification, "pending-confirmation");
  assert.equal(ACT2_SCENES.find((s) => s.scene === 44).identification, "pending-confirmation");
  assert.equal(ACT2_SCENES.find((s) => s.scene === 39).identification, undefined);
});

test("116-120 chained Line nodes preserve speaker/text and set _done flags", () => {
  const display = { narr: "Alex", alex: "Alex", alexa: "Alexa", real_alex: "Real Alex" };
  for (const s of ACT2_SCENES.slice(0, 5)) {
    const base = `act2_s${String(s.scene).padStart(3, "0")}`;
    s.lines.forEach((l, i) => {
      const node = C.LINES[i === 0 ? base : `${base}_${i + 1}`];
      assert.ok(node, `${base} line ${i + 1}`);
      assert.equal(node.text, l.text, `${base} line ${i + 1} text verbatim`);
      assert.equal(node.speaker, display[l.speaker], `${base} line ${i + 1} speaker`);
      assert.equal(node.wheel, undefined, `${base} has no wheel`);
      if (i < s.lines.length - 1) assert.equal(node.next, `${base}_${i + 2}`);
      else {
        assert.equal(node.choices.length, 1);
        assert.ok(node.choices[0].effects.some((e) => e.op === "flag" && e.id === `${base}_done`), `${base}_done`);
        assert.ok(!node.choices[0].effects.some((e) => e.op === "combat"), `${base} adds no fight`);
      }
    });
    assert.equal(S.GROK_SCENES[base], s.scene, `GROK_SCENES ${base}`);
    assert.equal(S.grokScene(`${base}_2`), s.scene, `grokScene ${base}_2 variant`);
  }
  // Chain joints: 39->40->41->mirror_gate (42); 43->44->45 (121-140 chain on to 72).
  const terminal = (base, n) => C.LINES[`${base}_${n}`].choices[0];
  assert.equal(terminal("act2_s039", 11).next, "act2_s040");
  assert.equal(terminal("act2_s040", 3).next, "act2_s041");
  assert.equal(terminal("act2_s041", 4).next, "mirror_gate");
  assert.equal(terminal("act2_s043", 32).next, "act2_s044");
  assert.equal(terminal("act2_s044", 25).next, "act2_s045");
  assert.ok(C.LINES.act2_s045, "scene 45 wired by task 121");
});

test("116-118 store walk: 39->40->41 lands on existing mirror_gate", () => {
  let st = open(mk({ alexa_met: true }), "act2_s039");
  assert.equal(st.mode, "dialogue"); assert.equal(st.node, "act2_s039");
  const v39 = walkChain(); st = useGame.getState();
  assert.equal(v39.length, 11); assert.ok(st.save.flags.act2_s039_done);
  assert.equal(st.node, "act2_s040");
  assert.equal(walkChain().length, 3); st = useGame.getState();
  assert.ok(st.save.flags.act2_s040_done); assert.equal(st.node, "act2_s041");
  assert.equal(walkChain().length, 4); st = useGame.getState();
  assert.ok(st.save.flags.act2_s041_done);
  assert.equal(st.mode, "dialogue"); assert.equal(st.node, "mirror_gate", "existing scene 42");
});

test("119/120 store walk: 43 prose -> 44 -> 45, no second Real Alex fight", () => {
  let st = open(mk({ alexa_met: true, mirror_dead: true }), "act2_s043");
  assert.equal(walkChain().length, 32); st = useGame.getState();
  assert.ok(st.save.flags.act2_s043_done); assert.equal(st.node, "act2_s044");
  assert.equal(st.mode, "dialogue", "prose only, no combat mode");
  assert.equal(walkChain().length, 25); st = useGame.getState();
  assert.ok(st.save.flags.act2_s044_done);
  assert.equal(st.mode, "dialogue"); assert.equal(st.node, "act2_s045", "chain continues into task 121");
});

test("116-120 factory trigger gating in interacts", () => {
  const ids = (save) => interacts("factory").filter((i) => i.when(save)).map((i) => i.id);
  const nodeOf = (save, id) => interacts("factory").find((i) => i.id === id && i.when(save))?.node;
  assert.ok(!ids(mk({})).includes("act2-approach"), "no approach before alexa_met");
  assert.equal(nodeOf(mk({ alexa_met: true }), "act2-approach"), "act2_s039", "first factory entry");
  assert.equal(nodeOf(mk({ alexa_met: true, act2_s039_done: true }), "act2-entrance"), "act2_s040", "resume 40");
  assert.equal(nodeOf(mk({ alexa_met: true, act2_s039_done: true, act2_s040_done: true }), "act2-hallway"), "act2_s041", "resume 41");
  assert.ok(!ids(mk({ alexa_met: true, act2_s039_done: true, act2_s040_done: true, act2_s041_done: true })).some((id) => id.startsWith("act2-")), "approach chain spent");
  assert.ok(!ids(mk({ alexa_met: true, mirror_dead: true })).includes("act2-approach"), "old saves past the mirror don't replay the approach");
  assert.ok(!ids(mk({ alexa_met: true })).includes("act2-real-alex"), "43 waits for mirror_dead");
  assert.equal(nodeOf(mk({ mirror_dead: true }), "act2-real-alex"), "act2_s043");
  assert.equal(nodeOf(mk({ mirror_dead: true, act2_s043_done: true }), "act2-reality-door"), "act2_s044", "resume 44");
  assert.ok(!ids(mk({ mirror_dead: true })).includes("quiet"), "quiet floor waits for the chain");
  assert.ok(!ids(mk({ mirror_dead: true, act2_s043_done: true, act2_s044_done: true })).includes("quiet"), "quiet floor waits past 44 (tasks 121-140)");
  assert.ok(ids(mk({ mirror_dead: true, act2_s045_done: true, act2_s072_done: true })).includes("quiet"), "quiet floor after 72");
});

test("108 pop-ups for 18/26 sit before the wheel; Leave ends the scene", () => {
  assert.deepEqual([...PRE_WHEEL_POPUP_SCENES], [18, 26]);
  for (const [node, scene, who] of [["lily_lockout", 18, "lily"], ["lily_sink", 26, "lily"]]) {
    let st = open(mk({ [node]: true }, { [who]: 0 }), node);
    assert.equal(st.mode, "dialogue", `${node} scene text first`);
    assert.ok(st.popup?.preWheel && !st.popup.ready && st.popup.scene === scene, `${node} pop-up parked`);
    assert.deepEqual(st.popup.options, ["help", "leave"]);
    useGame.getState().pickFlavor("empathetic"); st = useGame.getState();
    assert.equal(st.save.affinity[who], 0, `${node} wheel blocked before pop-up`);
    assert.ok(!st.save.flags[`${node}_done`]);
    useGame.getState().advanceLine(); st = useGame.getState();
    assert.equal(st.mode, "popup", `${node} Continue opens pop-up before wheel`);
    useGame.getState().popupChoose("leave"); st = useGame.getState();
    assert.ok(st.popup?.armed, `${node} Leave arms first`);
    useGame.getState().popupChoose("leave"); st = useGame.getState();
    assert.equal(st.mode, "play", `${node} Leave ends scene, wheel never plays`);
    assert.equal(st.node, null); assert.equal(st.postWheel, null);
    assert.ok(st.save.flags[`${node}_done`], `${node} done flag`);
    assert.ok(!st.save.flags[node], `${node} invite flag cleared`);
    assert.equal(st.save.slot, "evening", `${node} slot spent`);
    assert.ok(st.save.affinity[who] < 0, `${node} Leave affinity hit`);
    assert.equal(st.save.tally.leaves, 1, `${node} Leave counted`);
  }
});

test("108 Help returns to the wheel, no second pop-up (18); scene 27 pop-up after wheel", () => {
  let st = open(mk({ lily_lockout: true }, { lily: 0 }), "lily_lockout");
  useGame.getState().advanceLine();
  useGame.getState().popupChoose("help"); st = useGame.getState();
  assert.equal(st.mode, "dialogue"); assert.equal(st.node, "lily_lockout");
  assert.equal(st.save.affinity.lily, 10, "Help +10 before wheel");
  useGame.getState().pickFlavor("empathetic"); st = useGame.getState();
  assert.equal(st.popup, null, "no post-wheel pop-up for scene 18");
  assert.equal(st.save.affinity.lily, 20, "empathetic +10 on top");
  assert.ok(st.save.flags.lily_lockout_done);

  // GM review: scene 27 is NOT pre-wheel — no pop-up is parked before the
  // wheel; the wheel plays first and the pop-up fires after it, as usual.
  st = open(mk({ sarah_reform: true }, { sarah: 0 }), "sarah_reform");
  assert.equal(st.mode, "dialogue"); assert.equal(st.node, "sarah_reform");
  assert.equal(st.popup, null, "scene 27 parks no pre-wheel pop-up");
  useGame.getState().pickFlavor("direct"); st = useGame.getState();
  assert.ok(st.save.flags.sarah_reform_done, "scene 27 wheel played first");
  assert.ok(st.popup && st.popup.scene === 27 && !st.popup.preWheel, "scene 27 pop-up fires after the wheel");
  assert.deepEqual(st.popup.options, ["help", "leave"]);
  if (st.toast) useGame.getState().clearToast();
  useGame.getState().popupDismiss(); st = useGame.getState();
  assert.equal(st.popup, null, "scene 27 post-wheel pop-up dismisses");
});

test("109 Sarah 22/27 invite labels: no canon labels, generic flagged pending", () => {
  const beat = (id) => C.THREADS.flatMap((t) => t.beats).find((b) => b.id === id);
  for (const id of ["sarah_protest_invite", "sarah_reform_invite"]) {
    assert.deepEqual(beat(id).choices.map((c) => c.label), ["I'm in.", "Not this time."], id);
  }
  const content = readFileSync(new URL("../src/game/content.ts", import.meta.url), "utf8");
  assert.match(content, /Task 109: WCD_Act1_script\.v4_2b\.md scenes 22\/27 carry no canon invite reply labels/);
  assert.match(content, /flagged PENDING Gabriel — not canon/);
});
