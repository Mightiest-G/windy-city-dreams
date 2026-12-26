# WCD Act II v1.1a — changes from v1.1

New files in `/workspace/research/wcd-scenes/act2_v1_1a/`. The v1 package in `../act2_v1/` and the v1.1 package in `../act2_v1_1/` were left untouched. Official WCD source docs and later_gates v4.3 were not edited.

Source review: `/workspace/research/release-gate/wcd_act2_v1_1_review.md`.

**Q1 is settled.** User, Nov 22, 2026, 1:58 PM CT: below the gate she turns Alex away, that phase is skipped as if it happened, and the story continues. There is no make-up, and the route is not shut. Nothing is shut.

## Per-fix status (v1.1 review requests)

| Fix | Review item | Status | What v1.1a does |
|---:|---|---|---|
| 1 | Scene 69 L3014 is Alexa; widen the speaker validator | **Done** | L3014 (“Remember, Alex, the palace isn’t here to help you…”) is Alexa; LOC re-keyed to `LOC_S069_ALEXA_LINE_08`. The vocative check now catches mid-line names (`(^|[.!?…]\s+|,\s*)Name,`) and runs on lines, wheel options, reactions, chocolate lines and variants. After the rebuild it found nothing else. L1711 remains Real Alex (R5, confirmed). |
| 2 | LIVE L39: quote the Oct 25 words exactly | **Done** | LIVE now quotes the user exactly: “And both of these floors you only fight the bosses.” (GDD L785). |
| 3 | Flag live `anya_2` +8/−6; apply ruling R1 | **Done** | LIVE flags the +8/−6 as outside the v2 scores; the +8 would pad Anya’s +20 gate at 52 (the GDD probe “entered at +14” is this effect). R1 is written in full: 52 ships with or after the later-gates package; v4.3 turn-away (0 affinity, 53 skipped, invite closed, no retry); `MEET.anya` pointed at scene 4; `anya_2` kept as the delivery channel with prose L2134, no +8/−6, no “Make it commercial” branch, opened in scene order; arcVoice, objective and `anya_later` kept, with ADAPTED Turning and objective lines anchored to L2134 and L2185. |
| 4 | Stale text: CHANGES Q1; scene-65 MD “Help + Stay” | **Done** | This file states Q1 is settled (Nov 22: turned away, the phase skips, and the story continues; nothing shut). The scene-65 script line now reads “canon path: Help (one choice)” (MD L683). Live-tree path updated to `wcd-rc7-city-fix3`. |

## Rulings R1–R6

| Ruling | Status |
|---|---|
| R1 Scene 52 with or after later-gates; v4.3 turn-away; MEET.anya → scene 4; anya_2 as L2134 channel without +8/−6; keep arcVoice / objective / anya_later with ADAPTED Turning and objective | Applied in LIVE, gate flags (`flags_fail_also`: `anya_room_done`, `anya_room` off, `clearDate`), and `ANYA_LIVE_ADAPTED` |
| R2 Scenes 38 and 69 play verbatim prose; live hub layout stays; BT stages the camera so Alexa’s gesture matches the screen | Applied in LIVE and README |
| R3 Drawer stone is the same stone he holds at 38; keep live dream access by default | Applied in LIVE and README |
| R4 Five new `anya_room` choices: raw 0/−4/+7/+4/−10, no bonus/xp/energy, plus slot and the same done/clear-date flags; Deflect and Witty set `anya_played`; the others set no outcome flag; don’t reuse `anya_setlist` | Applied in the LIVE 7-flavor table |
| R5 L1711 is Real Alex | Confirmed; left as `real_alex` |
| R6 Deferring the 57 and 64 variants is OK | Kept as deferred in the BT handoff; does not block |

## Checks (all passing)

See `build_output.v1_1a.json`. 0 errors, 0 warnings, 28 checks true, including L3014 as Alexa, the widened vocative check, canon Riley 69.0, the 61-row TSV, L2509, mixed lines, 19 dangling commas, combat hooks 42=`mirror` / 43=`real-alex`, `lily_chocolate` mapping, `route_graph.py check` ok, `loc_keys.py check` 756 keys / 0 issues, and route coverage acyclic with 0 edges not on a complete path (15,925,248 start→end paths).
