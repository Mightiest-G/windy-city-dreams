// Acts IX-X playable nodes (GM batch 3, tasks 163-171): converts act9-10.gen.ts
// scenes 217-293 into dialogue Line records (content.ts LINES) without altering
// verbatim canon prose. Each scene is a chain act9_s217, act9_s217_2, ... linked
// by `next`; the terminal line's Continue choice sets act{9,10}_sNNN_done and
// chains to the next scene (217 -> ... -> 293). Scene 293's terminal Continue
// has no next node: store.ts feeds it into playEnding (task 171), so the finale
// 288-293 plays before the ending summary card.
//
// Canon-review flags carried, not silently resolved (tasks 164/167/170):
// 219-221 are summary-only (one recap sentence each, no dialogue exists) and
// 283-285 are adapted (the shared L9989 paragraph split across the visits);
// both play exactly the gen prose, nothing invented. The Alexa choice at the
// end of scene 254 (after Death's question, L9160) offers the canon labels
// "Let her go" / "Hold on" (endings.data.ts ALEXA_CHOICE): Let her go plays
// scene 255's verbatim prose; Hold on has NO canon prose (Part 3 GAP), so it
// skips 255 (act9_s255_skipped) straight to scene 256 — branch flags and the
// existing chooseAlexa mechanics only (store.ts), no invented text.
//
// Deliberately not wired here: the gen focus scores / Stay-Help-Leave pop-ups.
// dialogue.gen.ts spec scenes stop at 77, so a wheel line for 217-293 could
// not be scored by pickFlavor, its flavor lines would be invented prose, and
// the endPopup path exits dialogue (popup.next = null), which would strand
// the chain. The scoring data stays preserved in act9-10.gen.ts for a later
// dialogue-spec pass; these nodes carry flag effects only, so no Dec 19
// combat/affinity/rounding lock is touched (task 178).
import { ACT9_10_SCENES, SCENE_286_SOFTENED, type Act910Scene } from "./act9-10.gen";
import { LET_GO_FLAG, REFUSE_RULE, SACRIFICE_FLAG } from "./endings.data";
import type { Line, Save } from "./types";

export type Act910NodeInfo = {
  scene: number;
  act: 9 | 10;
  title: string;
  status: Act910Scene["status"];
  /** First node of the scene (scenes.ts GROK_SCENES key / act910NodeId). */
  base: string;
  /** Last node of the scene; its choices set the done flag and chain on. */
  terminal: string;
  proseLines: number;
};

const baseId = (s: Act910Scene) => `act${s.act}_s${s.scene}`;
const nodeId = (s: Act910Scene, i: number) => (i === 0 ? baseId(s) : `${baseId(s)}_${i + 1}`);

export const ACT9_10_SCENE_NODES: readonly Act910NodeInfo[] = ACT9_10_SCENES.map((s) => ({
  scene: s.scene,
  act: s.act,
  title: s.title,
  status: s.status,
  base: baseId(s),
  terminal: nodeId(s, s.prose.length - 1),
  proseLines: s.prose.length,
}));

/** Chain entry (scene 217). Act VIII (216) has no playable node yet, so this is
 * opened directly (openTalk) until the 216 -> 217 hookup lands. */
export const ACT9_10_ENTRY_NODE = ACT9_10_SCENE_NODES[0]!.base;
/** Terminal node of scene 254: the Let her go / Hold on choice (task 167). */
export const ALEXA_CHOICE_NODE = ACT9_10_SCENE_NODES.find((n) => n.scene === 254)!.terminal;
/** Terminal node of scene 293: its Continue feeds playEnding (task 171). */
export const ACT9_10_ENDING_NODE = ACT9_10_SCENE_NODES.find((n) => n.scene === 293)!.terminal;

/** Scenes flagged for canon review; their gen prose plays verbatim meanwhile. */
export const ACT9_10_REVIEW = {
  summaryOnly: ACT9_10_SCENES.filter((s) => s.status === "summary-only").map((s) => s.scene),
  adapted: ACT9_10_SCENES.filter((s) => s.status === "adapted").map((s) => s.scene),
  /** No Hold-on branch prose exists in canon (Part 3 GAP); none is invented. */
  holdOnProseGap: true,
} as const;

function sceneLines(s: Act910Scene, nextScene: Act910Scene | null): Record<string, Line> {
  const out: Record<string, Line> = {};
  const base = baseId(s);
  s.prose.forEach((l, i) => {
    if (i < s.prose.length - 1) {
      // Prose blocks mix first-person narration with embedded dialogue and the
      // gen carries no speaker split, so the honest label is Narration (the
      // Conversation Log renders it italic, L7); text is character-verbatim.
      out[nodeId(s, i)] = { speaker: "Narration", text: l.text, next: nodeId(s, i + 1) };
      return;
    }
    if (s.scene === 254) {
      out[nodeId(s, i)] = {
        speaker: "Narration",
        text: l.text,
        choices: [
          {
            label: "Let her go",
            next: "act9_s255",
            effects: [{ op: "flag", id: `${base}_done` }],
          },
          {
            label: "Hold on",
            next: "act10_s256",
            effects: [
              { op: "flag", id: `${base}_done` },
              { op: "flag", id: "act9_s255_skipped" },
            ],
          },
        ],
      };
      return;
    }
    out[nodeId(s, i)] = {
      speaker: "Narration",
      text: l.text,
      choices: [
        {
          label: "Continue",
          ...(nextScene ? { next: baseId(nextScene) } : {}),
          effects: [{ op: "flag", id: `${base}_done` }],
        },
      ],
    };
  });
  return out;
}

export const ACT9_10_LINES: Record<string, Line> = Object.assign(
  {},
  ...ACT9_10_SCENES.map((s, i) => sceneLines(s, ACT9_10_SCENES[i + 1] ?? null)),
);

/**
 * Save-dependent variants over ACT9_10_LINES (content.ts resolveLine):
 * - Scene 254 terminal, replay: once the Alexa choice is made it is final
 *   (chooseAlexa is idempotent, toll/ledger once), so re-entering 254 offers
 *   a single Continue routing by the recorded branch instead of re-asking.
 * - Scene 286: the approved ADAPTED softened line (SCENE_286_SOFTENED) only
 *   when both Olivia turn-away flags are set; otherwise the verbatim L9989
 *   paragraph in ACT9_10_LINES plays (scenes.ts scene286Lines).
 * Returns undefined for every other node (the static record stands).
 */
export function resolveAct910Line(node: string, save: Save): Line | undefined {
  if (node === ALEXA_CHOICE_NODE) {
    const f = save.flags;
    const hold = Boolean(f[REFUSE_RULE.choiceHoldFlag] || f[REFUSE_RULE.refusedFlag]);
    const letGo = Boolean(f[LET_GO_FLAG] || f[SACRIFICE_FLAG]);
    if (!hold && !letGo) return undefined;
    const base = ACT9_10_LINES[node]!;
    return {
      ...base,
      choices: [
        {
          label: "Continue",
          next: hold ? "act10_s256" : "act9_s255",
          effects: [
            { op: "flag", id: "act9_s254_done" },
            ...(hold ? [{ op: "flag" as const, id: "act9_s255_skipped" }] : []),
          ],
        },
      ],
    };
  }
  if (node === "act10_s286" && SCENE_286_SOFTENED.requiresFlags.every((f) => save.flags[f])) {
    return { ...ACT9_10_LINES[node]!, speaker: "Olivia", text: SCENE_286_SOFTENED.text };
  }
  return undefined;
}
