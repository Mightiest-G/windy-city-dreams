import type { CharacterId, Choice, Effect, Line, Save, Slot } from "./types";
import { jobEffects, jobPay, openDistrictQuests, openJobs, questOfferEffects, workLevel, workShifts } from "./neighborhoods";

export const ZERO_RANKS: Record<CharacterId, number> = {
  riley: 0,
  amber: 0,
  lily: 0,
  anya: 0,
  jess: 0,
  sarah: 0,
  olivia: 0,
};

const NEED = [0, 6, 12, 18, 26, 34, 44, 54, 66, 78];
const COST = [8, 8, 10, 10, 12, 12, 14, 14, 16, 18];

type Beat = { text: string; yes: string; no: string };

const SLOTS: Record<CharacterId, Slot[]> = {
  riley: ["morning", "afternoon", "evening", "night"],
  amber: ["afternoon", "evening", "night"],
  lily: ["morning", "afternoon", "evening", "night"],
  anya: ["afternoon", "evening", "night"],
  jess: ["early", "morning", "evening"],
  sarah: ["afternoon", "evening", "night"],
  olivia: ["afternoon", "evening", "night"],
};

const NAMES: Record<CharacterId, string> = {
  riley: "Riley",
  amber: "Amber",
  lily: "Lily",
  anya: "Anya",
  jess: "Jess",
  sarah: "Sarah",
  olivia: "Olivia",
};

const BEATS: Record<CharacterId, Beat[]> = {
  riley: [
    { text: "You showed. Camera's hot. Don't tell me to be careful, and don't stand there like a hostage.", yes: "Point it at me.", no: "Not the lens." },
    { text: "I want a stunt and a person in the same hour. Most people only do one. Which are you today?", yes: "Both. Briefly.", no: "Just the stunt." },
    { text: "Cut. That take was ugly, which means it was real. Say one true thing before I roll again.", yes: "I came because I wanted to.", no: "Make it funnier." },
    { text: "I didn't post the last one. I hate how much I don't hate that. Don't make a speech about growth.", yes: "I won't post it either.", no: "It would have done numbers." },
    { text: "Get in. I drive. You can still say left and right. If you say be careful I will put you out at a light.", yes: "Drive.", no: "I'll walk." },
    { text: "This hour isn't a thumbnail. I'm annoyed that I wanted it. Sit in the shot without performing.", yes: "I'll sit.", no: "Then roll it." },
    { text: "I filmed you badly on purpose. It can't go up if it's useless. That's the nicest thing I do.", yes: "Keep it useless.", no: "Fix the framing." },
    { text: "The bag is in the room. Not closed. Don't reach for it. If you reach, we're a channel again.", yes: "I won't reach.", no: "Hand me the camera." },
    { text: "Nothing went up today. I'm furious and lighter. Don't congratulate me. That's a worse post.", yes: "Then I won't.", no: "You should explain it online." },
    { text: "Camera stays down. I'm only saying this once, and if you clip it I will deny the take. I wanted you here. That's the whole video.", yes: "I'm here.", no: "Say it to the lens." },
  ],
  amber: [
    { text: "Four minutes. Stand where I point. Don't compliment the struggle and don't waste the tape.", yes: "I'm standing.", no: "I only came to talk." },
    { text: "Silence isn't free. If you're going to hover, be useful or be gone.", yes: "Tell me the job.", no: "I'll hover." },
    { text: "The hem is wrong. I will not pretend it isn't. Hold still while I fix the thing, not you.", yes: "Hold still.", no: "It's fine, ship it." },
    { text: "Again. Hoodie stays. This is still not a personality test. Dignity is not a size.", yes: "Dignity. No pitch.", no: "Pitch me anyway." },
    { text: "Get in the car. I don't circle the block for romance. I circle it because the meter is a thief.", yes: "Get in.", no: "I'll take the L." },
    { text: "I'm eating. There is no line to sell in this bite. If you bring one, I go back to email.", yes: "Just the bite.", no: "How's the launch?" },
    { text: "A supplier flaked. I don't want comfort. I want hands. Fold this, don't narrate it.", yes: "Hands.", no: "That sucks, though." },
    { text: "I almost said sorry. I turned it into a number instead. Don't collect the sorry. It isn't ready.", yes: "Keep the number.", no: "Say the sorry." },
    { text: "The tape is in the bag. I am not softer. I am off the clock for one hour and I already regret the sentence.", yes: "Then we won't work.", no: "Put the tape back to work." },
    { text: "No product. I sat down. I hate that it was worth it. Don't quote me, and don't be late next time.", yes: "Worth it.", no: "We should monetize the hour." },
  ],
  lily: [
    { text: "Sorry. The chair's clean, I think. Sorry if it isn't. You can sit. I'll apologize if you do.", yes: "I'll sit. You don't have to be sorry.", no: "You should get a better chair." },
    { text: "I dropped the card. Don't fix my life. Just tell me if you see a bus pass shaped like a mistake.", yes: "We'll look. No rescue.", no: "You need a system." },
    { text: "It's a rom-com. I'm not defending it. I like the part where nobody performs being fine. Sorry.", yes: "Watch it with you.", no: "Those movies lie." },
    { text: "Scrapbook page. Don't look at the corner, it's ugly. I wasn't going to show you. Sorry that I did.", yes: "The ugly corner can stay.", no: "Crop it." },
    { text: "Walk with me. Not a rescue. If I say sorry for the pace, ignore that one.", yes: "I'll match your pace.", no: "We should hurry." },
    { text: "I went a whole block without sorry. Then I said it to a pigeon. Don't clap. I'll relapse.", yes: "No clap.", no: "You should practice not saying it." },
    { text: "Someone was rude at the register. I didn't answer. I'm not asking you to answer for me.", yes: "Then I won't.", no: "You should have told them off." },
    { text: "I kept the job thing secret. Here it is: I might still have it. Don't turn that into a plan.", yes: "No plan.", no: "Let's make a plan." },
    { text: "Stay. Not as a favor. I practiced the sentence in the laundry and it came out crooked. This is the straight one.", yes: "I'll stay.", no: "Only if you need help." },
    { text: "The sorry can stay in my pocket. I'm asking you to come back. That's the whole request. No apology attached.", yes: "I'll come back.", no: "Say sorry if you need to." },
  ],
  anya: [
    { text: "Unfinished. Don't call it a hobby, and don't name anyone who isn't in the room. There isn't anyone else in the room.", yes: "I'll listen.", no: "Make it a single." },
    { text: "I'm reading the room, not you. If you perform, the room gets loud. Sit like furniture that chose to.", yes: "I'll be quiet.", no: "Tell me what you see." },
    { text: "No plan. The city will play it back if we let it. Time is a suggestion. Don't correct it.", yes: "No plan.", no: "We should book a room." },
    { text: "Wrong note. I'm keeping it. Correctness is how songs die in other people's mouths.", yes: "Keep the wrong note.", no: "Tune it." },
    { text: "I'll drive and I won't pick a destination. If you need a point, you're in the wrong car.", yes: "Drive nowhere.", no: "Pick a point." },
    { text: "The band is almost. That's not a tragedy yet. Don't appoint a manager. Especially not yourself.", yes: "No manager.", no: "You need someone to book it." },
    { text: "Silence that isn't empty. Most people fill it so they don't have to hear the song. Don't.", yes: "I can hear it.", no: "Say what it means." },
    { text: "If you call this content I will stop mid-phrase. It isn't a post. It's a room.", yes: "It's a room.", no: "It would travel online." },
    { text: "This one might be gone by morning. That's allowed. Stay for the version that exists now.", yes: "This version.", no: "Record it before it goes." },
    { text: "For you. Not a set. If you clap like an audience I stop. The song doesn't pay. It doesn't have to.", yes: "I won't clap.", no: "It should pay." },
  ],
  jess: [
    { text: "Warm up or leave. If you're late, you're absent. I don't do speeches before the set.", yes: "Warm up.", no: "I'll watch." },
    { text: "I missed the split. So I'm running it again. That's the philosophy. Don't offer me rest.", yes: "Again.", no: "You should rest." },
    { text: "You almost said easy. Don't. A setback is a rep, not a feeling I need translated.", yes: "Then run it.", no: "Easy is allowed." },
    { text: "Count breaths if you have to count something. Not seconds. Seconds make me a religion.", yes: "Breaths.", no: "What was the time?" },
    { text: "I can eat. That's the date. I'll drive us to the track after, and dawn is not optional.", yes: "Eat, then the track.", no: "Skip the track." },
    { text: "Bad session. I'm still here. If you flinch I'll pretend you aren't. Stay through the ugly one.", yes: "I'll stay.", no: "Stop while it's bad." },
    { text: "There's a limp. You can see it. I'm finishing anyway. Don't narrate the limp.", yes: "I see it. I'll shut up.", no: "Sit the next one out." },
    { text: "No medal talk. If the only version of me you like has a podium, leave before the cooldown.", yes: "No podium.", no: "You'll make it anyway." },
    { text: "Recovery is still training. You can sit in it. You cannot call it a day off.", yes: "I'll sit in it.", no: "Take the day." },
    { text: "The miss scared me. That's new, and I'm saying it once. Then the shoes go on. Don't make it softer than that.", yes: "Shoes on.", no: "Stay scared and stop." },
  ],
  sarah: [
    { text: "Off in an hour. I still sound like I'm on. Don't bring a speech, and don't tell me how to do the job.", yes: "No speech.", no: "The department should—" },
    { text: "A porch. A noun. If you give me a poll I'll send you home with it.", yes: "The porch light was on.", no: "What's the polling?" },
    { text: "The app matched me a basement. That's the joke. Don't laugh too hard. I still carry the radio voice.", yes: "It's a bad joke. I'm here.", no: "You could quit the voice." },
    { text: "Corner check. I'm off duty and I can't switch it off. Walk it with me or don't critique it from the curb.", yes: "I'll walk it.", no: "You should leave it at the station." },
    { text: "I'll drive a loop. Not a chase. You ride. If you play cop, I stop the car.", yes: "A loop.", no: "Lights and sirens?" },
    { text: "Her name is Denise. Not a case number. If you forget the name, don't come back with a slogan.", yes: "Denise.", no: "What was the incident?" },
    { text: "I don't want a speech about policing from someone who met me on an app. I want you to listen to the block.", yes: "I'll listen.", no: "Here's what you should change." },
    { text: "Coffee went cold. That's the hour working. You didn't fill it with a platform. Don't start now.", yes: "Cold coffee's fine.", no: "You should run for it." },
    { text: "The uniform stays in my head. I'm telling you so you stop looking for the version that's only soft.", yes: "I see both.", no: "Then take it off." },
    { text: "One hour. Actually off. No slogan, no fix, no title. If you can sit in that, you can come back.", yes: "I'll sit.", no: "The city needs you on." },
  ],
  olivia: [
    { text: "Twenty minutes. Impress me or don't waste the gate. Most people fawn. A few pretend they don't care. Both are obvious.", yes: "I'll be useful.", no: "I'm not here to impress you." },
    { text: "Useful is the right first answer. Don't get proud of it. Useful is how furniture introduces itself.", yes: "Then what else is there?", no: "I can be more useful." },
    { text: "You said something true. Suspicious. People who don't want anything are usually hiding the price.", yes: "I still want the hour.", no: "There's no price." },
    { text: "This room is for information. You can be charming. Charming is a tool. Don't confuse it with being known.", yes: "Charm, then stop.", no: "Let me know you." },
    { text: "I'll drive. You'll see the gate, not the house. If you ask what he pays, you can get out.", yes: "The gate is enough.", no: "What does he pay?" },
    { text: "Fawn a little. I want to see if you will. Admiration spends. Honesty makes me check the exits.", yes: "You already know you're the room.", no: "I won't perform it." },
    { text: "You didn't fawn. Annoying. I didn't throw you out, which is not the same as trust. Don't get comfortable.", yes: "I won't get comfortable.", no: "Then trust me." },
    { text: "I hate that I kept the hour. That's not a confession you get to repeat. The house asks questions. I answer them. You don't.", yes: "I won't repeat it.", no: "What did the house ask?" },
    { text: "Leverage slips when I want the person instead of the angle. I'm putting the angle back. Don't help it slip.", yes: "Put it back.", no: "Let it slip." },
    { text: "One true sentence, and I'm angry about it. I wanted you here before I knew what it was worth. Don't quote the worth.", yes: "I won't quote it.", no: "So what am I worth?" },
  ],
};

function met(id: CharacterId, save: Save): boolean {
  const f = save.flags;
  const rank = save.ranks?.[id] ?? 0;
  if (rank > 0) return true;
  if (id === "riley") return Boolean(f.riley_date_done || f.riley_honest || f.riley_bit);
  if (id === "lily") return Boolean(f.lily_date_done);
  if (id === "amber") return Boolean(f.amber_date_done);
  if (id === "anya") return Boolean(f.anya_room_done || f.anya_met);
  if (id === "jess") return Boolean(f.jess_room_done || f.jess_met);
  if (id === "sarah") return Boolean(f.sarah_room_done || f.sarah_met);
  return Boolean(f.olivia_room_done || f.olivia_met);
}

function effectsFor(id: CharacterId, rank: number, beat: Beat): Effect[] {
  const cost = COST[rank - 1] ?? 10;
  const list: Effect[] = [
    { op: "rank", id, n: rank },
    { op: "affinity", id, n: rank === 10 ? 8 : 4 },
    { op: "energy", n: -cost },
    { op: "xp", n: 6 + rank },
    {
      op: "journal",
      id: `rank_${id}_${rank}`,
      title: `${NAMES[id]} · rank ${rank}`,
      body: beat.text,
    },
    { op: "promise", id, on: false },
  ];
  if (rank < 10) list.push({ op: "promise", id });
  return list;
}

export const LINK_LINES: Record<string, Line> = {};

for (const id of Object.keys(BEATS) as CharacterId[]) {
  BEATS[id].forEach((beat, index) => {
    const rank = index + 1;
    const choices: Choice[] = [
      { label: beat.yes, effects: effectsFor(id, rank, beat) },
      { label: beat.no, effects: [{ op: "affinity", id, n: -1 }] },
    ];
    LINK_LINES[`link_${id}_${rank}`] = { speaker: NAMES[id], text: beat.text, choices };
  });
  LINK_LINES[`locked_${id}`] = {
    speaker: "Alex",
    text: `${NAMES[id]}'s door is shut. The neighborhood is walkable. The building waits until she actually asks you in.`,
  };
  LINK_LINES[`drive_${id}`] = {
    speaker: NAMES[id],
    text: "Get in. I drive. You can still say when to turn. Don't grab the wheel.",
    choices: [
      {
        label: "Get in",
        effects: [
          { op: "drive", id },
          { op: "scene", id: "city" },
        ],
      },
      { label: "I'll walk" },
    ],
  };
}

LINK_LINES.locked_beverly = {
  speaker: "Alex",
  text: "Beverly is an ending, not an errand. Olivia hasn't opened that gate.",
};

const QUESTS: {
  id: string;
  who: CharacterId;
  title: string;
  offer: string;
  done: string;
  yes: string;
}[] = [
  {
    id: "q_riley",
    who: "riley",
    title: "Film the marquee",
    offer: "Marquee, not me. Go stand under it and don't make it a moral. Then come back.",
    done: "You filmed the sign. I can use a sign. I cannot use a lesson.",
    yes: "The sign, not you.",
  },
  {
    id: "q_lily",
    who: "lily",
    title: "Bus card",
    offer: "I dropped the card by the machines. If you find it, don't turn it into a speech. Sorry.",
    done: "You found it. I'm not going to apologize for losing it. That's the attempt.",
    yes: "I'll look.",
  },
  {
    id: "q_amber",
    who: "amber",
    title: "The bolt",
    offer: "Fabric bolt. Café, not a date. Carry it and don't wrinkle it. That's the whole intimacy.",
    done: "Unwrinkled. You're hired for the hour and fired from the metaphor.",
    yes: "I'll carry it.",
  },
  {
    id: "q_anya",
    who: "anya",
    title: "A quiet room",
    offer: "Find a room that isn't performing. Argyle will do. Don't clap when you get there.",
    done: "You didn't clap. The room stayed a room.",
    yes: "No clapping.",
  },
  {
    id: "q_jess",
    who: "jess",
    title: "One more lap",
    offer: "Stand at the track. Don't time me. If I miss it I run it again. Your job is to not flinch.",
    done: "You didn't flinch. That's rarer than a good split.",
    yes: "I won't time you.",
  },
  {
    id: "q_sarah",
    who: "sarah",
    title: "A noun on Wells",
    offer: "Walk Wells. Come back with a noun. A person, a porch, a light. Not a policy.",
    done: "A noun. I can work with that. The slogan can stay in your pocket.",
    yes: "A noun.",
  },
  {
    id: "q_olivia",
    who: "olivia",
    title: "Sealed note",
    offer: "Carry this to the gate. Don't open it. If you open it, you're furniture with a hobby.",
    done: "Still sealed. You'd be surprised how many people fail a closed envelope.",
    yes: "I won't open it.",
  },
];

for (const q of QUESTS) {
  LINK_LINES[`${q.id}_offer`] = {
    speaker: NAMES[q.who],
    text: q.offer,
    choices: [
      {
        label: q.yes,
        effects: [
          { op: "flag", id: q.id },
          { op: "journal", id: `${q.id}_note`, title: q.title, body: q.offer },
        ],
      },
      { label: "Not today" },
    ],
  };
  LINK_LINES[`${q.id}_turn`] = {
    speaker: NAMES[q.who],
    text: q.done,
    choices: [
      {
        label: "Done",
        effects: [
          { op: "flag", id: `${q.id}_done` },
          { op: "flag", id: q.id, on: false },
          { op: "affinity", id: q.who, n: 5 },
          { op: "money", n: 24 },
          { op: "xp", n: 8 },
        ],
      },
    ],
  };
}

LINK_LINES.board = {
  speaker: "Cork board",
  text: "Errands. Not a destiny.",
};

LINK_LINES.park = {
  speaker: "Alex",
  text: "She stops the car. The street is yours again.",
  choices: [{ label: "Park", effects: [{ op: "drive", id: "" }] }],
};

LINK_LINES.dream_exit = {
  speaker: "Alexa",
  text: "A Dreamstone you picked up on a floor can open the way out, or give back a tenth of your dream energy. The Dreamage cache was never an exit. Falling costs half of what you carry and drops you at the crossroads.",
  choices: [
    { label: "Spend a Dreamstone", effects: [{ op: "dreamExit" }] },
    { label: "Stay" },
  ],
};

export function boardLine(save: Save): Line {
  const choices: Choice[] = [];
  for (const q of QUESTS) {
    if (!met(q.who, save) || save.flags[`${q.id}_done`] || save.flags[q.id]) continue;
    choices.push({ label: q.title, next: `${q.id}_offer` });
  }
  for (const q of openDistrictQuests(save)) {
    choices.push({ label: q.title, effects: questOfferEffects(q) });
  }
  if (!choices.length) return { speaker: "Cork board", text: "Nothing with your name on it." };
  return { speaker: "Cork board", text: "Tape and paper. Errands, if you want them. District ones finish on that block.", choices };
}

export function jobsLine(save: Save): Line {
  const choices: Choice[] = openJobs(save).map((job) => ({
    label: `${job.title} · $${jobPay(job, save)}`,
    effects: jobEffects(job, save.day, save),
  }));
  const level = workLevel(save);
  const shifts = workShifts(save);
  if (!choices.length) return { speaker: "Shift card", text: `Nothing open this hour, or you already did the shift. Work level ${level} · pay x${level} · ${shifts} shifts.` };
  return { speaker: "Shift card", text: `A shift in one of the nine districts. It costs the hour in your legs. Work level ${level} · pay x${level} · ${shifts} shifts.`, choices };
}

export function linkNode(id: CharacterId, save: Save): string | null {
  if (!met(id, save)) return null;
  const rank = (save.ranks?.[id] ?? 0) + 1;
  if (rank > 10) return null;
  if ((save.affinity[id] ?? 0) < (NEED[rank - 1] ?? 0)) return null;
  if (!SLOTS[id].includes(save.slot)) return null;
  if (save.energy < (COST[rank - 1] ?? 10)) return null;
  return `link_${id}_${rank}`;
}

export function rankHint(save: Save): string | null {
  const ready: string[] = [];
  const wait: string[] = [];
  for (const id of Object.keys(NAMES) as CharacterId[]) {
    if (!met(id, save)) continue;
    const rank = (save.ranks?.[id] ?? 0) + 1;
    if (rank > 10) continue;
    if ((save.affinity[id] ?? 0) < (NEED[rank - 1] ?? 0)) {
      wait.push(`${NAMES[id]} ${save.affinity[id]}/${NEED[rank - 1]}`);
      continue;
    }
    if (!SLOTS[id].includes(save.slot) || save.energy < (COST[rank - 1] ?? 10)) {
      wait.push(`${NAMES[id]} rank ${rank} needs her hour`);
      continue;
    }
    ready.push(`${NAMES[id]} rank ${rank}`);
  }
  if (ready.length) return `Bond ready: ${ready.join(", ")}.`;
  if (wait.length) return wait.slice(0, 2).join(" · ");
  return null;
}

export function rankOf(save: Save, id: CharacterId): number {
  return save.ranks?.[id] ?? 0;
}

export function questTurn(id: string, save: Save): string | null {
  if (save.flags[id] && !save.flags[`${id}_done`]) return `${id}_turn`;
  return null;
}

export function buildingOpen(who: CharacterId, save: Save, rank = 0): boolean {
  if ((save.ranks?.[who] ?? 0) < rank) return false;
  const f = save.flags;
  return Boolean(
    f[`${who}_date`] ||
      f[`${who}_date_done`] ||
      f[`${who}_return`] ||
      f[`${who}_return_done`] ||
      f[`${who}_room`] ||
      f[`${who}_room_done`] ||
      f[`${who}_met`] ||
      (save.ranks?.[who] ?? 0) > 0,
  );
}
