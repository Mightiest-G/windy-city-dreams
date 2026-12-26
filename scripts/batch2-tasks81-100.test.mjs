// Batch2 tasks 81-100: home turn-away behavior (Jess166/Sarah93 not wired yet —
// asserted as-is), Riley invite labels, old-save turnaway, audio visibility +
// footsteps, gamepad-nav/reduce-motion helpers, touch-target audit, publish-smoke
// catalog. Reports: docs/tasks81-100-reports.md, docs/perf-baseline.md.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
// Audio stubs before importing audio/store (store imports audio).
const instances = []; const docListeners = {};
class StubAudio {
  constructor(src) { this.src = src; this.volume = 1; this.loop = false; this.paused = true; this.playbackRate = 1; instances.push(this); }
  play() { this.paused = false; return Promise.resolve(); }
  pause() { this.paused = true; }
}
globalThis.Audio = StubAudio;
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden: false, addEventListener: (n, f) => { docListeners[n] = f; } };
globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const A = await import("../src/game/audio.ts");
const C = await import("../src/game/content.ts");
const SC = await import("../src/game/scenes.ts");
const AF = await import("../src/game/affinity.ts");
const P = await import("../src/game/story-packs.ts");
const GP = await import("../src/game/gamepad-nav.ts");
const RM = await import("../src/game/reduce-motion.ts");
const { useGame } = await import("../src/game/store.ts");
const mk = (flags = {}, aff = {}) => ({ ...C.freshSave(), started: true, day: 6, slot: "afternoon", flags, affinity: { ...C.freshSave().affinity, ...aff } });
const open = (save, node) => { useGame.setState({ save, mode: "play", node: null, popup: null, toast: null, postWheel: null, banner: null }); useGame.getState().openTalk(node); return useGame.getState(); };

// 81: Jess 166 / Sarah 93 home nodes are NOT wired (no LINES node, no GROK_SCENES
// mapping, no loc) — gate data exists but nothing can turn away yet. Assert current
// state so wiring them later fails this test loudly and gets real behavioral tests.
test("81 Jess166/Sarah93 home turn-away not wired yet; gate data present", () => {
  assert.equal(P.JESS_HOME_SCENE, 166); assert.equal(P.SARAH_HOME_SCENE, 93);
  assert.equal(AF.gateScene("home", "jess"), 166); assert.equal(AF.gateScene("home", "sarah"), 93);
  assert.equal(AF.gateEnforced("home", "jess"), true); assert.equal(AF.gateEnforced("home", "sarah"), true);
  for (const [node, who] of [["jess_home", "jess"], ["sarah_home", "sarah"], ["amber_home", "amber"], ["lily_home", "lily"]]) {
    assert.equal(C.LINES[node], undefined, node);
    assert.equal(SC.grokScene(node), null, node);
    assert.equal(AF.gateTurnAway(mk({}, { [who]: -50 }), node, who), null, node);
    const st = open(mk({ [node]: true }, { [who]: -50 }), node);
    assert.equal(st.mode, "play", node); assert.equal(st.banner, null, node);
  }
});
test("81 wired home gates behave: Anya52/Riley65 turn away <20, enter at 20", () => {
  let st = open(mk({ anya_room: true }, { anya: 19 }), "anya_room");
  assert.equal(st.mode, "play"); assert.ok(st.banner); assert.ok(st.save.flags.anya_home_turnaway && st.save.flags.anya_room_done);
  st = open(mk({ anya_room: true }, { anya: 20 }), "anya_room");
  assert.equal(st.mode, "dialogue"); assert.equal(st.node, "anya_room");
  st = open(mk({ riley_home: true }, { riley: 0 }), "riley_home");
  assert.equal(st.mode, "play"); assert.ok(st.save.flags.riley_home_turnaway);
  st = open(mk({ riley_home: true }, { riley: 20 }), "riley_home");
  assert.equal(st.mode, "dialogue");
});

// 82: every approved Riley invite label incl. declines (mandatory helipad/home: no decline).
test("82 Riley invite labels exact, incl. decline labels", () => {
  const beats = Object.fromEntries(C.THREADS.flatMap((t) => t.beats).map((b) => [b.id, b]));
  const labels = (id) => beats[id].choices.map((c) => [c.id, c.label]);
  assert.deepEqual(labels("riley_wings_invite"), [["yes", "I'll survive the wings"], ["no", "Sit this challenge out"]]);
  assert.deepEqual(labels("riley_rooftop_invite"), [["yes", "Meet her on the roof"], ["no", "Pass on the heights"]]);
  assert.deepEqual(labels("riley_wrigley_invite"), [["yes", "Meet her at Wrigley"], ["no", "Skip the break-in"]]);
  assert.deepEqual(labels("riley_vip_invite"), [["yes", "Meet her at the club"], ["no", "Skip the club tonight"]]);
  assert.deepEqual(labels("riley_helipad_invite"), [["yes", "Head to the helipad"]]);
  assert.deepEqual(labels("riley_home_invite"), [["yes", "Head over to Riley's place"]]);
});

// 88: old-save turnaway stands globally (Dec 19 lock): migration stamps markers,
// grants no affinity/flags; below-gate invites turn away for Anya/Riley/later women.
test("88 old saves: no grandfathering across Anya, Riley, later women", () => {
  const old = P.migrateStoryPacks(mk({ anya_room: true, riley_home: true }, { anya: 5, riley: 5 }));
  assert.ok(old.flags.anya_pre52_build && old.flags.riley_pre65_build);
  assert.equal(old.affinity.anya, 5); assert.equal(old.affinity.riley, 5);
  assert.equal(AF.gateTurnAway(old, "anya_room", "anya")?.gate, "home");
  assert.equal(AF.gateTurnAway(old, "riley_home", "riley")?.gate, "home");
  // Later women: second-date gates already wired turn away below 0 on old saves too.
  for (const [node, who] of [["amber_dinner", "amber"], ["sarah_protest", "sarah"], ["lily_romcom", "lily"], ["jess_5k", "jess"]])
    assert.equal(AF.gateTurnAway(mk({}, { [who]: -1 }), node, who)?.gate, "secondDate", node);
  // A scene already attended on an old save is never re-gated.
  const attended = mk({ anya_room: true }, { anya: 0 });
  attended.tally = { ...attended.tally, skippableAttended: [52] };
  assert.equal(AF.gateTurnAway(attended, "anya_room", "anya"), null);
  const perm = P.applyGateTurnAwayPermanent(mk({ sarah_home: true }), "sarah");
  assert.ok(perm.flags.sarah_home_turnaway && perm.flags.sarah_home_done && !perm.flags.sarah_home);
});

// 89/90: audio visibility pause/resume + indoor footsteps.
test("89 visibilitychange pauses music/ambience and resumes on return", () => {
  assert.equal(typeof docListeners.visibilitychange, "function");
  A.unlockAudio(); A.setMusic("the-loop", true); A.setAmbience("traffic-ambience", true);
  const music = instances.filter((i) => i.src.includes("the-loop")).at(-1);
  const amb = instances.filter((i) => i.src.includes("traffic-ambience")).at(-1);
  assert.equal(music.paused, false); assert.equal(amb.paused, false);
  globalThis.document.hidden = true; docListeners.visibilitychange();
  assert.equal(A._audioState().hidden, true);
  assert.equal(music.paused, true); assert.equal(amb.paused, true);
  // Track requested while hidden does not start until visible.
  A.setMusic("south-side-blues");
  const next = instances.at(-1); assert.equal(next.paused, true);
  globalThis.document.hidden = false; docListeners.visibilitychange();
  assert.equal(A._audioState().hidden, false);
  assert.equal(next.paused, false); assert.equal(amb.paused, false);
  A.setMusic("off"); A.setAmbience(null);
});
test("90 footsteps-concrete only outdoors; silent indoors/non-concrete", () => {
  for (const sc of ["bronzeville", "city", "argyle"]) assert.equal(A.footstepsForScene(sc), "footsteps-concrete", sc);
  for (const sc of ["basement", "store", "theater", "laundry", "cafe", "wells", "train", "track", "edgewater", "crossroads", "factory", "dungeon"])
    assert.equal(A.footstepsForScene(sc), null, sc);
  const before = instances.length;
  A.tickAudio(0.1, { scene: "cafe", ward: "central", mode: "play", speed: 3 });
  assert.equal(instances.length, before, "no step clip indoors");
  A.tickAudio(0.1, { scene: "city", ward: "central", mode: "play", speed: 3 });
  assert.ok(instances.at(-1).src.includes("footsteps-concrete"));
  A.tickAudio(0.1, { scene: "basement", ward: "south", mode: "play", speed: 3 }); // stops the loop
  assert.equal(instances.at(-1).paused, true);
});

// 92: publish-smoke parses the full 109-URL catalog from audio.ts.
test("92 publish-smoke catalog = 6 BGM + 103 SFX HEAD checks online", () => {
  const smoke = readFileSync(new URL("./publish-smoke.mjs", import.meta.url), "utf8");
  assert.match(smoke, /WCD_SMOKE_ONLINE/); assert.match(smoke, /method: "HEAD"/);
  assert.equal(Object.keys(A.BGM_TRACKS).length + A.SFX_IDS.length, 109);
});

// 93/95: helpers (overlay wiring still needed — see report).
test("93 gamepad-nav: title/pause/panels, log rules, edges, focus wrap", () => {
  for (const mode of ["title", "pause", "journal", "bonds", "map", "phone"]) {
    assert.equal(GP.padNavAction(13, { mode, logOpen: false }), "down", mode);
    assert.equal(GP.padNavAction(0, { mode, logOpen: false }), "confirm", mode);
    assert.equal(GP.padNavAction(1, { mode, logOpen: false }), "back", mode);
  }
  assert.equal(GP.padNavAction(13, { mode: "play", logOpen: false }), null);
  assert.equal(GP.padNavAction(8, { mode: "dialogue", logOpen: false }), "openLog");
  assert.equal(GP.padNavAction(0, { mode: "dialogue", logOpen: true }), null); // A ignored in log
  assert.equal(GP.padNavAction(1, { mode: "dialogue", logOpen: true }), "closeLog");
  assert.deepEqual(GP.pressedEdges([true, false, false], [{ pressed: true }, { pressed: true }, { pressed: false }]), [1]);
  assert.equal(GP.focusNextIndex(2, 3, 1), 0); assert.equal(GP.focusNextIndex(0, 3, -1), 2);
  assert.equal(GP.focusNextIndex(-1, 3, 1), 0); assert.equal(GP.focusNextIndex(0, 0, 1), -1);
  assert.equal(GP.stickDirection(0, -0.9), "up"); assert.equal(GP.stickDirection(0.2, 0.2), null);
});
test("95 reduce-motion: setting wins, durations zeroed", () => {
  assert.equal(RM.resolveReduceMotion(true, false), true);
  assert.equal(RM.resolveReduceMotion(false, true), false);
  assert.equal(RM.resolveReduceMotion(undefined, true), true);
  assert.equal(RM.motionDuration(200, true), 0); assert.equal(RM.motionDuration(200, false), 200);
  assert.equal(RM.uiTransitionMs("dialogue", true), 0);
  assert.ok(RM.uiTransitionMs("log", false) > 0 && RM.uiTransitionMs("panel", false) > 0);
  assert.equal(RM.shouldAnimate(true), false);
});

// 94: touch targets ≥44px (min-h-11 = 2.75rem = 44px) on Log/dialogue/menu.
test("94 touch targets: Log, dialogue, menu buttons at least min-h-11 (44px)", () => {
  const ov = readFileSync(new URL("../src/game/overlay.tsx", import.meta.url), "utf8");
  assert.match(ov, /function Btn\([\s\S]*?min-h-11/, "shared Btn");
  assert.match(ov, /min-h-11 min-w-11[^"]*"\s*>\s*Log/, "Log button 44x44");
  assert.match(ov, /min-h-12 min-w-12/, "log close 48x48");
  assert.match(ov, /absolute min-h-14 min-w-20/, "tone wheel options 56px");
  assert.match(ov, /say-it min-h-14/, "dialogue advance 56px");
  assert.match(ov, /min-h-16[^"]*landscape:min-h-14/, "popup options");
  assert.match(ov, /min-h-11 flex-1 rounded-chip/, "panel tabs");
  // min-h-0 is a flex container utility, not a target; every sized min-h is >=11 (44px).
  const sized = [...ov.matchAll(/min-h-(\d+)/g)].map((m) => Number(m[1])).filter((n) => n > 0);
  assert.ok(sized.length > 0 && Math.min(...sized) >= 11, `min sized min-h = ${Math.min(...sized)}`);
});

// 97/98/100: scripts + README wiring present.
test("97/98/100 npm scripts and README build tag", () => {
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  assert.match(pkg.scripts.test, /scripts\/\*\*\/\*\.test\.mjs/); // all suites incl. diner/story/log/audio
  for (const f of ["wcd-rc7-diner-mall", "story-packs", "conversation-log", "audio", "batch2-tasks81-100"])
    assert.ok(pkg.scripts["test:game"].includes(f), f);
  assert.equal(pkg.scripts["smoke:headless"], "node scripts/headless-smoke.mjs");
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  assert.match(readme, /rc14-tasks121-140/);
});
