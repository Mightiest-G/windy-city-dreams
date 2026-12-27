import { createFileRoute, notFound } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState } from "react";
import { bronzevilleAllowed } from "@/game/bronzeville-stage";

// TEST-ONLY staging route for Assets Dev's Bronzeville environment batch. Localhost / 127.0.0.1 only, like src/qs-loader.ts.
// Not linked from the game, not a SceneId, does not read or write the save. ?set=kit|facades|stations|street
// &focus=<asset_id>&yaw=<deg>&pitch=<deg>&dist=<x>&hud=0 (see src/game/bronzeville-stage.ts parseStage).
const View = lazy(() =>
  import("@/game/bronzeville-stage-view").then((m) => ({ default: m.BronzevilleStageView })),
);

export const Route = createFileRoute("/bronzeville")({
  // Bug459: outside dev (non-loopback host) this staging route is a 404,
  // not a rendered page. The component keeps the "Not available." fallback
  // for any path that reaches it without beforeLoad (SSR first paint).
  beforeLoad: () => {
    if (typeof window !== "undefined" && !bronzevilleAllowed(window.location.hostname))
      throw notFound();
  },
  component: Bronzeville,
});

function Bronzeville() {
  const [state, setState] = useState<"wait" | "ok" | "no">("wait");
  useEffect(() => setState(bronzevilleAllowed(window.location.hostname) ? "ok" : "no"), []);
  if (state === "wait") return null;
  if (state === "no") {
    return (
      <main className="grid h-dvh place-items-center bg-ink px-6 text-center text-paper">
        <p>Not available.</p>
      </main>
    );
  }
  return (
    <Suspense fallback={null}>
      <View />
    </Suspense>
  );
}
