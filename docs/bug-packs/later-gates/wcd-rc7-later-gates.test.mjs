// rc7-later-gates: Story Editor later-gates handoff v4.3.3 (GM approved for handoff Dec 5, 2026, 4:00 PM CT; the five
// ADAPTED lines user approved). Home >= +20 and Act VIII repair >= +40 turn-aways, phase skips, no scoring on skipped
// scenes, per-scene variants, scene 52 still on hold, and old-save migration. Second date >= 0 is re-checked here too.
// Standalone: imports src/game only (no src/qs-loader.ts, no src/lib).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createJiti } from "jiti";

const mem = new Map();
globalThis.localStorage ??= {
  getItem: (k) => mem.get(k) ?? null,
  setItem: (k, v) => void mem.set(k, String(v)),
  removeItem: (k) => void mem.delete(k),
};
globalThis.window ??= globalThis;
const jiti = createJiti(import.meta.url);
const { BUILD_TAG } = await jiti.import("../src/game/build.ts");
const C = await jiti.import("../src/game/content.ts");
const { normalizeSave } = await jiti.import("../src/game/logic.ts");
const D = await jiti.import("../src/game/dialogue.ts");
const S = await jiti.import("../src/game/scenes.ts");
const A = await jiti.import("../src/game/affinity.ts");
const A2 = await jiti.import("../src/game/act2-v11a.ts");
const ED = await jiti.import("../src/game/endings.data.ts");
const L = await jiti.import("../src/game/later-gates.ts");
const { useGame } = await jiti.import("../src/game/store.ts");
const code = (f) =>
  readFileSync(new URL(`../src/game/${f}`, import.meta.url), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:"'`])\/\/.*$/gm, "$1");

const { LINES, resolveLine, freshSave } = C;
const WOMEN = ED.WOMEN;
const mk = (aff = {}, flags = {}, patch = {}) => {
  const s = { ...freshSave(), started: true, slot: "morning", ...patch };
  return { ...s, affinity: { ...s.affinity, ...aff }, flags: { ...s.flags, ...flags } };
};
const row = (id) => L.laterGateById(id);
const HOME_ENFORCED = ["riley", "amber", "lily", "jess", "sarah", "olivia"];
// Source: Story Editor loc/en.later_gates.v4_3_3.json (file sha256 d3ae1ccb...ec33); compact JSON in shipped order.
const LOC_CANONICAL_SHA = "bea4ba5bb758f8d3aef727fb02b7dcae83c60b0651c809e0c05f957a17c451d2";
const SPEC_TABLE = {
  anya_home_052: { scene: 52, skip: [53], still: [54, 55] },
  riley_home_065: { scene: 65, skip: [], still: [] },
  amber_home_083: { scene: 83, skip: [], still: [] },
  sarah_home_093: { scene: 93, skip: [94], still: [] },
  lily_home_134: { scene: 134, skip: [135, 136, 137], still: [138, 139, 140, 141, 142, 143, 144] },
  jess_home_166: { scene: 166, skip: [167, 168, 169, 170, 171, 172], still: [] },
  jess_repair_192: { scene: 192, skip: [], still: [] },
  riley_repair_193: { scene: 193, skip: [194], still: [] },
  sarah_repair_195: { scene: 195, skip: [196], still: [] },
  olivia_repair_197: { scene: 197, skip: [198, 199], still: [200] },
  amber_repair_201: { scene: 201, skip: [202, 203, 204], still: [] },
  olivia_home_205: { scene: 205, skip: [206], still: [207] },
  anya_repair_208: { scene: 208, skip: [209, 210, 211], still: [212, 213] },
  lily_repair_214: { scene: 214, skip: [215, 216], still: [] },
};

test("BUILD_TAG is rc7-later-gates", () => assert.equal(BUILD_TAG, "rc7-later-gates"));

test("data is the v4.3.3 handoff verbatim: 14 gates, 47 loc keys, canonical loc sha, every line key resolves", () => {
  assert.equal(L.LATER_GATES.length, 14);
  assert.equal(Object.keys(L.LATER_GATES_LOC).length, 47);
  assert.equal(createHash("sha256").update(JSON.stringify(L.LATER_GATES_LOC)).digest("hex"), LOC_CANONICAL_SHA);
  for (const g of L.LATER_GATES) {
    assert.equal(g.turnaway.length, 3, g.id);
    assert.equal(g.turnaway[2].speaker, "Alex", `${g.id} line 3 is Alex narration`);
    for (const ln of g.turnaway) assert.equal(typeof L.LATER_GATES_LOC[ln.key], "string", ln.key);
  }
  for (const v of Object.values(L.LATER_VARIANTS)) assert.equal(typeof L.LATER_GATES_LOC[v.key], "string", v.key);
  assert.throws(() => L.laterLoc("LOC_S140_LILY_AFTER_TURNAWAY_01"), /missing loc key/, "L1 dropped 140/143/144 variants");
});

test("the five user-approved lines ship exactly as approved", () => {
  const T = L.LATER_GATES_LOC;
  assert.equal(T.LOC_S138_LILY_BRIDGE_01, "I know I said I couldn't the other night. I just needed to see you anyway. Being alone is...");
  assert.equal(T.LOC_S286_OLIVIA_AFTER_TURNAWAY_01, "Don't make a thing of it. I told you to go. Twice. You came back anyway. That's… noted.");
  assert.equal(T.LOC_S052_ANYA_LATER_AFTER_TURNAWAY_01, "The song is still unfinished. I didn't let you in last time. The chair can wait.");
  assert.equal(T.LOC_S214_LILY_TURNAWAY_02, "Tonight it doesn't feel like a thank-you. It feels like a habit.");
  assert.equal(T.LOC_S054_ALEXA_AFTER_TURNAWAY_01, "Don't flatter yourself. I just needed a break from watching you get a door shut in your face. It was nauseating.");
});

test("thresholds: second date 0, home +20, repair +40; gate scenes match GATE_SCENES", () => {
  assert.deepEqual({ ...ED.GATES }, { secondDate: 0, home: 20, actVIIIRepair: 40 });
  for (const g of L.LATER_GATES) {
    assert.equal(g.threshold, g.gate === "home" ? 20 : 40, g.id);
    assert.equal(g.threshold, ED.GATES[L.laterGateId(g)], g.id);
    assert.equal(ED.GATE_SCENES[L.laterGateId(g)][g.woman], g.scene, g.id);
    assert.equal(SPEC_TABLE[g.id].scene, g.scene, g.id);
    assert.deepEqual(g.turnawayFlags, [`${g.woman}_${g.gate}_done`, `${g.woman}_${g.gate}_turnaway`]);
    assert.deepEqual(g.passFlags, [`${g.woman}_${g.gate}_done`, `${g.woman}_${g.gate}_played`]);
  }
});

test("GATES_ENFORCED: second date all seven, home six (no anya while 52 holds), repair all seven; 52 mode is hold", () => {
  assert.deepEqual(ED.GATES_ENFORCED.secondDate, WOMEN);
  assert.deepEqual([...ED.GATES_ENFORCED.home], HOME_ENFORCED);
  assert.equal(ED.GATES_ENFORCED.home.includes("anya"), false);
  assert.deepEqual(ED.GATES_ENFORCED.actVIIIRepair, WOMEN);
  assert.equal(A2.ACT2_ANYA_HOME_MODE, "hold");
  assert.equal(A2.anyaHomeMode(), "hold");
});

test("second date (all seven): at 0 plays, at -1 and -0.1 skips; home / repair never use the second-date skip", () => {
  for (const w of WOMEN) {
    const scene = ED.GATE_SCENES.secondDate[w];
    assert.equal(A.enterGateScene(mk({ [w]: 0 }), scene, w).skipped, false, `${w} at 0`);
    assert.equal(A.enterGateScene(mk({ [w]: -1 }), scene, w).skipped, true, `${w} at -1`);
    assert.equal(A.enterGateScene(mk({ [w]: -0.1 }), scene, w).skipped, true, `${w} at -0.1`);
    for (const gate of ["home", "actVIIIRepair"]) {
      const e = A.enterGateScene(mk({ [w]: -300 }), ED.GATE_SCENES[gate][w], w);
      assert.equal(e.skipped, false, `${w} ${gate} is not a second-date skip`);
      assert.equal(Object.keys(e.save.flags).some((k) => k.startsWith("gate_skip_")), false);
    }
  }
});

for (const kind of ["home", "repair"]) {
  test(`${kind} gate path, every enforced woman: at threshold passes, one below (and 0.1 below) turns away`, () => {
    for (const g of L.LATER_GATES.filter((x) => x.gate === kind && L.laterGateEnforced(x))) {
      const at = L.enterLaterGateScene(mk({ [g.woman]: g.threshold }), g.scene, g.woman);
      assert.equal(at.outcome, "pass", `${g.id} at ${g.threshold}`);
      assert.equal(at.save.flags[g.passFlags[0]], true);
      assert.equal(at.save.flags[g.passFlags[1]], true);
      assert.equal(at.save.flags[g.turnawayFlags[1]], undefined);
      assert.equal(at.save.slot, "morning", "a pass does not consume a slot here");
      for (const below of [g.threshold - 1, g.threshold - 0.1]) {
        const s0 = mk({ [g.woman]: below });
        const e = L.enterLaterGateScene(s0, g.scene, g.woman);
        assert.equal(e.outcome, "turnaway", `${g.id} at ${below}`);
        assert.equal(e.save.flags[g.turnawayFlags[0]], true, `${g.id} _done`);
        assert.equal(e.save.flags[g.turnawayFlags[1]], true, `${g.id} _turnaway`);
        assert.equal(e.save.flags[g.passFlags[1]], undefined, `${g.id} not _played`);
        assert.deepEqual(e.save.affinity, s0.affinity, "affinity change 0");
        assert.equal(e.save.slot, "afternoon", "time slot consumed");
        assert.equal(e.save.tally.leaves, s0.tally.leaves, "not a Leave");
        assert.equal(e.save.tally.noShows, s0.tally.noShows, "not a no-show");
        assert.equal(e.node, L.laterTurnawayNode(g));
      }
    }
  });
}

test("Anya's home gate is not enforced while 52 holds: no flags, no turn-away at any affinity", () => {
  for (const v of [-200, 19, 19.9, 20, 300]) {
    const s = mk({ anya: v });
    const e = L.enterLaterGateScene(s, 52, "anya");
    assert.equal(e.outcome, "none", `anya at ${v}`);
    assert.equal(e.save, s);
    assert.equal(L.laterGateEnforced(row("anya_home_052")), false);
    assert.equal(A.gateEnforced("home", "anya"), false);
  }
  assert.deepEqual(L.laterGatesAt(52), []);
  assert.equal(L.migrateLaterGates(mk({}, {}, { tally: { ...freshSave().tally, skippableAttended: [52, 53] } })).flags.anya_home_done, undefined);
});

test("gates are independent: a missed home does not fail repair (Lily 134 -> 214), Olivia 197 comes before 205", () => {
  let s = mk({ lily: 10 });
  s = L.enterLaterGateScene(s, 134, "lily").save;
  assert.equal(s.flags.lily_home_turnaway, true);
  s = { ...s, affinity: { ...s.affinity, lily: 40 } };
  const r = L.enterLaterGateScene(s, 214, "lily");
  assert.equal(r.outcome, "pass");
  assert.equal(r.save.flags.lily_repair_played, true);
  let o = mk({ olivia: 39 });
  o = L.enterLaterGateScene(o, 197, "olivia").save;
  assert.equal(o.flags.olivia_repair_turnaway, true);
  o = { ...o, affinity: { ...o.affinity, olivia: 20 } };
  assert.equal(L.enterLaterGateScene(o, 205, "olivia").outcome, "pass");
});

test("no retry, no make-up: a resolved gate is never re-checked; a turned-away gate scene is refused", () => {
  const g = row("sarah_repair_195");
  const t = L.enterLaterGate(mk({ sarah: 0 }), g).save;
  const climbed = { ...t, affinity: { ...t.affinity, sarah: 500 } };
  const again = L.enterLaterGate(climbed, g);
  assert.equal(again.outcome, "resolved");
  assert.equal(again.save, climbed);
  assert.equal(again.save.flags.sarah_repair_played, undefined);
  assert.equal(L.laterGateTurnedAway(climbed, 195, "sarah"), true);
  const p = L.enterLaterGate(mk({ sarah: 60 }), g).save;
  const dropped = { ...p, affinity: { ...p.affinity, sarah: -400 } };
  assert.equal(L.enterLaterGate(dropped, g).outcome, "resolved");
  assert.equal(L.laterGateTurnedAway(dropped, 195, "sarah"), false);
  const words = JSON.stringify(L.LATER_GATES) + JSON.stringify(L.LATER_VARIANTS);
  assert.doesNotMatch(words, /retry|make-?up|reopen|_shut/i);
});

test("13 turn-away chains are dialogue lines with the exact loc text (52 keeps the Act II chain)", () => {
  for (const g of L.LATER_GATES) {
    const nodes = g.turnaway.map((_, i) => L.laterTurnawayNode(g, i));
    g.turnaway.forEach((ln, i) => {
      const line = g.id === "anya_home_052" ? LINES[nodes[i]] : LINES[nodes[i]];
      assert.ok(line, nodes[i]);
      assert.equal(line.text, L.LATER_GATES_LOC[ln.key], nodes[i]);
      assert.equal(line.speaker, ln.speaker, nodes[i]);
      assert.equal(line.wheel, undefined, "no wheel");
      assert.equal(line.choices, undefined, "no pop-up / choices");
      assert.equal(line.next, i < 2 ? nodes[i + 1] : undefined);
      assert.deepEqual(resolveLine(nodes[i], mk()), line);
    });
  }
  assert.equal(Object.keys(L.LATER_GATE_LINES).length, 39);
});

test("Lily 214 turn-away uses the new line 2", () => {
  const g = row("lily_repair_214");
  assert.equal(g.turnaway[1].key, "LOC_S214_LILY_TURNAWAY_02");
  assert.equal(LINES.lg_lily_repair_214_turnaway_2.text, "Tonight it doesn't feel like a thank-you. It feels like a habit.");
  assert.doesNotMatch(LINES.lg_lily_repair_214_turnaway_2.text, /eat(ing)? it alone/);
});

test("follow-on skip table matches the spec; skips only after a turn-away, never on a pass; still-play scenes play", () => {
  for (const g of L.LATER_GATES) {
    const want = SPEC_TABLE[g.id];
    assert.deepEqual([...g.skips], want.skip, g.id);
    assert.deepEqual([...g.stillPlay], want.still, g.id);
    assert.deepEqual([...g.followOn], want.skip, `${g.id} on-pass follow-ons = phase`);
    const ta = mk({}, Object.fromEntries(g.turnawayFlags.map((f) => [f, true])));
    const ps = mk({}, Object.fromEntries(g.passFlags.map((f) => [f, true])));
    for (const n of want.skip) {
      assert.equal(L.laterSceneSkipped(ta, n), true, `${g.id} skips ${n}`);
      assert.equal(L.laterSceneSkipped(ps, n), false, `${g.id} pass plays ${n}`);
    }
    for (const n of want.still) assert.equal(L.laterSceneSkipped(ta, n), false, `${g.id} still plays ${n}`);
    assert.equal(L.laterSceneSkipped(ta, g.scene), false, "the gate scene itself plays (as the turn-away)");
  }
});

test("a skipped scene scores nobody, Riley included: wheel, pop-up and extras", () => {
  for (const g of L.LATER_GATES) {
    const ta = mk({}, { [g.turnawayFlags[1]]: true, [g.turnawayFlags[0]]: true });
    for (const n of g.skips) {
      for (const w of WOMEN) {
        const flav = D.applyAffinity(ta, w, "flavor", 10, { scene: n, flavor: "direct" });
        assert.equal(flav.delta, 0, `${g.id} ${n} ${w} wheel`);
        assert.deepEqual(flav.save.affinity, ta.affinity);
        assert.equal(D.applyAffinity(ta, w, "help", 10, undefined, n).delta, 0, `${g.id} ${n} ${w} pop-up`);
        assert.equal(D.applyAffinity(ta, w, "leave", -15, undefined, n).delta, 0, `${g.id} ${n} ${w} leave`);
      }
    }
  }
  const amber = mk({}, { amber_repair_turnaway: true });
  for (const n of [203, 204]) assert.equal(D.applyAffinity(amber, "riley", "flavor", 10, { scene: n, flavor: "witty" }).delta, 0);
  const anya = mk({}, { anya_repair_turnaway: true });
  for (const n of [210, 211]) assert.equal(D.applyAffinity(anya, "riley", "flavor", 10, { scene: n, flavor: "witty" }).delta, 0);
  const lily = mk({}, { lily_home_turnaway: true });
  assert.equal(L.applyExtraAt(lily, "boundary", "lily", 136).applied, false, "Boundary +5 at 136 is not awarded");
  assert.equal(L.applyExtraAt(mk(), "boundary", "lily", 136).applied, true, "on a pass it is");
  assert.equal(L.applyExtraAt(lily, "boundary", "riley", 152).applied, true, "152 is not skipped");
});

test("scenes outside the skipped phase still score after a turn-away", () => {
  const o = mk({}, { olivia_home_turnaway: true, olivia_home_done: true });
  assert.equal(D.applyAffinity(o, "olivia", "flavor", 7, { scene: 207, flavor: "direct" }).delta, 7);
  assert.equal(D.applyAffinity(o, "riley", "help", 10, undefined, 2).delta, 10);
  assert.equal(D.applyAffinity(o, "olivia", "stay", 5).delta, 5, "no scene given -> scores");
});

test("Lily 134 turn-away: 135-137 skip, 138-144 play, the 138 bridge replaces the canon opener", () => {
  const ta = mk({}, { lily_home_turnaway: true, lily_home_done: true });
  for (const n of [135, 136, 137]) assert.equal(L.laterSceneSkipped(ta, n), true);
  for (let n = 138; n <= 144; n++) assert.equal(L.laterSceneSkipped(ta, n), false);
  const v = L.laterSceneVariant(ta, 138);
  assert.deepEqual(v, { key: "LOC_S138_LILY_BRIDGE_01", speaker: "Lily", text: L.LATER_GATES_LOC.LOC_S138_LILY_BRIDGE_01 });
  assert.equal(L.laterSceneVariant(mk({}, { lily_home_played: true, lily_home_done: true }), 138), null, "pass: canon opener");
  for (const n of [140, 143, 144]) assert.equal(L.laterSceneVariant(ta, n), null, `no ${n} variant (L1)`);
});

test("Olivia: 197 turn-away skips 198-199 (200 plays); 286 softens only when both 197 and 205 were turn-aways", () => {
  const r = mk({}, { olivia_repair_turnaway: true });
  assert.equal(L.laterSceneSkipped(r, 198), true);
  assert.equal(L.laterSceneSkipped(r, 199), true);
  assert.equal(L.laterSceneSkipped(r, 200), false);
  assert.equal(L.laterSceneVariant(r, 286), null, "only 197");
  assert.equal(L.laterSceneVariant(mk({}, { olivia_home_turnaway: true }), 286), null, "only 205");
  const both = L.laterSceneVariant(mk({}, { olivia_repair_turnaway: true, olivia_home_turnaway: true }), 286);
  assert.equal(both.key, "LOC_S286_OLIVIA_AFTER_TURNAWAY_01");
  assert.equal(both.text, "Don't make a thing of it. I told you to go. Twice. You came back anyway. That's… noted.");
  assert.equal(L.laterSceneVariant(mk({}, { olivia_repair_played: true, olivia_home_turnaway: true }), 286), null);
});

test("Amber: a 201 turn-away skips 202-204 (205 plays); a pass plays them", () => {
  const e = L.enterLaterGateScene(mk({ amber: 39 }), 201, "amber");
  assert.equal(e.outcome, "turnaway");
  for (const n of [202, 203, 204]) assert.equal(L.laterSceneSkipped(e.save, n), true, `${n}`);
  assert.equal(L.laterSceneSkipped(e.save, 205), false);
  const p = L.enterLaterGateScene(mk({ amber: 40 }), 201, "amber");
  for (const n of [202, 203, 204]) assert.equal(L.laterSceneSkipped(p.save, n), false);
});

test("scene 54: the Alexa variant only after Anya's 52 turn-away; canon on a pass", () => {
  const v = L.laterSceneVariant(mk({}, { anya_home_turnaway: true, anya_home_done: true }), 54);
  assert.equal(v.key, "LOC_S054_ALEXA_AFTER_TURNAWAY_01");
  assert.equal(v.speaker, "Alexa");
  assert.equal(L.laterSceneVariant(mk({}, { anya_home_played: true, anya_home_done: true }), 54), null);
  assert.equal(L.laterSceneVariant(mk(), 54), null);
  assert.equal(L.laterSceneSkipped(mk({}, { anya_home_turnaway: true }), 53), true, "53 skips with 52's turn-away");
  assert.equal(L.laterSceneSkipped(mk({}, { anya_home_turnaway: true }), 54), false);
});

test("Anya later-talk variant (N6) resolves from data but is NOT wired into the live anya_later node yet", () => {
  const v = L.laterTalkVariant(mk({}, { anya_home_turnaway: true }), "anya_later");
  assert.equal(v.text, "The song is still unfinished. I didn't let you in last time. The chair can wait.");
  assert.equal(L.laterTalkVariant(mk({}, { anya_home_played: true }), "anya_later"), null);
  assert.equal(L.LATER_ANYA_LATER_WIRED, false);
  assert.equal(LINES.anya_later.text, "The chair is still here. The song is still unfinished. That's the point. Don't rush it.");
  assert.doesNotMatch(code("content.ts"), /laterTalkVariant/);
});

test("N5 not built here: Act II scene-52 popup resolution and hold are unchanged", () => {
  const s = mk();
  assert.equal(A2.applyAnyaRoomPopupResolution(s, "direct", "leave"), s, "Leave still returns the save as-is");
  assert.doesNotMatch(code("act2-v11a.ts"), /later-gates/);
  assert.doesNotMatch(code("later-gates.ts"), /anya_setlist|anya_played/);
});

test("store: a turn-away opens the three-line chain; a skipped scene and a turned-away gate are refused", () => {
  const prev = S.GROK_SCENES.riley_date;
  try {
    S.GROK_SCENES.riley_date = 65;
    useGame.setState({ save: mk({ riley: 19 }), mode: "play", node: null, popup: null });
    useGame.getState().openTalk("riley_date");
    let st = useGame.getState();
    assert.equal(st.node, "lg_riley_home_065_turnaway");
    assert.equal(st.mode, "dialogue");
    assert.equal(st.save.flags.riley_home_turnaway, true);
    assert.equal(st.save.affinity.riley, 19);
    useGame.setState({ mode: "play", node: null });
    useGame.getState().openTalk("riley_date");
    assert.equal(useGame.getState().node, null, "no make-up visit");
    useGame.setState({ save: mk({ riley: 20 }), mode: "play", node: null });
    useGame.getState().openTalk("riley_date");
    st = useGame.getState();
    assert.equal(st.node, "riley_date", "pass plays the scene");
    assert.equal(st.save.flags.riley_home_played, true);
    S.GROK_SCENES.riley_date = 203;
    const before = mk({ riley: 30 }, { amber_repair_turnaway: true, amber_repair_done: true });
    useGame.setState({ save: before, mode: "play", node: null });
    useGame.getState().openTalk("riley_date");
    assert.equal(useGame.getState().node, null, "203 skipped after Amber's 201 turn-away");
    assert.deepEqual(useGame.getState().save.affinity, before.affinity);
  } finally {
    S.GROK_SCENES.riley_date = prev;
    useGame.setState({ mode: "title", node: null, popup: null });
  }
});

test("store: a pop-up on a skipped scene scores nobody", () => {
  const s = mk({ riley: 30 }, { anya_repair_turnaway: true });
  useGame.setState({ save: s, mode: "popup", popup: { scene: 210, target: "riley", options: ["stay", "help", "leave"], armed: false, ready: true, next: null, flavor: "witty" } });
  useGame.getState().popupChoose("help");
  assert.equal(useGame.getState().save.affinity.riley, 30);
  useGame.setState({ mode: "title", node: null, popup: null, toast: null });
});

test("old saves: an untouched pre-package save gets no gate flags and loads unchanged (identity)", () => {
  const s = normalizeSave(mk({ riley: 5 }));
  const t = normalizeSave(s);
  assert.equal(Object.keys(t.flags).some((k) => /_(home|repair)_(done|played|turnaway)$/.test(k)), false);
  assert.equal(L.migrateLaterGates(t), t, "nothing to change -> same object");
});

test("old saves: a phase that already happened is resolved on load and never trips its gate", () => {
  const tally = { ...freshSave().tally, skippableAttended: [65, 194, 203] };
  const old = mk({ riley: 3, amber: -50 }, {}, { tally });
  const n = normalizeSave(old);
  assert.equal(n.flags.riley_home_done, true);
  assert.equal(n.flags.riley_home_played, true);
  assert.equal(n.flags.riley_repair_done, true, "194 attended -> 193's phase happened");
  assert.equal(n.flags.amber_repair_done, true, "203 attended -> 201's phase happened");
  assert.equal(n.flags.riley_home_turnaway, undefined);
  assert.equal(L.enterLaterGateScene(n, 65, "riley").outcome, "resolved");
  assert.equal(L.enterLaterGateScene(n, 193, "riley").outcome, "resolved");
  assert.equal(L.laterSceneSkipped(n, 203), false, "no phase skip for a grandfathered pass");
  assert.equal(n.flags.lily_home_done, undefined, "phases that did not happen stay open for their check");
  assert.equal(normalizeSave(n).flags.riley_home_done, true, "idempotent");
  const stray = normalizeSave(mk({}, { jess_home_played: true }));
  assert.equal(stray.flags.jess_home_done, true);
  const strayTa = normalizeSave(mk({}, { jess_repair_turnaway: true }));
  assert.equal(strayTa.flags.jess_repair_done, true);
  assert.equal(strayTa.flags.jess_repair_played, undefined);
  const grok = normalizeSave({ ...mk({ riley: 40 }), version: 1 });
  assert.equal(grok.version, ED.SAVE_VERSION, "a Grok v1 save still migrates");
});

// ---- sim: walk each route with a turn-away --------------------------------------------------------------
const ROUTE = [...new Set([52, 53, 54, 55, 65, 83, 93, 94, ...Array.from({ length: 11 }, (_, i) => 134 + i), 166, 167, 168, 169, 170, 171, 172,
  ...Array.from({ length: 25 }, (_, i) => 192 + i), 217, 262, 286])].sort((a, b) => a - b);

function simRoute(missId) {
  // Everyone sits high (+300) except the woman whose gate is missed, who sits one below at her gate.
  let save = mk(Object.fromEntries(WOMEN.map((w) => [w, 300])));
  const log = { played: [], skipped: [], turnaways: [], variants: [], rileyDelta: 0 };
  for (const n of ROUTE) {
    const gate = L.LATER_GATES.find((g) => g.scene === n);
    if (gate && gate.id === missId) save = { ...save, affinity: { ...save.affinity, [gate.woman]: gate.threshold - 1 } };
    if (L.laterSceneSkipped(save, n)) {
      const before = save.affinity.riley;
      save = D.applyAffinity(save, "riley", "flavor", 10, { scene: n, flavor: "witty" }).save;
      log.rileyDelta += save.affinity.riley - before;
      log.skipped.push(n);
      continue;
    }
    if (gate) {
      const e = L.enterLaterGate(save, gate);
      // Back to +300 after the miss so only this one gate is below its threshold.
      save = gate.id === missId ? { ...e.save, affinity: { ...e.save.affinity, [gate.woman]: 300 } } : e.save;
      if (e.outcome === "turnaway") {
        log.turnaways.push(gate.id);
        continue;
      }
    }
    const v = L.laterSceneVariant(save, n);
    if (v) log.variants.push(v.key);
    save = D.applyAffinity(save, "riley", "flavor", 0, { scene: n, flavor: "witty" }).save;
    log.played.push(n);
  }
  return { save, log };
}

test("sim: each route with one turn-away reaches the end; only that phase skips and scores nobody", () => {
  for (const g of L.LATER_GATES) {
    const { save, log } = simRoute(g.id);
    assert.equal(log.played.at(-1), 286, `${g.id} reaches 286`);
    if (!L.laterGateEnforced(g)) {
      assert.deepEqual(log.turnaways, [], `${g.id} unenforced while 52 holds`);
      assert.deepEqual(log.skipped, []);
      continue;
    }
    assert.deepEqual(log.turnaways, [g.id], g.id);
    assert.deepEqual(log.skipped, [...g.skips], `${g.id} skips exactly its phase`);
    assert.equal(log.rileyDelta, 0, `${g.id} Riley scores nothing on skipped scenes`);
    for (const n of g.stillPlay) assert.ok(log.played.includes(n), `${g.id} still plays ${n}`);
    for (const other of L.LATER_GATES.filter((x) => x.id !== g.id && L.laterGateEnforced(x))) {
      assert.equal(save.flags[other.passFlags[1]], true, `${g.id}: ${other.id} passed`);
    }
    if (g.id === "lily_home_134") assert.deepEqual(log.variants, ["LOC_S138_LILY_BRIDGE_01"]);
    else assert.deepEqual(log.variants, [], `${g.id} no variants`);
  }
});

test("sim: both Olivia turn-aways soften 286; every gate missed still reaches the end", () => {
  let save = mk(Object.fromEntries(WOMEN.map((w) => [w, -100])));
  const played = [];
  const keys = [];
  for (const n of ROUTE) {
    if (L.laterSceneSkipped(save, n)) continue;
    const gate = L.laterGatesAt(n)[0];
    if (gate) {
      const e = L.enterLaterGate(save, gate);
      save = e.save;
      if (e.outcome === "turnaway") continue;
    }
    const v = L.laterSceneVariant(save, n);
    if (v) keys.push(v.key);
    played.push(n);
  }
  assert.equal(played.at(-1), 286);
  assert.deepEqual(keys, ["LOC_S138_LILY_BRIDGE_01", "LOC_S286_OLIVIA_AFTER_TURNAWAY_01"]);
  const enforced = L.LATER_GATES.filter((g) => L.laterGateEnforced(g));
  assert.equal(enforced.length, 13);
  for (const g of enforced) assert.equal(save.flags[g.turnawayFlags[1]], true, g.id);
  assert.equal(save.flags.anya_home_turnaway, undefined, "52 holds");
});

test("hooks are in code (comments skipped): store, dialogue, logic, content, affinity", () => {
  assert.match(code("store.ts"), /enterLaterGateScene\(opened, scene/);
  assert.match(code("store.ts"), /laterSceneSkipped\(opened, scene\)/);
  assert.match(code("store.ts"), /POPUP_DELTA\[option\], undefined, popup\.scene\)/);
  assert.match(code("dialogue.ts"), /if \(!laterSceneScores\(save, pick\?\.scene \?\? scene\)\)/);
  assert.match(code("logic.ts"), /return migrateLaterGates\(migrateAct2V11a\(migrateAct1V42b\(/);
  assert.match(code("content.ts"), /\.\.\.LATER_GATE_LINES,/);
  assert.match(code("affinity.ts"), /h\.gate === "secondDate" && \(who \? h\.who === who : true\)/);
});
