// GM batch 3, tasks 121-140: Act II scenes 45, 46, 47, 48, 49, 51, 53, 54, 55, 56,
// 58, 59, 61, 62, 63, 68, 69, 70, 71, 72 wired verbatim from
// docs/story-packs/act2_v1_1b/wcd_act2_script.v1_1b.json, chained sequentially after
// scene 44 and skipping existing scenes 50, 52, 57, 60, 64-67. Scene 45 identification
// pending confirmation (like 43/44); scene 53 wheel + Stay/Leave pop-up and scene 48
// Help/Leave pop-up wired from the JSON (ADAPTED text flagged, never verbatim); no
// second fights. Behavioral: gen/content lines vs JSON, chain links, done flags,
// store walk 45 -> 72, interacts gating in order.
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
const { useGame } = await import("../src/game/store.ts");
const JSON_SRC = JSON.parse(readFileSync(new URL("../docs/story-packs/act2_v1_1b/wcd_act2_script.v1_1b.json", import.meta.url), "utf8"));
const NEW = [45, 46, 47, 48, 49, 51, 53, 54, 55, 56, 58, 59, 61, 62, 63, 68, 69, 70, 71, 72];
const base = (n) => `act2_s${String(n).padStart(3, "0")}`;
const mk = (flags = {}, aff = {}) => ({ ...C.freshSave(), started: true, day: 6, slot: "afternoon", flags, affinity: { ...C.freshSave().affinity, ...aff } });
const open = (save, node) => { useGame.setState({ save, mode: "play", node: null, popup: null, toast: null, postWheel: null, banner: null, log: [], logOpen: false }); useGame.getState().openTalk(node); return useGame.getState(); };
// Walk dialogue until play mode: Continue/first choice, empathetic at a wheel,
// Stay at a pop-up. Fails the walk if combat ever starts (no second fights).
const walk = (max = 600) => {
  const visited = [];
  for (let i = 0; i < max; i++) {
    const st = useGame.getState();
    assert.notEqual(st.mode, "combat", "chain never starts a fight");
    if (st.mode === "popup") {
      if (st.toast) useGame.getState().clearToast();
      useGame.getState().popupChoose("stay");
      continue;
    }
    if (st.mode !== "dialogue" || !st.node) break;
    visited.push(st.node);
    const line = C.resolveLine(st.node, st.save);
    if (line?.wheel) useGame.getState().pickFlavor("empathetic");
    else if (line?.choices?.length) useGame.getState().pickChoice(line.choices[0].label);
    else useGame.getState().advanceLine();
  }
  return visited;
};

test("121-140 act2.gen.ts: scenes verbatim vs JSON, 39-44 preserved, metadata carried", () => {
  assert.deepEqual(ACT2_SCENES.map((s) => s.scene), [39, 40, 41, 43, 44, ...NEW]);
  for (const s of ACT2_SCENES) {
    const j = JSON_SRC.scenes.find((x) => x.scene === s.scene);
    assert.ok(j, `scene ${s.scene} in JSON`);
    assert.equal(s.heading, j.heading);
    assert.equal(s.mandatory, j.mandatory);
    assert.deepEqual(s.lines, j.lines.map((l) => ({ speaker: l.speaker, text: l.text, src: l.src, prov: l.prov })), `scene ${s.scene} lines verbatim`);
    assert.ok(s.lines.every((l) => l.prov === "verbatim"), `scene ${s.scene} prose verbatim`);
  }
  assert.equal(ACT2_SCENES.find((s) => s.scene === 45).identification, "pending-confirmation", "45 pending like 43/44");
  for (const n of NEW.filter((x) => x !== 45)) assert.equal(ACT2_SCENES.find((s) => s.scene === n).identification, undefined, `scene ${n} not flagged`);
  // Wheel/pop-up/followon/next/notes carried verbatim for 45+; ADAPTED flagged in-band.
  for (const n of NEW) {
    const s = ACT2_SCENES.find((x) => x.scene === n);
    const j = JSON_SRC.scenes.find((x) => x.scene === n);
    assert.deepEqual(s.next, j.next, `scene ${n} next`);
    assert.deepEqual(s.notes, j.notes, `scene ${n} notes`);
    assert.deepEqual(s.wheel, j.wheel, `scene ${n} wheel`);
    assert.deepEqual(s.popup, j.popup, `scene ${n} popup`);
    assert.deepEqual(s.followon, j.followon, `scene ${n} followon`);
  }
  const s53 = ACT2_SCENES.find((s) => s.scene === 53);
  assert.equal(s53.wheel.woman, "anya");
  assert.equal(s53.wheel.options.find((o) => o.canon).prov, "verbatim", "53 canon option verbatim");
  assert.ok(s53.wheel.options.filter((o) => !o.canon).every((o) => o.prov === "adapted"), "53 non-canon options ADAPTED");
  assert.equal(s53.popup.ui_labels_src, "ADAPTED");
  assert.equal(ACT2_SCENES.find((s) => s.scene === 48).popup.ui_labels_src, "ADAPTED");
  assert.deepEqual(NEW.filter((n) => ACT2_SCENES.find((s) => s.scene === n).followon), [53, 58, 61], "followons 53/58/61");
});

test("121-140 chained Line nodes: verbatim text/speaker, sequential links over gaps, done flags, no fights", () => {
  const display = { narr: "Alex", alex: "Alex", alexa: "Alexa", real_alex: "Real Alex", mom: "Mom", anya: "Anya", amber: "Amber", riley: "Riley", sarah: "Sarah", customer: "Customer", manager: "Manager", date_girl: "Date Girl", memory_voice: "Memory Voice" };
  const chainNext = { 44: "act2_s045", 45: "act2_s046", 46: "act2_s047", 47: "act2_s048", 48: "act2_s049", 49: "act2_s051", 51: "act2_s053", 53: "act2_s054", 54: "act2_s055", 55: "act2_s056", 56: "act2_s058", 58: "act2_s059", 59: "act2_s061", 61: "act2_s062", 62: "act2_s063", 63: "act2_s068", 68: "act2_s069", 69: "act2_s070", 70: "act2_s071", 71: "act2_s072", 72: undefined };
  for (const s of ACT2_SCENES.filter((x) => x.scene >= 44)) {
    const b = base(s.scene);
    s.lines.forEach((l, i) => {
      const node = C.LINES[i === 0 ? b : `${b}_${i + 1}`];
      assert.ok(node, `${b} line ${i + 1}`);
      assert.equal(node.text, l.text, `${b} line ${i + 1} text verbatim`);
      assert.equal(node.speaker, display[l.speaker], `${b} line ${i + 1} speaker`);
      for (const c of node.choices ?? []) assert.ok(!(c.effects ?? []).some((e) => e.op === "combat"), `${b} adds no fight`);
      if (node.wheel) assert.equal(s.scene, 53, "only scene 53 has a wheel in 45-72");
      else if (i < s.lines.length - 1) assert.equal(node.next, `${b}_${i + 2}`, `${b} line ${i + 1} next`);
    });
    const terminal = C.LINES[`${b}_${s.lines.length}`];
    assert.ok(terminal.choices?.length, `${b} terminal choices`);
    for (const c of terminal.choices) {
      assert.equal(c.next, chainNext[s.scene], `${b} terminal chains to ${chainNext[s.scene]}`);
      assert.ok(c.effects.some((e) => e.op === "flag" && e.id === `${b}_done`), `${b}_done flag`);
    }
    assert.equal(S.GROK_SCENES[b], s.scene, `GROK_SCENES ${b}`);
    assert.equal(S.grokScene(`${b}_2`), s.scene, `grokScene ${b}_2 variant`);
  }
  // Gaps: existing scenes keep their own nodes and are not chain links.
  for (const [node, n] of [["amber_lookbook", 50], ["anya_room", 52], ["amber_failed", 57], ["jess_door", 60], ["sarah_flyers", 64], ["riley_home", 65], ["lily_bench", 66], ["olivia_criticism", 67]]) {
    assert.ok(C.LINES[node], `${node} still exists`);
    assert.equal(S.GROK_SCENES[node], n, `${node} scene ${n}`);
    assert.equal(C.LINES[base(n)], undefined, `no duplicate act2 node for existing scene ${n}`);
  }
  assert.equal(C.LINES.act2_s073, undefined, "scene 73 out of scope");
});

test("127 scene 53 wheel: ADAPTED options, canon verbatim, reaction nodes, Stay/Leave pop-up via store", () => {
  const s53 = ACT2_SCENES.find((s) => s.scene === 53);
  const wheelNode = C.LINES.act2_s053_7;
  assert.equal(wheelNode.wheel.scene, 53);
  assert.equal(wheelNode.text, s53.lines[6].text, "wheel on the L2302 line, text verbatim");
  for (const o of s53.wheel.options) {
    assert.equal(wheelNode.wheel.outcome[o.flavor], o.text, `${o.flavor} outcome label`);
    const rxn = C.LINES[`act2_s053_${o.flavor}`];
    assert.ok(rxn, `${o.flavor} reaction node`);
    assert.equal(rxn.next, "act2_s053_8", `${o.flavor} rejoins chain at canon reaction line`);
    assert.equal(S.grokScene(`act2_s053_${o.flavor}`), 53);
    if (o.canon) assert.equal(rxn.text, o.text, "canon node is the verbatim option only; reactions play in-chain");
    else assert.equal(rxn.text, [o.text, ...o.reaction.map((r) => r.text)].join(" "), `${o.flavor} ADAPTED option+reaction verbatim from JSON`);
  }
  // Store: witty scores Anya, pop-up offers stay/leave, Stay lands on the reaction node.
  let st = open(mk({ act2_s051_done: true }, { anya: 0 }), "act2_s053");
  for (let i = 0; i < 6; i++) useGame.getState().advanceLine();
  st = useGame.getState();
  assert.equal(st.node, "act2_s053_7");
  useGame.getState().pickFlavor("witty"); st = useGame.getState();
  assert.ok(st.save.affinity.anya > 0, "witty raw +10 scores Anya");
  assert.equal(st.mode, "popup", "Stay/Leave pop-up after the wheel");
  assert.deepEqual(st.popup.options, ["stay", "leave"]);
  assert.equal(st.popup.target, "anya");
  if (st.toast) useGame.getState().clearToast();
  const before = useGame.getState().save.affinity.anya;
  useGame.getState().popupChoose("stay"); st = useGame.getState();
  assert.ok(st.save.affinity.anya > before, "Stay scores Anya");
  assert.equal(st.mode, "dialogue");
  assert.equal(st.node, "act2_s053_witty");
  useGame.getState().advanceLine(); st = useGame.getState();
  assert.equal(st.node, "act2_s053_8", "chain resumes at canon reaction");
});

test("124 scene 48 end pop-up as terminal choices: Help/Leave raw affinity + flags, Continue dismiss", () => {
  const s48 = ACT2_SCENES.find((s) => s.scene === 48);
  const terminal = C.LINES[`act2_s048_${s48.lines.length}`];
  assert.deepEqual(terminal.choices.map((c) => c.label), [...s48.popup.options.map((o) => o.label), "Continue"]);
  for (const [label, delta, flag] of [[s48.popup.options[0].label, 10, "act2_s048_help"], [s48.popup.options[1].label, -15, "act2_s048_leave"], ["Continue", 0, null]]) {
    let st = open(mk({ act2_s047_done: true }, { sarah: 0 }), "act2_s048");
    for (let i = 0; i < s48.lines.length - 1; i++) useGame.getState().advanceLine();
    st = useGame.getState();
    assert.equal(st.node, `act2_s048_${s48.lines.length}`);
    useGame.getState().pickChoice(label); st = useGame.getState();
    assert.equal(st.save.affinity.sarah, delta, `${label} raw affinity`);
    assert.ok(st.save.flags.act2_s048_done, "done flag");
    if (flag) assert.ok(st.save.flags[flag], flag);
    assert.equal(st.node, "act2_s049", "chains on to 49");
  }
});

test("121-140 store walk: 45 -> 72 in order, every done flag, ends in play, no combat", () => {
  let st = open(mk({ mirror_dead: true, act2_s044_done: true }, { anya: 0, sarah: 0 }), "act2_s045");
  assert.equal(st.mode, "dialogue");
  const visited = walk();
  st = useGame.getState();
  const totalLines = NEW.reduce((sum, n) => sum + ACT2_SCENES.find((s) => s.scene === n).lines.length, 0);
  assert.equal(visited.length, totalLines + 1, "every verbatim line once, plus the scene 53 canon wheel node");
  assert.equal(new Set(visited).size, visited.length, "no line repeats");
  for (const n of NEW) assert.ok(st.save.flags[`${base(n)}_done`], `${base(n)}_done`);
  for (const n of [50, 52, 57, 60, 64, 65, 66, 67]) assert.ok(!st.save.flags[`${base(n)}_done`], `gap scene ${n} not faked done`);
  assert.equal(st.mode, "play");
  assert.equal(st.node, null);
  assert.ok(st.save.flags.act2_s048_help, "walk took Help at 48");
});

test("121-140 interacts gating in order after act2_s044_done", () => {
  const where = (n) => (n === 45 ? "factory" : n <= 63 ? "basement" : "crossroads");
  const live = (scene, save) => interacts(scene).filter((i) => i.when(save) && i.id.startsWith("act2-s"));
  // Nothing in the new chain before 44 is done.
  for (const scene of ["factory", "basement", "crossroads"]) assert.deepEqual(live(scene, mk({ mirror_dead: true })), [], `no chain resume in ${scene} before 44`);
  NEW.forEach((n, i) => {
    const prev = i === 0 ? 44 : NEW[i - 1];
    const ready = mk({ mirror_dead: true, [`${base(prev)}_done`]: true });
    const hits = live(where(n), ready);
    assert.deepEqual(hits.map((h) => h.id), [`act2-s${String(n).padStart(3, "0")}`], `scene ${n} is the live resume after ${prev}`);
    assert.equal(hits[0].node, base(n));
    // Not live before its predecessor, and gone once done.
    assert.ok(!live(where(n), mk({ mirror_dead: true })).some((h) => h.node === base(n)), `scene ${n} gated on ${prev}`);
    const done = mk({ mirror_dead: true, [`${base(prev)}_done`]: true, [`${base(n)}_done`]: true });
    assert.ok(!live(where(n), done).some((h) => h.node === base(n)), `scene ${n} spent once done`);
  });
  // Quiet floor waits for the whole chain instead of competing with scene 45.
  const quiet = (save) => interacts("factory").some((i) => i.id === "quiet" && i.when(save));
  assert.ok(!quiet(mk({ mirror_dead: true, act2_s044_done: true })), "no quiet floor at 44");
  assert.ok(quiet(mk({ mirror_dead: true, act2_s072_done: true })), "quiet floor after 72");
});
