/**
 * Save slots (tasks 16-19, save-settings.md G2/G3/G4): 3 manual slots + 1 autosave as
 * separate localStorage records, independent of the legacy single persisted save
 * (zustand `wcd-save-v1`, which stays as the Continue/autosave mirror so old saves and
 * rollback keep working). Each record preserves the whole `Save` verbatim — including
 * legal negative affinity — plus a header: timestamp, play_seconds, story-scene index.
 */
import { GROK_SCENES, SCENE_COUNT } from "./scenes";
import type { Save } from "./types";

export type SlotId = 1 | 2 | 3 | "auto" | "auto2" | "auto3" | "backup" | "backup2" | "backup3";
/**
 * Rotating undo backups (playtest-5, separated playtest-6): newest first.
 * Only a MANUAL slot overwrite shifts this chain. Autosaves rotate their
 * own chain (auto -> auto2 -> auto3) and never touch it — before the split,
 * three sleeps in a row flushed every manual undo copy out of Backup 1-3.
 */
export const BACKUP_SLOTS: readonly SlotId[] = ["backup", "backup2", "backup3"];
export const isBackupSlot = (id: SlotId) => BACKUP_SLOTS.includes(id);
/** Autosave rotation (playtest-6): previous autosaves, newest first. */
export const AUTO_SLOTS: readonly SlotId[] = ["auto", "auto2", "auto3"];
export const isAutoSlot = (id: SlotId) => AUTO_SLOTS.includes(id);
const SCENE_IDS = new Set([
  "bronzeville", "basement", "parents", "store", "theater", "laundry", "cafe", "argyle", "track",
  "wells", "edgewater", "crossroads", "factory", "city", "train", "dungeon",
]);
export const MANUAL_SLOTS: readonly SlotId[] = [1, 2, 3];
export const ALL_SLOTS: readonly SlotId[] = [1, 2, 3, "auto"];
export const slotKey = (id: SlotId) => `wcd-slot-${id}-v1`;
export const saveSlotLabel = (id: SlotId) =>
  id === "auto"
    ? "Autosave"
    : id === "auto2"
      ? "Autosave 2 (previous)"
      : id === "auto3"
        ? "Autosave 3 (older)"
    : id === "backup"
      ? "Backup 1 (newest overwritten)"
      : id === "backup2"
        ? "Backup 2 (older overwritten)"
        : id === "backup3"
          ? "Backup 3 (oldest overwritten)"
          : `Slot ${id}`;

export type SlotRecord = {
  v: 1;
  /** ISO timestamp of the write. */
  savedAt: string;
  play_seconds: number;
  /** Story-scene index, 1..293. */
  sceneIndex: number;
  save: Save;
};

export type SlotState =
  | { id: SlotId; state: "empty" }
  | { id: SlotId; state: "used"; record: SlotRecord }
  | { id: SlotId; state: "damaged" };

export type SlotStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function defaultStorage(): SlotStorage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

/**
 * Highest numbered story scene the save has reached: attended skippable scenes plus
 * `*_done` flags for numbered nodes. Clamped to 1..293 (task 18).
 */
export function storySceneIndex(save: Save): number {
  let best = 1;
  for (const n of save.tally?.skippableAttended ?? []) if (Number.isFinite(n)) best = Math.max(best, n);
  for (const [node, n] of Object.entries(GROK_SCENES)) {
    if (save.flags?.[`${node}_done`]) best = Math.max(best, n);
  }
  return Math.max(1, Math.min(SCENE_COUNT, Math.round(best)));
}

const CHAR_IDS = ["riley", "amber", "lily", "anya", "jess", "sarah", "olivia"] as const;
const isObj = (x: unknown): x is Record<string, unknown> =>
  Boolean(x) && typeof x === "object" && !Array.isArray(x);
const isNum = (x: unknown, min = -Infinity, max = Infinity): x is number =>
  typeof x === "number" && Number.isFinite(x) && x >= min && x <= max;
const numMap = (x: unknown, keys?: readonly string[]) =>
  isObj(x) &&
  Object.entries(x).every(([k, v]) => (!keys || keys.includes(k)) && isNum(v));
const boolMap = (x: unknown) => isObj(x) && Object.values(x).every((v) => typeof v === "boolean");

/**
 * Deep save validation (playtest-5): the old gate checked day/xp/money/scene
 * and that journal/bag/affinity/flags existed, so a record with bag:[42],
 * affinity:{riley:"x"}, flags:{a:1} or gear:"sword" imported clean and then
 * crashed or soft-locked on load. Every field the loader dereferences is now
 * type/range-checked; absent optional fields (old saves) still pass, present
 * but wrong-typed ones do not.
 */
export function isValidSave(save: unknown): save is Save {
  if (!isObj(save)) return false;
  const s = save as Record<string, unknown>;
  if (s.version !== undefined && s.version !== 1 && s.version !== 2) return false;
  if (typeof s.started !== "boolean") return false;
  if (!isNum(s.day, 1, 100000)) return false; // slot is repaired to morning if unknown
  if (!isNum(s.money) || !isNum(s.energy, 0, 100000) || !isNum(s.xp, 0)) return false;
  if ((s.spent !== undefined && !isObj(s.spent)) || (s.bonus !== undefined && !isObj(s.bonus))) return false;
  if (!isObj(s.affinity) || !CHAR_IDS.every((c) => isNum((s.affinity as Record<string, unknown>)[c], -500, 500))) return false;
  if (s.ranks !== undefined && !isObj(s.ranks)) return false; // ranks coerced on load
  if (!boolMap(s.flags)) return false;
  if (!isNum(s.stones, 0) || !isNum(s.dreamCoins, 0) || !isNum(s.dreamStones, 0)) return false;
  // mark/dreamPool/gear/bag-rows/dreamRun/drive are repaired by
  // normalizeSave; only their container shape is gated here.
  if (s.bag !== undefined && !Array.isArray(s.bag)) return false;
  if (s.journal !== undefined && !Array.isArray(s.journal)) return false;
  if (Array.isArray(s.journal) && !s.journal.every((j) => isObj(j) && typeof j.id === "string" && typeof j.title === "string" && typeof j.body === "string")) return false;
  if (typeof s.scene !== "string" || !SCENE_IDS.has(s.scene)) return false;
  // combat is repaired to null when corrupt (bug521); avoidCount coerced.
  if (s.play_seconds !== undefined && !isNum(s.play_seconds, 0)) return false;
  if (s.phoneRead !== undefined && !boolMap(s.phoneRead)) return false;
  if (s.giftLastDay !== undefined && !numMap(s.giftLastDay, CHAR_IDS)) return false;
  if (s.enteredDoor !== undefined && s.enteredDoor !== null && typeof s.enteredDoor !== "string") return false;
  if (s.walkedCollectors !== undefined && !(Array.isArray(s.walkedCollectors) && s.walkedCollectors.every((w) => typeof w === "string"))) return false;
  if (s.freeAffinity !== undefined && !(isObj(s.freeAffinity) && isNum(s.freeAffinity.day) && numMap(s.freeAffinity.got, CHAR_IDS))) return false;
  if (s.tally !== undefined) {
    // Partial tallies are completed by normalizeTally; present fields must
    // still be the right type (a string noShows would poison ending math).
    const t = s.tally;
    if (!isObj(t)) return false;
    for (const k of ["earned", "dreamDays", "leaves", "noShows"])
      if (t[k] !== undefined && !isNum(t[k])) return false;
    if (t.skippableAttended !== undefined && !(Array.isArray(t.skippableAttended) && t.skippableAttended.every((n) => isNum(n)))) return false;
    if (t.firstMet !== undefined && !(Array.isArray(t.firstMet) && t.firstMet.every((c) => (CHAR_IDS as readonly string[]).includes(String(c))))) return false;
  }
  return true;
}

function isRecord(x: unknown): x is SlotRecord {
  if (!isObj(x)) return false;
  const r = x as Partial<SlotRecord>;
  return (
    r.v === 1 &&
    typeof r.savedAt === "string" &&
    !Number.isNaN(Date.parse(r.savedAt)) &&
    isNum(r.play_seconds, 0) &&
    isNum(r.sceneIndex, 1, SCENE_COUNT) &&
    isValidSave(r.save)
  );
}

export function readSlot(id: SlotId, storage: SlotStorage | null = defaultStorage()): SlotState {
  if (!storage) return { id, state: "empty" };
  let raw: string | null;
  try {
    raw = storage.getItem(slotKey(id));
  } catch {
    return { id, state: "damaged" };
  }
  if (raw == null) return { id, state: "empty" };
  try {
    const parsed: unknown = JSON.parse(raw);
    return isRecord(parsed) ? { id, state: "used", record: parsed } : { id, state: "damaged" };
  } catch {
    return { id, state: "damaged" };
  }
}

export function listSlots(storage: SlotStorage | null = defaultStorage()): SlotState[] {
  return ALL_SLOTS.map((id) => readSlot(id, storage));
}

/** Oldest-first prune order when storage is full: deep chain copies go
 * before anything the player can still load as a primary slot. */
// Playtest-8: "backup" (the newest undo copy) is never pruned for room —
// it is exactly the copy the player needs if the write replacing their
// save is the one they regret. Deep chain copies go first; if even that
// cannot make room the write fails with the undo copy intact.
const QUOTA_PRUNE_ORDER: readonly SlotId[] = ["backup3", "auto3", "backup2", "auto2"];

/**
 * setItem with quota recovery (playtest-7): rotation used to swallow the
 * quota error and then the real write failed too, so a full browser lost
 * the save the player just made while keeping three stale backups. On a
 * failed write, drop the oldest chain copies one at a time (never the
 * target key itself, never a manual slot or the live autosave) and retry.
 * Returns false only when even that cannot make room.
 */
export function setItemWithQuotaPrune(
  storage: SlotStorage,
  key: string,
  value: string,
  pruneOrder: readonly SlotId[] = QUOTA_PRUNE_ORDER,
): boolean {
  try {
    storage.setItem(key, value);
    return true;
  } catch { /* fall through to pruning */ }
  for (const id of pruneOrder) {
    if (slotKey(id) === key) continue;
    try { storage.removeItem(slotKey(id)); } catch { /* keep trying the rest */ }
    try {
      storage.setItem(key, value);
      return true;
    } catch { /* still full: prune the next-oldest copy */ }
  }
  return false;
}

export function writeSlot(
  id: SlotId,
  save: Save,
  opts: { now?: Date; storage?: SlotStorage | null } = {},
): SlotRecord | null {
  const storage = opts.storage === undefined ? defaultStorage() : opts.storage;
  if (!storage) return null;
  const play_seconds = Math.max(0, Math.floor(save.play_seconds ?? 0));
  const record: SlotRecord = {
    v: 1,
    savedAt: (opts.now ?? new Date()).toISOString(),
    play_seconds,
    sceneIndex: storySceneIndex(save),
    save: { ...save, play_seconds },
  };
  try {
    // Playtest-6 split: a manual overwrite shifts the undo chain
    // (backup -> backup2 -> backup3); an autosave shifts only the autosave
    // chain (auto -> auto2 -> auto3), so sleep/checkpoint autosaves can
    // never flush the player's manual undo copies. Writing a backup or a
    // previous-autosave slot directly never recurses.
    if (id === "auto") {
      const prev = readSlot("auto", storage);
      if (prev.state === "used") pushChain(prev.record, AUTO_SLOTS.slice(1), storage);
    } else if (!isBackupSlot(id) && !isAutoSlot(id)) {
      const prev = readSlot(id, storage);
      if (prev.state === "used") pushBackup(prev.record, storage);
    }
  } catch { /* rotation is best-effort; the real write below is what counts */ }
  // The player's actual save outranks every rotating copy (playtest-7).
  return setItemWithQuotaPrune(storage, slotKey(id), JSON.stringify(record)) ? record : null;
}

/** Shift `chain` (newest first) and park `record` at its head. Best-effort,
 * but quota-aware: a full store prunes the chain's own oldest copy and
 * retries instead of abandoning the shift half-done (playtest-7). */
export function pushChain(record: SlotRecord, chain: readonly SlotId[], storage: SlotStorage): boolean {
  for (let i = chain.length - 1; i > 0; i -= 1) {
    const older = readSlot(chain[i - 1]!, storage);
    if (older.state === "used") {
      // Playtest-8: quota pruning for a shift may only drop copies DEEPER
      // than the target — pruning the whole chain could delete the newest
      // undo copy ("backup") to make room for an older one.
      const prune = chain.slice(i + 1).reverse();
      if (!setItemWithQuotaPrune(storage, slotKey(chain[i]!), JSON.stringify(older.record), prune)) return false;
    } else {
      try { storage.removeItem(slotKey(chain[i]!)); } catch { /* empty stays empty */ }
    }
  }
  if (!chain.length) return false;
  return setItemWithQuotaPrune(storage, slotKey(chain[0]!), JSON.stringify(record), chain.slice(1).reverse());
}

/** Shift the undo chain and park `record` as the newest backup. Best-effort. */
export function pushBackup(record: SlotRecord, storage: SlotStorage): boolean {
  return pushChain(record, BACKUP_SLOTS, storage);
}

export function deleteSlot(id: SlotId, storage: SlotStorage | null = defaultStorage()): boolean {
  if (!storage) return false;
  try {
    storage.removeItem(slotKey(id));
    return true;
  } catch {
    return false;
  }
}

/** Newest used slot (manual or autosave), for Continue summaries. */
export function newestSlot(storage: SlotStorage | null = defaultStorage()): SlotState | null {
  const used = listSlots(storage).filter(
    (s): s is Extract<SlotState, { state: "used" }> => s.state === "used",
  );
  if (!used.length) return null;
  return used.sort((a, b) => b.record.savedAt.localeCompare(a.record.savedAt))[0]!;
}

export function formatPlayTime(play_seconds: number): string {
  const s = Math.max(0, Math.floor(play_seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h > 0 ? `${h}h ${String(m).padStart(2, "0")}m` : `${m}m ${String(s % 60).padStart(2, "0")}s`;
}

const SCENE_LABEL: Record<string,string> = {bronzeville:"Bronzeville",basement:"Basement",parents:"Parents' house",store:"Store",theater:"Theater",laundry:"Laundromat",cafe:"Café",argyle:"Argyle",track:"Track",wells:"Wells",edgewater:"Edgewater",crossroads:"Crossroads",factory:"Dream Factory",city:"City",train:"L train",dungeon:"Dream floor"};
const SLOT_LABEL: Record<string,string> = {early:"Early",morning:"Morning",afternoon:"Afternoon",evening:"Evening",night:"Night",late:"Late night"};
export function slotLocation(save: Save): string { return SCENE_LABEL[save.scene] ?? save.scene; }
/** Slot action policy (task 17): autosave is read-only (no delete/overwrite confirm bypass). */
export function slotActions(slot: SlotState, kind: "save"|"load") {
  const auto = isAutoSlot(slot.id) || isBackupSlot(slot.id);
  return {
    canSave: kind==="save" && !auto,
    canLoad: kind==="load" && slot.state==="used",
    canDelete: !auto && slot.state!=="empty",
    needsOverwriteConfirm: kind==="save" && !auto && slot.state!=="empty",
    readOnly: auto,
  };
}
/** Slot header line (task 18): location · time of day · timestamp · play time · story scene. */
export function slotHeader(record: SlotRecord): string {
  const when = new Date(record.savedAt).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
  return `${slotLocation(record.save)} · Day ${record.save.day} ${SLOT_LABEL[record.save.slot] ?? record.save.slot} · ${when} · ${formatPlayTime(record.play_seconds)} · Scene ${record.sceneIndex}/${SCENE_COUNT}`;
}

/** All slots plus previous autosaves and the rotating backups, for the Load panel. */
export function listSlotsWithBackup(storage: SlotStorage | null = defaultStorage()): SlotState[] {
  return [
    ...listSlots(storage),
    ...AUTO_SLOTS.slice(1).map((id) => readSlot(id, storage)),
    ...BACKUP_SLOTS.map((id) => readSlot(id, storage)),
  ];
}

/**
 * Save export/import (playtest-4): localStorage is the only save home, so a
 * cleared browser profile used to mean a lost game. Export bundles every used
 * slot (manual + autosave + backup) into one JSON file; import validates each
 * record with the same isRecord gate as a slot read before writing anything,
 * and each overwritten slot lands in the backup slot first (writeSlot rule,
 * applied here to the raw records so timestamps survive the round trip).
 */
export const SAVE_EXPORT_KIND = "wcd-save-export";
export type SaveExport = {
  app: "windy-city-dreams";
  kind: typeof SAVE_EXPORT_KIND;
  v: 1;
  exportedAt: string;
  slots: Partial<Record<string, SlotRecord>>;
  /** Playtest-10: the file was a legacy single save, imported as the autosave. */
  legacy?: boolean;
};

/** Legacy persisted save key (zustand `wcd-save-v1`): pre-slot players live only here. */
export const LEGACY_SAVE_KEY = "wcd-save-v1";

/**
 * The legacy single save as a slot record, or null. Playtest-5: export used
 * to bundle slots only, so a player who had only ever Continued (never wrote
 * a slot/autosave checkpoint) exported an empty file / "No saves to export".
 */
function recordFromSave(save: unknown, now: Date): SlotRecord | null {
  if (!isValidSave(save) || !save.started) return null;
  const play_seconds = Math.max(0, Math.floor(save.play_seconds ?? 0));
  return { v: 1, savedAt: now.toISOString(), play_seconds, sceneIndex: storySceneIndex(save), save };
}

/** The legacy mirror's own write stamp (playtest-11), or null for
 * pre-stamp saves. The store stamps wcd-save-v1 on every save change;
 * without a real stamp the mirror's age is unknown and it must never
 * outrank a dated slot on Continue. */
export function legacySavedAt(storage: SlotStorage | null = defaultStorage()): string | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(LEGACY_SAVE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    const stamp =
      isObj(parsed) && isObj(parsed.state) && typeof parsed.state.savedAt === "string"
        ? parsed.state.savedAt
        : isObj(parsed) && typeof parsed.savedAt === "string"
          ? parsed.savedAt
          : null;
    return stamp && !Number.isNaN(Date.parse(stamp)) ? stamp : null;
  } catch {
    return null;
  }
}

export function legacySaveRecord(
  storage: SlotStorage | null = defaultStorage(),
  now: Date = new Date(),
): SlotRecord | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(LEGACY_SAVE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    const save = isObj(parsed) && isObj(parsed.state) ? parsed.state.save : undefined;
    // Playtest-11: a stamped mirror keeps its real savedAt (fabricating
    // "now" made an old legacy save look newest on Continue/import).
    const stamp = legacySavedAt(storage);
    return recordFromSave(save, stamp ? new Date(stamp) : now);
  } catch {
    return null;
  }
}

/**
 * What Continue should load (playtest-11): the newest DATED save.
 * The legacy mirror is rewritten on every save change, so after
 * progress past the last checkpoint it is newer than every slot —
 * Continue used to ignore it whenever any slot existed and rewind
 * the player to the checkpoint. An unstamped mirror (pre-playtest-11
 * save) only wins when no slot exists, as before.
 */
export function continueTarget(
  storage: SlotStorage | null = defaultStorage(),
):
  | { kind: "slot"; slot: Extract<SlotState, { state: "used" }> }
  | { kind: "legacy"; record: SlotRecord }
  | null {
  const newest = newestSlot(storage);
  const stamp = legacySavedAt(storage);
  const legacy = legacySaveRecord(storage);
  if (legacy && stamp && (newest?.state !== "used" || stamp > newest.record.savedAt))
    return { kind: "legacy", record: legacy };
  if (newest?.state === "used") return { kind: "slot", slot: newest };
  if (legacy) return { kind: "legacy", record: legacy };
  return null;
}

export function buildSaveExport(
  storage: SlotStorage | null = defaultStorage(),
  now: Date = new Date(),
): SaveExport {
  const slots: SaveExport["slots"] = {};
  for (const slot of listSlotsWithBackup(storage)) {
    if (slot.state === "used") slots[String(slot.id)] = slot.record;
  }
  // No autosave slot yet: the legacy Continue save rides along as the autosave.
  if (!slots.auto) {
    const legacy = legacySaveRecord(storage, now);
    if (legacy) slots.auto = legacy;
  }
  return { app: "windy-city-dreams", kind: SAVE_EXPORT_KIND, v: 1, exportedAt: now.toISOString(), slots };
}

export function parseSaveExport(text: string): SaveExport | null {
  if (!text || text.length > 2_000_000) return null;
  try {
    const parsed = JSON.parse(text) as Partial<SaveExport>;
    if (parsed?.kind !== SAVE_EXPORT_KIND || parsed.v !== 1 || !parsed.slots || typeof parsed.slots !== "object") {
      // Playtest-10: a legacy single save file imports too — the raw
      // zustand blob ({state:{save},version}), a {save} wrapper, or a
      // bare Save. Pre-slot players who backed up wcd-save-v1 by hand
      // used to get "not a save export" for their only copy. It lands
      // as the autosave, validated by the same deep gate.
      const raw = parsed as Record<string, unknown> | null;
      const candidate =
        isObj(raw) && isObj(raw.state) ? raw.state.save : isObj(raw) && "save" in raw ? raw.save : raw;
      const now = new Date();
      // Playtest-11: a stamped legacy file keeps its real savedAt, so
      // importing an old backup cannot outrank a newer manual slot
      // on Continue just because the import happened today.
      const fileStamp =
        isObj(raw) && isObj(raw.state) && typeof raw.state.savedAt === "string" &&
        !Number.isNaN(Date.parse(raw.state.savedAt))
          ? new Date(raw.state.savedAt)
          : now;
      const record = recordFromSave(candidate, fileStamp);
      if (!record) return null;
      return {
        app: "windy-city-dreams",
        kind: SAVE_EXPORT_KIND,
        v: 1,
        exportedAt: now.toISOString(),
        slots: { auto: record },
        legacy: true,
      };
    }
    const slots: SaveExport["slots"] = {};
    for (const [id, record] of Object.entries(parsed.slots)) {
      if (!["1", "2", "3", "auto", "auto2", "auto3", "backup", "backup2", "backup3"].includes(id)) return null;
      if (!isRecord(record)) return null;
      slots[id] = record;
    }
    if (!Object.keys(slots).length) return null;
    return {
      app: "windy-city-dreams",
      kind: SAVE_EXPORT_KIND,
      v: 1,
      exportedAt: typeof parsed.exportedAt === "string" ? parsed.exportedAt : "",
      slots,
    };
  } catch {
    return null;
  }
}

const IMPORT_SLOT_IDS: readonly SlotId[] = [1, 2, 3, "auto", "auto2", "auto3", "backup", "backup2", "backup3"];

/**
 * Writes a validated export into storage, atomically (playtest-7): the old
 * import kept going past a quota failure and reported a partial import as
 * success, leaving a Franken-save of new manual slots over old chains (or
 * the reverse). Now every slot key is snapshotted first; if any write
 * fails, the snapshot is restored whole and [] is returned — the import
 * either lands completely or changes nothing. Returns the slot ids written.
 *
 * Undo (playtest-8): records the import replaces are collected first and
 * pushed onto the backup/autosave chains AFTER the file's own chain slots
 * land, so an exported backup chain can no longer overwrite the undo
 * copies of the saves this import just replaced (the pre-import saves end
 * up in Backup 1-3 / previous autosaves, shifting the file's oldest chain
 * copies out). If an undo push cannot land, the whole import rolls back.
 */
export function importSaveExport(
  data: SaveExport,
  storage: SlotStorage | null = defaultStorage(),
): SlotId[] {
  if (!storage) return [];
  const snapshot = new Map<string, string | null>();
  try {
    for (const id of IMPORT_SLOT_IDS) snapshot.set(slotKey(id), storage.getItem(slotKey(id)));
    snapshot.set(LEGACY_SAVE_KEY, storage.getItem(LEGACY_SAVE_KEY));
  } catch {
    return []; // cannot even read current saves: change nothing
  }
  const written: SlotId[] = [];
  // Real slots first (a replaced manual record shifts the undo chain; a
  // replaced autosave shifts only the autosave chain), then the exported
  // chains themselves, which are authoritative and must not be clobbered
  // by the shifts above.
  const chainRank = (id: string) => (id.startsWith("backup") || id === "auto2" || id === "auto3" ? 1 : 0);
  const entries = Object.entries(data.slots).sort(([a], [b]) => chainRank(a) - chainRank(b));
  // Collect what this import replaces BEFORE writing anything, so the
  // undo push after the file's chains land holds the true pre-import
  // records (playtest-8).
  const replacedManual: SlotRecord[] = [];
  let replacedAuto: SlotRecord | null = null;
  for (const [rawId, record] of entries) {
    if (!record) continue;
    const id = (/^\d+$/.test(rawId) ? Number(rawId) : rawId) as SlotId;
    if (id === "auto") {
      const prev = readSlot("auto", storage);
      if (prev.state === "used") replacedAuto = prev.record;
      else {
        // Playtest-10: a legacy-only player's Continue save lives only
        // in wcd-save-v1. Importing an autosave over it used to orphan
        // that save with no undo copy (and the panel claimed backups
        // were kept). It now rides the previous-autosave chain.
        const legacy = legacySaveRecord(storage);
        if (legacy && JSON.stringify(legacy.save) !== JSON.stringify(record.save)) replacedAuto = legacy;
      }
    } else if (!isBackupSlot(id) && !isAutoSlot(id)) {
      const prev = readSlot(id, storage);
      if (prev.state === "used") replacedManual.push(prev.record);
    }
  }
  try {
    for (const [rawId, record] of entries) {
      if (!record) continue;
      const id = (/^\d+$/.test(rawId) ? Number(rawId) : rawId) as SlotId;
      storage.setItem(slotKey(id), JSON.stringify(record)); // throws -> rollback
      written.push(id);
    }
    // Undo last, on top of whatever chains the file carried. A failed
    // undo push fails the import whole rather than landing without undo.
    for (const record of replacedManual)
      if (!pushBackup(record, storage)) throw new Error("undo backup could not land");
    if (replacedAuto && !pushChain(replacedAuto, AUTO_SLOTS.slice(1), storage))
      throw new Error("undo autosave could not land");
  } catch {
    // Roll back to the exact pre-import state: clear every slot key first
    // (frees whatever the partial import wrote), then restore the snapshot.
    for (const id of IMPORT_SLOT_IDS) {
      try { storage.removeItem(slotKey(id)); } catch { /* best effort */ }
    }
    for (const [key, value] of snapshot) {
      if (value == null) continue;
      try { storage.setItem(key, value); } catch { /* best effort */ }
    }
    return [];
  }
  return written;
}

/** Browser download of the export file. Returns false when there is nothing to export. */
export function downloadSaveExport(): boolean {
  if (typeof document === "undefined") return false;
  const data = buildSaveExport();
  if (!Object.keys(data.slots).length) return false;
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `windy-city-dreams-save-${data.exportedAt.slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
  return true;
}
