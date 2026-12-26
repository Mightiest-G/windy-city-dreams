import { dreamPadLine } from "./dungeon";
import { SHOP, emptyGear, invested } from "./dream";
import { LINK_LINES, boardLine, jobsLine, linkNode } from "./links";
import { hoodLine } from "./neighborhoods";
import { bondLabel as bondOn500 } from "./affinity";
import { emptyTally } from "./endings";
import { loc, sceneLocParts, turnawayText } from "./story-loc.gen";
import { SAVE_VERSION, START_AFFINITY } from "./endings.data";
import type {
  CharacterId,
  Choice,
  Effect,
  Line,
  PhoneBeat,
  Save,
  SceneId,
  Slot,
  StatId,
  DungeonId,
} from "./types";

export const STATS: { id: StatId; name: string; hint: string }[] = [
  { id: "cha", name: "Charisma", hint: "Date checks are one easier. A point opens a flirt." },
  { id: "willpower", name: "Willpower", hint: "Reject is stronger. Fear lasts one turn less. A point lets you stand alone." },
  { id: "per", name: "Perception", hint: "A point reads a puzzle and cuts the blur penalty in half." },
  { id: "dex", name: "Dexterity", hint: "A point adds a tile of movement, a deflect, and the alley cuts." },
  { id: "int", name: "Intelligence", hint: "A point drops the weave cost by three, and she hears the wit." },
  { id: "phy", name: "Physical", hint: "A point adds four attack, a push, and an easier hill." },
  { id: "dream", name: "Dream", hint: "A point raises weave power from 1.6 to 2.0, and you can stay with her." },
];

export const CAST: {
  id: CharacterId;
  name: string;
  sign: string;
  role: string;
  place: string;
  color: string;
  height: number;
  line: string;
}[] = [
  {
    id: "riley",
    name: "Riley",
    sign: "Sagittarius",
    role: "YouTuber",
    place: "Wrigleyville, over a sports bar",
    color: "#c43b55",
    height: 1.57,
    line: "Every hour is a take. She hates being told to be careful.",
  },
  {
    id: "amber",
    name: "Amber",
    sign: "Aries",
    role: "Eco lingerie",
    place: "Wicker Park loft, Loop when she's selling",
    color: "#3f6b45",
    height: 1.63,
    line: "Ferocious, on the clock, and out of patience for wasted hours.",
  },
  {
    id: "lily",
    name: "Lily",
    sign: "Cancer",
    role: "Cashier",
    place: "Avondale, Drake off Belmont",
    color: "#c4894a",
    height: 1.52,
    line: "Clumsy, sorry about it, and harder on herself than you will be.",
  },
  {
    id: "anya",
    name: "Anya",
    sign: "Aquarius",
    role: "Musician",
    place: "Uptown walk-up near Argyle",
    color: "#6a4e86",
    height: 1.68,
    line: "The song comes first. She has not introduced anyone else.",
  },
  {
    id: "jess",
    name: "Jess",
    sign: "Taurus",
    role: "Sprinter",
    place: "Medical District track, Taylor Street",
    color: "#b5523c",
    height: 1.73,
    line: "A missed split is a reason to run it again. She does not do rest.",
  },
  {
    id: "sarah",
    name: "Sarah",
    sign: "Capricorn",
    role: "Police officer",
    place: "River North, the district, then a civic desk",
    color: "#314158",
    height: 1.78,
    line: "Duty, said like a schedule. She is still on the clock in her head.",
  },
  {
    id: "olivia",
    name: "Olivia",
    sign: "Gemini",
    role: "The angle in the room",
    place: "Edgewater mansion, later somewhere smaller",
    color: "#2a2a2a",
    height: 1.83,
    line: "Calculated. Admiration spends. Honesty makes her suspicious.",
  },
];


// Batch2 tasks 71-78 staged nodes: same shape as the Anya/Riley one-liners above
// (wheel scoring replaces the +8/-6 outcome affinity via wheelChoice; flags/slot kept).
// canon=true nodes read sceneLocParts(scene).pre; blocked-stub nodes pass the canon
// scene title as text (no prose in packs — see story-packs.ts BLOCKED_STUB_SCENES).
const packChoice=(label:string,who:CharacterId,node:string,next?:string):Choice=>({label,...(next?{next}:{}),effects:[{op:"affinity",id:who,n:label==="Leave"?-6:8},{op:"flag",id:node+"_done"},{op:"flag",id:node,on:false},...(label==="Leave"?[]:[{op:"clearDate",id:who} as Effect]),{op:"slot"}]});
const packNode=(speaker:string,scene:number,who:CharacterId,node:string,stubTitle?:string):Line=>({speaker,text:stubTitle??sceneLocParts(scene).pre,wheel:{scene,outcome:{default:"Stay with it",aggressive:"Leave"}},choices:[packChoice("Stay with it",who,node),packChoice("Leave",who,node)]});
const inviteBeat=(node:string,prev:string,incoming:string,accept:string,decline:string):PhoneBeat=>({id:node+"_invite",needFlag:prev+"_done",hideAny:[node,node+"_done",node+"_missed"],incoming,choices:[{id:"yes",label:accept,reply:"Show up.",effects:[{op:"flag",id:node}]},{id:"no",label:decline,reply:"Your loss.",effects:[{op:"flag",id:node+"_missed"}]}]});

export const LINES: Record<string, Line> = {
  computer: {
    speaker: "Alex",
    text: "Flirt Frenzy. Seven matches, all in the city. My brother would have met them already. The app thinks I did. I haven't left the chair.",
    choices: [
      {
        label: "Keep the phone on",
        effects: [
          { op: "flag", id: "saw_computer" },
          {
            op: "journal",
            id: "app",
            title: "Flirt Frenzy",
            body: "Seven names. I can ignore them. That is also a choice, and it has a cost.",
          },
        ],
      },
    ],
  },
  computer_back: {
    speaker: "Alex",
    text: "Same seven threads. The fan still sounds like a bus brake. Nothing new except the part where I have to answer.",
  },
  drawer: {
    speaker: "Alex",
    text: "Under the cables, a stone the size of a thumb. It is warm. Stones are not warm. I put it in a pocket anyway.",
    choices: [
      {
        label: "Pocket it",
        effects: [
          { op: "flag", id: "found_stone" },
          { op: "stones", n: 1 },
          {
            op: "journal",
            id: "stone",
            title: "Warm stone",
            body: "Charcoal, with a crack like a filament. I have not named it. It feels like it already has one.",
          },
        ],
      },
    ],
  },
  mom: {
    speaker: "Mom",
    text: "Alex. The dehumidifier is screaming again. You said the next job wouldn't be a screen.",
    choices: [
      {
        label: "I'm looking",
        effects: [
          { op: "flag", id: "told_mom_looking" },
          { op: "bonus", id: "willpower", n: 0 },
          {
            op: "journal",
            id: "mom1",
            title: "The stairs",
            body: "She nodded like she wanted the sentence to be true. I did not make it truer.",
          },
        ],
      },
      {
        label: "Five more minutes",
        effects: [
          { op: "energy", n: -8 },
          { op: "flag", id: "mom_deflect" },
        ],
      },
      {
        label: "I matched with people",
        once: "told_mom_app",
        effects: [
          { op: "flag", id: "told_mom_app" },
          { op: "bonus", id: "cha", n: 1 },
          {
            op: "journal",
            id: "mom2",
            title: "Told her",
            body: "She said bring somebody by before Dad invents a reason. That is as close as this house gets to a blessing.",
          },
        ],
      },
    ],
  },
  neighbor: {
    speaker: "Mr. Adeyemi",
    text: "Wind's mean off the lake. Your mother's light was on late. You good, or you performing good?",
    choices: [
      {
        label: "I'm good",
        effects: [{ op: "flag", id: "neighbor_hi" }],
      },
      {
        label: "Dating app. Don't tell her.",
        once: "neighbor_secret",
        effects: [
          { op: "flag", id: "neighbor_secret" },
          { op: "bonus", id: "per", n: 1 },
          {
            op: "journal",
            id: "porch",
            title: "Porch lights",
            body: "Adeyemi says a light on past midnight on this block means somebody's home and not answering. File that.",
          },
        ],
      },
    ],
  },
  paper: {
    speaker: "Alex",
    text: "The box is dented. Headline is a mayoral poll and a kid who is not missing, written like he is. I don't know the cop on the app. The verb is still ugly.",
    choices: [
      {
        label: "Read it anyway",
        once: "read_paper",
        effects: [
          { op: "flag", id: "read_paper" },
          { op: "bonus", id: "per", n: 1 },
          { op: "xp", n: 4 },
        ],
      },
    ],
  },
  clerk: {
    speaker: "Clerk",
    text: "Shift's open through the L rush. Stock, not the register. Forty-eight cash if you don't drop the glass.",
    choices: [
      {
        label: "Take the shift",
        once: "worked_today",
        effects: [
          { op: "money", n: 48 },
          { op: "energy", n: -28 },
          { op: "xp", n: 8 },
          { op: "slot" },
          { op: "flag", id: "worked_today" },
          {
            op: "journal",
            id: "shift",
            title: "Corner stock",
            body: "Forty-eight dollars and a knot in the shoulder. The city still charges rent on a body that showed up.",
          },
        ],
      },
      { label: "Not today" },
    ],
  },
  clerk_done: {
    speaker: "Clerk",
    text: "You already did the heavy part. Go stand in the weather. Come back another day if the money gets thin.",
  },
  bed_day: {
    speaker: "Alex",
    text: "It isn't late enough. The crack in the plaster is just a crack until the block goes quiet.",
  },
  bed_night: {
    speaker: "Alex",
    text: "The wall ticks like a clock that isn't ours. I can go through, or I can let the day end.",
    choices: [
      {
        label: "Enter the dream",
        next: "sleep_gate",
      },
      { label: "Not yet" },
    ],
  },
  sleep_gate: {
    speaker: "Alex",
    text: "The crack is a crossroads. The Dream Factory is the first hall. The Memory Palace, the Subconscious Labyrinth, and the Nightmare Realm open later, in that order. I can go through, or I can sleep and let the year take the day.",
    choices: [
      {
        label: "Enter the dream",
        effects: [
          { op: "scene", id: "crossroads" },
          { op: "flag", id: "dreamed_today" },
        ],
      },
      { label: "Sleep until morning", effects: [{ op: "rest" }] },
    ],
  },
  bed_return: {
    speaker: "Alex",
    text: "The factory already has my outline. I can go back. It will not be smaller.",
    choices: [
      {
        label: "Return",
        effects: [
          { op: "flag", id: "dreamed_today" },
          { op: "scene", id: "crossroads" },
        ],
      },
      { label: "Stay in the bed" },
    ],
  },
  alexa_intro: {
    speaker: "Alexa",
    text: "You can call me Alexa. Not the speaker on the counter. The stone. I am the part of you that answers when the street won't. The moth in the factory is a story where you never took the stairs. Break it. Willpower is how you stay in the room. Speed is how their lie misses.",
    choices: [
      {
        label: "I hear you",
        effects: [
          { op: "flag", id: "alexa_met" },
          {
            op: "journal",
            id: "alexa",
            title: "Alexa",
            body: "She is not a route. She is the voice that stays when the routes get expensive.",
          },
        ],
      },
    ],
  },
  alexa_again: {
    speaker: "Alexa",
    text: "Still here. North is the Dream Factory, the first hall. East is the Memory Palace. It stays shut until that hall is finished and the mirror on the old floor is down. South is the Subconscious Labyrinth, after the palace and after a later room in the city. West is the Nightmare Realm, and it is last. The old factory floor behind me is the moth, not the hall. Waking up is allowed.",
  },
  moth_gate: {
    speaker: "Alexa",
    text: "Glitch moth. It learned your slouch. Strike is the body. Focus spends the stone's heat. Guard if you need to stay. Weave if you want the room to admit it is a room.",
    choices: [
      {
        label: "Fight it",
        effects: [{ op: "combat", id: "moth" }],
      },
      { label: "Not yet" },
    ],
  },
  mirror_gate: {
    speaker: "Mirror",
    text: "You made it out of the basement in the small way. I am the draft where you didn't. Hit me like you mean the version with the stairs.",
    choices: [
      {
        label: "Refuse the draft",
        effects: [{ op: "combat", id: "mirror" }],
      },
      { label: "Back up" },
    ],
  },
  factory_quiet: {
    speaker: "Alexa",
    text: "The mirror is down. The factory will build a worse one later. Right now it is only floor and the hum. That is a win. Don't dress it up.",
  },
  riley_date: {
    speaker: "Riley",
    text: "You showed. Good. I was about to film the carpet because the carpet isn't boring. Camera's charged. Don't tell me to be careful, and don't just stand there like a hostage.",
    // Dialogue v2, spec scene 2. Witty / Deflect -> the bit (local build: "called it a bit" = Witty, Deflect;
    // journal riley_bit). Direct -> "Be careful": v2 scene 2 gives the poor score to Direct "when the line is a 'be
    // careful' warning", GDD L146 ties "be careful" to Direct on stunt scenes, approved build game.test.ts:404 (Game
    // Master review, Oct 18, 2026). Empathetic and the rest -> not the lens (local default riley_night).
    wheel: {
      scene: 2,
      outcome: { default: "Talk to me, not the lens", witty: "Point it at me", deflect: "Point it at me", direct: "Be careful" },
    },
    choices: [
      {
        label: "Point it at me",
        effects: [
          { op: "affinity", id: "riley", n: 12 },
          { op: "bonus", id: "cha", n: 1 },
          { op: "xp", n: 14 },
          { op: "energy", n: -12 },
          { op: "flag", id: "riley_date_done" },
          { op: "flag", id: "riley_bit" },
          { op: "clearDate", id: "riley" },
          { op: "slot" },
          {
            op: "journal",
            id: "riley_bit",
            title: "In the shot",
            body: "I got in the frame. She lit up. The lobby was a channel, and she wanted me in it.",
          },
        ],
      },
      {
        label: "Talk to me, not the lens",
        effects: [
          { op: "affinity", id: "riley", n: 8 },
          { op: "xp", n: 12 },
          { op: "energy", n: -12 },
          { op: "flag", id: "riley_date_done" },
          { op: "flag", id: "riley_honest" },
          { op: "clearDate", id: "riley" },
          { op: "slot" },
          {
            op: "journal",
            id: "riley_night",
            title: "Not the lens",
            body: "I asked her to talk to me, not the camera. She hated the sentence. She didn't leave.",
          },
        ],
      },
      {
        label: "Be careful",
        effects: [
          { op: "affinity", id: "riley", n: -8 },
          { op: "flag", id: "riley_date_done" },
          { op: "flag", id: "riley_bailed" },
          { op: "clearDate", id: "riley" },
        ],
      },
    ],
  },
  riley_after: {
    speaker: "Riley",
    text: "Camera's still hot. Text me if you're going to be interesting. Don't text me to be careful.",
  },
  lily_after: {
    speaker: "Lily",
    text: "Machines are still running. You don't have to stay. It was enough that you did.",
  },
  amber_after: {
    speaker: "Amber",
    text: "I have the numbers. Go be a person somewhere that isn't my tape measure.",
  },
  lily_date: {
    speaker: "Lily",
    text: "Oh. You came. Sorry. The machines started, and then I bumped the cart, sorry. You can sit, or you can fold. I'll apologize either way. I'm working on that. I'm not there yet.",
    // Dialogue v2, spec scene 3. Story Editor ruling, Oct 18, 2026 (story-health/wcd-grok-port-story-mapping.md §B):
    // Empathetic -> the beans (Grok writes it as asking out of kindness); Direct / Aggressive -> the job advice;
    // Sigma -> the job advice too (medium confidence); Deflect / Witty / Flirt -> fold. Canon stays Witty (scoring is
    // the v2 map, so Lily's v2 total is unchanged); the canon player now gets the fold chain.
    wheel: {
      scene: 3,
      outcome: {
        default: "Fold with her",
        empathetic: "Ask about the beans",
        direct: "You need a better job",
        aggressive: "You need a better job",
        sigma: "You need a better job",
      },
    },
    choices: [
      {
        label: "Fold with her",
        effects: [
          { op: "affinity", id: "lily", n: 16 },
          { op: "bonus", id: "willpower", n: 1 },
          { op: "xp", n: 14 },
          { op: "energy", n: -12 },
          { op: "flag", id: "lily_date_done" },
          { op: "flag", id: "lily_folded" },
          { op: "clearDate", id: "lily" },
          { op: "slot" },
          {
            op: "journal",
            id: "lily_fold",
            title: "Third shirt",
            body: "She said sorry to the detergent, the cart, and the third shirt. I folded anyway.",
          },
        ],
      },
      {
        label: "Ask about the beans",
        effects: [
          { op: "affinity", id: "lily", n: 8 },
          { op: "bonus", id: "cha", n: 1 },
          { op: "xp", n: 10 },
          { op: "energy", n: -12 },
          { op: "flag", id: "lily_date_done" },
          { op: "flag", id: "lily_beans" },
          { op: "clearDate", id: "lily" },
          { op: "slot" },
        ],
      },
      {
        label: "You need a better job",
        effects: [
          { op: "affinity", id: "lily", n: -4 },
          { op: "flag", id: "lily_date_done" },
          { op: "flag", id: "lily_lectured" },
          { op: "clearDate", id: "lily" },
          {
            op: "journal",
            id: "lily_job",
            title: "Advice she didn't ask for",
            body: "True, and I said it like a poster. She folded the rest alone.",
          },
        ],
      },
    ],
  },
  amber_date: {
    speaker: "Amber",
    text: "You have four minutes of my life. Eco line. Stand there. Don't suck in, don't compliment the struggle, and don't waste the tape. The hoodie can stay if you shut up while I work.",
    // Dialogue v2, spec scene 7. Sigma / Deflect -> not a model (local build, journal amber_no); Flirt -> the tape
    // measure (the choice says flirt); the rest -> stand still (local default amber_fit).
    wheel: {
      scene: 7,
      outcome: { default: "Stand still and let her work", sigma: "I'm not a model", deflect: "I'm not a model", flirt: "Flirt with the tape measure" },
    },
    choices: [
      {
        label: "Stand still and let her work",
        effects: [
          { op: "affinity", id: "amber", n: 14 },
          { op: "bonus", id: "per", n: 1 },
          { op: "xp", n: 14 },
          { op: "energy", n: -12 },
          { op: "flag", id: "amber_date_done" },
          { op: "flag", id: "amber_stood" },
          { op: "clearDate", id: "amber" },
          { op: "slot" },
          {
            op: "journal",
            id: "amber_fit",
            title: "Ontario café",
            body: "She measured like the numbers were payroll. No softness in it. I didn't waste the hour.",
          },
        ],
      },
      {
        label: "Flirt with the tape measure",
        effects: [
          { op: "affinity", id: "amber", n: 6 },
          { op: "bonus", id: "cha", n: 1 },
          { op: "xp", n: 8 },
          { op: "energy", n: -12 },
          { op: "flag", id: "amber_date_done" },
          { op: "flag", id: "amber_flirt" },
          { op: "clearDate", id: "amber" },
          { op: "slot" },
        ],
      },
      {
        label: "I'm not a model",
        effects: [
          { op: "flag", id: "amber_date_done" },
          { op: "flag", id: "amber_person" },
          { op: "clearDate", id: "amber" },
          {
            op: "journal",
            id: "amber_no",
            title: "Not a model",
            body: "She respected it and hated that she did. We still drank the coffee.",
          },
        ],
      },
    ],
  },
  mom_after: {
    speaker: "Mom",
    text: "You came up the stairs before I called. Don't make me clap. The dehumidifier is still screaming, and you look like you slept somewhere that isn't a bed.",
    choices: [
      {
        label: "I'm looking for real",
        effects: [
          { op: "flag", id: "mom_heard_it" },
          { op: "bonus", id: "willpower", n: 1 },
          { op: "xp", n: 6 },
          {
            op: "journal",
            id: "mom_stairs",
            title: "Before she called",
            body: "The stairs were just stairs. That was the whole change, and she saw it.",
          },
        ],
      },
    ],
  },
  neighbor_after: {
    speaker: "Mr. Adeyemi",
    text: "You look like you slept and didn't. The lake doesn't care. I do, a little. Don't perform good at me today.",
    choices: [
      {
        label: "I went through something",
        effects: [
          { op: "flag", id: "neighbor_heard" },
          { op: "bonus", id: "per", n: 1 },
        ],
      },
    ],
  },
  anya_gig: { speaker: "Anya", text: sceneLocParts(4).pre, wheel: { scene: 4, outcome: { default: "Stay with it", aggressive: "Leave" } }, choices: [{ label: "Stay with it", effects: [{ op: "affinity", id: "anya", n: 8 }, { op: "flag", id: "anya_gig_done" }, { op: "flag", id: "anya_gig", on: false }, { op: "clearDate", id: "anya" }, { op: "slot" }] }, { label: "Leave", effects: [{ op: "affinity", id: "anya", n: -6 }, { op: "flag", id: "anya_gig_done" }, { op: "flag", id: "anya_gig", on: false }, { op: "slot" }] }] },
  anya_lake: { speaker: "Anya", text: sceneLocParts(9).pre, wheel: { scene: 9, outcome: { default: "Stay with it", aggressive: "Leave" } }, choices: [{ label: "Stay with it", effects: [{ op: "affinity", id: "anya", n: 8 }, { op: "flag", id: "anya_lake_done" }, { op: "flag", id: "anya_lake", on: false }, { op: "clearDate", id: "anya" }, { op: "slot" }] }, { label: "Leave", effects: [{ op: "affinity", id: "anya", n: -6 }, { op: "flag", id: "anya_lake_done" }, { op: "flag", id: "anya_lake", on: false }, { op: "slot" }] }] },
  anya_art: { speaker: "Anya", text: sceneLocParts(14).pre, wheel: { scene: 14, outcome: { default: "Stay with it", aggressive: "Leave" } }, choices: [{ label: "Stay with it", effects: [{ op: "affinity", id: "anya", n: 8 }, { op: "flag", id: "anya_art_done" }, { op: "flag", id: "anya_art", on: false }, { op: "clearDate", id: "anya" }, { op: "slot" }] }, { label: "Leave", effects: [{ op: "affinity", id: "anya", n: -6 }, { op: "flag", id: "anya_art_done" }, { op: "flag", id: "anya_art", on: false }, { op: "slot" }] }] },
  anya_sound: { speaker: "Anya", text: sceneLocParts(20).pre, wheel: { scene: 20, outcome: { default: "Stay with it", aggressive: "Leave" } }, choices: [{ label: "Stay with it", effects: [{ op: "affinity", id: "anya", n: 8 }, { op: "flag", id: "anya_sound_done" }, { op: "flag", id: "anya_sound", on: false }, { op: "clearDate", id: "anya" }, { op: "slot" }] }, { label: "Leave", effects: [{ op: "affinity", id: "anya", n: -6 }, { op: "flag", id: "anya_sound_done" }, { op: "flag", id: "anya_sound", on: false }, { op: "slot" }] }] },
  anya_mic: { speaker: "Anya", text: sceneLocParts(29).pre, wheel: { scene: 29, outcome: { default: "Stay with it", aggressive: "Leave" } }, choices: [{ label: "Stay with it", effects: [{ op: "affinity", id: "anya", n: 8 }, { op: "flag", id: "anya_mic_done" }, { op: "flag", id: "anya_mic", on: false }, { op: "clearDate", id: "anya" }, { op: "slot" }] }, { label: "Leave", effects: [{ op: "affinity", id: "anya", n: -6 }, { op: "flag", id: "anya_mic_done" }, { op: "flag", id: "anya_mic", on: false }, { op: "slot" }] }] },
  riley_wings: { speaker: "Riley", text: sceneLocParts(6).pre, wheel: { scene: 6, outcome: { default: "Stay with it", aggressive: "Leave" } }, choices: [{ label: "Stay with it", effects: [{ op: "affinity", id: "riley", n: 8 }, { op: "flag", id: "riley_wings_done" }, { op: "flag", id: "riley_wings", on: false }, { op: "clearDate", id: "riley" }, { op: "slot" }] }, { label: "Leave", effects: [{ op: "affinity", id: "riley", n: -6 }, { op: "flag", id: "riley_wings_done" }, { op: "flag", id: "riley_wings", on: false }, { op: "slot" }] }] },
  riley_rooftop: { speaker: "Riley", text: sceneLocParts(11).pre, wheel: { scene: 11, outcome: { default: "Stay with it", aggressive: "Leave" } }, choices: [{ label: "Stay with it", effects: [{ op: "affinity", id: "riley", n: 8 }, { op: "flag", id: "riley_rooftop_done" }, { op: "flag", id: "riley_rooftop", on: false }, { op: "clearDate", id: "riley" }, { op: "slot" }] }, { label: "Leave", effects: [{ op: "affinity", id: "riley", n: -6 }, { op: "flag", id: "riley_rooftop_done" }, { op: "flag", id: "riley_rooftop", on: false }, { op: "slot" }] }] },
  riley_wrigley: { speaker: "Riley", text: sceneLocParts(16).pre, wheel: { scene: 16, outcome: { default: "Stay with it", aggressive: "Leave" } }, choices: [{ label: "Stay with it", effects: [{ op: "affinity", id: "riley", n: 8 }, { op: "flag", id: "riley_wrigley_done" }, { op: "flag", id: "riley_wrigley", on: false }, { op: "clearDate", id: "riley" }, { op: "slot" }] }, { label: "Leave", effects: [{ op: "affinity", id: "riley", n: -6 }, { op: "flag", id: "riley_wrigley_done" }, { op: "flag", id: "riley_wrigley", on: false }, { op: "slot" }] }] },
  riley_vip: { speaker: "Riley", text: sceneLocParts(23).pre, wheel: { scene: 23, outcome: { default: "Stay with it", aggressive: "Leave" } }, choices: [{ label: "Stay with it", effects: [{ op: "affinity", id: "riley", n: 8 }, { op: "flag", id: "riley_vip_done" }, { op: "flag", id: "riley_vip", on: false }, { op: "clearDate", id: "riley" }, { op: "slot" }] }, { label: "Leave", effects: [{ op: "affinity", id: "riley", n: -6 }, { op: "flag", id: "riley_vip_done" }, { op: "flag", id: "riley_vip", on: false }, { op: "slot" }] }] },
  riley_helipad: { speaker: "Riley", text: sceneLocParts(31).pre, wheel: { scene: 31, outcome: { default: "Stay with it", aggressive: "Leave" } }, choices: [{ label: "Stay with it", effects: [{ op: "affinity", id: "riley", n: 8 }, { op: "flag", id: "riley_helipad_done" }, { op: "flag", id: "riley_helipad", on: false }, { op: "flag", id: "riley_heli" }, { op: "clearDate", id: "riley" }, { op: "slot" }] }, { label: "Leave", effects: [{ op: "affinity", id: "riley", n: -6 }, { op: "flag", id: "riley_helipad_done" }, { op: "flag", id: "riley_helipad", on: false }, { op: "flag", id: "riley_heli" }, { op: "slot" }] }] },
  riley_heli: { speaker: "Riley", text: sceneLocParts(32).pre, wheel: { scene: 32, outcome: { default: "Stay with it", aggressive: "Leave" } }, choices: [{ label: "Stay with it", effects: [{ op: "affinity", id: "riley", n: 8 }, { op: "flag", id: "riley_heli_done" }, { op: "flag", id: "riley_heli", on: false }, { op: "flag", id: "riley_landing" }, { op: "clearDate", id: "riley" }, { op: "slot" }] }, { label: "Leave", effects: [{ op: "affinity", id: "riley", n: -6 }, { op: "flag", id: "riley_heli_done" }, { op: "flag", id: "riley_heli", on: false }, { op: "flag", id: "riley_landing" }, { op: "slot" }] }] },
  riley_landing: { speaker: "Riley", text: sceneLocParts(33).pre, wheel: { scene: 33, outcome: { default: "Stay with it", aggressive: "Leave" } }, choices: [{ label: "Stay with it", effects: [{ op: "affinity", id: "riley", n: 8 }, { op: "flag", id: "riley_landing_done" }, { op: "flag", id: "riley_landing", on: false }, { op: "flag", id: "riley_car" }, { op: "clearDate", id: "riley" }, { op: "slot" }] }, { label: "Leave", effects: [{ op: "affinity", id: "riley", n: -6 }, { op: "flag", id: "riley_landing_done" }, { op: "flag", id: "riley_landing", on: false }, { op: "slot" }, { op: "flag", id: "riley_33_left" }, { op: "flag", id: "riley_car_missed" }] }] },
  riley_car: { speaker: "Riley", text: sceneLocParts(34).pre, wheel: { scene: 34, outcome: { default: "Stay with it", aggressive: "Leave" } }, choices: [{ label: "Stay with it", effects: [{ op: "affinity", id: "riley", n: 8 }, { op: "flag", id: "riley_car_done" }, { op: "flag", id: "riley_car", on: false }, { op: "clearDate", id: "riley" }, { op: "slot" }] }, { label: "Leave", effects: [{ op: "affinity", id: "riley", n: -6 }, { op: "flag", id: "riley_car_done" }, { op: "flag", id: "riley_car", on: false }, { op: "slot" }] }] },
  riley_home_turnaway: { speaker: "Riley", text: turnawayText("riley"), choices: [{ label: "Leave it there" }] },
  // Scene 65 pass script is NOT in the approved riley_pre65_v3 pack (pack ends at the
  // home invite + turnaway loc; S065_PASS is an end node, docs/story-packs/riley_pre65_v3/).
  // Confirmed stub: approved invite line only, no invented prose, nothing post-wheel.
  riley_home: { speaker: "Riley", text: loc("LOC_RILEY_PRE65_HOME_INVITE_01"), wheel: { scene: 65, outcome: { default: "Stay with it", aggressive: "Leave" } }, choices: [{ label: "Stay with it", effects: [{ op: "affinity", id: "riley", n: 8 }, { op: "flag", id: "riley_home_done" }, { op: "flag", id: "riley_home", on: false }, { op: "clearDate", id: "riley" }, { op: "slot" }] }, { label: "Leave", effects: [{ op: "affinity", id: "riley", n: -6 }, { op: "flag", id: "riley_home_done" }, { op: "flag", id: "riley_home", on: false }, { op: "slot" }] }] },
  riley_later: {
    speaker: "Riley",
    text: "If the bag stays closed, don't open it for me. And don't get boring.",
  },
  lily_return: {
    speaker: "Lily",
    text: "I started the machines. I was going to say sorry and I didn't. That's new, and I might still say it. You can fold, or you can hear me ask for company without calling it a favor.",
    choices: [
      {
        label: "That's the victory",
        effects: [
          { op: "affinity", id: "lily", n: 14 },
          { op: "bonus", id: "willpower", n: 1 },
          { op: "xp", n: 16 },
          { op: "energy", n: -10 },
          { op: "flag", id: "lily_return_done" },
          { op: "flag", id: "lily_return", on: false },
          { op: "flag", id: "lily_steady" },
          { op: "clearDate", id: "lily" },
          { op: "slot" },
          {
            op: "journal",
            id: "lily_ask",
            title: "No sorry",
            body: "She asked. The word sorry stayed in the detergent. I folded anyway.",
          },
        ],
      },
      {
        label: "Tell me the next job",
        effects: [
          { op: "affinity", id: "lily", n: 2 },
          { op: "flag", id: "lily_return_done" },
          { op: "flag", id: "lily_return", on: false },
          { op: "flag", id: "lily_poster" },
          { op: "clearDate", id: "lily" },
          { op: "slot" },
          {
            op: "journal",
            id: "lily_poster2",
            title: "Another poster",
            body: "She wanted company. I handed her a plan. The machines finished without us.",
          },
        ],
      },
    ],
  },
  // rc5-bal: Lily's chocolate (user, Oct 25 2026 11:37 / 11:41 / 11:42 AM CT; spec L66-69, scene 66). Offered once,
  // after her first date. Accept: Lily +5 and +25% of Alex's current max DE. Reject: Lily -5. No Shaken any more.
  lily_chocolate: {
    speaker: "Lily",
    // Canon text and labels: Story Editor, WCD_Story_Prose.txt L2866.
    text: "Here. Chocolate makes everything better. Well, not everything, but, like, 60% of things.",
    choices: [
      {
        label: "Take the piece",
        effects: [
          { op: "chocolate", accept: true },
          { op: "flag", id: "lily_chocolate_done" },
          { op: "flag", id: "lily_chocolate_taken" },
        ],
      },
      {
        label: "I'm okay, thanks",
        effects: [
          { op: "chocolate", accept: false },
          { op: "flag", id: "lily_chocolate_done" },
        ],
      },
    ],
  },
  lily_later: {
    speaker: "Lily",
    text: "Machines are fine. I only said sorry once. That's the record. You can go.",
  },
  amber_return: {
    speaker: "Amber",
    text: "No tape. I can spare an hour and I already hate that I said that. Sit. If you pitch the line, I go back to the emails.",
    choices: [
      {
        label: "Sit",
        effects: [
          { op: "affinity", id: "amber", n: 14 },
          { op: "bonus", id: "per", n: 1 },
          { op: "xp", n: 16 },
          { op: "energy", n: -10 },
          { op: "flag", id: "amber_return_done" },
          { op: "flag", id: "amber_return", on: false },
          { op: "flag", id: "amber_sat" },
          { op: "clearDate", id: "amber" },
          { op: "slot" },
          {
            op: "journal",
            id: "amber_sit",
            title: "No tape",
            body: "She put the measure away like it offended her. The coffee was just coffee. She did not get softer. She got quieter.",
          },
        ],
      },
      {
        label: "Pitch me the line",
        effects: [
          { op: "affinity", id: "amber", n: -4 },
          { op: "flag", id: "amber_return_done" },
          { op: "flag", id: "amber_return", on: false },
          { op: "flag", id: "amber_sold" },
          { op: "clearDate", id: "amber" },
          { op: "slot" },
          {
            op: "journal",
            id: "amber_pitch",
            title: "Back to work",
            body: "I asked for the product. She gave it, and the person left the table.",
          },
        ],
      },
    ],
  },
  amber_later: {
    speaker: "Amber",
    text: "I have a business. I also sat for an hour that wasn't a pitch. Don't waste the next one.",
  },
  anya_room: {
    speaker: "Anya",
    text: sceneLocParts(52).pre,
    wheel: { scene: 52, outcome: { default: "I'll just listen", aggressive: "Make it pay", direct: "Make it pay" } },
    choices: [
      {
        label: "I'll just listen",
        effects: [
          { op: "affinity", id: "anya", n: 14 },
          { op: "bonus", id: "cha", n: 1 },
          { op: "xp", n: 16 },
          { op: "energy", n: -10 },
          { op: "flag", id: "anya_room_done" },
          { op: "flag", id: "anya_room", on: false },
          { op: "flag", id: "anya_played" },
          { op: "clearDate", id: "anya" },
          { op: "slot" },
          {
            op: "journal",
            id: "anya_wrong",
            title: "Unfinished",
            body: "She played the song that doesn't pay. Nobody else was in the room. She hasn't named anyone.",
          },
        ],
      },
      {
        label: "Make it pay",
        effects: [
          { op: "affinity", id: "anya", n: -6 },
          { op: "flag", id: "anya_room_done" },
          { op: "flag", id: "anya_room", on: false },
          { op: "clearDate", id: "anya" },
          { op: "slot" },
          {
            op: "journal",
            id: "anya_single",
            title: "A product",
            body: "I told her to make it pay. She heard a hobby. She stopped. There is no one else to blame.",
          },
        ],
      },
    ],
  },
  anya_later: {
    speaker: "Anya",
    text: "The chair is still here. The song is still unfinished. That's the point. Don't rush it.",
  },
  // Task 71: canon scene 5 script+wheel (pack 01); live flags/journal/xp/energy kept.
  jess_room: {
    speaker: "Jess",
    text: sceneLocParts(5).pre,
    wheel: { scene: 5, outcome: { default: "Show up at six", flirt: "Try to get out of it", sigma: "Try to get out of it", deflect: "Try to get out of it" } },
    choices: [
      {
        label: "Show up at six",
        effects: [
          { op: "affinity", id: "jess", n: 14 },
          { op: "bonus", id: "phy", n: 1 },
          { op: "xp", n: 16 },
          { op: "energy", n: -12 },
          { op: "flag", id: "jess_room_done" },
          { op: "flag", id: "jess_room", on: false },
          { op: "flag", id: "jess_untime" },
          { op: "clearDate", id: "jess" },
          { op: "slot" },
          {
            op: "journal",
            id: "jess_lap",
            title: "Again",
            body: "She missed the split and started the next one before I could say anything useful. That was the respect.",
          },
        ],
      },
      {
        label: "Try to get out of it",
        effects: [
          { op: "affinity", id: "jess", n: -6 },
          { op: "flag", id: "jess_room_done" },
          { op: "flag", id: "jess_room", on: false },
          { op: "flag", id: "jess_timed" },
          { op: "clearDate", id: "jess" },
          { op: "slot" },
          {
            op: "journal",
            id: "jess_split",
            title: "Take it easy",
            body: "I offered her rest. She heard an insult and finished the lane without me.",
          },
        ],
      },
    ],
  },
  jess_later: {
    speaker: "Jess",
    text: "Lane's not a conversation. Tomorrow starts early. Don't expect a cooldown chat.",
  },
  // Task 72: canon scene 10 script+wheel (pack 01); live flags/journal/xp/energy kept.
  sarah_room: {
    speaker: "Sarah",
    text: sceneLocParts(10).pre,
    wheel: { scene: 10, outcome: { default: "Say you're in", flirt: "Brush it off", witty: "Brush it off", aggressive: "Brush it off" } },
    choices: [
      {
        label: "Say you're in",
        effects: [
          { op: "affinity", id: "sarah", n: 14 },
          { op: "bonus", id: "per", n: 1 },
          { op: "xp", n: 16 },
          { op: "energy", n: -10 },
          { op: "flag", id: "sarah_room_done" },
          { op: "flag", id: "sarah_room", on: false },
          { op: "flag", id: "sarah_names" },
          { op: "clearDate", id: "sarah" },
          { op: "slot" },
          {
            op: "journal",
            id: "sarah_names",
            title: "Off duty",
            body: "She introduced me like a neighbor, not a volunteer. The badge was in her pocket. The job wasn't.",
          },
        ],
      },
      {
        label: "Brush it off",
        effects: [
          { op: "affinity", id: "sarah", n: -4 },
          { op: "flag", id: "sarah_room_done" },
          { op: "flag", id: "sarah_room", on: false },
          { op: "flag", id: "sarah_office" },
          { op: "clearDate", id: "sarah" },
          { op: "slot" },
          {
            op: "journal",
            id: "sarah_run",
            title: "A title",
            body: "I offered her an office she didn't ask for. She wanted the corner. The speaker kept playing.",
          },
        ],
      },
    ],
  },
  sarah_later: {
    speaker: "Sarah",
    text: "The corner will be here next week. Bring a noun, or a reason. Not a speech.",
  },
  olivia_room: {
    speaker: "Olivia",
    text: "You cleaned up. Acceptable. I have twenty minutes and three better invitations. Say something I can use, or say something I can't. I'll notice which. Don't get comfortable.",
    choices: [
      {
        label: "I already have a basement",
        effects: [
          { op: "affinity", id: "olivia", n: 6 },
          { op: "bonus", id: "willpower", n: 1 },
          { op: "xp", n: 16 },
          { op: "energy", n: -8 },
          { op: "flag", id: "olivia_room_done" },
          { op: "flag", id: "olivia_room", on: false },
          { op: "flag", id: "olivia_unbought" },
          { op: "clearDate", id: "olivia" },
          { op: "slot" },
          {
            op: "journal",
            id: "olivia_gate",
            title: "Not furniture",
            body: "I didn't perform. She looked at me like a lock she couldn't pick yet. She didn't make me leave.",
          },
        ],
      },
      {
        label: "I can be useful",
        effects: [
          { op: "affinity", id: "olivia", n: 8 },
          { op: "flag", id: "olivia_room_done" },
          { op: "flag", id: "olivia_room", on: false },
          { op: "flag", id: "olivia_useful" },
          { op: "clearDate", id: "olivia" },
          { op: "slot" },
          {
            op: "journal",
            id: "olivia_use",
            title: "Useful",
            body: "I offered to be useful. She smiled like she'd won something small. The gate stayed a gate.",
          },
        ],
      },
    ],
  },
  olivia_later: {
    speaker: "Olivia",
    text: "You already used your twenty minutes. Don't practice a newer version of it.",
  },
  // Task 74: Amber pre-83 canon scenes (pack 04). Pop-ups (28/50/57 help/leave) come from dialogue.gen spec.
  amber_dinner: packNode("Amber",12,"amber","amber_dinner"),
  amber_testing: packNode("Amber",17,"amber","amber_testing"),
  amber_pressure: packNode("Amber",28,"amber","amber_pressure"),
  amber_lookbook: packNode("Amber",50,"amber","amber_lookbook"),
  amber_failed: packNode("Amber",57,"amber","amber_failed"),
  // Task 75: Sarah pre-93 BLOCKED-STUB (no canon prose/wheel lines in packs; title stub, real scoring/gate/popup).
  sarah_protest: packNode("Sarah",22,"sarah","sarah_protest","City Hall — Sarah's protest"),
  sarah_reform: packNode("Sarah",27,"sarah","sarah_reform","Police station — Sarah's reform meeting"),
  sarah_flyers: packNode("Sarah",64,"sarah","sarah_flyers","Sarah's campaign office — Unfinished flyers"),
  // Task 76: Lily pre-134 BLOCKED-STUB + scene 66 wheel stub feeding the canon chocolate offer.
  lily_romcom: packNode("Lily",8,"lily","lily_romcom","Lily's apartment — Rom-com night"),
  lily_visit: packNode("Lily",13,"lily","lily_visit","Lily's apartment — Another chaotic visit"),
  lily_lockout: packNode("Lily",18,"lily","lily_lockout","Outside Lily's apartment — Locked out again"),
  lily_inside: packNode("Lily",19,"lily","lily_inside","Inside Lily's apartment — After the lockout"),
  lily_sink: packNode("Lily",26,"lily","lily_sink","Lily's apartment — The broken sink"),
  lily_bench: { speaker: "Lily", text: "Coffee-shop bench — Lily finds Alex", wheel: { scene: 66, outcome: { default: "Stay with it" } }, choices: [packChoice("Stay with it","lily","lily_bench","lily_chocolate")] },
  // Task 77: Jess pre-166 BLOCKED-STUB.
  jess_5k: packNode("Jess",15,"jess","jess_5k","Jess's training area — Preparing for the 5K"),
  jess_hills: packNode("Jess",21,"jess","jess_hills","Hill-training area — Jess's hill sprints"),
  jess_bootcamp: packNode("Jess",25,"jess","jess_bootcamp","Park — Jess's military-style boot camp"),
  jess_hill: packNode("Jess",36,"jess","jess_hill","Park — Jess's hill workout"),
  jess_door: packNode("Jess",60,"jess","jess_door","Upstairs/front door — Jess arrives"),
  // Tasks 73+78: Olivia scene 30 mandatory first phone call (canon pack 01, single outcome);
  // scene 67 BLOCKED-STUB. olivia_room legacy extra kept (strip decision pending Gabriel).
  olivia_call: { speaker: "Olivia", text: sceneLocParts(30).pre, wheel: { scene: 30, outcome: { default: "Stay with it" } }, choices: [{ label: "Stay with it", effects: [{ op: "affinity", id: "olivia", n: 8 }, { op: "flag", id: "olivia_call_done" }, { op: "flag", id: "olivia_call", on: false }, { op: "flag", id: "olivia_met" }, { op: "clearDate", id: "olivia" }, { op: "slot" }] }] },
  olivia_criticism: packNode("Olivia",67,"olivia","olivia_criticism","Alex's bedroom — Olivia's criticism"),
};

export const THREADS: { id: CharacterId; beats: PhoneBeat[] }[] = [
  {
    id: "riley",
    beats: [
      {
        id: "riley_1",
        dayMin: 1,
        blockFlag: "riley_cold",
        hideFlag: "riley_date_done",
        hideAny: ["riley_date", "riley_date_done"],
        incoming: "Basement. I've got a lobby, a camera, and zero patience. Uptown theater. You in, or are you about to tell me to be careful?",
        choices: [
          {
            id: "alive",
            label: "I'm in. Film it.",
            reply: "Camera's charged. Don't be boring. Broadway, Uptown. If you say be careful, I'm leaving you in the lobby.",
            effects: [
              { op: "flag", id: "riley_date" },
              { op: "affinity", id: "riley", n: 8 },
            ],
          },
          {
            id: "scary",
            label: "Only if it's not a stunt.",
            reply: "It's a lobby, not a plane. Come anyway. I'll find the interesting part. Don't lecture me.",
            effects: [
              { op: "flag", id: "riley_date" },
              { op: "affinity", id: "riley", n: 4 },
            ],
          },
          {
            id: "wrong",
            label: "Be careful.",
            reply: "Never text me that again. Enjoy the dehumidifier.",
            effects: [
              { op: "affinity", id: "riley", n: -8 },
              { op: "flag", id: "riley_cold" },
            ],
          },
        ],
      },
      { id: "riley_wings_invite", needFlag: "riley_date_done", hideAny: ["riley_wings", "riley_wings_done", "riley_wings_missed"], incoming: loc("LOC_RILEY_PRE65_RILEY_WINGS_INVITE_MSG"), choices: [{ id: "yes", label: loc("LOC_RILEY_PRE65_RILEY_WINGS_INVITE_ACCEPT"), reply: "Show up.", effects: [{ op: "flag", id: "riley_wings" }] }, { id: "no", label: loc("LOC_RILEY_PRE65_RILEY_WINGS_INVITE_DECLINE"), reply: "Your loss.", effects: [{ op: "flag", id: "riley_wings_missed" }] }] },
      { id: "riley_rooftop_invite", needFlag: "riley_wings_done", hideAny: ["riley_rooftop", "riley_rooftop_done", "riley_rooftop_missed"], incoming: loc("LOC_RILEY_PRE65_RILEY_ROOFTOP_INVITE_MSG"), choices: [{ id: "yes", label: loc("LOC_RILEY_PRE65_RILEY_ROOFTOP_INVITE_ACCEPT"), reply: "Show up.", effects: [{ op: "flag", id: "riley_rooftop" }] }, { id: "no", label: loc("LOC_RILEY_PRE65_RILEY_ROOFTOP_INVITE_DECLINE"), reply: "Your loss.", effects: [{ op: "flag", id: "riley_rooftop_missed" }] }] },
      { id: "riley_wrigley_invite", needFlag: "riley_rooftop_done", hideAny: ["riley_wrigley", "riley_wrigley_done", "riley_wrigley_missed"], incoming: loc("LOC_RILEY_PRE65_RILEY_WRIGLEY_INVITE_MSG"), choices: [{ id: "yes", label: loc("LOC_RILEY_PRE65_RILEY_WRIGLEY_INVITE_ACCEPT"), reply: "Show up.", effects: [{ op: "flag", id: "riley_wrigley" }] }, { id: "no", label: loc("LOC_RILEY_PRE65_RILEY_WRIGLEY_INVITE_DECLINE"), reply: "Your loss.", effects: [{ op: "flag", id: "riley_wrigley_missed" }] }] },
      { id: "riley_vip_invite", needFlag: "riley_wrigley_done", hideAny: ["riley_vip", "riley_vip_done", "riley_vip_missed"], incoming: loc("LOC_RILEY_PRE65_RILEY_VIP_INVITE_MSG"), choices: [{ id: "yes", label: loc("LOC_RILEY_PRE65_RILEY_VIP_INVITE_ACCEPT"), reply: "Show up.", effects: [{ op: "flag", id: "riley_vip" }] }, { id: "no", label: loc("LOC_RILEY_PRE65_RILEY_VIP_INVITE_DECLINE"), reply: "Your loss.", effects: [{ op: "flag", id: "riley_vip_missed" }] }] },
      { id: "riley_helipad_invite", needFlag: "riley_vip_done", hideAny: ["riley_helipad", "riley_helipad_done", "riley_helipad_missed"], incoming: loc("LOC_RILEY_PRE65_RILEY_HELIPAD_INVITE_MSG"), choices: [{ id: "yes", label: loc("LOC_RILEY_PRE65_RILEY_HELIPAD_INVITE_ACCEPT"), reply: "Show up.", effects: [{ op: "flag", id: "riley_helipad" }] }] },
      { id: "riley_home_invite", needFlag: "riley_car_done", hideAny: ["riley_home", "riley_home_done", "riley_home_missed"], incoming: loc("LOC_RILEY_PRE65_HOME_INVITE_01"), choices: [{ id: "yes", label: loc("LOC_RILEY_PRE65_HOME_INVITE_ACCEPT"), reply: "Show up.", effects: [{ op: "flag", id: "riley_home" }] }] },
    ],
  },
  {
    id: "lily",
    beats: [
      {
        id: "lily_1",
        hideFlag: "lily_date_done",
        hideAny: ["lily_date", "lily_date_done"],
        incoming: "So… what do you do when you're not, um, living in a basement? Sorry if that's a weird opener. Sorry.",
        choices: [
          {
            id: "exist",
            label: "I exist. You good?",
            reply: "I got in trouble at the register again. Maybe fired. Sorry. The laundromat on Belmont is warm if you want to sit. I'll try not to drop anything.",
            effects: [
              { op: "flag", id: "lily_date" },
              { op: "affinity", id: "lily", n: 6 },
            ],
          },
          {
            id: "company",
            label: "Want company?",
            reply: "Yeah. Please. Don't make it a rescue. I'm already hard on myself. Machines, bad lighting, me.",
            effects: [
              { op: "flag", id: "lily_date" },
              { op: "affinity", id: "lily", n: 10 },
            ],
          },
          {
            id: "busy",
            label: "Kind of busy.",
            reply: "Okay. That's okay. Sorry. I'll be here. Or not. It's fine.",
            effects: [{ op: "affinity", id: "lily", n: -3 }],
          },
        ],
      },
      // Task 76 invites (blocked-stub titles; chain via INVITE_PREV done||missed).
      inviteBeat("lily_romcom","lily_date","Lily's apartment — Rom-com night","I'm in.","Not this time."),
      inviteBeat("lily_visit","lily_romcom","Lily's apartment — Another chaotic visit","I'm in.","Not this time."),
      inviteBeat("lily_lockout","lily_visit","Outside Lily's apartment — Locked out again","I'm in.","Not this time."),
      inviteBeat("lily_inside","lily_lockout","Inside Lily's apartment — After the lockout","I'm in.","Not this time."),
      inviteBeat("lily_sink","lily_inside","Lily's apartment — The broken sink","I'm in.","Not this time."),
      {
        id: "lily_2_fold",
        dayMin: 2,
        needFlag: "lily_folded",
        hideFlag: "lily_return_done",
        incoming: "I didn't say sorry once on the walk home. That's a lot for me. Same machines, if you want the version where I ask instead of apologize.",
        choices: [
          {
            id: "fold",
            label: "I'll fold again.",
            reply: "Okay. Don't make it a rescue.",
            effects: [
              { op: "flag", id: "lily_return" },
              { op: "affinity", id: "lily", n: 8 },
            ],
          },
          {
            id: "earn",
            label: "You don't have to earn it.",
            reply: "I'm trying to believe that. Come anyway.",
            effects: [
              { op: "flag", id: "lily_return" },
              { op: "flag", id: "lily_seen" },
              { op: "affinity", id: "lily", n: 6 },
            ],
          },
        ],
      },
      {
        id: "lily_2_beans",
        dayMin: 2,
        needFlag: "lily_beans",
        hideFlag: "lily_return_done",
        incoming: "The beans are still beans. You asked, which was nicer than a plan. Come back if you want. I'll try not to narrate my failure.",
        choices: [
          {
            id: "back",
            label: "I'll come back.",
            reply: "Machines. Bad lighting. Me, slightly less sorry.",
            effects: [
              { op: "flag", id: "lily_return" },
              { op: "affinity", id: "lily", n: 6 },
            ],
          },
          {
            id: "plan",
            label: "We should make a plan.",
            reply: "That's the poster again. I'll be here if the poster stays home.",
            effects: [{ op: "affinity", id: "lily", n: -2 }],
          },
        ],
      },
      {
        id: "lily_2_job",
        dayMin: 2,
        needFlag: "lily_lectured",
        hideFlag: "lily_return_done",
        incoming: "You were right about the job. You were also a poster. I'm at the machines if you want to try that sentence again without the advice.",
        choices: [
          {
            id: "fold",
            label: "I'll just fold.",
            reply: "Good. Leave the résumé in your pocket.",
            effects: [
              { op: "flag", id: "lily_return" },
              { op: "flag", id: "lily_repair" },
              { op: "affinity", id: "lily", n: 4 },
            ],
          },
          {
            id: "apply",
            label: "Get the application in.",
            reply: "Then don't come. I already have a mirror for that.",
            effects: [
              { op: "affinity", id: "lily", n: -4 },
              { op: "flag", id: "lily_closed" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "amber",
    beats: [
      {
        id: "amber_1",
        hideFlag: "amber_date_done",
        hideAny: ["amber_date", "amber_date_done"],
        incoming: "Too busy to play. Model for the eco line, or stop wasting the thread.",
        choices: [
          {
            id: "no_pack",
            label: "I don't have a six-pack.",
            reply: "Didn't ask for a billboard. Loop café, Ontario. This evening if you can be on time. Hoodie permitted. Don't compliment the struggle.",
            effects: [
              { op: "flag", id: "amber_date" },
              { op: "affinity", id: "amber", n: 8 },
            ],
          },
          {
            id: "stand",
            label: "I'll stand there.",
            reply: "Good. Don't rehearse a personality. Ontario. Evening.",
            effects: [
              { op: "flag", id: "amber_date" },
              { op: "affinity", id: "amber", n: 6 },
            ],
          },
          {
            id: "nah",
            label: "Nah.",
            reply: "Then don't waste the thread. I'm costing money by typing.",
            effects: [{ op: "affinity", id: "amber", n: -6 }],
          },
        ],
      },
      // Task 74 invites: canon incoming/accept/decline from pack 04 (50 has no invite text: title stub).
      inviteBeat("amber_dinner","amber_date","I need you to come with me to this dinner. It’s important. I need someone to back me up.","What exactly am I supposed to say? I don’t know much about lingerie or business.","I can't make the dinner."),
      inviteBeat("amber_testing","amber_dinner","I need you to test this for me. Wear it for a day and let me know how it feels.","I'll wear it.","I'll pass on the shirt."),
      inviteBeat("amber_pressure","amber_testing","Investor meeting at noon. Don’t be late.","I'll be there.","I can't make noon."),
      inviteBeat("amber_lookbook","amber_pressure","Downtown café — Amber's meeting","I'm in.","Not this time."),
      inviteBeat("amber_failed","amber_lookbook","Update: I need your help tomorrow. Investor follow-up meeting, 3 p.m. BE THERE.","I'll be there.","Not this time."),
      {
        id: "amber_2_stood",
        dayMin: 2,
        needFlag: "amber_stood",
        hideFlag: "amber_return_done",
        incoming: "You didn't waste the fitting. That's rarer than a six-pack. Ontario again. Not a fitting. I can spare an hour. Don't be late and don't get sentimental.",
        choices: [
          {
            id: "person",
            label: "I'll be a person.",
            reply: "On time. No tape. Don't rehearse.",
            effects: [
              { op: "flag", id: "amber_return" },
              { op: "affinity", id: "amber", n: 8 },
            ],
          },
          {
            id: "chart",
            label: "Send the size chart.",
            reply: "Then you wanted the job, not me. We're done.",
            effects: [
              { op: "affinity", id: "amber", n: -6 },
              { op: "flag", id: "amber_sold" },
            ],
          },
        ],
      },
      {
        id: "amber_2_flirt",
        dayMin: 2,
        needFlag: "amber_flirt",
        hideFlag: "amber_return_done",
        incoming: "The tape measure is not a personality. Mine or yours. Come back and don't audition.",
        choices: [
          {
            id: "no",
            label: "No audition.",
            reply: "Ontario. Coffee. Leave the bit at the L.",
            effects: [
              { op: "flag", id: "amber_return" },
              { op: "affinity", id: "amber", n: 6 },
            ],
          },
          {
            id: "joke",
            label: "It was a joke.",
            reply: "I bill for jokes. Don't text me the invoice.",
            effects: [
              { op: "affinity", id: "amber", n: -4 },
              { op: "flag", id: "amber_closed" },
            ],
          },
        ],
      },
      {
        id: "amber_2_person",
        dayMin: 2,
        needFlag: "amber_person",
        hideFlag: "amber_return_done",
        incoming: "You said you weren't a model. I respected the boundary and hated the lost hour. The coffee is still there if you can be unuseful on purpose and on time.",
        choices: [
          {
            id: "unuseful",
            label: "Unuseful. On time.",
            reply: "Good. I don't know how to want that yet. Show me.",
            effects: [
              { op: "flag", id: "amber_return" },
              { op: "flag", id: "amber_respected" },
              { op: "affinity", id: "amber", n: 8 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "anya",
    beats: [
      {
        id: "anya_1",
        dayMin: 2,
        hideFlag: "anya_room_done",
        hideAny: ["anya_met", "anya_room_done"],
        incoming: "The band is almost a band. Want to hear something that isn't finished? Don't call it a hobby.",
        choices: [
          {
            id: "dont_play",
            label: "I don't play anything.",
            reply: "Good. Finished is a corporate word. I'll send a room when the room feels like a room.",
            effects: [
              { op: "affinity", id: "anya", n: 8 },
              { op: "flag", id: "anya_met" },
              {
                op: "journal",
                id: "anya",
                title: "Unfinished",
                body: "Anya offered a song, not a résumé. No one else was in the thread.",
              },
            ],
          },
          {
            id: "what_music",
            label: "What kind of music?",
            reply: "The kind the city plays back if you let it. Don't rush it. I'll send a room.",
            effects: [
              { op: "affinity", id: "anya", n: 6 },
              { op: "flag", id: "anya_met" },
            ],
          },
        ],
      },
      { id: "anya_lake_invite", needFlag: "anya_gig_done", hideAny: ["anya_lake", "anya_lake_done", "anya_lake_missed"], incoming: loc("LOC_S009_ANYA_INVITE_01"), choices: [{ id: "yes", label: "I'm in.", reply: "Then come.", effects: [{ op: "flag", id: "anya_lake" }] }, { id: "no", label: "Not this time.", reply: "Then it passes.", effects: [{ op: "flag", id: "anya_lake_missed" }] }] },
      { id: "anya_art_invite", needFlag: "anya_lake_done", hideAny: ["anya_art", "anya_art_done", "anya_art_missed"], incoming: loc("LOC_S014_ANYA_INVITE_01"), choices: [{ id: "yes", label: "I'm in.", reply: "Then come.", effects: [{ op: "flag", id: "anya_art" }] }, { id: "no", label: "Not this time.", reply: "Then it passes.", effects: [{ op: "flag", id: "anya_art_missed" }] }] },
      { id: "anya_sound_invite", needFlag: "anya_art_done", hideAny: ["anya_sound", "anya_sound_done", "anya_sound_missed"], incoming: "Come to the sound bath tomorrow. It’ll align your chakras.", choices: [{ id: "yes", label: "I'm in.", reply: "Then come.", effects: [{ op: "flag", id: "anya_sound" }] }, { id: "no", label: "Not this time.", reply: "Then it passes.", effects: [{ op: "flag", id: "anya_sound_missed" }] }] },
      { id: "anya_mic_invite", needFlag: "anya_sound_done", hideAny: ["anya_mic", "anya_mic_done", "anya_mic_missed"], incoming: "Open mic night. You coming?", choices: [{ id: "yes", label: "I'm in.", reply: "Then come.", effects: [{ op: "flag", id: "anya_mic" }] }, { id: "no", label: "Not this time.", reply: "Then it passes.", effects: [{ op: "flag", id: "anya_mic_missed" }] }] },
      {
        id: "anya_2",
        dayMin: 3,
        needFlag: "anya_met",
        blockFlag: "anya_setlist",
        hideFlag: "anya_room_done",
        hideAny: ["anya_room", "anya_room_done"],
        incoming: "I wrote something last night and it might disappear if I keep it in the phone. Argyle. Third floor. The chair by the window. Don't clap, and don't tell me to make it pay.",
        choices: [
          {
            id: "up",
            label: "I'll come up.",
            reply: "Third floor. The chair by the window. Words are optional.",
            effects: [
              { op: "flag", id: "anya_room" },
            ],
          },
          {
            id: "smile",
            label: "Make it commercial.",
            reply: "Then you heard a product. Don't come up.",
            effects: [
              { op: "affinity", id: "anya", n: -6 },
              { op: "flag", id: "anya_setlist" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "jess",
    beats: [
      {
        id: "jess_1",
        dayMin: 2,
        hideFlag: "jess_room_done",
        hideAny: ["jess_met", "jess_room_done"],
        incoming: "Do you run, or do you make excuses? Taylor Street. Dawn. If you're late, don't come.",
        choices: [
          {
            id: "chased",
            label: "I'll be early.",
            reply: "Good. Warm up or go home. No excuses.",
            effects: [
              { op: "affinity", id: "jess", n: 8 },
              { op: "flag", id: "jess_met" },
              { op: "flag", id: "jess_chase" },
              { op: "bonus", id: "phy", n: 1 },
            ],
          },
          {
            id: "walk",
            label: "I could walk.",
            reply: "Walking is not training. Bring shoes anyway. Don't tell me to take it easy.",
            effects: [
              { op: "affinity", id: "jess", n: 4 },
              { op: "flag", id: "jess_met" },
              { op: "flag", id: "jess_walk" },
            ],
          },
        ],
      },
      {
        id: "jess_2_chase",
        dayMin: 3,
        needFlag: "jess_chase",
        blockFlag: "jess_medal",
        hideFlag: "jess_room_done",
        hideAny: ["jess_room", "jess_room_done"],
        incoming: "I missed the split. So I'm running it again. That's the whole philosophy. Taylor. Stand on the rail. No pep talk.",
        choices: [
          {
            id: "rail",
            label: "I'll be on the rail.",
            reply: "Then be there. If you say rest, I will pretend you aren't.",
            effects: [
              { op: "flag", id: "jess_room" },
              { op: "affinity", id: "jess", n: 8 },
            ],
          },
          {
            id: "medal",
            label: "You should take a day.",
            reply: "Then stay home. I don't do that sentence.",
            effects: [
              { op: "affinity", id: "jess", n: -6 },
              { op: "flag", id: "jess_medal" },
            ],
          },
        ],
      },
      {
        id: "jess_2_walk",
        dayMin: 3,
        needFlag: "jess_walk",
        hideFlag: "jess_room_done",
        hideAny: ["jess_room", "jess_room_done"],
        incoming: "You said walk. I trained anyway. The track's open if the shoes were real. Don't bring a speech about balance.",
        choices: [
          {
            id: "shoes",
            label: "Shoes on.",
            reply: "Taylor. Warm up. Don't tell me to stop.",
            effects: [
              { op: "flag", id: "jess_room" },
              { op: "affinity", id: "jess", n: 6 },
            ],
          },
        ],
      },
      // Task 77 invites (blocked-stub titles).
      inviteBeat("jess_5k","jess_room","Jess's training area — Preparing for the 5K","I'm in.","Not this time."),
      inviteBeat("jess_hills","jess_5k","Hill-training area — Jess's hill sprints","I'm in.","Not this time."),
      inviteBeat("jess_bootcamp","jess_hills","Park — Jess's military-style boot camp","I'm in.","Not this time."),
      inviteBeat("jess_hill","jess_bootcamp","Park — Jess's hill workout","I'm in.","Not this time."),
      inviteBeat("jess_door","jess_hill","Upstairs/front door — Jess arrives","I'm in.","Not this time."),
    ],
  },
  {
    id: "sarah",
    beats: [
      {
        id: "sarah_1",
        dayMin: 2,
        hideFlag: "sarah_room_done",
        hideAny: ["sarah_met", "sarah_room_done"],
        incoming: "Officer Hale. This app is a bad idea and I'm on shift. If you have a real sentence about the block, send it. No speeches.",
        choices: [
          {
            id: "real",
            label: "Porch lights. People answer or they don't.",
            need: { stat: "cha", min: 6 },
            reply: "Specific. I can use specific. I'm off later this week. Wells. Don't tell me how to do the job.",
            effects: [
              { op: "affinity", id: "sarah", n: 10 },
              { op: "flag", id: "sarah_met" },
              { op: "flag", id: "sarah_specific" },
              { op: "xp", n: 8 },
            ],
          },
          {
            id: "recycle",
            label: "I recycle?",
            reply: "Then recycle this conversation. Come back with a noun.",
            effects: [{ op: "affinity", id: "sarah", n: -4 }],
          },
          {
            id: "person",
            label: "Ask me in person.",
            reply: "Bold, from a basement. Hold that. I'll send a corner when I'm off duty. Not a speech. A corner.",
            effects: [
              { op: "affinity", id: "sarah", n: 5 },
              { op: "flag", id: "sarah_met" },
              { op: "flag", id: "sarah_person" },
            ],
          },
        ],
      },
      {
        id: "sarah_2_real",
        dayMin: 3,
        needFlag: "sarah_specific",
        hideFlag: "sarah_room_done",
        hideAny: ["sarah_room", "sarah_room_done"],
        incoming: "Wells. I'm off in an hour and I still sound like I'm on. Coffee, not a speech. If you came to fix the job without a fix, stay home.",
        choices: [
          {
            id: "porch",
            label: "I'll come. No speech.",
            reply: "Then come. Learn names. Leave the opinions in your pocket.",
            effects: [
              { op: "flag", id: "sarah_room" },
              { op: "affinity", id: "sarah", n: 8 },
            ],
          },
          {
            id: "poll",
            label: "You running for something?",
            reply: "There isn't a campaign in this text. Don't come.",
            effects: [
              { op: "affinity", id: "sarah", n: -6 },
              { op: "flag", id: "sarah_slogan" },
            ],
          },
        ],
      },
      {
        id: "sarah_2_person",
        dayMin: 3,
        needFlag: "sarah_person",
        hideFlag: "sarah_room_done",
        hideAny: ["sarah_room", "sarah_room_done"],
        incoming: "You said in person. Corner of Wells. I'm off duty. No speech. A noun.",
        choices: [
          {
            id: "noun",
            label: "I'll bring one.",
            reply: "Bring the people kind. The building can wait.",
            effects: [
              { op: "flag", id: "sarah_room" },
              { op: "affinity", id: "sarah", n: 6 },
            ],
          },
        ],
      },
      // Task 75 invites (blocked-stub titles).
      inviteBeat("sarah_protest","sarah_room","City Hall — Sarah's protest","I'm in.","Not this time."),
      inviteBeat("sarah_reform","sarah_protest","Police station — Sarah's reform meeting","I'm in.","Not this time."),
      inviteBeat("sarah_flyers","sarah_reform","Sarah's campaign office — Unfinished flyers","I'm in.","Not this time."),
    ],
  },
  {
    id: "olivia",
    beats: [
      {
        id: "olivia_1",
        dayMin: 3,
        hideFlag: "olivia_room_done",
        hideAny: ["olivia_met", "olivia_room_done"],
        incoming: "You matched above your pay grade. Most people waste my time. Impress me, or don't text again.",
        choices: [
          {
            id: "not_applying",
            label: "I'm not here to impress you.",
            reply: "That's either brave or a waste. Suspicious. The gate can wait. Don't look at me like you know me.",
            effects: [
              { op: "affinity", id: "olivia", n: 3 },
              { op: "flag", id: "olivia_met" },
              { op: "flag", id: "olivia_spine" },
              { op: "bonus", id: "willpower", n: 1 },
            ],
          },
          {
            id: "job",
            label: "What do I get out of this?",
            reply: "Good. You understand rooms. There isn't a job. There's a gate, and people who are useful. Later.",
            effects: [
              { op: "affinity", id: "olivia", n: 8 },
              { op: "flag", id: "olivia_met" },
              { op: "flag", id: "olivia_asked" },
            ],
          },
        ],
      },
      // Task 73: mandatory scene-30 call surfaces once Olivia is met; no decline (mandatory).
      { id: "olivia_call_beat", needFlag: "olivia_met", hideAny: ["olivia_call", "olivia_call_done"], incoming: "Olivia called. Not texted. Called.", choices: [{ id: "answer", label: "Answer", reply: "Nice to hear from you, too, Olivia.", effects: [{ op: "flag", id: "olivia_call" }] }] },
      {
        id: "olivia_2_spine",
        dayMin: 4,
        needFlag: "olivia_spine",
        blockFlag: "olivia_price",
        hideFlag: "olivia_room_done",
        hideAny: ["olivia_room", "olivia_room_done"],
        incoming: "You didn't fawn. Annoying. I keep thinking about it, which I dislike. Gate at Edgewater. Twenty minutes. Don't get comfortable.",
        choices: [
          {
            id: "nobow",
            label: "Twenty minutes.",
            reply: "Then the gate. Not the house. Don't practice a speech.",
            effects: [
              { op: "flag", id: "olivia_room" },
              { op: "affinity", id: "olivia", n: 6 },
            ],
          },
          {
            id: "pay",
            label: "What does your father pay?",
            reply: "That's my lever, not yours. Don't come to the gate.",
            effects: [
              { op: "affinity", id: "olivia", n: -8 },
              { op: "flag", id: "olivia_price" },
            ],
          },
        ],
      },
      {
        id: "olivia_2_job",
        dayMin: 4,
        needFlag: "olivia_asked",
        blockFlag: "olivia_price",
        hideFlag: "olivia_room_done",
        hideAny: ["olivia_room", "olivia_room_done"],
        incoming: "You asked what you get. Attention, if you don't embarrass me. The gate. Not the house. Twenty minutes. Don't get comfortable.",
        choices: [
          {
            id: "noresume",
            label: "I'll be on time.",
            reply: "Edgewater gate. If you get sentimental, I will pretend we never texted.",
            effects: [
              { op: "flag", id: "olivia_room" },
              { op: "affinity", id: "olivia", n: 6 },
            ],
          },
          {
            id: "pay",
            label: "Then what's it worth?",
            reply: "Worth is a word I use, not one you get to use on me. Don't come.",
            effects: [
              { op: "affinity", id: "olivia", n: -6 },
              { op: "flag", id: "olivia_price" },
            ],
          },
        ],
      },
      inviteBeat("olivia_criticism","olivia_call","Alex's bedroom — Olivia's criticism","I'm in.","Not this time."),
    ],
  },
];

type Avail = "date" | "side" | "gone";

type Phase = {
  where: string;
  avail: Avail;
  known: string[];
  open?: string[];
};

const NAME: Record<CharacterId, string> = {
  riley: "Riley",
  amber: "Amber",
  lily: "Lily",
  anya: "Anya",
  jess: "Jess",
  sarah: "Sarah",
  olivia: "Olivia",
};

const PHASE_INDEX: Record<Slot, number> = {
  early: 0,
  morning: 1,
  afternoon: 2,
  evening: 3,
  night: 4,
  late: 5,
};

const SCHEDULE: Record<CharacterId, Record<Slot, Phase>> = {
  riley: {
    early: {
      where: "Home over the sports bar, asleep",
      avail: "gone",
      known: ["Ugh… five more minutes.", "You're up already? Respect.", "Don't make me film this early.", "Coffee first. Then chaos."],
    },
    morning: {
      where: "Gym or a coffee run",
      avail: "date",
      known: ["Morning grind! You joining?", "Got a new stunt idea already.", "You look half-dead. Perfect for content.", "Let's make today interesting."],
    },
    afternoon: {
      where: "Out filming, or buried in an edit",
      avail: "date",
      known: ["I'm in the zone—don't break my flow.", "Wanna be in the next video?", "This edit is fire. Check it later.", "Bored yet? I can fix that."],
    },
    evening: {
      where: "Bars, rooftops, wherever the shot is",
      avail: "date",
      known: ["Night's just getting started.", "I know a place. You in?", "Don't be boring tonight.", "Camera's charged. Are you?"],
    },
    night: {
      where: "Still out. Clubs, late content",
      avail: "date",
      known: ["VIP or the sidewalk. Your call.", "This is the real Chicago.", "You're actually fun when you stop overthinking.", "Stay out with me."],
      open: ["VIP or the sidewalk. Your call.", "This is the real Chicago.", "Camera's charged. Don't be boring.", "Stay out if you can keep up."],
    },
    late: {
      where: "Home, or pretending she has a bedtime",
      avail: "gone",
      known: ["Okay… maybe we call it.", "You're still here? Cute.", "Tomorrow's gonna hurt.", "Don't tell anyone I have a bedtime."],
      open: ["Okay… maybe we call it.", "If you're texting, it better be interesting.", "Tomorrow's gonna hurt.", "Don't tell anyone I have a bedtime."],
    },
  },
  amber: {
    early: {
      where: "Studio. Already working",
      avail: "side",
      known: ["You're early. I like that.", "Don't waste my time.", "Coffee's over there.", "I already have three emails waiting."],
    },
    morning: {
      where: "Studio or a meeting",
      avail: "side",
      known: ["Pitch mode is on.", "You actually showed up. Good.", "I need honest feedback, not flattery.", "My schedule is packed. Make it count."],
    },
    afternoon: {
      where: "Studio. Calls, samples, no small talk",
      avail: "date",
      known: ["I'm in the middle of something.", "Sit. Watch. Learn.", "This fabric sample is garbage.", "You still useful today?"],
    },
    evening: {
      where: "A dinner meeting, or the hour she can spare",
      avail: "date",
      known: ["I can spare an hour. Don't waste it.", "Business first, then… maybe.", "You cleaned up decently.", "I don't do small talk."],
      open: ["I can spare an hour. Don't waste it.", "Business first.", "You're on time. Good.", "I don't do small talk."],
    },
    night: {
      where: "Loft, or a bar that isn't a scene",
      avail: "date",
      known: ["Long day. Don't expect sunshine.", "You're still here. Interesting.", "I hate admitting I needed the company.", "Stay if you're going to be quiet."],
      open: ["Long day. Don't expect sunshine.", "You're still here. Interesting.", "Don't get comfortable.", "Stay if you're going to be quiet."],
    },
    late: {
      where: "Home. Asleep, or pretending",
      avail: "gone",
      known: ["I should be asleep.", "This doesn't mean anything.", "Lock the door when you leave.", "…Thanks for not talking too much."],
      open: ["I should be asleep.", "This doesn't mean anything.", "Don't knock unless it's worth money.", "I'm not doing feelings at this hour."],
    },
  },
  lily: {
    early: {
      where: "Home. Barely awake",
      avail: "gone",
      known: ["Oh! You're here early…", "I spilled coffee already.", "Sorry about the mess. Again.", "You want toast? I might burn it."],
    },
    morning: {
      where: "Home, or the store that might fire her",
      avail: "date",
      known: ["I got in trouble again… maybe.", "Want to just sit with me?", "You're really patient.", "I like when it's quiet like this."],
      open: ["I got in trouble again… maybe.", "Want to just sit? Sorry.", "Sorry. Hi.", "I like when it's quiet like this."],
    },
    afternoon: {
      where: "The neighborhood, probably locked out",
      avail: "date",
      known: ["I locked myself out. Classic.", "You always show up at the right time.", "Can we do something normal today?", "I feel safer when you're around."],
      open: ["I locked myself out. Classic.", "Sorry. Hi again.", "Can we do something that isn't a disaster?", "I already apologized to a door."],
    },
    evening: {
      where: "Home. Something is burning",
      avail: "date",
      known: ["I tried to cook. It… mostly survived.", "Stay for a movie?", "You don't have to fix everything.", "Just… don't leave yet."],
      open: ["I tried to cook. It… mostly survived.", "Stay for a movie? Sorry if that's a lot.", "You don't have to fix it.", "Don't laugh. Okay, you can."],
    },
    night: {
      where: "Home",
      avail: "date",
      known: ["The apartment feels less empty with you.", "Can we talk about nothing?", "I'm trying not to need you so much.", "Will you stay a bit longer?"],
      open: ["The apartment is a mess. Sorry.", "Can we talk about nothing?", "I'm trying not to say sorry.", "You can go. It's fine. Sorry."],
    },
    late: {
      where: "Home. Can't sleep",
      avail: "gone",
      known: ["I can't sleep.", "You can crash on the couch… or not.", "Sorry if I'm clingy.", "Goodnight. For real this time."],
      open: ["I can't sleep.", "Sorry if this text is weird.", "I dropped my phone on my face.", "Goodnight. For real. Sorry."],
    },
  },
  anya: {
    early: {
      where: "The walk-up, or the lakefront",
      avail: "side",
      known: ["The sky's doing something weird today.", "You're vibrating differently.", "Sit. Breathe.", "Words are optional."],
      open: ["The sky's doing something weird today.", "You're up. The lake is too.", "Sit, if you want.", "Words are optional."],
    },
    morning: {
      where: "Rehearsal, or a café that isn't a schedule",
      avail: "side",
      known: ["I wrote something last night.", "Want to hear it before it disappears?", "Time is a suggestion.", "You feel heavy. Want to shed it?"],
      open: ["I wrote something last night.", "Want to hear it before it disappears?", "Time is a suggestion.", "Don't call it a hobby."],
    },
    afternoon: {
      where: "The lake, or wherever the light is",
      avail: "date",
      known: ["Paint with me. No rules.", "The lake is louder today.", "You're allowed to just exist.", "Don't force the moment."],
    },
    evening: {
      where: "A room that might become a show",
      avail: "date",
      known: ["I might play later. Or not.", "Come if you feel like it.", "Stage lights change people.", "Stay for the after-quiet."],
    },
    night: {
      where: "Walking. No plan",
      avail: "date",
      known: ["The city's softer at night.", "Walk with me.", "I don't need a plan.", "You're easy to be silent with."],
      open: ["The city's softer at night.", "Walk if you want.", "I don't need a plan.", "Silence is allowed."],
    },
    late: {
      where: "Still out, or the walk-up",
      avail: "side",
      known: ["Sleep is overrated.", "The stars are doing their thing.", "You can crash. Or keep walking.", "Nothing has to mean anything right now."],
    },
  },
  jess: {
    early: {
      where: "Taylor Street track",
      avail: "side",
      known: ["You're late.", "Warm up or go home.", "No excuses today.", "I respect that you showed up."],
    },
    morning: {
      where: "The training facility",
      avail: "side",
      known: ["Keep your form tight.", "Pain is information.", "You improving or just surviving?", "Good. Again."],
    },
    afternoon: {
      where: "Recovery. Still training",
      avail: "side",
      known: ["Recovery is still training.", "Don't waste the rest day.", "You're softer than you pretend.", "Hydrate."],
      open: ["Recovery is still training.", "Don't waste the rest day.", "If you're here, you're working.", "Hydrate."],
    },
    evening: {
      where: "Done for the day. Barely",
      avail: "date",
      known: ["I can eat. That's it.", "No late nights before sessions.", "You actually care. Weird.", "Sit. Don't talk if you don't want to."],
      open: ["I can eat. That's it.", "No late nights before sessions.", "Don't suggest I skip.", "Sit. Don't talk if you don't want to."],
    },
    night: {
      where: "Home. Lights out soon",
      avail: "gone",
      known: ["Lights out soon.", "Tomorrow starts early.", "You're still here.", "Don't expect cuddles."],
    },
    late: {
      where: "Home. Asleep, or stretching in the dark",
      avail: "gone",
      known: ["Go sleep.", "I'm serious.", "…Fine. Five minutes.", "Don't make this a habit."],
    },
  },
  sarah: {
    early: {
      where: "Already at the desk, or about to be",
      avail: "side",
      known: ["I have briefings in twenty.", "Make it quick.", "You're reliable. That matters.", "Coffee's non-negotiable."],
      open: ["I have briefings in twenty.", "Make it quick.", "I'm on in twenty.", "Coffee's non-negotiable."],
    },
    morning: {
      where: "The district, then the civic desk",
      avail: "side",
      known: ["We're behind schedule.", "I need clarity, not comfort.", "You actually read the draft?", "Good. Stay useful."],
      open: ["We're behind schedule.", "I need clarity, not comfort.", "Be direct.", "Good. Don't bring a speech."],
    },
    afternoon: {
      where: "Field work, or a meeting she can't skip",
      avail: "side",
      known: ["Walk with me.", "No cameras right now.", "I trust your judgment more than most.", "Don't flatter me."],
      open: ["Walk with me.", "No cameras right now.", "Be direct.", "Don't flatter me."],
    },
    evening: {
      where: "Off duty. Trying",
      avail: "date",
      known: ["I can give you an hour.", "No politics at the table… try.", "You see through the armor. Annoying.", "Stay if you're going to be real."],
      open: ["I can give you an hour.", "No speeches at the table.", "I'm still an officer in my head.", "Stay if you're going to be direct."],
    },
    night: {
      where: "Home. The city isn't",
      avail: "date",
      known: ["The city doesn't sleep. Neither do I.", "Take the blazer off. Metaphorically.", "I hate needing this.", "You're safe here."],
      open: ["The city doesn't sleep. Neither do I, yet.", "Off duty. Trying.", "Don't make this a speech.", "You can sit."],
    },
    late: {
      where: "Home",
      avail: "gone",
      known: ["I should work.", "…Don't go yet.", "This stays between us.", "Thank you. For not asking too much."],
      open: ["I should sleep.", "The radio's off. That's the whole event.", "This stays between us.", "Goodnight. I'm still an officer in the morning."],
    },
  },
  olivia: {
    early: {
      where: "The house. Not offering breakfast",
      avail: "side",
      known: ["You're early. Ambitious.", "Don't expect breakfast.", "I look better after coffee.", "Why are you really here?"],
    },
    morning: {
      where: "Errands that look like leisure",
      avail: "side",
      known: ["I have standards.", "Most people waste my time.", "You're persistent. I'll give you that.", "Make it interesting."],
    },
    afternoon: {
      where: "Appointments, or the house",
      avail: "date",
      known: ["I don't do pity.", "You actually showed up.", "Don't look at me like that.", "I can spare twenty minutes."],
    },
    evening: {
      where: "Dinner, if you earned the chair",
      avail: "date",
      known: ["You cleaned up. Acceptable.", "I hate needing anyone.", "One drink. That's the deal.", "Don't get comfortable."],
      open: ["You cleaned up. Acceptable.", "One drink. That's the deal.", "Don't get comfortable.", "Impress me or leave."],
    },
    night: {
      where: "The house. Quiet, which she dislikes",
      avail: "date",
      known: ["The quiet is louder than I expected.", "You're still here.", "I don't trust easy.", "Stay. Just… stay."],
      open: ["The quiet is expensive.", "You're still here. Why?", "I don't trust easy.", "Don't get comfortable."],
    },
    late: {
      where: "The house",
      avail: "side",
      known: ["I should make you leave.", "…Don't.", "This doesn't fix anything.", "Goodnight, Alex."],
      open: ["I should make you leave.", "This doesn't fix your basement.", "Don't tell people you were here.", "Goodnight. That's all you get."],
    },
  },
};

export const MEET: Record<CharacterId, { node: string; label: string; effects: Effect[] }> = {
  riley: { node: "riley_date", label: "I'm in. Film it.", effects: [{ op: "flag", id: "riley_date" }] },
  amber: { node: "amber_date", label: "I'll stand. I won't waste it.", effects: [{ op: "flag", id: "amber_date" }] },
  lily: { node: "lily_date", label: "I can sit. If that's okay.", effects: [{ op: "flag", id: "lily_date" }] },
  anya: {
    node: "anya_gig",
    label: "I'll listen.",
    effects: [
      { op: "flag", id: "anya_gig" },
      { op: "flag", id: "anya_met" },
    ],
  },
  jess: {
    node: "jess_room",
    label: "I'll warm up. No speech.",
    effects: [
      { op: "flag", id: "jess_room" },
      { op: "flag", id: "jess_met" },
      { op: "flag", id: "jess_chase" },
    ],
  },
  sarah: {
    node: "sarah_room",
    label: "Off duty. I'll be direct.",
    effects: [
      { op: "flag", id: "sarah_room" },
      { op: "flag", id: "sarah_met" },
      { op: "flag", id: "sarah_specific" },
    ],
  },
  olivia: {
    node: "olivia_room",
    label: "Twenty minutes. I'll make them count.",
    effects: [
      { op: "flag", id: "olivia_room" },
      { op: "flag", id: "olivia_met" },
    ],
  },
};

export function scheduleBeat(id: CharacterId, save: Save): Phase {
  return SCHEDULE[id][save.slot];
}

function metAlready(id: CharacterId, save: Save): boolean {
  if (save.affinity[id] >= 12) return true;
  const f = save.flags;
  if (id === "riley") return Boolean(f.riley_date_done || f.riley_honest || f.riley_bit || f.riley_bailed);
  if (id === "amber") return Boolean(f.amber_date_done);
  if (id === "lily") return Boolean(f.lily_date_done);
  if (id === "anya") return Boolean(f.anya_room_done || f.anya_met);
  if (id === "jess") return Boolean(f.jess_room_done || f.jess_met);
  if (id === "sarah") return Boolean(f.sarah_room_done || f.sarah_met);
  return Boolean(f.olivia_room_done || f.olivia_met);
}

export function phaseLine(id: CharacterId, save: Save): string {
  const phase = scheduleBeat(id, save);
  const lines = !metAlready(id, save) && phase.open ? phase.open : phase.known;
  const i = (save.day + PHASE_INDEX[save.slot]) % lines.length;
  return lines[i] ?? lines[0] ?? "";
}

export function activeStory(id: CharacterId, save: Save): string | null {
  const f = save.flags;
  if (id === "riley") {
    for (const n of ["riley_date","riley_wings","riley_rooftop","riley_wrigley","riley_vip","riley_helipad","riley_heli","riley_landing","riley_car","riley_home"]) if (f[n] && !f[n+"_done"]) return n;
    return null;
  }
  // Staged pre-gate scenes (tasks 74-78) take priority over legacy return padding.
  const staged: Record<string,string[]> = {
    lily: ["lily_romcom","lily_visit","lily_lockout","lily_inside","lily_sink","lily_bench"],
    amber: ["amber_dinner","amber_testing","amber_pressure","amber_lookbook","amber_failed"],
    jess: ["jess_5k","jess_hills","jess_bootcamp","jess_hill","jess_door"],
    sarah: ["sarah_protest","sarah_reform","sarah_flyers"],
    olivia: ["olivia_call","olivia_criticism"],
  };
  for (const n of staged[id] ?? []) if (f[n] && !f[n+"_done"]) return n;
  if (id === "lily") {
    if (f.lily_return && !f.lily_return_done) return "lily_return";
    if (f.lily_date && !f.lily_date_done) return "lily_date";
    return null;
  }
  if (id === "amber") {
    if (f.amber_return && !f.amber_return_done) return "amber_return";
    if (f.amber_date && !f.amber_date_done) return "amber_date";
    return null;
  }
  if (id === "anya") { for (const n of ["anya_gig","anya_lake","anya_art","anya_sound","anya_mic","anya_room"]) if (f[n] && !f[n+"_done"]) return n; return null; }
  if (id === "jess") return f.jess_room && !f.jess_room_done ? "jess_room" : null;
  if (id === "sarah") return f.sarah_room && !f.sarah_room_done ? "sarah_room" : null;
  return f.olivia_room && !f.olivia_room_done ? "olivia_room" : null;
}

function canStart(id: CharacterId, save: Save): boolean {
  if (activeStory(id, save)) return false;
  const f = save.flags;
  if (id === "riley") return !f.riley_date_done && !f.riley_cold && !f.riley_closed;
  if (id === "lily") return !f.lily_date_done && !f.lily_closed;
  if (id === "amber") return !f.amber_date_done && !f.amber_closed;
  if (id === "anya") return !f.anya_gig_done && !f.anya_room_done && !f.anya_setlist;
  if (id === "jess") return !f.jess_room_done && !f.jess_medal;
  if (id === "sarah") return !f.sarah_room_done && !f.sarah_slogan;
  return !f.olivia_room_done && !f.olivia_price;
}

export function talkNode(id: CharacterId, save: Save): string {
  const story = activeStory(id, save);
  if (story) return story;
  if (scheduleBeat(id, save).avail === "gone") return `away_${id}`;
  // rc5-bal: Lily's chocolate (scene 66 item) is offered once, the next time Alex talks to her after her first date.
  if (id === "lily" && save.flags.lily_date_done && !save.flags.lily_chocolate_done) return save.flags.lily_bench_done ? "lily_chocolate" : "lily_bench";
  const link = linkNode(id, save);
  if (link) return link;
  const f = save.flags;
  if (id === "riley" && (f.riley_kept || f.riley_clip)) return "riley_later";
  if (id === "lily" && (f.lily_steady || f.lily_poster)) return "lily_later";
  if (id === "amber" && (f.amber_sat || f.amber_sold)) return "amber_later";
  if (id === "anya" && f.anya_room_done) return "anya_later";
  if (id === "jess" && f.jess_room_done) return "jess_later";
  if (id === "sarah" && f.sarah_room_done) return "sarah_later";
  if (id === "olivia" && f.olivia_room_done) return "olivia_later";
  if (id === "riley" && f.riley_date_done) return "riley_after";
  if (id === "lily" && f.lily_date_done) return "lily_after";
  if (id === "amber" && f.amber_date_done) return "amber_after";
  return `greet_${id}`;
}

export function npcVisible(id: CharacterId, save: Save): boolean {
  return !talkNode(id, save).startsWith("away_");
}

export function phaseBlurb(id: CharacterId, save: Save): string {
  if (activeStory(id, save)) return "Story scene. The schedule waits.";
  const phase = scheduleBeat(id, save);
  const tag = phase.avail === "gone" ? "Away" : phase.avail === "date" ? "Date" : "Talk";
  return `${tag}. ${phase.where}`;
}

export function openDateLine(save: Save): string | null {
  const names = CAST.filter((c) => scheduleBeat(c.id, save).avail === "date" && canStart(c.id, save)).map((c) => c.name);
  if (!names.length) return null;
  const verb = names.length === 1 ? "can start a date this phase" : "can start dates this phase";
  return `${names.join(", ")} ${verb}. The L map shows who is actually there.`;
}

const TONES: { stat: StatId; label: string }[] = [
  { stat: "cha", label: "Flirt" },
  { stat: "willpower", label: "Stand alone" },
  { stat: "per", label: "Say it plain" },
  { stat: "dex", label: "Deflect" },
  { stat: "int", label: "Wit" },
  { stat: "phy", label: "Push" },
  { stat: "dream", label: "Stay with it" },
];

function shopLine(save: Save): Line {
  const choices: Choice[] = SHOP.filter((item) => save.dreamCoins >= item.price).map((item) => ({
    label: `${item.name} · ${item.price}`,
    next: "dream_shop",
    effects:
      item.id === "stone"
        ? [
            { op: "stones", n: 1 },
            { op: "dreamCoin", n: -item.price },
          ]
        : [
            { op: "item", id: item.id, n: 1 },
            { op: "dreamCoin", n: -item.price },
          ],
  }));
  choices.push({ label: "Not today" });
  return {
    speaker: "The stall",
    text:
      choices.length > 1
        ? "Dreamage. Food, a waking stone, or something you can wear. She is not for sale."
        : "Come back when the Dreamage means something.",
    choices,
  };
}

function hillLine(save: Save): Line {
  const strong = invested(save, "phy");
  return {
    speaker: "Alex",
    text: strong ? "The rise is a block, not a wall." : "You can take it. It will cost more in the legs.",
    choices: [
      {
        label: strong ? "Take the hill" : "Climb anyway",
        effects: strong
          ? [
              { op: "xp", n: 12 },
              { op: "energy", n: -4 },
            ]
          : [
              { op: "xp", n: 4 },
              { op: "energy", n: -8 },
            ],
      },
      { label: "Walk around" },
    ],
  };
}

function alleyLine(): Line {
  return {
    speaker: "Alex",
    text: "The gap between the blocks is a real cut. The avenue is the long way.",
    choices: [
      { label: "Take the cut", effects: [{ op: "shift", x: 44, z: 44 }] },
      { label: "Stay on the avenue" },
    ],
  };
}

function plaqueLine(save: Save): Line {
  return {
    speaker: "Alex",
    text: invested(save, "per")
      ? "The scratches point east off the avenue, near the forty-fourth. Dexterity is what opens that cut."
      : "Scratches on the brick. They might be a map. They aren't, yet.",
    choices: [{ label: "Leave it" }],
  };
}

const TONE_TEXT: Record<StatId, Record<CharacterId, string>> = {
  cha: {
    riley: "She doesn't lower the camera. She does stop talking to it.",
    amber: "A minute, she says. She does not check the time.",
    lily: "The sorry dies halfway out. She looks at you instead.",
    anya: "You don't name the song. She keeps playing anyway.",
    jess: "She snorts. The next split is still hers. She lets you watch it.",
    sarah: "One sentence, not a speech. She answers with one of her own.",
    olivia: "You don't get comfortable. She notices, and she stays in the doorway.",
  },
  willpower: {
    riley: "You don't fill her silence. She hates it, and she stays.",
    amber: "You let the bill sit. She respects a person who can.",
    lily: "You don't take the apology. She has to stand in the room with it.",
    anya: "You don't clap. The last note gets to finish.",
    jess: "No pep talk. She runs the split again because it was short.",
    sarah: "You give her the noun and stop. She can work with that.",
    olivia: "You stay on your side of the gate. She does not tell you to leave.",
  },
  per: {
    riley: "The take is already over. You say so. She rewinds without the speech.",
    amber: "She's already decided. You name the decision. She doesn't deny it.",
    lily: "The sorry is covering a question. You ask the question.",
    anya: "The song changed in the middle. You heard the change. She nods once.",
    jess: "The split was the third step, not the finish. She already knew. Now you do.",
    sarah: "You say what the corner is, not what it means. She keeps the rest.",
    olivia: "The gate is a test. You say that. She does not correct you.",
  },
  dex: {
    riley: "You step out of the shot. She has to film the room, not you.",
    amber: "You dodge the invoice in the sentence. She almost smiles.",
    lily: "You let the basket roll and catch it. She stops apologizing for that one.",
    anya: "You move the chair without talking over the bar. She keeps the tune.",
    jess: "You get off the lane. She has the split.",
    sarah: "You take the sidewalk she left open. She doesn't have to move you.",
    olivia: "You don't lean on the gate. The hinge stays quiet.",
  },
  int: {
    riley: "One joke about the lens, not about her. She keeps it for later and won't say so.",
    amber: "You price the hour back at her. She likes the arithmetic.",
    lily: "You thank her for the machine, not for the sorry. She hears the difference.",
    anya: "You ask what the bridge is doing. She answers like a person, not a set list.",
    jess: "You count the split with her. No speech attached.",
    sarah: "A precise sentence. She files it and does not decorate it.",
    olivia: "You name the terms without accepting them. She can work with a mind.",
  },
  phy: {
    riley: "You hold the light where she points. She stops calling you careful.",
    amber: "You take the long block at her pace. She does not slow down for you.",
    lily: "You haul the wet load. She protests once, then lets you.",
    anya: "You move the amp. She doesn't ask the song to pay for it.",
    jess: "You match the first half of the split. She doesn't praise it. She nods.",
    sarah: "You keep walking when she does. The corner stays a corner.",
    olivia: "You don't crowd the step. She can see you can leave.",
  },
  dream: {
    riley: "You stay after the take. She doesn't narrate it.",
    amber: "You sit the extra minute she didn't sell. She lets it be quiet.",
    lily: "You stay while the dryer finishes. She doesn't apologize for the time.",
    anya: "You stay for the last unfinished bar. She doesn't turn it into a show.",
    jess: "You wait out the extra rep. That's the whole kindness.",
    sarah: "You stay on the corner until her coffee is gone. No speech rides along.",
    olivia: "You stay where you were asked to stay. She does not offer the house.",
  },
};

function toneLine(node: string, save: Save): Line | undefined {
  const parts = node.split("_");
  const id = parts[1] as CharacterId;
  const stat = parts[2] as StatId;
  if (!NAME[id] || !TONE_TEXT[stat]?.[id]) return undefined;
  if (!invested(save, stat)) {
    return { speaker: NAME[id], text: "Not that version of you. Not today.", choices: [{ label: "Fair" }] };
  }
  return {
    speaker: NAME[id],
    text: TONE_TEXT[stat][id],
    // Free and repeatable: capped per woman per day (Proposal (Bug Triage), pending user; affinity.ts freeGain).
    choices: [{ label: "Leave it there", effects: [{ op: "affinity", id, n: 1, free: true }] }],
  };
}

export function resolveLine(node: string, save: Save): Line | undefined {
  if (node === "board") return boardLine(save);
  if (node === "jobs") return jobsLine(save);
  if (node === "dream_shop") return shopLine(save);
  if (node === "hill") return hillLine(save);
  if (node === "alley") return alleyLine();
  if (node === "plaque") return plaqueLine(save);
  if (node.startsWith("tone_")) return toneLine(node, save);
  if (node.startsWith("hood_")) return hoodLine(node.slice(5), save);
  if (node.startsWith("dream_pad_")) {
    const dungeon = node.slice("dream_pad_".length) as DungeonId;
    return dreamPadLine(dungeon, save);
  }
  if (node.startsWith("away_")) {
    const id = node.slice(5) as CharacterId;
    if (!NAME[id]) return LINES[node];
    return { speaker: "Alex", text: `${NAME[id]} isn't here. ${scheduleBeat(id, save).where}.` };
  }
  if (node.startsWith("greet_")) {
    const id = node.slice(6) as CharacterId;
    if (!NAME[id]) return LINES[node];
    const choices: Choice[] = [];
    if (scheduleBeat(id, save).avail === "date" && canStart(id, save)) {
      const meet = MEET[id];
      choices.push({ label: meet.label, next: meet.node, effects: meet.effects });
    }
    if ((save.ranks?.[id] ?? 0) >= 5 && !save.drive) {
      choices.push({
        label: "Let her drive",
        effects: [
          { op: "drive", id },
          { op: "scene", id: "city" },
        ],
      });
    }
    for (const tone of TONES) {
      if (!invested(save, tone.stat)) continue;
      choices.push({ label: tone.label, next: `tone_${id}_${tone.stat}` });
    }
    choices.push({ label: "Not this hour" });
    return { speaker: NAME[id], text: phaseLine(id, save), choices };
  }
  const chained=node.match(/^(anya_(?:gig|lake|art|sound|mic|room)|riley_(?:wings|rooftop|wrigley|vip|helipad|heli|landing|car|home))_\d+$/); return LINES[node] ?? LINK_LINES[node] ?? (chained?LINES[chained[1]]:undefined);
}

export type District = {
  id: string;
  ward: string;
  name: string;
  area: string;
  img: string;
  blurb: string;
  scene?: SceneId;
  who?: CharacterId;
  open: (save: Save) => boolean;
  closed: string;
};

export const DISTRICTS: District[] = [
  {
    id: "south",
    ward: "south",
    name: "South",
    area: "Bronzeville",
    img: "/art/districts/south.jpg",
    blurb: "Indiana off 35th. Parents' bungalow. The only door that already knows your name.",
    scene: "bronzeville",
    open: () => true,
    closed: "",
  },
  {
    id: "far-north",
    ward: "north",
    name: "Far North",
    area: "Uptown",
    img: "/art/districts/far-north.jpg",
    blurb: "Abandoned theater on Broadway. She only names it when she wants you in the shot.",
    scene: "theater",
    who: "riley",
    open: (s) => npcVisible("riley", s),
    closed: "Riley isn't at the theater this hour.",
  },
  {
    id: "northwest",
    ward: "northwest",
    name: "Northwest",
    area: "Avondale",
    img: "/art/districts/northwest.jpg",
    blurb: "Laundromat at Belmont and Milwaukee. She will apologize. Let her.",
    scene: "laundry",
    who: "lily",
    open: (s) => npcVisible("lily", s),
    closed: "Lily isn't at the machines this hour.",
  },
  {
    id: "central",
    ward: "central",
    name: "Central",
    area: "The Loop",
    img: "/art/districts/central.jpg",
    blurb: "Ontario café. Don't waste her time.",
    scene: "cafe",
    who: "amber",
    open: (s) => npcVisible("amber", s),
    closed: "Amber isn't spending this hour on you.",
  },
  {
    id: "north",
    ward: "north",
    name: "North",
    area: "Wrigleyville",
    img: "/art/districts/north.jpg",
    blurb: "Riley's side of the north. The theater door is the one that opens.",
    open: () => false,
    closed: "Wrigleyville stays a rumor. Use the theater when she's actually out.",
  },
  {
    id: "west",
    ward: "west",
    name: "West",
    area: "Wicker Park",
    img: "/art/districts/west.jpg",
    blurb: "Amber's loft. The café is the door you have.",
    open: () => false,
    closed: "The loft isn't the door. The café is, when she's working.",
  },
  {
    id: "near-west",
    ward: "nearwest",
    name: "Near West",
    area: "Medical District",
    img: "/art/districts/near-west.jpg",
    blurb: "Taylor Street. She trains. She does not take a day because you asked.",
    scene: "track",
    who: "jess",
    open: (s) => npcVisible("jess", s),
    closed: "Jess isn't on the track this hour.",
  },
  {
    id: "southwest",
    ward: "southwest",
    name: "Southwest",
    area: "Industrial",
    img: "/art/districts/southwest.jpg",
    blurb: "No one you love lives here. Warehouses and a long wind.",
    open: () => false,
    closed: "Nothing of yours is on this side.",
  },
  {
    id: "far-southeast",
    ward: "beverly",
    name: "Far Southeast",
    area: "Beverly",
    img: "/art/districts/far-southeast.jpg",
    blurb: "Olivia's later rooms, smaller than the mansion and harder to leave.",
    open: () => false,
    closed: "Beverly is an ending, not an errand.",
  },
  {
    id: "argyle",
    ward: "farnorth",
    name: "Far North",
    area: "Argyle",
    img: "/art/districts/far-north.jpg",
    blurb: "Anya's walk-up. Don't clap. Don't ask the song to pay.",
    scene: "argyle",
    who: "anya",
    open: (s) => npcVisible("anya", s),
    closed: "Anya isn't in the walk-up this hour.",
  },
  {
    id: "wells",
    ward: "central",
    name: "Central",
    area: "Wells",
    img: "/art/districts/central.jpg",
    blurb: "A corner on Wells. Officer Hale, off the speech.",
    scene: "wells",
    who: "sarah",
    open: (s) => npcVisible("sarah", s),
    closed: "Sarah isn't on this corner this hour.",
  },
  {
    id: "edgewater",
    ward: "edgewater",
    name: "Far North",
    area: "Edgewater",
    img: "/art/districts/far-north.jpg",
    blurb: "The gate, not the house. Don't get comfortable.",
    scene: "edgewater",
    who: "olivia",
    open: (s) => npcVisible("olivia", s),
    closed: "Olivia isn't receiving this hour.",
  },
];

export const ENEMIES: Record<
  string,
  {
    name: string;
    hp: number;
    atk: number;
    def: number;
    int: number;
    res: number;
    spd: number;
    hit: number;
    intro: string;
  }
> = {
  moth: {
    name: "Glitch Moth",
    hp: 28,
    atk: 7,
    def: 2,
    int: 5,
    res: 2,
    spd: 4,
    hit: 7,
    intro: "A scrap of factory that learned your posture.",
  },
  mirror: {
    name: "Mirror Self",
    hp: 52,
    atk: 10,
    def: 4,
    int: 9,
    res: 5,
    spd: 6,
    hit: 10,
    intro: "The draft of you that never took the stairs.",
  },
};

export function arcVoice(id: CharacterId, save: Save): { stage: string; line: string } {
  const f = save.flags;
  if (id === "riley") {
    if (f.riley_kept) return { stage: "Changed", line: "She put the camera in the bag and hated how much she meant it." };
    if (f.riley_clip || f.riley_closed) return { stage: "Stalled", line: "You asked for the channel. She gave it to you." };
    if (f.riley_honest) return { stage: "Testing", line: "You asked her to talk to you, not the lens. She hated it and stayed." };
    if (f.riley_bit) return { stage: "Testing", line: "You got in the shot. That's the version of her that showed up first." };
    if (f.riley_bailed) return { stage: "Stalled", line: "You told her to be careful. She does not forgive that sentence easily." };
    if (f.riley_cold) return { stage: "Stalled", line: "You led with be careful. She let the thread die." };
    if (f.riley_date) return { stage: "Testing", line: "The camera is charged. She wants you in the shot, not a lecture." };
    return { stage: "Opening", line: "High-octane, camera up, and allergic to be careful." };
  }
  if (id === "lily") {
    if (f.lily_steady) return { stage: "Changed", line: "She asked for company and only almost apologized." };
    if (f.lily_poster || f.lily_closed) return { stage: "Stalled", line: "You handed her a plan. She already punishes herself." };
    if (f.lily_return) return { stage: "Turning", line: "She wants to try one hour without the sorry. She might not make it." };
    if (f.lily_folded) return { stage: "Testing", line: "You folded while she apologized to the shirts. She noticed the patience." };
    if (f.lily_lectured) return { stage: "Testing", line: "You were right about the job and you said it like a poster." };
    if (f.lily_beans) return { stage: "Testing", line: "You asked, which was kinder than a plan. She is still narrating the mess." };
    if (f.lily_date) return { stage: "Testing", line: "The machines started. The apologies started faster." };
    return { stage: "Opening", line: "Clumsy, sorry about it, and already harder on herself than you are." };
  }
  if (id === "amber") {
    if (f.amber_sat) return { stage: "Changed", line: "She spared an hour that wasn't a pitch, and she resented how much she meant it." };
    if (f.amber_sold || f.amber_closed) return { stage: "Stalled", line: "You asked for the product. She went back to work." };
    if (f.amber_return) return { stage: "Turning", line: "No tape. One hour. Don't waste it and don't get soft about it." };
    if (f.amber_stood || f.amber_person) return { stage: "Testing", line: "You didn't waste the fitting. That is the only compliment she has." };
    if (f.amber_flirt) return { stage: "Testing", line: "You flirted with the tape. She bills for jokes." };
    if (f.amber_date) return { stage: "Testing", line: "Four minutes of her life. Don't compliment the struggle." };
    return { stage: "Opening", line: "Ferocious, on the clock, and done with people who waste hours." };
  }
  if (id === "anya") {
    if (f.anya_played) return { stage: "Changed", line: "She played it unfinished, on purpose. No one else was in the room." };
    if (f.anya_setlist) return { stage: "Stalled", line: "You asked the song to pay. She heard a hobby and stopped." };
    if (f.anya_room) return { stage: "Turning", line: "Argyle. Don't clap. Don't ask it to pay. She still hasn't named anyone else." };
    if (f.anya_met) return { stage: "Testing", line: "She offered an unfinished song. Time is a suggestion." };
    return { stage: "Opening", line: "The song comes first. She has not introduced anyone else." };
  }
  if (id === "jess") {
    if (f.jess_untime) return { stage: "Changed", line: "You watched the missed split. She ran it again. That was the intimacy." };
    if (f.jess_timed || f.jess_medal) return { stage: "Stalled", line: "You told her to ease up. She heard an insult." };
    if (f.jess_room) return { stage: "Turning", line: "She missed the split, so the next rep is the plan. No pep talk." };
    if (f.jess_chase) return { stage: "Testing", line: "Dawn at Taylor. Late is the same as absent." };
    if (f.jess_walk) return { stage: "Testing", line: "You offered a walk. She trained anyway." };
    return { stage: "Opening", line: "A setback means another rep. She does not do rest out loud." };
  }
  if (id === "sarah") {
    if (f.sarah_names) return { stage: "Changed", line: "Off duty, and still checking the corner. You learned the names." };
    if (f.sarah_office || f.sarah_slogan) return { stage: "Stalled", line: "You brought a title or a speech. She wanted the block." };
    if (f.sarah_room) return { stage: "Turning", line: "Wells. Off duty. She will still sound like she's on." };
    if (f.sarah_specific) return { stage: "Testing", line: "You were specific. She can use specific. She is still an officer." };
    if (f.sarah_person) return { stage: "Testing", line: "You asked to be asked in person. She is finding an hour that isn't a shift." };
    return { stage: "Opening", line: "Officer first. Direct, dry, and still on the clock in her head." };
  }
  if (f.olivia_unbought) return { stage: "Changed", line: "You wouldn't be furniture. She hated the lock she couldn't pick, and she didn't make you leave." };
  if (f.olivia_useful) return { stage: "Stalled", line: "She likes you useful. That is not the same as trust." };
  if (f.olivia_price) return { stage: "Stalled", line: "You reached for her lever. She took it back." };
  if (f.olivia_room) return { stage: "Turning", line: "Twenty minutes at the gate. Don't get comfortable." };
  if (f.olivia_spine) return { stage: "Testing", line: "You didn't fawn. She is suspicious, which is her version of interested." };
  if (f.olivia_asked) return { stage: "Testing", line: "You asked what you get. She respects the angle." };
  return { stage: "Opening", line: "Calculated. Admiration spends. Honesty makes her suspicious." };
}

/** Bond label on -500..+500: the GDD band (endings.data.ts BOND_LABELS); was 70/45/25/10/-5 on Grok's -20..100. */
export function bondLabel(n: number): string {
  return bondOn500(n);
}

export function districtNote(d: District, save: Save): string {
  if (!d.who) return d.open(save) ? d.blurb : d.closed;
  if (activeStory(d.who, save)) return d.blurb;
  const phase = scheduleBeat(d.who, save);
  if (phase.avail === "gone") return `${phase.where}. Not this hour.`;
  if (phase.avail === "date") return `${phase.where}. A date can start.`;
  return `${phase.where}. She'll talk. A date has to wait.`;
}

export function weatherLine(day: number, slot: Save["slot"]): string {
  const lines = [
    "Dawn off the lake. Most of the block is still asleep.",
    "October wind. Hoodie weather, and the L is already loud.",
    "Hard gray light. Everybody is pretending to work.",
    "The brick goes warm. The social hours start whether you're ready or not.",
    "Wet brick and late windows. The basement will smell like a coin.",
    "The city goes quiet. The crack in the plaster does not.",
  ];
  const shift = PHASE_INDEX[slot] ?? 0;
  return lines[(day - 1 + shift) % lines.length] ?? lines[0];
}

export function freshSave(): Save {
  return {
    version: SAVE_VERSION,
    started: false,
    day: 1,
    slot: "early",
    money: 42,
    energy: 100,
    xp: 0,
    spent: {},
    bonus: {},
    affinity: {
      riley: START_AFFINITY,
      amber: START_AFFINITY,
      lily: START_AFFINITY,
      anya: START_AFFINITY,
      jess: START_AFFINITY,
      sarah: START_AFFINITY,
      olivia: START_AFFINITY,
    },
    ranks: { riley: 0, amber: 0, lily: 0, anya: 0, jess: 0, sarah: 0, olivia: 0 },
    promises: {},
    flags: { clock6: true, anya_pre52_build: true, riley_pre65_build: true },
    stones: 0,
    dreamCoins: 0,
    dreamStones: 0,
    dreamPool: null,
    gear: emptyGear(),
    bag: [],
    dreamRun: null,
    soulGate: false,
    ward: "south",
    drive: null,
    mark: null,
    journal: [
      {
        id: "open",
        title: "Basement, before the block wakes",
        body: "Early. Mom hasn't called down yet. The computer is awake. So is whatever is in the drawer.",
      },
    ],
    phoneChoices: {},
    scene: "bronzeville",
    combat: null,
    avoidCount: 0,
    play_seconds: 0,
    walkedCollectors: ["south-0"],
    tally: emptyTally(),
  };
}
