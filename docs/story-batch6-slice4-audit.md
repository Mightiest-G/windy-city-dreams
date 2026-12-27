# Story Batch 6 Slice 4 Audit — Tasks 561–580 (rc44-story561-580)

Journal, Conversation Log, phone, bonds/gifts, map, UI & accessibility
story surfaces. Suite: `scripts/story-batch6-slice4.test.mjs` (20 tests,
one per task 561–580). Zero invented canon prose; no story line was added
or changed. One real bug was found and fixed (565); every other surface
passed against current behavior, so the only other code change is the
build tag.

Gabriel approvals supersede the old holds in the task file: home wheels
added (approval 10), parents' house interior wired, 153-cover layout,
Alex R2 already uploaded/swapped, GAP 89/90 wired, gifts $25–150 variety
1 per woman per 5 days +5, thresholds TRUE ≥ +320 / Good ≥ +290 /
Bad ≤ −150, `PARKS_SAMPLE_ON=false`, `WCD-2780` held awaiting Assets Dev.

## Bug fixed

- **565 Journal after Hold On:** `journalEntries` suppressed *all* derived
  scene notes forever once `ALEXA_CHOICE_HOLD` was set, so Act X scenes
  256–293 played after the wipe never earned journal notes. Fix in
  `src/game/journal-notes.ts`: the wipe still suppresses derived notes up
  to scene 255 (the wiped journal stays wiped, pre-wipe bond history stays
  empty), while post-wipe Act X notes show newest-first alongside stored
  entries. No canon text changed; notes are the existing derived
  title/resolution format.

## Per task

- **561** Log headers: all 293 scenes header as
  `Scene N · Act A · <canon location/title>` in basement/café/city places
  (879 header checks), 0 raw node ids, 0 `undefined`; GAP 89/90 wired and
  headered; unnumbered dialogue headers are the place label only.
- **562** Log L1–L8 in one test: L1 dialogue/paused (advance, choice and
  panel changes refuse while open, close returns the exact line); L2 cap
  200 including choices, oldest dropped, order kept; L3 session-only
  (never in the save, cleared on title); L4 delta text
  `▲ +10 Riley` / `▼ −6 Riley` / `0 Riley`; L5 dialogue/pop-up only;
  L6 44pt Log button, 48pt Close; L7 speaker names, no portraits;
  L8 phone replies never append to the log.
- **563** Log after turn-away: home gates 83/93/134/166 each log exactly
  one entry with her name as speaker and the approved `turnawayText`,
  banner identical; Olivia 205 logs the approved `LOC_S205_*` line as
  Olivia; Lily 214 logs `LOC_S214_LILY_TURNAWAY_02` as Lily; silent Act
  VIII gates 192/193/195/197/201/208 add no banner and no log entry.
- **564** Journal spoiler safety: fresh save has no derived notes;
  skipped/missed/turned-away notes are titled `Scene N` only and their
  bodies carry no canon title; finished scenes earn their title; notes
  are newest-first; unreached scene titles (100/150/200/250/293 sampled)
  appear nowhere.
- **565** Journal after Hold On: bug fixed above. With 217–254 done, 255
  skipped and 256–293 done, the journal shows exactly the 38 Act X notes
  newest-first plus stored entries; pre-wipe notes and bond history stay
  wiped; immediately after the wipe the journal is empty with no error;
  Let-her-go control shows full history.
- **566** Objective agreement: journal objective, HUD `objective()` and
  map pin all name the same active scene/title in basement (78), café
  (78), crossroads (78) and Act IX entry (217) states — one resolver
  (`activeStoryScene`), no surface disagrees.
- **567** Phone threads: 7 contacts/threads, none before the basement
  computer (app match); first beats are day-gated meetings (day 1 only
  Riley/Lily/Amber ready, all 7 by day 3); every invite beat is gated on
  its previous scene resolving; unread clears on thread open and stays
  cleared after reload; phone text never enters the Conversation Log.
- **568** Phone invite labels: 39 generic stubs listed in the suite
  output — 19× "I'm in." and 20× "Not this time." across
  Lily/Amber/Anya/Jess/Sarah/Olivia invite beats. Held, unchanged.
- **569** Bonds gate history: each woman's two gates (Anya 52/208,
  Riley 65/193, Amber 83/201, Sarah 93/195, Lily 134/214, Jess 166/192,
  Olivia 197/205) appear newest-first, turned-away gates read as turned
  away, passed home/repair gates read `Finished:` with title, and the
  history is identical after save/reload normalization.
- **570** Bonds gifts: all 16 gifts listed per woman in the Bonds panel,
  prices $25–$150 (min 25, max 150), +5 affinity, money deducted, 1 per
  woman per 5 days (day 14 refused, day 15 allowed, other women not
  locked out), unmet women refused with the save unchanged.
- **571** Map pins/labels: story pin label carries canon title plus
  `(Scene N)`; basement/basement-fallback/crossroads/bronzeville/store
  places pin to the bungalow hood (`south-0`, Bronzeville) only; 9
  district labels and all 180 hood names are real neighborhood names,
  zoom-2 collector/cross streets are hood names, no `undefined` labels.
- **572** Door labels/exits: all 9 city `door-*` interact labels match
  `DOORS` exactly (shut variants labelled `<label> · shut`), and entering
  each door then exiting returns Alex to that door's own ward and
  approach (`door.x, door.z + 1.5`), entered door recorded then cleared.
- **573** Pointer in interiors: scene 78 pointer shows in the café with
  its scene label, not in the wrong interior and not in the city (minimap
  owns that); Act IX 217 pointer shows in the basement; HUD renders
  `interior-story-pointer`.
- **574** Missing node UX: unknown node shows
  "That moment isn't available yet.", logs
  `[wcd] missing dialogue node: <id>` as a diagnostic, shows no raw id,
  and changes no mode or story flag.
- **575** Panel flag safety: opening/closing Journal, Bonds, Phone and
  Map, the Conversation Log, and changing Settings never changes any
  story flag, in basement (waking), crossroads and dungeon (dream)
  states.
- **576** Keyboard/modal isolation: panel tab shortcuts (P/M/J/B/Q/E) and
  panel keys never fire while a confirm `alertdialog` is open, modifier
  chords are never panel binds, one document-wide confirm detection feeds
  both handlers, and behind the open log Enter/Space/wheel digits are
  ignored while Esc closes only the log.
- **577** Text scale/reduce motion: scales 100/115/130 and reduce-motion
  persist through save/load settings; reduce motion zeroes
  dialogue/log/panel transitions and never skips content — post-wheel
  pages rejoin to the exact text and dialogue still opens with its line
  and choices.
- **578** Touch/ARIA: shared button minimum height is 44pt; dialogue
  choices are labelled buttons with the line announced (`aria-live`,
  speaker for screen readers); Log button/dialog labelled at 44/48pt;
  post-wheel Prev/Next/Continue are buttons with the page announced;
  gift buttons carry `Give <gift> to <woman> for $<price>` labels
  (plus refusal reason); panel tabs are real tabs, 44pt.
- **579** Ending card UI: all 25 ending cards carry a title/label naming
  the woman and band where applicable, an epilogue with title and lines,
  and `Return to Title`; the card renders label + epilogue, and returning
  to title leaves the save object untouched.
- **580** This record. Surface checks above; mismatches: one (565, fixed).
  Holds/approvals as in the header: home wheels, parents' interior,
  153-cover, Alex R2 swapped, GAP 89/90 wired, gifts $25–150 1/woman/5days
  +5, thresholds unchanged, `PARKS_SAMPLE_ON=false`, `WCD-2780` held
  (url/sha256 null) awaiting Assets Dev, pending Gabriel decisions
  untouched, zero invented canon prose.

## Measured (rc44)

tsc clean; new suite 20/20; `npm test` local 848 pass / 0 skip / 0 fail script tests + 55/55 TS (clean-box derived 834 pass / 14 skip / 0 fail + 55/55: local minus the 4 GLB-present, bug466 CI-absent, server .output-absent, task 374 prose-absent, and 8 slice-2 prose/pack-absent tests); Cloudflare `dist` 8,251,920 bytes, `.output` 8,302,151 bytes, 0 GLB/audio in either, rc44 tag baked into the routes chunk; Anya BT 54 pass / 0 fail / 2 todo; Riley BT 37/37; dec19 locks 9/9; `release-check.mjs --run` exit 0 (check:auth exit 2 reported). Browser QA not run.
