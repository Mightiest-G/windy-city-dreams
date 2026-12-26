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
  assert.deepEqual(ACT2_SCENES.map((s) => s.scene), [39, 40, 41, 43, 44, ...NEW, 73, 74, 75, 76, 77]);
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
  const chainNext = { 44: "act2_s045" }; // GM fix: 45-77 split, terminal ends dialogue
  for (const s of ACT2_SCENES.filter((x) => x.scene >= 44 && x.scene <= 72)) {
    const b = base(s.scene);
    s.lines.forEach((l, i) => {
      const node = C.LINES[i === 0 ? b : `${b}_${i + 1}`];
      assert.ok(node, `${b} line ${i + 1}`);
      assert.equal(node.text, l.text, `${b} line ${i + 1} text verbatim`);
      assert.equal(node.speaker, display[l.speaker], `${b} line ${i + 1} speaker`);
      for (const c of node.choices ?? []) assert.ok(!(c.effects ?? []).some((e) => e.op === "combat"), `${b} adds no fight`);
      if (node.wheel) assert.equal(s.scene, 53, "only scene 53 has a wheel in 45-72");
      else if (i < s.lines.length - 1) assert.equal(node.next ?? node.choices?.[0]?.next, `${b}_${i + 2}`, `${b} line ${i + 1} next`);
    });
    const terminal = C.LINES[`${b}_${s.lines.length}`];
    assert.ok(terminal.choices?.length, `${b} terminal choices`);
    for (const c of terminal.choices) assert.equal(c.next, chainNext[s.scene], `${b} terminal next`);
    if (terminal.endPopup) assert.equal(terminal.endPopup.doneFlag, `${b}_done`);
    else assert.ok(terminal.choices.some(c=>(c.effects??[]).some(e=>e.op==="flag"&&e.id===`${b}_done`)), `${b}_done flag`);
    assert.equal(S.GROK_SCENES[b], s.scene, `GROK_SCENES ${b}`);
    assert.equal(S.grokScene(`${b}_2`), s.scene, `grokScene ${b}_2 variant`);
  }
  // Gaps: existing scenes keep their own nodes and are not chain links.
  for (const [node, n] of [["amber_lookbook", 50], ["anya_room", 52], ["amber_failed", 57], ["jess_door", 60], ["sarah_flyers", 64], ["riley_home", 65], ["lily_bench", 66], ["olivia_criticism", 67]]) {
    assert.ok(C.LINES[node], `${node} still exists`);
    assert.equal(S.GROK_SCENES[node], n, `${node} scene ${n}`);
    assert.equal(C.LINES[base(n)], undefined, `no duplicate act2 node for existing scene ${n}`);
  }
  assert.ok(C.LINES.act2_s073, "scene 73 wired task 141");
});

test("127/124 end pop-ups 53/48 fire at scene end via scaled store path", () => {
  for (const [scene,who,opts] of [[53,"anya",["stay","leave"]],[48,"sarah",["help","leave"]]]) {
    const term=Object.values(C.LINES).find(l=>l.endPopup?.scene===scene);
    assert.ok(term); assert.equal(term.endPopup.target,who); assert.deepEqual(term.endPopup.options,opts);
  }
  // 53 wheel no longer opens pop-up immediately
  let st=open(mk({act2_s051_done:true,anya_room_done:true},{anya:0}),"act2_s053");
  useGame.getState().pickChoice("Continue");
  for(let i=0;i<5;i++) useGame.getState().advanceLine();
  assert.equal(useGame.getState().node,"act2_s053_7");
  useGame.getState().pickFlavor("witty"); st=useGame.getState();
  assert.notEqual(st.mode,"popup"); assert.ok(st.save.affinity.anya>0);
});
test("121-140 split walk: each scene ends in play, done flag set", () => {
  for (const n of [45,46,49,68,72]) {
    open(mk({mirror_dead:true,act2_s044_done:true}),base(n));
    walk(); const st=useGame.getState();
    assert.equal(st.mode,"play",base(n)); assert.ok(st.save.flags[`${base(n)}_done`],base(n));
  }
});
test("121-140 interacts gating story order incl existing scenes", () => {
  const live=(scene,save)=>interacts(scene).filter(i=>i.when(save)&&i.id.startsWith("act2-s")).map(i=>i.id);
  assert.deepEqual(live("basement",mk({mirror_dead:true,act2_s045_done:true})),["act2-s046"]);
  assert.deepEqual(live("basement",mk({act2_s049_done:true})),[]); // 50 not resolved
  assert.deepEqual(live("basement",mk({act2_s049_done:true,amber_lookbook_done:true})),["act2-s051"]);
  const quiet=(save)=>interacts("factory").some(i=>i.id==="quiet"&&i.when(save));
  // GM5: Quiet floor restored to act2_s044_done.
  assert.ok(!quiet(mk({mirror_dead:true})));
  assert.ok(!quiet(mk({act2_s044_done:true}))); assert.ok(quiet(mk({act2_s044_done:true,mirror_dead:true})));
});
