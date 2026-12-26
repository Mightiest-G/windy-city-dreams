#!/usr/bin/env python3
"""WCD v4.3.3 later-gate turn-away package.

User rule (Nov 22, 2026, 1:58 PM CT, in their own words):
  "when Alex doesn't reach that threshold the women turn him away and the
   phase skips as of the event occurred in the story continues onto the next events."

Reading: if Alex is below a woman's home-interior gate (+20) or Act VIII repair
gate (+40), the gate scene plays as a short turn-away, the gated phase is skipped,
and the story carries on to the next independent events as though the beat happened
in the timeline (the slot is consumed; the calendar moves on). There is no owed
scene, no reopen, no retry invite, no make-up visit, and no carry-over into a later
act.

This replaces the GM-relayed v4.2/v4.2a draft ("route stays shut until affinity
rises / owed scene reopens later").

Lines are Story Editor's own writing (ADAPTED), built only on the canon scene
headings and beats (GDD 7.1(i) gate table; WCD_Scene_List_293; WCD_Story_Beats.txt)
and each woman's canon voice. Canon docs are not edited.
"""
from __future__ import annotations
import json, os, sys
from collections import defaultdict

OUT = os.path.dirname(os.path.abspath(__file__))
HOME, REPAIR = 20, 40

# (woman, kind, scene, canon heading, turn-away lines [(speaker, text)])
# Retry invites from v4.2a are dropped. Three "come back / another time" hooks
# that implied a later make-up were lightly rewritten so they close the beat tonight.
G = [
 ('anya', 'home', 52, "Anya's apartment: Private performance",
  [('ANYA', "Not tonight. The song isn't in the mood for an audience."),
   ('ANYA', "Time is a suggestion. Tonight it's suggesting no."),
   ('ALEX', "A few chords came through the door after it closed. Unfinished, like everything she plays.")]),
 ('riley', 'home', 65, "Riley's place: The unfinished video",
  [('RILEY', "Not tonight, Alex. You'd just pretend you watched it."),
   ('RILEY', "I'm editing. Alone. That's how it works now."),
   ('ALEX', "The door stayed half-open long enough to make the point. Then it closed.")]),
 ('amber', 'home', 83, "Amber's studio apartment: Pitch preparation",
  [('AMBER', "I have a pitch in forty-eight hours and zero minutes for whatever this is."),
   ('AMBER', "I don't have a slot for useful, and I don't have one for you."),
   ('ALEX', "She was typing again before the door finished shutting.")]),
 ('sarah', 'home', 93, "Sarah's house: Celebration",
  [('SARAH', "It's a room full of donors and volunteers, Alex. Tonight isn't about you."),
   ('SARAH', "Change doesn't happen without action. Tonight I don't have any more of it to spend on you."),
   ('ALEX', "Through the window, people were cheering for her. She didn't look back at the porch.")]),
 ('lily', 'home', 134, "Lily's bedroom: Lily's emotional confession",
  [('LILY', "Sorry, I— no. I'm not sorry. I just can't tonight."),
   ('LILY', "It's not you. Okay, it's a little you. Sorry."),
   ('ALEX', "She apologized twice more through the door before she stopped.")]),
 ('jess', 'home', 166, "Jess's apartment: Investigating the doping accusation",
  [('JESS', "I'm not doing sympathy. I'm doing this alone."),
   ('JESS', "Somebody put that stuff in my locker. Until I know who, nobody comes in."),
   ('ALEX', "She shut the door like it was the last rep of a set.")]),
 ('jess', 'repair', 192, "Street: Jess's call: cleared",
  [('JESS', "Yeah. I'm cleared. Coach told me an hour ago."),
   ('JESS', "You didn't need to hear it from me. I've got practice."),
   ('ALEX', "The call ended before I could ask who did it. She probably didn't know either.")]),
 ('riley', 'repair', 193, "Riley's apartment: Riley is struggling",
  [('RILEY', "Don't. Everyone online already has an opinion. I don't need one in person."),
   ('RILEY', "I'm fine. I'm totally fine. Go."),
   ('ALEX', "Her phone buzzed on the counter the whole time. She didn't look at it, and she didn't look at me.")]),
 ('sarah', 'repair', 195, "Sarah's house: Sarah's blackmail crisis",
  [('SARAH', "I'm handling it. I don't need a conscience on my porch."),
   ('SARAH', "Sometimes the action is ugly. Go home, Alex."),
   ('ALEX', "She closed the door quietly. That was worse than slamming it.")]),
 ('olivia', 'repair', 197, "Street: Olivia on the bench",
  [('OLIVIA', "Whatever you're about to say, it won't fix anything."),
   ('OLIVIA', "Ew. Pity is gross. Leave me alone, Alex."),
   ('ALEX', "I left her on the bench under the stars. She didn't watch me go.")]),
 ('amber', 'repair', 201, "Amber's apartment: Amber's illicit plan",
  [('AMBER', "If you're here to tell me what I can't do, the line's long."),
   ('AMBER', "I'll figure it out. I always do. Without you."),
   ('ALEX', "Her laptop was open behind her. She angled the screen away before she shut the door.")]),
 ('olivia', 'home', 205, "Olivia's new home: Alex offers help",
  [('OLIVIA', "Don't look at the boxes. Don't look at anything."),
   ('OLIVIA', "I don't need help. I need you to leave before you see more."),
   ('ALEX', "The new place was smaller than her old foyer. She made sure I only saw the doorway.")]),
 ('anya', 'repair', 208, "Anya's apartment: Alex proposes a new plan",
  [('ANYA', "Stefan says I don't need anybody else's plans. Maybe he's right."),
   ('ANYA', "Don't make me pick tonight."),
   ('ALEX', "She held the door like she might open it again. She didn't.")]),
 ('lily', 'repair', 214, "Lily's apartment: Thank-you dinner",
  [('LILY', "I made too much pasta. I'm going to eat it alone. That's… a choice."),
   ('LILY', "Tonight it doesn't feel like a thank-you. It feels like a habit."),
   ('ALEX', "It smelled like garlic in the hallway. The door stayed shut.")]),
]
G.sort(key=lambda x: x[2])

# Same-visit / same-encounter follow-ons. Default: they skip with the gate because
# Alex was turned away and is not inside / the conversation does not continue.
# Travel-home scenes after a turn-away still play (he leaves and goes home).
# Independently scheduled later scenes still play as written.
PHASE = {
 'anya_home_052': dict(
     skip=[53],
     skip_why="Scene 53 is 'After the performance, Alex and Anya discuss…' in the same apartment. Without the performance he is not inside.",
     still_play=[54, 55],
     still_play_why="Bus and parents' house: he was turned away and goes home. 'After leaving Anya's apartment' still holds. Scene 54 has an optional, flagged Alexa continuity variant (prose L2407) when 52 was a turn-away; the canon line stays on a pass.",
     on_pass_follow=[53],
     on_pass_follow_headings={53: "Anya's apartment — Talking about dreams"},
     still_play_variants=[dict(
         scene=54, speaker='Alexa', optional=True, needs_user_signoff=False, status='user_approved',
         approved_by="user, card 'Are these five lines okay?', answer 'Approve all five lines as written'", mark='ADAPTED',
         when={'flag': 'anya_home_turnaway'},
         replaces='Alexa\'s line at WCD_Story_Prose.txt L2407: "Don\'t flatter yourself. I just needed a break from all your heartfelt bonding. It was nauseating."',
         key='LOC_S054_ALEXA_AFTER_TURNAWAY_01',
         text="Don't flatter yourself. I just needed a break from watching you get a door shut in your face. It was nauseating.",
         note='Optional continuity variant for after a 52 turn-away. The canon prose is not edited. Pending the user\'s sign-off. On a pass (anya_home_played) the canon line is kept.')],
     pass_live_rules=dict(
         source='GM Act II review N5, folded here because scene 52 ships with this home gate.',
         n5_supersedes_r6='N5 supersedes the earlier R6 ruling (anya_setlist now off on Leave). The approved Act II build still sets anya_setlist on Direct + Leave; that behaviour is dormant while scene 52 is on hold, and is to be fixed in the future 52 build.',
         leave='Leave sets NO outcome flag on any path. On Leave, anya_played and anya_setlist are both off. Direct + Leave therefore shows no Stalled.',
         keep_on_every_path=['anya_room_done', 'anya_room off', 'clearDate', 'slot'],
         journals='anya_wrong and anya_single are written only on Stay/dismiss, not on Leave.',
         empathetic_leave='Empathetic + Leave keeps cha +1, xp 16, energy -10.',
         anya_single=dict(id='anya_single', title='A product', mark='ADAPTED',
                          when='Stay or dismiss after Direct',
                          key='LOC_S052_ALEX_JOURNAL_ANYA_SINGLE_01',
                          text='I told her to make it pay. She heard a hobby. She finished the song like a sales pitch. There is no one else to blame.')),
     later_talk_variant=dict(
         id='anya_later', speaker='Anya', mark='ADAPTED',
         when={'flag': 'anya_home_turnaway'},
         canon_on_pass='The chair is still here. The song is still unfinished…',
         replaces='Live anya_later (content.ts): "The chair is still here. The song is still unfinished…" implies Alex was inside.',
         key='LOC_S052_ANYA_LATER_AFTER_TURNAWAY_01',
         text="The song is still unfinished. I didn't let you in last time. The chair can wait.",
         needs_user_signoff=False, status='user_approved',
         approved_by="user, card 'Are these five lines okay?', answer 'Approve all five lines as written'",
         note='GM Act II review N6 / v4.3.3 L3. Canon anya_later is kept on the pass path (anya_home_played). This variant is used after a 52 turn-away. Pending user okay.')),
 'riley_home_065': dict(skip=[], skip_why="No same-visit follow-on. Scene 66 is Lily at a coffee shop.", still_play=[], on_pass_follow=[]),
 'amber_home_083': dict(skip=[], skip_why="No same-visit follow-on. Scene 84 is Sarah's speech.", still_play=[], on_pass_follow=[]),
 'sarah_home_093': dict(
     skip=[94],
     skip_why="Scene 94 is Sarah's bedroom, same night as the party: she reveals regrets from her police years. He never went inside.",
     still_play=[],
     still_play_why="Scene 95 is an independent street encounter with Olivia.",
     on_pass_follow=[94],
     on_pass_follow_headings={94: "Sarah's bedroom — Sarah reveals her past"},
     later_canon="No later beat names the police-years regrets. 173 (damaging information), 266 (election win) and 282 (mayoral office) do not depend on 94."),
 'lily_home_134': dict(
     skip=[135, 136, 137],
     skip_why="135 is the morning aftermath of the intimate night. 136–137 (bathroom crisis; recovery conversation) cannot play as written if Alex left after the turn-away: he would not wake beside her or find her on the bathroom floor. No off-screen or phone-call version of the crisis is written (that would be new canon).",
     still_play=[138, 139, 140, 141, 142, 143, 144],
     still_play_why="User, Nov 29, 2026, 6:25 PM CT: \"play 138–144 with a one-line bridge.\" 135–137 stay skipped. 141–142 play (141 introduces Olivia's older man). 140, 143 and 144 play as written: Lily stays at Alex's after 138 either way (GM review L1). Lily's Boundary +5 at 136 is not awarded if 136 is skipped.",
     still_play_headings={
         138: "Lily's apartment — Boundary confrontation",
         139: "Alex's bedroom — Another period of exhaustion",
         140: "Kitchen — Lily's disastrous breakfast",
         141: "Park — Olivia with another man",
         142: "Park — Alex confronts Olivia",
         143: "Alex's bedroom — Lily's morning goodbye",
         144: "Lily's apartment — Settling Lily back in"},
     on_pass_follow=[135, 136, 137],
     on_pass_follow_headings={
         135: "Lily's bedroom — Morning aftermath",
         136: "Lily's bathroom — Lily's crisis",
         137: "Lily's bedroom — Recovery conversation"},
     user_call="confirmed_play_138_144_with_bridge",
     user_call_id="Q_LILY_CRISIS",
     later_canon="The user asked for a one-line bridge. 140/143/144 play as written after that bridge; Lily stays at Alex's after 138 either way. No 140/143/144 replacement lines. No off-screen overdose was invented.",
     still_play_bridge=dict(
         scene=138, speaker='Lily', mark='ADAPTED',
         when={'flag': 'lily_home_turnaway'},
         key='LOC_S138_LILY_BRIDGE_01',
         text="I know I said I couldn't the other night. I just needed to see you anyway. Being alone is...",
         replaces='Canon 138 opening (prose L5246): "I just needed to see you. Being alone is…"',
         needs_user_signoff=False, status='user_approved',
         approved_by="user, card 'Are these five lines okay?', answer 'Approve all five lines as written'",
         note="Replaces the canon opening line when lily_home_turnaway is set; the canon line does not also play. Pending user okay. GM review L2.")),
 'jess_home_166': dict(
     skip=[167, 168, 169, 170, 171, 172],
     skip_why="166 starts the investigation phase (she explains the planted steroids and lets him help). 167–172 are the footage search, evidence review, coach confrontation, relief, continued investigation, and review prep. They cannot play as written if she sent him away and is 'doing this alone.' The turn-away already tells him steroids were planted, so the world fact exists; the investigation with him does not.",
     still_play=[],
     still_play_why="192 (Jess's call: cleared) is its own repair gate. Clearance can still happen in the world; the existing 192 turn-away already has her tell him she is cleared.",
     on_pass_follow=[167, 168, 169, 170, 171, 172],
     on_pass_follow_headings={
         167: "Training facility — Security-footage search",
         168: "Jess's apartment — Reviewing the evidence",
         169: "Training facility coach's office — Confronting the coach",
         170: "Jess's apartment — Relief",
         171: "Training facility — Continued investigation",
         172: "Jess's apartment — Preparing for the review"},
     later_canon="192, 276–280 (Olympics) do not require Alex to have run the investigation. Who planted the steroids stays unknown."),
 'jess_repair_192': dict(
     skip=[],
     skip_why="Phone call; no follow-on. The turn-away already conveys that she is cleared and is going on (practice / Olympics). Who planted the drugs stays unknown.",
     still_play=[],
     on_pass_follow=[]),
 'riley_repair_193': dict(
     skip=[194],
     skip_why="Scene 194 is Riley's living room, same apartment: Alex comforts her. He was sent away at the door.",
     still_play=[],
     still_play_why="195 is Sarah's house, an independent next event.",
     on_pass_follow=[194],
     on_pass_follow_headings={194: "Riley's living room — Alex comforts her"},
     later_canon="The viral-video fallout is already established at 152. No later beat requires the 194 comfort conversation."),
 'sarah_repair_195': dict(
     skip=[196],
     skip_why="Scene 196 is Sarah's living room, immediately after: Alex talks her out of the unethical alliance. He never went inside.",
     still_play=[],
     still_play_why="197 is Olivia on the bench, an independent next event.",
     on_pass_follow=[196],
     on_pass_follow_headings={196: "Sarah's living room — Alex confronts Sarah"},
     later_canon="Canon does not later state whether Sarah took the alliance. 266 (election win; she recognizes his role in general) and 282 (mayoral office) do not name it. The moral choice is unresolved off-screen; no later beat strictly breaks. No off-screen outcome was invented."),
 'olivia_repair_197': dict(
     skip=[198, 199],
     skip_why="198–199 are the same bench encounter: she opens up, then rejects the older man. She told him to leave.",
     still_play=[200],
     still_play_why="200 is Alex returning home after the Olivia encounter; that still holds if he was turned away.",
     on_pass_follow=[198, 199],
     on_pass_follow_headings={
         198: "Bench — Olivia opens up",
         199: "Street — Olivia chooses herself"},
     user_call="confirmed_skip_198_199",
     user_call_id="Q_OLIVIA_OLDER_MAN",
     later_canon="User, Nov 29, 2026, 6:25 PM CT: \"keep 198–199 skipped.\" Under as-if-it-occurred, her rejection of the older man stands as world state, so 205, 225, 260–262 stay consistent. 286 gets a softened variant when both 197 and 205 were turn-aways (user: \"soften it after both turn-aways\"). 262 remains a later offer, not a repeat of 205."),
 'amber_repair_201': dict(
     skip=[202, 203, 204],
     skip_why="User, Nov 29, 2026, 6:25 PM CT: \"skip 203–204\" after the 201 turn-away (this differs from the v4.3.1 default, which played them). 202 is the same-apartment confrontation. 203–204 are the immediate brand/platform collaboration outing. A skipped scene scores nobody, including Riley at 203–204.",
     still_play=[],
     still_play_why="205 is Olivia's new home, an independent next event.",
     on_pass_follow=[202, 203, 204],
     on_pass_follow_headings={
         202: "Amber's apartment — Alex confronts Amber",
         203: "Riley's apartment — Business collaboration",
         204: "Amber's house — Amber and Riley agree"},
     user_call="confirmed_skip_203_204",
     user_call_id="Q_AMBER_COLLAB",
     later_canon="Downstream: 262 (Olivia's later career offer with Amber) does not name 203–204 and still plays. 270 (group outfit: Amber, Riley, and Anya) and 283 (Amber's company has recovered) do not name the 203 collaboration as a prerequisite, so they play as written. No 270/283 variants were invented."),
 'olivia_home_205': dict(
     skip=[206],
     skip_why="206 is the same home visit: Olivia accepts the opportunity he offered. She only let him see the doorway.",
     still_play=[207],
     still_play_why="207 is the walk home; he can still reflect after being turned away.",
     on_pass_follow=[206],
     on_pass_follow_headings={206: "Olivia's home — Olivia accepts the opportunity"},
     later_canon="262 (Alex and Amber offer her a fashion-consultant role) can still play as a later offer. No canon line says it is a repeat of 205.",
     later_variants=[dict(
         scene=286, speaker='Olivia', mark='ADAPTED', optional=False,
         when={'flags': ['olivia_repair_turnaway', 'olivia_home_turnaway']},
         replaces='Scene 286 beat: "Olivia sincerely thanks Alex for believing in her and helping her rebuild her life."',
         key='LOC_S286_OLIVIA_AFTER_TURNAWAY_01',
         text="Don't make a thing of it. I told you to go. Twice. You came back anyway. That's… noted.",
         needs_user_signoff=False, status='user_approved',
         approved_by="user, card 'Are these five lines okay?', answer 'Approve all five lines as written'",
         note='User, Nov 29, 2026, 6:25 PM CT: "soften it after both turn-aways." GM review L4 alternative (262 still plays). Used only when both 197 and 205 were turn-aways. Canon 286 stands if either gate was passed. Pending user okay.')]),
 'anya_repair_208': dict(
     skip=[209, 210, 211],
     skip_why="209–211 are the plan itself: they leave together, arrive at Riley's, and propose Anya's original music for Riley's videos. She would not pick tonight and did not open the door.",
     still_play=[212, 213],
     still_play_why="212–213 are the walk home and basement; he can still go home (the 'optimistic about the women helping one another' line in 212 is general enough to stand, or play without inventing a new plan). Because 210–211 are group scenes (Riley + Anya), a 208 turn-away means the whole of 209–211 does not play or score for anyone, including Riley.",
     on_pass_follow=[209, 210, 211],
     on_pass_follow_headings={
         209: "Outside Anya's apartment — Leaving together",
         210: "Riley's driveway — Arriving with Anya",
         211: "Riley's living room — Music collaboration"},
     later_canon="287 (Anya has begun reclaiming her creative independence) does not name the 211 collaboration. Stefan's control is established earlier (159–164). The 208 escape plan is not shown if this gate is missed; no later beat strictly requires it on-screen."),
 'lily_repair_214': dict(
     skip=[215, 216],
     skip_why="215–216 are the overnight stay and morning in her bedroom after the thank-you dinner. The door stayed shut.",
     still_play=[],
     still_play_why="217 begins Act IX (group outing), an independent next event.",
     on_pass_follow=[215, 216],
     on_pass_follow_headings={
         215: "Lily's bedroom — Overnight stay",
         216: "Lily's bedroom — Morning"}),
}

def gid(w, kind, n):
    return f'{w}_{kind}_{n:03d}'

def key(n, who, kind, i):
    return f"LOC_S{n:03d}_{who}_{kind}_{i:02d}"

def build():
    loc, gates = {}, []
    for w, kind, n, head, lines in G:
        T = HOME if kind == 'home' else REPAIR
        tk = []
        for i, (sp, tx) in enumerate(lines, 1):
            k = key(n, sp, 'TURNAWAY', i)
            loc[k] = tx
            rec = dict(speaker=sp.title(), key=k, text=tx)
            if n == 214 and i == 2:
                rec['needs_user_signoff'] = False
                rec['status'] = 'user_approved'
                rec['approved_by'] = "user, card 'Are these five lines okay?', answer 'Approve all five lines as written'"
            tk.append(rec)
        ph = PHASE[gid(w, kind, n)]
        g = dict(
            id=gid(w, kind, n), woman=w, gate=kind, scene=n, heading=head, threshold=T,
            check=f'{w}_affinity >= {T} when scene {n} starts',
            pass_=f'scene {n} plays in full (wheel + pop-ups), then same-visit follow-ons {ph["on_pass_follow"] or "none"} play as written',
            fail=dict(
                plays=f'turn-away version of scene {n} at the same location; the gated phase is then skipped',
                lines=tk, wheel=False, popup=False, affinity_change=0,
                no_show_penalty=False, counts_as_leave=False, time_slot='consumed',
                set_flags=[f'{w}_{kind}_done', f'{w}_{kind}_turnaway'],
                skips_scenes=list(ph['skip']),
                skip_why=ph['skip_why'],
                still_play=list(ph.get('still_play') or []),
                still_play_why=ph.get('still_play_why'),
                still_play_headings={str(s): ph['still_play_headings'][s] for s in ph['still_play']} if ph.get('still_play_headings') else None,
                still_play_variants=list(ph.get('still_play_variants') or []) or None,
                still_play_bridge=ph.get('still_play_bridge')),
            no_reopen=dict(
                owed_scene=False, retry_invite=False, makeup_visit=False,
                route_stays_shut=False, carry_across_acts=False,
                note='The calendar beat is resolved on the turn-away. The story continues to the next independent events. There is no later re-offer.'),
        )
        if ph['on_pass_follow']:
            g['follow_on'] = dict(
                scenes=list(ph['on_pass_follow']),
                headings={str(s): ph['on_pass_follow_headings'][s] for s in ph['on_pass_follow']},
                on_time='plays right after the gate scene, as in canon, when the gate is passed',
                on_turnaway='skipped with the gated phase; does not play, does not score, and is not owed for later',
            )
        if ph.get('still_play_bridge'):
            loc[ph['still_play_bridge']['key']] = ph['still_play_bridge']['text']
        if ph.get('still_play_variants'):
            for v in ph['still_play_variants']:
                loc[v['key']] = v['text']
        if ph.get('later_variants'):
            g['later_variants'] = ph['later_variants']
            for v in ph['later_variants']:
                loc[v['key']] = v['text']
        if ph.get('pass_live_rules'):
            g['pass_live_rules'] = ph['pass_live_rules']
            js = (ph['pass_live_rules'].get('anya_single') or {})
            if js.get('key'):
                loc[js['key']] = js['text']
        if ph.get('later_talk_variant'):
            g['later_talk_variant'] = ph['later_talk_variant']
            loc[ph['later_talk_variant']['key']] = ph['later_talk_variant']['text']
        if ph.get('later_canon'):
            g['later_canon'] = ph['later_canon']
        if ph.get('user_call'):
            g['user_call'] = dict(id=ph['user_call_id'], default=ph['user_call'], note=ph.get('later_canon') or ph['skip_why'])
        gates.append(g)
    for g in gates:
        g['pass'] = g.pop('pass_')
        g['pass_flags'] = [f"{g['woman']}_{g['gate']}_done", f"{g['woman']}_{g['gate']}_played"]

    RULES = dict(
        source='User, Nov 22, 2026, 1:58 PM CT, in their own words: "when Alex doesn\'t reach that threshold the women turn him away and the phase skips as of the event occurred in the story continues onto the next events."',
        replaces='GM-relayed Q2 draft (Nov 15, 2026, 12:45 PM CT, via GM) and the v4.2/v4.2a reading that the route stays shut until affinity rises and the owed scene reopens later (including carry-over across act ends and phone-thread make-ups). Those reopen, retry, late-makeup, and owed-follow-on systems are removed.',
        thresholds=dict(home=HOME, repair=REPAIR, good=290,
                        good_note='Per-woman Good +290 is a User decision, Oct 18, 2026 (via Game Master), recorded in GDD 7.1(i) and K46. The value is locked.',
                        bad=-150, second_date=0,
                        affinity_starts=0,
                        locked='Affinity starts at 0. Gates: second date ≥ 0, home ≥ +20, Act VIII ≥ +40, Bad ≤ −150, Good ≥ +290. Locked by the user Oct 18, 2026. Good +290: User decision, Oct 18, 2026 (via Game Master); GDD 7.1(i) and K46.'),
        second_date_gate='unchanged: below 0 the second date is skipped (user, Nov 15). Turn-away applies to home and repair gates only. The route graph models only the 14 home and repair gates; the second-date skip is in the reachability sim, not in wcd_later_gates_route.',
        template=[
            'Check: <w>_affinity >= threshold when the gate scene starts. Home is +20, repair is +40. Each gate is checked on her affinity alone. A missed home gate does not auto-fail her repair gate, and the reverse holds too. Olivia\'s repair (197) comes before her home (205) in canon order.',
            'Pass: the scene plays in full, with wheel and pop-ups. Same-visit follow-ons play as written. Set <w>_<gate>_done and <w>_<gate>_played.',
            'Fail = turn-away: a short turn-away version at the same location, three lines (two hers, one Alex narration). No wheel, no pop-up, affinity change 0. It is not a Leave and not a no-show. The time slot is consumed.',
            'Phase skip: same-visit / same-encounter follow-on scenes listed on the gate are skipped. A skipped scene does not play or score for anyone (not only the woman who turned Alex away). So after Anya\'s 208 turn-away, Riley also gets nothing at 210-211. Skipped scenes are not owed for later. Travel-home scenes after a turn-away still play (he leaves and goes home). Independently scheduled later scenes still play as written. still_play / skip lists are data-driven on each gate so they can be changed without rewriting the engine.',
            'Timeline: set <w>_<gate>_done and <w>_<gate>_turnaway. The beat is resolved. The story continues to the next independent events as though the calendar event occurred. No reopen check, no retry phone thread, no make-up visit, no carry-over into a later act, no "route stays shut until affinity rises."',
        ],
        scoring_note='Turn-away itself is 0. A skipped scene awards no wheel, pop-up, or extras to anyone (so Lily\'s Boundary +5 at 136 is not awarded if 136 is skipped; Riley scores nothing at 210-211 after an Anya 208 turn-away; and Riley scores nothing at 203-204 after an Amber 201 turn-away). Other scenes still play and still score. Gifts +5 per act start, if enabled, are unchanged.',
        json_representation='gates[] in later_gates.v4_3_3.json; route graph wcd_later_gates_route.v4_3_3.json; loc loc/en.later_gates.v4_3_3.json',
        confirmed_by_user=[
            'Turn-away rule for home (+20) and Act VIII repair (+40) gates (user, Nov 22, 2026, 1:58 PM CT).',
            'When the threshold is missed: she turns him away, the phase skips, and the story continues to the next events as if the event occurred in the timeline.',
            'Lily 134 (user, Nov 29, 2026, 6:25 PM CT, exact words): "play 138–144 with a one-line bridge." 135–137 stay skipped.',
            'Olivia 197 (same widget, exact words): "keep 198–199 skipped."',
            'Amber 201 (same widget, exact words): "skip 203–204." This differs from the v4.3.1 default of playing them.',
            'Olivia 286 (same widget, exact words): "soften it after both turn-aways."',
        ],
        superseded_gm_draft=[
            'Story Editor reading of "route stays shut" and owed scenes carrying across act ends (GM on v4.1, Nov 15, 2026, 1:03 PM CT).',
            'Late make-ups of 93 and 192, and follow-ons 94 and 196 riding with a late make-up (GM on v4.2/v4.2a, Nov 15, 2026, ~1:15 PM CT). Those make-ups no longer exist.',
        ],
        open_for_user=[
            dict(id='Q_LILY_138_BRIDGE', gate='lily_home_134',
                 key='LOC_S138_LILY_BRIDGE_01', status='user_approved', needs_user_signoff=False,
                 approved_by="user, card 'Are these five lines okay?', answer 'Approve all five lines as written'",
                 text="I know I said I couldn't the other night. I just needed to see you anyway. Being alone is...",
                 question='GM review L2. Replaces the canon 138 opening (L5246) after a 134 turn-away; the canon line does not also play. Pending user okay.'),
            dict(id='Q_OLIVIA_286', gate='olivia_home_205',
                 key='LOC_S286_OLIVIA_AFTER_TURNAWAY_01', status='user_approved', needs_user_signoff=False,
                 approved_by="user, card 'Are these five lines okay?', answer 'Approve all five lines as written'",
                 text="Don't make a thing of it. I told you to go. Twice. You came back anyway. That's… noted.",
                 question='GM review L4 alternative (262 still plays after both turn-aways). Used only when both 197 and 205 were turn-aways. Pending user okay.'),
            dict(id='Q_ANYA_LATER_N6', gate='anya_home_052',
                 key='LOC_S052_ANYA_LATER_AFTER_TURNAWAY_01', status='user_approved', needs_user_signoff=False,
                 approved_by="user, card 'Are these five lines okay?', answer 'Approve all five lines as written'",
                 text="The song is still unfinished. I didn't let you in last time. The chair can wait.",
                 question='GM review L3 / N6. Canon anya_later is kept on the pass path. Pending user okay.'),
            dict(id='Q_LILY_214_LINE2', gate='lily_repair_214',
                 key='LOC_S214_LILY_TURNAWAY_02', status='user_approved', needs_user_signoff=False,
                 approved_by="user, card 'Are these five lines okay?', answer 'Approve all five lines as written'",
                 text="Tonight it doesn't feel like a thank-you. It feels like a habit.",
                 question='Still unconfirmed by the user. Keep marked pending user okay.'),
            dict(id='Q_SCENE_54_ALEXA', gate='anya_home_052',
                 key='LOC_S054_ALEXA_AFTER_TURNAWAY_01', status='user_approved', needs_user_signoff=False,
                 approved_by="user, card 'Are these five lines okay?', answer 'Approve all five lines as written'",
                 text="Don't flatter yourself. I just needed a break from watching you get a door shut in your face. It was nauseating.",
                 question='Optional Alexa continuity variant after a 52 turn-away. Canon prose is not edited. Pending user okay.'),
        ],
        not_invented='No off-screen outcomes were written for skipped content (Lily\'s crisis, Olivia rejecting the older man, Sarah\'s alliance, Anya\'s Stefan-escape plan). Later beats that do not name those events still play as written.',
    )

    # Route graph: 14 gates in scene order. Pass vs turn-away only. No shut / retry / makeup / late variants.
    nodes = [dict(id='start', kind='scene')]
    edges = []
    prev = 'start'
    for i, g in enumerate(gates):
        j, ident = f'j_{g["id"]}', g['id']
        w, k, T = g['woman'], g['gate'], g['threshold']
        nxt = f'j_{gates[i+1]["id"]}' if i + 1 < len(gates) else 'later_end'
        nodes += [
            dict(id=j, kind='junction'),
            dict(id=f'{ident}_scene', kind='scene', scene=g['scene']),
            dict(id=f'{ident}_turnaway', kind='scene', scene=g['scene'], variant='turnaway'),
            dict(id=f'{ident}_done', kind='junction'),
        ]
        FO = g.get('follow_on')
        if FO:
            for s in FO['scenes']:
                nodes.append(dict(id=f'{ident}_follow_{s}', kind='scene', scene=s, variant='on_time_follow'))
        skips = g['fail']['skips_scenes']
        if skips:
            nodes.append(dict(id=f'{ident}_phase_skip', kind='junction', skips=skips, variant='phase_skip'))
        if prev:
            edges.append(dict(**{'from': prev, 'to': j}))
        edges.append(dict(**{'from': j, 'to': f'{ident}_scene', 'choice': 'GATE_PASS',
                             'need': {f'{w}_affinity': f'>= {T}'}, 'auto': True}))
        edges.append(dict(**{'from': j, 'to': f'{ident}_turnaway', 'choice': 'GATE_TURNAWAY',
                             'need': {f'{w}_affinity': f'< {T}'}, 'auto': True,
                             'set': {f'{w}_{k}_done': True, f'{w}_{k}_turnaway': True},
                             'note': 'User rule, Nov 22, 2026, 1:58 PM CT: turn-away, phase skips, story continues'}))
        # pass path
        if FO:
            chain = [f'{ident}_scene'] + [f'{ident}_follow_{s}' for s in FO['scenes']]
            for a, b in zip(chain, chain[1:]):
                edges.append(dict(**{'from': a, 'to': b}))
            edges.append(dict(**{'from': chain[-1], 'to': f'{ident}_done',
                                 'set': {f'{w}_{k}_done': True, f'{w}_{k}_played': True}}))
        else:
            edges.append(dict(**{'from': f'{ident}_scene', 'to': f'{ident}_done',
                                 'set': {f'{w}_{k}_done': True, f'{w}_{k}_played': True}}))
        # turn-away path: skip the phase, then done (already flagged on the turnaway edge)
        if skips:
            edges.append(dict(**{'from': f'{ident}_turnaway', 'to': f'{ident}_phase_skip',
                                 'note': f'skips scenes {skips}; not owed'}))
            edges.append(dict(**{'from': f'{ident}_phase_skip', 'to': f'{ident}_done'}))
        else:
            edges.append(dict(**{'from': f'{ident}_turnaway', 'to': f'{ident}_done'}))
        edges.append(dict(**{'from': f'{ident}_done', 'to': nxt}))
        prev = None
    nodes.append(dict(id='later_end', kind='end'))
    route = dict(
        title='WCD later-act home/repair gates v4.3.3 (user Nov 22: turn-away, phase skips, story continues; no reopen)',
        start='start', ends=['later_end'], nodes=nodes, edges=edges)

    # Graph checks
    out_e = defaultdict(list)
    for e in edges:
        out_e[e['from']].append(e['to'])

    def reach(a, b):
        s, q = set(), [a]
        while q:
            u = q.pop()
            if u == b:
                return True
            if u in s:
                continue
            s.add(u)
            q += out_e.get(u, [])
        return False

    def paths_ok(src, must, stop):
        st = [(src, src in must)]
        while st:
            n_, seen = st.pop()
            if n_ == stop:
                if not seen:
                    return False
                continue
            for m in out_e.get(n_, []):
                st.append((m, seen or m in must))
        return True

    def never_on_path(src, banned, stop):
        st = [src]
        seen = set()
        while st:
            n_ = st.pop()
            if n_ in seen:
                continue
            seen.add(n_)
            if n_ in banned and n_ != src:
                return False
            if n_ == stop:
                continue
            st += out_e.get(n_, [])
        return True

    banned_tokens = ('shut', 'reopen', 'reopened', 'retry', 'makeup', 'late_makeup', 'owed')
    graph_text = json.dumps(route) + json.dumps(gates) + json.dumps(loc)
    leak = [t for t in banned_tokens if (t in loc) or any(t in k.lower() for k in loc)]
    # more precise leaks
    loc_leaks = [k for k in loc if any(tok in k.lower() for tok in ('retry', 'makeup', 'followd', 'followc', 'followb', 'lated', 'latec', 'lateb', 'latea'))]
    def _flag_names(g):
        names = list(g['fail']['set_flags']) + list(g['pass_flags'])
        return names
    flag_leaks = []
    for g in gates:
        for name in _flag_names(g):
            for tok in ('_shut', '_reopened', '_retry', '_makeup'):
                if tok in name:
                    flag_leaks.append((g['id'], name))
    # edge set keys must also stay clear of reopen flags
    for e in edges:
        for name in (e.get('set') or {}):
            for tok in ('_shut', '_reopened', '_retry', '_makeup'):
                if tok in name:
                    flag_leaks.append((e.get('from'), name))


    def _approved_flagged(gates, rules):
        want = {q['key'] for q in rules['open_for_user']}
        found = {}
        def walk(obj):
            if isinstance(obj, dict):
                k = obj.get('key')
                if k in want and obj.get('status') == 'user_approved' and obj.get('needs_user_signoff') is False and obj.get('approved_by'):
                    found[k] = True
                for v in obj.values():
                    walk(v)
            elif isinstance(obj, list):
                for v in obj:
                    walk(v)
        walk(gates)
        return want == set(found) and len(found) == 5

    checks = dict(
        gates=len(gates),
        act1_gates=sum(g['scene'] <= 37 for g in gates),
        every_gate_has_lines=all(len(g['fail']['lines']) >= 3 for g in gates),
        loc_keys=len(loc),
        loc_all_turnaway_or_continuity=all(any(tok in k for tok in ('_TURNAWAY_', '_AFTER_TURNAWAY_', '_BRIDGE_', '_JOURNAL_', '_LATER_')) for k in loc),
        lily_134_still_play_matches_default=PHASE['lily_home_134']['still_play'] == [138, 139, 140, 141, 142, 143, 144],
        lily_134_skip_is_135_137=PHASE['lily_home_134']['skip'] == [135, 136, 137],
        lily_134_has_bridge=bool(PHASE['lily_home_134'].get('still_play_bridge')),
        lily_134_no_140_143_144_variants=not any(k in loc for k in (
            'LOC_S140_LILY_AFTER_TURNAWAY_01', 'LOC_S143_LILY_AFTER_TURNAWAY_01', 'LOC_S144_LILY_AFTER_TURNAWAY_01')),
        lily_138_bridge_is_replacement=('Replaces the canon opening' in (PHASE['lily_home_134'].get('still_play_bridge') or {}).get('note', '')),
        amber_201_skips_203_204=PHASE['amber_repair_201']['skip'] == [202, 203, 204],
        olivia_197_skips_198_199=PHASE['olivia_repair_197']['skip'] == [198, 199],
        olivia_286_variant_needs_both=any(v.get('key')=='LOC_S286_OLIVIA_AFTER_TURNAWAY_01' for v in PHASE['olivia_home_205'].get('later_variants') or []),
        leave_sets_no_outcome_flag=('NO outcome flag' in (PHASE['anya_home_052'].get('pass_live_rules') or {}).get('leave', '')),
        anya_later_turnaway_variant=bool(PHASE['anya_home_052'].get('later_talk_variant')),
        skip_and_still_play_disjoint=all(set(PHASE[g['id']].get('skip') or []).isdisjoint(PHASE[g['id']].get('still_play') or []) for g in gates),
        no_retry_loc=not loc_leaks,
        loc_leaks=loc_leaks,
        no_reopen_fields=all('reopen' not in g and 'recovery' not in g for g in gates),
        no_shut_or_retry_flags=not flag_leaks,
        flag_leaks=flag_leaks,
        both_branches_reach_done=all(reach(f"{g['id']}_scene", f"{g['id']}_done") and reach(f"{g['id']}_turnaway", f"{g['id']}_done") for g in gates),
        every_done_reaches_end=all(reach(f"{g['id']}_done", 'later_end') for g in gates),
        follow_on_gates=sorted(g['id'] for g in gates if g.get('follow_on')),
        follow_on_scenes={g['id']: g['follow_on']['scenes'] for g in gates if g.get('follow_on')},
        skip_scenes={g['id']: g['fail']['skips_scenes'] for g in gates},
        follow_on_after_every_on_time_pass=all(
            paths_ok(f"{g['id']}_scene", {f"{g['id']}_follow_{s}" for s in g['follow_on']['scenes']}, f"{g['id']}_done")
            for g in gates if g.get('follow_on')),
        follow_on_not_on_turnaway_path=all(
            never_on_path(f"{g['id']}_turnaway", {f"{g['id']}_follow_{s}" for s in g['follow_on']['scenes']}, f"{g['id']}_done")
            for g in gates if g.get('follow_on')),
        skip_on_every_turnaway=all(
            (not g['fail']['skips_scenes']) or paths_ok(f"{g['id']}_turnaway", {f"{g['id']}_phase_skip"}, f"{g['id']}_done")
            for g in gates),
        skip_not_on_pass_path=all(
            never_on_path(f"{g['id']}_scene", {f"{g['id']}_phase_skip"}, f"{g['id']}_done")
            for g in gates if g['fail']['skips_scenes']),
        turnaway_edge_sets_done_and_turnaway=all(
            any(e.get('choice') == 'GATE_TURNAWAY' and e.get('set', {}).get(f"{g['woman']}_{g['gate']}_done") and e.get('set', {}).get(f"{g['woman']}_{g['gate']}_turnaway")
                for e in edges if e.get('from') == f"j_{g['id']}")
            for g in gates),
        pass_edge_sets_done_and_played=all(
            any(e.get('to') == f"{g['id']}_done" and e.get('set', {}).get(f"{g['woman']}_{g['gate']}_played")
                for e in edges)
            for g in gates),
        pending_user_okay_count=sum(1 for q in RULES['open_for_user'] if q.get('status')=='pending_user_okay'),
        pending_user_okay_keys=[q['key'] for q in RULES['open_for_user'] if q.get('status')=='pending_user_okay'],
        user_approved_count=len(RULES['open_for_user']) == 5 and all(q.get('status')=='user_approved' and q.get('needs_user_signoff') is False and q.get('approved_by') and q.get('key') for q in RULES['open_for_user']),
        user_approved_keys=[q['key'] for q in RULES['open_for_user']],
        approved_lines_flagged_in_json=_approved_flagged(gates, RULES),
        n5_supersedes_r6=bool((PHASE['anya_home_052'].get('pass_live_rules') or {}).get('n5_supersedes_r6')),
    )

    os.makedirs(os.path.join(OUT, 'loc'), exist_ok=True)
    json.dump(dict(rules=RULES, gates=gates, checks=checks, phase=PHASE),
              open(os.path.join(OUT, 'later_gates.v4_3_3.json'), 'w'), indent=1, ensure_ascii=False)
    json.dump(route, open(os.path.join(OUT, 'wcd_later_gates_route.v4_3_3.json'), 'w'), indent=1, ensure_ascii=False)
    json.dump(loc, open(os.path.join(OUT, 'loc', 'en.later_gates.v4_3_3.json'), 'w'), indent=1, ensure_ascii=False)
    return RULES, gates, checks, route, loc

if __name__ == '__main__':
    RULES, gates, checks, route, loc = build()
    failed = [k for k, v in checks.items() if v is False]
    print(json.dumps({k: v for k, v in checks.items() if k not in ('flag_leaks', 'loc_leaks')}, indent=2))
    print(len(loc), 'loc keys')
    if failed:
        print('FAILED CHECKS:', failed, file=sys.stderr)
        sys.exit(1)
    print('ok')
