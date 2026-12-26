// Batch2 tasks 71-80: Jess 5 / Sarah 10 / Olivia 30 canon, Amber pre-83 canon,
// Sarah/Lily/Jess/Olivia-67 blocked-stubs, scene 65 stub, legacy Riley regression.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
register("./ts-loader.mjs", import.meta.url);
const P = await import("../src/game/story-packs.ts"); const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts"); const A = await import("../src/game/affinity.ts");
const LOC = await import("../src/game/story-loc.gen.ts"); const SC = await import("../src/game/scenes.ts");
const D = await import("../src/game/dialogue.ts");
const mk = (flags = {}, day = 6, aff = {}) => ({ ...C.freshSave(), started: true, day, slot: "afternoon", flags, affinity: { ...C.freshSave().affinity, ...aff } });
const beat = (id) => C.THREADS.flatMap((t) => t.beats).find((b) => b.id === id);
globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
globalThis.window ??= globalThis;
const { useGame } = await import("../src/game/store.ts");
const open = (save, node) => { useGame.setState({ save, mode: "play", node: null, popup: null, toast: null, postWheel: null, banner: null }); useGame.getState().openTalk(node); return useGame.getState(); };

// 71/72/73/74 canon loc completeness: pre + 7 wheel + reactions + post, ordered playback
for (const sc of [5, 10, 12, 17, 28, 30, 50, 57]) {
  test(`canon scene ${sc} full loc script`, () => {
    const p = LOC.sceneLocParts(sc);
    assert.ok(p.pre.length > 40 && p.post.length > 20, `${sc} pre/post`);
    assert.equal(Object.keys(p.wheel).length, 7, `${sc} wheel`);
    assert.ok(Object.keys(p.reaction).length >= 6, `${sc} reactions`);
    const o = LOC.sceneLoc(sc, "witty");
    assert.ok(o.indexOf(p.pre.slice(0, 30)) < o.indexOf(p.wheel.witty), `${sc} order`);
  });
}
test("71 jess_room canon text+wheel, live flags kept", () => {
  assert.equal(C.LINES.jess_room.text, LOC.sceneLocParts(5).pre);
  assert.match(C.LINES.jess_room.text, /6 AM\. Be there\. No excuses\./);
  assert.equal(C.LINES.jess_room.wheel.scene, 5);
  assert.deepEqual(C.LINES.jess_room.choices.map((c) => c.label), ["Show up at six", "Try to get out of it"]);
  const fx = C.LINES.jess_room.choices.flatMap((c) => c.effects.map((e) => e.id));
  for (const f of ["jess_room_done", "jess_untime", "jess_timed", "jess_lap", "jess_split"]) assert.ok(fx.includes(f), f);
});
test("71 store: witty canon +7, untime flag, postWheel prose", () => {
  let st = open(mk({ jess_room: true }), "jess_room"); assert.equal(st.mode, "dialogue");
  useGame.getState().pickFlavor("witty"); st = useGame.getState();
  assert.equal(st.save.affinity.jess, 7); assert.ok(st.save.flags.jess_room_done && st.save.flags.jess_untime);
  assert.match(st.postWheel.text, /Winners don’t\./); assert.match(st.postWheel.text, /ran laps around me/);
});
test("72 sarah_room canon text+wheel, live flags kept; deflect canon 0 -> Say you're in (pack mapping)", () => {
  assert.equal(C.LINES.sarah_room.text, LOC.sceneLocParts(10).pre);
  assert.match(C.LINES.sarah_room.text, /believe in the cause/);
  const fx = C.LINES.sarah_room.choices.flatMap((c) => c.effects.map((e) => e.id));
  for (const f of ["sarah_room_done", "sarah_names", "sarah_office", "sarah_run"]) assert.ok(fx.includes(f), f);
  open(mk({ sarah_room: true }), "sarah_room");
  useGame.getState().pickFlavor("deflect"); const st = useGame.getState();
  assert.equal(st.save.affinity.sarah, 0); assert.ok(st.save.flags.sarah_names);
  assert.match(st.postWheel.text, /Change doesn’t happen without action/);
});
test("73 olivia_call mandatory node + beat, empathetic canon +4", () => {
  assert.equal(SC.grokScene("olivia_call"), 30); assert.equal(SC.grokScene("olivia_call_beat"), null);
  assert.equal(beat("olivia_call_beat").choices.length, 1); // mandatory: no decline
  assert.equal(L.beatReady(mk({}), beat("olivia_call_beat")), false);
  assert.equal(L.beatReady(mk({ olivia_met: true }), beat("olivia_call_beat")), true);
  open(mk({ olivia_call: true, olivia_met: true }), "olivia_call");
  useGame.getState().pickFlavor("empathetic"); const st = useGame.getState();
  assert.equal(st.save.affinity.olivia, 4); assert.ok(st.save.flags.olivia_call_done);
  assert.match(st.postWheel.text, /helicopter/); // Riley text tail of scene 30
});
test("74 amber nodes/invites/grokScene + chain progression", () => {
  for (const [n, sc] of [["amber_dinner", 12], ["amber_testing", 17], ["amber_pressure", 28], ["amber_lookbook", 50], ["amber_failed", 57]]) {
    assert.equal(SC.grokScene(n), sc); assert.equal(C.LINES[n].wheel.scene, sc);
    assert.equal(C.LINES[n].text, LOC.sceneLocParts(sc).pre); assert.ok(beat(n + "_invite"), n);
    assert.equal(SC.grokScene(n + "_invite"), null);
  }
  assert.match(beat("amber_dinner_invite").incoming, /back me up/);
  assert.equal(L.beatReady(mk({}), beat("amber_dinner_invite")), false);
  assert.equal(L.beatReady(mk({ amber_date_done: true }), beat("amber_dinner_invite")), true);
  assert.equal(L.beatReady(mk({ amber_date_done: true, amber_dinner_missed: true }), beat("amber_testing_invite")), true);
  assert.equal(L.beatReady(mk({ amber_date_done: true }), beat("amber_testing_invite")), false);
});
test("74 amber second-date gate: below 0 skipped, at 0 opens; deflect canon +4", () => {
  let st = open(mk({ amber_dinner: true }, 6, { amber: -1 }), "amber_dinner");
  assert.equal(st.mode, "play"); assert.equal(st.banner, "Second date skipped.");
  assert.ok(st.save.flags.gate_skip_secondDate_amber && st.save.flags.amber_dinner_done && !st.save.flags.amber_dinner);
  st = open(mk({ amber_dinner: true }, 6, { amber: 0 }), "amber_dinner"); assert.equal(st.mode, "dialogue");
  useGame.getState().pickFlavor("deflect"); st = useGame.getState();
  assert.equal(st.save.affinity.amber, 4); assert.ok(st.save.flags.amber_dinner_done);
});
test("74 amber scene28 popup Help: witty -4 + help +10 = canon +6", () => {
  open(mk({ amber_pressure: true }, 6, { amber: 0 }), "amber_pressure");
  useGame.getState().pickFlavor("witty"); let st = useGame.getState();
  assert.ok(st.popup && st.popup.options.includes("help"));
  if (st.toast) useGame.getState().clearToast();
  useGame.getState().popupChoose("help"); st = useGame.getState();
  assert.equal(st.save.affinity.amber, 6);
});
// 75-78 blocked-stubs: registry, title-only text, no invented loc, real scoring/gates
const STUBS = [["sarah_protest", 22, "sarah"], ["sarah_reform", 27, "sarah"], ["sarah_flyers", 64, "sarah"],
  ["lily_romcom", 8, "lily"], ["lily_visit", 13, "lily"], ["lily_lockout", 18, "lily"], ["lily_inside", 19, "lily"], ["lily_sink", 26, "lily"],
  ["jess_5k", 15, "jess"], ["jess_hills", 21, "jess"], ["jess_bootcamp", 25, "jess"], ["jess_hill", 36, "jess"], ["jess_door", 60, "jess"],
  ["olivia_criticism", 67, "olivia"]];
test("75-78 blocked-stub registry matches audit scenes", () => {
  assert.deepEqual(P.BLOCKED_STUB_SCENES, [22, 27, 64, 8, 13, 18, 19, 26, 66, 15, 21, 25, 36, 60, 67]);
  assert.deepEqual(P.AMBER_PRE83.map((x) => x.scene), [12, 17, 28, 50, 57]);
  assert.deepEqual(P.SARAH_PRE93.map((x) => x.scene), [22, 27, 64]);
  assert.deepEqual(P.LILY_PRE134.map((x) => x.scene), [8, 13, 18, 19, 26, 66]);
  assert.deepEqual(P.JESS_PRE166.map((x) => x.scene), [15, 21, 25, 36, 60]);
  assert.deepEqual(P.OLIVIA_STAGED.map((x) => x.scene), [30, 67]);
});
for (const [n, sc, who] of STUBS) {
  test(`blocked-stub ${n} scene ${sc}: title text, wheel spec, no loc prose`, () => {
    assert.equal(SC.grokScene(n), sc); assert.equal(C.LINES[n].wheel.scene, sc);
    assert.equal(C.LINES[n].text, D.specScene(sc).title);
    assert.deepEqual(D.validateScene(D.specScene(sc)), []);
    const p = LOC.sceneLocParts(sc); assert.equal(p.pre + p.post, ""); assert.deepEqual(p.wheel, {});
    assert.equal(C.activeStory(who, mk({ [n]: true })), n);
    assert.ok(beat(n + "_invite"), n + " invite");
  });
}
test("75/76/77 second-date gates 22/8/15 turn away below 0 only", () => {
  for (const [n, who] of [["sarah_protest", "sarah"], ["lily_romcom", "lily"], ["jess_5k", "jess"]]) {
    assert.equal(A.gateTurnAway(mk({}, 6, { [who]: -1 }), n, who)?.gate, "secondDate", n);
    assert.equal(A.gateTurnAway(mk({}, 6, { [who]: 0 }), n, who), null, n);
  }
  const st = open(mk({ jess_5k: true }, 6, { jess: -3 }), "jess_5k");
  assert.equal(st.banner, "Second date skipped."); assert.ok(st.save.flags.gate_skip_secondDate_jess);
});
test("76 lily scene66 wheel then canon chocolate: flirt 0 + accept +5; refuse -5", () => {
  assert.equal(C.talkNode("lily", mk({ lily_date_done: true })), "lily_bench");
  open(mk({ lily_date_done: true }), "lily_bench");
  useGame.getState().pickFlavor("flirt"); let st = useGame.getState();
  assert.equal(st.save.affinity.lily, 0); assert.ok(st.save.flags.lily_bench_done);
  assert.equal(st.node, "lily_chocolate"); assert.match(C.LINES.lily_chocolate.text, /Chocolate makes everything better/);
  useGame.getState().pickChoice("Take the piece"); st = useGame.getState();
  assert.equal(st.save.affinity.lily, 5); assert.ok(st.save.flags.lily_chocolate_done);
  open(mk({ lily_date_done: true, lily_bench_done: true }), "lily_chocolate");
  useGame.getState().pickChoice("I'm okay, thanks"); st = useGame.getState();
  assert.equal(st.save.affinity.lily, -5);
});
test("78 olivia 67 stub chain opens after scene 30 done||missed path", () => {
  assert.equal(L.beatReady(mk({ olivia_met: true }), beat("olivia_criticism_invite")), false);
  assert.equal(L.beatReady(mk({ olivia_call_done: true }), beat("olivia_criticism_invite")), true);
  assert.equal(SC.grokScene("olivia_room"), null); // legacy extra stays unnumbered
});
test("79 scene65 riley_home invite stub intact, no invented prose", () => {
  assert.equal(C.LINES.riley_home.text, "I've got a rough cut I haven't posted yet. Come by my place if you actually want to see it.");
  assert.equal(C.LINES.riley_home.wheel.scene, 65);
  assert.equal(LOC.sceneLocParts(65).pre, ""); assert.equal(LOC.sceneLocParts(65).post, "");
  assert.deepEqual(Object.keys(LOC.LOC_STRINGS).filter((k) => k.startsWith("LOC_S065_")).sort(),
    ["LOC_S065_ALEX_TURNAWAY_03", "LOC_S065_RILEY_TURNAWAY_01", "LOC_S065_RILEY_TURNAWAY_02"]);
});
test("80 legacy Riley beats remain absent everywhere", () => {
  const legacy = ["riley_2_true", "riley_2_bit", "riley_2_bail", "riley_return"];
  for (const id of legacy) {
    assert.equal(beat(id), undefined, id + " beat");
    assert.equal(C.LINES[id], undefined, id + " node");
    assert.equal(SC.grokScene(id), null, id + " scene");
  }
  assert.notEqual(C.activeStory("riley", mk({ riley_return: true, riley_date_done: true })), "riley_return");
  const burned = L.burnout(mk({ riley_return: true }, 6, { riley: 10 }));
  assert.equal(burned.affinity.riley, 10); // pending legacy return never charged
  const migrated = P.migrateStoryPacks(mk({ riley_return: true }));
  assert.equal(migrated.flags.riley_return, undefined);
  assert.deepEqual([...P.RILEY_LEGACY_REMOVED], legacy);
});
