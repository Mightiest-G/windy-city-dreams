import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { BookOpen, Map as MapIcon, Moon, Phone, SunMedium, User } from "lucide-react";
import {
  CAST,
  STATS,
  THREADS,
  arcVoice,
  bondLabel,
  phaseBlurb,
  phaseLine,
  resolveLine,
  weatherLine,
} from "./content";
import { calendar } from "./calendar";
import { POPUP_DELTA, TOAST_MS, WHEEL, name as personName, specScene, type FlavorId } from "./dialogue";
import { sceneLocParts } from "./story-loc.gen";
import { DungeonMinimap, MapButton } from "./minimap-view";
import { DUNGEON_BLURB, HALL_NAME, aheadName, exitBlocked, threatChip, floorHeader, hallLock, restVitals, shownPressLog, stairsHint } from "./dungeon";
import { CURRENCY, ELEMENT_CHART, ENEMY_BOOK, bagName, bagQty, gearById, packCounts } from "./dream";
import { nearestWard, wardById } from "./city";
import { blockInteract, look, onInteract, sim, stick } from "./input";
import { useTouchSticks } from "./touch";
import {
  beatReady,
  checkStat,
  doorHint,
  enemyById,
  hitChance,
  isLate,
  nearest,
  objective,
  pendingPhone,
  sheet,
  slotLabel,
  slotRange,
  soulGateStatus,
  carriedDe,
} from "./logic";
import {
  HOODS,
  NINE,
  busOk,
  hoodsIn,
  isDreamScene,
  taxiFare,
  type DistrictId,
  type Hood,
} from "./neighborhoods";
import { rankOf } from "./links";
import { GATE_LABEL, breakdown, fmtAffinity, scaleDelta } from "./affinity";
import { AFFINITY_RANGE, BANDS, ENDINGS_CONFIG, TRUE_RULE } from "./endings.data";
import { endingChecks, selectEnding } from "./endings";
import { unlockAudio } from "./audio";
import { useGame } from "./store";
import { assetUrl } from "./asset-url";
import {
  PLACE_LABEL as SCENE_LABEL,
  isNarration,
  logKeyAction,
  logPadAction,
  logStickScroll,
  sceneHeader,
  type LogEntry,
} from "./conversation-log";
import { BUILD_TAG } from "./build";
import { listSlots, newestSlot, slotHeader, saveSlotLabel, type SlotId, type SlotState } from "./save-slots";
import { BIND_ACTIONS, DEFAULT_BINDS, TEXT_SCALES, applySettings, bindLabel, isBindableCode, panelKeyAction, rebind, type BindAction } from "./settings";
import { journalBadge, levelUpLines } from "./results";
import { useProgress } from "@react-three/drei";
import { LOAD_STALL_MS, cityLoading, loadPercent, loadStalled, useCityLoading } from "./loading";
import { PRELOAD_ART, escapeKey, interactNearest, trainStopName } from "./interact";
import { SLEEP_HINT, atBed, sleepHour } from "./sleep";
import type { CharacterId, Choice, DungeonId, Line, Save, SceneId } from "./types";

/** Halls past the next one stay off the dream map until their gate is met. */
function hallVisible(id: DungeonId, save: Save): boolean {
  if (id === "labyrinth") return Boolean(save.flags.dung_palace);
  if (id === "nightmare") return Boolean(save.flags.dung_labyrinth);
  return true;
}

/** The neighbourhood the walker is standing in: nearest pin within reach, else none. */
function hoodAt(x: number, z: number): Hood | null {
  let best: Hood | null = null;
  let bestD = 16;
  for (const hood of HOODS) {
    const d = Math.hypot(hood.x - x, hood.z - z);
    if (d < bestD) {
      bestD = d;
      best = hood;
    }
  }
  return best;
}

/** Top-right narration. Dream scenes speak for the dream; the city adds the block you are on. */
function narration(save: Save, hood: Hood | null): { line: string; sub: string | null } {
  if (save.scene === "crossroads") {
    return { line: "The crossroads. Step on an open hall, or the amber disc to wake.", sub: null };
  }
  if (save.scene === "factory") {
    return {
      line: !save.flags.moth_dead
        ? "The old factory floor. Something small and wrong is circling the light."
        : !save.flags.mirror_dead
          ? "The old factory floor. The mirror is waiting to be put down."
          : "The old factory floor is quiet now. Wake, or go back to the crossroads.",
      sub: null,
    };
  }
  if (save.scene === "dungeon" && save.dreamRun)
    return { line: DUNGEON_BLURB[save.dreamRun.dungeon], sub: null };
  return { line: objective(save), sub: save.scene === "city" && hood ? hood.blurb : null };
}

function shownChoices(line: Line, save: Save): Choice[] {
  return (line.choices ?? []).filter((c) => {
    if (c.once && save.flags[c.once]) return false;
    if (c.hideFlag && save.flags[c.hideFlag]) return false;
    if (c.needFlag && !save.flags[c.needFlag]) return false;
    return true;
  });
}

function Btn({
  children,
  onClick,
  disabled,
  tone = "ghost",
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  tone?: "ghost" | "solid" | "danger";
}) {
  const look =
    tone === "solid"
      ? "bg-amber text-ink"
      : tone === "danger"
        ? "bg-brick text-paper"
        : "border border-line bg-panel text-paper";
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`min-h-11 rounded-card px-3 py-2 text-left text-sm font-medium disabled:opacity-40 ${look}`}
    >
      {children}
    </button>
  );
}

/**
 * Shared panel shell (task 37): Phone, Map, Journal and Bonds all ride this —
 * same backdrop, header, scroll body and close affordance on desktop, phone
 * portrait (bottom sheet) and phone landscape (capped height, own scroll).
 */
function PanelShell({
  eyebrow, title, onClose, closeLabel = "Close", headerRight, wide = false, children,
}: {
  eyebrow: string; title: string; onClose: () => void; closeLabel?: string;
  headerRight?: ReactNode; wide?: boolean; children: ReactNode;
}) {
  return (
    <div className="pointer-events-auto absolute inset-0 flex items-end justify-center bg-ink/70 p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:items-center sm:p-3" data-panel-shell>
      <section
        role="dialog" aria-modal="true" aria-label={title}
        className={`flex max-h-[94dvh] w-full flex-col rounded-card border border-line bg-ink-2 ${wide ? "max-w-5xl" : "max-w-3xl"}`}
      >
        <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div className="min-w-0">
            <p className="text-xs tracking-widest text-amber uppercase">{eyebrow}</p>
            <h2 className="truncate font-display text-2xl">{title}</h2>
          </div>
          <div className="flex shrink-0 gap-2">
            {headerRight}
            <Btn onClick={onClose}>{closeLabel}</Btn>
          </div>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto p-3">{children}</div>
      </section>
    </div>
  );
}

/**
 * Click guard for the action bar (fix11 #2): for ROW_SETTLE_MS after the set of phase buttons changes (the row
 * re-flows at evening -> night and night -> late), clicks on the row are dropped, so a double click on Next
 * phase can't land on whatever slid under the pointer.
 */
export const ROW_SETTLE_MS = 450;

function useRowSettle(key: string): () => boolean {
  const last = useRef(key);
  const at = useRef(-Infinity);
  if (last.current !== key) {
    last.current = key;
    at.current = performance.now();
  }
  return () => performance.now() - at.current < ROW_SETTLE_MS;
}

/** A button that keeps its place in the row while hidden. */
function SlotBtn({ show, ...props }: { show: boolean } & Parameters<typeof Btn>[0]) {
  if (show) return <Btn {...props} />;
  return (
    <span className="invisible" aria-hidden>
      <Btn {...props} disabled />
    </span>
  );
}

function Bar({ value, max, tone }: { value: number; max: number; tone: "amber" | "brick" }) {
  const pct = Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100));
  return (
    <div className="h-2 overflow-hidden rounded-full bg-ink">
      <div
        className={tone === "amber" ? "h-full bg-amber" : "h-full bg-brick"}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function Analog({
  write,
  knob,
  label,
}: {
  write: (x: number, y: number) => void;
  knob: string;
  label: string;
}) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const move = (clientX: number, clientY: number, rect: DOMRect) => {
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let x = (clientX - cx) / (rect.width / 2);
    let y = -((clientY - cy) / (rect.height / 2));
    const m = Math.hypot(x, y) || 1;
    if (m > 1) {
      x /= m;
      y /= m;
    }
    write(x, y);
    setPos({ x, y });
  };
  const end = () => {
    write(0, 0);
    setPos({ x: 0, y: 0 });
  };
  return (
    <div
      className="pointer-events-auto h-28 w-28 touch-none rounded-full border border-line bg-ink/80"
      aria-label={label}
      onPointerDown={(e) => {
        e.stopPropagation();
        (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
        move(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect());
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          move(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect());
        }
      }}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <div
        className={`h-11 w-11 rounded-full ${knob}`}
        style={{
          transform: `translate(${pos.x * 32}px, ${-pos.y * 32}px)`,
          margin: "2rem",
        }}
      />
    </div>
  );
}

function Joystick() {
  // Touch only (touch.ts): a coarse pointer or a first touch, never the window width (fix11 #1).
  if (!useTouchSticks()) return null;
  return (
    <Analog
      label="Move"
      knob="bg-amber"
      write={(x, y) => {
        stick.x = x;
        stick.y = y;
      }}
    />
  );
}

function LookStick() {
  return useTouchSticks() ? <LookPad /> : null;
}

function LookPad() {
  useEffect(() => {
    return () => {
      look.x = 0;
      look.y = 0;
    };
  }, []);
  return (
    <Analog
      label="Look. Drag to orbit the camera all the way around."
      knob="bg-paper"
      write={(x, y) => {
        look.x = x;
        look.y = y;
      }}
    />
  );
}

/**
 * Title (tasks 25-28): press-start state first (first press unlocks audio), then
 * Continue / New game / Load / Settings / Credits. New game picks a slot and
 * confirms before replacing a used one — never a silent overwrite (task 27).
 */
function Title({ started }: { started: boolean }) {
  const newGame = useGame((s) => s.newGame);
  const continueGame = useGame((s) => s.continueGame);
  const save = useGame((s) => s.save);
  const [view, setView] = useState<"press" | "menu" | "new" | "load" | "settings" | "credits">("press");
  const [slots, setSlots] = useState<SlotState[]>(() => listSlots());
  const [confirmSlot, setConfirmSlot] = useState<SlotState | null>(null);
  useEffect(() => { if (view !== "press") setSlots(listSlots()); }, [view]);
  const pressStart = () => { unlockAudio(); setView("menu"); };
  useEffect(() => {
    if (view !== "press") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      pressStart();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view]);
  const newest = newestSlot();
  const hasSaves = slots.some((x) => x.state === "used");
  const continueSummary = newest?.state === "used"
    ? `${saveSlotLabel(newest.id)} · ${slotHeader(newest.record)}`
    : started ? `Day ${save.day} · ${slotLabel(save.slot)}` : null;
  return (
    <div className="pointer-events-none absolute inset-0 flex items-end p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:items-center sm:p-8">
      <section className="pointer-events-auto max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-card border border-line bg-ink p-5 sm:p-7">
        <p className="text-xs tracking-widest text-amber uppercase">Act I · The Mundane</p>
        <h1 className="mt-2 font-display text-4xl leading-tight text-paper sm:text-5xl">
          Windy City Dreams
        </h1>
        {view === "press" && (
          <>
            <p className="mt-3 text-sm leading-relaxed text-mute">
              Alex, twenty-five, Bronzeville basement. Seven matches in one city. Sleep opens a factory
              that tells a worse story about you.
            </p>
            <div className="mt-6">
              <Btn tone="solid" onClick={pressStart}>Press start</Btn>
            </div>
          </>
        )}
        {view === "menu" && (
          <div className="mt-5 flex flex-col gap-2">
            <Btn tone="solid" disabled={!continueSummary} onClick={() => { unlockAudio(); continueGame(); }}>
              Continue{continueSummary ? <span className="block text-xs font-normal opacity-80">{continueSummary}</span> : null}
            </Btn>
            <Btn onClick={() => setView("new")}>New game</Btn>
            <Btn disabled={!hasSaves} onClick={() => setView("load")}>
              Load{!hasSaves ? <span className="block text-xs font-normal text-mute">No saves yet</span> : null}
            </Btn>
            <Btn onClick={() => setView("settings")}>Settings</Btn>
            <Btn onClick={() => setView("credits")}>Credits</Btn>
          </div>
        )}
        {view === "new" && (
          <div className="mt-5 flex flex-col gap-2">
            <p className="text-sm text-mute">New game in which slot?</p>
            {slots.filter((x) => x.id !== "auto").map((slot) => (
              <div key={String(slot.id)} className="rounded-card border border-line bg-panel p-3">
                <p className="text-sm font-medium text-paper">{saveSlotLabel(slot.id)}</p>
                <p className="mt-0.5 text-xs text-mute">
                  {slot.state === "empty" && "Empty"}
                  {slot.state === "damaged" && "Damaged save"}
                  {slot.state === "used" && slotHeader(slot.record)}
                </p>
                <div className="mt-2">
                  <Btn tone="solid" onClick={() => (slot.state === "empty" ? newGame(slot.id) : setConfirmSlot(slot))}>
                    {slot.state === "empty" ? "Start here" : "Replace…"}
                  </Btn>
                </div>
              </div>
            ))}
            {confirmSlot && (
              <div className="rounded-card border border-amber bg-panel p-3" role="alertdialog" aria-label="Confirm overwrite">
                <p className="text-sm text-paper">
                  Replace {saveSlotLabel(confirmSlot.id)}?{" "}
                  {confirmSlot.state === "used" ? `The saved progress there (${slotHeader(confirmSlot.record)}) will be lost.` : "The damaged save there will be cleared."}
                </p>
                <div className="mt-2 flex gap-2">
                  <Btn tone="danger" onClick={() => newGame(confirmSlot.id)}>Replace and start</Btn>
                  <Btn onClick={() => setConfirmSlot(null)}>Cancel</Btn>
                </div>
              </div>
            )}
            <Btn onClick={() => setView("menu")}>Back</Btn>
          </div>
        )}
        {view === "load" && <div className="mt-5"><SaveLoadPanel kind="load" back={() => setView("menu")} /></div>}
        {view === "settings" && <div className="mt-5"><SettingsPanel back={() => setView("menu")} /></div>}
        {view === "credits" && (
          <div className="mt-5 flex flex-col gap-2 text-sm leading-relaxed text-mute">
            <h2 className="font-display text-2xl text-paper">Credits</h2>
            <p>Windy City Dreams — Act I · The Mundane.</p>
            <p>Story, design and direction: Gabriel Wright.</p>
            <p>Music: the six district themes. City sound: 103 field recordings of a city that never quite sleeps.</p>
            <p>Built with Muse. Placeholder roll — full credits land with Act II.</p>
            <Btn onClick={() => setView("menu")}>Back</Btn>
          </div>
        )}
      </section>
      <p className="absolute right-2 bottom-1 text-[10px] text-mute">build {BUILD_TAG}</p>
    </div>
  );
}

/**
 * Full-screen cover while the city's models load (loading.ts). Same card, type and colours as the
 * title card; opaque so the empty scene behind it never shows. Its only input is the stall fallback (fix12 #2).
 */
function LoadingScreen({ place }: { place: string }) {
  const loaded = useProgress((s) => s.loaded);
  const total = useProgress((s) => s.total);
  const errors = useProgress((s) => s.errors.length);
  const pct = loadPercent(loaded, total);
  const toTitle = useGame((s) => s.toTitle);
  // Stall fallback (fix12 #2): a city GLB that hangs or fails used to keep this screen up forever.
  // The clock restarts whenever a piece arrives; after LOAD_STALL_MS with nothing, offer Retry and Title.
  const [since, setSince] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => setSince(Date.now()), [loaded, total]);
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const stalled = loadStalled(now, since, errors);
  return (
    <div
      className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-ink p-3 sm:p-8"
      role="status"
      aria-live="polite"
      aria-label="Loading the city"
    >
      <section className="w-full max-w-md rounded-card border border-line bg-ink p-5 sm:p-7">
        <p className="text-xs tracking-widest text-amber uppercase">{place}</p>
        <h2 className="mt-2 font-display text-3xl leading-tight text-paper sm:text-4xl">
          The city is waking up
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-mute">
          Streets, the L and the crowd are still loading. Alex steps out as soon as they're in.
        </p>
        <div className="mt-5">
          <Bar value={pct} max={100} tone="amber" />
          <p className="mt-2 text-xs text-mute">
            {total > 0 ? `${pct}% · ${loaded} of ${total} pieces` : "Starting…"}
          </p>
        </div>
        {stalled && (
          <div className="mt-5" role="alert">
            <p className="text-sm text-mute">
              {errors > 0
                ? "Part of the city failed to load."
                : `Nothing new has loaded for ${Math.round(LOAD_STALL_MS / 1000)} seconds.`}
            </p>
            <div className="mt-3 flex gap-2">
              <Btn tone="solid" onClick={() => window.location.reload()}>
                Retry
              </Btn>
              <Btn onClick={toTitle}>Title</Btn>
            </div>
          </div>
        )}
      </section>
      <p className="absolute right-2 bottom-1 text-[10px] text-mute">build {BUILD_TAG}</p>
    </div>
  );
}

/** Seven-flavor wheel (dialogue-wheel.md): all seven always pickable, scores hidden. Focus, then commit. */
function FlavorWheel({ scene }: { scene?: number }) {
  const parts = scene ? sceneLocParts(scene) : null;
  const pick = useGame((s) => s.pickFlavor);
  const [focus, setFocus] = useState<FlavorId | null>(null);
  const choose = (id: FlavorId) => (focus === id ? pick(id) : setFocus(id));
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= WHEEL.length) {
        const id = WHEEL[n - 1]!.id;
        if (focus === id) pick(id);
        else setFocus(id);
      } else if ((e.code === "Enter" || e.code === "Space") && focus) {
        e.preventDefault();
        pick(focus);
      } else if (e.code === "ArrowRight" || e.code === "ArrowLeft") {
        const i = focus ? WHEEL.findIndex((w) => w.id === focus) : -1;
        const step = e.code === "ArrowRight" ? 1 : WHEEL.length - 1;
        setFocus(WHEEL[(i + step + (i < 0 ? 1 : 0)) % WHEEL.length]!.id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focus, pick]);
  const focused = WHEEL.find((w) => w.id === focus);
  return (
    <div className="mt-3 flex flex-col items-center gap-3">
      <div role="radiogroup" aria-label="Dialogue tone" className="relative h-64 w-64">
        {WHEEL.map((w, i) => {
          const a = (i / WHEEL.length) * Math.PI * 2;
          return (
            <button
              key={w.id}
              type="button"
              role="radio"
              aria-checked={focus === w.id}
              aria-label={`${w.label}, ${i + 1}${parts?.wheel[w.id] ? `: ${parts.wheel[w.id]}` : ""}`}
              onClick={() => choose(w.id)}
              style={{ left: `${50 + Math.sin(a) * 40}%`, top: `${50 - Math.cos(a) * 40}%` }}
              className={`absolute min-h-11 min-w-20 -translate-x-1/2 -translate-y-1/2 rounded-card border-2 px-2 py-1 text-xs font-medium ${
                focus === w.id ? "scale-110 border-amber bg-amber text-ink" : "border-line bg-panel text-paper"
              }`}
            >
              <span className="mr-1 text-mute">{i + 1}</span>
              {w.label}
            </button>
          );
        })}
        <p className="absolute inset-x-14 top-1/2 -translate-y-1/2 text-center text-xs text-mute">
          {focused ? (parts?.wheel[focused.id] ?? focused.hint) : "Pick a tone"}
        </p>
      </div>
      <Btn tone="solid" disabled={!focus} onClick={() => focus && pick(focus)}>
        {focused ? `Say it · ${parts?.wheel[focused.id] ?? focused.label}` : "Say it"}
      </Btn>
    </div>
  );
}

/** Optional affinity pop-up (Dialogue spec §6). Leave needs a second press. Dismiss = no change. */
function AffinityPopup() {
  const popup = useGame((s) => s.popup);
  const choose = useGame((s) => s.popupChoose);
  const dismiss = useGame((s) => s.popupDismiss);
  if (!popup?.ready) return null;
  const who = personName(popup.target);
  const label = { stay: "Stay", help: "Help", leave: "Leave" } as const;
  const what = {
    stay: "Remain present and spend the scene time.",
    help: "Actively help with the task, problem, or need.",
    leave: "Go now.",
  } as const;
  return (
    <div className="pointer-events-auto absolute inset-0 flex items-end justify-center bg-ink/55 p-3 sm:items-center">
      <section role="dialog" aria-label="Optional affinity choice" className="w-full max-w-xl rounded-card border border-amber bg-ink p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs tracking-widest text-amber uppercase">Optional · not part of the tone wheel</p>
            <h2 className="mt-1 font-display text-2xl">{specScene(popup.scene)?.title.split(" — ")[1] ?? "Before you go"}</h2>
          </div>
          <LogButton />
        </div>
        <div role="radiogroup" className="mt-4 flex flex-col gap-2">
          {popup.options.map((o) => {
            // What the pick actually moves: v2 value, half before m (GDD §7.1(c1)); shown to one decimal.
            const d = scaleDelta(popup.target, o, POPUP_DELTA[o]);
            const shown = fmtAffinity(d);
            const armed = o === "leave" && popup.armed;
            return (
              <Btn key={o} tone={o === "leave" ? "danger" : "ghost"} onClick={() => choose(o)}>
                {armed
                  ? `Press again to leave · ${shown} ${who}`
                  : `${label[o]} · ${what[o]} ${d > 0 ? "▲ +" : "▼ "}${shown} ${who}`}
              </Btn>
            );
          })}
        </div>
        <div className="mt-3">
          <Btn onClick={dismiss}>Not now · no change</Btn>
        </div>
      </section>
    </div>
  );
}

function ToastView() {
  const toast = useGame((s) => s.toast);
  const showToasts = useGame((s) => s.settings.gameplay.showToasts);
  const clear = useGame((s) => s.clearToast);
  const logOpen = useGame((s) => s.logOpen);
  useEffect(() => {
    // Conversation Log open pauses dialogue (L1): the toast (and the pop-up it gates) waits.
    if (!toast || logOpen) return;
    // Count the 4 s from the first painted frame, not from the React commit: on slow (software GL)
    // frames the commit-to-paint gap ate most of the old timer and the toast was gone before it was seen.
    let t = 0;
    let r2 = 0;
    const r1 = window.requestAnimationFrame(() => {
      r2 = window.requestAnimationFrame(() => {
        t = window.setTimeout(clear, TOAST_MS);
      });
    });
    return () => {
      window.cancelAnimationFrame(r1);
      window.cancelAnimationFrame(r2);
      window.clearTimeout(t);
    };
  }, [toast, clear, logOpen]);
  if (!toast || !showToasts) return null;
  const rim = toast.tone === "up" ? "border-amber" : toast.tone === "down" ? "border-dashed border-brick" : "border-line";
  return (
    <div className="absolute inset-x-0 top-3 z-40 flex justify-center px-3">
      <button type="button" role="status" onClick={clear} className={`pointer-events-auto rounded-card border-2 bg-ink px-4 py-2 text-left ${rim}`}>
        <span className="block text-sm font-medium">{toast.text}</span>
        <span className="block text-xs text-mute">{toast.sub}</span>
      </button>
    </div>
  );
}

/** Conversation Log touch target (L6: at least 44pt), shown only during dialogue/pop-up (L5). */
function LogButton() {
  const openLog = useGame((s) => s.openLog);
  return (
    <button
      type="button"
      onClick={openLog}
      aria-label="Open conversation log"
      className="min-h-11 min-w-11 shrink-0 rounded-card border border-line bg-panel px-3 py-2 text-sm font-medium text-paper"
    >
      Log
    </button>
  );
}

function LogRow({ entry }: { entry: LogEntry }) {
  if (entry.kind === "choice") {
    return (
      <li className="rounded-card border border-line bg-panel px-3 py-2">
        <p className="text-[16pt] leading-relaxed text-paper sm:text-[18px]">
          You chose · {entry.label}
          {entry.flavor && (
            <span className="ml-2 rounded-full border border-amber px-2 py-0.5 align-middle text-xs text-amber">
              {entry.flavor}
            </span>
          )}
        </p>
        {(entry.outcome || entry.delta) && (
          <p className="mt-1 text-sm text-paper/80">
            {[entry.outcome, entry.delta].filter(Boolean).join(" · ")}
          </p>
        )}
      </li>
    );
  }
  const narration = isNarration(entry.speaker);
  const alex = entry.speaker === "Alex";
  return (
    <li>
      <p className={`flex items-center gap-1.5 font-display text-lg ${alex ? "text-paper" : "text-amber"}`}>
        {alex && <User className="size-4" aria-hidden />}
        {narration ? "Narration" : entry.speaker}
      </p>
      <p className={`mt-0.5 text-[16pt] leading-relaxed text-paper sm:text-[18px] ${narration ? "italic" : ""}`}>
        {entry.text}
      </p>
    </li>
  );
}

/**
 * Conversation Log v0.2 modal (L1-L8): dialogue stays mounted behind it, so close returns the
 * exact line, wheel focus and pending pop-up. No slide animation, so prefers-reduced-motion
 * needs nothing extra. Speaker names only, no portraits (L7).
 */
function ConversationLog() {
  const log = useGame((s) => s.log);
  const closeLog = useGame((s) => s.closeLog);
  const scrollRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
    closeRef.current?.focus();
    return () => prevFocus?.focus?.();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = scrollRef.current;
      if (e.code === "Tab") {
        // Focus trap: Close <-> scroll region.
        e.preventDefault();
        e.stopPropagation();
        const target = document.activeElement === closeRef.current ? el : closeRef.current;
        target?.focus();
        return;
      }
      const action = logKeyAction(e, true, useGame.getState().mode);
      // While open nothing reaches dialogue behind the modal (wheel digits, Enter, Space, Esc).
      e.preventDefault();
      e.stopPropagation();
      if (!el || !action || action === "ignore") {
        if (action === "close") closeLog();
        return;
      }
      const page = Math.max(120, el.clientHeight * 0.9);
      if (action === "close") closeLog();
      else if (action === "up") el.scrollBy({ top: -72 });
      else if (action === "down") el.scrollBy({ top: 72 });
      else if (action === "page-up") el.scrollBy({ top: -page });
      else if (action === "page-down") el.scrollBy({ top: page });
      else if (action === "home") el.scrollTop = 0;
      else if (action === "end") el.scrollTop = el.scrollHeight;
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [closeLog]);

  let lastHeader: string | null = null;
  return (
    <div className="pointer-events-auto absolute inset-0 z-50 flex items-center justify-center bg-black/[0.72]">
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Conversation log"
        className="flex h-dvh w-full flex-col border border-line bg-ink pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] sm:h-[min(940px,calc(100dvh-2rem))] sm:w-[min(1200px,calc(100vw-2rem))] sm:rounded-card sm:pt-0 sm:pb-0"
      >
        <header className="flex items-center gap-3 border-b border-line px-4 py-3">
          <h2 className="font-display text-2xl text-paper">Conversation log</h2>
          <span className="rounded-full border border-amber px-2 py-0.5 text-xs text-amber">
            Dialogue paused
          </span>
          <button
            ref={closeRef}
            type="button"
            onClick={closeLog}
            className="ml-auto min-h-12 min-w-12 shrink-0 rounded-card border border-line bg-panel px-4 py-2 text-sm font-medium text-paper"
          >
            Close
          </button>
        </header>
        <div
          ref={scrollRef}
          id="conversation-log-scroll"
          tabIndex={0}
          aria-label="Conversation history"
          className="min-h-0 flex-1 overflow-y-auto px-4 py-3"
        >
          {log.length === 0 ? (
            <p className="text-[16pt] text-mute sm:text-[18px]">Nothing has been said yet.</p>
          ) : (
            <ol className="flex flex-col gap-3">
              {log.map((entry, i) => {
                const header = sceneHeader(entry);
                const showHeader = header !== lastHeader;
                lastHeader = header;
                return (
                  <Fragment key={i}>
                    {showHeader && (
                      <li className="mt-2 text-xs tracking-widest text-mute uppercase first:mt-0">
                        {header}
                      </li>
                    )}
                    <LogRow entry={entry} />
                  </Fragment>
                );
              })}
            </ol>
          )}
        </div>
        <footer className="flex flex-wrap gap-x-4 gap-y-1 border-t border-line px-4 py-2 text-xs text-mute">
          <span>K / Esc · close</span>
          <span>↑ ↓ · scroll</span>
          <span>PgUp / PgDn · page</span>
          <span>Home / End · oldest / newest</span>
          <span>Controller: View / B · close · D-pad / right stick · scroll</span>
        </footer>
      </section>
    </div>
  );
}

/** Task 4: post-wheel text capped at 45dvh gets a visible fade + scroll cue while more text is below. */
function PostWheelText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [more, setMore] = useState(false);
  const check = () => {
    const el = ref.current;
    if (el) setMore(el.scrollHeight > el.clientHeight + 4 && el.scrollTop + el.clientHeight < el.scrollHeight - 4);
  };
  useEffect(() => {
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [text]);
  return (
    <div className="relative">
      <p
        ref={ref}
        onScroll={check}
        tabIndex={0}
        aria-label="Story text, scrollable"
        className="mt-1 max-h-[45dvh] overflow-y-auto pr-2 text-sm leading-relaxed text-paper [scrollbar-width:thin]"
      >
        {text}
      </p>
      {more && (
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-center bg-gradient-to-t from-ink via-ink/80 to-transparent pt-8 pb-0.5">
          <span className="rounded-full border border-amber px-2 py-0.5 text-[11px] text-amber">Scroll ↓</span>
        </div>
      )}
    </div>
  );
}

function Dialogue() {
  const node = useGame((s) => s.node);
  const save = useGame((s) => s.save);
  const pick = useGame((s) => s.pickChoice);
  const advance = useGame((s) => s.advanceLine);
  const postWheel = useGame((s) => s.postWheel);
  if (postWheel) return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3">
      <section className="pointer-events-auto mx-auto max-w-2xl rounded-card border border-line bg-ink p-4">
        <div className="flex items-start justify-between gap-3">
          <p className="font-display text-lg text-amber">{postWheel.speaker}</p>
          <LogButton />
        </div>
        <PostWheelText text={postWheel.text} />
        <div className="mt-3"><Btn onClick={advance}>Continue</Btn></div>
      </section>
    </div>
  );
  if (!node) return null;
  const line = resolveLine(node, save);
  if (!line) return null;
  const choices = shownChoices(line, save);
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3">
      <section className="pointer-events-auto mx-auto max-w-2xl rounded-card border border-line bg-ink p-4">
        <div className="flex items-start justify-between gap-3">
          <p className="font-display text-lg text-amber">{line.speaker}</p>
          <LogButton />
        </div>
        <p className="mt-1 text-sm leading-relaxed text-paper">{line.text}</p>
        {line.wheel ? (
          <FlavorWheel scene={line.wheel.scene} />
        ) : (
        <div className="mt-3 flex flex-col gap-2">
          {choices.length === 0 && <Btn onClick={advance}>Continue</Btn>}
          {choices.map((c) => {
            const locked = c.need ? checkStat(save, c.need.stat) < c.need.min : false;
            return (
              <Btn key={c.label} disabled={locked} onClick={() => pick(c.label)}>
                {c.label}
                {locked && c.need ? ` · needs ${c.need.stat.toUpperCase()} ${c.need.min}` : ""}
              </Btn>
            );
          })}
        </div>
        )}
      </section>
    </div>
  );
}

function PhonePanel() {
  const save = useGame((s) => s.save);
  const close = useGame((s) => s.closePanels);
  const reply = useGame((s) => s.phoneReply);
  const [who, setWho] = useState<string | null>(null);
  const thread = THREADS.find((t) => t.id === who);
  const person = CAST.find((c) => c.id === who);
  return (
    <PanelShell eyebrow="Flirt Frenzy" title={person ? person.name : "Messages"} onClose={() => (who ? setWho(null) : close())} closeLabel={who ? "Back" : "Close"}>
          {!save.flags.saw_computer && (
            <p className="text-sm text-mute">
              The app is still on the basement computer. Go turn it into a phone.
            </p>
          )}
          {save.flags.saw_computer && !thread && (
            <ul className="flex flex-col gap-2">
              {CAST.map((c) => {
                const beats = THREADS.find((t) => t.id === c.id)?.beats ?? [];
                const pending = pendingPhone(save, beats);
                const arc = arcVoice(c.id, save);
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => setWho(c.id)}
                      className="flex min-h-11 w-full items-center gap-3 rounded-card border border-line bg-panel p-2 text-left"
                    >
                      <img
                        src={assetUrl(`/art/avatars/${c.id}.jpg`)}
                        alt=""
                        className="h-12 w-12 rounded-card object-cover"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium">{c.name}</span>
                        <span className="block truncate text-xs text-mute">
                          {arc.stage} · {bondLabel(save.affinity[c.id])} · {phaseBlurb(c.id, save)}
                        </span>
                      </span>
                      {pending && <span className="h-2 w-2 rounded-full bg-amber" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {thread && person && (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-mute">{phaseBlurb(person.id, save)}</p>
              <p className="max-w-[90%] rounded-card bg-panel px-3 py-2 text-sm">
                {phaseLine(person.id, save)}
              </p>
              <p className="text-sm text-mute">{arcVoice(person.id, save).line}</p>
              {!thread.beats.some(
                (beat) => save.phoneChoices[beat.id] || beatReady(save, beat),
              ) && (
                <p className="text-sm text-mute">
                  Nothing else yet. The phase has to change before the thread does.
                </p>
              )}
              {thread.beats.map((beat) => {
                const chosen = save.phoneChoices[beat.id];
                const choice = beat.choices.find((c) => c.id === chosen);
                const ready = beatReady(save, beat);
                if (!chosen && !ready) return null;
                return (
                  <div key={beat.id} className="flex flex-col gap-2">
                    <p className="max-w-[90%] rounded-card bg-panel px-3 py-2 text-sm">
                      {beat.incoming}
                    </p>
                    {choice && (
                      <>
                        <p className="ml-auto max-w-[90%] rounded-card bg-amber px-3 py-2 text-sm text-ink">
                          {choice.label}
                        </p>
                        <p className="max-w-[90%] rounded-card bg-panel px-3 py-2 text-sm">
                          {choice.reply}
                        </p>
                      </>
                    )}
                    {!choice && (
                      <div className="flex flex-col gap-2">
                        {beat.choices.map((c) => {
                          const locked = c.need ? checkStat(save, c.need.stat) < c.need.min : false;
                          const statName = c.need
                            ? (STATS.find((s) => s.id === c.need?.stat)?.name ?? c.need.stat)
                            : "";
                          return (
                            <Btn key={c.id} disabled={locked} onClick={() => reply(beat.id, c.id)}>
                              {c.label}
                              {locked && c.need ? ` · needs ${statName} ${c.need.min}` : ""}
                            </Btn>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
    </PanelShell>
  );
}

function MapPanel() {
  const save = useGame((s) => s.save);
  const close = useGame((s) => s.closePanels);
  const goHood = useGame((s) => s.goHood);
  const openTalk = useGame((s) => s.openTalk);
  const [district, setDistrict] = useState<DistrictId | null>(null);
  if (save.scene === "dungeon") {
    // rc5-bal3: the header was a fixed "No way out yet"; it now reads the run (stairs shut / open and where).
    const hint = stairsHint(save);
    return (
      <PanelShell eyebrow="Dream floor" title={hint?.title ?? "No way out yet"} onClose={close}>
        <div className="flex flex-col gap-3">
          {hint?.where && <p className="rounded-card bg-amber px-3 py-2 text-sm text-ink">{hint.where}</p>}
          {hint && <p className="text-sm text-paper">{hint.body}</p>}
          <p className="text-sm leading-relaxed text-mute">
            This floor does not open onto the city. Beat the floor-five boss, fall and lose half of
            what you carry, or spend a Dreamstone you found on a tile.
          </p>
        </div>
      </PanelShell>
    );
  }
  if (isDreamScene(save.scene)) {
    const halls: DungeonId[] = ["factory", "palace", "labyrinth", "nightmare"];
    return (
      <PanelShell eyebrow="Crossroads" title="Open halls" onClose={close}>
        <div className="flex flex-col gap-3">
          <p className="text-sm leading-relaxed text-mute">
            The city is not on this map. Only a hall that is already open.
          </p>
          <ul className="flex flex-col gap-2">
            {halls
              .filter((id) => hallVisible(id, save))
              .map((id) => {
                const locked = hallLock(id, save);
                return (
                  <li key={id} className="rounded-card border border-line bg-panel p-3">
                    <p className="font-medium">{HALL_NAME[id]}</p>
                    <p className="mt-1 text-xs leading-relaxed text-mute">
                      {locked ?? DUNGEON_BLURB[id]}
                    </p>
                    <div className="mt-2">
                      <Btn
                        tone={locked ? "ghost" : "solid"}
                        disabled={Boolean(locked)}
                        onClick={() => openTalk(`dream_pad_${id}`)}
                      >
                        {locked ? "Closed" : "Enter"}
                      </Btn>
                    </div>
                  </li>
                );
              })}
          </ul>
        </div>
      </PanelShell>
    );
  }
  const picked = NINE.find((d) => d.id === district) ?? null;
  const origin = save.scene === "city" ? { x: sim.x, z: sim.z } : wardById(save.ward);
  return (
    <PanelShell
      wide eyebrow={picked ? picked.name : "Nine sides"} title={picked ? picked.area : "Pick a district"}
      onClose={close} headerRight={picked ? <Btn onClick={() => setDistrict(null)}>Back</Btn> : undefined}
    >
      <div className="flex flex-col gap-3">
        {!picked && (
          <>
            <img
              src={assetUrl("/art/districts/city.jpg")}
              alt="Compressed Chicago, nine sides around the river bend"
              className="h-36 w-full rounded-card object-cover"
            />
            <p className="text-sm text-mute">
              Nine districts, each with its own hours. One hundred and eighty neighborhoods.
              Forty-five are their own place. Thirty-five keep a landmark. A hundred keep that
              side's street. Walk is free. The L drops you on the block. The bus is five dollars,
              and only where a woman or an event is waiting. A taxi starts at thirty and climbs with
              the distance. Amber and Olivia notice the receipt.
            </p>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {NINE.map((d) => (
                <li key={d.id}>
                  <button
                    type="button"
                    onClick={() => setDistrict(d.id)}
                    className="w-full overflow-hidden rounded-card border border-line bg-panel text-left"
                  >
                    <img src={assetUrl(d.img)} alt="" className="h-28 w-full object-cover" />
                    <span className="block px-3 py-3">
                      <span className="block text-sm font-medium">
                        {d.name} · {d.area}
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-mute">
                        {d.blurb}
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-mute">
                        {d.hours} {d.ground}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
        {picked && (
          <ul className="flex flex-col gap-2">
            {hoodsIn(picked.id).map((hood) => {
              const fare = taxiFare(origin.x, origin.z, hood);
              const bus = busOk(hood);
              return (
                <li key={hood.id} className="rounded-card border border-line bg-panel p-3">
                  <p className="font-medium">
                    {hood.name}
                    {hood.who ? " · her block" : hood.kind === "unique" ? " · its own block" : ""}
                    {hood.kind === "notable" ? " · landmark" : ""}
                    {hood.event ? " · event" : ""}
                    {hood.job ? " · shift" : ""}
                    {hood.quest ? " · errand" : ""}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-mute">{hood.blurb}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Btn onClick={() => goHood(hood.id, "walk")}>Walk</Btn>
                    <Btn tone="solid" onClick={() => goHood(hood.id, "ride")}>
                      L
                    </Btn>
                    {bus && (
                      <Btn disabled={save.money < 5} onClick={() => goHood(hood.id, "bus")}>
                        Bus $5
                      </Btn>
                    )}
                    <Btn disabled={save.money < fare} onClick={() => goHood(hood.id, "taxi")}>
                      Taxi ${fare}
                    </Btn>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </PanelShell>
  );
}

function JournalPanel() {
  const save = useGame((s) => s.save);
  const close = useGame((s) => s.closePanels);
  const spend = useGame((s) => s.spend);
  const [tab, setTab] = useState<"notes" | "stats" | "book" | "endings">("notes");
  const stats = sheet(save);
  const badge = journalBadge(stats.points);
  return (
    <PanelShell eyebrow="Notebook" title="What you kept" onClose={close}
      headerRight={badge ? <span className="rounded-full bg-amber px-2 py-1 text-xs font-medium text-ink">{badge} to spend</span> : undefined}>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          <Btn tone={tab === "notes" ? "solid" : "ghost"} onClick={() => setTab("notes")}>
            Notes
          </Btn>
          <Btn tone={tab === "stats" ? "solid" : "ghost"} onClick={() => setTab("stats")}>
            Stats{badge ? ` · ${badge}` : ""}
          </Btn>
          <Btn tone={tab === "book" ? "solid" : "ghost"} onClick={() => setTab("book")}>
            Enemy book
          </Btn>
          <Btn tone={tab === "endings" ? "solid" : "ghost"} onClick={() => setTab("endings")}>
            Endings
          </Btn>
        </div>
        {tab === "endings" && <EndingsPanel save={save} />}
        {tab === "notes" && save.journal.length === 0 && (
          <p className="text-sm text-mute">Nothing kept yet. The city writes the first page.</p>
        )}
        {tab === "notes" && (
          <ul className="flex flex-col gap-2">
            {save.journal.map((j) => (
              <li key={j.id} className="rounded-card border border-line bg-panel p-3">
                <p className="font-display text-lg">{j.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-mute">{j.body}</p>
              </li>
            ))}
          </ul>
        )}
        {tab === "stats" && (
          <div className="flex flex-col gap-2">
            <p className="text-sm text-mute">
              Level {stats.level}. {stats.have}/{stats.need} to the next. Points {stats.points}.
              Waking stones {packCounts(save).stones}. {CURRENCY} {save.dreamCoins}. Dreamstones{" "}
              {packCounts(save).dreamStones}.
            </p>
            <p className="text-xs text-mute">
              HP {stats.hp} · DE {stats.de} · DH {stats.dhMax} · STR {stats.atk} · DEF {stats.def} ·
              INT {stats.intAtk} · Willpower {stats.willpower} · HIT {stats.hit} · SPD {stats.spd} · MV{" "}
              {stats.mov}
            </p>
            {STATS.map((stat) => (
              <div
                key={stat.id}
                className="flex items-center gap-3 rounded-card border border-line bg-panel p-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">
                    {stat.name} · {stats[stat.id]}
                  </p>
                  <p className="text-xs text-mute">{stat.hint}</p>
                </div>
                <Btn disabled={stats.points <= 0} tone="solid" onClick={() => spend(stat.id)}>
                  Plus
                </Btn>
              </div>
            ))}
          </div>
        )}
        {tab === "book" && (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-mute">
              The sheet numbers are the book. A hall brings them down so a floor can still be
              walked, then adds a little health each floor.
            </p>
            {(["factory", "palace", "labyrinth", "nightmare"] as DungeonId[]).map((hall) => (
              <section key={hall} className="flex flex-col gap-2">
                <p className="font-display text-xl">{HALL_NAME[hall]}</p>
                {ENEMY_BOOK.filter((entry) => entry.hall === hall)
                  .slice()
                  .sort((a, b) => {
                    const rank = (role?: string, apex?: boolean) =>
                      apex ? 0 : role === "boss" ? 1 : role === "support" ? 2 : 3;
                    return rank(a.role, a.apex) - rank(b.role, b.apex);
                  })
                  .map((entry) => (
                    <article
                      key={entry.id}
                      className="rounded-card border border-line bg-panel p-3"
                    >
                      <p className="font-display text-lg">
                        {entry.name}
                        {entry.apex
                          ? " · fifth floor"
                          : entry.role === "boss"
                            ? " · floor boss"
                            : entry.role === "support"
                              ? " · stands with you"
                              : ""}
                      </p>
                      <p className="text-xs text-mute">{entry.look}</p>
                      <p className="mt-1 text-xs text-mute">
                        HP {entry.hp} · DE {entry.de} · ATK {entry.atk} · DEF {entry.def} · INT{" "}
                        {entry.int} · RES {entry.res} · SPD {entry.spd} · HIT {entry.hit} · MOV{" "}
                        {entry.mov}
                      </p>
                      {entry.phases?.map((phase) => (
                        <p key={phase.name} className="text-xs text-mute">
                          {phase.name} · HP {phase.hp} · ATK {phase.atk} · DEF {phase.def} · INT{" "}
                          {phase.int} · RES {phase.res} · SPD {phase.spd} · HIT {phase.hit}
                        </p>
                      ))}
                      <p className="text-xs text-mute">
                        {entry.element}
                        {entry.weak ? ` · weak to ${entry.weak}` : ""}
                        {entry.resist ? ` · resists ${entry.resist}` : ""}
                        {" · "}
                        {entry.pattern.join(", ")}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-mute">{entry.note}</p>
                    </article>
                  ))}
              </section>
            ))}
            <section className="flex flex-col gap-2">
              <p className="font-display text-xl">The old floor</p>
              {ENEMY_BOOK.filter((entry) => !entry.hall).map((entry) => (
                <article key={entry.id} className="rounded-card border border-line bg-panel p-3">
                  <p className="font-display text-lg">{entry.name}</p>
                  <p className="text-xs text-mute">{entry.look}</p>
                  <p className="mt-1 text-sm leading-relaxed text-mute">{entry.note}</p>
                </article>
              ))}
            </section>
            <article className="rounded-card border border-line bg-panel p-3">
              <p className="font-display text-lg">Elements</p>
              {ELEMENT_CHART.map((row) => (
                <p key={row.from} className="text-sm text-mute">
                  {row.from} beats {row.beats}. Advantage is heavier. Disadvantage is lighter.
                </p>
              ))}
            </article>
          </div>
        )}
      </div>
    </PanelShell>
  );
}


/**
 * Bonds (Relationships) panel (task 38) on the shared shell: one column on phone
 * portrait, two on desktop / phone landscape. Rank, affinity, arc and design sheet.
 */
function BondsPanel() {
  const save = useGame((s) => s.save);
  const close = useGame((s) => s.closePanels);
  const [sheetId, setSheetId] = useState<string | null>(null);
  const [sheetFull, setSheetFull] = useState<string | null>(null);
  useEffect(() => {
    if (!sheetFull) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopImmediatePropagation();
      setSheetFull(null);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [sheetFull]);
  return (
    <PanelShell wide eyebrow="Relationships" title="Bonds" onClose={close}>
      {sheetFull && (
        <div role="dialog" aria-modal="true" aria-label="Design sheet"
          className="fixed inset-0 z-50 flex cursor-zoom-out items-center justify-center bg-black/90 p-2"
          onClick={() => setSheetFull(null)}>
          <img src={assetUrl(`/art/sheets/${sheetFull}.png`)} alt="Design sheet, full screen"
            className="max-h-full max-w-full rounded-card object-contain" />
          <button type="button" className="absolute top-3 right-3 min-h-11 rounded-card bg-panel px-3 py-1 text-sm"
            onClick={() => setSheetFull(null)}>Close</button>
        </div>
      )}
      <ul className="grid gap-3 sm:grid-cols-2 landscape:grid-cols-2">
            {CAST.map((c) => {
              const arc = arcVoice(c.id, save);
              return (
                <li key={c.id} className="rounded-card border border-line bg-panel p-3">
                  <div className="flex gap-3">
                    <img
                      src={assetUrl(`/art/avatars/${c.id}.jpg`)}
                      alt=""
                      className="h-16 w-16 rounded-card object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-xl">{c.name}</p>
                      <p className="text-xs text-mute">
                        {c.sign} · {c.role} · {arc.stage} · rank {rankOf(save, c.id)}/10 ·{" "}
                        {bondLabel(save.affinity[c.id])}
                        {save.promises[c.id] ? ` · promised day ${save.promises[c.id]}` : ""}
                      </p>
                      <div className="mt-2">
                        <Bar
                          value={save.affinity[c.id] - AFFINITY_RANGE.min}
                          max={AFFINITY_RANGE.max - AFFINITY_RANGE.min}
                          tone="amber"
                        />
                      </div>
                    </div>
                  </div>
                  <AffinityBreakdown who={c.id} save={save} />
                  <p className="mt-2 text-sm">{arc.line}</p>
                  <p className="mt-1 text-xs text-mute">At the start: {c.line}</p>
                  <p className="text-xs text-mute">{phaseBlurb(c.id, save)}</p>
                  <p className="text-xs text-mute">{c.place}</p>
                  <button
                    type="button"
                    className="mt-2 text-xs text-amber"
                    onClick={() => setSheetId(sheetId === c.id ? null : c.id)}
                  >
                    {sheetId === c.id ? "Hide sheet" : "Design sheet"}
                  </button>
                  {sheetId === c.id && (
                    <button
                      type="button"
                      className="mt-2 block w-full cursor-zoom-in"
                      aria-label={`Open ${c.name} design sheet full screen`}
                      onClick={() => setSheetFull(c.id)}
                    >
                      <img
                        src={assetUrl(`/art/sheets/${c.id}.png`)}
                        alt={`${c.name} design sheet`}
                        className="w-full rounded-card"
                      />
                      <span className="mt-1 block text-xs text-mute">Tap to enlarge</span>
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
    </PanelShell>
  );
}

function CombatPanel() {
  const save = useGame((s) => s.save);
  const fight = useGame((s) => s.fight);
  const finish = useGame((s) => s.finishFight);
  const combat = save.combat;
  if (!combat) return null;
  const enemy = enemyById(combat.enemyId);
  const stats = sheet(save);
  const strike = Math.round(hitChance(stats.hit, enemy.spd) * 100);
  const focus = Math.round(hitChance(stats.hit + 1, enemy.spd) * 100);
  const done = combat.phase !== "player";
  const dreamFight = combat.enemyId.startsWith("dng:");
  const gate = soulGateStatus(combat, save.dreamRun?.kills ?? 0);
  const soulPct = Math.round(hitChance(stats.hit + stats.dream, enemy.spd) * 100);
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3">
      <section className="pointer-events-auto mx-auto max-w-2xl rounded-card border border-line bg-ink p-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-xs tracking-widest text-amber uppercase">Dream</p>
            <h2 className="font-display text-2xl">{enemy.name}</h2>
          </div>
          <p className="text-sm text-mute">
            HP {combat.php}/{combat.pmax} · DE {combat.pde}/{combat.pdemax} · DH {combat.pdh ?? 0}/
            {combat.pdhmax || stats.dhMax}
          </p>
        </div>
        <div className="mt-2">
          <Bar value={combat.ehp} max={combat.emax} tone="brick" />
        </div>
        <ul className="mt-3 flex max-h-28 flex-col gap-1 overflow-y-auto text-sm text-mute">
          {combat.log.map((line, i) => (
            <li key={`${i}-${line}`}>{line}</li>
          ))}
        </ul>
        {done ? (
          // Task 35: legacy Stand up / Crossroads end buttons retired; a settled
          // fight (old save) routes to Results. New fights route there directly.
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <Btn tone="solid" onClick={() => finish()}>Results</Btn>
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            <Btn onClick={() => fight("strike")}>Strike · {strike}%</Btn>
            <Btn disabled={combat.pde < 4} onClick={() => fight("focus")}>
              Focus · {focus}%
            </Btn>
            <Btn onClick={() => fight("guard")}>Guard</Btn>
            <Btn disabled={combat.pde < stats.weaveCost} onClick={() => fight("weave")}>
              Weave · {stats.weaveCost}
            </Btn>
            <Btn disabled={packCounts(save).stones <= 0} onClick={() => fight("stone")}>
              Stone · {packCounts(save).stones}
            </Btn>
            {dreamFight && (
              <Btn
                disabled={!gate.ready}
                tone={gate.ready ? "solid" : "ghost"}
                onClick={() => fight("soul")}
              >
                {gate.ready ? `${gate.label} · ${soulPct}%` : gate.label}
              </Btn>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

const ENDING_NAME: Record<string, string> = {
  TRUE: "TRUE",
  SIGMA: "SIGMA",
  LONER: "LONER",
  LOSER: "LOSER",
  PER_WOMAN: "Her ending",
};

/** What the ending selector (GDD §7.1, endings.ts) would pick if the year ended now, tier by tier. */
function EndingsPanel({ save }: { save: Save }) {
  const pick = selectEnding(save);
  const who = pick.woman ? CAST.find((c) => c.id === pick.woman)?.name : null;
  return (
    <div className="flex flex-col gap-2 text-sm">
      <p>
        If the year ended now: <span className="font-medium">{ENDING_NAME[pick.id]}</span>
        {who ? ` · ${who} (${pick.band})` : pick.id === "PER_WOMAN" ? " · nobody met yet" : ""}
        {pick.variant ? " · stays asleep" : ""}
      </p>
      <p className="text-xs text-mute">
        Priority {(pick.refused ? ENDINGS_CONFIG.priority.refuse : ENDINGS_CONFIG.priority.general).join(" > ")}. The
        first tier that qualifies plays.
      </p>
      <ul className="flex flex-col gap-1">
        {endingChecks(save).map((row) => (
          <li key={row.id} className="rounded-card border border-line bg-panel p-2 text-xs">
            <span className="font-medium">{ENDING_NAME[row.id]}</span> · {row.pass ? "qualifies" : "not yet"} ·{" "}
            <span className="text-mute">{row.why}</span>
            {row.reach && <span className="block text-amber">{row.reach}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

const signed = (n: number) => (n > 0 ? `+${fmtAffinity(n)}` : fmtAffinity(n));

/** Per-woman affinity breakdown on -500..+500 (GDD §7.1): value, band, next milestone, gates. */
function AffinityBreakdown({ who, save }: { who: CharacterId; save: Save }) {
  const b = breakdown(save, who);
  return (
    <div className="mt-2 rounded-card border border-line p-2 text-xs text-mute">
      <p>
        Affinity {signed(b.value)} / ±{AFFINITY_RANGE.max} · {b.band[0]!.toUpperCase()}
        {b.band.slice(1)} (Good ≥ +{BANDS.good}, Bad ≤ {BANDS.bad})
        {b.canonBonus ? ` · canon pick +${b.canonBonus}` : ""}
      </p>
      <p>
        {b.next ? `Next: ${b.next.label} at ${signed(b.next.at)} (${fmtAffinity(b.next.gap)} to go)` : "At the top."}
        {!b.trueInBuild
          ? ` · TRUE line +${TRUE_RULE.minAffinityAll}: not in this build yet`
          : b.toTrue > 0
            ? ` · TRUE line +${TRUE_RULE.minAffinityAll}: ${fmtAffinity(b.toTrue)} to go`
            : " · at the TRUE line"}
      </p>
      <ul className="mt-1">
        {b.gates.map((g) => (
          <li key={g.gate}>
            {GATE_LABEL[g.gate]} ≥ {signed(g.need)}
            {g.scene ? ` · scene ${g.scene}${g.title ? ` (${g.title})` : ""}` : ""} ·{" "}
            {g.inBuild ? (g.pass ? "passes now" : "short now") : "not in this build yet"}
          </li>
        ))}
      </ul>
    </div>
  );
}

function DreamBar() {
  const save = useGame((s) => s.save);
  const act = useGame((s) => s.gridAct);
  const equip = useGame((s) => s.equip);
  const [drawer, setDrawer] = useState<"pack" | "chart" | null>(null);
  const pack = drawer === "pack";
  const chart = drawer === "chart";
  const run = save.dreamRun;
  // rc5-bal7 (PF: the Pack stayed open over the log): any press (step, turn, action) closes the drawer.
  const pressNo = run?.pressNo ?? 0;
  useEffect(() => setDrawer(null), [pressNo]);
  // RG7: level-up notice is the store banner only; no duplicate dream-panel HP note.
  if (!run || save.scene !== "dungeon") return null;
  const stats = sheet(save);
  const threat = threatChip(run);
  const low = run.hp * 100 <= stats.hp * 40;
  const hot = run.dh * 100 >= stats.dhMax * 65;
  const gate = run.soulUsed
    ? "Soul Gate spent"
    : (run.kills ?? 0) < 3
      ? `Soul Gate · ${run.kills ?? 0}/3`
      : !low
        ? "Soul Gate · health too high"
        : !hot
          ? "Soul Gate · dream heat low"
          : "Soul Gate";
  const ready = gate === "Soul Gate";
  const food = bagQty(save, "food");
  const pool = Math.min(stats.de, run.de + 4);
  const ahead = aheadName(save, stats.range);
  return (
    <div data-hud="dream-panel" className="pointer-events-auto max-h-[42dvh] w-full max-w-xl overflow-y-auto rounded-card border border-line bg-ink/95 p-2 sm:max-h-[60vh] sm:p-3">
      <p className="text-xs text-mute">
        T {run.turnNo ?? 1} · HP {run.hp}/{stats.hp} · DE {run.de}/{stats.de} · DH {run.dh}/{stats.dhMax} · MV {run.moves}
        /{stats.mov}
      </p>
      <p className="text-xs text-mute">
        STR {stats.atk} · DEF {stats.def} · INT {stats.intAtk} · Willpower {stats.willpower} · HIT {stats.hit} ·
        SPD {stats.spd} · {stats.element}
      </p>
      {ahead && <p className="text-xs text-mute">In front · {ahead}</p>}
      {threat && (
        <p className="mt-1 text-xs text-red-300" data-testid="threat-chip">
          ⚠ {threat}
        </p>
      )}
      {run.log.length > 0 && (
        // Last three lines (rc4 PF pass 3): the enemy phase's fear lines ("It's already on you.", "Alex shakes
        // off the fear.") land just before the next turn's "Fear takes the action", so one line hid them.
        <div className="mt-1 text-xs text-mute">
          {/* rc5-bal5: the whole last press (player line first), not the last three lines of the buffer. */}
          {/* rc5-bal7: the last press's lines, cleared PRESS_LOG_PRESSES presses later (no stale "The floor is clear"). */}
          {(run.pressLog ? shownPressLog(run) : run.log.slice(-3)).map((line, i) => (
            <p key={`${run.log.length}-${i}`}>{line}</p>
          ))}
        </div>
      )}
      {chart && (
        <ul className="mb-2 max-h-[28vh] overflow-y-auto text-xs text-mute">
          {ELEMENT_CHART.map((row) => (
            <li key={row.from}>
              {row.from} beats {row.beats}.
            </li>
          ))}
        </ul>
      )}
      {pack && (
        <ul className="mb-2 flex max-h-[28vh] flex-col gap-2 overflow-y-auto">
          {(["weapon", "head", "chest", "arms", "legs", "feet"] as const).map((slot) => {
            const worn = save.gear?.[slot];
            const piece = worn ? gearById(worn) : undefined;
            return (
              <li key={slot} className="flex items-center justify-between gap-2 text-xs">
                <span className="text-mute">
                  {slot} · {piece?.name ?? "empty"}
                </span>
                {worn && <Btn onClick={() => equip(worn)}>Put away</Btn>}
              </li>
            );
          })}
          {packCounts(save).rows.map((row) => {
            const piece = gearById(row.id);
            return (
              <li key={row.id} className="flex items-center justify-between gap-2 text-xs">
                <span>
                  {bagName(row.id)} · {row.qty}
                </span>
                {piece && <Btn onClick={() => equip(row.id)}>Equip</Btn>}
              </li>
            );
          })}
          {/* rc5-bal5: waking stones and Dreamstones are counters on the save, not bag rows, so the Pack never
              listed them (PF: "Pack lists only food · 2"). */}
          <li className="flex items-center justify-between gap-2 text-xs">
            <span>Waking stone · {packCounts(save).stones}</span>
          </li>
          <li className="flex items-center justify-between gap-2 text-xs">
            <span>Dreamstone · {packCounts(save).dreamStones}</span>
          </li>
          {packCounts(save).rows.length === 0 && (
            <li className="text-xs text-mute">The pack is empty.</li>
          )}
        </ul>
      )}
      <div className="mt-2 flex flex-wrap gap-2">
        <Btn onClick={() => act("strike")}>Strike</Btn>
        <Btn disabled={pool < 4} onClick={() => act("focus")}>
          Focus
        </Btn>
        <Btn disabled={pool < stats.weaveCost} onClick={() => act("weave")}>
          Weave · {stats.weaveCost}
        </Btn>
        <Btn onClick={() => act("guard")}>Guard</Btn>
        <Btn disabled={pool < 2} onClick={() => act("reject")}>
          Reject
        </Btn>
        <Btn disabled={packCounts(save).stones <= 0} onClick={() => act("stone")}>
          Stone · {packCounts(save).stones}
        </Btn>
        <Btn disabled={!ready} tone={ready ? "solid" : "ghost"} onClick={() => act("soul")}>
          {gate}
        </Btn>
        <Btn disabled={food <= 0} onClick={() => act("food")}>
          Food · {food}
        </Btn>
        <Btn disabled={packCounts(save).dreamStones <= 0} onClick={() => act("dreamstone")}>
          Dreamstone DE · {packCounts(save).dreamStones}
        </Btn>
        <Btn onClick={() => act("end")}>End</Btn>
        <Btn tone={pack ? "solid" : "ghost"} onClick={() => setDrawer(pack ? null : "pack")}>
          Pack
        </Btn>
        <Btn tone={chart ? "solid" : "ghost"} onClick={() => setDrawer(chart ? null : "chart")}>
          Chart
        </Btn>
      </div>
    </div>
  );
}

/**
 * rc5-bal6 (PF): at the crossroads there was no HP / DE readout and no Pack, so a tester could not check the
 * defeat rules (bag halved, HP / DE full). A small read-only line plus a Pack toggle.
 */
function RestPack({ save }: { save: Save }) {
  const [open, setOpen] = useState(false);
  const s = sheet(save);
  const v = restVitals(save, { hp: s.hp, de: s.de });
  return (
    <span className="inline-flex flex-col items-start gap-1">
      <span className="text-xs text-mute" data-testid="rest-vitals">
        HP {v.hp}/{v.hpMax} · DE {v.de}/{v.deMax}
      </span>
      <Btn tone={open ? "solid" : "ghost"} onClick={() => setOpen(!open)}>
        Pack
      </Btn>
      {open && (
        <ul className="flex flex-col gap-1 text-xs" data-testid="rest-pack">
          {packCounts(save).rows.map((row) => (
            <li key={row.id}>
              {bagName(row.id)} · {row.qty}
            </li>
          ))}
          <li>Waking stone · {packCounts(save).stones}</li>
          <li>Dreamstone · {packCounts(save).dreamStones}</li>
          <li>
            {CURRENCY} · {save.dreamCoins ?? 0}
          </li>
        </ul>
      )}
    </span>
  );
}

/** Save/Load slot screen (tasks 16-18): empty / used / damaged, overwrite + delete confirms. */
function SaveLoadPanel({ kind, back }: { kind: "save" | "load"; back: () => void }) {
  const saveToSlot = useGame((s) => s.saveToSlot);
  const loadFromSlot = useGame((s) => s.loadFromSlot);
  const deleteSlot = useGame((s) => s.deleteSlot);
  const [slots, setSlots] = useState<SlotState[]>(() => listSlots());
  const [confirm, setConfirm] = useState<{ action: "overwrite" | "delete" | "load"; id: SlotId } | null>(null);
  const refresh = () => setSlots(listSlots());
  const act = (slot: SlotState) => {
    if (kind === "save") {
      if (slot.id === "auto") return;
      if (slot.state === "used") setConfirm({ action: "overwrite", id: slot.id });
      else if (saveToSlot(slot.id)) refresh();
    } else if (slot.state === "used") {
      setConfirm({ action: "load", id: slot.id });
    }
  };
  return (
    <section className="flex w-full max-w-md flex-col gap-2 rounded-card border border-line bg-ink-2 p-4" role="dialog" aria-label={kind === "save" ? "Save game" : "Load game"}>
      <h2 className="font-display text-2xl">{kind === "save" ? "Save" : "Load"}</h2>
      {slots.map((slot) => (
        <div key={String(slot.id)} className="rounded-card border border-line bg-panel p-3">
          <p className="text-sm font-medium text-paper">{saveSlotLabel(slot.id)}</p>
          <p className="mt-0.5 text-xs text-mute">
            {slot.state === "empty" && "Empty"}
            {slot.state === "damaged" && "Damaged save — cannot be loaded. Saving over it or deleting it clears it."}
            {slot.state === "used" && slotHeader(slot.record)}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {kind === "save" && slot.id !== "auto" && (
              <Btn tone="solid" onClick={() => act(slot)}>{slot.state === "used" ? "Overwrite" : "Save here"}</Btn>
            )}
            {kind === "load" && (
              <Btn tone="solid" disabled={slot.state !== "used"} onClick={() => act(slot)}>Load</Btn>
            )}
            {slot.state !== "empty" && (
              <Btn tone="danger" onClick={() => setConfirm({ action: "delete", id: slot.id })}>Delete</Btn>
            )}
          </div>
        </div>
      ))}
      {confirm && (
        <div className="rounded-card border border-amber bg-panel p-3" role="alertdialog" aria-label="Confirm">
          <p className="text-sm text-paper">
            {confirm.action === "overwrite" && `Overwrite ${saveSlotLabel(confirm.id)}? The saved progress there will be replaced.`}
            {confirm.action === "delete" && `Delete ${saveSlotLabel(confirm.id)}? This cannot be undone.`}
            {confirm.action === "load" && `Load ${saveSlotLabel(confirm.id)}? Unsaved progress will be lost.`}
          </p>
          <div className="mt-2 flex gap-2">
            <Btn
              tone="danger"
              onClick={() => {
                if (confirm.action === "overwrite") saveToSlot(confirm.id);
                else if (confirm.action === "delete") deleteSlot(confirm.id);
                else loadFromSlot(confirm.id);
                setConfirm(null);
                refresh();
              }}
            >
              {confirm.action === "overwrite" ? "Overwrite" : confirm.action === "delete" ? "Delete" : "Load"}
            </Btn>
            <Btn onClick={() => setConfirm(null)}>Cancel</Btn>
          </div>
        </div>
      )}
      <Btn onClick={back}>Back</Btn>
    </section>
  );
}

/** Settings tabs (tasks 20-24): Accessibility / Gameplay / Controls / Audio, device-local. */
function SettingsPanel({ back }: { back: () => void }) {
  const settings = useGame((s) => s.settings);
  const setSettings = useGame((s) => s.setSettings);
  const [tab, setTab] = useState<"accessibility" | "gameplay" | "controls" | "audio">("accessibility");
  const [listening, setListening] = useState<BindAction | null>(null);
  useEffect(() => {
    if (!listening) return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === "Escape") { setListening(null); return; }
      // Ctrl/Meta/Alt chords and reserved keys never become binds (task 22).
      if (e.ctrlKey || e.metaKey || e.altKey || !isBindableCode(e.code)) return;
      const next = rebind(useGame.getState().settings, listening, e.code);
      setSettings({ controls: next.controls });
      setListening(null);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [listening, setSettings]);
  const toggle = (label: string, on: boolean, flip: () => void) => (
    <div className="flex items-center justify-between gap-3" key={label}>
      <p className="text-sm text-paper">{label}</p>
      <Btn tone={on ? "solid" : "ghost"} onClick={flip}>{on ? "On" : "Off"}</Btn>
    </div>
  );
  const bindName: Record<BindAction, string> = {
    map: "Map", journal: "Journal", phone: "Phone", bonds: "Bonds", interact: "Talk / interact", log: "Conversation log",
  };
  return (
    <section className="flex max-h-[88dvh] w-full max-w-md flex-col gap-3 overflow-y-auto rounded-card border border-line bg-ink-2 p-4" role="dialog" aria-label="Settings">
      <h2 className="font-display text-2xl">Settings</h2>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Settings tabs">
        {(["accessibility", "gameplay", "controls", "audio"] as const).map((t) => (
          <Btn key={t} tone={tab === t ? "solid" : "ghost"} onClick={() => setTab(t)}>
            {t[0]!.toUpperCase() + t.slice(1)}
          </Btn>
        ))}
      </div>
      {tab === "accessibility" && (
        <>
          <div>
            <p className="text-sm font-medium text-paper">Text size</p>
            <div className="mt-1 flex gap-2">
              {TEXT_SCALES.map((scale) => (
                <Btn key={scale} tone={settings.textScale === scale ? "solid" : "ghost"} onClick={() => setSettings({ textScale: scale })}>
                  {scale}%
                </Btn>
              ))}
            </div>
          </div>
          {toggle("Reduce motion", settings.reduceMotion, () => setSettings({ reduceMotion: !settings.reduceMotion }))}
          {toggle("High-distinction palette", settings.highDistinction, () => setSettings({ highDistinction: !settings.highDistinction }))}
        </>
      )}
      {tab === "gameplay" && (
        <>
          {toggle("Objective hints", settings.gameplay.objectiveHints, () => setSettings({ gameplay: { ...settings.gameplay, objectiveHints: !settings.gameplay.objectiveHints } }))}
          {toggle("Autosave (day + floor checkpoint)", settings.gameplay.autosave, () => setSettings({ gameplay: { ...settings.gameplay, autosave: !settings.gameplay.autosave } }))}
          {toggle("Confirm before quitting", settings.gameplay.confirmQuit, () => setSettings({ gameplay: { ...settings.gameplay, confirmQuit: !settings.gameplay.confirmQuit } }))}
          {toggle("Affinity toasts", settings.gameplay.showToasts, () => setSettings({ gameplay: { ...settings.gameplay, showToasts: !settings.gameplay.showToasts } }))}
        </>
      )}
      {tab === "controls" && (
        <>
          <p className="text-xs text-mute">Tap a key, then press the new one. Movement (WASD / arrows) and Esc stay fixed; Ctrl, Meta and Alt chords never open panels.</p>
          {BIND_ACTIONS.map((action) => (
            <div key={action} className="flex items-center justify-between gap-3">
              <p className="text-sm text-paper">{bindName[action]}</p>
              <Btn tone={listening === action ? "solid" : "ghost"} onClick={() => setListening(listening === action ? null : action)}>
                {listening === action ? "Press a key…" : bindLabel(settings.controls.binds[action])}
              </Btn>
            </div>
          ))}
          {toggle("Joystick on the right", settings.controls.joystickSide === "right", () =>
            setSettings({ controls: { ...settings.controls, joystickSide: settings.controls.joystickSide === "right" ? "left" : "right" } }))}
          <Btn onClick={() => setSettings({ controls: { binds: { ...DEFAULT_BINDS }, joystickSide: "left" } })}>Reset controls</Btn>
        </>
      )}
      {tab === "audio" && (
        <>
          {(["master", "music", "sfx"] as const).map((ch) => (
            <label key={ch} className="block text-sm text-paper">
              <span className="flex justify-between">
                <span>{ch[0]!.toUpperCase() + ch.slice(1)}</span>
                <span className="text-mute">{settings.audio[ch]}</span>
              </span>
              <input
                type="range" min={0} max={100} step={5} value={settings.audio[ch]}
                aria-label={`${ch} volume`}
                className="mt-1 min-h-11 w-full accent-amber"
                onChange={(e) => setSettings({ audio: { ...settings.audio, [ch]: Number(e.target.value) } })}
              />
            </label>
          ))}
          {toggle("Mute", settings.audio.muted, () => setSettings({ audio: { ...settings.audio, muted: !settings.audio.muted } }))}
          <p className="text-xs text-mute">Mute silences everything without moving the sliders.</p>
        </>
      )}
      <Btn onClick={back}>Back</Btn>
    </section>
  );
}

/**
 * Results (tasks 29-34): frozen screen, owns input, Continue is the only exit.
 * RG7 B: one level-up block here + Journal point badge; C: none without a
 * level-up; D: Defeat shows Lost/Kept and never a level-up block.
 */
function ResultsPanel() {
  const results = useGame((s) => s.results);
  const close = useGame((s) => s.closeResults);
  const btnRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { btnRef.current?.focus(); }, []);
  if (!results) return null;
  const badge = results.levelUp ? journalBadge(results.levelUp.points) : null;
  return (
    <div className="pointer-events-auto absolute inset-0 z-30 flex items-end justify-center bg-ink/70 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:items-center" data-results={results.kind}>
      <section role="dialog" aria-modal="true" aria-label={results.title} className="flex max-h-[92dvh] w-full max-w-md flex-col gap-3 overflow-y-auto rounded-card border border-line bg-ink-2 p-5">
        <div>
          <p className="text-xs tracking-widest text-amber uppercase">{results.kind === "victory" ? "Victory" : "Defeat"}</p>
          <h2 className="mt-1 font-display text-3xl">{results.title}</h2>
          {results.subtitle && <p className="mt-1 text-sm leading-relaxed text-mute">{results.subtitle}</p>}
        </div>
        {results.rows.length > 0 && (
          <dl className="flex flex-col gap-1">
            {results.rows.map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-3 rounded-card border border-line bg-panel px-3 py-2 text-sm">
                <dt className="text-mute">{row.label}</dt>
                <dd className="font-medium text-paper">{row.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {results.levelUp && (
          <div className="rounded-card border border-amber bg-panel p-3" data-level-up>
            {levelUpLines(results.levelUp).map((line) => (
              <p key={line} className="text-sm font-medium text-paper">{line}</p>
            ))}
            {badge && <p className="mt-1 text-xs text-amber">Journal · {badge} to spend</p>}
          </div>
        )}
        {results.kind === "defeat" && (
          <>
            <div>
              <p className="text-sm font-medium text-paper">Lost</p>
              <ul className="mt-1 flex flex-col gap-1 text-sm text-mute">
                {results.lost.map((x) => <li key={x}>{x}</li>)}
              </ul>
            </div>
            <div>
              <p className="text-sm font-medium text-paper">Kept</p>
              <ul className="mt-1 flex flex-col gap-1 text-sm text-mute">
                {results.kept.map((x) => <li key={x}>{x}</li>)}
              </ul>
            </div>
            {results.log.length > 0 && (
              <div className="rounded-card border border-line bg-panel p-3">
                {results.log.map((line, i) => <p key={i} className="text-xs text-mute">{line}</p>)}
              </div>
            )}
          </>
        )}
        <button
          ref={btnRef} type="button" onClick={close}
          className="min-h-11 rounded-card bg-amber px-3 py-2 text-left text-sm font-medium text-ink"
        >
          {results.continueLabel}
        </button>
      </section>
    </div>
  );
}

function PausePanel() {
  const closePanels = useGame((s) => s.closePanels);
  const setMode = useGame((s) => s.setMode);
  const toTitle = useGame((s) => s.toTitle);
  const dirty = useGame((s) => s.dirtySinceSave);
  const confirmQuitSetting = useGame((s) => s.settings.gameplay.confirmQuit);
  const [view, setView] = useState<"menu" | "save" | "load" | "settings">("menu");
  const [confirmQuit, setConfirmQuit] = useState(false);
  return (
    <div className="pointer-events-auto absolute inset-0 grid place-items-center overflow-y-auto bg-ink/70 p-3">
      {view === "save" || view === "load" ? (
        <SaveLoadPanel kind={view} back={() => setView("menu")} />
      ) : view === "settings" ? (
        <SettingsPanel back={() => setView("menu")} />
      ) : (
        <section className="flex w-full max-w-xs flex-col gap-2 rounded-card border border-line bg-ink-2 p-4">
          <h2 className="font-display text-2xl">Paused</h2>
          <p className="text-xs text-mute">
            WASD or the left stick to walk. Drag the view, Q and R, or the right stick to orbit all the way
            around. E or Talk when a name shows. M map, J journal, P phone, B bonds. The bar under the clock is energy;
            each phase of the day spends some.
          </p>
          <Btn tone="solid" onClick={closePanels}>Resume</Btn>
          <Btn onClick={() => setView("save")}>Save</Btn>
          <Btn onClick={() => setView("load")}>Load</Btn>
          <Btn onClick={() => setMode("journal")}>Journal</Btn>
          <Btn onClick={() => setMode("bonds")}>Bonds</Btn>
          <Btn onClick={() => setView("settings")}>Settings</Btn>
          {confirmQuit ? (
            <div className="rounded-card border border-amber bg-panel p-3" role="alertdialog" aria-label="Quit to title">
              <p className="text-sm text-paper">Quit to title? Unsaved progress will be lost.</p>
              <div className="mt-2 flex gap-2">
                <Btn tone="danger" onClick={toTitle}>Quit to title</Btn>
                <Btn onClick={() => setConfirmQuit(false)}>Stay</Btn>
              </div>
            </div>
          ) : (
            <Btn onClick={() => (dirty && confirmQuitSetting ? setConfirmQuit(true) : toTitle())}>Quit to title</Btn>
          )}
        </section>
      )}
    </div>
  );
}

export function Overlay() {
  const mode = useGame((s) => s.mode);
  const logOpen = useGame((s) => s.logOpen);
  const save = useGame((s) => s.save);
  const banner = useGame((s) => s.banner);
  const clearBanner = useGame((s) => s.clearBanner);
  const setMode = useGame((s) => s.setMode);
  const passHour = useGame((s) => s.passHour);
  const openTalk = useGame((s) => s.openTalk);
  const leaveHall = useGame((s) => s.leaveHall);
  const settings = useGame((s) => s.settings);
  const [prompt, setPrompt] = useState<string | null>(null);
  const [hood, setHood] = useState("Bronzeville");
  const [here, setHere] = useState<Hood | null>(null);
  const [bed, setBed] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  useEffect(() => {
    applySettings(useGame.getState().settings);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      const st = useGame.getState();
      const next =
        st.mode === "play" ? (nearest(st.save.scene, st.save, sim.x, sim.z)?.label ?? null) : null;
      setPrompt((prev) => (prev === next ? prev : next));
      const at = st.save.scene === "city" ? hoodAt(sim.x, sim.z) : null;
      setHere((prev) => (prev?.id === at?.id ? prev : at));
      setBed(atBed(st.save.scene, sim.x, sim.z));
      const door = st.mode === "play" ? doorHint(st.save, sim.x, sim.z, sim.yaw + sim.orbit) : null;
      const line = door ? `Basement door · ${door.m} m ${door.arrow}` : null;
      setHint((prev) => (prev === line ? prev : line));
      const place =
        st.save.scene === "city"
          ? (at?.name ?? nearestWard(sim.x, sim.z).name)
          : st.save.scene === "dungeon" && st.save.dreamRun
            ? floorHeader(st.save.dreamRun, st.save)
            : st.save.scene === "train"
              ? trainStopName(st.save)
              : SCENE_LABEL[st.save.scene];
      setHood((prev) => (prev === place ? prev : place));
    }, 160);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    onInteract(() => {
      interactNearest();
    });
    // No E and no Esc behind the city loading screen (fix12 #3).
    const loadingGate = () => cityLoading() && useGame.getState().mode !== "title";
    blockInteract(loadingGate);
    const onKey = (e: KeyboardEvent) => {
      const st = useGame.getState();
      if (loadingGate()) return;
      if (e.code === "Escape") {
        escapeKey();
        return;
      }
      // Conversation Log: K opens during dialogue only (never Ctrl/Cmd/Alt+K). While open, the
      // modal's capture handler owns every key, including K/Esc to close.
      if (logKeyAction(e, st.logOpen, st.mode, st.settings.controls.binds.log) === "open") {
        e.preventDefault();
        st.openLog();
        return;
      }
      // Results owns input (task 29): Enter/Space continues, everything else waits.
      if (st.mode === "results") {
        if ((e.code === "Enter" || e.code === "Space") && !e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault();
          st.closeResults();
        }
        return;
      }
      if (st.mode !== "play") return;
      if (cityLoading()) return;
      // Panel binds (task 22): M opens the waking Map, L does not; Ctrl/Meta/Alt ignored.
      const panel = panelKeyAction(e, st.settings);
      if (panel) st.setMode(panel);
    };
    window.addEventListener("keydown", onKey);
    const wake = () => {
      if (document.hidden) return;
      unlockAudio();
    };
    document.addEventListener("visibilitychange", wake);
    return () => {
      onInteract(null);
      blockInteract(null);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", wake);
    };
  }, []);

  // Conversation Log controller: View opens/closes, B closes, A ignored while open.
  // Edge-detected polling; no other gamepad input exists in the build yet.
  useEffect(() => {
    let prev: boolean[] = [];
    const id = window.setInterval(() => {
      const pad = navigator.getGamepads?.().find((p) => p?.connected);
      if (!pad) {
        prev = [];
        return;
      }
      const st = useGame.getState();
      const logEl = st.logOpen ? document.getElementById("conversation-log-scroll") : null;
      pad.buttons.forEach((b, i) => {
        if (b.pressed && !prev[i]) {
          const action = logPadAction(i, st.logOpen, st.mode);
          if (action === "open") st.openLog();
          else if (action === "close") st.closeLog();
          else if (action === "up") logEl?.scrollBy({ top: -72 });
          else if (action === "down") logEl?.scrollBy({ top: 72 });
        }
      });
      // Right stick (axis 3) scrolls the open log continuously (task 10).
      if (logEl) {
        const dy = logStickScroll(pad.axes[3] ?? 0);
        if (dy) logEl.scrollBy({ top: dy });
      }
      prev = pad.buttons.map((b) => b.pressed);
    }, 80);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      for (const src of PRELOAD_ART) {
        const img = new Image();
        img.decoding = "async";
        img.src = src;
      }
    }, 1500);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!banner) return;
    const id = window.setTimeout(() => {
      if (useGame.getState().banner === banner) clearBanner();
    }, 5000);
    return () => window.clearTimeout(id);
  }, [banner, clearBanner]);

  const story = narration(save, here);
  // The arrival banner already names the place; don't repeat it above the action bar.
  const shownPrompt = prompt && banner && banner.startsWith(prompt) ? null : prompt;
  const unread =
    Boolean(save.flags.saw_computer) && THREADS.some((t) => pendingPhone(save, t.beats));
  const playing = mode === "play" || mode === "dialogue" || mode === "combat";
  const phaseBoth = sleepHour(save.slot, save.scene) && !isLate(save.slot);
  const rowSettling = useRowSettle(`${save.scene}|${sleepHour(save.slot, save.scene)}|${isLate(save.slot)}`);
  // Past the title, a city still loading gets the loading screen and no HUD (Visual Mastery a).
  const loadingCity = useCityLoading() && mode !== "title";

  if (loadingCity) {
    return (
      <div className="pointer-events-none absolute inset-0 z-10 text-paper">
        <LoadingScreen place={hood} />
      </div>
    );
  }

  return (
    <div className="pointer-events-none absolute inset-0 z-10 text-paper">
      {mode === "title" && <Title started={save.started} />}
      {playing && mode !== "dialogue" && mode !== "combat" && (
        <>
          <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2 pt-[max(0.5rem,env(safe-area-inset-top))] sm:p-3" data-hud="top">
            <div className="pointer-events-auto max-w-[10.5rem] rounded-card border border-line bg-ink/95 p-2 sm:max-w-[14rem] sm:p-3">
              <p className="font-display text-base leading-none sm:text-xl">
                {calendar(save.day).short}
                <span className="text-base text-mute"> · {slotLabel(save.slot)}</span>
              </p>
              <p className="hidden text-xs text-mute sm:block">
                {calendar(save.day).label} · {slotRange(save.slot)}
              </p>
              <p className="mt-1 text-xs text-mute">
                {hood}
                {save.drive && save.scene === "city"
                  ? ` · ${CAST.find((c) => c.id === save.drive)?.name ?? "she"} driving`
                  : ""}{" "}
                · ${save.money}
                {save.dreamCoins > 0 ? ` · ${CURRENCY} ${save.dreamCoins}` : ""}
                {packCounts(save).stones > 0 ? ` · stones ${packCounts(save).stones}` : ""}
                {packCounts(save).dreamStones > 0 ? ` · Dreamstones ${packCounts(save).dreamStones}` : ""}
              </p>
              <div className="mt-2" title="Energy. Each phase of the day spends some; sleep restores it.">
                <p className="mb-1 flex justify-between text-[10px] tracking-widest text-mute uppercase">
                  <span>Energy</span>
                  <span>{Math.round(save.energy)}/100</span>
                </p>
                <Bar value={save.energy} max={100} tone={save.energy < 20 ? "brick" : "amber"} />
              </div>
              {/* rc5-bal7: dream energy carried into the next run (chocolate fills this, not Energy).
                  rc5-bal8b: a bar under Energy (it was a text line only), so +5 shows as the bar moving. */}
              <div className="mt-2 hidden sm:block" title="Dream energy. Lily's chocolate, food and Dreamstones refill it; the dream spends it.">
                <p className="mb-1 flex justify-between text-[10px] tracking-widest text-mute uppercase" data-testid="carried-de">
                  <span>Dream energy</span>
                  <span>
                    {carriedDe(save).de}/{carriedDe(save).max}
                  </span>
                </p>
                <Bar value={carriedDe(save).de} max={carriedDe(save).max} tone="amber" />
              </div>
            </div>
            {/* rc5-bal9-minimap: the dungeon minimap rides in this column under the story card (card not re-indented, to keep the diff small). */}
            <div className="flex flex-col items-end gap-2">
            {settings.gameplay.objectiveHints && (
            <div className="pointer-events-auto max-w-[9.5rem] rounded-card border border-line bg-ink/95 p-2 sm:max-w-xs sm:p-3" data-hud="objective">
              <p className="text-xs leading-snug sm:text-sm">{story.line}</p>
              {story.sub && <p className="mt-1 hidden text-xs text-mute sm:block">{story.sub}</p>}
              {hint && <p className="mt-1 text-xs text-amber">{hint}</p>}
              {!isDreamScene(save.scene) && save.scene !== "dungeon" && (
                <p className="mt-1 hidden text-xs text-mute sm:block">{weatherLine(save.day, save.slot)}</p>
              )}
              {save.scene === "dungeon" && (
                <p className="mt-1 hidden text-xs text-mute sm:block">
                  Grid. W steps. A turns left. D turns right. Strike what is in front. No city exit.
                </p>
              )}
            </div>
            )}
            {save.scene === "dungeon" && <DungeonMinimap />}
            </div>
          </div>
          {banner && (
            <div className="absolute inset-x-0 top-24 flex justify-center px-3 sm:top-28">
              <button
                type="button"
                onClick={clearBanner}
                className="pointer-events-auto max-w-md rounded-card bg-amber px-3 py-2 text-sm text-ink"
              >
                {banner}
              </button>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:gap-3 sm:p-3" data-hud="bottom">
          {/* rc4-fix2: the dream panel gets its own full-width row above the sticks. Squeezed between the two
              touch sticks it was ~130px wide, grew past the top of the screen and slid under the top cards, so
              taps on Strike/Focus/Weave missed. */}
          {save.scene === "dungeon" && (
            <div className="pointer-events-none flex justify-center [&>*]:pointer-events-auto">
              <DreamBar />
            </div>
          )}
          <div className={`flex items-end justify-between gap-2 ${settings.controls.joystickSide === "right" ? "flex-row-reverse" : ""}`} data-joystick-side={settings.controls.joystickSide}>
            {/* rc5-bal9-minimap: on a phone the Map button rides above the move stick (in flow, never covered). */}
            {save.scene === "dungeon" ? (
              <div className="flex flex-col items-start gap-2 sm:contents">
                <MapButton />
                <Joystick />
              </div>
            ) : (
              <Joystick />
            )}
            <div className="pointer-events-none flex flex-1 flex-col items-stretch gap-3 sm:items-center [&>*]:pointer-events-auto">
              {shownPrompt && (
                <button
                  type="button"
                  onClick={() => interactNearest()}
                  className="rounded-card bg-amber px-3 py-2 text-center text-sm text-ink"
                >
                  {shownPrompt}
                </button>
              )}
              {!shownPrompt && sleepHour(save.slot, save.scene) && !bed && (
                <p className="pointer-events-none text-center text-xs text-mute">{SLEEP_HINT}</p>
              )}
              <div
                className="flex flex-nowrap justify-start gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:justify-center sm:overflow-visible" data-hud="actions"
                onClickCapture={(e) => {
                  if (rowSettling()) {
                    e.stopPropagation();
                    e.preventDefault();
                  }
                }}
              >
                <Btn onClick={() => interactNearest()}>Talk</Btn>
                <Btn onClick={() => setMode("phone")}>
                  <span className="relative inline-flex items-center gap-1">
                    <Phone className="size-4" /> <span className="hidden sm:inline">Phone</span>
                    {/* Mail badge pinned to the button's corner: takes no width, so the row neither shifts
                        when mail arrives (Oct 12 #9) nor carries an empty gap after Phone (fix11 #2). */}
                    <span
                      className={`pointer-events-none absolute -top-4 -right-3 rounded-full bg-amber px-1.5 text-[10px] leading-4 text-ink ${unread ? "" : "invisible"}`}
                    >
                      <span className={unread ? "" : "invisible"} aria-hidden={!unread}>new</span>
                    </span>
                  </span>
                </Btn>
                <Btn onClick={() => setMode("map")}>
                  <span className="inline-flex items-center gap-1">
                    <MapIcon className="size-4" /> <span className="hidden sm:inline">Map</span>
                  </span>
                </Btn>
                <Btn onClick={() => setMode("journal")}>
                  <span className="relative inline-flex items-center gap-1">
                    <BookOpen className="size-4" /> <span className="hidden sm:inline">Journal</span>
                    {journalBadge(sheet(save).points) && (
                      <span className="rounded-full bg-amber px-1.5 text-[10px] leading-4 text-ink">{journalBadge(sheet(save).points)}</span>
                    )}
                  </span>
                </Btn>
                <Btn onClick={() => setMode("bonds")}>
                  <span className="inline-flex items-center gap-1">
                    <User className="size-4" /> <span className="hidden sm:inline">Bonds</span>
                  </span>
                </Btn>
                {save.scene === "dungeon" && packCounts(save).dreamStones > 0 && (
                  <Btn tone="solid" disabled={exitBlocked(save)} onClick={leaveHall}>
                    {/* rc5-bal3: say why it is greyed (an enemy in reach has Alex "spotted"), not the tile he is on. */}
                    Dreamstone exit · {packCounts(save).dreamStones}
                    {exitBlocked(save) ? " · spotted" : ""}
                  </Btn>
                )}
                {/* Sleep and Next phase share one phase slot (fix11 #2). By day and at late only one of them
                    shows, so they are stacked in the same grid cell: the hidden one keeps the cell's width
                    (no re-flow between those phases) without leaving a hole in the row. At night both show
                    side by side; the row's click guard (useRowSettle) covers that re-flow. */}
                {save.scene !== "dungeon" && (
                  <span className={phaseBoth ? "inline-flex gap-2" : "inline-grid justify-items-center [&>*]:col-start-1 [&>*]:row-start-1"}>
                    {save.scene !== "crossroads" && save.scene !== "factory" && (
                      // Sleep is bed-only (GM ruling): at night off the bed it keeps its slot but is disabled.
                      <span title={sleepHour(save.slot, save.scene) && !bed ? SLEEP_HINT : undefined}>
                        <SlotBtn
                          show={sleepHour(save.slot, save.scene)}
                          tone="solid"
                          disabled={!bed}
                          onClick={() => openTalk("sleep_gate")}
                        >
                          <span className="inline-flex items-center gap-1">
                            <Moon className="size-4" /> <span className="hidden sm:inline">Sleep</span>
                            {!bed && <span className="sr-only">. {SLEEP_HINT}</span>}
                          </span>
                        </SlotBtn>
                      </span>
                    )}
                    <SlotBtn show={!isLate(save.slot)} onClick={passHour}>
                      <span className="inline-flex items-center gap-1">
                        <SunMedium className="size-4" /> <span className="hidden sm:inline">Next phase</span>
                      </span>
                    </SlotBtn>
                  </span>
                )}
                {save.scene === "crossroads" && <RestPack save={save} />}
                <Btn onClick={() => setMode("pause")}>Pause</Btn>
              </div>
            </div>
            {/* Right stick: bottom-right beside the bar, mirroring the move stick, so it never covers the
                NPC in the middle of the screen (fix11 #1). */}
            <LookStick />
          </div>
          </div>
        </>
      )}
      {mode === "popup" && (
        // Orbit is locked in dialogue (fix12 #1), so the look stick only returns for the popup: top-right
        // corner, clear of the speaker (centre) and the dialogue card (bottom).
        <div className="pointer-events-none absolute top-3 right-3 z-30">
          <LookStick />
        </div>
      )}
      {mode === "dialogue" && <Dialogue />}
      {mode === "popup" && <AffinityPopup />}
      {logOpen && <ConversationLog />}
      <ToastView />
      {mode === "combat" && <CombatPanel />}
      {mode === "phone" && <PhonePanel />}
      {mode === "map" && <MapPanel />}
      {mode === "journal" && <JournalPanel />}
      {mode === "bonds" && <BondsPanel />}
      {mode === "pause" && <PausePanel />}
      {mode === "results" && <ResultsPanel />}
    </div>
  );
}
