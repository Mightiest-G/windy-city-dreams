// rc7-affinity-popup-bonds (Windy City Dreams only): dialogue-wheel.md §14 follow-ups (phone-landscape and controller
// affinity pop-ups, 44 pt phone-landscape Bonds). The K / View conversation Log bind is NOT part of this package.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createJiti } from "jiti";

const mem = new Map();
globalThis.localStorage ??= {
  getItem: (k) => mem.get(k) ?? null,
  setItem: (k, v) => void mem.set(k, String(v)),
  removeItem: (k) => void mem.delete(k),
};
globalThis.window ??= globalThis;
const jiti = createJiti(import.meta.url);
const P = await jiti.import("../src/game/affinity-popup-bonds.ts");
const A = await jiti.import("../src/game/affinity.ts");
const D = await jiti.import("../src/game/endings.data.ts");
const { useGame } = await jiti.import("../src/game/store.ts");
const { freshSave } = await jiti.import("../src/game/content.ts");
const { normalizeSave } = await jiti.import("../src/game/logic.ts");
const { BUILD_TAG } = await jiti.import("../src/game/build.ts");

const src = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const code = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
const MOD = "src/game/affinity-popup-bonds-view.tsx";

test("BUILD_TAG is rc7-affinity-popup-bonds", () => {
  assert.equal(BUILD_TAG, "rc7-affinity-popup-bonds");
});

test("phone landscape: option rows are at least 56 pt, and the two-column card is used", () => {
  assert.ok(P.POPUP_LANDSCAPE_ROW_MIN >= 56);
  const m = code(src(MOD));
  assert.match(m, /data-apb="popup-landscape"/);
  assert.match(m, /style=\{\{ minHeight: POPUP_LANDSCAPE_ROW_MIN \}\}/);
  assert.match(P.PHONE_LANDSCAPE_QUERY, /orientation: landscape/);
  assert.match(m, /env\(safe-area-inset-left\)/);
});

test("controller: pad-focus state exists; A chooses, B dismisses; default focus is the first option, never Leave", () => {
  const m = code(src(MOD));
  assert.match(m, /data-apb=\{pad \? "popup-controller" : "popup"\}/);
  assert.match(m, /navigator\.getGamepads/);
  assert.equal(P.defaultPopupFocus(["stay", "help", "leave"]), 0);
  assert.equal(P.defaultPopupFocus(["help", "leave"]), 0);
  assert.equal(P.defaultPopupFocus(["leave", "stay"]), 1);
  const snap = (b, y = 0) => ({ buttons: Array.from({ length: 17 }, (_, i) => b.includes(i)), axes: [0, y] });
  assert.equal(P.padAction(null, snap([0])), "choose");
  assert.equal(P.padAction(null, snap([1])), "dismiss");
  assert.equal(P.padAction(null, snap([13])), "down");
  assert.equal(P.padAction(null, snap([12])), "up");
  assert.equal(P.padAction(snap([0]), snap([0])), null, "held button is not repeated");
  assert.equal(P.padAction(null, snap([], 0.9)), "down");
  assert.equal(P.padAction(snap([], 0.9), snap([], 0.9)), null);
  assert.equal(P.movePopupFocus(["stay", "help", "leave"], 2, 1), 0);
  assert.equal(P.movePopupFocus(["stay", "help", "leave"], 0, -1), 2);
});

// Files this package adds or edits. city-map.ts keeps an unused reserved constant WHEEL_LOG_KEY_PROPOSED = "KeyK"
// (city-map package); that reservation is not a handler, so the check looks for KeyK used as input, and for Log screens.
const APB_FILES = ["src/game/affinity-popup-bonds.ts", "src/game/affinity-popup-bonds-view.tsx", "src/game/overlay.tsx"];
export function logBindFindings(files) {
  const out = [];
  for (const [f, raw] of files) {
    const c = code(raw);
    if (/(code|key)\s*(===|==|!==)\s*["']KeyK["']|["']KeyK["']\s*(===|==)\s*(e|ev|event)\.(code|key)|case\s+["']KeyK["']|\bKeyK\s*:/.test(c)) out.push(f + ": KeyK handler");
    if (/buttons\s*\??\.?\s*\[\s*8\s*\]|buttons\s*\.\s*at\s*\(\s*8\s*\)/.test(c)) out.push(f + ": View/Back pad button read");
    if (/ConversationLog|LogScreen|DialogueLog|conversation-log|data-log-screen/.test(c)) out.push(f + ": Log screen");
  }
  return out;
}

test("no conversation Log bind: no KeyK handler, no View/Back pad bind, no Log screen", () => {
  assert.deepEqual(logBindFindings(APB_FILES.map((f) => [f, src(f)])), []);
  const snap = (b) => ({ buttons: Array.from({ length: 17 }, (_, i) => b.includes(i)), axes: [0, 0] });
  assert.equal(P.padAction(null, snap([8])), null, "View/Back is not read");
  assert.equal(P.padAction(null, snap([9])), null, "Start is not handled here");
});

test("affinity stays -500..+500 and negatives are never clamped to 0", () => {
  assert.equal(D.AFFINITY_RANGE.min, -500);
  assert.equal(D.AFFINITY_RANGE.max, 500);
  assert.equal(A.clampAffinity(-150.5), -150.5);
  assert.equal(A.clampAffinity(-600), -500);
  assert.equal(A.clampAffinity(600), 500);
  assert.equal(P.signedAffinity(-15), "−15");
  assert.equal(P.signedAffinity(-500), "−500");
  assert.equal(P.signedAffinity(10), "+10");
  assert.ok(P.bipolarBar(-250).negative);
  assert.ok(P.bipolarBar(-250).left < P.bipolarBar(0).zero);
  const c = code(src(MOD));
  assert.ok(!/Math\.max\(\s*0\s*,\s*(value|v|n|save\.affinity)/.test(c), "no clamp to 0 in the follow-ups");
});

test("old saves load: negatives kept, version 1 (-20..100) migrates, nothing new is required in the save", () => {
  const old = { ...freshSave(), started: true, version: 2, affinity: { ...freshSave().affinity, riley: -150.5, lily: -3 } };
  const n = normalizeSave(JSON.parse(JSON.stringify(old)));
  assert.equal(n.affinity.riley, -150.5);
  assert.equal(n.affinity.lily, -3);
  const v1 = { ...freshSave(), started: true, version: 1, affinity: { ...freshSave().affinity, amber: -20 } };
  const m = normalizeSave(JSON.parse(JSON.stringify(v1)));
  assert.equal(m.version, 2);
  assert.ok(m.affinity.amber < 0, "legacy negative stays negative");
});

test("Leave still asks once more and dismiss makes no change (store behaviour unchanged)", () => {
  const save = { ...freshSave(), started: true, version: 2 };
  useGame.setState({ save, mode: "popup", node: null, toast: null, popup: { scene: 3, target: "lily", options: ["stay", "leave"], armed: false, ready: true, next: null } });
  const before = useGame.getState().save.affinity.lily;
  useGame.getState().popupChoose("leave");
  assert.equal(useGame.getState().popup.armed, true);
  assert.equal(useGame.getState().save.affinity.lily, before);
  useGame.getState().popupDismiss();
  assert.equal(useGame.getState().save.affinity.lily, before);
  assert.equal(useGame.getState().popup, null);
});

test("Bonds phone landscape: 44 pt rows and a 44 pt Close, two panes, scrolling list with More cue", () => {
  assert.equal(P.BONDS_LANDSCAPE_TARGET_MIN, 44);
  const m = code(src(MOD));
  assert.match(m, /data-apb="bonds-landscape"/);
  assert.match(m, /height: BONDS_LANDSCAPE_TARGET_MIN, minHeight: BONDS_LANDSCAPE_TARGET_MIN/);
  assert.match(m, /overflow-y-auto/);
  assert.match(m, /More/);
  assert.match(m, /scrollIntoView/);
  assert.equal(P.rowsBelowFold(0, 250, 350), true);
  assert.equal(P.rowsBelowFold(100, 250, 350), false);
  const o = code(src("src/game/overlay.tsx"));
  assert.match(o, /if \(tab === "bonds" && bondsLandscape\) return <BondsLandscape save=\{save\} close=\{close\} \/>;/);
  assert.match(o, /\{mode === "popup" && <AffinityPopupFollowups \/>\}/);
});

test("Grok extras kept: the live AffinityPopup and the stacked Bonds cards are still in overlay.tsx", () => {
  const o = code(src("src/game/overlay.tsx"));
  assert.match(o, /function AffinityPopup\(\)/);
  assert.match(o, /\{tab === "bonds" && \(/);
});
