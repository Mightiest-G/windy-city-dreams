# 02 — Dream floors story spec (v1)

Game: Windy City Dreams. Repo audited @ `e0deed0ad070c01a47498d65953392c499b62b60`. Spec only.

## Crossroads

- Scene 38: repo node `alexa_intro at the crossroads (logic.ts L1792), mapped to 38`.
- Halls: north factory, east palace, south labyrinth, west nightmare (logic.ts L1822-1855).

## Canon sources
- WCD_Canon_Rulings.md §4 scene-to-boss list, §8 dream dungeon progression
- WCD_Scene_List_293.txt
- act2_v1_1b (scenes 38-46 script)

## Dream Factory

- Canon: 4 (Canon §8: path, entrance hall, machinery hall, mirror chamber; boss on floor 4 = mirror selves, then Real Alex; Reality door is the exit, not a floor)
- Repo: 5 floors — F1-F3 mobs only, F4 boss-only three Mirror Selves, F5 boss-only Real Alex (dream.ts L575-578, STORY_ROSTER)
- Ruling: User, Oct 25, 2026 12:07/12:14 PM CT: 5 floors. This later user ruling supersedes the 4-floor Canon §8 line for the Factory.

| Floor | Repo content | Story scenes | Story |
|---|---|---|---|
| 1 | mobs: gearling, steelwing-moth | 39 | Path toward the Dream Factory (beat 39). No story lines play in the repo. |
| 2 | mobs: floor-2 pool | 40 | Dream Factory entrance (beat 40). |
| 3 | mobs: all factory mobs | 41 | Dream Factory hallway, the machinery (beat 41). |
| 4 | boss-only: three Mirror Selves (mirror-self x3, trick gallery) | 42 | Mirror chamber, the many versions of Alex (beat 42). Act II v1.1b: chamber prose L1648-1753, then the F4 fight; mirror_dead stays on 42. |
| 5 | boss-only: Real Alex (regen every 4 turns, enrage on his 8th turn, slip after 4 clean hits) | 43 | Fight with the "Real Alex" (beat 43). Act II hook combat:real-alex. Prose L1759-1852 is not played in the repo. |

Exit: scenes 44, 45, 46 — Reality door (44, prose L1858-1930), white-light threshold (45, L1933-1942), awakening with the stone (46, L1948-2023). None of these play in the repo; the hall ends with the journal line hallEpilogue(factory).

Legacy path: The crossroads still offers "Old factory floor" (logic.ts L1805-1808) with the old moth_gate / mirror_gate (one Mirror Self) combats; the Memory Palace lock also needs mirror_dead from that old fight (dungeon.ts L2074).

## Memory Palace

- Canon: 4 (exterior approach, Hall of Memories, forgotten corridor, Puppetmaster chamber; Lily's light form joins on the boss floor)
- Repo: 5 floors — puppetmaster / conscious-core / puppetmaster / conscious-core / conscious-core (dream.ts L579)
- Ruling: No user ruling found for 5 Palace floors; Canon §8 says 4.

| Floor | Repo content | Story scenes | Story |
|---|---|---|---|
| 1 | puppetmaster (boss) | 69 | Memory Palace exterior. Repo: Puppetmaster as floor-1 boss (canon boss is the last floor). |
| 2 | conscious-core (boss) | 70 | Hall of Memories. Repo: Conscious Core, which canon places in the Labyrinth (scenes 105-106). |
| 3 | puppetmaster (boss) | 71 | Memory chamber, the first memories. |
| 4 | conscious-core (boss); repo floor 5: conscious-core (boss) | 72, 73, 74, 75, 76 | Forgotten corridor, Puppetmaster chamber, Alex refuses, Lily appears (75, lily_light ally), Puppetmaster defeated. Repo puts the Puppetmaster + Lily's Light on F1 and F3 only. |

Exit: scenes 77 — Awakening.

## Subconscious Labyrinth

- Canon: 5 (entry corridors, high-school corridor, Conscious Core chamber, Room of Regrets with what-if doors, false basement; Black-Eye Alex is the floor-5 boss; plain door and star field are the exit)
- Repo: 5 floors — what-if trio / black-eye / what-if trio / black-eye / living-maze (dream.ts L580-583)
- Ruling: Floor count matches; boss order does not.

| Floor | Repo content | Story scenes | Story |
|---|---|---|---|
| 1 | what-if trio (boss) | 102, 103 | Path to and entry into the labyrinth. Repo: the three what-if forms (canon scenes 107-109). |
| 2 | black-eye (boss) | 104 | High-school memories corridor. Repo: Black-Eye Alex. |
| 3 | what-if trio (boss) | 105, 106 | Conscious Core chamber / Room of Regrets. Repo: what-if trio again. |
| 4 | black-eye (boss) | 107, 108, 109, 110 | What-if doors (CEO, Musician, Love), choices collapse. Repo: Black-Eye Alex again. |
| 5 | living-maze (boss) | 113, 114, 115, 116, 117, 118 | False basement, wrong reflection, false Mom, Other Alex (Black-Eye Alex) confrontation. Repo: living-maze "Subconscious Core", a boss canon does not list. |

Exit: scenes 111, 112, 119 — Plain door, field of stars, genuine awakening.

## Nightmare Realm

- Canon: Chain A: volcanic coliseum, one floor per woman, order Riley, Anya, Amber, Lily (184), Jess, Sarah, Olivia (7 floors). Chain B after the hospital crash: graveyard, river, court, void; Death is the boss of each Chain B floor.
- Repo: 5 floors — night-riley / night-anya + night-amber / night-lily + night-jess / night-sarah + night-olivia / death (4 phases) (dream.ts L587)

| Floor | Repo content | Story scenes | Story |
|---|---|---|---|
| 1 | night-riley (boss) | 178, 179, 180 | Nightmare crossroads, approach, Riley's nightmare. |
| 2 | night-anya + night-amber (bosses) | 181, 182, 183 | Anya's nightmare, Amber's nightmare and confrontation. |
| 3 | night-lily + night-jess (bosses) | 184, 185, 186 | Lily's nightmare (scene 184), Jess's nightmare. |
| 4 | night-sarah + night-olivia (bosses) | 187, 188, 189, 190 | Sarah's nightmare, Olivia's nightmare. |
| 5 | death, 4 phases (boss) | 229, 230, 231, 232, 233, 234, 235, 236, 237, 238, 239, 240, 241, 242, 243, 244, 245, 246, 247, 248, 249, 250, 251, 252, 253, 254, 255 | Chain B: Death as Reaper, Ferryman, Judge, cosmic form, Alexa's sacrifice (253-255). Repo compresses all four Death forms into one floor-5 fight with phases. |

Seven-woman trials: All seven nightmare forms exist in the enemy book (dream.ts L440-446), but they are paired on three floors, so the canon one-floor-per-woman chain (7 floors) is not kept.

## Dec 19 locks check (repo)

| Lock | Repo | Status |
|---|---|---|
| 200 HP | present: ALEX_HP_FLAT = 148 on top of alexBase (dream.ts L192-200) | aligned |
| floor enemies | present: FLOOR_MOB_POOLS per factory floor (dream.ts L516-531); floorHasMobs: F4 boss-only, F5 Real Alex alone (L533-537) | aligned for the Factory; other halls use hall mobs |
| softer Mirror reflect | present: reflect = max(0, round(25% of hit - 0.45 x stat)), half up, can be 0 (status.ts L176-191); applies to gallery (Mirror Self) too (dungeon.ts L1085-1093) | aligned |
| spear and gloves stay Body | spear element body, gloves element body (dream.ts L134, L138) | aligned |
| live 2-phase fear shield | Focus lifts fear and sets fearImmune to max(current, 2) (dungeon.ts L1755-1759) | aligned |
| round half up default | half-up rounding used in stat scaling and reflect | aligned (spot check) |
| small T2 armor (+1 per piece) after a full-run sim | no tiered armor in GEAR (dream.ts L129-142: cap, coat, wraps, trousers, boots only) | not implemented; gated on the full-run sim |
| Confusion on 1 of 3 Mirror Selves after a sim | STATUS_SOURCES.confusion = memory-phantasm, fragmented-mind (status.ts L74); mirror-self not listed | not implemented; gated on the sim |

## Issues
1. Memory Palace: repo has 5 floors and repeats bosses; Canon §8 gives 4 floors with the Puppetmaster on the last floor and Lily's light joining there.
2. Labyrinth: floor count matches (5) but the boss order does not; the what-if trio appears before the Conscious Core, Black-Eye Alex is on F2 and F4, and F5 is living-maze, which canon does not list.
3. Nightmare: seven women are paired onto floors 2-4 instead of one floor each, and Death's four Chain B floors are one phased fight.
4. Scenes 43-45 story text never plays (see item 05).
5. Two factory paths coexist: the old moth/mirror floor and the 5-floor grid hall; the Palace lock depends on the old mirror_dead flag.
6. Hall locks for the Labyrinth and Nightmare depend on "later rooms" flags (anya/jess/sarah/olivia _room_done), which tie story progression to legacy Grok rooms.
7. Narrative transitions between floors are generic log lines ("The floor is clear. The stairs open.", dungeon.ts L444) and one hall epilogue line per realm; no scene prose.

## Alignment plan for Muse

1. Keep the Factory as ruled (5 floors). Wire the chamber prose (42) before F4 and the Real Alex prose (43) before F5, then 44-46 on exit (item 05).
2. Memory Palace, Labyrinth and Nightmare rosters: the repo departs from Canon §8. Proposed as options, not silent changes: (A) follow Canon §8 (Palace 4 floors, Puppetmaster last with Lily's light; Labyrinth canon boss order with Black-Eye Alex on the last floor; Nightmare chain A one floor per woman in Riley, Anya, Amber, Lily, Jess, Sarah, Olivia order, chain B Death's four floors); (B) keep the repo's 5-floor halls and only attach the canon story text to them. Needs a user/GM ruling.
3. Replace the Palace lock's dependence on the old `mirror_dead` from `mirror_gate`, and the Labyrinth/Nightmare locks on legacy `*_room_done` flags, with the canon hall-completion flags (proposal).
4. T2 armor and Confusion on 1 of 3 Mirror Selves stay unimplemented until their sims are run, as the Dec 19 locks say.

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
