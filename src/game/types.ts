import type { FlavorId } from "./scenes";

export type StatId = "cha" | "willpower" | "per" | "dex" | "int" | "phy" | "dream";
export type CharacterId = "riley" | "amber" | "lily" | "anya" | "jess" | "sarah" | "olivia";
export type Slot = "early" | "morning" | "afternoon" | "evening" | "night" | "late";
export type DungeonId = "factory" | "palace" | "labyrinth" | "nightmare";
export type DreamBoon = "strike" | "guard" | "stone";
export type SceneId =
  | "bronzeville"
  | "basement"
  | "parents"
  | "store"
  | "theater"
  | "laundry"
  | "cafe"
  | "argyle"
  | "track"
  | "wells"
  | "edgewater"
  | "crossroads"
  | "factory"
  | "city"
  | "train"
  | "dungeon";

export type Mode = "title" | "play" | "phone" | "map" | "journal" | "bonds" | "dialogue" | "combat" | "pause" | "popup" | "results";

export type Pose = { x: number; z: number; yaw: number };

export type Effect =
  | { op: "flag"; id: string; on?: boolean }
  /** `free`: a repeatable no-cost source (tone talk); positive gains are capped per woman per day (affinity.ts freeGain). */
  | { op: "affinity"; id: CharacterId; n: number; free?: boolean }
  | { op: "journal"; id: string; title: string; body: string }
  | { op: "stones"; n: number }
  | { op: "money"; n: number }
  | { op: "energy"; n: number }
  | { op: "xp"; n: number }
  | { op: "bonus"; id: StatId; n: number }
  | { op: "slot" }
  | { op: "scene"; id: SceneId }
  | { op: "combat"; id: string }
  | { op: "clearDate"; id: CharacterId }
  | { op: "rank"; id: CharacterId; n: number }
  | { op: "ward"; id: string }
  | { op: "dreamCoin"; n: number }
  | { op: "promise"; id: CharacterId; on?: boolean }
  | { op: "drive"; id: CharacterId | "" }
  | { op: "rest" }
  | { op: "dreamEnter"; dungeon: DungeonId; boon: DreamBoon }
  | { op: "dreamExit" }
  | { op: "item"; id: string; n: number }
  /** rc5-bal: Lily's chocolate (spec L66-69). Accept: Lily +5, +25% of current max DE. Reject: Lily -5. */
  | { op: "chocolate"; accept: boolean }
  | { op: "shift"; x: number; z: number };

export type Choice = {
  label: string;
  next?: string;
  effects?: Effect[];
  need?: { stat: StatId; min: number };
  failNode?: string;
  once?: string;
  hideFlag?: string;
  needFlag?: string;
};

export type Line = {
  speaker: string;
  text: string;
  choices?: Choice[];
  next?: string;
  /**
   * Dialogue v2 (dialogue.ts): this line is spec scene `scene` and shows the seven-flavor wheel instead of
   * `choices`. Affinity comes from the scored map; `outcome` names the Grok choice (by label) each flavor plays,
   * `default` for the flavors not listed.
   */
  wheel?: { scene: number; outcome: { default: string } & Partial<Record<FlavorId, string>> };
  /** GM fix (48/53): end-placement Stay/Help/Leave pop-up, resolved by store popupChoose
   * (scaled v2 delta, Leave counted); doneFlag set on choose/dismiss. */
  endPopup?: { scene: number; target: CharacterId; options: ("stay"|"help"|"leave")[]; doneFlag: string };
};

export type CombatState = {
  enemyId: string;
  php: number;
  pmax: number;
  pde: number;
  pdemax: number;
  pdh: number;
  pdhmax: number;
  ehp: number;
  emax: number;
  pguard: boolean;
  eguard: boolean;
  estun: boolean;
  soulUsed: boolean;
  script: number;
  fear: number;
  blur: number;
  charge: boolean;
  log: string[];
  phase: "player" | "won" | "lost";
  round: number;
  settled: boolean;
};

export type JournalEntry = { id: string; title: string; body: string };

export type DreamRun = {
  dungeon: DungeonId;
  floor: number;
  seed: number;
  x: number;
  z: number;
  facing: number;
  boon: DreamBoon;
  exitCharges: number;
  bossDown: boolean;
  cleared: string[];
  looted: string[];
  sprung: string[];
  /** Enemy tile overrides. Missing ids stay on the generated tile. */
  positions: Record<string, { x: number; z: number }>;
  /** Enemies finished on this floor. Soul Gate asks for three. */
  kills: number;
  /** Task 185: structured names of foes broken this floor (Results, no log regex). */
  brokenFoes?: string[];
  /** rc5-bal: max HP the run's hp was stored against. Missing = a pre-rc5 save (L1 max 52); normalizeSave scales it. */
  hpBasis?: number;
  /** rc5-bal4: Alex's turn on this floor, from 1 (status line "T n"). Missing on old saves = 1. */
  turnNo?: number;
  /** rc5-bal5: the lines logged by the last button press (shown whole in the panel). */
  pressNo?: number;
  pressLogAt?: number;
  /** rc5-bal7: last sap source (name, where relative to facing, at range?) and the press it happened on. */
  threat?: { who: string; where: string; ranged: boolean; at: number };
  pressLog?: string[];
  hp: number;
  de: number;
  dh: number;
  moves: number;
  turn: "player" | "enemy";
  acted: boolean;
  fear: number;
  /**
   * Fear immunity (user ruling Oct 25, 2026: one turn of immunity after fear ends), counted in enemy phases.
   * Set to 2 on the player turn fear spends its last stack: the enemy phase after that blocked turn, and the one
   * after Alex's first free turn, can't land fear, so that free turn is the immune turn. Each player turn start
   * takes one off. Old saves: missing reads as 0, a legacy `true` as 1.
   */
  fearImmune?: number | boolean;
  blur: number;
  guard: boolean;
  soulUsed: boolean;
  scripts: Record<string, number>;
  charges: Record<string, boolean>;
  guards: Record<string, boolean>;
  wounds: Record<string, number>;
  log: string[];
  /** Smog, paper-cuts, webs, and one-shot marks from the enemy book. */
  poison?: number;
  bleed?: number;
  webbed?: number;
  marks?: Record<string, boolean>;
  /** Tile Alex started his current player turn on (DE regen same-tile rule, Oct 25, 2026). Missing on old saves. */
  turnFrom?: { x: number; z: number };
  /** True once Alex takes any step this player turn (walk-off-and-back still counts as moved). Missing on old saves. */
  movedThisTurn?: boolean;
  /** rc5-bal9: this player turn's action was taken by fear (Focus lifts it, see gridAct). Cleared at each turn start. */
  fearedTurn?: boolean;
  /** Status effects on Alex (GDD §9.4, Oct 25 2026). Missing on old saves = none. */
  status?: import("./status").AlexStatus;
  /** Positive statuses per enemy id on this floor. Missing on old saves = none. */
  foeFx?: Record<string, import("./status").FoeStatus>;
  /**
   * rc5-bal9-minimap: tiles Alex has seen on this floor (indices z * 34 + x), tagged with the hall / floor / seed they
   * belong to. Optional: old saves and a fresh floor have none (the minimap starts from where he stands); a set tagged
   * for another floor is ignored. Display only, no rule reads it.
   */
  explored?: { d: DungeonId; f: number; s: number; t: number[] };
  /** Item Steal: what each thief holds (bag ids or "stone"/"dreamstone"); returned if it falls on this floor. */
  stolen?: Record<string, string[]>;
};

/** Counters the ending selector reads (GDD §7.1(d) items 3-5) and the per-woman tie rule (endings.ts). */
export type Tally = {
  /** Money earned (positive money effects). */
  earned: number;
  /** Dream days (endings.ts isDreamDay; Proposal, pending user), counted at sleep. */
  dreamDays: number;
  /** Pop-up Leaves (dialogue v2). */
  leaves: number;
  /**
   * No-shows where the -15 rule was applied (dialogue v2). Grok's -6 missed promises / burned dates count only when
   * endings.data.ts COUNT_GROK_PROMISE_NOSHOWS is on (the user's call, default off).
   */
  noShows: number;
  /** The current day's dream-day inputs: day phases spent in the dream, and whether a waking event was skipped/left. */
  today: { day: number; dreamPhases: number; skipped: boolean };
  /** Skippable story scenes Alex attended (LOSER "significant"); mandatory scenes are never listed. */
  skippableAttended: number[];
  /** Women in the order Alex first met them in person. */
  firstMet: CharacterId[];
};

export type Save = {
  /** 1 = Grok's -20..100 affinity (persist version 0); 2 = -500..+500 (endings.data.ts SAVE_VERSION). */
  version: 1 | 2;
  started: boolean;
  day: number;
  slot: Slot;
  money: number;
  energy: number;
  xp: number;
  spent: Partial<Record<StatId, number>>;
  bonus: Partial<Record<StatId, number>>;
  affinity: Record<CharacterId, number>;
  /** Free-loop gains already given today (affinity.ts freeGain). Absent on old saves = none yet. */
  freeAffinity?: { day: number; got: Partial<Record<CharacterId, number>> };
  ranks: Record<CharacterId, number>;
  promises: Partial<Record<CharacterId, number>>;
  flags: Record<string, boolean>;
  stones: number;
  dreamCoins: number;
  /** Rare floor find. One of these leaves a hall before the boss. Not the coin-cache boon. */
  dreamStones: number;
  /** City drop point after a neighborhood ride, bus, or taxi. Null uses the ward spawn. */
  mark: { x: number; z: number } | null;
  /** Dream energy carried into the next hall. Null means full. A fall restores it to full. */
  dreamPool: number | null;
  gear: Record<"weapon" | "head" | "chest" | "arms" | "legs" | "feet", string | null>;
  bag: { id: string; qty: number }[];
  dreamRun: DreamRun | null;
  soulGate: boolean;
  ward: string;
  /** Story-batch6 510: city door id Alex entered the current interior
   * through (loft vs cafe, Beverly vs Edgewater); exit returns there.
   * Absent/null on old saves = ward-based fallback. */
  enteredDoor?: string | null;
  drive: CharacterId | null;
  journal: JournalEntry[];
  phoneChoices: Record<string, string>;
  /** GM333: phone beats opened/read (beat id -> true). Absent on old saves = {}. */
  phoneRead?: Record<string, boolean>;
  /** Gifts (2026-12-26): last day each woman received a gift; 1 per woman per 5 days (gifts.ts). Absent on old saves = never. */
  giftLastDay?: Partial<Record<CharacterId, number>>;
  scene: SceneId;
  combat: CombatState | null;
  avoidCount: number;
  /** Accumulated play time in seconds (slot header, task 18). Absent on old saves = 0. */
  play_seconds?: number;
  /** Fog of war (task 43): hood ids whose collectors Alex has walked. */
  walkedCollectors?: string[];
  /** Ending inputs (save v2). Old saves get an empty tally on load. */
  tally: Tally;
};

export type PhoneChoice = {
  id: string;
  label: string;
  reply: string;
  effects?: Effect[];
  need?: { stat: StatId; min: number };
};

export type PhoneBeat = {
  id: string;
  dayMin?: number;
  needFlag?: string;
  blockFlag?: string;
  /** Hide this text once any of these flags exist. */
  hideAny?: string[];
  /** Hide this text once a later scene already happened. */
  hideFlag?: string;
  incoming: string;
  choices: PhoneChoice[];
};