# Windy City Dreams — canon prose reference for stub scenes and Story Batch 1 tasks 81–100

Draft by Story Editor, Dec 26, 2026 (CT). Local review draft only; not pushed. Built against `Mightiest-G/windy-city-dreams` `main` at `2d696ed`.

## How to read this file

- **Scene numbers are the 293-scene numbers** (`WCD_Scene_List_293.txt`): 184 = Lily's nightmare, 192 = Jess's "cleared" call. The beats file has 292 beats: beat n = scene n for n ≤ 183; scene 184 has no beat; beat 191 = scene 192; beat n = scene n+1 for scenes 185–191 and 193–293.
- **VERBATIM CANON** = text copied from `WCD_Story_Prose.txt` (line numbers given as `PROSE Lnnn`) or from the beats file. Nothing here rewrites those originals.
- **APPROVED ADAPTED** = lines written by Story Editor from the beats and approved by Gabriel (scene 19, Nov 15, 2026).
- **ADAPTED (pending Gabriel)** = drafted wheel options/reactions, invite lines, refuse paths and variants that are not in the prose and are still waiting for Gabriel's sign-off. Keep them behind the existing pending-approval status; do not present them as canon.
- **BEAT ONLY** = the scene has a beat summary but no prose passage of its own.
- **GAP** = no canon text exists; needs a Gabriel decision or new approved writing. Nothing in a GAP is filled in here.
- Script sources: Act I scenes come from the local package `/workspace/research/wcd-scenes/v4.2b/WCD_Act1_script.v4_2b.md` (with `loc/en.act1.v4_2b.json`, 910 strings). At `2d696ed` that Act I script was not in the GitHub repo; commit `bb0037d` (Dec 26, 2026, 1:05 PM CT) then added it on `main` as `docs/story-packs/act1_v4_2b/WCD_Act1_script.v4_2b.md` (identical SHA-256 to the local copy). Its `loc/en.act1.v4_2b.json` is still not in the repo. Act II scenes come from `docs/story-packs/act2_v1_1b/WCD_Act2_script.v1_1a.md` (with `loc/en.act2.v1_1a.json`, which has keys for scenes 38–77, including 60, 64, 65, 66 and 67). Acts III–X have no scripted package; their text below is the prose itself, by line range.
- Scoring tags are the v2 scored assignment (`docs/story/WCD_291_Scene_Dialogue_Assignment_v2_scored.txt`, 293 numbering). Wheel scores are raw +10/+7/+4/0/−4/−7/−10; pop-ups Stay +5 / Help +10 / Leave −15; Riley's canon pick gets +1.5.

## Part 1 — Stub scenes in `2d696ed`

| Scene | Node | Where stubbed | Canon text available | Status |
|---|---|---|---|---|
| 8 | lily_romcom | `content.ts` `lily_romcom` (title as dialogue) + phone invite `lily_romcom_invite` (title as message) | Act I v4.2b scene 8; PROSE L343–361 | VERBATIM CANON + ADAPTED wheel lines |
| 13 | lily_visit | `content.ts` `lily_visit` + invite | Act I v4.2b scene 13; PROSE L514–541 | VERBATIM CANON + ADAPTED wheel lines |
| 18 | lily_lockout | `content.ts` `lily_lockout` + invite | Act I v4.2b scene 18; PROSE L673–706 | VERBATIM CANON + ADAPTED wheel lines |
| 19 | lily_inside | `content.ts` `lily_inside` + invite | Act I v4.2b scene 19; no prose anchor (beats L112–116) | APPROVED ADAPTED (user, Nov 15, 2026) |
| 26 | lily_sink | `content.ts` `lily_sink` + invite | Act I v4.2b scene 26; PROSE L949–988 | VERBATIM CANON + ADAPTED wheel lines |
| 66 | lily_bench | `content.ts` `lily_bench` (title as dialogue; wheel stub feeding `lily_chocolate`) | Act II v1.1b scene 66 + loc keys `LOC_S066_*` (52); PROSE L2818–2911 | VERBATIM CANON + ADAPTED wheel/refuse/opener lines |
| 15 | jess_5k | `content.ts` `jess_5k` + invite | Act I v4.2b scene 15; PROSE L568–580 | VERBATIM CANON + ADAPTED wheel lines |
| 21 | jess_hills | `content.ts` `jess_hills` + invite | Act I v4.2b scene 21; PROSE L730–742 | VERBATIM CANON + ADAPTED wheel lines |
| 25 | jess_bootcamp | `content.ts` `jess_bootcamp` + invite | Act I v4.2b scene 25; PROSE L889–946 | VERBATIM CANON + ADAPTED wheel lines |
| 36 | jess_hill | `content.ts` `jess_hill` + invite | Act I v4.2b scene 36; PROSE L1438–1507 | VERBATIM CANON + ADAPTED wheel lines |
| 60 | jess_door | `content.ts` `jess_door` + invite | Act II v1.1b scene 60 + loc keys `LOC_S060_*` (29); PROSE L2638–2680 | VERBATIM CANON + ADAPTED wheel lines |
| 22 | sarah_protest | `content.ts` `sarah_protest` + invite | Act I v4.2b scene 22; PROSE L766–811 | VERBATIM CANON + ADAPTED wheel lines |
| 27 | sarah_reform | `content.ts` `sarah_reform` + invite | Act I v4.2b scene 27; PROSE L991–1024 | VERBATIM CANON + ADAPTED wheel lines |
| 64 | sarah_flyers | `content.ts` `sarah_flyers` + invite | Act II v1.1b scene 64 + loc keys `LOC_S064_*` (26); PROSE L2737–2773 | VERBATIM CANON + ADAPTED wheel lines |
| 67 | olivia_criticism | `content.ts` `olivia_criticism` + invite | Act II v1.1b scene 67 + loc keys `LOC_S067_*` (32); PROSE L2917–2975 | VERBATIM CANON + ADAPTED wheel lines |
| 65 | riley_home | `content.ts` `riley_home` (plays the home invite line only; comment "Confirmed stub") | Act II v1.1b scene 65 + loc keys `LOC_S065_*` (29 incl. 3 turn-away); PROSE L2776–2812 | VERBATIM CANON + ADAPTED wheel lines; task conflict, see note |

Also stub-like, not counted above: the phone invite `amber_lookbook_invite` (scene 50) uses the scene title "Downtown café — Amber's meeting" as its message because pack 04 has no invite text; scene 50 itself plays canon prose.

**Scene 65 conflict.** Story Batch 1 task 4 says to replace the `riley_home` stub with canon prose, the 7-flavor wheel and post-wheel dialogue. Game Master Batch 2 task 79 says to keep the invite-line stub until Gabriel decides. `2d696ed` follows task 79 and its test asserts the stub. The canon pass script is below so it can be wired as soon as Gabriel rules; until then, leave the stub.

**Scene 66 placement.** Canon L142 says the chocolate is a "scene 66 story item, offered once after her first date", so offering the chocolate early is canon. The scene 66 bench conversation and its wheel belong to Act II, after scenes 57/64/65. In `2d696ed`, `talkNode` opens `lily_bench` (scene 66) on the next Lily talk after her first date, before Lily's scenes 8, 13, 18, 19 and 26 (probe: after `lily_date_done`, every day/slot returns `lily_bench`). The Act II script also puts the chocolate offer after PROSE L2866 and before the wheel; the live order is wheel first, then chocolate. Recommendation: keep the early chocolate offer as canon allows, and play the scene 66 conversation/wheel at its Act II position; if the chocolate was already taken or refused, scene 66 plays with no chocolate beat (Act II script rule).

### Scene 8 — Lily's apartment — Rom-com night (Act I)

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 8. Lily's apartment — Rom-com night
> Lily invites Alex over for a quiet movie night. Her clumsiness and carefree attitude make the evening chaotic but strangely relaxing for Alex.

Scripted scene — Act I v4.2b script (local package):

```text
## Scene 8: Lily's apartment — Rom-com night  ·  `act1_s008`
- Skippable; attendance flag: date. Sources: WCD_Scene_List_293.txt row 8; WCD_Story_Beats.txt L46; v2 L89; **WCD_Story_Prose.txt L343-361**.
- Beat: Lily invites Alex over for a quiet movie night. Her clumsiness and carefree attitude make the evening chaotic but strangely relaxing for Alex.
- Status: FOR GAME MASTER REVIEW; handoff: true.
- **Gate**: secondDate for Lily >= 0, read just BEFORE the scene (value LOCKED (user, Oct 18); scene id = Game Master ruling Oct 18 (user may override); GATES_ENFORCED is empty in build). **On fail: SKIP the date** (USER DECISION Nov 15, 2026: a failed second-date gate skips that date.) Route: junction j008: edge GATEFAIL_8 (need lily_affinity < 0) goes straight to j009; ATTEND_8 and SKIP_8 need lily_affinity >= 0. No no-show penalty, no offscreen line, counts as skipped, not a Leave.

**Script**
- *Alex (narration)*: Lily, on the other hand, had no big plans or challenges. She just wanted to hang out and do nothing. One night, she invited me over to watch some rom-com she was obsessed with.  `PROSE L343`
- **Lily**: So, what’s your favorite romantic movie?  `PROSE L346`

**WHEEL: Lily** (v2 L93; canon witty)

| Flavor | Score | Alex says | Source | Her reaction |
|---|---|---|---|---|
| ★ Witty (rec) | +10 | Uh… does Die Hard count? | PROSE L349 | Lily: Totally. It’s a love story, kinda. If you squint. `PROSE L352` |
| Deflect | +7 | Honestly? Whatever you're about to put on. | ADAPTED ⟨ADAPTED⟩ | Lily: Oh, good answer. You're gonna love it. Probably. `ADAPTED` |
| Empathetic | +4 | Tell me yours. I wanna know why you love it. | ADAPTED ⟨ADAPTED⟩ | Lily: Okay, but you can't laugh. ...Okay, you can laugh a little. `ADAPTED` |
| Flirt | +0 | Ask me again after tonight. | ADAPTED ⟨ADAPTED⟩ | Lily: Ha... okay. Smooth. Kinda. `ADAPTED` |
| Sigma | -4 | I don't really do romance movies. | ADAPTED ⟨ADAPTED⟩ | Lily: Oh. Well... this one's good, I promise. `ADAPTED` |
| Direct | -7 | None. And no offense, but maybe clean up before you have people over. | ADAPTED ⟨ADAPTED⟩ | Lily: Oh. Right. Yeah... sorry. `ADAPTED` |
| Aggressive | -10 | Seriously? I came over for this? | ADAPTED ⟨ADAPTED⟩ | Lily: ...You can go if you want. `ADAPTED` |

*After the wheel:*
- *Alex (narration)*: We sat there, half-watching the movie while she absentmindedly picked at a bag of popcorn, spilling it all over the couch. I couldn’t help but smile at how carefree she was—how nothing seemed to bother her. It was refreshing, but also chaotic.  `PROSE L355`
- **Lily**: Oops, sorry. I’ll clean it up later… maybe.  `PROSE L358`
- *Alex (narration)*: Of course, she didn’t.  `PROSE L361`
- ⟦END POP-UP (Stay/Leave)⟧ Stay for the rest of the movie +5; Leave early -15. Dismiss: no change. Canon path: Stay.
- No-show (if skipped): -15 raw with Lily (v2 L99; raw -15, not scaled (endings.data.ts NO_SHOW_SCALED=false)).
```

Scoring tags (v2 scored assignment):

```text
SCENE 008 — Lily's apartment — Rom-com night
Story beat: Lily invites Alex over for a quiet movie night. Her clumsiness and carefree attitude make the evening chaotic but strangely relaxing for Alex.
Dialogue focus: Lily
  Lily — recommended choice: Witty. Reason: use light Witty rather than teasing her failures.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-4; Direct=-7; Deflect=+7; Witty=+10; Aggressive=-10; Empathetic=+4
  Context note: Direct ranks near the bottom if it explicitly targets or shames Lily's failures; honest wording that does not humiliate her can score better. All flavors remain selectable; apply the numeric ranking above.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
  DATE / SCHEDULED-MEETING ATTENDANCE RULE: If this scene is flagged in-game as a date or scheduled personal meeting, showing up has no automatic bonus; choosing not to show up applies −15 affinity with the woman who expected Alex. Do not apply this penalty to work meetings, public events, group scenes, or dream/combat scenes unless the game explicitly flags them as a date.
```

### Scene 13 — Lily's apartment — Another chaotic visit (Act I)

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 13. Lily's apartment — Another chaotic visit
> Alex returns to Lily's place and finds her struggling with everyday life yet again. Their conversation reinforces how much Lily relies on him for emotional reassurance.

Scripted scene — Act I v4.2b script (local package):

```text
## Scene 13: Lily's apartment — Another chaotic visit  ·  `act1_s013`
- Skippable; attendance flag: —. Sources: WCD_Scene_List_293.txt row 13; WCD_Story_Beats.txt L76; v2 L135; **WCD_Story_Prose.txt L514-541**.
- Beat: Alex returns to Lily's place and finds her struggling with everyday life yet again. Their conversation reinforces how much Lily relies on him for emotional reassurance.
- Status: FOR GAME MASTER REVIEW; handoff: true.

**Script**
- *Alex (narration)*: Lily’s chaos continued to be… well, chaotic. She invited me over again for what was supposed to be a chill night in, but things never stayed chill with her.  `PROSE L514`
- **Lily**: So, I got fired again.  `PROSE L517`
- **Alex**: Another grocery store?  `PROSE L520`
- **Lily**: Yeah… I kinda forgot to show up for my shift.  `PROSE L523`

**WHEEL: Lily** (v2 L139; canon witty)

| Flavor | Score | Alex says | Source | Her reaction |
|---|---|---|---|---|
| Deflect (rec) | +10 | Hey, their loss. Wanna finish the movie? | ADAPTED ⟨ADAPTED⟩ | Lily: Yes. Please. Movie. `ADAPTED` |
| ★ Witty | +7 | That would do it. | PROSE L526 | (prose continues →) |
| Empathetic | +4 | That sucks. You okay? | ADAPTED ⟨ADAPTED⟩ | Lily: Yeah. I mean, kinda. I'm used to it. `ADAPTED` |
| Flirt | +0 | Good. More time to hang out with me. | ADAPTED ⟨ADAPTED⟩ | Lily: Ha... yeah, I guess there's that. `ADAPTED` |
| Sigma | -4 | Eh. Jobs come and go. | ADAPTED ⟨ADAPTED⟩ | Lily: Easy for you to say. I mean... you know. `ADAPTED` |
| Direct | -7 | Lily, you gotta start setting alarms or something. | ADAPTED ⟨ADAPTED⟩ | Lily: I know. I'm a mess. You don't have to say it. `ADAPTED` |
| Aggressive | -10 | How do you just forget to go to work? | ADAPTED ⟨ADAPTED⟩ | Lily: ...I don't know, okay? I just do. `ADAPTED` |

*After the wheel:*
- *Alex (narration)*: We were halfway through watching some old rom-com when she jumped up and started rummaging through her closet, tossing clothes everywhere.  `PROSE L529`
- **Lily**: I think I left my favorite sweater at the laundromat… four weeks ago.  `PROSE L532`
- **Alex**: Why didn’t you just go back and get it?  `PROSE L535`
- **Lily**: I forgot. It’s probably gone by now.  `PROSE L538`
- *Alex (narration)*: I sighed, but her clumsiness had a certain charm to it. I wasn’t sure if I wanted to fix her life or just keep watching it unravel.  `PROSE L541`
- ⟦END POP-UP (Stay/Leave)⟧ Stay and help her look for the sweater +5; Leave early -15. Dismiss: no change. Canon path: Stay.
```

Scoring tags (v2 scored assignment):

```text
SCENE 013 — Lily's apartment — Another chaotic visit
Story beat: Alex returns to Lily's place and finds her struggling with everyday life yet again. Their conversation reinforces how much Lily relies on him for emotional reassurance.
Dialogue focus: Lily
  Lily — recommended choice: Deflect. Reason: gently redirect self-deprecation and keep the exchange warm.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-4; Direct=-7; Deflect=+10; Witty=+7; Aggressive=-10; Empathetic=+4
  Context note: Direct ranks near the bottom if it explicitly targets or shames Lily's failures; honest wording that does not humiliate her can score better. All flavors remain selectable; apply the numeric ranking above.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 18 — Outside Lily's apartment — Locked out again (Act I)

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 18. Outside Lily's apartment — Locked out again
> Alex finds Lily sitting outside because she has once again locked herself out. He helps her regain access and jokes about his accidental talent for rescuing her.

Scripted scene — Act I v4.2b script (local package):

```text
## Scene 18: Outside Lily's apartment — Locked out again  ·  `act1_s018`
- Skippable; attendance flag: —. Sources: WCD_Scene_List_293.txt row 18; WCD_Story_Beats.txt L106; v2 L172; **WCD_Story_Prose.txt L673-706**.
- Beat: Alex finds Lily sitting outside because she has once again locked herself out. He helps her regain access and jokes about his accidental talent for rescuing her.
- Status: FOR GAME MASTER REVIEW; handoff: true.

**Script**
- *Alex (narration)*: Lily’s texts were always random, and this time was no different.  `PROSE L673`
- **Lily**: I need help with something.  `PROSE L676`
- **Alex**: What now?  `PROSE L679`
- **Lily**: I locked myself out of my apartment again. Can you come over and help?  `PROSE L682`
- *Alex (narration)*: I sighed but agreed. When I got to her place, she was sitting on the steps with a half-eaten donut in one hand and a defeated look on her face.  `PROSE L685`
- **Alex**: Lily, how does this keep happening?  `PROSE L688`
- **Lily**: I dunno. I always forget my keys when I’m in a rush. It’s like my brain just… shuts off.  `PROSE L691`
- ⟦POP-UP (Help/Leave)⟧ Help her get back inside +10; Leave -15. Dismiss: no change. Leave: ADAPTED: Alex leaves; Lily is still locked out (skip table: 'Leave midway = she's still locked out'). The scene ends here and the wheel does not play. Canon path: Help.
- *Alex (narration)*: I managed to help her get back inside, but the more time I spent with Lily, the more I realized her life was a constant state of “just getting by.” It was endearing in a chaotic way.  `PROSE L694`
- **Lily**: Thanks for always saving me. I’d be so lost without you.  `PROSE L697`

**WHEEL: Lily** (v2 L176; canon witty)

| Flavor | Score | Alex says | Source | Her reaction |
|---|---|---|---|---|
| Empathetic (rec) | +10 | You're not lost. You just needed a hand. Happens to everybody. | ADAPTED ⟨ADAPTED⟩ | Lily: ...Yeah? Okay. Thanks, Alex. `ADAPTED` |
| Deflect | +7 | Hey, you're in now. That's what counts. Donut break? | ADAPTED ⟨ADAPTED⟩ | Lily: Donut break. Yes. `ADAPTED` |
| ★ Witty | +4 | You’re lucky I’m a basement-dwelling expert at getting people out of sticky situations. | PROSE L700 | Lily: Yeah, maybe you should be a locksmith. You’re pretty good at it. `PROSE L703` / Alex (narr): I wasn’t sure if she was serious, but the thought of starting a new career as a locksmith actually crossed my mind. It wasn’t the worst idea. `PROSE L706` |
| Flirt | +0 | Saving you is kind of my favorite hobby. | ADAPTED ⟨ADAPTED⟩ | Lily: Ha... don't get too used to it. Okay, maybe a little. `ADAPTED` |
| Sigma | -4 | It's nothing. I was in the area. | ADAPTED ⟨ADAPTED⟩ | Lily: Oh. Okay. Still... thanks. `ADAPTED` |
| Direct | -7 | You really need a spare-key system, Lily. This can't keep happening. | ADAPTED ⟨ADAPTED⟩ | Lily: I know. My brain just... shuts off. Sorry. `ADAPTED` |
| Aggressive | -10 | Next time, call someone else. | ADAPTED ⟨ADAPTED⟩ | Lily: ...Right. Sorry for bothering you. `ADAPTED` |
- Note: Help comes before the wheel because the beat (L106-110) puts the joke after the rescue; Leave ends the scene. The order is kept in v3 per Game Master review (GM may rule; not a user decision; v2 doesn't set it).
```

Scoring tags (v2 scored assignment):

```text
SCENE 018 — Outside Lily's apartment — Locked out again
Story beat: Alex finds Lily sitting outside because she has once again locked herself out. He helps her regain access and jokes about his accidental talent for rescuing her.
Dialogue focus: Lily
  Lily — recommended choice: Empathetic. Reason: reassure without taking away her agency; Direct about her failures ranks poorly in specified scenes.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-4; Direct=-7; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Context note: Direct ranks near the bottom if it explicitly targets or shames Lily's failures; honest wording that does not humiliate her can score better. All flavors remain selectable; apply the numeric ranking above.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 19 — Inside Lily's apartment — After the lockout (Act I)

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 19. Inside Lily's apartment — After the lockout
> Once inside, Alex talks with Lily about her tendency to struggle alone. Their interaction deepens his understanding of how insecure she feels beneath her cheerful exterior.

Scripted scene — Act I v4.2b script (local package):

```text
## Scene 19: Inside Lily's apartment — After the lockout  ·  `act1_s019`
- Skippable; attendance flag: —. Sources: WCD_Scene_List_293.txt row 19; WCD_Story_Beats.txt L112; v2 L183; **NONE (no prose anchor; written from the beats, approved by the user Nov 15, 2026)**.
- Beat: Once inside, Alex talks with Lily about her tendency to struggle alone. Their interaction deepens his understanding of how insecure she feels beneath her cheerful exterior.
- Status: APPROVED by the user (Nov 15, 2026, 12:25 PM CT: "Yeah keep 19"); written from Beats L112-116, all lines ADAPTED; handoff: true.

**Script**
- *Alex (narration)*: Inside, Lily dropped onto the couch, still holding what was left of the donut.  `ADAPTED` ⟨ADAPTED⟩
- **Lily**: I always do this. Something goes wrong and I just sit there and wait it out. Like if I'm quiet enough, it'll fix itself.  `ADAPTED` ⟨ADAPTED⟩
- **Alex**: You could've called me sooner, you know.  `ADAPTED` ⟨ADAPTED⟩
- **Lily**: I didn't want to be a bother. I'm fine! I'm always fine.  `ADAPTED` ⟨ADAPTED⟩

**WHEEL: Lily** (v2 L187; canon empathetic (LC))

| Flavor | Score | Alex says | Source | Her reaction |
|---|---|---|---|---|
| ★ Empathetic (rec) | +10 | You don't always have to be fine with me. You're allowed to need people. | ADAPTED ⟨ADAPTED⟩ | Lily: ...That's kind of a lot to hear. In a good way. I think. `ADAPTED` |
| Deflect | +7 | Fine is overrated. Wanna order food and not be fine together? | ADAPTED ⟨ADAPTED⟩ | Lily: Ha. Yeah. I'd like that. `ADAPTED` |
| Witty | +4 | You're talking to a guy whose whole strategy is waiting it out in a basement. | ADAPTED ⟨ADAPTED⟩ | Lily: Okay, true. We're a team of professionals. `ADAPTED` |
| Flirt | +0 | For the record, I'd come running anytime. | ADAPTED ⟨ADAPTED⟩ | Lily: Oh. Um. Noted. Very noted. `ADAPTED` |
| Direct | -4 | If you keep doing everything alone, it's just gonna keep going wrong. | ADAPTED ⟨ADAPTED⟩ | Lily: Yeah. I know. Thanks for the reminder. `ADAPTED` |
| Sigma | -7 | That's on you, though. I can't be on call forever. | ADAPTED ⟨ADAPTED⟩ | Lily: No, yeah. Of course. I wasn't asking you to. `ADAPTED` |
| Aggressive | -10 | Then stop pretending you're fine. It's exhausting. | ADAPTED ⟨ADAPTED⟩ | Lily: ...Okay. I'll stop talking, then. `ADAPTED` |
- ⟦END POP-UP (Stay/Leave)⟧ Stay and keep her company +5; Leave -15. Dismiss: no change. Canon path: Stay.
- Note: APPROVED by the user (Nov 15, 2026, 12:25 PM CT: "Yeah keep 19"). The prose goes from the lockout (L694-706) straight to Anya (L709), so every line here, including the canon Empathetic pick (true-path doc LC row, v2 baseline), was written from Beats L112-116 and keeps its ADAPTED source tag.
- Note: Only established facts are used: the forgotten keys and the donut (L685). Her 'I'm fine' cover comes from the beat's 'insecure... beneath her cheerful exterior', not from prose.
```

Scoring tags (v2 scored assignment):

```text
SCENE 019 — Inside Lily's apartment — After the lockout
Story beat: Once inside, Alex talks with Lily about her tendency to struggle alone. Their interaction deepens his understanding of how insecure she feels beneath her cheerful exterior.
Dialogue focus: Lily
  Lily — recommended choice: Empathetic. Reason: reassure without taking away her agency; Direct about her failures ranks poorly in specified scenes.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 26 — Lily's apartment — The broken sink (Act I)

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 26. Lily's apartment — The broken sink
> Alex arrives to find Lily's kitchen flooded after she tried unsuccessfully to repair her sink. He patches the problem and reassures Lily that needing help doesn't make her a failure.

Scripted scene — Act I v4.2b script (local package):

```text
## Scene 26: Lily's apartment — The broken sink  ·  `act1_s026`
- Skippable; attendance flag: —. Sources: WCD_Scene_List_293.txt row 26; WCD_Story_Beats.txt L154; v2 L231; **WCD_Story_Prose.txt L949-988**.
- Beat: Alex arrives to find Lily's kitchen flooded after she tried unsuccessfully to repair her sink. He patches the problem and reassures Lily that needing help doesn't make her a failure.
- Status: FOR GAME MASTER REVIEW; handoff: true.

**Script**
- *Alex (narration)*: Later that day, after I somehow survived Jess’s boot camp, I got a text from Lily.  `PROSE L949`
- **Lily**: Can you come over? I think I broke my sink.  `PROSE L952`
- **Alex**: How do you break a sink?  `PROSE L955`
- **Lily**: I don’t know, but water’s everywhere. Please help!  `PROSE L958`
- *Alex (narration)*: I groaned, wondering how Lily managed to constantly find herself in these situations. But I couldn’t say no, so I made my way to her apartment. When I got there, the kitchen was practically flooded, and Lily was frantically trying to mop up water with a towel that was way too small for the job.  `PROSE L961`
- **Alex**: Lily, what happened?  `PROSE L964`
- **Lily**: I was trying to fix a leaky faucet, and… I guess I made it worse.  `PROSE L967`
- **Alex**: Why didn’t you just call a plumber?  `PROSE L970`
- **Lily**: Plumbers are expensive! Besides, I thought I could handle it. Clearly, I was wrong.  `PROSE L973`
- ⟦POP-UP (Help/Leave)⟧ Get down and find the leak +10; Leave -15. Dismiss: no change. Leave: ADAPTED: Alex leaves; Lily calls the landlord (skip-table outcome). The scene ends and the wheel does not play. Canon path: Help.
- *Alex (narration)*: I sighed and got down on my hands and knees, trying to figure out where the leak was coming from. It didn’t take long to see that she’d unscrewed something she shouldn’t have.  `PROSE L976`
- **Alex**: You really don’t have to try and fix everything on your own, you know.  `PROSE L979`
- **Lily**: I know, but I hate asking for help. I feel like such a mess sometimes.  `PROSE L982`

**WHEEL: Lily** (v2 L235; canon empathetic)

| Flavor | Score | Alex says | Source | Her reaction |
|---|---|---|---|---|
| ★ Empathetic (rec) | +10 | We’re all a mess, Lily. Some of us just hide it better than others. | PROSE L985 | Alex (narr): She gave me a soft smile, and for a moment, the chaos of her life didn’t seem so overwhelming. I fixed the leak—or at least patched it enough for her to call a professional later—and we sat on the couch, watching TV while the kitchen dried out. `PROSE L988` |
| Deflect | +7 | Hey, the floor's getting a free wash. Let's get you a bigger towel. | ADAPTED ⟨ADAPTED⟩ | Lily: Ha... okay. Yeah. Bigger towel. `ADAPTED` |
| Witty | +4 | Honestly, flooding a whole kitchen takes talent. | ADAPTED ⟨ADAPTED⟩ | Lily: It's a gift. A wet, terrible gift. `ADAPTED` |
| Flirt | +0 | You're a cute mess, though. | ADAPTED ⟨ADAPTED⟩ | Lily: Oh. Um. Thanks? I'm soaked. `ADAPTED` |
| Sigma | -4 | Asking for help's not a big deal. Just do it. | ADAPTED ⟨ADAPTED⟩ | Lily: Easy for you to say. `ADAPTED` |
| Direct | -7 | You kind of are a mess with this stuff, Lily. Call a pro next time. | ADAPTED ⟨ADAPTED⟩ | Lily: Yeah. I know. Sorry. `ADAPTED` |
| Aggressive | -10 | Then stop trying to do stuff you can't do. | ADAPTED ⟨ADAPTED⟩ | Lily: ...Wow. Okay. `ADAPTED` |

*Non-canon picks rejoin with:*
- *Alex (narration)*: I fixed the leak—or at least patched it enough for her to call a professional later—and we sat on the couch, watching TV while the kitchen dried out.  `PROSE L988 (from "I fixed the leak")`
- Continuity variant ⟨ADAPTED⟩: replaces PROSE L949 if scene 25 was skipped: "Later that day, I got a text from Lily."
- **Branch `s026_rejoin_noncanon`** (PROPOSED (Story Editor)): if `{"wheel_is_canon": false}` (true for deflect, witty, flirt, sigma, direct, aggressive) then play 1 line(s).
- **Branch `s026_continuity_L949`** (PROPOSED (Story Editor); ADAPTED replacement text): if `{"any_scene_skipped": [25]}` then replace PROSE L949 with the ADAPTED text above.
```

Scoring tags (v2 scored assignment):

```text
SCENE 026 — Lily's apartment — The broken sink
Story beat: Alex arrives to find Lily's kitchen flooded after she tried unsuccessfully to repair her sink. He patches the problem and reassures Lily that needing help doesn't make her a failure.
Dialogue focus: Lily
  Lily — recommended choice: Empathetic. Reason: reassure without taking away her agency; Direct about her failures ranks poorly in specified scenes.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-4; Direct=-7; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Context note: Direct ranks near the bottom if it explicitly targets or shames Lily's failures; honest wording that does not humiliate her can score better. All flavors remain selectable; apply the numeric ranking above.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 66 — Coffee-shop bench — Lily finds Alex (Act II)

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 66. Coffee-shop bench — Lily finds Alex
> Alex sits outside a coffee shop feeling defeated when Lily finds him. She comforts him with chocolate and reminds him that simply trying can still matter.

Scripted scene — Act II v1.1b script (repo `docs/story-packs/act2_v1_1b/`):

```text
## Scene 66 — Coffee-shop bench — Lily finds Alex
- Status: MISSING_DRAFT
- Mandatory: False; attend flag: None; prose L2818–L2911; v2 L511
- Beat: Alex sits outside a coffee shop feeling defeated when Lily finds him. She comforts him with chocolate and reminds him that simply trying can still matter.
- **Alex (narration)** (PROSE L2818; `LOC_S066_ALEX_LINE_01`): I was sitting on a bench outside a coffee shop, staring at my phone like it held the answers to all my problems. The truth was, I didn’t even know who to text or what to say. Amber was still mad, Sarah didn’t trust me, and Riley… well, she was just disappointed.
- **Alex** (PROSE L2821; `LOC_S066_ALEX_LINE_02`): I can’t keep this up
- **Alexa** (PROSE L2824; `LOC_S066_ALEXA_LINE_03`): Finally catching on, genius? Took you long enough
- **Alex (narration)** (PROSE L2827; `LOC_S066_ALEX_LINE_04`): I shoved Alexa deeper into my pocket, too drained to argue with her. That’s when I heard someone calling my name.
- **Lily** (PROSE L2830; `LOC_S066_LILY_LINE_05`): Alex? Hey, is that you?
- **Alex (narration)** (PROSE L2833; `LOC_S066_ALEX_LINE_06`): I looked up to see Lily hurrying toward me, her usual slightly disheveled look somehow charming as always. Her long cardigan was slipping off one shoulder, and her grocery bag looked ready to explode.
- **Alex** (PROSE L2836; `LOC_S066_ALEX_LINE_07`): Oh, hey, Lily.
- **Alex (narration)** (PROSE L2839; `LOC_S066_ALEX_LINE_08`): She stopped in front of me, tilting her head as she studied my face.
- **Lily** (PROSE L2842; `LOC_S066_LILY_LINE_09`): You look… kind of awful. Are you okay?
- **Alex (narration)** (PROSE L2845; `LOC_S066_ALEX_LINE_10`): I laughed weakly, shaking my head.
- **Alex** (PROSE L2848; `LOC_S066_ALEX_LINE_11`): Not really. Just having one of those weeks.
- **Alex (narration)** (PROSE L2851; `LOC_S066_ALEX_LINE_12`): Her eyes softened as she plopped down next to me, the groceries forgotten for the moment.
- **Lily** (PROSE L2854; `LOC_S066_LILY_LINE_13`): Want to talk about it? I’m a great listener. Well, kind of. I might zone out if it’s too complicated, but I’ll try!
- **Alex (narration)** (PROSE L2857; `LOC_S066_ALEX_LINE_14`): I couldn’t help but smile at her honesty.
- **Alex** (PROSE L2860; `LOC_S066_ALEX_LINE_15`): It’s just… everything feels like it’s falling apart. I’m trying to help everyone, but I’m screwing up left and right. Amber, Sarah, Riley—they all have these big expectations, and I’m just… me.
- **Alex (narration)** (PROSE L2863; `LOC_S066_ALEX_LINE_16`): Lily frowned, reaching into her bag and pulling out a half-squished chocolate bar. She unwrapped it and broke off a piece, handing it to me.
- **Lily** (PROSE L2866; `LOC_S066_LILY_LINE_17`): Here. Chocolate makes everything better. Well, not everything, but, like, 60% of things.
- **Chocolate** (after L2866 offer, before the wheel; live `lily_chocolate`, flags `lily_chocolate_done` / `lily_chocolate_taken`, labels ['Take the piece', "I'm okay, thanks"]):
  - Accept: User, Oct 25, 2026: accept +5 Lily and restores 25% of max DE (single-use story item); does not clear Shaken.
  - **Alex (narration)** (PROSE L2869; `LOC_S066_ALEX_CHOCACCEPT_01`): I took it, chuckling despite myself.
  - **Alex** (PROSE L2872; `LOC_S066_ALEX_CHOCACCEPT_02`): Thanks, Lily.
  - **Lily** (PROSE L2875; `LOC_S066_LILY_CHOCACCEPT_03`): You’re welcome! And, hey, you’re not just ‘you.’ You’re Alex. You’re smart and kind, and you’re trying. That’s more than a lot of people do.
  - **Alex (narration)** (PROSE L2878; `LOC_S066_ALEX_CHOCACCEPT_04`): Her words warmed my weary soul. I looked down at the chocolate in my hand, unsure how to respond.
  - **Alex (narration)** (PROSE L2905; `LOC_S066_ALEX_CHOCACCEPT_05`): We sat there for a while, sharing the chocolate and talking about nothing in particular. For the first time in what felt like forever, I wasn’t thinking about all the ways I’d messed up.
  - Refuse (ADAPTED): Refuse path is ADAPTED; prose only shows the accept (he takes the chocolate). L2875 'You're welcome!', L2878 'chocolate in my hand', and L2905 'sharing the chocolate' do not play.
  - **Alex** (ADAPTED; `LOC_S066_ALEX_CHOCREFUSE_01`): I appreciate it, but I'm okay.
  - **Lily** (ADAPTED; `LOC_S066_LILY_CHOCREFUSE_02`): Okay. More for me. I'm still sitting here, though.
  - **Lily** (ADAPTED; `LOC_S066_LILY_CHOCREFUSE_03`): And, hey, you're not just 'you.' You're Alex. You're smart and kind, and you're trying. That's more than a lot of people do.
  - **Alex (narration)** (ADAPTED; `LOC_S066_ALEX_CHOCREFUSE_04`): Her words warmed my weary soul. I wasn't sure how to respond.
  - **Alex (narration)** (ADAPTED; `LOC_S066_ALEX_CHOCREFUSE_05`): We sat there for a while, talking about nothing in particular. For the first time in what felt like forever, I wasn't thinking about all the ways I'd messed up.
  - Already used: If lily_chocolate_done is already set (live can offer it in Act I, after lily_date_done), scene 66 plays with no chocolate beat: no offer, no +5/−5, no DE. The rest of the scene (comfort talk and the wheel) still plays.
  - If 66 is skipped: If scene 66 is skipped, there is no later chocolate-by-text and no item, no +5/−5, and no DE (GM ruling, Nov 29, 2026; offered once only, Canon Rulings L142). The skip-table line 'offers chocolate later by text' is superseded. Optional flavor only, no mechanics: see SKIP_FLAVOR[66]. Live lily_chocolate still covers a next-talk offer if the live flag is not yet set and 66 was skipped.
- **Alex** (PROSE L2881; `LOC_S066_ALEX_LINE_18`): It doesn’t feel like enough.
- **Lily** (PROSE L2884; `LOC_S066_LILY_LINE_19`): It’s enough for me.
- **Alex (narration)** (PROSE L2887; `LOC_S066_ALEX_LINE_20`): She said it so simply, like it was the most obvious thing in the world.
- **Alex** (PROSE L2890; `LOC_S066_ALEX_LINE_21`): You don’t have to save the world, you know. Sometimes just showing up is enough. Like right now—you’re here, and you’re talking to me. That’s something.
- **Alex (narration)** (PROSE L2893; `LOC_S066_ALEX_LINE_22`): Her optimism was contagious. For the first time all day, I felt a little lighter.
- **Alex (narration)** (PROSE L2899; `LOC_S066_ALEX_LINE_23`): She blushed, waving me off.
- **Lily** (PROSE L2902; `LOC_S066_LILY_LINE_24`): Nah, I just like cheering people up. It’s my thing.
- **Alexa** (PROSE L2908; `LOC_S066_ALEXA_LINE_25`): See? Even you can get it right sometimes.
- **Alex (narration)** (PROSE L2911; `LOC_S066_ALEX_LINE_26`): For once, I didn’t mind her commentary.
- **Opener variant** (when 57, 64, or 65 not attended; WRITTEN): Prose L2818 names Amber still mad, Sarah's distrust, and Riley's disappointment. If those scenes were skipped, play this shorter opener instead of the specific blame list.
  - **Alex (narration)** (ADAPTED; `LOC_S066_ALEX_VARIANTOPENER_01`): I was sitting on a bench outside a coffee shop, staring at my phone like it held the answers to all my problems. The truth was, I didn't even know who to text or what to say.
- **Wheel** (lily, v2 rec deflect at L514; canon flirt, conf high, v2 agrees true-path: NO):
  | Flavor | Raw | Canon | v2 rec | Src | Line | Reaction |
  |---|---:|---|---|---|---|---|
  | flirt | +0 | yes |  | PROSE L2896 | You’re kind of amazing, you know that? | narr “She blushed, waving me off.” (PROSE L2899); lily “Nah, I just like cheering people up. It’s my thing.” (PROSE L2902) |
  | sigma | -7 |  |  | ADAPTED | I'll be fine. You don't have to cheerlead. | lily “I'm not cheerleading. I'm telling you the truth.” (ADAPTED) |
  | direct | -4 |  |  | ADAPTED | I still have to fix the mess I made. Sitting here doesn't change that. | lily “You don't have to save the world, you know. Sometimes just showing up is enough.” (ADAPTED) |
  | deflect | +10 |  | yes | ADAPTED | Yeah. Anyway. Thanks for sitting with me. | lily “That's what I'm here for.” (ADAPTED) |
  | witty | +7 |  |  | ADAPTED | If trying were a sport, I'd at least get a participation trophy. | lily “You'd get more than that. You showed up.” (ADAPTED) |
  | aggressive | -10 |  |  | ADAPTED | Easy for you to say. You're not the one failing everyone. | lily “Hey. I didn't come over here to get snapped at. I'm on your side.” (ADAPTED) |
  | empathetic | +4 |  |  | ADAPTED | That... actually helps. Thank you for saying that. | lily “I meant it.” (ADAPTED) |
- Note: Canon flavor (Flirt, L2896) disagrees with v2 recommended Deflect. Chocolate maps onto live lily_chocolate (not new content): offered once, flags lily_chocolate_done / lily_chocolate_taken, labels 'Take the piece' / 'I'm okay, thanks'. If the flag is already set, 66 plays with no chocolate beat. If 66 is skipped, no later chocolate by text (no item, no +5/−5, no DE).
```

Scoring tags (v2 scored assignment):

```text
SCENE 066 — Coffee-shop bench — Lily finds Alex
Story beat: Alex sits outside a coffee shop feeling defeated when Lily finds him. She comforts him with chocolate and reminds him that simply trying can still matter.
Dialogue focus: Lily
  Lily — recommended choice: Deflect. Reason: gently redirect self-deprecation and keep the exchange warm.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+10; Witty=+7; Aggressive=-10; Empathetic=+4
```

### Scene 15 — Jess's training area — Preparing for the 5K (Act I)

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 15. Jess's training area — Preparing for the 5K
> Jess continues pushing Alex through increasingly difficult running exercises. Her refusal to quit begins influencing Alex's own attitude toward effort.

Scripted scene — Act I v4.2b script (local package):

```text
## Scene 15: Jess's training area — Preparing for the 5K  ·  `act1_s015`
- Skippable; attendance flag: promised. Sources: WCD_Scene_List_293.txt row 15; WCD_Story_Beats.txt L88; v2 L152; **WCD_Story_Prose.txt L568-580**.
- Beat: Jess continues pushing Alex through increasingly difficult running exercises. Her refusal to quit begins influencing Alex's own attitude toward effort.
- Status: FOR GAME MASTER REVIEW; handoff: true.
- **Gate**: secondDate for Jess >= 0, read just BEFORE the scene (value LOCKED (user, Oct 18); scene id = Game Master ruling Oct 18 (user may override); GATES_ENFORCED is empty in build). **On fail: SKIP the date** (USER DECISION Nov 15, 2026: a failed second-date gate skips that date.) Route: junction j015: edge GATEFAIL_15 (need jess_affinity < 0) goes straight to j016; ATTEND_15 and SKIP_15 need jess_affinity >= 0. No no-show penalty, no offscreen line, counts as skipped, not a Leave.

**Script**
- *Alex (narration)*: Jess, meanwhile, was more focused on getting me into shape, even though I’d never signed up for that.  `PROSE L568`
- **Jess**: We’re doing a 5K this weekend. You better be ready.  `PROSE L571`

**WHEEL: Jess** (v2 L156; canon witty)

| Flavor | Score | Alex says | Source | Her reaction |
|---|---|---|---|---|
| Direct (rec) | +10 | Okay. Tell me the plan and I'll follow it. | ADAPTED ⟨ADAPTED⟩ | Jess: Laps with me. Every other day. Starting now. `ADAPTED` |
| Sigma | +7 | Fine. I'll be ready. | ADAPTED ⟨ADAPTED⟩ | Jess: Prove it. `ADAPTED` |
| Empathetic | +4 | This race means a lot to you, huh? | ADAPTED ⟨ADAPTED⟩ | Jess: Every race does. Now move. `ADAPTED` |
| Flirt | +0 | I'll run anywhere if you're there. | ADAPTED ⟨ADAPTED⟩ | Jess: Then keep up. `ADAPTED` |
| ★ Witty | -4 | A 5K? I’m not even ready for a 1K. | PROSE L574 | Jess: No excuses, Alex. If I’m not giving up, neither are you. `PROSE L577` |
| Deflect | -7 | This weekend? Let's see how I feel. | ADAPTED ⟨ADAPTED⟩ | Jess: You'll feel ready. Because you'll train. `ADAPTED` |
| Aggressive | -10 | I didn't sign up for this. Stop pushing me. | ADAPTED ⟨ADAPTED⟩ | Jess: Then don't show up. I'm still running. `ADAPTED` |

*After the wheel:*
- *Alex (narration)*: I didn’t have much choice. She had me running laps with her every other day, and I was pretty sure she was trying to end me, but damn, she was relentless and stunning.  `PROSE L580`

*Interlude after scene 15: Unnumbered: Olivia's 'try harder' text (prose L583-598; no beat, no wheel)*
- *Alex (narration)*: And Olivia? She still wasn’t impressed with anything I did.  `PROSE L583`
- **Olivia**: If you’re not making moves to better yourself, what are you even doing?  `PROSE L586`
- **Alex**: I’m… trying?  `PROSE L589`
- **Olivia**: Try harder. I don’t date guys without ambition.  `PROSE L592`
- *Alex (narration)*: I didn’t know what it would take to get on Olivia’s good side, or if it was even worth trying. Every conversation with her felt like I was being evaluated, and I was always coming up short.  `PROSE L595`
- *Alex (narration)*: The more time I spent with these women, the more tangled my life became. But somewhere, in the midst of all the chaos, I started to realize something—I was changing. Little by little, these women were pulling me out of my basement, forcing me to confront the world I’d been avoiding for so long. Whether that was a good thing or not? I wasn’t sure yet.  `PROSE L598`
- Note: Canon pick Witty scores -4 here (v2 L156). That's the canon path as recorded, not an error.
```

Scoring tags (v2 scored assignment):

```text
SCENE 015 — Jess's training area — Preparing for the 5K
Story beat: Jess continues pushing Alex through increasingly difficult running exercises. Her refusal to quit begins influencing Alex's own attitude toward effort.
Dialogue focus: Jess
  Jess — recommended choice: Direct. Reason: be specific, accountable, and action-oriented; Deflect ranks poorly in the listed training scenes.
  Flavor outcome map (all selectable): Flirt=0; Sigma=+7; Direct=+10; Deflect=-7; Witty=-4; Aggressive=-10; Empathetic=+4
  Context note: Deflect ranks poorly in this training scene; direct accountability is better than dodging the work. All flavors remain selectable; apply the numeric ranking above.
```

### Scene 21 — Hill-training area — Jess's hill sprints (Act I)

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 21. Hill-training area — Jess's hill sprints
> Jess makes Alex run hills. Although he hates the workout, he recognizes that her determination is slowly forcing him to become more active.

Scripted scene — Act I v4.2b script (local package):

```text
## Scene 21: Hill-training area — Jess's hill sprints  ·  `act1_s021`
- Skippable; attendance flag: promised. Sources: WCD_Scene_List_293.txt row 21; WCD_Story_Beats.txt L124; v2 L200; **WCD_Story_Prose.txt L730-742**.
- Beat: Jess makes Alex run hills. Although he hates the workout, he recognizes that her determination is slowly forcing him to become more active.
- Status: FOR GAME MASTER REVIEW; handoff: true.

**Script**
- *Alex (narration)*: Jess, predictably, kept pushing me with her fitness routines.  `PROSE L730`
- **Jess**: We’re doing hill sprints today. Get ready.  `PROSE L733`

**WHEEL: Jess** (v2 L204; canon direct (LC))

| Flavor | Score | Alex says | Source | Her reaction |
|---|---|---|---|---|
| ★ Direct (rec) | +10 | Okay. How many, and how fast? | ADAPTED ⟨ADAPTED⟩ | Jess: All of them. As fast as you've got. Go. `ADAPTED` |
| Sigma | +7 | Bring it. I'll keep up. | ADAPTED ⟨ADAPTED⟩ | Jess: We'll see about that. `ADAPTED` |
| Aggressive | +4 | Fine. I'm beating at least one of these hills today. | ADAPTED ⟨ADAPTED⟩ | Jess: That's what I want to hear. `ADAPTED` |
| Empathetic | +0 | You never take a day off, huh? | ADAPTED ⟨ADAPTED⟩ | Jess: Not when I've got something to chase. `ADAPTED` |
| Flirt | -4 | I'd run up a mountain if you were at the top. | ADAPTED ⟨ADAPTED⟩ | Jess: Save the lines. Run. `ADAPTED` |
| Witty | -7 | Hill sprints? I thought we were friends. | ADAPTED ⟨ADAPTED⟩ | Jess: We are. That's why you're running them. `ADAPTED` |
| Deflect | -10 | Hill sprints? Can’t we just... walk up the hill? | PROSE L736 | Jess: Nope. You’ll thank me later. `PROSE L739` |

*After the wheel:*
- *Alex (narration)*: I never thanked her later. In fact, I spent most of the time trying not to die as I stumbled my way up and down the hill. But Jess’s drive was infectious. Even though I hated every minute of it, I could tell she was dragging me, kicking and screaming, toward being a better version of myself.  `PROSE L742`

*Interlude after scene 21: Unnumbered: Olivia's 'career plans' text (prose L745-760; no beat, no wheel)*
- *Alex (narration)*: Olivia’s messages were still all about one thing: money and status.  `PROSE L745`
- **Olivia**: So, what are your career plans? You can't just live in a basement forever, Alex.  `PROSE L748`
- **Alex**: I’m working on it, okay?  `PROSE L751`
- **Olivia**: You should be working on it. I don’t date guys without a future.  `PROSE L754`
- *Alex (narration)*: She made it clear—again—that I needed to step up if I wanted to stay on her radar. But I wasn’t even sure if that’s what I wanted anymore. Olivia’s world felt so far removed from my reality, and I wasn’t sure I could ever fit into it.  `PROSE L757`
- *Alex (narration)*: By now, I felt like I was being pulled in seven different directions. Each woman had their own vibe, their own needs, and their own way of challenging me. And as chaotic as it was, I couldn’t deny it—each one of them was changing me in ways I hadn’t expected.  `PROSE L760`
- Note: The canon pick is Direct (LC v2 baseline), but the prose has no Direct line, so the canon option text is ADAPTED. Alex's real prose line (L736) is the Deflect option (-10), and Jess's L739 is its reply.
```

Scoring tags (v2 scored assignment):

```text
SCENE 021 — Hill-training area — Jess's hill sprints
Story beat: Jess makes Alex run hills. Although he hates the workout, he recognizes that her determination is slowly forcing him to become more active.
Dialogue focus: Jess
  Jess — recommended choice: Direct. Reason: be specific, accountable, and action-oriented; Deflect ranks poorly in the listed training scenes.
  Flavor outcome map (all selectable): Flirt=-4; Sigma=+7; Direct=+10; Deflect=-10; Witty=-7; Aggressive=+4; Empathetic=0
  Context note: Deflect ranks poorly in this training scene; direct accountability is better than dodging the work. All flavors remain selectable; apply the numeric ranking above.
```

### Scene 25 — Park — Jess's military-style boot camp (Act I)

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 25. Park — Jess's military-style boot camp
> Alex joins Jess at an intense boot camp. He nearly collapses from exhaustion, but Jess encourages him to keep going.

Scripted scene — Act I v4.2b script (local package):

```text
## Scene 25: Park — Jess's military-style boot camp  ·  `act1_s025`
- Skippable; attendance flag: promised. Sources: WCD_Scene_List_293.txt row 25; WCD_Story_Beats.txt L148; v2 L224; **WCD_Story_Prose.txt L889-946**.
- Beat: Alex joins Jess at an intense boot camp. He nearly collapses from exhaustion, but Jess encourages him to keep going.
- Status: FOR GAME MASTER REVIEW; handoff: true.

**Script**
- *Alex (narration)*: At this point, I was starting to think I’d made a huge mistake signing up for that dating app. I mean, seven women? Each one of them pulling me into different worlds? It was like trying to juggle chainsaws, and I didn’t even know how to juggle.  `PROSE L889`
- *Alex (narration)*: Just when I thought I’d have a breather, Jess hit me up with her usual intensity. This time, it was about a fitness boot camp she wanted me to join.  `PROSE L892`
- **Jess**: There’s a military-style boot camp this weekend. You’re coming.  `PROSE L895`
- **Alex**: Do I look like I’m built for boot camp?  `PROSE L898`
- **Jess**: You’re not yet, but you will be. It’s time to get serious, Alex.  `PROSE L901`
- **Alex**: I don’t know if I’m ready for all that...  `PROSE L904`
- **Jess**: You weren’t ready for the 5K either, but you survived.  `PROSE L907`
- *Alex (narration)*: I barely survived, but arguing with Jess was like trying to stop a train. Reluctantly, I agreed to meet her early Saturday morning at some park where this so-called “boot camp” was happening. When I showed up, she was already warming up, looking like she’d been ready for this her whole life.  `PROSE L910`
- **Jess**: C’mon, let’s do this. No backing out now.  `PROSE L913`
- **Alex**: I haven’t even had coffee yet.  `PROSE L916`
- **Jess**: You won’t need it. This workout will wake you right up.  `PROSE L919`
- *Alex (narration)*: She wasn’t lying. The instructor had us doing push-ups, burpees, and sprints before I even had time to regret my life choices. Jess, of course, was killing it, barely breaking a sweat while I struggled to keep up.  `PROSE L922`
- **Instructor**: You call that a push-up? Get lower, man!  `PROSE L925`

**WHEEL: Jess** (v2 L228; canon witty)

| Flavor | Score | Alex says | Source | Her reaction |
|---|---|---|---|---|
| Direct (rec) | +10 | Lower. Got it. Again. | ADAPTED ⟨ADAPTED⟩ | Jess: That's it! Keep going! `ADAPTED` |
| ★ Witty | +7 | I’m trying... to stay alive. | PROSE L928 | Jess: Focus, Alex. You’re doing great! `PROSE L931` / Alex (narr): I wasn’t doing great, but the look Jess gave me—like she actually believed in me—made me push harder. By the end, I was flat on my back, staring at the sky, wondering if I’d ever be able to walk again. But Jess? She was grinning. `PROSE L934` |
| Aggressive | +4 | Fine! Lower! Watch me! | ADAPTED ⟨ADAPTED⟩ | Jess: Yes! Use that! `ADAPTED` |
| Empathetic | +0 | (to Jess) How are you not even sweating? | ADAPTED ⟨ADAPTED⟩ | Jess: Years of this. Eyes front. `ADAPTED` |
| Flirt | -4 | Jess, if I die, tell everyone I looked good doing it. | ADAPTED ⟨ADAPTED⟩ | Jess: Less talking. More push-ups. `ADAPTED` |
| Sigma | -7 | I'm pacing myself. I'm good. | ADAPTED ⟨ADAPTED⟩ | Jess: You're not pacing, you're quitting slowly. Move. `ADAPTED` |
| Deflect | -10 | I think I pulled something. I'll sit this round out. | ADAPTED ⟨ADAPTED⟩ | Jess: No, you didn't. Get up. `ADAPTED` |

*Non-canon picks rejoin with:*
- *Alex (narration)*: By the end, I was flat on my back, staring at the sky, wondering if I’d ever be able to walk again. But Jess? She was grinning.  `PROSE L934 (from "By the end,")`

*After the wheel:*
- **Jess**: See? Told you you’d make it.  `PROSE L937`
- **Alex**: Barely.  `PROSE L940`
- **Jess**: Next time, you’ll be even stronger.  `PROSE L943`
- *Alex (narration)*: The thing about Jess was that she never let up. She had this unshakable belief that I could be better, even when I didn’t see it in myself. I wasn’t sure if it was motivating or just terrifying, but somehow, she kept dragging me along, making me want to try.  `PROSE L946`
- Continuity variant ⟨ADAPTED⟩: replaces PROSE L907 if scene 15 was skipped: "Nobody's ready the first time. You show up anyway."
- **Branch `s025_rejoin_noncanon`** (PROPOSED (Story Editor)): if `{"wheel_is_canon": false}` (true for direct, aggressive, empathetic, flirt, sigma, deflect) then play 1 line(s).
- **Branch `s025_continuity_L907`** (PROPOSED (Story Editor); ADAPTED replacement text): if `{"any_scene_skipped": [15]}` then replace PROSE L907 with the ADAPTED text above.
- Note: Jess's L907 ('You weren't ready for the 5K either, but you survived.') depends on scene 15.
```

Scoring tags (v2 scored assignment):

```text
SCENE 025 — Park — Jess's military-style boot camp
Story beat: Alex joins Jess at an intense boot camp. He nearly collapses from exhaustion, but Jess encourages him to keep going.
Dialogue focus: Jess
  Jess — recommended choice: Direct. Reason: be honest and dependable instead of flirting or joking past the issue.
  Flavor outcome map (all selectable): Flirt=-4; Sigma=-7; Direct=+10; Deflect=-10; Witty=+7; Aggressive=+4; Empathetic=0
  Context note: Deflect ranks poorly in this training scene; direct accountability is better than dodging the work. Witty ranks second because gallows humor while still doing the reps ("I'm trying... to stay alive") earns Jess's encouragement; Sigma's too-cool act fits badly when he is visibly collapsing (rescored Oct 18, 2026, user decision: front-load Jess). All flavors remain selectable; apply the numeric ranking above.
```

### Scene 36 — Park — Jess's hill workout (Act I)

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 36. Park — Jess's hill workout
> Alex runs hills with Jess and finally admits that he doesn't know what he wants from life. Jess tells him that discovering that answer is his responsibility.

Scripted scene — Act I v4.2b script (local package):

```text
## Scene 36: Park — Jess's hill workout  ·  `act1_s036`
- Skippable; attendance flag: promised. Sources: WCD_Scene_List_293.txt row 36; WCD_Story_Beats.txt L214; v2 L319; **WCD_Story_Prose.txt L1438-1507**.
- Beat: Alex runs hills with Jess and finally admits that he doesn't know what he wants from life. Jess tells him that discovering that answer is his responsibility.
- Status: FOR GAME MASTER REVIEW; handoff: true.

**Script**
- *Alex (narration)*: Sure enough, 30 minutes later, she pulled up, looking like she’d been training for a marathon all day.  `PROSE L1438 (from "Sure enough")`
- **Jess**: You ready to push yourself today?  `PROSE L1441`
- **Alex**: Do I have a choice?  `PROSE L1444`
- **Jess**: Nope.  `PROSE L1447`
- *Alex (narration)*: We started with a light jog toward the park, and as soon as we hit the first hill, Jess kicked into gear. I, on the other hand, was already regretting my life choices.  `PROSE L1450`
- **Jess**: Come on, Alex, don’t tell me that helicopter ride wiped you out.  `PROSE L1453 (edited excerpt: comma before tag changed to period)` ⟨EDITED EXCERPT⟩
- **Alex**: You have no idea. Riley’s wild, but at least there wasn’t this much running.  `PROSE L1456`
- **Jess**: Good thing I’m here to balance it out. You’ve got to stay disciplined if you want to improve.  `PROSE L1459`
- *Alex (narration)*: Discipline. That was Jess’s whole thing. Every time we ran together, it was the same message: push harder, focus, don’t quit. It wasn’t that I didn’t appreciate it—it was just exhausting trying to keep up with someone who seemed like they were on a mission to outwork the entire world.  `PROSE L1462`
- *Alex (narration)*: After about 40 minutes of intense running, we finally took a break. I collapsed onto the grass, breathing heavily, while Jess stretched beside me, barely breaking a sweat.  `PROSE L1465`
- **Jess**: You’re getting better, you know.  `PROSE L1468`

**WHEEL: Jess** (v2 L323; canon witty)

| Flavor | Score | Alex says | Source | Her reaction |
|---|---|---|---|---|
| Direct (rec) | +10 | Honestly? I don't even know what I'm working toward. | ADAPTED ⟨ADAPTED⟩ | Jess: Then that's the first thing to figure out. Keep breathing. `ADAPTED` |
| Empathetic | +7 | Thanks. You make it feel possible. | ADAPTED ⟨ADAPTED⟩ | Jess: It is possible. That's the point. `ADAPTED` |
| ★ Witty | +4 | I’m dying, Jess. | PROSE L1471 | Jess: Nah, you’re just feeling the burn. That means it’s working. `PROSE L1474` |
| Aggressive | +0 | Better? Then push me harder. | ADAPTED ⟨ADAPTED⟩ | Jess: Careful what you ask for. `ADAPTED` |
| Sigma | -4 | Yeah, I know. | ADAPTED ⟨ADAPTED⟩ | Jess: Don't get cocky. You're not there yet. `ADAPTED` |
| Flirt | -7 | You're just saying that so I'll keep looking at you. | ADAPTED ⟨ADAPTED⟩ | Jess: I'm saying it because it's true. Focus. `ADAPTED` |
| Deflect | -10 | Can we be done for today? | ADAPTED ⟨ADAPTED⟩ | Jess: No. Not yet. `ADAPTED` |

*After the wheel:*
- *Alex (narration)*: She had a way of pushing me without making me feel like a total failure, which was probably why I kept showing up, even though I had no real fitness goals.  `PROSE L1477`
- **Jess**: So, what’s up with you? You’ve been looking distracted lately.  `PROSE L1480`
- **Alex**: Yeah, I’ve just got a lot going on. Sarah’s got me working on a speech, Riley’s dragging me into her vlogs, Amber’s got her investor meetings—  `PROSE L1483`
- *Alex (narration)*: Jess raised an eyebrow.  `PROSE L1486`
- **Jess**: You need to stop letting everyone else pull you in different directions. Focus on what you want. You’ve got potential, Alex, but you’re spreading yourself too thin.  `PROSE L1489`
- *Alex (narration)*: I couldn’t believe I was hearing this from Jess, too. First Riley, now her? The universe must’ve been trying to tell me something.  `PROSE L1492`
- **Alex**: That’s the problem. I don’t even know what I want.  `PROSE L1495`
- **Jess**: Then figure it out. But don’t wait around for someone else to give you a direction. You’ve got to take control of your life, man.  `PROSE L1498`
- *Alex (narration)*: She stood up, extending a hand to pull me to my feet. I took it, though my legs were still shaky from the workout.  `PROSE L1501`
- **Jess**: You’re stronger than you think, Alex. You’ve just got to stop doubting yourself.  `PROSE L1504`
- *Alex (narration)*: I nodded, though I wasn’t sure if I believed it yet. Jess, in her straightforward way, always made things sound so simple. Work hard, stay disciplined, and everything would fall into place. But life wasn’t that straightforward. Not with seven women pulling me in different directions.  `PROSE L1507`
- Note: The beat's admission ('I don't even know what I want', L1495) is a fixed line on every path, so every pick still delivers the beat. The scored wheel sits on L1468, where the canon Witty L1471 lands.
```

Scoring tags (v2 scored assignment):

```text
SCENE 036 — Park — Jess's hill workout
Story beat: Alex runs hills with Jess and finally admits that he doesn't know what he wants from life. Jess tells him that discovering that answer is his responsibility.
Dialogue focus: Jess
  Jess — recommended choice: Direct. Reason: Alex is admitting he doesn't know what he wants; honest, accountable ownership lands best with Jess, and being open about it is the next best thing.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=-4; Direct=+10; Deflect=-10; Witty=+4; Aggressive=0; Empathetic=+7
  Context note: This is a vulnerable, accountable beat, not a push-through-the-pain moment, so Aggressive is neutral. Deflect ranks worst because dodging the admission is exactly what Jess calls out. Witty ranks third: Jess opens with teasing ("helicopter ride wiped you out") and Alex's "I'm dying, Jess" keeps him running, while Sigma's detachment undercuts the admission (rescored Oct 18, 2026, user decision: front-load Jess). All flavors remain selectable; apply the numeric ranking above.
```

### Scene 60 — Upstairs/front door — Jess arrives (Act II)

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 60. Upstairs/front door — Jess arrives
> Jess unexpectedly arrives at Alex's house because he failed to respond to her messages. She confronts him about repeatedly overcommitting himself.

Scripted scene — Act II v1.1b script (repo `docs/story-packs/act2_v1_1b/`):

```text
## Scene 60 — Upstairs/front door — Jess arrives
- Status: MISSING_DRAFT
- Mandatory: False; attend flag: None; prose L2638–L2680; v2 L471
- Beat: Jess unexpectedly arrives at Alex's house because he failed to respond to her messages. She confronts him about repeatedly overcommitting himself.
- **Alex (narration)** (PROSE L2638; `LOC_S060_ALEX_LINE_01`): Reluctantly, I dragged myself upstairs to answer it. When I opened the door, Jess stood there, arms crossed, her gym bag slung over her shoulder.
- **Jess** (PROSE L2641; `LOC_S060_JESS_LINE_02`): Hey. You didn’t answer my text, so I figured I’d swing by. Got a minute?
- **Alex (narration)** (PROSE L2644; `LOC_S060_ALEX_LINE_03`): I blinked, scrambling to remember her message.
- **Alex** (PROSE L2647; `LOC_S060_ALEX_LINE_04`): Uh... yeah, sure. What’s up?
- **Alex (narration)** (PROSE L2650; `LOC_S060_ALEX_LINE_05`): Jess stepped inside, her expression a mix of concern and irritation.
- **Jess** (PROSE L2653; `LOC_S060_JESS_LINE_06`): You okay? You’ve been all over the place lately. First you say you’ll help me with my training plan, and then you disappear. What’s going on?
- **Alex (narration)** (PROSE L2656; `LOC_S060_ALEX_LINE_07`): Her bluntness hit harder than I expected.
- **Alex** (PROSE L2659; `LOC_S060_ALEX_LINE_08`): I’m... fine. Just a lot on my plate right now.
- **Jess** (PROSE L2662; `LOC_S060_JESS_LINE_09`): You don’t look fine. And honestly, Alex, if you can’t handle it, just say so. I’d rather know than keep getting half-efforts.
- **Alex (narration)** (PROSE L2665; `LOC_S060_ALEX_LINE_10`): Her words stung because they were true. I opened my mouth to defend myself, but nothing came out.
- **Jess** (PROSE L2668; `LOC_S060_JESS_LINE_11`): Look, I get it. Life’s messy. But you can’t keep overcommitting and then flaking out. It’s not fair—to you or anyone else.
- **Alex (narration)** (PROSE L2671; `LOC_S060_ALEX_LINE_12`): I felt the weight of her gaze, the disappointment in her tone.
- **Alex (narration)** (PROSE L2677; `LOC_S060_ALEX_LINE_13`): She sighed, leaning against the wall.
- **Jess** (PROSE L2680; `LOC_S060_JESS_LINE_14`): Apologies are nice, but actions are better. If you need help figuring things out, say something. Otherwise, stop trying to be a hero.
- **Wheel** (jess, v2 rec direct at L474; canon empathetic, conf high, v2 agrees true-path: NO):
  | Flavor | Raw | Canon | v2 rec | Src | Line | Reaction |
  |---|---:|---|---|---|---|---|
  | flirt | -7 |  |  | ADAPTED | You came all the way over. That's... kind of nice. | jess “I came over because you disappeared, Alex. Not as a visit.” (ADAPTED) |
  | sigma | +7 |  |  | ADAPTED | I hear you. I'll cut back. | jess “Good. Don't make me come back here to hear a speech.” (ADAPTED) |
  | direct | +10 |  | yes | ADAPTED | You're right. I overcommitted, and I disappeared. I should have said something. | jess “Then say it next time, before you flake. Actions are better.” (ADAPTED) |
  | deflect | +4 |  |  | ADAPTED | I didn't flake. I've just been swamped. | jess “That's the same thing from where I'm standing.” (ADAPTED) |
  | witty | -10 |  |  | ADAPTED | If I had a coach like you on retainer, I wouldn't be this behind. | jess “Don't joke this off. I'm serious.” (ADAPTED) |
  | aggressive | +0 |  |  | ADAPTED | I didn't ask you to check up on me. | jess “Then don't promise things you won't do.” (ADAPTED) |
  | empathetic | -4 | yes |  | PROSE L2674 | I’m sorry, Jess. I didn’t mean to let you down. | narr “She sighed, leaning against the wall.” (PROSE L2677); jess “Apologies are nice, but actions are better. If you need help figuring things out, say something. Otherwise, stop trying to be a hero.” (PROSE L2680) |
- Note: Canon flavor (Empathetic, L2674) disagrees with v2 recommended Direct.
```

Scoring tags (v2 scored assignment):

```text
SCENE 060 — Upstairs/front door — Jess arrives
Story beat: Jess unexpectedly arrives at Alex's house because he failed to respond to her messages. She confronts him about repeatedly overcommitting himself.
Dialogue focus: Jess
  Jess — recommended choice: Direct. Reason: be honest and dependable instead of flirting or joking past the issue.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=+10; Deflect=+4; Witty=-10; Aggressive=0; Empathetic=-4
```

### Scene 22 — City Hall — Sarah's protest (Act I)

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 22. City Hall — Sarah's protest
> Alex joins Sarah at a downtown police-reform protest. Sarah takes charge of the crowd while Alex struggles to keep up with her political energy.

Scripted scene — Act I v4.2b script (local package):

```text
## Scene 22: City Hall — Sarah's protest  ·  `act1_s022`
- Skippable; attendance flag: promised. Sources: WCD_Scene_List_293.txt row 22; WCD_Story_Beats.txt L130; v2 L207; **WCD_Story_Prose.txt L766-811**.
- Beat: Alex joins Sarah at a downtown police-reform protest. Sarah takes charge of the crowd while Alex struggles to keep up with her political energy.
- Status: FOR GAME MASTER REVIEW; handoff: true.
- **Gate**: secondDate for Sarah >= 0, read just BEFORE the scene (value LOCKED (user, Oct 18); scene id = Game Master ruling Oct 18 (user may override); GATES_ENFORCED is empty in build). **On fail: SKIP the date** (USER DECISION Nov 15, 2026: a failed second-date gate skips that date.) Route: junction j022: edge GATEFAIL_22 (need sarah_affinity < 0) goes straight to j023; ATTEND_22 and SKIP_22 need sarah_affinity >= 0. No no-show penalty, no offscreen line, counts as skipped, not a Leave.

**Script**
- *Alex (narration)*: As if my life wasn't complicated enough, Sarah started to pull me into her world of law, politics, and community activism. Sarah was intense—like a force of nature that couldn’t be stopped. She was also laser-focused on making change, which, honestly, was a bit intimidating.  `PROSE L766`
- *Alex (narration)*: Sarah didn’t waste any time. She sent me a message in the middle of the night, something about a last-minute rally she needed help with.  `PROSE L769`
- **Sarah**: Alex, I need you tomorrow. We’re organizing a protest downtown for police reform.  `PROSE L772`
- **Alex**: Uh, what time is it? I just woke up...  `PROSE L775`
- **Sarah**: No excuses. Meet me at City Hall at 8 a.m. sharp. Bring coffee.  `PROSE L778`
- *Alex (narration)*: I couldn’t argue with Sarah. She didn’t really give me room to, and before I knew it, I was in the middle of a protest, holding a sign and trying to act like I knew what I was doing. Sarah, of course, was in her element—leading chants, speaking to the crowd, and firing up everyone around her.  `PROSE L781`
- **Sarah**: This is what we fight for, Alex. Real change. Not just words, but action!  `PROSE L784`
- **Alex**: Yeah, yeah, real change.  `PROSE L787 (edited excerpt: comma before tag changed to period)` ⟨EDITED EXCERPT⟩
- **Sarah**: You look confused. Don’t you believe in anything?  `PROSE L790`

**WHEEL: Sarah** (v2 L211; canon direct (LC))

| Flavor | Score | Alex says | Source | Her reaction |
|---|---|---|---|---|
| ★ Direct (rec) | +10 | I do. I'm just new at this. Tell me where I'm most useful. | ADAPTED ⟨ADAPTED⟩ | Sarah: Then stop hiding at the back. Stand with me. `ADAPTED` |
| Empathetic | +7 | I believe in you. And watching you up there, I'm starting to get why this matters. | ADAPTED ⟨ADAPTED⟩ | Sarah: It matters because people get hurt when nobody shows up. `ADAPTED` |
| Sigma | +4 | I believe in things. I just figure them out my own way. | ADAPTED ⟨ADAPTED⟩ | Sarah: Figure faster. We need people now. `ADAPTED` |
| Deflect | +0 | I mean, sure. I just… don’t usually get involved in politics. | PROSE L793 | Sarah: Well, you should. What are you doing with your life if you’re not trying to make it better for others? `PROSE L796` |
| Flirt | -4 | Right now I believe in you. Does that count? | ADAPTED ⟨ADAPTED⟩ | Sarah: Not today, Alex. Hold the sign. `ADAPTED` |
| Witty | -7 | I believe in brunch after protests. | ADAPTED ⟨ADAPTED⟩ | Sarah: This isn't a joke to the people here. `ADAPTED` |
| Aggressive | -10 | Don't lecture me. I came, didn't I? | ADAPTED ⟨ADAPTED⟩ | Sarah: Showing up is the floor, not the ceiling. `ADAPTED` |

*After the wheel:*
- *Alex (narration)*: Her intensity was like a bulldozer, pushing through every one of my excuses. By the end of the rally, I was exhausted—mentally, emotionally, and physically—but Sarah? She was still going strong, like she was running on pure drugs.  `PROSE L799`
- **Sarah**: You did good today. But we’re just getting started.  `PROSE L802`
- **Alex**: Started? I think I need a nap.  `PROSE L805`
- **Sarah**: No time for naps. The fight’s just beginning.  `PROSE L808`
- *Alex (narration)*: There was something about Sarah that made me want to try harder, even if her expectations felt overwhelming. She was like a constant reminder that I needed to get my act together, and not just for myself—but for everyone around me.  `PROSE L811`
- Note: The canon pick is Direct (LC v2 baseline) with no prose line, so the canon text is ADAPTED. Alex's real reply (L793) is the Deflect option (0), and Sarah's L796 is its reply.
```

Scoring tags (v2 scored assignment):

```text
SCENE 022 — City Hall — Sarah's protest
Story beat: Alex joins Sarah at a downtown police-reform protest. Sarah takes charge of the crowd while Alex struggles to keep up with her political energy.
Dialogue focus: Sarah
  Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
  Flavor outcome map (all selectable): Flirt=-4; Sigma=+4; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=+7
```

### Scene 27 — Police station — Sarah's reform meeting (Act I)

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 27. Police station — Sarah's reform meeting
> Alex accompanies Sarah to a tense police-reform meeting. He watches her confront officials and becomes increasingly impressed by her willingness to fight for her principles.

Scripted scene — Act I v4.2b script (local package):

```text
## Scene 27: Police station — Sarah's reform meeting  ·  `act1_s027`
- Skippable; attendance flag: promised. Sources: WCD_Scene_List_293.txt row 27; WCD_Story_Beats.txt L160; v2 L242; **WCD_Story_Prose.txt L991-1024**.
- Beat: Alex accompanies Sarah to a tense police-reform meeting. He watches her confront officials and becomes increasingly impressed by her willingness to fight for her principles.
- Status: FOR GAME MASTER REVIEW; handoff: true.

**Script**
- *Alex (narration)*: Just when I thought I might have a quiet night, Sarah called. Of course, she had another emergency.  `PROSE L991`
- **Sarah**: Alex, I need you down at the station. They’re having a meeting about police reform, and I need backup.  `PROSE L994`

**WHEEL: Sarah** (v2 L246; canon direct)

| Flavor | Score | Alex says | Source | Her reaction |
|---|---|---|---|---|
| ★ Direct (rec) | +10 | Sarah, I just spent the day at a boot camp and then fixed a flood. Can’t this wait? | PROSE L997 | Sarah: No, it can’t wait. This is important. `PROSE L1000` |
| Aggressive | +7 | They're stalling you again? Fine. Let's go make them listen. | ADAPTED ⟨ADAPTED⟩ | Sarah: That's exactly what I need. Hurry. `ADAPTED` |
| Empathetic | +4 | You sound stressed. I'm on my way. | ADAPTED ⟨ADAPTED⟩ | Sarah: I'm not stressed. I'm focused. But thank you. `ADAPTED` |
| Sigma | +0 | I'll come. On my own time, though. | ADAPTED ⟨ADAPTED⟩ | Sarah: Your own time is now, Alex. `ADAPTED` |
| Deflect | -4 | Can we talk about it tomorrow? | ADAPTED ⟨ADAPTED⟩ | Sarah: No. Tonight. `ADAPTED` |
| Flirt | -7 | Backup, huh? You just miss me. | ADAPTED ⟨ADAPTED⟩ | Sarah: This is not the time. `ADAPTED` |
| Witty | -10 | Police reform at night? Is there a dress code? | ADAPTED ⟨ADAPTED⟩ | Sarah: I don't have time for jokes, Alex. Are you coming? `ADAPTED` |

*After the wheel:*
- *Alex (narration)*: With a deep sigh, I dragged myself out of Lily’s apartment and headed to the station. Sarah was waiting outside, pacing like a woman on a mission.  `PROSE L1003`
- **Alex**: What exactly am I supposed to do here?  `PROSE L1006`
- **Sarah**: Just stand with me. I need people in my corner, and you’re one of them.  `PROSE L1009`
- ⟦POP-UP (Help/Leave)⟧ Stand with her in the meeting +10; Leave -15. Dismiss: no change. Leave: ADAPTED: Alex walks out before the meeting; Sarah faces it without backup (skip table: 'I asked for one thing.'). Canon path: Help.
- *Alex (narration)*: The meeting was tense. Sarah was passionate—she always was—but watching her argue with city officials and fight for reform was something else. She had this fire inside her that made it impossible to look away.  `PROSE L1012`
- **Alex**: You really don’t stop, do you?  `PROSE L1015`
- **Sarah**: Not when there’s work to be done.  `PROSE L1018`
- *Alex (narration)*: I couldn’t help but admire her. Sarah was tough, unrelenting, and completely committed to her cause. Even though I was exhausted, I couldn’t say no to someone who cared so deeply about making the world a better place.  `PROSE L1021`
- *Alex (narration)*: By the end of the night, I collapsed in bed, my phone buzzing with notifications from all seven women. I was being pulled in a million directions, but for the first time in a long time, I felt like I was actually living. Sure, I was exhausted, confused, and constantly overwhelmed, but maybe that was part of the process. Maybe this was what I needed to finally break out of my parents' basement and figure out who I really was.  `PROSE L1024`
- Continuity variant ⟨ADAPTED⟩: replaces PROSE L997 if scene 25 or 26 was skipped (canon line names the boot camp and the flood): "Sarah, I'm wiped. Can't this wait?"
- Continuity variant ⟨ADAPTED⟩: replaces PROSE L1003 if scene 26 was skipped (prose: 'out of Lily's apartment'): "With a deep sigh, I dragged myself up and headed to the station. Sarah was waiting outside, pacing like a woman on a mission."
- **Branch `s027_continuity_L997`** (PROPOSED (Story Editor); ADAPTED replacement text): if `{"any_scene_skipped": [25, 26]}` then replace PROSE L997 with the ADAPTED text above.
- **Branch `s027_continuity_L1003`** (PROPOSED (Story Editor); ADAPTED replacement text): if `{"any_scene_skipped": [26]}` then replace PROSE L1003 with the ADAPTED text above.
- Note: Canon pick Direct = L997. Its reply (L1000) also works after Deflect, but each option has its own reaction.
```

Scoring tags (v2 scored assignment):

```text
SCENE 027 — Police station — Sarah's reform meeting
Story beat: Alex accompanies Sarah to a tense police-reform meeting. He watches her confront officials and becomes increasingly impressed by her willingness to fight for her principles.
Dialogue focus: Sarah
  Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=0; Direct=+10; Deflect=-4; Witty=-10; Aggressive=+7; Empathetic=+4

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 64 — Sarah's campaign office — Unfinished flyers (Act II)

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 64. Sarah's campaign office — Unfinished flyers
> Alex admits that he failed to complete Sarah's campaign materials. Sarah's disappointment reinforces the growing realization that he has taken on too much.

Scripted scene — Act II v1.1b script (repo `docs/story-packs/act2_v1_1b/`):

```text
## Scene 64 — Sarah's campaign office — Unfinished flyers
- Status: MISSING_DRAFT
- Mandatory: False; attend flag: promised; prose L2737–L2773; v2 L492
- Beat: Alex admits that he failed to complete Sarah's campaign materials. Sarah's disappointment reinforces the growing realization that he has taken on too much.
- **Alex (narration)** (PROSE L2737; `LOC_S064_ALEX_LINE_01`): The first thing on my list was meeting Sarah at the campaign office. She’d texted me last night, reminding me to bring the updated flyers. I hadn’t touched them.
- **Alex (narration)** (PROSE L2740; `LOC_S064_ALEX_LINE_02`): When I walked in, Sarah was already at her desk, typing furiously on her laptop. She glanced up, her eyes narrowing when she saw me.
- **Sarah** (PROSE L2743; `LOC_S064_SARAH_LINE_03`): Please tell me you have the flyers.
- **Alex (narration)** (PROSE L2746; `LOC_S064_ALEX_LINE_04`): I hesitated, and her expression darkened.
- **Sarah** (PROSE L2749; `LOC_S064_SARAH_LINE_05`): Alex.
- **Alex** (PROSE L2752; `LOC_S064_ALEX_LINE_06`): I’m sorry, I didn’t finish them. Things have been... complicated.
- **Alex (narration)** (PROSE L2755; `LOC_S064_ALEX_LINE_07`): She leaned back in her chair, crossing her arms.
- **Sarah** (PROSE L2758; `LOC_S064_SARAH_LINE_08`): Complicated? Alex, this is important. I trusted you with this because I thought you could handle it.
- **Sarah** (PROSE L2764; `LOC_S064_SARAH_LINE_09`): No. I don’t have time for empty promises. If you can’t keep up, just say so. I need people I can rely on.
- **Alex (narration)** (PROSE L2767; `LOC_S064_ALEX_LINE_10`): Her disappointment hit like a train.
- **Alex** (PROSE L2770; `LOC_S064_ALEX_LINE_11`): I’m sorry, Sarah. I’ll do better.
- **Alex (narration)** (PROSE L2773; `LOC_S064_ALEX_LINE_12`): She didn’t respond, turning back to her laptop. I left the office feeling like a failure all over again.
- **Wheel** (sarah, v2 rec direct at L495; canon direct, conf high, v2 agrees true-path: yes):
  | Flavor | Raw | Canon | v2 rec | Src | Line | Reaction |
  |---|---:|---|---|---|---|---|
  | flirt | -4 |  |  | ADAPTED | You look good when you're this focused. I'll fix the flyers. | sarah “Don't. This is the campaign, not a compliment.” (ADAPTED) |
  | sigma | +4 |  |  | ADAPTED | I'll get them done. No excuses. | sarah “I don't have time for empty promises.” (ADAPTED) |
  | direct | +10 | yes | yes | PROSE L2761 | I know, I screwed up. I’ll fix it— | sarah “No. I don’t have time for empty promises. If you can’t keep up, just say so. I need people I can rely on.” (PROSE L2764) |
  | deflect | +0 |  |  | ADAPTED | Things came up. I'll have them soon. | sarah “I trusted you with this because I thought you could handle it.” (ADAPTED) |
  | witty | -7 |  |  | ADAPTED | The flyers and I are in a complicated relationship. | sarah “Alex. This is important.” (ADAPTED) |
  | aggressive | -10 |  |  | ADAPTED | It's just flyers, Sarah. It isn't the end of the campaign. | sarah “If you can't keep up, just say so. I need people I can rely on.” (ADAPTED) |
  | empathetic | +7 |  |  | ADAPTED | I know I let you down. You deserved better than an unfinished stack. | sarah “I need people I can rely on, Alex. Not apologies.” (ADAPTED) |
```

Scoring tags (v2 scored assignment):

```text
SCENE 064 — Sarah's campaign office — Unfinished flyers
Story beat: Alex admits that he failed to complete Sarah's campaign materials. Sarah's disappointment reinforces the growing realization that he has taken on too much.
Dialogue focus: Sarah
  Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
  Flavor outcome map (all selectable): Flirt=-4; Sigma=+4; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=+7
```

### Scene 67 — Alex's bedroom — Olivia's criticism (Act II)

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 67. Alex's bedroom — Olivia's criticism
> Olivia calls Alex and harshly criticizes his lack of direction. Her comments reinforce the same insecurity everyone else has been pointing toward.

Scripted scene — Act II v1.1b script (repo `docs/story-packs/act2_v1_1b/`):

```text
## Scene 67 — Alex's bedroom — Olivia's criticism
- Status: MISSING_DRAFT
- Mandatory: False; attend flag: None; prose L2917–L2975; v2 L517
- Beat: Olivia calls Alex and harshly criticizes his lack of direction. Her comments reinforce the same insecurity everyone else has been pointing toward.
- **Alex (narration)** (PROSE L2917; `LOC_S067_ALEX_LINE_01`): I was laying on my bed, staring at the ceiling, hoping for some peace when my phone buzzed. The name Olivia flashed on the screen. I sighed, already bracing myself.
- **Alex** (PROSE L2920; `LOC_S067_ALEX_LINE_02`): Hey, Olivia. What’s up?
- **Olivia** (PROSE L2923; `LOC_S067_OLIVIA_LINE_03`): Alex. We need to talk.
- **Alex (narration)** (PROSE L2926; `LOC_S067_ALEX_LINE_04`): Her tone was sharp, almost cutting.
- **Alex** (PROSE L2929; `LOC_S067_ALEX_LINE_05`): Okay… about what?
- **Olivia** (PROSE L2932; `LOC_S067_OLIVIA_LINE_06`): About how you’re flailing. You can’t seem to hold it together for more than five seconds. Do you even have a plan? Or are you just winging it like always?
- **Alex (narration)** (PROSE L2935; `LOC_S067_ALEX_LINE_07`): I gritted my teeth, already regretting answering the call.
- **Alex** (PROSE L2938; `LOC_S067_ALEX_LINE_08`): Look, I know I’m not perfect, okay? I’m trying.
- **Olivia** (PROSE L2941; `LOC_S067_OLIVIA_LINE_09`): Trying isn’t enough, Alex. You think Amber, Sarah, Jess, or Riley are going to wait around while you figure out how to grow up? They have real goals, real lives. Meanwhile, you’re still living in your parents’ basement.
- **Alex (narration)** (PROSE L2944; `LOC_S067_ALEX_LINE_10`): That one stung, but I didn’t let it show.
- **Alex** (PROSE L2951; `LOC_S067_ALEX_LINE_11`): Thanks for the pep talk, Olivia. Anything else you wanted to say?
- **Olivia** (PROSE L2954; `LOC_S067_OLIVIA_LINE_12`): Yes, actually. You can’t keep pretending to be something you’re not. People are going to see right through you. Maybe it’s time to admit that you’re not cut out for all this.
- **Alex (narration)** (PROSE L2957; `LOC_S067_ALEX_LINE_13`): I clenched the phone tighter, fighting the urge to snap back.
- **Alex (narration)** (PROSE L2963; `LOC_S067_ALEX_LINE_14`): I ended the call before she could say more, tossing the phone onto the bed. My chest was tight, her words replaying in my head.
- **Alexa** (PROSE L2966; `LOC_S067_ALEXA_LINE_15`): Yikes. She really doesn’t hold back, huh?
- **Alex** (PROSE L2969; `LOC_S067_ALEX_LINE_16`): Not now, Alexa.
- **Alexa** (PROSE L2972; `LOC_S067_ALEXA_LINE_17`): Fine, fine. Don’t listen to me. Just keep spiraling until you pass out.
- **Alex (narration)** (PROSE L2975; `LOC_S067_ALEX_LINE_18`): I ignored her, rolling over and closing my eyes. It didn’t take long for sleep to take me.
- **Wheel** (olivia, v2 rec empathetic at L520; canon deflect, conf high, v2 agrees true-path: NO):
  | Flavor | Raw | Canon | v2 rec | Src | Line | Reaction |
  |---|---:|---|---|---|---|---|
  | flirt | -4 |  |  | ADAPTED | I missed this. The honesty, I mean. | olivia “This isn't a bit, Alex. Get a plan.” (ADAPTED) |
  | sigma | -7 |  |  | ADAPTED | I'm not going to justify my life to you tonight. | olivia “Then don't be surprised when people stop waiting.” (ADAPTED) |
  | direct | +7 |  |  | ADAPTED | I do have a direction. It's just slower than you want. | olivia “Then say it. Because from here, it still looks like you're winging it.” (ADAPTED) |
  | deflect | +4 | yes |  | PROSE L2960 | I appreciate your honesty. Goodnight, Olivia. | narr “I ended the call before she could say more, tossing the phone onto the bed. My chest was tight, her words replaying in my head.” (PROSE L2963) |
  | witty | +0 |  |  | ADAPTED | I'll add 'grow up' to the list, right under 'move out.' | olivia “Don't joke this off. I'm serious.” (ADAPTED) |
  | aggressive | -10 |  |  | ADAPTED | You don't get to talk to me like that. | olivia “Someone has to. Goodnight, Alex.” (ADAPTED) |
  | empathetic | +10 |  | yes | ADAPTED | I hear you. I know I don't have it together yet. I'm working on it. | olivia “Working on it isn't a plan, Alex. People are going to see right through you.” (ADAPTED) |
- Note: Canon flavor (Deflect, L2960) disagrees with v2 recommended Empathetic. This is a phone call, not a date; no no-show rule.
```

Scoring tags (v2 scored assignment):

```text
SCENE 067 — Alex's bedroom — Olivia's criticism
Story beat: Olivia calls Alex and harshly criticizes his lack of direction. Her comments reinforce the same insecurity everyone else has been pointing toward.
Dialogue focus: Olivia
  Olivia — recommended choice: Empathetic. Reason: she is criticizing him out of her own pressure; hearing her out without groveling scores best, and honest Direct about his own plans is second.
  Flavor outcome map (all selectable): Flirt=-4; Sigma=-7; Direct=+7; Deflect=+4; Witty=0; Aggressive=-10; Empathetic=+10
  Context note: Empathetic +10, Direct +7 (about his direction, not money; a money-focused line should be authored as Sigma, −7), Deflect +4, Witty 0, Flirt −4, Sigma −7, Aggressive −10. All flavors remain selectable; apply the numeric ranking above.
```

### Scene 65 — Riley's place — The unfinished video (Act II)

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 65. Riley's place — The unfinished video
> Riley confronts Alex about failing to watch her latest video. She tells him that burning himself out isn't helping anyone.

Scripted scene — Act II v1.1b script (repo `docs/story-packs/act2_v1_1b/`):

```text
## Scene 65 — Riley's place — The unfinished video
- Status: MISSING_DRAFT
- Mandatory: False; attend flag: date; prose L2776–L2812; v2 L498
- Beat: Riley confronts Alex about failing to watch her latest video. She tells him that burning himself out isn't helping anyone.
- **Alex (narration)** (PROSE L2776; `LOC_S065_ALEX_LINE_01`): By the time I got to Riley’s, I was running on fumes. She met me at the door, a bright smile on her face.
- **Riley** (PROSE L2779; `LOC_S065_RILEY_LINE_02`): Hey! Did you watch the video yet?
- **Alex** (PROSE L2782; `LOC_S065_ALEX_LINE_03`): Not yet. I’ve been—
- **Riley** (PROSE L2785; `LOC_S065_RILEY_LINE_04`): Alex, come on! I asked you days ago. This is important to me.
- **Alex (narration)** (PROSE L2788; `LOC_S065_ALEX_LINE_05`): Her tone wasn’t angry, just disappointed. Somehow, that was worse.
- **Riley** (PROSE L2794; `LOC_S065_RILEY_LINE_06`): You keep saying that, but you’re always too busy. Are you sure you even want to be involved in this?
- **Alex (narration)** (PROSE L2797; `LOC_S065_ALEX_LINE_07`): Her words cut through me.
- **Alex** (PROSE L2800; `LOC_S065_ALEX_LINE_08`): I do. I just... I’m trying to balance everything, and it’s not going great.
- **Riley** (PROSE L2803; `LOC_S065_RILEY_LINE_09`): Then maybe stop trying to do it all. You’re no good to anyone if you’re burnt out.
- **Alex (narration)** (PROSE L2806; `LOC_S065_ALEX_LINE_10`): I nodded, even though I didn’t know how to let go.
- **Alexa** (PROSE L2809; `LOC_S065_ALEXA_LINE_11`): Told you so.
- **Alex (narration)** (PROSE L2812; `LOC_S065_ALEX_LINE_12`): I ignored her, but deep down, I knew she was right. Something had to change, or I was going to crash—hard.
- **Wheel** (riley, v2 rec empathetic at L501; canon empathetic, conf high, v2 agrees true-path: yes):
  | Flavor | Raw | Canon | v2 rec | Src | Line | Reaction |
  |---|---:|---|---|---|---|---|
  | flirt | -4 |  |  | ADAPTED | I wanted to watch it with you. | riley “Then you should have shown up when I asked.” (ADAPTED) |
  | sigma | +0 |  |  | ADAPTED | I'll watch it. Then you'll have notes. | riley “You keep saying that, but you're always too busy.” (ADAPTED) |
  | direct | +7 |  |  | ADAPTED | You're right. I should have watched it when you asked. | riley “Then maybe stop trying to do it all. You're no good to anyone if you're burnt out.” (ADAPTED) |
  | deflect | -10 |  |  | ADAPTED | I've been busy. It's just a video. | riley “Wow. Okay. Guess I'm not worth ten minutes.” (ADAPTED) |
  | witty | +4 |  |  | ADAPTED | I was holding out for the director's cut. | riley “Alex, come on. This is important to me.” (ADAPTED) |
  | aggressive | -7 |  |  | ADAPTED | Riley, I can't drop everything every time you post something. | riley “Are you sure you even want to be involved in this?” (ADAPTED) |
  | empathetic | +10 | yes | yes | PROSE L2791 | I’m sorry, Riley. I’ll watch it tonight, I promise. | riley “You keep saying that, but you’re always too busy. Are you sure you even want to be involved in this?” (PROSE L2794) |
- **Pop-up** (end, target riley; canon path: Help (one choice)): stay “Stay a while” (+5), help “Watch the video with her now” (+10), leave “Leave” (-15). Dismiss: no change (v2 audit D).
- **No-show**: -15 raw if this date is missed. raw -15, not scaled (endings.data.ts NO_SHOW_SCALED=false); only when skip-table attend is date
- **Gate**: home for Riley >= 20 (later_gates v4.3 (home >= +20, user-locked Oct 18, 2026); turn-away text reused. User, Nov 22, 2026: below the gate she turns Alex away, that phase is skipped as if it happened, and the story continues. The route is not shut.). On fail: v4.3 turn-away at the same location: 0 affinity, no no-show, no retry (user, Nov 22, 2026). The gated phase is skipped as if it happened, and the story continues. The route is not shut. GATES_ENFORCED.home must include riley once 65 ships, in the same later-gates release.. Turn-away lines (reused): Riley: “Not tonight, Alex. You'd just pretend you watched it.” (`LOC_S065_RILEY_TURNAWAY_01`) / Riley: “I'm editing. Alone. That's how it works now.” (`LOC_S065_RILEY_TURNAWAY_02`) / Alex: “The door stayed half-open long enough to make the point. Then it closed.” (`LOC_S065_ALEX_TURNAWAY_03`)
```

Scoring tags (v2 scored assignment):

```text
SCENE 065 — Riley's place — The unfinished video
Story beat: Riley confronts Alex about failing to watch her latest video. She tells him that burning himself out isn't helping anyone.
Dialogue focus: Riley
  Riley — recommended choice: Empathetic. Reason: Riley drops the performance here to seriously confront Alex about burning out; meeting her genuine concern honestly lands best.
  Flavor outcome map (all selectable): Flirt=-4; Sigma=0; Direct=+7; Deflect=-10; Witty=+4; Aggressive=-7; Empathetic=+10
  Context note: This is one of Riley's moments of genuine vulnerability, so Empathetic rises. Light Witty still softens the moment, but Flirt and dodging read as not listening.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
  DATE / SCHEDULED-MEETING ATTENDANCE RULE: If this scene is flagged in-game as a date or scheduled personal meeting, showing up has no automatic bonus; choosing not to show up applies −15 affinity with the woman who expected Alex. Do not apply this penalty to work meetings, public events, group scenes, or dream/combat scenes unless the game explicitly flags them as a date.
```
## Part 2 — Story Batch 1 tasks 81–100 (Acts IX–X, Alexa choice, 25 endings)

Task map (Story Batch 1 numbering): 81 Alexa choice 253–255 · 82 REFUSE_RULE · 83 Act X 256–285 · 84 scene 286 Olivia variant · 85 finale 287–293 · 86–88 Good/Neutral/Bad ×7 · 89 TRUE · 90 Loser/Sigma/Loner · 91 epilogue & credits flow · 92 Journal EndingsPanel · 93 `endings-25` tests · 94 route-coverage QA · 95 timeline-293 · 96 conversation-log-293 · 97 story-loc lint · 98–100 regression/scope/acceptance.

Note: Muse's "61–80" in commit `2d696ed` is Game Master Batch 2 numbering (`docs/tasks/batch2.md` tasks 61–80: combat UI 61–67, sims 68–69, TODO list 70, story wiring 71–80). Story Batch 1 tasks 61–80 (Act IX opener, dream realms, Act IX Death) are not in `2d696ed`.

### Scene 217 — Alex's home — Riley's outing arrives (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 216. Alex's home — Riley's outing arrives
> The women arrive together to take Alex out and help him forget his troubles.

Note: L8545 is Lily's group-chat invite the day before; L8551-8557 is the arrival.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
8545: Lily: “How about we go out tomorrow? A group night to help you unwind. You need it.”
8551: The next morning, I heard the rumble of a car engine outside. I peeked through my basement window to see Sarah’s car parked at the curb. Riley, Amber, Lily, Anya, Sarah, and Jess were all there, waiting for me.
8554: “Alex!” Riley called, leaning out the car window. “Come on! Don’t make us drag you out!”
8557: I sighed, a small smile tugging at my lips despite myself. Grabbing my jacket, I headed upstairs and out the door.
```

Scoring tags (v2 scored assignment):

```text
SCENE 217 — Alex's home — Riley's outing arrives
Story beat: The women arrive together to take Alex out and help him forget his troubles.
Dialogue focus: Riley
  Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
```

### Scene 218 — Sarah's SUV — Leaving home (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 217. Sarah's SUV — Leaving home
> Alex joins Riley, Amber, Lily, Anya, Sarah, and Jess in Sarah's SUV.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
8560: Amber smirked as I approached. “Took you long enough.”
8563: Jess nudged her. “Cut him some slack, Amber.”
8566: Sarah gestured to the car. “Get in. We’ve got a day planned to take your mind off everything.”
8569: “Seriously?” I asked, raising an eyebrow.
8572: Anya grinned. “You’re not getting out of it. Just go with it, Alex.”
8575: Lily opened the car door for me. “You need this. Trust us.”
8578: I hesitated for a moment, then slid into the car. As Sarah drove off, the tension in my chest began to ease. They made it hard to feel alone.
```

Scoring tags (v2 scored assignment):

```text
SCENE 218 — Sarah's SUV — Leaving home
Story beat: Alex joins Riley, Amber, Lily, Anya, Sarah, and Jess in Sarah's SUV.
Dialogue focus: Sarah
  Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
  Flavor outcome map (all selectable): Flirt=-4; Sigma=+4; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=+7
```

### Scene 219 — Arcade — Group outing (Act IX) — SUMMARY ONLY

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 218. Arcade — Group outing
> The group spends time at an arcade, allowing Alex to relax and enjoy their company.

Note: The prose covers the arcade in one recap sentence inside L8581 ("From Riley crushing everyone in the arcade..."). No arcade dialogue exists.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
8581: The outing had been going perfectly. For the first time in what felt like forever, I wasn’t drowning in stress. The laughter, the banter, and the energy the ladies brought were enough to momentarily push away the weight of everything else. From Riley crushing everyone in the arcade, to Amber joking about bowling being beneath her, to Jess turning everything into a competition, the night felt like a gift.
```

Scoring tags (v2 scored assignment):

```text
SCENE 219 — Arcade — Group outing
Story beat: The group spends time at an arcade, allowing Alex to relax and enjoy their company.
Dialogue focus: Riley, Amber, Lily, Anya, Jess, Sarah (group response)
  Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
  Amber — recommended choice: Direct. Reason: give concrete, honest feedback on her business; avoid Flirt in investor scenes.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+7; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
  Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Context note: Empathetic is required after scene 136. Boundary is a separate extra (+5) and is recommended in the post-overdose route; it should affirm safety and agency rather than take control. All flavors remain selectable; apply the numeric ranking above.
  Anya — recommended choice: Deflect. Reason: keep the tone easy and nonjudgmental.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+10; Witty=+7; Aggressive=-10; Empathetic=+4
  Jess — recommended choice: Sigma. Reason: show calm confidence and respect her discipline.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=+10; Direct=+7; Deflect=+4; Witty=-10; Aggressive=0; Empathetic=-4
  Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
  Flavor outcome map (all selectable): Flirt=-4; Sigma=+4; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=+7
  Group guidance: do not force one tone onto all seven women. Use each woman's separate outcome map; in crisis scenes prioritize safety, consent, evidence, and truthful accountability over flirtation.
```

### Scene 220 — Bowling alley — Competition (Act IX) — SUMMARY ONLY

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 219. Bowling alley — Competition
> The women compete while teasing each other, giving Alex one of the happiest group moments in the story.

Note: Same recap sentence L8581 ("Amber joking about bowling being beneath her, to Jess turning everything into a competition"). No bowling dialogue exists.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
8581: The outing had been going perfectly. For the first time in what felt like forever, I wasn’t drowning in stress. The laughter, the banter, and the energy the ladies brought were enough to momentarily push away the weight of everything else. From Riley crushing everyone in the arcade, to Amber joking about bowling being beneath her, to Jess turning everything into a competition, the night felt like a gift.
```

Scoring tags (v2 scored assignment):

```text
SCENE 220 — Bowling alley — Competition
Story beat: The women compete while teasing each other, giving Alex one of the happiest group moments in the story.
Dialogue focus: Riley, Amber, Lily, Anya, Jess, Sarah (group response)
  Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
  Amber — recommended choice: Sigma. Reason: be steady and self-possessed rather than treating her as a project.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+10; Direct=+7; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
  Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Context note: Empathetic is required after scene 136. Boundary is a separate extra (+5) and is recommended in the post-overdose route; it should affirm safety and agency rather than take control. All flavors remain selectable; apply the numeric ranking above.
  Anya — recommended choice: Deflect. Reason: keep the tone easy and nonjudgmental.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+10; Witty=+7; Aggressive=-10; Empathetic=+4
  Jess — recommended choice: Sigma. Reason: show calm confidence and respect her discipline.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=+10; Direct=+7; Deflect=+4; Witty=-10; Aggressive=0; Empathetic=-4
  Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
  Flavor outcome map (all selectable): Flirt=-4; Sigma=+4; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=+7
  Group guidance: do not force one tone onto all seven women. Use each woman's separate outcome map; in crisis scenes prioritize safety, consent, evidence, and truthful accountability over flirtation.
```

### Scene 221 — Diner — Anya's bizarre milkshake (Act IX) — SUMMARY ONLY

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 220. Diner — Anya's bizarre milkshake
> The group ends their outing at a diner, where Anya introduces everyone to an unusual milkshake combination.

Note: One recap sentence, L8584: the diner and Anya's milkshake. No diner dialogue exists. Tie to the Diner-Mall v3 `north-7` diner (WCD-2774) is a location link only.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
8584: We had just left the last stop, a cozy diner where Anya had introduced us to some bizarre milkshake combination that, against all odds, tasted amazing. Everyone was chatting and joking as Sarah drove us back, her SUV packed to the brim with energy and warmth.
```

Scoring tags (v2 scored assignment):

```text
SCENE 221 — Diner — Anya's bizarre milkshake
Story beat: The group ends their outing at a diner, where Anya introduces everyone to an unusual milkshake combination.
Dialogue focus: Riley, Amber, Lily, Anya, Jess, Sarah (group response)
  Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
  Amber — recommended choice: Sigma. Reason: be steady and self-possessed rather than treating her as a project.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+10; Direct=+7; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
  Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Context note: Empathetic is required after scene 136. Boundary is a separate extra (+5) and is recommended in the post-overdose route; it should affirm safety and agency rather than take control. All flavors remain selectable; apply the numeric ranking above.
  Anya — recommended choice: Witty. Reason: meet her free-spirited, creative style without mocking her ambitions.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+10; Aggressive=-10; Empathetic=+4
  Jess — recommended choice: Sigma. Reason: show calm confidence and respect her discipline.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=+10; Direct=+7; Deflect=+4; Witty=-10; Aggressive=0; Empathetic=-4
  Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
  Flavor outcome map (all selectable): Flirt=-4; Sigma=+4; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=+7
  Group guidance: do not force one tone onto all seven women. Use each woman's separate outcome map; in crisis scenes prioritize safety, consent, evidence, and truthful accountability over flirtation.
```

### Scene 222 — Sarah's SUV — Driving home (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 221. Sarah's SUV — Driving home
> Everyone is laughing and relaxed as Sarah drives them home.

Note: L8584 drive home; L8587 "And then it happened."

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
8584: We had just left the last stop, a cozy diner where Anya had introduced us to some bizarre milkshake combination that, against all odds, tasted amazing. Everyone was chatting and joking as Sarah drove us back, her SUV packed to the brim with energy and warmth.
8587: And then it happened.
```

Scoring tags (v2 scored assignment):

```text
SCENE 222 — Sarah's SUV — Driving home
Story beat: Everyone is laughing and relaxed as Sarah drives them home.
Dialogue focus: Sarah, Riley, Amber, Lily, Anya, Jess (group response)
  Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
  Flavor outcome map (all selectable): Flirt=-4; Sigma=+4; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=+7
  Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
  Amber — recommended choice: Direct. Reason: be clear and practical, not vague praise.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+7; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
  Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Context note: Empathetic is required after scene 136. Boundary is a separate extra (+5) and is recommended in the post-overdose route; it should affirm safety and agency rather than take control. All flavors remain selectable; apply the numeric ranking above.
  Anya — recommended choice: Deflect. Reason: keep the tone easy and nonjudgmental.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+10; Witty=+7; Aggressive=-10; Empathetic=+4
  Jess — recommended choice: Direct. Reason: be honest and dependable instead of flirting or joking past the issue.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=+10; Deflect=+4; Witty=-10; Aggressive=0; Empathetic=-4
  Group guidance: do not force one tone onto all seven women. Use each woman's separate outcome map; in crisis scenes prioritize safety, consent, evidence, and truthful accountability over flirtation.
```

### Scene 223 — Sarah's SUV — Olivia appears (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 222. Sarah's SUV — Olivia appears
> Olivia's vehicle suddenly approaches aggressively, turning the peaceful ride into a crisis.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
8593: The blinding glare of headlights from a luxury car swerved into view, speeding dangerously close.
8596: “What the hell?” Sarah said, her hands gripping the wheel tighter.
8599: “Who’s driving like that?” Riley asked, leaning forward to peer out.
8602: Amber scoffed. “Some spoiled rich kid, no doubt.”
8605: I glanced out the back window, my heart sinking as I recognized the car. Olivia.
8608: Her dad’s car.
8611: The engine roared louder as the car pulled up alongside us. Olivia’s face was illuminated by the streetlights. Her expression was wild, a terrifying mixture of fear and anger.
8614: “What is she doing?” Lily whispered, gripping my arm.
8617: “She looks... off,” Jess said cautiously, her usual confidence faltering.
```

Scoring tags (v2 scored assignment):

```text
SCENE 223 — Sarah's SUV — Olivia appears
Story beat: Olivia's vehicle suddenly approaches aggressively, turning the peaceful ride into a crisis.
Dialogue focus: Olivia
  Olivia — recommended choice: Empathetic. Reason: center her agency and avoid money/status pressure; outside specified late scenes this is a contextual recommendation, not a canon-confirmed hit.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=-4; Deflect=-7; Witty=-10; Aggressive=+7; Empathetic=+10

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 224 — Roadside — Sarah pulls over (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 223. Roadside — Sarah pulls over
> Sarah stops the SUV after Olivia begins trying to force it off the road.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
8620: I felt a pit form in my stomach. “Pull over, Sarah,” I said quickly.
8623: Sarah frowned. “What? Why—”
8626: “Just do it!” I yelled.
8629: Before Sarah could react, Olivia swerved toward us, trying to force the car off the road. Sarah cursed under her breath, jerking the wheel to avoid the collision.
8632: “Is she trying to kill us?” Anya shouted, panic lacing her voice.
```

Scoring tags (v2 scored assignment):

```text
SCENE 224 — Roadside — Sarah pulls over
Story beat: Sarah stops the SUV after Olivia begins trying to force it off the road.
Dialogue focus: Riley, Amber, Lily, Anya, Jess, Sarah, Olivia (group response)
  Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
  Amber — recommended choice: Direct. Reason: be clear and practical, not vague praise.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+7; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
  Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Context note: Empathetic is required after scene 136. Boundary is a separate extra (+5) and is recommended in the post-overdose route; it should affirm safety and agency rather than take control. All flavors remain selectable; apply the numeric ranking above.
  Anya — recommended choice: Deflect. Reason: keep the tone easy and nonjudgmental.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+10; Witty=+7; Aggressive=-10; Empathetic=+4
  Jess — recommended choice: Direct. Reason: be honest and dependable instead of flirting or joking past the issue.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=+10; Deflect=+4; Witty=-10; Aggressive=0; Empathetic=-4
  Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
  Flavor outcome map (all selectable): Flirt=-4; Sigma=+4; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=+7
  Olivia — recommended choice: Empathetic. Reason: center her agency and avoid money/status pressure; outside specified late scenes this is a contextual recommendation, not a canon-confirmed hit.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
  Group guidance: do not force one tone onto all seven women. Use each woman's separate outcome map; in crisis scenes prioritize safety, consent, evidence, and truthful accountability over flirtation.
Waking-world rule: this roadside crash/confrontation is a story scene, not a health-bar fight.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 225 — Roadside — Alex confronts Olivia's car (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 224. Roadside — Alex confronts Olivia's car
> Alex gets out and realizes Olivia is targeting Lily.

Note: Alex steps out; Olivia's eyes are locked on Lily.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
8635: “Olivia, stop!” I yelled, stepping out the car soon as Sarah pulled over. She didn’t seem to hear me—or care. Her eyes were locked on Lily, who was frozen in the passenger seat.
```

Scoring tags (v2 scored assignment):

```text
SCENE 225 — Roadside — Alex confronts Olivia's car
Story beat: Alex gets out and realizes Olivia is targeting Lily.
Dialogue focus: Riley, Amber, Lily, Anya, Jess, Sarah, Olivia (group response)
  Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=-4; Deflect=-7; Witty=+10; Aggressive=+7; Empathetic=-10
  Amber — recommended choice: Direct. Reason: be clear and practical, not vague praise.
  Flavor outcome map (all selectable): Flirt=0; Sigma=+4; Direct=+10; Deflect=-4; Witty=-10; Aggressive=+7; Empathetic=-7
  Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
  Flavor outcome map (all selectable): Flirt=-4; Sigma=-10; Direct=-7; Deflect=+4; Witty=0; Aggressive=+7; Empathetic=+10
  Context note: Empathetic is required after scene 136. Boundary is a separate extra (+5) and is recommended in the post-overdose route; it should affirm safety and agency rather than take control. All flavors remain selectable; apply the numeric ranking above.
  Anya — recommended choice: Empathetic. Reason: validate her experience and choices; do not reduce her band to a hobby.
  Flavor outcome map (all selectable): Flirt=-4; Sigma=-10; Direct=-7; Deflect=+4; Witty=0; Aggressive=+7; Empathetic=+10
  Jess — recommended choice: Direct. Reason: be honest and dependable instead of flirting or joking past the issue.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=+4; Direct=+10; Deflect=0; Witty=-10; Aggressive=+7; Empathetic=-4
  Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=0; Direct=+10; Deflect=-4; Witty=-10; Aggressive=+7; Empathetic=+4
  Olivia — recommended choice: Empathetic. Reason: center her agency and avoid money/status pressure; outside specified late scenes this is a contextual recommendation, not a canon-confirmed hit.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=-4; Deflect=-7; Witty=-10; Aggressive=+7; Empathetic=+10
  Group guidance: do not force one tone onto all seven women. Use each woman's separate outcome map; in crisis scenes prioritize safety, consent, evidence, and truthful accountability over flirtation.
Waking-world rule: this roadside crash/confrontation is a story scene, not a health-bar fight.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 226 — Roadside — Alex protects Lily (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 225. Roadside — Alex protects Lily
> Alex places himself between Olivia's vehicle and Lily, resulting in him being struck by the car.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
8638: The next moment felt like it stretched into eternity. Olivia’s car veered directly toward us, aiming for Lily’s side. My body moved before I could think.
8641: “Alex, no!” Riley screamed as I tossed a pop can at Olivia's front window to get her attention.
8644: I didn’t have a plan, only instinct. I threw my arms up as I stood between Olivia’s car and Lily's side of Sarah's car. I thought she would stop and talk about what's wrong, but Olivia didn't stop. The car hit my side and Sarah swerved her car out the way in the nick of time.
8647: The impact was like being hit by a freight train. Pain exploded in my body as I flew backward, crashing onto the pavement. My ears rang, the world spinning.
```

Scoring tags (v2 scored assignment):

```text
SCENE 226 — Roadside — Alex protects Lily
Story beat: Alex places himself between Olivia's vehicle and Lily, resulting in him being struck by the car.
Dialogue focus: Riley, Amber, Lily, Anya, Jess, Sarah, Olivia (group response)
  Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=-4; Deflect=-7; Witty=+10; Aggressive=+7; Empathetic=-10
  Amber — recommended choice: Direct. Reason: be clear and practical, not vague praise.
  Flavor outcome map (all selectable): Flirt=0; Sigma=+4; Direct=+10; Deflect=-4; Witty=-10; Aggressive=+7; Empathetic=-7
  Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
  Flavor outcome map (all selectable): Flirt=-4; Sigma=-10; Direct=-7; Deflect=+4; Witty=0; Aggressive=+7; Empathetic=+10
  Context note: Empathetic is required after scene 136. Boundary is a separate extra (+5) and is recommended in the post-overdose route; it should affirm safety and agency rather than take control. All flavors remain selectable; apply the numeric ranking above.
  Anya — recommended choice: Deflect. Reason: keep the tone easy and nonjudgmental.
  Flavor outcome map (all selectable): Flirt=-4; Sigma=-10; Direct=-7; Deflect=+10; Witty=+4; Aggressive=+7; Empathetic=0
  Jess — recommended choice: Direct. Reason: be honest and dependable instead of flirting or joking past the issue.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=+4; Direct=+10; Deflect=0; Witty=-10; Aggressive=+7; Empathetic=-4
  Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=0; Direct=+10; Deflect=-4; Witty=-10; Aggressive=+7; Empathetic=+4
  Olivia — recommended choice: Empathetic. Reason: center her agency and avoid money/status pressure; outside specified late scenes this is a contextual recommendation, not a canon-confirmed hit.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=-4; Deflect=-7; Witty=-10; Aggressive=+7; Empathetic=+10
  Group guidance: do not force one tone onto all seven women. Use each woman's separate outcome map; in crisis scenes prioritize safety, consent, evidence, and truthful accountability over flirtation.
Waking-world rule: this roadside crash/confrontation is a story scene, not a health-bar fight.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 227 — Roadside — Immediate aftermath (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 226. Roadside — Immediate aftermath
> Alex lies injured while the women desperately try to keep him conscious and call for emergency assistance.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
8650: Through the haze, I heard the screech of tires as Olivia’s car stopped a few feet away.
8653: “Olivia...” I croaked, barely able to lift my head.
8656: She sat in the driver’s seat, frozen. Her hands gripped the wheel so tightly her knuckles turned white. Then, as if realizing the weight of what she’d done, she slammed the gas and sped off into the night.
8662: “Alex! Stay with us!”
8665: I could hear their voices, but everything felt distant, like I was underwater. Hands pressed against me, trying to stop the bleeding.
8668: “Call an ambulance!” Sarah’s voice was sharp, commanding, but there was a tremor beneath it.
8671: “Alex, please don’t do this,” Lily whispered, her voice breaking.
8674: I wanted to respond, to reassure them, but the darkness was pulling me under.
```

Scoring tags (v2 scored assignment):

```text
SCENE 227 — Roadside — Immediate aftermath
Story beat: Alex lies injured while the women desperately try to keep him conscious and call for emergency assistance.
Dialogue focus: Riley, Amber, Lily, Anya, Jess, Sarah, Olivia (group response)
  Riley — recommended choice: Witty. Reason: keep Riley's energetic banter without endorsing danger; use Empathetic only where the post-video or crisis rule explicitly supports it.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
  Amber — recommended choice: Direct. Reason: be clear and practical, not vague praise.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+7; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
  Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Context note: Empathetic is required after scene 136. Boundary is a separate extra (+5) and is recommended in the post-overdose route; it should affirm safety and agency rather than take control. All flavors remain selectable; apply the numeric ranking above.
  Anya — recommended choice: Deflect. Reason: keep the tone easy and nonjudgmental.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+10; Witty=+7; Aggressive=-10; Empathetic=+4
  Jess — recommended choice: Direct. Reason: be honest and dependable instead of flirting or joking past the issue.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=+10; Deflect=+4; Witty=-10; Aggressive=0; Empathetic=-4
  Sarah — recommended choice: Empathetic. Reason: recognize the personal cost behind her public resolve.
  Flavor outcome map (all selectable): Flirt=-4; Sigma=+4; Direct=+7; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=+10
  Olivia — recommended choice: Empathetic. Reason: center her agency and avoid money/status pressure; outside specified late scenes this is a contextual recommendation, not a canon-confirmed hit.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
  Group guidance: do not force one tone onto all seven women. Use each woman's separate outcome map; in crisis scenes prioritize safety, consent, evidence, and truthful accountability over flirtation.
Waking-world rule: this roadside crash/confrontation is a story scene, not a health-bar fight.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 228 — Hospital — Alex's first recovery (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 227. Hospital — Alex's first recovery
> Alex wakes in the hospital surrounded by the seven women, who take turns expressing how important he has become to them.

Note: Waking-world hospital scene; no health-bar fight (Canon §1).

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
8680: The next thing I knew, I was in the hospital. I woke briefly to see their faces, each one lined with worry and grief. They took turns sitting by my bedside, holding my hand, whispering words of encouragement.
8683: “I can’t lose you,” Riley said, tears streaming down her face.
8686: “You’re the glue that holds us together,” Amber said softly, her usual bravado gone.
8689: “You’re the only one who believed in me,” Jess admitted, her voice unsteady.
8692: “You saved my life,” Lily whispered, clutching my hand tightly.
8695: “I’m sorry for everything,” Anya said, guilt etched into her features.
8698: “You’re my anchor,” Sarah said simply, her hard exterior mask cracking.
8701: But then the darkness came again, pulling me into unconsciousness. When I opened my eyes, I wasn’t in the hospital anymore.
```

Scoring tags (v2 scored assignment):

```text
SCENE 228 — Hospital — Alex's first recovery
Story beat: Alex wakes in the hospital surrounded by the seven women, who take turns expressing how important he has become to them.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: No standalone seven-flavor choice is established for this beat. Preserve the scene action and avoid inventing a relationship gain/loss. Where a woman is present in a group scene, use the group-response guidance instead.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 229 — Nightmare Realm — Returning after the accident (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 228. Nightmare Realm — Returning after the accident
> Alex loses consciousness again and is transported into the Nightmare Realm.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
8701: But then the darkness came again, pulling me into unconsciousness. When I opened my eyes, I wasn’t in the hospital anymore.
8704: I was back in the nightmare realm.
8710: The air was thick with tension, the massive coliseum looming around me. Alexa’s voice chirped from my pocket, her tone biting and sarcastic as always.
8713: “Well, well. Back so soon? Couldn’t resist the charm of this place, huh?”
8716: I groaned, rubbing my temples. “Not now, Alexa.”
8719: She chuckled. “Oh, you’ll want to pay attention. Things are about to get interesting.”
8722: The coliseum began to shift and morph, the arena taking shape. I braced myself, knowing this wasn't going to be like anything I've ever seen.
```

Scoring tags (v2 scored assignment):

```text
SCENE 229 — Nightmare Realm — Returning after the accident
Story beat: Alex loses consciousness again and is transported into the Nightmare Realm.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: No standalone seven-flavor choice is established for this beat. Preserve the scene action and avoid inventing a relationship gain/loss. Where a woman is present in a group scene, use the group-response guidance instead.
```

### Scene 230 — Graveyard — Death's realm (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 229. Graveyard — Death's realm
> The coliseum transforms into a massive fog-covered graveyard where Death awaits Alex.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
8725: Suddenly, the coliseum was no more. I now stood in a vast graveyard. The blood-red moon hung low in the sky as I stood in the crumbling graveyard, surrounded by dense fog. Tombstones jutted out at odd angles, and the ground beneath my feet felt unsteady, as though it might give way at any moment. The flickering lights of lost souls danced around me, their soft whispers filling the air.
8728: Alexa’s voice, crisp and sarcastic, rang out from my pocket. “Well, Alex, this is it. Death himself. No pressure or anything, but if you screw this up, I’m guessing it’s game over—for real this time.”
8731: “Thanks for the pep talk,” I muttered, gripping the makeshift weapon I’d found earlier—a heavy iron rod that I’d yanked from a rusted gate.
```

Scoring tags (v2 scored assignment):

```text
SCENE 230 — Graveyard — Death's realm
Story beat: The coliseum transforms into a massive fog-covered graveyard where Death awaits Alex.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: Death trial: use the specific phase mechanic (braziers/scythe, barge chains, scales, then Alexa in the heart). These are dream-combat/story choices, not dating dialogue flavors.
```

### Scene 231 — Graveyard — First confrontation with Death (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 230. Graveyard — First confrontation with Death
> Death challenges Alex and declares that he must face the inevitability of death.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
8734: The air grew colder, and a shadow loomed ahead. A massive, skeletal figure emerged from the fog, draped in tattered black robes that billowed as if caught in an invisible wind. Its eyes glowed a haunting green, and it wielded a scythe so large it seemed to split the very air as it moved.
8737: “Mortal,” Death’s voice echoed, low and resonant, rattling my bones. “You dare defy the inevitable?”
8740: “I don’t have much of a choice,” I said, trying to keep my voice steady despite the tremble in my knees.
8743: Death raised its scythe, and the ground quaked beneath me. “Then face oblivion.”
```

Scoring tags (v2 scored assignment):

```text
SCENE 231 — Graveyard — First confrontation with Death
Story beat: Death challenges Alex and declares that he must face the inevitability of death.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: Death trial: use the specific phase mechanic (braziers/scythe, barge chains, scales, then Alexa in the heart). These are dream-combat/story choices, not dating dialogue flavors.
```

### Scene 232 — Graveyard — Spectral wolves (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 231. Graveyard — Spectral wolves
> Alex battles spectral wolves while trying to use the environment to survive.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
8749: The first attack came without warning. Death’s scythe cleaved through the air, sending a shockwave that cracked the earth in its path. I barely managed to dive out of the way, landing hard on the uneven ground.
8752: Spectral wolves emerged from the fog, their glowing eyes locked onto me. They charged, their snarls echoing in the graveyard. I swung the iron rod wildly, managing to knock one aside, but another sank its teeth into my arm.
8755: “Alex! Focus!” Alexa snapped. “You’ve got to use the environment—don’t just swing like a lunatic!”
8758: I glanced around desperately and noticed the crumbling edges of the graveyard. The ground near the abyss looked unstable. Gritting my teeth, I sprinted toward it, the wolves hot on my heels.
8761: “Come on, come on,” I muttered, leading them to the edge. At the last moment, I leaped across a narrow gap. The wolves, unable to stop in time, tumbled into the abyss, their howls fading into the darkness.
8764: “Nice!” Alexa cheered. “One problem down, a thousand to go.”
```

Scoring tags (v2 scored assignment):

```text
SCENE 232 — Graveyard — Spectral wolves
Story beat: Alex battles spectral wolves while trying to use the environment to survive.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: Death trial: use the specific phase mechanic (braziers/scythe, barge chains, scales, then Alexa in the heart). These are dream-combat/story choices, not dating dialogue flavors.
```

### Scene 233 — Graveyard — The first brazier (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 232. Graveyard — The first brazier
> Alexa helps Alex realize that the braziers scattered throughout the graveyard weaken Death's power.

Note: Break object: braziers (Canon §2).

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
8770: Death advanced slowly, its scythe dragging along the ground with an ear-splitting screech. “You cannot escape, mortal. All roads lead to me.”
8773: I ducked behind a tombstone as the scythe came down, shattering the stone into pieces. My heart pounded as I darted from cover to cover, trying to think of a plan.
8776: That’s when I saw it: a brazier standing unlit among the graves.
8779: “Light it!” Alexa shouted.
8782: “With what?” I yelled back, narrowly avoiding another attack.
8785: “Figure it out! I’m just the voice of wisdom!”
8788: I scrambled toward the brazier, spotting a small torch nearby. Grabbing it, I struck it against the iron rod, creating a spark. The brazier roared to life, its flames piercing through the fog.
8791: Death recoiled slightly, its movements slower. “You think light can banish me? Foolish mortal.”
8794: “Looks like it’s working!” Alexa said. “Now find the others!”
```

Scoring tags (v2 scored assignment):

```text
SCENE 233 — Graveyard — The first brazier
Story beat: Alexa helps Alex realize that the braziers scattered throughout the graveyard weaken Death's power.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: Death trial: use the specific phase mechanic (braziers/scythe, barge chains, scales, then Alexa in the heart). These are dream-combat/story choices, not dating dialogue flavors.
```

### Scene 234 — Graveyard — Lighting the braziers (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 233. Graveyard — Lighting the braziers
> Alex moves through the graveyard lighting the braziers while avoiding Death's attacks.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
8800: I sprinted through the graveyard, lighting braziers one by one while dodging Death’s relentless attacks. Each brazier dispelled more of the fog, revealing the arena’s true size—and more hazards. Cracks in the ground widened, forcing me to leap between stable sections.
8803: Death grew more aggressive, summoning more spectral wolves and sending waves of dark energy with its scythe. I used the collapsing ground to my advantage, luring the minions into traps.
8806: Finally, with the last brazier lit, the fog lifted completely. Death’s form shimmered, and its scythe began to crack, glowing brighter with each strike.
```

Scoring tags (v2 scored assignment):

```text
SCENE 234 — Graveyard — Lighting the braziers
Story beat: Alex moves through the graveyard lighting the braziers while avoiding Death's attacks.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: Death trial: use the specific phase mechanic (braziers/scythe, barge chains, scales, then Alexa in the heart). These are dream-combat/story choices, not dating dialogue flavors.
```

### Scene 235 — Graveyard — Destroying Death's scythe (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 234. Graveyard — Destroying Death's scythe
> Alex uses the environment and his iron rod to break Death's weapon.

Note: Scythe destroyed with the iron rod.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
8806: Finally, with the last brazier lit, the fog lifted completely. Death’s form shimmered, and its scythe began to crack, glowing brighter with each strike.
8809: “This is it!” Alexa shouted. “Go for the scythe!”
8812: I charged forward, dodging the scythe’s massive swings and closing the distance. With a final, desperate swing of the iron rod, I struck the scythe, shattering it.
8815: Death let out a deafening roar as its weapon crumbled to dust. Its robes shredded away, revealing a second form: a skeletal figure with glowing veins of light coursing through its body.
8818: “Foolish mortal,” it hissed, its voice weaker but still menacing. “You have only delayed the inevitable.”
```

Scoring tags (v2 scored assignment):

```text
SCENE 235 — Graveyard — Destroying Death's scythe
Story beat: Alex uses the environment and his iron rod to break Death's weapon.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: Death trial: use the specific phase mechanic (braziers/scythe, barge chains, scales, then Alexa in the heart). These are dream-combat/story choices, not dating dialogue flavors.
```

### Scene 236 — Graveyard — Death's second form (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 235. Graveyard — Death's second form
> Death transforms after losing the scythe, revealing that the real challenge is only beginning.

Note: Overlaps 235 at L8815-8818 (robes shred, second form).

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
8815: Death let out a deafening roar as its weapon crumbled to dust. Its robes shredded away, revealing a second form: a skeletal figure with glowing veins of light coursing through its body.
8818: “Foolish mortal,” it hissed, its voice weaker but still menacing. “You have only delayed the inevitable.”
8824: The ground beneath me began to quake violently, the arena shifting again. The braziers’ light dimmed, and I knew the fight was far from over.
8827: “This is gonna get worse, isn’t it?” I asked Alexa, panting heavily.
8830: “Oh, absolutely,” she replied cheerfully. “But hey, at least you’re still alive. For now.”
8833: I tightened my grip on the iron rod and prepared for the struggle to come.
```

Scoring tags (v2 scored assignment):

```text
SCENE 236 — Graveyard — Death's second form
Story beat: Death transforms after losing the scythe, revealing that the real challenge is only beginning.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: Death trial: use the specific phase mechanic (braziers/scythe, barge chains, scales, then Alexa in the heart). These are dream-combat/story choices, not dating dialogue flavors.
```

### Scene 237 — River of regrets — Entering the second trial (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 236. River of regrets — Entering the second trial
> The environment suddenly changes into a dark river filled with spirits and memories.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
8836: Before I could blink, I was now on top a dense river in the middle of lord knows where. The black sky above was endless and oppressive, casting an eerie pall over the shimmering river below. The water wasn’t water—it was alive, filled with writhing hands and wailing spirits, their cries echoing across the void. A massive, ghostly barge floated before me, its skeletal frame creaking as it shifted along the tide. Death stood at its helm, no longer cloaked in shadow but now a grim ferryman. The oar in its hands glowed with a malevolent light, the end sharpened into a deadly spear.
8839: “This is where all mortals end,” Death intoned, its voice low and cold. “The river of your regrets, Alex. You must pay the toll.”
8842: “I’m not paying anything,” I shot back, gripping the iron rod tighter. My reflection shimmered in the river, but it wasn’t quite me. It twisted and distorted, red eyes glowing back at me with malevolence.
8845: Death chuckled, the sound like bones grinding together. “Then you will drown in your failure.”
```

Scoring tags (v2 scored assignment):

```text
SCENE 237 — River of regrets — Entering the second trial
Story beat: The environment suddenly changes into a dark river filled with spirits and memories.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: Death trial: use the specific phase mechanic (braziers/scythe, barge chains, scales, then Alexa in the heart). These are dream-combat/story choices, not dating dialogue flavors.
```

### Scene 238 — Ghostly barge — Confronting Death as ferryman (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 237. Ghostly barge — Confronting Death as ferryman
> Alex faces Death aboard a spectral barge while being forced to confront his regrets.

Note: L8863 is the toll Death names at the barge (used by the Hold on branch).

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
8851: The battle began abruptly, Death raising the oar and slamming it into the river. Waves of spectral figures emerged, their translucent forms writhing and screeching as they swarmed toward me. I swung the iron rod, scattering the spirits, but for each one I struck down, another took its place.
8854: “You cannot fight the past,” Death said, its tone mocking. “It will overwhelm you.”
8857: “Watch me!” I shouted, leaping onto the barge as it rocked beneath my feet. The structure was unstable, pieces of the deck crumbling into the river. I stumbled but regained my balance, charging at Death.
8860: Death spun the oar with inhuman precision, sweeping it at my legs. I jumped, barely avoiding the strike, but Death was relentless. The spear’s tip slashed toward me, and I parried it with the rod. Sparks flew as the weapons clashed, but Death was stronger, forcing me back.
8863: “You’re just delaying the inevitable,” Death hissed, its red eyes glowing brighter. “Pay the toll. Sacrifice a memory or an emotion. Perhaps your fear? Or the love you cling to so desperately?”
8866: “No deal,” I said through gritted teeth. “You’re not taking anything from me.”
```

Scoring tags (v2 scored assignment):

```text
SCENE 238 — Ghostly barge — Confronting Death as ferryman
Story beat: Alex faces Death aboard a spectral barge while being forced to confront his regrets.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: Death trial: use the specific phase mechanic (braziers/scythe, barge chains, scales, then Alexa in the heart). These are dream-combat/story choices, not dating dialogue flavors.
```

### Scene 239 — River/barge — The accusing reflections (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 238. River/barge — The accusing reflections
> Alex's failures manifest as distorted versions of himself.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
8869: The river began to churn violently, its mirrored surface breaking apart to reveal images—my memories. Each one was a moment of failure, mistakes I wished I could forget. I saw myself letting down my parents, the arguments we had. I saw Olivia crying after I’d stormed out of her basement. Jess, injured but still trying to stand strong while I hesitated to support her. Riley, Amber, Lily, Anya, Sarah—all the times I’d faltered, doubted, or outright failed them.
8872: The memories stepped out of the river, becoming physical forms. They surrounded me, distorted versions of myself, each one accusing me.
8875: “You’re a coward,” one sneered.
8878: “You’re selfish,” another growled.
8881: “You’re nothing,” a third whispered, circling like a predator.
8884: I swung the iron rod wildly, but it was no use. They weren’t just illusions—they were me. And they were relentless.
8887: “Alex, stop fighting them!” Alexa’s voice rang out, sharp and urgent. “This isn’t about winning—it’s about facing them!”
8890: “What does that even mean?” I shouted, ducking as one of the reflections lunged at me.
8893: “It means stop running from your failures! Own them, or they’ll tear you apart!”
8896: I hesitated, and in that moment, one of the reflections slammed into me, knocking me to the deck. Pain shot through my back as I hit the wood, but I didn’t fight back this time. Instead, I forced myself to look at the reflection hovering above me.
```

Scoring tags (v2 scored assignment):

```text
SCENE 239 — River/barge — The accusing reflections
Story beat: Alex's failures manifest as distorted versions of himself.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: Death trial: use the specific phase mechanic (braziers/scythe, barge chains, scales, then Alexa in the heart). These are dream-combat/story choices, not dating dialogue flavors.
```

### Scene 240 — River/barge — Accepting his mistakes (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 239. River/barge — Accepting his mistakes
> Alex stops trying to destroy the reflections and instead acknowledges that he has made mistakes.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
8899: “You’re right,” I said, my voice shaking. “I’ve made mistakes. I’ve let people down. But I’m still here. I’m still trying.”
8902: The reflection froze, its jagged features softening before it dissolved into mist. The others paused, watching me. I stood slowly, meeting their eyes.
8905: “I can’t change the past,” I continued. “But I can face it. I can do better.”
8908: One by one, the reflections faded, their accusations turning to silence. The river calmed, and the mirrored surface returned.
8911: Death snarled, its skeletal form crackling with dark energy. “Foolish mortal. You think acceptance will save you?”
8914: “It’s a start,” I said, gripping the iron rod tightly. “Now it’s my turn.”
```

Scoring tags (v2 scored assignment):

```text
SCENE 240 — River/barge — Accepting his mistakes
Story beat: Alex stops trying to destroy the reflections and instead acknowledges that he has made mistakes.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: Death trial: use the specific phase mechanic (braziers/scythe, barge chains, scales, then Alexa in the heart). These are dream-combat/story choices, not dating dialogue flavors.
```

### Scene 241 — River/barge — Destroying the chains (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 240. River/barge — Destroying the chains
> Alex discovers that the chains anchoring Death's barge are weakening the entity's power.

Note: Break object: barge chains.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
8917: The chains tethering the barge to the river glowed faintly, their energy pulsing in time with Death’s movements. I realized they were the key—if I could break them, the barge would sink, and Death’s power would weaken.
8920: I ran across the deck, dodging Death’s sweeping strikes and collapsing planks. Reaching the first chain, I slammed the iron rod into it with all my strength. The chain shattered, a burst of light exploding from the break. Death let out a roar, its form flickering.
8923: “No!” it bellowed. “You can not escape what is preordained”
8926: I didn’t stop. One by one, I destroyed the chains, each one weakening Death further. The barge began to sink, the river pulling it under. Death’s form twisted, shrinking until he became a dark mimic of me—a final attempt to intimidate me.
```

Scoring tags (v2 scored assignment):

```text
SCENE 241 — River/barge — Destroying the chains
Story beat: Alex discovers that the chains anchoring Death's barge are weakening the entity's power.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: Death trial: use the specific phase mechanic (braziers/scythe, barge chains, scales, then Alexa in the heart). These are dream-combat/story choices, not dating dialogue flavors.
```

### Scene 242 — River/barge — Defeating the Alex-mimic (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 241. River/barge — Defeating the Alex-mimic
> Death transforms into a dark copy of Alex. Alex rejects the idea that his flaws define him and destroys the mimic.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
8926: I didn’t stop. One by one, I destroyed the chains, each one weakening Death further. The barge began to sink, the river pulling it under. Death’s form twisted, shrinking until he became a dark mimic of me—a final attempt to intimidate me.
8929: “You can’t defeat me,” the mimic said, its voice identical to mine. “I am you.”
8932: “Not anymore,” I said, driving the iron rod into its chest.
8935: The mimic shattered, its fragments dissolving into the river. The barge sank completely, and I found myself standing on solid ground once more. The river, the sky, the wailing spirits—all of it faded away, leaving only silence.
```

Scoring tags (v2 scored assignment):

```text
SCENE 242 — River/barge — Defeating the Alex-mimic
Story beat: Death transforms into a dark copy of Alex. Alex rejects the idea that his flaws define him and destroys the mimic.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: Death trial: use the specific phase mechanic (braziers/scythe, barge chains, scales, then Alexa in the heart). These are dream-combat/story choices, not dating dialogue flavors.
```

### Scene 243 — Solid ground — The river disappears (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 242. Solid ground — The river disappears
> The barge and river vanish, leaving Alex standing alone as the next trial begins.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
8935: The mimic shattered, its fragments dissolving into the river. The barge sank completely, and I found myself standing on solid ground once more. The river, the sky, the wailing spirits—all of it faded away, leaving only silence.
8941: Alexa’s voice broke the stillness. “Well, that was... intense. But hey, you’re still alive. Mostly.”
8944: I sank to my knees, exhausted but relieved. “What’s next?” I asked, though I wasn’t sure I wanted to know.
8947: “Stage three,” Alexa said, her tone uncharacteristically serious. “And it’s going to make this look like a warm-up.”
8950: I took a deep breath, bracing myself. Whatever came next, I wasn’t giving up. Not yet.
```

Scoring tags (v2 scored assignment):

```text
SCENE 243 — Solid ground — The river disappears
Story beat: The barge and river vanish, leaving Alex standing alone as the next trial begins.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: Death trial: use the specific phase mechanic (braziers/scythe, barge chains, scales, then Alexa in the heart). These are dream-combat/story choices, not dating dialogue flavors.
```

### Scene 244 — Celestial courtroom — Judgment Day (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 243. Celestial courtroom — Judgment Day
> Alex enters a vast supernatural courtroom where Death becomes a judge.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
8953: I closed my eyes for a second. When I opened them, I heard the words, “judgment day”. A celestial courtroom materialized around me, its towering walls glistening like crystal, echoing with an otherworldly hum. At the center stood a massive pair of golden scales, teetering uncertainly. Death presided above it all, now clad in flowing judge’s robes adorned with glowing runes, its skeletal face crowned with a ring of thorns that glimmered ominously.
8956: "This is the final trial," Death announced, its voice booming across the space. Death's gavel—an enormous, spiked hammer—rested beside Death. "Alexander, you stand accused of moral failings, of selfishness, cowardice, and betrayal. Today, we weigh your soul."
8959: "Great," I muttered, tightening my grip on the iron rod. "No sweat."
```

Scoring tags (v2 scored assignment):

```text
SCENE 244 — Celestial courtroom — Judgment Day
Story beat: Alex enters a vast supernatural courtroom where Death becomes a judge.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: Death trial: use the specific phase mechanic (braziers/scythe, barge chains, scales, then Alexa in the heart). These are dream-combat/story choices, not dating dialogue flavors.
```

### Scene 245 — Judgment arena — Alex's failures on trial (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 244. Judgment arena — Alex's failures on trial
> Death presents distorted memories of Alex's mistakes and accusations from the seven women.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
8962: Death slammed its gavel down, sending a wave of golden energy rippling through the arena. The floor cracked beneath me, and chains shot out from the ground, wrapping around my arms and legs.
8965: "You have failed those who believed in you," Death growled. "Let us begin with the evidence."
8968: The golden scales tilted toward Death as scenes from my past flickered into view. Riley appeared first, her face streaked with tears.
8971: "You didn’t believe in me when I needed it most," her voice echoed.
8974: “That’s not true!” I shouted, struggling against the chains.
8977: "Isn't it?" Death sneered.
8980: More figures emerged—Anya, Amber, Lily, Sarah, Jess, and Olivia—all staring at me with disappointment etched into their faces. Each one spoke, their words cutting like knives.
8983: "You didn’t fight hard enough for me."
8986: "You abandoned me."
8989: "You only cared about yourself."
8992: "You broke my trust."
8995: Their accusations pounded against me, each word tightening the chains around my body.
8998: "Alex!" Alexa’s voice chimed in from my pocket. "You can’t let them get to you. This isn’t real!"
9001: "It feels real," I muttered, my breath coming in ragged gasps.
```

Scoring tags (v2 scored assignment):

```text
SCENE 245 — Judgment arena — Alex's failures on trial
Story beat: Death presents distorted memories of Alex's mistakes and accusations from the seven women.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: Death trial: use the specific phase mechanic (braziers/scythe, barge chains, scales, then Alexa in the heart). These are dream-combat/story choices, not dating dialogue flavors.
```

### Scene 246 — Judgment arena — Fighting the accusations (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 245. Judgment arena — Fighting the accusations
> Alex refuses to accept the illusions as the whole truth about himself.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9004: Death slammed the gavel again, and the illusions lunged at me. Riley's form swung a blade at my chest, forcing me to duck. Anya summoned waves of musical notes that slashed through the air like knives. Olivia’s laughter echoed mockingly as fire erupted around her.
9007: I rolled to the side, narrowly avoiding an attack, and shouted, “This isn’t who you are! None of you would do this!”
9010: The illusions hesitated, flickering slightly, but Death’s voice boomed again. “They are your truth, Alexander. You cannot escape what you are.”
9016: “No!” I screamed, standing despite the weight of the chains. “I’ve made mistakes, yeah! I’ve failed people! But that’s not all I am!”
9019: The scales trembled, shifting slightly toward me.
9022: “You’re not real,” I said, turning to the illusions. "I’ve been there for Riley. For Amber. For all of you. Maybe not perfectly, but I tried. I’m still trying!"
9025: The chains began to loosen, and the illusions faltered. Riley’s blade dropped to the ground. Anya’s musical attacks faded into silence. One by one, the figures dissolved, their faces softening before vanishing entirely.
9028: Death growled, slamming the gavel down again. The arena floor shattered further, and the chains reappeared. "Your words mean nothing!"
9031: “They mean everything!” I countered, dodging another shockwave from the gavel. “I’m not perfect, but who is? My flaws make me human, and they’re the reason I can grow! That’s what matters!”
9034: The scales tilted further in my favor, glowing brighter.
```

Scoring tags (v2 scored assignment):

```text
SCENE 246 — Judgment arena — Fighting the accusations
Story beat: Alex refuses to accept the illusions as the whole truth about himself.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: Death trial: use the specific phase mechanic (braziers/scythe, barge chains, scales, then Alexa in the heart). These are dream-combat/story choices, not dating dialogue flavors.
```

### Scene 247 — Judgment arena — Breaking the scales (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 246. Judgment arena — Breaking the scales
> Alex uses the iron rod to shatter the supernatural scales and rejects Death's judgment.

Note: Break object: the scales.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9037: Death roared, lifting the gavel high above its head for a final, crushing blow. But before it could strike, I raised the iron rod and slammed it into the base of the scales. The impact sent a wave of energy rippling outward, shattering the chains around me and splitting the scales in two.
9040: The courtroom trembled as the scales collapsed, golden shards scattering across the floor. Death staggered, its form flickering.
9043: "You have not won," it hissed, its voice trembling with anger.
9046: "Maybe not yet," I said, standing tall. "But I’m not giving up."
```

Scoring tags (v2 scored assignment):

```text
SCENE 247 — Judgment arena — Breaking the scales
Story beat: Alex uses the iron rod to shatter the supernatural scales and rejects Death's judgment.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: Death trial: use the specific phase mechanic (braziers/scythe, barge chains, scales, then Alexa in the heart). These are dream-combat/story choices, not dating dialogue flavors.
```

### Scene 248 — Cosmic void — Death's final form (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 247. Cosmic void — Death's final form
> Alex enters a vast star-filled void and encounters Death in a godlike cosmic form.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9049: Death’s judge form dissolved, its robes and crown falling away as it transformed once more. The arena darkened, and I braced myself for the next ordeal.
9055: Without a moment to think, I found myself standing in what seemed to be space. The void stretched endlessly around me, stars glittering faintly in the distance as fragments of memories floated by—snapshots of Riley’s laughter, Amber’s confident grin, Lily’s soft encouragement, and the fiery determination in Jess’s eyes. Each memory felt like a tether, grounding me in the abyss. The reflective surface beneath my feet rippled like water, shifting with each step I took.
9058: Ahead of me stood Death, now in its final form. Its immense, godlike body shimmered, galaxies swirling within its chest. Its robes billowed endlessly, merging with the void. Its face was ever-changing—at one moment, a serene angelic visage, the next, a monstrous void filled with writhing shadows. The constellation-like scythe in its hands pulsed with power, its blade shifting and stretching like a living thing.
9061: “Alexander,” Death’s voice resonated, deep and infinite, carrying both a chilling finality and a strange sense of peace. “You have survived the trials, but you remain bound by the illusion of control. You cannot conquer me. I am inevitable.”
9064: I tightened my grip on the iron rod, now glowing faintly with the light of the memories I carried. “Maybe I can’t beat you, but I’m not here to conquer death. I’m here to understand it.”
```

Scoring tags (v2 scored assignment):

```text
SCENE 248 — Cosmic void — Death's final form
Story beat: Alex enters a vast star-filled void and encounters Death in a godlike cosmic form.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: Death trial: use the specific phase mechanic (braziers/scythe, barge chains, scales, then Alexa in the heart). These are dream-combat/story choices, not dating dialogue flavors.
```

### Scene 249 — Cosmic void — Fighting Death (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 248. Cosmic void — Fighting Death
> Alex battles Death while holding onto memories of the people who matter to him.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9067: Death moved first, swinging its cosmic scythe. The blade cut through the void, leaving a trail of shimmering stars in its wake. I barely managed to dodge, rolling across the reflective surface as the ground cracked beneath me.
9070: “You cling to life, yet your mortal body is fragile,” Death intoned. “Why fight? Why endure?”
9073: “Because life’s worth fighting for!” I shouted, charging forward.
9076: Reality twisted around me as I ran. Death raised a hand, and time unraveled. Suddenly, I was back at the start of the arena, forced to relive the same moment.
9079: “No, no, no,” I muttered, sprinting again. This time, Death’s scythe shattered the stars above, sending fragments raining down like meteors. I dove to avoid the impact, my breath coming in ragged gasps.
9082: From my pocket, Alexa’s voice chimed in. “Alex, you’ve got to focus! He’s warping time and space—find the core of your memories to anchor yourself!”
9085: “The core?” I asked, dodging another sweep of the scythe.
9088: “The people you care about!” Alexa said urgently. “They’re your strength!”
```

Scoring tags (v2 scored assignment):

```text
SCENE 249 — Cosmic void — Fighting Death
Story beat: Alex battles Death while holding onto memories of the people who matter to him.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: Death trial: use the specific phase mechanic (braziers/scythe, barge chains, scales, then Alexa in the heart). These are dream-combat/story choices, not dating dialogue flavors.
```

### Scene 250 — Cosmic void — Recovering his memories (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 249. Cosmic void — Recovering his memories
> Alex uses memories of Amber, Lily, Jess, Riley, Sarah, Anya, and Olivia as sources of strength.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9091: Death raised its arms, and the fragments of memories around me solidified into glowing orbs. Each one hovered in the air, surrounded by smaller stars that acted as shields.
9094: “Destroy them if you must,” Death taunted. “Your attachments only make you weaker.”
9097: Ignoring Death’s words, I leaped toward the nearest orb, smashing through the protective stars. Inside, I saw a memory of Amber laughing as she helped me brainstorm ideas for Riley’s YouTube channel.
9100: “Amber,” I whispered, feeling a surge of strength.
9103: The memory dissolved, and I felt her presence like a spark in my chest.
9106: I turned to the next orb, dodging a black hole that Death conjured. Inside it, Lily smiled as she served me the meal she’d spent hours perfecting. Her pride and kindness radiated from the memory, fueling me as I shattered the orb.
9109: One by one, I broke through the shields, reclaiming memories of Jess, Riley, Sarah, Anya, and Olivia. Each one added to the light in my iron rod, making it shine brighter with every step.
9112: “You cannot defeat me with sentiment,” Death growled, its voice growing harsher. “Memories fade. Lives end. What remains is nothingness.”
```

Scoring tags (v2 scored assignment):

```text
SCENE 250 — Cosmic void — Recovering his memories
Story beat: Alex uses memories of Amber, Lily, Jess, Riley, Sarah, Anya, and Olivia as sources of strength.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: Death trial: use the specific phase mechanic (braziers/scythe, barge chains, scales, then Alexa in the heart). These are dream-combat/story choices, not dating dialogue flavors.
```

### Scene 251 — Cosmic void — Destroying the cosmic scythe (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 250. Cosmic void — Destroying the cosmic scythe
> Alex finally destroys Death's cosmic weapon.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9115: “That’s where you’re wrong!” I shouted, slamming the rod into the ground. The light from the memories exploded outward, forcing Death to stagger. “Life isn’t about permanence. It’s about the moments that make it worth living.”
9118: Death roared, raising its scythe for a devastating final blow. The blade crackled with cosmic energy, splitting the ground beneath me. I was forced to dodge left and right, struggling to find an opening.
9121: “Alex!” Alexa shouted. “The scythe—destroy it!”
9124: Easier said than done, I thought as I darted toward Death. The celestial being swung the scythe again, but this time I didn’t dodge. I planted my feet, raised the rod, and met the blade head-on.
9127: The impact sent shockwaves rippling through the void, but the light from my memories surged, pushing back against the scythe’s power. With a final, desperate yell, I shattered the blade into fragments of starlight.
```

Scoring tags (v2 scored assignment):

```text
SCENE 251 — Cosmic void — Destroying the cosmic scythe
Story beat: Alex finally destroys Death's cosmic weapon.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: Death trial: use the specific phase mechanic (braziers/scythe, barge chains, scales, then Alexa in the heart). These are dream-combat/story choices, not dating dialogue flavors.
```

### Scene 252 — Cosmic void — Death's glowing heart (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 251. Cosmic void — Death's glowing heart
> Death's form weakens and exposes a glowing core.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9130: Death staggered, its towering form flickering. The galaxy within its chest began to dim, revealing a glowing heart at its core.
```

Scoring tags (v2 scored assignment):

```text
SCENE 252 — Cosmic void — Death's glowing heart
Story beat: Death's form weakens and exposes a glowing core.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: Death trial: use the specific phase mechanic (braziers/scythe, barge chains, scales, then Alexa in the heart). These are dream-combat/story choices, not dating dialogue flavors.
```

### Scene 253 — Cosmic void — Alexa reveals the sacrifice (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 252. Cosmic void — Alexa reveals the sacrifice
> Alexa explains that she must be thrown into Death's heart for Alex to return to life.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9133: “You have fought well, Alexander,” Death said, its voice softer now, almost reverent. “But your journey is not yet complete. To return to the living, you must make a final sacrifice.”
9136: A chill ran down my spine. “What kind of sacrifice?”
9139: Alexa’s voice, usually so confident, trembled. “It’s me, Alex. You... you have to throw me into Death’s heart.”
9142: “What?” I froze, gripping the iron rod tightly.
9145: “It’s the only way,” Alexa said, her tone bittersweet. “I was always meant to guide you here, but now it’s your turn to move forward—without me.”
9148: Memories of Alexa flooded my mind: her witty remarks, her guidance through every trial, her unwavering support.
```

Scoring tags (v2 scored assignment):

```text
SCENE 253 — Cosmic void — Alexa reveals the sacrifice
Story beat: Alexa explains that she must be thrown into Death's heart for Alex to return to life.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: Death trial: use the specific phase mechanic (braziers/scythe, barge chains, scales, then Alexa in the heart). These are dream-combat/story choices, not dating dialogue flavors.
Finale rule: Alexa's sacrifice is a story-end mechanic; Alexa must be spent into Death's heart before the heart becomes vulnerable.
```

### Scene 254 — Cosmic void — Alexa's farewell (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 253. Cosmic void — Alexa's farewell
> Alex struggles emotionally with the realization that his sarcastic companion must sacrifice herself.

Note: Choice point: after Death's question at L9160, offer **Let her go** / **Hold on** (Canon §1, user decision Oct 18, 2026). Not a seven-flavor wheel.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9151: “I can’t,” I whispered, my voice breaking. “You’ve been with me through everything. I can’t lose you now.”
9154: “You won’t lose me,” Alexa replied gently. “I’ll always be a part of you. But this is your life, Alex. You have to choose to live it fully.”
9157: Tears streamed down my face as I stepped toward Death’s glowing heart.
9160: “Alexander,” Death said, its tone solemn. “Your decision will define you. Do you accept the fragility of life, or will you cling to what must be let go?”
9163: My hand shook as I held Alexa, her glow flickering faintly.
```

Scoring tags (v2 scored assignment):

```text
SCENE 254 — Cosmic void — Alexa's farewell
Story beat: Alex struggles emotionally with the realization that his sarcastic companion must sacrifice herself.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: Death trial: use the specific phase mechanic (braziers/scythe, barge chains, scales, then Alexa in the heart). These are dream-combat/story choices, not dating dialogue flavors.
Finale rule: Alexa's sacrifice is a story-end mechanic; Alexa must be spent into Death's heart before the heart becomes vulnerable.
```

### Scene 255 — Cosmic void — Alexa enters Death's heart (Act IX) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 254. Cosmic void — Alexa enters Death's heart
> Alex finally releases Alexa into Death's heart, triggering an enormous burst of light.
> ---
> ACT X — RECOVERY AND A NEW LIFE

Note: Canon path = Let her go. Hold on branch: see the Refuse section below.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9166: “Goodbye,” I whispered, my voice cracking. “And... thank you.”
9169: With all my strength, I hurled Alexa into Death’s heart. The light exploded, engulfing everything in blinding radiance.
```

Scoring tags (v2 scored assignment):

```text
SCENE 255 — Cosmic void — Alexa enters Death's heart
Story beat: Alex finally releases Alexa into Death's heart, triggering an enormous burst of light.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: Death trial: use the specific phase mechanic (braziers/scythe, barge chains, scales, then Alexa in the heart). These are dream-combat/story choices, not dating dialogue flavors.
Finale rule: Alexa's sacrifice is a story-end mechanic; Alexa must be spent into Death's heart before the heart becomes vulnerable.
```

### Scene 256 — Hospital — Alex wakes (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 255. Hospital — Alex wakes
> Alex wakes in his hospital bed surrounded by the seven women. His return to consciousness marks the end of the Death trials.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9175: When I opened my eyes, I was back in the hospital bed, the faces of the seven women surrounding me. Tears filled their eyes as they realized I was awake.
9178: “Welcome back,” Riley whispered, her voice thick with emotion.
9181: I smiled faintly, my heart heavy yet hopeful. Alexa’s absence was palpable, but so was the warmth of the people who had stood by me.
9184: I had returned. And I was ready to live.
```

Scoring tags (v2 scored assignment):

```text
SCENE 256 — Hospital — Alex wakes
Story beat: Alex wakes in his hospital bed surrounded by the seven women. His return to consciousness marks the end of the Death trials.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: No standalone seven-flavor choice is established for this beat. Preserve the scene action and avoid inventing a relationship gain/loss. Where a woman is present in a group scene, use the group-response guidance instead.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 257 — Hospital — The group reunites (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 256. Hospital — The group reunites
> Alex speaks with the women and realizes how deeply each of them has been affected by his near-death experience.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9187: I fell back to sleep waking hours later. I opened my eyes to the dim light of the hospital room, the sterile scent mingling with the faint whispers of conversation. My head felt heavy, and my body ached in ways I couldn’t fully comprehend. As my vision cleared, I saw them—Riley, Amber, Lily, Anya, Sarah, Jess, and even Olivia—crowded around my bed. Their faces were a mix of relief, exhaustion, and something deeper: hope.
9190: “You’re awake,” Riley said softly, her hand clutching mine. Her usual confident demeanor was replaced by a vulnerability I hadn’t seen before.
9193: Amber leaned closer, her eyes scanning me as if making sure I was real. “Don’t you ever scare us like that again,” she said, her voice cracking.
9196: “I wasn’t planning on it,” I managed to rasp, my throat dry.
9199: Jess folded her arms, attempting to mask her emotions with her usual bravado, but her voice betrayed her. “You’re tougher than I thought, Alex. Not many people could survive... well, that.”
9202: I nodded weakly. “Guess I’ve got a habit of jumping into trouble.”
9205: Lily sniffled, her face streaked with tears. “You didn’t just jump into trouble. You saved me... Alex, you saved all of us.”
9208: Olivia stepped forward, her hands clasped tightly in front of her. She looked down, guilt etched across her face. “Alex, I’m so sorry. I don’t even know where to begin... I—”
9211: I held up a hand, stopping her. “Olivia, let’s talk later,” I said gently. “I don’t think I can handle heavy conversations right now.”
9214: She nodded quickly, tears spilling over as she backed away.
9217: Anya perched on the edge of the bed, her expression thoughtful. “You’ve got a knack for making people care about you, you know that? Even when you’re half-dead, we’re all here, trying to figure out how to keep you going.”
9220: Sarah, who had been standing quietly in the corner, stepped closer. “You’ve been through hell, Alex. But you’re here. And that means something. It means you’ve got more to do.”
9223: I glanced around at each of them, their faces filled with concern and affection. My chest tightened, not from pain but from the overwhelming realization of how much they all meant to me.
9226: “I don’t know what I did to deserve all of you,” I said, my voice barely above a whisper.
9229: “You didn’t do anything,” Riley replied firmly. “You’re just... you. And that’s enough.”
9232: Jess smirked. “Don’t get too used to all this sappy stuff, though. We’ve still got a lot to yell at you about.”
9235: Laughter bubbled up, lightening the mood, though it hurt to laugh. “I wouldn’t have it any other way,” I said.
9238: As the room settled, the weight of my journey pressed against me, but so did the warmth of their presence. I didn’t know what lay ahead, but for now, I was alive, and I wasn’t alone. And that was more than enough.
```

Scoring tags (v2 scored assignment):

```text
SCENE 257 — Hospital — The group reunites
Story beat: Alex speaks with the women and realizes how deeply each of them has been affected by his near-death experience.
Dialogue focus: Riley, Amber, Lily, Anya, Jess, Sarah, Olivia (group response)
  Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
  Amber — recommended choice: Sigma. Reason: be steady and self-possessed rather than treating her as a project.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+10; Direct=+7; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
  Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Context note: Empathetic is required after scene 136. Boundary is a separate extra (+5) and is recommended in the post-overdose route; it should affirm safety and agency rather than take control. All flavors remain selectable; apply the numeric ranking above.
  Anya — recommended choice: Deflect. Reason: keep the tone easy and nonjudgmental.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+10; Witty=+7; Aggressive=-10; Empathetic=+4
  Jess — recommended choice: Sigma. Reason: show calm confidence and respect her discipline.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=+10; Direct=+7; Deflect=+4; Witty=-10; Aggressive=0; Empathetic=-4
  Sarah — recommended choice: Empathetic. Reason: recognize the personal cost behind her public resolve.
  Flavor outcome map (all selectable): Flirt=-4; Sigma=+4; Direct=+7; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=+10
  Olivia — recommended choice: Empathetic. Reason: center her agency and avoid money/status pressure; outside specified late scenes this is a contextual recommendation, not a canon-confirmed hit.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
  Group guidance: do not force one tone onto all seven women. Use each woman's separate outcome map; in crisis scenes prioritize safety, consent, evidence, and truthful accountability over flirtation.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 258 — Hospital — Recovery period (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 257. Hospital — Recovery period
> Alex spends weeks undergoing physical therapy while the women continue supporting him.

Note: One paragraph.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9244: The weeks passed in a haze of physical therapy, restless nights, and quiet reflection. My body healed, but the weight of everything that had happened remained heavy. During my recovery, each of the ladies kept me updated on their lives, bringing little pieces of the world outside the hospital to me. Riley had just hit a major milestone with her YouTube channel. Amber’s lingerie brand was thriving, partially thanks to collaborations with Anya’s music. Jess was balancing her recovery with training, stubborn as ever, while Lily’s work with Sarah had her glowing with purpose. Even Olivia had been surprisingly quiet, though I hadn’t heard much about what she was doing.
```

Scoring tags (v2 scored assignment):

```text
SCENE 258 — Hospital — Recovery period
Story beat: Alex spends weeks undergoing physical therapy while the women continue supporting him.
Dialogue focus: Riley, Amber, Lily, Anya, Jess, Sarah, Olivia (group response)
  Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
  Amber — recommended choice: Direct. Reason: be clear and practical, not vague praise.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+7; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
  Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Context note: Empathetic is required after scene 136. Boundary is a separate extra (+5) and is recommended in the post-overdose route; it should affirm safety and agency rather than take control. All flavors remain selectable; apply the numeric ranking above.
  Anya — recommended choice: Deflect. Reason: keep the tone easy and nonjudgmental.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+10; Witty=+7; Aggressive=-10; Empathetic=+4
  Jess — recommended choice: Direct. Reason: be honest and dependable instead of flirting or joking past the issue.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=+10; Deflect=+4; Witty=-10; Aggressive=0; Empathetic=-4
  Sarah — recommended choice: Empathetic. Reason: recognize the personal cost behind her public resolve.
  Flavor outcome map (all selectable): Flirt=-4; Sigma=+4; Direct=+7; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=+10
  Olivia — recommended choice: Empathetic. Reason: center her agency and avoid money/status pressure; outside specified late scenes this is a contextual recommendation, not a canon-confirmed hit.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
  Group guidance: do not force one tone onto all seven women. Use each woman's separate outcome map; in crisis scenes prioritize safety, consent, evidence, and truthful accountability over flirtation.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 259 — Hospital exit — Cleared to leave (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 258. Hospital exit — Cleared to leave
> Alex is finally released from the hospital.

Note: One paragraph.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9247: The day finally came when I was cleared to leave the hospital. The nurses wished me well, though their smiles were tinged with relief—I had definitely overstayed my welcome. As I stepped outside, the sunlight felt surreal against my skin, as if I’d stepped into a dream. But reality came rushing back when Amber pulled up in her car, sunglasses perched on her nose and an uncertain expression on her face.
```

Scoring tags (v2 scored assignment):

```text
SCENE 259 — Hospital exit — Cleared to leave
Story beat: Alex is finally released from the hospital.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: No standalone seven-flavor choice is established for this beat. Preserve the scene action and avoid inventing a relationship gain/loss. Where a woman is present in a group scene, use the group-response guidance instead.
```

### Scene 260 — Hospital exterior — Amber picks him up (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 259. Hospital exterior — Amber picks him up
> Amber arrives to drive Alex away from the hospital and agrees to help him give Olivia another chance.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9250: "You sure about this, Alex?" Amber asked as I slid into the passenger seat.
9253: "Positive," I replied, though my confidence wavered for a moment. "Olivia needs a chance to make things right. And... I’ve got an idea that could help her."
```

Scoring tags (v2 scored assignment):

```text
SCENE 260 — Hospital exterior — Amber picks him up
Story beat: Amber arrives to drive Alex away from the hospital and agrees to help him give Olivia another chance.
Dialogue focus: Amber
  Amber — recommended choice: Direct. Reason: be clear and practical, not vague praise.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+7; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 261 — Amber's car — Discussion about Olivia (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 260. Amber's car — Discussion about Olivia
> Alex explains his plan to help Olivia rebuild her life. Amber warns him not to be too forgiving.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9256: Amber raised an eyebrow as she pulled out of the parking lot. "I’m still not over the fact that she almost killed you, Alex. You know that, right?"
9259: "I know," I admitted, my tone serious. "But I think that was more about her being scared and lost than anything else. She needs help, and honestly, I think we’re in a position to give it."
9262: Amber sighed, shaking her head. "You’re too forgiving for your own good. If this backfires, don’t say I didn’t warn you."
9265: The drive to Olivia’s place felt longer than usual, though that might’ve been because I kept rehearsing what I wanted to say in my head. By the time we arrived, my stomach was tied in knots.
9268: Amber parked the car and glanced at me. "Want me to come in?"
9271: "Yeah," I said. "But let me talk first. If she gets defensive, I don’t want her thinking you’re here to gang up on her."
9274: Amber smirked. "Fair enough. Lead the way."
```

Scoring tags (v2 scored assignment):

```text
SCENE 261 — Amber's car — Discussion about Olivia
Story beat: Alex explains his plan to help Olivia rebuild her life. Amber warns him not to be too forgiving.
Dialogue focus: Amber
  Amber — recommended choice: Direct. Reason: be clear and practical, not vague praise.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+7; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 262 — Olivia's new apartment — Offering Olivia a career (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 261. Olivia's new apartment — Offering Olivia a career
> Alex and Amber meet Olivia and offer her a chance to work with Amber's company as a fashion consultant.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9277: We knocked on Olivia’s door, and a moment later, she opened it. Her expression shifted from surprise to nervousness when she saw me. "Alex," she said softly, her eyes darting to Amber. "What are you doing here?"
9280: "I wanted to talk," I said, keeping my tone gentle. "Can we come in?"
9283: Olivia hesitated, then stepped aside to let us in. The small basement apartment was tidy, though it still felt worlds away from the lavish mansion she used to live in.
9286: "Look, if this is about—" she started, but I held up a hand.
9289: "It’s not about the accident," I interrupted. "At least, not directly. Olivia, I know things have been hard for you lately. And I know you’ve probably felt like you’ve been spiraling."
9292: She folded her arms, her defenses going up. "I don’t need a lecture, Alex."
9295: "I’m not here to lecture," I said quickly. "I’m here to offer you an opportunity. Amber’s lingerie brand is growing, and I think you’d be an amazing fit as a fashion designer consultant. You’ve got an eye for style, and I know you’ve been looking for a way to get back on your feet. This could be it."
9298: Olivia blinked, stunned. "You’re serious?"
9301: "Dead serious," I said. "Amber wasn’t exactly thrilled about the idea, but I convinced her to hear you out."
9304: Amber stepped forward, her arms crossed but her expression less severe. "It’s true. I wasn’t keen on this, but Alex is convinced you’ve got something to offer. So... consider this a chance to prove him right."
9307: Olivia’s face softened, but then doubt crept into her eyes. "Why would you do this for me? After everything I’ve done... I don’t deserve this."
9310: "Maybe not," I said honestly. "But you’ve got potential, Olivia. And I believe in second chances. Besides, everyone deserves a shot at redemption."
9313: Her eyes glistened as she looked between us. "I... I don’t know what to say."
9316: "Say you’ll think about it," Amber said, her tone more neutral now. "I’m not asking for a miracle. Just effort."
9319: Olivia nodded slowly. "I’ll think about it. Thank you... both of you."
9322: I gave her a small smile. "That’s all I wanted to hear."
9325: As Amber and I left, I couldn’t help but feel a spark of hope.
```

Scoring tags (v2 scored assignment):

```text
SCENE 262 — Olivia's new apartment — Offering Olivia a career
Story beat: Alex and Amber meet Olivia and offer her a chance to work with Amber's company as a fashion consultant.
Dialogue focus: Olivia
  Olivia — recommended choice: Empathetic. Reason: support her autonomy and safety; do not reduce her to her father's money or status (contextual recommendation, unless a specific late-scene hit applies).
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 263 — Amber's car — Leaving Olivia (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 262. Amber's car — Leaving Olivia
> Alex and Amber drive away discussing Olivia and Alex's tendency to give people second chances.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9325: As Amber and I left, I couldn’t help but feel a spark of hope.
9331: Amber and I drove away from Olivia’s place in silence for a few minutes. She tapped her fingers on the steering wheel, clearly deep in thought. Finally, she broke the silence.
9334: "You really think she’s going to take this seriously?" Amber asked, glancing at me sideways.
9337: "I think she wants to," I replied, looking out the window. "She’s been through a lot, Amber. Sometimes people just need someone to believe in them."
9340: Amber shook her head with a small chuckle. "You’re like a walking second chance, you know that? It’s kind of infuriating."
9343: I smiled faintly. "It’s just who I am, I guess. I’ve needed my fair share of second chances too."
9346: "Yeah, but not everyone jumps in front of a car to prove it," she said, her tone light but her eyes serious. "You’re lucky to be alive, Alex. Don’t forget that."
9349: "Trust me," I said softly. "I won’t."
9352: We stopped at a red light, and Amber turned to me, her expression softening. "You know, you’re kind of amazing. It’s not just Olivia you’re helping—you’ve been there for all of us. Sometimes I don’t even know how you keep up."
9355: I laughed, leaning back in the seat. "I’m just trying to do my best. Honestly, I don’t even know if I’m doing it right half the time."
9358: Amber smirked. "Well, you’ve got a pretty good track record so far. Just... don’t forget to take care of yourself too, okay? You can’t help anyone if you burn out."
9361: The light turned green, and she pressed the gas pedal.
9364: As we drove toward my house, my phone buzzed in my pocket. I pulled it out to see a message from Riley: "Hey, just checking in. How’d it go with Olivia? Need me to come over later?"
9367: "Riley’s checking in," I told Amber, holding up the phone.
9370: "Of course she is," Amber said with a laugh. "You’ve got a fan club, Alex. Don’t act surprised."
9373: "More like a support group," I said with a grin as I typed out a quick reply. "It went okay. She said she’d think about it. Thanks for checking in—let’s catch up soon."
9376: By the time we pulled up in front of my house, the weight of the day was starting to settle on me. Amber parked and turned to me again.
9379: "Well," she said, "if you ever need backup for this... Olivia project or anything else, you know where to find me."
9382: "Thanks, Amber," I said sincerely. "That means a lot."
9385: She gave me a playful smirk. "Don’t make it weird, Alex. Just doing my part."
9388: With that, I stepped out of the car and watched her drive off. Standing on the sidewalk, I took a deep breath and let it out slowly. One step at a time—that’s all I could do.
```

Scoring tags (v2 scored assignment):

```text
SCENE 263 — Amber's car — Leaving Olivia
Story beat: Alex and Amber drive away discussing Olivia and Alex's tendency to give people second chances.
Dialogue focus: Amber
  Amber — recommended choice: Direct. Reason: be clear and practical, not vague praise.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+7; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
```

### Scene 264 — Parents' house — Alex is locked out (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 263. Parents' house — Alex is locked out
> Alex discovers that his parents have changed the locks and refuse to let him continue living there. Sarah arrives and offers him a place to stay.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9394: When I reached the front door of my parents' house, something felt off. I tried my key, but it didn’t fit. Confused, I jiggled it again before knocking. Moments later, my dad opened the door, his expression firm.
9397: "What are you doing here?" he asked, crossing his arms.
9400: "I... I live here?" I said hesitantly, gesturing to the house. "What’s going on? The locks are different."
9403: He let out a heavy sigh. "Alex, we told you a few months ago. You’ve had time to get it together, but you haven’t. You can’t stay here anymore."
9406: "What?" I stammered, my mind racing. "I’ve been in the hospital! You didn’t even check on me! I’ve been recovering—"
9409: "Hospital, huh?" my mom said, stepping into view behind my dad. Her tone was skeptical. "Convenient excuse. You've always got one."
9412: "Excuse?" I snapped, anger bubbling up. "I got hit by a car trying to protect someone! Do you even care about what’s been happening to me?"
9415: "You’ve had plenty of time to figure out your life," my dad said, his voice sharp. "We’re done enabling you. You need to learn to stand on your own two feet. This is the real world, Alex."
9418: "But—" I started, only to be cut off.
9421: "No buts," my mom interjected. "You can’t keep running away from responsibility. You’re not a kid anymore."
9424: Before I could respond, a familiar car pulled up behind me. Sarah leaned out the driver’s side window, her face a mix of concern and determination.
9427: "Alex, get in," she said, her tone leaving no room for argument.
9430: I turned back to my parents, but their expressions were set in stone. Without another word, I grabbed my bag and walked to Sarah’s car. She waited until I buckled up before pulling away.
```

Scoring tags (v2 scored assignment):

```text
SCENE 264 — Parents' house — Alex is locked out
Story beat: Alex discovers that his parents have changed the locks and refuse to let him continue living there. Sarah arrives and offers him a place to stay.
Dialogue focus: none established for the seven-flavor waking dialogue wheel.
Choice guidance: No standalone seven-flavor choice is established for this beat. Preserve the scene action and avoid inventing a relationship gain/loss. Where a woman is present in a group scene, use the group-response guidance instead.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 265 — Sarah's car — Taking Alex in (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 264. Sarah's car — Taking Alex in
> Sarah drives Alex away from his parents' house and reassures him that being rejected by his parents does not make him worthless.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9436: "You okay?" she asked after a moment, glancing over at me.
9439: "Not really," I admitted, slumping in the seat. "I can’t believe they just... locked me out. Didn’t even ask about what happened. Just assumed I was slacking off."
9442: Sarah’s grip on the wheel tightened. "That’s cold. You don’t deserve that, Alex."
9445: I sighed. "I’m starting to think I don’t deserve much of anything."
9448: "Hey," Sarah said sharply, shooting me a look. "Don’t start that. You’ve been through hell, and you’re still standing. That’s more than most people can say."
9451: I gave her a faint smile. "Thanks, Sarah."
9454: She pulled into her driveway and parked. "Come on. You can crash here. But first, there’s something I want to show you."
```

Scoring tags (v2 scored assignment):

```text
SCENE 265 — Sarah's car — Taking Alex in
Story beat: Sarah drives Alex away from his parents' house and reassures him that being rejected by his parents does not make him worthless.
Dialogue focus: Sarah
  Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
  Flavor outcome map (all selectable): Flirt=-4; Sigma=+4; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=+7

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 266 — Sarah's living room — Sarah wins the mayoral election (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 265. Sarah's living room — Sarah wins the mayoral election
> Sarah reveals that she has won the mayoral election. Alex celebrates with her as she recognizes his role in helping her reach this point.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9457: I followed her inside, still feeling the weight of the confrontation with my parents. Sarah led me to her living room, where a large screen was mounted on the wall. She grabbed the remote and turned it on, revealing a live broadcast.
9460: "Wait," I said, recognizing the footage. "Is this... the mayoral election?"
9463: Sarah nodded, her eyes fixed on the screen. The tallying was almost complete. Moments later, the results flashed across the screen.
9466: Winner: Sarah Michaels.
9469: "You did it," I whispered, stunned.
9472: Lily’s voice came through Sarah’s phone speaker as she called to celebrate. "Congrats, Sarah! You’re officially the mayor!"
9475: Sarah laughed, tears of joy streaming down her face. "We did it, Lily. We all did it."
9478: When she hung up, Sarah turned to me, her expression soft. "Thank you, Alex. You believed in me when I didn’t know right from wrong."
9481: Before I could respond, she pulled me into a tight hug. We stayed like that for a long moment, her warmth washing over me.
9484: "You’ve been my rock," she said softly, her lips brushing my ear. "I couldn’t have done this without you."
```

Scoring tags (v2 scored assignment):

```text
SCENE 266 — Sarah's living room — Sarah wins the mayoral election
Story beat: Sarah reveals that she has won the mayoral election. Alex celebrates with her as she recognizes his role in helping her reach this point.
Dialogue focus: Sarah
  Sarah — recommended choice: Flirt. Reason: after the election, Flirt is explicitly a hit; keep it mutual and respectful.
  Flavor outcome map (all selectable): Flirt=+10; Sigma=0; Direct=+7; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+4
  Context note: Flirt is now a canon hit after the election; keep the choice respectful and mutual. All flavors remain selectable; apply the numeric ranking above.
Route timing: Sarah has won the mayoral election; this begins the post-election Flirt-hit window for scenes 266–268.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 267 — Sarah's bedroom — Sarah and Alex become intimate (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 266. Sarah's bedroom — Sarah and Alex become intimate
> Sarah and Alex share a deeply personal romantic moment after her victory.

Note: Adult scene; quote as written, no edits.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9487: Her words caught me off guard, and before I could fully process them, she pressed her lips to mine. The kiss started slow but quickly deepened.
9490: "Sarah," I murmured, pulling back slightly, but she silenced me with another kiss.
9493: "You mean so much to me, Alex," she whispered, her hands cupping my face. "Let me show you how much."
9496: The intensity in her gaze left no room for argument. She guided my hands to her body, her breath hitching as I touched her. Everything else melted away as she led me to her bedroom.
9499: When we made it to her chic bedroom, Sarah slowly undressed me. “Oh wow, who would have thought it would be as big as your heart!?” Sarah whispered against my skin as she kissed me. My head fell back as she went to work on me. I was unaware that she was multitasking undressing and giving my senses an overload.
9502: “Oh god! Sarah, I didn't know it could feel like this!”, I uttered in awe. Sarah smirks as she locks eyes with me.
9505: “I'm just getting started!”, Sarah boasts as she pressed herself against me. It didn't take long for Sarah to drain the energy out of me with her devotion. But, even though she drained some energy out of me, the sight of her getting up and turning around to put her head down and hips up rose me again.
9508: Sarah peeked over her shoulder and says, “looks like you're full of surprises. Don’t keep me waiting.”
9511: I got up and moved to join her without hesitation. It was like a fresh crime scene. Instead of blood, passion was everywhere. I'm sure Sarah's neighbors could hear her crying out as I moved with her. “Geez, Sarah you're killing me. You're too good. I don't know how-”, I said through groans.
9514: “No! Don’t stop Alex! I've never felt so alive!”, Sarah interjects as she moved with vigor.
9517: “Are you sure Sarah. If we keep at this-”, I say as I could feel a build up.
9520: “I've never been more sure about something or someone!” Sarah spoke with conviction as she did one more movement of her hips causing me to lose control releasing everything deep within her. As we laid there, Sarah spoke softly, “you're my guiding light, Alex.”
```

Scoring tags (v2 scored assignment):

```text
SCENE 267 — Sarah's bedroom — Sarah and Alex become intimate
Story beat: Sarah and Alex share a deeply personal romantic moment after her victory.
Dialogue focus: Sarah
  Sarah — recommended choice: Flirt. Reason: after the election, Flirt is explicitly a hit; keep it mutual and respectful.
  Flavor outcome map (all selectable): Flirt=+10; Sigma=0; Direct=+7; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+4
  Context note: Flirt is now a canon hit after the election; keep the choice respectful and mutual. All flavors remain selectable; apply the numeric ranking above.

  DATE / SCHEDULED-MEETING ATTENDANCE RULE: If this scene is flagged in-game as a date or scheduled personal meeting, showing up has no automatic bonus; choosing not to show up applies −15 affinity with the woman who expected Alex. Do not apply this penalty to work meetings, public events, group scenes, or dream/combat scenes unless the game explicitly flags them as a date.
```

### Scene 268 — Sarah's bathroom — Morning together (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 267. Sarah's bathroom — Morning together
> The next morning, Sarah and Alex share a private shower before preparing for the day.

Note: Adult scene; quote as written, no edits.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9526: The next morning, I woke up to find Sarah still cuddled against me, her head resting on my chest. She stirred slightly, her eyes fluttering open.
9529: "Good morning," she said sleepily, her voice soft and full of contentment.
9532: "Morning," I replied, brushing a strand of hair from her face.
9535: She smiled, her fingers tracing lazy patterns on my chest. "You’re the best thing that’s ever happened to me, you know that?"
9538: Her words warmed me in a way I hadn’t expected.
9541: "And I’m never letting you go," she added, her tone teasing but her eyes serious.
9544: I didn’t know what the future held, but in that moment, I felt like maybe, just maybe, I was where I belong.
9547: Sarah convinced me to come wash up with her. As Sarah and I stepped into the bathroom, she turned on the water, testing it with her hand until it was just right.
9550: “Come on,” she said, grinning as she gestured for me to join her under the warm stream. Her eyes sparkled mischievously.
9553: I hesitated for a second, but the way she looked at me melted away any reluctance. I stepped in behind her, letting the water cascade over us.
9556: “Here, let me help,” she said, grabbing the soap. She started lathering it in her hands, then ran them across my chest with deliberate, teasing movements.
9559: Her touch was electric, and I couldn’t help but smile. “You’re enjoying this, aren’t you?”
9562: “Of course,” she said, leaning in to steal a quick kiss. “What’s the point of a shower if you don’t have a little fun?”
9565: I chuckled, grabbing the soap from her hands. “Alright, my turn.”
9568: She let out a playful laugh as I began to return the favor, running the soap along her shoulders and arms. The way the water ran over her skin, the way the bubbles clung to her curves—it was impossible not to admire her.
9571: “You’re staring,” she teased, catching my gaze.
9574: “Can you blame me?” I said, smirking.
9577: She leaned in closer, pressing her body against mine. “Well, don’t stop now.”
9580: Before I could respond, she slid her hands lower, her fingers touching me in a way that sent shivers down my spine.
9583: “Sarah,” I managed, my voice half a laugh, half a groan.
9586: “What?” she said innocently, though the glint in her eye gave her away. “I’m just making sure you’re all clean.”
9589: We stayed in the shower longer than necessary, stealing kisses and laughing as we took turns rinsing off the soap. Finally, she shut off the water and grabbed a towel.
9592: “Let’s get you dried off before you catch a cold,” she said, wrapping me in a towel and ruffling my hair playfully.
9595: We dressed quickly, though her sly smirks and lingering glances made it clear she was enjoying every moment.
```

Scoring tags (v2 scored assignment):

```text
SCENE 268 — Sarah's bathroom — Morning together
Story beat: The next morning, Sarah and Alex share a private shower before preparing for the day.
Dialogue focus: Sarah
  Sarah — recommended choice: Flirt. Reason: after the election, Flirt is explicitly a hit; keep it mutual and respectful.
  Flavor outcome map (all selectable): Flirt=+10; Sigma=0; Direct=+7; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+4
  Context note: Flirt is now a canon hit after the election; keep the choice respectful and mutual. All flavors remain selectable; apply the numeric ranking above.

  DATE / SCHEDULED-MEETING ATTENDANCE RULE: If this scene is flagged in-game as a date or scheduled personal meeting, showing up has no automatic bonus; choosing not to show up applies −15 affinity with the woman who expected Alex. Do not apply this penalty to work meetings, public events, group scenes, or dream/combat scenes unless the game explicitly flags them as a date.
```

### Scene 269 — Sarah's car — Taking Alex to Amber (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 268. Sarah's car — Taking Alex to Amber
> Sarah drives Alex to Amber's home while discussing his recovery and upcoming plans.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9598: As we stepped out of the bathroom, my phone buzzed. I checked the screen: it was Amber.
9601: “She wants me to come over,” I said, showing Sarah the message.
9604: Sarah smiled. “Alright, let’s get you there. I need to head to my speech with Lily anyway.”
9607: The drive to Amber’s house was quiet but comfortable. When we pulled up, Sarah leaned over, planting a soft kiss on my cheek.
9610: “Good luck,” she said.
9613: “Thanks,” I replied, stepping out of the car.
```

Scoring tags (v2 scored assignment):

```text
SCENE 269 — Sarah's car — Taking Alex to Amber
Story beat: Sarah drives Alex to Amber's home while discussing his recovery and upcoming plans.
Dialogue focus: Sarah
  Sarah — recommended choice: Empathetic. Reason: recognize the personal cost behind her public resolve.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=+7; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
```

### Scene 270 — Amber's house — The surprise outfit (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 269. Amber's house — The surprise outfit
> Amber, Riley, and Anya reveal the eco-friendly outfit they created for Alex, including the distinctive cane.

Note: Surprise outfit and cane. Adult scene from L9712.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9616: Amber opened the door almost as soon as I knocked, her face lighting up when she saw me. Before I could say anything, she grabbed my hand and pulled me inside, shutting the door behind us.
9619: “I’ve got a surprise for you,” she said, her voice brimming with excitement.
9622: “Surprise?” I asked, curious.
9625: “Come on,” she said, guiding me into the living room.
9628: When we entered, I saw Riley and Anya sitting on the couch, both of them smiling warmly at me.
9631: “This,” Amber said, gesturing to the scene, “is going to be a lot of fun.”
9637: As Riley handed me a neatly wrapped box, I felt a mix of curiosity and apprehension. “What’s this?” I asked, glancing at her, then Amber and Anya.
9640: “Just open it!” Riley urged, practically bouncing in place.
9643: “Yeah,” Amber added, grinning. “Trust me, you’ll love it!”
9646: I carefully unwrapped the present, revealing an intricately designed eco-friendly outfit. The suit jacket was a striking deep green with subtle gold accents, the dress shirt was a soft beige, and the pants and shoes matched perfectly, all exuding an elegant yet sustainable vibe.
9649: “Wow,” I said, genuinely impressed. “This looks... amazing.”
9652: Amber clasped her hands together, beaming. “Olivia and I came up with the idea, but Riley and Anya agreed it would be perfect for you!”
9655: “Wait,” I said, raising an eyebrow. “Olivia helped with this?”
9658: “She did,” Amber said, her grin faltering slightly. “But she thought it was unnecessary to be here. She’s just being shy.”
9661: Riley stepped closer, holding up the jacket. “Well, you’re going to try it on, right?”
9664: “Uh...” I hesitated, glancing between them.
9667: Amber smirked. “Don’t ‘uh’ us. Strip down and put it on!”
9670: “What? Here?” I asked, incredulously.
9673: “Of course here,” Riley chimed in. “We need to see how it looks on you!”
9676: Amber crossed her arms, her grin turning mischievous. “Come on, Alex. Don’t be shy.”
9679: I sighed, realizing I wasn’t getting out of this. Reluctantly, I started taking off my shirt. The moment I did, they all started gawking, their eyes scanning me with an intensity that made me feel a little exposed.
9682: “Damn,” Riley said, letting out a low whistle. “Didn’t know you were hiding all that under there.”
9685: “Focus,” I muttered, slipping into the dress shirt and buttoning it up.
9688: By the time I’d put on the full suit, the three of them clapped enthusiastically.
9691: “You look incredible!” Amber exclaimed.
9694: “Like a modern-day king,” Riley added.
9697: Anya, who had been quiet, stepped forward, holding something behind her back. With a shy smile, she revealed a sleek, eco-friendly cane.
9700: “This,” she said, handing it to me, “completes the look.”
9703: I took the cane, turning it over in my hands. “You guys put so much work into this. I... I don’t know what to say.”
```

Scoring tags (v2 scored assignment):

```text
SCENE 270 — Amber's house — The surprise outfit
Story beat: Amber, Riley, and Anya reveal the eco-friendly outfit they created for Alex, including the distinctive cane.
Dialogue focus: Amber
  Amber — recommended choice: Sigma. Reason: be steady and self-possessed rather than treating her as a project.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+10; Direct=+7; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 271 — Amber's house — The group celebrates Alex (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 270. Amber's house — The group celebrates Alex
> The women celebrate Alex and express how much he means to them.

Note: Adult scene; quote as written, no edits.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9706: “Say you love it,” Amber said. “Because you’re about to test its durability.”
9709: “Durability?” I asked, confused.
9712: Amber and Riley exchanged mischievous glances before, without warning, they started pulling off their own clothes.
9715: “What are you—?”
9718: “Relax,” Amber interrupted, now standing in nothing but custom-made eco-friendly lingerie. “This is all part of the test.”
9721: Riley, similarly undressed, winked. “Let’s see how well this suit holds up under... pressure.”
9724: Even Anya, who initially looked hesitant, sighed and began peeling off her clothes. Though she seemed nervous, she eventually joined the other two, now standing in matching lingerie.
9727: “Guys,” I said, backing up a step, “what is happening right now?”
9730: Amber grinned devilishly. “It’s a party, Alex. Don’t act so surprised.”
9733: Before I could protest, they closed in on me, their hands tugging at my suit jacket. Despite my attempts to resist, their combined enthusiasm was overwhelming.
9736: “Anya,” Riley said, laughing, “you’re not helping enough!”
9739: “I’m trying!” Anya replied, though she started giggling as she got into the groove, assisting in pulling off my pants.
9742: Within moments, I was standing there bare, completely out of breath from laughing and attempting to fend them off.
9745: Amber, Riley, and Anya stood around me, grinning like they’d won some sort of contest.
9748: “Now the real fun begins,” Amber said, her voice low and teasing.
9754: The evening blurred into a whirlwind of passion and laughter. Amber and Riley took turns teasing and pleasing me, their touches and words leaving me breathless. Anya, who seemed hesitant at first, grew bolder as the night went on, her shy demeanor melting away as she joined in with equal enthusiasm.
9757: Riley and Amber worked together, taking their time to worship every inch of me, while Anya straddled my face, her voice trembling with pleasure as she begged for more.
9760: “You’re amazing,” she sang, her hands tangling in my hair as I focused on her.
9763: When it came time for each of them to take their turn riding me, they showered me with praise, their voices blending into a symphony of pleasure.
```

Scoring tags (v2 scored assignment):

```text
SCENE 271 — Amber's house — The group celebrates Alex
Story beat: The women celebrate Alex and express how much he means to them.
Dialogue focus: Amber, Riley, Lily, Anya, Jess, Sarah, Olivia (group response)
  Amber — recommended choice: Sigma. Reason: be steady and self-possessed rather than treating her as a project.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+10; Direct=+7; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
  Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
  Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Context note: Empathetic is required after scene 136. Boundary is a separate extra (+5) and is recommended in the post-overdose route; it should affirm safety and agency rather than take control. All flavors remain selectable; apply the numeric ranking above.
  Anya — recommended choice: Witty. Reason: meet her free-spirited, creative style without mocking her ambitions.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+10; Aggressive=-10; Empathetic=+4
  Jess — recommended choice: Sigma. Reason: show calm confidence and respect her discipline.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=+10; Direct=+7; Deflect=+4; Witty=-10; Aggressive=0; Empathetic=-4
  Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=+10; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+7
  Olivia — recommended choice: Empathetic. Reason: center her agency and avoid money/status pressure; outside specified late scenes this is a contextual recommendation, not a canon-confirmed hit.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
  Group guidance: do not force one tone onto all seven women. Use each woman's separate outcome map; in crisis scenes prioritize safety, consent, evidence, and truthful accountability over flirtation.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 272 — Amber's house — Morning after (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 271. Amber's house — Morning after
> Alex wakes with Amber, Riley, and Anya after their celebration and reflects on how close the group has become.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9766: By the time the sun began to rise, we were all tangled together on Amber's couch which had a roll out bed, a haze of contentment and exhaustion settling over us.
9773: Anya stirred first, her head resting on my chest. “Last night was... something else,” she murmured, her voice thick with sleep.
9776: Amber stretched languidly, a satisfied smile playing on her lips. “I’d say the outfit passed the durability test with flying colors.”
9779: Riley chuckled softly, the sound vibrating against me. “Understatement of the year.”
9782: I couldn’t help but laugh, my arms tightening around them. “You guys are unbelievable.”
9785: Amber propped herself up on one elbow, looking at me seriously for a moment, her playful demeanor fading. “You know we care about you, right? Like, really care.”
9788: I nodded, my throat suddenly tight. “I know. And I care about you guys too. More than I can say.”
9791: Riley leaned over, pressing a soft kiss to my cheek. “Good. Because you’re stuck with us now. No take-backs.”
9794: As the morning light filtered through the windows, I couldn’t help but feel an overwhelming sense of gratitude for the people around me. For the first time in a long time, I felt truly supported, truly loved.
```

Scoring tags (v2 scored assignment):

```text
SCENE 272 — Amber's house — Morning after
Story beat: Alex wakes with Amber, Riley, and Anya after their celebration and reflects on how close the group has become.
Dialogue focus: Amber, Riley, Lily, Anya, Jess, Sarah, Olivia (group response)
  Amber — recommended choice: Sigma. Reason: be steady and self-possessed rather than treating her as a project.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+10; Direct=+7; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
  Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
  Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Context note: Empathetic is required after scene 136. Boundary is a separate extra (+5) and is recommended in the post-overdose route; it should affirm safety and agency rather than take control. All flavors remain selectable; apply the numeric ranking above.
  Anya — recommended choice: Witty. Reason: meet her free-spirited, creative style without mocking her ambitions.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+10; Aggressive=-10; Empathetic=+4
  Jess — recommended choice: Sigma. Reason: show calm confidence and respect her discipline.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=+10; Direct=+7; Deflect=+4; Witty=-10; Aggressive=0; Empathetic=-4
  Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=+10; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+7
  Olivia — recommended choice: Empathetic. Reason: center her agency and avoid money/status pressure; outside specified late scenes this is a contextual recommendation, not a canon-confirmed hit.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
  Group guidance: do not force one tone onto all seven women. Use each woman's separate outcome map; in crisis scenes prioritize safety, consent, evidence, and truthful accountability over flirtation.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 273 — Amber's house — Breakfast (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 272. Amber's house — Breakfast
> Everyone gathers for breakfast and enjoys a rare peaceful domestic moment together.

Note: Adult scene; quote as written, no edits.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9800: The morning sun had barely risen when the four of us decided on breakfast to start the day. Amber insisted on making pancakes, flipping them with expert precision, while Riley brewed a fresh pot of coffee and Anya helped set the table. I leaned back against the counter, watching them work, feeling surprisingly at ease after the whirlwind of the previous night.
9803: Amber plopped a plate of pancakes down in front of me, a mischievous grin plastered on her face. “Eat up, Alex. You’re going to need your energy today.”
9806: “Why do I feel like there’s a hidden meaning behind that?” I chuckled, picking up a fork.
9809: “Oh, you’ll see,” Riley chimed in, winking at Amber over my shoulder.
9812: After breakfast, things took a familiar, heated turn. Amber was the first to make her move, her fingers trailing lightly along my arm as she leaned in close. “Alex,” she purred, her voice dropping an octave. “I think you owe us some morning gratitude.”
9815: “Gratitude?” I asked, raising an eyebrow, though I already knew exactly where this was going.
9818: Amber’s hand moved lower, her eyes sparkling with anticipation. “Mm-hmm.”
9821: One trembling hand reached out, encircling me firmly yet tenderly. The moment her touch met my already standing endowment, a surge of heat radiated through both of us. Her breath quickened, her cheeks flushing a deep pink as she began a slow, rhythmic motion. Her lips parted as she leaned closer, her other hand moving to guide me further into her grasp.
9824: Riley wasn’t one to wait on the sidelines. With a sly grin, she moved to my other side, her fingers dancing along my balls. “Don’t hog all the fun, Amber.”
9827: Amber smirked, stepping back slightly to let Riley take over. Riley’s movements were eager, her hands exploring with an intensity that left me breathless. Each touch drew a soft cry from me, which only fueled her desire.
9830: “Relax, Alex,” Riley whispered, her voice muffled by her position. “We’ve got you.”
9833: Anya, standing off to the side, hesitated. Her cheeks were flushed a deep crimson, and her hands fidgeted nervously at her sides.
9836: Amber noticed her hesitation immediately and gestured for her to step forward. “Come on, Anya. You’ve got this. It’s just us.”
9839: “But I—” Anya started, her voice trailing off into a nervous squeak.
9842: Amber placed a reassuring hand on her shoulder, squeezing gently. “Trust me, you'll love going deeper this time! It feels different when you’re not forced.”
9845: With a deep, shuddering breath, Anya stepped closer, her eyes locking with mine. There was a sudden determination in her gaze as she knelt down, her hands trembling slightly as they moved toward me. Amber leaned in, whispering tips in her ear, guiding her movements with the patience of a mentor.
9848: Anya jiggled slightly as she moved into position, her perky breasts bouncing with each shift. “Okay,” she murmured to herself, more as a mantra than a statement. “I can do this.”
9851: Her lips moved over my endowment cautiously at first, testing the waters, then with growing confidence. She marveled at the task before her, taking it as a personal challenge to please me.
9854: Just as the moment was heating up, a sudden, sharp knock on the door made everyone freeze.
```

Scoring tags (v2 scored assignment):

```text
SCENE 273 — Amber's house — Breakfast
Story beat: Everyone gathers for breakfast and enjoys a rare peaceful domestic moment together.
Dialogue focus: Amber, Riley, Lily, Anya, Jess, Sarah, Olivia (group response)
  Amber — recommended choice: Sigma. Reason: be steady and self-possessed rather than treating her as a project.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+10; Direct=+7; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
  Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
  Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Context note: Empathetic is required after scene 136. Boundary is a separate extra (+5) and is recommended in the post-overdose route; it should affirm safety and agency rather than take control. All flavors remain selectable; apply the numeric ranking above.
  Anya — recommended choice: Deflect. Reason: keep the tone easy and nonjudgmental.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+10; Witty=+7; Aggressive=-10; Empathetic=+4
  Jess — recommended choice: Direct. Reason: be honest and dependable instead of flirting or joking past the issue.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=+10; Deflect=+4; Witty=-10; Aggressive=0; Empathetic=-4
  Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=+10; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+7
  Olivia — recommended choice: Empathetic. Reason: center her agency and avoid money/status pressure; outside specified late scenes this is a contextual recommendation, not a canon-confirmed hit.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
  Group guidance: do not force one tone onto all seven women. Use each woman's separate outcome map; in crisis scenes prioritize safety, consent, evidence, and truthful accountability over flirtation.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 274 — Amber's house — Lily arrives (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 273. Amber's house — Lily arrives
> Lily unexpectedly joins the group, turning the quiet morning into another emotional and romantic gathering.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9857: Riley glanced toward the door, then back at me, a wicked grin spreading across her face. “Who could that be?”
9860: Amber got up to answer, adjusting her robe as she went. She opened the door to reveal Lily standing in the doorway, looking fresh and bright.
9863: Lily raised an eyebrow, glancing past Amber to the scene behind her. “Am I interrupting something?”
9866: Amber laughed, stepping aside to let her in. “Not at all. In fact, you’re just in time for the best part.”
9869: Riley nodded, her grin matching Amber’s. “Come on, Lily. Join the fun.”
9872: Lily hesitated for a moment, then smirked as she closed the door behind her. “You guys are absolutely insane.”
9875: “And you love it,” Amber shot back, pulling her into the room with a laugh.
```

Scoring tags (v2 scored assignment):

```text
SCENE 274 — Amber's house — Lily arrives
Story beat: Lily unexpectedly joins the group, turning the quiet morning into another emotional and romantic gathering.
Dialogue focus: Amber, Riley, Lily, Anya, Jess, Sarah, Olivia (group response)
  Amber — recommended choice: Sigma. Reason: be steady and self-possessed rather than treating her as a project.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+10; Direct=+7; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
  Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
  Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Context note: Empathetic is required after scene 136. Boundary is a separate extra (+5) and is recommended in the post-overdose route; it should affirm safety and agency rather than take control. All flavors remain selectable; apply the numeric ranking above.
  Anya — recommended choice: Deflect. Reason: keep the tone easy and nonjudgmental.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+10; Witty=+7; Aggressive=-10; Empathetic=+4
  Jess — recommended choice: Sigma. Reason: show calm confidence and respect her discipline.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=+10; Direct=+7; Deflect=+4; Witty=-10; Aggressive=0; Empathetic=-4
  Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=+10; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+7
  Olivia — recommended choice: Empathetic. Reason: center her agency and avoid money/status pressure; outside specified late scenes this is a contextual recommendation, not a canon-confirmed hit.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
  Group guidance: do not force one tone onto all seven women. Use each woman's separate outcome map; in crisis scenes prioritize safety, consent, evidence, and truthful accountability over flirtation.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 275 — Amber's house — The group accepts Lily (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 274. Amber's house — The group accepts Lily
> Lily becomes part of the group's final celebration with Alex.

Note: Adult scene; quote as written, no edits.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9878: The energy in the room shifted again, the anticipation thick in the air as Lily stepped forward, her tenderness radiating from her like a warmth. “All right,” she said, her eyes locking with mine. “I hope you're ready, Alex.”
9881: Lily moved toward me slowly, her eyes soft and filled with something both playful and deeply intimate. She began unbuttoning her blouse, letting it slip off her shoulders with a deliberate grace. Her skirt followed, sliding down her legs as she revealed her petite, dainty body inch by inch. The room felt charged as she undressed, her movements sensual but tender, each action steeped in sweetness.
9884: “Don’t look away,” she whispered, her voice teasing yet earnest.
9887: “I’m not,” I said, swallowing hard, unable to take my eyes off her if I tried.
9890: When she finally straddled me, her touch was light at first, her hands trailing up my chest as she leaned in close. “Tell me if it’s too much,” she murmured, her cheeks pink but her gaze unwavering.
9893: Carefully, she aligned us, and I could feel her tensing slightly as she adjusted to fit me. Her breaths quickened, and her nails dug lightly into my shoulders. “You’re... big,” she said with a breathless laugh, her words laced with a mix of awe and humor.
9896: I chuckled softly, placing my hands on her waist to steady her. “You’re perfect, Lily,” I replied, meaning every word.
9899: Lily’s movements were slow and deliberate, her body rising and falling with a rhythm that matched her soft moans. Each moment felt like an eternity, her warmth and sweetness enveloping me entirely.
9902: Afterward, as we lay tangled together, the glow of the morning sun seeped into the room, casting everything in a golden haze. I couldn’t help but feel overwhelmed by the connection we’d shared.
9905: Amber, Riley, and Anya applauded the scene from their spots on the couch. I ushered them over with a weak hand gesture, and they didn't hesitate. I was unbelieveably sore after everything simmered down, the physical and emotional exertion taking its toll. But, I wouldn't have it any other way.
```

Scoring tags (v2 scored assignment):

```text
SCENE 275 — Amber's house — The group accepts Lily
Story beat: Lily becomes part of the group's final celebration with Alex.
Dialogue focus: Amber, Riley, Lily, Anya, Jess, Sarah, Olivia (group response)
  Amber — recommended choice: Sigma. Reason: be steady and self-possessed rather than treating her as a project.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+10; Direct=+7; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
  Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
  Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Context note: Empathetic is required after scene 136. Boundary is a separate extra (+5) and is recommended in the post-overdose route; it should affirm safety and agency rather than take control. All flavors remain selectable; apply the numeric ranking above.
  Anya — recommended choice: Witty. Reason: meet her free-spirited, creative style without mocking her ambitions.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+10; Aggressive=-10; Empathetic=+4
  Jess — recommended choice: Sigma. Reason: show calm confidence and respect her discipline.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=+10; Direct=+7; Deflect=+4; Witty=-10; Aggressive=0; Empathetic=-4
  Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=+10; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+7
  Olivia — recommended choice: Empathetic. Reason: center her agency and avoid money/status pressure; outside specified late scenes this is a contextual recommendation, not a canon-confirmed hit.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
  Group guidance: do not force one tone onto all seven women. Use each woman's separate outcome map; in crisis scenes prioritize safety, consent, evidence, and truthful accountability over flirtation.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 276 — Olympic travel — Heading to Jess's event (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 275. Olympic travel — Heading to Jess's event
> Weeks later, Alex and the women travel together to watch Jess compete in the Olympics.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9911: The next few weeks passed in a blur, each day bringing new moments of closeness with the women I’d grown so fond of. But as the days flew by, one particular event loomed large on the horizon: the Olympics. Jess had been training for months, battling through injury and doubt, and now it was her time to shine.
9914: When the day arrived, the seven of us piled into two cars, with Sarah and Lily driving. Olivia had initially been reluctant to join, still feeling the weight of her past actions, but with a little persuasion—and some well-placed flattery from me—she agreed.
```

Scoring tags (v2 scored assignment):

```text
SCENE 276 — Olympic travel — Heading to Jess's event
Story beat: Weeks later, Alex and the women travel together to watch Jess compete in the Olympics.
Dialogue focus: Jess, Riley, Amber, Lily, Anya, Sarah, Olivia (group response)
  Jess — recommended choice: Direct. Reason: be specific, accountable, and action-oriented; Deflect ranks poorly in the listed training scenes.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=+10; Deflect=+4; Witty=-10; Aggressive=0; Empathetic=-4
  Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
  Amber — recommended choice: Direct. Reason: be clear and practical, not vague praise.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+7; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
  Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Context note: Empathetic is required after scene 136. Boundary is a separate extra (+5) and is recommended in the post-overdose route; it should affirm safety and agency rather than take control. All flavors remain selectable; apply the numeric ranking above.
  Anya — recommended choice: Deflect. Reason: keep the tone easy and nonjudgmental.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+10; Witty=+7; Aggressive=-10; Empathetic=+4
  Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=+10; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+7
  Olivia — recommended choice: Empathetic. Reason: center her agency and avoid money/status pressure; outside specified late scenes this is a contextual recommendation, not a canon-confirmed hit.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
  Group guidance: do not force one tone onto all seven women. Use each woman's separate outcome map; in crisis scenes prioritize safety, consent, evidence, and truthful accountability over flirtation.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 277 — Olympic stadium — Entering the stadium (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 276. Olympic stadium — Entering the stadium
> Alex arrives wearing his eco-friendly suit and using the cane the women gave him.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9917: As we arrived at the stadium, I stepped out of the car wearing my eco-friendly suit, complete with the cane Riley and Amber had given me. The outfit felt great, and the cane had become more of a statement piece than a necessity for my recovering strength.
9920: “You look like a straight-up pimp,” Sarah teased as she walked alongside me, adjusting her own sunglasses.
9923: “Hey, fashion icon,” I shot back, smirking at her.
9926: Amber laughed, linking her arm through mine. “They’re not wrong, though. You’re owning it, regardless.”
```

Scoring tags (v2 scored assignment):

```text
SCENE 277 — Olympic stadium — Entering the stadium
Story beat: Alex arrives wearing his eco-friendly suit and using the cane the women gave him.
Dialogue focus: Jess, Riley, Amber, Lily, Anya, Sarah, Olivia (group response)
  Jess — recommended choice: Direct. Reason: be specific, accountable, and action-oriented; Deflect ranks poorly in the listed training scenes.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=+10; Deflect=+4; Witty=-10; Aggressive=0; Empathetic=-4
  Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
  Amber — recommended choice: Direct. Reason: be clear and practical, not vague praise.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+7; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
  Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Context note: Empathetic is required after scene 136. Boundary is a separate extra (+5) and is recommended in the post-overdose route; it should affirm safety and agency rather than take control. All flavors remain selectable; apply the numeric ranking above.
  Anya — recommended choice: Deflect. Reason: keep the tone easy and nonjudgmental.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+10; Witty=+7; Aggressive=-10; Empathetic=+4
  Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=+10; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+7
  Olivia — recommended choice: Empathetic. Reason: center her agency and avoid money/status pressure; outside specified late scenes this is a contextual recommendation, not a canon-confirmed hit.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
  Group guidance: do not force one tone onto all seven women. Use each woman's separate outcome map; in crisis scenes prioritize safety, consent, evidence, and truthful accountability over flirtation.
```

### Scene 278 — Olympic stadium seating — Watching Jess compete (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 277. Olympic stadium seating — Watching Jess compete
> The group watches Jess compete in her Olympic race, cheering her on despite the pressure created by her injury.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9929: The atmosphere at the Olympics was electric, with crowds cheering and flags waving from every direction. We found our seats near the track, and I could feel the anticipation radiating from everyone as Jess stepped onto the field for her heat.
9932: “She’s got this,” Riley said confidently, leaning forward in her seat, her eyes locked on the track.
9935: The race began, and immediately Jess was in the thick of it. Her stride was powerful, a testament to her training, but I could tell her recent injury was slowing her down slightly. Despite that, she kept pace with the other runners, switching between first, second, and third positions as the race went on.
9938: “Come on, Jess!” Lily shouted, cupping her hands around her mouth to amplify her voice.
9941: We all joined in, our cheers blending with the roar of the crowd. The race was neck-and-neck, every second filled with tension. Jess pushed herself harder and harder, her face a mask of determination mixed with pain as she pushed past her physical limits.
```

Scoring tags (v2 scored assignment):

```text
SCENE 278 — Olympic stadium seating — Watching Jess compete
Story beat: The group watches Jess compete in her Olympic race, cheering her on despite the pressure created by her injury.
Dialogue focus: Jess, Riley, Amber, Lily, Anya, Sarah, Olivia (group response)
  Jess — recommended choice: Direct. Reason: be specific, accountable, and action-oriented; Deflect ranks poorly in the listed training scenes.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=+10; Deflect=+4; Witty=-10; Aggressive=0; Empathetic=-4
  Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
  Amber — recommended choice: Sigma. Reason: be steady and self-possessed rather than treating her as a project.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+10; Direct=+7; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
  Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Context note: Empathetic is required after scene 136. Boundary is a separate extra (+5) and is recommended in the post-overdose route; it should affirm safety and agency rather than take control. All flavors remain selectable; apply the numeric ranking above.
  Anya — recommended choice: Empathetic. Reason: validate her experience and choices; do not reduce her band to a hobby.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Sarah — recommended choice: Empathetic. Reason: recognize the personal cost behind her public resolve.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=+7; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
  Olivia — recommended choice: Empathetic. Reason: center her agency and avoid money/status pressure; outside specified late scenes this is a contextual recommendation, not a canon-confirmed hit.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
  Group guidance: do not force one tone onto all seven women. Use each woman's separate outcome map; in crisis scenes prioritize safety, consent, evidence, and truthful accountability over flirtation.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 279 — Olympic stadium — Jess wins bronze (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 278. Olympic stadium — Jess wins bronze
> Jess finishes third and wins an Olympic bronze medal. Alex and the women celebrate her achievement.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9944: In the end, she crossed the finish line in third place, earning a bronze medal. The stadium erupted in applause, and though she hadn’t won gold, I couldn’t have been prouder.
9947: “She did it,” Anya whispered, her eyes shimmering with unshed emotion.
```

Scoring tags (v2 scored assignment):

```text
SCENE 279 — Olympic stadium — Jess wins bronze
Story beat: Jess finishes third and wins an Olympic bronze medal. Alex and the women celebrate her achievement.
Dialogue focus: Jess, Riley, Amber, Lily, Anya, Sarah, Olivia (group response)
  Jess — recommended choice: Direct. Reason: be specific, accountable, and action-oriented; Deflect ranks poorly in the listed training scenes.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=+10; Deflect=+4; Witty=-10; Aggressive=0; Empathetic=-4
  Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
  Amber — recommended choice: Sigma. Reason: be steady and self-possessed rather than treating her as a project.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+10; Direct=+7; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
  Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Context note: Empathetic is required after scene 136. Boundary is a separate extra (+5) and is recommended in the post-overdose route; it should affirm safety and agency rather than take control. All flavors remain selectable; apply the numeric ranking above.
  Anya — recommended choice: Witty. Reason: meet her free-spirited, creative style without mocking her ambitions.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+10; Aggressive=-10; Empathetic=+4
  Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=+10; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+7
  Olivia — recommended choice: Empathetic. Reason: center her agency and avoid money/status pressure; outside specified late scenes this is a contextual recommendation, not a canon-confirmed hit.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
  Group guidance: do not force one tone onto all seven women. Use each woman's separate outcome map; in crisis scenes prioritize safety, consent, evidence, and truthful accountability over flirtation.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 280 — Olympic stadium — Group celebration (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 279. Olympic stadium — Group celebration
> Jess reunites with everyone and credits the group for helping her reach the Olympics.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9950: Jess ran straight to the stands, her face flushed with exertion and pure joy. She hugged her parents first, tears streaming down her cheeks, before turning her eyes to me.
9953: “Alex!” she cried, throwing her arms around my neck and nearly tackling me.
9956: I hugged her tightly, my voice thick with emotion. “You were incredible, Jess. Bronze or gold, you’re a champion in my eyes.”
9959: “Thank you,” she whispered, pulling back just enough to look at me. Her smile was radiant, her eyes shining with gratitude.
9962: The rest of the group joined in, surrounding Jess with hugs and congratulations. Even Olivia, who had been quiet most of the day, stepped forward to pat Jess on the back with a rare, genuine smile.
9965: “You’ve got guts,” Olivia said, her voice softer than usual.
9968: Jess beamed, her joy infectious as she held up her medal for us all to see. “This is for all of us,” she said, her voice filled with pride. “I couldn’t have done it without you guys.”
9971: The rest of the day was a celebration. We cheered, laughed, and took countless photos, capturing every moment of Jess’s incredible achievement. Even as the sun began to set, the glow of her victory—and the bond we all shared—remained strong.
```

Scoring tags (v2 scored assignment):

```text
SCENE 280 — Olympic stadium — Group celebration
Story beat: Jess reunites with everyone and credits the group for helping her reach the Olympics.
Dialogue focus: Jess, Riley, Amber, Lily, Anya, Sarah, Olivia (group response)
  Jess — recommended choice: Direct. Reason: be specific, accountable, and action-oriented; Deflect ranks poorly in the listed training scenes.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=+10; Deflect=+4; Witty=-10; Aggressive=0; Empathetic=-4
  Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
  Amber — recommended choice: Sigma. Reason: be steady and self-possessed rather than treating her as a project.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+10; Direct=+7; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
  Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Context note: Empathetic is required after scene 136. Boundary is a separate extra (+5) and is recommended in the post-overdose route; it should affirm safety and agency rather than take control. All flavors remain selectable; apply the numeric ranking above.
  Anya — recommended choice: Witty. Reason: meet her free-spirited, creative style without mocking her ambitions.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+10; Aggressive=-10; Empathetic=+4
  Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=+10; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+7
  Olivia — recommended choice: Empathetic. Reason: center her agency and avoid money/status pressure; outside specified late scenes this is a contextual recommendation, not a canon-confirmed hit.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
  Group guidance: do not force one tone onto all seven women. Use each woman's separate outcome map; in crisis scenes prioritize safety, consent, evidence, and truthful accountability over flirtation.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 281 — Lily's car — Beginning the final tour (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 280. Lily's car — Beginning the final tour
> A few weeks later, Lily drives Alex around to visit everyone and show him how much their lives have changed.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9977: I hung out with Jess for a bit before crashing at Lily's place. A few weeks later, life seemed like it couldn’t get better. Lily had offered to drive me around in her new car to catch up with the others, knowing I’d been eager to spend time with all of them.
```

Scoring tags (v2 scored assignment):

```text
SCENE 281 — Lily's car — Beginning the final tour
Story beat: A few weeks later, Lily drives Alex around to visit everyone and show him how much their lives have changed.
Dialogue focus: Lily, Riley, Amber, Anya, Jess, Sarah, Olivia (group response)
  Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Context note: Empathetic is required after scene 136. Boundary is a separate extra (+5) and is recommended in the post-overdose route; it should affirm safety and agency rather than take control. All flavors remain selectable; apply the numeric ranking above.
  Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
  Amber — recommended choice: Direct. Reason: be clear and practical, not vague praise.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+7; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
  Anya — recommended choice: Deflect. Reason: keep the tone easy and nonjudgmental.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+10; Witty=+7; Aggressive=-10; Empathetic=+4
  Jess — recommended choice: Direct. Reason: be honest and dependable instead of flirting or joking past the issue.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=+10; Deflect=+4; Witty=-10; Aggressive=0; Empathetic=-4
  Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=+10; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+7
  Olivia — recommended choice: Empathetic. Reason: center her agency and avoid money/status pressure; outside specified late scenes this is a contextual recommendation, not a canon-confirmed hit.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
  Group guidance: do not force one tone onto all seven women. Use each woman's separate outcome map; in crisis scenes prioritize safety, consent, evidence, and truthful accountability over flirtation.
```

### Scene 282 — Sarah's mayoral office — Visiting Sarah (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 281. Sarah's mayoral office — Visiting Sarah
> Alex visits Sarah at work. She is now fully immersed in her responsibilities as mayor but still takes time to greet him.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9980: Our first stop was Sarah’s office. Even though she was swamped with mayoral duties, she stepped out for a few minutes to greet me with a quick, warm hug. “Sorry I can’t chat long,” she said, her tone apologetic but proud. “This job is no joke, but I wouldn’t trade it for the world.”
9983: “You’re killing it, Sarah,” I said, smiling as she adjusted her blazer. “Don’t work too hard, though.”
9986: She smirked. “I’ll try. Catch you later, Alex!” With that, she hurried back inside, already commanding the room as she went.
9989: From there, Lily and I visited each of the others—Amber at her design studio, where she was deep in a project but took the time to model a new outfit for me; Riley, who was at the gym and insisted I try a few reps on a machine despite my protests; Jess, who was still glowing from her Olympic success; Olivia, who awkwardly but sincerely thanked me for believing in her; and Anya, who showed me some new choreography she’d been working on for her next performance.
```

Scoring tags (v2 scored assignment):

```text
SCENE 282 — Sarah's mayoral office — Visiting Sarah
Story beat: Alex visits Sarah at work. She is now fully immersed in her responsibilities as mayor but still takes time to greet him.
Dialogue focus: Sarah
  Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=+10; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+7

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
  DATE / SCHEDULED-MEETING ATTENDANCE RULE: If this scene is flagged in-game as a date or scheduled personal meeting, showing up has no automatic bonus; choosing not to show up applies −15 affinity with the woman who expected Alex. Do not apply this penalty to work meetings, public events, group scenes, or dream/combat scenes unless the game explicitly flags them as a date.
```

### Scene 283 — Amber's design studio — Visiting Amber (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 282. Amber's design studio — Visiting Amber
> Alex visits Amber while she works on her business. She shows him how much her company has recovered.

Note: L9989 is one paragraph covering the visits to Amber, Riley, Jess, Olivia and Anya (scenes 283-287).

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9989: From there, Lily and I visited each of the others—Amber at her design studio, where she was deep in a project but took the time to model a new outfit for me; Riley, who was at the gym and insisted I try a few reps on a machine despite my protests; Jess, who was still glowing from her Olympic success; Olivia, who awkwardly but sincerely thanked me for believing in her; and Anya, who showed me some new choreography she’d been working on for her next performance.
```

Scoring tags (v2 scored assignment):

```text
SCENE 283 — Amber's design studio — Visiting Amber
Story beat: Alex visits Amber while she works on her business. She shows him how much her company has recovered.
Dialogue focus: Amber
  Amber — recommended choice: Direct. Reason: give concrete, honest feedback on her business; avoid Flirt in investor scenes.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+7; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
  DATE / SCHEDULED-MEETING ATTENDANCE RULE: If this scene is flagged in-game as a date or scheduled personal meeting, showing up has no automatic bonus; choosing not to show up applies −15 affinity with the woman who expected Alex. Do not apply this penalty to work meetings, public events, group scenes, or dream/combat scenes unless the game explicitly flags them as a date.
```

### Scene 284 — Riley's gym — Visiting Riley (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 283. Riley's gym — Visiting Riley
> Alex visits Riley while she works out, and she jokingly tries to convince him to exercise with her.

Note: Same paragraph L9989.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9989: From there, Lily and I visited each of the others—Amber at her design studio, where she was deep in a project but took the time to model a new outfit for me; Riley, who was at the gym and insisted I try a few reps on a machine despite my protests; Jess, who was still glowing from her Olympic success; Olivia, who awkwardly but sincerely thanked me for believing in her; and Anya, who showed me some new choreography she’d been working on for her next performance.
```

Scoring tags (v2 scored assignment):

```text
SCENE 284 — Riley's gym — Visiting Riley
Story beat: Alex visits Riley while she works out, and she jokingly tries to convince him to exercise with her.
Dialogue focus: Riley
  Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
  DATE / SCHEDULED-MEETING ATTENDANCE RULE: If this scene is flagged in-game as a date or scheduled personal meeting, showing up has no automatic bonus; choosing not to show up applies −15 affinity with the woman who expected Alex. Do not apply this penalty to work meetings, public events, group scenes, or dream/combat scenes unless the game explicitly flags them as a date.
```

### Scene 285 — Jess's location — Visiting Jess (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 284. Jess's location — Visiting Jess
> Alex visits Jess after her Olympic success and sees how proud and energized she has become.

Note: Same paragraph L9989.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9989: From there, Lily and I visited each of the others—Amber at her design studio, where she was deep in a project but took the time to model a new outfit for me; Riley, who was at the gym and insisted I try a few reps on a machine despite my protests; Jess, who was still glowing from her Olympic success; Olivia, who awkwardly but sincerely thanked me for believing in her; and Anya, who showed me some new choreography she’d been working on for her next performance.
```

Scoring tags (v2 scored assignment):

```text
SCENE 285 — Jess's location — Visiting Jess
Story beat: Alex visits Jess after her Olympic success and sees how proud and energized she has become.
Dialogue focus: Jess
  Jess — recommended choice: Direct. Reason: be specific, accountable, and action-oriented; Deflect ranks poorly in the listed training scenes.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=+10; Deflect=+4; Witty=-10; Aggressive=0; Empathetic=-4

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
  DATE / SCHEDULED-MEETING ATTENDANCE RULE: If this scene is flagged in-game as a date or scheduled personal meeting, showing up has no automatic bonus; choosing not to show up applies −15 affinity with the woman who expected Alex. Do not apply this penalty to work meetings, public events, group scenes, or dream/combat scenes unless the game explicitly flags them as a date.
```

### Scene 286 — Olivia's place — Visiting Olivia (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 285. Olivia's place — Visiting Olivia
> Olivia sincerely thanks Alex for believing in her and helping her rebuild her life.

Note: Same paragraph L9989: Olivia awkwardly but sincerely thanked me for believing in her. Dual turn-away variant: approved ADAPTED line LOC_S286_OLIVIA_AFTER_TURNAWAY_01 (below).

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9989: From there, Lily and I visited each of the others—Amber at her design studio, where she was deep in a project but took the time to model a new outfit for me; Riley, who was at the gym and insisted I try a few reps on a machine despite my protests; Jess, who was still glowing from her Olympic success; Olivia, who awkwardly but sincerely thanked me for believing in her; and Anya, who showed me some new choreography she’d been working on for her next performance.
```

Scoring tags (v2 scored assignment):

```text
SCENE 286 — Olivia's place — Visiting Olivia
Story beat: Olivia sincerely thanks Alex for believing in her and helping her rebuild her life.
Dialogue focus: Olivia
  Olivia — recommended choice: Empathetic. Reason: canon explicitly makes Empathetic a hit in this later vulnerable/choice-focused stretch.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=+7; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
  Context note: Direct and Empathetic are originally favored response(s). Center her autonomy, not her father's money or status. All flavors remain selectable; apply the numeric ranking above.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
  DATE / SCHEDULED-MEETING ATTENDANCE RULE: If this scene is flagged in-game as a date or scheduled personal meeting, showing up has no automatic bonus; choosing not to show up applies −15 affinity with the woman who expected Alex. Do not apply this penalty to work meetings, public events, group scenes, or dream/combat scenes unless the game explicitly flags them as a date.
```

### Scene 287 — Anya's place — Visiting Anya (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 286. Anya's place — Visiting Anya
> Anya shows Alex new choreography and demonstrates that she has begun reclaiming her creative independence.

Note: Same paragraph L9989.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9989: From there, Lily and I visited each of the others—Amber at her design studio, where she was deep in a project but took the time to model a new outfit for me; Riley, who was at the gym and insisted I try a few reps on a machine despite my protests; Jess, who was still glowing from her Olympic success; Olivia, who awkwardly but sincerely thanked me for believing in her; and Anya, who showed me some new choreography she’d been working on for her next performance.
```

Scoring tags (v2 scored assignment):

```text
SCENE 287 — Anya's place — Visiting Anya
Story beat: Anya shows Alex new choreography and demonstrates that she has begun reclaiming her creative independence.
Dialogue focus: Anya
  Anya — recommended choice: Deflect. Reason: keep the tone easy and nonjudgmental.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+10; Witty=+7; Aggressive=-10; Empathetic=+4

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
  DATE / SCHEDULED-MEETING ATTENDANCE RULE: If this scene is flagged in-game as a date or scheduled personal meeting, showing up has no automatic bonus; choosing not to show up applies −15 affinity with the woman who expected Alex. Do not apply this penalty to work meetings, public events, group scenes, or dream/combat scenes unless the game explicitly flags them as a date.
```

### Scene 288 — New house exterior — The final surprise (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 287. New house exterior — The final surprise
> Lily drives Alex to a house he doesn't recognize. The other women are waiting outside and reveal that they have bought the house for him.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
9992: By the time we’d made the rounds, the sun was starting to dip low in the sky. Lily pulled the car to a stop in front of a house I didn’t recognize.
9995: “What’s this?” I asked, glancing at her curiously.
9998: She grinned mischievously. “You’ll see. Come on.”
10001: I stepped out of the car and froze. Standing in front of the house were Amber, Riley, Jess, Olivia, and Anya, all with wide smiles. The house was modest but charming, with a welcoming front porch and a neatly trimmed lawn.
10004: “Welcome to your new house, Alex!” they all shouted in unison, throwing their hands up.
10007: “What?” I stammered, completely caught off guard. “My... what?”
10010: Lily stepped closer, placing a hand on my shoulder. “We all pitched in a little to buy this house for you,” she said, her voice soft and filled with emotion.
10013: My legs felt like they were going to give out as I processed what she’d just said. “You... you bought me a house?” I asked, my voice cracking.
10016: Amber stepped forward, her usual teasing grin softened by genuine warmth. “We wanted to do something to thank you for everything you’ve done for us,” she said simply.
10019: “You’ve been there for each of us when no one else was,” Riley added, stepping up beside Amber. “Now it’s our turn to do something for you.”
10022: I sat back down in Lily’s car, overwhelmed by the sheer magnitude of the gesture. Tears spilled down my cheeks as I thought back on everything—helping each of these incredible women, battling through the dream world, and Alexa’s sacrifice. It all led to this moment.
```

Scoring tags (v2 scored assignment):

```text
SCENE 288 — New house exterior — The final surprise
Story beat: Lily drives Alex to a house he doesn't recognize. The other women are waiting outside and reveal that they have bought the house for him.
Dialogue focus: Riley, Amber, Lily, Anya, Jess, Sarah, Olivia (group response)
  Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
  Amber — recommended choice: Direct. Reason: be clear and practical, not vague praise.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+7; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
  Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Context note: Empathetic is required after scene 136. Boundary is a separate extra (+5) and is recommended in the post-overdose route; it should affirm safety and agency rather than take control. All flavors remain selectable; apply the numeric ranking above.
  Anya — recommended choice: Empathetic. Reason: validate her experience and choices; do not reduce her band to a hobby.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Jess — recommended choice: Direct. Reason: be honest and dependable instead of flirting or joking past the issue.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=+10; Deflect=+4; Witty=-10; Aggressive=0; Empathetic=-4
  Sarah — recommended choice: Empathetic. Reason: recognize the personal cost behind her public resolve.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=+7; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
  Olivia — recommended choice: Empathetic. Reason: center her agency and avoid money/status pressure; outside specified late scenes this is a contextual recommendation, not a canon-confirmed hit.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
  Group guidance: do not force one tone onto all seven women. Use each woman's separate outcome map; in crisis scenes prioritize safety, consent, evidence, and truthful accountability over flirtation.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 289 — New house front door — Alex receives the key (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 288. New house front door — Alex receives the key
> The women explain that they pooled their resources to give Alex a permanent home of his own.

Note: Approximate split: the key handover is L10040.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
10025: “You guys...” I whispered, unable to finish the sentence.
10028: Amber waved her hand dismissively. “Oh no, you don’t. Don’t go getting all sentimental on us yet. You haven’t even seen the inside!”
10031: “Yeah!” Riley chimed in, laughing. “Come on, we didn’t spend all this time decorating for nothing.”
10034: Anya and Lily each took one of my arms, helping me out of the car as I tried to compose myself. Anya gave me a soft, heartfelt hug. “You deserve this, Alex. Truly.”
10037: Lily hugged me next, holding me close for a moment before pulling back with a smile. “We all believe in you, Alex. We wanted you to have a place that was yours.”
10040: Together, we walked up to the front door. Amber handed me the key with a wink. “Go on, open it.”
```

Scoring tags (v2 scored assignment):

```text
SCENE 289 — New house front door — Alex receives the key
Story beat: The women explain that they pooled their resources to give Alex a permanent home of his own.
Dialogue focus: Riley, Amber, Lily, Anya, Jess, Sarah, Olivia (group response)
  Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
  Amber — recommended choice: Direct. Reason: be clear and practical, not vague praise.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+7; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
  Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Context note: Empathetic is required after scene 136. Boundary is a separate extra (+5) and is recommended in the post-overdose route; it should affirm safety and agency rather than take control. All flavors remain selectable; apply the numeric ranking above.
  Anya — recommended choice: Deflect. Reason: keep the tone easy and nonjudgmental.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+10; Witty=+7; Aggressive=-10; Empathetic=+4
  Jess — recommended choice: Direct. Reason: be honest and dependable instead of flirting or joking past the issue.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=+10; Deflect=+4; Witty=-10; Aggressive=0; Empathetic=-4
  Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=+10; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+7
  Olivia — recommended choice: Empathetic. Reason: center her agency and avoid money/status pressure; outside specified late scenes this is a contextual recommendation, not a canon-confirmed hit.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
  Group guidance: do not force one tone onto all seven women. Use each woman's separate outcome map; in crisis scenes prioritize safety, consent, evidence, and truthful accountability over flirtation.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 290 — New house interior — Entering his new home (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 289. New house interior — Entering his new home
> Alex opens the door and discovers the warm, carefully decorated interior.

Note: Approximate split.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
10043: With shaky hands, I slid the key into the lock and turned it. The door creaked open, revealing a cozy interior. The walls were painted in warm, inviting tones, and the furniture was simple but stylish, clearly chosen with care.
10046: “Whoa...” I breathed, stepping inside, the smell of fresh paint and new carpet filling my nose.
10049: Jess bounded up beside me, grinning like a kid. “We all helped pick everything out. Amber handled most of the design stuff, of course.”
```

Scoring tags (v2 scored assignment):

```text
SCENE 290 — New house interior — Entering his new home
Story beat: Alex opens the door and discovers the warm, carefully decorated interior.
Dialogue focus: Riley, Amber, Lily, Anya, Jess, Sarah, Olivia (group response)
  Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
  Amber — recommended choice: Direct. Reason: be clear and practical, not vague praise.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+7; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
  Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Context note: Empathetic is required after scene 136. Boundary is a separate extra (+5) and is recommended in the post-overdose route; it should affirm safety and agency rather than take control. All flavors remain selectable; apply the numeric ranking above.
  Anya — recommended choice: Deflect. Reason: keep the tone easy and nonjudgmental.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+10; Witty=+7; Aggressive=-10; Empathetic=+4
  Jess — recommended choice: Direct. Reason: be honest and dependable instead of flirting or joking past the issue.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=+10; Deflect=+4; Witty=-10; Aggressive=0; Empathetic=-4
  Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=+10; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+7
  Olivia — recommended choice: Empathetic. Reason: center her agency and avoid money/status pressure; outside specified late scenes this is a contextual recommendation, not a canon-confirmed hit.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
  Group guidance: do not force one tone onto all seven women. Use each woman's separate outcome map; in crisis scenes prioritize safety, consent, evidence, and truthful accountability over flirtation.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 291 — New house living room — Everyone explains their contribution (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 290. New house living room — Everyone explains their contribution
> Each woman explains how she helped create the home. Alex realizes that the people he spent the story helping have now created a future for him.

Note: Approximate split: contributions at L10052-10061, thanks at L10064.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
10052: “Don’t forget the eco-friendly touches!” Amber said, nudging me playfully in the ribs. “I made sure of that. Sustainable and stylish.”
10055: Olivia stood by the kitchen doorway, looking uncharacteristically shy. “I... helped with the budget,” she said softly, gesturing around. “Made sure we got the best deal.”
10058: Riley plopped down on the couch, stretching her arms out along the back. “And I made sure it was comfy enough for all of us to crash here if we want to,” she joked, earning laughs from everyone.
10061: Anya twirled in the living room, her joy infectious. “This place is perfect for you, Alex. It really is.”
10064: I turned to face them, my heart so full it felt like it might burst. “I don’t even know what to say. This is... unbelievable. Thank you. All of you. You didn’t have to do this.”
10067: Amber grinned. “Don’t thank us yet. You’ve still got one more surprise.”
```

Scoring tags (v2 scored assignment):

```text
SCENE 291 — New house living room — Everyone explains their contribution
Story beat: Each woman explains how she helped create the home. Alex realizes that the people he spent the story helping have now created a future for him.
Dialogue focus: Riley, Amber, Lily, Anya, Jess, Sarah, Olivia (group response)
  Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
  Amber — recommended choice: Direct. Reason: be clear and practical, not vague praise.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+7; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
  Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Context note: Empathetic is required after scene 136. Boundary is a separate extra (+5) and is recommended in the post-overdose route; it should affirm safety and agency rather than take control. All flavors remain selectable; apply the numeric ranking above.
  Anya — recommended choice: Deflect. Reason: keep the tone easy and nonjudgmental.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+10; Witty=+7; Aggressive=-10; Empathetic=+4
  Jess — recommended choice: Direct. Reason: be honest and dependable instead of flirting or joking past the issue.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=+10; Deflect=+4; Witty=-10; Aggressive=0; Empathetic=-4
  Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=+10; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+7
  Olivia — recommended choice: Empathetic. Reason: center her agency and avoid money/status pressure; outside specified late scenes this is a contextual recommendation, not a canon-confirmed hit.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
  Group guidance: do not force one tone onto all seven women. Use each woman's separate outcome map; in crisis scenes prioritize safety, consent, evidence, and truthful accountability over flirtation.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
    Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 292 — New house living room — The final celebration (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 291. New house living room — The final celebration
> The women surprise Alex with a "Welcome Home" cake. Everyone laughs and celebrates together.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
10070: Before I could ask what she meant, Lily appeared from the kitchen holding a cake with “Welcome Home” written in elegant frosting across the top. Everyone started cheering as I laughed, shaking my head at how over-the-top and generous they were.
```

Scoring tags (v2 scored assignment):

```text
SCENE 292 — New house living room — The final celebration
Story beat: The women surprise Alex with a "Welcome Home" cake. Everyone laughs and celebrates together.
Dialogue focus: Riley, Amber, Lily, Anya, Jess, Sarah, Olivia (group response)
  Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
  Amber — recommended choice: Sigma. Reason: be steady and self-possessed rather than treating her as a project.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+10; Direct=+7; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
  Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Context note: Empathetic is required after scene 136. Boundary is a separate extra (+5) and is recommended in the post-overdose route; it should affirm safety and agency rather than take control. All flavors remain selectable; apply the numeric ranking above.
  Anya — recommended choice: Witty. Reason: meet her free-spirited, creative style without mocking her ambitions.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+10; Aggressive=-10; Empathetic=+4
  Jess — recommended choice: Sigma. Reason: show calm confidence and respect her discipline.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=+10; Direct=+7; Deflect=+4; Witty=-10; Aggressive=0; Empathetic=-4
  Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=+10; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+7
  Olivia — recommended choice: Empathetic. Reason: center her agency and avoid money/status pressure; outside specified late scenes this is a contextual recommendation, not a canon-confirmed hit.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
  Group guidance: do not force one tone onto all seven women. Use each woman's separate outcome map; in crisis scenes prioritize safety, consent, evidence, and truthful accountability over flirtation.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
```

### Scene 293 — New house living room — Alex's new family (Act X) — VERBATIM CANON

Beat (VERBATIM CANON, `WCD_Story_Beats.txt`):

> 292. New house living room — Alex's new family
> Alex finally realizes that the thing he had been searching for wasn't simply money, career success, or romantic validation. He had found a family and a place where he genuinely belonged.

Prose (VERBATIM CANON, `WCD_Story_Prose.txt`, line numbers at left):

```text
10073: That night, as we sat together eating cake and laughing in the living room of my new home, I felt like I’d finally found something I hadn’t realized I’d been searching for my entire life... a family. These women had changed my life in ways I never expected, challenging me, supporting me, and now, giving me a fresh start.
10076: I felt at home in their company, and for the first time in a long time, I felt like I was exactly where I was meant to be.
```

Scoring tags (v2 scored assignment):

```text
SCENE 293 — New house living room — Alex's new family
Story beat: Alex finally realizes that the thing he had been searching for wasn't simply money, career success, or romantic validation. He had found a family and a place where he genuinely belonged.
Dialogue focus: Riley, Amber, Lily, Anya, Jess, Sarah, Olivia (group response)
  Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
  Amber — recommended choice: Direct. Reason: be clear and practical, not vague praise.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=+7; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
  Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Context note: Empathetic is required after scene 136. Boundary is a separate extra (+5) and is recommended in the post-overdose route; it should affirm safety and agency rather than take control. All flavors remain selectable; apply the numeric ranking above.
  Anya — recommended choice: Empathetic. Reason: validate her experience and choices; do not reduce her band to a hobby.
  Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
  Jess — recommended choice: Direct. Reason: be honest and dependable instead of flirting or joking past the issue.
  Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=+10; Deflect=+4; Witty=-10; Aggressive=0; Empathetic=-4
  Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
  Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=+10; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+7
  Olivia — recommended choice: Empathetic. Reason: center her agency and avoid money/status pressure; outside specified late scenes this is a contextual recommendation, not a canon-confirmed hit.
  Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=-7; Deflect=0; Witty=-4; Aggressive=-10; Empathetic=+10
  Group guidance: do not force one tone onto all seven women. Use each woman's separate outcome map; in crisis scenes prioritize safety, consent, evidence, and truthful accountability over flirtation.
Ending note: no single flavor should overwrite the group-ending logic. Endings depend on individual affinity/flags; 90 affinity is required for a woman's ending slide, not all seven.

  OPTIONAL AFFINITY POP-UP (separate from the dialogue flavor wheel):
    Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
    Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.

## Part 3 — Alexa choice, Hold on branch, scene 286 variant, and the 25 endings

### Tasks 81–82: Alexa sacrifice choice (scenes 253–255)

Canon (`WCD_Canon_Rulings.md` §1 and §5, user decisions Oct 18, 2026, via Game Master):

> Death, cosmic: Alexa must be spent into the heart. This is a story end, not a damage number.
> Death, cosmic: spending Alexa is a player choice (Let her go / Hold on), offered after Death's line "Do you accept the fragility of life, or will you cling to what must be let go?" Let her go is the canon path and the only path to TRUE. Hold on is a valid story end, not a loss and not a game over.

> Heart is immune until Alexa is spent. After she is spent, the heart has DEF 0 and the next Weave strike or iron-rod hit ends the fight.
> If Alex chooses Hold on, Alexa is not spent and the heart stays immune. Alex gets up to three turns. Every hit shows "immune", and Death does not attack. Then the fight ends as a story end with no damage dealt and no win. Death takes the toll it named at the barge: Alex loses his memories of the dream world, and his coma runs two weeks longer. Grant no dream XP, no Dreamstone, no journal line and no cosmic reward. Keep levels and Dreamstones already owned; canon has no loot loss. Alexa survives as a silent ember. Set flags ALEXA_CHOICE=hold, TRUE_LOCKED, DEATH_TOLL_TAKEN, COMA_EXTENDED_WEEKS=2, ALEXA_EMBER. Do not set COSMIC_REWARD_GRANTED. The affinity toll is in GDD §7.1(h).

Locked toll and selector (GDD §7.1(h), user decision Oct 18, 2026): each woman's **positive** affinity is cut by 15%, rounded toward 0, floored at 0; negative affinity untouched; the dream journal is wiped. After Refuse the selector runs SIGMA > LONER > LOSER > per-woman (TRUE excluded). "Stays asleep" is a LOSER text variant that replaces scenes 288–293; its trigger is a Game Master ruling pending the user: all seven women Bad (≤ −150) after the Refuse toll.

Choice prompt: the canon gives the two option names, **Let her go** and **Hold on**. Any prompt framing text beyond Death's question is not canon.

**GAP — Hold on branch prose.** The canon defines the Hold on mechanics and flags, but no canon prose exists for the Hold on scene, the toll narration, the two-week coma, or the "stays asleep" epilogue. The earlier Story Editor draft (`/workspace/story-health/wcd-alexa-choice-252-254.md`, §3) contains proposed lines for these; they are DRAFT, not canon, and are not reproduced here as text to ship. Gabriel needs to approve Hold-on text (or approve shipping it with mechanics/flags only and canon lines reused) before Muse writes it. `docs/story/canon-draft-alexa-refuse.md` is the same proposal and is marked "not yet in WCD_Canon_Rulings.md", but the ruling text above is now in the canon file.

Open items that stay open: whether a manual save from before 253–255 can undo Hold on (`ENDINGS_CONFIG.refuseReversibleFromManualSave`, default false).

### Task 84: scene 286 Olivia dual turn-away variant

Approved (user, Nov 29, 2026, 6:25 PM CT: "soften it after both turn-aways"), from `docs/story-packs/v4.3.3_handoff/loc/en.later_gates.v4_3_3.json`:

- `LOC_S286_OLIVIA_AFTER_TURNAWAY_01` (ADAPTED, user approved): "Don't make a thing of it. I told you to go. Twice. You came back anyway. That's… noted."
- Used only when both `olivia_repair_turnaway` (197) and `olivia_home_turnaway` (205) are set. Otherwise play the standard canon text (PROSE L9989).

### Tasks 86–90: the 25 endings

Locked rules (Canon §6, GDD §7.1):

- 25 endings: Good / Neutral / Bad for each of the seven women (21), plus TRUE, LOSER, SIGMA, LONER.
- Per-woman bands: Good ≥ +290; Bad ≤ −150; Neutral −149 .. +289.
- TRUE: Let her go at 253–255 AND all seven women ≥ +320.
- Priority: TRUE > SIGMA > LONER > LOSER > per-woman. After Hold on: SIGMA > LONER > LOSER > per-woman.
- Per-woman tier: the highest-affinity woman gets her own Good, Neutral or Bad ending ("anyBand"); ties go to the woman Alex met first (both locked, user, Oct 18, 2026).
- Riley's canon pick gets +1.5; no other woman has a canon bonus.

**GAP — ending prose.** The story prose and beats are one linear path with one ending: the group finale at scenes 288–293 (PROSE L9992–10076). There is **no canon epilogue text** for any per-woman Good, Neutral or Bad ending, and none for SIGMA, LONER, LOSER or "stays asleep". Story Batch 1 tasks 86–88 ask for "canon epilogue scripts", but none exist in `WCD_Story_Prose.txt`, `WCD_Story_Beats.txt`, the canon rulings, or the story packs. Do not invent them. Until Gabriel approves ending text, Muse can wire the selector, thresholds, priority, flags and summary cards, and use the canon finale (288–293) as the TRUE / group epilogue text.

Canon material each ending can draw on (beats only, not epilogue text):

| Ending | Canon anchor |
|---|---|
| TRUE | Scenes 288–293 finale, PROSE L9992–10076; beat 292 "a family and a place" |
| Riley Good/Neutral/Bad | Scene 284 gym visit (PROSE L9989); viral video 152; nightmare 180 |
| Amber | Scene 283 studio visit (PROSE L9989); collateral ultimatum 130 |
| Lily | Scene 281 tour start (PROSE L9977); chocolate 66; nightmare 184 |
| Anya | Scene 287 visit (PROSE L9989); Stefan arc 158–164 |
| Jess | Scenes 276–280 Olympics (PROSE L9911–9971); cleared call 192 |
| Sarah | Scenes 266, 282 (PROSE L9457–9484, L9980–9986) |
| Olivia | Scenes 262, 286 (PROSE L9277–9325, L9989) |
| SIGMA / LONER / LOSER | No canon text. Thresholds are GDD-author proposals kept in `ENDINGS_CONFIG` / `SPECIAL_RULES` (SIGMA $300k; LONER ≥ 50% dream days or ≥ 10 no-shows/Leaves; LOSER day 365). Pending Gabriel. |

### Tasks 91–100

These are flow, UI and QA tasks. They need no new prose beyond the items above. Ending badges and locked titles in the Journal should stay spoiler-safe and must not quote unapproved ending text.

## Source availability for Muse

- In the repo on `main` (`2d696ed`): `docs/story-packs/act2_v1_1b/` (scenes 38–77 scripts and loc, including stub scenes 60, 64, 65, 66, 67), `docs/story-packs/v4.3.3_handoff/` (turn-aways, Lily 138 bridge, Olivia 286 variant), `docs/story/` canon specs.
- Added after `2d696ed`: `docs/story-packs/act1_v4_2b/WCD_Act1_script.v4_2b.md` (commit `bb0037d`, Dec 26, 2026, 1:05 PM CT) — Act I scenes 1–37, including stub scenes 8, 13, 15, 18, 19, 21, 22, 25, 26, 27, 36. The matching `loc/en.act1.v4_2b.json` (910 strings) is still local only at `/workspace/research/wcd-scenes/v4.2b/loc/`.
- Raw `WCD_Story_Prose.txt` and `WCD_Story_Beats.txt` stay out of the public repo (read-only originals in the private archive). The excerpts above are for Muse's implementation reference.
