// Batch 7 slice 1 tasks 501-520 (rc33), deduped with story-batch6
// 501/519 and bug-501-600 501-506 where they overlap: CI skip-when-absent,
// docs counts, bronzeville case-insensitive 404, normalizeSave bag /
// non-finite scalars, scenes 89/90 verbatim wiring (approved split
// ~L3752), played-state checks 513-517. Holds: gifts $25-$150 variety
// 1/woman/5days +5; TRUE >= +320 / Good >= +290 / Bad <= -150;
// PARKS_SAMPLE_ON=false; WCD-2780 held unplaced; pending Gabriel
// decisions untouched; Alex shoulder R2 pending, no upload.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync, existsSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
globalThis.Audio = class { constructor() { this.volume = 1; this.loop = false; this.paused = true; } play() { return Promise.resolve(); } pause() {} };
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden: false, addEventListener() {}, documentElement: { style: {}, dataset: {} } };
const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts");
const SC = await import("../src/game/scenes.ts");
const A3 = await import("../src/game/act3.gen.ts");
const BZ = await import("../src/game/bronzeville-stage.ts");
const SH = await import("../src/game/shops.ts");
const DR = await import("../src/game/dream.ts");
const SLOTS = await import("../src/game/save-slots.ts");
const JN = await import("../src/game/journal-notes.ts");
const CM = await import("../src/game/city-map.ts");
const LOC = await import("../src/game/story-loc.gen.ts");
const G = await import("../src/game/gifts.ts");
const ED = await import("../src/game/endings.data.ts");
const SA = await import("../src/game/storefront-assets.ts");
const { useGame } = await import("../src/game/store.ts");
const REACH = await import("./reachability-report.mjs");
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
/** Play a dialogue chain through the real store to its terminal Continue. */
function playNode(node) {
  useGame.getState().openTalk(node);
  const seen = [];
  for (let i = 0; i < 40; i++) {
    const st = useGame.getState();
    if (!st.node) break;
    const line = C.LINES[st.node];
    assert.ok(line, `${st.node} resolves`);
    seen.push({ node: st.node, speaker: line.speaker, text: line.text });
    if (line.choices?.length) st.pickChoice(line.choices[0].label);
    else st.advanceLine();
  }
  assert.equal(useGame.getState().node, null, `${node} chain ends`);
  return seen;
}

/** Realistic post-88 save: every Act III scene through 88 resolved. */
const through88 = () => {
  const flags = { act2_s077_done: true, amber_home_done: true, amber_home_played: true };
  for (const n of [78, 79, 80, 81, 82, 84, 85, 86, 87, 88]) flags[`act3_s0${n}_done`] = true;
  return flags;
};
test("501 CI workflow test skips only when absent, asserts contents when present", () => {
  const src = read("scripts/batch7-tasks461-480.test.mjs");
  assert.match(src, /workflow held: no workflows permission/);
  assert.match(src, /existsSync\(new URL\("\.\.\/\.github\/workflows\/ci\.yml"/);
  if (existsSync(new URL("../.github/workflows/ci.yml", import.meta.url))) {
    const ci = read(".github/workflows/ci.yml");
    for (const s of ["push:", "pull_request:", "npm ci", "npx tsc --noEmit", "npm test", "npm run build", "exact test counts"])
      assert.ok(ci.includes(s), s);
  }
});

test("502-505 docs: CI held, rc30/rc31/rc32 clean-box counts corrected", () => {
  const notes = read("docs/batch2-release-notes.md");
  const rel = read("docs/RELEASE_NOTES.md");
  const audit = read("docs/batch6-tasks481-500-audit.md");
  for (const doc of [notes, rel]) assert.match(doc, /CI workflow held: no workflows permission/);
  assert.ok(!notes.includes("CI workflow `.github/workflows/ci.yml`\n(npm ci"), "rc31 CI not claimed shipped");
  assert.match(notes, /597 pass \/\n4 skip \/ 0 fail script tests \(clean-box\) \+ 55\/55 TS/);
  assert.match(notes, /622 pass \/ 4 skip \/ 1 fail/);
  assert.match(notes, /642 pass \/ 4 skip \/ 1 fail/);
  assert.match(rel, /642 pass \/ 4 skip \/ 1 fail/);
  assert.match(audit, /642\n {2}pass \/ 4 skip \/ 1 fail/);
  for (const doc of [notes, rel, audit]) {
    assert.ok(doc.includes("8,236,713") && doc.includes("8,291,468"), "rc32 sizes corrected");
    assert.ok(!/647 pass/.test(doc), "no stale 647 claim");
  }
});

test("506 bronzeville server 404 is case-insensitive, loopback allowed", () => {
  for (const p of ["/bronzeville", "/Bronzeville", "/BRONZEVILLE", "/bronzeville/", "/Bronzeville/"]) {
    assert.equal(BZ.bronzevilleServer404(p, "windy.example.com"), true, `${p} non-loopback 404`);
    assert.equal(BZ.bronzevilleServer404(p, "127.0.0.1"), false, `${p} loopback allowed`);
    assert.equal(BZ.bronzevilleServer404(p, "localhost"), false, `${p} localhost allowed`);
  }
  assert.equal(BZ.bronzevilleServer404("/bronzeville2", "windy.example.com"), false);
  assert.equal(BZ.bronzevilleServer404("/", "windy.example.com"), false);
});

test("507 normalizeSave drops corrupt bag rows in order, valid rows unchanged", () => {
  const valid = { id: "sword", qty: 1 };
  const save = mk({}, { bag: [null, valid, "x", { id: 5, qty: 1 }, { id: "cap", qty: 0 }, { id: "cap", qty: -1 }, { id: "cap", qty: Infinity }, { id: "cap", qty: NaN }, { id: "boots", qty: 2 }] });
  const out = L.normalizeSave(save);
  assert.deepEqual(out.bag, [valid, { id: "boots", qty: 2 }]);
  assert.equal(DR.bagQty(out, "sword"), 1);
  assert.doesNotThrow(() => SH.buyGear({ ...out, dreamCoins: 999 }, "cap"));
  // Slot round-trip keeps the cleaned bag.
  mem.clear();
  SLOTS.writeSlot(1, out);
  const back = SLOTS.readSlot(1);
  assert.equal(back.state, "used");
  assert.deepEqual(L.normalizeSave(back.record.save).bag, out.bag);
  // A clean bag is untouched.
  assert.deepEqual(L.normalizeSave(mk({}, { bag: [valid] })).bag, [valid]);
});

test("508/bug502 normalizeSave coerces non-finite scalars; buyGear refuses non-finite wallet", () => {
  for (const bad of ["abc", NaN, Infinity, -Infinity, null, undefined]) {
    const out = L.normalizeSave(mk({}, { dreamCoins: bad, dreamStones: bad, energy: bad, day: bad, money: bad, xp: bad, stones: bad }));
    for (const k of ["dreamCoins", "dreamStones", "energy", "day", "money", "xp", "stones"])
      assert.ok(Number.isFinite(out[k]), `${k}=${out[k]} finite for ${String(bad)}`);
    assert.ok(out.energy >= 0 && out.energy <= 100, "energy in range");
    assert.ok(out.day >= 1 && out.money >= 0 && out.xp >= 0 && out.stones >= 0);
  }
  const kept = L.normalizeSave(mk({}, { dreamCoins: 37, dreamStones: 2, energy: 55, day: 9, money: 123, xp: 40, stones: 3 }));
  assert.deepEqual([kept.dreamCoins, kept.dreamStones, kept.energy, kept.day, kept.money, kept.xp, kept.stones], [37, 2, 55, 9, 123, 40, 3]);
  assert.equal(L.normalizeSave(mk({}, { energy: 250 })).energy, 100);
  assert.equal(L.normalizeSave(mk({}, { energy: -5 })).energy, 0);
  for (const scene of ["nowhere", 5, null]) {
    const out = L.normalizeSave(mk({}, { scene }));
    assert.ok(L.DEFAULT_SPAWN[out.scene], `scene ${String(scene)} -> ${out.scene} has spawn`);
    assert.ok(Array.isArray(L.colliders(out.scene)), "colliders resolve");
  }
  const wallet = mk({}, { dreamCoins: "abc", bag: [] });
  const r = SH.buyGear(wallet, "sword");
  assert.equal(r.ok, false); assert.equal(r.save, wallet, "non-finite wallet: save unmutated");
  const r2 = SH.buyGear(mk({}, { dreamCoins: Infinity, bag: [] }), "sword");
  assert.equal(r2.ok, false, "Infinity wallet refused, never writes null/NaN coins");
});

test("bug501 dist/ and .wrangler/ are gitignored (build output reproducible)", () => {
  const gi = read(".gitignore");
  assert.match(gi, /^dist\/$/m); assert.match(gi, /^\.wrangler\/$/m);
});

test("509-511 scenes 89/90 verbatim at approved split, wired 88->89->90->91", () => {
  const s89 = A3.ACT3_SCENES.find((s) => s.scene === 89);
  const s90 = A3.ACT3_SCENES.find((s) => s.scene === 90);
  assert.deepEqual(s89.proseRange, [3737, 3751]);
  assert.deepEqual(s90.proseRange, [3752, 3767]);
  assert.deepEqual(s89.lines.map((l) => l.srcLine), [3737, 3740, 3743, 3746, 3749]);
  assert.deepEqual(s90.lines.map((l) => l.srcLine), [3752, 3755, 3758, 3761, 3764, 3767]);
  // Verbatim against the canon prose file when present (untracked locally).
  if (existsSync(new URL("../docs/story/WCD_Story_Prose.txt", import.meta.url))) {
    const prose = read("docs/story/WCD_Story_Prose.txt").split("\n");
    for (const l of [...s89.lines, ...s90.lines])
      assert.equal(l.text, prose[l.srcLine - 1], `L${l.srcLine} verbatim`);
  }
  const texts = [...s89.lines, ...s90.lines].map((l) => l.text);
  assert.equal(new Set(texts).size, texts.length, "no duplicated line across 89/90");
  assert.equal(SC.GROK_SCENES.act3_s089, 89);
  assert.equal(SC.GROK_SCENES.act3_s090, 90);
  assert.ok(C.LINES.act3_s089 && C.LINES.act3_s090, "nodes in LINES");
  const after88 = mk(through88(), { scene: "laundry" });
  assert.equal(L.activeStoryScene(after88)?.scene, 89, "89 next after 88");
  assert.equal(L.activeStoryScene(mk({ ...through88(), act3_s089_done: true }))?.scene, 90);
  assert.equal(L.activeStoryScene(mk({ ...through88(), act3_s089_done: true, act3_s090_done: true }))?.scene, 91);
  // Legacy save already past 91 never replays 89/90.
  const legacy = L.normalizeSave(mk({ act3_s088_done: true, act3_s091_done: true, act3_s092_done: true }));
  assert.ok(legacy.flags.act3_s089_done && legacy.flags.act3_s090_done, "legacy past-91 stamps 89/90");
  assert.notEqual(L.activeStoryScene(legacy)?.scene, 89);
});

test("512 GAP records: 89/90 wired batch7, other 25 split rc51; unwired 24/35/37 unchanged", () => {
  assert.equal(REACH.GAP_SCENES.length, 0, "no GAP scenes remain (rc51 split)");
  assert.ok(!REACH.GAP_SCENES.includes(89) && !REACH.GAP_SCENES.includes(90));
  assert.deepEqual(REACH.UNWIRED_SCENES, [24, 35, 37]);
  const rows = REACH.reachabilityRows();
  assert.equal(rows.find((r) => r.scene === 89).status, "wired");
  assert.equal(rows.find((r) => r.scene === 90).status, "wired");
  assert.equal(REACH.reachabilitySummary(rows).unreachable, 0);
  const manifest = read("docs/act3-8-manifest.md");
  assert.match(manifest, /^\| 89 \|[^|]+\| no \| yes \|/m);
  assert.match(manifest, /^\| 90 \|[^|]+\| no \| yes \|/m);
  const queue = read("docs/story-review-queue.md");
  const index = queue.slice(queue.indexOf("## Open index (GM388")).replace(/\s+/g, " ");
  assert.ok(index.includes("102, 104, 106, 107, 108, 109, 111, 112, 117, 118, 119, 127, 151, 154, 161, 163, 164, 171, 172, 179, 183, 186, 188, 190, 209"),
    "open index keeps historical GAP list");
  assert.ok(index.includes("Resolved rc51"), "open index records rc51 split");
  assert.ok(index.includes("290 wired / 0 GAP-covered /"), "open index totals current");
  assert.ok(!index.includes("GAP shared prose, unwired"), "89/90 no longer listed unwired");
});

test("513 played: scenes 89 and 90 through the store from a post-88 save, 91 next", () => {
  resetStore(mk(through88(), { scene: "laundry" }));
  assert.equal(L.activeStoryScene(useGame.getState().save)?.scene, 89);
  const seen89 = playNode("act3_s089");
  assert.ok(seen89[0].text.startsWith("An hour later, I was at Lily"), "L3737 first line");
  assert.ok(useGame.getState().save.flags.act3_s089_done, "89 terminal flag");
  assert.equal(L.activeStoryScene(useGame.getState().save)?.scene, 90, "90 next, no jump to 91");
  const seen90 = playNode("act3_s090");
  assert.ok(seen90[0].text.includes("Sorry, I"), "L3752 first line of 90");
  assert.ok(useGame.getState().save.flags.act3_s090_done, "90 terminal flag");
  const all = [...seen89, ...seen90].map((l) => l.text);
  assert.equal(new Set(all).size, all.length, "no duplicated line played across 89/90");
  assert.equal(L.activeStoryScene(useGame.getState().save)?.scene, 91, "91 next after 90");
  const logTexts = useGame.getState().log.map((e) => e.text ?? "");
  assert.ok(logTexts.some((t) => t.includes("An hour later")), "89 in Conversation Log");
  assert.ok(logTexts.some((t) => t.includes("Sorry, I")), "90 in Conversation Log");
});

test("514 played: Olivia 205 turn-away banner+log carry all three LOC lines, no replay after reload", () => {
  const flags = { act7_s189_done: true };
  for (let n = 191; n <= 204; n++) flags[`act8_s${n}_done`] = true;
  const before = mk(flags, { scene: "edgewater", affinity: Object.fromEntries(W.map((w) => [w, 0])) });
  resetStore(before);
  useGame.getState().openTalk("act8_s205");
  const st = useGame.getState();
  for (const key of ["LOC_S205_OLIVIA_TURNAWAY_01", "LOC_S205_OLIVIA_TURNAWAY_02", "LOC_S205_ALEX_TURNAWAY_03"]) {
    assert.ok(st.banner.includes(LOC.LOC_STRINGS[key]), `${key} in banner`);
    assert.ok(st.log.some((e) => (e.text ?? "").includes(LOC.LOC_STRINGS[key])), `${key} in Conversation Log`);
  }
  assert.ok(st.save.flags.olivia_home_turnaway && st.save.flags.act8_s205_done, "turn-away flags set");
  assert.ok(st.save.flags.act8_s206_skipped, "206 skipped");
  // Save/load: flags persist, turn-away does not replay (207 is next).
  mem.clear();
  SLOTS.writeSlot(1, st.save);
  resetStore(mk({}, { scene: "basement" }));
  assert.equal(useGame.getState().loadFromSlot(1), true);
  const loaded = useGame.getState();
  assert.ok(loaded.save.flags.olivia_home_turnaway, "flag persists after load");
  assert.equal(loaded.log.length, 0, "log session-only, no replayed turn-away line");
  assert.equal(L.activeStoryScene(loaded.save)?.scene, 207, "207 next, 205 not replayed");
});

test("515 played: fogged-hood minimap pointer targets the active pin; interior pointer agrees", () => {
  const save = mk({ act2_s077_done: true }, { scene: "city", walkedCollectors: ["south-0"] });
  const active = L.activeStoryScene(save);
  assert.equal(active.scene, 78);
  const pin = CM.activeSceneMapPin(active);
  assert.ok(pin && pin.label.includes("Scene 78"), "pin exists");
  // Drive the same helpers the minimap uses (compassTo + minimapPoint),
  // not a source regex: the pointer target is the active story pin.
  const pos = { x: 0, z: 0 };
  const pointer = L.compassTo(pos, active);
  const pt = CM.minimapPoint(active.x, active.z, pos);
  assert.ok(Number.isFinite(pointer.distance) && Number.isFinite(pt.left) && Number.isFinite(pt.top));
  assert.equal(active.playableScene, "cafe");
  // Interior/basement scene: pointer helper names the same active scene.
  const inside = mk({ act2_s077_done: true, act3_s078_done: true, act3_s079_done: true, act3_s080_done: true },
    { scene: "basement" });
  const ip = L.interiorStoryPointer(inside, { x: 0, z: 0 });
  assert.ok(ip, "interior pointer present in basement");
  assert.equal(ip.scene, L.activeStoryScene(inside)?.scene, "interior pointer = active scene");
  assert.equal(ip.playableScene, "basement");
});

test("516 played: slot Continue/load restores mid-story scene, finale never replays (slots 1-3 + auto)", () => {
  mem.clear();
  const mid = mk(through88(), { scene: "laundry", day: 12 });
  for (const [i, id] of [1, 2, 3, "auto"].entries())
    SLOTS.writeSlot(id, { ...mid, day: 12 + i }, { now: new Date(Date.UTC(2026, 11, 26, 12, i)) });
  for (const id of [1, 2, 3, "auto"]) {
    resetStore(mk({}, { scene: "basement" }));
    assert.equal(useGame.getState().loadFromSlot(id), true, `slot ${id} loads`);
    const st = useGame.getState();
    assert.equal(st.node, null, "no dialogue node restored");
    assert.equal(L.activeStoryScene(st.save)?.scene, 89, `slot ${id}: restored scene is 89, not finale 288-293`);
    assert.ok(!st.save.flags.act10_s288_done && !st.save.flags.act10_s293_done, "ending flags unchanged");
    assert.equal(st.ending, null, "no ending replayed");
  }
  // Continue picks the newest slot (autosave written last).
  resetStore(mk({}, { scene: "basement" }));
  useGame.setState({ mode: "title", savedAt: "2026-12-19T00:00:00.000Z" }); // playtest-11: mirror older than slots
  useGame.getState().continueGame();
  assert.equal(useGame.getState().save.day, 15, "Continue loads newest (autosave)");
  assert.equal(L.activeStoryScene(useGame.getState().save)?.scene, 89);
});

test("517 played: Journal, storySceneIndex and HUD objective name the same scene; Journal open/close keeps flags", () => {
  resetStore(mk(through88(), { scene: "laundry" }));
  playNode("act3_s089");
  const save = useGame.getState().save;
  const notes = JN.sceneNotes(save);
  assert.equal(notes[0].scene, 89, "newest journal entry is scene 89");
  assert.equal(SLOTS.storySceneIndex(save), 89, "storySceneIndex = 89");
  assert.match(L.objective(save), /\(Scene 90\)/, "HUD objective names next active scene 90");
  assert.equal(L.activeStoryScene(save)?.scene, 90);
  const flagsBefore = { ...save.flags };
  useGame.getState().setMode("journal");
  assert.equal(useGame.getState().mode, "journal");
  useGame.getState().closePanels();
  assert.deepEqual(useGame.getState().save.flags, flagsBefore, "Journal open/close changes no flags");
  // One Act VIII-X scene: journal/index/objective agree there too.
  const late = mk({ act8_s216_done: true, act9_s217_done: true }, { scene: "basement" });
  assert.equal(JN.sceneNotes(late)[0].scene, 217);
  assert.equal(SLOTS.storySceneIndex(late), 217);
  assert.match(L.objective(late), /\(Scene 218\)/);
});

test("518-520 holds unchanged: gifts, thresholds, PARKS/WCD-2780, pending decisions, rc33 tag", () => {
  assert.equal(G.GIFTS.length, 16);
  for (const g of G.GIFTS) assert.ok(g.price >= 25 && g.price <= 150, `${g.id} $25-$150`);
  assert.equal(G.GIFT_COOLDOWN_DAYS, 5);
  assert.equal(G.GIFT_AFFINITY, 5);
  assert.equal(ED.TRUE_RULE.minAffinityAll, 320);
  assert.equal(ED.BANDS.good, 290);
  assert.equal(ED.BANDS.bad, -150);
  assert.equal(SA.PARKS_SAMPLE_ON, false);
  assert.equal(SA.HOTDOG_2780_SLOT.id, "WCD-2780");
  assert.equal(SA.HOTDOG_2780_SLOT.url, null);
  assert.equal(SA.HOTDOG_2780_SLOT.sha256, null);
  const pending = read("docs/pending-gabriel-decisions.md");
  for (const s of ["Invite-label stubs", "Dream Floor conflicts", "Scenes 43-45", "Alex shoulder"])
    assert.ok(pending.includes(s), `pending decision untouched: ${s}`);
  assert.match(read("src/game/build.ts"), /rc62-playtest14/);
  assert.match(read("README.md"), /Build tag: `rc62-playtest14`/);
  assert.match(read("docs/RELEASE_NOTES.md"), /Current build tag: `rc62-playtest14`/);
});
