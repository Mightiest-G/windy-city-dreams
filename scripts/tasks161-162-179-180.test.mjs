// Tasks 161-162 (Journal Notes / Bonds history, Act II 39-77 + home gates,
// spoiler-safe), 179 (story BGM), 180 (story-review-queue index).
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
globalThis.Audio = class { constructor(){this.volume=1;this.loop=false;this.paused=true;} play(){return Promise.resolve();} pause(){} };
globalThis.window = { addEventListener() {} };
const J = await import("../src/game/journal-notes.ts");
const B = await import("../src/game/bonds.ts");
const A = await import("../src/game/audio.ts");
const save = (flags = {}, journal = []) => ({ flags, journal });

test("161/237/241/261/294 scope: Act II 39-77, Act III 78-100 minus 89/90 GAP, Act IV/V 101-164, Act VI/VII 165-189 minus shared GAP, Act VIII 191-216 minus 209 GAP, home gate 166", () => {
  assert.deepEqual([...J.JOURNAL_NOTE_SCENES],
    [...Array.from({ length: 178 }, (_, i) => 39 + i)
      .filter((n) => ![89, 90, 102, 104, 106, 107, 108, 109, 111, 112, 117, 118, 119, 127, 151, 154, 161, 163, 164, 166, 171, 172, 179, 183, 186, 188, 190, 209].includes(n)),
    ...Array.from({ length: 293 - 217 + 1 }, (_, i) => 217 + i), 166]); // BT348 Acts IX-X
});

test("161 spoiler-safe: unreached scenes produce no note at all", () => {
  assert.deepEqual(J.sceneNotes(save()), []);
  assert.deepEqual(J.journalEntries(save()), []);
  // A later flag does not leak earlier unreached titles.
  const notes = J.sceneNotes(save({ act2_s077_done: true }));
  assert.equal(notes.length, 1);
  assert.equal(notes[0].scene, 77);
});

test("161 reached resolutions: done/skipped/missed/turnaway, newest scene first", () => {
  const s = save({
    act2_s039_done: true, mirror_dead: true, act2_s047_skipped: true,
    amber_lookbook_missed: true, anya_room_done: true, anya_home_turnaway: true,
    riley_home_done: true, lily_bench_done: true,
    amber_home_done: true, amber_home_turnaway: true, // turnaway also sets _done
    sarah_home_done: true, lily_home_missed: true, jess_home_done: true,
  }, [{ id: "app", title: "Flirt Frenzy", body: "Seven names." }]);
  const notes = J.sceneNotes(s);
  const byScene = Object.fromEntries(notes.map((n) => [n.scene, n.resolution]));
  assert.deepEqual(byScene, {
    39: "done", 42: "done", 47: "skipped", 50: "missed", 52: "turnaway",
    65: "done", 66: "done", 83: "turnaway", 93: "done", 134: "missed", 166: "done",
  });
  assert.deepEqual(notes.map((n) => n.scene), [...notes.map((n) => n.scene)].sort((a, b) => b - a));
  // Skipped/missed/turnaway bodies carry no scene content.
  for (const n of notes.filter((x) => x.resolution !== "done")) {
    assert.doesNotMatch(n.body, /Finished/);
    assert.equal(n.title, `Scene ${n.scene}`, "no canonical title leak");
  }
  assert.match(notes.find((n) => n.scene === 83).body, /Amber turned Alex away/);
  // Merged journal: derived first, stored kept, no duplicates.
  const entries = J.journalEntries(s);
  assert.equal(entries.at(-1).id, "app");
  assert.equal(new Set(entries.map((e) => e.id)).size, entries.length);
});

test("161 Hold-on wipe: derived notes suppressed with the stored journal", () => {
  const s = save({ act2_s039_done: true, ALEXA_CHOICE_HOLD: true }, []);
  assert.deepEqual(J.journalEntries(s), []);
  assert.deepEqual(J.sceneBondHistory(s, "anya"), []);
});

test("162 Bonds What happened: only her reached scenes, merged with stored journal", () => {
  const s = save(
    { act2_s048_done: true, amber_lookbook_done: true, act2_s053_done: true, anya_room_done: true, jess_home_done: true },
    [{ id: "x", title: "Anya note", body: "Anya sang." }, { id: "y", title: "Other", body: "Nobody." }],
  );
  const anya = B.bondHistory(s, "Anya");
  assert.ok(anya.some((h) => h.startsWith("Scene 53 —")), anya.join(" | "));
  assert.ok(anya.some((h) => h.startsWith("Scene 52 —")));
  assert.ok(anya.some((h) => h.includes("Anya sang.")));
  assert.ok(!anya.some((h) => h.startsWith("Scene 50")), "Amber scene not in Anya history");
  assert.ok(B.bondHistory(s, "Sarah").some((h) => h.startsWith("Scene 48 —")));
  assert.ok(B.bondHistory(s, "Jess").some((h) => h.startsWith("Scene 166 —")));
  assert.deepEqual(B.bondHistory(save(), "Lily"), []);
});

test("179 BGM: Act II dream floors, Act IX tension, Act X finale/endings, 6 tracks only", () => {
  const t = A.trackForScene;
  // Dream floors by hall; floor-5 boss floor is tension until boss down.
  assert.equal(t("dungeon", "south", "combat", { dungeon: "factory", floor: 2 }), "the-loop");
  assert.equal(t("dungeon", "south", "combat", { dungeon: "palace", floor: 3 }), "river-north-nights");
  assert.equal(t("dungeon", "south", "combat", { dungeon: "labyrinth", floor: 1 }), "l-train-ride");
  assert.equal(t("dungeon", "south", "combat", { dungeon: "nightmare", floor: 1 }), "south-side-blues");
  assert.equal(t("dungeon", "south", "combat", { dungeon: "factory", floor: 5 }), "south-side-blues");
  assert.equal(t("dungeon", "south", "play", { dungeon: "factory", floor: 5, bossDown: true }), "the-loop");
  // Act II dream story scenes via node id; Puppetmaster chamber is tension.
  assert.equal(t("factory", "south", "dialogue", { node: "act2_s039" }), "the-loop");
  assert.equal(t("crossroads", "south", "dialogue", { node: "act2_s070_3" }), "the-loop");
  assert.equal(t("crossroads", "south", "dialogue", { node: "act2_s074" }), "south-side-blues");
  // Waking Act II scene keeps district mapping (no story override).
  assert.equal(t("city", "central", "dialogue", { node: "act2_s049" }), "the-loop");
  assert.equal(t("bronzeville", "south", "dialogue", { node: "act2_s055" }), "south-side-blues");
  // Act IX tension incl. Alexa choice; Act X; finale; ending card.
  assert.equal(t("city", "central", "dialogue", { node: "act9_s217" }), "south-side-blues");
  assert.equal(t("city", "central", "dialogue", { storyScene: 254 }), "south-side-blues");
  assert.equal(t("city", "central", "dialogue", { node: "act10_s260" }), "river-north-nights");
  assert.equal(t("city", "central", "dialogue", { node: "act10_s290" }), "main-theme");
  assert.equal(t("city", "central", "play", { ending: true }), "main-theme");
  // Unchanged baselines.
  assert.equal(t("city", "south", "title"), "main-theme");
  assert.equal(t("train", "north", "play"), "l-train-ride");
  assert.equal(A.storySceneFromNode("act9_s219"), 219);
  assert.equal(A.storySceneFromNode("amber_home"), 83);
  assert.equal(A.storySceneFromNode("riley_date"), null);
  // Every story selection is one of the existing 6 R2 tracks.
  const ids = new Set(Object.keys(A.BGM_TRACKS));
  assert.equal(ids.size, 6);
  for (let n = 38; n <= 293; n++) {
    const track = A.trackForStory({ storyScene: n });
    if (track) assert.ok(ids.has(track), `${n} -> ${track}`);
  }
  const world = readFileSync(new URL("../src/game/world.tsx", import.meta.url), "utf8");
  assert.match(world, /trackForScene\(st\.save\.scene, st\.save\.ward, st\.mode, \{/);
  assert.match(world, /dungeon: st\.save\.dreamRun\?\.dungeon/);
});

test("180 review queue indexes ADAPTED/MISSING_DRAFT with the required flags", () => {
  const doc = readFileSync(new URL("../docs/story-review-queue.md", import.meta.url), "utf8");
  for (const needle of ["219", "220", "221", "summary-only", "283", "284", "285",
    "Hold-on", "MISSING_DRAFT", "ADAPTED", "43–45", "scene 54", "286"])
    assert.ok(doc.includes(needle), needle);
  // Counts in the doc match the wired sources.
  const act2 = readFileSync(new URL("../src/game/act2.gen.ts", import.meta.url), "utf8");
  assert.equal((act2.match(/"status":"MISSING_DRAFT"/g) ?? []).length, 30);
  assert.match(doc, /30 scenes, all status MISSING_DRAFT/);
  const act910 = readFileSync(new URL("../src/game/act9-10.gen.ts", import.meta.url), "utf8");
  assert.equal((act910.match(/"status": "summary-only"/g) ?? []).length, 3);
  assert.equal((act910.match(/"status": "adapted"/g) ?? []).length, 3);
  assert.match(doc, /adapted ×3, summary-only ×3, verbatim ×71/);
  // Overlay actually renders the merged journal (task 161 wiring).
  const overlay = readFileSync(new URL("../src/game/overlay.tsx", import.meta.url), "utf8");
  assert.match(overlay, /journalEntries\(save\)/);
});
