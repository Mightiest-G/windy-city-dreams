// rc7-title-results (Windy City Dreams): docs/ui/title-results.md v0.2 §6, owner T1-T4 / R1-R5 (Dec 12, 2026), GM review §6.
// Two-state title (press-start, then Continue / New game / Load / Settings / Credits / PC-only Quit) on save-settings v0.2's
// 3 manual + 1 autosave rows and its confirm; and the Results card (Victory after a floor / sealed-arena clear, at a hall
// end, Defeat). Standalone: imports src/game only (no src/lib).
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createJiti } from "jiti";

const mem = new Map();
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => void mem.set(k, String(v)),
  removeItem: (k) => void mem.delete(k),
};
globalThis.window ??= globalThis;
let audioStarts = 0; // resume() calls: the stub context stays suspended, so every unlockAudio() resumes it
globalThis.AudioContext = class {
  state = "suspended";
  resume() {
    audioStarts += 1;
  }
};
const jiti = createJiti(import.meta.url);
const { BUILD_TAG } = await jiti.import("../src/game/build.ts");
const TM = await jiti.import("../src/game/title-menu.ts");
const R = await jiti.import("../src/game/results.ts");
const SS = await jiti.import("../src/game/save-slots.ts");
const M = await jiti.import("../src/game/save-menu.ts");
const D = await jiti.import("../src/game/dungeon.ts");
const DR = await jiti.import("../src/game/dream.ts");
const CM = await jiti.import("../src/game/city-map.ts");
const { useGame, levelNote } = await jiti.import("../src/game/store.ts");
const MP = await jiti.import("../src/game/menu-pad.ts");
const { freshSave } = await jiti.import("../src/game/content.ts");
const { normalizeSave, sheet } = await jiti.import("../src/game/logic.ts");

const raw = (f) => readFileSync(new URL(`../src/game/${f}`, import.meta.url), "utf8");
const code = (f) => raw(f).replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");

M.installSaveMenu();
R.installResults();
const T0 = Date.UTC(2026, 10, 20, 12, 0, 0);
const at = (n) => new Date(T0 + n * 60000);
const mk = (patch = {}) => ({ ...freshSave(), started: true, scene: "bronzeville", day: 2, ...patch });
const resetStore = (patch = {}) => {
  mem.clear();
  SS.resetMigrationCache();
  M.useMenus.setState({ screen: null, confirm: null, newGame: false, notice: null, tab: "load" });
  TM.useTitle.setState({ stage: "press", credits: false, quitAsk: false, focus: null });
  R.useResults.setState({ open: null, tally: null, viaJournal: false, waiting: [], review: false });
  delete globalThis.wcdClient;
  audioStarts = 0;
  useGame.setState({ save: mk(), mode: "title", node: null, banner: null, ...patch });
};
beforeEach(() => resetStore());

// ------------------------------------------------------------------------------------------------ title

test("BUILD_TAG is rc7-title-results", () => assert.equal(BUILD_TAG, "rc7-title-results"));

test("the eyebrow 'Act I · The Mundane' is kept (T4a) and the old controls paragraph is gone", () => {
  assert.equal(TM.EYEBROW, "Act I · The Mundane");
  const v = raw("title-view.tsx");
  assert.ok(v.includes("EYEBROW"));
  assert.ok(!/W walks|A turns left|The L opens when/.test(v + raw("overlay.tsx").split("function LoadingScreen")[0].split("function Title")[1] ?? ""), "controls paragraph left the title");
  assert.ok(!code("overlay.tsx").includes("function Title("), "the one-card Title is gone from overlay.tsx");
  assert.equal((code("overlay.tsx").match(/<TitleScreen \/>/g) ?? []).length, 1);
});

test("menu rows: no saves = New game first, Load visible and disabled with 'No saves yet', no Continue, no Quit on the web", () => {
  const rows = TM.titleRows(SS.listSlots(), { pc: TM.isPcClient(), liveStarted: false });
  assert.deepEqual(rows.map((r) => r.id), ["new", "load", "settings", "credits"]);
  const load = rows.find((r) => r.id === "load");
  assert.equal(load.disabled, true);
  assert.equal(load.reason, "No saves yet");
  assert.equal(TM.defaultFocus(rows), "new");
  assert.equal(TM.moveFocus(rows, "new", 1), "settings", "focus skips the disabled Load row");
});

test("menu rows: with a save Continue shows first and is the default focus; order Continue, New game, Load, Settings, Credits", () => {
  SS.writeAutosave(mk({ day: 5 }), 60, BUILD_TAG, at(5));
  const rows = TM.titleRows(SS.listSlots(), { pc: false, liveStarted: false });
  assert.deepEqual(rows.map((r) => r.id), ["continue", "new", "load", "settings", "credits"]);
  assert.equal(TM.defaultFocus(rows), "continue");
  assert.equal(rows.find((r) => r.id === "load").disabled, false);
});

test("Quit game shows only in a PC client: never on the web, never on a phone (T2a)", () => {
  assert.equal(TM.isPcClient(), false);
  const ids = () => TM.titleRows(SS.listSlots(), { pc: TM.isPcClient(), liveStarted: false }).map((r) => r.id);
  assert.ok(!ids().includes("quit"));
  assert.equal(TM.quitGame(), false, "no bridge: nothing to call");
  let quits = 0;
  globalThis.wcdClient = { quit: () => (quits += 1) };
  assert.ok(ids().includes("quit"), "a PC client bridge shows Quit last");
  assert.equal(ids().at(-1), "quit");
  assert.equal(TM.quitGame(), true);
  assert.equal(quits, 1);
  globalThis.matchMedia = (q) => ({ matches: q === "(pointer: coarse)" });
  try {
    assert.ok(!ids().includes("quit"), "a coarse-pointer phone never shows Quit even with a bridge");
  } finally {
    delete globalThis.matchMedia;
  }
  assert.ok(code("title-menu.ts").includes("isPcClient()") && code("title-view.tsx").includes("isPcClient()"));
});

test("Continue loads the newest timestamp across the 4 rows through save-settings' slot route", () => {
  SS.saveManual(1, mk({ day: 3 }), 100, BUILD_TAG, at(1));
  SS.writeAutosave(mk({ day: 7 }), 200, BUILD_TAG, at(9));
  SS.saveManual(3, mk({ day: 4 }), 300, BUILD_TAG, at(4));
  assert.equal(TM.continueTarget(SS.listSlots(), false).id, "auto");
  useGame.setState({ save: mk({ day: 1 }), mode: "title" }); // a stale in-memory save must not win
  assert.equal(TM.continueFromTitle(), true);
  assert.equal(useGame.getState().save.day, 7, "the autosave (newest) was loaded");
  assert.equal(useGame.getState().mode, "play");
  const fn = code("title-menu.ts").split("export function continueFromTitle")[1].split("\nexport function")[0];
  assert.ok(fn.includes("loadSlot(") && fn.includes("continueTarget(listSlots()"), "Continue goes through loadSlot(newest)");
});

test("Continue falls back to the kept run only when no row is loadable (a held old save is never stranded)", () => {
  assert.equal(TM.continueTarget(SS.listSlots(), false), null);
  assert.equal(TM.continueTarget(SS.listSlots(), true).kind, "live");
  useGame.setState({ save: mk({ day: 6 }), mode: "title" });
  assert.equal(TM.continueFromTitle(), true);
  assert.equal(useGame.getState().save.day, 6);
  assert.equal(useGame.getState().mode, "play");
});

test("New game with no saved row starts at once, no confirm", () => {
  M.openSaveLoad("load");
  M.menuBack();
  TM.newGameFromTitle();
  assert.equal(useGame.getState().mode, "play");
  assert.equal(M.useMenus.getState().screen, null);
  assert.equal(M.useMenus.getState().confirm, null);
});

test("New game with only an AUTOSAVE row opens the slot picker (any of the 4 rows counts) and writes nothing", () => {
  const auto = mk({ day: 8 });
  SS.writeAutosave(auto, 50, BUILD_TAG, at(2));
  useGame.setState({ save: auto, mode: "title" });
  const before = SS.readSlot("auto");
  TM.newGameFromTitle();
  assert.equal(M.useMenus.getState().screen, "saveload");
  assert.equal(M.useMenus.getState().newGame, true);
  assert.equal(M.useMenus.getState().tab, "save");
  assert.equal(useGame.getState().mode, "title", "nothing started yet");
  assert.deepEqual(SS.readSlot("auto"), before, "nothing was overwritten");
  const ng = code("title-menu.ts").split("export function newGameFromTitle")[1].split("\nexport function")[0];
  assert.ok(ng.includes("usedRows(listSlots())") && ng.includes('openSaveLoad("save", true)') && ng.includes("startNewGame(null)"));
  assert.ok(!ng.includes("newGame()"), "no direct store.newGame (that overwrote silently)");
});

test("the New game list: empty slot starts there at once; a used slot asks first and nothing is deleted before the confirm", () => {
  SS.saveManual(1, mk({ day: 3 }), 100, BUILD_TAG, at(1));
  SS.writeAutosave(mk({ day: 4 }), 100, BUILD_TAG, at(2));
  TM.newGameFromTitle();
  M.startNewGame(2); // empty slot 2: A starts at once
  assert.equal(SS.readSlot(2).state, "ok");
  assert.equal(useGame.getState().mode, "play");
  const slot1 = JSON.stringify(SS.readSlot(1));
  // a used slot opens the confirm (the view sets it); until Overwrite runs, slot 1 is untouched
  M.useMenus.setState({ screen: "saveload", newGame: true, tab: "save", confirm: { kind: "overwrite", slot: 1 } });
  assert.equal(JSON.stringify(SS.readSlot(1)), slot1);
  M.menuBack();
  assert.equal(M.useMenus.getState().confirm, null, "Back / Esc = Cancel");
  assert.equal(JSON.stringify(SS.readSlot(1)), slot1);
  M.startNewGame(1); // Overwrite and start
  assert.notEqual(JSON.stringify(SS.readSlot(1)), slot1);
});

test("New game copy: the autosave row carries the one-line warning, the confirm says 'Start a new game in Slot N?' with Cancel focused", () => {
  assert.equal(TM.AUTOSAVE_WARNING, "This run replaces it at its first checkpoint.");
  assert.equal(TM.NEW_GAME_CONFIRM_TITLE(1), "Start a new game in Slot 1?");
  assert.equal(TM.NEW_GAME_CONFIRM_BODY(1), "The save in Slot 1 will be replaced by the new game. This cannot be undone.");
  assert.equal(TM.NEW_GAME_CONFIRM_ACTION, "Overwrite and start");
  const v = code("save-settings-view.tsx");
  assert.ok(v.includes("AUTOSAVE_WARNING") && v.includes("warn={newGame && x.id === \"auto\"") && v.includes("⚠ {warn}"), "the warning line is rendered on the autosave row");
  assert.ok(v.includes("NEW_GAME_CONFIRM_TITLE(confirm.slot)") && v.includes("NEW_GAME_CONFIRM_ACTION") && v.includes("NEW_GAME_CONFIRM_BODY(confirm.slot)"));
  assert.ok(/ref=\{cancelRef\}/.test(v) && v.includes("cancelRef.current?.focus()"), "Cancel keeps the default focus");
  assert.ok(!v.includes("const shown = tab ===") , "the autosave row is listed in New game (read-only), not hidden");
  assert.ok(!/<MenuBtn onClick=\{\(\) => openSaveLoad\("load"\)\}>Load<\/MenuBtn>/.test(v), "the interim top-right Load / Settings buttons left (the menu has the rows)");
});

test("the save-settings slot list and confirm are reused, not copied", () => {
  const tv = code("title-view.tsx") + code("title-menu.ts");
  assert.ok(!/localStorage|wcd\/slot_|wcd\/auto|wcd-save-v1|LEGACY_KEY/.test(tv), "no slot storage route of its own");
  assert.ok(!/function SlotRow|function ConfirmModal/.test(tv));
  const sv = code("save-settings-view.tsx");
  assert.ok(sv.includes("function SlotRow(") && sv.includes("function ConfirmModal"));
  assert.ok(tv.includes("openSaveLoad(\"save\", true)") && tv.includes("openSaveLoad(\"load\")") && tv.includes("openSettings()") && tv.includes("loadSlot("));
});

test("press-start: any key starts (not Esc, not a lone modifier, not a browser shortcut); the first press unlocks audio; the menu opens after release", () => {
  assert.equal(TM.isStartKey({ code: "KeyA" }), true);
  assert.equal(TM.isStartKey({ code: "Enter" }), true);
  assert.equal(TM.isStartKey({ code: "Escape" }), false);
  assert.equal(TM.isStartKey({ code: "ShiftLeft" }), false);
  assert.equal(TM.isStartKey({ code: "KeyR", ctrlKey: true }), false);
  assert.equal(TM.useTitle.getState().stage, "press");
  TM.pressStart();
  assert.ok(audioStarts >= 1, "unlockAudio ran on the press");
  assert.equal(TM.useTitle.getState().stage, "press", "the press alone does not open the menu");
  TM.openMenu();
  assert.equal(TM.useTitle.getState().stage, "menu");
  TM.backToPress(); // Esc / B on the menu
  assert.equal(TM.useTitle.getState().stage, "press");
  const v = code("title-view.tsx").split("function PressStart")[1].split("// ----")[0];
  assert.ok(v.includes("pressStart()") && v.includes("openMenu()") && v.includes("keyup") && v.includes("onPointerUp"));
  assert.ok(!/\bback\b/.test(v.split("usePad(")[1].split("\n  );")[0].replace(/\/\/.*$/gm, "").replace("B does nothing here", "")) , "pad B does nothing on press-start");
  assert.ok(raw("overlay.tsx").includes("document.addEventListener(\"visibilitychange\", wake)") && code("overlay.tsx").includes("unlockAudio();"), "the visibilitychange unlock stays");
});

test("Quit to title lands on the menu (state 2), not on press-start", () => {
  TM.openMenu();
  useGame.setState({ save: mk(), mode: "play" });
  M.quitToTitle();
  assert.equal(useGame.getState().mode, "title");
  assert.equal(TM.useTitle.getState().stage, "menu");
});

test("Credits is a placeholder roll with no names (T3a); 60 px/s, 4x on hold", () => {
  const lines = TM.creditsLines();
  const allowed = new Set([TM.CREDITS_NAME_LINE, TM.CREDITS_NOTE, "Windy City Dreams", ...TM.CREDITS_ROLES]);
  for (const l of lines) assert.ok(allowed.has(l.text), `unexpected credits line: ${l.text}`);
  assert.equal(lines.filter((l) => l.kind === "name").every((l) => l.text === "[Name to be added]"), true);
  assert.equal(TM.CREDITS_SCROLL_PX_S, 60);
  assert.equal(TM.CREDITS_FAST_FACTOR, 4);
  const src = code("title-menu.ts").split("export const CREDITS_ROLES")[1].split("export function creditsLines")[0];
  assert.ok(!/[A-Z][a-z]+ [A-Z][a-z]+/.test(src.replace(/Game design|Story and writing|Art and 3D|Music and sound|Engineering|Playtesting|Fonts and asset licences/g, "")), "no personal names in the roll");
});

test("gamepad: A / Start start, D-pad and stick move, B goes back, a held button fires once, idle is detected", () => {
  const snap = (over = {}) => ({ buttons: [], x: 0, y: 0, ...over });
  const b = (i) => Object.assign([], { [i]: true });
  assert.deepEqual(TM.padEdges(snap(), snap({ buttons: b(0) })), ["confirm"]);
  assert.deepEqual(TM.padEdges(snap({ buttons: b(0) }), snap({ buttons: b(0) })), []);
  assert.deepEqual(TM.padEdges(snap(), snap({ buttons: b(9) })), ["start"]);
  assert.deepEqual(TM.padEdges(snap(), snap({ buttons: b(13) })), ["down"]);
  assert.deepEqual(TM.padEdges(snap(), snap({ y: -0.9 })), ["up"]);
  assert.deepEqual(TM.padEdges(snap(), snap({ buttons: b(1) })), ["back"]);
  assert.equal(TM.padIdle(snap()), true);
  assert.equal(TM.padIdle(snap({ buttons: b(0) })), false);
});

test("old saves load through Continue: the single blob is moved into a slot and negative affinity is never clamped", () => {
  const old = mk({ day: 9, affinity: { riley: -150.5, amber: -499, lily: 0, anya: 12.5, jess: -1, sarah: 290, olivia: -20 } });
  mem.set("wcd-save-v1", JSON.stringify({ state: { save: old }, version: 2 }));
  mem.delete(SS.MIGRATION_KEY);
  SS.resetMigrationCache();
  assert.equal(SS.ensureMigrated(BUILD_TAG).status, "migrated");
  assert.equal(TM.continueFromTitle(), true);
  const s = useGame.getState().save;
  assert.equal(s.day, 9);
  assert.equal(s.affinity.amber, -499);
  assert.equal(s.affinity.riley, -150.5);
  assert.ok(!/affinity/.test(code("results.ts") + code("title-menu.ts") + code("title-view.tsx") + code("results-view.tsx")), "title and Results never touch affinity (no clamp to 0)");
});

test("N4: title-view and results-view stay >= 18 px on desktop (no text-xs / text-sm / text-[10px] and no bare text-base without sm:text-lg)", () => {
  for (const f of ["title-view.tsx", "results-view.tsx"]) {
    const c = code(f);
    assert.ok(!/text-xs|text-sm|text-\[10px\]/.test(c), f + " has sub-16 px class");
    const bare = [...c.matchAll(/\btext-base\b(?!\s+sm:text-lg\b)/g)];
    assert.equal(bare.length, 0, f + " has bare text-base (16 px on desktop) without sm:text-lg");
  }
});

test("save-menu's newGame wrapper counts the autosave row too", () => {
  assert.ok(code("save-menu.ts").includes("SLOT_IDS.some((id) => readSlot(id).state !== \"empty\")"));
  SS.writeAutosave(mk(), 1, BUILD_TAG, at(1));
  useGame.getState().newGame(); // the wrapped store action
  assert.equal(M.useMenus.getState().screen, "saveload");
  assert.equal(useGame.getState().mode, "title");
});

// ------------------------------------------------------------------------------------------------ results

/** A floor of the Dream Factory with the engine's own rewards (onDreamWin) applied one foe per press. */
function floorRun({ floor = 4, seed = 7, xp = 450, bossDown = false, cleared = [] } = {}) {
  const run = D.emptyRun("factory", "none", 5);
  Object.assign(run, { floor, seed, cleared, bossDown, turnNo: 14, hp: 118, de: 13 });
  const map = D.genFloor("factory", floor, seed);
  const e = map.ents.find((x) => x.kind === "entry" || x.kind === "stairs") ?? { x: 5, z: 7 };
  run.x = map.entry.x;
  run.z = map.entry.z;
  void e;
  return { save: { ...freshSave(), started: true, scene: "dungeon", xp, dreamCoins: 23, stones: 3, dreamStones: 2, bag: [{ id: "food", qty: 4 }], dreamRun: run }, map };
}
const press = (save) => ({ ...save, dreamRun: { ...save.dreamRun, pressNo: (save.dreamRun.pressNo ?? 0) + 1 } });
const killOne = (save, enemyId) => press(D.onDreamWin(save, enemyId));
const play = (save) => useGame.setState({ save, mode: "play", banner: null });

test("Mode has a results mode and game time is frozen in it", () => {
  assert.match(code("types.ts"), /\| "results"/);
  assert.equal(CM.timePaused("results"), true);
  assert.equal(CM.timePaused("play"), false);
  const s0 = mk({ scene: "bronzeville", slot: "morning" });
  useGame.setState({ save: s0, mode: "results" });
  useGame.getState().passHour();
  assert.equal(useGame.getState().save.slot, "morning");
});

test("a floor clear opens Victory: build XP rule, level up, Dreamage, items, This floor; no Dreamstone / journal line / damage (R1a-R4a)", () => {
  const { save, map } = floorRun();
  const ids = map.ents.filter((e) => e.kind === "boss").map((e) => e.enemyId);
  assert.equal(ids.length, 3, "F4 is three Mirror Selves");
  let s = save;
  play(s);
  s = killOne(s, ids[0]);
  play(s);
  assert.equal(R.useResults.getState().open, null, "an ordinary kill stays a banner");
  s = killOne(s, ids[1]);
  play(s);
  assert.equal(R.useResults.getState().open, null);
  s = killOne(s, ids[2]);
  play(s);
  const r = R.useResults.getState().open;
  assert.ok(r, "the clear opened Results");
  assert.equal(useGame.getState().mode, "results");
  assert.equal(r.kind, "floor");
  assert.equal(r.hall, "Dream Factory");
  assert.equal(r.heading, "Floor 4 of 5");
  assert.equal(r.status, D.STAIRS_OPEN_LINE);
  assert.equal(r.xp, 3 * 18 * 4, "3 bosses x 18 x floor 4 = +216 (build rule, R2a)");
  assert.equal(s.xp - save.xp, r.xp, "the card shows exactly what onDreamWin paid");
  assert.equal(r.bar.beforeLevel, 3);
  assert.equal(r.level.before, 3);
  assert.equal(r.level.after, 4);
  assert.equal(r.level.hpBefore, 205);
  assert.equal(r.level.hpAfter, 208);
  assert.deepEqual([r.bar.have, r.bar.need], [66, 400]);
  assert.equal(r.dreamageTotal, s.dreamCoins);
  assert.equal(r.dreamage, s.dreamCoins - save.dreamCoins);
  assert.deepEqual(r.foes, ["Mirror Self A", "Mirror Self B", "Mirror Self C"]);
  assert.equal(r.floorStats.turns, 14);
  assert.equal(r.floorStats.hpMax, sheet(s).hp);
  assert.equal(r.floorStats.deMax, 21);
  assert.ok(!JSON.stringify(r).toLowerCase().includes("dreamstone"), "no Dreamstone anywhere on a win");
  assert.ok(!("journal" in r) && !("damage" in r) && !("hitRate" in r));
  assert.ok(r.log.length <= 6);
});

test("a thief returning a Dreamstone does not put a Dreamstone line on a win (R3a); realm drops stay out of Dreamage", () => {
  const { save, map } = floorRun({ floor: 2, seed: 3 });
  const foe = map.ents.find((e) => e.kind === "enemy" || e.kind === "boss");
  const prev = { ...save, dreamRun: { ...save.dreamRun, stolen: { [foe.id]: ["dreamstone", "stone"] } } };
  const next = D.onDreamWin(prev, foe.enemyId);
  assert.equal(next.dreamStones, prev.dreamStones + 1);
  const g = R.gainBetween(prev, next);
  const items = R.buildWin("floor", { dungeon: "factory", seed: 3, floor: 2, xpAtFloorStart: prev.xp, floorGain: g, hallGain: g }, press(next).dreamRun, next).items;
  assert.ok(items.every((i) => i.id !== "dreamstone"));
  const win = code("results.ts").split("function itemsOf")[1].split("\nconst lastLines")[0];
  assert.ok(!/dreamStones|Dreamstone/i.test(win));
  assert.ok(!/Dreamstone|Journal line|journal line|hit rate|damage/i.test(code("results-view.tsx").replace(/Journal/g, "")), "the Results view has no such rows");
});

test("Results never changes the XP rule: it reads dungeon.ts / dream.ts and holds no rule of its own (R2a)", () => {
  const c = code("results.ts");
  assert.ok(c.includes('levelFromXp') && c.includes('from "./dungeon"'));
  assert.ok(!/\* ?18|18 ?\*|\* ?8\b|100 \* |level \*\* ?2/.test(c), "no XP arithmetic in results.ts");
});

test("a hall end (the last floor's stairs taken) opens Victory with the epilogue and 'Return to the crossroads'", () => {
  const { save, map } = floorRun({ floor: 5, seed: 11, bossDown: true });
  const stairs = map.ents.find((e) => e.kind === "stairs");
  const prev = { ...save, dreamRun: { ...save.dreamRun, floor: 5, seed: 11, bossDown: true, moves: 3, turn: "player", x: stairs.x - 1, z: stairs.z, facing: 0, pressNo: 4 } };
  let out = null;
  for (let facing = 0; facing < 4 && !out; facing += 1) {
    const probe = { ...prev, dreamRun: { ...prev.dreamRun, facing } };
    const r = D.stepDream(probe, "forward", D.gridStatsFor ? D.gridStatsFor(probe) : { hp: 208, atk: 7, def: 3, intAtk: 8, willpower: 3, spd: 6, hit: 8, dream: 2, de: 21, dhMax: 12, mov: 3, weaveCost: 6, weavePower: 1.6, range: 1, element: null, fearTurns: 2, blurCut: 1 });
    if (r.save.scene === "crossroads") out = r;
  }
  assert.ok(out, "stepping onto the open last-floor stairs leaves the hall");
  play(prev);
  useGame.setState({ save: out.save, mode: "play", banner: out.banner });
  const r = R.useResults.getState().open;
  assert.ok(r && r.kind === "hall");
  assert.equal(r.status, D.hallEpilogue("factory"));
  assert.equal(r.heading, "Hall cleared");
  assert.match(code("results-view.tsx"), /Return to the crossroads/);
});

test("Defeat: before / after / lost follow defeatKeep (23 to 12, 3 to 2, 2 to 1, 4 to 2); Kept list; FALL_LINE; no XP", () => {
  const { save } = floorRun();
  const prev = press(save);
  play(prev);
  const after = D.dreamDefeat({ ...prev, dreamRun: prev.dreamRun });
  useGame.setState({ save: after, mode: "play", banner: D.FALL_LINE });
  const r = R.useResults.getState().open;
  assert.ok(r && r.kind === "defeat");
  assert.equal(r.status, D.FALL_LINE);
  const row = (id) => r.lost.find((x) => x.id === id);
  assert.deepEqual([row("dreamage").before, row("dreamage").after, row("dreamage").lost], [23, 12, 11]);
  assert.deepEqual([row("stone").before, row("stone").after], [3, 2]);
  assert.deepEqual([row("dreamstone").before, row("dreamstone").after], [2, 1]);
  assert.deepEqual([row("food").before, row("food").after, row("food").lost], [4, 2, 2]);
  assert.deepEqual([...r.kept], ["Equipped gear", "Key and story items", "Waking money", "Affinity with every woman"]);
  assert.equal(r.xp, 0);
  assert.equal(r.level, null);
  assert.equal(after.xp, save.xp, "XP and level are untouched");
});

test("a Dreamstone exit is not a fight end and gets no Results screen", () => {
  const { save } = floorRun({ bossDown: true });
  const s = { ...save, dreamRun: { ...save.dreamRun, pressNo: 2 }, dreamStones: 2 };
  play(s);
  useGame.getState().leaveHall();
  assert.equal(R.useResults.getState().open, null);
  assert.equal(useGame.getState().mode, "play");
  assert.equal(useGame.getState().save.scene, "crossroads");
});

test("loading a save never opens Results, even onto a floor the previous run had just cleared", () => {
  const { save } = floorRun();
  play(press(save));
  const loaded = { ...press(press(save)), dreamRun: { ...press(press(save)).dreamRun, bossDown: true } };
  useGame.setState({ save: loaded, mode: "pause" });
  assert.equal(R.useResults.getState().open, null);
  useGame.setState({ mode: "play" });
  assert.equal(R.useResults.getState().open, null);
});

test("Results owns input: held inputs block presses until released; Esc = Continue only on Victory; no Journal on Defeat; never auto-closes", () => {
  R.inputDown(R.keyId("Enter"));
  const { save } = floorRun({ floor: 1, seed: 5 });
  play(press(save));
  R.openResults({ ...R.buildDefeat(press(save), D.dreamDefeat(press(save)), D.FALL_LINE) });
  assert.equal(R.guardReady(), false, "Enter was held when the card opened");
  R.inputUp(R.keyId("Enter"));
  assert.equal(R.guardReady(), true);
  R.openJournalFromResults();
  assert.equal(useGame.getState().mode, "results", "no Journal on Defeat");
  const v = code("results-view.tsx");
  assert.ok(/e\.code === "Escape"[\s\S]{0,260}r\.kind !== "defeat"[\s\S]{0,40}closeResults\(\)/.test(v), "Esc does nothing on Defeat");
  assert.ok(/a === "back"[\s\S]{0,260}r\.kind !== "defeat"[\s\S]{0,40}closeResults\(\)/.test(v), "pad B does nothing on Defeat");
  assert.ok(v.includes("guardReady()") && v.includes("stopImmediatePropagation()"));
  assert.ok(!/setTimeout|setInterval/.test(v + code("results.ts")), "never dismisses on a timer");
  R.closeResults();
  assert.equal(useGame.getState().mode, "play");
});

test("Journal from Results comes back to the card on close", () => {
  const { save } = floorRun({ floor: 1, seed: 5 });
  play(press(save));
  R.openResults(R.buildDefeat(press(save), D.dreamDefeat(press(save)), null));
  R.useResults.setState({ open: { ...R.useResults.getState().open, kind: "floor" } });
  R.openJournalFromResults();
  assert.equal(useGame.getState().mode, "journal");
  useGame.getState().closePanels();
  assert.equal(useGame.getState().mode, "results");
  assert.ok(R.useResults.getState().open);
});

test("the Results mock rows: Continue / Review log / Journal in that focus order, Journal badge on unspent points, Review log = last 6 lines", () => {
  const v = code("results-view.tsx");
  assert.ok(v.includes('["continue", "log", "journal"]') && v.includes('["continue", "log"]'));
  assert.ok(v.includes('data-badge="points"'));
  assert.equal(R.REVIEW_LOG_LINES, 6);
  assert.equal(R.CHECKPOINT_ON_CLEAR, false, "Results adds no autosave write of its own");
});

test("no new Save fields: Results state is not persisted and an old save normalizes unchanged", () => {
  const before = Object.keys(freshSave()).sort().join(",");
  const old = JSON.parse(JSON.stringify(freshSave()));
  assert.equal(Object.keys(normalizeSave(old)).sort().join(","), before);
  assert.equal((code("types.ts").match(/"results"/g) ?? []).length, 1, "types.ts only gains the Mode member");
});

// ------------------------------------------------------------------------------------------------ GM review fixes (N3, N5, N6, RG7)

test("N3: thief-returned items are netted out of Results gains (not shown as '+1'), while real drops still show", () => {
  const { save } = floorRun();
  const stolen = { ...save, stones: save.stones - 1, bag: [{ id: "food", qty: 3 }], dreamRun: { ...save.dreamRun, stolen: { "thief-1": ["stone", "food"] } } };
  const afterReturnOnly = { ...stolen, stones: stolen.stones + 1, bag: [{ id: "food", qty: 4 }], dreamRun: { ...stolen.dreamRun, stolen: {} } };
  const g0 = R.gainBetween(stolen, afterReturnOnly);
  assert.equal(g0.stones, 0, "returned waking stone is not a gain");
  assert.equal(g0.bag.food ?? 0, 0, "returned Dream food is not a gain");

  const afterReturnPlusDrop = { ...stolen, stones: stolen.stones + 2, bag: [{ id: "food", qty: 5 }], dreamRun: { ...stolen.dreamRun, stolen: {} } };
  const g1 = R.gainBetween(stolen, afterReturnPlusDrop);
  assert.equal(g1.stones, 1, "one real waking stone drop survives netting");
  assert.equal(g1.bag.food, 1, "one real Dream food drop survives netting");
});

test("N5: pad bridge covers every sub-screen reachable from the title (New game with saves, Load, Settings, confirms)", () => {
  assert.equal(MP.menuPadAct("up"), "prev");
  assert.equal(MP.menuPadAct("down"), "next");
  assert.equal(MP.menuPadAct("left"), "dec");
  assert.equal(MP.menuPadAct("right"), "inc");
  assert.equal(MP.menuPadAct("confirm"), "activate");
  assert.equal(MP.menuPadAct("back"), "back");
  assert.equal(MP.menuPadAct("start"), null);
  assert.equal(MP.stepIndex(4, -1, 1), 0);
  assert.equal(MP.stepIndex(4, -1, -1), 3);
  assert.equal(MP.stepIndex(4, 3, 1), 3);
  assert.equal(MP.nudgeValue(50, 0, 100, 10, 1), 60);
  assert.equal(MP.nudgeValue(0, 0, 100, 10, -1), 0);
  const ssv = code("save-settings-view.tsx");
  assert.ok(ssv.includes('data-pad-root="screen"') && ssv.includes('data-pad-root="confirm"'), "both screens and confirms expose pad roots");
  assert.ok(ssv.includes("menuPadAct") && ssv.includes("padEdges") && ssv.includes("padSnap"), "save-settings-view polls the pad");
  assert.ok(ssv.includes("menuBack()"), "pad B calls menuBack");
});

test("N6: a mid-floor load marks Results with 'Counted since you loaded this save'; a fresh floor entry does not", () => {
  assert.equal(R.LOAD_NOTE, "Counted since you loaded this save");
  const { save, map } = floorRun({ floor: 4, seed: 7, cleared: ["e1"], turnNo: 6 });
  const ids = map.ents.filter((e) => e.kind === "boss").map((e) => e.enemyId);
  // Load into a mid-floor run (turnNo > 1 / cleared non-empty): tally begins on a load
  useGame.setState({ save, mode: "title", banner: null });
  let s = save;
  play(s);
  for (const id of ids) {
    s = killOne(s, id);
    play(s);
  }
  const rLoad = R.useResults.getState().open;
  assert.ok(rLoad && rLoad.kind === "floor");
  assert.equal(rLoad.fromLoad, true, "mid-floor load sets fromLoad");
  assert.ok(code("results-view.tsx").includes("LOAD_NOTE") && code("results-view.tsx").includes('data-note="from-load"'));

  // Fresh floor entry (turnNo 1, cleared empty, bossDown false): fromLoad is false
  resetStore();
  const fresh = floorRun({ floor: 4, seed: 7, cleared: [], bossDown: false });
  fresh.save.dreamRun.turnNo = 1;
  let s2 = fresh.save;
  play(s2);
  for (const id of ids) {
    s2 = killOne(s2, id);
    play(s2);
  }
  const rFresh = R.useResults.getState().open;
  assert.ok(rFresh && rFresh.kind === "floor");
  assert.equal(rFresh.fromLoad, false, "fresh floor entry has fromLoad false");
});

test("RG7: level-up placement — sole banner on normal kill (no DreamBar HP note), consolidated block + cleared banner on Results, none on Defeat", () => {
  // 1. Normal kill / non-Results level-up: top banner is the sole notice with Max HP before -> after
  const s1 = mk({ xp: 100 }); // Level 2 (from 0 -> 100)
  const b1 = levelNote(0, s1, "It comes apart.");
  assert.equal(b1, `Level 2. Max HP ${sheet(mk({ xp: 0 })).hp} → ${sheet(s1).hp}. Spend the point in the journal.`);
  assert.equal(levelNote(100, s1, "It comes apart."), "It comes apart.", "no level-up keeps normal banner");
  const ov = code("overlay.tsx");
  assert.ok(!ov.includes('data-testid="level-up"'), "DreamBar 4 s HP note removed from overlay.tsx");
  assert.ok(!ov.includes("levelUpNote("), "overlay.tsx no longer calls levelUpNote");

  // 2. Results with a level-up: consolidated block (no redundant Journal sentence), banner cleared on open
  const { save, map } = floorRun();
  const ids = map.ents.filter((e) => e.kind === "boss").map((e) => e.enemyId);
  let s = save;
  play(s);
  s = killOne(s, ids[0]); play(s);
  s = killOne(s, ids[1]); play(s);
  s = killOne(s, ids[2]);
  useGame.setState({ save: s, mode: "play", banner: "Level 4. Max HP 205 → 208. Spend the point in the journal." });
  const r = R.useResults.getState().open;
  assert.ok(r && r.kind === "floor" && r.level, "Victory card carries the level-up");
  assert.equal(useGame.getState().banner, null, "banner cleared when Results opens so nothing lingers");
  const rv = code("results-view.tsx");
  assert.ok(rv.includes('data-level-up="results"') && rv.includes("▲ Level up · Level") && rv.includes("Max HP {r.level.hpBefore} → {r.level.hpAfter}"));
  assert.ok(!rv.includes("to spend in the Journal"), "redundant Journal sentence removed from Results level-up block");
  assert.ok(rv.includes('data-badge="points"'), "Journal badge stays");

  // 3. Defeat: no level-up block, banner cleared
  resetStore();
  const def = floorRun();
  const prev = press(def.save);
  play(prev);
  useGame.setState({ save: D.dreamDefeat({ ...prev }), mode: "play", banner: D.FALL_LINE });
  const rd = R.useResults.getState().open;
  assert.ok(rd && rd.kind === "defeat");
  assert.equal(rd.level, null);
  assert.equal(useGame.getState().banner, null);
});
