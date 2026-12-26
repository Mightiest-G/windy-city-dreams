# 04 — Amber pre-83 cleanup and live-node spec (v1)

Game: Windy City Dreams. Repo audited @ `e0deed0ad070c01a47498d65953392c499b62b60`. Follows the GM-approved Anya pre-52 v3.3 / Riley pre-65 v3 pattern. Spec only.

## Repo state

- Live numbered Amber scenes: `{"7": "amber_date (+ amber_after), Dialogue v2 wheel wired (content.ts L492-549)"}`
- Missing before 83: [12, 17, 28, 50, 57, 78]. Gate scene 83: missing (not in repo).
- Gates enforced: none in repo (endings.data.ts GATES_ENFORCED = {}).
- Arrival at 83 today (numbered only): {'min': -10, 'canon': 4, 'max': 10}.

### Legacy padding
~~~
{
 "phone_beats": [
  {
   "id": "amber_2_stood",
   "deltas": [
    8,
    -6
   ]
  },
  {
   "id": "amber_2_flirt",
   "deltas": [
    6,
    -4
   ]
  },
  {
   "id": "amber_2_person",
   "deltas": [
    8
   ]
  }
 ],
 "node": {
  "amber_return": {
   "lines": "content.ts L701",
   "deltas": [
    14,
    -4
   ]
  },
  "amber_later": {
   "lines": "content.ts L744",
   "deltas": [
    0
   ]
  }
 },
 "max_legacy_add": 22,
 "note": "Only one amber_2_* branch opens per save. Legacy points can carry Amber past the scene-12 second-date gate and pad the scene-83 home gate."
}
~~~

## Arrival ledger at scene 83

| Scene | Act | Title | Mandatory | Attend | Canon pick | Pop-up | Delta min/canon/max | Cumulative min/canon/max | Repo |
|---|---|---|---|---|---|---|---|---|---|
| 7 | 1 | Downtown café — Amber's business discussion | True | - | deflect | - | -10 / 4 / 10 | -10 / 4 / 10 | live |
| 12 | 1 | Fancy restaurant — Amber's investor dinner | False | date | deflect | - | -15 / 4 / 10 | -25 / 8 / 20 | missing |
| 17 | 1 | Amber's product-testing meeting | False | promised | witty | - | -10 / -7 / 10 | -35 / 1 / 30 | missing |
| 28 | 1 | Amber's investor meeting — Business pressure | False | promised | witty | Help | -25 / 6 / 20 | -60 / 7 / 50 | missing |
| 50 | 2 | Downtown café — Amber's meeting | False | promised | direct | Help | -25 / 20 / 20 | -85 / 27 / 70 | missing |
| 57 | 2 | Amber's investor meeting — The failed pitch | False | promised | deflect | Help | -25 / 3 / 20 | -110 / 30 / 90 | missing |
| 78 | 3 | Downtown café — Helping Amber | False | - | direct | Help | -25 / 20 / 20 | -135 / 50 / 110 | missing |

**Arrival at scene 83 with all six pre-83 scenes: min -135, canon 50, max 110.** Matches six_women_pregate_audit_v1 ({'min': -135, 'canon': 50, 'max': 110}). Canon arrival 50 clears the home gate +20; a player who skips her optional scenes arrives near 4 and is turned away.

## Decisions

- Old saves: **turnaway** (locked). user, Dec 19, 2026, card t79s354: "Let the turn-away stand on old saves globally across Anya, Riley, and future women". Detect by build marker amber_pre83_build, never day number. kept as stored, including legacy points already earned; nothing subtracted.
- Finish-by days: **PENDING USER CONFIRMATION**. Proposal: amber_dinner by day 14, amber_testing by day 20, amber_pressure by day 32, amber_lookbook by day 56, amber_failed by day 64. Same spacing as the user-approved estimates: each optional scene is due 1-2 days after its scene number in Act I (Anya 4/9/14/20 -> 5/12/18/25; Riley 6/11/16/23 -> 7/13/19/27), widening to about +6/+7 in Act II (Anya 29 -> 37). Sleep-expiry: proposed on for the five optional nodes, as Riley; expire-on-sleep would be new behavior scoped to these Amber nodes only. skippable, not date/promised: no deadline proposed; it resolves by story order.. scene 7 never expires.
- Legacy strip: **PENDING USER**. Proposal: Strip amber_2_stood, amber_2_flirt, amber_2_person and amber_return when the canonical pre-83 scenes ship (same clashes as Riley: legacy day-2 return repeats the cafe; legacy negative replies set amber_closed / amber_sold; +22 max padding). Keep amber_later only if it gives no affinity. Precedent: Riley: user reversed to "Yeah get rid of the legacy beats" (Dec 19, 2026, 2:39 PM CT).

## Missed / expiry rules
- 12: date: accepted then missed = -15 no-show once; below 0 at expiry = gate skip, 0 (R2 pattern)
- 17,28,50,57: promised: missed = 0 affinity, not a no-show
- 78: optional, 0
- never_accepted: costs nothing, never expires (UQ-1, UQ-3)

## grokScene
- `amber_dinner`: `/^amber_dinner(_\d+)?$/`
- `amber_testing`: `/^amber_testing(_\d+)?$/`
- `amber_pressure`: `/^amber_pressure(_\d+)?$/`
- `amber_lookbook`: `/^amber_lookbook(_\d+)?$/`
- `amber_failed`: `/^amber_failed(_\d+)?$/`
- `amber_strategy`: `/^amber_strategy(_\d+)?$/`

Must map to null (phone beats / legacy): `amber_dinner_invite`, `amber_testing_invite`, `amber_pressure_invite`, `amber_lookbook_invite`, `amber_failed_invite`, `amber_strategy_invite`, `amber_return`, `amber_later`, `amber_2_stood`, `amber_2_flirt`, `amber_2_person`

## Scene 12 — Fancy restaurant — Amber's investor dinner

- Live node: `amber_dinner`. Mandatory: False. Attend: date. Script source: existing staged script.

**Phone invite**

- incoming (Amber): I need you to come with me to this dinner. It’s important. I need someone to back me up. _(PROSE L475)_
- accept (Alex): What exactly am I supposed to say? I don’t know much about lingerie or business. _(PROSE L478)_
- decline (Alex): I can't make the dinner. _(ADAPTED)_ **[ADAPTED - PENDING USER APPROVAL]**

**Scene lines**
- **Alex**: Amber kept me on my toes in a different way. She messaged me about a potential investor meeting she had lined up for her eco-friendly lingerie.  _(PROSE L472)_
- **Amber**: I need you to come with me to this dinner. It’s important. I need someone to back me up.  _(PROSE L475)_
- **Alex**: What exactly am I supposed to say? I don’t know much about lingerie or business.  _(PROSE L478)_
- **Amber**: Just don’t say anything stupid.  _(PROSE L481)_
- **Alex**: Great. No pressure.  _(PROSE L484)_
- **Alex**: I showed up to the fancy restaurant, way out of my element in my ill-fitting blazer, and Amber looked like she was ready to conquer the world. The investor was this middle-aged guy who seemed more interested in Amber than her business, which didn’t sit right with me.  _(PROSE L487)_
- **Investor**: You’ve got big dreams, Amber. But I’m not sure it’s realistic for someone like you to pull this off alone.  _(PROSE L490 (edited excerpt: comma before tag changed to period))_  _[edited excerpt of canon; punctuation only]_
- **Amber**: That’s why I’ve got a team.  _(PROSE L493)_
- **Investor**: Oh? Who’s your team?  _(PROSE L496)_
- **Amber**: Alex, tell him about our partnership.  _(PROSE L499)_
- **Alex**: I nearly choked on my water.  _(PROSE L502)_
- **Alex**: I was pretty sure I was just there to make her look good. And honestly? I didn’t mind.  _(PROSE L511)_

**Wheel**
| Flavor | Raw | Alex says | Src | Reaction |
|---|---|---|---|---|
| direct | +10 | Amber built this from nothing. I help where she needs me. The designs are hers. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | And they're good. Let me show you. |
| sigma | +7 | She doesn't have to pull it off alone. That's what a team is for. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Exactly. |
| deflect | +4 | Uh, yeah… we’re definitely a team. Very… uh, eco-friendly. | PROSE L505 (edited excerpt: comma before tag changed to period) | We’ve got some groundbreaking designs lined up. |
| empathetic | +0 | Honestly, I'm just here because I believe in her. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Sweet. / Thank you, Alex. Moving on. |
| witty | -4 | Our partnership? Bamboo-based. Very sustainable. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | (under her breath) Not now. |
| flirt | -7 | Partnership's a strong word. I mostly just like watching her work. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | He's joking. Let's talk numbers. |
| aggressive | -10 | Someone like her? What's that supposed to mean? **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Alex. Stop. You're not helping. |

Canon pick: **deflect**.

## Scene 17 — Amber's product-testing meeting

- Live node: `amber_testing`. Mandatory: False. Attend: promised. Script source: existing staged script.

**Phone invite**

- incoming (Amber): I need you to test this for me. Wear it for a day and let me know how it feels. _(PROSE L649)_
- accept (Alex): I'll wear it. _(ADAPTED)_ **[ADAPTED - PENDING USER APPROVAL]**
- decline (Alex): I'll pass on the shirt. _(ADAPTED)_ **[ADAPTED - PENDING USER APPROVAL]**

**Scene lines**
- **Alex**: Amber was a different kind of intensity. She texted me about some new eco-friendly fabric she was obsessed with.  _(PROSE L646)_
- **Amber**: I need you to test this for me. Wear it for a day and let me know how it feels.  _(PROSE L649)_
- **Alex**: You want me to test lingerie? Amber, I’m not exactly your target market.  _(PROSE L652)_
- **Amber**: It’s not lingerie, it’s a t-shirt made from recycled materials. Just wear it.  _(PROSE L655)_
- **Alex**: The next day, I was rocking this weird, stiff t-shirt made from something that felt like a mix of cardboard and tree bark. Amber, of course, was all business when I met her to discuss it.  _(PROSE L658)_
- **Amber**: So, how’s it feel?  _(PROSE L661)_
- **Alex**: I had to admire her dedication, but I wasn’t convinced people would buy a t-shirt that felt like a punishment to wear. Still, she was driven, and I couldn’t help but respect that—even if she was slowly turning me into her personal guinea pig.  _(PROSE L670)_

**Wheel**
| Flavor | Raw | Alex says | Src | Reaction |
|---|---|---|---|---|
| direct | +10 | Honestly? Stiff and scratchy. Durable, sure, but people won't wear it if it hurts. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Durable and eco-friendly come first. But... noted. |
| sigma | +7 | I'll tell you straight: it's not comfortable. Take it or leave it. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | I'll take it. Write it down for me. |
| flirt | +4 | Looks better on me than it feels, at least. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | It does look good. Focus, though. |
| deflect | +0 | It's... definitely a shirt. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | That's not feedback, Alex. |
| empathetic | -4 | I can tell how much you've put into this. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | I didn't ask how I feel. I asked how it feels. |
| witty | -7 | Like I’m wearing a paper bag. Does it soften up after a while? | PROSE L664 | It’s supposed to be durable and eco-friendly. Comfort comes second. |
| aggressive | -10 | Nobody's gonna buy this. It's garbage. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Then give it back. I'll find someone useful. |

Canon pick: **witty**.

## Scene 28 — Amber's investor meeting — Business pressure

- Live node: `amber_pressure`. Mandatory: False. Attend: promised. Script source: existing staged script.

**Phone invite**

- incoming (Amber): Investor meeting at noon. Don’t be late. _(PROSE L1036)_
- accept (Alex): I'll be there. _(ADAPTED)_ **[ADAPTED - PENDING USER APPROVAL]**
- decline (Alex): I can't make noon. _(ADAPTED)_ **[ADAPTED - PENDING USER APPROVAL]**

**Scene lines**
- **Alex**: Waking up the next morning felt like I’d been hit by a truck. My body was sore from Jess’s boot camp, my brain was fried from Sarah’s intense political meetings, and emotionally, I was still recovering from the chaos that was Lily’s leaky faucet. I groaned, rolling over in bed, when my phone buzzed. Of course, it did.  _(PROSE L1030)_
- **Alex**: Amber’s message was the first one I saw.  _(PROSE L1033)_
- **Amber**: Investor meeting at noon. Don’t be late.  _(PROSE L1036)_
- **Alex**: Investor meeting? What investor meeting?  _(PROSE L1039)_
- **Amber**: The one I just scheduled. Be ready.  _(PROSE L1042)_
- **Alex**: I didn’t even ask what I was supposed to be ready for. I just dragged myself out of bed and tried to pull it together. Amber had this way of keeping me on my toes, and if I wasn’t careful, I’d end up in the middle of another one of her eco-lingerie presentations without warning.  _(PROSE L1045)_
- **Alex**: By noon, I found myself sitting across from some old guy in a suit while Amber confidently pitched her business idea. She was all fire and passion, talking about eco-friendly fabrics, sustainability, and “disrupting the lingerie industry.”  _(PROSE L1048)_
- **Investor**: So, what exactly is your role in this, Alex?  _(PROSE L1051)_
- **Alex**: I nearly choked on my soda.  _(PROSE L1054)_
- **Alex**: I shot Amber a look. Research and product testing? I wasn’t even sure if I’d fully recovered from the last t-shirt experiment. Still, the meeting seemed to be going well, and Amber had this unstoppable energy that was hard to deny. When we left, she was practically glowing with excitement.  _(PROSE L1066)_
- **Amber**: See? I told you I could do this.  _(PROSE L1069)_
- **Alex**: Yeah, but what was I doing there?  _(PROSE L1072)_
- **Amber**: You were my lucky charm, obviously.  _(PROSE L1075)_
- **Alex**: She winked at me before walking off, leaving me standing in the middle of downtown Chicago, wondering how she always managed to drag me into these things.  _(PROSE L1078)_

**Wheel**
| Flavor | Raw | Alex says | Src | Reaction |
|---|---|---|---|---|
| direct | +10 | I help Amber with research and testing. The vision's hers. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Exactly. And he's honest, which helps. |
| sigma | +7 | I'm the guy who tells her when something doesn't work. She doesn't need a yes-man. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Interesting. |
| deflect | +4 | I'm more behind the scenes. Amber's the one to ask. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | He's being modest. He helps with research and product testing. |
| empathetic | +0 | Honestly? I'm here because I believe in her. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | That's sweet. / Thank you. Now, back to the numbers. |
| witty | -4 | Uh… moral support? | PROSE L1057 | He’s helping with research and product testing. / Interesting. |
| flirt | -7 | Officially? Eye candy. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | (tight smile) He's joking. Let's keep going. |
| aggressive | -10 | Does it matter? Judge the business, not me. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Alex. Enough. |

Canon pick: **witty**.

Pop-up: Help Amber close the pitch (+10) [ADAPTED label]; Leave (-15) [ADAPTED label]

**Continuity variants (scene 28)** — used instead of the canon line when earlier scenes were skipped:
- Replaces PROSE L1030, if 25, 26 or 27 was skipped: "Waking up the next morning felt like I'd been hit by a truck. I groaned, rolling over in bed, when my phone buzzed. Of course, it did." _(ADAPTED)_ **[ADAPTED - PENDING USER APPROVAL]**
- Replaces PROSE L1066, if scene 17 was skipped (prose mentions 'the last t-shirt experiment'): "I shot Amber a look. Research and product testing? Still, the meeting seemed to be going well, and Amber had this unstoppable energy that was hard to deny. When we left, she was practically glowing with excitement." _(ADAPTED)_ **[ADAPTED - PENDING USER APPROVAL]**

## Scene 50 — Downtown café — Amber's meeting

- Live node: `amber_lookbook`. Mandatory: False. Attend: promised. Script source: existing staged script.

**Invite:** No invite text in the prose: scene 49 narration only says "Amber's investor meeting was in twenty minutes" (L2092). Proposal: open scene 50 in person / by story order with no phone beat, so no new line is needed. If Muse needs a phone beat, its text must be drafted and approved by the user.

**Scene lines**
- **narr**: By the time I made it to the downtown café where Amber’s meeting was, I was five minutes late. She was already sitting at a corner table, her laptop open and her foot tapping impatiently.  _(PROSE L2119)_
- **amber**: You’re late.  _(PROSE L2122)_
- **narr**: The meeting went... okay. I slid the lookbook across the table, and Amber pitched her eco-friendly lingerie idea with all the fiery passion of an Aries. The investors flipped through the photos, nodding, and while they didn’t jump at it, they didn’t completely shut her down either.  _(PROSE L2128)_
- **narr**: As we left the café, my phone buzzed. It was a text from Anya:  _(PROSE L2131)_
- **anya**: Hey, Alex. You free tonight? Got something I want to show you.  _(PROSE L2134)_
- **narr**: I stared at the screen, my heart pounding for reasons I didn’t entirely understand.  _(PROSE L2137)_
- **alexa**: Ooh, mysterious. You gonna go?  _(PROSE L2140)_
- **alex**: Guess I don’t have a choice, do I?  _(PROSE L2143)_

**Wheel**
| Flavor | Raw | Alex says | Src | Reaction |
|---|---|---|---|---|
| flirt | -7 | You look amazing when you're annoyed. Let's crush this. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Save it. The investors are here. |
| sigma | +7 | I'm here. Let's get to work. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Good. Keep that energy. |
| direct | +10 | Sorry! Got caught up. Let’s do this. | PROSE L2125 | The meeting went... okay. I slid the lookbook across the table, and Amber pitched her eco-friendly lingerie idea with all the fiery passion of an Aries. The investors flipped through the photos, nodding, and while they didn’t jump at it, they didn’t completely shut her down either. |
| deflect | +4 | Traffic. You know how it is. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Just sit down and be useful. |
| witty | -4 | Fashionably late. That's a look, right? **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | This isn't a bit, Alex. Sit down. |
| aggressive | -10 | You could've started without me. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Wow. Thanks for the support. |
| empathetic | +0 | I know this matters. I'm here now — walk me through where you are. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Then keep up. They're already waiting. |

Canon pick: **direct**.

Pop-up: Stay and help Amber present the lookbook (+10) [ADAPTED label]; Leave the meeting (-15) [ADAPTED label]

## Scene 57 — Amber's investor meeting — The failed pitch

- Live node: `amber_failed`. Mandatory: False. Attend: promised. Script source: existing staged script.

**Phone invite**

- incoming (Amber): Update: I need your help tomorrow. Investor follow-up meeting, 3 p.m. BE THERE. _(PROSE L2338 (scene 53 setup text))_
- accept (Alex): I'll be there. _(ADAPTED)_ **[ADAPTED - PENDING USER APPROVAL]**
- Note: Act II setup amber_3pm_s53: this text still arrives before 57 even if 53 was skipped or turned away.

**Scene lines**
- **narr**: The next morning hit me like a brick wall. My alarm blared, and I groaned, fumbling for my phone. I’d overslept. Amber’s investor follow-up meeting was in less than an hour, and I hadn’t even reviewed the presentation she’d emailed me last night.  _(PROSE L2494)_
- **alex**: Crap, crap, crap!  _(PROSE L2497)_
- **narr**: I scrambled out of bed, throwing on the first semi-decent shirt I could find. My pants were wrinkled, my hair was a mess, and Alexa was already in my pocket, ready to chime in.  _(PROSE L2500)_
- **alexa**: You know, you’d have a lot more time if you didn’t spend half the night texting your harem.  _(PROSE L2503)_
- **alex**: Not now, Alexa.  _(PROSE L2506)_
- **narr**: I bolted upstairs, grabbing a slice of cold lasagna from the fridge on my way out. The bus ride to the meeting was a nightmare. My mind raced, trying to remember what Amber had said about her pitch. Something about “sustainable fabrics” and “empowering women.” I was so distracted I didn’t notice the guy behind me spilling coffee on my shirt until it was too late.  _(PROSE L2509)_
- **alex**: Oh, come on!  _(PROSE L2512)_
- **alexa**: Perfect. Now you look as put-together as you feel.  _(PROSE L2515)_
- **narr**: By the time I made it to the meeting, Amber was pacing outside the conference room, her arms crossed and her jaw tight.  _(PROSE L2518)_
- **amber**: You’re late. And what happened to your shirt?!  _(PROSE L2521)_
- **amber**: No, because I was waiting for you to pull your weight! You did review the notes, right?  _(PROSE L2527)_
- **narr**: Her glare cut through me.  _(PROSE L2530)_
- **alex**: I skimmed them...  _(PROSE L2533)_
- **narr**: Amber groaned, dragging a hand down her face.  _(PROSE L2536)_
- **amber**: You skimmed them?! Alex, I needed you to have this locked down! Investors hate half-assed pitches!  _(PROSE L2539)_
- **narr**: I opened my mouth to respond, but she stormed into the room before I could say anything. I followed her in, feeling like a kid who forgot his homework.  _(PROSE L2542)_
- **narr**: The presentation was... rough. Amber kept throwing me looks to jump in, and I stumbled over my words every time. The investors didn’t seem impressed, and by the end, Amber looked ready to throttle me.  _(PROSE L2545)_
- **investor**: Thank you for your time. We’ll be in touch  _(PROSE L2548)_
- **narr**: As soon as they left, Amber rounded on me.  _(PROSE L2551)_
- **amber**: What the hell, Alex? I’m trying to build something here, and you treat it like a joke!  _(PROSE L2554)_
- **alex**: I’m sorry, I—  _(PROSE L2557)_
- **amber**: Sorry doesn’t cut it! Maybe I should’ve handled this alone.  _(PROSE L2560)_
- **narr**: Her words stung more than I wanted to admit.  _(PROSE L2563)_

**Wheel**
| Flavor | Raw | Alex says | Src | Reaction |
|---|---|---|---|---|
| flirt | -4 | You still look great. We'll recover. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Don't. Just tell me you reviewed the notes. |
| sigma | +0 | We'll handle it. Go in. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | We? You skimmed the notes. |
| direct | +7 | I know. I messed this up. I'm here now. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Being here late isn't the same as being ready. |
| deflect | -7 | Long story. Did you start without me? | PROSE L2524 | No, because I was waiting for you to pull your weight! You did review the notes, right? |
| witty | +4 | The shirt's a new sustainable look. Let's go in. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | This isn't funny, Alex. |
| aggressive | -10 | You could have started. I got here as fast as I could. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | I was waiting for you to pull your weight. |
| empathetic | +10 | I'm sorry. I overslept, and I wasn't ready. That's on me. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Then I hope 'sorry' can sell this, because they are already inside. |

Canon pick: **deflect**.

Pop-up: Go in with her and try to help with the pitch (+10) [ADAPTED label]; Leave her to handle the investors alone (-15) [ADAPTED label]

## Scene 78 — Downtown café — Helping Amber

- Live node: `amber_strategy`. Mandatory: False. Attend: None. Script source: new in this pack.

**Invite:** No invite in the prose; scene 78 opens on narration (L3452). Proposal: story-order opening, no phone beat, no new line.

**Scene lines**
- **Alex**: By mid-afternoon, I was knee-deep in trying to salvage Amber’s pitch for her eco-friendly lingerie line. We sat in a bustling café, her sketches spread across the table.  _(PROSE L3452)_
- **Amber**: I just don’t get it. Investors love the concept, but they keep saying it’s ‘too niche.’ It’s like they want me to compromise the entire vision.  _(PROSE L3455)_
- **Alex**: I nodded, though my brain was already moving onto the next thing: Sarah’s campaign speech.  _(PROSE L3467)_

**Wheel**
| Flavor | Raw | Alex says | Src | Reaction |
|---|---|---|---|---|
| direct | +10 | Maybe we lean into the niche instead of shying away. Play up the exclusivity, make it feel like they’re investing in something groundbreaking. | PROSE L3458 | Her eyes lit up, and for a moment, I felt a flicker of pride. / You know, that’s… actually not a bad idea, Alex. |
| sigma | +4 | Lean into it. Make the niche the whole pitch: exclusive, groundbreaking, not for everyone. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Exclusive. I like how that sounds. |
| aggressive | +7 | Then stop chasing what they want. It's your vision, not theirs. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Finally, someone who gets it. Fine. We do it my way. |
| flirt | +0 | Too niche? Have they looked at the designer lately? **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Focus, Alex. Investors. |
| deflect | -4 | Niche isn't always bad. Maybe they'll come around. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | Maybe isn't a strategy. |
| empathetic | -7 | That sounds exhausting. You've worked so hard on this. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | I don't need sympathy. I need a fix. |
| witty | -10 | Too niche? Tell them niche is the new mainstream. **[ADAPTED - PENDING USER APPROVAL]** | ADAPTED | That's a slogan, not a plan. |

Pop-up: Help Amber rework the pitch around the niche (+10) [ADAPTED label]; Leave (-15) [ADAPTED label]

## Scene 83 (gate anchor only) — Amber's studio apartment — Pitch preparation
- Gate: {"gate": "home", "need": ">= +20, read just BEFORE the scene", "on_fail": "turn-away (user, Nov 22, 2026): phase skips as if it occurred, no reopen, no make-up, scores nobody"}
- Scene 83 is the gate scene itself, not a pre-gate scene. Its full script and turn-away lines belong to the later-gates package (v4.3.3). Only its prose anchor and Direct option are given here; the other six options are NOT drafted in this pack.
- **Alex**: By late morning, I was at Amber’s studio apartment, sitting cross-legged on her floor while we fine-tuned her presentation slides.  _(PROSE L3575)_
- **Amber**: Do you think the green tones are too much? Maybe I should go for something neutral.  _(PROSE L3578)_

## Open user decisions

- Approve or edit the ADAPTED wheel option and reaction lines for Amber scenes 12, 17, 28, 50, 57 and 78.
- Approve or edit the ADAPTED Amber invite replies: scene 12 decline ("I can't make the dinner."), scene 17 accept/decline, scene 28 accept/decline, scene 57 accept.
- Approve or edit the ADAPTED pop-up labels on Amber scenes 28, 50, 57 and 78.
- Approve or edit the two ADAPTED scene-28 continuity variants: the replacement for PROSE L1030 (if 25, 26 or 27 was skipped) and the replacement for PROSE L1066 (if scene 17 was skipped).
- Amber legacy beats (amber_2_stood, amber_2_flirt, amber_2_person, amber_return): strip or keep (Riley precedent: strip).
- Amber finish-by days: 12 by day 14, 17 by 20, 28 by 32, 50 by 56, 57 by 64, with sleep-expiry.

## Definition

- **"Canon pick"** means the option Alex takes on the prose-story path (what the prose shows him saying or doing). It is not necessarily the Dialogue Spec's recommended +10 flavor; for example, scene 5's prose path is Witty (+7), while the spec recommends Direct (+10).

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
