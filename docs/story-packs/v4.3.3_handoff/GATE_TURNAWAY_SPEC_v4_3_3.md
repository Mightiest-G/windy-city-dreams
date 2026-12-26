# Home / repair gate turn-away spec (v4.3.3)

> **v4.3.3 (GM review of v4.3.2: text changes only, Nov 29, 2026, CT).** Built from v4.3.2 (v4.3.2 is left untouched). The v4.3 rule is unchanged (user, Nov 22, 2026, 1:58 PM CT): when Alex is below a woman's home gate (+20) or Act VIII repair gate (+40), she turns him away, the gated phase skips, and the story continues to the next events as if the event occurred in the timeline. This package keeps the v4.3.2 mechanics and applies GM review L1–L4: drop the Lily 140/143/144 variants, make the 138 bridge a replacement for the canon opening, reword N6 and 286, and flag the five pending lines. N5 supersedes the earlier R6 ruling.

**Ruling (user, in their own words, Nov 22, 2026, 1:58 PM CT):** "when Alex doesn't reach that threshold the women turn him away and the phase skips as of the event occurred in the story continues onto the next events."

**Act I effect: none.** All 14 home and repair gates fall after scene 37 (52 is the earliest). This file is the later-act spec, template, per-woman turn-away lines, and the follow-on skip table. Turn-away lines are Story Editor's own writing (ADAPTED), using only the canon scene headings and beats (GDD 7.1(i) gate table; WCD_Scene_List_293; WCD_Story_Beats.txt) and each woman's canon voice. Canon docs were not edited. Act I handoff files were not touched.

Files:
- `later_gates.v4_3_3.json`: rules, 14 gates, lines, flags, skip lists
- `wcd_later_gates_route.v4_3_3.json`: route graph (pass vs turn-away only)
- `loc/en.later_gates.v4_3_3.json`: turn-away LOC keys, continuity variants, Lily 138 bridge, Olivia 286, Anya journal and later-talk keys
- `later_gates_v4_3_3.py`: generator
- `reachability_raw_v4_3_3.json`: Good / Bad / ending-band evidence under the skip rule

## 1. Template (every home/repair gate)

1. Check: <w>_affinity >= threshold when the gate scene starts. Home is +20, repair is +40. Each gate is checked on her affinity alone. A missed home gate does not auto-fail her repair gate, and the reverse holds too. Olivia's repair (197) comes before her home (205) in canon order.
2. Pass: the scene plays in full, with wheel and pop-ups. Same-visit follow-ons play as written. Set <w>_<gate>_done and <w>_<gate>_played.
3. Fail = turn-away: a short turn-away version at the same location, three lines (two hers, one Alex narration). No wheel, no pop-up, affinity change 0. It is not a Leave and not a no-show. The time slot is consumed.
4. Phase skip: same-visit / same-encounter follow-on scenes listed on the gate are skipped. A skipped scene does not play or score for anyone (not only the woman who turned Alex away). So after Anya's 208 turn-away, Riley also gets nothing at 210-211. Skipped scenes are not owed for later. Travel-home scenes after a turn-away still play (he leaves and goes home). Independently scheduled later scenes still play as written. still_play / skip lists are data-driven on each gate so they can be changed without rewriting the engine.
5. Timeline: set <w>_<gate>_done and <w>_<gate>_turnaway. The beat is resolved. The story continues to the next independent events as though the calendar event occurred. No reopen check, no retry phone thread, no make-up visit, no carry-over into a later act, no "route stays shut until affinity rises."

**Scoring:** Turn-away itself is 0. A skipped scene awards no wheel, pop-up, or extras to anyone (so Lily's Boundary +5 at 136 is not awarded if 136 is skipped; Riley scores nothing at 210-211 after an Anya 208 turn-away; and Riley scores nothing at 203-204 after an Amber 201 turn-away). Other scenes still play and still score. Gifts +5 per act start, if enabled, are unchanged.

**Route graph:** each gate is a junction with two branches:
- `GATE_PASS` → full scene → same-visit follow-ons (if any) → done (`_done` + `_played`).
- `GATE_TURNAWAY` → short turn-away → phase skip (if any) → done (`_done` + `_turnaway`).

The 14 gates are chained in scene order. There is no `_shut`, `_reopened`, retry, or make-up node.

The second-date gate is unchanged: below 0 the date is skipped (user, Nov 15). The turn-away applies to home and repair gates only. **The route graph covers only these 14 home and repair gates;** the second-date skip lives in the reachability sim, not in the route file.

## 2. Per-woman turn-away lines (scene order)

### 52: Anya's apartment: Private performance · Anya home (≥ +20) · `anya_home_052`

- **Anya**: Not tonight. The song isn't in the mood for an audience.  `LOC_S052_ANYA_TURNAWAY_01` ⟨ADAPTED⟩
- **Anya**: Time is a suggestion. Tonight it's suggesting no.  `LOC_S052_ANYA_TURNAWAY_02` ⟨ADAPTED⟩
- *Alex (narration)*: A few chords came through the door after it closed. Unfinished, like everything she plays.  `LOC_S052_ALEX_TURNAWAY_03` ⟨ADAPTED⟩
- Flags on turn-away: set `anya_home_done` and `anya_home_turnaway`. Flags on pass: set `anya_home_done` and `anya_home_played`.
- **Skips with the gate:** [53]. Scene 53 is 'After the performance, Alex and Anya discuss…' in the same apartment. Without the performance he is not inside.
- **Still plays after a turn-away:** [54, 55]. Bus and parents' house: he was turned away and goes home. 'After leaving Anya's apartment' still holds. Scene 54 has an optional, flagged Alexa continuity variant (prose L2407) when 52 was a turn-away; the canon line stays on a pass.
- **On a pass:** follow-on scenes [53] play as written (plays right after the gate scene, as in canon, when the gate is passed).
- **Scene 54 continuity variant** (Alexa, when `{'flag': 'anya_home_turnaway'}`; ⟨ADAPTED⟩, optional, user approved): Don't flatter yourself. I just needed a break from watching you get a door shut in your face. It was nauseating.  `LOC_S054_ALEXA_AFTER_TURNAWAY_01`
  Replaces: Alexa's line at WCD_Story_Prose.txt L2407: "Don't flatter yourself. I just needed a break from all your heartfelt bonding. It was nauseating." The canon prose is not edited. Optional continuity variant for after a 52 turn-away. The canon prose is not edited. Pending the user's sign-off. On a pass (anya_home_played) the canon line is kept.
- **Pass-path live rules (N5):** Leave sets NO outcome flag on any path. On Leave, anya_played and anya_setlist are both off. Direct + Leave therefore shows no Stalled. Keep on every path: ['anya_room_done', 'anya_room off', 'clearDate', 'slot']. Journals: anya_wrong and anya_single are written only on Stay/dismiss, not on Leave. Empathetic + Leave keeps cha +1, xp 16, energy -10.
  N5 supersedes the earlier R6 ruling (anya_setlist now off on Leave). The approved Act II build still sets anya_setlist on Direct + Leave; that behaviour is dormant while scene 52 is on hold, and is to be fixed in the future 52 build.
  `anya_single` (Stay or dismiss after Direct; ⟨ADAPTED⟩): I told her to make it pay. She heard a hobby. She finished the song like a sales pitch. There is no one else to blame.  `LOC_S052_ALEX_JOURNAL_ANYA_SINGLE_01`
- **Later talk variant `anya_later`** (Anya, when `{'flag': 'anya_home_turnaway'}`; ⟨ADAPTED⟩, user approved): The song is still unfinished. I didn't let you in last time. The chair can wait.  `LOC_S052_ANYA_LATER_AFTER_TURNAWAY_01`
  Replaces: Live anya_later (content.ts): "The chair is still here. The song is still unfinished…" implies Alex was inside. Canon on pass: The chair is still here. The song is still unfinished… GM Act II review N6 / v4.3.3 L3. Canon anya_later is kept on the pass path (anya_home_played). This variant is used after a 52 turn-away. Pending user okay.

### 65: Riley's place: The unfinished video · Riley home (≥ +20) · `riley_home_065`

- **Riley**: Not tonight, Alex. You'd just pretend you watched it.  `LOC_S065_RILEY_TURNAWAY_01` ⟨ADAPTED⟩
- **Riley**: I'm editing. Alone. That's how it works now.  `LOC_S065_RILEY_TURNAWAY_02` ⟨ADAPTED⟩
- *Alex (narration)*: The door stayed half-open long enough to make the point. Then it closed.  `LOC_S065_ALEX_TURNAWAY_03` ⟨ADAPTED⟩
- Flags on turn-away: set `riley_home_done` and `riley_home_turnaway`. Flags on pass: set `riley_home_done` and `riley_home_played`.
- **Skips with the gate:** none. No same-visit follow-on. Scene 66 is Lily at a coffee shop.

### 83: Amber's studio apartment: Pitch preparation · Amber home (≥ +20) · `amber_home_083`

- **Amber**: I have a pitch in forty-eight hours and zero minutes for whatever this is.  `LOC_S083_AMBER_TURNAWAY_01` ⟨ADAPTED⟩
- **Amber**: I don't have a slot for useful, and I don't have one for you.  `LOC_S083_AMBER_TURNAWAY_02` ⟨ADAPTED⟩
- *Alex (narration)*: She was typing again before the door finished shutting.  `LOC_S083_ALEX_TURNAWAY_03` ⟨ADAPTED⟩
- Flags on turn-away: set `amber_home_done` and `amber_home_turnaway`. Flags on pass: set `amber_home_done` and `amber_home_played`.
- **Skips with the gate:** none. No same-visit follow-on. Scene 84 is Sarah's speech.

### 93: Sarah's house: Celebration · Sarah home (≥ +20) · `sarah_home_093`

- **Sarah**: It's a room full of donors and volunteers, Alex. Tonight isn't about you.  `LOC_S093_SARAH_TURNAWAY_01` ⟨ADAPTED⟩
- **Sarah**: Change doesn't happen without action. Tonight I don't have any more of it to spend on you.  `LOC_S093_SARAH_TURNAWAY_02` ⟨ADAPTED⟩
- *Alex (narration)*: Through the window, people were cheering for her. She didn't look back at the porch.  `LOC_S093_ALEX_TURNAWAY_03` ⟨ADAPTED⟩
- Flags on turn-away: set `sarah_home_done` and `sarah_home_turnaway`. Flags on pass: set `sarah_home_done` and `sarah_home_played`.
- **Skips with the gate:** [94]. Scene 94 is Sarah's bedroom, same night as the party: she reveals regrets from her police years. He never went inside.
- **Next independent events still play.** Scene 95 is an independent street encounter with Olivia.
- **On a pass:** follow-on scenes [94] play as written (plays right after the gate scene, as in canon, when the gate is passed).
- **Later canon:** No later beat names the police-years regrets. 173 (damaging information), 266 (election win) and 282 (mayoral office) do not depend on 94.

### 134: Lily's bedroom: Lily's emotional confession · Lily home (≥ +20) · `lily_home_134`

- **Lily**: Sorry, I— no. I'm not sorry. I just can't tonight.  `LOC_S134_LILY_TURNAWAY_01` ⟨ADAPTED⟩
- **Lily**: It's not you. Okay, it's a little you. Sorry.  `LOC_S134_LILY_TURNAWAY_02` ⟨ADAPTED⟩
- *Alex (narration)*: She apologized twice more through the door before she stopped.  `LOC_S134_ALEX_TURNAWAY_03` ⟨ADAPTED⟩
- Flags on turn-away: set `lily_home_done` and `lily_home_turnaway`. Flags on pass: set `lily_home_done` and `lily_home_played`.
- **Skips with the gate:** [135, 136, 137]. 135 is the morning aftermath of the intimate night. 136–137 (bathroom crisis; recovery conversation) cannot play as written if Alex left after the turn-away: he would not wake beside her or find her on the bathroom floor. No off-screen or phone-call version of the crisis is written (that would be new canon).
- **Still plays after a turn-away:** [138, 139, 140, 141, 142, 143, 144]. User, Nov 29, 2026, 6:25 PM CT: "play 138–144 with a one-line bridge." 135–137 stay skipped. 141–142 play (141 introduces Olivia's older man). 140, 143 and 144 play as written: Lily stays at Alex's after 138 either way (GM review L1). Lily's Boundary +5 at 136 is not awarded if 136 is skipped.
- **On a pass:** follow-on scenes [135, 136, 137] play as written (plays right after the gate scene, as in canon, when the gate is passed).
- **Later canon:** The user asked for a one-line bridge. 140/143/144 play as written after that bridge; Lily stays at Alex's after 138 either way. No 140/143/144 replacement lines. No off-screen overdose was invented.
- **User call `Q_LILY_CRISIS`** (confirmed): confirmed_play_138_144_with_bridge.
- **Scene 138 one-line bridge** (Lily, when `{'flag': 'lily_home_turnaway'}`; ⟨ADAPTED⟩, user approved): I know I said I couldn't the other night. I just needed to see you anyway. Being alone is...  `LOC_S138_LILY_BRIDGE_01`
  Replaces: Canon 138 opening (prose L5246): "I just needed to see you. Being alone is…" The canon opening does not also play. Replaces the canon opening line when lily_home_turnaway is set; the canon line does not also play. Pending user okay. GM review L2.

### 166: Jess's apartment: Investigating the doping accusation · Jess home (≥ +20) · `jess_home_166`

- **Jess**: I'm not doing sympathy. I'm doing this alone.  `LOC_S166_JESS_TURNAWAY_01` ⟨ADAPTED⟩
- **Jess**: Somebody put that stuff in my locker. Until I know who, nobody comes in.  `LOC_S166_JESS_TURNAWAY_02` ⟨ADAPTED⟩
- *Alex (narration)*: She shut the door like it was the last rep of a set.  `LOC_S166_ALEX_TURNAWAY_03` ⟨ADAPTED⟩
- Flags on turn-away: set `jess_home_done` and `jess_home_turnaway`. Flags on pass: set `jess_home_done` and `jess_home_played`.
- **Skips with the gate:** [167, 168, 169, 170, 171, 172]. 166 starts the investigation phase (she explains the planted steroids and lets him help). 167–172 are the footage search, evidence review, coach confrontation, relief, continued investigation, and review prep. They cannot play as written if she sent him away and is 'doing this alone.' The turn-away already tells him steroids were planted, so the world fact exists; the investigation with him does not.
- **Next independent events still play.** 192 (Jess's call: cleared) is its own repair gate. Clearance can still happen in the world; the existing 192 turn-away already has her tell him she is cleared.
- **On a pass:** follow-on scenes [167, 168, 169, 170, 171, 172] play as written (plays right after the gate scene, as in canon, when the gate is passed).
- **Later canon:** 192, 276–280 (Olympics) do not require Alex to have run the investigation. Who planted the steroids stays unknown.

### 192: Street: Jess's call: cleared · Jess repair (≥ +40) · `jess_repair_192`

- **Jess**: Yeah. I'm cleared. Coach told me an hour ago.  `LOC_S192_JESS_TURNAWAY_01` ⟨ADAPTED⟩
- **Jess**: You didn't need to hear it from me. I've got practice.  `LOC_S192_JESS_TURNAWAY_02` ⟨ADAPTED⟩
- *Alex (narration)*: The call ended before I could ask who did it. She probably didn't know either.  `LOC_S192_ALEX_TURNAWAY_03` ⟨ADAPTED⟩
- Flags on turn-away: set `jess_repair_done` and `jess_repair_turnaway`. Flags on pass: set `jess_repair_done` and `jess_repair_played`.
- **Skips with the gate:** none. Phone call; no follow-on. The turn-away already conveys that she is cleared and is going on (practice / Olympics). Who planted the drugs stays unknown.

### 193: Riley's apartment: Riley is struggling · Riley repair (≥ +40) · `riley_repair_193`

- **Riley**: Don't. Everyone online already has an opinion. I don't need one in person.  `LOC_S193_RILEY_TURNAWAY_01` ⟨ADAPTED⟩
- **Riley**: I'm fine. I'm totally fine. Go.  `LOC_S193_RILEY_TURNAWAY_02` ⟨ADAPTED⟩
- *Alex (narration)*: Her phone buzzed on the counter the whole time. She didn't look at it, and she didn't look at me.  `LOC_S193_ALEX_TURNAWAY_03` ⟨ADAPTED⟩
- Flags on turn-away: set `riley_repair_done` and `riley_repair_turnaway`. Flags on pass: set `riley_repair_done` and `riley_repair_played`.
- **Skips with the gate:** [194]. Scene 194 is Riley's living room, same apartment: Alex comforts her. He was sent away at the door.
- **Next independent events still play.** 195 is Sarah's house, an independent next event.
- **On a pass:** follow-on scenes [194] play as written (plays right after the gate scene, as in canon, when the gate is passed).
- **Later canon:** The viral-video fallout is already established at 152. No later beat requires the 194 comfort conversation.

### 195: Sarah's house: Sarah's blackmail crisis · Sarah repair (≥ +40) · `sarah_repair_195`

- **Sarah**: I'm handling it. I don't need a conscience on my porch.  `LOC_S195_SARAH_TURNAWAY_01` ⟨ADAPTED⟩
- **Sarah**: Sometimes the action is ugly. Go home, Alex.  `LOC_S195_SARAH_TURNAWAY_02` ⟨ADAPTED⟩
- *Alex (narration)*: She closed the door quietly. That was worse than slamming it.  `LOC_S195_ALEX_TURNAWAY_03` ⟨ADAPTED⟩
- Flags on turn-away: set `sarah_repair_done` and `sarah_repair_turnaway`. Flags on pass: set `sarah_repair_done` and `sarah_repair_played`.
- **Skips with the gate:** [196]. Scene 196 is Sarah's living room, immediately after: Alex talks her out of the unethical alliance. He never went inside.
- **Next independent events still play.** 197 is Olivia on the bench, an independent next event.
- **On a pass:** follow-on scenes [196] play as written (plays right after the gate scene, as in canon, when the gate is passed).
- **Later canon:** Canon does not later state whether Sarah took the alliance. 266 (election win; she recognizes his role in general) and 282 (mayoral office) do not name it. The moral choice is unresolved off-screen; no later beat strictly breaks. No off-screen outcome was invented.

### 197: Street: Olivia on the bench · Olivia repair (≥ +40) · `olivia_repair_197`

- **Olivia**: Whatever you're about to say, it won't fix anything.  `LOC_S197_OLIVIA_TURNAWAY_01` ⟨ADAPTED⟩
- **Olivia**: Ew. Pity is gross. Leave me alone, Alex.  `LOC_S197_OLIVIA_TURNAWAY_02` ⟨ADAPTED⟩
- *Alex (narration)*: I left her on the bench under the stars. She didn't watch me go.  `LOC_S197_ALEX_TURNAWAY_03` ⟨ADAPTED⟩
- Flags on turn-away: set `olivia_repair_done` and `olivia_repair_turnaway`. Flags on pass: set `olivia_repair_done` and `olivia_repair_played`.
- **Skips with the gate:** [198, 199]. 198–199 are the same bench encounter: she opens up, then rejects the older man. She told him to leave.
- **Still plays after a turn-away:** [200]. 200 is Alex returning home after the Olivia encounter; that still holds if he was turned away.
- **On a pass:** follow-on scenes [198, 199] play as written (plays right after the gate scene, as in canon, when the gate is passed).
- **Later canon:** User, Nov 29, 2026, 6:25 PM CT: "keep 198–199 skipped." Under as-if-it-occurred, her rejection of the older man stands as world state, so 205, 225, 260–262 stay consistent. 286 gets a softened variant when both 197 and 205 were turn-aways (user: "soften it after both turn-aways"). 262 remains a later offer, not a repeat of 205.
- **User call `Q_OLIVIA_OLDER_MAN`** (confirmed): confirmed_skip_198_199.

### 201: Amber's apartment: Amber's illicit plan · Amber repair (≥ +40) · `amber_repair_201`

- **Amber**: If you're here to tell me what I can't do, the line's long.  `LOC_S201_AMBER_TURNAWAY_01` ⟨ADAPTED⟩
- **Amber**: I'll figure it out. I always do. Without you.  `LOC_S201_AMBER_TURNAWAY_02` ⟨ADAPTED⟩
- *Alex (narration)*: Her laptop was open behind her. She angled the screen away before she shut the door.  `LOC_S201_ALEX_TURNAWAY_03` ⟨ADAPTED⟩
- Flags on turn-away: set `amber_repair_done` and `amber_repair_turnaway`. Flags on pass: set `amber_repair_done` and `amber_repair_played`.
- **Skips with the gate:** [202, 203, 204]. User, Nov 29, 2026, 6:25 PM CT: "skip 203–204" after the 201 turn-away (this differs from the v4.3.1 default, which played them). 202 is the same-apartment confrontation. 203–204 are the immediate brand/platform collaboration outing. A skipped scene scores nobody, including Riley at 203–204.
- **Next independent events still play.** 205 is Olivia's new home, an independent next event.
- **On a pass:** follow-on scenes [202, 203, 204] play as written (plays right after the gate scene, as in canon, when the gate is passed).
- **Later canon:** Downstream: 262 (Olivia's later career offer with Amber) does not name 203–204 and still plays. 270 (group outfit: Amber, Riley, and Anya) and 283 (Amber's company has recovered) do not name the 203 collaboration as a prerequisite, so they play as written. No 270/283 variants were invented.
- **User call `Q_AMBER_COLLAB`** (confirmed): confirmed_skip_203_204.

### 205: Olivia's new home: Alex offers help · Olivia home (≥ +20) · `olivia_home_205`

- **Olivia**: Don't look at the boxes. Don't look at anything.  `LOC_S205_OLIVIA_TURNAWAY_01` ⟨ADAPTED⟩
- **Olivia**: I don't need help. I need you to leave before you see more.  `LOC_S205_OLIVIA_TURNAWAY_02` ⟨ADAPTED⟩
- *Alex (narration)*: The new place was smaller than her old foyer. She made sure I only saw the doorway.  `LOC_S205_ALEX_TURNAWAY_03` ⟨ADAPTED⟩
- Flags on turn-away: set `olivia_home_done` and `olivia_home_turnaway`. Flags on pass: set `olivia_home_done` and `olivia_home_played`.
- **Skips with the gate:** [206]. 206 is the same home visit: Olivia accepts the opportunity he offered. She only let him see the doorway.
- **Still plays after a turn-away:** [207]. 207 is the walk home; he can still reflect after being turned away.
- **On a pass:** follow-on scenes [206] play as written (plays right after the gate scene, as in canon, when the gate is passed).
- **Later canon:** 262 (Alex and Amber offer her a fashion-consultant role) can still play as a later offer. No canon line says it is a repeat of 205.
- **Scene 286 later variant** (Olivia, when `{'flags': ['olivia_repair_turnaway', 'olivia_home_turnaway']}`; ⟨ADAPTED⟩, user approved): Don't make a thing of it. I told you to go. Twice. You came back anyway. That's… noted.  `LOC_S286_OLIVIA_AFTER_TURNAWAY_01`
  Replaces: Scene 286 beat: "Olivia sincerely thanks Alex for believing in her and helping her rebuild her life." The canon prose is not edited. User, Nov 29, 2026, 6:25 PM CT: "soften it after both turn-aways." GM review L4 alternative (262 still plays). Used only when both 197 and 205 were turn-aways. Canon 286 stands if either gate was passed. Pending user okay.

### 208: Anya's apartment: Alex proposes a new plan · Anya repair (≥ +40) · `anya_repair_208`

- **Anya**: Stefan says I don't need anybody else's plans. Maybe he's right.  `LOC_S208_ANYA_TURNAWAY_01` ⟨ADAPTED⟩
- **Anya**: Don't make me pick tonight.  `LOC_S208_ANYA_TURNAWAY_02` ⟨ADAPTED⟩
- *Alex (narration)*: She held the door like she might open it again. She didn't.  `LOC_S208_ALEX_TURNAWAY_03` ⟨ADAPTED⟩
- Flags on turn-away: set `anya_repair_done` and `anya_repair_turnaway`. Flags on pass: set `anya_repair_done` and `anya_repair_played`.
- **Skips with the gate:** [209, 210, 211]. 209–211 are the plan itself: they leave together, arrive at Riley's, and propose Anya's original music for Riley's videos. She would not pick tonight and did not open the door.
- **Still plays after a turn-away:** [212, 213]. 212–213 are the walk home and basement; he can still go home (the 'optimistic about the women helping one another' line in 212 is general enough to stand, or play without inventing a new plan). Because 210–211 are group scenes (Riley + Anya), a 208 turn-away means the whole of 209–211 does not play or score for anyone, including Riley.
- **On a pass:** follow-on scenes [209, 210, 211] play as written (plays right after the gate scene, as in canon, when the gate is passed).
- **Later canon:** 287 (Anya has begun reclaiming her creative independence) does not name the 211 collaboration. Stefan's control is established earlier (159–164). The 208 escape plan is not shown if this gate is missed; no later beat strictly requires it on-screen.

### 214: Lily's apartment: Thank-you dinner · Lily repair (≥ +40) · `lily_repair_214`

- **Lily**: I made too much pasta. I'm going to eat it alone. That's… a choice.  `LOC_S214_LILY_TURNAWAY_01` ⟨ADAPTED⟩
- **Lily**: Tonight it doesn't feel like a thank-you. It feels like a habit.  `LOC_S214_LILY_TURNAWAY_02` ⟨ADAPTED⟩, user approved
- *Alex (narration)*: It smelled like garlic in the hallway. The door stayed shut.  `LOC_S214_ALEX_TURNAWAY_03` ⟨ADAPTED⟩
- Flags on turn-away: set `lily_repair_done` and `lily_repair_turnaway`. Flags on pass: set `lily_repair_done` and `lily_repair_played`.
- **Skips with the gate:** [215, 216]. 215–216 are the overnight stay and morning in her bedroom after the thank-you dinner. The door stayed shut.
- **Next independent events still play.** 217 begins Act IX (group outing), an independent next event.
- **On a pass:** follow-on scenes [215, 216] play as written (plays right after the gate scene, as in canon, when the gate is passed).

Voice notes: Riley (high-octane, "Like, actually"), Amber (on the clock, no time wasted), Lily (apologizing, then catching it), Anya ("time is a suggestion", the unfinished song), Jess (training language, no sympathy), Sarah ("change doesn't happen without action", public life), Olivia ("Ew", pride about the smaller home). The canon facts used are only those in the scene headings and beats: the unfinished video and the viral fallout, the pitch and the business collapse, the confession and the thank-you dinner, Stefan's control, the planted steroids and the cleared call, the mayoral race and the alliance, the smaller home and the bench.

Three turn-away lines were lightly rewritten from v4.2a so they do not promise a later make-up: Amber 83 line 2, Sarah 93 line 2, and Lily 214 line 2. In v4.3.1, Lily 214 line 2 was rewritten again so it does not repeat line 1's “I'm eating it alone.” The five lines (138 bridge, 286, N6, Lily 214 line 2, scene 54 Alexa) were approved by the user on the card "Are these five lines okay?" (answer: "Approve all five lines as written"). Retry invites and late-makeup / late-follow openings were removed.

## 3. Follow-on skip table

| Gate | Pass: follow-ons play | Turn-away: phase skips | Still plays after turn-away |
|---|---|---|---|
| `anya_home_052` | [53] | [53] | [54, 55] |
| `riley_home_065` | — | — | — |
| `amber_home_083` | — | — | — |
| `sarah_home_093` | [94] | [94] | — |
| `lily_home_134` | [135, 136, 137] | [135, 136, 137] | [138, 139, 140, 141, 142, 143, 144] |
| `jess_home_166` | [167, 168, 169, 170, 171, 172] | [167, 168, 169, 170, 171, 172] | — |
| `jess_repair_192` | — | — | — |
| `riley_repair_193` | [194] | [194] | — |
| `sarah_repair_195` | [196] | [196] | — |
| `olivia_repair_197` | [198, 199] | [198, 199] | [200] |
| `amber_repair_201` | [202, 203, 204] | [202, 203, 204] | — |
| `olivia_home_205` | [206] | [206] | [207] |
| `anya_repair_208` | [209, 210, 211] | [209, 210, 211] | [212, 213] |
| `lily_repair_214` | [215, 216] | [215, 216] | — |

## 4. Reachability (raw values, v4.3.3 skip rule)

- Good (+290) is reachable for every woman on best individual, second-best individual, canon individual, and pursued-best / pursued-second shared paths: `True`, `True`, `True`, `True`, `True`.
- Bad (≤ −150) is reachable for every woman on worst individual: `True`.
- Canon paths have no turn-aways: `True`. Canon paths have no turn-aways, so skipped phases never fire on the canon route. TRUE (all seven ≥ +320 plus the Alexa sacrifice) is unchanged from v4.2a on that path.
- From just below each gate, remaining scenes (excluding the skipped phase) can still reach Good: `True`; and can still reach Bad: `True`.
- Canon TRUE-path rows parsed: `341` of 341 (Help + Stay counted as one choice, Help +10). A skipped scene scores nobody: `True`. Lily 134 still_play 138–144 is data-driven: `True`. After an Amber 201 turn-away, 203–204 score nobody (including Riley): `True`. After an Olivia 197 turn-away, 198–199 stay skipped: `True`. Good +290 is a User decision, Oct 18, 2026 (via Game Master); GDD 7.1(i) and K46.

| Gate | Narrow miss at gate → end (policy continues) | Deep miss at gate → end (then best play) | Focus scenes after, excluding skip / max gain |
|---|---|---|---|
| `anya_home_052` | 14.0 → 334.0 (good) | -55.0 → 500 (good) | 43 / +678 |
| `riley_home_065` | 16.0 → 406.5 (good) | -110.0 → 500 (good) | 47 / +743 |
| `amber_home_083` | 7.0 → 500 (good) | -120.0 → 500 (good) | 41 / +693 |
| `sarah_home_093` | 0.0 → 500 (good) | -95.0 → 500 (good) | 39 / +638 |
| `lily_home_134` | 3.0 → 191.0 (neutral) | -225.0 → 278.0 (neutral) | 34 / +553 |
| `jess_home_166` | 18.0 → 452.0 (good) | -120.0 → 353.0 (good) | 29 / +483 |
| `jess_repair_192` | 32.0 → 458.0 (good) | -120.0 → 345.0 (good) | 28 / +465 |
| `riley_repair_193` | 33.5 → 313.0 (good) | -337.0 → 181.5 (neutral) | 33 / +535 |
| `sarah_repair_195` | 23.0 → 500 (good) | -165.0 → 375.0 (good) | 34 / +540 |
| `olivia_repair_197` | 26.0 → 305.0 (good) | -145.0 → 320.0 (good) | 28 / +495 |
| `amber_repair_201` | 38.0 → 500 (good) | -255.0 → 280.0 (neutral) | 32 / +535 |
| `olivia_home_205` | 16.0 → 265.0 (neutral) | -145.0 → 320.0 (good) | 26 / +465 |
| `anya_repair_208` | 25.0 → 145.0 (neutral) | -225.0 → 240.0 (neutral) | 28 / +465 |
| `lily_repair_214` | 21.0 → 121.0 (neutral) | -280.0 → 165.0 (neutral) | 27 / +445 |

Headroom checks: good after each narrow miss = {'riley_home_065': True, 'riley_repair_193': True, 'amber_home_083': True, 'amber_repair_201': True, 'lily_home_134': True, 'lily_repair_214': True, 'anya_home_052': True, 'anya_repair_208': True, 'jess_home_166': True, 'jess_repair_192': True, 'sarah_home_093': True, 'sarah_repair_195': True, 'olivia_home_205': True, 'olivia_repair_197': True}; good after each deep miss (worst until the gate, then best) = {'riley_home_065': True, 'riley_repair_193': False, 'amber_home_083': True, 'amber_repair_201': False, 'lily_home_134': True, 'lily_repair_214': False, 'anya_home_052': True, 'anya_repair_208': False, 'jess_home_166': True, 'jess_repair_192': True, 'sarah_home_093': True, 'sarah_repair_195': True, 'olivia_home_205': True, 'olivia_repair_197': True}.

Builder checks (`later_gates.v4_3_3.json → checks`): gates = 14, act1_gates = 0, every_gate_has_lines = True, loc_keys = 47, loc_all_turnaway_or_continuity = True, lily_134_still_play_matches_default = True, lily_134_skip_is_135_137 = True, lily_134_has_bridge = True, lily_134_no_140_143_144_variants = True, lily_138_bridge_is_replacement = True, amber_201_skips_203_204 = True, olivia_197_skips_198_199 = True, olivia_286_variant_needs_both = True, leave_sets_no_outcome_flag = True, anya_later_turnaway_variant = True, skip_and_still_play_disjoint = True, no_retry_loc = True, no_reopen_fields = True, no_shut_or_retry_flags = True, both_branches_reach_done = True, every_done_reaches_end = True, follow_on_gates = ['amber_repair_201', 'anya_home_052', 'anya_repair_208', 'jess_home_166', 'lily_home_134', 'lily_repair_214', 'olivia_home_205', 'olivia_repair_197', 'riley_repair_193', 'sarah_home_093', 'sarah_repair_195'], follow_on_after_every_on_time_pass = True, follow_on_not_on_turnaway_path = True, skip_on_every_turnaway = True, skip_not_on_pass_path = True, turnaway_edge_sets_done_and_turnaway = True, pass_edge_sets_done_and_played = True, pending_user_okay_count = 0, pending_user_okay_keys = [], user_approved_count = True, user_approved_keys = ['LOC_S138_LILY_BRIDGE_01', 'LOC_S286_OLIVIA_AFTER_TURNAWAY_01', 'LOC_S052_ANYA_LATER_AFTER_TURNAWAY_01', 'LOC_S214_LILY_TURNAWAY_02', 'LOC_S054_ALEXA_AFTER_TURNAWAY_01'], approved_lines_flagged_in_json = True, n5_supersedes_r6 = True.
Route graph: `route_graph.py check` ok. Acyclic, 93 nodes, 106 edges, 16,384 start-to-end paths, and 0 edges off a complete path. Every turn-away reaches done → end: True. `cover_routes.py`: {'errors': [], 'ends_reached': ['later_end'], 'playthrough_steps': 54}.

## 5. Confirmed by the user

The four turn-away questions were answered in the widget on Nov 29, 2026, 6:25 PM CT. Their exact words:

- Lily: "play 138–144 with a one-line bridge"
- Olivia: "keep 198–199 skipped"
- Amber: "skip 203–204" (this differs from the v4.3.1 default of playing them)
- Olivia 286: "soften it after both turn-aways"

Confirmed items also include the Nov 22 turn-away rule. The five ADAPTED lines below were approved by the user (card 'Are these five lines okay?', answer 'Approve all five lines as written'):

### Q_LILY_138_BRIDGE · `lily_home_134` · user_approved

**Text:** I know I said I couldn't the other night. I just needed to see you anyway. Being alone is...  `LOC_S138_LILY_BRIDGE_01`

GM review L2. Replaces the canon 138 opening (L5246) after a 134 turn-away; the canon line does not also play. Pending user okay.

### Q_OLIVIA_286 · `olivia_home_205` · user_approved

**Text:** Don't make a thing of it. I told you to go. Twice. You came back anyway. That's… noted.  `LOC_S286_OLIVIA_AFTER_TURNAWAY_01`

GM review L4 alternative (262 still plays after both turn-aways). Used only when both 197 and 205 were turn-aways. Pending user okay.

### Q_ANYA_LATER_N6 · `anya_home_052` · user_approved

**Text:** The song is still unfinished. I didn't let you in last time. The chair can wait.  `LOC_S052_ANYA_LATER_AFTER_TURNAWAY_01`

GM review L3 / N6. Canon anya_later is kept on the pass path. Pending user okay.

### Q_LILY_214_LINE2 · `lily_repair_214` · user_approved

**Text:** Tonight it doesn't feel like a thank-you. It feels like a habit.  `LOC_S214_LILY_TURNAWAY_02`

Still unconfirmed by the user. Keep marked pending user okay.

### Q_SCENE_54_ALEXA · `anya_home_052` · user_approved

**Text:** Don't flatter yourself. I just needed a break from watching you get a door shut in your face. It was nauseating.  `LOC_S054_ALEXA_AFTER_TURNAWAY_01`

Optional Alexa continuity variant after a 52 turn-away. Canon prose is not edited. Pending user okay.

## 6. What this package does not do

- It does not change Act I or the Act I handoff files.
- It does not edit `WCD_Story_Prose.txt`, `WCD_Story_Beats.txt`, or other canon docs.
- It does not send a package to Bug Triage or any other agent.
- It does not edit canon prose. The 138 bridge, 286 line, N6 later-talk line, and the scene 54 Alexa line are ADAPTED loc keys (user approved); 140/143/144 play as written after the bridge. The pass/canon path keeps the original text except where a flagged replacement is used (the 138 opening).
- It does not invent off-screen outcomes for skipped beats (Lily's crisis, the 202 confrontation, a 203–204 collaboration that did not play). Later beats that do not name those events still play as written.