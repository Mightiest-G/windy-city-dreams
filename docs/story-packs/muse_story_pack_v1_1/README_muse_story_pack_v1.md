# Muse story pack v1.1 — Windy City Dreams

v1.1 (Dec 24, 2026): applies Game Master's review of v1 — scene-28 continuity variants flagged pending approval, scene-12 decline listed, explicit approval flags on every ADAPTED JSON entry, and a "Canon pick" definition. File names keep the v1 suffix.

Prepared by Story Editor for Muse (assignment relayed by Game Master, Dec 24, 2026). Specs only: nothing was pushed to GitHub, and no read-only original was edited. Goes to Game Master for QC before Muse implements.

## Repo audited

- Repo: https://github.com/Mightiest-G/windy-city-dreams
- Commit: `e0deed0ad070c01a47498d65953392c499b62b60` ("Redact preview client secret for public export", Dec 23, 2026, 1:50 PM CT). 3 commits, branch `main` only, no issues or PRs.
- Local read-only clone: `/workspace/research/wcd-scenes/_ref_windy_city_dreams_repo`
- The repo is the older Act I slice. It does not contain the later staged modules (`act1-v42b.ts`, `act2-v11a.ts`, `later-gates.ts`). Its affinity code still multiplies by a per-woman `MULTIPLIER` (`endings.data.ts` L36), halves pop-ups (`POPUP_FACTOR = 0.5`, L47), enforces no gates (`GATES_ENFORCED = {}`), and `grokScene` is exact-match only (`scenes.ts` L106-108). All four conflict with the standing locks and should be fixed first.

## Files

| Item | Spec | Data |
|---|---|---|
| 1. Missing first dates (Anya, Jess, Sarah, Olivia) | `01_MISSING_FIRST_DATES_v1.md` | `01_missing_first_dates.v1.json` |
| 2. Dream floors | `02_DREAM_FLOORS_STORY_SPEC_v1.md` | `02_dream_floors_story_spec.v1.json` |
| 3. 291 beats alignment | `03_291_BEATS_ALIGNMENT_v1.md` | `03_291_beats_alignment.v1.json` |
| 4. Amber pre-83 cleanup | `04_AMBER_PRE83_CLEANUP_v1.md` | `04_amber_pre83_cleanup.v1.json` |
| 5. 3 skipped beats | `05_THREE_SKIPPED_BEATS_v1.md` | `05_three_skipped_beats.v1.json` |

`verify_muse_story_pack_v1.py` checks the pack; `SHA256SUMS` lists every file.

## Findings in brief

1. **First dates.** Anya scene 4 and Olivia scene 30 (mandatory phone call) are missing. Jess scene 5 (`jess_room`) and Sarah scene 10 (`sarah_room`) exist but play Grok text with no wheel. Anya's first meeting in the repo is `anya_room`, which is canon scene 52. None of the four needs a new invite line. The ADAPTED wheel options and reactions are pending user approval.
2. **Dream floors.** The Factory matches the Oct 25 ruling (5 floors, F4 three Mirror Selves, F5 Real Alex). The Palace (5 floors, repeated bosses), Labyrinth (wrong boss order, living-maze on F5) and Nightmare (seven women paired on floors 2-4; Death's four floors as one phased fight) depart from Canon §8. 200 HP, floor enemies, softer reflect, spear/gloves Body, and the 2-phase fear shield are present. T2 armor and Confusion on a Mirror Self are not implemented (both wait on sims).
3. **291 beats.** Canon is 293 scenes; the beats file has 292 beats. Repo coverage: live 0, partial 74, stub 215, missing 4 (scenes 4, 30, 44, 45). The repo's scene table lists all 293 scenes but plays none of them by itself.
4. **Amber pre-83.** Only scene 7 is live. Scenes 12, 17, 28, 50, 57, 78 and gate 83 are missing. Arrival at 83 with the six scenes: min -135, canon 50, max 110 (matches the six-woman audit). Today she arrives at -10 / 4 / 10, plus up to +22 from legacy padding.
5. **3 skipped beats.** Most likely scenes 43-45 (GDD L53: "Scenes 43–45 are not built"), but the phrase appears nowhere, so this needs confirmation. The resolution is 32 + 25 + 4 verbatim lines plus scene 46 as the chain end.

## Prioritized checklist for Muse

1. Rules first: remove the per-woman multiplier, set pop-ups to raw value, make `grokScene` match `<node>` and `<node>_<digits>` only, and enforce the gates (second date >= 0, home >= +20, Act VIII >= +40) with the Nov 22 turn-away rule.
2. Port the GM-approved Anya pre-52 v3.3 and Riley pre-65 v3 packages (Riley strips `riley_2_true`, `riley_2_bit`, `riley_2_bail`, `riley_return`).
3. Add the four first dates (item 01): new `anya_gig` (4) and `olivia_call` (30); re-text `jess_room` (5) and `sarah_room` (10), keeping their live flags and adding wheels.
4. Amber pre-83 (item 04), once the user answers its open questions.
5. Wire scenes 43-46 (item 05) on the Factory exit, once "3 skipped beats" is confirmed.
6. Dream-floor story text for 39-42 and the Palace, Labyrinth and Nightmare halls (item 02), once the roster option is ruled.
7. Acts III-X story text, scene by scene (item 03, phase 3).

## Definition

- **"Canon pick"** means the option Alex takes on the prose-story path (what the prose shows him saying or doing). It is not necessarily the Dialogue Spec's recommended +10 flavor; for example, scene 5's prose path is Witty (+7), while the spec recommends Direct (+10).

## Open user decisions

- Approve or edit the ADAPTED wheel option/reaction lines for scenes 4, 5, 10, 30 (item 01) and for Amber 12, 17, 28, 50, 57, 78 (item 04), plus the ADAPTED Amber invite replies (12 decline "I can't make the dinner.", 17 accept/decline, 28 accept/decline, 57 accept) and pop-up labels.
- Approve or edit the two ADAPTED scene-28 continuity variants for Amber (item 04): the replacement for PROSE L1030 (if 25, 26 or 27 was skipped) and the replacement for PROSE L1066 (if scene 17 was skipped).
- Legacy padding for Jess, Sarah and Olivia (`jess_2_*`, `sarah_2_*`, `olivia_2_*`, `olivia_room`): strip or keep.
- Amber legacy beats (`amber_2_stood`, `amber_2_flirt`, `amber_2_person`, `amber_return`): strip or keep (Riley precedent: strip).
- Amber finish-by days: 12 by day 14, 17 by 20, 28 by 32, 50 by 56, 57 by 64, with sleep-expiry.
- Dream floors: Palace/Labyrinth/Nightmare roster option A (Canon §8) or B (keep repo halls, add story text).
- Confirm that "3 skipped beats" means scenes 43-45.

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
