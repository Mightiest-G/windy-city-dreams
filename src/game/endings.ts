// Endings (GDD §7.1), ported from the approved local build (wcd-fixes endings.ts). All values: endings.data.ts.
// Affinity math (scale, bands, gates, extras, migration) is in affinity.ts.
//
// Grok wiring (adv-4): save.tally collects the special-ending inputs. earned = positive money effects (jobs,
// quests, shifts); dreamDays = dream days per isDreamDay (Proposal, pending user; counted at sleep); noShows = the
// -15 no-shows actually applied (Grok's -6 misses only behind COUNT_GROK_PROMISE_NOSHOWS, default off); leaves =
// pop-up Leaves (dialogue v2); firstMet (in-person meeting order) and skippableAttended come from attendScene. Nothing plays an ending yet: scenes 253-255 (the Alexa choice) and the
// ending scenes 288-293 have no content in Grok's build, so selectEnding is the evaluation and the Notes panel
// shows what it would pick today.
import { band, type Band } from "./affinity";
import {
  DREAM_DAY,
  ENDINGS_CONFIG,
  PER_WOMAN_NEEDS_MET,
  LAST_ROUTE_SCENE,
  REFUSE_RULE,
  SACRIFICE_FLAG,
  SPECIAL_RULES,
  STAYS_ASLEEP,
  TRUE_RULE,
  WOMEN,
  type EndingId,
  type EndingsConfig,
} from "./endings.data";
import { GROK_SCENES, isSkippable, sceneRow } from "./scenes";
import type { CharacterId, Effect, Save, Tally } from "./types";

export function emptyTally(): Tally {
  return { earned: 0, dreamDays: 0, leaves: 0, noShows: 0, skippableAttended: [], firstMet: [], today: { day: 0, dreamPhases: 0, skipped: false } };
}

/** The tally's per-day record for `day` (a fresh one when the stored record is for another day). */
function todayOf(t: Tally, day: number): Tally["today"] {
  return t.today.day === day ? t.today : { day, dreamPhases: 0, skipped: false };
}

/** A counted -15 no-show (or, with COUNT_GROK_PROMISE_NOSHOWS, a Grok miss): +n no-shows and today is "skipped". */
export function countNoShow(t: Tally, day: number, n = 1): Tally {
  if (n <= 0) return t;
  return { ...t, noShows: t.noShows + n, today: { ...todayOf(t, day), skipped: true } };
}

/** A pop-up Leave: +1 leave and today is "skipped". */
export function countLeave(t: Tally, day: number): Tally {
  return { ...t, leaves: t.leaves + 1, today: { ...todayOf(t, day), skipped: true } };
}

/** One day phase spent in the dream (the clock moved on while Alex was in a dream scene). */
export function countDreamPhase(t: Tally, day: number): Tally {
  const d = todayOf(t, day);
  return { ...t, today: { ...d, dreamPhases: d.dreamPhases + 1 } };
}

/** Proposal, pending user (endings.data.ts DREAM_DAY): was `day` a dream day? */
export function isDreamDay(t: Tally, day: number): boolean {
  const d = todayOf(t, day);
  return d.skipped || d.dreamPhases >= DREAM_DAY.mostPhases;
}

/** Fills a missing or partial tally (old saves); drops non-numbers and unknown names. Same object when complete. */
export function normalizeTally(t: unknown): Tally {
  const base = emptyTally();
  if (!t || typeof t !== "object") return base;
  const r = t as Partial<Tally>;
  const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
  const scenes = Array.isArray(r.skippableAttended) ? r.skippableAttended.filter((n) => typeof n === "number") : [];
  const met = Array.isArray(r.firstMet) ? r.firstMet.filter((w): w is CharacterId => WOMEN.includes(w)) : [];
  const d = r.today && typeof r.today === "object" ? r.today : null;
  const today =
    d && typeof d.day === "number" && typeof d.dreamPhases === "number" && typeof d.skipped === "boolean"
      ? d
      : base.today;
  const out: Tally = {
    earned: num(r.earned),
    dreamDays: num(r.dreamDays),
    leaves: num(r.leaves),
    noShows: num(r.noShows),
    skippableAttended: scenes,
    firstMet: met,
    today,
  };
  const same =
    out.earned === r.earned &&
    out.dreamDays === r.dreamDays &&
    out.leaves === r.leaves &&
    out.noShows === r.noShows &&
    scenes.length === r.skippableAttended?.length &&
    met.length === r.firstMet?.length &&
    today === r.today;
  return same ? (t as Tally) : out;
}

/** TRUE (§7.1(e) L269): Alexa sacrificed AND every woman >= +320, and not TRUE_LOCKED. */
export function trueQualifies(save: Pick<Save, "flags" | "affinity">): boolean {
  if (save.flags[REFUSE_RULE.lockFlag]) return false;
  if (!save.flags[SACRIFICE_FLAG]) return false;
  return WOMEN.every((w) => (save.affinity[w] ?? 0) >= TRUE_RULE.minAffinityAll);
}

/** Death's toll (§7.1(h) L321): positive -> trunc(a x 0.85), floored at 0; zero and negative unchanged. */
export function tollAffinity(a: number): number {
  if (!(a > 0)) return a;
  // round to 1e-6 first so 340 x 0.85 = 288.99999999999997 still truncates to 289
  return Math.max(REFUSE_RULE.tollFloor, Math.trunc(Math.round(a * REFUSE_RULE.tollKeep * 1e6) / 1e6));
}

/**
 * Refuse at 253-255 (§7.1(h) L307, L319, L321): TRUE_LOCKED, toll once (DEATH_TOLL_TAKEN), journal wiped,
 * XP / spent points (levels) / bonus stats / Dreamstones kept. A save that already chose is returned unchanged.
 */
export function refuseAlexa(save: Save): Save {
  if (save.flags[SACRIFICE_FLAG] || save.flags[REFUSE_RULE.refusedFlag]) return save;
  const affinity = { ...save.affinity };
  if (!save.flags[REFUSE_RULE.tollFlag]) for (const w of WOMEN) affinity[w] = tollAffinity(affinity[w] ?? 0);
  return {
    ...save,
    affinity,
    journal: REFUSE_RULE.wipeJournal ? [] : save.journal,
    flags: {
      ...save.flags,
      [REFUSE_RULE.refusedFlag]: true,
      [REFUSE_RULE.lockFlag]: true,
      [REFUSE_RULE.tollFlag]: true,
    },
  };
}

/** Sacrifice Alexa to Death (§7.1(e)): the TRUE choice. No-op once either choice is made. */
export function sacrificeAlexa(save: Save): Save {
  if (save.flags[SACRIFICE_FLAG] || save.flags[REFUSE_RULE.refusedFlag]) return save;
  return { ...save, flags: { ...save.flags, [SACRIFICE_FLAG]: true } };
}

/** Cosmic fight rewards: none after Refuse (L319). The cosmic fight itself is not in the build yet. */
export function cosmicFightRewards(save: Pick<Save, "flags">, rewards: Effect[]): Effect[] {
  return REFUSE_RULE.noCosmicReward && save.flags[REFUSE_RULE.refusedFlag] ? [] : rewards;
}

/**
 * Manual-save load (L316, OPEN): with refuseReversibleFromManualSave false, a Refuse recorded in the ledger
 * stays: TRUE_LOCKED is re-applied to the loaded save (the toll is not re-applied to pre-choice affinity).
 */
export function reconcileManualLoad(loaded: Save, ledger: { trueLocked: boolean } | null, cfg: EndingsConfig = ENDINGS_CONFIG): Save {
  if (cfg.refuseReversibleFromManualSave || !ledger?.trueLocked || loaded.flags[REFUSE_RULE.lockFlag]) return loaded;
  return { ...loaded, flags: { ...loaded.flags, [REFUSE_RULE.lockFlag]: true } };
}

/** Inputs for SIGMA / LONER / LOSER (§7.1(d) items 3-5). */
export type EndingStats = {
  day: number;
  money: number;
  earned: number;
  dreamDays: number;
  noShowsAndLeaves: number;
  /** Count of SKIPPABLE scenes attended (mandatory scenes never count). */
  skippableAttended: number;
};

/**
 * Alex attends story scene `scene` with `focus` women: records first-met order and, for a skippable scene only,
 * the attendance that makes a run "significant" for LOSER. Returns the same save when nothing changes.
 */
export function attendScene(save: Save, scene: number | null, focus: readonly CharacterId[] = []): Save {
  const t = save.tally ?? emptyTally();
  const met = t.firstMet;
  const att = t.skippableAttended;
  const newMet = focus.filter((w, i) => WOMEN.includes(w) && !met.includes(w) && focus.indexOf(w) === i);
  const addScene = scene != null && isSkippable(scene) && !att.includes(scene);
  if (!newMet.length && !addScene) return save;
  return {
    ...save,
    tally: { ...t, firstMet: [...met, ...newMet], skippableAttended: addScene ? [...att, scene] : att },
  };
}

export function statsFromSave(save: Save): EndingStats {
  const t = save.tally ?? emptyTally();
  return {
    day: save.day,
    money: save.money,
    earned: t.earned,
    dreamDays: t.dreamDays,
    noShowsAndLeaves: t.leaves + t.noShows,
    skippableAttended: t.skippableAttended.filter(isSkippable).length,
  };
}

type Aff = Pick<Save, "affinity">;
const maxAff = (s: Aff) => Math.max(...WOMEN.map((w) => s.affinity[w] ?? 0));

/** SIGMA, PROPOSAL L265. */
export function sigmaQualifies(save: Aff, st: EndingStats): boolean {
  return st.money >= SPECIAL_RULES.sigma.minMoney && maxAff(save) < SPECIAL_RULES.sigma.maxAnyAffinity;
}
/** LONER, PROPOSAL L266. */
export function lonerQualifies(_save: Aff, st: EndingStats): boolean {
  const days = Math.max(1, st.day);
  return st.dreamDays / days >= SPECIAL_RULES.loner.minDreamDayShare || st.noShowsAndLeaves >= SPECIAL_RULES.loner.minNoShowsOrLeaves;
}
/** LOSER, PROPOSAL L264 with the skippable-scene clause (mandatory scenes are not "significant"). */
export function loserQualifies(save: Aff, st: EndingStats): boolean {
  const r = SPECIAL_RULES.loser;
  if (st.day < r.dayReached) return false;
  return !(maxAff(save) >= r.significantAffinity || st.earned >= r.significantEarned || st.skippableAttended >= r.minSkippableAttended);
}

/** Per-woman pick (L267 proposal, ties per cfg.perWomanTie). `goodOnly` restricts candidates to the Good band. */
export function pickWoman(
  save: Aff & { tally?: Pick<Tally, "firstMet"> },
  goodOnly: boolean,
  cfg: EndingsConfig = ENDINGS_CONFIG,
): CharacterId | null {
  const met = save.tally?.firstMet ?? [];
  // GDD §7.1 L267: never-met women are not candidates (PER_WOMAN_NEEDS_MET).
  const pool = WOMEN.filter(
    (w) => (!PER_WOMAN_NEEDS_MET || met.includes(w)) && (!goodOnly || band(save.affinity[w] ?? 0) === "good"),
  );
  if (!pool.length) return null;
  const top = Math.max(...pool.map((w) => save.affinity[w] ?? 0));
  const tied = pool.filter((w) => (save.affinity[w] ?? 0) === top);
  if (cfg.perWomanTie === "firstMet") {
    const rank = (w: CharacterId) => (met.includes(w) ? met.indexOf(w) : met.length + WOMEN.indexOf(w));
    return [...tied].sort((a, b) => rank(a) - rank(b))[0]!;
  }
  if (cfg.perWomanTie === "lastRouteScene") {
    const last = Math.max(...tied.map((w) => LAST_ROUTE_SCENE[w] ?? 0));
    return tied.find((w) => (LAST_ROUTE_SCENE[w] ?? 0) === last) ?? tied[0]!;
  }
  return tied[0]!;
}

export type EndingResult = {
  id: EndingId;
  woman?: CharacterId;
  band?: Band;
  variant?: typeof STAYS_ASLEEP.variant;
  replacesScenes?: readonly number[];
  refused: boolean;
};

/**
 * Ending selector. Refuse (TRUE_LOCKED): priority.refuse, then "stays asleep" LOSER if nothing qualifies (L307).
 * Otherwise priority.general (locked TRUE > SIGMA > LONER > LOSER > per-woman), then cfg.generalFallback.
 */
export function selectEnding(save: Save, stats: EndingStats = statsFromSave(save), cfg: EndingsConfig = ENDINGS_CONFIG): EndingResult {
  const refused = Boolean(save.flags[REFUSE_RULE.lockFlag]);
  const order = refused ? cfg.priority.refuse : cfg.priority.general;
  const goodOnly = cfg.perWomanTier === "goodOnly";
  for (const id of order) {
    if (id === "TRUE" && trueQualifies(save)) return { id, refused };
    if (id === "SIGMA" && sigmaQualifies(save, stats)) return { id, refused };
    if (id === "LONER" && lonerQualifies(save, stats)) return { id, refused };
    if (id === "LOSER" && loserQualifies(save, stats)) return { id, refused };
    if (id === "PER_WOMAN") {
      // GM ruling (pending the user): after Refuse, all seven Bad after the toll -> "stays asleep" instead.
      if (refused && cfg.staysAsleepRule === "allBadAfterRefuse" && WOMEN.every((w) => band(save.affinity[w] ?? 0) === "bad")) {
        return { id: STAYS_ASLEEP.ending, variant: STAYS_ASLEEP.variant, replacesScenes: STAYS_ASLEEP.replacesScenes, refused };
      }
      const w = pickWoman(save, goodOnly, cfg);
      if (w) return { id, woman: w, band: band(save.affinity[w] ?? 0), refused };
    }
  }
  if (refused) return { id: STAYS_ASLEEP.ending, variant: STAYS_ASLEEP.variant, replacesScenes: STAYS_ASLEEP.replacesScenes, refused };
  const w = pickWoman(save, false, cfg);
  // Nobody met in person yet: no per-woman pick (no woman, no band).
  if (!w) return { id: "PER_WOMAN", refused };
  return { id: "PER_WOMAN", woman: w, band: band(save.affinity[w] ?? 0), refused };
}

/** Skippable scenes that exist in this build (Grok nodes mapped in scenes.ts). */
export function buildSkippableScenes(): number[] {
  return [...new Set(Object.values(GROK_SCENES))].filter(isSkippable).sort((a, b) => a - b);
}

/**
 * Parts of the tier rules this build cannot reach (shown, not faked). TRUE: the Alexa choice (scenes 253-255) has no
 * content. SIGMA: Grok pay tops out near $78k a year and the K51 job economy (GDD §7.2) is not ported. LOSER: the
 * skippable-scene clause can only count the skippable scenes the build has.
 */
export function unreachable(): Partial<Record<EndingId, string>> {
  const skip = buildSkippableScenes();
  const built = new Set(Object.values(GROK_SCENES));
  const place = (n: number) => sceneRow(n)?.title.split(" — ")[0] ?? `scene ${n}`;
  const out: Partial<Record<EndingId, string>> = {
    SIGMA: "not reachable in this build ($300k needs the K51 job economy, not ported)",
    LOSER: skip.length
      ? `only ${skip.map((n) => `scene ${n} (${place(n)})`).join(", ")} can count`
      : "skippable clause not reachable in this build (no skippable scene has content)",
  };
  if (!TRUE_RULE.choiceScenes.every((n) => built.has(n))) {
    out.TRUE = `not reachable in this build (the Alexa choice, scenes ${TRUE_RULE.choiceScenes[0]}-${TRUE_RULE.choiceScenes[TRUE_RULE.choiceScenes.length - 1]}, has no content)`;
  }
  return out;
}

/** One row per tier, for the Notes panel: whether it qualifies today, with its inputs. */
export function endingChecks(save: Save): { id: EndingId; pass: boolean; why: string; reach?: string }[] {
  const reach = unreachable();
  const st = statsFromSave(save);
  const s = SPECIAL_RULES;
  const low = WOMEN.filter((w) => (save.affinity[w] ?? 0) < TRUE_RULE.minAffinityAll).length;
  const top = maxAff(save);
  return [
    {
      id: "TRUE",
      pass: trueQualifies(save),
      why: save.flags[REFUSE_RULE.lockFlag]
        ? "Locked: Alexa was refused."
        : `Alexa sacrificed: ${save.flags[SACRIFICE_FLAG] ? "yes" : "not yet (scenes 253-255)"} · ${7 - low}/7 women at +${TRUE_RULE.minAffinityAll}`,
      reach: reach.TRUE,
    },
    {
      id: "SIGMA",
      pass: sigmaQualifies(save, st),
      why: `$${st.money} of $${s.sigma.minMoney} · top affinity ${Math.round(top)} (must stay under +${s.sigma.maxAnyAffinity})`,
      reach: reach.SIGMA,
    },
    {
      id: "LONER",
      pass: lonerQualifies(save, st),
      why: `Dream days: ${st.dreamDays} of ${st.day} days so far. LONER needs at least ${Math.round(s.loner.minDreamDayShare * 100)}% of days, or at least ${s.loner.minNoShowsOrLeaves} no-shows + Leaves (${st.noShowsAndLeaves} so far).`,
    },
    {
      id: "LOSER",
      pass: loserQualifies(save, st),
      why: `day ${st.day}/${s.loser.dayReached} · top affinity ${Math.round(top)} (< +${s.loser.significantAffinity}) · earned $${st.earned} (< $${s.loser.significantEarned}) · skippable scenes attended ${st.skippableAttended} (needs ${s.loser.minSkippableAttended - 1})`,
      reach: reach.LOSER,
    },
    {
      id: "PER_WOMAN",
      pass: save.tally.firstMet.length > 0,
      why: save.tally.firstMet.length
        ? "The highest-affinity woman Alex has met: her own Good, Neutral or Bad ending; ties go to who Alex met first."
        : "Nobody met in person yet.",
    },
  ];
}
