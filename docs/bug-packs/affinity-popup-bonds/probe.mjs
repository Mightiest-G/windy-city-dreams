// rc7-affinity-popup-bonds probe for partA.sh ("pre") and partB.sh ("post"). Run from the project root: node probe.mjs pre|post
// Loads the project's own src through its jiti with an in-memory localStorage. Prints PASS: / STOP: lines; exit 1 on any STOP or crash.
import { createRequire } from "node:module";
const mode = process.argv[2];
let stops = 0;
const pass = (m) => console.log("PASS: " + m);
const stop = (m) => { console.log("STOP: " + m); stops++; };
const ok = (c, m, bad = "") => (c ? pass(m) : stop(m + (bad ? " :: " + bad : "")));
const mem = new Map();
globalThis.localStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => void mem.set(k, String(v)),
  removeItem: (k) => void mem.delete(k),
};
globalThis.window ??= globalThis;
try {
  if (mode !== "pre" && mode !== "post") throw new Error("usage: node probe.mjs pre|post");
  const req = createRequire(process.cwd() + "/package.json");
  const { createJiti } = req("jiti");
  const jiti = createJiti(process.cwd() + "/scripts/x.mjs");
  const L = await jiti.import("../src/game/logic.ts");
  const C = await jiti.import("../src/game/content.ts");
  const A = await jiti.import("../src/game/affinity.ts");
  const D = await jiti.import("../src/game/endings.data.ts");
  const DL = await jiti.import("../src/game/dialogue.ts");
  const { useGame } = await jiti.import("../src/game/store.ts");

  ok(D.AFFINITY_RANGE.min === -500 && D.AFFINITY_RANGE.max === 500 && D.START_AFFINITY === 0, "affinity range -500..+500, start 0");
  ok(A.clampAffinity(-150.5) === -150.5 && A.clampAffinity(-1) === -1 && A.clampAffinity(-600) === -500 && A.clampAffinity(600) === 500, "clampAffinity keeps legal negatives, clamps only at -500 / +500");
  ok(DL.POPUP_DELTA.stay === 5 && DL.POPUP_DELTA.help === 10 && DL.POPUP_DELTA.leave === -15, "pop-up deltas Stay +5 / Help +10 / Leave -15");

  // Old saves: v2 negatives kept; v1 (-20..100) migrates without clamping negatives to 0.
  const NEG = { riley: -150.5, amber: -499, lily: 0, anya: 12.5, jess: -1, sarah: 290, olivia: -20 };
  const v2 = L.normalizeSave(JSON.parse(JSON.stringify({ ...C.freshSave(), started: true, version: 2, affinity: { ...NEG } })));
  ok(JSON.stringify(v2.affinity) === JSON.stringify(NEG), "old v2 save keeps negative affinity", JSON.stringify(v2.affinity));
  const v1 = L.normalizeSave(JSON.parse(JSON.stringify({ ...C.freshSave(), started: true, version: 1, affinity: { ...C.freshSave().affinity, amber: -20, riley: 50 } })));
  ok(v1.version === 2 && v1.affinity.amber < 0, "old v1 save migrates and its negative stays negative", JSON.stringify(v1.affinity));

  // Pop-up behaviour through the store: Leave arms on the first press, dismiss changes nothing.
  const fresh = () => ({ ...C.freshSave(), started: true, version: 2 });
  useGame.setState({ save: fresh(), mode: "popup", node: null, toast: null, popup: { scene: 3, target: "lily", options: ["stay", "leave"], armed: false, ready: true, next: null } });
  useGame.getState().popupChoose("leave");
  ok(useGame.getState().popup?.armed === true && useGame.getState().save.affinity.lily === 0, "Leave asks once more before it applies");
  useGame.getState().popupChoose("leave");
  ok(useGame.getState().save.affinity.lily === -15 && useGame.getState().popup === null, "second Leave press applies -15 (negative kept)", String(useGame.getState().save.affinity.lily));
  useGame.setState({ save: fresh(), mode: "popup", node: null, toast: null, popup: { scene: 3, target: "lily", options: ["stay", "leave"], armed: false, ready: true, next: null } });
  useGame.getState().popupChoose("stay");
  ok(useGame.getState().save.affinity.lily === 5, "Stay applies +5");
  useGame.setState({ save: { ...fresh(), affinity: { ...fresh().affinity, lily: -30 } }, mode: "popup", node: null, toast: null, popup: { scene: 3, target: "lily", options: ["stay", "leave"], armed: false, ready: true, next: null } });
  useGame.getState().popupDismiss();
  ok(useGame.getState().save.affinity.lily === -30 && useGame.getState().popup === null, "dismiss makes no change (negative stays -30)");

  if (mode === "post") {
    const P = await jiti.import("../src/game/affinity-popup-bonds.ts");
    ok(P.POPUP_LANDSCAPE_ROW_MIN >= 56, "phone-landscape pop-up option rows >= 56 pt", String(P.POPUP_LANDSCAPE_ROW_MIN));
    ok(P.BONDS_LANDSCAPE_TARGET_MIN >= 44, "phone-landscape Bonds rows and Close >= 44 pt", String(P.BONDS_LANDSCAPE_TARGET_MIN));
    ok(/orientation: landscape/.test(P.PHONE_LANDSCAPE_QUERY) && /max-height/.test(P.PHONE_LANDSCAPE_QUERY), "phone-landscape query is landscape + short height");
    ok(P.defaultPopupFocus(["stay", "help", "leave"]) === 0 && P.defaultPopupFocus(["leave", "stay"]) === 1 && P.defaultPopupFocus(["help", "leave"]) === 0, "default focus is the first option, never Leave");
    const snap = (b, y = 0) => ({ buttons: Array.from({ length: 17 }, (_, i) => b.includes(i)), axes: [0, y] });
    ok(P.padAction(null, snap([0])) === "choose" && P.padAction(null, snap([1])) === "dismiss", "controller: A chooses, B dismisses");
    ok(P.padAction(null, snap([12])) === "up" && P.padAction(null, snap([13])) === "down" && P.padAction(null, snap([], -0.9)) === "up", "controller: D-pad / stick move focus");
    ok(P.padAction(null, snap([8])) === null, "controller: View/Back (button 8) is not bound");
    ok(P.signedAffinity(-15) === "\u221215" && P.signedAffinity(-500) === "\u2212500" && P.bipolarBar(-250).negative === true, "Bonds shows negatives with their sign (never clamped to 0)");
    ok(P.rowsBelowFold(0, 250, 350) === true && P.rowsBelowFold(100, 250, 350) === false, "Bonds More cue follows the list overflow");
  }
} catch (e) {
  console.log(String(e && e.stack ? e.stack : e));
  stop("probe crashed");
}
if (stops) { console.log("PROBE_STOP_TOTAL=" + stops); process.exitCode = 1; } else console.log("PROBE_OK");
