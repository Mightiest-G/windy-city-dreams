import { create } from "zustand";
import { dedupePost, loc, sceneLocParts, turnawayText } from "./story-loc.gen";
import { createJSONStorage, persist } from "zustand/middleware";
import { DISTRICTS, THREADS, freshSave, resolveLine } from "./content";
import { HALL_NAME, dreamDefeat, exitBlocked, gridAct as runGrid, hallEpilogue, onDreamWin, shownPressLog, syncSim, type GridAct } from "./dungeon";
import { DOORS, wardById } from "./city";
import { sim } from "./input";
import { bagQty, emptyGear, gearById, levelFromXp, rg7LevelBanner } from "./dream";
import {
  DISTRICT_WARD,
  HOODS,
  hoodById,
  isDreamScene,
  taxiBump,
  transportFare,
} from "./neighborhoods";
import {
  ACT8_GATES,
  actCombat,
  applyAct8TurnAway,
  beatReady,
  applyEffects,
  checkStat,
  gridStats,
  normalizeSave,
  sheet,
  sleep,
  spawnPose,
  startCombat,
  travelSlotAdvance,
  waitHour,
  winRewards,
  type Act,
  chocolateNote,
} from "./logic";
import type { CharacterId, Choice, DreamRun, Effect, Mode, Save, SceneId, StatId } from "./types";
import {
  POPUP_DELTA,
  WHEEL,
  applyAffinity,
  name as personName,
  specScene,
  toastFor,
  wheelChoice,
  type FlavorId,
  type PopupOption,
  type Toast,
} from "./dialogue";
import { appendLog, canOpenLog, deltaText, type LogEntry } from "./conversation-log";
import { REFUSE_LEDGER_KEY, SAVE_BACKUP_KEY, SAVE_VERSION } from "./endings.data";
import {
  attendScene,
  countLeave,
  endingCard,
  markEndingSeen,
  reconcileManualLoad,
  refuseAlexa,
  sacrificeAlexa,
  selectEnding,
  type EndingCard,
  type RefuseLedger,
} from "./endings";
import type { AlexaChoiceId } from "./endings.data";
import { grokScene } from "./scenes";
import { gateTurnAway } from "./affinity";
import { applyGateTurnAwayPermanent } from "./story-packs";
import { applyAnyaRoomPopupResolution } from "./act2-v11a";
import { ACT9_10_ENDING_NODE, ALEXA_CHOICE_NODE } from "./act9-10-nodes";
import { playSfx } from "./audio";
import { giveGift as applyGift } from "./gifts";
import { continueTarget, readSlot, writeSlot, deleteSlot as deleteSlotRecord, isAutoSlot, isBackupSlot, saveSlotLabel, type SlotId } from "./save-slots";
import { defeatResults, victoryResults, type ResultsData } from "./results";
import { applySettings, loadSettings, saveSettings, type Settings } from "./settings";

let liveSession = false;
/** Play-time folding (task 18): elapsed session seconds fold into save.play_seconds on slot writes. */
let sessionStartedAt = Date.now();
function foldPlayTime(save: Save): Save {
  const now = Date.now();
  const elapsed = Math.max(0, Math.floor((now - sessionStartedAt) / 1000));
  sessionStartedAt = now;
  return elapsed ? { ...save, play_seconds: (save.play_seconds ?? 0) + elapsed } : save;
}
/** Autosave record write (task 19); returns the folded save to keep in state. */
let lastSavedJson = "";
function markSaved(save: Save) {
  lastSavedJson = JSON.stringify(save);
}
/** Playtest-11 mirror stamp: partialize runs on every state change,
 * but the stamp only moves when the SAVE itself changed — opening
 * settings on the title must not make the mirror "newest". */
let mirrorStampJson = "";
let mirrorStamp = "";
function stampMirror(save: Save, prior: string | null, mode: Mode): string {
  const json = JSON.stringify(save);
  if (json !== mirrorStampJson) {
    mirrorStampJson = json;
    // Only live play stamps the mirror. At the title the save can be
    // swapped (rehydrate, import, slot management) without progress;
    // stamping then would make an untouched mirror "newest" and
    // Continue would load it over a genuinely newer slot.
    if (mode !== "title") mirrorStamp = new Date().toISOString();
    else if (prior) mirrorStamp = prior;
  } else if (mode === "title" && prior) {
    mirrorStamp = prior;
  } else if (!mirrorStamp && prior) {
    mirrorStamp = prior;
  }
  return mirrorStamp;
}
/** Task 19: autosave when a floor checkpoint is reached (new floor, or hall cleared). */
export function autosaveIfFloorCheckpoint(prev: Save, next: Save): Save {
  return checkpointAutosave(prev, next).save;
}
/** Task 185: actual autosave result for Results checkpointSaved (write + toggle + started).
 * Bug-batch3 1: a defeat exit (dungeon -> crossroads, non-epilogue banner, no
 * hall-clear flag) is never a floor checkpoint, so it never overwrites Autosave. */
export function checkpointAutosave(prev: Save, next: Save, banner?: string | null): { save: Save; saved: boolean } {
  const hallEnd =
    Boolean(prev.dreamRun) && next.dreamRun == null && next.scene === "crossroads" && prev.scene === "dungeon" &&
    (banner != null
      ? banner === hallEpilogue(prev.dreamRun!.dungeon)
      : Boolean(next.flags[`dung_${prev.dreamRun!.dungeon}`]) && !prev.flags[`dung_${prev.dreamRun!.dungeon}`]);
  const checkpoint =
    Boolean(prev.dreamRun) &&
    ((next.dreamRun != null && next.dreamRun.floor > prev.dreamRun!.floor) || hallEnd);
  if (!checkpoint || !next.started || !loadSettings().gameplay.autosave) return { save: next, saved: false };
  const folded = foldPlayTime(next);
  const saved = writeSlot("auto", folded) != null;
  if (saved) markSaved(folded);
  return { save: folded, saved };
}
function autosaveRecord(save: Save): Save {
  if (!save.started) return save;
  if (!loadSettings().gameplay.autosave) return save; // Gameplay tab toggle (task 21)
  const folded = foldPlayTime(save);
  if (writeSlot("auto", folded)) markSaved(folded);
  return folded;
}

/** Hold-on ledger (endings.data.ts REFUSE_LEDGER_KEY): Hold on stays locked across manual/slot loads (L316, open). */
function readLedger(): RefuseLedger | null {
  try {
    const raw = typeof localStorage === "undefined" ? null : localStorage.getItem(REFUSE_LEDGER_KEY);
    return raw ? (JSON.parse(raw) as RefuseLedger) : null;
  } catch {
    return null;
  }
}

function writeLedger(v: RefuseLedger | null) {
  if (typeof localStorage === "undefined") return;
  if (v) localStorage.setItem(REFUSE_LEDGER_KEY, JSON.stringify(v));
  else localStorage.removeItem(REFUSE_LEDGER_KEY);
}

/**
 * Ending inputs: a Grok node that is a numbered story scene (scenes.ts GROK_SCENES) counts as attended (skippable
 * ones feed LOSER), and the woman Alex is talking to in person joins tally.firstMet in meeting order (GDD §7.1 L267).
 * Phone threads and invite flags are not a meeting.
 */
function noteAttendance(save: Save, node: string, who: CharacterId | null): Save {
  return attendScene(save, grokScene(node), who ? [who] : []);
}
let lastFlavor: string | null = null;
let snap: Pick<State, "save" | "mode" | "node" | "banner" | "entryFrom" | "hop"> | null = null;

/**
 * Before a pre-v2 save is migrated, keep the untouched persisted blob under SAVE_BACKUP_KEY so a rollback to a build
 * without migrate can restore it. Written once: an existing backup is never overwritten.
 */
function backupLegacySave(name: string, persisted: unknown, version: number) {
  if (typeof localStorage === "undefined" || localStorage.getItem(SAVE_BACKUP_KEY) !== null) return;
  const raw = localStorage.getItem(name) ?? JSON.stringify({ state: persisted, version });
  localStorage.setItem(SAVE_BACKUP_KEY, raw);
}

const guard = {
  getItem: (name: string) => {
    if (typeof window === "undefined" || liveSession) return null;
    return localStorage.getItem(name);
  },
  setItem: (name: string, value: string) => {
    if (typeof localStorage !== "undefined") localStorage.setItem(name, value);
  },
  removeItem: (name: string) => {
    if (typeof localStorage !== "undefined") localStorage.removeItem(name);
  },
};

function aliasNode(node: string, save: Save) {
  if (node === "computer" && save.flags.saw_computer) return "computer_back";
  if (node === "clerk" && save.flags.worked_today) return "clerk_done";
  if (node === "lily_date" && save.flags.lily_date_done) return "lily_after";
  if (node === "amber_date" && save.flags.amber_date_done) return "amber_after";
  return node;
}

function place(
  scene: SceneId,
  from: SceneId | null,
  ward?: string,
  run?: DreamRun | null,
  mark?: { x: number; z: number } | null,
) {
  const dream = run !== undefined ? run : useGame.getState().save.dreamRun;
  if (scene === "dungeon" && dream) {
    syncSim(dream, sim);
    sim.orbit = 0;
    sim.pitch = 0;
    return;
  }
  const saved = useGame.getState().save;
  const spot = mark !== undefined ? mark : scene === "city" ? saved.mark : null;
  const p = spawnPose(scene, from, ward ?? saved.ward, spot, saved.enteredDoor);
  sim.x = p.x;
  sim.z = p.z;
  sim.yaw = p.yaw;
  sim.speed = 0;
  sim.orbit = 0;
  sim.pitch = 0;
}

export function levelNote(prevXp: number, save: Save, banner: string | null, defeated = false) {
  const prev = levelFromXp(prevXp).level;
  const now = levelFromXp(save.xp).level;
  const prevMaxHp = sheet({ ...save, xp: prevXp }).hp;
  return rg7LevelBanner(prev, now, prevMaxHp, sheet(save).hp, banner, defeated);
}

/**
 * Results for a grid transition (tasks 30-34), shared by gridAct and the world
 * stepDream path: floor clear (bossDown flips), hall end (epilogue banner), or
 * defeat (run cleared to the crossroads any other way). Snapshot for Defeat is
 * taken from `prev`, before dreamDefeat cleared the run (task 31).
 */
export function gridResults(prev: Save, next: Save, banner: string | null, checkpointSaved = false): ResultsData | null {
  const run = prev.dreamRun;
  if (!run) return null;
  const hallEnd = !next.dreamRun && next.scene === "crossroads" && banner === hallEpilogue(run.dungeon);
  const defeated = !next.dreamRun && next.scene === "basement" && !hallEnd;
  const floorClear = Boolean(next.dreamRun?.bossDown) && !run.bossDown && next.dreamRun!.floor === run.floor;
  if (defeated) return defeatResults(prev, next, [...(run.log ?? []), ...(banner ? [banner] : [])]);
  if (!hallEnd && !floorClear) return null;
  return victoryResults({
    title: hallEnd ? `${HALL_NAME[run.dungeon]} cleared` : "Floor clear",
    subtitle: hallEnd ? (banner ?? "") : "The stairs are open.",
    prevXp: prev.xp,
    save: next,
    maxHpBefore: sheet(prev).hp,
    maxHpAfter: sheet(next).hp,
    points: sheet(next).points,
    coinsGained: Math.max(0, next.dreamCoins - prev.dreamCoins),
    stonesGained: Math.max(0, next.stones - prev.stones),
    continueLabel: hallEnd ? "Return to the crossroads" : "Continue",
    hallName: HALL_NAME[run.dungeon], floor: run.floor,
    foesBroken: hallEnd ? [...(run.brokenFoes ?? [])] : [...(next.dreamRun?.brokenFoes ?? [])], // bug-batch3 10: old saves w/o brokenFoes -> empty, never stale prev-floor names
    statusLine: hallEnd ? (banner ?? "") : "The floor's bosses are down. The stairs open.",
    thisFloor: [
      {label:"Foes broken", value:String(next.dreamRun?.kills ?? run.kills ?? 0)},
      {label:"Turns", value:String(next.dreamRun?.turnNo ?? run.turnNo ?? 1)},
      {label:"HP left", value:`${next.dreamRun?.hp ?? run.hp} / ${sheet(next).hp}`},
      {label:"DE left", value:`${next.dreamRun?.de ?? run.de} / ${sheet(next).de}`},
      {label:"Stairs", value: hallEnd ? "Hall cleared" : "Open"},
    ],
    checkpointSaved,
    log: [...(next.dreamRun?.log ?? run.log ?? [])],
  });
}

/**
 * Legacy CombatPanel end (task 35): route to Results instead of the old
 * Stand up / Crossroads buttons. Rewards are already settled by fight();
 * a dream loss snapshots stacks/log before dreamDefeat clears the run.
 */
export function endCombat(prev: Save, save: Save): { save: Save; results: ResultsData } | null {
  const combat = save.combat;
  if (!combat || combat.phase === "player") return null;
  const id = combat.enemyId;
  const dreamLoss = id.startsWith("dng:") || id === "moth" || id === "mirror";
  if (combat.phase === "lost") {
    if (dreamLoss) {
      const seeded = save.dreamRun ? save : { ...save, dreamPool: combat.pde ?? save.dreamPool };
      const next = dreamDefeat(seeded);
      return { save: next, results: defeatResults(save, next, combat.log) };
    }
    const next: Save = { ...save, combat: null, scene: "basement" };
    return {
      save: next,
      results: defeatResults(save, next, combat.log, {
        subtitle: "You wake in the basement. The stone is sulking.",
        continueLabel: "Wake up",
      }),
    };
  }
  const next: Save = { ...save, combat: null };
  return {
    save: next,
    results: victoryResults({
      title: "Victory",
      subtitle: id === "mirror" ? "The mirror was a draft. You kept the version that leaves the house."
        : id === "moth" ? "The moth comes apart around the light."
        : "It comes apart. Check the floor for what it dropped.",
      prevXp: prev.xp,
      save: next,
      maxHpBefore: sheet(prev).hp,
      maxHpAfter: sheet(next).hp,
      points: sheet(next).points,
      coinsGained: Math.max(0, next.dreamCoins - prev.dreamCoins),
      stonesGained: Math.max(0, next.stones - prev.stones),
    }),
  };
}

const CAST_IDS = ["riley", "amber", "lily", "anya", "jess", "sarah", "olivia"] as const;

const GREET_CLIP: Record<(typeof CAST_IDS)[number], string> = {
  riley: "Wave",
  amber: "Hands_On_Hips",
  lily: "Shrug",
  anya: "Look_Around",
  jess: "Stretch",
  sarah: "Cross_Arms",
  olivia: "Lean",
};

function talker(node: string): (typeof CAST_IDS)[number] | null {
  const greet = node.startsWith("greet_") ? node.slice(6) : "";
  const tone = node.startsWith("tone_") ? (node.split("_")[1] ?? "") : "";
  const head = greet || tone || node.split("_")[0] || "";
  return CAST_IDS.find((id) => id === head) ?? null;
}

function dreamClip(save: Save, act: GridAct): string | null {
  if (act === "guard" || act === "reject") return "Weapon_Guard";
  if (act === "weave" || act === "focus" || act === "soul") return "Weapon_Cast";
  if (act !== "strike") return null;
  const worn = save.gear?.weapon;
  const byWeapon: Record<string, string> = {
    sword: "Weapon_Sword",
    axe: "Weapon_Axe",
    spear: "Weapon_Spear",
    staff: "Weapon_Staff",
    bow: "Weapon_Bow",
    gun: "Weapon_Gun",
    gloves: "Weapon_Gloves",
    claws: "Weapon_Claws",
  };
  return (worn && byWeapon[worn]) || "Weapon_Unarmed";
}

type Emote = { id: string; clip: string; token: number };

/** Optional affinity pop-up (Dialogue spec §6). `ready` once the outcome toast is gone; `next` = dialogue node after.
 * Task 108: `preWheel` pop-ups (scenes 18/26) sit BEFORE the wheel — openTalk parks one
 * not-ready behind the scene text, Continue (advanceLine) opens it, Help/dismiss returns to
 * the wheel node (`next`), Leave ends the scene and the wheel never plays. */
export type Popup = { scene: number; target: CharacterId; options: PopupOption[]; armed: boolean; ready: boolean; next: string | null; preWheel?: boolean; doneFlag?: string };
/** GM fix: end-placement pop-ups (48/53) fire at scene end, not after the wheel. */
export const END_POPUP_SCENES: readonly number[] = [48, 53];
export const PRE_WHEEL_POPUP_SCENES: readonly number[] = [18, 26];

type Scored = { save: Save; toast: Toast | null; popup: Popup | null };

type State = {
  save: Save;
  /** Playtest-11: when the legacy mirror (wcd-save-v1) last changed,
   * stamped in partialize; Continue compares it with slot savedAt. */
  savedAt: string | null;
  mode: Mode;
  node: string | null;
  banner: string | null;
  entryFrom: SceneId | null;
  hop: number;
  emote: Emote | null;
  toast: Toast | null;
  popup: Popup | null;
  postWheel: { speaker: string; text: string; next: string | null; scene?: number } | null;
  /** Conversation Log v0.2: session-only, never persisted (partialize keeps only `save`). */
  log: LogEntry[];
  logOpen: boolean;
  /** True when progress changed since the last slot/autosave write (Quit-to-title confirm, task 14). */
  dirtySinceSave: boolean;
  /** Accessibility settings (task 20), device-local record separate from saves. */
  settings: Settings;
  setSettings: (next: Partial<Settings>) => void;
  /** Results screen data (tasks 29-34); mode "results" freezes play and owns input. */
  results: ResultsData | null;
  closeResults: () => void;
  /** Batch4 208: true while paced enemy-phase lines are still showing; grid
   * actions/movement/equip/leave wait, Shift fast-forward + Enter skip stay live. */
  phaseInputLocked: boolean;
  setPhaseInputLocked: (locked: boolean) => void;
  /** Panel opened from Pause returns to Pause on close (Journal/Bonds). */
  panelReturn: Mode | null;
  /** Quit-to-title lands on the menu, not press-start (task 25). */
  titleAtMenu: boolean;
  /** Post-ending Credits (task 176): Title opens on its Credits view, Back to menu. */
  titleCredits: boolean;
  saveToSlot: (id: SlotId) => boolean;
  loadFromSlot: (id: SlotId) => boolean;
  deleteSlot: (id: SlotId) => boolean;
  openLog: () => void;
  closeLog: () => void;
  newGame: (slot?: SlotId) => void;
  continueGame: () => void;
  toTitle: () => void;
  setMode: (mode: Mode) => void;
  clearBanner: () => void;
  openTalk: (node: string) => void;
  pickChoice: (label: string) => void;
  /** Dialogue v2: commit a wheel flavor on a `line.wheel` line (dialogue.ts). */
  pickFlavor: (flavor: FlavorId) => void;
  /** Leave needs a second call (arms first). Stay/Help apply at once. */
  popupChoose: (option: PopupOption) => void;
  /** "Not now": no affinity change. */
  popupDismiss: () => void;
  clearToast: () => void;
  advanceLine: () => void;
  closePanels: () => void;
  phoneReply: (beatId: string, choiceId: string) => void;
  /** GM333: opening a thread marks its ready beats read (persisted). */
  markPhoneRead: (who: string) => void;
  travel: (scene: SceneId, doorId?: string) => void;
  arrive: (ward: string, ride: boolean) => void;
  goHood: (id: string, how: "walk" | "ride" | "bus" | "taxi") => void;
  rest: () => void;
  passHour: () => void;
  spend: (id: StatId) => void;
  fight: (act: Act) => void;
  finishFight: () => void;
  gridAct: (act: GridAct) => void;
  equip: (id: string) => void;
  leaveHall: () => void;
  /** The Alexa choice at scenes 253-255 (Canon §1/§5): "let-go" / "hold" (legacy "sacrifice" / "refuse"
   * accepted). Playable nodes are act9-10-nodes.ts (task 167); pickChoice calls this on the branch. */
  chooseAlexa: (choice: AlexaChoiceId | "sacrifice" | "refuse") => void;
  /** Gifts (2026-12-26): buy+give from the catalogue; 1 per woman per 5 days, +5 affinity (gifts.ts). */
  giveGift: (who: CharacterId, giftId: string) => void;
  /** Ending summary card (task 91); non-null freezes play behind the ending flow until Return to Title. */
  ending: EndingCard | null;
  /** Run the selector, mark the ending reached, show its summary card. */
  playEnding: () => void;
  /** Ending flow exit: clear the card and return to the title menu. */
  returnToTitleFromEnding: () => void;
  /** Ending flow exit via Credits (task 176): clear the card, Title opens on Credits. */
  showCreditsFromEnding: () => void;
};

type Get = () => State;
type Set = (p: Partial<State>) => void;

function wheelOpen(s: State): boolean {
  return s.mode === "dialogue" && !!s.node && !!resolveLine(s.node, s.save)?.wheel;
}

/** Grok's choice handling (was the body of pickChoice); `score` adds the v2 wheel scoring before the outcome lands. */
function runChoice(get: Get, set: Set, node: string, choice: Choice, score?: (s: Save) => Scored, deferShown = false) {
  const save = get().save;
  // Bug443: validate choice.next before any effects land. A missing node
  // logs the raw id for developers, shows the generic line, and returns
  // to play mode — never a dialogue mode with no line to show.
  if (choice.next && !resolveLine(aliasNode(choice.next, save), save)) {
    console.warn(`[wcd] missing dialogue node: ${choice.next} (from ${node})`);
    set({ mode: "play", node: null, popup: null, postWheel: null, banner: "That moment isn't available yet." });
    return;
  }
  const applied = applyEffects(save, choice.effects ?? [], node);
  let toast: Toast | null = null;
  let popup: Popup | null = null;
  if (score && !applied.burned) {
    const r = score(applied.save);
    applied.save = r.save;
    toast = r.toast;
    popup = r.popup;
  }
  if (applied.rest) {
    const slept = autosaveRecord(sleep(applied.save)); // task 19: autosave on day advance
    place("basement", save.scene, slept.ward);
    const banner = levelNote(save.xp, slept, "Early morning. The block is still blue.");
    const next = { save: slept, mode: "play" as const, node: null, banner, entryFrom: null as SceneId | null, hop: get().hop + 1 };
    snap = next;
    set({ ...next, toast: toast ?? get().toast, popup: null });
    return;
  }
  if (!applied.burned) applied.save = noteAttendance(applied.save, node, talker(node));
  let combat = applied.save.combat;
  let mode: Mode = "play";
  let nextNode: string | null = null;
  let banner: string | null = applied.burned ? "Burnout. The block wins this hour." : null;
  if (applied.combat) {
    combat = startCombat(applied.save, applied.combat);
    mode = "combat";
    popup = null;
  } else if (choice.next) {
    nextNode = choice.next;
    mode = "dialogue";
  }
  // rc5-bal7: taking the chocolate says what it did to dream energy (it never touched the day Energy bar).
  if (choice.effects?.some((e) => e.op === "chocolate" && e.accept) && !applied.burned) banner = chocolateNote(save, applied.save);
  banner = levelNote(save.xp, applied.save, banner);
  const sceneChanged = applied.save.scene !== save.scene;
  const shifted = applied.save.scene === "city" && applied.save.mark !== save.mark;
  if (sceneChanged || shifted) place(applied.save.scene, save.scene, applied.save.ward, applied.save.dreamRun, applied.save.mark);
  set({
    save: { ...applied.save, combat },
    mode: popup ? "popup" : nextNode ? "dialogue" : mode,
    node: popup ? null : nextNode,
    popup: popup ? { ...popup, next: nextNode } : null,
    toast: toast ?? get().toast,
    banner,
    entryFrom: sceneChanged ? save.scene : get().entryFrom,
    hop: sceneChanged || shifted ? get().hop + 1 : get().hop,
    // Log-on-display: the destination line is logged as it appears, not when it is left.
    // A pop-up defers it to popupChoose/popupDismiss; pickFlavor defers it behind postWheel.
    ...(nextNode && !popup && !deferShown ? { log: appendShown(get().log, nextNode, applied.save) } : {}),
  });
}

/**
 * Conversation Log append-on-display: a line is recorded when it appears (openTalk, advance to
 * the next node, a choice/flavor destination, postWheel once the pop-up clears), never when it
 * is left — so opening the log on a scene's first line already shows that line, and leaving a
 * line never duplicates it.
 */
function appendShown(log: LogEntry[], node: string, save: Save): LogEntry[] {
  const line = resolveLine(node, save);
  if (!line) return log;
  return appendLog(log, {
    kind: "line",
    speaker: line.speaker,
    text: line.text,
    scene: line.wheel?.scene ?? grokScene(node),
    place: save.scene,
  });
}

function appendPostWheel(log: LogEntry[], pw: NonNullable<State["postWheel"]>, save: Save): LogEntry[] {
  return appendLog(log, { kind: "line", speaker: pw.speaker, text: pw.text, scene: pw.scene ?? null, place: save.scene });
}

export const useGame = create<State>()(
  persist(
    (set, get) => ({
      save: freshSave(),
      savedAt: null,
      mode: "title",
      node: null,
      banner: null,
      entryFrom: null,
      hop: 0,
      emote: null,
      toast: null,
      popup: null,
      postWheel: null,
      log: [],
      logOpen: false,
      dirtySinceSave: false,
      phaseInputLocked: false,
      setPhaseInputLocked: (locked) => { if (get().phaseInputLocked !== locked) set({ phaseInputLocked: locked }); },
      results: null,
      ending: null,
      panelReturn: null,
      titleAtMenu: false,
      titleCredits: false,
      settings: loadSettings(),
      setSettings: (next) => {
        const cur = get().settings;
        const settings = saveSettings({
          ...cur, ...next,
          gameplay: { ...cur.gameplay, ...(next.gameplay ?? {}) },
          controls: { ...cur.controls, ...(next.controls ?? {}), binds: { ...cur.controls.binds, ...(next.controls?.binds ?? {}) } },
          audio: { ...cur.audio, ...(next.audio ?? {}) },
        });
        applySettings(settings);
        set({ settings });
      },
      saveToSlot: (id) => {
        // Playtest-6: backup2/backup3 (and auto2/auto3) were missing here,
        // so a manual save could be written straight into a backup slot.
        if (isAutoSlot(id) || isBackupSlot(id) || !get().save.started) return false;
        const folded = foldPlayTime(get().save);
        if (!writeSlot(id, folded)) return false;
        markSaved(folded);
        set({ save: folded, dirtySinceSave: false, banner: `Saved to Slot ${id}.` });
        return true;
      },
      loadFromSlot: (id) => {
        const slot = readSlot(id);
        if (slot.state !== "used") return false;
        liveSession = true;
        sessionStartedAt = Date.now();
        // Hold-on ledger: a manual/slot load from before 253-255 does not undo TRUE_LOCKED (L316).
        const save = reconcileManualLoad(normalizeSave(slot.record.save), readLedger());
        markSaved(save);
        place(save.scene, null, save.ward, save.dreamRun, save.mark);
        const next = {
          save,
          mode: (save.combat ? "combat" : "play") as Mode,
          node: null,
          banner: `Loaded ${isAutoSlot(id) ? saveSlotLabel(id).toLowerCase() : isBackupSlot(id) ? `${saveSlotLabel(id).toLowerCase()} save` : `Slot ${id}`}.`,
          entryFrom: null,
          hop: get().hop + 1,
        };
        snap = next;
        set({ ...next, toast: null, popup: null, postWheel: null, log: [], logOpen: false, dirtySinceSave: false, results: null, ending: null, panelReturn: null, phaseInputLocked: false }); // GM341: load/new/continue never inherit a pacing lock
        return true;
      },
      deleteSlot: (id) => deleteSlotRecord(id),
      // L5: dialogue (and its pop-up sub-state) only; opening pauses dialogue (L1) because
      // advance/choice/flavor/pop-up all refuse while logOpen, and mode/node/popup stay put,
      // so close returns the exact line, wheel focus and pending pop-up.
      openLog: () => {
        if (canOpenLog(get().mode)) set({ logOpen: true });
      },
      closeLog: () => set({ logOpen: false }),
      // Task 27: the Title slot picker confirms before a used slot is replaced; the
      // fresh save is written into the chosen slot at once, never silently over it.
      newGame: (slot) => {
        playSfx("jazz-sax-stinger", 0.35, 2.5);
        liveSession = true;
        writeLedger(null);
        sessionStartedAt = Date.now();
        const save: Save = { ...freshSave(), started: true, scene: "bronzeville" };
        if (slot && !isAutoSlot(slot) && !isBackupSlot(slot)) writeSlot(slot, save);
        markSaved(save);
        place("bronzeville", null);
        const next = { save, mode: "play" as const, node: null, banner: null, entryFrom: null, hop: 1 };
        snap = next;
        set({ ...next, toast: null, popup: null, postWheel: null, log: [], logOpen: false, dirtySinceSave: false, results: null, ending: null, panelReturn: null, phaseInputLocked: false }); // GM341: load/new/continue never inherit a pacing lock
      },
      // Task 26 + playtest-11: Continue loads the newest DATED save.
      // The legacy mirror is stamped on every save change, so progress
      // past the last checkpoint (mirror newer than every slot) resumes
      // instead of rewinding to the checkpoint slot.
      continueGame: () => {
        const target = continueTarget();
        if (target?.kind === "slot" && get().loadFromSlot(target.slot.id)) return;
        liveSession = true;
        sessionStartedAt = Date.now();
        const raw = get().save.started ? get().save : { ...freshSave(), started: true };
        const save = normalizeSave(raw);
        markSaved(save);
        place(save.scene, null, save.ward, save.dreamRun, save.mark);
        const mode: Mode = save.combat ? "combat" : "play";
        const next = { save, mode, node: null, banner: null, entryFrom: null, hop: get().hop + 1 };
        snap = next;
        set({ ...next, toast: null, popup: null, postWheel: null, log: [], logOpen: false, dirtySinceSave: false, results: null, ending: null, panelReturn: null, phaseInputLocked: false }); // GM341: load/new/continue never inherit a pacing lock
      },
      toTitle: () => set({ mode: "title", titleAtMenu: true, titleCredits: false, node: null, popup: null, postWheel: null, log: [], logOpen: false, results: null, ending: null, panelReturn: null, phaseInputLocked: false }), // GM341
      // Task 29: Results owns UI input; Continue is the only way out, and it leaves
      // no level-up banner behind (RG7 B/D).
      closeResults: () => {
        if (get().mode !== "results") return;
        set({ mode: "play", results: null, banner: null, node: null, phaseInputLocked: false }); // GM341 Close
      },
      setMode: (mode) => {
        // The wheel has no cancel and the pop-up resolves through its own buttons (Dialogue spec §6, §7).
        // Conversation Log open pauses dialogue (L1): no panel/mode change behind it.
        // Results (task 29) owns input until Continue.
        if (get().logOpen || wheelOpen(get()) || get().mode === "popup") return;
        if (get().mode === "results" && mode !== "journal") return;
        set({ mode, node: null, panelReturn: get().mode === "results" ? "results" : get().mode === "pause" && (mode === "journal" || mode === "bonds") ? "pause" : get().panelReturn });
      },
      clearBanner: () => set({ banner: null }),
      openTalk: (node) => {
        const id = aliasNode(node, get().save);
        if (!resolveLine(id, get().save)) {
          // GM393: missing dialogue node — log the raw id as a diagnostic
          // for developers, but never show it to the player; the banner is
          // generic and no story flags/mode change.
          console.warn(`[wcd] missing dialogue node: ${id}`);
          set({ banner: "That moment isn't available yet." });
          return;
        }
        const sceneNo = grokScene(id);
        const act8Gate = sceneNo != null ? ACT8_GATES[sceneNo] : undefined;
        const who = talker(id) ?? act8Gate?.who ?? null;
        const turned = gateTurnAway(get().save, id, who);
        if (turned && who) {
          if (act8Gate && sceneNo != null && (turned.gate === "actVIIIRepair" || turned.gate === "home")) {
            // Pre-321 A2-A4 + story-batch6 502/503: Act VIII repair/home
            // turn-away — flags/skip set. Approved display lines only:
            // Olivia 205 LOC_S205_* and Lily 214 LOC_S214_LILY_TURNAWAY_02
            // (01/03 stay hidden) in banner+log. The other Act VIII gates
            // (192/193/195/197/201/208) resolve with flags/skips only —
            // no invented banner or log line.
            const text = sceneNo === 205 && who === "olivia"
              ? `${loc("LOC_S205_OLIVIA_TURNAWAY_01")} ${loc("LOC_S205_OLIVIA_TURNAWAY_02")} ${loc("LOC_S205_ALEX_TURNAWAY_03")}`
              : sceneNo === 214 && who === "lily"
                ? loc("LOC_S214_LILY_TURNAWAY_02")
                : null;
            set({ save: applyAct8TurnAway(get().save, sceneNo), mode: "play", node: null, banner: text,
              ...(text ? { log: appendLog(get().log, { kind: "line", speaker: personName(who), text, scene: sceneNo, place: get().save.scene }) } : {}) });
          } else if (turned.gate === "home") {
            // GM5: the turn-away banner is also a Conversation Log line (scene-tagged),
            // so the gate outcome is in the log, not only a transient banner.
            set({ save: applyGateTurnAwayPermanent(get().save as any, who) as any, mode: "play", node: null, banner: turnawayText(who),
              log: appendLog(get().log, { kind: "line", speaker: personName(who), text: turnawayText(who), scene: turned.scene, place: get().save.scene }) });
          } else {
            const flags = { ...get().save.flags, [id + "_done"]: true, ["gate_skip_" + turned.gate + "_" + who]: true };
            delete flags[id];
            set({ save: { ...get().save, flags }, mode: "play", node: null, banner: turned.gate === "secondDate" ? "Second date skipped." : turnawayText(who) });
          }
          return;
        }
        const token = (get().emote?.token ?? 0) + 1;
        // Talking to her in person is meeting her (tally.firstMet order).
        const met = who ? attendScene(get().save, null, [who]) : get().save;
        // Task 108: scenes 18/26 Help/Leave pop-up before the wheel. Park it
        // not-ready behind the scene text; advanceLine opens it, then Help/dismiss
        // returns here for the wheel and Leave ends the scene (popupChoose).
        const wheelScene = resolveLine(id, met)?.wheel?.scene;
        const spec = wheelScene != null && PRE_WHEEL_POPUP_SCENES.includes(wheelScene) ? specScene(wheelScene) : undefined;
        const target = spec?.popup?.target as CharacterId | null | undefined;
        const options = (spec?.popup?.options ?? []).filter((o): o is PopupOption => o in POPUP_DELTA);
        const popup: Popup | null = spec && target && target in met.affinity && options.length
          ? { scene: spec.scene, target, options, armed: false, ready: false, next: id, preWheel: true }
          : null;
        set({
          save: met,
          mode: "dialogue",
          log: appendShown(get().log, id, met),
          node: id,
          popup,
          emote: who ? { id: who, clip: GREET_CLIP[who], token } : get().emote,
        });
      },
      advanceLine: () => {
        if (get().logOpen) return;
        playSfx("crosswalk-signal-beep", 0.07, 0.15);
        // Task 108: Continue past the scene text opens the pre-wheel pop-up (18/26).
        const pending = get().popup;
        if (pending?.preWheel && !pending.ready) {
          set({ mode: "popup", node: null, popup: { ...pending, ready: true } });
          return;
        }
        const pw = get().postWheel;
        if (pw) {
          set({
            ...(pw.next ? { log: appendShown(get().log, pw.next, get().save) } : {}),
            postWheel: null,
            mode: pw.next ? "dialogue" : "play",
            node: pw.next,
          });
          return;
        }
        const { node, save } = get();
        if (!node) return;
        const line = resolveLine(node, save);
        if (line?.wheel) return; // wheel lines are answered by flavor, never advanced past
        if (!line?.next) {
          set({ mode: "play", node: null });
          return;
        }
        const next = aliasNode(line.next, save);
        const who = talker(next) ?? talker(node);
        const token = (get().emote?.token ?? 0) + 1;
        set({
          node: next,
          log: appendShown(get().log, next, save),
          emote: who ? { id: who, clip: token % 2 === 0 ? "Nod" : "Talk", token } : get().emote,
        });
      },
      pickChoice: (label) => {
        if (get().logOpen) return;
        const { node, save } = get();
        if (!node) return;
        const line = resolveLine(node, save);
        // A wheel line is answered with a flavor (pickFlavor); its labels are only the outcomes the flavors play.
        if (line?.wheel) return;
        const choice = line?.choices?.find((c) => c.label === label);
        if (!choice) return;
        // GM fix: terminal Continue opens the end pop-up (48/53); doneFlag lands on resolve.
        if (line?.endPopup) {
          set({ mode: "popup", node: null, popup: { scene: line.endPopup.scene, target: line.endPopup.target,
            options: line.endPopup.options, armed: false, ready: true, next: null, doneFlag: line.endPopup.doneFlag } });
          return;
        }
        if (choice.need && checkStat(save, choice.need.stat) < choice.need.min) return;
        const deltas = (choice.effects ?? [])
          .filter((e) => e.op === "affinity")
          .map((e) => deltaText(e.n, personName(e.id)));
        set({
          log: appendLog(get().log, {
            kind: "choice",
            label: choice.label,
            ...(deltas.length ? { delta: deltas.join(" · ") } : {}),
            scene: grokScene(node),
            place: save.scene,
          }),
        });
        playSfx("atm-beep", 0.18, 0.4);
        runChoice(get, set, node, choice);
        // Acts IX-X (tasks 167/171): the scene 254 branch applies the Alexa
        // mechanics (flags/toll/ledger via chooseAlexa; replay Continue does
        // not re-ask), and scene 293's terminal Continue feeds playEnding so
        // the finale plays before the summary card. Zero dead ends: Hold on
        // routes 254 -> 256 (255 prose is the Let-her-go path only).
        if (node === ALEXA_CHOICE_NODE && (label === "Hold on" || label === "Let her go")) {
          get().chooseAlexa(label === "Hold on" ? "hold" : "let-go");
        } else if (node === ACT9_10_ENDING_NODE && label === "Continue") {
          get().playEnding();
        }
      },
      pickFlavor: (flavor) => {
        if (get().logOpen) return;
        // Task 108: the pre-wheel pop-up (18/26) resolves before any flavor pick.
        if (get().popup?.preWheel) return;
        lastFlavor = flavor;
        const { node, save, mode } = get();
        if (!node || mode !== "dialogue" || !WHEEL.some((w) => w.id === flavor)) return;
        const line = resolveLine(node, save);
        const spec = line?.wheel ? specScene(line.wheel.scene) : undefined;
        if (!line?.wheel || !spec) return;
        const focus = spec.focus.map((f) => f.who).filter((w): w is CharacterId => w in save.affinity);
        const choice = wheelChoice(line, flavor, focus);
        if (!choice) return;
        playSfx("jazz-sax-stinger", 0.22, 1.6);
        const deltas: string[] = [];
        const score = (s: Save): Scored => {
          let out = s;
          let toast: Toast | null = null;
          for (const f of spec.focus) {
            const who = f.who as CharacterId;
            if (!(who in out.affinity)) continue;
            const r = applyAffinity(out, who, "flavor", f.scores[flavor] ?? 0, { scene: spec.scene, flavor });
            out = r.save;
            deltas.push(deltaText(r.score, personName(who)));
            toast = toastFor(who, r.score, r.value, WHEEL.find((w) => w.id === flavor)!.label);
          }
          const target = spec.popup?.target as CharacterId | null | undefined;
          const options = (spec.popup?.options ?? []).filter((o): o is PopupOption => o in POPUP_DELTA);
          // Task 108: 18/26 already had their pop-up before the wheel — never a second one after.
          const popup = target && target in out.affinity && options.length && !PRE_WHEEL_POPUP_SCENES.includes(spec.scene) && !END_POPUP_SCENES.includes(spec.scene)
            ? { scene: spec.scene, target, options, armed: false, ready: !toast, next: null }
            : null;
          return { save: out, toast, popup };
        };
        runChoice(get, set, node, choice, score, true);
        // Post-wheel playback in dialogue (not banner): chosen wheel line -> reaction -> post.
        // Queued behind the affinity popup when one opens; Continue then goes to next/play.
        const parts = sceneLocParts(line.wheel.scene);
        const reaction = parts.reaction[flavor] ?? parts.reaction[{ aggressive: "agg", deflect: "def", direct: "dir", empathetic: "emp", flirt: "fli", sigma: "sig", witty: "wit" }[flavor] ?? ""];
        const text = [parts.wheel[flavor], reaction, dedupePost(reaction, parts.post)].filter(Boolean).join(" ");
        set({
          log: appendLog(get().log, {
            kind: "choice",
            label: parts.wheel[flavor] ?? WHEEL.find((w) => w.id === flavor)!.label,
            flavor: WHEEL.find((w) => w.id === flavor)!.label,
            outcome: choice.label,
            ...(deltas.length ? { delta: deltas.join(" · ") } : {}),
            scene: line.wheel.scene,
            place: save.scene,
          }),
        });
        const st = get();
        if (text && st.mode !== "combat") {
          const next = st.popup ? st.popup.next : st.mode === "dialogue" ? st.node : null;
          const pw = { speaker: line.speaker, text, next, scene: line.wheel.scene };
          // Behind a pop-up the postWheel text is not on screen yet; popupChoose/Dismiss logs it then.
          set({ postWheel: pw, ...(st.popup ? {} : { mode: "dialogue" as const, node, log: appendPostWheel(get().log, pw, get().save) }) });
        } else if (st.popup && st.mode === "dialogue" && st.node) {
          // No post-wheel text (home gates): pop-up returns to the next node.
          set({ popup: { ...st.popup, next: st.node } });
        } else if (!st.popup && st.mode === "dialogue" && st.node) {
          set({ log: appendShown(get().log, st.node, get().save) });
        }
      },
      popupChoose: (option) => {
        if (get().logOpen) return;
        const { popup, save } = get();
        if (!popup?.ready || !popup.options.includes(option)) return;
        if (option === "leave" && !popup.armed) {
          set({ popup: { ...popup, armed: true } });
          return;
        }
        playSfx(option === "leave" ? "blues-guitar-riff" : "cash-register", 0.25, 1.4);
        const r = applyAffinity(save, popup.target, option, POPUP_DELTA[option]);
        const label = { stay: "Stay", help: "Help", leave: "Leave" }[option];
        // A Leave counts for LONER and makes today a dream day (endings.ts countLeave).
        let next = option === "leave" ? { ...r.save, tally: countLeave(r.save.tally, r.save.day) } : r.save;
        if (popup.doneFlag) next = { ...next, flags: { ...next.flags, [popup.doneFlag]: true } };
        // Anya scene 52 popup Leave: route flag only, no setlist/outcome journal.
        if (popup.target === "anya" && popup.scene === 52) {
          next = applyAnyaRoomPopupResolution(next, lastFlavor ?? "", option) as Save;
          if (option === "leave") { const flags = { ...next.flags }; delete flags.anya_setlist; delete flags.anya_played; next = { ...next, flags }; }
        }
        const pw = get().postWheel;
        let log = appendLog(get().log, {
          kind: "choice",
          label,
          delta: deltaText(r.score, personName(popup.target)),
          scene: popup.scene,
          place: save.scene,
        });
        // Task 108: Leave at a pre-wheel pop-up (18/26) ends the scene — the wheel
        // does not play. Same ending bookkeeping as a wheel outcome (done flag, invite
        // flag cleared, slot spent), minus the wheel score/post-wheel text.
        if (popup.preWheel && option === "leave" && popup.next) {
          next = applyEffects(next, [
            { op: "flag", id: `${popup.next}_done` },
            { op: "flag", id: popup.next, on: false },
            { op: "slot" },
          ]).save;
          set({ save: next, popup: null, postWheel: null, toast: toastFor(popup.target, r.score, r.value, label), mode: "play", node: null, log });
          return;
        }
        // What the pop-up was covering appears now: postWheel text, else the next node.
        // A pre-wheel Help returns to the wheel node, whose text was already logged on open.
        log = pw ? appendPostWheel(log, pw, next) : popup.next && !popup.preWheel ? appendShown(log, popup.next, next) : log;
        set({
          save: next,
          popup: null,
          toast: toastFor(popup.target, r.score, r.value, label),
          mode: pw || popup.next ? "dialogue" : "play",
          node: popup.next,
          log,
        });
      },
      popupDismiss: () => {
        if (get().logOpen) return;
        const { popup, save } = get();
        if (!popup?.ready) return;
        let next = popup.target === "anya" && popup.scene === 52 ? (applyAnyaRoomPopupResolution(save, lastFlavor ?? "", "dismiss") as Save) : save;
        if (popup.doneFlag) next = { ...next, flags: { ...next.flags, [popup.doneFlag]: true } };
        const pw = get().postWheel;
        // Pre-wheel dismiss (task 108) returns to the wheel node already logged on open.
        const log = pw ? appendPostWheel(get().log, pw, next) : popup.next && !popup.preWheel ? appendShown(get().log, popup.next, next) : get().log;
        set({ save: next, popup: null, mode: pw || popup.next ? "dialogue" : "play", node: popup.next, log });
      },
      clearToast: () => {
        const { popup } = get();
        set({ toast: null, popup: popup && !popup.ready ? { ...popup, ready: true } : popup });
      },
      closePanels: () => {
        if (get().logOpen || wheelOpen(get()) || get().mode === "popup" || get().postWheel) return;
        if (get().mode === "results" && get().panelReturn !== "results") return;
        const back = get().panelReturn;
        set({ mode: back ?? "play", node: null, panelReturn: null });
      },
      markPhoneRead: (who) => {
        const save = get().save;
        const thread = THREADS.find((t) => t.id === who);
        if (!thread) return;
        const phoneRead = { ...(save.phoneRead ?? {}) };
        let changed = false;
        for (const beat of thread.beats) {
          if (!save.phoneChoices[beat.id] && beatReady(save, beat) && !phoneRead[beat.id]) {
            phoneRead[beat.id] = true;
            changed = true;
          }
        }
        if (changed) set({ save: { ...save, phoneRead } });
      },
      phoneReply: (beatId, choiceId) => {
        const save = get().save;
        let effects: Effect[] | undefined;
        let found = false;
        for (const thread of THREADS) {
          const beat = thread.beats.find((b) => b.id === beatId);
          if (!beat) continue;
          // Playtest: a corrupt saved choice id must not softlock the beat.
          if (beat.choices.some((c) => c.id === save.phoneChoices[beatId])) return;
          const choice = beat.choices.find((c) => c.id === choiceId);
          if (choice) {
            found = true;
            if (choice.need && checkStat(save, choice.need.stat) < choice.need.min) return;
            effects = choice.effects;
          }
        }
        if (!found) return;
        const withChoice: Save = {
          ...save,
          phoneChoices: { ...save.phoneChoices, [beatId]: choiceId },
          phoneRead: { ...(save.phoneRead ?? {}), [beatId]: true },
        };
        playSfx("phone-ring", 0.2, 1.2);
        const applied = applyEffects(withChoice, effects ?? []);
        const banner = levelNote(
          save.xp,
          applied.save,
          applied.burned ? "Burnout. Somebody felt the miss." : null,
        );
        const sceneChanged = applied.save.scene !== save.scene;
        const shifted = applied.save.scene === "city" && applied.save.mark !== save.mark;
        if (sceneChanged || shifted) place(applied.save.scene, save.scene, applied.save.ward, applied.save.dreamRun, applied.save.mark);
        set({
          save: applied.save,
          banner,
          mode: applied.burned ? "play" : "phone",
          entryFrom: sceneChanged ? save.scene : get().entryFrom,
          hop: sceneChanged || shifted ? get().hop + 1 : get().hop,
        });
      },
      travel: (scene, doorId) => {
        const from = get().save.scene;
        if (from === scene) {
          set({ mode: "play" });
          return;
        }
        if (from === "dungeon") return;
        if (
          (from === "crossroads" || from === "factory") &&
          scene !== "crossroads" &&
          scene !== "factory" &&
          scene !== "basement" &&
          scene !== "dungeon"
        ) {
          return;
        }
        playSfx(from === "train" ? "train-door-chime" : scene === "train" ? "l-train-doors-closing" : "elevator-ding", 0.35, 2);
        // Story-batch6 510: exit returns to the entered door (loft vs
        // cafe, Beverly vs Edgewater); ward match only as old-save
        // fallback, never the first DOORS row for the scene.
        const entered = DOORS.find((d) => d.id === get().save.enteredDoor && d.scene === from)
          ?? DOORS.find((d) => d.scene === from && d.ward === get().save.ward)
          ?? DOORS.find((d) => d.scene === from && !d.rank);
        const entryDoor = doorId ? DOORS.find((d) => d.id === doorId && d.scene === scene) : undefined;
        let ward = get().save.ward;
        if (scene === "city" && from === "bronzeville") ward = "south";
        else if (scene === "city" && entered) ward = entered.ward;
        else if (entryDoor) ward = entryDoor.ward;
        const clearMark = scene === "city" && from !== "train";
        place(scene, from, ward, undefined, clearMark ? null : undefined);
        set((s) => {
          const flags = { ...s.save.flags };
          if (scene === "theater") flags.outfit_riley = true;
          if (scene === "laundry") flags.outfit_lily = true;
          if (scene === "cafe") flags.outfit_amber = true;
          if (scene === "argyle") flags.outfit_anya = true;
          if (scene === "track") flags.outfit_jess = true;
          if (scene === "wells") flags.outfit_sarah = true;
          if (scene === "edgewater") flags.outfit_olivia = true;
          if (scene === "basement") flags.been_basement = true;
          const landed = clearMark ? null : s.save.mark;
          const near = landed
            ? HOODS.find((h) => Math.hypot(h.x - landed.x, h.z - landed.z) < 1)
            : undefined;
          return {
            save: { ...s.save, scene, ward, flags, mark: clearMark ? null : s.save.mark,
              enteredDoor: entryDoor ? entryDoor.id : scene === "city" || scene === "bronzeville" ? null : s.save.enteredDoor },
            mode: "play" as const,
            entryFrom: from,
            hop: s.hop + 1,
            node: null,
            banner: from === "train"
              ? near
                ? `${near.name}. The doors open onto the block.`
                : `${wardById(ward).name}. The doors open onto the avenue.`
              : s.banner,
          };
        });
      },
      arrive: (ward, ride) => {
        if (isDreamScene(get().save.scene)) return;
        const from = get().save.scene;
        playSfx(ride ? "l-train-horn" : "bus-door-open", 0.35, 2.5);
        const scene: SceneId = ride ? "train" : "city";
        place(scene, from, ward);
        set((s) => ({
          save: { ...s.save, scene, ward, drive: ride ? null : s.save.drive },
          mode: "play" as const,
          node: null,
          banner: ride ? "The L takes the next ward. Step off when the doors open." : `${wardById(ward).name}. Walk it, or catch the ring back to the L.`,
          entryFrom: from,
          hop: s.hop + 1,
        }));
      },
      goHood: (id, how) => {
        const hood = hoodById(id);
        const save = get().save;
        if (!hood || isDreamScene(save.scene) || save.scene === "dungeon") return;
        // Playtest: locked districts stay locked however the map was zoomed.
        const district = DISTRICTS.find((d) => d.id === hood.district);
        if (district && !district.open(save)) { set({ banner: district.closed }); return; }
        const from = save.scene;
        const ward = DISTRICT_WARD[hood.district];
        const mark = { x: hood.x, z: hood.z };
        if (how === "walk" && hood.home) {
          place("bronzeville", from);
          set((s) => ({
            save: travelSlotAdvance({ ...save, scene: "bronzeville", ward: "south", mark: null, drive: null }),
            mode: "play" as const,
            node: null,
            banner: "Bronzeville. The block.",
            entryFrom: from,
            hop: s.hop + 1,
          }));
          return;
        }
        const origin = save.scene === "city" ? { x: sim.x, z: sim.z } : save.scene === "bronzeville" ? (HOODS.find((h) => h.id === "south-0") ?? wardById(save.ward)) : wardById(save.ward);
        // Transport tiers: bus cheapest, L train mid, Uber/taxi most; all fares scale with distance.
        const fare = how === "walk" ? 0 : transportFare(how, origin.x, origin.z, hood);
        if (fare > 0 && save.money < fare) {
          set({ banner: `Not enough money. That trip costs $${fare}.` });
          return;
        }
        if (how === "ride") {
          playSfx("l-train-doors-closing", 0.35, 2);
          place("train", from, ward);
          set((s) => ({
            save: travelSlotAdvance({ ...save, money: save.money - fare, scene: "train", ward, mark, drive: null }),
            mode: "play" as const,
            node: null,
            banner: `The L toward ${hood.name}. $${fare}. Step off when the doors open.`,
            entryFrom: from,
            hop: s.hop + 1,
          }));
          return;
        }
        const bump = how === "taxi" ? taxiBump(save, hood) : null;
        const next = travelSlotAdvance({
          ...save,
          money: save.money - fare,
          affinity: bump?.affinity ?? save.affinity,
          flags: bump?.flags ?? save.flags,
          freeAffinity: bump ? bump.freeAffinity : save.freeAffinity,
          scene: "city" as const,
          ward,
          mark,
          drive: null,
          walkedCollectors: how === "walk" ? [...new Set([...(save.walkedCollectors ?? ["south-0"]), hood.id])] : save.walkedCollectors,
        });
        playSfx(how === "bus" ? "bus-brakes-hiss" : how === "taxi" ? "taxi-door-slam" : "footsteps-concrete", 0.35, 2);
        place("city", from, ward, undefined, mark);
        const banner =
          bump?.note ??
          (how === "bus"
            ? `Bus to ${hood.name}. $${fare}.`
            : how === "taxi"
              ? `Uber/taxi to ${hood.name}. $${fare}.`
              : `${hood.name}.`);
        set((s) => ({
          save: next,
          mode: "play" as const,
          node: null,
          banner,
          entryFrom: from,
          hop: s.hop + 1,
        }));
      },
      rest: () => {
        playSfx("church-bell-toll", 0.3, 3);
        const save = autosaveRecord(sleep(get().save)); // task 19: autosave on day advance
        place("basement", null);
        set((s) => ({
          save,
          mode: "play",
          node: null,
          banner: "Early morning. The block is still blue.",
          entryFrom: null,
          hop: s.hop + 1,
        }));
      },
      passHour: () => {
        if (get().save.scene === "dungeon") return; // playtest: no waking time in grid
        const result = waitHour(get().save);
        if (result.burned) playSfx("defeat-stinger", 0.4, 3);
        if (result.burned) place("basement", get().save.scene);
        set((s) => ({
          save: result.save,
          banner: result.burned ? "You fold. The day keeps the rest of itself." : null,
          mode: "play",
          hop: result.burned ? s.hop + 1 : s.hop,
          entryFrom: result.burned ? s.save.scene : s.entryFrom,
        }));
      },
      spend: (id) => {
        const save = get().save;
        if (sheet(save).points <= 0) return;
        playSfx("slot-machine-win", 0.3, 1.5);
        set({
          save: { ...save, spent: { ...save.spent, [id]: (save.spent[id] ?? 0) + 1 } },
        });
      },
      fight: (act) => {
        const save = get().save;
        if (!save.combat || save.combat.phase !== "player") return;
        const base = sheet(save);
        const dreamFight = save.combat.enemyId.startsWith("dng:");
        const stats =
          dreamFight && save.dreamRun?.boon === "strike" ? { ...base, atk: base.atk + 4, hit: base.hit + 1 } : base;
        playSfx(act === "guard" ? "shield-block" : act === "stone" ? "thunder-crack-close" : act === "soul" ? "boss-roar" : act === "weave" ? "wind-gust-lakefront" : act === "focus" ? "jazz-sax-stinger" : "baseball-bat-crack", 0.4, 1.4);
        const turned = actCombat(save.combat, act, stats, save.stones, {
          floorKills: save.dreamRun?.kills ?? 0,
        });
        let nextSave: Save = {
          ...save,
          stones: turned.stone ? Math.max(0, save.stones - 1) : save.stones,
          combat: turned.combat,
        };
        if (turned.soul && !nextSave.journal.some((j) => j.id === "soul_gate")) {
          nextSave = {
            ...nextSave,
            journal: [
              {
                id: "soul_gate",
                title: "Soul Gate",
                body: "The finisher. Three of that floor already down, health low, dream heat still high. If the cut lands, that enemy is finished. Speed can still make it miss. The heat goes either way.",
              },
              ...nextSave.journal,
            ],
          };
        }
        let banner: string | null = null;
        if (turned.combat.phase === "won" && !turned.combat.settled) {
          if (dreamFight) {
            nextSave = { ...onDreamWin(nextSave, turned.combat.enemyId), combat: { ...turned.combat, settled: true } };
            banner = levelNote(
              save.xp,
              nextSave,
              turned.soul ? "Soul Gate. That one is finished." : "It comes apart. Check the floor for what it dropped.",
            );
          } else {
            const applied = applyEffects(nextSave, winRewards(turned.combat.enemyId));
            nextSave = { ...applied.save, combat: { ...turned.combat, settled: true } };
            banner = levelNote(save.xp, nextSave, "The lie loses a tooth.");
          }
        } else if (turned.combat.phase === "lost" && !turned.combat.settled) {
          const id = turned.combat.enemyId;
          const dreamLoss = id.startsWith("dng:") || id === "moth" || id === "mirror";
          const lossId = `loss_${nextSave.day}_${id}`;
          nextSave = {
            ...nextSave,
            combat: { ...turned.combat, settled: true },
            journal: nextSave.journal.some((j) => j.id === lossId)
              ? nextSave.journal
              : [
                  {
                    id: lossId,
                    title: "The floor won",
                    body: dreamLoss
                      ? "Half of each stack. The crossroads has you, whole. The waking money stayed."
                      : "The factory kept a piece. You are still here, which is the smaller win.",
                  },
                  ...nextSave.journal,
                ],
          };
          if (!dreamLoss) {
            nextSave = { ...nextSave, energy: Math.max(0, nextSave.energy - 18), scene: "basement" };
          }
          banner = dreamLoss
            ? "Down. Half the stacks. The crossroads is next."
            : "You wake in the basement. The stone is sulking.";
        }
        if (turned.combat.phase === "won") playSfx("stadium-crowd-cheer", 0.35, 3);
        if (turned.combat.phase === "lost") playSfx("defeat-stinger", 0.45, 3.5);
        // Task 35: a finished legacy fight routes straight to Results (no end
        // buttons); RG7: no level banner behind/after Results.
        const ended = endCombat(save, nextSave);
        if (ended) {
          if (ended.save.scene !== save.scene) place(ended.save.scene, save.scene, ended.save.ward, null);
          else if (ended.save.dreamRun) syncSim(ended.save.dreamRun, sim);
          set((s) => ({
            save: ended.save, banner: null, mode: "results" as const, results: ended.results,
            hop: ended.save.scene !== save.scene ? s.hop + 1 : s.hop,
            entryFrom: ended.save.scene !== save.scene ? save.scene : s.entryFrom,
          }));
          return;
        }
        set({ save: nextSave, banner, mode: "combat" });
      },
      // Task 35: legacy end buttons retired — finishFight only routes a settled
      // fight (e.g. an old save loaded mid-end) into Results, or closes Results.
      finishFight: () => {
        if (get().mode === "results") { get().closeResults(); return; }
        const save = get().save;
        const ended = endCombat(save, save);
        if (!ended) return;
        if (ended.save.scene !== save.scene) place(ended.save.scene, save.scene, ended.save.ward, null);
        else if (ended.save.dreamRun) syncSim(ended.save.dreamRun, sim);
        set((s) => ({
          save: ended.save, banner: null, mode: "results" as const, results: ended.results,
          hop: ended.save.scene !== save.scene ? s.hop + 1 : s.hop,
          entryFrom: ended.save.scene !== save.scene ? save.scene : s.entryFrom,
        }));
      },
      gridAct: (act) => {
        if (get().phaseInputLocked) return; // batch4 208 pacing gate
        const save = get().save;
        if (save.scene !== "dungeon" || !save.dreamRun) return;
        const result = runGrid(save, act, gridStats(save));
        playSfx(act === "strike" || act === "soul" ? "baseball-bat-crack" : act === "guard" ? "shield-block" : act === "stone" || act === "dreamstone" ? "thunder-crack-close" : "footsteps-concrete", 0.25, 0.8);
        const defeated0 = Boolean(save.dreamRun) && !result.save.dreamRun && result.save.scene === "basement" && result.banner !== hallEpilogue(save.dreamRun!.dungeon);
        const ck = defeated0 ? { save: result.save, saved: false } : checkpointAutosave(save, result.save, result.banner);
        result.save = ck.save;
        const results = gridResults(save, result.save, result.banner, ck.saved);
        const defeated = results?.kind === "defeat";
        // RG7 B/D: Results carries the level-up block; no banner while it is open.
        const banner = results ? null : levelNote(save.xp, result.save, result.banner, defeated);
        const left = result.save.scene !== save.scene;
        const clip = dreamClip(save, act);
        if (left) place(result.save.scene, "dungeon", result.save.ward, null, result.save.scene === "city" ? result.save.mark : null);
        set((s) => ({
          save: result.save,
          phaseInputLocked: !results && get().settings.gameplay.enemyPhaseSpeed !== "instant" &&
            Boolean(result.save.dreamRun) && shownPressLog(result.save.dreamRun!).length >= 2,
          banner,
          mode: results ? ("results" as const) : ("play" as const),
          results,
          hop: left ? s.hop + 1 : s.hop,
          entryFrom: left ? ("dungeon" as const) : s.entryFrom,
          emote: clip ? { id: "alex", clip, token: (s.emote?.token ?? 0) + 1 } : s.emote,
        }));
      },
      equip: (id) => {
        if (get().phaseInputLocked) return;
        const save = get().save;
        const def = gearById(id);
        if (!def) return;
        const gear = { ...(save.gear ?? emptyGear()) };
        const bag = (save.bag ?? []).map((row) => ({ ...row }));
        if (gear[def.slot] === id) {
          gear[def.slot] = null;
          const back = bag.find((row) => row.id === id);
          if (back) back.qty += 1;
          else bag.push({ id, qty: 1 });
        } else {
          if (bagQty({ ...save, bag }, id) <= 0) return;
          const row = bag.find((b) => b.id === id);
          if (!row) return;
          row.qty -= 1;
          const prev = gear[def.slot];
          gear[def.slot] = id;
          if (prev) {
            const back = bag.find((b) => b.id === prev);
            if (back) back.qty += 1;
            else bag.push({ id: prev, qty: 1 });
          }
        }
        playSfx("gym-weights-clank", 0.3, 1.2);
        set({ save: { ...save, gear, bag: bag.filter((row) => row.qty > 0) } });
      },
      chooseAlexa: (choice) => {
        const save = get().save;
        const hold = choice === "hold" || choice === "refuse";
        const next = hold ? refuseAlexa(save) : sacrificeAlexa(save);
        if (next === save) return;
        // Ledger persistence: Hold on (TRUE_LOCKED + ember + 2-week coma) survives manual/slot loads.
        if (hold) writeLedger({ trueLocked: true, choice: "hold", ember: true, comaExtendedWeeks: 2 });
        set({ save: next });
      },
      giveGift: (who, giftId) => {
        const r = applyGift(get().save, who, giftId);
        set({ save: r.save, banner: r.ok ? `${r.reason} ${personName(who)} +5.` : r.reason });
      },
      playEnding: () => {
        const save = get().save;
        const result = selectEnding(save);
        const card = endingCard(result, save);
        set({ save: save.flags.act10_s293_done ? markEndingSeen(save, result.ending25) : save, ending: card, node: null, popup: null, logOpen: false }); // bug221: preview pre-finale never marks seen
      },
      returnToTitleFromEnding: () => {
        if (!get().ending) return;
        get().toTitle();
      },
      // Task 176: Credits trigger from the post-ending summary card; Title
      // opens on its Credits view and Back returns to the title menu.
      showCreditsFromEnding: () => {
        if (!get().ending) return;
        set({ mode: "title", titleAtMenu: true, titleCredits: true, node: null, popup: null, postWheel: null, log: [], logOpen: false, results: null, ending: null, panelReturn: null });
      },
      leaveHall: () => {
        if (get().phaseInputLocked) return;
        const save = get().save;
        if (save.scene !== "dungeon" || (save.dreamStones ?? 0) < 1) return;
        // Dreamstone exit: refused while an enemy is on Alex unless DREAMSTONE.exitMidFight (open, default off).
        if (exitBlocked(save)) {
          set({ banner: "Not while something on this floor is on you. Break off first." });
          return;
        }
        const next = {
          ...save,
          dreamStones: save.dreamStones - 1,
          dreamRun: null,
          scene: "crossroads" as const,
          combat: null,
        };
        place("crossroads", "dungeon", next.ward, null);
        set((s) => ({
          save: next,
          mode: "play" as const,
          node: null,
          phaseInputLocked: false, // GM341: never locked after leaving the floor
          banner: "The Dreamstone opens the floor. You drop at the crossroads.",
          entryFrom: "dungeon" as const,
          hop: s.hop + 1,
        }));
      },
    }),
    {
      name: "wcd-save-v1",
      // Save v2: affinity -500..+500. Grok's saves were persisted without a version (0); migrate runs them through
      // normalizeSave, which moves the affinity over once (affinity.ts migrateAffinity) and fills new fields.
      version: SAVE_VERSION,
      migrate: (persisted, version) => {
        backupLegacySave("wcd-save-v1", persisted, version);
        const p = persisted as { save?: Save } | null;
        return p?.save ? { ...p, save: normalizeSave(p.save) } : (p ?? {});
      },
      skipHydration: true,
      storage: createJSONStorage(() => guard),
      partialize: (s) => ({ save: s.save, savedAt: stampMirror(s.save, s.savedAt, s.mode) }),
      onRehydrateStorage: () => (state) => {
        if (snap) {
          // Only a load that finishes after New game/Continue needs the snapshot; use it once so a late load can't rewind play.
          const once = snap;
          snap = null;
          if (useGame.getState().hop <= once.hop) useGame.setState(once);
          return;
        }
        if (state?.save) {
          const save = reconcileManualLoad(normalizeSave(state.save), readLedger());
          if (save !== state.save) useGame.setState({ save });
        }
      },
    },
  ),
);

// Quit-to-title unsaved-progress tracking (task 14): any save change after the last
// slot/autosave write marks progress dirty; slot writes/loads clear it explicitly.
useGame.subscribe((state, prev) => {
  if (state.save === prev.save || !state.save.started) return;
  const dirty = JSON.stringify(state.save) !== lastSavedJson;
  if (dirty !== state.dirtySinceSave) useGame.setState({ dirtySinceSave: dirty });
});
