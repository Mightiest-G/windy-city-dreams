// Story Batch 6 slice 4 (tasks 561-580): journal, Conversation Log, phone,
// bonds/gifts, map, UI & accessibility story surfaces. Gabriel approvals
// supersede the old holds: home wheels added, parents' interior wired,
// 153-cover, Alex R2 uploaded, GAP 89/90 wired, gifts $25-150 variety
// 1/woman/5days +5, thresholds TRUE>=+320 Good>=+290 Bad<=-150,
// PARKS_SAMPLE_ON=false, WCD-2780 held awaiting Assets Dev. Zero invented
// canon prose; the one real bug fixed here is task 565 (post-Hold-On Act X
// journal notes were suppressed forever by the wipe).
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
globalThis.Audio = class { constructor() { this.volume = 1; this.loop = false; this.paused = true; } play() { return Promise.resolve(); } pause() {} };
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden: false, addEventListener() {}, documentElement: { style: {}, dataset: {} } };
const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts");
const SC = await import("../src/game/scenes.ts");
const CL = await import("../src/game/conversation-log.ts");
const JN = await import("../src/game/journal-notes.ts");
const B = await import("../src/game/bonds.ts");
const G = await import("../src/game/gifts.ts");
const CM = await import("../src/game/city-map.ts");
const NB = await import("../src/game/neighborhoods.ts");
const EN = await import("../src/game/endings.ts");
const ED = await import("../src/game/endings.data.ts");
const LOC = await import("../src/game/story-loc.gen.ts");
const SET = await import("../src/game/settings.ts");
const RM = await import("../src/game/reduce-motion.ts");
const PW = await import("../src/game/post-wheel.ts");
const SA = await import("../src/game/storefront-assets.ts");
const { DOORS } = await import("../src/game/city.ts");
const { sim } = await import("../src/game/input.ts");
const { BUILD_TAG } = await import("../src/game/build.ts");
const { useGame } = await import("../src/game/store.ts");
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const overlay = read("src/game/overlay.tsx");
const pad = (n) => String(n).padStart(3, "0");
const WOMEN = ["riley", "amber", "lily", "anya", "jess", "sarah", "olivia"];
const NAME = { riley: "Riley", amber: "Amber", lily: "Lily", anya: "Anya", jess: "Jess", sarah: "Sarah", olivia: "Olivia" };
const HOME = { 83: "amber", 93: "sarah", 134: "lily", 166: "jess" };
const GAP = [102, 104, 106, 107, 108, 109, 111, 112, 117, 118, 119, 127, 151, 154, 161, 163, 164, 171, 172, 179, 183, 186, 188, 190, 209];
const SEQ = Array.from({ length: 216 - 78 + 1 }, (_, i) => 78 + i); // rc51 GAP-25 split: all wired
const mk = (flags = {}, aff = 0, extra = {}) => {
  const save = { ...C.freshSave(), started: true, day: 6, slot: "afternoon", journal: [],
    flags: { clock6: true, saw_computer: true, found_stone: true, mirror_dead: true, ...flags },
    affinity: Object.fromEntries(WOMEN.map((w) => [w, typeof aff === "object" ? (aff[w] ?? 0) : aff])), ...extra };
  save.tally = { ...save.tally, firstMet: [...WOMEN], ...(extra.tally ?? {}) };
  return save;
};
const doneFlag = (n) => HOME[n] ? `${HOME[n]}_home_done` : `act${n <= 100 ? 3 : n <= 119 ? 4 : n <= 164 ? 5 : n <= 172 ? 6 : n <= 190 ? 7 : 8}_s${pad(n)}_done`;
const flagsBefore = (n) => {
  const flags = { act2_s077_done: true };
  for (const m of SEQ) { if (m >= n) break; flags[doneFlag(m)] = true; if (HOME[m]) flags[`${HOME[m]}_home_played`] = true; }
  return flags;
};
const resetStore = (save, extra = {}) => useGame.setState({ save, mode: "play", node: null, popup: null, toast: null, postWheel: null, banner: null, log: [], logOpen: false, ending: null, results: null, panelReturn: null, phaseInputLocked: false, ...extra });

test("561 log headers: every scene 1-293 logs Scene N / Act / canon title or place, never a raw node id or undefined", () => {
  const wired = new Set([...Object.values(SC.GROK_SCENES), ...SC.ACT9_10_SCENES.map((s) => s.scene)]);
  let checked = 0;
  for (let n = 1; n <= 293; n++) {
    for (const place of ["basement", "cafe", "city"]) {
      const h = CL.sceneHeader({ scene: n, place });
      assert.ok(h.startsWith(`Scene ${n} · Act ${SC.actOf(n)} · `), `${n} header shape: ${h}`);
      assert.doesNotMatch(h, /undefined|null|NaN|act\d+_s\d+|_done|_skipped/, `${n} no raw id: ${h}`);
      const row = SC.sceneRow(n);
      assert.ok(row?.title, `${n} canon title exists`);
      assert.ok(row.title.split(" — ").some((part) => h.includes(part)) || h.includes(CL.PLACE_LABEL[place]), `${n} title or place in: ${h}`);
    }
    checked++;
  }
  assert.equal(checked, 293);
  // GAP 89/90 are wired (Gabriel approval) and headered like any scene.
  for (const n of [89, 90]) assert.ok(wired.has(n), `scene ${n} wired`);
  assert.equal(CL.sceneHeader({ scene: null, place: "cafe" }), "Loop café", "unnumbered header is the place");
  console.log(`561 headers checked=${checked} wiredScenes=${wired.size} bad=0`);
});

test("562 log L1-L8 in one file: pause, 200 cap incl choices, session-only, delta text, dialogue-only, 44pt, names no portraits, phone excluded", () => {
  // L1 pauses dialogue: advance/choice/panel changes refuse while open.
  resetStore(mk(), { mode: "dialogue", node: "act3_s078" });
  useGame.getState().openLog();
  assert.equal(useGame.getState().logOpen, true, "L5 opens during dialogue");
  const nodeBefore = useGame.getState().node;
  useGame.getState().advanceLine();
  useGame.getState().pickChoice("Continue");
  useGame.getState().setMode("journal");
  assert.equal(useGame.getState().node, nodeBefore, "L1 dialogue paused behind log");
  assert.equal(useGame.getState().mode, "dialogue", "L1 no panel behind log");
  useGame.getState().closeLog();
  assert.equal(useGame.getState().logOpen, false);
  // L2 last 200 including choices, oldest dropped, order kept.
  let log = [];
  for (let i = 0; i < 250; i++)
    log = CL.appendLog(log, i % 2
      ? { kind: "choice", label: `c${i}`, scene: 78, place: "cafe" }
      : { kind: "line", speaker: "Amber", text: `l${i}`, scene: 78, place: "cafe" });
  assert.equal(CL.LOG_CAP, 200);
  assert.equal(log.length, 200, "L2 cap");
  assert.equal(log[0].text, "l50", "L2 oldest dropped");
  assert.equal(log.at(-1).label, "c249", "L2 choices count toward cap");
  // L3 session-only: never in the save, cleared on title.
  resetStore(mk(), { mode: "dialogue", node: "act3_s078", log: log.slice(0, 3), logOpen: true });
  assert.ok(!JSON.stringify(useGame.getState().save).includes('"l50"'), "L3 log not in save");
  assert.match(read("src/game/store.ts"), /partialize.*save|session-only/, "L3 partialize keeps only save");
  useGame.getState().toTitle();
  assert.deepEqual(useGame.getState().log, [], "L3 cleared on title");
  assert.equal(useGame.getState().logOpen, false);
  // L4 affinity delta text.
  assert.equal(CL.deltaText(10, "Riley"), "▲ +10 Riley");
  assert.equal(CL.deltaText(-6, "Riley"), "▼ −6 Riley");
  assert.equal(CL.deltaText(0, "Riley"), "0 Riley");
  // L5 dialogue-only opening (pop-up is a dialogue sub-state).
  for (const m of ["title", "play", "phone", "map", "journal", "bonds", "pause", "combat", "results"])
    assert.equal(CL.canOpenLog(m), false, `L5 no log in ${m}`);
  assert.equal(CL.canOpenLog("dialogue"), true);
  assert.equal(CL.canOpenLog("popup"), true);
  // L6 44pt touch target (min-h-11/min-w-11 = 44px) + 48pt Close.
  assert.match(overlay, /aria-label="Open conversation log"[\s\S]{0,200}min-h-11 min-w-11/, "L6 log button 44pt");
  assert.match(overlay, /min-h-12 min-w-12[\s\S]{0,120}Close/, "L6 close 48pt");
  // L7 speaker names without portraits.
  const logRow = overlay.slice(overlay.indexOf("function LogRow"), overlay.indexOf("function ConversationLog"));
  assert.doesNotMatch(logRow, /<img|avatars\//, "L7 no portraits in log rows");
  assert.match(logRow, /narration \? "Narration" : entry\.speaker/, "L7 speaker name shown");
  // L8 phone messages excluded.
  resetStore(mk({ day: undefined }, 0, { day: 1 }));
  const before = useGame.getState().log;
  useGame.getState().phoneReply("riley_1", "alive");
  assert.equal(useGame.getState().log, before, "L8 phone reply never appends to log");
  assert.ok(!useGame.getState().log.some((e) => JSON.stringify(e).includes("lobby, a camera")), "L8 phone text absent");
});

test("563 log after turn-away: approved lines with her name as speaker; Act VIII silent gates add no invented line", () => {
  for (const [scene, who] of Object.entries(HOME)) {
    resetStore(mk(flagsBefore(Number(scene)), 0));
    useGame.getState().openTalk(`${who}_home`);
    const st = useGame.getState();
    assert.ok(st.save.flags[`${who}_home_turnaway`], `${scene} ${who} turned away`);
    assert.equal(st.log.length, 1, `${scene} exactly one log entry`);
    assert.equal(st.log[0].speaker, NAME[who], `${scene} speaker is ${NAME[who]}`);
    assert.equal(st.log[0].text, LOC.turnawayText(who), `${scene} approved turn-away text`);
    assert.equal(st.log[0].scene, Number(scene), `${scene} log scene tag`);
    assert.equal(st.banner, st.log[0].text, `${scene} banner = log line`);
  }
  // Olivia 205 approved LOC_S205_* and Lily 214 LOC_S214_LILY_TURNAWAY_02.
  resetStore(mk(flagsBefore(205), 0));
  useGame.getState().openTalk("act8_s205");
  let st = useGame.getState();
  assert.equal(st.log.length, 1);
  assert.equal(st.log[0].speaker, "Olivia");
  assert.ok(st.log[0].text.includes(LOC.loc("LOC_S205_OLIVIA_TURNAWAY_01")), "205 approved line in log");
  resetStore(mk(flagsBefore(214), 0));
  useGame.getState().openTalk("act8_s214");
  st = useGame.getState();
  assert.deepEqual(st.log.map((e) => [e.speaker, e.text]),
    [["Lily", "Tonight it doesn't feel like a thank-you. It feels like a habit."]], "214 approved line, Lily speaker");
  // Silent Act VIII gates: no banner, no log entry, no invented text.
  for (const scene of [192, 193, 195, 197, 201, 208]) {
    resetStore(mk(flagsBefore(scene), 0));
    useGame.getState().openTalk(`act8_s${pad(scene)}`);
    st = useGame.getState();
    assert.equal(st.banner, null, `${scene} silent banner`);
    assert.deepEqual(st.log, [], `${scene} no invented log line`);
  }
});

test("564 journal spoiler safety: unreached scenes never appear, skipped/missed/turned-away show Scene N without title, newest first", () => {
  assert.deepEqual(JN.sceneNotes(mk({ mirror_dead: false })), [], "fresh save: no derived notes");
  assert.deepEqual(JN.journalEntries(mk({ mirror_dead: false })), [], "fresh save: journal empty");
  const save = mk({ act3_s078_done: true, act3_s079_skipped: true, act2_s050_missed: true,
    amber_lookbook_missed: true, amber_home_turnaway: true, act8_s201_done: true, amber_repair_turnaway: true });
  const notes = JN.sceneNotes(save);
  assert.deepEqual(notes.map((n) => n.scene), [...notes.map((n) => n.scene)].sort((a, b) => b - a), "newest first");
  for (const n of notes.filter((x) => x.resolution !== "done")) {
    assert.equal(n.title, `Scene ${n.scene}`, `${n.scene} ${n.resolution} title withheld`);
    assert.ok(!n.body.includes(SC.sceneRow(n.scene).title), `${n.scene} body leaks no title`);
  }
  const done = notes.find((n) => n.scene === 78);
  assert.equal(done.title, `Scene 78 — ${SC.sceneRow(78).title}`, "finished scene earns its title");
  // Unreached scene titles appear nowhere in the journal.
  const all = JSON.stringify(JN.journalEntries(save));
  for (const n of [100, 150, 200, 250, 293])
    assert.ok(!all.includes(SC.sceneRow(n).title), `unreached ${n} title absent`);
  console.log(`564 notes=${notes.map((n) => `${n.scene}:${n.resolution}`).join(",")}`);
});

test("565 journal after Hold On: wipe suppresses pre-wipe notes, Act X 256-293 notes still show without errors", () => {
  const flags = { ALEXA_CHOICE_HOLD: true, act9_s255_skipped: true, act3_s078_done: true, amber_home_turnaway: true };
  for (let n = 217; n <= 254; n++) flags[`act9_s${pad(n)}_done`] = true;
  for (let n = 256; n <= 293; n++) flags[`act10_s${pad(n)}_done`] = true;
  const save = mk(flags, 0, { journal: [{ id: "after", title: "After", body: "Kept." }] });
  const entries = JN.journalEntries(save);
  const scenes = entries.filter((e) => e.id.startsWith("scene-note-")).map((e) => Number(e.id.slice(11)));
  assert.deepEqual(scenes, Array.from({ length: 293 - 256 + 1 }, (_, i) => 293 - i),
    "only post-wipe Act X notes, newest first");
  assert.ok(entries.some((e) => e.id === "after"), "stored post-wipe entry kept");
  assert.ok(!JSON.stringify(entries).includes(SC.sceneRow(78).title), "pre-wipe note stays wiped");
  assert.deepEqual(JN.sceneBondHistory(save, "amber"), [], "pre-wipe bond history stays wiped");
  // Immediately after the wipe (nothing played yet): empty, no error.
  assert.deepEqual(JN.journalEntries(mk({ ALEXA_CHOICE_HOLD: true, act3_s078_done: true })), []);
  // Let-her-go control: full history shows.
  const letGo = JN.journalEntries(mk({ act3_s078_done: true, act10_s256_done: true }));
  assert.deepEqual(letGo.map((e) => e.id), ["scene-note-256", "scene-note-78", "scene-note-42"]);
});

test("566 journal/HUD/map objective agreement in basement, café, crossroads and Act IX states", () => {
  assert.match(overlay, /data-testid="journal-objective"[\s\S]{0,160}\{activeScene\.title\} \(Scene \{activeScene\.scene\}\)/,
    "journal objective reads the same resolver");
  const states = [
    ["basement", mk({ act2_s077_done: true }, 340, { scene: "basement" }), 78],
    ["café", mk({ act2_s077_done: true }, 340, { scene: "cafe" }), 78],
    ["crossroads", mk({ act2_s077_done: true }, 340, { scene: "crossroads" }), 78],
    ["Act IX", mk({ ...flagsBefore(216), act8_s216_done: true }, 340, { scene: "basement" }), 217],
  ];
  for (const [label, save, want] of states) {
    const active = L.activeStoryScene(save);
    assert.equal(active?.scene, want, `${label} active scene`);
    const journalLine = `${active.title} (Scene ${active.scene})`;
    assert.equal(L.objective(save), `${journalLine}.`, `${label} HUD objective agrees`);
    const pin = CM.activeSceneMapPin(active);
    assert.ok(pin.label.includes(journalLine), `${label} map pin agrees: ${pin.label}`);
  }
});

test("567 phone threads: 7 contacts after the computer, beats gated by meeting chain, unread clears on read, log excluded", () => {
  assert.equal(C.CAST.length, 7);
  assert.deepEqual(C.THREADS.map((t) => t.id).sort(), [...WOMEN].sort(), "7 threads");
  assert.match(overlay, /!save\.flags\.saw_computer[\s\S]{0,160}still on the basement computer/,
    "no contacts before the computer/match");
  // First beats are day-gated meetings: day 1 only Riley/Lily/Amber are ready.
  const day1 = mk({}, 0, { day: 1 });
  const readyDay1 = C.THREADS.filter((t) => L.pendingPhone(day1, t.beats)).map((t) => t.id).sort();
  assert.deepEqual(readyDay1, ["amber", "lily", "riley"], "day-1 ready threads");
  const day3 = mk({}, 0, { day: 3 });
  for (const t of C.THREADS) assert.ok(L.pendingPhone(day3, t.beats), `${t.id} thread ready by day 3`);
  // Invite beats never ready before their previous scene resolves.
  for (const t of C.THREADS)
    for (const beat of t.beats.filter((b) => b.id.endsWith("_invite")))
      assert.equal(L.beatReady(mk({}, 0, { day: 30 }), beat), false, `${beat.id} gated`);
  // Unread clears on read and stays cleared after reload.
  resetStore(mk({}, 0, { day: 1 }));
  const riley = C.THREADS.find((t) => t.id === "riley");
  assert.equal(L.pendingPhone(useGame.getState().save, riley.beats)?.id, "riley_1", "unread before open");
  useGame.getState().markPhoneRead("riley");
  assert.equal(L.pendingPhone(useGame.getState().save, riley.beats), null, "unread clears on read");
  const revived = L.normalizeSave(JSON.parse(JSON.stringify(useGame.getState().save)));
  assert.equal(L.pendingPhone(revived, riley.beats), null, "read survives reload");
  // Phone text never enters the Conversation Log.
  resetStore(mk({}, 0, { day: 1 }));
  useGame.getState().phoneReply("riley_1", "alive");
  assert.deepEqual(useGame.getState().log, [], "phone excluded from log");
});

test("568 phone invite labels: generic stubs listed exactly, held unchanged", () => {
  const generic = [];
  for (const t of C.THREADS)
    for (const b of t.beats)
      for (const c of b.choices)
        if (c.label === "I'm in." || c.label === "Not this time.") generic.push(`${t.id}:${b.id}:${c.label}`);
  assert.equal(generic.filter((g) => g.endsWith("I'm in.")).length, 19, "19x I'm in.");
  assert.equal(generic.filter((g) => g.endsWith("Not this time.")).length, 20, "20x Not this time.");
  assert.equal(generic.length, 39);
  console.log(`568 generic phone invite labels (held): ${generic.join(" | ")}`);
});

test("569 bonds gate history: each woman's gates in order, passed vs turned away, correct after reload incl Act VIII repair", () => {
  const flags = {
    anya_room_done: true, anya_home_turnaway: true, riley_home_done: true, riley_home_turnaway: true,
    amber_home_turnaway: true, sarah_home_done: true, sarah_home_turnaway: true, lily_home_turnaway: true, jess_home_done: true, jess_home_turnaway: true,
    olivia_home_turnaway: true, act8_s205_done: true,
  };
  const repair = { 192: "jess", 193: "riley", 195: "sarah", 197: "olivia", 201: "amber", 208: "anya", 214: "lily" };
  for (const [n, who] of Object.entries(repair)) {
    flags[`act8_s${pad(Number(n))}_done`] = true;
    flags[`${who}_repair_turnaway`] = true;
  }
  const gates = { anya: [52, 208], riley: [65, 193], amber: [83, 201], sarah: [93, 195],
    lily: [134, 214], jess: [166, 192], olivia: [197, 205] };
  const save = L.normalizeSave(JSON.parse(JSON.stringify(mk(flags, 0))));
  for (const who of WOMEN) {
    const history = B.bondHistory(save, NAME[who]);
    const scenes = history.map((h) => Number(h.match(/^Scene (\d+)/)?.[1])).filter(Boolean);
    assert.deepEqual(scenes, [...scenes].sort((a, b) => b - a), `${who} history newest-first order`);
    for (const n of gates[who]) {
      const line = history.find((h) => h.startsWith(`Scene ${n} `) || h.startsWith(`Scene ${n} —`));
      assert.ok(line, `${who} gate ${n} in history`);
      assert.ok(line.includes("turned Alex away"), `${who} gate ${n} shows turned away: ${line}`);
    }
  }
  // Passed gate reads as finished, with its title.
  const passed = B.bondHistory(mk({ amber_home_done: true, act8_s201_done: true }, 340), "Amber");
  assert.ok(passed.some((h) => h.startsWith("Scene 83 —") && h.includes("Finished:")), "passed home gate finished");
  assert.ok(passed.some((h) => h.startsWith("Scene 201 —") && h.includes("Finished:")), "passed repair gate finished");
});

test("570 bonds gifts: all 16 show, $25-$150, +5, 1 per woman per 5 days, unmet women cannot receive", () => {
  assert.equal(G.GIFTS.length, 16);
  assert.equal(Math.min(...G.GIFTS.map((g) => g.price)), 25);
  assert.equal(Math.max(...G.GIFTS.map((g) => g.price)), 150);
  assert.equal(G.GIFT_AFFINITY, 5);
  assert.equal(G.GIFT_COOLDOWN_DAYS, 5);
  for (const who of WOMEN) assert.equal(G.giftsFor(who).length, 16, `${who} sees all 16 gifts`);
  assert.match(overlay, /data-testid="bonds-gift-list"[\s\S]{0,120}giftsFor\(c\.id\)\.map/, "bonds panel lists gifts");
  // Unmet: refused, save unchanged.
  const unmet = { ...mk({}, 0, { money: 500, day: 10 }), tally: { ...mk().tally, firstMet: [] } };
  const refused = G.giveGift(unmet, "riley", "guitar-strings");
  assert.equal(refused.ok, false, "unmet woman cannot receive");
  assert.equal(refused.save, unmet, "refusal leaves save unchanged");
  // Met: +5, money deducted, cooldown per woman.
  let save = mk({}, 0, { money: 500, day: 10 });
  let r = G.giveGift(save, "riley", "guitar-strings");
  assert.equal(r.ok, true);
  assert.equal(r.save.affinity.riley, 5, "+5 affinity");
  assert.equal(r.save.money, 475, "$25 deducted");
  save = { ...r.save, day: 14 };
  assert.equal(G.giveGift(save, "riley", "guitar-strings").ok, false, "day 14 still cooling down");
  assert.equal(G.giveGift(save, "amber", "guitar-strings").ok, true, "other woman not locked out");
  save = { ...r.save, day: 15 };
  assert.equal(G.giveGift(save, "riley", "guitar-strings").ok, true, "day 15 = last + 5 allowed");
});

test("571 map pins and labels: canon title + scene number, basement fallbacks pin to bungalow only, real neighborhood names", () => {
  const pin = CM.activeSceneMapPin({ scene: 78, title: "Downtown café — Helping Amber", place: "cafe" });
  assert.ok(pin.label.includes("Downtown café — Helping Amber (Scene 78)"), "pin canon title + number");
  for (const place of ["basement", "basement-fallback", "crossroads", "bronzeville", "store"]) {
    const p = CM.activeSceneMapPin({ scene: 217, title: "T", place });
    assert.equal(p.hoodId, "south-0", `${place} pins to bungalow hood only`);
    assert.ok(p.label.endsWith("Bronzeville"), `${place} pin label is the bungalow neighborhood`);
  }
  assert.equal(CM.activeSceneMapPin(null), null, "no active scene, no pin");
  // District + zoom-2 labels are real neighborhood names, never ids/undefined.
  assert.equal(NB.NINE.length, 9);
  for (const d of NB.NINE) {
    assert.ok(d.name && d.area && !d.name.includes("-"), `district ${d.id} real label ${d.name} · ${d.area}`);
    for (const p of CM.districtPins(d.id)) assert.doesNotMatch(p.label, /undefined|null/, `${d.id} pin label`);
  }
  const hoodNames = new Set(NB.HOODS.map((h) => h.name));
  assert.equal(hoodNames.size, NB.HOODS.length, "hood names unique");
  for (const h of NB.HOODS) {
    const streets = CM.hoodStreets(h);
    assert.equal(streets.collector, h.name, `${h.id} zoom-2 collector is its name`);
    for (const cross of streets.cross) assert.ok(hoodNames.has(cross), `${h.id} cross street ${cross} is a real hood`);
  }
  console.log(`571 hoods=${NB.HOODS.length} districts=${NB.NINE.length} basementFallback=south-0`);
});

test("572 door labels and exits: city door labels match DOORS, each interior exit returns to its own door approach", () => {
  const city = L.interacts("city");
  for (const door of DOORS) {
    const open = city.find((i) => i.id === `door-${door.id}`);
    const shut = city.find((i) => i.id === `shut-${door.id}`);
    assert.equal(open?.label, door.label, `door-${door.id} label matches DOORS`);
    assert.equal(open?.scene, door.scene, `door-${door.id} scene`);
    assert.equal(shut?.label, `${door.label} · shut`, `shut-${door.id} label`);
    resetStore(mk({}, 0, { scene: "city", ward: "south", mark: null }));
    useGame.getState().travel(door.scene, door.id);
    assert.equal(useGame.getState().save.enteredDoor, door.id, `${door.id} entered recorded`);
    useGame.getState().travel("city");
    const st = useGame.getState();
    assert.equal(st.save.scene, "city");
    assert.equal(st.save.ward, door.ward, `${door.id} exit ward`);
    assert.ok(Math.abs(sim.x - door.x) < 0.01 && Math.abs(sim.z - (door.z + 1.5)) < 0.01,
      `${door.id} exit approach (${sim.x},${sim.z})`);
  }
  console.log(`572 doors=${DOORS.length} labels+exits exact`);
});

test("573 pointer in interiors: story pointer shows when the active trigger is in the current interior or basement", () => {
  // Scene 78 trigger lives in the café.
  const cafe = mk({ act2_s077_done: true }, 340, { scene: "cafe" });
  const p = L.interiorStoryPointer(cafe, { x: 0, z: 0 });
  assert.equal(p?.scene, 78, "pointer in café for scene 78");
  assert.equal(p?.playableScene, "cafe");
  assert.ok(p.label.includes("(Scene 78)"), "pointer label names scene");
  assert.equal(L.interiorStoryPointer({ ...cafe, scene: "laundry" }, { x: 0, z: 0 }), null,
    "no pointer in the wrong interior");
  assert.equal(L.interiorStoryPointer({ ...cafe, scene: "city" }, { x: 0, z: 0 }), null,
    "city uses the minimap, not the interior pointer");
  // Act IX resume trigger lives in the basement.
  const basement = mk({ ...flagsBefore(216), act8_s216_done: true }, 340, { scene: "basement" });
  assert.equal(L.interiorStoryPointer(basement, { x: 0, z: 0 })?.scene, 217, "basement pointer for 217");
  for (const s of L.INTERIOR_POINTER_SCENES) assert.ok(typeof s === "string" && s.length > 0);
  assert.match(overlay, /data-testid="interior-story-pointer"/, "pointer rendered in HUD");
});

test("574 missing node UX: generic banner, diagnostic logged, no raw id shown, no flags/mode change", () => {
  const warnings = [];
  const orig = console.warn;
  console.warn = (...a) => warnings.push(a.join(" "));
  try {
    resetStore(mk({ act3_s078_done: true }, 0));
    const flagsBeforeSave = { ...useGame.getState().save.flags };
    useGame.getState().openTalk("no_such_node_xyz");
    const st = useGame.getState();
    assert.equal(st.banner, "That moment isn't available yet.");
    assert.ok(!st.banner.includes("no_such_node_xyz"), "no raw id shown");
    assert.equal(st.mode, "play", "mode unchanged");
    assert.equal(st.node, null);
    assert.deepEqual(st.save.flags, flagsBeforeSave, "flags unchanged");
    assert.ok(warnings.some((w) => w.includes("missing dialogue node: no_such_node_xyz")), "diagnostic logged");
  } finally { console.warn = orig; }
});

test("575 panel flag safety: Log/Journal/Bonds/Phone/Map/Settings open+close never changes story flags, waking or dream", () => {
  const storyFlags = (save) => Object.fromEntries(Object.entries(save.flags).filter(([, v]) => v).sort());
  for (const scene of ["basement", "crossroads", "dungeon"]) {
    resetStore(mk({ act2_s077_done: true, act3_s078_done: true }, 100, { scene }));
    const before = storyFlags(useGame.getState().save);
    for (const mode of ["journal", "bonds", "phone", "map"]) {
      useGame.getState().setMode(mode);
      assert.equal(useGame.getState().mode, mode, `${scene} ${mode} opens`);
      useGame.getState().closePanels();
      assert.equal(useGame.getState().mode, "play", `${scene} ${mode} closes to play`);
      assert.deepEqual(storyFlags(useGame.getState().save), before, `${scene} ${mode} flags unchanged`);
    }
    // Log open/close in dialogue.
    useGame.setState({ mode: "dialogue", node: "act3_s079" });
    useGame.getState().openLog();
    useGame.getState().closeLog();
    assert.deepEqual(storyFlags(useGame.getState().save), before, `${scene} log flags unchanged`);
    // Settings are device-local, never story flags.
    const settingsBefore = useGame.getState().settings;
    useGame.getState().setSettings({ textScale: 115 });
    assert.deepEqual(storyFlags(useGame.getState().save), before, `${scene} settings flags unchanged`);
    useGame.getState().setSettings({ textScale: settingsBefore.textScale });
  }
});

test("576 keyboard and modal isolation: panel shortcuts never fire while a confirm dialog is open, including during dialogue", () => {
  const settings = SET.normalizeSettings(null);
  for (const code of ["KeyP", "KeyM", "KeyJ", "KeyB", "KeyE", "KeyQ"]) {
    assert.equal(B.panelTabKey(code, "phone", false, true), null, `${code} tab shortcut blocked by confirm`);
  }
  assert.equal(B.panelTabKey("KeyM", "phone", false, false), "map", "shortcut works without confirm");
  for (const code of ["KeyP", "KeyM", "KeyJ", "KeyB"])
    assert.equal(SET.panelKeyAction({ code }, settings, { confirmOpen: true }), null, `${code} panel key blocked by confirm`);
  assert.equal(SET.panelKeyAction({ code: "KeyM" }, settings), "map");
  assert.equal(SET.panelKeyAction({ code: "KeyM", ctrlKey: true }, settings), null, "modifier chords never panel binds");
  // One confirm detection everywhere: any alertdialog in the document.
  assert.equal(B.confirmDialogOpen({ querySelector: (s) => s === '[role="alertdialog"]' ? {} : null }), true);
  assert.equal(B.confirmDialogOpen({ querySelector: () => null }), false);
  assert.match(overlay, /panelKeyAction\(e, st\.settings, \{ confirmOpen: confirmDialogOpen\(document\) \}\)/,
    "global key handler passes confirm state");
  // Dialogue isolation: log open swallows Enter/Space/wheel digits; Esc closes log only.
  for (const code of ["Enter", "Space", "Digit1", "Digit7"])
    assert.equal(CL.logKeyAction({ code }, true, "dialogue"), "ignore", `${code} ignored behind log`);
  assert.equal(CL.logKeyAction({ code: "Escape" }, true, "dialogue"), "close", "Esc closes log, not dialogue");
});

test("577 text scale and reduce motion persist; reduce motion never skips dialogue, choices or post-wheel text", () => {
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
  for (const scale of SET.TEXT_SCALES) {
    SET.saveSettings({ ...SET.normalizeSettings(null), textScale: scale, reduceMotion: true }, storage);
    const loaded = SET.loadSettings(storage);
    assert.equal(loaded.textScale, scale, `text scale ${scale} persists`);
    assert.equal(loaded.reduceMotion, true, "reduce motion persists");
  }
  assert.equal(SET.scaledPt(12, 130), 15.6, "scaled pt grows");
  for (const kind of ["dialogue", "log", "panel"])
    assert.equal(RM.uiTransitionMs(kind, true), 0, `${kind} transition instant under reduce motion`);
  assert.ok(RM.uiTransitionMs("dialogue", false) > 0, "motion on by default");
  // Content is identical either way: post-wheel paging and dialogue choices
  // do not consult reduce motion.
  const text = "One sentence here. Another sentence follows it. A third one closes the passage for Alex.";
  assert.deepEqual(PW.paginatePostWheel(text, 40), PW.paginatePostWheel(text, 40), "post-wheel pages stable");
  assert.equal(PW.paginatePostWheel(text, 40).join(" "), text, "no post-wheel text skipped");
  assert.doesNotMatch(read("src/game/post-wheel.ts"), /reduceMotion/, "pager ignores reduce motion");
  resetStore(mk({ act2_s077_done: true }, 340));
  useGame.getState().setSettings({ reduceMotion: true });
  useGame.getState().openTalk("act3_s078");
  const st = useGame.getState();
  assert.equal(st.mode, "dialogue", "dialogue still opens under reduce motion");
  assert.ok(C.resolveLine(st.node, st.save)?.text, "dialogue line present");
  useGame.getState().setSettings({ reduceMotion: false });
});

test("578 touch and ARIA: dialogue choices, Log, post-wheel Prev/Next and gift buttons keep labels and minimum touch height", () => {
  // Shared Btn is min-h-11 (44pt) and carries its label as accessible name.
  assert.match(overlay, /className=\{`min-h-11 rounded-card px-3 py-2/, "Btn min touch height 44pt");
  // Dialogue choices render through Btn with the choice label.
  assert.match(overlay, /choices\.map\(\(c\) => \{[\s\S]{0,400}<Btn key=\{c\.label\}/, "choices are labelled buttons");
  assert.match(overlay, /aria-live="polite" className="mt-1 leading-relaxed text-paper"[\s\S]{0,200}sr-only">\{line\.speaker\}: /, "dialogue line announced with speaker");
  // Log button + dialog.
  assert.match(overlay, /aria-label="Open conversation log"[\s\S]{0,160}min-h-11 min-w-11/, "log button label + 44pt");
  assert.match(overlay, /role="dialog"[\s\S]{0,120}aria-label="Conversation log"/, "log dialog labelled");
  // Post-wheel Prev/Next through Btn, page announced.
  assert.match(overlay, /aria-label=\{`Story text, page \$\{state\.page \+ 1\} of \$\{state\.pages\}`\}/, "post-wheel page label");
  assert.match(overlay, /<Btn disabled=\{state\.isFirst\} aria-label=\{state\.isFirst \? \"Prev, already on the first page\"/, "Prev button");
  assert.match(overlay, /\{state\.isLast \? "Continue" : "Next →"\}/, "Next/Continue button");
  // Gift buttons: explicit aria-label with gift, woman, price and refusal reason.
  assert.match(overlay, /aria-label=\{`Give \$\{g\.name\} to \$\{c\.name\} for \$\$\{g\.price\}/, "gift button label");
  // Panel tabs are real tabs with selected state and 44pt height.
  assert.match(overlay, /role="tab" aria-selected=\{t\.id === tab\}[\s\S]{0,160}min-h-11/, "panel tabs labelled + 44pt");
});

test("579 ending card UI: title, band/woman label and epilogue per ending; return to title without changing the save", () => {
  assert.equal(ED.ENDINGS_25.length, 25);
  for (const row of ED.ENDINGS_25) {
    const card = EN.endingCard(
      { id: row.kind === "perWoman" ? "PER_WOMAN" : row.id, ending25: row.id, woman: row.woman, band: row.band, refused: false },
      mk({}, 0));
    assert.ok(card.label?.length > 0, `${row.id} title/label`);
    if (row.woman) assert.ok(card.label.includes(NAME[row.woman]), `${row.id} woman in label`);
    if (row.band) assert.ok(card.label.toLowerCase().includes(row.band), `${row.id} band in label`);
    assert.ok(card.epilogue.length >= 1 && card.epilogue.every((s) => s.title && s.lines.length), `${row.id} epilogue`);
    assert.equal(card.returnLabel, "Return to Title");
  }
  assert.match(overlay, /data-ending=\{ending\.ending25[\s\S]{0,400}<h2[^>]*>\{ending\.label\}<\/h2>/, "card title rendered");
  assert.match(overlay, /ending\.epilogue\.map/, "epilogue rendered");
  // Return to title leaves the save object untouched.
  resetStore(mk({ act10_s293_done: true }, { riley: 300 }));
  useGame.getState().playEnding();
  assert.ok(useGame.getState().ending, "ending card shown");
  const saveBefore = useGame.getState().save;
  useGame.getState().returnToTitleFromEnding();
  const st = useGame.getState();
  assert.equal(st.mode, "title");
  assert.equal(st.ending, null);
  assert.equal(st.save, saveBefore, "save unchanged by return to title");
});

test("580 slice 4 record: surface checks, approvals/holds, rc44 tag/docs agree", () => {
  // Gabriel approvals supersede old holds.
  const dialogue = read("src/game/dialogue.ts");
  assert.match(dialogue, /HOME_WHEEL_SCENES/, "home wheels added (approval 10)");
  assert.ok(L.interacts("parents").length > 0, "parents' interior wired");
  assert.match(read("src/game/city-kits.ts"), /HOOD_COVER_TARGET = 153/, "153-cover layout");
  assert.ok(Object.values(SC.GROK_SCENES).includes(89) && Object.values(SC.GROK_SCENES).includes(90),
    "GAP 89/90 wired");
  // Holds that remain.
  assert.equal(SA.PARKS_SAMPLE_ON, false, "PARKS off");
  assert.equal(SA.HOTDOG_2780_SLOT.id, "WCD-2780");
  assert.equal(SA.HOTDOG_2780_SLOT.url, null, "WCD-2780 held awaiting Assets Dev");
  assert.equal(SA.HOTDOG_2780_SLOT.sha256, null);
  assert.ok(G.GIFTS.every((g) => g.price >= 25 && g.price <= 150), "gifts $25-150");
  assert.equal(ED.TRUE_RULE.minAffinityAll, 320, "TRUE >= +320");
  assert.deepEqual({ ...ED.BANDS }, { good: 290, bad: -150 }, "Good >= +290 / Bad <= -150");
  assert.equal(BUILD_TAG, "rc70-playtest25");
  assert.ok(read("README.md").includes("rc70-playtest25"), "README tag");
  assert.match(read("docs/RELEASE_NOTES.md"), /Current build tag: `rc70-playtest25`/);
  const audit = read("docs/story-batch6-slice4-audit.md");
  for (const n of [561, 565, 570, 575, 580]) assert.ok(audit.includes(String(n)), `audit records task ${n}`);
  console.log("580 surfaces: log/journal/phone/bonds/gifts/map/doors/pointer/panels/a11y/ending checked; bug fixed=565");
});
