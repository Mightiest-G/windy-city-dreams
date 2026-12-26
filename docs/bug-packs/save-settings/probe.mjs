// rc7-save-settings probe for partA.sh ("pre") and partB.sh ("post"). Usage: node probe.mjs pre|post [project-root]
// Loads the project's own src through its jiti with an in-memory localStorage (the browser's storage is never touched).
// Prints PASS: / STOP: lines and exits 1 on any STOP or crash.
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
const mode = process.argv[2];
const root = resolve(process.argv[3] ?? ".");
let stops = 0;
const pass = (m) => console.log("PASS: " + m);
const stop = (m) => { console.log("STOP: " + m); stops++; };
const ok = (c, m, bad = "") => (c ? pass(m) : stop(m + (bad ? " :: " + bad : "")));
const mem = new Map();
let failSet = null;
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => { if (failSet && failSet(k)) throw new Error("planted storage failure"); mem.set(k, String(v)); },
  removeItem: (k) => void mem.delete(k),
};
globalThis.window ??= globalThis;
const NEG = { riley: -150.5, amber: -499, lily: 0, anya: 12.5, jess: -1, sarah: 290, olivia: -20 };
try {
  if (mode !== "pre" && mode !== "post") throw new Error("usage: node probe.mjs pre|post");
  const req = createRequire(join(root, "package.json"));
  const { createJiti } = await import(pathToFileURL(req.resolve("jiti")).href);
  const jiti = createJiti(join(root, "package.json"));
  const g = (f) => jiti.import(join(root, "src/game", f));
  const L = await g("logic.ts");
  const C = await g("content.ts");
  const A = await g("affinity.ts");
  const D = await g("endings.data.ts");
  const stacked = (extra = {}) => {
    const base = { ...C.freshSave(), started: true, scene: "basement", day: 9, version: D.SAVE_VERSION };
    return {
      ...base,
      affinity: { ...NEG },
      flags: { ...base.flags, act1_v42b_s1_done: true, anya_setlist: true, lily_home_done: true, lily_home_turnaway: true, olivia_secondDate_turnaway: true },
      walkedCollectors: ["south-0", "south-3"], // city-map: a list of hood ids
      ...extra,
    };
  };
  // Do-not-regress (save-settings §9 Shared; GM review §6): -500..+500, start 0, legal negatives kept on load.
  ok(D.AFFINITY_RANGE.min === -500 && D.AFFINITY_RANGE.max === 500 && D.START_AFFINITY === 0, "affinity range -500..+500, start 0");
  ok(A.clampAffinity(-150.5) === -150.5 && A.clampAffinity(-600) === -500, "clampAffinity keeps legal negatives");
  ok(D.SAVE_VERSION === 2, "SAVE_VERSION is 2", String(D.SAVE_VERSION));
  const n = L.normalizeSave(stacked());
  const normalizeNoFog = (x) => { const y = { ...x }; delete y.walkedCollectors; return y; };
  ok(JSON.stringify(n.affinity) === JSON.stringify(NEG), "normalizeSave keeps every negative unchanged", JSON.stringify(n.affinity));
  ok(n.flags.lily_home_turnaway === true && n.flags.anya_setlist === true && JSON.stringify(n.walkedCollectors) === JSON.stringify(["south-0", "south-3"]),
    "queued-package state (Act II / later-gates flags, city-map fog) survives normalizeSave");
  if (mode === "pre") {
    let missing = false;
    try { await g("save-slots.ts"); } catch { missing = true; }
    ok(missing, "pre: src/game/save-slots.ts is not on the tree yet");
  } else {
    const S = await g("save-slots.ts");
    const T = await g("settings.ts");
    const M = await g("save-menu.ts");
    const { useGame } = await g("store.ts");
    const { BUILD_TAG } = await g("build.ts");
    ok(BUILD_TAG === "rc7-save-settings", "post: BUILD_TAG rc7-save-settings", BUILD_TAG);
    // 1. Migration of today's live single save.
    const raw = JSON.stringify({ state: { save: stacked() }, version: 2 });
    mem.set("wcd-save-v1", raw);
    const m = S.migrateLegacyOnce(BUILD_TAG);
    ok(m.status === "migrated" && m.slot === 1, "post: the live single save is migrated into Slot 1", JSON.stringify(m));
    ok(mem.get("wcd-save-v1") === raw, "post: the old key is byte-identical after migration");
    const s1 = S.readSlot(1);
    ok(s1.state === "ok" && s1.record.migrated_from === "wcd-save-v1", "post: Slot 1 holds the verified copy", s1.state);
    ok(s1.state === "ok" && JSON.stringify(s1.record.save.affinity) === JSON.stringify(NEG), "post: migrated affinity unchanged (negatives kept)", s1.state === "ok" ? JSON.stringify(s1.record.save.affinity) : "");
    ok(s1.state === "ok" && s1.record.save.flags.lily_home_turnaway === true && JSON.stringify(s1.record.save.walkedCollectors) === JSON.stringify(["south-0", "south-3"]), "post: migrated copy keeps later-gates flags and city-map fog");
    ok(S.readSlot("auto").state === "empty", "post: the migration did not use the autosave row");
    {
      const older = stacked(); delete older.walkedCollectors;
      const rec = JSON.parse(JSON.stringify(s1.record)); rec.save = normalizeNoFog(older);
      const l2 = S.saveForLoad(rec).walkedCollectors;
      ok(Array.isArray(l2) && l2.includes("south-0"), "post: an old save without the fog list loads with city-map's seed (a list)", JSON.stringify(l2));
    }
    // 2. Round trip and load.
    const loaded = S.saveForLoad(s1.record);
    ok(JSON.stringify(loaded.affinity) === JSON.stringify(NEG), "post: load keeps negatives (never clamped to 0)", JSON.stringify(loaded.affinity));
    S.saveManual(2, n, 60, BUILD_TAG);
    ok(S.readSlot(2).state === "ok" && JSON.stringify(S.readSlot(2).record.save.affinity) === JSON.stringify(NEG), "post: a manual save stores negatives unchanged");
    // 3. Autosave: day advance + floor checkpoint, one record.
    M.installSaveMenu();
    useGame.setState({ save: n, mode: "play" });
    useGame.setState({ save: { ...n, day: n.day + 1 } });
    useGame.setState({ save: { ...n, day: n.day + 1, scene: "dungeon", dreamRun: { dungeon: "factory", floor: 1 } } });
    useGame.setState({ save: { ...n, day: n.day + 1, scene: "dungeon", dreamRun: { dungeon: "factory", floor: 2 } } });
    const auto = S.readSlot("auto");
    ok(auto.state === "ok" && auto.record.save.dreamRun?.floor === 2 && auto.record.kind === "auto", "post: autosave wrote on day advance and floor checkpoint", auto.state);
    const autoKeys = [...mem.keys()].filter((k) => /auto/i.test(k)).sort();
    ok(JSON.stringify(autoKeys) === JSON.stringify(["wcd/auto.json", "wcd/auto.json.bak"]), "post: autosave keeps one record (wcd/auto.json plus its fallback .bak)", JSON.stringify(autoKeys));
    const slotKeys = [...mem.keys()].filter((k) => /^wcd\/slot_/.test(k) && !/\.(bak|tmp)$/.test(k)).sort();
    ok(slotKeys.every((k) => /^wcd\/slot_[123]\.json$/.test(k)), "post: manual records are slot_1..slot_3 only", JSON.stringify(slotKeys));
    // 4. Settings.
    ok(JSON.stringify([...T.SETTINGS_TABS]) === JSON.stringify(["accessibility", "gameplay", "controls", "audio"]), "post: four Settings tabs, no Video tab", JSON.stringify(T.SETTINGS_TABS));
    ok(JSON.stringify([...T.TEXT_SIZES]) === "[100,115,130]" && JSON.stringify([...T.PALETTES]) === '["default","high"]' && JSON.stringify([...T.AUDIO_BUSES]) === '["master","music","sfx"]', "post: text 100/115/130, Default + high-distinction, Master/Music/SFX");
    T.updateSettings({ textSize: 130, palette: "high", master: 50, music: 50, mute: false });
    T.resetSettingsCache();
    ok(T.readSettings().textSize === 130 && T.readSettings().palette === "high", "post: text size and palette persist");
    ok(Math.abs(T.busGain("music") - 0.25) < 1e-9, "post: sliders apply (Master 50 x Music 50 = 0.25)", String(T.busGain("music")));
    T.updateSettings({ mute: true });
    ok(T.busGain("music") === 0 && T.getSettings().music === 50, "post: Mute is a flag and keeps the sliders");
    // 5. Held migration protects the old key.
    mem.clear();
    S.resetMigrationCache();
    const raw2 = JSON.stringify({ state: { save: stacked({ day: 33 }) }, version: 2 });
    mem.set("wcd-save-v1", raw2);
    failSet = (k) => k.startsWith("wcd/slot_");
    ok(S.legacyWriteAllowed("wcd-save-v1") === false, "post: a failed slot write holds the old key");
    useGame.setState({ save: { ...n, day: 99 } });
    ok(mem.get("wcd-save-v1") === raw2, "post: persist did not overwrite the held old key");
    failSet = null;
  }
} catch (e) {
  console.log(e && e.stack ? e.stack : String(e));
  stop("probe crashed");
}
console.log(stops ? `PROBE_STOPS=${stops}` : "PROBE_OK");
process.exitCode = stops ? 1 : 0;
