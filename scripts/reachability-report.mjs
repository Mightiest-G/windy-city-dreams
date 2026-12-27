#!/usr/bin/env node
/**
 * Task 372 reachability report: every scene 1-293, whether it is wired
 * (dialogue node), a home gate, a logged GAP (covered by a collapsed chain
 * or unwired), or documented unwired. GAP approximate splits were approved
 * by Gabriel 2026-12-26 (docs/gabriel-approvals-20261226.md): the covered
 * prose plays inside its chain; the split points below are the approved
 * approximate boundaries, documented rather than re-chained in this slice.
 *
 * Usage: node scripts/reachability-report.mjs [--json]
 */
import { register } from "node:module";
register("./ts-loader.mjs", import.meta.url);

const SC = await import("../src/game/scenes.ts");
const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts");

/** Scenes with no node of their own: prose covered by a collapsed chain. */
export const GAP_SCENES = [
  89, 90, 102, 104, 106, 107, 108, 109, 111, 112, 117, 118, 119, 127,
  151, 154, 161, 163, 164, 171, 172, 179, 183, 186, 188, 190, 209,
];
/** Documented unwired (no dialogue node exists in the build). */
export const UNWIRED_SCENES = [24, 35, 37];
/** Home gates (affinity >= +20 turn-away scenes). */
export const HOME_GATES = { 52: "anya", 65: "riley", 83: "amber", 93: "sarah", 134: "lily", 166: "jess", 205: "olivia" };

/**
 * Approved approximate GAP splits (2026-12-26): GAP scene -> chain scene
 * whose collapsed prose covers it. 89/90 share prose L3737-L3767 (split
 * approximately at the midpoint, ~L3752) and stay unwired in this slice;
 * every other GAP scene's prose plays inside its chain.
 */
export function gapCoveredBy(n) {
  if (n === 89 || n === 90) return null; // shared range, approx split ~L3752, unwired
  for (const [chain, last] of Object.entries(L.COLLAPSED_LAST)) {
    if (n > Number(chain) && n <= last) return Number(chain);
  }
  return null;
}

export function reachabilityRows() {
  const inv = {};
  for (const [k, v] of Object.entries(SC.GROK_SCENES)) (inv[v] ??= []).push(k);
  const rows = [];
  for (let n = 1; n <= 293; n++) {
    const row = SC.sceneRow(n);
    const nodes = (inv[n] ?? []).filter((k) => C.LINES[k]);
    let status;
    if (GAP_SCENES.includes(n)) status = gapCoveredBy(n) ? `GAP (covered by chain ${gapCoveredBy(n)}, approx split approved)` : "GAP (shared prose, approx split approved, unwired)";
    else if (UNWIRED_SCENES.includes(n)) status = "documented unwired (no node)";
    else if (nodes.length) status = "wired";
    else status = "UNREACHABLE (no node, not GAP/unwired)";
    rows.push({
      scene: n,
      act: row?.act ?? null,
      title: row?.title ?? "",
      mandatory: Boolean(row?.mandatory),
      homeGate: HOME_GATES[n] ?? null,
      nodes,
      status,
      reachable: status === "wired" || status.startsWith("GAP (covered"),
    });
  }
  return rows;
}

export function reachabilitySummary(rows = reachabilityRows()) {
  const count = (pred) => rows.filter(pred).length;
  return {
    total: rows.length,
    wired: count((r) => r.status === "wired"),
    gapCovered: count((r) => r.status.startsWith("GAP (covered")),
    gapUnwired: count((r) => r.status.startsWith("GAP (shared")),
    documentedUnwired: count((r) => r.status.startsWith("documented")),
    unreachable: count((r) => r.status.startsWith("UNREACHABLE")),
    homeGates: count((r) => r.homeGate),
    reachable: count((r) => r.reachable),
  };
}

const isMain = process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop());
if (isMain) {
  const rows = reachabilityRows();
  if (process.argv.includes("--json")) {
    console.log(JSON.stringify({ summary: reachabilitySummary(rows), rows }, null, 2));
  } else {
    for (const r of rows)
      console.log(`${String(r.scene).padStart(3)} act${r.act} ${r.mandatory ? "mandatory" : "skippable"}${r.homeGate ? ` home-gate:${r.homeGate}` : ""} ${r.status} ${r.nodes.join(",")} — ${r.title}`);
    console.log("summary", JSON.stringify(reachabilitySummary(rows)));
  }
}
