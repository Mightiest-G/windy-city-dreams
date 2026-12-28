// Pre-81 stub replacement: 15 scenes (Lily 8/13/18/19/26/66, Jess 15/21/25/36/60,
// Sarah 22/27/64, Olivia 67) carry canon script/wheel/reactions from
// docs/story/wcd_canon_prose_stubs_and_81_100.md Part 1. ADAPTED lines are pending
// Gabriel (code comment in content.ts); scene 65 riley_home stub stays; amber_lookbook_invite
// has no canon invite text anywhere in the doc, so its title stub remains flagged pending.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
const C = await import("../src/game/content.ts");
const D = await import("../src/game/dialogue.ts");
const A = await import("../src/game/affinity.ts");
const { hoodLine } = await import("../src/game/neighborhoods.ts");
const mk = (flags = {}, day = 6, aff = {}) => ({ ...C.freshSave(), started: true, day, slot: "afternoon", flags, affinity: { ...C.freshSave().affinity, ...aff } });
const beat = (id) => C.THREADS.flatMap((t) => t.beats).find((b) => b.id === id);
globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
globalThis.window ??= globalThis;
const { useGame } = await import("../src/game/store.ts");
const open = (save, node) => { useGame.setState({ save, mode: "play", node: null, popup: null, toast: null, postWheel: null, banner: null }); useGame.getState().openTalk(node); return useGame.getState(); };
const FLAVORS = ["direct", "witty", "flirt", "aggressive", "sigma", "deflect", "empathetic"];
// node, scene, who, v2 scores (doc Part 1 scoring tags), a canon pre substring
const SCENES = [
  ["lily_romcom", 8, "lily", { flirt: 0, sigma: -4, direct: -7, deflect: 7, witty: 10, aggressive: -10, empathetic: 4 }, "favorite romantic movie"],
  ["lily_visit", 13, "lily", { flirt: 0, sigma: -4, direct: -7, deflect: 10, witty: 7, aggressive: -10, empathetic: 4 }, "I got fired again"],
  ["lily_lockout", 18, "lily", { flirt: 0, sigma: -4, direct: -7, deflect: 7, witty: 4, aggressive: -10, empathetic: 10 }, "locked myself out"],
  ["lily_inside", 19, "lily", { flirt: 0, sigma: -7, direct: -4, deflect: 7, witty: 4, aggressive: -10, empathetic: 10 }, "I'm always fine"],
  ["lily_sink", 26, "lily", { flirt: 0, sigma: -4, direct: -7, deflect: 7, witty: 4, aggressive: -10, empathetic: 10 }, "broke my sink"],
  ["jess_5k", 15, "jess", { flirt: 0, sigma: 7, direct: 10, deflect: -7, witty: -4, aggressive: -10, empathetic: 4 }, "doing a 5K this weekend"],
  ["jess_hills", 21, "jess", { flirt: -4, sigma: 7, direct: 10, deflect: -10, witty: -7, aggressive: 4, empathetic: 0 }, "hill sprints today"],
  ["jess_bootcamp", 25, "jess", { flirt: -4, sigma: -7, direct: 10, deflect: -10, witty: 7, aggressive: 4, empathetic: 0 }, "military-style boot camp"],
  ["jess_hill", 36, "jess", { flirt: -7, sigma: -4, direct: 10, deflect: -10, witty: 4, aggressive: 0, empathetic: 7 }, "helicopter ride wiped you out"],
  ["jess_door", 60, "jess", { flirt: -7, sigma: 7, direct: 10, deflect: 4, witty: -10, aggressive: 0, empathetic: -4 }, "You didn’t answer my text"],
  ["sarah_protest", 22, "sarah", { flirt: -4, sigma: 4, direct: 10, deflect: 0, witty: -7, aggressive: -10, empathetic: 7 }, "Meet me at City Hall at 8 a.m. sharp"],
  ["sarah_reform", 27, "sarah", { flirt: -7, sigma: 0, direct: 10, deflect: -4, witty: -10, aggressive: 7, empathetic: 4 }, "meeting about police reform"],
  ["sarah_flyers", 64, "sarah", { flirt: -4, sigma: 4, direct: 10, deflect: 0, witty: -7, aggressive: -10, empathetic: 7 }, "Please tell me you have the flyers"],
  ["olivia_criticism", 67, "olivia", { flirt: -4, sigma: -7, direct: 7, deflect: 4, witty: 0, aggressive: -10, empathetic: 10 }, "still living in your parents’ basement"],
];
for (const [node, scene, who, scores, needle] of SCENES) {
  test(`pre81 ${node} scene ${scene}: canon script, 7-flavor wheel/reactions, v2 scoring`, () => {
    const line = C.LINES[node];
    assert.ok(line, node);
    assert.equal(line.wheel.scene, scene);
    assert.notEqual(line.text, D.specScene(scene).title, "no title-as-dialogue stub");
    assert.ok(line.text.length > 100 && line.text.includes(needle), line.text.slice(0, 80));
    assert.deepEqual(D.specScene(scene).focus[0].scores, scores);
    assert.deepEqual(D.validateScene(D.specScene(scene)), []);
    assert.equal(line.choices.length, 7);
    for (const f of FLAVORS) {
      const alex = C.PRE81_WHEEL_LINES[node][f];
      assert.ok(alex, `${node} ${f} wheel line`);
      assert.equal(line.wheel.outcome[f], alex);
      const choice = line.choices.find((c) => c.label === alex);
      assert.ok(choice, `${node} ${f} choice`);
      assert.equal(choice.next, `${node}_${f}`);
      const reaction = C.LINES[`${node}_${f}`];
      assert.ok(reaction && reaction.text.startsWith(alex) && reaction.text.length > alex.length, `${node}_${f} reaction/post`);
      assert.ok(choice.effects.some((e) => e.op === "flag" && e.id === `${node}_done`));
    }
    assert.equal(C.activeStory(who, mk({ [node]: true })), node);
    assert.ok(beat(`${node}_invite`), `${node} invite beat`);
  });
}

test("pre81 store flows: wheel score + pop-up (8 witty/stay, 26 empathetic/help, 15/22/67 direct/empathetic)", () => {
  let st = open(mk({ lily_romcom: true }, 6, { lily: 0 }), "lily_romcom");
  useGame.getState().pickFlavor("witty"); st = useGame.getState();
  assert.equal(st.save.affinity.lily, 10); assert.ok(st.popup?.options.includes("stay"));
  if (st.toast) useGame.getState().clearToast();
  useGame.getState().popupChoose("stay"); st = useGame.getState();
  assert.equal(st.save.affinity.lily, 15); assert.equal(st.node, "lily_romcom_witty");
  assert.match(C.LINES[st.node].text, /Die Hard count/); assert.match(C.LINES[st.node].text, /clean it up later/);

  // Task 108: scene 26 Help/Leave pop-up sits before the wheel (help +10, then empathetic +10).
  st = open(mk({ lily_sink: true }), "lily_sink");
  assert.ok(st.popup?.preWheel && !st.popup.ready, "pre-wheel pop-up parked behind scene text");
  useGame.getState().advanceLine(); st = useGame.getState();
  assert.equal(st.mode, "popup"); assert.ok(st.popup?.options.includes("help"));
  useGame.getState().popupChoose("help"); st = useGame.getState();
  assert.equal(st.mode, "dialogue"); assert.equal(st.node, "lily_sink");
  assert.equal(st.save.affinity.lily, 10);
  useGame.getState().pickFlavor("empathetic"); st = useGame.getState();
  assert.equal(st.popup, null, "no second pop-up after the wheel");
  assert.equal(st.save.affinity.lily, 20); assert.ok(st.save.flags.lily_sink_done);

  for (const [node, who, flavor, want] of [["jess_5k", "jess", "direct", 10], ["sarah_protest", "sarah", "direct", 10], ["olivia_criticism", "olivia", "empathetic", 10], ["jess_door", "jess", "witty", -10]]) {
    st = open(mk({ [node]: true }, 6, { [who]: 0 }), node);
    useGame.getState().pickFlavor(flavor); st = useGame.getState();
    assert.equal(st.save.affinity[who], want, `${node} ${flavor}`);
    assert.ok(st.save.flags[`${node}_done`], node);
    assert.equal(st.node, `${node}_${flavor}`);
  }
});

test("pre81 secondDate gates 8/15/22: below 0 skipped, at 0 opens", () => {
  for (const [node, who] of [["lily_romcom", "lily"], ["jess_5k", "jess"], ["sarah_protest", "sarah"]]) {
    assert.equal(A.gateTurnAway(mk({}, 6, { [who]: -1 }), node, who)?.gate, "secondDate", node);
    assert.equal(A.gateTurnAway(mk({}, 6, { [who]: 0 }), node, who), null, node);
  }
  const st = open(mk({ lily_romcom: true }, 6, { lily: -2 }), "lily_romcom");
  assert.equal(st.mode, "play"); assert.equal(st.banner, "Second date skipped.");
  assert.ok(st.save.flags.gate_skip_secondDate_lily);
});

const ACT1 = { lily_date_done: true, lily_romcom_done: true, lily_visit_done: true, lily_lockout_missed: true, lily_inside_done: true, lily_sink_done: true };
test("pre81 scene 66 gated after Lily Act I scenes, not after first date", () => {
  assert.equal(C.talkNode("lily", mk({ lily_date_done: true })), "lily_chocolate"); // early offer, pre-181
  assert.notEqual(C.talkNode("lily", mk({ ...ACT1, lily_sink_done: false, lily_chocolate_done: true })), "lily_bench");
  assert.notEqual(C.talkNode("lily", mk({ ...ACT1, lily_chocolate_done: true })), "lily_bench"); // pre-241: never-started startable routes hold
  assert.notEqual(C.talkNode("lily", mk({ ...ACT1, lily_chocolate_done: true, amber_failed: true })), "lily_bench"); // reachable 57 still holds it
  assert.equal(C.talkNode("lily", mk({ ...ACT1, lily_chocolate_done: true, amber_failed_done: true, sarah_flyers_done: true, riley_home_done: true })), "lily_bench");
  assert.notEqual(C.talkNode("lily", mk({ ...ACT1, lily_bench_done: true, lily_chocolate_done: true })), "lily_bench");
});
test("pre81 scene 66 chocolate choice before wheel: accept +5 then deflect +10", () => {
  const bench = C.resolveLine("lily_bench", mk(ACT1));
  assert.equal(bench.wheel, undefined, "chocolate choice comes before the wheel");
  assert.deepEqual(bench.choices.map((c) => c.label), ["Take the piece", "I'm okay, thanks"]);
  assert.match(bench.text, /Chocolate makes everything better/);
  assert.doesNotMatch(bench.text, /Amber was still mad/, "ADAPTED shorter opener when 57/64/65 unattended");
  let st = open(mk(ACT1), "lily_bench");
  useGame.getState().pickChoice("Take the piece"); st = useGame.getState();
  assert.equal(st.save.affinity.lily, 5); assert.ok(st.save.flags.lily_chocolate_taken);
  assert.equal(st.node, "lily_bench_choc_yes");
  useGame.getState().advanceLine(); st = useGame.getState();
  assert.equal(st.node, "lily_bench_wheel"); assert.equal(C.LINES.lily_bench_wheel.wheel.scene, 66);
  useGame.getState().pickFlavor("deflect"); st = useGame.getState();
  assert.equal(st.save.affinity.lily, 15); assert.ok(st.save.flags.lily_bench_done);
  assert.equal(st.node, "lily_bench_wheel_deflect");
  assert.match(C.LINES[st.node].text, /Thanks for sitting with me/);
});
test("pre81 scene 66 refuse -5, canon opener when 57/64/65 attended, no-choc variant", () => {
  const attended = { ...ACT1, amber_failed_done: true, sarah_flyers_done: true, riley_home_done: true };
  assert.match(C.resolveLine("lily_bench", mk(attended)).text, /Amber was still mad/);
  let st = open(mk(attended), "lily_bench");
  useGame.getState().pickChoice("I'm okay, thanks"); st = useGame.getState();
  assert.equal(st.save.affinity.lily, -5); assert.equal(st.node, "lily_bench_choc_no");
  useGame.getState().advanceLine();
  useGame.getState().pickFlavor("flirt"); st = useGame.getState();
  assert.equal(st.save.affinity.lily, -5); assert.ok(st.save.flags.lily_bench_done);
  const noChoc = C.resolveLine("lily_bench", mk({ ...ACT1, lily_chocolate_done: true }));
  assert.doesNotMatch(noChoc.text, /Chocolate makes everything better/);
  assert.deepEqual(noChoc.choices.map((c) => c.next), ["lily_bench_wheel"]);
});
test("pre81 scene 66 v2 scores + wheel lines", () => {
  assert.deepEqual(D.specScene(66).focus[0].scores, { flirt: 0, sigma: -7, direct: -4, deflect: 10, witty: 7, aggressive: -10, empathetic: 4 });
  for (const f of FLAVORS) assert.ok(C.PRE81_WHEEL_LINES.lily_bench[f], f);
});
test("pre81 continuity variants: sink/bootcamp/reform when prior scene missed", () => {
  assert.match(C.resolveLine("lily_sink", mk({ jess_bootcamp_missed: true })).text, /^Later that day, I got a text from Lily\./);
  assert.match(C.resolveLine("jess_bootcamp", mk({ jess_5k_missed: true })).text, /Nobody's ready the first time/);
  assert.match(C.resolveLine("sarah_reform_direct", mk({ lily_sink_missed: true })).text, /Sarah, I'm wiped/);
  assert.match(C.resolveLine("sarah_reform_witty", mk({ lily_sink_missed: true })).text, /dragged myself up and headed to the station/);
});
test("pre81 invites: canon lines wired; no-canon invites written from scene titles (playtest-4)", () => {
  assert.match(beat("lily_lockout_invite").incoming, /locked myself out/);
  assert.match(beat("lily_sink_invite").incoming, /broke my sink/);
  assert.match(beat("sarah_protest_invite").incoming, /City Hall at 8 a\.m\. sharp/);
  assert.match(beat("sarah_reform_invite").incoming, /need backup/);
  assert.match(beat("jess_5k_invite").incoming, /doing a 5K/);
  // No canon invite text in the doc for these — playtest-4 (Gabriel "Fix all
  // errors"): invites written from the scene titles' facts only, no title stubs.
  for (const id of ["lily_romcom_invite", "lily_visit_invite", "lily_inside_invite", "jess_hill_invite", "jess_door_invite", "sarah_flyers_invite", "amber_lookbook_invite"]) {
    assert.ok(!/^(Lily's apartment|Inside Lily's apartment|Downtown café|Park|Upstairs\/front door|Sarah's campaign office) —/.test(beat(id).incoming), `${id} is a real invite, not a title stub`);
    assert.ok(beat(id).incoming.length > 20, `${id} invite has body`);
  }
  const src = readFileSync(new URL("../src/game/content.ts", import.meta.url), "utf8");
  assert.match(src, /amber_lookbook_invite \(scene 50\) has\n\s*\/\/ NO canon invite text/);
  assert.match(src, /ADAPTED wheel\/reaction lines[\s\S]{0,120}PENDING Gabriel approval — not canon/);
});
test("pre81 scene 65 riley_home stub kept; neighborhoods Uptown exact line", () => {
  assert.equal(C.LINES.riley_home.text, "I've got a rough cut I haven't posted yet. Come by my place if you actually want to see it.");
  assert.equal(C.LINES.riley_home.wheel.scene, 65);
  const after = hoodLine("far-north-0", mk({ riley_date: true }));
  assert.equal(after.text, "Uptown theater. Riley wants you in the shot. The door is open.");
});
