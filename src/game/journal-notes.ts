/**
 * Tasks 161-162: Journal Notes + Bonds "What happened" for the newly wired
 * Act II scenes (39-77) and the home gates (83 Amber, 93 Sarah, 134 Lily,
 * 166 Jess).
 *
 * Spoiler-safe by construction: a note exists only once the save proves the
 * scene was reached and resolved (done / skipped / missed / turned away).
 * Nothing is listed for unreached scenes — no locked placeholders, no titles
 * ahead of time. Note text is derived from the canonical scene title
 * (scenes.gen.ts) plus the resolution the save actually recorded; no new
 * story prose is invented here, and a skipped/missed/turned-away note says
 * only that, never what the scene would have shown.
 *
 * Derived at read time from flags (not written into save.journal), so old
 * saves that already finished these scenes get their notes too. The Hold-on
 * journal wipe (endings.ts, ALEXA_CHOICE_HOLD) suppresses derived notes up
 * to scene 255 as well, so a wiped journal stays wiped; Act X notes after
 * the wipe still show (story-batch6 task 565).
 */
import { sceneRow } from "./scenes";
import type { CharacterId, JournalEntry, Save } from "./types";

export type SceneResolution = "done" | "skipped" | "missed" | "turnaway";

export type SceneNote = JournalEntry & {
  scene: number;
  resolution: SceneResolution;
  /** Women this scene belongs to in Bonds (empty = no bond history line). */
  who: CharacterId[];
};

/** Existing (pre-chain) Act II nodes, mirroring logic.ts ACT2_EXISTING. */
const EXISTING_NODE: Record<number, string> = {
  50: "amber_lookbook",
  52: "anya_room",
  57: "amber_failed",
  60: "jess_door",
  64: "sarah_flyers",
  65: "riley_home",
  66: "lily_bench",
  67: "olivia_criticism",
};

/** Home gates (tasks 146-149): node is `<who>_home`, turn-away is permanent. */
const HOME_GATE: Record<number, CharacterId> = {
  83: "amber",
  93: "sarah",
  134: "lily",
  166: "jess",
};

/**
 * Bonds ownership per scene: the woman the scene is with/about as an
 * interaction (dialogue.gen focus/popup target, scene title). Travel/aftermath
 * scenes with no interaction (51 bus to Anya's, 54 bus home, 58/59 fallout)
 * deliberately have no owner; 61 (after Jess leaves) and 75 (Lily appears)
 * do, because she is the event being recorded.
 */
export const SCENE_WHO: Record<number, CharacterId[]> = {
  48: ["sarah"],
  50: ["amber"],
  52: ["anya"],
  53: ["anya"],
  57: ["amber"],
  60: ["jess"],
  61: ["jess"],
  64: ["sarah"],
  65: ["riley"],
  66: ["lily"],
  67: ["olivia"],
  75: ["lily"],
  78: ["amber"], 79: ["sarah"], 80: ["jess"], 84: ["sarah"], 85: ["anya"],
  87: ["riley"], 88: ["amber"], 89: ["lily"], 90: ["lily"], 91: ["jess"], 92: ["jess"], 94: ["sarah"],
  95: ["olivia"], 96: ["olivia"], 98: ["amber"], 99: ["riley"], 100: ["lily"],
  // Act V focus (241-260); Act IV dream scenes have no bond owner.
  120: ["anya"], 121: ["anya"], 122: ["anya"], 123: ["olivia"], 124: ["olivia"],
  125: ["olivia"], 126: ["olivia"], 127: ["olivia"], 130: ["amber"], 131: ["amber"], // 127 rc51 split
  132: ["lily"], 133: ["lily"], 135: ["lily"],
  // Act V remainder / VI / VII focus (GM 261-280); nightmare forms belong to
  // their woman, 139/148/174/176/177/178 have no single bond owner.
  136: ["lily"], 137: ["lily"], 138: ["lily"], 140: ["lily"], 141: ["olivia"],
  142: ["olivia"], 143: ["lily"], 144: ["lily"], 145: ["amber"], 146: ["riley"],
  147: ["riley"], 149: ["riley"], 150: ["riley"], 151: ["riley"], 152: ["riley"], 153: ["riley"], 154: ["riley"], // 151/154 rc51 split
  155: ["riley"], 156: ["amber"], 157: ["riley"], 158: ["anya"], 159: ["anya"],
  160: ["anya"], 161: ["anya"], 162: ["anya"], 163: ["anya"], 164: ["anya"], // 161/163/164 rc51 split
  165: ["jess"], 167: ["jess"], 168: ["jess"], 169: ["jess"], 170: ["jess"], 171: ["jess"], 172: ["jess"], // 171/172 rc51 split
  173: ["sarah"], 175: ["sarah"], 180: ["riley"], 181: ["anya"], 182: ["amber"],
  183: ["amber"], 184: ["lily"], 185: ["jess"], 186: ["jess"], 187: ["sarah"], 188: ["sarah"], 189: ["olivia"], 190: ["olivia"], // 183/186/188/190 rc51 split
  // Act VIII focus (GM 281-300); 191/200/207/212/213 have no bond owner.
  192: ["jess"], 193: ["riley"], 194: ["riley"], 195: ["sarah"], 196: ["sarah"],
  197: ["olivia"], 198: ["olivia"], 199: ["olivia"], 201: ["amber"], 202: ["amber"],
  203: ["riley"], 204: ["amber", "riley"], 205: ["olivia"], 206: ["olivia"], 208: ["anya"], 209: ["anya"], // BT349 co-owners; 209 rc51 split
  210: ["riley", "anya"], 211: ["riley", "anya", "amber"], 214: ["lily"], 215: ["lily"], 216: ["lily"], // BT349
};

export const JOURNAL_NOTE_SCENES: readonly number[] = [...new Set([
  ...Array.from({ length: 77 - 39 + 1 }, (_, i) => 39 + i),
  // Act III 78-100 (tasks 237-238); 89/90 wired batch7 509-511.
  ...Array.from({ length: 100 - 78 + 1 }, (_, i) => 78 + i),
  // Act IV 101-119 + Act V 120-135 (GM 241-260; 134 home gate via HOME_GATE).
  // rc51 GAP-25 split: every scene has its own node/flag.
  ...Array.from({ length: 135 - 101 + 1 }, (_, i) => 101 + i),
  // Act V 136-164 + Act VI 165-172 + Act VII 173-190 (GM 261-280);
  // 166 home gate via HOME_GATE.
  ...Array.from({ length: 190 - 136 + 1 }, (_, i) => 136 + i)
    .filter((n) => n !== 166),
  // Act VIII 191-216 (GM 281-300); 208/209 split rc51.
  ...Array.from({ length: 216 - 191 + 1 }, (_, i) => 191 + i),
  // BT348: Acts IX-X 217-293 (255 resolves done or skipped/Hold On).
  ...Array.from({ length: 293 - 217 + 1 }, (_, i) => 217 + i),
  ...Object.keys(HOME_GATE).map(Number),
])];

const NAME: Record<CharacterId, string> = {
  riley: "Riley",
  amber: "Amber",
  lily: "Lily",
  anya: "Anya",
  jess: "Jess",
  sarah: "Sarah",
  olivia: "Olivia",
};

export function characterIdForName(name: string): CharacterId | null {
  const hit = (Object.entries(NAME) as [CharacterId, string][]).find(([, n]) => n === name);
  return hit ? hit[0] : null;
}

/** How the save resolved scene `n`, or null if it has not been reached/resolved. */
export function sceneResolution(save: Save, n: number): SceneResolution | null {
  const f = save.flags ?? {};
  // Bug525 + pre-541: a scene stamped done on a legacy past-it save was
  // never played; no Finished-with-title note (normalizeSave sets
  // *_legacy_skip for 89/90/91/92/95-101/103).
  if (n === 93 && f.sarah_home_legacy_skip && !f.sarah_home_turnaway) return null;
  if (n >= 78) {
    const legacyBase = `${n >= 256 ? "act10" : n >= 217 ? "act9" : n >= 191 ? "act8" : n >= 173 ? "act7" : n >= 165 ? "act6" : n >= 120 ? "act5" : n >= 101 ? "act4" : "act3"}_s${String(n).padStart(3, "0")}`;
    if (f[`${legacyBase}_legacy_skip`]) return null;
  }
  const home = HOME_GATE[n];
  if (home) {
    // applyGateTurnAwayPermanent sets <who>_home_done too; turn-away wins.
    if (f[`${home}_home_turnaway`]) return "turnaway";
    if (f[`${home}_home_done`]) return "done";
    if (f[`${home}_home_missed`]) return "missed";
    return null;
  }
  if (n === 42) return f.mirror_dead ? "done" : null; // mirror_gate fight
  const existing = EXISTING_NODE[n];
  if (existing) {
    // Anya 52 / Riley 65 are home gates too: a turn-away also sets _done.
    const who = SCENE_WHO[n]?.[0];
    if (who && f[`${who}_home_turnaway`] && (n === 52 || n === 65)) return "turnaway";
    if (f[`${existing}_done`]) return "done";
    if (f[`${existing}_missed`]) return "missed";
    return null;
  }
  // Pre-321 A2-A4: Act VIII gate turn-aways also set the scene done flag;
  // the turn-away resolution wins (spoiler-safe title handling below).
  const gateTurnaway: Record<number, string> = {
    192: "jess_repair_turnaway", 193: "riley_repair_turnaway",
    195: "sarah_repair_turnaway", 197: "olivia_repair_turnaway",
    201: "amber_repair_turnaway", 205: "olivia_home_turnaway",
    208: "anya_repair_turnaway", 214: "lily_repair_turnaway",
  };
  if (gateTurnaway[n] && f[gateTurnaway[n]]) return "turnaway";
  const base = `${n >= 256 ? "act10" : n >= 217 ? "act9" : n >= 191 ? "act8" : n >= 173 ? "act7" : n >= 165 ? "act6" : n >= 120 ? "act5" : n >= 101 ? "act4" : n >= 78 ? "act3" : "act2"}_s${String(n).padStart(3, "0")}`;
  if (f[`${base}_done`]) return "done";
  if (f[`${base}_skipped`]) return "skipped";
  if (f[`${base}_missed`]) return "missed";
  return null;
}

const RESOLUTION_BODY: Record<SceneResolution, (title: string, who: CharacterId[]) => string> = {
  done: (title) => `Finished: ${title}.`,
  skipped: () => "Skipped. Whatever it held, Alex let it pass.",
  missed: () => "Missed. The moment went by without Alex.",
  turnaway: (_title, who) =>
    who.length
      ? `${NAME[who[0]]} turned Alex away at the door. That door stays closed.`
      : "Turned away at the door. That door stays closed.",
};

/** One spoiler-safe note per reached scene in scope, newest scene first. */
export function sceneNotes(save: Save): SceneNote[] {
  const out: SceneNote[] = [];
  for (const n of JOURNAL_NOTE_SCENES) {
    const resolution = sceneResolution(save, n);
    if (!resolution) continue;
    const row = sceneRow(n);
    if (!row) continue;
    const who = HOME_GATE[n] ? [HOME_GATE[n]] : (SCENE_WHO[n] ?? []);
    out.push({
      id: `scene-note-${n}`,
      scene: n,
      resolution,
      who,
      // Spoiler-safe: only a finished scene earns its canonical title. A
      // skipped/missed/turned-away note is just the scene number + outcome,
      // so e.g. a missed home gate never leaks its scene-list title.
      title: resolution === "done" ? `Scene ${n} — ${row.title}` : `Scene ${n}`,
      body: RESOLUTION_BODY[resolution](row.title, who),
    });
  }
  return out.sort((a, b) => b.scene - a.scene);
}

/**
 * Journal Notes list (task 161): derived scene notes merged ahead of the
 * stored journal (newest scene first; stored entries keep their own order),
 * de-duplicated by id. The Hold-on wipe clears save.journal and sets
 * ALEXA_CHOICE=hold (endings.ts); derived notes up to the wipe (scene 255,
 * skipped by Hold On) stay suppressed so the wiped journal stays wiped,
 * while Act X scenes 256-293 played after the wipe still earn notes
 * (story-batch6 task 565).
 */
export function journalEntries(save: Save): JournalEntry[] {
  const stored = save.journal ?? [];
  const derived = sceneNotes(save)
    .filter((j) => !save.flags?.ALEXA_CHOICE_HOLD || j.scene >= 256);
  const seen = new Set(derived.map((j) => j.id));
  return [...derived, ...stored.filter((j) => !seen.has(j.id))];
}

/**
 * Bonds "What happened" lines (task 162) for one woman from the same reached
 * scenes, newest first. Format matches bonds.ts history lines.
 */
export function sceneBondHistory(save: Save, who: CharacterId): string[] {
  if (save.flags?.ALEXA_CHOICE_HOLD) return [];
  return sceneNotes(save)
    .filter((j) => j.who.includes(who))
    .map((j) => `${j.title} — ${j.body}`);
}
