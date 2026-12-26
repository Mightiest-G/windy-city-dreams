// Story task 96: conversation-log-293 — Act IX-X lines/choices log with correct scene headers,
// the 200 cap holds across the finale, and Return to Title clears the log.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
register("./ts-loader.mjs", import.meta.url);
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
const CL = await import("../src/game/conversation-log.ts");
const SC = await import("../src/game/scenes.ts");
const C = await import("../src/game/content.ts");
const { useGame } = await import("../src/game/store.ts");

test("96 scene headers for Act IX-X scenes (table title fallback, correct act)", () => {
  assert.equal(CL.sceneHeader({ scene: 217, place: "bronzeville" }),
    "Scene 217 · Act 9 · Bronzeville · Alex's home — Riley's outing arrives");
  assert.match(CL.sceneHeader({ scene: 254, place: "dungeon" }), /^Scene 254 · Act 9 · Dream hall · Cosmic void — Alexa's farewell$/);
  assert.match(CL.sceneHeader({ scene: 286, place: "city" }), /^Scene 286 · Act 10 · Avenues · Olivia's place — Visiting Olivia$/);
  assert.match(CL.sceneHeader({ scene: 293, place: "city" }), /^Scene 293 · Act 10 · Avenues · New house living room — Alex's new family$/);
});

test("96 logging every Act IX-X prose line: cap 200, oldest dropped, order kept", () => {
  let log = [];
  for (const s of SC.ACT9_10_SCENES)
    for (const l of s.prose)
      log = CL.appendLog(log, { kind: "line", speaker: "Narration", text: l.text, scene: s.scene, place: "city" });
  assert.equal(log.length, CL.LOG_CAP);
  const last = SC.act910Scene(293).prose.at(-1);
  assert.equal(log.at(-1).text, last.text);
  assert.equal(log.at(-1).scene, 293);
  // Scenes in the retained window are non-decreasing.
  for (let i = 1; i < log.length; i++) assert.ok(log[i].scene >= log[i - 1].scene);
  assert.equal(CL.isNarration("Narration"), true);
});

test("96 Alexa choice labels log as choices; log opens in dialogue only", () => {
  let log = CL.appendLog([], { kind: "choice", label: "Hold on", scene: 254, place: "dungeon" });
  log = CL.appendLog(log, { kind: "choice", label: "Let her go", scene: 254, place: "dungeon" });
  assert.deepEqual(log.map((e) => e.label), ["Hold on", "Let her go"]);
  assert.equal(CL.canOpenLog("dialogue"), true);
  assert.equal(CL.canOpenLog("journal"), false);
  assert.equal(CL.canOpenLog("title"), false);
});

test("96 ending flow clears the log on Return to Title", () => {
  const base = C.freshSave();
  const save = { ...base, started: true, affinity: { ...base.affinity, riley: 300 } };
  save.tally = { ...base.tally, firstMet: ["riley"] };
  useGame.setState({ save, mode: "dialogue", node: null, ending: null, logOpen: true,
    log: [{ kind: "line", speaker: "Narration", text: SC.act910Scene(293).prose[0].text, scene: 293, place: "city" }] });
  useGame.getState().playEnding();
  assert.equal(useGame.getState().ending.ending25, "riley-good");
  useGame.getState().returnToTitleFromEnding();
  const st = useGame.getState();
  assert.deepEqual(st.log, []);
  assert.equal(st.logOpen, false);
  assert.equal(st.mode, "title");
});
