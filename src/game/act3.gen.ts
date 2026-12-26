// GM batch 4, tasks 214-219: Act III scenes 78-82 and 84, verbatim canon prose.
// GENERATED from docs/story/WCD_Story_Prose.txt via scripts/midarc-prose.mjs
// (ranges: docs/story/wcd_home_and_midarc_prose_ranges.md Part 3; scene 83 is the
// existing amber_home gate in content.ts, so 84 follows it). Do not edit line text
// by hand: regenerate with rowsForScene(scene) and re-run
// scripts/batch4-act3.test.mjs, which asserts every line is a verbatim substring
// of its prose range (quote-normalized). No invented prose, wheel flavors, or
// affinity: terminal Continue sets only the scene done flag.
//
// INTEGRATION (parent: content.ts / logic.ts / scenes.ts GROK_SCENES):
//   import { ACT3_SCENES, buildAct3Lines } from "./act3.gen";
//   - Spread buildAct3Lines() into LINES (homeChain/act2Chain node pattern:
//     first node act3_s078, then act3_s078_2, act3_s078_3, ...; each non-terminal
//     node has next, the terminal node has choices:[Continue] with effects
//     [{op:"flag", id:"act3_s078_done"}] and no next, ending the dialogue).
//   - Map GROK_SCENES act3_s078:78, act3_s079:79, act3_s080:80, act3_s081:81,
//     act3_s082:82, act3_s084:84 (nodeId -> scene on each ACT3_SCENES entry).
//   - Gate triggers on the previous scene's terminalFlag (act3_sNNN_done);
//     scene 84 follows the scene 83 amber_home gate, not act3_s082_done alone.
//   - ACT3_SCENES[i].lines rows are {speaker, text, srcLine} (srcLine = prose
//     file line); explicit "Name: \"...\"" text labels live in speaker, text is
//     the verbatim quoted remainder. Speaker labels follow dialogue tags/context
//     (81/82 Alexa, 82 Mom + Amber/Sarah/Anya texts); see midarc-prose.mjs header.

export type Act3Line = { speaker: string; text: string; srcLine: number };
export type Act3Scene = {
  scene: number;
  /** First dialogue node id, e.g. "act3_s078" (GROK_SCENES key). */
  nodeId: string;
  title: string;
  /** Inclusive [start, end] lines in docs/story/WCD_Story_Prose.txt. */
  proseRange: [number, number];
  /** Flag set by the terminal Continue, e.g. "act3_s078_done". */
  terminalFlag: string;
  lines: Act3Line[];
};
/** Structural subset of types.ts Line, so this file imports nothing (no cycle). */
export type Act3NodeLine = {
  speaker: string;
  text: string;
  next?: string;
  choices?: { label: string; effects: { op: "flag"; id: string }[] }[];
};

export const ACT3_SCENES: readonly Act3Scene[] = [
  {"scene":78,"nodeId":"act3_s078","title":"Downtown café — Helping Amber","proseRange":[3452,3467],"terminalFlag":"act3_s078_done","lines":[{"speaker":"Alex","text":"By mid-afternoon, I was knee-deep in trying to salvage Amber’s pitch for her eco-friendly lingerie line. We sat in a bustling café, her sketches spread across the table.","srcLine":3452},{"speaker":"Amber","text":"\"I just don’t get it. Investors love the concept, but they keep saying it’s ‘too niche.’ It’s like they want me to compromise the entire vision.\"","srcLine":3455},{"speaker":"Alex","text":"\"Maybe we lean into the niche instead of shying away. Play up the exclusivity, make it feel like they’re investing in something groundbreaking.\"","srcLine":3458},{"speaker":"Alex","text":"Her eyes lit up, and for a moment, I felt a flicker of pride.","srcLine":3461},{"speaker":"Amber","text":"\"You know, that’s… actually not a bad idea, Alex.\"","srcLine":3464},{"speaker":"Alex","text":"I nodded, though my brain was already moving onto the next thing: Sarah’s campaign speech.","srcLine":3467}]},
  {"scene":79,"nodeId":"act3_s079","title":"Sarah's office — Improving her campaign speech","proseRange":[3473,3485],"terminalFlag":"act3_s079_done","lines":[{"speaker":"Alex","text":"An hour later, I was in Sarah’s tiny office, buried in papers.","srcLine":3473},{"speaker":"Sarah","text":"\"You think this rewrite will resonate more with the community?\"","srcLine":3476},{"speaker":"Alex","text":"\"It’s less about what you want to say and more about what they need to hear. Focus on their struggles. You’ve got the passion; now show them you understand their pain.\"","srcLine":3479},{"speaker":"Alex","text":"She stared at me for a long moment, then nodded.","srcLine":3482},{"speaker":"Sarah","text":"\"Alright. Let’s try it your way.\"","srcLine":3485}]},
  {"scene":80,"nodeId":"act3_s080","title":"Track — Supporting Jess","proseRange":[3491,3506],"terminalFlag":"act3_s080_done","lines":[{"speaker":"Alex","text":"By the time I made it to the track field to meet Jess, I was running on fumes. She was doing laps, her determination evident in every stride.","srcLine":3491},{"speaker":"Jess","text":"\"You look like hell, Alex.\"","srcLine":3494},{"speaker":"Alex","text":"\"Thanks. That’s just the motivation I needed.\"","srcLine":3497},{"speaker":"Alex","text":"She smirked, tossing me a water bottle.","srcLine":3500},{"speaker":"Jess","text":"\"You’ve been putting in work. Don’t think I haven’t noticed.\"","srcLine":3503},{"speaker":"Alex","text":"Her words were like water in a desert, a small spark of validation breaking through the exhaustion.","srcLine":3506}]},
  {"scene":81,"nodeId":"act3_s081","title":"Alex's bedroom — Another exhausted night","proseRange":[3512,3521],"terminalFlag":"act3_s081_done","lines":[{"speaker":"Alex","text":"As the day turned into night, I collapsed onto my bed, staring at the ceiling.","srcLine":3512},{"speaker":"Alexa","text":"\"You’re gonna burn out, you know.\"","srcLine":3515},{"speaker":"Alex","text":"\"Maybe. But at least I’ll go down trying.\"","srcLine":3518},{"speaker":"Alex","text":"Sleep claimed me before I could hear her response.","srcLine":3521}]},
  {"scene":82,"nodeId":"act3_s082","title":"Kitchen — Morning with Mom","proseRange":[3527,3569],"terminalFlag":"act3_s082_done","lines":[{"speaker":"Alex","text":"The alarm blared obnoxiously, pulling me from the shallowest sleep I’d ever had. I fumbled to shut it off, only to realize it wasn’t my alarm at all. It was my phone, vibrating with a series of incoming texts.","srcLine":3527},{"speaker":"Alexa","text":"\"Rise and shine, overachiever. Looks like your fan club is already demanding your attention.\"","srcLine":3530},{"speaker":"Alex","text":"I groaned, rubbing my face as I squinted at the screen.","srcLine":3533},{"speaker":"Amber","text":"\"Investor pitch is tomorrow. Can you double-check the presentation?\"","srcLine":3536},{"speaker":"Sarah","text":"\"Can we review the speech again? I’m still not happy with the tone.\"","srcLine":3539},{"speaker":"Anya","text":"\"Jam session today. Need someone to film for me. You down?\"","srcLine":3542},{"speaker":"Alex","text":"\"I need coffee for this.\"","srcLine":3545},{"speaker":"Alex","text":"As I stumbled into the kitchen, my mom raised an eyebrow at me over her cup of tea.","srcLine":3548},{"speaker":"Mom","text":"\"You look like you haven’t slept in days.\"","srcLine":3551},{"speaker":"Alex","text":"\"Because I haven’t.\"","srcLine":3554},{"speaker":"Mom","text":"\"Let me guess. You’re busy trying to impress all those girls you’ve been running around with?\"","srcLine":3557},{"speaker":"Alex","text":"I nearly choked on my coffee.","srcLine":3560},{"speaker":"Alex","text":"\"What? No! It’s not like that.\"","srcLine":3563},{"speaker":"Mom","text":"\"Mmhmm. Sure it’s not. Just don’t forget to take care of yourself, Alex. You can’t pour from an empty cup.\"","srcLine":3566},{"speaker":"Alex","text":"I waved her off, though her words stuck with me as I headed back to my room to tackle the day.","srcLine":3569}]},
  {"scene":84,"nodeId":"act3_s084","title":"Community center — Sarah's speech","proseRange":[3599,3620],"terminalFlag":"act3_s084_done","lines":[{"speaker":"Alex","text":"Next, I found myself at the community center with Sarah, going over yet another draft of her speech.","srcLine":3599},{"speaker":"Sarah","text":"\"This still feels too polished. I want it to sound authentic, like I’m really connecting with people.\"","srcLine":3602},{"speaker":"Alex","text":"\"Okay, let’s strip it down. Talk to me about why you care so much. Forget the fancy words—what’s your gut telling you to say?\"","srcLine":3605},{"speaker":"Alex","text":"She paused, her stern expression softening.","srcLine":3608},{"speaker":"Sarah","text":"\"I just… I want them to know I’m fighting for them, not for me. That their struggles matter.\"","srcLine":3611},{"speaker":"Alex","text":"\"Then say that. Simple. Direct. Honest.\"","srcLine":3614},{"speaker":"Alex","text":"She nodded, her lips curving into a small, rare smile.","srcLine":3617},{"speaker":"Sarah","text":"\"You’re not half bad at this, Alex.\"","srcLine":3620}]},
];

/** Node id for line i of a scene: act3_s078, act3_s078_2, ... (homeChain pattern). */
export const act3NodeId = (scene: Act3Scene, i: number): string =>
  i === 0 ? scene.nodeId : `${scene.nodeId}_${i + 1}`;

/** All six chains as a LINES-ready record; terminal Continue sets terminalFlag only. */
export function buildAct3Lines(): Record<string, Act3NodeLine> {
  const out: Record<string, Act3NodeLine> = {};
  for (const scene of ACT3_SCENES) {
    scene.lines.forEach((line, i) => {
      out[act3NodeId(scene, i)] =
        i < scene.lines.length - 1
          ? { speaker: line.speaker, text: line.text, next: act3NodeId(scene, i + 1) }
          : {
              speaker: line.speaker,
              text: line.text,
              choices: [{ label: "Continue", effects: [{ op: "flag", id: scene.terminalFlag }] }],
            };
    });
  }
  return out;
}
