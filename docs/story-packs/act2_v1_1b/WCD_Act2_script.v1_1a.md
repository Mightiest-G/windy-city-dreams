# WCD Act II script v1.1a (scenes 38–77) — DRAFT, REVIEW ONLY

Not sent to Bug Triage. Not authorized for implementation or publication. Built from the local `/workspace/repos/WindyCityDreams/docs` snapshot (hashes in the JSON `sources_sha256`). No official source files were changed. This is a new v1.1a package; the v1 and v1.1 files in `../act2_v1/` and `../act2_v1_1/` were left untouched.

Applies Game Master QC of Act II v1.1 (Nov 29, 2026): remaining items 1–4 and rulings R1–R6, on top of the v1.1 fixes. **Erratum (ruling (e), same kind as Act I S31):** true-path §3 cites “real talent… worth the risk” for scene 53; those words are in scene 52 (prose L2239, L2260). Scene 53’s canon option remains the Empathetic answer at L2305. The five true-path wheels are kept.

Scoring is **raw v2**. Pop-ups use the Oct 12, 2026 face values; scene 65 is one pop-up choice (canon Help +10) plus Riley’s canon-pick bonus +1.5. The Nov 15, 2026 decision (no per-woman multiplier unless necessary) is applied. Canon picks follow true-path §3. Home gates for scenes 52 and 65 reuse later_gates v4.3 turn-away text. Turn-away (user, Nov 22, 2026): below the gate she turns Alex away, that phase is skipped as if it happened, and the story continues. The route is not shut.

Coverage: **40 scenes**, **9** scored wheels (63 options), **31** no-wheel scenes, pop-ups on [48, 50, 52, 53, 57, 65], no-show dates [52, 53, 65], chocolate in 66, home gates at 52 (Anya) and 65 (Riley), live nodes 38/42/52.

## Scene 38 — Dream World crossroads — Entering the dream
- Status: EXISTS_IN_LOCAL_BUILD (verify content vs canon) (node `alexa_intro`)
- Mandatory: True; attend flag: None; prose L1537–L1588; v2 L331
- Beat: Alex awakens at the strange crossroads, where a talking stone named Alexa introduces herself as his guide, and learns that the Dream Factory is his next destination.
- **Alex (narration)** (PROSE L1537; `LOC_S038_ALEX_LINE_01`): I wasn’t sure when I’d fallen asleep, but when I opened my eyes, I wasn’t in my room anymore. I was standing at a crossroads, surrounded by nothing but mist and distant shapes that felt... off. The ground beneath me was a rough, cracked surface, stretching in four directions: up, down, left, and right. Each path led to something different. It felt unreal, like I was caught between dreams and nightmares.
- **Alex (narration)** (PROSE L1540; `LOC_S038_ALEX_LINE_02`): In my right hand, I clutched something cold and hard. I looked down to see a strange stone, glowing faintly in the dim light. Suddenly, the stone spoke, its voice sharp and biting.
- **Alexa** (PROSE L1543; `LOC_S038_ALEXA_LINE_03`): Well, look who finally decided to show up. Took you long enough, Alex
- **Alex (narration)** (PROSE L1546; `LOC_S038_ALEX_LINE_04`): I almost dropped it out of shock.
- **Alex** (PROSE L1549; `LOC_S038_ALEX_LINE_05`): What the—? Who are you? What’s going on?
- **Alexa** (PROSE L1552; `LOC_S038_ALEXA_LINE_06`): Oh great, you’re one of those. Can’t figure out you’re in a dream, huh? I’m Alexa, genius. Your guide. Or rather, your only hope of getting out of this mess. And don’t ask dumb questions—there’s no time for that.
- **Alex (narration)** (PROSE L1555; `LOC_S038_ALEX_LINE_07`): I blinked, still trying to process the fact that a rock was talking to me—and insulting me.
- **Alex** (PROSE L1558; `LOC_S038_ALEX_LINE_08`): Alright, fine. If you’re so smart, where are we?
- **Alexa** (PROSE L1561; `LOC_S038_ALEXA_LINE_09`): This? This is the Crossroads of your mind. Everything you’ve ever been, everything you could be, and everything you’re afraid of is somewhere here. And you—you’re stuck, pal. But lucky for you, I know how to get out.
- **Alex (narration)** (PROSE L1564; `LOC_S038_ALEX_LINE_10`): I looked at the four paths. Each one stretched into the unknown. There was an uneasy feeling in the air, like whatever I chose would have consequences I wasn’t ready for.
- **Alex** (PROSE L1567; `LOC_S038_ALEX_LINE_11`): So, which way do I go?
- **Alexa** (PROSE L1570; `LOC_S038_ALEXA_LINE_12`): Glad you asked. You’re heading to the Dream Factory.
- **Alex (narration)** (PROSE L1573; `LOC_S038_ALEX_LINE_13`): She pointed to the path to the right. The ground leading that way shimmered faintly, like it was made of glass, but the edges were dark and ominous, as if the dreams there could easily turn on you.
- **Alex** (PROSE L1576; `LOC_S038_ALEX_LINE_14`): The Dream Factory? What’s in there?
- **Alexa** (PROSE L1579; `LOC_S038_ALEXA_LINE_15`): Your ticket back to reality. But it’s not exactly a friendly place. You’re gonna have to go deep. Really deep. Past the fluffy clouds and rainbows, to the gritty core where your real dreams live—and they’re not as nice as you might think.
- **Alex (narration)** (PROSE L1582; `LOC_S038_ALEX_LINE_16`): I took a step forward, feeling a chill run down my spine. If this was a dream, it sure didn’t feel like one. The further I walked, the more distorted everything became. The air around me twisted and shimmered, flickering between surreal colors.
- **Alex** (PROSE L1585; `LOC_S038_ALEX_LINE_17`): You’re telling me the things in there aren’t going to try and kill me, right?
- **Alexa** (PROSE L1588; `LOC_S038_ALEXA_LINE_18`): Oh, they might try. But hey, no one said waking up would be easy. You’ll have to face your messed-up fantasies and twisted desires. It’s not a game, Alex.
- Note: Live node alexa_intro (GROK_SCENES) is Grok-authored and mixes the guide intro with combat tutorial language (moth, willpower, speed). This script uses the prose introduction only.
- Next (proposed): 39. Hooks: existing GROK_SCENES node alexa_intro.

## Scene 39 — Path toward the Dream Factory — Approaching the structure
- Status: MISSING_DRAFT
- Mandatory: True; attend flag: None; prose L1591–L1621; v2 L336
- Beat: Alex follows Alexa toward the surreal factory. The closer he gets, the more oppressive the environment becomes.
- **Alex (narration)** (PROSE L1591; `LOC_S039_ALEX_LINE_01`): I gritted my teeth and stepped onto the path toward the Dream Factory. The mist parted, revealing a massive, industrial building in the distance. It was huge, towering over the landscape, with strange shapes moving in and out of it. The structure looked like a cross between a factory and a dream world, with spinning gears and drifting clouds. But the closer I got, the more those clouds seemed to darken, turning into something much more sinister.
- **Alex (narration)** (PROSE L1594; `LOC_S039_ALEX_LINE_02`): As I walked, the stone in my hand pulsed with a dim light.
- **Alexa** (PROSE L1597; `LOC_S039_ALEXA_LINE_03`): Alright, listen up. The Dream Factory ain’t a place for sightseeing. You’ll need to go to the heart of it, where your deepest dreams are stored. But let me warn you, not all dreams are friendly. Some of your dreams, Alex, they want to keep you here. They’ll trap you if you’re not careful.
- **Alex** (PROSE L1600; `LOC_S039_ALEX_LINE_04`): Great. Sounds like a fun time.
- **Alexa** (PROSE L1603; `LOC_S039_ALEXA_LINE_05`): Quit whining. The only way out is through. You’ve got to face whatever’s in there if you ever want to wake up.
- **Alex (narration)** (PROSE L1606; `LOC_S039_ALEX_LINE_06`): I took a deep breath, trying to shake off the growing dread. As we got closer to the entrance, the temperature dropped. It felt less like a dream and more like a nightmare. The shadows along the walls moved on their own, twisting and bending into shapes I didn’t want to focus on.
- **Alex** (PROSE L1609; `LOC_S039_ALEX_LINE_07`): What’s inside this place, exactly?
- **Alexa** (PROSE L1612; `LOC_S039_ALEXA_LINE_08`): All the things you’ve dreamed of—good and bad. Everything you’ve ever wanted, feared, or imagined. But like I said, not all of them are nice. Some want to stay dreams, and they won’t take kindly to you trying to leave.
- **Alex (narration)** (PROSE L1615; `LOC_S039_ALEX_LINE_09`): The factory loomed before me, a mix of mechanical sounds and soft whispers in the distance. I felt a pull, like something inside was calling me closer. The doors slid open with a creak, revealing a dark, twisting hallway.
- **Alex** (PROSE L1618; `LOC_S039_ALEX_LINE_10`): I’m really not feeling good about this.
- **Alexa** (PROSE L1621; `LOC_S039_ALEXA_LINE_11`): Too late for second thoughts, Alex. You’re in this now. Time to face what’s in there.
- Next (proposed): 40. Hooks: none.

## Scene 40 — Dream Factory entrance — Entering the factory
- Status: MISSING_DRAFT
- Mandatory: True; attend flag: None; prose L1624–L1630; v2 L341
- Beat: The factory doors open and Alex steps inside. He realizes that the dream environment is designed to force him to confront parts of himself.
- **Alex (narration)** (PROSE L1624; `LOC_S040_ALEX_LINE_01`): I took another step inside, the door closing behind me with a loud thud. The air inside the Dream Factory was thick, almost suffocating. Every step felt heavier than the last, as if the dreams within were weighing me down.
- **Alexa** (PROSE L1627; `LOC_S040_ALEXA_LINE_02`): Keep moving, and don’t look back. Trust me, you don’t want to see what’s behind you.
- **Alex (narration)** (PROSE L1630; `LOC_S040_ALEX_LINE_03`): I swallowed hard and walked deeper into the factory, knowing that whatever lay ahead was going to test me in ways I wasn’t ready for.
- Next (proposed): 41. Hooks: none.

## Scene 41 — Dream Factory hallway — The machinery
- Status: MISSING_DRAFT
- Mandatory: True; attend flag: None; prose L1636–L1645; v2 L346
- Beat: Alex travels through the dark industrial hallway while Alexa warns him that the first checkpoint is approaching.
- **Alex (narration)** (PROSE L1636; `LOC_S041_ALEX_LINE_01`): As I moved deeper into the Dream Factory, the air felt heavier, thick with an almost electric tension. The hallway twisted and turned, and the dim light flickered like it was alive. The sound of machinery whirring in the distance echoed faintly, but I couldn’t tell where it was coming from. I felt like I was being watched.
- **Alexa** (PROSE L1639; `LOC_S041_ALEXA_LINE_02`): Don’t stop now. You’re getting close to the first checkpoint
- **Alex** (PROSE L1642; `LOC_S041_ALEX_LINE_03`): What checkpoint? This place doesn’t even make sense.
- **Alexa** (PROSE L1645; `LOC_S041_ALEXA_LINE_04`): Sense? Please. This is your mind, Alex. Sense went out the window ages ago.
- Next (proposed): 42. Hooks: none.

## Scene 42 — Mirror chamber — The many versions of Alex
- Status: EXISTS_IN_LOCAL_BUILD (verify content vs canon) (node `mirror_gate`)
- Mandatory: True; attend flag: None; prose L1648–L1753; v2 L351
- Beat: Alex enters a massive circular chamber filled with distorted mirrors. Different versions of himself emerge and attack his confidence by reminding him of his failures.
- **Alex (narration)** (PROSE L1648; `LOC_S042_ALEX_LINE_01`): I turned a corner, and suddenly, the hallway opened into a massive room. It was circular, with high, vaulted ceilings and walls that looked like cracked mirrors. The reflections twisted and distorted, and as I stepped closer, I realized they weren’t reflections at all.
- **Alex (narration)** (PROSE L1651; `LOC_S042_ALEX_LINE_02`): They were... me. Or versions of me.
- **Alex (narration)** (PROSE L1654; `LOC_S042_ALEX_LINE_03`): The first one stepped out of the mirror directly across from me. He had the same face, but his expression was blank, his shoulders slouched.
- **Mirror Alex** (PROSE L1657; `LOC_S042_MIRRORALEX_LINE_04`): Why are you even trying to leave? You’ve got it good here. No expectations, no responsibilities. Just stay, man. Sleep forever.
- **Alex (narration)** (PROSE L1660; `LOC_S042_ALEX_LINE_05`): Before I could respond, another version stepped out from a different mirror. His eyes darted nervously, and he kept glancing over his shoulder like something was about to jump out at him.
- **Mirror Alex** (PROSE L1663; `LOC_S042_MIRRORALEX_LINE_06`): Yeah, why risk going back? What’s out there for you? Rejection? Failure? You’re safer here.
- **Alex (narration)** (PROSE L1666; `LOC_S042_ALEX_LINE_07`): I took a step back, my heart pounding.
- **Alex** (PROSE L1669; `LOC_S042_ALEX_LINE_08`): What is this?!
- **Alexa** (PROSE L1672; `LOC_S042_ALEXA_LINE_09`): Ah, the fun part. Say hello to the peanut gallery. These are the bits of you that hold you back.
- **Alex (narration)** (PROSE L1675; `LOC_S042_ALEX_LINE_10`): More of them appeared, each stepping out of the mirrors with unsettling familiarity.
- **Mirror Alex** (PROSE L1678; `LOC_S042_MIRRORALEX_LINE_11`): You don’t even know what you want, do you? You keep running around, doing whatever other people ask, hoping it’ll magically give you purpose. Pathetic.
- **Mirror Alex** (PROSE L1681; `LOC_S042_MIRRORALEX_LINE_12`): And when you finally get tired of it, what do you do? You blow up. You push people away. That’s all you’re good at.
- **Mirror Alex** (PROSE L1684; `LOC_S042_MIRRORALEX_LINE_13`): Let’s face it, you don’t have any original ideas. You’re just coasting, borrowing from everyone else. You think you’re special? Think again.
- **Alex (narration)** (PROSE L1687; `LOC_S042_ALEX_LINE_14`): They surrounded me now, circling like vultures. Each one had something to say, and none of it was good.
- **Mirror Alex** (PROSE L1690; `LOC_S042_MIRRORALEX_LINE_15`): You’re not even worth arguing about. You’re a loser. Always have been, always will be.
- **Alex** (PROSE L1693; `LOC_S042_ALEX_LINE_16`): Shut up! All of you!
- **Alex (narration)** (PROSE L1696; `LOC_S042_ALEX_LINE_17`): But they didn’t stop.
- **Mirror Alex** (PROSE L1699; `LOC_S042_MIRRORALEX_LINE_18`): And what makes you think you deserve to leave, huh? You haven’t done anything to earn it. Maybe the Dream Factory is where you belong.
- **Alex (narration)** (PROSE L1702; `LOC_S042_ALEX_LINE_19`): I turned in circles, trying to block out their voices.
- **Alex** (PROSE L1705; `LOC_S042_ALEX_LINE_20`): I’m not like you! I’m... I’m trying to change!
- **Alex (narration)** (PROSE L1708; `LOC_S042_ALEX_LINE_21`): Then, a new voice spoke, calm but cold.
- **Real Alex** (PROSE L1711; `LOC_S042_REALALEX_LINE_22`): Trying to change? You don’t even know who you are.
- **Alex (narration)** (PROSE L1714; `LOC_S042_ALEX_LINE_23`): I froze. Another version of me stepped forward, this one different from the others. His presence was commanding, and he looked at me with a smirk that sent a chill down my spine.
- **Real Alex** (PROSE L1717; `LOC_S042_REALALEX_LINE_24`): I’m the real Alex. You? You’re just a projection. A dream. I’m the one who’s been stuck here, living with the consequences of your decisions.
- **Alex** (PROSE L1720; `LOC_S042_ALEX_LINE_25`): That’s not true.
- **Real Alex** (PROSE L1723; `LOC_S042_REALALEX_LINE_26`): Isn’t it? Think about it. How do you even know you’re the one dreaming? Maybe you’re the dream, trying to escape back into a reality that isn’t even yours.
- **Alex (narration)** (PROSE L1726; `LOC_S042_ALEX_LINE_27`): His words hit me like a punch to the gut. What if he was right? How could I even be sure this wasn’t his world, and I was just an imposter?
- **Alexa** (PROSE L1729; `LOC_S042_ALEXA_LINE_28`): Don’t listen to him. He’s just another part of your mind trying to mess with you
- **Real Alex** (PROSE L1732; `LOC_S042_REALALEX_LINE_29`): Oh, come on. Even your stupid rock knows you’re not the real deal. Look at you—fumbling through life, letting everyone else dictate what you do. You don’t belong out there. Stay here where it’s safe. You don’t have to deal with failure here. Or rejection. Or anything.
- **Alex (narration)** (PROSE L1735; `LOC_S042_ALEX_LINE_30`): I clenched my fists, my mind racing. The room felt like it was closing in on me.
- **Alex** (PROSE L1738; `LOC_S042_ALEX_LINE_31`): I don’t care if I’m the dream or the dreamer. I’m not staying here. I’m done letting fear hold me back.
- **Alex (narration)** (PROSE L1741; `LOC_S042_ALEX_LINE_32`): The versions of me laughed, their voices overlapping in a haunting cacophony.
- **Real Alex** (PROSE L1744; `LOC_S042_REALALEX_LINE_33`): We’ll see about that. If you want to leave, you’ll have to prove you’re stronger than all of us. But let’s be honest—you’re not.
- **Alex (narration)** (PROSE L1747; `LOC_S042_ALEX_LINE_34`): The mirrors began to crack, and the versions of me started to merge into one. The Real Alex stepped forward, his smirk fading into a look of pure malice.
- **Alexa** (PROSE L1750; `LOC_S042_ALEXA_LINE_35`): Well, this just got interesting. Good luck, champ. You’re gonna need it
- **Alex (narration)** (PROSE L1753; `LOC_S042_ALEX_LINE_36`): And then he lunged at me.
- **Combat hook**: combat `mirror`. Chamber lines play, then the F4 Mirror Self boss fight (three Mirror Selves; the versions merge at prose L1747). Keep live mirror_gate → combat id 'mirror' → mirror_dead at 42. Do not move mirror_dead to 43 (it gates the Memory Palace opening, Mom line, and objectives).
- Note: Chamber lines, then the F4 Mirror Self fight (three Mirror Selves). Keep live combat id 'mirror' and mirror_dead at 42 (GM ruling (a), Nov 29, 2026).
- Next (proposed): 43. Hooks: combat:mirror; existing GROK_SCENES node mirror_gate.

## Scene 43 — Mirror chamber — Fight with the "Real Alex"
- Status: MISSING_DRAFT
- Mandatory: True; attend flag: None; prose L1759–L1852; v2 L356
- Beat: The most threatening version of Alex attacks him physically while also weaponizing his insecurities. Alex eventually rejects the idea that this darker version defines who he is.
- **Alex (narration)** (PROSE L1759; `LOC_S043_ALEX_LINE_01`): The Real Alex closed in, and I barely had time to duck before he swung at me. His fist grazed my shoulder, sending a shockwave through my body that left me staggering. This wasn’t just some psychological battle—this guy had weight, power.
- **Alexa** (PROSE L1762; `LOC_S043_ALEXA_LINE_02`): Uh, yeah, heads up: this version of you fights dirty. Good luck with that!
- **Alex** (PROSE L1765; `LOC_S043_ALEX_LINE_03`): You’re supposed to help me, not narrate!
- **Alex (narration)** (PROSE L1768; `LOC_S043_ALEX_LINE_04`): I rolled to the side as he came at me again, his movements sharp and calculated. It was like he knew every move I was going to make before I made it.
- **Real Alex** (PROSE L1771; `LOC_S043_REALALEX_LINE_05`): You really think you can beat me? I am you. I know all your weaknesses, all your doubts. Face it—you’re nothing without me.
- **Alex (narration)** (PROSE L1774; `LOC_S043_ALEX_LINE_06`): His voice was venomous, each word cutting deeper than the last. He lunged again, but this time, I held my ground. I ducked under his punch and shoved him back with all my strength.
- **Alex** (PROSE L1777; `LOC_S043_ALEX_LINE_07`): You don’t define me! I’m not staying here, no matter what you say!
- **Real Alex** (PROSE L1780; `LOC_S043_REALALEX_LINE_08`): Bold words for someone who’s never followed through on anything. Remember every job that sent you home after a week? Or how you wanted to quit halfway up Jess’s hill? Even Olivia knows. You’re drifting. You’re nothing but a coward.
- **Alex (narration)** (PROSE L1783; `LOC_S043_ALEX_LINE_09`): I froze, his words hitting me harder than his fists ever could.
- **Alexa** (PROSE L1786; `LOC_S043_ALEXA_LINE_10`): Hey, focus! He’s trying to mess with your head—don’t let him!
- **Alex** (PROSE L1789; `LOC_S043_ALEX_LINE_11`): Easier said than done!
- **Alex (narration)** (PROSE L1792; `LOC_S043_ALEX_LINE_12`): He grinned, sensing the hesitation.
- **Real Alex** (PROSE L1795; `LOC_S043_REALALEX_LINE_13`): You’re weak, indecisive. You think running to Riley’s little adventures or hiding behind Jess’s discipline is going to fix you? Face it, Alex—you don’t even know who you are.
- **Alex (narration)** (PROSE L1798; `LOC_S043_ALEX_LINE_14`): Something inside me snapped.
- **Alex** (PROSE L1801; `LOC_S043_ALEX_LINE_15`): I may not know who I am yet, but I know who I don’t want to be. And I don’t want to be you!
- **Alex (narration)** (PROSE L1804; `LOC_S043_ALEX_LINE_16`): I charged at him, throwing a punch that actually connected. He stumbled back, clutching his jaw, and for the first time, I saw a flicker of doubt in his eyes.
- **Real Alex** (PROSE L1807; `LOC_S043_REALALEX_LINE_17`): Lucky shot.
- **Alexa** (PROSE L1810; `LOC_S043_ALEXA_LINE_18`): That’s the spirit! Keep it up, champ!
- **Alex (narration)** (PROSE L1813; `LOC_S043_ALEX_LINE_19`): He came at me again, but this time, I was ready. I dodged his swings, my movements fueled by something more than adrenaline. It was anger, yes, but also frustration.
- **Alex** (PROSE L1816; `LOC_S043_ALEX_LINE_20`): You’re wrong about me. I’ve made mistakes, but that doesn’t mean I’m stuck. I can change. I will change!
- **Alex (narration)** (PROSE L1819; `LOC_S043_ALEX_LINE_21`): Each word gave me strength, and when he swung again, I ducked and countered with a blow to his chest. He stumbled, the cracks in his confident facade growing wider.
- **Real Alex** (PROSE L1822; `LOC_S043_REALALEX_LINE_22`): You can’t escape this place. You’re as much a prisoner as I am.
- **Alex** (PROSE L1825; `LOC_S043_ALEX_LINE_23`): Maybe I was, but not anymore. You don’t control me.
- **Alex (narration)** (PROSE L1828; `LOC_S043_ALEX_LINE_24`): With one final push, I shoved him into one of the cracked mirrors. The glass shattered, and his image fragmented into a thousand tiny pieces. He screamed, his voice echoing as the shards dissolved into nothingness.
- **Alex (narration)** (PROSE L1831; `LOC_S043_ALEX_LINE_25`): The room began to shift, the oppressive weight lifting. The other version of me faded into the shadows, his voice growing distant until there was only silence.
- **Alexa** (PROSE L1834; `LOC_S043_ALEXA_LINE_26`): Well, look at you, Mr. Hero. Didn’t think you had it in you
- **Alex (narration)** (PROSE L1837; `LOC_S043_ALEX_LINE_27`): I dropped to my knees, exhausted.
- **Alex** (PROSE L1840; `LOC_S043_ALEX_LINE_28`): Is it over?
- **Alexa** (PROSE L1843; `LOC_S043_ALEXA_LINE_29`): Oh, please. This is just the beginning. But hey, you took down your biggest critic—that’s progress. Now get up. We’ve still got a factory to explore.
- **Alex (narration)** (PROSE L1846; `LOC_S043_ALEX_LINE_30`): I groaned, forcing myself to stand. The hallway ahead stretched into darkness, but this time, I wasn’t afraid.
- **Alex** (PROSE L1849; `LOC_S043_ALEX_LINE_31`): Let’s finish this.
- **Alex (narration)** (PROSE L1852; `LOC_S043_ALEX_LINE_32`): And with that, I stepped forward, ready to face whatever came next.
- **Combat hook**: combat `real-alex`. New F5 Real Alex hook (dream.ts real-alex, story:true). Owned by the dungeon/combat package. User ruling Oct 25, 2026 12:14 PM CT: on floor 5 you fight Real Alex; bosses only. The F4 Mirror Self fight and mirror_dead stay on scene 42.
- Note: Combat hook: new F5 Real Alex fight (real-alex). No waking dialogue wheel (v2). mirror_dead stays on 42.
- Next (proposed): 44. Hooks: combat:real-alex.

## Scene 44 — Dream Factory corridor — The Reality door
- Status: MISSING_DRAFT
- Mandatory: True; attend flag: None; prose L1858–L1930; v2 L361
- Beat: Alex continues deeper into the factory and discovers a door labeled "Reality." Alexa explains that opening it means accepting uncertainty rather than remaining safely inside his dream.
- **Alex (narration)** (PROSE L1858; `LOC_S044_ALEX_LINE_01`): I walked deeper into the Dream Factory, the walls closing in around me. The air grew heavier with every step, like the factory itself didn’t want me to leave. Then, after what felt like hours, I saw it: a door. It was plain, unassuming, with the word Reality engraved in bold, clean letters.
- **Alexa** (PROSE L1861; `LOC_S044_ALEXA_LINE_02`): Well, there it is. The big finale. You made it
- **Alex (narration)** (PROSE L1864; `LOC_S044_ALEX_LINE_03`): I hesitated, staring at the door. It didn’t feel real, but then again, nothing here had.
- **Alex** (PROSE L1867; `LOC_S044_ALEX_LINE_04`): That’s it? I just walk through, and I wake up?
- **Alex (narration)** (PROSE L1870; `LOC_S044_ALEX_LINE_05`): Alexa let out a sharp, mocking laugh.
- **Alexa** (PROSE L1873; `LOC_S044_ALEXA_LINE_06`): Oh, sweet summer child. Do you really think it’s that simple? Nah, this door could lead anywhere. Back to the real world? Sure. Or maybe into another layer of this dream, a place even worse than here. Maybe it’s a fake reality, where everything feels real, but you’re still trapped. Who knows?
- **Alex (narration)** (PROSE L1876; `LOC_S044_ALEX_LINE_07`): Her words chilled me. I looked back at the factory behind me. The strange, industrial world stretched infinitely, full of the chaotic, surreal madness I’d fought through to get here.
- **Alex** (PROSE L1879; `LOC_S044_ALEX_LINE_08`): What happens if I stay here?
- **Alexa** (PROSE L1882; `LOC_S044_ALEXA_LINE_09`): Stay? Hah. You’d get to be the king of your own little dream world. No risks, no pain, no uncertainty. But also? No progress. You’d just be... stuck. Forever.
- **Alex (narration)** (PROSE L1885; `LOC_S044_ALEX_LINE_10`): I stared at the door, my hand hovering over the handle. My heart pounded in my chest, the weight of the decision crushing me.
- **Alex** (PROSE L1888; `LOC_S044_ALEX_LINE_11`): So, it’s either stay here where I’m in control, or take the risk and open the door to... whatever’s on the other side.
- **Alexa** (PROSE L1891; `LOC_S044_ALEXA_LINE_12`): Bingo. You’ve finally caught up, Einstein.
- **Alex (narration)** (PROSE L1894; `LOC_S044_ALEX_LINE_13`): I clenched my jaw, the doubt creeping in like a slow poison.
- **Alex** (PROSE L1897; `LOC_S044_ALEX_LINE_14`): What if the other side isn’t real? What if I just end up in another nightmare? Or worse, what if I wake up and my life hasn’t changed at all?
- **Alex (narration)** (PROSE L1900; `LOC_S044_ALEX_LINE_15`): Alexa’s tone softened, just a little.
- **Alexa** (PROSE L1903; `LOC_S044_ALEXA_LINE_16`): That’s the thing about life, isn’t it? You never know. You can sit here, controlling everything in this dream world, or you can take a leap. But you can’t have both.
- **Alex (narration)** (PROSE L1906; `LOC_S044_ALEX_LINE_17`): I turned away from the door, pacing as my thoughts raced. The factory wasn’t great, but at least I understood it. Here, I could control things. I could shape the dream, make it comfortable. I wouldn’t have to face the uncertainty, the rejection, the endless struggle of real life.
- **Alex (narration)** (PROSE L1909; `LOC_S044_ALEX_LINE_18`): But wasn’t that what got me here in the first place? Running from everything? Avoiding the risks, the challenges, the possibility of failure?
- **Alex (narration)** (PROSE L1912; `LOC_S044_ALEX_LINE_19`): I stopped pacing and stared at the door again. My reflection in its polished surface looked different—stronger, maybe. Or maybe I was just imagining things.
- **Alexa** (PROSE L1915; `LOC_S044_ALEXA_LINE_20`): Clock’s ticking, Alex. Make a choice. Stay safe, or take the plunge.
- **Alex (narration)** (PROSE L1918; `LOC_S044_ALEX_LINE_21`): I reached out and placed my hand on the doorknob. My grip tightened as my chest tightened with it.
- **Alex** (PROSE L1921; `LOC_S044_ALEX_LINE_22`): What if... what if this is just another way to fail?
- **Alexa** (PROSE L1924; `LOC_S044_ALEXA_LINE_23`): And what if it’s not? Look, if you want my opinion—which I’m sure you don’t—it’s better to risk failure than sit here pretending everything’s fine. But hey, it’s your life. Or dream. Whatever.
- **Alex (narration)** (PROSE L1927; `LOC_S044_ALEX_LINE_24`): I closed my eyes, letting out a long, shaky breath.
- **Alex** (PROSE L1930; `LOC_S044_ALEX_LINE_25`): I’ve been hiding for too long. If I don’t open this door, I’ll always wonder. And I’m tired of wondering.
- Next (proposed): 45. Hooks: none.

## Scene 45 — White-light threshold — Leaving the factory
- Status: MISSING_DRAFT
- Mandatory: True; attend flag: None; prose L1933–L1942; v2 L366
- Beat: Alex finally opens the door and walks into blinding white light, accepting that he cannot know what lies beyond it.
- **Alex (narration)** (PROSE L1933; `LOC_S045_ALEX_LINE_01`): With that, I turned the knob. The door creaked open, revealing a blinding white light.
- **Alexa** (PROSE L1936; `LOC_S045_ALEXA_LINE_02`): Well, well. Look at you, growing a spine. Good luck, Alex. You’re gonna need it.
- **Alex (narration)** (PROSE L1939; `LOC_S045_ALEX_LINE_03`): I stepped through, the light swallowing me whole.
- **Alex (narration)** (PROSE L1942; `LOC_S045_ALEX_LINE_04`): And then... nothing. Silence.
- Next (proposed): 46. Hooks: none.

## Scene 46 — Parents' basement — Awakening
- Status: MISSING_DRAFT
- Mandatory: True; attend flag: None; prose L1948–L2023; v2 L371
- Beat: Alex wakes in his basement and discovers that Alexa has somehow followed him back into reality in the form of a glowing stone.
- **Alex (narration)** (PROSE L1948; `LOC_S046_ALEX_LINE_01`): I gasped awake, sitting bolt upright in my bed—or rather, the couch in my parents' basement. My heart raced as if I’d just run a marathon. My clothes were damp with sweat, sticking uncomfortably to my skin. I looked around, the dim, familiar glow of my laptop screen casting a weak light on the walls. The room smelled of stale air and old pizza.
- **Alex (narration)** (PROSE L1951; `LOC_S046_ALEX_LINE_02`): I was home.
- **Alex** (PROSE L1954; `LOC_S046_ALEX_LINE_03`): I made it back...?
- **Alex (narration)** (PROSE L1957; `LOC_S046_ALEX_LINE_04`): My eyes darted to the clock on my laptop. It was 8:13 p.m. I stared at it for a moment, trying to process.
- **Alex** (PROSE L1960; `LOC_S046_ALEX_LINE_05`): Wait. It’s been twelve hours?!
- **Alex (narration)** (PROSE L1963; `LOC_S046_ALEX_LINE_06`): I rubbed my face, trying to shake off the lingering haze of the dream. Or was it a nightmare? Whatever it was, it didn’t feel like something I’d just imagined. It had weight, meaning. My head throbbed, the echoes of the factory still vivid in my mind.
- **Alex (narration)** (PROSE L1966; `LOC_S046_ALEX_LINE_07`): From upstairs, I heard my mom’s voice calling down.
- **Mom** (PROSE L1969; `LOC_S046_MOM_LINE_08`): Alex! Dinner’s ready! You’ve been down here all day—are you even alive?
- **Alex (narration)** (PROSE L1972; `LOC_S046_ALEX_LINE_09`): I groaned, dragging myself to my feet.
- **Alex** (PROSE L1975; `LOC_S046_ALEX_LINE_10`): Yeah, I’m alive. Barely.
- **Alex (narration)** (PROSE L1978; `LOC_S046_ALEX_LINE_11`): As I shuffled toward the stairs, a strange sensation made me stop. It wasn’t pain exactly, but more like a presence. I looked down at my hand—and froze.
- **Alex (narration)** (PROSE L1981; `LOC_S046_ALEX_LINE_12`): There, resting in my palm, was a small, glimmering stone.
- **Alexa** (PROSE L1984; `LOC_S046_ALEXA_LINE_13`): Well, well. Look who’s back in the real world
- **Alex (narration)** (PROSE L1987; `LOC_S046_ALEX_LINE_14`): I almost dropped her in shock.
- **Alex** (PROSE L1990; `LOC_S046_ALEX_LINE_15`): Alexa?!
- **Alexa** (PROSE L1993; `LOC_S046_ALEXA_LINE_16`): The one and only. Thought you’d gotten rid of me, didn’t you?
- **Alex (narration)** (PROSE L1996; `LOC_S046_ALEX_LINE_17`): I stared at her, the smooth, glowing surface pulsing faintly like a heartbeat.
- **Alex** (PROSE L1999; `LOC_S046_ALEX_LINE_18`): How... how are you here? I thought you were part of the dream.
- **Alexa** (PROSE L2002; `LOC_S046_ALEXA_LINE_19`): Oh, sweetie. You really think something like me could just vanish? I’m part of you now. Lucky you.
- **Alex (narration)** (PROSE L2005; `LOC_S046_ALEX_LINE_20`): I ran my hand through my hair, pacing in a small circle.
- **Alex** (PROSE L2008; `LOC_S046_ALEX_LINE_21`): This isn’t happening. This can’t be real. Maybe I’m still dreaming?
- **Alexa** (PROSE L2011; `LOC_S046_ALEXA_LINE_22`): You’re not dreaming, genius. This is reality. Or at least, your version of it. But don’t worry—I’m here to keep things interesting.
- **Mom** (PROSE L2014; `LOC_S046_MOM_LINE_23`): Alex! Dinner’s getting cold!
- **Alex (narration)** (PROSE L2017; `LOC_S046_ALEX_LINE_24`): I shoved Alexa into my pocket, my pulse racing.
- **Alex** (PROSE L2020; `LOC_S046_ALEX_LINE_25`): This is insane. You’re insane.
- **Alexa** (PROSE L2023; `LOC_S046_ALEXA_LINE_26`): Maybe. But you’ll thank me later. Now go eat before your mom starts a search party.
- Next (proposed): 47. Hooks: none.

## Scene 47 — Parents' kitchen — Dinner with his parents
- Status: MISSING_DRAFT
- Mandatory: False; attend flag: None; prose L2026–L2047; v2 L376
- Beat: Alex joins his parents for dinner while trying to process the impossible fact that Alexa is now physically present in his world.
- **Alex (narration)** (PROSE L2026; `LOC_S047_ALEX_LINE_01`): I trudged upstairs, the weight of Alexa in my pocket grounding me in a way I wasn’t sure I liked. The kitchen smelled like spaghetti, and my dad was already seated at the table, scrolling through his phone.
- **Mom** (PROSE L2029; `LOC_S047_MOM_LINE_02`): About time! You look awful. Did you sleep at all?
- **Alex** (PROSE L2032; `LOC_S047_ALEX_LINE_03`): Yeah, just had... a weird dream.
- **Alex (narration)** (PROSE L2035; `LOC_S047_ALEX_LINE_04`): She raised an eyebrow but didn’t press.
- **Alex (narration)** (PROSE L2038; `LOC_S047_ALEX_LINE_05`): As I sat down, the weight of everything hit me. The Dream Factory, the door, the versions of myself—all of it felt like it was still with me. And now Alexa was here too, a constant reminder that maybe I hadn’t left it all behind after all.
- **Alex (narration)** (PROSE L2041; `LOC_S047_ALEX_LINE_06`): I twirled a forkful of spaghetti, my appetite nonexistent.
- **Alexa** (PROSE L2044; `LOC_S047_ALEXA_LINE_07`): Cheer up, Alex. This is where the real adventure starts
- **Alex (narration)** (PROSE L2047; `LOC_S047_ALEX_LINE_08`): And for the first time, I wasn’t sure if I was ready.
- Next (proposed): 48; if skipped: 48. Offscreen: Parents' kitchen — Dinner with his parents — Family dinner happens without him; parents' patience lower (feeds 264). [source: wcd-scene-skip-table.md (Story Editor design text, not prose canon)]. Hooks: none.

## Scene 48 — Basement desk — Working on Sarah's speech
- Status: MISSING_DRAFT
- Mandatory: False; attend flag: promised; prose L2053–L2089; v2 L381
- Beat: Sarah has announced her run for mayor. Alex sits at his computer and rewrites her campaign speech while Alexa constantly comments on his efforts.
- **Alex (narration)** (PROSE L2053; `LOC_S048_ALEX_LINE_01`): I sat at my cluttered desk, the soft glow of my laptop illuminating Sarah’s half-finished speech. Words blurred together as I tried to focus, but my mind was still reeling from everything that had happened. Alexa, tucked safely in my pocket, hadn’t shut up since I left the dinner table.
- **Alexa** (PROSE L2056; `LOC_S048_ALEXA_LINE_02`): You know, for someone who’s supposedly awake, you look like you’re still dreaming. Did that spaghetti knock out your last brain cell?
- **Alex** (PROSE L2059; `LOC_S048_ALEX_LINE_03`): Shh! I’m trying to concentrate!
- **Alexa** (PROSE L2062; `LOC_S048_ALEXA_LINE_04`): Oh, my bad. Didn’t realize your version of 'concentration' was staring blankly at a screen. Very productive.
- **Alex (narration)** (PROSE L2065; `LOC_S048_ALEX_LINE_05`): I groaned, rubbing my temples.
- **Alex** (PROSE L2068; `LOC_S048_ALEX_LINE_06`): You don’t have to comment on everything I do, you know.
- **Alexa** (PROSE L2071; `LOC_S048_ALEXA_LINE_07`): Oh, but I do. It’s part of my charm.
- **Alex (narration)** (PROSE L2074; `LOC_S048_ALEX_LINE_08`): I glanced toward the door, half expecting my mom to burst in and ask who I was talking to. But no one came. Of course, no one could hear her—just me.
- **Alex** (PROSE L2077; `LOC_S048_ALEX_LINE_09`): So, no one else can hear you? Or see you?
- **Alexa** (PROSE L2080; `LOC_S048_ALEXA_LINE_10`): Correctamundo. It’s our little secret. Now, focus! Sarah’s depending on you to fix that snooze-fest she calls a speech.
- **Alex (narration)** (PROSE L2083; `LOC_S048_ALEX_LINE_11`): She wasn’t wrong. The draft Sarah had sent over was stiff, overly formal, and screamed out-of-touch politician. I took a deep breath and started rewriting, sprinkling in anecdotes and personal touches that might make her sound more... human.
- **Alex** (PROSE L2086; `LOC_S048_ALEX_LINE_12`): There you go! Look at you, being all useful. It’s almost like you’re competent or something.
- **Alex (narration)** (PROSE L2089; `LOC_S048_ALEX_LINE_13`): I ignored her and kept typing. Thirty minutes later, I hit save and sent the revised version back to Sarah with a quick note: “Took some liberties—hope you don’t mind.”
- **Alex** (PROSE L2089; `LOC_S048_ALEX_LINE_14`): Took some liberties—hope you don’t mind.
- **Pop-up** (end, target sarah; canon path: Help): help “Finish the speech rewrite and send it to Sarah” (+10), leave “Leave the draft unfinished” (-15). Dismiss: no change (v2 audit D).
- Note: Help is an off-screen task pop-up (Sarah is not present). Canon path takes Help: prose L2089, he finishes and sends the rewrite.
- Next (proposed): 49; if skipped: 49. Offscreen: Basement desk — Working on Sarah's speech — Speech not written: Sarah's speech at 84 is weaker; DEP 64/79/84. [source: wcd-scene-skip-table.md (Story Editor design text, not prose canon)]. Hooks: Stay +5 / Help +10 / Leave -15 (countLeave on Leave); dismiss = no change.

## Scene 49 — Bus — Rushing downtown
- Status: MISSING_DRAFT
- Mandatory: False; attend flag: None; prose L2092–L2116; v2 L391
- Beat: Alex races for the bus with the lookbook from Amber's photoshoot because her investor meeting is approaching. A passenger spills coffee on him, making his already chaotic trip worse.
- **Alex (narration)** (PROSE L2092; `LOC_S049_ALEX_LINE_01`): Just as I hit send, my phone buzzed. I checked the time—crap. Amber’s investor meeting was in twenty minutes, and it was all the way downtown.
- **Alex** (PROSE L2095; `LOC_S049_ALEX_LINE_02`): No time to lose!
- **Alexa** (PROSE L2098; `LOC_S049_ALEXA_LINE_03`): Ooh, a sprint through the city! This should be fun.
- **Alex (narration)** (PROSE L2101; `LOC_S049_ALEX_LINE_04`): I stuffed my phone, my laptop, and the freshly printed lookbook from Amber’s photoshoot into my bag and bolted out the door, sprinting past my parents in the living room.
- **Mom** (PROSE L2104; `LOC_S049_MOM_LINE_05`): Where are you going in such a hurry?
- **Alex** (PROSE L2107; `LOC_S049_ALEX_LINE_06`): Got plans!
- **Alex (narration)** (PROSE L2110; `LOC_S049_ALEX_LINE_07`): The cold November air hit me like a slap as I ran to the bus stop. Somehow, I managed to catch the bus just in time, collapsing into a seat and catching my breath.
- **Alexa** (PROSE L2113; `LOC_S049_ALEXA_LINE_08`): You know, for a guy who’s been avoiding life, you’re sure cramming a lot into one night
- **Alex** (PROSE L2116; `LOC_S049_ALEX_LINE_09`): Yeah, well, it’s time to stop hiding.
- Note: Beat 49 mentions a passenger spilling coffee on Alex. The spill is in the prose at L2509, on the bus to scene 57, and plays there as narration (v1.1 F2). No spill was invented in 49.
- Next (proposed): 50; if skipped: 50. Offscreen: Bus — Rushing downtown — Bus transit only. [source: wcd-scene-skip-table.md (Story Editor design text, not prose canon)]. Hooks: none.

## Scene 50 — Downtown café — Amber's meeting
- Status: MISSING_DRAFT
- Mandatory: False; attend flag: promised; prose L2119–L2143; v2 L396
- Beat: Alex joins Amber for another investor discussion and presents the lookbook from her photoshoot. The investors are interested but don't commit, and he helps as much as he can while Amber continues trying to establish her business.
- **Alex (narration)** (PROSE L2119; `LOC_S050_ALEX_LINE_01`): By the time I made it to the downtown café where Amber’s meeting was, I was five minutes late. She was already sitting at a corner table, her laptop open and her foot tapping impatiently.
- **Amber** (PROSE L2122; `LOC_S050_AMBER_LINE_02`): You’re late.
- **Alex (narration)** (PROSE L2128; `LOC_S050_ALEX_LINE_03`): The meeting went... okay. I slid the lookbook across the table, and Amber pitched her eco-friendly lingerie idea with all the fiery passion of an Aries. The investors flipped through the photos, nodding, and while they didn’t jump at it, they didn’t completely shut her down either.
- **Alex (narration)** (PROSE L2131; `LOC_S050_ALEX_LINE_04`): As we left the café, my phone buzzed. It was a text from Anya:
- **Anya** (PROSE L2134; `LOC_S050_ANYA_LINE_05`): Hey, Alex. You free tonight? Got something I want to show you.
- **Alex (narration)** (PROSE L2137; `LOC_S050_ALEX_LINE_06`): I stared at the screen, my heart pounding for reasons I didn’t entirely understand.
- **Alexa** (PROSE L2140; `LOC_S050_ALEXA_LINE_07`): Ooh, mysterious. You gonna go?
- **Alex** (PROSE L2143; `LOC_S050_ALEX_LINE_08`): Guess I don’t have a choice, do I?
- **Wheel** (amber, v2 rec direct at L399; canon direct, conf high, v2 agrees true-path: yes):
  | Flavor | Raw | Canon | v2 rec | Src | Line | Reaction |
  |---|---:|---|---|---|---|---|
  | flirt | -7 |  |  | ADAPTED | You look amazing when you're annoyed. Let's crush this. | amber “Save it. The investors are here.” (ADAPTED) |
  | sigma | +7 |  |  | ADAPTED | I'm here. Let's get to work. | amber “Good. Keep that energy.” (ADAPTED) |
  | direct | +10 | yes | yes | PROSE L2125 | Sorry! Got caught up. Let’s do this. | narr “The meeting went... okay. I slid the lookbook across the table, and Amber pitched her eco-friendly lingerie idea with all the fiery passion of an Aries. The investors flipped through the photos, nodding, and while they didn’t jump at it, they didn’t completely shut her down either.” (PROSE L2128) |
  | deflect | +4 |  |  | ADAPTED | Traffic. You know how it is. | amber “Just sit down and be useful.” (ADAPTED) |
  | witty | -4 |  |  | ADAPTED | Fashionably late. That's a look, right? | amber “This isn't a bit, Alex. Sit down.” (ADAPTED) |
  | aggressive | -10 |  |  | ADAPTED | You could've started without me. | amber “Wow. Thanks for the support.” (ADAPTED) |
  | empathetic | +0 |  |  | ADAPTED | I know this matters. I'm here now — walk me through where you are. | amber “Then keep up. They're already waiting.” (ADAPTED) |
- **Pop-up** (mid, target amber; canon path: Help): help “Stay and help Amber present the lookbook” (+10), leave “Leave the meeting” (-15). Dismiss: no change (v2 audit D).
- Next (proposed): 51; if skipped: 51. Offscreen: Downtown café — Amber's meeting — Amber's meeting without him; DEP: 57 failed pitch becomes 'she failed alone and blames him'. [source: wcd-scene-skip-table.md (Story Editor design text, not prose canon)]. Hooks: Line.wheel {scene 50} applyAffinity(amber, flavor, raw); Stay +5 / Help +10 / Leave -15 (countLeave on Leave); dismiss = no change.

## Scene 51 — Bus — Traveling toward Anya's apartment
- Status: MISSING_DRAFT
- Mandatory: False; attend flag: None; prose L2149–L2182; v2 L407
- Beat: Alex rides toward Anya's home while wondering what she wants to show him.
- **Alex (narration)** (PROSE L2149; `LOC_S051_ALEX_LINE_01`): I sat on the bus heading toward Anya’s place, staring out the window as the city lights blurred past. My phone buzzed in my hand again.
- **Anya** (PROSE L2152; `LOC_S051_ANYA_LINE_02`): Can’t wait to hear what you think. Just buzz when you’re here!
- **Alex (narration)** (PROSE L2155; `LOC_S051_ALEX_LINE_03`): I glanced down at Alexa, now resting in my palm.
- **Alex** (PROSE L2158; `LOC_S051_ALEX_LINE_04`): You’ve been awfully quiet. Something wrong?
- **Alexa** (PROSE L2161; `LOC_S051_ALEXA_LINE_05`): Nah, just soaking it all in. You’re really out here, doing things, making moves. It’s almost inspiring. Almost.
- **Alex** (PROSE L2164; `LOC_S051_ALEX_LINE_06`): Gee, thanks.
- **Alexa** (PROSE L2167; `LOC_S051_ALEXA_LINE_07`): Don’t get used to the compliments. Anyway, what do you think this hippie has planned for you? A drum circle? A vision quest? Maybe she’ll make you macrame a dreamcatcher.
- **Alex (narration)** (PROSE L2170; `LOC_S051_ALEX_LINE_08`): I rolled my eyes.
- **Alex** (PROSE L2173; `LOC_S051_ALEX_LINE_09`): Anya’s not like that. She’s... creative. Different.
- **Alexa** (PROSE L2176; `LOC_S051_ALEXA_LINE_10`): A creative Aquarius? Groundbreaking.
- **Alex (narration)** (PROSE L2179; `LOC_S051_ALEX_LINE_11`): The bus came to a stop, and I hopped off, making my way toward Anya’s apartment. The building was a little run-down, with peeling paint and cracked windows, but it had character. I buzzed her number, and a moment later, her voice came through the intercom.
- **Anya** (PROSE L2182; `LOC_S051_ANYA_LINE_12`): Come on up, Alex!
- Next (proposed): 52; if skipped: 52. Offscreen: Bus — Traveling toward Anya's apartment — Transit. [source: wcd-scene-skip-table.md (Story Editor design text, not prose canon)]. Hooks: none.

## Scene 52 — Anya's apartment — Private performance
- Status: EXISTS_IN_LOCAL_BUILD (verify content vs canon) (node `anya_room`)
- Mandatory: False; attend flag: date; prose L2185–L2278; v2 L412
- Beat: Anya performs a personal new song for Alex. He encourages her to share her music despite her fear of rejection.
- **Alex (narration)** (PROSE L2185; `LOC_S052_ALEX_LINE_01`): The door clicked open, and I climbed the stairs to the third floor. When she opened her apartment door, the smell of incense hit me immediately. Anya stood there, barefoot, in a loose-fitting tie-dye dress, her guitar slung over her shoulder.
- **Anya** (PROSE L2188; `LOC_S052_ANYA_LINE_02`): You made it!
- **Alex** (PROSE L2191; `LOC_S052_ALEX_LINE_03`): Yeah, wouldn’t miss it. What’s this all about?
- **Alex (narration)** (PROSE L2194; `LOC_S052_ALEX_LINE_04`): She grinned, pulling me inside. Her apartment was a chaotic mix of tapestries, mismatched furniture, and music equipment. The coffee table was cluttered with notebooks, sheet music, and half-empty mugs of tea.
- **Anya** (PROSE L2197; `LOC_S052_ANYA_LINE_05`): Okay, so I’ve been working on something, and I really need your opinion.
- **Alex (narration)** (PROSE L2200; `LOC_S052_ALEX_LINE_06`): She led me to a small makeshift stage in the corner of the room, complete with a microphone and amp.
- **Alex** (PROSE L2203; `LOC_S052_ALEX_LINE_07`): You’ve got your own stage? That’s... impressive.
- **Anya** (PROSE L2206; `LOC_S052_ANYA_LINE_08`): When inspiration strikes, you gotta be ready. Sit.
- **Alex (narration)** (PROSE L2209; `LOC_S052_ALEX_LINE_09`): I sat on the couch as she adjusted her guitar strap and tuned a few strings. Alexa whispered from my pocket.
- **Alexa** (PROSE L2212; `LOC_S052_ALEXA_LINE_10`): Wow. A private concert. Aren’t you fancy?
- **Alex (narration)** (PROSE L2215; `LOC_S052_ALEX_LINE_11`): Anya took a deep breath, her fingers hovering over the strings.
- **Anya** (PROSE L2218; `LOC_S052_ANYA_LINE_12`): This song is kinda personal, so... don’t laugh, okay?
- **Alex (narration)** (PROSE L2224; `LOC_S052_ALEX_LINE_13`): She started playing, the melody soft and haunting. Her voice, low and ethereal, filled the room. The lyrics were raw, full of longing and need. It was about chasing dreams, fighting doubt, and refusing to let go even when the world seemed against you.
- **Alex (narration)** (PROSE L2227; `LOC_S052_ALEX_LINE_14`): By the time she finished, the room was silent.
- **Alex** (PROSE L2230; `LOC_S052_ALEX_LINE_15`): Wow. That was... incredible.
- **Alex (narration)** (PROSE L2233; `LOC_S052_ALEX_LINE_16`): Anya’s cheeks flushed, and she smiled shyly.
- **Anya** (PROSE L2236; `LOC_S052_ANYA_LINE_17`): You think so? I wasn’t sure if it was too much.
- **Alex** (PROSE L2239; `LOC_S052_ALEX_LINE_18`): Not at all. It was honest. Powerful. I mean, you’ve got real talent, Anya.
- **Alex (narration)** (PROSE L2242; `LOC_S052_ALEX_LINE_19`): Her smile grew, and for a moment, she looked at me like I’d said something she’d been waiting to hear for a long time.
- **Alexa** (PROSE L2245; `LOC_S052_ALEXA_LINE_20`): Oh boy. Someone’s falling hard
- **Alex (narration)** (PROSE L2248; `LOC_S052_ALEX_LINE_21`): I ignored Alexa and leaned forward.
- **Alex** (PROSE L2251; `LOC_S052_ALEX_LINE_22`): So, what’s next? You gonna record it? Perform it somewhere?
- **Alex (narration)** (PROSE L2254; `LOC_S052_ALEX_LINE_23`): Anya shrugged, her confidence wavering.
- **Anya** (PROSE L2257; `LOC_S052_ANYA_LINE_24`): I don’t know. It’s scary putting yourself out there, you know? What if people hate it?
- **Alex** (PROSE L2260; `LOC_S052_ALEX_LINE_25`): They won’t. And even if they do, it’s worth the risk.
- **Alex (narration)** (PROSE L2263; `LOC_S052_ALEX_LINE_26`): She stared at me for a moment, her eyes searching mine.
- **Anya** (PROSE L2266; `LOC_S052_ANYA_LINE_27`): You’re pretty good at this whole pep talk thing.
- **Alex** (PROSE L2269; `LOC_S052_ALEX_LINE_28`): Yeah, well, I’ve had some practice lately.
- **Alex (narration)** (PROSE L2272; `LOC_S052_ALEX_LINE_29`): She laughed, and for the first time, I felt like I was really connecting with someone. Like I wasn’t just stuck in my head anymore.
- **Alexa** (PROSE L2275; `LOC_S052_ALEXA_LINE_30`): This is disgustingly wholesome. Can we leave yet?
- **Alex (narration)** (PROSE L2278; `LOC_S052_ALEX_LINE_31`): But for once, I didn’t want to.
- **Wheel** (anya, v2 rec empathetic at L415; canon empathetic, conf high, v2 agrees true-path: yes):
  | Flavor | Raw | Canon | v2 rec | Src | Line | Reaction |
  |---|---:|---|---|---|---|---|
  | flirt | +0 |  |  | ADAPTED | I already like it, and I haven't even heard it. | anya “Just listen, okay?” (ADAPTED) |
  | sigma | -4 |  |  | ADAPTED | Play it. I'll tell you honestly if it works. | anya “That's... not as comforting as you think.” (ADAPTED) |
  | direct | -7 |  |  | ADAPTED | If it's just a hobby thing, you don't have to be this nervous. | anya “It's not a hobby to me.” (ADAPTED) |
  | deflect | +7 |  |  | ADAPTED | I'm not going anywhere. | anya “Okay. Just... listen.” (ADAPTED) |
  | witty | +4 |  |  | ADAPTED | I only laugh at the funny songs. No pressure. | anya “Alex.” (ADAPTED) |
  | aggressive | -10 |  |  | ADAPTED | Just play it already. | anya “Wow. Okay.” (ADAPTED) |
  | empathetic | +10 | yes | yes | PROSE L2221 | I won’t. Promise. | narr “She started playing, the melody soft and haunting. Her voice, low and ethereal, filled the room. The lyrics were raw, full of longing and need. It was about chasing dreams, fighting doubt, and refusing to let go even when the world seemed against you.” (PROSE L2224) |
- **Pop-up** (wheel, target anya; canon path: Stay): stay “Stay for the song” (+5), leave “Leave before (or during) the performance” (-15). Dismiss: no change (v2 audit D).
- **No-show**: -15 raw if this date is missed. raw -15, not scaled (endings.data.ts NO_SHOW_SCALED=false); only when skip-table attend is date
- **Gate**: home for Anya >= 20 (later_gates v4.3 (home >= +20, user-locked Oct 18, 2026); turn-away text reused. User, Nov 22, 2026: below the gate she turns Alex away, that phase is skipped as if it happened, and the story continues. The route is not shut.). On fail: v4.3 turn-away at the same location: 3 lines, 0 affinity, no no-show, no retry (user, Nov 22, 2026). Sets anya_home_done + anya_home_turnaway, and also anya_room_done, anya_room off and clearDate, so the invite closes and nothing reopens. Scene 53 is skipped; 54 plays its variant. The phase is skipped as if it happened, and the story continues. The route is not shut. Scene 52 ships with or after the later-gates package (GATES_ENFORCED.home must include anya).. Turn-away lines (reused): Anya: “Not tonight. The song isn't in the mood for an audience.” (`LOC_S052_ANYA_TURNAWAY_01`) / Anya: “Time is a suggestion. Tonight it's suggesting no.” (`LOC_S052_ANYA_TURNAWAY_02`) / Alex: “A few chords came through the door after it closed. Unfinished, like everything she plays.” (`LOC_S052_ALEX_TURNAWAY_03`)
- Note: Live node anya_room is a two-choice scene ('I'll just listen' / 'Make it pay'), and scenes.ts notes that Grok treats it as her first meeting (WCD first meeting is scene 4). This script uses the seven-flavor v2 wheel. Home gate anya >= +20 is from later_gates v4.3 (user-locked home threshold).
- Next (proposed): 53; if skipped: 53. Offscreen: Anya's apartment — Private performance — Anya performs the song for no one; 'I wrote it for someone who'd listen.' (Leave midway = worst: she stops singing.) [source: wcd-scene-skip-table.md (Story Editor design text, not prose canon)]. Hooks: Line.wheel {scene 52} applyAffinity(anya, flavor, raw); Stay +5 / Help +10 / Leave -15 (countLeave on Leave); dismiss = no change; no-show -15 raw if date flagged and not attended; anya_affinity >= 20 when scene 52 starts; existing GROK_SCENES node anya_room.

## Scene 53 — Anya's apartment — Talking about dreams
- Status: MISSING_DRAFT
- Mandatory: False; attend flag: date; prose L2284–L2395; v2 L424
- Beat: After the performance, Alex and Anya discuss his lack of a personal ambition. Anya suggests that his ability to listen and understand people might translate into creative work.
- **Alex (narration)** (PROSE L2284; `LOC_S053_ALEX_LINE_01`): The vibe in Anya’s apartment lingered warm and electric after her performance. She had this way of making you feel like you were part of her creative world, even if you didn’t belong.
- **Anya** (PROSE L2287; `LOC_S053_ANYA_LINE_02`): So, what about you, Alex? What’s your big dream?
- **Alex (narration)** (PROSE L2290; `LOC_S053_ALEX_LINE_03`): Her question caught me off guard. I wasn’t sure I had an answer.
- **Alex** (PROSE L2293; `LOC_S053_ALEX_LINE_04`): Uh... surviving the week, mostly. I don’t really have anything as cool as what you’re doing.
- **Anya** (PROSE L2296; `LOC_S053_ANYA_LINE_05`): That’s such a cop-out answer! Come on, you’ve got to want something.
- **Alexa** (PROSE L2299; `LOC_S053_ALEXA_LINE_06`): Say world domination. Really shake things up
- **Alex (narration)** (PROSE L2302; `LOC_S053_ALEX_LINE_07`): I ignored her and scratched the back of my neck, thinking.
- **Alex (narration)** (PROSE L2308; `LOC_S053_ALEX_LINE_08`): Anya tilted her head, studying me like I was a puzzle she was trying to solve.
- **Anya** (PROSE L2311; `LOC_S053_ANYA_LINE_09`): I get that. You’re kind of like one of those blank canvases. So much potential, but you’re scared to pick a color.
- **Alex** (PROSE L2314; `LOC_S053_ALEX_LINE_10`): That’s one way to put it.
- **Alexa** (PROSE L2317; `LOC_S053_ALEXA_LINE_11`): Or he’s just lazy. Let’s not sugarcoat it
- **Alex (narration)** (PROSE L2320; `LOC_S053_ALEX_LINE_12`): Anya walked over and plopped onto the couch next to me, her guitar still in her lap. She strummed a random chord, her fingers dancing along the strings absently.
- **Anya** (PROSE L2323; `LOC_S053_ANYA_LINE_13`): You know, I think you’d be good at something creative. Like writing or storytelling. You’ve got this way of listening that makes people feel like they matter.
- **Alex (narration)** (PROSE L2326; `LOC_S053_ALEX_LINE_14`): That hit deeper than I expected.
- **Alex** (PROSE L2329; `LOC_S053_ALEX_LINE_15`): You think so?
- **Anya** (PROSE L2332; `LOC_S053_ANYA_LINE_16`): Totally. And if you don’t try, you’ll never know, right?
- **Alex (narration)** (PROSE L2335; `LOC_S053_ALEX_LINE_17`): Before I could respond, my phone buzzed. I pulled it out and saw a notification from Amber.
- **Amber** (PROSE L2338; `LOC_S053_AMBER_LINE_18`): Update: I need your help tomorrow. Investor follow-up meeting, 3 p.m. BE THERE.
- **Alex (narration)** (PROSE L2341; `LOC_S053_ALEX_LINE_19`): I sighed, texting back a quick “Got it.”
- **Alex** (PROSE L2341; `LOC_S053_ALEX_LINE_20`): Got it.
- **Anya** (PROSE L2344; `LOC_S053_ANYA_LINE_21`): Everything okay?
- **Alex** (PROSE L2347; `LOC_S053_ALEX_LINE_22`): Yeah, just Amber. She’s working on this eco-friendly lingerie startup. She’s passionate but... intense.
- **Alex (narration)** (PROSE L2350; `LOC_S053_ALEX_LINE_23`): Anya laughed, a light, musical sound.
- **Anya** (PROSE L2353; `LOC_S053_ANYA_LINE_24`): Sounds like an Aries. They’re always pushing full throttle.
- **Alex** (PROSE L2356; `LOC_S053_ALEX_LINE_25`): Pretty much. It’s kind of exhausting, honestly.
- **Alexa** (PROSE L2359; `LOC_S053_ALEXA_LINE_26`): She’s not wrong. You’re her emotional support intern at this point.
- **Alex (narration)** (PROSE L2362; `LOC_S053_ALEX_LINE_27`): I stuffed my phone back into my pocket, leaning back into the couch.
- **Alex** (PROSE L2365; `LOC_S053_ALEX_LINE_28`): Anyway, what about you? What’s the plan for the song?
- **Alex (narration)** (PROSE L2368; `LOC_S053_ALEX_LINE_29`): Anya’s smile faded slightly, her fingers idly picking at the guitar strings.
- **Anya** (PROSE L2371; `LOC_S053_ANYA_LINE_30`): I don’t know. Maybe I’ll play it at the open mic next week. Or maybe I’ll chicken out and just keep it to myself.
- **Alex** (PROSE L2374; `LOC_S053_ALEX_LINE_31`): You should play it. Seriously. People need to hear it.
- **Alex (narration)** (PROSE L2377; `LOC_S053_ALEX_LINE_32`): Her gaze softened, and for a moment, she looked at me like I’d just given her the courage she needed.
- **Anya** (PROSE L2380; `LOC_S053_ANYA_LINE_33`): Maybe I will. If you promise to be there.
- **Alex** (PROSE L2383; `LOC_S053_ALEX_LINE_34`): Deal.
- **Alex (narration)** (PROSE L2386; `LOC_S053_ALEX_LINE_35`): As the night stretched on, we talked about everything—music, dreams, and the weirdness of life. By the time I left her apartment, I felt... lighter. Like maybe, just maybe, I wasn’t as stuck as I thought.
- **Alexa** (PROSE L2389; `LOC_S053_ALEXA_LINE_36`): Careful, Alex. You’re starting to sound like someone who believes in themselves. Very dangerous
- **Alex** (PROSE L2392; `LOC_S053_ALEX_LINE_37`): For once, I’m okay with that
- **Alex (narration)** (PROSE L2395; `LOC_S053_ALEX_LINE_38`): For the first time in a long time, I felt like I was moving forward, even if I didn’t know where I was headed.
- **Wheel** (anya, v2 rec witty at L427; canon empathetic, conf high, v2 agrees true-path: NO):
  | Flavor | Raw | Canon | v2 rec | Src | Line | Reaction |
  |---|---:|---|---|---|---|---|
  | flirt | +0 |  |  | ADAPTED | Right now? Sitting here, listening to you. | anya “That's sweet. I'm serious, though.” (ADAPTED) |
  | sigma | -7 |  |  | ADAPTED | I don't need a big dream to be fine. | anya “That's such a cop-out answer.” (ADAPTED) |
  | direct | -4 |  |  | ADAPTED | I don't have one. I'm not like you. | anya “That's one way to stay stuck.” (ADAPTED) |
  | deflect | +7 |  |  | ADAPTED | Can we not do the life-purpose talk tonight? | anya “That's such a cop-out answer! Come on, you've got to want something.” (ADAPTED) |
  | witty | +10 |  | yes | ADAPTED | World domination, obviously. Or at least a slightly cooler basement. | anya “I'm serious, Alex. You have to want something.” (ADAPTED) |
  | aggressive | -10 |  |  | ADAPTED | Not everyone has to have some artistic calling. | anya “I didn't say that. I asked what you want.” (ADAPTED) |
  | empathetic | +4 | yes |  | PROSE L2305 | I guess... I want to figure things out. Like who I am, what I’m good at. Maybe do something that matters, you know? | narr “Anya tilted her head, studying me like I was a puzzle she was trying to solve.” (PROSE L2308); anya “I get that. You’re kind of like one of those blank canvases. So much potential, but you’re scared to pick a color.” (PROSE L2311) |
- **Pop-up** (end, target anya; canon path: Stay): stay “Stay and keep talking” (+5), leave “Leave” (-15). Dismiss: no change (v2 audit D).
- **No-show**: -15 raw if this date is missed. raw -15, not scaled (endings.data.ts NO_SHOW_SCALED=false); only when skip-table attend is date
- **Follow-on**: requires scene 52 attended. 53 is the after-performance talk in the same visit; it cannot play as written if 52 was skipped or turned away
- Note: ERRATUM (true-path §3, same kind as Act I S31): the cited quote 'real talent… worth the risk' belongs to scene 52 (prose L2239, L2260), not 53. Scene 53's canon option is the Empathetic answer at L2305. The five true-path wheels (53, 57, 60, 66, 67) are kept (GM ruling (e)). v2 recommended Witty; true-path flavor is the canon pick.
- Next (proposed): 54; if skipped: 54. Offscreen: Anya's apartment — Talking about dreams — Anya doesn't share her dreams; DEP 85/120. [source: wcd-scene-skip-table.md (Story Editor design text, not prose canon)]. Hooks: Line.wheel {scene 53} applyAffinity(anya, flavor, raw); Stay +5 / Help +10 / Leave -15 (countLeave on Leave); dismiss = no change; no-show -15 raw if date flagged and not attended.

## Scene 54 — Bus — Returning home
- Status: MISSING_DRAFT
- Mandatory: False; attend flag: None; prose L2401–L2407; v2 L435
- Beat: Alex travels home after leaving Anya's apartment, thinking about the various responsibilities now consuming his life.
- **Alex (narration)** (PROSE L2401; `LOC_S054_ALEX_LINE_01`): I stepped off the bus near my house, the streetlights casting long shadows on the sidewalk. The night air was crisp, the kind that stung your lungs in just the right way to remind you you’re alive. Alexa hadn’t said much during the ride back, which was unusual.
- **Alex** (PROSE L2404; `LOC_S054_ALEX_LINE_02`): What’s on your mind, Alexa? You’re awfully quiet
- **Alexa** (PROSE L2407; `LOC_S054_ALEXA_LINE_03`): Don’t flatter yourself. I just needed a break from all your heartfelt bonding. It was nauseating.
- **Variant** (when scene 52 was not attended (skip or home-gate turn-away)): Prose L2407 assumes 'heartfelt bonding' at Anya's. After a skipped or turned-away 52, Alexa does not say that.
  - **Alexa** (ADAPTED; `LOC_S054_ALEXA_VARIANT_01`): Don't flatter yourself. The ride was quiet. That's all.
- Note: No distinct bus-ride prose. The range starts at L2401, 'I stepped off the bus near my house,' which is the end of the ride. Short scene. If 52 was skipped or turned away, play the variant (Alexa does not mention heartfelt bonding). 54 and 55 still play after a 52 turn-away (v4.3).
- Next (proposed): 55; if skipped: 55. Offscreen: Bus — Returning home — Transit. [source: wcd-scene-skip-table.md (Story Editor design text, not prose canon)]. Hooks: none.

## Scene 55 — Parents' house — Returning from the bus
- Status: MISSING_DRAFT
- Mandatory: False; attend flag: None; prose L2410–L2422; v2 L440
- Beat: Alex enters the house and talks briefly with his mother before retreating downstairs.
- **Alex (narration)** (PROSE L2410; `LOC_S055_ALEX_LINE_01`): I shook my head, smirking, as I approached the house. The porch light was on, as usual, and I could see my parents’ shadows moving behind the curtains. I hesitated for a moment before stepping inside.
- **Mom** (PROSE L2413; `LOC_S055_MOM_LINE_02`): Alex, is that you?
- **Alex** (PROSE L2416; `LOC_S055_ALEX_LINE_03`): Yeah, just got back.
- **Mom** (PROSE L2419; `LOC_S055_MOM_LINE_04`): You ate, right? There’s leftover lasagna in the fridge.
- **Alex** (PROSE L2422; `LOC_S055_ALEX_LINE_05`): I’m good, thanks.
- Next (proposed): 56; if skipped: 56. Offscreen: Parents' house — Returning from the bus — Transit. [source: wcd-scene-skip-table.md (Story Editor design text, not prose canon)]. Hooks: none.

## Scene 56 — Basement — Processing the day's events
- Status: MISSING_DRAFT
- Mandatory: False; attend flag: None; prose L2425–L2488; v2 L445
- Beat: Alex reviews messages from the women and realizes that helping everyone has begun to feel like a full-time job.
- **Alex (narration)** (PROSE L2425; `LOC_S056_ALEX_LINE_01`): I ducked into the basement before she could ask more questions. Once inside, I tossed my bag onto the couch and sank into the worn cushions. The glow of my laptop screen beckoned me, but my thoughts were elsewhere.
- **Alex (narration)** (PROSE L2428; `LOC_S056_ALEX_LINE_02`): My phone buzzed on the coffee table. It was another text, this time from Riley.
- **Riley** (PROSE L2431; `LOC_S056_RILEY_LINE_03`): Yo! New video dropping tomorrow. Need your thoughts. Also, think I found a cool spot for that adventure you promised me.
- **Alex (narration)** (PROSE L2434; `LOC_S056_ALEX_LINE_04`): I chuckled, typing back: “Can’t wait. Hit me with the deets.”
- **Alex** (PROSE L2434; `LOC_S056_ALEX_LINE_05`): Can’t wait. Hit me with the deets.
- **Alex (narration)** (PROSE L2437; `LOC_S056_ALEX_LINE_06`): Alexa groaned dramatically from my pocket.
- **Alexa** (PROSE L2440; `LOC_S056_ALEXA_LINE_07`): Another one? Are you running a support group for chaotic women or something?
- **Alex** (PROSE L2443; `LOC_S056_ALEX_LINE_08`): Maybe I am. What’s it to you?
- **Alex (narration)** (PROSE L2446; `LOC_S056_ALEX_LINE_09`): Before Alexa could reply, my phone buzzed again. This time, it was Sarah.
- **Sarah** (PROSE L2449; `LOC_S056_SARAH_LINE_10`): Thanks for fixing the speech. Got a lot of positive feedback today. Might even get some traction with the community groups. Drinks on me sometime?
- **Alex (narration)** (PROSE L2452; `LOC_S056_ALEX_LINE_11`): I stared at the screen, surprised.
- **Alex** (PROSE L2455; `LOC_S056_ALEX_LINE_12`): Guess I did something right
- **Alexa** (PROSE L2458; `LOC_S056_ALEXA_LINE_13`): Don’t let it go to your head. You’re still light-years away from having your life together.
- **Alex** (PROSE L2461; `LOC_S056_ALEX_LINE_14`): Thanks for the pep talk, Alexa. Really inspiring.
- **Alex (narration)** (PROSE L2464; `LOC_S056_ALEX_LINE_15`): I leaned back, letting the events of the day wash over me. Between helping Sarah, Amber’s investor meeting, and Anya’s performance, I felt like I’d lived a week in just one day.
- **Alexa** (PROSE L2467; `LOC_S056_ALEXA_LINE_16`): You know this pace isn’t sustainable, right? You’re gonna burn out.
- **Alex** (PROSE L2470; `LOC_S056_ALEX_LINE_17`): Maybe. But it feels good to actually be doing something for once.
- **Alexa** (PROSE L2473; `LOC_S056_ALEXA_LINE_18`): Aww, look at you, Mr. Personal Growth. Don’t start crying on me now.
- **Alex (narration)** (PROSE L2476; `LOC_S056_ALEX_LINE_19`): I ignored her, flipping through my notifications and catching up on texts from the rest of the women I’d somehow roped myself into helping. Each one had a distinct energy, their own struggles and quirks pulling me in different directions.
- **Alex (narration)** (PROSE L2479; `LOC_S056_ALEX_LINE_20`): As I drifted off to sleep that night, a thought crossed my mind.
- **Alex (narration)** (PROSE L2482; `LOC_S056_ALEX_LINE_21`): What if Alexa was right? What if I was juggling too much?
- **Alex (narration)** (PROSE L2485; `LOC_S056_ALEX_LINE_22`): But then another voice, quieter and steadier, answered back: It doesn’t matter. You’re finally living.
- **Alex (narration)** (PROSE L2488; `LOC_S056_ALEX_LINE_23`): And for the first time in years, I felt like that voice might be mine.
- Next (proposed): 57; if skipped: 57. Offscreen: Basement — Processing the day's events — Reflection only. [source: wcd-scene-skip-table.md (Story Editor design text, not prose canon)]. Hooks: none.

## Scene 57 — Amber's investor meeting — The failed pitch
- Status: MISSING_DRAFT
- Mandatory: False; attend flag: promised; prose L2494–L2563; v2 L450
- Beat: Alex arrives late and unprepared for Amber's investor follow-up, her most important presentation yet. His poor performance contributes to a disastrous meeting and leaves Amber furious.
- **Alex (narration)** (PROSE L2494; `LOC_S057_ALEX_LINE_01`): The next morning hit me like a brick wall. My alarm blared, and I groaned, fumbling for my phone. I’d overslept. Amber’s investor follow-up meeting was in less than an hour, and I hadn’t even reviewed the presentation she’d emailed me last night.
- **Alex** (PROSE L2497; `LOC_S057_ALEX_LINE_02`): Crap, crap, crap!
- **Alex (narration)** (PROSE L2500; `LOC_S057_ALEX_LINE_03`): I scrambled out of bed, throwing on the first semi-decent shirt I could find. My pants were wrinkled, my hair was a mess, and Alexa was already in my pocket, ready to chime in.
- **Alexa** (PROSE L2503; `LOC_S057_ALEXA_LINE_04`): You know, you’d have a lot more time if you didn’t spend half the night texting your harem.
- **Alex** (PROSE L2506; `LOC_S057_ALEX_LINE_05`): Not now, Alexa.
- **Alex (narration)** (PROSE L2509; `LOC_S057_ALEX_LINE_06`): I bolted upstairs, grabbing a slice of cold lasagna from the fridge on my way out. The bus ride to the meeting was a nightmare. My mind raced, trying to remember what Amber had said about her pitch. Something about “sustainable fabrics” and “empowering women.” I was so distracted I didn’t notice the guy behind me spilling coffee on my shirt until it was too late.
- **Alex** (PROSE L2512; `LOC_S057_ALEX_LINE_07`): Oh, come on!
- **Alexa** (PROSE L2515; `LOC_S057_ALEXA_LINE_08`): Perfect. Now you look as put-together as you feel.
- **Alex (narration)** (PROSE L2518; `LOC_S057_ALEX_LINE_09`): By the time I made it to the meeting, Amber was pacing outside the conference room, her arms crossed and her jaw tight.
- **Amber** (PROSE L2521; `LOC_S057_AMBER_LINE_10`): You’re late. And what happened to your shirt?!
- **Amber** (PROSE L2527; `LOC_S057_AMBER_LINE_11`): No, because I was waiting for you to pull your weight! You did review the notes, right?
- **Alex (narration)** (PROSE L2530; `LOC_S057_ALEX_LINE_12`): Her glare cut through me.
- **Alex** (PROSE L2533; `LOC_S057_ALEX_LINE_13`): I skimmed them...
- **Alex (narration)** (PROSE L2536; `LOC_S057_ALEX_LINE_14`): Amber groaned, dragging a hand down her face.
- **Amber** (PROSE L2539; `LOC_S057_AMBER_LINE_15`): You skimmed them?! Alex, I needed you to have this locked down! Investors hate half-assed pitches!
- **Alex (narration)** (PROSE L2542; `LOC_S057_ALEX_LINE_16`): I opened my mouth to respond, but she stormed into the room before I could say anything. I followed her in, feeling like a kid who forgot his homework.
- **Alex (narration)** (PROSE L2545; `LOC_S057_ALEX_LINE_17`): The presentation was... rough. Amber kept throwing me looks to jump in, and I stumbled over my words every time. The investors didn’t seem impressed, and by the end, Amber looked ready to throttle me.
- **Investor** (PROSE L2548; `LOC_S057_INVESTOR_LINE_18`): Thank you for your time. We’ll be in touch
- **Alex (narration)** (PROSE L2551; `LOC_S057_ALEX_LINE_19`): As soon as they left, Amber rounded on me.
- **Amber** (PROSE L2554; `LOC_S057_AMBER_LINE_20`): What the hell, Alex? I’m trying to build something here, and you treat it like a joke!
- **Alex** (PROSE L2557; `LOC_S057_ALEX_LINE_21`): I’m sorry, I—
- **Amber** (PROSE L2560; `LOC_S057_AMBER_LINE_22`): Sorry doesn’t cut it! Maybe I should’ve handled this alone.
- **Alex (narration)** (PROSE L2563; `LOC_S057_ALEX_LINE_23`): Her words stung more than I wanted to admit.
- **Wheel** (amber, v2 rec empathetic at L453; canon deflect, conf high, v2 agrees true-path: NO):
  | Flavor | Raw | Canon | v2 rec | Src | Line | Reaction |
  |---|---:|---|---|---|---|---|
  | flirt | -4 |  |  | ADAPTED | You still look great. We'll recover. | amber “Don't. Just tell me you reviewed the notes.” (ADAPTED) |
  | sigma | +0 |  |  | ADAPTED | We'll handle it. Go in. | amber “We? You skimmed the notes.” (ADAPTED) |
  | direct | +7 |  |  | ADAPTED | I know. I messed this up. I'm here now. | amber “Being here late isn't the same as being ready.” (ADAPTED) |
  | deflect | -7 | yes |  | PROSE L2524 | Long story. Did you start without me? | amber “No, because I was waiting for you to pull your weight! You did review the notes, right?” (PROSE L2527) |
  | witty | +4 |  |  | ADAPTED | The shirt's a new sustainable look. Let's go in. | amber “This isn't funny, Alex.” (ADAPTED) |
  | aggressive | -10 |  |  | ADAPTED | You could have started. I got here as fast as I could. | amber “I was waiting for you to pull your weight.” (ADAPTED) |
  | empathetic | +10 |  | yes | ADAPTED | I'm sorry. I overslept, and I wasn't ready. That's on me. | amber “Then I hope 'sorry' can sell this, because they are already inside.” (ADAPTED) |
- **Pop-up** (mid, target amber; canon path: Help): help “Go in with her and try to help with the pitch” (+10), leave “Leave her to handle the investors alone” (-15). Dismiss: no change (v2 audit D).
- Note: The coffee spill from beat 49 appears here as narration at L2509 (v1.1 F2). Canon flavor (Deflect, L2524) disagrees with v2 recommended Empathetic. Help stays +10 (GM ruling (b)); it does not prevent the pitch from failing. If 50 was skipped, Amber's pitch-fail variant (skip-table design text) is deferred: see VARIANTS.
- Next (proposed): 58; if skipped: 58. Offscreen: Amber's investor meeting — The failed pitch — Amber's pitch fails without him; she blames his absence (DEP 49-50). If 50 also skipped, extra -. [source: wcd-scene-skip-table.md (Story Editor design text, not prose canon)]. Hooks: Line.wheel {scene 57} applyAffinity(amber, flavor, raw); Stay +5 / Help +10 / Leave -15 (countLeave on Leave); dismiss = no change.

## Scene 58 — Bus — Returning after the failure
- Status: MISSING_DRAFT
- Mandatory: False; attend flag: None; prose L2566–L2575; v2 L461
- Beat: Alex rides home feeling like he has disappointed Amber. Alexa reinforces the uncomfortable truth that he cannot keep pretending to be everything everyone needs.
- **Alex (narration)** (PROSE L2566; `LOC_S058_ALEX_LINE_01`): Back on the bus, Alexa wasted no time.
- **Alexa** (PROSE L2569; `LOC_S058_ALEXA_LINE_02`): That went well. Maybe next time you can try actually helping instead of being dead weight.
- **Alex** (PROSE L2572; `LOC_S058_ALEX_LINE_03`): I don’t need this right now!
- **Alex (narration)** (PROSE L2575; `LOC_S058_ALEX_LINE_04`): But deep down, I knew she was right.
- **Follow-on**: requires scene 57 attended. 58 is the bus home after the failed pitch; it is skipped if 57 was not attended
- Next (proposed): 59; if skipped: 59. Offscreen: Bus — Returning after the failure — Transit. [source: wcd-scene-skip-table.md (Story Editor design text, not prose canon)]. Hooks: none.

## Scene 59 — Basement — Collapsing under pressure
- Status: MISSING_DRAFT
- Mandatory: False; attend flag: None; prose L2578–L2635; v2 L466
- Beat: Alex returns home and sinks into the basement couch, overwhelmed by his failures and responsibilities.
- **Alex (narration)** (PROSE L2578; `LOC_S059_ALEX_LINE_01`): When I got home, I checked my phone to find a text from Sarah.
- **Sarah** (PROSE L2581; `LOC_S059_SARAH_LINE_02`): Hey, any updates on the campaign flyer edits? I need them by tomorrow.
- **Alex (narration)** (PROSE L2584; `LOC_S059_ALEX_LINE_03`): I stared at the screen, the weight of everything pressing down on me. I was messing up. With Amber, with Sarah, with everyone.
- **Alexa** (PROSE L2587; `LOC_S059_ALEXA_LINE_04`): What’s wrong, Alex? Finally realizing you might not be cut out for this?
- **Alex (narration)** (PROSE L2590; `LOC_S059_ALEX_LINE_05`): I didn’t respond. Instead, I sank into the couch, the crushing feeling of failure settling over me. I didn’t know if I could keep going.
- **Alex (narration)** (PROSE L2596; `LOC_S059_ALEX_LINE_06`): The rest of the day felt like a slow-motion train wreck. I sat on the couch, staring blankly at my laptop, pretending to work on Sarah’s campaign flyers but making zero progress. My thoughts were a whirlwind of doubt and frustration.
- **Alexa** (PROSE L2599; `LOC_S059_ALEXA_LINE_07`): You know, sulking isn’t going to fix anything. At least try to make yourself useful.
- **Alex** (PROSE L2602; `LOC_S059_ALEX_LINE_08`): I’m trying! It’s not like I know what I’m doing, okay?!
- **Alexa** (PROSE L2605; `LOC_S059_ALEXA_LINE_09`): That’s painfully obvious.
- **Alex (narration)** (PROSE L2608; `LOC_S059_ALEX_LINE_10`): I groaned, burying my face in my hands. My phone buzzed again—this time, it was Riley.
- **Riley** (PROSE L2611; `LOC_S059_RILEY_LINE_11`): Did you watch the new video yet? Need your thoughts before I post it!
- **Alex (narration)** (PROSE L2614; `LOC_S059_ALEX_LINE_12`): I stared at the message, my chest tightening. I hadn’t even opened her video.
- **Alex** (PROSE L2617; `LOC_S059_ALEX_LINE_13`): Sorry, busy day. I’ll check it out soon.
- **Alex (narration)** (PROSE L2620; `LOC_S059_ALEX_LINE_14`): It felt like a lie, even as I sent it.
- **Alex (narration)** (PROSE L2623; `LOC_S059_ALEX_LINE_15`): Her voice cut through the silence like a knife.
- **Alexa** (PROSE L2626; `LOC_S059_ALEXA_LINE_16`): You’re drowning, Alex. Maybe it’s time to admit you bit off more than you can chew.
- **Alex** (PROSE L2629; `LOC_S059_ALEX_LINE_17`): What do you want me to do? Quit? Tell everyone I’m useless?
- **Alexa** (PROSE L2632; `LOC_S059_ALEXA_LINE_18`): No, but maybe start by being honest with yourself—and them. You can’t keep pretending to be everything to everyone.
- **Alex (narration)** (PROSE L2635; `LOC_S059_ALEX_LINE_19`): Before I could respond, there was a knock at the door. I glanced at the clock—almost 8 p.m. I wasn’t expecting anyone.
- Next (proposed): 60; if skipped: 60. Offscreen: Basement — Collapsing under pressure — Collapse beat; can be folded into sleep. [source: wcd-scene-skip-table.md (Story Editor design text, not prose canon)]. Hooks: none.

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
- Next (proposed): 61; if skipped: 61. Offscreen: Upstairs/front door — Jess arrives — Jess visits, finds nobody; leaves note 'stop trying to be a hero'. [source: wcd-scene-skip-table.md (Story Editor design text, not prose canon)]. Hooks: Line.wheel {scene 60} applyAffinity(jess, flavor, raw).

## Scene 61 — Basement — After Jess leaves
- Status: MISSING_DRAFT
- Mandatory: False; attend flag: None; prose L2683–L2689; v2 L477
- Beat: Alex returns downstairs and considers Jess's criticism. Her warning about trying to be a hero for everyone begins to resonate.
- **Alex (narration)** (PROSE L2683; `LOC_S061_ALEX_LINE_01`): Her words lingered long after she left. Back downstairs, I stared at my laptop, Jess’s advice echoing in my head.
- **Alexa** (PROSE L2686; `LOC_S061_ALEXA_LINE_02`): Well, that was a reality check. Think you’ll actually listen this time?
- **Alex (narration)** (PROSE L2689; `LOC_S061_ALEX_LINE_03`): I didn’t answer her. I wasn’t sure I could.
- **Follow-on**: requires scene 60 attended. 61 is the reflection after Jess leaves; it is skipped if she never arrived
- Next (proposed): 62; if skipped: 62. Offscreen: Basement — After Jess leaves — Reflection. [source: wcd-scene-skip-table.md (Story Editor design text, not prose canon)]. Hooks: none.

## Scene 62 — Bedroom — The next morning
- Status: MISSING_DRAFT
- Mandatory: False; attend flag: None; prose L2695–L2704; v2 L482
- Beat: Alex wakes exhausted and realizes that his emotional fatigue is becoming as serious as his physical exhaustion.
- **Alex (narration)** (PROSE L2695; `LOC_S062_ALEX_LINE_01`): The next morning, I woke up feeling worse than the day before. The exhaustion wasn’t just physical—it was mental, emotional. I sat on the edge of my bed, staring at the floor, trying to muster the energy to face another day of juggling the chaos I’d created.
- **Alexa** (PROSE L2698; `LOC_S062_ALEXA_LINE_02`): If this is the part where you spiral into self-pity again, let me know so I can tune out.
- **Alex** (PROSE L2701; `LOC_S062_ALEX_LINE_03`): Not now, Alexa. I’m not in the mood.
- **Alexa** (PROSE L2704; `LOC_S062_ALEXA_LINE_04`): Oh, excuse me for caring. You’re the one who turned your life into a circus act.
- Next (proposed): 63; if skipped: 63. Offscreen: Bedroom — The next morning — Morning. [source: wcd-scene-skip-table.md (Story Editor design text, not prose canon)]. Hooks: none.

## Scene 63 — Kitchen — Conversation with Mom
- Status: MISSING_DRAFT
- Mandatory: False; attend flag: None; prose L2707–L2734; v2 L487
- Beat: Alex's mother questions what he is actually doing with his life. Her comments deepen his existing doubts.
- **Alex (narration)** (PROSE L2707; `LOC_S063_ALEX_LINE_01`): I ignored her, pulling on a hoodie and heading upstairs. Mom was in the kitchen, sipping coffee and reading a magazine. She looked up as I shuffled in.
- **Mom** (PROSE L2710; `LOC_S063_MOM_LINE_02`): Morning, honey. You look... tired.
- **Alex** (PROSE L2713; `LOC_S063_ALEX_LINE_03`): Thanks, Mom. That’s exactly what I needed to hear.
- **Mom** (PROSE L2716; `LOC_S063_MOM_LINE_04`): I’m just saying, maybe you’re pushing yourself too hard. You’ve been running around nonstop lately.
- **Alex (narration)** (PROSE L2719; `LOC_S063_ALEX_LINE_05`): I grabbed a mug and poured some coffee, leaning against the counter.
- **Alex** (PROSE L2722; `LOC_S063_ALEX_LINE_06`): I’m fine. Just busy.
- **Mom** (PROSE L2725; `LOC_S063_MOM_LINE_07`): Busy with what, exactly? You’re not working, and you’re not in school. What’s going on, Alex?
- **Alex (narration)** (PROSE L2728; `LOC_S063_ALEX_LINE_08`): Her words cut deeper than I expected. I set the mug down a little harder than I meant to.
- **Alex** (PROSE L2731; `LOC_S063_ALEX_LINE_09`): I’m figuring it out, okay?
- **Alex (narration)** (PROSE L2734; `LOC_S063_ALEX_LINE_10`): She frowned but didn’t press further. I grabbed my bag and left before she could say more.
- Next (proposed): 64; if skipped: 64. Offscreen: Kitchen — Conversation with Mom — Mom talk skipped; parent patience lower. [source: wcd-scene-skip-table.md (Story Editor design text, not prose canon)]. Hooks: none.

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
- Next (proposed): 65; if skipped: 65. Offscreen: Sarah's campaign office — Unfinished flyers — Sarah prints flyers herself; DEP if 48 skipped she says he never delivers. [source: wcd-scene-skip-table.md (Story Editor design text, not prose canon)]. Hooks: Line.wheel {scene 64} applyAffinity(sarah, flavor, raw).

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
- Next (proposed): 66; if skipped: 66. Offscreen: Riley's place — The unfinished video — Riley posts the unedited video; 'guess I'm not worth 10 minutes.' [source: wcd-scene-skip-table.md (Story Editor design text, not prose canon)]. Hooks: Line.wheel {scene 65} applyAffinity(riley, flavor, raw); one pop-up choice only (Stay +5 / Help +10 / Leave -15); canon Help at 65; dismiss = no change; no-show -15 raw if date flagged and not attended; riley_affinity >= 20 when scene 65 starts.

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
- Next (proposed): 67; if skipped: 67. Offscreen: Lily didn't find him at the coffee shop. There is no later chocolate offer by text. [package override of skip-table 'offers chocolate later by text'; GM ruling Nov 29, 2026: no item, no +5/−5, no DE by text. Offered once only. If live has not yet set lily_chocolate_done, live's next-talk lily_chocolate may still fire — that is the live one-offer path, not a second story offer.]. Hooks: Line.wheel {scene 66} applyAffinity(lily, flavor, raw); chocolate accept +5 Lily +25% max DE; refuse -5 Lily; does not clear Shaken.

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
- Next (proposed): 68; if skipped: 68. Offscreen: Alex's bedroom — Olivia's criticism — Olivia's criticism by voicemail; colder tone at 95. [source: wcd-scene-skip-table.md (Story Editor design text, not prose canon)]. Hooks: Line.wheel {scene 67} applyAffinity(olivia, flavor, raw).

## Scene 68 — Dream World crossroads — Returning to the dream
- Status: MISSING_DRAFT
- Mandatory: True; attend flag: None; prose L2981–L2990; v2 L524
- Beat: Alex falls asleep and returns to the crossroads. Alexa tells him that the Memory Palace awaits.
- **Alex (narration)** (PROSE L2981; `LOC_S068_ALEX_LINE_01`): When I opened my eyes, I was back in the Dream World. The crossroads stretched out in all directions—left, right, forward, back. Alexa materialized beside me, her glow more intense than before.
- **Alexa** (PROSE L2984; `LOC_S068_ALEXA_LINE_02`): Well, well. Back so soon. Guess your reality isn’t much of an escape, huh?
- **Alex** (PROSE L2987; `LOC_S068_ALEX_LINE_03`): What now? Another factory?
- **Alexa** (PROSE L2990; `LOC_S068_ALEXA_LINE_04`): Nope. This time, we’re headed to the Memory Palace.
- Next (proposed): 69. Hooks: none.

## Scene 69 — Memory Palace exterior — Approaching the palace
- Status: MISSING_DRAFT
- Mandatory: True; attend flag: None; prose L2993–L3014; v2 L529
- Beat: Alex walks toward the enormous palace filled with memories. Its strange architecture makes clear that this dream will focus on his past.
- **Alex (narration)** (PROSE L2993; `LOC_S069_ALEX_LINE_01`): She gestured to the left. In the distance, I saw a towering structure—glossy and grand, its surface shimmering like liquid glass. Strange bubbles floated around it, phasing in and out of the walls. Memory shards spun in the air like fractals, and books drifted lazily around the palace like leaves caught in a gentle breeze.
- **Alex** (PROSE L2996; `LOC_S069_ALEX_LINE_02`): What is that?
- **Alexa** (PROSE L2999; `LOC_S069_ALEXA_LINE_03`): The Memory Palace. It’s where your past lives. Every embarrassing moment, every triumph, every mistake—they’re all in there. And if you want to wake up, you’ve got to get through it.
- **Alex (narration)** (PROSE L3002; `LOC_S069_ALEX_LINE_04`): I hesitated, staring at the surreal structure.
- **Alex** (PROSE L3005; `LOC_S069_ALEX_LINE_05`): And if I don’t?
- **Alexa** (PROSE L3008; `LOC_S069_ALEXA_LINE_06`): Then you stay stuck. Your choice.
- **Alex (narration)** (PROSE L3011; `LOC_S069_ALEX_LINE_07`): Reluctantly, I started walking toward the palace, the air growing colder as I approached. The towering doors loomed above me, etched with shifting patterns that seemed to tell stories I couldn’t quite understand.
- **Alexa** (PROSE L3014; `LOC_S069_ALEXA_LINE_08`): Remember, Alex, the palace isn’t here to help you. It’s here to test you. And trust me, it’s not going to play nice.
- Next (proposed): 70. Hooks: none.

## Scene 70 — Memory Palace entrance — Entering the Hall of Memories
- Status: MISSING_DRAFT
- Mandatory: True; attend flag: None; prose L3017–L3032; v2 L534
- Beat: Alex enters a massive glass-and-light chamber where memories appear in floating shards. The palace begins replaying embarrassing and painful moments.
- **Alex (narration)** (PROSE L3017; `LOC_S070_ALEX_LINE_01`): The doors creaked open, revealing a shimmering hallway filled with floating memory shards. Each one pulsed with light, showing flashes of scenes from my life.
- **Alexa** (PROSE L3020; `LOC_S070_ALEXA_LINE_02`): Good luck, dreamer. You’re going to need it.
- **Alex (narration)** (PROSE L3023; `LOC_S070_ALEX_LINE_03`): I took a deep breath and stepped inside.
- **Alex (narration)** (PROSE L3026; `LOC_S070_ALEX_LINE_04`): The chamber was massive, a cathedral of glass and light. Floating shards hovered in the air, each one pulsing faintly like a heartbeat. I stepped forward cautiously, the sound of my shoes echoing in the endless space.
- **Alexa** (PROSE L3029; `LOC_S070_ALEXA_LINE_05`): Ah, the Hall of Memories. My favorite place. You’re going to love this.
- **Alex** (PROSE L3032; `LOC_S070_ALEX_LINE_06`): That’s doubtful.
- Next (proposed): 71. Hooks: none.

## Scene 71 — Memory chamber — The first memories
- Status: MISSING_DRAFT
- Mandatory: True; attend flag: None; prose L3035–L3122; v2 L539
- Beat: Alex confronts memories involving failed jobs, failed relationships, and disappointment from his mother. The dream deliberately distorts some details to make his self-doubt worse.
- **Alex (narration)** (PROSE L3035; `LOC_S071_ALEX_LINE_01`): As I moved deeper, the shards began to hum, each one showing faint images that grew clearer the closer I got. The first shard stopped me in my tracks. It showed me, standing awkwardly at a cash register.
- **Alex** (PROSE L3038; `LOC_S071_ALEX_LINE_02`): That’s the coffee shop job.
- **Alex (narration)** (PROSE L3041; `LOC_S071_ALEX_LINE_03`): The scene came to life, vivid as if it was happening all over again. I watched myself fumble with the register while an annoyed customer berated me.
- **Customer** (PROSE L3044; `LOC_S071_CUSTOMER_LINE_04`): Are you seriously this slow? How hard is it to count change?
- **Alex (narration)** (PROSE L3047; `LOC_S071_ALEX_LINE_05`): My past self stammered, apologizing profusely. The memory shifted, showing my manager pulling me aside after my shift.
- **Manager** (PROSE L3050; `LOC_S071_MANAGER_LINE_06`): Alex, this just isn’t working out. We need someone more… capable.
- **Alex (narration)** (PROSE L3053; `LOC_S071_ALEX_LINE_07`): The shard dimmed as I turned away, but another floated toward me, showing a different scene. This time, I was on a date, sitting across from a girl I barely recognized now.
- **Date Girl** (PROSE L3056; `LOC_S071_DATEGIRL_LINE_08`): I just don’t think this is going anywhere, Alex. You’re… nice, but you’re kind of all over the place.
- **Alex (narration)** (PROSE L3059; `LOC_S071_ALEX_LINE_09`): The memory twisted, her words warping as her voice grew louder.
- **Memory Voice** (PROSE L3062; `LOC_S071_MEMORYVOICE_LINE_10`): You’re a failure. You’ll always be a failure.
- **Alex** (PROSE L3065; `LOC_S071_ALEX_LINE_11`): That didn’t happen. She didn’t say that.
- **Alexa** (PROSE L3068; `LOC_S071_ALEXA_LINE_12`): Didn’t she? Are you sure?
- **Alex (narration)** (PROSE L3071; `LOC_S071_ALEX_LINE_13`): I turned to her, frustration boiling in my chest.
- **Alex** (PROSE L3074; `LOC_S071_ALEX_LINE_14`): Yes, I’m sure! She just said it wasn’t working out. That’s it.
- **Alexa** (PROSE L3077; `LOC_S071_ALEXA_LINE_15`): If you say so.
- **Alex (narration)** (PROSE L3080; `LOC_S071_ALEX_LINE_16`): Another shard floated closer, and against my better judgment, I looked. This one was worse. It showed me at home, my mom standing in the doorway of my room.
- **Mom** (PROSE L3083; `LOC_S071_MOM_LINE_17`): You’re wasting your life, Alex. Why can’t you be more like your brother?
- **Alex** (PROSE L3086; `LOC_S071_ALEX_LINE_18`): I’m trying, Mom. I really am.
- **Alex (narration)** (PROSE L3089; `LOC_S071_ALEX_LINE_19`): Her face twisted into something unrecognizable. "Trying isn’t good enough. You’ll never be good enough."
- **Mom** (PROSE L3089; `LOC_S071_MOM_LINE_20`): Trying isn’t good enough. You’ll never be good enough.
- **Alex (narration)** (PROSE L3092; `LOC_S071_ALEX_LINE_21`): The scene melted, and I stumbled back, clutching my head.
- **Alex** (PROSE L3095; `LOC_S071_ALEX_LINE_22`): This isn’t real. These aren’t real!
- **Alexa** (PROSE L3098; `LOC_S071_ALEXA_LINE_23`): Some of them are. Some of them aren’t. The fun part is figuring out which is which.
- **Alex (narration)** (PROSE L3101; `LOC_S071_ALEX_LINE_24`): I glared at her, my breathing ragged.
- **Alex** (PROSE L3104; `LOC_S071_ALEX_LINE_25`): Why are you doing this to me?
- **Alexa** (PROSE L3107; `LOC_S071_ALEXA_LINE_26`): Me? Oh, sweetheart, this is all you. I’m just here for the show.
- **Alex (narration)** (PROSE L3110; `LOC_S071_ALEX_LINE_27`): The shards began spinning faster, the memories blurring together into a chaotic whirlwind. Past failures, exaggerated rejections, outright fabrications—all of them swirled around me, tearing at my sense of reality.
- **Alex** (PROSE L3113; `LOC_S071_ALEX_LINE_28`): Stop it! Just stop!
- **Alex (narration)** (PROSE L3116; `LOC_S071_ALEX_LINE_29`): The room went silent. The shards froze in mid-air, their images flickering like dying lights.
- **Alexa** (PROSE L3119; `LOC_S071_ALEXA_LINE_30`): If you can’t handle your past, Alex, how are you going to handle your future?
- **Alex (narration)** (PROSE L3122; `LOC_S071_ALEX_LINE_31`): I dropped to my knees, staring at the ground as her words echoed in my mind. I didn’t have an answer. I wasn’t sure I even wanted one.
- Next (proposed): 72. Hooks: none.

## Scene 72 — Deeper Memory Palace corridor — The forgotten memories
- Status: MISSING_DRAFT
- Mandatory: True; attend flag: None; prose L3128–L3212; v2 L544
- Beat: Alex proceeds farther into the palace as its architecture becomes darker and more distorted.
- **Alex (narration)** (PROSE L3128; `LOC_S072_ALEX_LINE_01`): The silence pressed down on me as I knelt on the cold, glassy floor of the memory chamber. Shards of my life hovered in the air like judgmental eyes, still flickering faintly. My breathing was ragged, my thoughts a tangled mess.
- **Alexa** (PROSE L3131; `LOC_S072_ALEXA_LINE_02`): Oh, come on, Alex. You’re not going to cry, are you? We’ve got a whole palace to get through, and you’re already falling apart.
- **Alex (narration)** (PROSE L3134; `LOC_S072_ALEX_LINE_03`): I looked up at her, anger flaring in my chest.
- **Alex** (PROSE L3137; `LOC_S072_ALEX_LINE_04`): You think this is easy? Watching my worst moments play out, wondering if half of it even happened?
- **Alexa** (PROSE L3140; `LOC_S072_ALEXA_LINE_05`): I never said it was easy. But hey, you’re the one who built this place. Don’t blame me for the architecture.
- **Alex (narration)** (PROSE L3143; `LOC_S072_ALEX_LINE_06`): I pushed myself to my feet, wiping my face with the back of my hand.
- **Alex** (PROSE L3146; `LOC_S072_ALEX_LINE_07`): Fine. Let’s keep going. If this is what it takes to get out of here, then so be it.
- **Alexa** (PROSE L3149; `LOC_S072_ALEXA_LINE_08`): There’s the spirit! Let’s see how long it lasts.
- **Alex (narration)** (PROSE L3152; `LOC_S072_ALEX_LINE_09`): I started walking deeper into the chamber, the shards parting like a curtain to reveal a massive door at the far end. It was carved from dark wood, its surface etched with swirling patterns that seemed to move when I wasn’t looking directly at them.
- **Alex** (PROSE L3155; `LOC_S072_ALEX_LINE_10`): What’s behind the door?
- **Alexa** (PROSE L3158; `LOC_S072_ALEXA_LINE_11`): Memories you’ve tried really, really hard to forget. Fun ones, I’m sure.
- **Alex** (PROSE L3161; `LOC_S072_ALEX_LINE_12`): Great.
- **Alex (narration)** (PROSE L3164; `LOC_S072_ALEX_LINE_13`): I reached out to push the door open, but the moment my hand touched it, the world around me warped. The shards floated closer, circling me like vultures. They flashed rapidly, bombarding me with more scenes.
- **Alex (narration)** (PROSE L3167; `LOC_S072_ALEX_LINE_14`): I saw myself sitting in a classroom, failing a test I hadn’t studied for. The teacher’s voice droning on about not applying myself. Then another memory, of me standing in a crowded room at a party, trying to make conversation.
- **Memory Voice** (PROSE L3170; `LOC_S072_MEMORYVOICE_LINE_15`): Who invited him?
- **Alex (narration)** (PROSE L3173; `LOC_S072_ALEX_LINE_16`): I gritted my teeth. "Enough!"
- **Alex** (PROSE L3173; `LOC_S072_ALEX_LINE_17`): Enough!
- **Alex (narration)** (PROSE L3176; `LOC_S072_ALEX_LINE_18`): The shards didn’t stop. They kept spinning, the images coming faster, more distorted. My voice from countless moments echoed around me.
- **Alex** (PROSE L3179; `LOC_S072_ALEX_LINE_19`): I’m sorry.
- **Alex** (PROSE L3182; `LOC_S072_ALEX_LINE_20`): I’ll try harder.
- **Alex** (PROSE L3185; `LOC_S072_ALEX_LINE_21`): I can’t do this.
- **Alex (narration)** (PROSE L3188; `LOC_S072_ALEX_LINE_22`): The room felt like it was collapsing in on itself, the pressure building until I thought I’d shatter like the shards.
- **Alexa** (PROSE L3191; `LOC_S072_ALEXA_LINE_23`): You can fight it, Alex. Or you can let it drown you. Your choice.
- **Alex (narration)** (PROSE L3194; `LOC_S072_ALEX_LINE_24`): Her words snapped something inside me. I clenched my fists, glaring at the swirling memories.
- **Alex** (PROSE L3197; `LOC_S072_ALEX_LINE_25`): I’m not letting this define me!
- **Alex (narration)** (PROSE L3200; `LOC_S072_ALEX_LINE_26`): The shards froze, the chaotic storm halting mid-spin. For a moment, everything was still. Then, one by one, the shards began to shatter, their fragments dissolving into light.
- **Alexa** (PROSE L3203; `LOC_S072_ALEXA_LINE_27`): Well, look at you. Didn’t think you had it in you.
- **Alex (narration)** (PROSE L3206; `LOC_S072_ALEX_LINE_28`): The door creaked open slowly, revealing a staircase leading deeper into the palace.
- **Alexa** (PROSE L3209; `LOC_S072_ALEXA_LINE_29`): Next level, dreamer. Let’s see if you can keep that momentum.
- **Alex (narration)** (PROSE L3212; `LOC_S072_ALEX_LINE_30`): I didn’t reply. I was too busy trying to catch my breath. But deep down, I knew one thing: I couldn’t stop now. Not when I’d come this far.
- Next (proposed): 73. Hooks: none.

## Scene 73 — Puppetmaster chamber — Meeting the Puppetmaster
- Status: MISSING_DRAFT
- Mandatory: True; attend flag: None; prose L3218–L3293; v2 L549
- Beat: A dark version of Alex appears and argues that the real Alex is simply afraid to wake up and face reality.
- **Alex (narration)** (PROSE L3218; `LOC_S073_ALEX_LINE_01`): The deeper I descended into the Memory Palace, the more warped the architecture became. The shimmering elegance from earlier twisted into jagged edges and spiraling hallways that made my head spin. The floating shards of memory were gone now, replaced by an oppressive darkness that seemed alive, breathing.
- **Alexa** (PROSE L3221; `LOC_S073_ALEXA_LINE_02`): We’re close. I can feel it.
- **Alex** (PROSE L3224; `LOC_S073_ALEX_LINE_03`): Close to what? A headache?
- **Alex (narration)** (PROSE L3227; `LOC_S073_ALEX_LINE_04`): She didn’t answer. Instead, the air grew colder, and a voice echoed through the chamber, deep and resonant.
- **Puppetmaster** (PROSE L3230; `LOC_S073_PUPPETMASTER_LINE_05`): You shouldn’t have come this far, Alex.
- **Alex (narration)** (PROSE L3233; `LOC_S073_ALEX_LINE_06`): I froze. The voice sounded familiar—too familiar. A figure stepped out from the shadows ahead of me, its form indistinct, cloaked in a swirling, inky blackness.
- **Alex** (PROSE L3236; `LOC_S073_ALEX_LINE_07`): Who… who are you?
- **Alex (narration)** (PROSE L3239; `LOC_S073_ALEX_LINE_08`): The figure laughed, a low, mocking sound.
- **Puppetmaster** (PROSE L3242; `LOC_S073_PUPPETMASTER_LINE_09`): Don’t recognize your own voice? Your own thoughts? Your own fears? I’m you, Alex. The real you. The part of you that you bury deep down so you can pretend to be something you’re not.
- **Alex (narration)** (PROSE L3245; `LOC_S073_ALEX_LINE_10`): I clenched my fists.
- **Alex** (PROSE L3248; `LOC_S073_ALEX_LINE_11`): You’re not me. You’re just some twisted part of this dream.
- **Puppetmaster** (PROSE L3251; `LOC_S073_PUPPETMASTER_LINE_12`): Oh, but I am. I’m the part of you that knows the truth—that you’re terrified of waking up. Because waking up means facing reality, and you’d rather stay here where it’s safe. Where failure doesn’t count, and rejection doesn’t sting.
- **Alex (narration)** (PROSE L3254; `LOC_S073_ALEX_LINE_13`): I took a step back, the words gouging deeper than I wanted to admit.
- **Alexa** (PROSE L3257; `LOC_S073_ALEXA_LINE_14`): Okay, this guy’s intense. Maybe we turn around and—
- **Alex** (PROSE L3260; `LOC_S073_ALEX_LINE_15`): No! I’m not running. Not from him.
- **Alex (narration)** (PROSE L3263; `LOC_S073_ALEX_LINE_16`): The figure stepped closer, the shadows around it twisting like tendrils.
- **Puppetmaster** (PROSE L3266; `LOC_S073_PUPPETMASTER_LINE_17`): Brave words, but we both know the truth. You don’t really want to leave this place. Out there, you’re a nobody. A failure. In here, you have control. You’re the hero of your own story. Why would you give that up?
- **Alex** (PROSE L3269; `LOC_S073_ALEX_LINE_18`): Because it’s not real.
- **Puppetmaster** (PROSE L3272; `LOC_S073_PUPPETMASTER_LINE_19`): And what is real, Alex? Living in your parents’ basement? Scrambling to please people who don’t respect you? Failing over and over again?
- **Puppetmaster** (PROSE L3275; `LOC_S073_PUPPETMASTER_LINE_20`): Remember Amber’s big presentation? You strolled in late with nothing prepared and watched her dream crack in front of the investors. And Sarah—she needed you, and you didn’t show. That’s who you are out there. The guy who bails.
- **Alex (narration)** (PROSE L3278; `LOC_S073_ALEX_LINE_21`): His words hit like a arrow to the heart. Memories flashed in my mind—Amber’s face as the pitch fell apart, Sarah waiting for a call that never came, Olivia’s biting comments.
- **Puppetmaster** (PROSE L3281; `LOC_S073_PUPPETMASTER_LINE_22`): You’ve always been afraid of rejection, of not being enough. And now you’re trying to prove yourself to seven women at once? Do you even know who you are without them?
- **Alex** (PROSE L3284; `LOC_S073_ALEX_LINE_23`): Shut up!
- **Alex (narration)** (PROSE L3287; `LOC_S073_ALEX_LINE_24`): The figure laughed again, spreading its arms wide.
- **Puppetmaster** (PROSE L3290; `LOC_S073_PUPPETMASTER_LINE_25`): Face it, Alex. You don’t want to wake up. You want to stay here, where I can protect you. Where you don’t have to fail.
- **Alex (narration)** (PROSE L3293; `LOC_S073_ALEX_LINE_26`): The shadows around him surged, filling the room with an oppressive weight. I felt frozen, trapped.
- Next (proposed): 74. Hooks: none.

## Scene 74 — Puppetmaster chamber — Alex refuses to surrender
- Status: MISSING_DRAFT
- Mandatory: True; attend flag: None; prose L3296–L3320; v2 L554
- Beat: Alex challenges the Puppetmaster's argument and insists that he would rather face an uncertain real life than remain trapped inside a comfortable fantasy.
- **Alexa** (PROSE L3296; `LOC_S074_ALEXA_LINE_01`): Snap out of it, Alex! He’s lying!
- **Alex (narration)** (PROSE L3299; `LOC_S074_ALEX_LINE_02`): I looked at her, then back at the Puppetmaster.
- **Alex** (PROSE L3302; `LOC_S074_ALEX_LINE_03`): Maybe I have failed. Maybe I’ve been afraid. But I’m not staying here. Not with you.
- **Alex (narration)** (PROSE L3305; `LOC_S074_ALEX_LINE_04`): The figure’s smirk faltered, the shadows quivering.
- **Puppetmaster** (PROSE L3308; `LOC_S074_PUPPETMASTER_LINE_05`): You can’t escape me. I’m you. Wherever you go, I’ll be there.
- **Alex** (PROSE L3311; `LOC_S074_ALEX_LINE_06`): Maybe. But I’m done letting you control me.
- **Alex (narration)** (PROSE L3314; `LOC_S074_ALEX_LINE_07`): I charged forward, the shadows clawing at me as I moved. My heart pounded, every step feeling heavier, but I didn’t stop. I couldn’t.
- **Puppetmaster** (PROSE L3317; `LOC_S074_PUPPETMASTER_LINE_08`): You’ll regret this, Alex! You’re nothing without me!
- **Alex (narration)** (PROSE L3320; `LOC_S074_ALEX_LINE_09`): I didn’t respond. I just kept moving, my focus locked on the faint light beyond him. I didn’t know what was waiting for me, but I knew I had to reach it.
- Next (proposed): 75. Hooks: none.

## Scene 75 — Puppetmaster chamber — Lily's appearance
- Status: MISSING_DRAFT
- Mandatory: True; attend flag: None; prose L3326–L3401; v2 L559
- Beat: Lily appears as a reassuring presence and encourages Alex to continue. Her faith in him weakens the Puppetmaster's influence.
- **Alex (narration)** (PROSE L3326; `LOC_S075_ALEX_LINE_01`): The shadows had swallowed the room, twisting and writhing like living things. I was exhausted, battered, and bruised from the fight against the Puppetmaster. Every time I thought I’d struck a blow, he came back stronger, his taunts sharper.
- **Puppetmaster** (PROSE L3329; `LOC_S075_PUPPETMASTER_LINE_02`): You’re slowing down, Alex. What’s the matter? Running out of willpower?
- **Alex (narration)** (PROSE L3332; `LOC_S075_ALEX_LINE_03`): I leaned against the jagged edge of a cracked pillar, breathing hard. My fists clenched at my sides, but I couldn’t deny the doubt creeping in.
- **Alex** (PROSE L3335; `LOC_S075_ALEX_LINE_04`): Maybe he’s right. Maybe I can’t do this.
- **Alex (narration)** (PROSE L3338; `LOC_S075_ALEX_LINE_05`): The air grew colder, and the shadows loomed closer, whispering in voices I couldn’t place. The light I had been chasing seemed farther away than ever, flickering faintly in the distance.
- **Puppetmaster** (PROSE L3341; `LOC_S075_PUPPETMASTER_LINE_06`): Why fight it? Stay here with me. You’ll never have to face rejection, failure, or disappointment again. Isn’t that what you really want?
- **Alex (narration)** (PROSE L3344; `LOC_S075_ALEX_LINE_07`): I closed my eyes, gripping the edges of the pillar tighter.
- **Alex** (PROSE L3347; `LOC_S075_ALEX_LINE_08`): I just… I just want it to stop.
- **Alex (narration)** (PROSE L3350; `LOC_S075_ALEX_LINE_09`): Suddenly, warmth spread through my hand, gentle but firm. Startled, I opened my eyes to see a figure standing beside me. Her face was soft, kind, and unmistakably familiar.
- **Lily** (PROSE L3353; `LOC_S075_LILY_LINE_10`): You don’t have to fight this alone, Alex.
- **Alex (narration)** (PROSE L3356; `LOC_S075_ALEX_LINE_11`): Her voice was steady, filled with quiet strength. She smiled at me, her expression glowing with reassurance.
- **Alex** (PROSE L3359; `LOC_S075_ALEX_LINE_12`): Lily? How… how are you here?
- **Lily** (PROSE L3362; `LOC_S075_LILY_LINE_13`): That doesn’t matter. What matters is that you keep going. You’ve come too far to give up now.
- **Alex (narration)** (PROSE L3365; `LOC_S075_ALEX_LINE_14`): The Puppetmaster’s laughter faltered, replaced by a low growl.
- **Puppetmaster** (PROSE L3368; `LOC_S075_PUPPETMASTER_LINE_15`): Don’t listen to her. She’s just another fragment of your mind, Alex. A distraction. She doesn’t even exist.
- **Alex (narration)** (PROSE L3371; `LOC_S075_ALEX_LINE_16`): Lily ignored him, her hand tightening around mine.
- **Lily** (PROSE L3374; `LOC_S075_LILY_LINE_17`): You’re stronger than this, Alex. You’ve always been stronger than you think. I see that in you.
- **Alex (narration)** (PROSE L3377; `LOC_S075_ALEX_LINE_18`): Her words cut through the darkness like a beacon. I wanted to believe her, to hold onto that warmth and reassurance.
- **Alex** (PROSE L3380; `LOC_S075_ALEX_LINE_19`): What if… what if I fail again? What if I wake up and nothing changes?
- **Lily** (PROSE L3383; `LOC_S075_LILY_LINE_20`): Then you try again. And again. Because that’s what life is, Alex. It’s messy and hard, but it’s worth it. You’re worth it.
- **Alex (narration)** (PROSE L3386; `LOC_S075_ALEX_LINE_21`): The shadows around us hissed, writhing as if in pain. The Puppetmaster lunged forward, his form growing monstrous and jagged.
- **Puppetmaster** (PROSE L3389; `LOC_S075_PUPPETMASTER_LINE_22`): No! He belongs to me!
- **Alex (narration)** (PROSE L3392; `LOC_S075_ALEX_LINE_23`): Lily stepped in front of me, shielding me with an unexpected fierceness.
- **Lily** (PROSE L3395; `LOC_S075_LILY_LINE_24`): You don’t control him. Not anymore.
- **Alex (narration)** (PROSE L3398; `LOC_S075_ALEX_LINE_25`): Her presence seemed to weaken him, the shadows shrinking away from her light.
- **Puppetmaster** (PROSE L3401; `LOC_S075_PUPPETMASTER_LINE_26`): Alex, think about it! Out there, you’re nothing. In here, you can be everything you’ve ever wanted.
- Note: v2 canon correction: Lily appears as a light-form ally/summon, not a second player turn and not a waking romance choice. No affinity wheel.
- Next (proposed): 76. Hooks: none.

## Scene 76 — Puppetmaster chamber — Defeating the Puppetmaster
- Status: MISSING_DRAFT
- Mandatory: True; attend flag: None; prose L3404–L3419; v2 L565
- Beat: Alex rejects the belief that his failures define him. The Puppetmaster dissolves, and the dream begins collapsing around Alex.
- **Alex (narration)** (PROSE L3404; `LOC_S076_ALEX_LINE_01`): I stepped forward, Lily still holding my hand.
- **Alex** (PROSE L3407; `LOC_S076_ALEX_LINE_02`): I’d rather be something real than everything fake.
- **Alex (narration)** (PROSE L3410; `LOC_S076_ALEX_LINE_03`): The Puppetmaster let out a deafening roar as his form dissolved into smoke, the darkness lifting. The light in the distance grew stronger, enveloping the room in warmth and clarity.
- **Alex (narration)** (PROSE L3413; `LOC_S076_ALEX_LINE_04`): Lily turned to me, her smile soft but proud.
- **Lily** (PROSE L3416; `LOC_S076_LILY_LINE_05`): It’s time to wake up, Alex.
- **Alex (narration)** (PROSE L3419; `LOC_S076_ALEX_LINE_06`): Before I could respond, the light consumed everything, and the world around me began to fade.
- **Combat hook**: combat_or_scripted_defeat `puppetmaster`. Puppetmaster dissolves after Alex refuses and Lily (light-form ally, not a waking romance wheel or a second player turn — v2 canon correction at scene 75) stands with him. Do not invent a second affinity wheel here. Real Alex (F5) is the scene 43 hook, not this fight.
- Next (proposed): 77. Hooks: combat_or_scripted_defeat:puppetmaster.

## Scene 77 — Alex's bedroom — Awakening
- Status: MISSING_DRAFT
- Mandatory: True; attend flag: None; prose L3425–L3446; v2 L570
- Beat: Alex wakes back in his bedroom after the Memory Palace. Alexa reminds him that he has a real life waiting for him.
- **Alex (narration)** (PROSE L3425; `LOC_S077_ALEX_LINE_01`): I woke up with a sharp gasp, my lungs pulling in air like I’d been drowning. My room came into focus slowly—the familiar posters on the wall, the cluttered desk, and the faint hum of my computer. It was all painfully real.
- **Alexa** (PROSE L3428; `LOC_S077_ALEXA_LINE_02`): Well, welcome back to the land of the living. You look like a zombie, but hey, progress.
- **Alex (narration)** (PROSE L3431; `LOC_S077_ALEX_LINE_03`): I groaned, sitting up and rubbing my eyes.
- **Alex** (PROSE L3434; `LOC_S077_ALEX_LINE_04`): Was all that… real? Or just some weird dream?
- **Alexa** (PROSE L3437; `LOC_S077_ALEXA_LINE_05`): Does it matter? You’re here now. And, might I add, you’ve got a lot of catching up to do. Clock’s ticking, basement dweller.
- **Alex (narration)** (PROSE L3440; `LOC_S077_ALEX_LINE_06`): I glanced at my phone on the nightstand. Twelve hours had passed, but the world outside hadn’t slowed down. Notifications flooded the screen—texts from Amber, Sarah, and Jess, reminders of promises I’d made.
- **Alex** (PROSE L3443; `LOC_S077_ALEX_LINE_07`): No rest for the wicked.
- **Alex (narration)** (PROSE L3446; `LOC_S077_ALEX_LINE_08`): I dragged myself out of bed, every muscle in my body feeling like lead. The memory of the Dream Factory and the Memory Palace lingered in the back of my mind, but I didn’t have time to dwell on it.
- Next (proposed): act2_end_handoff_s078 (Act III starts at scene 78). Hooks: none.

## Open questions

1. Optional (stone staging, GM default already set): should dream access wait until Act I ends (after scene 37)? That would remove Act I dungeon play. GM default (R3): keep live sleep_gate access; scene 38 plays on the first entry, and Act II's later dream beats (42 onward) are ordered by Act II progress.
2. Optional (deferred 57 variant): the skip-table 'extra -' if 50 was also skipped has no number, so it is correctly not scored. Only a user number would make it score. Deferral of the 57 and 64 spoken variants is OK (R6) and does not block the handoff.
