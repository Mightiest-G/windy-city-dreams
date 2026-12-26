// rc7-save-settings (save-settings.md v0.2 §9; owner S1-S7 Dec 5, 2026 4:11 PM CT; GM review §6).
// 3 manual slots + 1 autosave row, the old single save migrated into a slot, negatives never clamped, settings.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createJiti } from "jiti";

const mem = new Map();
let failSet = null; // (key) => boolean: simulate a storage failure
const ops = [];
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => {
    if (failSet && failSet(k)) throw new Error("QuotaExceededError");
    ops.push(["set", k]);
    mem.set(k, String(v));
  },
  removeItem: (k) => {
    ops.push(["rm", k]);
    mem.delete(k);
  },
};
globalThis.window ??= globalThis;
const jiti = createJiti(import.meta.url);
const S = await jiti.import("../src/game/save-slots.ts");
const T = await jiti.import("../src/game/settings.ts");
const M = await jiti.import("../src/game/save-menu.ts");
const { useGame } = await jiti.import("../src/game/store.ts");
const { freshSave } = await jiti.import("../src/game/content.ts");
const { normalizeSave } = await jiti.import("../src/game/logic.ts");
const { fmtAffinity } = await jiti.import("../src/game/affinity.ts");
const { BUILD_TAG } = await jiti.import("../src/game/build.ts");
const src = (f) => readFileSync(new URL(`../src/game/${f}`, import.meta.url), "utf8");

const NEG = { riley: -150.5, amber: -499, lily: 0, anya: 12.5, jess: -1, sarah: 290, olivia: -20 };
/** A save with every queued package's state: Act I/II flags, raw affinity decimals, later-gates flags, city-map fog. */
function stackedSave(extra = {}) {
  const base = { ...freshSave(), started: true, scene: "basement", day: 9 };
  return {
    ...base,
    affinity: { ...NEG },
    flags: {
      ...base.flags,
      act1_v42b_s1_done: true,
      anya_setlist: true,
      lily_home_done: true,
      lily_home_turnaway: true,
      olivia_secondDate_done: true,
      olivia_secondDate_turnaway: true,
    },
    walkedCollectors: ["south-0", "south-3", "south-5"],
    ...extra,
  };
}
const legacyBlob = (save, version = 2) => JSON.stringify({ state: { save }, version });

beforeEach(() => {
  mem.clear();
  ops.length = 0;
  failSet = null;
  S.resetMigrationCache();
  T.resetSettingsCache();
  M.useMenus.setState({ screen: null, confirm: null, newGame: false, notice: null });
});

test("BUILD_TAG is rc7-save-settings", () => assert.equal(BUILD_TAG, "rc7-save-settings"));

test("slot list is 3 manual slots + 1 autosave row (S1 / C1)", () => {
  assert.deepEqual([...S.SLOT_IDS], ["auto", 1, 2, 3]);
  assert.deepEqual([...S.MANUAL_SLOTS], [1, 2, 3]);
  assert.deepEqual(S.listSlots().map((x) => x.state), ["empty", "empty", "empty", "empty"]);
  assert.equal(S.slotKey("auto"), "wcd/auto.json");
  assert.equal(S.slotKey(2), "wcd/slot_2.json");
});

test("slot save then load round-trips the whole Save, negatives and unknown fields included", () => {
  const save = normalizeSave(stackedSave());
  const r = S.saveManual(1, save, 4321, "rc7-save-settings");
  assert.ok(r.ok);
  const st = S.readSlot(1);
  assert.equal(st.state, "ok");
  assert.equal(S.stableJson(st.record.save), S.stableJson(save));
  assert.equal(st.record.play_seconds, 4321);
  assert.equal(st.record.save_schema, S.SAVE_SCHEMA);
  assert.match(st.record.timestamp_utc, /Z$/);
  const loaded = S.saveForLoad(st.record);
  assert.deepEqual(loaded.affinity, NEG, "load never clamps legal negatives");
  assert.deepEqual(loaded.walkedCollectors, ["south-0", "south-3", "south-5"], "city-map fog (a list of hood ids) rides along");
  assert.equal(loaded.flags.lily_home_turnaway, true);
  assert.equal(loaded.flags.olivia_secondDate_done, true);
  assert.equal(mem.has("wcd/slot_1.json.tmp"), false, "tmp is cleared after the atomic write");
});

test("city-map fog is a list of hood ids: it saves and loads unchanged; an older save without it loads seeded; an old object-shaped draft never breaks a load", () => {
  const fog = ["south-0", "south-3", "south-5"];
  S.saveManual(1, normalizeSave(stackedSave({ walkedCollectors: fog })), 1, "x");
  assert.deepEqual(S.saveForLoad(S.readSlot(1).record).walkedCollectors, fog, "no id dropped, none added, order kept");
  mem.clear();
  S.resetMigrationCache();
  const older = stackedSave();
  delete older.walkedCollectors;
  mem.set("wcd-save-v1", legacyBlob(older));
  assert.deepEqual(S.migrateLegacyOnce("rc7-save-settings"), { status: "migrated", slot: 1 });
  const seeded = S.saveForLoad(S.readSlot(1).record).walkedCollectors;
  assert.ok(Array.isArray(seeded) && seeded.includes("south-0"), "an old save loads with city-map's seed (Bronzeville), as a list");
  const rec = S.readSlot(1).record;
  const draft = S.saveForLoad({ ...rec, save: { ...rec.save, walkedCollectors: { bronzeville: [1, 2, 3], loop: [7] } } }).walkedCollectors;
  assert.ok(Array.isArray(draft) && draft.includes("south-0"), "a non-list value is replaced by the seed, not carried or thrown");
  assert.deepEqual(S.saveForLoad(rec).affinity, NEG, "negatives untouched");
});

test("header: placeholder scene index (1-293) and play time; label key", () => {
  const save = { ...stackedSave(), tally: { ...freshSave().tally, skippableAttended: [24, 3] } };
  const rec = S.makeRecord(save, { kind: "manual", playSeconds: 24120, gameVersion: "x" });
  assert.equal(rec.scene_index, 24);
  assert.equal(S.fmtPlay(24120), "6h 42m");
  assert.equal(rec.label_key, "scene:basement");
  assert.equal(S.storySceneIndex({ flags: {}, tally: { skippableAttended: [] } }), null);
  assert.equal(rec.thumbnail, null, "no live capture; the list draws the placeholder");
});

test("overwrite: a used slot keeps the old record as .bak; the screen routes used slots through the overwrite confirm", () => {
  const a = normalizeSave(stackedSave({ day: 3 }));
  const b = normalizeSave(stackedSave({ day: 4 }));
  S.saveManual(2, a, 1, "x");
  S.saveManual(2, b, 2, "x");
  assert.equal(S.readSlot(2).record.save.day, 4);
  assert.equal(JSON.parse(mem.get("wcd/slot_2.json.bak")).save.day, 3);
  const v = src("save-settings-view.tsx");
  assert.match(v, /if \(st\.state === "empty"\) \{[\s\S]*?saveToSlot\(slot\);\s*\} else useMenus\.setState\(\{ confirm: \{ kind: "overwrite", slot \} \}\);/);
  assert.match(v, /ref=\{cancelRef\}[\s\S]*?Cancel/, "Cancel is the default focus");
});

test("menu save / load: saveToSlot then loadSlot restores the run through continueGame", () => {
  const save = normalizeSave(stackedSave({ day: 6 }));
  useGame.setState({ save, mode: "pause" });
  assert.ok(M.saveToSlot(3).ok);
  useGame.setState({ save: normalizeSave(stackedSave({ day: 1, affinity: { ...NEG, riley: 5 } })), mode: "pause" });
  assert.equal(M.unsavedProgress(), true);
  assert.equal(M.loadSlot(3), true);
  const st = useGame.getState();
  assert.equal(st.save.day, 6);
  assert.equal(st.save.affinity.riley, -150.5);
  assert.notEqual(st.mode, "pause");
  assert.equal(M.unsavedProgress(), false);
});

test("delete removes main, .tmp and .bak; the autosave row offers no delete", () => {
  S.saveManual(1, normalizeSave(stackedSave()), 0, "x");
  S.saveManual(1, normalizeSave(stackedSave()), 0, "x");
  mem.set("wcd/slot_1.json.tmp", "x");
  assert.equal(S.deleteManual(1), true);
  assert.equal([...mem.keys()].some((k) => k.startsWith("wcd/slot_1")), false);
  assert.match(src("save-settings-view.tsx"), /const canDelete = sel !== "auto"/);
});

test("autosave fires on a day advance and a floor checkpoint, and keeps one file", () => {
  M.installSaveMenu();
  const save = normalizeSave(stackedSave({ day: 2 }));
  useGame.setState({ save, mode: "play" });
  assert.equal(S.readSlot("auto").state, "empty");
  useGame.setState({ save: { ...save, day: 3 } });
  assert.equal(S.readSlot("auto").record.save.day, 3, "day advance");
  useGame.setState({ save: { ...save, day: 10 } });
  assert.equal(S.readSlot("auto").record.save.day, 10, "multi-day sleep skip is one day jump");
  const run = { dungeon: "factory", floor: 1 };
  useGame.setState({ save: { ...save, day: 10, scene: "dungeon", dreamRun: { ...run } } });
  const before = mem.get("wcd/auto.json");
  useGame.setState({ save: { ...save, day: 10, scene: "dungeon", dreamRun: { ...run, floor: 2 } } });
  assert.notEqual(mem.get("wcd/auto.json"), before, "floor checkpoint");
  assert.equal(S.readSlot("auto").record.save.dreamRun.floor, 2);
  assert.equal(S.readSlot("auto").record.kind, "auto");
  const autoKeys = [...mem.keys()].filter((k) => /auto/.test(k));
  assert.deepEqual(autoKeys.sort(), ["wcd/auto.json", "wcd/auto.json.bak"], "one autosave record (+ its fallback)");
  assert.equal(S.listSlots().filter((x) => x.state === "ok" && x.record.kind === "auto").length, 1);
});

test("autosave does not fire on title, on a load, or on a plain state change", () => {
  M.installSaveMenu();
  const save = normalizeSave(stackedSave({ day: 2 }));
  useGame.setState({ save, mode: "title" });
  useGame.setState({ save: { ...save, day: 5 }, mode: "title" });
  assert.equal(S.readSlot("auto").state, "empty", "title");
  useGame.setState({ save, mode: "play" });
  useGame.setState({ save: { ...save, money: 99 } });
  assert.equal(S.readSlot("auto").state, "empty", "no trigger");
  S.saveManual(1, normalizeSave(stackedSave({ day: 40 })), 0, "x");
  M.loadSlot(1);
  assert.equal(S.readSlot("auto").state, "empty", "a load is not a day advance");
  assert.equal(M.autosaveReason({ mode: "play", save }, { mode: "play", save: { ...save, day: 1 } }), null, "day going back is not an advance");
});

test("migration: today's live single save goes into Slot 1, verified, and the old key is never touched", () => {
  const old = stackedSave({ version: 2 });
  const raw = legacyBlob(old);
  mem.set("wcd-save-v1", raw);
  const m = S.migrateLegacyOnce("rc7-save-settings");
  assert.deepEqual(m, { status: "migrated", slot: 1 });
  assert.equal(mem.get("wcd-save-v1"), raw, "old key byte-identical");
  const st = S.readSlot(1);
  assert.equal(st.record.migrated_from, "wcd-save-v1");
  assert.equal(st.record.kind, "manual");
  assert.deepEqual(st.record.save.affinity, NEG, "negatives copied unchanged");
  assert.equal(S.stableJson(st.record.save), S.stableJson(normalizeSave(old)));
  assert.equal(JSON.parse(mem.get(S.MIGRATION_KEY)).status, "migrated");
  assert.equal(S.readSlot("auto").state, "empty", "not put in the autosave row");
  assert.deepEqual(S.migrateLegacyOnce(), { status: "done" }, "runs once");
});

test("migration: a Grok v1 save (persist version 0) migrates its affinity once through normalizeSave", () => {
  const old = { ...freshSave(), started: true, version: 1, affinity: { ...freshSave().affinity, riley: 50, amber: -20 } };
  mem.set("wcd-save-v1", legacyBlob(old, 0));
  assert.equal(S.migrateLegacyOnce().status, "migrated");
  assert.deepEqual(S.readSlot(1).record.save.affinity, normalizeSave(old).affinity);
  assert.equal(S.readSlot(1).record.save.version, 2);
});

test("migration: corrupt or partial old saves are kept byte for byte; nothing is overwritten", () => {
  mem.set("wcd-save-v1", "{not json");
  assert.equal(S.migrateLegacyOnce().status, "kept-copy");
  assert.equal(mem.get(S.KEEP_COPY_KEY), "{not json");
  assert.equal(mem.get("wcd-save-v1"), "{not json");
  mem.clear();
  const partial = JSON.stringify({ state: { save: { started: true, day: 3 } }, version: 2 });
  mem.set("wcd-save-v1", partial);
  assert.equal(S.migrateLegacyOnce().status, "kept-copy");
  assert.equal(mem.get(S.KEEP_COPY_KEY), partial);
  assert.equal(S.readSlot(1).state, "empty");
});

test("migration: a storage failure holds the old key; the persist guard will not write or remove it", () => {
  const raw = legacyBlob(stackedSave({ version: 2 }));
  mem.set("wcd-save-v1", raw);
  failSet = (k) => k.startsWith("wcd/slot_");
  assert.equal(S.legacyWriteAllowed("wcd-save-v1"), false);
  assert.equal(S.legacyWriteAllowed("something-else"), true);
  useGame.setState({ save: normalizeSave(stackedSave({ day: 77 })), mode: "play" });
  assert.equal(mem.get("wcd-save-v1"), raw, "old key untouched while held");
  assert.equal(mem.has(S.MIGRATION_KEY), false, "retried next launch");
  failSet = null;
  assert.equal(S.legacyWriteAllowed("wcd-save-v1"), true, "retry succeeds once storage works");
  assert.equal(S.readSlot(1).state, "ok");
  assert.match(src("store.ts"), /setItem: \(name: string, value: string\) => \(testSpawnActive\(\) \|\| !legacyWriteAllowed\(name\) \? undefined/);
  assert.match(src("store.ts"), /removeItem: \(name: string\) => \(testSpawnActive\(\) \|\| !legacyWriteAllowed\(name\) \? undefined/);
});

test("corrupt slots: main broken falls back to .bak; both broken is damaged; newer schema is refused", () => {
  S.saveManual(1, normalizeSave(stackedSave({ day: 3 })), 0, "x");
  S.saveManual(1, normalizeSave(stackedSave({ day: 4 })), 0, "x");
  mem.set("wcd/slot_1.json", "{broken");
  const st = S.readSlot(1);
  assert.equal(st.state, "ok");
  assert.equal(st.fromBackup, true);
  assert.equal(st.record.save.day, 3);
  mem.set("wcd/slot_1.json.bak", JSON.stringify({ save_schema: 1, timestamp_utc: "x", save: { day: 1 } }));
  assert.equal(S.readSlot(1).state, "damaged", "partial payload is damaged, not loaded");
  mem.set("wcd/slot_2.json", JSON.stringify({ save_schema: 99, timestamp_utc: "x", save: {} }));
  assert.equal(S.readSlot(2).state, "newer");
  assert.equal(M.loadSlot(2), false);
  const aff = JSON.parse(JSON.stringify(S.makeRecord(normalizeSave(stackedSave()), { kind: "manual", playSeconds: 0, gameVersion: "x" })));
  aff.save.affinity.riley = "lots";
  mem.set("wcd/slot_3.json", JSON.stringify(aff));
  assert.equal(S.readSlot(3).state, "damaged");
});

test("negative affinity is preserved in saving, loading and display", () => {
  const save = normalizeSave(stackedSave());
  S.writeAutosave(save, 0, "x");
  const back = S.readSlot("auto").record.save;
  assert.equal(back.affinity.riley, -150.5);
  assert.equal(S.saveForLoad(S.readSlot("auto").record).affinity.amber, -499);
  assert.equal(fmtAffinity(-150.5), "-150.5");
  assert.equal(fmtAffinity(-499), "-499");
  assert.match(src("overlay.tsx"), /value=\{save\.affinity\[c\.id\] - AFFINITY_RANGE\.min\}\s*max=\{AFFINITY_RANGE\.max - AFFINITY_RANGE\.min\}/, "Bonds bar still spans -500..+500");
  for (const f of ["save-slots.ts", "save-menu.ts", "save-settings-view.tsx"]) {
    assert.doesNotMatch(src(f), /Math\.max\(\s*0\s*,[^)]*affinity/, `${f} clamps no affinity`);
  }
});

test("New Game never silently overwrites a slot: with a used slot it opens the Save picker", () => {
  M.installSaveMenu();
  S.saveManual(1, normalizeSave(stackedSave({ day: 12 })), 0, "x");
  const keep = useGame.getState().save;
  useGame.getState().newGame();
  assert.equal(M.useMenus.getState().screen, "saveload");
  assert.equal(M.useMenus.getState().newGame, true);
  assert.equal(useGame.getState().save, keep, "nothing started yet");
  M.startNewGame(2);
  assert.equal(S.readSlot(2).record.save.day, 1);
  assert.equal(S.readSlot(1).record.save.day, 12, "slot 1 untouched");
});

test("pause root: Resume, Save, Load, Settings, Journal, Quit to title; Quit and HUD Title ask first", () => {
  const o = src("overlay.tsx");
  const p = o.slice(o.indexOf("function PausePanel()"), o.indexOf("export function Overlay()"));
  const labels = [...p.matchAll(/>([^<>{}]+)<\/Btn>/g)].map((m) => m[1].trim());
  assert.deepEqual(labels, ["Resume", "Save", "Load", "Settings", "Journal", "Quit to title"]);
  assert.match(o, /<Btn onClick=\{askQuit\}>Title<\/Btn>/);
  useGame.setState({ mode: "pause" });
  M.askQuit();
  assert.deepEqual(M.useMenus.getState().confirm, { kind: "quit" });
  assert.equal(useGame.getState().mode, "pause", "nothing leaves before the confirm");
  M.quitToTitle();
  assert.equal(useGame.getState().mode, "title");
});

test("text size and palette persist in settings.json and apply to the document", () => {
  assert.deepEqual([...T.TEXT_SIZES], [100, 115, 130]);
  assert.deepEqual([...T.PALETTES], ["default", "high"]);
  T.updateSettings({ textSize: 115, palette: "high" });
  T.resetSettingsCache();
  const s = T.readSettings();
  assert.equal(s.textSize, 115);
  assert.equal(s.palette, "high");
  const attrs = {};
  const doc = {
    documentElement: { style: {}, setAttribute: (k, v) => (attrs[k] = v) },
    getElementById: () => null,
    createElement: () => ({}),
    head: { appendChild: () => {} },
  };
  T.applySettings(s, doc);
  assert.equal(doc.documentElement.style.fontSize, "115%");
  assert.equal(attrs["data-wcd-palette"], "high");
  mem.set(T.SETTINGS_KEY, "{bad");
  assert.equal(T.readSettings().textSize, 100, "broken file falls back to defaults");
  mem.set(T.SETTINGS_KEY, JSON.stringify({ textSize: 175, palette: "neon", zoom: 3 }));
  assert.deepEqual([T.readSettings().textSize, T.readSettings().palette], [100, "default"], "illegal values and unknown keys ignored");
  assert.equal(Object.keys(JSON.parse(mem.get(T.SETTINGS_KEY))).includes("zoom"), true);
  assert.equal([...mem.keys()].some((k) => k.startsWith("wcd/slot")), false, "settings are not in a slot");
});

test("audio: Master / Music / SFX only; sliders apply; Mute does not zero the sliders", () => {
  assert.deepEqual([...T.AUDIO_BUSES], ["master", "music", "sfx"]);
  T.updateSettings({ master: 80, music: 70, sfx: 100 });
  assert.ok(Math.abs(T.busGain("music") - 0.56) < 1e-9);
  assert.equal(T.busGain("sfx"), 0.8);
  T.updateSettings({ mute: true });
  assert.equal(T.busGain("music"), 0);
  assert.deepEqual([T.getSettings().master, T.getSettings().music], [80, 70], "sliders kept");
  T.updateSettings({ mute: false, music: 72 });
  assert.equal(T.getSettings().music, 70, "step 5");
  assert.match(src("audio.ts"), /busGain\("music"\)/, "the music loop reads the bus");
});

test("Settings has four tabs and no Video tab (S7)", () => {
  assert.deepEqual([...T.SETTINGS_TABS], ["accessibility", "gameplay", "controls", "audio"]);
  const code = (f) => src(f).replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
  assert.doesNotMatch(code("save-settings-view.tsx"), /video/i);
  assert.doesNotMatch(code("settings.ts"), /video/i);
});

test("Confirm Leave setting gates the Leave double-tap; test spawn writes no slots", async () => {
  assert.match(src("store.ts"), /option === "leave" && !popup\.armed && getSettings\(\)\.confirmLeave/);
  assert.equal(T.defaultSettings(false).confirmLeave, true);
  assert.match(src("save-slots.ts"), /if \(testSpawnActive\(\)\) return \{ ok: false, reason: "test spawn: saves are off" \};/);
});
