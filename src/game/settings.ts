/**
 * Device-local settings (tasks 20-24, save-settings.md §4/G8): Accessibility, Gameplay,
 * Controls and Audio tabs in ONE record separate from every save slot, so deleting or
 * overwriting saves never touches it and it follows the device, not the character.
 */
import { defaultStorage, type SlotStorage } from "./save-slots";
import { setAudioVolumes } from "./audio";
import { setInteractCode } from "./input";

export const SETTINGS_KEY = "wcd-settings-v1";
export const TEXT_SCALES = [100, 115, 130] as const;
export type TextScale = (typeof TEXT_SCALES)[number];

/** Panel actions that can be rebound (task 22). Movement (WASD/arrows) stays fixed. */
export const BIND_ACTIONS = ["map", "journal", "phone", "bonds", "interact", "log"] as const;
export type BindAction = (typeof BIND_ACTIONS)[number];
export type KeyBinds = Record<BindAction, string>;

/** Default binds. Waking Map opens on M only — L is the train, not a map key (G7). */
export const DEFAULT_BINDS: KeyBinds = {
  map: "KeyM",
  journal: "KeyJ",
  phone: "KeyP",
  bonds: "KeyB",
  interact: "KeyE",
  log: "KeyK",
};

export type Settings = {
  // Accessibility (§4.1, task 20)
  textScale: TextScale;
  reduceMotion: boolean;
  highDistinction: boolean;
  // Gameplay (§4.2, task 21)
  gameplay: {
    /** Objective/story hint card on the HUD. */
    objectiveHints: boolean;
    /** Autosave on day advance + floor checkpoint (task 19). */
    autosave: boolean;
    /** Ask before Quit to title with unsaved progress (task 14). */
    confirmQuit: boolean;
    /** Affinity/outcome toasts after scored scenes. */
    showToasts: boolean;
    confirmLeave: boolean;
    romanceFraming: boolean;
    difficulty: "story" | "normal";
    /** Enemy-phase pacing (grid-combat §10, task 63): presentation only. */
    enemyPhaseSpeed: "normal" | "fast" | "instant";
  };
  // Controls (§4.3, task 22)
  controls: {
    binds: KeyBinds;
    /** Which side the move joystick sits on; the look stick takes the other. */
    joystickSide: "left" | "right";
  };
  // Audio (§4.4, task 23): 0-100 in steps of 5; mute never zeroes the sliders.
  audio: { master: number; music: number; sfx: number; muted: boolean };
};

export const DEFAULT_SETTINGS: Settings = {
  textScale: 100,
  reduceMotion: false,
  highDistinction: false,
  gameplay: { objectiveHints: true, autosave: true, confirmQuit: true, showToasts: true, confirmLeave: true, romanceFraming: true, difficulty: "normal", enemyPhaseSpeed: "normal" },
  controls: { binds: { ...DEFAULT_BINDS }, joystickSide: "left" },
  audio: { master: 100, music: 100, sfx: 100, muted: false },
};

/** Modifier / reserved codes can never be a panel bind (task 22: ignore Ctrl/Meta/Alt). */
const RESERVED_CODES = new Set([
  "ControlLeft", "ControlRight", "MetaLeft", "MetaRight", "AltLeft", "AltRight",
  "ShiftLeft", "ShiftRight", "Escape", "Tab", "Enter", "NumpadEnter", "Space",
  "KeyW", "KeyA", "KeyS", "KeyD", "KeyQ", "KeyR",
  "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight",
]);
export function isBindableCode(code: unknown): code is string {
  return typeof code === "string" && /^[A-Za-z][A-Za-z0-9]*$/.test(code) && !RESERVED_CODES.has(code);
}

/** Human label for a bind code: KeyM -> M, Digit1 -> 1, F2 -> F2. */
export function bindLabel(code: string): string {
  return code.replace(/^Key/, "").replace(/^Digit/, "");
}

function normalizeBinds(x: unknown): KeyBinds {
  const raw = (x && typeof x === "object" ? x : {}) as Partial<KeyBinds>;
  const binds = { ...DEFAULT_BINDS };
  // Apply stored binds with swap semantics: claiming a key another action holds
  // swaps the two, so the result is always a permutation — never a duplicate.
  for (const action of BIND_ACTIONS) {
    const code = raw[action];
    if (!isBindableCode(code) || binds[action] === code) continue;
    const other = BIND_ACTIONS.find((a) => a !== action && binds[a] === code);
    if (other) binds[other] = binds[action];
    binds[action] = code;
  }
  return binds;
}

const clampVolume = (n: unknown) => {
  const v = typeof n === "number" && Number.isFinite(n) ? n : 100;
  return Math.max(0, Math.min(100, Math.round(v / 5) * 5));
};
const bool = (v: unknown, fallback: boolean) => (typeof v === "boolean" ? v : fallback);

export function prefersReducedMotion(): boolean {
  try { return typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { return false; }
}
/** Scaled pt size for dialogue/log text (task 20): base pt at 100%, grows with text scale. */
export function scaledPt(basePt: number, scale: TextScale): number { return Math.round(basePt * scale) / 100; }
export function normalizeSettings(x: unknown): Settings {
  const s = (x && typeof x === "object" ? x : {}) as Partial<Settings>;
  const g = (s.gameplay ?? {}) as Partial<Settings["gameplay"]>;
  const c = (s.controls ?? {}) as Partial<Settings["controls"]>;
  const a = (s.audio ?? {}) as Partial<Settings["audio"]>;
  return {
    textScale: TEXT_SCALES.includes(s.textScale as TextScale) ? (s.textScale as TextScale) : 100,
    reduceMotion: typeof s.reduceMotion === "boolean" ? s.reduceMotion : prefersReducedMotion(),
    highDistinction: Boolean(s.highDistinction),
    gameplay: {
      objectiveHints: bool(g.objectiveHints, true),
      autosave: bool(g.autosave, true),
      confirmQuit: bool(g.confirmQuit, true),
      showToasts: bool(g.showToasts, true),
      confirmLeave: bool(g.confirmLeave, true),
      romanceFraming: bool(g.romanceFraming, true),
      difficulty: g.difficulty === "story" ? "story" : "normal",
      enemyPhaseSpeed: g.enemyPhaseSpeed === "fast" || g.enemyPhaseSpeed === "instant" ? g.enemyPhaseSpeed : "normal",
    },
    controls: {
      binds: normalizeBinds(c.binds),
      joystickSide: c.joystickSide === "right" ? "right" : "left",
    },
    audio: {
      master: clampVolume(a.master),
      music: clampVolume(a.music),
      sfx: clampVolume(a.sfx),
      muted: Boolean(a.muted),
    },
  };
}

export function loadSettings(storage: SlotStorage | null = defaultStorage()): Settings {
  if (!storage) return normalizeSettings(null);
  try {
    const raw = storage.getItem(SETTINGS_KEY);
    return raw ? normalizeSettings(JSON.parse(raw)) : normalizeSettings(null);
  } catch {
    return normalizeSettings(null);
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
 * Panel-key routing (task 22): which panel a keydown opens, or null. Ctrl/Meta/Alt
 * chords are never panel binds (browser shortcuts keep working), and with default
 * binds M opens the waking Map while L does nothing.
 */
export function panelKeyAction(
  e: { code?: string; ctrlKey?: boolean; metaKey?: boolean; altKey?: boolean },
  settings: Settings,
  opts: { confirmOpen?: boolean } = {},
): Exclude<BindAction, "interact" | "log"> | null {
  // GM395: panel shortcuts never fire while a confirm dialog is open.
  if (opts.confirmOpen) return null;
  if (!e.code || e.ctrlKey || e.metaKey || e.altKey) return null;
  const binds = settings.controls.binds;
  for (const action of ["map", "journal", "phone", "bonds"] as const) {
    if (binds[action] === e.code) return action;
  }
  return null;
}

/** Rebind one action; stealing another action's key swaps the two (never duplicates). */
export function rebind(settings: Settings, action: BindAction, code: string): Settings {
  if (!isBindableCode(code)) return settings;
  const binds = { ...settings.controls.binds };
  const other = BIND_ACTIONS.find((a) => a !== action && binds[a] === code);
  if (other) binds[other] = binds[action];
  binds[action] = code;
  return { ...settings, controls: { ...settings.controls, binds } };
}

/**
 * Apply to the document + audio + input: root font-size scales rem-based UI text,
 * data attributes drive reduce-motion / high-distinction in styles.css, audio
 * volumes feed audio.ts (mute silences without zeroing sliders), and the interact
 * bind feeds input.ts.
 */
export function applySettings(settings: Settings, doc: Document | undefined = typeof document === "undefined" ? undefined : document) {
  setAudioVolumes({
    master: settings.audio.master / 100,
    music: settings.audio.music / 100,
    sfx: settings.audio.sfx / 100,
    muted: settings.audio.muted,
  });
  setInteractCode(settings.controls.binds.interact);
  if (!doc) return;
  doc.documentElement.style.fontSize = `${(16 * settings.textScale) / 100}px`;
  doc.documentElement.dataset.reduceMotion = settings.reduceMotion ? "1" : "";
  doc.documentElement.dataset.highDistinction = settings.highDistinction ? "1" : "";
  doc.documentElement.dataset.joystickSide = settings.controls.joystickSide;
}
