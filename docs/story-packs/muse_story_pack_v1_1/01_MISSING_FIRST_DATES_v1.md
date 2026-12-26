# 01 — Missing first dates: Anya, Jess, Sarah, Olivia (v1)

Game: Windy City Dreams. Repo audited: Mightiest-G/windy-city-dreams @ `e0deed0ad070c01a47498d65953392c499b62b60`. Spec only; Muse implements.

## Repo vs canon

| Scene | Woman | Canon first meeting | Repo status | Live node |
|---|---|---|---|---|
| 4 | anya | scene 4 (mandatory) | missing | `anya_gig` — NEW (anya_pre52_v3_3 live_nodes; Scope A approved by GM) |
| 5 | jess | scene 5 (mandatory) | partial | `jess_room (keep id)` — RE-TEXT + ADD WHEEL; v4.2b verdict: REPLACE TEXT, KEEP LIVE FLAGS, ADD WHEEL |
| 10 | sarah | scene 10 (mandatory) | partial | `sarah_room (keep id)` — RE-TEXT + ADD WHEEL; v4.2b verdict: REPLACE TEXT, KEEP LIVE FLAGS, ADD WHEEL |
| 30 | olivia | scene 30 (mandatory phone call; "First Olivia meeting = scene 30", GDD 7.1(d) item 6) | missing | `olivia_call` — NEW |

Olivia's canon first meeting is scene 30, a mandatory phone call, not an in-person date. No phone invite line needs drafting for any of the four: each scene carries its own verbatim opener.

## Scene 4 — West Side bar — Anya's "gig"

- Mandatory: True.
- Live node: `anya_gig` — NEW (anya_pre52_v3_3 live_nodes; Scope A approved by GM); grokScene `/^anya_gig(_\d+)?$/ -> 4`
- Invite: Scene 4 opens on her invite inside the scene (prose L211 narration, L214 Anya). No phone text needed (anya_pre52_v3_3 setups.anya_gig_meet).

**Repo evidence**
- src/game/scenes.ts GROK_SCENES has no node for scene 4; it maps anya_room: 52 with the comment "in Grok it is her first meeting (WCD's first is scene 4)".
- content.ts L748 anya_room is the Argyle walk-up private performance (canon scene 52), opened from phone beat anya_2 (content.ts L1332, dayMin 3) after anya_1 (L1299, dayMin 2).
- content.ts L1912 MEET.anya opens anya_room, not a scene-4 node.
- WINDY_CITY_DREAMS.md lists "Dates, apartments, and later nights for Anya, Jess, Sarah, and Olivia." under What was not finished.

Legacy padding today: `{"phone": {"anya_1": [8, 6], "anya_2": [8, -6]}, "node": "anya_room +14 / -6"}`


**Scene lines (verbatim canon prose)**
- **Alex**: Anya was the chillest of them all, and when I say chill, I mean she was too laid-back for her own good. She invited me to one of her band’s "gigs" in a dingy bar on the West Side.  _(PROSE L211)_
- **Anya**: You comin’ tonight? It’s like, no pressure or anything. We might play. We might not.  _(PROSE L214 (edited excerpt: comma before tag changed to period))_  _[edited excerpt of canon; punctuation only]_
- **Alex**: When I showed up, her band spent more time drinking beer and talking about astrology than actually performing. I just sat there, watching them "vibe," trying to figure out what my role was supposed to be in all this.  _(PROSE L223)_
- **Alex**: So, when does the music happen?  _(PROSE L226)_
- **Anya**: Music is happening all the time, Alex. You just gotta feel it.  _(PROSE L229)_
- **Alex**: Whatever that meant.  _(PROSE L232)_

**Dialogue wheel**
| Flavor | Raw | Alex says | Src | Reaction |
|---|---|---|---|---|
| witty | +10 | Wait, you might not play at your own gig? | PROSE L217 | Yeah, man. Sometimes we just vibe instead. |
| deflect | +7 | No pressure? Say less. I'll be there. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Right on. Come as you are, man. |
| empathetic | +4 | I'll come. Sounds like it means a lot to you. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | It's not about meaning, it's about feeling. But yeah. Thanks. |
| flirt | +0 | I'd come just to watch you not play. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Ha. Weird compliment. I'll take it. |
| sigma | -4 | Maybe. I'll see if I'm free. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Cool, whatever flows. |
| direct | -7 | So it's more of a hobby thing than an actual band? **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | ...It's a band, man. We just don't do it the boring way. |
| aggressive | -10 | If you're not even gonna play, why waste my night? **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Whoa. Bad energy. Come anyway, maybe it'll wash off. |

Canon pick: **witty**.

## Scene 5 — Track — Jess's first workout

- Mandatory: True.
- Live node: `jess_room (keep id)` — RE-TEXT + ADD WHEEL; v4.2b verdict: REPLACE TEXT, KEEP LIVE FLAGS, ADD WHEEL
- Invite: Scene 5 pre lines carry her verbatim text "6 AM. Be there. No excuses." (prose L238). No new invite line needed.

**Repo evidence**
- scenes.ts GROK_SCENES jess_room: 5 (medium-high).
- content.ts L795 jess_room: "Don't narrate it. I missed the split, so I'm running it again." Two Grok choices and no Dialogue v2 wheel: "I'll watch. No speech" +14, phy +1, xp 16, energy -12; "You should rest" -6.
- jess_2_chase / jess_2_walk (dayMin 3) repeat the split premise and lead back to jess_room.

Legacy padding today: `{"phone": {"jess_1": [8, 4], "jess_2_chase": [8, -6], "jess_2_walk": [6]}, "node": "jess_room +14 / -6 (only if no wheel is wired)"}`


**Scene lines (verbatim canon prose)**
- **Alex**: Jess? Jess wasn’t about that nonsense. She messaged me early one morning, asking if I wanted to meet her at the track for a workout.  _(PROSE L235)_
- **Jess**: 6 AM. Be there. No excuses.  _(PROSE L238)_
- **Alex**: I showed up, mainly out of fear. She ran laps around me like a machine while I barely kept from passing out. But I couldn’t help but admire her determination. She didn’t care about the messiness of life—she was chasing perfection, no matter what.  _(PROSE L247 (from "I showed up, mainly out of fear."))_

**Dialogue wheel**
| Flavor | Raw | Alex says | Src | Reaction |
|---|---|---|---|---|
| direct | +10 | Okay. 6 AM. I'll be there. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Good. Wear real shoes. |
| witty | +7 | 6 AM? You know people sleep, right? | PROSE L241 | Winners don’t. / I was definitely not a winner, but I showed up, mainly out of fear. She ran laps around me like a machine while I barely kept from passing out. But I couldn’t help but admire her determination. She didn’t care about the messiness of life—she was chasing perfection, no matter what. |
| aggressive | +4 | Fine. Bet I don't quit before you do. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Ha. We'll see. |
| empathetic | +0 | You really love this, huh? **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | It's not about love. It's about showing up. |
| flirt | -4 | Only if you're the one waking me up. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Set an alarm, Alex. |
| sigma | -7 | I don't really need a workout, but sure, I'll swing by. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Everybody needs one. You especially. |
| deflect | -10 | Can we maybe do this some other week? **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | No. Tomorrow. 6 AM. |

Canon pick: **witty**.

Outcome mapping onto the kept live choices: `{"default": "Show up at six", "flirt": "Try to get out of it", "sigma": "Try to get out of it", "deflect": "Try to get out of it"}`

Keep live: flags jess_room_done / jess_untime / jess_timed, journal ids jess_lap / jess_split, clearDate, slot, xp, energy; Taylor Street dawn staging (Bible L111); jess_later (unnumbered, scenes.ts:73; compatible)

## Scene 10 — Community meeting — Sarah's political world

- Mandatory: True.
- Live node: `sarah_room (keep id)` — RE-TEXT + ADD WHEEL; v4.2b verdict: REPLACE TEXT, KEEP LIVE FLAGS, ADD WHEEL
- Invite: Scene 10 pre lines carry her verbatim invite "You should come. I need more people who believe in the cause." (prose L397). No new invite line needed.

**Repo evidence**
- scenes.ts GROK_SCENES sarah_room: 10 (medium: off-duty corner vs the community meeting).
- content.ts L842 sarah_room: "Plain clothes. Don't relax, I'm not good at it. Three neighbors and a bad speaker, because I check this corner even off duty." Two Grok choices and no wheel: "Learn their names" +14, per +1, xp 16, energy -10; "You should run for it" -4.
- sarah_2_real / sarah_2_person (dayMin 3) invite Alex to the off-duty Wells corner.

Legacy padding today: `{"phone": {"sarah_1": [10, -4, 5], "sarah_2_real": [8, -6], "sarah_2_person": [6]}, "node": "sarah_room +14 / -4 (only if no wheel is wired)"}`


**Scene lines (verbatim canon prose)**
- **Alex**: Sarah was always the most serious. She invited me to a community meeting she was speaking at, talking about police reform and political activism.  _(PROSE L394)_
- **Sarah**: You should come. I need more people who believe in the cause.  _(PROSE L397 (edited excerpt: comma before tag changed to period))_  _[edited excerpt of canon; punctuation only]_
- **Alex**: She was intense, and part of me admired that. But another part of me felt like I didn’t belong in her world of power moves and strategic change. I was just trying to figure out my next meal, let alone change the system.  _(PROSE L406)_

**Dialogue wheel**
| Flavor | Raw | Alex says | Src | Reaction |
|---|---|---|---|---|
| direct | +10 | I believe in it. Tell me what you need me to do. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Good. Show up early and listen first. |
| empathetic | +7 | This really matters to you. I'll be there. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | It matters to a lot of people. Thank you. |
| sigma | +4 | I'll come. I'll make up my own mind about it. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | That's fair. Just come with an open one. |
| deflect | +0 | I mean, I believe in it, but do I gotta… do stuff? | PROSE L400 | Change doesn’t happen without action, Alex. |
| flirt | -4 | I'd show up anywhere you're speaking. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Come for the cause, Alex. Not for me. |
| witty | -7 | Do I at least get a cool sign? **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | This isn't a party. |
| aggressive | -10 | Politics is a scam. Why would I waste my time? **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Then sit in the back and watch what you're missing. |

Canon pick: **deflect**.

Outcome mapping onto the kept live choices: `{"default": "Say you're in", "flirt": "Brush it off", "witty": "Brush it off", "aggressive": "Brush it off"}`

Keep live: flags sarah_room_done / sarah_names / sarah_office, journal ids sarah_names / sarah_run, clearDate, slot, xp, energy; sarah_later id (unnumbered, scenes.ts:73; text re-texted)

## Scene 30 — Alex's home — Waiting for Riley / Olivia's call

- Mandatory: True.
- Live node: `olivia_call` — NEW; grokScene `/^olivia_call(_\d+)?$/ -> 30`
- Invite: Olivia places the call ("Olivia called. Not texted. Called.", prose L1117). It plays after scene 29 in list order while Alex waits for Riley. No invite line needed.

**Repo evidence**
- scenes.ts lists olivia_room among the unnumbered nodes ("... and olivia_room").
- content.ts L889 olivia_room is an in-person twenty-minute meeting at the Edgewater gate, not the scene-30 call. Choices: "I already have a basement" +6, willpower +1; "I can be useful" +8.
- olivia_1 (dayMin 3) and olivia_2_spine / olivia_2_job (dayMin 4) lead to that gate meeting.

Legacy padding today: `{"phone": {"olivia_1": [3, 8], "olivia_2_spine": [6, -8], "olivia_2_job": [6, -6]}, "node": "olivia_room +6 / +8"}`


**Scene lines (verbatim canon prose)**
- **Alex**: Later that night, as I was heading back to my parents' house, Olivia called. Not texted. Called. Which meant she had something serious on her mind.  _(PROSE L1117)_
- **Olivia**: So, when are you getting out of that basement?  _(PROSE L1120)_
- **Alex**: Nice to hear from you, too, Olivia.  _(PROSE L1123)_
- **Olivia**: I’m serious, Alex. You’re better than this.  _(PROSE L1126)_
- **Alex**: I’m working on it.  _(PROSE L1129)_
- **Olivia**: Work faster. You need a plan. You can’t just drift through life hoping something will change.  _(PROSE L1132)_
- **Alex**: Her words hit harder than I expected. I knew she wasn’t trying to be cruel—well, maybe a little—but she wasn’t wrong. I was drifting, going from one crazy situation to the next without any real direction. I had been so caught up in everything that I hadn’t even thought about what I wanted.  _(PROSE L1135)_
- **Olivia**: Good. Because I can’t be with a guy who doesn’t know where he’s going. I have plans, Alex. Big ones.  _(PROSE L1141)_
- **Alex**: I know. I’m getting there.  _(PROSE L1144)_
- **Alex**: Olivia was high-maintenance, no doubt about that. But underneath it all, she wanted stability—something I couldn’t offer right now. As much as I didn’t want to admit it, she had a point. I couldn’t keep living like this forever.  _(PROSE L1147)_
- **Alex**: Just as I was processing Olivia’s words, Riley texted.  _(PROSE L1150)_
- **Riley**: I have a new idea for the vlog. It involves a helicopter.  _(PROSE L1153)_
- **Alex**: Riley, no.  _(PROSE L1156)_
- **Riley**: You haven’t even heard the plan yet!  _(PROSE L1159)_
- **Alex**: Does it involve breaking any laws?  _(PROSE L1162)_
- **Riley**: …Maybe?  _(PROSE L1165)_
- **Alex**: I couldn’t help but laugh. Riley was a whirlwind, always thinking of the next wild stunt, but at least she kept things interesting. I didn’t reply right away, still thinking about what Olivia said. As much as I enjoyed the chaos, I couldn’t keep running around without a purpose.  _(PROSE L1168)_
- **Alex**: As I lay in bed that night, I realized something had to give. I couldn’t keep bouncing between Jess’s fitness goals, Amber’s business ventures, Sarah’s political fights, and the rest of the madness without figuring out what I wanted out of life. Seven women, seven different worlds—and somewhere in between, I had to find myself.  _(PROSE L1171)_

**Dialogue wheel**
| Flavor | Raw | Alex says | Src | Reaction |
|---|---|---|---|---|
| direct | +10 | You're right. Here's the plan: find work, save up, get out of the basement. Starting now. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Hm. That's the first plan you've said out loud. Keep going. |
| sigma | +7 | I'll get there on my own timeline. But I'll get there. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Confidence. Finally. Don't make me wait too long. |
| empathetic | +4 | You’re right. I do need to figure things out. | PROSE L1138 |  |
| witty | +0 | Drifting's underrated. Ask any boat. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Cute. Not an answer. |
| deflect | -4 | Can we talk about something else? **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | That's exactly the problem, Alex. |
| flirt | -7 | Maybe you could be my plan. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Ew. No. That's the opposite of a plan. |
| aggressive | -10 | You don't get to tell me how to live. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Fine. Then don't expect me to wait around. |

Canon pick: **empathetic**.

## Adapted lines
ADAPTED lines come from the GM-reviewed Act I v4.2b script. No user approval of these individual wheel lines was found in the record, so they stay PENDING USER APPROVAL before going live.

## Definition

- **"Canon pick"** means the option Alex takes on the prose-story path (what the prose shows him saying or doing). It is not necessarily the Dialogue Spec's recommended +10 flavor; for example, scene 5's prose path is Witty (+7), while the spec recommends Direct (+10).

## Open user decisions
- Approve or edit the ADAPTED wheel option and reaction lines for scenes 4, 5, 10 and 30 (counts in wheel_line_counts).
- Legacy padding for Jess, Sarah and Olivia (jess_2_*, sarah_2_*, olivia_2_* phone beats, olivia_room): strip when each canonical scene ships, as the user chose for Riley, or keep. Needs the user.
- Olivia: keep olivia_room as an unnumbered extra after scene 30, or remove it. Needs the user.

## Standing locks
- 293 canon scenes total (Lily's nightmare = scene 184 with no beat; Jess's 'I've been cleared' call = scene 192; who planted the steroids stays a mystery). The beats file has 292 beats (291 originally).
- Affinity starts at 0, range -500..+500. Gates: second date >= 0, home >= +20, Act VIII >= +40. Bad <= -150, Good >= +290 (locked), TRUE >= +320.
- Wheel +10/+7/+4/0/-4/-7/-10 at raw value. Pop-ups Stay +5, Help +10, Leave -15 at raw value. No per-woman multiplier (user, Nov 15, 2026). Riley +1.5 on canon picks. Gift +5.
- Turn-away rule (user, Nov 22, 2026): below threshold the woman turns Alex away, the phase skips as if the event occurred, no reopen, no make-up, skipped scenes score nobody.
- Global old-save policy (user, Dec 19, 2026): let the turn-away stand on old saves across Anya, Riley and future women; detect old saves by a build marker, never by day number.
- Dec 19 combat/dream locks (reaffirmed Dec 24): 200 HP, floor enemies, softer Mirror reflect; spear and gloves stay Body; live 2-phase fear shield; round half up default (defeat-loss and Guard round down); small T2 armor (+1 per piece) after a full-run sim; Confusion on 1 of 3 Mirror Selves after a sim.
- grokScene matches only <node> and <node>_<digits>, never phone invite beats.
- Never invent dialogue silently: use verbatim prose/beats where they exist; every newly drafted invite/bridge/wheel line is ADAPTED and pending user approval.
- Diner: 'Diner - Anya's bizarre milkshake' is beat 220 = scene 221 in the 293 list (scene 220 is 'Bowling alley - Competition').
