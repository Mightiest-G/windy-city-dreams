// Story packs anya_pre52_v3_3 + riley_pre65_v3 + diner_mall_v3 (docs/story-packs/).
// Decisions settled Dec 19 2026: old-save turnaway global, deadlines as below.
export const ANYA_PRE52 = [
  { node: "anya_gig", scene: 4, finishBy: 5, mandatory: true },
  { node: "anya_lake", scene: 9, finishBy: 12, mandatory: false, gate: 0 },
  { node: "anya_art", scene: 14, finishBy: 18, mandatory: false },
  { node: "anya_sound", scene: 20, finishBy: 25, mandatory: false },
  { node: "anya_mic", scene: 29, finishBy: 37, mandatory: false },
] as const;
export const ANYA_HOME_SCENE = 52, ANYA_HOME_GATE = 20;
export const ANYA_OLD_SAVE_POLICY = "turnaway" as const;
export const RILEY_PRE65 = [
  { node: "riley_date", scene: 2, mandatory: true },
  { node: "riley_wings", scene: 6, finishBy: 7, mandatory: false, gate: 0 },
  { node: "riley_rooftop", scene: 11, finishBy: 13, mandatory: false },
  { node: "riley_wrigley", scene: 16, finishBy: 19, mandatory: false },
  { node: "riley_vip", scene: 23, finishBy: 27, mandatory: false },
  { node: "riley_helipad", scene: 31, mandatory: true },
  { node: "riley_heli", scene: 32, mandatory: true },
  { node: "riley_landing", scene: 33, mandatory: true },
  { node: "riley_car", scene: 34, mandatory: false },
] as const;
export const RILEY_HOME_SCENE = 65, RILEY_HOME_GATE = 20;
export const RILEY_OLD_SAVE_POLICY = "turnaway" as const;
export const RILEY_LEGACY_REMOVED = ["riley_2_true", "riley_2_bit", "riley_2_bail", "riley_return"] as const; // riley_later kept
type Flags = Record<string, unknown>;
const resolved = (f: Flags, n: string) => !!(f[n + "_done"] || f[n + "_missed"]);
export const anyaStepResolved = (f: Flags, i: number) => resolved(f, ANYA_PRE52[i].node);
export const anyaInviteOpen = (f: Flags) => ANYA_PRE52.every((s) => resolved(f, s.node));
export const rileyInviteOpen = (f: Flags) => RILEY_PRE65.every((s) => resolved(f, s.node));
export const gateTurnAway = (affinity: number, gate: number) => affinity < gate; // old saves not grandfathered
export const expiredOnSleep = (day: number, finishBy?: number, mandatory?: boolean) =>
  !mandatory && finishBy != null && day > finishBy;
// Diner-mall v3: parks OFF, WCD-2780 held, GLBs on R2 nested models/{diner,storefronts,parks}/
export const PARKS_SAMPLE_ON = false;
export const HOTDOG_2780_SLOT = { id: "WCD-2780", url: null as string | null, sha256: null as string | null };
export const DINER_MALL = {
  diner: { id: "WCD-2774", block: [-1, -1], front: [-43.56, -55.44], yaw: Math.PI, hood: "north-7" },
  mall: { id: "WCD-2776", block: [3, 3], front: [130.68, 118.8], yaw: Math.PI },
  sixCorners: { id: "WCD-2777", at: [-118.5, -297] },
  catalogue: { diner: 19, storefronts: 39, parks: 25 }, // 83 GLBs, R2 verified
} as const;
// Sky/WAV gap: sky_equi_fiend.jpg + fiend WAVs exist nowhere; placeholder generated
// needs wiring once exact code references are confirmed (no repo code requests them).
export const SKY_PLACEHOLDER = "models/art/sky_equi_fiend.jpg";
