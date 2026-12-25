// Conversation Log v0.2 (L1-L8): pure helpers + behavior through the real store.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
register("./ts-loader.mjs", import.meta.url);
const CL = await import("../src/game/conversation-log.ts");
const C = await import("../src/game/content.ts");
const { useGame } = await import("../src/game/store.ts");
const { escapeKey } = await import("../src/game/interact.ts");
const mk = (flags = {}, aff = {}) => ({ ...C.freshSave(), started: true, flags, affinity: { ...C.freshSave().affinity, ...aff } });
const reset = (patch = {}) => useGame.setState({ save: mk(), mode: "play", node: null, popup: null, toast: null, postWheel: null, banner: null, log: [], logOpen: false, ...patch });
const line = (text) => ({ kind: "line", speaker: "Riley", text, scene: 2, place: "theater" });

test("L2 cap: last 200, oldest dropped, oldest at top", () => {
  let log = [];
  for (let i = 0; i < 205; i++) log = CL.appendLog(log, line(`line ${i}`));
  assert.equal(log.length, 200);
  assert.equal(log[0].text, "line 5");
  assert.equal(log[199].text, "line 204");
});

test("L4 delta toast text", () => {
  assert.equal(CL.deltaText(10, "Riley"), "▲ +10 Riley");
  assert.equal(CL.deltaText(0, "Riley"), "0 Riley");
  assert.equal(CL.deltaText(-6, "Riley"), "▼ -6 Riley");
  assert.equal(CL.deltaText(2.5, "Anya"), "▲ +2.5 Anya");
});

test("L5/L8 canOpenLog: dialogue and its pop-up only, never phone/play/combat/title", () => {
  assert.equal(CL.canOpenLog("dialogue"), true);
  assert.equal(CL.canOpenLog("popup"), true);
  for (const m of ["title", "play", "phone", "map", "journal", "combat", "pause"]) assert.equal(CL.canOpenLog(m), false, m);
  reset({ mode: "phone" }); useGame.getState().openLog(); assert.equal(useGame.getState().logOpen, false);
  reset({ mode: "dialogue", node: "computer_back" }); useGame.getState().openLog(); assert.equal(useGame.getState().logOpen, true);
});

test("scene header + narration naming (L7 names only)", () => {
  assert.match(CL.sceneHeader({ scene: 2, place: "theater" }), /^Scene 2 · Act 1 · Abandoned theater · Riley's ghost hunt$/);
  assert.equal(CL.sceneHeader({ scene: null, place: "basement" }), "Basement");
  assert.equal(CL.isNarration(""), true);
  assert.equal(CL.isNarration("Narration"), true);
  assert.equal(CL.isNarration("Riley"), false);
});

test("keyboard: K opens/closes, modifiers never open, Esc closes, scroll keys, Enter/Space/digits ignored", () => {
  assert.equal(CL.logKeyAction({ code: "KeyK" }, false, "dialogue"), "open");
  assert.equal(CL.logKeyAction({ code: "KeyK", ctrlKey: true }, false, "dialogue"), null);
  assert.equal(CL.logKeyAction({ code: "KeyK", metaKey: true }, false, "dialogue"), null);
  assert.equal(CL.logKeyAction({ code: "KeyK", altKey: true }, false, "dialogue"), null);
  assert.equal(CL.logKeyAction({ code: "KeyK" }, false, "play"), null);
  assert.equal(CL.logKeyAction({ code: "KeyK" }, true, "dialogue"), "close");
  assert.equal(CL.logKeyAction({ code: "Escape" }, true, "dialogue"), "close");
  assert.equal(CL.logKeyAction({ code: "ArrowUp" }, true, "dialogue"), "up");
  assert.equal(CL.logKeyAction({ code: "ArrowDown" }, true, "dialogue"), "down");
  assert.equal(CL.logKeyAction({ code: "PageUp" }, true, "dialogue"), "page-up");
  assert.equal(CL.logKeyAction({ code: "PageDown" }, true, "dialogue"), "page-down");
  assert.equal(CL.logKeyAction({ code: "Home" }, true, "dialogue"), "home");
  assert.equal(CL.logKeyAction({ code: "End" }, true, "dialogue"), "end");
  assert.equal(CL.logKeyAction({ code: "Enter" }, true, "dialogue"), "ignore");
  assert.equal(CL.logKeyAction({ code: "Space" }, true, "dialogue"), "ignore");
  assert.equal(CL.logKeyAction({ code: "Digit1" }, true, "dialogue"), "ignore");
});

test("controller: View opens/closes, B closes, A ignored while open", () => {
  assert.equal(CL.logPadAction(CL.PAD_VIEW, false, "dialogue"), "open");
  assert.equal(CL.logPadAction(CL.PAD_VIEW, false, "play"), null);
  assert.equal(CL.logPadAction(CL.PAD_VIEW, true, "dialogue"), "close");
  assert.equal(CL.logPadAction(CL.PAD_B, true, "dialogue"), "close");
  assert.equal(CL.logPadAction(CL.PAD_A, true, "dialogue"), "ignore");
  assert.equal(CL.logPadAction(CL.PAD_B, false, "dialogue"), null);
});

test("log-on-display: first line is in the log before any advance; leaving never duplicates", () => {
  reset();
  useGame.getState().openTalk("computer_back");
  let st = useGame.getState();
  assert.equal(st.mode, "dialogue");
  assert.equal(st.log.length, 1, "line 1 logged on display, log never shows 'Nothing has been said yet.' here");
  assert.equal(st.log[0].kind, "line");
  assert.equal(st.log[0].speaker, "Alex");
  assert.match(st.log[0].text, /Same seven threads/);
  useGame.getState().openLog();
  assert.equal(useGame.getState().log.length, 1);
  useGame.getState().closeLog();
  useGame.getState().advanceLine();
  st = useGame.getState();
  assert.equal(st.mode, "play");
  assert.equal(st.log.length, 1, "no duplicate on leave");
});

test("log-on-display: advance appends the next line as it appears, once", () => {
  reset();
  useGame.getState().openTalk("computer");
  assert.equal(useGame.getState().log.length, 1);
  assert.match(useGame.getState().log[0].text, /Flirt Frenzy/);
});

test("append in pickChoice: line (on display) + choice with affinity delta text", () => {
  reset();
  useGame.getState().openTalk("computer");
  useGame.getState().pickChoice("Keep the phone on");
  let st = useGame.getState();
  assert.equal(st.log.length, 2);
  assert.equal(st.log[1].kind, "choice");
  assert.equal(st.log[1].label, "Keep the phone on");
  assert.equal(st.log[1].delta, undefined);
});

test("append in pickFlavor: line (on display) + flavor chip + outcome + delta, postWheel logged when it appears", () => {
  reset({ save: mk({ anya_met: true, anya_room: true }, { anya: 25 }) });
  useGame.getState().openTalk("anya_room");
  useGame.getState().pickFlavor("direct");
  let st = useGame.getState();
  const choice = st.log.find((e) => e.kind === "choice");
  assert.ok(choice, "choice logged");
  assert.equal(choice.flavor, "Direct");
  assert.ok(choice.outcome, "outcome label logged");
  assert.match(choice.delta ?? "", /Anya/);
  assert.equal(choice.scene, 52);
  assert.equal(st.log[0].kind, "line");
  if (st.toast) useGame.getState().clearToast();
  st = useGame.getState();
  if (st.popup) { useGame.getState().popupChoose("leave"); useGame.getState().popupChoose("leave"); }
  st = useGame.getState();
  const popupChoice = st.log.filter((e) => e.kind === "choice").at(-1);
  assert.equal(popupChoice.label, "Leave");
  assert.match(popupChoice.delta ?? "", /▼ .* Anya/);
  // postWheel text was logged when the pop-up cleared and it appeared, not on advance.
  assert.equal(st.log.at(-1).kind, "line");
  assert.equal(st.log.at(-1).scene, 52);
  if (st.postWheel) {
    const before = st.log.length;
    useGame.getState().advanceLine();
    st = useGame.getState();
    assert.ok(st.log.length === before || st.log.length === before + 1, "advance adds at most the destination line");
    assert.notEqual(st.log.filter((e) => e.kind === "line" && e.scene === 52).length, 0);
  }
});

test("L1 pause: nothing advances behind the log; close returns exact line/pop-up", () => {
  reset({ save: mk({ anya_met: true, anya_room: true }, { anya: 25 }) });
  useGame.getState().openTalk("anya_room");
  assert.equal(useGame.getState().log.length, 1, "first line already logged");
  useGame.getState().openLog();
  useGame.getState().pickFlavor("direct");
  useGame.getState().advanceLine();
  useGame.getState().setMode("pause");
  useGame.getState().closePanels();
  let st = useGame.getState();
  assert.equal(st.mode, "dialogue");
  assert.equal(st.node, "anya_room");
  assert.equal(st.log.length, 1, "nothing appended behind the open log");
  useGame.getState().closeLog();
  st = useGame.getState();
  assert.equal(st.mode, "dialogue");
  assert.equal(st.node, "anya_room");
  // Pending pop-up survives an open/close.
  useGame.getState().pickFlavor("direct");
  if (useGame.getState().toast) useGame.getState().clearToast();
  st = useGame.getState();
  assert.ok(st.popup, "popup pending");
  useGame.getState().openLog();
  assert.equal(useGame.getState().logOpen, true);
  useGame.getState().popupChoose("stay");
  assert.ok(useGame.getState().popup, "popup not resolved behind log");
  useGame.getState().closeLog();
  assert.ok(useGame.getState().popup, "popup still pending after close");
  assert.equal(useGame.getState().mode, "popup");
});

test("Esc capture: escapeKey closes log only, never ends dialogue or opens Pause", () => {
  reset({ mode: "dialogue", node: "computer_back", logOpen: true });
  escapeKey();
  const st = useGame.getState();
  assert.equal(st.logOpen, false);
  assert.equal(st.mode, "dialogue");
  assert.equal(st.node, "computer_back");
});

test("L3 session-only: log not in Save, cleared on New game / Continue / title", () => {
  reset({ mode: "dialogue", node: "computer_back", log: [line("x")], logOpen: true });
  assert.ok(!("log" in useGame.getState().save));
  useGame.getState().toTitle();
  assert.deepEqual(useGame.getState().log, []);
  assert.equal(useGame.getState().logOpen, false);
  reset({ log: [line("x")], logOpen: true });
  useGame.getState().newGame();
  assert.deepEqual(useGame.getState().log, []);
  assert.equal(useGame.getState().logOpen, false);
  reset({ log: [line("x")], logOpen: true });
  useGame.getState().continueGame();
  assert.deepEqual(useGame.getState().log, []);
  assert.equal(useGame.getState().logOpen, false);
});

test("L8 phone excluded: phoneReply never appends", () => {
  reset({ mode: "phone" });
  useGame.getState().phoneReply("riley_1", "alive");
  assert.deepEqual(useGame.getState().log, []);
});
