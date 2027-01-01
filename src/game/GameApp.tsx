import { Component, Suspense, lazy, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
// Playtest-21: context-loss first — its capture key gate must
// register before any overlay keydown handler exists.
import { useContextLost, useContextStalled } from "./context-loss";
import { attachInput, setProbeKeys, sim } from "./input";
import { Overlay } from "./overlay";
import { useGame } from "./store";
import { webglOffReason, webglSupported } from "./perf";
import { downloadSaveExport } from "./save-slots";

// Playtest-4: three.js/world in a lazy chunk (world-canvas.tsx), mounted after
// first paint so the title is interactive before the 3D code arrives.
// Playtest-15: the lazy component is built per attempt inside
// GameApp — React.lazy caches a rejected import, so the boundary's
// Retry used to re-throw the same chunk failure forever.
const loadWorldCanvas = () => import("./world-canvas");

/**
 * Whole-UI error boundary (playtest-4). Any render crash anywhere — canvas,
 * overlay, panels — lands here with a way back (Retry remounts the game,
 * Reload restarts the page) and a way out for the save (Export downloads the
 * save file), instead of a dead message. The save itself lives in
 * localStorage slots, untouched by a render crash.
 */
class Boundary extends Component<
  { children: ReactNode; onRetry?: () => void },
  { message: string | null; note: string | null }
> {
  state = { message: null as string | null, note: null as string | null };
  static getDerivedStateFromError(error: Error) {
    return { message: error.message || "The city failed to draw." };
  }
  render() {
    if (this.state.message) {
      return (
        <main
          className="grid h-dvh place-items-center bg-ink px-6 text-paper"
          role="alert"
          aria-label="Windy City Dreams hit an error"
        >
          <section className="w-full max-w-md rounded-card border border-line bg-ink-2 p-6 text-center">
            <h1 className="font-display text-3xl">Something broke</h1>
            <p className="mt-3 text-sm leading-relaxed text-mute">
              The game hit an error and stopped drawing. Your saves are kept in this browser and
              were not touched.
            </p>
            <p className="mt-2 text-sm text-mute">{this.state.message}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                autoFocus
                className="min-h-11 rounded-pill bg-amber px-5 font-medium text-ink"
                onClick={() => { this.setState({ message: null, note: null }); this.props.onRetry?.(); }}
              >
                Retry
              </button>
              <button
                type="button"
                className="min-h-11 rounded-pill border border-line px-5 text-paper"
                onClick={() => window.location.reload()}
              >
                Reload page
              </button>
              <button
                type="button"
                className="min-h-11 rounded-pill border border-line px-5 text-paper"
                onClick={() =>
                  this.setState({
                    note: downloadSaveExport()
                      ? "Save file downloaded. Keep it somewhere safe."
                      : "No saves found to export.",
                  })
                }
              >
                Export saves
              </button>
            </div>
            {this.state.note && (
              <p className="mt-3 text-sm text-mute" role="status">
                {this.state.note}
              </p>
            )}
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}

/**
 * Offline shell (playtest-4, reporting playtest-6/8/9): register the service
 * worker in production only. Registration/install failures are logged and
 * kept on window.__wcdSwFailures instead of swallowed, so a broken offline
 * shell is diagnosable; the game itself runs the same without it.
 */
function registerServiceWorker() {
  if (!import.meta.env.PROD) return;
  if (!("serviceWorker" in navigator)) return;
  if (window.location.protocol !== "https:" && window.location.hostname !== "localhost") return;
  navigator.serviceWorker.addEventListener("message", (e) => {
    if (e.data?.type === "wcd-sw-install" && Array.isArray(e.data.failures)) {
      // Playtest-8: an empty list clears the note — a clean install after
      // a failed one used to leave the stale warning up for the session.
      (window as unknown as { __wcdSwFailures?: string[] }).__wcdSwFailures = e.data.failures;
      // Playtest-7: surface it in the UI (title screen note), not only the
      // console — a player whose offline shell is incomplete should know
      // before the train tunnel, not after.
      window.dispatchEvent(new CustomEvent("wcd-sw-failures", { detail: e.data.failures }));
      if (e.data.failures.length)
        console.warn("[wcd] offline shell incomplete, missing:", e.data.failures.join(", "));
    }
  });
  navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" })
    .then((reg) => {
      // Ask the NEWEST worker first (playtest-9): installing/waiting is
      // the incoming build; reg.active is the OLD worker on an update
      // visit and its status described the previous build. The old
      // active-first order raced — when an update was already waiting
      // at register() time, updatefound never fired again and the stale
      // answer stood for the session. Re-ask on controllerchange too,
      // so a worker that takes over mid-session reports its own status.
      const ask = () =>
        (reg.installing ?? reg.waiting ?? reg.active)?.postMessage({ type: "wcd-sw-status" });
      ask();
      navigator.serviceWorker.addEventListener("controllerchange", ask);
      reg.addEventListener("updatefound", () => {
        const worker = reg.installing;
        worker?.addEventListener("statechange", () => {
          if (worker.state === "installed" || worker.state === "activated") ask();
        });
      });
    })
    .catch((err) => console.warn("[wcd] offline shell registration failed:", err));
}

export function GameApp() {
  const [canvasOn, setCanvasOn] = useState(false);
  const [canvasAttempt, setCanvasAttempt] = useState(0);
  const WorldCanvas = useMemo(() => lazy(loadWorldCanvas), [canvasAttempt]);
  // Playtest-12: WebGL context loss (GPU reset / long background)
  // shows a banner with exits instead of a frozen black canvas.
  // Playtest-21: shared flag (context-loss.ts) gates input/entry
  // everywhere; the overlay goes inert and focus moves to the
  // banner's Reload, then back to where it was on restore.
  const contextLost = useContextLost();
  const contextStalled = useContextStalled();
  const [exportNote, setExportNote] = useState<string | null>(null);
  const focusBeforeLoss = useRef<HTMLElement | null>(null);
  // Playtest-22: track focus as it happens. Reading activeElement
  // in the loss effect raced the inert commit, which had already
  // blurred the focused control to <body> — restore never fired.
  useEffect(() => {
    const onIn = (e: FocusEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && t !== document.body && !t.closest?.("[data-context-banner]")) {
        focusBeforeLoss.current = t;
      }
    };
    document.addEventListener("focusin", onIn);
    return () => document.removeEventListener("focusin", onIn);
  }, []);
  useEffect(() => {
    if (contextLost) {
      setExportNote(null);
      document.querySelector<HTMLElement>("[data-context-reload]")?.focus();
    } else {
      // Restore: the pre-loss control if it is still live, else
      // the first live overlay control — never strand on <body>
      // when Reload unmounts under focus.
      const prev = focusBeforeLoss.current;
      focusBeforeLoss.current = null;
      const usable = (n: HTMLElement | null | undefined): n is HTMLElement =>
        !!n && document.contains(n) && !n.closest("[inert]") &&
        !n.closest('[aria-hidden="true"]') &&
        !(n as HTMLButtonElement).disabled && n.getClientRects().length > 0 &&
        // Playtest-24 focus fallback: rects alone matched
        // visibility:hidden / opacity-0 controls (e.g. stacked
        // Sleep/Next-phase slot) — focus landed invisible.
        getComputedStyle(n).visibility !== "hidden";
      if (usable(prev)) prev.focus();
      else if (document.activeElement === document.body || !document.contains(document.activeElement)) {
        const fallback = [...document.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]")]
          .find((n) => usable(n) && !n.closest("[data-context-banner]"));
        fallback?.focus();
      }
    }
  }, [contextLost]);
  const webgl = webglSupported();
  useEffect(() => {
    // Playtest-15 shell watchdog (__root.tsx): the game booted, so
    // the fallback must never appear — and hide it if a slow load
    // already revealed it before this chunk arrived.
    (window as unknown as { __wcdBooted?: boolean }).__wcdBooted = true;
    const fb = document.getElementById("wcd-shell-fallback");
    if (fb) fb.style.display = "none";
    const detach = attachInput();
    if (import.meta.env.DEV) {
      window.__controlsTest = {
        getYaw: () => sim.yaw,
        getSpeed: () => sim.speed,
        setKeys: setProbeKeys,
        getX: () => sim.x,
        getZ: () => sim.z,
      };
    }
    // Load the save once per page. A remount must not reload it over a game in progress.
    if (!useGame.persist.hasHydrated()) void useGame.persist.rehydrate();
    registerServiceWorker();
    // Mount the 3D chunk after first paint (title first on mobile data).
    const idle = window.setTimeout(() => setCanvasOn(true), 60);
    return () => {
      window.clearTimeout(idle);
      detach();
      if (import.meta.env.DEV) delete window.__controlsTest;
    };
  }, []);

  return (
    <Boundary onRetry={() => setCanvasAttempt((a) => a + 1)}>
      <div className={`game-root relative h-dvh w-full overflow-hidden bg-ink font-sans text-paper ${webgl ? "" : "flex flex-col"}`}>
        {contextLost && (
          <div
            className="absolute inset-x-0 top-0 z-50 max-h-[calc(100dvh-1rem)] overflow-y-auto bg-ink-2 px-4 py-3 text-center text-sm text-paper"
            role="alert"
            data-context-banner=""
            onKeyDown={(e) => {
              // Playtest-22 banner Tab trap: cycle the banner exits
              // only; the inert overlay is skipped by Tab anyway,
              // but focus must not wander to shell/browser stops
              // and back with no word.
              if (e.code !== "Tab") return;
              const list = [...e.currentTarget.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]")]
                .filter((n) => n.getClientRects().length > 0);
              if (!list.length) return;
              const i = list.indexOf(document.activeElement as HTMLElement);
              e.preventDefault();
              list[e.shiftKey ? (i <= 0 ? list.length - 1 : i - 1) : i === list.length - 1 || i < 0 ? 0 : i + 1].focus();
            }}
          >
            <p id="wcd-context-reason" className="mx-auto max-w-2xl">
              {contextStalled
                ? "3D view reset and has not come back. Controls are held — reload, or continue in text mode. Any save in this browser is untouched; reloading restarts from your last save, if you have one."
                : "3D view reset. Trying to restore it — controls are held until it returns. Any save in this browser is untouched; reloading restarts from your last save, if you have one."}
            </p>
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                data-context-reload=""
                aria-describedby="wcd-context-reason"
                className="min-h-11 rounded-pill bg-amber px-5 font-medium text-ink"
                onClick={() => window.location.reload()}
              >
                Reload page
              </button>
              <a
                className="inline-flex min-h-11 items-center rounded-pill border border-line px-5 text-paper"
                href="?text=1"
              >
                Continue in text mode
              </a>
              <button
                type="button"
                className="min-h-11 rounded-pill border border-line px-5 text-paper"
                onClick={() =>
                  setExportNote(
                    downloadSaveExport()
                      ? "Save file downloaded. Keep it somewhere safe."
                      : "No saves found to export.",
                  )
                }
              >
                Export saves
              </button>
            </div>
            {exportNote && (
              <p className="mt-2 text-sm text-mute" role="status">
                {exportNote}
              </p>
            )}
          </div>
        )}
        {webgl ? (
          canvasOn && (
            <Suspense fallback={null}>
              <WorldCanvas />
            </Suspense>
          )
        ) : (
          // WebGL-less fallback (playtest-4): text / screen-reader mode. The
          // overlay — title, dialogue, phone, map travel, panels — is DOM and
          // keeps working by button and keyboard; only the 3D view is absent.
          // Playtest-11: the banner is IN FLOW above the overlay, not an
          // absolute z-30 strip over the HUD top cards / title.
          <div
            className="z-30 max-h-[38dvh] shrink-0 overflow-y-auto bg-ink-2 px-4 py-3 text-center text-sm text-paper"
            role="alert"
            data-text-banner=""
          >
            <p>
              {webglOffReason() === "text"
                ? "Text mode is on (you chose it with ?text=1 — remove that from the address for the 3D view)."
                : webglOffReason() === "forced"
                  ? "3D view is off (?webgl=0 in the address). Text mode is on."
                  : "3D view unavailable — this browser or device could not start WebGL. Text mode is on:"}{" "}
              Story, dialogue, phone, map travel and panels still work with buttons and keyboard.
              Walking between places uses the map's travel options.
            </p>
            <button
              type="button"
              className="mt-2 min-h-11 rounded-pill border border-line px-5 text-paper"
              onClick={() =>
                setExportNote(
                  downloadSaveExport()
                    ? "Save file downloaded. Keep it somewhere safe."
                    : "No saves found to export.",
                )
              }
            >
              Export saves
            </button>
            {exportNote && (
              <p className="mt-2 text-sm text-mute" role="status">
                {exportNote}
              </p>
            )}
          </div>
        )}
        {webgl ? (
          // Playtest-21: inert while graphics lost — title/dialogue/
          // panels cannot be entered or advanced blind; the banner
          // exits above stay live.
          <div inert={contextLost} className="contents">
            <Overlay />
          </div>
        ) : (
          // Playtest-11: overlay gets the space BELOW the text banner,
          // so HUD/title/dialogue never slide under it.
          <div className="relative min-h-0 flex-1">
            <Overlay />
          </div>
        )}
      </div>
    </Boundary>
  );
}
