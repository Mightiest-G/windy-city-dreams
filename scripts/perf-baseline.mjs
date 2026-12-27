#!/usr/bin/env node
/**
 * GM386 performance baseline (Node-side only, NOT FPS): timings for content
 * load and story-graph walk on this machine. Browser FPS / city load with
 * live R2 models are not measured here and must not be inferred from these
 * numbers. Usage: node scripts/perf-baseline.mjs
 */
import { register } from "node:module";
import { performance } from "node:perf_hooks";

register("./ts-loader.mjs", import.meta.url);

const t0 = performance.now();
const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts");
const SC = await import("../src/game/scenes.ts");
const REACH = await import("./reachability-report.mjs");
const contentLoadMs = performance.now() - t0;

function timeit(label, fn, reps = 1) {
  const start = performance.now();
  let out;
  for (let i = 0; i < reps; i++) out = fn();
  return { label, reps, ms: performance.now() - start, out };
}

export function perfBaseline() {
  const save = { ...C.freshSave(), started: true, day: 6, flags: { act2_s077_done: true } };
  const rows = timeit("reachabilityRows (293 scenes)", () => REACH.reachabilityRows(), 20);
  const active = timeit("activeStoryScene", () => L.activeStoryScene(save), 1000);
  const interacts = timeit(
    "interacts(all 15 scenes)",
    () => ["bronzeville", "basement", "store", "theater", "laundry", "cafe", "argyle", "track", "wells", "edgewater", "crossroads", "factory", "city", "train", "dungeon"]
      .reduce((n, s) => n + L.interacts(s).length, 0),
    100,
  );
  const serialize = timeit("JSON.stringify(freshSave)", () => JSON.stringify(C.freshSave()).length, 1000);
  return {
    note: "Node-side timings only; not FPS, not browser/city load",
    contentLoadMs,
    dialogueNodes: Object.keys(C.LINES).length,
    grokScenes: new Set(Object.values(SC.GROK_SCENES)).size,
    timings: [rows, active, interacts, serialize].map(({ label, reps, ms }) => ({
      label, reps, totalMs: Number(ms.toFixed(2)), perCallMs: Number((ms / reps).toFixed(4)),
    })),
    checks: {
      reachabilityRows: rows.out.length,
      activeScene: active.out?.scene ?? null,
      interactCount: interacts.out,
      freshSaveBytes: serialize.out,
    },
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(JSON.stringify(perfBaseline(), null, 2));
}
