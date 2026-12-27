// Endings (GDD §7.1), ported from the approved local build (wcd-fixes endings.ts). All values: endings.data.ts.
// Affinity math (scale, bands, gates, extras, migration) is in affinity.ts.
//
// Grok wiring (adv-4): save.tally collects the special-ending inputs. earned = positive money effects (jobs,
// quests, shifts); dreamDays = dream days per isDreamDay (Proposal, pending user; counted at sleep); noShows = the
// -15 no-shows actually applied (Grok's -6 misses only behind COUNT_GROK_PROMISE_NOSHOWS, default off); leaves =
// pop-up Leaves (dialogue v2); firstMet (in-person meeting order) and skippableAttended come from attendScene. Scenes 253-255 (Alexa choice) and finale 288-293 are playable via
// act9-10-nodes.ts (verbatim prose 217-293, in-play entry at the basement crack after Jess home resolves);
// finale terminal Continue feeds playEnding before the summary card. selectEnding is the evaluation, endingCard the summary card the
// ending flow shows before Return to Title, and the Journal EndingsPanel lists all 25 spoiler-safe.
import { band, type Band } from "./affinity";
import {
  COSMIC_REWARD_FLAG,
  DREAM_DAY,
  ENDINGS_25,
  ENDINGS_CONFIG,
  ENDING_SEEN_PREFIX,
  EPILOGUE_GAP,
  LET_GO_FLAG,
  PER_WOMAN_NEEDS_MET,
  LAST_ROUTE_SCENE,
  REFUSE_RULE,
  SACRIFICE_FLAG,
  SPECIAL_RULES,
  STAYS_ASLEEP,
  TRUE_RULE,
  WOMEN,
  type AlexaChoiceId,
  type Ending25Id,
  type Ending25Row,
  type EndingId,
  type EndingsConfig,
} from "./endings.data";
import { GROK_SCENES, act910Scene, finaleProse, isSkippable, sceneRow } from "./scenes";
export { ENDINGS_25, type Ending25Id, type Ending25Row };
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

/** Which Alexa choice this save made (legacy flags count); null before scenes 253-255. */
export function alexaChoice(save: Pick<Save, "flags">): AlexaChoiceId | null {
  if (save.flags[REFUSE_RULE.choiceHoldFlag] || save.flags[REFUSE_RULE.refusedFlag]) return "hold";
  if (save.flags[LET_GO_FLAG] || save.flags[SACRIFICE_FLAG]) return "let-go";
  return null;
}

/**
 * Hold on at 253-255 (§7.1(h) L307, L319, L321; Canon §1/§5): a valid story end, not a loss.
 * TRUE_LOCKED, toll once (DEATH_TOLL_TAKEN), journal wiped, ALEXA_CHOICE=hold, ALEXA_EMBER,
 * COMA_EXTENDED_WEEKS=2, never COSMIC_REWARD_GRANTED; XP / levels / bonus stats / Dreamstones kept,
 * no dream XP / Dreamstone / journal line granted. Mechanics only — no Hold-on prose exists in canon
 * (Part 3 GAP) and none is invented. A save that already chose is returned unchanged.
 */
export function refuseAlexa(save: Save): Save {
  if (alexaChoice(save)) return save;
  const affinity = { ...save.affinity };
  if (!save.flags[REFUSE_RULE.tollFlag]) for (const w of WOMEN) affinity[w] = tollAffinity(affinity[w] ?? 0);
  const flags: Record<string, boolean> = {
    ...save.flags,
    [REFUSE_RULE.refusedFlag]: true,
    [REFUSE_RULE.choiceHoldFlag]: true,
    [REFUSE_RULE.lockFlag]: true,
    [REFUSE_RULE.tollFlag]: true,
    [REFUSE_RULE.emberFlag]: true,
    [REFUSE_RULE.comaFlag]: true,
  };
  delete flags[COSMIC_REWARD_FLAG];
  return { ...save, affinity, journal: REFUSE_RULE.wipeJournal ? [] : save.journal, flags };
}
/** Hold on, by its canon name. Same mechanics as refuseAlexa. */
export const holdOnAlexa = refuseAlexa;

/** Let her go (§7.1(e)): spend Alexa into Death's heart; the canon path, only path to TRUE. No-op once chosen. */
export function sacrificeAlexa(save: Save): Save {
  if (alexaChoice(save)) return save;
  return { ...save, flags: { ...save.flags, [SACRIFICE_FLAG]: true, [LET_GO_FLAG]: true } };
}
/** Let her go, by its canon name. Same mechanics as sacrificeAlexa. */
export const letHerGo = sacrificeAlexa;

/**
 * Cosmic heart mechanics (Canon §5), no prose: immune until Alexa is spent; after Let her go the heart
 * has DEF 0 and the next Weave strike / iron-rod hit ends the fight. On Hold on every hit shows
 * "immune", Death does not attack, and after up to REFUSE_RULE.maxImmuneTurns turns the fight ends as a
 * story end with no damage dealt and no win — a valid end, not a loss (validEndNotLoss).
 */
export function cosmicHeart(save: Pick<Save, "flags">, turn = 1): {
  choice: AlexaChoiceId | null;
  immune: boolean;
  def: number | null;
  deathAttacks: boolean;
  storyEnd: boolean;
  validEndNotLoss: boolean;
} {
  const choice = alexaChoice(save);
  if (choice === "let-go") return { choice, immune: false, def: 0, deathAttacks: true, storyEnd: false, validEndNotLoss: true };
  if (choice === "hold") {
    return {
      choice,
      immune: true,
      def: null,
      deathAttacks: false,
      storyEnd: turn >= REFUSE_RULE.maxImmuneTurns,
      validEndNotLoss: REFUSE_RULE.validEndNotLoss,
    };
  }
  return { choice, immune: REFUSE_RULE.heartImmuneUntilSpent, def: null, deathAttacks: true, storyEnd: false, validEndNotLoss: true };
}

/** Grant the cosmic reward flag: Let her go only. Hold on never sets COSMIC_REWARD_GRANTED (Part 3). */
export function grantCosmicReward(save: Save): Save {
  if (alexaChoice(save) !== "let-go" || save.flags[COSMIC_REWARD_FLAG]) return save;
  return { ...save, flags: { ...save.flags, [COSMIC_REWARD_FLAG]: true } };
}

/** Cosmic fight rewards: none after Hold on (L319, Part 3). */
export function cosmicFightRewards(save: Pick<Save, "flags">, rewards: Effect[]): Effect[] {
  return REFUSE_RULE.noCosmicReward && alexaChoice(save) === "hold" ? [] : rewards;
}

/** Persisted Hold-on ledger (store.ts, REFUSE_LEDGER_KEY): survives manual loads and slot loads. */
export type RefuseLedger = {
  trueLocked: boolean;
  choice?: AlexaChoiceId;
  ember?: boolean;
  comaExtendedWeeks?: number;
};

/**
 * Manual-save load (L316, OPEN): with refuseReversibleFromManualSave false, a Hold on recorded in the
 * ledger stays: TRUE_LOCKED and the Hold-on flags are re-applied to the loaded save (the toll is not
 * re-applied to pre-choice affinity, and a Let-her-go flag in the loaded save does not undo the lock).
 */
export function reconcileManualLoad(loaded: Save, ledger: RefuseLedger | null, cfg: EndingsConfig = ENDINGS_CONFIG): Save {
  if (cfg.refuseReversibleFromManualSave || !ledger?.trueLocked) return loaded;
  const flags: Record<string, boolean> = { ...loaded.flags, [REFUSE_RULE.lockFlag]: true };
  if (ledger.choice === "hold" || ledger.ember || ledger.comaExtendedWeeks) {
    flags[REFUSE_RULE.choiceHoldFlag] = true;
    flags[REFUSE_RULE.refusedFlag] = true;
    flags[REFUSE_RULE.emberFlag] = true;
    flags[REFUSE_RULE.comaFlag] = true;
    delete flags[COSMIC_REWARD_FLAG];
  }
  const same = Object.keys(flags).length === Object.keys(loaded.flags).length &&
    Object.entries(flags).every(([k, v]) => loaded.flags[k] === v);
  return same ? loaded : { ...loaded, flags };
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
  /** Which of the 25 endings this is; null only when nobody has been met (no per-woman pick). */
  ending25: Ending25Id | null;
  woman?: CharacterId;
  band?: Band;
  variant?: typeof STAYS_ASLEEP.variant;
  replacesScenes?: readonly number[];
  refused: boolean;
};

/** The 25-ending id for a selector tier + woman/band (null when there is no per-woman pick). */
export function ending25Id(id: EndingId, woman?: CharacterId, bandName?: Band): Ending25Id | null {
  if (id !== "PER_WOMAN") return id;
  return woman && bandName ? `${woman}-${bandName}` : null;
}

/**
 * Ending selector. Refuse (TRUE_LOCKED): priority.refuse, then "stays asleep" LOSER if nothing qualifies (L307).
 * Otherwise priority.general (locked TRUE > SIGMA > LONER > LOSER > per-woman), then cfg.generalFallback.
 */
export function selectEnding(save: Save, stats: EndingStats = statsFromSave(save), cfg: EndingsConfig = ENDINGS_CONFIG): EndingResult {
  const r = selectEndingTier(save, stats, cfg);
  return { ...r, ending25: ending25Id(r.id, r.woman, r.band) };
}

function selectEndingTier(
  save: Save,
  stats: EndingStats,
  cfg: EndingsConfig,
): Omit<EndingResult, "ending25"> {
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
 * Parts of the tier rules this build cannot reach (shown, not faked). TRUE: scenes 253-255 prose/choice
 * data is wired (act9-10.gen.ts) but no playable dialogue node reaches it yet (content.ts hookup).
 * SIGMA: Grok pay tops out near $78k a year and the K51 job economy (GDD §7.2) is not ported. LOSER: the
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
    const wired = TRUE_RULE.choiceScenes.every((n) => act910Scene(n));
    out.TRUE = wired
      ? `choice data wired (scenes ${TRUE_RULE.choiceScenes[0]}-${TRUE_RULE.choiceScenes[TRUE_RULE.choiceScenes.length - 1]} in act9-10.gen.ts); no playable node reaches it yet`
      : `not reachable in this build (the Alexa choice, scenes ${TRUE_RULE.choiceScenes[0]}-${TRUE_RULE.choiceScenes[TRUE_RULE.choiceScenes.length - 1]}, has no content)`;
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

/**
 * Short epilogues (Gabriel approval 2026-12-26): one per per-woman ending
 * (21) plus SIGMA / LONER / LOSER. TRUE keeps the canon finale prose.
 * Canon voice, short by design; the summary lines above them stay mechanics.
 */
export const EPILOGUES: Readonly<Partial<Record<Ending25Id, string>>> = {
  SIGMA:
    "The money came first and stayed first. Alex's name opened doors his basement never could, and every room he bought his way into stayed exactly as warm as he paid for. He told himself that was the point. Some nights, checking the balance like a pulse, he almost believed it.",
  LONER:
    "The dream got the best hours and the waking world got the leftovers. Alex learned every corridor of the other Chicago and forgot how to answer a text in this one. The women stopped asking. The crack in the plaster never did.",
  LOSER:
    "A year of almost. Almost out of the basement, almost somebody, almost loved. Alex kept the receipts for a life he meant to start, and the city, which does not wait, went on without asking him twice.",
  "riley-good":
    "Riley still films everything, but the camera goes in the bag when Alex asks, and he learned to ask like a person instead of a warning. Her rough cuts get his first watch and her worst days get his whole evening. Chicago looks good on them. She has the footage to prove it.",
  "riley-neutral":
    "Riley kept the channel and Alex kept his distance, and the space between those two facts is where they live now. She sends him links. He watches all of them. Neither of them calls it what it almost was.",
  "riley-bad":
    "Riley stopped sending the rough cuts. Somewhere out there a video Alex will never see has a comment section that loves her the way he kept failing to. He does not search for it. That is the closest thing to growth he managed.",
  "amber-good":
    "Amber's line took off and Alex was in the room for it — not as a model, not as a pitch, just the hour she kept sparing until it became the hour she protected. She still bills for jokes. His are free, and she hates how much she likes that.",
  "amber-neutral":
    "Amber got her empire and Alex got a standing invitation he never quite uses right. Coffee, no tape, twice a year. She respects him. She said so once, like it cost her money.",
  "amber-bad":
    "Amber closed the book on Alex the way she closes a bad quarter: fast, final, no sentiment in the ledger. Her name is on buildings now. His is not in her phone.",
  "lily-good":
    "Lily asks for company now without calling it a favor, and Alex shows up without turning it into a rescue. The machines finish. The sorry stays in the detergent. Some evenings that is the whole victory, and it is enough for both of them.",
  "lily-neutral":
    "Lily steadied her life mostly on her own, which she will tell you was the point. Alex folds when asked. She asks less than she used to. They are kind to each other in the way people are when the timing was the problem.",
  "lily-bad":
    "Lily learned to stop apologizing to Alex by stopping talking to him. The last sorry she ever sent him was for bothering him at all. He read it three times and answered none of them right.",
  "anya-good":
    "Anya plays finished songs now, and unfinished ones, and Alex is the room she tries both in. The walk-up on Argyle has two toothbrushes and a setlist on the fridge. She never did introduce anyone else. She introduced him.",
  "anya-neutral":
    "Anya's band became a band. Alex hears about the good shows a week after, from people who were there. She still sends him demos sometimes. He still listens all the way through. It is a friendship with the volume turned down.",
  "anya-bad":
    "Anya stopped sending songs. Whatever she is playing now, she plays it for rooms that never asked it to pay. Alex walks past Argyle sometimes and does not slow down. He tells himself that is respect.",
  "jess-good":
    "Jess still runs the split again, but now somebody is at the fence with water and no speech. Alex learned her language: show up, keep time, do not flinch at the hard days. She calls that love. She is not wrong.",
  "jess-neutral":
    "Jess made the team, made the standard, made a life that runs on time. Alex gets a text on race days and sends one back. Half-efforts became honest distance, and she respects the honesty more than she ever respected the effort.",
  "jess-bad":
    "Jess cut Alex the way she cuts a bad split: no meeting, no appeal. She needed someone who could handle it. He could not say so until she had already stopped asking.",
  "sarah-good":
    "Sarah still works the long hours, but the corner on Wells has two chairs now and she saves him the one facing the street. Duty, said like a schedule — and Alex is on it, in ink, a noun and not a speech.",
  "sarah-neutral":
    "Sarah's campaign became a career and Alex became a name she trusts in a crisis. They are allies, which she values, and almost more, which neither of them schedules. The city got the best of both of them.",
  "sarah-bad":
    "Sarah stopped trusting Alex with anything that mattered, then with anything at all. She still protects the city. She just made sure he was never again one of the people she had to protect it from.",
  "olivia-good":
    "Olivia's smaller place has a door Alex is allowed past now — boxes, bare walls, all of it. She still says don't get comfortable. She says it while making room on the couch, which for Olivia is a love language and a surrender.",
  "olivia-neutral":
    "Olivia rebuilt on her own terms and lets Alex witness exactly as much as she decides. Twenty minutes became an hour, sometimes. She respects the angle he never took. It is not trust. It is the doorway trust would use.",
  "olivia-bad":
    "Olivia made sure Alex only ever saw the doorway, and then she changed the locks on the whole street. Admiration spends. His ran out. She does not look at boxes anymore, and she does not look at him.",
};

/** Summary card the ending flow shows (task 91): mechanics summary + epilogue (canon finale for TRUE, short approved epilogue otherwise). */
export type EndingCard = {
  ending25: Ending25Id | null;
  id: EndingId;
  label: string;
  variant?: typeof STAYS_ASLEEP.variant;
  /** Hold on is a valid story end, not a loss: cards never present it (or its selector result) as defeat. */
  validEndNotLoss: boolean;
  /** Mechanics summary lines (affinity/band/day/money/choice). Never invented story prose. */
  lines: string[];
  /** Epilogue prose: canon group finale 288-293 (TRUE) or the short approved epilogue. */
  epilogue: { scene: number; title: string; lines: string[] }[];
  /** Set only when no ending was picked (nobody met); null for every real ending. */
  gap: string | null;
  returnLabel: "Return to Title";
};

const WOMAN_NAME: Record<CharacterId, string> = {
  riley: "Riley", amber: "Amber", lily: "Lily", anya: "Anya", jess: "Jess", sarah: "Sarah", olivia: "Olivia",
};

export function endingCard(result: EndingResult, save: Save): EndingCard {
  const row = ENDINGS_25.find((r) => r.id === result.ending25);
  const choice = alexaChoice(save);
  const lines: string[] = [];
  if (choice === "hold") lines.push("Alexa choice: Hold on — a valid story end, not a loss. TRUE is locked.");
  else if (choice === "let-go") lines.push("Alexa choice: Let her go.");
  if (result.woman) {
    lines.push(`${WOMAN_NAME[result.woman]} affinity ${Math.round(save.affinity[result.woman] ?? 0)} (${result.band ?? band(save.affinity[result.woman] ?? 0)} band).`);
  }
  if (result.id === "TRUE") lines.push(`All seven women at +${TRUE_RULE.minAffinityAll} or above.`);
  lines.push(`Day ${save.day} · $${save.money}.`);
  if (result.variant) lines.push(`Variant: stays asleep (replaces scenes ${STAYS_ASLEEP.replacesScenes[0]}-${STAYS_ASLEEP.replacesScenes[STAYS_ASLEEP.replacesScenes.length - 1]}).`);
  const canonFinale = result.id === "TRUE" && !result.variant;
  const short = !canonFinale && result.ending25 ? EPILOGUES[result.ending25] : undefined;
  return {
    ending25: result.ending25,
    id: result.id,
    label: row?.label ?? "Her ending — nobody met yet",
    variant: result.variant,
    validEndNotLoss: true,
    lines,
    epilogue: canonFinale
      ? finaleProse()
      : short
        ? [{ scene: 0, title: `${row?.label ?? result.ending25} — epilogue`, lines: [short] }]
        : [],
    gap: canonFinale || short ? null : EPILOGUE_GAP,
    returnLabel: "Return to Title",
  };
}

/** Mark an ending reached in the save (Journal unlock). Same save when already marked / no pick. */
export function markEndingSeen(save: Save, id: Ending25Id | null): Save {
  if (!id || save.flags[ENDING_SEEN_PREFIX + id]) return save;
  return { ...save, flags: { ...save.flags, [ENDING_SEEN_PREFIX + id]: true } };
}

/**
 * Journal EndingsPanel rows (task 92): all 25, spoiler-safe — system label + mechanics requirement
 * only, never epilogue prose. `reached` = seen flag; `projected` = what the selector picks today.
 */
export function endingCatalog(save: Save): (Ending25Row & { reached: boolean; projected: boolean })[] {
  const pick = selectEnding(save).ending25;
  return ENDINGS_25.map((row) => ({
    ...row,
    reached: Boolean(save.flags[ENDING_SEEN_PREFIX + row.id]),
    projected: row.id === pick,
  }));
}
