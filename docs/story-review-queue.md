# Story review queue — ADAPTED / MISSING_DRAFT index (task 180)

For Story Editor & Game Master review. Index only: locators and status, no prose
reproduced and none invented. Generated 2026-12-26 by grepping the wired sources
below; counts were computed from those files, not hand-typed.

**GM388 consolidated open index:** see "Open index (GM388, rc27)" at the end
of this file for every open GAP scene and pending entry with scene numbers
in one list. Where older sections below conflict with Gabriel's
2026-12-26 approvals (scene 65, Hold On, epilogues, ADAPTED Olivia
LOC_S205 display, GAP approximate splits, legacy strip, generous
finish-by, gifts), the approvals doc `docs/gabriel-approvals-20261226.md`
and the GM388 index win.

## Sources grepped

- `src/game/content.ts` — ADAPTED ×7, MISSING_DRAFT ×0
- `src/game/story-loc.gen.ts` — ADAPTED ×1, MISSING_DRAFT ×0
- `src/game/act2.gen.ts` — ADAPTED ×20, MISSING_DRAFT ×30
- `src/game/act9-10.gen.ts` — ADAPTED ×3, MISSING_DRAFT ×0
- `docs/story-packs/act1_v4_2b/WCD_Act1_script.v4_2b.md` — ADAPTED ×654, MISSING_DRAFT ×0
- `docs/story-packs/act2_v1_1b/WCD_Act2_script.v1_1a.md` — ADAPTED ×117, MISSING_DRAFT ×37
- `docs/story-packs/anya_pre52_v3_3/WCD_Anya_pre52_script.v3.md` — ADAPTED ×114, MISSING_DRAFT ×0
- `docs/story-packs/riley_pre65_v3/WCD_Riley_pre65_script.v3.md` — ADAPTED ×2, MISSING_DRAFT ×0
- `docs/story-packs/muse_story_pack_v1_1/01_MISSING_FIRST_DATES_v1.md` — ADAPTED ×51, MISSING_DRAFT ×0
- `docs/story-packs/muse_story_pack_v1_1/04_AMBER_PRE83_CLEANUP_v1.md` — ADAPTED ×101, MISSING_DRAFT ×0
- `docs/story/wcd_canon_prose_stubs_and_81_100.md` — ADAPTED ×316, MISSING_DRAFT ×5

Status meanings: **ADAPTED** = Story Editor / pack writing, not verbatim prose
(wheel options, reactions, pop-up labels, variants) — pending Gabriel approval
unless marked approved. **MISSING_DRAFT** = scene was missing from the draft/build
when the pack was made; its wired lines are verbatim prose (`prov: verbatim`), so
review is for identification/placement, not wording.

## ⚠ Flags needing a ruling first

- **Scenes 219–221 (Act IX) — summary-only.** `act9-10.gen.ts` status
  - 219 “Arcade — Group outing” — 1 prose line (recap sentence, no dialogue exists), `src/game/act9-10.gen.ts:39`
  - 220 “Bowling alley — Competition” — 1 prose line (recap sentence, no dialogue exists), `src/game/act9-10.gen.ts:40`
  - 221 “Diner — Anya's bizarre milkshake” — 1 prose line (recap sentence, no dialogue exists), `src/game/act9-10.gen.ts:41`
  No dialogue exists in canon for these; do not invent prose. Canon review: play as recap or cut.
- **Scenes 283–285 (Act X) — adapted split.** Status `adapted`: the single shared
  prose paragraph (WCD_Story_Prose.txt L9989) split across the 283–287 visits.
  - 283 “Amber's design studio — Visiting Amber” — `src/game/act9-10.gen.ts:103`
  - 284 “Riley's gym — Visiting Riley” — `src/game/act9-10.gen.ts:104`
  - 285 “Jess's location — Visiting Jess” — `src/game/act9-10.gen.ts:105`
  Doc headings say VERBATIM CANON; the split itself is the adaptation. Needs canon sign-off.
- **Hold-on (Alexa choice, scenes 253–255) — prose GAP.** No Hold-on branch prose
  exists in canon (act9-10.gen.ts header; endings.data.ts REFUSE_RULE). Mechanics/
  flags only (ALEXA_CHOICE_HOLD, journal wipe, no cosmic reward); no text invented.
  Gabriel/Story Editor to supply or confirm mechanics-only.
- **Scenes 43–45 identification pending confirmation** (act2.gen.ts `identification`
  field; content.ts Act II chain comment). Scene 43 Real Alex combat hook also pending.
- **Scene 54 adapted variant NOT wired:** `variantIf52NotAttended` (1 adapted line for
  a skipped/turned-away 52) sits in act2.gen.ts; the verbatim line plays instead.

## Act I (scenes 1–37) — ADAPTED wired

### Wheel option + reaction loc lines (`src/game/story-loc.gen.ts`)

Wired via `sceneLocParts()` (overlay wheel preview + store post-wheel). Per the
story-loc header, scenes 5/10/12/17/28/30 ADAPTED lines are pending Gabriel
approval, “same status as live scene 4”; Anya/Riley pack lines come from the
Act I v4.2b script tables (ADAPTED wheel/reaction columns).

| Scene | Wired OPT/RE/RXN loc keys | Act I script ADAPTED mentions |
|---|---|---|
| 4 | 14 (`LOC_S004_…`) | 18 |
| 5 | 14 (`LOC_S005_…`) | 18 |
| 6 | 13 (`LOC_S006_…`) | 18 |
| 9 | 15 (`LOC_S009_…`) | 18 |
| 10 | 14 (`LOC_S010_…`) | 19 |
| 11 | 13 (`LOC_S011_…`) | 18 |
| 12 | 14 (`LOC_S012_…`) | 19 |
| 14 | 14 (`LOC_S014_…`) | 18 |
| 16 | 14 (`LOC_S016_…`) | 19 |
| 17 | 14 (`LOC_S017_…`) | 18 |
| 20 | 14 (`LOC_S020_…`) | 22 |
| 23 | 14 (`LOC_S023_…`) | 25 |
| 28 | 14 (`LOC_S028_…`) | 25 |
| 29 | 13 (`LOC_S029_…`) | 18 |
| 30 | 13 (`LOC_S030_…`) | 18 |
| 31 | 22 (`LOC_S031_…`) | 18 |
| 32 | 13 (`LOC_S032_…`) | 18 |
| 33 | 14 (`LOC_S033_…`) | 18 |
| 34 | 14 (`LOC_S034_…`) | 20 |
| **Total** | **270 keys, 19 scenes** | |

### PRE81 stubScene wheel/reaction lines (`src/game/content.ts`)

7 flavor options + 7 reactions per scene, ADAPTED pending Gabriel approval,
except scene 19 (APPROVED ADAPTED, Nov 15). Pre/post text is verbatim canon.

| Scene | Node | content.ts line | Status |
|---|---|---|---|
| 8 | `lily_romcom` | 162 | adapted, pending |
| 13 | `lily_visit` | 163 | adapted, pending |
| 15 | `jess_5k` | 167 | adapted, pending |
| 18 | `lily_lockout` | 164 | adapted, pending |
| 19 | `lily_inside` | 165 | approved adapted |
| 21 | `jess_hills` | 168 | adapted, pending |
| 22 | `sarah_protest` | 172 | adapted, pending |
| 25 | `jess_bootcamp` | 169 | adapted, pending |
| 26 | `lily_sink` | 166 | adapted, pending |
| 27 | `sarah_reform` | 173 | adapted, pending |
| 36 | `jess_hill` | 170 | adapted, pending |

### Act I script ADAPTED not wired as loc/PRE81

Live nodes for these are the older Grok-authored lines; the Act I script
ADAPTED tables for them are pack-only and need a wire-or-drop ruling:

- Scene 1: 5 ADAPTED mentions in Act I script, no wired loc/PRE81 wheel lines.
- Scene 2: 18 ADAPTED mentions in Act I script, no wired loc/PRE81 wheel lines.
- Scene 3: 18 ADAPTED mentions in Act I script, no wired loc/PRE81 wheel lines.
- Scene 7: 18 ADAPTED mentions in Act I script, no wired loc/PRE81 wheel lines.
- Scene 24: 0 ADAPTED mentions in Act I script, no wired loc/PRE81 wheel lines.
- Scene 35: 0 ADAPTED mentions in Act I script, no wired loc/PRE81 wheel lines.
- Scene 37: 0 ADAPTED mentions in Act I script, no wired loc/PRE81 wheel lines.

Approved adapted invites: Riley pre65 invite lines (user-approved Dec 19, 2026;
`LOC_RILEY_PRE65_*_INVITE_*` in story-loc.gen.ts) and Anya pre52 Part 4 adapted
lines (user-approved; anya pack script header).

## Act II (scenes 38–77)

### MISSING_DRAFT scenes wired as verbatim chains (`src/game/act2.gen.ts`)

| Scene | Title | Lines | Prose range | Wired node | act2.gen.ts line |
|---|---|---|---|---|---|
| 39 | Path toward the Dream Factory — Approaching the structure | 11 | L1591–L1621 | `act2_s039` | 72 |
| 40 | Dream Factory entrance — Entering the factory | 3 | L1624–L1630 | `act2_s040` | 73 |
| 41 | Dream Factory hallway — The machinery | 4 | L1636–L1645 | `act2_s041` | 74 |
| 43 | Mirror chamber — Fight with the "Real Alex" | 32 | L1759–L1852 | `act2_s043` | 75 |
| 44 | Dream Factory corridor — The Reality door | 25 | L1858–L1930 | `act2_s044` | 76 |
| 45 | White-light threshold — Leaving the factory | 4 | L1933–L1942 | `act2_s045` | 77 |
| 46 | Parents' basement — Awakening | 26 | L1948–L2023 | `act2_s046` | 78 |
| 47 | Parents' kitchen — Dinner with his parents | 8 | L2026–L2047 | `act2_s047` | 79 |
| 48 | Basement desk — Working on Sarah's speech | 14 | L2053–L2089 | `act2_s048` | 80 |
| 49 | Bus — Rushing downtown | 9 | L2092–L2116 | `act2_s049` | 81 |
| 51 | Bus — Traveling toward Anya's apartment | 12 | L2149–L2182 | `act2_s051` | 82 |
| 53 | Anya's apartment — Talking about dreams | 38 | L2284–L2395 | `act2_s053` | 83 |
| 54 | Bus — Returning home | 3 | L2401–L2407 | `act2_s054` | 84 |
| 55 | Parents' house — Returning from the bus | 5 | L2410–L2422 | `act2_s055` | 85 |
| 56 | Basement — Processing the day's events | 23 | L2425–L2488 | `act2_s056` | 86 |
| 58 | Bus — Returning after the failure | 4 | L2566–L2575 | `act2_s058` | 87 |
| 59 | Basement — Collapsing under pressure | 19 | L2578–L2635 | `act2_s059` | 88 |
| 61 | Basement — After Jess leaves | 3 | L2683–L2689 | `act2_s061` | 89 |
| 62 | Bedroom — The next morning | 4 | L2695–L2704 | `act2_s062` | 90 |
| 63 | Kitchen — Conversation with Mom | 10 | L2707–L2734 | `act2_s063` | 91 |
| 68 | Dream World crossroads — Returning to the dream | 4 | L2981–L2990 | `act2_s068` | 92 |
| 69 | Memory Palace exterior — Approaching the palace | 8 | L2993–L3014 | `act2_s069` | 93 |
| 70 | Memory Palace entrance — Entering the Hall of Memories | 6 | L3017–L3032 | `act2_s070` | 94 |
| 71 | Memory chamber — The first memories | 31 | L3035–L3122 | `act2_s071` | 95 |
| 72 | Deeper Memory Palace corridor — The forgotten memories | 30 | L3128–L3212 | `act2_s072` | 96 |
| 73 | Puppetmaster chamber — Meeting the Puppetmaster | 26 | L3218–L3293 | `act2_s073` | 97 |
| 74 | Puppetmaster chamber — Alex refuses to surrender | 9 | L3296–L3320 | `act2_s074` | 98 |
| 75 | Puppetmaster chamber — Lily's appearance | 26 | L3326–L3401 | `act2_s075` | 99 |
| 76 | Puppetmaster chamber — Defeating the Puppetmaster | 6 | L3404–L3419 | `act2_s076` | 100 |
| 77 | Alex's bedroom — Awakening | 8 | L3425–L3446 | `act2_s077` | 101 |
| **Total** | **30 scenes, all status MISSING_DRAFT** | **411 lines** | | | |

### Existing Act II scenes (not in act2.gen.ts)

| Scene | Act II script status | Wired adapted content |
|---|---|---|
| 50 | MISSING_DRAFT | loc wheel/reaction keys (pending, story-loc header) (14 loc keys) |
| 52 | EXISTS_IN_LOCAL_BUILD | loc wheel/reaction keys; turn-away lines (14 loc keys) |
| 57 | MISSING_DRAFT | loc wheel/reaction keys (pending, story-loc header) (14 loc keys) |
| 60 | MISSING_DRAFT | PRE81 wheel/reaction (pending) |
| 64 | MISSING_DRAFT | PRE81 wheel/reaction (pending) |
| 65 | MISSING_DRAFT | approved adapted invite loc; pass prose is a confirmed stub |
| 66 | MISSING_DRAFT | PRE81 wheel/reaction (pending) + adapted shorter opener/refuse variants (content.ts resolveLine, pending) |
| 67 | MISSING_DRAFT | PRE81 wheel/reaction (pending) |

Scenes 38 (`alexa_intro`) and 42 (`mirror_gate`) are EXISTS_IN_LOCAL_BUILD per the
Act II script — Grok-authored live nodes, verify content vs canon (not ADAPTED-marked).

### ADAPTED inside the Act II chains

- Scene 48: pop-up label `help` (status: v2 option (user decision Oct 12, 2026); UI label ADAPTED); pop-up label `leave` (status: v2 option (user decision Oct 12, 2026); UI label ADAPTED).
- Scene 53: wheel option `flirt` (prov: adapted; 1 reaction line(s)); wheel option `sigma` (prov: adapted; 1 reaction line(s)); wheel option `direct` (prov: adapted; 1 reaction line(s)); wheel option `deflect` (prov: adapted; 1 reaction line(s)); wheel option `witty` (prov: adapted; 1 reaction line(s)); wheel option `aggressive` (prov: adapted; 1 reaction line(s)); pop-up label `stay` (status: v2 option (user decision Oct 12, 2026); UI label ADAPTED); pop-up label `leave` (status: v2 option (user decision Oct 12, 2026); UI label ADAPTED).
- Scene 54: variant-if-52-not-attended line (prov: adapted) — **not wired**, see Flags.
- Scene 53 canon empathetic option + reactions are verbatim (not adapted); the
  other 6 flavors above are the adapted set. Pop-up labels on 48/53 are adapted
  UI labels over v2-decision options.
- Continuity variants (adapted, pending Gabriel) in `content.ts` resolveLine:
  scene 26 `lily_sink` opener (if 25 missed), scene 25 `jess_bootcamp` line
  (if 15 missed), scene 27 `sarah_reform` lines (if 25/26 missed).
- Scene 66 chocolate refuse lines: adapted, pending Gabriel (content.ts).

## Acts IX–X (scenes 217–293, `src/game/act9-10.gen.ts`)

Status counts across 77 scenes: adapted ×3, summary-only ×3, verbatim ×71.

| Scene | Title | Status | Prose lines | act9-10.gen.ts line |
|---|---|---|---|---|
| 219 | Arcade — Group outing | summary-only | 1 | 39 |
| 220 | Bowling alley — Competition | summary-only | 1 | 40 |
| 221 | Diner — Anya's bizarre milkshake | summary-only | 1 | 41 |
| 283 | Amber's design studio — Visiting Amber | adapted | 1 | 103 |
| 284 | Riley's gym — Visiting Riley | adapted | 1 | 104 |
| 285 | Jess's location — Visiting Jess | adapted | 1 | 105 |

- Scene 286 softened dual-turn-away line (`LOC_S286_OLIVIA_AFTER_TURNAWAY_01`):
  ADAPTED, user-approved Nov 29, 2026; plays only with both Olivia turn-away
  flags (repair 197 + home 205). Standard 286 prose is verbatim.
- Hold-on branch (253–255): no prose — see Flags. Let-go/finale prose 288–293
  is verbatim canon (group finale). All other 217–293 scenes: verbatim.
- Playable-node wiring (act9-10-nodes) is a separate task; this index covers
  the generated scene data it consumes, so statuses carry over unchanged.

## Review order suggestion

1. Flags above (219–221, 283–285, Hold-on, 43–45, scene 54 variant).
2. Pending-approval adapted wheel/reaction sets (Act I loc + PRE81, Act II
   50/52/57 loc, 60/64/66/67 PRE81, scene 53 flavors, 48/53 pop-up labels).
3. MISSING_DRAFT placement/identification check (Act II table).
4. Wire-or-drop ruling for unwired Act I script adapted tables (scenes 1/2/3/7).

## Pre-181 review notes
- Scene 52: post-wheel dedupe (dedupePost) in place; source duplicate logged pre-321 (below);
  duplicate-line regression covered by task 3 test.
- Gift extra: data/helper only; $25 price is an unapproved proposal — not wired
  for sale pending Gabriel approval.
- dialogue.gen now covers scenes 1–293 (78–216 titles only, focus unscored).

## Deferred (batch4 task 205)

- Acts IX–X scoring wheels and pop-ups are not wired: the dialogue spec for
  scenes 78–293 in `src/game/dialogue.gen.ts` is titles only (focus unscored,
  no v2 flavor scores or pop-ups imported for those scenes). Acts IX–X play
  their verbatim prose chains without wheel scoring/pop-ups, and this stays
  deferred until approved packs land. No wheel flavors, scores, or pop-up
  lines are to be invented in the meantime.

## Act III GAP (batch4 tasks 224-225)
- Scenes 89/90 "Lily's apartment — Movie night / Growing emotional closeness"
  share prose L3737-L3767. Wired in rc33 (batch7 tasks 509-511) at the
  Gabriel-approved approximate split ~L3752 (89: L3737-L3751,
  90: L3752-L3767), verbatim, no duplicated lines, play order
  88 -> 89 -> 90 -> 91. Gabriel's approval is the approximate split
  (approvals item 5); the wiring was directed by batch7 tasks 509-511 —
  no separate wiring approval is recorded (rc35 wording fix). Scene 88
  wired from its assigned L3707-L3734 only. Legacy saves past a wired
  scene stamp it done with *_legacy_skip so the Journal does not list
  unplayed 89/90/91/92/95-101/103 as Finished (bug525, pre-541).

## Act IV/V approximate splits (GM 241-260, logged GM 261-280; COLLAPSED pre-321, see below)

Shared sections were cut at paragraph boundaries where the second scene's
title beat starts; the cuts are approximate, every wired line is verbatim
canon prose, and no prose line is duplicated across scenes (0 duplicates,
asserted in tests). Story review: confirm or move each cut.

- Scenes 101/102 share L4046-L4073: cut 101 L4046-4064 / 102 L4067-4073.
- Scenes 103/104 share L4079-L4100: cut 103 L4079-4088 / 104 L4091-4100.
- Scenes 105-109 share L4106-L4211: ranges-doc sub-ranges wired as-is
  (105 L4106-4121, 106 L4124-4139, 107 L4142-4169, 108 L4172-4190,
  109 L4193-4211); internal splits approximate.
- Scenes 110-112 share L4217-L4280: 110 L4217-4238, 111 L4241-4271,
  112 L4274-4280; splits approximate.
- Scenes 116-119 share L4364-L4523: 116 L4364-4424, 117 L4427-4502,
  118 L4505-4514, 119 L4517-4523; splits approximate (113-115 likewise:
  113 L4286-4298, 114 L4301-4307, 115 L4310-4358).
- Scenes 126/127 share L4712-L4802: cut 126 L4712-4751 / 127 L4754-4802,
  approximate.

## Act V remainder / Acts VI-VII (GM 261-280)

Wired verbatim (`src/game/act5-7.gen.ts`, 45 chains / 584 lines, scenes
136-189; 166 is the `jess_home` gate). Scenes 136-137 (tasks 257/259) were
missed by the 241-260 slice and are wired here, pass-only after Lily 134,
so 138 follows 137 on a pass and opens straight after a 134 turn-away with
approved bridge `LOC_S138_LILY_BRIDGE_01` replacing the L5246 opening.

- Scene 139 prose order vs scene order: wired in prose order, its two
  sections L5417-L5441 (Lily in the basement) then L5447-L5459 (Alexa at
  night), playing after 138 in scene-number order. The prose between 138
  and 139 (L5282-L5414, Lily cleaning / Amber investor beats) is assigned
  to no scene in the ranges doc and stays unwired. Story review.
- Scenes 156-157 (L5690-L5807) sit in the prose before water-tower scenes
  146-149 (L5813-L5897); triggers keep scene-number order (156 after 155)
  unless Story Editor rules otherwise.
- Scenes 160/161 (160 L6203-6224, 161 L6227-6242) and 162-164
  (162 L6248-6266, 163 L6269-6308, 164 L6311-6320): ranges-doc sub-ranges
  wired as-is, splits approximate. Story review.
- Shared unmarked sections are ONE chain mapped to the first scene (GAP:
  the second scene has no node, flag, journal note, or duplicated lines)
  until Story Editor marks a split:
  - 150/151 share L5903-L5963 (chain `act5_s150`; 151 GAP).
  - 153/154 share L6029-L6086 (chain `act5_s153`; 154 GAP; 152 wired
    separately from L5969-L6026).
  - 170-172 compressed into L6557-L6569 (chain `act6_s170`; 171 and 172
    have no separate prose passage, GAP).
  - 178/179 share L6770-L6797 (chain `act7_s178`; 179 GAP).
  - Nightmares: 182/183 share L6890-L6944 (chain `act7_s182`; 183 GAP),
    185/186 share L6989-L7043 (chain `act7_s185`; 186 GAP), 187/188 share
    L7049-L7112 (chain `act7_s187`; 188 GAP), 189/190 share L7118-L7184
    (chain `act7_s189`; 190 GAP). Scene 184 stays Lily's nightmare
    (L6947-L6983), wired separately between the 182 and 185 chains.
- Jess 166 turn-away skips 167-172 (v4.3.3 skip set): 167-170 chains are
  pass-only, and 173 opens after the 170 chain or after a Jess turn-away
  past scene 165. Scene 165 (park, L6326-L6395) is separate from the 166
  apartment gate and chains into it; the old direct-after-Lily Jess
  trigger is removed.
- Act IX entry now opens after the 189/190 nightmare chain instead of
  after Jess 166; Act VIII scenes 191-216 remain unwired (slice 5), so
  217 currently follows 190 in play.

## Act VIII (GM 281-300, bug281-286)

Wired verbatim (`src/game/act8.gen.ts`, 25 chains / 217 lines, scenes
191-216; generated by `scripts/gen-act8.mjs`). Scene 190 stays covered by
the 189 chain and is not duplicated. Terminal Continue sets only the scene
done flag; no wheel flavors or affinity invented.

- Scene 192 prose placement: "Street — Jess's call: cleared" (L7579-L7588)
  is wired in scene-number order after 191, even though the prose puts the
  call inside the Lily/Riley block L7499-L7621, after the Amber scenes
  201-202. Story review: confirm scene-number order stands.
- Unassigned prose between 202 and 204 stays unwired (ranges doc Part 5,
  no numbered scene heading claims it): L7499-L7576 (Lily shoplifting /
  Sarah's office secretary job), L7621 (closing line of the 203 passage),
  and L7627-L7765 (Stefan abusing Anya, the fight, morning-after call to
  Amber). L7577-L7578, L7589-L7590, L7619-L7620 and L7766-L7770 are blank
  separators only. Do not give these a scene number without a ruling.
- Olivia 205/206 turn-away pending approval: both scenes are wired verbatim
  as the pass path (205 L7840-L7873, 206 L7876-L7882, 206 after 205 done).
  Turn-away text DOES exist in the v4.3.3 pack
  (`LOC_S205_OLIVIA_TURNAWAY_01/02`, `LOC_S205_ALEX_TURNAWAY_03`,
  GATE_TURNAWAY_SPEC_v4_3_3.md:161-162) and is marked ADAPTED, pending
  approval (GM303 correction). It is NOT wired; if approved, 206 becomes
  the documented turn-away skip. Until then there is no Olivia turn-away
  branch in play.
- 208/209 GAP: both share L7912-L7924 with no marked split; one chain on
  208 covers [208, 209], 209 has no node/flag/journal note, and 210
  follows 208 (precedent 150/151, 189/190).
- Approximate splits wired as the ranges-doc sub-ranges, cuts at paragraph
  boundaries, no prose line duplicated (asserted in tests). Story review:
  confirm or move each cut: 193/194 (193 L7196-L7205 / 194 L7208-L7250),
  195/196 (L7256-L7298 / L7301-L7328), 197-200 (197 L7334-L7358, 198
  L7361-L7382, 199 L7385-L7409, 200 L7412 one line), 201/202
  (L7418-L7466 / L7469-L7493), 205/206 (above), 210/211 (L7930-L7939 /
  L7942-L7969), 212/213 (L7975-L7993 / L7996 one line), 215/216
  (L8065-L8074 / L8077-L8101). Scene 204 keeps its two sections
  L7771-L7786 + L7792-L7834 in prose order.
- GM292 Act IX entry decision: `act9-entry` now requires scene 216 done.
  Legacy bridge is re-entry only: a save that predates the Act VIII wiring
  and already started Act IX (any `act9_s2xx_done`) may re-enter 217
  without 216; a save with only 189/Jess resolved must play 191-216 first,
  so new saves cannot skip Act VIII. Story review if a wider bridge is
  wanted.
- Bug281-286 gate/speaker fixes: 138 turn-away path also requires 133
  done; 167 also requires 165 done; 135 also requires 133 done; 94 also
  requires 92 done; 85 also requires 82 done (in addition to 84); speaker
  pins 139 L5456 Alexa, 142 L5600 Lily, 145 L5654/L5657/L5660 Amber,
  155 L6113/L6119 Riley, 156 L5723 Amber / L5726 Alex / L5759 Amber,
  157 L5792/L5804 Riley, 176 L6689 Sarah, 178 L6791 Alexa.
- GAP scenes left unwired after GM300 (shared unmarked sections, one
  chain on the first scene): 89, 90, 151, 154, 171, 172, 179, 183, 186,
  188, 190, 209.

## Batch 5 slice 1 (GM 301-320) + story-batch4 Section A dedupe

- Trigger placement: Acts III-VIII generic `Scene N` triggers moved to their
  canon places (`src/game/scene-places.ts`, inventory
  `docs/scene-trigger-inventory.md`); 90 moved, 18 canon-basement,
  15 basement-fallback (84, 98, 120-121, 146-148, 158-164, 175 — no existing
  playable place, none invented). Act IV 101-119 + nightmares 178-189 are at
  the dream crossroads (Story A12). Gates unchanged; labels are canon title
  + scene number. A live story trigger opens its (non-rank) city door so it
  never sits behind a shut building.
- Speaker fixes: scene 203 L7600 Alex->Riley, scene 212 L7990 Alex->Alexa
  (A5, act8 regenerated); scene 131 L4997 Alex->Alexa (A8, act4-5
  regenerated); scene 98 L3968 Riley->Voice (A7): the caller is unnamed in
  the canon prose — GAP, awaiting a Story Editor ruling on who calls; the
  neutral label stands until then.
- A11: Lily 134 turn-away now sets `act5_s136_skipped`/`act5_s137_skipped`
  (applyGateTurnAwayPermanent + normalizeSave legacy stamp).
- A6 scene 66 shortcuts DEFERRED (not changed): `benchPrereqResolved`'s
  act2-past-scene and `*_home_done` releases are the anti-softlock path for
  saves that progressed past 57/64/65 without resolving them; removing them
  risks `lily_bench` never opening (and 67+ behind it). Needs a Story
  ruling on the intended release before removal.
- Story Section A remaining for later slices (not in GM301-320 scope):
  A1-A4 Act VIII turn-away LOC port/wiring (incl. ADAPTED LOC_S205_* —
  do not wire without approval), A9-A10 shared-section collapse,
  A13 PostWheelText pagination, A14 scene 52 duplicate, A15-A17.
- Assets-batch1 (KTX2 compression) and bug-batch3 (older numbering, mostly
  done in GM201-300): no items overlapping GM301-320; deferred, not started.

## Pre-321 blockers + GM 321-340 (rc24)

- A1: all 47 v4.3.3 later-gate LOC keys are now in `story-loc.gen.ts`
  verbatim (exact-string parity test in `scripts/story-loc-lint.test.mjs`).
  The 25 Act VIII repair/home + scene 286 keys are data only: the ADAPTED
  turn-away lines are NOT displayed in dialogue/banner/log until Gabriel
  approves them. Approving them would let the neutral status banner be
  replaced with the actual turn-away text; skip logic already works.
- A2-A4: Act VIII gates live in play (Jess 192, Riley 193, Sarah 195,
  Olivia 197 repair +40; Amber 201, Olivia 205 home +20, Anya 208,
  Lily 214). Turn-away stamps `<who>_<kind>_done/_turnaway`, the gate
  scene done flag, and explicit `act8_sNNN_skipped` follow-ons; pass
  stamps `<who>_<kind>_played/_done`. Scene 286 softened line now
  reachable when both Olivia turn-aways are set.
- A6: Scene 66 shortcuts removed. 57/64/65 resolve only when
  done/missed/turned away, closed/cold, or upstream-declined;
  `act2_s077_done` and later `*_home_done` no longer release the bench.
- A9/A10: shared Act IV-V sections collapsed to one chain each
  (101/102, 103/104, 105-109, 110-112, 116-119, 126/127, 160/161,
  162-164; `covers` metadata, GAP for covered scenes, zero duplicated
  lines, line counts unchanged 341 + 584). Legacy saves that finished a
  group's last scene stamp the collapsed chain done; partial progress
  replays the chain.
- A13: PostWheelText paginated (sentence pages, Prev/Next, keyboard +
  gamepad focus/confirm, speaker header preserved, canon text exact).
- A14: Scene 52 duplicate is a source duplicate by design — pack
  reaction `LOC_S052_ALEX_RXNEMPATHETIC_01` and post line
  `LOC_S052_ALEX_LINE_13` are both prose L2224; no distinct reaction
  exists in the pack. `dedupePost` stays as the safety net, with a
  source-level assertion in the loc lint.
- A15: Act IX entry opens after 216 done OR Lily 214 turn-away
  (215-216 skipped); mid-Act IX/X reload resume triggers 217-293 added
  (first unfinished scene only). Dialogue node + Conversation Log are
  session-only (L3) and are not persisted; reload re-enters via the
  live trigger/resume point with flags intact (GM304 documented route).
- GM321-340: active-scene resolver (`activeStoryScene`) drives
  objective, waking-map pin, minimap compass pointer, and Journal
  current-objective line from one source. Basement-fallback/dream
  scenes pin at the bungalow only. Phone unread clears on thread open
  and persists (`phoneRead`).
- GAP scenes after pre-321: 89, 90, 102, 104, 106-109, 111, 112,
  117-119, 127, 151, 154, 161, 163, 164, 171, 172, 179, 183, 186,
  188, 190, 209.

## Open index (GM388, rc27-tasks381-400)

One consolidated list of open GAP and pending entries, with scene numbers.
Decided 2026-12-26 items (scene 65 Riley home pass, Alexa Hold On prose
253-255, short epilogues, ADAPTED Olivia LOC_S205 turn-away display at
205, GAP approximate splits, legacy padding strip, generous finish-by,
gifts $25-$150 / 1 per woman per 5 days / +5) are closed and not listed
as open below; see `docs/gabriel-approvals-20261226.md`.

### GAP scenes (no node of their own; reachability report is the source)

- GAP covered by a collapsed chain, approximate split approved
  2026-12-26 (prose plays inside the chain; split point is the review
  item): 102, 104, 106, 107, 108, 109, 111, 112, 117, 118, 119, 127,
  151, 154, 161, 163, 164, 171, 172, 179, 183, 186, 188, 190, 209.
- Scenes 89, 90 (Lily movie night / growing closeness, shared prose
  L3737-L3767) wired batch7 tasks 509-511 at the approved approximate
  split ~L3752 (89: L3737-L3751, 90: L3752-L3767), verbatim, play
  order 88 -> 89 -> 90 -> 91; no longer GAP.
- Documented unwired, no dialogue node exists: 24, 35, 37.
- Full GAP list (25): 102, 104, 106, 107, 108, 109, 111, 112,
  117, 118, 119, 127, 151, 154, 161, 163, 164, 171, 172, 179, 183, 186,
  188, 190, 209. Reachability at rc33: 265 wired / 25 GAP-covered /
  3 documented unwired / 0 unreachable
  of 293 (`node scripts/reachability-report.mjs`).
- **Resolved rc51:** all 25 GAP scenes split into their own nodes at the
  approved approximate splits (Gabriel item 5) — chain lines partitioned
  verbatim, no duplication or loss (1142 lines before and after), play
  order unchanged. No GAP scenes remain; reachability at rc51: 290
  wired / 0 GAP-covered / 3 documented unwired / 0 unreachable of 293.
  The historical list above is kept for traceability.

### Pending story entries by scene

- Scenes 1, 2, 3, 7: Act I script ADAPTED tables pack-only, wire-or-drop
  ruling open. Scenes 24, 35, 37: no ADAPTED mentions, documented
  unwired (above).
- Scenes 4, 5, 6, 9, 10, 11, 12, 14, 16, 17, 20, 23, 28, 29, 30, 31,
  32, 33, 34: wired ADAPTED wheel/reaction loc lines pending approval
  (270 keys, Act I table above). Scene 19 approved adapted.
- Scenes 8, 13, 15, 18, 21, 22, 25, 26, 27, 36: PRE81 stubScene
  wheel/reaction ADAPTED pending approval (19 approved).
- Scenes 38, 42: Grok-authored live nodes, verify content vs canon.
- Scenes 43, 44, 45: identification probable, not confirmed; confirm
  before/with wiring. Scene 43 Real Alex combat hook pending.
- Scenes 50, 52, 57: Act II loc wheel/reaction ADAPTED pending.
  Scene 52 source duplicate (reaction = post line, prose L2224) by
  design; dedupePost stays.
- Scene 53: 6 adapted wheel flavors + stay/leave pop-up labels pending;
  canon empathetic option verbatim.
- Scene 54: adapted variant-if-52-not-attended line not wired.
- Scenes 60, 64, 66, 67: PRE81 wheel/reaction ADAPTED pending.
  Scene 66 chocolate refuse lines adapted pending; scene 66 bench
  shortcuts removed pre-321 (A6), release rule is Story's to confirm.
- Scenes 98: caller unnamed in canon prose, neutral "Voice" label
  stands, GAP awaiting Story Editor ruling.
- Scene 139: prose order vs scene order wired as-is; unassigned prose
  L5282-L5414 stays unwired. Scene 192: scene-number order vs prose
  placement to confirm. Unassigned Act VIII prose L7499-L7576, L7621,
  L7627-L7765 stays unwired, no scene number without a ruling.
- Scenes 219, 220, 221: summary-only, one recap prose line each, no
  dialogue exists; play as recap or cut, do not invent prose.
- Scenes 283, 284, 285: adapted split of one shared prose paragraph
  (L9989) across the 283-287 visits; canon sign-off open.
- Scene 286: softened dual-turn-away line ADAPTED, user-approved
  2026-11-29; standard prose verbatim. Closed, listed for traceability.
- Acts IX-X scoring wheels/pop-ups (217-293): not wired, deferred until
  approved packs land; no flavors/scores invented meanwhile.
- Invite-label stubs (generic "I'm in." / "Not this time."): Lily
  invites, amber_lookbook, Jess invites, Sarah invites (22/27 canon
  labels where present), olivia_criticism; approve labels or keep
  generic (`docs/pending-gabriel-decisions.md`).

### Pending owner / system decisions (no scene, or scene noted)

- Dream Floor: Memory Palace 5 floors vs Canon 4; Labyrinth boss
  order; Nightmare pairing; hall locks tied to legacy `*_room_done` /
  `mirror_dead`; generic floor transition lines; alignment options.
  Decided 2026-12-27 (approvals 8-9, not open): Dreamstone heal or
  Dreamage currency, no stat boost; grid combat 16x16, defeat wakes in
  the basement losing half of stones/Dreamstones/Dreamage and bag
  inventory except story items, Move costs the turn.
- T2 armor / Mirror Self Confusion sims: adopt T2 gear/prices?
  keep/drop Confusion? (report-only sims, 2026-12-26).
- Task 91 SFX swaps: proposals only, none applied.
- Endings: special-ending thresholds beyond TRUE +320 / Good +290 /
  Bad -150 (SIGMA/LONER/LOSER rules) still GDD proposals; difficulty
  preview pending.
- Decided 2026-12-27 (not open): home-gate wheels/pop-ups (approval
  10); parents' house R2 interior wired, no occupants invented
  (approval 11); 153-cover layout (approval 12); Alex shoulder R2
  uploaded/swapped (`models/alex.glb`); GAP 89/90 wired; transport
  bus < L train < Uber/taxi distance-scaled, quote = charge, 1 slot
  per trip, Uber event-arrival +1 only Olivia/Amber/Sarah.
- Other open rulings: L named-station drop; zoom-1 hub vs 180-hood
  names. Held assets: PARKS_SAMPLE_ON=false and WCD-2780 unwired
  (url/sha256 null) awaiting Assets Dev (Dec 31).
- Act I v4.2b migration (Bug464, rc31): CONFLICT recorded, migration
  NOT applied. The pack migration would reopen the scene-1 lockout
  replies and drop `riley_cold`, but on rc31 those replies are still
  live choices (`riley_1` alive/scary/wrong, `lily_1`
  exist/company/busy, `amber_1` no_pack/stand/nah, `sarah_1`
  real/recycle/person) and `riley_cold` is still read in
  `src/game/content.ts` (phone block flag, date availability, arc
  stage). `migrateAct1V42b` therefore stays marker-only
  (`act1_v42b_build`, zero affinity change, `riley_cold` kept).
  Gabriel/Story decide whether the pack migration still applies;
  until then the marker stands and no thread is reopened.

## Story Batch 6 slice 1 records (rc38-story501-520)

- **rc24 collapsed-chain trade-off (506, Gabriel decision entry):** the
  eight pre-rc24 collapsed groups (101, 103, 105, 110, 116, 126, 160,
  162) keep collapsed-chain replay unchanged. A pre-rc24 save that
  finished only a group's first scene cannot be told apart from an rc24
  save that finished the whole chain (both carry only the chain-start
  done flag, no post-rc24 completion stamp), so stopping replay would
  drop the covered prose on those legacy saves. Replay therefore stays;
  changing it needs Gabriel's ruling. Post-rc24 completions carry the
  `collapsed_sNNN_done` stamp and never replay.
- **Journal turn-away note (516, system status text):** the journal body
  "<Name> turned Alex away at the door. That door stays closed."
  (`src/game/journal-notes.ts`) is system status text, not canon prose.
  It is listed here for audit, is not rewritten, and never replaces an
  approved turn-away line in the banner or Conversation Log (Olivia 205
  `LOC_S205_*`, Lily 214 `LOC_S214_LILY_TURNAWAY_02`).
- **Lily 26 (512/539):** the flirt line "You're a cute mess, though." is
  restored in both places in `src/game/content.ts`; the unapproved
  "You're a mess I don't mind, though." reword and its lock test are
  removed. Any future "Alex never calls a woman cute" reword needs
  Gabriel's approval first.
- **Act VIII turn-aways (502/503):** Lily 214 shows approved
  `LOC_S214_LILY_TURNAWAY_02` in banner + Conversation Log (`_01`/`_03`
  stay hidden); 192, 193, 195, 197, 201, 208 resolve with flags/skips
  only, no invented banner or log line. Olivia 205 keeps `LOC_S205_*`.
