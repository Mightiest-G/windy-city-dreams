import { CAST } from "./content";
import { wardById } from "./city";
import { sim } from "./input";
import { nearest } from "./logic";
import { HOODS, NINE } from "./neighborhoods";
import { unlockAudio } from "./audio";
import { useGame } from "./store";
import { assetUrl } from "./asset-url";
import type { Save } from "./types";

/**
 * One interact path for the Talk button, the E key and the prompt pill (playtest Oct 12 #1/#2/#9, Oct 18 #2).
 * The amber prompt used to be a plain <p>: clicking "Dream Factory" / "Step off" did nothing. With nothing in
 * range, say so instead of failing silently (the street extras are scenery; only named figures talk).
 */
export function interactNearest(): boolean {
  const st = useGame.getState();
  if (st.mode !== "play") return false;
  const hit = nearest(st.save.scene, st.save, sim.x, sim.z);
  if (!hit) {
    if (st.save.scene !== "dungeon") useGame.setState({ banner: NOBODY_NEAR });
    return false;
  }
  unlockAudio();
  if (hit.run === "talk" && hit.node) st.openTalk(hit.node);
  else if (hit.run === "travel" && hit.scene) st.travel(hit.scene, hit.door);
  else if (hit.run === "map") st.setMode("map");
  return true;
}

export const NOBODY_NEAR = "Nobody close enough. Walk up until a name shows above the buttons.";

/** Art the phone list and the L map open with; fetched once after the title so first opens aren't blank cards. */
export const PRELOAD_ART: readonly string[] = [
  "/art/districts/city.jpg",
  ...NINE.map((d) => d.img),
  ...CAST.map((c) => `/art/avatars/${c.id}.jpg`),
].map(assetUrl);

/** On the L, name the stop the rider picked (the far-north ward is called "Argyle"; the stop was Uptown). */
export function trainStopName(save: Pick<Save, "ward" | "mark">): string {
  const m = save.mark;
  const hood = m ? HOODS.find((h) => Math.hypot(h.x - m.x, h.z - m.z) < 1) : undefined;
  return hood ? `L to ${hood.name}` : wardById(save.ward).name;
}


/**
 * Escape (playtest Oct 18 #3; task 15): pause from play — including during a dungeon run —
 * close any panel otherwise, never skip the title card.
 */
export function escapeKey(): void {
  const st = useGame.getState();
  // Conversation Log: Esc closes the log first, never ends dialogue or opens Pause behind it.
  if (st.logOpen) {
    st.closeLog();
    return;
  }
  if (st.mode === "title") return;
  // 1-20 flaw: Esc in combat/dialogue/results fell through to closePanels(), which
  // dropped to "play" and orphaned the fight/dialogue. Those modes own Esc.
  if (st.mode === "combat" || st.mode === "dialogue" || st.mode === "popup" || st.mode === "results") return;
  if (st.mode === "play") st.setMode("pause");
  else st.closePanels();
}
