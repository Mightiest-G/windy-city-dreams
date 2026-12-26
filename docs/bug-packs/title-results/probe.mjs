// rc7-title-results Part B behaviour probe. Runs the project's own src/game through its own jiti. Prints PASS / STOP lines.
// Usage (from partB.sh): node probe.mjs <project-root>
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(process.argv[2] ?? ".");
const req = createRequire(join(root, "package.json"));
const { createJiti } = await import(pathToFileURL(req.resolve("jiti")).href);
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => void mem.set(k, String(v)), removeItem: (k) => void mem.delete(k) };
globalThis.window ??= globalThis;
globalThis.AudioContext = class { state = "suspended"; resume() {} };
const jiti = createJiti(join(root, "package.json"));
const g = (f) => jiti.import(join(root, "src/game", f));
const { BUILD_TAG } = await g("build.ts");
const TM = await g("title-menu.ts");
const R = await g("results.ts");
const SS = await g("save-slots.ts");
const M = await g("save-menu.ts");
const D = await g("dungeon.ts");
const CM = await g("city-map.ts");
const { useGame, levelNote } = await g("store.ts");
const MP = await g("menu-pad.ts");
const { freshSave } = await g("content.ts");
const { normalizeSave } = await g("logic.ts");

let bad = 0;
const check = (ok, msg) => { console.log((ok ? "PASS" : "STOP") + ": B4 " + msg); if (!ok) bad += 1; };
M.installSaveMenu();
R.installResults();
const T0 = Date.UTC(2026, 10, 20, 12, 0, 0);
const at = (n) => new Date(T0 + n * 60000);
const mk = (patch = {}) => ({ ...freshSave(), started: true, scene: "bronzeville", day: 2, ...patch });
const reset = () => {
  mem.clear(); SS.resetMigrationCache();
  M.useMenus.setState({ screen: null, confirm: null, newGame: false, notice: null, tab: "load" });
  TM.useTitle.setState({ stage: "press", credits: false, quitAsk: false, focus: null });
  R.useResults.setState({ open: null, tally: null, viaJournal: false, waiting: [], review: false });
  delete globalThis.wcdClient; delete globalThis.matchMedia;
  useGame.setState({ save: mk(), mode: "title", node: null, banner: null });
};
const ids = (pc) => TM.titleRows(SS.listSlots(), { pc, liveStarted: false }).map((r) => r.id);

// --- title
reset();
check(ids(TM.isPcClient()).join() === "new,load,settings,credits", "no saves: rows " + ids(false).join("/") + " (want new/load/settings/credits; no Quit on the web)");
const load0 = TM.titleRows(SS.listSlots(), { pc: false, liveStarted: false }).find((r) => r.id === "load");
check(load0 && load0.disabled === true && load0.reason === "No saves yet", "Load is disabled with 'No saves yet'");
check(TM.isPcClient() === false && TM.quitGame() === false, "web: isPcClient false, quitGame does nothing");
globalThis.wcdClient = { quit: () => {} };
check(ids(TM.isPcClient()).at(-1) === "quit", "a PC bridge shows Quit last");
globalThis.matchMedia = (q) => ({ matches: q === "(pointer: coarse)" });
check(!ids(TM.isPcClient()).includes("quit"), "a coarse pointer (phone) never shows Quit");
reset();
const allowed = new Set([TM.CREDITS_NAME_LINE, TM.CREDITS_NOTE, "Windy City Dreams", ...TM.CREDITS_ROLES]);
check(TM.creditsLines().every((l) => allowed.has(l.text)) && TM.CREDITS_NAME_LINE === "[Name to be added]", "credits hold only the placeholder name line and role headings");
SS.saveManual(1, mk({ day: 3 }), 100, BUILD_TAG, at(1));
SS.writeAutosave(mk({ day: 7 }), 200, BUILD_TAG, at(9));
check(ids(false)[0] === "continue" && TM.defaultFocus(TM.titleRows(SS.listSlots(), { pc: false, liveStarted: false })) === "continue", "with saves Continue is first and focused");
useGame.setState({ save: mk({ day: 1 }), mode: "title" });
check(TM.continueFromTitle() === true && useGame.getState().save.day === 7 && useGame.getState().mode === "play", "Continue loaded the newest row (autosave, day 7) through the slot route");
reset();
SS.writeAutosave(mk({ day: 7 }), 200, BUILD_TAG, at(9));
TM.newGameFromTitle();
const mn = M.useMenus.getState();
check(mn.screen === "saveload" && mn.newGame === true && useGame.getState().mode === "title", "New game with only an autosave opens the slot picker (screen " + mn.screen + ") and starts nothing");
check(TM.AUTOSAVE_WARNING === "This run replaces it at its first checkpoint." && SS.listSlots().some((s) => s.id === "auto" && s.state !== "empty"), "the autosave row is listed and its warning copy is set");
reset();
M.openSaveLoad("load"); M.menuBack();
TM.newGameFromTitle();
check(useGame.getState().mode === "play" && M.useMenus.getState().screen === null, "New game with no saved row starts at once");
// --- old save through Continue
reset();
const old = mk({ day: 9, affinity: { riley: -150.5, amber: -499, lily: 0, anya: 12.5, jess: -1, sarah: 290, olivia: -20 } });
mem.set("wcd-save-v1", JSON.stringify({ state: { save: old }, version: 2 }));
mem.delete(SS.MIGRATION_KEY);
SS.resetMigrationCache();
check(SS.ensureMigrated(BUILD_TAG).status === "migrated", "an old single-blob save moves into a slot");
TM.continueFromTitle();
const sv = useGame.getState().save;
check(useGame.getState().mode === "play" && sv.day === 9, "old save loads through Continue (day " + sv.day + ")");
check(sv.affinity.amber === -499 && sv.affinity.riley === -150.5 && normalizeSave(sv).affinity.amber === -499, "negative affinity is kept (-500..+500, never clamped to 0)");
// --- results
const floorRun = (over = {}) => {
  const run = D.emptyRun("factory", "none", 5);
  Object.assign(run, { floor: 4, seed: 7, cleared: [], bossDown: false, turnNo: 14, hp: 118, de: 13 }, over);
  const map = D.genFloor("factory", run.floor, run.seed);
  run.x = map.entry.x; run.z = map.entry.z;
  return { save: { ...freshSave(), started: true, scene: "dungeon", xp: 450, dreamCoins: 23, stones: 3, dreamStones: 2, bag: [{ id: "food", qty: 4 }], dreamRun: run }, map };
};
const press = (s) => ({ ...s, dreamRun: { ...s.dreamRun, pressNo: (s.dreamRun.pressNo ?? 0) + 1 } });
const kill = (s, id) => press(D.onDreamWin(s, id));
const play = (s) => useGame.setState({ save: s, mode: "play", banner: null });
reset();
{
  const { save, map } = floorRun();
  const foes = map.ents.filter((e) => e.kind === "boss").map((e) => e.enemyId);
  let s = save; play(s);
  for (const id of foes.slice(0, 2)) { s = kill(s, id); play(s); }
  check(R.useResults.getState().open === null, "an ordinary kill opens no Results");
  s = kill(s, foes[2]); play(s);
  const r = R.useResults.getState().open;
  check(!!r && r.kind === "floor" && useGame.getState().mode === "results", "the floor clear opens Victory and mode is results");
  check(!!r && r.xp === s.xp - save.xp && r.xp > 0, "XP shown = what onDreamWin paid (+" + (r && r.xp) + ")");
  const items = JSON.stringify(r?.items ?? []);
  check(!/dreamstone/i.test(items) && !/dreamstone/i.test(JSON.stringify(r?.status ?? "")), "no Dreamstone row on a win (R3a)");
  check(!("damage" in (r ?? {})) && !JSON.stringify(r?.floorStats ?? {}).match(/damage|hit/i), "no damage stats (R4a)");
  check(CM.timePaused("results") === true, "game time is frozen in results");
  const slot0 = useGame.getState().save.slot;
  useGame.getState().passHour();
  check(useGame.getState().save.slot === slot0, "passHour does nothing while Results is open");
  R.closeResults();
  check(useGame.getState().mode === "play" && R.useResults.getState().open === null, "Continue closes Results back to play");
}
reset();
{
  const { save } = floorRun();
  const prev = press(save); play(prev);
  const after = D.dreamDefeat({ ...prev });
  useGame.setState({ save: after, mode: "play", banner: D.FALL_LINE });
  const r = R.useResults.getState().open;
  check(!!r && r.kind === "defeat" && r.xp === 0 && r.level === null, "a defeat opens the Defeat card with no XP");
  check(!!r && r.status === D.FALL_LINE, "Defeat shows the build's own FALL_LINE");
  const row = (id) => r?.lost.find((x) => x.id === id);
  check(!!row("dreamage") && row("dreamage").before === 23 && row("dreamage").after === D.defeatKeep(23), "Dreamage 23 -> " + D.defeatKeep(23) + " follows defeatKeep");
  check(!!r && r.kept.includes("Affinity with every woman"), "the Kept list names affinity");
}
reset();
{
  const { save } = floorRun({ bossDown: true });
  play({ ...save, dreamRun: { ...save.dreamRun, pressNo: 2 } });
  useGame.getState().leaveHall();
  check(R.useResults.getState().open === null, "a Dreamstone exit opens no Results");
}
// --- N3: thief-returned items netted out
reset();
{
  const { save } = floorRun();
  const stolen = { ...save, stones: save.stones - 1, bag: [{ id: "food", qty: 3 }], dreamRun: { ...save.dreamRun, stolen: { t1: ["stone", "food"] } } };
  const ret = { ...stolen, stones: stolen.stones + 1, bag: [{ id: "food", qty: 4 }], dreamRun: { ...stolen.dreamRun, stolen: {} } };
  const g0 = R.gainBetween(stolen, ret);
  check(g0.stones === 0 && (g0.bag.food ?? 0) === 0, "N3: thief-returned stone and food netted out of gains");
}
// --- N5: pad bridge
check(MP.menuPadAct("down") === "next" && MP.menuPadAct("confirm") === "activate" && MP.menuPadAct("back") === "back" && MP.stepIndex(3, -1, 1) === 0, "N5: menu-pad maps D-pad/A/B");
// --- N6: mid-floor load note
reset();
{
  const { save, map } = floorRun({ cleared: ["e1"], turnNo: 6 });
  useGame.setState({ save, mode: "title", banner: null });
  let s = save; play(s);
  for (const id of map.ents.filter((e) => e.kind === "boss").map((e) => e.enemyId)) { s = kill(s, id); play(s); }
  check(R.useResults.getState().open?.fromLoad === true && R.LOAD_NOTE === "Counted since you loaded this save", "N6: mid-floor load sets fromLoad=true with LOAD_NOTE");
}
// --- RG7: levelNote + banner clear on Results
reset();
{
  const s1 = mk({ xp: 100 });
  const b = levelNote(0, s1, "x");
  check(b.includes("Level 2.") && b.includes("Max HP ") && b.includes("Spend the point in the journal."), "RG7: levelNote carries Level + Max HP + Journal");
  const { save, map } = floorRun();
  let s = save; play(s);
  const foes = map.ents.filter((e) => e.kind === "boss").map((e) => e.enemyId);
  for (const id of foes.slice(0, 2)) { s = kill(s, id); play(s); }
  s = kill(s, foes[2]);
  useGame.setState({ save: s, mode: "play", banner: "Level 4. Max HP 205 → 208. Spend the point in the journal." });
  check(useGame.getState().mode === "results" && useGame.getState().banner === null, "RG7: opening Results clears the top banner");
}
console.log(bad === 0 ? "PASS: B4 probe done" : "STOP: B4 probe: " + bad + " check(s) failed");
process.exit(bad === 0 ? 0 : 1);
