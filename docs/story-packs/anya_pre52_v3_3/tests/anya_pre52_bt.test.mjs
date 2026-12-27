// anya_pre52 BUG_TRIAGE tests (package v3.3). Story Editor. Windy City Dreams only.
// Run from <stage tree>/../<tests dir> beside src/ (same layout as act2_v11a_extras): node --test anya_pre52_bt.test.mjs
// Each test title ends with [RED-NOW] or [GREEN-NOW]: the result expected against the STAGED rc7-act2-v11a tree
// (/workspace/act2_v11a_aff_sim) before any of the changes in BUG_TRIAGE_HANDOFF_anya_pre52_v3.md are made.
// After the changes every test must pass, including both release-gate tests: all user decisions are settled (deadline days approved; old-save policy "turnaway"). The old-save tests run for BOTH policies through setAnyaOldSavePolicyForTests.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createJiti } from "jiti";

const mem = new Map();
globalThis.localStorage ??= {
  getItem: (k) => mem.get(k) ?? null,
  setItem: (k, v) => void mem.set(k, String(v)),
  removeItem: (k) => void mem.delete(k),
};
globalThis.window ??= globalThis;
const jiti = createJiti(import.meta.url);
const C = await jiti.import("../../../../src/game/content.ts");
const { beatReady, burnout, normalizeSave, sleep } = await jiti.import("../../../../src/game/logic.ts");
const S = await jiti.import("../../../../src/game/scenes.ts");
const A2 = await jiti.import("../../../../src/game/act2-v11a.ts");
const { useGame } = await jiti.import("../../../../src/game/store.ts");
const PACKS = await jiti.import("../../../../src/game/story-packs.ts");
const { THREADS, LINES, resolveLine, freshSave, MEET, talkNode } = C;
const SRC_DIR = new URL("../../../../src/game/", import.meta.url);
const mk = (patch = {}) => ({ ...freshSave(), started: true, ...patch });
const beat = (id) => THREADS.flatMap((t) => t.beats).find((b) => b.id === id);
const NODES = ["anya_gig", "anya_lake", "anya_art", "anya_sound", "anya_mic"];
const SCENE_OF = { anya_gig: 4, anya_lake: 9, anya_art: 14, anya_sound: 20, anya_mic: 29 };
const withMode = (mode, fn) => {
  A2.setAnyaHomeModeForTests(mode);
  try { return fn(); } finally { A2.setAnyaHomeModeForTests(null); }
};
const withPolicy = (policy, fn) => {
  if (typeof A2.setAnyaOldSavePolicyForTests !== "function") return fn(); // not implemented yet: C7 tests fail on need("migrateAnyaPre52") instead
  A2.setAnyaOldSavePolicyForTests(policy);
  try { return fn(); } finally { A2.setAnyaOldSavePolicyForTests(null); }
};
const need = (name) => { assert.equal(typeof A2[name], "function", name + " not implemented in act2-v11a.ts"); return A2[name]; };
const aff = (n) => ({ ...mk().affinity, anya: n });
const doneFlags = (upto) => Object.fromEntries(NODES.slice(0, upto).map((n) => [n + "_done", true]));
const withAnya = (flags, a = 0, extra = {}) => mk({ day: 3, flags: { anya_met: true, ...flags }, affinity: aff(a), ...extra });
const pendingRoom = (a, extra = {}) =>
  mk({ day: 6, slot: "evening", energy: 40, flags: { anya_met: true, anya_room: true, ...(extra.flags ?? {}) }, affinity: aff(a), phoneChoices: extra.phoneChoices ?? { anya_1: "what_music", anya_2: "up" } });
const noShows = (s) => s.tally?.noShows ?? 0;
const leaves = (s) => s.tally?.leaves ?? 0;
const attended = (s) => s.tally?.skippableAttended ?? [];
const SLOTS = ["early", "morning", "afternoon", "evening", "night", "late"];
function greetChoicesAnya(save) {
  for (let day = 1; day <= 8; day++) for (const slot of SLOTS) {
    const s = { ...save, day, slot };
    if (C.scheduleBeat("anya", s).avail === "date") return { s, line: resolveLine("greet_anya", s) };
  }
  return null;
}
const meetNext = (save) => {
  const g = greetChoicesAnya(save);
  assert.ok(g, "no day/slot where Anya is available as a date");
  return (g.line?.choices ?? []).map((c) => c.next);
};

// ---- C1 (P1): the 52 invite waits for the last pre-52 scene -----------------------------------------------
test("C1 gated: anya_met alone keeps the 52 invite closed [RED-NOW]", () => withMode("gated", () => {
  const s = withAnya({}, 0, { day: 1 }); // day 1: before any deadline, so only the missing scenes keep it closed
  assert.equal(A2.anyaInviteOpen(s), false);
  assert.equal(A2.isAnya2ReplyOpen(s), false);
  assert.equal(beatReady(s, beat("anya_2")), false);
}));
test("C1 gated: four of five scenes resolved is still closed [RED-NOW]", () => withMode("gated", () => {
  const s = withAnya({ ...doneFlags(4), anya_mic: true }, 30, { day: 1 });
  assert.equal(A2.anyaInviteOpen(s), false);
  assert.equal(beatReady(s, beat("anya_2")), false);
}));
test("C1 gated: opens once anya_mic is done, or missed [GREEN-NOW]", () => withMode("gated", () => {
  for (const mic of [{ anya_mic_done: true }, { anya_mic_missed: true }]) {
    const s = withAnya({ ...doneFlags(4), ...mic }, 30);
    assert.equal(A2.anyaInviteOpen(s), true, JSON.stringify(mic));
    assert.equal(beatReady(s, beat("anya_2")), true, JSON.stringify(mic));
  }
}));
test("C1 gated: a legacy smile save (reopened invite) also waits for the five scenes, under the turn-away policy [RED-NOW]", () => withMode("gated", () => withPolicy("turnaway", () => {
  const s = normalizeSave(mk({ day: 6, phoneChoices: { anya_2: "smile" }, flags: { anya_met: true, anya_setlist: true }, affinity: aff(8) }));
  assert.equal(A2.anya2SmileReopened(s), true);
  assert.equal(A2.isAnya2ReplyOpen(s), false);
})));
test("C1 exception mode is unchanged (open on anya_met alone) and hold stays closed [GREEN-NOW]", () => {
  withMode("exception", () => assert.equal(A2.anyaInviteOpen(withAnya({}, -1)), true));
  withMode("hold", () => assert.equal(A2.anyaInviteOpen(withAnya({ ...doneFlags(5) }, 30)), false));
});

// ---- C2 (P2): scene 4 opens whether or not the phone thread ran first --------------------------------------
test("C2 phone thread first (anya_met set): the greet offers scene 4, anya_gig [RED-NOW]", () => {
  assert.ok(meetNext(withAnya({}, 0)).includes("anya_gig"));
});
test("C2 fresh save: the greet offers anya_gig, not the old anya_meet hook [RED-NOW]", () => {
  const nexts = meetNext(mk());
  assert.ok(nexts.includes("anya_gig"));
  assert.equal(nexts.includes("anya_meet"), false);
  assert.equal(MEET.anya.node, "anya_gig");
});
test("C2 once scene 4 is done the greet no longer offers it, whether or not anya_met is set [RED-NOW]", () => {
  assert.equal(meetNext(mk({ flags: { anya_gig_done: true }, affinity: aff(5) })).includes("anya_gig"), false);
  assert.equal(meetNext(withAnya({ anya_gig_done: true }, 5)).includes("anya_gig"), false);
  assert.equal(meetNext(mk({ flags: { anya_gig_done: true }, affinity: aff(5) })).includes("anya_meet"), false);
});
test("C2 each open node is the active story, in scene order [RED-NOW]", () => withMode("gated", () => {
  NODES.forEach((n, i) => {
    const s = withAnya({ ...doneFlags(i), [n]: true }, 5);
    assert.equal(talkNode("anya", s), n, n);
    assert.ok(resolveLine(n, s), n + " has a line");
  });
}));
test("C2 the five nodes map to scenes 4, 9, 14, 20, 29 [RED-NOW]", () => {
  for (const n of NODES) assert.equal(S.grokScene(n), SCENE_OF[n], n);
});
test("C2 chained node ids (anya_lake_3 and the like) map to the same scene as their node [RED-NOW]", () => {
  for (const [id, sc] of [["anya_gig_2", 4], ["anya_lake_3", 9], ["anya_art_5", 14], ["anya_sound_2", 20], ["anya_mic_7", 29]]) assert.equal(S.grokScene(id), sc, id);
  assert.equal(S.grokScene("anya_meet"), null);
  assert.equal(S.grokScene("anya_room_12"), 52);
});
test("C2/N1 phone beats named like the nodes do NOT map to a scene, while the node and its chained ids DO [RED-NOW]", () => {
  for (const beatId of ["anya_lake_invite", "anya_art_invite", "anya_sound_invite", "anya_mic_invite", "anya_gig_invite", "anya_lake_", "anya_lake_3a", "anya_lakeinvite"]) assert.equal(S.grokScene(beatId), null, beatId);
  for (const [id, sc] of [["anya_lake", 9], ["anya_lake_3", 9], ["anya_gig", 4], ["anya_gig_2", 4], ["anya_art", 14], ["anya_art_5", 14], ["anya_sound", 20], ["anya_sound_2", 20], ["anya_mic", 29], ["anya_mic_7", 29]]) assert.equal(S.grokScene(id), sc, id);
});
test("C2 scene 4 is attended only when anya_gig finishes; anya_meet never attends it [GREEN-NOW]", () => {
  assert.equal(attended(mk()).includes(4), false);
  assert.equal(S.grokScene("anya_meet"), null);
});

// ---- C3 (P3): 14 and 20 stay out of the default -6; 9 and 29 take -15 ------------------------------------
const burn = (flags, a, attending = null) => burnout(withAnya(flags, a), attending);
test("C3 accepted scene 9 then missed: -15 once, counted as a no-show, open flag closed [RED-NOW]", () => withMode("gated", () => {
  const out = burn({ anya_gig_done: true, anya_lake: true }, 30);
  assert.equal(out.affinity.anya, 15);
  assert.equal(noShows(out), 1);
  assert.equal(out.flags.anya_lake, undefined);
  assert.equal(out.flags.anya_lake_missed, true); // affinity is 30 here, so the gate passed
  assert.equal(out.flags.anya_lake_done, true);
}));
test("C3 accepted scene 29 then missed: -15 once, counted [RED-NOW]", () => withMode("gated", () => {
  const out = burn({ ...doneFlags(4), anya_mic: true }, 30);
  assert.equal(out.affinity.anya, 15);
  assert.equal(noShows(out), 1);
  assert.equal(out.flags.anya_mic_missed, true);
}));
test("C3 scenes 14 and 20 missed: no -6, no -15, not counted, no burned_anya, marked missed [RED-NOW]", () => withMode("gated", () => {
  for (const [n, pre] of [["anya_art", 2], ["anya_sound", 3]]) {
    const out = burn({ ...doneFlags(pre), [n]: true }, 30);
    assert.equal(out.affinity.anya, 30, n);
    assert.equal(noShows(out), 0, n);
    assert.equal(out.flags.burned_anya, undefined, n);
    assert.equal(out.flags[n], undefined, n);
    assert.equal(out.flags[n + "_missed"], true, n);
  }
}));
test("C3 T9: skipping 14 and 20 costs nothing, so the arrival arithmetic is untouched [RED-NOW]", () => withMode("gated", () => {
  const both = burn({ ...doneFlags(2), anya_art: true, anya_sound: true }, 31);
  assert.equal(both.affinity.anya, 31);
  assert.equal(noShows(both), 0);
  assert.equal(both.flags.burned_anya, undefined);
  assert.equal(both.flags.anya_art_missed, true);
  assert.equal(both.flags.anya_sound_missed, true);
}));
test("C3 the node being attended when burnout hits keeps -6 and is not counted (same rule as every promise) [RED-NOW]", () => withMode("gated", () => {
  const out = burn({ anya_gig_done: true, anya_lake: true }, 30, "anya_lake");
  assert.equal(out.affinity.anya, 24);
  assert.equal(noShows(out), 0);
  const chained = burn({ anya_gig_done: true, anya_lake: true }, 30, "anya_lake_3");
  assert.equal(chained.affinity.anya, 24, "a chained node of the same scene (anya_lake_3) also counts as attending");
  assert.equal(noShows(chained), 0);
}));

// ---- C4 (P10): a below-gate player whose accepted 52 invite is missed is turned away, not -15 ------------------------
test("C4 gated: pending anya_room below +20 at burnout becomes the turn-away, no -15 [RED-NOW]", () => withMode("gated", () => {
  const out = burnout(pendingRoom(10));
  assert.equal(out.affinity.anya, 10);
  assert.equal(noShows(out), 0);
  assert.equal(out.flags.burned_anya, undefined);
  for (const f of ["anya_home_turnaway", "anya_home_done", "anya_room_done"]) assert.equal(out.flags[f], true, f);
  assert.equal(out.flags.anya_room, undefined);
  assert.ok(attended(out).includes(52), "turn-away counts as attended (GM ruling)");
  assert.equal(leaves(out), 0);
}));
test("C4 boundary: +19 is turned away, +20 accepted-then-missed takes the -15 no-show [RED-NOW]", () => withMode("gated", () => {
  assert.equal(burnout(pendingRoom(19)).affinity.anya, 19);
  const ok = burnout(pendingRoom(20));
  assert.equal(ok.affinity.anya, 5);
  assert.equal(noShows(ok), 1);
}));
test("C4 hold: a pending room is untouched by burnout [GREEN-NOW]", () => withMode("hold", () => {
  const out = burnout(pendingRoom(10));
  assert.equal(out.flags.anya_room, true);
  assert.equal(out.affinity.anya, 10);
}));

// ---- C5 (P5): flags on pass, turn-away and Leave; the Leave-skips-53 route flag ----------------------------
function play52(flavor, resolution, a = 25) {
  useGame.setState({ save: pendingRoom(a), mode: "dialogue", node: "anya_room_12", popup: null, toast: null, postWheel: null });
  useGame.getState().pickFlavor(flavor);
  let st = useGame.getState();
  if (st.toast && st.popup && !st.popup.ready) useGame.getState().clearToast();
  if (resolution === "stay") useGame.getState().popupChoose("stay");
  else if (resolution === "dismiss") useGame.getState().popupDismiss();
  else { useGame.getState().popupChoose("leave"); useGame.getState().popupChoose("leave"); }
  if (useGame.getState().toast) useGame.getState().clearToast();
  return useGame.getState().save;
}
test("C5 pass (Stay): anya_room_done only; no anya_home_done, no anya_home_played, no route flag [GREEN-NOW]", () => withMode("gated", () => {
  const s = play52("empathetic", "stay");
  assert.equal(s.flags.anya_room_done, true);
  for (const f of ["anya_home_done", "anya_home_played", "anya_home_turnaway", "anya_route_skip53"]) assert.equal(s.flags[f], undefined, f);
}));
test("C5 Leave: sets the ROUTE flag anya_route_skip53 and no outcome flag or journal [RED-NOW]", () => withMode("gated", () => {
  const s = play52("direct", "leave");
  assert.equal(s.flags.anya_route_skip53, true);
  for (const f of ["anya_setlist", "anya_played", "anya_home_done", "anya_home_turnaway"]) assert.equal(s.flags[f], undefined, f);
  assert.equal(s.journal.some((j) => j.id === "anya_single" || j.id === "anya_wrong"), false);
}));
test("C5 Leave counts exactly one leave and adds no no-show for the skipped 53 (LONER input) [GREEN-NOW]", () => withMode("gated", () => {
  const before = pendingRoom(25);
  const s = play52("witty", "leave");
  assert.equal(leaves(s), leaves(before) + 1);
  assert.equal(noShows(s), noShows(before));
  assert.ok(attended(s).includes(52));
}));
test("C5 route flag exists only in act2-v11a.ts (no other file reads or writes it) [RED-NOW]", () => {
  const hits = readdirSync(SRC_DIR).filter((f) => /\.(ts|tsx)$/.test(f) && readFileSync(new URL(f, SRC_DIR), "utf8").includes("anya_route_skip53"));
  assert.deepEqual(hits, ["act2-v11a.ts"]);
});
test("C5 turn-away flags match the code (anya_home_done marks 53 skipped) [GREEN-NOW]", () => withMode("gated", () => {
  const s = A2.applyAnyaHomeTurnaway(pendingRoom(5));
  for (const f of ["anya_home_done", "anya_home_turnaway", "anya_room_done"]) assert.equal(s.flags[f], true, f);
  assert.equal(s.flags.anya_room, undefined);
  assert.equal(s.affinity.anya, 5);
}));

// ---- C6: N5, Direct sets anya_setlist only on Stay or dismiss ----------------------------------------------
function wheel52() {
  let node = "anya_room", line = LINES[node];
  while (line?.next && !line.wheel) { node = line.next; line = LINES[node]; }
  return line;
}
test("C6 the Direct wheel pick no longer carries the anya_setlist flag op [RED-NOW]", () => {
  const direct = wheel52().choices.find((c) => c.label === "Make it pay");
  assert.equal((direct.effects ?? []).some((e) => e.op === "flag" && e.id === "anya_setlist" && e.on !== false), false);
});
test("C6 Direct + Stay and Direct + dismiss set anya_setlist and the anya_single journal; Leave sets neither [RED-NOW]", () => {
  for (const res of ["stay", "dismiss"]) {
    const s = A2.applyAnyaRoomPopupResolution(pendingRoom(25), "direct", res);
    assert.equal(s.flags.anya_setlist, true, res);
    assert.ok(s.journal.some((j) => j.id === "anya_single"), res);
  }
  const l = A2.applyAnyaRoomPopupResolution(pendingRoom(25), "direct", "leave");
  assert.equal(l.flags.anya_setlist, undefined);
  assert.equal(l.journal.some((j) => j.id === "anya_single"), false);
});

// ---- C8: the mode flip ships with the five nodes -----------------------------------------------------------
test("C8 shipped mode is gated only together with all five live nodes [RED-NOW]", () => {
  assert.equal(A2.ACT2_ANYA_HOME_MODE, "gated");
  for (const n of NODES) assert.ok(LINES[n] || resolveLine(n, withAnya({ [n]: true })), n + " must exist when the mode is gated");
});

// ---- C9: deadlines (USER-APPROVED days 5, 12, 18, 25, 37) and expiry by deadline and on sleep ---------------------------------
// Gabriel approval 2026-12-26 (rc26): generous finish-by — expiry/step-resolved
// use effectiveFinishBy() = authored finishBy + 21 grace days. The authored
// config days below are unchanged; deadline-expiry tests run at the
// effective day. (Anya BT was 50/4 after rc26 until this update, rc27.)
const PROPOSAL = { anya_gig: 5, anya_lake: 12, anya_art: 18, anya_sound: 25, anya_mic: 37 };
const deadline = () => { const D = A2.ANYA_PRE52_DEADLINE; assert.ok(D && NODES.every((n) => Number.isInteger(D[n])), "ANYA_PRE52_DEADLINE must give every node a day"); return D; };
test("C9 the deadline config carries the user-approved days from GDD 7.2(f): 5, 12, 18, 25, 37 [RED-NOW]", () => {
  assert.deepEqual({ ...deadline() }, PROPOSAL);
  assert.deepEqual({ ...A2.ANYA_PRE52_DEADLINE_PROPOSAL }, PROPOSAL);
  const days = NODES.map((n) => deadline()[n]);
  assert.deepEqual([...days].sort((a, b) => a - b), days, "strictly increasing");
});
test("C9 deadline values are approved by the user (release gate: passes once the pending flag is false) [RED-NOW]", () => {
  assert.equal(A2.ANYA_PRE52_DEADLINE_PENDING_USER, false);
});
test("C9 invites 9, 14, 20, 29 resolve the day after their deadline; scene 4 (mandatory) never resolves by deadline [RED-NOW]", () => withMode("gated", () => {
  const D = deadline();
  const f = need("anyaStepResolved");
  NODES.forEach((n, i) => {
    assert.equal(f(withAnya(doneFlags(i), 5, { day: PACKS.effectiveFinishBy(D[n]) }), n), false, n + " on its effective deadline day");
    assert.equal(f(withAnya(doneFlags(i), 5, { day: PACKS.effectiveFinishBy(D[n]) + 1 }), n), n !== "anya_gig", n + " the day after");
  });
  assert.equal(f(withAnya({ anya_gig_done: true }, 5, { day: 200 }), "anya_gig"), true, "scene 4 resolves when played");
  assert.equal(f(withAnya({}, 0, { day: 200 }), "anya_gig"), false, "scene 4 unplayed stays unresolved however late");
  assert.equal(need("anyaPre52Resolved")(withAnya({}, 0, { day: 200 })), false, "the 52 invite stays closed while scene 4 is unplayed");
}));
test("C9 sleep past a deadline expires an open node: -15 for 9 and 29 (gate passed), free for 14 and 20 [RED-NOW]", () => withMode("gated", () => {
  const D = deadline();
  const cases = [["anya_lake", 1, -15, 1], ["anya_art", 2, 0, 0], ["anya_sound", 3, 0, 0], ["anya_mic", 4, -15, 1]];
  for (const [n, pre, delta, ns] of cases) {
    const s = withAnya({ ...doneFlags(pre), [n]: true }, 30, { day: PACKS.effectiveFinishBy(D[n]) });
    const out = sleep(s);
    assert.equal(out.day, PACKS.effectiveFinishBy(D[n]) + 1, n);
    assert.equal(out.affinity.anya, 30 + delta, n);
    assert.equal(noShows(out), ns, n);
    assert.equal(out.flags[n], undefined, n);
    assert.equal(out.flags[n + "_missed"], true, n);
  }
}));
test("C9 sleep on the deadline day itself expires nothing [RED-NOW]", () => withMode("gated", () => {
  const D = deadline();
  const out = sleep(withAnya({ anya_gig_done: true, anya_lake: true }, 30, { day: PACKS.effectiveFinishBy(D.anya_lake) - 1 }));
  assert.equal(out.flags.anya_lake, true);
  assert.equal(out.affinity.anya, 30);
}));

// ---- C9/R4: expire-on-sleep is NEW behaviour; other women do not get it -------------------------------------
test("C9/R4 sleep leaves other women's accepted dates untouched (riley_date, lily_date, amber_date and their returns), whatever the day [RED-NOW]", () => withMode("gated", () => {
  const D = deadline();
  const flags = { riley_date: true, lily_date: true, amber_date: true, riley_return: true, lily_return: true, amber_return: true, jess_room: true, sarah_room: true, olivia_room: true };
  for (const day of [D.anya_lake, D.anya_mic, 60]) {
    const s = mk({ day, flags: { ...flags }, affinity: { ...mk().affinity, riley: 20, lily: 20, amber: 20 } });
    const out = sleep(s);
    for (const k of Object.keys(flags)) assert.equal(out.flags[k], true, k + " on day " + day);
    for (const w of ["riley", "lily", "amber"]) assert.equal(out.affinity[w], 20, w);
    assert.equal(noShows(out), 0);
  }
}));
test("C9/R4 the same-day comparison: an open accepted Anya date IS expired by sleep past its deadline (the difference from the other women) [RED-NOW]", () => withMode("gated", () => {
  const D = deadline();
  const out = sleep(withAnya({ anya_gig_done: true, anya_lake: true, riley_date: true }, 30, { day: PACKS.effectiveFinishBy(D.anya_lake) }));
  assert.equal(out.flags.anya_lake, undefined);
  assert.equal(out.flags.riley_date, true);
}));

// ---- C10: second-date gate at scene 9, on entry (existing engine path) -------------------------------------
test("C10 openTalk(anya_lake) below 0: banner, gate_skip flag, node closed as done, no no-show now or at burnout [RED-NOW]", () => withMode("gated", () => {
  const s = withAnya({ anya_gig_done: true, anya_lake: true }, -4);
  useGame.setState({ save: s, mode: "play", node: null, popup: null, toast: null });
  useGame.getState().openTalk("anya_lake");
  const st = useGame.getState();
  assert.equal(st.banner, "Second date skipped.");
  assert.equal(st.save.flags.gate_skip_secondDate_anya, true);
  assert.equal(st.save.flags.anya_lake, undefined);
  assert.equal(st.save.flags.anya_lake_done, true);
  assert.equal(st.save.affinity.anya, -4);
  const out = burnout(st.save);
  assert.equal(out.affinity.anya, -4);
  assert.equal(noShows(out), 0);
}));
test("C10 at exactly 0 the date plays [RED-NOW]", () => withMode("gated", () => {
  const s = withAnya({ anya_gig_done: true, anya_lake: true }, 0);
  useGame.setState({ save: s, mode: "play", node: null, popup: null, toast: null });
  useGame.getState().openTalk("anya_lake");
  assert.equal(useGame.getState().node, "anya_lake");
}));

// ---- C10/R2: an accepted scene-9 invite that expires while Anya < 0 is a gate skip, not -15 ---------------------
const gateSkipOk = (out, a, n = "anya_lake") => {
  assert.equal(out.affinity.anya, a, "no -15");
  assert.equal(noShows(out), 0);
  assert.equal(out.flags.gate_skip_secondDate_anya, true);
  assert.equal(out.flags[n], undefined);
  assert.equal(out.flags[n + "_done"], true);
  assert.equal(out.flags[n + "_missed"], undefined);
  assert.equal(out.flags.burned_anya, undefined);
};
test("C10/R2 accepted scene-9 invite, Anya -4, expires at burnout: gate skip, no -15, counted nowhere [RED-NOW]", () => withMode("gated", () => {
  gateSkipOk(burn({ anya_gig_done: true, anya_lake: true }, -4), -4);
}));
test("C10/R2 accepted scene-9 invite, Anya -4, expires by the day deadline on sleep: gate skip, no -15 [RED-NOW]", () => withMode("gated", () => {
  const D = deadline();
  gateSkipOk(sleep(withAnya({ anya_gig_done: true, anya_lake: true }, -4, { day: PACKS.effectiveFinishBy(D.anya_lake) })), -4);
}));
test("C10/R2 boundary: exactly 0 is not below the gate, so an expired accepted invite takes the -15 [RED-NOW]", () => withMode("gated", () => {
  const out = burn({ anya_gig_done: true, anya_lake: true }, 0);
  assert.equal(out.affinity.anya, -15);
  assert.equal(noShows(out), 1);
  assert.equal(out.flags.gate_skip_secondDate_anya, undefined);
}));
test("C10/R2 after the gate skip the chain moves on: scene 14's invite may open and the step reads resolved [RED-NOW]", () => withMode("gated", () => {
  const out = burn({ anya_gig_done: true, anya_lake: true }, -4);
  assert.equal(need("anyaStepResolved")(out, "anya_lake"), true);
}));

// ---- C7 (P6, R1): old saves are told apart by a build marker, never by a day number. Policy settled by the user: "turnaway". -----
const MARK = "anya_pre52_build";
const CANON = 48;
// old saves: written before this release, so they carry no marker
const OLD = {
  pendingRoom: () => pendingRoom(14),
  lateNoRoom: () => mk({ day: 5, flags: { anya_met: true }, affinity: aff(10), phoneChoices: { anya_1: "dont_play" } }),
  roomDone: () => mk({ day: 9, flags: { anya_met: true, anya_room_done: true, anya_played: true }, affinity: aff(22) }),
  early: () => mk({ day: 2, flags: { anya_met: true }, affinity: aff(0) }),
  neverMet: () => { const s = mk({ day: 6 }); delete s.flags[MARK]; return s; },
};
// new-build saves: carry the marker (freshSave writes it)
const NEW = {
  phoneFirstDay10: () => mk({ day: 10, flags: { [MARK]: true, anya_met: true }, affinity: aff(0), phoneChoices: { anya_1: "dont_play" } }),
  fresh: () => mk({ flags: { [MARK]: true } }),
  onChain: () => mk({ day: 3, flags: { [MARK]: true, anya_met: true, anya_gig_done: true, anya_lake_done: true }, affinity: aff(20) }),
};
const mig = (s) => need("migrateAnyaPre52")(s);
const unmarked = (s) => { const f = { ...s.flags }; delete f[MARK]; return { ...s, flags: f }; };
test("C7/N2 policy release gate: the user answered (pending flag false) and the policy is one of the two answers; typing the placeholder cannot pass [RED-NOW]", () => {
  assert.equal(A2.ANYA_OLD_SAVE_POLICY_PENDING_USER, false, "ANYA_OLD_SAVE_POLICY_PENDING_USER must be false only after the user answers");
  assert.ok(["grandfather", "turnaway"].includes(A2.ANYA_OLD_SAVE_POLICY), String(A2.ANYA_OLD_SAVE_POLICY));
});
test("C7/R1 freshSave writes the build marker; ANYA_EARLY_LAST_DAY does not exist [RED-NOW]", () => {
  assert.equal(freshSave().flags[MARK], true);
  assert.equal(A2.ANYA_EARLY_LAST_DAY, undefined);
});
test("C7(a) grandfather: pending-room save at 14 -> 48, five scenes done, 9/14/20/29 attended, room still pending, marker written, not turned away, idempotent [RED-NOW]", () => withMode("gated", () => withPolicy("grandfather", () => {
  const out = mig(OLD.pendingRoom());
  assert.equal(out.affinity.anya, CANON);
  for (const n of NODES) assert.equal(out.flags[n + "_done"], true, n);
  assert.equal(out.flags.anya_grandfathered, true);
  assert.equal(out.flags[MARK], true);
  for (const sc of [9, 14, 20, 29]) assert.ok(attended(out).includes(sc), "scene " + sc);
  assert.ok((out.tally?.firstMet ?? []).includes("anya"));
  assert.equal(out.flags.anya_room, true);
  assert.equal(A2.anyaNeedsHomeTurnaway(out), false);
  assert.deepEqual(mig(out), out);
  assert.deepEqual(normalizeSave(out).affinity.anya, CANON);
})));
test("C7(a) grandfather: never lowers an affinity above 48 (max(stored, 48)) [RED-NOW]", () => withMode("gated", () => withPolicy("grandfather", () => {
  assert.equal(mig(pendingRoom(57)).affinity.anya, 57);
})));
test("C7(a) grandfather: old late-day save with anya_met and no room -> 48, 52 invite opens [RED-NOW]", () => withMode("gated", () => withPolicy("grandfather", () => {
  const out = mig(OLD.lateNoRoom());
  assert.equal(out.affinity.anya, CANON);
  assert.equal(A2.anyaInviteOpen(out), true);
})));
test("C7(a) grandfather: old day-2 save that answered the phone thread is an old save too (no day rule) -> 48 [RED-NOW]", () => withMode("gated", () => withPolicy("grandfather", () => {
  assert.equal(mig(OLD.early()).affinity.anya, CANON);
})));
test("C7(a) grandfather: save already past 52 gets flags only, no affinity or tally change [RED-NOW]", () => withMode("gated", () => withPolicy("grandfather", () => {
  const s = OLD.roomDone();
  const out = mig(s);
  assert.equal(out.affinity.anya, 22);
  assert.deepEqual(out.tally, s.tally);
  for (const n of NODES) assert.equal(out.flags[n + "_done"], true, n);
})));
test("C7(a) grandfather: an old save that never started Anya only gets the marker; hold mode migrates nothing and writes no marker [RED-NOW]", () => withPolicy("grandfather", () => {
  withMode("gated", () => {
    const s = OLD.neverMet();
    const out = mig(s);
    assert.equal(out.flags[MARK], true);
    assert.deepEqual(unmarked(out), s);
  });
  withMode("hold", () => assert.deepEqual(mig(OLD.pendingRoom()), OLD.pendingRoom()));
}));
test("C7(a)/R1 EXPLOIT: a new-build player at day 10 who answered the phone thread and skipped scene 4 is NOT migrated (no +48, no scenes marked done) [RED-NOW]", () => withMode("gated", () => withPolicy("grandfather", () => {
  const s = NEW.phoneFirstDay10();
  assert.deepEqual(mig(s), s);
  assert.deepEqual(normalizeSave(s).affinity.anya, 0);
  assert.equal(mig(s).flags.anya_gig_done, undefined);
  assert.equal(mig(s).flags.anya_grandfathered, undefined);
})));
test("C7(a)/R1 new-build saves (fresh, on the chain) are untouched under grandfather [RED-NOW]", () => withMode("gated", () => withPolicy("grandfather", () => {
  for (const k of ["fresh", "onChain"]) assert.deepEqual(mig(NEW[k]()), NEW[k](), k);
  assert.equal(normalizeSave(freshSave()).flags[MARK], true);
})));
test("C7(b) turn-away stands: no affinity or scene change; old saves get only the marker; pending room at 14 is turned away at 52 with 0 change [RED-NOW]", () => withMode("gated", () => withPolicy("turnaway", () => {
  for (const k of Object.keys(OLD)) {
    const out = mig(OLD[k]());
    assert.equal(out.flags[MARK], true, k);
    assert.deepEqual(unmarked(out), OLD[k](), k);
  }
  for (const k of Object.keys(NEW)) assert.deepEqual(mig(NEW[k]()), NEW[k](), k);
  const s = OLD.pendingRoom();
  assert.equal(talkNode("anya", s), A2.ANYA_HOME_TURNAWAY_NODE);
  const t = A2.applyAnyaHomeTurnaway(s);
  assert.equal(t.affinity.anya, 14);
  assert.equal(t.flags.anya_home_turnaway, true);
})));
test("C7(b) turn-away stands: a legacy save already at +20 or more still passes; a late save can still play scenes 4-29 first [RED-NOW]", () => withMode("gated", () => withPolicy("turnaway", () => {
  assert.equal(talkNode("anya", mig(pendingRoom(26))), "anya_room");
  assert.ok(meetNext(mig(OLD.lateNoRoom())).includes("anya_gig"));
})));

// ---- dormant until scene 53 ships (GM conditions b and c); test.todo so they show up but never fail ----------
test.todo("C5 [DORMANT] scene 53 is never an open promise: no OPEN_PROMISES entry, no expiry path, so it cannot take the date no-show -15 or count as a no-show");
test.todo("C5 [DORMANT] skipping 53 via anyaSkips53(save) (anya_home_done or anya_route_skip53) calls no countNoShow, no countLeave, no dream phase, leaves tally.today.skipped as it was, and does not call attendScene(53)");
