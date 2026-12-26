# 05 — The "3 skipped beats" (v1)

Game: Windy City Dreams. Repo audited @ `e0deed0ad070c01a47498d65953392c499b62b60`.

## Identification

**Scenes 43, 44, 45** (43 Real Alex fight prose, 44 Reality door, 45 white-light threshold). Confidence: **probable, not confirmed**.

The phrase "3 skipped beats" does not appear in the repo, its 3 commits, its docs, or the local WCD story-health notes. The identification rests on:
- GDD.md L53: "Scenes 43–45 are not built." (43 Real Alex fight prose, 44 Reality door, 45 white-light threshold).
- act2_v1_1b/wcd_act2_script.v1_1b.json: scenes 43, 44, 45 are scripted (32, 25 and 4 lines) with live_node null.
- Repo src/game/scenes.ts GROK_SCENES maps mirror_gate to 42 and nothing to 43, 44 or 45; the repo has no act2-v11a.ts.
- Later local staged trees (/workspace/act2_v11a_aff_sim, /workspace/tsim_new) map real_alex_gate to 43 but say: "Scene 43 (Real Alex) prose chain is DEFERRED: the 32 lines sit in ACT2_LINES, but nothing auto-opens real_alex_gate" (act2-v11a.ts L125-128, ACT2_SCENE_43_ENTRY_HOOKED = false).
- Repo text search for "Reality", "blinding", "white light" finds no story node for the door or threshold.

Other candidates checked:
- Turn-away skips (Olivia 198-199, Amber 203-204) are pairs, not three.
- Scene 184 has no beat, and the beats file has 292 beats, so no three beats are missing from canon.
- No GitHub issues, PRs or other branches exist on the repo (checked Dec 24, 2026).

**Ask:** Please confirm with Muse/Gabriel that "3 skipped beats" means scenes 43-45.

## Why they were skipped

The old Act I build ended at the Mirror fight (GDD L53). The 5-floor grid Factory (Oct 25) added the Real Alex fight on F5 as combat only; the prose chain for 43 and the narrative exit scenes 44-45 were deferred and never wired, so after F5 the player returns to the crossroads with only a journal epilogue.

## Resolution spec (all lines verbatim from canon prose via act2_v1_1b)

### Scene 43 — node `real_alex_gate (+ chained real_alex_gate_2 ...)`

- Trigger: entering Factory F5, before the Real Alex fight; if the fight is lost, the prose is not replayed on retry (proposal)
- After: fight real-alex; on win attend scene 43
- grokScene: `/^real_alex_gate(_\d+)?$/ -> 43`

32 lines:
- **narr**: The Real Alex closed in, and I barely had time to duck before he swung at me. His fist grazed my shoulder, sending a shockwave through my body that left me staggering. This wasn’t just some psychological battle—this guy had weight, power.  _(PROSE L1759)_
- **alexa**: Uh, yeah, heads up: this version of you fights dirty. Good luck with that!  _(PROSE L1762)_
- **alex**: You’re supposed to help me, not narrate!  _(PROSE L1765)_
- **narr**: I rolled to the side as he came at me again, his movements sharp and calculated. It was like he knew every move I was going to make before I made it.  _(PROSE L1768)_
- **real_alex**: You really think you can beat me? I am you. I know all your weaknesses, all your doubts. Face it—you’re nothing without me.  _(PROSE L1771)_
- **narr**: His voice was venomous, each word cutting deeper than the last. He lunged again, but this time, I held my ground. I ducked under his punch and shoved him back with all my strength.  _(PROSE L1774)_
- **alex**: You don’t define me! I’m not staying here, no matter what you say!  _(PROSE L1777)_
- **real_alex**: Bold words for someone who’s never followed through on anything. Remember every job that sent you home after a week? Or how you wanted to quit halfway up Jess’s hill? Even Olivia knows. You’re drifting. You’re nothing but a coward.  _(PROSE L1780)_
- **narr**: I froze, his words hitting me harder than his fists ever could.  _(PROSE L1783)_
- **alexa**: Hey, focus! He’s trying to mess with your head—don’t let him!  _(PROSE L1786)_
- **alex**: Easier said than done!  _(PROSE L1789)_
- **narr**: He grinned, sensing the hesitation.  _(PROSE L1792)_
- **real_alex**: You’re weak, indecisive. You think running to Riley’s little adventures or hiding behind Jess’s discipline is going to fix you? Face it, Alex—you don’t even know who you are.  _(PROSE L1795)_
- **narr**: Something inside me snapped.  _(PROSE L1798)_
- **alex**: I may not know who I am yet, but I know who I don’t want to be. And I don’t want to be you!  _(PROSE L1801)_
- **narr**: I charged at him, throwing a punch that actually connected. He stumbled back, clutching his jaw, and for the first time, I saw a flicker of doubt in his eyes.  _(PROSE L1804)_
- **real_alex**: Lucky shot.  _(PROSE L1807)_
- **alexa**: That’s the spirit! Keep it up, champ!  _(PROSE L1810)_
- **narr**: He came at me again, but this time, I was ready. I dodged his swings, my movements fueled by something more than adrenaline. It was anger, yes, but also frustration.  _(PROSE L1813)_
- **alex**: You’re wrong about me. I’ve made mistakes, but that doesn’t mean I’m stuck. I can change. I will change!  _(PROSE L1816)_
- **narr**: Each word gave me strength, and when he swung again, I ducked and countered with a blow to his chest. He stumbled, the cracks in his confident facade growing wider.  _(PROSE L1819)_
- **real_alex**: You can’t escape this place. You’re as much a prisoner as I am.  _(PROSE L1822)_
- **alex**: Maybe I was, but not anymore. You don’t control me.  _(PROSE L1825)_
- **narr**: With one final push, I shoved him into one of the cracked mirrors. The glass shattered, and his image fragmented into a thousand tiny pieces. He screamed, his voice echoing as the shards dissolved into nothingness.  _(PROSE L1828)_
- **narr**: The room began to shift, the oppressive weight lifting. The other version of me faded into the shadows, his voice growing distant until there was only silence.  _(PROSE L1831)_
- **alexa**: Well, look at you, Mr. Hero. Didn’t think you had it in you  _(PROSE L1834)_
- **narr**: I dropped to my knees, exhausted.  _(PROSE L1837)_
- **alex**: Is it over?  _(PROSE L1840)_
- **alexa**: Oh, please. This is just the beginning. But hey, you took down your biggest critic—that’s progress. Now get up. We’ve still got a factory to explore.  _(PROSE L1843)_
- **narr**: I groaned, forcing myself to stand. The hallway ahead stretched into darkness, but this time, I wasn’t afraid.  _(PROSE L1846)_
- **alex**: Let’s finish this.  _(PROSE L1849)_
- **narr**: And with that, I stepped forward, ready to face whatever came next.  _(PROSE L1852)_

### Scene 44 — node `reality_door (+ chained)`

- Trigger: after Real Alex is beaten on F5, before leaving the hall
- grokScene: `/^reality_door(_\d+)?$/ -> 44`
- Canon §2: the Reality door is an exit, a scene choice, not a flee command. The prose resolves it as Alex opening the door (L1930-1933); no new branch is proposed.

25 lines:
- **narr**: I walked deeper into the Dream Factory, the walls closing in around me. The air grew heavier with every step, like the factory itself didn’t want me to leave. Then, after what felt like hours, I saw it: a door. It was plain, unassuming, with the word Reality engraved in bold, clean letters.  _(PROSE L1858)_
- **alexa**: Well, there it is. The big finale. You made it  _(PROSE L1861)_
- **narr**: I hesitated, staring at the door. It didn’t feel real, but then again, nothing here had.  _(PROSE L1864)_
- **alex**: That’s it? I just walk through, and I wake up?  _(PROSE L1867)_
- **narr**: Alexa let out a sharp, mocking laugh.  _(PROSE L1870)_
- **alexa**: Oh, sweet summer child. Do you really think it’s that simple? Nah, this door could lead anywhere. Back to the real world? Sure. Or maybe into another layer of this dream, a place even worse than here. Maybe it’s a fake reality, where everything feels real, but you’re still trapped. Who knows?  _(PROSE L1873)_
- **narr**: Her words chilled me. I looked back at the factory behind me. The strange, industrial world stretched infinitely, full of the chaotic, surreal madness I’d fought through to get here.  _(PROSE L1876)_
- **alex**: What happens if I stay here?  _(PROSE L1879)_
- **alexa**: Stay? Hah. You’d get to be the king of your own little dream world. No risks, no pain, no uncertainty. But also? No progress. You’d just be... stuck. Forever.  _(PROSE L1882)_
- **narr**: I stared at the door, my hand hovering over the handle. My heart pounded in my chest, the weight of the decision crushing me.  _(PROSE L1885)_
- **alex**: So, it’s either stay here where I’m in control, or take the risk and open the door to... whatever’s on the other side.  _(PROSE L1888)_
- **alexa**: Bingo. You’ve finally caught up, Einstein.  _(PROSE L1891)_
- **narr**: I clenched my jaw, the doubt creeping in like a slow poison.  _(PROSE L1894)_
- **alex**: What if the other side isn’t real? What if I just end up in another nightmare? Or worse, what if I wake up and my life hasn’t changed at all?  _(PROSE L1897)_
- **narr**: Alexa’s tone softened, just a little.  _(PROSE L1900)_
- **alexa**: That’s the thing about life, isn’t it? You never know. You can sit here, controlling everything in this dream world, or you can take a leap. But you can’t have both.  _(PROSE L1903)_
- **narr**: I turned away from the door, pacing as my thoughts raced. The factory wasn’t great, but at least I understood it. Here, I could control things. I could shape the dream, make it comfortable. I wouldn’t have to face the uncertainty, the rejection, the endless struggle of real life.  _(PROSE L1906)_
- **narr**: But wasn’t that what got me here in the first place? Running from everything? Avoiding the risks, the challenges, the possibility of failure?  _(PROSE L1909)_
- **narr**: I stopped pacing and stared at the door again. My reflection in its polished surface looked different—stronger, maybe. Or maybe I was just imagining things.  _(PROSE L1912)_
- **alexa**: Clock’s ticking, Alex. Make a choice. Stay safe, or take the plunge.  _(PROSE L1915)_
- **narr**: I reached out and placed my hand on the doorknob. My grip tightened as my chest tightened with it.  _(PROSE L1918)_
- **alex**: What if... what if this is just another way to fail?  _(PROSE L1921)_
- **alexa**: And what if it’s not? Look, if you want my opinion—which I’m sure you don’t—it’s better to risk failure than sit here pretending everything’s fine. But hey, it’s your life. Or dream. Whatever.  _(PROSE L1924)_
- **narr**: I closed my eyes, letting out a long, shaky breath.  _(PROSE L1927)_
- **alex**: I’ve been hiding for too long. If I don’t open this door, I’ll always wonder. And I’m tired of wondering.  _(PROSE L1930)_

### Scene 45 — node `white_light (+ chained)`

- Trigger: straight after 44
- grokScene: `/^white_light(_\d+)?$/ -> 45`

4 lines:
- **narr**: With that, I turned the knob. The door creaked open, revealing a blinding white light.  _(PROSE L1933)_
- **alexa**: Well, well. Look at you, growing a spine. Good luck, Alex. You’re gonna need it.  _(PROSE L1936)_
- **narr**: I stepped through, the light swallowing me whole.  _(PROSE L1939)_
- **narr**: And then... nothing. Silence.  _(PROSE L1942)_

### Scene 46 — node `factory_awaken`

- Trigger: after 45, in the basement
- Scene 46 is not one of the three, but it follows directly; listed so the chain has its canon end. mom_after in the repo is not scene 46.

26 lines:
- **narr**: I gasped awake, sitting bolt upright in my bed—or rather, the couch in my parents' basement. My heart raced as if I’d just run a marathon. My clothes were damp with sweat, sticking uncomfortably to my skin. I looked around, the dim, familiar glow of my laptop screen casting a weak light on the walls. The room smelled of stale air and old pizza.  _(PROSE L1948)_
- **narr**: I was home.  _(PROSE L1951)_
- **alex**: I made it back...?  _(PROSE L1954)_
- **narr**: My eyes darted to the clock on my laptop. It was 8:13 p.m. I stared at it for a moment, trying to process.  _(PROSE L1957)_
- **alex**: Wait. It’s been twelve hours?!  _(PROSE L1960)_
- **narr**: I rubbed my face, trying to shake off the lingering haze of the dream. Or was it a nightmare? Whatever it was, it didn’t feel like something I’d just imagined. It had weight, meaning. My head throbbed, the echoes of the factory still vivid in my mind.  _(PROSE L1963)_
- **narr**: From upstairs, I heard my mom’s voice calling down.  _(PROSE L1966)_
- **mom**: Alex! Dinner’s ready! You’ve been down here all day—are you even alive?  _(PROSE L1969)_
- **narr**: I groaned, dragging myself to my feet.  _(PROSE L1972)_
- **alex**: Yeah, I’m alive. Barely.  _(PROSE L1975)_
- **narr**: As I shuffled toward the stairs, a strange sensation made me stop. It wasn’t pain exactly, but more like a presence. I looked down at my hand—and froze.  _(PROSE L1978)_
- **narr**: There, resting in my palm, was a small, glimmering stone.  _(PROSE L1981)_
- **alexa**: Well, well. Look who’s back in the real world  _(PROSE L1984)_
- **narr**: I almost dropped her in shock.  _(PROSE L1987)_
- **alex**: Alexa?!  _(PROSE L1990)_
- **alexa**: The one and only. Thought you’d gotten rid of me, didn’t you?  _(PROSE L1993)_
- **narr**: I stared at her, the smooth, glowing surface pulsing faintly like a heartbeat.  _(PROSE L1996)_
- **alex**: How... how are you here? I thought you were part of the dream.  _(PROSE L1999)_
- **alexa**: Oh, sweetie. You really think something like me could just vanish? I’m part of you now. Lucky you.  _(PROSE L2002)_
- **narr**: I ran my hand through my hair, pacing in a small circle.  _(PROSE L2005)_
- **alex**: This isn’t happening. This can’t be real. Maybe I’m still dreaming?  _(PROSE L2008)_
- **alexa**: You’re not dreaming, genius. This is reality. Or at least, your version of it. But don’t worry—I’m here to keep things interesting.  _(PROSE L2011)_
- **mom**: Alex! Dinner’s getting cold!  _(PROSE L2014)_
- **narr**: I shoved Alexa into my pocket, my pulse racing.  _(PROSE L2017)_
- **alex**: This is insane. You’re insane.  _(PROSE L2020)_
- **alexa**: Maybe. But you’ll thank me later. Now go eat before your mom starts a search party.  _(PROSE L2023)_

## Rules
- All four scenes are mandatory.
- No dialogue wheels (dream scenes; Act II README: 31 no-wheel scenes).
- No affinity changes.
- All lines verbatim from WCD_Story_Prose.txt via act2_v1_1b; no new lines needed.
- Attendance: chained ids must map through <node>_<digits>.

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
