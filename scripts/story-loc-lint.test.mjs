// Story task 97: story-loc lint — Act IX-X loc/prose data is clean: no placeholders, valid
// flavor maps, recommended = +10, popup deltas canonical, loc keys well-formed.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
register("./ts-loader.mjs", import.meta.url);
const SC = await import("../src/game/scenes.ts");
const LOC = await import("../src/game/story-loc.gen.ts");
const SCORE_SET = "10,7,4,0,-4,-7,-10";
const PLACEHOLDER = /\b(TODO|TBD|lorem|placeholder|XXX|FIXME)\b/i;

test("97 prose lint: no empty/placeholder lines, no stray loc keys in text", () => {
  for (const s of SC.ACT9_10_SCENES) {
    assert.ok(s.prose.length > 0, `scene ${s.scene} has prose`);
    assert.ok(s.beat.trim().length > 0, `scene ${s.scene} beat`);
    for (const l of s.prose) {
      assert.ok(l.text.trim().length > 0, `scene ${s.scene} empty line`);
      assert.ok(!PLACEHOLDER.test(l.text), `scene ${s.scene}: ${l.text}`);
      assert.ok(!/LOC_[A-Z0-9_]+/.test(l.text), `scene ${s.scene} raw loc key`);
      assert.ok(Number.isInteger(l.srcLine) && l.srcLine > 0, `scene ${s.scene} srcLine`);
    }
    // No duplicate source line inside one scene.
    assert.equal(new Set(s.prose.map((l) => l.srcLine)).size, s.prose.length, `scene ${s.scene} dup srcLine`);
  }
});

test("97 scoring lint: every focus map is the score-set permutation, recommended is +10", () => {
  let rows = 0;
  for (const s of SC.ACT9_10_SCENES) {
    const seen = new Set();
    for (const f of s.focus) {
      rows++;
      assert.ok(!seen.has(f.who), `scene ${s.scene} duplicate focus ${f.who}`);
      seen.add(f.who);
      assert.deepEqual(Object.keys(f.scores).sort(),
        ["aggressive", "deflect", "direct", "empathetic", "flirt", "sigma", "witty"], `scene ${s.scene} flavors`);
      assert.equal(Object.values(f.scores).sort((a, b) => b - a).join(), SCORE_SET, `scene ${s.scene} ${f.who}`);
      assert.equal(f.scores[f.recommended], 10, `scene ${s.scene} ${f.who} recommended`);
      assert.ok(f.reason.trim().length > 0, `scene ${s.scene} ${f.who} reason`);
    }
    if (s.group) assert.ok(s.focus.length > 1, `scene ${s.scene} group focus`);
    for (const p of s.popup ?? [])
      assert.equal(p.delta, { stay: 5, help: 10, leave: -15 }[p.option], `scene ${s.scene} popup ${p.option}`);
  }
  assert.equal(rows, 204);
});

test("97 loc keys: scene 286 variant key + existing story-loc table are well-formed", () => {
  assert.match(SC.SCENE_286_SOFTENED.locKey, /^LOC_S286_[A-Z0-9_]+$/);
  assert.ok(SC.SCENE_286_SOFTENED.text.trim().length > 0);
  assert.ok(!PLACEHOLDER.test(SC.SCENE_286_SOFTENED.text));
  for (const [k, v] of Object.entries(LOC.LOC_STRINGS)) {
    assert.match(k, /^LOC_[A-Z0-9_]+$/, k);
    assert.equal(typeof v, "string", k);
    assert.ok(v.trim().length > 0, `${k} empty`);
  }
});
