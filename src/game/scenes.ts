// The 293-scene table (WCD_Scene_List_293.txt, user decision Oct 18, 2026: new scene 192 "Street — Jess's call:
// cleared", old 192-292 move up by 1) with Story Editor's mandatory / skippable split (GDD §7.2(e)).
// Data: scenes.gen.ts (scripts/gen-scene-table.mjs). Grok's build has no scene numbers; GROK_SCENES ties the
// Grok dialogue nodes that are a numbered story scene to their number.
import { SCENES } from "./scenes.gen";

export { SCENES };

/** Dialogue v2's seven response flavors (WCD_Dialogue_Spec.md; GDD §4.1). */
export type FlavorId = "flirt" | "sigma" | "direct" | "deflect" | "witty" | "aggressive" | "empathetic";

export type SceneRow = {
  n: number;
  /** Act 1-10. */
  act: number;
  title: string;
  /** Mandatory scenes always happen (the time-skip stops before each); skippable ones can be missed. */
  mandatory: boolean;
  /** Skip table flag: a date or a promised meeting (no-show rule), or neither. */
  attend: "date" | "promised" | null;
  /** Number in the old 292 list; null for the new scene 192. */
  s292: number | null;
};

export const SCENE_COUNT = 293;

/** Act ranges (WCD_Scene_List_293.txt header). */
export const ACT_RANGES: readonly [number, number][] = [
  [1, 37],
  [38, 77],
  [78, 100],
  [101, 119],
  [120, 164],
  [165, 172],
  [173, 190],
  [191, 216],
  [217, 255],
  [256, 293],
];

export function sceneRow(n: number): SceneRow | undefined {
  return SCENES[n - 1]?.n === n ? SCENES[n - 1] : SCENES.find((s) => s.n === n);
}

export const MANDATORY_SCENES: readonly number[] = SCENES.filter((s) => s.mandatory).map((s) => s.n);
export const SKIPPABLE_SCENES: readonly number[] = SCENES.filter((s) => !s.mandatory).map((s) => s.n);
/** Act (1-10) of scene n is SCENE_ACT[n - 1]. */
export const SCENE_ACT: readonly number[] = SCENES.map((s) => s.act);

export function isMandatory(n: number): boolean {
  return Boolean(sceneRow(n)?.mandatory);
}

export function isSkippable(n: number): boolean {
  const row = sceneRow(n);
  return Boolean(row && !row.mandatory);
}

export function actOf(n: number): number {
  return sceneRow(n)?.act ?? 1;
}

/** 292-list number -> 293-list number (scenes >= 192 move up by 1). */
export function from292(n: number): number {
  return n >= 192 ? n + 1 : n;
}

/**
 * Grok dialogue nodes that are a numbered story scene. Story Editor ruling, Oct 18, 2026
 * (story-health/wcd-grok-port-story-mapping.md §C); confidence per row. The dates (riley_date = 2, lily_date = 3,
 * amber_date = 7) are the approved local build's mapping. Every other Grok node is unnumbered (no match): drawer, mom,
 * neighbor, paper, clerk, bed_*, sleep_gate, alexa_again, moth_gate, factory_quiet, mom_after, the *_return / *_later
 * nodes and olivia_room.
 */
export const GROK_SCENES: Readonly<Record<string, number>> = {
  computer: 1, // high
  computer_back: 1, // medium: repeat of the basement / app beat
  riley_date: 2,
  riley_after: 2, // medium: tail of the date
  lily_date: 3,
  lily_after: 3, // medium
  jess_room: 5, // medium-high: dawn track
  amber_date: 7,
  amber_after: 7, // medium
  sarah_room: 10, // medium: off-duty corner vs the community meeting
  alexa_intro: 38, // medium-high: Alexa first speaks at the crossroads
  // GM batch 3, tasks 116-140: verbatim Act II chains (act2.gen.ts). 43/44/45 identification
  // pending confirmation. Chain variants act2_s039_2 etc. resolve via the _<digits> rule;
  // scene 53 wheel outcome nodes are listed explicitly. Existing scenes 50, 52, 57, 60,
  // 64-67 keep their own nodes below (amber_lookbook, anya_room, amber_failed, jess_door,
  // sarah_flyers, riley_home, lily_bench, olivia_criticism) and are gaps in the chain.
  act2_s039: 39, act2_s040: 40, act2_s041: 41, act2_s043: 43, act2_s044: 44,
  act2_s045: 45, act2_s046: 46, act2_s047: 47, act2_s048: 48, act2_s049: 49, act2_s051: 51,
  act2_s053: 53, act2_s054: 54, act2_s055: 55, act2_s056: 56, act2_s058: 58, act2_s059: 59,
  act2_s061: 61, act2_s062: 62, act2_s063: 63, act2_s068: 68, act2_s069: 69, act2_s070: 70,
  act2_s071: 71, act2_s072: 72, act2_s073: 73, act2_s074: 74, act2_s075: 75, act2_s076: 76, act2_s077: 77,
  act3_s078: 78, act3_s079: 79, act3_s080: 80, act3_s081: 81, act3_s082: 82, act3_s084: 84,
  act3_s085: 85, act3_s086: 86, act3_s087: 87, act3_s088: 88, act3_s089: 89, act3_s090: 90, act3_s091: 91, act3_s092: 92,
  act3_s094: 94, act3_s095: 95, act3_s096: 96, act3_s097: 97, act3_s098: 98, act3_s099: 99, act3_s100: 100, // 89/90 wired batch7 509-511 (approved split ~L3752)
  // rc51 GAP-25 split: every formerly collapsed-chain scene (102, 104,
  // 106-109, 111, 112, 117-119, 127, 151, 154, 161, 163, 164, 171, 172,
  // 179, 183, 186, 188, 190, 209) has its own node at the approved
  // approximate split; no GAP scenes remain.
  act4_s101: 101, act4_s102: 102, act4_s103: 103, act4_s104: 104, act4_s105: 105, act4_s106: 106, act4_s107: 107, act4_s108: 108, act4_s109: 109, act4_s110: 110, act4_s111: 111, act4_s112: 112, act4_s113: 113, act4_s114: 114, act4_s115: 115, act4_s116: 116, act4_s117: 117, act4_s118: 118, act4_s119: 119,
  act5_s120: 120, act5_s121: 121, act5_s122: 122, act5_s123: 123, act5_s124: 124, act5_s125: 125, act5_s126: 126, act5_s127: 127, act5_s128: 128, act5_s129: 129, act5_s130: 130, act5_s131: 131, act5_s132: 132, act5_s133: 133, act5_s135: 135, // 134 lily_home gate below
  // GM 261-280: Act V 136-164, Act VI 165/167-172, Act VII 173-190; 166 is jess_home below.
  act5_s136: 136, act5_s137: 137, act5_s138: 138, act5_s139: 139, act5_s140: 140, act5_s141: 141, act5_s142: 142, act5_s143: 143,
  act5_s144: 144, act5_s145: 145, act5_s146: 146, act5_s147: 147, act5_s148: 148, act5_s149: 149, act5_s150: 150, act5_s151: 151, act5_s152: 152,
  act5_s153: 153, act5_s154: 154, act5_s155: 155, act5_s156: 156, act5_s157: 157, act5_s158: 158, act5_s159: 159, act5_s160: 160, act5_s161: 161, act5_s162: 162, act5_s163: 163, act5_s164: 164, act6_s165: 165, act6_s167: 167, act6_s168: 168, act6_s169: 169, act6_s170: 170, act6_s171: 171, act6_s172: 172,
  act7_s173: 173, act7_s174: 174, act7_s175: 175, act7_s176: 176, act7_s177: 177, act7_s178: 178, act7_s179: 179, act7_s180: 180, act7_s181: 181,
  act7_s182: 182, act7_s183: 183, act7_s184: 184, act7_s185: 185, act7_s186: 186, act7_s187: 187, act7_s188: 188, act7_s189: 189, act7_s190: 190,
  // GM 281-300: Act VIII 191-216; 208/209 split rc51, one node each.
  act8_s191: 191, act8_s192: 192, act8_s193: 193, act8_s194: 194, act8_s195: 195, act8_s196: 196,
  act8_s197: 197, act8_s198: 198, act8_s199: 199, act8_s200: 200, act8_s201: 201, act8_s202: 202,
  act8_s203: 203, act8_s204: 204, act8_s205: 205, act8_s206: 206, act8_s207: 207, act8_s208: 208,
  act8_s209: 209, act8_s210: 210, act8_s211: 211, act8_s212: 212, act8_s213: 213, act8_s214: 214, act8_s215: 215,
  act8_s216: 216,
  amber_home: 83, sarah_home: 93, lily_home: 134, jess_home: 166,
  act2_s053_flirt: 53, act2_s053_sigma: 53, act2_s053_direct: 53, act2_s053_deflect: 53,
  act2_s053_witty: 53, act2_s053_aggressive: 53, act2_s053_empathetic: 53,
  // Batch4 204: stub-scene wheel reaction nodes (60/64/67) map to their scene,
  // so Conversation Log entries carry the scene header instead of null.
  jess_door_direct: 60, jess_door_witty: 60, jess_door_flirt: 60, jess_door_aggressive: 60,
  jess_door_sigma: 60, jess_door_deflect: 60, jess_door_empathetic: 60,
  sarah_flyers_direct: 64, sarah_flyers_witty: 64, sarah_flyers_flirt: 64, sarah_flyers_aggressive: 64,
  sarah_flyers_sigma: 64, sarah_flyers_deflect: 64, sarah_flyers_empathetic: 64,
  olivia_criticism_direct: 67, olivia_criticism_witty: 67, olivia_criticism_flirt: 67,
  olivia_criticism_aggressive: 67, olivia_criticism_sigma: 67, olivia_criticism_deflect: 67,
  olivia_criticism_empathetic: 67,
  lily_bench_choc_yes: 66, lily_bench_choc_no: 66, lily_bench_wheel: 66,
  lily_bench_wheel_direct: 66, lily_bench_wheel_witty: 66, lily_bench_wheel_flirt: 66,
  lily_bench_wheel_aggressive: 66, lily_bench_wheel_sigma: 66, lily_bench_wheel_deflect: 66,
  lily_bench_wheel_empathetic: 66,
  mirror_gate: 42, // medium-high: mirror chamber, Mirror Self
  anya_gig: 4, anya_lake: 9, anya_art: 14, anya_sound: 20, anya_mic: 29, // anya_pre52_v3_3
  riley_wings: 6, riley_rooftop: 11, riley_wrigley: 16, riley_vip: 23,
  riley_helipad: 31, riley_heli: 32, riley_landing: 33, riley_car: 34, // riley_pre65_v3
  amber_dinner: 12, amber_testing: 17, amber_pressure: 28, amber_lookbook: 50, amber_failed: 57, // pack 04
  sarah_protest: 22, sarah_reform: 27, sarah_flyers: 64, // blocked-stub (audit metadata only)
  lily_romcom: 8, lily_visit: 13, lily_lockout: 18, lily_inside: 19, lily_sink: 26, lily_bench: 66, // blocked-stub; lily_chocolate extra stays unnumbered
  jess_5k: 15, jess_hills: 21, jess_bootcamp: 25, jess_hill: 36, jess_door: 60, // blocked-stub
  olivia_call: 30, olivia_criticism: 67, // 30 canon pack 01; 67 blocked-stub; olivia_room stays unnumbered
  anya_room: 52, riley_home: 65, riley_home_turnaway: 65, // medium: private performance; in Grok it is her first meeting (WCD's first is scene 4)
  // GM batch 3, tasks 163-172: Acts IX-X verbatim chains (act9-10-nodes.ts).
  // Chain variants act9_s217_2 etc. resolve via the _<digits> rule; the done
  // flags (act9_s217_done ...) drive save-slots storySceneIndex exactly.
  act9_s217: 217, act9_s218: 218, act9_s219: 219, act9_s220: 220, act9_s221: 221, act9_s222: 222,
  act9_s223: 223, act9_s224: 224, act9_s225: 225, act9_s226: 226, act9_s227: 227, act9_s228: 228,
  act9_s229: 229, act9_s230: 230, act9_s231: 231, act9_s232: 232, act9_s233: 233, act9_s234: 234,
  act9_s235: 235, act9_s236: 236, act9_s237: 237, act9_s238: 238, act9_s239: 239, act9_s240: 240,
  act9_s241: 241, act9_s242: 242, act9_s243: 243, act9_s244: 244, act9_s245: 245, act9_s246: 246,
  act9_s247: 247, act9_s248: 248, act9_s249: 249, act9_s250: 250, act9_s251: 251, act9_s252: 252,
  act9_s253: 253, act9_s254: 254, act9_s255: 255, act9_hold_on: 254, // Hold-on prose chain (2026-12-26 approval), variants act9_hold_on_1..5
  act10_s256: 256, act10_s257: 257, act10_s258: 258, act10_s259: 259, act10_s260: 260, act10_s261: 261,
  act10_s262: 262, act10_s263: 263, act10_s264: 264, act10_s265: 265, act10_s266: 266, act10_s267: 267,
  act10_s268: 268, act10_s269: 269, act10_s270: 270, act10_s271: 271, act10_s272: 272, act10_s273: 273,
  act10_s274: 274, act10_s275: 275, act10_s276: 276, act10_s277: 277, act10_s278: 278, act10_s279: 279,
  act10_s280: 280, act10_s281: 281, act10_s282: 282, act10_s283: 283, act10_s284: 284, act10_s285: 285,
  act10_s286: 286, act10_s287: 287, act10_s288: 288, act10_s289: 289, act10_s290: 290, act10_s291: 291,
  act10_s292: 292, act10_s293: 293,
};

/**
 * Grok phone beats that belong to a numbered scene (same ruling). The seven *_1 app intros are scene 1; anya_2 is
 * the invite to anya_room (scene 52, low-medium confidence). Data only: phone replies are not attendance.
 */
export const GROK_PHONE_SCENES: Readonly<Record<string, number>> = {
  riley_1: 1,
  amber_1: 1,
  lily_1: 1,
  anya_1: 1,
  jess_1: 1,
  sarah_1: 1,
  olivia_1: 1,
  anya_2: 52, // low-medium: invite to anya_room
};

export function grokScene(node: string): number | null {
  const norm = node.trim().toLowerCase().replace(/[\s-]+/g, "_");
  // Exact node, or exact node + "_<digits>" variant only (riley_date_2). No suffix/prefix
  // guessing: riley_date_after, riley_later, anya_room_late etc. are unnumbered unless
  // listed above. Phone invites/intros (anya_2, *_1) are not attendance: null.
  if (GROK_SCENES[norm] != null) return GROK_SCENES[norm];
  const m = norm.match(/^(.+)_\d+$/);
  if (m && GROK_SCENES[m[1]] != null) return GROK_SCENES[m[1]];
  return null;
}

/** Acts IX-X scene data (scenes 217-293, verbatim prose + scoring), generated from the prose doc. */
import { ACT9_10_SCENES, SCENE_286_SOFTENED, type Act910Scene } from "./act9-10.gen";
export { ACT9_10_SCENES, SCENE_286_SOFTENED };
export type { Act910Scene, Act910Status } from "./act9-10.gen";

export function act910Scene(n: number): Act910Scene | undefined {
  return ACT9_10_SCENES.find((s) => s.scene === n);
}

/** Dialogue node id a content hookup would use for an Act IX/X scene (content.ts owns the nodes). */
export function act910NodeId(n: number): string | null {
  const s = act910Scene(n);
  return s ? `act${s.act}_s${s.scene}` : null;
}

/** Linear route through Acts IX-X: 217 -> ... -> 293 -> null (the ending flow takes over). */
export function act910Next(n: number): number | null {
  return n >= 217 && n < 293 ? n + 1 : null;
}

/**
 * Scene 286 prose for this save: the softened ADAPTED line only when BOTH Olivia turn-away flags
 * (repair 197 + home 205) are set; otherwise the standard canon prose (L9989). Task 84.
 */
export function scene286Lines(flags: Record<string, boolean>): { text: string; status: string }[] {
  if (SCENE_286_SOFTENED.requiresFlags.every((f) => flags[f])) {
    return [{ text: SCENE_286_SOFTENED.text, status: SCENE_286_SOFTENED.status }];
  }
  return (act910Scene(286)?.prose ?? []).map((l) => ({ text: l.text, status: "verbatim" }));
}

/** Canon group-finale prose (scenes 288-293): the TRUE / group epilogue text. Nothing else has canon epilogue prose. */
export function finaleProse(): { scene: number; title: string; lines: string[] }[] {
  return [288, 289, 290, 291, 292, 293].map((n) => {
    const s = act910Scene(n)!;
    return { scene: n, title: s.title, lines: s.prose.map((l) => l.text) };
  });
}
