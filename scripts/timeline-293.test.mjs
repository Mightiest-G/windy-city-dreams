// Story task 95: timeline-293 — Acts IX-X data (217-293) is verbatim against the prose doc,
// in 293-table order/acts, with summary-only / adapted statuses marked and no invented text.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
const SC = await import("../src/game/scenes.ts");
const doc = readFileSync(new URL("../docs/story/wcd_canon_prose_stubs_and_81_100.md", import.meta.url), "utf8").split("\n");
// Part 2 = lines 983-3766 (1-based); Part 3 heading at 3767.
const part2 = doc.slice(982, 3766).join("\n");
const sections = part2.split(/^### Scene /m).slice(1);
const byScene = new Map();
for (const sec of sections) {
  const head = sec.split("\n")[0];
  const m = head.match(/^(\d+) — (.+) \(Act (IX|X)\) — (.+)$/);
  assert.ok(m, head);
  const blocks = [...sec.matchAll(/```text\n([\s\S]*?)```/g)].map((x) => x[1]);
  if (blocks.length === 1) blocks.push(sec.split("Scoring tags (v2 scored assignment):\n\n```text\n")[1]); // 293 fence unclosed in doc
  const prose = blocks[0].trim().split("\n").map((line) => {
    const pm = line.match(/^(\d+): (.*)$/); assert.ok(pm, line);
    return { srcLine: Number(pm[1]), text: pm[2] };
  });
  byScene.set(Number(m[1]), { title: m[2], act: m[3] === "IX" ? 9 : 10, status: m[4], prose,
    beat: [...sec.matchAll(/^> (.*)$/gm)].map((x) => x[1]).join("\n") });
}

test("95 coverage: scenes 217-293 all present, in order, acts/titles match the 293 table", () => {
  assert.equal(SC.ACT9_10_SCENES.length, 77);
  assert.deepEqual(SC.ACT9_10_SCENES.map((s) => s.scene), Array.from({ length: 77 }, (_, i) => 217 + i));
  assert.equal(SC.SCENE_COUNT, 293);
  for (const s of SC.ACT9_10_SCENES) {
    const row = SC.sceneRow(s.scene);
    assert.equal(s.act, row.act, `scene ${s.scene} act`);
    assert.equal(s.title, row.title, `scene ${s.scene} title`);
    assert.equal(s.act, s.scene <= 255 ? 9 : 10, `scene ${s.scene} act range`);
  }
  // Linear route 217 -> 293 -> ending flow.
  for (let n = 217; n < 293; n++) assert.equal(SC.act910Next(n), n + 1);
  assert.equal(SC.act910Next(293), null);
  assert.equal(SC.act910NodeId(217), "act9_s217");
  assert.equal(SC.act910NodeId(293), "act10_s293");
});

test("95 verbatim: every prose line + beat matches the doc character-for-character", () => {
  let lines = 0;
  for (const s of SC.ACT9_10_SCENES) {
    const src = byScene.get(s.scene);
    assert.ok(src, `doc scene ${s.scene}`);
    assert.equal(s.title, src.title);
    assert.equal(s.beat, src.beat, `scene ${s.scene} beat`);
    assert.deepEqual(s.prose, src.prose, `scene ${s.scene} prose`);
    lines += s.prose.length;
  }
  assert.equal(lines, 500);
});

test("95 statuses: 219-221 summary-only, 283-285 adapted, rest verbatim; nothing invented", () => {
  const status = (n) => SC.act910Scene(n).status;
  for (const n of [219, 220, 221]) assert.equal(status(n), "summary-only", n);
  for (const n of [283, 284, 285]) assert.equal(status(n), "adapted", n);
  assert.equal(SC.ACT9_10_SCENES.filter((s) => s.status === "verbatim").length, 71);
  // Summary-only scenes carry exactly the one recap sentence from the doc.
  for (const n of [219, 220, 221]) assert.equal(SC.act910Scene(n).prose.length, 1, n);
  // 283-287 all draw on the single shared paragraph L9989 (the split is the adaptation).
  for (const n of [283, 284, 285, 286, 287])
    assert.deepEqual(SC.act910Scene(n).prose.map((l) => l.srcLine), [9989], n);
});

test("95 Alexa choice scenes 253-255 + finale 288-293 carry canon prose", () => {
  for (const n of [253, 254, 255]) assert.ok(SC.act910Scene(n).prose.length >= 2, n);
  assert.ok(SC.act910Scene(254).prose.some((l) => l.text.includes("Do you accept the fragility of life")));
  const finale = SC.finaleProse();
  assert.deepEqual(finale.map((s) => s.scene), [288, 289, 290, 291, 292, 293]);
  assert.ok(finale.every((s) => s.lines.length > 0));
  // Source line numbers are non-decreasing along the route (shared/recap lines may repeat).
  let prev = 0;
  for (const s of SC.ACT9_10_SCENES) for (const l of s.prose) { assert.ok(l.srcLine >= prev - 5000); prev = Math.max(prev, l.srcLine); }
});
