# Scene trigger inventory — Acts III–VIII (GM 307, updated pre-321)

Inventory taken BEFORE the GM 310–317 move: every Acts III–VIII story trigger
whose label was the generic `Scene N` in `src/game/logic.ts` `interacts()`.
Pre-move, all of them sat in the basement at (0, 0.6) except scene 94
(wells, 1.8, -0.6) and scene 135 (laundry, 1.6, -0.4). Home gates
83/93/134/166 already had named triggers at their places and are not listed.

Post-move (GM 310–318): each trigger lives in the playable scene mapped in
`src/game/scene-places.ts` from its canon location title (ranges doc Part 3),
or stays in the basement marked `basement-fallback` where no matching place
exists. Labels are canon title + scene number.

rc51 GAP-25 split: formerly collapsed chains are one node per scene at
the approved approximate splits (Gabriel item 5), so every scene
78-216 except home gates has a trigger here. Batch7 tasks 509-511
wired 89/90 (laundry). Counts: 135 triggers;
101 moved out of the basement, 19 canon-basement,
15 basement-fallback (34 stay in the basement).

| Scene | Trigger id | Pre-move scene | Pre-move coords | Post-move place | Post-move coords | Canon title |
|---|---|---|---|---|---|---|
| 78 | act3-s078 | basement | (0, 0.6) | cafe | (-1.8, -0.6) | Downtown café — Helping Amber |
| 79 | act3-s079 | basement | (0, 0.6) | wells | (-1.8, -0.6) | Sarah's office — Improving her campaign speech |
| 80 | act3-s080 | basement | (0, 0.6) | track | (-1.8, -0.6) | Track — Supporting Jess |
| 81 | act3-s081 | basement | (0, 0.6) | basement | (0, 0.6) | Alex's bedroom — Another exhausted night |
| 82 | act3-s082 | basement | (0, 0.6) | basement | (0, 0.6) | Kitchen — Morning with Mom |
| 84 | act3-s084 | basement | (0, 0.6) | basement-fallback | (0, 0.6) | Community center — Sarah's speech |
| 85 | act3-s085 | basement | (0, 0.6) | argyle | (-1.8, -0.6) | Anya's rehearsal space — Filming her music |
| 86 | act3-s086 | basement | (0, 0.6) | basement | (0, 0.6) | Alex's bedroom — Falling asleep |
| 87 | act3-s087 | basement | (0, 0.6) | theater | (1.8, -0.6) | Riley's place — Reviewing her vlog |
| 88 | act3-s088 | basement | (0, 0.6) | cafe | (-1.8, -0.6) | Amber's place — Product review |
| 89 | act3-s089 | basement | (0, 0.6) | laundry | (-2.2, -0.4) | Lily's apartment — Movie night |
| 90 | act3-s090 | basement | (0, 0.6) | laundry | (-2.2, -0.4) | Lily's apartment — Growing emotional closeness |
| 91 | act3-s091 | basement | (0, 0.6) | track | (-1.8, -0.6) | Jess's Olympic tryout venue — Jess competes |
| 92 | act3-s092 | basement | (0, 0.6) | track | (-1.8, -0.6) | Outside the arena — Jess celebrates |
| 94 | act3-s094 | wells | (1.8, -0.6) | wells | (1.8, -0.6) | Sarah's bedroom — Sarah reveals her past |
| 95 | act3-s095 | basement | (0, 0.6) | city | (4, 4) | Street near the park — Alex encounters Olivia |
| 96 | act3-s096 | basement | (0, 0.6) | edgewater | (-1.8, -0.6) | Olivia's front steps — Walking her home |
| 97 | act3-s097 | basement | (0, 0.6) | basement | (0, 0.6) | Alex's basement — Preparing for Amber |
| 98 | act3-s098 | basement | (0, 0.6) | basement-fallback | (0, 0.6) | Amber's investor meeting — Her breakthrough |
| 99 | act3-s099 | basement | (0, 0.6) | theater | (1.8, -0.6) | Riley's living room — Riley celebrates |
| 100 | act3-s100 | basement | (0, 0.6) | basement | (0, 0.6) | Alex's bedroom — Lily's interview |
| 101 | act4-s101 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Dream World crossroads — Entering another dream |
| 102 | act4-s102 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Path to the labyrinth — Approaching |
| 103 | act4-s103 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Conscious Labyrinth — Entering the maze |
| 104 | act4-s104 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Labyrinth corridor — High-school memories |
| 105 | act4-s105 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Central chamber — The conscious core |
| 106 | act4-s106 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Room of Regrets — Entering the sphere |
| 107 | act4-s107 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | CEO reality — Successful Alex |
| 108 | act4-s108 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Musician reality — Famous Alex |
| 109 | act4-s109 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Love reality — Perfect relationship |
| 110 | act4-s110 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Labyrinth — Reality choices collapse |
| 111 | act4-s111 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Plain door — Choosing uncertainty |
| 112 | act4-s112 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Field of stars — Emerging from the labyrinth |
| 113 | act4-s113 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Parents' basement — False awakening |
| 114 | act4-s114 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Bathroom — The wrong reflection |
| 115 | act4-s115 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Kitchen — The false version of Mom |
| 116 | act4-s116 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Basement — Other Alex returns |
| 117 | act4-s117 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Basement — Confrontation with Other Alex |
| 118 | act4-s118 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Basement — Alex breaks the illusion |
| 119 | act4-s119 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Parents' basement — Genuine awakening |
| 120 | act5-s120 | basement | (0, 0.6) | basement-fallback | (0, 0.6) | The Rusty Note — Anya performs |
| 121 | act5-s121 | basement | (0, 0.6) | basement-fallback | (0, 0.6) | The Rusty Note backstage — Anya opens up |
| 122 | act5-s122 | basement | (0, 0.6) | city | (4, 4) | Outside The Rusty Note — The warning |
| 123 | act5-s123 | basement | (0, 0.6) | city | (4, 4) | Lincoln Park — Olivia's father-related threat |
| 124 | act5-s124 | basement | (0, 0.6) | city | (4, 4) | Lincoln Park — Alex intervenes |
| 125 | act5-s125 | basement | (0, 0.6) | city | (4, 4) | Lincoln Park — Drive-by attack |
| 126 | act5-s126 | basement | (0, 0.6) | city | (4, 4) | Lincoln Park — Aftermath |
| 127 | act5-s127 | basement | (0, 0.6) | city | (4, 4) | Lincoln Park — Olivia explains her situation |
| 128 | act5-s128 | basement | (0, 0.6) | city | (4, 4) | Walk home — Alex reflects |
| 129 | act5-s129 | basement | (0, 0.6) | basement | (0, 0.6) | Parents' basement — Returning home |
| 130 | act5-s130 | basement | (0, 0.6) | cafe | (-1.8, -0.6) | Downtown café — Amber's investor ultimatum |
| 131 | act5-s131 | basement | (0, 0.6) | city | (4, 4) | Street outside café — Alex leaves Amber |
| 132 | act5-s132 | basement | (0, 0.6) | city | (4, 4) | Street — Lily finds him |
| 133 | act5-s133 | basement | (0, 0.6) | laundry | (-2.2, -0.4) | Lily's apartment living room — Dancing |
| 135 | act5-s135 | laundry | (1.6, -0.4) | laundry | (1.6, -0.4) | Lily's bedroom — Morning aftermath |
| 136 | act5-s136 | basement | (0, 0.6) | laundry | (-2.2, -0.4) | Lily's bathroom — Lily's crisis |
| 137 | act5-s137 | basement | (0, 0.6) | laundry | (-2.2, -0.4) | Lily's bedroom — Recovery conversation |
| 138 | act5-s138 | basement | (0, 0.6) | laundry | (-2.2, -0.4) | Lily's apartment — Boundary confrontation |
| 139 | act5-s139 | basement | (0, 0.6) | basement | (0, 0.6) | Alex's bedroom — Another period of exhaustion |
| 140 | act5-s140 | basement | (0, 0.6) | basement | (0, 0.6) | Kitchen — Lily's disastrous breakfast |
| 141 | act5-s141 | basement | (0, 0.6) | city | (4, 4) | Park — Olivia with another man |
| 142 | act5-s142 | basement | (0, 0.6) | city | (4, 4) | Park — Alex confronts Olivia |
| 143 | act5-s143 | basement | (0, 0.6) | basement | (0, 0.6) | Alex's bedroom — Lily's morning goodbye |
| 144 | act5-s144 | basement | (0, 0.6) | laundry | (-2.2, -0.4) | Lily's apartment — Settling Lily back in |
| 145 | act5-s145 | basement | (0, 0.6) | city | (4, 4) | Outside Lily's apartment — Amber confronts Alex |
| 146 | act5-s146 | basement | (0, 0.6) | basement-fallback | (0, 0.6) | Water-tower site — Riley's dangerous stunt |
| 147 | act5-s147 | basement | (0, 0.6) | basement-fallback | (0, 0.6) | Ground beneath the water tower — Alex takes responsibility |
| 148 | act5-s148 | basement | (0, 0.6) | basement-fallback | (0, 0.6) | Police station — Alex is detained |
| 149 | act5-s149 | basement | (0, 0.6) | theater | (1.8, -0.6) | Riley's driveway — Riley apologizes |
| 150 | act5-s150 | basement | (0, 0.6) | theater | (1.8, -0.6) | Riley's apartment — Riley tries to apologize |
| 151 | act5-s151 | basement | (0, 0.6) | theater | (1.8, -0.6) | Riley's living room — Riley's apology |
| 152 | act5-s152 | basement | (0, 0.6) | basement | (0, 0.6) | Alex's bedroom — Viral-video humiliation |
| 153 | act5-s153 | basement | (0, 0.6) | basement | (0, 0.6) | Alex's living room — Riley apologizes in person |
| 154 | act5-s154 | basement | (0, 0.6) | basement | (0, 0.6) | Alex's living room — Rebuilding trust |
| 155 | act5-s155 | basement | (0, 0.6) | basement | (0, 0.6) | Alex's living room — Gaming with Riley |
| 156 | act5-s156 | basement | (0, 0.6) | cafe | (-1.8, -0.6) | Amber's house — Business brainstorming |
| 157 | act5-s157 | basement | (0, 0.6) | theater | (1.8, -0.6) | Riley's place — Filming preparation |
| 158 | act5-s158 | basement | (0, 0.6) | basement-fallback | (0, 0.6) | Downtown club entrance — Alex finds Anya |
| 159 | act5-s159 | basement | (0, 0.6) | basement-fallback | (0, 0.6) | Club lounge — Anya performs privately |
| 160 | act5-s160 | basement | (0, 0.6) | basement-fallback | (0, 0.6) | Recording studio — Anya's controlled career |
| 161 | act5-s161 | basement | (0, 0.6) | basement-fallback | (0, 0.6) | Studio hallway — Anya reveals the abuse |
| 162 | act5-s162 | basement | (0, 0.6) | basement-fallback | (0, 0.6) | Club performance venue — Anya performs under pressure |
| 163 | act5-s163 | basement | (0, 0.6) | basement-fallback | (0, 0.6) | Club backstage — Alex confronts the situation |
| 164 | act5-s164 | basement | (0, 0.6) | basement-fallback | (0, 0.6) | Club lounge — Alex talks privately with Anya |
| 165 | act6-s165 | basement | (0, 0.6) | city | (4, 4) | Park — Alex finds Jess |
| 167 | act6-s167 | basement | (0, 0.6) | track | (-1.8, -0.6) | Training facility — Security-footage search |
| 168 | act6-s168 | basement | (0, 0.6) | track | (-1.8, -0.6) | Jess's apartment — Reviewing the evidence |
| 169 | act6-s169 | basement | (0, 0.6) | track | (-1.8, -0.6) | Training facility coach's office — Confronting the coach |
| 170 | act6-s170 | basement | (0, 0.6) | track | (-1.8, -0.6) | Jess's apartment — Relief |
| 171 | act6-s171 | basement | (0, 0.6) | track | (-1.8, -0.6) | Training facility — Continued investigation |
| 172 | act6-s172 | basement | (0, 0.6) | track | (-1.8, -0.6) | Jess's apartment — Preparing for the review |
| 173 | act7-s173 | basement | (0, 0.6) | cafe | (-1.8, -0.6) | Sarah's café meeting — Political pressure |
| 174 | act7-s174 | basement | (0, 0.6) | basement | (0, 0.6) | Alex's basement — Sarah's necklace |
| 175 | act7-s175 | basement | (0, 0.6) | basement-fallback | (0, 0.6) | Sarah's car — Leaving Alex's home |
| 176 | act7-s176 | basement | (0, 0.6) | basement | (0, 0.6) | Alex's basement — Alex processes the gift |
| 177 | act7-s177 | basement | (0, 0.6) | basement | (0, 0.6) | Alex's basement — Messages arrive |
| 178 | act7-s178 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Nightmare Realm crossroads — Entering the nightmare |
| 179 | act7-s179 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Nightmare Realm — Approaching the volcano |
| 180 | act7-s180 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Volcanic coliseum — Riley's nightmare |
| 181 | act7-s181 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Volcanic coliseum — Anya's nightmare |
| 182 | act7-s182 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Volcanic coliseum — Amber's nightmare |
| 183 | act7-s183 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Volcanic coliseum — Amber's confrontation |
| 184 | act7-s184 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | String arena — Lily's nightmare boss form |
| 185 | act7-s185 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Olympic stadium — Jess's nightmare |
| 186 | act7-s186 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Olympic stadium — Fighting Jess's nightmare |
| 187 | act7-s187 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Paper-storm arena — Sarah's nightmare |
| 188 | act7-s188 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Paper-storm arena — Confronting Sarah's nightmare |
| 189 | act7-s189 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Nightmare coliseum — Olivia's nightmare |
| 190 | act7-s190 | basement | (0, 0.6) | crossroads | (-1.6, 1.4) | Nightmare coliseum — Facing Olivia's trauma |
| 191 | act8-s191 | basement | (0, 0.6) | basement | (0, 0.6) | Alex's basement — Waking from the nightmare |
| 192 | act8-s192 | basement | (0, 0.6) | city | (4, 4) | Street — Jess's call: cleared |
| 193 | act8-s193 | basement | (0, 0.6) | theater | (1.8, -0.6) | Riley's apartment — Riley is struggling |
| 194 | act8-s194 | basement | (0, 0.6) | theater | (1.8, -0.6) | Riley's living room — Alex comforts her |
| 195 | act8-s195 | basement | (0, 0.6) | wells | (-1.8, -0.6) | Sarah's house — Sarah's blackmail crisis |
| 196 | act8-s196 | basement | (0, 0.6) | wells | (-1.8, -0.6) | Sarah's living room — Alex confronts Sarah |
| 197 | act8-s197 | basement | (0, 0.6) | city | (4, 4) | Street — Olivia on the bench |
| 198 | act8-s198 | basement | (0, 0.6) | city | (4, 4) | Bench — Olivia opens up |
| 199 | act8-s199 | basement | (0, 0.6) | city | (4, 4) | Street — Olivia chooses herself |
| 200 | act8-s200 | basement | (0, 0.6) | basement | (0, 0.6) | Alex's home — Returning after Olivia |
| 201 | act8-s201 | basement | (0, 0.6) | cafe | (-1.8, -0.6) | Amber's apartment — Amber's illicit plan |
| 202 | act8-s202 | basement | (0, 0.6) | cafe | (-1.8, -0.6) | Amber's apartment — Alex confronts Amber |
| 203 | act8-s203 | basement | (0, 0.6) | theater | (1.8, -0.6) | Riley's apartment — Business collaboration |
| 204 | act8-s204 | basement | (0, 0.6) | cafe | (-1.8, -0.6) | Amber's house — Amber and Riley agree |
| 205 | act8-s205 | basement | (0, 0.6) | edgewater | (-1.8, -0.6) | Olivia's new home — Alex offers help |
| 206 | act8-s206 | basement | (0, 0.6) | edgewater | (-1.8, -0.6) | Olivia's home — Olivia accepts the opportunity |
| 207 | act8-s207 | basement | (0, 0.6) | city | (4, 4) | Street — Alex walks home |
| 208 | act8-s208 | basement | (0, 0.6) | argyle | (-1.8, -0.6) | Anya's apartment — Alex proposes a new plan |
| 209 | act8-s209 | basement | (0, 0.6) | argyle | (-1.8, -0.6) | Outside Anya's apartment — Leaving together |
| 210 | act8-s210 | basement | (0, 0.6) | theater | (1.8, -0.6) | Riley's driveway — Arriving with Anya |
| 211 | act8-s211 | basement | (0, 0.6) | theater | (1.8, -0.6) | Riley's living room — Music collaboration |
| 212 | act8-s212 | basement | (0, 0.6) | city | (4, 4) | Street — Alex walks home |
| 213 | act8-s213 | basement | (0, 0.6) | basement | (0, 0.6) | Alex's hideout/basement — Gaming and messages |
| 214 | act8-s214 | basement | (0, 0.6) | laundry | (-2.2, -0.4) | Lily's apartment — Thank-you dinner |
| 215 | act8-s215 | basement | (0, 0.6) | laundry | (-2.2, -0.4) | Lily's bedroom — Overnight stay |
| 216 | act8-s216 | basement | (0, 0.6) | laundry | (-2.2, -0.4) | Lily's bedroom — Morning |
