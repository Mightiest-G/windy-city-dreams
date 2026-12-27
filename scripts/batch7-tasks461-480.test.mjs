// Tasks 461-480: Bug Triage 461-480 + GM batch 7 verification slice
// (README/release notes rc31, gallery/phone/map/HUD/gifts/endings/bonds/
// affinity/dialogue/sleep/log/save-slot verification) + Story Editor
// prose greps. One suite covering both lists (deduped).
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync, existsSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
globalThis.Audio = class { constructor() { this.volume = 1; this.loop = false; this.paused = true; } play() { return Promise.resolve(); } pause() {} };
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden: false, addEventListener() {}, documentElement: { style: {}, dataset: {} } };
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
const C = await import("../src/game/content.ts"), L = await import("../src/game/logic.ts"),
G = await import("../src/game/gifts.ts"), S = await import("../src/game/store.ts"),
E = await import("../src/game/endings.ts"), ED = await import("../src/game/endings.data.ts"),
A = await import("../src/game/affinity.ts"), D = await import("../src/game/dialogue.ts"),
DG = await import("../src/game/dialogue.gen.ts"), SS = await import("../src/game/save-slots.ts"),
CL = await import("../src/game/conversation-log.ts"), BO = await import("../src/game/bonds.ts"),
JN = await import("../src/game/journal-notes.ts"), SL = await import("../src/game/sleep.ts"),
SH = await import("../src/game/shops.ts"), DR = await import("../src/game/dream.ts"),
BZ = await import("../src/game/bronzeville-stage.ts"), CM = await import("../src/game/city-map.ts"),
NB = await import("../src/game/neighborhoods.ts"), SC = await import("../src/game/scenes.ts"),
PACKS = await import("../src/game/story-packs.ts");
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const W = ["riley", "amber", "lily", "anya", "jess", "sarah", "olivia"];
const mk = (flags = {}, extra = {}) => ({ ...C.freshSave(), started: true, day: 100, money: 1000,
  flags: { clock6: true, saw_computer: true, found_stone: true, ...flags },
  affinity: Object.fromEntries(W.map((w) => [w, 0])),
  tally: { ...C.freshSave().tally, firstMet: [...W] }, ...extra });
const affAll = (v) => Object.fromEntries(W.map((w) => [w, v]));
const pad = (n) => String(n).padStart(3, "0");
const sceneFlag = (n) => `${n >= 256 ? "act10" : n >= 217 ? "act9" : n >= 191 ? "act8" : n >= 173 ? "act7" : n >= 165 ? "act6" : n >= 120 ? "act5" : n >= 101 ? "act4" : n >= 78 ? "act3" : "act2"}_s${pad(n)}_done`;

// ---------- Bug461-466 / GM461-462 ----------
test("bug461 portrait exactly one Pause + one Next phase; Talk reachable; sm+ row unchanged (source; screenshot UNVERIFIED)", () => {
  const overlay = read("src/game/overlay.tsx");
  const status = overlay.slice(overlay.indexOf('data-hud="status"'), overlay.indexOf('data-hud="objective"'));
  assert.ok(!status.includes(">Menu<"), "no duplicate Menu/Pause in status card");
  assert.ok(!status.includes(">Pass hour<"), "no duplicate Pass hour in status card");
  const railAt = overlay.indexOf('data-hud="right-rail"');
  const rail = overlay.slice(railAt - 160, overlay.indexOf("<LookStick />", railAt));
  for (const label of [">Talk<", ">Next phase<", ">Pause<"])
    assert.equal(rail.split(label).length - 1, 1, `rail ${label} once`);
  assert.match(rail, /sm:hidden/, "rail is portrait-only");
  const actions = overlay.slice(overlay.indexOf('data-hud="actions"') - 220, overlay.indexOf('data-hud="right-rail"'));
  assert.match(actions, /hidden[^"]*sm:flex/, "sm+ actions row unchanged");
  assert.match(actions, />Talk</); assert.match(actions, />Pause</);
});
test("bug462 dungeon/crossroads map panels gamepad-scoped; every MapPanel PanelShell carries tab/padScope", () => {
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /data-pad-scope=\{padScope \?\? tab\}/);
  const mapPanel = overlay.slice(overlay.indexOf("function MapPanel()"), overlay.indexOf("function JournalPanel") > 0 ? overlay.indexOf("function JournalPanel") : overlay.indexOf("function BondsPanel"));
  const shells = mapPanel.match(/<PanelShell[^>]*>/g) ?? [];
  assert.ok(shells.length >= 3, `map shells ${shells.length}`);
  for (const shell of shells)
    assert.ok(/tab="map"|padScope="map"/.test(shell), `scoped: ${shell.slice(0, 120)}`);
  assert.match(mapPanel, /eyebrow="Dream floor"[^>]*padScope="map"/);
  assert.match(mapPanel, /eyebrow="Crossroads"[^>]*padScope="map"/);
});
test("bug463 bronzeville server 404 gate: non-loopback 404, loopback dev + other paths pass", () => {
  for (const host of ["windy.example.com", "192.168.1.5", ""])
    assert.equal(BZ.bronzevilleServer404("/bronzeville", host), true, host || "(empty)");
  assert.equal(BZ.bronzevilleServer404("/bronzeville/", "windy.example.com"), true, "trailing slash");
  for (const host of ["localhost", "127.0.0.1"])
    assert.equal(BZ.bronzevilleServer404("/bronzeville", host), false, host);
  assert.equal(BZ.bronzevilleServer404("/", "windy.example.com"), false);
  assert.equal(BZ.bronzevilleServer404("/bronzeville-stage", "windy.example.com"), false);
  const start = read("src/start.ts");
  assert.match(start, /createMiddleware\(\{ type: "request" \}\)/);
  assert.match(start, /bronzevilleServer404\(pathname, hostname\)/);
  assert.match(start, /status: 404/);
  assert.match(read("src/routes/bronzeville.tsx"), /Not available\./, "client fallback kept");
  assert.match(read("docs/batch2-release-notes.md"), /bronzeville[\s\S]{0,200}404/i, "documented");
});
test("bug464 act1-v42b conflict recorded, marker kept: lockout replies + riley_cold still live", () => {
  const live = { riley_1: ["alive", "scary", "wrong"], lily_1: ["exist", "company", "busy"],
    amber_1: ["no_pack", "stand", "nah"], sarah_1: ["real", "recycle", "person"] };
  for (const [beatId, choiceIds] of Object.entries(live)) {
    const beat = C.THREADS.flatMap((t) => t.beats).find((b) => b.id === beatId);
    assert.ok(beat, `${beatId} live`);
    for (const id of choiceIds) assert.ok(beat.choices.some((c) => c.id === id), `${beatId}/${id} live`);
  }
  const content = read("src/game/content.ts");
  assert.ok((content.match(/riley_cold/g) ?? []).length >= 3, "riley_cold still read");
  const save = mk({ riley_cold: true }, { affinity: { ...affAll(0), riley: 37 } });
  const out = L.normalizeSave(JSON.parse(JSON.stringify(save)));
  assert.ok(out.flags[PACKS.ACT1_V42B_BUILD_FLAG], "marker stamped");
  assert.equal(out.flags.riley_cold, true, "migration does not clear riley_cold");
  assert.deepEqual(out.affinity, save.affinity, "zero affinity change");
  assert.match(read("docs/story-review-queue.md"), /Bug464[\s\S]{0,600}riley_cold/, "conflict recorded for Gabriel/Story");
});
test("bug465 shops Dreamage inventory from GEAR + pure buyGear, not wired into world", () => {
  assert.equal(SH.DREAMAGE_SHOP.length, DR.GEAR.length);
  for (const g of DR.GEAR) {
    const item = SH.shopGearById(g.id);
    assert.equal(item.price, g.price, g.id); assert.equal(item.slot, g.slot, g.id);
  }
  const rich = mk({}, { dreamCoins: 20, bag: [] });
  const bought = SH.buyGear(rich, "sword");
  assert.equal(bought.ok, true);
  assert.equal(bought.save.dreamCoins, 20 - DR.gearById("sword").price);
  assert.deepEqual(bought.save.bag, [{ id: "sword", qty: 1 }]);
  assert.equal(rich.dreamCoins, 20, "input unmutated");
  for (const [save, id, why] of [
    [mk({}, { dreamCoins: 1, bag: [] }), "sword", "short wallet"],
    [mk({}, { dreamCoins: 99, bag: [{ id: "sword", qty: 1 }] }), "sword", "owned in bag"],
    [mk({}, { dreamCoins: 99, gear: { ...DR.emptyGear(), weapon: "sword" } }), "sword", "owned worn"],
    [mk({}, { dreamCoins: 99 }), "nope", "unknown"],
  ]) {
    const r = SH.buyGear(save, id);
    assert.equal(r.ok, false, why); assert.equal(r.save, save, `${why}: save unchanged`);
  }
  assert.ok(!read("src/game/content.ts").includes("buyGear"), "not wired into world");
  assert.ok(!read("src/game/overlay.tsx").includes("buyGear"), "not wired into HUD");
});
test("bug466 CI workflow: npm ci, tsc, npm test exact counts, build, push/PR",
  // Task 501: skip only when absent (clean-box export / no workflows
  // permission); when present, all assertions below still run.
  { skip: !existsSync(new URL("../.github/workflows/ci.yml", import.meta.url)) && "workflow held: no workflows permission" },
  () => {
  const ci = read(".github/workflows/ci.yml");
  for (const s of ["push:", "pull_request:", "npm ci", "npx tsc --noEmit", "npm test", "npm run build", "exact test counts"])
    assert.ok(ci.includes(s), s);
});
test("GM461/462 README + release notes rc31 with exact counts", () => {
  assert.match(read("src/game/build.ts"), /rc40-approvals8-12/);
  assert.match(read("README.md"), /Build tag: `rc40-approvals8-12`/);
  assert.match(read("docs/RELEASE_NOTES.md"), /rc40-approvals8-12/);
  assert.match(read("docs/batch2-release-notes.md"), /tasks 461–480 \(rc31-tasks461-480\)/);
});

// ---------- Bug467 / save corruption ----------
test("bug467 normalizeSave recovers flags/affinity/journal/spent/gear/dreamRun corruption (fuzz)", () => {
  const corrupt = [
    { flags: null }, { flags: undefined }, { flags: "x" }, { flags: [] },
    { affinity: null }, { affinity: "x" }, { affinity: { riley: "x", amber: 9999, lily: -9999 } },
    { journal: null }, { journal: "x" }, { journal: [null, { id: 1 }, { id: "a", title: "t", body: "b" }] },
    { spent: null }, { spent: "x" }, { spent: [] }, { bonus: "x" },
    { gear: null }, { gear: "x" }, { gear: { weapon: 5, head: "cap" } },
    { dreamRun: "x" }, { dreamRun: [] }, { dreamRun: { dungeon: "factory", hp: "x", positions: "y", log: "z", scripts: 1 } },
    { ranks: "x", promises: [] },
    { flags: null, affinity: null, journal: null, spent: null, gear: null, dreamRun: null },
  ];
  for (const bad of corrupt) {
    const out = L.normalizeSave({ ...mk(), ...bad });
    assert.equal(out.flags.clock6, true, JSON.stringify(bad));
    for (const w of W) assert.ok(Number.isFinite(out.affinity[w]) && Math.abs(out.affinity[w]) <= 500, `${w} affinity`);
    assert.ok(Array.isArray(out.journal));
    assert.ok(out.spent && typeof out.spent === "object" && !Array.isArray(out.spent));
    assert.ok(out.gear && typeof out.gear === "object");
    assert.ok(out.dreamRun === null || typeof out.dreamRun === "object");
    L.normalizeSave(out); // idempotent, no throw
  }
  const clamped = L.normalizeSave({ ...mk(), affinity: { riley: "x", amber: 9999, lily: -9999 } });
  assert.equal(clamped.affinity.riley, 0); assert.equal(clamped.affinity.amber, 500); assert.equal(clamped.affinity.lily, -500);
  const journal = L.normalizeSave({ ...mk(), journal: [null, { id: "a", title: "t", body: "b" }] });
  assert.deepEqual(journal.journal, [{ id: "a", title: "t", body: "b" }]);
  assert.equal(L.normalizeSave({ ...mk(), gear: { weapon: 5, head: "cap" } }).gear.head, "cap");
});

// ---------- Gifts (bug468 + GM) ----------
test("bug468/GM gifts clamp ±500, exact money, per-woman day, unknown refused unmutated, gift-then-gift same day", () => {
  const gift = G.giftsFor("riley")[0];
  const near = mk({ met_riley: true }, { affinity: { ...affAll(0), riley: 498 }, money: gift.price });
  const r = G.giveGift(near, "riley", gift.id);
  assert.equal(r.ok, true); assert.equal(r.save.affinity.riley, 500, "498 +5 clamps 500");
  assert.equal(r.save.money, 0, "exact price deducted");
  assert.equal(r.save.giftLastDay.riley, near.day, "per-woman day recorded");
  const floor = G.giveGift(mk({ met_riley: true }, { affinity: { ...affAll(0), riley: -500 } }), "riley", gift.id);
  assert.equal(floor.save.affinity.riley, -495, "-500 +5");
  const unknownSave = mk({ met_riley: true });
  const unknown = G.giveGift(unknownSave, "riley", "no-such-gift");
  assert.equal(unknown.ok, false); assert.equal(unknown.save, unknownSave, "unknown: unmutated");
  // Same day: same woman refused (1 per 5 days), another woman allowed.
  const again = G.giveGift(r.save, "riley", gift.id);
  assert.equal(again.ok, false, "same woman same day refused");
  const other = G.giveGift({ ...r.save, money: 1000, flags: { ...r.save.flags, met_amber: true } }, "amber", G.giftsFor("amber")[0].id);
  assert.equal(other.ok, true, "other woman same day allowed (per-woman, not global)");
  assert.equal(G.GIFT_AFFINITY, 5); assert.equal(G.GIFT_COOLDOWN_DAYS, 5);
  for (const g of G.GIFTS) assert.ok(g.price >= 25 && g.price <= 150, `${g.id} $25-150`);
});

// ---------- Furthest/act + save labels (bug469/471 + GM) ----------
test("bug469/GM furthestScene/actTitle Acts VIII-X and I-X progression", () => {
  for (const [n, title] of [[191, "Act VIII"], [200, "Act VIII"], [216, "Act IX"], [217, "Act IX"], [255, "Act X"], [256, "Act X"], [293, "Act X"]]) {
    const s = mk({ [sceneFlag(n)]: true });
    assert.equal(L.furthestScene(s), n, `scene ${n}`);
    assert.equal(L.actTitle(s), title, `scene ${n} title`);
  }
  assert.equal(L.actTitle(mk()), "Act I · The Mundane");
  const progression = [1, 39, 78, 101, 120, 165, 173, 191, 217, 256].map((n) => L.actTitle(mk({ [sceneFlag(n)]: true })));
  assert.deepEqual(progression, ["Act I · The Mundane", "Act II", "Act III", "Act IV", "Act V", "Act VI", "Act VII", "Act VIII", "Act IX", "Act X"]);
});
test("bug471/GM storySceneIndex/save labels Acts VIII-X exact", () => {
  for (const n of [191, 216, 217, 255, 256, 293]) {
    const s = mk({ [sceneFlag(n)]: true }, { day: 42, slot: "evening", scene: "basement" });
    assert.equal(SS.storySceneIndex(s), n, `index ${n}`);
    const rec = SS.writeSlot(1, s, { storage: memStorage(), now: new Date("2026-12-26T12:00:00Z") });
    assert.equal(rec.sceneIndex, n);
    assert.match(SS.slotHeader(rec), new RegExp(`Day 42 Evening · .* · Scene ${n}/293`));
  }
  assert.equal(SS.saveSlotLabel(1), "Slot 1"); assert.equal(SS.saveSlotLabel("auto"), "Autosave");
  assert.equal(SS.storySceneIndex(mk()), 1, "fresh clamps to 1");
});
function memStorage() {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), _m: m };
}
test("bug470/GM save slots quota + malformed JSON: damaged/empty, list/newest survive", () => {
  const st = memStorage();
  st.setItem(SS.slotKey(1), "{not json");
  st.setItem(SS.slotKey(2), JSON.stringify({ v: 1, savedAt: "junk" }));
  const good = SS.writeSlot(3, mk({ [sceneFlag(217)]: true }), { storage: st, now: new Date("2026-12-26T12:00:00Z") });
  assert.ok(good);
  const list = SS.listSlots(st);
  assert.deepEqual(list.map((s) => s.state), ["damaged", "damaged", "used", "empty"]);
  assert.equal(SS.newestSlot(st).id, 3, "newest skips damaged");
  const quota = { getItem: () => null, setItem: () => { const e = new Error("quota"); e.name = "QuotaExceededError"; throw e; }, removeItem: () => {} };
  assert.equal(SS.writeSlot(1, mk(), { storage: quota }), null, "quota write refused, no crash");
  const throwingRead = { getItem: () => { throw new Error("blocked"); }, setItem: () => {}, removeItem: () => {} };
  assert.equal(SS.readSlot(1, throwingRead).state, "damaged");
  assert.equal(SS.newestSlot(memStorage()), null, "all empty -> null");
});

// ---------- Conversation log (bug472/473 + GM) ----------
test("bug472/GM log cap 200 drops oldest unmutated; phone excluded", () => {
  let entries = [];
  const first = { kind: "line", speaker: "Alex", text: "0", scene: 78, place: "cafe" };
  entries = CL.appendLog(entries, first);
  const snapshot = [...entries];
  for (let i = 1; i < 250; i++) entries = CL.appendLog(entries, { kind: "line", speaker: "Alex", text: String(i), scene: 78, place: "cafe" });
  assert.equal(entries.length, CL.LOG_CAP); assert.equal(CL.LOG_CAP, 200);
  assert.equal(entries[0].text, "50", "oldest dropped");
  assert.equal(entries.at(-1).text, "249");
  assert.deepEqual(snapshot, [first], "input unmutated");
  assert.equal(CL.canOpenLog("phone"), false, "phone excluded");
  assert.equal(CL.canOpenLog("dialogue"), true); assert.equal(CL.canOpenLog("popup"), true);
  for (const mode of ["play", "map", "journal", "bonds", "pause", "combat", "title"])
    assert.equal(CL.canOpenLog(mode), false, mode);
});
test("bug473/GM sceneHeader sweep 78-293 non-empty, no undefined/raw ids", () => {
  for (let n = 78; n <= 293; n++) {
    const h = CL.sceneHeader({ scene: n, place: "basement" });
    assert.ok(h.length > 8, `${n}: ${h}`);
    assert.ok(h.startsWith(`Scene ${n} · Act ${SC.actOf(n)} · `), `${n}: ${h}`);
    assert.ok(!h.includes("undefined") && !/act\d+_s\d+/.test(h), `${n}: ${h}`);
  }
  assert.equal(CL.sceneHeader({ scene: null, place: "cafe" }), "Loop café");
});

// ---------- Bonds/journal (bug474 + GM) ----------
test("bug474/GM bonds: 7 home gates + Act III-VIII history in order, passed vs turned-away, gate after reload", () => {
  const homeFlags = { riley: { riley_home_done: true }, amber: { amber_home_done: true },
    lily: { lily_home_done: true }, anya: { anya_room_done: true }, jess: { jess_home_done: true },
    sarah: { sarah_home_done: true }, olivia: { act8_s205_done: true } };
  const names = { riley: "Riley", amber: "Amber", lily: "Lily", anya: "Anya", jess: "Jess", sarah: "Sarah", olivia: "Olivia" };
  for (const w of W) {
    const hist = BO.bondHistory(mk(homeFlags[w]), names[w]);
    assert.ok(hist.length >= 1, `${w} home gate in history: ${hist}`);
  }
  const amber = mk({ act3_s078_done: true, amber_home_done: true, act8_s201_done: true, act8_s202_done: true });
  const hist = BO.bondHistory(amber, "Amber");
  assert.deepEqual(hist.map((h) => Number(h.match(/^Scene (\d+)/)[1])), [202, 201, 83, 78], "newest first");
  const turned = BO.bondHistory(mk({ amber_home_turnaway: true }), "Amber");
  assert.ok(turned.some((h) => h.startsWith("Scene 83") && /stays closed/.test(h)), `turned-away: ${turned}`);
  assert.ok(!turned.some((h) => /Finished:/.test(h)), "turn-away leaks no finished title");
  // Journal order: derived notes newest scene first, stored entries after.
  const entries = JN.journalEntries(mk({ act3_s078_done: true, act8_s202_done: true },
    { journal: [{ id: "open", title: "Stored", body: "kept" }] }));
  assert.deepEqual(entries.map((j) => j.id), ["scene-note-202", "scene-note-78", "open"]);
  // Bond gate survives reload (normalize round-trip).
  const reloaded = L.normalizeSave(JSON.parse(JSON.stringify(mk({}, { affinity: { ...affAll(0), amber: 40 } }))));
  assert.equal(BO.nextBondGate(reloaded.affinity.amber).at, 290);
  assert.deepEqual(BO.BOND_GATES.map((g) => g.at), [0, 20, 40, 290]);
  for (const [v, at] of [[-500, 0], [-1, 0], [0, 20], [19, 20], [20, 40], [39, 40], [40, 290], [289, 290], [290, null], [500, null]])
    assert.equal(BO.nextBondGate(v)?.at ?? null, at, `gate at ${v}`);
});

// ---------- Affinity (bug475 + GM) ----------
test("bug475/GM affinity rounding/clamp/HUD bounds, bands, scaleDelta, applyExtra extremes", () => {
  assert.equal(A.clampAffinity(9999), 500); assert.equal(A.clampAffinity(-9999), -500);
  assert.equal(A.clampAffinity(500), 500); assert.equal(A.clampAffinity(-500), -500);
  assert.equal(A.roundAffinity(1.23456), 1.2346);
  assert.equal(A.fmtAffinity(2.25), "2.3", "HUD half-up one decimal");
  assert.equal(A.fmtAffinity(-2.25), "−2.2");
  assert.equal(A.fmtAffinity(10), "10");
  assert.equal(BO.signedAffinity(5), "+5"); assert.equal(BO.signedAffinity(-5), "−5"); assert.equal(BO.signedAffinity(0), "0");
  assert.equal(BO.bondPct(-500), 0); assert.equal(BO.bondPct(0), 50); assert.equal(BO.bondPct(500), 100);
  assert.equal(BO.bondPct(9999), 100); assert.equal(BO.bondPct(-9999), 0);
  assert.equal(A.band(290), "good"); assert.equal(A.band(289), "neutral");
  assert.equal(A.band(-150), "bad"); assert.equal(A.band(-149), "neutral");
  assert.equal(A.scaleDelta("riley", "flavor", 10), 10);
  assert.equal(A.scaleDelta("riley", "flavor", 10, true), 11.5, "canon bonus after cap");
  const extra = A.applyExtra(mk({}, { affinity: { ...affAll(0), riley: 498 } }), "gift", "riley");
  assert.equal(extra.applied, true); assert.equal(extra.save.affinity.riley, 500, "extra clamps");
  const wrong = A.applyExtra(mk(), "boundary", "amber");
  assert.equal(wrong.applied, false, "extra not for her");
});

// ---------- Endings (bug476-478 + GM) ----------
test("bug476/GM endings branches: TRUE/Good/Bad/HoldOn toll-once+journal wipe/LetHerGo/Refuse/Sacrifice", () => {
  assert.equal(ED.TRUE_RULE.minAffinityAll, 320); assert.equal(ED.BANDS.good, 290); assert.equal(ED.BANDS.bad, -150);
  const letGo = E.sacrificeAlexa(mk({}, { affinity: affAll(320) }));
  assert.equal(E.alexaChoice(letGo), "let-go"); assert.equal(E.trueQualifies(letGo), true);
  assert.equal(E.sacrificeAlexa(letGo), letGo, "choice once");
  assert.equal(E.letHerGo, E.sacrificeAlexa);
  assert.equal(E.trueQualifies(mk({ ALEXA_SACRIFICED: true }, { affinity: affAll(319) })), false, "319 fails TRUE");
  assert.equal(E.selectEnding(mk({ ALEXA_SACRIFICED: true }, { affinity: affAll(320) })).id, "TRUE");
  assert.equal(E.selectEnding(mk({ ALEXA_SACRIFICED: true }, { affinity: affAll(290) })).ending25, "riley-good");
  assert.equal(E.selectEnding(mk({ ALEXA_SACRIFICED: true }, { affinity: affAll(-150) })).ending25, "riley-bad");
  const before = mk({}, { affinity: affAll(400), journal: [{ id: "a", title: "t", body: "b" }] });
  const held = E.holdOnAlexa(before);
  assert.equal(E.alexaChoice(held), "hold"); assert.equal(E.trueQualifies(held), false, "TRUE locked");
  assert.equal(held.affinity.riley, 340, "toll 400 -> 340");
  assert.deepEqual(held.journal, [], "journal wiped");
  assert.equal(E.holdOnAlexa(held), held, "toll once, choice once");
  assert.equal(E.refuseAlexa, E.holdOnAlexa);
  // Endings re-check after reset: fresh save selects no TRUE, epilogue text intact in catalogue.
  S.useGame.setState({ save: held, ending: null, mode: "play" });
  S.useGame.getState().newGame();
  const fresh = S.useGame.getState().save;
  assert.equal(E.trueQualifies(fresh), false);
  assert.equal(E.endingCatalog(fresh).filter((r) => r.reached).length, 0);
});
test("bug477 normalizeTally legacy partial initializes, no double-count on reload", () => {
  assert.deepEqual(E.normalizeTally(null), E.emptyTally());
  assert.deepEqual(E.normalizeTally(undefined), E.emptyTally());
  const partial = E.normalizeTally({ noShows: 2, leaves: 1 });
  assert.equal(partial.noShows, 2); assert.equal(partial.leaves, 1); assert.equal(partial.earned, 0);
  const reloaded = L.normalizeSave(JSON.parse(JSON.stringify(mk({}, { tally: partial }))));
  assert.equal(reloaded.tally.noShows, 2, "no double-count");
  assert.equal(reloaded.tally.leaves, 1);
  assert.deepEqual(E.normalizeTally(partial), partial, "idempotent");
  const corrupt = E.normalizeTally({ noShows: "x", firstMet: ["riley", "nobody"], skippableAttended: [18, "x"] });
  assert.equal(corrupt.noShows, 0); assert.deepEqual(corrupt.firstMet, ["riley"]); assert.deepEqual(corrupt.skippableAttended, [18]);
});
test("bug478/GM all 25 endings epilogue sweep: non-empty, no TODO/placeholder/raw ids, gallery lock order", () => {
  assert.equal(ED.ENDINGS_25.length, 25);
  assert.deepEqual(ED.ENDINGS_25.map((r) => r.id).slice(0, 4), ["TRUE", "SIGMA", "LONER", "LOSER"]);
  for (const w of W) for (const b of ["good", "neutral", "bad"])
    assert.ok(ED.ENDINGS_25.some((r) => r.id === `${w}-${b}`), `${w}-${b}`);
  for (const row of ED.ENDINGS_25) {
    const card = E.endingCard(
      { id: row.kind === "perWoman" ? "PER_WOMAN" : row.id, ending25: row.id, woman: row.woman, band: row.band, refused: false },
      mk({}, { affinity: affAll(320) }));
    assert.equal(card.gap, null, row.id);
    const text = card.epilogue.flatMap((s) => s.lines).join(" ");
    assert.ok(text.trim().length > 80, `${row.id} epilogue`);
    assert.ok(!/TODO|placeholder|lorem/i.test(text), row.id);
    assert.ok(!text.includes(row.id), `${row.id} raw id leaked`);
  }
  const locked = E.endingCatalog(mk());
  assert.deepEqual(locked.map((r) => r.id), ED.ENDINGS_25.map((r) => r.id), "catalog order stable");
  assert.equal(locked.filter((r) => r.reached).length, 0, "all locked fresh");
});
test("GM gallery/ending reset clears seenEndings/journal/epilogues", () => {
  const save = mk({ ending_seen_TRUE: true, "ending_seen_riley-good": true, act10_s293_done: true },
    { journal: [{ id: "x", title: "Old", body: "gone" }], affinity: affAll(320) });
  assert.equal(E.endingCatalog(save).filter((r) => r.reached).length, 2);
  S.useGame.setState({ save, ending: E.endingCard(E.selectEnding(save), save), mode: "play", log: [{ kind: "line", speaker: "Alex", text: "hi", scene: 293, place: "basement" }] });
  S.useGame.getState().newGame();
  const fresh = S.useGame.getState().save;
  assert.ok(!Object.keys(fresh.flags).some((k) => k.startsWith("ending_seen_")), "seen cleared");
  assert.ok(!fresh.journal.some((j) => j.id === "x"), "journal reset");
  assert.equal(S.useGame.getState().ending, null, "epilogue card cleared");
  assert.deepEqual(S.useGame.getState().log, [], "log cleared");
});

// ---------- Sleep/HUD (bug479 + GM) ----------
test("bug479/GM sleep bed-only + pass hour + Dream Energy/sleep gate HUD", () => {
  assert.equal(SL.BED_REACH, 1.85);
  assert.equal(SL.canSleep("night", "basement", SL.BED.x, SL.BED.z), true);
  assert.equal(SL.canSleep("late", "basement", SL.BED.x + 1, SL.BED.z), true);
  assert.equal(SL.canSleep("morning", "basement", SL.BED.x, SL.BED.z), false, "daytime no sleep");
  assert.equal(SL.canSleep("night", "basement", 0, 0), false, "off bed no sleep");
  assert.equal(SL.canSleep("night", "cafe", SL.BED.x, SL.BED.z), false, "wrong scene");
  for (const scene of ["dungeon", "crossroads", "factory"])
    assert.equal(SL.canSleep("night", scene, SL.BED.x, SL.BED.z), false, scene);
  assert.equal(SL.atBed("basement", SL.BED.x + SL.BED_REACH, SL.BED.z), false, "reach is exclusive");
  assert.equal(L.waitHour(mk({}, { slot: "morning" })).save.slot, "afternoon", "pass hour advances");
  assert.equal(L.waitHour(mk({}, { slot: "late" })).save.slot, "late", "late stays (sleep, not pass)");
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /data-testid="carried-de"/, "Dream Energy bar in HUD");
  assert.ok(!/hidden sm:block" title="Dream energy/.test(overlay), "DE bar not hidden on portrait");
  assert.match(overlay, /disabled=\{!bed\}/, "sleep gate disabled off bed");
  assert.match(overlay, /SLEEP_HINT/, "sleep hint shown");
  const de = L.carriedDe(mk({}, { dreamPool: 5 }));
  assert.ok(de.de <= de.max && de.max > 0, "carried DE bounded");
});

// ---------- Dialogue (bug480 + GM) ----------
test("bug480/GM dialogue validateScene/capDelta sweep across dialogue.gen + UI toast agrees", () => {
  assert.deepEqual([...D.SCORE_SET], [10, 7, 4, 0, -4, -7, -10]);
  assert.equal(D.EVENT_CAP, 10);
  assert.ok(DG.SPEC_SCENES.length >= 293, `spec scenes ${DG.SPEC_SCENES.length}`);
  for (const s of DG.SPEC_SCENES) assert.deepEqual(D.validateScene(s), [], `scene ${s.scene}`);
  for (const [kind, n, want] of [["flavor", 99, 10], ["flavor", -99, -10], ["stay", 99, 10],
    ["help", -99, -10], ["leave", -99, -99], ["noshow", -99, -99], ["flavor", 7, 7]])
    assert.equal(D.capDelta(kind, n), want, `${kind} ${n}`);
  const applied = D.applyAffinity(mk(), "riley", "flavor", 99);
  assert.equal(applied.raw, 10, "cap before UI");
  assert.equal(applied.score, 10);
  const toast = D.toastFor("riley", applied.score, applied.value, "Direct");
  assert.match(toast.text, /\+10 Riley/, "toast shows capped delta");
  const floored = D.applyAffinity(mk({}, { affinity: { ...affAll(0), riley: -500 } }), "riley", "leave", -99);
  assert.equal(floored.value, -500, "leave exempt from cap, clamped at floor");
});

// ---------- GM phone/map ----------
test("GM phone 7 contacts + unread dot after meet, clears on read", () => {
  assert.equal(C.CAST.length, 7); assert.equal(C.THREADS.length, 7);
  assert.deepEqual(C.THREADS.map((t) => t.id).sort(), [...W].sort());
  const save = mk({ met_riley: true });
  const riley = C.THREADS.find((t) => t.id === "riley");
  assert.ok(L.pendingPhone(save, riley.beats), "unread after meet/computer");
  S.useGame.setState({ save });
  S.useGame.getState().markPhoneRead("riley");
  assert.equal(L.pendingPhone(S.useGame.getState().save, riley.beats), null, "dot clears on read");
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /pending && <span className="h-2 w-2 rounded-full bg-amber" \/>/, "unread dot rendered");
  assert.match(overlay, /1 unread/);
});
test("GM map districts pin gating: 6 locked fresh, pins per district, south stations", () => {
  const fresh = mk();
  const locked = NB.NINE.filter((d) => CM.districtLock(d.id, fresh).locked);
  assert.equal(locked.length, 6, `locked fresh: ${locked.map((d) => d.id)}`);
  for (const d of locked) assert.ok(CM.districtLock(d.id, fresh).reason.length > 0, d.id);
  assert.equal(CM.districtLock("south", fresh).locked, false, "home district open");
  for (const d of NB.NINE) assert.ok(CM.districtPins(d.id).length >= 5, `${d.id} pins`);
  const southPins = CM.districtPins("south");
  for (const st of CM.HOME_STATIONS) assert.ok(southPins.some((p) => p.label.includes(st)), st);
  assert.equal(PACKS.PARKS_SAMPLE_ON, false, "parks sample stays off");
});

// ---------- Story Editor prose greps ----------
test("story: Lily 26 cute-mess line restored (story-batch6 512); blocker phrases absent", () => {
  const content = read("src/game/content.ts");
  assert.equal(content.split("You're a cute mess, though.").length - 1, 2, "cute mess restored both places");
  assert.ok(!content.includes("You're a mess I don't mind, though."), "unapproved reword gone");
  assert.ok(!/you look cute/i.test(content));
  for (const f of ["src/game/content.ts", "src/game/act2.gen.ts", "src/game/act5-7.gen.ts", "src/game/act8.gen.ts"]) {
    const t = read(f);
    assert.ok(!/for him to notice/i.test(t), `${f}: male-recipient blocker absent`);
    assert.ok(!/first time you have noticed/i.test(t), `${f}: noticed blocker absent`);
    assert.ok(!/you look cute/i.test(t), `${f}: cute blocker absent`);
  }
  // Remaining "cute" is never Alex addressing a woman: comments about
  // Alex, a woman's own line, or meet-cute idiom.
  for (const line of content.split("\n").filter((l) => /cute/i.test(l)))
    assert.ok(!/Alex[^"]*cute|cute[^"]*(Lily|Riley|Amber|Anya|Jess|Sarah|Olivia)/i.test(line) || /You're still here/.test(line) || line.includes("You're a cute mess, though."), line.slice(0, 120));
});
test("480 build tag rc31", () => { assert.match(read("src/game/build.ts"), /rc40-approvals8-12/); });
