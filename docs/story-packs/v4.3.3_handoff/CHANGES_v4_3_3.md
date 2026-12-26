# WCD later-gate turn-away: v4.3.3 delta (changes from v4.3.2)

**GM review of v4.3.2: text changes only (Nov 29, 2026, CT, America/Chicago).** Copied from v4.3.2 into a new folder. v4.3, v4.3.1, and v4.3.2 are left untouched. Nothing was sent to any agent. Canon docs were not edited. Mechanics (skips, scoring, route) are unchanged from v4.3.2.

## Applied (GM review L1–L4, N5 vs R6)

1. **L1.** Dropped the 140/143/144 Lily replacement lines (`LOC_S140_LILY_AFTER_TURNAWAY_01`, `LOC_S143_LILY_AFTER_TURNAWAY_01`, `LOC_S144_LILY_AFTER_TURNAWAY_01`). After the 138 bridge, canon 138–144 plays as written: Lily stays at Alex's after 138 either way. Loc keys fall from 50 to 47.

2. **L2.** The 138 bridge **replaces** the canon opening line (prose L5246, "I just needed to see you. Being alone is…"); the canon opening does not also play. New text: "I know I said I couldn't the other night. I just needed to see you anyway. Being alone is..." (`LOC_S138_LILY_BRIDGE_01`)

3. **L3 / N6.** Anya later-talk turn-away line is now: "The song is still unfinished. I didn't let you in last time. The chair can wait." (`LOC_S052_ANYA_LATER_AFTER_TURNAWAY_01`). Canon anya_later is kept on the pass path.

4. **L4.** Olivia 286 softened line (only when both 197 and 205 were turn-aways) is now GM's alternative: "Don't make a thing of it. I told you to go. Twice. You came back anyway. That's… noted." (`LOC_S286_OLIVIA_AFTER_TURNAWAY_01`)

5. **N5 supersedes the earlier R6 ruling** (`anya_setlist` now off on Leave). Direct + Leave therefore shows no "Stalled." The approved Act II build still sets `anya_setlist` on Direct + Leave; that behaviour is dormant while scene 52 is on hold, and is to be fixed in the future 52 build. The same note is in `/workspace/research/wcd-scenes/act2_v1_1b/CHANGES_v1_1b.md`. Checksums for `CHANGES_v1_1b.md` and `wcd_act2_script.v1_1b.json` were added to `/workspace/research/wcd-scenes/act2_v1_1b/SHA256SUMS`.

## HANDOFF (Dec 5, 2026, 4:01 PM CT, America/Chicago)

GM approved v4.3.3 for handoff to Bug Triage. This folder is a copy of v4.3.3; the original v4.3.3 is left untouched.

The user signed off on all five lines on the card "Are these five lines okay?", answering "Approve all five lines as written". Every `pending_user_okay` / `needs_user_signoff` marker for these keys was flipped to `status: user_approved` and `needs_user_signoff: false`, with `approved_by`: user, card 'Are these five lines okay?', answer 'Approve all five lines as written'. The pending list/count is cleared (`pending_user_okay_count` is 0, `pending_user_okay_keys` is empty). Shipped loc text was not changed.

The five lines, now user approved:

1. The 138 bridge: "I know I said I couldn't the other night. I just needed to see you anyway. Being alone is..." (`LOC_S138_LILY_BRIDGE_01`)
2. The 286 line: "Don't make a thing of it. I told you to go. Twice. You came back anyway. That's… noted." (`LOC_S286_OLIVIA_AFTER_TURNAWAY_01`)
3. The N6 line: "The song is still unfinished. I didn't let you in last time. The chair can wait." (`LOC_S052_ANYA_LATER_AFTER_TURNAWAY_01`)
4. Lily 214 line 2: "Tonight it doesn't feel like a thank-you. It feels like a habit." (`LOC_S214_LILY_TURNAWAY_02`)
5. The 54 Alexa line: "Don't flatter yourself. I just needed a break from watching you get a door shut in your face. It was nauseating." (`LOC_S054_ALEXA_AFTER_TURNAWAY_01`)

`anya_single` is already in the approved Act II build and is not pending a new okay.
