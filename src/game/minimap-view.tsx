import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { floorOf } from "./dungeon";
import { INLINE, fitsInline, focusWindow, minimapOf, roomAbove, type MiniCell, type Minimap, type Rect } from "./minimap";
import { useGame } from "./store";

const CELL = 6;
const FILL: Record<MiniCell, string> = { fog: "none", floor: "#9a927c", wall: "#4d4038" };
const PREF = "wcd-minimap-open";
const WIDE = "(min-width: 640px)";
const FACING = ["north", "west", "south", "east"];
const px = (n: number) => n * CELL;

const inRect = (m: { w: number }, r: Rect, i: number) => {
  const x = i % m.w;
  const z = Math.floor(i / m.w);
  return x >= r.x0 && x < r.x0 + r.w && z >= r.z0 && z < r.z0 + r.h;
};

function readOpen(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const v = window.localStorage.getItem(PREF);
    if (v === "1") return true;
    if (v === "0") return false;
  } catch {
    /* storage blocked: default open */
  }
  return true;
}

/** True at sm and up. Below it (a phone) the map is a full-screen sheet on tap, never an inline card. */
function useWide(): boolean {
  const [wide, setWide] = useState(() => (typeof window === "undefined" ? true : (window.matchMedia?.(WIDE).matches ?? true)));
  useEffect(() => {
    const q = window.matchMedia?.(WIDE);
    if (!q) return;
    const on = () => setWide(q.matches);
    on();
    q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, []);
  return wide;
}

// The full-screen sheet is opened from two places (the card's chip on wide screens, the phone's Map button), so its
// open flag lives here, outside React state.
let sheetOpen = false;
const sheetSubs = new Set<() => void>();
const setSheet = (v: boolean) => {
  if (sheetOpen === v) return;
  sheetOpen = v;
  for (const f of sheetSubs) f();
};
function useSheet(): boolean {
  return useSyncExternalStore(
    (f) => (sheetSubs.add(f), () => void sheetSubs.delete(f)),
    () => sheetOpen,
    () => false,
  );
}

/**
 * Stairs, two looks (not just a colour): LOCKED (foes remain) = a dark tile with a red outline and a cross;
 * OPEN = a solid amber tile with a dark down-chevron. Same size, different shape, so they read apart at 14px.
 */
function StairsMark({ x, z, open }: { x: number; z: number; open: boolean }) {
  const ox = px(x);
  const oz = px(z);
  return open ? (
    <g data-testid="minimap-stairs" data-stairs="open">
      <rect x={ox + 0.4} y={oz + 0.4} width={CELL - 0.8} height={CELL - 0.8} fill="#e2a04a" stroke="#f4efe2" strokeWidth={0.8} />
      <polygon points={`${ox + 1.3},${oz + 1.7} ${ox + CELL - 1.3},${oz + 1.7} ${ox + CELL / 2},${oz + CELL - 1.2}`} fill="#1a1410" />
    </g>
  ) : (
    <g data-testid="minimap-stairs" data-stairs="locked">
      <rect x={ox + 0.5} y={oz + 0.5} width={CELL - 1} height={CELL - 1} fill="#2a1512" stroke="#c4503c" strokeWidth={1} />
      <path d={`M${ox + 1.6},${oz + 1.6} L${ox + CELL - 1.6},${oz + CELL - 1.6} M${ox + CELL - 1.6},${oz + 1.6} L${ox + 1.6},${oz + CELL - 1.6}`} stroke="#c4503c" strokeWidth={1} fill="none" />
    </g>
  );
}

function MapSvg({ mini, win, floor, style, className }: { mini: Minimap; win: Rect; floor: number; style?: React.CSSProperties; className?: string }) {
  const stairs = mini.stairs;
  return (
    <svg
      role="img"
      aria-label={`Minimap, floor ${floor}: ${mini.seen} tiles explored, facing ${FACING[Math.round(((360 - mini.arrowDeg) % 360) / 90)]}, stairs ${stairs ? (stairs.open ? "found, open" : "found, locked: foes remain") : "not found yet"}${mini.foes.length ? `, foes in sight: ${mini.foes.map((f) => f.letter).join(", ")}` : ""}`}
      viewBox={`${px(win.x0)} ${px(win.z0)} ${px(win.w)} ${px(win.h)}`}
      // Sized by the window's own aspect ratio, and the dark backdrop is a rect INSIDE the viewBox (not the element's
      // background), so it is exactly the map: no empty band under or beside it, even when a max-size letterboxes the svg.
      style={{ aspectRatio: `${win.w} / ${win.h}`, ...style }}
      className={`block ${className ?? ""}`}
      shapeRendering="crispEdges"
      data-testid="minimap-svg"
      data-win={`${win.x0},${win.z0},${win.w},${win.h}`}
    >
      <rect x={px(win.x0)} y={px(win.z0)} width={px(win.w)} height={px(win.h)} fill="rgba(0,0,0,0.6)" data-testid="minimap-backdrop" />
      {mini.cells.map((c, i) =>
        c === "fog" || !inRect(mini, win, i) ? null : (
          <rect key={i} x={px(i % mini.w)} y={px(Math.floor(i / mini.w))} width={CELL} height={CELL} fill={FILL[c]} data-cell={c} />
        ),
      )}
      {stairs && <StairsMark x={stairs.x} z={stairs.z} open={stairs.open} />}
      {mini.foes.map((f) => (
        <g key={`${f.letter}-${f.x}-${f.z}`} data-testid="minimap-foe" data-letter={f.letter}>
          <polygon points={`${px(f.x) + CELL / 2},${px(f.z) + 0.4} ${px(f.x) + CELL - 0.4},${px(f.z) + CELL / 2} ${px(f.x) + CELL / 2},${px(f.z) + CELL - 0.4} ${px(f.x) + 0.4},${px(f.z) + CELL / 2}`} fill="#c4503c" stroke="#f4efe2" strokeWidth={0.6} />
          <text x={px(f.x) + CELL / 2} y={px(f.z) + CELL / 2 + 1.6} textAnchor="middle" fontSize={4.4} fill="#f4efe2">{f.letter}</text>
        </g>
      ))}
      <g transform={`translate(${px(mini.player.x) + CELL / 2} ${px(mini.player.z) + CELL / 2}) rotate(${mini.arrowDeg})`} data-testid="minimap-player" data-deg={mini.arrowDeg}>
        <polygon points={`0,${-CELL * 0.95} ${CELL * 0.7},${CELL * 0.65} 0,${CELL * 0.25} ${-CELL * 0.7},${CELL * 0.65}`} fill="#67b0c4" stroke="#f4efe2" strokeWidth={0.8} />
      </g>
    </svg>
  );
}

function Legend({ mini }: { mini: Minimap }) {
  return (
    <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-mute" data-testid="minimap-legend">
      <li className="flex items-center gap-1">
        <svg width="14" height="14" viewBox="-6 -6 12 12" aria-hidden>
          <polygon points="0,-5.5 4,3.5 0,1.5 -4,3.5" fill="#67b0c4" stroke="#f4efe2" strokeWidth="0.8" />
        </svg>
        You
      </li>
      <li className="flex items-center gap-1">
        <svg width="14" height="14" viewBox="0 0 6 6" aria-hidden>
          <StairsMark x={0} z={0} open={false} />
        </svg>
        Stairs, locked (foes remain)
      </li>
      <li className="flex items-center gap-1">
        <svg width="14" height="14" viewBox="0 0 6 6" aria-hidden>
          <StairsMark x={0} z={0} open />
        </svg>
        Stairs, open
      </li>
      <li className="flex items-center gap-1">
        <svg width="14" height="14" viewBox="0 0 6 6" aria-hidden>
          <polygon points="3,0.4 5.6,3 3,5.6 0.4,3" fill="#c4503c" stroke="#f4efe2" strokeWidth="0.6" />
        </svg>
        Foe you can see (letter)
      </li>
      <li className="text-sm">{mini.stairs ? "" : "Stairs not found yet. "}Dark = unexplored.</li>
    </ul>
  );
}

/**
 * Phone only (< 640px): the "Map" button. It sits in the bottom row above the move stick, in normal flow, so it is
 * never covered by (and never covers) the dream panel / log, even on a 375x667 screen where that panel fills the top.
 */
/** Phone landscape (§8): always-on explored-tiles inset, floor top-left corner. Hidden except landscape short screens (styles.css). */
export function LandscapeMinimapInset() {
  const run = useGame((s) => s.save.dreamRun);
  const save = useGame((s) => s.save);
  const map = useMemo(() => (run ? floorOf(run, save) : null), [run?.dungeon, run?.floor, run?.seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const mini = useMemo(() => (run && map ? minimapOf(run, map) : null), [run, map]);
  if (!run || !mini) return null;
  const win = focusWindow(mini.view, mini.player, INLINE.cols, INLINE.rows);
  return (
    <div className="minimap-landscape-inset pointer-events-none fixed top-2 left-2 z-30 rounded-card border border-line bg-ink/90 p-1" data-testid="minimap-landscape-inset">
      <MapSvg mini={mini} win={win} floor={run.floor} style={{ width: 147 }} />
    </div>
  );
}

/**
 * Task 103 (grid-combat §3.2): the live minimap mounted in the desktop combat
 * region (overlay DreamBar) — explored tiles, Alex's arrow, stairs and visible
 * foes from the current run, updating every press. Tap opens the full-floor
 * sheet (rendered by DungeonMinimap, whose inline card hides on desktop so the
 * map never shows twice). The region itself is display:none below 1024px.
 */
export function MinimapView() {
  const run = useGame((s) => s.save.dreamRun);
  const save = useGame((s) => s.save);
  const map = useMemo(() => (run ? floorOf(run, save) : null), [run?.dungeon, run?.floor, run?.seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const mini = useMemo(() => (run && map ? minimapOf(run, map) : null), [run, map]);
  if (!run || !mini) return null;
  const win = focusWindow(mini.view, mini.player, INLINE.cols, INLINE.rows);
  return (
    <button
      type="button"
      onClick={() => setSheet(true)}
      aria-haspopup="dialog"
      aria-label={`Minimap, floor ${run.floor}. Open the full floor map`}
      className="pointer-events-auto block max-w-full rounded-card border border-line bg-ink/95 p-1.5 text-left"
      data-testid="combat-minimap"
    >
      <span className="flex items-center justify-between gap-3 px-1 text-sm tracking-widest text-mute uppercase">
        <span>Map · F{run.floor}</span>
        <span aria-hidden>⤢</span>
      </span>
      <MapSvg mini={mini} win={win} floor={run.floor} style={{ width: win.w * INLINE.cellPx, maxWidth: "100%" }} />
    </button>
  );
}

export function MapButton() {
  return (
    <button
      type="button"
      onClick={() => setSheet(true)}
      aria-haspopup="dialog"
      className="pointer-events-auto min-h-11 rounded-card border border-line bg-ink/95 px-4 text-sm text-paper sm:hidden"
      data-testid="minimap-button"
    >
      Map ⤢
    </button>
  );
}

/**
 * rc5-bal9-minimap: the dungeon minimap.
 * - Wide screens: a card in the top-right column under the story card. It shows a fixed window of the floor centred on
 *   Alex (slides, never grows), collapsible, and falls back to the full-screen sheet if the dream panel leaves no room.
 * - Phones (< 640px): no card (the top corner is under the dream panel on a short phone); the MapButton opens a
 *   full-screen sheet with the whole floor, a legend and a large Close button.
 * Display only; the open/closed choice is a UI preference kept outside the save.
 */
export function DungeonMinimap() {
  const run = useGame((s) => s.save.dreamRun);
  const save = useGame((s) => s.save);
  const wide = useWide();
  const full = useSheet();
  const [open, setOpen] = useState(readOpen);
  const [room, setRoom] = useState<number | null>(null);
  const chip = useRef<HTMLButtonElement>(null);
  // The layout only depends on hall, floor, seed and the trace marker (same key DungeonFloor uses).
  const map = useMemo(
    () => (run ? floorOf(run, save) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [run?.dungeon, run?.floor, run?.seed, run ? floorOf(run, save).ents.find((e) => e.kind === "trace")?.id : ""],
  );
  const mini = useMemo(() => (run && map ? minimapOf(run, map) : null), [run, map]);

  // Wide only: how much room is there under the chip before the dream panel (so the card never covers it)?
  useEffect(() => {
    if (!wide) return;
    const measure = () => {
      const bottom = chip.current?.getBoundingClientRect().bottom;
      if (bottom == null) return;
      const panel = document.querySelector('[data-hud="dream-panel"]')?.getBoundingClientRect().top ?? null;
      const next = roomAbove(panel, bottom + 4, window.innerHeight);
      setRoom((prev) => (prev != null && Math.abs(prev - next) < 3 ? prev : next));
    };
    measure();
    const id = window.setInterval(measure, 250);
    window.addEventListener("resize", measure);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("resize", measure);
    };
  }, [wide]);

  // Full-screen sheet: Escape closes it (and is not passed on to the game's Esc / pause).
  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Escape") return;
      e.stopPropagation();
      e.preventDefault();
      setSheet(false);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [full]);
  // The sheet never outlives the dungeon (leaving the grid unmounts this).
  useEffect(() => () => setSheet(false), []);

  if (!run || !mini) return null;
  const win = focusWindow(mini.view, mini.player, INLINE.cols, INLINE.rows);
  const fits = wide && (room == null || fitsInline(room, win));
  const inline = wide && open && fits;
  const onChip = () => {
    if (!fits) {
      setSheet(true);
      return;
    }
    const next = !open;
    setOpen(next);
    try {
      window.localStorage.setItem(PREF, next ? "1" : "0");
    } catch {
      /* ignore */
    }
  };
  return (
    <>
      {wide && (
        <div
          // Task 103: on desktop the combat region mounts MinimapView instead, so this
          // inline card hides there (the full-floor sheet below stays available).
          className="pointer-events-auto max-w-full rounded-card border border-line bg-ink/95 p-1.5 lg:hidden"
          style={inline ? { width: win.w * INLINE.cellPx + 14 } : undefined}
          data-testid="minimap"
        >
          <button
            ref={chip}
            type="button"
            onClick={onChip}
            aria-expanded={inline}
            aria-haspopup={fits ? undefined : "dialog"}
            className="flex w-full items-center justify-between gap-3 px-1 text-sm tracking-widest text-mute uppercase"
            data-testid="minimap-toggle"
          >
            <span>Map · F{run.floor}</span>
            <span aria-hidden>{inline ? "–" : fits ? "+" : "⤢"}</span>
          </button>
          {inline && (
            <div className="mt-1" data-testid="minimap-body">
              <MapSvg mini={mini} win={win} floor={run.floor} style={{ width: win.w * INLINE.cellPx }} />
            </div>
          )}
        </div>
      )}
      {full && (
        // The dark area OUTSIDE the card is the close target: the sheet is a centred card with a visible margin on every
        // side (never edge to edge), and only a tap on the backdrop itself (not on the card) closes it.
        <div
          className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          data-testid="minimap-full"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSheet(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Floor ${run.floor} map`}
            className="flex max-h-full w-full max-w-xl flex-col gap-3 overflow-y-auto rounded-card border border-line bg-ink p-3 text-paper"
            data-testid="minimap-card"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm">
                Floor {run.floor} map <span className="text-mute">· {mini.seen} tiles explored</span>
              </p>
              <button
                type="button"
                autoFocus
                onClick={() => setSheet(false)}
                className="min-h-11 rounded-card border border-line bg-ink px-5 text-sm"
                data-testid="minimap-close"
              >
                Close
              </button>
            </div>
            <MapSvg mini={mini} win={mini.view} floor={run.floor} className="mx-auto w-full" style={{ maxWidth: mini.view.w * 24 }} />
            <Legend mini={mini} />
            <p className="text-center text-sm text-mute">Tap outside the card, press Close, or Esc to go back.</p>
          </div>
        </div>
      )}
    </>
  );
}
