import { dreamPadLine } from "./dungeon";
import { SHOP, emptyGear, invested } from "./dream";
import { LINK_LINES, boardLine, jobsLine, linkNode } from "./links";
import { hoodLine } from "./neighborhoods";
import { bondLabel as bondOn500 } from "./affinity";
import { emptyTally } from "./endings";
import { loc, sceneLocParts, turnawayText } from "./story-loc.gen";
import { ACT2_SCENES } from "./act2.gen";
import { buildAct3Lines } from "./act3.gen";
import { buildAct45Lines } from "./act4-5.gen";
import { buildAct57Lines } from "./act5-7.gen";
import { buildAct8Lines } from "./act8.gen";
import { ACT9_10_LINES, resolveAct910Line } from "./act9-10-nodes";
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
// canon=true nodes read sceneLocParts(scene).pre. Pre-81 stub scenes now carry canon script
// via PRE81_LINES below (story-packs.ts BLOCKED_STUB_SCENES registry is coordinator-owned).
const packChoice=(label:string,who:CharacterId,node:string,next?:string):Choice=>({label,...(next?{next}:{}),effects:[{op:"affinity",id:who,n:label==="Leave"?-6:8},{op:"flag",id:node+"_done"},{op:"flag",id:node,on:false},...(label==="Leave"?[]:[{op:"clearDate",id:who} as Effect]),{op:"slot"}]});
const packNode=(speaker:string,scene:number,who:CharacterId,node:string,stubTitle?:string):Line=>({speaker,text:stubTitle??sceneLocParts(scene).pre,wheel:{scene,outcome:{default:"Stay with it",aggressive:"Leave"}},choices:[packChoice("Stay with it",who,node),packChoice("Leave",who,node)]});
const inviteBeat=(node:string,prev:string,incoming:string,accept:string,decline:string):PhoneBeat=>({id:node+"_invite",needFlag:prev+"_done",hideAny:[node,node+"_done",node+"_missed"],incoming,choices:[{id:"yes",label:accept,reply:"Show up.",effects:[{op:"flag",id:node}]},{id:"no",label:decline,reply:"Your loss.",effects:[{op:"flag",id:node+"_missed"}]}]});
// Pre-81 stub replacement (docs/story/wcd_canon_prose_stubs_and_81_100.md Part 1): verbatim canon
// script + wheel/reaction/post per scene. ADAPTED wheel/reaction lines (and scene 66 refuse/opener
// variants) are wired but PENDING Gabriel approval — not canon (scene 19 is APPROVED ADAPTED, Nov 15).
// V2 scoring + Stay/Help/Leave pop-ups come from dialogue.gen SPEC_SCENES (store pickFlavor);
// secondDate gates (8/15/22, affinity >= 0) from endings.data/affinity gateTurnAway. Each flavor's
// outcome choice leads to a reaction node (Alex line + her reaction + post), since story-loc.gen has
// no loc entries for these scenes; PRE81_WHEEL_LINES is exported for wheel-preview wiring.
// Task 108: Help/Leave pop-ups for 18/26 sit BEFORE the wheel (store.ts
// PRE_WHEEL_POPUP_SCENES): scene text, then pop-up, then wheel; Leave ends the
// scene and the wheel does not play. No second pop-up fires after those wheels.
// Scene 27 is NOT pre-wheel (GM review): its pop-up fires after the wheel, as usual.
const FLAVORS = ["direct","witty","flirt","aggressive","sigma","deflect","empathetic"] as const;
type Flavor = (typeof FLAVORS)[number];
type StubWheel = Record<Flavor, readonly [string, string] | readonly [string, string, string]>;
const stubScene = (speaker: string, scene: number, who: CharacterId, node: string, pre: string, post: string, wheel: StubWheel, flagNode: string = node): Record<string, Line> => {
  const out: Record<string, Line> = {
    [node]: { speaker, text: pre, wheel: { scene, outcome: { default: wheel.direct[0], ...Object.fromEntries(FLAVORS.map((f) => [f, wheel[f][0]])) } }, choices: FLAVORS.map((f) => packChoice(wheel[f][0], who, flagNode, `${node}_${f}`)) },
  };
  for (const f of FLAVORS) out[`${node}_${f}`] = { speaker, text: [wheel[f][0], wheel[f][1], wheel[f][2] ?? post].filter(Boolean).join(" ") };
  return out;
};
export const PRE81_WHEEL_LINES: Record<string, Record<Flavor, string>> = {};
PRE81_WHEEL_LINES["lily_romcom"] = { direct: "None. And no offense, but maybe clean up before you have people over.", witty: "Uh… does Die Hard count?", flirt: "Ask me again after tonight.", aggressive: "Seriously? I came over for this?", sigma: "I don't really do romance movies.", deflect: "Honestly? Whatever you're about to put on.", empathetic: "Tell me yours. I wanna know why you love it." };
PRE81_WHEEL_LINES["lily_visit"] = { direct: "Lily, you gotta start setting alarms or something.", witty: "That would do it.", flirt: "Good. More time to hang out with me.", aggressive: "How do you just forget to go to work?", sigma: "Eh. Jobs come and go.", deflect: "Hey, their loss. Wanna finish the movie?", empathetic: "That sucks. You okay?" };
PRE81_WHEEL_LINES["lily_lockout"] = { direct: "You really need a spare-key system, Lily. This can't keep happening.", witty: "You’re lucky I’m a basement-dwelling expert at getting people out of sticky situations.", flirt: "Saving you is kind of my favorite hobby.", aggressive: "Next time, call someone else.", sigma: "It's nothing. I was in the area.", deflect: "Hey, you're in now. That's what counts. Donut break?", empathetic: "You're not lost. You just needed a hand. Happens to everybody." };
PRE81_WHEEL_LINES["lily_inside"] = { direct: "If you keep doing everything alone, it's just gonna keep going wrong.", witty: "You're talking to a guy whose whole strategy is waiting it out in a basement.", flirt: "For the record, I'd come running anytime.", aggressive: "Then stop pretending you're fine. It's exhausting.", sigma: "That's on you, though. I can't be on call forever.", deflect: "Fine is overrated. Wanna order food and not be fine together?", empathetic: "You don't always have to be fine with me. You're allowed to need people." };
PRE81_WHEEL_LINES["lily_sink"] = { direct: "You kind of are a mess with this stuff, Lily. Call a pro next time.", witty: "Honestly, flooding a whole kitchen takes talent.", flirt: "You're a cute mess, though.", aggressive: "Then stop trying to do stuff you can't do.", sigma: "Asking for help's not a big deal. Just do it.", deflect: "Hey, the floor's getting a free wash. Let's get you a bigger towel.", empathetic: "We’re all a mess, Lily. Some of us just hide it better than others." };
PRE81_WHEEL_LINES["jess_5k"] = { direct: "Okay. Tell me the plan and I'll follow it.", witty: "A 5K? I’m not even ready for a 1K.", flirt: "I'll run anywhere if you're there.", aggressive: "I didn't sign up for this. Stop pushing me.", sigma: "Fine. I'll be ready.", deflect: "This weekend? Let's see how I feel.", empathetic: "This race means a lot to you, huh?" };
PRE81_WHEEL_LINES["jess_hills"] = { direct: "Okay. How many, and how fast?", witty: "Hill sprints? I thought we were friends.", flirt: "I'd run up a mountain if you were at the top.", aggressive: "Fine. I'm beating at least one of these hills today.", sigma: "Bring it. I'll keep up.", deflect: "Hill sprints? Can’t we just... walk up the hill?", empathetic: "You never take a day off, huh?" };
PRE81_WHEEL_LINES["jess_bootcamp"] = { direct: "Lower. Got it. Again.", witty: "I’m trying... to stay alive.", flirt: "Jess, if I die, tell everyone I looked good doing it.", aggressive: "Fine! Lower! Watch me!", sigma: "I'm pacing myself. I'm good.", deflect: "I think I pulled something. I'll sit this round out.", empathetic: "(to Jess) How are you not even sweating?" };
PRE81_WHEEL_LINES["jess_hill"] = { direct: "Honestly? I don't even know what I'm working toward.", witty: "I’m dying, Jess.", flirt: "You're just saying that so I'll keep looking at you.", aggressive: "Better? Then push me harder.", sigma: "Yeah, I know.", deflect: "Can we be done for today?", empathetic: "Thanks. You make it feel possible." };
PRE81_WHEEL_LINES["jess_door"] = { direct: "You're right. I overcommitted, and I disappeared. I should have said something.", witty: "If I had a coach like you on retainer, I wouldn't be this behind.", flirt: "You came all the way over. That's... kind of nice.", aggressive: "I didn't ask you to check up on me.", sigma: "I hear you. I'll cut back.", deflect: "I didn't flake. I've just been swamped.", empathetic: "I’m sorry, Jess. I didn’t mean to let you down." };
PRE81_WHEEL_LINES["sarah_protest"] = { direct: "I do. I'm just new at this. Tell me where I'm most useful.", witty: "I believe in brunch after protests.", flirt: "Right now I believe in you. Does that count?", aggressive: "Don't lecture me. I came, didn't I?", sigma: "I believe in things. I just figure them out my own way.", deflect: "I mean, sure. I just… don’t usually get involved in politics.", empathetic: "I believe in you. And watching you up there, I'm starting to get why this matters." };
PRE81_WHEEL_LINES["sarah_reform"] = { direct: "Sarah, I just spent the day at a boot camp and then fixed a flood. Can’t this wait?", witty: "Police reform at night? Is there a dress code?", flirt: "Backup, huh? You just miss me.", aggressive: "They're stalling you again? Fine. Let's go make them listen.", sigma: "I'll come. On my own time, though.", deflect: "Can we talk about it tomorrow?", empathetic: "You sound stressed. I'm on my way." };
PRE81_WHEEL_LINES["sarah_flyers"] = { direct: "I know, I screwed up. I’ll fix it—", witty: "The flyers and I are in a complicated relationship.", flirt: "You look good when you're this focused. I'll fix the flyers.", aggressive: "It's just flyers, Sarah. It isn't the end of the campaign.", sigma: "I'll get them done. No excuses.", deflect: "Things came up. I'll have them soon.", empathetic: "I know I let you down. You deserved better than an unfinished stack." };
PRE81_WHEEL_LINES["olivia_criticism"] = { direct: "I do have a direction. It's just slower than you want.", witty: "I'll add 'grow up' to the list, right under 'move out.'", flirt: "I missed this. The honesty, I mean.", aggressive: "You don't get to talk to me like that.", sigma: "I'm not going to justify my life to you tonight.", deflect: "I appreciate your honesty. Goodnight, Olivia.", empathetic: "I hear you. I know I don't have it together yet. I'm working on it." };
PRE81_WHEEL_LINES["lily_bench"] = { direct: "I still have to fix the mess I made. Sitting here doesn't change that.", witty: "If trying were a sport, I'd at least get a participation trophy.", flirt: "You’re kind of amazing, you know that?", aggressive: "Easy for you to say. You're not the one failing everyone.", sigma: "I'll be fine. You don't have to cheerlead.", deflect: "Yeah. Anyway. Thanks for sitting with me.", empathetic: "That... actually helps. Thank you for saying that." };
const PRE81_LINES: Record<string, Line> = {
  ...stubScene("Lily", 8, "lily", "lily_romcom", "Lily, on the other hand, had no big plans or challenges. She just wanted to hang out and do nothing. One night, she invited me over to watch some rom-com she was obsessed with. So, what’s your favorite romantic movie?", "We sat there, half-watching the movie while she absentmindedly picked at a bag of popcorn, spilling it all over the couch. I couldn’t help but smile at how carefree she was—how nothing seemed to bother her. It was refreshing, but also chaotic. Oops, sorry. I’ll clean it up later… maybe. Of course, she didn’t.", { direct: ["None. And no offense, but maybe clean up before you have people over.", "Oh. Right. Yeah... sorry."], witty: ["Uh… does Die Hard count?", "Totally. It’s a love story, kinda. If you squint."], flirt: ["Ask me again after tonight.", "Ha... okay. Smooth. Kinda."], aggressive: ["Seriously? I came over for this?", "...You can go if you want."], sigma: ["I don't really do romance movies.", "Oh. Well... this one's good, I promise."], deflect: ["Honestly? Whatever you're about to put on.", "Oh, good answer. You're gonna love it. Probably."], empathetic: ["Tell me yours. I wanna know why you love it.", "Okay, but you can't laugh. ...Okay, you can laugh a little."] }),
  ...stubScene("Lily", 13, "lily", "lily_visit", "Lily’s chaos continued to be… well, chaotic. She invited me over again for what was supposed to be a chill night in, but things never stayed chill with her. So, I got fired again. Another grocery store? Yeah… I kinda forgot to show up for my shift.", "We were halfway through watching some old rom-com when she jumped up and started rummaging through her closet, tossing clothes everywhere. I think I left my favorite sweater at the laundromat… four weeks ago. Why didn’t you just go back and get it? I forgot. It’s probably gone by now. I sighed, but her clumsiness had a certain charm to it. I wasn’t sure if I wanted to fix her life or just keep watching it unravel.", { direct: ["Lily, you gotta start setting alarms or something.", "I know. I'm a mess. You don't have to say it."], witty: ["That would do it.", ""], flirt: ["Good. More time to hang out with me.", "Ha... yeah, I guess there's that."], aggressive: ["How do you just forget to go to work?", "...I don't know, okay? I just do."], sigma: ["Eh. Jobs come and go.", "Easy for you to say. I mean... you know."], deflect: ["Hey, their loss. Wanna finish the movie?", "Yes. Please. Movie."], empathetic: ["That sucks. You okay?", "Yeah. I mean, kinda. I'm used to it."] }),
  ...stubScene("Lily", 18, "lily", "lily_lockout", "Lily’s texts were always random, and this time was no different. I need help with something. What now? I locked myself out of my apartment again. Can you come over and help? I sighed but agreed. When I got to her place, she was sitting on the steps with a half-eaten donut in one hand and a defeated look on her face. Lily, how does this keep happening? I dunno. I always forget my keys when I’m in a rush. It’s like my brain just… shuts off. I managed to help her get back inside, but the more time I spent with Lily, the more I realized her life was a constant state of “just getting by.” It was endearing in a chaotic way. Thanks for always saving me. I’d be so lost without you.", "", { direct: ["You really need a spare-key system, Lily. This can't keep happening.", "I know. My brain just... shuts off. Sorry."], witty: ["You’re lucky I’m a basement-dwelling expert at getting people out of sticky situations.", "Yeah, maybe you should be a locksmith. You’re pretty good at it. I wasn’t sure if she was serious, but the thought of starting a new career as a locksmith actually crossed my mind. It wasn’t the worst idea."], flirt: ["Saving you is kind of my favorite hobby.", "Ha... don't get too used to it. Okay, maybe a little."], aggressive: ["Next time, call someone else.", "...Right. Sorry for bothering you."], sigma: ["It's nothing. I was in the area.", "Oh. Okay. Still... thanks."], deflect: ["Hey, you're in now. That's what counts. Donut break?", "Donut break. Yes."], empathetic: ["You're not lost. You just needed a hand. Happens to everybody.", "...Yeah? Okay. Thanks, Alex."] }),
  ...stubScene("Lily", 19, "lily", "lily_inside", "Inside, Lily dropped onto the couch, still holding what was left of the donut. I always do this. Something goes wrong and I just sit there and wait it out. Like if I'm quiet enough, it'll fix itself. You could've called me sooner, you know. I didn't want to be a bother. I'm fine! I'm always fine.", "", { direct: ["If you keep doing everything alone, it's just gonna keep going wrong.", "Yeah. I know. Thanks for the reminder."], witty: ["You're talking to a guy whose whole strategy is waiting it out in a basement.", "Okay, true. We're a team of professionals."], flirt: ["For the record, I'd come running anytime.", "Oh. Um. Noted. Very noted."], aggressive: ["Then stop pretending you're fine. It's exhausting.", "...Okay. I'll stop talking, then."], sigma: ["That's on you, though. I can't be on call forever.", "No, yeah. Of course. I wasn't asking you to."], deflect: ["Fine is overrated. Wanna order food and not be fine together?", "Ha. Yeah. I'd like that."], empathetic: ["You don't always have to be fine with me. You're allowed to need people.", "...That's kind of a lot to hear. In a good way. I think."] }),
  ...stubScene("Lily", 26, "lily", "lily_sink", "Later that day, after I somehow survived Jess’s boot camp, I got a text from Lily. Can you come over? I think I broke my sink. How do you break a sink? I don’t know, but water’s everywhere. Please help! I groaned, wondering how Lily managed to constantly find herself in these situations. But I couldn’t say no, so I made my way to her apartment. When I got there, the kitchen was practically flooded, and Lily was frantically trying to mop up water with a towel that was way too small for the job. Lily, what happened? I was trying to fix a leaky faucet, and… I guess I made it worse. Why didn’t you just call a plumber? Plumbers are expensive! Besides, I thought I could handle it. Clearly, I was wrong. I sighed and got down on my hands and knees, trying to figure out where the leak was coming from. It didn’t take long to see that she’d unscrewed something she shouldn’t have. You really don’t have to try and fix everything on your own, you know. I know, but I hate asking for help. I feel like such a mess sometimes.", "I fixed the leak—or at least patched it enough for her to call a professional later—and we sat on the couch, watching TV while the kitchen dried out.", { direct: ["You kind of are a mess with this stuff, Lily. Call a pro next time.", "Yeah. I know. Sorry."], witty: ["Honestly, flooding a whole kitchen takes talent.", "It's a gift. A wet, terrible gift."], flirt: ["You're a cute mess, though.", "Oh. Um. Thanks? I'm soaked."], aggressive: ["Then stop trying to do stuff you can't do.", "...Wow. Okay."], sigma: ["Asking for help's not a big deal. Just do it.", "Easy for you to say."], deflect: ["Hey, the floor's getting a free wash. Let's get you a bigger towel.", "Ha... okay. Yeah. Bigger towel."], empathetic: ["We’re all a mess, Lily. Some of us just hide it better than others.", "She gave me a soft smile, and for a moment, the chaos of her life didn’t seem so overwhelming. I fixed the leak—or at least patched it enough for her to call a professional later—and we sat on the couch, watching TV while the kitchen dried out.", ""] }),
  ...stubScene("Jess", 15, "jess", "jess_5k", "Jess, meanwhile, was more focused on getting me into shape, even though I’d never signed up for that. We’re doing a 5K this weekend. You better be ready.", "I didn’t have much choice. She had me running laps with her every other day, and I was pretty sure she was trying to end me, but damn, she was relentless and stunning. And Olivia? She still wasn’t impressed with anything I did. If you’re not making moves to better yourself, what are you even doing? I’m… trying? Try harder. I don’t date guys without ambition. I didn’t know what it would take to get on Olivia’s good side, or if it was even worth trying. Every conversation with her felt like I was being evaluated, and I was always coming up short. The more time I spent with these women, the more tangled my life became. But somewhere, in the midst of all the chaos, I started to realize something—I was changing. Little by little, these women were pulling me out of my basement, forcing me to confront the world I’d been avoiding for so long. Whether that was a good thing or not? I wasn’t sure yet.", { direct: ["Okay. Tell me the plan and I'll follow it.", "Laps with me. Every other day. Starting now."], witty: ["A 5K? I’m not even ready for a 1K.", "No excuses, Alex. If I’m not giving up, neither are you."], flirt: ["I'll run anywhere if you're there.", "Then keep up."], aggressive: ["I didn't sign up for this. Stop pushing me.", "Then don't show up. I'm still running."], sigma: ["Fine. I'll be ready.", "Prove it."], deflect: ["This weekend? Let's see how I feel.", "You'll feel ready. Because you'll train."], empathetic: ["This race means a lot to you, huh?", "Every race does. Now move."] }),
  ...stubScene("Jess", 21, "jess", "jess_hills", "Jess, predictably, kept pushing me with her fitness routines. We’re doing hill sprints today. Get ready.", "I never thanked her later. In fact, I spent most of the time trying not to die as I stumbled my way up and down the hill. But Jess’s drive was infectious. Even though I hated every minute of it, I could tell she was dragging me, kicking and screaming, toward being a better version of myself. Olivia’s messages were still all about one thing: money and status. So, what are your career plans? You can't just live in a basement forever, Alex. I’m working on it, okay? You should be working on it. I don’t date guys without a future. She made it clear—again—that I needed to step up if I wanted to stay on her radar. But I wasn’t even sure if that’s what I wanted anymore. Olivia’s world felt so far removed from my reality, and I wasn’t sure I could ever fit into it. By now, I felt like I was being pulled in seven different directions. Each woman had their own vibe, their own needs, and their own way of challenging me. And as chaotic as it was, I couldn’t deny it—each one of them was changing me in ways I hadn’t expected.", { direct: ["Okay. How many, and how fast?", "All of them. As fast as you've got. Go."], witty: ["Hill sprints? I thought we were friends.", "We are. That's why you're running them."], flirt: ["I'd run up a mountain if you were at the top.", "Save the lines. Run."], aggressive: ["Fine. I'm beating at least one of these hills today.", "That's what I want to hear."], sigma: ["Bring it. I'll keep up.", "We'll see about that."], deflect: ["Hill sprints? Can’t we just... walk up the hill?", "Nope. You’ll thank me later."], empathetic: ["You never take a day off, huh?", "Not when I've got something to chase."] }),
  ...stubScene("Jess", 25, "jess", "jess_bootcamp", "At this point, I was starting to think I’d made a huge mistake signing up for that dating app. I mean, seven women? Each one of them pulling me into different worlds? It was like trying to juggle chainsaws, and I didn’t even know how to juggle. Just when I thought I’d have a breather, Jess hit me up with her usual intensity. This time, it was about a fitness boot camp she wanted me to join. There’s a military-style boot camp this weekend. You’re coming. Do I look like I’m built for boot camp? You’re not yet, but you will be. It’s time to get serious, Alex. I don’t know if I’m ready for all that... You weren’t ready for the 5K either, but you survived. I barely survived, but arguing with Jess was like trying to stop a train. Reluctantly, I agreed to meet her early Saturday morning at some park where this so-called “boot camp” was happening. When I showed up, she was already warming up, looking like she’d been ready for this her whole life. C’mon, let’s do this. No backing out now. I haven’t even had coffee yet. You won’t need it. This workout will wake you right up. She wasn’t lying. The instructor had us doing push-ups, burpees, and sprints before I even had time to regret my life choices. Jess, of course, was killing it, barely breaking a sweat while I struggled to keep up. You call that a push-up? Get lower, man!", "By the end, I was flat on my back, staring at the sky, wondering if I’d ever be able to walk again. But Jess? She was grinning. See? Told you you’d make it. Barely. Next time, you’ll be even stronger. The thing about Jess was that she never let up. She had this unshakable belief that I could be better, even when I didn’t see it in myself. I wasn’t sure if it was motivating or just terrifying, but somehow, she kept dragging me along, making me want to try.", { direct: ["Lower. Got it. Again.", "That's it! Keep going!"], witty: ["I’m trying... to stay alive.", "Focus, Alex. You’re doing great! I wasn’t doing great, but the look Jess gave me—like she actually believed in me—made me push harder. By the end, I was flat on my back, staring at the sky, wondering if I’d ever be able to walk again. But Jess? She was grinning.", "See? Told you you’d make it. Barely. Next time, you’ll be even stronger. The thing about Jess was that she never let up. She had this unshakable belief that I could be better, even when I didn’t see it in myself. I wasn’t sure if it was motivating or just terrifying, but somehow, she kept dragging me along, making me want to try."], flirt: ["Jess, if I die, tell everyone I looked good doing it.", "Less talking. More push-ups."], aggressive: ["Fine! Lower! Watch me!", "Yes! Use that!"], sigma: ["I'm pacing myself. I'm good.", "You're not pacing, you're quitting slowly. Move."], deflect: ["I think I pulled something. I'll sit this round out.", "No, you didn't. Get up."], empathetic: ["(to Jess) How are you not even sweating?", "Years of this. Eyes front."] }),
  ...stubScene("Jess", 36, "jess", "jess_hill", "Sure enough, 30 minutes later, she pulled up, looking like she’d been training for a marathon all day. You ready to push yourself today? Do I have a choice? Nope. We started with a light jog toward the park, and as soon as we hit the first hill, Jess kicked into gear. I, on the other hand, was already regretting my life choices. Come on, Alex, don’t tell me that helicopter ride wiped you out. You have no idea. Riley’s wild, but at least there wasn’t this much running. Good thing I’m here to balance it out. You’ve got to stay disciplined if you want to improve. Discipline. That was Jess’s whole thing. Every time we ran together, it was the same message: push harder, focus, don’t quit. It wasn’t that I didn’t appreciate it—it was just exhausting trying to keep up with someone who seemed like they were on a mission to outwork the entire world. After about 40 minutes of intense running, we finally took a break. I collapsed onto the grass, breathing heavily, while Jess stretched beside me, barely breaking a sweat. You’re getting better, you know.", "She had a way of pushing me without making me feel like a total failure, which was probably why I kept showing up, even though I had no real fitness goals. So, what’s up with you? You’ve been looking distracted lately. Yeah, I’ve just got a lot going on. Sarah’s got me working on a speech, Riley’s dragging me into her vlogs, Amber’s got her investor meetings— Jess raised an eyebrow. You need to stop letting everyone else pull you in different directions. Focus on what you want. You’ve got potential, Alex, but you’re spreading yourself too thin. I couldn’t believe I was hearing this from Jess, too. First Riley, now her? The universe must’ve been trying to tell me something. That’s the problem. I don’t even know what I want. Then figure it out. But don’t wait around for someone else to give you a direction. You’ve got to take control of your life, man. She stood up, extending a hand to pull me to my feet. I took it, though my legs were still shaky from the workout. You’re stronger than you think, Alex. You’ve just got to stop doubting yourself. I nodded, though I wasn’t sure if I believed it yet. Jess, in her straightforward way, always made things sound so simple. Work hard, stay disciplined, and everything would fall into place. But life wasn’t that straightforward. Not with seven women pulling me in different directions.", { direct: ["Honestly? I don't even know what I'm working toward.", "Then that's the first thing to figure out. Keep breathing."], witty: ["I’m dying, Jess.", "Nah, you’re just feeling the burn. That means it’s working."], flirt: ["You're just saying that so I'll keep looking at you.", "I'm saying it because it's true. Focus."], aggressive: ["Better? Then push me harder.", "Careful what you ask for."], sigma: ["Yeah, I know.", "Don't get cocky. You're not there yet."], deflect: ["Can we be done for today?", "No. Not yet."], empathetic: ["Thanks. You make it feel possible.", "It is possible. That's the point."] }),
  ...stubScene("Jess", 60, "jess", "jess_door", "Reluctantly, I dragged myself upstairs to answer it. When I opened the door, Jess stood there, arms crossed, her gym bag slung over her shoulder. Hey. You didn’t answer my text, so I figured I’d swing by. Got a minute? I blinked, scrambling to remember her message. Uh... yeah, sure. What’s up? Jess stepped inside, her expression a mix of concern and irritation. You okay? You’ve been all over the place lately. First you say you’ll help me with my training plan, and then you disappear. What’s going on? Her bluntness hit harder than I expected. I’m... fine. Just a lot on my plate right now. You don’t look fine. And honestly, Alex, if you can’t handle it, just say so. I’d rather know than keep getting half-efforts. Her words stung because they were true. I opened my mouth to defend myself, but nothing came out. Look, I get it. Life’s messy. But you can’t keep overcommitting and then flaking out. It’s not fair—to you or anyone else. I felt the weight of her gaze, the disappointment in her tone.", "She sighed, leaning against the wall. Apologies are nice, but actions are better. If you need help figuring things out, say something. Otherwise, stop trying to be a hero.", { direct: ["You're right. I overcommitted, and I disappeared. I should have said something.", "Then say it next time, before you flake. Actions are better."], witty: ["If I had a coach like you on retainer, I wouldn't be this behind.", "Don't joke this off. I'm serious."], flirt: ["You came all the way over. That's... kind of nice.", "I came over because you disappeared, Alex. Not as a visit."], aggressive: ["I didn't ask you to check up on me.", "Then don't promise things you won't do."], sigma: ["I hear you. I'll cut back.", "Good. Don't make me come back here to hear a speech."], deflect: ["I didn't flake. I've just been swamped.", "That's the same thing from where I'm standing."], empathetic: ["I’m sorry, Jess. I didn’t mean to let you down.", "She sighed, leaning against the wall. Apologies are nice, but actions are better. If you need help figuring things out, say something. Otherwise, stop trying to be a hero.", ""] }),
  ...stubScene("Sarah", 22, "sarah", "sarah_protest", "As if my life wasn't complicated enough, Sarah started to pull me into her world of law, politics, and community activism. Sarah was intense—like a force of nature that couldn’t be stopped. She was also laser-focused on making change, which, honestly, was a bit intimidating. Sarah didn’t waste any time. She sent me a message in the middle of the night, something about a last-minute rally she needed help with. Alex, I need you tomorrow. We’re organizing a protest downtown for police reform. Uh, what time is it? I just woke up... No excuses. Meet me at City Hall at 8 a.m. sharp. Bring coffee. I couldn’t argue with Sarah. She didn’t really give me room to, and before I knew it, I was in the middle of a protest, holding a sign and trying to act like I knew what I was doing. Sarah, of course, was in her element—leading chants, speaking to the crowd, and firing up everyone around her. This is what we fight for, Alex. Real change. Not just words, but action! Yeah, yeah, real change. You look confused. Don’t you believe in anything?", "Her intensity was like a bulldozer, pushing through every one of my excuses. By the end of the rally, I was exhausted—mentally, emotionally, and physically—but Sarah? She was still going strong, like she was running on pure drugs. You did good today. But we’re just getting started. Started? I think I need a nap. No time for naps. The fight’s just beginning. There was something about Sarah that made me want to try harder, even if her expectations felt overwhelming. She was like a constant reminder that I needed to get my act together, and not just for myself—but for everyone around me.", { direct: ["I do. I'm just new at this. Tell me where I'm most useful.", "Then stop hiding at the back. Stand with me."], witty: ["I believe in brunch after protests.", "This isn't a joke to the people here."], flirt: ["Right now I believe in you. Does that count?", "Not today, Alex. Hold the sign."], aggressive: ["Don't lecture me. I came, didn't I?", "Showing up is the floor, not the ceiling."], sigma: ["I believe in things. I just figure them out my own way.", "Figure faster. We need people now."], deflect: ["I mean, sure. I just… don’t usually get involved in politics.", "Well, you should. What are you doing with your life if you’re not trying to make it better for others?"], empathetic: ["I believe in you. And watching you up there, I'm starting to get why this matters.", "It matters because people get hurt when nobody shows up."] }),
  ...stubScene("Sarah", 27, "sarah", "sarah_reform", "Just when I thought I might have a quiet night, Sarah called. Of course, she had another emergency. Alex, I need you down at the station. They’re having a meeting about police reform, and I need backup.", "With a deep sigh, I dragged myself out of Lily’s apartment and headed to the station. Sarah was waiting outside, pacing like a woman on a mission. What exactly am I supposed to do here? Just stand with me. I need people in my corner, and you’re one of them. The meeting was tense. Sarah was passionate—she always was—but watching her argue with city officials and fight for reform was something else. She had this fire inside her that made it impossible to look away. You really don’t stop, do you? Not when there’s work to be done. I couldn’t help but admire her. Sarah was tough, unrelenting, and completely committed to her cause. Even though I was exhausted, I couldn’t say no to someone who cared so deeply about making the world a better place. By the end of the night, I collapsed in bed, my phone buzzing with notifications from all seven women. I was being pulled in a million directions, but for the first time in a long time, I felt like I was actually living. Sure, I was exhausted, confused, and constantly overwhelmed, but maybe that was part of the process. Maybe this was what I needed to finally break out of my parents' basement and figure out who I really was.", { direct: ["Sarah, I just spent the day at a boot camp and then fixed a flood. Can’t this wait?", "No, it can’t wait. This is important."], witty: ["Police reform at night? Is there a dress code?", "I don't have time for jokes, Alex. Are you coming?"], flirt: ["Backup, huh? You just miss me.", "This is not the time."], aggressive: ["They're stalling you again? Fine. Let's go make them listen.", "That's exactly what I need. Hurry."], sigma: ["I'll come. On my own time, though.", "Your own time is now, Alex."], deflect: ["Can we talk about it tomorrow?", "No. Tonight."], empathetic: ["You sound stressed. I'm on my way.", "I'm not stressed. I'm focused. But thank you."] }),
  ...stubScene("Sarah", 64, "sarah", "sarah_flyers", "The first thing on my list was meeting Sarah at the campaign office. She’d texted me last night, reminding me to bring the updated flyers. I hadn’t touched them. When I walked in, Sarah was already at her desk, typing furiously on her laptop. She glanced up, her eyes narrowing when she saw me. Please tell me you have the flyers. I hesitated, and her expression darkened. Alex. I’m sorry, I didn’t finish them. Things have been... complicated. She leaned back in her chair, crossing her arms. Complicated? Alex, this is important. I trusted you with this because I thought you could handle it.", "Her disappointment hit like a train. I’m sorry, Sarah. I’ll do better. She didn’t respond, turning back to her laptop. I left the office feeling like a failure all over again.", { direct: ["I know, I screwed up. I’ll fix it—", "No. I don’t have time for empty promises. If you can’t keep up, just say so. I need people I can rely on."], witty: ["The flyers and I are in a complicated relationship.", "Alex. This is important."], flirt: ["You look good when you're this focused. I'll fix the flyers.", "Don't. This is the campaign, not a compliment."], aggressive: ["It's just flyers, Sarah. It isn't the end of the campaign.", "If you can't keep up, just say so. I need people I can rely on."], sigma: ["I'll get them done. No excuses.", "I don't have time for empty promises."], deflect: ["Things came up. I'll have them soon.", "I trusted you with this because I thought you could handle it."], empathetic: ["I know I let you down. You deserved better than an unfinished stack.", "I need people I can rely on, Alex. Not apologies."] }),
  ...stubScene("Olivia", 67, "olivia", "olivia_criticism", "I was laying on my bed, staring at the ceiling, hoping for some peace when my phone buzzed. The name Olivia flashed on the screen. I sighed, already bracing myself. Hey, Olivia. What’s up? Alex. We need to talk. Her tone was sharp, almost cutting. Okay… about what? About how you’re flailing. You can’t seem to hold it together for more than five seconds. Do you even have a plan? Or are you just winging it like always? I gritted my teeth, already regretting answering the call. Look, I know I’m not perfect, okay? I’m trying. Trying isn’t enough, Alex. You think Amber, Sarah, Jess, or Riley are going to wait around while you figure out how to grow up? They have real goals, real lives. Meanwhile, you’re still living in your parents’ basement. That one stung, but I didn’t let it show. Thanks for the pep talk, Olivia. Anything else you wanted to say? Yes, actually. You can’t keep pretending to be something you’re not. People are going to see right through you. Maybe it’s time to admit that you’re not cut out for all this. I clenched the phone tighter, fighting the urge to snap back.", "Yikes. She really doesn’t hold back, huh? Not now, Alexa. Fine, fine. Don’t listen to me. Just keep spiraling until you pass out. I ignored her, rolling over and closing my eyes. It didn’t take long for sleep to take me.", { direct: ["I do have a direction. It's just slower than you want.", "Then say it. Because from here, it still looks like you're winging it."], witty: ["I'll add 'grow up' to the list, right under 'move out.'", "Don't joke this off. I'm serious."], flirt: ["I missed this. The honesty, I mean.", "This isn't a bit, Alex. Get a plan."], aggressive: ["You don't get to talk to me like that.", "Someone has to. Goodnight, Alex."], sigma: ["I'm not going to justify my life to you tonight.", "Then don't be surprised when people stop waiting."], deflect: ["I appreciate your honesty. Goodnight, Olivia.", "I ended the call before she could say more, tossing the phone onto the bed. My chest was tight, her words replaying in my head."], empathetic: ["I hear you. I know I don't have it together yet. I'm working on it.", "Working on it isn't a plan, Alex. People are going to see right through you."] }),
  // Scene 66: chocolate offer (canon L2866) is a choice BEFORE the wheel; accept +5/DE, refuse -5
  // (existing lily_chocolate effects). Refuse lines ADAPTED (pending Gabriel).
  lily_bench: { speaker: "Lily", text: "I was sitting on a bench outside a coffee shop, staring at my phone like it held the answers to all my problems. The truth was, I didn’t even know who to text or what to say. Amber was still mad, Sarah didn’t trust me, and Riley… well, she was just disappointed. I can’t keep this up Finally catching on, genius? Took you long enough I shoved Alexa deeper into my pocket, too drained to argue with her. That’s when I heard someone calling my name. Alex? Hey, is that you? I looked up to see Lily hurrying toward me, her usual slightly disheveled look somehow charming as always. Her long cardigan was slipping off one shoulder, and her grocery bag looked ready to explode. Oh, hey, Lily. She stopped in front of me, tilting her head as she studied my face. You look… kind of awful. Are you okay? I laughed weakly, shaking my head. Not really. Just having one of those weeks. Her eyes softened as she plopped down next to me, the groceries forgotten for the moment. Want to talk about it? I’m a great listener. Well, kind of. I might zone out if it’s too complicated, but I’ll try! I couldn’t help but smile at her honesty. It’s just… everything feels like it’s falling apart. I’m trying to help everyone, but I’m screwing up left and right. Amber, Sarah, Riley—they all have these big expectations, and I’m just… me. Lily frowned, reaching into her bag and pulling out a half-squished chocolate bar. She unwrapped it and broke off a piece, handing it to me. Here. Chocolate makes everything better. Well, not everything, but, like, 60% of things.", choices: [
    { label: "Take the piece", next: "lily_bench_choc_yes", effects: [{ op: "chocolate", accept: true }, { op: "flag", id: "lily_chocolate_done" }, { op: "flag", id: "lily_chocolate_taken" }] },
    { label: "I'm okay, thanks", next: "lily_bench_choc_no", effects: [{ op: "chocolate", accept: false }, { op: "flag", id: "lily_chocolate_done" }] },
  ] },
  lily_bench_choc_yes: { speaker: "Lily", text: "I took it, chuckling despite myself. Thanks, Lily. You’re welcome! And, hey, you’re not just ‘you.’ You’re Alex. You’re smart and kind, and you’re trying. That’s more than a lot of people do. Her words warmed my weary soul. I looked down at the chocolate in my hand, unsure how to respond. We sat there for a while, sharing the chocolate and talking about nothing in particular. For the first time in what felt like forever, I wasn’t thinking about all the ways I’d messed up.", next: "lily_bench_wheel" },
  lily_bench_choc_no: { speaker: "Lily", text: "I appreciate it, but I'm okay. Okay. More for me. I'm still sitting here, though. And, hey, you're not just 'you.' You're Alex. You're smart and kind, and you're trying. That's more than a lot of people do. Her words warmed my weary soul. I wasn't sure how to respond. We sat there for a while, talking about nothing in particular. For the first time in what felt like forever, I wasn't thinking about all the ways I'd messed up.", next: "lily_bench_wheel" },
  ...stubScene("Lily", 66, "lily", "lily_bench_wheel", "It doesn’t feel like enough. It’s enough for me. She said it so simply, like it was the most obvious thing in the world. You don’t have to save the world, you know. Sometimes just showing up is enough. Like right now—you’re here, and you’re talking to me. That’s something. Her optimism was contagious. For the first time all day, I felt a little lighter.", "See? Even you can get it right sometimes. For once, I didn’t mind her commentary.", { direct: ["I still have to fix the mess I made. Sitting here doesn't change that.", "You don't have to save the world, you know. Sometimes just showing up is enough."], witty: ["If trying were a sport, I'd at least get a participation trophy.", "You'd get more than that. You showed up."], flirt: ["You’re kind of amazing, you know that?", "She blushed, waving me off. Nah, I just like cheering people up. It’s my thing."], aggressive: ["Easy for you to say. You're not the one failing everyone.", "Hey. I didn't come over here to get snapped at. I'm on your side."], sigma: ["I'll be fine. You don't have to cheerlead.", "I'm not cheerleading. I'm telling you the truth."], deflect: ["Yeah. Anyway. Thanks for sitting with me.", "That's what I'm here for."], empathetic: ["That... actually helps. Thank you for saying that.", "I meant it."] }, "lily_bench"),
};
// Scene 66 bench text when the chocolate was already offered (old saves): no chocolate beat.
const BENCH_PRE_NO_CHOC = "I was sitting on a bench outside a coffee shop, staring at my phone like it held the answers to all my problems. The truth was, I didn’t even know who to text or what to say. Amber was still mad, Sarah didn’t trust me, and Riley… well, she was just disappointed. I can’t keep this up Finally catching on, genius? Took you long enough I shoved Alexa deeper into my pocket, too drained to argue with her. That’s when I heard someone calling my name. Alex? Hey, is that you? I looked up to see Lily hurrying toward me, her usual slightly disheveled look somehow charming as always. Her long cardigan was slipping off one shoulder, and her grocery bag looked ready to explode. Oh, hey, Lily. She stopped in front of me, tilting her head as she studied my face. You look… kind of awful. Are you okay? I laughed weakly, shaking my head. Not really. Just having one of those weeks. Her eyes softened as she plopped down next to me, the groceries forgotten for the moment. Want to talk about it? I’m a great listener. Well, kind of. I might zone out if it’s too complicated, but I’ll try! I couldn’t help but smile at her honesty. It’s just… everything feels like it’s falling apart. I’m trying to help everyone, but I’m screwing up left and right. Amber, Sarah, Riley—they all have these big expectations, and I’m just… me.";
const BENCH_OPENER_CANON = "Amber was still mad, Sarah didn’t trust me, and Riley… well, she was just disappointed. ";

// GM batch 3, tasks 116-140: Act II scenes 39/40/41/43/44 (116-120) and
// 45/46/47/48/49/51/53/54/55/56/58/59/61/62/63/68/69/70/71/72 (121-140) from
// act2.gen.ts (verbatim prose; no invented prose). Each scene is a chain of Line
// nodes act2_s039, act2_s039_2, ... linked by `next`; the terminal line's Continue
// choice sets act2_s0NN_done and chains on sequentially: 39 -> 40 -> 41 ->
// mirror_gate (existing scene 42), 43 -> 44 -> 45 -> ... -> 72 -> end flag
// (scene 73 out of scope, tasks 141+). Existing scenes 50, 52, 57, 60, 64-67 are
// skipped by this chain (already wired as amber_lookbook, anya_room, amber_failed,
// jess_door, sarah_flyers, riley_home, lily_bench, olivia_criticism), so the chain
// jumps 49 -> 51, 51 -> 53, 56 -> 58, 59 -> 61, 63 -> 68; those nodes keep their
// own entry paths and this chain does not set their done flags. Caveats carried
// from the JSON, not silently resolved: followon scenes 53 (requires attended 52),
// 58 (57) and 61 (60) are not gated by the chain, which plays them in sequence;
// setups (amber_3pm_s53, sarah_thanks_s56) need no delivery because scenes 53/56
// play in-chain with those lines verbatim; scene 54's ADAPTED variant for a
// skipped/turned-away 52 is in act2.gen.ts but not wired (verbatim L2407 plays);
// scene 53's no-show and the attend flags (48 promised, 53 date) are not enforced,
// and skippable scenes 47-63 play as mandatory chain links. Scenes 43/44/45
// identification pending confirmation. Scene 43 is prose only: its Real Alex
// combat hook flag is pending confirmation and the fight already exists on Dream
// Factory floor 5 (dream.ts "real-alex") — no second fight here, and no scene in
// 45-72 adds a fight either (the JSON carries no combat field for them).
// Display names for JSON speaker ids (UI labels only; line text is verbatim).
const ACT2_SPEAKER: Record<string, string> = {
  narr: "Alex", alex: "Alex", alexa: "Alexa", real_alex: "Real Alex",
  mom: "Mom", anya: "Anya", amber: "Amber", riley: "Riley", sarah: "Sarah",
  customer: "Customer", manager: "Manager", date_girl: "Date Girl", memory_voice: "Memory Voice", puppetmaster: "Puppetmaster", lily: "Lily",
};
const act2Chain = (scene: number, nextNode: string | null): Record<string, Line> => {
  const data = ACT2_SCENES.find((s) => s.scene === scene)!;
  const base = `act2_s${String(scene).padStart(3, "0")}`;
  const out: Record<string, Line> = {};
  const nodeId = (i: number) => (i === 0 ? base : `${base}_${i + 1}`);
  // Wheel (scene 53 only in 45-72): attach to the line just before the canon
  // option's first reaction line, which already plays in-chain after it (53:
  // wheel on L2302, canon empathetic reactions L2308/L2311 follow). Option and
  // non-canon reaction text is ADAPTED per the JSON prov fields, flagged in
  // act2.gen.ts; the canon option text is verbatim prose (L2305). Scoring and
  // the Stay/Leave pop-up come from the store's spec table (dialogue.gen.ts
  // scene 53, matching the JSON raw scores); the pop-up fires right after the
  // wheel there, not at the JSON's placement "end", and Leave does not end the
  // scene — store.ts behavior, not changed here.
  const canon = data.wheel?.options.find((o) => o.canon);
  const reactionAt = canon ? data.lines.findIndex((l) => l.src === canon.reaction[0]?.src) : -1;
  const wheelAt = data.wheel ? (reactionAt > 0 ? reactionAt - 1 : data.lines.length - 1) : -1;
  if (data.wheel && wheelAt >= 0) {
    for (const o of data.wheel.options) {
      // Reactions already in the chain (canon) are not repeated in the node.
      const extra = o.reaction.filter((r) => !data.lines.some((l) => l.src === r.src));
      out[`${base}_${o.flavor}`] = {
        speaker: extra.length ? (ACT2_SPEAKER[extra[0].speaker] ?? extra[0].speaker) : "Alex",
        text: [o.text, ...extra.map((r) => r.text)].join(" "),
        next: nodeId(wheelAt + 1),
      };
    }
  }
  data.lines.forEach((l, i) => {
    const speaker = ACT2_SPEAKER[l.speaker] ?? l.speaker;
    if (i === wheelAt && data.wheel) {
      out[nodeId(i)] = {
        speaker,
        text: l.text,
        wheel: {
          scene,
          outcome: {
            default: canon?.text ?? data.wheel.options[0].text,
            ...Object.fromEntries(data.wheel.options.map((o) => [o.flavor, o.text])),
          } as NonNullable<Line["wheel"]>["outcome"],
        },
        choices: data.wheel.options.map((o) => ({ label: o.text, next: `${base}_${o.flavor}` })),
      };
    } else if (i < data.lines.length - 1) {
      out[nodeId(i)] = { speaker, text: l.text, next: nodeId(i + 1) };
    } else if (data.popup) {
      // GM fix: end-placement pop-up (48 Help/Leave, 53 Stay/Leave) via store's scaled
      // v2 popupChoose path (Leave counted); done flag set there. No raw terminal choices.
      out[nodeId(i)] = { speaker, text: l.text, choices: [{ label: "Continue", effects: [{ op: "flag", id: `${base}_popup_pending` }] }],
        endPopup: { scene, target: data.popup.target as CharacterId,
          options: data.popup.options.map((o) => o.id as "stay"|"help"|"leave"), doneFlag: `${base}_done` } };
    } else {
      out[nodeId(i)] = { speaker, text: l.text, choices: [{ label: "Continue", ...(nextNode ? { next: nextNode } : {}), effects: [{ op: "flag", id: `${base}_done` }] }] };
    }
  });
  // GM fix: skippable scenes 47-63 are not mandatory links — Skip on the first line
  // sets act2_sNNN_skipped (sequence gate reads done|skipped) and ends the dialogue.
  if (!data.mandatory && scene >= 47 && scene <= 63 && out[base] && !out[base].wheel) {
    const first = out[base];
    out[base] = { ...first, choices: [
      { label: "Continue", ...(first.next ? { next: first.next } : {}), ...(first.choices?.[0]?.effects ? { effects: first.choices[0].effects } : {}) },
      { label: "Skip scene", effects: [{ op: "flag", id: `${base}_skipped` }] },
    ], next: undefined };
  }
  return out;
};
const ACT2_LINES: Record<string, Line> = {
  ...act2Chain(39, "act2_s040"),
  ...act2Chain(40, "act2_s041"),
  ...act2Chain(41, "mirror_gate"),
  ...act2Chain(43, "act2_s044"),
  ...act2Chain(44, "act2_s045"),
  // GM fix: 45-77 each end their own dialogue (next=null); logic.ts interacts trigger
  // each at its location/phase in story order, incl. existing 50/52/57/60/64-67.
  ...act2Chain(45, null), ...act2Chain(46, null), ...act2Chain(47, null),
  ...act2Chain(48, null), ...act2Chain(49, null), ...act2Chain(51, null),
  ...act2Chain(53, null), ...act2Chain(54, null), ...act2Chain(55, null),
  ...act2Chain(56, null), ...act2Chain(58, null), ...act2Chain(59, null),
  ...act2Chain(61, null), ...act2Chain(62, null), ...act2Chain(63, null),
  ...act2Chain(68, null), ...act2Chain(69, null), ...act2Chain(70, null),
  ...act2Chain(71, null), ...act2Chain(72, null),
  // Tasks 141-145: Act II 73-77 (Puppetmaster chamber, awakening).
  ...act2Chain(73, null), ...act2Chain(74, null), ...act2Chain(75, null),
  ...act2Chain(76, null), ...act2Chain(77, null),
};


// GM5 home pass scenes 83/93/134/166: verbatim canon prose paragraphs from
// docs/story/WCD_Story_Prose.txt (Amber L3575-3593, Sarah L3854-3878 (incl. L3878), Lily L5090-5123
// (scene 133 dancing L5075-5087 excluded), Jess apartment L6401-6461
// (scene 165 park L6326-6395 excluded) — corrected ranges, pre-181 review), one Line per paragraph chained by `next`; speaker is the
// paragraph's speaker/narrator (Alex narrates). No invented prose, no wheel/
// affinity scoring invented: terminal Continue only sets home done/home_played
// flags (same as the placeholder it replaces) and closes the invite flag.
const homeChain = (node: string, who: CharacterId, rows: readonly (readonly [string, string])[]): Record<string, Line> => {
  const out: Record<string, Line> = {};
  rows.forEach(([speaker, text], i) => {
    const id = i === 0 ? node : `${node}_${i + 1}`;
    out[id] = i < rows.length - 1
      ? { speaker, text, next: `${node}_${i + 2}` }
      : { speaker, text, choices: [{ label: "Continue", effects: [{ op: "flag", id: `${node}_done` }, { op: "flag", id: `${who}_home_played` }, { op: "flag", id: node, on: false }] }] };
  });
  return out;
};
const HOME_LINES: Record<string, Line> = {
  ...homeChain("amber_home", "amber", [["Alex","By late morning, I was at Amber’s studio apartment, sitting cross-legged on her floor while we fine-tuned her presentation slides."],["Amber","\"Do you think the green tones are too much? Maybe I should go for something neutral.\""],["Alex","\"Stick with the green. It ties into your eco-friendly brand. Plus, it makes you stand out.\""],["Alex","She stopped pacing and gave me a genuine smile, her usual fiery energy softening."],["Amber","\"You know, for a guy who lives in his parents’ basement, you’re surprisingly insightful.\""],["Alex","\"Thanks, I think?\""],["Alex","She laughed, and for a moment, the stress of the pitch seemed to melt away."]]),
  ...homeChain("sarah_home", "sarah", [["Alex", "Later that evening, Sarah invited me to her house for the first time. Walking in, I was stunned. The interior was sleek, modern, and surprisingly chic—not at all what I’d expected from her serious, police-officer vibe."], ["Alex", "\"Fancy digs, Sarah. Didn’t peg you as a minimalist.\""], ["Sarah", "\"Politics pays better than police work, Alex. Plus, you’d be surprised what you can afford when you’re too busy to spend it.\""], ["Alex", "She poured us both a glass of champagne, then clinked hers against mine."], ["Sarah", "\"To making it this far. It’s down to me and one other candidate—a scruffy old man who refuses to retire. I’m this close, Alex.\""], ["Alex", "We toasted, and she proceeded to drink far more than I was expecting."], ["Alex", "\"You’re really putting that champagne away, huh?\""], ["Sarah", "\"You trying to keep up, or are you just here for moral support?\""], ["Alex", "As the drinks flowed, Sarah’s guard began to slip."]]),
  ...homeChain("lily_home", "lily", [["Alex", "As the night wore on, Lily’s bubbly energy shifted. She sat down beside me, her cheeks flushed from the wine she had been sipping all evening."], ["Lily", "“You know, Alex… you’ve been so amazing. You’re always there for me, for all of us. I don’t know how you do it.”"], ["Alex", "I shrugged, unsure how to respond."], ["Lily", "“Just trying to help where I can, I guess.”"], ["Alex", "She shook her head, her curls bouncing."], ["Lily", "“No, it’s more than that. You’re… you’re the best thing that’s ever happened to me.”"], ["Alex", "Her voice cracked slightly, and I looked at her in surprise. Her eyes glistened, her usual playful demeanor giving way to something far more deep."], ["Alex", "“Lily…”"], ["Alex", "Before I could say more, she leaned in, her lips brushing mine in a kiss that was soft but insistent. My heart raced as her hands moved to my shoulders, then slowly trailed down my arms."], ["Lily", "“Stay with me tonight?”"], ["Alex", "I nodded, words escaping me. She stood and, with trembling hands, began to peel off her top, revealing the smooth curve of her shoulders and small breast. She moved closer, kissing me again, her hands trembling slightly as they moved against my chest."], ["Alex", "Despite the tension between us, neither of us crossed the line. We ended up tangled together in her bed, bare and aroused but too afraid to push further."]]),
  ...homeChain("jess_home", "jess", [["Alex", "Jess and I spent the next few days trying to unravel the mess she’d found herself in. Every lead felt like a dead end, and the weight of the situation was starting to show on her. Her usual confidence had been replaced with quiet frustration, her smiles now few and far between."], ["Alex", "One afternoon, while we sat in her small apartment, she stared at her laptop screen, scrolling through messages from her team."], ["Alex", "“Anything?” I asked, leaning over her shoulder."], ["Jess", "“Just a bunch of vague crap,” she muttered. “No one’s outright accusing me, but no one’s defending me either. It’s like they’re all waiting to see if I crash and burn.”"], ["Jess", "“Maybe that’s what they want,” I said, crossing my arms. “You’re a threat to them. If you’re out of the running, that’s one less competitor to worry about.”"], ["Alex", "Jess sighed, slamming her laptop shut. “I don’t get it, Alex. I’ve never been anything but supportive to these people. How could they turn on me like this?”"], ["Jess", "“Because some people care more about winning than being decent,” I said. “But we’re not going to let them get away with it.”"], ["Alex", "Her phone buzzed on the table, and she snatched it up, her face darkening as she read the message."], ["Alex", "“What is it?”"], ["Jess", "“It’s from my coach,” she said, her voice trembling. “He says I have to come in for a final review tomorrow. If I can’t prove my innocence, they’ll ban me from competing for two years.”"], ["Alex", "“Two years?” I repeated, horrified. “That’s your entire career.”"], ["Jess", "“Exactly,” she said, burying her face in her hands. “I’m done, Alex. Even if I clear my name, this whole scandal has ruined me. No sponsor is going to touch me after this.”"], ["Alex", "I crouched in front of her, gently pulling her hands away from her face. “Jess, look at me. We’re not giving up, okay? There’s still time to figure this out.”"], ["Jess", "“How?” she whispered, tears brimming in her eyes. “I’ve got nothing, Alex. Nothing.”"], ["Alex", "An idea struck me. “What about security footage? The locker room has cameras, right?”"], ["Alex", "Her eyes widened. “You’re right. They do. But I don’t have access to that.”"], ["Jess", "“Well, maybe I can get it,” I said."], ["Alex", "Jess frowned. “How? They’re not just going to hand it over to you.”"], ["Jess", "“I have my ways,” I said with a smirk."], ["Alex", "She gave a half-hearted laugh. “You’re insane, you know that?”"], ["Jess", "“Maybe,” I said. “But if it clears your name, it’ll be worth it.”"]]),
};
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
  // Act II verbatim chains, tasks 116-140 (see ACT2_LINES above).
  ...ACT2_LINES,
  // Act III verbatim chains 78-82,84, batch4 tasks 214-219 (act3.gen.ts).
  ...buildAct3Lines(),
  // Act IV 101-119 + Act V 120-133,135 verbatim chains, GM 241-260 (act4-5.gen.ts).
  ...buildAct45Lines(),
  // Act V 136-164 + Act VI 165,167-170 + Act VII 173-189 verbatim chains,
  // GM 261-280 (act5-7.gen.ts; 166 is the jess_home gate below).
  ...buildAct57Lines(),
  // Act VIII 191-216 verbatim chains, GM 281-300 (act8.gen.ts; 209 shared
  // with 208 GAP, 190 already covered by the 189 chain).
  ...buildAct8Lines(),
  // Acts IX-X verbatim chains, tasks 163-171 (act9-10-nodes.ts): 217 -> 293,
  // Alexa branch at 254, finale 288-293 feeding playEnding via store.ts.
  ...ACT9_10_LINES,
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
  // Tasks 146-149/GM5 home gates: gate/turn-away enforced in store openTalk
  // (affinity >=+20, old-save no grandfathering); pass prose is HOME_LINES above.
  ...HOME_LINES,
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
  // Pre-81: Sarah 22/27/64, Lily 8/13/18/19/26/66, Jess 15/21/25/36/60, Olivia 67 canon script/wheel (PRE81_LINES above).
  ...PRE81_LINES,
  // Task 73: Olivia scene 30 mandatory first phone call (canon pack 01, single outcome);
  // scene 67 is in PRE81_LINES. olivia_room legacy extra kept (strip decision pending Gabriel).
  olivia_call: { speaker: "Olivia", text: sceneLocParts(30).pre, wheel: { scene: 30, outcome: { default: "Stay with it" } }, choices: [{ label: "Stay with it", effects: [{ op: "affinity", id: "olivia", n: 8 }, { op: "flag", id: "olivia_call_done" }, { op: "flag", id: "olivia_call", on: false }, { op: "flag", id: "olivia_met" }, { op: "clearDate", id: "olivia" }, { op: "slot" }] }] },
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
      // Task 76 invites: canon text lines where the script has them (18/26); 8/13/19 have no canon invite
      // text in the doc — title stub remains, PENDING Gabriel (do not invent). Chain via INVITE_PREV done||missed.
      inviteBeat("lily_romcom","lily_date","Lily's apartment — Rom-com night","I'm in.","Not this time."),
      inviteBeat("lily_visit","lily_romcom","Lily's apartment — Another chaotic visit","I'm in.","Not this time."),
      inviteBeat("lily_lockout","lily_visit","I need help with something. I locked myself out of my apartment again. Can you come over and help?","I'm in.","Not this time."),
      inviteBeat("lily_inside","lily_lockout","Inside Lily's apartment — After the lockout","I'm in.","Not this time."),
      inviteBeat("lily_sink","lily_inside","Can you come over? I think I broke my sink.","I'm in.","Not this time."),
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
      // Task 74 invites: canon incoming/accept/decline from pack 04. amber_lookbook_invite (scene 50) has
      // NO canon invite text in pack 04 or the prose doc — title stub remains, PENDING Gabriel (do not invent).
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
      // Task 77 invites: canon lines for 15/21/25; 36/60 have no canon invite text — title stub PENDING Gabriel.
      inviteBeat("jess_5k","jess_room","We’re doing a 5K this weekend. You better be ready.","I'm in.","Not this time."),
      inviteBeat("jess_hills","jess_5k","We’re doing hill sprints today. Get ready.","I'm in.","Not this time."),
      inviteBeat("jess_bootcamp","jess_hills","There’s a military-style boot camp this weekend. You’re coming.","I'm in.","Not this time."),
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
      // Task 75 invites: canon message/call for 22/27; 64 has no canon invite text — title stub PENDING Gabriel.
      // Task 109: WCD_Act1_script.v4_2b.md scenes 22/27 carry no canon invite reply labels
      // (checked: script opens on narration + Sarah's line, no accept/decline text), so the
      // generic "I'm in." / "Not this time." labels stay, flagged PENDING Gabriel — not canon.
      inviteBeat("sarah_protest","sarah_room","Alex, I need you tomorrow. We’re organizing a protest downtown for police reform. No excuses. Meet me at City Hall at 8 a.m. sharp. Bring coffee.","I'm in.","Not this time."),
      inviteBeat("sarah_reform","sarah_protest","Alex, I need you down at the station. They’re having a meeting about police reform, and I need backup.","I'm in.","Not this time."),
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
      inviteBeat("olivia_criticism","olivia_call","Alex. We need to talk.","I'm in.","Not this time."),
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

/**
 * Scene 66 prerequisites (story-batch3 Phase A 1 / bug-batch3 7): 57/64/65 hold
 * the bench back only while they are still reachable. A prerequisite counts as
 * resolved when it is done/missed/turned away, when its route never started or
 * closed (invite chain broken by an upstream decline, Riley cold/closed), or
 * (pre-241: a never-started but still-startable route HOLDS the bench), or
 * when the Act II chain / home gates have already passed its scene number.
 * No finish-by expiry is added (pending Gabriel).
 */
function benchPrereqResolved(f: Save["flags"], scene: number, chain: string[], closed: string[]): boolean {
  const target = chain[chain.length - 1]!;
  if (f[target + "_done"] || f[target + "_missed"] || f[target + "_turnaway"] ||
      f[target.replace("_home", "") + "_home_turnaway"]) return true;
  if (closed.some((k) => f[k])) return true;
  // Act II chain already past this scene, or a later home gate resolved.
  for (const k of Object.keys(f)) {
    const m = k.match(/^act2_s(\d+)_done$/);
    if (f[k] && m && Number(m[1]) > scene) return true;
  }
  if (f.amber_home_done || f.sarah_home_done || f.lily_home_done || f.jess_home_done) return true;
  // An upstream decline breaks the invite chain (each invite needs prev_done),
  // so the target can never be offered.
  if (chain.slice(0, -1).some((n) => f[n + "_missed"])) return true;
  // Route never started but still startable: HOLD (GM/Story/Bug-096 pre-241).
  // Unstarted Amber/Sarah/Riley routes count as reachable, not resolved, so
  // scene 66 never opens before a still-playable 57/64/65. It releases only
  // via the terminal/closed/upstream-missed/past-scene cases above.
  return false;
}

export function activeStory(id: CharacterId, save: Save): string | null {
  const f = save.flags;
  if (id === "riley") {
    for (const n of ["riley_date","riley_wings","riley_rooftop","riley_wrigley","riley_vip","riley_helipad","riley_heli","riley_landing","riley_car","riley_home"]) if (f[n] && !f[n+"_done"]) return n;
    return null;
  }
  // Staged pre-gate scenes (tasks 74-78) take priority over legacy return padding.
  const staged: Record<string,string[]> = {
    lily: ["lily_romcom","lily_visit","lily_lockout","lily_inside","lily_sink"], // lily_bench (66) gated below, never via invite flag
    amber: ["amber_dinner","amber_testing","amber_pressure","amber_lookbook","amber_failed"],
    jess: ["jess_5k","jess_hills","jess_bootcamp","jess_hill","jess_door"],
    sarah: ["sarah_protest","sarah_reform","sarah_flyers"],
    olivia: ["olivia_call","olivia_criticism"],
  };
  for (const n of staged[id] ?? []) if (f[n] && !f[n+"_done"]) return n;
  // Scene 66 (Act II bench) only after Lily's Act I scenes (8/13/18/19/26) are done or missed,
  // and after Act II 57/64/65 resolve or can no longer happen (benchPrereqResolved),
  // so it never opens before a still-reachable 57/64/65 in story order, but a
  // never-started/declined/cold route cannot soft-lock it forever.
  if (id === "lily" && !f.lily_bench_done && !f.lily_bench_missed &&
      ["lily_romcom","lily_visit","lily_lockout","lily_inside","lily_sink"].every((n) => f[n+"_done"] || f[n+"_missed"]) &&
      benchPrereqResolved(f, 57, ["amber_date","amber_dinner","amber_testing","amber_pressure","amber_lookbook","amber_failed"], ["amber_closed","amber_sold"]) &&
      benchPrereqResolved(f, 64, ["sarah_room","sarah_protest","sarah_reform","sarah_flyers"], ["sarah_closed"]) &&
      benchPrereqResolved(f, 65, ["riley_date","riley_wings","riley_rooftop","riley_wrigley","riley_vip","riley_helipad","riley_heli","riley_landing","riley_car","riley_home"], ["riley_cold","riley_closed","riley_33_left"])) return "lily_bench";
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
  // Early chocolate (story-batch3 Phase A 3-4 / bug-batch3 5-6): offered once
  // after Lily's first date only when no Lily story scene is pending, so it
  // never replaces a pending 8/13/18/19/26 (or the bench, whose chocolate beat
  // stays before its wheel). Bench then uses its no-chocolate variant; if
  // scene 66 is skipped/done there is no later standalone chocolate.
  if (id === "lily" && save.flags.lily_date_done && !save.flags.lily_chocolate_done &&
      !save.flags.lily_bench_done && !save.flags.lily_bench_missed) return "lily_chocolate";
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
  // Acts IX-X save-dependent variants (tasks 167/170): scene 254 replay routing
  // by the recorded Alexa branch, scene 286 softened line on dual turn-away.
  const act910 = resolveAct910Line(node, save);
  if (act910) return act910;
  const chained=node.match(/^(anya_(?:gig|lake|art|sound|mic|room)|riley_(?:wings|rooftop|wrigley|vip|helipad|heli|landing|car|home))_\d+$/);
  const base = LINES[node] ?? LINK_LINES[node] ?? (chained?LINES[chained[1]]:undefined);
  if (!base) return base;
  const f = save.flags;
  // GM 261: scene 138 on a Lily 134 turn-away opens with the approved
  // bridge LOC_S138_LILY_BRIDGE_01 in place of the canon L5246 opening
  // (the canon line does not also play); verbatim otherwise.
  if (node.startsWith("act5_s138") && f.lily_home_turnaway && base.text.includes("I just needed to see you. Being alone is"))
    return { ...base, speaker: "Lily", text: loc("LOC_S138_LILY_BRIDGE_01") };
  // Scene 66 variants: ADAPTED shorter opener when 57/64/65 not attended (pending Gabriel);
  // no chocolate beat if it was already offered (doc Act II rule).
  if (node === "lily_bench") {
    const attended = (n: string) => Boolean(f[n+"_done"] || f[n+"_missed"]);
    let text = f.lily_chocolate_done ? BENCH_PRE_NO_CHOC : base.text;
    if (!(attended("amber_failed") && attended("sarah_flyers") && attended("riley_home"))) text = text.replace(BENCH_OPENER_CANON, "");
    return f.lily_chocolate_done ? { ...base, text, choices: [{ label: "Stay with it", next: "lily_bench_wheel" }] } : { ...base, text };
  }
  // Continuity variants (ADAPTED, pending Gabriel): doc branches s026/s025/s027.
  if (node === "lily_sink" && f.jess_bootcamp_missed)
    return { ...base, text: base.text.replace("Later that day, after I somehow survived Jess’s boot camp, I got a text from Lily.", "Later that day, I got a text from Lily.") };
  if (node === "jess_bootcamp" && f.jess_5k_missed)
    return { ...base, text: base.text.replace("You weren’t ready for the 5K either, but you survived.", "Nobody's ready the first time. You show up anyway.") };
  if (node === "sarah_reform_direct" && (f.jess_bootcamp_missed || f.lily_sink_missed))
    return { ...base, text: base.text.replace("Sarah, I just spent the day at a boot camp and then fixed a flood. Can’t this wait?", "Sarah, I'm wiped. Can't this wait?") };
  if (node.startsWith("sarah_reform_") && f.lily_sink_missed)
    return { ...base, text: base.text.replace("I dragged myself out of Lily’s apartment and headed to the station.", "I dragged myself up and headed to the station.") };
  return base;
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
