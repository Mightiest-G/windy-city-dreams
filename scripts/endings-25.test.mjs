// Story tasks 81-82, 84, 86-93: Alexa Let her go / Hold on, REFUSE_RULE, the 25 endings,
// summary cards, Journal catalog, ending flow Return to Title, scene 286 variant.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
register("./ts-loader.mjs", import.meta.url);
const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
const E = await import("../src/game/endings.ts");
const D = await import("../src/game/endings.data.ts");
const SC = await import("../src/game/scenes.ts");
const C = await import("../src/game/content.ts");
const { useGame } = await import("../src/game/store.ts");
const WOMEN = D.WOMEN;
const mk = (aff = {}, flags = {}, extra = {}) => {
  const base = C.freshSave();
  const save = { ...base, started: true, flags: { ...flags }, affinity: { ...base.affinity, ...aff }, ...extra };
  save.tally = { ...base.tally, firstMet: [...WOMEN], ...(extra.tally ?? {}) };
  return save;
};
const all = (n) => Object.fromEntries(WOMEN.map((w) => [w, n]));

test("93 catalog: exactly 25 unique endings (21 per-woman + TRUE/SIGMA/LONER/LOSER)", () => {
  assert.equal(D.ENDINGS_25.length, 25);
  assert.equal(new Set(D.ENDINGS_25.map((r) => r.id)).size, 25);
  assert.equal(D.ENDINGS_25.filter((r) => r.kind === "perWoman").length, 21);
  for (const id of ["TRUE", "SIGMA", "LONER", "LOSER"]) assert.ok(D.ENDINGS_25.some((r) => r.id === id), id);
  for (const w of WOMEN) for (const b of ["good", "neutral", "bad"])
    assert.ok(D.ENDINGS_25.some((r) => r.id === `${w}-${b}`), `${w}-${b}`);
  // TRUE keeps canon finale; every other ending has a short epilogue (2026-12-26 approval).
  assert.equal(D.ENDINGS_25.find((r) => r.id === "TRUE").epilogue, "canon-finale");
  assert.ok(D.ENDINGS_25.filter((r) => r.id !== "TRUE").every((r) => r.epilogue === "short"));
});

test("93 bands: Good >= +290, Neutral -149..+289, Bad <= -150 (boundaries exact)", () => {
  const pick = (n) => E.selectEnding(mk({ riley: n, amber: -400, lily: -400, anya: -400, jess: -400, sarah: -400, olivia: -400 })).ending25;
  assert.equal(pick(290), "riley-good");
  assert.equal(pick(289), "riley-neutral");
  assert.equal(pick(-149), "riley-neutral");
  assert.equal(pick(-150), "riley-bad");
  assert.equal(D.ENDINGS_CONFIG.bands.good, 290);
  assert.equal(D.ENDINGS_CONFIG.bands.bad, -150);
});

test("89 TRUE: Let her go + all seven >= +320, priority over SIGMA/LONER/LOSER/per-woman", () => {
  const save = E.letHerGo(mk(all(320), {}, { money: 400000, day: 365 }));
  const r = E.selectEnding(save);
  assert.equal(r.id, "TRUE"); assert.equal(r.ending25, "TRUE");
  // One woman at 319 breaks TRUE even after Let her go.
  const short = E.letHerGo(mk({ ...all(320), olivia: 319 }));
  assert.notEqual(E.selectEnding(short).id, "TRUE");
  // All 320 without Let her go is not TRUE.
  assert.notEqual(E.selectEnding(mk(all(320))).id, "TRUE");
});

test("81/82 Hold on: flags, TRUE_LOCKED, toll once, journal wiped, no cosmic reward, valid end not loss", () => {
  const before = mk({ riley: 340, amber: 100, lily: -50 }, {}, { journal: [{ id: "x", title: "t", body: "b" }], xp: 500, dreamStones: 3 });
  const held = E.holdOnAlexa(before);
  assert.equal(E.alexaChoice(held), "hold");
  for (const f of ["TRUE_LOCKED", "DEATH_TOLL_TAKEN", "ALEXA_REFUSED", "ALEXA_CHOICE_HOLD", "ALEXA_EMBER", "COMA_EXTENDED_WEEKS_2"])
    assert.equal(held.flags[f], true, f);
  assert.equal(held.flags.COSMIC_REWARD_GRANTED, undefined);
  assert.equal(held.affinity.riley, 289); // trunc(340 x 0.85)
  assert.equal(held.affinity.amber, 85);
  assert.equal(held.affinity.lily, -50); // negative untouched
  assert.deepEqual(held.journal, []);
  assert.equal(held.xp, 500); assert.equal(held.dreamStones, 3); // kept
  assert.equal(D.REFUSE_RULE.validEndNotLoss, true);
  assert.equal(D.REFUSE_RULE.comaExtendedWeeks, 2);
  // Idempotent; Let her go after Hold on is a no-op, and vice versa.
  assert.equal(E.holdOnAlexa(held), held);
  assert.equal(E.letHerGo(held), held);
  const letGo = E.letHerGo(mk());
  assert.equal(E.holdOnAlexa(letGo), letGo);
  // TRUE stays locked after Hold on even at all-500.
  const locked = { ...held, affinity: all(500) };
  assert.equal(E.trueQualifies(locked), false);
  assert.notEqual(E.selectEnding(locked).id, "TRUE");
});

test("81 heart mechanics: immune until spent; Let her go DEF 0; Hold on 3 immune turns, Death never attacks", () => {
  assert.equal(E.cosmicHeart(mk()).immune, true);
  const letGo = E.cosmicHeart(E.letHerGo(mk()));
  assert.deepEqual([letGo.immune, letGo.def], [false, 0]);
  const held = E.holdOnAlexa(mk());
  for (const turn of [1, 2]) {
    const h = E.cosmicHeart(held, turn);
    assert.deepEqual([h.immune, h.deathAttacks, h.storyEnd, h.validEndNotLoss], [true, false, false, true]);
  }
  assert.equal(E.cosmicHeart(held, 3).storyEnd, true);
  // Cosmic rewards: none on Hold on; reward flag only on Let her go.
  assert.deepEqual(E.cosmicFightRewards(held, [{ op: "xp", n: 10 }]), []);
  assert.equal(E.grantCosmicReward(held).flags.COSMIC_REWARD_GRANTED, undefined);
  assert.equal(E.grantCosmicReward(E.letHerGo(mk())).flags.COSMIC_REWARD_GRANTED, true);
});

test("82 ledger persistence: manual load cannot undo Hold on (reconcile + store slot load)", () => {
  const preChoice = mk(all(400));
  const ledger = { trueLocked: true, choice: "hold", ember: true, comaExtendedWeeks: 2 };
  const loaded = E.reconcileManualLoad(preChoice, ledger);
  for (const f of ["TRUE_LOCKED", "ALEXA_CHOICE_HOLD", "ALEXA_EMBER", "COMA_EXTENDED_WEEKS_2"])
    assert.equal(loaded.flags[f], true, f);
  assert.equal(loaded.affinity.riley, 400); // toll not re-applied to pre-choice affinity
  assert.equal(E.trueQualifies({ ...loaded, flags: { ...loaded.flags, ALEXA_SACRIFICED: true } }), false);
  // Legacy ledger shape still locks.
  assert.equal(E.reconcileManualLoad(preChoice, { trueLocked: true }).flags.TRUE_LOCKED, true);
  // Store: chooseAlexa("hold") writes the ledger; loading a pre-choice slot re-applies it.
  mem.clear();
  useGame.setState({ save: mk(), mode: "play", node: null, ending: null });
  useGame.getState().chooseAlexa("hold");
  assert.equal(E.alexaChoice(useGame.getState().save), "hold");
  const raw = JSON.parse(mem.get(D.REFUSE_LEDGER_KEY));
  assert.deepEqual(raw, { trueLocked: true, choice: "hold", ember: true, comaExtendedWeeks: 2 });
  useGame.setState({ save: mk(all(400)), mode: "play" });
  assert.equal(useGame.getState().saveToSlot(1), true);
  useGame.setState({ save: mk(), mode: "play" });
  assert.equal(useGame.getState().loadFromSlot(1), true);
  assert.equal(useGame.getState().save.flags.TRUE_LOCKED, true);
  assert.equal(useGame.getState().save.flags.ALEXA_EMBER, true);
});

test("90 SIGMA/LONER/LOSER live in ENDINGS_CONFIG and qualify per their rules", () => {
  assert.equal(D.ENDINGS_CONFIG.special, D.SPECIAL_RULES);
  assert.equal(D.ENDINGS_CONFIG.special.sigma.minMoney, 300000);
  assert.equal(D.ENDINGS_CONFIG.special.loner.minNoShowsOrLeaves, 10);
  assert.equal(D.ENDINGS_CONFIG.special.loser.dayReached, 365);
  const sigma = E.selectEnding(mk(all(100), {}, { money: 300000 }));
  assert.equal(sigma.ending25, "SIGMA");
  assert.notEqual(E.selectEnding(mk({ ...all(100), riley: 250 }, {}, { money: 300000 })).id, "SIGMA");
  const lonerSave = mk(all(100)); lonerSave.tally = { ...lonerSave.tally, leaves: 10 };
  assert.equal(E.selectEnding(lonerSave).ending25, "LONER");
  const loserSave = mk(all(0), {}, { day: 365 });
  assert.equal(E.selectEnding(loserSave).ending25, "LOSER");
  // Priority: SIGMA beats LONER beats LOSER beats per-woman.
  const both = mk(all(0), {}, { day: 365, money: 300000 }); both.tally = { ...both.tally, leaves: 10 };
  assert.equal(E.selectEnding(both).id, "SIGMA");
});

test("86-88 per-woman: highest affinity wins, ties to first met, nobody met = no pick", () => {
  const save = mk({ riley: 300, amber: 300, lily: 0, anya: 0, jess: 0, sarah: 0, olivia: 0 });
  save.tally = { ...save.tally, firstMet: ["amber", "riley", "lily", "anya", "jess", "sarah", "olivia"] };
  assert.equal(E.selectEnding(save).ending25, "amber-good");
  const nobody = mk(all(300)); nobody.tally = { ...nobody.tally, firstMet: [] };
  assert.equal(E.selectEnding(nobody).ending25, null);
});

test("91 summary cards: TRUE canon finale 288-293; others short approved epilogue", () => {
  const trueSave = E.letHerGo(mk(all(320)));
  const trueCard = E.endingCard(E.selectEnding(trueSave), trueSave);
  assert.equal(trueCard.gap, null);
  assert.deepEqual(trueCard.epilogue.map((s) => s.scene), [288, 289, 290, 291, 292, 293]);
  assert.ok(trueCard.epilogue.every((s) => s.lines.length > 0));
  assert.equal(trueCard.returnLabel, "Return to Title");
  const gapSave = mk({ riley: 300, amber: 0, lily: 0, anya: 0, jess: 0, sarah: 0, olivia: 0 });
  const gapCard = E.endingCard(E.selectEnding(gapSave), gapSave);
  assert.equal(gapCard.ending25, "riley-good");
  assert.equal(gapCard.gap, null);
  assert.equal(gapCard.epilogue.length, 1);
  assert.match(gapCard.epilogue[0].lines[0], /Riley still films everything/);
  // Hold on card: valid end, never a loss.
  const heldSave = E.holdOnAlexa(mk({ riley: 300, amber: 0, lily: 0, anya: 0, jess: 0, sarah: 0, olivia: 0 }));
  const heldCard = E.endingCard(E.selectEnding(heldSave), heldSave);
  assert.equal(heldCard.validEndNotLoss, true);
  assert.ok(heldCard.lines.some((l) => /Hold on — a valid story end, not a loss/.test(l)));
});

test("92 Journal catalog: 25 spoiler-safe rows, reached + projected flags", () => {
  const save = E.markEndingSeen(mk({ riley: 300, amber: 0, lily: 0, anya: 0, jess: 0, sarah: 0, olivia: 0 }), "riley-good");
  const rows = E.endingCatalog(save);
  assert.equal(rows.length, 25);
  assert.equal(rows.find((r) => r.id === "riley-good").reached, true);
  assert.equal(rows.find((r) => r.id === "riley-good").projected, true);
  assert.equal(rows.filter((r) => r.projected).length, 1);
  // Spoiler-safe: no row carries epilogue prose text from the finale.
  const finaleText = SC.finaleProse().flatMap((s) => s.lines).join(" ");
  for (const row of rows) assert.ok(!finaleText.includes(row.requirement) && row.requirement.length < 160, row.id);
});

test("91 ending flow: playEnding shows card + marks seen; Return to Title clears to title menu", () => {
  mem.clear();
  useGame.setState({ save: mk({ riley: 300, amber: 0, lily: 0, anya: 0, jess: 0, sarah: 0, olivia: 0 }, { act10_s293_done: true }), mode: "journal", node: null, ending: null, log: [{ kind: "line", speaker: "Riley", text: "x", scene: 284, place: "city" }] });
  useGame.getState().playEnding();
  let st = useGame.getState();
  assert.equal(st.ending.ending25, "riley-good");
  assert.equal(st.save.flags["ending_seen_riley-good"], true);
  useGame.getState().returnToTitleFromEnding();
  st = useGame.getState();
  assert.equal(st.ending, null);
  assert.equal(st.mode, "title");
  assert.equal(st.titleAtMenu, true);
  assert.deepEqual(st.log, []);
});

test("84 scene 286 softened variant only after BOTH Olivia turn-aways", () => {
  const standard = SC.scene286Lines({});
  assert.equal(standard[0].status, "verbatim");
  assert.match(standard[0].text, /Olivia, who awkwardly but sincerely thanked me/);
  assert.equal(SC.scene286Lines({ olivia_repair_turnaway: true })[0].status, "verbatim");
  assert.equal(SC.scene286Lines({ olivia_home_turnaway: true })[0].status, "verbatim");
  const softened = SC.scene286Lines({ olivia_repair_turnaway: true, olivia_home_turnaway: true });
  assert.equal(softened.length, 1);
  assert.equal(softened[0].status, "adapted");
  assert.equal(softened[0].text, "Don't make a thing of it. I told you to go. Twice. You came back anyway. That's… noted.");
  assert.equal(SC.SCENE_286_SOFTENED.locKey, "LOC_S286_OLIVIA_AFTER_TURNAWAY_01");
});

test("81 choice prompt data: canon option names + Death's question, no invented framing", () => {
  assert.deepEqual(D.ALEXA_CHOICE.options.map((o) => o.label), ["Let her go", "Hold on"]);
  assert.equal(D.ALEXA_CHOICE.scene, 254);
  const s254 = SC.act910Scene(254);
  assert.ok(s254.prose.some((l) => l.text.includes(D.ALEXA_CHOICE.deathQuestion)));
});
