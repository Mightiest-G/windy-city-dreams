// GM batch 6 slice 1 (401-420): interior story pointer, release-notes
// clean-box headlines, happy path from newGame (in batch5-tasks361-380),
// gift economy + Bonds. Dedupe: story-batch5 Section A 6-9 (all 16 gifts,
// unmet-woman guard, rc26/rc27 counts) and bug-401-500 #404/#406/#424 are
// the same items as GM402-405/407-419 and are covered here once.
// Gabriel approvals 2026-12-26: gifts $25+ variety, 1 per woman per 5
// days, +5 affinity, favorites display/sort only.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync } from "node:fs";
register("./ts-loader.mjs", import.meta.url);
globalThis.Audio = class { constructor() { this.volume = 1; this.loop = false; this.paused = true; } play() { return Promise.resolve(); } pause() {} };
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden: false, addEventListener() {} };
globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const C = await import("../src/game/content.ts");
const L = await import("../src/game/logic.ts");
const G = await import("../src/game/gifts.ts");
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const WOMEN = ["riley", "amber", "lily", "anya", "jess", "sarah", "olivia"];
const mk = (flags = {}, extra = {}) => ({ ...C.freshSave(), started: true, day: 10, money: 500,
  flags: { clock6: true, ...flags },
  affinity: Object.fromEntries(WOMEN.map((w) => [w, 10])),
  tally: { ...C.freshSave().tally, firstMet: [...WOMEN] }, ...extra });

test("401 interior/basement story pointer: cafe, wells, laundry, track, basement", () => {
  const cases = [
    ["cafe", { act3_s082_done: true }, 83],
    ["wells", { act3_s092_done: true }, 93],
    ["laundry", { act5_s133_done: true }, 134],
    ["track", { act6_s165_done: true }, 166],
    ["basement", { act3_s082_done: true, amber_home_done: true }, 84],
  ];
  for (const [scene, flags, n] of cases) {
    const save = { ...mk(flags), scene };
    const active = L.activeStoryScene(save);
    assert.equal(active?.scene, n, `${scene} active scene`);
    assert.equal(active?.playableScene, scene, `${scene} trigger lives here`);
    const at = L.interiorStoryPointer(save, { x: active.x, z: active.z });
    assert.equal(at?.scene, n, `${scene} pointer scene`);
    assert.equal(at?.direction, "here", `${scene} pointer at trigger`);
    assert.equal(at?.title, active.title, `${scene} pointer title agrees with resolver`);
    const south = L.interiorStoryPointer(save, { x: active.x, z: active.z + 2 });
    assert.equal(south?.direction, "N", `${scene} pointer bears north from south of trigger`);
    assert.ok(Math.abs(south.distance - 2) < 1e-9, `${scene} pointer distance`);
    // Same trigger, player elsewhere: no interior pointer.
    assert.equal(L.interiorStoryPointer({ ...save, scene: "store" }, { x: 0, z: 0 }), null,
      `${scene} trigger not pointed at from store`);
  }
  // City/bronzeville keep the minimap pointer; dream/crossroads get neither.
  const cafeSave = mk({ act3_s082_done: true });
  for (const scene of ["city", "bronzeville", "dungeon", "crossroads", "train", "factory"])
    assert.equal(L.interiorStoryPointer({ ...cafeSave, scene }, { x: 0, z: 0 }), null, `${scene} no interior pointer`);
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /interiorStoryPointer\(save, pos\)/, "401 overlay reads helper");
  assert.match(overlay, /data-testid="interior-story-pointer"/, "401 pointer chip rendered");
});

test("402-405 release-notes headlines are clean-box counts, with-GLB count secondary", () => {
  const notes = read("docs/batch2-release-notes.md").replace(/\s+/g, " ");
  for (const [rc, headline, withGlb] of [
    ["rc24", "477 pass / 4 skip / 0 fail", "481 pass / 0 skip"],
    ["rc25", "504 pass / 4 skip / 0 fail", "508 pass / 0 skip"],
    ["rc26", "520 pass / 4 skip / 0 fail", "524 pass / 0 skip"],
    ["rc27", "538 pass / 4 skip / 0 fail", "542 pass / 0 skip"],
  ]) {
    const m = notes.match(new RegExp(`Measured at ${rc}:[\\s\\S]{0,120}?npm test ([0-9]+ pass / [0-9]+ skip / 0 fail)`));
    assert.ok(m, `${rc} measured headline present`);
    assert.equal(m[1], headline, `${rc} headline is the clean-box count`);
    assert.ok(notes.includes(withGlb), `${rc} with-GLB count kept as secondary note`);
    assert.ok(notes.indexOf(headline) < notes.indexOf(withGlb), `${rc} headline precedes with-GLB count`);
  }
  assert.doesNotMatch(notes, /Measured at rc2[4-7][^;]{0,80}npm test [0-9]+ pass \/ 0 skip/,
    "no rc24-27 headline repeats the with-GLB 0-skip count");
});

test("407 Bonds shows all 16 gifts for every woman (no slice)", () => {
  assert.equal(G.GIFTS.length, 16, "catalogue is 16");
  for (const w of WOMEN) {
    const list = G.giftsFor(w);
    assert.equal(list.length, 16, `${w} sees all 16`);
    assert.deepEqual(new Set(list.map((g) => g.id)), new Set(G.GIFTS.map((g) => g.id)), `${w} sees every gift`);
  }
  const overlay = read("src/game/overlay.tsx");
  assert.doesNotMatch(overlay, /giftsFor\(c\.id\)\.slice\(/, "407 slice removed");
  assert.match(overlay, /giftsFor\(c\.id\)\.map\(/, "407 full list rendered");
  assert.match(overlay, /data-testid="bonds-gift-list"/, "407 scrollable gift list");
});

test("408/419 cooldown boundaries: day +4 refused, +5 allowed, never global", () => {
  const save = mk();
  const r1 = G.giveGift(save, "riley", "camera-strap");
  assert.ok(r1.ok); assert.equal(r1.save.giftLastDay.riley, 10);
  for (const day of [10, 11, 14]) {
    const v = G.canGiveGift({ ...r1.save, day }, "riley", "concert-tickets");
    assert.equal(v.ok, false, `day ${day} (+${day - 10}) refused`);
    assert.match(v.reason, /next one on day 15/);
    assert.equal(v.nextDay, 15);
  }
  assert.ok(G.canGiveGift({ ...r1.save, day: 15 }, "riley", "concert-tickets").ok, "day +5 allowed");
  assert.ok(G.giveGift({ ...r1.save, day: 15 }, "riley", "concert-tickets").ok, "day +5 gift lands");
  // Per-woman, not global (419): every other woman is giftable the same day.
  for (const w of WOMEN.filter((x) => x !== "riley"))
    assert.ok(G.canGiveGift(r1.save, w, G.giftsFor(w)[0].id).ok, `${w} not blocked by Riley's gift`);
  const approvals = read("docs/gabriel-approvals-20261226.md");
  assert.match(approvals, /per woman\s*\n?\s*per 5 days|per woman per 5 days/, "419 per-woman interpretation recorded");
});

test("409 wallet guards: exact price leaves 0, one dollar short refuses clean", () => {
  const gift = G.giftById("camera-strap"); // $45
  const exact = G.giveGift({ ...mk(), money: gift.price }, "riley", gift.id);
  assert.ok(exact.ok); assert.equal(exact.save.money, 0, "exact price leaves 0");
  const shortSave = { ...mk(), money: gift.price - 1 };
  const short = G.giveGift(shortSave, "riley", gift.id);
  assert.equal(short.ok, false, "one dollar short refused");
  assert.equal(short.save, shortSave, "refusal returns the same save");
  assert.equal(short.save.money, gift.price - 1);
  assert.equal(short.save.affinity.riley, 10, "affinity unchanged");
  assert.deepEqual(short.save.giftLastDay ?? {}, {}, "giftLastDay unchanged");
  assert.match(short.reason, /Not enough money/);
});

test("410 unknown gift/woman and unmet woman refused without mutation", () => {
  const save = mk();
  for (const [who, id, why] of [["riley", "nope", /not in the catalogue/], ["bogus", "camera-strap", /not in the catalogue/]]) {
    const r = G.giveGift(save, who, id);
    assert.equal(r.ok, false, `${who}/${id} refused`);
    assert.match(r.reason, why);
    assert.equal(r.save, save, "save unmutated (same object)");
  }
  // Story-batch5 A7 / bug-406 dedupe: unmet women cannot be gifted.
  const unmet = { ...mk(), tally: { ...mk().tally, firstMet: [] } };
  for (const w of WOMEN) {
    const r = G.giveGift(unmet, w, G.giftsFor(w)[0].id);
    assert.equal(r.ok, false, `${w} unmet refused`);
    assert.match(r.reason, new RegExp(`Meet ${w[0].toUpperCase() + w.slice(1)} first`));
    assert.equal(r.save, unmet, `${w} unmet save unmutated`);
  }
  // Met via met_<id> flag or a legacy gift flag also counts.
  assert.ok(G.canGiveGift({ ...unmet, flags: { ...unmet.flags, met_anya: true } }, "anya", "guitar-strings").ok);
  assert.ok(G.canGiveGift({ ...unmet, flags: { ...unmet.flags, gift_given_anya: true } }, "anya", "guitar-strings").ok);
});

test("411/415/417 normalizeGiftLastDay + legacy save + save/load round trip", () => {
  assert.deepEqual(
    G.normalizeGiftLastDay({ riley: 4, amber: "x", lily: -1, anya: Number.NaN, bogus: 9, jess: 7.9, sarah: null }),
    { riley: 4, jess: 7 }, "drops non-numeric/negative/unknown, floors valid");
  assert.deepEqual(G.normalizeGiftLastDay(null), {});
  assert.deepEqual(G.normalizeGiftLastDay("junk"), {});
  // Legacy save with no giftLastDay at all: treated as never gifted.
  const legacy = mk(); delete legacy.giftLastDay;
  const normLegacy = L.normalizeSave(legacy);
  assert.deepEqual(normLegacy.giftLastDay, {}, "legacy normalize -> never gifted");
  assert.ok(G.canGiveGift({ ...normLegacy, tally: mk().tally }, "riley", "camera-strap").ok);
  // Round trip: gift, serialize, normalize, cooldown/money/affinity restored.
  const r = G.giveGift(mk(), "amber", "fabric-shears");
  assert.ok(r.ok);
  const loaded = L.normalizeSave(JSON.parse(JSON.stringify(r.save)));
  assert.equal(loaded.giftLastDay.amber, 10, "cooldown survives save/load");
  assert.equal(loaded.money, 500 - 75, "money survives save/load");
  assert.equal(loaded.affinity.amber, 15, "affinity survives save/load");
  assert.equal(G.canGiveGift({ ...loaded, day: 14 }, "amber", "tailored-scarf").ok, false, "cooldown still enforced after load");
  assert.ok(G.canGiveGift({ ...loaded, day: 15 }, "amber", "tailored-scarf").ok, "cooldown expires after load");
});

test("412/414 affinity stays +5, favorites display-only, no story/day/slot/energy change", () => {
  assert.equal(G.GIFT_AFFINITY, 5);
  const fav = G.giveGift(mk(), "riley", "camera-strap"); // Riley favorite
  const plain = G.giveGift(mk(), "amber", "camera-strap"); // not Amber's favorite
  assert.equal(fav.save.affinity.riley, 15, "favorite still +5, no bonus");
  assert.equal(plain.save.affinity.amber, 15, "non-favorite +5");
  // Clamp at the +500 band edge (bug-424 dedupe).
  const capped = G.giveGift({ ...mk(), affinity: { ...mk().affinity, riley: 498 } }, "riley", "camera-strap");
  assert.equal(capped.save.affinity.riley, 500, "clamped to +500");
  const before = mk({ act3_s082_done: true }, { slot: "evening", energy: 37 });
  const after = G.giveGift(before, "lily", "chocolate-box").save;
  assert.equal(after.day, before.day); assert.equal(after.slot, before.slot);
  assert.equal(after.energy, before.energy);
  const storyFlags = (s) => Object.fromEntries(Object.entries(s.flags).filter(([k]) => !k.startsWith("gift_given_")));
  assert.deepEqual(storyFlags(after), storyFlags(before), "story flags unchanged (only gift_given_ stamp)");
  assert.equal(after.flags.gift_given_lily, true);
});

test("413 Bonds buttons disabled with reason on cooldown/money, enabled otherwise, all 16", () => {
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /disabled=\{!verdict\.ok\}/, "button disabled from verdict");
  assert.match(overlay, /aria-label=\{`Give \$\{g\.name\} to \$\{c\.name\} for \$\$\{g\.price\}\$\{verdict\.ok \? "" : `: \$\{verdict\.reason\}`\}`\}/,
    "refusal reason in the button aria-label");
  assert.match(overlay, /data-testid="bonds-gift-status"/, "status line clarifies cooldown vs money");
  const cooled = { ...mk(), giftLastDay: { riley: 10 } }; // day 10, next day 15
  for (const g of G.giftsFor("riley")) {
    const v = G.canGiveGift(cooled, "riley", g.id);
    assert.equal(v.ok, false, `${g.id} disabled on cooldown`);
    assert.match(v.reason, /One gift per 5 days/);
  }
  const broke = { ...mk(), money: 24 }; // below the $25 floor
  for (const g of G.giftsFor("riley")) {
    const v = G.canGiveGift(broke, "riley", g.id);
    assert.equal(v.ok, false, `${g.id} disabled when money short`);
    assert.match(v.reason, /Not enough money/);
  }
  const rich = { ...mk(), money: 10000 };
  for (const w of WOMEN) for (const g of G.giftsFor(w))
    assert.ok(G.canGiveGift(rich, w, g.id).ok, `${w}/${g.id} enabled when met, funded, off cooldown`);
});

test("416/418 gift order favorites->price->id stable; price labels match GIFTS $25-$150", () => {
  for (const w of WOMEN) {
    const list = G.giftsFor(w);
    assert.deepEqual(G.giftsFor(w).map((g) => g.id), list.map((g) => g.id), `${w} order stable across calls`);
    const expected = [...G.GIFTS].sort((a, b) =>
      (a.likedBy.includes(w) ? 0 : 1) - (b.likedBy.includes(w) ? 0 : 1) ||
      a.price - b.price || a.id.localeCompare(b.id));
    assert.deepEqual(list.map((g) => g.id), expected.map((g) => g.id), `${w} favorites, then price, then id`);
    const favCount = list.filter((g) => g.likedBy.includes(w)).length;
    assert.ok(list.slice(0, favCount).every((g) => g.likedBy.includes(w)), `${w} favorites first`);
  }
  for (const g of G.GIFTS) assert.ok(g.price >= 25 && g.price <= 150, `${g.id} $${g.price} within $25-$150`);
  assert.ok(new Set(G.GIFTS.map((g) => g.price)).size >= 8, "price variety (Gabriel: variety catalogue)");
  const overlay = read("src/game/overlay.tsx");
  assert.match(overlay, /\$\{g\.price\}/, "418 button label is the GIFTS price, not a copy");
  assert.doesNotMatch(overlay, /slice\(0, 6\)/, "no truncated price list");
});
