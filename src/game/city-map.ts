/** City map data (tasks 41-45, city-map.md): zooms, locks, pins, fog, travel. */
import { DISTRICTS } from "./content";
import { HOODS, NINE, taxiFare, type DistrictId, type Hood } from "./neighborhoods";
import type { Save } from "./types";

export type MapZoom = 0 | 1 | 2;
export const HOME_STATIONS = ["Sox-35th", "35th-Bronzeville-IIT"] as const;
export const BUS_FARE = 3;

export function districtLock(id: DistrictId, save: Save): { locked: boolean; reason: string } {
  const d = DISTRICTS.find((x) => x.id === id);
  if (!d) return { locked: false, reason: "" };
  const open = d.open(save);
  return { locked: !open, reason: open ? "" : d.closed };
}
export type MapPin = { hoodId: string; icon: string; label: string };
export function districtPins(id: DistrictId): MapPin[] {
  const pins: MapPin[] = [];
  for (const h of HOODS.filter((x) => x.district === id)) {
    if (h.home) pins.push({ hoodId: h.id, icon: "⌂", label: `${h.name} · parents' bungalow` });
    else if (h.who) pins.push({ hoodId: h.id, icon: "★", label: `${h.name} · her block` });
    else if (h.event) pins.push({ hoodId: h.id, icon: "◆", label: `${h.name} · event` });
    else if (h.kind === "unique") pins.push({ hoodId: h.id, icon: "●", label: h.name });
  }
  if (id === "south") for (const st of HOME_STATIONS) pins.push({ hoodId: "south-0", icon: "🚆", label: `${st} station` });
  return pins;
}
/** Fog (task 43): Day 1 Bronzeville only; walked collectors clear their hood. */
export function walkedSet(save: Save): Set<string> {
  return new Set(save.walkedCollectors?.length ? save.walkedCollectors : ["south-0"]);
}
export const isFogged = (save: Save, hoodId: string) => !walkedSet(save).has(hoodId);
export function withWalked(save: Save, hoodId: string): Save {
  const set = walkedSet(save);
  if (set.has(hoodId)) return save;
  return { ...save, walkedCollectors: [...set, hoodId] };
}
export type TravelOption = { how: "walk" | "ride" | "bus" | "taxi"; label: string; cost: number; disabled: boolean; station?: string };
export function travelOptions(save: Save, hood: Hood, origin: { x: number; z: number }): TravelOption[] {
  const fare = taxiFare(origin.x, origin.z, hood);
  const opts: TravelOption[] = [{ how: "walk", label: "Walk · free", cost: 0, disabled: false }];
  if (hood.district === "south") {
    for (const st of HOME_STATIONS) opts.push({ how: "ride", label: `L · ${st} · free`, cost: 0, disabled: false, station: st });
  } else opts.push({ how: "ride", label: "L · free", cost: 0, disabled: false });
  opts.push({ how: "bus", label: `Bus $${BUS_FARE}`, cost: BUS_FARE, disabled: save.money < BUS_FARE });
  opts.push({ how: "taxi", label: `Taxi $${fare}`, cost: fare, disabled: save.money < fare });
  return opts;
}
export const districtCard = (id: DistrictId) => NINE.find((d) => d.id === id)!;
/** Zoom step helper: Back/Esc returns one step (city-map §3). */
export const zoomBack = (z: MapZoom): MapZoom => (z === 2 ? 1 : 0);
