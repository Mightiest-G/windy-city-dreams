// GM batch 6 slice 5 (481-500): hygiene, save resilience, docs, and
// gold-master gate. Audit tasks 481/482/498/500 live in
// docs/batch6-tasks481-500-audit.md (asserted here); 483-497 are verified
// in this suite even where earlier slices covered them (deduped). The
// full gate itself (499) is `node scripts/release-check.mjs --run`,
// never invoked from inside the test suite.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
globalThis.Audio = class { constructor() { this.volume = 1; this.loop = false; this.paused = true; } play() { return Promise.resolve(); } pause() {} };
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden: false, addEventListener() {}, documentElement: { style: {}, dataset: {} } };
const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts");
const G = await import("../src/game/gifts.ts");
const SC = await import("../src/game/scenes.ts");
const SLOTS = await import("../src/game/save-slots.ts");
const AU = await import("../src/game/asset-url.ts");
const SA = await import("../src/game/storefront-assets.ts");
const ED = await import("../src/game/endings.data.ts");
const DR = await import("../src/game/dream.ts");
const RC = await import("./release-check.mjs");
const REACH = await import("./reachability-report.mjs");
const AUTH = await import("./check-auth-invariant.mjs");
const { BUILD_TAG } = await import("../src/game/build.ts");
const { useGame } = await import("../src/game/store.ts");
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const WOMEN = ["riley", "amber", "lily", "anya", "jess", "sarah", "olivia"];
const mk = (flags = {}, extra = {}) => ({ ...C.freshSave(), started: true, day: 100, money: 1000,
  flags: { clock6: true, saw_computer: true, found_stone: true, ...flags },
  affinity: Object.fromEntries(WOMEN.map((w) => [w, 0])), ...extra });
const seedSlots = () => {
  mem.clear();
  for (const id of SLOTS.ALL_SLOTS)
    assert.ok(SLOTS.writeSlot(id, mk({ [`slot_${id}`]: true }, { day: id === "auto" ? 99 : 90 + id })), `slot ${id} written`);
};
const rawOf = (id) => mem.get(SLOTS.slotKey(id));

test("481/482 audit doc lists unused exports + duplicate strings, nothing deleted", () => {
  const audit = read("docs/batch6-tasks481-500-audit.md");
  for (const name of ["giftNextDay", "GiftVerdict", "GIFT_WOMEN", "tollAffinity", "EndingStats",
    "statsFromSave", "sigmaQualifies", "lonerQualifies", "loserQualifies", "EndingResult",
    "ending25Id", "buildSkippableScenes", "ScenePlace", "ScenePlaceRow"])
    assert.ok(audit.includes(name), `481 lists unused export ${name}`);
  assert.match(audit, /14 of 57 exports/);
  assert.match(audit, /0 were removed/);
  for (const s of ["Item submenu", "Weave submenu", "Reduce motion"])
    assert.ok(audit.includes(s), `482 lists duplicate string ${s}`);
  // The audited exports still exist (audit-only, behavior kept).
  assert.equal(typeof G.giftNextDay, "function");
  assert.deepEqual([...G.GIFT_WOMEN], WOMEN);
  assert.match(read("src/game/endings.ts"), /export function statsFromSave/);
  assert.match(read("src/game/scene-places.ts"), /export type ScenePlace =/);
});

test("483 corrupt slot JSON rejected as damaged without wiping other slots", () => {
  seedSlots();
  const before = Object.fromEntries(SLOTS.ALL_SLOTS.map((id) => [id, rawOf(id)]));
  for (const corrupt of ["{not json", "[[[", '{"v":1,"save":', "undefined"]) {
    mem.set(SLOTS.slotKey(2), corrupt);
    assert.equal(SLOTS.readSlot(2).state, "damaged", `corrupt rejected: ${corrupt}`);
    for (const id of [1, 3, "auto"]) {
      const slot = SLOTS.readSlot(id);
      assert.equal(slot.state, "used", `slot ${id} survives`);
      assert.equal(slot.record.save.flags[`slot_${id}`], true);
      assert.equal(rawOf(id), before[id], `slot ${id} raw bytes untouched`);
    }
    assert.equal(SLOTS.listSlots().filter((s) => s.state === "used").length, 3);
    assert.equal(SLOTS.newestSlot().state, "used", "newest still resolves past the damaged slot");
  }
});

test("484 missing slot data rejected without wiping other slots", () => {
  seedSlots();
  const before = Object.fromEntries(SLOTS.ALL_SLOTS.map((id) => [id, rawOf(id)]));
  // Key removed entirely -> empty, others intact.
  mem.delete(SLOTS.slotKey(2));
  assert.equal(SLOTS.readSlot(2).state, "empty");
  // Present but missing the save / header fields -> damaged, others intact.
  for (const missing of ["null", "{}", '{"v":1}', '{"v":1,"savedAt":"2026-12-26T00:00:00.000Z","play_seconds":0,"sceneIndex":1}',
    '{"v":1,"savedAt":"2026-12-26T00:00:00.000Z","play_seconds":0,"sceneIndex":1,"save":null}',
    '{"v":1,"savedAt":"2026-12-26T00:00:00.000Z","play_seconds":0,"sceneIndex":1,"save":{"day":5}}']) {
    mem.set(SLOTS.slotKey(2), missing);
    assert.equal(SLOTS.readSlot(2).state, "damaged", `missing data rejected: ${missing.slice(0, 40)}`);
    for (const id of [1, 3, "auto"]) {
      assert.equal(SLOTS.readSlot(id).state, "used", `slot ${id} survives`);
      assert.equal(rawOf(id), before[id], `slot ${id} raw bytes untouched`);
    }
  }
  // No storage at all reads empty, never throws.
  assert.equal(SLOTS.readSlot(1, null).state, "empty");
  assert.deepEqual(SLOTS.listSlots(null).map((s) => s.state), ["empty", "empty", "empty", "empty"]);
});

test("485 normalizeSave empty/partial/extra-key saves: no throw, story flags kept", () => {
  const empty = L.normalizeSave({});
  assert.equal(empty.flags.clock6, true, "empty save still normalizes");
  assert.deepEqual(Object.keys(empty.affinity).sort(), [...WOMEN].sort());
  const partial = L.normalizeSave({ flags: { clock6: true, act2_s077_done: true, act3_s078_done: true }, day: 40 });
  assert.equal(partial.flags.act2_s077_done, true, "partial story flags kept");
  assert.equal(partial.flags.act3_s078_done, true);
  const extra = L.normalizeSave({ ...mk({ act2_s077_done: true }), futureField: { nested: [1, 2] }, anotherNewKey: "keep-me" });
  assert.equal(extra.flags.act2_s077_done, true, "extra-key save keeps story flags");
  assert.deepEqual(extra.futureField, { nested: [1, 2] }, "unknown keys survive (forward compat)");
  assert.equal(extra.anotherNewKey, "keep-me");
  for (const bad of [{ affinity: null }, { journal: 7 }, { gear: [] }, { tally: "x" }])
    assert.ok(L.normalizeSave({ ...mk({ act2_s077_done: true }), ...bad }).flags.act2_s077_done,
      `corrupt field ${Object.keys(bad)[0]} recovers, flags kept`);
  // Corrupt flags themselves recover to a fresh flag set (no throw).
  for (const bad of [{ flags: null }, { flags: "x" }])
    assert.equal(L.normalizeSave({ ...mk({ act2_s077_done: true }), ...bad }).flags.clock6, true,
      "corrupt flags recover without throwing");
});

test("486 late-game save under documented 256 KB budget and reloads", () => {
  const flags = Object.fromEntries(Object.keys(SC.GROK_SCENES).map((k) => [`${k}_done`, true]));
  const save = mk(flags, { day: 120, money: 9999, scene: "city",
    journal: Array.from({ length: 200 }, (_, i) => ({ id: `j${i}`, title: `Entry ${i}`, body: "x".repeat(200) })),
    giftLastDay: Object.fromEntries(WOMEN.map((w) => [w, 115])),
    tally: { ...C.freshSave().tally, earned: 4321, firstMet: [...WOMEN] } });
  const bytes = Buffer.byteLength(JSON.stringify(save));
  assert.ok(bytes < 256 * 1024, `late-game save ${bytes} bytes < 262144 documented budget`);
  assert.match(read("docs/perf-baseline.md"), /< 256 KB/, "budget documented");
  mem.clear();
  assert.ok(SLOTS.writeSlot(1, save), "slot written");
  const back = SLOTS.readSlot(1);
  assert.equal(back.state, "used");
  const loaded = L.normalizeSave(back.record.save);
  assert.equal(loaded.journal.length, 200, "journal reloads");
  assert.equal(back.record.sceneIndex, 293, "finale scene index");
});

test("487 save/load restores scene, flags, affinity, gear, bag, tally, giftLastDay", () => {
  const tally = { earned: 1234, dreamDays: 4, leaves: 1, noShows: 2,
    today: { day: 100, dreamPhases: 2, skipped: false },
    skippableAttended: [83, 93], firstMet: [...WOMEN] };
  const save = mk({ act2_s077_done: true, act3_s078_done: true }, {
    scene: "cafe", ward: "north",
    affinity: { riley: 321, amber: -160, lily: 290, anya: 45, jess: 0, sarah: -1, olivia: 500 },
    gear: { ...DR.emptyGear(), weapon: "sword", head: "cap" },
    bag: [{ id: "sword", qty: 1 }, { id: "cap", qty: 2 }],
    tally, giftLastDay: { riley: 95, amber: 100 },
  });
  mem.clear();
  assert.ok(SLOTS.writeSlot(3, save));
  const back = SLOTS.readSlot(3);
  assert.equal(back.state, "used");
  const loaded = L.normalizeSave(back.record.save);
  assert.equal(loaded.scene, "cafe", "scene restored");
  assert.equal(loaded.flags.act2_s077_done, true, "flags restored");
  assert.equal(loaded.flags.act3_s078_done, true);
  assert.deepEqual(loaded.affinity, save.affinity, "affinity restored incl. negatives");
  assert.deepEqual(loaded.gear, save.gear, "gear restored");
  assert.deepEqual(loaded.bag, save.bag, "bag restored");
  assert.deepEqual(loaded.tally, tally, "tally restored");
  assert.deepEqual(loaded.giftLastDay, { riley: 95, amber: 100 }, "giftLastDay restored");
});

test("488 .output (and dist) under 10 MB, 0 GLBs, 0 mp3/wav/ogg when built", () => {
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
});

test("489 built bundles + source reference only the catalogued R2 base", () => {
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
  for (const f of readdirSync(new URL("../src", import.meta.url), { recursive: true })) {
    const rel = String(f);
    if (!/\.(ts|tsx)$/.test(rel)) continue;
    const p = new URL("../src/" + rel, import.meta.url);
    if (!statSync(p).isFile()) continue;
    for (const m of readFileSync(p, "utf8").matchAll(/https:\/\/[a-z0-9.-]*r2\.dev/g))
      assert.equal(m[0], AU.R2_ASSET_BASE, `src/${rel} only catalogued R2 base`);
  }
  assert.equal(SA.PARKS_SAMPLE_ON, false, "PARKS_SAMPLE_ON stays false");
  assert.equal(SA.HOTDOG_2780_SLOT.url, null, "WCD-2780 held, no URL");
  assert.equal(SA.HOTDOG_2780_SLOT.sha256, null, "WCD-2780 held, no sha");
});

test("490 release-check prints exact script/TS/Anya/Riley/lock counts, Anya todo separate", () => {
  assert.deepEqual(RC.RELEASE_STEPS.map((s) => s.name),
    ["typecheck", "check:auth", "npm test", "build (cloudflare_pages)", "publish smoke", "Anya BT", "Riley BT", "lock regression"]);
  assert.deepEqual(RC.PACK_SUITES, ["Anya BT", "Riley BT", "lock regression"]);
  const fixture = [
    "ℹ tests 640", "ℹ suites 0", "ℹ pass 636", "ℹ fail 0", "ℹ cancelled 0", "ℹ skipped 4", "ℹ todo 0",
    "ℹ tests 55", "ℹ suites 16", "ℹ pass 55", "ℹ fail 0", "ℹ cancelled 0", "ℹ skipped 0", "ℹ todo 0",
  ].join("\n");
  const blocks = RC.parseTestCounts(fixture);
  assert.equal(blocks.length, 2, "script and TS blocks never merged");
  assert.equal(RC.formatCounts(blocks[0]), "636 pass / 4 skip / 0 fail / 0 todo (640 tests)");
  assert.equal(RC.formatCounts(blocks[1]), "55 pass / 0 skip / 0 fail / 0 todo (55 tests)");
  const anya = RC.parseTestCounts("ℹ tests 56\nℹ pass 54\nℹ fail 0\nℹ skipped 0\nℹ todo 2\n")[0];
  assert.equal(anya.todo, 2, "Anya todo parsed separately from pass/skip");
  const src = read("scripts/release-check.mjs");
  for (const s of ["counts: script tests", "counts: TS tests", "Anya todo", "reported separately",
    "exact counts:", "release-check: all steps passed"])
    assert.ok(src.includes(s), `release-check prints: ${s}`);
  assert.equal(RC.summaryBlockError("npm test", blocks), null);
  assert.ok(RC.summaryBlockError("npm test", [blocks[0]]), "single block = counts unavailable, not 0/0/0");
  assert.equal(RC.summaryBlockError("Anya BT", [anya]), null);
});

test("491 release-check fails on pack failure + real auth divergence; exit 2 reported", () => {
  const failing = RC.parseTestCounts("ℹ tests 3\nℹ pass 2\nℹ fail 1\nℹ skipped 0\nℹ todo 0\n")[0];
  assert.ok(failing.fail > 0, "pack failure is visible in parsed counts");
  const src = read("scripts/release-check.mjs");
  assert.match(src, /has \$\{failed\} failing\/cancelled test\(s\)/, "any pack failure exits the gate");
  assert.match(src, /process\.exit\(1\)/, "gate exits nonzero on failure");
  const auth = RC.RELEASE_STEPS.find((s) => s.name === "check:auth");
  assert.deepEqual(auth.allowExit, [2], "only indeterminate exit 2 is allowed; diverged exit 1 fails");
  assert.match(src, /indeterminate \(exit \$\{status\}, no dev server observed\) — reported, not failed/);
  assert.equal(AUTH.compareAuthInvariant({ devAuthEnabled: true, buildAuthEnabled: false }).status, "diverged");
  assert.equal(AUTH.compareAuthInvariant({ devAuthEnabled: null, buildAuthEnabled: false }).status, "indeterminate");
  assert.equal(AUTH.compareAuthInvariant({ devAuthEnabled: true, buildAuthEnabled: true }).status, "ok");
  assert.equal(AUTH.authInvariantWarnings({ status: "diverged", message: "x" }).length, 1);
  assert.deepEqual(AUTH.authInvariantWarnings({ status: "indeterminate", message: "x" }), []);
});

test("492 build warnings beyond baseline fail the release check", () => {
  assert.deepEqual(RC.newBuildWarnings("(!) Some chunks are larger than 500 kB after minification."), [],
    "baselined chunk warning passes");
  assert.deepEqual(RC.newBuildWarnings('[MODULE_LEVEL_DIRECTIVE] The semantics of the module level directive "use client" in "x.js" may not be preserved when bundling.'), [],
    "baselined use-client warning passes");
  const fresh = RC.newBuildWarnings('(!) Some chunks are larger than 500 kB after minification.\n(!) "foo" is not exported by "bar"');
  assert.equal(fresh.length, 1, "new warning beyond baseline is caught");
  assert.match(read("scripts/release-check.mjs"), /new build warnings beyond baseline \(GM385\)/);
  assert.ok(RC.BUILD_WARNING_BASELINE.length >= 1, "baseline listed, not empty");
});

test("493 perf baseline marked Node timings not FPS, rc32 tag refreshed", () => {
  const doc = read("docs/perf-baseline.md");
  assert.match(doc, /rc32-tasks481-500 Node baseline \(GM493/);
  const section = doc.slice(doc.indexOf("rc32-tasks481-500 Node baseline"));
  assert.match(section, /not FPS/);
  assert.match(section, /Node-side timings only/);
  assert.match(section, /content load/i);
  assert.match(section, /256 KB/);
});

test("494 GM388 open index aligned with the 25 GAP scenes, split rc51", () => {
  assert.equal(REACH.GAP_SCENES.length, 0, "no GAP scenes remain (rc51 split)");
  const queue = read("docs/story-review-queue.md");
  const index = queue.slice(queue.indexOf("## Open index (GM388")).replace(/\s+/g, " ");
  const FORMER_GAP = [102, 104, 106, 107, 108, 109, 111, 112, 117, 118, 119, 127, 151, 154, 161, 163, 164, 171, 172, 179, 183, 186, 188, 190, 209];
  assert.ok(index.includes(FORMER_GAP.join(", ")), "historical 25-scene GAP list kept in GM388 index");
  assert.ok(index.includes("Resolved rc51"), "rc51 split resolution recorded");
  assert.ok(index.includes("290 wired / 0 GAP-covered /"), "rc51 reachability totals in index");
  assert.deepEqual(REACH.UNWIRED_SCENES, [24, 35, 37], "documented unwired unchanged");
});

test("495 act3-8 manifest Wired column in sync with GROK_SCENES", () => {
  const rows = [...read("docs/act3-8-manifest.md").matchAll(/^\| (\d+) \| .*? \| (yes|no) \| (yes|no) \|/gm)]
    .map((m) => [Number(m[1]), m[3]]);
  assert.equal(rows.length, 139, "scenes 78-216");
  assert.deepEqual(rows.map(([n]) => n), Array.from({ length: 139 }, (_, i) => 78 + i));
  const wired = new Set(Object.values(SC.GROK_SCENES));
  for (const [n, w] of rows) assert.equal(w === "yes", wired.has(n), `scene ${n} Wired=${w} vs GROK_SCENES`);
  assert.deepEqual(rows.filter(([, w]) => w === "no").map(([n]) => n),
    REACH.GAP_SCENES.filter((n) => n >= 78 && n <= 216), "unwired rows are exactly the GAP scenes");
});

test("496 README lists current build tag + release-check command", () => {
  assert.equal(BUILD_TAG, "rc51-sigma-gap25");
  const readme = read("README.md");
  assert.ok(readme.includes("Build tag: `rc51-sigma-gap25`"), "README current tag");
  for (const cmd of ["npm test", "node scripts/release-check.mjs --run", "npm run typecheck", "npm run smoke"])
    assert.ok(readme.includes(cmd), `README lists ${cmd}`);
  assert.match(read("docs/RELEASE_NOTES.md"), /Current build tag: `rc51-sigma-gap25`/);
  assert.match(read("docs/batch2-release-notes.md"), /tasks 481–500 \(rc32-tasks481-500\)/);
});

test("497 Conversation Log/Journal/Bonds/Phone/Map open+close, story flags unchanged", () => {
  const save = mk({ act2_s077_done: true, act3_s078_done: true });
  const flagsBefore = { ...save.flags };
  const reset = (mode) => useGame.setState({ save: useGame.getState().save ?? save, mode, node: null,
    popup: null, toast: null, postWheel: null, banner: null, log: [], logOpen: false,
    ending: null, results: null, panelReturn: null, phaseInputLocked: false });
  useGame.setState({ save, mode: "dialogue", node: "computer", popup: null, postWheel: null, logOpen: false, panelReturn: null });
  for (let i = 0; i < 2; i++) {
    useGame.getState().openLog();
    assert.equal(useGame.getState().logOpen, true, "Conversation Log opens");
    useGame.getState().closeLog();
    assert.equal(useGame.getState().logOpen, false, "Conversation Log closes");
  }
  reset("play");
  for (const panel of ["journal", "bonds", "phone", "map"]) {
    useGame.getState().setMode(panel);
    assert.equal(useGame.getState().mode, panel, `${panel} opens`);
    useGame.getState().closePanels();
    assert.equal(useGame.getState().mode, "play", `${panel} closes back to play`);
  }
  assert.deepEqual(useGame.getState().save.flags, flagsBefore, "story flags unchanged by panels");
});

test("498/500 audit lists owner decisions undecided + GAP scenes + held items", () => {
  const audit = read("docs/batch6-tasks481-500-audit.md");
  for (const s of ["Invite labels", "Dream Floor conflicts", "Scenes 43–45", "T2 armor",
    "Confusion", "SFX swaps", "Special-ending thresholds", "Difficulty preview",
    "Parents' house", "Alex shoulder upload", "none decided", "still open"])
    assert.ok(audit.includes(s), `498 lists open decision: ${s}`);
  assert.ok(audit.replace(/\s+/g, " ").includes(REACH.GAP_SCENES.join(", ")),
    "500 lists remaining GAP scenes");
  assert.match(audit, /PARKS_SAMPLE_ON=false/);
  assert.match(audit, /WCD-2780 held/);
  assert.match(audit, /pending upload/);
  const pending = read("docs/pending-gabriel-decisions.md");
  for (const s of ["Invite-label stubs", "Dream Floor conflicts", "Scenes 43-45",
    "T2 armor", "Task 91 SFX swaps", "difficulty", "Parents' house", "Alex shoulder"])
    assert.ok(pending.includes(s), `pending doc still lists: ${s}`);
});

test("approvals preserved: gifts $25-$150/1-per-woman-5-days/+5, thresholds, held items", () => {
  assert.equal(G.GIFTS.length, 16, "16-gift variety catalogue");
  for (const g of G.GIFTS) assert.ok(g.price >= 25 && g.price <= 150, `${g.id} $${g.price} in $25-$150`);
  assert.equal(G.GIFT_COOLDOWN_DAYS, 5);
  assert.equal(G.GIFT_AFFINITY, 5);
  assert.equal(ED.TRUE_RULE.minAffinityAll, 320, "TRUE all >= +320");
  assert.equal(ED.BANDS.good, 290, "Good >= +290");
  assert.equal(ED.BANDS.bad, -150, "Bad <= -150");
  assert.equal(SA.PARKS_SAMPLE_ON, false);
  assert.equal(SA.HOTDOG_2780_SLOT.url, null, "WCD-2780 held");
});

test("499 gold-master gate composition present (run standalone, not in-suite)", () => {
  const names = RC.RELEASE_STEPS.map((s) => s.name);
  for (const s of ["typecheck", "npm test", "build (cloudflare_pages)", "publish smoke",
    "Anya BT", "Riley BT", "lock regression"])
    assert.ok(names.includes(s), `gate step: ${s}`);
  assert.ok(read("README.md").includes("WCD_SMOKE_ONLINE=1"), "online smoke documented");
  assert.match(read("docs/batch6-tasks481-500-audit.md"), /rc32-tasks481-500/);
});

test("500 build tag rc33 (current)", () => { assert.match(read("src/game/build.ts"), /rc51-sigma-gap25/); });
