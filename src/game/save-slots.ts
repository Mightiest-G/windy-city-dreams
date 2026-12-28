/**
 * Save slots (tasks 16-19, save-settings.md G2/G3/G4): 3 manual slots + 1 autosave as
 * separate localStorage records, independent of the legacy single persisted save
 * (zustand `wcd-save-v1`, which stays as the Continue/autosave mirror so old saves and
 * rollback keep working). Each record preserves the whole `Save` verbatim — including
 * legal negative affinity — plus a header: timestamp, play_seconds, story-scene index.
 */
import { GROK_SCENES, SCENE_COUNT } from "./scenes";
import type { Save } from "./types";

export type SlotId = 1 | 2 | 3 | "auto" | "backup";
const SCENE_IDS = new Set([
  "bronzeville", "basement", "store", "theater", "laundry", "cafe", "argyle", "track",
  "wells", "edgewater", "crossroads", "factory", "city", "train", "dungeon",
]);
export const MANUAL_SLOTS: readonly SlotId[] = [1, 2, 3];
export const ALL_SLOTS: readonly SlotId[] = [1, 2, 3, "auto"];
export const slotKey = (id: SlotId) => `wcd-slot-${id}-v1`;
export const saveSlotLabel = (id: SlotId) =>
  id === "auto" ? "Autosave" : id === "backup" ? "Backup (last overwritten)" : `Slot ${id}`;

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

function isRecord(x: unknown): x is SlotRecord {
  if (!x || typeof x !== "object") return false;
  const r = x as Partial<SlotRecord>;
  const save = r.save as Partial<Save> | undefined;
  return (
    r.v === 1 &&
    typeof r.savedAt === "string" &&
    !Number.isNaN(Date.parse(r.savedAt)) &&
    typeof r.play_seconds === "number" &&
    Number.isFinite(r.play_seconds) &&
    r.play_seconds >= 0 &&
    typeof r.sceneIndex === "number" &&
    r.sceneIndex >= 1 &&
    r.sceneIndex <= SCENE_COUNT &&
    Boolean(save) &&
    typeof save === "object" &&
    typeof save!.day === "number" &&
    Number.isFinite(save!.day) &&
    save!.day >= 1 &&
    typeof save!.xp === "number" &&
    Number.isFinite(save!.xp) &&
    typeof save!.money === "number" &&
    Number.isFinite(save!.money) &&
    typeof save!.scene === "string" &&
    SCENE_IDS.has(save!.scene) &&
    Array.isArray(save!.journal) &&
    Array.isArray(save!.bag) &&
    Boolean(save!.affinity) &&
    typeof save!.affinity === "object" &&
    Object.values(save!.affinity as Record<string, unknown>).every(
      (v) => typeof v === "number" && Number.isFinite(v),
    ) &&
    Boolean(save!.flags) &&
    typeof save!.flags === "object"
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
    // Rotating backup slot (playtest-4): whatever this write replaces is kept
    // under the backup key first, so an overwrite/autosave/import is undoable
    // from the Load panel. Writing the backup itself never recurses.
    if (id !== "backup") {
      const prev = readSlot(id, storage);
      if (prev.state === "used") {
        try { storage.setItem(slotKey("backup"), JSON.stringify(prev.record)); } catch { /* backup is best-effort */ }
      }
    }
    storage.setItem(slotKey(id), JSON.stringify(record));
  } catch {
    return null;
  }
  return record;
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

const SCENE_LABEL: Record<string,string> = {bronzeville:"Bronzeville",basement:"Basement",store:"Store",theater:"Theater",laundry:"Laundromat",cafe:"Café",argyle:"Argyle",track:"Track",wells:"Wells",edgewater:"Edgewater",crossroads:"Crossroads",factory:"Dream Factory",city:"City",train:"L train",dungeon:"Dream floor"};
const SLOT_LABEL: Record<string,string> = {early:"Early",morning:"Morning",afternoon:"Afternoon",evening:"Evening",night:"Night",late:"Late night"};
export function slotLocation(save: Save): string { return SCENE_LABEL[save.scene] ?? save.scene; }
/** Slot action policy (task 17): autosave is read-only (no delete/overwrite confirm bypass). */
export function slotActions(slot: SlotState, kind: "save"|"load") {
  const auto = slot.id === "auto" || slot.id === "backup";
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

/** All slots plus the rotating backup, for the Load panel. */
export function listSlotsWithBackup(storage: SlotStorage | null = defaultStorage()): SlotState[] {
  return [...listSlots(storage), readSlot("backup", storage)];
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
};

export function buildSaveExport(
  storage: SlotStorage | null = defaultStorage(),
  now: Date = new Date(),
): SaveExport {
  const slots: SaveExport["slots"] = {};
  for (const slot of listSlotsWithBackup(storage)) {
    if (slot.state === "used") slots[String(slot.id)] = slot.record;
  }
  return { app: "windy-city-dreams", kind: SAVE_EXPORT_KIND, v: 1, exportedAt: now.toISOString(), slots };
}

export function parseSaveExport(text: string): SaveExport | null {
  if (!text || text.length > 2_000_000) return null;
  try {
    const parsed = JSON.parse(text) as Partial<SaveExport>;
    if (parsed?.kind !== SAVE_EXPORT_KIND || parsed.v !== 1 || !parsed.slots || typeof parsed.slots !== "object")
      return null;
    const slots: SaveExport["slots"] = {};
    for (const [id, record] of Object.entries(parsed.slots)) {
      if (!["1", "2", "3", "auto", "backup"].includes(id)) return null;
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

/** Writes a validated export into storage. Returns the slot ids written. */
export function importSaveExport(
  data: SaveExport,
  storage: SlotStorage | null = defaultStorage(),
): SlotId[] {
  if (!storage) return [];
  const written: SlotId[] = [];
  for (const [rawId, record] of Object.entries(data.slots)) {
    if (!record) continue;
    const id = (rawId === "auto" || rawId === "backup" ? rawId : Number(rawId)) as SlotId;
    if (id !== "backup") {
      const prev = readSlot(id, storage);
      if (prev.state === "used") {
        try { storage.setItem(slotKey("backup"), JSON.stringify(prev.record)); } catch { /* best-effort */ }
      }
    }
    try {
      storage.setItem(slotKey(id), JSON.stringify(record));
      written.push(id);
    } catch {
      /* quota: keep going, report what landed */
    }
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
