# Windy City Dreams — Canon rulings and missing values
Document date: 2026-10-05  
Status: rulings. These override conflicting sheets until a later pass replaces them.  
Map file remains `WCD_Map_Hierarchy.md`. Master bible remains `WCD_Master_Design_Bible.md`.

---

## 1. What kind of fight the dream battles are

Dream battles are turn-based and psychological. They are not action combat and not waking-world brawls.

- One fighter on the player side: Alex. Alexa is a support stone, not a second body, until she is spent.
- A light-form ally (Lily in the Memory Palace) can join as a summon with her own small stat block. She does not take a player turn.
- Turn order is a fixed round: Alex, then enemies in list order. SPD does not set turn order.
- SPD is evasion only. Hit chance = attacker HIT / (attacker HIT + target SPD), clamped to 5–95 percent.
- The fiction of a hit is rejecting or being cut by a false story. Weapons are the iron rod, a memory, or a woven path. They use the same formula.

Waking world has no health-bar fights. The roadside crash, the water-tower arrest, and the debt confrontation are scenes, not encounters.

## 2. How a fight ends

A fight ends in one of four ways.

1. Break. Enemy HP reaches 0. The form shatters. This is the normal end for adds and for a boss whose break object is already destroyed.
2. Reject. On a boss, a Willpower check can end the phase early after the break object is gone. Check: Alex Willpower + 10 vs enemy INT. Success ends the fight. Failure costs 15 HP and the fight continues.
3. Defeat. Alex HP reaches 0. He wakes at the last dream checkpoint (Crossroads, or the hospital bed in Act 9). Affinity does not drop. A "shaken" flag blocks weaving for one waking day.
4. Exit. Only the Reality door (scenes 44–45) and the plain door (scene 111) are exits. They are scene choices, not a flee command. There is no flee from a started fight.

Boss break objects, required before Reject is offered:

- Real Alex: the mirror he is fused to.
- Puppetmaster: the string mass (low HP already snaps them).
- Nightmare Riley: chest camera.
- Nightmare Anya: the correct chains (wrong chain deals 100 HP to her true self and does not count).
- Nightmare Amber: golden heart.
- Nightmare Lily: the dependency strings.
- Nightmare Jess: no object. She ends only on Break, after she has Overextended (turn 6+).
- Nightmare Sarah: no object. Reject replaces Break if the player has not used a "justify" line.
- Nightmare Olivia: scepter and crown.
- Death, scythe form: braziers, then the scythe.
- Death, ferryman: barge chains.
- Death, judge: the scales.
- Death, cosmic: Alexa must be spent into the heart. This is a story end, not a damage number.
- Death, cosmic: spending Alexa is a player choice (Let her go / Hold on), offered after Death's line "Do you accept the fragility of life, or will you cling to what must be let go?" Let her go is the canon path and the only path to TRUE. Hold on is a valid story end, not a loss and not a game over. (User decision, Oct 18, 2026, via Game Master.)

Victory reward: dream XP (section 6), one Dreamstone, a journal line. No waking money.

## 3. File conflicts, settled

Nightmare Lily. The 291-beat list jumps from Amber (182–183) to Jess (old 184). The boss sheet has her. Canon (user ruling, Oct 12, 2026): she is new scene 184, String arena — Lily's nightmare, between Amber's confrontation and the Olympic-stadium shift. Old scenes 184–291 shift +1 (292 total; see WCD_Scene_List_292.txt). Scene numbers in this file are the 292 numbers, updated to the 293 numbers on Oct 18, 2026: new scene 192, Street — Jess's call: cleared (user decision), and old 192–292 shift +1 (see WCD_Scene_List_293.txt). Who planted the steroids stays unknown. She is a Nightmare Realm coliseum phase, not a Memory Palace event.

Conscious Core. Scenes 105–106 put the sphere in the labyrinth. One boss draft puts a Memory Core Guardian in the Memory Palace. Canon: the sphere is the Conscious Core and lives only in the Subconscious Labyrinth. The Memory Palace boss is the Puppetmaster. Memory Core Guardian is a retired name for the same sphere. Do not spawn both.

Alexa at scene 24. Scene 24 has her mocking Alex. She is introduced at scene 38 and only enters the waking world at scene 46. Canon: scene 24 is Alex muttering at his own notes. Delete the Alexa line there. She does not speak in the waking world before scene 46.

Black-Eye Alex. Scenes 116–117 say Other Alex. The boss sheet says Black-Eye Alex. Canon: one enemy. Scene epithet is Other Alex. Boss id is Black-Eye Alex. Pitch-black eyes, weak to pure light.

Laundromat. No numbered scene. It is a line in the prose (sweater left for weeks). Canon: set dressing on scenes 8 and 13, pin on the Belmont / Milwaukee corner. Optional side scene 8b, "The sweater," may be added. It is not required for any ending.

Edgewater mansion. Olivia shows pictures. No visit is numbered. Canon: the mansion is a map pin and an optional scene 10b, "Pictures and the gate," exterior only. The debt plot stays in Lincoln Park (scenes 123–127). No required mansion interior.

Realm names. Use these five and no others.

- Crossroads
- Dream Factory
- Memory Palace
- Subconscious Labyrinth (old name Conscious Labyrinth is a subtitle only)
- Nightmare Realm (old name Night Realm is retired; the coliseum, graveyard, river, court, and void are arenas inside this realm, not extra realms)

Death, final form. The 50000-across block is a placeholder. Use the block in section 5. Phases stay distinct. The cosmic form is harder than the Judge, not a flat copy of every stat.

Glitch Moth. The build name Glitch Moth is the enemy-book Steelwing Moth. One enemy. Id `steelwing_moth`. Display name may be Glitch Moth in the Factory. Same base stats: HP 90, DE 40, ATK 30, DEF 10, INT 20, RES 10, SPD 50, HIT 80, MOV 7. Wing Shard is the special.

## 4. Scene-to-boss list

Scenes not listed have no boss.

| Scene | Boss id | Realm |
|---|---|---|
| 42 | mirror_selves | Dream Factory |
| 43 | real_alex | Dream Factory |
| 73–76 | puppetmaster | Memory Palace |
| 75 | lily_light (ally, not a boss) | Memory Palace |
| 105–106 | conscious_core | Subconscious Labyrinth |
| 107 | whatif_ceo | Subconscious Labyrinth |
| 108 | whatif_musician | Subconscious Labyrinth |
| 109 | whatif_love | Subconscious Labyrinth |
| 116–117 | black_eye_alex | Subconscious Labyrinth (false basement) |
| 180 | nightmare_riley | Nightmare Realm |
| 181 | nightmare_anya | Nightmare Realm |
| 182–183 | nightmare_amber | Nightmare Realm |
| 184 | nightmare_lily | Nightmare Realm |
| 185–186 | nightmare_jess | Nightmare Realm |
| 187–188 | nightmare_sarah | Nightmare Realm |
| 189–190 | nightmare_olivia | Nightmare Realm |
| 230–236 | death_scythe | Nightmare Realm |
| 237–242 | death_ferryman | Nightmare Realm |
| 244–247 | death_judge | Nightmare Realm |
| 248–255 | death_cosmic | Nightmare Realm |

What-if doors may be fought as a trio (scene 110) instead of three solos. If so, use the trio behavior: killing one cuts the others' ATK by 15 percent.

## 5. Numbers the files did not have

### Alex, level 1
HP 120, DE 40, ATK 12, DEF 10, INT 14, RES 10, SPD 12, HIT 75, MOV 4, Willpower 10.  
Level growth, added to base, not a multiplier: HP +18, DE +4, ATK +2, DEF +1.5, INT +2, RES +1.5, SPD +0.6, HIT +1.5, Willpower +1 per level. Cap level 30 in the campaign.

### Damage
Physical = ATK × power × 100 / (100 + target DEF)  
Dream / magic = INT × power × 100 / (100 + target RES)  
Variance 95–105 percent.  
A clean hit after a successful Reject check on the previous turn deals ×1.25.  
Light vs Black-Eye Alex: ×2.  
Dark vs Shadow Beast or Void Serpent: does not gain the enemy bonus if the move is tagged light.

Basic attack power 1.0. Iron rod 1.3. Weave strike 1.6 and costs DE.

### Dream Energy
Weave a path: 12 DE.  
Time slow (3 turns): 18 DE.  
Synthesis: 15 DE plus one memory shard.  
Summon Lily light: 0, story only, Memory Palace.  
Spend Alexa: story only, cosmic phase, not a DE cost.  
DE regen: 4 per Alex turn. DE does not regen on the enemy turn.

### Skill tree (one rank each, 1 skill point)
Skill points: 1 per level, plus 1 per boss.  
Charisma: date checks +10.  
Willpower: Reject check +10, Fear duration −1 turn.  
Perception: puzzle hint, Blur miss penalty halved.  
Dexterity: MOV +1, alley shortcuts.  
Intelligence: Weave cost −3 DE.  
Physical: ATK +4, hill scenes auto-pass.  
Dream Manipulation: Weave strike power 1.6 becomes 2.0.

### Items
Dreamstone: currency. Factory drop 1, Palace 2, Labyrinth 3, Nightmare 4.  
Memory shard: puzzle and Synthesis.  
Iron rod: story weapon from the graveyard, power 1.3, no sell.  
Eco suit: waking armor in name only. +2 DEF, no dream bonus.  
Chocolate (Lily): scene 66 story item, offered once after her first date. Accept: Lily +5 and +25% of Alex's max DE. Refuse: Lily −5. (User, Oct 25, 2026; no longer clears Shaken.)  
Necklace (Sarah): +5 Willpower in the Judge phase.  
No item sells for waking money. Shops do not buy dream loot.

### Status strength
Poison: 5 percent of max HP per turn, 3 turns.  
Bleeding: 4 percent, 3 turns.  
Confusion: 30 percent chance to waste the turn, 2 turns.  
Blur: HIT ×0.7, 3 turns.  
Buff Erase: strip one newest buff.  
Immobilize: MOV 0 and no melee, 2 turns. Web and strings use this.  
INT Drain: INT −20 percent, 3 turns.  
Fear: ATK and SPD −20 percent, 2 turns.  
Stun: lose the next turn.  
Defense Down: DEF −25 percent, 3 turns.  
Speed Down: SPD −30 percent, 2 turns.  
Curse: healing received ×0.5, 3 turns.  
Disarm: iron rod power 1.0 for 2 turns.  
Item Steal: one non-story item, once.  
Overclock: SPD +40 percent, 3 turns.  
Ally Buff: ATK +15 percent on allies, 3 turns.  
Heal over time: 6 percent max HP per turn, 3 turns.  
Invulnerability: ignore damage, 1 turn.  
Reflect: return 25 percent of the hit.  
Magic Resistance Up: RES +30 percent, 3 turns.  
Protection: redirect 40 percent of an ally's next hit.

### XP
Win XP = 20 × enemy level × (1 + 0.25 if boss).  
Level threshold = 100 × level × level. Level 2 at 100, level 3 at 400, level 10 at 10000.  
Alex starts at level 1. Factory is levels 1–6, Palace 7–12, Labyrinth 13–18, Nightmare 19–28, Death phases 29–30.

### Summons (half the parent's listed stats, level-scaled the same way)
Lost memory (Memory Keeper): half of Memory Keeper.  
Holo copy: half of Holo-Worker, HP only, dies in 2 turns.  
Golden golem (Amber): HP 200, ATK 30, DEF 25, SPD 10, HIT 70, MOV 2, no INT.  
Voidling: HP 40, ATK 12, DEF 5, SPD 20, HIT 60, MOV 4.  
Spectral wolf: HP 80, ATK 25, DEF 12, SPD 18, HIT 75, MOV 5.  
Regret clone: half of Alex's current stats.  
Accusatory illusion: half of the matching nightmare form.

### Death, cosmic form (replaces the placeholder)
HP 32000, DE 8000, ATK 2600, DEF 1700, INT 2200, RES 1600, SPD 700, HIT 1000, MOV 3.  
Heart is immune until Alexa is spent. After she is spent, the heart has DEF 0 and the next Weave strike or iron-rod hit ends the fight.
If Alex chooses Hold on, Alexa is not spent and the heart stays immune. Alex gets up to three turns. Every hit shows "immune", and Death does not attack. Then the fight ends as a story end with no damage dealt and no win. Death takes the toll it named at the barge: Alex loses his memories of the dream world, and his coma runs two weeks longer. Grant no dream XP, no Dreamstone, no journal line and no cosmic reward. Keep levels and Dreamstones already owned; canon has no loot loss. Alexa survives as a silent ember. Set flags ALEXA_CHOICE=hold, TRUE_LOCKED, DEATH_TOLL_TAKEN, COMA_EXTENDED_WEEKS=2, ALEXA_EMBER. Do not set COSMIC_REWARD_GRANTED. The affinity toll is in GDD §7.1(h). (User decision, Oct 18, 2026, via Game Master.)

## 6. Affinity and money

Scale changed from 0–100 to −500..+500 (user decision, Oct 12, 2026); mapping per GDD §7.1.

Affinity is −500..+500 per woman (was 0–100). Start value 0 (Neutral) after the first match, replacing 10. Locked by the user, Oct 18, 2026; see GDD §7.1(i).

Gains:
- Show up +5 is superseded by GDD §4 dialogue v2 (user decision): showing up earns no bonus, so the value is 0 (GDD §4.1 item 4, L135).
- Help her scene +10 is superseded by GDD §4 dialogue v2 (user decision): the Help pop-up is +10 (GDD §4.1 item 3, L134).
- Boundary respected: +5×m (m = her per-woman multiplier, GDD §7.1(c1)). User spec (v2 L995, L1129); see GDD §7.1(i).
- Nightmare rejected without insulting her: +8×m, once per woman. Proposal; see GDD §7.1(i).
Losses:
- Miss a promised scene −8 is superseded by GDD §4 dialogue v2 (user decision): a no-show is −15, on scenes flagged as a date only (GDD §4.1 item 4, L135).
- Posted video (Riley): −20×m, once. Proposal; see GDD §7.1(i).
- Collateral offer accepted (Amber): −15×m. User spec (v2 L944), separate from the Leave/no-show −15; see GDD §7.1(i).
- Justify line in Sarah's fight: −10×m. User spec (v2 L1460, L1471); see GDD §7.1(i).

Thresholds: second date ≥ 0, home interior ≥ +20, Act 8 repair ≥ +40, replacing 25/50/75. Locked by the user, Oct 18, 2026; see GDD §7.1(i). Her ending slide (was 90) needs the Good band, ≥ +290 (user decision, Oct 18, 2026). Bad ≤ −150 (locked by the user, Oct 18, 2026), Neutral between. TRUE needs all seven at ≥ +320 plus the Alexa sacrifice (user decision, Oct 13, 2026); per-woman endings do not need all seven.

Ending priority: TRUE > SIGMA > LONER > LOSER > per-woman (user decision, Oct 18, 2026, GDD L267). After Hold on (Refuse), the same order applies without TRUE. Still open: the tie rule, and whether only Good per-woman endings count.

Money, waking dollars. Start $40.  
Parents' house is free until the lockout.  
Bus $3. Café date $15. Fulton dinner, Amber pays; if Alex pays, $60. Gift $25, +5 affinity, once per woman per act: proposal, not user-approved (GDD L407). Lily grocery run $20. Hospital is free. New house is a story gift, cost 0.  
Job board: one shift $50, burns the next date slot.  
Failing a shift pays $0. No loan. No dream-to-cash exchange.

## 8. Dream dungeon progression

Progression is a guided crawl, not an open roguelike. The reference is Guided Fate Paradox in structure only: room-to-room movement, turn-based fights, a floor boss. It is not that game’s random death-wipe or god-raising loop.

How a realm advances
- Each realm is a fixed floor chain. The Crossroads is the hub, not a floor.
- Dream Factory: 4 floors. Path, entrance hall, machinery hall, mirror chamber. Boss on floor 4 (mirror selves, then Real Alex). The Reality door is the exit, not a floor.
- Memory Palace: 4 floors. Exterior approach, Hall of Memories, forgotten corridor, Puppetmaster chamber. Lily’s light form joins on the boss floor.
- Subconscious Labyrinth: 5 floors. Entry corridors, high-school corridor, Conscious Core chamber, Room of Regrets (what-if doors), false basement. Black-Eye Alex is the floor-5 boss. The plain door and star field are the exit.
- Nightmare Realm: 2 chains. Chain A is the volcanic coliseum, one floor per woman, order Riley, Anya, Amber, Lily (184), Jess, Sarah, Olivia. Chain B opens only after the hospital crash: graveyard, river, court, void. Death is the boss of each Chain B floor.
- A floor is cleared when its fight ends in Break or Reject, or when its puzzle is solved if the floor has no fight. Clearing writes a checkpoint at the floor door.
- Defeat wakes Alex at the last checkpoint. The floor resets. Prior floors stay cleared. No permadeath. No loot loss.
- Floors do not shuffle. Side rooms can hide a shard or a Dreamstone. The critical path is marked by Alexa’s line and the dream map.
- The next realm stays locked until the story scene that names it. Beating the Factory does not open the Palace on the same night.
- Level bands follow section 5: Factory 1–6, Palace 7–12, Labyrinth 13–18, Nightmare women 19–24, Death 25–30. Cap remains 30.

Fight shape inside a floor
- Grid rooms, not a free camera brawl. Alex moves, then the round resolves as section 1: Alex, then enemies in list order. SPD is still evasion only.
- One room, one encounter. No wandering overlap.
- Guided Faith Paradox difference: rooms are authored, the boss is required, and a lost fight returns you to the floor door instead of deleting the run.

## 10. Stats, described

Same nine combat stats on Alex and every enemy. Willpower is Alex-only. DE on an enemy is a casting pool, not a second health bar.

- HP — hit points. At 0 the fighter breaks (enemy) or wakes at the last checkpoint (Alex).
- DE — Dream Energy. Alex spends it to weave, slow time, and synthesize. Enemies spend it on specials. Regen is 4 on the owner's turn only.
- ATK — physical power. Feeds the physical damage line.
- DEF — physical reduction. Sits in the denominator of physical damage.
- INT — dream and magic power. Feeds the dream-damage line and the Reject check on bosses.
- RES — dream and magic reduction.
- SPD — evasion only. Not turn order. Higher SPD lowers the attacker's hit chance.
- HIT — accuracy. Hit chance = HIT / (HIT + target SPD), clamped to 5–95 percent.
- MOV — rooms and grids. How many spaces this fighter can step on their turn. Alex base 4.
- Willpower — Alex only. Reject checks, Fear duration, and the Judge phase. Enemies do not have it.

Alex, level 1: HP 120, DE 40, ATK 12, DEF 10, INT 14, RES 10, SPD 12, HIT 75, MOV 4, Willpower 10.  
Per level, added not multiplied: HP +18, DE +4, ATK +2, DEF +1.5, INT +2, RES +1.5, SPD +0.6, HIT +1.5, Willpower +1. Cap 30.

Enemy bases stay the enemy-book line. Scale with section 5. Bosses use their sheet. Death cosmic uses section 5, not the 50000 placeholder.

## 11. Dungeon crawl, rooms and the action log

A floor is a chain of rooms, not one arena. The door to the next floor opens only after the floor's boss room, or after the last puzzle if that floor has no boss.

Rooms and enemy counts
- Dream Factory. Floor 1 path: 3 rooms, 0 then 2 then 1. Floor 2 entrance: 4 rooms, 2, 3, 2, 4. Floor 3 machinery: 5 rooms, 3, 4, 3, 6, 4. Floor 4 mirrors: 3 rooms, 2, 4, then the boss room (mirror selves, then Real Alex).
- Memory Palace. Floor 1 approach: 3 rooms, 1, 2, 1. Floor 2 hall: 4 rooms, 2, 2, 3, 3. Floor 3 forgotten: 4 rooms, 3, 4, 2, 5. Floor 4 puppet: 2 rooms, 3, then Puppetmaster. Lily light joins in the boss room only.
- Subconscious Labyrinth. Floor 1 entry: 3 rooms, 2, 2, 1. Floor 2 school: 4 rooms, 2, 3, 3, 4. Floor 3 core: 3 rooms, 3, 4, then Conscious Core. Floor 4 regrets: 3 rooms, one what-if each (CEO, musician, love) or one trio room. Floor 5 false basement: 3 rooms, 2, 3, then Black-Eye Alex.
- Nightmare coliseum. One floor per woman, 3 rooms each: 2 adds, 3 adds, then her nightmare form. Order Riley, Anya, Amber, Lily, Jess, Sarah, Olivia.
- Death chain. Graveyard 4 rooms (2, 3, 2 wolves, then scythe). River 3 rooms (2, 3 clones, then ferryman). Court 3 rooms (2, 3 illusions, then judge). Void 2 rooms (1 orb room with no fight, then cosmic).

Side rooms, one per floor, hold a shard or a Dreamstone and 0 enemies. They are optional.

Grid and turns
- Each fight room is a small grid. Alex spends MOV to step. Enemies spend their MOV on their turn.
- Adjacent to an enemy (one space) allows a melee. Two or more spaces requires a ranged or weave strike.
- Round order stays Alex, then enemies in list order. SPD never reorders the round.

Action log
Every dream floor writes a log line for each resolved action. The log is a scrolling panel in the dungeon HUD. It does not appear in the waking world.

Lines, in this voice:
- Alex moved three spaces.
- Alex is nearby an enemy.
- Alex is two spaces from Gearling.
- Alex attacked Gearling. Hit. 18 damage.
- Alex attacked Smoke Wraith. Miss.
- Gearling moved two spaces.
- Smoke Wraith cast Smog. Alex is Blurred.
- Alex wove a path. 12 DE spent.
- Alex used a memory shard.
- Floor door opened.
- Alex was defeated. Returned to the floor door.

The log keeps the current floor only. Changing floors archives it into the dream journal as a collapsed entry.

## 12. Choice wheel

The radial quick menu is the choice wheel. It has two modes. Options that are illegal this turn are shown dimmed, not hidden.

Dream wheel, player turn
- Move. Spend up to MOV. Log: "Alex moved N spaces."
- Attack. Melee if adjacent. Power 1.0. Otherwise dimmed.
- Iron rod. Power 1.3. Dimmed until the graveyard grants it.
- Weave strike. Power 1.6, costs DE. Range 2 or more.
- Weave path. 12 DE. Opens or closes one tiled path.
- Time slow. 18 DE. Three turns.
- Item. Shard, chocolate, necklace. Story items cannot be dropped.
- Reject. Boss only, after the break object is gone. Willpower check.
- Wait. End the turn. DE still regens.
- Alexa. One hint line. No stat change. Dimmed after she is spent.

Waking wheel, scene
- Stay. +5 affinity if this was a promised scene: superseded by GDD §4 dialogue v2 (user decision). v2 Stay is +5, as an optional pop-up in flagged scenes (GDD §4.1 item 3, L134).
- Help. +10: superseded by GDD §4 dialogue v2 (user decision). v2 Help is +10, as a pop-up (GDD §4.1 item 3, L134). Burns no money unless the scene has a price.
- Boundary. +5×m: user spec (v2 L995, L1129); see GDD §7.1(i). Required for Riley after the video and for Lily after the overdose.
- Gift. $25, +5, once per woman per act: proposal, not user-approved (GDD L407).
- Leave. No gain. A promised scene left early is −8: superseded by GDD §4 dialogue v2 (user decision). Leave is −15 (GDD §4.1 item 3, L134), and a no-show is −15 (item 4, L135).
- Justify. Sarah nightmare only. −10×m: user spec (v2 L1460, L1471); see GDD §7.1(i). Unlocks her harder attack pattern.
- Accept collateral. Amber ultimatum only. −15×m: user spec (v2 L944), separate from the Leave/no-show −15; see GDD §7.1(i). Locks her Good ending (was "90 ending").

No third wheel. Combat and dialogue do not share a slot.

## 13. Dialogue flavor wheel

The seven flavors were not in the design notes. They are now the waking dialogue wheel. They replace Stay / Help / Leave as the tone of a scene. Boundary, Gift, Justify, and Accept collateral stay as scene-locked extras, not flavors.

Flavors: Flirt, Sigma, Direct, Deflect, Witty, Aggressive, Empathetic.
A flavor is a hit, a miss, or a lock. A hit is +5 affinity on top of showing up. A miss is +0. A lock is −8 and can set a story flag. Hit +5 / miss 0 / lock −8 is superseded by GDD §4 dialogue v2 (user decision) (GDD §4.1 items 1–2, L132–133, and the "Replaced canon rules" list, L141). The seven flavors score +10/+7/+4/0/−4/−7/−10, each used once per scene, with nothing ever locked or dimmed. One flavor per scene. The wheel dims a flavor the scene cannot use.

Who it lands on
- Riley. Hit: Flirt, Witty, Sigma. Miss: Empathetic early. Lock: Aggressive, and any "be careful" Direct on a stunt scene (2, 11, 16, 31, 146). After the video (152–154), Empathetic and Boundary hit. Flirt locks.
- Amber. Hit: Direct, Sigma. Miss: Witty. Lock: Aggressive, and Flirt in any investor scene (7, 12, 28, 50, 57, 98, 130). After the collapse (201–202), Empathetic hits. Accept collateral remains the −15 flag.
- Lily. Hit: Empathetic, Deflect, light Witty. Miss: Sigma. Lock: Aggressive, and Direct about her failures (3, 8, 13, 18, 26, 136–138). After 136, Empathetic is required. Flirt hits only in 89–90 and 133–134.
- Anya. Hit: Witty, Empathetic, Deflect. Miss: Sigma. Lock: Aggressive, and Direct that calls the band a hobby (4, 9, 20, 29, 52). Direct hits only when the subject is Stefan (158–164, 208).
- Jess. Hit: Direct, Sigma. Miss: Flirt, Witty. Lock: Aggressive that tells her to quit, and Deflect on a training scene (5, 15, 21, 25, 36, 80). After the frame (165–172), Empathetic hits.
- Sarah. Hit: Direct, Empathetic. Miss: Flirt early, Witty. Lock: Aggressive, and Justify in 187–188 and 195–196. Flirt hits only after the election (266–268).
- Olivia. Early (status texts, 67, 95–96): Flirt and Sigma miss. Direct about money locks. Later (197–199, 205–206, 286): Direct and Empathetic hit. Aggressive locks in every Olivia scene.

Deflect never hits on Jess or Sarah. Sigma never hits on Lily or Anya. Aggressive never hits on anyone.
