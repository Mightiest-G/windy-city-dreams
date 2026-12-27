import { CITY_LIMIT, DOORS, GRID_SCALE, WARDS, wardById } from "./city";
import { hoodCover, lotBoxes } from "./city-kits";
import { dressBoxes } from "./dress";
import { expirePackNodes, migrateAct1V42b, migrateStoryPacks, anyaInviteReady, rileyInviteReady, invitePrevResolved, getAnyaHomeMode } from "./story-packs";
import { ENEMIES, STATS, openDateLine, talkNode } from "./content";
import { dreamEnemy, emptyRun, exitBlocked, floorOf, genFloor, type GridStats } from "./dungeon";
import {
  bookFor,
  elementMod,
  emptyGear,
  gearMods,
  invested,
  levelFromXp,
  type ElementId,
  alexBase,
  alexHpMax,
  CHOCOLATE,
  hallFloors,
  chocolateDe,
  authoredCombatInt,
  chanceRoll,
  fearLandChance,
} from "./dream";
import { ZERO_RANKS, buildingOpen, questTurn, rankHint } from "./links";
import { weavingCost } from "./grid-ui";
import { HOODS, isDreamScene } from "./neighborhoods";
import { clampAffinity, freeGain, migrateAffinity } from "./affinity";
import { countDreamPhase, countNoShow, isDreamDay, normalizeTally } from "./endings";
import { COUNT_GROK_PROMISE_NOSHOWS, SAVE_VERSION, WOMEN } from "./endings.data";
import { NO_SHOW_DELTA, applyAffinity, specScene } from "./dialogue";
import { ACT_RANGES, ACT9_10_SCENES, actOf, grokScene } from "./scenes";
import { SCENE_PLACES, sceneTriggerLabel, triggerScene } from "./scene-places";
import { normalizeGiftLastDay } from "./gifts";
import type {
  CharacterId,
  CombatState,
  DreamRun,
  DungeonId,
  Effect,
  PhoneBeat,
  Pose,
  Save,
  SceneId,
  Slot,
  StatId,
} from "./types";

const ORDER: Slot[] = ["early", "morning", "afternoon", "evening", "night", "late"];

const SLOT_LABEL: Record<Slot, string> = {
  early: "Early morning",
  morning: "Morning",
  afternoon: "Afternoon",
  evening: "Evening",
  night: "Night",
  late: "Late night",
};

export function slotLabel(slot: Slot): string {
  return SLOT_LABEL[slot] ?? "Morning";
}

export function slotRange(slot: Slot): string {
  if (slot === "early") return "5:00–8:00";
  if (slot === "morning") return "8:00–12:00";
  if (slot === "afternoon") return "12:00–17:00";
  if (slot === "evening") return "17:00–21:00";
  if (slot === "night") return "21:00–00:00";
  return "00:00–5:00";
}

export function sky(slot: Slot): "dawn" | "day" | "dusk" | "night" {
  if (slot === "early") return "dawn";
  if (slot === "evening") return "dusk";
  if (slot === "night" || slot === "late") return "night";
  return "day";
}

export function isLate(slot: Slot): boolean {
  return slot === "late";
}

export function momAwake(slot: Slot): boolean {
  return slot === "morning";
}

const KNOWN_SLOTS = new Set<string>(ORDER);

const HALL_ALIAS: Record<string, DungeonId> = {
  north: "factory",
  east: "palace",
  south: "labyrinth",
  west: "nightmare",
  factory: "factory",
  palace: "palace",
  labyrinth: "labyrinth",
  nightmare: "nightmare",
};

/**
 * rc5-bal: a run saved before the 200-HP change (no hpBasis) keeps the same share of health: hp x newMax / oldMax,
 * rounded, kept in 1..newMax. oldMax is the pre-rc5 formula (no flat add). New runs record hpBasis at entry; the
 * field is only a "this run is on the 200 scale" marker.
 */
export function migrateRunHp(run: DreamRun | null, save: Save): DreamRun | null {
  if (!run) return run;
  const s = sheet(save);
  // Already on the rc5 scale (marker only: a mid-run level-up keeps the current HP, as before).
  // Task 563: a corrupt HP above the sheet max (or non-finite) still clamps
  // to the max; a valid mid-run HP returns the run unchanged.
  if (typeof run.hpBasis === "number") {
    if (typeof run.hp === "number" && Number.isFinite(run.hp) && run.hp <= s.hp) return run;
    return { ...run, hp: s.hp };
  }
  const oldMax = alexHpMax(s.phy, s.level, false);
  const hp = run.hp > 0 ? Math.min(s.hp, Math.max(1, Math.round((run.hp * s.hp) / Math.max(1, oldMax)))) : run.hp;
  return relayoutFactory({ ...run, hp, hpBasis: s.hp });
}

/**
 * rc5-bal: a pre-rc5 Dream Factory run was saved on the old layout (Mirror Selves on F1-F4, Real Alex on F5, old
 * mob ids). Its saved ids, positions and wounds no longer match the floor genFloor makes now, so it restarts its
 * floor from the entry on the same floor number (F1-F3 mobs only, F4 three Mirror Selves, F5 Real Alex alone). HP (already scaled),
 * DE, heat, the pack, stones and Dreamage are kept; floor progress (kills, cleared, loot, traps) resets. Anything a
 * thief still held on that floor is DROPPED (stolen resets to {}; it is not returned to the pack).
 */
function relayoutFactory(run: DreamRun): DreamRun {
  if (run.dungeon !== "factory") return run;
  const floor = Math.min(hallFloors("factory"), Math.max(1, run.floor));
  const map = genFloor("factory", floor, run.seed);
  return {
    ...run,
    floor,
    x: map.entry.x,
    z: map.entry.z,
    facing: 0,
    bossDown: false,
    cleared: [],
    looted: [],
    sprung: [],
    positions: {},
    kills: 0,
    wounds: {},
    scripts: {},
    charges: {},
    guards: {},
    soulUsed: false,
    foeFx: {},
    stolen: {},
    turn: "player",
    acted: false,
    turnFrom: undefined,
  };
}

function migrateRun(run: DreamRun | null | undefined): DreamRun | null {
  // Bug467: a corrupt dreamRun (string/array/number) is no run at all.
  if (!run || typeof run !== "object" || Array.isArray(run)) return null;
  const dungeon = HALL_ALIAS[run.dungeon] ?? "factory";
  const structural =
    dungeon === run.dungeon &&
    Boolean(run.positions) &&
    typeof run.kills === "number" &&
    typeof run.hp === "number" &&
    typeof run.de === "number" &&
    typeof run.dh === "number" &&
    typeof run.moves === "number" &&
    (run.turn === "player" || run.turn === "enemy") &&
    Boolean(run.scripts) &&
    Boolean(run.wounds) &&
    Array.isArray(run.log);
  // Status effects (GDD §9.4, Oct 25 2026): old saves get empty status maps.
  if (structural) return run.status && run.foeFx && run.stolen ? run : statusDefaults(run);
  return statusDefaults({
    ...run,
    dungeon,
    positions: plainRecord(run.positions) ? run.positions : {},
    kills: finiteOr(run.kills, 0),
    cleared: Array.isArray(run.cleared) ? run.cleared : [],
    looted: Array.isArray(run.looted) ? run.looted : [],
    sprung: Array.isArray(run.sprung) ? run.sprung : [],
    hp: finiteOr(run.hp, 0),
    de: finiteOr(run.de, 0),
    dh: finiteOr(run.dh, 0),
    moves: finiteOr(run.moves, 0),
    turn: run.turn === "enemy" ? "enemy" : "player",
    acted: Boolean(run.acted),
    fear: run.fear ?? 0,
    blur: run.blur ?? 0,
    guard: Boolean(run.guard),
    soulUsed: Boolean(run.soulUsed),
    scripts: plainRecord(run.scripts) ? run.scripts : {},
    charges: plainRecord(run.charges) ? run.charges : {},
    guards: plainRecord(run.guards) ? run.guards : {},
    wounds: plainRecord(run.wounds) ? run.wounds : {},
    log: Array.isArray(run.log) ? run.log : [],
  });
}

/**
 * Status effects (GDD §9.4, Oct 25 2026). A run saved before them gets empty status maps, and its old mid-fight
 * marks that the new effects replaced are cleared: Ego Shield's "shell", the Dream Weaver "revived" one-shot, the
 * Bolt Gremlin "stolen" one-shot, and the old Ally-Buff double-hit "charges". A pending rc4 "charge" wind-up (a foe
 * whose own pattern has a charge step, e.g. Cog Titan or Nightmare Rider) keeps its charge, so its doubled hit
 * still comes.
 */
function statusDefaults(run: DreamRun): DreamRun {
  if (run.status && run.foeFx && run.stolen) return run;
  const marks = Object.fromEntries(
    Object.entries(run.marks ?? {}).filter(([k]) => !k.startsWith("shell:") && k !== "revived" && k !== "stolen"),
  );
  let windUps: Record<string, boolean> = {};
  try {
    const ents = floorOf(run).ents;
    windUps = Object.fromEntries(
      Object.entries(run.charges ?? {}).filter(([id, on]) => {
        const ent = ents.find((e) => e.id === id);
        return on && ent?.enemyId ? bookFor(ent.enemyId).pattern.includes("charge") : false;
      }),
    );
  } catch {
    windUps = {};
  }
  return { ...run, marks, charges: windUps, status: run.status ?? {}, foeFx: run.foeFx ?? {}, stolen: run.stolen ?? {} };
}

/** Old saves used night as the sleep hour. Stamp the six-phase clock once. */
/**
 * WIL merged into RES as Willpower (Oct 25, 2026 11:00 AM CT). Old saves keyed points under "wil" (and a stray
 * "res" if any); fold them into "willpower" (missing = 0) and drop the old keys. Idempotent.
 */
const STAT_IDS: readonly StatId[] = ["cha", "willpower", "per", "dex", "int", "phy", "dream"];
export function migrateWillpower(points: Save["spent"] | undefined): Save["spent"] {
  // Bug467: corrupt spent/bonus (null, string, array) recovers as {}.
  if (!points || typeof points !== "object" || Array.isArray(points)) return {};
  const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);
  const raw = points as Record<string, unknown>;
  // Pre-541: only known StatIds with finite, non-negative integer points
  // survive (a string/NaN/negative/unknown key used to reach sheet()).
  const clean: Save["spent"] = {};
  for (const id of STAT_IDS) if (id in raw) clean[id] = num(raw[id]);
  if ("wil" in raw || "res" in raw)
    clean.willpower = num(raw.willpower) + num(raw.wil) + num(raw.res);
  const unchanged =
    Object.keys(raw).length === Object.keys(clean).length &&
    STAT_IDS.every((id) => !(id in raw) || raw[id] === clean[id]);
  return unchanged ? points : clean;
}

/** Bug467: plain-object check for corrupt-save recovery (null/array/primitive = corrupt). */
function plainRecord(v: unknown): v is Record<string, unknown> {
  return Boolean(v) && typeof v === "object" && !Array.isArray(v);
}
function finiteOr(v: unknown, fallback: number): number {
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}

export function normalizeSave(save: Save): Save {
  let slot: Slot = KNOWN_SLOTS.has(save.slot) ? save.slot : "morning";
  const flags = plainRecord(save.flags) ? { ...save.flags } : {};
  if (!flags.clock6) {
    if (slot === "night") slot = "late";
    flags.clock6 = true;
  }
  // Legacy padding stripped 2026-12-26 (Gabriel approval): pending
  // amber_return / lily_return / olivia_room triggers clear on load so no
  // old save reopens them; *_done history flags stay.
  delete flags.amber_return;
  delete flags.lily_return;
  delete flags.olivia_room;
  const stamped = Boolean(
    flags.dung_north || flags.dung_east || flags.dung_south || flags.dung_west,
  );
  if (flags.dung_north) {
    flags.dung_factory = true;
    delete flags.dung_north;
  }
  if (flags.dung_east) {
    flags.dung_palace = true;
    delete flags.dung_east;
  }
  if (flags.dung_south) {
    flags.dung_labyrinth = true;
    delete flags.dung_south;
  }
  if (flags.dung_west) {
    flags.dung_nightmare = true;
    delete flags.dung_west;
  }
  // Saves from before per-boss tracking: finishing the Nightmare Realm (floor 5) means all
  // seven nightmare forms on floors 1-4 are already down, so late-game Alex applies.
  if (flags.dung_nightmare && !flags.alex_late) flags.alex_late = true;
  // Bug224: old saves may carry <who>_home_played alongside a turn-away
  // (pre-4abe2a1 code set it); played is pass-only, so clear it on load.
  for (const who of WOMEN) if (flags[`${who}_home_turnaway`]) delete flags[`${who}_home_played`];
  // GM 261 legacy-save pass guard: saves from before <who>_home_played
  // existed carry only <who>_home_done for a passed home gate (a turn-away
  // also sets _home_turnaway). Treat done && !turnaway as the pass it was,
  // so scene 94 (Sarah) / 135-137 (Lily) / 167-172 (Jess) do not softlock.
  for (const who of ["sarah", "lily", "jess"] as const)
    if (flags[`${who}_home_done`] && !flags[`${who}_home_turnaway`]) flags[`${who}_home_played`] = true;
  // Story A11: a Lily 134 turn-away skips 135-137; stamp the explicit skip
  // flags on legacy saves that resolved the turn-away before they existed.
  if (flags.lily_home_turnaway) { flags.act5_s136_skipped = true; flags.act5_s137_skipped = true; }
  // Pre-321 A2-A4 legacy stamps: an Act VIII turn-away recorded before the
  // skip wiring existed still resolves its gate scene + follow-on skips.
  for (const [scene, gate] of Object.entries(ACT8_GATES)) {
    if (flags[`${gate.who}_${gate.kind}_turnaway`]) {
      flags[`${gate.who}_${gate.kind}_done`] = true;
      flags[`act8_s${scene.padStart(3, "0")}_done`] = true;
      for (const n of gate.skip) flags[`act8_s${String(n).padStart(3, "0")}_skipped`] = true;
    }
  }
  // Legacy saves already past a wired scene never replay it out of
  // order. Scenes 89/90 were wired rc33 under the Gabriel-approved GAP
  // split (~L3752; batch7 509-511 instructed the wiring); 91-116 are
  // the sequential chain after them (93 Sarah home gate + 94 follow-on
  // included; a recorded turn-away keeps its Journal resolution).
  // Bug525: mark scenes the stamp adds as legacy skips so the Journal
  // does not list unplayed scenes as Finished-with-title; played saves
  // keep their notes. Split scenes (102/104/...) stamp in the rc51
  // GAP-25 migration below.
  // Only gaps bounded above by a done scene stamp (walk back from each
  // done chain scene): stamping a far-past save's whole early chain
  // would make the first unstamped trigger (e.g. 120) live out of order.
  {
    const chain: [number, string][] = [
      ...[89, 90, 91, 92].map(
        (n) => [n, `act3_s${String(n).padStart(3, "0")}`] as [number, string],
      ),
      [93, "sarah_home"],
      ...[94, 95, 96, 97, 98, 99, 100].map(
        (n) => [n, `act3_s${String(n).padStart(3, "0")}`] as [number, string],
      ),
      [101, "act4_s101"],
      [103, "act4_s103"],
      // Split-group heads after 103 stamp the same way when a
      // legacy save is already past them (105/110/113-116).
      ...[105, 110, 113, 114, 115, 116].map(
        (n) => [n, `act4_s${n}`] as [number, string],
      ),
    ];
    const resolved = (base: string) =>
      Boolean(flags[`${base}_done`] || (base === "sarah_home" && flags.sarah_home_turnaway));
    chain.forEach(([, base], i) => {
      if (!resolved(base)) return;
      for (let j = i - 1; j >= 0; j--) {
        const prev = chain[j][1];
        if (resolved(prev)) break;
        flags[`${prev}_legacy_skip`] = true;
        flags[`${prev}_done`] = true;
      }
    });
  }
  // rc51 GAP-25 split migration: formerly collapsed chains are one node
  // per scene now. A legacy save that finished a chain (post-rc24
  // completion stamp, any later scene done, or a shared chain whose head
  // done always meant completion) gets the covered scenes stamped done +
  // legacy_skip (prose already played inside the chain; Journal stays
  // unchanged, Bug525). A pre-321 partial (head done only, no stamp, no
  // later scene) replays the split scenes from the head, exactly as it
  // replayed the collapsed chain.
  // Post-split partial progress (a covered scene done/skipped) is left
  // alone; the prev-scene trigger gates resume it. A sparse far-past
  // save with no group flags is NOT stamped: its head trigger is not
  // live (prev scene undone), and stamping would wake the following
  // non-group scene out of order.
  for (const group of Object.values(SPLIT_GROUPS)) {
    const head = group[0]!;
    const last = group[group.length - 1]!;
    const covered = group.slice(1);
    const headDone = Boolean(flags[collapsedDoneFlag(head)]);
    const completion = Boolean(flags[collapsedCompletionFlag(head)]);
    const laterDone = Object.entries(flags).some(([k, v]) => {
      const m = v ? k.match(/^act\d+_s(\d{3})_(?:done|skipped)$/) : null;
      return m != null && Number(m[1]) > last;
    });
    // A covered scene done/skipped is post-split partial progress, left
    // alone — unless the group's last scene is done or a later scene is,
    // which proves the whole group resolved (pre-rc24 split saves).
    const coveredTouched = covered.some((n) => flags[collapsedDoneFlag(n)] || flags[`act${collapsedAct(n)}_s${String(n).padStart(3, "0")}_skipped`]);
    if (coveredTouched && !flags[collapsedDoneFlag(last)] && !laterDone) continue;
    const pre321Group = [101, 103, 105, 110, 116, 126, 160, 162].includes(head);
    const stamp = (n: number) => {
      if (!flags[collapsedDoneFlag(n)])
        flags[`act${collapsedAct(n)}_s${String(n).padStart(3, "0")}_legacy_skip`] = true;
      flags[collapsedDoneFlag(n)] = true;
    };
    if (headDone && (completion || laterDone || !pre321Group)) covered.forEach(stamp);
    else if (headDone && !coveredTouched) delete flags[collapsedDoneFlag(head)]; // partial legacy progress: replay split scenes
    else if (flags[collapsedDoneFlag(last)]) group.forEach(stamp);
  }
  const gear = plainRecord(save.gear)
    ? (Object.fromEntries(
        Object.entries(emptyGear()).map(([slot]) => [
          slot,
          typeof (save.gear as Record<string, unknown>)[slot] === "string"
            ? (save.gear as Record<string, string>)[slot]
            : null,
        ]),
      ) as Save["gear"])
    : emptyGear();
  // Tasks 507/508 + bug502: drop corrupt bag rows (null/string/numeric-id/
  // non-finite or non-positive qty) in order; valid rows unchanged.
  const rawBag = Array.isArray(save.bag)
    ? save.bag.filter(
        (row) => plainRecord(row) && typeof row.id === "string" && typeof row.qty === "number" && Number.isFinite(row.qty) && row.qty > 0,
      )
    : [];
  // Playtest: legacy bag stone/dreamstone rows fold into counters (packCounts
  // displayed them as owned but actions checked raw counters only).
  const bagStoneQty = rawBag.filter((r) => r.id === "stone").reduce((n, r) => n + Math.floor(r.qty), 0);
  const bagDreamStoneQty = rawBag.filter((r) => r.id === "dreamstone").reduce((n, r) => n + Math.floor(r.qty), 0);
  const bag = rawBag.filter((r) => r.id !== "stone" && r.id !== "dreamstone");
  // Pre-541: a corrupt dreamPool (string/object/NaN) used to reach
  // carriedDe/sheet as NaN DE; finite values clamp at 0, the rest is
  // null (full), the fresh-save default.
  const dreamPool =
    typeof save.dreamPool === "number" && Number.isFinite(save.dreamPool)
      ? Math.max(0, save.dreamPool)
      : null;
  let dreamRun = migrateRun(save.dreamRun);
  // Affinity -500..+500 (save v2): a Grok save (v1, -20..100) moves over once (affinity.ts migrateAffinity).
  const legacy = save.version !== SAVE_VERSION;
  const affinity = legacy
    ? (Object.fromEntries(WOMEN.map((w) => [w, migrateAffinity(w, plainRecord(save.affinity) ? save.affinity[w] : undefined)])) as Save["affinity"])
    : plainRecord(save.affinity)
      ? (Object.fromEntries(
          WOMEN.map((w) => [w, clampAffinity(finiteOr(save.affinity[w], 0))]),
        ) as Save["affinity"])
      : (Object.fromEntries(WOMEN.map((w) => [w, 0])) as Save["affinity"]);
  const tally = normalizeTally(save.tally);
  const spent = migrateWillpower(save.spent);
  const bonus = migrateWillpower(save.bonus);
  const drafted: Save = {
    ...save,
    spent,
    bonus,
    version: SAVE_VERSION,
    affinity,
    tally,
    slot,
    flags,
    // Bug524: only known rank keys with finite numeric values survive.
    ranks: Object.fromEntries(
      Object.keys(ZERO_RANKS).map((k) => [
        k,
        plainRecord(save.ranks) ? finiteOr((save.ranks as Record<string, unknown>)[k], 0) : 0,
      ]),
    ) as Save["ranks"],
    promises: { ...(plainRecord(save.promises) ? save.promises : {}) },
    journal: Array.isArray(save.journal)
      ? save.journal.filter(
          (j) => plainRecord(j) && typeof j.id === "string" && typeof j.title === "string" && typeof j.body === "string",
        )
      : [],
    // Tasks 508/bug502: non-finite scalars coerce to fresh-save defaults.
    day: Math.max(1, Math.floor(finiteOr(save.day, 1))),
    money: Math.max(0, finiteOr(save.money, 42)),
    xp: Math.max(0, finiteOr(save.xp, 0)),
    stones: Math.max(0, finiteOr(save.stones, 0)) + bagStoneQty,
    energy: Math.max(0, Math.min(100, finiteOr(save.energy, 100))),
    scene: (["bronzeville","basement","parents","store","theater","laundry","cafe","argyle","track","wells","edgewater","crossroads","factory","city","train","dungeon"] as const).includes(save.scene) ? save.scene : "basement",
    dreamCoins: Math.max(0, finiteOr(save.dreamCoins, 0)),
    dreamStones: Math.max(0, finiteOr(save.dreamStones, 0)) + bagDreamStoneQty,
    // Bug523: a corrupt mark (string/number/array/non-finite x/z) is no mark.
    mark:
      plainRecord(save.mark) &&
      typeof save.mark.x === "number" && Number.isFinite(save.mark.x) &&
      typeof save.mark.z === "number" && Number.isFinite(save.mark.z)
        ? save.mark
        : null,
    dreamRun,
    soulGate: Boolean(save.soulGate),
    // Bug524: unknown/corrupt ward resets to the south spawn ward.
    ward: WARDS.some((w) => w.id === save.ward) ? save.ward : "south",
    // Story-batch6 510: only a known city door id survives load.
    enteredDoor: DOORS.some((d) => d.id === save.enteredDoor) ? save.enteredDoor : null,
    // Bug524: avoidCount is a finite integer >= 0 (sleep increments it).
    avoidCount: Math.max(0, Math.floor(finiteOr(save.avoidCount, 0))),
    // Pre-541: drive is a CharacterId or null; anything else is no ride.
    drive: (WOMEN as readonly string[]).includes(save.drive as string) ? save.drive : null,
    gear,
    bag,
    dreamPool,
    play_seconds: Math.max(0, Math.floor(finiteOr(save.play_seconds, 0))),
    walkedCollectors: Array.isArray(save.walkedCollectors) && save.walkedCollectors.length ? save.walkedCollectors.filter((x) => typeof x === "string") : ["south-0"],
    giftLastDay: normalizeGiftLastDay(save.giftLastDay),
    phoneRead: save.phoneRead && typeof save.phoneRead === "object"
      ? Object.fromEntries(Object.entries(save.phoneRead).filter(([, v]) => v === true))
      : {},
    // Bug522: phoneChoices null/array/non-object crashes phoneReply and
    // the Phone panel; keep only string-valued choices.
    phoneChoices: plainRecord(save.phoneChoices)
      ? Object.fromEntries(
          Object.entries(save.phoneChoices).filter(([, v]) => typeof v === "string"),
        )
      : {},
  };
  const hadHp = typeof save.dreamRun?.hp === "number" && save.dreamRun.hp > 0;
  if (dreamRun && !hadHp) {
    const s = sheet(drafted);
    dreamRun = {
      ...dreamRun,
      hp: s.hp,
      de: dreamPool ?? s.de,
      dh: Math.round(s.dhMax * 0.35),
      moves: s.mov,
      turn: "player",
    };
    drafted.dreamRun = dreamRun;
  }
  dreamRun = migrateRunHp(dreamRun, drafted);
  drafted.dreamRun = dreamRun;
  const combat = migrateCombat(drafted.combat, drafted);
  drafted.combat = combat;
  const complete =
    slot === save.slot &&
    Boolean(plainRecord(save.flags) && save.flags.clock6) &&
    Boolean(save.ranks) &&
    Boolean(save.promises) &&
    typeof save.dreamCoins === "number" &&
    typeof save.dreamStones === "number" &&
    "mark" in save &&
    typeof save.ward === "string" &&
    typeof save.soulGate === "boolean" &&
    "drive" in save &&
    "dreamRun" in save &&
    dreamRun === (save.dreamRun ?? null) &&
    gear === save.gear &&
    bag === save.bag &&
    "dreamPool" in save &&
    dreamPool === save.dreamPool &&
    combat === save.combat &&
    spent === save.spent &&
    bonus === save.bonus &&
    !legacy &&
    tally === save.tally &&
    !stamped;
  return migrateStoryPacks(migrateAct1V42b(drafted)) as Save;
}

function migrateCombat(combat: CombatState | null, save: Save): CombatState | null {
  if (!combat) return null;
  // Bug521: a corrupt combat (string/number/array/true/{} or missing core
  // fields) is no fight at all — loading it used to land in mode "combat"
  // and crash the panel on combat.enemyId.startsWith / combat.log.map.
  // Legacy combats that only lack pdh/pdhmax/script still migrate below.
  const finite = (v: unknown) => typeof v === "number" && Number.isFinite(v);
  if (
    !plainRecord(combat) ||
    typeof combat.enemyId !== "string" || !combat.enemyId ||
    !finite(combat.php) || !finite(combat.pmax) ||
    !finite(combat.ehp) || !finite(combat.emax) ||
    !Array.isArray(combat.log) ||
    !(combat.phase === "player" || combat.phase === "won" || combat.phase === "lost")
  )
    return null;
  const log = combat.log.filter((l) => typeof l === "string");
  // Pre-541: legacy/corrupt combats missing pde/pdemax/round used to
  // surface DE undefined/NaN in the panel and round arithmetic.
  const deOk =
    finite(combat.pdemax) && combat.pdemax > 0 &&
    finite(combat.pde) && combat.pde >= 0 && combat.pde <= combat.pdemax &&
    finite(combat.round) && combat.round >= 1;
  if (deOk && finite(combat.pdh) && finite(combat.pdhmax) && finite(combat.script) && log.length === combat.log.length)
    return combat;
  const s = sheet(save);
  const pdemax = finite(combat.pdemax) && combat.pdemax > 0 ? combat.pdemax : s.de;
  return {
    ...combat,
    log,
    pde: finite(combat.pde) ? Math.max(0, Math.min(pdemax, combat.pde)) : pdemax,
    pdemax,
    round: finite(combat.round) && combat.round >= 1 ? Math.floor(combat.round) : 1,
    pdh: finite(combat.pdh) ? combat.pdh : Math.round(s.dhMax * 0.35),
    pdhmax: finite(combat.pdhmax) && combat.pdhmax ? combat.pdhmax : s.dhMax,
    script: finite(combat.script) ? combat.script : 0,
    fear: finite(combat.fear) ? combat.fear : 0,
    blur: finite(combat.blur) ? combat.blur : 0,
    charge: Boolean(combat.charge),
  };
}

export type Sheet = {
  level: number;
  points: number;
  have: number;
  need: number;
  cha: number;
  per: number;
  dex: number;
  int: number;
  phy: number;
  dream: number;
  hp: number;
  atk: number;
  def: number;
  intAtk: number;
  /** Willpower: WIL merged into RES (user rulings Oct 25, 2026 10:31 / 11:00 AM CT); takes RES's values. */
  willpower: number;
  spd: number;
  hit: number;
  de: number;
  mov: number;
  dhMax: number;
  weaveCost: number;
  weavePower: number;
  range: number;
  element: ElementId;
  fearTurns: number;
  blurCut: number;
};

/**
 * Preserves pre-merge DE (GM, Oct 25 2026): DE used to add floor(WIL / 2), which is 2 for the base WIL 5. WIL is
 * merged into Willpower now, so that share is kept as a fixed constant (fresh save DE stays 21).
 */
export const PRE_MERGE_DE_WIL = 2;

/**
 * rc5-bal7 (PF: "chocolate +DE never shows / the Energy bar did not move"): the dream energy Alex carries into the
 * next run (dreamPool; null = full) or, in a run, the run's DE, against the runtime max. The day Energy bar (0-100)
 * is a different stat and chocolate never touched it.
 */
export function carriedDe(save: Save): { de: number; max: number } {
  const max = sheet(save).de;
  const de = save.dreamRun ? save.dreamRun.de : (save.dreamPool ?? max);
  return { de: Math.min(max, de), max };
}
/** rc5-bal7: the banner after Lily's chocolate is taken: what it added, or that DE was already full. */
export function chocolateNote(before: Save, after: Save): string {
  const a = carriedDe(before);
  const b = carriedDe(after);
  const gain = b.de - a.de;
  return gain > 0
    ? `Chocolate. Dream energy +${gain} (${b.de}/${b.max}).`
    : `Chocolate. Dream energy already full (${b.de}/${b.max}); it would have given +${chocolateDe(b.max)}.`;
}
export function sheet(save: Save): Sheet {
  const lv = levelFromXp(save.xp);
  const g = (id: StatId, base: number) => base + (save.spent[id] ?? 0) + (save.bonus[id] ?? 0);
  const cha = g("cha", 5);
  const wp = g("willpower", 5);
  const per = g("per", 4);
  const dex = g("dex", 3);
  const intel = g("int", 5);
  const phy = g("phy", 3);
  const dream = g("dream", 2);
  const gear = gearMods(save);
  const spent = STATS.reduce((sum, s) => sum + (save.spent[s.id] ?? 0), 0);
  return {
    level: lv.level,
    points: Math.max(0, lv.level - 1 - spent),
    have: lv.have,
    need: lv.need,
    cha,
    per,
    dex,
    int: intel,
    phy,
    dream,
    hp: alexHpMax(phy, lv.level),
    atk: alexBase(4 + phy + (invested(save, "phy") ? 4 : 0)) + gear.atk,
    def: alexBase(2 + Math.floor(phy / 2)) + gear.def,
    intAtk: alexBase(3 + intel) + gear.int,
    // Willpower = the old RES value (WIL merged into RES, Oct 25 11:00 AM CT). The separate x1.3 WIL stat and the
    // DE share from WIL are dropped; Willpower points still feed this the way WIL points fed RES.
    willpower: alexBase(2 + Math.floor(wp / 2)) + gear.res,
    spd: alexBase(3 + dex) + gear.spd,
    hit: alexBase(6 + per) + gear.hit,
    de: alexBase(10 + dream * 2 + PRE_MERGE_DE_WIL),
    mov: 3 + (invested(save, "dex") ? 1 : 0) + gear.mov,
    dhMax: 8 + dream * 2,
    // Task 105: a weapon's locked Dec 19 Weaving cost is the live spend (bow 7, staff 8);
    // the generic 6 / 3-with-Intelligence cost is only the unarmed fallback.
    weaveCost: weavingCost(save.gear?.weapon, invested(save, "int") ? 3 : 6),
    weavePower: invested(save, "dream") ? 2 : 1.6,
    range: gear.range,
    element: gear.element,
    fearTurns: invested(save, "willpower") ? 1 : 2,
    blurCut: invested(save, "per") ? 0.5 : 1,
  };
}

export function gridStats(save: Save): GridStats {
  const s = sheet(save);
  return {
    hp: s.hp,
    atk: s.atk,
    def: s.def,
    intAtk: s.intAtk,
    willpower: s.willpower,
    spd: s.spd,
    hit: s.hit,
    dream: s.dream,
    de: s.de,
    dhMax: s.dhMax,
    mov: s.mov,
    weaveCost: s.weaveCost,
    weavePower: s.weavePower,
    range: s.range,
    element: s.element,
    fearTurns: s.fearTurns,
    blurCut: s.blurCut,
  };
}

/** Date and hill checks. Charisma is always one easier. Physical is one easier once a point is in it. */
export function checkStat(save: Save, stat: StatId): number {
  const s = sheet(save);
  let n = s[stat];
  if (stat === "cha") n += 1;
  if (stat === "phy" && invested(save, "phy")) n += 1;
  return n;
}

/**
 * Task 157/GM5: act/chapter title from the furthest story scene the save has
 * reached (done/missed/turn-away flags on numbered nodes, generic
 * actN_sNNN flags for later acts, attended skippables). Completing an act's
 * last scene advances to the next act (77 -> Act III, 100 -> IV, 119 -> V,
 * 164 -> VI, 172 -> VII, 190 -> VIII, 216 -> IX). Acts IV/VII/VIII have no
 * built scenes yet, so they surface when a flag for their scene range lands
 * (e.g. act4_s101_done, act7_s173_done, act8_s191_done / Olivia repair+home
 * turn-aways at 197/205); built milestones: Amber/Sarah home (83/93) Act III,
 * Lily home (134) Act V, Jess home (166) Act VI.
 */
const ACT_ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
export function furthestScene(save: Save): number {
  let best = 0;
  const see = (n: number | null | undefined) => { if (n && Number.isFinite(n)) best = Math.max(best, n); };
  for (const n of save.tally?.skippableAttended ?? []) see(n);
  for (const [flag, on] of Object.entries(save.flags ?? {})) {
    if (!on) continue;
    const generic = flag.match(/^act\d+_s(\d+)(?:_|$)/) ?? flag.match(/^scene_?(\d+)(?:_|$)/);
    if (generic) {
      const n = Number(generic[1]);
      see(n); // rc51: every scene has its own done flag (GAP-25 split)
      continue;
    }
    const base = flag.replace(/_(done|missed|turnaway|skipped)$/, "");
    see(grokScene(base));
    if (base.endsWith("_home")) see(grokScene(base));
  }
  if (save.flags?.mirror_dead) see(42);
  if (save.flags?.anya_home_done) see(52);
  if (save.flags?.olivia_repair_turnaway || save.flags?.olivia_repair_done) see(197);
  if (save.flags?.olivia_home_turnaway || save.flags?.olivia_home_done) see(205);
  return best;
}
export function actTitle(save: Save): string {
  const furthest = furthestScene(save);
  if (!furthest) return "Act I · The Mundane";
  const act = actOf(furthest);
  const advanced = ACT_RANGES[act - 1]?.[1] === furthest && act < ACT_ROMAN.length;
  const n = advanced ? act + 1 : act;
  return n === 1 ? "Act I · The Mundane" : `Act ${ACT_ROMAN[n - 1]}`;
}
export function objective(save: Save): string {
  if (!save.flags.saw_computer) return "The computer in the basement is still on.";
  if (!save.flags.found_stone) return "Something in the desk drawer is warmer than the room.";
  if (save.flags.riley_date && !save.flags.riley_date_done) {
    return "Uptown theater. Riley wants you in the shot. Don't tell her to be careful.";
  }
  if (save.flags.lily_date && !save.flags.lily_date_done) {
    return "Lily is at the Avondale machines, still apologizing. Northwest on the L.";
  }
  if (save.flags.amber_date && !save.flags.amber_date_done) {
    return "Amber is costing money by the minute. Loop café. Don't waste it.";
  }
  if (save.flags.anya_room && !save.flags.anya_room_done) {
    return "Anya's walk-up on Argyle. Don't clap, and don't ask the song to pay.";
  }
  if (save.flags.jess_room && !save.flags.jess_room_done) {
    return "Jess missed a split, so she's running it again. Taylor. No pep talk.";
  }
  if (save.flags.sarah_room && !save.flags.sarah_room_done) {
    return "Sarah is off duty on Wells. A noun, not a speech.";
  }
  // GM322: a live Acts III-X story trigger outranks the generic
  // night/moth/mirror/date/rank fallbacks below (earlier specific
  // objectives above still win). Canon title + scene number only.
  const active = activeStoryScene(save);
  if (active?.triggerId === "act9-hold-on-resume") return "Hold On.";
  if (active) return `${active.title} (Scene ${active.scene}).`;
  if (
    (save.slot === "night" || save.slot === "late") &&
    !save.flags.moth_dead &&
    !save.flags.dreamed_today
  ) {
    return "Night. Sleep can open the crossroads, or you can stay in the year.";
  }
  if (save.flags.moth_dead && !save.flags.mirror_dead && save.day >= 2) {
    return "The factory has a worse mirror. Go back late, when the block is quiet.";
  }
  if (save.flags.mirror_dead) {
    return "The small mirror is down. The people you kept are still who they were. Check the phone.";
  }
  const dates = openDateLine(save);
  if (dates) return dates;
  const ranks = rankHint(save);
  if (ranks) return ranks;
  return "Walk the block, or the avenues. Answer somebody the way they are today, not the way they'll be later.";
}

const OPEN_PROMISES: { who: CharacterId; open: string; done: string }[] = [
  { who: "riley", open: "riley_date", done: "riley_date_done" },
  { who: "anya", open: "anya_lake", done: "anya_lake_done" },
  { who: "anya", open: "anya_mic", done: "anya_mic_done" },
  { who: "lily", open: "lily_date", done: "lily_date_done" },
  { who: "amber", open: "amber_date", done: "amber_date_done" },
  { who: "anya", open: "anya_room", done: "anya_room_done" },
  { who: "jess", open: "jess_room", done: "jess_room_done" },
  { who: "sarah", open: "sarah_room", done: "sarah_room_done" },
];

function pushJournal(save: Save, id: string, title: string, body: string) {
  if (save.journal.some((j) => j.id === id)) return;
  save.journal.unshift({ id, title, body });
}

/**
 * `attending`: the dialogue node Alex is playing when the burnout hits. That promise was attended, so it is not a
 * no-show: it keeps Grok's -6 and is not counted (Game Master review, Oct 18, 2026).
 */
export function burnout(saveIn: Save, attending: string | null = null): Save { const save = expirePackNodes(saveIn, saveIn.day, attending, true) as Save;
  const next: Save = {
    ...save,
    energy: 18,
    slot: "late",
    scene: "basement",
    flags: { ...save.flags },
    affinity: { ...save.affinity },
    journal: [...save.journal],
  };
  const missed: string[] = [];
  let noShows = 0;
  for (const promise of OPEN_PROMISES) { if (promise.open === "anya_room" && getAnyaHomeMode() === "hold") continue;
    if (next.flags[promise.open] && !next.flags[promise.done]) {
      // Dialogue v2 no-show (spec §6.4): a date whose spec scene carries the no-show rule costs -15 raw (unscaled,
      // NO_SHOW_SCALED false; no cap) and counts as a no-show. Other Grok promises, and the one being attended, keep
      // Grok's -6.
      const scene = grokScene(promise.open);
      const attendingThis = attending === promise.open || new RegExp("^" + promise.open + "_\\d+$").test(attending ?? "");
      // anya_room unattended on burnout (C4): below +20 expirePackNodes already resolved it as the home
      // turn-away, so reaching here means at/above +20: accepted-then-missed takes the -15 no-show and
      // resolves with anya_room_missed only, never anya_room_done (that would fake a pass) and never
      // anya_home_done (turn-away-only in the pack; a missed visit does not skip scene 53).
      // Attended resolves below.
      const v2 = !attendingThis && Boolean(specScene(scene ?? 0)?.noShow);
      if (v2) noShows += 1;
      next.affinity[promise.who] = v2
        ? applyAffinity(next, promise.who, "noshow", NO_SHOW_DELTA).value
        : clampAffinity(next.affinity[promise.who] - 6);
      next.flags[`burned_${promise.who}`] = true;
      delete next.flags[promise.open];
      if (!attendingThis && promise.open === "anya_room") {
        next.flags.anya_room_missed = true;
      }
      // Attended pack nodes resolve here (expirePackNodes spares the attended node):
      // anya_lake/anya_mic attended = done (chain to scene 14/29 opens, no stall);
      // anya_room attended below +20 = C4 home turn-away, at/above = done.
      if (attendingThis && (promise.open === "anya_lake" || promise.open === "anya_mic")) next.flags[promise.done] = true;
      if (attendingThis && promise.open === "anya_room") {
        next.flags.anya_room_done = true;
        if ((save.affinity.anya ?? 0) < 20) {
          next.flags.anya_home_turnaway = true; next.flags.anya_home_done = true;
          const t = normalizeTally(next.tally);
          next.tally = { ...t, skippableAttended: [...new Set([...(t.skippableAttended ?? []), 52])] };
        }
      }
      missed.push(promise.who);
    }
  }
  // Ending input (LONER): only the -15 no-shows count; Grok's -6 burned promises count only behind
  // COUNT_GROK_PROMISE_NOSHOWS (the user's call, default off; GDD L266 counts the -15 rules only).
  const counted = COUNT_GROK_PROMISE_NOSHOWS ? missed.length : noShows;
  if (counted) next.tally = countNoShow(normalizeTally(next.tally), save.day, counted);
  pushJournal(
    next,
    `burn_${next.day}`,
    "Burnout",
    missed.length
      ? `Too many promises. You miss ${missed.join(", ")} and the basement takes you back.`
      : "The day ran out of you. The basement takes the rest.",
  );
  return next;
}

export function sleep(saveIn: Save): Save { const save = expirePackNodes(saveIn, saveIn.day + 1) as Save;
  const promises = { ...(save.promises ?? {}) };
  const affinity = { ...save.affinity };
  const journal = [...save.journal];
  const missed: string[] = [];
  for (const id of Object.keys(promises) as CharacterId[]) {
    const due = promises[id];
    if (due == null || due >= save.day) continue;
    affinity[id] = clampAffinity(affinity[id] - 6);
    delete promises[id];
    missed.push(id);
  }
  const next: Save = {
    ...save,
    flags: { ...save.flags },
    journal,
    affinity,
    promises,
    scene: "basement",
    day: save.day + 1,
    slot: "early",
    energy: 100,
    avoidCount: save.avoidCount,
    dreamRun: null,
    dreamPool: null,
    drive: null,
  };
  // Ending inputs (LONER): Grok's -6 missed promises count as no-shows only behind COUNT_GROK_PROMISE_NOSHOWS (the
  // user's call, default off). The day just ended is a dream day per isDreamDay (Proposal, pending user): a night trip
  // through the crack (dreamed_today) alone is not one.
  let t0 = normalizeTally(save.tally);
  if (missed.length && COUNT_GROK_PROMISE_NOSHOWS) t0 = countNoShow(t0, save.day, missed.length);
  if (isDreamDay(t0, save.day)) t0 = { ...t0, dreamDays: t0.dreamDays + 1 };
  if (t0 !== save.tally) next.tally = t0;
  if (missed.length) {
    pushJournal(
      next,
      `miss_${save.day}`,
      "Missed promise",
      `You said you'd be back for ${missed.join(", ")}. The day closed without you. The bond noticed.`,
    );
  }
  if (!save.flags.dreamed_today && !save.flags.moth_dead) {
    next.avoidCount += 1;
    pushJournal(
      next,
      `avoid_${save.day}`,
      "Slept through it",
      next.avoidCount > 1
        ? "Avoidance is an answer. The act waits. It does not leave."
        : "You slept past the crack. The stone clicked colder.",
    );
  }
  delete next.flags.dreamed_today;
  delete next.flags.dodged_tonight;
  delete next.flags.worked_today;
  return next;
}

/** Gabriel approval 13 (2026-12-27): every map trip uses exactly 1 time slot (capped at late). */
export function travelSlotAdvance(save: Save): Save {
  const i = ORDER.indexOf(save.slot);
  if (i < 0 || i >= ORDER.length - 1) return save;
  return { ...save, slot: ORDER[i + 1] ?? save.slot };
}

export function waitHour(save: Save): { save: Save; burned: boolean } {
  if (save.slot === "late") return { save, burned: false };
  if (save.energy < 6) return { save: burnout(save), burned: true };
  const i = ORDER.indexOf(save.slot);
  const slot = ORDER[Math.min(ORDER.length - 1, i + 1)] ?? "late";
  const tally = isDreamScene(save.scene) ? countDreamPhase(normalizeTally(save.tally), save.day) : save.tally;
  return { save: { ...save, energy: save.energy - 6, slot, tally }, burned: false };
}

export type Applied = {
  save: Save;
  combat: string | null;
  burned: boolean;
  leveled: boolean;
  rest: boolean;
};

/** `attending`: the dialogue node being played, so a burnout there is not that promise's no-show (burnout). */
export function applyEffects(save: Save, effects: Effect[], attending: string | null = null): Applied {
  const cost = effects.reduce((sum, e) => sum + (e.op === "energy" && e.n < 0 ? -e.n : 0), 0);
  if (cost > 0 && save.energy < cost) {
    return { save: burnout(save, attending), combat: null, burned: true, leveled: false, rest: false };
  }
  const next: Save = {
    ...save,
    flags: { ...save.flags },
    affinity: { ...save.affinity },
    ranks: { ...ZERO_RANKS, ...(save.ranks ?? {}) },
    promises: { ...(save.promises ?? {}) },
    spent: { ...save.spent },
    bonus: { ...save.bonus },
    journal: [...save.journal],
    phoneChoices: { ...save.phoneChoices },
  };
  let combat: string | null = null;
  let rest = false;
  const before = levelFromXp(save.xp).level;
  for (const e of effects) {
    if (e.op === "flag") {
      if (e.on === false) delete next.flags[e.id];
      else {
        next.flags[e.id] = true;
        // Pre-321 A2-A4 pass path: an Act VIII gate chain finishing via
        // its terminal Continue also records <who>_<kind>_played/_done
        // (never on a turn-away, which sets the done flag directly).
        const gateScene = e.id.match(/^act8_s(\d{3})_done$/)?.[1];
        const gate = gateScene ? ACT8_GATES[Number(gateScene)] : undefined;
        if (gate && !next.flags[`${gate.who}_${gate.kind}_turnaway`]) {
          next.flags[`${gate.who}_${gate.kind}_done`] = true;
          next.flags[`${gate.who}_${gate.kind}_played`] = true;
        }
      }
    } else if (e.op === "affinity") {
      // Grok-authored points keep their value; only the range changed (-500..+500, affinity.ts). Free repeatable
      // sources are capped per woman per day (Proposal (Bug Triage), pending user; affinity.ts freeGain).
      let n = e.n;
      if (e.free) {
        const g = freeGain(next, e.id, e.n);
        n = g.n;
        next.freeAffinity = g.freeAffinity;
      }
      next.affinity[e.id] = clampAffinity(next.affinity[e.id] + n);
    } else if (e.op === "journal") {
      pushJournal(next, e.id, e.title, e.body);
    } else if (e.op === "stones") {
      next.stones = Math.max(0, next.stones + e.n);
    } else if (e.op === "money") {
      next.money = Math.max(0, next.money + e.n);
      // Ending input (LOSER / SIGMA): money earned.
      if (e.n > 0) next.tally = { ...normalizeTally(next.tally), earned: normalizeTally(next.tally).earned + e.n };
    } else if (e.op === "energy") {
      next.energy = Math.max(0, Math.min(100, next.energy + e.n));
    } else if (e.op === "xp") {
      next.xp += e.n;
    } else if (e.op === "bonus" && e.n) {
      next.bonus[e.id] = (next.bonus[e.id] ?? 0) + e.n;
    } else if (e.op === "slot") {
      const i = ORDER.indexOf(next.slot);
      if (i < ORDER.length - 1) {
        // A day phase spent in the dream (dream-day input, endings.ts isDreamDay).
        if (isDreamScene(next.scene)) next.tally = countDreamPhase(normalizeTally(next.tally), next.day);
        next.slot = ORDER[i + 1] ?? next.slot;
      }
    } else if (e.op === "scene") {
      next.scene = e.id;
    } else if (e.op === "combat") {
      combat = e.id;
    } else if (e.op === "clearDate") {
      delete next.flags[`${e.id}_date`];
    } else if (e.op === "rank") {
      next.ranks[e.id] = e.n;
    } else if (e.op === "ward") {
      next.ward = e.id;
    } else if (e.op === "chocolate") {
      // rc5-bal: Lily's chocolate. Affinity goes through the normal clamp; DE fills the pool Alex carries into the
      // next run (null = full) or, inside a run, the run's DE. Both capped at the runtime max DE.
      next.affinity = { ...next.affinity, lily: clampAffinity((next.affinity.lily ?? 0) + (e.accept ? CHOCOLATE.affinity : -CHOCOLATE.affinity)) };
      if (e.accept) {
        const maxDe = sheet(next).de;
        const gain = chocolateDe(maxDe);
        if (next.dreamRun) next.dreamRun = { ...next.dreamRun, de: Math.min(maxDe, next.dreamRun.de + gain) };
        else if (next.dreamPool != null) next.dreamPool = Math.min(maxDe, next.dreamPool + gain);
      }
    } else if (e.op === "dreamCoin") {
      next.dreamCoins = Math.max(0, next.dreamCoins + e.n);
    } else if (e.op === "promise") {
      if (e.on === false) delete next.promises[e.id];
      else next.promises[e.id] = next.day;
    } else if (e.op === "drive") {
      next.drive = e.id ? e.id : null;
    } else if (e.op === "rest") {
      rest = true;
    } else if (e.op === "dreamEnter") {
      const run = emptyRun(e.dungeon, e.boon, next.day);
      const vitals = sheet(next);
      run.hp = vitals.hp;
      run.hpBasis = vitals.hp;
      run.de = next.dreamPool ?? vitals.de;
      run.dh = Math.round(vitals.dhMax * 0.35);
      run.moves = vitals.mov;
      run.turn = "player";
      run.guard = e.boon === "guard";
      run.log = ["Grid. Turning is free. A step spends movement. An action ends the turn."];
      next.dreamRun = run;
      if (e.boon === "stone") next.dreamCoins += 2;
      next.scene = "dungeon";
      next.flags.dreamed_today = true;
    } else if (e.op === "dreamExit") {
      if ((next.dreamStones ?? 0) > 0 && !exitBlocked(next)) {
        next.dreamStones -= 1;
        next.dreamRun = null;
        next.scene = "crossroads";
      }
    } else if (e.op === "item") {
      if (e.id === "stone") next.stones = Math.max(0, next.stones + e.n);
      else {
        const bag = (next.bag ?? []).map((row) => ({ ...row }));
        const row = bag.find((b) => b.id === e.id);
        if (row) row.qty += e.n;
        else if (e.n > 0) bag.push({ id: e.id, qty: e.n });
        next.bag = bag.filter((row) => row.qty > 0);
      }
    } else if (e.op === "shift") {
      next.scene = "city";
      next.mark = { x: e.x, z: e.z };
    }
  }
  const after = levelFromXp(next.xp).level;
  return { save: next, combat, burned: false, leveled: after > before, rest };
}

export function soulGateStatus(
  combat: CombatState,
  kills: number,
): { ready: boolean; label: string } {
  if (!combat.enemyId.startsWith("dng:")) return { ready: false, label: "" };
  const dh = combat.pdh ?? 0;
  const dhMax = combat.pdhmax || 1;
  if (combat.soulUsed) return { ready: false, label: "Soul Gate spent" };
  if (kills < 3) return { ready: false, label: `Soul Gate · ${kills}/3 down` };
  if (combat.php * 100 > combat.pmax * 40)
    return { ready: false, label: "Soul Gate · health too high" };
  if (dh * 100 < dhMax * 65) return { ready: false, label: "Soul Gate · dream heat low" };
  return { ready: true, label: "Soul Gate" };
}

export function hitChance(hit: number, spd: number): number {
  return hit / (hit + Math.max(1, spd));
}

function dmg(atk: number, def: number, guard: boolean): number {
  const base = Math.max(1, Math.round(atk - def * 0.45));
  const rolled = base + Math.floor(Math.random() * 3);
  return guard ? Math.max(1, Math.floor(rolled * 0.4)) : rolled;
}

function roll(hit: number, spd: number): boolean {
  return Math.random() < hitChance(hit, spd);
}

export function enemyById(id: string) {
  // INT is branded combat-scale (ScaledInt) so fearLandChance/rejectChance can't take a raw sheet INT.
  const authored = ENEMIES[id] ?? (dreamEnemy(id) ? null : ENEMIES.moth);
  if (authored) return { ...authored, int: authoredCombatInt(authored.int) };
  return dreamEnemy(id)!;
}

export function startCombat(save: Save, enemyId: string): CombatState {
  const s = sheet(save);
  const e = enemyById(enemyId);
  const guardBoon = save.dreamRun?.boon === "guard" && enemyId.startsWith("dng:");
  const dhMax = s.dhMax;
  return {
    enemyId,
    php: s.hp,
    pmax: s.hp,
    pde: s.de,
    pdemax: s.de,
    pdh: Math.round(dhMax * 0.35),
    pdhmax: dhMax,
    ehp: e.hp,
    emax: e.hp,
    pguard: guardBoon,
    eguard: false,
    estun: false,
    soulUsed: false,
    script: 0,
    fear: 0,
    blur: 0,
    charge: false,
    log: [
      e.intro,
      guardBoon
        ? "The guard boon is already up."
        : "Your turn. Speed is evasion, not who goes first.",
    ],
    phase: "player",
    round: 1,
    settled: false,
  };
}

export type Act = "strike" | "focus" | "guard" | "weave" | "stone" | "soul";

function pushLog(c: CombatState, line: string) {
  c.log = [...c.log, line].slice(-8);
}

function enemyTurn(c: CombatState, s: Sheet) {
  const e = enemyById(c.enemyId);
  const book = bookFor(c.enemyId);
  if (c.estun) {
    c.estun = false;
    c.script += 1;
    pushLog(c, `${e.name} drops the shape you forced.`);
    c.pguard = false;
    c.round += 1;
    if (c.phase === "player") c.pde = Math.min(c.pdemax, c.pde + 4);
    return;
  }
  const step = book.pattern[c.script % book.pattern.length] ?? "strike";
  c.script += 1;
  const finish = () => {
    c.pguard = false;
    c.round += 1;
    if (c.php <= 0) {
      c.php = 0;
      c.phase = "lost";
      pushLog(c, "The floor goes out from under you.");
      return;
    }
    c.pde = Math.min(c.pdemax, c.pde + 4);
  };
  if (step === "brace") {
    c.eguard = true;
    pushLog(c, `${e.name} braces. The next hit will skate.`);
    finish();
    return;
  }
  if (step === "charge") {
    c.charge = true;
    pushLog(c, `${e.name} winds up.`);
    finish();
    return;
  }
  if (step === "fear") {
    if (chanceRoll(fearLandChance(e.int, s.willpower))) {
      c.fear = Math.max(c.fear, s.fearTurns);
      pushLog(c, `${e.name} puts fear on you.`);
    } else pushLog(c, `${e.name} reaches for the fear. Your willpower holds.`);
    finish();
    return;
  }
  if (step === "blur") {
    c.blur = 1;
    pushLog(c, `${e.name} blurs the next swing.`);
    finish();
    return;
  }
  if (step === "drain") {
    c.pde = Math.max(0, c.pde - 4);
    pushLog(c, `${e.name} takes dream energy.`);
    finish();
    return;
  }
  if (step === "reject") {
    // Enemy reject step: the old compare, with Willpower in place of the dropped WIL (GM, Oct 25 2026). R3 and
    // the 15 HP fail apply to Alex's own Reject only.
    const will = s.willpower + (s.fearTurns === 1 ? 1 : 0);
    if (will >= e.int) pushLog(c, `You reject ${e.name}.`);
    else {
      let n = dmg(e.int, s.willpower, c.pguard);
      n = Math.max(1, Math.round(n * elementMod(book.element, s.element)));
      c.php -= n;
      c.pdh = Math.min(c.pdhmax, c.pdh + 2);
      pushLog(c, `The reject fails for ${n}.`);
    }
    finish();
    return;
  }
  const mental = step === "mind";
  if (!roll(e.hit, s.spd)) {
    pushLog(c, `${e.name} misses.`);
  } else {
    let n = dmg(mental ? e.int : e.atk, mental ? s.willpower : s.def, c.pguard);
    if (c.charge && !mental) {
      n *= 2;
      c.charge = false;
    }
    n = Math.max(1, Math.round(n * elementMod(book.element, s.element)));
    c.php -= n;
    c.pdh = Math.min(c.pdhmax, c.pdh + 2);
    pushLog(c, c.pguard ? `You catch ${n} on the guard.` : `${e.name} hits for ${n}.`);
  }
  finish();
}

function soaked(c: CombatState, n: number) {
  if (!c.eguard) return n;
  c.eguard = false;
  return Math.max(1, Math.floor(n * 0.45));
}

function swingHit(c: CombatState, s: Sheet, bonus: number) {
  let hit = s.hit + bonus;
  if (c.blur > 0) {
    hit -= Math.round(4 * s.blurCut);
    c.blur = 0;
  }
  return Math.max(1, hit);
}

export function actCombat(
  c0: CombatState,
  act: Act,
  s: Sheet,
  stones: number,
  extra?: { floorKills?: number },
): { combat: CombatState; stone: boolean; soul: boolean } {
  const c: CombatState = {
    ...c0,
    log: [...c0.log],
    eguard: Boolean(c0.eguard),
    soulUsed: Boolean(c0.soulUsed),
    pdh: c0.pdh ?? 0,
    pdhmax: c0.pdhmax || s.dhMax,
    script: c0.script ?? 0,
    fear: c0.fear ?? 0,
    blur: c0.blur ?? 0,
    charge: Boolean(c0.charge),
  };
  if (c.phase !== "player") return { combat: c, stone: false, soul: false };
  const e = enemyById(c.enemyId);
  const book = bookFor(c.enemyId);
  let stone = false;
  let soul = false;
  if (c.fear > 0) {
    c.fear -= 1;
    pushLog(c, "Fear takes the action.");
    enemyTurn(c, s);
    return { combat: c, stone: false, soul: false };
  }
  if (act === "strike") {
    if (!roll(swingHit(c, s, 0), e.spd)) pushLog(c, "You miss. The draft leans away.");
    else {
      let n = soaked(c, dmg(s.atk, e.def, false));
      n = Math.max(1, Math.round(n * elementMod(s.element, book.element)));
      c.ehp -= n;
      pushLog(c, `Strike lands for ${n}.`);
    }
  } else if (act === "focus") {
    if (c.pde < 4) {
      pushLog(c, "Not enough dream energy.");
      return { combat: c, stone: false, soul: false };
    }
    c.pde -= 4;
    c.pdh = Math.min(c.pdhmax, c.pdh + 1);
    if (!roll(swingHit(c, s, 1), e.spd)) pushLog(c, "Focus scatters.");
    else {
      let n = soaked(c, dmg(s.intAtk, e.res, false));
      n = Math.max(1, Math.round(n * elementMod("mind", book.element)));
      c.ehp -= n;
      pushLog(c, `Focus cuts the story for ${n}.`);
    }
  } else if (act === "guard") {
    c.pguard = true;
    c.pdh = Math.min(c.pdhmax, c.pdh + 2);
    pushLog(c, "You keep your feet. Heat rises.");
  } else if (act === "weave") {
    if (c.pde < s.weaveCost) {
      pushLog(c, "The weave needs more dream energy.");
      return { combat: c, stone: false, soul: false };
    }
    c.pde -= s.weaveCost;
    c.pdh = Math.min(c.pdhmax, c.pdh + 1);
    if (!roll(swingHit(c, s, 0), e.spd)) pushLog(c, "The weave misses.");
    else {
      let n = soaked(c, dmg(Math.round(s.intAtk * s.weavePower), e.res, false));
      n = Math.max(1, Math.round(n * elementMod("dream", book.element)));
      c.ehp -= n;
      const chance = Math.min(0.88, 0.34 + s.dream * 0.06);
      if (Math.random() < chance) {
        c.estun = true;
        pushLog(c, `Weave for ${n}. They lose the next breath.`);
      } else pushLog(c, `Weave for ${n}. The room keeps its shape.`);
    }
  } else if (act === "stone") {
    if (stones <= 0) {
      pushLog(c, "No waking stone in the pocket.");
      return { combat: c, stone: false, soul: false };
    }
    stone = true;
    // Waking stone heals 20% of max HP (user ruling Oct 18, 2026; GDD open point 11 / O.4), capped at max.
    const before = c.php;
    c.php = Math.min(c.pmax, c.php + Math.round(c.pmax * 0.2));
    pushLog(c, `The stone spends itself. +${c.php - before}.`);
  } else if (act === "soul") {
    const kills = extra?.floorKills ?? 0;
    const low = c.php * 100 <= c.pmax * 40;
    const hot = c.pdh * 100 >= c.pdhmax * 65;
    if (!c.enemyId.startsWith("dng:") || c.soulUsed || kills < 3 || !low || !hot) {
      pushLog(
        c,
        "Soul Gate stays shut. Three down on this floor, health low, dream heat still high.",
      );
      return { combat: c, stone: false, soul: false };
    }
    soul = true;
    c.soulUsed = true;
    c.pdh = 0;
    if (!roll(s.hit + s.dream, e.spd)) {
      pushLog(c, "Soul Gate opens. They step out of the cut. The heat is gone.");
    } else {
      c.ehp = 0;
      pushLog(c, "Soul Gate. The floor finishes them.");
    }
  }
  if (c.ehp <= 0) {
    c.ehp = 0;
    c.phase = "won";
    pushLog(c, `${e.name} comes apart.`);
    return { combat: c, stone, soul };
  }
  enemyTurn(c, s);
  return { combat: c, stone, soul };
}

export function winRewards(enemyId: string): Effect[] {
  if (enemyId === "mirror") {
    return [
      { op: "xp", n: 40 },
      { op: "bonus", id: "willpower", n: 1 },
      { op: "flag", id: "mirror_dead" },
      { op: "stones", n: 1 },
      {
        op: "journal",
        id: "mirror_win",
        title: "The stairs",
        body: "The mirror was a draft. I kept the version that leaves the house. Alexa did not clap. She didn't have to.",
      },
    ];
  }
  return [
    { op: "xp", n: 48 },
    { op: "flag", id: "moth_dead" },
    { op: "stones", n: 1 },
    { op: "bonus", id: "dream", n: 1 },
    {
      op: "journal",
      id: "moth_win",
      title: "Glitch moth",
      body: "I hit a story about never leaving. It broke like cheap glass. The factory kept the outline.",
    },
  ];
}

export const DEFAULT_SPAWN: Record<SceneId, Pose> = {
  // Start faces down the block toward the alley beside the bungalow, where the basement door beacon stands.
  // 0.5 rad: holding W walks straight past the bungalow corner (0.52 m clear) into the alley mouth and the
  // door prompt (DOOR_APPROACH) without touching a wall. 0.46 brushed the brick block and slid west.
  bronzeville: { x: -1.2, z: 8, yaw: 0.5 },
  basement: { x: 1.4, z: -0.5, yaw: -0.7 },
  parents: { x: 0, z: 2.2, yaw: 0 },
  store: { x: 0, z: -0.2, yaw: 0 },
  theater: { x: 0, z: -0.45, yaw: 0 },
  laundry: { x: -0.3, z: 0.1, yaw: 0 },
  cafe: { x: 0.15, z: 0, yaw: 0 },
  argyle: { x: 0.15, z: 0, yaw: 0 },
  track: { x: 0.15, z: 0, yaw: 0 },
  wells: { x: 0.15, z: 0, yaw: 0 },
  edgewater: { x: 0.15, z: 0, yaw: 0 },
  crossroads: { x: 0, z: 1.9, yaw: 0 },
  factory: { x: 0, z: 1.35, yaw: 0 },
  city: { x: 0, z: 88 * GRID_SCALE, yaw: Math.PI },
  train: { x: 0, z: 0.4, yaw: 0 },
  dungeon: { x: 0, z: 0, yaw: 0 },
};

export function spawnPose(
  scene: SceneId,
  from: SceneId | null,
  ward?: string,
  mark?: { x: number; z: number } | null,
  doorId?: string | null,
): Pose {
  if (scene === "city" && mark) return { x: mark.x, z: mark.z, yaw: 0 };
  if (scene === "city" && from) {
    // GM444 + story-batch6 510: leaving an interior returns Alex to the
    // door he entered (enteredDoor), never inferred from the first DOORS
    // row for the scene; ward match is only the old-save fallback.
    // Approach sits 1.5 m street-side of the door prompt.
    const door = DOORS.find((d) => d.scene === from && d.id === doorId)
      ?? DOORS.find((d) => d.scene === from && d.ward === ward)
      ?? DOORS.find((d) => d.scene === from && !d.rank);
    if (door) return { x: door.x, z: door.z + 1.5, yaw: Math.PI };
  }
  if (scene === "city") {
    const w = wardById(ward || "south");
    return { x: w.x + 4, z: w.z, yaw: 0 };
  }
  if (scene === "bronzeville" && (from === "basement" || from === "parents"))
    return { ...BASEMENT_RETURN, yaw: -Math.PI / 2 };
  if (scene === "bronzeville" && from === "store") return { x: 5.35, z: -21, yaw: Math.PI / 2 };
  if (
    scene === "bronzeville" &&
    (from === "theater" ||
      from === "laundry" ||
      from === "cafe" ||
      from === "argyle" ||
      from === "track" ||
      from === "wells" ||
      from === "edgewater" ||
      from === "crossroads")
  ) {
    // Off the L: face up the block (+z) toward the street and the paper box, not into the dark station.
    return { x: 0.2, z: -27, yaw: Math.PI };
  }
  return DEFAULT_SPAWN[scene];
}

export type Box = { minX: number; maxX: number; minZ: number; maxZ: number };

/**
 * Bungalow (world.tsx: parents-house-ext.glb at (-7.2, 0.98, 4), yaw pi/2, so world = (-7.2 + lz, 4 - lx)).
 * The mesh's front door is not at its origin: it sits in the porch wall at local (1.65, -2.8) and the porch
 * faces local +X, so world -Z, onto the alley. Deck edge local x 3.08, steps local x 3.3..4.44 / z -3.56..-2.1.
 * The street has no step-up (Alex stays at y 0), so the closest she can stand is the foot of the steps,
 * ~3.15 m from the threshold: the door gets its own reach instead of the 1.85 m default.
 */
export const BUNGALOW_DOOR = { x: -10, z: 2.35, reach: 3.4 };
/** Back out of the basement: the foot of the porch steps, facing down the alley to the street. */
export const BASEMENT_RETURN = { x: -10, z: -0.9 };
/**
 * Second prompt spot for the same door: the alley in front of the porch steps. The threshold reach (3.4 m from
 * BUNGALOW_DOOR) only covers the foot of the steps, behind the corner shrub, so a player walking in from the
 * street went along the brick block's north wall, 5-6 m off, and slid to the back corner. With this the prompt
 * shows as soon as Alex is in the alley mouth (x < -6.6 on the alley's centre line), not out on the pavement.
 */
export const DOOR_APPROACH = { x: -8.8, z: -2.2, reach: 2.2 };

/**
 * Inner faces of the Bronzeville perimeter wall. The ground plane runs x -24..24, z -45..33 with nothing on it
 * past the buildings, so the gaps between them led onto bare ground and sky. West/east: the backs of the brick
 * blocks (x -16 / 16). South: the back of the L station (z -38). North: 4 m past the City streets gate (z 26).
 */
export const BRONZEVILLE_BOUNDS = { minX: -16, maxX: 16, minZ: -38, maxZ: 26 };
export const BRONZEVILLE_WALL = 0.5;

function perimeter(b: Box, t: number): Box[] {
  return [
    { minX: b.minX - t, maxX: b.minX, minZ: b.minZ - t, maxZ: b.maxZ + t },
    { minX: b.maxX, maxX: b.maxX + t, minZ: b.minZ - t, maxZ: b.maxZ + t },
    { minX: b.minX - t, maxX: b.maxX + t, minZ: b.minZ - t, maxZ: b.minZ },
    { minX: b.minX - t, maxX: b.maxX + t, minZ: b.maxZ, maxZ: b.maxZ + t },
  ];
}

function roomBoxes(): Box[] {
  return [
    { minX: -5.4, maxX: 5.4, minZ: -3.7, maxZ: -3.25 },
    { minX: -5.4, maxX: -4.95, minZ: -3.6, maxZ: 3.6 },
    { minX: 4.95, maxX: 5.4, minZ: -3.6, maxZ: 3.6 },
    { minX: -1.2, maxX: 1.2, minZ: 3.25, maxZ: 3.7 },
    { minX: -1.2, maxX: 1.3, minZ: -1.3, maxZ: -0.2 },
    { minX: -3.6, maxX: -2.2, minZ: 0.4, maxZ: 1.5 },
  ];
}

const ROOM_SCENES: SceneId[] = ["parents", "cafe", "argyle", "track", "wells", "edgewater"];

export function colliders(scene: SceneId): Box[] {
  if (scene === "bronzeville") {
    return [
      { minX: -16, maxX: -6.55, minZ: -18, maxZ: -4 },
      // Bungalow and porch deck; its steps and the corner shrub stick out onto the alley (see BUNGALOW_DOOR).
      { minX: -16, maxX: -6.55, minZ: 0.9, maxZ: 9 },
      { minX: -10.8, maxX: -9.25, minZ: -0.45, maxZ: 0.9 },
      { minX: -8.1, maxX: -6.55, minZ: -0.45, maxZ: 0.9 },
      { minX: -16, maxX: -6.55, minZ: 12, maxZ: 24 },
      { minX: 6.6, maxX: 16, minZ: -14, maxZ: 16 },
      { minX: 6.6, maxX: 14.5, minZ: -26, maxZ: -16 },
      { minX: -8, maxX: -2.3, minZ: -38, maxZ: -30.5 },
      { minX: 2.3, maxX: 8, minZ: -38, maxZ: -30.5 },
      { minX: 1.3, maxX: 3.2, minZ: 6.2, maxZ: 10.4 },
      { minX: -14, maxX: -12.6, minZ: 14, maxZ: 15.4 },
      ...perimeter(BRONZEVILLE_BOUNDS, BRONZEVILLE_WALL),
    ];
  }
  if (scene === "basement") {
    return [
      { minX: -5.2, maxX: 5.2, minZ: -3.55, maxZ: -3.15 },
      // Side walls on the drawn inner faces (x +-4.35); they sat at +-4.7, inside the wall meshes.
      { minX: -4.85, maxX: -4.35, minZ: -3.5, maxZ: 3.55 },
      { minX: 4.35, maxX: 4.85, minZ: -3.5, maxZ: 3.55 },
      // Front wall, full width (world.tsx draws it now; it used to be open sky with only the stair block here).
      { minX: -5.2, maxX: 5.2, minZ: 3.15, maxZ: 3.55 },
      { minX: -3.5, maxX: -1.3, minZ: -2.7, maxZ: -1.15 },
      { minX: 1.3, maxX: 3.6, minZ: -2.6, maxZ: -0.9 },
    ];
  }
  if (scene === "store") {
    return [
      { minX: -4.4, maxX: 4.4, minZ: -3.3, maxZ: -2.9 },
      { minX: -4.4, maxX: -4, minZ: -3.2, maxZ: 3.2 },
      { minX: 4, maxX: 4.4, minZ: -3.2, maxZ: 3.2 },
      { minX: -1.6, maxX: 1.6, minZ: 2.9, maxZ: 3.3 },
      { minX: -2.2, maxX: 2.2, minZ: -1.5, maxZ: -0.7 },
    ];
  }
  if (scene === "theater") {
    return [
      { minX: -7.5, maxX: 7.5, minZ: -5.2, maxZ: -4.7 },
      { minX: -7.5, maxX: -7, minZ: -5, maxZ: 5 },
      { minX: 7, maxX: 7.5, minZ: -5, maxZ: 5 },
      { minX: -1.4, maxX: 1.4, minZ: 4.6, maxZ: 5.1 },
      { minX: -5, maxX: -2.2, minZ: -1, maxZ: 0.6 },
      { minX: 2.2, maxX: 5, minZ: -1, maxZ: 0.6 },
    ];
  }
  if (scene === "laundry") {
    return [
      { minX: -5.2, maxX: 5.2, minZ: -3.6, maxZ: -3.15 },
      { minX: -5.2, maxX: -4.75, minZ: -3.5, maxZ: 3.4 },
      { minX: 4.75, maxX: 5.2, minZ: -3.5, maxZ: 3.4 },
      { minX: -1.2, maxX: 1.2, minZ: 3.1, maxZ: 3.5 },
      { minX: -4.6, maxX: -2.6, minZ: -2.8, maxZ: -1.2 },
      { minX: 2.4, maxX: 4.5, minZ: -2.8, maxZ: -1.2 },
    ];
  }
  if (ROOM_SCENES.includes(scene)) return roomBoxes();
  if (scene === "city") return [...lotBoxes(), ...hoodCover().boxes, ...dressBoxes()];
  if (scene === "train") {
    return [
      { minX: -2.2, maxX: 2.2, minZ: -4.2, maxZ: -3.6 },
      { minX: -2.2, maxX: -1.8, minZ: -4, maxZ: 3 },
      { minX: 1.8, maxX: 2.2, minZ: -4, maxZ: 3 },
    ];
  }
  return [];
}

export function clampScene(scene: SceneId, x: number, z: number): { x: number; z: number } {
  if (scene === "crossroads" || scene === "factory") {
    const r = scene === "factory" ? 8.2 : 7.2;
    const d = Math.hypot(x, z);
    if (d > r) return { x: (x / d) * r, z: (z / d) * r };
    return { x, z };
  }
  if (scene === "bronzeville") {
    const b = BRONZEVILLE_BOUNDS;
    const r = 0.34;
    return {
      x: Math.max(b.minX + r, Math.min(b.maxX - r, x)),
      z: Math.max(b.minZ + r, Math.min(b.maxZ - r, z)),
    };
  }
  if (scene === "basement") {
    return { x: Math.max(-4.2, Math.min(4.2, x)), z: Math.max(-2.8, Math.min(2.45, z)) };
  }
  if (scene === "store") {
    return { x: Math.max(-3.6, Math.min(3.6, x)), z: Math.max(-2.4, Math.min(2.15, z)) };
  }
  if (scene === "theater") {
    return { x: Math.max(-6.5, Math.min(6.5, x)), z: Math.max(-4.2, Math.min(3.7, z)) };
  }
  if (scene === "laundry") {
    return { x: Math.max(-4.4, Math.min(4.4, x)), z: Math.max(-2.7, Math.min(2.45, z)) };
  }
  if (scene === "cafe" || ROOM_SCENES.includes(scene)) {
    return { x: Math.max(-4.6, Math.min(4.6, x)), z: Math.max(-2.8, Math.min(2.55, z)) };
  }
  if (scene === "city") {
    return {
      x: Math.max(-CITY_LIMIT, Math.min(CITY_LIMIT, x)),
      z: Math.max(-CITY_LIMIT, Math.min(CITY_LIMIT, z)),
    };
  }
  if (scene === "train") {
    return { x: Math.max(-1.6, Math.min(1.6, x)), z: Math.max(-3.2, Math.min(2.2, z)) };
  }
  if (scene === "dungeon") return { x, z };
  return { x, z };
}

export function moveCircle(
  x: number,
  z: number,
  dx: number,
  dz: number,
  radius: number,
  boxes: Box[],
) {
  // Already overlapping a collider (spawned or pushed into one): let any move through so Alex can't stall.
  if (blocked(x, z, radius, boxes)) return { x: x + dx, z: z + dz };
  let nx = x + dx;
  if (blocked(nx, z, radius, boxes)) nx = x;
  let nz = z + dz;
  if (blocked(nx, nz, radius, boxes)) nz = z;
  return { x: nx, z: nz };
}

function blocked(x: number, z: number, r: number, boxes: Box[]) {
  for (const b of boxes) {
    const cx = Math.max(b.minX, Math.min(x, b.maxX));
    const cz = Math.max(b.minZ, Math.min(z, b.maxZ));
    const dx = x - cx;
    const dz = z - cz;
    if (dx * dx + dz * dz < r * r) return true;
  }
  return false;
}

export type Interact = {
  id: string;
  x: number;
  z: number;
  label: string;
  when: (s: Save) => boolean;
  run: "talk" | "travel" | "map" | "phone";
  node?: string;
  scene?: SceneId;
  /** Story-batch6 510: city door id for travel pads (entered-door record). */
  door?: string;
  /** If set, the line is chosen from the schedule and any story override. */
  cast?: CharacterId;
  /** Prompt reach in metres; default 1.85. */
  reach?: number;
};

// GM batch 3, tasks 121-140: Act II chain resume points for scenes 45-72 (content.ts
// ACT2_LINES chains them sequentially in one dialogue; these interacts only re-enter the
// chain if a save/reload interrupts it). Each scene opens only after the previous chain
// scene's act2_s0NN_done flag and closes once its own is set, in chain order after
// act2_s044_done. Existing scenes 50, 52, 57, 60, 64-67 are gaps in the chain (their own
// entry paths are unchanged), so e.g. 51 opens after 49 and 68 after 63. Followon
// requirements in the JSON (53 after attended 52, 58 after 57, 61 after 60) are not
// enforced here or in the chain — see the caveat in content.ts. Labels are UI text
// shortened from the JSON headings, not prose. Scene 45 sits on the factory floor with
// 43/44; waking scenes 46-63 resume from the basement; dream scenes 68-72 from the
// crossroads by the Memory Palace hall.
// GM fix: full story order incl. existing scenes; each act2 scene triggers only after
// its predecessor is resolved (done|skipped|missed), followons 53/58/61 additionally
// require attended 52/57/60 (done, not missed/skipped/turned-away).
const ACT2_EXISTING: Record<number,string> = {50:"amber_lookbook",52:"anya_room",57:"amber_failed",60:"jess_door",64:"sarah_flyers",65:"riley_home",66:"lily_bench",67:"olivia_criticism"};
const ACT2_FOLLOWON: Record<number,number> = {53:52,58:57,61:60};
const act2Flag = (n: number) => `act2_s${String(n).padStart(3, "0")}_done`;
const act2Resolved = (s: Save, n: number): boolean => (ACT2_FOLLOWON[n] && act2Resolved(s, ACT2_FOLLOWON[n]) && !act2Attended(s, ACT2_FOLLOWON[n])) ? true
  : ACT2_EXISTING[n]
  ? Boolean(s.flags[ACT2_EXISTING[n]+"_done"] || s.flags[ACT2_EXISTING[n]+"_missed"])
  : Boolean(s.flags[act2Flag(n)] || s.flags[`act2_s${String(n).padStart(3,"0")}_skipped`]);
const act2Attended = (s: Save, n: number) => ACT2_EXISTING[n]
  ? Boolean(s.flags[ACT2_EXISTING[n]+"_done"]) && !s.flags[ACT2_EXISTING[n]+"_home_turnaway"]
  : Boolean(s.flags[act2Flag(n)]);
const ACT2_LABEL: Record<number, string> = {
  45: "White-light threshold", 46: "Awakening", 47: "Family dinner", 48: "Sarah's speech",
  49: "Bus downtown", 51: "Bus to Anya's", 53: "Talking about dreams", 54: "Bus home",
  55: "Returning home", 56: "Processing the day", 58: "After the failure", 59: "Under pressure",
  61: "After Jess leaves", 62: "Next morning", 63: "Conversation with Mom",
  68: "Returning to the dream", 69: "Approaching the palace", 70: "Hall of Memories",
  71: "First memories", 72: "Forgotten memories", 73: "Puppetmaster chamber",
  74: "Refuse to surrender", 75: "Lily's appearance", 76: "Defeating the Puppetmaster",
  77: "Awakening",
};
const act2Resume = (scenes: readonly number[], x: number, z: number): Interact[] =>
  scenes.map((n) => ({
    id: `act2-s${String(n).padStart(3, "0")}`, x, z, label: ACT2_LABEL[n],
    when: (s: Save) => act2Resolved(s, n - 1) && !act2Resolved(s, n)
      && (!ACT2_FOLLOWON[n] || act2Attended(s, ACT2_FOLLOWON[n])),
    run: "talk" as const, node: `act2_s${String(n).padStart(3, "0")}`,
  }));

// GM5 home pass triggers (83/93/134/166): in-play entry at each woman's place,
// in story order. Amber opens once Act II ends (act2_s077_done; scenes 78-82
// are unbuilt), each later home after the previous home scene resolves (pass
// or turn-away both set <node>_done, so a turned-away phase never soft-locks
// the chain). An already-issued invite flag also opens its trigger (old saves).
// The +20 home gate itself is enforced in store openTalk (gateTurnAway).
const homeResolved = (s: Save, node: string) =>
  Boolean(s.flags[`${node}_done`] || s.flags[`${node}_missed`] || s.flags[`${node}_turnaway`]);
// GM 261 legacy pass: _home_played, or a pre-played-flag save's
// _home_done without a turn-away (normalizeSave also stamps _home_played).
const homePass = (s: Save, who: string) =>
  Boolean(s.flags[`${who}_home_played`] || (s.flags[`${who}_home_done`] && !s.flags[`${who}_home_turnaway`]));
// rc51 GAP-25 split: formerly collapsed chains, now one node per scene
// at the approved approximate splits (Gabriel item 5, 2026-12-26).
// Group head -> the scenes its chain used to cover; normalizeSave uses
// this only to migrate legacy saves. No collapsed chains remain.
export const SPLIT_GROUPS: Readonly<Record<number, readonly number[]>> = {
  101: [101, 102], 103: [103, 104], 105: [105, 106, 107, 108, 109],
  110: [110, 111, 112], 116: [116, 117, 118, 119], 126: [126, 127],
  150: [150, 151], 153: [153, 154], 160: [160, 161], 162: [162, 163, 164],
  170: [170, 171, 172], 178: [178, 179], 182: [182, 183], 185: [185, 186],
  187: [187, 188], 189: [189, 190], 208: [208, 209],
};
/** No collapsed chains remain after the rc51 GAP-25 split. */
export const COLLAPSED_LAST: Readonly<Record<number, number>> = {};
/** Act number for a split-group scene (101-119 IV, 120-164 V, 165-172 VI, 173-190 VII, 191+ VIII). */
export function collapsedAct(n: number): number {
  return n <= 119 ? 4 : n <= 164 ? 5 : n <= 172 ? 6 : n <= 190 ? 7 : 8;
}
export const collapsedDoneFlag = (n: number) => `act${collapsedAct(n)}_s${String(n).padStart(3, "0")}_done`;
/** Bug Triage 341 legacy stamp: a collapsed chain finished post-rc24 (read by normalizeSave migration only). */
export const collapsedCompletionFlag = (n: number) => `collapsed_s${String(n).padStart(3, "0")}_done`;
// Pre-321 A2-A4: Act VIII v4.3.3 gates (repair >= +40, Olivia home >= +20).
// Turn-away resolves the gate scene, stamps explicit skip flags for the
// follow-on set, scores 0, and the story continues at the next live scene.
// ADAPTED lines approved by Gabriel 2026-12-26: Olivia scene 205 displays
// the Olivia 205 / Lily 214 approved lines in store.ts; other Act VIII gates
// resolve flags/skips only (story-batch6 502/503). Pass sets <who>_<kind>_played/_done via
// applyEffects when the chain's terminal Continue lands.
export type Act8Gate = { who: CharacterId; kind: "repair" | "home"; skip: readonly number[] };
export const ACT8_GATES: Readonly<Record<number, Act8Gate>> = {
  192: { who: "jess", kind: "repair", skip: [] },
  193: { who: "riley", kind: "repair", skip: [194] },
  195: { who: "sarah", kind: "repair", skip: [196] },
  197: { who: "olivia", kind: "repair", skip: [198, 199] },
  201: { who: "amber", kind: "repair", skip: [202, 203, 204] },
  205: { who: "olivia", kind: "home", skip: [206] },
  208: { who: "anya", kind: "repair", skip: [209, 210, 211] },
  214: { who: "lily", kind: "repair", skip: [215, 216] },
};
export function applyAct8TurnAway(save: Save, scene: number): Save {
  const gate = ACT8_GATES[scene];
  if (!gate) return save;
  const flags = { ...save.flags };
  flags[`${gate.who}_${gate.kind}_done`] = true;
  flags[`${gate.who}_${gate.kind}_turnaway`] = true;
  delete flags[`${gate.who}_${gate.kind}_played`];
  flags[`act8_s${pad3(scene)}_done`] = true;
  for (const n of gate.skip) flags[`act8_s${pad3(n)}_skipped`] = true;
  return { ...save, flags };
}
// GM 261-280 basement chain in scene-number order (156-157 after 155 even
// though the prose places them before 146-149; rc51 GAP-25 split scenes
// play in number order inside their former chain).
const ACT57_ORDER = [136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190] as const;
const act57Node = (n: number) => `act${n <= 164 ? 5 : n <= 172 ? 6 : 7}_s${String(n).padStart(3, "0")}`;
const act57When = (n: number) => (s: Save) => {
  if (s.flags[`${act57Node(n)}_done`]) return false;
  // 138 plays after 137 on a Lily pass, or straight after a 134 turn-away
  // (135-137 skipped; bridge line via content.ts resolveLine).
  // Bug281: the turn-away shortcut also requires 133 done (the gate was
  // actually reached); the pass path (137 done) is unchanged.
  if (n === 138) return Boolean(s.flags.act5_s137_done || (s.flags.lily_home_turnaway && s.flags.act5_s133_done));
  // 167-172 are Jess 166 pass-only follow-ons (v4.3.3 skip set); 173 then
  // opens after 172 (rc51 split; legacy 170-chain saves stamp 171/172 in
  // normalizeSave) or after a Jess turn-away past 165.
  // Bug282: 167 also requires 165 done, not a Jess home pass alone.
  if (n === 167) return homePass(s, "jess") && Boolean(s.flags.act6_s165_done);
  if (n === 173) return Boolean(s.flags.act6_s172_done || (s.flags.jess_home_turnaway && s.flags.act6_s165_done));
  const prev = n === 136 ? "act5_s135_done" : `${act57Node(ACT57_ORDER[ACT57_ORDER.indexOf(n as never) - 1])}_done`;
  return Boolean(s.flags[prev]);
};
// GM 281-300 basement chain, Act VIII in scene-number order (192 Jess call
// placed here even though the prose puts it inside L7499-L7621; rc51 split
// 208 -> 209 -> 210, and an Anya 208 turn-away skips 209-211; 205/206
// Olivia gate wired verbatim both chains, 206 after 205 done, no invented
// turn-away — pending in docs/story-review-queue.md).
const ACT8_ORDER = [191,192,193,194,195,196,197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216] as const;
const act8Node = (n: number) => `act8_s${String(n).padStart(3, "0")}`;
const act8When = (n: number) => (s: Save) => {
  if (s.flags[`${act8Node(n)}_done`] || s.flags[`${act8Node(n)}_skipped`]) return false;
  if (n === 191) return Boolean(s.flags.act7_s190_done); // rc51: 190 is its own scene (legacy 189-chain saves stamp it)
  // Pre-321: a skipped follow-on resolves the chain exactly like a done
  // scene, so the next live scene after a turn-away opens (195 after
  // Riley 193 turn-away skips 194, 200 after Olivia 197, 207 after 205...).
  const prev = ACT8_ORDER[ACT8_ORDER.indexOf(n as never) - 1];
  return Boolean(s.flags[`${act8Node(prev)}_done`] || s.flags[`${act8Node(prev)}_skipped`]);
};
// GM292 Act IX entry: scene 216 done for saves playing through Act VIII.
// Legacy bridge (re-entry only, no skip for new saves): a save that predates
// the Act VIII wiring and already started Act IX (any act9_s2xx_done) may
// re-enter 217 without 216; a save with only 189/Jess resolved must now
// play 191-216 first. See docs/story-review-queue.md.
const act9Started = (s: Save) => Object.entries(s.flags).some(([k, v]) => v && /^act(?:9|10)_s\d\d\d_done$/.test(k));
// Pre-321 A15: Act IX opens after scene 216 done OR after a Lily 214
// repair turn-away (215-216 skipped). A save that has not completed
// Act VIII (e.g. only 189/Jess resolved) stays blocked; the legacy
// bridge is re-entry only for saves already started in Act IX/X.
const act9Unlocked = (s: Save) =>
  // BT343: a legacy save that already started Act IX/X resumes even without
  // 189/216; a save that has not started Act IX and has not finished Act
  // VIII (216 or Lily 214 turn-away) stays blocked.
  Boolean(s.flags.act8_s216_done || s.flags.lily_repair_turnaway || act9Started(s));
const act9EntryWhen = (s: Save) => !s.flags.act9_s217_done && act9Unlocked(s);
// Pre-321: mid-Act IX/X reload resume — one trigger per scene 217-293,
// live only for the first unfinished scene once Act IX is unlocked, so a
// reload after 217 (dialogue node is session state) re-enters the chain
// instead of soft-locking. Completed scenes never replay.
const act9Node = (n: number) => `${n >= 256 ? "act10" : "act9"}_s${pad3(n)}`;
// BT342: Hold On skips 255 (act9_s255_skipped, never _done); skipped
// resolves 255 exactly like done, so 255 never replays and 256 opens.
const act9Resolved = (s: Save, n: number) =>
  Boolean(s.flags[`${act9Node(n)}_done`] || (n === 255 && s.flags.act9_s255_skipped));
const act9ResumeWhen = (n: number) => (s: Save) =>
  act9Unlocked(s) && !s.flags.act10_s293_done && !act9Resolved(s, n) &&
  (n === 217 || act9Resolved(s, n - 1)) &&
  // Bug448: Hold On prose (act9_hold_on_1..5) unfinished blocks the 256
  // resume; the hold-on trigger below replays it instead. BT342 stands:
  // 255 stays skipped, never done, never replayed.
  !(n === 256 && holdOnPending(s));
/** Bug448: Hold On chosen (255 skipped) but its prose chain not finished. */
export const holdOnPending = (s: Save) =>
  Boolean(s.flags.act9_s255_skipped && !s.flags.act9_hold_on_done && !s.flags.act10_s256_done);
export const holdOnResumeWhen = (s: Save) => act9Unlocked(s) && holdOnPending(s);
const homeWhen = (node: string, prereq: (s: Save) => boolean) => (s: Save) =>
  (prereq(s) || Boolean(s.flags[node])) && !homeResolved(s, node);

// GM 307-319: Acts III-VIII story triggers (generic "Scene N" before this
// slice; inventory in docs/scene-trigger-inventory.md). Gates are EXACTLY the
// pre-move gates; only the scene each trigger lives in (scene-places.ts) and
// its label (canon title + scene number) changed. Home gates 83/93/134/166
// keep their existing triggers below and are not in this list.
type StoryTriggerDef = { n: number; id: string; node: string; when: (s: Save) => boolean };
const pad3 = (n: number) => String(n).padStart(3, "0");
const act3When = (n: number) => (s: Save) =>
  Boolean(s.flags[n === 78 ? "act2_s077_done" : n === 85 ? "act3_s084_done" : `act3_s${pad3(n - 1)}_done`]) && // 88->89->90->91 (batch7 511)
  (n !== 85 || Boolean(s.flags.act3_s082_done)) && !s.flags[`act3_s${pad3(n)}_done`];
const STORY_TRIGGERS: StoryTriggerDef[] = [
  ...([78, 79, 80, 81, 82, 85, 86, 87, 88, 89, 90, 91, 92, 96, 97, 98, 99, 100] as const).map((n) => ({
    n, id: `act3-s${pad3(n)}`, node: `act3_s${pad3(n)}`, when: act3When(n),
  })),
  { n: 84, id: "act3-s084", node: "act3_s084", when: (s: Save) => Boolean(s.flags.act3_s082_done) && homeResolved(s, "amber_home") && !s.flags.act3_s084_done },
  { n: 94, id: "act3-s094", node: "act3_s094", when: (s: Save) => homePass(s, "sarah") && Boolean(s.flags.act3_s092_done) && !s.flags.act3_s094_done },
  { n: 95, id: "act3-s095", node: "act3_s095", when: (s: Save) => Boolean(s.flags.act3_s094_done || s.flags.sarah_home_turnaway) && Boolean(s.flags.act3_s092_done) && !s.flags.act3_s095_done },
  // Act IV-V in scene-number order (rc51 GAP-25 split: every scene has
  // its own trigger, gating on the previous scene's done flag).
  ...([101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133] as const).map((n, i, order) => {
    const act = n <= 119 ? 4 : 5;
    const prevN = order[i - 1];
    const prev = n === 101 ? "act3_s100_done" : `act${prevN <= 119 ? 4 : 5}_s${pad3(prevN)}_done`;
    return { n, id: `act${act}-s${pad3(n)}`, node: `act${act}_s${pad3(n)}`,
      when: (s: Save) => Boolean(s.flags[prev]) && !s.flags[`act${act}_s${pad3(n)}_done`] };
  }),
  { n: 135, id: "act5-s135", node: "act5_s135", when: (s: Save) => homePass(s, "lily") && Boolean(s.flags.act5_s133_done) && !s.flags.act5_s135_done },
  ...ACT57_ORDER.map((n) => ({ n, id: act57Node(n).replace("_s", "-s"), node: act57Node(n), when: act57When(n) })),
  ...ACT8_ORDER.map((n) => ({ n, id: act8Node(n).replace("_s", "-s"), node: act8Node(n), when: act8When(n) })),
];
// One prompt spot per playable scene, clear of the cast/home/exit prompts
// already there; 94/135 keep their pre-move spots.
const STORY_SPOT: Partial<Record<SceneId, { x: number; z: number }>> = {
  basement: { x: 0, z: 0.6 }, cafe: { x: -1.8, z: -0.6 }, laundry: { x: -2.2, z: -0.4 },
  theater: { x: 1.8, z: -0.6 }, argyle: { x: -1.8, z: -0.6 }, track: { x: -1.8, z: -0.6 },
  wells: { x: -1.8, z: -0.6 }, edgewater: { x: -1.8, z: -0.6 }, city: { x: 4, z: 4 },
  crossroads: { x: -1.6, z: 1.4 }, bronzeville: { x: 2, z: 10 }, store: { x: 1.8, z: -0.6 },
  factory: { x: 1.8, z: -0.2 }, train: { x: 0, z: 0 },
};
function storyInteracts(scene: SceneId): Interact[] {
  return STORY_TRIGGERS.filter((t) => triggerScene(t.n) === scene).map((t) => {
    const spot = t.n === 94 ? { x: 1.8, z: -0.6 } : t.n === 135 ? { x: 1.6, z: -0.4 }
      : STORY_SPOT[scene] ?? { x: 0, z: 0.6 };
    return { id: t.id, ...spot, label: sceneTriggerLabel(t.n), when: t.when, run: "talk" as const, node: t.node };
  });
}
/** True when a live Acts III-VIII story trigger waits inside `scene` (door guard).
 * BT345: a live home gate (83 cafe, 93 wells, 134 laundry, 166 track) counts
 * too, so an unmet woman's home gate is never behind a shut door. */
export function storyTriggerLiveIn(scene: SceneId, s: Save): boolean {
  return STORY_TRIGGERS.some((t) => triggerScene(t.n) === scene && SCENE_PLACES[t.n] && t.when(s)) ||
    HOME_TRIGGER_DEFS.some((h) => h.scene === scene && h.when(s));
}
/** BT344: while a door is open only via a live story trigger/home gate and
 * the resident is unmet (buildingOpen false), her cast prompt must not offer
 * the first date/room/gig meeting (greet_<who>). The story trigger itself
 * stays reachable; a met resident's greet is unchanged. */
export function residentFirstMeetingBlocked(scene: SceneId, who: CharacterId, s: Save): boolean {
  return !buildingOpen(who, s) && storyTriggerLiveIn(scene, s) && talkNode(who, s).startsWith("greet_");
}

/**
 * GM321: active-scene resolver — the next live Acts III-X story trigger
 * across all locations, derived from the existing `when` gates (story
 * triggers, home gates 83/93/134/166, Act IX/X resume). No new story
 * text: title/label are the canon Part 3 / Act IX-X titles. Skipped
 * scenes never resolve. Objective (322), map pin (323),
 * minimap pointer (324) and Journal line (325) all read this one
 * resolver so they cannot disagree (326).
 */
export type ActiveStoryScene = {
  scene: number;
  node: string;
  triggerId: string;
  title: string;
  label: string;
  /** Canon mapped place (scene-places.ts); "basement-fallback" stays basement. */
  place: string;
  /** Playable SceneId the trigger lives in. */
  playableScene: SceneId;
  x: number;
  z: number;
};
const HOME_TRIGGER_DEFS: { n: number; id: string; node: string; scene: SceneId; x: number; z: number; when: (s: Save) => boolean }[] = [
  { n: 83, id: "amber-home", node: "amber_home", scene: "cafe", x: 2.4, z: -1.55, when: homeWhen("amber_home", (s) => Boolean(s.flags.act3_s082_done)) },
  { n: 93, id: "sarah-home", node: "sarah_home", scene: "wells", x: 1.8, z: -1.6, when: homeWhen("sarah_home", (s) => Boolean(s.flags.act3_s092_done)) },
  { n: 134, id: "lily-home", node: "lily_home", scene: "laundry", x: 1.6, z: -1.4, when: (s) => Boolean(s.flags.act5_s133_done) && !homeResolved(s, "lily_home") },
  { n: 166, id: "jess-home", node: "jess_home", scene: "track", x: 1.8, z: -1.6, when: (s) => Boolean(s.flags.act6_s165_done) && !homeResolved(s, "jess_home") },
];
export function activeStoryScene(save: Save): ActiveStoryScene | null {
  const candidates: ActiveStoryScene[] = [];
  for (const t of STORY_TRIGGERS) {
    if (!t.when(save)) continue;
    const playableScene = triggerScene(t.n);
    const spot = t.n === 94 ? { x: 1.8, z: -0.6 } : t.n === 135 ? { x: 1.6, z: -0.4 }
      : STORY_SPOT[playableScene] ?? { x: 0, z: 0.6 };
    candidates.push({
      scene: t.n, node: t.node, triggerId: t.id,
      title: SCENE_PLACES[t.n]?.title ?? `Scene ${t.n}`,
      label: sceneTriggerLabel(t.n),
      place: SCENE_PLACES[t.n]?.place ?? "basement-fallback",
      playableScene, ...spot,
    });
  }
  for (const h of HOME_TRIGGER_DEFS) {
    if (!h.when(save)) continue;
    candidates.push({
      scene: h.n, node: h.node, triggerId: h.id,
      title: SCENE_PLACES[h.n]?.title ?? `Scene ${h.n}`,
      label: sceneTriggerLabel(h.n),
      place: SCENE_PLACES[h.n]?.place ?? h.scene,
      playableScene: h.scene, x: h.x, z: h.z,
    });
  }
  if (holdOnResumeWhen(save)) {
    // Bug448 + story-batch6 513: first unfinished is the Hold On passage
    // (255 skipped); the label names it (neutral system label, no invented
    // prose), not scene 256's title.
    candidates.push({
      scene: 256, node: "act9_hold_on_1", triggerId: "act9-hold-on-resume",
      title: "Hold On",
      label: "Hold On",
      place: "basement", playableScene: "basement", x: -1.2, z: 0.6,
    });
  }
  for (let n = 217; n <= 293; n++) {
    if (!act9ResumeWhen(n)(save)) continue;
    const title = ACT9_10_SCENES.find((r) => r.scene === n)?.title ?? `Scene ${n}`;
    candidates.push({
      scene: n, node: act9Node(n), triggerId: n === 217 ? "act9-entry" : `act9-resume-${n}`,
      title, label: `${title} (Scene ${n})`,
      place: "basement", playableScene: "basement", x: -1.2, z: 0.6,
    });
    break; // only the first unfinished Act IX/X scene can be live
  }
  candidates.sort((a, b) => a.scene - b.scene);
  return candidates[0] ?? null;
}
/** GM324: compass bearing (deg, 0 = north/-z, clockwise) + distance to a point. */
/** GM401: interior/basement story pointer. The waking minimap only covers
 * city/bronzeville; inside a playable interior the HUD shows this pointer
 * instead when the active trigger lives in the current scene. Reads the
 * same activeStoryScene resolver as objective/map/Journal (GM321-326). */
export const INTERIOR_POINTER_SCENES: readonly SceneId[] = [
  "basement", "store", "theater", "laundry", "cafe", "argyle", "track", "wells", "edgewater",
  // GM441: crossroads story triggers get the same pointer agreement.
  "crossroads",
];
export type InteriorStoryPointer = {
  scene: number; title: string; label: string; playableScene: SceneId;
  bearing: number; distance: number; direction: string;
};
export function interiorStoryPointer(
  save: Save, pos: { x: number; z: number },
): InteriorStoryPointer | null {
  if (!INTERIOR_POINTER_SCENES.includes(save.scene)) return null;
  const active = activeStoryScene(save);
  if (!active || active.playableScene !== save.scene) return null;
  const c = compassTo(pos, active);
  return {
    scene: active.scene, title: active.title, label: active.label,
    playableScene: active.playableScene,
    bearing: c.bearing, distance: c.distance, direction: c.label,
  };
}
export function compassTo(from: { x: number; z: number }, to: { x: number; z: number }): { bearing: number; distance: number; label: string } {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const distance = Math.hypot(dx, dz);
  const bearing = ((Math.atan2(dx, -dz) * 180) / Math.PI + 360) % 360;
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return { bearing, distance, label: distance < 0.05 ? "here" : dirs[Math.round(bearing / 45) % 8] };
}

export function interacts(scene: SceneId): Interact[] {
  if (scene === "bronzeville") {
    return [
      ...storyInteracts("bronzeville"),
      {
        id: "door",
        ...BUNGALOW_DOOR,
        label: "Basement door",
        when: () => true,
        run: "travel",
        scene: "basement",
      },
      {
        id: "door",
        ...DOOR_APPROACH,
        label: "Basement door",
        when: () => true,
        run: "travel",
        scene: "basement",
      },
      {
        id: "parents-door",
        x: -8.8,
        z: 2.35,
        reach: 2.4,
        label: "Parents' house",
        when: () => true,
        run: "travel",
        scene: "parents",
      },
      {
        id: "mom-after",
        x: -5.3,
        z: 6.1,
        label: "Mom",
        when: (s) => momAwake(s.slot) && Boolean(s.flags.mirror_dead) && !s.flags.mom_heard_it,
        run: "talk",
        node: "mom_after",
      },
      {
        id: "mom",
        x: -5.3,
        z: 6.1,
        label: "Mom",
        when: (s) => momAwake(s.slot) && !(s.flags.mirror_dead && !s.flags.mom_heard_it),
        run: "talk",
        node: "mom",
      },
      {
        id: "ade-after",
        x: 5.1,
        z: -6,
        label: "Mr. Adeyemi",
        when: (s) => Boolean(s.flags.mirror_dead) && !s.flags.neighbor_heard,
        run: "talk",
        node: "neighbor_after",
      },
      {
        id: "ade",
        x: 5.1,
        z: -6,
        label: "Mr. Adeyemi",
        when: (s) => !(s.flags.mirror_dead && !s.flags.neighbor_heard),
        run: "talk",
        node: "neighbor",
      },
      {
        id: "paper",
        x: -5.2,
        z: -8,
        label: "Paper box",
        when: () => true,
        run: "talk",
        node: "paper",
      },
      {
        id: "store",
        x: 5.5,
        z: -21,
        label: "Corner store",
        when: () => true,
        run: "travel",
        scene: "store",
      },
      { id: "l", x: 0.1, z: -33, label: "L map", when: () => true, run: "map" },
      {
        id: "city-gate",
        x: 0.2,
        z: 22,
        label: "City streets",
        when: () => true,
        run: "travel",
        scene: "city",
      },
    ];
  }
  if (scene === "basement") {
    return [
      {
        id: "pc",
        x: 2.5,
        z: -1.7,
        label: "Computer",
        when: () => true,
        run: "talk",
        node: "computer",
      },
      {
        id: "drawer",
        x: 3.2,
        z: -0.2,
        label: "Desk drawer",
        when: (s) => !s.flags.found_stone,
        run: "talk",
        node: "drawer",
      },
      {
        id: "bed-day",
        x: -2.4,
        z: -1.8,
        label: "Bed",
        when: (s) => s.slot !== "night" && !isLate(s.slot),
        run: "talk",
        node: "bed_day",
      },
      {
        id: "bed-night",
        x: -2.4,
        z: -1.8,
        label: "The crack",
        when: (s) => (s.slot === "night" || isLate(s.slot)) && !s.flags.moth_dead,
        run: "talk",
        node: "bed_night",
      },
      {
        id: "bed-back",
        x: -2.4,
        z: -1.8,
        label: "Sleeping crack",
        when: (s) => (s.slot === "night" || isLate(s.slot)) && Boolean(s.flags.moth_dead),
        run: "talk",
        node: "bed_return",
      },
      // Tasks 122-135 resume points: waking Act II scenes 46-63, gated in chain
      // order (see act2Resume above); at most one is live at a time.
      ...act2Resume([46, 47, 48, 49, 51, 53, 54, 55, 56, 58, 59, 61, 62, 63, 77], 0, 0.6),
      // GM 310-318: Acts III-VIII triggers whose canon place is the basement
      // (or basement-fallback) live here; the rest moved to their mapped
      // scenes (storyInteracts / scene-places.ts), same gates.
      ...storyInteracts("basement"),
      // GM292: Act IX entry after scene 216 (legacy Act-IX-started bridge
      // in act9EntryWhen above; no Act VIII skip for new saves).
      // Pre-321: entry (217) + mid-Act IX/X resume triggers (218-293);
      // exactly one is live at a time (act9ResumeWhen).
      ...Array.from({ length: 293 - 217 + 1 }, (_, i) => 217 + i).map((n) => ({
        id: n === 217 ? "act9-entry" : `act9-resume-${n}`, x: -1.2, z: 0.6,
        label: "The crack — deeper", when: act9ResumeWhen(n), run: "talk" as const, node: act9Node(n),
      })),
      // Bug448: reload during Hold On prose resumes act9_hold_on_1..5.
      { id: "act9-hold-on-resume", x: -1.2, z: 0.6, label: "The crack — deeper",
        when: holdOnResumeWhen, run: "talk" as const, node: "act9_hold_on_1" },
      {
        id: "up",
        x: 0,
        z: 2.7,
        label: "Up to the street",
        when: () => true,
        run: "travel",
        scene: "bronzeville",
      },
    ];
  }
  if (scene === "parents") {
    return [
      {
        id: "out",
        x: 0,
        z: 2.7,
        label: "Back outside",
        when: () => true,
        run: "travel",
        scene: "bronzeville",
      },
    ];
  }
  if (scene === "store") {
    return [
      ...storyInteracts("store"),
      {
        id: "clerk",
        x: 0,
        z: -1.9,
        label: "Clerk",
        when: () => true,
        run: "talk",
        node: "clerk",
      },
      {
        id: "out",
        x: 0,
        z: 2.5,
        label: "Street",
        when: () => true,
        run: "travel",
        scene: "bronzeville",
      },
    ];
  }
  if (scene === "theater") {
    return [
      ...storyInteracts("theater"),
      { id: "riley", x: 0, z: -2.2, label: "Riley", when: () => true, run: "talk", cast: "riley" },
      {
        id: "out",
        x: 0,
        z: 4.2,
        label: "Back to the street",
        when: () => true,
        run: "travel",
        scene: "city",
      },
    ];
  }
  if (scene === "laundry") {
    return [
      { id: "lily", x: -1.2, z: -1.4, label: "Lily", when: () => true, run: "talk", cast: "lily" },
      { id: "lily-home", x: 1.6, z: -1.4, label: sceneTriggerLabel(134) /* GM396 canon title */, when: (s) => Boolean(s.flags.act5_s133_done) && !homeResolved(s, "lily_home"), run: "talk", node: "lily_home" },
      ...storyInteracts("laundry"),
      {
        id: "out",
        x: 0,
        z: 2.8,
        label: "Back to the street",
        when: () => true,
        run: "travel",
        scene: "city",
      },
    ];
  }
  if (scene === "cafe") {
    return [
      ...storyInteracts("cafe"),
      {
        id: "amber",
        // Matches Amber in world.tsx Interior (moved off Alex's entry line).
        x: 0.85,
        z: -1.55,
        label: "Amber",
        when: () => true,
        run: "talk",
        cast: "amber",
      },
      { id: "amber-home", x: 2.4, z: -1.55, label: sceneTriggerLabel(83) /* GM396 canon title */, when: homeWhen("amber_home", (s) => Boolean(s.flags.act3_s082_done)), run: "talk", node: "amber_home" },
      {
        id: "out",
        x: 0,
        z: 3,
        label: "Back to the L",
        when: () => true,
        run: "travel",
        scene: "city",
      },
    ];
  }
  if (scene === "argyle" || scene === "track" || scene === "wells" || scene === "edgewater") {
    const who =
      scene === "argyle"
        ? { id: "anya" as const, label: "Anya" }
        : scene === "track"
          ? { id: "jess" as const, label: "Jess" }
          : scene === "wells"
            ? { id: "sarah" as const, label: "Sarah" }
            : { id: "olivia" as const, label: "Olivia" };
    return [
      ...storyInteracts(scene),
      {
        id: who.id,
        x: 0.2,
        z: -1.6,
        label: who.label,
        when: () => true,
        run: "talk",
        cast: who.id,
      },
      ...(scene === "wells"
        ? [{ id: "sarah-home", x: 1.8, z: -1.6, label: sceneTriggerLabel(93) /* GM396 canon title */, when: homeWhen("sarah_home", (s: Save) => Boolean(s.flags.act3_s092_done)), run: "talk" as const, node: "sarah_home" }]
        : scene === "track"
          ? [{ id: "jess-home", x: 1.8, z: -1.6, label: sceneTriggerLabel(166) /* GM396 canon title */, when: (s: Save) => Boolean(s.flags.act6_s165_done) && !homeResolved(s, "jess_home"), run: "talk" as const, node: "jess_home" }]
          : []),
      {
        id: "out",
        x: 0,
        z: 3,
        label: "Back to the L",
        when: () => true,
        run: "travel",
        scene: "city",
      },
    ];
  }
  if (scene === "city") {
    const pads: Interact[] = [
      {
        id: "home-gate",
        x: 0,
        z: 100 * GRID_SCALE,
        label: "Home block",
        when: () => true,
        run: "travel",
        scene: "bronzeville",
      },
      {
        id: "board",
        x: 8,
        z: 8,
        label: "Cork board",
        when: () => true,
        run: "talk",
        node: "board",
      },
      { id: "jobs", x: -8, z: 8, label: "Shift card", when: () => true, run: "talk", node: "jobs" },
      {
        id: "park",
        x: 0,
        z: 12,
        label: "Park the car",
        when: (s) => Boolean(s.drive),
        run: "talk",
        node: "park",
      },
      {
        id: "hill",
        x: -8,
        z: -14,
        label: "The rise",
        when: () => true,
        run: "talk",
        node: "hill",
      },
      {
        id: "plaque",
        x: 8,
        z: -14,
        label: "Scratched brick",
        when: () => true,
        run: "talk",
        node: "plaque",
      },
      {
        id: "alley",
        x: 12,
        z: 44,
        label: "Alley cut",
        when: (s) => invested(s, "dex"),
        run: "talk",
        node: "alley",
      },
    ];
    for (const ward of WARDS) {
      pads.push({
        id: `l-${ward.id}`,
        x: ward.x,
        z: ward.z,
        label: `L · ${ward.name}`,
        when: () => true,
        run: "map",
      });
    }
    for (const door of DOORS) {
      // GM310-317 reachability: a live story trigger inside never sits
      // behind a shut door (rank-gated Beverly door keeps its rank rule).
      const open = (s: Save) => buildingOpen(door.who, s, door.rank ?? 0) ||
        (!door.rank && storyTriggerLiveIn(door.scene, s));
      pads.push({
        id: `door-${door.id}`,
        x: door.x,
        z: door.z,
        label: door.label,
        when: (s) => open(s),
        run: "travel",
        scene: door.scene,
        door: door.id,
      });
      pads.push({
        id: `shut-${door.id}`,
        x: door.x,
        z: door.z,
        label: `${door.label} · shut`,
        when: (s) => !open(s),
        run: "talk",
        node: door.id === "beverly" ? "locked_beverly" : `locked_${door.who}`,
      });
      if (
        door.id === "theater" ||
        door.id === "laundry" ||
        door.id === "cafe" ||
        door.id === "argyle" ||
        door.id === "track" ||
        door.id === "wells" ||
        door.id === "edgewater"
      ) {
        pads.push({
          id: `quest-${door.who}`,
          x: door.x,
          z: door.z + 1.5,
          label: "Errand",
          when: (s) => Boolean(questTurn(`q_${door.who}`, s)),
          run: "talk",
          node: `q_${door.who}_turn`,
        });
        pads.push({
          id: `drive-${door.who}`,
          x: door.x + 2.2,
          z: door.z,
          label: "Her car",
          when: (s) => (s.ranks?.[door.who] ?? 0) >= 5 && !s.drive && open(s),
          run: "talk",
          node: `drive_${door.who}`,
        });
      }
    }
    for (const hood of HOODS) {
      pads.push({
        id: `hood-${hood.id}`,
        x: hood.x,
        z: hood.z,
        label: hood.name,
        when: () => true,
        run: "talk",
        node: `hood_${hood.id}`,
      });
    }
    pads.push(...storyInteracts("city"));
    return pads;
  }
  if (scene === "train") {
    return [
      ...storyInteracts("train"),
      {
        id: "off",
        x: 0,
        z: 1.6,
        label: "Step off",
        when: () => true,
        run: "travel",
        scene: "city",
      },
      { id: "map", x: 0, z: -1.2, label: "Route map", when: () => true, run: "map" },
    ];
  }
  if (scene === "dungeon") return [];
  if (scene === "crossroads") {
    return [
      ...storyInteracts("crossroads"),
      {
        id: "alexa",
        x: 0,
        z: 0.4,
        label: "Alexa",
        when: (s) => !s.flags.alexa_met,
        run: "talk",
        node: "alexa_intro",
      },
      {
        id: "alexa2",
        x: 0,
        z: 0.4,
        label: "Alexa",
        when: (s) => Boolean(s.flags.alexa_met),
        run: "talk",
        node: "alexa_again",
      },
      {
        id: "fact",
        x: 0,
        z: -4.6,
        label: "Old factory floor",
        when: () => true,
        run: "travel",
        scene: "factory",
      },
      {
        id: "wake",
        x: 0,
        z: 5.2,
        label: "Wake",
        when: () => true,
        run: "travel",
        scene: "basement",
      },
      {
        id: "north-hall",
        x: 0,
        z: -2.6,
        label: "Dream Factory",
        when: () => true,
        run: "talk",
        node: "dream_pad_factory",
      },
      {
        id: "east-hall",
        x: 2.8,
        z: 0.2,
        label: "Memory Palace",
        when: () => true,
        run: "talk",
        node: "dream_pad_palace",
      },
      {
        id: "south-hall",
        x: 0,
        z: 3.2,
        label: "Subconscious Labyrinth",
        // Hidden until its gate opens, so day 1 doesn't advertise a hall that comes later.
        when: (s) => Boolean(s.flags.dung_palace),
        run: "talk",
        node: "dream_pad_labyrinth",
      },
      {
        id: "west-hall",
        x: -2.8,
        z: 0.2,
        label: "Nightmare Realm",
        // Hidden until its gate opens, so day 1 doesn't advertise a hall that comes later.
        when: (s) => Boolean(s.flags.dung_labyrinth),
        run: "talk",
        node: "dream_pad_nightmare",
      },
      // Tasks 136-140 resume points: dream Act II scenes 68-72 by the Memory
      // Palace hall, gated in chain order after scene 63 (see act2Resume above).
      ...act2Resume([68, 69, 70, 71, 72, 73, 74, 75, 76], 2.8, 1.4),
      {
        id: "stall",
        x: 2.2,
        z: 2.2,
        label: "Dream stall",
        when: () => true,
        run: "talk",
        node: "dream_shop",
      },
    ];
  }
  return [
    ...storyInteracts("factory"),
    {
      // GM batch 3, tasks 116-118: first factory entry after meeting Alexa plays
      // scenes 39 -> 40 -> 41 -> mirror_gate (scene 42). Gated on alexa_met so the
      // approach never fires before the crossroads intro; once 39 is done it is gone.
      id: "act2-approach",
      x: 0,
      z: 1.35,
      label: "Approach the Dream Factory",
      when: (s) => Boolean(s.flags.alexa_met) && !s.flags.act2_s039_done && !s.flags.mirror_dead,
      run: "talk",
      node: "act2_s039",
    },
    {
      // Resume points if a save/reload interrupts the 39 -> 40 -> 41 chain mid-way.
      id: "act2-entrance",
      x: 0,
      z: 1.35,
      label: "Dream Factory entrance",
      when: (s) => Boolean(s.flags.act2_s039_done) && !s.flags.act2_s040_done && !s.flags.mirror_dead,
      run: "talk",
      node: "act2_s040",
    },
    {
      id: "act2-hallway",
      x: 0,
      z: 1.35,
      label: "Dream Factory hallway",
      when: (s) => Boolean(s.flags.act2_s040_done) && !s.flags.act2_s041_done && !s.flags.mirror_dead,
      run: "talk",
      node: "act2_s041",
    },
    {
      id: "moth",
      x: 0,
      z: -0.2,
      label: "Glitch moth",
      when: (s) => !s.flags.moth_dead,
      run: "talk",
      node: "moth_gate",
    },
    {
      id: "mirror",
      x: 0,
      z: -0.2,
      label: "Mirror self",
      when: (s) => Boolean(s.flags.moth_dead) && !s.flags.mirror_dead,
      run: "talk",
      node: "mirror_gate",
    },
    {
      // Tasks 119/120: after mirror_dead, scene 43 (Real Alex prose; identification
      // pending confirmation, combat hook flag pending confirmation — the fight
      // already exists on floor 5, no second fight) chains into scene 44.
      id: "act2-real-alex",
      x: 0,
      z: -0.2,
      label: "Real Alex",
      when: (s) => Boolean(s.flags.mirror_dead) && !s.flags.act2_s043_done,
      run: "talk",
      node: "act2_s043",
    },
    {
      id: "act2-reality-door",
      x: 0,
      z: -0.2,
      label: "Reality door",
      when: (s) => Boolean(s.flags.act2_s043_done) && !s.flags.act2_s044_done,
      run: "talk",
      node: "act2_s044",
    },
    {
      // Task 121: scene 45 (identification pending confirmation, like 43/44) opens
      // after act2_s044_done and chains on through 46-72 (content.ts); waking and
      // Memory Palace resume points live in the basement/crossroads lists above.
      id: "act2-s045",
      x: 0,
      z: -0.2,
      label: "White-light threshold",
      when: (s) => Boolean(s.flags.act2_s044_done) && !s.flags.act2_s045_done,
      run: "talk",
      node: "act2_s045",
    },
    {
      id: "quiet",
      x: 0,
      z: -0.2,
      label: "Quiet floor",
      // GM5: restored to act2_s044_done (the Reality door). It shares this spot
      // with the scene 45 resume point above, which is listed first, so nearest()
      // keeps offering scene 45 until it resolves, then the Quiet floor.
      when: (s) => Boolean(s.flags.act2_s044_done) && Boolean(s.flags.mirror_dead),
      run: "talk",
      node: "factory_quiet",
    },
    {
      id: "back",
      x: 0,
      z: 7,
      label: "Crossroads",
      when: () => true,
      run: "travel",
      scene: "crossroads",
    },
  ];
}

export function nearest(scene: SceneId, save: Save, x: number, z: number): Interact | null {
  let best: Interact | null = null;
  let bestD = Infinity;
  for (const item of interacts(scene)) {
    if (item.cast && residentFirstMeetingBlocked(scene, item.cast, save)) continue; // BT344
    const live: Interact = item.cast
      ? {
          ...item,
          node: talkNode(item.cast, save),
          label: talkNode(item.cast, save).startsWith("away_") ? "Nobody here" : item.label,
        }
      : item;
    if (!live.when(save)) continue;
    const d = Math.hypot(live.x - x, live.z - z);
    if (d < (live.reach ?? 1.85) && d < bestD) {
      best = live;
      bestD = d;
    }
  }
  return best;
}

/**
 * rc5-bal6 (PF): the crossroads line says "step on ... the amber disc to wake", but stepping on it only showed a
 * Wake button for the ~2 m of the prompt reach, and a held W/S carried Alex past it. Standing on the disc itself
 * (inside its 0.6 m ring) now wakes, the same travel the Wake button runs. Returns the wake target or null.
 */
export const WAKE_DISC_R = 0.6;
export function wakeDiscAt(scene: SceneId, x: number, z: number): SceneId | null {
  if (scene !== "crossroads") return null;
  const wake = interacts(scene).find((i) => i.id === "wake");
  if (!wake?.scene) return null;
  return Math.hypot(x - wake.x, z - wake.z) <= WAKE_DISC_R ? wake.scene : null;
}

/** Where the door hint points from the street: just inside the alley mouth, clear of the shrub and brick block. */
export const ALLEY_MOUTH = { x: -6.6, z: -2.2 };
/** Street-side door beacon (world.tsx): on the pavement at the alley mouth, in clear view from the Start spawn. */
export const DOOR_BEACON = { x: -6.2, z: -2.2 };
const ARROWS = ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"] as const;

/**
 * Objective hint until Alex first goes down to the basement: metres to the foot of the porch steps (where the
 * Basement door prompt shows) and an arrow relative to the view (yaw = sim.yaw + sim.orbit). Null once the
 * prompt is up or off the street.
 */
export function doorHint(
  save: Save,
  x: number,
  z: number,
  yaw: number,
): { m: number; arrow: (typeof ARROWS)[number] } | null {
  if (save.scene !== "bronzeville" || save.flags.been_basement || save.flags.saw_computer)
    return null;
  if (nearest("bronzeville", save, x, z)?.id === "door") return null;
  // West of the street (x < -6.4) is lots and alleys: the porch alley aims at the steps, any other one back out
  // to the street first (north first beside the L station); from the street, the alley mouth.
  const lots = x < -6.4;
  const alley = lots && z > -4.3 && z < -0.45;
  const out = z < -30.2 ? { x, z: -29.5 } : { x: -5.5, z };
  const aim = alley ? BASEMENT_RETURN : lots ? out : ALLEY_MOUTH;
  const vx = aim.x - x;
  const vz = aim.z - z;
  const ahead = -Math.sin(yaw) * vx - Math.cos(yaw) * vz;
  const right = Math.cos(yaw) * vx - Math.sin(yaw) * vz;
  const i = (Math.round(Math.atan2(right, ahead) / (Math.PI / 4)) + 8) % 8;
  return {
    m: Math.round(Math.hypot(BASEMENT_RETURN.x - x, BASEMENT_RETURN.z - z)),
    arrow: ARROWS[i],
  };
}

/** Phone beats stripped with the legacy padding (2026-12-26); never ready. */
export const LEGACY_STRIPPED_BEATS: ReadonlySet<string> = new Set([
  "amber_2_stood", "amber_2_flirt", "amber_2_person",
  "lily_2_fold", "lily_2_beans", "lily_2_job",
  "olivia_2_spine", "olivia_2_job",
]);

export function beatReady(save: Save, beat: PhoneBeat): boolean {
  if (LEGACY_STRIPPED_BEATS.has(beat.id)) return false;
  if (beat.id === "anya_2" && !anyaInviteReady(save as any)) return false;
  if (beat.id === "riley_home_invite") return rileyInviteReady(save as any) && !save.flags.riley_home && !save.phoneChoices[beat.id];
  const prev = invitePrevResolved(save as any, beat.id);
  if (prev != null) { const node = beat.id.replace("_invite", ""); return prev && !save.flags[node] && !save.flags[node + "_done"] && !save.flags[node + "_missed"]; }
  if (beat.dayMin && save.day < beat.dayMin) return false;
  if (beat.needFlag && !save.flags[beat.needFlag]) return false;
  if (beat.blockFlag && save.flags[beat.blockFlag]) return false;
  if (beat.hideFlag && save.flags[beat.hideFlag]) return false;
  if (beat.hideAny?.some((id) => save.flags[id])) return false;
  return true;
}

/** GM333: first ready, unanswered, UNREAD beat (the unread marker). */
export function pendingPhone(save: Save, beats: PhoneBeat[]): PhoneBeat | null {
  for (const beat of beats) {
    if (save.phoneChoices[beat.id]) continue;
    if (save.phoneRead?.[beat.id]) continue;
    if (!beatReady(save, beat)) continue;
    return beat;
  }
  return null;
}
/** First ready, unanswered beat whether read or not (reply availability). */
export function readyPhone(save: Save, beats: PhoneBeat[]): PhoneBeat | null {
  for (const beat of beats) {
    if (save.phoneChoices[beat.id]) continue;
    if (!beatReady(save, beat)) continue;
    return beat;
  }
  return null;
}
