// Story Batch 6 slice 5 (tasks 581-600): legacy save matrices, bundle
// hygiene, canon guards, doc sync, gold-master gate. Gabriel approvals
// supersede the old holds in the task file: Dreamstone heal / Dreamage
// currency with no stat boost, grid-combat defeat rule, home-gate wheels,
// parents' interior wired, 153-cover, transport bus < train < Uber/taxi
// distance-scaled with Olivia/Amber/Sarah Uber bump, Alex R2 uploaded,
// GAP 89/90 wired, gifts $25-150 variety 1/woman/5days, thresholds
// TRUE>=+320 Good>=+290 Bad<=-150, PARKS_SAMPLE_ON=false, WCD-2780 held
// awaiting Assets Dev (Dec 31). Zero invented canon prose; no story line
// changed in this slice (hash-pinned below).
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync, existsSync } from "node:fs"; import { createHash } from "node:crypto";
register("./ts-loader.mjs", import.meta.url);
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
globalThis.Audio = class { constructor() { this.volume = 1; this.loop = false; this.paused = true; } play() { return Promise.resolve(); } pause() {} };
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden: false, addEventListener() {}, documentElement: { style: {}, dataset: {} } };
const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts");
const SC = await import("../src/game/scenes.ts");
const SLOTS = await import("../src/game/save-slots.ts");
const PACKS = await import("../src/game/story-packs.ts");
const SA = await import("../src/game/storefront-assets.ts");
const AU = await import("../src/game/asset-url.ts");
const ED = await import("../src/game/endings.data.ts");
const G = await import("../src/game/gifts.ts");
const NB = await import("../src/game/neighborhoods.ts");
const LOC = await import("../src/game/story-loc.gen.ts");
const RC = await import("./release-check.mjs");
const { BUILD_TAG } = await import("../src/game/build.ts");
const { useGame } = await import("../src/game/store.ts");
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const exists = (p) => existsSync(new URL("../" + p, import.meta.url));
const sha = (p) => createHash("sha256").update(readFileSync(new URL("../" + p, import.meta.url))).digest("hex");
const pad = (n) => String(n).padStart(3, "0");
const WOMEN = ["riley", "amber", "lily", "anya", "jess", "sarah", "olivia"];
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
const through = (upto) => {
  const flags = { act2_s077_done: true };
  for (const n of SEQ) { if (n > upto) break; flags[doneFlag(n)] = true; if (HOME[n]) flags[`${HOME[n]}_home_played`] = true; }
  return flags;
};
const resetStore = (save, extra = {}) => useGame.setState({ save, mode: "play", node: null, popup: null, toast: null, postWheel: null, banner: null, log: [], logOpen: false, ending: null, results: null, panelReturn: null, phaseInputLocked: false, ...extra });
const memStorage = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), _m: m }; };

test("581 legacy matrix: pre-ed5cd7d / pre-4abe2a1 / rc24 / pre-Act-VIII / pre-gate fixtures load, flags kept, turn-aways permanent, no soft-lock", () => {
  const fixtures = {
    "pre-ed5cd7d": mk({ act2_s077_done: true, amber_home_turnaway: true, amber_home_done: true }, 0,
      { version: 1, affinity: { riley: 100, amber: -20, lily: 0, anya: 55, jess: 20, sarah: 20, olivia: 20 } }),
    "pre-4abe2a1": mk({ act2_s077_done: true, sarah_home_turnaway: true, sarah_home_done: true,
      anya_room_done: true, jess_room_done: true, sarah_room_done: true, olivia_room_done: true,
      amber_return: true, lily_return: true, olivia_room: true }, 0),
    "rc24-collapsed-chains": mk({ ...through(100), act4_s101_done: true }, 0),
    "pre-Act-VIII": mk({ ...through(190), lily_home_turnaway: true, jess_home_turnaway: true }, 0),
    // Pre-gate old save: reached Amber's home gate era with no gate flags at
    // all; not grandfathered, the gate still resolves on play.
    "pre-gate": mk({ ...through(82) }, -100),
  };
  for (const [name, fixture] of Object.entries(fixtures)) {
    const loaded = L.normalizeSave(structuredClone(fixture));
    assert.ok(L.activeStoryScene(loaded), `${name}: activeStoryScene non-null (no soft-lock)`);
    for (const padFlag of ["amber_return", "lily_return", "olivia_room"])
      assert.equal(loaded.flags[padFlag], undefined, `${name}: legacy padding ${padFlag} stripped`);
    // Reloading the normalized save is stable (idempotent migration chain).
    const again = L.normalizeSave(structuredClone(loaded));
    assert.deepEqual(again.affinity, loaded.affinity, `${name}: affinity stable on reload`);
    assert.equal(L.activeStoryScene(again)?.scene, L.activeStoryScene(loaded)?.scene, `${name}: active scene stable`);
  }
  assert.ok(L.normalizeSave(fixtures["pre-ed5cd7d"]).flags.amber_home_turnaway, "pre-ed5cd7d turn-away permanent");
  const room = L.normalizeSave(fixtures["pre-4abe2a1"]);
  assert.ok(room.flags.sarah_home_turnaway && room.flags.olivia_room_done, "pre-4abe2a1 history kept");
  const rc24 = L.normalizeSave(fixtures["rc24-collapsed-chains"]);
  assert.equal(L.activeStoryScene(rc24)?.scene, 101, "rc24 partial chain replays at 101");
  const pre8 = L.normalizeSave(fixtures["pre-Act-VIII"]);
  assert.ok(pre8.flags.lily_home_turnaway && pre8.flags.jess_home_turnaway, "pre-Act-VIII turn-aways permanent");
  assert.ok(L.activeStoryScene(pre8).scene >= 191, "pre-Act-VIII resumes in Act VIII");
  const preGate = L.normalizeSave(fixtures["pre-gate"]);
  assert.equal(preGate.flags.amber_home_turnaway, undefined, "pre-gate: no grandfathered turn-away");
  assert.equal(preGate.flags.amber_home_played, undefined, "pre-gate: no grandfathered pass");
  console.log(`581 fixtures=${Object.keys(fixtures).length} softLocks=0 paddingStripped=3/3`);
});

test("582 affinity migration once: v1 -20..100 migrates into -500..+500, v2 saves never re-migrated", () => {
  const v1 = mk({ act2_s077_done: true }, 0,
    { version: 1, affinity: { riley: 100, amber: -20, lily: 0, anya: 55, jess: -20, sarah: 100, olivia: 37 } });
  const once = L.normalizeSave(structuredClone(v1));
  assert.equal(once.version, 2, "v1 stamps v2");
  assert.deepEqual(once.affinity, { riley: 100, amber: -20, lily: 0, anya: 55, jess: -20, sarah: 100, olivia: 37 },
    "keep-mode migration preserves points inside the v2 range");
  const twice = L.normalizeSave(structuredClone(once));
  assert.deepEqual(twice.affinity, once.affinity, "second load does not migrate again");
  // A genuine v2 save at the extremes is clamped, never rescaled.
  const v2 = mk({}, 0, { version: 2, affinity: { riley: 500, amber: -500, lily: 320, anya: 290, jess: -150, sarah: 999, olivia: -999 } });
  const v2out = L.normalizeSave(structuredClone(v2));
  assert.deepEqual(v2out.affinity, { riley: 500, amber: -500, lily: 320, anya: 290, jess: -150, sarah: 500, olivia: -500 },
    "v2 values clamp to -500..+500 only");
  assert.deepEqual(L.normalizeSave(structuredClone(v2out)).affinity, v2out.affinity, "v2 reload stable");
  console.log("582 v1->v2 once, v2 clamp-only, reload stable");
});

test("583 Act I v4.2b marker-only: marker stamped once, lockout replies live, riley_cold stays, migration not applied", () => {
  const save = mk({ riley_cold: true, act1_s001_done: true }, 42);
  const out = PACKS.migrateAct1V42b(structuredClone(save));
  assert.equal(out.flags[PACKS.ACT1_V42B_BUILD_FLAG], true, "marker stamped");
  assert.equal(out.flags.riley_cold, true, "riley_cold kept");
  assert.deepEqual(out.affinity, save.affinity, "zero affinity change");
  const { [PACKS.ACT1_V42B_BUILD_FLAG]: _m, ...rest } = out.flags;
  assert.deepEqual(rest, save.flags, "no scene flag set or cleared besides the marker");
  assert.equal(PACKS.migrateAct1V42b(out), out, "second call is a no-op (same object)");
  // Lockout replies the pack migration would reopen are still live choices.
  const beat = (who, id) => C.THREADS.find((t) => t.id === who).beats.find((b) => b.id === id);
  assert.deepEqual(beat("riley", "riley_1").choices.map((c) => c.id), ["alive", "scary", "wrong"], "riley_1 lockout replies live");
  assert.equal(beat("riley", "riley_1").blockFlag, "riley_cold", "riley_cold still blocks the thread");
  for (const [who, id] of [["lily", "lily_1"], ["amber", "amber_1"], ["sarah", "sarah_1"]])
    assert.ok(beat(who, id)?.choices.length >= 3, `${id} replies live`);
  // normalizeSave runs the marker in its chain and keeps riley_cold.
  const norm = L.normalizeSave(structuredClone(save));
  assert.equal(norm.flags[PACKS.ACT1_V42B_BUILD_FLAG], true, "normalizeSave stamps marker");
  assert.equal(norm.flags.riley_cold, true, "normalizeSave keeps riley_cold");
  console.log("583 marker-only, lockout replies live, riley_cold kept");
});

test("584 turn-away state in old saves: pre-502/503 flags load unchanged, no invented text on reload or replay", () => {
  // A save made before the banner change: Act VIII turn-aways already
  // resolved (flags/skips stamped), Lily 214 turned away, Olivia 205 too.
  let old = mk({ ...through(191) }, -100);
  for (const n of [192, 193, 195, 197, 201, 205, 208, 214]) old = L.applyAct8TurnAway(old, n);
  const flagsBefore = { ...old.flags };
  const loaded = L.normalizeSave(structuredClone(old));
  for (const [k, v] of Object.entries(flagsBefore))
    assert.equal(loaded.flags[k], v, `flag ${k} unchanged by reload`);
  resetStore(loaded);
  assert.equal(useGame.getState().banner, null, "no banner resurrected on reload");
  assert.deepEqual(useGame.getState().log, [], "no log text resurrected on reload");
  // Replaying a silent gate from a pre-502 state: flags/skips only.
  for (const n of [192, 193, 195, 197, 201, 208]) {
    resetStore(L.normalizeSave(mk({ ...through(n - 1) }, -100)));
    useGame.getState().openTalk(`act8_s${pad(n)}`);
    const st = useGame.getState();
    assert.ok(!String(st.banner ?? "").includes("turned Alex away"), `${n}: no invented banner`);
    assert.ok(!st.log.some((e) => String(e.text ?? "").includes("turned Alex away")), `${n}: no invented log line`);
    assert.equal(st.save.flags[`act8_s${pad(n)}_done`], true, `${n}: gate resolved`);
  }
  // Lily 214 / Olivia 205 show only the approved lines.
  resetStore(L.normalizeSave(mk({ ...through(213) }, -100)));
  useGame.getState().openTalk("act8_s214");
  assert.equal(useGame.getState().banner, LOC.loc("LOC_S214_LILY_TURNAWAY_02"), "214 approved line");
  resetStore(L.normalizeSave(mk({ ...through(204) }, -100)));
  useGame.getState().openTalk("act8_s205");
  assert.ok(useGame.getState().banner.includes(LOC.loc("LOC_S205_OLIVIA_TURNAWAY_01")), "205 approved line");
  console.log("584 old turn-away flags unchanged, silent gates silent, 205/214 approved only");
});

test("585 slot isolation: three routes in slots 1-3 load with no leakage of flags/affinity/giftLastDay/phone", () => {
  const storage = memStorage();
  const routes = {
    1: mk({ ...through(119), amber_home_played: true }, 350, { day: 40, giftLastDay: { amber: 38 }, phoneRead: { amber_1: true } }),
    2: mk({ ...through(216), act9_hold_on_done: true, alexa_hold_on: true }, 320, { day: 90, giftLastDay: { lily: 88 }, phoneRead: { lily_1: true } }),
    3: mk({ ...through(191), amber_home_turnaway: true, sarah_home_turnaway: true, lily_home_turnaway: true, jess_home_turnaway: true }, -200,
      { day: 70, giftLastDay: { riley: 65 }, phoneRead: { riley_1: true } }),
  };
  for (const [id, save] of Object.entries(routes)) assert.ok(SLOTS.writeSlot(Number(id), save, { storage }), `slot ${id} written`);
  for (const [id, save] of Object.entries(routes)) {
    const back = SLOTS.readSlot(Number(id), storage);
    assert.equal(back.state, "used", `slot ${id} used`);
    const loaded = L.normalizeSave(structuredClone(back.record.save));
    assert.deepEqual(loaded.affinity, save.affinity, `slot ${id} affinity isolated`);
    assert.deepEqual(loaded.giftLastDay, save.giftLastDay, `slot ${id} giftLastDay isolated`);
    assert.deepEqual(loaded.phoneRead, save.phoneRead, `slot ${id} phone state isolated`);
    assert.equal(loaded.day, save.day, `slot ${id} day isolated`);
  }
  const s1 = L.normalizeSave(SLOTS.readSlot(1, storage).record.save);
  const s2 = L.normalizeSave(SLOTS.readSlot(2, storage).record.save);
  const s3 = L.normalizeSave(SLOTS.readSlot(3, storage).record.save);
  assert.ok(!s1.flags.act9_hold_on_done && !s1.flags.amber_home_turnaway, "slot1 has no slot2/3 flags");
  assert.ok(s2.flags.act9_hold_on_done && !s2.flags.amber_home_turnaway, "slot2 Hold On only");
  assert.ok(s3.flags.amber_home_turnaway && !s3.flags.act9_hold_on_done, "slot3 turn-aways only");
  console.log("585 slots 1-3 isolated: flags/affinity/giftLastDay/phone/day");
});

test("586 corrupt slots: corrupt/missing data rejected as damaged/empty without wiping good slots", () => {
  const storage = memStorage();
  const good = mk({ ...through(100), amber_home_turnaway: true }, 123, { day: 33 });
  SLOTS.writeSlot(1, good, { storage });
  SLOTS.writeSlot(3, mk({ ...through(190) }, -50, { day: 60 }), { storage });
  storage.setItem(SLOTS.slotKey(2), "{not json");
  assert.equal(SLOTS.readSlot(2, storage).state, "damaged", "invalid JSON is damaged");
  assert.equal(SLOTS.readSlot("auto", storage).state, "empty", "missing autosave is empty");
  storage.setItem(SLOTS.slotKey(2), JSON.stringify({ v: 1, savedAt: "2026-12-27T00:00:00.000Z", play_seconds: 0, sceneIndex: 5, save: { day: "x" } }));
  assert.equal(SLOTS.readSlot(2, storage).state, "damaged", "wrong-shape record is damaged");
  storage.setItem(SLOTS.slotKey(2), JSON.stringify(null));
  assert.equal(SLOTS.readSlot(2, storage).state, "damaged", "null record is damaged");
  // Good slots survive every corrupt read, story flags intact.
  const back1 = SLOTS.readSlot(1, storage);
  assert.equal(back1.state, "used", "slot1 survives");
  assert.ok(L.normalizeSave(back1.record.save).flags.amber_home_turnaway, "slot1 turn-away flag survives");
  assert.equal(SLOTS.readSlot(3, storage).state, "used", "slot3 survives");
  assert.equal(SLOTS.listSlots(storage).filter((s) => s.state === "used").length, 2, "exactly the 2 good slots usable");
  console.log("586 corrupt=damaged, missing=empty, good slots untouched");
});

test("587 save budget: late-game save under 256 KB, reloads scene/flags/affinity/gear/bag/tally/giftLastDay", () => {
  const journal = Array.from({ length: 120 }, (_, i) => ({ id: `j${i}`, title: `Entry ${i}`, body: "x".repeat(120) }));
  const late = mk({ ...through(216) }, 340, {
    day: 120, scene: "basement", journal, money: 999, stones: 40, dreamStones: 12, dreamCoins: 72,
    gear: { weapon: "spear", head: "cap", chest: "coat", arms: null, legs: "jeans", feet: "boots" },
    bag: [{ id: "food", qty: 9 }, { id: "chocolate", qty: 4 }, { id: "sword", qty: 1 }],
    giftLastDay: { riley: 118, amber: 115, lily: 119 },
    tally: { firstMet: [...WOMEN], noShows: 3 },
  });
  const bytes = Buffer.byteLength(JSON.stringify(late), "utf8");
  assert.ok(bytes < 256 * 1024, `late save ${bytes} bytes < 256 KB`);
  const storage = memStorage();
  SLOTS.writeSlot(1, late, { storage });
  const loaded = L.normalizeSave(structuredClone(SLOTS.readSlot(1, storage).record.save));
  assert.equal(loaded.scene, "basement", "scene reloads");
  assert.equal(loaded.flags.act8_s216_done, true, "late flags reload");
  assert.deepEqual(loaded.affinity, late.affinity, "affinity reloads");
  assert.deepEqual(loaded.gear, late.gear, "gear reloads");
  assert.deepEqual(loaded.bag, late.bag, "bag reloads");
  assert.equal(loaded.tally.noShows, 3, "tally reloads");
  assert.deepEqual(loaded.tally.firstMet, WOMEN, "firstMet reloads");
  assert.deepEqual(loaded.giftLastDay, late.giftLastDay, "giftLastDay reloads");
  console.log(`587 late save bytes=${bytes} budget=${256 * 1024}`);
});

test("588 bundle hygiene without dist dependence: R2-only assets, publish trim, budget gate; built outputs checked when present", () => {
  // Source-level hygiene (holds on a clean box with no dist/.output):
  assert.equal(AU.R2_ASSET_BASE, "https://pub-a669fd60237044f5adcf7d75c30f8eb2.r2.dev", "single catalogued R2 base");
  assert.equal(AU.assetUrl("/models/alex.glb"), `${AU.R2_ASSET_BASE}/models/alex.glb`, "models resolve to R2");
  assert.equal(AU.assetUrl("/audio/sfx/x.mp3"), `${AU.R2_ASSET_BASE}/audio/sfx/x.mp3`, "audio resolves to R2");
  const vite = read("vite.config.ts");
  for (const pat of ["public/models/**", "public/art/**", "public/audio/**"])
    assert.ok(vite.includes(pat), `publish trim ignores ${pat}`);
  assert.equal(RC.BUNDLE_BUDGET_BYTES, 10_000_000, "bundle budget 10 MB");
  assert.equal(RC.withinBundleBudget({ exists: false, bytes: 0, glbs: 0, audio: 0 }), false, "absent output never passes as in-budget");
  assert.equal(RC.withinBundleBudget({ exists: true, bytes: 9_999_999, glbs: 0, audio: 0 }), true, "under budget, 0 GLB/audio passes");
  assert.equal(RC.withinBundleBudget({ exists: true, bytes: 100, glbs: 1, audio: 0 }), false, "any GLB fails");
  assert.equal(RC.withinBundleBudget({ exists: true, bytes: 100, glbs: 0, audio: 1 }), false, "any audio fails");
  // When a build exists locally, it must actually be inside the budget.
  const seen = [];
  for (const dir of ["dist", ".output"]) {
    const st = RC.outputStats(dir);
    if (st.exists) { assert.ok(RC.withinBundleBudget(st), `${dir}: ${st.bytes} bytes, ${st.glbs} GLB, ${st.audio} audio`); seen.push(`${dir}=${st.bytes}`); }
  }
  console.log(`588 source hygiene ok; built outputs present: ${seen.join(" ") || "none (clean box)"}`);
});

test("589 originals untouched: prose hash-pinned when present, no beats file wired or edited", (t) => {
  if (!exists("docs/story/WCD_Story_Prose.txt")) { t.skip("canon prose held untracked: docs/story/WCD_Story_Prose.txt absent"); return; }
  // 41e5092 is not an object in this repo and the prose file is untracked,
  // so the guard is a hash pin of the prose as received: any edit fails.
  assert.equal(sha("docs/story/WCD_Story_Prose.txt"),
    "9642c658bd5045e2d6caf5e73478fa992d52c4d7918f7f611cd5a69e80d6d7ce", "WCD_Story_Prose.txt unchanged");
  assert.ok(!exists("docs/story/WCD_Story_Beats.txt"), "no beats file present to edit");
  console.log("589 prose sha256 pinned, beats absent");
});

test("590 canon prose diff guard: wired story gen files hash-pinned, only approved display lines, Lily 26 restored", () => {
  const pins = {
    "src/game/act2.gen.ts": "244016e162409b3393c125c59cc9a3517b92246ba194b3d506d57bc717307195",
    "src/game/act3.gen.ts": "e1743bbbb05ffadd9eb527ab97ea2e72615d2b070eff9c7b1359f5a45c4ace99",
    "src/game/act4-5.gen.ts": "2b70db410461389bb53688746eb1ea6eb15e12973605c395eb3ae6f6b4a8fc6d", // rc51 GAP-25 split (lines partitioned verbatim)
    "src/game/act5-7.gen.ts": "55aa73e4a89eca81bb23af42d0c497dd4f664a4516a2bda0da2180f4c1aa1b09", // rc51 split
    "src/game/act8.gen.ts": "09900708d8ab538c8495174707b51c732f745933a4ff9f2796e545bd8b0a2165", // rc51 split (209)
    "src/game/act9-10.gen.ts": "f7cea497925fb681df24ca02c54dd8374e8258147aab5c89924b9ddbfd205ef9",
    "src/game/story-loc.gen.ts": "41612e1333b310f196626f0d2221d1ba0ef5d33c986ee0fb65d66fa1a01f0c37",
    "src/game/dialogue.gen.ts": "9fcfe56046543ecb82244670c2323558729f4091815eb1648c3ffff01a9e585d",
    "src/game/endings.canon.gen.ts": "1b9b37c472087f70bd5a5584ef909f04da39676188d491ff624c059eeb2ca9fa",
  };
  for (const [p, h] of Object.entries(pins)) assert.equal(sha(p), h, `${p} unchanged in this batch`);
  const content = read("src/game/content.ts");
  assert.equal(content.split("You're a cute mess, though.").length - 1, 2, "Lily 26 restored in both places (512)");
  assert.ok(!content.includes("You're a mess I don't mind"), "unapproved Lily 26 reword absent");
  assert.ok(!read("src/game/store.ts").includes("turned Alex away. (Scene"), "invented Act VIII banner absent (503)");
  console.log(`590 gen pins=${Object.keys(pins).length} changedLines=0 (512/502 already landed)`);
});

test("591 ADAPTED allowlist: only approved turn-away lines display, unapproved Act VIII ADAPTED stays data-only", () => {
  const store = read("src/game/store.ts");
  // Displayed: Olivia 205 trio + Lily 214 _02 only.
  for (const key of ["LOC_S205_OLIVIA_TURNAWAY_01", "LOC_S205_OLIVIA_TURNAWAY_02", "LOC_S205_ALEX_TURNAWAY_03", "LOC_S214_LILY_TURNAWAY_02"])
    assert.ok(store.includes(key), `${key} displayed (approved)`);
  for (const key of ["LOC_S214_LILY_TURNAWAY_01", "LOC_S214_ALEX_TURNAWAY_03"])
    assert.ok(!store.includes(key), `${key} stays hidden`);
  // The other Act VIII gates' ADAPTED loc lines exist as data only: no
  // display path in store/logic references them.
  const logic = read("src/game/logic.ts");
  for (const n of [192, 193, 195, 197, 201, 208]) {
    const keys = Object.keys(LOC.LOC ?? {}).filter((k) => k.startsWith(`LOC_S${n}_`));
    for (const k of keys) assert.ok(!store.includes(k) && !logic.includes(k), `${k} data-only, not displayed`);
  }
  assert.equal(LOC.loc("LOC_S214_LILY_TURNAWAY_02"), "Tonight it doesn't feel like a thank-you. It feels like a habit.");
  console.log("591 allowlist: 205 trio + 214_02 displayed; 192/193/195/197/201/208 data-only");
});

test("592 manifest sync: act3-8 Wired column matches GROK_SCENES, GAP 89/90 wired, 25 GAP split rc51", () => {
  const rows = [...read("docs/act3-8-manifest.md").matchAll(/^\| (\d+) \|[^|]*\|[^|]*\| (yes|no) \|/gm)]
    .map((m) => ({ scene: Number(m[1]), wired: m[2] === "yes" }));
  assert.equal(rows.length, 139, "manifest rows 78-216");
  const wiredScenes = new Set(Object.values(SC.GROK_SCENES).filter((n) => n >= 78 && n <= 216));
  for (const r of rows) assert.equal(r.wired, wiredScenes.has(r.scene), `scene ${r.scene} Wired column`);
  for (const n of [89, 90]) assert.ok(wiredScenes.has(n), `GAP ${n} wired (Gabriel approval)`);
  assert.deepEqual(rows.filter((r) => !r.wired).map((r) => r.scene), [], "no unwired rows in 78-216 (rc51 split)");
  console.log(`592 manifest rows=${rows.length} wired=${wiredScenes.size} gap=0 (rc51)`);
});

test("593 review queue sync: rc24 trade-off, journal note, Lily 26 recorded; GAP index matches the 25 GAP scenes", () => {
  const q = read("docs/story-review-queue.md");
  assert.match(q, /rc24 collapsed-chain trade-off \(506/, "506 rc24 entry");
  for (const n of [101, 103, 105, 110, 116, 126, 160, 162]) assert.ok(q.includes(String(n)), `rc24 group ${n} named`);
  assert.match(q, /Journal turn-away note \(516, system status text\)/, "516 journal note listing");
  assert.match(q, /Lily 26 \(512\/539\)/, "539 Lily 26 record");
  assert.ok(q.includes("You're a cute mess, though."), "Lily 26 line recorded");
  const gapBlock = q.match(/Full GAP list \(25\): ([\s\S]*?)Reachability/);
  assert.ok(gapBlock, "GAP index line present");
  const listed = [...gapBlock[1].matchAll(/\d+/g)].map((m) => Number(m[0]));
  assert.deepEqual(listed, GAP, "GAP index matches the 25 GAP scenes (89/90 wired, no longer GAP)");
  console.log("593 queue: 506/516/539 present, GAP index=25 exact");
});

test("594 pending decisions truthful: open items still open, Gabriel approvals recorded as decided, no stale holds", () => {
  const p = read("docs/pending-gabriel-decisions.md");
  for (const open of ["Invite-label stubs", "Scenes 43-45 identification", "T2 armor / Mirror Self Confusion",
    "Task 91 SFX swaps", "SIGMA/LONER/LOSER", "difficulty"])
    assert.ok(p.includes(open), `still open: ${open}`);
  for (const decided of ["Dreamstone heal or Dreamage currency, no stat boost", "grid",
    "home-gate wheels/pop-ups", "parents' house R2 interior wired", "153-cover",
    "bus < L train < Uber/taxi", "Olivia/Amber/Sarah", "GAP 89/90 wired",
    "uploaded to R2", "PARKS_SAMPLE_ON=false", "WCD-2780"])
    assert.ok(p.includes(decided), `decided/held truthfully: ${decided}`);
  for (const stale of ["pending upload", "taxi fare formula", "no safe R2 write route"])
    assert.ok(!p.includes(stale), `stale hold removed: ${stale}`);
  const q = read("docs/story-review-queue.md");
  for (const stale of ["pending upload", "90-cover", "Parents' house interior GLBs on R2 unwired"])
    assert.ok(!q.includes(stale), `queue stale hold removed: ${stale}`);
  console.log("594 pending truthful: 6 open groups, approvals decided, stale holds gone");
});

test("595 held assets truthful: PARKS off, WCD-2780 unwired awaiting Assets Dev, Alex R2 uploaded, approvals live", () => {
  assert.equal(SA.PARKS_SAMPLE_ON, false, "PARKS_SAMPLE_ON=false");
  assert.equal(PACKS.PARKS_SAMPLE_ON, false, "story-packs re-export false");
  assert.equal(SA.HOTDOG_2780_SLOT.url, null, "WCD-2780 url null");
  assert.equal(SA.HOTDOG_2780_SLOT.sha256, null, "WCD-2780 sha256 null");
  assert.equal(SA.assetById("WCD-2780"), null, "WCD-2780 unplaced");
  assert.ok(!SA.PARKS_SAMPLE.some((x) => x.id === "WCD-2780"), "WCD-2780 not in parks sample");
  const audit = read("docs/story-batch6-slice5-audit.md");
  assert.match(audit, /WCD-2780`? held\s+awaiting Assets Dev \(Dec 31\)/, "2780 hold recorded with date");
  // Alex shoulder swap is uploaded, not pending: the swapped model is what loads.
  assert.ok(read("src/game/city-view.tsx").includes('assetUrl("/models/alex.glb")'), "Alex loads models/alex.glb from R2");
  // Transport approval live: bus < train < Uber at every distance, bump set exact.
  const hood = NB.HOODS.find((h) => Math.hypot(h.x, h.z) > 60) ?? NB.HOODS[0];
  assert.ok(NB.busFare(0, 0, hood) < NB.trainFare(0, 0, hood), "bus < train");
  assert.ok(NB.trainFare(0, 0, hood) < NB.taxiFare(0, 0, hood), "train < Uber");
  assert.deepEqual([...NB.LUXURY_ARRIVAL_WOMEN].sort(), ["amber", "olivia", "sarah"], "Uber bump only Olivia/Amber/Sarah");
  assert.equal(NB.UBER_ARRIVAL_AFFINITY, 1, "Uber bump +1");
  console.log("595 PARKS off, 2780 held Dec 31, Alex R2 live, transport ordering live");
});

test("596 dec19 locks suite exists and is wired into release-check (9/9 recorded in audit)", () => {
  assert.ok(exists("scripts/dec19-locks.test.mjs"), "dec19-locks suite exists");
  const locks = read("scripts/dec19-locks.test.mjs");
  assert.ok((locks.match(/^test\(/gm) ?? []).length >= 9, "dec19 suite carries its lock tests");
  assert.ok(RC.RELEASE_STEPS.some((s) => s.name === "lock regression"), "release-check runs dec19 locks");
  assert.match(read("docs/story-batch6-slice5-audit.md"), /dec19 locks 9\/9/, "audit records 9/9");
  console.log("596 dec19 suite present + release-gated");
});

test("597 pack suites exist: Anya BT + Riley BT wired into release-check, counts recorded in audit", () => {
  for (const p of ["docs/story-packs/anya_pre52_v3_3/tests/anya_pre52_bt.test.mjs",
    "docs/story-packs/riley_pre65_v3/tests/riley_pre65_bt.test.mjs"])
    assert.ok(exists(p), `${p} exists`);
  for (const name of ["Anya BT", "Riley BT"])
    assert.ok(RC.RELEASE_STEPS.some((s) => s.name === name), `release-check runs ${name}`);
  const audit = read("docs/story-batch6-slice5-audit.md");
  assert.match(audit, /Anya BT 54 pass \/ 0 fail \/ 2 todo/, "audit records Anya BT counts");
  assert.match(audit, /Riley BT 37\/37/, "audit records Riley BT counts");
  console.log("597 Anya/Riley BT present + release-gated");
});

test("598 build tag and docs: rc51-sigma-gap25 in build/README/release notes, audit records counts and sizes", () => {
  assert.equal(BUILD_TAG, "rc51-sigma-gap25");
  assert.match(read("README.md"), /Build tag: `rc51-sigma-gap25`/, "README current tag");
  assert.match(read("docs/RELEASE_NOTES.md"), /Current build tag: `rc51-sigma-gap25`/, "release notes current tag");
  assert.match(read("docs/RELEASE_NOTES.md"), /## rc45-story581-600 \(Story Batch 6 slice 5, tasks 581-600\)/, "release notes slice 5 section");
  const audit = read("docs/story-batch6-slice5-audit.md");
  assert.match(audit, /`npm test` local \d+ pass \/ 0 skip \/ 0 fail/, "audit records exact npm counts");
  assert.match(audit, /Cloudflare `dist` [\d,]+ bytes,\s+`\.output` [\d,]+ bytes/, "audit records measured bundle sizes");
  console.log("598 tag rc51-sigma-gap25 everywhere current");
});

test("599 gold-master gate composition: tsc, npm test, cloudflare build, smoke, BT, dec19 in release-check", () => {
  const names = RC.RELEASE_STEPS.map((s) => s.name);
  for (const name of ["typecheck", "npm test", "build (cloudflare_pages)", "publish smoke", "Anya BT", "Riley BT", "lock regression"])
    assert.ok(names.includes(name), `gate step: ${name}`);
  const cf = RC.RELEASE_STEPS.find((s) => s.name === "build (cloudflare_pages)");
  assert.equal(cf.env.NITRO_PRESET, "cloudflare_pages", "cloudflare preset");
  assert.match(read("docs/story-batch6-slice5-audit.md"), /release-check\.mjs --run` exit 0/, "audit records gate exit 0");
  console.log(`599 gate steps=${names.join(", ")}`);
});

test("600 final record: approvals/holds truthful, GAP remaining, owner decisions open, thresholds/gifts unchanged", () => {
  assert.equal(ED.TRUE_RULE.minAffinityAll, 320, "TRUE >= +320");
  assert.deepEqual({ ...ED.BANDS }, { good: 290, bad: -150 }, "Good >= +290 / Bad <= -150");
  assert.ok(G.GIFTS.length === 16 && G.GIFTS.every((g) => g.price >= 25 && g.price <= 150), "gifts 16, $25-150 variety");
  const audit = read("docs/story-batch6-slice5-audit.md");
  for (const n of [581, 585, 588, 591, 594, 595, 600]) assert.ok(audit.includes(String(n)), `audit records task ${n}`);
  assert.match(audit, /25 GAP\s+scenes remain covered by collapsed chains/, "remaining GAP recorded");
  assert.match(audit, /zero invented canon prose/i, "canon rule recorded");
  assert.match(audit, /PARKS_SAMPLE_ON=false/, "parks hold recorded");
  console.log("600 final record complete; holds/approvals truthful");
});
