# Windy City Dreams

## The finished goal

Windy City Dreams is a Chicago life-and-dating game. You are Alex, 25, in his parents' Bronzeville basement. Seven women are the routes through the city:

| Name | Sign | Life | Neighborhood |
|---|---|---|---|
| Riley | Sagittarius | YouTuber | Wrigleyville, over a sports bar |
| Lily | Cancer | Between jobs | Avondale, Drake off Belmont |
| Amber | Aries | Eco lingerie | Wicker Park loft, the Loop when she is selling |
| Anya | Aquarius | Musician | Uptown walk-up near Argyle |
| Jess | Taurus | Sprinter | Medical District track, Taylor Street |
| Sarah | Capricorn | Former officer, running | River North, then the civic complex |
| Olivia | Gemini | Her father's name, for now | Edgewater mansion, later Beverly |

The day is a calendar: morning, afternoon, evening, night. Stats are Charisma, Willpower, Perception, Dexterity, Intelligence, Physical, and Dream. Money, energy, phone threads, and affinity change what the city will open. Sleep opens a dream layer. A factory there tells a worse story about Alex. Fights are turn-based. A warm stone from the basement drawer is the dream item.

The finished campaign is long: on the order of 291 story beats, across a Chicago of about 22.5 km², each route in its own neighborhoods. The street is free to walk. Dating is the story. The dream is not a copy of the street. It is a second ruleset, fought, not just narrated.

This zip is not that game. It is Act I, a playable slice of the opening.

## What you can play now

Save is in the browser only (`localStorage`, key `wcd-save-v1`). There are no accounts and no shared database.

Places you can walk:

- Bronzeville block (parents' two-flat, neighbor, corner store)
- Basement (computer, drawer, mom, the night crack)
- Corner store
- Riley's date: abandoned theater, Uptown / Broadway
- Lily's date: laundromat, Belmont
- Amber's date: café in the Loop
- Dream crossroads, then the Dream Factory

The L map shows nine district photos. Only four can be entered: Bronzeville always, the theater after Riley texts a night, the laundromat after Lily, the café after Amber. North, West, Near West, Southwest, and Far Southeast stay locked on purpose.

Phone threads exist for all seven women. The first text is who they are at the start. The next morning they write back as the person that answer made, and the L map opens the meeting: theater, laundromat, café, Argyle, the Taylor track, Wells, or the Edgewater gate. Bonds in the notebook show Opening, Testing, Turning, Changed, or Stalled.

Night in the basement can open the crossroads. The factory fight is the Glitch Moth, then the Mirror Self. You act, then they do. A hit lands with chance HIT / (HIT + SPD). Acts are strike, focus, guard, weave, and stone.

Controls: W walks forward, A turns left, D turns right. E or Talk uses whatever is in front of you. Drag to look around. The camera does not steer the body.

Dialogue uses the 2D portraits. The 3D faces cannot blink or open the jaw. The meshes are unwelded triangle soup with no mouth or eyelid loops, so those shapes were not added, and the bodies were not retopologized.

## Characters in 3D

Idle plays when a person is still. Walk plays when Alex is moving.

| Model | About | Notes |
|---|---|---|
| Alex, Riley, Lily | ~100,000 triangles | Rebuilt from A-pose stills, remeshed, rigged, pose-checked. Not decimated. |
| Amber, Anya, Jess, Sarah, Olivia | ~8,000 triangles | Earlier rigged meshes. Still idle and walk. |
| `*_alt.glb` for all seven women | ~8,000 triangles | Whole replacement outfits, not clothing pieces. |
| Alexa, Mirror | static | Not rigged. |

Alex and Riley's 100k files also contain talk, wave, and agree. The game does not play those by itself. Lily's 100k file has idle and casual walk only.

Outfit swap is a flag on a date, not a closet:

- Theater sets Riley's alt
- Laundromat sets Lily's alt
- Café sets Amber's alt

Anya, Jess, Sarah, and Olivia have alt files. Act I never puts those four in a room, so their alts never appear.

Pose check on the new meshes (elbows, shoulders, knees, crotch) passed. Heights stay in meters: Alex 1.78, Riley 1.57, Lily 1.52, Amber 1.63 in the cast sheet (mesh pipeline used 1.65), Anya 1.68, Jess 1.73, Sarah 1.78, Olivia 1.83.

## What was not finished

- The 22.5 km² city. This is one block plus a handful of rooms, not free roam.
- The 291-beat campaign. Act I ends at the first dream fight.
- Dates, apartments, and later nights for Anya, Jess, Sarah, and Olivia.
- The five locked districts as real places.
- A wardrobe, dyes, or mix-and-match clothes. Alts are whole bodies.
- Facial animation. Portraits stay 2D.
- 100k rebuilds of Amber, Anya, Jess, Sarah, and Olivia. The Meshy balance ran out after Alex, Riley, and Lily (about 50 credits per textured 100k body, rig, and clips; 4 credits left).
- Extra clips on Lily's 100k mesh (talk, wave, agree).
- Playing talk, wave, or agree during conversation.
- Rigging Alexa or the mirror.
- Cloud save, accounts, or multiplayer.
- A daily Physical training loop and the rest of the calendar sim beyond the slots Act I already spends.

## What is in this zip

- `src/game/` is the game: content, combat, movement, 3D world, phone, map, save.
- `src/routes/`, `src/styles.css`, `src/router.tsx` are the page that hosts it.
- `src/lib/`, `scripts/`, `server/`, `migrations/`, `public/__grok/` are the shared app shell (preview, PWA, auth wiring that this game does not turn on).
- `public/models/` is every GLB plus `ready.json`.
- `public/art/` is portraits, avatars, district photos, and character sheets.
- `public/og.jpg`, `public/x-banner.jpg`, `public/favicon.svg`, `src/lib/og/site.json` are the share card. Do not overwrite them if you regenerate branding.
- `screenshots/` are captures from Act I.
- `reference-art/a-pose/` and `reference-art/previews/` are the stills used for the 100k pass and renders of the new Alex, Riley, and Lily. The game does not load these.
- `node_modules` is not included.

## Run it

```bash
npm install
npm run dev
```

The dev server listens on port 8080. `npm run typecheck` and `npm run build` are the checks. Auth and the database stay off for this game. Do not turn them on unless you mean to add accounts.
