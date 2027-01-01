import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { BookOpen, Map as MapIcon, Minus, Moon, Phone, SunMedium, TrendingDown, TrendingUp, User } from "lucide-react";
import {
  CAST,
  STATS,
  THREADS,
  arcVoice,
  bondLabel,
  phaseBlurb,
  phaseLine,
  resolveLine,
  PRE81_WHEEL_LINES,
  weatherLine,
} from "./content";
import { calendar } from "./calendar";
import { POPUP_DELTA, TOAST_MS, WHEEL, name as personName, specScene, type FlavorId } from "./dialogue";
import { sceneLocParts } from "./story-loc.gen";
import { DungeonMinimap, LandscapeMinimapInset, MapButton, MinimapView } from "./minimap-view";
import { visibleFrom } from "./minimap";
import { DUNGEON_BLURB, HALL_NAME, aheadName, dreamEnemy, exitBlocked, floorOf, foeInFront, threatChip, floorHeader, hallLock, restVitals, shownPressLog, stairsHint, whereFrom } from "./dungeon";
import { CURRENCY, ELEMENT_CHART, ENEMY_BOOK, bagName, bagQty, bookFor, elementMod, gearById, packCounts } from "./dream";
import { nearestWard, wardById } from "./city";
import { blockInteract, look, onInteract, sim, stick } from "./input";
import { isContextLost, useContextLost } from "./context-loss";
import { useTouchSticks } from "./touch";
import { webglSupported } from "./perf";
import {
  beatReady,
  checkStat,
  doorHint,
  enemyById,
  hitChance,
  isLate,
  nearest,
  objective,
  actTitle,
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
  hoodsIn,
  isDreamScene,
  type DistrictId,
  type Hood,
} from "./neighborhoods";
import { GATE_LABEL, breakdown, fmtAffinity, scaleDelta } from "./affinity";
import { AFFINITY_RANGE, BANDS, ENDINGS_CONFIG, TRUE_RULE } from "./endings.data";
import { endingCatalog, endingChecks, selectEnding } from "./endings";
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
import { canGiveGift, giftsFor } from "./gifts";
import { padBackAction, padNavAction, padScopeSelector, pressedEdges, focusNextIndex } from "./gamepad-nav";
import { uiTransitionMs } from "./reduce-motion";
import { listSlots, listSlotsWithBackup, newestSlot, continueTarget, slotHeader, saveSlotLabel, slotActions, downloadSaveExport, parseSaveExport, importSaveExport, legacySaveRecord, isBackupSlot, isAutoSlot, type SlotId, type SlotState } from "./save-slots";
import { PANEL_TABS, confirmDialogOpen, panelTabKey, signedAffinity, bondPct, BOND_TICKS, bondUnlocks, nextBondGate, bondHistory, type PanelTabId } from "./bonds";
import { journalEntries } from "./journal-notes";
import { paginatePostWheel, pagerNext, pagerPrev, pagerState } from "./post-wheel";
import { activeStoryScene, compassTo, interiorStoryPointer } from "./logic";
import { activeSceneMapPin } from "./city-map";
import { cityMapPoint, districtLock, districtMapPoint, districtPins, hoodStreets, isFogged, minimapPoint, recordWalkedCollector, sideAnchor, travelOptions, withWalked, youAreHereSidePoint, zoomBack, type MapZoom } from "./city-map";
import { gridMenu, weaveRows, itemRows, itemActionId, GRID_REGIONS, alexStatusPips, bestNet, damagePreview, enrageLine, enemyPhaseBanner, enemyPhaseInputLocked, foeCards, foeStatusPips, offScreenChip, phaseStepMs, phaseSummary, pipText, reflectApplies, reflectChip, splitPips, turnOrder, weavingReadout } from "./grid-ui";
import type { GridAct } from "./dungeon";
import { BIND_ACTIONS, DEFAULT_BINDS, TEXT_SCALES, applySettings, bindLabel, isBindableCode, panelKeyAction, rebind, scaledPt, type BindAction } from "./settings";
import { journalBadge, levelUpLines } from "./results";
import { LOAD_ERROR_GRACE_MS, LOAD_STALL_MS, cityLoading, loadPercent, loadStalled, useCityLoading, useLoadProgress } from "./loading";
import { PRELOAD_ART, escapeKey, interactNearest, trainStopName } from "./interact";
import { SLEEP_HINT, atBed, sleepHour } from "./sleep";
import type { CharacterId, Choice, DungeonId, Line, Save } from "./types";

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

/**
 * Gamepad B-back handlers (task 106): panels register here and the central pad
 * poll in Overlay runs them innermost-first (last mounted wins — a Save/Load
 * confirm cancels before Pause steps back to its menu). A handler returns true
 * when it took the press; otherwise padBackAction() is the mode fallback.
 */
const padBackHandlers: Array<() => boolean> = [];
function usePadBack(handler: () => boolean) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    const fn = () => ref.current();
    padBackHandlers.push(fn);
    return () => {
      const i = padBackHandlers.indexOf(fn);
      if (i >= 0) padBackHandlers.splice(i, 1);
    };
  }, []);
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

// Playtest-25: one hidden-tab signal for cue pacing/announcers.
function useTabHidden(): boolean {
  const [hidden, setHidden] = useState(() => typeof document !== "undefined" && document.hidden);
  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);
  return hidden;
}

function Btn({
  children,
  onClick,
  disabled,
  tone = "ghost",
  autoFocus,
  "aria-label": ariaLabel,
  "aria-pressed": ariaPressed,
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  tone?: "ghost" | "solid" | "danger";
  autoFocus?: boolean;
  "aria-label"?: string;
  "aria-pressed"?: boolean;
}) {
  const look =
    tone === "solid"
      ? "bg-amber text-ink"
      : tone === "danger"
        ? "bg-brick-hi text-ink"
        : "border border-line bg-panel text-paper";
  return (
    <button
      type="button"
      autoFocus={autoFocus}
      aria-label={ariaLabel}
      aria-pressed={ariaPressed}
      disabled={disabled}
      onClick={onClick}
      // Playtest-26: held Enter/Space auto-repeats click — dialogue
      // Continue/choices and phase Skip fired line after line from
      // one hold. Repeat keydowns never activate a Btn.
      onKeyDown={(e) => { if (e.repeat && (e.code === "Enter" || e.code === "Space")) e.preventDefault(); }}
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
  eyebrow, title, onClose, closeLabel = "Close", headerRight, wide = false, tab, padScope, children,
}: {
  eyebrow: string; title: string; onClose: () => void; closeLabel?: string;
  headerRight?: ReactNode; wide?: boolean; tab?: PanelTabId; padScope?: string; children: ReactNode;
}) {
  const setMode = useGame((s) => s.setMode);
  const reduceMotion = useGame((s) => s.settings.reduceMotion);
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    titleRef.current?.focus();
    return () => {
      // Playtest-24 focus fallback: prev may have unmounted,
      // disabled or inerted while the panel was open — focusing
      // it was a no-op stranding focus on <body>. Fall back to
      // the first live visible control outside the panel.
      const usable = (n: HTMLElement | null | undefined): n is HTMLElement =>
        !!n && n !== document.body && document.contains(n) && !n.closest("[inert]") &&
        !(n as HTMLButtonElement).disabled && n.getClientRects().length > 0 &&
        getComputedStyle(n).visibility !== "hidden";
      if (usable(prev)) prev.focus();
      else if (document.activeElement === document.body || !document.contains(document.activeElement)) {
        [...document.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]")]
          .find((n) => usable(n) && !n.closest("[data-panel-shell]"))?.focus();
      }
    };
  }, []);
  useEffect(() => {
    if (!tab) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Tab") {
        const els = sectionRef.current?.querySelectorAll<HTMLElement>("button:not(:disabled), [tabindex]");
        if (!els?.length) return;
        e.preventDefault();
        const list = [...els]; const i = list.indexOf(document.activeElement as HTMLElement);
        list[(i + (e.shiftKey ? list.length - 1 : 1)) % list.length]?.focus();
        return;
      }
      const confirmOpen = confirmDialogOpen(document); // Bug445: document-wide, same selector everywhere
      const next = panelTabKey(e.code, tab, e.ctrlKey || e.metaKey || e.altKey, confirmOpen);
      if (next && next !== tab) { e.preventDefault(); setMode(next); }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [tab, setMode]);
  return (
    <div className="safe-pad pointer-events-auto absolute inset-0 flex items-end justify-center bg-scrim sm:items-center" data-panel-shell>
      <section ref={sectionRef} data-pad-scope={padScope ?? tab}
        role="dialog" aria-modal="true" aria-labelledby="panel-title"
        style={{ animationDuration: `${uiTransitionMs("panel", reduceMotion)}ms` }}
        className={`ui-enter flex max-h-[94dvh] w-full flex-col rounded-card border border-line-strong bg-ink-2 ${wide ? "max-w-5xl" : "max-w-3xl"}`}
      >
        <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div className="min-w-0">
            <p className="text-sm tracking-widest text-amber uppercase">{eyebrow}</p>
            <h2 id="panel-title" ref={titleRef} tabIndex={-1} className="truncate font-display text-2xl">{title}</h2>
          </div>
          <div className="flex shrink-0 gap-2">
            {headerRight}
            <Btn onClick={onClose}>{closeLabel}</Btn>
          </div>
        </header>
        {tab && (
          <nav role="tablist" aria-label="Panels" className="flex gap-1 border-b border-line px-3 py-2">
            {PANEL_TABS.map((t) => (
              <button key={t.id} type="button" role="tab" aria-selected={t.id === tab}
                onClick={() => setMode(t.id)}
                className={`min-h-11 flex-1 rounded-chip px-2 text-sm ${t.id === tab ? "bg-amber font-medium text-ink" : "bg-panel text-paper"}`}>
                {t.label} <span className="text-sm opacity-70">{t.key}</span>
              </button>
            ))}
          </nav>
        )}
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
      className="hud-stick pointer-events-auto h-28 w-28 touch-none rounded-full border border-line bg-ink/80"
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
  // Playtest-11: no sticks in text mode — there is no 3D view to move
  // or orbit, and they crowded the HUD/action row on phones.
  if (!useTouchSticks() || !webglSupported()) return null;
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
  return useTouchSticks() && webglSupported() ? <LookPad /> : null;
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
  const titleAtMenu = useGame((s) => s.titleAtMenu);
  const titleCredits = useGame((s) => s.titleCredits);
  const [view, setView] = useState<"press" | "menu" | "new" | "load" | "settings" | "credits">(titleCredits ? "credits" : titleAtMenu ? "menu" : "press");
  const [slots, setSlots] = useState<SlotState[]>(() => listSlots());
  const [confirmSlot, setConfirmSlot] = useState<SlotState | null>(null);
  // Offline-shell install failures, surfaced on the title (playtest-7).
  const [swFailures, setSwFailures] = useState<string[]>(
    () => (window as unknown as { __wcdSwFailures?: string[] }).__wcdSwFailures ?? [],
  );
  useEffect(() => {
    const onFailures = (e: Event) => setSwFailures((e as CustomEvent<string[]>).detail ?? []);
    window.addEventListener("wcd-sw-failures", onFailures);
    return () => window.removeEventListener("wcd-sw-failures", onFailures);
  }, []);
  useEffect(() => { if (view !== "press") setSlots(listSlots()); }, [view]);
  // Task 27: Esc / gamepad B cancels the overwrite confirm (never starts the new game).
  useEffect(() => {
    if (!confirmSlot) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Escape") { e.preventDefault(); e.stopPropagation(); setConfirmSlot(null); }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [confirmSlot]);
  // B-back (task 106): cancel the overwrite confirm first, else step back to the menu.
  usePadBack(() => {
    if (confirmSlot) { setConfirmSlot(null); return true; }
    if (view !== "press" && view !== "menu") { setView("menu"); return true; }
    return false;
  });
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
  const hasSaves = slots.some((x) => x.state === "used");
  // Playtest-11: the summary names what Continue will actually load —
  // the stamped legacy mirror when it is newer than every slot.
  const target = continueTarget();
  const continueSummary = target?.kind === "slot"
    ? `${saveSlotLabel(target.slot.id)} · ${slotHeader(target.slot.record)}`
    : target?.kind === "legacy"
      ? `Last session · ${slotHeader(target.record)}`
      : started ? `Day ${save.day} · ${slotLabel(save.slot)}` : null;
  return (
    <div data-pad-scope="title" className="pointer-events-none absolute inset-0 flex flex-col items-start justify-end gap-2 overflow-y-auto p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:justify-center sm:p-8">
      <section className="pointer-events-auto max-h-[calc(100dvh-6.5rem)] w-full max-w-md shrink overflow-y-auto rounded-card border border-line bg-ink p-5 sm:max-h-[88dvh] sm:p-7">
        <p className="text-sm tracking-widest text-amber uppercase">{actTitle(save)}</p>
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
            <Btn tone="solid" disabled={!continueSummary} aria-label={continueSummary ? undefined : "Continue, no save to continue yet"} onClick={() => { unlockAudio(); continueGame(); }}>
              Continue{continueSummary ? <span className="block text-sm font-normal opacity-80">{continueSummary}</span> : <span className="block text-sm font-normal opacity-80">No save yet</span>}
            </Btn>
            <Btn onClick={() => (hasSaves ? setView("new") : newGame())}>New game</Btn>
            <Btn disabled={!hasSaves} onClick={() => setView("load")}>
              Load{!hasSaves ? <span className="block text-sm font-normal text-mute">No saves yet</span> : null}
            </Btn>
            <Btn onClick={() => setView("settings")}>Settings</Btn>
            <Btn onClick={() => setView("credits")}>Credits</Btn>
          </div>
        )}
        {view === "new" && (
          <div className="mt-5 flex flex-col gap-2">
            <p className="text-sm text-mute">New game in which slot?</p>
            {slots.map((slot) => (
              <div key={String(slot.id)} className="rounded-card border border-line bg-panel p-3">
                <p className="text-sm font-medium text-paper">{saveSlotLabel(slot.id)}</p>
                <p className="mt-0.5 text-sm text-mute">
                  {slot.state === "empty" && "Empty"}
                  {slot.state === "damaged" && "Damaged save"}
                  {slot.state === "used" && slotHeader(slot.record)}
                </p>
                {slot.id === "auto" ? (
                  <p className="mt-2 text-sm text-amber">Read-only. A new run replaces this autosave at its first checkpoint.</p>
                ) : (
                <div className="mt-2">
                  <Btn tone="solid" onClick={() => (slot.state === "empty" ? newGame(slot.id) : setConfirmSlot(slot))}>
                    {slot.state === "empty" ? "Start here" : "Replace…"}
                  </Btn>
                </div>)}
              </div>
            ))}
            {confirmSlot && (
              <div className="rounded-card border border-amber bg-panel p-3" role="alertdialog" aria-label="Confirm overwrite">
                <p className="text-sm text-paper">
                  Start a new game in {saveSlotLabel(confirmSlot.id)}?{" "}
                  {confirmSlot.state === "used" ? `The save in ${saveSlotLabel(confirmSlot.id)} (${slotHeader(confirmSlot.record)}) will be replaced by the new game. This cannot be undone.` : "The damaged save there will be replaced. This cannot be undone."}
                </p>
                <div className="mt-2 flex gap-2">
                  <Btn autoFocus onClick={() => setConfirmSlot(null)}>Cancel</Btn><Btn tone="danger" onClick={() => newGame(confirmSlot.id)}>Overwrite and start</Btn>
                </div>
              </div>
            )}
            <Btn onClick={() => (confirmSlot ? setConfirmSlot(null) : setView("menu"))}>Back</Btn>
          </div>
        )}
        {view === "load" && <div className="mt-5"><SaveLoadPanel kind="load" back={() => setView("menu")} /></div>}
        {view === "settings" && <div className="mt-5"><SettingsPanel back={() => setView("menu")} /></div>}
        {view === "credits" && (
          <div className="mt-5 flex flex-col gap-2 text-sm leading-relaxed text-mute">
            <h2 className="font-display text-2xl text-paper">Credits</h2>
            <p>Windy City Dreams — {actTitle(save)}.</p>
            <p>Story, design and direction: Gabriel Wright.</p>
            <p>Music: six district themes. City sound: 103 recordings of a city that never quite sleeps.</p>
            <p>Chicago blocks, L trains and Alex's Bronzeville block, compressed and fictionalized after the real city — a story map, not a survey. The fuller Bronzeville library set is still in staging and is not in this build.</p>
            <p>Built with Muse, in Chicago. Thanks for walking it with Alex.</p>
            <Btn onClick={() => setView("menu")}>Back</Btn>
          </div>
        )}
      </section>
      {/* Playtest-8/9: note + build tag sit in flow under the card (as
          absolutes they overlapped buttons), and the note is ONE short
          line — listing every missing path wrapped to 4+ lines and
          pushed the card off small screens. Full list stays in the
          aria-label / title for anyone who needs it. */}
      {swFailures.length > 0 && (
        <p
          className="pointer-events-auto w-full max-w-md shrink-0 truncate rounded-card border border-line bg-ink px-3 py-2 text-sm text-amber"
          role="status"
          title={`Did not cache: ${swFailures.join(", ")}`}
          aria-label={`Offline copy incomplete, ${swFailures.length} file${swFailures.length === 1 ? "" : "s"} did not cache: ${swFailures.join(", ")}. The game still plays online; reconnect and reload to retry.`}
        >
          Offline copy incomplete ({swFailures.length} missing) — reconnect + reload to retry.
        </p>
      )}
      <p className="self-end text-sm text-mute">build {BUILD_TAG}</p>
    </div>
  );
}

/**
 * Full-screen cover while the city's models load (loading.ts). Same card, type and colours as the
 * title card; opaque so the empty scene behind it never shows. Its only input is the stall fallback (fix12 #2).
 */
function LoadingScreen({ place }: { place: string }) {
  const loaded = useLoadProgress((s) => s.loaded);
  const total = useLoadProgress((s) => s.total);
  const errors = useLoadProgress((s) => s.errors);
  const pct = loadPercent(loaded, total);
  const toTitle = useGame((s) => s.toTitle);
  // Stall fallback (fix12 #2): a city GLB that hangs or fails used to keep this screen up forever.
  // The clock restarts whenever a piece arrives; after LOAD_STALL_MS with nothing, offer Retry and Title.
  const [since, setSince] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  const contextLost = useContextLost();
  // Playtest-23: the stall clock ran behind the context banner,
  // so Retry/Title (inert, unreachable) were already offered the
  // moment graphics returned, claiming a load stall that was
  // really the context loss. Restart the clock on loss/restore.
  useEffect(() => setSince(Date.now()), [loaded, total, contextLost]);
  // Playtest-24 stall timing: a hidden tab throttles timers and
  // loading, so returning to the tab instantly claimed a 25s
  // stall that was really the tab being away. Restart the clock
  // when the tab becomes visible again.
  useEffect(() => {
    const onVis = () => { if (!document.hidden) { setSince(Date.now()); setNow(Date.now()); } };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);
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
        <p className="text-sm tracking-widest text-amber uppercase">{place}</p>
        <h2 className="mt-2 font-display text-3xl leading-tight text-paper sm:text-4xl">
          The city is waking up
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-mute">
          Streets, the L and the crowd are still loading. Alex steps out as soon as they're in.
        </p>
        <div className="mt-5">
          <Bar value={pct} max={100} tone="amber" />
          <p className="mt-2 text-sm text-mute">
            {total > 0 ? `${pct}% · ${loaded} of ${total} pieces` : "Starting…"}
          </p>
        </div>
        {stalled && (
          <div className="mt-5" role="alert">
            <p className="text-sm text-mute">
              {errors > 0
                ? `Part of the city failed to load, and nothing new has arrived for ${Math.round(LOAD_ERROR_GRACE_MS / 1000)} seconds.`
                : `Nothing new has loaded for ${Math.round(LOAD_STALL_MS / 1000)} seconds.`}
              {" "}Retry reloads the page and restarts from your last save.
              {contextLost ? " Held while the 3D view recovers — the banner above has the exits." : ""}
            </p>
            <div className="mt-3 flex gap-2">
              <Btn tone="solid" aria-label="Retry by reloading the page. Reloading restarts from your last save." onClick={() => window.location.reload()}>
                Retry
              </Btn>
              <Btn onClick={toTitle}>Title</Btn>
            </div>
          </div>
        )}
        <p className="mt-2 text-right text-sm text-mute">build {BUILD_TAG}</p>
      </section>
    </div>
  );
}

/** Seven-flavor wheel (dialogue-wheel.md): all seven always pickable, scores hidden. Focus, then commit. */
function FlavorWheel({ scene, focus, setFocus }: { scene?: number; focus: FlavorId | null; setFocus: (f: FlavorId | null) => void }) {
  const parts = scene ? sceneLocParts(scene) : null;
  const pick = useGame((s) => s.pickFlavor);
  const choose = (id: FlavorId) => (focus === id ? pick(id) : setFocus(id));
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Playtest-26: a held digit focused a tone, then auto-repeat
      // committed it; held Enter/Space/E committed unseen. Arrows
      // may repeat (focus travel only).
      if (e.repeat && !e.code.startsWith("Arrow")) return;
      const n = Number(e.key);
      if (n >= 1 && n <= WHEEL.length) {
        const id = WHEEL[n - 1]!.id;
        if (focus === id) pick(id);
        else setFocus(id);
      } else if ((e.code === "Enter" || e.code === "Space" || e.code === "KeyE") && focus) {
        e.preventDefault();
        pick(focus);
      } else if (["ArrowRight","ArrowLeft","ArrowDown","ArrowUp"].includes(e.code)) {
        const i = focus ? WHEEL.findIndex((w) => w.id === focus) : -1;
        const step = e.code === "ArrowRight" || e.code === "ArrowDown" ? 1 : WHEEL.length - 1;
        setFocus(WHEEL[(i + step + (i < 0 ? 1 : 0)) % WHEEL.length]!.id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focus, pick, setFocus]);
  const focused = WHEEL.find((w) => w.id === focus);
  return (
    <div className="wheel-wrap mt-3 flex flex-col items-center gap-3">
      <div role="radiogroup" aria-label="Dialogue tone" className="tone-wheel relative h-56 w-56 sm:h-80 sm:w-80">
        {WHEEL.map((w, i) => {
          const a = (i / WHEEL.length) * Math.PI * 2;
          return (
            <button
              key={w.id}
              type="button"
              role="radio"
              aria-checked={focus === w.id}
              aria-label={`${w.label}, ${i + 1}${parts?.wheel[w.id] ? `: ${parts.wheel[w.id]}` : ""}`}
              onClick={() => choose(w.id)} onMouseEnter={() => setFocus(w.id)} onFocus={() => setFocus(w.id)}
              style={{ left: `${50 + Math.sin(a) * 40}%`, top: `${50 - Math.cos(a) * 40}%`, borderColor: `var(--color-flavor-${w.id})` }}
              className={`absolute min-h-14 min-w-20 -translate-x-1/2 -translate-y-1/2 rounded-card border-2 px-2 py-1 text-sm font-medium ${
                focus === w.id ? "scale-[1.08] bg-amber text-ink" : "bg-panel text-paper"
              }`}
            >
              <span className="mr-1 hidden sm:inline" aria-hidden>{i + 1}</span>
              <span aria-hidden>{["◎","☺","♥","♨","⚓","↪","✋"][i]} </span>{w.label}
            </button>
          );
        })}
        <p className="wheel-hub absolute inset-x-14 top-1/2 -translate-y-1/2 text-center text-sm text-mute-strong">
          {focused ? (parts?.wheel[focused.id] ?? focused.hint) : "Pick a tone"}
        </p>
      </div>
      <button type="button" disabled={!focus} aria-label={focused ? undefined : "Say it, pick a tone first"} onClick={() => focus && pick(focus)}
        className="say-it min-h-14 rounded-card bg-amber px-4 py-2 text-sm font-medium text-ink disabled:opacity-40">
        {focused ? `Say it · ${focused.label}` : "Say it"}
      </button>
    </div>
  );
}

/** Optional affinity pop-up (Dialogue spec §6). Leave needs a second press. Dismiss = no change. */
function AffinityPopup() {
  const popup = useGame((s) => s.popup);
  const choose = useGame((s) => s.popupChoose);
  const dismiss = useGame((s) => s.popupDismiss);
  const confirmLeave = useGame((s) => s.settings.gameplay.confirmLeave);
  const [focusIdx, setFocusIdx] = useState(0);
  useEffect(() => { setFocusIdx(0); }, [popup?.scene, popup?.ready]);
  // Gamepad (task 106, dialogue-wheel §6): the central pad poll navigates this
  // pop-up (d-pad focus, A clicks the focused option, B dismisses via
  // padBackAction) — no separate pollers here, so A/B can never double-fire.
  useEffect(() => {
    if (!popup?.ready) return;
    const onKey = (e: KeyboardEvent) => {
      // Playtest-26: held Enter/digit armed Leave, then auto-repeat
      // confirmed it — confirmLeave defeated by one hold.
      if (e.repeat && e.code !== "ArrowDown" && e.code !== "ArrowUp") return;
      if (e.code === "Escape") { e.preventDefault(); e.stopPropagation(); dismiss(); }
      else if (e.code === "ArrowDown" || e.code === "ArrowUp") {
        e.preventDefault();
        setFocusIdx((i) => (i + (e.code === "ArrowDown" ? 1 : popup.options.length - 1)) % popup.options.length);
      } else if (["Digit1","Digit2","Digit3"].includes(e.code)) {
        const o = popup.options[Number(e.code.slice(-1)) - 1]; if (o) choose(o);
      } else if (e.code === "Enter" || e.code === "Space") {
        const o = popup.options[focusIdx]; if (o) { e.preventDefault(); choose(o); }
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [popup, focusIdx, choose, dismiss]);
  if (!popup?.ready) return null;
  const who = personName(popup.target);
  const label = { stay: "Stay", help: "Help", leave: "Leave" } as const;
  const what = {
    stay: "Remain present and spend the scene time.",
    help: "Actively help with the task, problem, or need.",
    leave: "Go now.",
  } as const;
  return (
    <div className="safe-pad pointer-events-auto absolute inset-0 flex items-end justify-center bg-scrim sm:items-center" onClick={(e) => { if (e.target === e.currentTarget) dismiss(); }}>
      <section role="dialog" aria-label="Optional affinity choice" data-pad-scope="popup" className="affinity-card max-h-[94dvh] w-full max-w-xl overflow-y-auto rounded-card border border-amber bg-ink p-5 landscape:max-w-3xl">
        <div className="affinity-head flex items-start justify-between gap-3">
          <div>
            <p className="text-sm tracking-widest text-amber uppercase">Optional · not part of the tone wheel</p>
            <h2 className="mt-1 font-display text-2xl">{specScene(popup.scene)?.title.split(" — ")[1] ?? "Before you go"}</h2>
          </div>
          <LogButton />
        </div>
        <div role="radiogroup" aria-label="Stay, help, or leave" className="affinity-options mt-4 grid gap-2 landscape:grid-cols-3">
          {popup.options.map((o) => {
            // What the pick actually moves: v2 value, half before m (GDD §7.1(c1)); shown to one decimal.
            const d = scaleDelta(popup.target, o, POPUP_DELTA[o]);
            const shown = fmtAffinity(d);
            const armed = o === "leave" && popup.armed;
            const idx = popup.options.indexOf(o);
            return (
              <button key={o} type="button" role="radio" aria-checked={focusIdx === idx}
                onMouseEnter={() => setFocusIdx(idx)} onFocus={() => setFocusIdx(idx)} onClick={() => choose(o)}
                className={`min-h-16 rounded-card border-2 px-3 py-2 text-left text-sm font-medium landscape:min-h-14 ${o === "leave" ? "bg-brick-hi text-ink" : "bg-panel text-paper"} ${focusIdx === idx ? "border-amber" : "border-line-strong"}`}>
                <span aria-hidden>{o === "stay" ? "🪑 " : o === "help" ? "🛟 " : "🚪 "}</span>
                {armed || (o === "leave" && !confirmLeave)
                  ? `${label[o]} · ${what[o]} ${d > 0 ? "▲ +" : "▼ "}${shown} ${who}`
                  : o === "leave" ? `Leave · press again to confirm · ▼ ${shown} ${who}` : `${label[o]} · ${what[o]} ${d > 0 ? "▲ +" : "▼ "}${shown} ${who}`}
              </button>
            );
          })}
        </div>
        <div className="affinity-dismiss mt-3">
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
  const contextLost = useContextLost(); // playtest-21: countdown held blind
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(() => typeof document !== "undefined" && document.hidden);
  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);
  const remaining = useRef(TOAST_MS);
  useEffect(() => { remaining.current = TOAST_MS; setPaused(false); }, [toast]);
  useEffect(() => {
    // Conversation Log open pauses dialogue (L1): the toast (and the pop-up it gates) waits.
    // Hover/focus pauses the countdown too (dialogue-wheel §8); remaining time is kept.
    if (!toast || !showToasts || logOpen || paused || contextLost || hidden) return; // playtest-25: toasts-off must not expire unseen
    const startedAt = performance.now();
    // Playtest-24: expiry fired unseen in a hidden tab (timer
    // throttling only delays it). Hold the full remainder.
    const t = window.setTimeout(() => {
      if (document.hidden) { remaining.current = TOAST_MS; return; }
      clear();
    }, remaining.current);
    return () => {
      window.clearTimeout(t);
      remaining.current = Math.max(0, remaining.current - (performance.now() - startedAt));
    };
  }, [toast, clear, logOpen, paused, contextLost, hidden, showToasts]);
  if (!toast || !showToasts) return null;
  const rim = toast.tone === "up" ? "border-good" : toast.tone === "down" ? "border-dashed border-brick-hi" : "border-line-strong";
  const Icon = toast.tone === "up" ? TrendingUp : toast.tone === "down" ? TrendingDown : Minus;
  return (
    <div className="safe-x absolute inset-x-0 top-[max(0.75rem,env(safe-area-inset-top))] z-40 flex justify-center">
      {/* Playtest-25: announcer remounts on return so a toast
          landing hidden/context-lost speaks then, once. */}
      {!hidden && !contextLost && <p key={`${toast.text}-${toast.sub}-announce`} role="status" aria-live="polite" className="sr-only">{toast.text} {toast.sub}</p>}
      <button type="button" onClick={clear}
        onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
        className={`pointer-events-auto rounded-card border-2 bg-ink px-4 py-2 text-left ${rim}`}>
        <span className="flex items-center gap-1.5 text-sm font-medium"><Icon className="size-4 shrink-0" aria-hidden />{toast.text}</span>
        <span className="block text-sm text-mute-strong">{toast.sub}</span>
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
      data-pad-skip
      aria-label="Open conversation log"
      className="min-h-11 min-w-11 shrink-0 rounded-card border border-line bg-panel px-3 py-2 text-sm font-medium text-paper"
    >
      Log
    </button>
  );
}

function LogRow({ entry, textScale }: { entry: LogEntry; textScale: number }) {
  const rowStyle = { fontSize: `${scaledPt(16, textScale as 100 | 115 | 130)}pt` };
  if (entry.kind === "choice") {
    return (
      <li className="rounded-card border border-line bg-panel px-3 py-2">
        <p className="leading-relaxed text-paper" style={rowStyle}>
          You chose · {entry.label}
          {entry.flavor && (
            <span className="ml-2 rounded-full border border-amber px-2 py-0.5 align-middle text-sm text-amber">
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
      <p className={`mt-0.5 leading-relaxed text-paper ${narration ? "italic" : ""}`} style={rowStyle}>
        {entry.text}
      </p>
    </li>
  );
}

/**
 * Conversation Log v0.2 modal (L1-L8): dialogue stays mounted behind it, so close returns the
 * exact line, wheel focus and pending pop-up. Enter transition runs through
 * uiTransitionMs("log", …) (task 107), so reduce-motion makes it instant.
 * Speaker names only, no portraits (L7).
 */
function ConversationLog() {
  const log = useGame((s) => s.log);
  const textScale = useGame((s) => s.settings.textScale);
  const reduceMotion = useGame((s) => s.settings.reduceMotion);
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
        style={{ animationDuration: `${uiTransitionMs("log", reduceMotion)}ms` }}
        className="ui-enter flex h-dvh w-full flex-col border border-line bg-ink pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] sm:h-[min(940px,calc(100dvh-2rem))] sm:w-[min(1200px,calc(100vw-2rem))] sm:rounded-card sm:pt-0 sm:pr-0 sm:pb-0 sm:pl-0"
      >
        <header className="flex items-center gap-3 border-b border-line px-4 py-3">
          <h2 className="font-display text-2xl text-paper">Conversation log</h2>
          <span className="rounded-full border border-amber px-2 py-0.5 text-sm text-amber">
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
            <p className="text-mute" style={{ fontSize: `${scaledPt(16, textScale)}pt` }}>Nothing has been said yet.</p>
          ) : (
            <ol className="flex flex-col gap-3">
              {log.map((entry, i) => {
                const header = sceneHeader(entry);
                const showHeader = header !== lastHeader;
                lastHeader = header;
                return (
                  <Fragment key={i}>
                    {showHeader && (
                      <li className="mt-2 text-sm tracking-widest text-mute uppercase first:mt-0">
                        {header}
                      </li>
                    )}
                    <LogRow entry={entry} textScale={textScale} />
                  </Fragment>
                );
              })}
            </ol>
          )}
        </div>
        <footer className="border-t border-line px-4 py-2 text-sm text-mute-strong">
          <p className="hidden sm:block">↑ ↓ Scroll · K Close · Esc Close</p>
          <p className="hidden sm:block">Newest line at the bottom · dialogue waits until you close the log</p>
          <p className="sm:hidden">Swipe or drag to scroll</p>
          <p className="sm:hidden">Newest at the bottom · dialogue waits until you close</p>
        </footer>
      </section>
    </div>
  );
}

/**
 * Pre-321 A13: post-wheel text paginated line-by-line (sentence pages,
 * post-wheel.ts) instead of one scrollable paragraph. Prev/Next page
 * through the exact canon text; Continue appears only on the last page
 * and advances dialogue. Keyboard: Right/PageDown/Enter/Space next,
 * Left/PageUp prev. Gamepad: d-pad focuses Prev/Next, A confirms
 * (central pad nav, dialogue scope). Speaker stays in the card header.
 */
function PostWheelText({ text, textScale, onDone }: { text: string; textScale: number; onDone: () => void }) {
  const tabHidden = useTabHidden(); // playtest-25
  const contextLost = useContextLost();
  const pages = paginatePostWheel(text);
  const [page, setPage] = useState(0);
  const logOpen = useGame((s) => s.logOpen);
  useEffect(() => { setPage(0); }, [text]);
  const state = pagerState(page, pages.length);
  const next = () => { if (state.isLast) onDone(); else setPage(pagerNext(page, pages.length)); };
  const prev = () => setPage(pagerPrev(page, pages.length));
  useEffect(() => {
    if (logOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return; // Playtest-26: held arrow paged through the text unseen
      if (e.code === "ArrowRight" || e.code === "PageDown") { e.preventDefault(); next(); }
      else if (e.code === "ArrowLeft" || e.code === "PageUp") { e.preventDefault(); prev(); }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  });
  return (
    <div>
      <p
        key={`${state.page}-${tabHidden}-${contextLost}`}
        aria-live="polite"
        aria-label={`Story text, page ${state.page + 1} of ${state.pages}`}
        className="mt-1 leading-relaxed text-paper"
        style={{ fontSize: `${scaledPt(12, textScale as 100 | 115 | 130)}pt` }}
      >
        {pages[state.page]}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Btn disabled={state.isFirst} aria-label={state.isFirst ? "Prev, already on the first page" : undefined} onClick={prev}>← Prev</Btn>
        <span className="text-sm text-mute-strong" aria-hidden>{state.page + 1} / {state.pages}</span>
        <Btn tone="solid" autoFocus onClick={next}>{state.isLast ? "Continue" : "Next →"}</Btn>
      </div>
    </div>
  );
}

function Dialogue() {
  const tabHidden = useTabHidden(); // playtest-25: line re-announces on return
  const contextLost = useContextLost();
  const textScale = useGame((s) => s.settings.textScale);
  const reduceMotion = useGame((s) => s.settings.reduceMotion);
  const node = useGame((s) => s.node);
  const save = useGame((s) => s.save);
  const pick = useGame((s) => s.pickChoice);
  const advance = useGame((s) => s.advanceLine);
  const postWheel = useGame((s) => s.postWheel);
  const popup = useGame((s) => s.popup);
  const [wheelFocus, setWheelFocus] = useState<FlavorId | null>(null);
  useEffect(() => { setWheelFocus(null); }, [node]);
  // B-back in dialogue unfocuses the wheel (dialogue-wheel §4); it never cancels the choice.
  usePadBack(() => {
    setWheelFocus(null);
    (document.activeElement as HTMLElement | null)?.blur?.();
    return true;
  });
  if (postWheel) return (
    <div className="safe-pad pointer-events-none absolute inset-x-0 bottom-0">
      <section data-pad-scope="dialogue" style={{ animationDuration: `${uiTransitionMs("dialogue", reduceMotion)}ms` }} className="ui-enter pointer-events-auto mx-auto max-h-[92dvh] max-w-2xl overflow-y-auto rounded-card border border-line bg-ink p-4">
        <div className="flex items-start justify-between gap-3">
          <p className="font-display text-lg text-amber">{postWheel.speaker}</p>
          <LogButton />
        </div>
        <PostWheelText text={postWheel.text} textScale={textScale} onDone={advance} />
      </section>
    </div>
  );
  if (!node) return null;
  const line = resolveLine(node, save);
  if (!line) return null;
  const choices = shownChoices(line, save);
  // Task 108: scenes 18/26 show scene text, then the Help/Leave pop-up, then the wheel.
  const preWheelPending = Boolean(popup?.preWheel && !popup.ready);
  const parts = line.wheel ? sceneLocParts(line.wheel.scene) : null;
  const focusedFlavor = WHEEL.find((w) => w.id === wheelFocus);
  return (
    <div className="safe-pad pointer-events-none absolute inset-x-0 bottom-0">
      <section data-pad-scope="dialogue" style={{ animationDuration: `${uiTransitionMs("dialogue", reduceMotion)}ms` }} className={`dialogue-card ui-enter pointer-events-auto mx-auto max-h-[92dvh] max-w-2xl overflow-y-auto rounded-card border border-line bg-ink p-4 ${line.wheel ? "has-wheel" : ""}`}>
        <div className="dialogue-main">
          <div className="flex items-start justify-between gap-3">
            <p className="font-display text-lg text-amber">{line.speaker}</p>
            <LogButton />
          </div>
          <p key={`${node}-${tabHidden}-${contextLost}`} aria-live="polite" className="mt-1 leading-relaxed text-paper" style={{ fontSize: `${scaledPt(12, textScale)}pt` }}><span className="sr-only">{line.speaker}: </span>{line.text}</p>
          {line.wheel && !preWheelPending && (
            <p className="wheel-preview mt-2 text-sm text-mute-strong" aria-live="polite">
              {focusedFlavor ? (parts?.wheel[focusedFlavor.id] ?? PRE81_WHEEL_LINES[node]?.[focusedFlavor.id as keyof typeof PRE81_WHEEL_LINES[string]] ?? focusedFlavor.hint) : "Pick a tone"}
            </p>
          )}
        </div>
        {preWheelPending ? (
          <div className="mt-3"><Btn onClick={advance}>Continue</Btn></div>
        ) : line.wheel ? (
          <FlavorWheel scene={line.wheel.scene} focus={wheelFocus} setFocus={setWheelFocus} />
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
  const markPhoneRead = useGame((s) => s.markPhoneRead);
  const [who, setWho] = useState<string | null>(null);
  // B-back: thread returns to the list first, then the panel closes (task 106).
  usePadBack(() => { if (who) setWho(null); else close(); return true; });
  const thread = THREADS.find((t) => t.id === who);
  const person = CAST.find((c) => c.id === who);
  return (
    <PanelShell tab="phone" eyebrow="Flirt Frenzy" title={person ? person.name : "Messages"} onClose={() => (who ? setWho(null) : close())} closeLabel={who ? "Back" : "Close"}>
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
                      onClick={() => { markPhoneRead(c.id); setWho(c.id); }}
                      className="flex min-h-11 w-full items-center gap-3 rounded-card border border-line bg-panel p-2 text-left"
                    >
                      <img
                        src={assetUrl(`/art/avatars/${c.id}.jpg`)}
                        alt=""
                        className="h-12 w-12 rounded-card object-cover"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium">{c.name}</span>
                        <span className="block truncate text-sm text-mute">
                          {arc.stage} · {bondLabel(save.affinity[c.id])} ({save.affinity[c.id] >= 0 ? "+" : ""}{save.affinity[c.id]}){pending ? " · 1 unread" : ""} · {phaseBlurb(c.id, save)}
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
  // Playtest-10 (lint): hooks above the dungeon/dream early returns —
  // a scene change while the map stayed mounted changed the hook count.
  const [zoom, setZoom] = useState<MapZoom>(0);
  const [selected, setSelected] = useState<DistrictId>("south");
  const [hoodId, setHoodId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<{ hood: Hood; how: "walk"|"ride"|"bus"|"taxi"; label: string; cost: number } | null>(null);
  const picked = NINE.find((d) => d.id === selected)!;
  const lock = districtLock(selected, save);
  const back = () => { if (save.scene === "dungeon" || isDreamScene(save.scene)) close(); else if (confirm) setConfirm(null); else if (zoom > 0) setZoom(zoomBack(zoom)); else close(); };
  // B-back steps out one zoom / cancels travel confirm, same as Esc (task 106).
  usePadBack(() => { back(); return true; });
  useEffect(() => {
    if (save.scene === "dungeon" || isDreamScene(save.scene)) {
      const onKey = (e: KeyboardEvent) => {
        if (e.code === "Escape") { e.preventDefault(); e.stopPropagation(); close(); }
      };
      window.addEventListener("keydown", onKey, true);
      return () => window.removeEventListener("keydown", onKey, true);
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Escape") { e.preventDefault(); e.stopPropagation(); back(); }
      if (zoom === 0 && (e.code.startsWith("Arrow"))) {
        const i = NINE.findIndex((d) => d.id === selected);
        const step = e.code === "ArrowRight" || e.code === "ArrowDown" ? 1 : NINE.length - 1;
        setSelected(NINE[(i + step) % NINE.length]!.id);
      }
      if (e.code === "Enter" && zoom === 0 && !lock.locked && !(e.target instanceof HTMLElement && e.target.closest("button,input,select,textarea,a"))) { e.preventDefault(); setZoom(1); }
      if ((e.code === "Equal" || e.code === "NumpadAdd") && zoom < 2 && !lock.locked) setZoom((zoom + 1) as MapZoom);
      if ((e.code === "Minus" || e.code === "NumpadSubtract") && zoom > 0) setZoom(zoomBack(zoom));
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  });
  if (save.scene === "dungeon") {
    // rc5-bal3: the header was a fixed "No way out yet"; it now reads the run (stairs shut / open and where).
    const hint = stairsHint(save);
    return (
      <PanelShell eyebrow="Dream floor" title={hint?.title ?? "No way out yet"} onClose={close} padScope="map">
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
      <PanelShell eyebrow="Crossroads" title="Open halls" onClose={close} padScope="map">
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
                    <p className="mt-1 text-sm leading-relaxed text-mute">
                      {locked ?? DUNGEON_BLURB[id]}
                    </p>
                    <div className="mt-2">
                      <Btn
                        tone={locked ? "ghost" : "solid"}
                        disabled={Boolean(locked)}
                        aria-label={locked ? `${HALL_NAME[id]} closed. ${locked}` : undefined}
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
  const origin = save.scene === "city" ? { x: sim.x, z: sim.z } : save.scene === "bronzeville" ? (HOODS.find((h) => h.id === "south-0") ?? wardById(save.ward)) : wardById(save.ward);
  const hereHood = hoodAt(origin.x, origin.z);
  const hood = hoodsIn(selected).find((h) => h.id === hoodId) ?? hoodsIn(selected)[0]!;
  // GM323: active story scene pin (same resolver as objective/Journal).
  const storyPin = activeSceneMapPin(activeStoryScene(save));
  const travelBtns = (h: Hood) => (
    <div className="mt-2 flex flex-wrap gap-2">
      {travelOptions(save, h, origin).map((o) => (
        <Btn key={o.label} tone={o.how === "ride" ? "solid" : "ghost"} disabled={o.disabled}
          aria-label={o.disabled ? `${o.label}, needs $${o.cost}, you have $${save.money}` : undefined}
          onClick={() => setConfirm({ hood: h, how: o.how, label: o.label, cost: o.cost })}>{o.label}{o.disabled ? ` · need $${o.cost}` : ""}</Btn>
      ))}
    </div>
  );
  return (
    <PanelShell tab="map" wide eyebrow="L map" title={zoom === 0 ? "City map" : zoom === 1 ? `${picked.name} · ${picked.area}` : hood.name}
      onClose={close} headerRight={zoom > 0 ? <Btn onClick={back}>Back</Btn> : undefined}>
      <div className="flex flex-col gap-3">
        {zoom === 0 && (
          <div className="grid gap-3 lg:grid-cols-[1.5fr_1fr]">
            <div>
              <div className="relative h-[280px] overflow-hidden rounded-card border border-line-strong sm:h-96" role="group" aria-label="Nine sides map">
                <img src={assetUrl("/art/districts/city.jpg")} alt="Compressed Chicago, nine sides around the river bend" className="h-full w-full object-cover" />
                {NINE.map((d) => {
                  const dlock = districtLock(d.id, save);
                  const at = sideAnchor(d.id);
                  return (
                    <button key={d.id} type="button" aria-pressed={d.id === selected} data-side={d.id}
                      onClick={() => setSelected(d.id)} onDoubleClick={() => !dlock.locked && setZoom(1)}
                      className={`absolute min-h-11 -translate-x-1/2 -translate-y-1/2 rounded-chip border-2 px-2 py-1 text-sm ${d.id === selected ? "border-amber bg-amber font-medium text-ink" : "border-paper bg-ink/85 text-paper"}`}
                      style={{ left: `${at.left}%`, top: `${at.top}%` }}>
                      {d.name}{dlock.locked ? " 🔒 Locked" : ""}
                    </button>
                  );
                })}
                {(() => { const pt = hereHood ? youAreHereSidePoint(hereHood) : cityMapPoint(origin.x, origin.z); return (
                  <span data-testid="you-are-here" data-side={hereHood?.district} className="absolute -translate-x-1/2 translate-y-6 rounded-chip border border-amber bg-ink px-2 py-1 text-sm text-amber" style={{ left: `${pt.left}%`, top: `${pt.top}%` }}>▲ You{hereHood ? ` · ${hereHood.name}` : ""}</span>
                ); })()}
                {storyPin && (
                  <span data-testid="story-pin" data-hood={storyPin.hoodId} className="absolute -translate-x-1/2 -translate-y-10 rounded-chip border-2 border-amber bg-ink px-2 py-1 text-sm font-medium text-amber" style={{ left: `${storyPin.left}%`, top: `${storyPin.top}%` }}>{storyPin.label}</span>
                )}
              </div>
              <p className="mt-1 text-sm text-mute-strong">Arrows move · Enter opens · − / + zooms.</p>
              <ul className="mt-2 flex max-h-48 flex-col gap-1 overflow-y-auto sm:hidden">
                {NINE.map((d) => (
                  <li key={d.id}><Btn tone={d.id === selected ? "solid" : "ghost"} onClick={() => setSelected(d.id)}>{d.name} · {d.area}{districtLock(d.id, save).locked ? " · Locked" : ""}</Btn></li>
                ))}
              </ul>
            </div>
            <article className="rounded-card border border-line bg-panel p-3">
              <img src={assetUrl(picked.img)} alt="" className="h-36 w-full rounded-card object-cover" />
              <p className="mt-2 font-display text-2xl">{picked.name} · {picked.area}</p>
              <p className="mt-1 text-sm text-mute-strong">{picked.blurb}</p>
              <p className="mt-1 text-sm text-mute-strong">{picked.hours} {picked.ground}</p>
              <p className="mt-1 text-sm">Bus cheapest · L train mid-tier · Uber/taxi most · fares scale with distance · Every trip uses 1 time slot</p>
              <ul className="mt-2 flex flex-col gap-1 text-sm">
                {storyPin && <li className="font-medium text-amber">{storyPin.label}</li>}
                {districtPins(selected).map((pin) => <li key={pin.label}>{pin.icon} {pin.label}</li>)}
              </ul>
              {lock.locked ? (
                <p className="mt-3 rounded-chip border border-amber px-3 py-2 text-sm">🔒 Locked — {lock.reason}</p>
              ) : (
                <>
                  {travelBtns(hoodsIn(selected)[0]!)}
                  <div className="mt-2"><Btn tone="solid" onClick={() => setZoom(1)}>Open district</Btn></div>
                </>
              )}
            </article>
          </div>
        )}
        {zoom === 1 && (
          <div className="grid gap-3 lg:grid-cols-[1.5fr_1fr]">
            <div>
              <div className="relative h-[320px] overflow-hidden rounded-card border border-line-strong sm:h-96" role="group" aria-label={`${picked.name} district map`}>
                <img src={assetUrl(picked.img)} alt="" className="h-full w-full object-cover" />
                <div aria-hidden className="absolute inset-0 bg-ink/55" />
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
                  <polyline fill="none" stroke="#e2a04a" strokeWidth="1.2" strokeDasharray="3 2"
                    points={hoodsIn(selected).map((h) => { const pt = districtMapPoint(h); return `${pt.left},${pt.top}`; }).join(" ")} />
                </svg>
                {hoodsIn(selected).map((h, pinIdx) => {
                  const pt = districtMapPoint(h);
                  const fogged = isFogged(save, h.id);
                  return (
                    <button key={h.id} type="button" aria-pressed={h.id === hood.id}
                      aria-label={`${h.name}${fogged ? ", fogged" : ""}${h.who ? ", her block" : ""}`}
                      onClick={() => setHoodId(h.id)} onDoubleClick={() => { setHoodId(h.id); setZoom(2); }}
                      className={`absolute min-h-11 -translate-x-1/2 -translate-y-1/2 rounded-chip border-2 px-1.5 py-0.5 text-sm ${h.id === hood.id ? "border-amber bg-amber font-medium text-ink" : "border-paper bg-ink/85 text-paper"} ${fogged ? "bg-[repeating-linear-gradient(45deg,transparent,transparent_5px,rgba(243,234,220,0.25)_5px,rgba(243,234,220,0.25)_10px)]" : ""}`}
                      style={{ left: `${pt.left}%`, top: `${pt.top}%`, transform: `translate(-50%, calc(-50% + ${pinIdx % 2 ? 20 : -20}px))` }}>
                      {h.home ? "⌂ " : h.who ? "★ " : h.event ? "◆ " : "● "}{h.kind === "unique" || h.id === hood.id ? h.name : ""}
                    </button>
                  );
                })}
                {selected === "south" && (
                  <>
                    <span className="absolute rounded-chip bg-ink px-2 py-1 text-sm text-paper" style={{ left: "6%", top: "62%" }}>🚆 Sox-35th</span>
                    <span className="absolute rounded-chip bg-ink px-2 py-1 text-sm text-paper" style={{ left: "52%", top: "88%" }}>🚆 35th-Bronzeville-IIT</span>
                  </>
                )}
                {hereHood && hereHood.district === selected && (() => { const pt = districtMapPoint(hereHood); return (
                  <span data-testid="you-are-here-district" className="absolute -translate-x-1/2 translate-y-3 rounded-chip border border-amber bg-ink px-2 py-1 text-sm text-amber" style={{ left: `${pt.left}%`, top: `${pt.top}%` }}>▲ You · {hereHood.name}</span>
                ); })()}
              </div>
              <p className="mt-1 text-sm text-mute-strong">Collector dashed · fog hatch = walk it to clear · tap a neighborhood, double-tap to zoom.</p>
            </div>
            <article className="rounded-card border border-line bg-panel p-3">
              <p className="font-display text-2xl">{hood.name}</p>
              <p className="mt-1 text-sm text-mute-strong">{isFogged(save, hood.id) ? "Fog — walk its collector to clear." : hood.blurb}</p>
              <ul className="mt-2 flex max-h-56 flex-col gap-1 overflow-y-auto" aria-label="Neighborhoods">
                {hoodsIn(selected).filter((h) => h.kind === "unique").map((h) => (
                  <li key={h.id}>
                    <Btn tone={h.id === hood.id ? "solid" : "ghost"} onClick={() => setHoodId(h.id)}>
                      {h.name}{h.who ? " · ★ her block" : ""}{isFogged(save, h.id) ? " · fog" : ""}
                    </Btn>
                  </li>
                ))}
              </ul>
              {travelBtns(hood)}
              <div className="mt-2"><Btn tone="solid" onClick={() => setZoom(2)}>Open neighborhood</Btn></div>
            </article>
          </div>
        )}
        {zoom === 2 && (() => {
          const streets = hoodStreets(hood);
          const fogged = isFogged(save, hood.id);
          const alex = minimapPoint(origin.x, origin.z, hood, 36);
          return (
          <div className="grid gap-3 lg:grid-cols-[1.5fr_1fr]">
            <div className="relative h-[320px] overflow-hidden rounded-card border border-line-strong bg-ink-2 sm:h-96" role="group" aria-label={`${hood.name} neighborhood map`}>
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
                {[20, 40, 60, 80].map((n) => (
                  <g key={n} stroke="#5d6f86" strokeWidth="1.4">
                    <line x1={n} y1="0" x2={n} y2="100" /><line x1="0" y1={n} x2="100" y2={n} />
                  </g>
                ))}
                {streets.eastWest
                  ? <line x1="0" y1="50" x2="100" y2="50" stroke="#e2a04a" strokeWidth="3" />
                  : <line x1="50" y1="0" x2="50" y2="100" stroke="#e2a04a" strokeWidth="3" />}
                {hood.quest && <line x1="20" y1="80" x2="80" y2="20" stroke="#b8afa1" strokeWidth="1.2" strokeDasharray="3 3" />}
                {fogged && (
                  <g stroke="#9c9386" strokeWidth="0.7" opacity="0.55">
                    {Array.from({ length: 13 }, (_, i) => <line key={i} x1={i * 10 - 40} y1="100" x2={i * 10 + 40} y2="0" />)}
                  </g>
                )}
              </svg>
              <span className="absolute rounded-chip bg-ink px-2 py-1 text-sm text-amber" style={streets.eastWest ? { left: "4%", top: "44%" } : { left: "54%", top: "4%" }}>{streets.collector}</span>
              {streets.cross.map((name, i) => (
                <span key={name} className="absolute rounded-chip bg-ink/85 px-2 py-1 text-sm text-paper"
                  style={streets.eastWest ? { left: i === 0 ? "16%" : "68%", top: "8%" } : { left: "6%", top: i === 0 ? "16%" : "72%" }}>{name}</span>
              ))}
              <span className="absolute -translate-x-1/2 -translate-y-1/2 rounded-card border-2 border-amber bg-panel px-2 py-1 text-sm text-paper" style={{ left: "50%", top: "50%" }}>
                {hood.home ? "⌂ Parents' bungalow" : hood.who ? `★ ${hood.name} · her block` : hood.event ? `◆ ${hood.name} · event` : `● ${hood.name}`}
              </span>
              {hereHood?.id === hood.id && alex.visible && (
                <span data-testid="you-are-here-hood" className="absolute -translate-x-1/2 -translate-y-1/2 rounded-chip border border-amber bg-ink px-2 py-1 text-sm text-amber" style={{ left: `${alex.left}%`, top: `${alex.top}%` }}>▲ You</span>
              )}
              {fogged && <span className="absolute right-2 bottom-2 rounded-chip bg-ink px-2 py-1 text-sm text-paper">Fog — unexplored</span>}
            </div>
            <article className="rounded-card border border-line bg-panel p-4">
              <p className="font-display text-2xl">{hood.name}</p>
              <p className="mt-1 text-sm text-mute-strong">{hood.blurb}</p>
              <p className="mt-2 text-sm">{fogged ? "Fogged — streets clear after you walk the collector." : "Collector walked — streets clear."}</p>
              <ul className="mt-2 text-sm">
                <li>Collector: {streets.collector}</li>
                {streets.cross.map((name) => <li key={name}>Cross street: {name}</li>)}
                {districtPins(selected).filter((pin) => pin.hoodId === hood.id).map((pin) => <li key={pin.label}>{pin.icon} {pin.label}</li>)}
              </ul>
              {travelBtns(hood)}
            </article>
          </div>
          );
        })()}
        <footer className="text-sm text-mute-strong">⌂ house · ★ her block · ◆ event · ● place · 🚆 station · ▲ You</footer>
        {confirm && (
          <div role="alertdialog" aria-label="Travel confirm" className="rounded-card border border-amber bg-panel p-4">
            <p className="font-display text-xl">{confirm.hood.name}</p>
            <p className="mt-1 text-sm">{confirm.label}{confirm.cost ? ` · $${confirm.cost}` : ""} · Uses 1 time slot. Nothing moves until you confirm.</p>
            <div className="mt-3 flex gap-2">
              <Btn autoFocus onClick={() => setConfirm(null)}>Cancel</Btn>
              <Btn tone="solid" onClick={() => { const c = confirm; setConfirm(null); goHood(c.hood.id, c.how); }}>Confirm travel</Btn>
            </div>
          </div>
        )}
      </div>
    </PanelShell>
  );
}

/** Waking HUD minimap (task 45): north-up, one neighborhood, live Alex position, N pip, fog. */
function WakingMinimap({ hood, label, pos }: { hood: Hood | null; label: string; pos: { x: number; z: number } }) {
  const save = useGame((s) => s.save);
  const setMode = useGame((s) => s.setMode);
  if (save.scene !== "city" && save.scene !== "bronzeville") {
    // GM401: interior/basement pointer when the active trigger is here.
    const ip = interiorStoryPointer(save, pos);
    if (!ip) return null;
    return (
      <div role="status" data-testid="interior-story-pointer"
        aria-label={`Story scene ${ip.scene}, ${ip.title}, is ${ip.direction === "here" ? "here" : `${ip.direction}, ${ip.distance.toFixed(1)} metres away`}`}
        className="pointer-events-auto max-w-[12rem] rounded-card border border-amber bg-ink/95 px-3 py-2 text-sm text-paper">
        <span className="font-medium text-amber">★{ip.scene} {ip.direction}</span>
        <span className="block truncate">{ip.title}</span>
        <span className="block text-mute-strong">{ip.direction === "here" ? "Here" : `${ip.distance.toFixed(1)} m ${ip.direction}`}</span>
      </div>
    );
  }
  const centre = hood ?? { x: pos.x, z: pos.z };
  const place = hood?.name ?? label;
  const nearby = HOODS.filter((h) => minimapPoint(h.x, h.z, centre).visible);
  const alex = minimapPoint(pos.x, pos.z, centre);
  const streetOff = (v: number) => ((v % 18) + 18) % 18;
  // GM324: compass pointer to the active story trigger when it is in the
  // current location (same resolver as objective/map/Journal).
  const active = activeStoryScene(save);
  const pointer = active && active.playableScene === save.scene ? compassTo(pos, active) : null;
  const pointerPt = active && pointer ? minimapPoint(active.x, active.z, centre) : null;
  return (
    <button type="button" onClick={() => setMode("map")} aria-label={`Minimap, ${place}.${pointer && active ? ` Story scene ${active.scene} is ${pointer.label}.` : ""} Open city map`}
      className="hud-minimap pointer-events-auto relative h-28 w-28 shrink-0 overflow-hidden rounded-card border border-line-strong bg-ink/95 text-left sm:h-[200px] sm:w-[200px]">
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
        <rect width="100" height="100" fill="#1c2430" />
        {[0, 25, 50, 75, 100].map((n) => (
          <g key={n} stroke="#5d6f86" strokeWidth="1.6">
            <line x1={n - streetOff(pos.x)} y1="0" x2={n - streetOff(pos.x)} y2="100" />
            <line x1="0" y1={n - streetOff(pos.z)} x2="100" y2={n - streetOff(pos.z)} />
          </g>
        ))}
        {nearby.map((h) => {
          const pt = minimapPoint(h.x, h.z, centre);
          const fogged = isFogged(save, h.id);
          return (
            <g key={h.id} opacity={fogged ? 0.45 : 1}>
              <circle cx={pt.left} cy={pt.top} r={h.id === hood?.id ? 3.4 : 2.2} fill={fogged ? "#9c9386" : "#e2a04a"} stroke="#141820" />
              {fogged && <path d={`M${pt.left - 4} ${pt.top + 4} L${pt.left + 4} ${pt.top - 4}`} stroke="#9c9386" strokeWidth="1" />}
              {(h.home || h.who) && <text x={pt.left + 4} y={pt.top + 3} fontSize="7" fill="#f3eadc">{h.home ? "⌂" : "★"}</text>}
            </g>
          );
        })}
        {pointerPt && active && (
          <g data-testid="minimap-story-pointer">
            <circle cx={Math.max(4, Math.min(96, pointerPt.left))} cy={Math.max(4, Math.min(96, pointerPt.top))} r="4" fill="none" stroke="#e2a04a" strokeWidth="1.6" />
            <text x={Math.max(4, Math.min(88, pointerPt.left + 5))} y={Math.max(8, Math.min(96, pointerPt.top))} fontSize="8" fill="#e2a04a">★{active.scene}</text>
          </g>
        )}
        <path data-testid="minimap-alex" d={`M${alex.left} ${alex.top - 5} L${alex.left + 4} ${alex.top + 4} L${alex.left} ${alex.top + 1.6} L${alex.left - 4} ${alex.top + 4} Z`}
          fill="#e2a04a" stroke="#141820" strokeWidth="0.8" />
      </svg>
      <span className="absolute top-1 right-2 text-sm font-bold text-paper">N ↑</span>
      <span className="hud-minimap-label absolute bottom-1 left-1 max-w-[calc(100%-3.75rem)] rounded-chip bg-ink/85 px-1 text-sm leading-tight break-words text-paper">{place}{pointer && active ? ` · ★${active.scene} ${pointer.label}` : ""}</span>
      <span className="absolute right-1 bottom-1 rounded-chip bg-amber px-1 text-sm font-medium text-ink">Map ⤢</span>
    </button>
  );
}

function JournalPanel() {
  const save = useGame((s) => s.save);
  const close = useGame((s) => s.closePanels);
  const spend = useGame((s) => s.spend);
  const [tab, setTab] = useState<"notes" | "stats" | "book" | "endings" | "dream">("notes");
  const stats = sheet(save);
  const badge = journalBadge(stats.points);
  // Task 161: stored journal + reached Act II/home-gate scene notes (spoiler-safe).
  const entries = journalEntries(save);
  // GM325: current objective line — active scene canon title + number only.
  const activeScene = activeStoryScene(save);
  return (
    <PanelShell tab="journal" eyebrow="Notebook" title="What you kept" onClose={close}
      headerRight={badge ? <span className="rounded-full bg-amber px-2 py-1 text-sm font-medium text-ink">{badge} to spend</span> : undefined}>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          <Btn tone={tab === "notes" ? "solid" : "ghost"} aria-pressed={tab === "notes"} onClick={() => setTab("notes")}>
            Notes
          </Btn>
          <Btn tone={tab === "stats" ? "solid" : "ghost"} aria-pressed={tab === "stats"} onClick={() => setTab("stats")}>
            Stats{badge ? ` · ${badge}` : ""}
          </Btn>
          <Btn tone={tab === "book" ? "solid" : "ghost"} aria-pressed={tab === "book"} onClick={() => setTab("book")}>
            Enemy book
          </Btn>
          <Btn tone={tab === "endings" ? "solid" : "ghost"} aria-pressed={tab === "endings"} onClick={() => setTab("endings")}>
            Endings
          </Btn>
          <Btn tone={tab === "dream" ? "solid" : "ghost"} aria-pressed={tab === "dream"} onClick={() => setTab("dream")}>
            Dream log
          </Btn>
        </div>
        {tab === "endings" && <EndingsPanel save={save} />}
        {tab === "dream" && (
          <div className="flex flex-col gap-2">
            {(save.dreamRun?.log?.length ? save.dreamRun.log : []).map((line, i) => (
              <p key={i} className="rounded-card border border-line bg-panel p-3 text-sm text-mute-strong">{line}</p>
            ))}
            {!save.dreamRun?.log?.length && <p className="text-sm text-mute-strong">No dream log yet. Sleep, and the floor writes here.</p>}
            {entries.filter((j) => /dream|hall|factory|palace|labyrinth|nightmare/i.test(`${j.title} ${j.body}`)).map((j) => (
              <article key={j.id} className="rounded-card border border-line bg-panel p-3">
                <p className="font-display text-lg">{j.title}</p>
                <p className="mt-1 text-sm text-mute-strong">{j.body}</p>
              </article>
            ))}
          </div>
        )}
        {tab === "notes" && activeScene && (
          <p className="rounded-card border border-amber bg-panel p-3 text-sm" data-testid="journal-objective">
            <span className="font-medium text-amber">Current objective:</span> {activeScene.title} (Scene {activeScene.scene})
          </p>
        )}
        {tab === "notes" && entries.length === 0 && (
          <p className="text-sm text-mute">Nothing kept yet. The city writes the first page.</p>
        )}
        {tab === "notes" && (
          <ul className="flex flex-col gap-2">
            {entries.map((j) => (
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
            <p className="text-sm text-mute">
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
                  <p className="text-sm text-mute">{stat.hint}</p>
                </div>
                <Btn disabled={stats.points <= 0} tone="solid" aria-label={stats.points <= 0 ? `Plus ${stat.name}, no points to spend` : `Plus ${stat.name}`} onClick={() => spend(stat.id)}>
                  Plus{stats.points <= 0 ? " · no points" : ""}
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
                      <p className="text-sm text-mute">{entry.look}</p>
                      <p className="mt-1 text-sm text-mute">
                        HP {entry.hp} · DE {entry.de} · ATK {entry.atk} · DEF {entry.def} · INT{" "}
                        {entry.int} · RES {entry.res} · SPD {entry.spd} · HIT {entry.hit} · MOV{" "}
                        {entry.mov}
                      </p>
                      {entry.phases?.map((phase) => (
                        <p key={phase.name} className="text-sm text-mute">
                          {phase.name} · HP {phase.hp} · ATK {phase.atk} · DEF {phase.def} · INT{" "}
                          {phase.int} · RES {phase.res} · SPD {phase.spd} · HIT {phase.hit}
                        </p>
                      ))}
                      <p className="text-sm text-mute">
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
                  <p className="text-sm text-mute">{entry.look}</p>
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
  const giveGift = useGame((s) => s.giveGift);
  const romance = useGame((s) => s.settings.gameplay.romanceFraming);
  const [selected, setSelected] = useState<string>(CAST[0]!.id);
  const [pushed, setPushed] = useState(false);
  const c = CAST.find((x) => x.id === selected) ?? CAST[0]!;
  const value = save.affinity[c.id];
  const arc = arcVoice(c.id, save);
  const next = nextBondGate(value);
  const bar = (v: number) => (
    <div className="relative h-3 rounded-full bg-panel" aria-label={`Affinity ${signedAffinity(v)} of 500`}>
      <div className={`absolute top-0 h-full rounded-full ${v >= 0 ? "bg-good" : "bg-brick-hi"}`}
        style={v >= 0 ? { left: "50%", width: `${bondPct(v) - 50}%` } : { left: `${bondPct(v)}%`, width: `${50 - bondPct(v)}%` }} />
      {BOND_TICKS.map((t) => (
        <span key={t} className="absolute top-[-2px] h-4 w-px bg-paper" style={{ left: `${bondPct(t)}%` }} title={String(t)} />
      ))}
      <span className="absolute top-[-3px] h-[18px] w-[3px] rounded bg-amber" style={{ left: `calc(${bondPct(v)}% - 1px)` }} />
    </div>
  );
  const detail = (
    <article className="rounded-card border border-line bg-panel p-4">
      {pushed && <div className="mb-2 sm:hidden"><Btn onClick={() => setPushed(false)}>Back</Btn></div>}
      <div className="flex gap-3">
        <img src={assetUrl(`/art/avatars/${c.id}.jpg`)} alt="" className="h-24 w-24 rounded-card object-cover" />
        <div>
          <p className="font-display text-2xl">{c.name}</p>
          <p className="text-sm text-mute-strong">{c.sign} · {c.role} · {arc.stage}</p>
          <p className="tabular mt-1 text-xl font-medium">{signedAffinity(value)}</p>
          <p className="text-sm text-mute-strong">{c.place}</p>
        </div>
      </div>
      <div className="mt-3">{bar(value)}</div>
      <p className="mt-1 flex justify-between text-sm text-mute-strong"><span>−150 Bad</span><span>0</span><span>+20</span><span>+40</span><span>+290</span></p>
      {next && <p className="mt-2 text-sm">{next.toGo} to go · {signedAffinity(next.at)} opens {next.label.toLowerCase()}</p>}
      <ul className="mt-3 flex flex-col gap-1">
        {bondUnlocks(value).map((g) => (
          <li key={g.at} className="flex justify-between rounded-chip border border-line px-3 py-2 text-sm">
            <span>{g.unlocked ? "✓" : "🔒"} {g.label}</span><span className="tabular">{signedAffinity(g.at)}</span>
          </li>
        ))}
      </ul>
      <AffinityBreakdown who={c.id} save={save} />
      <p className="mt-3 text-sm font-medium">Give a gift · ${save.money} · +5 affinity · 1 per woman per 5 days</p>
      <ul className="mt-1 flex max-h-96 flex-col gap-1 overflow-y-auto" data-testid="bonds-gift-list">
        {giftsFor(c.id).map((g) => {
          const verdict = canGiveGift(save, c.id, g.id);
          return (
            <li key={g.id} className="flex items-center justify-between gap-2 rounded-chip border border-line px-3 py-2 text-sm">
              <span>{g.name}{g.likedBy.includes(c.id) ? " · a favorite" : ""}<span className="block text-mute-strong">{g.blurb}</span></span>
              <Btn onClick={() => giveGift(c.id, g.id)} disabled={!verdict.ok} aria-label={`Give ${g.name} to ${c.name} for $${g.price}${verdict.ok ? "" : `: ${verdict.reason}`}`}>
                ${g.price}
              </Btn>
            </li>
          );
        })}
      </ul>
      {(() => { const v = canGiveGift(save, c.id, giftsFor(c.id)[0]!.id);
        const note = v.ok ? `$${save.money} available · gifts $25–$150 · buttons above the balance stay disabled.` : v.reason;
        return <p className="mt-1 text-sm text-mute-strong" data-testid="bonds-gift-status">{note}</p>; })()}
      {romance && <p className="mt-2 text-sm">{arc.line}</p>}
      <p className="mt-2 text-sm font-medium">What happened</p>
      <ul className="mt-1 flex flex-col gap-1 text-sm text-mute-strong">
        {bondHistory(save, c.name).map((h, i) => <li key={i}>{h}</li>)}
        {bondHistory(save, c.name).length === 0 && <li>Nothing yet.</li>}
      </ul>
    </article>
  );
  return (
    <PanelShell tab="bonds" wide eyebrow="Relationships" title="Bonds" onClose={close}>
      <div className="grid gap-3 sm:grid-cols-[1fr_1.2fr] landscape:grid-cols-[1fr_1.2fr]">
        <ul className={`flex flex-col gap-2 ${pushed ? "hidden sm:flex" : ""}`}>
          {CAST.map((x) => (
            <li key={x.id}>
              <button type="button" aria-pressed={x.id === selected}
                onClick={() => { setSelected(x.id); setPushed(true); }}
                className={`min-h-11 w-full rounded-card border-2 p-3 text-left ${x.id === selected ? "border-amber bg-panel" : "border-line bg-panel"}`}>
                <span className="flex items-center justify-between gap-2">
                  <span className="font-medium">{x.name} <span className="text-sm text-mute-strong">{x.sign} · {x.role}</span></span>
                  <span className="tabular font-medium">{signedAffinity(save.affinity[x.id])}</span>
                </span>
                <span className="mt-2 block">{bar(save.affinity[x.id])}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className={pushed ? "" : "hidden sm:block"}>{detail}</div>
      </div>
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
            <p className="text-sm tracking-widest text-amber uppercase">Dream</p>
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
            <Btn disabled={combat.pde < 4} aria-label={combat.pde < 4 ? `Focus, needs 4 DE, you have ${combat.pde}` : undefined} onClick={() => fight("focus")}>
              Focus · {focus}%{combat.pde < 4 ? " · need 4 DE" : ""}
            </Btn>
            <Btn onClick={() => fight("guard")}>Guard</Btn>
            <Btn disabled={combat.pde < stats.weaveCost} aria-label={combat.pde < stats.weaveCost ? `Weave, needs ${stats.weaveCost} DE, you have ${combat.pde}` : undefined} onClick={() => fight("weave")}>
              Weave · {stats.weaveCost}{combat.pde < stats.weaveCost ? " DE needed" : ""}
            </Btn>
            <Btn disabled={packCounts(save).stones <= 0} aria-label={packCounts(save).stones <= 0 ? "Stone, no waking stones left" : undefined} onClick={() => fight("stone")}>
              Stone · {packCounts(save).stones}{packCounts(save).stones <= 0 ? " · none left" : ""}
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

/**
 * Journal EndingsPanel (tasks 92 + 173): all 25 endings, spoiler-safe — system label + mechanics
 * requirement only, never epilogue prose. Reached endings unlock (seen flags from playEnding) and
 * stay unlocked on replay; the summary below replays without clearing them. The Alexa choice
 * (253-255) and finale (288-293) state is shown from the same flags the playable chain sets.
 * Per-woman / special epilogue prose is a flagged GAP (no canon text, none invented).
 */
function EndingsPanel({ save }: { save: Save }) {
  const pick = selectEnding(save);
  const who = pick.woman ? CAST.find((c) => c.id === pick.woman)?.name : null;
  const playEnding = useGame((st) => st.playEnding);
  const catalog = endingCatalog(save);
  const reached = catalog.filter((r) => r.reached).length;
  const f = save.flags;
  const alexa = f.ALEXA_CHOICE_HOLD || f.ALEXA_REFUSED
    ? "Hold on — a valid story end, not a loss"
    : f.ALEXA_CHOICE_LET_GO || f.ALEXA_SACRIFICED ? "Let her go" : "not yet";
  return (
    <div className="flex flex-col gap-2 text-sm">
      <p>
        If the year ended now: <span className="font-medium">{ENDING_NAME[pick.id]}</span>
        {who ? ` · ${who} (${pick.band})` : pick.id === "PER_WOMAN" ? " · nobody met yet" : ""}
        {pick.variant ? " · stays asleep" : ""}
      </p>
      <p className="text-sm text-mute">
        Alexa choice (scenes 253–255): {alexa}. Finale (scenes 288–293):{" "}
        {f.act10_s293_done ? "reached — the summary can be replayed below" : "not reached yet"}.
      </p>
      <p className="text-sm text-mute">
        Priority {(pick.refused ? ENDINGS_CONFIG.priority.refuse : ENDINGS_CONFIG.priority.general).join(" > ")}. The
        first tier that qualifies plays. Endings reached: {reached}/25.
      </p>
      <Btn onClick={playEnding}>See ending summary</Btn>
      <ul className="flex flex-col gap-1" aria-label="All 25 endings">
        {catalog.map((row) => (
          <li key={row.id} className="rounded-card border border-line bg-panel p-2 text-sm">
            <span className="font-medium">{row.reached ? row.label : "Locked ending"}</span>
            {row.reached ? " · reached" : ""}
            {row.projected ? " · on current course" : ""}{" "}
            <span className="text-mute">{row.requirement}</span>
            {row.epilogue === "short" && <span className="block text-mute">Short epilogue on the ending card</span>}
          </li>
        ))}
      </ul>
      <ul className="flex flex-col gap-1">
        {endingChecks(save).map((row) => (
          <li key={row.id} className="rounded-card border border-line bg-panel p-2 text-sm">
            <span className="font-medium">{ENDING_NAME[row.id]}</span> · {row.pass ? "qualifies" : "not yet"} ·{" "}
            <span className="text-mute">{row.why}</span>
            {row.reach && <span className="block text-amber">{row.reach}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Ending flow (tasks 91 + 176): summary card, canon finale prose for TRUE,
 * short approved epilogue for every other ending, then Credits (Title's Credits view, Back to
 * menu) or Return to Title. Hold on is never shown as a loss.
 */
function EndingPanel() {
  const ending = useGame((st) => st.ending);
  const back = useGame((st) => st.returnToTitleFromEnding);
  const credits = useGame((st) => st.showCreditsFromEnding);
  const btnRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (ending) btnRef.current?.focus();
  }, [ending]);
  if (!ending) return null;
  return (
    <div className="pointer-events-auto absolute inset-0 z-40 flex items-end justify-center bg-ink/80 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:items-center" data-ending={ending.ending25 ?? ending.id}>
      <section role="dialog" aria-modal="true" aria-label={ending.label} className="flex max-h-[92dvh] w-full max-w-md flex-col gap-3 overflow-y-auto rounded-card border border-line bg-ink-2 p-5">
        <div>
          <p className="text-sm tracking-widest text-amber uppercase">Ending</p>
          <h2 className="mt-1 font-display text-3xl">{ending.label}</h2>
        </div>
        <ul className="flex flex-col gap-1 text-sm text-mute-strong">
          {ending.lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        {ending.epilogue.map((scene) => (
          <article key={scene.scene} className="rounded-card border border-line bg-panel p-3">
            <p className="font-display text-lg">{scene.title}</p>
            {scene.lines.map((line, i) => (
              <p key={i} className="mt-1 text-sm leading-relaxed text-mute">{line}</p>
            ))}
          </article>
        ))}
        {ending.gap && <p className="rounded-card border border-amber bg-panel p-3 text-sm text-amber">{ending.gap}</p>}
        <button
          ref={btnRef} type="button" onClick={back}
          className="min-h-11 rounded-card bg-amber px-3 py-2 text-left text-sm font-medium text-ink"
        >
          {ending.returnLabel}
        </button>
        <button
          type="button" onClick={credits}
          className="min-h-11 rounded-card border border-line bg-panel px-3 py-2 text-left text-sm font-medium text-paper"
        >
          Credits
        </button>
      </section>
    </div>
  );
}

const signed = (n: number) => (n > 0 ? `+${fmtAffinity(n)}` : fmtAffinity(n));

/** Per-woman affinity breakdown on -500..+500 (GDD §7.1): value, band, next milestone, gates. */
function AffinityBreakdown({ who, save }: { who: CharacterId; save: Save }) {
  const b = breakdown(save, who);
  return (
    <div className="mt-2 rounded-card border border-line p-2 text-sm text-mute">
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
  const leaveHall = useGame((s) => s.leaveHall);
  const equip = useGame((s) => s.equip);
  const [drawer, setDrawer] = useState<"pack" | "chart" | null>(null);
  const [sub, setSub] = useState<"weave" | "item" | null>(null);
  const [more, setMore] = useState(false);
  const phaseSpeed = useGame((s) => s.settings.gameplay.enemyPhaseSpeed);
  const reduceMotion = useGame((s) => s.settings.reduceMotion);
  const [phaseShown, setPhaseShown] = useState(0);
  const [phaseFast, setPhaseFast] = useState(false);
  const [phaseDone, setPhaseDone] = useState(true);
  const setPhaseInputLocked = useGame((s) => s.setPhaseInputLocked);
  const pack = drawer === "pack";
  const chart = drawer === "chart";
  const run = save.dreamRun;
  // rc5-bal7 (PF: the Pack stayed open over the log): any press (step, turn, action) closes the drawer.
  const pressNo = run?.pressNo ?? 0;
  useEffect(() => { setDrawer(null); setSub(null); }, [pressNo]);
  // Task 63 (§10): enemy phase already resolved in the engine; this only paces how its lines are shown.
  // Batch4 208: while paced lines show (normal/fast) player input is gated via
  // phaseInputLocked (store gridAct/equip/leaveHall + world movement + buttons
  // below); instant is immediate, Shift fast-forwards, Enter/Skip finishes.
  const pressLines = run ? shownPressLog(run) : [];
  const [handledPressNo, setHandledPressNo] = useState(0);
  const phaseLocked = enemyPhaseInputLocked(phaseSpeed, phaseShown, pressLines.length, phaseDone) ||
    (phaseSpeed !== "instant" && pressNo !== 0 && pressNo !== handledPressNo && pressLines.length >= 2);
  useEffect(() => {
    setHandledPressNo(pressNo);
    if (!pressNo || pressLines.length < 2) { setPhaseDone(true); setPhaseInputLocked(false); return; }
    setPhaseFast(false);
    if (phaseSpeed === "instant") { setPhaseShown(pressLines.length); setPhaseDone(false); setPhaseInputLocked(false); return; }
    setPhaseShown(1); setPhaseDone(false); setPhaseInputLocked(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pressNo]);
  useEffect(() => { if (phaseSpeed === "instant") setPhaseInputLocked(false); }, [phaseSpeed, setPhaseInputLocked]);
  useEffect(() => () => setPhaseInputLocked(false), [setPhaseInputLocked]);
  const contextLost = useContextLost(); // playtest-21: enemy-phase pacing held blind
  const tabHidden = useTabHidden(); // playtest-25: pacing held hidden too
  useEffect(() => {
    if (!phaseDone && pressLines.length >= 2 && phaseShown >= pressLines.length) setPhaseInputLocked(false);
    if (phaseDone || phaseShown >= pressLines.length || contextLost || tabHidden) return;
    const id = window.setTimeout(() => setPhaseShown((n) => n + 1), phaseStepMs(phaseSpeed, phaseFast, reduceMotion));
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phaseShown, phaseDone, phaseFast, phaseSpeed, reduceMotion, pressNo, contextLost, tabHidden]);
  useEffect(() => {
    if (phaseDone) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return; // Playtest-26: held Enter skipped phase after phase
      if (e.code === "ShiftLeft" || e.code === "ShiftRight") setPhaseFast(true);
      if (e.code === "Enter" && !isContextLost() && !document.hidden) { setPhaseShown(pressLines.length); setPhaseInputLocked(false); }
    };
    const offKey = (e: KeyboardEvent) => { if (e.code.startsWith("Shift")) setPhaseFast(false); };
    window.addEventListener("keydown", onKey); window.addEventListener("keyup", offKey);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("keyup", offKey); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phaseDone, pressNo]);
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
  const ahead = aheadName(save, stats.range);
  const menu = gridMenu({ foeInReach: Boolean(ahead), weaveCost: stats.weaveCost, de: run.de, stones: packCounts(save).stones, food, dreamStones: packCounts(save).dreamStones, soulReady: ready, soulLabel: gate, mov: stats.mov, movesLeft: run.moves });
  const map = floorOf(run, save);
  const livingFoes = map.ents.filter((e) => (e.kind === "enemy" || e.kind === "boss") && !run.cleared.includes(e.id));
  const focusedEnt = foeInFront(run, map, stats.range) ?? livingFoes[0] ?? null;
  const sealed = livingFoes.length > 0 && livingFoes.every((e) => e.kind === "boss");
  const cards = foeCards(livingFoes.map((e) => {
    const book = bookFor(e.enemyId ?? "");
    const enemy = dreamEnemy(e.enemyId ?? "", run.scripts[`ph:${e.id}`] ?? 0);
    const pos = run.positions?.[e.id] ?? { x: e.x, z: e.z };
    return { id: e.id, name: enemy?.name ?? book.name, role: e.kind === "boss" ? "Boss" as const : "Mob" as const,
      hp: run.wounds[e.id] ?? enemy?.hp ?? book.hp, hpMax: enemy?.hp ?? book.hp, dePool: book.de,
      pips: foeStatusPips(run.foeFx?.[e.id]), reflect: reflectChip(book.trick),
      seesYou: visibleFrom(map, pos.x, pos.z).includes(run.z * map.w + run.x),
      enrage: book.id === "real-alex" ? enrageLine(run.scripts[`own:${e.id}`] ?? 0) : null };
  }), focusedEnt?.id ?? null);
  const focusedCard = cards.find((c) => c.focused) ?? null;
  const focusedBook = focusedEnt ? bookFor(focusedEnt.enemyId ?? "") : null;
  const focusedEnemy = focusedEnt ? dreamEnemy(focusedEnt.enemyId ?? "", run.scripts[`ph:${focusedEnt.id}`] ?? 0) : null;
  const previewFor = (mental: boolean, power: number, hit: number) => focusedEnemy && focusedBook ? damagePreview({
    power, hit, foeSpd: focusedEnemy.spd, foeDef: mental ? focusedEnemy.res : focusedEnemy.def,
    mult: elementMod(mental ? "dream" : stats.element, focusedBook.element) * (focusedBook.weak === (mental ? "dream" : stats.element) ? 1.25 : focusedBook.resist === (mental ? "dream" : stats.element) ? 0.35 : 1),
    reflect: reflectApplies(focusedBook.trick, mental), mental, alexDef: stats.def, alexWillpower: stats.willpower, alexHp: run.hp,
  }) : null;
  const strikePreview = previewFor(false, stats.atk, stats.hit);
  const weavePreview = previewFor(true, stats.intAtk * stats.weavePower, stats.hit);
  const star = bestNet([
    { id: "strike", net: strikePreview?.net ?? 0, legal: Boolean(ahead) },
    { id: "weave", net: weavePreview?.net ?? 0, legal: Boolean(ahead) && run.de >= stats.weaveCost },
  ]);
  const weaving = weavingReadout(save.gear?.weapon, { de: run.de, foeInReach: Boolean(ahead) });
  const order = turnOrder(run.turnNo ?? 1, livingFoes.map((e) => ({ id: e.id, name: bookFor(e.enemyId ?? "").name,
    skips: (run.scripts[`lost:${e.id}`] ?? 0) > 0 })), run.turn === "enemy" ? (livingFoes[0]?.id ?? null) : "alex");
  const [alexDebuffs, alexBuffs] = splitPips(alexStatusPips(run));
  const summary = phaseSummary(pressLines);
  const phaseBanner = !phaseDone && focusedCard ? enemyPhaseBanner({ letter: focusedCard.letter, name: focusedCard.name,
    index: Math.min(cards.length - 1, Math.max(0, phaseShown - 1)), total: Math.max(1, cards.length), sealed }) : null;
  const menuBtn = (row: (typeof menu)[number]) => (
    <button key={row.id} type="button" disabled={row.disabled || phaseLocked} title={phaseLocked ? "Enemy phase…" : row.reason}
      aria-label={phaseLocked ? `${row.label}, held during the enemy phase` : undefined}
      onClick={() => {
        if (row.id === "weave-menu") setSub(sub === "weave" ? null : "weave");
        else if (row.id === "item-menu") setSub(sub === "item" ? null : "item");
        else if (row.id === "move") setSub(null);
        else act(row.id as GridAct);
      }}
      className="min-h-14 rounded-card border-2 border-line-strong bg-panel px-3 py-2 text-left text-sm font-medium text-paper disabled:opacity-50">
      <span aria-hidden>{row.key} </span>{row.label}{row.sub ? ` · ${row.sub}` : ""}
      {(phaseLocked || row.reason) && <span className="block text-sm font-normal text-mute-strong">{phaseLocked ? "Enemy phase…" : row.reason}</span>}
    </button>
  );
  const card = "pointer-events-auto min-w-0 rounded-card border border-line bg-ink/95 p-2 sm:p-3";
  return (
    <div data-hud="dream-panel" data-regions={GRID_REGIONS.join(" ")} className="combat-regions pointer-events-none fixed inset-0 z-20">
      <p data-region="turn-banner" className={`${card} text-center text-sm font-medium text-amber`}>
        {phaseBanner ?? `${run.turn === "enemy" ? "Enemy turn" : "Your turn"} · Turn ${run.turnNo ?? 1}`}
        <span className="block text-sm font-normal text-mute-strong">{floorHeader(run, save)}{exitBlocked(save) ? " · ◉ Spotted" : ""}</span>
        <span className="mt-1 flex flex-wrap justify-center gap-1" data-testid="turn-order" aria-label={`Round ${order.round}. ${order.caption}`}>
          <span className="text-sm">Round {order.round}</span>
          {order.chips.map((c) => (
            <span key={c.id} data-current={c.current || undefined}
              className={`rounded-full border px-2 text-sm ${c.current ? "border-amber text-amber" : "border-line text-mute-strong"}`}>
              {c.current ? "▶ " : ""}{c.label}
            </span>
          ))}
        </span>
        <span className="block text-sm font-normal text-mute-strong">{order.caption}</span>
      </p>
      <div data-region="alex-plate" className={card}>
        <p className="text-sm font-medium">Alex · MOV {stats.mov}</p>
        <div className="mt-1 h-2 rounded-full bg-panel" aria-label={`HP ${run.hp} of ${stats.hp}`}><div className="h-full rounded-full bg-hp" style={{ width: `${Math.max(0, Math.min(100, (run.hp / stats.hp) * 100))}%` }} /></div>
        <div className="mt-1 h-2 rounded-full bg-panel" aria-label={`DE ${run.de} of ${stats.de}`}><div className="h-full rounded-full bg-de" style={{ width: `${Math.max(0, Math.min(100, (run.de / stats.de) * 100))}%` }} /></div>
        <p className="tabular mt-1 text-sm text-mute-strong">HP {run.hp}/{stats.hp} · DE {run.de}/{stats.de} · DH {run.dh}/{stats.dhMax} · Moves {run.moves}/{stats.mov}</p>
        <p className="text-sm text-mute-strong">
          STR {stats.atk} · DEF {stats.def} · INT {stats.intAtk} · Willpower {stats.willpower} · HIT {stats.hit} · SPD {stats.spd} · {stats.element}
        </p>
        {(alexDebuffs.length > 0 || alexBuffs.length > 0) && (
          <p className="mt-1 flex flex-wrap items-center gap-1" data-testid="alex-pips">
            {alexDebuffs.map((pip) => <span key={pip.name} className="rounded-full border border-line px-2 text-sm" title={pip.icon}>● {pipText(pip)}</span>)}
            {alexDebuffs.length > 0 && alexBuffs.length > 0 && <span aria-hidden className="mx-1 border-l border-line pl-1" />}
            {alexBuffs.map((pip) => <span key={pip.name} className="rounded-full border border-amber px-2 text-sm" title={pip.icon}>● {pipText(pip)}</span>)}
          </p>
        )}
      </div>
      <div data-region="minimap" className="pointer-events-none justify-self-end">
        <MinimapView />
      </div>
      <div data-region="foe-stack" className={`${card} overflow-y-auto`}>
        {cards.length === 0 && <p className="text-sm text-paper">No foes left on this floor.</p>}
        {cards.map((c) => c.focused ? (
          <div key={c.id} data-testid="foe-card">
            <p className="text-sm font-medium text-paper">{c.letter} · {c.name} · {c.role}</p>
            <div className="mt-1 h-2 rounded-full bg-panel" aria-label={`HP ${c.hp} of ${c.hpMax}`}><div className="h-full rounded-full bg-hp" style={{ width: `${Math.max(0, Math.min(100, (c.hp / c.hpMax) * 100))}%` }} /></div>
            <p className="tabular mt-1 text-sm text-mute-strong">HP {c.hp} / {c.hpMax}</p>
            <div className="mt-1 h-1 rounded-full bg-panel" aria-label={`DE pool ${c.dePool}`}><div className="h-full w-full rounded-full bg-de" /></div>
            <p className="text-sm text-mute-strong">DE pool {c.dePool} · a casting pool, not a second health bar</p>
            {c.pips.length > 0 && <p className="mt-1 flex flex-wrap gap-1">{c.pips.map((pip) => <span key={pip.name} className="rounded-full border border-line px-2 text-sm" title={pip.icon}>● {pipText(pip)}</span>)}</p>}
            {c.reflect && <p className="mt-1 text-sm text-red-300" data-testid="reflect-chip">{c.reflect}</p>}
            {c.enrage && <p className="mt-1 text-sm text-amber">{c.enrage}</p>}
            <p className="mt-1 text-sm text-mute-strong">{c.seesYou ? "◉ Sees you" : "○ Doesn't see you"}</p>
          </div>
        ) : (
          <p key={c.id} className="mt-1 text-sm text-mute-strong" data-testid="foe-compact">{c.compact}</p>
        ))}
        {threat && <p className="mt-1 text-sm text-red-300" data-testid="threat-chip">⚠ {threat}</p>}
        {livingFoes.filter((e) => { const pos = run.positions?.[e.id] ?? e; return !visibleFrom(map, run.x, run.z).includes(pos.z * map.w + pos.x); })
          .slice(0, 3).map((e) => <p key={`off-${e.id}`} className="mt-1 text-sm text-mute-strong">{offScreenChip(bookFor(e.enemyId ?? "").name, whereFrom(run, run.positions?.[e.id] ?? e))}</p>)}
      </div>
      <div data-region="log" aria-label="Combat log" className={`${card} text-sm text-mute-strong`}>
        {/* Playtest-26: the log showed every paced enemy line at
            once while the summary revealed them in sequence — the
            pacing (and its held-blind hold) was defeated here. */}
        {(run.pressLog ? shownPressLog(run).slice(0, phaseDone ? undefined : Math.max(1, phaseShown)) : run.log.slice(-3)).map((line, i) => (
          <p key={`${run.log.length}-${i}`}>{line}</p>
        ))}
        {run.log.length === 0 && <p>Pick an action.</p>}
      </div>
      <div data-region="confirm-bar" className={`${card} flex items-center justify-between gap-2 text-sm text-mute-strong`} aria-live="polite">
        <span>
          {phaseLocked ? "Enemy phase — actions held until it finishes, or Skip/Close the summary." : sub === "weave" ? "Weave — pick a weave, or Back." : sub === "item" ? "Item — pick an item, or Back." : ahead ? `Attack ${ahead}?` : "Pick an action. Move with the stick or WASD."}
          {ahead && strikePreview && <span className="block" data-testid="damage-preview">Attack{star === "strike" ? " ★ best net" : ""}: {strikePreview.line} · {strikePreview.sub}{strikePreview.lethalReflect ? " · ⚠ Reflect could drop you" : ""}</span>}
          {ahead && weavePreview && <span className="block">Weave{star === "weave" ? " ★ best net" : ""}: {weavePreview.line} · {weavePreview.sub}{weavePreview.lethalReflect ? " · ⚠ Reflect could drop you" : ""}</span>}
          {!phaseDone && <span className="block" data-testid="phase-summary">{summary.title}: {summary.lines.slice(0, phaseShown).join(" ")}</span>}
        </span>
        {!phaseDone && (
          <span className="flex gap-1">
            <Btn onClick={() => setPhaseFast(!phaseFast)}>Fast</Btn>
            <Btn onClick={() => { setPhaseShown(pressLines.length); setPhaseInputLocked(false); }}>Skip</Btn>
            <Btn onClick={() => { setPhaseDone(true); setPhaseInputLocked(false); }}>Close</Btn>
          </span>
        )}
        {sub && <Btn onClick={() => setSub(null)}>Back</Btn>}
      </div>
      <nav data-region="action-menu" aria-label="Combat actions" className={`${card} flex min-h-0 flex-col gap-2 overflow-y-auto`}>
        {chart && (
          <ul className="flex flex-col gap-1 text-sm text-mute-strong">
            {ELEMENT_CHART.map((row) => <li key={row.from}>{row.from} beats {row.beats}.</li>)}
          </ul>
        )}
        {pack && (
          <ul className="flex flex-col gap-2">
            {(["weapon", "head", "chest", "arms", "legs", "feet"] as const).map((slot) => {
              const worn = save.gear?.[slot];
              const piece = worn ? gearById(worn) : undefined;
              return (
                <li key={slot} className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-mute-strong">{slot} · {piece?.name ?? "empty"}</span>
                  {worn && <Btn disabled={phaseLocked} aria-label={phaseLocked ? "Put away, held during the enemy phase" : undefined} onClick={() => equip(worn)}>Put away{phaseLocked ? " · enemy phase" : ""}</Btn>}
                </li>
              );
            })}
            {packCounts(save).rows.map((row) => {
              const piece = gearById(row.id);
              return (
                <li key={row.id} className="flex items-center justify-between gap-2 text-sm">
                  <span>{bagName(row.id)} · {row.qty}</span>
                  {piece && <Btn disabled={phaseLocked} aria-label={phaseLocked ? `Equip ${piece.name}, held during the enemy phase` : undefined} onClick={() => equip(row.id)}>Equip{phaseLocked ? " · enemy phase" : ""}</Btn>}
                </li>
              );
            })}
            <li className="flex items-center justify-between gap-2 text-sm"><span>Waking stone · {packCounts(save).stones}</span></li>
            <li className="flex items-center justify-between gap-2 text-sm"><span>Dreamstone · {packCounts(save).dreamStones}</span></li>
            {packCounts(save).rows.length === 0 && <li className="text-sm text-mute-strong">The pack is empty.</li>}
          </ul>
        )}
        {!drawer && !sub && (
          <>
            <div className="combat-core grid grid-cols-2 gap-2">{menu.filter((r) => r.group === "core").map(menuBtn)}</div>
            <button type="button" aria-expanded={more} onClick={() => setMore(!more)}
              className="min-h-11 rounded-card border-2 border-line-strong bg-panel px-3 py-1 text-left text-sm font-medium">
              {more ? "MORE ▴" : "MORE ▾"}
            </button>
            {more && <div className="combat-more grid grid-cols-3 gap-2">{menu.filter((r) => r.group === "more").map(menuBtn)}</div>}
          </>
        )}
        {sub === "weave" && (
          <ul className="flex flex-col gap-2" aria-label="Weave submenu">
            {weaving && (
              <li className={`rounded-card border px-3 py-2 text-sm ${weaving.disabled ? "border-dashed border-line text-mute-strong" : "border-line-strong text-paper"}`} data-testid="weaving-readout">
                {weaving.line}{weaving.reason ? ` · ${weaving.reason}` : ""}
                {weavePreview && <span className="block">{weavePreview.line}</span>}
              </li>
            )}
            {weaveRows({ de: run.de, weaveCost: stats.weaveCost, foeInReach: Boolean(ahead), focusReach: Boolean(aheadName(save, 2)) }).map((row) => (
              <li key={row.id}>
                <button type="button" disabled={row.disabled || phaseLocked} onClick={() => act(row.id as GridAct)}
                  className="min-h-14 w-full rounded-card border border-line-strong bg-panel px-3 py-2 text-left text-sm disabled:opacity-50">
                  {row.label} · {row.cost} DE · {row.reach}{phaseLocked ? " · enemy phase" : row.reason ? ` · ${row.reason}` : ""}
                </button>
              </li>
            ))}
          </ul>
        )}
        {sub === "item" && (
          <ul className="flex flex-col gap-2" aria-label="Item submenu">
            {itemRows({ stones: packCounts(save).stones, food, dreamStones: packCounts(save).dreamStones, hpFull: run.hp >= stats.hp, deFull: run.de >= stats.de, spotted: exitBlocked(save) }).map((row) => (
              <li key={row.id}>
                <button type="button" disabled={row.disabled || phaseLocked}
                  onClick={() => (itemActionId(row.id) === "exit" ? leaveHall() : act(itemActionId(row.id) as GridAct))}
                  className="min-h-14 w-full rounded-card border border-line-strong bg-panel px-3 py-2 text-left text-sm disabled:opacity-50">
                  {row.label} · {row.effect}{phaseLocked ? " · enemy phase" : row.reason ? ` · ${row.reason}` : ""}
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="flex gap-2">
          <Btn disabled={phaseLocked} tone={pack ? "solid" : "ghost"} aria-label={phaseLocked ? "Pack, held during the enemy phase" : undefined} onClick={() => setDrawer(pack ? null : "pack")}>Pack{phaseLocked ? " · enemy phase" : ""}</Btn>
          <Btn disabled={phaseLocked} tone={chart ? "solid" : "ghost"} aria-label={phaseLocked ? "Chart, held during the enemy phase" : undefined} onClick={() => setDrawer(chart ? null : "chart")}>Chart{phaseLocked ? " · enemy phase" : ""}</Btn>
        </div>
      </nav>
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
      <span className="text-sm text-mute" data-testid="rest-vitals">
        HP {v.hp}/{v.hpMax} · DE {v.de}/{v.deMax}
      </span>
      <Btn tone={open ? "solid" : "ghost"} onClick={() => setOpen(!open)}>
        Pack
      </Btn>
      {open && (
        <ul className="flex flex-col gap-1 text-sm" data-testid="rest-pack">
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
  const [slots, setSlots] = useState<SlotState[]>(() => listSlotsWithBackup());
  const [confirm, setConfirm] = useState<{ action: "overwrite" | "delete" | "load"; id: SlotId } | null>(null);
  const [fileNote, setFileNote] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLDivElement>(null);
  // Playtest-7: nine slots overflow small screens; the panel scrolls itself
  // and the confirm (rendered below the slots) scrolls into view instead of
  // opening off-screen under the fold.
  useEffect(() => {
    if (confirm) confirmRef.current?.scrollIntoView({ block: "nearest" });
  }, [confirm]);
  const refresh = () => setSlots(listSlotsWithBackup());
  // Playtest-4: export/import the whole save set as a file (localStorage alone
  // loses the game when a browser profile is cleared).
  const onImportFile = async (file: File | undefined) => {
    if (!file) return;
    const data = parseSaveExport(await file.text().catch(() => ""));
    if (!data) { setFileNote("That file is not a Windy City Dreams save export."); return; }
    const replaced = slots.filter(
      (slot) => slot.state === "used" && data.slots[String(slot.id)] && !isBackupSlot(slot.id) && slot.id !== "auto2" && slot.id !== "auto3",
    );
    // Playtest-10: a legacy-only Continue save replaced by an imported
    // autosave is kept on the previous-autosave chain too.
    const legacyReplaced = Boolean(
      data.slots.auto && !slots.some((slot) => slot.id === "auto" && slot.state === "used") && legacySaveRecord(),
    );
    const written = importSaveExport(data);
    refresh();
    // Playtest-7: import is atomic — it lands whole or changes nothing.
    // Playtest-8: replaced saves are pushed onto the undo chains after
    // the file's own chains land, so the undo claim below is true even
    // when the file carries backup slots.
    setFileNote(written.length
      ? `Imported ${written.map((id) => saveSlotLabel(id)).join(", ")} from the file.` +
        (data.legacy ? " That was a legacy single save; it is now your Autosave." : "") +
        (replaced.length || legacyReplaced
          ? " What it replaced is kept in the rotating backups / previous autosaves."
          : "")
      : "Import failed — browser storage is full or blocked. Nothing was changed; your current saves are untouched.");
  };
  useEffect(() => {
    if (!confirm) return;
    const onKey = (e: KeyboardEvent) => { if (e.code === "Escape") { e.preventDefault(); e.stopPropagation(); setConfirm(null); } };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [confirm]);
  // B-back cancels an open confirm first; with none open the parent (Pause/Title) steps back.
  usePadBack(() => { if (!confirm) return false; setConfirm(null); return true; });
  const act = (slot: SlotState) => {
    const policy = slotActions(slot, kind);
    if (kind === "save") {
      if (!policy.canSave) return;
      if (policy.needsOverwriteConfirm) setConfirm({ action: "overwrite", id: slot.id });
      else if (saveToSlot(slot.id)) refresh();
    } else if (policy.canLoad) setConfirm({ action: "load", id: slot.id });
  };
  return (
    <section className="flex max-h-[88dvh] w-full max-w-md flex-col gap-2 overflow-y-auto overscroll-contain rounded-card border border-line bg-ink-2 p-4" role="dialog" aria-label={kind === "save" ? "Save game" : "Load game"}>
      <h2 className="font-display text-2xl">{kind === "save" ? "Save" : "Load"}</h2>
      {slots.map((slot) => (
        <div key={String(slot.id)} className="rounded-card border border-line bg-panel p-3">
          <p className="text-sm font-medium text-paper">{saveSlotLabel(slot.id)}</p>
          <p className="mt-0.5 text-sm text-mute-strong">
            {slot.state === "empty" && "Empty"}
            {slot.state === "damaged" && "Damaged save — cannot be loaded. Saving over it or deleting it clears it."}
            {slot.state === "used" && slotHeader(slot.record)}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {kind === "save" && !isAutoSlot(slot.id) && !isBackupSlot(slot.id) && (
              <Btn tone="solid" onClick={() => act(slot)}>{slot.state === "used" ? "Overwrite" : "Save here"}</Btn>
            )}
            {kind === "load" && (
              <Btn tone="solid" disabled={slot.state !== "used"} aria-label={slot.state === "used" ? undefined : `Load ${saveSlotLabel(slot.id)}, ${slot.state === "damaged" ? "damaged save, cannot be loaded" : "empty, nothing to load"}`} onClick={() => act(slot)}>Load{slot.state !== "used" ? ` · ${slot.state}` : ""}</Btn>
            )}
            {slotActions(slot, kind).canDelete && (
              <Btn tone="danger" onClick={() => setConfirm({ action: "delete", id: slot.id })}>Delete</Btn>
            )}
            {isAutoSlot(slot.id) && <span className="text-sm text-mute-strong">Autosave (rotates on sleep/checkpoint) · read-only</span>}
            {isBackupSlot(slot.id) && <span className="text-sm text-mute-strong">Kept when a manual save is overwritten (3 rotating; autosaves never flush these) · read-only</span>}
          </div>
        </div>
      ))}
      {confirm && (
        <div ref={confirmRef} className="rounded-card border border-amber bg-panel p-3" role="alertdialog" aria-label="Confirm">
          <p className="text-sm text-paper">
            {confirm.action === "overwrite" && `Overwrite ${saveSlotLabel(confirm.id)}? The saved progress there will be replaced.`}
            {confirm.action === "delete" && `Delete ${saveSlotLabel(confirm.id)}? This cannot be undone.`}
            {confirm.action === "load" && `Load ${saveSlotLabel(confirm.id)}? Unsaved progress will be lost.`}
          </p>
          <div className="mt-2 flex gap-2">
            <Btn autoFocus onClick={() => setConfirm(null)}>Cancel</Btn>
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
          </div>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <Btn onClick={() => setFileNote(downloadSaveExport() ? "Save file downloaded. Keep it somewhere safe." : "No saves to export yet.")}>
          Export saves to file
        </Btn>
        <Btn onClick={() => fileRef.current?.click()}>Import saves from file</Btn>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          aria-label="Import saves from file"
          onChange={(e) => { void onImportFile(e.target.files?.[0]); e.target.value = ""; }}
        />
      </div>
      {fileNote && <p className="text-sm text-mute-strong" role="status">{fileNote}</p>}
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
  // B-back cancels a pending rebind first; otherwise the parent steps back.
  usePadBack(() => { if (!listening) return false; setListening(null); return true; });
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
      <Btn tone={on ? "solid" : "ghost"} aria-pressed={on} aria-label={`${label}: ${on ? "on" : "off"}`} onClick={flip}>{on ? "On" : "Off"}</Btn>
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
          <Btn key={t} tone={tab === t ? "solid" : "ghost"} aria-pressed={tab === t} onClick={() => setTab(t)}>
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
          {toggle("Confirm Leave", settings.gameplay.confirmLeave, () => setSettings({ gameplay: { ...settings.gameplay, confirmLeave: !settings.gameplay.confirmLeave } }))}
          {toggle("Romance framing", settings.gameplay.romanceFraming, () => setSettings({ gameplay: { ...settings.gameplay, romanceFraming: !settings.gameplay.romanceFraming } }))}
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-paper">Difficulty</p>
            <p className="text-sm text-mute">Preview only — awaiting balance lock; no gameplay effect yet.</p>
            <div className="flex gap-2">
              {(["story", "normal"] as const).map((d) => (
                <Btn key={d} tone={settings.gameplay.difficulty === d ? "solid" : "ghost"}
                  onClick={() => setSettings({ gameplay: { ...settings.gameplay, difficulty: d } })}>
                  {d === "story" ? "Story" : "Normal"}
                </Btn>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-paper">Enemy phase speed</p>
            <div className="flex gap-2">
              {(["normal", "fast", "instant"] as const).map((v) => (
                <Btn key={v} tone={settings.gameplay.enemyPhaseSpeed === v ? "solid" : "ghost"}
                  onClick={() => setSettings({ gameplay: { ...settings.gameplay, enemyPhaseSpeed: v } })}>
                  {v[0]!.toUpperCase() + v.slice(1)}
                </Btn>
              ))}
            </div>
          </div>
          {toggle("Objective hints", settings.gameplay.objectiveHints, () => setSettings({ gameplay: { ...settings.gameplay, objectiveHints: !settings.gameplay.objectiveHints } }))}
          {toggle("Autosave (day + floor checkpoint)", settings.gameplay.autosave, () => setSettings({ gameplay: { ...settings.gameplay, autosave: !settings.gameplay.autosave } }))}
          {toggle("Confirm before quitting", settings.gameplay.confirmQuit, () => setSettings({ gameplay: { ...settings.gameplay, confirmQuit: !settings.gameplay.confirmQuit } }))}
          {toggle("Affinity toasts", settings.gameplay.showToasts, () => setSettings({ gameplay: { ...settings.gameplay, showToasts: !settings.gameplay.showToasts } }))}
        </>
      )}
      {tab === "controls" && (
        <>
          <p className="text-sm text-mute">Tap a key, then press the new one. Movement (WASD / arrows) and Esc stay fixed; Ctrl, Meta and Alt chords never open panels.</p>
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
          <p className="text-sm text-mute">Mute silences everything without moving the sliders.</p>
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
  const setMode = useGame((s) => s.setMode);
  const [showLog, setShowLog] = useState(false);
  if (!results) return null;
  const badge = results.levelUp ? journalBadge(results.levelUp.points) : null;
  return (
    <div className="pointer-events-auto absolute inset-0 z-30 flex items-end justify-center bg-ink/70 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:items-center" data-results={results.kind}>
      <section role="dialog" aria-modal="true" aria-label={results.title} data-pad-scope="results" className="flex max-h-[92dvh] w-full max-w-md flex-col gap-3 overflow-y-auto rounded-card border border-line bg-ink-2 p-5">
        <div>
          <p className="text-sm tracking-widest text-amber uppercase">{results.kind === "victory" ? "Victory" : "Defeat"}</p>
          <h2 className="mt-1 font-display text-3xl">{results.title}</h2>
          {results.header && <p className="mt-1 text-sm font-medium text-paper">{results.header}</p>}
          {results.statusLine && <p className="mt-1 text-sm leading-relaxed text-mute-strong">{results.statusLine}</p>}
          {results.subtitle && results.subtitle !== results.statusLine && <p className="mt-1 text-sm leading-relaxed text-mute">{results.subtitle}</p>}
          {results.foesBroken && results.foesBroken.length > 0 && (
            <p className="mt-1 text-sm text-mute-strong">Foes broken: {results.foesBroken.join(" ")}</p>
          )}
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
        {results.thisFloor && results.thisFloor.length > 0 && (
          <div>
            <p className="text-sm font-medium text-paper">This floor</p>
            <dl className="mt-1 flex flex-col gap-1">
              {results.thisFloor.map((row) => (
                <div key={row.label} className="flex justify-between rounded-card border border-line bg-panel px-3 py-2 text-sm">
                  <dt className="text-mute-strong">{row.label}</dt><dd className="tabular font-medium">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
        {results.checkpointSaved && results.kind === "victory" && <p className="text-sm text-good">Checkpoint saved</p>}
        {results.levelUp && (
          <div className="rounded-card border border-amber bg-panel p-3" data-level-up>
            {levelUpLines(results.levelUp).map((line) => (
              <p key={line} className="text-sm font-medium text-paper">{line}</p>
            ))}
          </div>
        )}
        {results.kind === "defeat" && (
          <>
            {results.table && results.table.length > 0 && (
              <table className="w-full text-sm">
                <thead><tr className="text-left text-mute-strong"><th>Item</th><th>Before</th><th>After</th><th>Lost</th></tr></thead>
                <tbody>{results.table.map((r) => (
                  <tr key={r.label} className="border-t border-line"><td>{r.label}</td><td className="tabular">{r.before}</td><td className="tabular">{r.after}</td><td className="tabular">{r.lost}</td></tr>
                ))}</tbody>
              </table>
            )}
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
                {results.log.map((line, i) => <p key={i} className="text-sm text-mute">{line}</p>)}
              </div>
            )}
          </>
        )}
        {showLog && results.log.length > 0 && (
          <div className="rounded-card border border-line bg-panel p-3" aria-label="Review log">
            {results.log.map((line, i) => <p key={i} className="text-sm text-mute-strong">{line}</p>)}
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          {results.log.length > 0 && <Btn onClick={() => setShowLog(!showLog)}>Review log</Btn>}
          {results.kind === "victory" && (
            <Btn onClick={() => setMode("journal")}>Journal{badge ? ` · ${badge}` : ""}</Btn>
          )}
        </div>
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
  // B-back (task 106): quit confirm cancels, sub-views return to the menu, menu resumes.
  usePadBack(() => {
    if (confirmQuit) setConfirmQuit(false);
    else if (view !== "menu") setView("menu");
    else closePanels();
    return true;
  });
  return (
    <div data-pad-scope="pause" className="pointer-events-auto absolute inset-0 grid place-items-center overflow-y-auto bg-ink/70 p-3">
      {view === "save" || view === "load" ? (
        <SaveLoadPanel kind={view} back={() => setView("menu")} />
      ) : view === "settings" ? (
        <SettingsPanel back={() => setView("menu")} />
      ) : (
        <section className="flex w-full max-w-xs flex-col gap-2 rounded-card border border-line bg-ink-2 p-4">
          <h2 className="font-display text-2xl">Paused</h2>
          <p className="text-sm text-mute">
            WASD or the left stick to walk. Drag the view, Q and R, or the right stick to orbit all the way
            around. E or Talk when a name shows. M map, J journal, P phone, B bonds. The bar under the clock is energy;
            each phase of the day spends some.
          </p>
          <Btn tone="solid" onClick={closePanels}>Resume</Btn>
          <Btn onClick={() => setView("save")}>Save</Btn>
          <Btn onClick={() => setView("load")}>Load</Btn>
          <Btn onClick={() => setView("settings")}>Settings</Btn>
          <Btn onClick={() => setMode("journal")}>Journal</Btn>
          <Btn onClick={() => setMode("bonds")}>Bonds</Btn>
          {confirmQuit ? (
            <div className="rounded-card border border-amber bg-panel p-3" role="alertdialog" aria-label="Quit to title">
              <p className="text-sm text-paper">Quit to title? Unsaved progress since {(() => { const n = newestSlot(); return n?.state === "used" ? new Date(n.record.savedAt).toLocaleString() : "your last local save"; })()} will be lost.</p>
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
  const [pos, setPos] = useState({ x: sim.x, z: sim.z });
  const [bed, setBed] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  useEffect(() => {
    applySettings(useGame.getState().settings);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (isContextLost() || document.hidden) return; // playtest-21/25: no prompt/collector updates blind/hidden
      const st = useGame.getState();
      const next =
        st.mode === "play" ? (nearest(st.save.scene, st.save, sim.x, sim.z)?.label ?? null) : null;
      setPrompt((prev) => (prev === next ? prev : next));
      const at = st.save.scene === "city" ? hoodAt(sim.x, sim.z) : null;
      setHere((prev) => (prev?.id === at?.id ? prev : at));
      setPos((prev) => (Math.hypot(prev.x - sim.x, prev.z - sim.z) > 0.4 ? { x: sim.x, z: sim.z } : prev));
      // Fog (task 44): walking a collector in the world clears it, not only map-travel Walk.
      if (st.save.scene === "city" && st.mode === "play") {
        const walked = recordWalkedCollector(st.save, sim.x, sim.z);
        if (walked !== st.save) useGame.setState({ save: walked, dirtySinceSave: true });
      } else if (st.save.scene === "bronzeville" && st.mode === "play") {
        const walked = withWalked(st.save, "south-0");
        if (walked !== st.save) useGame.setState({ save: walked, dirtySinceSave: true });
      }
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
        if ((e.code === "Enter" || e.code === "Space") && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.target instanceof HTMLElement && e.target.closest("button,input,select,textarea,a"))) {
          e.preventDefault();
          st.closeResults();
        }
        return;
      }
      if (st.mode !== "play") return;
      if (cityLoading()) return;
      // Panel binds (task 22): M opens the waking Map, L does not; Ctrl/Meta/Alt ignored.
      const panel = panelKeyAction(e, st.settings, { confirmOpen: confirmDialogOpen(document) });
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
  // Edge-detected polling; the same poll drives panel/dialogue/pop-up/Results nav below.
  useEffect(() => {
    let prev: boolean[] = [];
    const id = window.setInterval(() => {
      const pad = navigator.getGamepads?.().find((p) => p?.connected);
      if (!pad) {
        prev = [];
        return;
      }
      // Playtest-21: pad nav held while graphics lost; keep prev
      // current so a button held through the loss does not edge-fire
      // as a fresh press on restore.
      if (isContextLost() || document.hidden) {
        // Playtest-25: pad presses in a hidden tab must not advance
        // dialogue/panels unseen; keep prev current like context loss.
        prev = pad.buttons.map((b) => b.pressed);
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
      // Tasks 93 + 106: gamepad nav on Title/Pause/panels AND dialogue, affinity
      // pop-ups and Results (d-pad focus, A confirm, B back — back is not skipped).
      if (!st.logOpen && ["title","pause","journal","bonds","map","phone","dialogue","popup","results"].includes(st.mode)) {
        for (const i of pressedEdges(prev, pad.buttons)) {
          const a = padNavAction(i, { mode: st.mode, logOpen: false });
          if (!a || a === "openLog" || a === "closeLog") continue;
          if (a === "back") {
            // Innermost panel handler first (confirm cancel, zoom step, thread list,
            // wheel unfocus); padBackAction is the mode-level fallback.
            let handled = false;
            for (const fn of [...padBackHandlers].reverse()) if (fn()) { handled = true; break; }
            if (!handled) {
              const act = padBackAction(st.mode);
              if (act === "dismissPopup") st.popupDismiss();
              else if (act === "closeResults") st.closeResults();
              else if (act === "unfocusDialogue") (document.activeElement as HTMLElement | null)?.blur?.();
              else if (act === "closePanels" || (act === "panelBack" && st.mode !== "title")) st.closePanels();
            }
            continue;
          }
          // Dialogue/pop-up/Results navigate only their own card (never the Log
          // button — View opens the log — and never HUD/toast buttons behind it).
          // Bug457: focus stays inside the open panel's [data-pad-scope].
          const root = document.querySelector(padScopeSelector(st.mode)) ?? document.querySelector(".game-root");
          const els = [...(root?.querySelectorAll<HTMLElement>("button:not([disabled]):not([data-pad-skip])") ?? [])]
            .filter((e) => e.offsetParent !== null);
          if (!els.length) continue;
          const cur = els.indexOf(document.activeElement as HTMLElement);
          if (a === "confirm") { (els[cur] ?? els[0]).click(); }
          else els[focusNextIndex(cur, els.length, a === "up" || a === "left" ? -1 : 1)]?.focus();
        }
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

  const bannerContextLost = useContextLost();
  const bannerHidden = useTabHidden(); // playtest-25
  const bannerRemaining = useRef(5000);
  useEffect(() => { bannerRemaining.current = 5000; }, [banner]);
  useEffect(() => {
    // Playtest-23/25: the arrival banner expired unseen behind the
    // context banner, a panel/dialogue, or a tab hidden mid-count
    // (only expiry-instant hidden was checked). Hold the remainder
    // like the toast, then give it its full visible time.
    if (!banner || bannerContextLost || bannerHidden || logOpen || mode !== "play") return;
    const startedAt = performance.now();
    const id = window.setTimeout(() => {
      if (document.hidden) return;
      if (useGame.getState().banner === banner) clearBanner();
    }, bannerRemaining.current);
    return () => {
      window.clearTimeout(id);
      bannerRemaining.current = Math.max(0, bannerRemaining.current - (performance.now() - startedAt));
    };
  }, [banner, clearBanner, bannerContextLost, bannerHidden, logOpen, mode]);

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
          <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2 pt-[max(0.5rem,env(safe-area-inset-top))] pr-[max(0.5rem,env(safe-area-inset-right))] pl-[max(0.5rem,env(safe-area-inset-left))] sm:p-3 sm:pr-[max(0.75rem,env(safe-area-inset-right))] sm:pl-[max(0.75rem,env(safe-area-inset-left))]" data-hud="top">
            <div data-hud="status" className={`hud-status pointer-events-auto max-w-[10.5rem] rounded-card border border-line bg-ink/95 p-2 sm:max-w-[14rem] sm:p-3 ${save.scene === "dungeon" ? "invisible" : ""}`}>
              <p className="mb-1 text-sm tracking-widest text-amber uppercase" data-hud="act">{actTitle(save)}</p>
              <p className="font-display text-base leading-none sm:text-xl">
                {calendar(save.day).short}
                <span className="text-base text-mute"> · {slotLabel(save.slot)}</span>
              </p>
              <p className="hidden text-sm text-mute sm:block">
                {calendar(save.day).label} · {slotRange(save.slot)}
              </p>
              <p className="mt-1 text-sm text-mute">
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
                <p className="mb-1 flex justify-between text-sm tracking-widest text-mute uppercase">
                  <span>Energy</span>
                  <span>{Math.round(save.energy)}/100</span>
                </p>
                <Bar value={save.energy} max={100} tone={save.energy < 20 ? "brick" : "amber"} />
              </div>
              {/* rc5-bal7: dream energy carried into the next run (chocolate fills this, not Energy).
                  rc5-bal8b: a bar under Energy (it was a text line only), so +5 shows as the bar moving. */}
              {/* Bug461: portrait Pause/Next phase live only in the right rail
                  (no duplicate Menu/Pass hour here); Dream energy bar shows
                  at every width. */}
              <div className="mt-2" title="Dream energy. Lily's chocolate, food and Dreamstones refill it; the dream spends it.">
                <p className="mb-1 flex justify-between text-sm tracking-widest text-mute uppercase" data-testid="carried-de">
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
            {settings.gameplay.objectiveHints && save.scene !== "dungeon" && (
            <div className="pointer-events-auto max-w-[9.5rem] rounded-card border border-line bg-ink/95 p-2 sm:max-w-xs sm:p-3" data-hud="objective">
              <p className="text-sm leading-snug sm:text-sm">{story.line}</p>
              {story.sub && <p className="mt-1 hidden text-sm text-mute sm:block">{story.sub}</p>}
              {hint && <p className="mt-1 text-sm text-amber">{hint}</p>}
              {!isDreamScene(save.scene) && (
                <p className="mt-1 hidden text-sm text-mute sm:block">{weatherLine(save.day, save.slot)}</p>
              )}
            </div>
            )}
            {save.scene === "dungeon" && <><DungeonMinimap /><LandscapeMinimapInset /></>}
            </div>
          </div>
          {banner && !bannerHidden && !bannerContextLost && (
            <p key={`${banner}-announce`} role="status" aria-live="polite" className="sr-only">{banner}</p>
          )}
          {banner && (
            <div className="absolute inset-x-0 top-24 flex justify-center px-3 sm:top-28">
              <button
                type="button"
                data-arrival-banner
                aria-label={`${banner} Dismiss.`}
                onClick={clearBanner}
                className="pointer-events-auto max-h-[40dvh] min-h-11 max-w-md overflow-y-auto rounded-card bg-amber px-3 py-2 text-sm text-ink"
              >
                {banner}
              </button>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-2 pr-[max(0.5rem,env(safe-area-inset-right))] pb-[max(0.5rem,env(safe-area-inset-bottom))] pl-[max(0.5rem,env(safe-area-inset-left))] sm:gap-3 sm:p-3 sm:pr-[max(0.75rem,env(safe-area-inset-right))] sm:pl-[max(0.75rem,env(safe-area-inset-left))]" data-hud="bottom">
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
              <div className="flex flex-col items-start gap-2">
                <WakingMinimap hood={save.scene === "bronzeville" ? (HOODS.find((h) => h.id === "south-0") ?? here) : here} label={hood}
                  pos={save.scene === "bronzeville" ? { x: (HOODS.find((h) => h.id === "south-0")?.x ?? 0) + pos.x, z: (HOODS.find((h) => h.id === "south-0")?.z ?? 0) + pos.z } : pos} />
                <Joystick />
              </div>
            )}
            <div className="pointer-events-none flex flex-1 flex-col items-stretch gap-3 sm:items-center [&>*]:pointer-events-auto">
              {shownPrompt && (
                <button
                  type="button"
                  onClick={() => interactNearest()}
                  className="min-h-14 rounded-card bg-amber px-3 py-2 text-center text-base font-medium text-ink sm:min-h-11 sm:text-sm" data-hud="context"
                >
                  {shownPrompt}
                </button>
              )}
              {!shownPrompt && sleepHour(save.slot, save.scene) && !bed && (
                <p className="pointer-events-none text-center text-sm text-mute">{SLEEP_HINT}</p>
              )}
              <div
                className="hidden flex-nowrap justify-start gap-2 overflow-x-auto pb-1 sm:flex sm:flex-wrap sm:justify-center sm:overflow-visible" data-hud="actions"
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
                      className={`pointer-events-none absolute -top-4 -right-3 rounded-full bg-amber px-1.5 text-sm leading-4 text-ink ${unread ? "" : "invisible"}`}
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
                      <span className="rounded-full bg-amber px-1.5 text-sm leading-4 text-ink">{journalBadge(sheet(save).points)}</span>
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
            <div className="flex flex-col items-end gap-2">
              <nav aria-label="Panels" className="pointer-events-auto flex flex-col gap-2 sm:hidden" data-hud="right-rail">
                {/* Bug451: portrait keeps Talk / Next phase / Pause reachable
                    (the actions row is sm+ only). */}
                <Btn onClick={() => interactNearest()}>Talk</Btn>
                {save.scene === "crossroads" && <RestPack save={save} />}
                {sleepHour(save.slot, save.scene) && save.scene !== "crossroads" && save.scene !== "factory" && save.scene !== "dungeon" && (
                  <Btn tone="solid" disabled={!bed} aria-label={bed ? "Sleep" : `Sleep. ${SLEEP_HINT}`} onClick={() => openTalk("sleep_gate")}>Sleep</Btn>
                )}
                {!isLate(save.slot) && save.scene !== "dungeon" && <Btn onClick={passHour}>Next phase</Btn>}
                <Btn onClick={() => setMode("pause")}>Pause</Btn>
                <Btn onClick={() => setMode("phone")}>Phone{unread ? " · new" : ""}</Btn>
                <Btn onClick={() => setMode("map")}>Map</Btn>
                <Btn onClick={() => setMode("journal")}>Journal</Btn>
                <Btn onClick={() => setMode("bonds")}>Bonds</Btn>
              </nav>
              <LookStick />
            </div>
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
      <EndingPanel />
    </div>
  );
}
