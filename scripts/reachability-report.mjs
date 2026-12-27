#!/usr/bin/env node
/**
 * Task 372 reachability report: every scene 1-293, whether it is wired
 * (dialogue node), a home gate, or documented unwired. rc51 GAP-25
 * split: the 25 formerly collapsed-chain GAP scenes are wired one node
 * per scene at the approved approximate splits (Gabriel item 5,
 * 2026-12-26, docs/gabriel-approvals-20261226.md), so no GAP scenes
 * remain; only 24/35/37 are documented unwired.
 *
 * Usage: node scripts/reachability-report.mjs [--json]
 */
import { register } from "node:module";
register("./ts-loader.mjs", import.meta.url);

const SC = await import("../src/game/scenes.ts");
const C = await import("../src/game/content.ts");

/** Scenes with no node of their own. Empty since the rc51 GAP-25 split. */
export const GAP_SCENES = [];
/** Documented unwired (no dialogue node exists in the build). */
export const UNWIRED_SCENES = [24, 35, 37];
/** Home gates (affinity >= +20 turn-away scenes). */
export const HOME_GATES = { 52: "anya", 65: "riley", 83: "amber", 93: "sarah", 134: "lily", 166: "jess", 205: "olivia" };

/**
 * Formerly: GAP scene -> covering collapsed chain. Since the rc51
 * GAP-25 split every such scene has its own node, so this is always
 * null; kept so report consumers keep their shape.
 */
export function gapCoveredBy(_n) {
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
