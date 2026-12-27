// Windy City Dreams endings and affinity: every number, threshold and order lives here (GDD §7.1).
// Ported from the approved local build (wcd-fixes) unchanged in value. Logic is in affinity.ts and endings.ts;
// nothing there hard-codes a value. Line refs are docs/GDD.md as of Oct 18, 2026.
// Status tags: LOCKED = user decision; RULED = Game Master ruling; PROPOSAL = GDD author / MR proposal, not ruled;
// OPEN = not decided by the user, exposed as a config flag with a default.
import type { CharacterId } from "./types";

export { CANON_PICKS, LAST_ROUTE_SCENE } from "./endings.canon.gen";
// Scene split: the 293-scene table (scenes.ts / scenes.gen.ts) instead of the local build's endings.skip.gen.ts.
export { MANDATORY_SCENES, SCENE_ACT, SKIPPABLE_SCENES } from "./scenes";

export const WOMEN: readonly CharacterId[] = ["riley", "amber", "lily", "anya", "jess", "sarah", "olivia"];

/** LOCKED §7.1(b) L219: per-woman affinity runs -500..+500 (was 0..100). */
export const AFFINITY_RANGE = { min: -500, max: 500 } as const;
/** Stored affinity is rounded to this many decimals (m has 3 decimals, half pop-ups 1; avoids float drift). */
export const AFFINITY_DECIMALS = 4;
/** LOCKED (user, Oct 18, 2026, via Game Master; GDD §7.1(i) item 1): every woman starts at 0 (Neutral). */
export const START_AFFINITY = 0;

/** Grok's pre-port affinity range (logic.ts clamp -20..100): used only by save migration. */
export const LEGACY_RANGE = { min: -20, max: 100 } as const;
/**
 * OPEN (user / Game Master): how a Grok save's -20..100 affinity moves onto -500..+500.
 * - "keep" (default): the same points, clamped. Grok's points came from Grok's own authored effects (dates +8..+16,
 *   rank beats +4/+8, quests +5, misses -6), not from v2 wheel scores, and Grok's rank gates (links.ts NEED 0..78)
 *   read the same points, so keeping them leaves every rank / promise exactly where the player left it.
 * - "scale": the local build's v1 -> v2 rule (clamp to the legacy range, clamp ±500).
 */
export const LEGACY_MIGRATION: "keep" | "scale" = "keep";

/** Standing lock (bots, Dec 2026): NO per-woman multiplier and NO pop-up halving - affinity deltas apply raw. */

/**
 * No-show -15 (§4.1 L137). (c1) never scales it (MR "No-show not applied", notes.md L554 / GDD L238) and §7.1(b) L219
 * lists it among the "unchanged" values, so by default it applies raw (-15), not x m.
 */
export const NO_SHOW_SCALED = false;

/**
 * LOCKED per-woman bands: Good >= +290 (user, Oct 18, 2026; §7.1(c1)), Bad <= -150 (user, Oct 18, 2026, via Game
 * Master; was MR proposal), Neutral between.
 */
export const BANDS = { good: 290, bad: -150 } as const;

/** LOCKED §7.1(e) L269: TRUE = Alexa sacrificed at 253-255 (293-scene numbering) AND all seven women >= +320. */
export const TRUE_RULE = { minAffinityAll: 320, choiceScenes: [253, 254, 255] as const } as const;

/**
 * §7.1(g) L284, L289: canon-pick bonus per canon flavor pick, added AFTER m, then clamp ±500 (RULED, GM Oct 13).
 * Riley +1.5 only. Jess's +0.6 is superseded by the Jess front-load rescore (user, Oct 18; v2 scenes 5, 25, 36):
 * her canon path is 329 without a bonus (L282).
 */
export const CANON_BONUS: Readonly<Record<CharacterId, number>> = {
  riley: 1.5,
  amber: 0,
  lily: 0,
  anya: 0,
  jess: 0,
  sarah: 0,
  olivia: 0,
};

/**
 * LOCKED §7.1(h) L307, L321 + Canon §1/§5 (prose doc Part 3, tasks 81-82): the "Hold on" branch at
 * scenes 253-255. Hold on is a valid story end, not a loss and not a game over. Hold-on prose was
 * written and wired under Gabriel's 2026-12-26 approval (act9-10-nodes.ts act9_hold_on_*).
 */
export const REFUSE_RULE = {
  /** Flags written on Hold on (L307; Part 3: ALEXA_CHOICE=hold, TRUE_LOCKED, DEATH_TOLL_TAKEN,
   * COMA_EXTENDED_WEEKS=2, ALEXA_EMBER; never COSMIC_REWARD_GRANTED). Save.flags is boolean-only
   * (types.ts), so the two valued canon flags are encoded as boolean flag names. */
  lockFlag: "TRUE_LOCKED",
  tollFlag: "DEATH_TOLL_TAKEN",
  refusedFlag: "ALEXA_REFUSED",
  /** Canon ALEXA_CHOICE=hold. */
  choiceHoldFlag: "ALEXA_CHOICE_HOLD",
  /** Alexa survives as a silent ember. */
  emberFlag: "ALEXA_EMBER",
  /** Canon COMA_EXTENDED_WEEKS=2 (coma runs two weeks longer). */
  comaFlag: "COMA_EXTENDED_WEEKS_2",
  comaExtendedWeeks: 2,
  /** Heart stays immune; up to this many turns of "immune" hits, Death does not attack, then story end. */
  maxImmuneTurns: 3,
  heartImmuneUntilSpent: true,
  /** Grant no dream XP, no Dreamstone, no journal line and no cosmic reward on Hold on. */
  grantDreamXp: false,
  grantDreamstone: false,
  grantJournalLine: false,
  /** A valid story end, not a loss / game over (Canon §1). */
  validEndNotLoss: true,
  /** Positive affinity: new = trunc(a x keep), floored at 0; negative untouched (L321). */
  tollKeep: 0.85,
  tollFloor: 0,
  /** L307, L319: the dream journal is wiped; XP, levels (spent points) and Dreamstones are kept. */
  wipeJournal: true,
  /** L319 (draft L78-79): no cosmic fight reward after Refuse. */
  noCosmicReward: true,
} as const;

/**
 * LOCKED gates (user, Oct 18, 2026, via Game Master; GDD §7.1(i) item 2, canon L205): "at or above", so exactly the
 * gate passes. Replaces canon's 25 / 50 / 75 on 0..100.
 */
export const GATES = { secondDate: 0, home: 20, actVIIIRepair: 40 } as const;
export type GateId = keyof typeof GATES;

/**
 * Where each woman's gate is checked (Story Editor inference, WCD_Scene_List_293.txt headings, GDD §7.1(i) gate table; pending the
 * user). Lily home = 134 and per-woman, non-sequential checks are GDD-author proposals (Story Editor agrees). Jess has
 * repair = new scene 192 "Street — Jess's call: cleared" (user decision, Oct 18, 2026). Gates read her affinity just BEFORE the scene.
 */
export const GATE_SCENES: Readonly<Record<GateId, Readonly<Record<CharacterId, number | null>>>> = {
  secondDate: { riley: 6, amber: 12, lily: 8, anya: 9, jess: 15, sarah: 22, olivia: 96 },
  home: { riley: 65, amber: 83, lily: 134, anya: 52, jess: 166, sarah: 93, olivia: 205 },
  actVIIIRepair: { riley: 193, amber: 201, lily: 214, anya: 208, jess: 192, sarah: 195, olivia: 197 },
};

export type ExtraId = "boundary" | "justify" | "nightmareReject" | "rileyVideo" | "gift";

/**
 * LOCKED event deltas (user, Oct 18, 2026, via Game Master; GDD §7.1(i) items 3-6, Canon §6 L197-203, L211): raw value, no canon bonus, then clamp ±500. `once`: how often it can fire (per-woman / per-act
 * limits for the nightmare and Gift are the canon / GDD-author wording, not part of the user's ruling). `who`: women it
 * applies to (null = any). `scenes`: where v2 / canon places it (none is in the 1-77 build).
 */
export const EXTRAS: Readonly<
  Record<ExtraId, { raw: number; once: "never" | "perWoman" | "perWomanPerAct"; who: readonly CharacterId[] | null; scenes: readonly number[] }>
> = {
  // v2 L995 (scene 136, Lily after the overdose), L1129 (scene 152, Riley after the video); Canon L197.
  boundary: { raw: 5, once: "never", who: ["riley", "lily"], scenes: [136, 152] },
  // v2 L1460, L1471 (scenes 195-196, Sarah's blackmail crisis); Canon L203, L314.
  justify: { raw: -10, once: "never", who: ["sarah"], scenes: [195, 196] },
  // Canon L198: nightmare rejected without insulting her, once per woman (nightmare scenes, e.g. 184 Lily).
  nightmareReject: { raw: 8, once: "perWoman", who: null, scenes: [184] },
  // Canon L201: Riley's posted video, once (scenes 152-154).
  rileyVideo: { raw: -20, once: "perWoman", who: ["riley"], scenes: [152, 153, 154] },
  // Canon L211 / GDD 7.2(d): Gift +5. Gabriel 2026-12-26: $25+ depending on the gift, variety catalogue,
  // limit 1 gift per woman per 5 days (gifts.ts); the +5 stays.
  gift: { raw: 5, once: "perWomanPerAct", who: null, scenes: [] },
};
/** Canon L211 Gift floor price. Gabriel 2026-12-26 approved $25+ depending on the gift; see gifts.ts catalogue ($25-$150). */
export const GIFT_COST = 25;

/** §7.1(e) L269: the flag the Sacrifice ("Let her go") choice writes. */
export const SACRIFICE_FLAG = "ALEXA_SACRIFICED";
/** Canon ALEXA_CHOICE=let_go, boolean-encoded like REFUSE_RULE.choiceHoldFlag. */
export const LET_GO_FLAG = "ALEXA_CHOICE_LET_GO";
/** Set only on the Let-her-go cosmic reward; Hold on must never set it (Part 3). */
export const COSMIC_REWARD_FLAG = "COSMIC_REWARD_GRANTED";

/**
 * Alexa choice (tasks 81-82): offered at scene 254 after Death's question (verbatim canon prose
 * L9160, in act9-10.gen.ts). Option names are canon; any prompt framing beyond Death's question is
 * not canon, so none is shipped. Let her go is the canon path and the only path to TRUE.
 */
export const ALEXA_CHOICE = {
  scene: 254,
  choiceScenes: TRUE_RULE.choiceScenes,
  deathQuestion:
    "Do you accept the fragility of life, or will you cling to what must be let go?",
  options: [
    { id: "let-go", label: "Let her go", canonPath: true, onlyPathToTrue: true },
    { id: "hold", label: "Hold on", canonPath: false, validEndNotLoss: true },
  ],
} as const;
export type AlexaChoiceId = (typeof ALEXA_CHOICE.options)[number]["id"];

export type EndingId = "TRUE" | "SIGMA" | "LONER" | "LOSER" | "PER_WOMAN";

/**
 * Selector priority.
 * - general: LOCKED by the user Oct 18, 2026 (relayed by Design Doc Writer via the parent agent): TRUE > SIGMA > LONER >
 *   LOSER > per-woman (§7.1(d) item 6, L267). NB: GDD.md L267/L309 still label it a Proposal / open; the doc is behind.
 * - refuse: LOCKED §7.1(h) L307, L309: the same order minus TRUE.
 * Kept as data so a future ruling is a one-line change; the selector takes an override for tests.
 */
export const PRIORITY: { readonly general: readonly EndingId[]; readonly refuse: readonly EndingId[] } = {
  general: ["TRUE", "SIGMA", "LONER", "LOSER", "PER_WOMAN"],
  refuse: ["SIGMA", "LONER", "LOSER", "PER_WOMAN"],
};

/**
 * "Stays asleep": LOSER text variant over 288-293 after Refuse (LOCKED §7.1(h) L307 as a variant). When it fires:
 * ENDINGS_CONFIG.staysAsleepRule (GM ruling, pending the user), plus the original "nothing qualifies" fallback.
 */
export const STAYS_ASLEEP = { ending: "LOSER" as const, variant: "stays_asleep" as const, replacesScenes: [288, 289, 290, 291, 292, 293] };

/**
 * PROPOSAL (GDD author) conditions for the special endings, §7.1(d) items 3-5 (L264-266); NOT user decisions.
 * The GDD marks SIGMA/LONER/LOSER as still BLOCKED (L257-259). Implemented as data so a ruling only edits numbers.
 */
export const SPECIAL_RULES = {
  /** Item 4, L265: money >= $300k with no woman at >= +250 (checked at day end, or at day 365). $300k: §7.1(a), K51. */
  sigma: { minMoney: 300_000, maxAnyAffinity: 250 },
  /** Item 5, L266: >= 50% of days mainly in the dream world, OR >= 10 no-shows/leaves of dates and events. */
  loner: { minDreamDayShare: 0.5, minNoShowsOrLeaves: 10 },
  /**
   * Item 3, L264: day 365 reached with none of: a woman >= +100, $50k earned, or (replacing L264's "the story past
   * scene 77", Game Master review Oct 18, 2026) attending at least `minSkippableAttended` SKIPPABLE scenes.
   * Mandatory scenes never count: they always happen and the time-skip stops before each one (§7.2(e)), so the story
   * always passes scene 77 and the old clause made LOSER unreachable. Skippable list: SKIPPABLE_SCENES (166 of 293).
   * minSkippableAttended = 1 is a Game Master ruling (final, Oct 18, 2026).
   */
  loser: { dayReached: 365, significantAffinity: 100, significantEarned: 50_000, minSkippableAttended: 1 },
} as const;

/** Ending selector config. Per-woman fields locked by the user Oct 18, 2026; others noted per field. */
export type EndingsConfig = {
  /** Order overrides (default PRIORITY, locked). */
  priority: { general: readonly EndingId[]; refuse: readonly EndingId[] };
  /**
   * LOCKED "anyBand" (user, Oct 18, 2026). "goodOnly" kept as an option: only Good women qualify, and if nobody does
   * after Refuse the "stays asleep" fallback plays (under "anyBand" that fallback is unreachable; see staysAsleepRule).
   */
  perWomanTier: "goodOnly" | "anyBand";
  /**
   * Game Master ruling Oct 18, 2026, PENDING the user: after Refuse, if every woman is Bad (<= -150) after the toll,
   * play LOSER as the "stays asleep" variant instead of the per-woman ending. "off" = the per-woman ending plays.
   */
  staysAsleepRule: "allBadAfterRefuse" | "off";
  /** LOCKED "highest" (user, Oct 18, 2026): the highest-affinity woman among the qualifying women. */
  perWomanPick: "highest";
  /**
   * LOCKED "firstMet" (user, Oct 18, 2026): tie rule. "firstMet" = the woman Alex met first
   * (save.tally.firstMet; never-met women rank after met ones); "lastRouteScene" = the woman whose solo route scene
   * came last (L267 proposal, LAST_ROUTE_SCENE); "castOrder" = WOMEN order. Any remaining tie falls back to cast order.
   */
  perWomanTie: "firstMet" | "lastRouteScene" | "castOrder";
  /**
   * Outside Refuse, when goodOnly leaves nothing: fall back to the top woman's own band ("perWomanAnyBand").
   * Inert under the locked "anyBand" (the per-woman tier always picks someone first); kept for "goodOnly".
   */
  generalFallback: "perWomanAnyBand";
  /** L316 (Story Editor Q3) OPEN: can loading a manual save from before 253-255 undo Refuse? Default false. */
  refuseReversibleFromManualSave: boolean;
  /** SIGMA / LONER / LOSER thresholds (SPECIAL_RULES, GDD-author proposals pending Gabriel). */
  special: typeof SPECIAL_RULES;
  /** Per-woman bands: Good >= +290, Neutral -149..+289, Bad <= -150 (BANDS). */
  bands: typeof BANDS;
  /** TRUE line: Let her go AND all seven women >= +320 (TRUE_RULE). */
  trueRule: typeof TRUE_RULE;
};

export const ENDINGS_CONFIG: EndingsConfig = {
  priority: PRIORITY,
  // LOCKED (user, Oct 18, 2026, via Game Master): the highest woman gets her own Good, Neutral or Bad ending.
  perWomanTier: "anyBand",
  staysAsleepRule: "allBadAfterRefuse",
  perWomanPick: "highest",
  perWomanTie: "firstMet",
  generalFallback: "perWomanAnyBand",
  refuseReversibleFromManualSave: false,
  special: SPECIAL_RULES,
  bands: BANDS,
  trueRule: TRUE_RULE,
};

/** Per-woman ending band names (same union as affinity.ts Band; defined here to avoid a cycle). */
export type EndingBand = "good" | "neutral" | "bad";
/** One of the 25 endings: TRUE / SIGMA / LONER / LOSER, or `<woman>-<band>` for the 21 per-woman endings. */
export type Ending25Id = "TRUE" | "SIGMA" | "LONER" | "LOSER" | `${CharacterId}-${EndingBand}`;
export type Ending25Row = {
  id: Ending25Id;
  kind: "true" | "special" | "perWoman";
  woman?: CharacterId;
  band?: EndingBand;
  /** Spoiler-safe Journal label: system names only, never epilogue prose. */
  label: string;
  /** Mechanics requirement, spoiler-safe (thresholds are system info, not story text). */
  requirement: string;
  /** TRUE keeps the canon group finale (scenes 288-293). Every other ending
   * carries a short epilogue written under Gabriel's 2026-12-26 approval
   * (endings.ts EPILOGUES). */
  epilogue: "canon-finale" | "short";
};

const WOMAN_LABEL: Record<CharacterId, string> = {
  riley: "Riley", amber: "Amber", lily: "Lily", anya: "Anya", jess: "Jess", sarah: "Sarah", olivia: "Olivia",
};
const BAND_LABEL: Record<EndingBand, string> = { good: "Good", neutral: "Neutral", bad: "Bad" };
const BAND_REQUIREMENT: Record<EndingBand, string> = {
  good: `Highest-affinity woman, at +${BANDS.good} or above`,
  neutral: `Highest-affinity woman, from ${BANDS.bad + 1} to +${BANDS.good - 1}`,
  bad: `Highest-affinity woman, at ${BANDS.bad} or below`,
};

/** The 25 endings (tasks 86-90): 21 per-woman (7 x Good/Neutral/Bad) + TRUE + SIGMA + LONER + LOSER. */
export const ENDINGS_25: readonly Ending25Row[] = [
  {
    id: "TRUE", kind: "true", label: "TRUE ending", epilogue: "canon-finale",
    requirement: `Let her go at scenes 253-255 and all seven women at +${TRUE_RULE.minAffinityAll} or above`,
  },
  {
    id: "SIGMA", kind: "special", label: "SIGMA ending", epilogue: "short",
    requirement: `$${SPECIAL_RULES.sigma.minMoney} held with no woman at +${SPECIAL_RULES.sigma.maxAnyAffinity} or above (proposal, pending Gabriel)`,
  },
  {
    id: "LONER", kind: "special", label: "LONER ending", epilogue: "short",
    requirement: `At least ${Math.round(SPECIAL_RULES.loner.minDreamDayShare * 100)}% dream days, or ${SPECIAL_RULES.loner.minNoShowsOrLeaves} no-shows + Leaves (proposal, pending Gabriel)`,
  },
  {
    id: "LOSER", kind: "special", label: "LOSER ending", epilogue: "short",
    requirement: `Day ${SPECIAL_RULES.loser.dayReached} with nothing significant built (proposal, pending Gabriel)`,
  },
  ...WOMEN.flatMap((woman) =>
    (["good", "neutral", "bad"] as EndingBand[]).map(
      (band): Ending25Row => ({
        id: `${woman}-${band}`,
        kind: "perWoman",
        woman,
        band,
        label: `${WOMAN_LABEL[woman]} — ${BAND_LABEL[band]} ending`,
        requirement: BAND_REQUIREMENT[band],
        epilogue: "short",
      }),
    ),
  ),
];

/** Group finale scenes whose canon prose is the TRUE / group epilogue (Part 3). */
export const FINALE_SCENES: readonly number[] = [288, 289, 290, 291, 292, 293];
/** Save flag prefix marking an ending as reached (Journal unlock): `ending_seen_<Ending25Id>`. */
export const ENDING_SEEN_PREFIX = "ending_seen_";
/** Shown only when no ending was picked at all (nobody met): no epilogue exists for that. */
export const EPILOGUE_GAP =
  "No ending picked yet: Alex has not met anyone in person, so there is no epilogue to show. The summary above is mechanics only.";

/**
 * HUD bond labels on -500..+500 (were Grok's 70/45/25/10/-5 on -20..100). The cut-offs are the GDD bands and nothing
 * else (Good >= +290, Bad <= -150, Neutral between; §7.1(c1)): the local build's 150 / 60 / 5 steps had no source.
 */
export const BOND_LABELS: Readonly<Record<"good" | "neutral" | "bad", string>> = {
  good: "Good",
  neutral: "Neutral",
  bad: "Bad",
};

/** Untouched copy of the pre-v2 persisted save, written once before the first migration (store.ts). */
export const SAVE_BACKUP_KEY = "wcd-save-v1.bak";

/** Toast "next" milestones (were 25/50/75/90). */
export const TOAST_MILESTONES: readonly { at: number; label: string }[] = [
  { at: BANDS.bad + 1, label: "out of Bad" },
  { at: BANDS.good, label: "Good" },
  { at: TRUE_RULE.minAffinityAll, label: "TRUE line" },
];

/** Persisted save schema: v1 = Grok's -20..100 affinity (persist version 0), v2 = -500..+500. */
export const SAVE_VERSION = 2;
/** localStorage key for the Refuse ledger used when refuseReversibleFromManualSave is false. */
export const REFUSE_LEDGER_KEY = "wcd-refuse-ledger-v1";

/**
 * Gates the game actually checks before it lets the scene play (per gate, the women whose gate is enforced). A gate
 * row reads "in build" only when it is listed here, not when its scene number is mapped: e.g. Anya's home gate
 * (scene 52, >= +20) is mapped through anya_room, but anya_room opens from her text at any affinity (Game Master rev 2
 * probe: entered at +14). Standing lock: all gates enforced for all women (turn-away below gate).
 */
export const GATES_ENFORCED: Readonly<Partial<Record<GateId, readonly CharacterId[]>>> = {
  secondDate: WOMEN,
  home: WOMEN,
  actVIIIRepair: WOMEN,
};

/**
 * Proposal (Bug Triage), pending user: repeatable no-cost affinity sources (Grok's tone talk "Leave it there", the
 * taxi receipt bump) give at most this much positive affinity per woman per day, all sources together. Without it,
 * 600 free tone-talk picks took Riley to +500 on day 1 (adv-port-review §2 adv-3 #2).
 */
export const FREE_LOOP_CAP_PER_DAY = 1;

/**
 * Proposal, pending user (Game Master review Oct 18, 2026): a dream day (LONER, GDD L266 "days spent mainly in the
 * dream world", L217) is a day on which Alex skips or leaves that day's waking event (a counted no-show or a pop-up
 * Leave), or spends at least `mostPhases` of the six day phases in the dream. A night trip through the crack alone is
 * not a dream day.
 */
export const DREAM_DAY = { mostPhases: 4, phasesPerDay: 6 } as const;

/**
 * The user's call (default false): count Grok's -6 missed rank promises and -6 burned dates (Riley scene 2, Amber
 * scene 7, rooms, returns) as LONER no-shows. GDD L266 counts only the "-15 rules" no-shows, so they are off.
 */
export const COUNT_GROK_PROMISE_NOSHOWS = false;

/**
 * Per-woman ties go to meeting order (tally.firstMet); women Alex never met in person are not candidates (GDD §7.1
 * L267). If nobody has been met, there is no per-woman pick.
 */
export const PER_WOMAN_NEEDS_MET = true;

