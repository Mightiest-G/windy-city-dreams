# WCD Act II v1.1a — live replacement package (scenes 38, 42, 52, and 66)

REVIEW ONLY. Not sent to Bug Triage. Live nodes are taken from `/workspace/wcd-rc7-city-fix3/src/game/content.ts`, `scenes.ts` (`GROK_SCENES`), `logic.ts`, `endings.data.ts`, and `dungeon.ts`. (The v1.1 QC confirms these files have the same md5 as in `wcd-rc7-house-fix2`, so the line numbers cited here still hold.) This package proposes text replacement and flag/mechanic mapping; it does not edit the live game.

The Act I precedent (user, Nov 15, 2026): replace the live scenes only where the new version is better, and keep live mechanics/flags unless a replacement is clearly required. The same approach is used here.

**Scene 52 ships with or after the later-gates package.** The gates package has to be approved before or with the release that puts 52 live (GM ruling R1; user, Nov 7, 2026, 9:49 PM CT: gates are a separate package that needs GM approval plus a playtest).

## Scene 38 — `alexa_intro` (Dream World crossroads)

**Live (content.ts `alexa_intro`):** Alexa speaks a Grok-authored paragraph that mixes the guide introduction with combat-tutorial language (the moth, willpower, speed). One choice, “I hear you,” sets `alexa_met` and writes journal `alexa` (“She is not a route…”). No seven-flavor wheel.

**This script:** Verbatim prose of Alexa introducing herself at the crossroads and pointing Alex to the Dream Factory (L1537–L1588). No wheel. Prose has the Factory path “to the right” (L1573). The stone in his hand at L1540 is the same stone as the live drawer `found_stone` (ruling R3).

**Verdict: REPLACE TEXT, KEEP MECHANICS.** Keep `alexa_met` and the “not a route” journal flag/id. Do not keep the moth / willpower / speed tutorial inside scene 38.

**Directions (ruling R2):** Scenes 38 and 69 play the prose verbatim. The live hub layout stays (Factory pad north, Palace pad east; `HALL_ALIAS` and the `alexa_again` recap are unchanged). **Note for Bug Triage:** stage the camera or Alexa’s gesture so they match what’s on screen. At 38 the intro camera faces the Factory pad off his right. At 69 Alex comes back from the Factory (north) facing south, which puts the east pad on his left with no change.

**Stone and dream access (ruling R3):** Keep `found_stone` and the drawer. The drawer stone is the same stone he holds at 38; “Clutched something cold and hard… a strange stone” (L1540) plays verbatim (what’s strange is that it glows and speaks). Keep live `sleep_gate` access by default: 38 plays on the first entry, whenever that is, and Act II’s later dream beats (42 onward) are ordered by Act II progress. The 46 surprise survives, because all four live Alexa nodes are dream-side, so she has never spoken outside the dream before “Alexa?!” (L1990).

## Scene 42 — `mirror_gate` (chamber, then floor-4 Mirror Self fight)

**Live (content.ts `mirror_gate`):** Speaker “Mirror.” Short combat prompt. Choices: “Refuse the draft” → `combat` id `mirror`, or “Back up.” Winning the fight sets `mirror_dead`.

**This script / ruling (a):** Scene 42 plays the many-versions chamber (verbatim L1648–L1753), then the **floor-4 Mirror Self boss fight** (three Mirror Selves; the versions merge at prose L1747). Keep live combat id `mirror` and the `mirror_dead` flag **at 42**. Do not move `mirror_dead` to 43: it gates the Memory Palace opening (`dungeon.ts` L2074), the Mom line (`logic.ts` L1571), and objectives (`logic.ts` L595–598).

**Verdict: REPLACE TEXT; KEEP THE COMBAT HOOK AND `mirror_dead` AT 42.**

## Scene 43 — new floor-5 Real Alex hook

**Live:** There is no numbered scene-43 combat node. Real Alex exists in the dungeon as `real-alex` (`dream.ts`, `story:true`) on factory floor 5.

**This script / ruling (a):** Scene 43 is the **floor-5 Real Alex** fight. New combat hook id `real-alex`, owned by the dungeon/combat package. No waking dialogue wheel. The F4 Mirror Self fight and `mirror_dead` stay on 42. L1711 is Real Alex (confirmed, R5).

**Verdict: ADD A NEW COMBAT HOOK AT 43.** Do not reuse `mirror` / `mirror_dead` here.

**Dungeon ruling (user, Oct 25, 2026, 12:14 PM CT; GDD L785–787, L837).** The user’s words: “And both of these floors you only fight the bosses.” Floor 4 is three Mirror Selves; floor 5 is Real Alex. Live `dream.ts` factory floors `[[],[],[],[mirror-self×3],[real-alex]]` already match. This supersedes Canon L221/L261 (4-floor Factory).

## Scene 52 — `anya_room` (Anya’s apartment — private performance)

**Live (content.ts `anya_room`, L749–795):** Two choices, not a seven-flavor wheel. This script has a full seven-flavor v2 wheel (canon Empathetic, verbatim “I won't. Promise.”), a Stay/Leave pop-up (live `popupChoose`, one choice, face values +5/−15), date no-show −15, and the **home gate** Anya ≥ +20 from later_gates v4.3.

**Verdict: REPLACE TEXT, MAP LIVE CHOICES ONTO THE WHEEL, KEEP EXISTING FLAGS, ADD THE FIVE NEW CHOICES AT THE R4 NUMBERS, AND SHIP WITH OR AFTER THE LATER-GATES PACKAGE.**

Live +14 / −6 are scaled build numbers, not raw v2. Implementation should apply raw values, consistent with the Nov 15, 2026 decision.

### 7-flavor and pop-up map (ruling R4)

| Flavor / pop-up | This script raw | Live choice | Live flags | Journal | cha / xp / energy | slot |
|---|---:|---|---|---|---|---|
| Flirt | +0 | *new live choice* | `anya_room_done`; `anya_room` off; `clearDate`. **No outcome flag** (arcVoice falls back to “Testing”). Do not reuse `anya_setlist`. | none (optional ADAPTED journal is not a blocker) | bonus 0, xp 0, energy 0 | `slot` |
| Sigma | −4 | *new live choice* | same envelope; **no outcome flag**. Do not reuse `anya_setlist`. | none | bonus 0, xp 0, energy 0 | `slot` |
| Direct | −7 | “Make it pay” | `anya_room_done`; `anya_room` off; `anya_setlist`; `clearDate` | `anya_single` (“A product”) | none in live | `slot` |
| Deflect | +7 | *new live choice* | same envelope; sets **`anya_played`** (positive answer; she plays). Do not reuse `anya_setlist`. | none | bonus 0, xp 0, energy 0 | `slot` |
| Witty | +4 | *new live choice* | same envelope; sets **`anya_played`**. Do not reuse `anya_setlist`. | none | bonus 0, xp 0, energy 0 | `slot` |
| Aggressive | −10 | *new live choice* | same envelope; **no outcome flag**. Do not reuse `anya_setlist`. | none | bonus 0, xp 0, energy 0 | `slot` |
| Empathetic (canon; also v2 rec) | +10 | “I'll just listen” | `anya_room_done`; `anya_room` off; `anya_played`; `clearDate` | `anya_wrong` (“Unfinished”) | bonus `cha +1`, `xp 16`, `energy −10` (keeps the live reward) | `slot` |
| Stay (pop-up; canon path) | +5 | live `popupChoose` (one choice) | — | — | — | — |
| Leave (pop-up) | −15 | live `popupChoose` (`countLeave`; scene ends) | — | — | — | — |
| Dismiss | 0 | no change (v2 audit D) | — | — | — | — |

`anya_setlist` and its “Stalled” line (“You asked the song to pay”) stay on Direct only. Do not treat 52 as a first meeting.

### Gate enforcement and Anya unhook (ruling R1)

- **Ship 52 with or after the later-gates package.** `GATES_ENFORCED.home` must include `anya` in that release, and `riley` once 65 ships. Live today has `GATES_ENFORCED = {}` (endings.data.ts L252); `gateEnforced()` only feeds the Bonds panel and does not turn Alex away.
- **Below the gate, use the v4.3 turn-away:** 3 lines, **0 affinity**, no no-show, **no retry**. It is a turn-away, not a block. Sets `anya_home_done` + `anya_home_turnaway`, and also `anya_room_done`, `anya_room` off and `clearDate`, so the **invite closes and nothing reopens**. Scene 53 is skipped; 54 plays its variant. The phase is skipped as if it happened, and the story continues (user, Nov 22, 2026, 1:58 PM CT). The route is not shut.
- **`MEET.anya`** (content.ts L1913–1918) must stop pointing at `anya_room`. Point it at **scene 4**, Anya’s first meeting. Act I v4.2b already proposes the scene-4 hook (`attendScene(save, 4, ["anya"])` plus `anya_met`, `WCD_Act1_script.v4_2b.md` L178). Until scene 4 is live, `anya_1` (scene 1 thread) keeps setting `anya_met` as it does now.
- **`anya_2`** (content.ts L1333–1360): keep it as the delivery channel for the scene-50 invite.
  - Replace `incoming` with prose L2134 verbatim: “Hey, Alex. You free tonight? Got something I want to show you.”
  - Keep one accept reply that sets `anya_room`.
  - **Remove both affinity effects (+8 / −6) and the “Make it commercial” branch.** These are outside the v2 scores. The +8 would pad Anya’s +20 home-gate check at 52. The GDD probe “entered at +14”, quoted in the `endings.data.ts` L248 comment, is this effect. Precedent: Act I v4.2b stripped affinity and lockouts from the scene-1 phone threads.
  - Open it in scene order (after 50, or in 50’s slot when 50 is skipped), not on `dayMin: 3`. If 50 is skipped, this package still delivers L2134 before 52.
- **arcVoice / objective / `anya_later`:** keep the mechanics and the flag keys. “Changed” (`anya_played`) and “Stalled” (`anya_setlist`) still describe wheel outcomes. Rewrite the “Turning” line and the objective as labeled ADAPTED lines, anchored to L2134 and L2185 (third floor, incense, guitar), so “Argyle / don’t clap / don’t ask it to pay” is no longer the only story. `anya_later` (L792–795) contradicts nothing, so keep it. This is release-package work for BT, not a blocker for the script handoff.

**ADAPTED live copy (anchors L2134, L2185):**

- Turning (replaces content.ts L2488): “She asked him over tonight. Third floor, incense in the doorway, a guitar on her shoulder. She still hasn't named anyone else.” (ADAPTED)
- Objective (replaces logic.ts L576–577): “Anya's third-floor walk-up. Incense, and a guitar. She has something she wants to show him.” (ADAPTED)

## Scene 66 — map onto live `lily_chocolate` (not new content)

**Live (`content.ts` L674–697, routed at L2012 after `lily_date_done` if not `lily_chocolate_done`):** Labels “Take the piece” and “I'm okay, thanks”; flags `lily_chocolate_done` / `lily_chocolate_taken`.

**This script:** The scene-66 chocolate *is* that live node. Offered once only. Accept +5 Lily and restores 25% of max DE (single-use story item); refuse −5 Lily; does not clear Shaken. If `lily_chocolate_done` is already set, 66 plays with no chocolate beat. If 66 is skipped, no later chocolate by text (no item, no +5/−5, no DE). The skip-table line is superseded in this package; the shared skip table was not edited.

## Scene 69 — Memory Palace approach

Plays verbatim prose, including L3014, now correctly Alexa’s: “Remember, Alex, the palace isn’t here to help you…”. See ruling R2 for the camera note (east pad on his left as he faces south).

## What this package does not replace

Dungeon floors, moth, items, and Dreamage stay with the combat/dungeon work, except for the two combat hooks named above. Scene 65’s Riley home gate is new versus live and is specified in later_gates v4.3 (reused, not rewritten here). `GATES_ENFORCED.home` must include `riley` once 65 ships, in the same later-gates release.
