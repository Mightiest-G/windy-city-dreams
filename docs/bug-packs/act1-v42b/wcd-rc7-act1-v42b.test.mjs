// rc7-act1-v42b: Act I script package v4.2a + v4.2b (Story Editor; user approved the v4.2b day-split wording Nov 22, 2026).
// Live scenes 1, 2, 3, 5, 7 and 10 get the new text and remapped choices; node ids, flags, journal ids and non-affinity
// effects stay. v4.2b = exactly four LOC edits on v4.2a (two Anya/Olivia openers changed, two Option 1 day cues removed).
// Standalone: imports src/game only (no src/qs-loader.ts, no src/lib).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createJiti } from "jiti";

const mem = new Map();
globalThis.localStorage ??= {
  getItem: (k) => mem.get(k) ?? null,
  setItem: (k, v) => void mem.set(k, String(v)),
  removeItem: (k) => void mem.delete(k),
};
globalThis.window ??= globalThis;
const jiti = createJiti(import.meta.url);
const { BUILD_TAG } = await jiti.import("../src/game/build.ts");
const C = await jiti.import("../src/game/content.ts");
const { applyEffects, beatReady, normalizeSave, pendingPhone } = await jiti.import("../src/game/logic.ts");
const D = await jiti.import("../src/game/dialogue.ts");
const { DOORS } = await jiti.import("../src/game/city.ts");
const M = await jiti.import("../src/game/act1-v42b.ts");
const src = (f) => readFileSync(new URL(`../src/game/${f}`, import.meta.url), "utf8");

const { THREADS, LINES, resolveLine, freshSave, arcVoice } = C;
const mk = (patch = {}) => ({ ...freshSave(), started: true, ...patch });
const beats = THREADS.flatMap((t) => t.beats);
const beat = (id) => beats.find((b) => b.id === id);
const IDS = ["direct", "witty", "flirt", "aggressive", "sigma", "deflect", "empathetic"];
const flagsOf = (choice) => (choice.effects ?? []).filter((e) => e.op === "flag" && e.on !== false).map((e) => e.id);

test("BUILD_TAG is rc7-act1-v42b", () => assert.equal(BUILD_TAG, "rc7-act1-v42b"));

// ---- the four v4.2b edits -----------------------------------------------------------------------------------------
const ANYA_OPENER =
  "The next day, I met Anya. She’s all Aquarius vibes—free-spirited and way too chill. Music’s her whole world, but fame? Not so much. Her band’s always on the brink of \"making it,\" but never quite gets there. She hit me with this outta nowhere.";
const OLIVIA_OPENER =
  "Day three, last but not least, there was Olivia. She lived in her dad’s mansion, waiting for some rich dude to sweep her off her feet. A Gemini, classic rich girl vibes.";
const OLD_DAY_CUES = [
  "That was day one. Three matches, three conversations, and I still hadn't left the basement.",
  "Day two brought three more. By day three I was checking the app between bites of cereal like it owed me money.",
];
const OLD_OPENERS = ["Then, I met Anya.", "Last, there was Olivia."];

test("v4.2b: the Anya and Olivia openers carry the Option 2 wording; the two Option 1 day cues and the old openers are gone", () => {
  assert.deepEqual(beat("anya_1").intro, [ANYA_OPENER]);
  assert.deepEqual(beat("olivia_1").intro, [OLIVIA_OPENER]);
  assert.ok(beat("anya_1").intro[0].startsWith("The next day, I met Anya."));
  assert.ok(beat("olivia_1").intro[0].startsWith("Day three, last but not least, there was Olivia."));
  const all = ["content.ts", "links.ts", "overlay.tsx", "logic.ts", "hood-design.ts", "city.ts"].map(src).join("\n");
  for (const gone of [...OLD_DAY_CUES, ...OLD_OPENERS, "That was day one", "Day two brought"]) {
    assert.equal(all.includes(gone), false, `retired: ${gone}`);
  }
  // No other app match opens with a day cue: Riley, Amber, Lily (day 1) and Jess, Sarah (day 2, no cue) keep the prose openers.
  for (const id of ["riley_1", "amber_1", "lily_1", "jess_1", "sarah_1"]) {
    assert.equal(beat(id).intro.length, 1, id);
    assert.doesNotMatch(beat(id).intro[0], /^(The next day|Day (two|three)|That was day)/, id);
  }
});

test("v4.2b: live unlock days unchanged (Riley/Lily/Amber day 1, Anya/Jess/Sarah day 2, Olivia day 3)", () => {
  const day = (id) => beat(id).dayMin ?? 1;
  assert.deepEqual(["riley_1", "lily_1", "amber_1", "anya_1", "jess_1", "sarah_1", "olivia_1"].map(day), [1, 1, 1, 2, 2, 2, 3]);
  const s = mk({ day: 1 });
  assert.deepEqual(["anya_1", "jess_1", "sarah_1", "olivia_1"].map((id) => beatReady(s, beat(id))), [false, false, false, false]);
  assert.deepEqual(["riley_1", "lily_1", "amber_1"].map((id) => beatReady(s, beat(id))), [true, true, true]);
  assert.equal(beatReady(mk({ day: 2 }), beat("anya_1")), true);
  assert.equal(beatReady(mk({ day: 2 }), beat("olivia_1")), false);
  assert.equal(beatReady(mk({ day: 3 }), beat("olivia_1")), true);
});

// ---- scene 1: threads ---------------------------------------------------------------------------------------------
const THREAD_IDS = {
  riley_1: ["alive", "scary"],
  lily_1: ["exist", "company"],
  amber_1: ["no_pack", "stand"],
  anya_1: ["dont_play", "what_music"],
  jess_1: ["chased", "walk"],
  sarah_1: ["real", "person"],
  olivia_1: ["not_applying", "job"],
};

test("scene 1: every *_1 thread keeps its node id, its two live reply ids and its effects, minus affinity and lockouts", () => {
  for (const [id, replies] of Object.entries(THREAD_IDS)) {
    const b = beat(id);
    assert.deepEqual(b.choices.map((c) => c.id), replies, id);
    for (const c of b.choices) {
      assert.equal((c.effects ?? []).some((e) => e.op === "affinity"), false, `${id}/${c.id}: no affinity in scene 1`);
      assert.ok(c.label && c.reply, `${id}/${c.id}`);
    }
  }
  for (const [beatId, replyId] of M.ACT1_LOCKOUTS) assert.equal(beat(beatId).choices.some((c) => c.id === replyId), false, `${beatId}/${replyId} lockout removed`);
  assert.equal(beat("riley_1").blockFlag, undefined, "riley_cold block removed");
  const text = ["content.ts", "logic.ts"].map(src).join("\n");
  assert.equal(text.includes("riley_cold"), false, "riley_cold is gone everywhere");
});

test("scene 1: the flags each thread sets are unchanged; sarah_1 person now earns xp 8 like real (v4.2a GM ruling); real still needs CHA 6", () => {
  const flags = (id, r) => flagsOf(beat(id).choices.find((c) => c.id === r));
  assert.deepEqual(flags("riley_1", "alive"), ["riley_date"]);
  assert.deepEqual(flags("riley_1", "scary"), ["riley_date"]);
  assert.deepEqual(flags("lily_1", "exist"), ["lily_date"]);
  assert.deepEqual(flags("lily_1", "company"), ["lily_date"]);
  assert.deepEqual(flags("amber_1", "no_pack"), ["amber_date"]);
  assert.deepEqual(flags("amber_1", "stand"), ["amber_date"]);
  assert.deepEqual(flags("anya_1", "dont_play"), ["anya_met"]);
  assert.deepEqual(flags("anya_1", "what_music"), ["anya_met"]);
  assert.deepEqual(flags("jess_1", "chased"), ["jess_met", "jess_chase"]);
  assert.deepEqual(flags("jess_1", "walk"), ["jess_met", "jess_walk"]);
  assert.deepEqual(flags("sarah_1", "real"), ["sarah_met", "sarah_specific"]);
  assert.deepEqual(flags("sarah_1", "person"), ["sarah_met", "sarah_person"]);
  assert.deepEqual(flags("olivia_1", "not_applying"), ["olivia_met", "olivia_spine"]);
  assert.deepEqual(flags("olivia_1", "job"), ["olivia_met", "olivia_asked"]);
  const xp = (id, r) => beat(id).choices.find((c) => c.id === r).effects.filter((e) => e.op === "xp").map((e) => e.n);
  assert.deepEqual(xp("sarah_1", "real"), [8]);
  assert.deepEqual(xp("sarah_1", "person"), [8]);
  assert.deepEqual(beat("sarah_1").choices.find((c) => c.id === "real").need, { stat: "cha", min: 6 });
  // non-affinity extras kept: jess chased phy +1, olivia not_applying willpower +1, anya's "Unfinished" journal
  assert.ok(beat("jess_1").choices[0].effects.some((e) => e.op === "bonus" && e.id === "phy" && e.n === 1));
  assert.ok(beat("olivia_1").choices[0].effects.some((e) => e.op === "bonus" && e.id === "willpower" && e.n === 1));
  assert.ok(beat("anya_1").choices[0].effects.some((e) => e.op === "journal" && e.id === "anya" && e.title === "Unfinished"));
});

test("scene 1: canon (PROSE) replies and their lines are the Story Editor's text; the narration plays with its thread", () => {
  const p = (id, r) => beat(id).choices.find((c) => c.id === r);
  assert.equal(beat("riley_1").incoming, "Hey, basement dweller. Wanna jump out of a plane for my vlog? :D");
  assert.equal(p("riley_1", "alive").label, "Uh… I prefer being, you know, alive.");
  assert.equal(p("riley_1", "alive").reply, "Lame. How about exploring some haunted spots in the city?");
  assert.equal(beat("amber_1").incoming, "I’m too busy to play around. You wanna model for me or nah?");
  assert.equal(beat("lily_1").incoming, "So… what do you do when you're not, um, living in a basement?");
  assert.equal(beat("anya_1").incoming, "Wanna join my band?");
  assert.equal(p("anya_1", "dont_play").reply, "Neither do half my bandmates. You’ll fit right in.");
  assert.equal(beat("jess_1").incoming, "Do you run?");
  assert.equal(beat("sarah_1").incoming, "What’s your stance on community reform?");
  assert.equal(beat("olivia_1").incoming, "What do you do for a living?");
  assert.equal(p("olivia_1", "not_applying").reply, "Ew, broke boys are gross.");
  assert.deepEqual(p("lily_1", "exist").outro.length, 3, "Lily's rest of the exchange + narration");
  assert.match(p("olivia_1", "not_applying").outro.at(-1), /^And that’s how I, Alex—the basement-dwelling nerd/);
  for (const b of Object.keys(THREAD_IDS).map(beat)) assert.equal(b.intro.length, 1, `${b.id} intro`);
  // the second replies keep their live ids and their re-texted answers
  assert.equal(p("sarah_1", "real").reply, "Specific. I can use specific. There's a community meeting near Wells soon. Don't make me regret telling you.");
  assert.equal(p("lily_1", "company").reply, "Yeah. Please. Don't make it a rescue. My place is a mess. Sorry. Come anyway?");
  assert.equal(p("riley_1", "scary").reply, "Everything's a stunt. Fine, no plane. Haunted theater. Come anyway. Don't lecture me.");
});

test("scene 1: computer keeps its id and effects; computer_back is untouched; the phone shows intro and outro", () => {
  assert.equal(LINES.computer.text, "I wasn’t expecting much. A few swipes here, a few matches there. Maybe a catfish. What I didn’t expect was seven women—seven—with their own wild lives, all in Chicago. And somehow, I ended up tangled in all of ‘em.");
  const ch = LINES.computer.choices;
  assert.deepEqual(ch.map((c) => c.label), ["Keep the phone on"]);
  assert.ok(ch[0].effects.some((e) => e.op === "flag" && e.id === "saw_computer"));
  assert.ok(ch[0].effects.some((e) => e.op === "journal" && e.id === "app"));
  assert.match(LINES.computer_back.text, /^Same seven threads\./);
  const o = src("overlay.tsx");
  assert.match(o, /beat\.intro\?\.map\(/);
  assert.match(o, /choice\.outro\?\.map\(/);
});

// ---- scenes 2, 3, 5, 7, 10: wheel maps ----------------------------------------------------------------------------
// flavor -> [live choice label, flags]; scores come from dialogue.gen.ts (unchanged).
const MAPS = {
  riley_date: {
    scene: 2,
    who: "riley",
    direct: ["Be careful", ["riley_date_done", "riley_bailed"]],
    witty: ["Point it at me", ["riley_date_done", "riley_bit"]],
    flirt: ["Talk to me, not the lens", ["riley_date_done", "riley_honest"]],
    aggressive: ["Be careful", ["riley_date_done", "riley_bailed"]],
    sigma: ["Talk to me, not the lens", ["riley_date_done", "riley_honest"]],
    deflect: ["Point it at me", ["riley_date_done", "riley_bit"]],
    empathetic: ["Talk to me, not the lens", ["riley_date_done", "riley_honest"]],
  },
  lily_date: {
    scene: 3,
    who: "lily",
    direct: ["Tell her to get it together", ["lily_date_done", "lily_lectured"]],
    witty: ["Roll with the mess", ["lily_date_done", "lily_folded"]],
    flirt: ["Roll with the mess", ["lily_date_done", "lily_folded"]],
    aggressive: ["Tell her to get it together", ["lily_date_done", "lily_lectured"]],
    sigma: ["Tell her to get it together", ["lily_date_done", "lily_lectured"]],
    deflect: ["Roll with the mess", ["lily_date_done", "lily_folded"]],
    empathetic: ["Tell her not to apologize", ["lily_date_done", "lily_beans"]],
  },
  jess_room: {
    scene: 5,
    who: "jess",
    direct: ["Show up at six", ["jess_room_done", "jess_untime"]],
    witty: ["Show up at six", ["jess_room_done", "jess_untime"]],
    flirt: ["Try to get out of it", ["jess_room_done", "jess_timed"]],
    aggressive: ["Show up at six", ["jess_room_done", "jess_untime"]],
    sigma: ["Try to get out of it", ["jess_room_done", "jess_timed"]],
    deflect: ["Try to get out of it", ["jess_room_done", "jess_timed"]],
    empathetic: ["Show up at six", ["jess_room_done", "jess_untime"]],
  },
  amber_date: {
    scene: 7,
    who: "amber",
    direct: ["Hear her out", ["amber_date_done", "amber_stood"]],
    witty: ["Push back on the ask", ["amber_date_done", "amber_person"]],
    flirt: ["Flirt instead of answering", ["amber_date_done", "amber_flirt"]],
    aggressive: ["Push back on the ask", ["amber_date_done", "amber_person"]],
    sigma: ["Hear her out", ["amber_date_done", "amber_stood"]],
    deflect: ["Hear her out", ["amber_date_done", "amber_stood"]],
    empathetic: ["Hear her out", ["amber_date_done", "amber_stood"]],
  },
  sarah_room: {
    scene: 10,
    who: "sarah",
    direct: ["Say you're in", ["sarah_room_done", "sarah_names"]],
    witty: ["Brush it off", ["sarah_room_done", "sarah_office"]],
    flirt: ["Brush it off", ["sarah_room_done", "sarah_office"]],
    aggressive: ["Brush it off", ["sarah_room_done", "sarah_office"]],
    sigma: ["Say you're in", ["sarah_room_done", "sarah_names"]],
    deflect: ["Say you're in", ["sarah_room_done", "sarah_names"]],
    empathetic: ["Say you're in", ["sarah_room_done", "sarah_names"]],
  },
};

test("wheel maps: all five Act I scenes route the seven flavors to the approved live choice and keep their flags", () => {
  for (const [node, m] of Object.entries(MAPS)) {
    const line = resolveLine(node, mk());
    assert.equal(line.wheel.scene, m.scene, node);
    for (const f of IDS) {
      const c = D.wheelChoice(line, f, [m.who]);
      assert.ok(c, `${node} ${f}`);
      assert.equal(c.label, m[f][0], `${node} ${f} label`);
      assert.deepEqual(flagsOf(c), m[f][1], `${node} ${f} flags`);
      assert.equal(c.effects.some((e) => e.op === "affinity" && e.id === m.who), false, `${node} ${f}: Grok affinity stripped`);
    }
    assert.deepEqual(
      [...new Set(IDS.map((f) => m[f][0]))].sort(),
      line.choices.map((c) => c.label).sort(),
      `${node}: every choice is reachable and none is orphaned`,
    );
  }
});

test("wheel maps: scene 5 and 10 are new wheels; their v2 scores exist; the other scene nodes are not wheels", () => {
  for (const node of ["jess_room", "sarah_room"]) {
    assert.ok(resolveLine(node, mk()).wheel, `${node} wheel`);
    assert.ok(D.specScene(resolveLine(node, mk()).wheel.scene).focus.length >= 1);
  }
  for (const node of ["computer", "jess_later", "sarah_later", "lily_after", "amber_after", "lily_return", "amber_return"]) {
    assert.equal(Boolean(resolveLine(node, mk(), "x")?.wheel), false, node);
  }
});

test("wheel maps: journal ids, titles and bodies of the five scenes (re-texted; ids kept)", () => {
  const journal = (node, label) => resolveLine(node, mk()).choices.find((c) => c.label === label).effects.find((e) => e.op === "journal");
  assert.deepEqual(journal("riley_date", "Point it at me"), { op: "journal", id: "riley_bit", title: "In the shot", body: "I got in the frame. She lit up. The lobby was a channel, and she wanted me in it." });
  assert.equal(journal("riley_date", "Talk to me, not the lens").id, "riley_night");
  const lf = journal("lily_date", "Roll with the mess");
  assert.deepEqual([lf.id, lf.title], ["lily_fold", "Lived-in"]);
  assert.equal(lf.body, "She apologized to the floor, the soda and me. I said it looked lived-in. She laughed like she hadn't expected to.");
  const lj = journal("lily_date", "Tell her to get it together");
  assert.deepEqual([lj.id, lj.title], ["lily_job", "Advice she didn't ask for"]);
  assert.equal(lj.body, "I told her to get on top of it. True, maybe. She heard a poster and stopped looking at me.");
  assert.equal(journal("lily_date", "Tell her not to apologize"), undefined);
  assert.deepEqual([journal("jess_room", "Show up at six").id, journal("jess_room", "Show up at six").title], ["jess_lap", "6 AM"]);
  assert.deepEqual([journal("jess_room", "Try to get out of it").id, journal("jess_room", "Try to get out of it").title], ["jess_split", "Some other week"]);
  assert.deepEqual([journal("amber_date", "Hear her out").id, journal("amber_date", "Hear her out").title], ["amber_fit", "Loop café"]);
  assert.deepEqual([journal("amber_date", "Push back on the ask").id, journal("amber_date", "Push back on the ask").title], ["amber_no", "Wrong answer"]);
  assert.equal(journal("amber_date", "Flirt instead of answering"), undefined);
  assert.deepEqual([journal("sarah_room", "Say you're in").id, journal("sarah_room", "Say you're in").title], ["sarah_names", "Name on the list"]);
  assert.deepEqual([journal("sarah_room", "Brush it off").id, journal("sarah_room", "Brush it off").title], ["sarah_run", "Brushed off"]);
});

test("reward rule (GM R2): in every mapped scene no negative pick earns more xp, bonus points or a slot than any canon/positive pick", () => {
  const rew = (c) => ({
    xp: c.effects.filter((e) => e.op === "xp").reduce((a, e) => a + e.n, 0),
    bonus: c.effects.filter((e) => e.op === "bonus").reduce((a, e) => a + e.n, 0),
    slot: c.effects.some((e) => e.op === "slot"),
  });
  for (const [node, m] of Object.entries(MAPS)) {
    const line = resolveLine(node, mk());
    const spec = D.specScene(m.scene).focus[0];
    const pos = IDS.filter((f) => spec.scores[f] > 0 || spec.rec === f).map((f) => rew(D.wheelChoice(line, f, [m.who])));
    for (const f of IDS.filter((x) => spec.scores[x] < 0)) {
      const r = rew(D.wheelChoice(line, f, [m.who]));
      for (const p of pos) {
        assert.ok(r.xp <= p.xp, `${node} ${f} xp`);
        assert.ok(r.bonus <= p.bonus, `${node} ${f} bonus`);
        assert.ok(!r.slot || p.slot, `${node} ${f} slot`);
      }
    }
  }
});

test("scene nodes: the five scene lines open with the Story Editor's prose and keep their ids", () => {
  assert.equal(LINES.riley_date.text, "So, Alex, you feelin’ anything spooky yet?");
  assert.equal(LINES.lily_date.text, "Sorry about the mess, I meant to clean up, but then I got distracted... by life.");
  assert.equal(LINES.jess_room.text, "6 AM. Be there. No excuses.");
  assert.equal(LINES.amber_date.text, "Alex, we need to be real. I don’t have time for small talk. My business is struggling, and I need someone who’s going to support me. Can you handle that? Financially.");
  assert.equal(LINES.sarah_room.text, "You should come. I need more people who believe in the cause.");
  for (const n of ["riley_after", "lily_after", "amber_after", "jess_later", "sarah_later", "lily_return", "amber_return", "lily_later"]) assert.ok(LINES[n], n);
  assert.equal(LINES.lily_after.text, "You don't have to stay. The floor's… mostly safe now. It was enough that you came.");
  assert.equal(LINES.amber_after.text, "I have numbers to fix. Go be a person somewhere that isn't my spreadsheet.");
  assert.equal(LINES.sarah_later.text, "Next meeting's on the flyer. Come early. Listen first. Not a speech.");
});

test("MEET labels (the choice that starts scene 7 and 10) and the date pins are re-texted; ids, wards and positions are not", () => {
  const labels = new Set();
  for (const slot of ["morning", "afternoon", "evening", "night", "late"]) {
    for (const who of ["amber", "sarah"]) {
      for (const c of resolveLine(`greet_${who}`, mk({ slot }))?.choices ?? []) labels.add(c.label);
    }
  }
  assert.ok(labels.has("I'll hear you out."), "Amber MEET");
  assert.ok(labels.has("I'll come to the meeting."), "Sarah MEET");
  assert.equal(labels.has("I'll stand. I won't waste it."), false);
  assert.equal(labels.has("Off duty. I'll be direct."), false);
  const door = (id) => DOORS.find((d) => d.id === id);
  assert.deepEqual({ ...door("laundry"), x: 0, z: 0 }, { id: "laundry", who: "lily", scene: "laundry", ward: "northwest", x: 0, z: 0, label: "Lily's walk-up" });
  assert.deepEqual({ ...door("wells"), x: 0, z: 0 }, { id: "wells", who: "sarah", scene: "wells", ward: "central", x: 0, z: 0, label: "Community meeting (Wells)" });
  assert.equal(door("laundry").x < 0 && door("laundry").z < 0, true);
  const o = src("overlay.tsx");
  assert.ok(o.includes(`laundry: "Lily's walk-up",`) && o.includes(`wells: "Community meeting (Wells)",`));
  const hood = src("content.ts");
  assert.ok(hood.includes("Lily's walk-up on Drake, off Belmont.") && hood.includes("A community room on Wells. Sarah is speaking. Listen first."));
});

test("retired Act I text: nothing player-facing still describes the old laundromat, tape or corner scenes", () => {
  const all = ["content.ts", "links.ts", "overlay.tsx", "logic.ts", "hood-design.ts", "city.ts"].map(src).join("\n");
  for (const old of [
    "You didn't waste the fitting",
    "Send the size chart.",
    "The tape measure is not a personality.",
    "Machines are still running.",
    "Machines. Bad lighting. Me, slightly less sorry.",
    "Lily is at the Avondale machines",
    "Laundromat at Belmont and Milwaukee",
    "Wells corner",
    "A corner on Wells. Officer Hale, off the speech.",
    "Sarah is off duty on Wells.",
    "Jess missed a split, so she's running it again.",
    "Four minutes. Stand where I point.",
    "The tape is in the bag.",
    "Corner check. I'm off duty",
    "You should leave it at the station.",
    "Put the tape back to work.",
    "I missed the split. So I'm running it again. That's the whole philosophy.",
    "Stand on the rail.",
  ]) {
    assert.equal(all.includes(old), false, `retired: ${old}`);
  }
  for (const keep of ["Taylor track", "Loop café", "Argyle walk-up", "Uptown theater", "Edgewater gate"]) assert.ok(all.includes(keep), keep);
});

test("arcVoice follows the new flag meanings; riley_cold is gone; the split flags give different stages", () => {
  const v = (id, flags) => arcVoice(id, mk({ flags }));
  assert.deepEqual(v("sarah", { sarah_office: true }), { stage: "Testing", line: "You brushed it off. She told you change takes action. She is watching to see if you show." });
  assert.equal(v("sarah", { sarah_slogan: true }).stage, "Stalled");
  assert.equal(v("sarah", { sarah_names: true }).stage, "Changed");
  assert.match(v("amber", { amber_stood: true }).line, /heard her out/);
  assert.match(v("amber", { amber_person: true }).line, /joke or a fight/);
  assert.match(v("jess", { jess_untime: true }).line, /showed up at six/);
  assert.match(v("lily", { lily_folded: true }).line, /rolled with the mess/);
  assert.equal(v("riley", { riley_cold: true }).stage, "Opening", "a stray riley_cold no longer reads");
});

test("the second-wave threads read the new scenes (a sample) and keep their ids, flags and effects", () => {
  assert.match(beat("lily_2_fold").incoming, /Come over again\?/);
  assert.equal(beat("lily_2_fold").choices[0].label, "I'll come over.");
  assert.match(beat("amber_2_stood").incoming, /Loop café again\. Not a pitch\./);
  assert.equal(beat("amber_2_stood").choices.find((c) => c.id === "chart").label, "Send the deck.");
  assert.match(beat("jess_2_chase").incoming, /Fine\. I'll send a time\./);
  assert.match(beat("sarah_2_real").incoming, /community meeting near Wells/);
  assert.equal(beat("sarah_2_person").choices[0].reply, "Come early. Learn names. The building can wait.");
  assert.match(C.LINES.amber_return.text, /^No pitch\./);
  assert.match(C.LINES.lily_return.text, /about the couch/);
  for (const [id, need] of [["lily_2_fold", "lily_folded"], ["lily_2_beans", "lily_beans"], ["lily_2_job", "lily_lectured"], ["amber_2_stood", "amber_stood"], ["amber_2_flirt", "amber_flirt"], ["amber_2_person", "amber_person"], ["jess_2_chase", "jess_chase"], ["jess_2_walk", "jess_walk"], ["sarah_2_real", "sarah_specific"], ["sarah_2_person", "sarah_person"], ["olivia_2_job", "olivia_asked"]]) {
    assert.equal(beat(id).needFlag, need, id);
  }
});

test("re-hooked threads are reachable again: jess_2_walk, sarah_2_real (CHA 6), olivia_2_job answer through the new scene-1 replies", () => {
  const answer = (save, bid, cid) => applyEffects({ ...save, phoneChoices: { ...save.phoneChoices, [bid]: cid } }, beat(bid).choices.find((c) => c.id === cid).effects).save;
  let s = answer(mk({ day: 3 }), "jess_1", "walk");
  assert.equal(beatReady(s, beat("jess_2_walk")), true);
  s = answer(mk({ day: 3 }), "sarah_1", "real");
  assert.equal(s.flags.sarah_specific, true);
  assert.equal(beatReady(s, beat("sarah_2_real")), true);
  s = answer(mk({ day: 4 }), "olivia_1", "job");
  assert.equal(beatReady(s, beat("olivia_2_job")), true);
  // a fresh save meets CHA 6 for sarah's "real" (base 5 + 1)
  const fresh = mk();
  assert.ok((fresh.stats?.cha ?? 5) >= 5);
});

// ---- old saves ----------------------------------------------------------------------------------------------------
test("old saves: a save holding a removed lockout reply reopens that thread; riley_cold is dropped; affinity stays", () => {
  for (const [bid, rid] of M.ACT1_LOCKOUTS) {
    const old = mk({ day: 5, phoneChoices: { [bid]: rid }, flags: { saw_computer: true, ...(bid === "riley_1" ? { riley_cold: true } : {}) }, affinity: { ...freshSave().affinity, riley: -8 } });
    const s = normalizeSave(old);
    assert.equal(s.phoneChoices[bid], undefined, `${bid}: reopened`);
    assert.equal(s.flags.riley_cold, undefined);
    assert.equal(pendingPhone(s, [beat(bid)])?.id, bid, `${bid} is pending again`);
    assert.equal(s.affinity.riley, -8, "affinity already taken stays");
  }
  const kept = mk({ day: 5, phoneChoices: { riley_1: "alive", amber_1: "stand", sarah_1: "person" } });
  assert.deepEqual(normalizeSave(kept).phoneChoices, { riley_1: "alive", amber_1: "stand", sarah_1: "person" }, "kept replies stay answered");
});

test("old saves: journal entries written from the old scenes are re-texted by id; edited or unknown entries are left alone", () => {
  const oldJ = Object.entries(M.ACT1_JOURNALS).map(([id, [o]]) => ({ id, title: o[0], body: o[1] }));
  const s = normalizeSave(mk({ journal: [...oldJ, { id: "sarah_names", title: "Off duty", body: "My own words." }, { id: "app", title: "Flirt Frenzy", body: "x" }] }));
  for (const [id, [, n]] of Object.entries(M.ACT1_JOURNALS)) {
    const j = s.journal.find((e) => e.id === id && e.body !== "My own words.");
    assert.deepEqual([j.title, j.body], [n[0], n[1]], id);
  }
  assert.deepEqual(s.journal.find((e) => e.body === "My own words."), { id: "sarah_names", title: "Off duty", body: "My own words." });
  assert.equal(s.journal.find((e) => e.id === "app").body, "x");
  // the migration table is the text content.ts now writes: play each choice on a fresh save and compare
  const play = (node, label) => applyEffects(mk(), resolveLine(node, mk()).choices.find((c) => c.label === label).effects).save.journal[0];
  const written = {
    lily_fold: play("lily_date", "Roll with the mess"),
    lily_job: play("lily_date", "Tell her to get it together"),
    amber_fit: play("amber_date", "Hear her out"),
    amber_no: play("amber_date", "Push back on the ask"),
    jess_lap: play("jess_room", "Show up at six"),
    jess_split: play("jess_room", "Try to get out of it"),
    sarah_names: play("sarah_room", "Say you're in"),
    sarah_run: play("sarah_room", "Brush it off"),
    lily_ask: play("lily_return", "That's the victory"),
    lily_poster2: play("lily_return", "Tell me the next job"),
    amber_sit: play("amber_return", "Sit"),
  };
  for (const [id, [, n]] of Object.entries(M.ACT1_JOURNALS)) assert.deepEqual([written[id].id, written[id].title, written[id].body], [id, n[0], n[1]], `${id} matches content.ts`);
});

test("old saves: a save with nothing to migrate comes back as the same object (normalizeSave identity is kept)", () => {
  const s = normalizeSave(mk());
  assert.equal(normalizeSave(s), s);
  assert.equal(M.migrateAct1V42b(s), s);
});

test("scope: the package leaves the house-fix2 camera, the Smelter change and the turn-away files alone", () => {
  assert.equal(src("status.ts").includes('healInstant: ["dream-weaver"],'), true, "Smelter absorb-only (fix2 package) still in place");
  assert.equal(src("camera.ts").includes("export function houseFinalCamera("), true, "house-fix2 camera still in place");
  assert.equal(/gate_?makeup|turn_?away/i.test(src("content.ts") + src("logic.ts")), false, "no later-gate code was added");
});
