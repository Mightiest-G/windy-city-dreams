// rc51: SIGMA reachable (job/gig work-level scaling) + GAP-25 split
// (formerly collapsed chains are one node per scene at the approved
// approximate splits, Gabriel item 5 2026-12-26). Mechanics only; no
// invented canon prose; gifts/thresholds/holds unchanged.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
register("./ts-loader.mjs", import.meta.url);
const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts");
const NB = await import("../src/game/neighborhoods.ts");
const EN = await import("../src/game/endings.ts");
const ED = await import("../src/game/endings.data.ts");
const SC = await import("../src/game/scenes.ts");
const SP = await import("../src/game/scene-places.ts");
const JN = await import("../src/game/journal-notes.ts");
const A45 = await import("../src/game/act4-5.gen.ts");
const A57 = await import("../src/game/act5-7.gen.ts");
const A8 = await import("../src/game/act8.gen.ts");
const REACH = await import("./reachability-report.mjs");

const GAP25 = [102, 104, 106, 107, 108, 109, 111, 112, 117, 118, 119, 127,
  151, 154, 161, 163, 164, 171, 172, 179, 183, 186, 188, 190, 209];
const nodeOf = (n) => `act${n <= 100 ? 3 : n <= 119 ? 4 : n <= 164 ? 5 : n <= 172 ? 6 : n <= 190 ? 7 : 8}_s${String(n).padStart(3, "0")}`;
const mk = (flags = {}, extra = {}) => {
  const base = C.freshSave();
  return { ...base, started: true, flags: { ...flags }, ...extra };
};
const through = (n) => {
  const flags = { amber_home_done: true, sarah_home_done: true, lily_home_done: true, lily_home_played: true, jess_home_done: true, jess_home_played: true };
  for (let i = 78; i <= n; i++) flags[`${nodeOf(i)}_done`] = true;
  return flags;
};

// ---------- SIGMA economy ----------
test("sigma work level: +1 per 30 shifts, capped x7, counted from job flags", () => {
  assert.equal(NB.WORK_SHIFTS_PER_LEVEL, 30);
  assert.equal(NB.WORK_MAX_LEVEL, 7);
  const flags = (n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`job_south_${i + 1}`, true]));
  assert.equal(NB.workLevel(mk(flags(0))), 1);
  assert.equal(NB.workLevel(mk(flags(29))), 1);
  assert.equal(NB.workLevel(mk(flags(30))), 2);
  assert.equal(NB.workLevel(mk(flags(180))), 7);
  assert.equal(NB.workLevel(mk(flags(900))), 7, "capped");
  // Non-job flags never count.
  assert.equal(NB.workShifts(mk({ worked_today: true, job_south_x: true, q_south_done: true })), 0);
  const job = NB.DISTRICT_JOBS[0];
  assert.equal(NB.jobPay(job, mk(flags(60))), job.pay * 3);
  const money = NB.jobEffects(job, 9, mk(flags(60))).find((e) => e.op === "money");
  assert.equal(money.n, job.pay * 3, "jobEffects pays scaled");
  assert.equal(NB.jobEffects(job, 9).find((e) => e.op === "money").n, job.pay, "no save = base pay");
});

test("sigma reachable: dedicated district-shift grind clears $300k in the year, no woman >= +250", () => {
  // Real mechanics: openJobs slot windows, jobEffects pay/energy,
  // applyEffects, waitHour slot advance (-6 energy), sleep. Greedy:
  // every open shift the energy allows, highest pay first. Journal is
  // trimmed periodically for sim speed only (money/energy/slots real).
  const sim = (perDayCap) => {
    let save = C.freshSave();
    let reached = null;
    for (let day = 1; day <= 365; day++) {
      let done = 0;
      for (let slot = 0; slot < 6; slot++) {
        for (const job of NB.openJobs(save).sort((a, b) => NB.jobPay(b, save) - NB.jobPay(a, save))) {
          if (done >= perDayCap || save.energy < job.energy) continue;
          const r = L.applyEffects(save, NB.jobEffects(job, save.day, save));
          if (!r.burned) { save = r.save; done += 1; }
        }
        if (save.slot !== "late") { const w = L.waitHour(save); if (w.burned) break; save = w.save; }
      }
      if (reached === null && save.money >= 300_000) reached = day;
      save = { ...L.sleep(save), journal: [] };
    }
    return { save, reached };
  };
  const grind = sim(9); // energy/slots cap this at 6 shifts/day
  assert.ok(grind.reached !== null && grind.reached <= 365, `reached $300k on day ${grind.reached}`);
  assert.ok(grind.save.money >= 300_000, `money ${grind.save.money}`);
  assert.ok(Math.max(...Object.values(grind.save.affinity)) < 250, "no woman at +250");
  assert.equal(EN.sigmaQualifies(grind.save, EN.statsFromSave({ ...grind.save, day: 365 })), true);
  assert.equal(EN.unreachable().SIGMA, undefined, "SIGMA no longer reported unreachable");
  console.log(`sigma sim: 6 shifts/day reached $300k day ${grind.reached}, year-end $${grind.save.money}, level ${NB.workLevel(grind.save)}`);
  const casual = sim(3);
  assert.equal(casual.reached, null, "3 shifts/day does not reach SIGMA");
  assert.ok(casual.save.money < 300_000, `casual money ${casual.save.money}`);
  console.log(`sigma sim: 3 shifts/day year-end $${casual.save.money} (no SIGMA)`);
});

test("sigma rules/thresholds/gifts unchanged", () => {
  assert.deepEqual(ED.SPECIAL_RULES.sigma, { minMoney: 300_000, maxAnyAffinity: 250 });
  assert.equal(ED.TRUE_RULE.minAffinityAll, 320);
  assert.equal(ED.ENDINGS_CONFIG.bands.good, 290);
  assert.equal(ED.ENDINGS_CONFIG.bands.bad, -150);
  const sigma = mk({}, { money: 300_000 });
  assert.equal(EN.selectEnding(sigma).ending25, "SIGMA");
  assert.notEqual(EN.selectEnding(mk({}, { money: 300_000, affinity: { ...sigma.affinity, riley: 250 } })).ending25, "SIGMA",
    "a woman at +250 still blocks SIGMA");
});

// ---------- GAP-25 split ----------
test("gap25 every formerly GAP scene has its own node, place, trigger flag", () => {
  for (const n of GAP25) {
    assert.ok(C.LINES[nodeOf(n)], `${nodeOf(n)} node in LINES`);
    assert.equal(SC.GROK_SCENES[nodeOf(n)], n, `${nodeOf(n)} mapped to scene ${n}`);
    assert.ok(SP.SCENE_PLACES[n], `scene ${n} has a place`);
    assert.equal(SP.SCENE_PLACES[n].title, SC.sceneRow(n).title, `scene ${n} canon title`);
  }
  assert.deepEqual(REACH.GAP_SCENES, []);
  assert.deepEqual(REACH.reachabilitySummary(),
    { total: 293, wired: 290, gapCovered: 0, gapUnwired: 0, documentedUnwired: 3, unreachable: 0, homeGates: 7, reachable: 290 });
  assert.deepEqual(L.COLLAPSED_LAST, {}, "no collapsed chains remain");
});

test("gap25 split lines: group concatenation is the old chain (no dup/loss)", () => {
  const byScene = new Map([...A45.ACT45_SCENES, ...A57.ACT57_SCENES, ...A8.ACT8_SCENES].map((s) => [s.scene, s]));
  assert.equal(byScene.size, 114, "89 chain scenes + 25 split scenes");
  let total = 0;
  for (const s of byScene.values()) {
    assert.deepEqual(s.covers, [s.scene], `scene ${s.scene} covers only itself`);
    assert.ok(s.lines.length > 0, `scene ${s.scene} non-empty`);
    total += s.lines.length;
  }
  assert.equal(total, 1142, "same verbatim line count as the collapsed chains");
  for (const group of Object.values(L.SPLIT_GROUPS)) {
    const src = group.flatMap((n) => byScene.get(n).lines.map((l) => l.srcLine));
    assert.equal(new Set(src).size, src.length, `${group.join("/")} no duplicated srcLine`);
    assert.deepEqual(src, [...src].sort((a, b) => a - b), `${group.join("/")} prose order preserved`);
  }
});

test("gap25 triggers play in scene order across split boundaries", () => {
  const active = (flags) => L.activeStoryScene(mk(flags))?.scene;
  assert.equal(active(through(100)), 101);
  assert.equal(active(through(101)), 102);
  assert.equal(active(through(102)), 103);
  assert.equal(active(through(109)), 110);
  assert.equal(active(through(119)), 120);
  assert.equal(active(through(126)), 127);
  assert.equal(active(through(127)), 128);
  // Act V-VII split boundaries (home gates 134/166 resolved via flags).
  const mid = (n) => ({ ...through(n), lily_home_done: true, lily_home_played: true, jess_home_done: true, jess_home_played: true });
  assert.equal(active(mid(150)), 151);
  assert.equal(active(mid(161)), 162);
  assert.equal(active(mid(164)), 165);
  assert.equal(active(mid(170)), 171);
  assert.equal(active(mid(172)), 173);
  assert.equal(active(mid(189)), 190);
  assert.equal(active(mid(190)), 191, "191 opens after 190, not after 189");
  assert.equal(active(mid(208)), 209);
  assert.equal(active(mid(209)), 210);
});

test("gap25 legacy migration: finished chain stamps covered, partial replays, far-past stamps group", () => {
  // Post-rc24 completion stamp: covered scenes stamped, no replay.
  const done = L.normalizeSave(mk({ ...through(100), act4_s101_done: true, collapsed_s101_done: true }));
  assert.ok(done.flags.act4_s101_done && done.flags.act4_s102_done, "102 stamped done");
  assert.ok(done.flags.act4_s102_legacy_skip, "102 legacy_skip (journal unchanged)");
  assert.equal(L.activeStoryScene(done)?.scene, 103);
  // Pre-321 partial (head only): replay split scenes from the head.
  const partial = L.normalizeSave(mk({ ...through(100), act4_s101_done: true }));
  assert.ok(!partial.flags.act4_s101_done && !partial.flags.act4_s102_done, "101/102 replay");
  assert.equal(L.activeStoryScene(partial)?.scene, 101);
  // Shared chain head done = completion (150/151): stamp, no replay.
  const shared = L.normalizeSave(mk({ ...through(149), lily_home_done: true, act5_s150_done: true }));
  assert.ok(shared.flags.act5_s151_done && shared.flags.act5_s151_legacy_skip, "151 stamped");
  // Sparse far-past save (only 216 done): no split trigger wakes out of
  // order; Act IX entry is active.
  const far = L.normalizeSave(mk({ act8_s216_done: true }));
  assert.equal(L.activeStoryScene(far)?.scene, 217, "sparse far-past save: Act IX entry, no split trigger");
  // Post-split partial progress is left alone.
  const post = L.normalizeSave(mk({ ...through(105), act4_s106_done: true }));
  assert.ok(post.flags.act4_s106_done && !post.flags.act4_s107_done, "106 kept, 107 next");
  assert.equal(L.activeStoryScene(post)?.scene, 107);
  // Reload-stable (second normalize is a fixed point).
  assert.deepEqual(L.normalizeSave(L.normalizeSave(done)).flags, L.normalizeSave(done).flags);
  assert.deepEqual(L.normalizeSave(L.normalizeSave(far)).flags, L.normalizeSave(far).flags);
});

test("gap25 gates: Anya 208 turn-away skips 209-211; Jess pass plays 170-172 before 173", () => {
  const turned = L.applyAct8TurnAway(mk({ ...through(207) }), 208);
  assert.ok(turned.flags.act8_s209_skipped && turned.flags.act8_s210_skipped && turned.flags.act8_s211_skipped);
  assert.equal(L.activeStoryScene(turned)?.scene, 212);
  const jessPass = mk({ ...through(169), lily_home_done: true, jess_home_done: true, jess_home_played: true });
  assert.equal(L.activeStoryScene(jessPass)?.scene, 170);
  assert.equal(L.activeStoryScene(mk({ ...jessPass.flags, act6_s170_done: true }))?.scene, 171);
  assert.equal(L.activeStoryScene(mk({ ...jessPass.flags, act6_s170_done: true, act6_s171_done: true, act6_s172_done: true }))?.scene, 173);
});

test("gap25 journal notes include split scenes once played", () => {
  const save = mk({ ...through(102) });
  const notes = JN.sceneNotes(save);
  assert.ok(notes.some((n) => n.scene === 102 && n.resolution === "done"), "scene 102 note");
  const legacy = L.normalizeSave(mk({ ...through(100), act4_s101_done: true, collapsed_s101_done: true }));
  assert.ok(!JN.sceneNotes(legacy).some((n) => n.scene === 102), "legacy-stamped 102 earns no Finished note");
});
