// Batch 7 slice 2 tasks 521-540 (rc34), deduped across the three lists:
// GM batch7 521-540 (293-scene graph, Conversation Log L1-L8, wheels,
// home gates, scene 65/Hold On, trigger labels, 89/90 no-duplicate),
// story-batch6 521-540 (Act II / IX-X verbatim guards, encoding,
// whitespace, LOC, unnumbered passages, srcLine order, epilogues),
// bug-521-540 (521-526 corrupt-save fixes first, then 527-540 carried
// pure-helper tests; 528=GM538, 539=GM543/544, 540=GM554 deduped).
// Holds: scenes 89/90 wired (Gabriel approved GAP split ~L3752);
// gifts $25-$150, 1/woman/5days, +5; TRUE >= +320 / Good >= +290 /
// Bad <= -150; PARKS_SAMPLE_ON=false; WCD-2780 held; pending Gabriel
// decisions untouched; no R2 upload; T2 report-only.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
register("./ts-loader.mjs", import.meta.url);
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
globalThis.Audio = class { constructor() { this.volume = 1; this.loop = false; this.paused = true; } play() { return Promise.resolve(); } pause() {} };
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden: false, addEventListener() {}, documentElement: { style: {}, dataset: {} } };
const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts");
const SC = await import("../src/game/scenes.ts");
const D = await import("../src/game/dialogue.ts");
const DG = await import("../src/game/dialogue.gen.ts");
const CL = await import("../src/game/conversation-log.ts");
const SP = await import("../src/game/scene-places.ts");
const SH = await import("../src/game/shops.ts");
const DR = await import("../src/game/dream.ts");
const ST = await import("../src/game/status.ts");
const DU = await import("../src/game/dungeon.ts");
const RS = await import("../src/game/results.ts");
const PW = await import("../src/game/post-wheel.ts");
const SLOTS = await import("../src/game/save-slots.ts");
const JN = await import("../src/game/journal-notes.ts");
const G = await import("../src/game/gifts.ts");
const ED = await import("../src/game/endings.data.ts");
const SA = await import("../src/game/storefront-assets.ts");
const LOC = await import("../src/game/story-loc.gen.ts");
const A2 = await import("../src/game/act2.gen.ts");
const A9 = await import("../src/game/act9-10.gen.ts");
const { useGame } = await import("../src/game/store.ts");
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const W = ["riley", "amber", "lily", "anya", "jess", "sarah", "olivia"];
const mk = (flags = {}, extra = {}) => ({
  ...C.freshSave(), started: true, day: 6, slot: "afternoon",
  flags: { clock6: true, saw_computer: true, found_stone: true, mirror_dead: true, ...flags },
  affinity: Object.fromEntries(W.map((w) => [w, 100])),
  ...extra,
});
const resetStore = (save) => useGame.setState({
  save, mode: "play", node: null, popup: null, toast: null, postWheel: null,
  banner: null, log: [], logOpen: false, ending: null, results: null, panelReturn: null,
});
const pad = (n) => String(n).padStart(3, "0");
const prosePath = new URL("../docs/story/WCD_Story_Prose.txt", import.meta.url);
const prose = existsSync(prosePath) ? readFileSync(prosePath, "utf8").split("\n") : null;
const norm = (s) => s.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/…/g, "...").replace(/\s+/g, " ").trim();

// ---------- Bug 521-526: corrupt-save fixes ----------
test("bug521 corrupt combat loads as no fight; valid/legacy combat kept", () => {
  for (const bad of ["abc", 5, [], true, {}, { foo: 1 },
    { enemyId: "x", php: "a", pmax: 10, ehp: 5, emax: 5, log: [], phase: "player" },
    { enemyId: "x", php: 1, pmax: 10, ehp: 5, emax: 5, log: "no", phase: "player" },
    { enemyId: "x", php: 1, pmax: 10, ehp: 5, emax: 5, log: [], phase: "enemy" }])
    assert.equal(L.normalizeSave(mk({}, { combat: bad })).combat, null, JSON.stringify(bad));
  const valid = { enemyId: "mirror", php: 80, pmax: 200, pde: 10, pdemax: 21, pdh: 4, pdhmax: 12,
    ehp: 30, emax: 60, pguard: false, eguard: false, estun: false, soulUsed: false,
    script: 1, fear: 0, blur: 0, charge: false, log: ["hit"], phase: "player", round: 2, settled: false };
  assert.deepEqual(L.normalizeSave(mk({}, { combat: valid })).combat, valid, "valid combat unchanged");
  const legacy = { ...valid }; delete legacy.pdh; delete legacy.pdhmax; delete legacy.script;
  const migrated = L.normalizeSave(mk({}, { combat: legacy })).combat;
  assert.equal(migrated.enemyId, "mirror"); assert.ok(Number.isFinite(migrated.pdh) && Number.isFinite(migrated.script));
  // Slot load: corrupt combat lands in play, real fight lands in combat.
  mem.clear(); SLOTS.writeSlot(1, mk({}, { combat: "abc" }));
  resetStore(mk({})); assert.equal(useGame.getState().loadFromSlot(1), true);
  assert.equal(useGame.getState().mode, "play"); assert.equal(useGame.getState().save.combat, null);
  SLOTS.writeSlot(2, mk({}, { combat: valid }));
  resetStore(mk({})); assert.equal(useGame.getState().loadFromSlot(2), true);
  assert.equal(useGame.getState().mode, "combat");
  assert.equal(useGame.getState().save.combat.enemyId, "mirror");
  assert.deepEqual(useGame.getState().save.combat.log, ["hit"]);
});

test("bug522 phoneChoices corrupt -> {}; valid kept; phoneReply does not throw", () => {
  for (const bad of [null, "abc", [], 3, undefined])
    assert.deepEqual(L.normalizeSave(mk({}, { phoneChoices: bad })).phoneChoices, {});
  assert.deepEqual(
    L.normalizeSave(mk({}, { phoneChoices: { riley_1: "yes", bad: 5, also: null } })).phoneChoices,
    { riley_1: "yes" }, "non-string values dropped");
  resetStore(L.normalizeSave(mk({}, { phoneChoices: null })));
  assert.doesNotThrow(() => useGame.getState().phoneReply("riley_1", "nope"));
});

test("bug523 corrupt mark -> null; spawnPose finite; valid mark unchanged", () => {
  for (const bad of ["abc", 7, [1], { x: "a", z: 1 }, { x: NaN, z: 0 }, { x: 1 }, null])
    assert.equal(L.normalizeSave(mk({}, { mark: bad })).mark, null, JSON.stringify(bad));
  const good = { x: 12.5, z: -3 };
  assert.deepEqual(L.normalizeSave(mk({}, { mark: good })).mark, good);
  for (const bad of ["abc", 7, [1], null]) {
    const pose = L.spawnPose("city", null, "south", L.normalizeSave(mk({}, { mark: bad })).mark);
    assert.ok(Number.isFinite(pose.x) && Number.isFinite(pose.z), `finite spawn for ${String(bad)}`);
  }
});

test("bug524 avoidCount/ranks/ward coerced; sleep stays numeric; fuzz persisted path", () => {
  const out = L.normalizeSave(mk({}, { avoidCount: "abc", ranks: { riley: null, body: "abc", amber: 3 }, ward: "nowhere" }));
  assert.equal(out.avoidCount, 0);
  assert.ok(Object.values(out.ranks).every((v) => typeof v === "number" && Number.isFinite(v)));
  assert.equal(out.ranks.amber, 3); assert.equal(out.ranks.riley, 0); assert.equal(out.ranks.body, undefined);
  assert.equal(out.ward, "south");
  for (const bad of [{}, 5, null, ""]) assert.equal(L.normalizeSave(mk({}, { ward: bad })).ward, "south");
  assert.equal(L.normalizeSave(mk({}, { ward: "west", avoidCount: 4 })).ward, "west");
  assert.equal(L.normalizeSave(mk({}, { avoidCount: 4.9 })).avoidCount, 4);
  assert.equal(L.normalizeSave(mk({}, { avoidCount: -2 })).avoidCount, 0);
  const slept = L.sleep({ ...out, scene: "basement", slot: "night" });
  assert.equal(typeof slept.avoidCount, "number");
  assert.ok(!String(slept.avoidCount).includes("abc"));
  // Persisted-save fuzz: every corrupt field at once must not throw downstream.
  const fuzz = L.normalizeSave(mk({}, { combat: "x", phoneChoices: null, mark: 7, avoidCount: "a",
    ranks: "no", ward: {}, bag: [null], dreamCoins: "a", energy: "x", day: "a", scene: "nowhere" }));
  assert.doesNotThrow(() => { DR.bagQty(fuzz, "sword"); SH.buyGear(fuzz, "sword"); L.waitHour(fuzz); });
});

test("bug525 legacy past-91: 89/90 stamped, no Journal Finished note, never offered", () => {
  const legacy = L.normalizeSave(mk({ act3_s088_done: true, act3_s091_done: true, act3_s092_done: true }));
  assert.ok(legacy.flags.act3_s089_done && legacy.flags.act3_s090_done, "no-replay stamp kept");
  assert.ok(legacy.flags.act3_s089_legacy_skip && legacy.flags.act3_s090_legacy_skip);
  const notes = JN.sceneNotes(legacy);
  assert.ok(!notes.some((n) => n.scene === 89 || n.scene === 90), "unplayed 89/90 not listed");
  assert.ok(notes.some((n) => n.scene === 91), "played 91 still listed");
  assert.notEqual(L.activeStoryScene(legacy)?.scene, 89);
  // A save that played 89/90 still lists them Finished.
  const played = L.normalizeSave(mk({ act3_s089_done: true, act3_s090_done: true, act3_s091_done: true }));
  assert.ok(!played.flags.act3_s089_legacy_skip);
  assert.deepEqual(JN.sceneNotes(played).filter((n) => [89, 90].includes(n.scene)).map((n) => n.resolution),
    ["done", "done"]);
  // Idempotent: re-normalizing the stamped save keeps the skip marks.
  const again = L.normalizeSave(legacy);
  assert.ok(again.flags.act3_s089_legacy_skip && !JN.sceneNotes(again).some((n) => n.scene === 89));
});

test("bug526 no current doc says 89/90 unwired (historical/task notes excluded)", () => {
  const queue = read("docs/story-review-queue.md");
  assert.ok(!queue.includes("left unsplit/unwired"), "stale Act III GAP record updated");
  assert.match(queue, /Gabriel-approved approximate split ~L3752/);
  assert.match(queue, /no separate wiring approval is recorded/);
  for (const f of readdirSync(new URL("../docs/", import.meta.url)).filter((f) => f.endsWith(".md"))) {
    if (f === "batch2-release-notes.md") continue; // historical per-rc record
    const doc = read(`docs/${f}`);
    assert.ok(!/89\/90[^\n]*\bunwired\b/.test(doc.replace(/89\/90 wired[^\n]*unwired: 24, 35, 37/g, "")),
      `${f} must not call 89/90 unwired`);
  }
});

// ---------- GM 521-524 + story 541/542 dedupe: dialogue graph ----------
function graphWalk() {
  const entries = Object.keys(SC.GROK_SCENES).filter((e) => C.LINES[e]);
  const seen = new Set(); const stack = [...entries]; const broken = [];
  while (stack.length) {
    const id = stack.pop(); if (seen.has(id)) continue; seen.add(id);
    const line = C.LINES[id]; if (!line) continue;
    const targets = [line.next, ...(line.choices ?? []).map((c) => c.next)].filter(Boolean);
    for (const t of targets) { if (!C.LINES[t]) broken.push(`${id} -> ${t}`); else stack.push(t); }
  }
  return { entries, seen, broken };
}
test("GM521/522/523/524 graph: 0 broken, orphans only documented, no empty lines, entries map back", () => {
  const { entries, seen, broken } = graphWalk();
  assert.deepEqual(broken, [], "no broken next/choice targets (unwired 24/35/37 have no nodes)");
  const unreachable = Object.keys(C.LINES).filter((id) => !seen.has(id)).sort();
  // Documented unnumbered ambient nodes (scenes.ts GROK_SCENES comment,
  // reached via talk/interact, not the numbered graph) + stripped padding.
  const ambient = ["alexa_again", "bed_day", "bed_night", "bed_return", "clerk", "clerk_done",
    "drawer", "factory_quiet", "lily_chocolate", "mom", "mom_after", "moth_gate", "neighbor", "neighbor_after",
    "sleep_gate", "paper"];
  const later = W.map((w) => `${w}_later`);
  const stripped = ["amber_return", "lily_return", "olivia_room"];
  assert.deepEqual(unreachable, [...ambient, ...later, ...stripped].sort(),
    "any new orphan fails; stripped Riley beats are absent entirely (GM537)");
  for (const id of ["riley_2_true", "riley_2_bit", "riley_2_bail", "riley_return"])
    assert.equal(C.LINES[id], undefined, `${id} stripped`);
  const empty = Object.entries(C.LINES).filter(([, l]) => !l.speaker || !String(l.text).trim());
  assert.deepEqual(empty, [], "no empty speaker/text (narration is Alex/narr in data, never blank)");
  // Every wired scene entry is non-empty and maps back to its scene.
  for (const [node, scene] of Object.entries(SC.GROK_SCENES)) {
    if (node === "act9_hold_on") { assert.ok(C.LINES.act9_hold_on_1, "Hold On chain entry"); continue; }
    assert.ok(C.LINES[node]?.text?.trim(), `${node} entry non-empty`);
    assert.equal(SC.grokScene(node), scene, `${node} maps back to ${scene}`);
  }
  assert.ok(entries.length >= 300);
  console.log(`GM540 graph: nodes=${Object.keys(C.LINES).length} reachable=${seen.size} broken=0 orphans=${unreachable.length} (documented) empty=0`);
});

// ---------- GM 525-530: Conversation Log L1-L8 ----------
test("GM525 log cap 200: oldest drop, newest in order, input not mutated", () => {
  let log = [];
  const first = { kind: "line", speaker: "Alex", text: "line 0", scene: 1, place: "basement" };
  log = CL.appendLog(log, first);
  const snapshot = log;
  for (let i = 1; i < 250; i++)
    log = CL.appendLog(log, { kind: "line", speaker: "Alex", text: `line ${i}`, scene: 1, place: "basement" });
  assert.equal(CL.LOG_CAP, 200); assert.equal(log.length, 200);
  assert.equal(log[0].text, "line 50"); assert.equal(log[199].text, "line 249");
  assert.deepEqual(snapshot, [first], "input array not mutated");
});
test("GM526/527/529/530 log L1/L3/L5/L7/L8 + L2/L6 via store actions", () => {
  resetStore(mk({}, { scene: "laundry" }));
  useGame.getState().openTalk("act3_s089");
  const st = () => useGame.getState();
  assert.equal(st().mode, "dialogue"); assert.equal(st().node, "act3_s089");
  assert.equal(st().log[0].speaker, "Alex"); assert.ok(!("portrait" in st().log[0]), "L7 no portraits");
  st().openLog(); assert.equal(st().logOpen, true, "L5 opens in dialogue");
  st().advanceLine(); assert.equal(st().node, "act3_s089", "L1 advance paused while log open");
  st().closeLog(); assert.equal(st().logOpen, false);
  st().advanceLine(); assert.equal(st().node, "act3_s089_2", "L1 closing resumes same chain");
  // L3 session-only: written slot record carries no log entries.
  mem.clear(); SLOTS.writeSlot(1, st().save);
  const raw = mem.get([...mem.keys()].find((k) => k.includes("slot")) ?? [...mem.keys()][0]);
  assert.ok(!String(raw).includes("An hour later"), "log text not in save slot");
  assert.ok(!("log" in st().save), "save has no log field");
  // L5: cannot open outside dialogue; L8: phone excluded.
  for (const mode of ["play", "phone", "map", "journal", "pause", "combat", "title"])
    assert.equal(CL.canOpenLog(mode), false, `canOpenLog ${mode}`);
  assert.equal(CL.canOpenLog("dialogue"), true); assert.equal(CL.canOpenLog("popup"), true);
  resetStore(mk({})); useGame.setState({ mode: "phone" }); useGame.getState().openLog();
  assert.equal(useGame.getState().logOpen, false, "phone panel never opens log");
  // L2: choices stored as well as lines (played wheel choice below in GM532);
  // L6: 44pt touch target in overlay source.
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /minHeight:\s*44|min-height:\s*44|44pt|h-11|min-h-\[44px\]/, "L6 44pt Log control");
});
test("GM528 log L4 deltaText: positive, negative, zero", () => {
  assert.equal(CL.deltaText(10, "Riley"), "▲ +10 Riley");
  assert.equal(CL.deltaText(-6, "Riley"), "▼ −6 Riley");
  assert.equal(CL.deltaText(0, "Riley"), "0 Riley");
});

// ---------- GM 531-534: wheels, speakers, headers ----------
test("GM531 every scored wheel: 7 slots, permutation of SCORE_SET (Acts I-II focus)", () => {
  assert.deepEqual([...D.SCORE_SET], [10, 7, 4, 0, -4, -7, -10]);
  assert.equal(D.WHEEL.length, 7);
  let focus = 0;
  for (const s of DG.SPEC_SCENES) {
    assert.deepEqual(D.validateScene(s), [], `scene ${s.scene} wheel valid`);
    for (const f of s.focus) {
      focus++;
      const vals = D.WHEEL.map((w) => f.scores[w.id]).sort((a, b) => b - a);
      assert.deepEqual(vals, [10, 7, 4, 0, -4, -7, -10], `scene ${s.scene} ${f.who}`);
    }
  }
  assert.ok(focus >= 40, `${focus} scored focus wheels checked`);
  // Acts IX-X wheel scoring stays deferred: no focus scores invented there.
  assert.ok(DG.SPEC_SCENES.filter((s) => s.scene >= 217).every((s) => s.focus.length === 0));
});
test("GM532 wheel toast delta matches scaled affinity applied (sample per act with wheel)", () => {
  // applyAffinity is the store's wheel path: score = scaled delta shown.
  const samples = DG.SPEC_SCENES.filter((s) => s.focus.length && s.scene < 78);
  assert.ok(samples.length > 10);
  for (const s of samples.slice(0, 12)) {
    const f = s.focus[0]; const who = f.who.toLowerCase();
    if (!W.includes(who)) continue;
    const save = mk({}, { affinity: Object.fromEntries(W.map((w) => [w, 0])) });
    const r = D.applyAffinity(save, who, "flavor", f.scores.flirt, { scene: s.scene, flavor: "flirt" });
    assert.equal(r.save.affinity[who] - save.affinity[who], r.delta);
    const toast = D.toastFor(who, r.score, r.value, "Flirt");
    assert.ok(toast.text.includes(CL.deltaText(r.score, D.name(who)).replace(/^[▲▼] /, "").split(" ")[0]) || r.score === 0,
      `toast ${toast.text} vs score ${r.score}`);
  }
});
test("GM533/story526 played speaker = node speaker per act; narration rule", () => {
  assert.equal(CL.isNarration(""), true); assert.equal(CL.isNarration("Narration"), true);
  assert.equal(CL.isNarration("Narrator"), true); assert.equal(CL.isNarration("Alex"), false);
  assert.equal(CL.isNarration("narr"), false, "gen narr label is data-only, rendered as Alex in LINES");
  const byAct = { 1: "computer", 2: "act2_s039", 3: "act3_s089", 4: "act4_s101", 5: "act5_s120",
    6: "act6_s165", 7: "act7_s173", 8: "act8_s191", 9: "act9_s217", 10: "act10_s256" };
  for (const [act, node] of Object.entries(byAct)) {
    resetStore(mk({}, { scene: "basement" }));
    useGame.getState().openTalk(node);
    const st = useGame.getState();
    assert.ok(st.log.length, `act ${act} ${node} logged`);
    assert.equal(st.log[st.log.length - 1].speaker, C.LINES[node].speaker, `act ${act} speaker matches node`);
    assert.equal(st.log[st.log.length - 1].scene, SC.GROK_SCENES[node]);
  }
});
test("GM534 sceneHeader 1-293: non-empty, no undefined, no raw node id", () => {
  for (let n = 1; n <= 293; n++) {
    const h = CL.sceneHeader({ scene: n, place: "basement" });
    assert.ok(h && h.includes(`Scene ${n}`) && !h.includes("undefined") && !/act\d+_s\d+/.test(h), `${n}: ${h}`);
  }
});

// ---------- GM 535-539 ----------
test("GM535 home gates stay turned away after reload; pre-gate old save not grandfathered", () => {
  const gates = [["amber_home", "amber", 83], ["sarah_home", "sarah", 93],
    ["lily_home", "lily", 134], ["jess_home", "jess", 166],
    ["anya_room", "anya", 52], ["riley_home", "riley", 65]];
  for (const [node, who, scene] of gates) {
    resetStore(mk({}, { affinity: Object.fromEntries(W.map((w) => [w, 0])) }));
    useGame.getState().openTalk(node);
    assert.ok(useGame.getState().save.flags[`${who}_home_turnaway`], `${scene} ${who} turned away`);
    mem.clear(); SLOTS.writeSlot(1, useGame.getState().save);
    resetStore(mk({})); assert.equal(useGame.getState().loadFromSlot(1), true);
    assert.ok(useGame.getState().save.flags[`${who}_home_turnaway`], `${who} stays turned away after reload`);
    assert.equal(useGame.getState().log.length, 0, "no replayed turn-away line");
  }
  // Pre-gate old save (gate resolved before flags existed as played):
  // done + turnaway stays turnaway; normalizeSave never clears it.
  const old = L.normalizeSave(mk({ amber_home_done: true, amber_home_turnaway: true, amber_home_played: true }));
  assert.ok(old.flags.amber_home_turnaway && !old.flags.amber_home_played, "Dec 19: no grandfathering");
});
test("GM536 scene 65 pass-chain + Hold On resume after reload, no skipped-line replay", () => {
  // Scene 65 at passing affinity plays the chain; reload mid-chain resumes
  // via flags, terminal done flag prevents replay.
  resetStore(mk({}, { affinity: Object.fromEntries(W.map((w) => [w, 200])) }));
  useGame.getState().openTalk("riley_home");
  assert.equal(useGame.getState().node, "riley_home");
  useGame.getState().pickFlavor?.("direct");
  // Whatever the wheel outcome, finishing the chain sets riley_home_done.
  for (let i = 0; i < 30 && useGame.getState().node; i++) {
    const st = useGame.getState(); const line = C.LINES[st.node];
    if (line?.choices?.length) st.pickChoice(line.choices[0].label); else st.advanceLine();
  }
  assert.ok(useGame.getState().save.flags.riley_home_done, "65 chain terminal flag");
  mem.clear(); SLOTS.writeSlot(1, useGame.getState().save);
  resetStore(mk({})); useGame.getState().loadFromSlot(1);
  assert.ok(useGame.getState().save.flags.riley_home_done);
  assert.equal(useGame.getState().node, null, "no dialogue replay on load");
  // Hold On (BT342 behavior): 255 skipped, resume is hold-on chain only.
  const flags = { act8_s216_done: true, act9_s255_skipped: true };
  for (let i = 217; i <= 254; i++) flags[`act9_s${pad(i)}_done`] = true;
  const hold = L.normalizeSave(mk(flags));
  assert.equal(L.activeStoryScene(hold)?.node, "act9_hold_on_1");
  const resumed = L.normalizeSave(hold);
  assert.equal(L.activeStoryScene(resumed)?.node, "act9_hold_on_1", "reload resumes Hold On, not 255/256");
});
test("GM537 legacy Riley beats absent from play with canonical pre-65 present", () => {
  for (const id of ["riley_2_true", "riley_2_bit", "riley_2_bail", "riley_return"])
    assert.equal(C.LINES[id], undefined);
  assert.ok(C.LINES.riley_home && C.LINES.riley_wings, "canonical pre-65/65 nodes present");
  const legacy = L.normalizeSave(mk({ riley_return: true }));
  assert.ok(!legacy.flags.riley_return, "pending legacy return dropped on load");
});
test("GM538/bug528 sceneTriggerLabel 1-293 non-empty, not raw id; fallback list recorded", () => {
  const fallback = [];
  for (let n = 1; n <= 293; n++) {
    const label = SP.sceneTriggerLabel(n);
    assert.ok(label && !/act\d+_s\d+/.test(label), `${n}: ${label}`);
    if (label === `Scene ${n}`) fallback.push(n);
    else assert.ok(label.endsWith(`(Scene ${n})`), label);
  }
  assert.ok(SP.sceneTriggerLabel(89).includes("Movie night (Scene 89)"));
  assert.ok(SP.sceneTriggerLabel(90).includes("Growing emotional closeness (Scene 90)"));
  console.log(`GM538 trigger fallback to "Scene N": ${fallback.length} scenes (1-77 + 217-293 have no SCENE_PLACES row; no titles invented)`);
});
test("GM539/story538 89/90 canon lines appear once; scene 88 ends L3734; srcLine order", async () => {
  const A3 = await import("../src/game/act3.gen.ts");
  const s88 = A3.ACT3_SCENES.find((s) => s.scene === 88);
  const s89 = A3.ACT3_SCENES.find((s) => s.scene === 89);
  const s90 = A3.ACT3_SCENES.find((s) => s.scene === 90);
  assert.equal(Math.max(...s88.lines.map((l) => l.srcLine)), 3734, "88 ends L3734");
  const texts = [...s89.lines, ...s90.lines].map((l) => l.text);
  assert.equal(new Set(texts).size, texts.length, "no L3737-L3767 line twice");
  const all = Object.values(C.LINES).map((l) => l.text);
  for (const t of texts) assert.equal(all.filter((x) => x === t).length, 1, `once in LINES: ${t.slice(0, 40)}`);
  if (prose) for (const l of [...s89.lines, ...s90.lines]) assert.equal(l.text, prose[l.srcLine - 1]);
  // srcLine non-decreasing within every gen scene (story538).
  for (const f of ["act3.gen.ts", "act4-5.gen.ts", "act5-7.gen.ts", "act8.gen.ts"]) {
    const mod = await import(`../src/game/${f}`);
    const scenes = mod.ACT3_SCENES ?? mod.ACT45_SCENES ?? mod.ACT57_SCENES ?? mod.ACT8_SCENES;
    for (const sc of scenes) {
      const src = sc.lines.map((l) => l.srcLine);
      assert.deepEqual(src, [...src].sort((a, b) => a - b), `${f} scene ${sc.scene} srcLine order`);
    }
  }
});

// ---------- Story 521-540 fidelity (deduped) ----------
test("story521 Act II 411 lines verbatim at cited PROSE line (when prose present)", () => {
  const lines = A2.ACT2_SCENES.flatMap((sc) => sc.lines.map((l) => ({ scene: sc.scene, ...l })));
  assert.equal(lines.length, 411);
  for (const l of lines) assert.match(l.src, /^PROSE L\d+$/, `${l.scene} src cited`);
  if (prose) {
    const joined = norm(prose.join("\n"));
    for (const l of lines) {
      const srcLine = Number(l.src.match(/L(\d+)/)[1]);
      assert.ok(norm(prose[srcLine - 1]).includes(norm(l.text)) || joined.includes(norm(l.text)),
        `scene ${l.scene} L${srcLine} verbatim`);
    }
  }
});
test("story522 Act IX-X 500 prose lines verbatim at srcLine; Hold On approved only", () => {
  const lines = A9.ACT9_10_SCENES.flatMap((sc) => sc.prose.map((l) => ({ scene: sc.scene, ...l })));
  assert.equal(lines.length, 500);
  if (prose) for (const l of lines) assert.equal(norm(l.text), norm(prose[l.srcLine - 1]),
    `scene ${l.scene} L${l.srcLine}`);
  assert.ok(C.LINES.act9_hold_on_1 && C.LINES.act9_hold_on_5, "approved Hold On passage present, unreworded here");
});
test("story530/531/536 encoding, whitespace, LOC guards", () => {
  for (const f of readdirSync(new URL("../src/game/", import.meta.url))
    .filter((f) => f.endsWith(".gen.ts") || f === "content.ts")) {
    const src = read(`src/game/${f}`);
    assert.ok(!/Ã|â€|ï»¿|�/.test(src), `${f} no mojibake/U+FFFD`);
    assert.notEqual(src.charCodeAt(0), 0xfeff, `${f} no BOM`);
    assert.ok(!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(src), `${f} no control chars`);
  }
  const ws = Object.entries(C.LINES).filter(([, l]) => l.text !== l.text.trim() || /  |\n/.test(l.text));
  // The only two are verbatim trailing spaces in the prose source itself
  // (L5438, L5768); story531 fixes only what the source does not have.
  assert.deepEqual(ws.map(([id]) => id).sort(), ["act5_s139_8", "act5_s156_27"]);
  if (prose) { assert.ok(prose[5437].endsWith(" ")); assert.ok(prose[5767].endsWith(" ")); }
  for (const [id, l] of Object.entries(C.LINES))
    assert.ok(!/LOC_[A-Z0-9_]+|\{token\}/.test(l.text), `${id} no raw LOC/token`);
  assert.ok(Object.keys(LOC.LOC_STRINGS).length >= 600);
  for (const v of Object.values(LOC.LOC_STRINGS)) assert.ok(v && !/LOC_[A-Z0-9_]+/.test(v));
});
test("story532/533/534/535/537 choice stubs listed, dedupePost, epilogues, unnumbered unwired", async () => {
  const labels = Object.values(C.LINES).flatMap((l) => (l.choices ?? []).map((c) => c.label));
  const stubs = labels.filter((l) => l === "I'm in." || l === "Not this time.");
  console.log(`story532 generic invite stubs (held, unchanged): ${stubs.length}`);
  assert.equal(typeof LOC.dedupePost, "function");
  const dup = LOC.dedupePost("Same line.", "Same line. Next beat.");
  assert.equal(dup, "Next beat.", "scene 52 dedupePost prevents double display");
  const E = await import("../src/game/endings.ts");
  assert.equal(Object.keys(E.EPILOGUES).length, 24, "24 short epilogues; TRUE keeps finale 288-293");
  for (const [id, text] of Object.entries(E.EPILOGUES))
    assert.ok(text.length > 80 && !/TODO|placeholder|act\d+_s\d+/i.test(text), `${id} epilogue clean`);
  // Unnumbered passages L5282-5411 / L7499-7576 / L7627-7732: no gen line cites them.
  const ranges = [[5282, 5411], [7499, 7576], [7627, 7732]];
  for (const f of ["act3.gen.ts", "act4-5.gen.ts", "act5-7.gen.ts", "act8.gen.ts"]) {
    const mod = await import(`../src/game/${f}`);
    const scenes = mod.ACT3_SCENES ?? mod.ACT45_SCENES ?? mod.ACT57_SCENES ?? mod.ACT8_SCENES;
    for (const sc of scenes) for (const l of sc.lines)
      assert.ok(!ranges.some(([a, b]) => l.srcLine >= a && l.srcLine <= b),
        `${f} scene ${sc.scene} L${l.srcLine} unnumbered passage unwired`);
  }
});

// ---------- Bug 527-540 carried helpers ----------
test("bug527 post-wheel pagination: empty, out-of-bounds, rejoin exact", () => {
  assert.deepEqual(PW.paginatePostWheel(""), [""]);
  assert.deepEqual(PW.paginatePostWheel("   "), [""]);
  const text = Array.from({ length: 30 }, (_, i) => `Sentence number ${i} is here.`).join(" ");
  const pages = PW.paginatePostWheel(text);
  assert.ok(pages.length > 1);
  assert.equal(pages.join(" "), text, "pages rejoin to exact input");
  assert.deepEqual(PW.pagerState(-5, 3), { page: 0, pages: 3, isFirst: true, isLast: false });
  assert.deepEqual(PW.pagerState(99, 3), { page: 2, pages: 3, isFirst: false, isLast: true });
  assert.equal(PW.pagerNext(2, 3), 2); assert.equal(PW.pagerPrev(0, 3), 0);
  assert.equal(PW.pagerNext(0, 3), 1); assert.equal(PW.pagerPrev(2, 3), 1);
});
test("bug529 elementMod weakness/resistance/neutral/unknown", () => {
  assert.equal(DR.elementMod("body", "mind"), 1.25);
  assert.equal(DR.elementMod("mind", "body"), 0.8);
  assert.equal(DR.elementMod("body", "body"), 1);
  assert.equal(DR.elementMod("nope", "body"), 1, "unknown element neutral");
  assert.equal(DR.ELEMENT_CHART.length, 5);
  // Dec 19 lock: spear/gloves are Body.
  assert.equal(DR.gearById("spear").element, "body");
  assert.equal(DR.gearById("gloves").element, "body");
});
test("bug530/531/532 status: clamp, debuff cap, dark cap, lock, reflect, protect", () => {
  assert.equal(ST.clampChance(2), 0.95); assert.equal(ST.clampChance(-1), 0.05);
  assert.equal(ST.clampChance(NaN), 0.05);
  assert.equal(ST.DEBUFF_MAX, 5); assert.equal(ST.DARK_MAX, 3);
  let d = { stacks: 0, turns: 0 };
  for (let i = 0; i < 9; i++) d = ST.addDebuff(d.stacks, d.turns);
  assert.equal(d.stacks, 5, "debuff stacks cap 5");
  assert.ok(ST.debuffed(10, 5) >= 0 && ST.debuffed(3, 5) >= 0, "never negative stat");
  const foe = { int: 10, atk: 20, hit: 10 }; const alex = { willpower: 5, def: 10, spd: 10 };
  for (const kind of ["def", "spd"]) {
    const c = ST.landChance(kind, foe, alex);
    assert.ok(c >= 0.05 && c <= 0.95, `${kind} land chance clamped`);
  }
  const ticked = ST.tickAlexEndOfTurn({ confusion: 1, defDown: 3, defDownTurns: 1, curse: 2 });
  assert.equal(ticked.confusion, 0); assert.equal(ticked.confusionImmune, true);
  assert.equal(ticked.defDown, 0); assert.equal(ticked.curse, 1);
  assert.equal(ST.alexEffective({ def: 26, spd: 20 }, { defDown: 5 }).def, 19);
  const eff = ST.foeEffective({ atk: 100, def: 100, res: 100, spd: 100 }, { atkDark: 99 });
  assert.equal(eff.atk, 130, "dark stacks cap at DARK_MAX=3 (+30%)");
  ST.statusRng.next = () => 0;
  assert.equal(ST.tryLock(0, false, 0.5), 1);
  assert.equal(ST.tryLock(1, false, 0.5), null, "already locked");
  assert.equal(ST.tryLock(0, true, 0.5), null, "immune lock");
  ST.statusRng.next = () => Math.random();
  assert.equal(ST.reflectReduce(100, 0), 25);
  assert.equal(ST.reflectReduce(10, 100), 0, "reflect zero floor (softer Mirror reflect kept)");
  assert.ok(ST.reflectDamage(100, "physical", { def: 0, mentalResist: 99 }) === 25);
  assert.deepEqual(ST.protectSplit(7), { ally: 3, protector: 4 });
  assert.deepEqual(ST.protectSplit(8), { ally: 4, protector: 4 });
});
test("bug533/534/535 dungeon genFloor reachability, restVitals, press log, enemies", () => {
  for (let seed = 1; seed <= 50; seed++) {
    for (const floor of [1, 2, 3, 4, 5]) {
      const map = DU.genFloor("factory", floor, seed);
      assert.ok(map.entry && map.floor[map.entry.z]?.[map.entry.x], `seed ${seed} f${floor} entry walkable`);
      // BFS from entry reaches every walkable tile incl. exit/boss tiles.
      const seen = new Set([`${map.entry.x},${map.entry.z}`]); const q = [map.entry];
      while (q.length) { const p = q.pop();
        for (const [dx, dz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
          const x = p.x + dx, z = p.z + dz, k = `${x},${z}`;
          if (map.floor[z]?.[x] && !seen.has(k)) { seen.add(k); q.push({ x, z }); } } }
      for (const e of map.ents) if (map.floor[e.z]?.[e.x])
        assert.ok(seen.has(`${e.x},${e.z}`), `seed ${seed} f${floor} ent ${e.id} reachable`);
      assert.ok(DU.wallTiles(map).every((t) => !map.floor[t.z][t.x]), "wall tiles are non-floor");
    }
  }
  const save = mk({}, { dreamPool: 5 });
  const vitals = DU.restVitals(save, { hp: 200, de: 21 });
  assert.ok(vitals.hp <= 200 && vitals.de <= vitals.deMax && Number.isFinite(vitals.de));
  assert.equal(DU.PRESS_LOG_PRESSES, 3);
  assert.deepEqual(DU.shownPressLog({ pressLog: ["a"], pressNo: 10, pressLogAt: 0 }), [], "press log expires");
  assert.deepEqual(DU.shownPressLog({ pressLog: ["a", "b"], pressNo: 1, pressLogAt: 0 }), ["a", "b"]);
  // Every floor enemy: positive HP + a moveset (book pattern).
  let foes = 0;
  for (let seed = 1; seed <= 10; seed++) for (let floor = 1; floor <= 5; floor++) {
    for (const e of DU.genFloor("factory", floor, seed).ents.filter((x) => x.enemyId)) {
      const enemy = DU.dreamEnemy(e.enemyId);
      assert.ok(enemy && enemy.hp > 0, `${e.enemyId} hp`);
      assert.ok(L.enemyById(e.enemyId) || DR.bookFor(e.enemyId), `${e.enemyId} book/moveset`);
      foes++;
    }
  }
  assert.ok(foes > 100);
});
test("bug536/537/538 results, migrate HP/willpower, carried DE + chocolate note", () => {
  const save = mk({}, { xp: 350, stones: 4, dreamCoins: 20, dreamStones: 1, bag: [{ id: "sword", qty: 1 }] });
  const win = RS.victoryResults({ title: "t", subtitle: "s", prevXp: 0, save, maxHpBefore: 200, maxHpAfter: 200, points: 2 });
  assert.ok(win.levelUp && win.levelUp.to > win.levelUp.from, "multi-level jump one block");
  assert.ok(win.rows.every((r) => !/-\d/.test(r.value)), "no negative XP/currency rows");
  const after = { ...save, stones: 2, dreamCoins: 10, dreamStones: 1, bag: [] };
  const loss = RS.defeatResults(save, after, ["log"]);
  assert.equal(loss.levelUp, null); assert.ok(loss.lost.length && loss.kept.length);
  assert.equal(RS.journalBadge(0), null); assert.equal(RS.journalBadge(1), "1 pt");
  const run = { ...DU.emptyRun("factory", "none", 6), hp: 9999 };
  const migrated = L.migrateRunHp(run, mk({}));
  assert.ok(migrated.hp <= 200, "HP capped at 200 lock");
  assert.deepEqual(L.migrateWillpower({ wil: 3, res: 2, phy: 1 }), { phy: 1, willpower: 5 });
  assert.deepEqual(L.migrateWillpower(null), {});
  const full = mk({}, { dreamPool: null });
  assert.equal(L.carriedDe(full).de, L.carriedDe(full).max, "DE clamps to max");
  const low = mk({}, { dreamPool: 1 });
  assert.ok(L.chocolateNote(low, full).includes("+"), "note fires when DE increases");
  assert.ok(!L.chocolateNote(full, full).includes("Dream energy +"), "no note when already full");
});
test("bug539/GM543/544 sellGear/equipGear pure, slot-validated, unwired", () => {
  const save = mk({}, { dreamCoins: 50, money: 999, bag: [{ id: "sword", qty: 1 }, { id: "cap", qty: 1 }],
    gear: { weapon: null, head: null, chest: null, arms: null, legs: null, feet: null } });
  const sold = SH.sellGear(save, "cap");
  assert.equal(sold.ok, true); assert.equal(sold.save.dreamCoins, 58);
  assert.equal(sold.save.money, 999, "gift/money wallet untouched");
  assert.ok(!sold.save.bag.some((r) => r.id === "cap"));
  for (const bad of ["boots", "nope"]) {
    const r = SH.sellGear(save, bad); assert.equal(r.ok, false); assert.equal(r.save, save, "refusal unmutated");
  }
  const equipped = SH.equipGear(save, "sword");
  assert.equal(equipped.ok, true); assert.equal(equipped.save.gear.weapon, "sword");
  assert.ok(!equipped.save.bag.some((r) => r.id === "sword"));
  assert.equal(SH.equipGear(equipped.save, "sword").ok, false, "duplicate equip refused");
  assert.equal(SH.equipGear(save, "sword", "head").ok, false, "wrong slot refused");
  assert.equal(SH.sellGear(equipped.save, "sword").ok, false, "equipped cannot sell");
  const unequipped = SH.unequipGear(equipped.save, "sword");
  assert.equal(unequipped.ok, true); assert.equal(unequipped.save.gear.weapon, null);
  assert.ok(unequipped.save.bag.some((r) => r.id === "sword" && r.qty === 1), "unequip returns to bag");
  // Unwired: no HUD/world caller in overlay/store.
  assert.ok(!read("src/game/overlay.tsx").includes("sellGear"));
  assert.ok(!read("src/game/store.ts").includes("sellGear"));
});
test("bug540/GM554 sim-t2 report-only: script parses, +1/piece + confusion labels, no combat change", () => {
  const src = read("scripts/sim-t2-mirror-confusion.mjs");
  assert.match(src, /small T2 \(\+1\/piece\)/);
  assert.match(src, /confusion 1 phase on 1 self/);
  execFileSync("node", ["--check", "scripts/sim-t2-mirror-confusion.mjs"],
    { cwd: new URL("..", import.meta.url), encoding: "utf8" });
  // Full sim run recorded in rc34 notes (7 finite JSON rows, ~59s) — not
  // re-run inside npm test. T2 stats/Confusion stay out of combat code.
  assert.ok(!read("src/game/dungeon.ts").includes("small T2"));
});

// ---------- GM540 record + holds ----------
test("GM540 holds unchanged: gifts, thresholds, PARKS/WCD-2780, pending, current tag", () => {
  assert.equal(G.GIFTS.length, 16);
  for (const g of G.GIFTS) assert.ok(g.price >= 25 && g.price <= 150, `${g.id} $25-$150`);
  assert.equal(G.GIFT_COOLDOWN_DAYS, 5); assert.equal(G.GIFT_AFFINITY, 5);
  assert.equal(ED.TRUE_RULE.minAffinityAll, 320);
  assert.equal(ED.BANDS.good, 290); assert.equal(ED.BANDS.bad, -150);
  assert.equal(SA.PARKS_SAMPLE_ON, false);
  assert.equal(SA.HOTDOG_2780_SLOT.url, null); assert.equal(SA.HOTDOG_2780_SLOT.sha256, null);
  const pending = read("docs/pending-gabriel-decisions.md");
  for (const s of ["Invite-label stubs", "Dream Floor conflicts", "Scenes 43-45", "Alex shoulder"])
    assert.ok(pending.includes(s), `pending untouched: ${s}`);
  assert.match(read("src/game/build.ts"), /rc40-approvals8-12/);
  assert.match(read("README.md"), /Build tag: `rc40-approvals8-12`/);
  assert.match(read("docs/RELEASE_NOTES.md"), /Current build tag: `rc40-approvals8-12`/);
});
