# Story Batch 6 Slice 2 Audit — Tasks 521–540 (rc42-story521-540)

Dialogue, speaker, punctuation, quote and encoding fidelity, Acts I–X.
Suite: `scripts/story-batch6-slice2.test.mjs`. Zero invented canon prose;
no line was rewritten. The only fix class allowed in this slice was
restoring source punctuation, and the audit found none to restore.

## Counts per act (540)

| Act | Lines checked | Words | Speaker | Quotes | Punctuation | Whitespace | Encoding |
|---|---|---|---|---|---|---|---|
| I (1–37) | 115 nodes, 1,414 sentences | 49 sentences match neither Act I pack nor canon stub (report only, migration held) | — | — | — | 0 | 0 |
| II (39–77 gen) | 411 | 0 | — | 0 | 0 | 0 | 0 |
| III–VIII | 1,296 | 0 | 0 of 27 prose-named attributions | 0 | 0 | 2 trailing-space, both in source | 0 |
| IX–X | 500 prose + 5 Hold On | 0 | 2 prose labels kept verbatim | 0 | 0 | 0 | 0 |
| LOC | 647 strings | 410 exact vs tracked packs, 237 from packs not in repo | — | — | — | 0 | 0 |

Fixes made: none to story text. Every gen line (411 + 1,296 + 500) is an
exact substring of its cited `WCD_Story_Prose.txt` line, so quote style
(straight vs curly), ellipsis form (`…` vs `...`), em dash vs hyphen and
apostrophe form already match the source character for character
(527–529). Act II dialogue lines strip the surrounding prose quotes for
the nameplate; inner text is untouched.

## Per task

- **521** Act II: 411/411 lines found exact at their cited `PROSE Lnnnn`
  line; 0 not-at-cited, 0 missing. Scenes 43–45 stay
  `pending-confirmation`; text checked only.
- **522** Acts IX–X: 500/500 prose lines exact at `srcLine`; 0 missing
  (baseline held). Hold On passage excluded from rewording and pinned by
  hash to its Gabriel-approved (2026-12-26) wording.
- **523** Act I: 115 wired chain nodes covering scenes 1–37 except held
  24/35/37. Of 1,414 sentences, 1,365 match the Act I v4.2b pack, 1,156
  match the canon stub doc, 49 match neither (by scene: 1:8, 2:7, 3:9,
  5:1, 7:7, 8:1, 13:1, 16:1, 18:2, 19:2, 26:1, 28:1, 32:1, 36:7 — the
  early hand-written nodes and stub reactions). Report only; the Act I
  v4.2b migration conflict stays held, nothing rewritten.
- **524** Speaker sweep III–VIII: 27 prose-named attributions (explicit
  `Name:` labels and `"…" Name said` tags), 0 mismatches. Rulings kept:
  Scene 131 `L4997` = Alexa, Scene 203 `L7600` = Riley, Scene 212
  `L7990` = Alexa. Scene 98 caller stays neutral (`Voice`), held.
- **525** Speaker sweep IX–X: gen carries no per-line speaker split, so
  all 500 prose nodes render as Narration. Only 2 prose speaker labels
  exist (217 `L8545` Lily, 266 `L9466` Winner) and both stay verbatim in
  the text. Group scene 217 and visits 283–287 checked; the 283–285
  split stays undecided (`adapted`).
- **526** Narration: Alex narrates Acts I–VIII (Act II gen `narr` maps to
  Alex); Acts IX–X use the single `Narration` label (504 nodes, incl.
  Hold On). Mixed across acts, consistent within each act; the
  Conversation Log renders Narration italic and it is not a character
  nameplate. No speakers renamed.
- **527–529** Quote/ellipsis/dash/apostrophe: 0 diffs in all gen acts
  (exact-substring proof). Choice labels: 12 curly vs 65 straight
  apostrophes; epilogues: 0 curly, 5 straight. Recorded, not normalized.
- **530** Encoding: `src/game/*.gen.ts` + `content.ts` scanned — no
  mojibake (`Ã`, `â€`, `ï»¿`), no U+FFFD, no BOMs, no control characters.
  Baseline (none found) held; the test fails on any hit.
- **531** Whitespace: exactly 2 wired lines have a trailing space
  (`act5_s139_8` L5438, `act5_s156_27` L5768) and the prose source lines
  themselves end with that space, so the lines stay verbatim — trimming
  would break exact fidelity. No leading/double spaces or embedded
  newlines anywhere; choice labels, epilogues and LOC strings clean.
- **532** Choice labels: 458 dialogue labels = 304 generic system
  (Continue/Stay with it/Leave/…), 21 verbatim prose, 133
  approved-ADAPTED/stub. No `I'm in.` / `Not this time.` in dialogue
  choices; phone invites still carry 19 × `I'm in.` and 20 ×
  `Not this time.` generic stubs — listed, held, unchanged.
- **533** Wheel options I–II: 22 LOC scenes × 7 = 154 options; 15 PRE81
  scenes × 7 = 105 options, all present in the canon stub doc (verbatim
  or marked ADAPTED there); Act II scene 53 options flagged in `prov`
  (6 adapted, empathetic verbatim `L2305`). Acts IX–X have no wheel
  nodes and are not scored.
- **534** Post-wheel reactions: 158 LOC reaction strings; scene 53
  reactions 6 ADAPTED flagged + empathetic pair verbatim. Scene 52
  `dedupePost` still removes the duplicated empathetic reaction from
  post; it displays exactly once, other flavors untouched.
- **535** Epilogues: 24 short epilogues pinned by SHA-256
  `a8b4b384…e26` to the approved rc26 text; no TODO/placeholder/raw id.
  TRUE keeps canon finale scenes 288–293.
- **536** LOC guard: 647 strings, none empty, no raw `LOC_` key or
  `{token}` in any value or rendered banner/log/choice surface. 410
  values verified exact against the tracked Anya/Riley pack JSONs; the
  other 237 came from packs not in the repo (muse_story_pack_v1_1,
  v4.3.3 handoff) and are guarded for form only.
- **537** Unnumbered passages `L5282–L5411`, `L7499–L7576`,
  `L7627–L7732`: no wired `srcLine` inside any range; stay unwired.
- **538** Source order: `srcLine` non-decreasing within every wired
  scene; the within-scene shares are scenes 48 `L2089`, 53 `L2341`, 56 `L2434`,
  71 `L3089`, 72 `L3173` (narration line, then the quoted text repeated
  as the speaker's own line). 14 documented cross-scene shares
  only: summary-only 219–221 recap openers, adjacent boundary lines
  (228/229, 234/235, 235/236 ×2, 241/242, 242/243, 262/263), and the
  `L9989` paragraph split across 282 + visits 283–287.
- **539** Lily 26 record already stands in `docs/story-review-queue.md`
  (512/539): "You're a cute mess, though." restored; any "Alex never
  calls a woman cute" reword needs Gabriel's approval. No other line
  reworded.
- **540** This record. Holds untouched: scenes 24/35/37 unwired,
  WCD-2780 held, `PARKS_SAMPLE_ON=false`, gifts $25–150 variety
  1/woman/5days +5, thresholds TRUE ≥ +320 / Good ≥ +290 / Bad ≤ −150,
  approvals 8–13 as implemented, Alex R2 already swapped, pending
  Gabriel decisions unchanged, zero invented canon prose.

Prose/pack-dependent checks skip when the untracked source docs
(`docs/story/WCD_Story_Prose.txt`, Act I pack, canon stub) are absent on
a clean box, same pattern as task 374.
