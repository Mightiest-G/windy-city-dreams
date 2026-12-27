// GM batch 5 slice 1 (301-320) + story-batch4 Section A dedupe (A5/A7/A8/A11;
// A6 deferred, A1-A4/A9-A10/A13-A17 later slices): release-note counts,
// playthrough, Olivia ADAPTED note, mid-dialogue save, legacy save, Act IX
// bridge guard, trigger inventory/places, trigger moves 310-317 with gates
// unchanged, canon-title labels, gate-preservation test.
//
// 302 approach (documented): a full store playthrough from New Game through
// every mandatory scene is infeasible in Node (Acts I-II need phone/sleep/
// combat routing, scenes 24/35/37 have no dialogue node, 65 is the
// Gabriel-gated stub). Strongest feasible: New Game via the store, every
// wired scene 1-293 (excl. GAP + unwired 24/35/37) has a dialogue
// node, and Acts III-VIII are played end-to-end through the real store
// (openTalk + advanceLine/pickChoice) via their moved triggers, all-pass,
// in scene order, ending at the Act IX entry. Acts IX-X chain walking is
// already covered by scripts/act9-10.test.mjs.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
globalThis.Audio = class { constructor() { this.volume = 1; this.loop = false; this.paused = true; } play() { return Promise.resolve(); } pause() {} };
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden: false, addEventListener() {} };
const M = await import("./midarc-prose.mjs");
const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts");
const SC = await import("../src/game/scenes.ts");
const SP = await import("../src/game/scene-places.ts");
const PACKS = await import("../src/game/story-packs.ts");
const SLOTS = await import("../src/game/save-slots.ts");
const CL = await import("../src/game/conversation-log.ts");
const A3 = await import("../src/game/act3.gen.ts");
const A45 = await import("../src/game/act4-5.gen.ts");
const A8 = await import("../src/game/act8.gen.ts");
const { BUILD_TAG } = await import("../src/game/build.ts");
const { useGame } = await import("../src/game/store.ts");
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const mk = (flags = {}, aff = 100) => ({ ...C.freshSave(), started: true, day: 6, slot: "afternoon", flags,
  affinity: Object.fromEntries(Object.keys(C.freshSave().affinity).map((w) => [w, aff])) });
const pad = (n) => String(n).padStart(3, "0");
const GAP = [102, 104, 106, 107, 108, 109, 111, 112, 117, 118, 119, 127, 151, 154, 161, 163, 164, 171, 172, 179, 183, 186, 188, 190, 209];
const HOME = { 83: ["amber", "cafe"], 93: ["sarah", "wells"], 134: ["lily", "laundry"], 166: ["jess", "track"] };
const SEQ = Array.from({ length: 216 - 78 + 1 }, (_, i) => 78 + i); // rc51 GAP-25 split: all wired
const SCENE_IDS = ["bronzeville", "basement", "store", "theater", "laundry", "cafe", "argyle", "track", "wells", "edgewater", "crossroads", "factory", "city", "train", "dungeon"];
const triggerId = (n) => HOME[n] ? `${HOME[n][0]}-home` : `act${n <= 100 ? 3 : n <= 119 ? 4 : n <= 164 ? 5 : n <= 172 ? 6 : n <= 190 ? 7 : 8}-s${pad(n)}`;
const findTrigger = (n) => SCENE_IDS.flatMap((scene) => L.interacts(scene).filter((i) => i.id === triggerId(n)).map((i) => ({ scene, ...i })));
const doneFlag = (n) => HOME[n] ? `${HOME[n][0]}_home_done` : `act${n <= 100 ? 3 : n <= 119 ? 4 : n <= 164 ? 5 : n <= 172 ? 6 : n <= 190 ? 7 : 8}_s${pad(n)}_done`;

test("301/303 docs: rc22 counts corrected; Olivia LOC_S205 ADAPTED approved + displayed (2026-12-26)", () => {
  const notes = read("docs/batch2-release-notes.md");
  assert.ok(notes.includes("453 pass / 4 skip / 0 fail"), "301 counts");
  assert.ok(!notes.includes("457 pass / 0 fail / 0 skip"), "301 stale counts gone");
  const queue = read("docs/story-review-queue.md");
  assert.ok(queue.includes("LOC_S205_OLIVIA_TURNAWAY_01/02"), "303 keys named");
  assert.ok(queue.includes("marked ADAPTED, pending"), "303 ADAPTED pending");
  assert.ok(!queue.includes("No\n  approved Olivia turn-away text exists"), "303 stale note gone");
  // 2026-12-26 approval: ADAPTED LOC_S205 lines are canon/display, wired in store.ts only.
  assert.ok(read("src/game/story-loc.gen.ts").includes("LOC_S205_OLIVIA_TURNAWAY_01"), "303 strings ported");
  assert.ok(read("src/game/store.ts").includes("LOC_S205_OLIVIA_TURNAWAY_01"), "205 display wired");
  for (const f of ["src/game/logic.ts", "src/game/content.ts", "src/game/scene-places.ts", "src/game/overlay.tsx"])
    assert.ok(!read(f).includes("LOC_S205"), `${f} does not wire LOC_S205`);
});

test("307-309 inventory + scene-places: wired 78-216, canon titles, counts", () => {
  assert.deepEqual(Object.keys(SP.SCENE_PLACES).map(Number).sort((a, b) => a - b), SEQ);
  const ranges = M.parseMidarcRanges();
  for (const n of SEQ) assert.equal(SP.SCENE_PLACES[n].title, ranges.get(n).title, `${n} canon title`);
  const places = SEQ.map((n) => SP.SCENE_PLACES[n].place);
  assert.equal(places.filter((p) => p === "basement-fallback").length, 15, "fallback count post-split (rc51)");
  assert.equal(places.filter((p) => p === "basement").length, 19, "canon basement count");
  const generic = SEQ.filter((n) => !HOME[n]);
  assert.equal(generic.length, 135); // +89/90 batch7, +25 rc51 split
  assert.equal(generic.filter((n) => SP.triggerScene(n) !== "basement").length, 101, "moved count post-split");
  for (const n of [101, 110, 116, 178, 184, 189]) assert.equal(SP.triggerScene(n), "crossroads", `${n} dream-side`);
  assert.equal(SP.triggerScene(94), "wells"); assert.equal(SP.triggerScene(135), "laundry");
  const inv = read("docs/scene-trigger-inventory.md");
  for (const n of generic) assert.ok(inv.includes(`| ${n} | ${triggerId(n)} |`), `inventory lists ${n}`);
  assert.ok(inv.includes("101 moved"), "inventory post-split counts");
});

test("310-318 every moved trigger: exactly one scene, canon label, no generic Scene N", () => {
  for (const n of SEQ.filter((x) => !HOME[x])) {
    const hits = findTrigger(n);
    assert.equal(hits.length, 1, `${n} in exactly one scene`);
    assert.equal(hits[0].scene, SP.triggerScene(n), `${n} mapped scene`);
    assert.equal(hits[0].label, `${SP.SCENE_PLACES[n].title} (Scene ${n})`, `${n} label`);
    assert.ok(!/^Scene \d+$/.test(hits[0].label), `${n} not generic`);
  }
  for (const scene of SCENE_IDS)
    for (const i of L.interacts(scene)) assert.ok(!/^Scene \d+$/.test(i.label), `${scene}/${i.id} generic label`);
});

test("319 gates preserved: sequential all-pass, next never early, spot prereqs", () => {
  const flags = { act2_s077_done: true };
  for (const n of SEQ) {
    const [hit] = findTrigger(n);
    assert.equal(hit.when(mk({ ...flags })), true, `${n} live in order`);
    const next = SEQ[SEQ.indexOf(n) + 1];
    if (next) assert.equal(findTrigger(next)[0].when(mk({ ...flags })), false, `${next} not early`);
    flags[doneFlag(n)] = true;
    if (HOME[n]) flags[`${HOME[n][0]}_home_played`] = true;
    assert.equal(hit.when(mk({ ...flags })), false, `${n} closes when done`);
  }
  const live = (n, f) => findTrigger(n)[0].when(mk(f));
  assert.equal(live(84, { act3_s082_done: true }), false, "84 waits Amber home");
  assert.equal(live(85, { act3_s084_done: true }), false, "85 also needs 82");
  assert.equal(live(91, { act3_s087_done: true }), false, "91 after 88");
  assert.equal(live(95, { act3_s092_done: true, sarah_home_played: true }), false, "95 waits 94 on pass");
  assert.equal(live(95, { act3_s092_done: true, sarah_home_turnaway: true }), true, "95 on turn-away");
  assert.equal(live(138, { lily_home_turnaway: true }), false, "138 turn-away needs 133");
  assert.equal(live(167, { jess_home_played: true }), false, "167 needs 165");
  assert.equal(live(173, { jess_home_turnaway: true }), false, "173 needs 165 on turn-away");
  assert.equal(live(192, {}), false); assert.equal(live(210, { act8_s208_done: true }), false, "210 after 209 (rc51 split)");
  // Door guard: live story trigger opens its non-rank city door.
  const save = mk({ act2_s077_done: true }, 0);
  const city = L.interacts("city");
  assert.equal(city.find((i) => i.id === "door-cafe").when(save), true, "cafe door open for scene 78");
  assert.equal(city.find((i) => i.id === "shut-cafe").when(save), false);
  assert.equal(city.find((i) => i.id === "door-beverly").when(save), false, "rank door unchanged");
});

test("302 playthrough: New Game, wired-node coverage, store walk 78-216 to Act IX entry", () => {
  mem.clear(); useGame.getState().newGame();
  assert.equal(useGame.getState().save.started, true);
  assert.equal(useGame.getState().save.scene, "bronzeville");
  // Wired coverage 1-293: rc51 split scenes wired, 24/35/37 no node.
  const inv = {}; for (const [k, v] of Object.entries(SC.GROK_SCENES)) (inv[v] ??= []).push(k);
  for (let n = 1; n <= 293; n++) {
    if (GAP.includes(n)) { assert.ok(inv[n]?.some((k) => C.LINES[k]), `${n} split scene wired (rc51)`); continue; }
    if ([24, 35, 37].includes(n)) { assert.equal(inv[n], undefined, `${n} documented unwired`); continue; }
    assert.ok(inv[n]?.some((k) => C.LINES[k]), `${n} has a dialogue node`);
  }
  assert.ok(C.LINES.riley_home && C.LINES.riley_home_4, "65 pass chain wired (2026-12-26)");
  // Store walk, all-pass, through the moved triggers.
  let save = mk({ act2_s077_done: true });
  const visited = [];
  for (const n of SEQ) {
    const [hit] = findTrigger(n);
    assert.equal(hit.when(save), true, `${n} trigger live`);
    useGame.setState({ save: { ...save, scene: hit.scene }, mode: "play", node: null, popup: null, toast: null, postWheel: null, banner: null, log: [], logOpen: false });
    useGame.getState().openTalk(hit.node);
    let steps = 0;
    while (["dialogue","popup"].includes(useGame.getState().mode) && steps++ < 80) {
      const st = useGame.getState();
      if (st.popup) { if (!st.popup.ready) useGame.getState().clearToast(); useGame.getState().popupChoose("stay"); continue; }
      const line = C.resolveLine(st.node, st.save);
      assert.ok(line?.text, `${n} line at ${st.node}`);
      if (line.wheel && !st.postWheel) { useGame.getState().pickFlavor("empathetic"); continue; }
      if (line.choices?.length) useGame.getState().pickChoice(line.choices.find((c) => c.label === "Continue")?.label ?? line.choices[0].label);
      else useGame.getState().advanceLine();
    }
    save = useGame.getState().save;
    assert.ok(save.flags[doneFlag(n)], `${n} done flag after walk`);
    if (HOME[n]) assert.ok(save.flags[`${HOME[n][0]}_home_played`], `${n} home pass`);
    visited.push(n);
  }
  assert.deepEqual(visited, SEQ);
  assert.equal(L.interacts("basement").find((i) => i.id === "act9-entry").when(save), true, "Act IX entry after 216");
});

test("304 mid-dialogue save: slot round-trip keeps node/flags; log session-only (L3)", () => {
  // Mid-chain: scenes through 204 done, scene 205 node open in session.
  const flags = { act7_s189_done: true };
  for (const n of SEQ.filter((x) => x >= 191 && x <= 204)) flags[`act8_s${pad(n)}_done`] = true;
  const save = { ...mk(flags), scene: "edgewater" };
  const sessionNode = "act8_s205";
  let log = CL.appendLog([], { kind: "line", speaker: "Olivia", text: "session line", scene: 205, place: "edgewater" });
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) };
  SLOTS.writeSlot(2, save, { storage, now: new Date("2026-12-26T12:00:00Z") });
  const back = SLOTS.readSlot(2, storage);
  assert.equal(back.state, "used");
  const revived = L.normalizeSave(back.record.save);
  for (const [k, v] of Object.entries(save.flags)) assert.equal(revived.flags[k], v, `flag ${k} after slot reload`);
  // Same node re-enterable: its trigger is live in its mapped scene.
  const [hit] = findTrigger(205);
  assert.equal(hit.node, sessionNode); assert.equal(hit.scene, "edgewater");
  assert.equal(hit.when(revived), true, "same node live after reload");
  // Log is session-only per spec L3: not in the serialized slot, and the
  // in-session log array is untouched by slot write/read. (loadFromSlot
  // clearing the log on a full load is the documented L3 behavior.)
  assert.ok(!store.get(SLOTS.slotKey(2)).includes("session line"), "log not persisted");
  assert.equal(log.length, 1); assert.equal(log[0].text, "session line");
});

test("305 legacy save: act2 done + Jess resolved, no Act III-VIII flags, reaches 216 + Act IX", () => {
  let flags = { act2_s077_done: true, jess_home_done: true, jess_home_played: true };
  const normalized = L.normalizeSave(mk(flags));
  flags = { ...normalized.flags };
  for (const n of SEQ) {
    const [hit] = findTrigger(n);
    // Jess 166 already resolved on this legacy save: trigger stays closed,
    // the pass flags already present open 167 after 165.
    if (n === 166) assert.equal(hit.when(mk({ ...flags })), false, "legacy 166 already resolved");
    else assert.equal(hit.when(mk({ ...flags })), true, `legacy ${n} live`);
    flags[doneFlag(n)] = true;
    if (HOME[n]) flags[`${HOME[n][0]}_home_played`] = true;
  }
  assert.equal(L.interacts("basement").find((i) => i.id === "act9-entry").when(mk(flags)), true);
});

test("306 act9EntryWhen opens 217 only when Act IX started or 216 done (BT343)", () => {
  const entry = (f) => L.interacts("basement").find((i) => i.id === "act9-entry").when(mk(f));
  assert.equal(entry({}), false);
  assert.equal(entry({ act7_s189_done: true }), false);
  assert.equal(entry({ act8_s215_done: true }), false);
  assert.equal(entry({ act9_s218_done: true }), true, "BT343 started Act IX resumes without 189/216");
  assert.equal(entry({ act7_s189_done: true, act9_s218_done: true }), true, "legacy re-entry");
  assert.equal(entry({ act8_s216_done: true }), true);
  assert.equal(entry({ act8_s216_done: true, act9_s217_done: true }), false);
});

test("story A5/A7/A8 speaker fixes + A11 skip flags; A6 removed logged", () => {
  const sp = (scenes, scene, src) => scenes.find((s) => s.scene === scene).lines.find((l) => l.srcLine === src)?.speaker;
  assert.equal(sp(A8.ACT8_SCENES, 203, 7600), "Riley");
  assert.equal(sp(A8.ACT8_SCENES, 212, 7990), "Alexa");
  assert.equal(sp(A3.ACT3_SCENES, 98, 3968), "Voice");
  assert.equal(sp(A45.ACT45_SCENES ?? A45.ACT4_5_SCENES ?? [], 131, 4997), "Alexa");
  for (const [scene, src, who] of [[203, 7600, "Riley"], [212, 7990, "Alexa"], [98, 3968, "Voice"], [131, 4997, "Alexa"]])
    assert.equal(M.rowsForScene(scene).find((l) => l.srcLine === src)?.speaker, who, `${scene} L${src} override`);
  const away = PACKS.applyGateTurnAwayPermanent(mk({ lily_home_played: true }), "lily");
  assert.equal(away.flags.act5_s136_skipped, true);
  assert.equal(away.flags.act5_s137_skipped, true);
  assert.equal(away.flags.lily_home_played, undefined);
  const legacy = L.normalizeSave(mk({ lily_home_turnaway: true, lily_home_done: true }));
  assert.equal(legacy.flags.act5_s136_skipped, true, "legacy stamp");
  assert.equal(legacy.flags.act5_s137_skipped, true);
  const queue = read("docs/story-review-queue.md");
  assert.ok(queue.includes("A6: Scene 66 shortcuts removed"), "A6 removed pre-321");
  assert.ok(queue.includes("caller is unnamed"), "A7 GAP logged");
});

test("320 build tag rc51-sigma-gap25", () => {
  assert.equal(BUILD_TAG, "rc51-sigma-gap25");
  assert.ok(read("README.md").includes("rc51-sigma-gap25"));
});
