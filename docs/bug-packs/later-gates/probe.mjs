// rc7-later-gates probe for partA.sh (mode "pre") and partB.sh (mode "post"). Run from the project root:
//   node probe.mjs pre|post
// Loads the project's own src through its jiti. Prints PASS: / STOP: lines; exits 1 on any STOP or crash.
// The expected table below is typed in from GATE_TURNAWAY_SPEC_v4_3_3.md §3, independent of later-gates.data.ts.
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
const mode = process.argv[2];
let stops = 0;
const pass = (m) => console.log("PASS: " + m);
const stop = (m) => { console.log("STOP: " + m); stops++; };
const ok = (c, m, bad = "") => (c ? pass(m) : stop(m + (bad ? " :: " + bad : "")));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const WOMEN7 = ["riley", "amber", "lily", "anya", "jess", "sarah", "olivia"];
const HOME6 = ["riley", "amber", "lily", "jess", "sarah", "olivia"];
const LOC_CANONICAL_SHA = "bea4ba5bb758f8d3aef727fb02b7dcae83c60b0651c809e0c05f957a17c451d2";
const TABLE = {
  anya_home_052: ["anya", "home", 52, 20, [53]],
  riley_home_065: ["riley", "home", 65, 20, []],
  amber_home_083: ["amber", "home", 83, 20, []],
  sarah_home_093: ["sarah", "home", 93, 20, [94]],
  lily_home_134: ["lily", "home", 134, 20, [135, 136, 137]],
  jess_home_166: ["jess", "home", 166, 20, [167, 168, 169, 170, 171, 172]],
  jess_repair_192: ["jess", "repair", 192, 40, []],
  riley_repair_193: ["riley", "repair", 193, 40, [194]],
  sarah_repair_195: ["sarah", "repair", 195, 40, [196]],
  olivia_repair_197: ["olivia", "repair", 197, 40, [198, 199]],
  amber_repair_201: ["amber", "repair", 201, 40, [202, 203, 204]],
  olivia_home_205: ["olivia", "home", 205, 20, [206]],
  anya_repair_208: ["anya", "repair", 208, 40, [209, 210, 211]],
  lily_repair_214: ["lily", "repair", 214, 40, [215, 216]],
};
try {
  const req = createRequire(process.cwd() + "/package.json");
  const { createJiti } = req("jiti");
  const mem = new Map();
  globalThis.localStorage ??= { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => void mem.set(k, String(v)), removeItem: (k) => void mem.delete(k) };
  globalThis.window ??= globalThis;
  const jiti = createJiti(process.cwd() + "/scripts/x.mjs");
  const ED = await jiti.import("../src/game/endings.data.ts");
  const A2 = await jiti.import("../src/game/act2-v11a.ts");
  const C = await jiti.import("../src/game/content.ts");
  const mk = (aff = {}, flags = {}) => {
    const s = { ...C.freshSave(), started: true, slot: "morning" };
    return { ...s, affinity: { ...s.affinity, ...aff }, flags: { ...s.flags, ...flags } };
  };
  ok(same({ ...ED.GATES }, { secondDate: 0, home: 20, actVIIIRepair: 40 }), "GATES thresholds are second date 0, home 20, repair 40", JSON.stringify(ED.GATES));
  for (const [id, [w, kind, scene]] of Object.entries(TABLE)) {
    const gid = kind === "home" ? "home" : "actVIIIRepair";
    if (ED.GATE_SCENES[gid][w] !== scene) stop(`GATE_SCENES.${gid}.${w} is ${ED.GATE_SCENES[gid][w]}, spec says ${scene} (${id})`);
  }
  pass("GATE_SCENES home / repair scenes checked against the spec table");
  ok(A2.ACT2_ANYA_HOME_MODE === "hold", `ACT2_ANYA_HOME_MODE is "hold" (got ${A2.ACT2_ANYA_HOME_MODE})`);
  ok(same(ED.GATES_ENFORCED.secondDate, WOMEN7), "GATES_ENFORCED.secondDate is all seven women");
  if (mode === "pre") {
    ok(same(Object.keys(ED.GATES_ENFORCED), ["secondDate"]), "pre: GATES_ENFORCED has only secondDate (home / repair not yet enforced)", JSON.stringify(ED.GATES_ENFORCED));
  } else {
    const home = [...(ED.GATES_ENFORCED.home ?? [])];
    ok(same(home, HOME6), "GATES_ENFORCED.home is the six women without anya (52 on hold)", JSON.stringify(home));
    ok(!home.includes("anya"), "anya is NOT in GATES_ENFORCED.home");
    ok(same(ED.GATES_ENFORCED.actVIIIRepair, WOMEN7), "GATES_ENFORCED.actVIIIRepair is all seven women", JSON.stringify(ED.GATES_ENFORCED.actVIIIRepair));
    const L = await jiti.import("../src/game/later-gates.ts");
    const D = await jiti.import("../src/game/dialogue.ts");
    const LG = await jiti.import("../src/game/logic.ts");
    ok(L.LATER_GATES.length === 14, `14 gates in later-gates.data.ts (got ${L.LATER_GATES.length})`);
    const locN = Object.keys(L.LATER_GATES_LOC).length;
    const locSha = createHash("sha256").update(JSON.stringify(L.LATER_GATES_LOC)).digest("hex");
    ok(locN === 47 && locSha === LOC_CANONICAL_SHA, `loc: 47 keys and canonical sha ${LOC_CANONICAL_SHA.slice(0, 8)}... (got ${locN}, ${locSha.slice(0, 8)}...)`);
    for (const [id, [w, kind, scene, thr, skips]] of Object.entries(TABLE)) {
      const g = L.LATER_GATES.find((x) => x.id === id);
      if (!g) { stop(`gate ${id} missing`); continue; }
      const rowOk = g.woman === w && g.gate === kind && g.scene === scene && g.threshold === thr && same([...g.skips], skips);
      ok(rowOk, `${id}: ${w} ${kind} scene ${scene} threshold ${thr} skips [${skips}]`, JSON.stringify({ w: g.woman, k: g.gate, s: g.scene, t: g.threshold, sk: g.skips }));
      ok(same([...g.turnawayFlags], [`${w}_${kind}_done`, `${w}_${kind}_turnaway`]) && same([...g.passFlags], [`${w}_${kind}_done`, `${w}_${kind}_played`]), `${id}: flag names`);
      const missing = [...g.turnaway.map((l) => l.key)].filter((k) => typeof L.LATER_GATES_LOC[k] !== "string");
      ok(missing.length === 0 && g.turnaway.length === 3, `${id}: three turn-away lines, every key in loc`, missing.join(","));
      if (id !== "anya_home_052") {
        const lineOk = g.turnaway.every((ln, i) => C.LINES[L.laterTurnawayNode(g, i)]?.text === L.LATER_GATES_LOC[ln.key]);
        ok(lineOk, `${id}: turn-away dialogue nodes carry the loc text`);
      }
      const enforced = !(id === "anya_home_052");
      const atT = L.enterLaterGateScene(mk({ [w]: thr }), scene, w);
      const below = mk({ [w]: thr - 0.1 });
      const ta = L.enterLaterGateScene(below, scene, w);
      if (!enforced) {
        ok(atT.outcome === "none" && ta.outcome === "none" && !ta.save.flags[`${w}_home_turnaway`], "anya home (52 hold): not enforced, no flags at +19.9 or +20");
        continue;
      }
      ok(atT.outcome === "pass" && atT.save.flags[`${w}_${kind}_done`] && atT.save.flags[`${w}_${kind}_played`] && !atT.save.flags[`${w}_${kind}_turnaway`], `${id}: at ${thr} passes (done + played)`, atT.outcome);
      ok(ta.outcome === "turnaway" && ta.save.flags[`${w}_${kind}_done`] === true && ta.save.flags[`${w}_${kind}_turnaway`] === true && !ta.save.flags[`${w}_${kind}_played`], `${id}: at ${thr - 0.1} turns away (done + turnaway)`, ta.outcome + " " + JSON.stringify(Object.keys(ta.save.flags).filter((k) => k.startsWith(w))));
      ok(same(ta.save.affinity, below.affinity) && ta.save.slot === "afternoon", `${id}: turn-away affinity 0, slot consumed`);
      ok(L.enterLaterGateScene({ ...ta.save, affinity: { ...ta.save.affinity, [w]: 500 } }, scene, w).outcome === "resolved", `${id}: no retry after the turn-away`);
      const scoredSkips = [];
      for (const n of skips) for (const who of WOMEN7) {
        if (D.applyAffinity(ta.save, who, "flavor", 10, { scene: n, flavor: "direct" }).delta !== 0) scoredSkips.push(`${n}:${who}:wheel`);
        if (D.applyAffinity(ta.save, who, "help", 10, undefined, n).delta !== 0) scoredSkips.push(`${n}:${who}:popup`);
      }
      ok(scoredSkips.length === 0, `${id}: skipped scenes [${skips}] score nobody (Riley included)`, scoredSkips.slice(0, 6).join(","));
      if (skips.length) ok(skips.every((n) => !L.laterSceneSkipped(atT.save, n)), `${id}: a pass plays the follow-ons`);
    }
    const v = (flags, n) => L.laterSceneVariant(mk({}, flags), n)?.key ?? null;
    ok(v({ lily_home_turnaway: true }, 138) === "LOC_S138_LILY_BRIDGE_01" && v({ lily_home_played: true }, 138) === null, "Lily 138 bridge only after the 134 turn-away");
    ok(v({ anya_home_turnaway: true }, 54) === "LOC_S054_ALEXA_AFTER_TURNAWAY_01" && v({ anya_home_played: true }, 54) === null, "scene 54 Alexa variant only after Anya's 52 turn-away");
    ok(v({ olivia_repair_turnaway: true, olivia_home_turnaway: true }, 286) === "LOC_S286_OLIVIA_AFTER_TURNAWAY_01" && v({ olivia_home_turnaway: true }, 286) === null && v({ olivia_repair_turnaway: true }, 286) === null, "Olivia 286 softened only after both 197 and 205 turn-aways");
    ok(C.LINES.lg_lily_repair_214_turnaway_2?.text === "Tonight it doesn't feel like a thank-you. It feels like a habit.", "Lily 214 line 2 is the approved new line");
    ok(C.LINES.anya_later?.text === "The chair is still here. The song is still unfinished. That's the point. Don't rush it.", "live anya_later unchanged (N6 not wired while 52 holds)");
    const old = LG.normalizeSave({ ...mk({ riley: 3 }), tally: { ...C.freshSave().tally, skippableAttended: [65] } });
    ok(old.flags.riley_home_done === true && old.flags.riley_home_played === true && !old.flags.riley_home_turnaway && L.enterLaterGateScene(old, 65, "riley").outcome === "resolved", "old save: a home visit that already happened is resolved on load, not tripped");
    const fresh = LG.normalizeSave(mk({ riley: 3 }));
    ok(!Object.keys(fresh.flags).some((k) => /_(home|repair)_(done|played|turnaway)$/.test(k)), "old save: an untouched save gets no gate flags");
  }
} catch (e) {
  console.log(e && e.stack ? e.stack : String(e));
  stop("probe crashed");
}
console.log(`PROBE_STOPS=${stops}`);
process.exitCode = stops ? 1 : 0;
