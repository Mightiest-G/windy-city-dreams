// Batch #2 tasks 21-40 (docs/tasks/batch2.md Phase B) + 1-20 audit flaw fixes.
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { readFileSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);

const mem = new Map();
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
  removeItem: (k) => mem.delete(k),
};

const SET = await import("../src/game/settings.ts");
const RES = await import("../src/game/results.ts");
const SLOTS = await import("../src/game/save-slots.ts");
const AUDIO = await import("../src/game/audio.ts");
const { freshSave } = await import("../src/game/content.ts");
const { useGame, gridResults, endCombat } = await import("../src/game/store.ts");
const { escapeKey } = await import("../src/game/interact.ts");
const { canOpenLog } = await import("../src/game/conversation-log.ts");
const { sim } = await import("../src/game/input.ts");
const { hallEpilogue } = await import("../src/game/dungeon.ts");

const src = (f) => readFileSync(new URL(`../src/game/${f}`, import.meta.url), "utf8");
const overlay = src("overlay.tsx");
const started = (extra = {}) => ({ ...freshSave(), started: true, ...extra });
const run = (extra = {}) => ({
  dungeon: "factory", floor: 1, seed: 1, x: 1, z: 1, facing: 0, boon: "strike",
  exitCharges: 0, bossDown: false, cleared: [], looted: [], sprung: [], positions: {},
  kills: 0, hp: 50, de: 10, dh: 0, moves: 3, turn: "player", acted: false, fear: 0,
  blur: 0, guard: false, soulUsed: false, scripts: {}, charges: {}, guards: {}, wounds: {},
  log: ["A line from the floor."],
  ...extra,
});

// --- Task 21: Gameplay tab
test("task 21 gameplay settings normalize, persist, and gate autosave", () => {
  mem.clear();
  const s = SET.normalizeSettings({ gameplay: { objectiveHints: false, autosave: "yes" } });
  assert.equal(s.gameplay.objectiveHints, false);
  assert.equal(s.gameplay.autosave, true, "non-boolean falls back to default");
  useGame.getState().setSettings({ gameplay: { ...SET.DEFAULT_SETTINGS.gameplay, autosave: false } });
  assert.equal(SET.loadSettings().gameplay.autosave, false, "persisted device-local");
  useGame.setState({ save: started({ day: 3, scene: "basement" }), mode: "play" });
  useGame.getState().rest();
  assert.equal(SLOTS.readSlot("auto").state, "empty", "autosave off: day advance writes no autosave");
  useGame.getState().setSettings({ gameplay: { ...SET.DEFAULT_SETTINGS.gameplay, autosave: true } });
  useGame.getState().rest();
  assert.equal(SLOTS.readSlot("auto").state, "used", "autosave on: day advance autosaves");
  for (const label of ["Objective hints", "Autosave (day + floor checkpoint)", "Confirm before quitting", "Affinity toasts"]) {
    assert.ok(overlay.includes(label), label);
  }
});

// --- Task 22: Controls tab, M only
test("task 22 map opens on M only, modifiers ignored, remaps swap, joystick side", () => {
  const d = SET.DEFAULT_SETTINGS;
  assert.equal(SET.panelKeyAction({ code: "KeyM" }, d), "map");
  assert.equal(SET.panelKeyAction({ code: "KeyL" }, d), null, "L dropped (G7)");
  assert.equal(SET.panelKeyAction({ code: "KeyM", ctrlKey: true }, d), null);
  assert.equal(SET.panelKeyAction({ code: "KeyJ", metaKey: true }, d), null);
  assert.equal(SET.panelKeyAction({ code: "KeyP", altKey: true }, d), null);
  assert.equal(SET.panelKeyAction({ code: "KeyB" }, d), "bonds");
  assert.ok(!overlay.includes('"KeyL"'), "overlay no longer binds L");
  // Rebind map onto journal's key swaps instead of duplicating.
  const swapped = SET.rebind(d, "map", "KeyJ");
  assert.equal(swapped.controls.binds.map, "KeyJ");
  assert.equal(swapped.controls.binds.journal, "KeyM");
  assert.equal(new Set(Object.values(swapped.controls.binds)).size, 6, "binds stay unique");
  // Reserved / modifier codes are refused.
  for (const code of ["ControlLeft", "MetaLeft", "AltLeft", "Escape", "KeyW", "Space"]) {
    assert.equal(SET.isBindableCode(code), false, code);
    assert.equal(SET.rebind(d, "map", code).controls.binds.map, "KeyM", code);
  }
  const right = SET.normalizeSettings({ controls: { joystickSide: "right", binds: { map: "KeyN" } } });
  assert.equal(right.controls.joystickSide, "right");
  assert.equal(right.controls.binds.map, "KeyN");
  assert.ok(overlay.includes("data-joystick-side"), "HUD honours joystick side-swap");
  assert.ok(overlay.includes("Press a key…"), "remap capture UI");
});

// --- Task 23: Audio tab
test("task 23 audio sliders 0-100 step 5, mute does not zero sliders, wired to audio.ts", () => {
  const s = SET.normalizeSettings({ audio: { master: 137, music: 62, sfx: -4, muted: true } });
  assert.deepEqual(s.audio, { master: 100, music: 60, sfx: 0, muted: true }, "clamped + stepped");
  SET.applySettings(s, { documentElement: { style: {}, dataset: {} } });
  const v = AUDIO.getAudioVolumes();
  assert.deepEqual(v, { master: 1, music: 0.6, sfx: 0, muted: true });
  assert.equal(s.audio.music, 60, "mute kept the slider value");
  assert.match(overlay, /type="range" min=\{0\} max=\{100\} step=\{5\}/);
  assert.ok(overlay.includes("Mute silences everything without moving the sliders."));
});

// --- Task 24: device-local record separate from slots
test("task 24 settings live apart from save slots and old records migrate", () => {
  mem.clear();
  mem.set(SET.SETTINGS_KEY, JSON.stringify({ textScale: 115, reduceMotion: true, highDistinction: false }));
  const migrated = SET.loadSettings();
  assert.equal(migrated.textScale, 115, "task-20 record still loads");
  assert.deepEqual(migrated.gameplay, SET.DEFAULT_SETTINGS.gameplay);
  assert.deepEqual(migrated.controls.binds, SET.DEFAULT_BINDS);
  SLOTS.writeSlot(1, started({ day: 2 }));
  SET.saveSettings({ ...migrated, audio: { master: 50, music: 50, sfx: 50, muted: false } });
  SLOTS.deleteSlot(1);
  assert.equal(SET.loadSettings().audio.master, 50, "deleting a slot never touches settings");
  assert.ok(mem.has(SET.SETTINGS_KEY));
});

// --- Tasks 25-28: Title
test("tasks 25-28 title press-start, menu, load disabled state, credits, no controls paragraph", () => {
  const title = overlay.slice(overlay.indexOf("function Title("), overlay.indexOf("function LoadingScreen"));
  assert.ok(title.includes("Press start"));
  assert.ok(title.includes("unlockAudio()"), "first press unlocks audio");
  for (const label of ["Continue", "New game", "Load", "Settings", "Credits", "No saves yet", "actTitle(save)"]) {
    assert.ok(title.includes(label), label);
  }
  assert.ok(!title.includes("W walks"), "controls paragraph dropped");
  assert.ok(title.includes("Overwrite and start"), "overwrite confirm (task 27)");
  assert.ok(title.includes("Built with Muse, in Chicago"), "credits roll (task 28, placeholder removed playtest-4)");
  assert.ok(!title.includes("Placeholder roll"), "no placeholder credits");
});

test("task 26-27 Continue loads newest slot; New game writes only the chosen slot", () => {
  mem.clear();
  SLOTS.writeSlot(1, started({ day: 5, money: 11 }), { now: new Date("2026-12-20T00:00:00Z") });
  SLOTS.writeSlot("auto", started({ day: 8, money: 22 }), { now: new Date("2026-12-25T00:00:00Z") });
  useGame.setState({ save: started({ day: 1 }), mode: "title", savedAt: "2026-12-19T00:00:00.000Z" }); // playtest-11: mirror older than slots
  useGame.getState().continueGame();
  assert.equal(useGame.getState().save.day, 8, "newest (autosave) wins");
  assert.equal(useGame.getState().save.money, 22);
  useGame.getState().newGame(1);
  assert.equal(useGame.getState().save.day, 1);
  assert.equal(SLOTS.readSlot(1).record.save.day, 1, "chosen slot replaced with the fresh save");
  assert.equal(SLOTS.readSlot("auto").record.save.day, 8, "other slots untouched");
});

// --- Tasks 29-34: Results + RG7
test("task 29 results mode freezes play and owns input until Continue", () => {
  const results = RES.victoryResults({
    title: "Floor clear", subtitle: "", prevXp: 0, save: started({ xp: 10 }),
    maxHpBefore: 52, maxHpAfter: 52, points: 0,
  });
  useGame.setState({ mode: "results", results, banner: "Level 2. Spend the point in the journal." });
  useGame.getState().setMode("map");
  assert.equal(useGame.getState().mode, "results", "panel keys cannot leave Results");
  useGame.getState().closePanels();
  assert.equal(useGame.getState().mode, "results");
  escapeKey();
  assert.equal(useGame.getState().mode, "results", "Esc cannot leave Results");
  useGame.getState().closeResults();
  assert.equal(useGame.getState().mode, "play");
  assert.equal(useGame.getState().banner, null, "RG7 B: no banner after Continue");
  assert.equal(useGame.getState().results, null);
});

test("task 30 victory rows carry no Dreamstone/journal/damage rows; floor + hall clears", () => {
  const prev = started({ scene: "dungeon", dreamRun: run(), xp: 90, dreamCoins: 3, stones: 1 });
  const cleared = { ...prev, xp: 130, dreamCoins: 7, stones: 2, dreamRun: run({ bossDown: true }) };
  const floor = gridResults(prev, cleared, "Stairs open");
  assert.equal(floor.kind, "victory");
  assert.equal(floor.title, "Floor clear");
  const labels = floor.rows.map((r) => r.label.toLowerCase()).join(" ");
  assert.ok(!/dreamstone|journal|damage/.test(labels), labels);
  assert.ok(floor.rows.some((r) => r.label === "Experience" && r.value === "+40 XP"));
  const hall = gridResults(prev, { ...cleared, dreamRun: null, scene: "crossroads" }, hallEpilogue("factory"));
  assert.equal(hall.kind, "victory", "hall end is victory, not defeat");
  assert.match(hall.title, /cleared/);
  assert.equal(gridResults(prev, { ...prev, dreamRun: run() }, null), null, "plain step: no results");
});

test("task 31-34 defeat snapshot Lost/Kept/log, RG7 B/C/D level-up block rules", () => {
  const before = started({
    scene: "dungeon", dreamRun: run(), xp: 500, stones: 5, dreamCoins: 7, dreamStones: 3,
    money: 40, bag: [{ id: "food", qty: 4 }],
  });
  const after = { ...before, dreamRun: null, scene: "basement", stones: 3, dreamCoins: 4, dreamStones: 2, bag: [{ id: "food", qty: 2 }] };
  const defeat = gridResults(before, after, "You fall through.");
  assert.equal(defeat.kind, "defeat");
  assert.ok(defeat.lost.some((x) => x.includes("Waking stones × 2")), defeat.lost.join());
  assert.ok(defeat.lost.some((x) => x.includes("Dream food × 2")), defeat.lost.join());
  assert.ok(defeat.kept.some((x) => x.includes("Waking money $40")), defeat.kept.join());
  assert.ok(defeat.log.includes("A line from the floor."), "log snapshotted before the clear");
  assert.equal(defeat.levelUp, null, "RG7 D: defeat never shows a level-up block");
  // B: victory crossing a level gets exactly the §11.2 block + journal badge.
  const up = RES.victoryResults({
    title: "Floor clear", subtitle: "", prevXp: 90, save: started({ xp: 130 }),
    maxHpBefore: 52, maxHpAfter: 60, points: 1,
  });
  assert.deepEqual(RES.levelUpLines(up.levelUp), ["▲ Level up · Level 1 → 2", "Max HP 52 → 60"]);
  assert.equal(RES.journalBadge(1), "1 pt");
  assert.equal(RES.journalBadge(0), null);
  // C: no level crossed -> no block.
  const flat = RES.victoryResults({
    title: "Floor clear", subtitle: "", prevXp: 10, save: started({ xp: 40 }),
    maxHpBefore: 52, maxHpAfter: 52, points: 0,
  });
  assert.equal(flat.levelUp, null, "RG7 C");
  assert.ok(overlay.includes("data-level-up") && overlay.includes("to spend"), "block + badge rendered");
});

test("task 35 legacy CombatPanel end routes to Results, old end buttons retired", () => {
  const panel = overlay.slice(overlay.indexOf("function CombatPanel"), overlay.indexOf("const ENDING_NAME"));
  assert.ok(panel.includes(">Results<") || panel.includes("Results</Btn>"));
  assert.ok(!panel.includes(">Stand up<") && !panel.includes(">Crossroads<"), "end buttons retired");
  const combat = {
    enemyId: "moth", php: 0, pmax: 52, pde: 5, pdemax: 10, pdh: 0, pdhmax: 10,
    ehp: 3, emax: 20, pguard: false, eguard: false, estun: false, soulUsed: false,
    script: 0, fear: 0, blur: 0, charge: false, log: ["The moth wins."], phase: "lost",
    round: 3, settled: true,
  };
  const save = started({ scene: "factory", stones: 4, dreamCoins: 6, combat });
  const ended = endCombat(save, save);
  assert.equal(ended.results.kind, "defeat");
  assert.equal(ended.save.scene, "basement");
  assert.equal(ended.save.combat, null);
  assert.ok(ended.results.lost.some((x) => x.includes("Waking stones × 2")));
  assert.equal(endCombat(save, { ...save, combat: { ...combat, phase: "player" } }), null);
});

// --- Tasks 36-40: HUD + panels
test("task 36 mobile HUD decluttered at phone width", () => {
  for (const marker of ['data-hud="top"', 'data-hud="objective"', 'data-hud="actions"', "max-w-[10.5rem]", "overflow-x-auto", "hidden sm:inline", "env(safe-area-inset-bottom)"]) {
    assert.ok(overlay.includes(marker), marker);
  }
  assert.ok(!overlay.includes("> L\n"), "map button no longer labelled L");
});

test("tasks 37-40 shared PanelShell for Phone/Map/Journal/Bonds", () => {
  assert.ok(overlay.includes("function PanelShell("));
  for (const name of ["PhonePanel", "MapPanel", "JournalPanel", "BondsPanel"]) {
    const seg = overlay.slice(overlay.indexOf(`function ${name}`), overlay.indexOf("\nfunction ", overlay.indexOf(`function ${name}`) + 10));
    assert.ok(seg.includes("<PanelShell"), name);
  }
  const bonds = overlay.slice(overlay.indexOf("function BondsPanel"), overlay.indexOf("function CombatPanel"));
  assert.ok(bonds.includes('eyebrow="Relationships"'));
  assert.ok(bonds.includes("landscape:grid-cols-[1fr_1.2fr]"), "phone landscape two columns");
  assert.ok(bonds.includes("sm:grid-cols-[1fr_1.2fr]"), "desktop two columns");
  const journal = overlay.slice(overlay.indexOf("function JournalPanel"), overlay.indexOf("function BondsPanel"));
  assert.ok(journal.includes("to spend"), "journal point badge (RG7 B)");
  assert.ok(journal.includes("Nothing kept yet"), "journal empty state");
  assert.ok(!journal.includes('tab === "bonds"'), "bonds left the journal tabs");
  assert.equal(canOpenLog("phone"), false, "L8: phone stays out of Conversation Log");
  assert.ok(overlay.includes('{mode === "bonds" && <BondsPanel />}'));
  assert.ok(overlay.includes('{mode === "results" && <ResultsPanel />}'));
});

// --- 1-20 audit flaw fixes
test("flaw fix: Esc in combat/dialogue does not orphan the fight/dialogue", () => {
  for (const mode of ["combat", "dialogue", "popup"]) {
    useGame.setState({ mode, logOpen: false, save: started({ scene: "factory" }) });
    escapeKey();
    assert.equal(useGame.getState().mode, mode, mode);
  }
  useGame.setState({ mode: "play", save: started() });
});

test("flaw fix: loading a city save spawns at its own mark, not the old save's", () => {
  mem.clear();
  SLOTS.writeSlot(2, started({ scene: "city", ward: "south", mark: { x: 33, z: -44 } }));
  useGame.setState({ save: started({ scene: "city", mark: { x: -99, z: 99 } }), mode: "pause" });
  assert.equal(useGame.getState().loadFromSlot(2), true);
  assert.equal(sim.x, 33);
  assert.equal(sim.z, -44);
});

test("flaw fix: damaged slots with NaN day / bogus scene / bad arrays read damaged", () => {
  mem.clear();
  const good = started({ day: 4 });
  for (const bad of [
    { ...good, day: NaN }, { ...good, scene: "nowhere" }, { ...good, journal: "x" },
    { ...good, bag: null }, { ...good, xp: "lots" },
  ]) {
    mem.set(SLOTS.slotKey(1), JSON.stringify({
      v: 1, savedAt: new Date().toISOString(), play_seconds: 10, sceneIndex: 3, save: bad,
    }));
    assert.equal(SLOTS.readSlot(1).state, "damaged", JSON.stringify(bad.scene ?? bad.day));
  }
  SLOTS.writeSlot(1, good);
  assert.equal(SLOTS.readSlot(1).state, "used");
});

test("flaw fix: Journal/Bonds opened from Pause return to Pause; defeat never autosaves", () => {
  useGame.setState({ mode: "pause", panelReturn: null, logOpen: false, save: started() });
  useGame.getState().setMode("journal");
  assert.equal(useGame.getState().mode, "journal");
  useGame.getState().closePanels();
  assert.equal(useGame.getState().mode, "pause", "back to Pause, not dropped into play");
  const world = src("world.tsx");
  assert.ok(world.includes('stepResults?.kind === "defeat"'), "step defeat skips floor-checkpoint autosave");
  assert.ok(world.includes("gridResults(st.save"), "hall end/defeat on a step routes to Results");
});
