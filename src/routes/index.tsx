import { QS_RAN } from "@/qs-loader"; // test-only PF quick start (?qs=...), localhost only; must stay first
import { createFileRoute } from "@tanstack/react-router";
import { Component, Suspense, lazy, useEffect, useMemo, useState, type ReactNode } from "react";

// Playtest-12 JS lazy load: GameApp (overlay + store + story data,
// the ~1.2 MB routes chunk) loads after the title shell paints
// instead of blocking first paint on mobile data. The 3D canvas
// chunk was already lazy inside GameApp.
// Playtest-15: a failed GameApp chunk used to throw to the router's
// generic error page (raw message, no retry). React.lazy caches a
// rejected import forever, so Retry must build a FRESH lazy
// component (new attempt), not just clear the error state — the
// old whole-UI boundary's Retry re-threw the same cached rejection
// instantly. ChunkBoundary below owns that: Retry re-imports,
// Reload restarts the page, text mode is the no-3D exit.
const loadGameApp = () =>
  import("@/game/GameApp").then((m) => ({ default: m.GameApp }));

class ChunkBoundary extends Component<
  { children: ReactNode; onRetry: () => void },
  { message: string | null }
> {
  state = { message: null as string | null };
  static getDerivedStateFromError(error: Error) {
    return { message: error.message || "The game files did not load." };
  }
  render() {
    if (this.state.message) {
      return (
        <main
          className="grid h-dvh place-items-center bg-ink px-6 text-center text-paper"
          role="alert"
          aria-label="Windy City Dreams could not load"
        >
          <section className="w-full max-w-md">
            <p className="text-sm tracking-widest text-amber uppercase">Chicago</p>
            <h1 className="mt-2 font-display text-4xl text-paper">Windy City Dreams</h1>
            <p className="mt-4 text-sm leading-relaxed text-mute">
              The game files did not finish loading. Your saves are kept in this browser and
              were not touched. Check your connection, then try again — if a new version was
              just published, reloading picks it up.
            </p>
            <p className="mt-2 text-sm text-mute">{this.state.message}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                autoFocus
                className="min-h-11 rounded-pill bg-amber px-5 font-medium text-ink"
                onClick={() => {
                  this.setState({ message: null });
                  this.props.onRetry();
                }}
              >
                Try loading again
              </button>
              <button
                type="button"
                className="min-h-11 rounded-pill border border-line px-5 text-paper"
                onClick={() => window.location.reload()}
              >
                Reload page
              </button>
              <a
                className="inline-flex min-h-11 items-center rounded-pill border border-line px-5 text-paper"
                href="/?text=1"
              >
                Text mode (no 3D)
              </a>
            </div>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const [on, setOn] = useState(false);
  const [attempt, setAttempt] = useState(0);
  // Fresh lazy per attempt: a rejected import is cached by
  // React.lazy, so reusing the component would re-throw forever.
  const GameApp = useMemo(() => lazy(loadGameApp), [attempt]);
  useEffect(() => setOn(true), []);
  // The quick-start loader already queued a reload: render nothing meanwhile. (A real use of QS_RAN, so
  // "sideEffects": false cannot tree-shake the loader module away.)
  if (QS_RAN) return null;
  if (!on) {
    return (
      <main className="grid h-dvh place-items-center bg-ink px-6 text-center text-paper">
        <div>
          <p className="text-sm tracking-widest text-amber uppercase">Chicago</p>
          <h1 className="mt-2 font-display text-4xl text-paper">Windy City Dreams</h1>
        </div>
      </main>
    );
  }
  return (
    <ChunkBoundary onRetry={() => setAttempt((a) => a + 1)}>
      <Suspense
        fallback={
          <main className="grid h-dvh place-items-center bg-ink px-6 text-center text-paper">
            <div>
              <p className="text-sm tracking-widest text-amber uppercase">Chicago</p>
              <h1 className="mt-2 font-display text-4xl text-paper">Windy City Dreams</h1>
              <p className="mt-3 text-sm text-mute" role="status">Loading the city…</p>
            </div>
          </main>
        }
      >
        <GameApp />
      </Suspense>
    </ChunkBoundary>
  );
}
