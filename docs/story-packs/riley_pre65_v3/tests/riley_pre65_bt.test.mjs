// riley_pre65 BUG_TRIAGE tests (package v3; user decisions of Dec 19, 2026 applied, legacy beats removed per the user's reversal "Yeah get rid of the legacy beats"). Story Editor. Windy City Dreams only.
// Follows the Game Master-approved Anya pre-52 v3.1 (R1-R6 + N1-N3) structure.
// Run from <stage tree>/../<tests dir> beside src/: node --test riley_pre65_bt.test.mjs
// Each test title ends with [RED-NOW] or [GREEN-NOW]: the result expected against the STAGED rc7-act2-v11a tree
// (/workspace/act2_v11a_aff_sim) before BUG_TRIAGE_HANDOFF_riley_pre65_v3.md changes are made.
// All user decisions are settled (Dec 19, 2026). After the changes every test must pass, with no exceptions.
import { test } from "node:test";
import assert from "node:assert/strict";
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
const E = await jiti.import("../../../../src/game/endings.data.ts");
const PACKS = await jiti.import("../../../../src/game/story-packs.ts");
const { THREADS, LINES, freshSave } = C;

const mk = (patch = {}) => ({ ...freshSave(), started: true, ...patch });
const beat = (id) => THREADS.flatMap((t) => t.beats).find((b) => b.id === id);
const aff = (n) => ({ ...mk().affinity, riley: n });
const need = (name) => {
  assert.equal(typeof A2[name], "function", name + " not implemented in act2-v11a.ts");
  return A2[name];
};
const withMode = (mode, fn) => {
  const setMode = need("setRileyHomeModeForTests");
  setMode(mode);
  try { return fn(); } finally { setMode(null); }
};
const withPolicy = (policy, fn) => {
  const setPol = need("setRileyOldSavePolicyForTests"); // optional test hook only; the shipped policy is locked to "turnaway"
  setPol(policy);
  try { return fn(); } finally { setPol(null); }
};

const NEW_NODES = [
  ["riley_wings", 6],
  ["riley_rooftop", 11],
  ["riley_wrigley", 16],
  ["riley_vip", 23],
  ["riley_helipad", 31],
  ["riley_heli", 32],
  ["riley_landing", 33],
  ["riley_car", 34],
];
const ALL_DONE = Object.fromEntries(NEW_NODES.map(([n]) => [n + "_done", true]));

// ---- Baseline GREEN-NOW checks on the staged tree ---------------------------------------------------------
test("Baseline: riley_date and riley_after already map to scene 2 [GREEN-NOW]", () => {
  assert.equal(S.grokScene("riley_date"), 2);
  assert.equal(S.grokScene("riley_after"), 2);
});

test("Baseline: riley_1 phone beat exists in THREADS and gives no affinity [GREEN-NOW]", () => {
  const b = beat("riley_1");
  assert.ok(b, "riley_1 beat missing");
  const hasAff = (b.replies ?? []).some((r) => (r.effects ?? []).some((e) => e.op === "affinity"));
  assert.equal(hasAff, false);
});

test("Baseline: secondDate gate is enforced for riley in GATES_ENFORCED [GREEN-NOW]", () => {
  assert.ok(E.GATES_ENFORCED.secondDate?.includes("riley"));
});

test("Baseline: Riley canon bonus is +1.5 in endings.data.ts [GREEN-NOW]", () => {
  assert.equal(E.CANON_BONUS.riley, 1.5);
});

test("Baseline: riley_date has Dialogue v2 wheel in content.ts [GREEN-NOW]", () => {
  assert.ok(LINES.riley_date?.wheel, "riley_date wheel missing");
});

test("Baseline: sleep does not expire other women's open dates (R4 baseline) [GREEN-NOW]", () => {
  const s = mk({ day: 20, slot: "night", energy: 50, flags: { amber_date: true } });
  const next = sleep(s);
  assert.equal(next.flags.amber_date, true);
  assert.equal(next.tally?.noShows ?? 0, 0);
});

// ---- C1: scene 65 home invite waits for all pre-65 steps --------------------------------------------------
test("C1 gated: ACT2_RILEY_HOME_MODE ships gated [RED-NOW]", () => {
  assert.equal(A2.ACT2_RILEY_HOME_MODE, "gated");
});

test("C1 gated: riley_date_done alone keeps scene 65 invite closed [RED-NOW]", () => withMode("gated", () => {
  const fn = need("rileyInviteOpen");
  const s = mk({ day: 3, flags: { riley_date_done: true }, affinity: aff(40) });
  assert.equal(fn(s), false);
}));

test("C1 gated: missing mandatory helicopter trio keeps scene 65 invite closed [RED-NOW]", () => withMode("gated", () => {
  const fn = need("rileyInviteOpen");
  const s = mk({
    day: 35,
    flags: { riley_date_done: true, riley_wings_done: true, riley_rooftop_done: true, riley_wrigley_done: true, riley_vip_done: true },
    affinity: aff(40),
  });
  assert.equal(fn(s), false);
}));

test("C1 gated: opens once all 8 pre-65 steps are resolved (done or valid skip) [RED-NOW]", () => withMode("gated", () => {
  const fn = need("rileyInviteOpen");
  const s = mk({ day: 35, flags: { riley_date_done: true, ...ALL_DONE }, affinity: aff(47.5) });
  assert.equal(fn(s), true);
}));

test("C1 gated: opens when optional 34 is skipped via riley_33_left [RED-NOW]", () => withMode("gated", () => {
  const fn = need("rileyInviteOpen");
  const flags = { riley_date_done: true, ...ALL_DONE, riley_33_left: true };
  delete flags.riley_car_done;
  const s = mk({ day: 35, flags, affinity: aff(30) });
  assert.equal(fn(s), true);
}));

// ---- C2 (R5 + N1): exact grokScene mapping for <node> and <node>_<digits> only ----------------------------
test("C2 (R5): all 8 new nodes and chained _<digits> ids map to their canon scene [RED-NOW]", () => {
  for (const [node, sc] of NEW_NODES) {
    assert.equal(S.grokScene(node), sc, node);
    assert.equal(S.grokScene(node + "_1"), sc, node + "_1");
    assert.equal(S.grokScene(node + "_12"), sc, node + "_12");
  }
  assert.equal(S.grokScene("riley_home"), 65);
  assert.equal(S.grokScene("riley_home_2"), 65);
  assert.equal(S.grokScene("riley_home_turnaway"), 65);
});

test("C2 (N1): phone invite beats and look-alikes return null in grokScene [GREEN-NOW]", () => {
  const mustBeNull = [
    "riley_wings_invite",
    "riley_rooftop_invite",
    "riley_wrigley_invite",
    "riley_vip_invite",
    "riley_helipad_invite",
    "riley_home_invite",
    "riley_wings_",
    "riley_wings_3a",
    "riley_wingsinvite",
  ];
  for (const id of mustBeNull) {
    assert.equal(S.grokScene(id), null, id + " must map to null");
  }
});

// ---- C3: 8 new live nodes, phone beats, and legacy Riley beats REMOVED (user reversal, Dec 19, 2026, 2:39 PM CT) -------
test("C3: all 8 new Riley pre-65 nodes + riley_home_turnaway exist in LINES [RED-NOW]", () => {
  for (const [node] of NEW_NODES) {
    assert.ok(LINES[node], "Missing LINES." + node);
  }
  assert.ok(LINES.riley_home_turnaway, "Missing LINES.riley_home_turnaway");
});

test("C3: all 6 Riley phone invite beats exist in THREADS [RED-NOW]", () => {
  for (const id of [
    "riley_wings_invite",
    "riley_rooftop_invite",
    "riley_wrigley_invite",
    "riley_vip_invite",
    "riley_helipad_invite",
    "riley_home_invite",
  ]) {
    assert.ok(beat(id), "Missing phone beat " + id);
  }
});

const rileyThread = () => THREADS.find((th) => th.id === "riley");

test("C3 (user reversal Dec 19 2:39 PM: get rid of the legacy beats): riley_2_true, riley_2_bit, riley_2_bail are removed from THREADS [RED-NOW]", () => {
  const ids = THREADS.flatMap((th) => th.beats).map((b) => b.id);
  for (const id of ["riley_2_true", "riley_2_bit", "riley_2_bail"]) assert.ok(!ids.includes(id), id + " must be removed");
  assert.ok(rileyThread(), "Riley thread missing");
  assert.ok(ids.includes("riley_1"), "riley_1 must stay");
});

test("C3 (user reversal Dec 19 2:39 PM): riley_return node is removed from LINES [RED-NOW]", () => {
  assert.equal(LINES.riley_return, undefined, "riley_return must be removed");
});

test("C3 (user reversal Dec 19 2:39 PM): activeStory never returns riley_return, even on a save with riley_return open [RED-NOW]", () => {
  assert.equal(typeof C.activeStory, "function");
  const s = mk({ day: 3, flags: { riley_date_done: true, riley_honest: true, riley_return: true }, affinity: aff(11.5) });
  assert.notEqual(C.activeStory("riley", s), "riley_return");
  assert.equal(C.talkNode("riley", s) === "riley_return", false);
});

test("C3 (user reversal Dec 19 2:39 PM): burnout does not charge a pending legacy riley_return [RED-NOW]", () => {
  const s = mk({ day: 3, flags: { riley_date_done: true, riley_return: true }, affinity: aff(11.5) });
  const next = burnout(s);
  assert.equal(next.affinity.riley, 11.5);
});

test("C3: legacy Riley ids and riley_later stay unnumbered (grokScene null) [GREEN-NOW]", () => {
  for (const id of ["riley_2_true", "riley_2_bit", "riley_2_bail", "riley_return", "riley_later", "riley_return_1"]) {
    assert.equal(S.grokScene(id), null, id + " must stay unnumbered");
  }
  assert.equal(S.grokScene("riley_date"), 2);
});

// ---- C4 & C5: scene 65 home gate & turn-away --------------------------------------------------------------
test("C5: RILEY_HOME_GATE is 20 and turnaway node is riley_home_turnaway [RED-NOW]", () => {
  assert.equal(A2.RILEY_HOME_GATE, 20);
  assert.equal(A2.RILEY_HOME_TURNAWAY_NODE, "riley_home_turnaway");
});

test("C5: rileyNeedsHomeTurnaway triggers below +20 and passes at +20 [RED-NOW]", () => withMode("gated", () => {
  const fn = need("rileyNeedsHomeTurnaway");
  assert.equal(fn(mk({ affinity: aff(19.5) })), true);
  assert.equal(fn(mk({ affinity: aff(20) })), false);
  assert.equal(fn(mk({ affinity: aff(47.5) })), false);
}));

test("C5: applyRileyHomeTurnaway sets done+turnaway flags with 0 affinity change and no no-show [RED-NOW]", () => withMode("gated", () => {
  const fn = need("applyRileyHomeTurnaway");
  const s = mk({ affinity: aff(11.5), flags: { riley_home: true } });
  const next = fn(s);
  assert.equal(next.affinity.riley, 11.5);
  assert.equal(next.flags.riley_home_done, true);
  assert.equal(next.flags.riley_home_turnaway, true);
  assert.equal(next.flags.riley_home, false);
  assert.equal(next.tally?.noShows ?? 0, 0);
  assert.equal(next.tally?.leaves ?? 0, 0);
}));

// ---- C7 (R1 + N2): old-save marker, exploit protection, and locked turn-away policy ---------------------
test("C7 (R1): freshSave writes riley_pre65_build marker [RED-NOW]", () => {
  const s = freshSave();
  assert.equal(s.flags?.riley_pre65_build, true);
});

test("C7 (R1, user Dec 19: turn-away stands): old save without marker keeps stored affinity [RED-NOW]", () => withMode("gated", () => {
  const migrate = need("migrateRileyPre65");
  const old = mk({ day: 15, flags: { riley_date_done: true }, affinity: aff(11.5) });
  delete old.flags.riley_pre65_build;
  const next = migrate(old);
  assert.equal(next.affinity.riley, 11.5);
  assert.equal(next.flags.riley_pre65_build, true);
}));

test("C7 (R1 exploit): new-build save WITH riley_pre65_build at day 15 is NEVER migrated [RED-NOW]", () => withMode("gated", () => {
  const migrate = need("migrateRileyPre65");
  const s = mk({ day: 15, flags: { riley_pre65_build: true, riley_date_done: true }, affinity: aff(-10) });
  const next = migrate(s);
  assert.equal(next.affinity.riley, -10);
}));

test("C7 (R1 hold): hold mode writes nothing so held old saves still migrate later [RED-NOW]", () => withMode("hold", () => {
  const migrate = need("migrateRileyPre65");
  const old = mk({ day: 15, flags: { riley_date_done: true }, affinity: aff(11.5) });
  delete old.flags.riley_pre65_build;
  const next = migrate(old);
  assert.equal(next.flags.riley_pre65_build, undefined);
  assert.equal(next.affinity.riley, 11.5);
}));

test("C7 (N2, user Dec 19): old-save policy is locked to turnaway and not pending [RED-NOW]", () => {
  assert.equal(A2.RILEY_OLD_SAVE_POLICY, "turnaway");
  assert.equal(A2.RILEY_OLD_SAVE_POLICY_PENDING_USER, false);
});

test("C7 (user Dec 19): a below-+20 old save stays below +20 and is turned away at 65 [RED-NOW]", () => withMode("gated", () => {
  const migrate = need("migrateRileyPre65");
  const needsTurnaway = need("rileyNeedsHomeTurnaway");
  const old = mk({ day: 15, flags: { riley_date_done: true }, affinity: aff(11.5) });
  delete old.flags.riley_pre65_build;
  const next = migrate(old);
  assert.equal(next.affinity.riley, 11.5);
  assert.equal(needsTurnaway(next), true);
}));

// ---- C8: GATES_ENFORCED.home ------------------------------------------------------------------------------
test("C8: GATES_ENFORCED.home includes riley when gated ships [RED-NOW]", () => {
  assert.ok(E.GATES_ENFORCED.home?.includes("riley"));
});

// ---- C9 & C10 (R2, R3, R4): deadlines, mandatory exemption, sleep-expiry, below-0 gate skip ---------------
// Gabriel approval 2026-12-26 (rc26): generous finish-by — sleep expiry uses
// effectiveFinishBy() = authored finishBy + 21 grace days (rc27 BT update).
test("C9 (R3, user Dec 19): RILEY_PRE65_DEADLINE is 7/13/19/27 for scenes 6/11/16/23 and omits mandatory 31/32/33 [RED-NOW]", () => {
  assert.ok(A2.RILEY_PRE65_DEADLINE && typeof A2.RILEY_PRE65_DEADLINE === "object");
  assert.deepEqual({ ...A2.RILEY_PRE65_DEADLINE }, { riley_wings: 7, riley_rooftop: 13, riley_wrigley: 19, riley_vip: 27 });
  assert.equal(A2.RILEY_PRE65_DEADLINE.riley_helipad, undefined);
  assert.equal(A2.RILEY_PRE65_DEADLINE.riley_heli, undefined);
  assert.equal(A2.RILEY_PRE65_DEADLINE.riley_landing, undefined);
});

test("C9 (R3): mandatory scene 31 (riley_helipad) never resolves by deadline [RED-NOW]", () => withMode("gated", () => {
  const resolved = need("rileyStepResolved");
  const s = mk({ day: 60, flags: { riley_date_done: true } });
  assert.equal(resolved(s, "riley_helipad"), false);
}));

test("C9 (R3, user Dec 19): deadline days settled, RILEY_PRE65_DEADLINE_PENDING_USER is false [RED-NOW]", () => {
  assert.equal(A2.RILEY_PRE65_DEADLINE_PENDING_USER, false);
});

test("C10 (R2): accepted riley_wings expiring while Riley < 0 is a gate skip (0 affinity, 0 no-shows) [RED-NOW]", () => withMode("gated", () => {
  const expire = need("expireRileyOpenNodes");
  const s = mk({ day: 10, flags: { riley_date_done: true, riley_wings: true }, affinity: aff(-4) });
  const next = expire(s);
  assert.equal(next.affinity.riley, -4);
  assert.equal(next.flags.riley_wings_missed, true);
  assert.equal(next.flags.riley_wings, false);
  assert.equal(next.tally?.noShows ?? 0, 0);
  assert.equal(next.tally?.leaves ?? 0, 0);
}));

test("C10 (C6): accepted riley_wings expiring while Riley >= 0 also takes 0 affinity (promised, not date) [RED-NOW]", () => withMode("gated", () => {
  const expire = need("expireRileyOpenNodes");
  const s = mk({ day: 10, flags: { riley_date_done: true, riley_wings: true }, affinity: aff(11.5) });
  const next = expire(s);
  assert.equal(next.affinity.riley, 11.5);
  assert.equal(next.flags.riley_wings_missed, true);
  assert.equal(next.flags.riley_wings, false);
  assert.equal(next.tally?.noShows ?? 0, 0);
}));

test("C9 (user Dec 19: sleep-expiry): sleep after the finish-by day expires an accepted optional Riley invite with 0 affinity [RED-NOW]", () => withMode("gated", () => {
  for (const [node, dl] of [["riley_wings", 7], ["riley_rooftop", 13], ["riley_wrigley", 19], ["riley_vip", 27]]) {
    const s0 = mk({ day: PACKS.effectiveFinishBy(dl), slot: "night", energy: 50, flags: { riley_date_done: true, [node]: true }, affinity: aff(11.5) });
    const next = sleep(s0);
    assert.ok(next.day > PACKS.effectiveFinishBy(dl), "sleep should advance the day");
    assert.equal(next.flags[node + "_missed"], true, node);
    assert.equal(next.flags[node] ?? false, false, node);
    assert.equal(next.affinity.riley, 11.5, node);
    assert.equal(next.tally?.noShows ?? 0, 0, node);
  }
}));

test("C9 (user Dec 19): sleep on the finish-by day itself keeps an accepted optional Riley invite open [RED-NOW]", () => withMode("gated", () => {
  const s0 = mk({ day: PACKS.effectiveFinishBy(7) - 1, slot: "night", energy: 50, flags: { riley_date_done: true, riley_wings: true }, affinity: aff(11.5) });
  const next = sleep(s0);
  assert.equal(next.day, PACKS.effectiveFinishBy(7));
  assert.equal(next.flags.riley_wings, true);
  assert.equal(next.flags.riley_wings_missed ?? false, false);
}));
