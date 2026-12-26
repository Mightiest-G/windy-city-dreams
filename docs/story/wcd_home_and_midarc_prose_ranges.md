# WCD home-gate and mid-arc canon prose ranges (scenes 77-216)

- Prepared by: Story Editor, 2026-12-26 (America/Chicago)
- For: Muse, to replace the home-gate placeholders in `src/game/content.ts:795-800` at `64ed5b5` ("Scene 83/93/134/166 pass prose pending extraction") and to wire Acts III-VIII.
- Repo baseline: `Mightiest-G/windy-city-dreams` `main` @ `64ed5b5`.
- Sources (read-only): `WCD_Story_Prose.txt` (the repo copy `docs/story/WCD_Story_Prose.txt` is identical except for a UTF-8 BOM, so line numbers match), `WCD_Story_Beats.txt`, `WCD_Scene_List_293.txt`, `WCD_291_Scene_Dialogue_Assignment_v2_scored.txt`, `docs/story-packs/v4.3.3_handoff/` (`GATE_TURNAWAY_SPEC_v4_3_3.md`, `loc/en.later_gates.v4_3_3.json`).
- Verification: every prose line quoted below was copied by script from `WCD_Story_Prose.txt` at the stated line number, and every turn-away line was copied from the v4.3.3 loc file. Nothing here is new prose.

## How to read the ranges

- `WCD_Story_Prose.txt` has no scene markers. It separates passages with `***` lines. Ranges below are the prose passage for each scene, bounded by those separators; where one passage covers several scenes, the internal split is placed at the line where the next scene's beat begins and is marked "approximate" or "shares".
- Line numbers count every line of the file, including blank lines. Blank lines and `***` separators inside a range are omitted from the quotes.
- Prose order is not always scene order: scenes 156-157 appear in the prose before 146-149, and scene 192 (Jess's call) appears inside the Lily/Riley passage after the Amber scenes. Wire by scene number, not by file order.
- Speaker labels: the prose mostly uses bare quotation marks. Keep the prose text verbatim; attribute speakers from context only where the prose itself names them (for example `Amber: "..."`). Do not add speaker names into the text.
- Wheel lines: the prose gives only the canon pick. Other flavor lines are not in the prose; keep them unwritten (GAP) unless an approved pack supplies them. ADAPTED lines stay pending Gabriel.

## Part 1 - Home gates 83, 93, 134, 166 (tasks 146-149)

Common gate rules (v4.3.3 spec section 1): check her affinity alone when the gate scene starts; home gate is >= +20. Pass: the scene plays in full with wheel and pop-ups, then same-visit follow-ons; set `<w>_home_done` and `<w>_home_played`. Fail: a three-line turn-away at the same location (two hers, one Alex narration), no wheel, no pop-up, affinity change 0, not a Leave and not a no-show, time slot consumed; set `<w>_home_done` and `<w>_home_turnaway`; skip the listed follow-ons (a skipped scene scores nobody); no reopen, retry, or make-up. Old saves are not grandfathered (Dec 19).

### Scene 83 - Amber's studio apartment — Pitch preparation  (`amber_home`, Amber home, >= +20)

- Canon beat (`WCD_Story_Beats.txt` L515): **83. Amber's studio apartment — Pitch preparation** - Alex and Amber refine her presentation. Amber begins recognizing that Alex has a surprisingly useful instinct for presentation and strategy.
- `WCD_Story_Prose.txt` pass-path range: **L3575-L3593**. Amber home gate (pass path).
- Turn-away skips: none (84 is Sarah's speech). Still plays after a turn-away: -.
- Flags: pass `amber_home_done` + `amber_home_played`; turn-away `amber_home_done` + `amber_home_turnaway`.
- v2 scoring (`WCD_291_Scene_Dialogue_Assignment_v2_scored.txt` L616):
  - L618: Dialogue focus: Amber
  - L619: Amber — recommended choice: Direct. Reason: give concrete, honest feedback on her business; avoid Flirt in investor scenes.
  - L620: Flavor outcome map (all selectable): Flirt=+4; Sigma=+7; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
  - L623: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
  - L624: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Turn-away lines (v4.3.3, ADAPTED, Story Editor writing approved in the later-gates package):
  - `LOC_S083_AMBER_TURNAWAY_01`: I have a pitch in forty-eight hours and zero minutes for whatever this is.
  - `LOC_S083_AMBER_TURNAWAY_02`: I don't have a slot for useful, and I don't have one for you.
  - `LOC_S083_ALEX_TURNAWAY_03`: She was typing again before the door finished shutting.

Pass-path prose (verbatim):

```text
L3575: By late morning, I was at Amber’s studio apartment, sitting cross-legged on her floor while we fine-tuned her presentation slides.
L3578: "Do you think the green tones are too much? Maybe I should go for something neutral."
L3581: "Stick with the green. It ties into your eco-friendly brand. Plus, it makes you stand out."
L3584: She stopped pacing and gave me a genuine smile, her usual fiery energy softening.
L3587: "You know, for a guy who lives in his parents’ basement, you’re surprisingly insightful."
L3590: "Thanks, I think?"
L3593: She laughed, and for a moment, the stress of the pitch seemed to melt away.
```

Note: L3707-L3734 ("After our brainstorming session, I headed to Amber's place...") is scene 88, Amber's product review, not scene 83. Do not use it for the 83 pass path.

### Scene 93 - Sarah's house — Celebration  (`sarah_home`, Sarah home, >= +20)

- Canon beat (`WCD_Story_Beats.txt` L575): **93. Sarah's house — Celebration** - Sarah invites Alex to her home and celebrates being close to winning the mayoral race.
- `WCD_Story_Prose.txt` pass-path range: **L3854-L3878**. Sarah home gate (pass path). Shares one prose section (3854-3887) with 94; the split is placed before L3881, where the police-past confession begins.
- Turn-away skips: [94]. Still plays after a turn-away: 95 (independent street encounter with Olivia).
- Flags: pass `sarah_home_done` + `sarah_home_played`; turn-away `sarah_home_done` + `sarah_home_turnaway`.
- v2 scoring (`WCD_291_Scene_Dialogue_Assignment_v2_scored.txt` L703):
  - L705: Dialogue focus: Sarah
  - L706: Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
  - L707: Flavor outcome map (all selectable): Flirt=-4; Sigma=+4; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=+7
  - L710: Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
  - L711: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Turn-away lines (v4.3.3, ADAPTED, Story Editor writing approved in the later-gates package):
  - `LOC_S093_SARAH_TURNAWAY_01`: It's a room full of donors and volunteers, Alex. Tonight isn't about you.
  - `LOC_S093_SARAH_TURNAWAY_02`: Change doesn't happen without action. Tonight I don't have any more of it to spend on you.
  - `LOC_S093_ALEX_TURNAWAY_03`: Through the window, people were cheering for her. She didn't look back at the porch.

Pass-path prose (verbatim):

```text
L3854: Later that evening, Sarah invited me to her house for the first time. Walking in, I was stunned. The interior was sleek, modern, and surprisingly chic—not at all what I’d expected from her serious, police-officer vibe.
L3857: "Fancy digs, Sarah. Didn’t peg you as a minimalist."
L3860: "Politics pays better than police work, Alex. Plus, you’d be surprised what you can afford when you’re too busy to spend it."
L3863: She poured us both a glass of champagne, then clinked hers against mine.
L3866: "To making it this far. It’s down to me and one other candidate—a scruffy old man who refuses to retire. I’m this close, Alex."
L3869: We toasted, and she proceeded to drink far more than I was expecting.
L3872: "You’re really putting that champagne away, huh?"
L3875: "You trying to keep up, or are you just here for moral support?"
L3878: As the drinks flowed, Sarah’s guard began to slip.
```

Follow-on scene 94 (plays only on a 93 pass), `WCD_Story_Prose.txt` L3881-L3887:

```text
L3881: "I’ve done bad things as a cop, Alex. Things I’m not proud of. But if I become mayor, I can make it right. I can fix things."
L3884: She swayed slightly, and I gently guided her to her bed.
L3887: "Get some rest, Sarah. You’ve got this."
```

### Scene 134 - Lily's bedroom — Lily's emotional confession  (`lily_home`, Lily home, >= +20)

- Canon beat (`WCD_Story_Beats.txt` L837): **134. Lily's bedroom — Lily's emotional confession** - The evening becomes emotionally intimate as Lily reveals how important Alex has become to her.
- `WCD_Story_Prose.txt` pass-path range: **L5090-L5123**. Lily home gate (pass path).
- Turn-away skips: [135, 136, 137]. Still plays after a turn-away: [138-144]; 138 opens with the approved bridge LOC_S138_LILY_BRIDGE_01 instead of L5246.
- Flags: pass `lily_home_done` + `lily_home_played`; turn-away `lily_home_done` + `lily_home_turnaway`.
- v2 scoring (`WCD_291_Scene_Dialogue_Assignment_v2_scored.txt` L971):
  - L973: Dialogue focus: Lily
  - L974: Lily — recommended choice: Empathetic. Reason: reassure without taking away her agency; Direct about her failures ranks poorly in specified scenes.
  - L975: Flavor outcome map (all selectable): Flirt=+7; Sigma=-7; Direct=-4; Deflect=+4; Witty=0; Aggressive=-10; Empathetic=+10
  - L976: Context note: Flirt is a canon hit only in these scenes. All flavors remain selectable; apply the numeric ranking above.
  - L979: Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
  - L980: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Turn-away lines (v4.3.3, ADAPTED, Story Editor writing approved in the later-gates package):
  - `LOC_S134_LILY_TURNAWAY_01`: Sorry, I— no. I'm not sorry. I just can't tonight.
  - `LOC_S134_LILY_TURNAWAY_02`: It's not you. Okay, it's a little you. Sorry.
  - `LOC_S134_ALEX_TURNAWAY_03`: She apologized twice more through the door before she stopped.
  - Scene 138 bridge after a 134 turn-away, `LOC_S138_LILY_BRIDGE_01` (user approved): I know I said I couldn't the other night. I just needed to see you anyway. Being alone is... - replaces the canon opening at L5246.

Pass-path prose (verbatim):

```text
L5090: As the night wore on, Lily’s bubbly energy shifted. She sat down beside me, her cheeks flushed from the wine she had been sipping all evening.
L5093: “You know, Alex… you’ve been so amazing. You’re always there for me, for all of us. I don’t know how you do it.”
L5096: I shrugged, unsure how to respond.
L5099: “Just trying to help where I can, I guess.”
L5102: She shook her head, her curls bouncing.
L5105: “No, it’s more than that. You’re… you’re the best thing that’s ever happened to me.”
L5108: Her voice cracked slightly, and I looked at her in surprise. Her eyes glistened, her usual playful demeanor giving way to something far more deep.
L5111: “Lily…”
L5114: Before I could say more, she leaned in, her lips brushing mine in a kiss that was soft but insistent. My heart raced as her hands moved to my shoulders, then slowly trailed down my arms.
L5117: “Stay with me tonight?”
L5120: I nodded, words escaping me. She stood and, with trembling hands, began to peel off her top, revealing the smooth curve of her shoulders and small breast. She moved closer, kissing me again, her hands trembling slightly as they moved against my chest.
L5123: Despite the tension between us, neither of us crossed the line. We ended up tangled together in her bed, bare and aroused but too afraid to push further.
```

### Scene 166 - Jess's apartment — Investigating the doping accusation  (`jess_home`, Jess home, >= +20)

- Canon beat (`WCD_Story_Beats.txt` L1037): **166. Jess's apartment — Investigating the doping accusation** - Jess explains that steroids were planted in her locker and that she is being accused of cheating.
- `WCD_Story_Prose.txt` pass-path range: **L6401-L6461**. Jess home gate (pass path). Jess's apartment.
- Turn-away skips: [167, 168, 169, 170, 171, 172]. Still plays after a turn-away: 192 (Jess's call, its own repair gate).
- Flags: pass `jess_home_done` + `jess_home_played`; turn-away `jess_home_done` + `jess_home_turnaway`.
- v2 scoring (`WCD_291_Scene_Dialogue_Assignment_v2_scored.txt` L1245):
  - L1247: Dialogue focus: Jess
  - L1248: Jess — recommended choice: Empathetic. Reason: canon says Empathetic hits after the framing; validate her frustration and focus on evidence.
  - L1249: Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=+4; Deflect=0; Witty=-10; Aggressive=-4; Empathetic=+10
  - L1250: Context note: Empathetic is a canon hit after the frame; pair emotional validation with evidence-gathering and practical action. All flavors remain selectable; apply the numeric ranking above.
  - L1253: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
  - L1254: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Turn-away lines (v4.3.3, ADAPTED, Story Editor writing approved in the later-gates package):
  - `LOC_S166_JESS_TURNAWAY_01`: I'm not doing sympathy. I'm doing this alone.
  - `LOC_S166_JESS_TURNAWAY_02`: Somebody put that stuff in my locker. Until I know who, nobody comes in.
  - `LOC_S166_ALEX_TURNAWAY_03`: She shut the door like it was the last rep of a set.

Pass-path prose (verbatim):

```text
L6401: Jess and I spent the next few days trying to unravel the mess she’d found herself in. Every lead felt like a dead end, and the weight of the situation was starting to show on her. Her usual confidence had been replaced with quiet frustration, her smiles now few and far between.
L6404: One afternoon, while we sat in her small apartment, she stared at her laptop screen, scrolling through messages from her team.
L6407: “Anything?” I asked, leaning over her shoulder.
L6410: “Just a bunch of vague crap,” she muttered. “No one’s outright accusing me, but no one’s defending me either. It’s like they’re all waiting to see if I crash and burn.”
L6413: “Maybe that’s what they want,” I said, crossing my arms. “You’re a threat to them. If you’re out of the running, that’s one less competitor to worry about.”
L6416: Jess sighed, slamming her laptop shut. “I don’t get it, Alex. I’ve never been anything but supportive to these people. How could they turn on me like this?”
L6419: “Because some people care more about winning than being decent,” I said. “But we’re not going to let them get away with it.”
L6422: Her phone buzzed on the table, and she snatched it up, her face darkening as she read the message.
L6425: “What is it?”
L6428: “It’s from my coach,” she said, her voice trembling. “He says I have to come in for a final review tomorrow. If I can’t prove my innocence, they’ll ban me from competing for two years.”
L6431: “Two years?” I repeated, horrified. “That’s your entire career.”
L6434: “Exactly,” she said, burying her face in her hands. “I’m done, Alex. Even if I clear my name, this whole scandal has ruined me. No sponsor is going to touch me after this.”
L6437: I crouched in front of her, gently pulling her hands away from her face. “Jess, look at me. We’re not giving up, okay? There’s still time to figure this out.”
L6440: “How?” she whispered, tears brimming in her eyes. “I’ve got nothing, Alex. Nothing.”
L6443: An idea struck me. “What about security footage? The locker room has cameras, right?”
L6446: Her eyes widened. “You’re right. They do. But I don’t have access to that.”
L6449: “Well, maybe I can get it,” I said.
L6452: Jess frowned. “How? They’re not just going to hand it over to you.”
L6455: “I have my ways,” I said with a smirk.
L6458: She gave a half-hearted laugh. “You’re insane, you know that?”
L6461: “Maybe,” I said. “But if it clears your name, it’ll be worth it.”
```

Note: Jess first tells Alex about the planted steroids in the park in scene 165 (L6326-L6395, L6344). Scene 166 is the apartment investigation (L6401-L6461). Who planted the steroids stays a mystery.

## Part 2 - Lily 135-144 and the other later gates (repair gates, >= +40)

| Gate scene | Gate | Threshold | Prose range (pass path) | Turn-away skips | Still plays after turn-away |
|---|---|---|---|---|---|
| 52 | Anya home | +20 | see anya_pre52 pack | [53] | [54, 55] |
| 65 | Riley home | +20 | see riley_pre65 pack / prose doc Part 1 | none | - |
| 83 | Amber home | +20 | L3575-L3593 | none | - |
| 93 | Sarah home | +20 | L3854-L3878 | [94] | 95 |
| 134 | Lily home | +20 | L5090-L5123 | [135, 136, 137] | [138-144] with 138 bridge |
| 166 | Jess home | +20 | L6401-L6461 | [167-172] | 192 |
| 192 | Jess repair | +40 | L7579-L7588 | none | - |
| 193 | Riley repair | +40 | L7196-L7205 | [194] | 195 |
| 195 | Sarah repair | +40 | L7256-L7298 | [196] | 197 |
| 197 | Olivia repair | +40 | L7334-L7358 | [198, 199] | [200] |
| 201 | Amber repair | +40 | L7418-L7466 | [202, 203, 204] | 205 |
| 205 | Olivia home | +20 | L7840-L7873 | [206] | [207] |
| 208 | Anya repair | +40 | L7912-L7924 | [209, 210, 211] | [212, 213] |
| 214 | Lily repair | +40 | L8002-L8059 | [215, 216] | 217 |

Turn-away lines for all 14 gates are in `docs/story-packs/v4.3.3_handoff/loc/en.later_gates.v4_3_3.json` (`LOC_S<scene>_<WHO>_TURNAWAY_01/02`, `LOC_S<scene>_ALEX_TURNAWAY_03`). At `64ed5b5`, `src/game/story-loc.gen.ts:644` only has Anya 52 and Riley 65 lines; Amber, Sarah and Lily fall back to "She turns you away.", and Jess uses two unrelated legacy lines.

### Lily 135-144 prose (verbatim)

#### Scene 135 - Lily's bedroom — Morning aftermath - L5129-L5141

```text
L5129: Morning sunlight streamed through the blinds, waking me to find Lily curled against my side. As I carefully slipped out of bed, she stirred, her eyes fluttering open.
L5132: Her face turned crimson.
L5135: “Oh my God… I… I can’t believe I…”
L5138: “Hey, it’s okay. Nothing happened.”
L5141: She nodded, avoiding my gaze.
```

#### Scene 136 - Lily's bathroom — Lily's crisis - L5147-L5177
Skipped on a 134 turn-away.

```text
L5147: That night, I stopped by her apartment again, concerned about her distant texts throughout the day. The smell of burnt candles and faint cleaning supplies greeted me as I stepped inside.
L5150: “Lily?”
L5153: I found her slumped on the floor of the bathroom, her eyes half-closed and unfocused. Empty pill bottles scattered around her.
L5156: “Lily! Are you okay?”
L5159: She groaned as I helped her sit up.
L5162: “Why are you here, Alex? You just want to feel like a hero again?”
L5165: Her words stung, but I didn’t let go.
L5168: “I’m here because I care about you. Please, Lily, talk to me.”
L5171: Tears welled up in her eyes as she pulled away.
L5174: “You don’t get it. You’ll never get it.”
L5177: The walls she had carefully built around her vulnerability finally started to crack, and I realized how much she had been hiding from me and from herself.
```

#### Scene 137 - Lily's bedroom — Recovery conversation - L5183-L5234
Skipped on a 134 turn-away.

```text
L5183: The apartment was silent except for the rhythmic ticking of a clock, eerily loud in the absence of Lily’s usual chatter. I sat at her bedside, watching as her breathing finally evened out. The overdose scare earlier in the evening had rattled me to my core. I’d found her barely conscious, her skin clammy and her words slurred, surrounded by an alarming number of empty prescription bottles.
L5186: She stirred, her eyes fluttering open. When she saw me, tears instantly welled up.
L5189: “Alex… you stayed.”
L5192: “Of course, I stayed. Lily, what were you thinking? You could’ve…” I couldn’t bring myself to say it.
L5195: “I wasn’t trying to…” She looked away, ashamed. “I just wanted to feel normal. The pills… they help me forget how much I screw everything up.”
L5198: Her voice cracked, and I sighed, leaning back in my chair.
L5201: “You don’t have to do this alone, Lily. But you can’t keep hiding this from me from anyone. We have to get you help.”
L5204: She shook her head furiously, panic flashing in her eyes.
L5207: “No! No one can know. If people find out, they’ll think I’m broken. You don’t think I’m broken, do you, Alex?”
L5210: I hesitated, the weight of her question settling over me.
L5213: “Lily, I don’t think you’re broken. But this... this isn’t okay. You can’t keep living like this.”
L5216: She sat up, clutching my hand tightly, her fingers trembling.
L5219: “You’re the only one who understands. Please, Alex, don’t leave me. I—I need you.”
L5222: Her desperation was palpable, and I felt trapped between wanting to comfort her and knowing this dependency wasn’t healthy for either of us.
L5225: “I’m here for you, Lily. But you have to want to help yourself too.”
L5228: She leaned into me, her head resting against my shoulder.
L5231: “You’re all I have, Alex. Everyone else leaves… but not you. You’d never leave me, right?”
L5234: The question hung in the air like a storm cloud.
```

#### Scene 138 - Lily's apartment — Boundary confrontation - L5240-L5276
Plays after a 134 turn-away with the approved bridge LOC_S138_LILY_BRIDGE_01 replacing the L5246 opening.

```text
L5240: The next few days were a blitz of tension. Lily oscillated between gratitude and intense clinginess, sending a barrage of texts if I didn’t respond immediately or showing up unannounced at my apartment.
L5243: One evening, as I was cleaning up after dinner, she knocked on my door, her cheeks flushed with an anxious energy.
L5246: “I just needed to see you. Being alone is…” She trailed off, her voice trembling.
L5249: I let her in, but the unease in my chest grew.
L5252: “Lily, I think we need to talk about boundaries.”
L5255: Her face fell, and tears instantly filled her eyes.
L5258: “Boundaries? Why? Am I too much for you?”
L5261: “That’s not what I’m saying—”
L5264: “You think I’m a burden, don’t you? Everyone does. But I thought you were different, Alex!”
L5267: Her voice rose, and I took a step back, struggling to maintain composure.
L5270: “Lily, I care about you. But this... this isn’t healthy for either of us. You need real help, not just me holding you up.”
L5273: She crumbled into sobs, sinking onto the couch whispering, “You’re going to leave me too, aren’t you?”
L5276: I stood frozen, torn between wanting to comfort her and the growing realization that I couldn’t be the one to save her from herself.
```

#### Scene 139 - Alex's bedroom — Another period of exhaustion - L5417-L5459
Two prose sections (5417-5441 Lily in the basement; 5447-5459 Alexa at night). Prose order differs from scene order here.

```text
L5417: Later that night, I returned home, my thoughts a whirlwind. As I stepped into the basement, I found Lily curled up on the couch she’d cleaned earlier, her hands clutching a throw pillow. She looked up with a smile when she saw me, though it quickly faded as she noticed the tension in my face.
L5420: “Alex, what’s wrong? Did something happen?”
L5423: I sank into the armchair opposite her, leaning forward and resting my elbows on my knees.
L5426: “Just… dealing with stuff. Amber and her investors… it’s a mess.”
L5429: Lily moved to sit beside me, her presence calming despite her usual chaotic energy. “You’ve got so much on your plate. I don’t know how you handle it all.”
L5432: I half-laugh and say, “Barely, if I’m honest.”
L5435: She placed a hand on my arm, her touch warm and grounding. “You know, you don’t have to carry everything by yourself. You’ve been helping everyone else, you deserve someone to help you, too.”
L5438: I looked at her, her sincerity cutting through my exhaustion. 
L5441: “Thanks, Lily. I mean that.”
L5447: As the night stretched on, I found myself lying awake in my bed, staring at the ceiling. Alexa’s voice broke the silence.
L5450: “Rough day, huh? First Amber, now Lily playing therapist. How long until you break under all this pressure?”
L5453: I groan. “Not now, Alexa.”
L5456: “You keep saying that, but the cracks are showing. You can keep playing the hero for everyone.”
L5459: Her words lingered as I closed my eyes, trying to block out the weight of my responsibilities. Sleep came slowly, but even in dreams, the chaos of my life seemed impossible to escape.
```

#### Scene 140 - Kitchen — Lily's disastrous breakfast - L5465-L5477
Shares section (5465-5615) with 141-142.

```text
L5465: After Lily’s early morning attempt at breakfast which resulted in a tornado of spilled batter and a very annoyed Mom I decided to get some air. Lily, ever the optimist, tagged along. She looped her arm around mine, her voice cheerful as she chattered about random things, probably trying to distract me from the mess in the kitchen.
L5468: We strolled past the park, the crisp morning air doing little to calm the storm in my head. I glanced at Lily, her smile contagious despite the chaos she constantly seemed to invite into my life.
L5471: “Hey, Alex,” she said suddenly, tugging my arm to make me stop. “Thanks for letting me stay. I know I’m... well, a lot sometimes.”
L5474: I laughed lightly. “Sometimes?”
L5477: She stuck her tongue out at me, and for a moment, things felt simple. Then I spotted her.
```

#### Scene 141 - Park — Olivia with another man - L5480-L5516
Shares section with 140, 142.

```text
L5480: Olivia.
L5483: She was standing near a bench, dressed down in oversized sunglasses and a hoodie that didn’t match the expensive aesthetic she usually flaunted. Next to her was a man, a much older man, his hand resting far too comfortably on her lower back. The way he leaned in and spoke to her, the way she barely nodded back it didn’t sit right.
L5486: I froze.
L5489: “What’s wrong?” Lily asked, following my gaze. “Oh. Is that Olivia?”
L5492: “It is.” My chest tightened. Something wasn’t right, and I couldn’t let it go. “Stay here.”
L5495: I approached slowly, trying not to startle her.
L5498: “Olivia,” I called out.
L5501: She stiffened before turning, her face briefly lighting up with recognition—then shutting down entirely.
L5504: “Alex,” she said flatly. “What are you doing here?”
L5507: “I could ask you the same thing,” I replied, my eyes darting to the man beside her. He looked me over with a smirk that made my skin crawl. “Who’s this?”
L5510: “None of your business,” she snapped.
L5513: The man chuckled. “Relax, sweetheart. You know this guy?”
L5516: “I do,” Olivia said sharply. “And he was just leaving.”
```

#### Scene 142 - Park — Alex confronts Olivia - L5519-L5615
Shares section with 140-141; includes the walk home and kitchen clean-up.

```text
L5519: “Not until you explain what’s going on. Oliva, this isn’t you.”
L5522: Her jaw tightened, and for a moment, the confident façade cracked. But then she scoffed.
L5525: “What do you care? You’ve got your hands full playing savior to every broken girl in your life. Don’t think I haven’t noticed.”
L5528: “That’s not what this is about,” I shot back. “I just—Olivia, are you okay? Talk to me.”
L5531: She glared at me, her eyes glassy. “You ruined everything, Alex. My dad lost everything because of your meddling. And now you think you can stand here and judge me for doing what I have to do? At least he isn’t trying to make me suffer like you are.”
L5534: Her words hit like a slap.
L5537: “That’s not fair, and you know it,” I said, my voice low. “I was trying to help you.”
L5540: “Help?” she hissed. “You don’t help people, Alex. You drag them down with you.”
L5543: The man tugged her arm lightly. “We’re done here, babe. Let’s go.”
L5546: She didn’t look back as they left.
L5549: Lily caught up to me after Olivia walked away, her brows knitted with concern.
L5552: "Hey, what was that about?" she asked, glancing over her shoulder at Olivia and the older man disappearing down the street.
L5555: I sighed, running a hand through my hair. "That was Olivia, and… I don’t even know anymore. She’s gotten herself into something bad."
L5558: Lily tilted her head. "You mean the shady guy? What’s her deal with him?"
L5561: "It’s complicated." I looked at Lily, then back at the empty street where Olivia had vanished. "Her dad’s in serious trouble because of me. She’s desperate, and now she’s… she’s making choices she wouldn’t have before."
L5564: Lily frowned, her eyes softening. "You think it’s your fault? You can’t control what people do, Alex."
L5567: "Can’t I?" I asked bitterly. "I keep stepping into these situations thinking I’m helping, but all I do is make things worse."
L5570: Lily grabbed my arm, stopping me mid-step. "That’s not true. You’re trying to do the right thing. That doesn’t make you responsible for other people’s mistakes."
L5573: I looked down at her, at her wide eyes full of unshaken belief in me. "I appreciate that, Lily, but Olivia’s different. She doesn’t just blame me, she might be right to."
L5576: She squeezed my arm tighter. "So what? You’re gonna carry her burden on top of everything else? Alex, you’re not Superman. You’re just a guy."
L5579: "A guy who keeps screwing things up," I muttered.
L5582: Lily’s hand moved to my face, tilting my head so I had no choice but to look at her. "Stop it. You’re not screwing things up. You’re trying. That’s more than most people do."
L5585: Her words warmed me, and I let out a shaky breath.
L5588: "Thanks, Lily," I said softly.
L5591: "Anytime," she replied with a small smile, then looped her arm back through mine. "Now, let’s get you home before my clumsiness gets us hit by a car or something."
L5594: I chuckled despite myself.
L5597: When we got back to the house, Mom was still scowling at the mess in the kitchen. She glanced at us as we walked in, her lips pursed. "I hope you’re planning to clean up in here," she said, crossing her arms.
L5600: Lily immediately stepped forward, holding her hands up. "I will, I promise! It’s my mess, after all."
L5603: "Yes, it is," Mom said pointedly before heading into the living room.
L5606: I sighed, grabbing a sponge. "C’mon, I’ll help you."
L5609: "You don’t have to," Lily said, grabbing a towel.
L5612: "I know, but I will anyway," I said, shooting her a small grin.
L5615: As we worked side by side to clean up the chaos, I couldn’t help but feel a small weight lift off my shoulders. Lily was right—I couldn’t fix everything. But at least I wasn’t alone.
```

#### Scene 143 - Alex's bedroom — Lily's morning goodbye - L5621-L5639
Shares section (5621-5807) with 144, 145, 156, 157.

```text
L5621: I woke up to the soft, warm sensation of something—no, someone—pressed against me. My eyes fluttered open, and there was Lily, sprawled across me, her head on my chest and her arm draped over my waist. She was wearing nothing but her panties, and her soft breath tickled my skin.
L5624: “Lily,” I murmured, trying not to startle her, “what are you doing?”
L5627: She stirred, her eyes slowly opening. A sleepy smile spread across her face as she looked up at me. “Good morning,” she whispered. Then, before I could respond, she leaned up and pressed her lips to mine in a slow, lingering kiss.
L5630: When she pulled away, her cheeks were flushed. “Sorry,” she said, brushing her hair back. “I couldn’t resist. I just… I wanted to be close to you.”
L5633: I swallowed hard, trying to ignore how warm my face was getting. “It’s okay, Lily,” I said softly. “But… you think maybe it’s time to head back to your place?”
L5636: She nodded, her expression bittersweet. “Yeah, I think I’m ready. I’ll miss being here, though. You… you make me feel safe.”
L5639: I gave her a small smile. “You’ll be fine, Lily. I’ll help you get settled, and you know I’m just a call away.”
```

#### Scene 144 - Lily's apartment — Settling Lily back in - L5642-L5648
Shares section with 143.

```text
L5642: We got her things together, and I helped her clean up her place a bit before making sure she was okay. As I stood in her doorway, ready to leave, she wrapped me in a tight hug.
L5645: “Thank you for everything, Alex,” she said, her voice muffled against my chest.
L5648: “Anytime, Lily,” I replied, squeezing her gently before stepping back.
```

## Part 3 - Index of prose ranges, scenes 77-216

| Scene | Act | Title | Prose range | Beat (beats file line) | v2 focus / recommended | Note |
|---|---|---|---|---|---|---|
| 77 | II | Alex's bedroom — Awakening | L3425-L3446 | L471 | none established for the seven-flavor waking dialogue wheel. |  |
| 78 | III | Downtown café — Helping Amber | L3452-L3467 | L485 | Amber / Direct |  |
| 79 | III | Sarah's office — Improving her campaign speech | L3473-L3485 | L491 | Sarah / Direct |  |
| 80 | III | Track — Supporting Jess | L3491-L3506 | L497 | Jess / Direct |  |
| 81 | III | Alex's bedroom — Another exhausted night | L3512-L3521 | L503 | none established for the seven-flavor waking dialogue wheel. |  |
| 82 | III | Kitchen — Morning with Mom | L3527-L3569 | L509 | none established for the seven-flavor waking dialogue wheel. |  |
| 83 | III | Amber's studio apartment — Pitch preparation | L3575-L3593 | L515 | Amber / Direct | Amber home gate (pass path). |
| 84 | III | Community center — Sarah's speech | L3599-L3620 | L521 | Sarah / Direct |  |
| 85 | III | Anya's rehearsal space — Filming her music | L3626-L3641 | L527 | Anya / Witty |  |
| 86 | III | Alex's bedroom — Falling asleep | L3647-L3662 | L533 | none established for the seven-flavor waking dialogue wheel. |  |
| 87 | III | Riley's place — Reviewing her vlog | L3668-L3701 | L539 | Riley / Sigma |  |
| 88 | III | Amber's place — Product review | L3707-L3734 | L545 | Amber / Direct | Shares one prose section (3707-3767) with 89-90. |
| 89 | III | Lily's apartment — Movie night | L3737-L3767 | L551 | Lily / Witty | Shares one prose section with 88 and 90; the 89/90 split is not marked in the prose. |
| 90 | III | Lily's apartment — Growing emotional closeness | L3737-L3767 | L557 | Lily / Deflect | Shares one prose section with 88-89; the 89/90 split is not marked in the prose. |
| 91 | III | Jess's Olympic tryout venue — Jess competes | L3803-L3815 | L563 | Jess / Direct | Shares section with 92. |
| 92 | III | Outside the arena — Jess celebrates | L3818-L3848 | L569 | Jess / Sigma | Shares section with 91. |
| 93 | III | Sarah's house — Celebration | L3854-L3878 | L575 | Sarah / Direct | Sarah home gate (pass path). Shares one prose section (3854-3887) with 94; the split is placed before L3881, where the police-past confession begins. |
| 94 | III | Sarah's bedroom — Sarah reveals her past | L3881-L3887 | L581 | Sarah / Empathetic | Follow-on of 93; skipped on a 93 turn-away. |
| 95 | III | Street near the park — Alex encounters Olivia | L3893-L3920 | L587 | Olivia / Empathetic |  |
| 96 | III | Olivia's front steps — Walking her home | L3926-L3935 | L593 | Olivia / Empathetic |  |
| 97 | III | Alex's basement — Preparing for Amber | L3941-L3947 | L599 | none established for the seven-flavor waking dialogue wheel. | Shares section with 98. |
| 98 | III | Amber's investor meeting — Her breakthrough | L3950-L3968 | L605 | Amber / Direct | Shares section with 97. |
| 99 | III | Riley's living room — Riley celebrates | L3974-L4016 | L611 | Riley / Sigma |  |
| 100 | III | Alex's bedroom — Lily's interview | L4022-L4040 | L617 | Lily / Deflect |  |
| 101 | IV | Dream World crossroads — Entering another dream | L4046-L4073 | L631 | none established for the seven-flavor waking dialogue wheel. | Shares section with 102. |
| 102 | IV | Path to the labyrinth — Approaching | L4046-L4073 | L637 | none established for the seven-flavor waking dialogue wheel. | Shares section with 101. |
| 103 | IV | Conscious Labyrinth — Entering the maze | L4079-L4100 | L643 | none established for the seven-flavor waking dialogue wheel. | Shares section with 104. |
| 104 | IV | Labyrinth corridor — High-school memories | L4079-L4100 | L649 | none established for the seven-flavor waking dialogue wheel. | Shares section with 103. |
| 105 | IV | Central chamber — The conscious core | L4106-L4121 | L655 | none established for the seven-flavor waking dialogue wheel. | Shares section with 106-109; internal splits are approximate. |
| 106 | IV | Room of Regrets — Entering the sphere | L4124-L4139 | L661 | none established for the seven-flavor waking dialogue wheel. | Shares section with 105-109; approximate. |
| 107 | IV | CEO reality — Successful Alex | L4142-L4169 | L667 | none established for the seven-flavor waking dialogue wheel. | Shares section with 105-109; approximate. |
| 108 | IV | Musician reality — Famous Alex | L4172-L4190 | L673 | none established for the seven-flavor waking dialogue wheel. | Shares section with 105-109; approximate. |
| 109 | IV | Love reality — Perfect relationship | L4193-L4211 | L679 | none established for the seven-flavor waking dialogue wheel. | Shares section with 105-108; approximate. |
| 110 | IV | Labyrinth — Reality choices collapse | L4217-L4238 | L685 | none established for the seven-flavor waking dialogue wheel. | Shares section with 111-112; approximate. |
| 111 | IV | Plain door — Choosing uncertainty | L4241-L4271 | L691 | none established for the seven-flavor waking dialogue wheel. | Shares section with 110, 112; approximate. |
| 112 | IV | Field of stars — Emerging from the labyrinth | L4274-L4280 | L697 | none established for the seven-flavor waking dialogue wheel. | Shares section with 110-111. |
| 113 | IV | Parents' basement — False awakening | L4286-L4298 | L703 | none established for the seven-flavor waking dialogue wheel. | Shares section with 114-115. |
| 114 | IV | Bathroom — The wrong reflection | L4301-L4307 | L709 | none established for the seven-flavor waking dialogue wheel. | Shares section with 113, 115. |
| 115 | IV | Kitchen — The false version of Mom | L4310-L4358 | L715 | none established for the seven-flavor waking dialogue wheel. | Shares section with 113-114. |
| 116 | IV | Basement — Other Alex returns | L4364-L4424 | L721 | none established for the seven-flavor waking dialogue wheel. | Shares section with 117-119; approximate. |
| 117 | IV | Basement — Confrontation with Other Alex | L4427-L4502 | L727 | none established for the seven-flavor waking dialogue wheel. | Shares section with 116, 118-119; approximate. |
| 118 | IV | Basement — Alex breaks the illusion | L4505-L4514 | L733 | none established for the seven-flavor waking dialogue wheel. | Shares section with 116-117, 119; approximate. |
| 119 | IV | Parents' basement — Genuine awakening | L4517-L4523 | L739 | none established for the seven-flavor waking dialogue wheel. | Shares section with 116-118. |
| 120 | V | The Rusty Note — Anya performs | L4529-L4541 | L753 | Anya / Deflect | Shares section with 121-122. |
| 121 | V | The Rusty Note backstage — Anya opens up | L4544-L4589 | L759 | Anya / Empathetic | Shares section with 120, 122. |
| 122 | V | Outside The Rusty Note — The warning | L4592-L4598 | L765 | Anya / Empathetic | Shares section with 120-121. |
| 123 | V | Lincoln Park — Olivia's father-related threat | L4604-L4625 | L771 | Olivia / Empathetic | Shares section with 124-125. |
| 124 | V | Lincoln Park — Alex intervenes | L4628-L4688 | L777 | Olivia / Empathetic | Shares section with 123, 125. |
| 125 | V | Lincoln Park — Drive-by attack | L4691-L4706 | L783 | Olivia / Empathetic | Shares section with 123-124. |
| 126 | V | Lincoln Park — Aftermath | L4712-L4751 | L789 | Olivia / Empathetic | Shares section with 127; approximate. |
| 127 | V | Lincoln Park — Olivia explains her situation | L4754-L4802 | L795 | Olivia / Empathetic | Shares section with 126; approximate. |
| 128 | V | Walk home — Alex reflects | L4808-L4862 | L801 | none established for the seven-flavor waking dialogue wheel. | Shares section with 129. |
| 129 | V | Parents' basement — Returning home | L4865-L4880 | L807 | none established for the seven-flavor waking dialogue wheel. | Shares section with 128. |
| 130 | V | Downtown café — Amber's investor ultimatum | L4886-L4976 | L813 | Amber / Direct |  |
| 131 | V | Street outside café — Alex leaves Amber | L4982-L5021 | L819 | Amber / Direct | Shares section with 132. |
| 132 | V | Street — Lily finds him | L5024-L5069 | L825 | Lily / Deflect | Shares section with 131. |
| 133 | V | Lily's apartment living room — Dancing | L5075-L5087 | L831 | Lily / Witty | Shares one prose section (5075-5123) with 134; split placed before L5090, where the evening turns intimate. |
| 134 | V | Lily's bedroom — Lily's emotional confession | L5090-L5123 | L837 | Lily / Empathetic | Lily home gate (pass path). |
| 135 | V | Lily's bedroom — Morning aftermath | L5129-L5141 | L843 | Lily / Empathetic |  |
| 136 | V | Lily's bathroom — Lily's crisis | L5147-L5177 | L849 | Lily / Empathetic | Skipped on a 134 turn-away. |
| 137 | V | Lily's bedroom — Recovery conversation | L5183-L5234 | L855 | Lily / Empathetic | Skipped on a 134 turn-away. |
| 138 | V | Lily's apartment — Boundary confrontation | L5240-L5276 | L861 | Lily / Empathetic | Plays after a 134 turn-away with the approved bridge LOC_S138_LILY_BRIDGE_01 replacing the L5246 opening. |
| 139 | V | Alex's bedroom — Another period of exhaustion | L5417-L5441 + L5447-L5459 | L867 | none established for the seven-flavor waking dialogue wheel. | Two prose sections (5417-5441 Lily in the basement; 5447-5459 Alexa at night). Prose order differs from scene order here. |
| 140 | V | Kitchen — Lily's disastrous breakfast | L5465-L5477 | L873 | Lily / Empathetic | Shares section (5465-5615) with 141-142. |
| 141 | V | Park — Olivia with another man | L5480-L5516 | L879 | Olivia / Empathetic | Shares section with 140, 142. |
| 142 | V | Park — Alex confronts Olivia | L5519-L5615 | L885 | Olivia / Empathetic | Shares section with 140-141; includes the walk home and kitchen clean-up. |
| 143 | V | Alex's bedroom — Lily's morning goodbye | L5621-L5639 | L891 | Lily / Empathetic | Shares section (5621-5807) with 144, 145, 156, 157. |
| 144 | V | Lily's apartment — Settling Lily back in | L5642-L5648 | L897 | Lily / Empathetic | Shares section with 143. |
| 145 | V | Outside Lily's apartment — Amber confronts Alex | L5651-L5687 | L903 | Amber / Direct | Shares section with 143-144. |
| 146 | V | Water-tower site — Riley's dangerous stunt | L5813-L5849 | L909 | Riley / Witty | Shares section (5813-5897) with 147-149. |
| 147 | V | Ground beneath the water tower — Alex takes responsibility | L5852-L5867 | L915 | Riley / Witty | Approximate. |
| 148 | V | Police station — Alex is detained | L5870 | L921 | none established for the seven-flavor waking dialogue wheel. | Approximate: one line. |
| 149 | V | Riley's driveway — Riley apologizes | L5873-L5897 | L927 | Riley / Witty |  |
| 150 | V | Riley's apartment — Riley tries to apologize | L5903-L5963 | L933 | Riley / Witty | Shares section with 151; 150/151 split not marked. |
| 151 | V | Riley's living room — Riley's apology | L5903-L5963 | L939 | Riley / Witty | Shares section with 150; 150/151 split not marked. |
| 152 | V | Alex's bedroom — Viral-video humiliation | L5969-L6026 | L945 | Riley / Empathetic | Shares section (5969-6086) with 153-154. |
| 153 | V | Alex's living room — Riley apologizes in person | L6029-L6086 | L951 | Riley / Empathetic | Shares section with 152, 154; 153/154 split not marked. |
| 154 | V | Alex's living room — Rebuilding trust | L6029-L6086 | L957 | Riley / Empathetic | Shares section with 152-153; 153/154 split not marked. |
| 155 | V | Alex's living room — Gaming with Riley | L6092-L6125 | L963 | Riley / Witty |  |
| 156 | V | Amber's house — Business brainstorming | L5690-L5780 | L969 | Amber / Direct | Prose places 156-157 before the water-tower scenes 146-149. |
| 157 | V | Riley's place — Filming preparation | L5783-L5807 | L975 | Riley / Sigma | Prose places 156-157 before 146-149. |
| 158 | V | Downtown club entrance — Alex finds Anya | L6134-L6155 | L981 | Anya / Direct | Shares section (6131-6197) with 159. |
| 159 | V | Club lounge — Anya performs privately | L6158-L6197 | L987 | Anya / Direct | Shares section with 158. |
| 160 | V | Recording studio — Anya's controlled career | L6203-L6224 | L993 | Anya / Direct | Shares section with 161; approximate. |
| 161 | V | Studio hallway — Anya reveals the abuse | L6227-L6242 | L999 | Anya / Direct | Shares section with 160; approximate. |
| 162 | V | Club performance venue — Anya performs under pressure | L6248-L6266 | L1005 | Anya / Direct | Shares section (6248-6320) with 163-164; approximate. |
| 163 | V | Club backstage — Alex confronts the situation | L6269-L6308 | L1011 | Anya / Direct | Approximate. |
| 164 | V | Club lounge — Alex talks privately with Anya | L6311-L6320 | L1017 | Anya / Direct | Approximate. |
| 165 | VI | Park — Alex finds Jess | L6326-L6395 | L1031 | Jess / Empathetic | Park scene; the steroids explanation (L6344) is spoken here, before the apartment. |
| 166 | VI | Jess's apartment — Investigating the doping accusation | L6401-L6461 | L1037 | Jess / Empathetic | Jess home gate (pass path). Jess's apartment. |
| 167 | VI | Training facility — Security-footage search | L6467-L6485 | L1043 | Jess / Empathetic | Shares section (6467-6524) with 168. |
| 168 | VI | Jess's apartment — Reviewing the evidence | L6488-L6524 | L1049 | Jess / Empathetic | Shares section with 167. |
| 169 | VI | Training facility coach's office — Confronting the coach | L6530-L6554 | L1055 | Jess / Empathetic | Shares section (6530-6569) with 170-172. |
| 170 | VI | Jess's apartment — Relief | L6557-L6569 | L1061 | Jess / Empathetic | Shares section with 169-172; 170-172 are compressed into L6557-6569. |
| 171 | VI | Training facility — Continued investigation | L6557-L6569 | L1067 | Jess / Empathetic | No separate prose passage; compressed into L6557-6569 with 170 and 172. |
| 172 | VI | Jess's apartment — Preparing for the review | L6557-L6569 | L1073 | Jess / Empathetic | No separate prose passage; compressed into L6557-6569 with 170-171. |
| 173 | VII | Sarah's café meeting — Political pressure | L6575-L6635 | L1087 | Sarah / Empathetic |  |
| 174 | VII | Alex's basement — Sarah's necklace | L6641-L6647 | L1093 | Sarah / Direct | Basement reflection. |
| 175 | VII | Sarah's car — Leaving Alex's home | L6653-L6671 | L1099 | Sarah / Direct | Campaign office in the prose, not the car. |
| 176 | VII | Alex's basement — Alex processes the gift | L6677-L6731 | L1105 | none established for the seven-flavor waking dialogue wheel. | Includes the necklace gift (L6719) and the drive home; shares section (6707-6731) with the leak plan. |
| 177 | VII | Alex's basement — Messages arrive | L6737-L6764 | L1111 | none established for the seven-flavor waking dialogue wheel. |  |
| 178 | VII | Nightmare Realm crossroads — Entering the nightmare | L6770-L6797 | L1117 | none established for the seven-flavor waking dialogue wheel. | Shares section with 179. |
| 179 | VII | Nightmare Realm — Approaching the volcano | L6770-L6797 | L1123 | none established for the seven-flavor waking dialogue wheel. | Shares section with 178. |
| 180 | VII | Volcanic coliseum — Riley's nightmare | L6803-L6848 | L1129 | none established for the seven-flavor waking dialogue wheel. | Shares section (6803-6884) with 181. |
| 181 | VII | Volcanic coliseum — Anya's nightmare | L6851-L6884 | L1135 | none established for the seven-flavor waking dialogue wheel. | Shares section with 180. |
| 182 | VII | Volcanic coliseum — Amber's nightmare | L6890-L6944 | L1141 | none established for the seven-flavor waking dialogue wheel. | Shares section (6890-6983) with 183-184. |
| 183 | VII | Volcanic coliseum — Amber's confrontation | L6890-L6944 | L1147 | none established for the seven-flavor waking dialogue wheel. | Shares section with 182, 184; 182/183 split not marked. |
| 184 | VII | String arena — Lily's nightmare boss form | L6947-L6983 | L1153 | none established for the seven-flavor waking dialogue wheel. | Lily's nightmare (Oct 12 lock). |
| 185 | VII | Olympic stadium — Jess's nightmare | L6989-L7043 | L1159 | none established for the seven-flavor waking dialogue wheel. | Shares section with 186; split not marked. |
| 186 | VII | Olympic stadium — Fighting Jess's nightmare | L6989-L7043 | L1165 | none established for the seven-flavor waking dialogue wheel. | Shares section with 185. |
| 187 | VII | Paper-storm arena — Sarah's nightmare | L7049-L7112 | L1171 | none established for the seven-flavor waking dialogue wheel. | Shares section with 188; split not marked. |
| 188 | VII | Paper-storm arena — Confronting Sarah's nightmare | L7049-L7112 | L1177 | none established for the seven-flavor waking dialogue wheel. | Shares section with 187. |
| 189 | VII | Nightmare coliseum — Olivia's nightmare | L7118-L7184 | L1183 | none established for the seven-flavor waking dialogue wheel. | Shares section with 190; split not marked. |
| 190 | VII | Nightmare coliseum — Facing Olivia's trauma | L7118-L7184 | L1197 | none established for the seven-flavor waking dialogue wheel. | Shares section with 189. |
| 191 | VIII | Alex's basement — Waking from the nightmare | L7190-L7193 | L1203 | none established for the seven-flavor waking dialogue wheel. | Shares section (7190-7250) with 193-194. |
| 192 | VIII | Street — Jess's call: cleared | L7579-L7588 | new (no beat) | Jess / Empathetic | Inserted scene (Oct 18). In the prose the call sits inside the Lily/Riley block L7499-7621, after the Amber scenes, not right after 191. |
| 193 | VIII | Riley's apartment — Riley is struggling | L7196-L7205 | L1209 | Riley / Empathetic | Shares section with 191, 194; approximate. |
| 194 | VIII | Riley's living room — Alex comforts her | L7208-L7250 | L1215 | Riley / Empathetic | Shares section with 191, 193. |
| 195 | VIII | Sarah's house — Sarah's blackmail crisis | L7256-L7298 | L1221 | Sarah / Direct | Shares section (7256-7328) with 196; approximate. |
| 196 | VIII | Sarah's living room — Alex confronts Sarah | L7301-L7328 | L1227 | Sarah / Direct | Shares section with 195; approximate. |
| 197 | VIII | Street — Olivia on the bench | L7334-L7358 | L1233 | Olivia / Empathetic | Shares section (7334-7412) with 198-200. |
| 198 | VIII | Bench — Olivia opens up | L7361-L7382 | L1239 | Olivia / Empathetic | Approximate. |
| 199 | VIII | Street — Olivia chooses herself | L7385-L7409 | L1245 | Olivia / Empathetic | Approximate. |
| 200 | VIII | Alex's home — Returning after Olivia | L7412 | L1251 | none established for the seven-flavor waking dialogue wheel. | One line. |
| 201 | VIII | Amber's apartment — Amber's illicit plan | L7418-L7466 | L1257 | Amber / Empathetic | Shares section (7418-7493) with 202; approximate. |
| 202 | VIII | Amber's apartment — Alex confronts Amber | L7469-L7493 | L1263 | Amber / Empathetic | Approximate. |
| 203 | VIII | Riley's apartment — Business collaboration | L7591-L7618 | L1269 | Riley / Witty | Shares section with 192 and 204; Riley's apartment. |
| 204 | VIII | Amber's house — Amber and Riley agree | L7771-L7786 + L7792-L7834 | L1275 | Amber, Riley (group response) / Direct / Witty | Two sections: 7771-7786 (Amber picks Alex up) and 7792-7834 (Riley's, then Amber's house). |
| 205 | VIII | Olivia's new home — Alex offers help | L7840-L7873 | L1281 | Olivia / Empathetic | Olivia home gate (pass path). Shares section (7840-7882) with 206. |
| 206 | VIII | Olivia's home — Olivia accepts the opportunity | L7876-L7882 | L1287 | Olivia / Empathetic | Follow-on of 205; skipped on a 205 turn-away. |
| 207 | VIII | Street — Alex walks home | L7888-L7909 | L1293 | none established for the seven-flavor waking dialogue wheel. | Shares section (7888-7924) with 208. |
| 208 | VIII | Anya's apartment — Alex proposes a new plan | L7912-L7924 | L1299 | Anya / Direct | Anya repair gate. |
| 209 | VIII | Outside Anya's apartment — Leaving together | L7912-L7924 | L1305 | Anya / Witty | Shares with 208 ("Come with me"). |
| 210 | VIII | Riley's driveway — Arriving with Anya | L7930-L7939 | L1311 | Riley, Anya (group response) / Witty / Deflect | Shares section (7930-7969) with 211. |
| 211 | VIII | Riley's living room — Music collaboration | L7942-L7969 | L1317 | Riley, Anya (group response) / Witty / Witty |  |
| 212 | VIII | Street — Alex walks home | L7975-L7993 | L1323 | none established for the seven-flavor waking dialogue wheel. | Shares section (7975-7996) with 213. |
| 213 | VIII | Alex's hideout/basement — Gaming and messages | L7996 | L1329 | none established for the seven-flavor waking dialogue wheel. | One line. |
| 214 | VIII | Lily's apartment — Thank-you dinner | L8002-L8059 | L1335 | Lily / Empathetic | Lily repair gate. |
| 215 | VIII | Lily's bedroom — Overnight stay | L8065-L8074 | L1341 | Lily / Empathetic | Shares section (8065-8101) with 216. |
| 216 | VIII | Lily's bedroom — Morning | L8077-L8101 | L1347 | Lily / Empathetic |  |

Scenes 217-293 are already covered verbatim in `docs/story/wcd_canon_prose_stubs_and_81_100.md` Part 2 and `src/game/act9-10.gen.ts`.

## Part 4 - Full verbatim prose for scenes 78-216 (excluding the Part 1 and Part 2 scenes already quoted)

### Scene 77 - Alex's bedroom — Awakening - L3425-L3446
Beat (`WCD_Story_Beats.txt` L471): Alex wakes back in his bedroom after the Memory Palace. Alexa reminds him that he has a real life waiting for him.

```text
L3425: I woke up with a sharp gasp, my lungs pulling in air like I’d been drowning. My room came into focus slowly—the familiar posters on the wall, the cluttered desk, and the faint hum of my computer. It was all painfully real.
L3428: "Well, welcome back to the land of the living. You look like a zombie, but hey, progress."
L3431: I groaned, sitting up and rubbing my eyes.
L3434: "Was all that… real? Or just some weird dream?"
L3437: "Does it matter? You’re here now. And, might I add, you’ve got a lot of catching up to do. Clock’s ticking, basement dweller."
L3440: I glanced at my phone on the nightstand. Twelve hours had passed, but the world outside hadn’t slowed down. Notifications flooded the screen—texts from Amber, Sarah, and Jess, reminders of promises I’d made.
L3443: "No rest for the wicked."
L3446: I dragged myself out of bed, every muscle in my body feeling like lead. The memory of the Dream Factory and the Memory Palace lingered in the back of my mind, but I didn’t have time to dwell on it.
```

### Scene 78 - Downtown café — Helping Amber - L3452-L3467
Beat (`WCD_Story_Beats.txt` L485): Alex meets Amber and helps rethink her struggling business strategy. He begins demonstrating that he can actually contribute something valuable.
- v2 L578: Amber — recommended choice: Direct. Reason: give concrete, honest feedback on her business; avoid Flirt in investor scenes.
- v2 L579: Flavor outcome map (all selectable): Flirt=0; Sigma=+4; Direct=+10; Deflect=-4; Witty=-10; Aggressive=+7; Empathetic=-7
- v2 L582: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L583: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.

```text
L3452: By mid-afternoon, I was knee-deep in trying to salvage Amber’s pitch for her eco-friendly lingerie line. We sat in a bustling café, her sketches spread across the table.
L3455: "I just don’t get it. Investors love the concept, but they keep saying it’s ‘too niche.’ It’s like they want me to compromise the entire vision."
L3458: "Maybe we lean into the niche instead of shying away. Play up the exclusivity, make it feel like they’re investing in something groundbreaking."
L3461: Her eyes lit up, and for a moment, I felt a flicker of pride.
L3464: "You know, that’s… actually not a bad idea, Alex."
L3467: I nodded, though my brain was already moving onto the next thing: Sarah’s campaign speech.
```

### Scene 79 - Sarah's office — Improving her campaign speech - L3473-L3485
Beat (`WCD_Story_Beats.txt` L491): Alex helps Sarah make her speech more personal and emotionally authentic.
- v2 L588: Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
- v2 L589: Flavor outcome map (all selectable): Flirt=-7; Sigma=0; Direct=+10; Deflect=-4; Witty=-10; Aggressive=+7; Empathetic=+4
- v2 L592: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L593: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.

```text
L3473: An hour later, I was in Sarah’s tiny office, buried in papers.
L3476: "You think this rewrite will resonate more with the community?"
L3479: "It’s less about what you want to say and more about what they need to hear. Focus on their struggles. You’ve got the passion; now show them you understand their pain."
L3482: She stared at me for a long moment, then nodded.
L3485: "Alright. Let’s try it your way."
```

### Scene 80 - Track — Supporting Jess - L3491-L3506
Beat (`WCD_Story_Beats.txt` L497): Alex meets Jess at the track. She recognizes that despite his exhaustion, he has genuinely been trying.
- v2 L598: Jess — recommended choice: Direct. Reason: be specific, accountable, and action-oriented; Deflect ranks poorly in the listed training scenes.
- v2 L599: Flavor outcome map (all selectable): Flirt=-4; Sigma=+7; Direct=+10; Deflect=-10; Witty=-7; Aggressive=+4; Empathetic=0
- v2 L603: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L604: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.

```text
L3491: By the time I made it to the track field to meet Jess, I was running on fumes. She was doing laps, her determination evident in every stride.
L3494: "You look like hell, Alex."
L3497: "Thanks. That’s just the motivation I needed."
L3500: She smirked, tossing me a water bottle.
L3503: "You’ve been putting in work. Don’t think I haven’t noticed."
L3506: Her words were like water in a desert, a small spark of validation breaking through the exhaustion.
```

### Scene 81 - Alex's bedroom — Another exhausted night - L3512-L3521
Beat (`WCD_Story_Beats.txt` L503): Alex collapses into bed and again questions whether his frantic lifestyle is sustainable.

```text
L3512: As the day turned into night, I collapsed onto my bed, staring at the ceiling.
L3515: "You’re gonna burn out, you know."
L3518: "Maybe. But at least I’ll go down trying."
L3521: Sleep claimed me before I could hear her response.
```

### Scene 82 - Kitchen — Morning with Mom - L3527-L3569
Beat (`WCD_Story_Beats.txt` L509): Alex gets coffee while his mother comments on how exhausted he looks.

```text
L3527: The alarm blared obnoxiously, pulling me from the shallowest sleep I’d ever had. I fumbled to shut it off, only to realize it wasn’t my alarm at all. It was my phone, vibrating with a series of incoming texts.
L3530: "Rise and shine, overachiever. Looks like your fan club is already demanding your attention."
L3533: I groaned, rubbing my face as I squinted at the screen.
L3536: Amber: "Investor pitch is tomorrow. Can you double-check the presentation?"
L3539: Sarah: "Can we review the speech again? I’m still not happy with the tone."
L3542: Anya: "Jam session today. Need someone to film for me. You down?"
L3545: "I need coffee for this."
L3548: As I stumbled into the kitchen, my mom raised an eyebrow at me over her cup of tea.
L3551: "You look like you haven’t slept in days."
L3554: "Because I haven’t."
L3557: "Let me guess. You’re busy trying to impress all those girls you’ve been running around with?"
L3560: I nearly choked on my coffee.
L3563: "What? No! It’s not like that."
L3566: "Mmhmm. Sure it’s not. Just don’t forget to take care of yourself, Alex. You can’t pour from an empty cup."
L3569: I waved her off, though her words stuck with me as I headed back to my room to tackle the day.
```

### Scene 84 - Community center — Sarah's speech - L3599-L3620
Beat (`WCD_Story_Beats.txt` L521): Alex helps Sarah strip away the polished political language so her message sounds more authentic.
- v2 L629: Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
- v2 L630: Flavor outcome map (all selectable): Flirt=-7; Sigma=0; Direct=+10; Deflect=-4; Witty=-10; Aggressive=+7; Empathetic=+4
- v2 L633: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L634: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.

```text
L3599: Next, I found myself at the community center with Sarah, going over yet another draft of her speech.
L3602: "This still feels too polished. I want it to sound authentic, like I’m really connecting with people."
L3605: "Okay, let’s strip it down. Talk to me about why you care so much. Forget the fancy words—what’s your gut telling you to say?"
L3608: She paused, her stern expression softening.
L3611: "I just… I want them to know I’m fighting for them, not for me. That their struggles matter."
L3614: "Then say that. Simple. Direct. Honest."
L3617: She nodded, her lips curving into a small, rare smile.
L3620: "You’re not half bad at this, Alex."
```

### Scene 85 - Anya's rehearsal space — Filming her music - L3626-L3641
Beat (`WCD_Story_Beats.txt` L527): Alex records Anya's music while she experiments with a more personal performance style.
- v2 L639: Anya — recommended choice: Witty. Reason: meet her free-spirited, creative style without mocking her ambitions.
- v2 L640: Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+10; Aggressive=-10; Empathetic=+4

```text
L3626: By the time I made it to Anya’s rehearsal, I was running on fumes again. She was sitting cross-legged on a rug, strumming her guitar.
L3629: "There he is! My favorite unpaid cameraman."
L3632: "Glad to be of service. What’s the plan?"
L3635: "I’m thinking we film something raw, unfiluted. Just me and the music. What do you think?"
L3638: "I think you’re going to make me late for Jess’s track meet, but let’s do it."
L3641: She laughed, and we got to work.
```

### Scene 86 - Alex's bedroom — Falling asleep - L3647-L3662
Beat (`WCD_Story_Beats.txt` L533): Alex returns home and immediately collapses from exhaustion.

```text
L3647: By the time I got home that night, I barely made it to my bed before collapsing face-first.
L3650: "You’re going to run yourself into the ground, you know."
L3653: "I’m trying, Alexa. That’s all I can do."
L3656: Her voice softened, almost gentle.
L3659: "Just don’t forget—you matter too."
L3662: I didn’t have the energy to respond before sleep claimed me once again.
```

### Scene 87 - Riley's place — Reviewing her vlog - L3668-L3701
Beat (`WCD_Story_Beats.txt` L539): Alex visits Riley and gives constructive feedback on her latest video.
- v2 L650: Riley — recommended choice: Sigma. Reason: show confidence without scolding her; a 'be careful' Direct line is ranked poorly in stunt scenes.
- v2 L651: Flavor outcome map (all selectable): Flirt=+7; Sigma=+10; Direct=0; Deflect=-4; Witty=+4; Aggressive=-10; Empathetic=-7
- v2 L654: Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
- v2 L655: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.

```text
L3668: The blare of my alarm jolted me awake, the sunlight streaming through my window signaling another busy day ahead. I groaned, sitting up and running a hand through my hair.
L3671: "Ah, another day in the life of Alex the Workhorse. Aren’t we excited?"
L3674: "You don’t get tired of nagging, do you?"
L3677: "Just looking out for you, champ. Someone has to."
L3680: I ignored her, grabbed my phone, and saw a message from Riley. It was a link to her latest video with a caption that read, "Thoughts?"
L3683: I clicked the link and skimmed through her vlog about urban adventures in Chicago. By the time I arrived at her place later that morning, I already had notes prepared.
L3686: "I watched your video. It was good, but maybe tighten up the transitions between segments. Also, the audio in the outdoor shots could be clearer."
L3689: Riley’s face lit up as she opened the door.
L3692: "You actually watched it? Alex, you’re the best!"
L3695: She grabbed my arm, pulling her inside.
L3698: "I’ve been brainstorming more ideas! What do you think about a series where I try the craziest Chicago food challenges? Like, ten-pound burgers or ghost pepper hot wings?"
L3701: "Sounds like a recipe for indigestion, but it could work."
```

### Scene 88 - Amber's place — Product review - L3707-L3734
Beat (`WCD_Story_Beats.txt` L545): Alex reviews Amber's final lingerie design and tries to remain professional despite Amber deliberately making the situation awkward.
- v2 L660: Amber — recommended choice: Direct. Reason: give concrete, honest feedback on her business; avoid Flirt in investor scenes.
- v2 L661: Flavor outcome map (all selectable): Flirt=+4; Sigma=+7; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
- Note: Shares one prose section (3707-3767) with 89-90.

```text
L3707: After our brainstorming session, I headed to Amber’s place. She’d asked me to come over to review the final pitch for her lingerie line, but nothing could’ve prepared me for what greeted me when she opened the door.
L3710: Amber stood there in a barely-there eco-friendly thong and a matching bra. My jaw dropped.
L3713: "What? If you’re helping me sell this, you might as well see the product in action."
L3716: "I, uh… wasn’t expecting this."
L3719: "Relax, Alex. It’s just fabric. Now, tell me—does it scream ‘sustainable and sexy,’ or do I need to tweak the design?"
L3722: I averted my eyes, clearing my throat.
L3725: "It’s… definitely memorable. I think it’ll catch people’s attention."
L3728: She chuckled, leaning against the couch.
L3731: "Good. Because this is my last shot, Alex. If this pitch doesn’t work, I don’t know what I’ll do."
L3734: Before I could respond, my phone buzzed. It was Lily. I waved at Amber and left with my face hot from the image of Amber.
```

### Scene 89 - Lily's apartment — Movie night - L3737-L3767
Beat (`WCD_Story_Beats.txt` L551): Alex spends another evening with Lily, who seems increasingly emotionally dependent on him.
- v2 L666: Lily — recommended choice: Witty. Reason: use light Witty rather than teasing her failures.
- v2 L667: Flavor outcome map (all selectable): Flirt=+7; Sigma=-7; Direct=-4; Deflect=+4; Witty=+10; Aggressive=-10; Empathetic=0
- v2 L671: Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
- v2 L672: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Shares one prose section with 88 and 90; the 89/90 split is not marked in the prose.

```text
L3737: An hour later, I was at Lily’s apartment. She greeted me with her usual warm smile, though her energy seemed more subdued.
L3740: "Thanks for coming over! I thought we could watch a movie or something."
L3743: She led me inside, and within minutes, she knocked over a glass of water, tripped on her own rug, and accidentally spilled popcorn everywhere.
L3746: "You’re on a roll today."
L3749: She gave me a sheepish grin, sitting down next to me on the couch—closer than usual.
L3752: "Sorry, I’ve just been… off lately."
L3755: Her hand brushed against mine, lingering for a moment.
L3758: "Everything okay?"
L3761: She hesitated, then shook her head.
L3764: "Yeah, I’m fine. Just clumsy as ever, right?"
L3767: I didn’t push, though something in her tone made me wonder.
```

### Scene 90 - Lily's apartment — Growing emotional closeness - L3737-L3767
Beat (`WCD_Story_Beats.txt` L557): The evening becomes more intimate, but Alex and Lily ultimately stop short of taking their relationship further.
- v2 L678: Lily — recommended choice: Deflect. Reason: gently redirect self-deprecation and keep the exchange warm.
- v2 L679: Flavor outcome map (all selectable): Flirt=+7; Sigma=-7; Direct=-4; Deflect=+10; Witty=+4; Aggressive=-10; Empathetic=0
- v2 L683: Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
- v2 L684: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Shares one prose section with 88-89; the 89/90 split is not marked in the prose.

```text
L3737: An hour later, I was at Lily’s apartment. She greeted me with her usual warm smile, though her energy seemed more subdued.
L3740: "Thanks for coming over! I thought we could watch a movie or something."
L3743: She led me inside, and within minutes, she knocked over a glass of water, tripped on her own rug, and accidentally spilled popcorn everywhere.
L3746: "You’re on a roll today."
L3749: She gave me a sheepish grin, sitting down next to me on the couch—closer than usual.
L3752: "Sorry, I’ve just been… off lately."
L3755: Her hand brushed against mine, lingering for a moment.
L3758: "Everything okay?"
L3761: She hesitated, then shook her head.
L3764: "Yeah, I’m fine. Just clumsy as ever, right?"
L3767: I didn’t push, though something in her tone made me wonder.
```

### Scene 91 - Jess's Olympic tryout venue — Jess competes - L3803-L3815
Beat (`WCD_Story_Beats.txt` L563): Alex watches Jess compete in the Olympic tryouts. She wins her race and moves closer to her dream.
- v2 L690: Jess — recommended choice: Direct. Reason: be specific, accountable, and action-oriented; Deflect ranks poorly in the listed training scenes.
- v2 L691: Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=+10; Deflect=+4; Witty=-10; Aggressive=0; Empathetic=-4
- Note: Shares section with 92.

```text
L3803: At Jess’s tryouts, the air was electric. The crowd buzzed with anticipation, and I found myself leaning forward in my seat, fingers crossed as Jess took her place on the track.
L3806: She crouched at the starting line, her determined eyes fixed ahead.
L3809: “Runners, take your mark… set…”
L3812: The gunshot rang out, and Jess bolted like lightning. Her movements were fluid, powerful, and precise. I could barely keep up as she surged ahead of her competitors, crossing the finish line in first place.
L3815: The crowd erupted in cheers, and I jumped out of my seat, shouting, “That’s my girl!”
```

### Scene 92 - Outside the arena — Jess celebrates - L3818-L3848
Beat (`WCD_Story_Beats.txt` L569): Jess celebrates with Alex and explains that success means more to her because it could help her struggling family.
- v2 L696: Jess — recommended choice: Sigma. Reason: show calm confidence and respect her discipline.
- v2 L697: Flavor outcome map (all selectable): Flirt=-7; Sigma=+10; Direct=+7; Deflect=+4; Witty=-10; Aggressive=0; Empathetic=-4
- v2 L700: Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
- v2 L701: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Shares section with 91.

```text
L3818: Later, we met outside the arena, where Jess was still buzzing with energy.
L3821: “Did you see that, Alex? I actually did it!”
L3824: “You were incredible! I knew you could do it.”
L3827: She pulled me into a celebratory hug before stepping back to show off some surprisingly fluid dance moves.
L3830: “Since when do you dance?”
L3833: “There’s a lot you don’t know about me, Alex.”
L3836: She twirled, then stopped to face me, her expression softening.
L3839: “This isn’t just about the Olympics. It’s about proving to myself that I’m worth this success. And now… I can finally help my parents out of poverty.”
L3842: Her sincerity struck a chord, and I placed a hand on her shoulder.
L3845: “You’ve always been worth it, Jess. You just proved it to yourself.”
L3848: Jess gave me a big hug before running off to talk to her parents, who were watching in the crowd.
```

### Scene 95 - Street near the park — Alex encounters Olivia - L3893-L3920
Beat (`WCD_Story_Beats.txt` L587): Alex discovers Olivia being threatened by men connected to her father's debts. He intervenes and records the encounter.
- v2 L723: Olivia — recommended choice: Empathetic. Reason: early Flirt and Sigma miss; direct money talk ranks poorly, so use a non-transactional response (Empathetic remains unruled here).
- v2 L724: Flavor outcome map (all selectable): Flirt=0; Sigma=-4; Direct=-7; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10

```text
L3893: On my way home, my phone buzzed with a text from Amber, reminding me to prepare for the final investor meeting tomorrow. My mind was already racing with tasks when I spotted a commotion up ahead.
L3896: Olivia was cornered by a group of thugs, her so-called “friends” fleeing the scene.
L3899: "Typical."
L3902: I pulled out my phone, started recording, and shouted loud enough to make them hesitate.
L3905: "Hey! You’re being recorded. Back off now unless you want this sent to the cops!"
L3908: The thugs exchanged glances before slinking away, muttering curses.
L3911: Olivia turned to me, wide-eyed.
L3914: "Took you long enough. Do you know what could’ve happened to me?"
L3917: "You’re welcome, Oliva."
L3920: She crossed her arms, clearly shaken despite her attitude, and I decided to walk her to safety before I go home.
```

### Scene 96 - Olivia's front steps — Walking her home - L3926-L3935
Beat (`WCD_Story_Beats.txt` L593): Alex escorts Olivia home and she unexpectedly gives him serious advice about finding direction and stability.
- v2 L730: Olivia — recommended choice: Empathetic. Reason: early Flirt and Sigma miss; direct money talk ranks poorly, so use a non-transactional response (Empathetic remains unruled here).
- v2 L731: Flavor outcome map (all selectable): Flirt=-4; Sigma=-7; Direct=+7; Deflect=+4; Witty=0; Aggressive=-10; Empathetic=+10

```text
L3926: The walk to Olivia’s house was quiet, save for the occasional sound of her heels clicking against the pavement. Her usual haughty demeanor had softened slightly after the earlier encounter.
L3929: As we reached her front steps, she turned to me, her arms crossed but her voice uncharacteristically gentle.
L3932: "You know, Alex, you can’t keep drifting through life. If you want… well, if you want anything, you need to focus. Become stable. It’s not just about others relying on you—it’s about you believing in yourself."
L3935: Her words were true, too true. Before I could respond, she gave me a quick glance, muttered, “Goodnight,” and closed the door.
```

### Scene 97 - Alex's basement — Preparing for Amber - L3941-L3947
Beat (`WCD_Story_Beats.txt` L599): Alex returns home and prepares for Amber's final investor meeting.
- Note: Shares section with 98.

```text
L3941: Back at home, I dove into preparing for Amber’s final investor meeting. Alexa chimed in every so often, throwing sarcastic quips my way.
L3944: "You know, for someone who lives in a basement, you sure play business consultant pretty well. Maybe I should call you ‘Basement Shark.’"
L3947: "Yeah, yeah. Just let me focus."
```

### Scene 98 - Amber's investor meeting — Her breakthrough - L3950-L3968
Beat (`WCD_Story_Beats.txt` L605): Amber finally succeeds in securing investors for her eco-friendly company. Alex's support proves meaningful to her.
- v2 L742: Amber — recommended choice: Direct. Reason: give concrete, honest feedback on her business; avoid Flirt in investor scenes.
- v2 L743: Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=+10; Deflect=+4; Witty=-4; Aggressive=-10; Empathetic=0
- v2 L747: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L748: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Shares section with 97.

```text
L3950: The next morning, all the effort paid off. Amber nailed her pitch with precision and passion. By the end of the meeting, she had secured a few investors for her eco-friendly lingerie line.
L3953: "We did it, Alex! I couldn’t have done this without you."
L3956: She pulled me into a tight hug, her excitement contagious. As I was about to pull away, she leaned in to kiss my cheek—but somehow, it landed on my lips instead.
L3959: For a moment, we both froze. Her amber eyes searched mine before a playful smirk tugged at her lips.
L3962: "Guess I got a little carried away."
L3965: I opened my mouth to respond, but before I could, my phone buzzed. I gave Amber a quick hug before darting off leaving Amber looking confused.
L3968: "Alex! Get your butt over here, now!"
```

### Scene 99 - Riley's living room — Riley celebrates - L3974-L4016
Beat (`WCD_Story_Beats.txt` L611): Riley celebrates her viral helicopter video and discusses taking her channel to a new level.
- v2 L753: Riley — recommended choice: Sigma. Reason: show confidence without scolding her; a 'be careful' Direct line is ranked poorly in stunt scenes.
- v2 L754: Flavor outcome map (all selectable): Flirt=+7; Sigma=+10; Direct=0; Deflect=-4; Witty=+4; Aggressive=-10; Empathetic=-7
- v2 L757: Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
- v2 L758: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.

```text
L3974: When I arrived at Riley’s place, I was completely unprepared for what awaited me.
L3977: She stood in her living room, wearing nothing but an oversized shirt and socks, dancing to the beat of some viral remix blaring from her speakers.
L3980: "Uh, Riley, what’s… happening?"
L3983: She twirled around, flashing me a mischievous grin.
L3986: "Relax, Alex. I’m celebrating! Remember that helicopter stunt? The video went viral with millions of views!"
L3989: She stopped mid-dance, her eyes sparkling.
L3992: "We’re on the map, Alex. But we need bigger, crazier videos. And you’re my co-star."
L3995: I tried to focus on her words, but my gaze betrayed me, drifting downward. Riley noticed and smirked.
L3998: "See something you like?"
L4001: Before I could stammer out a response, she tugged the shirt up for a brief moment, flashing me with a laugh.
L4004: "Riley! I—uh—gotta go!"
L4007: As I scrambled for the door, her voice stopped me.
L4010: "Hey, Alex… You’re a great guy. If you ever feel like staying the night, my couch or my bed is always open. Start indulging in what you want, for once."
L4013: My face was burning up as I made my escape. I knew me being overweight played a part in why I was so hot. But, I knew the main reason I was feeling like I was on fire is because of Riley.
L4016: I watch adult content. But, I never saw a woman in real life like that.
```

### Scene 100 - Alex's bedroom — Lily's interview - L4022-L4040
Beat (`WCD_Story_Beats.txt` L617): Lily contacts Alex about a job interview, and he encourages her.
- v2 L764: Lily — recommended choice: Deflect. Reason: gently redirect self-deprecation and keep the exchange warm.
- v2 L765: Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+10; Witty=+7; Aggressive=-10; Empathetic=+4

```text
L4022: Later that evening, Lily texted me, excited about a store manager interview she had lined up.
L4025: "Do you think I can do it, Alex?"
L4028: "You’ve got this, Lily. You’re more capable than you realize."
L4031: She sent back a string of heart emojis before signing off.
L4034: As I lay on my bed, exhaustion catching up with me, Alexa piped up.
L4037: "You’re really running yourself ragged over these women, huh? What’s the plan after they all succeed? You gonna finally think about your life?"
L4040: Her words lingered as I drifted off to sleep, the weight of the question settling in every fiber of my being.
```

### Scene 101 - Dream World crossroads — Entering another dream - L4046-L4073
Beat (`WCD_Story_Beats.txt` L631): Alex awakens at the crossroads again and learns that the Conscious Labyrinth is his next challenge.
- Note: Shares section with 102.

```text
L4046: When I opened my eyes, the familiar crossroads of the dream world stretched out before me. The paths looked the same as before, but something about the atmosphere felt heavier, as though the weight of my recent decisions had left an imprint here.
L4049: Alexa’s snarky voice broke the silence.
L4052: "Well, well, Basement Shark, back at it again. You’re really making a habit of this, huh? I guess even your subconscious is tired of you procrastinating."
L4055: "Where now, Alexa?"
L4058: She didn’t miss a beat, her tone gleefully mocking as usual.
L4061: "Time to head into the conscious labyrinth. Oh, you’re gonna love this one. Picture your mind, but more... twisty and full of regret. Big, sparkly regret."
L4064: I turned toward the path she indicated, the maze looming in the distance. It wasn’t just a maze—it was alive. Its walls shimmered with a ghostly glow, shifting and twisting as though they were aware of my presence. Strange, eerie sounds echoed faintly, like whispers I couldn’t quite make out.
L4067: "You know, maybe I don’t have to go in there. Maybe we could just… hang out here? Take a break?"
L4070: "Sure, and while you’re at it, let’s invite the Puppetmaster over for tea. Get moving, slacker. Your brain isn’t going to untangle itself."
L4073: With a deep breath, I stepped onto the path leading to the labyrinth. The moment I did, the air around me changed. It was colder, heavier, and the whispers grew louder, swirling around me like an ominous melody.
```

### Scene 102 - Path to the labyrinth — Approaching - L4046-L4073
Beat (`WCD_Story_Beats.txt` L637): Alex follows the path toward the shifting maze.
- Note: Shares section with 101.

```text
L4046: When I opened my eyes, the familiar crossroads of the dream world stretched out before me. The paths looked the same as before, but something about the atmosphere felt heavier, as though the weight of my recent decisions had left an imprint here.
L4049: Alexa’s snarky voice broke the silence.
L4052: "Well, well, Basement Shark, back at it again. You’re really making a habit of this, huh? I guess even your subconscious is tired of you procrastinating."
L4055: "Where now, Alexa?"
L4058: She didn’t miss a beat, her tone gleefully mocking as usual.
L4061: "Time to head into the conscious labyrinth. Oh, you’re gonna love this one. Picture your mind, but more... twisty and full of regret. Big, sparkly regret."
L4064: I turned toward the path she indicated, the maze looming in the distance. It wasn’t just a maze—it was alive. Its walls shimmered with a ghostly glow, shifting and twisting as though they were aware of my presence. Strange, eerie sounds echoed faintly, like whispers I couldn’t quite make out.
L4067: "You know, maybe I don’t have to go in there. Maybe we could just… hang out here? Take a break?"
L4070: "Sure, and while you’re at it, let’s invite the Puppetmaster over for tea. Get moving, slacker. Your brain isn’t going to untangle itself."
L4073: With a deep breath, I stepped onto the path leading to the labyrinth. The moment I did, the air around me changed. It was colder, heavier, and the whispers grew louder, swirling around me like an ominous melody.
```

### Scene 103 - Conscious Labyrinth — Entering the maze - L4079-L4100
Beat (`WCD_Story_Beats.txt` L643): Alex enters the living labyrinth, where floating lights trigger memories and doubts.
- Note: Shares section with 104.

```text
L4079: As I entered, the labyrinth stretched endlessly in every direction. The walls glimmered with faint lights that shifted like fireflies, and strange orbs of light floated past me, each one murmuring something just out of reach.
L4082: "Welcome to the conscious labyrinth, Alex. Every twist, every turn, every creepy little light is part of your tangled mind. Good luck sorting this mess out. Or don’t. I’m fine either way."
L4085: "Gee, thanks for the words of encouragement."
L4088: I started down one corridor, the whispers following me like a shadow. The orbs floated closer, and one brushed against me, triggering a sudden flash of memory.
L4091: I was back in high school, fumbling through a presentation, my classmates laughing under their breath as I stumbled over my words.
L4094: "Okay, not exactly a confidence booster."
L4097: "You call that a memory? I’d give it a solid two out of ten for drama. Let’s find the juicy stuff, shall we?"
L4100: The maze shifted as I walked, paths closing behind me and new ones opening ahead. Every turn seemed to lead to another memory—some small, like the time I forgot my best friend’s birthday, and others overwhelming, like my parents’ disappointment when I was struggling in college.
```

### Scene 104 - Labyrinth corridor — High-school memories - L4079-L4100
Beat (`WCD_Story_Beats.txt` L649): The maze forces Alex to relive embarrassing memories from school and his earlier failures.
- Note: Shares section with 103.

```text
L4079: As I entered, the labyrinth stretched endlessly in every direction. The walls glimmered with faint lights that shifted like fireflies, and strange orbs of light floated past me, each one murmuring something just out of reach.
L4082: "Welcome to the conscious labyrinth, Alex. Every twist, every turn, every creepy little light is part of your tangled mind. Good luck sorting this mess out. Or don’t. I’m fine either way."
L4085: "Gee, thanks for the words of encouragement."
L4088: I started down one corridor, the whispers following me like a shadow. The orbs floated closer, and one brushed against me, triggering a sudden flash of memory.
L4091: I was back in high school, fumbling through a presentation, my classmates laughing under their breath as I stumbled over my words.
L4094: "Okay, not exactly a confidence booster."
L4097: "You call that a memory? I’d give it a solid two out of ten for drama. Let’s find the juicy stuff, shall we?"
L4100: The maze shifted as I walked, paths closing behind me and new ones opening ahead. Every turn seemed to lead to another memory—some small, like the time I forgot my best friend’s birthday, and others overwhelming, like my parents’ disappointment when I was struggling in college.
```

### Scene 105 - Central chamber — The conscious core - L4106-L4121
Beat (`WCD_Story_Beats.txt` L655): Alex reaches a central chamber containing a huge glowing sphere representing his conscious mind.
- Note: Shares section with 106-109; internal splits are approximate.

```text
L4106: Eventually, I reached a central chamber. The walls here pulsed with light, and in the middle hovered a massive, glowing sphere. Its surface rippled with images—snapshots of moments I’d tried to forget.
L4109: "Ooooh, this is the good stuff. That, my dear Alex, is your conscious core. Every thought, every choice, every failure—it’s all in there. Wanna poke it?"
L4112: "And if I don’t?"
L4115: "Then you stay stuck. Your choice."
L4118: Taking a deep breath, I stepped toward the sphere, the whispers around me rising to a deafening roar.
L4121: "Here goes nothing."
```

### Scene 106 - Room of Regrets — Entering the sphere - L4124-L4139
Beat (`WCD_Story_Beats.txt` L661): Alex steps into the sphere and finds himself surrounded by countless doors representing lives he could have lived.
- Note: Shares section with 105-109; approximate.

```text
L4124: I stepped into the glowing sphere, bracing myself for whatever bizarre experience my subconscious had cooked up this time. The moment I entered, the world around me dissolved into a vast, endless expanse.
L4127: Doors. Thousands no, millions of them stretched infinitely in every direction, hovering weightlessly in the void. Each one was unique. Some were ornate and gilded, others simple and battered. Some glowed faintly, while others seemed to thrum with a dark energy.
L4130: "Welcome to your Room of Regrets and What-Ifs. Take a good look, Basement Shark. Behind every door is a life you could have lived. Or could still live... if you weren’t such a mess."
L4133: I walked toward the nearest door, drawn by its faint shimmer. It looked like something out of a luxury hotel, with intricate carvings and a gold nameplate that read, “CEO.”
L4136: "What’s behind this one?"
L4139: "Oh, just your picture-perfect success story. You, as the big boss of some fancy tech empire. Top of the world, endless power, money raining down on you like confetti... go ahead, open it. What’s the worst that could happen?"
```

### Scene 107 - CEO reality — Successful Alex - L4142-L4169
Beat (`WCD_Story_Beats.txt` L667): Alex enters a fantasy where he is a wealthy technology executive. He discovers that his imagined success is lonely and emotionally empty.
- Note: Shares section with 105-109; approximate.

```text
L4142: Against my better judgment, I pushed the door open. A flood of light engulfed me, and suddenly, I was sitting in a massive office, a view of the Chicago skyline behind me. The desk in front of me was covered in stacks of papers, awards, and the latest high-tech gadgets.
L4145: Future Alex leaned back in a leather chair. "Well, look who decided to show up."
L4148: This version of me looked sharp—impeccably dressed, confident, and cold. But something about him made my stomach twist.
L4151: "So, this is what success looks like?"
L4154: "It’s what your success looks like. But tell me, where’s the catch?"
L4157: I turned to look around the office, only to notice it was eerily empty. No photos, no personal touches—just me and my empire.
L4160: "It’s lonely."
L4163: "That’s the price of ambition. But hey, you’ve got billions. Isn’t that what you wanted?"
L4166: The door began to leak dark tendrils of energy into the space behind me, bleeding into the infinite void. Panicked, I slammed it shut.
L4169: "Nice going, Alex. Now you’ve got a mess to clean up. On to the next bad decision?"
```

### Scene 108 - Musician reality — Famous Alex - L4172-L4190
Beat (`WCD_Story_Beats.txt` L673): Alex enters another possible life in which he is a famous musician. The fantasy gradually reveals the oppressive side of fame.
- Note: Shares section with 105-109; approximate.

```text
L4172: I wandered to another door, this one painted a vibrant red with musical notes carved into it. The nameplate read, “Musician.”
L4175: Opening it, I was blinded again, this time by flashing lights. I was on stage, surrounded by screaming fans.
L4178: Future Alex held a guitar. "Living the dream, huh? Fame, fortune, groupies..."
L4181: But as I watched, this version of me began to change. His smile twisted into a sneer, his eyes hollow. The adoration of the crowd felt suffocating.
L4184: "This... isn’t right."
L4187: When I closed the door, the chaos outside worsened. The void rippled, and more doors began leaking their twisted realities into the labyrinth.
L4190: "Congratulations! You’re officially the king of bad choices."
```

### Scene 109 - Love reality — Perfect relationship - L4193-L4211
Beat (`WCD_Story_Beats.txt` L679): Alex enters a fantasy where he has romantic happiness but realizes he has lost much of his individual identity.
- Note: Shares section with 105-108; approximate.

```text
L4193: I stopped in front of a third door, this one plain and wooden, with the word “Love” etched into it.
L4196: "Careful with this one. It’s a real heartbreaker."
L4199: Inside, I saw a life of pure bliss me, happy and in love, but... something was missing. My individuality, my drive. I was a shadow of myself, consumed by someone else’s happiness.
L4202: I slammed the door shut, shaking.
L4205: "Every option is wrong."
L4208: "Maybe that’s the point. Stop running from your choices. You can’t have every door. Pick one or none and deal with it."
L4211: The pressure of endless “what-ifs” bore down on me, but I couldn’t afford to let the labyrinth collapse. I had to find away out.
```

### Scene 110 - Labyrinth — Reality choices collapse - L4217-L4238
Beat (`WCD_Story_Beats.txt` L685): The various fantasy doors begin leaking into one another as Alex becomes overwhelmed by the endless possibilities.
- Note: Shares section with 111-112; approximate.

```text
L4217: I staggered back, heart pounding, as the maze around me began to warp. The leaking doors bled distorted realities into the labyrinth, their edges glowing ominously. It felt as though I were standing in the eye of a storm.
L4220: "You’ve got about thirty seconds before this place implodes and you’re stuck in your own indecision forever. Pick a direction, Basement Boy, or die drowning in your almosts."
L4223: "Why don’t you ever have anything helpful to say?"
L4226: "If you wanted a pep talk, you should’ve conjured your imaginary high school football coach."
L4229: I turned toward another door, hesitated, then spun around, overwhelmed. Each option screamed at me, beckoning with promises of happiness and success, but they all felt wrong.
L4232: "None of these are real. Even if I choose one, it’s all fake, right? Just another twisted scenario cooked up by my subconscious."
L4235: "Ding ding! But here’s the kicker: you still have to decide. You can’t just stand here like a deer in headlights. This mess only ends when you move forward."
L4238: The words hit me like a slap. Moving forward. That’s what I’d been avoiding my entire life, wasn’t it? Too scared to choose, too scared to fail.
```

### Scene 111 - Plain door — Choosing uncertainty - L4241-L4271
Beat (`WCD_Story_Beats.txt` L691): Alex chooses a simple, unpromising door rather than one offering wealth, fame, or guaranteed happiness.
- Note: Shares section with 110, 112; approximate.

```text
L4241: Suddenly, a new door appeared before me. It was plain, unadorned, and slightly ajar, as if waiting for me. There was no inscription, no promise of fame or love or power—just emptiness.
L4244: "Oh, look. A boring door for boring Alex. Perfect fit."
L4247: I ignored her, walking toward it slowly. My heart raced, but my mind was oddly calm. This wasn’t a promise of anything. It was just... the unknown.
L4250: "If I pick this door, what happens?"
L4253: "No idea. Might be your way out, might be another trap. Only one way to find out, genius."
L4256: I reached for the handle, but before I could open it, the leaking doors behind me began to burst. A distorted version of my CEO self emerged from one, laughing maniacally. From another, the hollow-eyed musician lunged forward, his guitar swinging like a weapon.
L4259: "Stay with us, Alex. You’ll never have to risk failure again."
L4262: "The spotlight’s warm, isn’t it? Don’t you want to shine?"
L4265: They closed in, their forms twisting grotesquely. My pulse quickened as I grabbed the door handle, unsure if it was salvation or another nightmare.
L4268: "I don’t need perfection. I don’t need promises. I just need... a chance."
L4271: With a deep breath, I yanked the door open and stepped through.
```

### Scene 112 - Field of stars — Emerging from the labyrinth - L4274-L4280
Beat (`WCD_Story_Beats.txt` L697): Alex enters an endless field of stars and realizes that moving forward without knowing the outcome is better than remaining trapped by endless "what-ifs."
- Note: Shares section with 110-111.

```text
L4274: The chaos behind me faded instantly. The oppressive noise and swirling lights dissolved into nothingness. I found myself standing in a quiet, endless field of stars, my own breathing the only sound.
L4277: "Well, well. Look who finally grew a spine."
L4280: The stars shimmered, their light forming a faint path ahead. I took a step forward, my mind strangely clear. Whatever lay ahead, I was ready to face it.
```

### Scene 113 - Parents' basement — False awakening - L4286-L4298
Beat (`WCD_Story_Beats.txt` L703): Alex wakes in his basement but quickly notices that the clock is running backward.
- Note: Shares section with 114-115.

```text
L4286: I gasped awake in my parents’ basement, my heart racing. My bed was the same; the overhead light flickered the same way it always had. The faint hum of the refrigerator upstairs buzzed in my ears, grounding me.
L4289: "I’m back. Finally."
L4292: I sat up and rubbed my face, the memory of the labyrinth already fading. My laptop was still on the desk, the glow of the screen saver casting shadows. Something about the silence felt... off.
L4295: I glanced at the clock on the wall. It read 12:34, but the second hand was ticking backward. My stomach twisted.
L4298: "It’s just a dream hangover. Probably overthinking it."
```

### Scene 114 - Bathroom — The wrong reflection - L4301-L4307
Beat (`WCD_Story_Beats.txt` L709): Alex sees his reflection behaving incorrectly and realizes that his supposed awakening is another layer of the dream.
- Note: Shares section with 113, 115.

```text
L4301: I stood and walked to the bathroom to splash some water on my face. The mirror was fogged over, even though the bathroom hadn’t been used. As I wiped it clear, I froze.
L4304: My reflection stared back, but it wasn’t quite me. My eyes were slightly too big, my smile faintly crooked in a way it shouldn’t be. When I blinked, the reflection didn’t.
L4307: "Okay, nope."
```

### Scene 115 - Kitchen — The false version of Mom - L4310-L4358
Beat (`WCD_Story_Beats.txt` L715): Alex finds a strange version of his mother behaving mechanically. She encourages him to stay asleep.
- Note: Shares section with 113-114.

```text
L4310: I backed out of the bathroom, my hands shaking. My phone buzzed on the nightstand. I grabbed it like a lifeline and saw a voice message from Amber:
L4313: "Big investor meeting tomorrow. Don’t let me down, Alex."
L4316: The words felt normal, but something about the tone seemed off. It was... cold. Robotic.
L4319: "Congrats, champ. You’re still stuck. Welcome to the part where your brain really starts to mess with you."
L4322: "What are you talking about? I’m awake. I’m back in my basement!"
L4325: "If this is reality, why is your clock doing the moonwalk? Why does Amber sound like a stockbroker from hell? Face it, buddy you’re still in the dream. And it’s only gonna get worse."
L4328: I clenched my fists, refusing to believe her. I stormed upstairs, needing to feel the air outside, to confirm this was real.
L4331: The kitchen looked normal at first glance, but then I noticed the fridge door was open. Inside, instead of food, there were empty, unmarked cans stacked in neat rows. My mom was at the sink, scrubbing the same plate over and over again, her movements mechanical.
L4334: "Mom?"
L4337: She didn’t turn around.
L4340: "Mom!"
L4343: When she turned, her face was blank, her eyes hollow. She tilted her head like a puppet on strings and spoke in a voice that didn’t belong to her.
L4346: "Why don’t you stay, Alex? You don’t have to wake up."
L4349: I stumbled back, my pulse pounding in my ears. The walls of the kitchen began to twist, the edges blurring.
L4352: "Told you. You’re on a loop, genius. Break it, or this is your life forever."
L4355: The floor beneath me started to crumble, plunging me into darkness. I screamed as I fell, only to wake up back in my basement again.
L4358: The clock still ticked backward.
```

### Scene 116 - Basement — Other Alex returns - L4364-L4424
Beat (`WCD_Story_Beats.txt` L721): Alex falls back into the basement and encounters another dark version of himself.
- Note: Shares section with 117-119; approximate.

```text
L4364: I shot up in bed, drenched in sweat. My heart pounded so hard it felt like it might break through my chest. The clock on the wall still ticked backward, the sound louder and sharper than before.
L4367: "Okay, Alex. Think. This isn’t real. It can’t be real."
L4370: I reached for my phone, only to find it wasn’t on the nightstand where I’d left it. Instead, there was a sticky note with the words “Stop running.”
L4373: "Ooo, cryptic. I like it."
L4376: "Alexa, what the hell is going on? How do I break out of this?"
L4379: "That’s the million-dollar question, isn’t it? Maybe stop ignoring all the creepy little details and face what’s right in front of you."
L4382: I ignored her, swinging my legs out of bed. The floor felt colder than it should have, like walking on ice. I opened the basement door and called out.
L4385: "Mom? Dad?"
L4388: No answer. The silence was oppressive, thick enough to choke on. I climbed the stairs, each step creaking unnaturally loud, and pushed open the door to the kitchen.
L4391: It was empty. No mom. No dad. No flickering light over the sink. Everything was... too still. I walked to the window and looked out. The world outside was wrong.
L4394: The sky was a swirling red, like blood and fire mixed together. Trees stretched unnaturally high, their branches writhing like living things. I stumbled back, nearly tripping over a chair.
L4397: "This isn’t real. This isn’t real!"
L4400: "Nope, it’s not. But it sure feels real, huh? Maybe if you’d stop running around like a headless chicken, we could figure out what this place is trying to tell you."
L4403: The sticky note on the nightstand flashed in my mind. “Stop running.”
L4406: I took a deep breath, trying to steady myself.
L4409: "Fine. If I’m not supposed to run, then... what do I do?"
L4412: A low, rhythmic knocking echoed through the house. My stomach twisted as I turned toward the basement stairs. The sound wasn’t coming from the front door. It was coming from below.
L4415: "Oh, great. Basement knocks. That’s never a bad sign."
L4418: I grabbed a flashlight from the counter and headed back down. The knocking grew louder with each step, echoing like a heartbeat. When I reached the bottom, I froze.
L4421: There, standing in the middle of the basement, was me.
L4424: He looked exactly like me, down to the faint scar on his chin. But his eyes were pitch black, like two voids swallowing all the light around them.
```

### Scene 117 - Basement — Confrontation with Other Alex - L4427-L4502
Beat (`WCD_Story_Beats.txt` L727): Other Alex forces Alex to confront his failures, insecurity, and dependence on the seven women.
- Note: Shares section with 116, 118-119; approximate.

```text
L4427: "Finally stopped running, huh?"
L4430: "What... what are you?"
L4433: "I’m the part of you that you’ve been avoiding. The part you’re too scared to face."
L4436: I stepped back, my grip tightening on the flashlight.
L4439: "What do you want from me?"
L4442: "What I want? Oh, buddy, this isn’t about me. This is about you."
L4445: He gestured around the room, and suddenly, memories flashed across the walls like a movie reel. There I was, failing a job interview, stammering through excuses to my parents, being rejected by high school crush. Each scene stabbed like a dagger.
L4448: "I didn’t ask for this. I’m trying. I’m trying to fix everything!"
L4451: "Fix it? You don’t even know what ‘it’ is. You’re too scared to even define your own goals. You’d rather distract yourself with everyone else’s problems than face your own."
L4454: "That’s not true!"
L4457: The flashlight flickered violently, and for a moment, the basement was plunged into darkness. When the light came back on, Other Alex was directly in front of me, his face inches from mine.
L4460: "Then why are you still here? Why haven’t you taken control?"
L4463: I stumbled back, my heart racing. Alexa’s voice chimed in, cutting through the tension.
L4466: "Wow, he’s got you good, huh? Honestly, I’d just punch him and see what happens. It’s not like this can get worse."
L4469: "Not helping, Alexa!"
L4472: "Oh, she’s helping more than you think. That snarky little gem of yours? She’s the only reason you’re still standing. But even she can’t save you from yourself."
L4475: The walls of the basement began to melt, the memories leaking out like liquid shadows. They formed grotesque shapes, towering over me, their faces twisted versions of people I knew Amber, Jess, Sarah, even my parents.
L4478: "You’ll never be enough to help me. You’re a nobody."
L4481: "You’re not strong enough to handle my world."
L4484: "You’ll always be a disappointment."
L4487: I dropped to my knees, the weight of their words pressing down on me.
L4490: "Stop it! Just stop!"
L4493: Other Alex: "Why? This is the truth you’ve been running from. You’re terrified of failing, so you’ve convinced yourself that playing sidekick to seven women will somehow give your life meaning. But it won’t. You’ll still be stuck. Alone. Useless."
L4496: I clenched my fists, anger bubbling to the surface.
L4499: "No. I’m not useless. I’ve helped them. I’ve made a difference."
L4502: "Have you? Or are you just another distraction in their lives, like they are in yours?"
```

### Scene 118 - Basement — Alex breaks the illusion - L4505-L4514
Beat (`WCD_Story_Beats.txt` L733): Alex finally rejects the idea that he is useless and uses his determination to destroy the nightmare's hold.
- Note: Shares section with 116-117, 119; approximate.

```text
L4505: The shadows closed in, but something inside me snapped. I stood, raising the flashlight.
L4508: "Maybe I don’t have all the answers yet, but I’m done letting you control me. I’ll figure it out, and I’ll do it on my terms."
L4511: The beam of light surged, cutting through the darkness. The shadows screamed and dissolved, and Other Alex’s grin faded.
L4514: "We’ll see about that."
```

### Scene 119 - Parents' basement — Genuine awakening - L4517-L4523
Beat (`WCD_Story_Beats.txt` L739): Alex returns to what appears to be reality, now more confident and prepared to face his problems.
- Note: Shares section with 116-118.

```text
L4517: With one final burst of light, the room disappeared. When I opened my eyes, I was back in my basement. But something felt... different.
L4520: "Well, look who’s growing a pair. Took you long enough."
L4523: I exhaled, a sense of control settling in my chest. It wasn’t over, but I was ready for whatever, or so I thought.
```

### Scene 120 - The Rusty Note — Anya performs - L4529-L4541
Beat (`WCD_Story_Beats.txt` L753): Alex meets Anya at the Rusty Note and watches her perform before the audience.
- v2 L869: Anya — recommended choice: Deflect. Reason: keep the tone easy and nonjudgmental.
- v2 L870: Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+10; Witty=+7; Aggressive=-10; Empathetic=+4
- Note: Shares section with 121-122.

```text
L4529: I woke up with the buzz of my phone dragging me out of sleep. The faint remnants of the dream still lingered fragments of light, shadows, and Other Alex's smirk fading into nothing. My head felt heavy, but the notification on my screen demanded attention.
L4532: Anya: "Meet me at The Rusty Note. It’s important."
L4535: The Rusty Note. A bar. Not exactly my scene, but when Anya asks, it’s hard to say no. After a quick shower and a change into my least-ratty clothes, I headed out.
L4538: The bar was alive with energy. Strings of lights hung low, casting warm glows over the crowded tables. The makeshift stage was set, and there she was Anya, a natural performer. Her wild hair caught the light, her guitar slung over her shoulder like an extension of herself. She smiled when she spotted me, motioning for me to come to the front row.
L4541: The crowd erupted into cheers as she started to play. Her fingers danced over the strings, her voice soulful and raw. She was mesmerizing. It was like the music poured directly from her heart, weaving through the audience and binding us all together.
```

### Scene 121 - The Rusty Note backstage — Anya opens up - L4544-L4589
Beat (`WCD_Story_Beats.txt` L759): Backstage, Anya explains how important Alex's support has become to her.
- v2 L875: Anya — recommended choice: Empathetic. Reason: validate her experience and choices; do not reduce her band to a hobby.
- v2 L876: Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
- v2 L879: Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
- v2 L880: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L881: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Shares section with 120, 122.

```text
L4544: When the set ended, I found myself backstage with her, in a cramped room that smelled of sweat and cheap beer. She set her guitar down carefully, her face glowing with adrenaline and pride.
L4547: "Did you see them? They loved me."
L4550: "Of course they did. You were incredible."
L4553: She laughed, leaning against a beat-up amp.
L4556: "You always say that. But it’s different now. People are really starting to notice me. It’s scary, you know? But... exciting."
L4559: Her eyes softened as she looked at me.
L4562: "You believed in me when I was just a girl with a guitar and a dream. You’re a kind soul, Alex. Even if you are pretty indecisive."
L4565: I scratched the back of my neck, unsure how to respond. She stepped closer, her presence filling the tiny room.
L4568: "I just hope you’ll always be there. In the front row. Listening to me pour my heart out."
L4571: Her words hit me hard, and before I knew it, I had wrapped my arms around her. A hug meant to reassure her as much as myself.
L4574: "Of course I will. Always."
L4577: She leaned her cheek against mine, her voice dropping to a whisper.
L4580: "Good. And, I’d love to hear you sing... while I play with your instrument."
L4583: I swallowed hard, my face burning as she smirked, her hand sliding lower grabbing me boldly below the belt. My brain short-circuited, unsure whether to laugh, panic, or lean into the moment.
L4586: But just as the tension reached a boiling point, her phone buzzed. She sighed dramatically, pulling away.
L4589: "Duty calls. Don’t go getting boring on me while I’m gone, okay big guy?"
```

### Scene 122 - Outside The Rusty Note — The warning - L4592-L4598
Beat (`WCD_Story_Beats.txt` L765): Alex receives an ominous anonymous message warning him to stay away from Olivia.
- v2 L887: Anya — recommended choice: Empathetic. Reason: validate her experience and choices; do not reduce her band to a hobby.
- v2 L888: Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
- Note: Shares section with 120-121.

```text
L4592: I watched her leave, her silhouette disappearing into the noise of the bar. As I stepped outside into the cool Chicago air, my phone vibrated again.
L4595: Unknown Number: "Stay away from Olivia. This is your only warning."
L4598: My heart dropped. The night wasn’t over yet.
```

### Scene 123 - Lincoln Park — Olivia's father-related threat - L4604-L4625
Beat (`WCD_Story_Beats.txt` L771): Alex finds Olivia being confronted by men demanding repayment of her father's debts.
- v2 L893: Olivia — recommended choice: Empathetic. Reason: support her autonomy and safety; do not reduce her to her father's money or status (contextual recommendation, unless a specific late-scene hit applies).
- v2 L894: Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=-10; Deflect=-4; Witty=-7; Aggressive=+7; Empathetic=+10
- v2 L897: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L898: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Shares section with 124-125.

```text
L4604: The night felt colder as I left The Rusty Note, Anya’s laughter still echoing faintly in my ears. The text from the unknown number sat heavy in my pocket, its ominous warning impossible to ignore. I tried shaking it off as paranoia—until I saw her.
L4607: Olivia, of all people, standing at the entrance of Lincoln Park. She was almost unrecognizable, wearing a plain hoodie instead of her usual designer outfits. Her face was tense, lips pursed as she faced two men in suits that didn’t quite match their rough demeanor.
L4610: I ducked behind a tree, straining to hear the conversation.
L4613: Man 1: "Your father’s debt is a problem, Olivia. You know what happens when people don’t pay up."
L4616: "I’ve told you, I’m not part of his mess! I didn’t ask for any of this!"
L4619: "Doesn’t matter. He’s your blood, and someone has to make things right. You think your rich-girl act is gonna save you?"
L4622: My stomach twisted as one of them stepped closer, pointing a finger inches from her face.
L4625: "Your daddy’s botched deal put us in a bad spot. We want the money, or someone’s gonna pay whether it’s him, or you."
```

### Scene 124 - Lincoln Park — Alex intervenes - L4628-L4688
Beat (`WCD_Story_Beats.txt` L777): Alex records the confrontation and scares the men away by threatening to involve police.
- v2 L903: Olivia — recommended choice: Empathetic. Reason: support her autonomy and safety; do not reduce her to her father's money or status (contextual recommendation, unless a specific late-scene hit applies).
- v2 L904: Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=-4; Deflect=-7; Witty=-10; Aggressive=+7; Empathetic=+10
- v2 L907: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L908: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Shares section with 123, 125.

```text
L4628: I couldn’t stay hidden any longer. My feet moved before my brain could stop them.
L4631: "Hey! Step away from her."
L4634: Both men turned to me, their faces shifting from surprise to annoyance. Olivia whipped her head around, her eyes wide with a mixture of shock and frustration.
L4637: "Who the hell are you?"
L4640: I held up my phone, tapping the screen to start recording.
L4643: "Doesn’t matter. What matters is I’m recording this, and you’re not gonna lay a hand on her."
L4646: The first man sneered, taking a step toward me.
L4649: "You think a phone’s gonna stop us?"
L4652: "No, but the cops seeing this video might."
L4655: The men hesitated, exchanging a glance. Olivia, however, looked furious—not at them, but at me.
L4658: "Alex, what are you doing?! Stay out of this!"
L4661: "I’m helping you. They’re threatening you, Olivia."
L4664: She groaned, pulling her hood tighter around her face.
L4667: "I don’t need your help! This is my problem, not yours. Go home and focus on your life!"
L4670: The men seemed to be weighing their options when one of them spat on the ground.
L4673: "You’re lucky we don’t like witnesses. This ain’t over."
L4676: They turned and walked away, their dark silhouettes fading into the park’s shadows. I let out a breath I didn’t realize I was holding, but Olivia wasn’t relieved.
L4679: "What part of ‘stay out of it’ don’t you understand?"
L4682: "They were threatening you! I couldn’t just walk away."
L4685: Her voice turned icy.
L4688: "You think you’re some kind of hero? You’re not. You’re a guy living in a basement with no direction. What are you gonna do when they come after you next?"
```

### Scene 125 - Lincoln Park — Drive-by attack - L4691-L4706
Beat (`WCD_Story_Beats.txt` L783): A black car approaches and gunfire erupts. Alex protects Olivia from the attack.
- v2 L913: Olivia — recommended choice: Empathetic. Reason: support her autonomy and safety; do not reduce her to her father's money or status (contextual recommendation, unless a specific late-scene hit applies).
- v2 L914: Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
- Note: Shares section with 123-124.

```text
L4691: Before I could respond, the screech of tires echoed in the distance. A black car sped toward us, its windows rolling down. My heart sank as I saw the glint of a gun barrel.
L4694: "Get down!"
L4697: I tackled Olivia to the ground as shots rang out, splintering the park bench behind us. The car sped off, leaving us in stunned silence.
L4700: She shoved me off her, glaring.
L4703: "This is why I told you to stay out of it. Now they’ll come for both of us."
L4706: I didn’t know what scared me more—the fact that she might be right, or the look in her eyes that said she regretted me helping.
```

### Scene 126 - Lincoln Park — Aftermath - L4712-L4751
Beat (`WCD_Story_Beats.txt` L789): Olivia angrily tells Alex that his intervention has now made him a target too.
- v2 L919: Olivia — recommended choice: Empathetic. Reason: support her autonomy and safety; do not reduce her to her father's money or status (contextual recommendation, unless a specific late-scene hit applies).
- v2 L920: Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
- Note: Shares section with 127; approximate.

```text
L4712: The sound of the gunshots still echoed in my ears as Olivia and I lay on the damp ground of the park, breathing heavily. She pushed herself up, brushing dirt off her hoodie with trembling hands. Her jaw was clenched so tightly I thought she might snap a tooth.
L4715: "Do you have any idea what you’ve done?!"
L4718: I sat up, my heart racing.
L4721: "I saved your life. You’re welcome."
L4724: She spun around, her eyes blazing.
L4727: "Saved me? You’ve painted a target on your back! Do you think those guys are just going to let this slide? You’re playing a game you can’t win, Alex."
L4730: Her words stung, but I forced myself to keep calm.
L4733: "So what? I was supposed to just let them threaten you? Watch you get hurt—or worse? Sorry, but I’m not that guy."
L4736: She shook her head, pacing in tight circles.
L4739: "You don’t get it. This isn’t some action movie where the hero swoops in and everything works out fine. These people don’t care about rules or your stupid phone. They’ll come for you, and when they do, you’ll wish you listened to me."
L4742: I stood, brushing off my jeans.
L4745: "Maybe, but I couldn’t just stand there. Whether you like it or not, Olivia, you deserve better than this mess."
L4748: She froze, her shoulders stiffening.
L4751: "You don’t know what I deserve."
```

### Scene 127 - Lincoln Park — Olivia explains her situation - L4754-L4802
Beat (`WCD_Story_Beats.txt` L795): Olivia finally admits that her father's criminal connections have trapped her in a life she never wanted.
- v2 L925: Olivia — recommended choice: Empathetic. Reason: support her autonomy and safety; do not reduce her to her father's money or status (contextual recommendation, unless a specific late-scene hit applies).
- v2 L926: Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
- Note: Shares section with 126; approximate.

```text
L4754: Her voice was quiet now, almost a whisper, and for a moment, I saw something crack in her icy exterior something different. She turned away from me, wrapping her arms around herself.
L4757: "Then tell me. Help me understand. Why are you even involved in this? You don’t have to follow in your father’s footsteps."
L4760: She let out a bitter laugh, her back still to me.
L4763: "It’s not that simple. I didn’t ask for this life, Alex. But when you grow up with a man like him, you learn quick that walking away isn’t an option. He may be a criminal, but he’s still my dad."
L4766: Her voice broke slightly on the last word, and I stepped closer, my anger softening.
L4769: "You can still get out, Olivia. I know it’s not easy, but you don’t have to do this alone."
L4772: She turned back to me, her eyes glossy but defiant.
L4775: "And what? Rely on you? A guy who can barely handle his own life? Face it, Alex—you’re just as stuck as I am."
L4778: The words hit harder than I expected. She wasn’t wrong, but hearing it out loud cut deeper than I thought it would.
L4781: Before I could respond, her phone buzzed. She glanced at the screen, her expression tightening.
L4784: "I have to go."
L4787: "Go where? Olivia, wait—"
L4790: She started walking away, her pace brisk.
L4793: "You don’t have to do this alone!"
L4796: She stopped briefly, looking back over her shoulder.
L4799: "Maybe not, but right now, I don’t have a choice."
L4802: And with that, she disappeared into the shadows, leaving me alone in the park with the shattered remnants of my good intentions.
```

### Scene 128 - Walk home — Alex reflects - L4808-L4862
Beat (`WCD_Story_Beats.txt` L801): Alex walks home wondering whether he is actually capable of helping Olivia.
- Note: Shares section with 129.

```text
L4808: The park was eerily quiet after Olivia left, the faint rustling of leaves the only sound accompanying my thoughts. My mind raced, replaying the confrontation over and over. I should have said more. I should have done more. But what? Olivia was right—I was just some guy who couldn’t keep his life together. What good was I to her or anyone else?
L4811: "Nice job, hero. Nothing like a good ol' drive-by to spice up a Tuesday night, huh?"
L4814: I sighed, running a hand through my hair.
L4817: "Not now, Alexa."
L4820: "Oh, no, we’re doing this. Let’s talk about how you’re suddenly playing knight in shining armor for a girl who wouldn’t spit on you if you were on fire yesterday."
L4823: "She’s not like that."
L4826: "Oh, please. Olivia’s as predictable as they come. Princess Complex, daddy issues, and a penchant for drama. She’s practically a walking Lifetime movie."
L4829: I clenched my fists, frustration bubbling to the surface.
L4832: "She’s in trouble, Alexa. Real trouble. I couldn’t just leave her there."
L4835: "Sure, and now you’ve got a front-row seat to your own death. What’s the plan, Alex? Join a gang? Start a turf war? Because that’s where this is heading if you don’t step back."
L4838: Her words stung, but I couldn’t deny there was a shred of truth in them.
L4841: "I don’t have a plan, okay? But I can’t just… ignore it. She needs help."
L4844: "And you think you’re the guy to provide it? Hate to break it to you, but you can barely keep your lights on, let alone save someone from her own bad decisions."
L4847: I opened my mouth to retort but stopped. What could I even say? Alexa was right—I wasn’t equipped for this. Still, the thought of Olivia walking into danger made my stomach churn.
L4850: My phone buzzed, pulling me out of my spiraling thoughts. A text from Amber:
L4853: "Investor follow-up tomorrow at noon. Be ready to bring your A-game!"
L4856: I groaned. As much as I wanted to stay focused on Olivia’s situation, the rest of my life wasn’t slowing down for me to figure it out.
L4859: "Guess I’ll just add ‘corporate savior’ to my to-do list."
L4862: "Oh, good. Because juggling seven women’s lives wasn’t complicated enough. Let’s throw more corporate politics into the mix. You’re really killing it, Alex."
```

### Scene 129 - Parents' basement — Returning home - L4865-L4880
Beat (`WCD_Story_Beats.txt` L807): Alex returns to the basement and admits to Alexa that he doesn't know what to do.
- Note: Shares section with 128.

```text
L4865: Ignoring her, I started walking home, my mind still on Olivia. When I finally made it back to the basement, I sank onto my mattress and stared at the ceiling.
L4868: "I don’t know what to do, Alexa."
L4871: For once, she didn’t reply with a snarky comment.
L4874: "You’re in over your head. But maybe, just maybe, you’ll figure it out. You always do."
L4877: Her words were oddly comforting, even if I wasn’t sure I believed them.
L4880: I closed my eyes, hoping for sleep but knowing that, more than likely, I’d wake up in another twisted version of the dreamworld.
```

### Scene 130 - Downtown café — Amber's investor ultimatum - L4886-L4976
Beat (`WCD_Story_Beats.txt` L813): Amber reveals that her investors want Alex to serve as collateral. Alex feels betrayed that she would put his life at risk for her company.
- v2 L941: Amber — recommended choice: Direct. Reason: give concrete, honest feedback on her business; avoid Flirt in investor scenes.
- v2 L942: Flavor outcome map (all selectable): Flirt=-10; Sigma=+4; Direct=+10; Deflect=0; Witty=-7; Aggressive=+7; Empathetic=-4
- v2 L947: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L948: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.

```text
L4886: The morning light hit me square in the face, pulling me from restless sleep. My phone buzzed incessantly, reminding me of my meeting with Amber. I groaned, dragging myself out of bed.
L4889: "Why does every day feel like I’m walking into a storm?"
L4892: Alexa stayed quiet, which was rare, but I didn’t question it. Maybe she knew I wasn’t in the mood for her usual snark.
L4895: By the time I reached the café where Amber had asked to meet, she was already there, dressed in a sharp suit that somehow looked both professional and edgy. Her eco-friendly lingerie startup might’ve been unconventional, but she could command a room when she wanted to.
L4898: "Alex! Right on time."
L4901: "Barely. What’s this big meeting about? You sounded urgent."
L4904: She waved for me to sit, her expression shifting to something more serious.
L4907: "Okay, so… I’ve got good news and bad news. The good news is, we’ve got interest from a massive investor group. The kind of money that could take my brand global overnight."
L4910: I narrowed my eyes. "And the bad news?"
L4913: Amber hesitated, her fingers fidgeting with the edge of her notebook.
L4916: "They… well, they’re asking for collateral. Something or someone they can hold accountable if things go south."
L4919: My stomach dropped.
L4922: "Amber, what are you saying?"
L4925: "They suggested you, Alex. Just as a formality! You’ve been so involved with the business, they see you as a natural partner. If things go wrong, it’s not like they’d do anything. It’s just to ensure I stay committed."
L4928: I stared at her, disbelief washing over me.
L4931: "Amber, that’s not collateral that’s my life on the line. Do you even hear yourself right now?"
L4934: Her eyes darted around the room before she leaned in closer, lowering her voice.
L4937: "Look, I know it sounds bad. But these guys have connections. If I back out now, they’ll crush the brand. Steal everything I’ve worked for. You don’t know how ruthless they are."
L4940: "So your solution is to throw me to the wolves? Amber, this is insane."
L4943: Her voice cracked, and I could see the desperation in her eyes.
L4946: "Alex, this is my dream! My chance to prove everyone wrong to make a difference in this world. I’ve fought so hard to get here, and I can’t let it slip away. Please, you’ve got to understand."
L4949: I leaned back, trying to process. The woman I cared about was asking me to risk everything for a dream that might not even succeed.
L4952: "What happens if it fails, Amber? What happens to me then? Or are you so blinded by ambition that you don’t care?"
L4955: Tears welled up in her eyes, but she didn’t back down.
L4958: "Of course I care! But you’ve seen the investors I don’t have a choice. If we back out, they’ll destroy everything anyway. They’ll take the brand, my ideas… everything."
L4961: "Then walk away! Let them take it. We’ll figure something else out. Together."
L4964: She shook her head, her voice trembling.
L4967: "You don’t get it, Alex. This isn’t just about me. It’s about proving to the world that people like me small-time dreamers can make it big. If I walk away, I’ll lose everything, including you."
L4970: The words hung in the air like a knife.
L4973: "Amber, if you go through with this… you’re choosing them over me. And I can’t—"
L4976: I stood, unable to finish the sentence. Her tearful eyes followed me as I walked out, my chest tight with anger and heartbreak.
```

### Scene 131 - Street outside café — Alex leaves Amber - L4982-L5021
Beat (`WCD_Story_Beats.txt` L819): Alex storms away from the café and struggles to process Amber's decision.
- v2 L953: Amber — recommended choice: Direct. Reason: be clear and practical, not vague praise.
- v2 L954: Flavor outcome map (all selectable): Flirt=+4; Sigma=+7; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
- Note: Shares section with 132.

```text
L4982: I stormed out of the café, my head spinning. Amber’s words echoed in my mind, cutting deeper with each replay. I couldn’t believe she’d put me in this position, of all people, who had been there for her through every setback.
L4985: My phone buzzed in my pocket. Pulling it out, I saw a text from Lily: “Hey! Just got out of the interview. It went great! Let’s celebrate later, okay?”
L4988: I wanted to smile, but the weight of my conversation with Amber dragged me down. Instead of replying, I shoved the phone back into my pocket and started walking aimlessly. The city felt colder than usual, the sounds of traffic and chatter fading into white noise.
L4991: “Hey, hotshot.”
L4994: I froze. Alexa’s voice slithered into my head, her usual sass sharper than ever.
L4997: “You know, for a guy who keeps waking up in crazy dream worlds, you sure are terrible at navigating reality.”
L5000: “Not now, Alexa. I’m not in the mood.”
L5003: “Oh, but I insist. Let’s unpack that little chat you had back there. Amber’s a piece of work, huh?”
L5006: I stopped walking and leaned against a lamppost, glaring at nothing in particular.
L5009: “She’s desperate. I get it. But how the hell am I supposed to put my neck on the line like that? I have my own life, my own problems—”
L5012: “Cutting me off): “Do you, though? Because from where I’m standing, your ‘problems’ look like they’re all about cleaning up after these women. Amber, Lily, Olivia… need I go on?”
L5015: “What are you saying?”
L5018: “I’m saying you’ve got a pattern, Alex. You keep putting everyone else’s dreams before your own. Ever wonder why that is? Maybe because you don’t have one?”
L5021: The words stung, but I couldn’t argue. What was my dream? Did I even have one?
```

### Scene 132 - Street — Lily finds him - L5024-L5069
Beat (`WCD_Story_Beats.txt` L825): Lily encounters Alex and comforts him after his confrontation with Amber.
- v2 L959: Lily — recommended choice: Deflect. Reason: gently redirect self-deprecation and keep the exchange warm.
- v2 L960: Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+10; Witty=+7; Aggressive=-10; Empathetic=+4
- Note: Shares section with 131.

```text
L5024: As I stared into the distance, a voice broke through my thoughts.
L5027: “Alex? Is that you?”
L5030: I turned to see her jogging toward me, her bright smile a stark contrast to my stormy mood. She wore a simple blouse and jeans, her hair bouncing with each step.
L5033: “Lily. Hey.”
L5036: Her grin faltered as she got closer, concern filling her eyes.
L5039: “You okay? You look… upset.”
L5042: “Forcing a smile): “Just a rough morning. What are you doing here?”
L5045: “I was grabbing coffee nearby and saw you. Thought I’d say hi.” She hesitated, then gently touched my arm. “Do you want to talk about it?”
L5048: For a moment, I considered brushing her off. But the warmth in her eyes made me pause.
L5051: “It’s… Amber. She… she made a choice, and now I have to figure out what that means for me.”
L5054: Lily (softly): “You always figure things out, Alex. You’re stronger than you think.”
L5057: Her words pierced me.
L5060: “Thanks, Lily. That… means a lot.”
L5063: She gave me a quick hug before stepping back, her usual clumsiness showing as she nearly tripped on the curb.
L5066: “Whoops! Guess I still need you to catch me sometimes.”
L5069: Her lightheartedness pulled a small smile from me, the storm inside me calming, if only for a moment.
```

### Scene 133 - Lily's apartment living room — Dancing - L5075-L5087
Beat (`WCD_Story_Beats.txt` L831): Alex spends an evening with Lily, who tries to lift his spirits with music and dancing.
- v2 L965: Lily — recommended choice: Witty. Reason: use light Witty rather than teasing her failures.
- v2 L966: Flavor outcome map (all selectable): Flirt=+7; Sigma=-7; Direct=-4; Deflect=+4; Witty=+10; Aggressive=-10; Empathetic=0
- Note: Shares one prose section (5075-5123) with 134; split placed before L5090, where the evening turns intimate.

```text
L5075: The bass from the speaker thudded through the small living room of Lily’s apartment, a modest but cozy space filled with mismatched furniture and an overwhelming number of potted plants. Lily danced with a playful lack of rhythm, her clumsiness turning her spins into near collisions with the coffee table.
L5078: “Oops! Sorry, Mr. Fern!” She reached out to steady a plant she had nearly toppled, then grinned at me, who sat on the couch nursing a soda. “You’re not gonna let me dance alone all night, are you?”
L5081: I smile, “You’re doing fine solo, trust me.”
L5084: Lily: “Aww, come on. Live a little!”
L5087: She grabbed my hands and pulled me to my feet, nearly tripping in the process. Her laughter was infectious, and soon I found myself swaying awkwardly to the music with her.
```

### Scene 145 - Outside Lily's apartment — Amber confronts Alex - L5651-L5687
Beat (`WCD_Story_Beats.txt` L903): Amber arrives desperately wanting to apologize for the collateral proposal.
- v2 L1071: Amber — recommended choice: Direct. Reason: give concrete, honest feedback on her business; avoid Flirt in investor scenes.
- v2 L1072: Flavor outcome map (all selectable): Flirt=0; Sigma=+4; Direct=+10; Deflect=-4; Witty=-10; Aggressive=+7; Empathetic=-7
- v2 L1075: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L1076: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Shares section with 143-144.

```text
L5651: As I walked away, my phone buzzed in my pocket. When I checked, it was flooded with texts from Amber.
L5654: Amber: Please, Alex. Let me explain.
L5657: Amber: I messed up, okay? I need to talk to you.
L5660: Amber: I’m outside Lily’s place. Don’t ignore me.
L5663: Before I could process the messages, I heard the screech of tires. I turned to see Amber stepping out of a sleek, expensive car. She ran toward me, her face a mix of desperation and regret.
L5666: “Alex!” she cried out, stopping in front of me. “Please, can we talk? I know I screwed up. I’ve been a terrible person, but I’ll do anything to make it right.”
L5669: “Amber,” I began, but she cut me off.
L5672: “No, listen!” she said, grabbing my hands. “I’ll do anything—buy you something, take you somewhere, even… even this.” She hesitated, her hands drifting toward my waist, brushing against my package in a way that made my heart race.
L5675: “Amber, stop,” I said, my tone firm. I placed my hands on her shoulders, looking her in the eyes. I could see the tears welling up, the raw feelings hidden behind her usual confidence.
L5678: “I’m not mad at you,” I said softly. “I forgive you. But you need to stop punishing yourself like this.”
L5681: Her face crumpled, and she pulled me into a hug, clinging to me tightly. “Thank you,” she whispered. “Thank you for not giving up on me.”
L5684: I hugged her back, sighing. “Let’s just take it one step at a time, okay?”
L5687: She nodded, wiping her tears. “Okay.”
```

### Scene 146 - Water-tower site — Riley's dangerous stunt - L5813-L5849
Beat (`WCD_Story_Beats.txt` L909): Alex joins Riley at a water tower for another risky video attempt.
- v2 L1081: Riley — recommended choice: Witty. Reason: keep Riley's energetic banter without endorsing danger; use Empathetic only where the post-video or crisis rule explicitly supports it.
- v2 L1082: Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=-7; Deflect=0; Witty=+10; Aggressive=-10; Empathetic=-4
- Note: Shares section (5813-5897) with 147-149.

```text
L5813: We arrived at the water tower under cover of darkness. The structure loomed ominously above us, surrounded by a chain-link fence with warning signs plastered all over.
L5816: “Riley, this is a felony waiting to happen,” I whispered, but she was already climbing over the fence.
L5819: “Stop whining and keep up!” she called.
L5822: I followed reluctantly, gripping the camera as we approached the tower. Riley moved like she had done this a hundred times, scaling the ladder with ease.
L5825: Halfway up, I heard voices below us.
L5828: “Hey! Who’s up there?”
L5831: My stomach dropped. A flashlight beam swept across the base of the tower.
L5834: “Riley, we have to go!” I hissed.
L5837: “No way!” she whispered back, clinging to the ladder. “We’re so close!”
L5840: Before I could argue, the flashlight beam found us.
L5843: “Get down! Now!”
L5846: Riley looked at me, her face pale but defiant. “We can’t get caught. They’ll ruin everything.”
L5849: My heart raced as I made a split-second decision. “I’ll handle it,” I said, climbing down.
```

### Scene 147 - Ground beneath the water tower — Alex takes responsibility - L5852-L5867
Beat (`WCD_Story_Beats.txt` L915): Security guards catch them. Alex deliberately takes the blame so Riley can avoid the consequences.
- v2 L1088: Riley — recommended choice: Witty. Reason: keep Riley's energetic banter without endorsing danger; use Empathetic only where the post-video or crisis rule explicitly supports it.
- v2 L1089: Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
- Note: Approximate.

```text
L5852: “Alex, no—”
L5855: “Just stay up there,” I snapped.
L5858: I reached the bottom, where two security guards were waiting.
L5861: “What the hell were you thinking?” one of them demanded.
L5864: “It’s just me,” I said quickly, trying to sound calm. “I was… uh, messing around. I’m sorry.”
L5867: They didn’t look convinced, but they grabbed me and marched me toward their car.
```

### Scene 148 - Police station — Alex is detained - L5870
Beat (`WCD_Story_Beats.txt` L921): Alex spends time dealing with the police after the water-tower incident.
- Note: Approximate: one line.

```text
L5870: After a tense hour at the station, the police finally let me go with a stern warning. I stumbled out, drained and furious.
```

### Scene 149 - Riley's driveway — Riley apologizes - L5873-L5897
Beat (`WCD_Story_Beats.txt` L927): Riley meets Alex outside his home and admits that her reckless behavior put him in danger.
- v2 L1099: Riley — recommended choice: Witty. Reason: keep Riley's energetic banter without endorsing danger; use Empathetic only where the post-video or crisis rule explicitly supports it.
- v2 L1100: Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=-4; Deflect=-7; Witty=+10; Aggressive=+7; Empathetic=-10
- v2 L1103: Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
- v2 L1104: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L1105: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.

```text
L5873: When I got home, Riley was already there, waiting in my driveway.
L5876: “Alex,” she started, her voice shaky.
L5879: “Don’t,” I snapped. “You dragged me into this, Riley.”
L5882: “I didn’t ask you to take the blame!” she shot back. “Why did you even do it?”
L5885: “Because you don’t think!” I yelled, throwing my hands in the air. “You could’ve gotten us both in serious trouble.”
L5888: Her defiance crumbled, and she looked down. “I didn’t mean for it to go that far.”
L5891: I sighed, running a hand through my hair. “Riley, you need to stop chasing danger for clout. This isn’t worth it.”
L5894: She nodded, tears brimming in her eyes. “I’m sorry, Alex.”
L5897: I didn’t have the energy to respond. I just walked inside, shutting the door behind me, leaving her standing in the cold.
```

### Scene 150 - Riley's apartment — Riley tries to apologize - L5903-L5963
Beat (`WCD_Story_Beats.txt` L933): Riley brings Alex inside and tries to make amends.
- v2 L1110: Riley — recommended choice: Witty. Reason: keep Riley's energetic banter without endorsing danger; use Empathetic only where the post-video or crisis rule explicitly supports it.
- v2 L1111: Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
- v2 L1114: Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
- v2 L1115: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L1116: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Shares section with 151; 150/151 split not marked.

```text
L5903: A few days later, Riley greeted me at the door of her place with an overly bright smile, dressed in an oversized shirt that barely covered her underwear. Her energy felt... off, like she was trying too hard to seem casual.
L5906: “Come in, Alex! I’ve got a surprise for you,” she said, grabbing my arm and pulling me inside before I could ask questions.
L5909: “What’s this about?” I asked, narrowing my eyes as she guided me into her living room.
L5912: She grinned. “You’ll see. Just sit down and relax.”
L5915: I hesitated but eventually sat on the edge of her couch. “Okay... now what?”
L5918: Riley sauntered to her phone dock, hit play, and sultry music poured from the speakers. My eyebrows shot up as she spun to face me, pulling her oversized shirt over her head to reveal black lace lingerie.
L5921: “Riley, what are you—”
L5924: “Shh,” she cut me off, placing a finger on my lips. “I wanted to apologize... and show you how much I appreciate you.”
L5927: I froze as she began moving to the rhythm, her hips swaying as she slid closer. Her confidence was almost hypnotic, and despite my better judgment, I couldn’t look away.
L5930: “Riley, you don’t have to do this,” I mumbled, feeling my face heat up.
L5933: “I want to,” she whispered, climbing onto my lap.
L5936: Her movements became more intimate, her body brushing against mine in ways that made my breath hitch. My hands hovered awkwardly at my sides, unsure of where to go.
L5939: “Relax, Alex,” she teased, leaning in close enough that her hair tickled my cheek.
L5942: I swallowed hard, my heart pounding in my chest. It was overwhelming—her perfume, the heat of her skin, the boldness of her actions. It was too much, and yet...
L5945: “Riley, this—”
L5948: “Shhh,” she murmured again, tracing her fingers along my jawline.
L5951: As the music ended, she leaned in like she was about to kiss me, but then she suddenly pulled away, giggling. “Okay, okay, I’m done teasing you.”
L5954: I blinked, disoriented, as she climbed off my lap and plopped onto the couch next to me.
L5957: “Did that make up for me being a terrible friend?” she asked with a cheeky grin.
L5960: I laughed nervously, rubbing the back of my neck. “Uh... yeah, I guess. Just don’t—”
L5963: “Do anything crazy again,” she finished for me, smirking. “I got it. Promise.”
```

### Scene 151 - Riley's living room — Riley's apology - L5903-L5963
Beat (`WCD_Story_Beats.txt` L939): Riley apologizes and explains why she crossed boundaries with him.
- v2 L1121: Riley — recommended choice: Witty. Reason: keep Riley's energetic banter without endorsing danger; use Empathetic only where the post-video or crisis rule explicitly supports it.
- v2 L1122: Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
- Note: Shares section with 150; 150/151 split not marked.

```text
L5903: A few days later, Riley greeted me at the door of her place with an overly bright smile, dressed in an oversized shirt that barely covered her underwear. Her energy felt... off, like she was trying too hard to seem casual.
L5906: “Come in, Alex! I’ve got a surprise for you,” she said, grabbing my arm and pulling me inside before I could ask questions.
L5909: “What’s this about?” I asked, narrowing my eyes as she guided me into her living room.
L5912: She grinned. “You’ll see. Just sit down and relax.”
L5915: I hesitated but eventually sat on the edge of her couch. “Okay... now what?”
L5918: Riley sauntered to her phone dock, hit play, and sultry music poured from the speakers. My eyebrows shot up as she spun to face me, pulling her oversized shirt over her head to reveal black lace lingerie.
L5921: “Riley, what are you—”
L5924: “Shh,” she cut me off, placing a finger on my lips. “I wanted to apologize... and show you how much I appreciate you.”
L5927: I froze as she began moving to the rhythm, her hips swaying as she slid closer. Her confidence was almost hypnotic, and despite my better judgment, I couldn’t look away.
L5930: “Riley, you don’t have to do this,” I mumbled, feeling my face heat up.
L5933: “I want to,” she whispered, climbing onto my lap.
L5936: Her movements became more intimate, her body brushing against mine in ways that made my breath hitch. My hands hovered awkwardly at my sides, unsure of where to go.
L5939: “Relax, Alex,” she teased, leaning in close enough that her hair tickled my cheek.
L5942: I swallowed hard, my heart pounding in my chest. It was overwhelming—her perfume, the heat of her skin, the boldness of her actions. It was too much, and yet...
L5945: “Riley, this—”
L5948: “Shhh,” she murmured again, tracing her fingers along my jawline.
L5951: As the music ended, she leaned in like she was about to kiss me, but then she suddenly pulled away, giggling. “Okay, okay, I’m done teasing you.”
L5954: I blinked, disoriented, as she climbed off my lap and plopped onto the couch next to me.
L5957: “Did that make up for me being a terrible friend?” she asked with a cheeky grin.
L5960: I laughed nervously, rubbing the back of my neck. “Uh... yeah, I guess. Just don’t—”
L5963: “Do anything crazy again,” she finished for me, smirking. “I got it. Promise.”
```

### Scene 152 - Alex's bedroom — Viral-video humiliation - L5969-L6026
Beat (`WCD_Story_Beats.txt` L945): Alex discovers that Riley secretly recorded their intimate interaction and posted it online.
- v2 L1127: Riley — recommended choice: Empathetic. Reason: repair trust after the posted/viral video; canon specifically makes Empathetic a hit here.
- v2 L1128: Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=0; Deflect=-4; Witty=+4; Aggressive=-10; Empathetic=+10
- Note: Shares section (5969-6086) with 153-154.

```text
L5969: A few days later, I woke up to my phone buzzing nonstop. Notifications piled up from texts and social media mentions. Confused, I opened the first one—a link to a video.
L5972: It was me, on Riley’s couch, red-faced and flustered, during her lap dance.
L5975: My stomach dropped. “What the hell?”
L5978: The video was everywhere. Tens of thousands of views, comments flooding in about my “cute reaction” and Riley’s “bold apology.”
L5981: I called her immediately. “Riley, what did you do?”
L5984: She answered, sounding nervous. “Alex, I didn’t mean for it to blow up like this—”
L5987: “You recorded it?” I yelled. “Without telling me?”
L5990: “I just thought it’d be a fun video, and people loved it!” she defended. “It’s harmless, Alex.”
L5993: “It’s humiliating,” I snapped. “You didn’t even ask me.”
L5996: She went quiet. “I’m sorry. I thought it’d help us both...”
L5999: I hung up, too furious to say more. Working with Riley suddenly felt impossible.
L6002: I stayed in bed most of the next day, my phone facedown on the nightstand. Every buzz and chime felt like a reminder of the humiliation Riley had dumped on me. By afternoon, the buzzing stopped—probably because I’d muted everything.
L6005: Still, her voice rang in my head: “It’s harmless, Alex.”
L6008: Harmless. Right. Being the unwitting star of a viral video where I looked like a lovesick fool was apparently a fun little joke to her.
L6011: Eventually, I forced myself up. Mom knocked on the door as I was brushing my teeth.
L6014: “You okay, Alex? You’ve been holed up all day.”
L6017: “Yeah, just tired,” I lied, avoiding her concerned gaze.
L6020: She frowned but didn’t push. “Well, Lily came by earlier. Left some muffins for you downstairs. Said you weren’t answering your phone.”
L6023: “Thanks,” I mumbled.
L6026: After grabbing a muffin, I sat on the couch, debating whether to confront Riley again or just cut ties altogether. My thoughts were interrupted by a knock at the door.
```

### Scene 153 - Alex's living room — Riley apologizes in person - L6029-L6086
Beat (`WCD_Story_Beats.txt` L951): Riley comes to Alex's house with food and sincerely apologizes for humiliating him.
- v2 L1134: Riley — recommended choice: Empathetic. Reason: repair trust after the posted/viral video; canon specifically makes Empathetic a hit here.
- v2 L1135: Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=0; Deflect=-4; Witty=+4; Aggressive=-10; Empathetic=+10
- Note: Shares section with 152, 154; 153/154 split not marked.

```text
L6029: It was Riley, holding a takeout bag and looking uncharacteristically unsure of herself.
L6032: “Alex,” she started softly, “can I come in?”
L6035: I stared at her for a long moment before stepping aside. “Make it quick.”
L6038: She handed me the bag. “I brought your favorite. Pad Thai, extra peanuts.”
L6041: “Is this supposed to make me forget what you did?” I asked flatly, setting the bag on the coffee table without opening it.
L6044: “No, but I—I wanted to say sorry. Really sorry,” she stammered.
L6047: “You already said that,” I snapped. “And it didn’t sound real then either.”
L6050: She flinched, her eyes darting to the floor. “Alex, I didn’t think—”
L6053: “Yeah, that’s the problem. You didn’t think, Riley. You used me for views! You didn’t care how it would make me feel.”
L6056: She sat down, twisting her hands in her lap. “I messed up. I know that now. The comments were awful... People were saying things about you—about us—I didn’t want that.”
L6059: “Then why post it?” I demanded.
L6062: “I thought it’d be fun, okay?” she admitted, her voice rising. “You’re always so serious, and I thought... I thought maybe it’d loosen you up, show you the lighter side of things.”
L6065: I laughed bitterly. “Oh, it loosened me up, alright. Now I’m the punchline of your stupid stunt.”
L6068: Riley’s eyes filled with tears. “I never meant to hurt you, Alex. I swear. I took the video down.”
L6071: “Too late. It’s already viral,” I muttered, running a hand through my hair.
L6074: She scooted closer, her voice trembling. “Please don’t hate me. You’re the only real friend I have.”
L6077: I stared at her, conflicted. Her remorse looked genuine, but trust wasn’t something you could just patch up with takeout and an apology.
L6080: “I don’t hate you,” I finally said, sighing. “But you can’t keep crossing lines and expect me to stick around.”
L6083: She nodded, wiping her eyes. “I’ll make it up to you. Somehow.”
L6086: I didn’t respond. I wasn’t sure if there was anything left to fix. Riley went home and I kept myself busy.
```

### Scene 154 - Alex's living room — Rebuilding trust - L6029-L6086
Beat (`WCD_Story_Beats.txt` L957): Riley and Alex begin repairing their friendship, with Riley agreeing to respect his boundaries.
- v2 L1141: Riley — recommended choice: Empathetic. Reason: repair trust after the posted/viral video; canon specifically makes Empathetic a hit here.
- v2 L1142: Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=0; Deflect=-4; Witty=+4; Aggressive=-10; Empathetic=+10
- Note: Shares section with 152-153; 153/154 split not marked.

```text
L6029: It was Riley, holding a takeout bag and looking uncharacteristically unsure of herself.
L6032: “Alex,” she started softly, “can I come in?”
L6035: I stared at her for a long moment before stepping aside. “Make it quick.”
L6038: She handed me the bag. “I brought your favorite. Pad Thai, extra peanuts.”
L6041: “Is this supposed to make me forget what you did?” I asked flatly, setting the bag on the coffee table without opening it.
L6044: “No, but I—I wanted to say sorry. Really sorry,” she stammered.
L6047: “You already said that,” I snapped. “And it didn’t sound real then either.”
L6050: She flinched, her eyes darting to the floor. “Alex, I didn’t think—”
L6053: “Yeah, that’s the problem. You didn’t think, Riley. You used me for views! You didn’t care how it would make me feel.”
L6056: She sat down, twisting her hands in her lap. “I messed up. I know that now. The comments were awful... People were saying things about you—about us—I didn’t want that.”
L6059: “Then why post it?” I demanded.
L6062: “I thought it’d be fun, okay?” she admitted, her voice rising. “You’re always so serious, and I thought... I thought maybe it’d loosen you up, show you the lighter side of things.”
L6065: I laughed bitterly. “Oh, it loosened me up, alright. Now I’m the punchline of your stupid stunt.”
L6068: Riley’s eyes filled with tears. “I never meant to hurt you, Alex. I swear. I took the video down.”
L6071: “Too late. It’s already viral,” I muttered, running a hand through my hair.
L6074: She scooted closer, her voice trembling. “Please don’t hate me. You’re the only real friend I have.”
L6077: I stared at her, conflicted. Her remorse looked genuine, but trust wasn’t something you could just patch up with takeout and an apology.
L6080: “I don’t hate you,” I finally said, sighing. “But you can’t keep crossing lines and expect me to stick around.”
L6083: She nodded, wiping her eyes. “I’ll make it up to you. Somehow.”
L6086: I didn’t respond. I wasn’t sure if there was anything left to fix. Riley went home and I kept myself busy.
```

### Scene 155 - Alex's living room — Gaming with Riley - L6092-L6125
Beat (`WCD_Story_Beats.txt` L963): Riley starts visiting Alex simply to play games, creating a much healthier dynamic between them.
- v2 L1148: Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
- v2 L1149: Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
- v2 L1152: Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
- v2 L1153: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.

```text
L6092: The next few days, Riley had been coming over every other day to play video games, and it felt surprisingly normal. She’d sit cross-legged on the couch, controller in hand, calling out every time I made a stupid move in Smash Bros. or got wrecked in Mario Kart.
L6095: “This is why I always carry the team, Alex,” she teased, a smirk tugging at her lips as she edged out another win.
L6098: “Oh, please,” I shot back, shaking my head. “You only win because you cheat.”
L6101: “Cheat? It’s called strategy, thank you very much.”
L6104: Every night before leaving, Riley made it a point to run her YouTube ideas by me. She was careful now, making sure I had a say in whatever she wanted to do. It was almost endearing how much effort she put into getting my approval.
L6107: “So, I’m thinking next week I’ll do a behind-the-scenes vlog,” she said, standing at the door after our latest gaming session. “And maybe a challenge video with some local creators. Thoughts?”
L6110: I nodded. “Sounds solid. Just… keep it classy, Riley.”
L6113: She laughed, rolling her eyes. “Oh, come on. When have I not been classy?”
L6116: “Do you want a list?” I countered, raising an eyebrow.
L6119: She groaned dramatically. “Okay, okay, fair. But seriously, thanks for helping me get back on track. You’re the only one who doesn’t just see me as ‘Riley the YouTuber.’”
L6122: Before I could respond, she stepped closer and hugged me tightly. “There’s nothing in my life like how you make me feel, Alex,” she murmured softly, her voice steady.
L6125: I froze as she leaned up, planting a quick kiss on my cheek. Then, before I could say a word, she bolted out the door, calling over her shoulder, “Later, loser!”
```

### Scene 156 - Amber's house — Business brainstorming - L5690-L5780
Beat (`WCD_Story_Beats.txt` L969): Alex helps Amber think about rebuilding her company after the investor problems.
- v2 L1159: Amber — recommended choice: Direct. Reason: give concrete, honest feedback on her business; avoid Flirt in investor scenes.
- v2 L1160: Flavor outcome map (all selectable): Flirt=0; Sigma=+4; Direct=+10; Deflect=-4; Witty=-10; Aggressive=+7; Empathetic=-7
- v2 L1163: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L1164: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Prose places 156-157 before the water-tower scenes 146-149.

```text
L5690: We went to Amber's place. Amber leaned back in her chair, tapping a pen against her lips as she scribbled ideas in a notebook. “Okay, so we know we need to create something softer and even more sustainable than what they stole. Maybe we could explore bamboo fabric blends or…” She trailed off, glancing at me.
L5693: I sat across from her, nervously picking at the edge of my notebook. “Yeah, that could work,” I mumbled, not entirely focused.
L5696: Amber smirked and stood, pushing her chair back. “Hold that thought.”
L5699: I blinked as she reached for the hem of her shirt. “What are you doing?”
L5702: Amber pulled her shirt off, revealing her eco-friendly bra. “What’s the point of brainstorming about the product if you can’t see it in action?”
L5705: “Uh, I don’t think this is—”
L5708: Before I could finish, she wiggled out of her jeans, leaving herself in just the lingerie. The green-toned fabric hugged her body perfectly, and I felt my face heat up.
L5711: Amber struck a playful pose. “Well? What do you think? Be honest.”
L5714: “It… it looks great,” I stammered, trying not to stare too hard.
L5717: She tilted her head and gave me a sly grin. “Come on, Alex. You need to touch it to really understand the quality.”
L5720: I froze. “Touch it?”
L5723: “Yes. How else will we know if it feels as good as it looks?” she teased, stepping closer.
L5726: “I… I don’t think—”
L5729: Amber grabbed my hand and pressed it to her breast. “Relax, Alex. We’re professionals. This is about the fabric.”
L5732: My brain scrambled for a coherent thought as my hand rested on her chest. The material was smooth, light, and surprisingly durable.
L5735: “H-how does it feel?” she asked, her voice soft but playful.
L5738: “It’s, uh, really nice,” I managed.
L5741: She smirked and guided my other hand to her hip, placing it on the curve of her ass. “Check the elasticity. It’s important for comfort.”
L5744: “Amber…”
L5747: Before I could protest further, she slid one of my hands lower, guiding it between her legs. “And how about here?”
L5750: I nearly choked. “Amber, this… this isn’t—”
L5753: “Shh,” she said, leaning closer. “I told you, Alex. My offer still stands. I want you to know how much I value you.”
L5756: I pulled back, my face burning. “The fabric’s great,” I said quickly, stumbling over my words. “But, uh, maybe it could be softer?”
L5759: Amber’s eyes lit up. “Softer? That’s a great idea!” She stepped back, completely unbothered, as if I hadn’t just been groping her. She scribbled the suggestion in her notebook.
L5762: As she turned to jot down notes, her panties slid to the floor, leaving her fully exposed. I stared, wide-eyed, before looking away.
L5765: “You really do make me feel so amazing,” she said with a grin, clearly enjoying my flustered state.
L5768: Before I could even respond, my phone buzzed. It was Riley. 
L5771: “Alex, get here now!” her urgent voice demanded.
L5774: “I… I have to go,” I said, bolting up and grabbing my things.
L5777: Amber sighed, watching me with disappointment. “Fine. But next time, you’re not running away.”
L5780: I gave her an awkward wave and ran out the door, my heart pounding the whole way.
```

### Scene 157 - Riley's place — Filming preparation - L5783-L5807
Beat (`WCD_Story_Beats.txt` L975): Alex helps Riley prepare new content while she becomes more careful about respecting him.
- v2 L1169: Riley — recommended choice: Sigma. Reason: show confidence without scolding her; a 'be careful' Direct line is ranked poorly in stunt scenes.
- v2 L1170: Flavor outcome map (all selectable): Flirt=+7; Sigma=+10; Direct=0; Deflect=-4; Witty=+4; Aggressive=-10; Empathetic=-7
- v2 L1173: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L1174: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Prose places 156-157 before 146-149.

```text
L5783: Riley stood in her doorway, dressed in tight black leggings, a hoodie, and a backpack slung over her shoulder. She looked ready for war—or a heist.
L5786: “Finally!” she said, grabbing my wrist and pulling me inside. “We’ve got no time to waste.”
L5789: “What are you even doing, Riley?” I asked, already regretting my decision to rush over.
L5792: Riley grinned, her eyes gleaming with excitement. “The abandoned water tower. We’re climbing it tonight. It’s going to blow up on YouTube, trust me.”
L5795: I froze. “The restricted water tower? Are you insane?”
L5798: “Relax,” she said, tossing me a small camcorder. “We just climb, get the footage, and get out. I’ve scoped it out—there’s no way we’ll get caught.”
L5801: “Riley, this is a bad idea,” I said, trying to hand the camera back. “You don’t need to risk getting arrested for views.”
L5804: She rolled her eyes and slung her arm around me. “Come on, Alex. Where’s your sense of adventure? Don’t you want to help me hit a million subs?”
L5807: I sighed, already feeling trapped. “You owe me for this.”
```

### Scene 158 - Downtown club entrance — Alex finds Anya - L6134-L6155
Beat (`WCD_Story_Beats.txt` L981): Alex encounters Anya outside a club and learns that she has acquired a powerful new manager.
- v2 L1179: Anya — recommended choice: Direct. Reason: the canon explicitly allows Direct when the subject is Stefan; be clear and supportive rather than calling the band a hobby.
- v2 L1180: Flavor outcome map (all selectable): Flirt=-4; Sigma=-7; Direct=+10; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=0
- Note: Shares section (6131-6197) with 159.

```text
L6134: By the time the afternoon rolled around, I was exhausted and just wanted to head home. But as I passed a club downtown, I spotted Anya standing near the entrance, her guitar slung over her back.
L6137: “Anya?” I called out, weaving through the crowd toward her.
L6140: Her face lit up when she saw me. “Alex! What are you doing here?”
L6143: “Could ask you the same thing,” I said, noting the faint smudge of eyeliner under her eyes. She looked stunning, as usual, but there was a new air of confidence about her.
L6146: She grinned, brushing a strand of hair behind her ear. “Guess who just scored a manager? And not just any manager—a real music producer!”
L6149: “That’s amazing!” I said genuinely. “When did this happen?”
L6152: “Just last week. He came to one of my shows and said he saw potential in me,” she said, her excitement bubbling over.
L6155: “You deserve it,” I said with a smile. “I always knew you’d make it.”
```

### Scene 159 - Club lounge — Anya performs privately - L6158-L6197
Beat (`WCD_Story_Beats.txt` L987): Anya plays a new piece for Alex, but her behavior changes when her manager Stefan arrives.
- v2 L1186: Anya — recommended choice: Direct. Reason: the canon explicitly allows Direct when the subject is Stefan; be clear and supportive rather than calling the band a hobby.
- v2 L1187: Flavor outcome map (all selectable): Flirt=-4; Sigma=-7; Direct=+10; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=0
- Note: Shares section with 158.

```text
L6158: She leaned in closer, her eyes sparkling. “Thanks for always believing in me, Alex. It means more than you know.”
L6161: Anya locked my arm and guided me through the club. The music thumped in the background as Anya played a soft riff on her guitar in the quieter lounge area of the club. Her voice drifted like smoke, pulling the few people nearby into her orbit. I sat across from her, sipping a soda and watching as her fingers moved effortlessly over the strings.
L6164: “That one’s new,” I said when she finished.
L6167: She grinned, setting her guitar down. “Yeah, I’ve been working on it for a while. Glad you noticed.”
L6170: “Hard not to. It's... different. Personal.”
L6173: Her grin faltered for a moment, and she shrugged. “I guess you could say that.”
L6176: Before I could press further, a tall man in a sleek black coat approached, his expression sharp and calculating. Anya’s demeanor changed instantly—her shoulders stiffened, and her cheerful energy dimmed.
L6179: “Alex, this is Stefan,” she said, her voice noticeably quieter. “My manager.”
L6182: Stefan extended a hand, his smile cold. “So, you’re Alex. Anya’s told me about you.”
L6185: I shook his hand, noting how firm his grip was. “Nice to meet you.”
L6188: He turned his attention back to Anya. “We need to go. Studio session in thirty minutes.”
L6191: Anya nodded, quickly packing up her guitar. She avoided my gaze as she stood. “I’ll catch you later, Alex.”
L6194: “Wait, Anya,” I started, but Stefan placed a hand on her shoulder, steering her toward the door.
L6197: “She’ll be in touch,” Stefan said over his shoulder, leaving no room for argument.
```

### Scene 160 - Recording studio — Anya's controlled career - L6203-L6224
Beat (`WCD_Story_Beats.txt` L993): Alex visits Anya's recording session and notices that Stefan's influence over her has become frighteningly controlling.
- v2 L1193: Anya — recommended choice: Direct. Reason: the canon explicitly allows Direct when the subject is Stefan; be clear and supportive rather than calling the band a hobby.
- v2 L1194: Flavor outcome map (all selectable): Flirt=-7; Sigma=-10; Direct=+10; Deflect=+4; Witty=0; Aggressive=+7; Empathetic=-4
- v2 L1198: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L1199: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Shares section with 161; approximate.

```text
L6203: A few days passed, and Anya’s texts became sparse, her replies curt. I decided to drop by one of her recording sessions unannounced. The studio was dimly lit, and through the glass window, I saw her singing, her voice raw and full of emotion. But something about her looked off—tired, worn down.
L6206: When the session ended, I caught up with her in the hallway.
L6209: “Alex?” she said, startled. “What are you doing here?”
L6212: “I could ask you the same thing,” I said. “You’ve been distant. What’s going on?”
L6215: She sighed, glancing nervously down the hallway. “It’s nothing, really. Just busy.”
L6218: “Don’t lie to me, Anya. You’ve been acting different ever since you signed with Stefan.”
L6221: Her lips pressed into a thin line, and she finally met my gaze. “It’s complicated, Alex. You wouldn’t understand.”
L6224: “Then explain it to me,” I insisted.
```

### Scene 161 - Studio hallway — Anya reveals the abuse - L6227-L6242
Beat (`WCD_Story_Beats.txt` L999): Anya admits that Stefan controls her career, relationships, clothing, and movements.
- v2 L1204: Anya — recommended choice: Direct. Reason: the canon explicitly allows Direct when the subject is Stefan; be clear and supportive rather than calling the band a hobby.
- v2 L1205: Flavor outcome map (all selectable): Flirt=-4; Sigma=-7; Direct=+10; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=0
- Note: Shares section with 160; approximate.

```text
L6227: She shook her head, her voice trembling. “I can’t. He doesn’t just control my music, Alex. He controls everything. Who I talk to, where I go, what I wear… even who I’m allowed to see.”
L6230: My stomach churned. “That’s insane. You have to get out of this.”
L6233: “I can’t,” she whispered, tears welling in her eyes. “If I break the contract, he’ll ruin me—and anyone close to me. I’m pushing you away for your own good.”
L6236: “Don’t do this, Anya,” I said, grabbing her hand. “I’m not afraid of him.”
L6239: “You should be,” she said, pulling her hand away. “Please, Alex. Just let me deal with this on my own.”
L6242: As she walked away, I clenched my fists. There was no way I was letting her face this alone.
```

### Scene 162 - Club performance venue — Anya performs under pressure - L6248-L6266
Beat (`WCD_Story_Beats.txt` L1005): Alex attends another Anya performance and sees how much pressure she is under.
- v2 L1211: Anya — recommended choice: Direct. Reason: the canon explicitly allows Direct when the subject is Stefan; be clear and supportive rather than calling the band a hobby.
- v2 L1212: Flavor outcome map (all selectable): Flirt=-4; Sigma=-7; Direct=+10; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=0
- Note: Shares section (6248-6320) with 163-164; approximate.

```text
L6248: For a few days, I ran around helping Sarah, Riley, Lily, Amber, and working out with Jess. I saw an online post advertising a club party featuring singers. Anya was one of the singers posing on the poster. I decided to surprise Anya with my attendance.
L6251: Anya stood in the spotlight, her glittery, skimpy outfit catching every flash of the club’s cameras. The cheers from the crowd were deafening, but all I could hear was my own heart pounding in anger. She wasn’t the same person I used to know.
L6254: When the set was over, I pushed past the throng of fans to find her backstage. She was surrounded by people—her manager, assistants, and photographers all talking over one another, shoving contracts and drinks in her face.
L6257: “Anya,” I called out, trying to catch her attention.
L6260: She looked up, her eyes lighting up briefly before the exhaustion and something else—hesitation?—returned. “Alex! What are you doing here?”
L6263: “I need to talk to you,” I said firmly, ignoring Stefan’s glare.
L6266: “Not now,” she said, waving me off. “I’m busy.”
```

### Scene 163 - Club backstage — Alex confronts the situation - L6269-L6308
Beat (`WCD_Story_Beats.txt` L1011): Alex finds Anya surrounded by Stefan's staff and realizes how deeply she has been exploited.
- v2 L1218: Anya — recommended choice: Direct. Reason: the canon explicitly allows Direct when the subject is Stefan; be clear and supportive rather than calling the band a hobby.
- v2 L1219: Flavor outcome map (all selectable): Flirt=-7; Sigma=-10; Direct=+10; Deflect=+4; Witty=0; Aggressive=+7; Empathetic=-4
- v2 L1223: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L1224: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Approximate.

```text
L6269: “Now,” I repeated, grabbing her arm gently but firmly. She sighed and waved the others away.
L6272: We found a quiet corner of the lounge. “What’s so important?” she asked, crossing her arms.
L6275: “What’s going on with you?” I asked, my voice low but tense. “This isn’t you, Anya. The outfits, the stunts, the lies… You’re not the same person I’ve known all this time.”
L6278: Her jaw tightened. “I’m doing what I have to for my career. Isn’t this what you wanted? To see me succeed?”
L6281: “Not like this,” I shot back. “This isn’t success. This is exploitation.”
L6284: She laughed bitterly. “You don’t get it, Alex. This is how the industry works. You have to play the game to win.”
L6287: “At what cost?” I asked. “Your dignity? Your happiness? Anya, I see what’s happening. You’re letting Stefan control you.”
L6290: She stepped closer, her tone shifting suddenly. “You’re so tense, Alex,” she said, running a hand down my chest. “Why don’t we relax? I can make you feel good.”
L6293: I froze, shocked by her sudden advance. “What are you doing?”
L6296: Her fingers trailed lower until she was cupping me through my pants, and she whispered, “You’ve always wanted me, haven’t you? Let me thank you for always being there for me.”
L6299: I grabbed her wrist, stopping her. “This isn’t you, Anya. Stop trying to distract me.”
L6302: Her mask slipped, and for a brief moment, I saw the vulnerability in her eyes. But it vanished as quickly as it appeared, replaced by anger.
L6305: “You don’t support me,” she snapped, pulling away. “You act like you care, but all you do is judge. You have no idea what it’s like to chase a dream like this. I’m doing what I need to survive.”
L6308: “Survive? You call this surviving?” I asked, my voice rising. “Letting someone else dictate every part of your life? Selling yourself out just to stay in the spotlight?”
```

### Scene 164 - Club lounge — Alex talks privately with Anya - L6311-L6320
Beat (`WCD_Story_Beats.txt` L1017): Alex tries to convince Anya that she does not have to surrender her autonomy simply to succeed.
- v2 L1229: Anya — recommended choice: Direct. Reason: the canon explicitly allows Direct when the subject is Stefan; be clear and supportive rather than calling the band a hobby.
- v2 L1230: Flavor outcome map (all selectable): Flirt=-4; Sigma=-7; Direct=+10; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=0
- v2 L1234: Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
- v2 L1235: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Approximate.

```text
L6311: “You’re selfish,” she spat. “You just want me to stay the same little hippie strumming her guitar in your presence only. You don’t want me to grow.”
L6314: “That’s not true,” I said. “I just want you to be happy.”
L6317: “Well, I am,” she lied, her voice cracking. “So stay out of my way.”
L6320: She stormed off, leaving me standing there, heartbroken and determined to find a way to save her—whether she wanted it or not.
```

### Scene 165 - Park — Alex finds Jess - L6326-L6395
Beat (`WCD_Story_Beats.txt` L1031): Alex encounters Jess training in a park and notices that her normally confident demeanor has changed.
- v2 L1241: Jess — recommended choice: Empathetic. Reason: canon says Empathetic hits after the framing; validate her frustration and focus on evidence.
- v2 L1242: Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=+4; Deflect=0; Witty=-10; Aggressive=-4; Empathetic=+10
- Note: Park scene; the steroids explanation (L6344) is spoken here, before the apartment.

```text
L6326: I went back home and got some sleep. About a week later, I was just walking through the park, needing a break from the whirlwind of chaos lately, when I saw her. Jess was working out like nothing else mattered, sweat dripping down her brow as she nailed her routine with surgical precision. Her determination was magnetic, but something about her movements felt... off. Like she was carrying a weight heavier than the dumbbells she was using.
L6329: “Jess!” I called out as I jogged over.
L6332: She paused mid-stretch, glancing up at me with a forced smile. “Hey, Alex. Didn’t expect to see you here.”
L6335: “What’s going on? You okay?” I asked, studying her expression.
L6338: Jess shook her head and sighed, sitting down on the grass. “I’m fine. Just... a lot on my mind.”
L6341: “Come on, you don’t look fine. Talk to me.”
L6344: Her eyes darted around, ensuring no one was listening. Finally, she leaned in, her voice barely a whisper. “Someone planted steroids in my locker, Alex. They’re accusing me of doping.”
L6347: I blinked, stunned. “What? That’s insane. Who would do that?”
L6350: “Probably one of my so-called ‘teammates.’ The competition to qualify for the Olympics is cutthroat,” she said bitterly. “Everyone wants their shot, and I guess they decided I was in the way.”
L6353: “Did they find anything else? How serious is this?”
L6356: “They found syringes in my locker. Syringes, Alex. I’ve never even touched that stuff, but now the committee’s breathing down my neck. They’ve suspended me until they ‘investigate.’”
L6359: I sat down beside her, trying to process it. “You think someone planted it?”
L6362: She nodded. “It has to be. But I don’t know who. It’s like everyone’s suddenly turned on me. The coaches, my teammates—they’re all looking at me like I’m guilty. I don’t even know if I can clear my name.”
L6365: “You can’t give up, Jess. You’ve worked too hard for this,” I said, placing a hand on her shoulder.
L6368: Her face crumpled, and for a moment, I thought she was going to cry. “Alex, what if they’re right? What if... what if I don’t deserve this? Maybe I’m not good enough.”
L6371: “Don’t say that,” I said firmly. “You’re one of the most disciplined, determined people I know. You didn’t do this, and you can prove it.”
L6374: Jess let out a shaky laugh. “You always know how to make me feel like I’m not a total failure.”
L6377: “Because you’re not,” I said. “Look, let me help you. We’ll figure out who did this.”
L6380: “How? It’s not like we can just walk into the committee’s office and demand answers.”
L6383: “Maybe not, but there’s gotta be a trail. Whoever planted those steroids had to get them from somewhere. And I’m guessing they left evidence behind.”
L6386: She looked at me, hope flickering in her eyes. “You’d really help me with this?”
L6389: “Of course,” I said. “I believe in you, Jess. We’ll get to the bottom of this.”
L6392: For the first time in days, Jess smiled—a real one this time. “Thanks, Alex. I don’t know what I’d do without you.”
L6395: As we left the park together, I couldn’t shake the feeling that this was bigger than just sabotage. Something darker was lurking beneath the surface, and I wasn’t sure either of us was ready for what we might uncover.
```

### Scene 166 - Jess's apartment — Investigating the doping accusation - L6401-L6461
Beat (`WCD_Story_Beats.txt` L1037): Jess explains that steroids were planted in her locker and that she is being accused of cheating.
- v2 L1248: Jess — recommended choice: Empathetic. Reason: canon says Empathetic hits after the framing; validate her frustration and focus on evidence.
- v2 L1249: Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=+4; Deflect=0; Witty=-10; Aggressive=-4; Empathetic=+10
- v2 L1253: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L1254: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Jess home gate (pass path). Jess's apartment.

```text
L6401: Jess and I spent the next few days trying to unravel the mess she’d found herself in. Every lead felt like a dead end, and the weight of the situation was starting to show on her. Her usual confidence had been replaced with quiet frustration, her smiles now few and far between.
L6404: One afternoon, while we sat in her small apartment, she stared at her laptop screen, scrolling through messages from her team.
L6407: “Anything?” I asked, leaning over her shoulder.
L6410: “Just a bunch of vague crap,” she muttered. “No one’s outright accusing me, but no one’s defending me either. It’s like they’re all waiting to see if I crash and burn.”
L6413: “Maybe that’s what they want,” I said, crossing my arms. “You’re a threat to them. If you’re out of the running, that’s one less competitor to worry about.”
L6416: Jess sighed, slamming her laptop shut. “I don’t get it, Alex. I’ve never been anything but supportive to these people. How could they turn on me like this?”
L6419: “Because some people care more about winning than being decent,” I said. “But we’re not going to let them get away with it.”
L6422: Her phone buzzed on the table, and she snatched it up, her face darkening as she read the message.
L6425: “What is it?”
L6428: “It’s from my coach,” she said, her voice trembling. “He says I have to come in for a final review tomorrow. If I can’t prove my innocence, they’ll ban me from competing for two years.”
L6431: “Two years?” I repeated, horrified. “That’s your entire career.”
L6434: “Exactly,” she said, burying her face in her hands. “I’m done, Alex. Even if I clear my name, this whole scandal has ruined me. No sponsor is going to touch me after this.”
L6437: I crouched in front of her, gently pulling her hands away from her face. “Jess, look at me. We’re not giving up, okay? There’s still time to figure this out.”
L6440: “How?” she whispered, tears brimming in her eyes. “I’ve got nothing, Alex. Nothing.”
L6443: An idea struck me. “What about security footage? The locker room has cameras, right?”
L6446: Her eyes widened. “You’re right. They do. But I don’t have access to that.”
L6449: “Well, maybe I can get it,” I said.
L6452: Jess frowned. “How? They’re not just going to hand it over to you.”
L6455: “I have my ways,” I said with a smirk.
L6458: She gave a half-hearted laugh. “You’re insane, you know that?”
L6461: “Maybe,” I said. “But if it clears your name, it’ll be worth it.”
```

### Scene 167 - Training facility — Security-footage search - L6467-L6485
Beat (`WCD_Story_Beats.txt` L1043): Alex attempts to obtain security footage that could prove Jess was framed.
- v2 L1259: Jess — recommended choice: Empathetic. Reason: canon says Empathetic hits after the framing; validate her frustration and focus on evidence.
- v2 L1260: Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=+4; Deflect=0; Witty=-10; Aggressive=-4; Empathetic=+10
- v2 L1264: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L1265: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Shares section (6467-6524) with 168.

```text
L6467: The next day, I found myself outside the training facility, trying to convince the receptionist to let me access the footage.
L6470: “Sir, I can’t just let you see confidential security tapes,” she said, looking annoyed.
L6473: “Please,” I said, leaning on the counter. “This is important. Jess didn’t do anything wrong, and this is the only way to prove it.”
L6476: The receptionist hesitated, then sighed. “I’ll see what I can do.”
L6479: When the footage finally loaded on her monitor, my heart sank. A shadowy figure slipped into the locker room, holding a small bag. It wasn’t clear who it was, but it was enough to show Jess wasn’t lying.
L6482: I snapped a photo of the screen with my phone.
L6485: “We’ve got them,” I whispered to myself.
```

### Scene 168 - Jess's apartment — Reviewing the evidence - L6488-L6524
Beat (`WCD_Story_Beats.txt` L1049): Alex brings Jess the footage and they realize they may finally have evidence supporting her story.
- v2 L1270: Jess — recommended choice: Empathetic. Reason: canon says Empathetic hits after the framing; validate her frustration and focus on evidence.
- v2 L1271: Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=+4; Deflect=0; Witty=-10; Aggressive=-4; Empathetic=+10
- v2 L1275: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L1276: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Shares section with 167.

```text
L6488: The evidence from the security footage wasn’t perfect, but it was something. My heart raced as I headed back to Jess’s apartment. She needed to see this—and we needed to figure out our next move fast.
L6491: When I walked in, she was sitting on the couch, her head in her hands. She looked up at me with tired, bloodshot eyes.
L6494: “Please tell me you’ve got something,” she said, her voice barely above a whisper.
L6497: “I do,” I said, holding up my phone. “It’s not crystal clear, but it’s enough to prove someone planted those steroids in your locker.”
L6500: Jess leapt off the couch, rushing over to me. “Are you serious?”
L6503: I nodded, showing her the photo. “Look. It’s grainy, but you can see someone sneaking into the locker room with a bag right before the drugs were found.”
L6506: Her eyes widened as she studied the image. “Who is that? Can we figure it out?”
L6509: “I don’t know yet,” I admitted. “But it’s a start. We just need to take this to your coach or the committee.”
L6512: Jess bit her lip, pacing the room. “What if they say it’s not enough? What if they think I staged this to cover my tracks?”
L6515: “They won’t,” I said firmly. “We’ll make them listen. This is your career, Jess. You’ve worked too hard to let them ruin it.”
L6518: She stopped pacing and looked at me, her eyes filled with a mix of hope and fear. “You really believe I can clear my name?”
L6521: “I do,” I said. “But we have to act now.”
L6524: Jess nodded, grabbing her jacket. “Let’s go.”
```

### Scene 169 - Training facility coach's office — Confronting the coach - L6530-L6554
Beat (`WCD_Story_Beats.txt` L1055): Alex and Jess present the evidence to Jess's coach.
- v2 L1281: Jess — recommended choice: Empathetic. Reason: canon says Empathetic hits after the framing; validate her frustration and focus on evidence.
- v2 L1282: Flavor outcome map (all selectable): Flirt=-7; Sigma=+4; Direct=0; Deflect=-4; Witty=-10; Aggressive=+7; Empathetic=+10
- v2 L1286: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L1287: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Shares section (6530-6569) with 170-172.

```text
L6530: We headed straight to the training facility. Jess’s coach, a stern man in his late 50s, met us in his office.
L6533: “This better be important, Jessica,” he said, his tone sharp. “Your review is tomorrow, and I don’t have time for theatrics.”
L6536: “It’s not theatrics,” Jess said, her voice steady. “We have proof that I was framed.”
L6539: I stepped forward, placing my phone on his desk. “Look at this footage. Someone snuck into the locker room with a bag before the steroids were found. Jess didn’t do this.”
L6542: The coach leaned forward, squinting at the screen. He frowned, replaying the clip several times.
L6545: “This... this is something,” he admitted. “But it’s not conclusive. We can’t even see who this is.”
L6548: “It’s enough to cast doubt,” I argued. “You can’t ban her based on circumstantial evidence when there’s clear proof someone else was involved.”
L6551: The coach sighed, rubbing his temples. “I’ll take this to the committee, but don’t get your hopes up. They’re not easily swayed.”
L6554: Jess clenched her fists. “Just give me a fair chance. That’s all I’m asking.”
```

### Scene 170 - Jess's apartment — Relief - L6557-L6569
Beat (`WCD_Story_Beats.txt` L1061): Jess begins to believe she may have a chance to clear her name.
- v2 L1292: Jess — recommended choice: Empathetic. Reason: canon says Empathetic hits after the framing; validate her frustration and focus on evidence.
- v2 L1293: Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=+4; Deflect=0; Witty=-10; Aggressive=-4; Empathetic=+10
- v2 L1297: Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
- v2 L1298: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L1299: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Shares section with 169-172; 170-172 are compressed into L6557-6569.

```text
L6557: As we left the office, Jess exhaled shakily.
L6560: “I don’t know if that’s going to be enough,” she said.
L6563: “It’s a start,” I said, placing a hand on her shoulder. “And no matter what happens, I’m here for you.”
L6566: She looked at me, her expression softening. “Thank you, Alex. I don’t know what I’d do without you.”
L6569: We walked out into the night, the weight of uncertainty hanging over us—but for the first time in days, there was hope. After walking Jess back to her apartment, she gave me a big hug. We stayed there hugging for a little while before I headed home.
```

### Scene 171 - Training facility — Continued investigation - L6557-L6569
Beat (`WCD_Story_Beats.txt` L1067): Alex and Jess continue pursuing evidence about who planted the drugs.
- v2 L1304: Jess — recommended choice: Empathetic. Reason: canon says Empathetic hits after the framing; validate her frustration and focus on evidence.
- v2 L1305: Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=+4; Deflect=0; Witty=-10; Aggressive=-4; Empathetic=+10
- v2 L1309: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L1310: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: No separate prose passage; compressed into L6557-6569 with 170 and 172.

```text
L6557: As we left the office, Jess exhaled shakily.
L6560: “I don’t know if that’s going to be enough,” she said.
L6563: “It’s a start,” I said, placing a hand on her shoulder. “And no matter what happens, I’m here for you.”
L6566: She looked at me, her expression softening. “Thank you, Alex. I don’t know what I’d do without you.”
L6569: We walked out into the night, the weight of uncertainty hanging over us—but for the first time in days, there was hope. After walking Jess back to her apartment, she gave me a big hug. We stayed there hugging for a little while before I headed home.
```

### Scene 172 - Jess's apartment — Preparing for the review - L6557-L6569
Beat (`WCD_Story_Beats.txt` L1073): Jess prepares emotionally for the upcoming review while Alex promises to stand beside her.
- v2 L1315: Jess — recommended choice: Empathetic. Reason: canon says Empathetic hits after the framing; validate her frustration and focus on evidence.
- v2 L1316: Flavor outcome map (all selectable): Flirt=-7; Sigma=+7; Direct=+4; Deflect=0; Witty=-10; Aggressive=-4; Empathetic=+10
- v2 L1320: Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
- v2 L1321: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L1322: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: No separate prose passage; compressed into L6557-6569 with 170-171.

```text
L6557: As we left the office, Jess exhaled shakily.
L6560: “I don’t know if that’s going to be enough,” she said.
L6563: “It’s a start,” I said, placing a hand on her shoulder. “And no matter what happens, I’m here for you.”
L6566: She looked at me, her expression softening. “Thank you, Alex. I don’t know what I’d do without you.”
L6569: We walked out into the night, the weight of uncertainty hanging over us—but for the first time in days, there was hope. After walking Jess back to her apartment, she gave me a big hug. We stayed there hugging for a little while before I headed home.
```

### Scene 173 - Sarah's café meeting — Political pressure - L6575-L6635
Beat (`WCD_Story_Beats.txt` L1087): Alex meets Sarah and learns that her campaign is being threatened by damaging information.
- v2 L1327: Sarah — recommended choice: Empathetic. Reason: recognize the personal cost behind her public resolve.
- v2 L1328: Flavor outcome map (all selectable): Flirt=-7; Sigma=0; Direct=+4; Deflect=-4; Witty=-10; Aggressive=+7; Empathetic=+10
- v2 L1331: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L1332: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.

```text
L6575: The text from Sarah buzzed in as I shuffled out of bed, still groggy from the long night.
L6578: Sarah: “Alex, I need to talk to you. Urgent. Can we meet?”
L6581: Something in her tone, even through a text, felt heavy. I hesitated, staring at the screen. Sarah had always been direct, almost unnervingly so. Whatever this was, it wasn’t good.
L6584: After a quick shower and some coffee, I headed to the small café where Sarah had asked to meet. She was already seated in a corner booth, looking more tense than I’d ever seen her. Her usual composed, confident demeanor was gone, replaced with a tight jaw and darting eyes.
L6587: “Thanks for coming,” she said as I slid into the seat across from her.
L6590: “What’s going on?” I asked, leaning forward. “You seem... off.”
L6593: She exhaled sharply and glanced around, ensuring no one was close enough to overhear.
L6596: “There’s something from my past—my time in the force—that’s coming back to haunt me,” she began.
L6599: “Okay...” I said slowly. “What kind of ‘something’?”
L6602: Sarah looked down, her hands clenching the edge of the table. “There was this case years ago. A mother—she was abusive, neglectful, an absolute monster to her kids. But there wasn’t enough evidence to take her down the legal way. My partner at the time... he planted evidence, drugged her, made her look like a danger to herself and her kids. It worked—she got locked up, and those kids were placed in better hands. But now...”
L6605: She paused, her voice dropping to a whisper. “Someone found out. They’re threatening to leak it to the press if I don’t drop out of the mayoral race.”
L6608: I leaned back, trying to process what she was saying. “Sarah, that’s... that’s huge. If this gets out—”
L6611: “I know!” she snapped, her voice trembling. “It’ll ruin everything. Not just my campaign—my entire career. But Alex, I swear, I didn’t know what my partner had done until after the fact. And by then... I covered for him. I didn’t want to undo what had been done because those kids were safe.”
L6614: Her eyes searched mine, pleading. “I need your help. You’re good with tech, research. I need you to help me bury this, make sure it never sees the light of day.”
L6617: I felt my stomach twist. “Sarah, you’re asking me to cover up police misconduct. You’re running for mayor, and you want me to—”
L6620: “It wasn’t misconduct!” she interrupted, her voice sharp but desperate. “It was justice. That woman didn’t deserve to be a mother. Those kids could’ve died if we hadn’t stepped in.”
L6623: I shook my head, struggling to find the right words. “But it’s still wrong, Sarah. Even if the intentions were good... you lied. You hid the truth. And now you want me to do the same.”
L6626: She reached across the table, grabbing my hand. “Alex, please. If this gets out, I won’t be able to help anyone. Think of the greater good.”
L6629: I pulled my hand back, torn between loyalty to Sarah and my own sense of ethics. “I need to think about this,” I said quietly.
L6632: Sarah’s face fell, but she nodded. “I understand. Just... don’t take too long. I’m running out of time.”
L6635: As I left the café, my mind swirled with questions. How far was too far in the name of justice? And what kind of person would I become if I helped her?
```

### Scene 174 - Alex's basement — Sarah's necklace - L6641-L6647
Beat (`WCD_Story_Beats.txt` L1093): Sarah later visits Alex and gives him a meaningful family necklace as a gesture of trust and appreciation.
- v2 L1337: Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
- v2 L1338: Flavor outcome map (all selectable): Flirt=-4; Sigma=+4; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=+7
- v2 L1341: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L1342: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Basement reflection.

```text
L6641: I sat in the dim light of my basement, staring at the phone. Sarah’s frantic call earlier replayed in my mind, her voice trembling as she explained the situation.
L6644: Her opponent, a ruthless politician named Victor Hayes, had the upper hand now. He had the evidence—the reports, the witness testimony, and the hidden records—and was ready to destroy her. Sarah’s voice echoed in my head: “If I lose, it’s not just me. Everything I’ve worked for, everything I stand for, it’s gone. Please, Alex.”
L6647: I sighed heavily, running a hand through my hair. This wasn’t just about Sarah’s career. It was about the greater good—or at least that’s what I told myself as I texted her to meet me.
```

### Scene 175 - Sarah's car — Leaving Alex's home - L6653-L6671
Beat (`WCD_Story_Beats.txt` L1099): Sarah leaves in her undercover vehicle after their emotional conversation.
- v2 L1347: Sarah — recommended choice: Direct. Reason: be candid and principled; her political work responds to clarity.
- v2 L1348: Flavor outcome map (all selectable): Flirt=-4; Sigma=+4; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=+7
- Note: Campaign office in the prose, not the car.

```text
L6653: We met at her campaign office late that night. The space was eerily quiet, the usual hum of volunteers and strategists absent. Sarah stood by her desk, looking both hopeful and terrified.
L6656: “You came,” she said softly.
L6659: “I said I’d think about it,” I replied, closing the door behind me. “And... I’ll help.”
L6662: Her relief was almost palpable. She crossed the room and hugged me tightly. “Thank you, Alex. You don’t know how much this means.”
L6665: “Don’t thank me yet,” I said, pulling away. “This isn’t going to be easy. Victor’s got a lot of leverage. We need to get ahead of him.”
L6668: Sarah nodded, her face hardening into determination. “What do we do?”
L6671: I took a deep breath, laying out the plan. “First, we need to find out exactly what he has. If he’s bluffing, this could all be for nothing. But if he’s not... we’ll need to discredit him before he can discredit you.”
```

### Scene 176 - Alex's basement — Alex processes the gift - L6677-L6731
Beat (`WCD_Story_Beats.txt` L1105): Alex sits with the necklace and reflects on how much Sarah has come to trust him.
- Note: Includes the necklace gift (L6719) and the drive home; shares section (6707-6731) with the leak plan.

```text
L6677: The next day, I began digging. Using some contacts I’d built over the years and a bit of tech savvy, I hacked into a few sources connected to Victor’s campaign. It didn’t take long to confirm that he wasn’t bluffing. He had everything: the file on the case, the names of the officers involved, and even a video testimony from Sarah’s former partner.
L6680: When I showed Sarah the evidence, she turned pale.
L6683: “This is... worse than I thought,” she whispered, sinking into her chair.
L6686: “Yeah,” I said grimly. “If this gets out, you’re done. But I have an idea.”
L6689: Her eyes snapped to mine. “What is it?”
L6692: “We leak something first. Not the full story—just enough to cast doubt on Victor. If we frame it as a smear campaign, it could backfire on him.”
L6695: Sarah hesitated. “That’s risky. What if it doesn’t work?”
L6698: “Then you’ll have to make a choice,” I said. “Confess or fight fire with fire.”
L6701: She swallowed hard but eventually nodded. “Let’s do it.”
L6707: By midnight, the plan was in motion. A series of anonymous posts began circulating online, accusing Victor of fabricating evidence against Sarah. It wasn’t a lie—not entirely—but it was enough to muddy the waters.
L6710: As I watched the chaos unfold, I couldn’t help but wonder if I’d done the right thing. Sarah smiled faintly, her confidence returning.
L6713: “Thank you, Alex,” she said. “You’ve saved my campaign.”
L6716: But at what cost?
L6719: Sarah drove me home. Before I could go in the house, Sarah caught my wrist and turned me towards her. The soft touch of Sarah’s lips lingered on mine as she pressed against me. Sarah peeled off me slowly as she looked me in the eyes with passion and appreciation. Before I could say a word, she placed a necklace on my neck and then kissed me again.
L6722: After leaving me dazed, Sarah jumped in her undercover cop car and drove off. I sat on the edge of my creaky basement bed, fingers brushing the intricate details of the necklace she’d just given me. I would later learn the necklace belonged to Sarah's grandpa. Her tenderness was disarming—so out of character for her usual tough demeanor. I didn’t even have time to process what had just happened before my phone buzzed.
L6725: Then it buzzed again.
L6728: And again.
L6731: One by one, the bad news poured in like a relentless tide.
```

### Scene 177 - Alex's basement — Messages arrive - L6737-L6764
Beat (`WCD_Story_Beats.txt` L1111): Alex receives increasingly disturbing messages from Riley, Anya, and Sarah describing crises in their lives.

```text
L6737: First, Riley. Her message was long, riddled with typos—a telltale sign of her panic.
L6740: “Alex, I can’t take this anymore. The comments are horrible. People are still bringing up the old video, saying I’m manipulative. They think you’re too good for me. I tried to defend us, but it’s making it worse. I feel like I’ve ruined your life.”
L6743: I sighed, rubbing my temples. Just when I thought things were getting better with Riley, the ghosts of her reckless choices came back to haunt us.
L6746: Before I could even reply, another notification popped up. This one was from Anya.
L6749: “Alex, I told my manager I wanted to make changes to my contract, but he flipped out. He said I was being ‘ungrateful’ and slapped me. I don’t know what to do. I’m scared.”
L6752: My heart sank. Anya didn’t deserve this. She was chasing her dreams, and now it seemed like those dreams were turning into a nightmare.
L6755: And then Sarah’s text came through, the final blow.
L6758: “Alex, things are getting worse on my end. Victor’s people are spreading rumors about me. I may have to align myself with some... questionable allies to protect my campaign. I hate to ask, but I might need your help again.”
L6761: I dropped the phone, overwhelmed. My chest felt tight, my thoughts spiraling. It was too much. All of it.
L6764: The world tilted, and before I could catch my breath, everything went black.
```

### Scene 178 - Nightmare Realm crossroads — Entering the nightmare - L6770-L6797
Beat (`WCD_Story_Beats.txt` L1117): Alex falls asleep and awakens at a darker crossroads leading toward a massive volcanic realm.
- Note: Shares section with 179.

```text
L6770: When I opened my eyes, I was no longer in my basement.
L6773: I stood at a grim crossroads, the air thick with ash and the acrid scent of sulfur. Ahead of me loomed the Nightmare Realm—a towering, dingy volcano spewing magma that seemed alive, writhing and twisting like serpents. Bones drifted through the air, carried by a wind that whispered my darkest fears.
L6776: From my pocket, Alexa’s calm voice broke the oppressive silence.
L6779: “Alex, it’s time to confront the nightmare.”
L6782: I looked around, disoriented. “What nightmare? Why am I here again?”
L6785: “You’re breaking under the weight of everything,” Alexa said softly. “This place manifests your worst fears and doubts. If you don’t face them, they’ll consume you.”
L6788: I swallowed hard, my throat dry. “And if I do face them?”
L6791: “Then you’ll have a chance to find clarity,” Alexa replied.
L6794: I stared up at the volcano, its glow casting an eerie red over the blood-soaked ground. It pulsed like a beating heart, calling to me.
L6797: My worst fears waited inside.
```

### Scene 179 - Nightmare Realm — Approaching the volcano - L6770-L6797
Beat (`WCD_Story_Beats.txt` L1123): Alex faces a landscape built from his worst fears and realizes that the nightmare will force him to confront the women he cares about.
- Note: Shares section with 178.

```text
L6770: When I opened my eyes, I was no longer in my basement.
L6773: I stood at a grim crossroads, the air thick with ash and the acrid scent of sulfur. Ahead of me loomed the Nightmare Realm—a towering, dingy volcano spewing magma that seemed alive, writhing and twisting like serpents. Bones drifted through the air, carried by a wind that whispered my darkest fears.
L6776: From my pocket, Alexa’s calm voice broke the oppressive silence.
L6779: “Alex, it’s time to confront the nightmare.”
L6782: I looked around, disoriented. “What nightmare? Why am I here again?”
L6785: “You’re breaking under the weight of everything,” Alexa said softly. “This place manifests your worst fears and doubts. If you don’t face them, they’ll consume you.”
L6788: I swallowed hard, my throat dry. “And if I do face them?”
L6791: “Then you’ll have a chance to find clarity,” Alexa replied.
L6794: I stared up at the volcano, its glow casting an eerie red over the blood-soaked ground. It pulsed like a beating heart, calling to me.
L6797: My worst fears waited inside.
```

### Scene 180 - Volcanic coliseum — Riley's nightmare - L6803-L6848
Beat (`WCD_Story_Beats.txt` L1129): Riley appears as a monstrous embodiment of Alex's fear that her recklessness and need for attention will consume their relationship.
- Note: Shares section (6803-6884) with 181.

```text
L6803: The volcanic heat clung to my skin as I stepped deeper into the nightmare realm. Alexa, ever her sarcastic self, chimed from my pocket.
L6806: “Well, isn’t this cozy? Nothing says ‘self-discovery’ like a walk through a hellish coliseum. You should’ve brought marshmallows.”
L6809: I ignored her, my focus on the massive structure forming around me. The jagged rocks shifted and groaned, enclosing me in a colossal arena. The air crackled with tension, and shadows began to swirl at the edges of the coliseum.
L6812: Then they emerged.
L6815: Two figures stepped forward, their movements unnatural, their forms grotesque. Riley and Anya—but not the Riley and Anya I knew.
L6818: **Riley’s Form**
L6821: Riley stood tall, her body a twisted amalgamation of cameras and sharp wires. Her face was partially obscured by a grotesque spider-like lens where her eyes should’ve been. Tripods replaced her legs, snapping and shifting with eerie precision.
L6824: “Alex,” her voice echoed, distorted and hollow. “You never really trusted me, did you? Always afraid I’d take something from you.”
L6827: She lunged, her tripod legs digging into the ground as she skittered closer. With a swipe, wires shot from her arms, wrapping around me.
L6830: I struggled against the tightening wires, feeling them sap my strength. “Riley, this isn’t you!” I shouted.
L6833: The central camera in her chest flickered to life, projecting the viral video of my most vulnerable moment. My humiliation played on repeat, mocking me.
L6836: “You made me feel small,” Riley hissed, her voice echoing from all directions. “So I made you feel exposed.”
L6839: The wires cut into me, each one a reminder of the trust she’d broken. My vision blurred as more holograms of my worst moments appeared around the arena.
L6842: Alexa piped up, “Well, this isn’t creepy at all. Maybe hit the big camera in her chest? Just a thought.”
L6845: I gritted my teeth, forcing myself to focus. With a surge of energy, I broke free from the wires and charged toward her, dodging the blinding flashes from her lens-eyes.
L6848: Each strike against the central camera felt like a confrontation with my own fears. My humiliation, my vulnerability—I faced it all as I shattered the glass. With one final blow, the projection ceased, and Riley’s grotesque form crumbled into ash.
```

### Scene 181 - Volcanic coliseum — Anya's nightmare - L6851-L6884
Beat (`WCD_Story_Beats.txt` L1135): Anya's nightmare form represents Alex's fear that her desire for success will leave her vulnerable to exploitation.
- Note: Shares section with 180.

```text
L6851: **Anya’s Form**
L6854: As the dust settled, the arena darkened. From the shadows emerged Anya, her body bound in glowing, writhing chains. Her face flickered between her true self and a blank, doll-like mask, her manager’s voice echoing faintly in the background.
L6857: “Alex,” she whispered, her voice hauntingly melodic. “Why can’t you just let me go?”
L6860: Her chains lashed out like whips, striking the ground around me with explosive force. Her melody filled the air, disorienting me as the coliseum shifted into a concert hall surrounded by an endless sea of chains.
L6863: “I’m not your savior, Anya!” I shouted, dodging her attacks.
L6866: Her face flickered again, and she cried out, “But you keep trying to be!”
L6869: The glowing chains moved erratically, attacking me as if they had a mind of their own. I grabbed a jagged shard from the ground and began severing them one by one.
L6872: “Careful,” Alexa warned. “You cut the wrong chain, and she’s toast. No pressure.”
L6875: I dodged another whip, focusing on the chains holding her true self. Each severed link released a burst of light, and Anya’s attacks grew more frantic. Finally, I struck the last chain, and she collapsed into my arms.
L6878: As the concert hall faded back into the volcanic coliseum, Anya’s form dissolved, leaving only silence. The arena grew still.
L6881: Alexa sighed. “Well, that was dramatic. Ready for the next nightmare, or do you need a juice box?”
L6884: I leaned on my knees, catching my breath. “Let’s just get this over with.”
```

### Scene 182 - Volcanic coliseum — Amber's nightmare - L6890-L6944
Beat (`WCD_Story_Beats.txt` L1141): Amber appears as a figure representing greed, ambition, and Alex's fear that her business goals will eventually consume everything else.
- Note: Shares section (6890-6983) with 183-184.

```text
L6890: The coliseum groaned as it reshaped itself again, the blood-red glow of the volcanic earth reflecting off jagged, glittering gold. From the shadows stepped Amber, her body transformed into a monstrous figure clad in gold and thorns. Her jagged armor shimmered dangerously, and molten gold dripped from her clawed hands, hissing as it hit the ground.
L6893: “Well, well, Alex,” Amber purred, her voice dripping with disdain and temptation. “You’ve always wanted more, haven’t you? More than your basement, more than your broken friends. I could give it all to you.”
L6896: She stretched out a claw, and a golden throne materialized behind her. “Riches, success, power. All yours, if you just stop fighting.”
L6899: I tightened my fists, glaring at her. “I don’t need your gold, Amber. I need you to remember who you are.”
L6902: She laughed, a hollow, metallic sound. “Who I am? I am this. Greedy, ambitious, unstoppable. You could’ve had a place by my side, but you were too busy playing the hero.”
L6905: Amber moved like a storm, summoning golden golems that stomped toward me with heavy, earth-shaking steps. Spiked walls shot up from the ground, cutting off my escape.
L6908: “I’m not falling for your tricks!” I shouted, weaving between the golems as molten metal rained from above.
L6911: “You say that now,” she taunted, her claws slicing through the air, sending molten streaks toward me. “But everyone has a price, Alex. What’s yours?”
L6914: A gold construct rose in front of me—a towering knight with a spiked mace. It swung, narrowly missing as I rolled to the side.
L6917: “Okay, new plan,” Alexa quipped from my pocket. “Don’t get hit. Also, maybe aim for that glowing heart of hers? Just a hunch.”
L6920: Amber’s chest glowed faintly beneath her armor, but it was buried deep, shielded by thick layers of gold. I charged, leaping over another spiked wall, but Amber intercepted me, her molten claws swiping across my arm.
L6923: “Fool,” she hissed. “You think loyalty will save you? Look where it’s gotten you—dragged down by everyone else’s messes!”
L6926: I ignored her words, focusing on the weak points in her armor. Each strike sent cracks rippling across the gold, revealing hints of her humanity beneath.
L6929: Amber snarled, summoning more molten gold to repair the damage. “You’ll never break through! Just give up!”
L6932: “No,” I said firmly, swinging with all my strength. “I won’t let you trap me—or yourself—in this greed.”
L6935: The final blow shattered the golden armor over her chest, revealing her exposed, beating heart. Amber stumbled back, her monstrous form flickering.
L6938: “Why?” she asked, her voice trembling. “Why do you care so much?”
L6941: “Because I know the real you,” I said. “And this isn’t it.”
L6944: Amber collapsed to her knees, the golden constructs crumbling into dust around us.
```

### Scene 183 - Volcanic coliseum — Amber's confrontation - L6890-L6944
Beat (`WCD_Story_Beats.txt` L1147): Alex rejects the idea that Amber's ambition automatically makes her selfish or irredeemable.
- Note: Shares section with 182, 184; 182/183 split not marked.

```text
L6890: The coliseum groaned as it reshaped itself again, the blood-red glow of the volcanic earth reflecting off jagged, glittering gold. From the shadows stepped Amber, her body transformed into a monstrous figure clad in gold and thorns. Her jagged armor shimmered dangerously, and molten gold dripped from her clawed hands, hissing as it hit the ground.
L6893: “Well, well, Alex,” Amber purred, her voice dripping with disdain and temptation. “You’ve always wanted more, haven’t you? More than your basement, more than your broken friends. I could give it all to you.”
L6896: She stretched out a claw, and a golden throne materialized behind her. “Riches, success, power. All yours, if you just stop fighting.”
L6899: I tightened my fists, glaring at her. “I don’t need your gold, Amber. I need you to remember who you are.”
L6902: She laughed, a hollow, metallic sound. “Who I am? I am this. Greedy, ambitious, unstoppable. You could’ve had a place by my side, but you were too busy playing the hero.”
L6905: Amber moved like a storm, summoning golden golems that stomped toward me with heavy, earth-shaking steps. Spiked walls shot up from the ground, cutting off my escape.
L6908: “I’m not falling for your tricks!” I shouted, weaving between the golems as molten metal rained from above.
L6911: “You say that now,” she taunted, her claws slicing through the air, sending molten streaks toward me. “But everyone has a price, Alex. What’s yours?”
L6914: A gold construct rose in front of me—a towering knight with a spiked mace. It swung, narrowly missing as I rolled to the side.
L6917: “Okay, new plan,” Alexa quipped from my pocket. “Don’t get hit. Also, maybe aim for that glowing heart of hers? Just a hunch.”
L6920: Amber’s chest glowed faintly beneath her armor, but it was buried deep, shielded by thick layers of gold. I charged, leaping over another spiked wall, but Amber intercepted me, her molten claws swiping across my arm.
L6923: “Fool,” she hissed. “You think loyalty will save you? Look where it’s gotten you—dragged down by everyone else’s messes!”
L6926: I ignored her words, focusing on the weak points in her armor. Each strike sent cracks rippling across the gold, revealing hints of her humanity beneath.
L6929: Amber snarled, summoning more molten gold to repair the damage. “You’ll never break through! Just give up!”
L6932: “No,” I said firmly, swinging with all my strength. “I won’t let you trap me—or yourself—in this greed.”
L6935: The final blow shattered the golden armor over her chest, revealing her exposed, beating heart. Amber stumbled back, her monstrous form flickering.
L6938: “Why?” she asked, her voice trembling. “Why do you care so much?”
L6941: “Because I know the real you,” I said. “And this isn’t it.”
L6944: Amber collapsed to her knees, the golden constructs crumbling into dust around us.
```

### Scene 184 - String arena — Lily's nightmare boss form - L6947-L6983
Beat (`WCD_Story_Beats.txt` L1153): The coliseum transforms into an Olympic stadium, where a monstrous Jess represents Alex's fear of ruthless competition and obsession with winning.
- Note: Lily's nightmare (Oct 12 lock).

```text
L6947: **Nightmare Lily**
L6950: Before I could catch my breath, the arena darkened again. Porcelain shards scattered across the ground as Lily emerged, her towering figure cracked and leaking black tears.
L6953: “Alex,” she said, her voice fragile and trembling. “Why do you always leave me?”
L6956: Strings extended from her limbs, lashing out to wrap around me. I struggled against them, but they forced me to my knees.
L6959: “I need you,” she whispered. “Why can’t you stay?”
L6962: “Lily, this isn’t real!” I shouted, fighting against the strings.
L6965: “Isn’t it?” she replied, her cracked porcelain face smiling eerily. “You make me feel whole, Alex. Don’t you want to help me?”
L6968: The strings tightened, pulling at my arms and legs, forcing me to stand against clones of myself that she puppeteered. Each one taunted me with my own voice.
L6971: “You’ll never save her,” one clone sneered. “You’re just as broken as she is.”
L6974: I had to act fast. Severing the strings one by one, I dodged the shards exploding from her cracking body. Her cries grew more desperate, her voice mimicking my own.
L6977: “I can’t do this without you, Alex!” she wailed.
L6980: “No,” I said, cutting the final string controlling her. “You can—and you have to.”
L6983: Lily’s towering form shattered, leaving only silence as the nightmare faded.
```

### Scene 185 - Olympic stadium — Jess's nightmare - L6989-L7043
Beat (`WCD_Story_Beats.txt` L1159): Alex rejects the idea that winning justifies betrayal or sacrificing one's values.
- Note: Shares section with 186; split not marked.

```text
L6989: The arena shifted once again, morphing into an expansive Olympic stadium under a blood-red sky. The ground beneath me turned into a textured track, and the air buzzed with the electric hum of a crowd that wasn’t there. From the far end of the stadium emerged Jess, though not the Jess I knew. Her elongated limbs were grotesquely muscular, her skin bulging with pulsating veins. Her hands had transformed into spiked boxing gloves, and her legs gleamed like razor-sharp running blades.
L6992: She smirked, her voice distorted but unmistakable. “You’re always playing catch-up, Alex. Can’t keep up with someone who actually knows how to win.”
L6995: Jess darted forward with blinding speed, her spiked gloves slamming into the ground where I stood just moments before. The force of her strike sent cracks rippling through the track.
L6998: “You’re too slow,” she taunted, racing around me in a blur. “That’s always been your problem, Alex. You hesitate. You doubt. And that’s why you lose.”
L7001: “Winning doesn’t mean sabotaging everyone else!” I shouted, rolling out of the way as she launched another attack.
L7004: Her laughter echoed through the stadium. “It’s not sabotage if it gets results. You think playing fair gets you anywhere? Grow up!”
L7007: She leapt into the air, her jagged blades aimed directly at me. I dove to the side, her impact leaving a crater in the track.
L7010: As Jess moved, the stadium shifted with her, transforming into a death trap. Hurdles became razor-sharp spikes. Javelins embedded in the ground exploded into showers of sparks. A discus flung past me, narrowly missing my shoulder.
L7013: I had to think fast. “Alexa, any bright ideas?”
L7016: “In this mess? Oh, sure, let me just pull a game-winning strategy out of thin air,” Alexa snapped. “Maybe start by not dying?”
L7019: I focused on Jess’s movements. She was fast—too fast for a head-on attack. But her confidence was making her reckless.
L7022: Jess barreled toward me again, her speed kicking up a whirlwind of debris. I sprinted toward a series of collapsed hurdles, grabbing one of the broken poles.
L7025: “What’s the matter?” she sneered. “Finally realized you can’t outrun me?”
L7028: “No,” I said, positioning myself near one of the spiked hurdles. “But I can outsmart you.”
L7031: As Jess lunged, I sidestepped at the last second, jamming the pole into the track. She tripped, her blades catching on the spikes.
L7034: Jess growled, struggling to free herself. Her monstrous form faltered, revealing the fear in her eyes. “You think this changes anything?”
L7037: “Yes,” I said, stepping closer. “Because you’re not afraid of losing to me—you’re afraid of losing, period.”
L7040: Her form began to dissolve, the pulsating veins fading as she slumped to the ground. “I just… I can’t fail,” she whispered, her voice trembling.
L7043: “You won’t,” I said softly. “But not like this.”
```

### Scene 186 - Olympic stadium — Fighting Jess's nightmare - L6989-L7043
Beat (`WCD_Story_Beats.txt` L1165): The stadium transforms into a storm of papers and political imagery, where a corrupted Sarah represents Alex's fear of power without principles.
- Note: Shares section with 185.

```text
L6989: The arena shifted once again, morphing into an expansive Olympic stadium under a blood-red sky. The ground beneath me turned into a textured track, and the air buzzed with the electric hum of a crowd that wasn’t there. From the far end of the stadium emerged Jess, though not the Jess I knew. Her elongated limbs were grotesquely muscular, her skin bulging with pulsating veins. Her hands had transformed into spiked boxing gloves, and her legs gleamed like razor-sharp running blades.
L6992: She smirked, her voice distorted but unmistakable. “You’re always playing catch-up, Alex. Can’t keep up with someone who actually knows how to win.”
L6995: Jess darted forward with blinding speed, her spiked gloves slamming into the ground where I stood just moments before. The force of her strike sent cracks rippling through the track.
L6998: “You’re too slow,” she taunted, racing around me in a blur. “That’s always been your problem, Alex. You hesitate. You doubt. And that’s why you lose.”
L7001: “Winning doesn’t mean sabotaging everyone else!” I shouted, rolling out of the way as she launched another attack.
L7004: Her laughter echoed through the stadium. “It’s not sabotage if it gets results. You think playing fair gets you anywhere? Grow up!”
L7007: She leapt into the air, her jagged blades aimed directly at me. I dove to the side, her impact leaving a crater in the track.
L7010: As Jess moved, the stadium shifted with her, transforming into a death trap. Hurdles became razor-sharp spikes. Javelins embedded in the ground exploded into showers of sparks. A discus flung past me, narrowly missing my shoulder.
L7013: I had to think fast. “Alexa, any bright ideas?”
L7016: “In this mess? Oh, sure, let me just pull a game-winning strategy out of thin air,” Alexa snapped. “Maybe start by not dying?”
L7019: I focused on Jess’s movements. She was fast—too fast for a head-on attack. But her confidence was making her reckless.
L7022: Jess barreled toward me again, her speed kicking up a whirlwind of debris. I sprinted toward a series of collapsed hurdles, grabbing one of the broken poles.
L7025: “What’s the matter?” she sneered. “Finally realized you can’t outrun me?”
L7028: “No,” I said, positioning myself near one of the spiked hurdles. “But I can outsmart you.”
L7031: As Jess lunged, I sidestepped at the last second, jamming the pole into the track. She tripped, her blades catching on the spikes.
L7034: Jess growled, struggling to free herself. Her monstrous form faltered, revealing the fear in her eyes. “You think this changes anything?”
L7037: “Yes,” I said, stepping closer. “Because you’re not afraid of losing to me—you’re afraid of losing, period.”
L7040: Her form began to dissolve, the pulsating veins fading as she slumped to the ground. “I just… I can’t fail,” she whispered, her voice trembling.
L7043: “You won’t,” I said softly. “But not like this.”
```

### Scene 187 - Paper-storm arena — Sarah's nightmare - L7049-L7112
Beat (`WCD_Story_Beats.txt` L1171): Alex argues that leadership requires maintaining one's morality even when political pressure makes compromise tempting.
- Note: Shares section with 188; split not marked.

```text
L7049: Before I could catch my breath, the stadium shifted again. The air grew heavy, and a swirling storm of papers surrounded me. Emerging from the center was Sarah, clad in corrupted riot gear. Her glowing baton radiated power, and her voice boomed over the storm.
L7052: “Do you really think you understand what it takes to protect people?” she asked, her tone both commanding and accusing.
L7055: I readied myself. This fight would be even harder.
L7058: The storm of papers whipped around me as Sarah loomed, her corrupted riot gear glowing ominously in the dim light. Her fiery baton crackled with energy, and her eyes—dark and piercing—seemed to look straight into my soul.
L7061: "You think you're better than me, Alex?" she called out, her voice booming across the arena. "You think you know what it takes to make hard choices? To protect the people who count on you?"
L7064: I stepped back, scanning the storm for openings. "No, Sarah. But I know what happens when you lose yourself to those choices. I've seen it."
L7067: Her laugh was cold, almost mocking. "You haven't seen anything, kid. Leadership isn’t about being righteous. It’s about being willing to do whatever it takes." She slammed her baton to the ground, sending a fiery shockwave rippling toward me. I barely dodged it, the heat searing my skin.
L7070: "You call covering up corruption leadership?" I shouted, ducking behind a twisted barricade as more papers turned into sharp, flying blades, slicing through the air.
L7073: "You don’t understand!" Sarah roared, stepping closer. "Sometimes you have to play dirty to keep the bigger picture intact. If you can’t make those calls, then you’re just dead weight."
L7076: Her words stung because part of me feared she was right. But I couldn’t let her get to me.
L7079: The swirling papers formed a wall around us, trapping me in her fiery chaos. Her baton ignited again, the flames dancing like they had a mind of their own. She lunged, and I rolled out of the way, the ground beneath me exploding on impact.
L7082: “You keep running, Alex, just like you always do. From responsibility. From commitment. From reality.” Her words were sharp, cutting through the storm.
L7085: “I’m not running!” I yelled back, grabbing a nearby piece of debris to shield myself. “I’m trying to fix the damage you left behind!”
L7088: Sarah sneered. “Damage? That’s what you call keeping innocent kids safe from their abusers? You’d rather see them suffer than get your hands dirty?”
L7091: Her baton swung again, and this time I couldn’t dodge fast enough. The force of her strike sent me flying backward, my back slamming into the arena wall. I groaned, clutching my ribs as she approached.
L7094: “You don’t get it, do you?” Sarah said, standing over me. Her riot gear glinted menacingly, and her voice dropped to a dangerous whisper. “This is what real power looks like.”
L7097: “No,” I coughed, struggling to my feet. “This is what fear looks like. You’re so scared of losing control that you’ve forgotten what you’re fighting for.”
L7100: Her eyes narrowed, but for a moment, I saw hesitation.
L7103: I seized the opportunity, using her fiery traps against her. Timing her swings, I led her into one of the flaming shockwaves she created. The storm of papers began to burn, each ember weakening her defenses.
L7106: Sarah’s form flickered as the riot gear started to crack and crumble. “You don’t know what it’s like!” she cried, her voice losing its edge.
L7109: “I know enough,” I said, stepping forward. “I know you don’t have to do this alone. But you have to let go.”
L7112: Her baton fell to the ground, the flames extinguished. The storm faded, leaving only silence as Sarah’s monstrous form dissolved into ash.
```

### Scene 188 - Paper-storm arena — Confronting Sarah's nightmare - L7049-L7112
Beat (`WCD_Story_Beats.txt` L1177): The environment changes again and Olivia appears as a skeletal queen surrounded by the symbols of wealth, power, and her father's criminal world.
- Note: Shares section with 187.

```text
L7049: Before I could catch my breath, the stadium shifted again. The air grew heavy, and a swirling storm of papers surrounded me. Emerging from the center was Sarah, clad in corrupted riot gear. Her glowing baton radiated power, and her voice boomed over the storm.
L7052: “Do you really think you understand what it takes to protect people?” she asked, her tone both commanding and accusing.
L7055: I readied myself. This fight would be even harder.
L7058: The storm of papers whipped around me as Sarah loomed, her corrupted riot gear glowing ominously in the dim light. Her fiery baton crackled with energy, and her eyes—dark and piercing—seemed to look straight into my soul.
L7061: "You think you're better than me, Alex?" she called out, her voice booming across the arena. "You think you know what it takes to make hard choices? To protect the people who count on you?"
L7064: I stepped back, scanning the storm for openings. "No, Sarah. But I know what happens when you lose yourself to those choices. I've seen it."
L7067: Her laugh was cold, almost mocking. "You haven't seen anything, kid. Leadership isn’t about being righteous. It’s about being willing to do whatever it takes." She slammed her baton to the ground, sending a fiery shockwave rippling toward me. I barely dodged it, the heat searing my skin.
L7070: "You call covering up corruption leadership?" I shouted, ducking behind a twisted barricade as more papers turned into sharp, flying blades, slicing through the air.
L7073: "You don’t understand!" Sarah roared, stepping closer. "Sometimes you have to play dirty to keep the bigger picture intact. If you can’t make those calls, then you’re just dead weight."
L7076: Her words stung because part of me feared she was right. But I couldn’t let her get to me.
L7079: The swirling papers formed a wall around us, trapping me in her fiery chaos. Her baton ignited again, the flames dancing like they had a mind of their own. She lunged, and I rolled out of the way, the ground beneath me exploding on impact.
L7082: “You keep running, Alex, just like you always do. From responsibility. From commitment. From reality.” Her words were sharp, cutting through the storm.
L7085: “I’m not running!” I yelled back, grabbing a nearby piece of debris to shield myself. “I’m trying to fix the damage you left behind!”
L7088: Sarah sneered. “Damage? That’s what you call keeping innocent kids safe from their abusers? You’d rather see them suffer than get your hands dirty?”
L7091: Her baton swung again, and this time I couldn’t dodge fast enough. The force of her strike sent me flying backward, my back slamming into the arena wall. I groaned, clutching my ribs as she approached.
L7094: “You don’t get it, do you?” Sarah said, standing over me. Her riot gear glinted menacingly, and her voice dropped to a dangerous whisper. “This is what real power looks like.”
L7097: “No,” I coughed, struggling to my feet. “This is what fear looks like. You’re so scared of losing control that you’ve forgotten what you’re fighting for.”
L7100: Her eyes narrowed, but for a moment, I saw hesitation.
L7103: I seized the opportunity, using her fiery traps against her. Timing her swings, I led her into one of the flaming shockwaves she created. The storm of papers began to burn, each ember weakening her defenses.
L7106: Sarah’s form flickered as the riot gear started to crack and crumble. “You don’t know what it’s like!” she cried, her voice losing its edge.
L7109: “I know enough,” I said, stepping forward. “I know you don’t have to do this alone. But you have to let go.”
L7112: Her baton fell to the ground, the flames extinguished. The storm faded, leaving only silence as Sarah’s monstrous form dissolved into ash.
```

### Scene 189 - Nightmare coliseum — Olivia's nightmare - L7118-L7184
Beat (`WCD_Story_Beats.txt` L1183): Alex refuses to see Olivia as merely a spoiled rich woman and instead confronts the fear and desperation underlying her behavior.
- Note: Shares section with 190; split not marked.

```text
L7118: Exhausted, I collapsed to my knees, the weight of her words lingering. “One step closer,” Alexa murmured from my pocket, her usual sass replaced with rare sincerity. I saw another shadow forming in the center of the coliseum.
L7121: The air was heavy with tension as the shadow of Olivia’s nightmare form emerged. She stood at the center of the arena, her tattered gown shimmering with an unsettling glow, her jagged crown looming above her skeletal face. The jewels in her crown pulsed like dying stars, casting eerie shadows across the cracked marble floor. Her scepter, long and sharp, radiated a dark energy that sent chills down my spine.
L7124: “Bow before your queen, Alex,” Olivia commanded, her voice dripping with venom and desperation. She slammed the scepter into the ground, sending shockwaves that cracked the earth around her. Shadowy figures, tall and menacing, rose from the fissures—twisted reflections of her father’s former associates.
L7127: I steadied myself, gripping the nearest piece of debris for support. “Olivia, this isn’t you,” I called out, trying to reach her. “You’re stronger than this—stronger than what happened to your family.”
L7130: Her skeletal face twisted into a mockery of a smile. “Stronger? Look at me!” She gestured to her tattered gown and skeletal frame. “Everything I had, everything I was, was taken from me because of you!”
L7133: “Because of me?” I yelled back, dodging one of the shadowy figures that lunged at me. “I tried to help you, Olivia! I still want to help you!”
L7136: She let out a laugh that echoed across the arena. “Help me? You ruined me! My pride, my life—it’s all gone because you couldn’t stay out of things that didn’t concern you!”
L7139: The shadowy figures swarmed toward me, their movements erratic and violent. I ducked and weaved, striking out with whatever debris I could find. Each hit dissolved a figure into black smoke, but more kept coming.
L7142: Olivia raised her scepter, and a wave of dark energy surged toward me. I barely managed to dive out of the way as the blast shattered the ground where I’d been standing.
L7145: “You always thought you were better than me,” she spat, her voice rising. “But you’re just a coward hiding behind good intentions!”
L7148: “Maybe I am,” I admitted, breathing hard as I dodged another attack. “But at least I’m not running from the truth!”
L7151: Her scepter glowed brighter, and the jewels in her crown pulsed violently. “The truth? What truth?” she snarled, stepping closer.
L7154: “That you’re scared!” I shouted. “Scared of losing everything, scared of being alone!”
L7157: Her movements faltered for a moment, but she quickly regained her composure. “You don’t know what you’re talking about!” she screamed, unleashing another shockwave that sent me flying into a marble column.
L7160: I staggered to my feet, pain coursing through my body. “I do know,” I said, forcing myself forward. “Because I’ve been there too. But holding onto this... this anger won’t bring your family back.”
L7163: “Silence!” she shrieked, raising her scepter for another attack.
L7166: In that moment, I saw my chance. As she swung, I dodged and grabbed hold of the scepter, struggling to wrest it from her grasp. The jewels burned against my skin, but I held on, channeling every ounce of strength I had.
L7169: “You don’t need this anymore, Olivia,” I said through gritted teeth. “Let it go!”
L7172: With a final burst of effort, I slammed the scepter against the ground. The jewels shattered, and a blinding light engulfed the arena. Olivia’s form began to crumble, her skeletal figure dissolving into ash.
L7175: As the light faded, she stood before me—not as the nightmare queen, but as herself. Tears streamed down her face. “I… I didn’t want to lose everything,” she whispered.
L7178: I placed a hand on her shoulder. “You haven’t lost everything, Olivia. Not yet.”
L7181: The arena began to shift, the shadows receding into the void. Alexa’s voice cut through the silence from my pocket. “Well, that was dramatic. Who’s next?”
L7184: I fell to my knees and passed out as Alexa said something sassy.
```

### Scene 190 - Nightmare coliseum — Facing Olivia's trauma - L7118-L7184
Beat (`WCD_Story_Beats.txt` L1197): Alex wakes exhausted after the Nightmare Realm and realizes he needs to check on Riley.
- Note: Shares section with 189.

```text
L7118: Exhausted, I collapsed to my knees, the weight of her words lingering. “One step closer,” Alexa murmured from my pocket, her usual sass replaced with rare sincerity. I saw another shadow forming in the center of the coliseum.
L7121: The air was heavy with tension as the shadow of Olivia’s nightmare form emerged. She stood at the center of the arena, her tattered gown shimmering with an unsettling glow, her jagged crown looming above her skeletal face. The jewels in her crown pulsed like dying stars, casting eerie shadows across the cracked marble floor. Her scepter, long and sharp, radiated a dark energy that sent chills down my spine.
L7124: “Bow before your queen, Alex,” Olivia commanded, her voice dripping with venom and desperation. She slammed the scepter into the ground, sending shockwaves that cracked the earth around her. Shadowy figures, tall and menacing, rose from the fissures—twisted reflections of her father’s former associates.
L7127: I steadied myself, gripping the nearest piece of debris for support. “Olivia, this isn’t you,” I called out, trying to reach her. “You’re stronger than this—stronger than what happened to your family.”
L7130: Her skeletal face twisted into a mockery of a smile. “Stronger? Look at me!” She gestured to her tattered gown and skeletal frame. “Everything I had, everything I was, was taken from me because of you!”
L7133: “Because of me?” I yelled back, dodging one of the shadowy figures that lunged at me. “I tried to help you, Olivia! I still want to help you!”
L7136: She let out a laugh that echoed across the arena. “Help me? You ruined me! My pride, my life—it’s all gone because you couldn’t stay out of things that didn’t concern you!”
L7139: The shadowy figures swarmed toward me, their movements erratic and violent. I ducked and weaved, striking out with whatever debris I could find. Each hit dissolved a figure into black smoke, but more kept coming.
L7142: Olivia raised her scepter, and a wave of dark energy surged toward me. I barely managed to dive out of the way as the blast shattered the ground where I’d been standing.
L7145: “You always thought you were better than me,” she spat, her voice rising. “But you’re just a coward hiding behind good intentions!”
L7148: “Maybe I am,” I admitted, breathing hard as I dodged another attack. “But at least I’m not running from the truth!”
L7151: Her scepter glowed brighter, and the jewels in her crown pulsed violently. “The truth? What truth?” she snarled, stepping closer.
L7154: “That you’re scared!” I shouted. “Scared of losing everything, scared of being alone!”
L7157: Her movements faltered for a moment, but she quickly regained her composure. “You don’t know what you’re talking about!” she screamed, unleashing another shockwave that sent me flying into a marble column.
L7160: I staggered to my feet, pain coursing through my body. “I do know,” I said, forcing myself forward. “Because I’ve been there too. But holding onto this... this anger won’t bring your family back.”
L7163: “Silence!” she shrieked, raising her scepter for another attack.
L7166: In that moment, I saw my chance. As she swung, I dodged and grabbed hold of the scepter, struggling to wrest it from her grasp. The jewels burned against my skin, but I held on, channeling every ounce of strength I had.
L7169: “You don’t need this anymore, Olivia,” I said through gritted teeth. “Let it go!”
L7172: With a final burst of effort, I slammed the scepter against the ground. The jewels shattered, and a blinding light engulfed the arena. Olivia’s form began to crumble, her skeletal figure dissolving into ash.
L7175: As the light faded, she stood before me—not as the nightmare queen, but as herself. Tears streamed down her face. “I… I didn’t want to lose everything,” she whispered.
L7178: I placed a hand on her shoulder. “You haven’t lost everything, Olivia. Not yet.”
L7181: The arena began to shift, the shadows receding into the void. Alexa’s voice cut through the silence from my pocket. “Well, that was dramatic. Who’s next?”
L7184: I fell to my knees and passed out as Alexa said something sassy.
```

### Scene 191 - Alex's basement — Waking from the nightmare - L7190-L7193
Beat (`WCD_Story_Beats.txt` L1203): On the walk to Riley's, Jess calls: the review has cleared her and she is going to the Olympics. Alex celebrates with her. Who planted the drugs remains unknown.
- Note: Shares section (7190-7250) with 193-194.

```text
L7190: I groggily opened my eyes to see the dim light of my basement room. The clock read 7:00 PM. Twelve hours had passed since I’d passed out, and my body still felt heavy. Shaking off the haze, I sat up, thoughts of the nightmare realm still fresh in my mind. The weight of what I’d confronted pressed against my chest, but I pushed it aside.
L7193: I needed to clear my head, and something told me to check on Riley.
```

### Scene 192 - Street — Jess's call: cleared - L7579-L7588
Beat: inserted scene (Oct 18, 2026); no beat in `WCD_Story_Beats.txt`.
- v2 L1434: Jess — recommended choice: Empathetic. Reason: share her joy and relief after the frame. Canon/TRUE-path pick: Empathetic, following Alex's line "Jess, that's amazing!"
- v2 L1435: Flavor outcome map (all selectable): Flirt=0; Sigma=-4; Direct=+7; Deflect=-7; Witty=+4; Aggressive=-10; Empathetic=+10
- Note: Inserted scene (Oct 18). In the prose the call sits inside the Lily/Riley block L7499-7621, after the Amber scenes, not right after 191.

```text
L7579: Walking to Riley’s place, my phone buzzed. Jess’s voice was full of excitement when I answered.
L7582: “Alex! I’ve been cleared! No doping, no scandal—I’m going to the Olympics!”
L7585: “Jess, that’s amazing!” I said, grinning.
L7588: Maybe things were starting to turn around.
```

### Scene 193 - Riley's apartment — Riley is struggling - L7196-L7205
Beat (`WCD_Story_Beats.txt` L1209): Alex finds Riley emotionally exhausted by the fallout from her viral video.
- v2 L1441: Riley — recommended choice: Empathetic. Reason: keep Riley's energetic banter without endorsing danger; use Empathetic only where the post-video or crisis rule explicitly supports it.
- v2 L1442: Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=-4; Deflect=-7; Witty=0; Aggressive=-10; Empathetic=+10
- v2 L1445: Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
- v2 L1446: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L1447: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Shares section with 191, 194; approximate.

```text
L7196: Throwing on a hoodie and sneakers, I headed out. The cool evening air snapped me out of my lingering daze, and before long, I found myself outside Riley’s place. I knocked twice, hearing soft shuffling behind the door.
L7199: When it opened, Riley stood there, wrapped in a small towel. Her usually confident demeanor was nowhere to be seen—her shoulders sagged, and her eyes looked tired and puffy, like she’d been crying.
L7202: Without thinking, I stepped inside, shutting the door behind me. “Come here,” I said, wrapping my arms around her.
L7205: She hesitated for a moment before leaning into the hug, her damp hair brushing against my cheek. I guided her over to the couch, still holding her close as we sat down.
```

### Scene 194 - Riley's living room — Alex comforts her - L7208-L7250
Beat (`WCD_Story_Beats.txt` L1215): Alex reassures Riley while encouraging her to take responsibility for the consequences of her actions.
- v2 L1452: Riley — recommended choice: Empathetic. Reason: keep Riley's energetic banter without endorsing danger; use Empathetic only where the post-video or crisis rule explicitly supports it.
- v2 L1453: Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=-4; Deflect=-7; Witty=0; Aggressive=-10; Empathetic=+10
- Note: Shares section with 191, 193.

```text
L7208: “You don’t have to say anything,” I whispered.
L7211: But she did. “Alex, it’s all too much.” Her voice cracked as she buried her face in my chest. “The backlash… it’s everywhere. No matter what I do, they keep saying awful things about me—about us.”
L7214: I tightened my grip on her. “Riley, people online can be cruel, but that doesn’t mean they’re right. They don’t know you.”
L7217: She pulled back slightly, looking up at me with red-rimmed eyes. “But they think they do. I made a mistake, Alex—a big one—and they won’t let me forget it. I’m starting to think… maybe I’m not cut out for this anymore.”
L7220: I could hear the doubt in her voice, the same fiery Riley who once dragged me along for every crazy idea now sounded defeated.
L7223: “Hey,” I said firmly, cupping her face. “You’re not just some YouTuber to me. You’re Riley—bold, determined, and yeah, a little crazy sometimes, but you’re also someone who doesn’t quit just because people have opinions.”
L7226: She sniffled, a small smile breaking through the sadness. “You make it sound so simple.”
L7229: “It is simple,” I replied. “If the criticism is constructive, take it and grow from it. But if it’s just noise from people trying to tear you down, let it go. They don’t matter.”
L7232: Riley leaned back into me, her voice softer now. “I don’t know if I can ignore it, though. It’s like... every time I open my phone, there’s another comment that just eats at me.”
L7235: “Then take a break when you need to,” I said. “But don’t let them steal this from you. You love making videos, Riley. Don’t let them take away what makes you happy.”
L7238: She was quiet for a long moment before nodding against my chest. “Okay,” she whispered. “I’ll try.”
L7241: “That’s all I’m asking,” I said, resting my chin on her head.
L7244: For the first time in what felt like ages, Riley let out a small laugh. “You’re such a sap, you know that?”
L7247: I smirked. “Only for you.”
L7250: We sat like that for a while, the weight of the day slowly lifting, one shared moment at a time.
```

### Scene 195 - Sarah's house — Sarah's blackmail crisis - L7256-L7298
Beat (`WCD_Story_Beats.txt` L1221): Alex visits Sarah and discovers that she is considering an unethical political alliance to protect her campaign.
- v2 L1458: Sarah — recommended choice: Direct. Reason: do not use the separate Justify option; it applies −10 affinity and changes the Sarah nightmare pattern.
- v2 L1459: Flavor outcome map (all selectable): Flirt=-7; Sigma=0; Direct=+10; Deflect=-4; Witty=-10; Aggressive=+7; Empathetic=+4
- v2 L1463: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L1464: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Shares section (7256-7328) with 196; approximate.

```text
L7256: As I left Riley’s apartment, the night air felt crisp against my skin. I walked home, my thoughts swirling with everything that had happened recently. Riley seemed a little better after our talk, but I still worried about her. Every time I turned around, someone in my life was caught in something heavy. And tonight, it was Sarah.
L7259: When I got to Sarah’s place, the faint glow of her phone lit up her face as she stood in her living room. She was texting furiously, her jaw clenched. I stepped in quietly, but she didn’t notice me at first.
L7262: “Sarah?” I said, my voice breaking the silence.
L7265: She jumped slightly before locking her phone and turning to me, a forced smile plastered on her face. “Alex. Hey. What brings you here so late?”
L7268: I shrugged, trying to keep my tone casual. “Just checking in. Figured you might need someone to talk to.”
L7271: Her smile wavered, and she crossed her arms. “I’m fine. Just… campaign stuff. You know how it is.”
L7274: I nodded but didn’t let it drop. “You were texting someone. It looked intense.”
L7277: Her lips pressed into a thin line. “It’s nothing.”
L7280: “Sarah, come on,” I said, stepping closer. “You’re not good at hiding things from me. What’s going on?”
L7283: She hesitated for a moment before sighing and sitting on the edge of her couch. “It’s… a group. They have connections, the kind of connections that could protect me from the blackmail. They’d vouch for me, back my campaign, and silence my opponent.”
L7286: I frowned, sitting down across from her. “What’s the catch?”
L7289: Her eyes darted away from mine. “I’d owe them a favor. A political favor. They want me to push for some policies if I win.”
L7292: “Sarah, that’s—”
L7295: She cut me off, her voice sharp. “I know what it is, Alex! But what choice do I have? If that blackmail gets out, I’m done. My career, my credibility—it’ll all be over. And then what? I’ll have no chance to do any good.”
L7298: Her words hung heavy in the air. For a moment, I didn’t know what to say. I could see the desperation in her eyes, the fear of losing everything she’d worked so hard for.
```

### Scene 196 - Sarah's living room — Alex confronts Sarah - L7301-L7328
Beat (`WCD_Story_Beats.txt` L1227): Alex convinces Sarah that sacrificing her principles to win would ultimately destroy what she is trying to accomplish.
- v2 L1469: Sarah — recommended choice: Direct. Reason: do not use the separate Justify option; it applies −10 affinity and changes the Sarah nightmare pattern.
- v2 L1470: Flavor outcome map (all selectable): Flirt=-7; Sigma=0; Direct=+10; Deflect=-4; Witty=-10; Aggressive=+7; Empathetic=+4
- v2 L1474: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L1475: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Shares section with 195; approximate.

```text
L7301: “Sarah,” I said gently, leaning forward. “You can’t do this. Not like this. You’re better than this.”
L7304: She shook her head. “It’s not that simple. Sometimes, you have to compromise to win.”
L7307: “No,” I said firmly. “Not like this. If you let them pull your strings, you won’t just lose your principles—you’ll lose yourself. And for what? To win? At what cost?”
L7310: Her expression faltered, and for a moment, she looked vulnerable. “What am I supposed to do, Alex? If I come clean, they’ll tear me apart.”
L7313: “Then let them,” I said. “But at least it’ll be on your terms. The truth is messy, sure, but people respect honesty. They’ll respect you for owning up to your mistakes.”
L7316: Tears welled up in her eyes, and she looked down, her hands trembling. “You really think I can come back from this?”
L7319: I stood, crossing the room to sit beside her. “I know you can. You don’t have to fight dirty to win, Sarah. You just have to be the person I know you are.”
L7322: She let out a shaky breath before leaning into me, her shoulders trembling as she cried. “I almost made a mistake I could never take back,” she whispered.
L7325: I held her close, letting her cry into my chest. “But you didn’t,” I said softly. “And that’s what matters.”
L7328: For the first time that night, she smiled through her tears.
```

### Scene 197 - Street — Olivia on the bench - L7334-L7358
Beat (`WCD_Story_Beats.txt` L1233): Alex encounters Olivia sitting alone beneath the stars.
- v2 L1480: Olivia — recommended choice: Empathetic. Reason: canon explicitly makes Empathetic a hit in this later vulnerable/choice-focused stretch.
- v2 L1481: Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=+7; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
- Note: Shares section (7334-7412) with 198-200.

```text
L7334: After saying our goodbyes, I left Sarah's house. The night air was cool and still as I made my way home. The quiet let my thoughts linger on Sarah and the weight of the choices she was grappling with. I was proud of her for stepping back from the edge, but the night wasn’t done throwing curveballs my way.
L7337: Just as I turned the corner, I saw Olivia sitting on a bench, her head tilted back as she gazed at the stars. Her usually sharp, confident expression was softer, distant. I hesitated for a moment before walking over.
L7340: “Olivia?” I called, cautiously.
L7343: Her head snapped toward me, and her face twisted into a scowl. “Of course, it’s you.” She rolled her eyes, crossing her arms tightly.
L7346: “Nice to see you too,” I said dryly, sitting down on the opposite end of the bench. “What are you doing out here this late?”
L7349: “None of your business, Alex,” she snapped, glaring at me.
L7352: I raised an eyebrow. “Alright, but you look upset. You want to talk, or should I just go?”
L7355: She turned her gaze back to the stars, her voice sharp. “I don’t need you of all people trying to fix me.”
L7358: “Whoa, I didn’t say anything about fixing you,” I said, leaning back. “Just thought maybe you could use someone to vent to. But if you’re fine wallowing in whatever this is, I’ll leave you to it.”
```

### Scene 198 - Bench — Olivia opens up - L7361-L7382
Beat (`WCD_Story_Beats.txt` L1239): Olivia admits that she has been forced into degrading and dangerous situations because of her family's problems.
- v2 L1487: Olivia — recommended choice: Empathetic. Reason: canon explicitly makes Empathetic a hit in this later vulnerable/choice-focused stretch.
- v2 L1488: Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=+7; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
- v2 L1492: Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
- v2 L1493: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Approximate.

```text
L7361: That got her attention. She turned to me, her eyes flashing with frustration. “You think I’m wallowing? Do you have any idea what I deal with every day? The hoops I have to jump through just to survive?”
L7364: “Then tell me,” I said, matching her intensity. “Because all I see is someone who’s angry and hurting, but too proud to admit it.”
L7367: Her jaw tightened, and for a moment, I thought she might slap me. Instead, she stood abruptly and paced in front of the bench.
L7370: “I’ve had to do things—things I’m not proud of—to keep myself afloat. And for what? To be thrown crumbs by some old man who thinks I’m his plaything?” Her voice cracked, but she kept pacing, her fists clenched.
L7373: I stood, keeping my distance. “Olivia, you don’t have to keep doing this. Whatever it is, there’s a way out.”
L7376: She laughed bitterly, tears welling in her eyes. “You think it’s that easy? That I can just walk away and everything will be fine?”
L7379: “No,” I said quietly. “But you don’t have to do it alone.”
L7382: Her steps faltered, and she turned to me, her anger replaced by something raw and vulnerable. Before I could react, she closed the distance between us and kissed me. It was desperate and unexpected, leaving me momentarily stunned.
```

### Scene 199 - Street — Olivia chooses herself - L7385-L7409
Beat (`WCD_Story_Beats.txt` L1245): Olivia finally rejects the older man controlling her situation and begins taking responsibility for her own future.
- v2 L1498: Olivia — recommended choice: Empathetic. Reason: canon explicitly makes Empathetic a hit in this later vulnerable/choice-focused stretch.
- v2 L1499: Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=+7; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
- Note: Approximate.

```text
L7385: “Olivia—” I started, but her benefactor stormed out of a nearby store.
L7388: “What the hell is this?” he bellowed, his face turning red. “I don’t tolerate hood rats!”
L7391: Olivia stepped back, her lips trembling. “Then don’t. I’m done with you.”
L7394: The man huffed and walked away, leaving Olivia staring at the ground.
L7397: “I screwed up,” she whispered, her voice breaking.
L7400: “No,” I said firmly. “You finally stood up for yourself. That’s not a screw-up.”
L7403: She shook her head. “I don’t need your help, Alex.”
L7406: “Tough,” I said, placing a hand on her shoulder. “You’re getting it anyway.”
L7409: She didn’t respond, but for once, she didn’t push me away.
```

### Scene 200 - Alex's home — Returning after Olivia - L7412
Beat (`WCD_Story_Beats.txt` L1251): Alex returns home physically and emotionally drained.
- Note: One line.

```text
L7412: After making sure she got home safely, I finally headed back to my place, collapsing into bed with my thoughts swirling. This night wasn’t what I expected, but maybe it was exactly what needed to happen.
```

### Scene 201 - Amber's apartment — Amber's illicit plan - L7418-L7466
Beat (`WCD_Story_Beats.txt` L1257): Alex discovers Amber engaging in questionable online activity to recover money after her business collapse.
- v2 L1510: Amber — recommended choice: Empathetic. Reason: canon says Empathetic hits after the collapse; acknowledge pressure without endorsing the illicit plan.
- v2 L1511: Flavor outcome map (all selectable): Flirt=0; Sigma=+7; Direct=+4; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
- v2 L1515: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L1516: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Shares section (7418-7493) with 202; approximate.

```text
L7418: The morning light streamed through the window as I headed out, Alexa tucked snugly in my pocket. Her occasional sarcastic quips about my messy life were oddly comforting.
L7421: “You know,” Alexa said as I walked, her voice laced with mockery, “you’ve got more drama than a soap opera. Maybe consider a hobby? Knitting, perhaps?”
L7424: “Thanks for the input,” I muttered. “Real helpful.”
L7427: Amber’s place wasn’t far, and I reached her door in a few minutes. The faint sound of frantic typing and muffled voices greeted me as I knocked. The door swung open, and Amber appeared, her expression shifting from surprise to something guarded.
L7430: “Alex,” she said, forcing a smile. “What are you doing here so early?”
L7433: “Just checking in,” I replied, stepping inside. The living room was cluttered with papers and laptops, screens glowing with what looked like... banking details?
L7436: “What’s all this?” I asked, frowning.
L7439: Amber’s smile faltered, and she moved to block my view. “Just work stuff. You wouldn’t understand.”
L7442: “Try me,” I said, crossing my arms.
L7445: She sighed and glanced at the laptop behind her. “Fine. I’m... doing some online consulting,” she said, her voice too casual.
L7448: I narrowed my eyes. “Consulting? Amber, that looks a lot like phishing scams.”
L7451: Her face flushed, and she snapped, “You don’t get it, Alex. I need this.”
L7454: “Need what? To scam people out of their money?”
L7457: She bristled, her hands balling into fists. “You think I want to do this? I don’t have a choice! That investor stole everything from me, Alex. Everything! Do you have any idea how hard it is to rebuild from nothing while they’re out there raking in profits off my ideas?”
L7460: I stepped closer, keeping my tone calm. “So, this is about funding your new brand?”
L7463: “Yes!” she shouted, her voice cracking. “I need fast money, or I’ll never catch up. And if I don’t compete, I lose. Again.”
L7466: Her frustration was palpable, and I couldn’t help but feel a pang of sympathy. But this wasn’t the way.
```

### Scene 202 - Amber's apartment — Alex confronts Amber - L7469-L7493
Beat (`WCD_Story_Beats.txt` L1263): Alex convinces Amber to stop before she makes her financial situation even worse.
- v2 L1521: Amber — recommended choice: Empathetic. Reason: canon says Empathetic hits after the collapse; acknowledge pressure without endorsing the illicit plan.
- v2 L1522: Flavor outcome map (all selectable): Flirt=-4; Sigma=+4; Direct=0; Deflect=-7; Witty=-10; Aggressive=+7; Empathetic=+10
- v2 L1526: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L1527: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Approximate.

```text
L7469: “Amber,” I said softly, “this isn’t you. You’re better than this.”
L7472: She laughed bitterly. “Better? What does that even mean? ‘Better’ doesn’t pay the bills, Alex.”
L7475: “No, but scamming people isn’t going to solve anything either. It’ll only make things worse,” I said firmly. “Look, I promise we’ll figure something out—together. Just... stop this.”
L7478: Her shoulders slumped, and for a moment, she looked like she might argue. But then she sighed heavily. “Fine. I’ll stop. But if this blows up in my face—”
L7481: “It won’t,” I interrupted. “We’ll find another way.”
L7484: We spent some time talking through ideas, brainstorming ways she could fund her brand without compromising her integrity. It wasn’t a perfect plan, but it was a start.
L7487: As I got up to leave, Amber pulled me into a quick hug. “Thanks,” she murmured.
L7490: “Anytime,” I replied.
L7493: With that, I headed out and made my way to Lily’s place, ready for whatever chaos awaited me next.
```

### Scene 203 - Riley's apartment — Business collaboration - L7591-L7618
Beat (`WCD_Story_Beats.txt` L1269): Alex brings Amber and Riley together and proposes a collaboration between Amber's brand and Riley's platform.
- v2 L1532: Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
- v2 L1533: Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
- v2 L1536: Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
- v2 L1537: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L1538: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Shares section with 192 and 204; Riley's apartment.

```text
L7591: When I got to Riley's place, she opened the door with a tired look, dressed in her usual baggy sweatshirt and shorts. Her hair was tied up in a messy bun, and she seemed distracted, scrolling on her phone.
L7594: “Hey,” I said, stepping inside.
L7597: “Hey,” she replied softly, setting her phone on the counter.
L7600: I took a seat on her couch, patting the cushion next to me. She sat down hesitantly. “What’s up?”
L7603: I leaned forward, clasping my hands. “I’ve been thinking about your YouTube channel and Amber’s lingerie brand. I want to sit both of you down for a talk—an idea I have that could really help both of you.”
L7606: She tilted her head, intrigued. “What kind of idea?”
L7609: “Something that’ll build both your audiences and maybe help smooth things over with some of the backlash you've been getting. But…” I trailed off, my voice faltering as the memory of Anya’s message hit me.
L7612: “But what?” Riley asked, her brow furrowing.
L7615: I shook my head, standing abruptly. “I’ll tell you later. There’s something I need to handle first.”
L7618: Before she could question me further, I was already heading for the door.
```

### Scene 204 - Amber's house — Amber and Riley agree - L7771-L7786 + L7792-L7834
Beat (`WCD_Story_Beats.txt` L1275): The two women begin discussing how their businesses could benefit one another.
- v2 L1543: Amber — recommended choice: Direct. Reason: give concrete, honest feedback on her business; avoid Flirt in investor scenes.
- v2 L1544: Flavor outcome map (all selectable): Flirt=+4; Sigma=+7; Direct=+10; Deflect=0; Witty=-7; Aggressive=-10; Empathetic=-4
- v2 L1545: Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
- v2 L1546: Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
- Note: Two sections: 7771-7786 (Amber picks Alex up) and 7792-7834 (Riley's, then Amber's house).

```text
L7771: Amber arrived right on time, her sleek black car pulling up outside Anya’s apartment. She raised an eyebrow when she saw me waiting by the curb.
L7774: “Rough night?” she asked, noting my disheveled appearance.
L7777: “You could say that,” I replied, sliding into the passenger seat.
L7780: “Where to?”
L7783: “Riley’s place,” I said, giving her the address.
L7786: Amber glanced at me. “This better be worth it.”
L7792: When we got to Riley’s apartment, she was already waiting outside, looking slightly puzzled. Amber rolled down her window.
L7795: “Get in,” she said curtly.
L7798: Riley hesitated but climbed into the back seat. “Okay, what’s going on?”
L7801: “You’ll see,” I said, grinning.
L7804: Amber drove us to her house, a modern yet cozy place that reflected her ambitious personality. Once inside, I wasted no time laying out my plan.
L7807: “Amber, Riley has a huge following on YouTube, with subscribers who trust her opinions. Riley, Amber runs a lingerie brand that’s all about empowerment and inclusivity. I think you two could work together to create something really impactful.”
L7810: Amber crossed her arms, glancing at Riley. “And how exactly would this work?”
L7813: “Simple,” I said. “Riley can use her platform to showcase Amber’s brand in a way that promotes positivity and self-confidence. In return, Amber’s brand can give Riley’s channel a fresh angle, something that stands out from all the noise online.”
L7816: Riley looked intrigued. “I mean, it could work. My audience loves authentic content, and your brand sounds like it aligns with that.”
L7819: Amber’s expression softened. “And I could use someone with a genuine voice to promote what we stand for.”
L7822: The two of them started talking, their conversation quickly shifting from business to personal topics.
L7825: “You know,” Riley said, glancing at me, “Alex is the one who always pushes people to be better. He’s kind of amazing that way.”
L7828: Amber chuckled. “Tell me about it. He’s been helping me with my business drama nonstop.”
L7831: I felt my face heat up. “Alright, that’s enough about me,” I said, trying to wave it off.
L7834: They both laughed, and for the first time in what felt like forever, I saw two people I cared about genuinely connecting.
```

### Scene 205 - Olivia's new home — Alex offers help - L7840-L7873
Beat (`WCD_Story_Beats.txt` L1281): Alex visits Olivia in her much smaller home and offers her a path toward rebuilding her life.
- v2 L1552: Olivia — recommended choice: Empathetic. Reason: canon explicitly makes Empathetic a hit in this later vulnerable/choice-focused stretch.
- v2 L1553: Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=+7; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
- v2 L1557: Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
- v2 L1558: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L1559: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Olivia home gate (pass path). Shares section (7840-7882) with 206.

```text
L7840: After spending some time with Amber and Riley, I headed to Olivia’s new place. The house was modest, a stark contrast to the lavish mansion she once lived in. When she opened the door, she looked as if she’d been crying but quickly masked it with her usual sharp attitude.
L7843: “What do you want?” she asked, leaning against the doorframe.
L7846: “Can I come in?” I asked softly.
L7849: She sighed but stepped aside. “Fine. But make it quick.”
L7852: The basement she now called home was small and sparsely furnished. It reminded me of my own setup, though hers lacked any sense of warmth.
L7855: “Nice place,” I said, trying to lighten the mood.
L7858: “Spare me,” she snapped, sitting on the edge of a worn-out couch.
L7861: I sat across from her, leaning forward. “I’ve been brainstorming some ideas for you. Ways you can start fresh, rebuild what you lost.”
L7864: She narrowed her eyes. “And why do you care so much? You don’t owe me anything.”
L7867: “Because I see a good person underneath all the walls you put up,” I said honestly. “You’re not as cold as you want people to believe, Olivia.”
L7870: Her tough exterior cracked for a moment, and she looked away. “You’re wasting your time, Alex.”
L7873: “I don’t think I am,” I said firmly. “But you’ve got to believe in yourself, too. Let me help you.”
```

### Scene 206 - Olivia's home — Olivia accepts the opportunity - L7876-L7882
Beat (`WCD_Story_Beats.txt` L1287): Olivia begins considering Alex's proposal and cautiously allows herself to believe she can start over.
- v2 L1564: Olivia — recommended choice: Empathetic. Reason: canon explicitly makes Empathetic a hit in this later vulnerable/choice-focused stretch.
- v2 L1565: Flavor outcome map (all selectable): Flirt=+4; Sigma=0; Direct=+7; Deflect=-4; Witty=-7; Aggressive=-10; Empathetic=+10
- Note: Follow-on of 205; skipped on a 205 turn-away.

```text
L7876: She was silent for a long time before finally nodding. “Fine. But don’t expect me to be all sunshine and rainbows about it.”
L7879: I chuckled. “Wouldn’t dream of it.”
L7882: As I left her place, I couldn’t help but feel a flicker of hope. One step at a time, I thought to myself.
```

### Scene 207 - Street — Alex walks home - L7888-L7909
Beat (`WCD_Story_Beats.txt` L1293): Alex reflects on how much Olivia has changed since losing her family's wealth.
- Note: Shares section (7888-7924) with 208.

```text
L7888: Days went by as I visited and chatted with each of the 7 ladies. As my visits to Olivia’s place became more frequent, I noticed something shift. What started as brainstorming sessions to rebuild her life turned into her texting me at all hours, asking me to come over—sometimes for no reason at all.
L7891: One evening, she was pacing her small basement space, muttering ideas aloud about launching a budget-friendly fashion line. Her voice carried a nervous energy, but her eyes kept flicking toward me.
L7894: “What do you think, Alex?” she asked, sitting down next to me on the couch, a little too close.
L7897: “It’s a solid idea,” I replied, leaning back slightly to give her space. “But the key will be marketing it as something chic, not just cheap.”
L7900: She sighed, resting her head on her hand. “You always know what to say.”
L7903: There was a beat of silence, and then she smiled, a rare, soft one. “You’re really the only person who believes in me anymore.”
L7906: I didn’t know what to say to that, so I just nodded, hoping my nod was enough.
L7909: Later that night, as I walked home, an idea hit me about how to help Anya. The image of her frustrated, trapped under the thumb of her abusive manager, still lingered in my mind. I couldn’t let that be her only option.
```

### Scene 208 - Anya's apartment — Alex proposes a new plan - L7912-L7924
Beat (`WCD_Story_Beats.txt` L1299): Alex visits Anya and tells her he has an idea for helping her escape Stefan's control.
- v2 L1576: Anya — recommended choice: Direct. Reason: the canon explicitly allows Direct when the subject is Stefan; be clear and supportive rather than calling the band a hobby.
- v2 L1577: Flavor outcome map (all selectable): Flirt=-4; Sigma=-7; Direct=+10; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=0
- v2 L1581: Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
- v2 L1582: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L1583: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Anya repair gate.

```text
L7912: The next morning, I was knocking on her apartment door.
L7915: “What now, Alex?” she asked, her tone sharp but her expression softening when she saw me.
L7918: “I’ve got an idea, but you’ve got to trust me,” I said. “Come with me.”
L7921: She crossed her arms. “Where are we going?”
L7924: “Just trust me,” I repeated.
```

### Scene 209 - Outside Anya's apartment — Leaving together - L7912-L7924
Beat (`WCD_Story_Beats.txt` L1305): Alex and Anya leave the apartment to put his plan into action.
- v2 L1588: Anya — recommended choice: Witty. Reason: meet her free-spirited, creative style without mocking her ambitions.
- v2 L1589: Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+10; Aggressive=-10; Empathetic=+4
- Note: Shares with 208 ("Come with me").

```text
L7912: The next morning, I was knocking on her apartment door.
L7915: “What now, Alex?” she asked, her tone sharp but her expression softening when she saw me.
L7918: “I’ve got an idea, but you’ve got to trust me,” I said. “Come with me.”
L7921: She crossed her arms. “Where are we going?”
L7924: “Just trust me,” I repeated.
```

### Scene 210 - Riley's driveway — Arriving with Anya - L7930-L7939
Beat (`WCD_Story_Beats.txt` L1311): Alex brings Anya to Riley's place.
- v2 L1594: Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
- v2 L1595: Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
- v2 L1596: Anya — recommended choice: Deflect. Reason: keep the tone easy and nonjudgmental.
- v2 L1597: Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+10; Witty=+7; Aggressive=-10; Empathetic=+4
- Note: Shares section (7930-7969) with 211.

```text
L7930: We arrived at Riley’s place, where Amber’s car was already parked outside. I knocked, and Riley answered with a smile.
L7933: “Alex! And...Anya?” she said, a little surprised.
L7936: “Hey, Riley. Can we come in?”
L7939: She stepped aside, and I led Anya into the living room, where Amber was lounging on the couch with her laptop. Amber looked up, clearly mid-keystroke.
```

### Scene 211 - Riley's living room — Music collaboration - L7942-L7969
Beat (`WCD_Story_Beats.txt` L1317): Alex proposes having Anya create original music for Riley's videos.
- v2 L1603: Riley — recommended choice: Witty. Reason: match Riley's playful, performative energy.
- v2 L1604: Flavor outcome map (all selectable): Flirt=+7; Sigma=+4; Direct=0; Deflect=-4; Witty=+10; Aggressive=-10; Empathetic=-7
- v2 L1605: Anya — recommended choice: Witty. Reason: meet her free-spirited, creative style without mocking her ambitions.
- v2 L1606: Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+10; Aggressive=-10; Empathetic=+4
- v2 L1610: Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
- v2 L1611: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L1612: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.

```text
L7942: “What’s this about?” Amber asked, raising an eyebrow.
L7945: I gestured for everyone to sit. “I’ve been thinking,” I began, “Riley, your YouTube channel is growing fast, but it could really stand out if it had unique, original music.”
L7948: Riley nodded slowly. “Okay…”
L7951: “And Anya,” I continued, turning to her, “you’ve got the talent to create that music. Your voice, your style—it’s exactly what Riley’s audience would love. This could give you exposure without relying on...other people.”
L7954: Amber leaned forward. “It’s actually a smart idea. Original music could make Riley’s content feel more authentic and professional.”
L7957: Anya hesitated, looking at Riley. “Would that even work? You think your audience would care about my music?”
L7960: Riley smiled. “Are you kidding? They’d love it. Plus, it’d be a chance for you to show off what you can do on your own terms.”
L7963: Anya’s eyes softened, and for a moment, she looked hopeful. “Alright,” she said finally. “Let’s try it.”
L7966: Amber grinned. “This might actually be fun.”
L7969: I couldn’t help but smile as I watched the three of them chatting, their excitement building. It felt like things were starting to come together.
```

### Scene 212 - Street — Alex walks home - L7975-L7993
Beat (`WCD_Story_Beats.txt` L1323): Alex leaves feeling optimistic that the women are beginning to help one another rather than relying exclusively on him.
- Note: Shares section (7975-7996) with 213.

```text
L7975: Later, as I walked home, Alexa chimed in from my pocket.
L7978: “Well, well. Look at you, Mr. Matchmaker. You should start charging for these consultations.”
L7981: “Not everything has to be about money, Alexa,” I said, rolling my eyes.
L7984: She snickered. “Says the guy who just pitched a business deal.”
L7987: I couldn’t help but laugh. “Okay, fair point. But this isn’t just about business. It’s about helping them find their way.”
L7990: “Sure, hero. Whatever helps you sleep at night.”
L7993: I smiled, shaking my head. Things weren’t perfect, but at least for now, it felt like we were all moving forward. Together.
```

### Scene 213 - Alex's hideout/basement — Gaming and messages - L7996
Beat (`WCD_Story_Beats.txt` L1329): Alex returns home, games, and continues communicating with the women.
- Note: One line.

```text
L7996: I went back to my hideout and got some rest. The next morning, I was texting the ladies while gaming. I was about to order some fast food with the little money I had made from odd jobs. Before I could, Lily’s name buzzed across my phone. I opened the message to read that Lily wanted me to come over in a bit. I didn't know what to expect. I got up and got dressed heading out for Lily's apartment.
```

### Scene 214 - Lily's apartment — Thank-you dinner - L8002-L8059
Beat (`WCD_Story_Beats.txt` L1335): Lily prepares an elaborate dinner for Alex to show how much she appreciates everything he has done for her.
- v2 L1627: Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
- v2 L1628: Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
- v2 L1632: Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
- v2 L1633: Help: +10 affinity with the woman/relationship focus if Alex actively helps with the task, problem, or emotional need shown in this scene.
- v2 L1634: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Lily repair gate.

```text
L8002: The scent of roasted herbs and spices hit me as soon as Lily opened the door. Her apartment, normally a little chaotic, was transformed. Candles flickered on a neatly set dining table, and the aroma of something rich and savory filled the air.
L8005: “Whoa, what’s all this?” I asked, stepping inside.
L8008: Lily beamed, practically bouncing on her heels. “It’s a thank-you dinner! Sit down, Alex, you’re gonna love it.”
L8011: I raised an eyebrow, cautiously taking a seat. “You cooked all this?”
L8014: She nodded enthusiastically. “Yup! Sarah’s been rubbing off on me. She keeps talking about presentation and discipline, and I figured, why not give it a shot?”
L8017: As I sat down, she brought out plate after plate—steak cooked to perfection, creamy mashed potatoes, roasted vegetables, and a salad that looked straight out of a magazine. I couldn’t help but stare.
L8020: “This feels like...five-star dining. You sure you didn’t order this from somewhere?” I teased.
L8023: “Ha-ha, very funny,” she said, swatting my shoulder as she sat across from me. “Go ahead, try it.”
L8026: I took a bite of the steak, and my eyes widened. “Lily, this is amazing.”
L8029: She grinned, clearly pleased with herself. “I know, right? Anyway, I wanted to share some good news with you while we eat.”
L8032: I nodded, cutting into the steak again. “Lay it on me.”
L8035: Lily leaned forward, her eyes sparkling. “Sarah’s been incredible. She says I’m ‘adorable’ and that people naturally warm up to me. She’s even hinted that I could have a real future in politics.”
L8038: I swallowed, surprised. “Wow, Lily, that’s huge. Did she say what kind of role she sees for you?”
L8041: “She thinks I could climb the ranks. Maybe even be a chief advisor someday. Can you imagine that? Me, a political powerhouse?” she said, laughing, though there was a genuine note of excitement in her voice.
L8044: “I can imagine it,” I said with a smile. “You’ve come a long way, Lily. I’m really proud of you.”
L8047: Her cheeks flushed, and she ducked her head. “Stop, you’re gonna make me cry.”
L8050: I chuckled, shaking my head. “Seriously, though, you’ve got this. Just keep being yourself, and people will follow your lead.”
L8053: She looked up at me, her expression soft. “You’re the reason any of this is happening, Alex. If you hadn’t stepped in...I don’t even want to think about where I’d be right now.”
L8056: I reached across the table, squeezing her hand. “You’re the one putting in the work, Lily. I just gave you a little push.”
L8059: Her eyes lingered on mine for a moment before she smiled. “You’re too modest.”
```

### Scene 215 - Lily's bedroom — Overnight stay - L8065-L8074
Beat (`WCD_Story_Beats.txt` L1341): Lily convinces Alex to stay overnight, creating another emotionally complicated moment between them.
- v2 L1640: Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
- v2 L1641: Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
- v2 L1645: Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
- v2 L1646: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.
- Note: Shares section (8065-8101) with 216.

```text
L8065: After dinner, Lily insisted I stay over.
L8068: “C’mon,” she said, pulling me toward her bedroom. “You’ve been running around helping everyone else. Let me take care of you for once.”
L8071: I hesitated, but the look in her eyes made it impossible to say no.
L8074: As I lay there that night, I realized how far we’d all come. But there was still so much left to do.
```

### Scene 216 - Lily's bedroom — Morning - L8077-L8101
Beat (`WCD_Story_Beats.txt` L1347): Alex wakes after spending the night there and Lily leaves for work.
- v2 L1652: Lily — recommended choice: Empathetic. Reason: the canon says Empathetic is required after scene 136; validate her feelings while preserving her agency.
- v2 L1653: Flavor outcome map (all selectable): Flirt=0; Sigma=-7; Direct=-4; Deflect=+7; Witty=+4; Aggressive=-10; Empathetic=+10
- v2 L1657: Stay: +5 affinity with the woman/relationship focus if Alex chooses to remain present and spend the scene time.
- v2 L1658: Leave: −15 affinity with the woman/relationship focus. Dismissing/skipping the pop-up makes no change; choosing Leave applies the penalty.

```text
L8077: I woke up to a warm sensation, groggy and confused. My eyes fluttered open, and before I could process what was happening, Lily’s mischievous grin came into view as she shifted to meet my gaze.
L8080: “Good morning,” she said softly, her voice muffled against me.
L8083: “L-Lily,” I stammered, my voice catching as waves of pleasure coursed through me. I was too stunned to move, my breath hitching as my body reacted to every touch.
L8086: She smirked, her eyes gleaming with a playful light. “Relax, Alex. Just let me make your morning unforgettable.”
L8089: And unforgettable it was.
L8092: When she was done, Lily climbed off the bed, stretching like a cat. “Hehehe, sorry if I startled you. I couldn't help it, you're just so sweet. Was I any good?”
L8095: I could only nod, my face flushed, my mind racing to catch up.
L8098: “I’m going to brush my teeth,” she said nervously, grabbing a toothbrush and walking into the bathroom. A few minutes later, she returned, dressed in her work clothes and radiating happiness.
L8101: As she leaned down to kiss me on the cheek, she whispered, “Have a good day, Alex. I know I will.” Then she was out the door, leaving me stunned and flustered, my heart pounding.
```

## Part 5 - Prose passages in L3425-L8101 that no numbered scene heading claims

These passages sit between numbered scenes in the manuscript. They are quoted so Muse does not lose them or attach them to the wrong scene. Do not give them a scene number without a ruling.

### L3773-L3788 - Between 90 and 91: evening calls from Sarah (primaries) and Jess (Olympic tryouts), plus Alexa.

```text
L3773: Later that evening, I got calls from Sarah and Jess, both carrying heavy news.
L3776: "The primaries are wrapping up. Voting starts in a few days. Everything we’ve worked for is on the line."
L3779: "Olympic tryouts are in a few days, Alex. I’m going to need all the support I can get."
L3782: The weight of their words sank in. It felt like everyone was counting on me, and I wasn’t sure how much more I could give.
L3785: "You can’t do it all, Alex."
L3788: "I have to try.”
```

### L3794-L3797 - Between 90 and 91: summary of the past few days with Lily, "And then, the big day arrived."

```text
L3794: The past few days with Lily had been a comforting blur of movies, awkward laughs, and her constant need for reassurance. While her clumsy antics were as present as ever, there was something deeper underneath—something unspoken. I didn’t press her too hard, but I made it a point to be there.
L3797: And then, the big day arrived.
```

### L5282-L5297 - Between 138 and 139: Lily cleaning Alex's basement.

```text
L5282: I leaned against the doorway, watching as Lily hummed a soft tune while cleaning my cluttered basement. Despite its dim lighting and mismatched furniture, Lily treated the space as if it were her new sanctuary. Her enthusiasm for tidying up the old boxes, mismatched chairs, and stray laundry was almost infectious.
L5285: “Alex, this place has potential! A little bit of light, maybe a rug... oh! And some throw pillows, and it could be so cozy.”
L5288: I chuckled, rubbing the back of my neck.
L5291: “Don’t forget the dehumidifier. It’s basically a swamp down here.”
L5294: “I’ve lived in worse, thank you. And besides, I get to be close to you, so it’s perfect.”
L5297: Her smile was warm and genuine, and for a moment, I forgot all the chaos swirling in my life.
```

### L5303-L5321 - Between 138 and 139: Amber calls to say she will tell the investor no.

```text
L5303: Later that afternoon, I stepped out to take a call from Amber. Her voice, usually sharp and confident, wavered.
L5306: “Alex... I’ve been thinking about everything—about us, the investors, the deal. I’ve decided I’m going to tell him no.”
L5309: My breath caught.
L5312: “Really? Are you sure?”
L5315: “I am. You’ve supported me so much, and I don’t want to risk your livelihood. It’s not worth losing you or the integrity of my brand.”
L5318: I smiled to myself, relieved.
L5321: “That’s the right call, Amber. I’m proud of you.”
```

### L5327-L5348 - Between 138 and 139: a video shows Amber's investor selling knockoffs; Amber is devastated.

```text
L5327: But a week later, I found myself staring at my computer screen in shock. A video had surfaced online one of Amber’s major investors selling knockoffs of her eco-friendly lingerie designs. The fabric was cheap, and the craftsmanship sloppy, but the designs were unmistakably hers.
L5330: I immediately forwarded the link to Amber and drove over to her apartment. I found her sitting on the floor, surrounded by swatches of fabric and sketches. Her normally pristine living room was in disarray, and she looked up at me with red, puffy eyes.
L5333: “It’s over, Alex. He stole everything. Months of work... gone.”
L5336: She buried her face in her hands, sobbing. I crouched beside her, placing a comforting hand on her shoulder.
L5339: “We’ll figure this out, Amber. He may have stolen the designs, but he doesn’t have you. Your vision, your talent that’s what made this special.”
L5342: Amber looked up at me, her face streaked with tears.
L5345: “You’re the only one I can count on, Alex. The only one who’s ever been there for me.”
L5348: Her words stirred something in me, but they also felt heavy, like there was more she wasn’t saying.
```

### L5354-L5411 - Between 138 and 139: Alex finds Amber's business plan that phases out outside help; confrontation.

```text
L5354: As Amber calmed down, I began cleaning up the scattered sketches. That’s when I found it a draft of her business plan tucked under the coffee table. My stomach sank as I read it.
L5357: The post-launch strategy clearly stated her intent to phase out any external “help” to consolidate control. My name wasn’t mentioned once.
L5360: “Amber... were you planning to cut me out?”
L5363: Her face paled as she realized what I’d seen.
L5366: “Alex, it’s not what it looks like! I was—”
L5369: “So what was this? Were you just using me until you didn’t need me anymore?”
L5372: She reached for me, desperation in her eyes.
L5375: “No! I swear, Alex, I care about you! I just... I didn’t think you’d want to be tied to this forever.”
L5378: I took a step back, my mind reeling. Was her reliance on me ever genuine, or had I just been a stepping stone in her climb to success?
L5381: Amber's desperate gaze followed me as I paced her living room, clutching the business plan in one hand. The silence between us was deafening, broken only by the muffled sounds of traffic outside.
L5384: “Amber, I’ve been there for you through everything. I believed in your vision. And this…” I waved the paper “…this feels like a betrayal.”
L5387: “Alex, I didn’t mean for it to look like that. I was trying to protect myself in case things went wrong. I wasn’t going to abandon you. I promise!”
L5390: “Then why wasn’t I part of the plan? Why didn’t you tell me about any of this before?”
L5393: She hesitated, her voice faltering.
L5396: “Because I didn’t want you to feel obligated to stay. You’re already juggling so much with the girls. I thought I was doing the right thing giving you an out if you needed it.”
L5399: I let out a frustrated sigh, running a hand through my hair.
L5402: “Amber, you don’t get to make that choice for me. I would’ve stood by you, no matter what. But now… I don’t even know if I can trust you.”
L5405: Amber’s eyes welled up, and she grabbed my hand, holding it tightly.
L5408: “Please, Alex. Don’t give up on me. I’m sorry. I’ll fix this, I swear. Just… don’t walk away.”
L5411: My resolve softened slightly, but my trust had been shaken.
```

### L6131 - Opening line of the section that holds 158-159: mentions Lily settling back in, Amber's house brainstorm (156) and Riley's filming prep (157).

```text
L6131: The next morning, after checking in on Lily, who seemed to be settling back into her own place well, I stopped by Amber’s house to brainstorm more ideas for her new brand. Then, I swung by Riley’s to help her with some filming prep.
```

### L7499-L7576 - Between 202 and 203 in prose order: Lily shoplifting, Alex pays, takes her to Sarah's office for a secretary job. No numbered scene heading matches this passage.

```text
L7499: I was only a block away from Lily’s place when I noticed her inside a nearby store. At first, I thought she was just browsing, but something about her movements caught my eye—furtive, rushed, like she didn’t want to be seen.
L7502: “Lily, what are you doing?” I muttered to myself, watching her stuff small items into her oversized bag. My stomach dropped.
L7505: As she headed for the exit, I followed. She pushed through the doors, and the alarm blared. The cashier shouted after her, but I quickly stepped in, pulling out my wallet.
L7508: “Here,” I said, shoving cash across the counter. “For whatever she took.”
L7511: The cashier gave me a suspicious look but accepted the money. Outside, I caught up to Lily, grabbing her arm as she walked briskly down the street.
L7514: “Lily,” I said, my voice low but firm.
L7517: She froze, her eyes wide like a deer caught in headlights. “Alex? What... what are you doing here?”
L7520: “I should be asking you that,” I replied. “What the hell was that back there?”
L7523: She pulled her arm away and crossed her arms defensively. “I don’t know what you’re talking about.”
L7526: “Don’t lie to me, Lily. I saw you. I paid for the stuff, but we need to talk.”
L7529: Her face flushed, and she looked away. “I didn’t ask you to do that. I had it under control.”
L7532: “Control? You just shoplifted, Lily!”
L7535: She bit her lip, her voice cracking. “I’m sorry, okay? I just... I lost my job again, Alex. The bills are piling up, and I didn’t know what else to do.”
L7538: “Why didn’t you tell me?” I asked, trying to keep my frustration in check.
L7541: “Because I didn’t want you to think I’m a screw-up!” she snapped. Tears welled in her eyes. “You don’t get it. I keep messing everything up. I lose every job I get, and now I can’t even get groceries without screwing that up too.”
L7544: I took a deep breath, placing a hand on her shoulder. “Lily, you don’t have to do this alone. But lying and stealing isn’t the answer.”
L7547: She shook her head, tears streaming down her cheeks. “I don’t know what else to do, Alex. I feel like I’m sinking, and no one’s throwing me a lifeline.”
L7550: I thought for a moment before an idea struck me. “Actually, I think I know someone who can help.”
L7553: Her brow furrowed. “Who?”
L7556: “Come with me,” I said, gently pulling her along.
L7559: We arrived at Sarah’s office a short while later. Sarah looked up from her desk, surprised to see me.
L7564: “Alex, what’s going on?” she asked.
L7567: “I need a favor,” I said, glancing at Lily. “She needs a fresh start, and I think she’d be a great fit as your secretary. She just needs someone to give her a chance.”
L7570: Sarah studied Lily for a moment before nodding. “Alright. Let’s see what we can do.”
L7573: As I left, Lily hugged me tightly. “Thank you, Alex.”
L7576: “Don’t thank me yet,” I said, smiling.
```

### L7621 - Closing line of the 203 passage: Alex leaves Riley's for Anya's.

```text
L7621: “Alex!” she called after me, but I was out the door and on my way to Anya’s.
```

### L7627-L7732 - Between 203 and 204 in prose order: Alex finds Stefan abusing Anya, records it, fights him, and talks with Anya. No numbered scene heading in Act VIII matches this passage.

```text
L7627: When I reached Anya’s apartment, my stomach churned. The lights were on, and her music blared through the thin walls. I knocked a few times, but no one answered. The door was slightly ajar, so I pushed it open cautiously.
L7630: Inside, I could hear shouting—the manager's voice, sharp and venomous, echoing down the hall.
L7633: “Do you think you’re a star now? Huh? You’re nothing without me! Nothing!” Stefan barked.
L7636: I crept closer, pulling out my phone. Peeking around the corner, I saw him standing over Anya, his hand slick with Vaseline as he waved it in her face.
L7639: “You’re gonna get ready to do whatever is needed, no complaints, no fussing! You hear me?” he shouted, his voice dripping with malice.
L7642: Anya was seated on the couch, her head bowed as she flinched at every word.
L7645: My blood boiled, but I knew I needed proof. I hit record on my phone, capturing his tirade and the slap that followed—hard enough to make Anya cry out, though no mark would be left.
L7648: “That’s it,” I muttered under my breath. I couldn’t stand there any longer.
L7651: “Hey!” I shouted, stepping into the room.
L7654: The manager turned, his eyes narrowing. “Who the hell do you think you are?”
L7657: “Her friend,” I said, pocketing my phone. “And I’m not gonna stand by while you do this to her.”
L7660: He sneered. “This has nothing to do with you, kid. Walk away.”
L7663: “Not happening,” I said, stepping closer.
L7666: The man dropped the Vaseline, stepping forward with a menacing grin. “You don’t want this.”
L7669: The fight that followed wasn’t a fight at all. He was bigger, stronger, and more experienced. He dodged my punches easily, landing a few of his own. The last one sent me sprawling to the floor.
L7672: He leaned over me, his voice low and dangerous. “Stay out of my business.”
L7675: “Not a chance,” I spat, pulling out my phone and holding it up. “I’ve got it all on video.”
L7678: His smile faltered, but only for a second. “So what? You think anyone’s gonna believe you over me? Her word means nothing without me.”
L7681: He glared at Anya, daring her to disagree. She looked between us, her eyes wide and filled with fear.
L7684: “Anya,” I said, my voice soft despite the pain. “You don’t have to stay with him. There’s another way. I promise you, we’ll figure it out together.”
L7687: She stood, her hands shaking. “Alex, you don’t get it. If I leave him, I lose everything. My career, my connections—everything I’ve worked for.”
L7690: “None of that’s worth what he’s doing to you,” I said, my voice breaking.
L7693: The manager scoffed, grabbing his coat. “Make your choice, sweetheart. Him or your career.”
L7696: He stormed out, slamming the door behind him.
L7699: Anya turned on me, her face twisted with anger and tears. “Why did you do that, Alex? Why did you have to ruin everything?”
L7702: “I was trying to help you!” I shouted back.
L7705: “I didn’t ask for your help!” she snapped.
L7708: “You don’t have to ask,” I said, my voice softening. “I care about you, Anya. I can’t just stand by and watch him hurt you.”
L7711: Her shoulders slumped, and she sank back onto the couch. “You don’t understand what it’s like. The pressure, the expectations… I don’t know if I can walk away.”
L7714: I sat beside her, wincing at the pain in my ribs. “You don’t have to decide right now. Just… think about it. You’re stronger than you think, Anya. You don’t need him to shine.”
L7717: She looked at me, her eyes brimming with tears. “What if I fail?”
L7720: “Then we’ll figure it out together,” I said, taking her hand. “But you can’t let him control you anymore.”
L7723: For a moment, she didn’t say anything. Then, she nodded, her grip on my hand tightening.
L7726: “Okay,” she whispered. “But I’m scared, Alex.”
L7729: “I know,” I said, squeezing her hand. “But you’re not alone.”
L7732: We sat there in silence, the weight of the moment settling over us. Whatever came next, I knew it wouldn’t be easy, but at least she wasn’t facing it alone.
```

### L7738-L7765 - Morning after at Anya's; Alex calls Amber about the Riley talk (leads into 204).

```text
L7738: I woke up to Alexa’s voice in my pocket. “Well, well, well. Good morning, Sleeping Beauty. Did you enjoy playing hero last night?”
L7741: “Not now, Alexa,” I muttered, rubbing my eyes. Anya was still asleep next to me, curled up in a blanket on the couch. The faint morning sunlight seeped through the blinds, giving the room a soft glow.
L7744: Alexa snickered. “Oh, I’m sorry. Should I start calling you Captain Save-a-Star?”
L7747: I groaned, standing up carefully to avoid waking Anya. “I’ll take that as a yes.”
L7750: Making my way to the kitchen, I pulled out my phone and dialed Amber. She picked up after a couple of rings.
L7753: “What’s up, Alex?” she said, her tone brisk as always.
L7756: “I’ve got an idea, and it involves you and Riley sitting down for a talk,” I said, keeping my voice low.
L7759: “Me and Riley? That’s random,” Amber replied, a mix of curiosity and hesitation in her voice.
L7762: “Trust me. It’s something that’ll help both of you. Can you come pick me up?”
L7765: She sighed. “Fine. I’ll be there in 20 minutes.”
```
