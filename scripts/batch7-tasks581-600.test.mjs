// Batch 7 slice 5 tasks 581-600 (rc37): full-run simulation Acts I-X to
// an ending (happyPath pattern from batch5-tasks361-380), TRUE/Good/
// Neutral/Bad branches, Hold On / Let Go, SIGMA/LONER/LOSER reachability
// report, 25 epilogues/gallery, unused src/game files list-only,
// bundle/R2/audio catalog, manifest wired parity, pending/holds,
// gold-master gate composition. Plus bug581-600 pure-function tests
// (dungeon/city/city-map/neighborhoods/minimap/camera/endings/affinity/
// scenes/content/input/story-packs/settings/sleep/release-check).
// Story-batch6 slice 5 overlaps (legacy matrix, slot isolation, bundle
// hygiene, manifest, pending, holds, dec19/Anya/Riley, gate) are covered
// here or in batch7-tasks561-580 and deduped, not duplicated.
// Holds: gifts $25-$150 variety +5 affinity 1/woman/5days; thresholds
// TRUE all >= +320 / Good >= +290 / Bad <= -150; PARKS_SAMPLE_ON=false;
// WCD-2780 held unplaced url/sha null; pending Gabriel decisions
// untouched/undecided; no R2 upload (Alex shoulder pending); scenes
// 89/90 wired at approved GAP split; unwired 24/35/37; 25 GAP remain.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, dirname, normalize } from "node:path";
register("./ts-loader.mjs", import.meta.url);
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
globalThis.Audio = class { constructor() { this.volume = 1; this.loop = false; this.paused = true; } play() { return Promise.resolve(); } pause() {} };
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden: false, addEventListener() {}, documentElement: { style: {}, dataset: {} } };
const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts");
const SC = await import("../src/game/scenes.ts");
const EN = await import("../src/game/endings.ts");
const ED = await import("../src/game/endings.data.ts");
const AF = await import("../src/game/affinity.ts");
const DU = await import("../src/game/dungeon.ts");
const CITY = await import("../src/game/city.ts");
const CM = await import("../src/game/city-map.ts");
const NB = await import("../src/game/neighborhoods.ts");
const MM = await import("../src/game/minimap.ts");
const CAM = await import("../src/game/camera.ts");
const IN = await import("../src/game/input.ts");
const PK = await import("../src/game/story-packs.ts");
const SET = await import("../src/game/settings.ts");
const SLP = await import("../src/game/sleep.ts");
const G = await import("../src/game/gifts.ts");
const SA = await import("../src/game/storefront-assets.ts");
const AU = await import("../src/game/asset-url.ts");
const AUDIO = await import("../src/game/audio.ts");
const SH = await import("../src/game/shops.ts");
const RC = await import("./release-check.mjs");
const REACH = await import("./reachability-report.mjs");
const { BUILD_TAG } = await import("../src/game/build.ts");
const { useGame } = await import("../src/game/store.ts");
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const pad = (n) => String(n).padStart(3, "0");
const WOMEN = ["riley", "amber", "lily", "anya", "jess", "sarah", "olivia"];
const SLOTS = ["early", "morning", "afternoon", "evening", "night", "late"];
const SCENE_IDS = ["bronzeville", "basement", "store", "theater", "laundry", "cafe", "argyle", "track", "wells", "edgewater", "crossroads", "factory", "city", "train", "dungeon"];
const GAP = [102, 104, 106, 107, 108, 109, 111, 112, 117, 118, 119, 127, 151, 154, 161, 163, 164, 171, 172, 179, 183, 186, 188, 190, 209];
const mk = (flags = {}, aff = 0, extra = {}) => ({
  ...C.freshSave(), started: true, day: 6, slot: "afternoon",
  flags: { clock6: true, ...flags },
  affinity: Object.fromEntries(WOMEN.map((w) => [w, typeof aff === "object" ? (aff[w] ?? 0) : aff])),
  tally: { ...EN.emptyTally(), firstMet: [...WOMEN] },
  ...extra,
});
const resetStore = (save) => useGame.setState({
  save, mode: "play", node: null, popup: null, toast: null, postWheel: null,
  banner: null, log: [], logOpen: false, ending: null, results: null, panelReturn: null, phaseInputLocked: false,
});

// ---- full-run happyPath (pattern: scripts/batch5-tasks361-380.test.mjs) ----
const HOME = { 83: "amber", 93: "sarah", 134: "lily", 166: "jess" };
const SEQ = Array.from({ length: 216 - 78 + 1 }, (_, i) => 78 + i); // rc51 GAP-25 split: all wired
const triggerId = (n) => HOME[n] ? `${HOME[n]}-home` : `act${n <= 100 ? 3 : n <= 119 ? 4 : n <= 164 ? 5 : n <= 172 ? 6 : n <= 190 ? 7 : 8}-s${pad(n)}`;
const findTrigger = (n) => SCENE_IDS.flatMap((scene) => L.interacts(scene).filter((i) => i.id === triggerId(n)).map((i) => ({ scene, ...i })))[0];
const doneFlag = (n) => HOME[n] ? `${HOME[n]}_home_done` : `act${n <= 100 ? 3 : n <= 119 ? 4 : n <= 164 ? 5 : n <= 172 ? 6 : n <= 190 ? 7 : 8}_s${pad(n)}_done`;
function walkDialogue(branchLabel = null, stopScene = null) {
  const visited = [];
  let steps = 0;
  while (steps++ < 3000) {
    const st = useGame.getState();
    if (st.popup) {
      if (!st.popup.ready) { useGame.getState().clearToast(); continue; }
      const opt = st.popup.options.find((o) => o !== "leave") ?? st.popup.options[0];
      useGame.getState().popupChoose(opt); continue;
    }
    if (st.postWheel) { useGame.getState().advanceLine(); continue; }
    if (st.mode !== "dialogue" || !st.node) break;
    const gs = SC.grokScene(st.node);
    if (stopScene != null && visited.length && gs != null && gs !== stopScene) break;
    const line = C.resolveLine(st.node, st.save);
    assert.ok(line?.text, `line at ${st.node}`);
    visited.push(st.node);
    if (line.wheel) { useGame.getState().pickFlavor("empathetic"); continue; }
    if (line.choices?.length) {
      const pick = (branchLabel && line.choices.find((c) => c.label === branchLabel))
        ?? line.choices.find((c) => ["Continue", "Stay with it", "Help", "Take the piece", "Back up"].includes(c.label))
        ?? line.choices[0];
      useGame.getState().pickChoice(pick.label);
    } else useGame.getState().advanceLine();
  }
  assert.ok(steps < 3000, "dialogue walk terminates");
  return visited;
}
const ACT12_ENTRY = { 1: "computer", 2: "riley_date", 3: "lily_date", 4: "anya_gig", 5: "jess_room",
  6: "riley_wings", 7: "amber_date", 8: "lily_romcom", 9: "anya_lake", 10: "sarah_room",
  11: "riley_rooftop", 12: "amber_dinner", 13: "lily_visit", 14: "anya_art", 15: "jess_5k",
  16: "riley_wrigley", 17: "amber_testing", 18: "lily_lockout", 19: "lily_inside", 20: "anya_sound",
  21: "jess_hills", 22: "sarah_protest", 23: "riley_vip", 25: "jess_bootcamp", 26: "lily_sink",
  27: "sarah_reform", 28: "amber_pressure", 29: "anya_mic", 30: "olivia_call", 31: "riley_helipad",
  32: "riley_heli", 33: "riley_landing", 34: "riley_car", 36: "jess_hill", 38: "alexa_intro",
  42: "mirror_gate", 50: "amber_lookbook", 52: "anya_room", 57: "amber_failed", 60: "jess_door",
  64: "sarah_flyers", 65: "riley_home", 66: "lily_bench", 67: "olivia_criticism" };
for (let n = 39; n <= 77; n++) ACT12_ENTRY[n] ??= `act2_s${pad(n)}`;
function happyPath(branch) {
  mem.clear(); useGame.getState().newGame();
  assert.equal(useGame.getState().save.started, true, "581 New Game");
  const fresh = useGame.getState().save;
  assert.ok(!fresh.flags.act2_s077_done, "581 no act2_s077_done preset");
  // Same +340 ending-threshold setup the 361 walk used, so gate scenes
  // play their pass path; every flag below is earned by playing.
  useGame.setState({ save: { ...fresh, affinity: Object.fromEntries(WOMEN.map((w) => [w, 340])) } });
  const played12 = [];
  for (let n = 1; n <= 77; n++) {
    if ([24, 35, 37].includes(n)) {
      assert.equal(ACT12_ENTRY[n], undefined, `581 scene ${n} documented unwired, skipped`);
      continue;
    }
    const entry = ACT12_ENTRY[n];
    assert.ok(entry && C.LINES[entry], `581 scene ${n} entry ${entry}`);
    useGame.setState({ mode: "play", node: null, popup: null, postWheel: null, banner: null });
    useGame.getState().openTalk(entry);
    assert.equal(useGame.getState().mode, "dialogue", `581 scene ${n} opens (${entry}): ${useGame.getState().banner}`);
    const nodes = walkDialogue(null, n);
    assert.ok(nodes.includes(entry), `581 scene ${n} played ${entry}`);
    if (![1, 38, 42].includes(n))
      assert.ok(useGame.getState().save.flags[`${entry}_done`], `581 scene ${n} done flag`);
    played12.push(n);
  }
  let save = useGame.getState().save;
  assert.ok(save.flags.act2_s077_done, "581 Act II earned, not preset");
  save = { ...save, day: 6, slot: "afternoon",
    affinity: Object.fromEntries(WOMEN.map((w) => [w, Math.max(340, save.affinity[w])])) };
  const visitedScenes = [];
  for (const n of SEQ) {
    const hit = findTrigger(n);
    assert.ok(hit?.when(save), `582 scene ${n} trigger live`);
    resetStore({ ...save, scene: hit.scene });
    useGame.getState().openTalk(hit.node);
    walkDialogue();
    save = useGame.getState().save;
    assert.ok(save.flags[doneFlag(n)], `582 scene ${n} done`);
    visitedScenes.push(n);
  }
  resetStore({ ...save, scene: "basement" });
  useGame.getState().openTalk("act9_s217");
  const nodes = walkDialogue(branch);
  save = useGame.getState().save;
  return { save, played12, visitedScenes, nodes, ending: useGame.getState().ending };
}

// ---------- 581-584: full run Acts I-X, TRUE ending ----------
test("581-584 full run newGame Acts I-X (89/90 played, 24/35/37 skipped) Let her go = TRUE canon finale", () => {
  const { save, played12, visitedScenes, ending } = happyPath("Let her go");
  assert.deepEqual(played12, Array.from({ length: 77 }, (_, i) => i + 1).filter((n) => ![24, 35, 37].includes(n)),
    "581 wired Acts I-II scenes played in order");
  assert.deepEqual(visitedScenes, SEQ, "582 Acts III-VIII played scene path");
  assert.ok(visitedScenes.includes(89) && visitedScenes.includes(90), "582 scenes 89/90 played");
  assert.ok(save.flags.act3_s089_done && save.flags.act3_s090_done, "582 89/90 done flags");
  assert.ok(save.flags.act10_s293_done, "583 finale scene 293 done");
  assert.ok(ending, "583 ending card shown");
  assert.equal(ending.ending25, "TRUE", "584 all >= +320 + Let her go = TRUE");
  assert.equal(save.flags.ending_seen_TRUE, true, "583 TRUE marked seen");
  assert.deepEqual(ending.epilogue.map((s) => s.scene), [288, 289, 290, 291, 292, 293],
    "584 canon finale prose path 288-293");
  for (const part of ending.epilogue) assert.ok(part.lines.length && part.lines.every((l) => l.length > 0),
    `584 finale scene ${part.scene} lines non-empty`);
  assert.equal(ED.TRUE_RULE.minAffinityAll, 320, "584 TRUE threshold kept");
  assert.ok(WOMEN.every((w) => save.affinity[w] >= 320), "584 every woman at/above TRUE line");
});

// ---------- 585-586: Good / Neutral / Bad ----------
test("585-586 Good >= +290, Neutral between bands, Bad <= -150 (thresholds unchanged)", () => {
  assert.deepEqual({ ...ED.BANDS }, { good: 290, bad: -150 });
  const cases = [
    ["good", { riley: 290 }, "riley-good", "good"],
    ["good above", { riley: 319 }, "riley-good", "good"],
    ["neutral top", { riley: 289 }, "riley-neutral", "neutral"],
    ["neutral", { riley: 100 }, "riley-neutral", "neutral"],
    ["neutral bottom", { riley: -149, amber: -200, lily: -200, anya: -200, jess: -200, sarah: -200, olivia: -200 }, "riley-neutral", "neutral"],
    ["bad", { riley: -150, amber: -200, lily: -200, anya: -200, jess: -200, sarah: -200, olivia: -200 }, "riley-bad", "bad"],
  ];
  for (const [name, aff, id, bandName] of cases) {
    const save = mk({ ALEXA_SACRIFICED: true, ALEXA_CHOICE_LET_GO: true }, aff);
    const result = EN.selectEnding(save);
    assert.equal(result.ending25, id, `${name} -> ${id}`);
    assert.equal(result.band, bandName, `${name} band`);
    const card = EN.endingCard(result, save);
    assert.equal(card.gap, null, `${name} card has epilogue`);
    assert.equal(card.epilogue[0].lines[0], EN.EPILOGUES[id], `${name} epilogue prose`);
  }
  // One woman below +320 blocks TRUE even when the rest clear it.
  const nearTrue = mk({ ALEXA_SACRIFICED: true }, 340, {});
  nearTrue.affinity.olivia = 319;
  assert.notEqual(EN.selectEnding(nearTrue).ending25, "TRUE", "TRUE needs ALL >= +320");
  assert.equal(EN.trueQualifies(nearTrue), false);
  assert.equal(EN.trueQualifies(mk({ ALEXA_SACRIFICED: true }, 320)), true, "exactly +320 qualifies");
});

// ---------- 587: Hold On / Let Go ----------
test("587 Hold On full run + toll once + journal wipe; Let Go unit branch", () => {
  const { save, nodes, ending } = happyPath("Hold on");
  for (const id of ["act9_hold_on_1", "act9_hold_on_2", "act9_hold_on_3", "act9_hold_on_4", "act9_hold_on_5"])
    assert.ok(nodes.includes(id), `587 ${id} visited`);
  assert.ok(!nodes.includes("act9_s255"), "587 scene 255 skipped on Hold on");
  assert.ok(save.flags.act9_s255_skipped && save.flags.act9_hold_on_done);
  assert.ok(save.flags.TRUE_LOCKED && save.flags.ALEXA_EMBER, "587 TRUE locked, ember kept");
  assert.ok(ending && ending.validEndNotLoss, "587 Hold on is a valid end, not a loss");
  assert.notEqual(ending.ending25, "TRUE", "587 Hold on never TRUE");
  // Toll + journal wipe as a pure rule: applied once, XP/stones kept.
  const before = mk({}, { riley: 340, amber: 100, lily: 0, anya: -50, jess: 10, sarah: 200, olivia: 1 },
    { xp: 999, dreamStones: 7, journal: [{ id: "j1", title: "T", body: "B" }] });
  const held = EN.refuseAlexa(before);
  assert.equal(held.affinity.riley, 289, "toll trunc(340 x 0.85)");
  assert.equal(held.affinity.amber, 85);
  assert.equal(held.affinity.lily, 0);
  assert.equal(held.affinity.anya, -50, "negative affinity untouched by toll");
  assert.deepEqual(held.journal, [], "journal wiped on Hold on");
  assert.equal(held.xp, 999, "XP kept");
  assert.equal(held.dreamStones, 7, "Dreamstones kept");
  assert.ok(held.flags.DEATH_TOLL_TAKEN && held.flags.TRUE_LOCKED && held.flags.ALEXA_CHOICE_HOLD);
  assert.ok(!held.flags.COSMIC_REWARD_GRANTED, "no cosmic reward on Hold on");
  assert.equal(EN.refuseAlexa(held), held, "second Hold on is a no-op: toll applies once");
  assert.equal(EN.tollAffinity(340), 289);
  // Let Go / Let Her Go: sacrifice flags, idempotent, only path to TRUE.
  const letGo = EN.sacrificeAlexa(mk({}, 340));
  assert.ok(letGo.flags.ALEXA_SACRIFICED && letGo.flags.ALEXA_CHOICE_LET_GO);
  assert.equal(EN.sacrificeAlexa(letGo), letGo, "Let Go idempotent");
  assert.equal(EN.alexaChoice(letGo), "let-go");
  assert.equal(EN.alexaChoice(held), "hold");
  assert.equal(EN.selectEnding(letGo).ending25, "TRUE");
});

// ---------- 588: SIGMA / LONER / LOSER reachability report ----------
test("588 SIGMA/LONER/LOSER reachability reported, pending rules unchanged", () => {
  assert.deepEqual(ED.SPECIAL_RULES.sigma, { minMoney: 300_000, maxAnyAffinity: 250 });
  assert.deepEqual(ED.SPECIAL_RULES.loner, { minDreamDayShare: 0.5, minNoShowsOrLeaves: 10 });
  assert.equal(ED.SPECIAL_RULES.loser.dayReached, 365);
  const sigma = mk({}, 0, { money: 300_000 });
  assert.equal(EN.selectEnding(sigma).ending25, "SIGMA", "selector can pick SIGMA at $300k");
  assert.equal(EN.sigmaQualifies(mk({}, 250), EN.statsFromSave(sigma)), false, "a woman at +250 blocks SIGMA");
  const loner = mk({}, 0, { tally: { ...EN.emptyTally(), firstMet: [...WOMEN], leaves: 10 } });
  assert.equal(EN.selectEnding(loner).ending25, "LONER", "10 leaves = LONER");
  const loser = mk({}, 0, { day: 365 });
  assert.equal(EN.selectEnding(loser).ending25, "LOSER", "day 365 nothing built = LOSER");
  assert.notEqual(EN.selectEnding(mk({}, 0, { day: 364 })).ending25, "LOSER", "day 364 is not LOSER yet");
  // Reachability report: SIGMA reachable since rc51 work-level job
  // scaling (sim in scripts/sigma-gap25.test.mjs), LOSER skippable clause
  // listed; LONER has no reachability gap.
  const reach = EN.unreachable();
  assert.equal(reach.SIGMA, undefined, "SIGMA reachable in this build (rc51)");
  assert.match(reach.LOSER, /can count/, "LOSER skippable-scene clause reported");
  assert.equal(reach.LONER, undefined, "LONER reachable, no gap reported");
  assert.equal(reach.TRUE, undefined, "TRUE choice scenes wired, no gap reported");
});

// ---------- 589: 25 epilogues / gallery ----------
test("589 25 epilogues non-empty, gallery lock order unchanged", () => {
  assert.equal(ED.ENDINGS_25.length, 25);
  assert.deepEqual(ED.ENDINGS_25.map((r) => r.id), [
    "TRUE", "SIGMA", "LONER", "LOSER",
    ...WOMEN.flatMap((w) => [`${w}-good`, `${w}-neutral`, `${w}-bad`]),
  ], "gallery order: TRUE/SIGMA/LONER/LOSER then per-woman good/neutral/bad");
  assert.equal(Object.keys(EN.EPILOGUES).length, 24, "24 short epilogues; TRUE keeps canon finale");
  for (const row of ED.ENDINGS_25) {
    assert.ok(row.label.length > 0 && row.requirement.length > 0, `${row.id} label/requirement`);
    if (row.id === "TRUE") assert.equal(row.epilogue, "canon-finale");
    else {
      assert.ok(EN.EPILOGUES[row.id]?.length > 80, `${row.id} epilogue non-empty`);
      const card = EN.endingCard(
        { id: row.kind === "perWoman" ? "PER_WOMAN" : row.id, ending25: row.id, woman: row.woman, band: row.band, refused: false },
        mk({}, 0));
      assert.equal(card.gap, null, `${row.id} card gap null`);
      assert.equal(card.epilogue[0].lines[0], EN.EPILOGUES[row.id]);
    }
  }
  const finale = SC.finaleProse();
  assert.deepEqual(finale.map((s) => s.scene), [288, 289, 290, 291, 292, 293]);
  assert.ok(finale.every((s) => s.lines.length > 0), "TRUE canon finale lines present");
  const catalog = EN.endingCatalog(mk({ ending_seen_TRUE: true }, 340));
  assert.deepEqual(catalog.map((r) => r.id), ED.ENDINGS_25.map((r) => r.id), "catalog order = gallery order");
  assert.equal(catalog[0].reached, true, "seen ending unlocked in gallery");
  assert.equal(catalog.filter((r) => r.projected).length, 1, "exactly one projected ending");
});

// ---------- 590: unused src/game files, list only ----------
test("590 unused src/game files listed only (shops.ts pure/unwired), nothing deleted", () => {
  const root = new URL("../", import.meta.url).pathname;
  const walk = (d) => readdirSync(join(root, d), { withFileTypes: true })
    .flatMap((e) => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
  const srcFiles = walk("src").filter((f) => /\.(ts|tsx)$/.test(f));
  const gameFiles = readdirSync(join(root, "src/game")).filter((f) => /\.(ts|tsx)$/.test(f));
  const imported = new Set();
  for (const f of srcFiles) {
    for (const m of read(f).matchAll(/(?:from\s+|import\s*\(\s*)["']([^"']+)["']/g)) {
      let target = null;
      if (m[1].startsWith("@/game/")) target = "src/game/" + m[1].slice(7);
      else if (m[1].startsWith(".")) target = normalize(join(dirname(f), m[1]));
      else continue;
      for (const ext of [".ts", ".tsx", ""]) {
        const cand = target + ext;
        if (cand.startsWith("src/game/") && existsSync(join(root, cand)))
          imported.add(cand.slice("src/game/".length));
      }
    }
  }
  const unused = gameFiles.filter((g) => !imported.has(g)).sort();
  assert.deepEqual(unused, ["shops.ts"], "only shops.ts is unimported (pure buy/sell/equip, unwired by approval)");
  assert.ok(existsSync(join(root, "src/game/shops.ts")), "listed, not deleted");
  assert.equal(typeof SH.buyGear, "function");
  assert.equal(typeof SH.sellGear, "function");
  assert.equal(typeof SH.equipGear, "function");
});

// ---------- 592-593: bundle / R2 / audio catalog ----------
test("592-593 bundle under 10MB 0 GLB/audio when built, only catalogued R2 base, audio 6+103", () => {
  assert.equal(RC.BUNDLE_BUDGET_BYTES, 10_000_000);
  for (const d of [".output", "dist"]) {
    const st = RC.outputStats(d);
    if (st.exists) {
      assert.ok(st.bytes < 10_000_000, `${d} ${st.bytes} bytes < 10 MB`);
      assert.equal(st.glbs, 0, `${d} 0 GLBs`);
      assert.equal(st.mp3s + st.wavs + st.oggs, 0, `${d} 0 mp3/wav/ogg`);
      assert.ok(RC.withinBundleBudget(st), `${d} within bundle budget`);
    }
  }
  assert.equal(RC.withinBundleBudget(RC.outputStats(".output-does-not-exist")), false,
    "absent output is not silently in budget");
  assert.equal(AU.R2_ASSET_BASE, "https://pub-a669fd60237044f5adcf7d75c30f8eb2.r2.dev");
  const hostsIn = (dir) => {
    const hosts = new Set();
    if (!existsSync(new URL("../" + dir, import.meta.url))) return hosts;
    for (const f of readdirSync(new URL("../" + dir, import.meta.url), { recursive: true })) {
      const rel = String(f);
      if (!/\.(js|mjs|html)$/.test(rel)) continue;
      const p = new URL(`../${dir}/` + rel, import.meta.url);
      if (!statSync(p).isFile()) continue;
      for (const m of readFileSync(p, "utf8").matchAll(/https:\/\/[a-z0-9.-]*r2\.dev/g)) hosts.add(m[0]);
    }
    return hosts;
  };
  for (const d of ["dist", ".output"]) {
    const hosts = hostsIn(d);
    if (hosts.size) assert.deepEqual([...hosts], [AU.R2_ASSET_BASE], `${d} only catalogued R2 base`);
  }
  // Audio catalog: 6 BGM + 103 SFX = 109 online HEAD checks (publish-smoke).
  assert.equal(Object.keys(AUDIO.BGM_TRACKS).length, 6, "6 BGM");
  assert.equal(AUDIO.SFX_IDS.length, 103, "103 SFX");
  assert.equal(new Set(AUDIO.SFX_IDS).size, 103, "SFX ids unique");
  for (const path of Object.values(AUDIO.BGM_TRACKS)) assert.match(path, /^\/audio\/bgm\/[a-z0-9-]+\.mp3$/);
  const smoke = read("scripts/publish-smoke.mjs");
  assert.match(smoke, /WCD_SMOKE_ONLINE/, "online smoke is opt-in, no upload");
  assert.match(smoke, /HEAD/, "online smoke HEAD-checks the 109 audio URLs");
});

// ---------- 594: manifest parity ----------
test("594 act3-8 manifest Wired column matches GROK_SCENES incl 89/90; no GAP remain (rc51)", () => {
  const rows = [...read("docs/act3-8-manifest.md").matchAll(/^\| (\d+) \| .*? \| (yes|no) \| (yes|no) \|/gm)]
    .map((m) => [Number(m[1]), m[3]]);
  assert.equal(rows.length, 139, "scenes 78-216");
  const wired = new Set(Object.values(SC.GROK_SCENES));
  for (const [n, w] of rows) assert.equal(w === "yes", wired.has(n), `scene ${n} Wired=${w} vs GROK_SCENES`);
  assert.deepEqual(rows.filter(([, w]) => w === "no").map(([n]) => n), [], "no unwired rows in 78-216 (rc51 split)");
  assert.equal(rows.find(([n]) => n === 89)[1], "yes", "scene 89 wired");
  assert.equal(rows.find(([n]) => n === 90)[1], "yes", "scene 90 wired");
  assert.deepEqual(REACH.GAP_SCENES, [], "no GAP scenes remain (rc51)");
  assert.deepEqual(REACH.UNWIRED_SCENES, [24, 35, 37], "documented unwired unchanged");
});

// ---------- 595-596: pending + holds + gifts ----------
test("595-596 pending decisions undecided, PARKS/WCD-2780 held, gifts approved rules", () => {
  const pending = read("docs/pending-gabriel-decisions.md");
  for (const s of ["Invite-label stubs", "Dream Floor conflicts", "Scenes 43-45", "T2 armor",
    "Task 91 SFX swaps", "Parents' house", "Alex shoulder", "Decided 2026-12-26"])
    assert.ok(pending.includes(s), `pending doc still lists: ${s}`);
  assert.equal(SA.PARKS_SAMPLE_ON, false, "PARKS_SAMPLE_ON stays false");
  assert.equal(SA.HOTDOG_2780_SLOT.url, null, "WCD-2780 held unplaced, url null");
  assert.equal(SA.HOTDOG_2780_SLOT.sha256, null, "WCD-2780 held unplaced, sha null");
  assert.equal(G.GIFTS.length, 16, "16-gift variety catalogue");
  for (const g of G.GIFTS) assert.ok(g.price >= 25 && g.price <= 150, `${g.id} $${g.price} in $25-$150`);
  assert.ok(new Set(G.GIFTS.map((g) => g.price)).size >= 8, "price variety");
  assert.equal(G.GIFT_AFFINITY, 5, "+5 affinity per gift");
  assert.equal(G.GIFT_COOLDOWN_DAYS, 5, "1 per woman per 5 days");
});

// ---------- 597-600: tag, docs, gate composition ----------
test("597-600 BUILD_TAG/README/release notes agree rc38; gold-master gate composition", () => {
  assert.equal(BUILD_TAG, "rc51-sigma-gap25");
  assert.match(read("README.md"), /Build tag: `rc51-sigma-gap25`/);
  assert.match(read("docs/RELEASE_NOTES.md"), /Current build tag: `rc51-sigma-gap25`/);
  assert.match(read("docs/RELEASE_NOTES.md"), /581-600/);
  assert.match(read("docs/batch2-release-notes.md"), /tasks 581–600 \(rc37-tasks581-600\)/);
  const names = RC.RELEASE_STEPS.map((s) => s.name);
  assert.deepEqual(names, ["typecheck", "check:auth", "npm test", "build (cloudflare_pages)",
    "publish smoke", "Anya BT", "Riley BT", "lock regression"], "599 gate steps in order");
  assert.ok(existsSync(new URL("../docs/story-packs/anya_pre52_v3_3/tests/anya_pre52_bt.test.mjs", import.meta.url)), "598 Anya BT present");
  assert.ok(existsSync(new URL("../docs/story-packs/riley_pre65_v3/tests/riley_pre65_bt.test.mjs", import.meta.url)), "598 Riley BT present");
  assert.ok(existsSync(new URL("./dec19-locks.test.mjs", import.meta.url)), "598 dec19 locks present");
  assert.ok(read("README.md").includes("WCD_SMOKE_ONLINE=1"), "599 online smoke documented");
});

// ---------- bug581: foeInFront / disarmedStats ----------
test("bug581 foeInFront range limits + wall blocks; disarmedStats never negative", () => {
  const run = { ...DU.emptyRun("factory", "none", 6), x: 5, z: 5, facing: 0 };
  const floor = Array.from({ length: 12 }, () => Array(12).fill(true));
  const map = { w: 12, h: 12, floor, entry: { x: 5, z: 5 },
    ents: [{ id: "e1", kind: "enemy", x: 5, z: 2, enemyId: "dng:factory:1:gearling:0" }] };
  assert.equal(DU.foeInFront(run, map, 0), null, "range 0 sees nothing");
  assert.equal(DU.foeInFront(run, map, 2), null, "foe 3 tiles ahead out of range 2");
  assert.equal(DU.foeInFront(run, map, 3)?.id, "e1", "foe at exact range 3");
  const walled = { ...map, floor: floor.map((row, z) => row.map((v, x) => !(x === 5 && z === 4))) };
  assert.equal(DU.foeInFront(run, walled, 5), null, "wall between blocks foeInFront");
  const cleared = { ...run, cleared: ["e1"] };
  assert.equal(DU.foeInFront(cleared, map, 5), null, "cleared foe is not in front");
  const stats = { atk: 10, def: 5, intAtk: 8, willpower: 6, hit: 10, spd: 5, mov: 3, range: 3, element: "body" };
  const dis = DU.disarmedStats(stats, "spear");
  assert.ok(dis.atk < stats.atk && dis.range === 1, "spear bonus off, range back to 1");
  const weak = DU.disarmedStats({ atk: 1, def: 0, intAtk: 0, willpower: 0, hit: 1, spd: 0, mov: 1, range: 2, element: "body" }, "spear");
  for (const k of ["atk", "def", "intAtk", "willpower", "spd"]) assert.ok(weak[k] >= 0, `disarmed ${k} never negative`);
  assert.ok(weak.hit >= 1 && weak.mov >= 1, "hit/mov keep floor of 1");
  assert.equal(DU.disarmedStats(stats, "no-such-weapon"), stats, "unknown weapon: stats unchanged");
  assert.equal(DU.disarmedStats(stats, null), stats);
});

// ---------- bug582: markNightmareDown / onDreamWin ----------
test("bug582 markNightmareDown/onDreamWin idempotent flags, no affinity side effects", () => {
  assert.deepEqual(DU.markNightmareDown({}, "bogus"), {}, "unknown nightmare form ignored");
  let flags = {};
  for (const id of DU.NIGHTMARE_FORMS) flags = DU.markNightmareDown(flags, id);
  assert.equal(flags.alex_late, true, "all seven down sets alex_late");
  assert.deepEqual(DU.markNightmareDown(flags, DU.NIGHTMARE_FORMS[0]), flags, "marking again idempotent");
  const save = mk({}, { riley: 50 });
  assert.equal(DU.onDreamWin(save, "x"), save, "no dream run: save unchanged");
  const run = DU.emptyRun("factory", "none", 6);
  const map = DU.floorOf(run, save);
  const foe = map.ents.find((e) => e.kind === "enemy" || e.kind === "boss");
  assert.ok(foe?.enemyId, "factory floor has a foe");
  const inRun = { ...save, dreamRun: run };
  const won = DU.onDreamWin(inRun, foe.enemyId);
  assert.deepEqual(won.affinity, inRun.affinity, "dream win has no affinity side effect");
  assert.ok(won.dreamRun.cleared.includes(foe.id), "foe cleared");
  const wonTwice = DU.onDreamWin(won, foe.enemyId);
  assert.deepEqual(wonTwice.dreamRun.cleared, won.dreamRun.cleared, "second win does not duplicate cleared");
  assert.deepEqual(wonTwice.affinity, inRun.affinity);
});

// ---------- bug583: threatChip / stepBanner ----------
test("bug583 threatChip null cases + banner text has no undefined", () => {
  assert.equal(DU.threatChip({}), null, "no threat = null");
  assert.equal(DU.threatChip({ threat: { who: "A", where: "behind", ranged: false, at: 1 }, pressNo: 2 }), null,
    "stale threat from an earlier press = null");
  assert.equal(DU.threatChip({ threat: { who: "A", where: "ahead", ranged: false, at: 2 }, pressNo: 2 }), null,
    "foe ahead is on screen, no chip");
  const chip = DU.threatChip({ threat: { who: "Gearling", where: "behind", ranged: true, at: 2 }, pressNo: 2 });
  assert.equal(chip, "Gearling · behind · at range");
  assert.ok(!chip.includes("undefined"));
  assert.equal(DU.stepBanner({}), null);
  assert.equal(DU.stepBanner({ banner: null }), null);
  assert.equal(DU.stepBanner({ banner: "Wall." }), "Wall.");
});

// ---------- bug584-585: city cars / wards ----------
test("bug584-585 carsAt finite over time, hitCar symmetric, wardById resolves + fallback", () => {
  for (const t of [0, 1, 60, 3600, 86400]) {
    const cars = CITY.carsAt(t, 0, 0);
    assert.equal(cars.length, CITY.CAR_COUNT, `cars at t=${t}`);
    for (const car of cars) assert.ok(Number.isFinite(car.x) && Number.isFinite(car.z) && Number.isFinite(car.yaw),
      `finite car position t=${t}`);
  }
  const cars = [{ x: 3, z: 4, yaw: 0, id: 0 }];
  assert.equal(CITY.hitCar(3, 4, cars), true, "standing on a car hits");
  assert.equal(CITY.hitCar(30, 40, cars), false, "far away misses");
  // Symmetric: swapping player/car positions keeps the verdict.
  assert.equal(CITY.hitCar(3.5, 4, cars), CITY.hitCar(3, 4, [{ x: 3.5, z: 4, yaw: 0, id: 0 }]));
  assert.equal(CITY.hitCar(0, 0, []), false, "no cars, no hit");
  for (const ward of CITY.WARDS) assert.equal(CITY.wardById(ward.id), ward, `ward ${ward.id} resolves`);
  assert.equal(CITY.wardById("no-such-ward"), CITY.WARDS[0], "unknown ward falls back to first ward");
});

// ---------- bug586: city-map ----------
test("bug586 nearestHoodAt/collectorHoodAt cutoffs, districtCard, walkedSet fresh save", () => {
  const hood = NB.HOODS[0];
  assert.equal(CM.nearestHoodAt(hood.x, hood.z)?.id, hood.id, "exact hood position resolves");
  assert.equal(CM.nearestHoodAt(hood.x + 1000, hood.z + 1000), null, "past maxDist = null");
  assert.equal(CM.nearestHoodAt(hood.x + 10, hood.z, 5), null, "custom maxDist respected");
  assert.equal(CM.collectorHoodAt(hood.x, hood.z)?.id, hood.id, "collector radius resolves at hood");
  assert.equal(CM.collectorHoodAt(hood.x + 1000, hood.z), null, "collector cutoff = null far away");
  for (const d of NB.NINE) assert.equal(CM.districtCard(d.id).id, d.id, `districtCard ${d.id}`);
  assert.deepEqual([...CM.walkedSet(C.freshSave())], ["south-0"], "fresh save walked set is Bronzeville only");
  assert.deepEqual([...CM.walkedSet(mk({}, 0, { walkedCollectors: ["south-0", "north-0"] }))], ["south-0", "north-0"]);
});

// ---------- bug587-588: neighborhoods ----------
test("bug587-588 hoodById/hoodsIn/isDreamScene, openJobs/quests/jobEffects/taxiBump", () => {
  for (const hood of NB.HOODS) assert.equal(NB.hoodById(hood.id), hood, `hood ${hood.id} resolves`);
  assert.equal(NB.hoodById("no-such-hood"), undefined, "unknown hood undefined");
  let total = 0;
  for (const d of NB.NINE) {
    const hoods = NB.hoodsIn(d.id);
    assert.ok(hoods.length > 0 && hoods.every((h) => h.district === d.id), `hoodsIn ${d.id}`);
    total += hoods.length;
  }
  assert.equal(total, NB.HOODS.length, "every hood in exactly one district");
  for (const s of ["crossroads", "factory", "dungeon"]) assert.equal(NB.isDreamScene(s), true, `${s} is a dream scene`);
  for (const s of ["bronzeville", "basement", "city", "train"]) assert.equal(NB.isDreamScene(s), false, `${s} is not`);
  const save = mk({}, 0, { slot: "afternoon" });
  const jobs = NB.openJobs(save);
  assert.ok(jobs.length > 0 && jobs.every((j) => j.slots.includes("afternoon")), "open jobs match the slot");
  const doneJob = { ...save, flags: { ...save.flags, [`job_${jobs[0].district}_${save.day}`]: true } };
  assert.ok(!NB.openJobs(doneJob).some((j) => j.district === jobs[0].district), "job done today closes");
  const quests = NB.openDistrictQuests(save);
  assert.equal(quests.length, NB.DISTRICT_QUESTS.length, "all quests open on a fresh save");
  const questDone = { ...save, flags: { ...save.flags, [quests[0].id]: true } };
  assert.ok(!NB.openDistrictQuests(questDone).some((q) => q.id === quests[0].id), "taken quest closes");
  for (const job of NB.DISTRICT_JOBS) {
    const effects = NB.jobEffects(job, 6);
    const money = effects.find((e) => e.op === "money");
    const energy = effects.find((e) => e.op === "energy");
    assert.ok(Number.isFinite(money.n) && money.n > 0, `${job.title} pay finite`);
    assert.ok(Number.isFinite(energy.n) && energy.n < 0, `${job.title} energy cost finite`);
  }
  // 2026-12-27 transport tiers: Uber arrival bump only at a luxury/status
  // woman's block (Olivia/Amber/Sarah), only her, once per day. No hood = none.
  const none = NB.taxiBump(save);
  assert.equal(none.note, null, "no destination, no bump");
  assert.deepEqual(none.affinity, save.affinity);
  const amberHood = NB.HOODS.find((h) => h.who === "amber");
  const bumped = NB.taxiBump(save, amberHood);
  assert.ok(bumped.affinity.amber > save.affinity.amber, "Uber arrival moves Amber");
  assert.equal(bumped.affinity.olivia, save.affinity.olivia, "only the destination woman moves");
  assert.ok(bumped.note && !bumped.note.includes("undefined"));
  const bumpedTwice = NB.taxiBump({ ...save, affinity: bumped.affinity, flags: bumped.flags, freeAffinity: bumped.freeAffinity }, amberHood);
  assert.equal(bumpedTwice.note, null, "same-day Uber bump does not repeat");
  assert.deepEqual(bumpedTwice.affinity, bumped.affinity);
});

// ---------- bug589: minimap ----------
test("bug589 floorBounds encloses walkable tiles, OOB tiles are walls, tileIndex", () => {
  const run = DU.emptyRun("factory", "none", 6);
  const map = DU.floorOf(run, mk({}, 0));
  const b = MM.floorBounds(map);
  assert.ok(b.x0 >= 0 && b.z0 >= 0 && b.x0 + b.w <= map.w && b.z0 + b.h <= map.h, "bounds inside the grid");
  for (let z = 0; z < map.h; z++) for (let x = 0; x < map.w; x++)
    if (map.floor[z][x])
      assert.ok(x >= b.x0 && x < b.x0 + b.w && z >= b.z0 && z < b.z0 + b.h, `walkable ${x},${z} enclosed`);
  assert.equal(MM.isWallTile(map, -1, 0), true, "out of bounds counts as wall");
  assert.equal(MM.isWallTile(map, map.w, 0), true);
  assert.equal(MM.isWallTile(map, 0, -1), true);
  assert.equal(MM.isWallTile(map, 0, map.h), true);
  assert.equal(MM.isWallTile(map, run.x, run.z), false, "entry floor tile is not a wall");
  assert.equal(MM.tileIndex(map, 2, 3), 3 * map.w + 2);
  assert.equal(MM.tileIndex(map, 0, 0), 0);
});

// ---------- bug590: camera ----------
test("bug590 rigCamera/talkCamera finite for every scene, boom never below MIN_BOOM", () => {
  assert.equal(CAM.MIN_BOOM, 1.2);
  for (const scene of SCENE_IDS) {
    for (const talking of [true, false]) {
      const rig = CAM.rigCamera(scene, talking, 1, 2, { x: 0, z: 0 });
      assert.ok(rig === null || (Number.isFinite(rig.x) && Number.isFinite(rig.z)), `${scene} rig finite`);
    }
    const talk = CAM.talkCamera(scene, 1, 2, { x: 0, z: 0 });
    assert.ok(Number.isFinite(talk.x) && Number.isFinite(talk.z), `${scene} talk finite`);
  }
  for (const height of [1.2, 2.5, 3.6, 9.4])
    for (const boom of [0, 0.5, 1.2, 5, 10])
      assert.ok(CAM.boomHeight(height, boom, 10) >= 1.2, `boomHeight(${height},${boom}) >= MIN_BOOM`);
  assert.ok(Number.isFinite(CAM.boomHeight(3, 0, 10)));
});

// ---------- bug591-592: endings counters/checks ----------
test("bug591-592 countNoShow/countLeave/attendScene once + reload; endingChecks why + bands", () => {
  let t = EN.emptyTally();
  t = EN.countNoShow(t, 6);
  assert.equal(t.noShows, 1);
  assert.equal(t.today.skipped, true);
  t = EN.countNoShow(t, 6);
  assert.equal(t.noShows, 2, "each counted no-show increments once");
  assert.equal(EN.countNoShow(t, 6, 0), t, "zero no-shows is a no-op");
  t = EN.countLeave(t, 6);
  assert.equal(t.leaves, 1);
  const reloaded = L.normalizeSave(mk({}, 0, { tally: t }));
  assert.equal(reloaded.tally.noShows, 2, "counters survive reload");
  assert.equal(reloaded.tally.leaves, 1);
  const attended = EN.attendScene(mk({}, 0, { tally: EN.emptyTally() }), 52, ["anya"]);
  assert.deepEqual(attended.tally.skippableAttended, [52], "skippable scene attended recorded");
  assert.deepEqual(attended.tally.firstMet, ["anya"]);
  assert.equal(EN.attendScene(attended, 52, ["anya"]), attended, "attending again is a no-op");
  const mandatory = EN.attendScene(mk({}, 0, { tally: EN.emptyTally() }), 31, ["riley"]);
  assert.deepEqual(mandatory.tally.skippableAttended, [], "mandatory scene never counts as skippable");
  const checks = EN.endingChecks(mk({}, 0));
  assert.deepEqual(checks.map((c) => c.id), ["TRUE", "SIGMA", "LONER", "LOSER", "PER_WOMAN"]);
  for (const c of checks) assert.ok(c.why.length > 0 && !c.why.includes("undefined"), `${c.id} why non-empty`);
  assert.match(checks[0].why, /\+320/, "TRUE check names +320");
  assert.equal(ED.TRUE_RULE.minAffinityAll, 320);
  assert.deepEqual({ ...ED.BANDS }, { good: 290, bad: -150 }, "approved bands unchanged");
});

// ---------- bug593: affinity ----------
test("bug593 breakdown value/band/gates, freeGain cap, migrateAffinity idempotent", () => {
  for (const value of [-200, -150, 0, 100, 290, 340]) {
    const b = AF.breakdown(mk({}, { riley: value }), "riley");
    assert.equal(b.value, value, "breakdown value = stored affinity");
    assert.equal(b.band, AF.band(value));
    assert.equal(b.toTrue, Math.max(0, 320 - value));
    assert.equal(b.gates.length, 3, "second-date/home/repair gates listed");
    for (const gate of b.gates) assert.ok(gate.need >= 0 && typeof gate.pass === "boolean");
  }
  const gain = AF.freeGain({ day: 6 }, "riley", 5);
  assert.ok(gain.n >= 0 && gain.n <= 5, "free gain capped");
  const gain2 = AF.freeGain({ day: 6, freeAffinity: gain.freeAffinity }, "riley", 5);
  assert.equal(gain.n + gain2.n, gain.n, "daily free cap: second gain adds nothing");
  assert.equal(AF.freeGain({ day: 6 }, "riley", -3).n, -3, "losses pass through freeGain");
  for (const v of [-999, -20, 0, 50, 100, 999, "x", null, NaN]) {
    const once = AF.migrateAffinity("riley", v);
    assert.ok(Number.isFinite(once) && once >= -500 && once <= 500, `migrate ${String(v)} in range`);
    assert.equal(AF.migrateAffinity("riley", once), once, `migrate ${String(v)} idempotent`);
  }
});

// ---------- bug594: scenes mandatory/skippable ----------
test("bug594 mandatory Riley 31-33 never skippable; mandatory/skippable disjoint", () => {
  for (const n of [31, 32, 33]) {
    assert.equal(SC.isMandatory(n), true, `scene ${n} mandatory`);
    assert.equal(SC.isSkippable(n), false, `scene ${n} never skippable`);
  }
  const mandatory = new Set(SC.MANDATORY_SCENES);
  assert.ok(SC.SKIPPABLE_SCENES.every((n) => !mandatory.has(n)), "sets disjoint");
  assert.equal(SC.MANDATORY_SCENES.length + SC.SKIPPABLE_SCENES.length, 293, "every scene classified once");
  assert.equal(SC.isMandatory(0), false, "unknown scene not mandatory");
  assert.equal(SC.isSkippable(0), false, "unknown scene not skippable");
  assert.equal(SC.isMandatory(999), false);
  assert.equal(SC.isSkippable(999), false);
});

// ---------- bug595: content lines ----------
test("bug595 weatherLine/bondLabel/scheduleBeat/phaseLine non-empty all days/slots/women", () => {
  for (let day = 1; day <= 14; day++)
    for (const slot of SLOTS) {
      const line = C.weatherLine(day, slot);
      assert.ok(line.length > 0 && !line.includes("undefined"), `weather day ${day} ${slot}`);
    }
  assert.equal(C.bondLabel(290), "Good");
  assert.equal(C.bondLabel(289), "Neutral");
  assert.equal(C.bondLabel(-150), "Bad");
  assert.equal(C.bondLabel(-149), "Neutral");
  for (const who of WOMEN)
    for (const slot of SLOTS)
      for (const day of [1, 6, 30]) {
        const save = mk({}, 0, { day, slot });
        const beat = C.scheduleBeat(who, save);
        assert.ok(beat && typeof beat.where === "string" && beat.where.length > 0, `${who} ${slot} schedule`);
        const line = C.phaseLine(who, save);
        assert.ok(line.length > 0 && !line.includes("undefined"), `${who} ${slot} phase line`);
      }
});

// ---------- bug596: input ----------
test("bug596 gridKey arrow/WASD mapping; pendingPresses matches queue after TTL expiry", () => {
  assert.equal(IN.gridKey("ArrowLeft"), "left");
  assert.equal(IN.gridKey("KeyA"), "left");
  assert.equal(IN.gridKey("ArrowRight"), "right");
  assert.equal(IN.gridKey("KeyD"), "right");
  assert.equal(IN.gridKey("ArrowUp"), "forward");
  assert.equal(IN.gridKey("KeyW"), "forward");
  assert.equal(IN.gridKey("KeyS"), null);
  assert.equal(IN.gridKey("Space"), null);
  IN.clearPresses();
  assert.equal(IN.pendingPresses(), 0);
  IN.queuePress("KeyA", 1000);
  IN.queuePress("KeyD", 1000);
  assert.equal(IN.pendingPresses(), 2, "pending count matches queue");
  assert.equal(IN.takePress(() => true, 1000 + IN.PRESS_TTL_MS + 1), null, "expired presses are dropped");
  assert.equal(IN.pendingPresses(), 0, "pending count matches queue after TTL expiry");
  IN.queuePress("KeyW", 5000);
  assert.equal(IN.takePress((code) => code === "KeyW", 5100), "KeyW", "fresh press taken");
  assert.equal(IN.pendingPresses(), 0);
  IN.clearPresses();
});

// ---------- bug597: story-packs expiry/invite ----------
test("bug597 expiredOnSleep finish-by pairs expire after grace; mandatory 31-33 never expire", () => {
  // Optional finish-by days from the packs (6/7, 11/13, 16/19, 23/27):
  // playable through the generous deadline, expired the day after.
  for (const finishBy of [6, 7, 11, 13, 16, 19, 23, 27]) {
    assert.equal(PK.expiredOnSleep(finishBy, finishBy), false, `finish-by ${finishBy} playable on the day`);
    assert.equal(PK.expiredOnSleep(PK.effectiveFinishBy(finishBy), finishBy), false,
      `finish-by ${finishBy} playable through grace deadline`);
    assert.equal(PK.expiredOnSleep(PK.effectiveFinishBy(finishBy) + 1, finishBy), true,
      `finish-by ${finishBy} expires on sleep after grace`);
  }
  assert.equal(PK.expiredOnSleep(999, 6, true), false, "mandatory never expires");
  assert.equal(PK.expiredOnSleep(999, undefined), false, "no finish-by never expires");
  for (const n of [31, 32, 33]) assert.equal(SC.isMandatory(n), true, `mandatory ${n} cannot expire`);
  assert.equal(PK.rileyInviteReady({ day: 6, flags: {}, affinity: {} }), false, "Riley invite not ready fresh");
  const readyFlags = { riley_date_done: true };
  for (const step of PK.RILEY_PRE65.slice(1)) readyFlags[`${step.node}_done`] = true;
  assert.equal(PK.rileyInviteReady({ day: 6, flags: readyFlags, affinity: {} }), true, "Riley invite ready when pre-65 done");
  assert.equal(PK.rileyInviteReady({ day: 6, flags: { ...readyFlags, riley_home_turnaway: true }, affinity: {} }), false,
    "turned away: invite closed");
});

// ---------- bug598: settings ----------
test("bug598 bindLabel KeyM/Digit1/F2; prefersReducedMotion false without matchMedia", () => {
  assert.equal(SET.bindLabel("KeyM"), "M");
  assert.equal(SET.bindLabel("Digit1"), "1");
  assert.equal(SET.bindLabel("F2"), "F2");
  assert.equal(SET.bindLabel("KeyA"), "A");
  assert.equal(typeof globalThis.matchMedia, "undefined", "test env has no matchMedia (SSR-like)");
  assert.equal(SET.prefersReducedMotion(), false, "SSR without matchMedia returns false");
});

// ---------- bug599: sleep ----------
test("bug599 sleepHour night/late only in sleepable scenes; every Slot x SceneId boolean", () => {
  for (const slot of SLOTS)
    for (const scene of SCENE_IDS)
      assert.equal(typeof SLP.sleepHour(slot, scene), "boolean", `${slot} x ${scene} boolean`);
  for (const scene of SCENE_IDS) {
    assert.equal(SLP.sleepHour("morning", scene), false, `morning never sleep hour (${scene})`);
    assert.equal(SLP.sleepHour("afternoon", scene), false);
  }
  for (const scene of ["dungeon", "crossroads", "factory"]) {
    assert.equal(SLP.sleepHour("night", scene), false, `no sleep hour in dream scene ${scene}`);
    assert.equal(SLP.sleepHour("late", scene), false);
  }
  assert.equal(SLP.sleepHour("night", "basement"), true);
  assert.equal(SLP.sleepHour("late", "city"), true);
  // Bed-only: canSleep needs the basement bed on top of sleepHour.
  assert.equal(SLP.canSleep("night", "basement", SLP.BED.x, SLP.BED.z), true, "at bed at night: sleep");
  assert.equal(SLP.canSleep("night", "city", SLP.BED.x, SLP.BED.z), false, "same coords, wrong scene: no sleep");
  assert.equal(SLP.canSleep("morning", "basement", SLP.BED.x, SLP.BED.z), false, "at bed in morning: no sleep");
  assert.equal(SLP.canSleep("night", "basement", 50, 50), false, "away from bed: no sleep");
});

// ---------- bug600: release-check failure report ----------
test("bug600 failing suite reported with exact counts + failing names, nonzero gate", () => {
  const oneBlock = "✖ bug466 CI workflow (12ms)\nℹ tests 647\nℹ suites 0\nℹ pass 642\nℹ fail 1\nℹ cancelled 0\nℹ skipped 4\nℹ todo 0\n";
  const blocks = RC.parseTestCounts(oneBlock);
  assert.equal(blocks.length, 1, "failing script suite stops before TS block: one summary block");
  assert.ok(RC.summaryBlockError("npm test", blocks), "one block is still a summary error");
  const report = RC.testFailureReport("npm test", blocks, oneBlock);
  assert.match(report, /npm test has 1 failing\/cancelled test\(s\)/, "report names the step and failure count");
  assert.match(report, /642 pass \/ 4 skip \/ 1 fail/, "report carries exact counts");
  assert.match(report, /failing: bug466 CI workflow/, "report names the failing test, not only the block count");
  assert.deepEqual(RC.failingTestNames(oneBlock), ["bug466 CI workflow"]);
  assert.deepEqual(RC.failingTestNames("not ok 3 - tap failure\n✖ spec failure (1ms)\n✖ spec failure (2ms)"),
    ["tap failure", "spec failure"], "TAP + spec names, de-duplicated");
  const passing = RC.parseTestCounts("ℹ tests 55\nℹ pass 55\nℹ fail 0\nℹ skipped 0\nℹ todo 0\n");
  assert.equal(RC.testFailureReport("npm test", passing, ""), null, "passing suite: no failure report");
  const src = read("scripts/release-check.mjs");
  assert.match(src, /testFailureReport\(s\.name, blocks, out\)/, "gate uses the failure report");
  assert.match(src, /process\.exit\(1\)/, "gate exits nonzero on a failing suite");
  // Failure is checked before the summary-block error in the run loop.
  assert.ok(src.indexOf("const failure = testFailureReport") < src.indexOf("const blockErr = summaryBlockError"),
    "exact counts/names reported before the block-count error");
});
