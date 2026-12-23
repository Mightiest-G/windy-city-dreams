import { QS_RAN } from "@/qs-loader"; // test-only PF quick start (?qs=...), localhost only; must stay first
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { GameApp } from "@/game/GameApp";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(true), []);
  // The quick-start loader already queued a reload: render nothing meanwhile. (A real use of QS_RAN, so
  // "sideEffects": false cannot tree-shake the loader module away.)
  if (QS_RAN) return null;
  if (!on) {
    return (
      <main className="grid h-dvh place-items-center bg-ink px-6 text-center text-paper">
        <div>
          <p className="text-xs tracking-widest text-amber uppercase">Chicago</p>
          <h1 className="mt-2 font-display text-4xl text-paper">Windy City Dreams</h1>
        </div>
      </main>
    );
  }
  return <GameApp />;
}
