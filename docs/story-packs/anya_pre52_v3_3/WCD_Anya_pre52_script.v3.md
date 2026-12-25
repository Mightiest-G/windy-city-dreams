# WCD Anya pre-52 script v2: Anya's scenes before 52, the 52 gate, the turn-away and N5

**Status: v2, FOR GAME MASTER RE-REVIEW (the v1 review fixes are applied; see CHANGES). Not sent to Bug Triage.** Windy City Dreams only. Nothing in the user's originals changed. Parts 1 and 2 are **verbatim copies** of the approved Act I v4.2b (scenes 4, 9, 14, 20, 29) and Act II v1.1b (scene 52) text, keys and values; this package adds only the notes in bold, the gate, the turn-away, the N5 outcome table, and the 3 ADAPTED lines (user-approved, Part 4).

Why this package exists: the scene-52 home gate is Anya >= +20 (user-locked). In the staged build (rc7-act2-v11a) Anya has no scene before 52, so she would arrive at 0 there (the older rc7-city-fix2 tree is different: up to 16 and no gate). The five scenes below are what puts her at 48 on canon (max 60, positive floor 30). The numbers are in `ANYA_AFFINITY_LEDGER_v3.md`.

## Part 1: Anya before 52 (copied from v4.2b)

## Scene 4: West Side bar — Anya's "gig"  ·  `act1_s004`
- Mandatory; attendance flag: —. Sources: WCD_Scene_List_293.txt row 4; WCD_Story_Beats.txt L22; v2 L62; **WCD_Story_Prose.txt L211-232**.
- Beat: Alex attends Anya's band's loose interpretation of a performance. The musicians spend as much time hanging out and talking astrology as they do actually playing music.
- Status: FOR GAME MASTER REVIEW; handoff: true.

**Script**
- *Alex (narration)*: Anya was the chillest of them all, and when I say chill, I mean she was too laid-back for her own good. She invited me to one of her band’s "gigs" in a dingy bar on the West Side.  `PROSE L211`
- **Anya**: You comin’ tonight? It’s like, no pressure or anything. We might play. We might not.  `PROSE L214 (edited excerpt: comma before tag changed to period)` ⟨EDITED EXCERPT⟩

**WHEEL: Anya** (v2 L66; canon witty)

| Flavor | Score | Alex says | Source | Her reaction |
|---|---|---|---|---|
| ★ Witty (rec) | +10 | Wait, you might not play at your own gig? | PROSE L217 | Anya: Yeah, man. Sometimes we just vibe instead. `PROSE L220` |
| Deflect | +7 | No pressure? Say less. I'll be there. | ADAPTED ⟨ADAPTED⟩ | Anya: Right on. Come as you are, man. `ADAPTED` |
| Empathetic | +4 | I'll come. Sounds like it means a lot to you. | ADAPTED ⟨ADAPTED⟩ | Anya: It's not about meaning, it's about feeling. But yeah. Thanks. `ADAPTED` |
| Flirt | +0 | I'd come just to watch you not play. | ADAPTED ⟨ADAPTED⟩ | Anya: Ha. Weird compliment. I'll take it. `ADAPTED` |
| Sigma | -4 | Maybe. I'll see if I'm free. | ADAPTED ⟨ADAPTED⟩ | Anya: Cool, whatever flows. `ADAPTED` |
| Direct | -7 | So it's more of a hobby thing than an actual band? | ADAPTED ⟨ADAPTED⟩ | Anya: ...It's a band, man. We just don't do it the boring way. `ADAPTED` |
| Aggressive | -10 | If you're not even gonna play, why waste my night? | ADAPTED ⟨ADAPTED⟩ | Anya: Whoa. Bad energy. Come anyway, maybe it'll wash off. `ADAPTED` |

*After the wheel:*
- *Alex (narration)*: When I showed up, her band spent more time drinking beer and talking about astrology than actually performing. I just sat there, watching them "vibe," trying to figure out what my role was supposed to be in all this.  `PROSE L223`
- **Alex**: So, when does the music happen?  `PROSE L226`
- **Anya**: Music is happening all the time, Alex. You just gotta feel it.  `PROSE L229`
- *Alex (narration)*: Whatever that meant.  `PROSE L232`
- Note: Direct is written as calling the band a hobby, the case v2 L67 scores -7.
- Next (proposed): act1_s005. Hooks: first meeting: attendScene(save, 4, ["anya"]) + flag anya_met (verified pattern: links.ts L386 `${who}_met`); wheel: Line.wheel { scene: 4 } -> applyAffinity(save, "anya", "flavor", raw, {scene:4, flavor}) (dialogue.ts)

**Package notes (not part of the v4.2b text)**

- Live node: `anya_gig` (new). NEW LIVE NODE (no node for this scene in the live build).
- Attendance: mandatory (first meeting); opens from MEET.anya; sets anya_met if not already set. Affinity: wheel only (no pop-up).
- Trigger: Scene 4 opens with her invite in the scene itself (L211 narration, L214 Anya). No phone text needed. Repoint MEET.anya from anya_meet to scene 4 as Act II v1.1a already ruled (LIVE_REPLACEMENT_PACKAGE_v1_1a, "MEET.anya").
- On finish: flag anya_gig_done, flag anya_gig off, slot.

---

## Scene 9: Lakefront — Anya's relaxed hangout  ·  `act1_s009`
- Skippable; attendance flag: date. Sources: WCD_Scene_List_293.txt row 9; WCD_Story_Beats.txt L52; v2 L101; **WCD_Story_Prose.txt L364-376**.
- Beat: Alex meets Anya by the lake while she plays guitar and talks about feeling connected to the universe. Her laid-back outlook gives Alex a brief escape from his increasingly hectic life.
- Status: FOR GAME MASTER REVIEW; handoff: true.
- **Gate**: secondDate for Anya >= 0, read just BEFORE the scene (value LOCKED (user, Oct 18); scene id = Game Master ruling Oct 18 (user may override); GATES_ENFORCED is empty in build [STALE in the v4.2b source: second-date >= 0 is enforced for all seven women since rc7-affinity-raw]). **On fail: SKIP the date** (USER DECISION Nov 15, 2026: a failed second-date gate skips that date.) Route: junction j009: edge GATEFAIL_9 (need anya_affinity < 0) goes straight to j010; ATTEND_9 and SKIP_9 need anya_affinity >= 0. No no-show penalty, no offscreen line, counts as skipped, not a Leave.

**Script**
- *Alex (narration)*: Anya kept things easy. She messaged me about some chill hangout her band was doing at the lakefront. She was sprawled out on a blanket, guitar in hand, strumming aimlessly when I arrived.  `PROSE L364`
- **Anya**: You ever just… like, feel the universe, man?  `PROSE L367`

**WHEEL: Anya** (v2 L105; canon deflect)

| Flavor | Score | Alex says | Source | Her reaction |
|---|---|---|---|---|
| Witty (rec) | +10 | Only when the Wi-Fi goes out. Then it's just me and the void. | ADAPTED ⟨ADAPTED⟩ | Anya: Ha! See, the void's a vibe too, man. `ADAPTED` |
| ★ Deflect | +7 | Not sure I’ve ever felt anything that deep. | PROSE L370 | Anya: You should try. Everything’s connected, you know? `PROSE L373` / Alex (narr): I nodded, not entirely sure what she meant but figuring it was better to just go with it. I wasn’t gonna pretend like I understood her, but there was something about her carefree vibe that made the stress melt away for a bit. `PROSE L376` |
| Empathetic | +4 | Not really. But I like how you see it. | ADAPTED ⟨ADAPTED⟩ | Anya: That's how it starts, man. `ADAPTED` |
| Flirt | +0 | Right now? Yeah. Kinda feeling something. | ADAPTED ⟨ADAPTED⟩ | Anya: Heh. Easy there. `ADAPTED` |
| Sigma | -4 | Nah. I'm more of a feet-on-the-ground guy. | ADAPTED ⟨ADAPTED⟩ | Anya: Feet on the ground is how you miss the sky. `ADAPTED` |
| Direct | -7 | Shouldn't the band be practicing instead of just hanging out? | ADAPTED ⟨ADAPTED⟩ | Anya: We are practicing. Practicing being. Whatever, man. `ADAPTED` |
| Aggressive | -10 | The universe? Come on, that's nonsense. | ADAPTED ⟨ADAPTED⟩ | Anya: Okay. That's a heavy wall you got up. `ADAPTED` |
- ⟦END POP-UP (Stay/Leave)⟧ Stay on the blanket a while +5; Leave early -15. Dismiss: no change. Canon path: Stay.
- No-show (if skipped): -15 raw with Anya (v2 L111; raw -15, not scaled (endings.data.ts NO_SHOW_SCALED=false)).

- Next (proposed): act1_s010; if skipped: next scene in list order (time-skip stops before each mandatory scene, GDD 7.2(e)). Offscreen: Anya vibes at the lakefront without him; 'universe missed you, man' — mild hurt. [source: wcd-skippable-scenes-and-true-path.md §2 (Story Editor design text, not prose canon)]. Hooks: skippable: attendScene(save, 9, [focus]) on attend (endings.ts L163, tally.skippableAttended); Leave: applyAffinity(kind "leave") + countLeave(tally, day) (endings.ts L44); wheel: Line.wheel { scene: 9 } -> applyAffinity(save, "anya", "flavor", raw, {scene:9, flavor}) (dialogue.ts); no-show if skipped: applyAffinity(kind "noshow", -15) (dialogue.gen noShow=true)

**Package notes (not part of the v4.2b text)**

- Live node: `anya_lake` (new). NEW LIVE NODE (no node for this scene in the live build).
- Attendance: date. Affinity: wheel, then end pop-up (Stay +5 / Leave -15 / dismiss 0). No-show: -15 once if the invite is accepted and the date is then missed (burnout or day-deadline expiry) after the gate passed; below 0 the expiry is a gate skip instead (no -15, R2); none when the gate failed; none if the invite is never accepted (live-engine precedent, question UQ-1).
- Phone beat `anya_lake_invite` (phone beat after anya_gig_done):
  - Incoming (Anya): `LOC_S009_ANYA_INVITE_01` **NEW ADAPTED**: "Band hangout at the lakefront. You in, man?"
  - Reply (Alex): `LOC_S009_ALEX_ACCEPT_01` **NEW ADAPTED**: "I'm in."
  - Gate: secondDate >= 0 read when Alex enters the scene (the existing engine path: store.openTalk -> enterGateScene, scene 9 mapped to anya_lake). Fail: banner "Second date skipped.", applyGateSkip, anya_lake closed as done, no no-show (also none at a later burnout). The v4.2b gate note above says GATES_ENFORCED is empty; that predates rc7-affinity-raw, where secondDate is now enforced for all seven women.
- On finish: flag anya_lake_done, flag anya_lake off, clearDate anya, slot.

---

## Scene 14: Lakefront art session — Anya's "paint the universe" idea  ·  `act1_s014`
- Skippable; attendance flag: —. Sources: WCD_Scene_List_293.txt row 14; WCD_Story_Beats.txt L82; v2 L146; **WCD_Story_Prose.txt L544-565**.
- Beat: Anya brings Alex to an improvised art session by the lake. Alex tries to paint while Anya encourages him to stop worrying about doing things perfectly.
- Status: FOR GAME MASTER REVIEW; handoff: true.

**Script**
- *Alex (narration)*: Anya’s vibe, as usual, was completely different. She called me one afternoon, asking if I wanted to help her and her bandmates "paint the universe." Whatever that meant.  `PROSE L544`
- **Alex**: Paint the universe?  `PROSE L547`
- **Anya**: Yeah, we got a bunch of canvases and some spray paint. We’re gonna make art. No rules. No limits.  `PROSE L550`
- *Alex (narration)*: I showed up to this makeshift art session by the lake, and sure enough, there were spray cans and paintbrushes everywhere. Anya handed me a can, smiled, and gestured at the empty canvas in front of me.  `PROSE L553`
- **Anya**: Express yourself, man. There’s no wrong way to do this.  `PROSE L556`

**WHEEL: Anya** (v2 L150; canon deflect)

| Flavor | Score | Alex says | Source | Her reaction |
|---|---|---|---|---|
| Witty (rec) | +10 | No wrong way? Bet I find one. | ADAPTED ⟨ADAPTED⟩ | Anya: Ha! Then find it loud, man. `ADAPTED` |
| ★ Deflect | +7 | I’m not really an artist. | PROSE L559 | Anya: Everyone’s an artist if you just let go. `PROSE L562` |
| Empathetic | +4 | I like that you made a space with no rules. | ADAPTED ⟨ADAPTED⟩ | Anya: That's the whole point. Come on, grab a can. `ADAPTED` |
| Flirt | +0 | Can I just paint you instead? | ADAPTED ⟨ADAPTED⟩ | Anya: Ha. Paint the universe first. I'm in it. `ADAPTED` |
| Direct | -4 | What's this for, though? Are you selling these? | ADAPTED ⟨ADAPTED⟩ | Anya: It's not for anything, man. That's what makes it free. `ADAPTED` |
| Sigma | -7 | I'll just watch. This isn't really my thing. | ADAPTED ⟨ADAPTED⟩ | Anya: Watching's allowed. But the can's already in your hand, man. `ADAPTED` |
| Aggressive | -10 | This is a waste of paint. | ADAPTED ⟨ADAPTED⟩ | Anya: Harsh. Paint anyway. Maybe it'll loosen you up. `ADAPTED` |

*After the wheel:*
- *Alex (narration)*: So, I let go. Or tried to. My "art" looked more like a mess, but Anya didn’t care. She just kept spraying random colors onto her canvas, smiling like she was in her own world. Her carefree attitude was infectious.  `PROSE L565`
- Next (proposed): act1_s015; if skipped: next scene in list order (time-skip stops before each mandatory scene, GDD 7.2(e)). Offscreen: Anya's band paints without him; she shows him the canvas — 'there was a spot for you.' [source: wcd-skippable-scenes-and-true-path.md §2 (Story Editor design text, not prose canon)]. Hooks: skippable: attendScene(save, 14, [focus]) on attend (endings.ts L163, tally.skippableAttended); wheel: Line.wheel { scene: 14 } -> applyAffinity(save, "anya", "flavor", raw, {scene:14, flavor}) (dialogue.ts)

**Package notes (not part of the v4.2b text)**

- Live node: `anya_art` (new). NEW LIVE NODE (no node for this scene in the live build).
- Attendance: optional (no flag). Affinity: wheel only.
- Phone beat `anya_art_invite` (phone beat after anya_lake_done (or skipped, or gate-skipped)):
  - Incoming (Anya): `LOC_S014_ANYA_INVITE_01` **NEW ADAPTED**: "Come help us paint the universe, man."
  - Reply (Alex): `LOC_S014_ALEX_PRE_02` (PROSE L547, verbatim): "Paint the universe?"
  - Her answer: `LOC_S014_ANYA_PRE_03` (PROSE L550, verbatim): "Yeah, we got a bunch of canvases and some spray paint. We’re gonna make art. No rules. No limits."
  - The node then starts at LOC_S014_ALEX_PRE_04 (PROSE L553), so the exchange is not played twice.
- On finish: flag anya_art_done, flag anya_art off, slot.

---

## Scene 20: Sound-healing venue — Anya's sound bath  ·  `act1_s020`
- Skippable; attendance flag: promised. Sources: WCD_Scene_List_293.txt row 20; WCD_Story_Beats.txt L118; v2 L193; **WCD_Story_Prose.txt L709-727**.
- Beat: Alex attends Anya's sound-healing event. He finds the experience awkward and strange, while Anya seems completely comfortable with the spiritual atmosphere.
- Status: FOR GAME MASTER REVIEW; handoff: true.

**Script**
- *Alex (narration)*: Anya’s randomness never stopped either. She texted me out of the blue with an invitation to a "sound healing" event.  `PROSE L709`
- **Anya**: Come to the sound bath tomorrow. It’ll align your chakras.  `PROSE L712`
- **Alex**: Sound bath? Like music?  `PROSE L715`
- **Anya**: It’s like... vibrations. You gotta experience it to get it.  `PROSE L718`
- *Alex (narration)*: I wasn’t sure what to expect, but I showed up anyway. Anya was there, laying on a mat in the middle of a circle of people with bowls that looked like they belonged in a kitchen, not a spiritual ceremony.  `PROSE L721`
- **Anya**: Just relax and let the sounds flow through you.  `PROSE L724`

**WHEEL: Anya** (v2 L197; canon witty (LC))

| Flavor | Score | Alex says | Source | Her reaction |
|---|---|---|---|---|
| ★ Witty (rec) | +10 | Flowing. Got it. The gong guy is very... committed. | ADAPTED ⟨ADAPTED⟩ | Anya: Ha. Shh. Feel it, don't narrate it. `ADAPTED` |
| Deflect | +7 | Okay. Eyes closed. I'll try. | ADAPTED ⟨ADAPTED⟩ | Anya: That's all it takes, man. `ADAPTED` |
| Empathetic | +4 | You look really at peace here. | ADAPTED ⟨ADAPTED⟩ | Anya: I am. You can be too. `ADAPTED` |
| Flirt | +0 | Kinda hard to relax lying next to you. | ADAPTED ⟨ADAPTED⟩ | Anya: Ha. Breathe through it, man. `ADAPTED` |
| Sigma | -4 | I'm good. My chakras are fine. | ADAPTED ⟨ADAPTED⟩ | Anya: Everybody's chakras need love. `ADAPTED` |
| Direct | -7 | Anya, these are kitchen bowls. | ADAPTED ⟨ADAPTED⟩ | Anya: They're singing bowls. Open your mind. `ADAPTED` |
| Aggressive | -10 | This is ridiculous. I'm wasting my afternoon. | ADAPTED ⟨ADAPTED⟩ | Anya: Then go. The sound's still gonna be here. `ADAPTED` |

*After the wheel:*
- *Alex (narration)*: I lay down, closed my eyes, and tried to “feel the vibrations,” but all I felt was the awkwardness of being in a room full of strangers while someone banged on a gong. Anya, though, looked totally at peace, as if she was on another plane of existence. I couldn’t help but wonder how she managed to be so zen in such a chaotic world.  `PROSE L727`
- Note: The canon pick (Witty, LC v2 baseline) has no prose line. The Witty text is ADAPTED from the bowls/gong image at L721 and L727.
- Next (proposed): act1_s021; if skipped: next scene in list order (time-skip stops before each mandatory scene, GDD 7.2(e)). Offscreen: Anya's sound bath without him; 'your chakras are gonna stay crooked, man.' [source: wcd-skippable-scenes-and-true-path.md §2 (Story Editor design text, not prose canon)]. Hooks: skippable: attendScene(save, 20, [focus]) on attend (endings.ts L163, tally.skippableAttended); wheel: Line.wheel { scene: 20 } -> applyAffinity(save, "anya", "flavor", raw, {scene:20, flavor}) (dialogue.ts)

**Package notes (not part of the v4.2b text)**

- Live node: `anya_sound` (new). NEW LIVE NODE (no node for this scene in the live build).
- Attendance: optional (promised flag in the skip table; no scored penalty). Affinity: wheel only.
- Phone beat `anya_sound_invite` (phone beat after anya_art_done (or skipped)):
  - Lead-in: LOC_S020_ALEX_PRE_01 (PROSE L709) is the narration shown above the thread.
  - Incoming (Anya): `LOC_S020_ANYA_PRE_02` (PROSE L712, verbatim): "Come to the sound bath tomorrow. It’ll align your chakras."
  - Reply (Alex): `LOC_S020_ALEX_PRE_03` (PROSE L715, verbatim): "Sound bath? Like music?"
  - Her answer: `LOC_S020_ANYA_PRE_04` (PROSE L718, verbatim): "It’s like... vibrations. You gotta experience it to get it."
  - The node then starts at LOC_S020_ALEX_PRE_05 (PROSE L721), so the exchange is not played twice.
- On finish: flag anya_sound_done, flag anya_sound off, slot.

---

## Scene 29: Indie bar — Anya's open-mic performance  ·  `act1_s029`
- Skippable; attendance flag: date. Sources: WCD_Scene_List_293.txt row 29; WCD_Story_Beats.txt L172; v2 L263; **WCD_Story_Prose.txt L1081-1114**.
- Beat: Alex watches Anya perform at an open-mic night. Seeing her become confident and emotionally powerful on stage gives him a new appreciation for her ambitions.
- Status: FOR GAME MASTER REVIEW; handoff: true.

**Script**
- *Alex (narration)*: Right as I was about to grab a much-needed coffee, Anya texted me.  `PROSE L1081`
- **Anya**: Open mic night. You coming?  `PROSE L1084`
- **Alex**: Is it tonight?  `PROSE L1087`
- **Anya**: Starts in an hour. I’m performing. You gotta be there!  `PROSE L1090`
- *Alex (narration)*: I sighed. I wanted to say no, to tell her I needed a break, but I knew how much performing meant to her. So, I found myself in a dimly lit bar, watching Anya tune her guitar while a bunch of other indie musicians played their hearts out.  `PROSE L1093`
- *Alex (narration)*: Anya was different on stage. She wasn’t the laid-back hippie I was used to. She had this quiet intensity when she performed, like every word meant something deeper. When she sang, it felt like she was speaking to the room, but also, somehow, just to me.  `PROSE L1096`
- **Anya**: Thanks for coming, Alex.  `PROSE L1099`

**WHEEL: Anya** (v2 L267; canon empathetic)

| Flavor | Score | Alex says | Source | Her reaction |
|---|---|---|---|---|
| Witty (rec) | +10 | Are you kidding? I had to see if the band actually plays tonight. | ADAPTED ⟨ADAPTED⟩ | Anya: Ha! We played, man. You saw it. `ADAPTED` |
| Deflect | +7 | Hey, it's your night. How do you feel? | ADAPTED ⟨ADAPTED⟩ | Anya: Like the room was breathing with me. `ADAPTED` |
| ★ Empathetic | +4 | Wouldn’t miss it. | PROSE L1102 | (prose continues →) |
| Flirt | +0 | Felt like you were singing to me up there. | ADAPTED ⟨ADAPTED⟩ | Anya: Maybe I was. Maybe I was singing to everybody. `ADAPTED` |
| Sigma | -4 | Yeah, I had a free hour. | ADAPTED ⟨ADAPTED⟩ | Anya: Oh. Cool. Well... glad the hour was free. `ADAPTED` |
| Direct | -7 | You were good. You should take this more seriously than the band does. | ADAPTED ⟨ADAPTED⟩ | Anya: The band's serious, man. In its own way. `ADAPTED` |
| Aggressive | -10 | Honestly, I almost didn't. I'm exhausted. | ADAPTED ⟨ADAPTED⟩ | Anya: Then why come? Forget it. `ADAPTED` |

*After the wheel (only if score>=0):*
- **Anya**: You know, you should try performing sometime. You’ve got stories to tell.  `PROSE L1105`
- **Alex**: Me? On stage? Yeah, right.  `PROSE L1108`
- **Anya**: Think about it.  `PROSE L1111`
- *Alex (narration)*: Her words stuck with me, though. I never thought about telling my own story, especially not on stage in front of strangers. But with Anya, nothing seemed impossible.  `PROSE L1114`
- ⟦END POP-UP (Stay/Leave)⟧ Stay for the rest of the night +5; Leave early -15. Dismiss: no change. Canon path: Stay.
- No-show (if skipped): -15 raw with Anya (v2 L273; raw -15, not scaled (endings.data.ts NO_SHOW_SCALED=false)).
- **Branch `s029_post_if_score`** (PROPOSED (Story Editor); prose has these lines only after the canon pick): if `{"wheel_raw_gte": 0}` (true for witty, deflect, empathetic, flirt) then play 4 line(s).
- Note: Anya's 'you should try performing' (L1105-1114) only plays after picks scoring 0 or more (proposal). After a negative pick, the scene goes to the pop-up.
- Next (proposed): act1_s030; if skipped: next scene in list order (time-skip stops before each mandatory scene, GDD 7.2(e)). Offscreen: Anya plays to a near-empty bar; 'I looked for you in the crowd.' Strong disappointment (date). [source: wcd-skippable-scenes-and-true-path.md §2 (Story Editor design text, not prose canon)]. Hooks: skippable: attendScene(save, 29, [focus]) on attend (endings.ts L163, tally.skippableAttended); Leave: applyAffinity(kind "leave") + countLeave(tally, day) (endings.ts L44); wheel: Line.wheel { scene: 29 } -> applyAffinity(save, "anya", "flavor", raw, {scene:29, flavor}) (dialogue.ts); no-show if skipped: applyAffinity(kind "noshow", -15) (dialogue.gen noShow=true)

**Package notes (not part of the v4.2b text)**

- Live node: `anya_mic` (new). NEW LIVE NODE (no node for this scene in the live build).
- Attendance: date. Affinity: wheel, then end pop-up (Stay +5 / Leave -15 / dismiss 0). No-show: -15 once if the invite is accepted and the date is then missed (burnout or day-deadline expiry); none if the invite is never accepted (live-engine precedent, question UQ-1).
- Phone beat `anya_mic_invite` (phone beat after anya_sound_done (or skipped)):
  - Lead-in: LOC_S029_ALEX_PRE_01 (PROSE L1081) is the narration shown above the thread.
  - Incoming (Anya): `LOC_S029_ANYA_PRE_02` (PROSE L1084, verbatim): "Open mic night. You coming?"
  - Reply (Alex): `LOC_S029_ALEX_PRE_03` (PROSE L1087, verbatim): "Is it tonight?"
  - Her answer: `LOC_S029_ANYA_PRE_04` (PROSE L1090, verbatim): "Starts in an hour. I’m performing. You gotta be there!"
  - The node then starts at LOC_S029_ALEX_PRE_05 (PROSE L1093), so the exchange is not played twice.
- On finish: flag anya_mic_done, flag anya_mic off, clearDate anya, slot.

## Part 2: Scene 52 (copied from Act II v1.1b) with the gate, turn-away and N5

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
- **Gate**: home for Anya >= 20 (later_gates v4.3 (home >= +20, user-locked Oct 18, 2026); turn-away text reused. User, Nov 22, 2026: below the gate she turns Alex away, that phase is skipped as if it happened, and the story continues. The route is not shut.). On fail: v4.3 turn-away at the same location: 3 lines, 0 affinity, no no-show, no retry (user, Nov 22, 2026). Sets anya_home_done + anya_home_turnaway, and also anya_room_done, anya_room off and clearDate, so the invite closes and nothing reopens. Scene 53 is skipped; 54 plays its variant. The phase is skipped as if it happened, and the story continues. The route is not shut. ~~Scene 52 ships with or after the later-gates package (GATES_ENFORCED.home must include anya).~~ **[v2 correction, Game Master P4: STALE. Do NOT add anya to GATES_ENFORCED.home. 13 gates are enforced (later_gates_review.md: 14 data rows = 7 home + 7 repair, Anya home held out). Anya's home gate is an in-story turn-away (anyaNeedsHomeTurnaway / applyAnyaHomeTurnaway). Release notes: "13 enforced".]**. Turn-away lines (reused): Anya: “Not tonight. The song isn't in the mood for an audience.” (`LOC_S052_ANYA_TURNAWAY_01`) / Anya: “Time is a suggestion. Tonight it's suggesting no.” (`LOC_S052_ANYA_TURNAWAY_02`) / Alex: “A few chords came through the door after it closed. Unfinished, like everything she plays.” (`LOC_S052_ALEX_TURNAWAY_03`)
- Note: Live node anya_room is a two-choice scene ('I'll just listen' / 'Make it pay'), and scenes.ts notes that Grok treats it as her first meeting (WCD first meeting is scene 4). This script uses the seven-flavor v2 wheel. Home gate anya >= +20 is from later_gates v4.3 (user-locked home threshold).
- Next (proposed): 53; if skipped: 53. Offscreen: Anya's apartment — Private performance — Anya performs the song for no one; 'I wrote it for someone who'd listen.' (Leave midway = worst: she stops singing.) [source: wcd-scene-skip-table.md (Story Editor design text, not prose canon)]. Hooks: Line.wheel {scene 52} applyAffinity(anya, flavor, raw); Stay +5 / Help +10 / Leave -15 (countLeave on Leave); dismiss = no change; no-show -15 raw if date flagged and not attended; anya_affinity >= 20 when scene 52 starts; existing GROK_SCENES node anya_room.

### 52 home gate (user-locked, +20)

- **Check:** anya_affinity >= 20 when scene 52 starts (the moment anya_room is entered from the anya_2 invite). User-locked value.
- **Pass:** the scene plays in full. Sets `anya_room_done` only (plus the always-flags below). It does **not** set `anya_home_done` (in code that flag means "53 skipped", set only on a turn-away) and there is no `anya_home_played` flag in code; the v1 text that said so is withdrawn (Game Master P5). After Stay or dismiss, 53 is offered; after Leave it is skipped (see below).
- **Turn-away (below +20), the user's rule of Nov 22, 2026 (1:58 PM CT):** the same location, no wheel, no pop-up, **0 affinity**, no no-show, not a Leave, time slot consumed, no retry, no make-up, no later re-offer, route not shut. Lines (v4.3.3, user-approved, reused as written):
  - **Anya** (`LOC_S052_ANYA_TURNAWAY_01`): "Not tonight. The song isn't in the mood for an audience."
  - **Anya** (`LOC_S052_ANYA_TURNAWAY_02`): "Time is a suggestion. Tonight it's suggesting no."
  - **Alex** (`LOC_S052_ALEX_TURNAWAY_03`): "A few chords came through the door after it closed. Unfinished, like everything she plays."
- **Flags on turn-away:** `anya_home_done`, `anya_home_turnaway`, `anya_room_done`, `anya_room: off`, `clearDate anya`. **Skips:** scene 53 (same visit; scores nobody; no second no-show). **Still plays:** 54 and 55.
- **Scene 54 Alexa variant after a turn-away** (`LOC_S054_ALEXA_AFTER_TURNAWAY_01`, user-approved): "Don't flatter yourself. I just needed a break from watching you get a door shut in your face. It was nauseating."
- **Later talk after a turn-away** (`LOC_S052_ANYA_LATER_AFTER_TURNAWAY_01`, user-approved): "The song is still unfinished. I didn't let you in last time. The chair can wait." The canon `anya_later` ("The chair is still here. The song is still unfinished...") stays on the pass path.
- **When it is read:** the moment `anya_room` is entered from the `anya_2` invite. In gated mode `anya_2` must not unlock until `anya_mic` is resolved (done, missed, or past its day deadline): `anyaInviteOpen` and `isAnya2ReplyOpen` both read `anyaPre52Resolved` (BUG_TRIAGE_HANDOFF C1). The value is then final.
- **Accepted, then missed, below the gate (user, Nov 22 rule; Game Master ruling Dec 12):** an accepted `anya_room` that expires (burnout or day deadline) while Anya is below +20 ends as the **turn-away** (flags below, 0 affinity, counts as attended), never as the -15 no-show. At +20 or more the same expiry is the normal -15 no-show. (BUG_TRIAGE_HANDOFF C4.)

**Flags, by event (reconciled with act2-v11a.ts; the generic v4.3.3 names are mapped, not used):**

| Event | Sets | Clears | Notes |
|---|---|---|---|
| Pass (Stay, dismiss) | `anya_room_done` | `anya_room`, `clearDate anya`, slot +1 | no `anya_home_done`; 53 offered; `anya_later` canon line |
| Pass then Leave | `anya_room_done` + ROUTE flag `anya_route_skip53` | same | N5: no outcome flag, no journal; one Leave counted; 53 skipped |
| Turn-away (below +20, or an accepted invite missed below +20) | `anya_home_turnaway`, `anya_home_done`, `anya_room_done` | `anya_room`, `anya_date` | 0 affinity, slot consumed, 52 counted attended, 53 skipped, variants for 54 and later talk |
| Scene-53 offer check (when 53 ships) | | | skip if `anya_home_done` or `anya_route_skip53` |

Mapping to the v4.3.3 spec names: spec "gate resolved" = code `anya_room_done`; spec `anya_home_done` = code `anya_home_done` (53 skipped), turn-away only; spec `anya_home_played` = no flag (it is `anya_room_done` and not `anya_home_turnaway`).

### N5: what Leave does at 52 (GM ruling, folded into v4.3.3)

Leave ends the scene before the song and **sets no outcome flag on any path**. `anya_played`, `anya_setlist` and the `anya_wrong` / `anya_single` journals are written **only on Stay or dismiss**. On every path keep `anya_room_done`, `anya_room` off, `clearDate` and the slot, plus the gate flags above. Empathetic keeps cha +1, xp 16, energy -10 even on Leave (earned by the answer; Leave's -15 is the penalty). No replacement journal on Leave. After a Leave her arc line reads "Testing".

| Wheel pick (raw) | Stay (+5) | Dismiss (0) | Leave (-15) |
|---|---|---|---|
| empathetic (+10) canon | +15 ; anya_played, journal anya_wrong, cha +1, xp 16, energy -10 | +10 ; anya_played, journal anya_wrong, cha +1, xp 16, energy -10 | -5 ; cha +1, xp 16, energy -10 |
| deflect (+7) | +12 ; anya_played | +7 ; anya_played | -8 ; no outcome flag |
| witty (+4) | +9 ; anya_played | +4 ; anya_played | -11 ; no outcome flag |
| flirt (0) | +5 ; no outcome flag | 0 ; no outcome flag | -15 ; no outcome flag |
| sigma (-4) | +1 ; no outcome flag | -4 ; no outcome flag | -19 ; no outcome flag |
| direct (-7) | -2 ; anya_setlist, journal anya_single | -7 ; anya_setlist, journal anya_single | -22 ; no outcome flag |
| aggressive (-10) | -5 ; no outcome flag | -10 ; no outcome flag | -25 ; no outcome flag |

Journals: `anya_wrong` ("Unfinished" / "She played the song that doesn't pay. Nobody else was in the room. She hasn't named anyone.", live text, Empathetic, Stay or dismiss only). `anya_single` ("A product", Direct, Stay or dismiss only), `LOC_S052_ALEX_JOURNAL_ANYA_SINGLE_01`: "I told her to make it pay. She heard a hobby. She finished the song like a sales pitch. There is no one else to blame."

N5 supersedes the earlier R6 ruling (anya_setlist on Direct + Leave). The approved Act II build still sets `anya_setlist` on the Direct wheel pick, so on Leave too; fix it in the 52 build.

### OPT_LEAVE_SKIPS_53 (Game Master: option 1 APPROVED, Dec 12, 2026, on three conditions)

N5 says Leave ends scene 52 before the song, but the Act II route graph still offers scene 53 ("After the performance, Alex and Anya discuss...") after 52. After a Leave he is not in the apartment.

- **Option 1 (APPROVED, used in the route graph):** APPROVED. Leave at 52 skips 53 as a same-visit follow-on: no play, no score for anyone, no second no-show (same rule as a turn-away). 54 and 55 still play (he goes home). The skip is carried by the ROUTE flag anya_route_skip53, set on Leave only.
- **Option 2:** Not chosen: 53 still plays after a Leave.
- Effect: Removes the 53 wheel and pop-up (up to +15) from a player who just took -15. Good and Bad stay reachable (Leave is never on the best or canon path). The Leave itself is still an attended scene (52 counted) and counts as one Leave; skipping 53 adds nothing to or takes nothing from LOSER or LONER.
- **Game Master conditions:** (a) the skip is carried by the ROUTE flag `anya_route_skip53`, not an outcome flag; (b) when 53 ships it is exempt from the date no-show -15 and is not a counted no-show; (c) the skip counts for nothing toward LONER (no countNoShow, no countLeave, no dream day). Dormant now: 53 has no live node, so this release only sets the flag on Leave.

## Part 3: Live nodes and release rules

See `LIVE_NODE_PACKAGE_anya_pre52_v3.md` (what the five nodes are) and `BUG_TRIAGE_HANDOFF_anya_pre52_v3.md` (every code change, each with a test).

## Part 4: The three ADAPTED lines (USER-APPROVED)

- `LOC_S009_ANYA_INVITE_01` (Anya, phone invite (incoming), scene 9; ADAPTED; **USER-APPROVED**, card "Are Anya's three invite lines okay?", answer "Approve all three lines as written"): "Band hangout at the lakefront. You in, man?"
  - Anchors: L364 (narration: she messaged him about a chill lakefront hangout), L367 (her voice: "man"). Why: Scene 9 has no spoken invite in the prose, only the narration that she messaged him. A phone beat needs one incoming line.
  - Fallback: If this line is ever withdrawn: no incoming phone text. Scene 9 opens in person from the same MEET-style greet as scene 4 and plays its own pre lines from the narration at prose L364, then her verbatim L367. No new text.
- `LOC_S009_ALEX_ACCEPT_01` (Alex, phone reply (accept), scene 9; ADAPTED; **USER-APPROVED**, card "Are Anya's three invite lines okay?", answer "Approve all three lines as written"): "I'm in."
  - Anchors: L364. Why: The one accept reply for the scene-9 invite; same pattern as live anya_2 "I'll come up."
  - Fallback: If only this reply is withdrawn: reuse the shipped live reply label "I'll listen." (content.ts MEET.anya). If the invite is also withdrawn, there is no reply at all (in-person opening).
- `LOC_S014_ANYA_INVITE_01` (Anya, phone invite (incoming), scene 14; ADAPTED; **USER-APPROVED**, card "Are Anya's three invite lines okay?", answer "Approve all three lines as written"): "Come help us paint the universe, man."
  - Anchors: L544 (narration: she asked him to help her and her bandmates "paint the universe"). Why: Scene 14 opens on narration of a call. The phone beat needs her ask; Alex's reply (L547) and her answer (L550) are verbatim.
  - Fallback: If withdrawn: no incoming phone text. Scene 14 opens in person from the greet and plays its own pre lines from the call narration (prose L544), then Alex L547 and Anya L550, all verbatim and already in the scene.
