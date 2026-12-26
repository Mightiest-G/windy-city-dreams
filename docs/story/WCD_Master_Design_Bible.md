# Windy City Dreams — Master Design Bible
## Everything covered in this design thread

Document date: 2026-10-04  
Working title: Windy City Dreams  
Genre: Narrative RPG with dating-sim elements  
Setting: Compressed modern Chicago plus a four-realm dream world  
Platform target: PC primary, PS5, mobile with simplified controls  
Audience: Adult players who want branching relationships, character growth, and exploration

This file collects the game design document, characters, scene index, combat systems, and the map hierarchy produced in this thread. The dedicated street-level map file remains `WCD_Map_Hierarchy.md`. Section 8 below is the map summary; the full street diagram lives in that file.

---

## 1. Game design document

### 1.1 Overview
The player is Alex, 25, living in his parents’ basement in Chicago. Waking life is a dense city of jobs, dates, and fallout. Sleep opens a dream world where inner demons, corrupted memories, and the seven women appear as trials. Progress in one world changes the other.

Pillars
- Show up. Presence is a valid win, not only saving everyone.
- Seven distinct relationship lines, none declared the single correct route.
- Dream combat is psychological. Winning a fight is rejecting a false story about the self.
- Chicago is compact and specific. Travel stays short. Identity comes from architecture and street life, not map size.

### 1.2 Core loop
Waking world: schedule, messages, dates, jobs, errands, relationship scenes.  
Dream world: explore, fight, solve, weave, return with a changed flag.  
Character development: choices write personality, skills, and endings.

Fail states
- Burnout: too many obligations in one day locks a scene and drops affinity.
- Avoidance: refusing the dream door stalls the act.
- Betrayal flags: collateral deals, posted videos, political shortcuts, and the roadside crash are hard gates, not flavor.

### 1.3 Progression
Experience from quests, fights, and significant choices.  
Skill tree: Charisma, Intelligence, Physical, Willpower, Perception, Dexterity, Dream Manipulation.  
Stats: Charisma, Willpower, Perception, Dexterity, Intelligence, Physical. Willpower is the dream-combat defense against Fear and INT Drain.  
Inventory exists in both worlds. Some items are dual-use. Dreamstones are dream currency.  
Relationship tracker: portrait, bar, status, route flag.

### 1.4 Dream mechanics
- Exploration of non-linear realms.
- Turn-based combat. SPD is evasion, not turn order. Hit chance = HIT / (HIT + target SPD).
- Environmental puzzles.
- Dream Weaving: reshape paths, bridges, and objects. Costs Dream Energy.
- Dream Synthesis: combine memory, emotion, and object into an item or ability.
- Time Distortion: slow or speed a zone.
- Dream Map reveals as memories are faced.
- Dream Energy meter gates weaving.

### 1.5 Waking mechanics
Day and night. Weather and a light season pass change outfits and which dates are available.  
Job board. Dating-app thread. Dynamic city events.  
Fast travel: L stations and river bridges only.

### 1.6 Modes
- Campaign, about 20–30 hours, multiple endings.
- Free roam after the campaign.
- Challenge mode: harder enemies, timers, cosmetic rewards.
- Dreamscape mode: dream systems without the waking clock, unlocked mid-campaign.

### 1.7 Endings
At least ten. Axes are relationship set (solo, one partner, several, none), skill emphasis, and whether Alexa is understood as a sacrifice rather than a tool. Bad ends exist for avoidance and for winning by becoming the nightmare.

### 1.8 User interface
Waking HUD: time, money, notifications.  
Dream HUD: health, Dream Energy, objective.  
Grid inventory. Icon skill tree. Relationship gallery. Notebook journal. Map. Radial quick menu.  
Accessibility: color-blind palettes, text scale, reduced motion, romance toggle, easy difficulty.

### 1.9 Art and audio
Waking world: realistic, cinematic Chicago.  
Dream world: surreal, high color, broken perspective.  
Waking music: jazz, blues, contemporary. Dream music: ambient and experimental, adaptive.  
Distinct voices for Alex, Alexa, and the seven women.

### 1.10 Story structure
Act 1, The Mundane: basement, app, first dates, overload.  
Act 2, Dream Factory and Memory Palace: first inner fight, Alexa crosses into the waking world as a stone.  
Act 3, Balance: real help, first successes, first betrayals.  
Act 4, Conscious Labyrinth: what-if lives, false awakening, Black-Eye Alex.  
Act 5, The women in crisis: Anya and Stefan, Olivia’s debt, Amber’s collateral, Riley’s video.  
Act 6, Jess framed.  
Act 7, Sarah’s political crisis, then the nightmare coliseum.  
Act 8, Return and repair.  
Act 9, Group outing, roadside crash, Death in four forms, Alexa’s sacrifice.  
Act 10, Hospital, lockout, election, Olympics, new house.

Themes: self-discovery, connection, urban pressure, the cost of being everyone’s solution.

### 1.11 Scope and monetization
Base game. Cosmetic outfit packs, soundtrack, art book. No pay-to-win.  
Build order for the city: extents and nine sides, unique polygons and story shells, modular streets, interiors for enterable pins only.

---

## 2. Characters

Alex. 6'0", 260 lb, soft build, short messy dark hair, hazel eyes, thick glasses. Introverted, basement-bound, anime and retro games. Default clothes: oversized graphic tee, baggy sweats or cargos, hoodie. Formal: ill-fitting button-down, later the deep-green eco suit with gold accents, beige shirt, and eco cane. South Side parents’ house, Bronzeville.

Riley. YouTuber, Sagittarius, 5'2", curvaceous. Neon, ripped shorts, combat boots, merch hoodie. Apartment over a Wrigleyville sports bar. Gym on Broadway south of Addison.

Amber. Eco-lingerie founder, Aries, 5'4", athletic-curvy. Blazers, tailored pants, green eco sets. Loft and studio at Division and Milwaukee, Wicker Park.

Lily. Cashier, Cancer, 5'0", petite. Floral, flannel, overalls, chunky boots. Apartment on Drake off Belmont, Avondale. Laundromat on the Belmont / Milwaukee corner.

Anya. Musician, Aquarius, 5'6". Tie-dye, band tees, ripped jeans, combat boots. Uptown walk-up near Argyle. Venues: West Side dive bar, Rusty Note, recording studio.

Jess. Athlete, Taurus, 5'8", lean-muscular. Compression kit, spikes. Track and facility in the Illinois Medical District, Taylor Street. Olympic stadium on Roosevelt and Ashland.

Sarah. Former officer, politician, Capricorn, 5'10". Crisp shirts, tactical pants, later blazers. River North apartment on Orleans. Campaign office on Wells. Mayoral office in the civic complex. Protest at City Hall plaza.

Olivia. Calculated, Gemini, 6'0". Designer cuts, heels, later plainer clothes. Father’s mansion off Sheridan in Edgewater. Later walk-up on Prospect off 95th in Beverly.

Alexa. Talking dream stone. Guide, commentator, final sacrifice. Not a romance route.

Antagonists. Mirror selves and “Real Alex.” Puppetmaster. What-if Alexes and Black-Eye Alex. Nightmare forms of the seven. Stefan (Anya’s manager). Debt collectors tied to Olivia’s father. Death in four forms. Parents as pressure, not villains.

---

## 3. Scene index

291 numbered beats. Dream beats stay in the dream map. Waking beats use the pins in section 5.

Waking anchors, in first-appearance order
1. Parents’ basement, Bronzeville.  
2. Abandoned Uptown theatre, Riley ghost hunt.  
3. Lily’s apartment.  
4. Laundromat near Lily.  
5. West Side dive bar, Anya.  
6. Medical District track.  
7. Wrigleyville hot-wing bar.  
8. Loop café, Amber.  
9. Lakefront, Anya.  
10. City Hall and civic plaza.  
11. Sheffield parking-garage roof.  
12. Fulton Market restaurant.  
13. Wrigley Field break-in.  
14. Uptown sound-healing room.  
15. Boot-camp park at Western and the 606.  
16. Boystown VIP club.  
17. Wacker helicopter pad and skyline.  
18. Near North police station.  
19. Anya’s Uptown apartment.  
20. Sarah’s campaign office, apartment, later mayoral office.  
21. Riley’s apartment.  
22. Avondale coffee bench.  
23. Jess facility and tryouts.  
24. Lincoln Park clearing and drive-by.  
25. Water-tower site.  
26. The Rusty Note.  
27. Recording studio and club complex.  
28. Hospital.  
29. Edgewater mansion.  
30. Beverly apartment.  
31. Amber’s loft.  
32. Arcade, bowling alley, diner (North Side outing).  
33. Clark shoulder north of North Avenue (crash).  
34. Olympic stadium.  
35. Riley’s gym.  
36. New house on Drexel south of 47th.

Dream order
- Crossroads (recurring hub).  
- Dream Factory: path, entrance, hall, mirror chamber, Reality door, white light.  
- Memory Palace: exterior, Hall of Memories, memory chamber, forgotten corridor, Puppetmaster chamber, Lily’s light form.  
- Conscious Labyrinth: maze, core sphere, Room of Regrets, CEO / musician / love doors, plain door, star field, false awakening, Black-Eye Alex.  
- Nightmare Realm: volcanic coliseum and the seven nightmare forms, then Death as Reaper (graveyard), Ferryman (river), Judge (court), cosmic form (void). Alexa enters the heart.

---

## 4. Combat

### 4.1 Normal enemies
Ten per realm. Dream Factory is mechanical and glitched. Memory Palace is shard-people and objects. Subconscious Labyrinth is maze-logic and ego forms. Nightmare Realm is shadow, specter, and titan forms. Base stat blocks live in the enemy sheets (HP, DE, ATK, DEF, INT, RES, SPD, HIT, MOV).

### 4.2 Level scaling (normal enemies only)
SPD is evasion. HIT opposes SPD. Bosses do not use this table.

Multiplier at level L, applied to the level-1 base:

- HP: 1 + 0.12 L  
- DE: 1 + 0.10 L  
- ATK and INT: 1 + 0.09 L  
- DEF and RES: 1 + 0.08 L  
- SPD and HIT: 1 + 0.07 L  
- MOV: flat, or +1 every 10–15 levels

Quick table: level 1 is 1.00. Level 20 is about HP 3.40, ATK 2.80, DEF 2.60, SPD 2.40. Level 50 is about HP 7.00, ATK 5.50, DEF 5.00, SPD 4.50.

### 4.3 Status effects
Negative: Poison, Bleeding, Confusion, Blur, Buff Erase, Immobilize, INT Drain, Fear, Stun, Defense Down, Speed Down, Curse, Disarm, Item Steal.  
Positive: Overclock, Ally Buff, Heal over time, Revive, Invulnerability, Damage Reflect, Magic Resistance Up, Dark Attack Up, Dark Speed Up, Protection.

Icons are circular dream badges. Poison is a dripping green flask. Bleeding is three red gashes. Confusion is a shard spiral. Fear is a screaming mouth in black and red. Stun is a cracked gold clock. Reflect is a broken mirror. Invulnerability is a gold shield.

### 4.4 Bosses
Dream Factory: Mirror Selves, then Real Alex. The Reality door is a choice, not a health bar.  
Memory Palace: Puppetmaster. Lily’s light form is an ally mid-boss.  
Labyrinth: Conscious Core, What-If trio (CEO, Musician, Love-Consumed), Black-Eye Alex, living maze core.  
Nightmare: Riley camera-horror, Anya chained muse, Amber gilded ambition, Lily porcelain dependence, Jess overtrained, Sarah corrupted justice, Olivia fallen queen.  
Death: Scythe, Ferryman, Judge, Cosmic. Last phase requires Alexa in the heart.

---

## 5. Waking location pins

| Pin | Side | Address logic |
|---|---|---|
| Parents’ house | South, Bronzeville | Indiana off 35th |
| New house | South edge | Drexel south of 47th |
| Abandoned theater, Rusty Note, Anya apartment | Far North, Uptown | Broadway, Argyle, Lawrence |
| Olivia mansion | Far North, Edgewater | Private drive off Sheridan |
| Riley apartment, bar, Wrigley, gym | North, Wrigleyville | Clark and Addison; gym on Broadway |
| Lincoln Park crash approach | North | Stockton clearing; Clark shoulder |
| Lily apartment, laundromat | Northwest, Avondale | Drake off Belmont; Belmont / Milwaukee |
| Water tower, boot camp | Northwest edge | WT-Access; Western and the 606 |
| Amber loft | West, Wicker Park | Division and Milwaukee |
| Dive bar | West | Milwaukee |
| Fulton dinners | Near West | Fulton and Green |
| Track, hospital, stadium | Near West | Taylor, Wood, Roosevelt and Ashland |
| City Hall, café, police, pad | Central | LaSalle; Ontario; Chicago and LaSalle; upper Wacker |
| Sarah apartment and offices | Central, River North | Orleans, Wells, civic suite |
| Olivia later home | Far South, Beverly | Prospect off 95th |

---

## 6. Map summary

Full playable land is 22.5 km². Nine sides, 2.5 km² each, 20 neighborhoods each (5 unique, 15 modular). Origin is the Loop river bend. Extents about X −2250 to +2250 and Z −2250 to +2250. Each side is about 1580 × 1580 m.

Zoom ladder: city, district, neighborhood, block, interior. Fast travel is L stations and bridges only. Fog clears by neighborhood.

Height caps: Loop 180 m, River North 90 m, Far North lakefront 60 m, North and West hubs 28 m, bungalow sides 12–16 m, Far South 10–14 m, hospital towers 40 m.

Axes: Chicago River, elevated L (Red north, Blue west, Pink southwest), lakefront.

Sides: Far North (Anya, mansion), North (Riley), Northwest (Lily), West (Amber), Southwest (industrial), South (Alex), Far Southeast (Olivia later), Central (Sarah), Near West (Jess, hospital, Fulton).

180 neighborhoods. Unique hubs carry story shells. Supporting neighborhoods are modular kits so the fabric stays continuous.

Street classes: A arterial 18 m, B collector 11 m, C local 8 m, D alley 5 m. Names do not reset at side borders. An alley never joins an arterial. Lake Shore Drive is ramps only. The 606 is a trail. Movable bridges: Clark, State, Wells, Lake Shore.

Enterable shells only: homes, story venues, City Hall lobby, hospital, stadium concourse, Wrigley gate.

Full street diagram, per-neighborhood street lists, and minimap icon key: `WCD_Map_Hierarchy.md`.

---

## 7. Build notes

Do not mesh the whole city. One neighborhood is a playable slice (about 400–800 m). The rest of a side can be silhouette and landmark points until that slice is dressed.  
Hero buildings are one massing or facade per job.  
Interiors wait until the shell is entered in a scene.  
Dream realms are separate maps, not districts.  
Outfit changes are context-driven: weather, job, date, and the eco suit after it is gifted.


---

# Appendix — Full map hierarchy


Document date: 2026-10-04  
Scale: 22.5 km² compressed Chicago (nine sides × 2.5 km²). Roughly one-quarter the land area of GTA V Los Santos and about 4% of real Chicago (~590 km²).  
Design rule: density, verticality, continuous street fabric, short travel. Unique landmarks carry identity; supporting blocks use modular kits.

---

## 1. Zoom ladder (full map to minimap)

The same world is drawn at five zoom levels. Each level is a filtered view of the level below it. Nothing exists only on the minimap.

| Zoom | Name | What the player sees | What is drawn |
|---|---|---|---|
| 0 | City map | All nine sides, river, L, lakefront, district names | Side polygons, arterials, river, L, landmark icons |
| 1 | District map | One side and its 20 neighborhoods | Neighborhood outlines, collectors, unique hubs |
| 2 | Neighborhood map | One neighborhood (~350–500 m) | Blocks, named streets, story pins |
| 3 | Street / block | One block face and alleys | Sidewalks, lots, ground floors, cover |
| 4 | Building interior | Enterable shell | Rooms, doors, stairs, interaction points |

Minimap rules
- Zoom 0 icon set: district badge, river, L line, story pin (home, quest, dream gate).
- Zoom 1 adds neighborhood names only for the five unique hubs; supporting names appear as small labels.
- Zoom 2 shows street names and the local story building.
- Fog of war clears by neighborhood once the player walks the collector.
- Fast travel nodes sit on the L stations and the river bridges, not on every block.

Approximate extents (meters, Y-up, origin at the Loop river bend)
- Full city: X −2250 to +2250, Z −2250 to +2250 (4500 × 4500 m box, playable land 22.5 km² after water and rail cuts).
- Each side: about 1580 × 1580 m = 2.5 km².

Road widths (curb to curb)
- Arterial: 18 m
- Collector: 11 m
- Local: 8 m
- Alley: 5 m
- Sidewalk: 2.5 m each side on arterials and collectors, 1.8 m on locals
- L structure: 8 m wide elevated deck, 6 m clearance

Height caps
- Loop / Streeterville / Gold Coast: 180 m
- River North / Near North: 90 m
- North, West unique hubs: 28 m (mid-rise) with one 45 m accent
- Far North lakefront: 60 m
- Northwest / Southwest / South supporting: 12–16 m (bungalow and three-flat)
- Far South: 10–14 m
- Near West industrial: 18 m warehouses, 40 m hospital towers

---

## 2. City axes (drawn on every zoom)

Chicago River. Navigable spine. Enters from the northwest, bends through the Loop, exits east toward the lake. Movable bridges are gameplay set-pieces: State, Clark, Wells, Lake Shore. Bridges lock during story chases.

Elevated L. Second vertical network. Red line north–south through the Loop, North Side, and Far North. Blue line west through Near West and West. Pink line southwest. Stations are fast-travel and chase roofs.

Lakefront. Eastern edge of Far North, North, Central, and South. Beaches, parks, Navy Pier, Museum Campus. Open counterpoint to canyon streets.

---

## 3. The nine sides

| ID | Side | Compass | Character anchor | Height cap |
|---|---|---|---|---|
| FN | Far North | North edge | Anya apartment; Olivia father’s mansion | 60 m lakefront |
| N | North | North-central | Riley apartment, Wrigley, gym | 28 m, stadium accent |
| NW | Northwest | Northwest | Lily apartment, laundromat | 16 m |
| W | West | West | Amber loft and studio | 28 m |
| SW | Southwest | Southwest | No resident; industrial grit | 14 m |
| S | South | South | Alex parents’ house; new house edge | 18 m |
| FS | Far Southeast | Far south | Olivia’s smaller home | 14 m |
| C | Central / Loop | Center-east | Sarah office, apartment, mayoral office | 180 m |
| NWU | Near West / Utility | West of Loop | Jess track, hospital, Fulton Market dinners | 40 m medical |

---

## 4. Side sheets

Each side lists the five unique neighborhoods first, then the fifteen supporting neighborhoods. Streets are the local hierarchy. Buildings are the hero shells plus the modular kit that fills the rest.

### 4.1 Far North Side

Arterial: Clark Street north, Sheridan Road, Devon Avenue, Broadway.  
L: Red Line — Loyola, Granville, Argyle, Lawrence.  
Lakefront: beach edge from Rogers Park to North Avenue Beach.

Unique
1. Rogers Park — student and beach density. Streets: Morse, Sheridan, Loyola. Buildings: Loyola campus quad, Morse commercial row, beach pavilion.
2. Edgewater / Andersonville — high-rise and Swedish shops. Streets: Clark, Bryn Mawr, Berwyn. Buildings: Olivia’s father’s Edgewater Beach mansion compound (gated, private drive, lakefront terrace), Clark café row.
3. Uptown — faded theater district. Streets: Broadway, Argyle, Lawrence. Buildings: abandoned Uptown Theatre / Riviera shell (ghost-hunt interior), Argyle Little Vietnam storefronts, The Rusty Note (stage + backstage), Anya’s walk-up apartment, sound-healing studio.
4. Lincoln Square — low European blocks. Streets: Lincoln, Lawrence, Western. Buildings: Old Town School facade, Krause Music Store, Ravenswood flats.
5. West Ridge — South Asian commercial. Streets: Devon, Western, California. Buildings: sari row, restaurant frontage, small plaza.

Supporting (modular three-flats and mid-rise, local streets off the arterials): Morse Avenue Corridor, Loyola Edge, Edgewater Beach Residential, Argyle Extension, Ravenswood South, Devon Avenue West, Bryn Mawr Blocks, Granville Residential, Hollywood Park Edge, Clark Street North, Thorndale Flats, Berger Park Adjacent, North Shore Avenue, Farwell Residential, Birchwood Modular.

### 4.2 North Side

Arterial: Clark, Halsted, Broadway, Belmont, Diversey.  
L: Red Line — Belmont, Addison (Wrigley), Sheridan.  
Parks: Lincoln Park, North Avenue Beach.

Unique
1. Lincoln Park — zoo, beach, rowhouses. Streets: Clark, Stockton, North Avenue. Buildings: zoo gate and conservatory, North Avenue Beach house, DePaul edge, confrontation clearing used for the Olivia park scene.
2. Lake View / Wrigleyville — stadium and bars. Streets: Addison, Clark, Sheffield. Buildings: Wrigley Field (exterior + night field), Riley’s apartment over a sports bar, hot-wing bar, rooftop parking garage.
3. North Center / Roscoe Village — quieter commercial. Streets: Roscoe, Damen, Addison. Buildings: strip shops, small park fieldhouse.
4. Old Town — 19th-century triangle. Streets: Wells, North, Sedgwick. Buildings: comedy club row, historic houses.
5. Boystown / Northalsted — nightlife. Streets: Halsted, Belmont. Buildings: VIP nightclub (bouncer door, mezzanine, back alley).

Supporting: Diversey Harbor Edge, Wrightwood Residential, Belmont Harbor Blocks, Southport Corridor, Addison Residential, Sheffield Neighbors, Lakeview East Flats, Ravenswood Corridor, Wellington Avenue, Diversey Parkway, Halsted North, Clark Street Central, Belmont Central, Roscoe Residential, Seminary Modular.  
Riley’s gym sits on the Lakeview East / Seminary edge: street-front glass, second-floor free weights.

Group outing pins on this side: bowling alley (Addison), classic diner (Southport / Old Town edge), arcade (Halsted).

### 4.3 Northwest Side

Arterial: Milwaukee, Western, Fullerton, Belmont.  
Trail: the 606 elevated path through Bucktown.  
Character: Lily.

Unique
1. Logan Square — boulevard and monument. Streets: Logan Boulevard, Milwaukee, Kedzie. Buildings: Illinois Centennial Monument, bar row.
2. Bucktown — trail and storefronts. Streets: Damen, North, Milwaukee. Buildings: 606 access stair, gallery fronts.
3. Avondale — Lily’s home side. Streets: Milwaukee, Belmont, Kedzie. Buildings: Lily’s walk-up (living room, kitchen, bedroom, bathroom, flooded sink beat), corner laundromat, Avondale commercial strip with the coffee-shop bench.
4. Portage Park — park and Six Corners. Streets: Irving Park, Cicero, Milwaukee. Buildings: fieldhouse, Six Corners retail.
5. Irving Park — Villa District. Streets: Milwaukee, Irving Park. Buildings: historic houses.

Supporting: Logan Boulevard East, Milwaukee Avenue North, Palmer Square, Kimball Corridor, Belmont-Central, Six Corners Extension, Villa District Edge, Albany Park South, Kedzie Residential, Diversey West, Fullerton Corridor, Western Avenue North, Montrose Residential, Irving Park Road, Avondale Modular Flats.  
Boot-camp park and hill sprints sit on the 606 / Western edge: open field, bleachers, one steep grass hill. Industrial water-tower site is the northwest/west seam: chain-link, tower legs, guard shack.

### 4.4 West Side

Arterial: Milwaukee, Division, North, Western, Damen.  
Character: Amber.

Unique
1. Wicker Park — creative core. Streets: Division, Milwaukee, Damen. Buildings: Flat Iron Building, Amber’s loft and design studio (living floor, work tables, fitting area), Division nightlife.
2. Ukrainian Village — cathedral quiet. Streets: Chicago, Leavitt. Buildings: St. Nicholas, Holy Trinity.
3. Humboldt Park — park and Paseo Boricua. Streets: Division, California, Humboldt. Buildings: lagoon boathouse, flag monuments.
4. Pilsen — murals and 18th Street. Streets: 18th, Ashland, Halsted. Buildings: museum front, mural walls, taquería row. West Side dive bar for Anya’s first gig sits on Milwaukee just inside this side.
5. Near West Side Core — United Center edge. Streets: Madison, Damen. Buildings: arena massing, medical transition.

Supporting: Division Street Corridor, Milwaukee Triangle, Chicago Avenue West, Ashland Residential, Western Avenue Central, North Avenue Corridor, Cortez Flats, Augusta Boulevard, Grand Avenue West, Lake Street Corridor, Kinzie Industrial Edge, Fulton West Transition, Damen Residential, Leavitt Blocks, Humboldt Modular.

### 4.5 Southwest Side

Arterial: Archer, Halsted, Ashland, 35th.  
No resident lead. Industrial and working-class texture. Canal edge.

Unique
1. Bridgeport — political blocks near the ballpark massing. Streets: 35th, Halsted. Buildings: brick two-flats, corner tavern.
2. Brighton Park — dense residential. Streets: Archer, Western. Buildings: commercial corridor, three-flats.
3. McKinley Park — park and canal. Streets: 35th, Damen. Buildings: fieldhouse, canal warehouses.
4. Back of the Yards / New City — stockyard grit. Streets: Halsted, 47th. Buildings: Union Stock Yards gate remnant.
5. Archer Heights — logistics. Streets: Archer, Pulaski. Buildings: low warehouses.

Supporting: Halsted South, 35th Street Corridor, Archer Avenue, Ashland South, Western Avenue South, 47th Street Residential, Canalport Edge, Stockyards West, Pershing Road, Garfield Boulevard, Damen South, Racine Residential, Throop Blocks, 31st Street Corridor, Brighton Modular.

### 4.6 South Side

Arterial: King Drive, Cottage Grove, 47th, 55th.  
Character: Alex’s family, then his new house.

Unique
1. Bronzeville — Black Metropolis. Streets: King Drive, 35th, 47th. Buildings: Alex’s parents’ house (basement bedroom, kitchen, front door, upstairs), Victory Monument, mural walls.
2. Hyde Park — campus. Streets: 55th, Ellis, Woodlawn. Buildings: Gothic quad, Robie House massing, Museum of Science and Industry, Osaka Garden.
3. Chinatown / Armour Square — gate and Wentworth. Streets: Wentworth, Cermak, 22nd. Buildings: Chinatown Gate, Ping Tom park edge, restaurant row.
4. South Shore — lakefront houses. Streets: 71st, Jeffery. Buildings: Cultural Center, beach.
5. Washington Park / Woodlawn edge — park and museum. Streets: 55th, Cottage Grove. Buildings: DuSable museum front, park fieldhouse.

Supporting: King Drive Corridor, 47th Street Cultural, Cottage Grove, 55th Street, Ellis Avenue, University Edge, Jackson Park Residential, 63rd Street Corridor, Stony Island, 71st Street, Jeffery Boulevard, South Chicago Transition, 79th Street Residential, Drexel Boulevard, Bronzeville Modular.  
Alex’s new house is a modest porch bungalow on the South Side / Near West seam: front yard, living room, kitchen, one bedroom. Story pin only; not a unique neighborhood of its own.

### 4.7 Far Southeast / Far South Side

Arterial: 95th, Commercial, Torrence.  
Character: Olivia after the mansion.

Unique
1. Pullman — company town. Streets: 111th, Cottage Grove. Buildings: Pullman clock-tower row, hotel massing.
2. South Chicago — river industry. Streets: Commercial, 91st. Buildings: Calumet slips, workers’ houses.
3. East Side / Hegewisch — far waterfront. Streets: Avenue O, 130th. Buildings: low plants, residential edge.
4. Calumet Heights / Avalon Park — parks and houses. Streets: 87th, Stony Island. Buildings: park field, bungalows.
5. Beverly / Morgan Park — tree-lined. Streets: Longwood, 95th. Buildings: Olivia’s smaller apartment (walk-up, modest stoop).

Supporting: 95th Street Corridor, 103rd Street, Torrence Avenue, Commercial Avenue, 130th Street, Brainard Residential, Avenue O, Ewing Avenue, 106th Street, State Street South, Michigan Avenue South, 111th Street, Vincennes Corridor, 119th Street Residential, Far South Modular.

### 4.8 Central / Loop

Arterial: Michigan, State, Clark, Wacker, Lake Shore Drive.  
L: the Loop elevated canyon.  
River: downtown bend and movable bridges.  
Character: Sarah.

Unique
1. The Loop — vertical core. Streets: State, LaSalle, Dearborn, Wacker. Buildings: Willis Tower massing, Millennium Park and Cloud Gate, Art Institute, Theater District, City Hall and civic plaza (protest).
2. Magnificent Mile / Gold Coast — shopping and towers. Streets: Michigan, Oak, Rush. Buildings: Water Tower, luxury high-rises, Oak Street Beach edge.
3. River North — galleries and Sarah. Streets: Ontario, Ohio, Wells. Buildings: Sarah’s campaign office, her river-view apartment (living room, bedroom, bathroom), later mayoral office in the civic complex, Merchandise Mart edge, downtown Loop café used for Amber meetings when they are “downtown.”
4. Museum Campus / Near South — institutions. Streets: Museum Campus Drive, Roosevelt. Buildings: Field, Shedd, Adler, Soldier Field, Northerly Island.
5. Streeterville — pier and towers. Streets: Grand, Illinois. Buildings: Navy Pier and Ferris wheel, lakefront residential.

Supporting: Theater District Extension, LaSalle Corridor, Wacker Drive Edge, Michigan Avenue South, State Street Central, Dearborn Corridor, Clark Street Loop, Wells Street, Franklin Corridor, Orleans Residential, Kinzie Corridor, Hubbard Street, Illinois Street, Grand Avenue East, Loop Modular High-Rise.  
Also pinned here: Near North police station (Alex detained; Sarah’s reform meeting), downtown helicopter pad on the river edge, club complex and recording-studio edge used for Anya and Stefan.

### 4.9 Near West / Utility

Arterial: Randolph, Lake, Roosevelt, Ashland, the highway interchange.  
Character: Jess training, Amber investor dinners, hospital.

Unique
1. West Town Core — transition blocks. Streets: Chicago, Ashland. Buildings: mixed storefronts.
2. Fulton Market / West Loop — warehouses turned dining. Streets: Fulton, Randolph, Halsted. Buildings: investor dinner restaurant, adaptive-reuse lofts.
3. Illinois Medical District / University Village — campus and sport. Streets: Ashland, Roosevelt, Taylor. Buildings: outdoor track and training grounds, Jess’s indoor facility and tryout arena, hospital (ward, recovery, exit canopy).
4. Greektown / Little Italy remnants — ethnic strips. Streets: Halsted, Taylor. Buildings: restaurant row, UIC edge.
5. O’Hare-adjacent industrial — compressed logistics stand-in at the west map edge. Streets: the interchange. Buildings: warehouse kits, highway ramps. Not a full airport.

Supporting: Kinzie Industrial, Carroll Avenue, Lake Street West, Randolph Corridor, Madison Street West, Jackson Boulevard, Van Buren Corridor, Congress Parkway Edge, Roosevelt Road, Taylor Street, Polk Street, Harrison Corridor, Ashland West, Western Avenue Utility, Near West Modular Warehouse.  
Olympic stadium is the large competition shell on the Medical District / Central seam: seating bowl, track, field.

Roadside pull-over (Olivia car attack) is a marked shoulder on the North–Central corridor, not its own neighborhood: guardrail, two lanes, SUV stop.

---

## 5. Story pins (unique buildings)

| Pin | Side | Neighborhood | Shell |
|---|---|---|---|
| Parents’ house | South | Bronzeville | Basement, kitchen, front door |
| Abandoned theater | Far North | Uptown | Auditorium, balcony, stage |
| Lily apartment + laundromat | Northwest | Avondale | Full apartment, corner laundry |
| Anya apartment | Far North | Uptown | Walk-up, rehearsal corner |
| Riley apartment | North | Wrigleyville | Over the sports bar |
| Riley gym | North | Lakeview East | Street-front gym |
| Amber loft / studio | West | Wicker Park | Loft + work floor |
| Jess track and facility | Near West | Medical District | Outdoor track, indoor arena |
| Sarah apartment | Central | River North | Living, bedroom, bath |
| Sarah campaign / mayoral office | Central | River North / Loop | Office floor, later civic suite |
| Olivia mansion | Far North | Edgewater | Gated lakefront compound |
| Olivia smaller home | Far South | Beverly | Modest walk-up |
| Hospital | Near West | Medical District | Ward and exit |
| Alex new house | South edge | Bronzeville Modular | Porch bungalow |
| Wrigley Field | North | Wrigleyville | Exterior and night field |
| City Hall plaza | Central | The Loop | Steps and plaza |
| Water tower site | Northwest edge | Avondale Modular | Tower and fence |
| Helicopter pad | Central | Wacker edge | Pad and skyline camera |
| Police station | Central | Near North | Lobby and holding |
| The Rusty Note | Far North | Uptown | Stage and backstage |
| Recording studio / club | Central–Far North edge | River North / Uptown | Lounge, booth, stage |
| Olympic stadium | Near West | Medical seam | Bowl and track |
| Fulton Market restaurant | Near West | Fulton Market | Dining room |
| Lincoln Park clearing | North | Lincoln Park | Open confrontation ground |
| Arcade, bowling, diner | North | Wrigleyville / Old Town | Group-outing interiors |

Dream gates are not map buildings. They open from sleep at the parents’ basement, later the hospital, and do not occupy a side.

---

## 6. Street network

### 6.0 Hierarchy diagram

Five classes. Each class feeds the class below it. A street does not skip a class: an alley never joins an arterial directly.

```text
CITY AXES (not a drive class)
  Chicago River · Elevated L · Lakefront edge
        |
        v
CLASS A  ARTERIAL          18 m curb to curb, signals, bus or L
  North-south: Lake Shore Dr, Sheridan, Broadway, Clark, Halsted,
               Damen, Ashland, Western, California, Kedzie, Cicero
  East-west:   Devon, Lawrence, Montrose, Irving Park, Belmont,
               Diversey, Fullerton, North, Division, Chicago,
               Grand, Lake, Madison, Roosevelt, 31st, 35th, 47th,
               55th, 71st, 95th
  Diagonals:   Milwaukee, Lincoln, Archer, Cermak
        |
        v
CLASS B  COLLECTOR         11 m, storefronts, neighborhood spine
  One or two per unique neighborhood (Morse, Argyle, Addison,
  Division, 18th, King Dr, Fulton, Taylor, Longwood, and so on)
        |
        v
CLASS C  LOCAL             8 m, porches, tree pits, no through trucks
  Named only in unique hubs (Drake, Indiana, Prospect, Orleans)
  Supporting blocks use the side code (FN-Local-01)
        |
        v
CLASS D  ALLEY             5 m, service only
  Named only if a quest uses it (U-3, N-7, WT-Access, UC-Access)
```

Junction rules

```text
  Arterial x Arterial   = signal, often a bridge or L stop
  Arterial x Collector  = signal
  Collector x Local     = stop sign on the local
  Local x Alley         = curb cut, no sign
  Alley x Arterial      = forbidden

  Lake Shore Drive      = Class A, ramps only, no storefront join
  River bridges         = Class A interrupted (Clark, State, Wells, Lake Shore)
  The 606               = trail, not a class; stairs meet Damen (Class A)
  Park drives           = one-way loops off a collector, not through routes
```

Compressed grid (map north at top). Verticals are Class A north–south. Horizontals are Class A east–west. Diagonals cut the northwest and southwest.

```text
        LAKE
         |
   LSD Sheridan Broadway Clark Halsted Damen Ashland Western Kedzie Cicero
    |      |        |      |     |      |     |       |       |      |
Devon+------+--------+------+-----+------+-----+-------+-------+------+
    |      |        |      |     |      |     |       |       |      |
Lawrence   |     Uptown theaters / Argyle L
    |      |        |      |     |      |     |       |       |      |
Belmont ---+--- Lily strip (Avondale) --+-- Boystown club
    |      |        |      |     |      |     |       |       |      |
North Av --+--- beach / Old Town -------+-- Wicker Park
    |      |        |      |     |      |     |       |       |      |
Division --+--------+------+-----+-- Amber loft / Humboldt
    |      |        |      |     |      |     |       |       |      |
Lake St ---+--- Fulton Market dinners --+-- West Loop
    |      |        |      |     |      |     |       |       |      |
Madison ---+--- City Hall / Loop canyon +-- United Center edge
    |      |        |      |     |      |     |       |       |      |
Roosevelt -+--- Museum Campus / hospital / Olympic stadium
    |      |        |      |     |      |     |       |       |      |
35th -------+--- parents' house (Indiana) / Bridgeport
    |      |        |      |     |      |     |       |       |      |
47th -------+--- new house (Drexel) / Bronzeville
    |      |        |      |     |      |     |       |       |      |
95th -------+--- Olivia walk-up (Prospect / Beverly)
```

Milwaukee runs diagonal from Cicero / Irving Park through Avondale and Wicker Park to the Near West seam. Archer runs diagonal from Bridgeport to Archer Heights. Lincoln runs from Lincoln Square into Lincoln Park.

Minimap draw order matches the classes: Class A at zoom 0, Class B at zoom 1, Class C at zoom 2, Class D only if it is a quest path.

Streets are continuous across side borders. A name does not reset when the player crosses from North into Far North. North–south streets keep their name the full length of the map. East–west streets keep their name from the lake to the west edge. Alleys are numbered, not named, except where a story beat uses one.

### 6.1 City-crossing arterials

North–south (lake to west, listed east to west)
- Lake Shore Drive — limited-access edge road along the lakefront. Ramps at North Avenue, Grand, Roosevelt, 31st, 55th. No storefronts.
- Sheridan Road — Far North and North lakefront collector-arterial. Beaches and high-rises.
- Broadway — Far North through North into the Loop as a retail spine. Passes the abandoned theater and Wrigleyville.
- Clark Street — full north–south. Devon in the north, Wrigley, Lincoln Park, then the Loop canyon and the Clark Street bridge.
- Halsted Street — North nightlife (Boystown), West Town, Greektown, Bridgeport. VIP club and Little Italy sit on it.
- Sheffield / Southport — short North Side pair around Wrigley and the diner.
- Damen Avenue — Bucktown, Wicker Park, Pilsen edge, McKinley Park.
- Ashland Avenue — medical district, West Side, Southwest.
- Western Avenue — longest inland arterial. Devon, Logan Square, Humboldt approach, Southwest, South.
- California Avenue — Humboldt Park and Logan Square.
- Kedzie Avenue — Avondale and Lily’s side street grid.
- Cicero Avenue — Portage Park and the west map edge. Airport-adjacent ramps tie in here.

East–west (north to south)
- Devon Avenue — Far North commercial arterial. West Ridge sari row.
- Lawrence Avenue — Uptown theaters and the Lawrence L stop.
- Montrose Avenue — Far North / North seam.
- Irving Park Road — Portage Park, Six Corners, Irving Park.
- Belmont Avenue — Avondale, North Center, Boystown. Lily’s commercial strip crosses it.
- Diversey Parkway — Lincoln Park south edge and Logan Square approach.
- Fullerton Avenue — Lincoln Park, Bucktown, the 606.
- North Avenue — beach, Old Town, Wicker Park. North Avenue Beach house.
- Division Street — Wicker Park core, Humboldt Park, Paseo Boricua. Amber’s loft is on the Division / Milwaukee corner.
- Chicago Avenue — Ukrainian Village and River North approach.
- Grand Avenue — Streeterville, River North, Fulton approach.
- Lake Street — West Loop, Fulton Market, Lake Street L.
- Madison Street — United Center edge and the Loop.
- Roosevelt Road — Museum Campus and the medical district.
- 31st Street — Bridgeport north edge. Canal.
- 35th Street — Bridgeport and the ballpark approach. Bronzeville north.
- 47th Street — Bronzeville cultural arterial and Back of the Yards.
- 55th Street — Hyde Park and Washington Park.
- 71st Street — South Shore.
- 95th Street — Beverly / Morgan Park. Olivia’s smaller home is north of this line.

Diagonals
- Milwaukee Avenue — Northwest and West spine. Logan Square, Avondale, Wicker Park, the dive bar. Ends at the West / Near West seam.
- Lincoln Avenue — Lincoln Square into Lincoln Park.
- Archer Avenue — Southwest industrial diagonal. Bridgeport to Archer Heights.
- Cermak Road — Chinatown and Pilsen south edge.
- Milwaukee, Lincoln, and Elston meet at the Logan / Bucktown seam (compressed Six Corners logic is reserved for Portage Park).

Bridges (story locks)
- Clark Street bridge, State Street bridge, Wells Street bridge, Lake Shore Drive bridge. All four can raise. Chase scenes use Clark and Wells.

### 6.2 Streets by side and neighborhood

Far North
- Rogers Park: Sheridan (arterial), Morse (collector, commercial), Loyola, Columbia, Farwell (locals). Beach path is unnamed.
- Edgewater / Andersonville: Clark (arterial), Bryn Mawr and Berwyn (collectors), Catalpa, Balmoral (locals). Mansion private drive off Sheridan, gated, not a through street.
- Uptown: Broadway (arterial), Argyle and Lawrence (collectors), Magnolia, Winthrop (locals). Theater alley behind the Riviera is Alley U-3.
- Lincoln Square: Lincoln (diagonal arterial), Lawrence (collector), Western, Rockwell (local).
- West Ridge: Devon (arterial), Western, California, Washtenaw (local).
- Supporting blocks use the nearest arterial plus a lettered local (FN-Local-01 through FN-Local-15) only in data; the minimap shows the arterial name.

North
- Lincoln Park: Clark and Stockton (arterials along the park), North Avenue, Fullerton, Diversey (collectors), Armitage, Webster (locals). Confrontation clearing is off Stockton, no curb cut.
- Wrigleyville: Addison (arterial), Clark, Sheffield (collectors), Waveland, Patterson (locals). Riley’s bar is Clark and Addison. Parking-garage roof is the Sheffield garage.
- North Center / Roscoe Village: Roscoe (collector), Damen, Addison. Brown Line embankment is not a street.
- Old Town: Wells (arterial), North Avenue, Sedgwick, Eugenie (local).
- Boystown: Halsted (arterial), Belmont, Roscoe. Club alley is Alley N-7.
- Gym, bowling, diner, arcade: gym on Broadway south of Addison; bowling on Addison west of Clark; diner on Southport; arcade on Halsted north of Belmont.

Northwest
- Logan Square: Logan Boulevard (arterial pair), Milwaukee (diagonal), Kedzie. Monument circle is a roundabout, not a block.
- Bucktown: Damen, North Avenue, Milwaukee. The 606 is a trail, not a road; access stairs at Damen.
- Avondale: Milwaukee (arterial), Belmont (arterial), Kedzie, Drake (local). Lily’s building is Drake off Belmont. Laundromat is the Belmont / Milwaukee corner. Coffee bench is Milwaukee.
- Portage Park: Irving Park (arterial), Cicero, Milwaukee. Six Corners is the Irving Park / Cicero / Milwaukee junction.
- Irving Park: Irving Park, Milwaukee, Keeler (local). Villa District streets are circular locals off Keeler.
- Boot-camp park: Western and the 606, unnamed field road. Water tower: unnamed service road off Avondale Modular, tagged WT-Access.

West
- Wicker Park: Division and Milwaukee (arterials), Damen, North Avenue. Amber’s loft is Division / Milwaukee. Flat Iron is the same corner.
- Ukrainian Village: Chicago Avenue (collector), Leavitt, Oakley (locals).
- Humboldt Park: Division, California, Humboldt Boulevard. Park drives are one-way loops.
- Pilsen: 18th Street (arterial), Ashland, Halsted, Blue Island (diagonal). Dive bar is Milwaukee just north of the side line, still addressed as West.
- Near West Core: Madison, Damen. Arena service road is UC-Access.

Southwest
- Bridgeport: 35th (arterial), Halsted, Morgan (local).
- Brighton Park: Archer (diagonal arterial), Western, 47th.
- McKinley Park: 35th, Damen, the canal road (Canalport).
- Back of the Yards: Halsted, 47th, Root Street (local).
- Archer Heights: Archer, Pulaski, 47th. Logistics drives are numbered AH-Dock-01 to AH-Dock-04.

South
- Bronzeville: King Drive (arterial), 35th, 47th, Indiana, Michigan (locals). Parents’ house is Indiana off 35th.
- Hyde Park: 55th (arterial), Ellis, Woodlawn, 57th (local). Campus walks are not streets.
- Chinatown: Wentworth (arterial), Cermak, 22nd, Archer. Gate plaza is pedestrian.
- South Shore: 71st (arterial), Jeffery, Yates (local).
- Washington Park edge: 55th, Cottage Grove. Park drives are one-way.
- New house: Bronzeville Modular, on Drexel south of 47th. Porch faces Drexel.

Far Southeast
- Pullman: 111th (arterial), Cottage Grove, Langley (local).
- South Chicago: Commercial (arterial), 91st, Baltimore (local).
- East Side / Hegewisch: Avenue O, 130th, Carondolet (local).
- Calumet Heights: 87th, Stony Island.
- Beverly / Morgan Park: Longwood Drive (arterial), 95th, Prospect (local). Olivia’s walk-up is Prospect off 95th.

Central / Loop
- The Loop: State, Clark, Dearborn, LaSalle, Wells, Wacker, Madison, Washington, Randolph. City Hall faces LaSalle. Cloud Gate plaza is pedestrian, off Michigan.
- Magnificent Mile / Gold Coast: Michigan Avenue (arterial), Oak, Rush, Walton (locals).
- River North: Ontario, Ohio, Wells, Orleans. Sarah’s apartment is Orleans off Ontario. Campaign office is Wells. Café is Ontario.
- Museum Campus: Museum Campus Drive, Roosevelt. Campus road is closed to free drive during events.
- Streeterville: Grand, Illinois, Lake Shore Drive. Navy Pier approach is Grand.
- Police station: Chicago Avenue and LaSalle, Near North. Helicopter pad: upper Wacker, east of Clark. Club complex: Hubbard and State. Recording studio: Illinois and Wells.

Near West / Utility
- West Town: Chicago Avenue, Ashland.
- Fulton Market: Fulton (collector), Randolph, Halsted, Green (local). Investor restaurant is Fulton / Green.
- Medical District: Ashland, Roosevelt, Taylor, Wood. Track is interior to the campus, reached from Taylor. Hospital canopy is on Wood. Jess’s facility doors face Taylor.
- Greektown / Little Italy: Halsted, Taylor, Polk.
- Airport-adjacent: Cicero interchange, Industrial Drive (one named collector), dock spurs OHare-Dock-01 to OHare-Dock-03.
- Olympic stadium: Roosevelt and Ashland. Concourse doors face Roosevelt.
- Roadside pull-over: shoulder of Clark north of North Avenue, tagged Clark-Shoulder-N. Not a separate street.

### 6.3 Block kit (repeats on every named street)

- Arterial block: 18 m road, 2.5 m walks, signal corners, L or bus shelter where the line runs.
- Collector block: 11 m road, storefront or three-flat faces, alley behind.
- Local block: 8 m road, porch or stoop, tree pits.
- Alley: 5 m, dumpsters, fire escape, story shortcut. Named only when a beat uses it (U-3 theater, N-7 club, WT-Access, UC-Access).
- Unique hub: one hero building plus two accent facades; the rest of the block is the side’s modular kit.
- Enterable shells only: character homes, story venues, City Hall lobby, hospital, stadium concourse, Wrigley gate. Other buildings are facades.
- Minimap at zoom 2 labels the arterial and the collector. Locals appear at zoom 3. Alleys appear only if they are a quest path.

---

## 7. Minimap icon key

- House: character home
- Star: unique landmark
- Pin: active story beat
- Rail: L station
- Bridge: movable river bridge
- Wave: lakefront access
- Cross: hospital
- Badge: civic (City Hall, mayoral office, police)
- Dream mark is withheld from the city map; it appears only on the pause journal

This hierarchy is the build order: city extents and nine sides first, then unique neighborhood polygons and story shells, then modular street kits, then interior greyboxes for enterable pins only.
