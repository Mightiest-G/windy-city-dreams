# 03 — 291 beats alignment (v1)

Game: Windy City Dreams. Repo audited @ `e0deed0ad070c01a47498d65953392c499b62b60`.

## Numbering

- Beats file: 292 beats. Canon: **293 scenes**. beat n = scene n for n <= 183; beat n = scene n+1 for n >= 184 (scene 184, Lily's nightmare, has no beat); Jess's "I've been cleared" call = beat 191 = scene 192. (WCD_Scene_List_293.txt header L5)
- Older docs (GDD L57, WCD_291_Scene_Dialogue_Assignment) still say 291; that is the pre-Oct-12 count. The game has 293 scenes.
- Diner: beat 220 = scene 221 "Diner — Anya's bizarre milkshake"; scene 220 is "Bowling alley — Competition". The brief's "diner 220" is the beat number.
- Repo: src/game/scenes.gen.ts: 293 rows, generated from WCD_Scene_List_293.txt (127 mandatory, 166 skippable). Table only; it does not play scenes.
- Repo grokScene: scenes.ts L106-108 exact match only (GROK_SCENES[node]); must become <node> and <node>_<digits>, never phone invites.
- Repo mapping: scenes.ts L75-89: 1, 2, 3, 5, 7, 10, 38, 42, 52.

## Coverage

Definitions: **live** = canon scene text and wheel play and attendance is recorded under the scene number; **partial** = something of the scene plays (a Grok-authored or relocated version, an item, or combat only) but canon text/wheel is missing or wrong; **stub** = only the scene-table row exists; **missing** = nothing plays and the scene is a known gap with a spec

| Status | Count | Scenes |
|---|---|---|
| live | 0 | — |
| partial | 74 | 1, 2, 3, 5, 7, 10, 38, 39, 40, 41, 42, 43, 46, 52, 66, 69, 70, 71, 72, 73, 74, 75, 76, 102, 103, 104, 105, 106, 107, 108, 109, 110, 113, 114, 115, 116, 117, 118, 178, 179, 180, 181, 182, 183, 184, 185, 186, 187, 188, 189, 190, 230, 231, 232, 233, 234, 235, 236, 237, 238, 239, 240, 241, 242, 243, 244, 245, 246, 247, 248, 249, 250, 251, 252 |
| stub | 215 | 6, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 31, 32, 33, 34, 35, 36, 37, 47, 48, 49, 50, 51, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 67, 68, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 111, 112, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143, 144, 145, 146, 147, 148, 149, 150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164, 165, 166, 167, 168, 169, 170, 171, 172, 173, 174, 175, 176, 177, 191, 192, 193, 194, 195, 196, 197, 198, 199, 200, 201, 202, 203, 204, 205, 206, 207, 208, 209, 210, 211, 212, 213, 214, 215, 216, 217, 218, 219, 220, 221, 222, 223, 224, 225, 226, 227, 228, 229, 253, 254, 255, 256, 257, 258, 259, 260, 261, 262, 263, 264, 265, 266, 267, 268, 269, 270, 271, 272, 273, 274, 275, 276, 277, 278, 279, 280, 281, 282, 283, 284, 285, 286, 287, 288, 289, 290, 291, 292, 293 |
| missing | 4 | 4, 30, 44, 45 |
| total | 293 | |

**No scene is fully live in the repo.** Every numbered scene that plays uses Grok-authored text, a relocated setting, Grok raw scores, or combat only.

| Act | live | partial | stub | missing |
|---|---|---|---|---|
| I | 0 | 6 | 29 | 2 |
| II | 0 | 17 | 21 | 2 |
| III | 0 | 0 | 23 | 0 |
| IV | 0 | 15 | 4 | 0 |
| V | 0 | 0 | 45 | 0 |
| VI | 0 | 0 | 8 | 0 |
| VII | 0 | 13 | 5 | 0 |
| VIII | 0 | 0 | 26 | 0 |
| IX | 0 | 23 | 16 | 0 |
| X | 0 | 0 | 38 | 0 |

## Per-scene table (non-stub scenes)

| Scene | Beat | Act | Title | Status | Repo nodes | Note |
|---|---|---|---|---|---|---|
| 1 | 1 | I | Alex's parents' basement — The starting point | partial | computer / computer_back (mapped 1) | Grok app opener "Flirt Frenzy. Seven matches..." (content.ts L116), not the approved Day-1 prose (Option 2, Nov 22). Replace text, keep flags. |
| 2 | 2 | I | Abandoned theater — Riley's ghost hunt | partial | riley_date / riley_after (mapped 2) | Canon ghost-hunt setting and a 3-outcome wheel mapped from 7 flavors; close but not the canon wheel. |
| 3 | 3 | I | Lily's apartment — First visit | partial | lily_date / lily_after (mapped 3) | Relocated to a laundromat with Grok text; 3 outcomes mapped to 7 flavors (story-health mapping, Oct 18). Canon is her apartment. |
| 4 | 4 | I | West Side bar — Anya's "gig" | missing | — | Anya first date (item 01); no node, and no scene text. |
| 5 | 5 | I | Track — Jess's first workout | partial | jess_room (mapped 5) | Grok split re-run in her room, Grok +14/-6, no wheel. Canon: track, first workout (see item 01). |
| 7 | 7 | I | Downtown café — Amber's business discussion | partial | amber_date / amber_after (mapped 7) | Canon café setting; 4 Grok outcomes mapped from 7 flavors, Grok raw values (+14 etc.) scaled by m. |
| 10 | 10 | I | Community meeting — Sarah's political world | partial | sarah_room (mapped 10) | Off-duty Wells corner, Grok +14/-4, no wheel. Canon: community meeting (see item 01). |
| 30 | 30 | I | Alex's home — Waiting for Riley / Olivia's call | missing | — | Olivia first meeting, mandatory phone call (item 01); no node, and no scene text. |
| 38 | 38 | II | Dream World crossroads — Entering the dream | partial | alexa_intro (mapped 38) | Grok-authored guide intro mixed with combat tutorial language; canon crossroads prose not used. |
| 39 | 39 | II | Path toward the Dream Factory — Approaching the structure | partial | (Factory F1) | Played only as a combat floor; no scene text. |
| 40 | 40 | II | Dream Factory entrance — Entering the factory | partial | (Factory F2) | Played only as a combat floor; no scene text. |
| 41 | 41 | II | Dream Factory hallway — The machinery | partial | (Factory F3) | Played only as a combat floor; no scene text. |
| 42 | 42 | II | Mirror chamber — The many versions of Alex | partial | mirror_gate (mapped 42) + Factory F4 | Repo F4 has three Mirror Selves (ruled layout), but the mapped node mirror_gate is the old single-Mirror fight on "Old factory floor"; the mirror chamber prose is not played. |
| 43 | 43 | II | Mirror chamber — Fight with the "Real Alex" | partial | (Factory F5 real-alex) | Real Alex fight exists on F5 but is not attended/mapped as 43 in the repo, and the 32-line prose is absent (see item 05). |
| 44 | 44 | II | Dream Factory corridor — The Reality door | missing | — | Reality door (item 05); no node, and no scene text. |
| 45 | 45 | II | White-light threshold — Leaving the factory | missing | — | White-light threshold (item 05); no node, and no scene text. |
| 46 | 46 | II | Parents' basement — Awakening | partial | mom_after | Early version: Mom notices Alex on the stairs; the canon stone awakening prose is not played. |
| 52 | 52 | II | Anya's apartment — Private performance | partial | anya_room (mapped 52) | Grok private performance used as Anya's first meeting; canon home scene is 52 and her first meeting is 4 (see item 01 and Anya pre-52 v3.3). |
| 66 | 66 | II | Coffee-shop bench — Lily finds Alex | partial | lily_chocolate (not mapped) | Lily's chocolate item node exists (content.ts L673-695); accept +5 and 25% max DE, refuse -5. Not in GROK_SCENES, so attendance is not recorded as 66. The coffee-shop bench scene text is not played. |
| 69 | 69 | II | Memory Palace exterior — Approaching the palace | partial | (Memory Palace floors 1-5) | Played only as combat floors with a non-canon boss layout; no scene text. |
| 70 | 70 | II | Memory Palace entrance — Entering the Hall of Memories | partial | (Memory Palace floors 1-5) | Played only as combat floors with a non-canon boss layout; no scene text. |
| 71 | 71 | II | Memory chamber — The first memories | partial | (Memory Palace floors 1-5) | Played only as combat floors with a non-canon boss layout; no scene text. |
| 72 | 72 | II | Deeper Memory Palace corridor — The forgotten memories | partial | (Memory Palace floors 1-5) | Played only as combat floors with a non-canon boss layout; no scene text. |
| 73 | 73 | II | Puppetmaster chamber — Meeting the Puppetmaster | partial | (Memory Palace floors 1-5) | Played only as combat floors with a non-canon boss layout; no scene text. |
| 74 | 74 | II | Puppetmaster chamber — Alex refuses to surrender | partial | (Memory Palace floors 1-5) | Played only as combat floors with a non-canon boss layout; no scene text. |
| 75 | 75 | II | Puppetmaster chamber — Lily's appearance | partial | (Memory Palace floors 1-5) | Played only as combat floors with a non-canon boss layout; no scene text. |
| 76 | 76 | II | Puppetmaster chamber — Defeating the Puppetmaster | partial | (Memory Palace floors 1-5) | Played only as combat floors with a non-canon boss layout; no scene text. |
| 102 | 102 | IV | Path to the labyrinth — Approaching | partial | (Subconscious Labyrinth floors 1-5) | Played only as combat floors with a non-canon boss order; no scene text. |
| 103 | 103 | IV | Conscious Labyrinth — Entering the maze | partial | (Subconscious Labyrinth floors 1-5) | Played only as combat floors with a non-canon boss order; no scene text. |
| 104 | 104 | IV | Labyrinth corridor — High-school memories | partial | (Subconscious Labyrinth floors 1-5) | Played only as combat floors with a non-canon boss order; no scene text. |
| 105 | 105 | IV | Central chamber — The conscious core | partial | (Subconscious Labyrinth floors 1-5) | Played only as combat floors with a non-canon boss order; no scene text. |
| 106 | 106 | IV | Room of Regrets — Entering the sphere | partial | (Subconscious Labyrinth floors 1-5) | Played only as combat floors with a non-canon boss order; no scene text. |
| 107 | 107 | IV | CEO reality — Successful Alex | partial | (Subconscious Labyrinth floors 1-5) | Played only as combat floors with a non-canon boss order; no scene text. |
| 108 | 108 | IV | Musician reality — Famous Alex | partial | (Subconscious Labyrinth floors 1-5) | Played only as combat floors with a non-canon boss order; no scene text. |
| 109 | 109 | IV | Love reality — Perfect relationship | partial | (Subconscious Labyrinth floors 1-5) | Played only as combat floors with a non-canon boss order; no scene text. |
| 110 | 110 | IV | Labyrinth — Reality choices collapse | partial | (Subconscious Labyrinth floors 1-5) | Played only as combat floors with a non-canon boss order; no scene text. |
| 113 | 113 | IV | Parents' basement — False awakening | partial | (Subconscious Labyrinth floors 1-5) | Played only as combat floors with a non-canon boss order; no scene text. |
| 114 | 114 | IV | Bathroom — The wrong reflection | partial | (Subconscious Labyrinth floors 1-5) | Played only as combat floors with a non-canon boss order; no scene text. |
| 115 | 115 | IV | Kitchen — The false version of Mom | partial | (Subconscious Labyrinth floors 1-5) | Played only as combat floors with a non-canon boss order; no scene text. |
| 116 | 116 | IV | Basement — Other Alex returns | partial | (Subconscious Labyrinth floors 1-5) | Played only as combat floors with a non-canon boss order; no scene text. |
| 117 | 117 | IV | Basement — Confrontation with Other Alex | partial | (Subconscious Labyrinth floors 1-5) | Played only as combat floors with a non-canon boss order; no scene text. |
| 118 | 118 | IV | Basement — Alex breaks the illusion | partial | (Subconscious Labyrinth floors 1-5) | Played only as combat floors with a non-canon boss order; no scene text. |
| 178 | 178 | VII | Nightmare Realm crossroads — Entering the nightmare | partial | (Nightmare floors 1-4) | Played only as boss fights; the seven women are paired on floors 2-4; no scene text. |
| 179 | 179 | VII | Nightmare Realm — Approaching the volcano | partial | (Nightmare floors 1-4) | Played only as boss fights; the seven women are paired on floors 2-4; no scene text. |
| 180 | 180 | VII | Volcanic coliseum — Riley's nightmare | partial | (Nightmare floors 1-4) | Played only as boss fights; the seven women are paired on floors 2-4; no scene text. |
| 181 | 181 | VII | Volcanic coliseum — Anya's nightmare | partial | (Nightmare floors 1-4) | Played only as boss fights; the seven women are paired on floors 2-4; no scene text. |
| 182 | 182 | VII | Volcanic coliseum — Amber's nightmare | partial | (Nightmare floors 1-4) | Played only as boss fights; the seven women are paired on floors 2-4; no scene text. |
| 183 | 183 | VII | Volcanic coliseum — Amber's confrontation | partial | (Nightmare floors 1-4) | Played only as boss fights; the seven women are paired on floors 2-4; no scene text. |
| 184 | — | VII | String arena — Lily's nightmare boss form | partial | (Nightmare floors 1-4) | Played only as boss fights; the seven women are paired on floors 2-4; no scene text. |
| 185 | 184 | VII | Olympic stadium — Jess's nightmare | partial | (Nightmare floors 1-4) | Played only as boss fights; the seven women are paired on floors 2-4; no scene text. |
| 186 | 185 | VII | Olympic stadium — Fighting Jess's nightmare | partial | (Nightmare floors 1-4) | Played only as boss fights; the seven women are paired on floors 2-4; no scene text. |
| 187 | 186 | VII | Paper-storm arena — Sarah's nightmare | partial | (Nightmare floors 1-4) | Played only as boss fights; the seven women are paired on floors 2-4; no scene text. |
| 188 | 187 | VII | Paper-storm arena — Confronting Sarah's nightmare | partial | (Nightmare floors 1-4) | Played only as boss fights; the seven women are paired on floors 2-4; no scene text. |
| 189 | 188 | VII | Nightmare coliseum — Olivia's nightmare | partial | (Nightmare floors 1-4) | Played only as boss fights; the seven women are paired on floors 2-4; no scene text. |
| 190 | 189 | VII | Nightmare coliseum — Facing Olivia's trauma | partial | (Nightmare floors 1-4) | Played only as boss fights; the seven women are paired on floors 2-4; no scene text. |
| 230 | 229 | IX | Graveyard — Death's realm | partial | (Nightmare floor 5: death, 4 phases) | Chain B compressed into one phased Death fight; no scene text. |
| 231 | 230 | IX | Graveyard — First confrontation with Death | partial | (Nightmare floor 5: death, 4 phases) | Chain B compressed into one phased Death fight; no scene text. |
| 232 | 231 | IX | Graveyard — Spectral wolves | partial | (Nightmare floor 5: death, 4 phases) | Chain B compressed into one phased Death fight; no scene text. |
| 233 | 232 | IX | Graveyard — The first brazier | partial | (Nightmare floor 5: death, 4 phases) | Chain B compressed into one phased Death fight; no scene text. |
| 234 | 233 | IX | Graveyard — Lighting the braziers | partial | (Nightmare floor 5: death, 4 phases) | Chain B compressed into one phased Death fight; no scene text. |
| 235 | 234 | IX | Graveyard — Destroying Death's scythe | partial | (Nightmare floor 5: death, 4 phases) | Chain B compressed into one phased Death fight; no scene text. |
| 236 | 235 | IX | Graveyard — Death's second form | partial | (Nightmare floor 5: death, 4 phases) | Chain B compressed into one phased Death fight; no scene text. |
| 237 | 236 | IX | River of regrets — Entering the second trial | partial | (Nightmare floor 5: death, 4 phases) | Chain B compressed into one phased Death fight; no scene text. |
| 238 | 237 | IX | Ghostly barge — Confronting Death as ferryman | partial | (Nightmare floor 5: death, 4 phases) | Chain B compressed into one phased Death fight; no scene text. |
| 239 | 238 | IX | River/barge — The accusing reflections | partial | (Nightmare floor 5: death, 4 phases) | Chain B compressed into one phased Death fight; no scene text. |
| 240 | 239 | IX | River/barge — Accepting his mistakes | partial | (Nightmare floor 5: death, 4 phases) | Chain B compressed into one phased Death fight; no scene text. |
| 241 | 240 | IX | River/barge — Destroying the chains | partial | (Nightmare floor 5: death, 4 phases) | Chain B compressed into one phased Death fight; no scene text. |
| 242 | 241 | IX | River/barge — Defeating the Alex-mimic | partial | (Nightmare floor 5: death, 4 phases) | Chain B compressed into one phased Death fight; no scene text. |
| 243 | 242 | IX | Solid ground — The river disappears | partial | (Nightmare floor 5: death, 4 phases) | Chain B compressed into one phased Death fight; no scene text. |
| 244 | 243 | IX | Celestial courtroom — Judgment Day | partial | (Nightmare floor 5: death, 4 phases) | Chain B compressed into one phased Death fight; no scene text. |
| 245 | 244 | IX | Judgment arena — Alex's failures on trial | partial | (Nightmare floor 5: death, 4 phases) | Chain B compressed into one phased Death fight; no scene text. |
| 246 | 245 | IX | Judgment arena — Fighting the accusations | partial | (Nightmare floor 5: death, 4 phases) | Chain B compressed into one phased Death fight; no scene text. |
| 247 | 246 | IX | Judgment arena — Breaking the scales | partial | (Nightmare floor 5: death, 4 phases) | Chain B compressed into one phased Death fight; no scene text. |
| 248 | 247 | IX | Cosmic void — Death's final form | partial | (Nightmare floor 5: death, 4 phases) | Chain B compressed into one phased Death fight; no scene text. |
| 249 | 248 | IX | Cosmic void — Fighting Death | partial | (Nightmare floor 5: death, 4 phases) | Chain B compressed into one phased Death fight; no scene text. |
| 250 | 249 | IX | Cosmic void — Recovering his memories | partial | (Nightmare floor 5: death, 4 phases) | Chain B compressed into one phased Death fight; no scene text. |
| 251 | 250 | IX | Cosmic void — Destroying the cosmic scythe | partial | (Nightmare floor 5: death, 4 phases) | Chain B compressed into one phased Death fight; no scene text. |
| 252 | 251 | IX | Cosmic void — Death's glowing heart | partial | (Nightmare floor 5: death, 4 phases) | Chain B compressed into one phased Death fight; no scene text. |

All other scenes are stubs (scene-table row only); the full list is in the JSON.

## Alignment plan
1. Phase 0 (rules first): remove the per-woman MULTIPLIER (endings.data.ts L36) and set POPUP_FACTOR to 1 (L47); make grokScene match <node> and <node>_<digits>; enforce gates (GATES_ENFORCED is empty).
2. Phase 1: Act I canon text from v4.2b (scenes 1-37), including first dates 4, 5, 10, 30 (item 01), Anya pre-52 v3.3 and Riley pre-65 v3 (already GM-approved and handed to Bug Triage) and Amber pre-83 (item 04).
3. Phase 2: Act II from act2_v1_1b: 38 crossroads prose, 39-42 chamber prose, 43-45 (item 05), 46 awakening, 50-66 story scenes; Memory Palace 68-77.
4. Phase 3: Acts III-X (78-293), story text from the beats/prose; dream floors per item 02.
5. Legacy padding nodes (riley_return, lily_return, amber_return, *_later, *_room) must not record canon attendance.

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
