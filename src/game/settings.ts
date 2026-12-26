/**
 * Device-local settings (task 20, save-settings.md §4.1): Accessibility tab only in this
 * batch — text scale 100/115/130%, reduce motion, high-distinction palette. Stored in a
 * record separate from every save slot (G8), so deleting/overwriting saves never touches it.
 */
import { defaultStorage, type SlotStorage } from "./save-slots";

export const SETTINGS_KEY = "wcd-settings-v1";
export const TEXT_SCALES = [100, 115, 130] as const;
export type TextScale = (typeof TEXT_SCALES)[number];

export type Settings = {
  textScale: TextScale;
  reduceMotion: boolean;
  highDistinction: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  textScale: 100,
  reduceMotion: false,
  highDistinction: false,
};

export function normalizeSettings(x: unknown): Settings {
  const s = (x && typeof x === "object" ? x : {}) as Partial<Settings>;
  return {
    textScale: TEXT_SCALES.includes(s.textScale as TextScale) ? (s.textScale as TextScale) : 100,
    reduceMotion: Boolean(s.reduceMotion),
    highDistinction: Boolean(s.highDistinction),
  };
}

export function loadSettings(storage: SlotStorage | null = defaultStorage()): Settings {
  if (!storage) return { ...DEFAULT_SETTINGS };
  try {
    const raw = storage.getItem(SETTINGS_KEY);
    return raw ? normalizeSettings(JSON.parse(raw)) : { ...DEFAULT_SETTINGS };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(
  settings: Settings,
  storage: SlotStorage | null = defaultStorage(),
): Settings {
  const next = normalizeSettings(settings);
  try {
    storage?.setItem(SETTINGS_KEY, JSON.stringify(next));
  } catch {
    /* device-local only; a failed write keeps the in-memory value */
  }
  return next;
}

/**
 * Apply to the document: root font-size scales every rem-based UI text size; data
 * attributes drive the reduce-motion and high-distinction rules in styles.css.
 */
export function applySettings(settings: Settings, doc: Document | undefined = typeof document === "undefined" ? undefined : document) {
  if (!doc) return;
  doc.documentElement.style.fontSize = `${(16 * settings.textScale) / 100}px`;
  doc.documentElement.dataset.reduceMotion = settings.reduceMotion ? "1" : "";
  doc.documentElement.dataset.highDistinction = settings.highDistinction ? "1" : "";
}
