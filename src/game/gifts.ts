// Gifts (Gabriel approval 2026-12-26): $25+ depending on the gift, a
// variety catalogue, limit 1 gift per 5 days. Interpretation recorded in
// docs/gabriel-approvals-20261226.md: the limit is per woman per 5 days
// (giving to Riley does not lock out Amber), and the affinity effect stays
// the existing per-act extra value, +5 (endings.data.ts EXTRAS.gift).
// Pure functions only; store.ts wires giveGift into the Bonds panel.
import { EXTRAS } from "./endings.data";
import { SCENE_WHO } from "./journal-notes";
import type { CharacterId, Save } from "./types";

export const GIFT_COOLDOWN_DAYS = 5;
export const GIFT_AFFINITY = EXTRAS.gift.raw; // +5, kept per approval

export type Gift = {
  id: string;
  name: string;
  /** Dollars. Gabriel: $25+ depending on the gift; catalogue spans $25-$150. */
  price: number;
  blurb: string;
  /** Women who especially like this one (variety/preferences, display + sort). */
  likedBy: readonly CharacterId[];
};

export const GIFTS: readonly Gift[] = [
  { id: "concert-tickets", name: "Small-venue concert tickets", price: 60, blurb: "Two tickets, standing room, no balcony between her and the stage.", likedBy: ["riley", "anya"] },
  { id: "camera-strap", name: "Leather camera strap", price: 45, blurb: "Broken-in leather, brass hardware, built for a bag that never closes.", likedBy: ["riley"] },
  { id: "vinyl-record", name: "First-press vinyl record", price: 85, blurb: "The pressing she mentioned once and assumed nobody heard.", likedBy: ["anya", "riley"] },
  { id: "guitar-strings", name: "Studio guitar string set", price: 25, blurb: "The gauge she actually plays, not the one on sale.", likedBy: ["anya"] },
  { id: "tailored-scarf", name: "Tailored silk scarf", price: 120, blurb: "Cut clean, no logo. She will check the stitching first.", likedBy: ["amber", "olivia"] },
  { id: "fabric-shears", name: "Japanese fabric shears", price: 75, blurb: "Heavy, balanced, sharp enough to respect.", likedBy: ["amber"] },
  { id: "chocolate-box", name: "Handmade chocolate box", price: 35, blurb: "Sixty percent of things, handled. The good sixty.", likedBy: ["lily"] },
  { id: "laundry-card", name: "Laundromat gift card", price: 25, blurb: "Prepaid machines, no sorry required to use it.", likedBy: ["lily", "jess"] },
  { id: "running-shoes", name: "Carbon-plate running shoes", price: 150, blurb: "Race-day shoes in her size, her split, her color.", likedBy: ["jess"] },
  { id: "gym-duffel", name: "Canvas gym duffel", price: 55, blurb: "Fits the bag, the shoes, and the second workout.", likedBy: ["jess", "sarah"] },
  { id: "coffee-subscription", name: "Coffee subscription, one month", price: 40, blurb: "Beans at the station and at home. Duty runs on it.", likedBy: ["sarah", "lily"] },
  { id: "leather-notebook", name: "Leather-bound notebook", price: 50, blurb: "Names, not titles. Room for every one of them.", likedBy: ["sarah", "olivia"] },
  { id: "gallery-pass", name: "Gallery season pass", price: 95, blurb: "Every opening, no line, no explaining why she is there.", likedBy: ["olivia", "amber"] },
  { id: "wine-case", name: "Small-vineyard wine case", price: 140, blurb: "Six bottles she would serve and two she would keep.", likedBy: ["olivia"] },
  { id: "bookstore-card", name: "Independent bookstore card", price: 30, blurb: "For the shelf she keeps meaning to finish.", likedBy: ["anya", "sarah", "lily"] },
  { id: "lake-cruise", name: "Lake architecture cruise", price: 65, blurb: "The city from the water, the way she never lets herself see it.", likedBy: ["riley", "amber", "olivia"] },
];

export function giftById(id: string): Gift | undefined {
  return GIFTS.find((g) => g.id === id);
}

/** Catalogue for one woman: her favorites first, then the rest by price. */
export function giftsFor(who: CharacterId): Gift[] {
  return [...GIFTS].sort((a, b) => {
    const fa = a.likedBy.includes(who) ? 0 : 1;
    const fb = b.likedBy.includes(who) ? 0 : 1;
    return fa - fb || a.price - b.price || a.id.localeCompare(b.id);
  });
}

/** Day she can receive another gift (last gift day + 5); null if never gifted. */
export function giftNextDay(save: Pick<Save, "giftLastDay">, who: CharacterId): number | null {
  const last = save.giftLastDay?.[who];
  return typeof last === "number" ? last + GIFT_COOLDOWN_DAYS : null;
}

export type GiftVerdict = { ok: boolean; reason: string; nextDay?: number };

export const GIFT_WOMEN: readonly CharacterId[] = ["riley", "amber", "lily", "anya", "jess", "sarah", "olivia"];
const GIFT_NAMES: Record<CharacterId, string> = {
  riley: "Riley", amber: "Amber", lily: "Lily", anya: "Anya",
  jess: "Jess", sarah: "Sarah", olivia: "Olivia",
};

/** Met = talked in person (tally.firstMet), an explicit met_<id> flag, or a
 * legacy save that already recorded a gift to her. Phone-only contact and
 * affinity alone do not count (story-batch5 A7 / bug-406 dedupe). */
const MET_FLAGS: Record<CharacterId, readonly string[]> = {
  // Bug441/442: six Act II in-person done flags count for legacy saves
  // without a tally (amber_lookbook/amber_failed, jess_door, sarah_flyers,
  // riley_home, lily_bench). Olivia's scene 67 is a phone call
  // (olivia_criticism_done) and never counts; affinity alone never counts.
  riley: ["riley_date_done", "riley_honest", "riley_bit", "riley_home_done"],
  amber: ["amber_date_done", "amber_lookbook_done", "amber_failed_done"],
  lily: ["lily_date_done", "lily_bench_done"],
  anya: ["anya_room_done", "anya_met"],
  jess: ["jess_room_done", "jess_met", "jess_door_done"],
  sarah: ["sarah_room_done", "sarah_met", "sarah_flyers_done"],
  olivia: ["olivia_room_done", "olivia_met"],
};
/** Bug441: owned scenes that are NOT an in-person meeting — Scene 48 is
 * Alex alone at Sarah's speech, Scene 67 is Olivia's phone call. Scenes
 * 61 (Jess), 75 (Lily) and 78 (Amber) are in person and still count. */
const NOT_MET_SCENES = new Set([48, 67]);
export function hasMetWoman(
  save: Partial<Pick<Save, "tally" | "flags" | "ranks">>,
  who: CharacterId,
): boolean {
  const f = save.flags ?? {};
  if ((save.ranks?.[who] ?? 0) > 0) return true;
  if (save.tally?.firstMet?.includes(who) || f[`met_${who}`] || f[`gift_given_${who}`]) return true;
  if (MET_FLAGS[who].some((k) => f[k])) return true;
  // Numbered scene she owns completed (bug421: Scene 78 Amber in person).
  return Object.entries(SCENE_WHO).some(([n, owners]) => !NOT_MET_SCENES.has(Number(n)) && owners.includes(who) &&
    Object.keys(f).some((k) => f[k] && k.endsWith(`_s${String(n).padStart(3, "0")}_done`)));
}

export function canGiveGift(
  save: Pick<Save, "day" | "money" | "giftLastDay"> & Partial<Pick<Save, "tally" | "flags" | "ranks">>,
  who: CharacterId,
  giftId: string,
): GiftVerdict {
  if (!GIFT_WOMEN.includes(who)) return { ok: false, reason: "That woman is not in the catalogue." };
  const gift = giftById(giftId);
  if (!gift) return { ok: false, reason: "That gift is not in the catalogue." };
  if (!hasMetWoman(save, who))
    return { ok: false, reason: `Meet ${GIFT_NAMES[who]} first before giving a gift.` };
  const nextDay = giftNextDay(save, who);
  if (nextDay != null && save.day < nextDay)
    return { ok: false, reason: `One gift per ${GIFT_COOLDOWN_DAYS} days — next one on day ${nextDay}.`, nextDay };
  if (save.money < gift.price)
    return { ok: false, reason: `Not enough money: ${gift.name} costs $${gift.price}, Alex has $${save.money}.` };
  return { ok: true, reason: "ok" };
}

/**
 * Buy + give in one step (no inventory): money -= price, affinity +5
 * (clamped to the -500..+500 band), giftLastDay[who] = today.
 * Refusals return the save unchanged.
 */
export function giveGift(save: Save, who: CharacterId, giftId: string): { save: Save; ok: boolean; reason: string } {
  const verdict = canGiveGift(save, who, giftId);
  if (!verdict.ok) return { save, ok: false, reason: verdict.reason };
  const gift = giftById(giftId)!;
  const affinity = {
    ...save.affinity,
    [who]: Math.max(-500, Math.min(500, (save.affinity[who] ?? 0) + GIFT_AFFINITY)),
  };
  return {
    ok: true,
    reason: `${gift.name} given.`,
    save: {
      ...save,
      money: save.money - gift.price,
      affinity,
      giftLastDay: { ...(save.giftLastDay ?? {}), [who]: save.day },
      flags: { ...save.flags, [`gift_given_${who}`]: true },
    },
  };
}

/** Normalize-safe read of the cooldown record (old/corrupt saves -> {}). */
export function normalizeGiftLastDay(raw: unknown): Partial<Record<CharacterId, number>> {
  if (!raw || typeof raw !== "object") return {};
  const women = GIFT_WOMEN;
  const out: Partial<Record<CharacterId, number>> = {};
  for (const w of women) {
    const v = (raw as Record<string, unknown>)[w];
    if (typeof v === "number" && Number.isFinite(v) && v >= 0) out[w] = Math.floor(v);
  }
  return out;
}
