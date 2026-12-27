// Pre-321 Story blockers (A1-A17) + GM batch5 slice 2 tasks 321-340:
// Act VIII turn-away gates, collapsed shared scenes, Scene 66 shortcut
// removal, PostWheel pagination, Act IX entry/resume, active-scene
// resolver/objective/map/Journal/minimap, guardrails, phone, log,
// act titles, Bonds/Journal ordering, single-location triggers.
//
// GM302 full walk: starts from store newGame() and plays every wired
// dialogue node 1-216 in scene order through the real store
// (openTalk/advanceLine/pickChoice/pickFlavor/popupChoose), then the
// Act IX/X chain from 217. Routing between scenes (phone/sleep/travel/
// combat) is bypassed by opening each scene's node directly and
// affinity is held at pass level so pass paths play; GAP scenes,
// unwired 24/35/37, and the Gabriel-gated 65 stub are excluded.
// GM304: dialogue node + Conversation Log are session-only (L3),
// documented in docs/story-review-queue.md; reload re-enters via the
// live trigger / Act IX resume point with flags intact.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
globalThis.Audio = class { constructor() { this.volume = 1; this.loop = false; this.paused = true; } play() { return Promise.resolve(); } pause() {} };
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden: false, addEventListener() {} };
const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts");
const SC = await import("../src/game/scenes.ts");
const SP = await import("../src/game/scene-places.ts");
const JN = await import("../src/game/journal-notes.ts");
const CL = await import("../src/game/conversation-log.ts");
const MAP = await import("../src/game/city-map.ts");
const PW = await import("../src/game/post-wheel.ts");
const LOC = await import("../src/game/story-loc.gen.ts");
const { BUILD_TAG } = await import("../src/game/build.ts");
const { useGame } = await import("../src/game/store.ts");
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const pad = (n) => String(n).padStart(3, "0");
const GAP = [102, 104, 106, 107, 108, 109, 111, 112, 117, 118, 119, 127, 151, 154, 161, 163, 164, 171, 172, 179, 183, 186, 188, 190, 209];
const HOME = { 83: "amber", 93: "sarah", 134: "lily", 166: "jess" };
const SEQ = Array.from({ length: 216 - 78 + 1 }, (_, i) => 78 + i); // rc51 GAP-25 split: all wired
const actOfN = (n) => n <= 100 ? 3 : n <= 119 ? 4 : n <= 164 ? 5 : n <= 172 ? 6 : n <= 190 ? 7 : 8;
const doneFlag = (n) => HOME[n] ? `${HOME[n]}_home_done` : `act${actOfN(n)}_s${pad(n)}_done`;
const mk = (flags = {}, aff = 100, extra = {}) => ({
  ...C.freshSave(), started: true, day: 6, slot: "afternoon",
  flags: { saw_computer: true, found_stone: true, mirror_dead: true, ...flags },
  affinity: Object.fromEntries(Object.keys(C.freshSave().affinity).map((w) => [w, aff])),
  ...extra,
});
/** Flags with every SEQ scene before `n` resolved all-pass. */
const flagsBefore = (n) => {
  const flags = { act2_s077_done: true };
  for (const m of SEQ) {
    if (m >= n) break;
    flags[doneFlag(m)] = true;
    if (HOME[m]) flags[`${HOME[m]}_home_played`] = true;
  }
  return flags;
};

test("pre-321 A1-A4 Act VIII gates: turn-away flags/skips, pass flags, 286, ADAPTED 205 displayed (2026-12-26)", () => {
  const cases = [
    [192, "jess", "repair", [], 193], [193, "riley", "repair", [194], 195],
    [195, "sarah", "repair", [196], 197], [197, "olivia", "repair", [198, 199], 200],
    [201, "amber", "repair", [202, 203, 204], 205], [205, "olivia", "home", [206], 207],
    [208, "anya", "repair", [209, 210, 211], 212], [214, "lily", "repair", [215, 216], 217],
  ];
  for (const [scene, who, kind, skip, next] of cases) {
    const before = mk(flagsBefore(scene), 0);
    assert.equal(L.activeStoryScene(before)?.scene, scene, `${scene} active before gate`);
    // Store route: below-gate affinity turns away with neutral banner only.
    useGame.setState({ save: { ...before, scene: SP.triggerScene(scene) }, mode: "play", node: null, popup: null, toast: null, postWheel: null, banner: null, log: [], logOpen: false });
    useGame.getState().openTalk(`act8_s${pad(scene)}`);
    const st = useGame.getState();
    assert.equal(st.mode, "play", `${scene} turn-away does not enter dialogue`);
    if (scene === 205) {
      // ADAPTED approved 2026-12-26: Olivia 205 lines display as canon.
      assert.ok(st.banner.includes(LOC.LOC_STRINGS.LOC_S205_OLIVIA_TURNAWAY_01), "205 ADAPTED displayed");
    } else if (scene === 214) {
      // Story-batch6 502: Lily 214 shows approved LOC_S214_LILY_TURNAWAY_02
      // verbatim in banner+log; 01/03 stay hidden; invented line absent.
      assert.equal(st.banner, LOC.LOC_STRINGS.LOC_S214_LILY_TURNAWAY_02, "214 approved line");
      assert.equal(st.log.filter((e) => e.text === LOC.LOC_STRINGS.LOC_S214_LILY_TURNAWAY_02).length, 1, "214 one log entry");
      assert.ok(!st.banner.includes(LOC.LOC_STRINGS.LOC_S214_LILY_TURNAWAY_01), "214 _01 hidden");
      assert.ok(!st.banner.includes(LOC.LOC_STRINGS.LOC_S214_ALEX_TURNAWAY_03), "214 _03 hidden");
    } else {
      // Story-batch6 503/504: flags/skips only, no invented banner/log line.
      assert.equal(st.banner, null, `${scene} no invented banner`);
      assert.ok(!st.log.some((e) => /turned Alex away\. \(Scene/.test(e.text ?? "")), `${scene} no invented log line`);
      for (const key of Object.keys(LOC.LOC_STRINGS).filter((k) => k.includes(`S${pad(scene)}`) && k.includes("TURNAWAY")))
        assert.ok(!(st.banner ?? "").includes(LOC.LOC_STRINGS[key]), `${scene} ADAPTED line not in banner`);
    }
    assert.ok(!/turned Alex away\. \(Scene/.test(st.banner ?? ""), `${scene} invented line absent`);
    assert.ok(st.save.flags[`${who}_${kind}_done`] && st.save.flags[`${who}_${kind}_turnaway`], `${scene} turnaway flags`);
    assert.ok(st.save.flags[`act8_s${pad(scene)}_done`], `${scene} gate scene resolved`);
    for (const n of skip) assert.ok(st.save.flags[`act8_s${pad(n)}_skipped`], `${n} skipped`);
    assert.equal(L.activeStoryScene(st.save)?.scene, next, `${scene} turn-away advances to ${next}`);
    // Pass route: terminal Continue flag stamps played/done, no skips.
    const passed = L.applyEffects(mk(flagsBefore(scene)), [{ op: "flag", id: `act8_s${pad(scene)}_done` }]).save;
    assert.ok(passed.flags[`${who}_${kind}_played`] && passed.flags[`${who}_${kind}_done`], `${scene} pass flags`);
    assert.ok(!passed.flags[`${who}_${kind}_turnaway`], `${scene} pass is not turn-away`);
    for (const n of skip) assert.ok(!passed.flags[`act8_s${pad(n)}_skipped`], `${n} not skipped on pass`);
  }
  // 200 after 197 and 207 after 205 are covered above; 286 softened only
  // when BOTH Olivia turn-aways are set (live play can now set both).
  const both = { olivia_repair_turnaway: true, olivia_home_turnaway: true };
  assert.equal(SC.scene286Lines(both)[0].text, LOC.LOC_STRINGS.LOC_S286_OLIVIA_AFTER_TURNAWAY_01);
  assert.notEqual(SC.scene286Lines({ olivia_repair_turnaway: true })[0].text, LOC.LOC_STRINGS.LOC_S286_OLIVIA_AFTER_TURNAWAY_01);
  assert.notEqual(SC.scene286Lines({ olivia_home_turnaway: true })[0].text, LOC.LOC_STRINGS.LOC_S286_OLIVIA_AFTER_TURNAWAY_01);
  // Legacy turn-away stamps skips on normalize.
  const legacy = L.normalizeSave(mk({ riley_repair_turnaway: true }));
  assert.ok(legacy.flags.act8_s193_done && legacy.flags.act8_s194_skipped, "legacy skip stamp");
});

test("pre-321 A15 Act IX entry after 214 turn-away; mid-IX/X resume; blocked before Act VIII done", () => {
  const entry = (f) => L.interacts("basement").find((i) => i.id === "act9-entry")?.when(mk(f));
  assert.equal(entry({ act7_s189_done: true }), false, "189 alone blocked");
  assert.equal(entry({ act8_s215_done: true }), false, "215 alone blocked");
  assert.equal(entry({ lily_repair_turnaway: true, act8_s214_done: true }), true, "214 turn-away unlocks");
  assert.equal(entry({ act8_s216_done: true }), true);
  // Resume: first unfinished scene only, completed never replay.
  const resume = (f) => L.interacts("basement").filter((i) => i.id.startsWith("act9-") && i.when(mk(f))).map((i) => i.node);
  assert.deepEqual(resume({ act8_s216_done: true, act9_s217_done: true, act9_s218_done: true }), ["act9_s219"]);
  assert.deepEqual(resume({ lily_repair_turnaway: true, act9_s217_done: true }), ["act9_s218"]);
  assert.deepEqual(resume({ act8_s216_done: true, act10_s293_done: true, act9_s217_done: true }), [], "293 done: no resume");
  assert.equal(L.activeStoryScene(mk({ act8_s216_done: true, act9_s217_done: true }))?.scene, 218);
});

test("pre-321 A6 Scene 66 shortcuts removed (negative probes)", () => {
  const LILY1 = { lily_romcom_done: true, lily_visit_done: true, lily_lockout_done: true, lily_inside_done: true, lily_sink_done: true };
  const bench = (flags) => C.activeStory("lily", mk({ ...LILY1, ...flags })) === "lily_bench";
  assert.ok(!bench({ act2_s077_done: true }), "act2 past-scene no longer releases");
  for (const who of ["amber", "sarah", "lily", "jess"])
    assert.ok(!bench({ [`${who}_home_done`]: true }), `${who}_home_done no longer releases`);
  assert.ok(bench({ amber_failed_done: true, sarah_flyers_done: true, riley_home_done: true }), "all resolved releases");
  assert.ok(bench({ amber_closed: true, sarah_closed: true, riley_cold: true }), "closed/cold releases");
});

test("pre-321 A9/A10 chains split rc51: own node/trigger/place/journal, legacy stamp", () => {
  const groups = { 101: [101, 102], 103: [103, 104], 105: [105, 106, 107, 108, 109], 110: [110, 111, 112], 116: [116, 117, 118, 119], 126: [126, 127], 160: [160, 161], 162: [162, 163, 164] };
  for (const [chain, covers] of Object.entries(groups)) {
    const n = Number(chain);
    assert.ok(C.LINES[`act${actOfN(n)}_s${pad(n)}`], `${n} chain node`);
    for (const m of covers.slice(1)) {
      assert.ok(C.LINES[`act${actOfN(m)}_s${pad(m)}`], `${m} split node (rc51)`);
      assert.ok(SP.SCENE_PLACES[m], `${m} split place (rc51)`);
      assert.ok(JN.JOURNAL_NOTE_SCENES.includes(m), `${m} journal note scope (rc51)`);
    }
  }
  // Legacy: a far-past save stamps the whole split group; partial
  // post-split progress (117 done, 116 not) is left alone.
  const far = L.normalizeSave(mk({ act4_s119_done: true }));
  assert.ok(far.flags.act4_s116_done && far.flags.act4_s117_done && far.flags.act4_s118_done, "far-past stamps group");
  assert.ok(L.normalizeSave(mk({ act5_s164_done: true })).flags.act5_s162_done);
  assert.ok(!L.normalizeSave(mk({ act4_s117_done: true })).flags.act4_s116_done, "partial left alone");
});

test("pre-321 A13 PostWheel pagination: exact text, pager state, overlay wiring", () => {
  const text = Array.from({ length: 12 }, (_, i) => `Sentence ${i + 1} stays exactly as written.`).join(" ");
  const pages = PW.paginatePostWheel(text, 120);
  assert.ok(pages.length > 1);
  assert.equal(pages.join(" "), text, "pages rejoin to canon text");
  assert.deepEqual(PW.pagerState(0, pages.length), { page: 0, pages: pages.length, isFirst: true, isLast: false });
  assert.equal(PW.pagerNext(pages.length - 1, pages.length), pages.length - 1, "next clamps at last");
  assert.equal(PW.pagerPrev(0, pages.length), 0, "prev clamps at first");
  assert.deepEqual(PW.paginatePostWheel("One line."), ["One line."]);
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /paginatePostWheel/);
  assert.match(overlay, /← Prev/);
  assert.ok(!overlay.includes("Scroll ↓"), "scrollable paragraph replaced");
});

test("321-326/339 resolver, objective, map pin, Journal line agree; one location only", () => {
  const SCENE_IDS = ["bronzeville", "basement", "store", "theater", "laundry", "cafe", "argyle", "track", "wells", "edgewater", "crossroads", "factory", "city", "train", "dungeon"];
  for (const n of SEQ) {
    const save = mk(flagsBefore(n));
    const active = L.activeStoryScene(save);
    assert.equal(active?.scene, n, `${n} resolver`);
    assert.equal(active.title, SP.SCENE_PLACES[n].title, `${n} canon title`);
    assert.equal(L.objective(save), `${active.title} (Scene ${n}).`, `${n} objective agrees`);
    const pin = MAP.activeSceneMapPin(active);
    assert.ok(pin.label.includes(`(Scene ${n})`) && pin.label.includes(active.title), `${n} map pin agrees`);
    if (active.place === "basement-fallback" || active.place === "crossroads")
      assert.equal(pin.hoodId, "south-0", `${n} fallback/dream pin at bungalow only`);
    // 339: exactly one live Acts III-VIII story trigger across all scenes.
    const liveIds = SCENE_IDS.flatMap((scene) => L.interacts(scene)
      .filter((i) => /^(act[3-8]-s\d{3}|amber-home|sarah-home|lily-home|jess-home)$/.test(i.id) && i.when(save))
      .map((i) => `${scene}/${i.id}`));
    assert.deepEqual(liveIds, [`${active.playableScene}/${active.triggerId}`], `${n} single live trigger`);
  }
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /journal-objective/, "325 Journal objective line wired");
  assert.match(overlay, /story-pin/, "323 map pin wired");
  assert.match(overlay, /minimap-story-pointer/, "324 minimap pointer wired");
  // 324 compass math: north/east/south/west + here.
  assert.equal(L.compassTo({ x: 0, z: 0 }, { x: 0, z: -2 }).label, "N");
  assert.equal(L.compassTo({ x: 0, z: 0 }, { x: 2, z: 0 }).label, "E");
  assert.equal(L.compassTo({ x: 0, z: 0 }, { x: 0, z: 2 }).label, "S");
  assert.equal(L.compassTo({ x: 0, z: 0 }, { x: -2, z: 0 }).label, "W");
  assert.equal(L.compassTo({ x: 1, z: 1 }, { x: 1, z: 1 }).label, "here");
});

test("327 turn-away pointer advances, never points at skipped follow-on", () => {
  const cases = [
    [{ ...flagsBefore(83), amber_home_done: true, amber_home_turnaway: true }, 84],
    [{ ...flagsBefore(93), sarah_home_done: true, sarah_home_turnaway: true }, 95],
    [{ ...flagsBefore(134), lily_home_done: true, lily_home_turnaway: true, act5_s136_skipped: true, act5_s137_skipped: true }, 138],
    [{ ...flagsBefore(166), jess_home_done: true, jess_home_turnaway: true }, 173],
  ];
  for (const [flags, next] of cases) {
    const active = L.activeStoryScene(mk(flags));
    assert.equal(active?.scene, next, `pointer -> ${next}`);
    assert.ok(L.objective(mk(flags)).includes(`(Scene ${next})`));
  }
});

test("328-331 day/sleep/energy/burnout guardrails keep the story chain", () => {
  const save = mk(flagsBefore(95), 100, { day: 9, slot: "afternoon", energy: 50 });
  assert.equal(L.activeStoryScene(save)?.scene, 95);
  // 328: finishing a waking scene (terminal flag only) moves no day/slot.
  const finished = L.applyEffects(save, [{ op: "flag", id: "act3_s095_done" }]).save;
  assert.equal(finished.day, 9); assert.equal(finished.slot, "afternoon");
  // A slot effect advances one slot, never a day.
  const slotted = L.applyEffects(save, [{ op: "slot" }]).save;
  assert.equal(slotted.day, 9); assert.equal(slotted.slot, "evening");
  // 329: sleep advances one day, keeps Acts III-VIII done flags + trigger.
  const slept = L.sleep(save);
  assert.equal(slept.day, 10); assert.equal(slept.slot, "early"); assert.equal(slept.energy, 100);
  for (const n of SEQ.filter((m) => m < 95)) assert.ok(slept.flags[doneFlag(n)], `${n} done survives sleep`);
  assert.equal(L.activeStoryScene(slept)?.scene, 95);
  // 330: energy to zero routes to burnout/rest, trigger not dropped.
  const drained = L.applyEffects({ ...save, energy: 5 }, [{ op: "energy", n: -10 }]);
  assert.equal(drained.burned, true);
  assert.equal(L.activeStoryScene(drained.save)?.scene, 95);
  assert.equal(L.waitHour({ ...save, energy: 3 }).burned, true);
  // 331: burnout then recovery (sleep) leaves next trigger reachable.
  const recovered = L.sleep(L.burnout(save));
  assert.equal(L.activeStoryScene(recovered)?.scene, 95);
  for (const n of SEQ.filter((m) => m < 95)) assert.ok(recovered.flags[doneFlag(n)], `${n} done survives burnout`);
});

test("332-333 phone history across save/load, unread clears on open, log excluded L8", () => {
  const save = mk({}, 0, { day: 1 });
  const beats = C.THREADS.find((t) => t.id === "riley").beats;
  assert.equal(L.pendingPhone(save, beats)?.id, "riley_1", "unread before open");
  useGame.setState({ save, mode: "phone", node: null, popup: null, toast: null, postWheel: null, banner: null, log: [], logOpen: false });
  useGame.getState().markPhoneRead("riley");
  let st = useGame.getState();
  assert.equal(L.pendingPhone(st.save, beats), null, "unread clears on open");
  assert.equal(L.readyPhone(st.save, beats)?.id, "riley_1", "still replyable after read");
  // Read state survives serialize + normalize (reload).
  const revived = L.normalizeSave(JSON.parse(JSON.stringify(st.save)));
  assert.equal(L.pendingPhone(revived, beats), null, "read survives reload");
  // Reply history persists; phone never appends to Conversation Log.
  useGame.getState().phoneReply("riley_1", "alive");
  st = useGame.getState();
  assert.equal(st.log.length, 0, "phone excluded from log L8");
  const revived2 = L.normalizeSave(JSON.parse(JSON.stringify(st.save)));
  assert.equal(revived2.phoneChoices.riley_1, "alive", "history across save/load");
  const beat = beats.find((b) => b.id === "riley_1");
  assert.ok(beat.choices.find((c) => c.id === revived2.phoneChoices.riley_1)?.reply, "reply text derivable");
  assert.equal(CL.canOpenLog("phone"), false);
});

test("334-335 Conversation Log headers 78-216 + 200 cap session-only", () => {
  for (const n of SEQ) {
    const header = CL.sceneHeader({ scene: n, place: SP.triggerScene(n) });
    const title = SP.SCENE_PLACES[n].title;
    const [location, rest] = title.split(" — ");
    assert.ok(header.startsWith(`Scene ${n} · Act ${actOfN(n)} · `), `${n} header prefix: ${header}`);
    assert.ok(header.includes(location), `${n} header location`);
    if (rest) assert.ok(header.includes(rest), `${n} header title split`);
  }
  let log = [];
  for (let i = 0; i < 250; i++)
    log = CL.appendLog(log, i % 2
      ? { kind: "choice", label: `c${i}`, scene: 95, place: "city" }
      : { kind: "line", speaker: "Alex", text: `l${i}`, scene: 95, place: "city" });
  assert.equal(log.length, 200, "L2 cap");
  assert.equal(log[0].kind === "line" ? log[0].text : log[0].label, "l50", "oldest dropped, order kept");
  assert.ok(!JSON.stringify(mk({})).includes("session line"), "log not in Save (L3)");
});

test("336-338 act titles from done flags incl. split scenes; Bonds/Journal ordering", () => {
  assert.equal(L.actTitle(mk({ act3_s100_done: true })), "Act IV");
  assert.equal(L.actTitle(mk({ act4_s116_done: true })), "Act IV", "116 alone (rc51 split)");
  assert.equal(L.actTitle(mk({ act4_s119_done: true })), "Act V", "119 ends Act IV");
  assert.equal(L.actTitle(mk({ act5_s162_done: true })), "Act V", "162 alone (rc51 split)");
  assert.equal(L.actTitle(mk({ act5_s164_done: true })), "Act VI", "164 = Act V end");
  assert.equal(L.actTitle(mk({ act6_s170_done: true })), "Act VI", "170 alone (rc51 split)");
  assert.equal(L.actTitle(mk({ act6_s172_done: true })), "Act VII", "172 ends Act VI");
  assert.equal(L.actTitle(mk({ act7_s189_done: true })), "Act VII", "189 alone (rc51 split)");
  assert.equal(L.actTitle(mk({ act7_s190_done: true })), "Act VIII", "190 ends Act VII");
  assert.equal(L.actTitle(mk({ act8_s216_done: true })), "Act IX");
  assert.equal(L.actTitle(mk({ act9_s255_done: true })), "Act X");
  assert.equal(L.actTitle(mk({ act4_s101_done: true })), "Act IV", "no advance mid-act");
  // 337: Bonds include reached Acts III-VIII scenes incl. rc51 split scenes.
  const flags = {};
  for (const n of SEQ) { flags[doneFlag(n)] = true; if (HOME[n]) flags[`${HOME[n]}_home_played`] = true; }
  const save = mk(flags);
  for (const who of ["riley", "amber", "lily", "anya", "jess", "sarah", "olivia"]) {
    const history = JN.sceneBondHistory(save, who);
    assert.ok(history.length > 0, `${who} bond history`);
    for (const n of GAP.filter((m) => m <= 119)) assert.ok(!history.some((h) => h.startsWith(`Scene ${n} `) || h.startsWith(`Scene ${n} —`)), `${who} Act IV dream split ${n} has no bond owner`);
  }
  assert.ok(JN.sceneBondHistory(save, "olivia").some((h) => h.includes("Scene 126")), "126 in Olivia history");
  assert.ok(JN.sceneBondHistory(save, "olivia").some((h) => h.includes("Scene 127")), "127 split scene in Olivia history (rc51)");
  // 338: Journal Notes newest first across Acts II-VIII.
  const notes = JN.sceneNotes(mk({ act2_s077_done: true, ...flags }));
  const scenes = notes.map((n) => n.scene);
  assert.deepEqual(scenes, [...scenes].sort((a, b) => b - a), "newest first");
  assert.equal(scenes[0], 216);
});

test("302/GM304 full walk from newGame 1-216 + Act IX/X chain; log session-only documented", () => {
  mem.clear();
  useGame.getState().newGame();
  assert.equal(useGame.getState().save.started, true);
  const inv = {};
  for (const [k, v] of Object.entries(SC.GROK_SCENES)) (inv[v] ??= []).push(k);
  const pickNode = (n) => {
    const ks = (inv[n] ?? []).filter((k) => C.LINES[k]);
    return ks.find((k) => new RegExp(`^act\\d+_s${pad(n)}$`).test(k)) ?? ks.find((k) => k.endsWith("_home")) ?? ks[0];
  };
  const drive = (cap) => {
    let steps = 0;
    while (steps++ < cap) {
      const st = useGame.getState();
      if (st.mode === "combat") { useGame.setState({ mode: "play", node: null }); return; }
      if (st.popup && !st.popup.ready && st.popup.preWheel) { useGame.getState().advanceLine(); continue; }
      if (st.popup && !st.popup.ready) { useGame.getState().clearToast(); continue; }
      if (st.popup?.ready) { useGame.getState().popupChoose(st.popup.options.includes("stay") ? "stay" : "help"); continue; }
      if (st.postWheel) { useGame.getState().advanceLine(); continue; }
      if (st.mode !== "dialogue") return;
      const line = C.resolveLine(st.node, st.save);
      if (!line) return;
      if (line.wheel) { useGame.getState().pickFlavor("empathetic"); continue; }
      if (line.choices?.length) { useGame.getState().pickChoice(line.choices.find((c) => c.label === "Continue")?.label ?? line.choices[0].label); continue; }
      useGame.getState().advanceLine();
      if (!line.next) return;
    }
    assert.fail(`drive exceeded ${cap} steps at ${useGame.getState().node}`);
  };
  let walked = 0;
  for (let n = 1; n <= 216; n++) {
    if ([24, 35, 37, 65].includes(n)) continue; // rc51: split scenes walk too
    const node = pickNode(n);
    assert.ok(node, `${n} wired node`);
    const save = useGame.getState().save;
    useGame.setState({ save: { ...save, scene: "basement", affinity: Object.fromEntries(Object.keys(save.affinity).map((w) => [w, 100])) },
      mode: "play", node: null, popup: null, toast: null, postWheel: null, banner: null, logOpen: false });
    useGame.getState().openTalk(node);
    drive(160);
    const st = useGame.getState();
    assert.notEqual(st.mode, "dialogue", `${n} (${node}) finished`);
    assert.equal(st.postWheel, null, `${n} post-wheel cleared`);
    walked++;
  }
  assert.ok(walked > 180, `walked ${walked} scenes from newGame`);
  // Act IX/X: one chain walk from the 217 entry node.
  const save = useGame.getState().save;
  useGame.setState({ save: { ...save, scene: "basement" }, mode: "play", node: null, popup: null, toast: null, postWheel: null, banner: null, logOpen: false });
  useGame.getState().openTalk("act9_s217");
  drive(4000);
  assert.ok(useGame.getState().save.flags.act10_s293_done, "finale reached");
  const queue = read("docs/story-review-queue.md");
  assert.ok(queue.includes("session-only (L3)"), "GM304 documented");
});

test("340 build tag + docs counts", () => {
  assert.equal(BUILD_TAG, "rc51-sigma-gap25");
  assert.ok(read("README.md").includes("rc51-sigma-gap25"));
  const notes = read("docs/batch2-release-notes.md");
  assert.ok(notes.includes("463 pass /\n4 skip / 0 fail") || notes.includes("463 pass / 4 skip / 0 fail"), "rc23 bot counts");
  assert.ok(notes.includes("rc24-tasks321-340"));
  assert.ok(read("docs/scene-trigger-inventory.md").includes("135 triggers"));
});
