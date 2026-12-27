// GM batch 5 slice 5 (381-400): budgets, release gate, docs, error
// handling / input / accessibility / regression. Node-only; the full
// release gate itself is `node scripts/release-check.mjs --run` (GM399),
// never invoked from inside the test suite.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync, existsSync, readdirSync, mkdtempSync, writeFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os"; import { join } from "node:path";
register("./ts-loader.mjs", import.meta.url);
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
globalThis.Audio = class { constructor() { this.volume = 1; this.loop = false; this.paused = true; } play() { return Promise.resolve(); } pause() {} };
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden: false, addEventListener() {}, documentElement: { style: {}, dataset: {} } };
const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts");
const SC = await import("../src/game/scenes.ts");
const SP = await import("../src/game/scene-places.ts");
const SET = await import("../src/game/settings.ts");
const BONDS = await import("../src/game/bonds.ts");
const SA = await import("../src/game/storefront-assets.ts");
const PACKS = await import("../src/game/story-packs.ts");
const AU = await import("../src/game/asset-url.ts");
const AUDIO = await import("../src/game/audio.ts");
const SLOTS = await import("../src/game/save-slots.ts");
const E = await import("../src/game/endings.ts");
const RC = await import("./release-check.mjs");
const REACH = await import("./reachability-report.mjs");
const { BUILD_TAG } = await import("../src/game/build.ts");
const { useGame } = await import("../src/game/store.ts");
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const WOMEN = ["riley", "amber", "lily", "anya", "jess", "sarah", "olivia"];
const mk = (flags = {}, aff = 100, extra = {}) => ({ ...C.freshSave(), started: true, day: 6, slot: "afternoon",
  flags: { clock6: true, ...flags },
  affinity: Object.fromEntries(WOMEN.map((w) => [w, typeof aff === "object" ? (aff[w] ?? 100) : aff])), ...extra });
const resetStore = (save, mode = "play") => useGame.setState({ save, mode, node: null, popup: null, toast: null,
  postWheel: null, banner: null, log: [], logOpen: false, ending: null, results: null, panelReturn: null, phaseInputLocked: false });

test("381 bundle budget: outputStats + withinBundleBudget, real .output/dist when built", () => {
  assert.equal(RC.BUNDLE_BUDGET_BYTES, 10_000_000);
  const dir = mkdtempSync(join(tmpdir(), "wcd-budget-"));
  try {
    writeFileSync(join(dir, "a.js"), "x".repeat(100));
    assert.equal(RC.withinBundleBudget(RC.outputStats(dir)), true, "small clean output in budget");
    writeFileSync(join(dir, "b.glb"), "1234");
    assert.equal(RC.withinBundleBudget(RC.outputStats(dir)), false, "any GLB busts the budget");
    rmSync(join(dir, "b.glb"));
    writeFileSync(join(dir, "c.mp3"), "12");
    assert.equal(RC.withinBundleBudget(RC.outputStats(dir)), false, "any audio busts the budget");
  } finally { rmSync(dir, { recursive: true, force: true }); }
  assert.equal(RC.withinBundleBudget(RC.outputStats(".output-does-not-exist")), false, "absent output not in budget");
  for (const d of [".output", "dist"]) {
    const st = RC.outputStats(d);
    if (st.exists) assert.ok(RC.withinBundleBudget(st), `${d} ${st.bytes} bytes, ${st.glbs} GLBs, ${st.audio} audio`);
  }
});

test("382 R2 budget: only catalogued asset URLs, PARKS_SAMPLE_ON=false, WCD-2780 unwired", () => {
  assert.equal(SA.PARKS_SAMPLE_ON, false); assert.equal(PACKS.PARKS_SAMPLE_ON, false);
  assert.equal(PACKS.HOTDOG_2780_SLOT.url, null, "story-packs 2780 slot has no URL");
  assert.equal(SA.HOTDOG_2780_SLOT.sha256, null, "2780 slot unfilled");
  assert.ok(!SA.WCD_ASSETS.some((a) => a.id === "WCD-2780"), "2780 not in asset catalogue");
  assert.ok(!SA.PARKS_SAMPLE.some((p) => p.id === "WCD-2780"), "2780 not placed");
  assert.match(read("src/game/city-kits.ts"), /if \(PARKS_SAMPLE_ON\)/, "parks placement stays behind the switch");
  // Catalogue = active-assets manifest + WCD_ASSETS + audio catalogue +
  // documented exceptions (stage kit, sky placeholder, ambient loop,
  // catalogue directory prefixes, the unwired 2780 slot path itself).
  const catalogued = new Set([
    ...read("docs/wcd_active_assets_manifest_2026-12-19.csv").split(/\r?\n/).slice(1)
      .map((l) => l.split(",")[0]).filter(Boolean).map((p) => "/" + p),
    ...SA.WCD_ASSETS.map((a) => a.url),
    ...Object.values(AUDIO.BGM_TRACKS),
    ...AUDIO.SFX_IDS.map((id) => `/audio/sfx/${id}.mp3`),
    "/audio/ambient_fiend.mp3", "/art/sky_equi_fiend.jpg",
    "/models/bronzeville/street_library.glb", "/models/bronzeville/facade_library.glb",
    "/models/bronzeville/station_library.glb", "/models/bronzeville/sample_street.glb",
    "/models/diner", "/models/parks", "/models/storefronts", "/models/storefronts/WCD-2780.glb",
    "/models/", "/art/", "/audio/",
  ]);
  const templatePrefixes = ["/art/avatars/", "/audio/sfx/", "/models/", "/models/cars/", "/models/city/", "/models/dress/", "/models/peds/"];
  const srcFiles = readdirSync(new URL("../src", import.meta.url), { recursive: true })
    .filter((f) => /\.(ts|tsx)$/.test(String(f)) && statSync(new URL("../src/" + f, import.meta.url)).isFile());
  const uncatalogued = [];
  for (const f of srcFiles) {
    const text = readFileSync(new URL("../src/" + f, import.meta.url), "utf8");
    for (const m of text.matchAll(/["'`](\/(?:models|art|audio)\/[^"'`]*)/g)) {
      const path = m[1];
      if (path.includes("${")) {
        if (!templatePrefixes.some((p) => path.startsWith(p))) uncatalogued.push(`${f}: ${path}`);
      } else if (!catalogued.has(path)) uncatalogued.push(`${f}: ${path}`);
    }
    for (const m of text.matchAll(/https:\/\/[a-z0-9.-]*r2\.dev/g))
      assert.equal(m[0], AU.R2_ASSET_BASE, `${f} references only the catalogued R2 base`);
  }
  assert.deepEqual(uncatalogued, [], "every literal R2 asset path is catalogued");
  assert.equal(AU.assetUrl("/models/alex.glb"), AU.R2_ASSET_BASE + "/models/alex.glb");
  // Built bundle, when present, references no other R2 host.
  if (existsSync(new URL("../dist", import.meta.url))) {
    const hosts = new Set();
    for (const f of readdirSync(new URL("../dist", import.meta.url), { recursive: true }).filter((x) => String(x).endsWith(".js") && statSync(new URL("../dist/" + x, import.meta.url)).isFile())) {
      const text = readFileSync(new URL("../dist/" + f, import.meta.url), "utf8");
      for (const m of text.matchAll(/https:\/\/[a-z0-9.-]*r2\.dev/g)) hosts.add(m[0]);
    }
    assert.deepEqual([...hosts], [AU.R2_ASSET_BASE], "bundle R2 host is the catalogued base only");
  }
});

test("383 release check parses exact script + TS counts separately", () => {
  const fixture = [
    "ℹ tests 542", "ℹ suites 0", "ℹ pass 542", "ℹ fail 0", "ℹ cancelled 0", "ℹ skipped 0", "ℹ todo 0",
    "ℹ tests 55", "ℹ suites 16", "ℹ pass 55", "ℹ fail 0", "ℹ cancelled 0", "ℹ skipped 0", "ℹ todo 0",
  ].join("\n");
  const blocks = RC.parseTestCounts(fixture);
  assert.equal(blocks.length, 2, "script and TS blocks never merged");
  assert.deepEqual(blocks[0], { tests: 542, suites: 0, pass: 542, fail: 0, cancelled: 0, skipped: 0, todo: 0 });
  assert.equal(blocks[1].pass, 55);
  assert.equal(RC.formatCounts(blocks[0]), "542 pass / 0 skip / 0 fail / 0 todo (542 tests)");
  assert.deepEqual(RC.parseTestCounts("no summary here"), [], "missing summary is not 0/0/0");
  const src = read("scripts/release-check.mjs");
  assert.match(src, /counts: script tests/); assert.match(src, /counts: TS tests/);
});

test("384 release check fails on any pack-suite failure, Anya todo separate", () => {
  assert.deepEqual(RC.PACK_SUITES, ["Anya BT", "Riley BT", "lock regression"]);
  const anya = RC.parseTestCounts("ℹ tests 56\nℹ pass 54\nℹ fail 0\nℹ skipped 0\nℹ todo 2\n")[0];
  assert.equal(anya.todo, 2, "Anya todo parsed as its own count");
  const failing = RC.parseTestCounts("ℹ tests 3\nℹ pass 2\nℹ fail 1\nℹ skipped 0\nℹ todo 0\n")[0];
  assert.ok(failing.fail > 0);
  const src = read("scripts/release-check.mjs");
  assert.match(src, /Anya todo \$\{blocks\[0\]\.todo\} \(reported separately, GM384\)/);
  assert.match(src, /has \$\{failed\} failing\/cancelled test\(s\)/, "any pack failure exits the gate");
});

test("385 zero-warning build: baseline warnings pass, new warnings fail", () => {
  const baseline = "(!) Some chunks are larger than 500 kB after minification. Consider code-splitting.";
  assert.deepEqual(RC.newBuildWarnings(baseline), [], "known chunk-size warning is baselined");
  assert.deepEqual(RC.newBuildWarnings('[MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "x.js" may not be preserved when bundling.'), [],
    "known use-client directive warning is baselined");
  assert.deepEqual(RC.newBuildWarnings("✓ built in 1.91s"), [], "clean build has no warnings");
  const fresh = RC.newBuildWarnings(`${baseline}\n(!) "foo" is not exported by "bar"`);
  assert.equal(fresh.length, 1); assert.match(fresh[0], /not exported/);
  assert.ok(RC.BUILD_WARNING_BASELINE.length >= 1, "baseline is listed, not empty");
  assert.match(read("scripts/release-check.mjs"), /new build warnings beyond baseline \(GM385\)/);
});

test("386 perf baseline: Node timings recorded, marked not FPS", async () => {
  const doc = read("docs/perf-baseline.md");
  assert.match(doc, /rc27-tasks381-400 Node baseline \(GM386/);
  assert.match(doc, /not FPS/);
  assert.match(doc, /content load/i); assert.match(doc, /story graph walk/i);
  const PERF = await import("./perf-baseline.mjs");
  const base = PERF.perfBaseline();
  assert.match(base.note, /not FPS/);
  assert.equal(base.checks.reachabilityRows, 293);
  assert.equal(base.dialogueNodes, Object.keys(C.LINES).length);
  assert.ok(base.timings.every((t) => t.totalMs >= 0 && t.reps > 0), "timings measured, not asserted");
});

test("387 save size: late-game save serializes under 256 KB and reloads", () => {
  const flags = Object.fromEntries(Object.keys(SC.GROK_SCENES).map((k) => [`${k}_done`, true]));
  const save = mk(flags, 340, { day: 120, money: 9999,
    journal: Array.from({ length: 200 }, (_, i) => ({ id: `j${i}`, title: `Entry ${i}`, body: "x".repeat(200) })),
    giftLastDay: Object.fromEntries(WOMEN.map((w) => [w, 115])) });
  const bytes = Buffer.byteLength(JSON.stringify(save));
  assert.ok(bytes < 256 * 1024, `late-game save ${bytes} bytes < 262144 documented budget`);
  mem.clear();
  const record = SLOTS.writeSlot(1, save);
  assert.ok(record, "slot written");
  const back = SLOTS.readSlot(1);
  assert.equal(back.state, "used");
  assert.deepEqual(back.record.save.flags, save.flags);
  assert.equal(back.record.save.journal.length, 200);
  assert.equal(back.record.sceneIndex, 293, "finale scene index");
});

test("388 story review queue: consolidated open GAP + pending index with scene numbers", () => {
  const queue = read("docs/story-review-queue.md");
  assert.match(queue, /## Open index \(GM388, rc27-tasks381-400\)/);
  const index = queue.slice(queue.indexOf("## Open index (GM388")).replace(/\s+/g, " ");
  assert.ok(index.includes(REACH.GAP_SCENES.join(", ")), "full GAP list in index");
  for (const s of ["89, 90", "24, 35, 37", "219, 220, 221", "283, 284, 285", "43, 44, 45",
    "265 wired / 25 GAP-covered /", "0 unreachable", "Dreamstones", "difficulty",
    "Alex shoulder", "PARKS_SAMPLE_ON", "WCD-2780"])
    assert.ok(index.includes(s), `index lists ${s}`);
});

test("389 manifest Wired column stays in sync with GROK_SCENES", () => {
  const rows = [...read("docs/act3-8-manifest.md").matchAll(/^\| (\d+) \| .*? \| (yes|no) \| (yes|no) \|/gm)]
    .map((m) => [Number(m[1]), m[3]]);
  assert.equal(rows.length, 139, "scenes 78-216");
  assert.deepEqual(rows.map(([n]) => n), Array.from({ length: 139 }, (_, i) => 78 + i));
  const wired = new Set(Object.values(SC.GROK_SCENES));
  for (const [n, w] of rows) assert.equal(w === "yes", wired.has(n), `scene ${n} Wired=${w} vs GROK_SCENES`);
  assert.deepEqual(rows.filter(([, w]) => w === "no").map(([n]) => n),
    REACH.GAP_SCENES.filter((n) => n >= 78 && n <= 216), "unwired rows are exactly the GAP scenes");
});

test("390/392 README build tag + test commands; BUILD_TAG rc40-approvals8-12", () => {
  assert.equal(BUILD_TAG, "rc40-approvals8-12");
  const readme = read("README.md");
  assert.ok(readme.includes("Build tag: `rc40-approvals8-12`"));
  for (const cmd of ["npm test", "node scripts/release-check.mjs --run", "node scripts/perf-baseline.mjs",
    "node scripts/reachability-report.mjs", "npm run smoke", "npm run typecheck"])
    assert.ok(readme.includes(cmd), `README lists ${cmd}`);
});

test("393 missing dialogue node: no raw id to player, diagnostic logged, flags untouched", () => {
  const save = mk({ act2_s077_done: true });
  resetStore(save);
  const warnings = [];
  const orig = console.warn; console.warn = (...a) => warnings.push(a.join(" "));
  try { useGame.getState().openTalk("no_such_node_xyz"); } finally { console.warn = orig; }
  const st = useGame.getState();
  assert.equal(st.mode, "play", "no dialogue opened");
  assert.equal(st.node, null);
  assert.ok(st.banner && !st.banner.includes("no_such_node_xyz"), "player never sees the raw node id");
  assert.deepEqual(st.save.flags, save.flags, "story flags unchanged");
  assert.ok(warnings.some((w) => w.includes("missing dialogue node: no_such_node_xyz")), "diagnostic logged");
});

test("394 failed asset loads keep the existing fallback block behavior", () => {
  assert.deepEqual(SA.optionalKitSize("/models/storefronts/WCD-2776.glb"),
    (() => { const a = SA.assetById("WCD-2776"); return { width: a.size.x, height: a.size.y, depth: a.size.z }; })());
  assert.equal(SA.optionalKitSize("/models/storefronts/WCD-2780.glb"), null, "unwired 2780 has no kit size");
  const city = read("src/game/city-view.tsx");
  assert.match(city, /KitBoundary fallback=\{<BlockFallback/, "optional GLB failure draws the plain block");
  assert.match(city, /function BlockFallback/, "fallback block component exists");
  assert.match(read("src/game/world.tsx"), /Suspense fallback=\{<Proxy/, "world proxy fallback kept");
});

test("395 keyboard panel shortcuts do not fire while a confirm dialog is open", () => {
  const d = SET.DEFAULT_SETTINGS;
  assert.equal(SET.panelKeyAction({ code: "KeyM" }, d), "map", "shortcut works with no confirm");
  for (const code of ["KeyM", "KeyJ", "KeyP", "KeyB"])
    assert.equal(SET.panelKeyAction({ code }, d, { confirmOpen: true }), null, `${code} blocked by confirm`);
  assert.equal(BONDS.panelTabKey("KeyJ", "map"), "journal");
  assert.equal(BONDS.panelTabKey("KeyJ", "map", false, true), null, "tab jump blocked by confirm");
  assert.equal(BONDS.panelTabKey("KeyE", "map", false, true), null, "tab cycle blocked by confirm");
  const overlay = read("src/game/overlay.tsx");
  assert.equal((overlay.match(/role="alertdialog"/g) ?? []).length >= 2, true, "confirm dialogs are alertdialogs");
  assert.match(overlay, /panelTabKey\(e\.code, tab, e\.ctrlKey \|\| e\.metaKey \|\| e\.altKey, confirmOpen\)/);
  assert.match(overlay, /panelKeyAction\(e, st\.settings, \{ confirmOpen:/);
});

test("396 story trigger labels use canon location titles, never generic Scene N", () => {
  const scenes = ["bronzeville", "basement", "store", "theater", "laundry", "cafe", "argyle", "track",
    "wells", "edgewater", "crossroads", "factory", "city", "train", "dungeon"];
  let checked = 0;
  for (const scene of scenes) for (const i of L.interacts(scene)) {
    const m = i.id.match(/^(?:act\d+-s|.*-home$)(\d{3})?$/) && i.node?.match(/_s(\d{3})$/);
    const home = { "amber-home": 83, "sarah-home": 93, "lily-home": 134, "jess-home": 166 }[i.id];
    const n = home ?? (m ? Number(m[1]) : null);
    if (n == null || n < 78 || n > 216 || !SP.SCENE_PLACES[n]) continue;
    assert.ok(i.label.includes(SP.SCENE_PLACES[n].title), `${i.id} label "${i.label}" carries canon title`);
    assert.ok(!/^Scene \d+$/.test(i.label), `${i.id} label is not generic`);
    checked++;
  }
  assert.ok(checked >= 100, `checked ${checked} story trigger labels`);
  for (const [n, row] of Object.entries(SP.SCENE_PLACES))
    assert.equal(SP.sceneTriggerLabel(Number(n)), `${row.title} (Scene ${n})`);
});

test("397 Log/Journal/Bonds/Phone/Map open+close without changing story flags", () => {
  const save = mk({ act2_s077_done: true, act3_s078_done: true });
  const flagsBefore = { ...save.flags };
  resetStore(save, "dialogue");
  useGame.setState({ node: "computer" });
  useGame.getState().openLog();
  assert.equal(useGame.getState().logOpen, true, "Conversation Log opens in dialogue");
  useGame.getState().closeLog();
  assert.equal(useGame.getState().logOpen, false);
  resetStore(useGame.getState().save, "play");
  for (const panel of ["journal", "bonds", "phone", "map"]) {
    useGame.getState().setMode(panel);
    assert.equal(useGame.getState().mode, panel, `${panel} opens`);
    useGame.getState().closePanels();
    assert.equal(useGame.getState().mode, "play", `${panel} closes back to play`);
  }
  assert.deepEqual(useGame.getState().save.flags, flagsBefore, "story flags unchanged by panels");
});

test("398 ending tally inputs survive save/load through the finale", () => {
  const tally = { earned: 4321, dreamDays: 9, leaves: 2, noShows: 1,
    today: { day: 120, dreamPhases: 3, skipped: false },
    skippableAttended: [83, 93, 134, 166, 205], firstMet: ["anya", "riley", "amber", "lily", "jess", "sarah", "olivia"] };
  const save = mk({ act2_s077_done: true, act10_s293_done: true }, 340, { day: 120, tally });
  const before = E.selectEnding(save);
  mem.clear();
  assert.ok(SLOTS.writeSlot(2, save));
  const back = SLOTS.readSlot(2);
  assert.equal(back.state, "used");
  const loaded = L.normalizeSave(back.record.save);
  assert.deepEqual(loaded.tally, tally, "tally round-trips exactly");
  assert.deepEqual(E.selectEnding(loaded), before, "ending selection identical after reload");
  resetStore(loaded);
  useGame.getState().playEnding();
  assert.ok(useGame.getState().ending, "finale ending card after reload");
  assert.deepEqual(useGame.getState().save.tally, tally, "tally intact through playEnding");
});

test("399 release gate composition: exact-count steps + E2E simulations present", () => {
  assert.deepEqual(RC.RELEASE_STEPS.map((s) => s.name),
    ["typecheck", "check:auth", "npm test", "build (cloudflare_pages)", "publish smoke", "Anya BT", "Riley BT", "lock regression"]);
  const e2e = read("scripts/batch5-tasks361-380.test.mjs");
  for (const s of ["361/367 E2E happy path", "366 all four home gates", "379 determinism"])
    assert.ok(e2e.includes(s), `E2E simulation present: ${s}`);
  assert.match(read("scripts/release-check.mjs"), /exact counts:/, "gate prints exact counts at the end");
  assert.deepEqual(RC.RELEASE_STEPS.find((s) => s.name === "check:auth").allowExit, [2],
    "check:auth indeterminate (no dev server) reported, diverged still fails");
});

test("400 final slice: GAP scenes + owner decisions listed, gift cooldown tests exist", () => {
  const notes = read("docs/batch2-release-notes.md");
  const section = notes.slice(notes.indexOf("## Batch #5 tasks 381")).replace(/\s+/g, " ");
  assert.ok(section.length > 0, "rc27 release-notes section exists");
  assert.match(section, /\d+ pass \/ \d+ skip \/ \d+ fail/, "exact measured counts, not rounded claims");
  assert.ok(section.includes(REACH.GAP_SCENES.join(", ")), "remaining GAP scenes listed");
  const pending = read("docs/pending-gabriel-decisions.md");
  for (const s of ["Dream Floor conflicts", "Task 91 SFX swaps", "difficulty", "Alex shoulder"])
    assert.ok(pending.includes(s), `owner decision still listed: ${s}`);
  // Pre-381 context: gift cooldown tests from rc26 must still exist.
  const gifts = read("scripts/batch5-tasks361-380.test.mjs");
  assert.match(gifts, /per-woman 5-day cooldown/);
  assert.match(gifts, /same woman inside 5 days refused/);
  assert.match(gifts, /day \+5 allowed again/);
});
