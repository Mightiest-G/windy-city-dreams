// Story task 94: VN route-coverage QA for Acts IX-X (scenes 217-293) + the 25 endings.
// Run: node scripts/vn-route-coverage-qa.mjs
// Prints coverage and every GAP (summary-only / adapted / missing canon prose / unwired nodes).
// Exits non-zero only on structural breakage; GAPs are reported, not hidden and not faked.
import { register } from "node:module";
register("./ts-loader.mjs", import.meta.url);
const SC = await import("../src/game/scenes.ts");
const D = await import("../src/game/endings.data.ts");

const problems = [];
const gaps = [];
const scenes = SC.ACT9_10_SCENES;

// Route chain 217 -> 293.
if (scenes.length !== 77) problems.push(`expected 77 Act IX-X scenes, got ${scenes.length}`);
for (let n = 217; n <= 293; n++) {
  const s = SC.act910Scene(n);
  if (!s) { problems.push(`scene ${n} missing from act9-10.gen.ts`); continue; }
  const row = SC.sceneRow(n);
  if (!row || row.act !== s.act || row.title !== s.title) problems.push(`scene ${n} disagrees with the 293 table`);
  if (!s.prose.length) problems.push(`scene ${n} has no prose`);
  if (n < 293 && SC.act910Next(n) !== n + 1) problems.push(`route break after scene ${n}`);
  if (s.status === "summary-only") gaps.push(`scene ${n} (${s.title}): SUMMARY ONLY — one recap sentence, no dialogue exists in canon`);
  if (s.status === "adapted") gaps.push(`scene ${n} (${s.title}): ADAPTED — shared prose paragraph L9989 split across 283-287`);
  if (!s.focus.length) gaps.push(`scene ${n} (${s.title}): no seven-flavor wheel focus established (dream/combat/story scene)`);
}
// Playable-node hookup: data is wired, content.ts owns dialogue nodes.
const wiredNodes = Object.values(SC.GROK_SCENES).filter((n) => n >= 217);
if (!wiredNodes.length)
  gaps.push("scenes 217-293: prose/scoring data wired in act9-10.gen.ts, but no playable dialogue node reaches them yet (content.ts hookup, other agent)");
// Alexa choice + endings.
for (const n of D.TRUE_RULE.choiceScenes) if (!SC.act910Scene(n)) problems.push(`Alexa choice scene ${n} missing`);
gaps.push("Hold on branch: mechanics/flags only — no canon Hold-on prose exists (prose doc Part 3 GAP), none invented");
if (D.ENDINGS_25.length !== 25) problems.push(`expected 25 endings, got ${D.ENDINGS_25.length}`);
for (const row of D.ENDINGS_25)
  if (row.epilogue === "gap") gaps.push(`ending ${row.id}: epilogue prose GAP — no canon text, summary card is mechanics only`);
gaps.push("SIGMA/LONER/LOSER thresholds are GDD-author proposals in ENDINGS_CONFIG.special, pending Gabriel");
gaps.push("scene 293 scoring note claims '90 affinity required for a woman's ending slide' — conflicts with locked bands (Good >= +290); bands win, note preserved in data");

const byStatus = scenes.reduce((a, s) => ((a[s.status] = (a[s.status] ?? 0) + 1), a), {});
console.log(`Act IX-X route coverage: ${scenes.length}/77 scenes (217-293), ` +
  `${scenes.reduce((a, s) => a + s.prose.length, 0)} prose lines, ` +
  `${scenes.reduce((a, s) => a + s.focus.length, 0)} focus rows, statuses ${JSON.stringify(byStatus)}`);
console.log(`Endings: ${D.ENDINGS_25.length}/25 catalogued; canon epilogue only for TRUE (finale 288-293)`);
for (const g of gaps) console.log(`GAP: ${g}`);
for (const p of problems) console.log(`PROBLEM: ${p}`);
console.log(problems.length ? `QA FAILED: ${problems.length} structural problem(s)` : "QA OK (structural); GAPs above are canon/hookup gaps, not failures");
process.exit(problems.length ? 1 : 0);
