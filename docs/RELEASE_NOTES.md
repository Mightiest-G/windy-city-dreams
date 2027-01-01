# Windy City Dreams — Release Notes

Current build tag: `rc71-playtest26`. Full per-batch history,
measured counts, and caveats live in `docs/batch2-release-notes.md`;
this file is the headline summary.

## rc71-playtest26 (playtest-26 seq / dialogue / SFX, six-games loop round 26)

- Sequence: the combat log showed every paced enemy-phase line at
  once while the summary revealed them one by one — pacing and
  its held-blind hold defeated. Log now slices to the shown count
  while pacing, full once done/instant. Held Enter no longer
  skips phase after phase; phase skip keys hold while hidden or
  context-lost.
- Dialogue: held-key auto-repeat committed unseen — a held digit
  focused then committed a tone, held Enter/digit armed then
  confirmed Leave (confirmLeave defeated by one hold), held
  arrows paged post-wheel text, held Enter/Space clicked through
  Continue/choices/Skip. Repeat keydowns never commit; arrow
  focus travel may still repeat on the wheel/popup.
- SFX: one-shots kept playing into a hidden tab and city-event
  SFX kept starting blind during context loss. One-shots pause
  on hide/context-loss, slice timers drop, stale hits never
  resume out of sequence, and playSfx refuses while lost.
- Holds unchanged: Bronzeville guarded, WCD-2780 held, parks
  off, date outfits off, bungalow-vs-greystone still Gabriel's
  call, Tripo-29 assets not swapped live. Rendered WebGL/CI
  verdict still unconfirmed — not claimed.
- Suite scripts/playtest26-fixes.test.mjs.

## rc70-playtest25 (playtest-25 hidden cue / phase / reasons, six-games loop round 25)

- Hidden-tab cues held: enemy-phase line pacing, arrival-banner
  countdown (remainder kept, not just expiry-instant check),
  gamepad nav and the prompt/collector interval all hold while
  the tab is hidden, like context loss already did. Toast
  countdown also holds while toasts are switched off instead of
  expiring unseen.
- Announcers re-speak on return: toast, arrival banner, dialogue
  line and post-wheel page remount their live region when the
  tab/context returns, so a cue landing hidden/inert is spoken
  then instead of never.
- Phase-truthful wording: dream confirm bar says actions are
  held during the enemy phase instead of "Pick an action";
  context banner no longer promises a last save exists; load
  stall note names the context hold and banner exits.
- Spoken disabled reasons: Continue (no save), Say it (pick a
  tone), Prev (first page), travel (fare vs money), stat Plus
  (no points), Focus/Weave/Stone (DE/stones), hall Closed,
  dream menu/weave/item/Pack/Chart/Equip (enemy phase), Load
  (empty/damaged slot).
- Holds unchanged: Bronzeville guarded, WCD-2780 held, parks
  off, date outfits off, bungalow-vs-greystone still Gabriel's
  call, Tripo-29 assets not swapped live. Rendered WebGL/CI
  verdict still unconfirmed — not claimed.
- Suite scripts/playtest25-fixes.test.mjs.

## rc69-playtest24 (playtest-24 polish + notes, six-games loop round 24)

- F5 / Ctrl+R / Cmd+R (incl. Shift hard-reload) are no longer
  swallowed by the context-loss key gate — browser reload is the
  player's own exit while graphics are lost.
- Context banner wording shortened and height-capped/scrollable
  (crowding on short screens); save-untouched + last-save truth
  kept.
- Focus fallback: panel-close and context-restore check the
  previous control is still live/visible (not inert, disabled,
  aria-hidden or visibility:hidden) and otherwise land on the
  first live visible control instead of <body> or an invisible
  stacked slot button.
- Load-stall wording/timing: error stall now says nothing new
  arrived for 8 seconds (25s without errors, unchanged), Retry's
  last-save warning is visible text not only aria, and the stall
  clock restarts when a hidden tab becomes visible again.
- Arrival banner expiry also holds behind the Conversation Log;
  banner is a named dismiss control, height-capped/scrollable.
  Toast expiry holds in a hidden tab and re-arms on return.
- Records synced: Grok bots update was sent Dec 31 to Game
  Master / Bug Triage / Story Editor / Assets Dev (not "not
  sent", not rc65); Assets Dev exported the WCD-2780 +
  Bronzeville zip — holds stand, nothing swapped live.
- Holds unchanged: Bronzeville guarded (GLBs missing from R2,
  truthful staging copy), WCD-2780 held, parks off, date outfits
  off, bungalow-vs-greystone still Gabriel's call, approvals
  locked, Tripo-29 assets not swapped live. Rendered WebGL/CI
  verdict still unconfirmed — not claimed.
- Suite scripts/playtest24-fixes.test.mjs.

## rc68-playtest23 (playtest-23 focus/stall/notes)

Generation-guarded stall timers, arrival banner + load-stall
clock held while context lost/hidden/behind panels,
journal/settings aria-pressed + named toggles, text-mode Export
spoken note. Holds/bungalow unchanged.
Suite scripts/playtest23-fixes.test.mjs.

## rc65-playtest18 (playtest-18 load/tag/dialogue-evidence)

Load errors were cumulative for the whole session: one failed
GLB made every later city load instantly show "Part of the city
failed to load" with Retry, even while pieces were still
arriving. Errors/progress now reset at a fresh load batch and
an error only counts as stalled after 8s with no progress
(25s without errors, unchanged). Rendered pass now searches
for the dialogue context prompt at spawn and after short walks
in four directions instead of one blind walk (dialogue was
UNVERIFIED when the prompt was out of reach). Tag bumped from
rc64-playtest16 (playtest-17 kept it, so live builds were
indistinguishable). Approvals/Bronzeville guard/WCD-2780/parks
unchanged; bungalow-vs-greystone still Gabriel's call, untouched.
Suite scripts/playtest18-fixes.test.mjs.

## rc64-playtest16 (playtest-16 outfit evidence)

Rendered outfit evidence. Date outfits (*_alt.glb) are still
pre-canon and DATE_ALT stays disabled, so the canon base model
must show in a date scene. The rendered pass now seeds the
existing save into the theater with outfit_riley set, reloads,
Continues, and screenshots it (12-outfit-theater.png,
note-level so save-shape drift cannot fail the verdict), and
hard-checks that no *_alt.glb is ever requested. Approvals/
Bronzeville guard/WCD-2780/parks unchanged; bungalow-vs-
greystone still Gabriel's call, untouched.
Suite scripts/playtest16-fixes.test.mjs. Playtest-17 audit of
that CI run (rendered job failed: panel phone 301 -> 301 chars,
dialogue UNVERIFIED, outfit/video lines never surfaced): the
rendered script pressed Escape before the first panel, but Esc
in play opens Pause and panel binds need play mode, so the phone
panel could never open when dialogue had not; per-line CI
annotations hit GitHub's per-step cap (~10) hiding later
evidence; the outfit screenshot was note-level even if it showed
the title. Fixed in scripts/rendered-pass.mjs only (Escape only
with a scope open + panel-scope assertion with key retry, one
summary annotation with all lines + frame/video hashes, outfit
theater reach + GLB-after-reload hard check, video context
closed on failure too). Tag stays rc64-playtest16; holds and
bungalow/greystone untouched. Suite
scripts/playtest17-fixes.test.mjs.

Previous rc63-playtest15 (playtest-15 fix-all):

Shell JS failure hardening. If the entry JS chunk failed (stale
cached HTML after a deploy, dropped connection), the SSR title
card sat forever with no message and no exit; a failed GameApp
chunk threw to the router's generic error page; and React.lazy
caches rejected imports, so the in-game boundary's Retry
re-threw the same chunk failure instantly. Now: an inline
watchdog in __root.tsx (no app chunk needed) reveals a truthful
fallback after 15s unless GameApp marked itself booted (saves
untouched, Reload, text/screen-reader mode link); the GameApp
chunk gets a boundary whose Retry builds a fresh lazy import,
same for the 3D canvas chunk; the router error page gains
Reload/text-mode exits. Rendered pass blocks app JS chunks and
asserts the fallback shows (11-shell-fallback.png), asserts the
booted flag on the healthy flow, and keeps the round-14
canvas/dialogue/panels/Bronzeville/context-loss evidence.
Approvals/Bronzeville guard/WCD-2780/parks unchanged;
bungalow-vs-greystone still Gabriel's call, untouched.
Suite scripts/playtest15-fixes.test.mjs.

Previous rc62-playtest14 (playtest-14 fix-all):

Playtest-14 fix-all: rendered evidence honesty + SW comment
accuracy. The playtest-13 CI rendered job PASSED on the live
rc61 commit (SwiftShader ANGLE; title, spawn, canvas,
context-loss banner + restore, network/console clean — read
from public check-run annotations), but its note-level lines
(FPS, dialogue UNVERIFIED, panel walk, Bronzeville staging,
request counts) never became annotations, so a green run
looked like it had verified dialogue/panels/Bronzeville when
it had only noted them; and the dialogue check asserted true
unconditionally after clicking the prompt. Now note() annotates
like check(), the dialogue check waits for the real dialogue
card ([data-pad-scope="dialogue"]), the canvas check asserts
non-zero size + context not lost, and each panel key reports
page-text change. SW header corrected: activate deletes ONLY
wcd-* caches (foreign origin caches survive), playtest-11/12
behavior documented in the header (was stale at playtest-10/9).
Context-loss guard kept as-is. Date outfits: *_alt.glb canon
rebuild still pending (DATE_ALT disabled, outfit_* flags kept,
canon base model shows everywhere) — asset work, no code fix
without generation credits. Local VM rendered run still
blocked at the Hatch WebGL domain policy (exit 2/13); CI
rendered job is the rendered evidence. Approvals/Bronzeville
guard/WCD-2780/parks unchanged; bungalow-vs-greystone still
Gabriel's call. Suite scripts/playtest14-fixes.test.mjs.

Previous rc61-playtest13 (playtest-13 fix-all):

Playtest-13 fix-all: rendered verification hardening. The
playtest-12 CI rendered job failed with no externally readable
log; scripts/rendered-pass.mjs now probes GL flag sets
(SwiftShader ANGLE / unsafe-SwiftShader / Mesa llvmpipe /
browser default), drops the removed --use-gl flag, adds
--disable-dev-shm-usage, runs DSF 1, waits on conditions
instead of fixed sleeps, catches step failures with a failure
screenshot + diagnostics + result.json, and forces a WebGL
context loss/restore plus a Bronzeville staging screenshot.
CI re-emits result lines as annotations (job logs/artifacts
need auth; annotations are public-API readable). Round-12
context-loss guard, lazy GameApp, and SW wcd-* cache scope
regression-tested (scripts/playtest13-fixes.test.mjs). Local
VM rendered run still blocked exactly at the Hatch WebGL
domain policy (exit 13); Playwright browser download 403 via
the egress proxy. Approvals/Bronzeville guard/WCD-2780/parks
unchanged; bungalow-vs-greystone still Gabriel's call.

Previous rc60-playtest12 (playtest-12 fix-all): WebGL context-loss recovery (canvas guard
preventDefault + restore attempt, banner with Reload / text-mode
exits, save untouched — was a frozen black canvas); SW activate
deletes only wcd-* caches (origin safety: foreign caches on the
same origin survive deploys); GameApp lazy-loaded after the title
shell paints (the ~1.2MB routes chunk no longer blocks first
paint; 3D canvas chunk was already lazy); latin Fraunces/Outfit
preloaded (latin-ext on demand via unicode-range); R2 game assets
(models/audio/art/fonts) get explicit Cache-Control
max-age=86400 + stale-while-revalidate=604800 via
scripts/r2-cache-headers.py (was none/heuristic; not immutable —
assets are replaced in place); CI gains a rendered job
(Playwright SwiftShader phone pass + screenshots artifact) since
the Muse VM Chromium cannot start standalone. Approvals 1-13+15
unchanged, Bronzeville intact, WCD-2780 held, PARKS_SAMPLE_ON=
false, bungalow-vs-greystone still Gabriel's call.
Suite scripts/playtest12-fixes.test.mjs.

## rc59-playtest11 (playtest-11 fix-all)

Playtest-11 fix-all: text-mode banner sits in flow above the overlay
(was an absolute z-30 strip over the HUD top cards and title), the
overlay gets the space below it, and the move/look joysticks no
longer render without a 3D view (they crowded the HUD/action row
and moved nothing). SW: small R2 art/json now has a 2MB decoded
per-file store cap (oversize is served, never stored — it used to
enter the runtime cache and evict models/audio), and
stale-while-revalidate is throttled to one revalidation per 6h per
entry via a cached-at stamp (was a full re-download on every hit);
hashed bundles and the install shell stay cap-exempt. Legacy
mirror (wcd-save-v1) is stamped savedAt whenever the save itself
changes, and Continue loads the newest DATED save: progress past
the last checkpoint resumes from the mirror instead of rewinding
to a slot, an unstamped pre-stamp mirror never outranks a dated
slot, and a stamped legacy import keeps its real date. Title
Continue summary names what will actually load. Approvals 1-13+15
unchanged, WCD-2780 held, PARKS_SAMPLE_ON=false.
Suite scripts/playtest11-fixes.test.mjs.

## rc58-playtest10 (playtest-10 fix-all)

Playtest-10 fix-all: camera clamp now covers EVERY indoor scene plus
the train (parents/argyle/track/wells/edgewater/train were missing
from CLAMPED_ROOMS, so the walk orbit used the raw boom through
walls); the room camera marches out from Alex so it stops before
interior furniture, swings a full circle when cornered, and the
MIN_BOOM push-out can no longer leave the camera outside the room —
orbit/pitch/talk sweep over all 11 rooms asserts in-bounds, out of
colliders, boom >= MIN_BOOM. Legacy single-save files (raw zustand
blob, {save}, bare Save) import as the autosave, and importing an
autosave over a legacy-only Continue save keeps that save on the
previous-autosave chain (panel copy now says backups / previous
autosaves). Text-mode banner is truthful about why 3D is off
(?text=1 chosen / ?webgl=0 forced / WebGL really unavailable). SW:
LRU stamps throttled to one write a minute per URL and runtime
put+stamp+trim run as one serialized job (a trim could evict a file
whose stamp was still queued; every hit rewrote the stamp map);
navigate 500/offline fallback reads only this build's shell cache
and the OK shell overwrite is waitUntil'd so it lands. Lint config
committed (npm run lint previously died: no eslint.config file);
the conditional-hooks bugs it found in MapPanel/ResultsPanel are
fixed, dead imports/vars removed. Approvals 1-13+15 unchanged,
WCD-2780 held, PARKS_SAMPLE_ON=false.
Suite scripts/playtest10-fixes.test.mjs.

## rc57-playtest9 (playtest-9 fix-all)

Playtest-9 fix-all: SW Range requests (audio seeking) answered with a
real 206 slice of the cached full file or passed to the network; 206
partials never cached, only status-200 responses stored. SW status
reporting race fixed: status requests wait for install to settle,
restart answers are probed from the shell cache instead of guessed
clean, and the page asks the newest (installing/waiting) worker first
and re-asks on controllerchange. Title card capped to leave room for
the note + build tag and the offline note is one short line (full
missing list in aria-label/title), so small screens no longer
overflow. Audio tests run on deterministic fake timers instead of
wall-clock waits/polling. Stale notes corrected: this file's rc56
heading previously carried the playtest-7 text (now under rc55) and
the SW header said oldest-first eviction (it is LRU since playtest-8).
Approvals 1-13+15 unchanged, WCD-2780 held, PARKS_SAMPLE_ON=false.
Suite scripts/playtest9-fixes.test.mjs.

## rc56-playtest8 (playtest-8 fix-all)

Playtest-8 fix-all: SW shell trim protects "/" and the install files
(they were evicted first); runtime eviction is least-recently-used,
not oldest-inserted; a clean install broadcasts an empty failure list
so the title note clears and stale-build status is ignored; import
undo copies survive the file's own backup chain; quota pruning never
deletes the newest undo copy; media is stored in the background with
a decoded-byte size gate; title/loading note and build tag sit in
flow instead of overlapping the card. Approvals 1-13+15 unchanged,
WCD-2780 held, PARKS_SAMPLE_ON=false.
Suite scripts/playtest8-fixes.test.mjs.

## rc55-playtest7 (playtest-7 fix-all)

Playtest-7 fix-all: SW fetch no longer creates an unconditional refresh
fetch before the cache-hit check (every repeat visit re-downloaded each
R2 GLB/MP3 and discarded it — now a cache-first hit fetches nothing);
runtime media cache has a stable name that survives deploys (activate
migrates pre-playtest-7 per-build runtime caches into it) and is capped
by total bytes (48MB) as well as count; install failures persist in a
meta cache across worker restarts and surface as a title-screen note,
not only the console; only OK "/" navigations are kept as the offline
shell and a non-OK answer falls back to the cached shell; manifest
description no longer overclaims offline places. Saves: rotation/write
prune oldest chain copies under quota so the player's real save lands;
import is atomic (snapshot + rollback, lands whole or changes nothing)
and its UI claim no longer promises backup retention the file may
replace; save/load panel scrolls itself (88dvh) and scrolls its confirm
into view. Approvals 1-13+15 unchanged, WCD-2780 held,
PARKS_SAMPLE_ON=false. Suite scripts/playtest7-fixes.test.mjs.

## rc54-playtest6 (playtest-6 fix-all)

Playtest-6 fix-all: undo backups separated from autosave rotation (manual
overwrites rotate Backup 1-3; autosaves rotate Autosave 1-3, so 3 sleeps no
longer flush manual undo copies); backup2/backup3 and auto2/auto3 guards in
save-to-slot/new-game/load banner; service worker install per-file with
failure reporting (was all-or-nothing cache.addAll, silent), R2 .glb/.mp3
cache-first without full-file revalidation downloads + 6MB store cap, small
R2 art/json still stale-while-revalidate; stale camera comments corrected.
Approvals 1-13+15 unchanged, WCD-2780 held, PARKS_SAMPLE_ON=false.
Suite scripts/playtest6-fixes.test.mjs.

## rc53-playtest5 (playtest-5 fix-all)

Playtest-5 fix-all: outdoor-talk camera wall-clamp + orbit/pitch/talk sweep (rendered pass re-attempted — Hatch WebGL domain policy blocks standalone Chromium on every flag combo incl. Xvfb, Playwright stock Chromium download blocked, apt chromium/firefox are snap stubs; rendered verdict still needs Gabriel's phone/browser or CI); build-versioned service worker (per-deploy cache names, stale-while-revalidate R2 so replaced assets heal, 120/90 eviction caps, truthful repeat-visit-only offline); saves: 3-deep rotating backups, legacy-only (wcd-save-v1) export fixed, deep save validation, parents scene no longer reads damaged; pedestrians stream in staggered per-ped with grow-in instead of crowd pop-in; ?text=1 text/screen-reader mode + no-JS fallback; CSP frame-ancestors scoped to self/Grok preview/localhost, style unsafe-inline reduced to style-src-attr, script unsafe-inline remains only for TanStack hydration; fonts same-origin /fonts (fetched from R2 at build), maskable icon with safe-zone artwork; Bronzeville copy truthful (compressed/fictionalized, library set in staging, not in build). Bungalow-vs-greystone parents' house: still Gabriel's call, not decided. Approvals 1-13+15 unchanged (transport bus<train<Uber, gifts $25-150 1/woman/5days +5, thresholds TRUE>=+320 Good>=+290 Bad<=-150, Dreamstone/grid/home-gate/interiors), WCD-2780 held, PARKS_SAMPLE_ON=false. Suite scripts/playtest5-fixes.test.mjs (9 tests).

## rc52-playtest4 (playtest-4 fix-all)

Gabriel "Fix all errors" incl. WCD. Rendered WebGL pass attempted with
SwiftShader flags: standalone Chromium on the Muse VM is blocked by the Hatch
WebGL domain policy (exit 13) — scripts/rendered-pass.mjs now runs the full
390x844 walk/screenshots/FPS/console pass wherever Chromium launches, and a
camera occlusion sweep (Bronzeville + city, >700 poses) code-verifies the boom
never ends inside a collider. Mobile: first-paint JS 2.65MB -> 1.62MB
(three/world lazy chunk deferred past title, overlay drei-free), pedestrian
models (~14MB) warm only once Alex is in the city, data-saver/2G skips
warming; service-worker offline shell (network-first navigation, cached
assets/R2 with cap). Saves: export/import JSON file + rotating backup slot
(last overwritten save, loadable). Whole-UI error boundary: Retry / Reload /
Export saves; WebGL-less text/screen-reader mode with banner + export
(?webgl=0 forces it). Bronzeville library GLBs (4) are not on R2: guarded, no
request fires, staging note shown; production route stays 404. Placeholders
resolved: real credits roll, 8 invite labels written from scene-title facts,
shipped sky renamed, F5 ruled design, dark/defeat rules decided in comments
(no balance change). PNG icons 192/512 + apple-touch-icon; Fraunces/Outfit
self-hosted woff2 (Google Fonts dependency removed); CSP + security headers
via public/_headers and SSR middleware (no frame-ancestors, embeds keep
working). Approvals 1-13+15 constants unchanged; WCD-2780 held,
PARKS_SAMPLE_ON=false. Bungalow-vs-greystone parents' house: left as-is,
Gabriel's call.

## rc51-sigma-gap25 (SIGMA reachable + GAP-25 split)

SIGMA reachable: district job/gig pay scales with lifetime shifts worked — work level 1-7 (+1 per 30 shifts, cap x7 at 180 shifts), pay = base x level; shift count read from existing `job_<district>_<day>` flags so old saves count retroactively, no schema change. Mechanics only, no new prose; Shift card shows scaled pay + work level line. Clerk $48 shift, district quest $20, energy/slot windows unchanged; jobs give no affinity; SIGMA rule unchanged (money >= $300,000 and max affinity < 250). Sim with real functions (openJobs slot windows, jobEffects, applyEffects, waitHour, sleep; greedy highest-pay-first): dedicated grind (6 shifts/day cap) reaches $300k on day 277, year-end $401,842, level 7, max affinity 0, sigmaQualifies true; casual 3 shifts/day year-end $187,642, no SIGMA. `unreachable()` no longer lists SIGMA.

GAP-25 split: all 25 former GAP scenes (102, 104, 106, 107, 108, 109, 111, 112, 117, 118, 119, 127, 151, 154, 161, 163, 164, 171, 172, 179, 183, 186, 188, 190, 209) split from their 17 collapsed chains into own nodes at Gabriel item-5 approved approximate splits. Chain line sequences partitioned verbatim (disjoint prose ranges keep own lines; shared ranges equal row-count boundaries; 101/102, 103/104 at pre-existing source-line thresholds): 89 scenes -> 114 scenes, 1142 lines before and after, 0 mismatches, no duplication/loss, play order unchanged. Places/titles/journal/bonds inherited from chain focus; gates: 173 after 172, 191 after 190, Anya 208 turn-away still skips 209-211. Legacy saves migrate in normalizeSave (completion stamp / last-scene / later-scene stamps covered scenes done+legacy_skip; pre-321 head-only partial replays split scenes; sparse far-past saves wake no split trigger). Reachability: 290 wired / 0 GAP-covered / 3 documented unwired (24/35/37) / 0 unreachable of 293.

Holds unchanged: WCD-2780 held unplaced, PARKS_SAMPLE_ON=false, gifts $25-150 variety 1/woman/5days +5, thresholds TRUE>=+320 Good>=+290 Bad<=-150. Suite scripts/sigma-gap25.test.mjs (9 tests); npm test 914 script + 55 TS pass / 0 fail; tsc clean.

## rc50-assets81-100 (Assets Batch 1 slice 5, tasks 81-100)

Meshopt+WebP instead of KTX2 (no KTX2Loader in the game). Parks WCD-2928..2940 + house basement/kitchen + peds riley/lily optimized and re-uploaded to R2: 17 files 13,093,272 -> 4,796,880 bytes (8,296,392 saved). Validator clean; HEAD 200 + CORS *. Decal PNG kept original. LOD material sharing (task 95); Bundle 2 dry-run only (98-99); full audit 369 keys HEAD 200 CORS * (100). WCD-2780 absolutely held (R2 404); PARKS_SAMPLE_ON=false. Audit: docs/assets-batch1-slice5.md; suite scripts/assets-batch1-slice5.test.mjs.

## rc49-assets61-80 (Assets Batch 1 slice 4, tasks 61-80)

Meshopt+WebP q80 instead of KTX2 (no KTX2Loader in the game). Storefronts WCD-2788..2795 + parks WCD-2916..2927 optimized and re-uploaded to R2: 20 files 4,661,292 -> 2,591,892 bytes (2,069,400 saved). Validator clean; nodes/meshes/verts/tris/textures preserved; HEAD 200 + CORS * + download MD5 verified on all 20 keys. WCD-2780 absolutely held (slot url/sha256 null, R2 404); PARKS_SAMPLE_ON=false. Audit: docs/assets-batch1-slice4.md; suite scripts/assets-batch1-slice4.test.mjs.

## rc48-assets41-60 (Assets Batch 1 slice 3, tasks 41-60)

Meshopt+WebP q80 instead of KTX2 (no KTX2Loader in the game). Storefronts WCD-2767..2787 skipping held 2780 optimized and re-uploaded to R2: 20 files 7,004,904 -> 4,094,080 bytes (2,910,824 saved). Validator clean; nodes/meshes/verts/tris/textures preserved; HEAD 200 + CORS * + download MD5 verified on all 20 keys. WCD-2780 absolutely held (slot url/sha256 null, R2 404); PARKS_SAMPLE_ON=false. Audit: docs/assets-batch1-slice3.md; suite scripts/assets-batch1-slice3.test.mjs.

## rc47-assets21-40 (Assets Batch 1 slice 2, tasks 21-40)

Meshopt+WebP q80 instead of KTX2 (no KTX2Loader in the game). Diner WCD-1977..1985 + storefronts WCD-2756..2766 optimized and re-uploaded to R2: 20 files 5,316,452 -> 2,812,864 bytes (2,503,588 saved). Validator clean; nodes/meshes/verts/tris/textures preserved, bounds drift <=0.000362m; HEAD 200 + CORS * + download MD5 verified on all 20 keys. WCD-2780 absolutely held (slot url/sha256 null, R2 404); PARKS_SAMPLE_ON=false. Audit: docs/assets-batch1-slice2.md; suite scripts/assets-batch1-slice2.test.mjs.

## rc46-assets1-20 (Assets Batch 1 slice 1, tasks 1-20)

Meshopt+WebP instead of KTX2 (no KTX2Loader in the game; drei useGLTF enables Meshopt by default; Alex precedent, no simplification). peds/alex, anya/jess/lily/olivia/riley/amber/alex_late/sarah with byte-identical chars mirrors, and diner WCD-1967..1976 optimized and re-uploaded to R2: 19 primary files 109,435,496 -> 16,055,496 bytes (93,380,000 saved; 169,051,620 counting mirrors). Validator clean; nodes/meshes/verts/tris/skins/joints/clips preserved; HEAD 200 + CORS * + download MD5 verified on all 29 keys. Task 10 Alex pair already optimized — parity verified, not re-uploaded. WCD-2780 absolutely held (slot url/sha256 null, R2 404); PARKS_SAMPLE_ON=false. Audit: docs/assets-batch1-slice1.md; suite scripts/assets-batch1-slice1.test.mjs (7 tests).

## rc45-story581-600 (Story Batch 6 slice 5, tasks 581-600)

Story Batch 6 slice 5 tasks 581-600: legacy save matrices, bundle hygiene, canon guards, doc sync, gold-master gate; audit in docs/story-batch6-slice5-audit.md, suite scripts/story-batch6-slice5.test.mjs (20 tests, one per task). No real bug found, no story line changed (nine wired gen files + prose SHA-256 hash-pinned, 589/590). Legacy fixtures pre-ed5cd7d/pre-4abe2a1/rc24/pre-Act-VIII/pre-gate load with flags kept, turn-aways permanent, no soft-lock, reload-stable; affinity migrates v1->v2 once, v2 clamp-only; Act I v4.2b marker-only, lockout replies live, riley_cold stays; pre-502/503 turn-away saves load unchanged, silent Act VIII gates stay silent, 205/214 approved lines only; slots 1-3 isolated (flags/affinity/giftLastDay/phone), corrupt slots damaged without wiping good slots; late-game save under 256 KB reloads scene/flags/affinity/gear/bag/tally/giftLastDay; bundle hygiene source-level (single R2 base, publish trim, 10 MB gate, built outputs checked when present); ADAPTED allowlist exact (205 trio + 214_02 displayed, other Act VIII data-only); manifest Wired column matches GROK_SCENES (139 rows, 89/90 wired, 25 GAP); review queue 506/516/539 + GAP index exact; pending decisions truthful (approvals decided, stale holds removed, open items still open); PARKS_SAMPLE_ON=false, WCD-2780 held awaiting Assets Dev (Dec 31), Alex R2 uploaded, transport bus<train<Uber + Olivia/Amber/Sarah bump live; gifts $25-150 variety 1/woman/5days; TRUE>=+320 Good>=+290 Bad<=-150; zero invented canon prose. Measured rc45: tsc clean; new suite 20/20; npm test local 868 pass / 0 skip / 0 fail script tests + 55/55 TS (clean-box derived 853 pass / 15 skip / 0 fail + 55/55); Cloudflare dist 8,251,920 bytes, .output 8,302,151 bytes, 0 GLB/audio in either, rc45 tag baked in; Anya BT 54 pass / 0 fail / 2 todo; Riley BT 37/37; dec19 locks 9/9; release-check --run exit 0 (check:auth exit 2 reported). Browser QA not run.

## rc44-story561-580 (Story Batch 6 slice 4, tasks 561-580)

Story Batch 6 slice 4 tasks 561-580: journal, Conversation Log, phone, bonds/gifts, map, UI & accessibility story surfaces; audit in docs/story-batch6-slice4-audit.md, suite scripts/story-batch6-slice4.test.mjs (20 tests, one per task). One real bug fixed (565): Hold On journal wipe suppressed all derived notes forever, so Act X 256-293 notes never showed; wipe now suppresses up to scene 255 only, post-wipe Act X notes show newest-first. Log headers exact for all 293 scenes (GAP 89/90 wired); L1-L8 in one test (pause, 200 cap incl choices, session-only, delta text, dialogue-only, 44pt, names no portraits, phone excluded); turn-away log approved lines with her name (home gates, Olivia 205, Lily 214), silent Act VIII gates add nothing; journal spoiler-safe (unreached absent, skipped/missed/turned-away Scene N only, newest first); journal/HUD/map objective agree in basement/café/crossroads/Act IX; phone 7 contacts after computer, beats day/chain-gated, unread clears on read, log excluded; generic phone invite stubs 19+20 listed and held; bonds gate history newest-first passed vs turned away incl Act VIII repair, reload-stable; gifts 16 listed $25-$150 +5 1/woman/5days, unmet refused; map pins canon title + scene number, basement fallbacks to bungalow only, 180 real hood names; 9 door labels match DOORS and exits return to own approach; interior/basement story pointer; missing node generic banner + diagnostic, no raw id; panels/log/settings never change story flags waking or dream; panel shortcuts blocked by confirm dialog incl dialogue; text scale/reduce motion persist and never skip dialogue/choices/post-wheel; touch/ARIA labels + 44pt on choices/Log/Prev-Next/gifts/tabs; 25 ending cards title/band/woman/epilogue, return to title leaves save untouched. Approvals supersede old holds: home wheels, parents' interior wired, 153-cover, Alex R2 swapped, GAP 89/90 wired; holds: gifts $25-150 variety 1/woman/5days +5; TRUE>=+320 Good>=+290 Bad<=-150; PARKS_SAMPLE_ON=false; WCD-2780 held awaiting Assets Dev; zero invented canon prose. Measured rc44: tsc clean; new suite 20/20; npm test local 848 pass / 0 skip / 0 fail script tests + 55/55 TS (clean-box derived 834 pass / 14 skip / 0 fail + 55/55: local minus the 4 GLB-present, bug466 CI-absent, server .output-absent, task 374 prose-absent, and 8 slice-2 prose/pack-absent tests); Cloudflare dist 8,251,920 bytes, .output 8,302,151 bytes, 0 GLB/audio in either, rc44 tag baked in; Anya BT 54 pass / 0 fail / 2 todo; Riley BT 37/37; dec19 locks 9/9; release-check --run exit 0 (check:auth exit 2 reported). Browser QA not run.

## rc43-story541-560 (Story Batch 6 slice 3, tasks 541-560)

Route graph, reachability, soft-locks, turn-away & sleep-expiry and
endings; full per-task record in `docs/story-batch6-slice3-audit.md`,
suite `scripts/story-batch6-slice3.test.mjs` (20 tests, one per task).
No real bug was found and no story line was added or changed (zero
invented canon prose); the only code change is the build tag. Graph:
308 wired scene entries, 2,428 reachable nodes of 2,454, 0 broken
next/choice targets; 26 orphan nodes all documented (16 ambient, 7
`*_later`, 3 stripped padding), stripped Riley beats absent.
Reachability over all 293 rows: 265 wired, 25 GAP covered by collapsed
chains, 3 documented unwired (24/35/37), 0 unreachable, 290 reachable,
7 home gates. Active scene is unique with its trigger live in exactly
one place at act boundaries 78/101/120/165/173/191/217/256. Played
runs through `openTalk`: all-turn-away (Anya 52, Riley 65, home gates
83/93/134/166, Act VIII 192-214) plays 94 of 114 wired Acts III-VIII
scenes, skips exactly the 20 documented pass-only follow-ons, and
reaches Act IX entry and an ending with no soft-lock; all-pass plays
114/114 including every gate follow-up with no skip or turn-away flag;
each woman turned away alone leaves the other six women's gates,
scenes and flags unaffected. Act VIII cascade matrix exact (192 skips
none -> 193; 193/195/197/201/205/208/214 skip their documented sets ->
195/197/200/205/207/212/217). Home gates stay closed after reload,
later scenes and raised affinity; pre-gate old saves are not
grandfathered. Riley pre-65 optional scenes expire on sleep at
authored finish-by + 21 grace; mandatory Anya 4 and Riley 31/32/33
never expire. Sleep, burnout and zero energy at act boundaries clear
no story flag and advance no scene. Scene 66 (`lily_bench`) does not
open through Act II or `*_home_done` shortcuts. Act IX/X resume opens
only the first unfinished scene (217-293 swept), Hold On skips 255 and
resumes its passage, legacy started Act IX saves resume while
unstarted ones wait for Act VIII. Scene 286 softened line only when
both Olivia 197 and 205 turned away. Ending thresholds exact at
one-below/exact/one-above (TRUE all >= +320, Good >= +290, Bad
<= -150; SIGMA/LONER/LOSER unchanged); equal-affinity ties pick the
first-met woman deterministically across reloads. Alexa matrix played
both branches: Let her go plays 255 and keeps the journal; Hold On
skips 255, plays the passage, toll once (340 -> 289), journal wiped.
`playEnding` before the finale marks nothing seen, the gallery lists
only reached endings, Continue after an ending does not replay the
finale, and all 25 ending cards show their exact epilogue with no GAP
notice. All-pass and all-turn-away simulations are deterministic
across two runs each. Holds unchanged: gifts $25-$150 variety, 1 per
woman per 5 days, +5; TRUE >= +320, Good >= +290, Bad <= -150;
PARKS_SAMPLE_ON=false; WCD-2780 held unplaced; pending Gabriel
decisions untouched; approvals 8-13 as implemented; Alex R2 already
swapped; approval 14B untouched. Measured rc43: tsc clean; new suite 20/20; npm test local 828 pass / 0 skip / 0 fail script tests + 55/55 TS (clean-box derived 814 pass / 14 skip / 0 fail + 55/55: local minus the 4 GLB-present, bug466 CI-absent, server .output-absent, task 374 prose-absent, and 8 slice-2 prose/pack-absent tests); Cloudflare dist 8,251,692 bytes, .output 8,301,923 bytes, 0 GLB/audio in either, rc43 tag baked in; Anya BT 54 pass / 0 fail / 2 todo; Riley BT 37/37; dec19 locks 9/9; release-check --run exit 0 (check:auth exit 2 reported). Browser QA not run; live site verification follows the push.

## rc42-story521-540 (Story Batch 6 slice 2, tasks 521-540)

Dialogue, speaker, punctuation, quote and encoding fidelity across
Acts I-X; full counts in `docs/story-batch6-slice2-audit.md`, suite
`scripts/story-batch6-slice2.test.mjs`. Zero invented canon prose and no
story line rewritten: every gen line is an exact substring of its cited
prose line (Act II 411/411 at `PROSE Lnnnn`, Acts III-VIII 1,296, Acts
IX-X 500/500 at `srcLine`), so quote style, ellipsis form, em dash and
apostrophes already match the source and there was no punctuation to
restore. Speaker sweep: 0 mismatches in 27 prose-named Acts III-VIII
attributions; rulings Scene 131 L4997 = Alexa, 203 L7600 = Riley, 212
L7990 = Alexa kept; Scene 98 caller stays neutral `Voice`; Acts IX-X
render as Narration (only prose labels 217 L8545 Lily and 266 L9466
Winner, kept verbatim in text; 283-285 split undecided). Narration is
Alex in Acts I-VIII and the `Narration` label in IX-X (504 nodes), never
a character nameplate. Act I: 115 wired nodes, scenes 24/35/37 unwired,
49 of 1,414 sentences match neither the Act I v4.2b pack nor the canon
stub doc (report only, migration held). Encoding clean (no mojibake,
U+FFFD, BOM, control chars). Whitespace: only 2 trailing-space lines
(L5438/L5768) and the source lines themselves end with that space, so
they stay verbatim. Choice labels: 458 = 304 generic system + 21
verbatim prose + 133 ADAPTED/stub; phone invite stubs 19 x "I'm in." and
20 x "Not this time." listed and held unchanged. Wheel: 22 LOC scenes
x7 options, PRE81 105 options all in the stub doc, scene 53 prov split
(6 adapted, empathetic verbatim), Acts IX-X unscored; post-wheel 158 LOC
reactions and Scene 52 `dedupePost` still shows the duplicated reaction
once. Epilogues: 24 short pinned by hash to the approved rc26 text, no
TODO/placeholder/raw id, TRUE keeps canon finale 288-293. LOC: 647
strings, 410 exact vs tracked Anya/Riley packs (237 from packs not in
repo, form-guarded), no raw `LOC_` key or `{token}` rendered.
Unnumbered passages L5282-5411/L7499-7576/L7627-7732 stay unwired.
`srcLine` order non-decreasing per scene; documented shares only (scenes
48/53/56/71/72 narration+quote splits, 14 cross-scene
boundary/recap/L9989 shares). Lily 26 record (539) already stands in
`docs/story-review-queue.md`. Holds unchanged: gifts $25-$150 variety,
1 per woman per 5 days, +5; TRUE >= +320, Good >= +290, Bad <= -150;
PARKS_SAMPLE_ON=false; WCD-2780 held unplaced; pending Gabriel
decisions untouched; approvals 8-13 as implemented; Alex R2 already
swapped. Measured rc42: tsc clean; new suite 16/16 local (8 prose/pack tests skip
on a clean box where the untracked source docs are absent); npm test
local 807 pass / 1 skip / 0 fail script tests (808 total; skip = server
smoke, .output absent pre-build) + 55/55 TS (clean-box derived 794 pass /
14 skip / 0 fail + 55/55: local minus 4 GLB-present, task 374
prose-absent, and 8 slice-2 prose/pack-absent tests, plus the server
skip); Cloudflare dist 8,251,692 bytes, .output 8,301,923 bytes, 0
GLB/audio in either, rc42 tag baked in; Anya BT 54 pass / 0 fail / 2
todo; Riley BT 37/37; dec19 locks 9/9; release-check --run exit 0
(check:auth exit 2 reported). Browser QA not run; live site not
re-verified by this slice.

## rc41-transport (2026-12-27)

Transport tiers (Gabriel): bus cheapest ($3 + $1 per 20 distance units),
L train mid-tier ($6 + $1 per 10), Uber/taxi most ($30 + $5 per 5); every
paid fare scales with trip distance, map quote equals charge, each trip
uses 1 time slot, short fares refused without moving Alex. Arriving by
Uber/taxi at her block/event gives +1 affinity only to Olivia, Amber, or
Sarah (luxury/status), only the destination woman, once per woman per
day; bus/train arrivals and other women get no bump. Approval 14 still
pending.

## rc40-approvals8-12 (2026-12-27)

Live rc38 playtest fixes: map travel uses exactly 1 time slot and no
placeholder text; locked districts cannot be entered via map zoom or
goHood; Bronzeville taxi quote equals charge; Next phase hidden/blocked
in dungeon (portrait included) and portrait rail gains Sleep/Rest;
dungeon entities no longer stack, stairs reset moves, trace vitals
clamp; legacy bag stone/Dreamstone rows fold into counters; corrupt
phone choice no longer softlocks; dream shop hides owned gear; dialogue
scrolls and announces, Results/Map Enter no longer hijacks focused
buttons, Btn forwards aria-label, mute contrast raised, short-landscape
wheel guarded to >=720px. Approvals 8-12 landed: Dreamstone heal 16 or
break into 6 Dreamage (no stat boost); grid defeat wakes in basement
losing half stones/inventory except story items, forward move costs the
turn, dungeon floors rooms+corridors; home-gate wheels/pop-ups
83/93/134/166; parents' house R2 interior wired; 153-cover layout.
Approval 14 still pending; 13 travel landed in rc39.

## rc38-story501-520 (Story Batch 6 slice 1, tasks 502-520)

501 (CI-skip) was already done. Lily 214 turn-away now shows the
approved `LOC_S214_LILY_TURNAWAY_02` ("Tonight it doesn't feel like a
thank-you. It feels like a habit.") verbatim in banner + Conversation
Log, with `_01`/`_03` hidden. The invented "<Name> turned Alex away.
(Scene N)" banner/log line is removed for Act VIII 192, 193, 195, 197,
201, 208: those gates resolve with flags/skips only and no replacement
sentence; Olivia 205 keeps its approved `LOC_S205_*` display. Tests
asserting the invented line (batch5 321-340, batch6 421-440 task 438)
now assert the approved/silent behavior. The rc24 collapsed-chain
trade-off (8 groups 101, 103, 105, 110, 116, 126, 160, 162: pre-rc24
first-scene-only saves cannot be told apart from rc24 whole-chain
saves, so stopping replay would drop prose) and the journal turn-away
body as system status text (not canon prose, never replacing an
approved banner/log line) are recorded in `docs/story-review-queue.md`.
Task 366 now plays Amber 83, Sarah 93, Lily 134, Jess 166 through
`openTalk` at low affinity (no preset turn-away flags) and reaches
scene 217; task 370 uses named pre-ed5cd7d / pre-4abe2a1 / rc24
collapsed-chain / pre-Act-VIII fixtures; task 374 compares wired Acts
III-VIII lines directly against `docs/story/WCD_Story_Prose.txt` at
each `srcLine` (speaker label stripped; curly/ellipsis/whitespace
normalized; skips when the untracked prose file is absent on a clean
box). Loft exit fix: the entered city door is recorded
(`enteredDoor`, persisted in the save) and exit returns to that door's
approach — loft (-130.68, -26.22) vs Loop cafe (27.72, 45.06),
Beverly vs Edgewater — including after save/reload inside the loft.
Lily 26 "You're a cute mess, though." is restored in both places and
the cute-mess lock test is removed (revert of the unapproved reword;
any reword needs Gabriel's approval). While the Hold On passage is the
first unfinished step, the objective/pointer label names "Hold On"
instead of scene 256's title; 255 stays skipped. Owed slice-4 checks
470 (no NaN/Infinity in combat math) and 471 (Guard/item HP/DE
bounds) are added, with a 515 coverage record citing existing tests
for 461-469/472-479 (470/471 were the only gaps). Gift-met timing is
recorded: first owned-scene met points are Amber 50, Anya 52, Jess 60,
Sarah 64, Riley 65, Lily 66, Olivia 95, each an in-person scene, so no
gift reaches a woman before meeting her; rule unchanged. A turn-away
banner sweep covers Anya 52, Riley 65, home gates 83/93/134/166, and
Act VIII 192-214. Holds unchanged: gifts $25-$150 variety, 1 per woman
per 5 days, +5; TRUE >= +320, Good >= +290, Bad <= -150;
PARKS_SAMPLE_ON=false; WCD-2780 held unplaced; pending Gabriel
decisions untouched; no R2 upload; scenes 89/90 stay wired; zero
invented canon prose. New suite `scripts/story-batch6-slice1.test.mjs`.
Measured rc38: tsc clean; new suite 12/12; npm test local 773 pass / 0 skip / 0 fail script tests + 55/55 TS (clean-box derived 766 pass / 7 skip / 0 fail + 55/55: local minus the 4 GLB-present, bug466 CI-absent, server .output-absent, and 374 prose-absent skip tests); Cloudflare dist 8,243,201 bytes, .output 8,293,432 bytes, 0 GLB/audio in either, rc38 tag baked in; Anya BT 54 pass / 0 fail / 2 todo; Riley BT 37/37; dec19 locks 9/9; release-check --run exit 0 (check:auth exit 2 reported). Browser QA not run; live site not
re-verified.

## rc37-tasks581-600 (batch 7 slice 5, tasks 581-600)

Full-run simulation, endings, cleanup audit, parity, gold-master
gate. A deterministic run from `newGame()` plays Acts I-II (only
documented unwired 24/35/37 skipped, no `act2_s077_done` preset),
continues through Acts III-VIII on the played scene path including
scenes 89/90 wired at the approved GAP split, and through Acts IX-X
to an ending, recording the ending id and scenes visited. TRUE
(all seven women >= +320, Let her go) reaches the canon finale prose
288-293; Good (>= +290), Neutral (between the kept bands), and Bad
(<= -150) branches select and card correctly with thresholds
unchanged, and one woman at +319 blocks TRUE. Hold On plays its
approved prose, skips scene 255, locks TRUE, applies the Death toll
once (trunc x 0.85, negatives untouched), wipes the journal, keeps
XP/Dreamstones, grants no cosmic reward, and ends as a valid end,
not a loss; Let Go / Let Her Go sets the sacrifice flags
idempotently. SIGMA/LONER/LOSER reachability is reported from
`selectEnding`/`unreachable()` without changing their pending rules:
SIGMA remains unreachable in this build ($300k needs the K51 job
economy, not ported), the LOSER skippable-scene clause is listed,
LONER has no gap. All 25 endings keep non-empty epilogues (24 short
plus the TRUE canon finale) and gallery lock order is unchanged
(TRUE/SIGMA/LONER/LOSER, then per-woman good/neutral/bad). Unused
`src/game/` files are listed only, nothing deleted: `shops.ts`
(pure buy/sell/equip, unwired by approval) is the only file no
tracked import reaches. Bundle hygiene: `.output`/`dist` under
10 MB with 0 GLB and 0 mp3/wav/ogg when built, built bundles
reference only the catalogued R2 base, and the audio catalog parses
to 6 BGM + 103 SFX (109 online HEAD checks in publish-smoke, no
upload). `docs/act3-8-manifest.md` Wired column matches
`GROK_SCENES` including 89/90; the 25 GAP scenes remain.
`docs/pending-gabriel-decisions.md` is unchanged and its open items
stay undecided. `PARKS_SAMPLE_ON === false` and WCD-2780 stays
unplaced (`url`/`sha256` null); no new R2 upload is recorded (Alex
shoulder still pending). Bug581-600 pure-function tests cover
dungeon (`foeInFront` range/wall, `disarmedStats` never negative,
`markNightmareDown`/`onDreamWin` idempotent with no affinity side
effects, `threatChip`/`stepBanner`), city (`carsAt` finite,
`hitCar` symmetric, `wardById` fallback), city-map (nearest/collector
cutoffs, district card, fresh walked set), neighborhoods (hood
resolution, dream scenes, open jobs/quests, job effects, taxi bump
once per day), minimap (bounds enclose walkable tiles, out-of-bounds
tiles are walls, tile index), camera (finite for every scene, boom
never below MIN_BOOM), endings (counters once + reload,
`endingChecks` why + approved bands), affinity (breakdown, free-gain
cap, migration idempotent), scenes (mandatory Riley 31-33 never
skippable, sets disjoint), content (weather/bond/schedule/phase
non-empty), input (grid keys, pending presses after TTL expiry),
story-packs (finish-by expiry after grace, mandatory never expires,
Riley invite), settings (bind labels, reduced-motion SSR false),
sleep (night/late only in sleepable scenes, bed-only), and
release-check: a failing script suite is now reported with exact
counts and the failing test names (bug600) instead of only
"printed 1 test summary block(s)", and the gate exits nonzero.
Small fixes this slice: `onDreamWin` cleared list idempotent,
`disarmedStats` clamped at zero, minimap out-of-bounds tiles count
as walls. Gabriel approvals stand: gifts $25-$150 variety, 1 per
woman per 5 days, +5 affinity; TRUE >= +320 / Good >= +290 /
Bad <= -150; PARKS_SAMPLE_ON=false; WCD-2780 held unplaced; pending
Gabriel decisions untouched; Alex shoulder R2 upload still pending,
no R2 upload; scenes 89/90 stay wired at the approved GAP split;
sellGear/equipGear pure and unwired; T2 report-only.

Measured at rc37: tsc clean; new slice 27/27 local; npm test
clean-box 755 pass / 6 skip / 0 fail script tests (4 GLB + bug466 CI
absent + server .output absent pre-build; derived from local 761
pass / 0 skip / 0 fail by subtracting those 6 skip-on-clean-box
tests) + 55/55 TS, both blocks; Cloudflare dist 8,242,393 bytes, .output
8,292,624 bytes, 0 GLB/audio in either, rc37 tag baked in; Anya BT 54
pass / 0 fail / 2 todo; Riley BT 37/37; dec19 locks 9/9;
release-check --run exit 0, all steps passed (check:auth
indeterminate exit 2, no dev server — reported, not failed);
online publish-smoke all 109 BGM/SFX R2 URLs HEAD 200, no upload.
Remaining GAP scenes (25): 102, 104, 106, 107, 108, 109, 111, 112,
117, 118, 119, 127, 151, 154, 161, 163, 164, 171, 172, 179, 183,
186, 188, 190, 209. Documented unwired: 24, 35, 37. Browser QA not
run; live site not re-verified.

## rc36-tasks561-580 (batch 7 slice 4, tasks 561-580)

Save/load migration, multi-slot isolation, fuzzing, SSR smoke.
Migration matrix: porch1 / act1 / act2 legacy shapes from existing
tests plus rc20-rc31 era shapes (no save fixture files exist in the
repo, so rows are constructed era shapes with later-added fields
absent) load through `normalizeSave` with no throw, story flags kept,
version migrated to current, and affinity migrated exactly once
(second load identical). Pre-gate old saves keep the turn-away
globally across Anya, Riley, Amber, Sarah, Lily, Jess, and Olivia:
recorded turn-aways stand, stray pass flags clear, and an invite
issued before gates were enforced does not grandfather entry below
the home gate. `migrateRunHp` keeps HP at or below the sheet max
(200 on a fresh save), including a corrupt hpBasis run whose HP sat
above max (clamped; valid mid-run HP unchanged), and
`migrateWillpower` folds wil/res into willpower losing no spent
points. `normalizeTally` initializes a legacy partial tally and does
not double-count on reload or slot round-trip. Slots 1/2/3/auto are
isolated: overwriting slot 2 leaves 1/3/auto byte-identical,
deleting the newest slot leaves the others used and Continue
resolves to the newest remaining, and a damaged slot never becomes
the Continue target and loading it wipes nothing. Fuzz: all 35
top-level `Save` fields x null/string/number/array/wrong-object
through `normalizeSave` plus later `bagQty`/`buyGear`/`waitHour`
with no throw and finite scalars/affinity; truncated, empty, and
non-object slot payloads read damaged or empty, never throw. Extra
unknown keys survive `normalizeSave` and the slot round-trip with
valid story flags set. Late-game save stays under the documented
256 KB budget and reloads scene, flags, affinity, gear, bag, tally,
and `giftLastDay`. Quota failure on `writeSlot` returns null and
leaves the existing slot byte-identical. Server smoke (skips when
`.output` is absent, e.g. clean box before build; publish smoke
covers it after build): `node server/index.mjs` GET `/` 200 with
the game title and no embedded GLB, `/bronzeville` / `/Bronzeville`
/ `/BRONZEVILLE` 404 on a non-loopback Host and 200 on loopback,
`/favicon.svg` / `/manifest.webmanifest` / `/robots.txt` 200,
unknown route 404, no `unhandledRejection`. Save version 1 affinity
migrates to the -500..+500 scale once; a version 2 save is not
migrated again (clamp only). Conversation Log contents are not
present in a written slot record. Gabriel approvals stand: gifts
$25-$150, 1 per woman per 5 days, +5 affinity; TRUE >= +320 /
Good >= +290 / Bad <= -150; PARKS_SAMPLE_ON=false; WCD-2780 held
unplaced; pending Gabriel decisions untouched; Alex shoulder R2
upload still pending, no R2 upload; scenes 89/90 stay wired at the
approved GAP split; sellGear/equipGear pure and unwired; T2
report-only.

Measured at rc36: tsc clean; new slice 16/16 local (server test
runs when `.output` is present); npm test clean-box 728 pass /
6 skip / 0 fail script tests (4 GLB + bug466 CI absent + server
`.output` absent pre-build; derived from local 734 pass / 0 skip /
0 fail by subtracting those 6 skip-on-clean-box tests) + 55/55 TS,
both blocks; Cloudflare dist 8,242,109 bytes, .output 8,292,340
bytes, 0 GLB/audio in either, rc36 tag baked in; Anya BT 54 pass /
0 fail / 2 todo; Riley BT 37/37; dec19 locks 9/9; release-check
--run exit 0, all steps passed (check:auth indeterminate exit 2,
no dev server — reported, not failed). Remaining GAP scenes (25):
102, 104, 106, 107, 108, 109, 111, 112, 117, 118, 119, 127, 151,
154, 161, 163, 164, 171, 172, 179, 183, 186, 188, 190, 209.
Documented unwired: 24, 35, 37. Browser QA not run; live site not
re-verified.

## rc35-tasks541-560 (batch 7 slice 3, tasks 541-560 + pre-541 blockers)

Pre-541 blockers first. Scene chain verified and locked by played
test: 88 -> 89 -> 90 -> 91 -> 92 -> 93 (Sarah home gate) -> 94 ->
95 -> 96 -> 97 -> 98 -> 99 -> 100 -> 101 -> 103 through the store,
so scene 97 plays before 98 (no 90 -> 98 bypass in current code;
no "Open envelope" label exists in the repo), 91 -> 92 is live, and
GAP 102/104 stay covered by the collapsed 101/103 chains with no
node. Legacy saves with a gap bounded by a done scene stamp the
missing scenes done + `*_legacy_skip` (89/90/91/92/93/94/95-101/
103/105/110/113-116): no out-of-order replay and the Journal never
lists unplayed stamped scenes as Finished (played scenes keep
their notes; a recorded Sarah turn-away keeps its resolution).
Approvals wording corrected: `docs/gabriel-approvals-20261226.md`
item 5 now records 89/90 wired in rc33 under the Gabriel-approved
GAP approximate split ~L3752, with the wiring directed by batch7
tasks 509-511; no separate Gabriel approval of the wiring itself
is claimed, and the rc34 "approved keeping wired" phrasing is
removed from the review queue and release notes. Corrupt-save:
`dreamPool` non-finite/object becomes null (finite clamps at 0),
`spent`/`bonus` keep only known StatIds with finite non-negative
integer points (wil/res fold kept), `drive` is a CharacterId or
null, and combat missing/corrupt `pde`/`pdemax`/`round` defaults
(full DE against sheet max, round 1; pde clamped) so DE is never
undefined. Slice 3 (541-560): every `DREAMAGE_SHOP` item buys at
exact Dreamage price once; short wallet / owned / unknown refuse
without mutation and the shop stays unwired; pure `sellGear` /
`equipGear` / `unequipGear` (already present) tested unwired with
slot validation, duplicate/equipped/missing refusals, replaced
piece back to bag; money never below 0 across gifts, shop buys,
bus fare, and money effects; gifts stay 16, $25-$150, +5 affinity,
1 per woman per 5 days (day +4 refused, day +5 allowed, women
independent); clerk shift +$48 and exactly one slot, SIGMA still
unreachable while the K51 job economy is not ported; activity
energy cost cannot drive energy below 0 (unaffordable activity
burns out and pays nothing); `waitHour` one slot / -6 energy /
burnout only under the existing rule; `sleep` bed-only via
bed_night -> sleep_gate, day +1, energy 100; burnout does not
double-apply on reload and keeps story flags; T1 stat math round
half up with defeat-loss and Guard round-down exceptions; spear
and gloves stay Body, max HP stays 200 with T1 equipped; T2 armor
report-only (`sim-t2-mirror-confusion.mjs` small-N run in-suite:
7 finite JSON rows incl. +1/piece and 1-of-3 Mirror Self
Confusion; no T2 gear, no Mirror Self Confusion in combat);
bag qty consistent after buy/equip/unequip/sell with no duplicate
rows; Dreamage and money wallets separate; carried DE clamps to
max and the chocolate note fires only on a real increase;
level/results never write negative XP/currency and defeat loss
keeps round-down; inventory/gear survive save/load including a
corrupt bag cleaned by `normalizeSave`. Gabriel approvals stand:
gifts $25-$150, 1 per woman per 5 days, +5 affinity; TRUE >= +320
/ Good >= +290 / Bad <= -150; PARKS_SAMPLE_ON=false; WCD-2780 held
unplaced; pending Gabriel decisions untouched; Alex shoulder R2
upload still pending, no R2 upload.

Measured at rc35: tsc clean; new slice 26/26; npm test clean-box
713 pass / 5 skip / 0 fail script tests (4 GLB + bug466 CI absent;
derived from local 718 pass / 0 skip / 0 fail by subtracting those
5 skip-on-clean-box tests) + 55/55 TS, both blocks; Cloudflare
dist 8,241,914 bytes, .output 8,292,145 bytes, 0 GLB/audio in
either, rc35 tag baked in; Anya BT 54 pass / 0 fail / 2 todo;
Riley BT 37/37; dec19 locks 9/9; release-check --run exit 0, all
steps passed (check:auth indeterminate exit 2, no dev server —
reported, not failed). Remaining GAP scenes (25): 102, 104, 106,
107, 108, 109, 111, 112, 117, 118, 119, 127, 151, 154, 161, 163,
164, 171, 172, 179, 183, 186, 188, 190, 209. Documented unwired:
24, 35, 37. Browser QA not run; live site not re-verified.

## rc34-tasks521-540 (batch 7 slice 2, tasks 521-540)

Deduped across GM batch7 521-540, story-batch6 521-540, and
bug-521-540 (bug528=GM538, bug539=GM543/544, bug540=GM554 done once).
Bug521-526 corrupt-save fixes first: corrupt `combat` loads as no
fight (valid and legacy pdh-less combats kept; slot load lands in
play, real fight in combat), `phoneChoices` null/array/non-object
becomes {} with non-string values dropped, corrupt `mark` becomes
null (finite city spawn), `avoidCount` coerced to a finite integer
>= 0, `ranks` keeps only known finite numeric keys, unknown `ward`
resets to south, legacy past-91 saves stamp 89/90 with
`*_legacy_skip` so the Journal does not list unplayed 89/90 as
Finished (played saves keep their notes, no replay), and the stale
89/90 record in the story review queue now matches the wired state
(wired rc33 under the Gabriel-approved GAP split ~L3752; see
`docs/gabriel-approvals-20261226.md` item 5). GM
521-540: dialogue graph sweep (2,454 nodes, 0 broken next/choice
targets, orphans only the documented unnumbered ambient/*_later
nodes plus stripped amber_return/lily_return/olivia_room, 0 empty
speaker/text, every GROK_SCENES entry maps back), Conversation Log
cap 200 / L1-L8 via store actions, every scored wheel 7 slots as a
permutation of +10/+7/+4/0/-4/-7/-10 (Acts IX-X scoring deferred),
wheel toast delta = scaled affinity applied, played speaker per act
I-X, sceneHeader 1-293 clean, home gates 52/65/83/93/134/166 stay
turned away after reload (pre-gate old saves not grandfathered),
scene 65 pass-chain and Hold On resume after reload without replay,
legacy Riley beats absent, sceneTriggerLabel 1-293 (fallback
"Scene N" recorded, no titles invented), 89/90 canon lines once
with scene 88 ending L3734. Story 521-540: Act II 411 lines and
Acts IX-X 500 lines verbatim at their cited prose lines (when the
prose file is present; structural counts otherwise), encoding guard
clean, the only whitespace hits are the two verbatim trailing
spaces in the prose source (L5438/L5768, kept), no raw LOC_/token
in dialogue, generic invite stubs 0, dedupePost, 24 epilogues
clean, unnumbered passages unwired, srcLine order non-decreasing.
Bug527-540 carried helpers: post-wheel pagination, elementMod
(spear/gloves Body), status clamp/debuff/dark/lock/reflect/protect,
dungeon genFloor reachability 50 seeds x 5 floors, restVitals/
press-log/enemy HP, results/migrate/carried-DE, pure unwired
sellGear/equipGear/unequipGear with slot validation, sim-t2
report-only (full run: 7 finite JSON rows incl. small T2 +1/piece
88% win and confusion 1-phase; not re-run inside npm test, ~59s).
Gabriel approvals stand: gifts $25-$150, 1 per woman per 5 days,
+5 affinity; TRUE >= +320 / Good >= +290 / Bad <= -150;
PARKS_SAMPLE_ON=false; WCD-2780 held unplaced; pending Gabriel
decisions untouched; Alex shoulder R2 upload still pending, no
R2 upload.

Measured at rc34: tsc clean; new slice 31/31; npm test clean-box
687 pass / 5 skip / 0 fail script tests (4 GLB + bug466 CI absent)
+ 55/55 TS, both blocks (local with GLBs + CI file present:
692 pass / 0 skip / 0 fail + 55/55); Cloudflare dist 8,239,534
bytes, .output 8,289,765 bytes, 0 GLB/audio in either, rc34 tag
baked in; Anya BT 54 pass / 0 fail / 2 todo; Riley BT 37/37;
dec19 locks 9/9; release-check --run exit 0, all steps passed
(check:auth indeterminate exit 2, no dev server — reported, not
failed). Scenes 89/90 wired (Gabriel-approved GAP split); remaining
GAP scenes (25): 102, 104, 106, 107, 108, 109, 111, 112, 117, 118,
119, 127, 151, 154, 161, 163, 164, 171, 172, 179, 183, 186, 188,
190, 209. Documented unwired: 24, 35, 37. Pending Gabriel
decisions, WCD-2780, and PARKS_SAMPLE_ON unchanged. Live site not
verified by this slice.

## rc33-tasks501-520 (batch 7 slice 1, tasks 501-520)

CI test (`bug466`) skips only when `.github/workflows/ci.yml` is
absent ("workflow held: no workflows permission") and asserts its
contents when present; docs no longer claim the CI workflow shipped
and rc30/rc31/rc32 headlines carry the clean-box counts (597/4/0,
622/4/1, 642/4/1 script tests; TS direct 55/55). `/bronzeville`
server 404 is case-insensitive (loopback still allowed).
`normalizeSave` drops corrupt `bag` rows and coerces non-finite
`dreamCoins`/`dreamStones`/`energy` (plus day/money/xp/stones/scene);
`buyGear` refuses a non-finite wallet without mutating. Scenes 89/90
wired verbatim from canon prose L3737-L3767 at the Gabriel-approved
approximate split ~L3752 (89: L3737-L3751, 90: L3752-L3767), play
order 88 -> 89 -> 90 -> 91, GAP records moved for 89/90 only (25 GAP
remain, unwired 24/35/37 unchanged; legacy past-91 saves stamp
89/90 done and never replay them). Played-state tests 513-517 cover
89/90 through the store, Olivia 205 turn-away banner+log, fogged
minimap pointer, slot Continue/load (1-3 + autosave, finale does not
replay), and Journal/HUD consistency. Deduped with story-batch6
501/519 and bug-501-600 501-506. Gabriel approvals stand: gifts
$25-$150, 1 per woman per 5 days, +5 affinity; TRUE >= +320 /
Good >= +290 / Bad <= -150; PARKS_SAMPLE_ON=false; WCD-2780 held
unplaced; pending Gabriel decisions untouched; Alex shoulder R2
upload still pending, no R2 upload.

Measured at rc33: tsc clean; new slice 14/14; npm test clean-box 656 pass / 5 skip / 0 fail script tests (4 GLB + bug466 CI absent) + 55/55 TS, both blocks (local with GLBs + CI file present: 661 pass / 0 skip / 0 fail + 55/55); Cloudflare dist 8,237,470 bytes, .output 8,287,701 bytes, 0 GLB/audio in either, rc33 tag baked in; Anya BT 54 pass / 0 fail / 2 todo; Riley BT 37/37; dec19 locks 9/9; release-check --run exit 0, all steps passed (check:auth indeterminate exit 2, no dev server — reported, not failed). Scenes 89/90 wired; remaining GAP scenes (25): 102, 104, 106, 107, 108, 109, 111, 112, 117, 118, 119, 127, 151, 154, 161, 163, 164, 171, 172, 179, 183, 186, 188, 190, 209. Documented unwired: 24, 35, 37. Pending Gabriel decisions, WCD-2780, and PARKS_SAMPLE_ON unchanged. Committed locally only, not pushed by this slice.

## rc32-tasks481-500 (tasks 481-500)

GM batch 6 slice 5 hygiene/save-resilience/docs/gold-master gate
(`scripts/batch6-tasks481-500.test.mjs` + audit
`docs/batch6-tasks481-500-audit.md`): unused-export audit (14 of 57
exports in gifts/endings/scene-places have no external reference, none
deleted), duplicate-string audit (3 overlay literals quoted in tracked
docs, listed only), corrupt/missing slot isolation, normalizeSave
empty/partial/extra-key safety, late-game save under the 256 KB budget,
save/load round trip (scene/flags/affinity/gear/bag/tally/giftLastDay),
bundle budget + catalogued-R2-base-only checks, release-check exact
counts / pack-failure / auth-divergence / warning-baseline gates, perf
baseline remeasured as Node timings (not FPS), GM388 GAP index and
act3-8 manifest alignment, panel open/close flag safety, and owner
decisions listed undecided. Gabriel approvals stand: gifts $25-$150,
1 per woman per 5 days, +5 affinity; TRUE >= +320 / Good >= +290 /
Bad <= -150; PARKS_SAMPLE_ON=false; WCD-2780 held; Alex shoulder R2
upload still pending.

Measured at rc32 (clean-box at 41e5092, corrected task 505): tsc
clean; new slice 20/20; npm test 642 pass / 4 skip / 1 fail script
tests (bug466 CI workflow ENOENT; TS block not run under npm test,
direct 55/55); Cloudflare dist 8,236,713 bytes, .output 8,291,468
bytes, 0 GLB/audio in either, rc32 tag baked in; Anya BT 54 pass /
0 fail / 2 todo; Riley BT 37/37; dec19 locks 9/9; release-check --run
exit 1 (CI failure; check:auth indeterminate exit 2, no dev server);
online publish smoke all checks pass (109 BGM/SFX R2 HEAD 200).
Full detail: rc32 section of `docs/batch2-release-notes.md`.

## rc31-tasks461-480 (tasks 461-480)

Bug Triage 461-480 + GM batch 7 verification slice
(`scripts/batch7-tasks461-480.test.mjs`): portrait HUD duplicate
Pause/Next-phase removed (right rail only; Dream Energy bar now
shows at every width), dungeon/crossroads map panels gamepad-scoped
(`data-pad-scope="map"`), `/bronzeville` answers a real server 404
on non-loopback hosts (request middleware in `src/start.ts`;
loopback dev unchanged), Act I v4.2b migration conflict recorded
for Gabriel/Story and NOT applied (lockout replies and `riley_cold`
still live; marker kept), Dreamage gear shop `buyGear` pure and
unwired, CI workflow held: no workflows permission (`.github/workflows/ci.yml` absent on clean-box export; bug466 skips only when absent), corrupt-save
recovery in `normalizeSave` (flags/affinity/journal/spent/gear/
dreamRun), and verification sweeps for gifts (±500 clamp, exact
money, per-woman 5-day limit), furthestScene/actTitle and save
labels Acts VIII-X, save-slot quota/malformed JSON, conversation
log cap/phone exclusion, sceneHeader 78-293, bonds/journal order
and gates, affinity rounding/clamp/HUD, all 25 endings/epilogues
and gallery reset, bed-only sleep, and dialogue
validateScene/capDelta. Story Editor: Alex's "cute mess" flirt line
reworded (Alex never calls a woman cute); the other flagged blocker
phrases are absent from the tracked code. Gabriel approvals stand:
gifts $25-$150, 1 per woman per 5 days, +5 affinity; TRUE >= +320 /
Good >= +290 / Bad <= -150; PARKS_SAMPLE_ON=false; WCD-2780 held.

Measured at rc31 (clean-box at 343677a, corrected task 504): tsc
clean; new slice 26/26; npm test 622 pass / 4 skip / 1 fail script
tests (bug466 CI ENOENT; TS block not run under npm test, direct
55/55); release-check --run did not pass while the CI test failed.
Full detail: rc31 section of `docs/batch2-release-notes.md`.
