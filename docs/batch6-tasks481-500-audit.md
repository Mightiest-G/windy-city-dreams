# Batch 6 slice 5 audit — tasks 481/482/498/500 (rc32-tasks481-500)

Audit-only record for the gold-master slice. Nothing listed here was
deleted, decided, uploaded, or rewired. Gabriel approvals stand unchanged:
gifts $25–$150 variety catalogue, 1 per woman per 5 days, +5 affinity;
ending thresholds TRUE all >= +320 / Good >= +290 / Bad <= -150;
`PARKS_SAMPLE_ON=false`; WCD-2780 held/unplaced; Alex shoulder R2 swap
approved but still pending upload (approval 15, R2 pending — not uploaded
in this slice).

## 481 — Unused exports audit (list only, no behavior deleted)

Method: every `export` in the three files was searched by word boundary
across all tracked `.ts`/`.tsx`/`.mjs` files outside its own file.
"Unused externally" below means no tracked file outside the defining file
references the name; each is still used inside its own file (internal
mention count > 1), so the export keyword is the only surplus — removing
it would be a cosmetic change and was not done in this slice.

### `src/game/gifts.ts` (13 exports)

Unused externally (3): `giftNextDay`, `GiftVerdict`, `GIFT_WOMEN`.
Used elsewhere (10): `GIFT_COOLDOWN_DAYS`, `GIFT_AFFINITY`, `Gift`,
`GIFTS`, `giftById`, `giftsFor`, `hasMetWoman`, `canGiveGift`,
`giveGift`, `normalizeGiftLastDay` (several only from tests, e.g.
`giftById`, `hasMetWoman`, `GIFTS`).

### `src/game/endings.ts` (39 exports incl. re-exported `ENDINGS_25`,
`Ending25Id`, `Ending25Row`)

Unused externally (9): `tollAffinity`, `EndingStats`, `statsFromSave`,
`sigmaQualifies`, `lonerQualifies`, `loserQualifies`, `EndingResult`,
`ending25Id`, `buildSkippableScenes`. All nine are used internally
(e.g. `statsFromSave` is `selectEnding`'s default stats, the
`*Qualifies` trio feeds `endingChecks`/`selectEnding`). SIGMA/LONER/LOSER
rules themselves remain pending Gabriel decisions and were not changed.
Used elsewhere (30): the remaining exports, incl. `selectEnding`,
`endingCard`, `endingCatalog`, `EPILOGUES`, `normalizeTally`,
`refuseAlexa`/`holdOnAlexa`, `sacrificeAlexa`/`letHerGo`.

### `src/game/scene-places.ts` (5 exports)

Unused externally (2): `ScenePlace`, `ScenePlaceRow` (types used only to
type `SCENE_PLACES` in-file).
Used elsewhere (3): `SCENE_PLACES`, `triggerScene`, `sceneTriggerLabel`.

Total: 14 of 57 exports have no external reference; 0 were removed.

## 482 — Duplicate user-facing strings, overlay vs docs (list only)

Method: string literals (≥12 chars, containing a space) in
`src/game/overlay.tsx` were matched exactly against tracked `docs/**/*.md`.
Of 271 distinct literals, exactly 3 appear verbatim in tracked docs:

- `Item submenu` — `docs/tasks/batch2.md`
- `Weave submenu` — `docs/tasks/batch2.md`
- `Reduce motion` — `docs/tasks/batch2.md`, `docs/tasks81-100-reports.md`

These are task/report documents quoting UI labels, not a second copy of
the strings shipped to players; no deduplication was done (docs quoting
the UI is the intended record). Repeated JSX labels inside overlay.tsx
itself (expected panel chrome, listed for completeness): `Back` ×7,
`Settings` ×3, `Credits` ×3, `Cancel` ×3, `Journal` ×3, `Bonds` ×3,
`Close` ×2, `Continue` ×2, `Pack` ×2, `Load` ×2, `Lost` ×2,
`Quit to title` ×2, `Talk` ×2, `Next phase` ×2, `Pause` ×2.

## 498 — Remaining owner decisions (listed, none decided)

From `docs/pending-gabriel-decisions.md`, still open after this slice:

1. Invite labels — generic "I'm in." / "Not this time." stubs (Lily,
   Amber lookbook, Jess, Sarah, Olivia invites): approve canon/ADAPTED
   labels per invite, or keep generic.
2. Dream Floor conflicts — Memory Palace 5 floors vs Canon §8 4;
   Labyrinth boss order; Nightmare pairing; hall locks tied to legacy
   `*_room_done`/`mirror_dead`; generic floor transition lines; spec
   alignment options A/B; Dreamstones heal +16 vs currency-only;
   grid-combat losing rule.
3. Scenes 43–45 identification — Real Alex prose / Reality door /
   white-light threshold "probable, not confirmed"; confirm before/with
   wiring.
4. T2 armor / Mirror Self Confusion — adopt T2 gear/prices? Keep/drop
   Confusion? (report-only sim, `docs/sim-t2-armor-mirror-confusion-20261226.md`)
5. SFX swaps (task 91) — proposals only, none applied; approve swaps or
   keep current SFX.
6. Special-ending thresholds — SIGMA/LONER/LOSER rules beyond
   TRUE/Good/Bad still GDD proposals; summary-only scenes 219–221.
7. Difficulty preview — still pending.
8. Parents' house — interior GLBs on R2 unwired; exterior-only vs
   interior-rooms canon conflict.
9. Alex shoulder upload — R2 swap approved (approval 15), pending upload;
   not uploaded in this slice.
10. Other open rulings in the same doc: 90-cover diner-mall layout,
    taxi fare formula, L named-station drop, zoom-1 hub vs 180-hood
    names, travel time slots.

## 500 — Final slice record

- Build tag: `rc32-tasks481-500`.
- Suites (corrected task 505, clean-box at 41e5092): tsc clean; new
  slice `scripts/batch6-tasks481-500.test.mjs` 20/20; npm test 642
  pass / 4 skip / 1 fail script tests (bug466 CI workflow ENOENT;
  TS block did not run under npm test, direct run 55/55); Anya BT
  54 pass / 0 fail / 2 todo (todo reported separately); Riley BT
  37/37; dec19 locks 9/9; `node scripts/release-check.mjs --run`
  exit 1 at the npm test step (CI failure recorded; check:auth
  indeterminate exit 2, no dev server — reported, not failed);
  Cloudflare dist 8,236,713 bytes, .output 8,291,468 bytes, 0 GLBs
  and 0 mp3/wav/ogg in either, rc32 tag baked in; online publish
  smoke all checks pass (109 BGM/SFX R2 HEAD 200).
- Remaining GAP scenes (25 after 89/90 wired batch7 509-511,
  `scripts/reachability-report.mjs` `GAP_SCENES`, aligned with the
  GM388 open index in `docs/story-review-queue.md`): 102, 104, 106,
  107, 108, 109, 111, 112, 117, 118, 119, 127, 151, 154, 161, 163,
  164, 171, 172, 179, 183, 186, 188, 190, 209. Documented unwired
  (no node): 24, 35, 37.
- Owner decisions still open: the 498 list above, undecided.
- Held items unchanged: `PARKS_SAMPLE_ON=false`, WCD-2780 unplaced,
  Alex shoulder R2 upload pending, gift economy and ending thresholds
  as approved.
- Task 500 says do not push; this slice was committed locally only and
  handed to the parent agent, whose instruction governs any final push.
