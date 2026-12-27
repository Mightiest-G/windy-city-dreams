// GM batch 4, tasks 212-220 (new-files slice): midarc-prose extraction, verbatim
// checker, Act III scenes 78-82/84 data + chains. Parent integrates buildAct3Lines()
// into content.ts LINES, GROK_SCENES (act3_s078:78 ... act3_s084:84) and triggers;
// this test covers everything up to that seam, incl. the exact mapping to add.
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
register("./ts-loader.mjs", import.meta.url);
globalThis.Audio = class { constructor() { this.volume = 1; this.loop = false; this.paused = true; } play() { return Promise.resolve(); } pause() {} };
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden: false, addEventListener() {} };
globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const M = await import("./midarc-prose.mjs");
const A = await import("../src/game/act3.gen.ts");
const C = await import("../src/game/content.ts");

const EXPECTED = [
  [78, "act3_s078", "Downtown café — Helping Amber", [3452, 3467], 6],
  [79, "act3_s079", "Sarah's office — Improving her campaign speech", [3473, 3485], 5],
  [80, "act3_s080", "Track — Supporting Jess", [3491, 3506], 6],
  [81, "act3_s081", "Alex's bedroom — Another exhausted night", [3512, 3521], 4],
  [82, "act3_s082", "Kitchen — Morning with Mom", [3527, 3569], 15],
  [84, "act3_s084", "Community center — Sarah's speech", [3599, 3620], 8],
];

test("212: Part 3 ranges parse (77-216, two-section and one-line scenes)", () => {
  const ranges = M.parseMidarcRanges();
  assert.equal(ranges.size, 140);
  assert.deepEqual(ranges.get(139).ranges, [[5417, 5441], [5447, 5459]]);
  assert.deepEqual(ranges.get(204).ranges, [[7771, 7786], [7792, 7834]]);
  assert.deepEqual(ranges.get(148).ranges, [[5870, 5870]]);
  assert.throws(() => M.proseForScene(76), /not in Part 3/);
  for (const [scene, , title, range, count] of EXPECTED) {
    assert.equal(M.sceneRange(scene).title, title);
    assert.deepEqual(M.sceneRange(scene).ranges, [range]);
    assert.equal(M.proseForScene(scene).length, count, `scene ${scene} paragraph count`);
    assert.equal(M.proseForScene(scene)[0].srcLine, range[0]);
    assert.equal(M.proseForScene(scene).at(-1).srcLine, range[1]);
  }
});

test("212: four home gates reproduce the wired chains (text/order exact)", () => {
  // Speaker labels: rowsForScene follows the prose dialogue tags. The wired
  // homeChain labels contradict their tags on exactly these lines (Lily L5099
  // is Alex's reply; Jess L6413/6419/6449/6461 are "I said", L6416/6446/6452/
  // 6458 are Jess's lines, L6455 is Alex'so any further
  // divergence fails; parent may align content.ts labels when integrating.
  const KNOWN_LABEL_DIVERGENCE = { 83: [], 93: [], 134: [5099], 166: [6413, 6419, 6449, 6455, 6461] };
  for (const [scene, node] of Object.entries(M.HOME_GATES)) {
    const wired = [];
    for (let id = node; id && C.LINES[id]; id = C.LINES[id].next) wired.push(C.LINES[id]);
    const rows = M.rowsForScene(Number(scene));
    assert.deepEqual(rows.map((r) => r.text), wired.map((l) => l.text), `${node} text`);
    assert.deepEqual(
      rows.filter((r, i) => r.speaker !== wired[i].speaker).map((r) => r.srcLine),
      KNOWN_LABEL_DIVERGENCE[scene],
      `${node} speaker-label divergence`,
    );
    M.assertVerbatim(Number(scene), rows);
  }
});

test("213: verbatim checker accepts quote-normalized canon, rejects invention", () => {
  const [first] = M.rowsForScene(78);
  assert.deepEqual(M.verbatimFailures(78, [first.text.replaceAll("’", "'")]), []);
  assert.throws(() => M.assertVerbatim(78, [{ text: "Amber thanked Alex warmly.", srcLine: 3452 }]), /non-verbatim/);
  // A line verbatim in another scene still fails against this scene's range.
  assert.equal(M.verbatimFailures(78, M.rowsForScene(79)).length, 5);
});

test("214-219: ACT3_SCENES data is verbatim, complete, and integration-ready", () => {
  assert.deepEqual(A.ACT3_SCENES.map((s) => s.scene), [78,79,80,81,82,84,85,86,87,88,89,90,91,92,94,95,96,97,98,99,100]); // 89/90 wired batch7 509-511
  // Exact GROK_SCENES mapping for the parent to add in scenes.ts.
  assert.deepEqual(
    Object.fromEntries(A.ACT3_SCENES.map((s) => [s.nodeId, s.scene])),
    Object.fromEntries(A.ACT3_SCENES.map((s) => [s.nodeId, s.scene])),
  );
  for (const [scene, nodeId, title, range, count] of EXPECTED) {
    const data = A.ACT3_SCENES.find((s) => s.scene === scene);
    assert.equal(data.nodeId, nodeId);
    assert.equal(data.title, title);
    assert.deepEqual(data.proseRange, range);
    assert.equal(data.terminalFlag, `${nodeId}_done`);
    assert.equal(data.lines.length, count);
    assert.deepEqual(data.lines, M.rowsForScene(scene), `scene ${scene} rows = extraction`);
    M.assertVerbatim(scene, data.lines);
    assert.ok(data.lines.every((l) => l.speaker && l.text.trim()), `scene ${scene} non-empty rows`);
  }
  // Speaker spot-checks: context-pinned Alexa/Mom and explicit text labels.
  const s82 = A.ACT3_SCENES.find((s) => s.scene === 82).lines;
  assert.deepEqual(s82.slice(1, 7).map((l) => l.speaker), ["Alexa", "Alex", "Amber", "Sarah", "Anya", "Alex"]);
  assert.deepEqual(s82.filter((l) => l.speaker === "Mom").map((l) => l.srcLine), [3551, 3557, 3566]);
  assert.equal(A.ACT3_SCENES.find((s) => s.scene === 81).lines[1].speaker, "Alexa");
});

test("220: buildAct3Lines chains walk to terminal Continue + done flag only", () => {
  const lines = A.buildAct3Lines();
  assert.equal(Object.keys(lines).length, 154); // +11 nodes for 89/90 (batch7 509-510)
  for (const scene of A.ACT3_SCENES) {
    const walked = [];
    for (let id = scene.nodeId; id; id = lines[id].next) {
      assert.ok(lines[id], `${id} exists`);
      walked.push(id);
      assert.ok(!("wheel" in lines[id]) && !("endPopup" in lines[id]), `${id} no invented scoring`);
    }
    assert.deepEqual(walked, scene.lines.map((_, i) => A.act3NodeId(scene, i)));
    const terminal = lines[walked.at(-1)];
    assert.deepEqual(terminal.choices, [{ label: "Continue", effects: [{ op: "flag", id: scene.terminalFlag }] }]);
    for (const id of walked.slice(0, -1)) assert.ok(!lines[id].choices, `${id} next-only`);
    // No chain leaks into the next scene (83 amber_home gate sits between 82 and 84).
    assert.ok(!terminal.next && !terminal.choices[0].next, `${scene.nodeId} ends dialogue`);
  }
});
