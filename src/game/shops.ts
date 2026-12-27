// Dreamage gear shop (Bug465, was task 440): the full GEAR catalogue
// priced in Dreamage (save.dreamCoins), plus a pure buyGear. NOT wired
// into the world yet — the in-dream stall (content.ts shopLine / dream.ts
// SHOP) keeps its existing subset until a later task swaps it over.
// Buying puts the piece in the bag (equip stays store.ts equip()); a
// piece already owned (worn in its slot or sitting in the bag) and a
// short wallet both refuse without mutating the save.
import { CURRENCY, GEAR, gearById, type GearDef } from "./dream";
import type { Save } from "./types";

export type ShopGear = {
  id: string;
  name: string;
  slot: GearDef["slot"];
  /** Dreamage price (GEAR price, unscaled). */
  price: number;
  blurb: string;
};

/** Every GEAR piece, catalogue order, priced in Dreamage. */
export const DREAMAGE_SHOP: readonly ShopGear[] = GEAR.map((g) => ({
  id: g.id,
  name: g.name,
  slot: g.slot,
  price: g.price,
  blurb: g.blurb,
}));

export function shopGearById(id: string): ShopGear | undefined {
  return DREAMAGE_SHOP.find((g) => g.id === id);
}

/** Owned = worn in its slot or already in the bag. */
export function ownsGear(save: Pick<Save, "gear" | "bag">, id: string): boolean {
  const def = gearById(id);
  if (!def) return false;
  if (save.gear?.[def.slot] === id) return true;
  return (save.bag ?? []).some((row) => Boolean(row) && row.id === id && row.qty > 0);
}

export type BuyGearResult = { save: Save; ok: boolean; reason: string };

/**
 * Buy one gear piece with Dreamage: dreamCoins -= price, piece added
 * to the bag. Refuses (save returned unchanged) on unknown id,
 * already-owned piece, or a wallet short of the price.
 */
export function buyGear(save: Save, id: string): BuyGearResult {
  const item = shopGearById(id);
  if (!item) return { save, ok: false, reason: "That gear is not in the catalogue." };
  if (ownsGear(save, id))
    return { save, ok: false, reason: `Alex already owns the ${item.name}.` };
  const coins = save.dreamCoins ?? 0;
  if (typeof coins !== "number" || !Number.isFinite(coins))
    return { save, ok: false, reason: `Not enough ${CURRENCY}: ${item.name} costs ${item.price}.` };
  if (coins < item.price)
    return {
      save,
      ok: false,
      reason: `Not enough ${CURRENCY}: ${item.name} costs ${item.price}, Alex has ${coins}.`,
    };
  const bag = (save.bag ?? []).filter((row) => Boolean(row) && typeof row.id === "string").map((row) => ({ ...row }));
  const row = bag.find((r) => r.id === id);
  if (row) row.qty += 1;
  else bag.push({ id, qty: 1 });
  return {
    ok: true,
    reason: `${item.name} bought for ${item.price} ${CURRENCY}.`,
    save: { ...save, dreamCoins: coins - item.price, bag },
  };
}

/**
 * Bug539 / GM543-544 (deduped): pure sell/equip helpers beside buyGear.
 * UNWIRED — no HUD/world caller; the store equip() keeps its behavior.
 * Selling an owned, unequipped piece returns its catalogue Dreamage
 * price (no profit loop vs buyGear) and removes one from the bag.
 * Missing/unknown/equipped pieces and a non-finite wallet refuse
 * without mutating the save.
 */
export function sellGear(save: Save, id: string): BuyGearResult {
  const item = shopGearById(id);
  if (!item) return { save, ok: false, reason: "That gear is not in the catalogue." };
  if (save.gear?.[item.slot] === id)
    return { save, ok: false, reason: `${item.name} is equipped; unequip it first.` };
  const coins = save.dreamCoins ?? 0;
  if (typeof coins !== "number" || !Number.isFinite(coins))
    return { save, ok: false, reason: `Wallet is not a number; ${item.name} was not sold.` };
  const bag = (save.bag ?? []).filter((row) => Boolean(row) && typeof row.id === "string").map((row) => ({ ...row }));
  const row = bag.find((r) => r.id === id && r.qty > 0);
  if (!row) return { save, ok: false, reason: `Alex does not own the ${item.name}.` };
  row.qty -= 1;
  return {
    ok: true,
    reason: `${item.name} sold for ${item.price} ${CURRENCY}.`,
    save: { ...save, dreamCoins: coins + item.price, bag: bag.filter((r) => r.qty > 0) },
  };
}

/**
 * Equip one bag piece into its own slot (explicit `slot` must match the
 * catalogue slot). Duplicate equip, unknown id, wrong slot, and a piece
 * not in the bag refuse without mutating. A replaced piece returns to
 * the bag. Unequip is unequipGear below.
 */
export function equipGear(save: Save, id: string, slot?: ShopGear["slot"]): BuyGearResult {
  const item = shopGearById(id);
  if (!item) return { save, ok: false, reason: "That gear is not in the catalogue." };
  if (slot && slot !== item.slot)
    return { save, ok: false, reason: `${item.name} goes in the ${item.slot} slot, not ${slot}.` };
  const gear = { ...(save.gear ?? {}) } as Save["gear"];
  if (gear[item.slot] === id)
    return { save, ok: false, reason: `${item.name} is already equipped.` };
  const bag = (save.bag ?? []).filter((row) => Boolean(row) && typeof row.id === "string").map((row) => ({ ...row }));
  const row = bag.find((r) => r.id === id && r.qty > 0);
  if (!row) return { save, ok: false, reason: `Alex does not own the ${item.name}.` };
  row.qty -= 1;
  const prev = gear[item.slot];
  gear[item.slot] = id;
  if (prev) {
    const back = bag.find((r) => r.id === prev);
    if (back) back.qty += 1;
    else bag.push({ id: prev, qty: 1 });
  }
  return {
    ok: true,
    reason: `${item.name} equipped.`,
    save: { ...save, gear, bag: bag.filter((r) => r.qty > 0) },
  };
}

/** Unequip a worn piece, returning it to the bag. Refuses otherwise. */
export function unequipGear(save: Save, id: string): BuyGearResult {
  const item = shopGearById(id);
  if (!item) return { save, ok: false, reason: "That gear is not in the catalogue." };
  const gear = { ...(save.gear ?? {}) } as Save["gear"];
  if (gear[item.slot] !== id)
    return { save, ok: false, reason: `${item.name} is not equipped.` };
  gear[item.slot] = null;
  const bag = (save.bag ?? []).filter((row) => Boolean(row) && typeof row.id === "string").map((row) => ({ ...row }));
  const back = bag.find((r) => r.id === id);
  if (back) back.qty += 1;
  else bag.push({ id, qty: 1 });
  return {
    ok: true,
    reason: `${item.name} unequipped.`,
    save: { ...save, gear, bag: bag.filter((r) => r.qty > 0) },
  };
}
