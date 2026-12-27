// GM batch6 slice3 441-460 world/interiors/doors/map/pointer agreement
// + Bug Triage 441-460 fixes (gifts, runChoice, release-check, PanelShell,
// Riley/Hold On reload, collapsed rc24, HUD, audio, gamepad, dedupe,
// /bronzeville 404, migrateAct1V42b).
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
const instances = [];
class StubAudio {
  constructor(src) { this.src = src; this.volume = 1; this.loop = false; this.paused = true; this.playbackRate = 1; this.currentTime = 0; this.listeners = {}; instances.push(this); }
  play() { this.paused = false; return Promise.resolve(); }
  pause() { this.paused = true; }
  addEventListener(ev, fn) { (this.listeners[ev] ??= []).push(fn); }
  emit(ev) { for (const fn of this.listeners[ev] ?? []) fn(); }
}
globalThis.Audio = StubAudio;
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden: false, addEventListener() {}, documentElement: { style: {}, dataset: {} } };
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
const C = await import("../src/game/content.ts"), L = await import("../src/game/logic.ts"),
G = await import("../src/game/gifts.ts"), S = await import("../src/game/store.ts"),
SP = await import("../src/game/scene-places.ts"), CM = await import("../src/game/city-map.ts"),
NB = await import("../src/game/neighborhoods.ts"), CITY = await import("../src/game/city.ts"),
AU = await import("../src/game/audio.ts"), RC = await import("./release-check.mjs"),
GP = await import("../src/game/gamepad-nav.ts"), BO = await import("../src/game/bonds.ts"),
PACKS = await import("../src/game/story-packs.ts"), SA = await import("../src/game/storefront-assets.ts"),
BZ = await import("../src/game/bronzeville-stage.ts");
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const W = ["riley", "amber", "lily", "anya", "jess", "sarah", "olivia"];
const mk = (flags = {}, extra = {}) => ({ ...C.freshSave(), started: true, day: 100, money: 1000,
  flags: { clock6: true, saw_computer: true, found_stone: true, ...flags },
  affinity: Object.fromEntries(W.map((w) => [w, 0])),
  tally: { ...C.freshSave().tally, firstMet: [] }, ...extra });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const pad = (n) => String(n).padStart(3, "0");
const act9Through = (n, extra = {}) => { const f = { act8_s216_done: true, ...extra };
  for (let i = 217; i <= n; i++) f[`${i >= 256 ? "act10" : "act9"}_s${pad(i)}_done`] = true; return f; };

// ---------- GM441-460 ----------
test("GM441 objective/map pin/Journal/pointer agree in basement, cafe, crossroads", () => {
  const cases = [
    ["basement", { act3_s080_done: true }, 81],
    ["cafe", { act2_s077_done: true }, 78],
    ["crossroads", { act3_s100_done: true }, 101],
  ];
  for (const [scene, flags, n] of cases) {
    const save = mk(flags, { scene });
    const active = L.activeStoryScene(save);
    assert.equal(active.scene, n, scene); assert.equal(active.playableScene, scene, scene);
    assert.equal(L.objective(save), `${active.title} (Scene ${n}).`, `${scene} objective`);
    const pin = CM.activeSceneMapPin(active);
    assert.ok(pin.label.includes(active.title) && pin.label.includes(`Scene ${n}`), `${scene} pin ${pin.label}`);
    const pointer = L.interiorStoryPointer(save, { x: 0, z: 0 });
    assert.equal(pointer.scene, n, `${scene} pointer`); assert.equal(pointer.title, active.title);
    assert.equal(pointer.label, active.label);
  }
  // Journal line renders the same resolver fields (overlay source).
  assert.match(read("src/game/overlay.tsx"), /Current objective:<\/span> \{activeScene\.title\} \(Scene \{activeScene\.scene\}\)/);
});
test("GM442 basement-fallback inventory: 15 rows, no matching playable place, none invented", () => {
  const rows = Object.entries(SP.SCENE_PLACES).filter(([, r]) => r.place === "basement-fallback");
  assert.deepEqual(rows.map(([n]) => +n), [84, 98, 120, 121, 146, 147, 148, 158, 159, 160, 161, 162, 163, 164, 175]); // +161/163/164 rc51 split
  for (const [n, r] of rows) {
    assert.equal(SP.triggerScene(+n), "basement", `${n} trigger stays basement`);
    assert.ok(r.title.length > 3, `${n} canon title kept`);
  }
  const places = new Set(Object.values(SP.SCENE_PLACES).map((r) => r.place));
  for (const p of places) assert.ok(p === "basement-fallback" || L.interacts(p).length > 0, `place ${p} is playable`);
});
test("GM443 fallback + crossroads pins at south-0 only", () => {
  for (const [scene, title, place] of [[84, "x", "basement-fallback"], [101, "x", "crossroads"], [178, "x", "crossroads"]]) {
    const pin = CM.activeSceneMapPin({ scene, title, place });
    assert.equal(pin.hoodId, "south-0", `${scene} ${place}`);
  }
});
test("GM444 interior exit returns to matching city door approach", () => {
  for (const scene of ["cafe", "wells", "laundry", "track", "theater", "argyle", "edgewater"]) {
    const exit = L.interacts(scene).find((i) => i.run === "travel" && i.scene === "city");
    assert.ok(exit && exit.when(mk()), `${scene} exit live`);
    const door = CITY.DOORS.find((d) => d.scene === scene && !d.rank);
    const pose = L.spawnPose("city", scene, door.ward, null);
    assert.equal(pose.x, door.x, `${scene} door x`);
    assert.ok(Math.abs(pose.z - door.z) <= 1.5, `${scene} door approach z`);
    // Beverly ward picks the Beverly door for edgewater, not Edgewater gate.
    if (scene === "edgewater") assert.equal(L.spawnPose("city", scene, "beverly", null).z,
      CITY.DOORS.find((d) => d.id === "beverly").z + 1.5);
  }
});
test("GM445 home gate 83/93/134/166 opens non-rank door when woman unmet", () => {
  const cases = [[83, "cafe", { act3_s082_done: true }], [93, "wells", { act3_s092_done: true }],
    [134, "laundry", { act5_s133_done: true }], [166, "track", { act6_s165_done: true }]];
  for (const [n, scene, flags] of cases) {
    const save = mk(flags);
    assert.equal(L.activeStoryScene(save)?.scene, n, `${n} live`);
    const door = L.interacts("city").find((i) => i.id === `door-${scene}`);
    assert.ok(door.when(save), `${n} ${scene} door open unmet`);
    assert.ok(!L.interacts("city").find((i) => i.id === `shut-${scene}`).when(save), `${scene} not shut`);
  }
});
test("GM446 story-trigger door does not offer unmet resident first meeting", () => {
  const save = mk({ act2_s077_done: true });
  assert.ok(L.storyTriggerLiveIn("cafe", save));
  assert.equal(C.talkNode("amber", save), "greet_amber");
  assert.ok(L.residentFirstMeetingBlocked("cafe", "amber", save));
  assert.notEqual(L.nearest("cafe", save, 0.85, -1.55)?.node, "greet_amber");
});
test("GM447 Beverly rank-8 door shut when story trigger live in edgewater", () => {
  const save = mk({ act3_s095_done: true }); // scene 96 live in edgewater
  assert.ok(L.storyTriggerLiveIn("edgewater", save));
  assert.equal(L.interacts("city").find((i) => i.id === "door-beverly").when(save), false);
  assert.equal(L.interacts("city").find((i) => i.id === "shut-beverly").when(save), true);
  assert.equal(L.interacts("city").find((i) => i.id === "door-edgewater").when(save), true, "non-rank door opens");
});
test("GM448 trigger labels canon title + scene number, never generic Scene N", () => {
  for (const n of Object.keys(SP.SCENE_PLACES).map(Number)) {
    const label = SP.sceneTriggerLabel(n);
    assert.equal(label, `${SP.SCENE_PLACES[n].title} (Scene ${n})`);
    assert.ok(!/^Scene \d+$/.test(label), label);
  }
});
test("GM449 no Acts III-VIII trigger live in two locations after turn-aways", () => {
  const scenes = ["basement", "cafe", "wells", "laundry", "track", "theater", "argyle", "edgewater", "city", "crossroads", "store", "train", "factory", "bronzeville"];
  const saves = [mk({ act2_s077_done: true }), mk({ act3_s082_done: true, amber_home_done: true, amber_home_turnaway: true }),
    mk({ act5_s133_done: true, lily_home_done: true, lily_home_turnaway: true }),
    mk({ act7_s189_done: true }), mk({ act8_s207_done: true, anya_repair_turnaway: true }),
    mk({ act8_s204_done: true, olivia_home_turnaway: true, act8_s205_done: true, act8_s206_skipped: true })];
  for (const save of saves) {
    const live = new Map();
    for (const scene of scenes) for (const i of L.interacts(scene)) {
      const m = i.id.match(/^act[3-8]-s(\d{3})$/);
      if (m && i.when(save)) { const n = +m[1]; assert.ok(!live.has(n), `scene ${n} live in ${live.get(n)} and ${scene}`); live.set(n, scene); }
    }
  }
});
test("GM450 district/zoom-2 labels real neighborhood names, no invented Ave/St", () => {
  for (const d of NB.NINE) assert.ok(d.area && !/\b(Ave|St)\.?$/.test(d.area), d.area);
  for (const h of NB.HOODS) {
    assert.ok(!/\b(Ave|St)\.?$/.test(h.name), h.name);
    const streets = CM.hoodStreets(h);
    assert.equal(streets.collector, h.name);
    for (const c of streets.cross) assert.ok(NB.HOODS.some((x) => x.name === c), c);
  }
});
test("GM451 minimap fog does not hide story pin", () => {
  const save = mk({ act2_s077_done: true }, { scene: "city", walkedCollectors: ["south-0"] });
  const active = L.activeStoryScene(save);
  const pin = CM.activeSceneMapPin(active);
  assert.ok(pin && pin.label.includes("Scene 78"), "pin exists while fogged");
  assert.ok(CM.isFogged(save, pin.hoodId) || pin.hoodId === "south-0");
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /pointerPt && active && \(/, "minimap pointer not fog-gated");
  assert.ok(!/fogged[^\n]*pointerPt/.test(overlay));
});
test("GM452 NPC prompt priority: live trigger not replaced by resident greet", () => {
  const save = mk({ act2_s077_done: true }, { scene: "cafe" });
  const hit = L.nearest("cafe", save, -1.8, -0.6);
  assert.equal(hit?.id, "act3-s078"); assert.equal(hit?.node, "act3_s078");
});
test("GM453 cannot be trapped inside closed building; exit remains", () => {
  for (const scene of ["cafe", "wells", "laundry", "track", "theater", "argyle", "edgewater", "store", "basement"]) {
    for (const save of [mk(), mk({}, { ranks: {} })]) {
      const exits = L.interacts(scene).filter((i) => i.run === "travel" && i.when(save));
      assert.ok(exits.length >= 1, `${scene} exit available`);
    }
  }
});
test("GM454 storefront/interior bounds keep Alex walkable (basement + store)", () => {
  for (const [scene, bx, bz] of [["basement", 4.2, 2.8], ["store", 3.6, 2.4]]) {
    for (const [x, z] of [[99, 99], [-99, -99], [99, -99], [-99, 99]]) {
      const c = L.clampScene(scene, x, z);
      assert.ok(Math.abs(c.x) <= bx && Math.abs(c.z) <= bz, `${scene} clamp ${c.x},${c.z}`);
    }
    const spawn = L.DEFAULT_SPAWN[scene];
    assert.deepEqual(L.clampScene(scene, spawn.x, spawn.z), { x: spawn.x, z: spawn.z }, `${scene} spawn inside`);
    assert.ok(L.colliders(scene).length >= 4, `${scene} colliders`);
    const moved = L.moveCircle(spawn.x, spawn.z, 0.1, 0, 0.34, L.colliders(scene));
    assert.ok(Number.isFinite(moved.x) && Number.isFinite(moved.z));
  }
});
test("GM455 city door labels match DOORS", () => {
  const city = L.interacts("city");
  for (const door of CITY.DOORS) {
    assert.equal(city.find((i) => i.id === `door-${door.id}`)?.label, door.label, door.id);
    assert.equal(city.find((i) => i.id === `shut-${door.id}`)?.label, `${door.label} · shut`, door.id);
  }
});
test("GM456/457 Act IX/X resume first unfinished only, Hold On skips 255; legacy started resumes, unstarted blocked", () => {
  const resume = (flags) => L.interacts("basement").filter((i) => i.id.startsWith("act9-") && i.when(mk(flags))).map((i) => i.id);
  assert.deepEqual(resume(act9Through(230)), ["act9-resume-231"]);
  assert.deepEqual(resume(act9Through(254, { act9_s255_skipped: true, act9_hold_on_done: true })), ["act9-resume-256"]);
  assert.equal(L.activeStoryScene(mk(act9Through(254, { act9_s255_skipped: true })))?.node, "act9_hold_on_1");
  assert.deepEqual(resume({ act9_s217_done: true, act9_s218_done: true }), ["act9-resume-219"], "legacy started");
  assert.deepEqual(resume({ act7_s189_done: true }), [], "unstarted blocked before Act VIII done");
  assert.deepEqual(resume({}), []);
});
test("GM458/459 PARKS_SAMPLE_ON false, WCD-2780 unwired, shoulder approval 15 pending upload (no upload)", () => {
  assert.equal(PACKS.PARKS_SAMPLE_ON, false); assert.equal(SA.PARKS_SAMPLE_ON, false);
  assert.equal(SA.assetById("WCD-2780"), null);
  assert.equal(PACKS.HOTDOG_2780_SLOT.url, null); assert.equal(SA.HOTDOG_2780_SLOT.sha256, null);
  const approvals = read("docs/gabriel-approvals-20261226.md");
  assert.match(approvals, /15\. \*\*Alex shoulder R2 swap approved\.\*\*/);
  assert.match(approvals, /\*\*Pending upload\*\*/);
});

// ---------- Bug441-460 ----------
test("bug441 hasMetWoman in-person only: 48/67 excluded, 61/75/78 count", () => {
  const sarah48 = mk({ act2_s048_done: true });
  assert.equal(G.hasMetWoman(sarah48, "sarah"), false);
  assert.equal(G.canGiveGift(sarah48, "sarah", G.giftsFor("sarah")[0].id).ok, false, "Sarah refused after 48");
  assert.equal(G.hasMetWoman(mk({ act2_s067_done: true, olivia_criticism_done: true }), "olivia"), false, "Olivia 67 phone");
  assert.ok(G.hasMetWoman(mk({ act2_s061_done: true }), "jess"), "61 counts");
  assert.ok(G.hasMetWoman(mk({ act2_s075_done: true }), "lily"), "75 counts");
  const amber78 = mk({ act3_s078_done: true });
  assert.ok(G.hasMetWoman(amber78, "amber"));
  assert.ok(G.canGiveGift(amber78, "amber", G.giftsFor("amber")[0].id).ok, "Amber allowed after 78");
});
test("bug442 six Act II in-person flags count legacy; affinity/Olivia phone/fresh refused", () => {
  const six = [["amber", "amber_lookbook_done"], ["amber", "amber_failed_done"], ["jess", "jess_door_done"],
    ["sarah", "sarah_flyers_done"], ["riley", "riley_home_done"], ["lily", "lily_bench_done"]];
  for (const [who, flag] of six) assert.ok(G.hasMetWoman(mk({ [flag]: true }), who), flag);
  const aff = mk({}, { affinity: Object.fromEntries(W.map((w) => [w, 500])) });
  for (const w of W) assert.equal(G.canGiveGift(aff, w, G.giftsFor(w)[0].id).ok, false, `${w} affinity alone refused`);
  assert.equal(G.hasMetWoman(mk({ olivia_criticism_done: true }), "olivia"), false);
  for (const w of W) assert.equal(G.hasMetWoman(mk(), w), false, `${w} fresh`);
});
test("bug443 runChoice missing choice.next logs, generic banner, play mode, no effects", () => {
  C.LINES.__bug443 = { speaker: "Narration", text: "x", choices: [{ label: "Go", next: "__missing_node__", effects: [{ op: "flag", id: "bug443_landed" }] }] };
  const warns = []; const orig = console.warn; console.warn = (...a) => warns.push(a.join(" "));
  try {
    S.useGame.setState({ save: mk(), mode: "dialogue", node: "__bug443", popup: null, postWheel: null, banner: null });
    S.useGame.getState().pickChoice("Go");
  } finally { console.warn = orig; delete C.LINES.__bug443; }
  const st = S.useGame.getState();
  assert.equal(st.mode, "play"); assert.equal(st.node, null);
  assert.equal(st.banner, "That moment isn't available yet.");
  assert.ok(!st.save.flags.bug443_landed, "effects not applied");
  assert.ok(warns.some((w) => w.includes("__missing_node__")), "diagnostic logged");
});
test("bug444 release-check requires both npm test blocks and .output", () => {
  const block = { tests: 1, pass: 1, skipped: 0, fail: 0, todo: 0, cancelled: 0, suites: 0 };
  assert.ok(RC.summaryBlockError("npm test", [block]), "one block fails");
  assert.equal(RC.summaryBlockError("npm test", [block, block]), null);
  assert.equal(RC.summaryBlockError("Anya BT", [block]), null);
  assert.ok(RC.summaryBlockError("Anya BT", []));
  assert.equal(RC.bundleDirOk({ exists: false, bytes: 0, glbs: 0, audio: 0 }), false, ".output absent fails");
  assert.equal(RC.bundleDirOk({ exists: true, bytes: 100, glbs: 0, audio: 0 }), true);
  assert.match(read("scripts/release-check.mjs"), /if \(!bundleDirOk\(st\)\) ok = false/);
});
test("bug445 PanelShell confirm-open aligns with alertdialog selector", () => {
  assert.equal(BO.CONFIRM_DIALOG_SELECTOR, '[role="alertdialog"]');
  assert.ok(BO.confirmDialogOpen({ querySelector: (s) => s === '[role="alertdialog"]' ? {} : null }));
  assert.equal(BO.confirmDialogOpen({ querySelector: () => null }), false);
  assert.equal(BO.confirmDialogOpen(null), false);
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /confirmOpen = confirmDialogOpen\(document\)/);
  assert.ok(!overlay.includes("sectionRef.current?.querySelector('[role=\"alertdialog\"]')"));
});
test("bug446 release-check scans only Vite build output for warnings", () => {
  const out = "vite build ok\nwarning: real build warning\n__WCD_BUILD_END__\nwarning: smoke-only warning\n";
  assert.deepEqual(RC.newBuildWarnings(RC.buildOutputOnly(out)), ["warning: real build warning"]);
  assert.deepEqual(RC.newBuildWarnings(RC.buildOutputOnly("ok\n__WCD_BUILD_END__\nwarning: smoke\n")), []);
  assert.match(read("scripts/release-check.mjs"), /newBuildWarnings\(buildOutputOnly\(out\)\)/);
});
test("bug447 scene65 riley_home_2..4 reachable after reload until pass-seen, no second +8", () => {
  const save = mk({ riley_home: true }, { affinity: { ...mk().affinity, riley: 50 } });
  S.useGame.setState({ save, mode: "play", node: null, popup: null, postWheel: null, banner: null, log: [] });
  S.useGame.getState().openTalk("riley_home");
  S.useGame.getState().pickFlavor("direct");
  let st = S.useGame.getState();
  // Affinity pop-up, then post-wheel parks on riley_home; advance to pass chain.
  if (st.popup) { S.useGame.getState().clearToast(); S.useGame.getState().popupDismiss(); }
  for (let i = 0; i < 4 && S.useGame.getState().node !== "riley_home_2"; i++) S.useGame.getState().advanceLine();
  st = S.useGame.getState();
  assert.equal(st.node, "riley_home_2", `reached pass chain, node=${st.node}`);
  const affAfterStay = st.save.affinity.riley;
  // Reload: dialogue node is session state; save round-trips through normalize.
  const reloaded = L.normalizeSave(JSON.parse(JSON.stringify(st.save)));
  assert.equal(C.talkNode("riley", reloaded), "riley_home_2", "resume after reload");
  S.useGame.setState({ save: reloaded, mode: "play", node: null, popup: null, postWheel: null, log: [] });
  S.useGame.getState().openTalk(C.talkNode("riley", reloaded));
  assert.equal(S.useGame.getState().node, "riley_home_2");
  S.useGame.getState().advanceLine(); assert.equal(S.useGame.getState().node, "riley_home_3");
  S.useGame.getState().advanceLine(); assert.equal(S.useGame.getState().node, "riley_home_4");
  S.useGame.getState().pickChoice("Head home");
  st = S.useGame.getState();
  assert.ok(st.save.flags.riley_home_pass_seen);
  assert.equal(st.save.affinity.riley, affAfterStay, "no second +8 on resume");
  assert.notEqual(C.talkNode("riley", st.save), "riley_home_2", "chain closed after pass-seen");
});
test("bug448 Hold On resume after reload instead of 256, BT342 preserved", () => {
  const flags = act9Through(254, { act9_s255_skipped: true, ALEXA_CHOICE_HOLD: true, TRUE_LOCKED: true });
  const reloaded = L.normalizeSave(mk(flags));
  assert.ok(reloaded.flags.act9_s255_skipped && !reloaded.flags.act9_s255_done, "255 skipped never done");
  const live = L.interacts("basement").filter((i) => i.when(reloaded) && i.id.startsWith("act9-"));
  assert.deepEqual(live.map((i) => i.id), ["act9-hold-on-resume"]);
  assert.equal(live[0].node, "act9_hold_on_1");
  assert.equal(L.activeStoryScene(reloaded)?.node, "act9_hold_on_1");
  const done = L.normalizeSave(mk({ ...flags, act9_hold_on_done: true }));
  assert.deepEqual(L.interacts("basement").filter((i) => i.when(done) && i.id.startsWith("act9-")).map((i) => i.id),
    ["act9-resume-256"], "after Hold On prose, 256 opens");
});
test("bug449 rc24 collapsed-chain finish indistinguishable from legacy partial (documented)", () => {
  // Same flag state either way: chain done, last covered not done, no
  // completion stamp, nothing later. normalizeSave must replay (legacy
  // partial prose would be lost otherwise); documented for Gabriel.
  for (const chain of [101, 103, 105, 110, 116, 126, 160, 162]) {
    const done = L.collapsedDoneFlag(chain);
    const out = L.normalizeSave(mk({ [done]: true }));
    assert.equal(out.flags[done], undefined, `${chain} replays`);
  }
  assert.match(read("docs/batch2-release-notes.md"), /rc24 collapsed-chain saves are indistinguishable/);
});
test("bug450/451 HUD landscape/portrait minimap + Talk/Next/Pause (source; screenshot in report)", () => {
  const css = read("src/styles.css"), overlay = read("src/game/overlay.tsx");
  assert.match(css, /orientation: landscape\) and \(max-height: 500px\) and \(min-width: 720px\) \{\s*\n\s*\.game-root \.hud-minimap \{ height: 6\.5rem/);
  assert.match(css, /\.game-root \.hud-stick \{ height: 6rem/);
  assert.match(css, /orientation: portrait\) and \(max-width: 639px\)/);
  assert.match(overlay, /hud-minimap-label/);
  assert.ok(!overlay.includes("max-w-[70%] truncate"), "label no longer clips at 70%");
  const rail = overlay.slice(overlay.indexOf('data-hud="right-rail"'));
  assert.match(rail, />Talk</); assert.match(rail, />Next phase</); assert.match(rail, />Pause</);
  // Bug461: portrait has exactly one Pause and one Next phase — the
  // status card no longer duplicates them as Menu / Pass hour.
  const status = overlay.slice(overlay.indexOf('data-hud="status"'), overlay.indexOf('data-hud="objective"'));
  assert.ok(!status.includes(">Menu<") && !status.includes(">Pass hour<"));
});
test("bug452 failed audio URL recorded once, playback continues", async () => {
  AU.unlockAudio(); AU.setMusic("the-loop");
  const music = instances.at(-1);
  music.emit("error"); music.emit("error");
  assert.equal(AU.audioErrors.filter((u) => u === music.src).length, 1, "recorded once");
  AU.playSfx("atm-beep", 0.5);
  const sfx = instances.at(-1);
  assert.equal(sfx.paused, false, "playback continues after error");
  sfx.emit("error"); sfx.emit("error");
  assert.equal(AU.audioErrors.filter((u) => u === sfx.src).length, 1);
});
test("bug453 cap concurrent one-shots ~8, one element per SFX id, 50 rapid calls", () => {
  const before = instances.length;
  for (let i = 0; i < 50; i++) AU.playSfx(AU.SFX_IDS[i], 0.3);
  assert.ok(AU.activeSfxCount() <= AU.MAX_CONCURRENT_SFX, `active=${AU.activeSfxCount()}`);
  assert.equal(AU.MAX_CONCURRENT_SFX, 8);
  const created = instances.slice(before);
  assert.ok(created.length <= 8, `created ${created.length} elements for 50 calls`);
  // Same id reuses its element.
  const n = instances.length;
  AU.playSfx("atm-beep", 0.3); AU.playSfx("atm-beep", 0.3);
  assert.equal(instances.length, n, "reuse per id");
  for (const a of instances) a.pause();
});
test("bug454/455 tab show resumes only hide-paused; playSfx no-op while hidden", () => {
  AU.setMusic("main-theme");
  const music = instances.at(-1);
  assert.equal(music.paused, false);
  AU.handleVisibilityChange(true);
  assert.equal(music.paused, true, "hide pauses");
  const n = instances.length;
  AU.playSfx("cash-register", 0.5);
  assert.equal(instances.length, n, "no SFX element while hidden");
  AU.handleVisibilityChange(false);
  assert.equal(music.paused, false, "hide-paused resumes");
  // Already-paused before hide stays paused on show.
  music.pause();
  AU.handleVisibilityChange(true); AU.handleVisibilityChange(false);
  assert.equal(music.paused, true, "pre-paused not restarted");
  music.play();
});
test("bug456 pending pause callback preserved when volume changes mid-crossfade", async () => {
  AU.setAudioVolumes({ master: 1, music: 1, sfx: 1, muted: false });
  AU.setMusic("south-side-blues");
  await wait(900); // fade in completes
  const cur = instances.at(-1);
  assert.equal(cur.paused, false);
  AU.setMusic("off"); // fade out with pending pause
  AU.setAudioVolumes({ music: 0.5 }); // volume change mid-crossfade
  await wait(1200);
  assert.equal(cur.paused, true, "pending pause still fired");
  AU.setAudioVolumes({ master: 1, music: 1, sfx: 1, muted: false });
});
test("bug457 gamepad D-pad focus scoped to open panel [data-pad-scope]", () => {
  for (const mode of ["title", "pause", "journal", "bonds", "map", "phone", "dialogue", "popup", "results"])
    assert.equal(GP.padScopeSelector(mode), `[data-pad-scope="${mode}"]`, mode);
  assert.equal(GP.padScopeSelector("play"), ".game-root");
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /data-pad-scope=\{padScope \?\? tab\}/, "PanelShell scoped by tab/padScope (bug462)");
  assert.match(overlay, /data-pad-scope="pause"/); assert.match(overlay, /data-pad-scope="title"/);
  assert.match(overlay, /querySelector\(padScopeSelector\(st\.mode\)\)/);
  // Bug462: dungeon/crossroads map panels carry the map scope too.
  assert.match(overlay, /eyebrow="Dream floor"[^>]*padScope="map"/);
  assert.match(overlay, /eyebrow="Crossroads"[^>]*padScope="map"/);
});
test("bug458 dedupe HOTDOG_2780_SLOT/PARKS_SAMPLE_ON single source, false/unplaced", () => {
  assert.equal(PACKS.PARKS_SAMPLE_ON, SA.PARKS_SAMPLE_ON);
  assert.equal(PACKS.HOTDOG_2780_SLOT, SA.HOTDOG_2780_SLOT, "same object");
  assert.equal(SA.PARKS_SAMPLE_ON, false);
  assert.equal(SA.HOTDOG_2780_SLOT.url, null); assert.equal(SA.HOTDOG_2780_SLOT.sha256, null);
  assert.equal(SA.assetById("WCD-2780"), null, "unplaced");
  assert.ok(!read("src/game/story-packs.ts").includes("export const PARKS_SAMPLE_ON = false"));
});
test("bug459 /bronzeville 404 outside dev; non-loopback rejected", () => {
  assert.equal(BZ.bronzevilleAllowed("localhost"), true);
  assert.equal(BZ.bronzevilleAllowed("127.0.0.1"), true);
  for (const host of ["windy.example.com", "192.168.1.5", "10.0.0.2", ""]) assert.equal(BZ.bronzevilleAllowed(host), false, host);
  const route = read("src/routes/bronzeville.tsx");
  assert.match(route, /beforeLoad/); assert.match(route, /throw notFound\(\)/);
  assert.match(route, /Not available\./, "fallback kept");
});
test("bug460 migrateAct1V42b in normalizeSave, zero affinity change", () => {
  const save = mk({ riley_date_done: true }, { affinity: { ...mk().affinity, riley: 37, amber: -12 } });
  const out = L.normalizeSave(JSON.parse(JSON.stringify(save)));
  assert.ok(out.flags[PACKS.ACT1_V42B_BUILD_FLAG], "marker stamped");
  assert.deepEqual(out.affinity, save.affinity, "zero affinity change");
  const again = L.normalizeSave(out);
  assert.deepEqual(again.affinity, save.affinity, "idempotent");
  assert.match(read("src/game/logic.ts"), /migrateStoryPacks\(migrateAct1V42b\(drafted\)\)/);
});
test("460 build tag rc30", () => { assert.match(read("src/game/build.ts"), /rc51-sigma-gap25/); });
