# Windy City Dreams: Game Design Document (scenes 1–77 milestone)

**Status:** Draft for review, written 2026-10-04.
**Milestone this document scopes:** story scenes 1–77, Act I through the end of Act II (scope set by user direction, reported via Game Master on Oct 11, 2026). The design must stay ready for Act III onward. The code in the zip is "the current playable build (Act I plus the start of Act II)": waking Act I content (scenes 1, 2, 3 relocated and 7 of 1–37) and the Dream Factory up to the Mirror Self (about scenes 38–42). The test-session length is not set. The Oct 4 estimate of 20–30 minutes (Playtest Feedback agent, team chat) is superseded by one AI browser run on Oct 12, 2026 (Appendix M.7): about 24 minutes to a second Mirror loss without reaching the end, so expect over 30 minutes to the end card. That is one AI run, not tester data. Release scope beyond scene 77 is part of open question 1.
**Machine-readable copy:** `docs/gdd.json` holds the pillars, features, budget and blockers so the cut pass can be re-run with `cut_pass.py`.
**Source rule (user instruction, 2026-10-04):** the Bible and the user's design sheets are the design source, and they beat the build. The sheets cover the 291 story beats, the enemy book, specials and status effects, and story bosses. Where the user's own sources disagree with each other, this document lists the conflict and does not resolve it (Appendix E.6, open question 5).

**Canon update (2026-10-11, user decision, reported via Game Master, Oct 11-12, 2026):** `docs/WCD_Canon_Rulings.md` is now the new canon with section 13, the dialogue flavor wheel. Its header line still reads "Document date: 2026-10-05" (L2); the user's date for this version is 2026-10-11. Sections 7 and 9 are absent from the file (headings run 1–6, 8, 10–13). The previous docs copy is kept at `docs/sources/WCD_Canon_Rulings_pre-s13.md`. Earlier wording follows. *(2026-10-05)* `WCD_Canon_Rulings.md` ("Canon §n") overrides conflicting sheets and the build. `WCD_Story_Prose.txt` (full prose) is also in `docs/` and is optional flavor reference. The stats, enemy, boss, status and dungeon-floor detail now lives in `docs/WCD_Stats_and_Dungeons.md`. That file is the main deliverable for Alex's stats, every enemy and boss, and the dream-dungeon rooms. Where this GDD's older sections (Appendices C, E and open-question references to questions 3–7) disagree with canon, canon wins; section 12 shows which questions canon closed.

**Batch-2 update (2026-10-11):** a second source batch is copied read-only into `docs/sources/batch2/` with a manifest (`MANIFEST.md`). It adds a longer `WCD_Canon_Rulings.md` (Canon §§10–12), `WCD_Map_Hierarchy.md`, `WCD_Build_Transfer_Checklist.md`, `WCD_WakingWorld_Asset_Assignment.md`, four chat transcripts, a project summary, an earlier GDD PDF by someone else, and art files. Appendices F to L cover them. Canon cites below, "Canon §n", mean the newer file for §10–12 and either copy for §§1–8 (they are byte-identical). Chat cites use the copied transcript and its line number. Chat statements are **reported**: the build zips they describe are not on this box.

## How to read this document

- **Bible Lnn** cites a line in `docs/WCD_Master_Design_Bible.md`, an unchanged copy of the user's Master Design Bible. The Bible is the design intent.
- **Beat n** cites a numbered beat in `docs/WCD_Story_Beats.txt`. **Enemy Book pN**, **Specials pN** and **Bosses pN** cite a page in `WCD_Enemy_Book.pdf`, `WCD_Specials_and_Status.pdf` and `WCD_Story_Bosses.pdf`. Each PDF has a `.txt` beside it, extracted with `pdftotext -layout`, and "Lnn" after a page refers to that `.txt`. Every page extracted text, and none of the PDFs contain images, so the extraction is complete.
- **file.ts Lnn** cites the code under `src/game/` (the zip's own docs call it "the Act I build"; this GDD calls it "the current build", see section 1.1). The code is the source of truth for what the build does today. **README** means `WINDY_CITY_DREAMS.md`, which ships beside the code.
- **Finding** marks something a teammate observed. **Proposal** marks a suggested change that nobody has made yet. Each one names the teammate it came from. "Lead review" is the review included in the task brief. "GDD author" marks my own checks and suggestions.
- Wherever the Bible and the build disagree, the disagreement is recorded in Appendix A with citations on both sides. Per the source rule above, the Bible and the user's sheets are the design source, so the build is the side expected to change.
- Numbers come from the Bible, the code, or a teammate's measurement. Where a number would be needed and none exists, the document says so rather than inventing one.
- Appendix C lists the build's current working values (stats, formulas, costs, enemy blocks). They are not the user's design. Appendix C.8 lists what the user's sources still do not specify. Appendix D covers the story beats. Appendix E covers enemies, bosses, statuses and the scale mismatch between the sheets and the build.

---

## 1. Working title and fantasy

**Working title:** *Windy City Dreams* (Bible L5). The genre is a narrative RPG with dating-sim elements (Bible L6).

**Fantasy:** You are Alex, 25, living in his parents' Bronzeville basement. By day you try to show up for a compact, specific Chicago and the people in it. By night you go through a crack in the wall and refuse the false stories a dream world tells about you (Bible L18).

In the current build the title screen frames the opening as "Act I · The Mundane" (overlay.tsx L133), which matches the Bible's name for Act 1 (Bible L80). That is the Bible's name for Act 1 only; the build's Dream Factory content is Act II.

### 1.1 Story structure: scenes per act, and what the current build is

Checked against `WCD_Story_Beats.txt`: the act headings and scene numbers match the approved ranges exactly (291 scenes, numbered 1–291 with no gaps). Settings come from the scene headings in that file. **Renumbered to 292 (user decision, reported via Game Master, Oct 11-12, 2026):** the user approved a new scene 184, "String arena — Lily's nightmare boss form", inserted after scene 183 (Amber's nightmare). It replaces canon's "183b" idea. Old scenes 184–291 shift +1, so old 291 is now 292. The beats file is not edited; the derived list is `WCD_Scene_List_292.txt` (new number, old number or "new", act, heading). Canon and `WCD_291_Scene_Dialogue_Assignment.txt` still use the old numbers and "183b". Scene numbers in this GDD are the new numbers; the old number is shown where it helps.

| Act | Title in the beats file | Scenes | Count | Heading at | Realm or setting |
|---|---|---|---|---|---|
| I | Alex gets pulled into everyone's lives | 1–37 | 37 | Beats L1 (scenes L4–L220) | Real world only. No dream scene and no Dream Factory. |
| II | The Dream Factory and Alex's first major inner battle | 38–77 | 40 | Beats L231 | Dream Factory (38–46, including the Mirror chamber at 42–43), then waking scenes, then the Memory Palace (68–77) |
| III | Alex tries to balance everyone | 78–100 | 23 | Beats L482 | Real world |
| IV | The Conscious Labyrinth | 101–119 | 19 | Beats L628 | Labyrinth dream (101–119), waking scenes between |
| V | Anya, Olivia, Amber, and Riley | 120–164 | 45 | Beats L750 | Real world |
| VI | Jess is framed | 165–172 | 8 | Beats L1028 | Real world |
| VII | Sarah's political crisis | 173–190 (beats file 173–189, plus new scene 184) | 18 | Beats L1084 | Real world, then the Nightmare Realm (178–190; new scene 184 is Lily's nightmare) |
| VIII | Returning to the women | 191–216 (beats file 190–215) | 26 | Beats L1194 | Real world (wakes at 191) |
| IX | The final crisis | 217–255 (beats file 216–254) | 39 | Beats L1358 | Real world, then the fight with Death (229–255) |
| X | Recovery and a new life | 256–293 (beats file 255–292) | 38 | Beats L1600 | Hospital and the real world |

No discrepancy between the approved ranges and the beats file for the original 291. After the renumber the ten counts are 37, 40, 23, 19, 45, 8, 18, ~~25~~ 26, 39 and 38, which sum to ~~292~~ **293** (checked against `WCD_Scene_List_293.txt`; new scene 192, user decision, Oct 18, 2026 (via Story Editor)).

**The Mirror Self is a Dream Factory boss in Act II (scene 42), not an Act I boss.** Act I (scenes 1–37) is all waking. The Dream Factory starts at scene 38 ("Dream World crossroads", Beats L237), and the Mirror chamber is scene 42 (Beats L261), with Real Alex at 43, the Reality door at 44 and white light at 45. This follows the beats file; approved Oct 11, 2026 via Game Master.

**The current playable build (Act I plus the start of Act II).** The zip's README and code call it "the Act I build" (README L73: "Act I ends at the first dream fight"). It is not Act I. It plays only scenes 1, 2, 3 (moved to a laundromat) and 7 of Act I, then Act II scene 38 (crossroads and Alexa), scenes 39–41 compressed into one factory floor, scene 42 (one Mirror Self) and an early version of 46 (the stone). Scenes 43–45 are not built. The code ends at the Mirror (logic.ts L86–88). This GDD says "the current build" and keeps the name "Act I build" only where it quotes the code or README. Details are in Appendix D.2 and the README mismatch is in Appendix B.6.

**Act I scenes the build skips (33 of 37):** 4–6 and 8–37 (every scene except 1, 2, 3 and 7), which include Anya's bar gig (4), Jess's first workout (5), Sarah's community meeting (10), the Fancy restaurant (12) and the exhausted reflection that closes the act (37) (Beats L22, L28, L58, L70, L220). Appendix D.2 and D.3 list them by woman.

### 1.2 Story source and current scope (scenes 1–77)

- **Story source (item 1, user direction, reported via Game Master on Oct 11, 2026):** the game's story scenes are built straight from `WCD_Story_Beats.txt`: 10 acts. The beats file has 291 scenes; with the new scene 184 (user decision, reported via Game Master, Oct 11-12, 2026) the game has 292: I 1–37, II 38–77, III 78–100, IV 101–119, V 120–164, VI 165–172, VII 173–190, VIII 191–216, IX 217–255, X 256–293 (293 scenes since the new scene 192, user decision, Oct 18, 2026 (via Story Editor); the beats file now has 292 beats). This matches the table in section 1.1. Scope 1–77 and the realm locks (Nightmare Realm from 178) are unaffected.
- **Current scope (item 2, user direction, reported via Game Master on Oct 11, 2026):** Act I through the end of Act II, scenes 1–77. The design must stay ready for Act III onward. **Decided.** The earlier question of whether the first playable stops at scene 37 or includes the Dream Factory is answered: it includes it, up to scene 77.
- **292 scenes and dialogue (user decision, reported via Game Master, Oct 11-12, 2026):** new scene 184 (Lily's nightmare boss form) makes the game 292 scenes; scenes 1–77 are unaffected. **Now 293 scenes (User decision, Oct 18, 2026 (via Story Editor)):** new scene 192 "Street — Jess's call: cleared" (Act VIII, skippable; Jess's Act VIII repair gate); old 192–292 shift +1 (`WCD_Scene_List_293.txt`; the 292 list is kept). The culprit who planted the drugs stays a mystery. Every waking dialogue wheel has seven flavors (section 4.1), and the dialogue spec is `WCD_Dialogue_Spec.md` (section 4.2).
- **Hard rule (item 3, user direction, reported via Game Master on Oct 11, 2026):** the Dream Factory is not accessible until scene 38 or later. The same rule applies to each later realm: no realm opens before its first scene (Memory Palace 68, Labyrinth 101, Nightmare Realm 178). See section 7 and Appendix K row 30.

**What scenes 1–77 need** (counted from the beats file; the per-scene table is Appendix N):

| Need | Count for scenes 1–77 | Notes |
|---|---|---|
| Scenes | 77 | 60 waking, 17 dream (Beats L4–L471) |
| Waking scenes with a Bible anchor | 37 of 60 | 21 distinct anchors of the Bible's 36 (Bible L128–163): 1–3 and 5–22. The laundromat (anchor 4) is not used by any scene in this range. This mapping is the GDD author's reading of the scene headings |
| Waking scenes with no Bible anchor | 23 | Scenes 10 (community meeting), 15, 17, 21, 28, 29, 30, 32, 33, 34, 35, 36, 47, 49, 51, 54, 55, 57, 58, 62, 63, 67 and 77: buses, the parents' kitchen and house, bedrooms, training areas, meeting rooms, an indie bar, the helicopter flight and car ride (Appendix N) |
| Dream spaces | 2 | Dream Factory (scenes 38–45, entered from the crossroads at 38) and Memory Palace (scenes 68–76, entered from the crossroads at 68). Scenes 46 and 77 are the awakenings in a bedroom or basement, so they are waking by their headings, although the GDD's earlier D.1 grouped 46 with the Factory |
| Canon dream rooms in those two spaces | 28 rooms, 71 regular enemies before bosses | Dream Factory 3 + 4 + 5 + 3 = 15 rooms and 3 + 11 + 20 + 6 = 40 enemies; Memory Palace 3 + 4 + 4 + 2 = 13 rooms and 4 + 10 + 14 + 3 = 31 enemies (Canon §11; Stats doc G.3; computed). The story has only 8 Factory scenes and 9 Palace scenes, so one scene covers more than one room |
| Bosses | 3 boss entries (3 stat blocks), plus 1 ally | Mirror Selves (scene 42), Real Alex (43), Puppetmaster (73–76); Lily's Light Form `lily_light` is an ally, not a boss, at scene 75 (Canon §4; Stats doc E.1) |
| Women who appear | All seven | Scenes headed with her name: Riley 9, Lily 8 (including scene 75 in the dream), Amber 7, Anya 8, Jess 7, Sarah 5, Olivia 1 (scene 67). 45 scenes in all. The build has dates for 3 of the 7 (Riley, Lily, Amber) |
| Realm locks | Dream Factory from 38, Memory Palace from 68 | The Labyrinth (101) and Nightmare Realm (178) are outside this scope but must stay locked |

**What the current build covers, and what it does not.** It plays scenes 1, 2 (partial), 3 (relocated to a laundromat) and 7 (partial) of the first 37, which is 4 of 37, and the Factory up to the Mirror: scene 38, scenes 39–41 compressed into one floor, and one Mirror Self for scene 42. Anything else in 1–77 is not built: 33 of the first 37 scenes, Real Alex (43), the Reality door and white light (44–45), the awakening (46, only an early stone pickup), scenes 47–67 (dinner, bus rides, Anya's apartment, the failed pitch, Jess at the door, Sarah's office, Riley's place, Olivia's call), and the entire Memory Palace and Puppetmaster sequence (68–77). That is about 9 of 77 scenes touched. The build also lets the player reach the Factory on Day 1 night, which the hard rule forbids (open conflict, Appendix K row 30).

## 2. Three pillars

The Bible lists four pillars (Bible L21–24). The design-document rules used here cap pillars at three, and each pillar has to be something a playtest can fail. The three below are the Bible's first three pillars rewritten as testable statements. **The rewrites are proposals (GDD author).** The Bible's wording stays the intent.

1. **Show up.** *Bible L21: "Presence is a valid win, not only saving everyone."* Test: every date and every dream door offers a "show up" option that the game rewards, and every refusal is recorded with a consequence the player can see. The pillar fails if playtesters cannot say what happened when they bailed. Current-build status: largely met. The sincere date choices give the most affinity and XP (content.ts L353–369, L415–431, L465–481), the bail choices cost affinity, and skipping the dream writes a journal entry and increments `avoidCount` (logic.ts L147–157).
2. **No correct route.** *Bible L22: seven distinct lines, none declared correct.* Test: no relationship line is required to finish an act, and playtesters do not converge on one "right" date. Current-build status: partly testable. Only three of the seven women have a date (README L37; content.ts L773–859), so the test can only cover Riley, Lily and Amber. Playtest Feedback already asks which date players want more of.
3. **Psychological dream combat.** *Bible L23: winning a fight is rejecting a false story about the self.* Test: players describe a fight as rejecting a story, not as a dice roll, and their waking choices visibly change how the fight goes. Current-build status: at risk. The writing frames the fights this way (content.ts L333–343), but Mechanic Researcher found that the Mirror Self result comes down to dice luck (Appendix B).

**Held fourth pillar.** *Bible L24: Chicago is compact and specific, and travel stays short.* Under the three-pillar cap this is a cut candidate for the current milestone. It is not removed from the Bible. In Act I travel is a menu on the L map (overlay.tsx L296–337), so there is not yet a walkable city to test it against. Whether it stays a pillar depends on the launch scope (open question 1).

## 3. Non-goals for this milestone

These are things the current build does not do. The README lists them as not finished, and the code confirms each one. They are listed so nobody expects them in a short test session. They are not a launch decision. The story scope for this document is scenes 1–77 (section 1.2), so several of these items (the other women's dates, the Memory Palace) are in scope for the story even though the build lacks them.

- A walkable 22.5 km² city (Bible L232). The current build has one Bronzeville block plus six rooms and two dream spaces (types.ts L4–12).
- Story content from Acts 2–10 (Bible L81–89), endings (Bible L65), free roam, Challenge mode and Dreamscape mode (Bible L60–62).
- Dates, apartments or later nights for Anya, Jess, Sarah and Olivia (README L74). Their phone threads answer once and then wait (content.ts L624–759).
- The five locked districts as real places. Their `open` functions return false (content.ts L820, L829, L838, L847, L856).
- A wardrobe or mix-and-match clothes. Alternate outfits are whole replacement bodies (README L60–66, L76).
- Facial animation. The meshes have no mouth or eyelid loops (README L45).
- Cloud save, accounts and multiplayer. Saves live in browser `localStorage` under `wcd-save-v1` (store.ts L285; README L25).

## 4. Player fantasy and verbs

The player is a reluctant, basement-bound young man whose small acts of showing up are counted. The Bible's character sheet for Alex is at Bible L101.

**Waking verbs in the current build**

| Verb | How it works today | Source |
|---|---|---|
| Walk | Tank controls. W/S or arrows set throttle and A/D turn the body. | world.tsx L251–269 |
| Interact / Talk | E or the Talk button uses the nearest valid object within 1.85 units. | logic.ts L708–720 |
| Text | Each of the seven women has one phone beat with two or three replies. | content.ts L513–760 |
| Travel | The L map lists nine districts; four can be entered. | content.ts L773–859 |
| Work | A once-a-day corner-store shift pays $48, costs 28 energy and 8 XP, and advances the slot. | content.ts L223–246 |
| Let the hour pass | Costs 8 energy and moves to the next slot. Not allowed at night. | logic.ts L164–170 |
| Sleep | Starts a new day with full energy. | logic.ts L136–162 |
| Spend a point | One stat point per level, spent in the journal. | store.ts L230–236; logic.ts L36–66 |

**Dream verbs in the current build** (logic.ts L297–354)

| Act | What it does |
|---|---|
| Strike | Physical attack, ATK against DEF. |
| Focus | Costs 4 heat. Attack with HIT+1, INT-based attack against RES. |
| Guard | Takes 0.4× damage on the enemy's next hit and restores 2 heat. |
| Weave | Costs 6 heat. Chance to stun the enemy for one turn. |
| Stone | Spends one dreamstone to heal a flat 16 HP. |

The Bible's planned dream verbs are wider. It describes exploration, environmental puzzles, Dream Weaving that reshapes paths and bridges, Dream Synthesis and Time Distortion (Bible L44–51). See Appendix A.

### 4.1 Dialogue flavor wheel (seven flavors, scored; user decision, Oct 12, 2026)

**Rule (user decisions of Oct 12, 2026, relayed via Game Master; source `docs/WCD_291_Scene_Dialogue_Assignment_v2_scored.txt`, "v2", read-only):** every waking dialogue wheel has **seven** choices, one per flavor: **Flirt, Sigma, Direct, Deflect, Witty, Aggressive, Empathetic** (seven flavors: Canon §13; user decision, Oct 11-12, 2026, still stands).

1. **Nothing is ever locked.** All seven flavors are pickable in every waking dialogue scene. There is no dimming, no stat gate and no −8 lock (v2 policy 5, audit A).
2. **Scored ranking.** Each scene ranks its seven flavors for each woman in focus, using each value exactly once: **+10, +7, +4, 0, −4, −7, −10** (v2 "Affinity scoring"). Any flavor can be the best one, including Aggressive (v2 audit C). One flavor is picked per scene; its score is the affinity change with that woman. Group scenes keep a separate map per woman (v2 audit F, I).
3. **Optional pop-ups, separate from the wheel,** in flagged scenes only: **Stay +5, Help +10, Leave −15.** Dismissing a pop-up changes nothing (v2 audit D). In group scenes they apply only to the women involved (v2 audit F).
4. **No-show.** No-showing a date or scheduled personal meeting costs **−15** with that woman; showing up earns no bonus. Not for work meetings, public events, group scenes or dream/combat scenes unless the game flags them as a date (v2 audit E).
5. Combat and dialogue still never share a wheel (Canon §12). Dream combat and nightmare boss scenes, including scene 184, use the combat wheel (v2 policy 9, audit G). **Boundary, Gift, Justify and Accept collateral stay separate extras**, not flavors (v2 "Separate extra" lines; Canon §12, §13). **The user's dialogue v2 (User decision, Oct 12, 2026) supersedes canon §13's hit/miss/lock wheel, including the −8 lock/miss and the +5 hit (Canon §13 L319).** v2 itself gives the extras' values: Accept collateral −15 (v2 L944), Boundary +5 (v2 L995, L1129), Justify −10 (v2 L1460); scaling in 7.1(i).
6. v2's per-scene scores and recommended choices are a design layer, **not canon** (v2 policy 6, audit B). v2 gives a one-line flavor key and per-woman personality guidance (v2 "Flavor key", "Character-level personality guidance").

**Replaced canon rules** (kept for the record; each is *superseded by user decision, Oct 12, 2026*):
- Canon §13 hit/miss/lock outcomes: **hit +5 on top of showing up, miss +0, lock −8 with a story flag**; "the wheel dims flavors the scene cannot use". *superseded by user decision, Oct 12, 2026*.
- Canon §12 waking-wheel values that the pop-ups replace: Stay "+5 if the scene was promised", Leave "no gain; leaving a promised scene early is −8", and dimming illegal options on the waking wheel (the dream wheel's dimming is unchanged). *superseded by user decision, Oct 12, 2026*.
- **Global rules:** Deflect never hits on Jess or Sarah; Sigma never hits on Lily or Anya; Aggressive never hits on anyone. *superseded by user decision, Oct 12, 2026*.
- **Per-woman rules** (Canon §13, new 293 numbers (renumbered, Oct 18; canon §13 updated by Story Editor); canon's old numbers in brackets). Each is *superseded by user decision, Oct 12, 2026*; v2's personality guidance still uses them as ranking hints:
  - **Riley.** Hit: Flirt, Witty, Sigma. Miss: Empathetic early. Lock: Aggressive, and any "be careful" Direct on a stunt scene (2, 11, 16, 31, 146). After the video (152–154), Empathetic and Boundary hit; Flirt locks.
  - **Amber.** Hit: Direct, Sigma. Miss: Witty. Lock: Aggressive, and Flirt in any investor scene (7, 12, 28, 50, 57, 98, 130). After the collapse (201–202 [199–200]), Empathetic hits. Accept collateral remains the −15 flag. *(Clarified Oct 18, 2026: the per-woman hit/miss/lock rules above are superseded, but the −15 stands: v2, the user-approved dialogue spec, defines "Accept collateral is a −15 affinity flag" (v2 L944, L1512). It is separate from the pop-up Leave −15 and the no-show −15 in items 3–4.)*
  - **Lily.** Hit: Empathetic, Deflect, light Witty. Miss: Sigma. Lock: Aggressive, and Direct about her failures (3, 8, 13, 18, 26, 136–138). After 136, Empathetic is required. Flirt hits only in 89–90 and 133–134.
  - **Anya.** Hit: Witty, Empathetic, Deflect. Miss: Sigma. Lock: Aggressive, and Direct that calls the band a hobby (4, 9, 20, 29, 52). Direct hits only when the subject is Stefan (158–164, 208 [206]).
  - **Jess.** Hit: Direct, Sigma. Miss: Flirt, Witty. Lock: Aggressive that tells her to quit, and Deflect on a training scene (5, 15, 21, 25, 36, 80). After the frame (165–172), Empathetic hits.
  - **Sarah.** Hit: Direct, Empathetic. Miss: Flirt early, Witty. Lock: Aggressive, and Justify in 187–188 [186–187] and 195–196 [193–194]. Flirt hits only after the election (266–268 [264–266]).
  - **Olivia.** Early (status texts, 67, 95–96): Flirt and Sigma miss; Direct about money locks. Later (197–199 [195–197], 205–206 [203–204], 286 [284]): Direct and Empathetic hit. Aggressive locks in every Olivia scene.
- **Flavor tones TBD / stat ties undefined:** closed. v2 supplies the flavor key; decision 1 rules out stat gates.

**What it replaces in the build.** The build's dates offer three choices: a sincere one, a playful one and a bail (content.ts L348–509). Every node offers at most 3 choices and every phone beat 2 or 3. None has seven, none uses flavors, and the build has no Stay/Help/Leave pop-up or no-show penalty. (The build's Mom "Five more minutes" −8 and burnout −6 are energy/affinity values in Appendix C, not the old lock.)

| Where in the build | Count | Choices per item | Gap to seven |
|---|---|---|---|
| Dialogue nodes (content.ts L102–511) | 22 nodes | 8 have 0, 4 have 1, 6 have 2, 4 have 3 (Mom and the three dates) | 4 to 6 short on every node that offers a choice |
| Phone replies (content.ts L513–771) | 7 beats, 18 replies | 3 beats have 2 replies, 4 have 3 | 4 or 5 short |

### 4.2 Dialogue spec (`WCD_Dialogue_Spec.md`)

**Source (Oct 12, 2026):** `docs/WCD_291_Scene_Dialogue_Assignment_v2_scored.txt` (v2, read-only) replaces `WCD_291_Scene_Dialogue_Assignment.txt` (legacy, read-only) as the dialogue spec (user decision, Oct 12, 2026, relayed via Game Master). **`docs/WCD_Dialogue_Spec.md`** was regenerated from v2 by script: one row per woman in focus with all seven scores, the pop-up flag (Stay/Help/Leave) and the no-show flag. The old H/M/L/U table is backed up at `/workspace/tmp/WCD_Dialogue_Spec.md.before-v2dialogue`.

- **Coverage:** v2 has all ~~292~~ **293** scenes, in the 293 numbering (headings match `WCD_Scene_List_293.txt` for all 293; Story Editor, Oct 18). ~~**179**~~ **180** scenes have a seven-flavor wheel, with ~~**340**~~ **341** woman-in-focus entries (~~2,380~~ 2,387 cells; new scene 192 = Jess, Empathetic +10 canon); the legacy spec had 339. Scene 184 (Lily's nightmare) is a boss scene with no wheel.
- **Each-value-once check:** every entry uses +10, +7, +4, 0, −4, −7, −10 exactly once, names all seven flavors, and scores its recommended choice +10. **0 violations in 340 entries.**
- **Pop-ups:** 107 scenes carry an optional pop-up (77 of them offer Help). **No-show rule:** 27 scenes (3, 8, 9, 12, 29, 52, 53, 65, 89, 90, 93, 99, 121, 133, 134, 155, 164, 214, 215, 267, 268, 282–287; renumbered, Oct 18, matching the 27 date-flagged rows of the 293 skip table), each "if flagged in-game as a date".
- **Best flavor:** Aggressive is allowed to be best but is never +10 in v2; it scores +4 or higher in 38 entries (Riley 3, Amber 7, Lily 3, Anya 4, Jess 7, Sarah 8, Olivia 6). Per-woman counts are in the spec.
- **Legacy legend and counts, *superseded by user decision, Oct 12, 2026*:** H = +5, M = 0, L = −8, U = unsettled, † = context lock, U¹/U², and the undefined H\* (Lily Witty, 50 uses) and H! (Lily Empathetic from 136, 36 uses). **The 925 U items are resolved**: each now has a v2 score. The old per-woman and per-act H/M/L/U tables are removed from this section (kept in the backup).
- **Affinity balance needs a rerun.** Mechanic Researcher's affinity sim (Riley reaches 90 by scene 33 and 100 by scene 65; `/workspace/research/other-game/mechanics-review/notes.md` L203) used the old hit +5 / miss 0 / lock −8 rules and the old 0–100 range (**Superseded (User decision, Oct 12, 2026): affinity is now −500 to +500 (section 7.1).**). Under v2, one scene can move affinity −10 to +10, plus a pop-up (−15 to +10) and a −15 no-show, so that result is stale and the sim needs a rerun. Not rerun here.

## 5. Core loop

The Bible states the loop as waking schedule and relationships, dream exploration and fights, and choices that write personality, skills and endings (Bible L27–29). In the current build that plays out at three scales.

- **30 seconds:** walk to a person or object, read a short line, pick a choice. The choice changes some mix of affinity, a stat bonus, energy, XP, money and a journal note, all through one effect function (logic.ts L174–221).
- **5 minutes:** one time slot. Reply to a text, which may set a date flag. Take the L to the date and pick how to show up. The date costs 12 energy and advances the slot (content.ts L358–361). Alternatively, work the shift for money and XP.
- **Session (over 30 minutes to the end card, from one AI browser run on Oct 12, 2026, Appendix M.7; not tester data):** Day 1 starts on the street (content.ts L941). The player checks the basement computer, finds the warm stone in the drawer, answers texts, keeps or misses dates, and at night goes through the crack. At the crossroads Alexa introduces the dream, and the player fights the Glitch Moth. After sleeping, the Mirror Self waits in the factory. Defeating it sets `mirror_dead`, which ends the content the current build has (logic.ts L86–88). That is not the end of Act I: Act I is scenes 1–37, all waking, and the Mirror Self is a Dream Factory boss in Act II (scene 42, section 1.1).

## 6. Camera and control feel

The camera follows behind Alex and does not steer him. Dragging orbits it up to 1.1 radians either side, and it eases toward its target each frame. It sits closer and lower indoors and further back in dreams (world.tsx L274–326). The camera has no collision check in that code, so it can pass through walls. Movement uses tank controls at a fixed walk speed, and touch screens get a virtual joystick (overlay.tsx L71–125). The README lists only W/A/D (README L43), but the code also accepts S, the arrow keys and the M/L, J and P hotkeys (world.tsx L254–257; overlay.tsx L519–526), as Mechanic Researcher noted. The Bible targets PC first, then PS5, then mobile with simplified controls (Bible L8). Detailed input and camera work belongs in a separate input-and-camera pass.

## 7. Fail, restart and win

| State | Bible intent | Current build |
|---|---|---|
| Burnout | Too many obligations in one day locks a scene and drops affinity (Bible L32). | If an action costs more energy than Alex has, or he waits with less than 8, he is sent to the basement at night with 18 energy. Every pending date loses 6 affinity and is cancelled (logic.ts L106–134, L164–170, L174–178). The phone beat has already been answered, so a cancelled date cannot be re-invited in Act I. |
| Avoidance | Refusing the dream door stalls the act (Bible L33). | Sleeping without dreaming while the moth is alive increments `avoidCount` and writes a journal line (logic.ts L147–157). The Mirror cannot be reached until the moth is beaten (logic.ts L686–694), so the act does stall, but `avoidCount` changes nothing except the journal wording. |
| Betrayal flags | Hard gates, not flavor (Bible L34). | Not present in the current build. |
| Dream Factory lock (hard rule, user direction, reported via Game Master on Oct 11, 2026) | The Dream Factory is not accessible until scene 38 or later. Realms open only when the story reaches their first scene. | The current build opens the crossroads from the basement bed on any night and lets the player reach the Factory and fight the Mirror Self on Day 1 night, before scene 38 (logic.ts L686–694; content.ts L255–263; the Oct 11 playthrough saw this, Appendix M). Conflict recorded in Appendix K row 30. |
| Combat loss | Not specified in the Bible. | Alex wakes in the basement with 18 less energy and a journal entry. The fight resets to full HP and can be retried the same night (store.ts L251–269; logic.ts L591–598). |
| Win (Dream Factory) | The Bible lists Mirror Selves, then Real Alex, with the Reality door as a choice, not a health bar (Bible L200). The boss sheet gives the Mirror Self ("The Peanut Gallery") as several fractured Alexes who grow stronger as each mirror breaks. Real Alex is a three-phase fight, and defeating him shatters the mirror chamber (Bosses p1 L3–22). The beats then send Alex through the Reality door into white light (beats 42–45). | Defeating one Mirror Self sets `mirror_dead` and gives 40 XP, +1 Willpower and a stone (logic.ts L356–369). The objective line then reads "The small mirror is down." There is no Real Alex and no Reality door. The Mirror Self is a Dream Factory fight (beat 42, Act II), so beating it does not end Act I. |
| Wins other than HP 0 | Five boss entries are won by something other than damage, or partly so: the Conscious Core ("accepting past failures rather than pure damage", Bosses p1 L33–34), the What-If trio ("weak to acceptance-based mechanics", p2 L74), Nightmare Sarah ("honesty rather than pure force", p4 L152–153), Death's Judge ("reject the false accusations", p5 L195–196), and Death's final form, which needs Alexa's sacrifice (p5 L204–206). Bug Triage raised this; the GDD author checked each line. | The code can only win a fight at enemy HP 0 (logic.ts L346–351). |

### 7.1 Endings and affinity scale (**User decision, Oct 12, 2026** (relayed via Game Master))

**(a) 25 endings.** **User decision, Oct 12, 2026** (relayed via Game Master): there are 25 endings: a good, a neutral and a bad ending for each of the seven women (21), plus TRUE, LOSER, SIGMA and LONER.

**Superseded by this decision (old text kept):**
- Bible L64–65: "At least ten. Axes are relationship set (solo, one partner, several, none), skill emphasis, and whether Alexa is understood as a sacrifice rather than a tool. Bad ends exist for avoidance and for winning by becoming the nightmare." *Superseded: 25 endings (User decision, Oct 12, 2026).*
- Canon L205: "Her ending slide (was 90) needs the Good band, ≥ +290" (current canon wording; ≥ +290 is the Good band, User decision, Oct 18, 2026) and Canon L315: "…Locks her Good ending (was "90 ending")." *Superseded: per-woman endings are now good/neutral/bad on the −500..500 scale (User decision, Oct 12, 2026); ~~bands TBD in (d)~~ current bands: per-woman Good ≥ +290 (User decision, Oct 18, 2026), Bad ≤ −150 (User decision, Oct 18, 2026 (via Game Master); ~~Proposal (Mechanic Researcher), not locked~~), TRUE ≥ +320 for all seven (User decision, Oct 13, 2026); see (c1).*

| # | Ending | Trigger (decided wording) | Threshold / detail |
|---|---|---|---|
| 1–3 | Riley: good / neutral / bad | Per-woman ending | ~~TBD; Proposal bands in (d)~~ **Good ≥ +290 (User decision, Oct 18, 2026); Neutral between; Bad ≤ −150 (User decision, Oct 18, 2026 (via Game Master))** (locked bands: L203, (c1) L235, Canon L205; stale TBD row flagged in `/workspace/research/release-gate/wcd_wheel_bonds_1129_review.md` L36) |
| 4–6 | Amber: good / neutral / bad | Per-woman ending | ~~TBD; Proposal bands in (d)~~ **Good ≥ +290 (User decision, Oct 18, 2026); Neutral between; Bad ≤ −150 (User decision, Oct 18, 2026 (via Game Master))** (locked bands: L203, (c1) L235, Canon L205; stale TBD row flagged in `/workspace/research/release-gate/wcd_wheel_bonds_1129_review.md` L36) |
| 7–9 | Lily: good / neutral / bad | Per-woman ending | ~~TBD; Proposal bands in (d)~~ **Good ≥ +290 (User decision, Oct 18, 2026); Neutral between; Bad ≤ −150 (User decision, Oct 18, 2026 (via Game Master))** (locked bands: L203, (c1) L235, Canon L205; stale TBD row flagged in `/workspace/research/release-gate/wcd_wheel_bonds_1129_review.md` L36) |
| 10–12 | Anya: good / neutral / bad | Per-woman ending | ~~TBD; Proposal bands in (d)~~ **Good ≥ +290 (User decision, Oct 18, 2026); Neutral between; Bad ≤ −150 (User decision, Oct 18, 2026 (via Game Master))** (locked bands: L203, (c1) L235, Canon L205; stale TBD row flagged in `/workspace/research/release-gate/wcd_wheel_bonds_1129_review.md` L36) |
| 13–15 | Jess: good / neutral / bad | Per-woman ending | ~~TBD; Proposal bands in (d)~~ **Good ≥ +290 (User decision, Oct 18, 2026); Neutral between; Bad ≤ −150 (User decision, Oct 18, 2026 (via Game Master))** (locked bands: L203, (c1) L235, Canon L205; stale TBD row flagged in `/workspace/research/release-gate/wcd_wheel_bonds_1129_review.md` L36) |
| 16–18 | Sarah: good / neutral / bad | Per-woman ending | ~~TBD; Proposal bands in (d)~~ **Good ≥ +290 (User decision, Oct 18, 2026); Neutral between; Bad ≤ −150 (User decision, Oct 18, 2026 (via Game Master))** (locked bands: L203, (c1) L235, Canon L205; stale TBD row flagged in `/workspace/research/release-gate/wcd_wheel_bonds_1129_review.md` L36) |
| 19–21 | Olivia: good / neutral / bad | Per-woman ending | ~~TBD; Proposal bands in (d)~~ **Good ≥ +290 (User decision, Oct 18, 2026); Neutral between; Bad ≤ −150 (User decision, Oct 18, 2026 (via Game Master))** (locked bands: L203, (c1) L235, Canon L205; stale TBD row flagged in `/workspace/research/release-gate/wcd_wheel_bonds_1129_review.md` L36) |
| 22 | TRUE | Romance all the women and make the right choice, matching the story's ending | TBD; Proposal in (d). Unlocks NG+ (presumed; pending user confirmation, O.8(f)) |
| 23 | LOSER | 365 days pass with nothing significant done | "Significant" TBD; Proposal in (d) |
| 24 | SIGMA | Focus on self, money and status through side quests and jobs done well until reaching $300k; relationships secondary | Check timing TBD; Proposal in (d) |
| 25 | LONER | Spend the days in the dream world, leaving or not showing up to dates and events | Thresholds TBD; Proposal in (d) |

**(b) Affinity range.** **User decision, Oct 12, 2026** (relayed via Game Master): affinity runs from **−500 to +500** per woman. This replaces canon's 0–100 with start 10 (Canon §6 L190/L192), the build's −20..100 clamp (logic.ts L195; Appendix C.6) and the 25/50/75/90 thresholds (Canon L205); those are marked superseded where they appear in this document (sections 4.2, 12 Q2 and Q4, B.7, C.6). The dialogue v2 per-scene scores are **unchanged** by the decision: +10/+7/+4/0/−4/−7/−10 per scene, pop-ups Stay +5 / Help +10 / Leave −15, no-show −15 (section 4.1). A rescale may therefore be needed; (c) checks.

**(c1) Proposal (Mechanic Researcher) — primary (Game Master request, Oct 12, 2026).** Source: `/workspace/research/other-game/mechanics-review/notes.md` L482–557 (script `sim/affinity_500.py`, L484).
- Per-woman multiplier m = 380 / (10 × her beats), so always picking the best flavor lands exactly +380 for every woman (notes.md L502):

| Woman | Beats (notes.md L490–496) | m = 380/(10×beats) |
|---|---|---|
| Riley | 57 | 0.667 |
| Amber | 49 | 0.776 |
| Lily | 50 | 0.760 |
| Anya | 50 | 0.760 |
| Jess | 45 | 0.844 |
| Sarah | 47 | 0.809 |
| Olivia | 42 | 0.905 |

- Pop-ups count half before m: Stay +2.5, Help +5, Leave −7.5 (notes.md L503).
- Bands: ~~**Good ≥ +320**~~ **per-woman Good ≥ +290 (User decision, Oct 18, 2026 (via Game Master); was Game Master ruling, Oct 13, 2026 (not a user decision))**, **Bad ≤ −150 (User decision, Oct 18, 2026 (via Game Master)), Neutral between**. TRUE stays at +320 for all seven ((e)). The user's −500..+500 range is unchanged; canon's 90-of-100 slide becomes Good (notes.md L504).
- MR's results: best + pop-ups 473–500 (only Amber touches +500, at scene 292, now 293); best only +380; second-best only +266 (Neutral); random play about −19 to −29 (Neutral); worst + Leave −500 (notes.md L506–516).

**Difference from the GDD author analysis in (c).** Same basis for beats and pop-ups: all 292 scenes, the same 340 woman-beats and per-woman pop-up counts (notes.md L484, L490–496; matches the counts in (c)). The differences: MR clamps at ±500 in his raw table (so it reads 500/−500 rather than +670..+850 / −855..−1,080), does not apply the −15 no-show because no scene is date-flagged yet (notes.md L554), and applies a pop-up to every dialogue woman in a scene when it names none (upper bound, L553). The GDD author's (c) is unclamped, adds the no-show on the 27 flagged scenes, and scores pop-ups on the per-row column. Both agree ±500 is reachable raw; MR's scaling evens out the 42–57 beat spread so every woman has the same +380 ceiling for flavors.

**(c) Reachability (Proposal (GDD author); alternative to (c1)).** Computed from `WCD_Dialogue_Spec.md` (all 292 scenes): max = +10 per scene in focus plus the best pop-up (Help +10, else Stay +5); min = per scene the lower of (−10, plus Leave −15 if a pop-up) and the −15 no-show where flagged.

| Woman | Scenes in focus | Pop-up scenes | No-show scenes | Max | Min |
|---|---|---|---|---|---|
| Riley | 57 | 34 | 4 | +850 | −1,080 |
| Amber | 49 | 36 | 2 | +815 | −1,035 |
| Lily | 50 | 36 | 8 | +780 | −1,045 |
| Anya | 50 | 32 | 7 | +760 | −980 |
| Jess | 45 | 31 | 1 | +720 | −915 |
| Sarah | 47 | 32 | 4 | +745 | −960 |
| Olivia | 42 | 29 | 1 | +670 | −855 |

±500 is reachable for every woman over the full game with the current scores (the tightest is Olivia, +670 / −855), so **no upward multiplier is needed**. **Proposal (GDD author), alternative to MR's (c1):** keep a ×1 multiplier and clamp at ±500; a perfect player hits +500 at about 59–75% of her scenes (500 ÷ max), leaving late-game headroom. If the user prefers that only a perfect run touches the caps, an alternative is ×0.6 (Olivia max 402, Riley 510), not recommended because it shrinks every per-scene feedback number. Within the current scope (scenes 1–77) the caps are not reachable, which is expected. ~~Old canon gains (show up +5, help +10, etc., Canon L194–198) are outside the v2 wheel and are not rescaled here.~~ *Updated Oct 18, 2026: canon §6 now marks show up +5 and Help +10 as superseded by v2 (show up 0, Help pop-up +10; Canon L195–196). The remaining canon extras are scaled in 7.1(i).*

**(d) Status of the special endings: BLOCKED pending user rulings** (from Mechanic Researcher's feasibility notes, `/workspace/research/other-game/mechanics-review/notes.md`):
- **Per-woman Good band: +290 (User decision, Oct 18, 2026 (via Game Master); earlier Game Master ruling, Oct 13, 2026 (not a user decision); was ~~+320~~). TRUE stays +320 for all seven.**
- **TRUE:** *fully defined (User decision, Oct 13, 2026 (via Game Master)): sacrificing Alexa to Death (scenes 253–255 (renumbered, Oct 18), (e)) plus all seven women at ≥ +320; reachable on the canon path via the canon-pick bonus ((g), User decision, Oct 13, 2026 (via Game Master)).* **BLOCKED (earlier text kept)** on the group-scene conflicts: 30 scenes have several women and in 29 their best flavors disagree, so with one shared flavor per scene TRUE is just out of reach (Riley 306, Lily 320, Anya 312 vs Good +320) (notes.md L520–523). MR fixes: per-woman picks in group scenes, count canon Gifts, or a TRUE threshold of 300 (L523).
- **SIGMA:** *see 7.2(f) (jobs and side quests, User decision, Oct 13, 2026 (via Game Master)): still unreachable on the user pay scale; fix proposed; Appendix K row 51.* **BLOCKED (earlier text kept)** on the $300k economy gap: canon pays $50 per shift (L527); 365 × $50 = $18,250, and every build slot is $73,000; $300k needs about $822/day, so it is not reachable with documented pay (L530–531).
- **LONER: BLOCKED** on which scenes are dates and which are optional: no doc says waking scenes are skippable (L533–536); skipping every dialogue leaves each woman at 0 = Neutral, not Bad (L537).
- **LOSER:** *the sleep time-skip (7.2(e), User decision, Oct 13, 2026 (via Game Master)) makes 365 days reachable; skip rules proposed; Appendix K rows 52–53.* **BLOCKED (earlier text kept)** on the day counter and what counts as "significant": no doc gives a calendar length or days per scene (L539–541).

**TBD items: fallback proposals if the user wants defaults (Proposal (GDD author); not user decisions; per-woman bands superseded as primary by MR's +320 / −150 in (c1)):**
1. ~~**Per-woman bands on −500..500:** good ≥ +250; neutral −99..+249; bad ≤ −100~~ *superseded: per-woman Good ≥ +290 (User decision, Oct 18, 2026), Bad ≤ −150 (User decision, Oct 18, 2026 (via Game Master); ~~Proposal (Mechanic Researcher), not locked~~), (c1). Old text:* (only for women Alex has met; Amber's Accept collateral, Canon L315, forces her neutral-or-bad).
2. ~~**TRUE requirement:** every woman ≥ +250~~ *superseded by User decision, Oct 13, 2026 (via Game Master): all seven ≥ +320 plus the Alexa sacrifice ((e)).* Old text: (her good band) at the final scene, plus the right choice in (e).
3. **LOSER "significant":** day 365 is reached with none of: a woman at ≥ +100, the story past scene 77 (end of Act II), or $50k earned. 
4. **SIGMA $300k check:** checked at the end of each in-game day; the first day money ≥ $300k with no woman at ≥ +250 triggers it (or at day 365 if reached later).
5. **LONER thresholds:** at least 50% of days spent mainly in the dream world, or 10 or more no-shows/leaves of dates and events (−15 rules).
6. **Priority when several qualify — LOCKED (User decision, Oct 18, 2026 (via Game Master)): TRUE > SIGMA > LONER > LOSER > per-woman ending.** **Per-woman rule 'anyBand' — LOCKED (User decision, Oct 18, 2026 (via Game Master)):** when no special ending applies, the woman with the highest affinity gets her own ending at whatever band she is in (Good, Neutral or Bad). Ties go to the woman Alex met first. First meetings (`WCD_Scene_List_292.txt`; all mandatory in `/workspace/story-health/wcd-scene-skip-table.md` L5–33): Riley 2, Lily 3, Anya 4, Jess 5, Amber 7, Sarah 10, Olivia 30 (her phone call, "first talk"). Tie order: Riley > Lily > Anya > Jess > Amber > Sarah > Olivia. ~~The per-woman pick (… ties to the woman whose route scene came last) stays a Proposal (GDD author); the tie rule is still open (Story Editor Q4).~~

**(e) "The right choice": User decision, Oct 13, 2026 (via Game Master) — sacrificing Alexa to Death (scenes 253–255 (renumbered, Oct 18)).** TRUE requires **both** this choice **and** all seven women at **+320 or more**. TRUE is now fully defined. *Earlier candidate analysis (was Proposal (GDD author)) kept below:* No source names a final player choice or a "right" ending (grep of `WCD_Story_Beats.txt` and `WCD_Scene_List_292.txt` for choice/choose/door/decision). Candidates: scene 111 "Plain door — Choosing uncertainty" (Scene list L117; Beats L691–694, Alex picks the plain door over wealth, fame or guaranteed happiness) and the Reality door at scene 44 (Beats L273–282). The beat that matches "the story's ending" and the Bible's Alexa axis (L65, "whether Alexa is understood as a sacrifice rather than a tool") is **scenes 253–255 (renumbered, Oct 18), Alexa enters Death's heart** (beats file 252–254; Beats L1592). Default: the right choice = releasing Alexa into Death's heart understood as a sacrifice, with scene 111's plain door as a secondary condition if the user wants two. The story's own ending (scene 293 "Alex's new family", all seven women) matches TRUE.

**(g) Canon-pick bonus for TRUE (User decision, Oct 13, 2026 (via Game Master) for the rule; sizing Proposal (GDD author), approved by Game Master Oct 13, 2026).** **Ruling (K46):** canon flavor picks give extra affinity, so Story Editor's canon replay path (`/workspace/story-health/wcd-skippable-scenes-and-true-path.md` §3) reaches the TRUE threshold for every woman, including Riley, Jess and Anya. The bonus is kept as small as possible so non-canon play can still reach good, neutral and bad.

**Bug fix, Oct 13, 2026 (reported by Story Editor, confirmed):** in `/workspace/tmp/jobs/true_path.py` the v2 flavor maps were stored under one unnamed key per scene, so in the 30 scenes with several maps every woman was scored on the *last* woman's map (v2's own top pick then scored −7 to −10 for the others). The lookup now keys each map by the woman on the preceding "recommended choice" line, with no fallback to another woman's map. All 292 picks score on their own map. **The values below were recomputed after the fix; they keep the label Proposal (GDD author), approved by Game Master Oct 13, 2026 but need Game Master to recheck them.**

*Sizing:* MR's scaling (c1), pop-ups at half before m, bonus added after m, clamp ±500. **TRUE line used: +320** (MR's Good band; TRUE = all seven ≥ +320, (e)). Output `canon_bonus.json`.

| Path | Riley | Amber | Lily | Anya | Jess | Sarah | Olivia |
|---|---|---|---|---|---|---|---|
| Canon picks | 46 | 44 | 44 | 42 | 38 | 42 | 36 |
| ~~Canon path, no bonus (buggy run)~~ | -15 | 229 | 352 | 160 | 127 | 263 | 340 |
| ~~Canon path, no bonus (fixed, before Jess rescore)~~ | 252 | 381 | 369 | 366 | ~~299~~ | 404 | 340 |
| **Canon path, no bonus (after Jess rescore)** | 252 | 381 | 369 | 366 | **329** | 404 | 340 |
| ~~Per-woman bonus (buggy run)~~ | 7.3 | 2.1 | 0 | 3.9 | 5.1 | 1.4 | 0 |
| **Per-woman bonus per canon pick, +320 (after Jess rescore)** | 1.5 | 0.0 | 0.0 | 0.0 | **0.0** (~~0.6~~, superseded by the front-load) | 0.0 | 0.0 |
| Per-woman bonus at +250 (reference) | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| **Canon + per-woman bonus** | 321 | 381 | 369 | 366 | **329** (~~322~~) | 404 | 340 |
| Canon + flat +1.5 | 321 | 447 | 435 | 429 | **386** (~~356~~) | 467 | 394 |

**Recommended per-woman bonus (recomputed; approved by Game Master Oct 13, 2026, Game Master ruling, Oct 13, 2026 (not a user decision)):** Riley +1.5, all others 0 per canon pick (~~Jess +0.6~~ superseded by the Jess front-load rescore (User decision, Oct 18, 2026 (via Story Editor); v2 scenes 5, 25, 36): Jess's canon path is now 329 without a bonus). Amber, Lily, Anya, Jess, Sarah and Olivia already reach +320 on the canon path without a bonus. Flat alternative: +1.5 for everyone. At the +250 line, no bonus is needed.

*Non-canon check (2000 random runs, seed 1234; per-woman Good ≥ +290 (User decision, Oct 18, 2026 (via Game Master); was ~~+320~~), Bad ≤ −150):*

| Path | Riley | Amber | Lily | Anya | Jess | Sarah | Olivia |
|---|---|---|---|---|---|---|---|
| Best (v2 top), none | 364 | 448 | 418 | 388 | 405 | 431 | 412 |
| Best non-canon, none | 297 | 362 | 336 | 303 | 334 | 336 | 338 |
| Random mean (max), none | -20 (132) | -24 (104) | -29 (118) | -24 (131) | -22 (108) | -24 (114) | -23 (122) |
| Worst, none | -422 | -500 | -500 | -456 | -473 | -500 | -482 |
| Best (v2 top), per_woman | 413 | 448 | 418 | 388 | 422 | 431 | 412 |
| Best non-canon, per_woman | 297 | 362 | 336 | 303 | 334 | 336 | 338 |
| Random mean (max), per_woman | -10 (108) | -25 (106) | -30 (110) | -22 (94) | -18 (132) | -25 (107) | -23 (122) |
| Worst, per_woman | -419 | -500 | -500 | -456 | -473 | -500 | -482 |

Result (fixed): best non-canon play reaches Good for 5 of 7 without a bonus (Amber 362, Lily 336, Jess 334, Sarah 336, Olivia 338); Riley (297) and Anya (303) top out at high Neutral unless the player takes some canon picks or v2's top picks (v2-best path: Riley 364, Anya 388). So Good stays reachable for everyone, but for Riley and Anya not entirely off the canon/v2 picks. This was also true before the bonus; the bonus does not change non-canon totals. Random play stays Neutral (no run reaches Good; means −30 to −10). Worst play stays Bad (−419 to −500). The priority order in (d) item 6 is not ruled and stays a Proposal (GDD author) default.

**Rerun against the +290 band (User decision, Oct 18, 2026 (via Game Master); run under the earlier Game Master ruling, Oct 13, 2026 (not a user decision); 2000 runs, seed 1234; with the approved bonus):** best non-canon is **Good for all 7** (Riley 297, Amber 362, Lily 336, Anya 303, Jess 334, Sarah 336, Olivia 338; lowest 297 ≥ 290). Random play stays Neutral: the highest single run is 132 (Jess), far below 290, and no run reaches Good. Worst stays Bad (−419 to −500). Nothing failed and nothing was retuned. *The earlier sentence above that Riley and Anya top out at Neutral applied to the old +320 band.*

**Rerun after the Jess front-load rescore (User decision, Oct 18, 2026 (via Story Editor); v2 scenes 5, 25, 36)** (`true_path.py` reads the current `docs/WCD_291_Scene_Dialogue_Assignment_v2_scored.txt`; 2000 runs, seed 1234; bonus Riley +1.5, others 0). Verified against Story Editor's figures: Jess no-bonus 329 (was 299), end 329 (was 322), bonus now 0, ceilings 405 (v2-best) / 447 (best with flat +1.5) / 334 (best non-canon), random mean −21 (was −18); other women unchanged. **No mismatches.**

| Path | Riley | Amber | Lily | Anya | Jess | Sarah | Olivia |
|---|---|---|---|---|---|---|---|
| Canon + bonus | 321 | 381 | 369 | 366 | 329 | 404 | 340 |
| Best (v2 top) | 413 | 448 | 418 | 388 | 405 | 431 | 412 |
| Best non-canon | 297 | 362 | 336 | 303 | 334 | 336 | 338 |
| Random mean (max) | -10 (108) | -25 (106) | -30 (110) | -22 (94) | -21 (126) | -25 (107) | -23 (122) |
| Worst | -419 | -500 | -500 | -456 | -473 | -500 | -482 |

Best non-canon ≥ +290 for all seven (lowest Riley 297). Random stays Neutral: highest single run 132 (Riley), no run reaches Good. Worst stays Bad (−419 to −500). **Riley's +1.5 is still needed:** her canon path is 252 without it, which is short of TRUE's +320.

**Rerun after the new scene 192 (293 scenes; User decision, Oct 18, 2026 (via Story Editor))** (`true_path.py` and `gates.py` read the 293-numbered v2 sheet, the TRUE-path doc §3 with 341 interactions, and `WCD_Scene_List_293.txt`; 2000 runs, seed 1234; bonus Riley +1.5, others 0). Matches Story Editor's totals exactly: **no mismatches.**

| Path | Riley | Amber | Lily | Anya | Jess | Sarah | Olivia |
|---|---|---|---|---|---|---|---|
| Canon, no bonus | 252 | 381 | 369 | 366 | **338** (~~329~~) | 404 | 340 |
| Canon + bonus (TRUE ≥ +320) | 321 | 381 | 369 | 366 | **338** | 404 | 340 |
| Best non-canon (Good ≥ +290) | 297 | 362 | 336 | 303 | **340** (~~334~~) | 336 | 338 |
| Random mean (max) | −10 (128) | −25 (128) | −29 (115) | −23 (97) | −23 (119) | −24 (127) | −22 (117) |
| Worst | −419 | −500 | −500 | −456 | −481 | −500 | −482 |

All seven at or above TRUE's +320 on the canon path; Jess's bonus stays 0 (338 without it); Riley's +1.5 is still needed (252 without it). Best non-canon is Good (≥ +290) for **all seven**, Jess included (340); random stays Neutral (highest single run 128, Riley/Amber); worst stays Bad. Ceilings for Jess: 414 (v2-best), 457 (best with flat +1.5).

**(h) Alexa Refuse branch at 253–255 (renumbered, Oct 18) — LOCKED: User decision, Oct 18, 2026 (via Game Master)** (drafted by Story Editor; toll in the GDD-author form approved by Game Master Oct 13, 2026). Source: `/workspace/story-health/wcd-alexa-choice-252-254.md` L47–53, L71–80, L108–116, L136–140. Refusing to give Alexa locks TRUE (`TRUE_LOCKED`). Death takes a toll: each woman's **positive** affinity is cut by **15%, rounded toward 0, floored at 0** (locked form; Story Editor's draft L77 cut all affinity), and the dream journal is wiped. The selector then falls through SIGMA > LONER > LOSER > per-woman (L108–111). If nothing qualifies, a **"stays asleep"** epilogue replaces 288–293 as a LOSER text variant, keeping 25 endings (L112–116, L140). **Locked (User decision, Oct 18, 2026 (via Game Master)):** the toll (15% of positive affinity, rounded toward 0, floored at 0; negative affinity untouched); the selector after Refuse, TRUE_LOCKED → SIGMA > LONER > LOSER > per-woman; and the "stays asleep" LOSER variant when nothing qualifies.

**Scope:** this fall-through is the general order with TRUE removed. The general priority is now **locked (User decision, Oct 18, 2026 (via Game Master)): TRUE > SIGMA > LONER > LOSER > per-woman** ((d) item 6), so the Refuse branch simply drops TRUE from it. ~~It matches the general default order … stays open for the user.~~ *(superseded Oct 18, 2026)*

~~**Still open (flag):** "stays asleep" can only fire if the per-woman tier counts Good endings only … Not ruled; open for the user.~~ **Settled by anyBand (User decision, Oct 18, 2026 (via Game Master)): the per-woman tier counts every band.** **Trigger — Game Master ruling, Oct 18, 2026 (user may override):** after Refuse, if **every woman is in the Bad band (≤ −150) after the toll**, LOSER plays as the "stays asleep" variant instead of a per-woman Bad ending. **Reachability (GDD author check): reachable.** The toll leaves negative affinity unchanged (locked form), so a woman's post-toll value equals her pre-toll value when it's negative. The worst path ends at −419 to −500 for all seven (7.1(g) check), all ≤ −150, and the Refuse choice is open at 253–255. It still needs SIGMA, LONER and LOSER not to apply first (locked order). *Superseded analysis (kept):* ~~**Reachability (GDD author analysis): "stays asleep" is unreachable.** It fires only if no woman qualifies at all. Under anyBand, any woman Alex has met qualifies at any affinity. All seven first meetings (scenes 2, 3, 4, 5, 7, 10, 30) are mandatory (`/workspace/story-health/wcd-scene-skip-table.md` L5–33), and the time-skip cannot pass a mandatory scene (7.2(e)), so every run that reaches 253–255 has met all seven. The Refuse toll only scales affinity toward 0 and does not un-meet anyone. **So the locked "stays asleep" LOSER variant can never play under the current rules.** It would only become reachable if a rule ever lets a run end with no woman met, or adds a further condition (for example "every woman Bad"). **Flag for the user:** keep it as dead content, cut it, or give it a trigger.~~

**Story Editor's other Refuse questions, still pending** (`/workspace/story-health/wcd-alexa-choice-252-254.md` L136–140):
1. A canon line for the scripted no-damage end (the wording "Refuse: scripted end, no reward" is **not in canon**; the real canon text is §2 L44 (Hold on is a valid story end), §5 L186 (the fight ends as a story end with no damage dealt and no win) and §6 L207 (ending order after Hold on (Refuse))). Canon is not edited here.
2. Toll size: settled at 15% for all women equally by the lock; "most-loved woman hardest" is not adopted (L137).
3. Can the choice be reversed from a manual save? (L138)
4. ~~The tie rule for the per-woman fallback (L139).~~ **Settled by the user (anyBand, (d) item 6): ties go to the woman met first.**
5. "Stays asleep" as a 26th ending or LOSER text: **settled by the lock as a LOSER variant (25 endings kept)** (L140).
The journal wipe and the no-reward rule (draft L78–79) are part of the locked branch text.

**Toll form (locked, User decision, Oct 18, 2026 (via Game Master); earlier approved by Game Master Oct 13, 2026):** cut 15% of **positive** affinity only, rounded toward 0, floored at 0. Negative affinity is untouched, so the toll never helps a Bad ending.

*Toll check against the +290 band (User decision, Oct 18, 2026 (via Game Master)):* the lowest score that stays Good is **+342** (×0.85 = 290; +341 → 289). Canon path with the bonus → after the toll: Riley 321 → 272, Amber 381 → 323, Lily 369 → 313, Anya 366 → 311, Jess ~~322 → 273~~ ~~329 → 279~~ **338 → 287** (after the new scene 192, Oct 18; still Neutral), Sarah 404 → 343, Olivia 340 → 289. **Amber, Lily, Anya and Sarah stay Good**; Olivia misses by 1; Riley and Jess drop to Neutral (Jess ~~279~~ 287 < +290; she would need ≥ +342). +500 → +425 (Good); Bad scores are unchanged.

*Earlier toll check against the old +320 band (superseded, kept):*
*~~Toll check (Proposal (GDD author) analysis; Good ≥ +320, Bad ≤ −150)~~:*

| Before toll | After 15% toward 0 | Band change |
|---|---|---|
| +500 | +425 | Good → Good |
| +376 | +320 | Good → Good (lowest that survives) |
| +320 | +272 | Good → Neutral |
| −150 | −128 | Bad → **Neutral** |
| −176 | −150 | Bad → Bad (highest that stays Bad) |
| −500 | −425 | Bad → Bad |

On the canon path with the bonus (Riley 321, Amber 381, Lily 369, Anya 366, Jess 322, Sarah 404, Olivia 340), the toll leaves only women at +377 or more in Good: Riley 273, Amber 324, Lily 314, Anya 311, Jess 274, Sarah 343, Olivia 289.

Reading: 15% is a sane size for a "memory toll". It demotes Good women in +320..+376 to Neutral and keeps strong bonds Good. But because it shrinks toward 0, it also **lifts** Bad women in −150..−176 to Neutral, which rewards refusing. Two further points:
- **Suggestion (Proposal (GDD author)):** apply the toll to positive affinity only (floor 0), so it never helps a Bad ending.
- **Gap:** per-woman Neutral and Bad endings always qualify (7.1(a)), so "nothing qualifies" can only happen if the per-woman tier counts only Good endings. The user should say which (K46).

**(i) Canon values from §6/§12/§13, mapped to −500..+500 and v2 — LOCKED: User decision, Oct 18, 2026 (via Game Master)** (~~Proposal (GDD author), pending the user~~): start affinity 0; gates second date ≥ 0, home interior ≥ +20, Act VIII repair ≥ +40 (all "at or above"); Boundary +5×m; Justify −10×m; nightmare rejected without insulting her +8×m; Riley's video −20×m. The gate *scenes* below and the Lily, Olivia and Jess-at-192 items stay Proposals. *(Update: gate scenes, Lily and Olivia are Game Master rulings, Oct 18; Jess's repair gate is now her scene 192, User decision, Oct 18, 2026 (via Story Editor).)* Canon (Story Editor's update, Game Master approved; read only) lists six values as pending (`WCD_Canon_Rulings.md` L192, L197–198, L201, L203, L205, L311, L314). Basis: v2 per-scene raw points (+10/+7/+4/0/−4/−7/−10), MR's per-woman m (c1), pop-ups at half, per-woman Good ≥ +290, Bad ≤ −150 (User decision, Oct 18, 2026 (via Game Master); ~~MR proposal~~), TRUE ≥ +320. **Rule for extras (User decision, Oct 18, 2026 (via Game Master), as part of the ×m values; ~~Proposal (GDD author), pending the user~~):** a separate extra adds its raw value **times the woman's m** (not halved; pop-ups alone are halved because there are ~100 of them, extras fire a few times).

| # | Canon item (line) | Proposed value | Scaling and rationale | Mapping for Story Editor to mark canon |
|---|---|---|---|---|
| 1 | Start affinity after first match, was 10 of 0–100 (L192) | **0** | Midpoint of −500..+500 = Neutral. Every GDD figure (MR c1, 7.1(c), canon-path and non-canon checks) starts from 0, so 0 changes nothing. A proportional +50 would lift random play toward Good. | §7.1(b) range, (c1) bands: start **0** (Neutral) |
| 2a | Second date gate, was 25 (L205) | **≥ 0** | Canon-path cumulative (`/workspace/tmp/jobs/gates.py`) stays near 0 early for Riley (and, ~~for Jess (first above +10 at scene 166)~~ before the Jess rescore, for Jess), because Story Editor's canon picks score low in Acts I–II (`wcd-skippable-scenes-and-true-path.md` ~~L674~~ L676). Any positive gate would block the TRUE route. ≥ 0 = "not hostile". | §7.1(c1): gate **≥ 0** (Neutral band floor of the positive side) |
| 2b | Home interior gate, was 50 (L205) | **≥ +20** | Canon path first reaches +20 at Riley 16, Lily 13, Anya 14, Sarah 27, Amber 78, Olivia 96, Jess 166. Check each woman's home scene against these once Story Editor lists them (flag). | §7.1(c1): gate **≥ +20** (inside Neutral) |
| 2c | Act 8 repair gate, was 75 (L205) | **≥ +40** | Canon path before Act VIII (scene 191): lowest Olivia +44, Riley +56, Jess +57, so all seven pass; random play's 95th-percentile peak before Act VIII is +32..+43, so about 5% of random runs pass. Band-proportional (75/90 × 290 = +242) would fail every canon path before Act VIII. | §7.1(c1): gate **≥ +40** (inside Neutral) |
| 3 | Boundary respected +5 (Riley after the video, Lily after the overdose) (L197, L309) | **+5 raw × m** (Riley +3.3, Lily +3.8) | v2 already sets Boundary +5 (v2 L995, L1129), so the value is the user's; only the ×m scaling is a proposal. | §4.1 item 5: +5 (v2), ×m per 7.1(i) |
| 4 | Justify −10, Sarah's nightmare (L203, L314) | **−10 raw × m** (Sarah −8.1) | v2 sets Justify −10 (v2 L1460); one-time, plus the harder attack pattern (Canon L38). | §4.1 item 5: −10 (v2), ×m |
| 5 | Nightmare rejected without insulting her +8 (L198) | **+8 raw × m** (+5.3 Riley … +7.2 Olivia), once per woman | Not in v2; keeps canon's number on v2's raw scale (between +7 and +10). Seven nightmares, at most +7.2 each. | §6 Gains: +8 raw ×m, 7.1(i) |
| 6 | Riley's posted-video loss −20 (L201) | **−20 raw × m** (Riley −13.3), once | Not in v2; keeps canon's number, twice a worst flavor. One-time story loss. | §6 Losses: −20 raw ×m, 7.1(i) |

**Band and canon-path check:** none of the six moves a threshold. Items 3 and 5 can only add to the canon path (still ≥ +320 for all seven; TRUE kept). Items 4 and 6 apply only off the canon path (Justify is avoided on the TRUE route; the canon route does not post the video), so the canon totals in (g) are unchanged and `true_path.py` needs no rerun. Non-canon reach is unaffected: the extras total at most about ±15 per woman, against the 290 / −150 margins (best non-canon 297–362, worst −419 to −500). Accept collateral −15 (v2 L944) also scales as −15 × m (Amber −11.6) under the same rule.

**Per-woman gate scenes (Game Master ruling, Oct 18, 2026 (user may override); ~~Story Editor inference, Oct 18, 2026; pending the user~~).** The scene IDs come from Story Editor, who inferred them from the 292 scene headings (`WCD_Scene_List_292.txt`); no doc defines them. **Scene IDs renumbered to the 293 list (Oct 18, 2026; `WCD_Scene_List_293.txt`); values rechecked with `gates.py` on the 293 sheet: unchanged.** The affinity is the canon path just **before** each scene, including the approved canon-pick bonus, checked with `/workspace/tmp/jobs/gates.py`. **It matches Story Editor's figures exactly.** **Gates are "at or above"** (≥ 0 / ≥ +20 / ≥ +40), so exactly 0 passes.

| Woman | Second date (≥ 0) | Home interior (≥ +20) | Act 8 repair (≥ +40) | Result |
|---|---|---|---|---|
| Riley | 6 (+8) | 65 (+33) | ~~192~~ 193 (+56) | pass |
| Amber | 12 (+3) | 83 (+23) | ~~200~~ 201 (+76) | pass (home is 83, not 78) |
| Lily | 8 (+7) | 3 (0) ✗ | ~~213~~ 214 (+124) | home fails: her first date (scene 3) is in her apartment |
| Anya | 9 (+8) | 52 (+33) | ~~207~~ 208 (+125) | pass |
| Jess | 15 (**+6**; ~~−5~~) | 166 (**+31**; ~~+6 ✗~~) | **192 (+78)**, her new scene "Street — Jess's call: cleared" (User decision, Oct 18, 2026 (via Story Editor)); ~~none (running total at scene 192: +78; Proposal (GDD author), pending the user)~~ | **pass** (front-load + new scene 192); ~~still no Act VIII repair scene (stays with the user)~~ |
| Sarah | 22 (**0**) | 93 (+53) | ~~194~~ 195 (+89) | pass; second date at exactly 0 (raw 0.0: one Deflect = 0 at scene 10), passes only because gates are ≥ |
| Olivia | 96 (+11) | ~~204~~ 205 (+71) | ~~196~~ 197 (+44) | passes, but home (205) comes after the repair (197); first contacts 30 and 67 are phone calls |

*Proposals (Proposal (GDD author)):*
- **Lily** *(Game Master ruling, Oct 18, 2026 (user may override); ~~Story Editor agrees; still a Proposal (GDD author), pending the user~~)***:** home interior = **scene 134** (bedroom, +77 ≥ +20). Scene 3 stays her first date, not a gate.
- **Olivia** *(Game Master ruling, Oct 18, 2026 (user may override); ~~Story Editor agrees; still a Proposal (GDD author), pending the user~~)***:** the gates are **per-woman checks at their listed scenes**, not a strict sequence, so a home scene after the repair scene is valid. Each check only reads her affinity at that scene.
- **Jess: User decision, Oct 18, 2026 (via Story Editor): Jess fix = (d) front-load her affinity in her early scenes.** Not chosen (struck): ~~(a) add an Act VIII repair beat; (b) exempt her from the repair gate; (c) lower her early gates or exempt her from them~~. ~~**Placeholder:** Story Editor is rescoring Jess's early v2 scenes; the new numbers are pending.~~ **Resolved (Oct 18, 2026):** Story Editor swapped Witty (canon pick) and Sigma in v2 scenes 5 and 25 (Witty +7 / Sigma −7) and 36 (Witty +4 / Sigma −4); Direct stays +10. Their backup of the old sheet: `/workspace/story-health/backups/WCD_291_Scene_Dialogue_Assignment_v2_scored.txt.20261018-121920`. Rechecked with `gates.py`: before scene 15 **+6**, before 166 **+31**, running total at 192 **+78**. **Act VIII repair gate — RESOLVED: User decision, Oct 18, 2026 (via Story Editor):** new scene 192 "Street — Jess's call: cleared" (Act VIII, skippable) is Jess's repair gate; canon-path affinity before it **+78** (≥ +40; `gates.py` on the 293 sheet), +87 after it. ~~Jess has no Act VIII scene, and the user still has to decide how to handle that (Game Master). *Proposal (GDD author), pending the user:* check her repair gate against her running total at scene 192 (start of Act VIII; +78 ≥ +40).~~ *(superseded by the new scene)* *Old text:* **Jess (creative call; Story Editor is taking it to the user; not chosen here):** (a) add an Act VIII repair beat for her; (b) exempt her from the repair gate; (c) lower her early gates or exempt her from them; (d) front-load her affinity (for example a larger early canon-pick bonus or an early scene with a pop-up). Her canon path is −5 before scene 15 and +6 before scene 166, so any of (c) or (d) has to cover both early gates.

**Gate turn-away rule (User decision, Nov 22 2026 1:58 PM CT (via Story Editor's chat; recorded by Game Master)).** The user's words, typed in Story Editor's chat on Nov 22, 2026 between 1:50 and 2:05 PM CT (user speaker id; SE transcript position 246), and also in shared user memory (Nov 22, 1:58 PM CT): "For the turn away rule it is confirmed and when Alex doesn't reach that threshold the women turn him away and the phase skips as of the event occurred in the story continues onto the next events" (`/workspace/research/release-gate/wcd_act2_v1_review.md` L190–191; same words quoted in `wcd_act2_v1_1_review.md` L70 and `/workspace/research/release-gate/wcd_v43_later_gates_review.md` L6). Game Master's reading of those words (Game Master review, not a separate user statement): "Q1 is settled by the user's Nov 22 1:58 PM CT words: the route does not stay shut, there is no make-up, and the story continues" (`wcd_act2_v1_1_review.md` L28). So when Alex is below a woman's home interior (≥ +20) or Act VIII repair (≥ +40) gate (rows 2b–2c above; Canon L205), she turns him away, that phase is skipped as if the event occurred, there is no make-up, her route does not stay shut, and the story continues onto the next events. This supersedes the Nov 15 wording "her route stays shut until affinity rises" (`wcd_act2_v1_review.md` L192–193). Act II effect: none (`wcd_act2_v1_review.md` L196). Scope note: the v4.3 later-gates review says turn-away applies only to the home and repair gates, and the second-date gate stays "skip if below 0" (`wcd_v43_later_gates_review.md` L31). The fail path's details (3 lines, 0 affinity, no no-show, no retry) are Game Master rulings on Story Editor's package, not user decisions (`wcd_act2_v1_1_review.md` L77–79). *LOSER and turn-aways (GM-approved proposal / pending user decision; not a user decision):* Game Master approved, with a flag for the user, that a turn-away calls `attendScene`, so it counts toward LOSER's "attend at least 1 skippable scene"; "If the user wants turn-aways to count as "nothing significant", that is a separate user decision" (`/workspace/research/release-gate/later_gates_review.md` L36, Dec 12, 2026; Game Master's open question to the user at L54: "Should a turn-away count as an attended scene for LOSER? (Ruling 4. Default: yes.)"). **Open (inline):** whether a turn-away counts as an attended scene for LOSER (pending user decision).

**(f) NG+.** The earlier decision says the "right ending" unlocks NG+ (O.8(f)); it is presumably TRUE. **Pending user confirmation.** *Note (Oct 13, 2026): TRUE is now fully defined ((e)); whether it unlocks NG+ is still pending.*

### 7.2 Jobs, promotions, side quests and sleep time-skip (new systems; User decision, Oct 13, 2026 (via Game Master))

Cross-references: 7.1 (a) SIGMA and LOSER rows and 7.1 (d); Appendix K rows 51–53. Script for all numbers: `/workspace/tmp/jobs/sigma_math.py` (output `sigma_math.json`). Canon and source docs are not edited.

**User decisions, Oct 13, 2026 (via Game Master):**
1. **Jobs and promotions.** Act I is the entry-level start. Doing a job well earns a promotion at the start of each act from Act II on. Pay runs from **$50 for a job that takes 1 of the day's 6 phases up to $500 for one that takes all 6**, with jobs in between. Each job is tied to one or more of the seven women; working it well adds affinity with them, scaled to the −500..+500 range (7.1 (b)).
2. **Side quests** pay **$25 plus other rewards in Act I**, and pay rises each act from Act II. Later side quests require certain relationships, money or job status. Rewards can be gifts, money, stat points, or affinity with the related women.
3. **Sleep time-skip.** When Alex is allowed to sleep he can skip weeks, months or the whole year, which makes the LOSER ending (365 days) possible. Skipped days cannot jump past mandatory scenes.

**Superseded by decision 1 (old text kept):** Canon §6 L212 "Job board: one shift $50, burns the next date slot." and L213 "Failing a shift pays $0." *The flat $50 shift is superseded by the $50–$500 phase scale; the $0 for a failed shift is kept as part of the proposal below.* Build value: corner-store shift $48 (content.ts L223–246; section 4 L113), superseded. The six day phases were a chat-only rule (Blender chat L155; Appendix K row 14) and are now a user decision.

#### 7.2(a) Job pay scale (Proposal (GDD author) for the middle values)

| Phases worked | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Base pay | **$50** (user) | $140 | $230 | $320 | $410 | **$500** (user) |

Middle values: linear, +$90 per extra phase (Proposal (GDD author)).

#### 7.2(b) Job list (Proposal (GDD author); grounded in the build, canon and story scenes)

| Job | Tied women | Phases | Open from | Grounding |
|---|---|---|---|---|
| Corner-store clerk | Lily | 1–2 | Act I | Build's corner-store shift (content.ts L223–246; section 4 L113); Lily grocery run (Canon L211) |
| Downtown café barista | Amber | 1–3 | Act I | Café scenes 7, 50, 78, 130 (Scene list L13, L56, L84, L136) |
| Campaign canvasser → staffer | Sarah | 2–4 | Act I | Campaign office 64, Sarah's office 79, café meeting 173 (Scene list L70, L85, L179) |
| Bar and club stagehand (night) | Anya | 2–4 | Act I | West Side bar 4, indie bar 29, club 158–164 (Scene list L10, L35, L164–170) |
| Track and training-facility assistant (morning) | Jess | 1–3 | Act I | Jess's workouts 5, 36 (Beats L28, L214); coach's office 169 (Scene list L175) |
| Garage rigger → gym staff | Riley | 2–5 | Act II | Rooftop challenge 11, Riley's gym 284 (Scene list L17, L290; 293 list) |
| Recording-studio runner | Anya | 3–6 | Act V | Recording studio 160 (Scene list L166); Anya suggests creative work (Beats L330) |
| Design-studio assistant | Amber, Olivia | 4–6 | After the Beats L1642 scene (Olivia joins Amber's company) | Amber's design studio 283 (Scene list L289; 293 list); Beats L1642 |

Gap: no early job is tied to Olivia; her first in-person beats are 95–96 (section 4.2). Proposal (GDD author): Olivia also counts as tied to the café barista job from scene 96 on, if the user wants an early Olivia link.

#### 7.2(c) Doing a job well and the promotion ladder (Proposal (GDD author))

- **A shift is "done well"** when all three hold: it starts in its booked phase; Alex does not burn out during it (build burnout, Appendix C); and the job's one task check passes (for example the till count, a set change, a lap-time log). A failed shift pays $0 (Canon L213, kept). A shift that is completed but not done well pays full and gives no affinity.
- **Pay raise (User decision, Oct 13, 2026 (via Game Master), K51):** +25% of the 7.2(a) pay per rank above 1 (rank 10 = ×3.25).
- **Promotion** happens at the start of each act from Act II if, in the previous act, Alex worked at least 5 shifts and at least 60% of them were done well. Rank goes up by 1 per qualifying act and can never exceed the act number (Act I = rank 1).
- **Ladder** (one per job): 1 Trainee (Act I), 2 Part-timer, 3 Regular, 4 Senior, 5 Lead, 6 Supervisor, 7 Assistant manager, 8 Manager, 9 Senior manager, 10 Partner. Rank sets the longest bookable shift: rank 1 = 2 phases, 2 = 3, 3 = 4, 4 = 5, 5+ = 6 (inside the job's own range).
- **Affinity from jobs** (scaled to −500..+500): +2 per shift done well with each tied woman, capped at +40 per woman per act and +150 per woman over the game. That cap keeps jobs below the per-woman Good band (now +290, User decision, Oct 18, 2026 (via Game Master); was +320) (7.1 (c1)), so dialogue still decides the endings. No affinity loss from jobs.

#### 7.2(d) Side quests (Proposal (GDD author))

- Four side quests per act, each tied to one or two women; each takes 2 phases.
- **Pay curve (User decision, Oct 13, 2026 (via Game Master), K51):** Act I **$25**; from Act II, doubling each act ($25 × 2^(act−1)): I $25, II $50, III $100, IV $200, V $400, VI $800, VII $1,600, VIII $3,200, IX $6,400, X $12,800. A linear alternative ($25, 50, 75, 100, 150, 200, 250, 300, 400, 500) is shown in the math and does not reach SIGMA.
- **Requirements from Act III:** one of: affinity ≥ +100 with the tied woman (≥ +200 from Act VII); money on hand ≥ 10× the quest's pay (an "investment" quest; the money is not spent); or job rank ≥ act − 1.
- **Rewards (one besides the money):** a gift item (counts as the canon Gift, $25 value, +5, once per woman per act; Canon L211, L312; *Gift +5 (applied as +5 × m under the extras rule): User decision, Oct 18, 2026 (via Game Master); ~~Proposal (GDD author), not user-approved~~. Once per woman per act is canon (§6 L211, §12 L312: "Gift $25, +5, once per woman per act"), so it is standing canon, not a GDD proposal; the user's lock covered the +5, and the once-per-act limit stays as canon says.*); 1 stat point; or affinity +5 (Acts I–IV), +10 (V–VII), +15 (VIII–X) with the tied women.

#### 7.2(e) Sleep time-skip (Proposal (GDD author) except where marked)

- **When:** only at Alex's bed, after the last phase of the day, with no promise pending in the skip window (the chat's promise rule: "Sleeping past a missed promise drops the bond", Blender chat L181) ~~and not in the shaken state (Canon L26)~~ (moot: nothing causes Shaken any more; defeat no longer sets it, 11:31 AM CT, and the chocolate no longer clears it, 11:37 AM CT).
- **Options:** 1 week, 1 month, or to day 365 (user: weeks, months or the whole year).
- **Stops:** the skip ends the night before the next **mandatory scene day** (user decision) and before the next promised date or event. **Hook filled (Oct 13, 2026):** `MANDATORY_SCENE_DAYS` = Story Editor's skip table `/workspace/story-health/wcd-scene-skip-table.md` (~~292~~ **293** rows (updated Oct 18, new row 192): scene | act | mandatory/skippable | date/promised/- | note; reasoning in `/workspace/story-health/wcd-skippable-scenes-and-true-path.md` §4). **127 mandatory, ~~165~~ 166 skippable; 27 date-flagged, 34 promised** (recounted from the 293 table, Oct 18: scene 192 is skippable, so mandatory stays 127). Mandatory scenes: 1–5, 7, 10, 30–33, 37–46, 68–77, 101–119, 122–127, 130, 136, 138, 146–148, 150, 152–153, 177–191, 217–256, 264, 288–293 (renumbered, Oct 18). Mandatory per act: I 12, II 19, III 0, IV 19, V 15, VI 0, VII 14, VIII 1, IX 39, X 8. The table gives acts, not day numbers, so the skip stops at the next mandatory *scene* (its day is set at runtime when the scene is scheduled). ~~Until then, every numbered scene counts as mandatory, so the skip can only cross days with no scene.~~ *(interim rule superseded)*
- **Pay while skipping:** $0 (no shifts are worked). Rejected alternative: auto-pay at 50% of the rank's 1-phase shift; it turns SIGMA into a skip exploit.
- **Affinity while skipping (Proposal (GDD author), pending the user; Game Master agrees; K52):** −1 per skipped day with every woman Alex has met whose affinity is above 0, floored at 0, so skipping fades bonds but never makes them hostile. No dream floors run; HP and DE are unchanged.
- **LOSER:** skipped days count toward day 365 (7.1 (a) row 23; "significant" fallback in 7.1 (d) item 3).

#### 7.2(f) SIGMA $300k reachability (Proposal (GDD author); math by script)

**Assumptions (no source gives days per act):** a 365-day year (LOSER's 365 days; the chat's Oct 1 start, Blender chat L181); days split across acts in proportion to the scene count per act (`WCD_Scene_List_293.txt` act column; 293 scenes, about 1.25 days per scene; rerun Oct 18 with VIII = 26); each scene takes 2 of the day's 6 phases, one scene per scene day; sleep and dream floors take no phase; the best possible job every day; 4 side quests per act; spending ignored (an upper bound).

Base case (user pay scale, rank caps above, linear side-quest curve, no pay rise with rank):

| Act | Scenes | Days | Longest shift | Jobs | Side quests | Cumulative |
|---|---|---|---|---|---|---|
| I | 37 | 46 | 2 | $6,440 | $100 | $5,980 |
| II | 40 | 50 | 3 | $11,500 | $200 | $16,960 |
| III | 23 | 29 | 4 | $9,280 | $300 | $25,820 |
| IV | 19 | 24 | 5 | $8,130 | $400 | $33,630 |
| V | 45 | 56 | 6 | $19,900 | $600 | $53,410 |
| VI | 8 | 10 | 6 | $3,560 | $800 | $57,050 |
| VII | 18 | 22 | 6 | $7,760 | $1,000 | $65,090 |
| VIII | 26 | 32 | 6 | $11,320 | $1,200 | $76,890 |
| IX | 39 | 49 | 6 | $17,480 | $1,600 | $95,250 |
| X | 38 | 47 | 6 | $16,660 | $2,000 | $113,190 |

**Result: not reachable.** The perfect-play upper bound is about **$113,190** by day 365 (~~$113,370~~ before the 293 rerun). Even 365 days of 6-phase shifts would pay only $182,500.

**Fix — User decision, Oct 13, 2026 (via Game Master) (K51 approved): +25% pay per promotion rank, side-quest pay doubling each act from $25, SIGMA stays at $300k.** *(was: Fix (Proposal (GDD author); needs the user's OK because it lifts pay above $500 a day):)* a promotion raise of **+25% per rank** on the job pay scale (rank 10 = ×3.25, so a 6-phase day pays $1,625), plus the **doubling side-quest curve** in 7.2(d). Result (293 rerun, Oct 18): **$341,048** at perfect play and **$305,235** at 85% efficiency (~~$341,792 / $305,869~~), reaching $300k in Act X. Other combinations: +20% per rank with doubling quests $314,296 (perfect play only); +25% with linear quests $246,948 (fails). ~~Alternative: keep the user's pay as is and lower the SIGMA target to about $100k (the base bound), which changes the user's $300k.~~ **Rejected (User decision, Oct 13, 2026 (via Game Master)).**

**Rerun with the skip table (Oct 13, 2026; same script, `skip_table_rerun` in `sigma_math.json`).** The model now charges 2 phases only for scenes Alex attends. With the locked K51 settings: attending every scene **$341,248** (perfect) / **$305,405** (85%); a SIGMA player who skips all 166 skippable scenes (127 attended) **$387,012** / **$344,306** (293 rerun, Oct 18; ~~$341,992 / $306,039; $387,262 / $344,518~~). $300k is reached in Act X in every case. The user's flat pay without the K51 raise would give $130,850 even when skipping (for the record). The rerun also books Act I side-quest phases slightly differently (+$200 against the figures above). Skipped dates still cost −15 each (section 4.1), which SIGMA does not penalise.

## 8. Content budget

The "Current build" column counts what is in the code and `public/` folder today. The Bible column is the full-game intent. These are counts, not targets.

| Bucket | Current build | Bible intent | Cut first if over |
|---|---|---|---|
| Playable characters | 1 (Alex) | 1 (Bible L18) | — |
| Romanceable characters written | 7, with phone threads (content.ts L513–760) | 7 (Bible L22) | — |
| Romanceable characters with a date | 3: Riley, Lily, Amber | 7 | dates 4–7 |
| Guide | Alexa, a static model (README L56) | Alexa, voiced (Bible L77, L117) | voice |
| Regular enemy types | 1: the Glitch Moth (content.ts L875–885), which is not in the enemy book | 40, ten per realm, each with a stat block and an Appearance line (Enemy Book p1–7) | later realms |
| Boss entries | 1: the Mirror Self (content.ts L886–896) | 19 entries with 21 stat blocks, because the What-If entry holds three (Bosses p1–5) | realms after Act II |
| Specials and statuses | Stun and guard only (logic.ts L321–335) | 37 special-attack entries and 24 status effects (Specials p1–2 L1–77) | specials of later realms |
| Combat acts | 5 | Not counted in the Bible | — |
| Scenes (build locations) | 8: block, basement, store, theater, laundromat, café, crossroads, factory | 36 waking anchors plus 4 dream realms (Bible L127–170) | second rooms |
| Story scenes in scope (1–77) | About 9 touched of 77 (scenes 1, 2, 3, 7 and 38–42); Act I has 4 of 37 | 77 scenes: 60 waking, 17 dream (Appendix N); the full game is 293 | Scenes 47–67 before scenes 68–77 |
| Waking anchors needed for 1–77 | 4 playable (block and basement, theater, laundromat, café) | 21 distinct Bible anchors (37 waking scenes) plus 23 scenes with no anchor | anchors used once |
| Dream spaces for 1–77 | 1 floor of the Factory, up to the Mirror | Dream Factory (15 canon rooms) and Memory Palace (13 canon rooms) | Memory Palace |
| Bosses for 1–77 | 1 (Mirror Self, one self, HP 52) | Mirror Selves, Real Alex, Puppetmaster, plus the lily_light ally | Puppetmaster |
| Dates for 1–77 | 3 of 7 women | All seven women appear in 45 scenes | dates 4–7 |
| L-map districts | 9 listed, 4 enterable | 9 sides, 180 neighborhoods (Bible L232, L242) | locked districts |
| Dialogue nodes | 22 (content.ts L102–511), at most 3 choices per node | 291 numbered beats; scope is scenes 1–77; every waking dialogue wheel has seven flavors (section 4.1) | follow-up nodes |
| Phone beats | 7 beats, 18 replies | Not counted in the Bible | — |
| Music beds | 2 procedural note loops, street and dream (audio.ts L15–33) | Jazz, blues and contemporary waking music; adaptive ambient dream music (Bible L76) | stingers |
| 3D character files | 17 GLBs: Alex, seven women, seven alternates, Alexa, Mirror (public/models/ready.json) | Not counted in the Bible | alternates |
| High-detail bodies | 3 of 8 (Alex, Riley, Lily). Meshy credits ran out with 4 left (README L78). | Not specified | remaining rebuilds |
| Kit props | 2 GLBs: two-flat, lamp | Modular street kits per side (Bible L242) | — |
| Dream rooms (canon) | 0 | 77 critical-path rooms across 24 floors (Canon §11; computed: 15 + 13 + 16 + 21 + 12 = 77), plus one optional empty side room per floor | later realms |
| Map content | One block | 9 sides, 180 neighborhoods (45 unique, 135 supporting), 25 story pins (Map L5, L78–256) | locked districts |
| Unity track | None in the current-build zip | A 704 MB early Unity 6 player (not on box) and 119 recovered scripts (Appendix F) | the Unity rebuild |
| Street NPCs | 4 capsule placeholders (world.tsx L123–136, L541–554) | Not counted in the Bible | — |

## 9. Systems in and out for this milestone

**In the current build today:** four-slot days with energy and burnout; seven stats with point-buy levelling; affinity with bond labels; money; a journal with Notes, Bonds and Stats tabs; phone threads; the L-map district menu; date-scene outfit swaps; turn-based dream combat with five acts; browser saves.

**Present but not connected to anything (findings, Mechanic Researcher):** affinity is displayed and lowered by burnout, but no choice, scene or district checks it. Money is added and displayed, but nothing costs money. The `burned_*` flags and `avoidCount` are written but never read for gameplay. The `failNode` field exists in the choice type (types.ts L37) but no code uses it (GDD author check).

**Proposed for this milestone (each is a proposal, credited):**
- Fix the logged logic bugs before the playtest. *Proposal, Bug Triage.* Bug 1 is backed by the Bible's burnout rule (Bible L32), as Mechanic Researcher's correction points out.
- Use the Mechanic Researcher's simulator as the first gameplay test. *Proposal, Build Log Reviewer.*
- Rebalance the Mirror fight and its retry rules, add real gates for affinity and money, and rebalance the move set. *Proposals, Mechanic Researcher.* These are framed against both the build and the Bible's planned systems in Appendix B.
- The team's latest proposals (a one-use "truth" action, a slot-cost loss rule, gameplay tests, a playtest run log, and a portrait and sheet swap) are in Appendix B.7. Bug Triage asks that the Weave round-counter bug be fixed before any balance work.

**Out for this milestone:** everything in section 3, plus the Bible's grid inventory, icon skill tree, radial menu and accessibility options (Bible L70–71); status effects (Bible L193–197); level scaling (Bible L179–191); Dream Weaving as traversal, Dream Synthesis and Time Distortion (Bible L47–50); weather that changes dates (Bible L54); and voices (Bible L77). Each is recorded in Appendix A, and the cut list ranks them.

### 9.1 Dream combat balance: Option C (**User decision, Oct 12, 2026** (relayed via Game Master))

**Pending re-check under grid combat (section 9.2, User decision Oct 18, 2026); values not struck.**

**Scale decision: live build scale (User decision, Nov 22 2026 9:03 AM CT (direct); user's words: "Chose live").** The user was asked whether the GDD's stat and combat tables should use the story sheets' scale or the live game's scale, and answered "Chose live". The GDD's stat and combat tables are therefore restated on the live build's scale (what `/workspace/wcd-rc7-city-fix3/src/game/` produces), not on the story sheets' scale. For those tables this supersedes the Oct 11, 2026 reading that the sheets' scale is canon (Appendix E.5, K row 28, the risk-table row and the note before the open questions; those were reported via Game Master, not typed by the user directly). The story-sheet text itself (Enemy Book lines, boss sheets, canon) is not changed and stays the story reference. The sheet-scale values in this section (Alex HP 260 and the other +30% sheet values, the Option C fight-length figures, Mirror Self HP 450, the canon Alex block) **stay visible below as superseded references**, with their cites; none was deleted. Canon, the story sheets, the code and Mechanic Researcher's files were not edited.

**Live-scale status (User decision, Nov 22 2026 9:03 AM CT (direct)).** Rule used: only numbers that are in Mechanic Researcher's re-run (`/workspace/research/other-game/mechanics-review/sim/grid_mov3dmg_1115.md`, "MR" below) or in the live tree were taken. Nothing was computed by hand beyond what the code outputs.
- **Now on live scale (4 items).**
  1. *Alex's L1 stats:* the stat table below, new "Live L1" column. Source: live tree `sheet()` (`logic.ts` L479–521), `alexBase` and `ALEX_HP_FLAT` (`dream.ts` L197–206). The values were read by running `sheet()` on a fresh save in an identical copy of the live tree (`diff -rq` on `src/game` showed no difference; script `/workspace/tmp/livescale_1122/run.mjs`). They match MR's build-scale port (`grid_buildscale_1025.md` L8: ATK 9, DEF 4, INT 10, Willpower 5, SPD 8, HIT 13, MOV 3; HP 200 after the Oct 25 11:59 AM CT ruling) except DE: that file's L8 says 18, the live tree gives 21 (`PRE_MERGE_DE_WIL = 2`, `logic.ts` L458; `grid_realalex_1025.md` L8 also says 21).
  2. *Factory enemy stats:* Appendix O.9(i), new table "Live-scale Factory enemy stats". Source: live tree `scaledBook` (`dream.ts` L626–662), run in the same copy (`/workspace/tmp/livescale_1122/enemies.mjs`). Spot-check against MR's port (`grid_buildscale_1025.md` L23–26: Mirror Self F4 70 / 9 / 2 / 4 / 4 / 7, Real Alex F5 89 / 11 / 3 / 5 / 4 / 7, Gearling F1 14 / 5 / 1 / 3 / 3 / 8, Cog Titan F1 43 / 13 / 3 / 2 / 2 / 9): all match.
  3. *Real Alex, Option C (enrage turn 8, ATK 29 → 44), whole-run and win figures:* section 9.6, end of the Real Alex paragraph. Source: MR section 4 (`/workspace/research/other-game/mechanics-review/sim/grid_mov3dmg_1115.md` L126–150, rows L142–144, live tree, build scale, 20,000 runs per pickup rate).
  4. *Damage formula and MOV 3:* already the build's (User decision, Nov 15 2026 12:38 PM CT (via Game Master); sections 9.1, 9.7).
- **Superseded by item 3 (kept as reference):** the 8%-regen grid_alexstats / grid_lock floor figures in the note under the stat table (sheet scale, canon divisor, regen since locked at 5%), and the 50.9% / 35.2% Real Alex figures (harness, 2 × 1,000 runs).
- **Still Open: not restated, because MR's re-run does not provide live-scale numbers for them.** MR's sheet-scale reruns (`/workspace/research/other-game/mechanics-review/sim/grid_mov3dmg_1115.md` section 3, L46–124) put the build formula on sheet stats; MR says they "are **not** what the build plays like" (L44), so they are not used here. To restate the tables below, ask MR for a build-scale run of:
  - (a) *Option C fight length and win rate, live scale.* "Option C" here means the old §9.1 1v1 / Mirror rev2 tables (the 81% / 4.2 figures), not Real Alex enrage option C (already restated from MR section 4). Live Alex `sheet()` at the stated levels. **Proposal (GDD author) default:** no level-up points spent (the same assumption as MR's earlier ports, `grid_buildscale_1025.md` L30). **Alternative:** a named spend plan at each level (the live tree has no fixed growth table; stats come from level plus points spent in `sheet()`; HP grows about +2.6 per level, `dream.ts` L193–195). Enemies: the ten Factory mobs in the O.9(i) live table, bare `scaledBook` (do not apply HP ×0.6 or room modifiers (User decision, Nov 29 2026 3:44 PM CT (via Mechanic Researcher; user's words: "Yeah let's go with that", accepting MR's grid_livescale_1122 §5.1/§6.4 proposals): (f) drops the HP ×0.6 rule, the O.9 per-room multipliers and the 60–85% band; room lineups stay as a level-design reference only); label the run as bare `scaledBook`). Cog Titan and Dream Smelter are two of those ten; report them separately, as the old OPT3 table did, and do not add them as extra foes. Key each row by `scaledBook` floor, not "enemy level = Alex level" (live scale is `1 + (floor − 1) × 0.22`, `dream.ts` L627). **Proposal (GDD author) default** until a level-to-floor rule is given: floor 1. **Alternative:** a named floor per row, if the user or Game Master rules one. **Mirror Self:** the live F4 encounter is **three Mirror Selves fought at once** (User decision, Oct 25 2026 12:14 PM CT (via Game Master): three; "at once" / "fought together" is Game Master reading, Oct 25; section 9.6). Use F4 `scaledBook` (HP 70 each). The old Mirror rev2 table was a non-grid 1v1 at sheet stats, L4–L6; keep a separately labeled 1v1 comparison vs one F4 Mirror Self (same bare F4 `scaledBook`, HP 70) at the same Alex levels used for the ten-mob table. Replaces the "81% / 4.2" figures above. **Status (Dec 19, 2026):** MR run 1122b, GM-approved as proposal, Nov 22; not a user decision; it answered (a) in `/workspace/research/other-game/mechanics-review/sim/grid_livescale_1122b.md` sections 2–4 (L24–89); those figures are **not yet folded** into the §9.1 Option C paragraph as a table (short proposal reference added there). (a) is not re-run in MR run 1129 (`grid_livescale_1129.md` L42).
  - (b) *Appendix O.7, O.8(d), O.8(h), O.8(i) TTK tables and O.7 gear cuts.* The old column labels (Factory L3, Palace L9, Labyrinth L15, Death chain L26) are character levels, not `scaledBook` floors. The halls exist (`DungeonId` is `"factory" | "palace" | "labyrinth" | "nightmare"`, `types.ts` L6); `scaledBook` covers them; each hall is 5 floors (`hallFloors`, `dream.ts` L591–592). Same no-points-spent **Proposal (GDD author) default**, and the same named-spend-plan alternative, as (a). Key by `scaledBook` floor, not enemy level (same formula, `dream.ts` L627). **Proposal (GDD author) default** until a level-to-floor rule is given: floor 1 for every hall (same default as (a)). **Alternative:** a named floor per column, if the user or Game Master rules one. **Unblocked** for Mechanic Researcher (User decision, Nov 29 2026 3:44 PM CT (via Mechanic Researcher; user's words: "Yeah let's go with that", accepting MR's grid_livescale_1122 §5.1/§6.4 proposals)). (d) is decided: use the live flat `GEAR` model (weapons flat ATK or INT +3 to +5, `dream.ts` L131–144; §5.1), not power multipliers. (e) is decided: O.9(a) locked Weaving DE costs are halved (sheet 12 becomes 6); Recall Volley 13 → 6.5 and Lull Wave 15 → 7.5 were an inline Open (exact halves, not rounded); closed: Recall Volley **7** and Lull Wave **8** (User decision, Dec 19 2026 ~2:13 PM CT (option the user selected on Mechanic Researcher's card; user's words: "Yes, halve every Weaving cost" / "Round up to 7 and 8")). Weapon-power and Weaving columns can be run under those rules. **Answered in narrowed form (MR run 1129, GM-approved as proposal, Nov 29; not a user decision):** analytic TTK for one reference foe per hall at named floor F3 / Alex L5 (not the floor-1 default); see "MR run 1129 proposals" below.
  - (c) *Appendix O.9 13-room table at MOV 3, plus the O.9 Mirror Self gear table, O.9(c) gear tables, and O.9(b) weapon power, at live scale.* **Unblocked** for Mechanic Researcher (User decision, Nov 29 2026 3:44 PM CT (via Mechanic Researcher; user's words: "Yeah let's go with that", accepting MR's grid_livescale_1122 §5.1/§6.4 proposals)). (f) drops the O.9 per-room multipliers and the 60–85% band (room lineups stay as a level-design reference only) and drops the enemy HP ×0.6 rule; (d) uses the live flat `GEAR` model; (e) uses halved O.9(a) DE costs; 6.5 and 7.5 were an inline Open (exact halves, not rounded); closed: Recall Volley **7** and Lull Wave **8** (User decision, Dec 19 2026 ~2:13 PM CT (option the user selected on Mechanic Researcher's card; user's words: "Yes, halve every Weaving cost" / "Round up to 7 and 8")). The O.9 harness uses MOV 4 (`mov = 4 + gear MOV`, MR L158); the ruling is MOV 3. Under the build formula at sheet scale, MOV 3 changes F2 R3 (90.9 → 99.4) and F4 R2 (89.9 → 97.2) (MR L158). This ask is the live-scale MOV 3 table. There is no live-grid equivalent of the harness's leash/pin interplay (MR L158). **Answered (MR run 1129, GM-approved as proposal, Nov 29; not a user decision):** 13 O.9 rooms, O.9 Mirror Self with the F4 kit, and kitted Factory 1v1s; see "MR run 1129 proposals" below.
  - (d) *Weapon and equipment model — decided (User decision, Nov 29 2026 3:44 PM CT (via Mechanic Researcher; user's words: "Yeah let's go with that", accepting MR's grid_livescale_1122 §5.1/§6.4 proposals)).* Weapons **and equipment** use the live model: flat bonuses, not power multipliers or the O.9(c)×1.3 / doubled-armor working gear. Weapons: flat ATK or INT +3 to +5 (working table in O.7(a); `grid_livescale_1122.md` §5.1 and live `GEAR`, `dream.ts` L131–139). Equipment: live `GEAR` armor flats (`dream.ts` L140–144; working table in O.7): Cap DEF +1 (price 8), Coat DEF +3 (price 12), Wraps RES +1 (price 8; applied to Willpower, `logic.ts` L508), Trousers DEF +1 (price 8), Boots MOV +1, SPD +1 (price 10). Live `GEAR` lists one set of armor flats and has no T2 pieces; no T2 values are invented here. Later: small T2 armor (+1 per piece) approved as a direction, final values and prices pending the full-run sim and Game Master review (User decision, Dec 19 2026 ~2:48 PM CT (via Mechanic Researcher; user's words: "Add the small T2 armor (+1 per piece) after running a full-run sim."); §9.1 "MR run 1129 proposals", (c) Armor). This supersedes the multiplier weapon tables in O.7(a) and O.9(b), the O.9(c) doubled-armor table, and the L582 / O.7 "O.9(c) values × 1.3" formula; those stay visible as superseded references. ~~**Still Open (not decided in §5.1):** spear and gloves are Mind in the O.7/O.9 multiplier tables and Body in the live list; §5.1 marks that element assignment as "Open (not changed here)."~~ **Closed (User decision, Dec 19 2026 ~2:48 PM CT (via Mechanic Researcher; user's words: "Keep spear and gloves as Body, matching live.")):** the Dream spear and Dream gloves are **Body**, as in live `GEAR` (`dream.ts` L134 spear, L138 gloves). The sheet-era Mind assignment in the O.7/O.9 multiplier tables stays visible as a superseded reference. (b) and (c) are unblocked for the weapon and equipment model.
  - (e) *DE scale — decided (User decision, Nov 29 2026 3:44 PM CT, on Mechanic Researcher's recommendation (via MR); user's words: "Yeah let's go with that").* Dream Weaving DE costs are halved to fit the live max DE of 21 (e.g. sheet 12 becomes 6, matching the live Weave cost). Applied to the O.9(a)-locked 10–16 DE costs only (halving only; casts-from-full-DE columns at 60 / 90 / 144 stay as superseded sheet-scale references and were not recomputed). Halved working costs: Seam Cleave 6, Sundering Drop 5, Thought Lance 6, Lucid Flurry 6, Ember Rake 5, Flare Shot 7, Waking Blow 6. **Closed (User decision, Dec 19 2026 ~2:13 PM CT (option the user selected on Mechanic Researcher's card; user's words: "Yes, halve every Weaving cost" / "Round up to 7 and 8")):** every Dream Weaving cost is halved, and the two non-integer halves are rounded up: Recall Volley 13 → 6.5 → **7 DE**; Lull Wave 15 → 7.5 → **8 DE**. The old locked 13 / 15 stay visible as superseded references (O.9(a) table). (Was: **Open (inline)**, two halved values not integers and not rounded: Recall Volley 13 → 6.5, Lull Wave 15 → 7.5.) Note: `grid_livescale_1122.md` §6.4 and §7 treated DE cost ×0.5 as a sensitivity case. (b) Weaving columns and (c) Weavings are unblocked under this decision.
  - (f) *Enemy HP ×0.6, O.9 per-room multipliers and the 60–85% band — decided (User decision, Nov 29 2026 3:44 PM CT (via Mechanic Researcher; user's words: "Yeah let's go with that", accepting MR's grid_livescale_1122 §5.1/§6.4 proposals)).* Drop the old enemy HP ×0.6 rule, the O.9 per-room multipliers and the 60–85% band. The room lineups stay as a level-design reference only. The dropped rule and the multiplier / band figures stay visible as superseded references (section 9.1 Option C text, O.9(h)–(i) tables). The live O.9(i) `scaledBook` table stays the working Factory enemy table (already bare; no ×0.6, no room multiplier). Note: §6.4 poses option (f) as retiring the per-room multipliers and the 60–85% band, with lineups as a level-design reference; the HP ×0.6 part of (f) is grouped under option (f) in `grid_livescale_1122.md` §2, not in §6.4. (a) and (c) use bare `scaledBook` (no ×0.6, no room multipliers). (c) is unblocked.
  - (g) *Unmodelled live effects only* (MR section 5 item 5, L157; `STATUS_SOURCES`, `status.ts` L81–86): bolt-gremlin disarm and itemSteal, cog-titan overclock, overseer allyBuff, dream-smelter healInstant. Direction unknown. Optional, if the later-hall TTK in (b) should know: `healInstant` is also on dream-weaver (Labyrinth), and `allyBuff` is also on nostalgia-sprite and shattered-ideal (Palace) (`status.ts` L84, L86). The O.9 MOV 4 harness note belongs in (c), not here.

- **MR run 1129 proposals (MR run 1129, GM-approved as proposal, Nov 29; not a user decision).** Source: `/workspace/research/other-game/mechanics-review/sim/grid_livescale_1129.md` (with `grid_livescale_1129.json`). Reviewed in `/workspace/research/release-gate/mr_livescale_1129_review.md` (verdict: approve as proposal, with one required nit on the 6.5 / 7.5 costs). These are proposal-labelled sim estimates under the user's Nov 29 2026 3:44 PM CT (d), (e) and (f) decisions (live flat `GEAR`, halved Weaving DE costs, no HP ×0.6, no O.9 room multipliers, 60–85% band dropped; 1129 L6–8), on the 1122c base (1129 L10). They are not user decisions and do not replace any locked value; the sheet-scale O.7 / O.8 / O.9 tables stay as superseded references.
  - **(c) The 13 O.9 Factory rooms at MOV 3, live scale, no room multipliers** (1129 section 5, L180–211; 1000 runs per cell, seed 5 + 100 × room index, L184). Case A = live actions only (Strike, Focus, Weave at 6 DE). Case B = named Dream Weavings added at the halved DE costs.

    | Room | Alex L | Lineup | A live actions (win % / turns) | B + named Weavings (win % / turns) | B worst / p99 single-phase HP loss | Cite (1129) |
    |---|---|---|---|---|---|---|
    | F1 R2 | 2 | gearling, gearling | 100 / 3.4 | 100 / 3.4 | 2% / 2% | L188 |
    | F1 R3 | 2 | steelwing moth | 100 / 1.4 | 100 / 1.4 | 4% / 4% | L189 |
    | F2 R1 | 3 | wireling, bolt gremlin | 100 / 3.0 | 100 / 3.0 | 5% / 4% | L190 |
    | F2 R2 | 3 | gearling, holo worker, smoke wraith | 100 / 3.9 | 100 / 3.9 | 5% / 4% | L191 |
    | F2 R3 | 3 | wireling, gearling | 100 / 3.5 | 100 / 3.5 | 3% / 3% | L192 |
    | F2 R4 | 3 | overseer drone, holo worker, wireling, gearling | 100 / 6.0 | 100 / 6.0 | 10% / 9% | L193 |
    | F3 R1 | 5 | wireling, holo worker, overseer drone | 100 / 5.2 | 100 / 4.0 | 10% / 7% | L194 |
    | F3 R2 | 5 | forge sentinel, cog titan, gearling, smoke wraith | 100 / 8.8 | 100 / 6.9 | 11% / 8% | L195 |
    | F3 R3 | 5 | steelwing moth, steelwing moth, bolt gremlin | 100 / 4.5 | 100 / 3.4 | 9% / 8% | L196 |
    | F3 R4 | 5 | dream smelter, gearling ×3, holo worker ×2 | 100 / 10.4 | 100 / 9.7 | 10% / 10% | L197 |
    | F3 R5 | 5 | forge sentinel, cog titan, overseer drone, steelwing moth | 100 / 9.8 | 100 / 7.9 | 14% / 12% | L198 |
    | F4 R1 | 6 | holo worker, wireling | 100 / 4.0 | 100 / 3.5 | 6% / 5% | L199 |
    | F4 R2 | 6 | forge sentinel, overseer drone, cog titan, bolt gremlin | 100 / 10.7 | 100 / 8.8 | 14% / 10% | L200 |

    Every room is a 100% win in both cases; turns run about 1.4 to 10.7 (A) and 1.4 to 9.7 (B) (1129 L16, L211; json turns 1.443–10.656 and 1.443–9.684). Damage sweep on the Case B setup (1129 L202–209): at enemy damage ×5 the minimum is **69.7% at F3 R5** (L209). **F4 R1 and F4 R2 are not in the live layout** (F4 is boss-only: three Mirror Selves); they are run as the O.9 lineups and flagged (L16, L211). These room wins are not a floor-clear rate (L211). The lineups stay as a level-design reference (L211; user (f)). The room engine does not model disarm, overclock-as-status, ally buff, or Smelter absorb (L279); 1122c covers those at the Factory floor level.
  - **(c) O.9 Mirror Self with the F4 kit** (gloves, claws, axe, spear, trousers; live flat bonuses), fresh fights, 5000 runs per cell, seed 20261129 + level (1129 section 6, L213–223):

    | Alex | 3 at once, F4 kit (win % / turns / HP left) | 1v1, F4 kit | 3 at once, bare (this run) | 1v1, bare (this run) | Cite (1129) |
    |---|---|---|---|---|---|
    | L4 (HP 208) | 100.0 / 24.9 / 63% | 100.0 / 7.2 / 93% | 100.0 / 31.5 / 60% | 100.0 / 7.9 / 93% | L219 |
    | L5 (HP 210) | 100.0 / 24.8 / 63% | 100.0 / 7.3 / 93% | 100.0 / 31.6 / 60% | 100.0 / 7.9 / 93% | L220 |
    | L6 (HP 213) | 100.0 / 24.9 / 63% | 100.0 / 7.3 / 93% | 100.0 / 31.6 / 61% | 100.0 / 7.9 / 93% | L221 |

    Three Mirror Selves with the F4 kit at L4 / L5 / L6: 100% / 24.9 / 24.8 / 24.9 turns / ~63% HP left. Bare (no kit), same engine: 100% / ~31.5–31.6 turns / ~60% HP left (L6 bare 61%). L1 and L3 are not in this table because the F4 kit does not exist at those levels in the O.9 drop plan (L223). Named Weavings are not in this engine (L215, L281).
  - **(c) Kitted Factory 1v1s on the O.9 level map** (1129 section 7, L225–261; 1000 runs per cell): all 100 cells are 100% wins, both with live actions only (L231–243) and with named Weavings (L247–259). Not a replacement for the bare (a) table in 1122b (L227). F4 and F5 mob columns are `scaledBook` values, not live encounters (L261).
  - **(c) Armor:** live T1 (`GEAR`): Cap DEF +1, Coat DEF +3, Wraps Willpower +1, Trousers DEF +1, Boots MOV +1 and SPD +1; full T1 set DEF +5, Willpower +1, SPD +1, MOV +1 (1129 L169). Full T1 cuts expected F3 mob damage by about 21–27% (L173–176). Sheet-scale T2 is dropped; ~~**T2 armor remains an open choice**~~ (the T1 + 1 per piece candidate is not simmed in the rooms; L169, L282). **Approved direction (User decision, Dec 19 2026 ~2:48 PM CT (via Mechanic Researcher; user's words: "Add the small T2 armor (+1 per piece) after running a full-run sim.")):** add the small T2 armor, T1 + 1 per piece (MR candidate, `grid_livescale_1122.md` §5.3 L307: cap 2, coat 4, trousers 2, wraps 2, boots SPD +2 and MOV +1; "an open choice, not a tuned value", and the old T2 price is not carried). **Open (inline):** final T2 values and prices are pending Mechanic Researcher's full-run sim and Game Master review; no price is set here.
  - **Weaving cost nit (GM required nit, `mr_livescale_1129_review.md`):** 1129 lists Recall Volley 13 → 7 and Lull Wave 15 → 8 (L36–37) because the run rounded halves up (`math.ceil`, 1129 L26). That `math.ceil` was a temporary sim assumption when the run was made; the user's Dec 19 ruling confirmed rounding up to 7 and 8 (User decision, Dec 19 2026 ~2:13 PM CT (option the user selected on Mechanic Researcher's card; user's words: "Yes, halve every Weaving cost" / "Round up to 7 and 8")), so 1129's 7 / 8 now match the decided costs. The ceil did not affect the Factory or F4 Mirror headlines, because the Factory kits and the F4 Mirror kit never use the bow or the staff (GM review). **Closed:** Recall Volley **7 DE** and Lull Wave **8 DE** (User decision, Dec 19 2026 ~2:13 PM CT (option the user selected on Mechanic Researcher's card; user's words: "Yes, halve every Weaving cost" / "Round up to 7 and 8")).
  - **(b) Turns to kill, narrowed analytic form** (1129 section 3, L61–165). **Named-floor choice: F3 of each hall / Alex L5, not the ask's default floor 1** (L63). One reference foe per hall: Factory Gearling, Palace Fragment Warden, Labyrinth Maze Walker, Nightmare Umbra Knight. Alex L5, no gear besides the weapon, HIT 13, SPD 8; analytic expected value, not a seeded sim. Two builds: no points (ATK 9) and one Physical point (ATK 16). Weave is the live Weave at 6 DE (L63). Later-hall specials are excluded: Dream Weaver `healInstant`, Palace `allyBuff`, and Death's phases are not in this TTK (L42, L63). Nightmare uses live foe values (no ATK ×0.8) (L165).

    | Hall / reference foe (F3) | Alex | Bare strike: turns (neutral) | Best weapon on that row's build (neutral turns) | Weave (6 DE): turns | Cite (1129) |
    |---|---|---|---|---|---|
    | Factory: Gearling F3 (HP 21, DEF 1, RES 1, SPD 3, body) | no points | 2.6 | staff 1.7 | 1.5 | L65, L69, L77–78 |
    | Factory: Gearling F3 | 1 Physical point | 1.5 | sword / axe / claws / gun 1.2 | 1.5 | L79–88 |
    | Palace: Fragment Warden F3 (HP 25, DEF 2, RES 1, SPD 3, body) | no points | 3.4 | staff 2.1 | 1.8 | L90, L94, L102–103 |
    | Palace: Fragment Warden F3 | 1 Physical point | 1.9 | sword / axe / claws / gun 1.5 | 1.8 | L104–113 |
    | Labyrinth: Maze Walker F3 (HP 29, DEF 2, RES 2, SPD 4, mind) | no points | 4.2 | staff 2.7 | 2.4 | L115, L119, L127–128 |
    | Labyrinth: Maze Walker F3 | 1 Physical point | 2.4 | axe 1.8 | 2.4 | L129–138 |
    | Nightmare: Umbra Knight F3 (HP 62, DEF 4, RES 3, SPD 2, body) | no points | 8.9 | staff 5.1 | 4.5 | L140, L144, L152–153 |
    | Nightmare: Umbra Knight F3 | 1 Physical point | 4.8 | axe 3.6 | 4.5 | L154–163 |

    Per-weapon rows are in 1129 L67–163. Reading (L165): weapons add +3 to +5 damage on a base of 9 (about a 30–55% damage upgrade); one Physical point is worth more than any weapon; no near-immune foe at live scale, so the old claim that the staff answers high DEF has no basis. This is a narrowed answer: one foe per hall at one named floor/level, not the full O.7 / O.8(d)/(h)/(i) tables at every hall floor.
  - **Floor clear (cited from 1122c, not re-run in 1129; L265–272):** full-run Dream Factory F5 clear 48.2% (all pickups) and 36.3% (half pickups); Real Alex wins when reached 51.1% / 61.3%; every Factory floor at or above 33%. Other halls were not re-run; the 1122 §6.2 Nightmare proxy (half pickups, F5 17.1%) is unchanged, and Nightmare stays live (L274).


**User decision, Oct 12, 2026** (relayed via Game Master): WCD fight balance is **Option C** = Mirror-rev2 Option A Alex stats plus enemy HP ×0.6. (Mechanic Researcher's notes call this combination "OPT3", `/workspace/research/other-game/mechanics-review/notes.md` L442; values below are quoted, not invented.) **Supersession (User decision, Nov 29 2026 3:44 PM CT (via Mechanic Researcher; user's words: "Yeah let's go with that", accepting MR's grid_livescale_1122 §5.1/§6.4 proposals)):** the enemy HP ×0.6 part of Option C is dropped at live scale (item (f) in "Live-scale status"); the ×0.6 rule and the sheet-scale Option C figures stay visible as superseded references.

**Combat.** Option C replaces the canon-Alex balance for all dream fights. Mechanic Researcher's sim of it (proposal-stage figures, notes.md L442): mean over the 10 Factory enemies 81% win / 4.2 turns at L1, 83% / 4.4 at L3, 83% / 4.6 at L5–L6 (1v1, enemy level = Alex level). Mirror Selves with Option A Alex vs the sheet mirrors (no HP cut applied to bosses in that sim): L5 69.2% / 11.6 turns, L6 83.9% / 11.9 (notes.md L256–264; `sim/mirror_rev2_out.txt` L22–30). Cog Titan and Dream Smelter stay walls 1v1 (2–44% under OPT3, notes.md L447).

**Superseded as working figures (User decision, Nov 22 2026 9:03 AM CT (direct)):** the Option C figures in this paragraph are sheet-scale and were computed under the canon divisor formula (Canon L109–111, superseded Nov 15 2026 12:38 PM CT). They stay here as reference. The live-scale re-run is **Open** (item (a) in "Live-scale status" above). Proposal reference, not yet folded into a table here (MR run 1122b, GM-approved as proposal, Nov 22; not a user decision): `/workspace/research/other-game/mechanics-review/sim/grid_livescale_1122b.md` sections 2–4 (L24–89) give bare live-scale 1v1 cells against the ten Factory mobs (L1 vs F1 mean 100% / 3.7 turns, L28–38; the O.9 floor/level map F1 L2 to F5 L6, every cell 100%, L61–73) and the bare F4 Mirror cells (three Mirror Selves at once 100% at L1 / L3 / L4 / L5 / L6, about 31 turns, 58–61% HP left; 1v1 vs one Mirror 100%, about 8 turns; L81–87). The tables in this paragraph stay as the superseded sheet-scale reference. MR's sheet-scale rerun of them under the build formula (`/workspace/research/other-game/mechanics-review/sim/grid_mov3dmg_1115.md` L47–55 and L57–64) is not live scale and is not adopted.

**Alex's stats (Option A rev2, quoted from notes.md L253; sheet-scale reference, superseded as the working scale by the User decision, Nov 22 2026 9:03 AM CT (direct) live-scale decision above; live L1 values are in the table below).** Base: HP 200, DE 60, ATK 28, DEF 20, INT 26, RES 18, SPD 14, HIT 75, ~~WIL 12~~. Growth per level: HP +25, DE +6, ATK +4, DEF +3, INT +3, RES +2.5, SPD +1, HIT +2, ~~WIL +2~~. *(WIL merged into RES (User decision, Oct 25 2026 10:31 AM CT (via Game Master)); WIL is no longer a stat; see RES. ~~What happens to WIL's old base 12 and growth +2 is not stated by the user: **Open**~~ Closed (User decision, Oct 25 2026 11:00 AM CT (via Game Master); user's words: "Merged stat is named Willpower and gets RES's points"): the merged stat is **Willpower** with RES's points (base 18, growth +2.5); WIL's old values (12, +2) are dropped.)* Consistency check: `sim/mirror_rev2.py` L121–122 builds these as `PROP2_BASE = dict(PROP_BASE, INT=26)` and `PROP2_GROW = dict(PROP_GROW, INT=3, HP=25)` over `canon_sim.py` L135–136 (HP 200, DE 60, ATK 28, DEF 20, INT 32, RES 18, SPD 14, HIT 75, WIL 12; growth HP 30, DE 6, ATK 4, DEF 3, INT 5, RES 2.5, SPD 1, HIT 2, WIL 2); the result matches L253 exactly, and `sim/fight_length.py` L16 imports the same blocks for OPT3. No mismatch.

**Alex base stats +30% (User decision, Oct 25 2026 8:29 AM CT (via Game Master); user's words: "Lock 8% regen, all Alex stats +30%, no fixes").** Eight of Alex's base stats (HP, DE, ATK, DEF, INT, Willpower (was RES, renamed 11:00 AM CT), SPD, HIT; ~~WIL unchanged~~ WIL has since merged into RES, 10:31 AM CT) are +30% over the locked Option A rev2 base above (this section, "Alex's stats" paragraph; source notes.md L253). The locked values above are not changed here. ~~The new values below are **Proposal (GDD author), computed**~~ **Stat list set by User decision, Oct 25 2026 8:57 AM CT (via Game Master)** (user's words: "Yes 33%, or higher HP, de, attack, def, int, res, spd, and hit. same tile yes . And make de regeneration 5% if things become too easy"): +30% applies to HP, DE, ATK, DEF, INT, RES (now Willpower), SPD and HIT. ~~**WIL stays at 12**~~ (now moot: WIL merged into RES (User decision, Oct 25 2026 10:31 AM CT (via Game Master)); WIL is no longer a stat) because the user didn't list it (this is the GDD author's reading, shared with Game Master). The new values are still computed (old × 1.3, unrounded). ~~**Open:** the rounding rule~~ **Rounding (User decision, Oct 25 2026 10:21 AM CT (via Game Master); user's words: "Round to the nearest whole number"):** nearest whole number for stats and gear; HIT 97.5 rounds half up to 98. **Default rounding (User decision, Dec 19 2026 ~2:48 PM CT (via Mechanic Researcher; user's words: "Use round half up as the default, keeping the defeat-loss and Guard round-down exceptions.")):** round half up is the default, consistent with this nearest-whole rule; exceptions: the defeat loss rounds down (section 9.5 (a)) and Guard's damage cut rounds down (live `hurt`, `dungeon.ts` L628: `Math.max(1, Math.floor(rolled * 0.4))`; Guard's effect itself is still Open, section 9.2). Growth per level is not covered by the quote and stays unchanged (Mechanic Researcher's sim also bumped base only).

| Stat | Locked base (old) | +30% (user-decided, Oct 25 8:57 AM CT; computed, unrounded) | Rounded (10:21 AM CT) | **Live L1 (build scale; working value, User decision, Nov 22 2026 9:03 AM CT (direct))** |
|---|---|---|---|---|
| HP | 200 | 260 | 260 (sheet scale; build-scale L1 HP is 200, see section 9.6) | **200** (`ALEX_HP_FLAT` 148 on top of `alexBase(40)` = 52; `dream.ts` L197–200) |
| DE | 60 | 78 | 78 | **21** |
| ATK | 28 | 36.4 | 36 | **9** |
| DEF | 20 | 26 | 26 | **4** |
| INT | 26 | 33.8 | 34 | **10** |
| Willpower (was RES; User decision, Oct 25 2026 11:00 AM CT (via Game Master)) | 18 | 23.4 | 23 | **5** |
| SPD | 14 | 18.2 | 18 | **8** |
| HIT | 75 | 97.5 | 98 (half up) | **13** |
| ~~WIL~~ | ~~12~~ | ~~12 (unchanged; not listed by the user)~~ | removed: WIL merged into RES (User decision, Oct 25 2026 10:31 AM CT (via Game Master)); WIL is no longer a stat; see RES. ~~Old value's fate **Open**~~ old values dropped; merged stat named Willpower with RES's points (User decision, Oct 25 2026 11:00 AM CT (via Game Master)) | not a live stat |
| MOV | (canon 4, Canon L106 / L248 / L251; superseded Nov 15 2026 12:38 PM CT) | | | **3** (`logic.ts` L512: 3 + 1 if Dexterity invested + gear MOV; boots +1, `dream.ts` L144) |

**Reading the table (User decision, Nov 22 2026 9:03 AM CT (direct)):** the three middle columns are the sheet-scale values (Option A rev2 plus 30%); they are superseded as the working scale and kept as reference. The last column is the live build's level-1 Alex, read from `sheet()` (`logic.ts` L479–521): ATK = `alexBase(4 + Physical, +4 if Physical is invested)` + gear, DEF = `alexBase(2 + floor(Physical / 2))` + gear, INT = `alexBase(3 + Intelligence)` + gear, Willpower = `alexBase(2 + floor(Willpower / 2))` + gear, SPD = `alexBase(3 + Dexterity)` + gear, HIT = `alexBase(6 + Perception)` + gear, DE = `alexBase(10 + 2 × Dream + 2)` (`alexBase` = ×1.3, rounded; `dream.ts` L184, L204). The live build has no fixed per-level growth row: HP grows about +2.6 per level (`dream.ts` L193–195); the other stats change when points are spent. The sheet-scale growth row above (HP +25, DE +6, ...) therefore has no live counterpart and stays reference only.

Note: Mechanic Researcher's supporting sim (`/workspace/research/other-game/mechanics-review/sim/grid_alexstats_1025.md`, L12) bumped only HP, ATK and DEF ("ALL" = those three); the user's list (Oct 25 8:57 AM CT) covers eight stats (not WIL, since merged into RES); `grid_lock_1025.md` (L44) simmed all nine at +30% (floors 100 / 81.4 / 78.4 / 89.7, run 57.2%, estimates), so the exact eight-stat set (WIL since merged into RES) is not yet simmed. HIT +30% (75 → 97.5) changes canon's hit = HIT / (HIT + SPD) formula's balance, and SPD +30% raises evasion; both flagged for the user. Sim result for 8% regen, ALL (HP/ATK/DEF) +30%, no fixes (L26): floors F1 100 / F2 35.5 / F3 51.5 / F4 67, run clear 12% (sim estimates). **Superseded as working figures (User decision, Nov 22 2026 9:03 AM CT (direct)):** these are sheet-scale, canon-divisor, 8%-regen figures. The live-scale whole-run figures under the current locks (5% regen, MOV 3, build formula, F4 / F5 boss-only) are in section 9.6 (Real Alex paragraph; `/workspace/research/other-game/mechanics-review/sim/grid_mov3dmg_1115.md` section 4).

**Dream food and gear (User decision, Oct 25 2026 9:26 AM CT (via Game Master); user's words: "Yes, both", answering Game Master after "Go with the new stuff and 5% de regen" at 9:24 AM CT).** Meaning per Game Master's relay (the user's quote doesn't state it): "both" = dream food heals 10% HP / 15% DE, and gear scales with the new stats.
- **Dream food** heals **10% of max HP and 15% of max DE** ("of max" as in the O.7(b) row). This replaces the build's +12 HP / +6 DE (`dungeon.ts` L1191–1192; O.4 row) and makes the O.7(b) proposal decided.
- **Gear scales with the new stats** (decided). ~~The exact formula is **open**~~ ~~Formula: O.9(c) values × 1.3, rounded to the nearest whole number (Game Master ruling: GM reads the user's 9:26 AM CT 'Yes, both' as approving x1.3; not a direct user decision; table in Appendix O.7 next to the flat gear rule).~~ **Superseded as the working gear rule (User decision, Nov 29 2026 3:44 PM CT (via Mechanic Researcher; user's words: "Yeah let's go with that", accepting MR's grid_livescale_1122 §5.1/§6.4 proposals)):** equipment uses the live flat `GEAR` bonuses (`dream.ts` L140–144; working table in O.7), not O.9(c)×1.3 or the doubled O.9(c) armor values. The ×1.3 formula and its O.7 table stay visible as superseded references.
- *Superseded (kept for the record):* the canon §5 / §10 Alex block, level 1 HP 120, DE 40, ATK 12, DEF 10, INT 14, RES 10, SPD 12, HIT 75, WIL 10, growth HP +18, DE +4, ATK +2, DEF +1.5, INT +2, RES +1.5, SPD +0.6, HIT +1.5, WIL +1 (as used in `canon_sim.py` L21–22 and `/workspace/tmp/itembalance/elements.py` L5–6), is superseded for balance by this decision. The canon file itself is not edited; its §5 text stays as written. MOV 4 in that same block (Canon L106, L248, L251) is superseded by the Nov 15 12:38 PM CT decision in this section and in section 9.7: Alex's base MOV is 3.

**Damage formula (User decision, Nov 15 2026 12:38 PM CT (via Game Master)):** damage keeps the build formula, **ATK − 0.45×DEF + 0–2**, not the canon damage formula. This supersedes Canon L109–111 (Physical = ATK × power × 100 / (100 + target DEF); Dream / magic = INT × power × 100 / (100 + target RES); Variance 95–105 percent). The canon file is not edited. Live tree (verified in `/workspace/wcd-rc7-city-fix3/src/game/`): `hurt` in `dungeon.ts` L625–627 is `max(1, round(ATK − 0.45×DEF)) + Math.floor(Math.random() * 3)` (the add is 0, 1 or 2); the same formula is `dmg` in `logic.ts` L892–894. The build applies that same function to mental hits (INT vs the target's RES, or Alex's Willpower when he defends: `dungeon.ts` L1000, L1532). **Open (inline):** fight-length and win-rate figures in this section (including the Option C sim numbers above) and the TTK / weapon-power tables in Appendix O.7–O.9 were computed under the canon divisor formula and have not been recomputed under this formula. **Update, User decision, Nov 22 2026 9:03 AM CT (direct):** the scale question is closed (live build scale). The recompute at live scale is still **Open** for the remaining Mechanic Researcher asks in "Live-scale status" ((a) still outstanding; (b) and (c) now unblocked). (d), (e) and (f) are decided as of Nov 29 2026 3:44 PM CT; (g) is covered by MR run 1122c.

**Enemies (HP ×0.6 rule).** ~~Every enemy's HP is multiplied by 0.6 (after Bible §4.2 level scaling, as in the sims). Other enemy stats are unchanged by this decision.~~ **Superseded (User decision, Nov 29 2026 3:44 PM CT (via Mechanic Researcher; user's words: "Yeah let's go with that", accepting MR's grid_livescale_1122 §5.1/§6.4 proposals)):** drop the old enemy HP ×0.6 rule, the O.9 per-room multipliers and the 60–85% band. The room lineups stay as a level-design reference only. The struck ×0.6 rule and the O.9(i) sheet-scale table (HP ×0.6 and room modifiers applied) stay as superseded references. The live Factory table in O.9(i) is bare `scaledBook` (Mirror Self F4 HP 70, Real Alex F5 HP 89) and is the working table (no ×0.6, no room multiplier). There is no enemy max-HP ×0.6 step in `dungeon.ts`, `dream.ts` or `logic.ts`; `dungeon.ts` L1551 is a mid-fight `camera` trick damage cut at half HP, not an HP scale.
- **Room enemy counts: canon §11 kept; Mechanic Researcher's option (f) count cuts rejected (**User decision, Oct 12, 2026** (relayed via Game Master)).** Option (f), recommended in `/workspace/research/other-game/mechanics-review/notes.md` L730–735 and listed as a canon conflict at L779–784 (F3 R2 4→3, F3 R4 6→3, F3 R5 4→3, F4 R2 4→3, Forge Sentinel dropped from F3 R5 and F4 R2), is **rejected**: every room keeps the canon §11 enemy count (`WCD_Canon_Rulings.md` L256–290; section 1.2). Mechanic Researcher's notes are not edited and their (f) text stays as written there; this GDD had no copy of the (f) count table to strike. The non-count parts of (f) (Smelter slot weight, Smelter ATK ×0.85, Cog Titan ATK ×0.9) are not covered by this decision and stay Mechanic Researcher's proposal. Note (Proposal (GDD author)): notes.md L866–868 says six-enemy F3 R4 needs "an AoE move, or fewer enemies"; the O.9 multi-tile Dream Weavings are the AoE route.
- ~~**The final enemy stat table is on hold** until Mechanic Researcher's boss tuning for Cog Titan and Dream Smelter arrives. No final enemy table is written here.~~ *Resolved (Oct 13, 2026): final Factory enemy table written in Appendix O.9(i) (Proposal (GDD author); source Mechanic Researcher's sims). No separate Titan/Smelter boss tuning was delivered; the final-table values are used.*

**Dreamstone heal.** ~~Still open (open question 5).~~ Closed: no HP heal (see the Dreamstone rule below). Option A does not assume a Dreamstone heal: the round-1 canon-scale Mirror sim states "No skill points, items or Dreamstone heals are used" (notes.md L151), and neither `mirror_rev2.py` nor `fight_length.py` models any stone or heal (rev2 assumptions table, notes.md L304–329, lists none).

**Dreamstone rule (User decision, Oct 18, 2026, 3:27 PM CT (via Playtest Feedback)):** the Dreamstone is a use item with two options: restore **10% of Dream Energy** (User decision, Oct 18, 2026, 3:28 PM CT (via Playtest Feedback): "Make it restore 10%"; "of max DE" is a Proposal (GDD author) reading; the user said only "10%"), or exit the dungeon (Disgaea-style). It does not heal HP; the build's +16 HP heal is retired. User's words: "The dreamstone should be able to give you a percentage of dream energy back or allow you to exit a dungeon similar to disgaea exit." Still open (for the user): ~~the DE percentage~~ (set to 10%, 3:28 PM CT); ~~whether it is also currency~~ (no: the currency is Dreamage, User decision, Oct 18, 2026, 3:48 PM CT; section 9.2); ~~whether the exit works mid-fight~~ reframed by section 9.2 (combat now happens on the floor); ~~can the exit be used while enemies have spotted Alex?~~ **answered (User decision, Oct 24 2026 5:45 PM CT (via Mechanic Researcher)): the exit works only while no enemy has spotted Alex.** **Confirmed by user, Oct 25 2026 8:57 AM CT (via Game Master)** (user's words: "Yes confirm the stone"). Proposal (GDD author), pending the user, not part of the user's ruling: the three.js build's separate dream stone (exit) and waking stone (heal) merge into this one item once the fix is approved. Open: ~~does a separate HP consumable (the waking stone) stay?~~ (yes, an Item-menu item, user, Oct 18, 4:17 PM CT)

### 9.2 Dream currency and combat model (**User decision, Oct 18, 2026, 3:48 PM CT (via Playtest Feedback)**)

User's words: "Make currency dreamage instead of dream stones . Fighting should be a turn-based strategic combat on a grid in which you attack, performa a weave, use item, or move and then all enemies in that room and on that floor get to take actions and if you are spotted Andrew their range of sight the enemies will attack you this combat should be similar to the guided fate paradox combat system"

**(a) Currency.** The dream currency is **Dreamage** (the user wrote "dreamage"; the capital is the GDD author's styling). Dreamstones are **not** currency. They are only the use item from section 9.1: restore 10% DE or exit the dungeon. *Supersedes:* Canon L138 "Dreamstone: currency" (the realm drop amounts 1/2/3/4 per Factory/Palace/Labyrinth/Nightmare win stay as written until the user says whether they now drop Dreamage), Bible L40, and the build's "dream coins" (K rows 9 and 39). Every price in O.7 and O.9 written in "Dreamstones" is read as Dreamage until repriced (Proposal (GDD author), pending the user).

**(b) Combat.** Dream combat is turn-based strategic combat on a grid, played on the dungeon floor itself, similar to *The Guided Fate Paradox*. Each player turn is one action: **Attack, Weave, Use Item, or Move**. After it, **every enemy in that room and on that floor** takes its actions. Enemies attack once Alex is **spotted and within their sight range** ("Andrew their range of sight" is read as "and within their range of sight"; Playtest Feedback's reading, accepted as a Proposal (GDD author) reading until the user confirms).

**What this supersedes or reopens** (all old text is kept in place as history):
- The Blender chat line "Dreams are a fight, not The Guided Fate Paradox ... not grid floors" (`wcd_build-blender_chat_transcript.txt` L37), superseded on combat form. Canon's "floors do not shuffle" (Canon §8, §11) is **not** superseded: the user said nothing about authored versus random floors, so that stays open (below).
- The separate battle screen. The build and the locked O.9 sims stage each fight as its own encounter on a 7×7 room grid with enemies starting on rows 0–1, a leash of 4 and the anti-kite room rule (the O.9 room-layout rule, "(a) Room-layout rule (anti-kite)"). Under the new rule, enemies elsewhere on the floor also act every turn, so those start positions and the leash assumption no longer describe a fight. This applies to the Glitch Moth, the Mirror Selves, Real Alex (a boss, user, Oct 18, 2026) and every Factory room.
- The O.9 Factory balance lock (Oct 13, 2026). The numbers stay recorded and locked as values, but the win rates (for example 11 of 13 rooms in the 60–85% band and the Mirror win rates) were simmed under the old one-room model and have to be re-simmed under the floor-wide model before they can be trusted. **Supersession (User decision, Nov 29 2026 3:44 PM CT (via Mechanic Researcher; user's words: "Yeah let's go with that", accepting MR's grid_livescale_1122 §5.1/§6.4 proposals)):** the 60–85% band and the O.9 per-room multipliers are dropped; the room lineups stay as a level-design reference only. The locked figures stay visible as superseded references.
- Canon's fight endings. Canon §8 has no flee from a fight. The Dreamstone mid-fight exit question (section 9.1) becomes "can the exit be used while enemies have spotted Alex?", since there is no separate fight to be mid-way through. *(Answered: only while no enemy has spotted Alex; User decision, Oct 24 2026 5:45 PM CT (via Mechanic Researcher); Confirmed by user, Oct 25 2026 8:57 AM CT (via Game Master).)*
- The current `combat.ts` battle flow, including the Lucid Flurry composition (O.9(a) Weavings table), stays as reference math for attacks and Weaves until the new model is specified.

**Canon lines this ruling touches** (line numbers are from `WCD_Canon_Rulings.md` in this folder; the Grok-project copy `wcd_files_WCD_Canon_Rulings.md` runs 14 lines earlier, at L203, L212 and L219):
- L217: "The reference is Guided Fate Paradox in structure only ... not that game's random death-wipe." **Superseded on combat** by the ruling, since combat is now "similar to the guided fate paradox combat system". The "no random death-wipe or level loop" part is not addressed by the user and stays.
- ~~L233: "One room, one encounter. No wandering overlap."~~ **Overwritten (User decision, Oct 18, 2026, 4:11 PM CT (direct, in my chat): "Yes overwrite that Canon line").** Enemies across the floor act every turn and can overlap with a fight in progress. The canon file itself is not edited; this GDD line overrides it.
- L27: no flee from a started fight. ~~Open for the user via the Dreamstone exit question~~ The exit question is closed: the exit works only while no enemy has spotted Alex (User decision, Oct 24 2026 5:45 PM CT (via Mechanic Researcher); Confirmed by user, Oct 25 2026 8:57 AM CT (via Game Master)). L27 is not struck.
- L226: defeat wakes Alex at the last checkpoint, the floor resets, no loot loss. ~~Not addressed by the user; stays~~ **Superseded on loot (User decision, Oct 25 2026 11:24 AM CT (direct)): on defeat, Alex returns to the crossroads and loses 50% of his inventory** (section 9.5). The canon file is not edited.
- L138: "Dreamstone: currency". Already superseded (currency is Dreamage, 3:48 PM CT ruling).

**Combat spec skeleton (only what the user said):**
- Where: on the dungeon floor grid, not a separate battle screen.
- Player turn: exactly one action (3:48 PM CT: Attack, Weave, Use Item or Move). The full menu now is Attack, Weave, Item, Move, Guard, Soul Gate and End turn (4:11 and 4:17 PM CT; see the action menu below). End turn skips straight to the enemy turn (User decision, Oct 18, 2026, 4:31 PM CT (direct, in my chat): "Waking Stone heels 20% of health and end turn skips to enemy turn.").
- Enemy turn: after it, every enemy in that room and on that floor takes its actions.
- Aggro: enemies attack when Alex is spotted and within their sight range.
- Guard (User decision, Oct 18, 2026, 4:11 PM CT (direct, in my chat)): Guard is kept as an **additional action** alongside Attack, Weave, Use Item and Move. Its effect is open; for reference, the Grok build's Guard cuts the next hit taken to 40% and adds +2 Dream Heat, then ends the turn (`dungeon.ts` L1177–1183, L434–437).
- **Action menu (User decision, Oct 18, 2026, 4:17 PM CT (direct, in my chat)).** User's words: "The strike action and the attack action I mentioned are one in the same the intern function and a soul gate function can be added to the action menu the other actions sound like skills or what we call we ave and then the other actions should be items inside of your item inventory when you click item action for instance the waking stone is an item dream food is an item and a dream stone is an item"
  - **Attack** = the build's Strike (same action).
  - **Weave**: a submenu of skills. The build's Focus and Reject become Weaves.
  - **Item**: opens the inventory. The waking stone, dream food and the Dreamstone are items used from here.
  - **Move**, and **Guard** (4:11 PM CT).
  - **End turn**: "intern function" is read as "end turn function" (GDD author reading; the user to confirm).
  - **Soul Gate**: added to the action menu as its own action.
  - So the top-level menu is Attack, Weave, Item, Move, Guard, Soul Gate and End turn. End turn skips to the enemy turn (User decision, Oct 18, 2026, 4:31 PM CT (direct, in my chat)).
- Model: similar to *The Guided Fate Paradox*.

**Open for the user** (folded into open question 3 so the count stays at 7; no values proposed):
1. ~~Floor and room grid size.~~ **Answered (User decision, Oct 24 2026 5:45 PM CT (via Mechanic Researcher)): the 34 × 18 floor grid (section 9.2 defaults, items 1, 8).**
2. ~~Whether walls block sight~~ **answered (User decision, Oct 24 2026 5:45 PM CT (via Mechanic Researcher)): each enemy's sight tiles are shown on the floor and walls block them.** Still open: sight-range values per enemy, doors, and what counts as "spotted" (the 9.2 defaults' values stay Proposal (GDD author), pending the user).
3. Movement and facing (does facing matter for sight or attacks?), and whether diagonal moves are allowed. Note: the Grok build gives a separate move budget each turn (`run.moves = stats.mov`, `dungeon.ts` L575) on top of one action, while the user's rule makes Move one of the actions.
4. ~~Turn order~~ **Answered (User decision, Oct 24 2026 5:45 PM CT (via Mechanic Researcher)): Alex acts first, then every enemy.**
5. How SPD, evasion and HIT (canon hit = HIT / (HIT + SPD)) work on the grid.
6. Weave range and shape on tiles, plus DE cost, regen (Canon L125: 4 DE per Alex turn) and cooldowns per turn.
7. Whether there's an unspotted (stealth) state with an ambush bonus, and whether enemies move around out of sight.
8. ~~Floor layout: authored or randomly generated.~~ **Answered (User decision, Oct 24 2026 5:45 PM CT (via Mechanic Researcher)): authored floors (canon: floors do not shuffle, Canon §8, §11).**
9. ~~The defeat rule under floor combat. **Still open:**~~ **Answered (User decision, Oct 25 2026 11:24 AM CT (direct); user's words: "when Alex is defeated he returns to the crossroads and loses 50% or half of what is in his inventory"): on defeat, Alex returns to the crossroads and loses 50% of his inventory** (section 9.5; the user first said this in the Blender chat, `/workspace/research/grok-projects/wcd_build-blender_chat_transcript.txt` L207). Old text kept: the GDD author's proposal (canon: wake at the last checkpoint, no loot loss) was not approved by the user (Oct 24 5:45 PM CT); replacement pending the user's answer. Canon has a shaken state and no loot loss (Canon §2, §8). The Grok build halves item stacks (`dreamDefeat`, `dungeon.ts` L373–388), and the user's Blender chat asked for 50% inventory loss (open question 4).
10. ~~Whether the Dreamstone's dungeon exit works mid-fight or while Alex is spotted.~~ **Answered (User decision, Oct 24 2026 5:45 PM CT (via Mechanic Researcher)): the exit works only while no enemy has spotted Alex.** **Confirmed by user, Oct 25 2026 8:57 AM CT (via Game Master)** (user's words: "Yes confirm the stone"). (Build gap: the Grok build's stone is a free instant exit with no 10% DE option, per Mechanic Researcher's `grok_grid_vs_user_rule.md`.)
11. ~~Whether the waking stone stays as a separate HP item~~ **Answered (User decision, Oct 18, 2026, 4:17 PM CT): it stays as a separate item in the Item menu.** The merge proposal is withdrawn. **Heal value: 20% of health (User decision, Oct 18, 2026, 4:31 PM CT (direct, in my chat): "Waking Stone heels 20% of health and end turn skips to enemy turn.").** "Of max HP" is a Proposal (GDD author) reading; the user said "20% of health". The build's flat +16 is superseded.
12. Whether section 9.1 Option C and the O.9 values carry over unchanged.
13. Whether Dreamstone realm drops become Dreamage drops.
14. ~~Move range per action, and whether turning costs a turn.~~ **Answered (User decision, Oct 24 2026 5:45 PM CT (via Mechanic Researcher)): one Move covers up to Alex's move stat, and turning is free.**
15. ~~Whether DE regen ticks on a Move action~~ ~~**Answered (User decision, Oct 24 2026 5:45 PM CT (via Mechanic Researcher)): Dream Energy regen ticks every turn, Move included.**~~ *Superseded by the 5:58 PM CT decision.* ~~**User decision, Oct 24 2026 5:58 PM CT (via Mechanic Researcher):** Dream Energy regenerates 1% per turn, only on turns Alex stays on the same tile (user's words: "Dream energy auto Regen 1% each turn player stays on same tile. a 50% or above floor success rate is good."). "1% of max DE" is a Proposal (GDD author) reading; the user said "1%".~~ *1% superseded by the Oct 25 8:29 AM CT decision.* **User decision, Oct 25 2026 8:29 AM CT (via Game Master):** ~~Dream Energy regen is **8% per turn**~~ (user's words: "Lock 8% regen, all Alex stats +30%, no fixes"; 8% superseded). **User decision, Oct 25 2026 9:24 AM CT (via Game Master):** Dream Energy regen is **5% per turn**, on same-tile turns only (user's words: "Go with the new stuff and 5% de regen"). "Of max DE" is a Proposal (GDD author) reading. ~~The same-tile condition is kept per Game Master; the user didn't restate it.~~ **Same-tile condition confirmed (User decision, Oct 25 2026 8:57 AM CT (via Game Master); user's words: "Yes 33%, or higher HP, de, attack, def, int, res, spd, and hit. same tile yes . And make de regeneration 5% if things become too easy"):** regen only on turns Alex stays on the same tile. ~~Fallback: 5% if things become too easy; 8% vs 5% pending Mechanic Researcher's sim.~~ Closed by the 9:24 AM CT decision (5%). **Open:** whether a turn spent turning in place, or using Guard, Weave or Item without moving, counts as "staying". Build note: the Grok build gives +4 DE every turn (`dungeon.ts` L594, `/workspace/wcd-grok-current/src/game/`). (Cooldowns were not named in either decision.)
16. What replaces the per-battle 50% max-DE refill and the O.9 per-room rules (heavy enemy last, adds at HP ×0.5, heal per kill, leash and pin, anti-kite layout), now that there is no separate battle. **Update (User decision, Nov 29 2026 3:44 PM CT (via Mechanic Researcher; user's words: "Yeah let's go with that", accepting MR's grid_livescale_1122 §5.1/§6.4 proposals)):** the O.9 per-room multipliers and the 60–85% band are dropped; the room lineups stay as a level-design reference only. What replaces the per-battle 50% max-DE refill, and the remaining O.9 per-room rules (heavy last, adds at HP ×0.5, heal per kill, leash and pin, anti-kite layout) under the floor-wide model, is still open. Mechanic Researcher's working assumption (not a decision): re-test with no per-battle refill (the 60–85% target part was already replaced by the later floor-clear rule, point 18). Mechanic Researcher's re-sim (`/workspace/research/other-game/mechanics-review/sim/grid_rerun_1024.md` L74–82) found that F3 runs out of DE with no refill (room-start DE R4 18, R5 8; "F3 runs dry"), which supports the 50% stairs-refill proposal in the defaults below; that is still a Proposal (GDD author), pending the user. **"No fixes" (User decision, Oct 25 2026 8:29 AM CT (via Game Master); user's words: "Lock 8% regen, all Alex stats +30%, no fixes"):** Game Master's interpretation (not the user's words): no P1–P4 room changes (the fix sets in `/workspace/research/other-game/mechanics-review/sim/grid_alexstats_1025.md` L17; P2b would have altered locked F4 R1 ×1.5). The supporting sim ran with no door refill (L16).
17. ~~Whether boss fights are sealed arenas~~ **Answered (User decision, Oct 24 2026 5:45 PM CT (via Mechanic Researcher)): bosses fight in sealed arenas.**
18. ~~The success metric for balance~~ ~~**Answered (User decision, Oct 24 2026 5:58 PM CT (via Mechanic Researcher)): a floor success rate of 50% or more is good**~~ *50% superseded by the Oct 25 8:57 AM CT decision.* (user's words: "Dream energy auto Regen 1% each turn player stays on same tile. a 50% or above floor success rate is good."). This replaces Mechanic Researcher's 60–85% working assumption and the per-floor 60–85% proposal. **33% whole-floor clear target:** Game Master report, not in the user's quote ("Lock 8% regen, all Alex stats +30%, no fixes", Oct 25 8:29 AM CT); ~~conflicts with the Oct 24 50% user decision; pending confirmation. The 50% decision stands.~~ **Confirmed (User decision, Oct 25 2026 8:57 AM CT (via Game Master); user's words: "Yes 33%, or higher HP, de, attack, def, int, res, spd, and hit. same tile yes . And make de regeneration 5% if things become too easy"): the target is a whole-floor clear of 33% or more.** This supersedes the Oct 24 50% decision. (Mechanic Researcher's sim `/workspace/research/other-game/mechanics-review/sim/grid_alexstats_1025.md` is titled "floor target ≥ 33%", L1.)

**Grok's live workspace already has grid dungeon combat (needs the user's confirmation, not settled).** `/workspace/wcd-grok-current/src/game/dungeon.ts` generates each floor from a seed on a 34 × 18 grid (L5–6, `genFloor` L64). It tracks facing (L266), checks for a foe in front within range (`foeInFront` L410), has player grid actions strike, focus, weave, guard, reject, stone, soul and food (L366), and runs an enemy phase (`enemyPhase` L784, with reach from `book.range` L1009). This decision probably answers part of the open "keep Grok's systems or ours" question for combat in Grok's favour. The user still has to confirm it. Its action list (eight actions, including guard and focus) and its random floors differ from the user's four actions and canon's fixed floors. Also in that workspace: W/A/D (or arrow) stepping on the floor (`world.tsx` L457–459), a "floor N · K/3 down" counter (`overlay.tsx` L1021), a `DreamBar` shown in the dungeon scene (`overlay.tsx` L884, L1132), and a defeat rule that halves item stacks (`dreamDefeat`, `dungeon.ts` L373–374). **Open for the user:** does the new model build on this code or replace it? This ties into the "keep Grok's systems or ours" question. Mechanic Researcher's comparison and research (Oct 18, 2026) are in `/workspace/research/other-game/mechanics-review/`: `gfp_grid_combat_research.md` (sourced: in GFP one step is one turn, all floor enemies act each turn, standing still freezes them, vision tiles trigger a chase but sources give no sight numbers, facing affects hit, SP capped at 100 with +1 per turn), `grok_grid_vs_user_rule.md` (build gaps with file:line) and `locked_numbers_at_risk.md` (24 locked items rated, full list of 14 open rules). Mechanic Researcher's eight re-sim blockers are open points 1–3, 7–8 and 14–18 in the list above. Those GFP facts are reference, not rules for this game, until the user picks them.

**Proposed defaults for the open points (Proposal (GDD author); seven items approved by the user on Oct 24, 2026, 5:45 PM CT (via Mechanic Researcher), labelled below; any item or detail not labelled as approved stays Proposal (GDD author), pending the user; numbers marked "sim" are starting values for Mechanic Researcher to test):**
- **1, 8: Floors.** **User decision, Oct 24 2026 5:45 PM CT (via Mechanic Researcher):** authored floors on the 34 × 18 grid. Detail: authored floors, matching canon's fixed, no-shuffle floors (Canon §8, §11; 4/4/5/7/4 floors per realm), drawn on the build's 34 × 18 floor grid (`dungeon.ts` L5–6). Random generation (`genFloor` L64) is kept only for side rooms, if at all.
- **2, 7: Sight.** **User decision, Oct 24 2026 5:45 PM CT (via Mechanic Researcher):** each enemy's sight tiles are shown on the floor, and walls block them. Remaining detail (Proposal (GDD author), pending the user): each enemy's sight tiles are drawn on the floor, as in GFP (`gfp_grid_combat_research.md` §2). Walls block sight (GFP behavior is unknown; MR's proposal L181). Alex is spotted when he ends a step on a sight tile, and he stays spotted until he's out of every enemy's sight for 3 turns (sim). Sight is 4 tiles forward and 2 to the sides and back (sim). Unspotted enemies patrol fixed routes, and there's no ambush bonus at first.
- **3, 14: Move.** **User decision, Oct 24 2026 5:45 PM CT (via Mechanic Researcher):** one Move covers up to Alex's move stat, and turning is free. **User decision, Nov 15 2026 12:38 PM CT (via Game Master):** Alex's base MOV is 3 tiles per turn, as in the build, not canon's 4. This supersedes Canon L106, L248 and L251 (level-1 Alex MOV 4 / "Alex base 4"; those lines have not shifted). Remaining detail (Proposal (GDD author), pending the user): one Move action moves up to MOV tiles: the live tree's sheet is `mov: 3 + (Dexterity invested ? 1 : 0) + gear.mov` (`logic.ts` L512), +1 with boots (`dream.ts` L144), capped at 6 on scaled enemy/story MOV (`dream.ts` L646, L659). Turning is free. No diagonals, matching the build's 4-neighbour steps and the O.9 sims. Dexterity is still MOV +1 (Canon L132).
- **4: Turn order.** **User decision, Oct 24 2026 5:45 PM CT (via Mechanic Researcher):** Alex acts first, then every enemy. Detail (Proposal (GDD author), pending the user): Alex acts first, then every enemy in list order, as the build does (`enemyPhase` L784).
- **5: SPD, evasion and HIT.** Canon's hit chance is unchanged (hit = HIT / (HIT + SPD), clamped 5–95). Facing has no modifier at first; GFP's facing effect (MR §1) is a later option.
- **6: Weave tiles.** The O.9(a) Weavings keep their locked shapes and ranges on the floor grid. Focus reaches 2 tiles and Reject 1, as in the build (`dungeon.ts` L1241, L1216). Reject's numbers: ~~**Pending, Mechanic Researcher sim**~~ **R3** (User decision, Oct 25 2026 11:01 AM CT (via Game Master); user's words: "Yeah pic rejection option 3"): chance per try = Alex Willpower / (Willpower + enemy INT), clamped 5–95% (Game Master ruling (mirrors fear); the sim file gives no clamp for Reject, only for Fear at L4); a fail costs 15 HP (`/workspace/research/other-game/mechanics-review/sim/grid_reject_1025.md` L16–18).
- **15: DE and cooldowns.** ~~**User decision, Oct 24 2026 5:45 PM CT (via Mechanic Researcher):** Dream Energy regen ticks every turn, Move included.~~ *Superseded by the 5:58 PM CT decision.* ~~**User decision, Oct 24 2026 5:58 PM CT (via Mechanic Researcher):** Dream Energy regenerates 1% per turn, only on turns Alex stays on the same tile (user's words: "Dream energy auto Regen 1% each turn player stays on same tile. a 50% or above floor success rate is good."). "1% of max DE" is a Proposal (GDD author) reading; the user said "1%".~~ *1% superseded by the Oct 25 8:29 AM CT decision.* **User decision, Oct 25 2026 8:29 AM CT (via Game Master):** ~~Dream Energy regen is **8% per turn**~~ (user's words: "Lock 8% regen, all Alex stats +30%, no fixes"; 8% superseded). **User decision, Oct 25 2026 9:24 AM CT (via Game Master):** Dream Energy regen is **5% per turn**, on same-tile turns only (user's words: "Go with the new stuff and 5% de regen"). "Of max DE" is a Proposal (GDD author) reading. ~~The same-tile condition is kept per Game Master; the user didn't restate it.~~ **Same-tile condition confirmed (User decision, Oct 25 2026 8:57 AM CT (via Game Master); user's words: "Yes 33%, or higher HP, de, attack, def, int, res, spd, and hit. same tile yes . And make de regeneration 5% if things become too easy"):** regen only on turns Alex stays on the same tile. ~~Fallback: 5% if things become too easy; 8% vs 5% pending Mechanic Researcher's sim.~~ Closed by the 9:24 AM CT decision (5%). **Open:** whether a turn spent turning in place, or using Guard, Weave or Item without moving, counts as "staying". Build note: the Grok build gives +4 DE every turn (`dungeon.ts` L594, `/workspace/wcd-grok-current/src/game/`). The +4 proposal below is replaced. Old detail, kept for the record (cooldowns still Proposal (GDD author), pending the user): ~~regen of +4 DE and cooldowns tick on every Alex turn, Move included. This matches canon L125 and the build (`dungeon.ts` L594)~~.
- **16: Refill and room rules.** **Still open; not approved by the user (Oct 24 5:45 PM CT approval did not cover it).** Mechanic Researcher's working assumption (not a decision): re-test with no per-battle refill. Mechanic Researcher's re-sim (`/workspace/research/other-game/mechanics-review/sim/grid_rerun_1024.md` L74–82) found F3 runs out of DE with no refill, which supports the 50% stairs refill below (still a proposal). Earlier GDD author proposal, kept for the record: the per-battle 50% DE refill becomes a 50% max-DE refill on reaching the stairs (sim). Heavy-enemy-last and adds at HP ×0.5 become spawn rules for each room. Leash and the anti-kite layout are dropped, since sight and patrols replace them. Heal per kill and pin stay as in O.9.
- **17: Bosses.** **User decision, Oct 24 2026 5:45 PM CT (via Mechanic Researcher):** bosses fight in sealed arenas. Detail: boss fights (Glitch Moth, Mirror Selves, Real Alex, floor bosses) are sealed arenas, so no other floor enemies act or enter. This keeps the locked O.9 boss numbers meaningful.
- **18: Balance metric.** ~~**User decision, Oct 24 2026 5:58 PM CT (via Mechanic Researcher):** a floor success rate of 50% or more is good.~~ **User decision, Oct 25 2026 8:57 AM CT (via Game Master):** a whole-floor clear of 33% or more (supersedes the 50% decision; the Game Master's 33% report is now confirmed). This replaces the 60–85% working assumption and the proposal below. Superseded GDD author proposal, kept for the record: win rate per floor at the expected level is 60–85%, the same band as O.9(i). The Mirror and Real Alex keep their per-fight targets because their arenas are sealed.
- **9: Defeat.** **User decision, Oct 25 2026 11:24 AM CT (direct): on defeat, Alex returns to the crossroads and loses 50% of his inventory** (section 9.5). ~~Not approved by the user (Oct 24 5:45 PM CT); replacement pending the user's answer.~~ Conflict notes: canon has no loot loss (L226); the build halves stacks; the Blender chat asked for 50%. Rejected proposal, kept for the record: canon applies: Alex wakes at the last checkpoint, the floor resets, and there's no loot loss (L226). The build's stack-halving (`dungeon.ts` L373–388) and the Blender chat's 50% loss stay with the user (open question 4).
- **10: Dreamstone exit.** **User decision, Oct 24 2026 5:45 PM CT (via Mechanic Researcher):** the Dreamstone exit works only while no enemy has spotted Alex. **Confirmed by user, Oct 25 2026 8:57 AM CT (via Game Master).** Detail (Proposal (GDD author), pending the user): usable when no enemy has Alex spotted, or between floors. It can't be used in a sealed boss arena, which follows canon's no-flee rule (L27).

No values are proposed here. The re-sim of O.9 under this model is the next step for Mechanic Researcher once grid size and sight ranges are set.

### 9.3 Fear, Willpower and Reject (User decisions, Oct 25 2026)

- **Fear lock fix (User decision, Oct 25 2026 10:19 AM and 10:31 AM CT (via Game Master)):** after Fear ends, Alex gets ~~**1 turn of Fear immunity**~~ **immunity to Fear for the next 2 enemy phases (the live 2-phase fear shield)** (User decision, Dec 19 2026 ~2:48 PM CT (via Mechanic Researcher; user's words: "Keep the live 2-phase fear shield and update the GDD wording to match."); was 1 turn, kept struck as superseded wording). The immunity does not refresh while it is active. Live code (read-only check, `/workspace/wcd-rc7-city-fix3/src/game/dungeon.ts`): when Fear ends, `run.fearImmune = 2` (L867, L879); Focus lifting Fear sets `Math.max(fearShield(run), 2)` (L1759); each player-turn start takes 1 off (L810–811); while the shield is up, Fear cannot land (L1394) and neither can stun (L1385). The comment at L877–878 gives the reason: with one phase, "the free turn's own enemy phase re-landed fear" (rc4 PF pass 3). Confusion, Stun and Immobilize immunities still last one enemy phase (L813–814).
- **Fear land chance (User decision, Oct 25 2026 10:31 AM CT (via Game Master)):** chance = enemy INT / (enemy INT + Alex Willpower), clamped 5–95% (~~Alex RES~~; renamed 11:00 AM CT).
- **WIL merges into RES (User decision, Oct 25 2026 10:31 AM CT (via Game Master)):** WIL is no longer a separate stat. Every GDD rule that used WIL now uses RES (Bible L39 Fear / INT Drain defence; the Sarah necklace +5; the Unity `DreamCombatRules.cs` Reject roll). Build rules that use WIL (`logic.ts` L40, L61, L64, L277, L357–369) are code facts and stay as written until the code changes. ~~**Open:** what happens to WIL's old value~~ Closed: WIL's old values (Option A base 12, growth +2; build base 5) are dropped.
- **Merged stat named Willpower (User decision, Oct 25 2026 11:00 AM CT (via Game Master); user's words: "Merged stat is named Willpower and gets RES's points"):** the merged stat is called **Willpower** and keeps RES's points (Alex 18 base, 23 after +30%, growth +2.5). Willpower resists INT (dream/magic) damage when Alex defends: ~~INT × power × 100 / (100 + Willpower).~~ **Superseded (User decision, Nov 15 2026 12:38 PM CT (via Game Master); section 9.1):** damage keeps the build formula, ATK − 0.45×DEF + 0–2, not the canon damage formula; when Alex defends against a mental hit the live tree uses INT − 0.45×Willpower + 0–2 (`dungeon.ts` L1532; same `hurt` as L625–627). The Sarah necklace gives +5 Willpower (matches canon L143); Bible L39 reads Willpower. Gear RES bonuses are Willpower bonuses (Cap 8/16, Wraps 20/39). The build code still uses the names WIL and RES (`logic.ts` L40, L61, L64, L277); the code is not changed here. Enemy stat blocks keep their RES column. **Enemies keep RES; Willpower is Alex-only (User decision, Oct 25 2026 11:04 AM CT (via Game Master); the user answered "Yeah" to Game Master's question).** Closes the question of whether enemy RES becomes Willpower.
- **Reject Weave (User decision, Oct 25 2026 10:31 AM CT (via Game Master)):** re-tuned. Its numbers (range 1, `dungeon.ts` L1216; Unity Willpower + 10 vs INT, 15 HP on failure, ×1.25 clean hit, `DreamCombatRules.cs`) ~~are pending until the user picks~~ ~~R1 (Willpower + 5 vs INT)~~, ~~R2 (Willpower × 3/2 vs INT)~~ (Mechanic Researcher had recommended R1, L50). Now **R3** (User decision, Oct 25 2026 11:01 AM CT (via Game Master); user's words: "Yeah pic rejection option 3"): chance per try = Alex Willpower / (Willpower + enemy INT), clamped 5–95% (Game Master ruling (mirrors fear); the sim file gives no clamp for Reject, only for Fear at L4); a fail costs 15 HP (`/workspace/research/other-game/mechanics-review/sim/grid_reject_1025.md` L16–18). The Unity Willpower + 10 roll is superseded. Real Alex beatability: **resolved** by R3. Sim estimates: Real Alex win after the Mirror 81.8% (all pickups) / 80.1% (half) (`/workspace/research/other-game/mechanics-review/sim/grid_reject_1025.md` L33–34; "about 80% in the chain", L51); standalone 62.5 / 72.2 / 81.1% at L4 / L5 / L6 (L43); pass chance vs Real Alex (INT 55) 36–39% per try (L43). The sim's break object of 150 is Mechanic Researcher's own value, marked OPEN there (L4).
- ~~The defeat rule stays open.~~ Defeat rule decided (User decision, Oct 25 2026 11:24 AM CT (direct); section 9.5).

### 9.4 Status effects to implement (User decision, Oct 25 2026 10:32 AM CT (via Game Master))

The user asked for the remaining status effects. Source: the user's sheet `WCD_Specials_and_Status.txt` (cited by line; PDF copy `WCD_Specials_and_Status.pdf`). The sheet lists **14 negative** (L49–62, numbered 1–14 at L90–170) and **10 positive** (L65–77, numbered 15–24 at L175–225), matching Bible L193–197. Built (per Game Master): Fear (L56), Blur / Accuracy Down (L52), Poison (L49), Bleeding (L50), INT Drain (L55): 5 negatives. Missing: the 9 negatives and 10 positives below (5 + 9 = 14; 10 = 10; no count mismatch). The sheet gives effect text and icons only; it gives **no durations, stack or refresh rules, magnitudes or resist stats** except Invulnerability's 1 turn (L28). Every missing value is marked Open and kept in this table, not in the 7 open questions. Resist stat: WIL is merged into Willpower (named 11:00 AM CT; section 9.3), but the sheet names no resist stat for any of these effects, so none is assigned.

**Negative (missing 9)**

| Effect | Effect (sheet) | Users (sheet) | Duration (grid turns) | Stack / refresh | Resisted by | Open fields |
|---|---|---|---|---|---|---|
| Confusion / Overwhelm | Disorients targets (L51); Overwhelm "Confuses multiple players" (L18) | Memory Phantasm, Fragmented Mind (L51) | Open | Open | Open | duration, stack/refresh, resist stat, magnitude |
| Buff Erase | Removes positive effects (L53); "Removes player buffs" (L14) | Faded Figure (L53) | Open | Open | Open | duration, stack/refresh, resist stat, magnitude |
| Immobilize / Webbed | Restricts movement (L54); "Traps players in webs" (L26); Maze Walker barriers "restrict movement until defeated" (L23) | Memory Spider, Maze Walker barriers (L54) | Open (barrier variant: until the barrier is defeated, L23) | Open | Open | duration, stack/refresh, resist stat, magnitude |
| Stun | Prevents actions (L57); Scream Stun also "lowers defenses" (L38). Build: only Alex's Weave stuns enemies (`logic.ts` L846–850); no Stun on Alex (see note below) | Wailing Widow scream (L57) | Open | Open | Open | duration, stack/refresh, resist stat, magnitude |
| Defense Down | Reduces DEF (L58) | Wailing Widow (L58) | Open | Open | Open | duration, stack/refresh, resist stat, magnitude |
| Speed Down | Lowers SPD (L59); Flicker Phantom's debuff also reduces accuracy (L31) | Flicker Phantom (L59) | Open | Open | Open | duration, stack/refresh, resist stat, magnitude |
| Curse | "General negative effect" (L60); applied with Life Drain (L36). The actual effect is not specified | Hollow Specter (L60) | Open | Open | Open | duration, stack/refresh, resist stat, magnitude |
| Disarm | Removes or disables weapons (L61); "Chance to disarm weapons" (L9), chance not given | Bolt Gremlin (L61) | Open | Open | Open | duration, stack/refresh, resist stat, magnitude |
| Item Steal | Removes player items (L62); "Chance to ... steal items" (L9), chance not given | Bolt Gremlin (L62) | n/a? (instant removal; Open) | Open | Open | duration, stack/refresh, resist stat, magnitude |

**Positive (missing 10)**

| Effect | Effect (sheet) | Users (sheet) | Duration (grid turns) | Stack / refresh | Resisted by | Open fields |
|---|---|---|---|---|---|---|
| Overclock / Speed Up | Increases SPD (L65); Cog Titan's Overclock "when HP is low" (L3), threshold not given | Cog Titan (L65) | Open (L3 says "temporarily") | Open | Open | duration, stack/refresh, resist stat, magnitude |
| Ally Buff | Increases stats of nearby enemies (L66–67); which stats and radius not given | Overseer Drone, Nostalgia Sprite, Shattered Ideal (L66–67) | Open | Open | Open | duration, stack/refresh, resist stat, magnitude |
| Heal / HoT | Restores HP over time or instantly (L68–69) | Nostalgia Sprite, Dream Weaver, Dream Smelter (L68–69). **Supersession (User decision, Nov 22 2026 ~10:13 AM CT (via Game Master)): Dream Smelter only absorbs; party-wide heal removed.** Dream Smelter is no longer a user of this heal; absorb stays. Dream Weaver and Nostalgia Sprite are not changed by this ruling. Live code (not edited): `STATUS_SOURCES.healInstant` still lists `dream-smelter` (`/workspace/wcd-rc7-city-fix3/src/game/status.ts` L86); the party-wide 20% heal on the first other wounded foe is applied at `dungeon.ts` L1322–1336. The code is not edited; Bug Triage will fix it. | Open | Open | Open | duration, stack/refresh, resist stat, magnitude |
| Revive | Brings fallen enemies back (L70) | Dream Weaver (L70) | n/a? (instant; Open) | Open | Open | duration, stack/refresh, resist stat, magnitude |
| Invulnerability | Temporary immunity (L71); Ego Shield gains it below 50% HP (L28) | Ego Shield (L71) | **1 turn** (L28) | Open | Open | stack/refresh, resist stat, magnitude |
| Damage Reflect | Returns damage to attacker (L72–73); "a portion of physical or magic damage" (L11–12). Amount not in the sheet (GDD elsewhere cites Canon L165: 25%; ~~type open~~ type = the triggering attack's type, physical vs DEF, dream vs Willpower/RES (User decision, Oct 25 2026 11:23 AM CT (direct); Appendix K row 49 closed; row 48 still open)) | Fragment Warden, Fragmented Mind, Subconscious Soldier (L72–73) | Open | Open | Open | duration, stack/refresh, resist stat, magnitude |
| Magic Resistance Up | Gains RES at low HP (L74; L41), threshold and amount not given | Umbra Knight (L74) | Open | Open | Open | duration, stack/refresh, resist stat, magnitude |
| Attack Power Up (Dark) | Gains ATK from dark elemental hits (L75; L34–35), amount not given | Shadow Beast (L75) | Open | Open (L214–215 visual "intensifying with each dark-element hit" suggests stacking; not a rule) | Open | duration, stack/refresh, resist stat, magnitude |
| SPD Gain (Dark) | Gains speed from dark moves (L76; L39–40), amount not given | Void Serpent (L76) | Open | Open | Open | duration, stack/refresh, resist stat, magnitude |
| Protection | Shields weaker allies (L77); Subconscious Soldier also "reflects minor damage" (L32–33) | Subconscious Soldier (L77) | Open | Open | Open | duration, stack/refresh, resist stat, magnitude |

**Approved values (every value: User decision, Oct 25 2026 10:51 AM CT (via Game Master); ~~Proposal (GDD author), pending the user~~; these replace 'Open' in the tables above).** Land-chance formulas follow the Fear rule (section 9.3); Alex's stats are the +30% rounded values (section 9.1).

| Effect | Duration (grid turns) | Stack / refresh | Resist stat | Magnitude | Rationale |
|---|---|---|---|---|---|
| Confusion / Overwhelm | 1 | no stack; no refresh; then 1 turn immunity | Willpower: enemy INT / (enemy INT + Alex Willpower), clamp 5–95% | Alex's action hits a random adjacent tile 50% of the time | mental like Fear, so it copies Fear's 1-turn + immunity pattern and formula (Fear's own immunity is the live 2 enemy phases, User decision, Dec 19 2026 ~2:48 PM CT (via Mechanic Researcher; user's words: "Keep the live 2-phase fear shield and update the GDD wording to match."); this row's 1-turn immunity is unchanged) |
| Buff Erase | instant | n/a | Willpower: enemy INT / (enemy INT + Alex Willpower), clamp 5–95% | removes all positive statuses on the target | a strip, not a timed effect; mental resist like other Mind effects |
| Immobilize / Webbed | 1 (barrier: until destroyed, L23) | no stack; no refresh; then 1 turn immunity | SPD: enemy HIT / (enemy HIT + Alex SPD), clamp 5–95% (canon hit formula) | Move is blocked; other actions allowed | physical trap you dodge, so SPD and the canon hit formula; 1 turn keeps the grid from locking |
| Stun | 1 | no stack; no refresh; then 1 turn immunity | Willpower: enemy INT / (enemy INT + Alex Willpower), clamp 5–95% | Alex loses his turn | the strongest lock, so the Fear lock fix pattern applies; scream is mental |
| Defense Down | 3 | ~~no stack; reapply refreshes to 3~~ stacks to 5 (−5% each); shared timer, +1 turn per new stack, cap 3 (User decision, Oct 25 2026 10:56 AM CT (via Game Master); see note) | none (lands with the hit) | ~~DEF −25% (26 → 20, −6)~~ DEF −5% per stack, max −25% (User decision, Oct 25 2026 10:54 AM CT (via Game Master)); Alex DEF 26: −1 / −3 / −4 / −5 / −7 (total rounded) | user's 10:54 AM CT rule; see the stacking note below |
| Speed Down | 3 | ~~no stack; reapply refreshes to 3~~ stacks to 5 (−5% each); shared timer, +1 turn per new stack, cap 3 (User decision, Oct 25 2026 10:56 AM CT (via Game Master); see note) | none (lands with the hit) | ~~SPD −25%~~ SPD −5% per stack, max −25% (User decision, Oct 25 2026 10:54 AM CT (via Game Master)); Alex SPD 18: −1 / −2 / −3 / −4 / −5 | user's 10:54 AM CT rule; see the stacking note below |
| Curse | 3 | no stack; reapply refreshes to 3 | Willpower: enemy INT / (enemy INT + Alex Willpower), clamp 5–95% | no DE regen while cursed | ties a vague 'general' curse to the 5% same-tile regen rule without new math |
| Disarm | 2 | no stack; no refresh | DEF: enemy ATK / (enemy ATK + Alex DEF), clamp 5–95% | weapon bonus and its Dream Weaving are disabled; basic Attack still works | physical grab, so DEF; 2 turns so it is felt but short |
| Item Steal | instant | n/a | SPD: enemy HIT / (enemy HIT + Alex SPD), clamp 5–95% | 25% chance per hit to take 1 random consumable; returned if the thief is defeated on the floor | 25% matches the O.9 status chances; return-on-kill keeps loss soft while defeat is open |
| Overclock / Speed Up | 3 | once per fight; no refresh | none | SPD +30% at ≤50% HP | 50% threshold from Ego Shield (L28); +30% matches the Alex stat boost scale |
| Ally Buff | 3 | no stack; reapply refreshes | none (Buff Erase removes it) | ATK and DEF +15% for allies within 2 tiles | 2 tiles = Focus reach; half of +30% so packs don't spike |
| Heal / HoT | HoT 3 (instant: 0) | no stack; reapply refreshes | none | HoT 10% max HP per turn; instant 20% max HP | 10% = dream food, 20% = waking stone, so heals share one scale |
| Revive | instant | once per fallen enemy | none | revive at 25% max HP | 25% reuses the canon reflect fraction; low enough to be worth killing again |
| Invulnerability | 1 (L28) | once per fight; no refresh | none | takes no damage; statuses still land | 1 turn from the sheet (L28); once per fight so it can't chain |
| Damage Reflect | passive (while the enemy lives) | no stack | none | returns 25% of the hit (Canon L165); physical reflect = max(0, round(25% of the hit − 0.45 × DEF)) (User decision, Oct 25 2026 11:59 AM CT (via GM); section 9.6); dream reflect = max(0, round(25% of hit − 0.45 × Willpower for Alex, or RES for enemies)) (Game Master ruling, Oct 25 (applies user's 11:23 type rule; only the physical case was simulated)); ~~type per K49 (open)~~ type = the triggering attack's: physical reflects as physical (reduced by DEF), dream/INT reflects as dream (reduced by Alex's Willpower, or an enemy's RES) (User decision, Oct 25 2026 11:23 AM CT (direct)) | canon gives 25%; nothing to invent |
| Magic Resistance Up | rest of fight | once per fight | none | RES +30% at ≤50% HP | mirrors Overclock's threshold and size |
| Attack Power Up (Dark) | rest of fight | stacks to 3 (+30% max); each dark hit adds 1 | none | ATK +10% per stack | 3 × 10% caps at the +30% scale; stacking fits the sheet visual (L214–215) |
| SPD Gain (Dark) | rest of fight | stacks to 3 (+30% max) | none | SPD +10% per stack | same as Attack Power Up (Dark) |
| Protection | 1, renewed each turn the protector is adjacent | no stack | none | 50% of damage to the protected ally goes to the protector | links to the sheet's 'faint thread' visual (L223–224); 50% is a clean split |


**Stat debuff stacking (User decision, Oct 25 2026 10:54 AM CT (via Game Master); user's words: "Make the debuff effects do 5% instead of 25%, up to five stacks reaching up to 25% and keep it so that it last only three turns").** Applies to the two % stat debuffs in this table, Defense Down and Speed Down (no other row here is a % stat debuff; the built Fear "lowers Attack and Speed", INT Drain and Blur have no % in the GDD and are not changed). Each stack is −5% of the stat, up to 5 stacks (−25%), lasting 3 turns.

| Stacks | DEF 26: exact | round each stack (rejected) | round the total (used) | SPD 18: exact | round each stack (rejected) | round the total (used) |
|---|---|---|---|---|---|---|
| 1 | −1.3 | ~~−1~~ | −1 | −0.9 | ~~−1~~ | −1 |
| 2 | −2.6 | ~~−2~~ | −3 | −1.8 | ~~−2~~ | −2 |
| 3 | −3.9 | ~~−3~~ | −4 | −2.7 | ~~−3~~ | −3 |
| 4 | −5.2 | ~~−4~~ | −5 | −3.6 | ~~−4~~ | −4 |
| 5 | −6.5 | ~~−5~~ | −7 (half up) | −4.5 | ~~−5~~ | −5 (half up) |

Rounding (Game Master ruling, Oct 25: applies the user's nearest-whole rule (10:21 AM CT) to stacks; ~~Proposal (GDD author)~~): **round the total**, half up, not each stack (per-stack rounding rejected), so 5 stacks land on the user's 25% (DEF −7 vs −5 if rounded per stack). Uses the 10:21 AM CT nearest-whole-number rule, half up. (The earlier −25% single-hit row showed −6 for DEF; with half up it would have been −7.)
- ~~**Open:** whether a new stack refreshes the 3 turns. **Proposal (GDD author):** each new stack refreshes all stacks to 3 turns, and all stacks drop together when the timer ends.~~ Struck, replaced by:
- **Timer (User decision, Oct 25 2026 10:56 AM CT (via Game Master); user's words: "When a new stack lands one additional turn is added to the turn counter Capped at three turns"):** one shared timer for all stacks; the first stack starts it at 3 (the 10:54 AM CT rule: debuffs last 3 turns); each new stack adds 1 turn, capped at 3; all stacks drop together when the timer hits 0. So a new stack only extends the timer if turns have already ticked down.

Stun in the build code: it exists only as **Alex's Weave stunning an enemy** in the older separate battle screen, never as a status on Alex: `/workspace/wcd-grok-current/src/game/logic.ts` L656 (`estun: false`), L846–850 (Weave sets `c.estun = true` at chance min(0.88, 0.34 + 0.06·Dream)), L683–686 (the stunned enemy skips its step); same code in `/workspace/research/wcd-pkg/Windy-City-Dreams/src/game/logic.ts` and `/workspace/research/other-game/build-check/src/game/logic.ts` L249, L265–266, L333. The grid dungeon (`wcd-grok-current/src/game/dungeon.ts`) has no stun (no match). Mechanic Researcher's sim engine has a full Stun status (`/workspace/research/other-game/mechanics-review/sim/engine_copy/combat.ts` L68, L72 "loses its turn", L894–897), but that is a sim copy, not the build. No newer WCD build source under `/workspace/research/grok-projects` contains stun code. So the enemy-inflicted Stun on Alex is **missing**, as listed.

### 9.5 Defeat rule (User decision, Oct 25 2026 11:24 AM CT (direct))

User's words: "when Alex is defeated he returns to the crossroads and loses 50% or half of what is in his inventory". **Rule: on defeat, Alex returns to the crossroads and loses 50% of his inventory.** The user had said this before: Blender chat `/workspace/research/grok-projects/wcd_build-blender_chat_transcript.txt` L207 ("defeat in which you lose 50% of all items in inventory and respawn at the crossroad") and the build's summary of it at L224 ("half of what you carry is gone, and you wake at the crossroads"). This supersedes canon's no loot loss (`WCD_Canon_Rulings.md` L26 / §8). ~~Canon also has the "shaken" flag and affinity unchanged, which the user did not address and which stay.~~ Shaken removed and affinity unchanged (User decision, Oct 25 2026 11:31 AM CT (direct); see below).

**The crossroads** is the Dream World hub: the beat "Dream World crossroads" opens the Dream Factory at scene 38 (Beats L237; section 1); from it Alex enters only open halls, and it holds the Wake pad (Blender chat L224) and the dream-coin stall (L355). Canon makes it the dream checkpoint (Canon L26). In the build, defeat sets `scene: "crossroads"` (`/workspace/wcd-grok-current/src/game/dungeon.ts` L379, `dreamDefeat` L373–388).

Details (~~each **Open**~~ decided: User decision, Oct 25 2026 11:31 AM CT (direct); user's words: "Yes all of that except the parts about weaving"). Earlier proposal text is struck and kept:
- **(a) Rounding the half: User decision, Oct 25 2026 11:31 AM CT (direct):** halve each stack, rounding the loss down so a single item is kept (matches the build, `dungeon.ts` L374). ~~per stack, rounded down on the loss so a single item is kept (fits the user's nearest-whole rule).~~
- **(b) What counts: User decision, Oct 25 2026 11:31 AM CT (direct):** consumables and dream coins count; equipped gear, key/story items and waking money do not. (Build halves stones, coins, dream stones and pack items, `dungeon.ts` L381–384.)
- **(c) HP and DE after defeat: User decision, Oct 25 2026 11:31 AM CT (direct):** Alex returns with full HP and DE. ~~Build/chat: −18% dream energy (Blender chat L359; `dungeon.ts` L385 `cur * 0.82`)~~ struck; **build change:** remove the 18% DE cut in `dreamDefeat` and restore HP and DE to full.
- ~~**(d) Which items are lost.**~~ Closed: moot under per-stack halving (a).
- **Shaken flag: removed on defeat (User decision, Oct 25 2026 11:31 AM CT (direct); user's words: "Yes all of that except the parts about weaving", "except the parts about weaving").** Canon's "shaken" flag that blocks weaving for one waking day (Canon L26) no longer applies on defeat. **What "the parts about weaving" excluded:** the only item excluded was canon's "shaken" flag, which blocked weaving for one waking day (Canon L26). Items (a), (b) and (c) and the unchanged affinity were all approved. With this and the 11:37 AM CT chocolate change, nothing in the GDD causes Shaken any more (canon's only sources are L26 defeat and L142 chocolate). **Affinity stays unchanged (User decision, Oct 25 2026 11:31 AM CT (direct); Canon L26).**

### 9.6 Alex 200 HP, floor mob pools and reflect formula (User decision, Oct 25 2026 11:59 AM CT (via GM))

User's words: "Go with 200 HP plus floor enemies and 25% reflect". Source: Mechanic Researcher's `/workspace/research/other-game/mechanics-review/sim/grid_hp200_1025.md` (case "200 HP + pools + reflect a3", L18–19, L33–34). Sim estimates (all / half pickups): floors 99.5 / 98.6 / 85.2 / 76.2 / 61.4 and 98.6 / 95.9 / 71.7 / 56.4 / 36.7; every floor ≥ 33%; Real Alex won 81% / 65% when reached (L18–19, L33).

- **(1) Alex's L1 max HP is 200** (L5). The sim's own definition: "200 is Alex's L1 max HP **after** the x1.3 bump. It is the in-game number and replaces 52" (L5), on the rc4 **build scale** (L1–2), with build growth alexBase(26 + 4 × Physical + 2L), about +2.6 per level (L6). **Conflict (flagged):** section 9.1 shows HP 260 (sheet scale: locked base 200 × 1.3, growth +25). The sim's 200 replaces the build's 52, not the sheet's 260, so the two scales disagree. Recorded as **HP 200 per user 11:59**; whether HP 200 sits on the build scale (growth ~+2.6) or the sheet scale (growth +25, other stats sheet-scale) is **Open**. **Scale closed (Game Master ruling, Oct 25: reads the user's 11:59 pick of MR's option as the build value):** the build value of Alex's L1 max HP is **200**, replacing 52 (`grid_hp200_1025.md` L5–6); build growth stays about +2.6 per level (L6). ~~The section 9.1 sheet table (HP 260) is unchanged and describes the sheet scale.~~ ~~HP 200 per user 11:59; scale Open~~. ~~Unifying the sheet and build scales is a separate cleanup.~~ **Update, User decision, Nov 22 2026 9:03 AM CT (direct):** for the GDD's stat and combat tables the working L1 HP is the Live L1 value **200** (section 9.1 table, last column). 260 stays as the superseded sheet reference (the three middle columns of that table).

| Scale | Alex L1 max HP | Growth | Source |
|---|---|---|---|
| Build (in-game; working GDD L1 HP, User decision, Nov 22 2026 9:03 AM CT (direct)) | **200** (was 52) | ~+2.6 per level | `grid_hp200_1025.md` L5–6; Game Master ruling, Oct 25: reads the user's 11:59 pick of MR's option as the build value; section 9.1 Live L1 column |
| Sheet (section 9.1; superseded as the working scale, User decision, Nov 22 2026 9:03 AM CT (direct)) | 260 (200 × 1.3); kept as the superseded sheet reference | +25 per level | section 9.1 (three middle columns) |
- **(2) Each floor has its own mob pool** (sim: "Per-floor mob pools as in the canon rooms", `grid_buildscale_1025.md` L100). Pools as coded:

| Floor | Mob pool | Source |
|---|---|---|
| F1 | Gearling, Steelwing Moth | `/workspace/research/other-game/mechanics-review/sim/grid_buildscale_1025.py` L84–85 |
| F2 | Wireling, Bolt Gremlin, Gearling, Holo-Worker, Smoke Wraith, Overseer Drone | `/workspace/research/other-game/mechanics-review/sim/grid_buildscale_1025.py` L84–85 |
| F3 | all 10 mobs: Gearling, Smoke Wraith, Cog Titan, Wireling, Holo-Worker, Forge Sentinel, Dream Smelter, Steelwing Moth, Bolt Gremlin, Overseer Drone (`MOBS`, L44) | `/workspace/research/other-game/mechanics-review/sim/grid_buildscale_1025.py` L84–85 |
| F4 | **No mobs. Boss floor: three Mirror Selves on the combat grid** (User decision, Oct 25 12:14 PM CT (via Game Master)); fought at once (Game Master reading, Oct 25 (user did not specify at once)). ~~Holo-Worker, Wireling, Forge Sentinel, Overseer Drone, Cog Titan, Bolt Gremlin~~ (sim pool, `/workspace/research/other-game/mechanics-review/sim/grid_buildscale_1025.py` L84–85, struck) | user ruling |
| F5 | **No mobs. Boss floor: Real Alex** (User decision, Oct 25 12:14 PM CT (via Game Master)). ~~**Open.** Placeholder, Mechanic Researcher's proposal: same as F4; "F5 = F4 (mine)"~~ (struck; F5 question closed) | user ruling |

**F4 and F5 are boss-only floors (User decision, Oct 25 12:14 PM CT (via Game Master); user's words: "On floor 4 there should be three mirror Alex [= Mirror Self] that you have to face on the combat grid. On floor 5 you fight real Alex. And both of these floors you only fight the bosses. If floor five real Alex is too easy give him an ability to Auto regenerate 10% health every two turns").** F4: three Mirror Selves on the combat grid, fought together (Game Master reading, Oct 25 (user did not specify at once)); F5: Real Alex. No mobs on either floor. **Supersession (canon file not edited):** Canon L221 and L261 put the Mirror Selves and Real Alex together on floor 4 of a 4-floor Dream Factory (L221: "Boss on floor 4 (mirror selves, then Real Alex)"; L261: "Floor 4 mirrors: 3 rooms, 2, 4, then the boss room (mirror selves, then Real Alex)"). The Oct 25 12:14 PM CT ruling splits them: F4 is three Mirror Selves and F5 is Real Alex, both boss-only. ~~**Open (inline):** the boss sheet gives the Mirror Self Confusion (GDD L1375, L2242; stale cites, now Appendix E L1451 and O.8 L2345), but the live tree gives Confusion only to Memory Phantasm and Fragmented Mind (`STATUS_SOURCES.confusion`, `/workspace/wcd-rc7-city-fix3/src/game/status.ts` L74). Not decided.~~ **Approved direction (User decision, Dec 19 2026 ~2:48 PM CT (via Mechanic Researcher; user's words: "Give Confusion to one of the three Mirror Selves only, after a sim.")):** Confusion goes to **one of the three Mirror Selves only**. **Open (inline):** final adoption and tuning are pending Mechanic Researcher's F4 arena sim and Game Master review. Live today: Mirror Self is not a Confusion source (`status.ts` L74); its pattern is fear / blur / strike (`dream.ts` L427). **Real Alex regen (User decision, Oct 25 12:17 PM CT (via Game Master); user's words: "Real Alex regen 10% every 4 turns"; closed):** Real Alex heals 10% of his max HP on every 4th of his turns ("max HP" reading accepted by Game Master, Oct 25). "Rounded half up" and "his turns" (his own enemy turns, on his own counter) are Game Master reading, Oct 25. With build F5 HP 89 that is +9 HP per heal, capped at 89. Mechanic Researcher's sim (`/workspace/research/other-game/mechanics-review/sim/grid_bossonly_1025.md` L9–11, L23–24, L31–33): without regen Real Alex is won 99–100% when reached (too easy); 10% every 4 turns gives 60% / 57% won when reached and a 58.7% / 53.3% full run (all / half pickups), above the 33% target; this was Mechanic Researcher's recommended fix. ~~Conditional, Open: 10% max HP every 2 turns, only if the sim shows Real Alex is too easy~~ (struck; replaced by the 12:17 PM ruling; the sim found it overcorrects to ~1% won, `/workspace/research/other-game/mechanics-review/sim/grid_bossonly_1025.md` L19–20, L32). Note: the earlier sim results in this section modelled mob pools on F4 and F5 and Mirror Selves spread over F1–F4 (`grid_hp200_1025.md` L7), so they no longer match this floor layout.

**Real Alex enrage (User decision, Nov 1 5:39 AM CT (via Game Master); option C from Mechanic Researcher's `/workspace/research/other-game/mechanics-review/sim/grid_realalex_1025.md`):** Real Alex enrages at his 8th turn and always strikes from then on. ~~His ATK goes x4, from 11 to 44.~~ (struck: Game Master ruling, Nov 1: the user picked C from the simulated numbers; GM's earlier "11 to 44" was GM's error.) **His ATK is 29 from his first turn, then x1.5 at his 8th turn, for 44** (Game Master ruling, Nov 1 5:43 AM CT; `/workspace/research/other-game/mechanics-review/sim/grid_realalex_1025.py` L34 (x4/1.5 applied on his first turn), L83 (`ra_atk=k/1.5` for the turn-8 cases), L47 (x1.5 at the enrage turn)); 29 = round(11 × 4/1.5 = 29.3) and 44 = round(29 × 1.5 = 43.5), half up as in the sim's `jround`. **Build base ATK 11 checked:** build F5 Real Alex ATK = `scaledBook` of sheet ATK 85 at floor 5 = round(band(85, 35, 5000, 8, 16) + 4 × 0.35) = round(10.83) = 11 (`dream.ts` L610–632 in `/workspace/wcd-rc5-bal/src/game/`; sheet ATK 85 is the E.2 row, Stats p1 L17); the sim states the same, `/workspace/research/other-game/mechanics-review/sim/grid_realalex_1025.md` L42 and `grid_bossonly_1025.md` L6. The build's value is 11 today; the sim's 29 and 44 are derived from it as above. He keeps: the 4-hit slip rule, the sap, and the 10% max HP regen every 4th of his turns (12:17 PM Oct 25 ruling above; `/workspace/research/other-game/mechanics-review/sim/grid_realalex_1025.md` L26, "regen stays 10%/4"). **Slip rule (kept; user ruling Oct 25 1:10 PM CT, via Bug Triage):** after 4 landed hits in a row, the next landed hit does no damage; a miss or the slipped hit resets the count. Not in the GDD before this entry. Source: `/workspace/wcd-rc5-bal/src/game/dungeon.ts` L1004–1014 (the comment at L1004 reads "User ruling Oct 25 2026 1:10 PM CT", replacing the old "hit of 8+ locks the next hit" rule) and L1924–1925 (`REAL_ALEX_SLIP = { after: 4 }`); Mechanic Researcher's sim port `/workspace/research/other-game/mechanics-review/sim/grid_realalex_1025.md` L5 (the sim cites `dungeon.ts` L908–935 and L1798, which do not match the file as it stands). Citation: user ruling Oct 25 1:10 PM CT, via Bug Triage. Its own wording is not in any source I found, so only the code comment and the sim state it. **Sap (kept; GDD author's code reading):** Real Alex's fear step saps 3 DE (`SAP_DE = 3`, `/workspace/wcd-rc5-bal/src/game/dungeon.ts` L1931) and sets a 2-turn sap, whether or not the fear lands (`/workspace/wcd-rc5-bal/src/game/dungeon.ts` L1401–1406); while the sap counter is above 0, damage is multiplied by 0.85, minimum 1 (`/workspace/wcd-rc5-bal/src/game/dungeon.ts` L1029; GDD author's code reading; not an open question for the user). Not in the GDD before this entry. Sim: `/workspace/research/other-game/mechanics-review/sim/grid_realalex_1025.md` L7. The user's 1:02 PM Oct 25 "keeps his lock and sap as they are" is in `notes.md` L1482 (relay only; no sap numbers there). **Sim result for this option:** row "C enrage at turn 8, ATK x4": Real Alex wins when reached 48% / 62% (all / half pickups), full run 50.9% / 35.2%, about 25 turns (`/workspace/research/other-game/mechanics-review/sim/grid_realalex_1025.md` L37). That is Mechanic Researcher's estimate on the sim's own player AI, and the file says a human would likely do better, so real play would land under that window (`/workspace/research/other-game/mechanics-review/sim/grid_realalex_1025.md` L17, L45). **Flags:** (1) Label: in the sim file "option C" at L32 is "enrage at his turn 12, ATK x1.5" (1% / 4% Real Alex wins); the user's description (turn 8, x4) matches the L37 row, which is what is recorded here (Game Master ruling, Nov 1 5:43 AM CT: option C is the `/workspace/research/other-game/mechanics-review/sim/grid_realalex_1025.md` L37 row). ~~(2) Timing of the ATK change: in the sim the "x4" is not applied only at enrage. It multiplies ATK by 4/1.5 from his first turn (11 → 29, `/workspace/research/other-game/mechanics-review/sim/grid_realalex_1025.py` L34 and L83) and by a further 1.5 at the enrage turn (29 → 44, L47), so the 48% / 62% figures assume ATK 29 before turn 8 and 44 from turn 8. The user did not say what ATK is before enrage; the build value 11 is not changed by this entry unless the user rules otherwise (Game Master reading, Nov 1: not decided).~~ **Resolved, Game Master ruling, Nov 1 5:43 AM CT:** the sim's numbers stand. ATK 29 from his first turn, x1.5 at his 8th turn, 44 from then on; the 48% / 62% and 50.9% / 35.2% figures above were measured that way. Label: Game Master ruling, Nov 1: the user picked C from the simulated numbers; GM's earlier "11 to 44" was GM's error. **Live-scale figures (User decision, Nov 22 2026 9:03 AM CT (direct); source: MR re-run, `/workspace/research/other-game/mechanics-review/sim/grid_mov3dmg_1115.md` section 4, L126–150, live tree at `/workspace/wcd-rc7-city-fix3`, build scale, build formula, MOV 3, 200 HP, F4 = three Mirror Selves, F5 = Real Alex, enrage turn 8 with ATK 29 → 44, 5% same-tile DE regen; 4 seeds × 5,000 runs per pickup rate; sim estimates on MR's own player AI, not adopted rebalances):** case "live" (the harness plus two live-tree fixes: the enrage counter skips lost steps, `dungeon.ts` L1234–1240; typed reflect on Focus / Weave, `dungeon.ts` L1085–1093, `status.ts` L181–192): full-run Dream Factory F5 clear **48.3%** (95% CI 47.6–49.0) with all pickups and **35.3%** (34.6–35.9) with half pickups; Real Alex's win rates when reached are **50.8%** / **61.7%**; about 25.1 / 21.9 turns on F5; cumulative floors F1–F5 100 / 100 / 98.3 / 98.3 / 48.3 (full) and 100 / 100 / 93.3 / 92.2 / 35.3 (half); in MR's F5-only playtest kit Alex wins **81.3%** (Real Alex wins 18.7%). MR reproduces the figures above exactly at the original seeds (full run 50.9 / 35.25, Real Alex wins 48.3 / 62.0, kit 80.6; MR L133), so the 50.9% / 35.2% and 48% / 62% figures above are **superseded as the live-scale figures** by 48.3 / 35.3 and 50.8 / 61.7 and stay as reference. Both live whole-run figures (48.3%, 35.3%) are above the 33% target used earlier in this section. Cumulative clear at F4 against F3: 98.3% and 98.3% (full pickups), 92.2% against 93.3% (half pickups). MR notes the unmodelled live effects (bolt-gremlin disarm and itemSteal, cog-titan overclock, overseer allyBuff, dream-smelter healInstant; MR L152–), which could move these either way.

**Correction note (MR runs 1122b and 1122c, GM-approved as proposals, Nov 22; not a user decision).** Source: `/workspace/research/other-game/mechanics-review/sim/grid_livescale_1122b.md` (section 5.3) and `/workspace/research/other-game/mechanics-review/sim/grid_livescale_1122c.md` (sections 2–3). The **48.3%** / **35.3%** figures above stay as the baseline full-run Dream Factory F5 clear rates (all pickups / half pickups) without the live `STATUS_SOURCES` effects (1122b L140–141, L157; same seeds as this section). User decision, Nov 22 2026 ~10:13 AM CT (via Game Master); user's words: "Dream Smelter should only absorb; remove its party-wide heal." Mechanic Researcher re-ran (g) with the Smelter's party-wide `healInstant` off, the Dream Weaver's `healInstant` kept (it does not fire in the Factory; the Weaver is a Labyrinth foe), and the other three live effects (Bolt Gremlin disarm and item steal, Cog Titan overclock, Overseer allyBuff) still on, plus the Smelter's absorb (swallow a non-boss foe at or below 40% HP and heal itself 20%). The full-run Dream Factory F5 clear rates are **48.2%** with all pickups and **36.3%** with half pickups (cumulative floors 100.0 / 100.0 / 98.7 / 98.7 / 48.2 and 100.0 / 100.0 / 94.7 / 93.7 / 36.3; MR run 1122c, GM-approved as proposal, Nov 22; not a user decision). Real Alex's win rates when reached are **51.1%** / **61.3%** (not the F5 clear rates). Both Dream Factory F5 clear rates are above the 33% target used earlier in this section. The earlier **42.3%** / **32.0%** figures (1122b L150–151, L157) are the full-run Dream Factory F5 clear rates that included the now-removed Smelter party heal (Real Alex's win rates when reached in that run were 50.6% / 60.6%) and are **superseded as the live-effects working F5 clear figures** by 48.2 / 36.3; they stay as the reference for the effect of that heal. The old steal model was a no-op (1122b L95, L136), so the 48.3 / 35.3 F5-clear baseline never included a real steal.

- **(3) Reflect formula: physical reflect = max(0, round(25% of the hit − 0.45 × DEF))**, half-up rounding (10:21 AM CT rule). Tested code: `max(0, jround(n*0.25 - S["df"]*0.45))` (`/workspace/research/other-game/mechanics-review/sim/grid_buildscale_1025.py` L388). Minimum is **0**, not 1 (Game Master correction, matches L388). This closes the reflect formula question for physical hits. **The sim applies it to physical hits only:** reflect fires only on the Mirror ("gallery") when the hit is not mental (L206–207; the build's reflect is "33% of a physical hit", `grid_buildscale_1025.md` L10). ~~The sim has no dream version, so the **dream-reflect reduction is Open**.~~ **Dream reflect = max(0, round(25% of hit − 0.45 × Willpower for Alex, or RES for enemies))** (Game Master ruling, Oct 25 (applies user's 11:23 type rule; only the physical case was simulated)). Closed.
- **(4) Rounding:** half up, per the 10:21 AM CT rule.
- Side effects noted by the sim (L24–28): % items scale up (food 10% heals 20, waking stone 20% heals 40 at 200 HP); a 15 HP Reject fail is 7.5% of max HP; F1 becomes trivial (96–99% clear); HP carries between floors with no refill (L2).

### 9.7 Grid combat outline (for UI/UX Designer, Nov 15 2026)

This section collects the locked grid-combat rules so a UI spec can be written from them. Live tree: `/workspace/wcd-rc7-city-fix3`. Where the GDD rule and the build differ, both are shown; the GDD ruling is the one to design to. Anything not sourced is **Open** (inline here; the top open-questions list stays at 7). Detailed rulings stay in section 9.2–9.6; this is the outline.

**Where it is played.** Turn-based strategic combat on the dungeon floor grid, not a separate battle screen, similar to *The Guided Fate Paradox* (User decision, Oct 18, 2026, 3:48 PM CT (via Playtest Feedback); section 9.2).

**Action menu (User decision, Oct 18, 2026, 4:11 / 4:17 / 4:31 PM CT (direct); section 9.2).** The top-level menu is **Attack, Weave, Item, Move, Guard, Soul Gate and End turn**. **Move counts as an action** (3:48 PM CT: each player turn is one action: Attack, Weave, Use Item, or Move; Guard, Soul Gate and End turn were added to that menu). End turn skips straight to the enemy turn (4:31 PM CT: "end turn skips to enemy turn").
- **Attack** = the build's Strike (same action).
- **Weave**: a submenu of skills. The build's Focus and Reject become Weaves.
- **Item**: opens the inventory. The waking stone, dream food and the Dreamstone are used from here.
- **Move**, **Guard**, **Soul Gate**, **End turn** as named above. "Intern function" is read as End turn (GDD author reading, section 9.2).
- **Build (not the GDD menu):** the HUD in `/workspace/wcd-rc7-city-fix3/src/game/overlay.tsx` L1379–1408 lists Strike, Focus, Weave, Guard, Reject, Stone, Soul Gate, Food, Dreamstone DE, End, Pack and Chart as top-level buttons. There is no Move button: stepping is a separate WASD budget (`stepDreamInner`, `/workspace/wcd-rc7-city-fix3/src/game/dungeon.ts` L1680–1711). Focus and Reject are not under Weave; Stone, Food and Dreamstone are not under Item. **GDD ruling:** use the Oct 18 menu, with Move as an action.

**Turn order (User decision, Oct 24 2026 5:45 PM CT (via Mechanic Researcher)).** Alex acts first, then every enemy. After Alex's action, every enemy in that room and on that floor takes its actions (section 9.2; this overwrites Canon L233 "One room, one encounter"). **Boss fights are sealed arenas** (same decision): Glitch Moth, Mirror Selves, Real Alex and floor bosses, so no other floor enemies act or enter. Detail that enemies act in list order is a Proposal (GDD author), pending the user, matching the build's `enemyPhase` (`/workspace/wcd-rc7-city-fix3/src/game/dungeon.ts` L1126). Canon L232 says "Alex moves, then the round resolves … Alex, then enemies in list order"; SPD is evasion only (Canon L246).

**Grid size (User decision, Oct 24 2026 5:45 PM CT (via Mechanic Researcher)).** Authored floors on the **34 × 18** floor grid (section 9.2 defaults, items 1 and 8; canon: floors do not shuffle, Canon §8, §11). Live tree: `W = 34`, `H = 18` (`/workspace/wcd-rc7-city-fix3/src/game/dungeon.ts` L7–8). (Section 9.2 still cites an older copy at L5–6.) `TILE = 2` (L6) is the build's world size of one tile, not a GDD rule. Random `genFloor` (L66) is kept only for side rooms, if at all. The older 7×7 per-fight room (section 9.2) is superseded.

**Range, line of sight, and how they show.**
- **User decision, Oct 24 2026 5:45 PM CT (via Mechanic Researcher):** each enemy's sight tiles are shown on the floor, and walls block them.
- **Open (inline; sight-range values, doors, and what counts as "spotted"):** not decided by the user. Section 9.2's remaining detail (4 tiles forward and 2 to the sides and back; spotted when Alex ends a step on a sight tile and stays spotted until out of every enemy's sight for 3 turns) is a Proposal (GDD author), pending the user, and is not a UI lock.
- **Open (inline):** how attack and Weave range tiles are shown is not sourced.
- **User decision, Nov 1 2026 (via Game Master):** the dungeon minimap shows explored tiles. **Build values, not the GDD radius rule:** Alex's current sight on that map is `SEE_RADIUS = 3`, and a wall is seen but tiles behind it are not (`/workspace/wcd-rc7-city-fix3/src/game/minimap.ts` L7–8).
- **Build (stand-in, not the GDD sight rule):** there is no enemy sight-tile overlay. "Spotted" is approximated by `engaged()` (`/workspace/wcd-rc7-city-fix3/src/game/dungeon.ts` L1928–1939): a living enemy or boss within `min(6, its MOV)` plus its reach of Alex, Chebyshev, walls ignored, commented as a stand-in until the sight spec exists. The faced tile is marked (`frontTile`, dungeon.ts L314–320). Attacks use `foeInFront` (straight ahead, walls break the ray, L601–611): Strike uses `stats.range`, Focus range 2, Weave and Reject range 1 (L1883, L1898, L1827). Facing for sight or attacks, and whether diagonal moves are allowed, remain Open (section 9.2 point 3).

**Costs (actions per turn, DE, items).**
- **Actions per turn — GDD ruling:** exactly one action per player turn, and if that action is Move it covers up to Alex's move stat, with turning free (User decisions, Oct 18 3:48 PM CT and Oct 24 5:45 PM CT; section 9.2 points 3 and 14). **Build difference:** each turn starts with a separate move budget `run.moves = stats.mov` (`beginPlayerTurn`, dungeon.ts L818) *plus* one `gridAct`; turning left/right is free and does not spend `moves` (L1688–1690). Design to the GDD ruling (Move is the action), not the build's moves-plus-action split.
- **Move distance (User decision, Nov 15 2026 12:38 PM CT (via Game Master)):** Alex's base MOV is **3 tiles per turn**, as in the build, not canon's 4. This supersedes Canon L106, L248 and L251 (level-1 Alex MOV 4 / "Alex base 4"; those lines have not shifted). "Up to Alex's move stat" (Oct 24) uses this base. Dexterity is still MOV +1 (Canon L132). The live tree's sheet is `mov: 3 + (Dexterity invested ? 1 : 0) + gear.mov` (`logic.ts` L512), with boots +1 (`dream.ts` L144) and a cap of 6 on scaled enemy/story MOV (`dream.ts` L646, L659). ~~**Open (inline):** which MOV number the UI shows as Alex's base (canon 4 vs build 3) is not a user decision.~~ Closed.
- **Attack / Strike:** no DE cost in the live tree (dungeon.ts L1897–1917). Canon basic attack power 1.0 (Canon L117) has no DE line.
- **Damage (User decision, Nov 15 2026 12:38 PM CT (via Game Master)):** damage keeps the build formula, **ATK − 0.45×DEF + 0–2**, not the canon damage formula. This supersedes Canon L109–111 (Physical = ATK × power × 100 / (100 + target DEF); Dream / magic = INT × power × 100 / (100 + target RES); Variance 95–105 percent). Live tree (verified): `hurt` in `/workspace/wcd-rc7-city-fix3/src/game/dungeon.ts` L625–627 is `max(1, round(ATK − 0.45×DEF)) + Math.floor(Math.random() * 3)` (the add is 0, 1 or 2); the same formula is `dmg` in `logic.ts` L892–894. The build applies that same function to mental hits (INT vs the target's RES, or Alex's Willpower when he defends: `dungeon.ts` L1000, L1532). Guard's 0.4× after the roll (L628) remains a build reference; Guard's effect is still Open (below). **Open (inline):** fight-length, TTK and weapon-power figures in section 9.1 and Appendix O.7–O.9 were computed under the canon divisor formula and have not been recomputed under this formula. **Update, User decision, Nov 22 2026 9:03 AM CT (direct):** the scale question is closed (live build scale); the live-scale recompute is still Open for the remaining Mechanic Researcher asks in section 9.1 "Live-scale status" ((a) still outstanding; (b) and (c) now unblocked). (d), (e) and (f) are decided as of Nov 29 2026 3:44 PM CT; (g) is covered by MR run 1122c.
- **Weave DE costs.** O.9(a) already locks the named Dream Weavings' DE costs (User decision, Oct 13, 2026; O.9(a) table; **superseded as working costs** by User decision, Nov 29 2026 3:44 PM CT (via Mechanic Researcher; user's words: "Yeah let's go with that", accepting MR's grid_livescale_1122 §5.1/§6.4 proposals): those locked 10–16 DE costs are halved; Recall Volley 6.5 and Lull Wave 7.5 stayed an inline Open, not rounded, until User decision, Dec 19 2026 ~2:13 PM CT (option the user selected on Mechanic Researcher's card; user's words: "Yes, halve every Weaving cost" / "Round up to 7 and 8") rounded them up to Recall Volley **7** and Lull Wave **8**) and Lucid Flurry's 1.8× per hit × 2 (User decision, Oct 18, 2026 (via Game Master); O.9(a) table, values not struck). Section 9.2 defaults L636 says those Weavings keep their locked shapes and ranges on the floor grid. **User decision, Nov 1 2026 6:45 AM CT (via Game Master); usability lock, Nov 1 2026 6:59 AM CT (via Game Master):** Focus clears fear only when it is usable (a foe in front and DE ≥ 4). Focus costs 4 DE (`FOCUS_NEEDS_DE_LINE`, dungeon.ts L1718; cost at L1881). Live tree: on a turn fear has taken, Focus lifts the fear (the same ~~1-turn~~ 2-enemy-phase immunity as a fear that ran out: the live 2-phase fear shield, §9.3 L724) and the action goes through as Focus; if Focus can't be done (no DE, nothing in range) `refuseFocus` returns the untouched save, so the fear stays; Stun is not lifted (`dungeon.ts` L1751–1760, `refuseFocus` L1882 / L1886). **Open (inline) only for what is still unlocked:** whether grid combat reopens the O.9(a) Weaving DE costs (section 9.2 point 6 still lists "DE cost … and cooldowns per turn" as open for the grid model); the build's generic Weave `weaveCost` 6, or 3 if Intelligence is invested (`logic.ts` L514); and Reject 2 DE (dungeon.ts L1826) — those last two are build values, not GDD-locked. Canon: Weave a path 12 DE, Time slow 18, Synthesis 15 plus a shard (Canon L120–122); Weave strike "costs DE" with no number (Canon L117).
- **Item:** using an item is the turn's action (build: food, Dreamstone and waking stone set `acted` and call `enemyPhase`, dungeon.ts L1776–1823). Waking stone heals 20% of health (User decision, Oct 18, 4:31 PM CT); "of max HP" is a Proposal (GDD author). Dream food heals 10% HP / 15% DE (User decision, Oct 25 2026 9:26 AM CT). Dreamstone restores 10% of DE or exits; "of max DE" is a Proposal (GDD author) (section 9.1). The exit works only while no enemy has spotted Alex (User decision, Oct 24 5:45 PM CT, confirmed Oct 25 8:57 AM CT). **Build difference (not a GDD change):** the live tree also refuses the Dreamstone's 10% DE option while `engaged()` (`dungeon.ts` L1794–1796); the user ruling is about the exit.
- **Guard:** kept as an additional action; **its effect is Open** (User decision, Oct 18, 4:11 PM CT; section 9.2). Build reference only: the next hit taken is cut to 0.4×, floored, minimum 1, and Dream Heat goes up 2 (`hurt`, dungeon.ts L625–628; Guard action L1769–1774).
- **Soul Gate:** on the action menu as its own action (Oct 18). Numeric ready-checks are not a GDD lock (open question 4 still has "Soul Gate low-HP finisher", Blender chat L189). **Build values, not GDD-locked:** three down on the floor, HP at or below 40% of max, Dream Heat at or above 65% of max, once (`dungeon.ts` L1906–1912; `overlay.tsx` L1284–1294, including `low` / `hot` at L1284–1285; `logic.ts` L880–885 is the older `soulGateStatus` combat HUD, not the dungeon panel (numbers match)).
- **End turn:** no cost; skips to the enemy turn (Oct 18, 4:31 PM CT).
- **DE regen (User decision, Oct 25 2026 9:24 AM CT, same-tile confirmed 8:57 AM CT):** 5% per turn, only on turns Alex stays on the same tile. "Of max DE" is a Proposal (GDD author). Live tree: `DE_REGEN_SHARE = 0.05` (`dream.ts` L183); `deRegen` returns `round(5% of max DE)`, minimum 1, or 0 if he moved (`dream.ts` L187–189), applied at the start of the player turn (dungeon.ts L846–851). **Open (inline, already in section 9.2):** whether a turn spent turning in place, or using Guard, Weave or Item without moving, counts as "staying". Canon L125 "4 DE per Alex turn" is superseded by the 5% same-tile rule.

**Enemy turns and status timing.**
- After Alex's one action (or End turn), every living enemy and boss on the floor acts, except in a sealed boss arena (section 9.2, point 17).
- Status durations are in grid turns (section 9.4). **Build timing (for the UI's "when does a pip tick"):** Alex end-of-turn ticks run at the start of `enemyPhase` (`tickAlexEndOfTurn`, dungeon.ts L1147); foe buff/HoT/invuln timers tick once per enemy phase before any foe acts (L1156–1161; comment L1154–1155). Poison, bleed, sap, seal, fear, stun, Immobilize and DE regen are applied in `beginPlayerTurn` (L804–882). Fear in the build still allows stepping ("Feared. You can still move.", L882) because stepping is not the action. **Open (inline):** under the GDD's Move-as-action rule, whether Fear still allows a Move. Focus clears fear only when it is usable (User decision, Nov 1 2026 6:45 AM CT / 6:59 AM CT (via Game Master); see Costs above).

**Floor and boss layout (User decision, Oct 25 12:14 PM CT (via Game Master); section 9.6).** F4 has no mobs; it is a boss floor of three Mirror Selves on the combat grid, fought together (**Game Master reading, Oct 25 (user did not specify at once)**). F5 has no mobs; it is the Real Alex boss fight. Both are sealed arenas (Oct 24). This split supersedes Canon L221 and L261, which put the Mirror Selves and Real Alex together on floor 4 of a 4-floor Factory (see section 9.6; canon file not edited). Live tree: `STORY_ROSTER.factory` is `[[], [], [], ["mirror-self", "mirror-self", "mirror-self"], ["real-alex"]]` (`dream.ts` L575–578); `floorHasMobs` is false on F4 and on F5 (`dream.ts` L533–537). Real Alex's regen, slip, sap and enrage stay as in section 9.6; they are not restated here. ~~**Open (inline, same as section 9.6):** the boss sheet gives the Mirror Self Confusion (GDD L1375, L2242; stale cites, now Appendix E L1451 and O.8 L2345), but the live tree gives Confusion only to Memory Phantasm and Fragmented Mind (`status.ts` L74).~~ Same as section 9.6: approved direction, Confusion on one of the three Mirror Selves only (User decision, Dec 19 2026 ~2:48 PM CT (via Mechanic Researcher; user's words: "Give Confusion to one of the three Mirror Selves only, after a sim.")); **Open (inline):** final adoption and tuning pending Mechanic Researcher's F4 arena sim and Game Master review.

## 10. Risk list

| Risk | Kind | Owner | Mitigation |
|---|---|---|---|
| Seven of the eight character sheets carry a visible "sexy.ai" watermark, and players can open them in the Bonds tab (overlay.tsx L395–400). | Legal and store | User (decision); Lead review | Lead review flagged riley.png and lily.png. A GDD author check found the mark on all seven women's sheets (amber, anya, jess, lily, olivia, riley, sarah). Alex's sheet has no such mark, but it has a small sparkle mark in one corner whose source is unknown. The `public/art/full/` images showed no mark in a corner check. Treat this as a blocker for any external playtest (open question 6). Assets Dev proposes swapping the one reference (overlay.tsx L399) to the unwatermarked full art (Appendix B.7). |
| The guide is named "Alexa", which may raise a trademark issue. | Legal | User (decision); Lead review | The Bible uses the name throughout, including in the endings (Bible L65, L117). The decision is part of open question 6. |
| The Bible's scope is far beyond the current build: a 20–30 hour campaign, 10 acts, 291 beats, 22.5 km² of city, seven routes and at least ten endings (superseded: 25 endings, user decision, Oct 12, 2026, section 7.1) (Bible L59, L65, L79–89, L125, L232). The current build is one block, six rooms, two dream spaces, three dates and two fights. | Scope | User (decision) | The story scope is now scenes 1–77 (user direction, reported via Game Master on Oct 11, 2026), which is far more than the current build. Do not budget beyond scene 77 until release scope is chosen (open question 1). The Bible's own build notes already say not to mesh the whole city and to make one 400–800 m neighborhood the playable slice (Bible L254). The current build's street is smaller than that, roughly 36 by 66 units (logic.ts L483–485). |
| ~~The sheets use a much larger number scale than the build (sheet Mirror Self 450 HP, build 52, Appendix E.5).~~ **Resolved Oct 11, 2026 (reported via Game Master): the user decided the story sheets' scale is canon.** | Tech and design | User (decided); Mechanic Researcher (simulation) | The current build still has to be rescaled up to the sheet numbers and has not been. Mechanic Researcher is simulating the numbers. Mirror difficulty and the retry rule stay open (open question 5). Bug Triage and the Build Log Reviewer still ask for the Weave fix and a seeded Mirror test first. **Superseded for the GDD's stat and combat tables (User decision, Nov 22 2026 9:03 AM CT (direct); user's words: "Chose live"):** those tables use the live build's scale (section 9.1, "Live-scale status"); the sheet scale stays the story reference. |
| The sheets assume combat rules the build lacks: movement and positions, allies and multiple targets, elements, summons and critical hits (Appendix E.4). | Scope and unknown fun | User (decision); Mechanic Researcher | This is the combat-format part of open question 4. Playtest Feedback adds a survey question to gather evidence. |
| The user's own sources disagree in places. For example, the boss sheet puts the Conscious Core in a different realm than the Bible and beats (Appendix E.6). The missing Nightmare Lily beat is resolved by new scene 184 (user decision, reported via Game Master, Oct 11-12, 2026). | Content | User (decision) | Appendix E.6 and K. |
| The Mirror Self fight plays as a dice roll, with free retries. | Unknown fun | Mechanic Researcher | See Appendix B. Choose the intended difficulty and retry rule (open question 5) and test it with the simulator. **Updated by user decision, Oct 12, 2026:** Alex's stats are now Mirror-rev2 Option A (section 9.1); the retry rule and Real Alex remain open. |
| Players may not understand time slots and energy costs before their first burnout. Choices do not show energy costs (overlay.tsx L167–197). | Unknown fun | Playtest Feedback | This is a key playtest question. Bug Triage also notes that only the zero-energy choice avoids burnout when energy is low, which nudges tired players toward the bail option. |
| Art pipeline: Meshy credits ran out after three high-detail bodies (README L78). Street NPCs are capsules and the Glitch Moth is an octahedron (world.tsx L512–517). | Tech and scope | Lead review | Keep proxies for the internal playtest. Any replacement art needs a licensing check first. |
| The README says dialogue uses 2D portraits (README L45), but the dialogue box shows only a name and text (overlay.tsx L167–197). Faces are not animated, and audio is placeholder. | Presentation | Lead review | The portraits are the cheapest fix, because the avatar art already exists (`public/art/avatars/`). |
| There are no gameplay tests. `npm test` fails on Node 20, which is the version on this box (v20.19.2). | Tech | Build Log Reviewer | Pin Node 22+. Retire or update the 8 stale template tests. Fix the empty catch at `src/lib/app-data/client.server.ts:281`. |
| `reference-art/` is referenced by the README (L94) but is not in the zip. `WCD_Map_Hierarchy.md` is now present (batch 2) and matches the Bible's map appendix. | Process | User | Closed for the map file (Appendix G). `reference-art/` is still missing. |
| **Two engine tracks.** The Unity checklist and world-design chat target a new Unity 6 project (Appendix F), while the Blender chat keeps building a three.js web game. Nobody has chosen one. | Tech and scope | User (decision) | Open question 1. Do not start porting or new systems work until it is chosen. |
| The 704 MB Unity build (`D3D12.zip`) is not on this box and has not been reviewed. Its store packs (Fantastic City Generator, Gentleland Steampunk UI, Cartoon FX, Hovl, NashuaH inventory, Red Nebula, TAZO, SlimUI) are marked "do not ship" unless licensed (checklist L72). | Legal and tech | User | Treat as an unreviewed external artifact. Confirm licenses before any reuse. |
| The user's later chat instructions conflict with canon on dream rules (random item-world dive, 50 percent item loss on defeat, Soul Gate, dream coins). | Design | User (decision) | Open questions 3 and 4, and the conflicts table in Appendix K. |
| Meshy credits: 4 left; about 41 credits per 100k-triangle hero, so about 205 more for five heroes (Blender chat L114–123). Wardrobe and 100k bodies are still unfinished. | Art pipeline | User | Appendix H. |

## 11. Cut-this-first list

This order comes from running `cut_pass.py` on `gdd.json`, which ranks by cost times uncertainty divided by pillar support. **The cost, uncertainty and support ratings are relative 1–3 estimates by the GDD author, not measurements.** The team should re-rate them before relying on the order. The list never cuts the verbs that the pillars name: the day loop, the three dates and the dream fights.

1. Tie at 9.0: facial animation; the five locked districts as real places; movement and positions in dream fights (now canon, Canon §11); a new Unity 6 project (engine undecided, open question 1); the walkable 22.5 km² city.
2. Tie at 6.0: allies and multi-target fights; Dreamscape mode (idea from the other PDF); grid inventory, skill tree and dual-use items; the random item-world dive; the kit-built 180-neighborhood city; the custom L deck, river, bridges and landmarks; real models for the capsule NPCs and the moth; the 40-enemy roster; the 24-status set.
3. 4.5: Dream Weaving as traversal; the wardrobe pipeline.
4. 4.0: real music beds; elemental weaknesses and immunities; the year calendar with ranks and six day phases.
5. 3.0: dates for Anya, Jess, Sarah and Olivia; the move-set and stat-value rebalance; the seven-flavor dialogue wheel on every waking scene (cost 3, uncertainty 3, support 3; now scored per scene from v2 with pop-ups and no-show rules, user decision Oct 12, 2026; cost may change).
6. 2.0: scenes 47–77 including the Memory Palace and Puppetmaster (new, cost 3, uncertainty 2, support 3; in scope but not built, so this ranks as a cut candidate only because it is large, not because it can be dropped); accessibility options (store and platform rules may make some required, so check before cutting); affinity and money gates; the 100k-triangle cast rebuild; win conditions other than HP 0; the Reality door; the Soul Gate finisher.
7. 1.33: mirror balance and retry rules, the Peanut Gallery fight, the Real Alex boss.
8. 1.0 and lower, so keep: bus and taxi travel, the combat simulator test, conversation clips, date time windows, dialogue portraits, the store-pack license check, typed enemy data, the Bug Triage fixes, and the three Act I features already in the build.

Items that rank last, and so should be kept: the combat simulator test, conversation clips, date time windows, dialogue portraits, typed enemy data, and the Bug Triage fixes. The watermark and "Alexa" name issues are blockers, not features, so they are kept out of the cut pass (`blockers` in `gdd.json`). The round-2 proposals in Appendix B.7 are not yet rated, so they are not in this cut pass (`proposals_round2` in `gdd.json`). Eight features from the user's sheets were added on 2026-10-04 and eleven from batch 2 on 2026-10-11, all rated on the same 1–3 basis by the GDD author. The pass was re-run on 2026-10-11 on 42 features.

## 12. Open questions (ranked)

The 2026-10-05 canon closed most of the earlier list (combat format, how fights end, source conflicts, affinity and money, missing values). The batch-2 canon (§§10–12) also closed the stat descriptions, the room and enemy counts per floor, the action log and the choice wheel. The map file is no longer missing. These are closed.

**Decided Oct 11, 2026 (user direction, reported via Game Master on Oct 11, 2026):** the story is built straight from `WCD_Story_Beats.txt` (10 acts, 291 scenes), and the current scope is Act I through the end of Act II, scenes 1–77 (decided; the earlier "stop at scene 37 or include the Dream Factory" question is closed). The design stays ready for Act III onward. The Dream Factory is not accessible before scene 38, which the build breaks (Appendix K row 30).

**Decided Oct 11–12, 2026 (user decision, reported via Game Master, Oct 11-12, 2026):** every waking dialogue wheel has seven flavors (Canon §13), which closes the earlier five-choice question; `WCD_291_Scene_Dialogue_Assignment.txt` is the dialogue spec (recommendations not canon); and the game has 292 scenes, with new scene 184 for Lily's nightmare boss form (old 184–291 shift +1).

**Decided Oct 12, 2026 (user decision, relayed via Game Master):** the v2 scored dialogue file is the dialogue spec; nothing is ever locked; each scene ranks its flavors +10/+7/+4/0/−4/−7/−10; optional Stay +5 / Help +10 / Leave −15 pop-ups; −15 for a no-show. This closes the 925 U items, H\*/H!, flavor tones and stat ties (section 4.1, 4.2).

Still open (7, ranked). Each is a conflict between sources or a decision only the user can make. Every other conflict is in the Appendix K table.

**Decided Oct 11, 2026 (reported via Game Master; not typed by the user directly):** the story sheets' stat scale is canon (for example Mirror Self HP 450), and the current build gets scaled up to it. The build has not been rescaled yet; Mechanic Researcher is simulating the numbers. This is no longer an open question. **Superseded for the GDD's stat and combat tables (User decision, Nov 22 2026 9:03 AM CT (direct); user's words: "Chose live"):** those tables use the live build's scale (section 9.1, "Live-scale status"); the sheet scale stays the story reference.

1. **Engine, platform and release scope beyond scene 77.** The Bible says PC primary, then PS5, then mobile (Bible L8) and names no engine. The checklist and a world-design chat line say Unity 6 (checklist L3, L95; world-design chat L435). The Blender chat builds a three.js web game (Blender chat L44, L581). The checklist also removes mobile controls from the "PC-first build" (checklist L70), but the Bible keeps mobile. Which engine ships, and is mobile in scope? Separately, the current story scope is scenes 1–77 (decided, above); is the first release that, a multi-act release, or the full campaign (Bible L59, L79–89; beats 1–291)? This also decides whether "compact Chicago" is a pillar now (Bible L24) and whether all 180 neighborhoods ship. (Appendix F)
2. **Dialogue wheel: what v2 still leaves open.** The scored seven-flavor wheel, no locks, the Stay/Help/Leave pop-ups and the −15 no-show are decided (user decision, Oct 12, 2026, relayed via Game Master; section 4.1). The 925 U items, H\*/H!, tones and stat ties are closed by that decision. Still open: (a) **scene numbering conflict**: Game Master reports that v2 policy item 8 calls Lily's nightmare a new scene "183b" with no renumbering, against the approved new scene 184 with 292 scenes; the docs keep 292/184 until the user rules (Appendix K row 36); (b) **which scenes the game flags as a date** for the no-show rule (v2 marks 27 scenes "if flagged in-game"); (c) **group scenes**: v2 keeps one map per woman (audit F, I) but does not say whether the player picks one flavor for the whole group or one per woman; (d) **affinity balance**: ~~with ±10 per scene plus pop-ups and no-shows, the clamp (−20 to 100) and the 25/50/75/90 thresholds need the affinity sim rerun (section 4.2)~~ **Superseded (User decision, Oct 12, 2026): affinity is now −500 to +500 (section 7.1).** The range is decided; the rerun now checks the proposed ±500 bands (section 7.1(c)); (e) **endings (section 7.1):** scaling primary is Proposal (Mechanic Researcher) (m = 380/(10×beats), half pop-ups, ~~Good ≥ +320~~ per-woman Good ≥ +290 (User decision, Oct 18, 2026), TRUE ≥ +320 for all seven (User decision, Oct 13, 2026), Bad ≤ −150 (User decision, Oct 18, 2026 (via Game Master); ~~MR proposal, not locked~~)), ×1 as alternative; **canon's old affinity gates moved here: start value and the 25/50/75 gates (second date, home interior, Act 8 repair) are proposed in 7.1(i), pending the user;** TRUE, SIGMA, LONER and LOSER are BLOCKED pending rulings on group-scene conflicts, the $300k economy gap, which scenes are dates/optional, and the day counter and "significant"; fallback defaults (Proposal (GDD author)) for per-ending affinity bands, the TRUE requirement and "the right choice", what counts as "significant" for LOSER, the SIGMA $300k check timing, the LONER thresholds, the priority order, and confirming that NG+ unlocks on TRUE (Appendix K rows 44–46).
3. **Dream dungeon form.** Canon is a guided authored crawl with fixed floors that do not shuffle (Canon §8, §11): 4, 4, 5, 7 and 4 floors. In the Unity chat the user asks to keep the random "item world" dive, up to 10 floors (Unity chat L195, L207). The three.js build uses five floors per hall and different boss placement (Blender chat L183, L430). The checklist says to keep the randomizer only for a local maze (checklist L56). Which structure is canon, and can an item-world dive exist beside the authored chains? **New, Oct 18, 2026 (User decision, via Playtest Feedback; section 9.2):** dream combat is turn-based grid combat on the floor itself, in the style of *The Guided Fate Paradox*: one action per turn (Attack, Weave, Use Item, Move), then every enemy on the floor acts, and enemies attack once Alex is spotted and in sight range. Answered Oct 24, 2026 (section 9.2): authored floors on the 34 × 18 grid; sight tiles shown, walls block them; Move up to Alex's move stat, turning free; Alex first, then every enemy; sealed boss arenas; Dreamstone exit only while unspotted (User decision, Oct 24 2026 5:45 PM CT (via Mechanic Researcher); Confirmed by user, Oct 25 2026 8:57 AM CT (via Game Master)); DE regen ~~1%~~ 8% per turn only when Alex stays on the same tile, and a floor success rate of ~~50% or more is good (User decision, Oct 24 2026 5:58 PM CT (via Mechanic Researcher))~~ 33% or more (whole-floor clear, User decision, Oct 25 2026 8:57 AM CT (via Game Master)); regen is now 8% per turn and Alex's base stats are +30% (User decision, Oct 25 2026 8:29 AM CT (via Game Master)); same-tile condition confirmed, +30% applies to HP, DE, ATK, DEF, INT, Willpower (RES's points), SPD and HIT (WIL and RES merged as Willpower, User decision, Oct 25 2026 11:00 AM CT (via Game Master)), (User decision, Oct 25 2026 8:57 AM CT (via Game Master)); regen is now 5% per turn on same-tile turns only (User decision, Oct 25 2026 9:24 AM CT (via Game Master)); dream food heals 10% max HP / 15% max DE and gear scales with the new stats (User decision, Oct 25 2026 9:26 AM CT (via Game Master), meaning per Game Master's relay; gear formula open); +30% values rounded to the nearest whole number (User decision, Oct 25 2026 10:21 AM CT (via Game Master)); WIL merged into RES (User decision, Oct 25 2026 10:31 AM CT (via Game Master)), named Willpower (User decision, Oct 25 2026 11:00 AM CT (via Game Master)); fear immunity and fear land chance set, Reject Weave numbers pending Mechanic Researcher sim (section 9.3); "no fixes" = no P1–P4 room changes per Game Master. The defeat rule is still open. Waking stone stays as a separate item (Oct 18, 4:17 PM CT). **Answered (User decision, Nov 15 2026 12:38 PM CT (via Game Master); sections 9.1 and 9.7):** Alex's base MOV is 3 tiles per turn, as in the build, not canon's 4; damage keeps the build formula, ATK − 0.45×DEF + 0–2, not the canon damage formula. Still open (full list in section 9.2): sight-range values, doors and what counts as spotted; diagonals and facing; whether turning in place, Guard, Weave or Item counts as "staying" for regen; how SPD, evasion and HIT work on the grid; Weave range and shape on tiles; stealth and enemy movement out of sight; the defeat rule (the canon proposal was not approved, Oct 24 5:45 PM CT; replacement pending); what replaces the per-battle DE refill and room rules; whether 9.1 and O.9 balance carry over; Dreamstone drops becoming Dreamage; and whether to build on Grok's `dungeon.ts` or replace it.
4. **Rules the user gave in chat that canon does not have or contradicts (dream and waking world).** Dream: defeat costs 50 percent of inventory (Blender chat L207, L224) against canon's no loot loss (Canon §8) (**resolved for defeat: User decision, Oct 25 2026 11:24 AM CT (direct), on defeat, Alex returns to the crossroads and loses 50% of his inventory; section 9.5**); the build also takes 18 percent DE and half of each stack (Blender chat L359); Soul Gate finisher (Blender chat L189) and dream coins (Blender chat L359) are not in canon, which makes Dreamstones the currency (Canon §5 L138). Waking: bus costs $3 in canon (Canon §6 L211) and $5 in the chat; taxis ($30 and up) and a full-year calendar with ranks 1 to 10 and six day phases exist only in the chat (Blender chat L155, L181, L220). Canon uses affinity thresholds 25/50/75/90 (Canon §6; **Superseded (User decision, Oct 12, 2026): affinity is now −500 to +500 (section 7.1).** The thresholds are moved to open question 2(e).) Which rules win?
5. **Mirror Self: difficulty, retry rule, and scope.** With the sheet scale now decided, what win rate and retry rule does the Mirror fight get? The build today is a dice roll with free retries (Appendix B.1), and the AI playthrough lost to it (Appendix M). The beats settle that the Mirror Self is a Dream Factory boss in Act II (scene 42, then Real Alex at 43, the Reality door at 44, white light at 45), not an Act I boss (approved Oct 11, 2026 via Game Master). The scope (scenes 1–77, user direction, reported via Game Master on Oct 11, 2026) includes this sequence, so what stays open is the difficulty, the retry rule, and how many selves and phases it gets (Bible L167, L200; Bosses p1 L3–22). ~~Decide together with it: are Dreamstones a heal (the build heals +16, logic.ts L342) or currency only (Canon L46, L138)? The later three.js build splits this: dream coins are the currency, the waking stone is the +16 heal and the dream stone is an escape item (Appendix O, K row 39).~~ **Closed for Dreamstones (User decision, Oct 18, 2026, via Playtest Feedback): DE restore or dungeon exit, no HP heal (section 9.1 Dreamstone rule).** Mechanic Researcher's sim on the current build (Oct 12, 2026, `/workspace/research/other-game/mechanics-review/notes.md`) puts the **current-build** (old Act I stats, Mirror 52 HP; not valid for canon-scale options A or B, per Mechanic Researcher, Oct 18, 2026) level-1 chance of a win within five tries at about 35% with one healing stone and no refill, and about 29% with currency-only stones. The two canon-scale options from round 2 (stronger Alex: 69% at level 5; two mirrors at 90 HP each: 60% at level 5) both leave Real Alex at scene 43 unwinnable at levels 1–6. **Updated (User decision, Oct 12, 2026):** fight balance is Option C (Mirror-rev2 Option A Alex, enemy HP ×0.6; section 9.1), so the Mirror tuning choice between Options A and B is closed in favour of A. Still open: the retry rule, the self count and phases, ~~the Dreamstone heal ruling~~ (closed Oct 18: no heal, which matches Option A, notes.md L151), and Real Alex at scene 43 (the user confirmed Oct 18, 2026, via Playtest Feedback, that Real Alex is a boss; its balance is still open). Dreamstone leftovers for the user: ~~does a separate HP consumable (the waking stone) stay~~ (yes, user, Oct 18, 4:17 PM CT; merge withdrawn); ~~DE percentage~~ (10%, user, Oct 18, 3:28 PM CT), ~~currency or not~~ (no; Dreamage is the currency, Oct 18, 3:48 PM CT), and ~~whether the exit works while Alex is spotted~~ (answered, User decision, Oct 24 2026 5:45 PM CT (via Mechanic Researcher): the exit works only while no enemy has spotted Alex; Confirmed by user, Oct 25 2026 8:57 AM CT (via Game Master)). The Mirror fight itself now follows the floor-wide grid model (section 9.2) and its win rates need a re-sim. The Mirror Self and Real Alex sims (notes.md; O.9) are pending re-check under grid combat (section 9.2). **Update, User decision, Nov 22 2026 9:03 AM CT (direct):** the "sheet scale now decided" premise above is superseded for the stat and combat tables (live build scale; section 9.1). Live-scale data so far: three Mirror Selves on F4 have HP 70, ATK 9, DEF 2, INT 4, RES 2, SPD 4, HIT 7 (live `scaledBook`, Appendix O.9(i)), and in MR's live run the cumulative clear at F4 equals F3's (98.3%, full pickups; section 9.6). The difficulty, the retry rule and the number of selves and phases stay open.
6. **Intellectual-property and licensing clean-up before any external playtest.** Watermarked character sheets (seen on screen, Appendix M), the guide's name "Alexa" (canon keeps it and ties it to the ending), and now the unlicensed store packs inside the Unity build (checklist L72). Which come out, and is "Alexa" renamed?
7. **Dungeon layouts, enemy ids per room, and numbers canon still leaves unset.** Canon gives room counts and enemies per room (§11) but no enemy names, so the `WCD_Stats_and_Dungeons.md` section G layouts and ids are proposals for the user to approve. Also: enemy level per floor, Death's band (25–30 in §8 against 29–30 in §5), ~~rounding~~ rounding (closed: round half up is the default, defeat loss and Guard round down, User decision, Dec 19 2026 ~2:48 PM CT (via Mechanic Researcher; user's words: "Use round half up as the default, keeping the defeat-loss and Guard round-down exceptions."); section 9.1), late-boss HIT against evasion, whether the side room counts inside the room totals, and which puzzle opens a no-boss floor (`WCD_Stats_and_Dungeons.md` section H).

**GDD tasks (not questions):**
- Keep the beat-to-boss table (`WCD_Stats_and_Dungeons.md` E.1, Canon §4) current.
- Re-run the combat simulator on Canon §§2, 5, 8 and 10–12.
- Add the playtest survey and logging proposals (`WCD_Stats_and_Dungeons.md` G.5).
- If the user chooses Unity, recover scripts into a new Unity 6 project in the checklist's recovery order (Appendix I).
- Review the 704 MB build and the newer three.js zip (not on this box) before any claim in Appendices F and H is treated as verified.

---

## Appendix A. Bible vs. Current build

Each row cites both sides. "Note" says whether the gap is a contradiction or a scope gap. Since the user's 2026-10-04 instruction, the Bible and the user's sheets are the design source, so the build is the side expected to change. Rows stay listed so the work is visible. Rows 1 and 2 are sharpened with beat and sheet citations.

### A.1 Biggest conflicts

| # | Topic | Bible | Current build | Note |
|---|---|---|---|---|
| 1 | What Act 1 contains | Act 1 is "basement, app, first dates, overload" (Bible L80). The first inner fight and Alexa crossing into the waking world as a stone belong to Act 2 (Bible L81). | Act I includes the Dream Factory, two fights, and the stone found in the basement drawer, which Alexa says she is (content.ts L125–143, L300–317, L322–343). | Contradiction. The beats put Act I at beats 1–37 and Act II at beats 38–77. The build plays Act II beats 38 (crossroads and Alexa) and 42 (the mirror chamber), and an early version of beat 46 (the stone), inside what the README calls Act I. The current build is therefore Act I plus the start of Act II, not Act I. It covers only beats 1, 2 and 7 of Act I, plus beat 3 moved to a laundromat (Appendix D.2). |
| 2 | Dream Factory boss structure | The factory runs path, entrance, hall, mirror chamber, Reality door, white light (Bible L167). The bosses are Mirror Selves, then Real Alex, and the Reality door is a choice, not a health bar (Bible L200). | Two HP fights: a Glitch Moth (not in the Bible), then one Mirror Self. There is no Reality door and no Real Alex (content.ts L861–897; logic.ts L676–705). | Contradiction. The user's sheets add detail. The Mirror Self is a multi-self "Peanut Gallery" with 450 HP, and Real Alex is a three-phase fight with 900 HP (Bosses p1 L3–22). The beats run 42 (mirror chamber), 43 (Real Alex), 44 (Reality door), 45 (white light). The Glitch Moth appears in neither the beats nor the enemy book; the nearest entry is the Steelwing Moth (Enemy Book p2 L48–52). |
| 3 | Stats, progression and items | Six stats, plus a skill tree with a Dream Manipulation branch (Bible L38–39). Inventory in both worlds, dual-use items, and Dreamstones as dream currency (Bible L40). | Seven stats, including "Dream", with point-buy and no skill tree (types.ts L1; logic.ts L36–66). No inventory. Stones are a counter that heals a flat 16 (logic.ts L336–345). | Contradiction on the stat list and the role of stones. Scope gap on inventory. |
| 4 | Dream mechanics | Dream Weaving reshapes paths, bridges and objects for Dream Energy. Also puzzles, Synthesis, Time Distortion and a revealing Dream Map (Bible L44–51). There are 14 negative and 10 positive status effects (Bible L193–197). Willpower defends against Fear and INT Drain (Bible L39); *rewired: Willpower (the merged stat, named 11:00 AM CT) now does this (WIL merged into RES (User decision, Oct 25 2026 10:31 AM CT (via Game Master)); WIL is no longer a stat; fear land chance in section 9.3).* | Weave is an in-combat stun that costs "heat" (logic.ts L325–335; overlay.tsx L450). The only statuses are stun and guard (stun = Alex's Weave stunning an enemy only, `wcd-grok-current/src/game/logic.ts` L846–850, L683–686; not a status on Alex; the grid `dungeon.ts` has no stun; section 9.4). Willpower only feeds RES and dream heat, and cuts mental damage to 0.6× when it is at least the enemy's INT (logic.ts L61, L64, L277). The Mirror's INT is 9 and starting WIL is 5. | Contradiction on what Weave is and on the meter's name. Scope gap on the rest. |
| 5 | Overall scope | A 20–30 hour campaign, 10 acts, 291 beats, a 22.5 km² city, at least 10 endings (superseded: 25 endings, user decision, Oct 12, 2026, section 7.1), plus free roam, Challenge mode and Dreamscape mode (Bible L59–65, L79–89, L125, L232). | One block, six rooms, two dream spaces, three dates and two fights (README L21–73). | Scope gap. See risks and open question 1. |

### A.2 Other conflicts

| Topic | Bible | Current build | Note |
|---|---|---|---|
| Platform | PC first, then PS5, then mobile (Bible L8). | A web app with a touch joystick and browser saves (store.ts L285; overlay.tsx L71–125). | Contradiction in the current form. |
| Alex's height | 6'0", about 1.83 m (Bible L101). Canon. | 1.78 m (world.tsx L339; README L68): current build value. | Canon is 6'0" (Bible L101). 1.83 m is pending in the build via `chars-height.diff` (per Game Master). The women's heights match the Bible. |
| Lily's job | Cashier (Bible L107). | "Between jobs"; she was fired from a canned-bean job (content.ts L54, L564). | Possible contradiction, or a timeline beat. |
| Burnout trigger | Too many obligations in one day (Bible L32). | Energy shortfall (logic.ts L166, L176). | Different trigger, same outcome. |
| Dream HUD | Health, Dream Energy, objective (Bible L69). | The combat panel shows HP and "heat". There is no objective in combat (overlay.tsx L449–451). | Naming gap. |
| Interface set | Grid inventory, icon skill tree, relationship gallery, notebook journal, map, radial quick menu (Bible L70). The relationship tracker shows portrait, bar, status and route flag (Bible L41). | Notebook with Notes, Bonds and Stats tabs; the Bonds tab shows avatar, bar and label, with no route flag. L map. No inventory, skill tree or radial menu (overlay.tsx L339–428). | Scope gap. |
| Accessibility | Color-blind palettes, text scale, reduced motion, romance toggle, easy difficulty (Bible L71). | None. | Scope gap. |
| Weather and outfits | Weather and season change outfits and which dates are available (Bible L54). Outfits change with weather, job and date (Bible L258). | The weather line is flavor text (content.ts L908–917). Outfits swap only on entering a date scene (store.ts L195–197). | Scope gap. |
| Enemy roster and scaling | Ten normal enemies per realm with full stat blocks including DE and MOV, plus level scaling (Bible L177–191). The user's sheets deliver that: 40 regulars with all nine stats (Enemy Book p1–7) and 19 boss entries (Bosses p1–5). | Two enemies with fixed stats and no DE or MOV (content.ts L861–897). The Glitch Moth is not in the book. | Scope gap against the sheets. |
| Art direction | The waking world is realistic and cinematic; the dream world is surreal and high-color (Bible L74–75). | Box geometry, capsule NPCs and an octahedron moth (world.tsx L123–136, L512–517). | Placeholder. |
| Audio and voice | Jazz, blues and contemporary music, adaptive dream music, and distinct voices (Bible L76–77). | Random oscillator notes and no voice (audio.ts L15–33). | Placeholder. |
| Map file | A separate `WCD_Map_Hierarchy.md` (Bible L11, L248). | Not in the current-build zip. Now present in batch 2 and identical to the Bible appendix (Bible L263–750) except the title lines. | Closed for the file; the current build still has one block, not nine sides (Appendix G). |

### A.3 Where they agree (kept so nobody "fixes" these)

- Hit chance is HIT / (HIT + target SPD), and **Speed is evasion, not turn order** (Bible L45; logic.ts L223–225, L250). The player always acting first is intended.
- Burnout drops affinity and locks the pending date (Bible L32; logic.ts L117–123).
- The dream gate opens from sleep in the parents' basement (Bible L516; content.ts L255–285).
- Alexa is a guide and not a romance route (Bible L117; content.ts L312).
- The dating-app thread and phone notifications exist (Bible L55, L68; overlay.tsx L212, L595).
- Date locations match the Bible's pins: the Uptown theater for Riley, the Belmont and Milwaukee laundromat for Lily, and the Ontario café for Amber (Bible L129–135, L712; content.ts L784–812).
- Parents are pressure, not villains (Bible L119; content.ts L144–183).

---

## Appendix B. Team findings and proposals

*Evidence note (Oct 11, 2026): items below are "read in code" unless Appendix M marks them as seen while playing. Appendix M is a partial run by an AI browser agent, not a human tester.*

### B.1 Mechanic Researcher (corrected after reading the Bible)

Source: `mechanics-review/notes.md`, with the simulator at `mechanics-review/sim/sim.ts` (20,000 runs per cell). A GDD author check confirmed that the simulator's copies of `logic.ts` and `content.ts` match the build except for import extensions.

**Findings against the current build:**
- **The Mirror Self fight comes down to dice luck.** Measured win rates are 4–19% at level 1, 29–52% at level 2, and above 90% only after about five days of grinding the shift. A loss costs 18 energy and allows a free retry the same night (notes.md L93–98, L112–117).
- **Strike and Focus are the dominant actions, and Guard is the worst.** Guarding on mental turns gave the lowest Mirror win rate tested (notes.md L118).
- **Speed and Dexterity lose to Physical.** The point is not that Speed fails to set turn order, which the Bible intends (Bible L45). It is that DEX points, which raise evasion, still win less often than PHY points: 10.2% against 28.9% when the level-2 point goes into DEX instead of PHY (notes.md L96–97).
- **The Dream stat's hint is false.** The hint says it affects "how long the stone listens" (content.ts L17), but the stone heals a flat 16 (logic.ts L342).
- **Affinity is never checked and money is never spent** (notes.md L110–111).

**The same findings, filed against the Bible's planned systems:**
- **The Mirror's numbers are a hand-tuning call.** Mirror Selves are bosses (Bible L200), and bosses do not use the level-scaling table (Bible L180). So the 29–52% level-2 win rate is a design choice, not a side effect of scaling. The Bible also says the Factory's Reality door is "a choice, not a health bar" (Bible L200), so a pure HP check may not be the intended climax at all.
- **Guard and Willpower are missing their Bible jobs.** The Bible makes Willpower the defense against Fear and INT Drain (Bible L39; *reads Willpower (merged stat, 11:00 AM CT); was rewired to RES, WIL merged into RES (User decision, Oct 25 2026 10:31 AM CT (via Game Master)); WIL is no longer a stat*) and makes Dreamstones the dream currency (Bible L40). Act I has no Fear or INT Drain status and no stone economy. That is why Guard and Willpower look useless today. A GDD author note: Willpower does have one combat effect in the build, a 0.6× cut to mental damage, but it needs WIL to be at least the enemy's INT (logic.ts L277), which a starting WIL of 5 does not reach against the Mirror's INT of 9.
- **Speed has its intended role** (Bible L45). Any rebalance should keep Speed as evasion only.

**Proposals (Mechanic Researcher), in their priority order:**
1. Rebalance the Mirror fight and its retry rules.
2. Give affinity and money real gates.
3. Rebalance the move set.

No target numbers are proposed here. The user sets them (open question 5; the scale itself is decided, Appendix E.5).

### B.2 Bug Triage (logic bugs, not fixed)

A GDD author note is added after each bug where checking the code changed the picture.

1. **HIGH: burnout during a date or shift still plays the follow-up node** (store.ts L129–146). When `applied.burned` is true, the game should go to play mode. Bug Triage also notes that the zero-energy choice nudges low-energy players toward one option. The Bible's burnout rule ("locks a scene", Bible L32) supports the fix (Mechanic Researcher correction). *GDD author note:* no current dialogue choice sets `next`, so the follow-up path is latent until branching dialogue is added. The nudge is live today, because each date's bail option is the only one with no energy cost (content.ts L387–395, L444–457, L494–507).
2. **MED: phone replies are recorded before `applyEffects`, so a reply that causes burnout is lost** (store.ts L166–170). *GDD author note:* no current phone reply costs energy, so this is also latent.
3. **LOW: a Weave stun returns before `round += 1`**, which throws off the enemy's alternating physical and mental pattern (logic.ts L265–271).
4. **LOW: a choice that fails its stat check does nothing and shows no feedback** (store.ts L128, L162). *GDD author note:* the overlay does disable and label locked buttons (overlay.tsx L185–189, L275–279), but the phone label always says "charisma" whatever the stat (overlay.tsx L279), and `failNode` is never used.
5. **Content:** Mom's "I'm looking" choice gives +0 Willpower (content.ts L152). `applyEffects` skips zero bonuses (logic.ts L206).

*Proposal (Bug Triage):* fix all of these before the playtest.

### B.3 Build Log Reviewer

**Findings:** the build compiles cleanly, but `npm test` needs Node 22+ and fails on Node 20. The test script uses `--experimental-strip-types` (package.json L19). 189 of 197 script tests pass, and all 8 failures are stale template tests in `scripts/grok-pwa-plugin.test.mjs`. All 55 app tests pass. There is one lint error, an empty catch at `src/lib/app-data/client.server.ts:281`. No tests cover gameplay.

*Proposal (Build Log Reviewer):* make the Mechanic Researcher's simulator the first combat test.

### B.4 Playtest Feedback

**Estimate (not a finding):** Playtest Feedback's Oct 4 estimate of a 20–30 minute session is superseded: one AI browser run on Oct 12, 2026 took about 24 minutes to a second Mirror loss, so over 30 minutes to the end card (Appendix M.7). No human tester data exists. No human tester has played the build. The only play so far is a partial run by an AI browser agent on Oct 11, 2026 (Appendix M). The key questions to ask players are:
- Did they understand time slots and energy cost before their first burnout?
- Did the Mirror loss feel fair?
- Which date do they want more of?

These map to the pillar tests in section 2: "show up", "psychological combat" and "no correct route".

### B.5 Lead review

**Findings:**
- The character sheets carry a visible "sexy.ai" watermark. The GDD author check found it on seven of eight sheets (section 10).
- The guide's name, "Alexa", may be a trademark issue.
- Street NPCs are capsule placeholders.
- The dialogue box has no portraits, although the README says it uses them.
- Faces are not animated, and the audio is placeholder.
- Meshy credits ran out after three high-detail bodies.
- `reference-art/` is referenced but missing. `WCD_Map_Hierarchy.md` arrived in batch 2 (Appendix G).

### B.6 Build-internal inconsistencies (GDD author check)

- The README says Act I ends at the first dream fight (README L73), but the code has two fights and ends at the Mirror. Under the beats, neither fight is in Act I: Act I (scenes 1–37) has no dream, and the Dream Factory starts at scene 38 in Act II (section 1.1).
- Mom's line says "Past noon" (content.ts L146), but she only appears in the morning slot (logic.ts L543).
- The Mirror's objective text implies day 2 or later (logic.ts L83), but the Mirror interaction does not check the day (logic.ts L686–694). This was also noted by the Mechanic Researcher.
- The player can enter the dream without picking up the stone, which can leave them with zero stones (Mechanic Researcher).

### B.7 Latest proposals (round 2)

Every item below is a proposal or finding from the named teammate. Nothing here has been built. Where the brief gave a file and line claim, a GDD author spot-check follows it.

**Mechanic Researcher**
- *Proposal:* in the Mirror fight, daytime choices unlock a one-use "truth" action that cancels the Mirror's mental attacks. Willpower would reduce mental attacks, as the Bible intends (Bible L39); *Willpower is the merged stat (11:00 AM CT).* *GDD author note:* the build already has one Willpower rule. Mental damage is cut to 0.6× when WIL is at least the enemy's INT (logic.ts L277). A starting WIL of 5 cannot reach the Mirror's INT of 9 (content.ts L891). The proposal does not yet say which daytime choices unlock the action or how much Willpower should reduce, so those values are left open.
- *Proposal:* a loss costs the next day's slot instead of 18 energy. Today a loss costs 18 energy (store.ts L255). The Bible has no loss rule.
- *Plan:* rerun the win rates after the Weave bug fix. Until then, the win-rate table in B.1 should be treated as provisional.

**Bug Triage**
- *Proposal:* fix the Weave stun round-counter bug (logic.ts L265–271) before any balance work. *Spot-check:* confirmed. The stun branch returns at L269, before `c.round += 1` at L289. The physical and mental alternation reads `round` at L271.
- *Finding (restated):* failed stat checks give no feedback (store.ts L128, L162). The B.2 note still applies: the overlay disables and labels locked buttons, but the store returns silently and `failNode` is unused.
- *Finding:* burnout bugs 1 and 2 become reachable once affinity gates scenes. *GDD author note:* in the code, bug 1 needs a dialogue choice that has `next` and also costs energy, and bug 2 needs a phone reply that costs energy. Affinity-gated scenes are likely to add such choices, so the fixes should land before or with the gates.

**Build Log Reviewer**
- *Proposal:* require Node 22 or later. *Spot-check:* the test script uses `--experimental-strip-types` (package.json L19).
- *Proposal:* update or retire the 8 stale template tests in `scripts/grok-pwa-plugin.test.mjs`. *Spot-check:* I ran that file alone on Node 20.19.2 in the `build-check` copy, whose file is identical to the one in `src`. It ran 49 tests: 41 passed and 8 failed (tests 9, 21, 25, 26, 27, 29, 30 and 35, all about share-card meta tags and title injection).
- *Proposal:* fix the empty catch. *Spot-check:* `} catch {}` is at `src/lib/app-data/client.server.ts` L281.
- *Proposal:* add gameplay tests for three things: the affinity range, money and energy never going negative, and a seeded Mirror fight. *GDD author note:* the clamps the tests would cover are at logic.ts L195 (affinity −20 to 100; build value, **Superseded (User decision, Oct 12, 2026): affinity is now −500 to +500 (section 7.1).**), L201 (money floor 0), L203 (energy 0 to 100) and store.ts L255 (loss energy floor 0). Combat calls `Math.random` directly (logic.ts L229, L234, L332), so a seeded fight needs an injectable random source. That is a code change, and it has not been made.

**Playtest Feedback**
- *Proposal:* a four-question test plan built around "did players notice their choices changed anything?": (1) Did you understand the time slots and the energy cost before you first burned out? (2) After a date, could you tell whether she liked your answer? (3) Did losing to the Mirror Self feel fair, or just unlucky? (4) Which of the three women would you want to see again, and why? Question 2 tests the finding that affinity is shown but gates nothing (section 9).
- *Proposal:* a run log with an "Export my run" button. *Spot-check:* no run log or export button exists in the build. A search of `src/` for "export my run" and "run log" found nothing, and saves live only in `localStorage` (store.ts L285).

**Assets Dev**
- *Finding:* the watermarked sheets are used only at overlay.tsx L399. *Spot-check:* confirmed. A search of `src/` for "sheets" finds that one line. The Bonds list loops over `CAST`, which holds only the seven women (content.ts L20–100), so Alex's sheet is never shown in-game.
- *Proposal:* swap that line to `/art/full/<id>.jpg`, which clears the watermark. *Spot-check:* full images exist for all eight characters, and a corner check found no watermark on them. Their licensing provenance was not checked.
- *Finding:* the sheets are off-model for Sarah, Amber, Riley, Jess, Anya and Alex. *Spot-check:* a side-by-side look agrees. Examples: Amber's sheet shows a white outfit against green in the full art (Bible L105 calls for green eco sets). Riley's sheet shows a dress against shorts and boots in the full art (Bible L103). Sarah's sheet has long hair against short hair in the full art. Alex's sheet has long hair against short (Bible L101). Lily's and Olivia's sheets look closer to their full art. This is a visual judgment.
- *Proposal:* three-mood dialogue portraits. No mood art exists today; `public/art/outfits/` is empty. The three moods were not named in the brief, so they are not chosen here.

### B.8 Findings on the user's sheets (round 3)

Each teammate's points are credited below. The GDD author checked every claim against the four source files. "Checked" means the citation was found. "Reported" means it could not be checked from the files. Proposals stay proposals.

**Mechanic Researcher**
- *Finding:* the sheets assume combat rules the build does not have. *Spot-check:* checked; the full list with citations is in Appendix E.4.
  - Movement: every regular enemy has a MOV value from 1 (Dream Smelter, Enemy Book p2 L45) to 8 (Bolt Gremlin p2 L57, Nostalgia Sprite p3 L128). Bosses run from MOV 0 (Subconscious Core, Bosses p3 L90) to 7 (Nightmare Jess, p4 L139–140).
  - Positions: Drag (Repressed Guardian, Specials p1 L22), Web (Memory Spider, p1 L26), Barrier Trap (Maze Walker, p1 L23), Area Fire (Forge Sentinel, p1 L6) and Tremor (Abyss Titan, p2 L45).
  - Multiple targets and allies: the remaining mirrors "grow stronger" as one breaks (Bosses p1 L10). Overwhelm hits "multiple players" (Specials p1 L18). Lily's Light Form "must be protected" (Bosses p2 L55).
  - Elements: weak to magic (Gearling, Enemy Book p1 L10), cold (Dream Smelter, p2 L46) or fire (Memory Spider, p4 L158), and immune to fire (Forge Sentinel, p1 L40).
- *Note:* the hit formula keeps working at sheet scale only if Alex's SPD scales too. *Spot-check:* checked. Mirror HIT 50 against today's SPD 6 gives 50 / 56 ≈ 89% (formula at logic.ts L223–225; worked example only).
- *Proposed question:* should dream fights stay one-on-one menu fights, or become small tactical grid battles in the style of Fire Emblem? Canon §11 has since chosen grid rooms, so this is closed.

**Build Log Reviewer** (all three items are proposals)
- *Proposal:* put the sheets into code as typed data instead of hand-copying them into logic.ts, so the type check catches a missing MOV value, a misspelled element or an unknown special. *Spot-check:* the count is 40 regular enemies plus 19 boss entries holding 21 stat blocks, so about 60 records, not about 40. The sheets write elements and specials as free text, so someone must first fix the list of allowed values.
- *Proposal:* add a test that every enemy named in the beats has a stat block. *Spot-check:* the beats name no regular enemy and name most bosses by place (Bug Triage item 1), so this test needs the beat-to-boss map in Appendix E.3 as its input.
- *Proposal:* add the seeded Mirror test before any rescale. This matches the round-2 proposal. Today the random calls are at logic.ts L229, L234 and L332, so the test needs a way to pass in a seeded random source.

**Bug Triage**
1. *Finding:* the beats name fights by place, not by enemy, so a hand-made beat-to-boss map is needed. *Spot-check:* checked at beats 42–43 (mirror chamber), 105 ("The conscious core"), 180–190 (the nightmares; 293-scene numbers, see section 1.1) and 249 ("Fighting Death"). The claim that only "Puppetmaster" matches a sheet name exactly is partly correct. Puppetmaster appears in beats 73–76, but beat 43 also says "Real Alex", beat 105 says "conscious core" in lower case, beat 238 says "ferryman", and many beats from 230 on say "Death". None of the 40 regular enemies appears in any beat (checked by text search). The draft map is in Appendix E.3.
2. *Finding:* Death's final form looks like a placeholder. *Spot-check:* checked. HP and DE are 50,000, and every other stat, including MOV-adjacent SPD and HIT, is 5,000; MOV is 5 (Bosses p5 L202–203).
3. *Finding:* the difficulty curve jumps oddly. *Spot-check:* checked. Real Alex has 900 HP (p1 L17), the What-If Alexes 3,200–3,800 each (p2 L67–70), and the Conscious Core 6,500 (p1 L31). Regular enemies run from 50 HP (Paper Sentinel p3 L103, Nostalgia Sprite p3 L128) to 500 HP (Abyss Titan p7 L262) across all realms. The Bible's level scaling for regular enemies (Bible L182–191) may be meant to close this gap, but the sheets do not say which level each block represents.
4. *Finding:* boss HIT goes past 1,000, which makes evasion moot. *Spot-check:* partly checked. Only Death Phase 3 (1,088, p5 L192–193) and the final form (5,000) pass 1,000. The Ferryman has 890 (p5 L182). Most other bosses have HIT 50–388, and regular enemies 60–90. As a worked example, HIT 1,088 against today's SPD 6 gives 99.5%. *Finding:* three bosses have more DE than HP. *Spot-check:* checked: the Conscious Core (6,600 vs 6,500, p1 L31), the Subconscious Core (7,950 vs 5,500, p3 L90) and Nightmare Olivia (10,510 vs 6,300, p4 L159). Lily's Light Form and the final form have DE equal to HP.
5. *Finding:* five fights are won by something other than damage, and the code can only win at HP 0. *Spot-check:* checked, with one note. The What-If entry says it is "weak to acceptance-based mechanics" (p2 L74). That reads as a weakness rather than a stated win condition. The other four are explicit (section 7). The code ends a fight only at enemy HP 0 (logic.ts L346–351), which is the same gap as the Reality door. This is folded into open question 3.
6. *Finding:* the final form's sheet names the stone "Alexa", so renaming her changes the ending. *Spot-check:* checked (Bosses p5 L205; scenes 253–255). This is tied to open question 6.

**Playtest Feedback** (all three items are proposals)
- *Proposal:* the sheets should not delay the first playtest of the current build; the Assets Dev image swap is enough. This is a scope call, so it is recorded for the user and not decided here.
- *Proposal:* add the survey question "Did the dream fight feel like enough to do, or did you want more choices in it?" as evidence on the fight format. Canon §11 has since chosen grid rooms, so this is a polish question.
- *Proposal:* test each fight that is won by something other than damage on its own, to see whether players work out the win without being told. None of these fights exists in the build yet, so this applies once they are built.

**Assets Dev**
- *Finding:* all 40 enemies and all 19 boss entries have Appearance lines, so the sheets can serve as an art brief. *Spot-check:* checked; "Appearance" occurs 40 times in the enemy book and 19 times in the boss sheet.
- *Proposal:* the Mirror shards, Real Alex, the What-If Alexes and Black-Eye Alex can be derived from `alex.glb`, and the Puppetmaster needs Alex's silhouette. *Spot-check:* `alex.glb` exists in `public/models/`, and the Puppetmaster's Appearance line does say "Alex's silhouette" (Bosses p1 L40). A `mirror.glb` also exists.
- *Proposal:* Lily's Light Form and the seven Nightmare women should be derived from the women's 3D models, not the watermarked sheets. *Spot-check:* all seven women's `.glb` files exist, each with an `_alt` version.
- *Proposal:* new art is needed for the two Cores, Death's four phases and the 40 regular enemies. Note that the README reports Meshy credits ran out (README L78), so this is a budget risk (section 10).
- *Finding:* the Glitch Moth is not in the book, and the closest entry is the Steelwing Moth in the Dream Factory (Enemy Book p2 L48–52). *Spot-check:* checked. Whether they are the same enemy is the user's call, so this is recorded as a GDD task (section 12).

---

## Appendix C. Current build values (not design)

**Label: current build working values, not the user's design; replace with the user's enemy sheets when shared.** The user's sheets are now shared and summarised in Appendix E. The values below stay because they are what the build runs today, and they show the size of the scale gap (Appendix E.5).

Every value below is read from the code of the current build. "Start" values are worked out from the formulas for a new save with no points spent and no story bonuses. They are arithmetic, not new design numbers. The Bible's equivalents are missing (see C.8).

### C.1 Alex's starting stats

Each stat equals its base value plus spent points plus story bonuses (logic.ts L38).

| Stat | Base | Source |
|---|---|---|
| Charisma (CHA) | 5 | logic.ts L39 |
| Willpower (WIL) | 5 | logic.ts L40 *(build; under the GDD WIL merges into RES, see section 9.3)* |
| Perception (PER) | 4 | logic.ts L41 |
| Dexterity (DEX) | 3 | logic.ts L42 |
| Intelligence (INT) | 5 | logic.ts L43 |
| Physical (PHY) | 3 | logic.ts L44 |
| Dream | 2 | logic.ts L45 |

Charisma has no combat formula. Its only check in the current build is Sarah's best reply, which needs CHA 6 (content.ts L702).

### C.2 Derived values

| Value | Formula in code | Start | Source |
|---|---|---|---|
| Level | 1 + floor(XP / 40) | 1 | logic.ts L37 |
| Unspent points | max(0, level − 1 − points spent) | 0 | logic.ts L49 |
| HP | 26 + 4·PHY + 2·level | 40 | logic.ts L57 |
| ATK | 4 + PHY | 7 | logic.ts L58 |
| DEF | 2 + floor(PHY / 2) | 3 | logic.ts L59 |
| INT attack | 3 + INT | 8 | logic.ts L60 |
| RES | 2 + floor(WIL / 2) | 4 | logic.ts L61 *(build; under the GDD WIL merges into RES, see section 9.3)* |
| SPD | 3 + DEX | 6 | logic.ts L62 |
| HIT | 6 + PER | 10 | logic.ts L63 |
| Dream heat (DE) | 10 + 2·Dream + floor(WIL / 2) | 16 | logic.ts L64 *(build; under the GDD WIL merges into RES, see section 9.3)* |

HP and heat start full at the beginning of every fight (logic.ts L237–254). The code calls the meter `de`, and the combat panel labels it "heat" (overlay.tsx L450).

### C.3 Hit chance and damage

- **Hit chance:** attacker HIT / (attacker HIT + max(1, defender SPD)) (logic.ts L223–225, L233–235). At the start values, Strike hits the Moth 71% of the time and the Mirror 62.5%. Focus, at HIT+1, hits them 73% and 65%. The Moth hits Alex 54% of the time and the Mirror 62.5%. These are worked out from the formula and the C.2 and C.5 values.
- **Damage:** first base = max(1, round(ATK − 0.45·DEF)). Then a random whole number from 0 to 2 is added. If the defender guarded, the result becomes max(1, floor(result × 0.4)) (this appendix's then-current cite: logic.ts L227–231). **Now the GDD rule (User decision, Nov 15 2026 12:38 PM CT (via Game Master); section 9.1):** damage keeps this build formula, ATK − 0.45×DEF + 0–2, not the canon damage formula (supersedes Canon L109–111). Live tree (verified in `/workspace/wcd-rc7-city-fix3/src/game/`): `dungeon.ts` `hurt` L625–627; `logic.ts` `dmg` L892–894.
- **Which numbers meet:**
  - Strike uses Alex's ATK against the enemy's DEF (L305).
  - Focus uses Alex's INT attack against the enemy's RES (L317).
  - The enemy's physical attack uses its ATK against Alex's DEF (L284).
  - The enemy's mental attack uses its INT against Alex's RES (L276).
  - Only Alex can guard. His own attacks pass `guard = false`.
- **Willpower rule (mental attacks only):** if Alex's WIL is at least the enemy's INT, mental damage becomes max(1, floor(damage × 0.6)), applied after any guard reduction (logic.ts L277). *(build; under the GDD WIL merges into RES, see section 9.3)*
- **Turn order and pattern:** Alex always acts first (logic.ts L250, L297–353). The round counter starts at 1 (L252). The enemy uses a mental attack on even rounds and a physical attack on odd rounds (L271), so its first action is physical. The counter goes up after each enemy action (L289), except on a stunned turn (L265–270).

### C.4 Combat actions and costs

| Action | Cost | Effect | Source |
|---|---|---|---|
| Strike | None | ATK against DEF at Alex's HIT. | logic.ts L302–308 |
| Focus | 4 heat. If Alex has less, the action is refused and no turn passes. | INT attack against RES at HIT+1. | logic.ts L309–320 |
| Guard | None. Restores 2 heat, capped at the maximum. | The enemy's next hit is cut to 0.4× (floored, minimum 1). | logic.ts L321–324, L230 |
| Weave | 6 heat. If Alex has less, the action is refused and no turn passes. | Stun chance = min(0.88, 0.34 + 0.06·Dream): 46% at Dream 2 and 52% at Dream 3, after the Moth's reward. A stunned enemy skips its next action. | logic.ts L325–335, L265–270 |
| Stone | 1 dreamstone. If Alex has none, the action is refused and no turn passes. | Heals a flat 16, capped at maximum HP. | logic.ts L336–345; store.ts L243 |

### C.5 Enemy stat blocks

| Enemy | HP | ATK | DEF | INT | RES | SPD | HIT | Source |
|---|---|---|---|---|---|---|---|---|
| Glitch Moth | 28 | 7 | 2 | 5 | 2 | 4 | 7 | content.ts L875–885 |
| Mirror Self | 52 | 10 | 4 | 9 | 5 | 6 | 10 | content.ts L886–896 |

The enemy entries have no DE or MOV, although the Bible's sheet format lists both (Bible L177). They also have no XP field; rewards live in `winRewards` (C.6).

### C.6 Rewards, levelling and the waking economy

- **Moth win:** 24 XP, +1 Dream, +1 stone and the `moth_dead` flag (logic.ts L371–382).
- **Mirror win:** 40 XP, +1 WIL *(build; under the GDD WIL merges into RES, see section 9.3)*, +1 stone and the `mirror_dead` flag (logic.ts L357–369).
- **Loss:** −18 energy (floor 0), a return to the basement and a journal entry (store.ts L251–269). The next attempt starts at full HP (logic.ts L237–254).
- **Levelling:** one level per 40 XP and one stat point per level (logic.ts L37, L49). The level-up banner is at store.ts L47–52.
- **Other XP:**
  - Paper box: 4 (content.ts L218).
  - Shift: 8 (L233).
  - Riley's date: 14 or 8 (L357, L374).
  - Lily's date: 14 or 10 (L419, L437).
  - Amber's date: 14 or 8 (L469, L487).
  - Sarah's reply: 8 (L707).
- **New save:** day 1, morning, $42, 100 energy, 0 XP, 0 stones, and 0 affinity with everyone (content.ts L923–932). The drawer gives the first stone (content.ts L133).
- **Energy:**
  - Waiting an hour: −8 (logic.ts L166–169).
  - Shift: −28, and it pays $48 (content.ts L231–232).
  - Each date: −12 (content.ts L358, L375, L420, L438, L470, L488).
  - Mom's "Five more minutes": −8 (content.ts L164).
  - Sleep restores 100 (logic.ts L144).
  - Burnout sets energy to 18 and costs −6 affinity per pending date (logic.ts L109, L119).
- **Clamps:** energy 0 to 100 (logic.ts L203), money floor 0 (L201), affinity −20 to 100 (L195, L119). *Build value; design target **Superseded (User decision, Oct 12, 2026): affinity is now −500 to +500 (section 7.1).***
- **Bond labels:** Cold at −5 or below; Curious at 10 or above; Warming at 25; Close at 45; Devoted at 70. Everything else reads Stranger (content.ts L899–906).

### C.7 Corrections to the reported values

The Mechanic Researcher's reported values were checked against logic.ts and content.ts.

**Confirmed:**
- WIL 5, PER 4, DEX 3, INT 5, PHY 3 and Dream 2.
- HP = 26 + 4·PHY + 2·level, ATK = 4 + PHY and SPD = 3 + DEX.
- Focus costs 4, Weave costs 6, Guard restores 2 and Stone heals 16.
- Moth HP 28 and Mirror HP 52.
- One point per level at 40 XP per level.

**Corrected or added:**
1. Charisma was missing. Its base is 5 (logic.ts L39).
2. Dream heat uses floor(WIL / 2), not WIL / 2 (logic.ts L64). DEF and RES also round down: floor(PHY / 2) and floor(WIL / 2).
3. Damage is rounded and clamped to at least 1 before the 0–2 random amount is added: max(1, round(ATK − 0.45·DEF)) (this appendix's then-current cite: logic.ts L228). This build formula is now the GDD rule (User decision, Nov 15 2026 12:38 PM CT (via Game Master); section 9.1; live tree `dungeon.ts` L625–627, `logic.ts` L892–894), and it supersedes Canon L109–111.
4. The 0.4× guard reduction rounds down with a minimum of 1, and it applies only to damage Alex takes (logic.ts L230, L305, L317).
5. The 0.6× Willpower rule applies only to mental attacks and only when WIL is at least the enemy's INT. It is floored with a minimum of 1 and applied after guard (logic.ts L276–277).
6. Focus also adds +1 HIT, and it uses INT attack against RES (logic.ts L315–317).
7. Focus, Weave and Stone are refused without spending the turn when the resource is short (logic.ts L310–313, L326–329, L337–340).
8. Enemies carry no XP value. Win XP is set in `winRewards` (logic.ts L356–383).

### C.8 What the user's sources do and do not specify

**Now covered by the user's sheets (shared 2026-10-04):**
- The 291 numbered beats (Bible L125): `WCD_Story_Beats.txt` has beats 1–291 across Acts I–X, with no gaps or duplicates (Appendix D).
- The enemy sheets (Bible L177): the enemy book gives 40 regular enemies with HP, DE, ATK, DEF, INT, RES, SPD, HIT and MOV, plus behavior (Enemy Book p1–7). The boss sheet gives 19 entries (Bosses p1–5; Appendix E).
- Status effects: the specials sheet gives a written effect and the source enemies for all 24 statuses (Specials p2 L47–77), plus visuals and icons (p2–6 L78–231). The effects have no numbers.

**Still missing, checked across all four new files and the Bible:**
- A damage formula. Only the hit formula is given (Bible L45). The sheets use words such as "massive damage" and "high critical damage" but no formula. Canon later added L109–111; that canon formula is now superseded by the build formula ATK − 0.45×DEF + 0–2 (User decision, Nov 15 2026 12:38 PM CT (via Game Master); section 9.1). The Bible still has no formula.
- Alex's base stats (Bible L39 names them without numbers). The only friendly stat block in the sheets is Lily's Light Form (Bosses p2 L53).
- Dream Energy costs. Every enemy and boss has a DE pool, but no action, Weave or special has a cost.
- Skill tree contents (Bible L38) and an item list (Bible L40). The sheets mention items, such as Item Steal (Specials p2 L62), sealing "item use" (Bosses p3 L92), the Ferryman's toll of "a temporary buff or item" (p5 L185) and "flashlight abilities" (p2 L83), but list none.
- Numeric effects for the 24 statuses.
- The XP amounts and level curve (Bible L37). The sheets also do not say which level each stat block represents. The Bible applies its scaling multipliers to "the level-1 base" for regular enemies only (Bible L180–182).
- Stat blocks for summoned units: lost memories (stated as half the Memory Keeper's stats, Enemy Book p3 L117), voidlings, illusion copies, mirror clones, memory fragments, alternate-self minions, golden golems, spectral wolves, shadowy figures, regret clones, accusatory illusions and memory orbs.
- Rules for movement (MOV), elements, critical hits and area attacks. The sheets imply them but do not define them (Appendix E.4).
- ~~`WCD_Map_Hierarchy.md`~~ Now covered (batch 2): `docs/sources/batch2/wcd_files_WCD_Map_Hierarchy.md` is the Bible's map appendix with a different title (Appendix G).

**What the Bible covered before the sheets:**
- Ten act one-liners (Bible L80–89).
- 36 waking anchors (Bible L128–163).
- The order of the dream realms (Bible L165–170).
- Bosses (Bible L199–204).
- The axes for the endings (Bible L64–65). *The count is now 25 (User decision, Oct 12, 2026; section 7.1); trigger thresholds are TBD (section 7.1(d)).*
- The hit formula (Bible L45).
- Scaling multipliers for normal enemies (Bible L179–191).
- The status-effect list (Bible L193–197).

The realm-name differences are listed in Appendix E.6. Open question 7 asks the user for the missing values.

---

## Appendix D. Story beats (`WCD_Story_Beats.txt`)

**Label: design content from the user's beats file. Beat numbers are the file's own; the line is where the beat's heading sits in the `.txt`.**

### D.1 Beats per act

| Act | Title in the beats file | Beats | Count | Act starts at | Bible one-liner |
|---|---|---|---|---|---|
| I | Alex gets pulled into everyone's lives | 1–37 | 37 | Beats L1 | Bible L80 |
| II | The Dream Factory and Alex's first major inner battle | 38–77 | 40 | Beats L231 | Bible L81 |
| III | Alex tries to balance everyone | 78–100 | 23 | Beats L482 | Bible L82 |
| IV | The Conscious Labyrinth | 101–119 | 19 | Beats L628 | Bible L83 |
| V | Anya, Olivia, Amber, and Riley | 120–164 | 45 | Beats L750 | Bible L84 |
| VI | Jess is framed | 165–172 | 8 | Beats L1028 | Bible L85 |
| VII | Sarah's political crisis | 173–190 (beats file 173–189, plus new scene 184) | 18 | Beats L1084 | Bible L86 |
| VIII | Returning to the women | 191–216 (beats file 190–215) | 26 | Beats L1194 | Bible L87 |
| IX | The final crisis | 217–255 (beats file 216–254) | 39 | Beats L1358 | Bible L88 |
| X | Recovery and a new life | 256–293 (beats file 255–292) | 38 | Beats L1600 | Bible L89 |

The beats file had 291, matching Bible L125 (now 292 beats after the Jess call, Oct 18). With the user-approved new scene 184 the game had 292 (user decision, reported via Game Master, Oct 11-12, 2026), and with new scene 192 it has **293** (User decision, Oct 18, 2026 (via Story Editor); `WCD_Scene_List_293.txt`). The acts match the Bible's one-liners in content. Within the acts, the Dream Factory is beats 38–46 and the Memory Palace is beats 68–77 (Act II), the Labyrinth is beats 101–119 (Act IV), the Nightmare Realm is scenes 178–190 (Act VII, including new scene 184), and the fight with Death is scenes 229–255 (Act IX; beats file 228–254), ending with Alexa's sacrifice at scenes 253–255 (beats file 252–254) (renumbered, Oct 18).

### D.2 What the build covers, by beat

| Build content | Beat(s) | Note |
|---|---|---|
| Basement computer and Flirt Frenzy (content.ts L103–120) | 1 | |
| Riley at the theater (content.ts L348–397) | 2 | |
| Lily's date at the laundromat (content.ts L410–459) | 3 | Beat 3 is set in Lily's apartment. No beat uses a laundromat. |
| Amber at the café (content.ts L460–509) | 7 | Partial match. Beat 37 has her photoshoot request. |
| Phone threads for Anya, Jess, Sarah and Olivia (content.ts L624–759) | 4, 5, 10 | These Act I beats (4, 5, 10) are in person. Olivia's first beats are 67 (a call) and 95–96 (in person); her name comes up in beat 30's text. |
| Mom (content.ts L144–183) | 63, 82 | Kitchen beats in Acts II and III. |
| Mr. Adeyemi, the paper box, the corner-store shift | none | |
| Crossroads and Alexa's introduction (content.ts L255–317) | 38 | Act II in the beats. |
| One factory floor | 39–41 | Three beats compressed into one space. |
| Glitch Moth | none | Not in the beats or the enemy book. |
| Mirror Self | 42 | One Mirror, not the sheet's several selves. |
| Real Alex, the Reality door, white light | 43–45 | Not built. |
| The drawer stone before the dream (content.ts L125–143) | 46 | Pulled early. Beat 46 is when Alexa becomes the stone. |
| Burnout | 37, 59 | |

In short, the build covers 4 of Act I's 37 beats (1, 2, 3 relocated, and 7). It also plays Act II beats 38 and 42 and an early version of 46. Beats 43–45 are missing.

### D.3 Beats needing the four women who have no date yet

These are beats where she is named in the heading.

| Woman | Beats | Act I beats (scenes 1–37) | Build today |
|---|---|---|---|
| Anya | 4, 9, 14, 20, 29, 51–53, 85, 120–121, 158–162, 164, 181, 207–209, 220, 286 (23) | 4, 9, 14, 20, 29 | One phone thread (content.ts L624–658) |
| Jess | 5, 15, 21, 25, 36, 60–61, 80, 91–92, 165–166, 168, 170, 172, 185–186, 275, 277–278, 284 (21) | 5, 15, 21, 25, 36 | One phone thread (content.ts L660–689) |
| Sarah | 10, 22, 27, 48, 64, 79, 84, 93–94, 173–175, 187–188, 194–195, 217, 221–223, 264–268, 281 (26) | 10, 22, 27 | One phone thread (content.ts L691–728) |
| Olivia | 67, 95–96, 123, 127, 141–142, 189–190, 196–199, 204–205, 222, 224, 260–262, 285 (21) | none in a heading | One phone thread (content.ts L729–758) |

Together they head 90 of the 291 beats in the beats file (scene 223, beat 222, names both Sarah and Olivia; numbers in this table are the 293-scene numbers), including 13 of Act I's 37.

### D.4 Locations: beats against the Bible's 36 anchors

- 34 of the 36 anchors (Bible L128–163) appear in at least one beat. The two missing are the laundromat (#4, Bible L131), which the build's Lily date uses, and the Edgewater mansion (#29, Bible L157).
- First scene for each anchor (293-scene numbers, renumbered Oct 18): 1→1, 2→2, 3→3, 5→4, 6→5, 7→6, 8→7, 9→9, 10→22, 11→11, 12→12, 13→16, 14→20, 15→25, 16→23, 17→31, 18→27, 19→52, 20→64, 21→65, 22→66, 23→91, 24→123, 25→146, 26→120, 27→158, 28→228, 30→205, 31→83, 32→219, 33→224, 34→277 (and 185 in the nightmare), 35→284, 36→288. The order differs from the Bible's in a few places, for example City Hall (#10) first appears at beat 22, after anchors 11–13.
- Beat locations with no anchor: the bus (49, 51, 54, 57), the parents' kitchen (47, 63, 82, 115), the community meeting and center (10, 84), the hill-training area (21), an indie bar (29), the helicopter flight (32–33), car rides (34, 175, 218, 222–223, 261, 263, 265, 269, 281), Olivia's front steps (96), Anya's rehearsal space (85), Jess's apartment (166, 168, 170, 172), the coach's office (169) and Olympic travel (276).
- Place labels that differ from the Bible: Sarah's "house" (93–94, 195–196, 266–268) against her apartment (Bible L113); Amber's house or apartment (156, 201–202, 204, 270–275) against her loft (Bible L105); and Riley's driveway (149, 210) against her apartment over a bar (Bible L103).

---

## Appendix E. Enemies, bosses, specials and statuses

**Label: design values from the user's sheets, not yet in the build. Pages are PDF pages; "L" is the line in the `.txt` beside each PDF.**

**HP ×0.6 rule (User decision, Oct 12, 2026; section 9.1):** ~~under Option C every enemy's HP is multiplied by 0.6 in play.~~ **Superseded (User decision, Nov 29 2026 3:44 PM CT (via Mechanic Researcher; user's words: "Yeah let's go with that", accepting MR's grid_livescale_1122 §5.1/§6.4 proposals)):** drop the old enemy HP ×0.6 rule (item (f) in section 9.1, "Live-scale status"; same supersession as section 9.1 L553 / L587). The struck in-play rule and the sheet HP values below stay visible as superseded references and are not rewritten. ~~The final enemy stat table is on hold until Mechanic Researcher's boss tuning for Cog Titan and Dream Smelter arrives.~~ *(resolved Oct 13, 2026: final Factory enemy table in O.9(i))*

### E.1 Regular enemies (Enemy Book)

Every entry also has an Appearance line and a behavior line, not repeated here.

**E.1.1 Dream Factory (p1–2)**

| Enemy | HP | DE | ATK | DEF | INT | RES | SPD | HIT | MOV | Special (Specials p1–2) | Source |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Gearling | 100 | 50 | 20 | 10 | 15 | 10 | 25 | 75 | 3 | none listed | p1 L6–9 |
| Smoke Wraith | 120 | 60 | 15 | 20 | 20 | 15 | 20 | 70 | 4 | Smog (p1 L2) | p1 L12–15 |
| Cog Titan | 300 | 80 | 50 | 40 | 10 | 20 | 10 | 90 | 2 | Overclock (p1 L3) | p1 L18–21 |
| Wireling | 150 | 40 | 25 | 15 | 25 | 10 | 30 | 80 | 5 | Electrify (p1 L4) | p1 L24–27 |
| Holo-Worker | 80 | 30 | 10 | 5 | 30 | 25 | 40 | 85 | 6 | Illusion Copy (p1 L5) | p1 L30–33 |
| Forge Sentinel | 200 | 90 | 40 | 30 | 10 | 35 | 15 | 85 | 3 | Area Fire (p1 L6) | p1 L36–39 |
| Dream Smelter | 350 | 100 | 60 | 50 | 5 | 30 | 5 | 60 | 1 | Absorb & Heal (p1 L7). **Supersession (User decision, Nov 22 2026 ~10:13 AM CT (via Game Master)): Dream Smelter only absorbs; party-wide heal removed.** The sheet's "Heal" and the live `healInstant` are superseded for the Smelter; absorb stays. Live code (not edited): `STATUS_SOURCES.healInstant` still lists `dream-smelter` (`/workspace/wcd-rc7-city-fix3/src/game/status.ts` L86); the party-wide 20% heal on the first other wounded foe is applied at `dungeon.ts` L1322–1336. The code is not edited; Bug Triage will fix it. | p1 L42, stats p2 L45 |
| Steelwing Moth | 90 | 40 | 30 | 10 | 20 | 10 | 50 | 80 | 7 | Wing Shard (p1 L8) | p2 L48–51 |
| Bolt Gremlin | 60 | 20 | 15 | 5 | 10 | 10 | 60 | 75 | 8 | Disarm / Steal (p1 L9) | p2 L54–57 |
| Overseer Drone | 100 | 50 | 20 | 20 | 40 | 30 | 30 | 90 | 4 | Detect & Buff (p1 L10) | p2 L60–63 |

**E.1.2 Memory Palace (p2–3)**

| Enemy | HP | DE | ATK | DEF | INT | RES | SPD | HIT | MOV | Special (Specials p1–2) | Source |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Fragment Warden | 120 | 70 | 25 | 25 | 15 | 15 | 20 | 85 | 4 | Damage Reflect (p1 L11) | p2 L71–74 |
| Faded Figure | 100 | 40 | 10 | 10 | 30 | 20 | 25 | 75 | 5 | Blur (p1 L13); Buff Erase (p1 L14) | p2 L77–80 |
| Timekeeper Apparition | 200 | 60 | 15 | 20 | 50 | 40 | 15 | 70 | 3 | Nullify First Attack (p1 L15) | p2 L83–86 |
| Echo Lurker | 80 | 30 | 20 | 10 | 25 | 10 | 35 | 85 | 6 | Mimic Attack (p1 L17) | p3 L88–91 |
| Memory Phantasm | 150 | 50 | 25 | 15 | 40 | 30 | 20 | 80 | 4 | Overwhelm (p1 L18) | p3 L94–97 |
| Paper Sentinel | 50 | 20 | 10 | 5 | 20 | 15 | 30 | 70 | 4 | Paper-Cut (p1 L19) | p3 L100–103 |
| Shattered Ideal | 250 | 80 | 30 | 50 | 10 | 20 | 10 | 85 | 2 | Stat Share / Gain (p1 L20) | p3 L107–110 |
| Memory Keeper | 120 | 60 | 20 | 20 | 50 | 40 | 15 | 80 | 3 | Summon Lost Memories (p1 L21) | p3 L113–116 |
| Repressed Guardian | 200 | 100 | 40 | 30 | 15 | 25 | 20 | 75 | 3 | Drag & AoE (p1 L22) | p3 L119–122 |
| Nostalgia Sprite | 50 | 20 | 10 | 5 | 50 | 30 | 50 | 90 | 8 | none listed | p3 L125–128 |

**E.1.3 Subconscious Labyrinth (p4–5)**

| Enemy | HP | DE | ATK | DEF | INT | RES | SPD | HIT | MOV | Special (Specials p1–2) | Source |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Maze Walker | 140 | 50 | 20 | 20 | 25 | 20 | 30 | 80 | 5 | Barrier Trap (p1 L23) | p4 L134–138 |
| Thought Devourer | 100 | 70 | 15 | 10 | 40 | 30 | 20 | 75 | 4 | INT Drain (p1 L24) | p4 L142–145 |
| Fragmented Mind | 180 | 60 | 25 | 25 | 30 | 15 | 15 | 70 | 4 | Damage Reflect (p1 L11) | p4 L148–151 |
| Memory Spider | 80 | 40 | 15 | 10 | 20 | 15 | 40 | 85 | 6 | Web Immobilize (p1 L26) | p4 L154–157 |
| Lost Shadow | 120 | 30 | 30 | 10 | 20 | 15 | 25 | 80 | 5 | HP Absorb (p1 L27) | p4 L160–163 |
| Ego shield | 200 | 80 | 35 | 40 | 10 | 20 | 10 | 85 | 3 | Half-HP Invulnerability (p1 L28) | p4 L166–169 |
| Dream Weaver | 90 | 50 | 20 | 10 | 40 | 30 | 20 | 85 | 4 | Restore / Revive (p1 L29) | p4 L172, stats p5 L176 |
| Mind Maw | 250 | 70 | 40 | 30 | 20 | 20 | 15 | 75 | 2 | Mental Grip (p1 L30) | p5 L179–183 |
| Flicker Phantom | 100 | 30 | 10 | 10 | 50 | 40 | 50 | 90 | 6 | Speed / Accuracy Debuff (p1 L31) | p5 L186–189 |
| Subconscious soldier | 300 | 100 | 50 | 50 | 15 | 25 | 10 | 80 | 2 | Damage Reflect (p1 L11); Protect & Reflect (p1 L32) | p5 L192–195 |

**E.1.4 "Night Realm" (p5–7)**

| Enemy | HP | DE | ATK | DEF | INT | RES | SPD | HIT | MOV | Special (Specials p1–2) | Source |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Shadow Beast | 180 | 60 | 40 | 30 | 15 | 20 | 35 | 85 | 6 | Dark Power Gain (p1 L34) | p5 L204–207 |
| Hollow Specter | 100 | 40 | 20 | 10 | 30 | 30 | 25 | 80 | 5 | Life Drain + Curse (p1 L36) | p5 L211–214 |
| Nightmare Rider | 250 | 80 | 50 | 40 | 20 | 25 | 30 | 85 | 7 | Charge (p1 L37) | p6 L216–219 |
| Wailing Widow | 120 | 40 | 15 | 10 | 50 | 40 | 15 | 85 | 4 | Scream Stun (p1 L38) | p6 L222–225 |
| Void Serpent | 200 | 70 | 35 | 30 | 20 | 30 | 40 | 90 | 5 | Double Attack + Poison (p1 L39) | p6 L228–231 |
| Umbra Knight | 300 | 100 | 60 | 50 | 10 | 30 | 15 | 80 | 3 | Magic Resistance Gain (p1 L41) | p6 L235–238 |
| Creeping Fear | 150 | 50 | 20 | 20 | 40 | 40 | 20 | 85 | 4 | Fear Debuff (p1 L42) | p6 L241–244 |
| Twilight Stalker | 120 | 30 | 30 | 10 | 30 | 20 | 50 | 85 | 6 | Ambush Critical (p1 L43) | p6 L247–250 |
| Rift Lurker | 110 | 50 | 25 | 15 | 35 | 30 | 25 | 80 | 5 | Summon Voidlings (p1 L44) | p6 L253–256 |
| Abyss Titan | 500 | 120 | 70 | 60 | 25 | 40 | 10 | 75 | 2 | Tremor AoE (p2 L45) | p6 L259, stats p7 L262 |

### E.2 Bosses (Story Bosses)

| Boss | Sheet section | HP | DE | ATK | DEF | INT | RES | SPD | HIT | MOV | Stats at |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Mirror Self (The Peanut Gallery) | Dream Factory | 450 | 90 | 35 | 30 | 40 | 35 | 25 | 50 | 4 | p1 L8 |
| “Real Alex” (The Dominant Self) | Dream Factory | 900 | 220 | 85 | 60 | 55 | 45 | 30 | 60 | 4 | p1 L17 |
| Conscious Core (Sphere of Regrets) | Memory Palace | 6,500 | 6,600 | 80 | 100 | 220 | 110 | 15 | 80 | 1 | p1 L31 |
| The Puppetmaster | Memory Palace | 1,600 | 880 | 110 | 80 | 190 | 70 | 135 | 188 | 5 | p1 L44 |
| Lily’s Light Form | Memory Palace | 800 | 800 | 40 | 50 | 70 | 180 | 130 | 90 | 4 | p2 L53 |
| What-If CEO | Subconscious Labyrinth | 3,800 | 420 | 90 | 95 | 185 | 70 | 60 | 190 | 3 | p2 L67 |
| What-If Musician | Subconscious Labyrinth | 3,500 | 1,380 | 100 | 60 | 75 | 165 | 145 | 188 | 5 | p2 L68 |
| What-If Love-Consumed | Subconscious Labyrinth | 3,200 | 350 | 70 | 155 | 60 | 80 | 225 | 85 | 3 | p2 L70 |
| Black-Eye Alex | Subconscious Labyrinth | 7,800 | 2,700 | 230 | 90 | 100 | 95 | 140 | 292 | 5 | p2 L81 |
| Subconscious Core (Living Maze) | Subconscious Labyrinth | 5,500 | 7,950 | 180 | 150 | 360 | 230 | 25 | 85 | 0 | p3 L90 |
| Nightmare Riley (Camera Horror) | Nightmare Realm | 7,800 | 4,480 | 460 | 90 | 130 | 110 | 255 | 292 | 6 | p3 L103 |
| Nightmare Anya (Chained Muse) | Nightmare Realm | 7,600 | 7,460 | 340 | 85 | 460 | 340 | 145 | 388 | 5 | p3 L112 |
| Nightmare Amber (Gilded Ambition) | Nightmare Realm | 8,400 | 4,520 | 480 | 160 | 600 | 130 | 135 | 188 | 4 | p3 L121 |
| Nightmare Lily (Porcelain Dependence) | Nightmare Realm | 7,900 | 5,470 | 130 | 120 | 150 | 640 | 440 | 385 | 4 | p3 L130 |
| Nightmare Jess (Overtrained Monster) | Nightmare Realm | 13,200 | 4,500 | 610 | 130 | 80 | 110 | 770 | 194 | 7 | p4 L139 |
| Nightmare Sarah (Corrupted Justice) | Nightmare Realm | 13,600 | 4,550 | 570 | 770 | 150 | 350 | 140 | 190 | 4 | p4 L149 |
| Nightmare Olivia (Fallen Queen) | Nightmare Realm | 6,300 | 10,510 | 160 | 140 | 760 | 760 | 145 | 290 | 4 | p4 L159 |
| Death – Phase 1 (The Reaper) | Final boss: Death | 18,500 | 11,400 | 1,320 | 820 | 580 | 560 | 535 | 592 | 4 | p4 L173 |
| Death – Phase 2 (The Ferryman) | Final boss: Death | 22,000 | 21,900 | 1,380 | 1,260 | 620 | 600 | 640 | 890 | 5 | p5 L182 |
| Death – Phase 3 (The Judge) | Final boss: Death | 25,000 | 22,400 | 2,350 | 1,280 | 2,260 | 1,240 | 730 | 1,088 | 3 | p5 L192 |
| Death – Final Form (Cosmic Inevitable) | Final boss: Death | 50,000 | 50,000 | 5,000 | 5,000 | 5,000 | 5,000 | 5,000 | 5,000 | 5 | p5 L202 |

Behavior notes that matter for the combat model, all from the boss sheet:
- **Mirror Self:** switches between selves; Confusion, Buff Erase and lower accuracy; the remaining mirrors grow stronger as one breaks; reflects some physical damage (p1 L9–11).
- **Real Alex:** phase 1 taunts with Fear and INT Drain; phase 2 summons mirror clones and uses melee; phase 3 merges with the mirrors for area attacks. Defeating him shatters the mirror chamber (p1 L18–22).
- **Conscious Core:** lowers all stats, summons memory fragments, can rewrite terrain, ignores statuses until its shell breaks, and must be beaten by accepting past failures rather than pure damage (p1 L32–34).
- **Puppetmaster:** Immobilize strings, Fear and Buff Erase, restricted movement zones; weak to persistent light and willpower attacks (p1 L45–48).
- **Lily's Light Form:** an ally who shields Alex, weakens the Puppetmaster, cleanses Fear and must be protected (p2 L54–55).
- **What-If trio:** attack as a group; defeating one weakens the others; weak to acceptance-based mechanics (p2 L72–74).
- **Black-Eye Alex:** extremely weak to light and flashlight abilities; Fear; "direct confrontation is required" (p2 L82–84).
- **Subconscious Core:** rearranges the arena, forces bad positions, can seal healing or item use (p3 L91–93).
- **Nightmares:** Riley (Confusion, Fear; break the camera, p3 L105–106); Anya (Stun, Speed Down; cut the right chains, p3 L114–115); Amber (golems, buffs that turn to curses; break the golden heart, p3 L123–124); Lily (Immobilize, clones of the player, Fear; break the strings, p3 L132–133); Jess (gains attack over time; weak to making her overextend, p4 L141–143); Sarah (Defense Down, Fear; must be met with honesty, p4 L151–153); Olivia (Curse, Fear, Buff Erase; break the scepter and crown, p4 L161–163).
- **Death:** the Reaper is weakened by lighting braziers (p4 L175–176); the Ferryman takes a "toll" and is weakened by breaking the barge chains (p5 L184–186); the Judge must be beaten by rejecting false accusations (p5 L194–196); the final form needs Alexa's sacrifice (p5 L204–206).

### E.3 Beat-to-boss map (draft by the GDD author; to confirm with the user)

| Boss | Beat(s) | Basis |
|---|---|---|
| Mirror Self | 42 | "The many versions of Alex" |
| Real Alex | 43 | "Fight with the 'Real Alex'" |
| Puppetmaster | 73–76 | Named in the headings |
| Lily's Light Form | 75 | "Lily's appearance" |
| Conscious Core | 105–106 | "The conscious core", "Room of Regrets" |
| What-If trio | 107–110 | CEO 107, Musician 108, Love 109, collapse 110 |
| Black-Eye Alex | 116–118, probably | Beats say "Other Alex"; beat 73 also uses "Other Alex" for the Puppetmaster's dark version of Alex |
| Subconscious Core | unclear, perhaps 110 | No beat names it; the sheet says defeating it collapses the labyrinth layer (p3 L92–93) |
| Nightmares | 180 Riley, 181 Anya, 182–183 Amber, 184 Lily (new scene, user decision, reported via Game Master, Oct 11-12, 2026; canon 183b), 185–186 Jess, 187–188 Sarah, 189–190 Olivia (canon and beats file: Jess 184–185, Sarah 186–187, Olivia 188–189) | Nightmare Lily (`nightmare_lily`) now has a scene. Stats from the boss sheet (p3 L130): HP 7,900, DE 5,470, ATK 130, DEF 120, INT 150, RES 640, SPD 440, HIT 385, MOV 4. Break object: the dependency strings (Canon §2 L36) |
| Death: Reaper | 230–236 (canon 230–236 since Oct 18; was 228–234) | Graveyard, spectral wolves, braziers |
| Death: Ferryman | 237–242 (canon 237–242 since Oct 18; was 235–240) | "Confronting Death as ferryman" (238; beats file 237) |
| Death: Judge | 244–247 (canon 244–247 since Oct 18; was 242–245) | Courtroom and scales |
| Death: final form | 248–255 (canon 248–255 since Oct 18; was 246–253) | Cosmic void; Alexa's sacrifice 253–255 |

### E.4 Statuses, specials and the systems they imply

- **Statuses:** the 24 on Specials p2 (L47–77) match the Bible's 24 (Bible L194–195) one to one. Some use another name: Confusion is also "Overwhelm", Blur is Accuracy Down, Immobilize is "Webbed", Overclock is Speed Up, Heal is HoT, and "Attack Power Up (Dark)" and "SPD Gain (Dark)" are the Bible's dark buffs. The icons match Bible L197. No status has a number.
- **Specials:** 37 entries (Specials p1–2 L1–45), each naming an enemy that exists in the book. Some effects fall outside the 24 statuses: Smog, Electrify, Nullify First Attack, Mimic, HP Absorb and Life Drain, Charge, Ambush Critical, Mental Grip and Drag, Barrier Trap, and Tremor.
- **Systems the sheets imply but no source defines:**
  - Movement and positions: MOV on every block; Drag, Web, Barrier, Area Fire, Tremor, Mental Grip, ranged attacks, arena-rearranging bosses.
  - Multiple targets and allies: "multiple players" (Overwhelm), detecting hidden players (Overseer Drone), Lily's Light Form as an ally, group bosses, summons.
  - Elements: magic, fire, cold, dark and light.
  - Weapons (Disarm), items (Item Steal) and critical hits (Ambush Critical).
- **Small mismatches inside the specials sheet:** Ally Buff lists Shattered Ideal, but that enemy's own special buffs itself (Specials p2 L66 against p1 L20). The Nostalgia Sprite is a status source but has no special, and the Gearling has neither.

### E.5 Scale: the sheets against the build

All figures are ratios of existing numbers or worked examples, not new design values.

| Comparison | HP | ATK | DEF | INT | RES | SPD | HIT |
|---|---|---|---|---|---|---|---|
| Sheet Mirror Self ÷ build Mirror Self | 8.65 | 3.50 | 7.50 | 4.44 | 7.00 | 4.17 | 5.00 |
| Steelwing Moth ÷ build Glitch Moth | 3.21 | 4.29 | 5.00 | 4.00 | 5.00 | 12.50 | 11.43 |
| Gearling ÷ build Glitch Moth | 3.57 | 2.86 | 5.00 | 3.00 | 5.00 | 6.25 | 10.71 |

- The ratios differ by stat, so no single constant turns the sheets into the build. For example, dividing the sheet Mirror by its HP ratio of 8.65 gives ATK 4.0 and SPD 2.9, not the build's 10 and 6.
- Against Alex's starting HP of 40 (logic.ts L57), the sheet Mirror has 11.25 times as much HP (the build Mirror has 1.3 times).
- Worked examples with today's player and formulas: the sheet Mirror (HIT 50) hits Alex (SPD 6) 89% of the time, while Alex (HIT 10) hits it (SPD 25) 28.6% of the time. The sheet Mirror's ATK 35 against Alex's DEF 3 deals about 34–36 per hit, so Alex falls in two hits. Alex's ATK 7 against its DEF 30 deals 1–3 per hit against 450 HP (logic.ts L227–231).
- Real Alex has twice the sheet Mirror's HP; the Conscious Core has 7.2 times Real Alex's; the final form has about 111 times the sheet Mirror's.
- The hit formula only depends on the ratio of HIT to SPD, so it survives any uniform rescale. The damage formula is linear apart from rounding, the minimum of 1 and the random 0–2. The build's flat values (heal 16, heat costs 4 and 6, base HP 26) do not scale on their own. That damage formula (ATK − 0.45×DEF + 0–2) is now the GDD rule (User decision, Nov 15 2026 12:38 PM CT (via Game Master); section 9.1; supersedes Canon L109–111). The worked numbers in this appendix use the then-current build stats and are not recomputed.

**Decision, Oct 11, 2026 (reported via Game Master, not typed by the user directly): the story sheets' stat scale is canon (for example Mirror Self HP 450), and the current build gets scaled up to it.** This closes the choice below in favour of option (a). The build has not been rescaled yet, and Mechanic Researcher is simulating the numbers. Mirror difficulty and the retry rule remain open (open question 5). **Superseded for the GDD's stat and combat tables (User decision, Nov 22 2026 9:03 AM CT (direct); user's words: "Chose live"):** those tables use the live build's scale (section 9.1, "Live-scale status"); the sheet scale stays the story reference.

**Options that were weighed (now settled as (a), then superseded for the GDD's stat and combat tables by the User decision, Nov 22 2026 9:03 AM CT (direct); see the supersession note above):**
- **(a)** Rescale Alex, his actions and the formulas up to the sheet numbers. The Bible's multipliers (Bible L182–191) then apply to the sheet values directly.
- **(b)** Divide the sheets by a constant for play. The multipliers still work, because multiplying and dividing commute, but small values lose precision; for example Paper Sentinel's DEF 5 becomes 0.58 at the Mirror's HP ratio.
- **(c)** Treat the sheets as relative values (which enemy is tougher or faster) and set play numbers separately.

### E.6 Conflicts inside the user's sources (Appendix K)

- ~~No Nightmare Lily beat.~~ **Resolved (user decision, reported via Game Master, Oct 11-12, 2026):** new scene 184, "String arena — Lily's nightmare boss form", after Amber's nightmare (183). The Bible (L170, L203) and the boss sheet (p3 L126–133) include her; the beats file (180–189 there) covered only the other six.
- **Conscious Core's realm.** The boss sheet lists it under the Memory Palace (Bosses p1 L27). The Bible (L202) and beats 105–106 (Act IV) put it in the Labyrinth.
- **Realm names.** "Night Realm" (Enemy Book p5 L201) against "Nightmare Realm" (Bosses p3 L97; Bible L170). "Subconscious Labyrinth" (both sheets; Bible L177) against "Conscious Labyrinth" (Bible L83, L169; beats Act IV heading and beat 103).
- **Alexa before her introduction.** Alexa mocks Alex in the basement at beat 24, before beat 38 introduces her and before beat 46 makes her a stone.
- **Black-Eye Alex is never named in the beats.** Beats 73 and 116–118 say "Other Alex".
- **Anchors with no beat:** the laundromat (#4) and the Edgewater mansion (#29).
- **Death's final form** has the same 5,000 value for every stat but HP, DE and MOV (Bosses p5 L202–203), which looks like a placeholder (Bug Triage).
- **Summons with no stat block**, and two regular enemies with near-identical Appearance text: Shattered Ideal (Enemy Book p3 L109) and Ego shield (p4 L167).

## Appendix F. Unity build, engine and platform status (batch 2)

Everything here is as stated by the cited file. Nothing was run. The Unity player, the three.js zip and the Drive assets are not on this box.

### F.1 What the sources say about the engine and platform

| Source | Statement | Cite |
|---|---|---|
| Bible | Platform target: PC primary, PS5, mobile with simplified controls. No engine named. | Bible L8 |
| Current build (earlier zip) | A web app with a touch joystick and browser saves. | Appendix A.2; store.ts L285 |
| Blender chat | The game is "playable as an Act I slice", rigged GLBs play in "the three.js player and NPCs", and every fix zip is checked with `npm run build`. | Blender chat L15, L44, L581, L696, L728 |
| Unity chat | The Drive file `D3D12.zip` is "an early player build of this same game": Unity 6000.3.6f1, product `WindyCity` 0.1.0, project `WindyCityDreamsProj-main`, built 29 Jan 2026 or later. | Unity chat L35 |
| Build-transfer checklist | Target is a new Unity 6 project. "Do not open this player as the project." Remove mobile on-screen controls "in the PC-first build". | Checklist L3–5, L70, L95 |
| World-design chat | The tool table lists "Engine: Unity, since the waking-world build is Unity". | World-design chat L435 |
| Project summary | Chat titles "Build Windy City Dreams Game in Blender" and "wcd unity" suggest both. Chats were not read there. | Project summary L1–60 |

**Did the engine move from React/three.js to Unity?** The files do not show a decision. No message has the user choosing an engine. Two tracks exist at the same time: (1) the Unity track, an early Unity 6 Windows build from Jan 2026 that the checklist treats as the base for a new Unity 6 project, and (2) the three.js track, where the Blender chat keeps adding systems (city, halls, jobs, bosses) in the web game. The Bible's "PC first" fits Unity or a browser build on PC. It does not mention a web target. This is open question 1.

### F.2 The Unity build (reported)

- **What it is.** A compiled Windows development player of about 1.87 GB uncompressed in 375 files, 704 MB zipped, with `WindyCity.exe`, a Mono runtime and a debug `boot.config` that has a baked LAN address (Unity chat L7, L15). Product name `WindyCity`, company `DefaultCompany`. It is a player, not a project. The only story hook is a placeholder `SetCharlieQuestComplete` (Unity chat L37).
- **Scenes.** `Main`, `Loading`, `RealWorld`, `DreamWorld`, `DreamWorld(Main)`, `CombatArea` (Unity chat L37; checklist L22).
- **What it has that matches the design.** Waking and dream scene split with a loading scene, a Crossroads respawn call, isometric move and camera, day and night clock, job board, L-station fast-travel hook, a `TurnManager`-based combat scene, status-effect runner, a skill-tree UI, an inventory shell, and a dialogue-then-battle hook (checklist L20–41).
- **What it lacks.** Alex, Alexa and the seven women, routes, affinity, ten endings (now 25, section 7.1), Dreamstones, Dream Energy and weaving, the five realms by name, Nightmare Lily scene 184 (canon 183b), Black-Eye Alex, Death's forms, break objects, Chicago streets and pins, outfits, voice, music and the journal (checklist L81–91).
- **What the checklist says to remove.** Debug and "DoNotShip" folders, a second combat stack (`FightingScript` and others), `PersonaAttacker`, random platform and map generators as the dream layout, the Fantastic City Generator as the shipping city, traffic, mobile controls, demo scenes, store packs without a license, `abci.dll`, D3D12 SDK layers, the PIX runtime, dev `boot.config`, and the names `DefaultCompany` and `WindyCity` (checklist L62–79).
- **What the checklist says to rework.** The combat formula to Canon (hit = HIT / (HIT + SPD), clamped 5–95; SPD is evasion), the fight endings (Break, Reject, Defeat, Exit; no flee), break objects (not in the build), skill nodes to the seven stats, split waking and dream inventories with Dreamstones, jobs to the waking schedule, a waking-day lock after a dream defeat, fast travel limited to L stations and river bridges, and the dialogue bridge (the 291 beats are not in the zip) (checklist L43–60).
- **Recovery order.** New Unity 6 project, decompile `Assembly-CSharp.dll` with the PDB as reference only, delete everything on the Remove list, wire one door (waking job day, sleep, Crossroads, one fight, defeat back to Crossroads), then add one realm from the map file (checklist L93–99).

### F.3 Recovered scripts (`from_build_scripts.zip`, reported and partly read)

- 119 files: a README, 13 under `edited/` and about 105 under `extracted/`, decompiled from `Assembly-CSharp.dll` (zip listing). The README says use `edited/` over `extracted/` and that these are decompiled scripts, not the original project (README L1–3).
- The Unity chat says about 80 of the 99 extracted scripts can go into a Unity 6 project as shells, and the rest will not compile or fight the canon (Unity chat L127). The user later asked to keep `WarpTrigger.cs`, `MapRandomizerManager` and `PlatformRandomizer` for a Disgaea-style item-world dive of up to 10 floors, and to rework `SkillTreeUI.cs` to call a new `SkillTreeCombatBridge` (Unity chat L195, L207).
- `edited/DreamCombatRules.cs` (read) encodes: hit chance clamped 5–95 percent, Reject = Willpower + 10 against enemy INT (WIL → RES under the 10:31 AM CT merge, named Willpower at 11:00 AM CT), failed Reject costs 15 HP, clean hit after Reject ×1.25 (Reject numbers: superseded by R3, User decision, Oct 25 2026 11:01 AM CT (via Game Master): Willpower / (Willpower + INT) per try, clamp 5–95% (Game Master ruling (mirrors fear)), fail costs 15 HP; ~~R1~~ / ~~R2~~ struck; `/workspace/research/other-game/mechanics-review/sim/grid_reject_1025.md` L16–18; section 9.3), variance 0.95–1.05, DE regen 4 on Alex's turn, weave path 12, time slow 18, synthesis 15, powers 1.0, 1.3 and 1.6. These match Canon §§1–5. Not compiled or tested here.
- The README says `GameRefrenceManager` pays a Dreamstone on a dream win and sets "shaken" on defeat with affinity unchanged (README table). That matches Canon §2 and conflicts with the 50 percent item loss the user asked for in the Blender chat.
- The Unity edits predate the batch-2 canon sections. They were not checked against Canon §§10–12 (grid, action log, wheel).

### F.4 The three.js build as the Blender chat describes it (reported; zip not on this box)

- Act I slice on one Bronzeville block, then a nine-district L map with 180 neighborhoods, rank scenes, jobs, a bus ($5) and taxi ($30 and up), grid dungeon halls with floor bosses, Soul Gate, dream coins, an enemy book and story bosses (Blender chat L15, L181–224, L359, L430).
- Characters: eight humans rigged through Meshy with idle, walk, talk, wave and agree clips; gesture sets of about 15 poses per woman; weapon swings for Alex (Blender chat L55–59, L405–407). Appendix H has the details.
- Verification the chat reports: `npm run build` succeeded after each of four fix zips (109, 34, 46 and 14 files), no 404s, and `node --test scripts/nightmare-alex.test.mjs` passed 3 tests (Blender chat L581, L696, L728, L734). Migration was skipped because `DATABASE_URL` was not set.
- This is later than the Act I zip the GDD's Appendices A and C audit. Their file and line cites still point at the older zip.

### F.5 Blocked, unreviewed or unverified

- `D3D12.zip` (704 MB, Drive) is unreviewed on this box. Any Unity fact above is the chat's statement.
- No Unity editor or Unity 6 project exists on this box. Nothing was compiled.
- The Meshy account has 4 credits (Blender chat L123). Each textured 100k hero with rig and clips costs about 41, so five heroes need about 205.
- The elevated L deck, river surface, four movable bridges and landmark silhouettes are not in any asset pack and are not built (asset assignment L44–46; Blender chat L541).
- Store packs inside the Unity build are unlicensed for this project unless the user confirms otherwise (checklist L72).

## Appendix G. Waking-world map and asset assignment (batch 2)

### G.1 Map hierarchy (`WCD_Map_Hierarchy.md`, dated 2026-10-04)

- The file is present now. Compared with the Bible's appendix at Bible L263–750 it differs only in the two title lines, so the Bible already carried this content.
- **Scale.** 22.5 km² compressed Chicago: nine sides of 2.5 km² each (about 1580 × 1580 m). City box X and Z from −2250 to +2250 m with the origin at the Loop river bend. Metres, Y-up (Map L5, L30).
- **Zoom ladder.** Five levels: city, district, neighborhood (350–500 m), street or block, building interior. Nothing exists only on the minimap. Fast-travel nodes sit on L stations and river bridges only (Map L10–27).
- **Axes.** Chicago River with four movable bridges (State, Clark, Wells, Lake Shore) that lock during story chases; the elevated L (Red north–south, Blue west, Pink southwest); the lakefront (Map L52–58).
- **Nine sides.** Far North, North, Northwest, West, Southwest, South, Far Southeast, Central/Loop, Near West/Utility. Anchors: Anya and Olivia's father's mansion in Far North; Riley in North; Lily in Northwest; Amber in West; no resident in Southwest; Alex's parents' house and new house in South; Olivia's smaller home in Far Southeast; Sarah in Central; Jess, hospital and investor dinners in Near West (Map L62–76).
- **Neighborhoods.** 20 per side, 5 unique and 15 supporting, so 180 in all (Map L78–222).
- **Street classes.** Arterial 18 m, collector 11 m, local 8 m, alley 5 m, sidewalks 2.5 m (1.8 m on locals). An alley never joins an arterial. Lake Shore Drive is ramps only (Map L33–46, L258–345).
- **Height caps.** 180 m Loop, Streeterville and Gold Coast; 90 m River North and Near North; 28 m North and West hubs with one 45 m accent; 60 m Far North lakefront; 12–16 m Northwest, Southwest and South supporting blocks; 10–14 m Far South; 18 m warehouses and 40 m hospital towers in Near West (Map L41–50).
- **Story pins.** 25 enterable shells, including the parents' house, abandoned theater, Lily's apartment and laundromat, Anya's apartment and the Rusty Note, Riley's apartment and gym, Amber's loft, Jess's facility and the Olympic stadium, Sarah's apartment and offices, Olivia's mansion and walk-up, the hospital, the new house, Wrigley, City Hall, the water tower, the helicopter pad, the police station, the Fulton restaurant, the Lincoln Park clearing, and the arcade, bowling alley and diner (Map L224–256). Dream gates are not map buildings. They open from sleep at the parents' basement and later the hospital (Map L254). This closes the old Bible gap that the laundromat and Edgewater mansion had no map pin (Canon §3 already makes them optional scenes 8b and 10b).
- **Build order the file sets.** City extents and nine sides, then unique neighborhood polygons and story shells, then modular street kits, then interior greyboxes for enterable pins only (Map L488).

- **Home L stations (User decision, Nov 7 2026 (via Assets Dev)):** Alex can use either nearby L station from his parents' house on Indiana off 35th, the Green Line 35th-Bronzeville-IIT station or the Red Line Sox-35th station. Assets Dev is building both. The house location itself was already in the Bible and the map file (Bible L212, L695; Map L433: "Indiana off 35th"); this section named the house as a story pin but did not name a home station. Canon has no home-station or L-travel line (waking travel in canon is the bus fare, §6 L211). **Open (inline; not added to the top-7 open-questions list):** how he chooses between the two stations — player choice, or by route or destination — is not decided.

### G.2 Asset assignment (`WCD_WakingWorld_Asset_Assignment.md`, dated 2026-10-09)

- **Packs.** Seven CC0 kits unzipped into `Art/FreeKits/`: Kenney City Kit Roads, Commercial, Suburban, Industrial, Kenney Modular Buildings, Kenney Train Kit, and Quaternius Downtown City MegaKit (Standard). Fill kits: Kenney Furniture, Nature and Food, Quaternius Stylized Nature MegaKit (Standard), Quaternius Modular Street and Quaternius LowPoly Cars (no cop SUV). FBX only (asset assignment L13–50). The 244 MB city pack is a Drive file that is not on this box. The 131 MB fill zip is listed in the manifest and was not unpacked.
- **Rule.** Unique shells carry identity; everything else is an instanced kit; never merge kits into one city mesh; the hierarchy wins on any street-name disagreement (asset assignment L1–9).
- **Scale law.** Quaternius pieces are metric and stay at scale 1. Kenney pieces are scaled once against an 18 m arterial, then frozen. Height caps are district law (asset assignment L52–82).
- **Naming and output.** Instances are named `env_*` (for example `env_facade_brick_10m`, `env_el_straight`). Each side writes `assets/chicago/<side>/block.json` and `result.json` with name, position, rotation and scale (asset assignment L84–121, L407–420).
- **Still custom after both packs.** The elevated L deck, columns and station platform (8 m wide, 6 m clearance, with Kenney rails on top); the river surface and four split-leaf bridges; landmark silhouettes (Willis, Water Tower, Wrigley gate, Navy Pier wheel, Chinatown gate, Pullman clock row, Victory Monument, Logan monument, Olympic bowl) (asset assignment L44–46).
- **Per side.** Each side has a table of places, designs and exact kit pieces (asset assignment L196–356). Each unique neighborhood gets one hero shell plus two accent faces; the 15 supporting neighborhoods use the modular kit only.
- **Story pin interiors.** 27 enterable pins are greyboxed from the furniture and food kits (asset assignment L357–392).
- **Do-not list.** No downloading other packs, no Kenney skyscrapers in a 16 m neighborhood, no freight cars as L trains, no station interiors, no alley-to-arterial joins, no storefronts on Lake Shore Drive, no unique meshes for supporting neighborhoods, no treating the 606 or park drives as through roads, no bridge mesh that is not split, no Quaternius Source or Pro zips, no cars on locals or alleys (asset assignment L393–406).

### G.3 What the Blender chat says was built (reported)

- At first none of the 180 neighborhoods used an asset pack: every lot was one two-flat, plus a lamp (Blender chat L484–486).
- After the pack was added: 45 neighborhoods got a one-off building, then 150 neighborhoods got a kit building beside the pin, and 177 of 180 pins sat next to a building (the other three are `central-8`, `central-9` and `central-10` at the open Loop crossing) (Blender chat L503–569). The L, river bridges and custom landmarks were "not built" (Blender chat L541).
- Nature, furniture and food kits were placed on the streets after the user asked why they were unused (Blender chat L544–553).
- The chat's 45 / 35 / 100 split of "its own place / landmark / that side's street" is a written-lines split, not the map file's 5 unique and 15 supporting per side. The counts happen to agree (9 × 5 = 45 unique).

### G.4 Contradictions inside the map and asset files

- The map file lists "dream gate" in the zoom 0 icon set (Map L23) and then says the dream mark is withheld from the city map and appears only on the pause journal (Map L486).
- The asset assignment adds a Brown Line embankment at North Center (asset assignment L168, L190). The map file names only Red, Blue and Pink (Map L56–58).
- **Home L stations vs named L lines (User decision, Nov 7 2026 (via Assets Dev)):** the same Red / Blue / Pink list (Bible L318; Map L56–58; asset assignment L175, L185–189, L412) does not include the Green Line, so 35th-Bronzeville-IIT sits outside the named network. The South Side sheet also lists no L stops (Bible L423–427; Map L161–165). A separate Pink Line "station at 35th" is already on the southwest canal (asset assignment L283); that is not Sox-35th or 35th-Bronzeville-IIT.
- The map's Bible-era note "build one neighborhood slice, not the whole city" (Bible L252) differs from the Blender chat's all-180-neighborhoods approach.
- The Blender chat counts 22 and then a larger set of mapped waking scenes against the 291 beats and says "~48 major scenes" for outfits (Outfit chat L874). These counts are not the 291 numbered beats.

## Appendix H. Outfit and character art pipeline (batch 2)

### H.1 Character source files

- `Windy city dreams character descriptions.pdf` (4 pages) gives height, weight, build, hair, eyes, skin, accessories and everyday clothes for Alex and the seven women. It is adult-oriented and is not reproduced here. Heights: Alex 6'0", Riley 5'2", Amber 5'4", Lily 5'0", Anya 5'6", Jess 5'8", Sarah 5'10", Olivia 6'0" (PDF text). Alex is 260 lb with a soft build, glasses, hazel eyes and messy dark hair. The current build's 1.78 m Alex against the 6'0" sheet is still unresolved (Appendix A.2).
- Image files in the project (not reviewed): a `character` image for each woman (Olivia as png, the rest webp), an `outfits` sheet for Alex and each woman, `beginning alex.png` and `late game alex.png`.

### H.2 Outfit work in the Outfits chat

- The chat reads the story and says outfit description is sparse: about 9 or 10 of "~48" scenes have any meaningful outfit detail, and the rest lack it (Outfit chat L869–875). Only a few outfits are stated, such as Alex's ill-fitting blazer, a hoodie and sneakers, and the eco-friendly suit gifted before the Olympics, which is the standout outfit (Outfit chat summaries).
- At the user's request, the chat produced scene-by-scene outfit proposals for the lacking scenes: a first guide, then "highly detailed" first-half and second-half versions (Outfit chat L792, L934, L1067, L1149). These are proposals, not canon. The text lives only in the chat, not in a project file.
- The Bible's rule is that outfit changes are context-driven: weather, job, date, and the eco suit after it is gifted (Bible L258).

### H.3 Build chat: rigging, animation and outfit swaps (reported)

- Eight humans were rigged through Meshy (Alex and seven women, not Alexa or the mirror) with idle, walk, talk, wave and agree clips, and checked for elbow, shoulder, knee and crotch weights (Blender chat L41–59).
- Each of the seven women got one extra full-body alternate mesh, described as "not a closet" (Blender chat L57–59). Alex got an `alex_late.glb` that flips after a nightmare beat, and `*_alt.glb` files were kept (Blender chat L706–724).
- A 100k-triangle rebuild through Imagine, Meshy and Blender: Alex (102,575 triangles), Riley (103,991) and Lily (103,619) are done; Amber, Anya, Jess, Sarah and Olivia are not, because the Meshy account has 4 credits and each needs about 41 (Blender chat L62–123).
- About 15 social gestures per woman (wave, walk, hands at sides, hands on hips, nod, cross arms, shrug and others) and weapon swings for Alex were added (Blender chat L405–407).

### H.4 World-design chat: wardrobe pipeline (proposal by Grok, reported)

- Blender 5.2.2 LTS, with 4.5 LTS as fallback. Use the Cloth modifier, not the experimental node. Do not run cloth at runtime (World-design chat L355–452).
- Ten steps: lock the outfit sheet, one body per character (Quaternius Universal Base Characters as the mannequin), block the garment in quads, drape and bake, retopo to about 2k–6k triangles for a hero outfit, one UV set per outfit, skin to the shared armature, LODs and swaps, export FBX or glTF in metres, Y-up, then in-engine swap by showing or hiding meshes (World-design chat L393–414).
- Tools: Blender for everything, Marvelous Designer or CLO only for a tailored hero piece such as Olivia's dress. Start with one outfit (Jess's sport set or Alex's hoodie) and prove it skins and walks in Unity (World-design chat L420–447).
- Loose clothes get a sim; tight clothes (Jess's sports set, fitted blouses, underwear) are shrinkwrapped.

### H.5 Status and tensions

- **Not done:** five of eight 100k heroes, a wardrobe per scene, any outfit built with the cloth pipeline, any outfit swap other than the one alternate mesh per woman.
- **Tension:** the Bible asks for outfits that change with weather, job and date, and the Outfit chat proposes outfits for about 38 scenes, while the build has one alternate mesh per woman (Blender chat L57–59) and the world-design pipeline would build a mesh per outfit.
- **Tension:** 100k-triangle bodies (Blender chat L62–123) against a 2k–6k triangle budget for an outfit (World-design chat L402) and the Bible's PC, PS5 and mobile targets. The budget per character on PS5 and mobile is not set anywhere.
- **Open art decisions with no source answer:** a face and expression plan, hair, and whether the watermarked sheets are replaced (open question 6).

## Appendix I. Build-transfer checklist (`WCD_Build_Transfer_Checklist.md`, 2026-10-05)

Summary of each list, with the file's own line numbers. Boxes in the file are all unchecked.

- **Keep (L20–41):** scene split; Loading as the only waking-to-dream door; waking and dream door handlers; Crossroads respawn on defeat; iso move, camera and obstruction zoom; day and night clock; job board shell; L-station fast travel; district container; combat as its own scene; one `TurnManager` loop; combat HUD shell; status-effect runner shape; skill-tree UI shell; inventory save shell split into waking and dream bags; dialogue-then-battle hook; pause menu; input map split; a build identity note only.
- **Rework before keeping (L43–60):** combat formula and fight endings per Canon; boss break objects; keep one combat stack (prefer `DevWork/Combat System` and the status runner); seven skill stats; inventory with dual-use items and Dreamstones; jobs and clock locks (burnout, shaken flag for one waking day); no affinity drop on defeat; fast travel limited; dream camera for five named realms; keep the randomizers only for a local maze; write the 291 beats; remove `SetCharlieQuestComplete`; cap VFX; restyle menus.
- **Remove (L62–79):** burst debug "DoNotShip"; the second combat stack and `PersonaAttacker`; random map generators as the dream layout; Fantastic City Generator as Chicago; traffic; mobile controls; demo scenes; unlicensed store packs; Alembic and FBX test assemblies; D3D12 SDK layers and PIX; dev `boot.config`; `DefaultCompany` and `WindyCity` names.
- **Missing, do not expect from the build (L81–91):** the cast, routes and endings; Dreamstones, DE and weaving; realms by name; Nightmare Lily, Conscious Core, Black-Eye Alex and Death's forms; break objects; the street hierarchy and pins; outfits and sheets; voice, music and journal.
- **Recovery order (L93–99):** new Unity 6 project; decompile for reference; delete the Remove list; wire one door; then add one realm.

**Status against the user's later choices.** The user asked in the Unity chat to keep `WarpTrigger` and the randomizers as an item-world dive (Unity chat L195), which the checklist (L56) and canon (§8, "no shuffle") do not support, and the recovered scripts now keep them (Unity chat L207). That is open question 3. The checklist itself was written before the user's follow-up (the chat shows the checklist reply first, then the extraction request).

## Appendix J. Comparison with `windy city dreams gdd.pdf`

This 10-page PDF is an earlier GDD by someone else. It reads as an unfinished chat draft: it contains a duplicated "User Interface" section, the placeholder "[Continue from previous section]" (p4) and a closing question to the author, "Would you like to focus on the story and characters next..." (p4). The same text was pasted into the Outfits chat as a user message (Outfit chat L1234, L1314, L1506). It is treated as a source to compare, not as truth. Nothing here is imported as canon.

### J.1 Where it differs from our GDD, the Bible and canon

| Topic | The PDF | Ours (Bible or canon) |
|---|---|---|
| Platform | "[ ., PC, ps5, or mobile]", unfilled (p1) | PC primary, PS5, mobile with simplified controls (Bible L8) |
| Story structure | Three acts: The Mundane, Descent into the Subconscious, Confrontation and Resolution (p6–7) | Ten acts and 291 beats (Bible L80–89; beats) |
| Act 1 opening | "Meeting Riley on a dating app" and "job loss or rejection" push Alex into the dream (p7) | Alex tries Flirt Frenzy and matches with seven women (Beats 1–5). The first inner fight and Alexa crossing belong to Act 2 (Bible L81) |
| Dream world | "A non-linear environment" for exploration (p2) | A guided authored crawl with fixed floors (Canon §8, §11) |
| Dream currency | "Dream Currency" bought items and upgrades; a Dream Stone inventory (p2–3) | Dreamstones are the currency; no dream-to-cash (Canon §5, §6) |
| Combat | Turn-based, "strategic thinking", no stats or formulas (p2) | Turn-based with nine stats, formula and four fight endings (Canon §§1–2, 5, 10) |
| Dream characters | "Develop relationships with dream characters" (p1) | The seven women appear as nightmares and break-object fights, not dating routes (Canon §4) |
| Modes | Campaign, Free Roam (unlocked after finishing the campaign several times), Challenge (with skins as rewards), Dreamscape (p9) | Campaign, free roam after, challenge (Bible L59–65). No Dreamscape mode |
| Seasons | Seasons shape conditions, attire and activities (p8) | Weather and season change outfits and date availability (Bible L54) |
| Romance cast | Short blurbs. Olivia is "enigmatic and alluring... mysterious past" (p6) | Olivia is the manipulator with a father's mansion (Bible characters; Beats) |
| Antagonists | Generic "inner demons", rivals (p6) | 19 boss entries, 21 stat blocks, Death in four forms (Bosses; Canon §4) |
| Social UI | A "Social Network" simulating social media (p3) | Dating-app thread only (Bible L70) |
| Quantification | None: no stats, enemies, maps, or numbers | Full: Canon, Enemy Book, Bosses, Stats and Dungeons |

### J.2 What it has that we lack

- **Dreamscape Mode**, a dream-only mode unlocked after major campaign progress (p9).
- **A social-media style "Social Network" UI** beside the dating app (p3).
- **Seasonal gameplay and "Dynamic Events"** as random or scripted world events (p8).
- **Challenge Mode rewards** such as unique items or character skins, and a campaign-completion gate for Free Roam (p9).
- **Accessibility and UI responsiveness notes** (p4–5). Ours has accessibility from Bible L71, so this is a partial overlap.
- **Job loss as an Act 1 trigger** (p7). The beats do not use it; the Bible has job fail states.

### J.3 What we have that it lacks

Everything quantitative or specific: Alex's stats and growth, 40 regular enemies, 19 bosses, 37 specials and 24 statuses, the room and enemy counts per floor, the beat list, the map, the budgets and the risk list.

### J.4 Judgement

Not canon. Parts agree with the Bible's wording (jazz and blues music, "realistic waking and surreal dream" art, radial quick menu, journal, dream energy meter, dream weaving, time distortion, synthesis). The Bible's UI and mechanics lists may have grown from this draft, which is likely given the Outfit chat message #22 and the Bible that followed it. Only Dreamscape Mode, the Social Network UI and seasonal events are new ideas the user could pick up.

## Appendix K. Conflicts between sources (batch 2)

Rule: the user said the newest canon overrides older sheets. Where a later chat instruction conflicts with canon, the file order does not settle it, so the row stays open. Open questions 1 to 7 take the biggest ones. This table keeps all of them.

| # | Topic | Source A | Source B | Status |
|---|---|---|---|---|
| 1 | Engine | Unity 6 new project (checklist L3, L95; World-design chat L435) | three.js web build (Blender chat L44, L581) | Open question 1 |
| 2 | Platform and mobile | PC, PS5 and mobile with simple controls (Bible L8) | Remove mobile controls from the PC-first build (checklist L70); the current web build has a touch joystick | Open question 1 |
| 3 | Dream map shape | Fixed floors, no shuffle (Canon §8) | Random item-world dive up to 10 floors (Unity chat L195, L207); the checklist keeps the randomizer only for a local maze (L56) | Open question 3 |
| 4 | Floors per realm | 4, 4, 5, 7 and 4 (Canon §8) | Five floors per hall, four halls (Blender chat L183, L247) | Open question 3 |
| 5 | Boss placement | Conscious Core only in the Labyrinth; Puppetmaster in the Palace (Canon §3) | Conscious Core on Palace floors 2, 4, 5; Puppetmaster on 1 and 3; Subconscious Core on Labyrinth 5 (Blender chat L430) | Open question 3 |
| 6 | Nightmare floors | One floor per woman, seven floors (Canon §8, §11) | Anya with Amber, Lily with Jess, Sarah with Olivia; Death on floor 5 (Blender chat L430) | Open question 3 |
| 7 | Mirror Selves | One boss entry, count proposed as 3 (Stats section H) | Two on floors 1, 2 and 4; three on floor 3 (Blender chat L430) | Open question 7 (count); open question 5 (role) |
| 8 | Defeat penalty | Floor resets, no loot loss (Canon §8); ~~shaken flag~~ (removed on defeat, User decision, Oct 25 2026 11:31 AM CT (direct)), affinity unchanged (Canon §2) | Lose 50 percent of inventory (Blender chat L207, L224); lose 18 percent DE and half of each stack (Blender chat L359) | **Closed (User decision, Oct 25 2026 11:24 AM CT (direct)): on defeat, Alex returns to the crossroads and loses 50% of his inventory** (section 9.5); details (a)–(d) open there |
| 9 | Currency | Dreamstone is dream currency (Canon L138; Bible L40) | Dream coins buy gear and food; the dream stone is an exit item (Blender chat L183, L359) | **Resolved (User decision, Oct 18, 2026, 3:48 PM CT, via Playtest Feedback):** the currency is Dreamage, not Dreamstones or dream coins (section 9.2) |
| 10 | Finisher | None in canon | Soul Gate low-HP finisher (Blender chat L189) | Open question 4 |
| 11 | Dream exit | Exit only at scenes 44 and 111; no flee (Canon §2) | A Wake pad at the Crossroads returns Alex to the basement and the run may resume (Blender chat L238) | Open question 4 |
| 12 | XP | XP = 20 × enemy level × (1 + 0.25 if boss), threshold 100 × L² (Unity chat L293; Canon §5) | Kill XP is 8 × floor; boss 18 × floor; next level costs 100 × current level (Blender chat L359) | Open question 4 |
| 13 | Bus fare | $3 (Canon §6 L211) | $5 (Blender chat L207, L220) | Open question 4 |
| 14 | Taxi, calendar, ranks | Not in canon | Taxi $30 and up; Oct 1 start running a year; ranks 1 to 10 per woman; six day phases (Blender chat L155, L181, L220) | Open question 4 |
| 15 | Fight map form | Grid rooms with MOV, adjacent melee (Canon §11) | Tile grid with W steps, A and D turn (Blender chat L183, L359) | Compatible in spirit; steps differ |
| 16 | Combat stats | Nine stats and Willpower for Alex (Canon §10) | Hit points, DE, "dream heat", strength, defense and others (Blender chat L359) | Naming conflict |
| 17 | Randomizer | Remove random platform and map generators (checklist L56, L67) | Keep for item world (Unity chat L195) | Open question 3 |
| 18 | Inventory style | Waking and dream bags (checklist L37) | Dream pack with half-stack loss (Blender chat L359) | Folded into question 4 |
| 19 | Map: dream icon | Dream gate icon at zoom 0 (Map L23) | Dream mark withheld from the city map (Map L486) | Internal contradiction |
| 20 | L lines | Red, Blue, Pink (Map L56–58) | Plus a Brown embankment (asset assignment L168, L190) | Needs a decision |
| 21 | Scene count | 291 numbered beats in the beats file (292 since Oct 18); 292 scenes in the game after the new scene 184 (**293** after the new scene 192, User decision, Oct 18, 2026 (via Story Editor)) (user decision, reported via Game Master, Oct 11-12, 2026) | "~48 major scenes" (Outfit chat L874) | Outfit chat count is not canonical |
| 22 | Engine per wardrobe | Outfits change with weather, job, date (Bible L258) | One alternate mesh per woman (Blender chat L57–59) | Scope gap (Appendix H) |
| 23 | Character budget | 100k triangles per hero (Blender chat L62–123) | 2k–6k triangles per outfit (World-design chat L402); PS5 and mobile targets (Bible L8) | Budget unset |
| 24 | Platform of the old PDF | Platform unfilled (PDF p1) | Bible L8 | PDF not canon |
| 25 | Dream world form in PDF | Non-linear exploration (PDF p2) | Guided crawl (Canon §8) | PDF not canon |
| 26 | Death band | Death 29–30 (Canon §5) | Death 25–30 (Canon §8); the chat says the older line loses (Unity chat L245) | Stats section H |
| 27 | Act I scope | Act I is scenes 1–37, all waking, with no Dream Factory; the Factory and the Mirror Self start at scene 38 in Act II (Beats L4–220, L231–237; Bible L80–81) | The current build includes the Factory, Alexa and a Mirror Self fight (Appendix A.1) | Approved Oct 11, 2026 via Game Master: the structure follows the beats file. The build is Act I plus the start of Act II. Scope is now decided: scenes 1–77 (user direction, reported via Game Master on Oct 11, 2026; Appendix N) |
| 28 | Stat scale | Story sheets: Mirror Self HP 450 (Bosses p1 L8) | Current build: Mirror Self HP 52 (content.ts L888) | **Resolved Oct 11, 2026 (reported via Game Master): sheet scale is canon; build to be rescaled (not yet done)** **Superseded for the GDD's stat and combat tables (User decision, Nov 22 2026 9:03 AM CT (direct); user's words: "Chose live"):** those tables use the live build's scale (section 9.1, "Live-scale status"); the sheet scale stays the story reference. |
| 29 | Mirror Self difficulty, retry rule and role | Bible and sheets: Mirror Selves, then Real Alex, then a Reality door that is a choice (Bible L200; Bosses p1 L3–22) | Current build: one Mirror Self ends Act I, free retries, not day-gated (logic.ts L686–694; Appendix M) | Open question 5. **Updated (User decision, Oct 12, 2026):** Mirror tuning settled as Option A Alex stats under Option C (section 9.1); retry rule, role and Real Alex stay open |
| 30 | Dream Factory access | Hard rule: the Dream Factory is not accessible until scene 38 or later (user direction, reported via Game Master on Oct 11, 2026) | The current build reaches the Factory and the Mirror Self on Day 1 night, before scene 38 (logic.ts L686–694; Appendix M, M.1 #2; M.6) | **Open conflict between the rule and the build.** The build needs a story-progress gate before the crossroads |
| 31 | Dialogue choices | Every waking dialogue wheel has seven flavors (Canon §13; user decision, reported via Game Master, Oct 11-12, 2026); the earlier five-choice note is closed | The build offers 0–3 choices per node and 2–3 per phone reply, as sincere, playful and bail (section 4.1) | Open: the build must be rebuilt to seven scored flavors, all always pickable, plus Stay/Help/Leave pop-ups and the −15 no-show (user decision, Oct 12, 2026). The 925 U outcomes are resolved by v2 scores |
| 32 | Scene numbering | Canon now uses the 292 numbering, with Lily's nightmare = scene 184 (Canon §3 L50, §4 L92, §8 L224, updated Oct 12, 2026); the v2 scored assignment file is renumbered to 292; only the legacy 291 assignment file keeps the old numbers | 292 scenes: new scene 184 for Lily's nightmare boss form, old 184–291 shift +1 (user decision, reported via Game Master, Oct 11-12, 2026; `WCD_Scene_List_292.txt`) ; **293 scenes: new scene 192 (Jess's call: cleared), old 192–292 shift +1 (User decision, Oct 18, 2026 (via Story Editor); `WCD_Scene_List_293.txt`)** | Decided. Docs use the new numbers and show canon's old ones in brackets |
| 33 | Alexa at scene 24 | Canon §3 (L54): scene 24 is Alex muttering at his notes; Alexa does not speak before scene 38 or enter the waking world before scene 46 | `WCD_Story_Beats.txt` scene 24 (L145): "Alexa mocks him for becoming an unofficial business consultant" | Canon wins. **The beats file needs the user's edit**; it is read-only here and was not changed |
| 34 | Canon file header | The user dates the new canon 2026-10-11 | `WCD_Canon_Rulings.md` L2 still says "Document date: 2026-10-05"; sections 7 and 9 are absent (headings 1–6, 8, 10–13) | Needs the user's edit of the canon file; not changed here |
| 35 | Dialogue markers | Legend defines H, M, L, U and † (assignment L12–13) | The file also uses H\* (Lily Witty, 50 times) and H! (Lily Empathetic from 136, 36 times) | Closed: H/M/L/U, H\* and H! superseded by user decision, Oct 12, 2026 (v2 scores) |
| 36 | Lily's nightmare scene number (v2 policy 8) | Approved earlier: new scene 184, 292 scenes, old 184–291 shift +1 (user decision, Oct 11-12, 2026; `WCD_Scene_List_292.txt`; Canon §3, §4, §8) | Game Master reports v2 policy item 8 says a new scene "183b" with no renumbering. **GDD author check:** the copy of v2 in `docs/` (dated Oct 12 11:25) reads at L16 "Lily's nightmare is scene 184 ... (user ruling, Oct 12, 2026; replaces the old '183b')" and at audit H (L2645) "scene 184 in the 292 numbering"; its SCENE entries run 1–292 and all match `WCD_Scene_List_292.txt`, so no number conversion was needed. Under the "183b" reading, v2 scenes 185–292 would be old 184–291 (subtract 1; scene list "old" column) | **Open, Game Master is asking the user.** Docs keep 292/184 everywhere until then. Also: the scene list's header (L4) still says v2 "keeps old 291 numbers on its SCENE entries", which the current v2 copy contradicts; the scene list was not edited |
| 37 | Item, weapon and equipment values | User's own values: none given for these items | Build list with Grok-filled numbers (Appendix O; Blender chat, reply to "List every weapon, equipment, and item"; cites `src/game/dream.ts`, not in any project file) | Open: user to confirm or replace. Labeled proposal in Appendix O.7 |
| 38 | Element set | Build: Body/Mind/Memory/Dream/Heat cycle, 1.25×/0.8× (Appendix O.1; transcript L355) | Unity `Element.cs` L1–9: None, Fire, Ice, Electric, Wind, Physical | Open. **Proposed mapping (Proposal (GDD author), O.8(e)):** Physical → Body, Fire → Heat, Ice → Dream, Electric → Mind, Wind → Memory, None → none |
| 39 | Currency and stones | Canon: Dreamstone is currency (L138) | Build: dream coins are currency, dream stone is an escape item, waking stone heals +16 (Appendix O.4); older React build: Dreamstone heals +16 (logic.ts L342) | **Resolved in part (User decision, Oct 18, 2026, via Playtest Feedback):** Dreamstone = use item, restore 10% of DE (user, 3:28 PM CT) or exit the dungeon (Disgaea-style), no HP heal; +16 heal retired; merging the build's dream stone and waking stone into it is a Proposal (GDD author), pending the user. Open: ~~whether a separate HP consumable (waking stone) stays~~ (stays, user 4:17 PM CT), ~~currency status~~ (Dreamage is the currency, 3:48 PM CT), exit while spotted (reframed by section 9.2) (open question 5) |
| 40 | Dream shop | Canon L144: shops do not buy dream loot; earlier build "Dream coins have no shop" (transcript L345) | Build stall sells for dream coins and buys nothing (transcript L355) | Checked: no direct conflict with L144; only the currency in row 39 remains |
| 41 | Canon story items missing from build | Iron rod, eco suit, necklace, chocolate, memory shard (Canon L139–143, L303) | Not in the build list (Appendix O) | Open. Proposed stats and acquisition scenes: Appendix O.7 |
| 42 | Loot loss on defeat | Canon: no loot loss (L226) | Build halves each stack on a fall (transcript L359) | **Closed (User decision, Oct 25 2026 11:24 AM CT (direct)): 50% inventory loss** (section 9.5) |
| 43 | Enemy elements | Five-element weapon rule (O.1) needs enemy elements | No source gives any enemy or boss an element (O.7 gap 1) | **Closed as a proposal (Oct 12, 2026, requested by the user):** all 40 enemy-book entries and the story bosses have proposed elements in O.8; user to confirm |
| 44 | Eco suit timing / New Game Plus / ending count | Eco suit +2 DEF (Canon L141), gifted at scene 270 (renumbered, Oct 18) after the last fight (O.7(c)) | Bible says at least ten endings (L65); canon per-woman ending slides (Canon L205: "Her ending slide (was 90) needs the Good band, ≥ +290"; L315: "…Locks her Good ending (was "90 ending").") | **Ending count closed (User decision, Oct 12, 2026):** 25 endings (section 7.1); Bible L64–65 superseded; Canon L205/L315 now carry the Good-band wording. NG+ unlocks on the right ending, presumably TRUE: **pending user confirmation**. Flat +2 DEF scaling for NG+ is a proposal (O.8(f)) |
| 45 | Affinity range | Canon 0–100, start 10, thresholds 25/50/75/90 (Canon §6 L190/L192, L205); build −20..100 (logic.ts L195) | **User decision, Oct 12, 2026:** −500..+500; v2 per-scene scores unchanged | Closed for the range. Superseded marks added. Reachability: max +670 to +850, min −855 to −1,080 per woman, so ±500 is reachable; Proposal (GDD author): ×1 and clamp ±500 (section 7.1(c)) |
| 46 | Ending triggers and scaling | No source gives bands, TRUE requirement, LOSER "significant", SIGMA check timing, LONER thresholds, priority or the right choice | Primary: Proposal (Mechanic Researcher), notes.md L482–557: m = 380/(10×beats) (Riley 0.667 … Olivia 0.905), half pop-ups, Good ≥ +320, Bad ≤ −150; GDD author ×1 kept as alternative (section 7.1(c1), (c)) | Open. TRUE, SIGMA, LONER and LOSER **BLOCKED** pending user rulings (group-scene conflicts; $300k economy gap; which scenes are dates and optional; day counter and "significant"); GDD author defaults kept as fallback (7.1(d)); open question 2(e) **TRUE path resolved (User decision, Oct 13, 2026 (via Game Master)): canon-pick bonus, sized per woman in 7.1(g) (Proposal (GDD author)). Priority order (7.1(d) item 6) stays a default, not ruled.** **TRUE locked (User decision, Oct 13, 2026 (via Game Master)): right choice = sacrificing Alexa to Death (scenes 253–255 (renumbered, Oct 18)) plus all seven ≥ +320; canon-pick bonus sizing is Proposal (GDD author), approved by Game Master Oct 13, 2026. Ending priority order still open for the user.** **Per-woman Good band +290 (User decision, Oct 18, 2026 (via Game Master); was +320); TRUE stays +320. Corrected bonus (Riley +1.5, Jess +0.6, others 0) approved by Game Master Oct 13, 2026. Refuse toll (positive affinity only) approved by Game Master Oct 13, 2026, pending the user.** **Refuse branch locked (User decision, Oct 18, 2026 (via Game Master)): positive-only 15% toll, Refuse fall-through, stays-asleep LOSER variant. General priority order still open; whether per-woman counts Good only is still open.** **General priority LOCKED (User decision, Oct 18, 2026 (via Game Master)): TRUE > SIGMA > LONER > LOSER > per-woman (7.1(d) item 6); tie rule and per-woman-Good-only still open.** **Locked (User decision, Oct 18, 2026 (via Game Master)): Bad ≤ −150; per-woman rule anyBand with ties to the woman met first (Riley 2, Lily 3, Anya 4, Jess 5, Amber 7, Sarah 10, Olivia 30); 7.1(i) values and Gift +5. 'Stays asleep' is unreachable under anyBand (7.1(h)); user to keep, cut or re-trigger it.** **Stays-asleep trigger (Game Master ruling, Oct 18, 2026 (user may override)): all seven Bad after the Refuse toll → LOSER 'stays asleep'; reachable (worst path). Gate scene IDs, Lily 134, Olivia unordered checks: Game Master ruling, Oct 18, 2026 (user may override). ~~Jess at 192 stays a Proposal pending the user.~~ **Jess's repair gate = new scene 192 (User decision, Oct 18, 2026 (via Story Editor)); gate scenes renumbered to the 293 list (Riley 193, Amber 201, Lily 214, Anya 208, Jess 192, Sarah 195, Olivia 197; Olivia home 205).** |
| 47 | Weave strike DE cost and damage type | Canon: power 1.6, no DE cost, no damage line (Canon L117; formulas L109–111; L16); Weave a path 12 (L120) | C# bridge logs `weaveCut` without applying it; DreamManipulation refills DE (notes.md:894–897); sims assume dream line (notes.md:891) | Open. Proposal (GDD author), O.9(e): 12 DE (9 with Intelligence); dream/magic (INT vs RES); user to confirm **Still open after the O.9 lock (Oct 13, 2026); locked O.9 sims depend on it (see O.9 dependency flag).**  Pending re-check under grid combat (section 9.2). | Canon L109–111 is now superseded by the build formula ATK − 0.45×DEF + 0–2 (User decision, Nov 15 2026 12:38 PM CT (via Game Master); section 9.1); the type question stays Open under that formula.
| 48 | Lethal reflect on Alex's turn | Canon silent (Canon L165) | C# checks Alex death before Break (notes.md:899); Python sims check win first (notes.md:900) | Open. Proposal (GDD author), O.9(e)(c): win checked first; user to confirm **Still open after the O.9 lock (Oct 13, 2026); locked O.9 sims depend on it (see O.9 dependency flag).**  Pending re-check under grid combat (section 9.2). |
| 49 | Reflect damage type | Canon: "return 25 percent of the hit", no type (Canon L165) | Mirror Self reflects physical (Bosses L10–11; Stats L369); Fragmented Mind reflects magic (Stats L253) | ~~Open. Proposal (GDD author), O.9(e)(c): reflect by damage type; user to confirm **Still open after the O.9 lock (Oct 13, 2026)**~~ **Closed (User decision, Oct 25 2026 11:23 AM CT (direct); user's words: "Make the damage reflected based off of what attack Alex used for example if Alex uses a physical attack and the damage is reflected is a physical damage attack and if he uses a magical attack then it will reflect magical damage dream attacks should be weakened against resistance or in Alex case willpower it will physical attacks it would be lessened by Alex or enemy's defense"):** reflected damage (25% of the hit, Canon L165) takes the type of the attack that triggered it: a physical attack reflects as physical damage, reduced by the defender's DEF; a magical/dream (INT) attack reflects as dream damage, reduced by Alex's Willpower (or RES when the defender is an enemy). General rule: dream attacks are reduced by RES or Willpower, physical attacks by DEF; this matches the existing formulas (ATK × power × 100 / (100 + DEF); INT × power × 100 / (100 + RES), Canon L109–111, Appendix O.8). Note: this replaces the per-enemy types in the sources (Mirror physical, Fragmented Mind magic); the locked O.9 Mirror sims assumed physical-only reflect (see O.9 dependency flag) and need a re-check. Pending re-check under grid combat (section 9.2). |
| 50 | Heavy-room turn target | Earlier sims used a 10-turn room target (notes.md:1041) | Rerun 2: heavy rooms end at 10.0–10.5 turns after the O.9(f) changes (notes.md:998–1003, 1041) | ~~Open. Proposal (GDD author), O.9(f) change 6: accept about 10.5 turns for heavy rooms~~ *superseded:* **Game Master tuning target, Oct 13, 2026 (not a user decision): rooms with a heavy (F3 R2, F3 R4, F3 R5, F4 R2) take ≤11 turns** (o9_final_table.md:6; notes.md:1107); O.9(h). User can override **Factory: covered by the user's lock (Oct 13, 2026)**, which accepts the O.9(i) table judged on ≤11 turns (F3 R2 10.63). As a general rule for other realms it stays a Game Master target, not a user decision |
| 51 | SIGMA $300k economy | User decision, Oct 13, 2026: jobs pay $50 (1 phase) to $500 (6 phases); side quests $25 in Act I, rising | Math (7.2(f)): about $113k at most by day 365; $300k needs a raise above $500 a day | **Closed: User decision, Oct 13, 2026 (via Game Master)**: +25% per rank, side quests doubling from $25, SIGMA stays $300k; the lower-target alternative is rejected (7.2(f)) |
| 52 | Sleep time-skip pay and affinity | User decision: skip weeks, months or the year; no skipping past mandatory scenes | No source sets pay or affinity while skipping; chat says sleeping past a missed promise drops the bond (Blender chat L181) | Open. Proposal (GDD author), pending the user (Game Master agrees): $0 pay, −1 affinity per day with each met woman, floored at 0 (7.2(e)) |
| 53 | Mandatory vs skippable scenes | User decision: the skip cannot jump past mandatory scenes | No list yet; Story Editor is compiling it | **Resolved for the list (Oct 13, 2026):** Story Editor's `/workspace/story-health/wcd-scene-skip-table.md` (127 mandatory, ~~165~~ 166 skippable; 293 rows since Oct 18, new scene 192 skippable); filled into 7.2(e) |

## Appendix L. Batch-2 change log

### L.1 Canon: what changed

Compared with the copy in `docs/` (13,536 bytes, 224 lines), the new file (18,415 bytes, 303 lines, `sources/batch2/wcd_files_WCD_Canon_Rulings.md`) is:

- **Identical** for §§1–8 (what the fight is, how it ends, conflicts settled, scene-to-boss list, numbers, affinity and money, and dungeon progression; there is no §7 heading), so every existing "Canon §n" cite for §§1–8 and its line numbers still hold.
- **Changed:** old §9 "Still open" (a line saying nothing in the asked list is unset, and that Glitch Moth remains Steelwing Moth) is removed.
- **Added §10 "Stats, described" (L222–240):** the nine combat stats on Alex and every enemy; Willpower is Alex-only (now merged into RES, 10:31 AM CT); enemy DE is a casting pool, not a second health bar; MOV means spaces per turn with Alex base 4; the same level-1 block and per-level growth as §5; enemy bases stay the enemy-book line; Death cosmic uses §5.
- **Added §11 "Dungeon crawl, rooms and the action log" (L242–276):** exact room counts and enemies per room for every floor; one optional empty side room per floor; grid rules (MOV, adjacency, ranged); round order unchanged; the action log voice and sample lines; the log keeps the current floor and archives into the dream journal.
- **Added §12 "Choice wheel" (L278–303):** the dream wheel and the waking wheel with their options, costs and affinity effects.

Nothing in §§10–12 changes any stat number. It does add facts that override my earlier proposals in `WCD_Stats_and_Dungeons.md` section G (room counts, per-room enemy counts, the 3-fight cap).

### L.2 Other diffs

- `WCD_Master_Design_Bible.md`: byte-identical to the existing copy.
- `WCD Scenes.txt`: identical to `WCD_Story_Beats.txt` in the downloads folder; the `wcd_files_` copy differs only in line endings and a byte-order mark.
- "Z's verison of Alex.txt": identical to `WCD_Story_Prose.txt` (62,149 words) apart from line endings and a byte-order mark.
- `WCD_Map_Hierarchy.md`: same as the Bible appendix except the title lines.

### L.3 Edits to the stats document

`WCD_Stats_and_Dungeons.md` section G was rewritten with the canon room and enemy counts (G.3), with ids as proposals; the cap of 3 fights per floor is withdrawn; B.3 and A got §10 wording; H gained gaps 11 to 15. Backups: `/workspace/tmp/*.before-batch2`.

## Appendix M. Playthrough log, Oct 11 2026

**What this is.** The first real browser playthrough of the current build on Oct 11, 2026. It was a partial run by an AI browser agent, not a human tester, so it is not playtest data from real players. The source is the agent's report relayed through the team; screenshots are in `/workspace/tmp/wcd-shots/`. This is the only play evidence that exists. The earlier "20–30 minute session" is still only an estimate (see section 1 and B.4).

### M.1 What was seen

| # | Observation | Screenshot |
|---|---|---|
| 1 | The Glitch Moth dialogue speaker label reads "Alexa". | `glitch-moth-dialogue-speaker-says-Alexa.png` |
| 2 | The Mirror fight is not day-gated. It started on Day 1 night, right after the moth. | `mirror-dialogue-day1-night.png`, `mirror-fight-start-day1.png` |
| 3 | Esc mid-fight closes the fight panel. Re-entering starts a fresh fight with Alex back at 40/40, which looks like a free heal. Whether the enemy's HP resets was not checked. | `mirror-fight-after-first-strike-esc-pressed.png`, `after-esc-mid-mirror-fight-world-view.png` |
| 4 | The Moth fight showed Strike 71% and the Mirror fight showed 63%, but only 4 of 14 strikes landed. This is a tiny sample and is not evidence of a bug. | `glitch-moth-strike1-miss.png` |
| 5 | The Mirror hit for 9–11 per turn and killed Alex in about 6 turns. A Weave stun cost it one turn. | `mirror-loss-result-get-up.png`, `basement-after-mirror-loss.png` |
| 6 | Stone counts showed 1, then 2 in the fight panel, against 2 in Stats. This is unclear and unexplained. | none dedicated |
| 7 | No round counter is visible, and the energy bar has no number. | none dedicated |
| 8 | The Riley design sheet in Journal > Bonds shows the "sexy.ai" watermark at the bottom left (confirmed by sight). | `bonds-design-sheet-watermark-bottom-left.png`, `bonds-riley-design-sheet-top.png` |
| 9 | The L map opens with "Nine sides". | `l-map-nine-sides.png` |
| 10 | The console had 0 errors and some warnings: a THREE.Clock deprecation, PCFSoftShadowMap removed, and a GL ReadPixels stall. | none |
| 11 | Input lag meant the map opened only after later keypresses. | none |
| 12 | The camera often shows only dark sky at the Crossroads. | `crossroads-red-slab-after-E.png` (closest; not confirmed as the dark-sky view) |

### M.2 Not tested yet

Burnout, a phone reply on burnout, using a stone at full HP, old or partial saves, and first-load time. (Esc on the title screen and a possible failed stat check were reached in the second run, M.5.) After the second run the list is in M.5.3, and after the third run in M.6.3.

### M.3 Cross-reference to the earlier bug claims

| Earlier claim | Status now |
|---|---|
| B.6: the Mirror is not day-gated (logic.ts L83, L686–694) | **Seen while playing** (M.1 #2) |
| B.5 and section 10: the "sexy.ai" watermark shows in the Bonds tab (overlay.tsx L399) | **Seen while playing** (M.1 #8). This confirms Riley's sheet only; the "seven of eight" count is still from code and file checks |
| B.1: the Mirror fight is dangerous at level 1 | **Seen once, as a loss** (M.1 #5). One run does not confirm the 4–19% rate, which stays a simulation result |
| B.1 and the "no feedback" claims: the UI hides information | **Partly seen**: no round counter and no energy number (M.1 #7). The hidden energy cost of choices was not tested |
| Weave stun (B.2 bug 3, logic.ts L265–271) | The stun working was seen (M.1 #5). The round-counter bug itself was **not checked**; still read in code |
| B.1: stones heal a flat 16, and the Dream hint is false | Read in code. Not tested (stone at full HP is untested) |
| B.2 bugs 1 and 2 (burnout follow-up, phone reply on burnout) | Read in code. Not tested |
| B.2 bugs 1 and 2, third run | Still **not reached**: the lowest energy was about 40% on Day 1 (M.6), so burnout never triggered |
| B.6: Mom's "Past noon" line only appears in the morning slot (content.ts L146; logic.ts L543) | **Seen while playing** (M.6 #2): the line showed on Day 1 morning and reopens each time E is pressed |
| B.2 bug 2 note: no current phone reply costs energy | **Consistent with what was seen** (M.6 #5): phone replies showed no visible energy change. Not tested at burnout |
| B.1 and B.7: dates give no visible result or cost (overlay.tsx L167–197) | **Seen while playing, twice more** (M.6 #6, #7, #8): both dates closed with no outcome text and no affinity shown, and the follow-up node needed another E press. No cost number is shown before clicking |
| B.6: the Notes opener "Basement, noon" (content.ts L936) on a morning start | **Seen while playing** (M.6 #9) |
| B.2 bug 4: a choice that fails its stat check gives no feedback (store.ts L128, L162) | **Possibly seen: Lily's "You need a better job" option closed the dialogue silently, cause unconfirmed** (M.5 #2). It was not disabled, so it is unclear whether the check failed or the option just closed |
| Bug Triage item 3: Esc on the title screen | **Seen and not reproduced this way** (M.5 #5). Clicking Title shows the Start/Continue card over the live game, and Esc closes it and returns to the same game with no new game started |
| B.1 and B.7: choices do not show energy or time cost (overlay.tsx L167–197) | **Seen while playing** on the Riley date choices (M.5 #1) and the energy bar has no number (M.5 #3) |
| B.6: README says Act I ends at the first fight (the beats put the Dream Factory in Act II); Mom's "Past noon" line; zero stones before the dream | Read in code. Not tested |
| Appendix B.3: build, lint and tests | The build, typecheck and lint were run on Node 22.23.3 on Oct 11, 2026 (build and typecheck pass; lint has 1 error at client.server.ts L281 and 1 warning at use-current-user.ts L59; 189 of 197 script tests pass) |

### M.4 New findings not in earlier appendices

- The Moth's speaker label reads "Alexa", although Alexa is the stone's voice; the Moth is a monster (M.1 #1).
- Esc mid-fight may act as a free heal (M.1 #3). Enemy HP on re-entry is unchecked.
- The fight panel's stone count may disagree with Stats (M.1 #6).
- Console warnings are listed in M.1 #10.

### M.5 Second run, Oct 11 2026

Another partial run by an AI browser agent, not a human tester. It is not playtest data from real players. Screenshots are in `/workspace/tmp/wcd-shots/`.

#### M.5.1 What was seen

| # | Observation | Screenshot |
|---|---|---|
| 1 | The Riley theater date was reached from the L map's Uptown card, which teleports Alex there with no walk. The choices were "Walk it with her", "This is content" and "I should go". No energy cost or time slot is shown before clicking. After "Walk it with her" the dialogue closed with no result text, the time stayed at Night, the objective changed to "Lily is at the Avondale laundromat", and the HUD energy bar shortened slightly. | `date-riley-choices-uptown.png`, `date-riley-after-walk-it-with-her.png`, `after-riley-walk-it-with-her-no-message.png` |
| 2 | At the Lily laundromat the choices were "Fold with her", "Ask about the beans" and "You need a better job". The last was not disabled. Clicking it closed the dialogue with no visible message, so it is unclear whether it failed or just closed. | `lily-date-choices-laundromat.png`, `lily-choices-with-locked-looking-option.png`, `after-lily-you-need-a-better-job-click.png` |
| 3 | The energy HUD is a bar with no number, before or after a choice. | none dedicated |
| 4 | Phone thread statuses: Riley "Stranger" (answered), Amber "Cold", Lily "Curious", the others "Stranger". | none dedicated |
| 5 | Esc on the title screen: clicking Title shows the Start/Continue card over the live game. Esc closes it and returns to the same game. No new game was started. The Bug Triage concern about Esc on the title did **not** reproduce this way. | `esc-on-title-returns-to-game.png` |
| 6 | On the Bronzeville night street, the Corner store was not found while walking. | `bronzeville-dark-street-night.png` |

#### M.5.2 Notes

- The Riley date finishing with no result text and only a small, unlabelled energy change matches the earlier "no feedback" concerns, but only for this one choice. The theater date also completed at Night, so the day-slot behaviour of dates was not isolated.
- Whether Lily's last option failed a stat check or simply closed is unconfirmed. Item #2 is evidence for the B.2 bug 4 concern, not proof.
- Item #6 is a navigation observation from one dark view. It is not confirmed as a bug (the store hotspot is at x 5.5, z -21, logic.ts L549).

#### M.5.3 Not tested yet (after the second run)

Burnout during a date or shift, a phone reply on burnout, a stone at full HP, more Mirror attempts and whether the Mirror's HP resets after Esc, old or partial saves, and first-load time.

### M.6 Third run, Oct 11 2026

A third partial run, from a new game, by an AI browser agent, not a human tester. It is not playtest data from real players. The agent used tank controls imprecisely, and mid-run its text reads were blocked, so it worked from screenshots and snapshots. **"Not reached" below means the agent did not get there. It does not mean "not a bug" or "works".** Screenshots (prefix `r3-`) are in `/workspace/tmp/wcd-shots/`. Every name below was checked to exist.

#### M.6.1 What was seen

| # | Observation | Screenshot |
|---|---|---|
| 1 | Title > Start worked. The first frame after Start showed "Day 1 · Night" on a dark street while the text said Morning. The next frame was Morning. | `r3-01a-new-game-start.png`, `r3-01-first-morning-street-view.png` |
| 2 | Mom's line "Past noon" reopens each time E is pressed. | `r3-01b-mom-past-noon-on-morning.png`, `r3-01f-mom-dialogue-open.png` |
| 3 | The basement door, computer, and drawer worked (Dreamstones 1), and the notebook entries worked. | `r3-01c-basement-door-chip.png`, `r3-01d-computer-dialogue.png`, `r3-01e-desk-drawer-warm-stone-dialogue.png`, `r3-01g-basement-computer-flirt-frenzy.png`, `r3-01h-desk-drawer-chip.png`, `r3-03-street-frame-after-stats-check.png`, `r3-08-notebook-what-you-kept.png` |
| 4 | Mr. Adeyemi talked. | `r3-09-mr-adeyemi-talk.png` |
| 5 | Phone: Riley "I prefer being alive" unlocked Uptown. Lily "Want company?" unlocked Avondale. Amber "Nah" got "Then don't waste the thread. I'm costing money by typing." Phone replies showed no visible energy change. | `r3-10-riley-thread-invite-uptown.png`, `r3-13-l-map-uptown-unlocked.png`, `r3-16-lily-thread-reply.png`, `r3-17-amber-reply-no-energy-change.png` |
| 6 | Riley's date closed with no outcome text and no affinity shown. Its follow-up ("Lobby's closed to us...") appeared only after pressing E again. The energy bar dropped about 9 points. | `r3-11-riley-date-options.png`, `r3-12-riley-followup-after-E.png` |
| 7 | Lily's date, "Fold with her", also closed silently. Its follow-up ("Machines are still running...") appeared on the next E. The bar dropped about 13 points. | `r3-14-lily-date-options.png`, `r3-15-lily-followup-hud-40pct.png` |
| 8 | Energy bar by pixel width: full, then about 62% after three slot passes, about 53% after the Riley date, about 40% after the Lily date. No cost number is shown before clicking. | `r3-15-lily-followup-hud-40pct.png` (last reading) |
| 9 | "Let the hour pass" is replaced by "Sleep" at Night. Sleep moved to Day 2 Morning with the bar back to full. "Basement, noon" appears in Notes on Day 1 morning. | `r3-18-sleep-to-day2-morning.png`, `r3-19-day2-hour-pass-morning.png`, `r3-20-day2-night-after-3-passes.png` |
| 10 | Bronzeville was the only enabled district at the start. Uptown and Avondale unlocked after the replies. | `r3-13-l-map-uptown-unlocked.png` |
| 11 | Console: 0 errors and 2 warnings (THREE.Clock deprecated; PCFSoftShadowMap removed). No 404s seen. | none |


#### M.6.2 New observations, unconfirmed, need a human check (not called bugs)

- **Camera and player clipping into the house facade on leaving the basement.** Alex and the camera ended up inside the facade three times, and about 20 key presses were needed to get free. The L map did not reset the position. Possible link to the known missing camera collision (section 6; world.tsx L274–326), but the cause is unconfirmed. Screenshots: `r3-02-stuck-in-facade-at-basement-door.png`, `r3-06-full-brick-wall-stuck.png`, `r3-22-clip-into-facade-again.png`, `r3-21-flat-brown-wall-clip-day2-night.png`.
- **Dark street on Day 1 morning.** The morning street looked dark and night-like, and the first frame after Start showed "Day 1 · Night" over the text "Morning". This could be a lighting or first-frame ordering issue, or a view artifact; the agent could not tell. Screenshots: `r3-07-morning-hud-but-night-lighting.png`, `r3-01a-new-game-start.png`.

#### M.6.3 Not reached (third run)

Burnout (the lowest energy was about 40% on Day 1), a phone reply at burnout, the Corner store shift (NPCs and walls blocked the walk), the Stone at full HP (the night crack was not found and the Glitch Moth fight never started), Mirror attempts, and Esc mid-fight. Still untested overall: burnout during a date or shift, a phone reply on burnout, a stone at full HP, more Mirror attempts and whether the Mirror's HP resets after Esc, old or partial saves, and first-load time.

### M.7 Tester-build hand check (Oct 12, 2026, AI browser agent, not tester data)
Build: `/workspace/wcd-integration` (preview, port 4317), new game at level 1. Screenshots `/workspace/tmp/wcd-shots/hc-*.png`.
- Title to Glitch Moth win: about 13.5 minutes. Title to second Mirror loss: about 24 minutes; no Mirror win in 2 tries, so the scene-42 end card was not reached.
- Mirror loss wakes Alex in the basement the same night at -18 energy (76 to 58); the bed's "Sleeping crack" Return restarts the Mirror at full HP. Same-night retry confirmed.
- Dreamstones spent in a fight stay at 0 after sleeping; they do not refill.
- Bug: the basement camera can clip through the wall and leave Alex stuck outside the room; only reload + Continue recovered it (hc-04).
- "Stay in the bed" only closes the dialog; the bottom-bar Sleep button advances time. Continue after reload restores the save. Console: 0 errors, 2 three.js deprecation warnings. Input lags about one second.
- Not yet checked: end card fill, Title button clearance, Continue returning to the end card (waiting on a dev-only shortcut from Bug Triage).

## Appendix N. Scene table, scenes 1–77 (`WCD_Story_Beats.txt`)

Source: the beats file, headings only (the line number is where the heading sits). "Setting" is the heading's place. "Anchor" is the GDD author's mapping of that place to the Bible's 36 waking anchors (Bible L128–163): number then name, "none" when no anchor fits, and the dream space for dream scenes. "Real world or dream" follows the heading. Women are those named in the heading. Bosses come from Canon §4 (Stats doc E.1). "Build today" is from Appendix D.2 and the Oct 11 playthroughs. Scope set by user direction, reported via Game Master on Oct 11, 2026.

| Scene | Beat heading | Anchor or space | Real world or dream | Woman in heading | Boss or ally | Build today | Beats line |
|---|---|---|---|---|---|---|---|
| 1 | Alex's parents' basement — The starting point | 1 Parents' basement | Real world | — | — | Yes (computer, drawer) | L4 |
| 2 | Abandoned theater — Riley's ghost hunt | 2 Uptown theatre | Real world | Riley | — | Partial (Riley date at the theater, not a ghost hunt) | L10 |
| 3 | Lily's apartment — First visit | 3 Lily's apartment | Real world | Lily | — | Relocated (Lily's date is at a laundromat) | L16 |
| 4 | West Side bar — Anya's "gig" | 5 West Side dive bar | Real world | Anya | — | No | L22 |
| 5 | Track — Jess's first workout | 6 Medical District track | Real world | Jess | — | No | L28 |
| 6 | Hot-wing challenge location — Riley's food vlog | 7 Wrigleyville hot-wing bar | Real world | Riley | — | No | L34 |
| 7 | Downtown café — Amber's business discussion | 8 Loop café | Real world | Amber | — | Partial (Amber date at a café) | L40 |
| 8 | Lily's apartment — Rom-com night | 3 Lily's apartment | Real world | Lily | — | No | L46 |
| 9 | Lakefront — Anya's relaxed hangout | 9 Lakefront | Real world | Anya | — | No | L52 |
| 10 | Community meeting — Sarah's political world | none | Real world | Sarah | — | No | L58 |
| 11 | Parking-garage rooftop — Riley's rooftop challenge | 11 Sheffield garage roof | Real world | Riley | — | No | L64 |
| 12 | Fancy restaurant — Amber's investor dinner | 12 Fulton Market restaurant | Real world | Amber | — | No | L70 |
| 13 | Lily's apartment — Another chaotic visit | 3 Lily's apartment | Real world | Lily | — | No | L76 |
| 14 | Lakefront art session — Anya's "paint the universe" idea | 9 Lakefront | Real world | Anya | — | No | L82 |
| 15 | Jess's training area — Preparing for the 5K | none | Real world | Jess | — | No | L88 |
| 16 | Wrigley Field — Riley's nighttime break-in | 13 Wrigley Field | Real world | Riley | — | No | L94 |
| 17 | Amber's product-testing meeting | none | Real world | Amber | — | No | L100 |
| 18 | Outside Lily's apartment — Locked out again | 3 Lily's apartment | Real world | Lily | — | No | L106 |
| 19 | Inside Lily's apartment — After the lockout | 3 Lily's apartment | Real world | Lily | — | No | L112 |
| 20 | Sound-healing venue — Anya's sound bath | 14 Uptown sound-healing room | Real world | Anya | — | No | L118 |
| 21 | Hill-training area — Jess's hill sprints | none | Real world | Jess | — | No | L124 |
| 22 | City Hall — Sarah's protest | 10 City Hall | Real world | Sarah | — | No | L130 |
| 23 | VIP nightclub — Riley's infiltration | 16 Boystown VIP club | Real world | Riley | — | No | L136 |
| 24 | Alex's basement — Amber research | 1 Parents' basement | Real world | Amber | — | No | L142 |
| 25 | Park — Jess's military-style boot camp | 15 Boot-camp park | Real world | Jess | — | No | L148 |
| 26 | Lily's apartment — The broken sink | 3 Lily's apartment | Real world | Lily | — | No | L154 |
| 27 | Police station — Sarah's reform meeting | 18 Near North police station | Real world | Sarah | — | No | L160 |
| 28 | Amber's investor meeting — Business pressure | none | Real world | Amber | — | No | L166 |
| 29 | Indie bar — Anya's open-mic performance | none | Real world | Anya | — | No | L172 |
| 30 | Alex's home — Waiting for Riley | none | Real world | Riley | — | No | L178 |
| 31 | Helicopter pad — Riley's next adventure | 17 Wacker helicopter pad | Real world | Riley | — | No | L184 |
| 32 | Helicopter — Chicago from above | none | Real world | — | — | No | L190 |
| 33 | Helicopter landing area — After the flight | none | Real world | — | — | No | L196 |
| 34 | Car ride with Riley — Returning home | none | Real world | Riley | — | No | L202 |
| 35 | Parents' house — Returning home | none | Real world | — | — | No | L208 |
| 36 | Park — Jess's hill workout | none | Real world | Jess | — | No | L214 |
| 37 | Alex's basement bedroom — Exhausted reflection | 1 Parents' basement | Real world | — | — | No | L220 |
| 38 | Dream World crossroads — Entering the dream | Dream crossroads (leads to Dream Factory) | Dream | — | — | Yes (crossroads, Alexa) | L237 |
| 39 | Path toward the Dream Factory — Approaching the structure | Dream Factory | Dream | — | — | Compressed into one factory floor | L243 |
| 40 | Dream Factory entrance — Entering the factory | Dream Factory | Dream | — | — | Compressed into one factory floor | L249 |
| 41 | Dream Factory hallway — The machinery | Dream Factory | Dream | — | — | Compressed into one factory floor | L255 |
| 42 | Mirror chamber — The many versions of Alex | Dream Factory | Dream | — | mirror_selves | Partial (one Mirror Self, not the several selves) | L261 |
| 43 | Mirror chamber — Fight with the "Real Alex" | Dream Factory | Dream | — | real_alex | No | L267 |
| 44 | Dream Factory corridor — The Reality door | Dream Factory | Dream | — | — | No | L273 |
| 45 | White-light threshold — Leaving the factory | Dream Factory | Dream | — | — | No | L279 |
| 46 | Parents' basement — Awakening | 1 Parents' basement | Real world | — | — | Early stone pickup only (drawer) | L285 |
| 47 | Parents' kitchen — Dinner with his parents | none | Real world | — | — | No | L291 |
| 48 | Basement desk — Working on Sarah's speech | 1 Parents' basement | Real world | Sarah | — | No | L297 |
| 49 | Bus — Rushing downtown | none | Real world | — | — | No | L303 |
| 50 | Downtown café — Amber's meeting | 8 Loop café | Real world | Amber | — | No | L309 |
| 51 | Bus — Traveling toward Anya's apartment | none | Real world | Anya | — | No | L315 |
| 52 | Anya's apartment — Private performance | 19 Anya's Uptown apartment | Real world | Anya | — | No | L321 |
| 53 | Anya's apartment — Talking about dreams | 19 Anya's Uptown apartment | Real world | Anya | — | No | L327 |
| 54 | Bus — Returning home | none | Real world | — | — | No | L333 |
| 55 | Parents' house — Returning from the bus | none | Real world | — | — | No | L339 |
| 56 | Basement — Processing the day's events | 1 Parents' basement | Real world | — | — | No | L345 |
| 57 | Amber's investor meeting — The failed pitch | none | Real world | Amber | — | No | L351 |
| 58 | Bus — Returning after the failure | none | Real world | — | — | No | L357 |
| 59 | Basement — Collapsing under pressure | 1 Parents' basement | Real world | — | — | No | L363 |
| 60 | Upstairs/front door — Jess arrives | 1 Parents' house (front door) | Real world | Jess | — | No | L369 |
| 61 | Basement — After Jess leaves | 1 Parents' basement | Real world | Jess | — | No | L375 |
| 62 | Bedroom — The next morning | none | Real world | — | — | No | L381 |
| 63 | Kitchen — Conversation with Mom | none | Real world | — | — | Mom talk on the street, not a kitchen scene | L387 |
| 64 | Sarah's campaign office — Unfinished flyers | 20 Sarah's campaign office | Real world | Sarah | — | No | L393 |
| 65 | Riley's place — The unfinished video | 21 Riley's apartment | Real world | Riley | — | No | L399 |
| 66 | Coffee-shop bench — Lily finds Alex | 22 Avondale coffee bench | Real world | Lily | — | No | L405 |
| 67 | Alex's bedroom — Olivia's criticism | none | Real world | Olivia | — | No | L411 |
| 68 | Dream World crossroads — Returning to the dream | Dream crossroads (leads to Memory Palace) | Dream | — | — | No | L417 |
| 69 | Memory Palace exterior — Approaching the palace | Memory Palace | Dream | — | — | No | L423 |
| 70 | Memory Palace entrance — Entering the Hall of Memories | Memory Palace | Dream | — | — | No | L429 |
| 71 | Memory chamber — The first memories | Memory Palace | Dream | — | — | No | L435 |
| 72 | Deeper Memory Palace corridor — The forgotten memories | Memory Palace | Dream | — | — | No | L441 |
| 73 | Puppetmaster chamber — Meeting Other Alex | Memory Palace | Dream | — | puppetmaster | No | L447 |
| 74 | Puppetmaster chamber — Alex refuses to surrender | Memory Palace | Dream | — | puppetmaster | No | L453 |
| 75 | Puppetmaster chamber — Lily's appearance | Memory Palace | Dream | Lily | puppetmaster; lily_light (ally) | No | L459 |
| 76 | Puppetmaster chamber — Defeating the Puppetmaster | Memory Palace | Dream | — | puppetmaster | No | L465 |
| 77 | Alex's bedroom — Awakening | none | Real world | — | — | No | L471 |

Totals: 60 real-world scenes, 17 dream scenes (38–45 Dream Factory and its crossroads; 68–76 Memory Palace and its crossroads). Scenes 46 and 77 are awakenings and are real-world by heading. Counts are in section 1.2.

## Appendix O. Items, weapons and equipment

**Label: build values (Grok-filled), not user-authored.** Everything in O.1–O.4 is the current three.js build list as Grok reported it in the user's Grok project chat "Build Windy City Dreams Game in Blender" (chat 9d7d6868-5c79-4722-a66a-ae40191f6deb), answering "List every weapon, equipment, and item with names and effects". Grok cites `src/game/dream.ts`, which is not in any project file, and says it filled in the numbers itself. None of these are the user's values (Appendix K row 37).

Supporting lines in the same chat's transcript (`/workspace/research/grok-projects/wcd_build-blender_chat_transcript.txt`): L355 (dream coins buy food, a waking stone and gear at the stall on the crossroads; equip from Pack; the Body/Mind/Memory/Dream/Heat cycle) and L359 (a fall loses half of each stack of stones, coins, dream stones and pack items). An earlier build, L345 (under the "What this is not" heading at L343), said "no equipment, no element chart … Dream coins have no shop"; the later build replaced it.

### O.1 Element rule (verbatim)

"A weapon sets your attack element and range. That element deals 1.25× damage to the element it beats and 0.8× to the one that beats it: Body beats Mind, Mind beats Memory, Memory beats Dream, Dream beats Heat, Heat beats Body."

### O.2 Weapons

| Name | Element / effect | Range | Coins | Source |
|---|---|---|---|---|
| Dream sword | Body, +3 atk | 1 | 12 | stall |
| Dream axe | Body, +4 atk, -1 hit | 1 | 14 | drop only |
| Dream spear | Body, +2 atk, +1 hit | 2 | 14 | drop only |
| Dream staff | Dream, +3 intelligence (Focus and Weave) | 2 | 14 | stall |
| Dream bow | Memory, +2 atk, +2 hit | 3 | 16 | stall |
| Dream gun | Heat, +3 atk, +1 hit | 3 | 18 | in the catalog, neither sold nor dropped |
| Dream gloves | Body, +2 atk, +1 speed | 1 | 10 | drop only |
| Dream claws | Heat, +3 atk, +1 speed | 1 | 12 | drop only |

### O.3 Equipment

| Name | Slot | Effect | Coins | Source |
|---|---|---|---|---|
| Cap | Head | +1 def | 8 | stall |
| Coat | Chest | +2 def | 12 | stall |
| Wraps | Arms | +1 resistance | 8 | drop only |
| Trousers | Legs | +1 def | 8 | drop only |
| Boots | Feet | +1 move, +1 speed | 10 | stall |

### O.4 Items

| Name | Coins | Effect |
|---|---|---|
| Dream food | 4 | One action: ~~+12 health and +6 dream energy~~ (build value, superseded: 10% max HP / 15% max DE, User decision, Oct 25 2026 9:26 AM CT (via Game Master), meaning per Game Master's relay; section 9.1); doesn't restore dream heat |
| Waking stone | 8 | ~~One action: +16 health.~~ Build record. Proposal (GDD author), pending the user: retire and merge into the Dreamstone. The user ruled only that the Dreamstone does not heal HP (Oct 18, 2026); whether a separate HP consumable stays is open. On Death's heart, spending it is Alexa and finishes that form instead of healing  **Update: the user kept the waking stone as an item (Oct 18, 2026, 4:17 PM CT); merge withdrawn; heals 20% of health (User decision, Oct 18, 2026, 4:31 PM CT (direct, in my chat)).** |
| Dream stone | not sold | One can be found on a floor before the boss; spending it leaves the hall and drops you at the crossroads |
| Dream coins | — | The stall's currency; not an item you equip |

### O.5 Canon items (`WCD_Canon_Rulings.md`, line numbers checked Oct 12, 2026)

- ~~Dreamstone: currency;~~ *Superseded on currency by User decision, Oct 18, 2026, 3:48 PM CT (via Playtest Feedback): the currency is Dreamage, and the Dreamstone is a use item only (section 9.2).* Drops: Factory 1, Palace 2, Labyrinth 3, Nightmare 4 (L137). Whether these become Dreamage drops is open.
- Memory shard: puzzle and Synthesis (L138).
- Iron rod: story weapon from the graveyard, power 1.3, no sell (L139; also L116, L285).
- Eco suit: waking armor in name only, +2 DEF, no dream bonus (L140).
- Chocolate (Lily): ~~clears Shaken (L142)~~ (canon text at L142; no longer applies). New effect: if the player accepts the chocolate, Lily's affinity goes up (User decision, Oct 25 2026 11:37 AM CT (direct); user's words: "Make her chocolate give a boost to their relationship if player chooses to accept it"). ~~Amount **Open**; Proposal (GDD author): **+7** (`WCD_Dialogue_Spec.md` L8). Declining **Open**; Proposal (GDD author): 0, no penalty.~~ **+5 if accepted, −5 if rejected (User decision, Oct 25 2026 11:41 AM CT (direct); user's words: "For lily, Positive 5 if you accept negative 5 if you reject.")**. DE: +25% max DE refill kept (User decision, Oct 25 2026 11:42 AM CT (direct); user's words: "Yeah keep the refill"); at Alex's max DE 78 that is 19.5, rounded half up to 20. **Timing (per Story Editor relay / Canon Rulings L142, Nov 1, 2026): it is offered once, after her first date (the first date is scene 3 per the §4 table; scene 66 is its offer scene). The mechanics above (+5 / −5, +25% max DE at runtime, no Shaken) are unchanged. The scene quote is "Chocolate makes everything better. Well, not everything, but, like, 60% of things." (`WCD_Story_Prose.txt` L2866).**
- Necklace (Sarah): +5 Willpower in the Judge phase (L143). *Rewired: +5 Willpower (merged stat, 11:00 AM CT), matching canon L143; the canon file is unchanged.*
- No item sells for waking money; shops do not buy dream loot (L143).
- Item command: shard, chocolate, necklace; story items cannot be dropped (L303).

### O.6 Conflicts (Appendix K rows 37–42)

- (a) Grok-filled numbers vs. the user's own values: every value in O.1–O.4 is still to be confirmed by the user (row 37).
- (b) Element sets do not match: the build uses Body/Mind/Memory/Dream/Heat; the Unity `Element.cs` (`/workspace/wcd_scan/from_build/extracted/Element.cs` L1–9) is `None, Fire, Ice, Electric, Wind, Physical` (row 38).
- (c) Currency and stones: canon makes Dreamstones currency (L138). This build makes dream coins the currency, the dream stone an escape item and the waking stone a +16 heal; the older React build uses the Dreamstone as a +16 heal (logic.ts L342, as cited in open question 5) (row 39).
- (d) Dream shop: canon L144 says shops do not buy dream loot. The build's stall only sells for dream coins and buys nothing, so it does not break L144. Canon has no line forbidding a dream shop; the "no shop" text is the earlier build's (transcript L345), not this GDD's (no such line found in GDD.md). Remaining tension is only the currency (row 39) (row 40).
- (e) The iron rod, eco suit, necklace, chocolate and memory shard are not in the build list (row 41).
- (f) Canon says defeat costs no loot (L226); the build halves each stack when you fall (transcript L359) (row 42). *Closed: User decision, Oct 25 2026 11:24 AM CT (direct), 50% inventory loss (section 9.5).*

### O.7 Proposal (GDD author): item balance and story acquisition

**Label: every value in O.7 is a Proposal (GDD author)** unless a line cites a file. Nothing here is user-authored or canon. The build values in O.2–O.4 stay as the record and are not replaced. Figures were computed by `/workspace/tmp/itembalance/balance.py` (output `results.json` next to it), not estimated by hand. Inputs: Alex level 1 block and growth (Canon §5, `WCD_Canon_Rulings.md` L106–L107; `WCD_Stats_and_Dungeons.md` B.1–B.2), damage and hit formulas (Canon L110–L117, L247; Stats B.4), Bible normal-enemy scaling (Bible L182–191, as quoted in Stats section D), enemy base lines (Stats section D, from the Enemy Book), Dreamstone drops (Canon L46, L138) and room counts (Canon L261–L265). **Open (inline):** these figures (and the O.8–O.9 tables that reuse the same damage formulas) were computed under Canon L110–111 and have not been recomputed under the Nov 15 2026 12:38 PM CT build damage formula, ATK − 0.45×DEF + 0–2 (section 9.1). Values are not silently recalculated. **Update, User decision, Nov 22 2026 9:03 AM CT (direct):** the scale question is closed (live build scale); the live-scale recompute is still Open, and what it needs is listed in section 9.1, "Live-scale status", items (a)–(g).

Method (Proposal (GDD author); **superseded for the working weapon model** by User decision, Nov 29 2026 3:44 PM CT (via Mechanic Researcher; user's words: "Yeah let's go with that", accepting MR's grid_livescale_1122 §5.1/§6.4 proposals): live flat ATK or INT bonuses, O.7(a) live table): weapons are written as a **power multiplier** in the canon damage line (ATK × power × 100 / (100 + DEF), or INT × power × 100 / (100 + RES) for dream weapons) and a **HIT bonus as a percent of Alex's HIT**. That keeps every bonus proportional to Alex's stats at any level, so no weapon tiers are needed. Canon fixes basic attack at 1.0, the iron rod at 1.3 and the Weave strike at 1.6 (L117); dream weapons sit between 0.9 and 1.25 so the late story rod stays the strongest physical weapon. Expected damage per turn = hit chance (HIT / (HIT + target SPD), clamped 5–95%) × damage. Reference enemies use the Stats-doc proposal that a floor's enemies sit mid-band (Stats section D), with Alex at the same level.

#### O.7(a) Weapons (Proposal (GDD author))

*Superseded (**User decision, Oct 12, 2026** (relayed via Game Master), decision 3: weapons and equipment give bigger stat boosts):* the power and HIT values in this table and the O.7 turns tables below are replaced for balance by O.9(b). Old text kept for the record.

| Weapon | Element | Range | Power / line | HIT bonus | Role | Price (Dreamstones) | Source |
|---|---|---|---|---|---|---|---|
| Dream sword | Body | 1 | 1.10 phys | — | Baseline melee; no weakness | 6 | Stall |
| Dream axe | Body | 1 | 1.25 phys | −10% | Highest dream-weapon damage, worst accuracy | — | Drop |
| Dream spear | Mind | 2 | 1.00 phys | +5% | Reach: hits at 2 without a DE cost | — | Drop |
| Dream gloves | Mind | 1 | 0.95 phys | +15% | Accuracy brawler for high-SPD targets | — | Drop |
| Dream bow | Memory | 3 | 0.90 phys | +10% | Longest reach, lowest power | 8 | Stall |
| Dream staff | Dream | 2 | 0.90 dream (INT vs RES) | — | Basic attack on the dream line; best against high-DEF / low-RES foes; scales with INT | 6 | Stall |
| Dream claws | Heat | 1 | 1.05 phys | +5% | Melee Heat option | — | Drop |
| Dream gun | Heat | 3 | 1.00 phys | +5% | Late ranged all-rounder | 14 | Stall from the Labyrinth |
| Iron rod (canon L117, L140) | none stated in canon | 1 (melee) | 1.3 phys (canon) | — | Story weapon; Disarm drops it to 1.0 (L159) | not sold (canon) | Story |

Element coverage (Proposal (GDD author)): Body = sword, axe; Mind = spear, gloves (the build list had no Mind weapon, O.2) *(sheet-era assignment, superseded: spear and gloves are Body, User decision, Dec 19 2026 ~2:48 PM CT (via Mechanic Researcher; user's words: "Keep spear and gloves as Body, matching live."))*; Memory = bow; Dream = staff; Heat = claws, gun. The 1.25× / 0.8× rule from O.1 is kept unchanged. No source gives any enemy an element from this cycle (Gap 1 below), so the advantage columns show what the rule would do, not which enemy it applies to. Prices are proposed in Dreamstones, the canon currency (L138); if the build's dream coins are kept, read 1 coin = 1 Dreamstone (Appendix K row 39 stays open).

**Supersession (User decision, Nov 29 2026 3:44 PM CT (via Mechanic Researcher; user's words: "Yeah let's go with that", accepting MR's grid_livescale_1122 §5.1/§6.4 proposals)):** weapons use the live model: flat bonuses (weapons flat ATK or INT +3 to +5), not power multipliers. The power-multiplier table above, the O.7 turns tables below, and the O.9(b) multiplier table stay visible as superseded references. Working live **weapon** values (from `grid_livescale_1122.md` §5.1; live `GEAR`, `/workspace/wcd-rc7-city-fix3/src/game/dream.ts` L131–139). Working live **equipment** values are the armor flats at `dream.ts` L140–144 (table in the O.7 gear section).

| Weapon | Element (live) | Range | Flat bonus | HIT | SPD | Price (Dreamage) |
|---|---|---|---|---|---|---|
| Dream sword | body | 1 | +4 ATK | — | — | 12 |
| Dream axe | body | 1 | +5 ATK | −1 | — | 14 |
| Dream spear | body | 2 | +3 ATK | 1 | — | 14 |
| Dream gloves | body | 1 | +3 ATK | — | 1 | 10 |
| Dream claws | heat | 1 | +4 ATK | — | 1 | 12 |
| Dream bow | memory | 3 | +3 ATK | 3 | — | 16 |
| Dream gun | heat | 3 | +4 ATK | 1 | — | 18 |
| Dream staff | dream | 2 | +4 INT | — | — | 14 |

~~**Still Open (not decided in §5.1):**~~ the sheet-era O.7/O.9 tables call the spear and gloves Mind; the live list has them as Body (and the claws and gun as Heat, the bow as Memory). `grid_livescale_1122.md` §5.1 marks that element assignment as "Open (not changed here)." The live elements are shown in the table as the live list~~, not as a closed ruling~~. **Closed (User decision, Dec 19 2026 ~2:48 PM CT (via Mechanic Researcher; user's words: "Keep spear and gloves as Body, matching live.")):** spear and gloves are **Body** (`dream.ts` L134, L138). The sheet-era Mind labels (O.7(a) table above, O.9(a) and O.9(b) tables) stay visible as superseded references. **Open (inline):** with no Mind weapon, Memory foes have no ×1.25 weapon counter, and enemy elements (live book vs O.8(a)) are a separate open item (`wcd_open_mechanics_options_1219.md` §2).

**Factory: Alex L3 vs Gearling L3** (computed; enemy HP 136.0, DEF 12.4, RES 12.4, SPD 30.2):

| Weapon | Hit % | Dmg per hit | Dmg/turn neutral | ×1.25 | ×0.8 | Turns to break |
|---|---|---|---|---|---|---|
| Basic attack (canon) | 72.1 | 14.2 | 10.3 | — | — | 13.3 |
| Dream sword | 72.1 | 15.7 | 11.3 | 14.1 | 9.0 | 12.1 |
| Dream axe | 69.9 | 17.8 | 12.4 | 15.5 | 9.9 | 10.9 |
| Dream spear | 73.0 | 14.2 | 10.4 | 13.0 | 8.3 | 13.1 |
| Dream gloves | 74.8 | 13.5 | 10.1 | 12.6 | 8.1 | 13.4 |
| Dream bow | 73.9 | 12.8 | 9.5 | 11.8 | 7.6 | 14.4 |
| Dream staff | 72.1 | 14.4 | 10.4 | 13.0 | 8.3 | 13.1 |
| Dream claws | 73.0 | 14.9 | 10.9 | 13.6 | 8.7 | 12.5 |
| Dream gun | 73.0 | 14.2 | 10.4 | 13.0 | 8.3 | 13.1 |
| Iron rod (canon) | 72.1 | 18.5 | 13.3 | — | — | 10.2 |
| Weave strike (canon, 12 DE ref.) | 72.1 | 25.6 | 18.5 | — | — | 7.4 |

**Palace: Alex L9 vs Fragment Warden L9** (computed; enemy HP 249.6, DEF 43.0, RES 25.8, SPD 32.6):

| Weapon | Hit % | Dmg per hit | Dmg/turn neutral | ×1.25 | ×0.8 | Turns to break |
|---|---|---|---|---|---|---|
| Basic attack (canon) | 72.7 | 19.6 | 14.2 | — | — | 17.5 |
| Dream sword | 72.7 | 21.5 | 15.7 | 19.6 | 12.5 | 15.9 |
| Dream axe | 70.6 | 24.5 | 17.3 | 21.6 | 13.8 | 14.4 |
| Dream spear | 73.7 | 19.6 | 14.4 | 18.0 | 11.5 | 17.3 |
| Dream gloves | 75.4 | 18.6 | 14.0 | 17.5 | 11.2 | 17.8 |
| Dream bow | 74.6 | 17.6 | 13.1 | 16.4 | 10.5 | 19.0 |
| Dream staff | 72.7 | 21.5 | 15.6 | 19.5 | 12.5 | 16.0 |
| Dream claws | 73.7 | 20.6 | 15.2 | 18.9 | 12.1 | 16.5 |
| Dream gun | 73.7 | 19.6 | 14.4 | 18.0 | 11.5 | 17.3 |
| Iron rod (canon) | 72.7 | 25.5 | 18.5 | — | — | 13.5 |
| Weave strike (canon, 12 DE ref.) | 72.7 | 38.2 | 27.8 | — | — | 9.0 |

**Labyrinth: Alex L15 vs Maze Walker L15** (computed; enemy HP 392.0, DEF 44.0, RES 44.0, SPD 61.5):

| Weapon | Hit % | Dmg per hit | Dmg/turn neutral | ×1.25 | ×0.8 | Turns to break |
|---|---|---|---|---|---|---|
| Basic attack (canon) | 61.0 | 27.8 | 16.9 | — | — | 23.2 |
| Dream sword | 61.0 | 30.6 | 18.6 | 23.3 | 14.9 | 21.0 |
| Dream axe | 58.4 | 34.7 | 20.3 | 25.4 | 16.2 | 19.3 |
| Dream spear | 62.1 | 27.8 | 17.3 | 21.6 | 13.8 | 22.7 |
| Dream gloves | 64.2 | 26.4 | 16.9 | 21.2 | 13.6 | 23.1 |
| Dream bow | 63.2 | 25.0 | 15.8 | 19.7 | 12.6 | 24.8 |
| Dream staff | 61.0 | 26.3 | 16.0 | 20.0 | 12.8 | 24.5 |
| Dream claws | 62.1 | 29.2 | 18.1 | 22.6 | 14.5 | 21.6 |
| Dream gun | 62.1 | 27.8 | 17.3 | 21.6 | 13.8 | 22.7 |
| Iron rod (canon) | 61.0 | 36.1 | 22.0 | — | — | 17.8 |
| Weave strike (canon, 12 DE ref.) | 61.0 | 46.7 | 28.4 | — | — | 13.8 |

**Death chain: Alex L26 vs Umbra Knight L26** (computed; enemy HP 1236.0, DEF 154.0, RES 92.4, SPD 42.3):

| Weapon | Hit % | Dmg per hit | Dmg/turn neutral | ×1.25 | ×0.8 | Turns to break |
|---|---|---|---|---|---|---|
| Basic attack (canon) | 72.7 | 24.4 | 17.7 | — | — | 69.7 |
| Dream sword | 72.7 | 26.9 | 19.5 | 24.4 | 15.6 | 63.3 |
| Dream axe | 70.5 | 30.5 | 21.5 | 26.9 | 17.2 | 57.4 |
| Dream spear | 73.6 | 24.4 | 18.0 | 22.5 | 14.4 | 68.8 |
| Dream gloves | 75.4 | 23.2 | 17.5 | 21.8 | 14.0 | 70.7 |
| Dream bow | 74.5 | 22.0 | 16.4 | 20.5 | 13.1 | 75.5 |
| Dream staff | 72.7 | 29.9 | 21.8 | 27.2 | 17.4 | 56.8 |
| Dream claws | 73.6 | 25.6 | 18.9 | 23.6 | 15.1 | 65.5 |
| Dream gun | 73.6 | 24.4 | 18.0 | 22.5 | 14.4 | 68.8 |
| Iron rod (canon) | 72.7 | 31.7 | 23.1 | — | — | 53.6 |
| Weave strike (canon, 12 DE ref.) | 72.7 | 53.2 | 38.7 | — | — | 32.0 |

Reading the math (Proposal (GDD author)): at neutral, dream weapons stay within about −8% to +20% of the basic attack and below the iron rod; an element advantage (×1.25) lifts any of them above the rod, which is the reason to carry a second element. The staff gains ground as enemy DEF rises (best dream weapon against the Umbra Knight, DEF 154 vs RES 92). Range-2/3 weapons pay for reach with power. The Weave strike stays the strongest single hit, paid with DE (Canon L117–L118).

Speed bonuses dropped (Proposal (GDD author)): the build gave gloves, claws and boots "+1 speed". SPD is evasion only (Canon L246). Computed: +10% SPD moves a level-6 Gearling's hit chance on Alex from 87.7% to 86.6%, and a level-18 Maze Walker's from 89.1% to 88.1%, so gloves and claws get HIT instead; boots keep a small flat SPD only beside +1 MOV.

*Superseded (**User decision, Oct 12, 2026** (relayed via Game Master), decision 3):* the T1/T2 values in the gear table below are replaced by O.9(c). Old text kept for the record.

**Gear (Proposal (GDD author)): flat DEF/RES by tier.** *Note (User decision, Oct 25 2026 9:26 AM CT (via Game Master), meaning per Game Master's relay): gear scales with the new stats; the exact formula is open, and this flat proposal is pending review against that rule.* A percent of base DEF is too weak on this scale: computed, a coat worth +15% of Alex's DEF cuts physical damage by 2.2% at level 6 and 3.8% at level 18. Flat values do matter, so gear uses two tiers: T1 from the stall (Factory/Palace), T2 as a stall reinforce from the Labyrinth on (6 Dreamstones per piece).

**Gear scaling formula (Game Master ruling: GM reads the user's 9:26 AM CT 'Yes, both' as approving x1.3; ~~Proposal (GDD author), pending the user~~; not a direct user decision).** ~~Under the decided rule that gear scales with the new stats (User decision, Oct 25 2026 9:26 AM CT (via Game Master), meaning per Game Master's relay), each piece's flat bonus is ×1.3, matching the +30% stats.~~ **Superseded as the working gear rule (User decision, Nov 29 2026 3:44 PM CT (via Mechanic Researcher; user's words: "Yeah let's go with that", accepting MR's grid_livescale_1122 §5.1/§6.4 proposals)):** equipment uses the live flat `GEAR` bonuses below, not O.9(c)×1.3. The ×1.3 table stays visible as a superseded reference. Live values (`/workspace/wcd-rc7-city-fix3/src/game/dream.ts` L140–144; comment at L130 notes these `GEAR` stats were already written ×1.3 in the live tree). Wraps `res: 1` is applied to Willpower (`logic.ts` L508). Live `GEAR` has no T2 armor pieces; no T2 values are invented here. Later: small T2 armor (+1 per piece) approved as a direction, final values and prices pending the full-run sim and Game Master review (User decision, Dec 19 2026 ~2:48 PM CT (via Mechanic Researcher; user's words: "Add the small T2 armor (+1 per piece) after running a full-run sim.")). The eco suit is not in live `GEAR` and stays the canon DEF +2 (waking only).

**Working live equipment (User decision, Nov 29 2026 3:44 PM CT):**

| Piece | Slot | Live flat bonus | Price (Dreamage) | Cite |
|---|---|---|---|---|
| Cap | Head | DEF +1 | 8 | `dream.ts` L140 |
| Coat | Chest | DEF +3 | 12 | `dream.ts` L141 |
| Wraps | Arms | RES +1 (applied to Willpower: `logic.ts` L508, `willpower: … + gear.res`) | 8 | `dream.ts` L142 |
| Trousers | Legs | DEF +1 | 8 | `dream.ts` L143 |
| Boots | Feet | MOV +1, SPD +1 | 10 | `dream.ts` L144 |

Base values for the superseded ×1.3 table below: the then-locked O.9(c) values (L2527–2531), since the O.7 T1/T2 values in the later flat table are superseded (L2162); old O.7 values are in L2192–2196. Values are unrounded; ~~rounding follows the open stat-rounding rule~~ rounding is now nearest whole number (User decision, Oct 25 2026 10:21 AM CT (via Game Master)); rounded column added. This ×1.3 table is a superseded reference.

| Piece | T1: O.9(c) → ×1.3 | T2: O.9(c) → ×1.3 | Rounded T1 / T2 (10:21 AM CT rule; formula decided per Game Master ruling: GM reads the user's 9:26 AM CT 'Yes, both' as approving x1.3) |
|---|---|---|---|
| Cap | DEF +6, Willpower +6 → DEF +7.8, Willpower +7.8 | DEF +12, Willpower +12 → DEF +15.6, Willpower +15.6 | 8 / 16 |
| Coat | DEF +15 → DEF +19.5 | DEF +30 → DEF +39 | 20 / 39 |
| Wraps | Willpower +15 → Willpower +19.5 | Willpower +30 → Willpower +39 | 20 / 39 |
| Trousers | DEF +8 → DEF +10.4 | DEF +16 → DEF +20.8 | 10 / 21 |
| Boots | MOV +1, SPD +4 → MOV +1, SPD +5.2 | MOV +1, SPD +8 → MOV +1, SPD +10.4 | SPD 5 / 10 (MOV +1) |

MOV is not a % stat and stays unchanged (Proposal (GDD author)): the build's boots +1 MOV (`dream.ts` L143) and the MOV cap of 6 (`dream.ts` L417) are untouched. The eco suit (waking only, canon DEF +2, L141) is not dream gear and is not scaled.

| Piece | Slot | T1 | T2 | Price T1 (Dreamstones) | Source |
|---|---|---|---|---|---|
| Cap | Head | DEF +3, RES +3 | DEF +6, RES +6 | 3 | Stall |
| Coat | Chest | DEF +8 | DEF +16 | 5 | Stall |
| Wraps | Arms | RES +8 | RES +16 | — | Drop |
| Trousers | Legs | DEF +4 | DEF +8 | — | Drop |
| Boots | Feet | MOV +1, SPD +2 | MOV +1, SPD +4 | 5 | Stall |
| Eco suit (canon L141) | waking only | DEF +2 (canon), no dream bonus | — | not sold | Story |

Computed effect of the full T1 set at level 6 against a level-6 Gearling: physical hit 26.2 → 23.2 (−11.3%), dream hit 19.7 → 18.0 (−8.6%), expected physical damage per enemy turn 23.0 → 20.0 (−12.8%). Full T2 set at level 18 against a level-18 Maze Walker: physical 38.7 → 31.7 (−18.1%), dream 48.3 → 41.6 (−14.0%), expected per turn −19.7%. Canon's eco suit (+2 DEF) would cut only 1.3% at level 30, which fits canon's "armor in name only" (L141). Boots MOV +1 stacks with the Dexterity skill (Canon L132); Proposal: cap MOV at 6.

**Economy check (computed; per-victory reading of Canon L46 + L138 is a Proposal (GDD author)).** One Dreamstone per victory (L46), scaled by realm (1/2/3/4, L138), times the canon encounter rooms (L261–L265; a boss room counts once):

| Realm | Encounter rooms | Stones per victory | Income | Optional side rooms (max, if all stones) | Running total |
|---|---|---|---|---|---|
| Factory | 14 | 1 | 14 | 4 | 14 |
| Palace | 13 | 2 | 26 | 8 | 40 |
| Labyrinth | 16 | 3 | 48 | 15 | 88 |
| Nightmare A | 21 | 4 | 84 | 28 | 172 |
| Death chain | 11 | 4 | 44 | 16 | 216 |

Price fit: a Factory run earns 14 (up to 18 with side rooms). A starter kit of sword + coat + cap + 2 dream food costs 18, so it is affordable only by the Palace, when the stall opens (O.7(c)). The gun (14) and four T2 reinforces (24) cost 38 of the Labyrinth's 48. Floors do not reset after a clear (Canon L226), so these totals are a hard budget with no grinding; Nightmare-era income (128) far exceeds the price list, which is fine because the late game buys only consumables. Shops never buy dream loot (L144), so no sell prices are given.

#### O.7(b) Consumables as percentages (Proposal (GDD author))

| Item | Effect (Proposal) | Price | Why |
|---|---|---|---|
| Dream food | Restores 10% max HP and 15% max DE (**User decision, Oct 25 2026 9:26 AM CT (via Game Master)**, meaning per Game Master's relay; price still a proposal) | 2 | Equals the build's +12 HP / +6 DE at level 1 (12/120, 6/40) and keeps pace with growth |
| ~~Waking stone~~ | ~~Restores 20% max HP~~ Struck as a Proposal (GDD author), pending the user: merge the waking stone into the Dreamstone. The user ruled only that the Dreamstone does not heal HP (Oct 18, 2026); whether a separate HP consumable stays is open. Kept for the record. | 4 | The build's +16 is 13.3% at level 1 and only 2.5% at level 30; 20% keeps it the stronger, pricier heal. Canon Heal over time is 6% max HP × 3 turns = 18% (L163), so 20% in one action is the same order  **Update: the user kept the waking stone as an item (Oct 18, 2026, 4:17 PM CT); merge withdrawn; heals 20% of health (User decision, Oct 18, 2026, 4:31 PM CT (direct, in my chat)).** |
| Chocolate (Lily) | ~~Clears Shaken (canon L142)~~ **Affinity boost with Lily if accepted (User decision, Oct 25 2026 11:37 AM CT (direct)); ~~amount Open, Proposal (GDD author) +7; declining Open, Proposal (GDD author) 0~~ **+5 if accepted, −5 if rejected (User decision, Oct 25 2026 11:41 AM CT (direct); user's words: "For lily, Positive 5 if you accept negative 5 if you reject.")**.** ~~plus restores 25% max DE~~ **Restores 25% max DE** (~~DE part kept as a Proposal (GDD author); whether it stays is **Open**~~ closed: +25% max DE refill kept (User decision, Oct 25 2026 11:42 AM CT (direct); user's words: "Yeah keep the refill"); at Alex's max DE 78 that is 19.5, rounded half up to 20) | not sold; story | ~~Shaken blocks weaving (L26), so the DE top-up rewards using it in the dream~~ (Shaken no longer exists in play); Proposal: single use |
| Memory shard | Puzzle key and Synthesis input (canon L122, L139); no % effect | not sold | Canon already gives it a cost role |
| Necklace (Sarah) | +5 Willpower in the Judge phase (canon L143); kept flat; *+5 Willpower (merged stat, 11:00 AM CT; matches canon)* | not sold | +5 is 15.2% of Willpower at level 24, 13.2% at level 29 (computed), already proportionate |
| Dream stone (build escape item, O.4) | No proposal value | — | Canon has no flee and only two exits (L27); keep as record pending K rows 11 and 39 |

Resulting restores (computed). *Superseded (User decision, Oct 12, 2026):* this table uses the canon Alex block (HP 120 +18/level, DE 40 +4/level); under Option C Alex is HP 200 +25, DE 60 +6 (section 9.1). Kept for the record; not recomputed here.

| Alex level (act) | Max HP | Max DE | Dream food HP / DE | Waking stone HP | Chocolate DE |
|---|---|---|---|---|---|
| 1 (Act II start, scene 38; Act I has no fights) | 120 | 40 | 12.0 / 6.0 | 24.0 | 10.0 |
| 6 (end of Factory, Act II) | 210 | 60 | 21.0 / 9.0 | 42.0 | 15.0 |
| 12 (end of Palace, Act II) | 318 | 84 | 31.8 / 12.6 | 63.6 | 21.0 |
| 18 (end of Labyrinth) | 426 | 108 | 42.6 / 16.2 | 85.2 | 27.0 |
| 24 (Nightmare women) | 534 | 132 | 53.4 / 19.8 | 106.8 | 33.0 |
| 30 (cap, Death) | 642 | 156 | 64.2 / 23.4 | 128.4 | 39.0 |

#### O.7(c) Story acquisition (scene numbers are the 293 list, `WCD_Scene_List_293.txt` (renumbered Oct 18); beats-file lines use the old number in brackets where it differs)

**Sourced** (a file names the scene):

| Item | Scene | Citation | Note |
|---|---|---|---|
| Lily's chocolate | 66 Coffee-shop bench — Lily finds Alex | Scene list L72; Beats L405, L408 ("She comforts him with chocolate"); effect ~~Canon L142~~ affinity boost if accepted (User decision, Oct 25 2026 11:37 AM CT (direct)); +5 accept / −5 reject (User decision, Oct 25 2026 11:41 AM CT (direct)); +25% max DE refill kept (User decision, Oct 25 2026 11:42 AM CT (direct); user's words: "Yeah keep the refill"); at Alex's max DE 78 that is 19.5, rounded half up to 20; **offered once, after her first date (per Story Editor relay / Canon Rulings L142; `WCD_Canon_Rulings.md` L142; Nov 1 relay, mechanics unchanged)**; scene 66 text: Beats L405–408, prose L2863–2905, line "Chocolate makes everything better. Well, not everything, but, like, 60% of things." (L2866) | Act II |
| Sarah's necklace | 174 Alex's basement — Sarah's necklace | Scene list L180; Beats L1093, L1096; effect Canon L143 | Act VII; used in the Judge phase, scenes 244–247 (scene list L250–L253) |
| Alexa as a stone (the build's "warm stone") | 38 crossroads (talking stone introduces herself); 46 Parents' basement — Awakening (she follows him back as a glowing stone) | Scene list L44, L52; Beats L240, L288; Canon L54 (enters the waking world at 46) | The build's drawer pickup before scene 38 (GDD L179, Appendix M.6 row 3) is earlier than the source |
| Eco suit (and cane) | 270 Amber's house — The surprise outfit [beats 269] | Scene list L276; Beats L1687, L1690; worn at 277 [beats 276], Beats L1732; Bible L258 ("the eco suit after it is gifted") | Act X, after the last fight, so its +2 DEF (L140) never applies in a fight (Gap 3) |
| Iron rod (realm only) | Graveyard, scenes 230–236 [beats 229–235] | Canon L140 ("from the graveyard"), L299 ("dimmed until the graveyard grants it"); first use 235 [beats 234], Beats L1472; scales 247 [beats 246], Beats L1544 | No line names the exact grant scene; see proposal below |
| Dreamstone (realm only) | Every dream victory; side rooms | Canon L46, L138, L227, L267 | No line names the first one; see proposal below |
| Memory shard (realm only) | Any floor side room | Canon L227, L267 | Scene 70 [beats L432] shows memories as floating shards, which is scenery, not a pickup |

**Proposed** (Proposal (GDD author); no source names the scene):

| Item | Proposed scene | One-line reason |
|---|---|---|
| Iron rod | 230 Graveyard — Death's realm (scene list L235) | First graveyard scene, so the rod is lit on the wheel for every graveyard room before the scythe at 235 |
| First Dreamstone | 39 Path toward the Dream Factory: first victory on Factory floor 1 ("path", Canon L221; rooms 0, 2, 1) | Canon pays one per victory; floor 1's first fight room is the first victory |
| First memory shard | 71 Memory chamber — The first memories: Palace floor-2 side room | Ties the first pickup to the shard imagery at scene 70–71; Synthesis then becomes usable in the Palace |
| Dream stall unlock | 68 Dream World crossroads — Returning to the dream (scene list L74) | First crossroads visit after the Factory, so Factory stones are spent before the Palace and the Factory stays a pure tutorial |
| Gun on the stall; T2 reinforce | Labyrinth entry (first crossroads visit of that realm) | Matches the Labyrinth income (48) |

Drop table (Proposal (GDD author)). Canon side rooms hold only a shard or a Dreamstone (L267) and victory pays XP, a Dreamstone and a journal line (L46), so gear drops are proposed as an extra reward on a floor's last fight room. That is an addition to canon and needs the user's OK.

| Drop | Realm, floor | Reason |
|---|---|---|
| Dream gloves | Factory F2 (entrance hall), last room | Accuracy helps against the Moth (SPD 50) and Bolt Gremlin (SPD 60) |
| Trousers | Factory F3 (machinery hall), last room | Before the mirror floor |
| Dream axe | Factory F4 (mirror floor), room 2 | Damage spike before the Mirror Self / Real Alex |
| Wraps (RES) | Palace F2 (Hall of Memories), last room | Palace enemies lean on INT (Memory Keeper, Timekeeper INT 50) |
| Dream spear | ~~Palace F3 (forgotten corridor), last room~~ *Superseded (Proposal (GDD author), O.9(e) revision 3, Oct 12, 2026): now ~~Factory F3 (machinery hall), R5 (last room)~~ (superseded by O.9(e) addendum (b)) → **Factory F2 (entrance hall), R4 (last room)**, alongside the gloves.* Old text kept. **User decision, Oct 13, 2026 (locked).** | Reach for the Puppetmaster floor (old reason); new reason: gives the Factory an area Weaving (Thought Lance, line 3) for F4, O.9(e) |
| Dream claws | **Factory F3 (machinery hall), first fight room** (moved from Labyrinth F2, Proposal (GDD author), O.8(h)) | Early Body counter: Cog Titan and the other Factory/Palace Body enemies get a Heat weapon when met; the gun stays the Labyrinth's ranged Heat option |

Gaps (O.7):

1. No source assigns Body/Mind/Memory/Dream/Heat to any enemy or boss, so element advantage cannot be placed yet; the Unity build uses another element set (K row 38). **Closed as a proposal (Oct 12, 2026): elements for all 40 enemies and the story bosses are proposed in O.8.**
2. At the canon scale with Bible scaling, ordinary fights are long (13 turns to break a level-3 Gearling with a basic attack; about 70 for a level-26 Umbra Knight). That is a stat-scale issue outside items; weapons alone cannot fix it. **Resolved by user decision (Oct 12, 2026): Option C (Mirror-rev2 Option A Alex, enemy HP ×0.6; section 9.1); recomputed turns in O.8(i).**
3. The eco suit arrives at scene 270, after the last fight, so its canon +2 DEF has no use in play. **Resolved by user decision (Oct 12, 2026): the right ending unlocks New Game Plus and the eco suit carries over (O.8(f)); which ending is still to be confirmed.**
4. Whether the 1/2/3/4 Dreamstone drop (L137) is per victory or per realm is not stated; the economy table assumes per victory.
5. The build's dream stone (escape) conflicts with canon's no-flee rule (L27); no value proposed.
6. Waking stone and dream food are build items; canon names neither (K row 39).

### O.8 Enemy and boss elements (Proposal (GDD author), requested by the user Oct 12)

**Label:** every element below is a **Proposal (GDD author)**, made because the user asked on Oct 12, 2026 for elements to be determined logically for all enemies, the enemy book and the story bosses. No source gives any enemy a Body/Mind/Memory/Dream/Heat element; canon, the enemy book, the bosses sheet and the specials sheet are unchanged. Reasons come from each entry's name, look, behavior or special. Rule (O.1): an enemy of element X takes 1.25× from the element that beats X and 0.8× from the element X beats. Fixed sheet traits (Forge Sentinel fire immunity, Black-Eye Alex light weakness, reflects) stay as written on top of the element.

Weakness / resistance by enemy element (from O.1 and the O.7(a) weapon elements): Body: weak to Heat (claws, gun), resists Mind (spear, gloves). Mind: weak to Body (sword, axe), resists Memory (bow). Memory: weak to Mind (spear, gloves), resists Dream (staff). Dream: weak to Memory (bow), resists Heat (claws, gun). Heat: weak to Dream (staff), resists Body (sword, axe). The iron rod has no element, so it is always neutral. *Note (User decision, Dec 19 2026 ~2:48 PM CT (via Mechanic Researcher; user's words: "Keep spear and gloves as Body, matching live.")):* spear and gloves are **Body**, so the "Mind (spear, gloves)" entries in O.8 are the sheet-era assignment, kept visible as superseded references. **Open (inline):** Memory foes then have no ×1.25 weapon counter, and whether O.8(a) or the live book gives enemy elements is a separate open item.

#### O.8(a) Enemy book, 40 enemies (Proposal (GDD author))

| Realm | Enemy | Element | Weak to | Reason | Source |
|---|---|---|---|---|---|
| Dream Factory | Gearling | Heat | Dream (staff) | Book says "weak to magic" (L10); Heat makes the staff, the only magic-line weapon, its counter | WCD_Enemy_Book.txt L6–10 |
| Dream Factory | Smoke Wraith | Heat | Dream (staff) | Smoke, Smog and poison are combustion by-products | WCD_Enemy_Book.txt L12–16; WCD_Specials_and_Status.txt L2 |
| Dream Factory | Cog Titan | Body | Heat (claws, gun) | Massive robot, slow but devastating physical hitter | WCD_Enemy_Book.txt L18–22; WCD_Specials_and_Status.txt L3 |
| Dream Factory | Wireling | Mind | Body (sword, axe) | Sparking wires read as nerves; "weak to physical attacks" (L28) fits Body beats Mind | WCD_Enemy_Book.txt L24–28; WCD_Specials_and_Status.txt L4 |
| Dream Factory | Holo-Worker | Mind | Body (sword, axe) | Illusions and fake copies are tricks on the mind | WCD_Enemy_Book.txt L30–34; WCD_Specials_and_Status.txt L5 |
| Dream Factory | Forge Sentinel | Heat | Dream (staff) | Flaming automaton, AoE fire, immune to fire (immunity kept as written) | WCD_Enemy_Book.txt L36–40; WCD_Specials_and_Status.txt L6 |
| Dream Factory | Dream Smelter | Heat | Dream (staff) | Furnace; "weak to cold" (L46) maps to Dream in the proposed Element.cs mapping | WCD_Enemy_Book.txt L42–46 |
| Dream Factory | Steelwing Moth | Body | Heat (claws, gun) | Steel body, razor wings, physical wing shards | WCD_Enemy_Book.txt L48–52; WCD_Specials_and_Status.txt L8 |
| Dream Factory | Bolt Gremlin | Body | Heat (claws, gun) | Bolts and wires; hands-on Disarm/Steal | WCD_Enemy_Book.txt L54–58; WCD_Specials_and_Status.txt L9 |
| Dream Factory | Overseer Drone | Mind | Body (sword, axe) | Scanning lenses, detection and ally buffs; "weak to disruption magic" (L64) | WCD_Enemy_Book.txt L60–64; WCD_Specials_and_Status.txt L10 |
| Memory Palace | Fragment Warden | Body | Heat (claws, gun) | Glass-shard knight; reflects physical damage, so its Heat counter still pays the reflect | WCD_Enemy_Book.txt L71–75; WCD_Specials_and_Status.txt L11 |
| Memory Palace | Faded Figure | Memory | Mind (spear, gloves) | Blurred features of a fading memory; erases buffs | WCD_Enemy_Book.txt L77–81; WCD_Specials_and_Status.txt L13–14 |
| Memory Palace | Timekeeper Apparition | Memory | Mind (spear, gloves) | Clock of the past; nullifies the first attack | WCD_Enemy_Book.txt L83–87; WCD_Specials_and_Status.txt L15 |
| Memory Palace | Echo Lurker | Dream | Memory (bow) | Shadow that dreams your own attacks back at half strength | WCD_Enemy_Book.txt L88–92; WCD_Specials_and_Status.txt L17 |
| Memory Palace | Memory Phantasm | Memory | Mind (spear, gloves) | Distorted photograph | WCD_Enemy_Book.txt L94–98; WCD_Specials_and_Status.txt L18 |
| Memory Palace | Paper Sentinel | Body | Heat (claws, gun) | "Burns easily" (L104) fits Heat beats Body; paper-cut bleeding is physical | WCD_Enemy_Book.txt L100–105; WCD_Specials_and_Status.txt L19 |
| Memory Palace | Shattered Ideal | Body | Heat (claws, gun) | Golden statue, DEF 50, "resistant to magic" (L111) | WCD_Enemy_Book.txt L107–111; WCD_Specials_and_Status.txt L20 |
| Memory Palace | Memory Keeper | Memory | Mind (spear, gloves) | Librarian of memories; summons lost memories | WCD_Enemy_Book.txt L113–117; WCD_Specials_and_Status.txt L21 |
| Memory Palace | Repressed Guardian | Dream | Memory (bow) | Repressed material that surfaces only in dreams; chains drag you in | WCD_Enemy_Book.txt L119–123; WCD_Specials_and_Status.txt L22 |
| Memory Palace | Nostalgia Sprite | Dream | Memory (bow) | Colour-shifting fairy; nostalgia as a soft dream | WCD_Enemy_Book.txt L125–128 |
| Subconscious Labyrinth | Maze Walker | Mind | Body (sword, axe) | Body etched with the labyrinth of thought; barrier traps | WCD_Enemy_Book.txt L134–140; WCD_Specials_and_Status.txt L23 |
| Subconscious Labyrinth | Thought Devourer | Mind | Body (sword, axe) | Floating brain; INT Drain | WCD_Enemy_Book.txt L142–146; WCD_Specials_and_Status.txt L24 |
| Subconscious Labyrinth | Fragmented Mind | Mind | Body (sword, axe) | Name; reflects magic, so the physical Body counter avoids the reflect | WCD_Enemy_Book.txt L148–152; WCD_Specials_and_Status.txt L11 |
| Subconscious Labyrinth | Memory Spider | Body | Heat (claws, gun) | "Weak to fire attacks" (L158) wins over the name: Heat beats Body | WCD_Enemy_Book.txt L154–158; WCD_Specials_and_Status.txt L26 |
| Subconscious Labyrinth | Lost Shadow | Dream | Memory (bow) | Shadow that flickers like a faulty light; dream-dark HP absorb | WCD_Enemy_Book.txt L160–164; WCD_Specials_and_Status.txt L27 |
| Subconscious Labyrinth | Ego Shield | Body | Heat (claws, gun) | Golden statue, DEF 40, invulnerability shell | WCD_Enemy_Book.txt L166–170; WCD_Specials_and_Status.txt L28 |
| Subconscious Labyrinth | Dream Weaver | Dream | Memory (bow) | Name; stitches the air, revives | WCD_Enemy_Book.txt L172–177; WCD_Specials_and_Status.txt L29 |
| Subconscious Labyrinth | Mind Maw | Mind | Body (sword, axe) | Name; "Mental Grip" | WCD_Enemy_Book.txt L179–184; WCD_Specials_and_Status.txt L30 |
| Subconscious Labyrinth | Flicker Phantom | Dream | Memory (bow) | Flickers between locations like a dream cut | WCD_Enemy_Book.txt L186–190; WCD_Specials_and_Status.txt L31 |
| Subconscious Labyrinth | Subconscious Soldier | Body | Heat (claws, gun) | Towering rune guardian, DEF 50, physical protector | WCD_Enemy_Book.txt L192–197; WCD_Specials_and_Status.txt L32 |
| Nightmare Realm | Shadow Beast | Dream | Memory (bow) | Shadow wolf fed by dark hits; dark = nightmare = Dream | WCD_Enemy_Book.txt L204–209; WCD_Specials_and_Status.txt L34 |
| Nightmare Realm | Hollow Specter | Memory | Mind (spear, gloves) | Ghost of the dead; life drain and curses | WCD_Enemy_Book.txt L211–215; WCD_Specials_and_Status.txt L36 |
| Nightmare Realm | Nightmare Rider | Heat | Dream (staff) | Flaming horse; "resistant to physical" (L220) fits Heat resisting Body | WCD_Enemy_Book.txt L216–220; WCD_Specials_and_Status.txt L37 |
| Nightmare Realm | Wailing Widow | Memory | Mind (spear, gloves) | Grief and tears for the lost | WCD_Enemy_Book.txt L222–226; WCD_Specials_and_Status.txt L38 |
| Nightmare Realm | Void Serpent | Dream | Memory (bow) | Starry scales; gains SPD from dark moves | WCD_Enemy_Book.txt L228–233; WCD_Specials_and_Status.txt L39 |
| Nightmare Realm | Umbra Knight | Heat | Dream (staff) | Red-slit knight of massive physical damage; Heat resists Body and the staff (dream line) beats its DEF 50 (O.7) | WCD_Enemy_Book.txt L235–239; WCD_Specials_and_Status.txt L41 |
| Nightmare Realm | Creeping Fear | Memory | Mind (spear, gloves) | Skeletal hands of old fears; Fear debuff | WCD_Enemy_Book.txt L241–245; WCD_Specials_and_Status.txt L42 |
| Nightmare Realm | Twilight Stalker | Dream | Memory (bow) | Blends into shadows, purple eyes | WCD_Enemy_Book.txt L247–251; WCD_Specials_and_Status.txt L43 |
| Nightmare Realm | Rift Lurker | Dream | Memory (bow) | Void runes; summons voidlings | WCD_Enemy_Book.txt L253–257; WCD_Specials_and_Status.txt L44 |
| Nightmare Realm | Abyss Titan | Heat | Dream (staff) | Glowing cracks like magma; tremors | WCD_Enemy_Book.txt L259–263; WCD_Specials_and_Status.txt L45 |

#### O.8(b) Per-realm summary (Proposal (GDD author))

| Realm | Mix | Counter weapons that matter | Note |
|---|---|---|---|
| Dream Factory | Heat 4, Body 3, Mind 3 | Heat → Dream (staff); Body → Heat (claws, gun); Mind → Body (sword, axe) | The claws (Heat) drop on Factory F3 (machinery hall, first fight room) per O.8(h) (accepted), so Factory Body enemies such as Cog Titan get a Heat counter when met; the gun stays the Labyrinth's ranged Heat option |
| Memory Palace | Memory 4, Body 3, Dream 3 | Memory → Mind (spear, gloves); Body → Heat (claws, gun); Dream → Memory (bow) | Body foes have a Heat counter here: the claws (Heat) already dropped on Factory F3 per O.8(h) (accepted); the spear (Palace F3 drop) answers the Memory core |
| Subconscious Labyrinth | Mind 4, Body 3, Dream 3 | Mind → Body (sword, axe); Body → Heat (claws, gun); Dream → Memory (bow) | The claws (Heat) are already in hand from the Factory F3 drop per O.8(h) (accepted); the gun (stall) adds a ranged Heat option here |
| Nightmare Realm | Dream 4, Memory 3, Heat 3 | Dream → Memory (bow); Memory → Mind (spear, gloves); Heat → Dream (staff) | The staff's home realm; the bow and gloves/spear split the rest |

Coverage check: all five elements appear in the book (Dream 10, Body 9, Heat 7, Mind 7, Memory 7); each realm uses three. Every weapon element has targets: Heat weapons vs Body (Factory, Palace, Labyrinth), Body weapons vs Mind (Factory, Labyrinth), Mind weapons vs Memory (Palace, Nightmare), the bow vs Dream (Palace, Labyrinth, Nightmare), the staff vs Heat (Factory, Nightmare). The book's own sheet hints agree: Gearling weak to magic → staff; Wireling weak to physical → Body; Memory Spider and Paper Sentinel weak/burn to fire → Heat; Nightmare Rider resists physical → Heat resists Body; Dream Smelter weak to cold → Dream under the mapping in O.8(e).

#### O.8(c) Story bosses (Proposal (GDD author))

| Realm | Boss | Phase: element (reason) | Counter weapon | Source |
|---|---|---|---|---|
| Dream Factory | Mirror Self (The Peanut Gallery) | **Mind** (Fractured selves; Confusion, Buff Erase, accuracy down) | Dream sword/axe (Body). It reflects physical damage (L10–11); the staff is the neutral no-reflect fallback | WCD_Story_Bosses.txt L3–11 |
| Dream Factory | "Real Alex" (The Dominant Self) | P1: **Mind** (Taunts, Fear, INT Drain (L18–19)); P2: **Heat** (Gear-fused body (L16), aggressive melee (L19–20)); P3: **Mind** (Merges with the mirrors (L20–21)) | Sword/axe → staff → sword/axe | WCD_Story_Bosses.txt L13–22 |
| Memory Palace | Conscious Core (Sphere of Regrets) | **Memory** (Sphere of past failures, photographs, regret waves) | Dream spear/gloves (Mind); the win is still acceptance (L34) | WCD_Story_Bosses.txt L27–34 |
| Memory Palace | The Puppetmaster | Strings intact: **Dream** (Ink, puppet strings, Fear (L40–46)); Strings snapped: **Memory** (Low HP: strings snap, memory-fragment minions, vulnerable (L45–47)) | Bow → spear (the spear drop on Palace F3 is already "reach for the Puppetmaster floor", O.7) | WCD_Story_Bosses.txt L39–48 |
| Memory Palace | Lily's Light Form (support) | **none** (Ally; does not attack and is protected (L54–55)) | Not a target | WCD_Story_Bosses.txt L50–55 |
| Subconscious Labyrinth | What-If Alexes: CEO / Musician / Love-Consumed | CEO: **Mind** (Cold corporate mind, INT 185 (L64, L67)); Musician: **Memory** (Fame he once chased, distorted guitar (L65, L68)); Love-Consumed: **Dream** (Living inside someone else's dream (L66, L70)) | Sword/axe on CEO, gloves on Musician (SPD 145), bow on Love-Consumed (DEF 155 is high, but staff is neutral only) | WCD_Story_Bosses.txt L61–74 |
| Subconscious Labyrinth | Black-Eye Alex | **Mind** (Accusing psychological pressure, Fear (L82–84)) | Sword/axe; the sheet's light/flashlight weakness (L82–83) stays separate | WCD_Story_Bosses.txt L77–84 |
| Subconscious Labyrinth | Subconscious Core (Living Maze) | **Mind** (Neural pathways, INT 360 (L87–90)) | Axe (RES 230 > DEF 150, so physical line) | WCD_Story_Bosses.txt L86–93 |
| Nightmare Realm | Nightmare Riley (Camera Horror) | **Heat** (Wires, lens flashes, recording gear (L100–106)) | Staff | WCD_Story_Bosses.txt L99–106 |
| Nightmare Realm | Nightmare Anya (Chained Muse) | **Memory** (Music of the career she lost; chains (L109–115)) | Spear/gloves | WCD_Story_Bosses.txt L108–115 |
| Nightmare Realm | Nightmare Amber (Gilded Ambition) | **Heat** (Molten gold, golden heart (L118–124)) | Staff (RES 130 < DEF 160) | WCD_Story_Bosses.txt L117–124 |
| Nightmare Realm | Nightmare Lily (Porcelain Dependence), scene 184 | **Dream** (Porcelain doll, puppet strings, clones of the player (L127–133)) | Bow (RES 640 rules out the staff) | WCD_Story_Bosses.txt L126–133 |
| Nightmare Realm | Nightmare Jess (Overtrained Monster) | **Body** (Hyper-muscular limbs, boxing gloves, running blades (L136–143)) | Claws/gun | WCD_Story_Bosses.txt L135–143 |
| Nightmare Realm | Nightmare Sarah (Corrupted Justice) | **Heat** (Fiery baton, fiery shockwaves (L146–151)) | Staff (DEF 770 vs RES 350) | WCD_Story_Bosses.txt L145–153 |
| Nightmare Realm | Nightmare Olivia (Fallen Queen) | **Dream** (Crown of dying stars, dark energy (L156–163)) | Bow (RES 760 rules out the staff) | WCD_Story_Bosses.txt L155–163 |
| Final (Death) | Death | P1 Reaper: **Body** (Scythe sweeps, shockwaves; lit braziers weaken it (L170–176)); P2 Ferryman: **Memory** (River of regrets, memory clones (L179–186)); P3 Judge: **Mind** (False accusations, INT Drain (L189–196)); Final Cosmic: **Dream** (Galaxies, warps time and space (L199–206)) | Claws/gun → spear/gloves → sword/axe → bow (four of the five weapon groups; the staff is not a counter here) | WCD_Story_Bosses.txt L169–206 |

Phase shifts are used only where the sheet describes phases or a state change (Real Alex phases 1–3, the Puppetmaster's strings snapping, the What-If trio, Death's four forms). Boss elements cover all five: Body (Jess, Death P1), Mind (Mirror Self, Real Alex P1/P3, CEO, Black-Eye, Subconscious Core, Death P3), Memory (Conscious Core, Puppetmaster P2, Musician, Anya, Death P2), Dream (Puppetmaster P1, Love-Consumed, Lily, Olivia, Death final), Heat (Real Alex P2, Riley, Amber, Sarah). Fights that the sheets win by a non-damage rule (acceptance, rejection, break objects) keep that rule; the element only changes damage.

#### O.8(d) Turns to kill: weakness vs neutral vs resisted (computed, Proposal (GDD author))

*Superseded inputs (User decision, Oct 12, 2026):* this table and O.8(h) use the canon Alex block and full enemy HP. Kept for the record; see O.8(i) for the recompute under Option C.

Computed by `/workspace/tmp/itembalance/elements.py` (a copy of `balance.py` with an element block; output `elements_results.json`). Same inputs as O.7: Alex and enemy at the same level (Factory L3, Palace L9, Labyrinth L15, Nightmare L26), Bible scaling, HIT/(HIT+SPD), O.7(a) weapons. TTK = enemy HP / (hit × damage × element multiplier). "Best" = the fastest weapon in that class. **Open (inline), same as O.7:** this TTK table used the canon divisor formula (Canon L110–111) and has not been recomputed under the Nov 15 2026 12:38 PM CT build formula (section 9.1). **Update, User decision, Nov 22 2026 9:03 AM CT (direct):** the scale question is closed (live build scale); the live-scale recompute is still Open, and what it needs is listed in section 9.1, "Live-scale status", items (a)–(g).

| Realm (level) | Enemy (element) | Best weakness weapon: TTK | Best neutral weapon: TTK | Best resisted weapon: TTK | Iron rod: TTK | Counter available then? |
|---|---|---|---|---|---|---|
| Factory (L3) | Gearling (Heat) | staff 10.5 | claws 12.5 | axe 13.7 | 10.2 | yes |
| Factory (L3) | Wireling (Mind) | axe 14.7 | staff 20.7 | bow 29.9 | 17.0 | yes |
| Factory (L3) | Cog Titan (Body) | claws 33.4 | axe 35.8 | spear 54.7 | 33.9 | yes from Factory F3 on: the claws (Heat) drop on Factory F3 per O.8(h) (accepted) |
| Palace (L9) | Fragment Warden (Body) | claws 13.2 | axe 14.4 | spear 21.6 | 13.5 | yes: the claws (Heat) dropped on Factory F3 per O.8(h) (accepted) |
| Palace (L9) | Memory Keeper (Memory) | spear 12.1 | axe 12.6 | staff 25.0 | 11.8 | yes |
| Palace (L9) | Nostalgia Sprite (Dream) | bow 6.6 | axe 6.6 | claws 9.1 | 6.0 | yes |
| Labyrinth (L15) | Maze Walker (Mind) | axe 15.5 | claws 21.6 | bow 31.0 | 17.8 | yes |
| Labyrinth (L15) | Ego Shield (Body) | claws 24.1 | staff 25.9 | spear 39.6 | 24.6 | yes |
| Labyrinth (L15) | Dream Weaver (Dream) | bow 9.5 | axe 9.1 | claws 12.9 | 8.4 | yes |
| Nightmare (L26) | Umbra Knight (Heat) | staff 45.4 | claws 65.5 | axe 71.8 | 53.6 | yes |
| Nightmare (L26) | Shadow Beast (Dream) | bow 36.8 | axe 36.4 | claws 50.3 | 33.2 | yes |
| Nightmare (L26) | Wailing Widow (Memory) | spear 11.3 | axe 11.8 | staff 33.0 | 11.0 | yes |

Reading (Proposal (GDD author)): a resisted pick costs 10–180% more turns (worst: staff vs Memory, e.g. Wailing Widow 33.0 vs 11.8). A matched weakness cuts turns by 16–31% against Mind and Heat foes (Gearling 10.5 vs 12.5, Wireling 14.7 vs 20.7, Maze Walker 15.5 vs 21.6, Umbra Knight 45.4 vs 65.5), but only 0–9% against Body and Memory foes, and the bow even trails the neutral axe against Dream foes (Dream Weaver 9.5 vs 9.1, Shadow Beast 36.8 vs 36.4), because the counters there (claws 1.05, spear 1.00, bow 0.90) are weaker than the axe (1.25). The iron rod (1.3, no element) is still at or near the best choice in 8 of 12 cases, so it flattens element choice (gap 2 below).

#### O.8(e) Unity `Element.cs` mapping (Proposal (GDD author), Appendix K row 38 stays open)

Proposed one-line mapping: None → none, Physical → Body, Fire → Heat, Ice → Dream (so the Dream Smelter's "weak to cold" points at the staff), Electric → Mind (wires and nerves: Wireling, Overseer Drone), Wind → Memory (what fades and blows away). Not a user decision.

#### O.8(f) New Game Plus and the eco suit (user decision, Oct 12, 2026)

**User decision (Oct 12, 2026, relayed via Game Master):** getting the right ending (one of the 25 endings) unlocks New Game Plus, and the eco suit carries over into it. This resolves O.7 gap 3 (the eco suit arrives at scene 270, after the last fight): its +2 DEF now applies on the NG+ run. **Which ending is "right" is not named in any source:** a search of the docs folder found no "25 endings", no true/right/good ending and no New Game Plus; the Bible says "at least ten" endings on three axes (`WCD_Master_Design_Bible.md` L64–65) and canon only names per-woman 90-affinity ending slides (`WCD_Canon_Rulings.md` L205, L315). ~~**To be confirmed by the user:** which ending unlocks NG+, and the 25-vs-at-least-ten count.~~ **Updated (User decision, Oct 12, 2026):** 25 endings confirmed (section 7.1), superseding Bible L64–65. The "right ending" is presumably TRUE (romance all the women and make the right choice); **pending user confirmation** (K row 44).

**Proposal (GDD author):** the eco suit's +2 DEF (canon L141) is flat, so at Alex level 30 it cuts physical damage by only 1.3% (`balance.py`, `eco_suit_note`). For NG+, scale it to +5% of Alex's DEF with a floor of +2 (about +3 at level 30), still waking only with no dream bonus unless the user changes L141.

#### O.8(g) Gaps (O.8)

1. Every element here is a proposal; no user source assigns one. The user should confirm or replace the 40 + boss assignments.
2. The iron rod (1.3, elementless) is at or near the best weapon in most cases, which weakens the reason to swap elements. **Proposed fix (Oct 12, 2026): "inert iron", 0.85× against every element enemy, power 1.3 kept (O.8(h)); user to confirm.**
3. Heat weapons arrive in the Labyrinth, so 6 Body enemies in the Factory and Palace have no counter when met. **Proposed fix (Oct 12, 2026): claws move to a Factory F3 drop (O.8(h), O.7 drop table); user to confirm the drop, which is itself an addition to canon (O.7(c)).**
4. Reflect specials (Fragment Warden, Mirror Self physical; Fragmented Mind magic) interact with the counter weapon; the reflect share is unset in every source.
5. The sheets' own element words (magic, fire, cold, dark, light) are not the five-element cycle; O.8(e) maps the Unity set only.
6. ~~Which ending unlocks NG+ and the 25-endings count are unconfirmed (O.8(f)).~~ 25 endings decided (User decision, Oct 12, 2026; section 7.1); NG+ on TRUE presumed, pending user confirmation.

#### O.8(h) Iron rod trade-off and early Body counter (Proposal (GDD author), Game Master request Oct 12, 2026)

Computed by `/workspace/tmp/itembalance/elements_fix.py` (extends a copy of `elements.py`; output `elements_fix_results.json`), same 12 reference enemies, levels and formulas as O.8(d). The reflect share (gap 4), NG+ and the ending count (O.8(f)) are unchanged and still open.

**1. Iron rod.** Canon fixes power 1.3 (`WCD_Canon_Rulings.md` L139), so every option keeps 1.3; none is a canon conflict and no Appendix K row is added. Options: **A** "resisted by all": 0.8× against every element enemy (effective 1.04). **B** neutral but HIT −15%. **C** "inert iron": 0.85× against every element enemy (effective 1.105), full 1.3 against elementless targets.

| Enemy (element, level) | Best weakness: TTK | Best neutral: TTK | Rod now | A (0.8×) | B (HIT −15%) | C (0.85×) |
|---|---|---|---|---|---|---|
| Gearling (Heat, L3) | staff 10.5 | claws 12.5 | 10.2 | 12.7 | 10.7 | 12.0 |
| Wireling (Mind, L3) | axe 14.7 | staff 20.7 | 17.0 | 21.3 | 18.0 | 20.1 |
| Cog Titan (Body, L3) | claws 33.4 | axe 35.8 | 33.9 | 42.4 | 34.7 | 39.9 |
| Fragment Warden (Body, L9) | claws 13.2 | axe 14.4 | 13.5 | 16.9 | 14.1 | 15.9 |
| Memory Keeper (Memory, L9) | spear 12.1 | axe 12.6 | 11.8 | 14.8 | 12.3 | 13.9 |
| Nostalgia Sprite (Dream, L9) | bow 6.6 | axe 6.6 | 6.0 | 7.5 | 6.5 | 7.1 |
| Maze Walker (Mind, L15) | axe 15.5 | claws 21.6 | 17.8 | 22.3 | 19.0 | 21.0 |
| Ego Shield (Body, L15) | claws 24.1 | staff 25.9 | 24.6 | 30.7 | 25.3 | 28.9 |
| Dream Weaver (Dream, L15) | bow 9.5 | axe 9.1 | 8.4 | 10.5 | 8.9 | 9.9 |
| Umbra Knight (Heat, L26) | staff 45.4 | claws 65.5 | 53.6 | 67.0 | 56.2 | 63.1 |
| Shadow Beast (Dream, L26) | bow 36.8 | axe 36.4 | 33.2 | 41.5 | 36.0 | 39.1 |
| Wailing Widow (Memory, L26) | spear 11.3 | axe 11.8 | 11.0 | 13.8 | 11.6 | 13.0 |
| **Weakness weapon beats the rod** | | | 6/12 | 12/12 | 9/12 | **12/12** |
| **Rod within 10% of the best neutral weapon** | | | 12/12 | 4/12 | 12/12 | **7/12** |
| **Rod beats the best neutral weapon** | | | 12/12 | 0/12 | 12/12 | **4/12** |

**Recommendation: C, "inert iron".** It is the only option where every matched weapon beats the rod (12/12) while the rod still beats or nearly matches the best neutral pick (7/12 within 10%, best outright in 4 neutral-heavy cases: Gearling, Wireling, Maze Walker, Umbra Knight). A makes the rod a strictly worse neutral (0/12); B leaves it the best neutral everywhere and still beats the bow on all three Dream targets. C keeps the canon 1.3 on the wheel and in the Disarm rule (1.3 → 1.0, L159), and fits canon's "dimmed until the graveyard grants it" (L299) as flavor: the rod is plain iron, not dream-stuff. Note: with the proposed pickup at scene 230 (O.7(c)) the rod is only used in the Death chain, so the Factory–Labyrinth rows show the rule, not play.

**2. Early Body counter (Cog Titan, Factory L3; Fragment Warden, Palace L9).** (a) Move the claws (Heat 1.05, HIT +5%) to a Factory drop. (b) "Hot coal" consumable: the next 3 attacks are Heat; proposed price 2 (dream-food tier), on the stall.

| Target | Axe neutral (today) | Sword neutral | (a) Claws, Heat | (b) Axe + Hot coal | Coals needed (3 attacks each) | Coal cost at 2 |
|---|---|---|---|---|---|---|
| Cog Titan (Body, Factory L3) | 35.8 | 40.1 | 33.4 | 28.6 | 10 | 20 |
| Fragment Warden (Body, Palace L9) | 14.4 | 15.9 | 13.2 | 11.6 | 4 | 8 |

Economy check (O.7(a)): the Factory pays 14 (18 with side rooms), and the stall opens only at scene 68, after the Factory (O.7(c)), so a coal cannot be bought before Cog Titan; one Titan fight would cost 20 stones, more than the whole Factory income, and 8 per Warden fight eats a third of the Palace's 26. Coal TTK is faster only because it stacks Heat on the axe's 1.25, which also undercuts the claws' role.

**Recommendation: (a).** Move the claws to Factory F3 (machinery hall), first fight room; the O.7(c) drop table is updated. It costs no Dreamstones, the gap closes for all 6 Factory and Palace Body enemies, and the Labyrinth keeps the gun (14, stall) as its Heat option. The gain is modest (Cog Titan 33.4 vs 35.8, −7%; Warden 13.2 vs 14.4, −8%), consistent with O.8(d). Hot coal is not added to the stall; the user may still want it as a late, rare consumable. No price changes.

#### O.8(i) Turns to kill recomputed under the user decision (Oct 12, 2026)

Recomputed under the user decision (Option C, section 9.1) by `/workspace/tmp/itembalance/elements_optC.py`, a copy of `elements_fix.py` with only two changes: Alex = Mirror-rev2 Option A (notes.md L253) and TTK × 0.6 for enemy HP (output `elements_optC_results.json`). Same 12 enemies, levels, Bible scaling, weapons and formula as O.8(d)/(h). Like O.7/O.8, TTK ignores enemy damage, skills and multi-enemy rooms, so it is not fight length (Mechanic Researcher's sim is: about 4–5 turns, notes.md L442). **Open (inline), same as O.7:** the shared formula here is still the canon divisor (Canon L110–111); these TTKs have not been recomputed under the Nov 15 2026 12:38 PM CT build formula (section 9.1). **Update, User decision, Nov 22 2026 9:03 AM CT (direct):** the scale question is closed (live build scale); the live-scale recompute is still Open, and what it needs is listed in section 9.1, "Live-scale status", items (a)–(g).

| Enemy (element, level) | Best weakness: old → new | Best neutral: old → new | Rod now: old → new | Rod C (0.85×): old → new |
|---|---|---|---|---|
| Gearling (Heat, L3) | staff 10.5 → 3.5 | claws 12.5 → 3.3 | 10.2 → 2.7 | 12.0 → 3.2 |
| Wireling (Mind, L3) | axe 14.7 → 3.9 | staff 20.7 → claws 5.5 | 17.0 → 4.5 | 20.1 → 5.3 |
| Cog Titan (Body, L3) | claws 33.4 → 8.9 | axe 35.8 → 9.5 | 33.9 → 9.0 | 39.9 → 10.6 |
| Fragment Warden (Body, L9) | claws 13.2 → 3.6 | axe 14.4 → 4.0 | 13.5 → 3.7 | 15.9 → 4.4 |
| Memory Keeper (Memory, L9) | spear 12.1 → 3.4 | axe 12.6 → 3.5 | 11.8 → 3.3 | 13.9 → 3.9 |
| Nostalgia Sprite (Dream, L9) | bow 6.6 → 1.8 | axe 6.6 → 1.8 | 6.0 → 1.6 | 7.1 → 1.9 |
| Maze Walker (Mind, L15) | axe 15.5 → 4.3 | claws 21.6 → 6.0 | 17.8 → 5.0 | 21.0 → 5.8 |
| Ego Shield (Body, L15) | claws 24.1 → 6.8 | staff 25.9 → axe 7.3 | 24.6 → 6.9 | 28.9 → 8.2 |
| Dream Weaver (Dream, L15) | bow 9.5 → 2.7 | axe 9.1 → 2.5 | 8.4 → 2.4 | 9.9 → 2.8 |
| Umbra Knight (Heat, L26) | staff 45.4 → 16.8 | claws 65.5 → 18.5 | 53.6 → 15.2 | 63.1 → 17.8 |
| Shadow Beast (Dream, L26) | bow 36.8 → 10.2 | axe 36.4 → 10.0 | 33.2 → 9.2 | 39.1 → 10.8 |
| Wailing Widow (Memory, L26) | spear 11.3 → 3.2 | axe 11.8 → 3.3 | 11.0 → 3.1 | 13.0 → 3.7 |

Reading: turns fall to about 26–37% of the old figures. Under rod option C the weakness weapon still beats the rod 12/12 (old 12/12), the rod is within 10% of the best neutral 7/12 and beats it 4/12 (unchanged). One change: at L3 the Gearling's staff weakness (3.5) now trails the neutral claws (3.3), because Option A's INT (26) grows more slowly than ATK (28). Early Body counter: Cog Titan claws 8.9 vs axe 9.5, Fragment Warden 3.6 vs 4.0 (O.8(h) recommendation unchanged). Cog Titan figures are not final; ~~the enemy table is on hold (section 9.1)~~ *(resolved Oct 13, 2026: final Factory enemy table in O.9(i))*.

### O.9 Dream Weavings and stronger weapons and gear (User decision, Oct 13, 2026 (locked); drafted as Proposal (GDD author), Oct 12, 2026)

**Pending re-check under grid combat (section 9.2, User decision Oct 18, 2026); values not struck.** **Lock — User decision, Oct 13, 2026, 7:55 AM CT (relayed by Grok Bot):** the WCD Factory balance in Appendix O.9 is locked as final under Option C, including the O.9(i) final enemy table (11 of 13 rooms in the 60–85% band; **superseded as a working target** by User decision, Nov 29 2026 3:44 PM CT (via Mechanic Researcher; user's words: "Yeah let's go with that", accepting MR's grid_livescale_1122 §5.1/§6.4 proposals), which drops that band) and the easy-room fix (Smoke Wraith on F2 R3; Holo-Worker/Wireling and Dream Smelter at damage ×1.5). Every current (non-superseded) O.9 value is now **User decision, Oct 13, 2026 (locked)**: the O.9(a) Weavings table with its final values (Sundering Drop 10 DE / cooldown 1 / power 2.4, Recall Volley 13 DE, Lull Wave 1.15), the O.9(b) weapon and O.9(c) gear boosts, the 50% max-DE refill after each battle, the spear drop at Factory F2 R4, the room layout (7×7, five obstacles, heavy pin, leash 4), the room mods (O.9(i) list) and the O.9(i) final enemy table. Superseded rows stay as history. Game Master tuning rules keep their label and are now covered by the user's lock.

**Not locked: depends on open Appendix K rows 47–49 (flagged):**
- **Weave strike DE cost (K47):** every O.9 sim used Weave strike = 12 DE (9 with Intelligence) on the dream/INT line (notes.md:894–897, 891; `o9r_for_sim.json` `weave_strike`). Weave strike is the most-cast action (3.01 casts per room, O.9(g)), so the locked win rates assume this cost and line. If K47 lands elsewhere, the Factory table needs a recheck.
- **Weave strike damage type (K47):** dream/magic proposed, not locked (O.9(e) addendum (c)).
- **Lethal reflect (K48) and reflect by damage type (K49):** the Mirror Self figures (O.9(e)–(i)) were simulated with physical-only reflect and the win checked before death (`o9r_for_sim.json` `rulings`). The Mirror rates are therefore conditional on K48/K49; the Factory room table has no reflectors and does not depend on them.


**User decisions, Oct 12, 2026** (relayed via Game Master), each labelled **User decision, Oct 12, 2026**:
1. **User decision, Oct 12, 2026:** keep the canon §11 room enemy counts; the count cuts in Mechanic Researcher's option (f) are rejected (recorded in section 9.1; notes.md L730–735, L779–784).
2. **User decision, Oct 12, 2026:** each weapon has exactly **one** ability, called a **Dream Weaving**. Every Dream Weaving costs DE. Some are ranged multi-tile attacks (lines, cones or areas on the room grid), others are close range.
3. **User decision, Oct 12, 2026:** weapons and equipment give bigger stat boosts than O.7.

Everything else in O.9 (names, numbers, shapes, statuses, cooldowns) is a **User decision, Oct 13, 2026 (locked); was Proposal (GDD author)**. Figures come from `/workspace/tmp/itembalance/elements_o9.py` (a copy of `elements_optC.py` with an O.9 block; output `elements_o9_results.json`). Inputs: Option C Alex (section 9.1; notes.md L253: base DE 60, +6 per level), enemy HP ×0.6, canon DE regen 4 per Alex turn (`WCD_Canon_Rulings.md` L125), canon DE costs Weave a path 12, Time slow 18, Synthesis 15 + one memory shard (L120–122), Weave strike 1.6 (L117), O.1 element rule, O.8(h) option C inert rod (0.85× vs any element enemy). Sim-ready numbers: `/workspace/tmp/itembalance/o9_for_sim.json`. **Open (inline), same as O.7:** those figures inherit the canon divisor formula from O.8(i) and have not been recomputed under the Nov 15 2026 12:38 PM CT build formula (section 9.1). **Update, User decision, Nov 22 2026 9:03 AM CT (direct):** the scale question is closed (live build scale); the live-scale recompute is still Open, and what it needs is listed in section 9.1, "Live-scale status", items (a)–(g). Locked O.9 names, shapes, statuses and cooldowns are not reopened by this note. **Update (User decision, Nov 29 2026 3:44 PM CT (via Mechanic Researcher; user's words: "Yeah let's go with that", accepting MR's grid_livescale_1122 §5.1/§6.4 proposals)):** (d) supersedes the O.9(b) power-multiplier weapon model (live flat bonuses; O.7(a) live table); (e) halves the O.9(a)-locked Weaving DE costs (see O.9(a); 6.5 and 7.5 were an inline Open, closed by User decision, Dec 19 2026 ~2:13 PM CT (option the user selected on Mechanic Researcher's card; user's words: "Yes, halve every Weaving cost" / "Round up to 7 and 8"): Recall Volley **7**, Lull Wave **8**); (f) drops the O.9 per-room multipliers and the 60–85% band (and the HP ×0.6 rule); the room lineups stay as a level-design reference only. Locked values stay visible as superseded references.

#### O.9(a) Dream Weavings (User decision, Oct 13, 2026 (locked); was Proposal (GDD author))

Terms (User decision, Oct 13, 2026 (locked); was Proposal (GDD author)): "Dream Weaving" replaces "skill" for weapon abilities only. Canon terms are not renamed: the skill tree and skill points (Canon L127–135), the Weave strike, Weave a path, Time slow, Synthesis and Focus keep their names. **Overlap to note:** (i) canon "Weave" actions (Weave strike L117, Weave a path L120, L301) also spend DE on a "weave"; (ii) the Bible calls path-reshaping "Dream Weaving" (Bible L44–51; section 4), which canon implements as "Weave a path"; (iii) the build's "Weave" stun costs 6 heat (Appendix C.4); (iv) one enemy is named "Dream Weaver" (Enemy Book L172–177). **Proposed relation:** a Dream Weaving is the weapon-shaped form of the Weave: same DE pool, same action-log voice ("Alex wove …", L285), one per equipped weapon. The canon Weave strike (power 1.6, dream line, range 2+, L117, L300) stays a separate, weapon-independent action, and Weave a path stays the traversal verb; in UI text the Bible's traversal sense should read "Weave a path" so "Dream Weaving" means the weapon ability only. The Intelligence skill (Weave cost −3 DE, L133) and Dream Manipulation (Weave strike 1.6 → 2.0, L135) are proposed **not** to apply to Dream Weavings, so the canon skill text stays literal. Swapping weapons swaps the Dream Weaving.

DE fit: costs run 10–16 DE, between Weave a path (12) and Time slow (18) and around Synthesis (15). Casts from full DE = floor(max DE / cost); max DE is 60 at L1, 90 at L6, 144 at L15 (60 + 6 per level). At 4 DE regen per turn, a 12-DE Weaving can be sustained about once every three turns. *Superseded in part (Proposal (GDD author), O.9(e) revision 1): the O.9 numbers assumed no DE refill between battles; O.9(e) adds a 50% max-DE refill after each battle.* Old text kept. Status names come from `WCD_Specials_and_Status.txt`; durations and chances are proposals. Close / ranged split: 5 close (sword, axe, gloves, claws, iron rod), 4 ranged multi-tile (spear, bow, staff, gun). **Update (User decision, Nov 29 2026 3:44 PM CT, on Mechanic Researcher's recommendation (via MR); user's words: "Yeah let's go with that"):** Dream Weaving DE costs are halved to fit the live max DE of 21 (e.g. sheet 12 becomes 6, matching the live Weave cost). Applied only as a halving of the O.9(a)-locked costs (the working locked values after earlier O.9(e)/(f) supersessions). The 10–16 locked costs and the casts-from-full-DE figures at max DE 60 / 90 / 144 stay visible as superseded sheet-scale references and were not recomputed. Working halved costs: Seam Cleave 12 → **6**, Sundering Drop 10 → **5**, Thought Lance 12 → **6**, Lucid Flurry 12 → **6**, Ember Rake 10 → **5**, Flare Shot 14 → **7**, Waking Blow 12 → **6**. **Closed (User decision, Dec 19 2026 ~2:13 PM CT (option the user selected on Mechanic Researcher's card; user's words: "Yes, halve every Weaving cost" / "Round up to 7 and 8")):** every Dream Weaving cost is halved, and the two non-integer halves are rounded up: Recall Volley 13 → 6.5 → **7 DE**; Lull Wave 15 → 7.5 → **8 DE**. The old locked 13 / 15 stay visible as superseded references (O.9(a) table). (Was: **Open (inline)**, two halved values not integers and not rounded: Recall Volley 13 → 6.5, Lull Wave 15 → 7.5.) Note: `grid_livescale_1122.md` §6.4 and §7 treated DE cost ×0.5 as a sensitivity case.

| Weapon | Dream Weaving | Element | DE | Range and tile shape | Power (per target) | Status (sheet line) | Cooldown | Casts from full DE L1 / L6 / L15 | Rationale |
|---|---|---|---|---|---|---|---|---|---|
| Dream sword | Seam Cleave | Body | 12 (superseded → **6**, Nov 29 2026 3:44 PM CT) | Close: 3-tile arc (front tile and both front diagonals) | 1.40 phys | none | 0 | 5 / 7 / 12 | Baseline crowd tool: hits up to 3 adjacent foes without a status |
| Dream axe | Sundering Drop | Body | 14 (superseded → **10**, O.9(e); superseded → **5**, Nov 29 2026 3:44 PM CT) | Close: single adjacent | 2.00 phys (superseded → **2.40**, O.9(f)) | Defense Down, 2 turns (`WCD_Specials_and_Status.txt`:58) | 2 (superseded → **1**, O.9(e)) | 4 / 6 / 10 | Heaviest single hit for walls like Cog Titan; DEF cut helps the follow-up |
| Dream spear | Thought Lance | Mind | 12 (superseded → **6**, Nov 29 2026 3:44 PM CT) | Ranged: line 3 from Alex | 1.20 phys | Immobilize, 1 turn, first target only (`WCD_Specials_and_Status.txt`:54) | 1 | 5 / 7 / 12 | Reach weapon pins the front of a queue of enemies |
| Dream gloves | Lucid Flurry | Mind | 12 (superseded → **6**, Nov 29 2026 3:44 PM CT) | Close: single adjacent, 2 hits × 0.90 | **1.80 × 0.90 = 1.62 phys per hit × 2 hits = 3.24 phys total per cast** (User decision, Oct 18, 2026 (via Game Master); matches `combat.ts` L125, L667–669, L801–805: each hit rolls to-hit and ±5% variance on its own, and the stun rolls once if at least one hit lands. ~~0.90 per hit × 2 = 1.80 total~~ superseded; the locked O.9(i) room balance was simmed at 3.24× and stays) | Stun, 1 turn, 25% chance (`WCD_Specials_and_Status.txt`:57) | 2 | 5 / 7 / 12 | Accuracy brawler's burst; the stun echoes the build's Weave stun  Pending re-check under grid combat (section 9.2); value not struck. |
| Dream bow | Recall Volley | Memory | 16 (superseded → **13**, O.9(e); superseded as working cost → half 6.5, rounded up to **7**, User decision, Dec 19 2026 ~2:13 PM CT (option the user selected on Mechanic Researcher's card; user's words: "Yes, halve every Weaving cost" / "Round up to 7 and 8")) | Ranged: 3×3 area, centre up to 4 tiles away | 0.90 phys | Blur / Accuracy Down, 1 turn (`WCD_Specials_and_Status.txt`:52) | 2 | 3 / 5 / 9 | Widest area, lowest power, highest cost: the room-clearer for F3 R4-size rooms |
| Dream staff | Lull Wave | Dream | 15 (superseded as working cost → half 7.5, rounded up to **8**, User decision, Dec 19 2026 ~2:13 PM CT (option the user selected on Mechanic Researcher's card; user's words: "Yes, halve every Weaving cost" / "Round up to 7 and 8")) | Ranged: cone 3 from Alex | 1.00 dream (INT vs RES) (superseded → **1.15**, O.9(e)) | Speed Down, 2 turns (`WCD_Specials_and_Status.txt`:59) | 1 | 4 / 6 / 9 | Dream-line AoE that slows a pack; scales with INT against high-DEF foes |
| Dream claws | Ember Rake | Heat | 10 (superseded → **5**, Nov 29 2026 3:44 PM CT) | Close: single adjacent | 1.60 phys | Bleeding, 3 turns (`WCD_Specials_and_Status.txt`:50) | 1 | 6 / 9 / 14 | Cheap early Heat finisher; damage over time against Body walls |
| Dream gun | Flare Shot | Heat | 14 (superseded → **7**, Nov 29 2026 3:44 PM CT) | Ranged: line 4, pierces | 1.10 phys | Fear, 1 turn, 25% chance (O.9 values, locked Oct 13; the sheet's L56 names Fear but gives no numbers) | 1 | 4 / 6 / 10 | Long ranged Heat line; Fear lowers enemy ATK and SPD |
| Iron rod (canon) | Waking Blow | none (inert: 0.85× vs any element enemy, O.8(h) C) | 12 (superseded → **6**, Nov 29 2026 3:44 PM CT) | Close: single adjacent | 1.70 phys | Stun, 1 turn, 30% chance (`WCD_Specials_and_Status.txt`:57) | 2 | 5 / 7 / 12 | Plain iron "wakes" the dream; reliable stun, no element bonus |

Ranged multi-tile Weavings hit at or below their weapon's new basic power per target (spear 1.20 = 1.20, bow 0.90 < 1.10, staff 1.00 < 1.20, gun 1.10 < 1.20). They pay off only when they hit 2 or more enemies, so a 1v1 player uses the basic attack; close Weavings are the single-target burst. The Weave strike (1.6, L116) stays the strongest weapon-independent single hit on the dream line.

#### O.9(b) Weapons, revised upward (User decision, Oct 13, 2026 (locked); was Proposal (GDD author); replaces O.7(a) values for balance)

**Supersession (User decision, Nov 29 2026 3:44 PM CT (via Mechanic Researcher; user's words: "Yeah let's go with that", accepting MR's grid_livescale_1122 §5.1/§6.4 proposals)):** the working weapon model is the live flat bonuses in the O.7(a) live table (ATK or INT +3 to +5), not these power multipliers. The table stays visible as a superseded reference. ~~The Mind assignments for spear and gloves vs live Body remain Open (§5.1, "Open (not changed here)").~~ **Closed (User decision, Dec 19 2026 ~2:48 PM CT (via Mechanic Researcher; user's words: "Keep spear and gloves as Body, matching live.")):** spear and gloves are **Body** (`dream.ts` L134, L138); the Mind labels in this superseded table stay visible as superseded references.

Element roles, range and prices are kept from O.7(a); power and HIT go up (User decision, Oct 12, 2026, decision 3). The iron rod stays at the canon 1.3 (L117) with the O.8(h) C inert rule (0.85× vs any element enemy), so the dream weapons now match or pass it at neutral; the rod's role is its Waking Blow stun and its story use (Disarm 1.3 → 1.0, L159).

| Weapon | Element | Range | Power / line: O.7 → O.9 | HIT bonus: O.7 → O.9 | Dream Weaving | Price |
|---|---|---|---|---|---|---|
| Dream sword | Body | 1 | 1.10 → **1.30** phys | — → — | Seam Cleave | 6 |
| Dream axe | Body | 1 | 1.25 → **1.50** phys | −10% → −10% | Sundering Drop | drop |
| Dream spear | Mind | 2 | 1.00 → **1.20** phys | +5% → **+10%** | Thought Lance | drop |
| Dream gloves | Mind | 1 | 0.95 → **1.15** phys | +15% → **+20%** | Lucid Flurry | drop |
| Dream bow | Memory | 3 | 0.90 → **1.10** phys | +10% → **+15%** | Recall Volley | 8 |
| Dream staff | Dream | 2 | 0.90 → **1.20** dream | — → — | Lull Wave | 6 |
| Dream claws | Heat | 1 | 1.05 → **1.25** phys | +5% → **+10%** | Ember Rake | drop |
| Dream gun | Heat | 3 | 1.00 → **1.20** phys | +5% → **+10%** | Flare Shot | 14 |
| Iron rod (canon) | none (inert 0.85×) | 1 | 1.3 (canon, unchanged) | — | Waking Blow | not sold |

#### O.9(c) Gear, revised upward (User decision, Oct 13, 2026 (locked); was Proposal (GDD author); replaces O.7 gear values)

**Supersession (User decision, Nov 29 2026 3:44 PM CT (via Mechanic Researcher; user's words: "Yeah let's go with that", accepting MR's grid_livescale_1122 §5.1/§6.4 proposals)):** the working equipment model is the live flat `GEAR` bonuses in the O.7 working table (`dream.ts` L140–144), not these doubled O.9(c) T1/T2 values and not the O.7 O.9(c)×1.3 table. This table stays visible as a superseded reference. Live `GEAR` has no T2 armor pieces; no T2 values are invented here. Later: small T2 armor (+1 per piece) approved as a direction, final values and prices pending the full-run sim and Game Master review (User decision, Dec 19 2026 ~2:48 PM CT (via Mechanic Researcher; user's words: "Add the small T2 armor (+1 per piece) after running a full-run sim.")). The eco suit (waking only, canon DEF +2, L141) is not in live `GEAR` and is not changed by this ruling.

Values about double O.7 so they keep pace with the Option C DEF 20 / RES 18 base (+3 / +2.5 per level). Slots, sources and prices unchanged; the canon eco suit stays +2 DEF (L141).

| Piece | Slot | T1: O.7 → O.9 | T2: O.7 → O.9 | Price T1 |
|---|---|---|---|---|
| Cap | Head | DEF +3, RES +3 → **DEF +6, Willpower +6** | DEF +6, RES +6 → **DEF +12, Willpower +12** | 3 |
| Coat | Chest | DEF +8 → **DEF +15** | DEF +16 → **DEF +30** | 5 |
| Wraps | Arms | RES +8 → **Willpower +15** | RES +16 → **Willpower +30** | drop |
| Trousers | Legs | DEF +4 → **DEF +8** | DEF +8 → **DEF +16** | drop |
| Boots | Feet | MOV +1, SPD +2 → **MOV +1, SPD +4** | MOV +1, SPD +4 → **MOV +1, SPD +8** | 5 |
| Eco suit (canon L141) | waking only | DEF +2 (canon, unchanged) | — | not sold |

Computed (Option C Alex): full T1 set at L6 vs a L6 Gearling cuts physical damage taken 22.8 → 18.8 (−17.7%; O.7 set −11.3% on the canon block), dream damage −13.9%, expected physical per enemy turn −20.2%. Full T2 set at L18 vs a L18 Maze Walker: physical 30.6 → 22.9 (−25.3%; O.7 −18.1%), dream −20.7%, expected −28.0%.

#### O.9(d) Turns to kill with O.9 weapons and Dream Weavings (computed, Proposal (GDD author))

Same 12 enemies, levels, Bible scaling, HP ×0.6 and formula as O.8(i). "Basic" = basic attacks only with the O.9 weapon. "+Weaving" = 1v1 rotation: cast the weapon's Dream Weaving whenever DE (full at start, +4 per turn) and cooldown allow and it out-hits the basic attack, else basic; status effects are not modelled. Rod = O.8(h) C (0.85×). TTK ignores enemy damage and multi-enemy rooms, so it is not fight length.

| Enemy (element, level) | O.8(i) best weak / neutral / rod C | O.9 basic: best weak / best neutral / rod | O.9 +Weaving: best weak / best neutral / rod |
|---|---|---|---|
| Gearling (Heat, L3) | staff 3.5 / claws 3.3 / 3.2 | staff 2.6 / claws 2.7 / 3.2 | staff 2.6 / gloves 2.4 / 2.9 |
| Wireling (Mind, L3) | axe 3.9 / claws 5.5 / 5.3 | axe 3.2 / claws 4.6 / 5.3 | axe 2.9 / gloves 3.8 / 4.7 |
| Cog Titan (Body, L3) | claws 8.9 / axe 9.5 / 10.6 | claws 7.4 / axe 7.9 / 10.6 | claws 6.5 / axe 7.0 / 9.5 |
| Fragment Warden (Body, L9) | claws 3.6 / axe 4.0 / 4.4 | claws 3.0 / axe 3.3 / 4.4 | claws 2.6 / axe 3.0 / 3.8 |
| Memory Keeper (Memory, L9) | spear 3.4 / axe 3.5 / 3.9 | spear 2.8 / axe 2.9 / 3.9 | gloves 2.3 / axe 2.6 / 3.4 |
| Nostalgia Sprite (Dream, L9) | bow 1.8 / axe 1.8 / 1.9 | bow 1.5 / axe 1.5 / 1.9 | bow 1.5 / gloves 1.1 / 1.6 |
| Maze Walker (Mind, L15) | axe 4.3 / claws 6.0 / 5.8 | axe 3.6 / claws 5.0 / 5.8 | axe 3.2 / gloves 4.1 / 5.2 |
| Ego Shield (Body, L15) | claws 6.8 / axe 7.3 / 8.2 | claws 5.7 / axe 6.1 / 8.2 | claws 4.9 / axe 5.5 / 7.2 |
| Dream Weaver (Dream, L15) | bow 2.7 / axe 2.5 / 2.8 | bow 2.1 / axe 2.1 / 2.8 | bow 2.1 / axe 1.8 / 2.5 |
| Umbra Knight (Heat, L26) | staff 16.8 / claws 18.5 / 17.8 | staff 12.6 / claws 15.4 / 17.8 | staff 12.6 / claws 13.4 / 16.0 |
| Shadow Beast (Dream, L26) | bow 10.2 / axe 10.0 / 10.8 | bow 8.2 / axe 8.4 / 10.8 | bow 8.2 / axe 7.4 / 9.7 |
| Wailing Widow (Memory, L26) | spear 3.2 / axe 3.3 / 3.7 | spear 2.6 / axe 2.8 / 3.7 | gloves 2.3 / axe 2.4 / 3.3 |

Reading (Proposal (GDD author)): O.9 basic weapons cut turns by about 16–26% against O.8(i); Dream Weavings (close ones in 1v1) cut up to about 27% more (Cog Titan 7.4 → 6.5 with Ember Rake). The best weakness weapon now beats the rod on all 12 (basic). With Weavings, the best neutral close pick (gloves or axe) sometimes passes the best weakness pick, because the weak-side weapons for Memory and Dream targets (bow, staff, spear) carry ranged AoE Weavings that the 1v1 rotation does not cast; their value is in rooms of 2+ enemies, which this TTK does not model. Cog Titan figures are not final ~~(enemy table on hold, section 9.1)~~ *(resolved Oct 13, 2026: final Factory enemy table in O.9(i))*. Mechanic Researcher should rerun the room sims with `o9_for_sim.json`, at canon §11 counts.

#### O.9(e) Sim results and revision (User decision, Oct 13, 2026 (locked); was Proposal (GDD author), Oct 12, 2026)

**Sim results (Mechanic Researcher, grid harness; summarised, not edited).** Source: `/workspace/research/other-game/mechanics-review/notes.md` newest section L883–971; output `/workspace/research/other-game/mechanics-review/sim/grid_o9_out.txt`. 2000 seeded runs per room cell, 4000 for the Mirror (notes.md:884). Inputs were `o9_for_sim.json`.

- **Grid is Mechanic Researcher's assumption:** 7×7 open room, no walls, Alex at (3,6), 4-neighbour moves; no source gives a room size (notes.md:906). Enemy AI, Alex AI and "HP resets, DE carries between rooms" are also MR's (notes.md:909–911).
- **Factory win rates at canon §11 counts, rules ON** (notes.md:922–929; grid_o9_out.txt:11, 12, 13, 16, 18): F2 R4 **7%** (L3), F3 R1 **44%**, F3 R2 **31%**, F3 R5 **48%** (L5), F4 R2 **53%** (L6). Rules OFF these fall to 0–31% (notes.md:932). F3 R4 wins 93% but takes 11.8 turns (notes.md:926).
- **No area Weaving is reachable in the Factory** under the O.7(c) drop table (gloves, claws, axe only) (notes.md:934). Spear from F2 (hypothetical) lifts F4 R2 to 77% and F3 R4 to 100% (notes.md:926, 929; grid_o9_out.txt:117, 120).
- **DE runs dry over a floor:** room-start DE falls F3 84 → 59 → 16 → 12 → 7; F3 R5 wins **1% on carried DE vs 50% on full DE**, F3 R4 44% vs 94% (notes.md:946–951; grid_o9_out.txt:194).
- **Titan/Smelter wall test is not valid on an open grid:** both 1v1s win 100% at L1–L6 in about 5.5 turns because Alex kites the slow heavies with range-2 Weave strikes; this says nothing about wall tuning (notes.md:936; grid_o9_out.txt:173–181).
- **Mirror Self** (O.9 F4 kit, reflect on base): Trousers T1 L1–L6 = **0 / 1 / 14 / 49 / 76 / 90%**; full T1 set (if the stall were open) **35% at L3, 97% at L6** (notes.md:941, 943; grid_o9_out.txt:186, 188).
- **Weaving use:** Weave strike leads (2.5–3.8 casts per room); **Sundering Drop is nearly useless** (0.04–0.09); **Lull Wave adds the least** win gain (0.84 casts) (notes.md:954–957; grid_o9_out.txt:210–214).

**Revisions (all User decision, Oct 13, 2026 (locked); was Proposal (GDD author); old O.9 values are marked superseded in place and kept).** Sim-ready export: `/workspace/tmp/itembalance/o9r_for_sim.json`. MR to retest.

| # | Item | O.9 (superseded) | O.9(e) (User decision, Oct 13, 2026 (locked); was Proposal (GDD author)) | Basis |
|---|---|---|---|---|
| 1 | Dream energy between battles | No refill; DE carries room to room (regen 4 per Alex turn only) | **Refill 50% of max DE after each battle** (capped at max DE); regen 4 per turn unchanged | notes.md:951, 961 |
| 2 | Overseer Drone in F2 R4 | ATK ×1.0 | ~~**ATK ×0.8 (F2 R4 only)**~~ *superseded by O.9(f) change 1 (its hit is INT-based): all four F2 R4 enemies HP ×0.5* | notes.md:962 |
| 3 | Dream spear drop | Palace F3, last room (O.7(c)) | ~~Factory F3 R5 (last room)~~ *superseded by addendum (b): **Factory F2 R4 (last room)***, so Thought Lance (Mind, line 3, area) is reachable in the Factory from F4 on; O.7(c) drop table updated. Forge Sentinel ATK stays as is (×1.1) unless the retest still fails | notes.md:963; grid_o9_out.txt:120 |
| 4 | Holo Worker HP (F3 R4) | ×0.5 (MR rule) | **Unchanged ×0.5**, since the spear now gives an area option. ~~Fallback if F3 R4 stays long: Holo HP ×0.4~~ *fallback dropped, superseded by O.9(f) change 4 (Smelter HP ×0.65)* | notes.md:964 |
| 5 | Sundering Drop | 14 DE, cooldown 2 | **10 DE, cooldown 1** | notes.md:965 |
| 6 | Recall Volley | 16 DE | **13 DE** | notes.md:966 |
| 7 | Lull Wave | power 1.0 | **power 1.15** | notes.md:967 |
| 8 | Weave strike DE cost | Canon gives no number (Canon §5 lists only power 1.6, L117); sims used 12 by MR assumption | **12 DE (9 with the Intelligence skill, −3)**; needs user confirmation; Appendix K row 47 | notes.md:894–897, 969 |

Notes (Proposal (GDD author); *superseded by addendum (b), text kept*): the spear drops after F3 R5 is cleared, so it helps F4 (F4 R2 77% in the spear-from-F2 run) but not F3 R1–R5; F3 relies on the DE refill (F3 R5 50% on full DE). F3 R5 now pays two drops (trousers and spear). The Mirror stays as is (notes.md:968).


**Addendum, Oct 12, 2026 (Game Master follow-up; was Proposal (GDD author); (a) and (b) now User decision, Oct 13, 2026 (locked); (c) stays a proposal, K rows 47–49 open):**

**(a) Room-layout rule (anti-kite), simulable.** Replaces MR's open 7×7 assumption (notes.md:906) for dream fight rooms.
1. Grid 7×7, coordinates (x,y), 0–6; Alex starts (3,6); enemies start on rows 0–1; 4-neighbour moves (as MR).
2. Five fixed obstacle tiles: (1,2), (5,2), (3,3), (1,4), (5,4). Obstacles block movement and stop line shapes (Thought Lance, Flare Shot, Weave strike line of sight) at the obstacle; they do not block a 3×3 area or a cone tile that is not itself an obstacle. No unit may stand on one.
3. **Heavy pin:** Cog Titan, Dream Smelter and Forge Sentinel apply **Immobilize, 1 turn** (`WCD_Specials_and_Status.txt`:54) to Alex on any hit from an adjacent tile (Alex cannot move on his next turn; he can still act on adjacent or in-range targets).
4. **Leash:** Alex may not end his move more than 3 tiles (Manhattan) *(superseded → **4 tiles**, O.9(f) change 2)* from the nearest living heavy; if no heavy is alive, no leash.
5. No +1 heavy move (dropped as option to keep one rule); heavy MOV stays per the Enemy Book.
This closes open item (i) as a proposal; the wall test (Titan/Smelter 1v1) is to be rerun under it.

**(b) Area Weaving before F3.** The dream stall opens at scene 68, the first crossroads visit **after** the Factory (O.7(c) proposed table), so the stall is not open before F3 and cannot carry the spear there. **Spear drop moves to Factory F2 R4 (last room)**, alongside the gloves; the F3 R5 location above is superseded (text kept). Thought Lance (line 3, area) is then usable in all of F3 and F4 (MR's spear-from-F2 run: F3 R2 47%, F3 R4 100%, F4 R2 77%; grid_o9_out.txt:115, 117, 120). Trousers stay on F3 (last room); claws stay on F3 R1.

**(c) Proposed rulings, pending the user — NOT locked (K rows 47–49 stay open; see dependency flag at the top of O.9)** (Appendix K rows 47–49; open questions stay at 7):
- **Lethal reflect:** the win (enemy HP 0 or Break) is checked **before** Alex's death when a reflect would kill him on his own turn. C# checks death first (notes.md:899) and must change if adopted. K row 48.
- **Reflect by damage type:** reflect applies only to the damage line it names: physical reflectors (Mirror Self, Bosses L10–11; Stats L369) return physical hits only; magic reflectors (Fragmented Mind, Stats L253) return dream/magic hits only. Canon §5 "return 25 percent of the hit" (Canon L165) is silent on type (notes.md:889–890). K row 49.
- **Weave strike damage type:** canon gives power 1.6 (Canon L117) and two formulas, Physical = ATK-based and Dream / magic = INT × power × 100 / (100 + RES) (Canon L109–111), but does not say which line Weave strike uses (Canon L16 says rod, memory and woven path "use the same formula"). Proposal: **dream/magic (INT vs RES)**, matching MR's sims and balance.py (notes.md:891). K row 47. Those two canon formula lines are now superseded by the build formula (User decision, Nov 15 2026 12:38 PM CT (via Game Master); section 9.1). The type question (ATK vs DEF, or INT vs RES / Willpower) stays Open under that formula.
- **Weave strike DE cost:** TBD; keep the proposal 12 DE (9 with Intelligence). K row 47.

**Open items:** (i) *(proposed rule in addendum (a))* the Titan/Smelter wall test needs a room layout (grid size, obstacles) or a heavy-movement rule (heavy MOV/range) before it means anything (notes.md:936, 971); (ii) ~~the final enemy table stays **on hold** (section 9.1)~~ *(resolved Oct 13, 2026: final Factory enemy table in O.9(i))*; (iii) reflect lethality vs Break stays undecided (notes.md:970). Open questions stay at 7.

#### O.9(f) Rerun 2 results and revision (User decision, Oct 13, 2026 (locked); was Proposal (GDD author), Oct 13, 2026)

**Results (Mechanic Researcher, rerun of `o9r_for_sim.json`; summarised, not edited).** Source: `/workspace/research/other-game/mechanics-review/notes.md` L974–1044; output `sim/grid_o9r_out.txt`. 1000 seeded runs per cell, Mirror 2000 (grid_o9r_out.txt:1).
- **4 of 13 rooms on target** (Game Master count). MR's table marks 3 ✓ (F2 R2, F3 R1, F3 R3) and F2 R1 as "edge" (85%) (notes.md:993–999; grid_o9r_out.txt:8–14); the rest are easy tutorial/clear rooms or failing.
- **Failing:** F2 R4 **0%** (5.7 turns), F3 R2 **10%**, F3 R4 **98% but 10.4 turns**, F3 R5 **23%**, F4 R2 **46%** (notes.md:996, 998, 1000, 1001, 1003; grid_o9r_out.txt:11, 13, 15, 16, 18).
- **The pin and the 3-tile leash cause the heavy-room failures:** without them F3 R2 68%, F3 R5 59%, F4 R2 60% (notes.md:1006; grid_o9r_out.txt:13, 16, 18).
- **DE refill works:** 71–90 DE at every room start (notes.md:1029–1031; grid_o9r_out.txt:44–46).
- **Mirror unchanged:** trousers 0/1/15/51/76/89% at L1–L6 (notes.md:1023, 1026; grid_o9r_out.txt:38).
- **Titan and Smelter alone win 95–100%** at L1–L6 in about 5.3 turns (notes.md:1017; grid_o9r_out.txt:30–33).
- **Weaving use:** Thought Lance underused (0.48 casts/room; obstacles cut its lines, the leash pulls Alex close); Sundering Drop nearly useless (0.16) (notes.md:1033–1036; grid_o9r_out.txt:48).
- **MR's assumptions** (notes.md:981–987): ranged line of sight is a sampled straight line blocked by obstacles; the leash counts only heavies already on the field; the pin stops the move, not the action; HP resets between rooms; spear usable from F3 R1; the Overseer "ATK ×0.8" was applied to its whole output because its hit is INT-based (INT 50.8 vs ATK 25.4 at L3), so a literal ATK change does almost nothing (flagged). Room rules carried over (notes.md:979).

**Changes (User decision, Oct 13, 2026 (locked); was Proposal (GDD author); replaced O.9(e) values marked superseded in place, old text kept). MR's probe result in brackets.**

| # | Item | O.9(e) (superseded) | O.9(f) | Basis |
|---|---|---|---|---|
| 1 | F2 R4 | Overseer Drone ATK ×0.8 | **All 4 enemies HP ×0.5**; Overseer ATK ×0.8 dropped (hit is INT-based) [76% / 7.0] | notes.md:987, 996, 1015, 1039 |
| 2 | Leash | 3 tiles | **4 tiles** (Manhattan, nearest living heavy); pin stays Immobilize 1 turn | notes.md:1009–1013, 1040, 1044 |
| 3 | Heavy damage | Forge Sentinel ATK ×1.1 in F3 R2 (MR rule); no change elsewhere | **F3 R5 and F4 R2: Forge Sentinel and Cog Titan damage ×0.8** [F3 R5 74% / 10.3; F4 R2 77% / 10.0]. **F3 R2: Sentinel ×1.1 replaced by ×0.7 on both Sentinel and Titan** [73% / 10.4] | notes.md:998, 1001, 1003, 1041 |
| 4 | F3 R4 | Holo HP ×0.5, fallback ×0.4 | **Dream Smelter HP ×0.65** (was ×0.8); Holo ×0.4 fallback dropped (96% / 10.3, no fix) [99% / 9.7] | notes.md:1000, 1042; grid_o9r_out.txt:20–25 |
| 5 | Sundering Drop power | 2.0 phys | **2.4 phys** (10 DE, cooldown 1 unchanged) | notes.md:1035, 1043 |
| 6 | Heavy-room turn target | 10 turns | **Accept about 10.5 turns for heavy rooms (F3 R2, F3 R4, F3 R5, F4 R2)**; pending user confirmation, Appendix K row 50 | notes.md:1041 |

"Damage ×" multiplies the heavy's whole damage output (ATK or INT line), as MR simulated (notes.md:987). *Clarified in O.9(g): it stacks with the Titan ATK ×0.9 rule; Smelter HP ×0.65 replaces ×0.8; F3 R2 keeps no heal.* Bracketed figures are single-change probes; the combined set needs a rerun with `o9r_for_sim.json`. Open questions stay at 7.

#### O.9(g) Final sim pass (User decision, Oct 13, 2026 (locked); was Proposal (GDD author), Oct 13, 2026)

Source: Mechanic Researcher's combined O.9(f) run, `/workspace/research/other-game/mechanics-review/notes.md` L1047–1100; output `sim/grid_o9f_out.txt` (1000 seeded runs per room, 2000 for the Mirror; grid_o9f_out.txt:1). Notes and sims not edited. Target used by MR: 60–85% wins (85.0% counts, unrounded), turns <10, or ≤10.5 in heavy rooms F3 R2, F3 R4, F3 R5, F4 R2 (notes.md:1060; heavy-room cap pending the user, Appendix K row 50).

**Clarifications of O.9(f) (User decision, Oct 13, 2026 (locked); was Proposal (GDD author), matching MR's reading, notes.md:1054–1058):**
- The O.9(f) damage cuts (×0.8 / ×0.7) scale the enemy's **whole damage output** (ATK or INT line), and **stack** with the existing Cog Titan ATK ×0.9 rule (Titan in F3 R5 / F4 R2 = ×0.9 × ×0.8).
- Dream Smelter HP ×0.65 **replaces** the earlier ×0.8 (not ×0.8 × ×0.65).
- F3 R2 keeps **no heal per kill**; the Sentinel ×1.1 is gone.
- F2 R4 HP ×0.5 applies to all four enemies.

**Final count: 6 of 13 Factory rooms on target** (notes.md:1062–1078; grid_o9f_out.txt:4–18):

| Room | Win % | Turns | Status (User decision, Oct 13, 2026 (locked); was Proposal (GDD author)) | Cite |
|---|---|---|---|---|
| F1 R2 | 100.0 | 5.43 | Tutorial, acceptable | notes.md:1064; out:6 |
| F1 R3 | 99.5 | 3.38 | Tutorial, acceptable | notes.md:1065; out:7 |
| F2 R1 | 85.1 | 6.40 | Within noise, **accept** (0.1 pt over 85.0) | notes.md:1066; out:8 |
| F2 R2 | 72.0 | 8.05 | On target | notes.md:1067; out:9 |
| F2 R3 | 97.2 | 7.20 | Too easy; **resolved by O.9(h)** | notes.md:1068; out:10 |
| F2 R4 | 67.9 | 6.83 | On target | notes.md:1069; out:11 |
| F3 R1 | 79.3 | 6.54 | On target | notes.md:1070; out:12 |
| F3 R2 | 78.1 | 10.63 | Within noise, **accept** (+0.13 turns over 10.5) | notes.md:1071; out:13 |
| F3 R3 | 77.6 | 5.92 | On target | notes.md:1072; out:14 |
| F3 R4 | 99.0 | 9.74 | Too easy; **resolved by O.9(h)** | notes.md:1073; out:15 |
| F3 R5 | 68.5 | 10.17 | On target | notes.md:1074; out:16 |
| F4 R1 | 99.3 | 4.96 | Too easy; **resolved by O.9(h)** | notes.md:1075; out:17 |
| F4 R2 | 73.9 | 9.97 | On target | notes.md:1076; out:18 |

**Too easy (resolved by O.9(h); text kept):** raise Dream Smelter damage in F3 R4; raise enemy damage in F2 R3 and F4 R1. No values proposed until MR tests them.

**Mirror Self L1–L6** (phys reflect, win before death): trousers 0/6/12/49/77/87%, no gear 0/4/9/44/70/82% (notes.md:1086–1087; grid_o9f_out.txt:23–24).

**DE:** Alex starts each room with 67–90 DE; the 50% refill is decisive (F3 R5 67% with it vs 6% without) (notes.md:1092–1096; grid_o9f_out.txt:29–31).

**Weaving casts per room:** Weave strike 3.01, Lucid Flurry 1.34, Thought Lance 0.66, Ember Rake 0.61, Sundering Drop 0.26 (up from 0.16); none dominant (notes.md:1098–1100; grid_o9f_out.txt:33).

Open questions stay at 7. ~~Final enemy table stays on hold (section 9.1).~~ *Resolved: final Factory enemy table in O.9(i).*

#### O.9(h) Final table (User decision, Oct 13, 2026 (locked); was Proposal (GDD author), Oct 13, 2026)

Source: Mechanic Researcher's final table `/workspace/research/other-game/mechanics-review/sim/o9_final_table.md` (also notes.md L1103–1122 and `sim/grid_o9_final_out.txt`). Notes and sims not edited. 1000 seeded runs per room, 2000 for the Mirror (o9_final_table.md:4).

**Game Master tuning target, Oct 13, 2026 (not a user decision; now covered by the user's lock of Oct 13, 2026 for the Factory):** rooms with a heavy (F3 R2, F3 R4, F3 R5, F4 R2) must take **≤11 turns**, replacing the 10.5 proposed in O.9(f) change 6 and Appendix K row 50 (o9_final_table.md:6; notes.md:1107). The user can override it. Other rooms stay <10 turns; wins 60–85%, F2 R1's 85.1% accepted by the Game Master (o9_final_table.md:5).

**Result: 11 of 13 Factory rooms on target**; the 2 off-target rooms are the F1 tutorials (F1 R2, F1 R3), which are acceptable (o9_final_table.md:8–24; grid_o9_final_out.txt:6–21).

**Easy-room multipliers (damage only; Proposal (GDD author)):**

| Room | Change | Final win % / turns | Cite |
|---|---|---|---|
| F2 R3 | ~~Wireling and Gearling damage ×1.9~~ *(superseded by O.9(i): rejected by Game Master as near-one-shot; text kept)* | ~~81.7 / 6.83~~ | o9_final_table.md:14, 36; notes.md:1116 |
| F4 R1 | ~~Holo Worker and Wireling damage ×2.3~~ *(superseded by O.9(i): rejected by Game Master as near-one-shot; text kept)* | ~~78.7 / 4.52~~ | o9_final_table.md:21, 41; notes.md:1117 |
| F3 R4 | ~~Dream Smelter damage ×1.8; HP stays ×0.65~~ *(superseded by O.9(i): rejected by Game Master as near-one-shot; text kept)* | ~~84.3 / 9.51~~ | o9_final_table.md:19, 39; notes.md:1112, 1118 |

**MR's caution:** these multipliers are large, because the win rate barely moves until about ×1.6–1.9; an HP or lineup alternative may be preferable before this goes into code (notes.md:1120).

**Full per-room multiplier table** (o9_final_table.md:26–47): global rules in rooms with a heavy: adds' HP ×0.5, heavy enters last, 15% heal per kill (none in F3 R2), Cog Titan ATK ×0.9 and Dream Smelter ATK ×0.85 everywhere, enemy HP ×0.6 (Option C; bosses exempt). **Supersession (User decision, Nov 29 2026 3:44 PM CT (via Mechanic Researcher; user's words: "Yeah let's go with that", accepting MR's grid_livescale_1122 §5.1/§6.4 proposals)):** these per-room multipliers, the enemy HP ×0.6 rule and the 60–85% band are dropped. The table stays visible as a superseded reference. Room lineups stay as a level-design reference only.

| Room | Multiplier |
|---|---|
| F2 R3 | ~~Wireling and Gearling damage ×1.9 (new)~~ *(superseded by O.9(i): rejected by Game Master as near-one-shot; text kept)* |
| F2 R4 | All enemies HP ×0.5 |
| F3 R2 | Forge Sentinel and Cog Titan damage ×0.7; no heal per kill |
| F3 R4 | ~~Dream Smelter HP ×0.65 (replaces ×0.8) and damage ×1.8 (new)~~ *(superseded by O.9(i): rejected by Game Master as near-one-shot; text kept)*; Holo Worker HP ×0.5 |
| F3 R5 | Forge Sentinel and Cog Titan damage ×0.8 |
| F4 R1 | ~~Holo Worker and Wireling damage ×2.3 (new)~~ *(superseded by O.9(i): rejected by Game Master as near-one-shot; text kept)* |
| F4 R2 | Forge Sentinel and Cog Titan damage ×0.8 |

Layout and kit: leash 4, pin 1 turn on adjacent heavy hits; spear from F3 (drops at F2 R4); Sundering Drop power 2.4; 50% max-DE refill after each battle (o9_final_table.md:44–47).

**Mirror and DE unchanged:** Mirror trousers 0/6/12/49/77/87%, no gear 0/4/9/44/70/82% (o9_final_table.md:52–53); Alex starts every room with 67–90 DE and the refill stays load-bearing (o9_final_table.md:56–58). **No Weaving dominant:** Weave strike 3.01, Lucid Flurry 1.34, Thought Lance 0.68, Ember Rake 0.61, Sundering Drop 0.26 casts per room (o9_final_table.md:60).

Open questions stay at 7. ~~Final enemy table stays on hold (section 9.1).~~ *Resolved: final Factory enemy table in O.9(i).*

#### O.9(i) Easy-room revision and final Factory enemy table (User decision, Oct 13, 2026 (locked); was Proposal (GDD author), Oct 13, 2026; source: Mechanic Researcher's sims)

**Game Master tuning rule, Oct 13, 2026 (not a user decision; now covered by the user's lock of Oct 13, 2026):** room damage multipliers are capped at **×1.5**, and the worst single enemy phase may take **under 35% of Alex's max HP** (o9_final_table.md:63, 67–75; notes.md:1126, 1135). The O.9(h) ×1.9 / ×2.3 / ×1.8 fixes were rejected under it (measured worst phase 37% / 47% / 35%, o9_final_table.md:71–73; notes.md:1135) and are marked superseded above, text kept.

**Revised easy rooms (replace O.9(h); Mechanic Researcher, `/workspace/research/other-game/mechanics-review/sim/o9_final_table.md` L14, L19, L21, L36, L39, L41, L62–75; notes.md L1125–1153):**

| Room | Change | Win % / turns (seed 98765, 2000 runs) | Worst phase loss | Cite |
|---|---|---|---|---|
| F2 R3 | Lineup swap Gearling → Smoke Wraith (F2 pool, from F2 R2); no multipliers; canon count kept | 84.0 / 7.29 | 19% | o9_final_table.md:14, 36, 71; notes.md:1144 |
| F4 R1 | Holo-Worker and Wireling damage ×1.5, HP ×1.8 | 78.4 / 5.99 | 30% | o9_final_table.md:21, 41, 72; notes.md:1145 |
| F3 R4 | Dream Smelter damage ×1.5; HP ×0.65 → **×0.88** (replaces both ×0.8 and ×0.65) | 83.8 / 10.50 | 31% | o9_final_table.md:19, 39, 73; notes.md:1146 |

In band on seeds 1234 and 55555 too (notes.md:1144–1146). MR's alternatives (not chosen): F2 R3 Gearling → Bolt Gremlin + damage ×1.25; F3 R4 Holo → Overseer Drone + Smelter damage ×1.5 (notes.md:1149–1150). The F3 R4 Smelter ×1.5 stacks on the Smelter ATK ×0.85 rule (MR's assumption, notes.md:1151). **Still 11 of 13 Factory rooms on target**; the F1 tutorials are acceptable (o9_final_table.md:24; notes.md:1153). Mirror and DE were not rerun for this revision (o9_final_table.md:75).

~~**O.9 is final, pending the user.**~~ **Locked: User decision, Oct 13, 2026 (locked).**

**Final Factory enemy stat table (User decision, Oct 13, 2026 (locked); was Proposal (GDD author); source: Mechanic Researcher's sims).** **Superseded as the working Factory enemy table (User decision, Nov 29 2026 3:44 PM CT (via Mechanic Researcher; user's words: "Yeah let's go with that", accepting MR's grid_livescale_1122 §5.1/§6.4 proposals)):** this sheet-scale table applies HP ×0.6 and room modifiers, which are now dropped. It stays visible as a superseded reference. The live-scale `scaledBook` table below is the working table. Room lineups stay as a level-design reference only. Previously on hold (section 9.1). Every value is computed by `/workspace/tmp/itembalance/final_enemy_table.py` (output `final_enemy_table.json`), which reads MR's `sim/optionC.py` read-only: Enemy Book bases (`WCD_Enemy_Book.txt` lines in the table; optionC.py:9–14), enemy level scaling stat × (1 + mult × level) with HP .12, ATK/INT .09, DEF/RES .08, SPD/HIT .07 (optionC.py:16), and room lineups and enemy levels (F1 1.5, F2 3, F3 5, F4 5.5; optionC.py:72–78, MR's assumption). Then: enemy HP ×0.6 (Option C, section 9.1); Cog Titan ATK ×0.9 and Dream Smelter ATK ×0.85 everywhere (o9_final_table.md:31); adds' HP ×0.5 in rooms with a heavy (o9_final_table.md:28); per-room modifiers (o9_final_table.md:34–42, revised rows above). **Damage ×** scales the enemy's whole damage output (ATK or INT line) and stacks with the ATK tweaks (O.9(g)). **Boss tuning:** no separate Cog Titan / Dream Smelter boss tuning was delivered by Mechanic Researcher; the final-table values are used. Heavies enter last; 15% heal per kill except F3 R2 (o9_final_table.md:29–30). Stats rounded to 0.1 (HP to whole numbers); sheet values are not rewritten (Appendix E).

| Room | Enemy (Enemy Book line) | Lv | HP | ATK | DEF | INT | RES | SPD | HIT | MOV | Damage × | Modifiers applied |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| F1 R2 | Gearling ×2 (L9) | 1.5 | 71 | 22.7 | 11.2 | 17.0 | 11.2 | 27.6 | 82.9 | 3 | 1.0 | HP x0.6 |
| F1 R3 | Steelwing Moth (L51) | 1.5 | 64 | 34.0 | 11.2 | 22.7 | 11.2 | 55.2 | 88.4 | 7 | 1.0 | HP x0.6 |
| F2 R1 | Wireling (L27) | 3 | 122 | 31.8 | 18.6 | 31.8 | 12.4 | 36.3 | 96.8 | 5 | 1.0 | HP x0.6 |
| F2 R1 | Bolt Gremlin (L57) | 3 | 49 | 19.1 | 6.2 | 12.7 | 12.4 | 72.6 | 90.8 | 8 | 1.0 | HP x0.6 |
| F2 R2 | Gearling (L9) | 3 | 82 | 25.4 | 12.4 | 19.1 | 12.4 | 30.2 | 90.8 | 3 | 1.0 | HP x0.6 |
| F2 R2 | Holo-Worker (L33) | 3 | 65 | 12.7 | 6.2 | 38.1 | 31.0 | 48.4 | 102.8 | 6 | 1.0 | HP x0.6 |
| F2 R2 | Smoke Wraith (L15) | 3 | 98 | 19.1 | 24.8 | 25.4 | 18.6 | 24.2 | 84.7 | 4 | 1.0 | HP x0.6 |
| F2 R3 | Wireling (L27) | 3 | 122 | 31.8 | 18.6 | 31.8 | 12.4 | 36.3 | 96.8 | 5 | 1.0 | HP x0.6 |
| F2 R3 | Smoke Wraith (L15) | 3 | 98 | 19.1 | 24.8 | 25.4 | 18.6 | 24.2 | 84.7 | 4 | 1.0 | HP x0.6 |
| F2 R4 | Overseer Drone (L63) | 3 | 41 | 25.4 | 24.8 | 50.8 | 37.2 | 36.3 | 108.9 | 4 | 1.0 | HP x0.6; HP x0.5 |
| F2 R4 | Holo-Worker (L33) | 3 | 33 | 12.7 | 6.2 | 38.1 | 31.0 | 48.4 | 102.8 | 6 | 1.0 | HP x0.6; HP x0.5 |
| F2 R4 | Wireling (L27) | 3 | 61 | 31.8 | 18.6 | 31.8 | 12.4 | 36.3 | 96.8 | 5 | 1.0 | HP x0.6; HP x0.5 |
| F2 R4 | Gearling (L9) | 3 | 41 | 25.4 | 12.4 | 19.1 | 12.4 | 30.2 | 90.8 | 3 | 1.0 | HP x0.6; HP x0.5 |
| F3 R1 | Wireling (L27) | 5 | 144 | 36.2 | 21.0 | 36.2 | 14.0 | 40.5 | 108.0 | 5 | 1.0 | HP x0.6 |
| F3 R1 | Holo-Worker (L33) | 5 | 77 | 14.5 | 7.0 | 43.5 | 35.0 | 54.0 | 114.8 | 6 | 1.0 | HP x0.6 |
| F3 R1 | Overseer Drone (L63) | 5 | 96 | 29.0 | 28.0 | 58.0 | 42.0 | 40.5 | 121.5 | 4 | 1.0 | HP x0.6 |
| F3 R2 | Forge Sentinel (L39) | 5 | 192 | 58.0 | 42.0 | 14.5 | 49.0 | 20.2 | 114.8 | 3 | 0.7 | HP x0.6; damage x0.7 |
| F3 R2 | Cog Titan (L21) | 5 | 288 | 65.2 | 56.0 | 14.5 | 28.0 | 13.5 | 121.5 | 2 | 0.7 | HP x0.6; ATK x0.9; damage x0.7 |
| F3 R2 | Gearling (L9) | 5 | 48 | 29.0 | 14.0 | 21.8 | 14.0 | 33.8 | 101.2 | 3 | 1.0 | HP x0.6; add HP x0.5 |
| F3 R2 | Smoke Wraith (L15) | 5 | 58 | 21.8 | 28.0 | 29.0 | 21.0 | 27.0 | 94.5 | 4 | 1.0 | HP x0.6; add HP x0.5 |
| F3 R3 | Steelwing Moth ×2 (L51) | 5 | 86 | 43.5 | 14.0 | 29.0 | 14.0 | 67.5 | 108.0 | 7 | 1.0 | HP x0.6 |
| F3 R3 | Bolt Gremlin (L57) | 5 | 58 | 21.8 | 7.0 | 14.5 | 14.0 | 81.0 | 101.2 | 8 | 1.0 | HP x0.6 |
| F3 R4 | Dream Smelter (L45) | 5 | 296 | 74.0 | 70.0 | 7.2 | 42.0 | 6.8 | 81.0 | 1 | 1.5 | HP x0.6; ATK x0.85; HP x0.88 (replaces x0.8); damage x1.5 |
| F3 R4 | Gearling ×3 (L9) | 5 | 48 | 29.0 | 14.0 | 21.8 | 14.0 | 33.8 | 101.2 | 3 | 1.0 | HP x0.6; add HP x0.5 |
| F3 R4 | Holo-Worker ×2 (L33) | 5 | 38 | 14.5 | 7.0 | 43.5 | 35.0 | 54.0 | 114.8 | 6 | 1.0 | HP x0.6; add HP x0.5 |
| F3 R5 | Forge Sentinel (L39) | 5 | 192 | 58.0 | 42.0 | 14.5 | 49.0 | 20.2 | 114.8 | 3 | 0.8 | HP x0.6; damage x0.8 |
| F3 R5 | Cog Titan (L21) | 5 | 288 | 65.2 | 56.0 | 14.5 | 28.0 | 13.5 | 121.5 | 2 | 0.8 | HP x0.6; ATK x0.9; damage x0.8 |
| F3 R5 | Overseer Drone (L63) | 5 | 48 | 29.0 | 28.0 | 58.0 | 42.0 | 40.5 | 121.5 | 4 | 1.0 | HP x0.6; add HP x0.5 |
| F3 R5 | Steelwing Moth (L51) | 5 | 43 | 43.5 | 14.0 | 29.0 | 14.0 | 67.5 | 108.0 | 7 | 1.0 | HP x0.6; add HP x0.5 |
| F4 R1 | Holo-Worker (L33) | 5.5 | 143 | 15.0 | 7.2 | 44.9 | 36.0 | 55.4 | 117.7 | 6 | 1.5 | HP x0.6; HP x1.8; damage x1.5 |
| F4 R1 | Wireling (L27) | 5.5 | 269 | 37.4 | 21.6 | 37.4 | 14.4 | 41.5 | 110.8 | 5 | 1.5 | HP x0.6; HP x1.8; damage x1.5 |
| F4 R2 | Forge Sentinel (L39) | 5.5 | 199 | 59.8 | 43.2 | 15.0 | 50.4 | 20.8 | 117.7 | 3 | 0.8 | HP x0.6; damage x0.8 |
| F4 R2 | Overseer Drone (L63) | 5.5 | 50 | 29.9 | 28.8 | 59.8 | 43.2 | 41.5 | 124.7 | 4 | 1.0 | HP x0.6; add HP x0.5 |
| F4 R2 | Cog Titan (L21) | 5.5 | 299 | 67.3 | 57.6 | 15.0 | 28.8 | 13.8 | 124.7 | 2 | 0.8 | HP x0.6; ATK x0.9; damage x0.8 |
| F4 R2 | Bolt Gremlin (L57) | 5.5 | 30 | 22.4 | 7.2 | 15.0 | 14.4 | 83.1 | 103.9 | 8 | 1.0 | HP x0.6; add HP x0.5 |

**Live-scale Factory enemy stats (User decision, Nov 22 2026 9:03 AM CT (direct); source: live tree `scaledBook`, `/workspace/wcd-rc7-city-fix3/src/game/dream.ts` L626–662; run on an identical copy by `/workspace/tmp/livescale_1122/enemies.mjs`).** These are the numbers the live build gives each enemy (floors 1–3 for the ten Factory mobs, F4 for the Mirror Selves, F5 for Real Alex), before any per-room or boss modifier. Only HP and ATK change with the floor. The Enemy Book (sheet) values `scaledBook` reads are in the last column as the superseded reference. Live MOV is capped at 6 (`Math.min(6, …)` on the non-story path, `dream.ts` L659): Steelwing Moth 7→6 and Bolt Gremlin 8→6 in the live columns; the sheet column still shows 7 and 8. The table above (O.9(i) final Factory enemy table: sheet scale, HP ×0.6, room modifiers) stays as the superseded reference. **Update (User decision, Nov 29 2026 3:44 PM CT (via Mechanic Researcher; user's words: "Yeah let's go with that", accepting MR's grid_livescale_1122 §5.1/§6.4 proposals)):** the HP ×0.6 rule, the O.9 per-room multipliers and the 60–85% band are dropped. This bare `scaledBook` table is the working Factory enemy table. The sheet-scale table above (HP ×0.6 and room modifiers) stays as the superseded reference. The room lineups stay as a level-design reference only. No win-rate or TTK figure is derived from this table here; (c) is now unblocked for Mechanic Researcher.

| Enemy (id) | HP F1 / F2 / F3 | ATK F1 / F2 / F3 | DEF | INT | RES | SPD | HIT | MOV | Enemy Book sheet values (HP / ATK / DEF / INT / RES / SPD / HIT / MOV) |
|---|---|---|---|---|---|---|---|---|---|
| Gearling (gearling) | 14 / 17 / 21 | 5 / 5 / 6 | 1 | 3 | 1 | 3 | 8 | 3 | 100 / 20 / 10 / 15 / 10 / 25 / 75 / 3 |
| Smoke Wraith (smoke-wraith) | 17 / 21 / 25 | 4 / 4 / 4 | 2 | 4 | 1 | 3 | 7 | 4 | 120 / 15 / 20 / 20 / 15 / 20 / 70 / 4 |
| Cog Titan (cog-titan) | 43 / 52 / 62 | 13 / 13 / 13 | 3 | 2 | 2 | 2 | 9 | 2 | 300 / 50 / 40 / 10 / 20 / 10 / 90 / 2 |
| Wireling (wireling) | 21 / 26 / 31 | 6 / 7 / 7 | 1 | 5 | 1 | 4 | 8 | 5 | 150 / 25 / 15 / 25 / 10 / 30 / 80 / 5 |
| Holo-Worker (holo-worker) | 11 / 14 / 16 | 3 / 3 / 3 | 0 | 6 | 2 | 5 | 9 | 6 | 80 / 10 / 5 / 30 / 25 / 40 / 85 / 6 |
| Forge Sentinel (forge-sentinel) | 29 / 35 / 41 | 10 / 10 / 11 | 3 | 2 | 3 | 2 | 9 | 3 | 200 / 40 / 30 / 10 / 35 / 15 / 85 / 3 |
| Dream Smelter (dream-smelter) | 50 / 61 / 72 | 15 / 15 / 16 | 4 | 1 | 3 | 2 | 6 | 1 | 350 / 60 / 50 / 5 / 30 / 5 / 60 / 1 |
| Steelwing Moth (steelwing-moth) | 13 / 16 / 19 | 8 / 8 / 8 | 1 | 4 | 1 | 6 | 8 | 6 | 90 / 30 / 10 / 20 / 10 / 50 / 80 / 7 |
| Bolt Gremlin (bolt-gremlin) | 9 / 10 / 12 | 4 / 4 / 4 | 0 | 2 | 1 | 8 | 8 | 6 | 60 / 15 / 5 / 10 / 10 / 60 / 75 / 8 |
| Overseer Drone (overseer-drone) | 14 / 17 / 21 | 5 / 5 / 6 | 2 | 8 | 3 | 4 | 9 | 4 | 100 / 20 / 20 / 40 / 30 / 30 / 90 / 4 |
| Mirror Self (mirror-self), F4, three on the floor | 70 (F4) | 9 (F4) | 2 | 4 | 2 | 4 | 7 | 4 | 450 / 35 / 30 / 40 / 35 / 25 / 50 / 4 |
| Real Alex (real-alex), F5 | 89 (F5) | 11 (F5) | 3 | 5 | 2 | 4 | 7 | 4 | 900 / 85 / 60 / 55 / 45 / 30 / 60 / 4 |

Open questions stay at 7.

### L.4 Review fixes, Oct 11, 2026 (review 2)

- The "20–30 minute session" is reworded wherever it was cited to Playtest Feedback (header, section 1, section 5 session line, B.4): it is an estimate from the team chat on Oct 4, 2026 and no playtest data exists.
- The stat scale is recorded as decided (Oct 11, 2026, reported via Game Master): the risk row, Appendix E.5, section 12 and Appendix K row 28 now say so. Open questions were re-ranked to 7: waking-world and dream chat rules merged into question 4, and question 5 is now the Mirror Self difficulty, retry rule and role.
- Stale open-question numbers in B.1, B.7, B.8 and E.6 were corrected.
- Appendix M added from the Oct 11 AI browser run.
- Second Playthrough run added to Appendix M (M.5) on Oct 11, 2026; M.2 and M.3 updated (m2 edit).
- Act structure fixed to match `WCD_Story_Beats.txt` (approved Oct 11, 2026 via Game Master): scene-range table added as section 1.1 (all ten ranges verified, no discrepancy); Act I is scenes 1–37 and all waking; the Dream Factory starts in Act II at scene 38 and the Mirror Self is a Dream Factory boss (scene 42), not an Act I boss; the build is relabelled "the current build (Act I plus the start of Act II)" except where quoting code or README; open question 2 now asks whether the first playable stops at scene 37 or includes the Dream Factory. Also edited: milestone header, section 4 and 5 wording, fail/win table, risk list, Appendix A row 1, B.4, B.6, Appendix K rows 27 and 29, and open question 5.
- Third Playthrough run added to Appendix M (M.6) on Oct 11, 2026; M.2 and M.3 updated (m3 edit).
- Scope set to scenes 1–77 and the five-choice dialogue wheel recorded (user direction, reported via Game Master on Oct 11, 2026): section 1.2 (scope, counts, build coverage), section 4.1 (dialogue wheel), Appendix N (scene table), Appendix K rows 30–31, section 7 (Dream Factory lock), section 8 budget rows, open questions 1, 2 and 5 reworded and merged to stay at 7, and section 11 cut list. At the time, the docs-level `WCD_Canon_Rulings.md` was an older 224-line copy without §10–12 (now kept as `sources/WCD_Canon_Rulings_pre-s13.md`).
- **Batch s13 (user decision, reported via Game Master, Oct 11-12, 2026):** new canon `WCD_Canon_Rulings.md` (321 lines) adopted. Diff against `sources/WCD_Canon_Rulings_pre-s13.md` (224 lines): §9 "Still open" removed, §10 Stats, §11 Dungeon crawl, §12 Choice wheel and §13 Dialogue flavor wheel added. Against the batch-2 copy (`sources/batch2/wcd_files_WCD_Canon_Rulings.md`, which already had §10–12), the only change is §13 (L304–321). The header still says 2026-10-05 and §7 and §9 are absent (Appendix K row 34). Section 4.1 rewritten to the seven-flavor wheel; new section 4.2 and `WCD_Dialogue_Spec.md`; 292-scene renumber with `WCD_Scene_List_292.txt` (sections 1.1, 1.2, D.1, D.3, D.4, E.3 table, E.6, B.8, risk list, K rows 21 and 31–35); Nightmare Lily given scene 184 with sheet stats and canon break object; open question 2 replaced (five-choice closed; U outcomes, H\*, tones and stat ties, group scenes, rule windows); `WCD_Stats_and_Dungeons.md` updated (boss scenes, E.1 table, hospital note, §13 pointer); `gdd.json` updated; cut pass re-run.
- **v2 dialogue (user decisions of Oct 12, 2026, relayed via Game Master):** `WCD_291_Scene_Dialogue_Assignment_v2_scored.txt` (read-only) adopted as the dialogue spec. Section 4.1 rewritten (no locks; +10/+7/+4/0/−4/−7/−10 per scene; Stay +5 / Help +10 / Leave −15 pop-ups; −15 no-show) with Canon §12/§13 rules marked superseded; section 4.2 rewritten (validation: 292 scenes, 179 with a wheel, 340 entries, 0 each-value-once violations); `WCD_Dialogue_Spec.md` regenerated from v2; open question 2 replaced; "Decided Oct 12" note in section 12; cut-list item 5 wording; Appendix K rows 31 and 35 updated and row 36 added (183b vs 184 conflict, open); `WCD_Stats_and_Dungeons.md` waking-wheel note marked superseded; `gdd.json` updated. Mechanic Researcher's affinity sim (Riley 90 by scene 33) used the old rules and needs a rerun. Canon, beats, legacy and v2 assignment files and `WCD_Scene_List_292.txt` were not edited. Backups: `/workspace/tmp/*.before-v2dialogue`.
- **Items, weapons and equipment (Oct 12, 2026):** Appendix O added (build values, Grok-filled, not user-authored; canon items with checked line numbers; conflicts); Appendix K rows 37–42 added; open question 5 extended by one sentence (coin/stone split); `gdd.json` updated (`items` block, conflicts 37–42, change log). Transcript citations corrected: the fall rule is L359 (not L362), the earlier "no equipment … no shop" line is L345 (not L344). Backups: `/workspace/tmp/*.before-items`.
- **Item balance (Oct 12, 2026):** Game Master fix: Appendix O moved after Appendix N so appendices run A–O (the running change-log section L.4 stays last); cross-references are by name and still resolve, and K rows 37 and 41 now point to O.7. User request: new O.7 "Proposal (GDD author): item balance and story acquisition": weapons as power multipliers and HIT % (all five elements reachable; gloves become Mind, SPD bonuses swapped for HIT), gear as flat DEF/RES in two tiers, Dreamstone prices checked against canon drops and room counts, consumables as % of max HP/DE (dream food 10%/15%, waking stone 20%, chocolate clears Shaken + 25% DE), and a story acquisition table split into sourced and proposed scenes, plus stall unlock and drop table. Figures from `/workspace/tmp/itembalance/balance.py`. O.2–O.4 build values unchanged. `gdd.json` gains `items.proposal_o7`. Backups: `/workspace/tmp/*.before-itembalance`.
- **Enemy elements and NG+ (Oct 12, 2026):** new O.8 "Enemy and boss elements (Proposal (GDD author), requested by the user Oct 12)": elements for all 40 enemy-book entries and every story boss (phase shifts for Real Alex, the Puppetmaster, the What-If trio and Death), per-realm mix of three elements, all five covered, counter weapons, turns-to-kill table from `/workspace/tmp/itembalance/elements.py`, proposed Unity `Element.cs` mapping (K row 38 stays open). User decision recorded: the right ending (one of 25) unlocks New Game Plus with the eco suit carried over, resolving O.7 gap 3; which ending is unconfirmed; NG+ eco-suit scaling is a proposal. O.7 gap 1 closed as a proposal; Appendix K rows 43–44 added. Open questions stay at 7. `gdd.json` mirrored (`items.enemy_elements_o8`, `items.new_game_plus`, conflicts, change log).
- **O.8 fix (Oct 12, 2026, Game Master request):** new O.8(h) (Proposal (GDD author)): iron rod options A (0.8× vs all), B (HIT −15%), C (0.85× "inert iron") compared on the 12 O.8(d) enemies with `/workspace/tmp/itembalance/elements_fix.py`; C recommended (power 1.3 kept, no canon conflict, no K row). Early Body counter: claws moved to a Factory F3 drop (O.7(c) drop table) over a "Hot coal" consumable (20 stones per Cog Titan fight, stall closed in the Factory). O.8(g) gaps 2–3 note the proposed fixes; reflect, NG+ and ending count unchanged. `gdd.json`: `items.enemy_elements_o8.fix_o8h`, drop table, change log. Backups: `/workspace/tmp/*.before-o8fix`.
- **Option C fight balance (User decision, Oct 12, 2026, relayed via Game Master):** new section 9.1 records Option C (Mirror-rev2 Option A Alex: base HP 200, DE 60, ATK 28, DEF 20, INT 26, RES 18, SPD 14, HIT 75, WIL 12; growth HP +25, DE +6, ATK +4, DEF +3, INT +3, RES +2.5, SPD +1, HIT +2, WIL +2, notes.md L253; enemy HP ×0.6). Canon Alex balance block marked superseded (canon file unchanged); O.7(b) restores table and O.8(d)/(h) inputs marked superseded; O.7 gap 2 resolved; open question 5, risk row and Appendix K row 29 updated (Mirror tuning closed; retry rule, Real Alex and Dreamstone heal stay open); Appendix E notes the HP ×0.6 rule; final enemy table on hold for Cog Titan and Dream Smelter boss tuning; new O.8(i) recomputed turns-to-kill (`/workspace/tmp/itembalance/elements_optC.py`). Small fix: O.8(b) Factory row now says the claws (Heat) drop on Factory F3 per O.8(h). Open questions stay at 7. `gdd.json` mirrored. Backups: `/workspace/tmp/*.before-optionC`.
- **Endings and affinity (User decision, Oct 12, 2026, relayed via Game Master):** new section 7.1: 25 endings (7 × good/neutral/bad + TRUE, LOSER, SIGMA, LONER) with table; Bible L64–65 and Canon L205, L315 (was L193, L301) marked superseded (GDD text kept); affinity −500..+500 with 0–100, −20..100 and 25/50/75/90 marked superseded in sections 4.2, 12, B.7, C.6; reachability from `WCD_Dialogue_Spec.md` (max +670..+850, min −855..−1,080, ×1 and clamp ±500 proposed); TBD defaults and right-choice candidate (scenes 252–254) as Proposal (GDD author); NG+ presumed TRUE, pending user confirmation (O.8(f), O.8(g) 6). O.8(b) Palace/Labyrinth rows and O.8(d) Cog Titan/Fragment Warden 'Counter available then?' fixed to the Factory F3 claw drop (O.8(h)). Appendix K: row 44 updated, rows 45–46 added (46 rows). Open question 2 gains (e); Q4 thresholds moved there; still 7. `gdd.json` mirrored. Backups: `/workspace/tmp/*.before-endings`.
- **MR affinity scaling (Oct 12, 2026, Game Master request):** section 7.1(c1) adds Mechanic Researcher's scaling as the primary proposal (notes.md L482–557): per-woman m = 380/(10×beats) (Riley 0.667, Amber 0.776, Lily 0.760, Anya 0.760, Jess 0.844, Sarah 0.809, Olivia 0.905), pop-ups half (+2.5/+5/−7.5), Good ≥ +320, Bad ≤ −150; GDD author ×1 kept as alternative with the basis difference explained; 7.1(d) marks TRUE, SIGMA, LONER, LOSER BLOCKED with fallback defaults. K row 46 and open question 2(e) updated; `gdd.json` mirrored. Backups: `/workspace/tmp/*.before-endings2`.
- **O.9 Dream Weavings, stronger weapons and gear (User decisions, Oct 12, 2026, relayed via Game Master; values Proposal (GDD author)):** section 9.1 records that canon §11 room enemy counts are kept and Mechanic Researcher's option (f) count cuts are rejected (notes.md L730–735, L779–784; notes not edited). New O.9: one Dream Weaving per weapon (9 incl. the iron rod; 5 close, 4 ranged multi-tile; 10–16 DE; statuses from `WCD_Specials_and_Status.txt`; casts at L1/L6/L15), overlap with canon Weave / Bible "Dream Weaving" / enemy Dream Weaver noted with a proposed relation; O.9(b) weapons and O.9(c) gear revised upward, O.7(a) and O.7 gear values marked superseded (text kept); O.9(d) turns-to-kill from `/workspace/tmp/itembalance/elements_o9.py`; sim export `/workspace/tmp/itembalance/o9_for_sim.json`. Open questions stay at 7. `gdd.json` mirrored (`items.proposal_o9`, `combat_balance_option_c.room_counts_decision`). Backups: `/workspace/tmp/*.before-o9`.
- **O.9 sim results and revision (Oct 12, 2026; values Proposal (GDD author)):** new O.9(e) summarises Mechanic Researcher's grid sims (notes.md L883–971, `sim/grid_o9_out.txt`; notes and sims not edited): Factory win rates at canon counts, no Factory area Weaving, DE dry over a floor, Titan/Smelter test invalid on open 7×7 grid (MR assumption), Mirror 0/1/14/49/76/90 (trousers), Sundering Drop near-unused, Lull Wave least gain. Revisions: 50% max-DE refill after each battle; Overseer Drone ATK ×0.8 in F2 R4; spear drop moved Palace F3 → Factory F3 R5 (O.7(c) row superseded, text kept); Holo HP unchanged (fallback ×0.4); Sundering Drop 14→10 DE, cooldown 2→1; Recall Volley 16→13 DE; Lull Wave 1.0→1.15; Weave strike 12 DE (9 with Intelligence) proposed, Appendix K row 47 added (47 rows). Old O.9(a) values marked superseded in place. Open items: room layout / heavy-movement rule; final enemy table on hold. Open questions stay at 7. Sim export `/workspace/tmp/itembalance/o9r_for_sim.json`. `gdd.json` mirrored (`items.proposal_o9.revision_o9e`). Backups: `/workspace/tmp/*.before-o9r`.
- **O.9(e) addendum (Oct 12, 2026, Game Master follow-up; Proposal (GDD author)):** (a) simulable anti-kite room rule: 7×7, 5 fixed obstacles, heavies (Cog Titan, Dream Smelter, Forge Sentinel) Immobilize Alex 1 turn on an adjacent hit (Specials L54), 3-tile leash to nearest heavy; (b) stall opens at scene 68 (after the Factory), so spear drop moved Factory F3 R5 → F2 R4 (O.7(c) and revision row 3 superseded in place; trousers unchanged); (c) rulings pending the user: win before death on lethal reflect, reflect by damage type, Weave strike dream/magic line, Weave strike DE TBD (12/9). Appendix K row 47 extended, rows 48–49 added (49 rows). Open questions stay at 7. `o9r_for_sim.json` gains `room_layout`, `rulings`; spear drop updated. `gdd.json` mirrored. Backups: `/workspace/tmp/*.before-o9r2`.
- **O.9(f) Rerun 2 results and revision (Oct 13, 2026; Proposal (GDD author)):** summarises MR rerun (notes.md L974–1044, `sim/grid_o9r_out.txt`; not edited): 4/13 on target (MR table marks 3 ✓ + F2 R1 edge), failing F2 R4 0, F3 R2 10, F3 R4 98/10.4 turns, F3 R5 23, F4 R2 46; pin + 3-tile leash cause heavy-room failures; DE refill holds (71–90); Mirror unchanged; Titan/Smelter solo 95–100; Thought Lance underused, Sundering Drop near-useless; MR assumptions listed. Changes: F2 R4 all enemies HP ×0.5 (Overseer ATK ×0.8 superseded, INT-based hit); leash 3→4; Sentinel+Titan damage ×0.8 in F3 R5/F4 R2, ×0.7 in F3 R2 (replaces Sentinel ×1.1); Smelter HP ×0.65 in F3 R4 (Holo ×0.4 fallback dropped); Sundering Drop power 2.0→2.4; heavy-room target ~10.5 turns pending user (Appendix K row 50; 50 rows). Open questions stay at 7. `o9r_for_sim.json` and `gdd.json` updated. Backups: `/workspace/tmp/*.before-o9r3`.
- **O.9(g) Final sim pass (Oct 13, 2026; Proposal (GDD author)):** records MR's combined O.9(f) run (notes.md L1047–1100, `sim/grid_o9f_out.txt`; not edited): 6/13 Factory rooms on target (F2 R2, F2 R4, F3 R1, F3 R3, F3 R5, F4 R2); F1 R2/R3 tutorials acceptable; F2 R1 85.1% and F3 R2 10.63 turns accepted as noise (proposal); F2 R3, F3 R4, F4 R1 too easy (open; untested follow-ups); Mirror trousers 0/6/12/49/77/87, none 0/4/9/44/70/82; DE 67–90 at room start, refill decisive (F3 R5 67 vs 6); Weaving casts listed, none dominant. O.9(f) clarified: damage cuts scale all enemy damage and stack with Titan ×0.9; Smelter ×0.65 replaces ×0.8; F3 R2 no heal. Open questions stay at 7. `gdd.json` mirrored (`items.proposal_o9.final_pass_o9g`). Backups: `/workspace/tmp/*.before-o9r4`.
- **O.9(h) Final table (Oct 13, 2026; Proposal (GDD author)):** records MR's final table (`sim/o9_final_table.md`, notes.md L1103–1122, `sim/grid_o9_final_out.txt`; not edited): 11/13 Factory rooms on target, F1 tutorials acceptable; easy-room damage multipliers F2 R3 Wireling/Gearling ×1.9, F4 R1 Holo/Wireling ×2.3, F3 R4 Smelter ×1.8 (HP ×0.65 kept), with MR's caution; full multiplier table included; Mirror and DE unchanged; no Weaving dominant. O.9(g) F2 R3/F3 R4/F4 R1 marked resolved by O.9(h). Game Master tuning target, Oct 13, 2026 (not a user decision): heavy rooms ≤11 turns, replacing 10.5 in Appendix K row 50 (user can override). Open questions stay at 7. `o9r_for_sim.json` room_mods and `gdd.json` updated. Backups: `/workspace/tmp/*.before-o9final`.
- **O.9(i) Easy-room revision and final Factory enemy table (Oct 13, 2026; Proposal (GDD author), source Mechanic Researcher's sims):** O.9(h) easy-room ×1.9 / ×2.3 / ×1.8 marked superseded (Game Master: near-one-shots; text kept). Game Master tuning rule (not a user decision): damage ≤×1.5, worst single enemy phase <35% max HP. Revised rows (o9_final_table.md, notes.md L1125–1153): F2 R3 Gearling → Smoke Wraith, no multipliers (84.0% / 7.29, worst 19%); F4 R1 Holo/Wireling damage ×1.5, HP ×1.8 (78.4% / 5.99, 30%); F3 R4 Smelter damage ×1.5, HP ×0.88 (83.8% / 10.50, 31%); still 11/13. O.9 final pending the user. Final Factory enemy stat table written (computed by `/workspace/tmp/itembalance/final_enemy_table.py`; no separate Titan/Smelter boss tuning, final-table values used); 'on hold' notes in section 9.1, O.9(g) and O.9(h) struck. `o9r_for_sim.json` room_mods and `gdd.json` updated. Open questions stay at 7. Backups: `/workspace/tmp/*.before-o9easy`.
- **O.9 locked (User decision, Oct 13, 2026, 7:55 AM CT, relayed by Grok Bot):** Factory balance in Appendix O.9 locked as final under Option C, incl. the O.9(i) enemy table (11/13 in band) and the easy-room fix. Current O.9 values relabelled 'User decision, Oct 13, 2026 (locked)' (Weavings final values, weapon and gear boosts, DE refill, spear drop F2 R4, room layout, room mods, enemy table); superseded rows kept as history; Game Master tuning rules keep their label, noted as covered by the lock. Not locked: Appendix K rows 47–49 stay open; dependency flagged at the top of O.9 (Weave strike 12/9 DE and dream line used in all sims; Mirror rates assume physical-only reflect and win-before-death). K row 50 marked covered by the lock for the Factory. `gdd.json` and `o9r_for_sim.json` mirrored. Backups: `/workspace/tmp/*.before-o9lock`.
- **Jobs, side quests and sleep time-skip (User decision, Oct 13, 2026 (via Game Master); values Proposal (GDD author)):** new section 7.2. User facts: Act I entry level; a promotion at each act start from Act II for doing a job well; pay $50 (1 phase) to $500 (6 phases); jobs tied to women and give affinity on −500..+500; side quests $25 in Act I, rising each act, with relationship, money or job gates and gift, money, stat or affinity rewards; sleep skip by weeks, months or the year, not past mandatory scenes. Proposals: pay table, 8 jobs, the 'done well' rule, a 10-rank ladder, job affinity caps, side-quest structure and curve, skip rules and the `MANDATORY_SCENE_DAYS` hook. SIGMA math (`/workspace/tmp/jobs/sigma_math.py`): about $113k at most, so not reachable; fix proposed (+25% per rank, doubling quests). Canon L212 $50 shift marked superseded (canon file unchanged). 7.1 (d) SIGMA and LOSER cross-referenced; Appendix K rows 51–53 added (53 rows). Open questions stay at 7. `gdd.json` gains `jobs_economy`. Backups: `/workspace/tmp/*.before-jobs`.
- **Skip table, K51 lock, Story Editor answers (Oct 13, 2026):** 7.2(e) `MANDATORY_SCENE_DAYS` filled from Story Editor's `/workspace/story-health/wcd-scene-skip-table.md` (127 mandatory / 165 skippable, 27 date, 34 promised; mandatory ranges listed); K53 resolved. **K51 locked (User decision, Oct 13, 2026 (via Game Master))**: +25% per rank, side quests doubling from $25, SIGMA $300k kept; the $100k alternative rejected. K52 (−1 per skipped day, floor 0) stays a Proposal pending the user (Game Master agrees). SIGMA rerun with attended-scene phases: ${c('locked_all_scenes_eff1.0'):,} (all scenes) / ${c('locked_mandatory_only_eff1.0'):,} (mandatory only), both reach $300k in Act X. TRUE story-replay path scored with v2 (`/workspace/tmp/jobs/true_path.py`): below Good for Riley, Anya and Jess. Open questions stay at 7. `gdd.json` mirrored. Backups: `/workspace/tmp/*.before-skiptable`.
- **Canon-pick bonus for TRUE (K46 ruling, User decision, Oct 13, 2026 (via Game Master); sizing Proposal (GDD author)):** new 7.1(g). Canon flavor picks (Story Editor's replay path) give extra affinity so all seven reach TRUE at +320 (MR Good line; +250 fallback shown). Recommended per-woman bonus per canon pick after scaling: Riley +7.3, Amber +2.1, Lily 0, Anya +3.9, Jess +5.1, Sarah +1.4, Olivia 0 (flat alternative +7.3). Non-canon check: best non-canon still Good (338–413), random Neutral (no Good runs), worst Bad. 7.1(d) TRUE marked resolved; K46 updated; the priority order stays a default. `gdd.json` mirrored. Backups: `/workspace/tmp/*.before-canonbonus`.
- **TRUE locked (Oct 13, 2026):** 7.1(e) right choice = sacrificing Alexa to Death (scenes 252–254), required together with all seven women ≥ +320 (User decision, Oct 13, 2026 (via Game Master)); 7.1(d) TRUE and fallback item 2 updated (old text kept); K46 updated. 7.1(g) per-woman canon-pick bonus sizing relabelled 'Proposal (GDD author), approved by Game Master Oct 13, 2026' (not a user decision). Ending priority order stays open for the user; NG+ on TRUE still pending, noted that TRUE is fully defined. `gdd.json` mirrored. Backups: `/workspace/tmp/*.before-truelock`.
- **true_path.py bug fix and Refuse proposal (Oct 13, 2026):** confirmed Story Editor's bug (v2 maps keyed per scene, not per woman; the 30 multi-map scenes scored every woman on the last map). Fixed and rerun: canon no-bonus totals Riley 252, Amber 381, Lily 369, Anya 366, Jess 299, Sarah 404, Olivia 340; per-woman bonus at +320 now Riley +1.5, Jess +0.6, others 0 (flat +1.5); label kept 'Proposal (GDD author), approved by Game Master Oct 13, 2026', recomputed values need Game Master's recheck. Non-canon check rerun: best non-canon Good for 5 of 7 (Riley 297, Anya 303 at Neutral), random Neutral, worst Bad. New 7.1(h): Story Editor's Alexa Refuse branch (15% toll, TRUE_LOCKED fall-through, stays-asleep LOSER variant) as Story Editor's proposal pending the user; toll analysis added; priority order still open. Backups: `/workspace/tmp/*.before-truefix`.
- **Band +290 and bonus approval (Game Master ruling, Oct 13, 2026 (not a user decision)):** the corrected canon-pick bonus (Riley +1.5, Jess +0.6, others 0) is approved by Game Master. Per-woman Good band lowered to +290 in 7.1 (c1), (d) and (g), K46 and 7.2(c); old +320 struck; TRUE stays +320; the user's −500..+500 range is unchanged. Rerun (2000 runs, seed 1234): best non-canon Good for all 7 (lowest Riley 297), random highest run 132 (well below 290, Neutral), worst −419 to −500 (Bad). Refuse toll in the GDD-author form (15% of positive affinity, floor 0) approved by Game Master, pending the user; recomputed: lowest score that stays Good is +342; canon women still Good after the toll: Amber, Lily, Anya, Sarah. Backups: `/workspace/tmp/*.before-band290`.
- **Refuse branch locked, +290 confirmed (User decision, Oct 18, 2026 (via Game Master)):** 7.1(h) locked: 15% toll on positive affinity only (rounded toward 0, floor 0), selector after Refuse TRUE_LOCKED → SIGMA > LONER > LOSER > per-woman, and the stays-asleep LOSER variant. Per-woman Good band +290 relabelled as a user decision in 7.1 (c1), (d), (g), (h), K46 and 7.2(c). General ending priority (7.1(d) item 6) still open, since the lock covers the Refuse branch only. The stays-asleep trigger (does per-woman count Good only?) is still open. Story Editor's pending questions listed in 7.1(h): canon line, reversibility, tie rule (toll size and 26th-ending question settled by the lock). `gdd.json` mirrored. Backups: `/workspace/tmp/*.before-refuselock`.
- **Canon pending values, priority lock and tidy-up (Oct 18, 2026):** general ending priority locked (User decision, Oct 18, 2026 (via Game Master)): TRUE > SIGMA > LONER > LOSER > per-woman (7.1(d) item 6; K46); the Refuse note now follows it. §4.1 notes that the user's v2 supersedes canon §13 and the −8 miss, and that v2 sets Boundary +5, Justify −10 and Accept collateral −15. New 7.1(i) (Proposal (GDD author), pending the user): start 0; gates ≥ 0 / ≥ +20 / ≥ +40 (`/workspace/tmp/jobs/gates.py`); Boundary +5, Justify −10, nightmare reject +8 and video −20 as raw × m; no band or canon-path change. Tidy: open question 2(e) now lists the gates and +290/+320; L203 and fallback bands point to the current bands (Bad −150 labelled MR proposal, not locked); Gift +5 labelled proposal; 7.1(c) 'not rescaled' updated. Open questions stay at 7. `gdd.json` mirrored. Backups: `/workspace/tmp/*.before-canonvals`.
- **Gate scenes (Oct 18, 2026):** 7.1(i) gains Story Editor's per-woman gate scene table (Story Editor inference, Oct 18, 2026; pending the user); canon-path affinity before each scene verified with `gates.py` and matches Story Editor's figures. Gates are ≥, so Sarah's exact 0 passes. Proposals: Lily home = scene 134 (+77); Olivia's gates are per-woman checks, not a strict order. Jess options (a)–(d) listed, not chosen; Story Editor is taking them to the user. `gdd.json` mirrored. Backups: `/workspace/tmp/*.before-gatescenes`.
- **Jess fix (User decision, Oct 18, 2026 (via Story Editor)):** 7.1(i) records option (d), front-loading Jess's affinity in her early scenes; (a)–(c) struck as not chosen. Placeholder: Story Editor's rescore of Jess's early v2 scenes is pending; recheck her gates with `gates.py` when it arrives. Story Editor agrees with the Lily 134 and Olivia per-scene proposals (still pending the user). `gdd.json` mirrored. Backups: `/workspace/tmp/*.before-jessfix`.
- **Jess rescore verified (Oct 18, 2026):** `true_path.py` and `gates.py` rerun on the current v2 sheet; all of Story Editor's figures match (Jess +6 before 15, +31 before 166, +78 at 192; base and end 329; bonus 0; ceilings 405/447/334; others unchanged; random mean −21). Canon-pick bonus is now Riley +1.5, others 0 (Jess +0.6 superseded by the front-load, struck). Non-canon check: best non-canon ≥ 290 for all seven, random max 132 (Neutral), worst Bad. 7.1(g), (h) (Jess toll 329 → 279, Neutral) and (i) updated; 'first above +10 at 166' struck. Jess's repair gate at scene 192 is a Proposal (GDD author) pending the user; her missing Act VIII scene stays with the user. Backups: `/workspace/tmp/*.before-jessrescore`.
- **7.1(i), Gift, Bad and anyBand locked (User decision, Oct 18, 2026 (via Game Master)):** the six 7.1(i) values (start 0; gates ≥ 0 / ≥ +20 / ≥ +40; Boundary +5×m, Justify −10×m, nightmare reject +8×m, Riley's video −20×m) and the extras rule; Gift +5 (once per woman per act is standing canon, §6 L211 / §12 L312); Bad ≤ −150 in (c1), (d), (i), open question 2(e) and K46; per-woman anyBand with ties to the woman met first (first meetings 2/3/4/5/7/10/30 from the scene list, mandatory in the skip table). Analysis: 'stays asleep' is unreachable under anyBand (all seven meetings are mandatory; Refuse does not un-meet), flagged for the user. Still Proposals pending the user: Jess's repair check at scene 192, Lily's home at 134, Olivia's unordered checks. Old labels struck. Open questions stay at 7. `gdd.json` mirrored. Backups: `/workspace/tmp/*.before-ilock`.
- **Stays-asleep trigger and gate rulings (Game Master ruling, Oct 18, 2026 (user may override); not user decisions):** 7.1(h): after Refuse, all seven women Bad (≤ −150) after the toll → LOSER 'stays asleep' instead of a per-woman Bad ending; reachable, because the toll leaves negatives unchanged and the worst path ends at −419 to −500 for all seven. The unreachability analysis is struck as superseded. Gate scene IDs, Lily home 134 and Olivia's unordered checks relabelled as Game Master rulings; Jess at 192 stays a Proposal pending the user. K46 updated. Backups: `/workspace/tmp/*.before-asleep`.
- **293-scene renumber (User decision, Oct 18, 2026 (via Story Editor)):** new scene 192 "Street — Jess's call: cleared" (Act VIII, skippable) is Jess's Act VIII repair gate (+78); scene refs ≥ 192 shifted +1 in current-state text (act tables 1.1/Appendix, TRUE choice 253–255, Refuse branch, finale 288–293, MANDATORY_SCENE_DAYS, no-show list, gate table, anchors, Death phases, O.7(c) acquisition, K21/K32/K44/K46/K53); change-log history and struck text kept in old numbers. Line cites updated: Beats +6 from L1203, v2 +7 from L1431, Scene list +1 from scene 192, TRUE-path doc L674→L676. Skip table recount: 293 rows, 127 mandatory / 166 skippable. Jess repair-gate Proposal superseded. Scripts rerun (true_path, gates, sigma_math VIII = 26): totals Riley 321, Amber 381, Lily 369, Anya 366, Jess 338, Sarah 404, Olivia 340; Jess toll 338 → 287 (Neutral); SIGMA $341,048 / $305,235 (fix), skip-table rerun $341,248 / $305,405 and $387,012 / $344,306. Backups: `/workspace/tmp/*.before-293`.
- **2026-10-18:** O.9(a) Lucid Flurry wording clarified (L2106): 0.90 per hit × 2 = 1.80 total per cast, unchanged locked value. o9r_for_sim.json now carries hits, power_per_hit and total for every Weaving; Flurry was the only multi-hit entry, and multi-target powers apply per target. Mechanic Researcher is rerunning O.9(i) and the Mirror rows, which had used 3.24×.
- **2026-10-18 (later):** Lucid Flurry is now a User decision, Oct 18, 2026 (via Game Master): power 1.8 per hit × the 0.9 two-hit factor × 2 hits = 3.24× per cast, matching `combat.ts`. This keeps the locked O.9(i) Factory and Mirror results, which were simmed at 3.24×. The earlier 1.80-total clarification and Mechanic Researcher's 0.9×2 drift rerun (`flurry_rerun_o9.md`) are superseded, and no room fixes are needed. `o9r_for_sim.json` now has `power_per_hit` 1.8, `hit_factor` 0.9, `hits` 2 and `total` 3.24.
- **2026-10-18:** Open question 5 (L600): the 35% and 29% five-try Mirror odds are now labelled "current build" (old Act I stats, Mirror 52 HP), as Mechanic Researcher asked. They don't apply to canon-scale options A or B. No values changed.
- **2026-10-18 (3:27 PM CT ruling):** Dreamstone rule recorded as a User decision, Oct 18, 2026, 3:27 PM CT (via Playtest Feedback): a use item that either restores a percentage of DE or exits the dungeon (Disgaea-style), with no HP heal. The build's +16 heal is retired, and the three.js dream stone and waking stone merge into it once approved *(merge relabelled Proposal (GDD author), pending the user; see the next entries)*. The rule is added after the Dreamstone heal note in section 9.1. Updated: open question 5, K row 39, the O.4 waking stone row and the O.7 waking stone proposal (struck). Still open for the user: the DE percentage, whether it's also currency (Canon L138), and mid-fight versus between-floors exit. Also logged: Real Alex is a boss (user, Oct 18, 2026, via Playtest Feedback). Open questions stay at 7.
- **2026-10-18 (3:28 PM CT ruling):** The Dreamstone restores 10% of Dream Energy (User decision, Oct 18, 2026, via Playtest Feedback: "Make it restore 10%"). I read this as 10% of max DE; that reading is mine, not the user's. Updated: the rule at L546, open question 5 at L602 and K row 39 at L1403. Still open: whether it's also currency, and whether the exit works mid-fight or only between floors.
- **2026-10-18 (Game Master fix):** The waking stone merge and the strikes at O.4 L1686 and O.7 L1834 are relabelled "Proposal (GDD author), pending the user". They are no longer described as part of the user's Dreamstone ruling, which covers only the Dreamstone. Added to the open list (L546, L602, K row 39 at L1403): "Does a separate HP consumable (the waking stone) stay?"
- **2026-10-18 (3:48 PM CT ruling):** New section 9.2 records two User decision, Oct 18, 2026, 3:48 PM CT (via Playtest Feedback)s. (a) The dream currency is Dreamage. Dreamstones are only the use item, which supersedes Canon L138 currency, Bible L40 and the build's dream coins. (b) Dream combat is Guided Fate Paradox-style turn-based grid combat on the floor itself: one action per turn (Attack, Weave, Use Item, Move), then all enemies on the floor act, and enemies attack when Alex is spotted and in sight range. This supersedes the separate battle screen, and the O.9 win rates need a re-sim. Updated: the Dreamstone rule (currency question closed, exit question reframed), open questions 3 and 5, K row 9 (resolved) and K row 39. The new open points are folded into open question 3, so the count stays at 7. No values proposed.
- **2026-10-18 (Game Master follow-up on the 3:48 PM CT ruling):** Section 9.2 now has a combat spec skeleton with only the user's words, and the open list is expanded to 13 points: grid size, sight, facing and diagonals, turn order, SPD and evasion, Weave tiles and DE, stealth, authored versus random floors, defeat rule, exit mid-fight, waking stone, balance carry-over and Dreamage drops. The Blender chat L37 "not The Guided Fate Paradox" line is marked superseded; canon's no-shuffle floors are left open. Grok's `dungeon.ts` grid combat is noted as needing the user's confirmation. The O.7 canon summary line "Dreamstone: currency" is struck as superseded. Marked "pending re-check under grid combat" with no values struck: section 9.1, the O.9 lock, K47–49, the Mirror and Real Alex sims (open question 5) and Lucid Flurry.
- **2026-10-18 (Game Master review of section 9.2):** The Grok workspace note now also lists W/A/D stepping, the "K/3 down" counter, DreamBar and stack-halving defeat, with file and line, plus an open question: build on `dungeon.ts` or replace it (tied to "keep Grok's systems or ours"; Mechanic Researcher's comparison is to be cited when it lands). Open question 3 now carries the full list. Turn order, SPD/evasion/HIT and the defeat rule wording are sharpened. gdd.json mirrors the list.
- **2026-10-18 (Mechanic Researcher GFP research):** Section 9.2 now has a "Canon lines this ruling touches" list. L217 GFP "structure only" is superseded on combat. L233 "one room, one encounter, no wandering overlap" is flagged as a conflict for the user, not struck. L27 no-flee and L226 defeat stay open. L138 was already superseded. Mechanic Researcher's three notes are cited in the Grok workspace paragraph. Open points 14–18 are added to the 9.2 list: move range and turning cost, DE and cooldowns ticking on Move, a replacement for the per-battle refill and room rules, sealed boss arenas, and the balance success metric. Open questions stay at 7.
- **2026-10-18 (Mechanic Researcher merge):** MR's eight re-sim blockers are merged into the existing 9.2 open points with no duplicates. Point 2 adds what counts as "spotted", point 16 spells out the per-room rules, point 17 names the boss fights and point 10 notes the build's stone is a free instant exit with no DE option. L217 now adds "or level loop", and the defeat cite is `dungeon.ts` L373–388. The `locked_numbers_at_risk.md` citation now says it has 14 open rules.
- **2026-10-18 (4:11 PM CT, user direct):** Canon L233 "One room, one encounter. No wandering overlap." is overwritten in section 9.2 (the canon file is untouched). Guard is added to the 9.2 skeleton as an extra action, with its effect still open. Open point 3 notes that the Grok build gives a separate move budget on top of the action. Both are User decision, Oct 18, 2026, 4:11 PM CT (direct, in my chat).
- **2026-10-18 (4:17 PM CT, user direct):** The section 9.2 action menu is recorded. Attack is the build's Strike. Weave is a skill submenu that now holds Focus and Reject. Item opens the inventory, holding the waking stone, dream food and the Dreamstone. Move, Guard, Soul Gate and End turn are their own actions ("intern function" is read as end turn). The waking stone stays as a separate item, so the merge proposal is withdrawn in 9.1, open question 5, K39, O.4 and O.7, and its heal value stays open. All of this is a User decision, Oct 18, 2026, 4:17 PM CT (direct, in my chat).
- **2026-10-18 (Game Master tidy):** The 9.2 skeleton's "Player turn" line now points to the full 4:17 PM CT menu, and notes that whether End turn uses the one action is open.
- **2026-10-18 (4:31 PM CT, user direct):** The waking stone heals 20% of health ("of max HP" is my reading), which matches the O.7 proposal and supersedes the build's +16. End turn skips to the enemy turn. Updated: the section 9.2 skeleton and action menu, open point 11, and the O.4 and O.7 rows. Both are a User decision, Oct 18, 2026, 4:31 PM CT (direct, in my chat).
- **2026-10-24:** Section 9.2 gets a "Proposed defaults for the open points" block, all Proposal (GDD author), pending the user, so the grid-combat re-sim can start once the user answers. It covers authored floors on the 34×18 grid, drawn sight tiles that walls block, Move up to MOV with free turning, Alex-first turn order, regen ticking on Move, a 50% DE refill at the stairs, sealed boss arenas, a per-floor 60–85% metric, canon defeat, and the exit only while unspotted. Values marked "sim" are starting values. Nothing is decided.
- **2026-10-24 (5:45 PM CT, user via Mechanic Researcher):** Seven of the section 9.2 proposed defaults are relabelled User decision, Oct 24 2026 5:45 PM CT (via Mechanic Researcher): authored floors on the 34×18 grid; enemy sight tiles shown on the floor, blocked by walls; one Move up to Alex's move stat with free turning; Alex first, then every enemy; DE regen every turn, Move included; sealed boss arenas; Dreamstone exit only while no enemy has spotted Alex. Not approved: the defeat proposal (wake at checkpoint, no loot loss); replacement pending the user; conflict notes kept (canon no loot loss, build halves stacks, Blender chat 50%). Still open with no proposal: the replacement for the per-battle DE refill and room rules, and the per-fight win-rate target; Mechanic Researcher's working assumption (not a decision) is a re-test with no per-battle refill against the old 60–85% target. Updated: 9.2 open points 1, 2, 4, 8, 9, 10, 14, 15, 16, 17, 18; the section 9.1 Dreamstone rule. `gdd.json` mirrored (`decisions.combat_gfp_grid_2026_10_18.approved_2026_10_24`, `decisions.dreamstone_2026_10_18.exit_while_spotted`). Open questions stay at 7. Backups: `/workspace/tmp/*.before-gridapproved`.
- **2026-10-24 (5:58 PM CT, user via Mechanic Researcher):** Two User decision, Oct 24 2026 5:58 PM CT (via Mechanic Researcher)s, user's words: "Dream energy auto Regen 1% each turn player stays on same tile. a 50% or above floor success rate is good." (1) DE regenerates 1% per turn only on turns Alex stays on the same tile ("of max DE" is a Proposal (GDD author) reading); this supersedes the 5:45 PM CT item 5 (struck, kept) and replaces the +4 proposal; open: whether turning in place, Guard, Weave or Item without moving counts as staying; build note: +4 every turn (`dungeon.ts` L594). (2) A floor success rate of 50% or more is good; open point 18 closed, replacing the 60–85% working assumption and the per-floor proposal. Open point 16 stays open, with a note that Mechanic Researcher's re-sim (`grid_rerun_1024.md` L74–82) found F3 runs out of DE with no refill, supporting the 50% stairs-refill proposal (still a proposal). Stale §12 entries fixed: open question 3's lists and open question 5's exit line. `gdd.json` mirrored. Open questions stay at 7. Backups: `/workspace/tmp/*.before-regen1`.
- **2026-10-25 (8:29 AM CT, user via Game Master):** User decision, Oct 25 2026 8:29 AM CT (via Game Master), user's words: "Lock 8% regen, all Alex stats +30%, no fixes". (1) DE regen is 8% per turn, superseding the Oct 24 5:58 PM CT 1% rule (struck, kept, in open point 15 and default 15); same-tile condition kept per Game Master (user didn't restate it); "of max DE" is a Proposal (GDD author) reading. (2) All Alex base stats +30% over the locked Option A rev2 base (section 9.1 "Alex's stats" paragraph, notes.md L253); new section 9.1 table shows old → new as Proposal (GDD author), computed; locked values unchanged; rounding open; the sim bumped only HP/ATK/DEF. (3) "No fixes" recorded as Game Master's interpretation: no P1–P4 room changes. (4) A 33% whole-floor clear target from Game Master is recorded as not in the user's quote, conflicting with the Oct 24 50% decision, pending confirmation; 50% stands. (5) Supporting sim: `/workspace/research/other-game/mechanics-review/sim/grid_alexstats_1025.md`. Defeat rule still open. Open question 3 updated. `gdd.json` mirrored (`decisions.regen8_alexstats_2026_10_25`). Open questions stay at 7. Backups: `/workspace/tmp/*.before-regen8`.
- **2026-10-25 (8:57 AM CT, user via Game Master):** Dreamstone exit rule (works only while no enemy has spotted Alex, approved Oct 24 5:45 PM CT) marked Confirmed by user, Oct 25 2026 8:57 AM CT (via Game Master), user's words: "Yes confirm the stone". Updated: section 9.1 Dreamstone rule, section 9.2 "what this reopens" note and L27 canon note, open point 10, default 10, open questions 3 and 5. No open list held it any more, and no open question became empty. Open question 3 wording fixed: the struck 1% now has 8% next to it. `gdd.json` mirrored (`decisions.dreamstone_2026_10_18.exit_while_spotted`). Open questions stay at 7. Backups: `/workspace/tmp/*.before-stoneconfirm`.
- **2026-10-25 (8:57 AM CT, user answers via Game Master):** User decision, Oct 25 2026 8:57 AM CT (via Game Master), user's words: "Yes 33%, or higher HP, de, attack, def, int, res, spd, and hit. same tile yes . And make de regeneration 5% if things become too easy". (1) Target is a whole-floor clear of 33% or more, superseding the Oct 24 50% decision (struck, kept); the 33% pending notes are now confirmed. (2) +30% applies to HP, DE, ATK, DEF, INT, RES, SPD and HIT; WIL stays at 12 (not listed; reading shared with Game Master); table rows now user-decided, values computed and unrounded, rounding open. (3) Same-tile regen condition confirmed by the user ("kept per Game Master" label struck). (4) Regen stays 8% with a user fallback to 5% if things become too easy; which applies is pending Mechanic Researcher's sim. Updated: section 9.1 +30% block and table, open points 15 and 18, defaults 15 and 18, open question 3. `gdd.json` mirrored. Open questions stay at 7. Same backups (`*.before-stoneconfirm`).
- **2026-10-25 (9:24 and 9:26 AM CT, user via Game Master):** User decision, Oct 25 2026 9:24 AM CT (via Game Master): "Go with the new stuff and 5% de regen"; User decision, Oct 25 2026 9:26 AM CT (via Game Master): "Yes, both". Meaning of "both" per Game Master's relay (the quote doesn't state it): dream food heals 10% max HP / 15% max DE, and gear scales with the new stats. (1) DE regen is 5% per turn on same-tile turns only; 8% struck (kept), fallback wording struck, 8% vs 5% closed. (2) Dream food 10% / 15% replaces the build's +12 HP / +6 DE (`dungeon.ts` L1191–1192; O.4 row struck) and makes O.7(b) decided. (3) Gear scales with the new stats (decided); formula open (the O.7 flat DEF/RES proposal is not a scaling formula). (4) Section 9.1 +30% opener now names the eight stats. (5) Height row: canon 6'0" (Bible L101); 1.78 m is the current build value (world.tsx L339); 1.83 m pending via `chars-height.diff` (per Game Master). Rounding and defeat stay open. Open questions stay at 7. `gdd.json` mirrored. Backups: `/workspace/tmp/*.before-lock0926`.
- **2026-10-25 (gear scaling proposal):** Next to the O.7 flat gear rule, a Proposal (GDD author), pending the user (based on Game Master's suggestion): each gear piece's flat bonus ×1.3, matching the +30% stats, applied to the current locked O.9(c) values (L2237–2241 before this edit; the O.7 values are superseded, L1900): Cap T1 DEF/RES 7.8, T2 15.6; Coat 19.5 / 39; Wraps RES 19.5 / 39; Trousers 10.4 / 20.8; Boots SPD 5.2 / 10.4. Unrounded; rounding follows the open stat-rounding rule. MOV (boots +1, `dream.ts` L143; cap 6, L417) unchanged (proposal). `gdd.json` gear field updated. Open questions stay at 7. Backups: `/workspace/tmp/*.before-gearprop`.
- **2026-10-25 (10:19–10:31 AM CT, user via Game Master):** (1) User decision, Oct 25 2026 10:21 AM CT (via Game Master): "Round to the nearest whole number" for stats and gear; section 9.1 table gets a rounded column (HP 260, DE 78, ATK 36, DEF 26, INT 34, RES 23, SPD 18, HIT 98, 97.5 half up); O.7 gear proposal rounded (Cap 8/16, Coat 20/39, Wraps 20/39, Trousers 10/21, Boots SPD 5/10), formula still pending the user; rounding closed (it was inside open question 3, not one of the 7, so the count stays 7). (2) Fear lock fix: 1 turn of Fear immunity after Fear ends, no refresh while active (User decision, Oct 25 2026 10:19 AM and 10:31 AM CT (via Game Master)). (3) Fear land chance = enemy INT / (enemy INT + Alex RES), clamped 5–95% (User decision, Oct 25 2026 10:31 AM CT (via Game Master)). (4) WIL merged into RES (User decision, Oct 25 2026 10:31 AM CT (via Game Master)): WIL struck in section 9.1 (base, growth, +30% row); rules rewired to RES at the Bible L39 rows (Appendix A row 4, the Guard/Willpower note, the Mirror proposal), the Sarah necklace (O.4, O.7(b)), the `DreamCombatRules.cs` Reject roll and the canon §10 note; build WIL rows annotated, code unchanged; WIL's old value open. (5) Reject Weave numbers marked Pending, Mechanic Researcher sim. New section 9.3. Defeat stays open. `gdd.json` mirrored. Backups: `/workspace/tmp/*.before-fear1025`.
- **2026-10-25 (10:32 AM CT, user via Game Master):** User decision, Oct 25 2026 10:32 AM CT (via Game Master): implement the remaining status effects. New section 9.4 specs the 9 missing negatives (Confusion/Overwhelm, Buff Erase, Immobilize/Webbed, Stun, Defense Down, Speed Down, Curse, Disarm, Item Steal) and 10 positives (Overclock/Speed Up, Ally Buff, Heal/HoT, Revive, Invulnerability, Damage Reflect, Magic Resistance Up, Attack Power Up (Dark), SPD Gain (Dark), Protection) from `WCD_Specials_and_Status.txt` with line cites. Count check: 14 negative (L49–62) and 10 positive (L65–77); 5 built + 9 missing = 14; no mismatch. Only sourced value: Invulnerability 1 turn (L28). Durations, stack/refresh, magnitudes and resist stats are Open in the per-effect table (not added to the 7 open questions). `gdd.json` gains `decisions.status_effects_2026_10_25`. Open questions stay at 7. Backups: `/workspace/tmp/*.before-status1025`.
- **2026-10-25 (Game Master review of fear1025):** gear formula (O.9(c) × 1.3, rounded) marked decided as a Game Master ruling: GM reads the user's 9:26 AM CT 'Yes, both' as approving x1.3 (not a direct user decision) in section 9.1 and Appendix O.7; removed from `gdd.json` open. WIL→RES rewires kept (necklace, Unity Reject roll, Bible L39); necklace "flagged" wording dropped. Reject roll pending the user's pick of R1/R2/R3 (`/workspace/research/other-game/mechanics-review/sim/grid_reject_1025.md` L16–18). WIL's old values stay Open; Game Master is asking the user. Open questions stay at 7. Backups: `/workspace/tmp/*.before-rev1025`.
- **2026-10-25 (Game Master review of status1025):** section 9.4 gains a draft-values table for all 19 missing effects (duration, stack/refresh, resist stat RES/DEF/SPD/none, magnitude, rationale), every value Proposal (GDD author), scaled to the +30% Alex stats, the Fear 1-turn + immunity pattern, reflect 25% (Canon L165) and Invulnerability 1 turn (sheet L28). Stun settled from code: only Alex's Weave stuns enemies (`wcd-grok-current/src/game/logic.ts` L846–850, L683–686; same in older copies L249/265/333); the grid `dungeon.ts` has none; Stun on Alex stays missing; Appendix A row 4 updated. O.9 Flare Shot row now cites the O.9 proposal, not sheet L56. Open questions stay at 7.
- **2026-10-25 (10:51 AM CT, user via Game Master):** all 19 section 9.4 status-effect values relabelled User decision, Oct 25 2026 10:51 AM CT (via Game Master) (were Proposal (GDD author)). Defense Down magnitude now reads DEF −25% (26 → 20, −6). O.9 Flare Shot label tidied to "O.9 values, locked Oct 13". Reject R1/R2/R3 and WIL's old values stay open. Build spec written to `/workspace/tmp/WCD_status_effects_spec_1025.md`. Open questions stay at 7. Backups: `/workspace/tmp/*.before-statusok1025`.
- **2026-10-25 (10:54 AM CT, user via Game Master):** User decision, Oct 25 2026 10:54 AM CT (via Game Master), user's words: "Make the debuff effects do 5% instead of 25%, up to five stacks reaching up to 25% and keep it so that it last only three turns". Section 9.4 Defense Down and Speed Down (the only % stat debuffs there) now stack: −5% per stack, up to 5 stacks (−25%), 3 turns. Per-stack table for Alex DEF 26 and SPD 18 both ways; Proposal (GDD author): round the total (DEF −1/−3/−4/−5/−7; SPD −1/−2/−3/−4/−5). Refresh on a new stack is Open, with a Proposal (GDD author) that each stack refreshes all to 3 turns and all drop together (section 9.4 note, not an open question). Spec updated. Open questions stay at 7. Backups: `/workspace/tmp/*.before-debuff1025`.
- **2026-10-25 (10:56 AM CT, user via Game Master):** User decision, Oct 25 2026 10:56 AM CT (via Game Master), user's words: "When a new stack lands one additional turn is added to the turn counter Capped at three turns". Section 9.4 stat debuffs (Defense Down, Speed Down): one shared timer for all stacks; the first stack starts it at 3 (the 10:54 AM CT rule: debuffs last 3 turns); each new stack adds 1 turn, capped at 3; all stacks drop together when the timer hits 0. So a new stack only extends the timer if turns have already ticked down. The refresh proposal is struck. Rounding the total, half up, is now a Game Master ruling, Oct 25: applies the user's nearest-whole rule (10:21 AM CT) to stacks (not a user decision); the per-stack rounding column is marked rejected. `gdd.json` and the build spec updated; the refresh item removed from the spec's Pending. Open questions stay at 7. Backups: `/workspace/tmp/*.before-debuff2`.
- **2026-10-25 (11:00 AM CT, user via Game Master):** User decision, Oct 25 2026 11:00 AM CT (via Game Master), user's words: "Merged stat is named Willpower and gets RES's points". The merged stat is renamed RES → Willpower in current text (section 9.1 table and stat list, section 9.3 Fear formula and merge note, section 9.4 resist formulas, the R1/R2/R3 Reject options, open question 3, the Bible L39 rows, the Sarah necklace (+5 Willpower, matches canon L143), the decided gear table and O.9(c) Cap/Wraps). Alex Willpower 18 base / 23 after +30%; gear Cap 8/16, Wraps 20/39. WIL's old values (12, +2; build 5) dropped; that Open item is closed. Willpower resists INT damage when Alex defends. Build code keeps WIL/RES names (not changed). Enemy RES columns, historical/struck text and quotes kept. `gdd.json` and the spec updated. Open questions stay at 7. Backups: `/workspace/tmp/*.before-willpower1025`.
- **2026-10-25 (11:01 AM CT, user via Game Master):** User decision, Oct 25 2026 11:01 AM CT (via Game Master), user's words: "Yeah pic rejection option 3". Reject Weave is R3: chance per try = Alex Willpower / (Willpower + enemy INT), a fail costs 15 HP (`/workspace/research/other-game/mechanics-review/sim/grid_reject_1025.md` L16–18); clamp 5–95% is a Game Master ruling (mirrors fear) (the sim gives no Reject clamp; its only clamp is Fear's, L4). R1/R2 struck; 'Pending' replaced in default 6, section 9.3 and the `DreamCombatRules.cs` note. Real Alex beatability resolved: 81.8% / 80.1% after the Mirror (L33–34), standalone 62.5–81.1% (L43); the sim's break object 150 is still MR's open value (L4). `gdd.json` and the spec updated; Reject removed from the spec's Pending. Open questions stay at 7. Backups: `/workspace/tmp/*.before-reject1025`.
- **2026-10-25 (11:04 AM CT, user via Game Master):** User decision, Oct 25 2026 11:04 AM CT (via Game Master) (user answered "Yeah"): enemies keep RES; Willpower is Alex-only. Closed in section 9.3 and `gdd.json` `willpower_rename_2026_10_25`; spec rename note updated. Open questions stay at 7. Backups: `/workspace/tmp/*.before-enemyres1025`.
- **2026-10-25 (11:23 AM CT, user direct):** User decision, Oct 25 2026 11:23 AM CT (direct), user's words: "Make the damage reflected based off of what attack Alex used for example if Alex uses a physical attack and the damage is reflected is a physical damage attack and if he uses a magical attack then it will reflect magical damage dream attacks should be weakened against resistance or in Alex case willpower it will physical attacks it would be lessened by Alex or enemy's defense". reflected damage (25% of the hit, Canon L165) takes the type of the attack that triggered it: a physical attack reflects as physical damage, reduced by the defender's DEF; a magical/dream (INT) attack reflects as dream damage, reduced by Alex's Willpower (or RES when the defender is an enemy). General rule: dream attacks are reduced by RES or Willpower, physical attacks by DEF; this matches the existing formulas (ATK × power × 100 / (100 + DEF); INT × power × 100 / (100 + RES), Canon L109–111, Appendix O.8). Closed Appendix K row 49 and section 9.4 (sheet table and approved values); spec Damage Reflect row updated and the item removed from Pending. Flag: replaces the sources' per-enemy reflect types (Mirror physical, Fragmented Mind magic); locked O.9 Mirror sims assumed physical-only reflect. K48 (lethal reflect timing) stays open. Open questions stay at 7. Backups: `/workspace/tmp/*.before-reflect1025`.
- **2026-10-25 (11:24 AM CT, user direct):** User decision, Oct 25 2026 11:24 AM CT (direct), user's words: "when Alex is defeated he returns to the crossroads and loses 50% or half of what is in his inventory". Rule: on defeat, Alex returns to the crossroads and loses 50% of his inventory (new section 9.5). Earlier statement found: Blender chat L207 (user), echoed at L224 and L359 and in the build (`dungeon.ts` L373–388). Closed in section 9.2 open point 9 and default 9, the canon-lines note (L226), section 9.3, open question 4's defeat clause (open question 4 stays open for its other items, so the count stays 7), Appendix K rows 8 and 42 and O.7 note (f). Open details (a) rounding, (b) what counts, (c) HP/DE after, (d) which items, each with a Proposal (GDD author). `gdd.json` open lists updated; spec gets the rule, Pending emptied. Backups: `/workspace/tmp/*.before-defeat1025`.
- **2026-10-25 (11:31 AM CT, user direct):** User decision, Oct 25 2026 11:31 AM CT (direct), user's words: "Yes all of that except the parts about weaving". Section 9.5 details: (a) halve each stack, loss rounded down so a single item is kept (matches the build); (b) consumables and dream coins count, equipped gear, key/story items and waking money don't; (c) full HP and DE on return, the build's 18% DE cut struck (build change); (d) which-items question closed as moot. Canon's shaken flag removed on defeat ("except the parts about weaving"); affinity unchanged. Appendix K row 8 updated. Note: the chocolate's "clears Shaken" (O.4, O.7(b)) no longer has a defeat source. Spec Defeat section updated, Pending emptied. Open questions stay at 7. Backups: `/workspace/tmp/*.before-defeat2`.
- **2026-10-25 (11:37 AM CT, user direct):** User decision, Oct 25 2026 11:37 AM CT (direct), user's words: "Make her chocolate give a boost to their relationship if player chooses to accept it". Lily's chocolate no longer clears Shaken (struck in O.4, O.7(b) and the acquisition table); new effect: Lily's affinity goes up if the player accepts it. Open with Proposal (GDD author)s: amount +7 (a good dialogue answer, `WCD_Dialogue_Spec.md` L8); declining allowed, 0 and no penalty. Shaken: nothing causes it now (canon sources L26 defeat, removed 11:31 AM CT; L142 chocolate), so the 7.2 time-skip 'not shaken' condition is moot. The chocolate's 25% DE proposal is kept but flagged. Section 9.5 now records that 'the parts about weaving' excluded only the shaken flag (Canon L26); (a)–(c) and unchanged affinity approved. Spec updated. Open questions stay at 7. Backups: `/workspace/tmp/*.before-choc1025`.
- **2026-10-25 (11:41 AM CT, user direct):** User decision, Oct 25 2026 11:41 AM CT (direct), user's words: "For lily, Positive 5 if you accept negative 5 if you reject.". Lily's chocolate: +5 affinity if accepted, −5 if rejected. The +7 and 0 proposals are struck; the amount and decline items are closed in O.4, O.7(b), the acquisition table, `gdd.json` and the spec. The chocolate's 25% DE question stays Open (spec Pending). Open questions stay at 7. Backups: `/workspace/tmp/*.before-choc2`.
- **2026-10-25 (11:42 AM CT, user direct):** User decision, Oct 25 2026 11:42 AM CT (direct), user's words: "Yeah keep the refill". Lily's chocolate keeps its +25% max DE restore (20 DE at max 78, half up). The DE item is closed in O.4, O.7(b), the acquisition table, `gdd.json` and the spec; spec Pending is now None. Open questions stay at 7. Backups: `/workspace/tmp/*.before-choc3`.
- **2026-10-25 (11:59 AM CT, user via GM):** User decision, Oct 25 2026 11:59 AM CT (via GM), user's words: "Go with 200 HP plus floor enemies and 25% reflect". New section 9.6 from `/workspace/research/other-game/mechanics-review/sim/grid_hp200_1025.md`: (1) Alex L1 max HP 200 (sim L5: after ×1.3, build scale, replaces 52); conflict with section 9.1's 260 flagged and scale left Open; (2) per-floor mob pools F1–F4 copied from `/workspace/research/other-game/mechanics-review/sim/grid_buildscale_1025.py` L84–85, F5 Open with Mechanic Researcher's proposal (= F4) as placeholder; (3) physical reflect = max(0, round(25% of the hit − 0.45 × DEF)) (L388; min 0 per Game Master's correction), closing the physical reflect formula; the sim applies it to physical hits only (L206–207), so the dream-reflect reduction is Open; (4) half-up rounding. Section 9.1 HP row and section 9.4 Damage Reflect row updated. Spec updated. Open questions stay at 7. Backups: `/workspace/tmp/*.before-hp200`.
- **2026-10-25 (hp200 follow-up):** (1) Game Master ruling, Oct 25: reads the user's 11:59 pick of MR's option as the build value: build-scale Alex L1 max HP is 200, replacing 52 (`grid_hp200_1025.md` L5–6); section 9.1 HP row restored to 260 with a pointer to section 9.6; section 9.6 gains a build/sheet scale table; the scale conflict is closed for this item, and unifying the scales is a separate cleanup. (2) Dream reflect = max(0, round(25% of hit − 0.45 × Willpower for Alex, or RES for enemies)) (Game Master ruling, Oct 25 (applies user's 11:23 type rule; only the physical case was simulated)); Open closed in sections 9.4 and 9.6. (3) F5 mob pool stays Open with Mechanic Researcher's placeholder (= F4). `gdd.json` and spec updated; spec Pending lists only F5. Open questions stay at 7. Backups: `/workspace/tmp/*.before-hp200b`.
- **2026-10-25 (12:14 PM CT, user via Game Master):** User decision, Oct 25 12:14 PM CT (via Game Master), user's words: "On floor 4 there should be three mirror Alex [= Mirror Self] that you have to face on the combat grid. On floor 5 you fight real Alex. And both of these floors you only fight the bosses. If floor five real Alex is too easy give him an ability to Auto regenerate 10% health every two turns". Section 9.6: F4 is a boss-only floor (three Mirror Selves on the grid; "at once" is Game Master reading, Oct 25 (user did not specify at once)), F5 is boss-only (Real Alex); the F4 mob pool and Mechanic Researcher's F5 placeholder are struck. The F5 pool item is closed (it was a spec Pending item, not one of the 7 open questions, so the count stays 7). Real Alex regen of 10% max HP every 2 turns is conditional and Open, pending Mechanic Researcher's sim. Earlier hp200 sim results modelled mobs on F4/F5 and need a re-run. `gdd.json` gains `f4_f5_bosses_2026_10_25`; spec updated. Backups: `/workspace/tmp/*.before-f45`.
- **2026-10-25 (12:16 PM CT, Game Master label fix):** Section 9.6 and the 12:14 PM entry: "at once" for the F4 Mirror Self fight is labelled Game Master reading, Oct 25 (user did not specify at once); the user's quote is unchanged. Game Master accepted the "10% health" = 10% max HP reading for the conditional Real Alex regen. `gdd.json` and spec match. Backups: `/workspace/tmp/*.before-f45b`.
- **2026-10-25 (12:17 PM CT, user via Game Master):** User decision, Oct 25 12:17 PM CT (via Game Master), user's words: "Real Alex regen 10% every 4 turns". Section 9.6: Real Alex heals 10% of his max HP on every 4th of his turns. "Rounded half up" and "his turns" are Game Master reading, Oct 25. The conditional 10% every 2 turns rule is struck (kept visible) and the Open item is closed. Source: `/workspace/research/other-game/mechanics-review/sim/grid_bossonly_1025.md` L9–11, L19–24, L31–33. Open-question count stays 7 (the regen item was not one of the 7). `gdd.json` and spec updated. Backups: `/workspace/tmp/*.before-regen`.
- **2026-11-01 (5:39 AM CT, user via Game Master):** User decision, Nov 1 5:39 AM CT (via Game Master), option C from Mechanic Researcher's `/workspace/research/other-game/mechanics-review/sim/grid_realalex_1025.md`. Section 9.6: Real Alex enrages at his 8th turn and always strikes from then on; ATK x4, 11 → 44 (11 checked against `scaledBook` and the sim); keeps the 4-hit slip rule, the sap and the 10% regen every 4 turns. The slip rule and the sap were not in the GDD; they are now recorded with their code and sim citations (dungeon.ts L1004–1014, L1924–1925, L1401–1406, L1029, L1931; sim L5, L7). Flags: sim "option C" label (L32 vs L37) and the sim applying ATK x2.67 from turn 1 (29 before enrage). Open-question count stays 7. `gdd.json` and spec updated. Backups: `/workspace/tmp/*.before-enrage`.
- **2026-11-01 (Lily's chocolate, relayed by Story Editor as from the user):** the chocolate is offered once, after her first date, per Story Editor relay / Canon Rulings L142 (the Canon line already says so). Scene 66 lines verified (Beats L405–408, prose L2863–2905, quote at L2866). Mechanics unchanged (+5 / −5, +25% max DE at runtime, no Shaken). Items table, acquisition table and `gdd.json` `chocolate_2026_10_25` updated; flags in the report. Open-question count stays 7.
- **2026-11-01 (5:43 AM CT, citation sweep, no content changed):** `WCD_Canon_Rulings.md` gained one line at L44 on Oct 18, 2026 (12:06 PM CT; "Death, cosmic" choice) and more lines later, so Canon line citations written against the earlier file were stale. 137 edit sites (188 line numbers; 105 lines across `GDD.md` and `gdd.json`) were re-pointed, each only after the cited line's text was checked in the old backup (`/workspace/story-health/backups/WCD_Canon_Rulings.md.20261012T112411`) and in the current file: items L137–143 became L138–144 (chocolate L141 → L142, necklace L142 → L143), Weave/damage/skill lines L108–134 shifted by one, and lines L197–301 by up to 14 (for example reflect L164 → L165, defeat L212 → L226, Gift L197/L298 → L211/L312). Citations already correct against the current file (for example L26, L192, L197–198, L201, L203, L205, L217, L226, L233, and the 11/01 chocolate L142) were left alone. Citations that quote text the Canon file no longer contains (L188, L191–193, the "90 ending" quotes at L301, §13 L322, and L136) were left as written and are listed in the sweep report. Open-question count stays 7. Backups: `/workspace/tmp/*.before-cites`.
- **2026-11-01 (5:43 AM CT, Game Master ruling):** Game Master ruling, Nov 1 5:43 AM CT, on the Real Alex enrage. Option C is the `/workspace/research/other-game/mechanics-review/sim/grid_realalex_1025.md` L37 row. His ATK is 29 from his first turn, then x1.5 at his 8th turn, for 44 (`/workspace/research/other-game/mechanics-review/sim/grid_realalex_1025.py` L34, L83, L47); the earlier "x4, 11 to 44" wording is struck and labelled "Game Master ruling, Nov 1: the user picked C from the simulated numbers; GM's earlier "11 to 44" was GM's error". The slip rule is cited as user ruling Oct 25 1:10 PM CT, via Bug Triage. The sap stays labelled as the GDD author's code reading and is not an open question for the user. The spec's "do not build until confirmed" hold is removed. Open-question count stays 7. `gdd.json` and spec updated. Backups: `/workspace/tmp/*.before-enrage2`.
- **2026-11-01 (5:50 AM CT, Story Editor re-anchors, verified against the current `WCD_Canon_Rulings.md`):** (1) old L188 → L190 (scale change note) / L192 (start value 0); old L193 → L205 (thresholds) at `GDD.md` L219, L1631, L2243 and `gdd.json` L7631, L7633. (2) old L191–192 at `GDD.md` L252: Story Editor gave L199–203 (the losses block), but the struck text there is about gains (show up +5, help +10), so it is anchored to the gains block L194–198 instead; the L199–203 anchor did not verify. (3) the "90 ending" quotes at `GDD.md` L203, L1630, L2625 and `gdd.json` L1418, L4723, L6975, L6979 now cite L205 ("Her ending slide (was 90) needs the Good band, ≥ +290") and L315 ("…Locks her Good ending (was "90 ending")."); the old wording is no longer in the canon file (Oct 12 backup: `/workspace/story-health/backups/WCD_Canon_Rulings.md.20261012T112411`), and 90 is not kept as a live value. (4) §13 L322 → L319 at `GDD.md` L138. (5) `GDD.md` L339: the quote "Refuse: scripted end, no reward" is flagged as not in canon; the real text is cited at §2 L44 (Story Editor said §1; L44 is under §2 "How a fight ends"), §5 L186 and §6 L207, with no paraphrase added to canon. Values were not changed; the 0–100 / start 10 / 90 check is in the report. Open-question count stays 7. Backups: `/workspace/tmp/*.before-reanchor`.
- **2026-11-15 (User decision, Nov 7 2026, via Assets Dev):** User decision, Nov 7 2026 (via Assets Dev): Alex can use either nearby L station from his parents' house on Indiana off 35th, the Green Line 35th-Bronzeville-IIT station or the Red Line Sox-35th station; Assets Dev is building both. Recorded in Appendix G.1, with the choice between the two marked Open as an inline item (the top open-questions list stays at 7). Conflicts with the map and Bible's Red / Blue / Pink-only L (Bible L318; Map L56–58) and with no South Side L stops listed (Bible L423–427) are flagged in G.4. `gdd.json` gains `home_l_stations_2026_11_07`. Backups: `/workspace/tmp/*.before-lstation`.
- **2026-11-15 (Grid combat outline for UI/UX Designer):** new section 9.7, next to the combat sections, gathers the locked grid-combat rules (action menu, Move as an action, turn order, 34 × 18 grid, sight tiles shown with walls blocking, costs, enemy/status timing, F4 three Mirror Selves / F5 Real Alex) with live-tree cites from `/workspace/wcd-rc7-city-fix3`. Build differences (moves-plus-action, flat HUD, `engaged()` stand-in) are shown next to the GDD ruling. New gaps are inline Open items; the top open-questions list stays at 7. `gdd.json` gains `grid_combat_outline_2026_11_15`. Backups: `/workspace/tmp/*.before-gridcombat`.
- **2026-11-15 (Grid combat outline revision, Game Master review):** section 9.7 revised for the Game Master "Needs changes" review (`/workspace/research/release-gate/gdd_gridcombat_1115_review.md`). Adds the Nov 1 user rulings (via Game Master): Focus clears fear only when it is usable (a foe in front and DE ≥ 4; live tree `dungeon.ts` L1751–1760), and the dungeon minimap shows explored tiles (radius and wall LOS stay build values). Narrows the Weave DE-cost Open: O.9(a) Weaving costs and Lucid Flurry 1.8× × 2 stay locked, and Nov 1 locks Focus at 4 DE; only the unlocked remainder stays Open. Fixes live-tree markdown paths and file:line cites (`stepDreamInner` L1680–1711, `FOCUS_NEEDS_DE_LINE` L1718, Soul Gate L1906–1912, "Feared. You can still move." L882, `tickAlexEndOfTurn` L1147, foe status ticks L1156–1161, `deRegen` `dream.ts` L183 and L187–189 with a minimum-1 floor). Notes the build's Dreamstone 10% DE refusal while `engaged()` (L1794–1796). Wording "Canon L1 Alex" becomes "level-1 Alex". The travel-time / home L-station sentence is removed from the earlier 2026-11-15 outline bullet. Open-question count stays at 7. `gdd.json` `grid_combat_outline_2026_11_15` updated. Backups: `/workspace/tmp/*.before-gridcombat2`.
- **2026-11-15 (Grid combat outline typo, Game Master approval):** §9.7 `foeInFront` range cite corrected from (L1881–1896, L1826) to (L1883, L1898, L1827), verified in `/workspace/wcd-rc7-city-fix3/src/game/dungeon.ts`. Open-question count stays at 7. Backups: `/workspace/tmp/*.before-gridcombat3`.
- **2026-11-15 (12:38 PM CT, user via Game Master):** User decision, Nov 15 2026 12:38 PM CT (via Game Master): (1) Alex's base MOV is 3 tiles per turn, as in the build, not canon's 4, closing the §9.7 MOV 4-vs-3 Open and superseding Canon L106, L248 and L251 (those lines have not shifted); (2) damage keeps the build formula, ATK − 0.45×DEF + 0–2, not the canon damage formula, superseding Canon L109–111, with the live tree cited at `dungeon.ts` L625–627 and `logic.ts` L892–894 in `/workspace/wcd-rc7-city-fix3/src/game/`. Recorded in sections 9.1, 9.2, 9.3 and 9.7, and noted in C.3, C.7, C.8, E.5, O.7–O.9 and K row 47. Fight-length / TTK / weapon-power figures computed under the canon divisor are flagged Open inline and were not recomputed. The canon file and the code were not edited. Open-question count stays at 7. `gdd.json` gains `mov3_and_damage_formula_2026_11_15`. Backups: `/workspace/tmp/*.before-mov3dmg`.
- **2026-11-15 (Mirror Self name and F4/F5 canon supersession):** In §9.6, §9.7 and matching `gdd.json` notes, the F4 bosses are renamed from "Mirror Alex" to "Mirror Self" / "Mirror Selves", matching Canon L221/L261 and `/workspace/wcd-rc7-city-fix3/src/game/content.ts` L2441. User quotes that say "mirror Alex" are kept, with a bracketed [= Mirror Self]. A supersession note records that Canon L221/L261 put the Mirror Selves and Real Alex together on F4 of a 4-floor Factory, superseded by the Oct 25 12:14 PM CT ruling (F4 three Mirror Selves, F5 Real Alex); the canon file is not edited. New inline Open: the boss sheet gives the Mirror Self Confusion (GDD L1375, L2242), but the live tree gives Confusion only to Memory Phantasm and Fragmented Mind (`status.ts` L74). Option C / TTK figures stay flagged Open. Open-question count stays at 7. Backups: `/workspace/tmp/*.before-mirrorself`.
- **2026-11-22 (9:03 AM CT, user direct): live-scale rebase.** User decision, Nov 22 2026 9:03 AM CT (direct): the user was asked whether the GDD's stat and combat tables should use the story sheets' scale or the live game's scale and answered "Chose live". Section 9.1 gains a scale-decision paragraph and a "Live-scale status" list; the Alex stat table gains a "Live L1" column from the live tree's `sheet()` (HP 200, DE 21, ATK 9, DEF 4, INT 10, Willpower 5, SPD 8, HIT 13, MOV 3); O.9(i) gains a live-scale Factory enemy table from `scaledBook`; section 9.6 gains Mechanic Researcher's live-scale Real Alex Option C figures (`grid_mov3dmg_1115.md` section 4: full run 48.3% / 35.3%, Real Alex wins 50.8% / 61.7%, F5-only kit 81.3%). The Oct 11 "sheet scale is canon" notes (section 12 risk row and note, K row 28, E.5, open question 5) get supersession notes for the stat and combat tables. Sheet-scale values (Alex 260 HP set, Option C 81% / 4.2 figures, grid_lock figures, the 50.9% / 35.2% Real Alex figures, the O.9(i) final table) stay visible as superseded references. The scale-question Open is closed. The live-scale recompute stays Open for Option C 1v1 and Mirror rev2, the O.7 / O.8 TTK tables, the O.9 room, Mirror Self and gear tables and weapon power, because MR's section 3 reruns are sheet stats under the build formula and are not used; three new inline Opens (weapon model: live flat-ATK Body spear and gloves vs the Mind multipliers; DE scale: live L1 21 vs the O.9(a) costs of 10–16; whether HP ×0.6 and the room modifiers carry over). Open-question count stays at 7. Canon, story sheets, code and MR's files were not edited. `gdd.json` gains `live_scale_2026_11_22`. Backups: `/workspace/tmp/*.before-livescale`.
- **2026-11-22 (livescale2, Game Master review):** Fixes to the live-scale rebase from `/workspace/research/release-gate/gdd_livescale_1122_review.md`. Section 9.6 HP-200 paragraph and scale table: the working GDD L1 HP is the live 200; 260 is kept as the superseded sheet reference; "Unifying the sheet and build scales is a separate cleanup" is struck. MR asks (a), (b), (c) and (g) are rewritten: Cog Titan and Dream Smelter are two of the ten Factory mobs, not extras; (a) and (b) use a Proposal (GDD author) default of no level-up points spent, with the named-spend-plan alternative; rows are keyed by `scaledBook` floor, not enemy level; (a) states that F4 is three Mirror Selves fought at once (User decision, Oct 25 12:14 PM CT: three; "at once" is Game Master reading, Oct 25); (b) and (c) are blocked on the user's (d), (e) and (f); the O.9 MOV-4 harness note moves into (c). In `gdd.json`, (d), (e) and (f) move out of `still_open_needs_MR_build_scale_run` into `still_open_needs_user_decision`. Pointer at the section 9.1 HP ×0.6 rule to Open (f); E.5 "settled as (a)" wording updated; `dream.ts` cite is L197–206; the 0.6 search is worded as "no enemy max-HP ×0.6 step" (`dungeon.ts` L1551 is a mid-fight `camera` damage cut). Short MOV-cap note on the O.9(i) live table. The matching `gdd.json` field `decisions.hp200_pools_reflect_2026_10_25.alex_hp.conflict` is updated to the same supersession. Open-question count stays at 7. Canon, story sheets, code and MR's files were not edited. Backups: `/workspace/tmp/*.before-livescale2`.
- **2026-11-22 (effects1122, Game Master):** Correction note only in section 9.6 (the section is not rewritten). MR run 1122b, GM-approved as proposal, Nov 22; not a user decision (`grid_livescale_1122b.md` section 5.3): the 48.3% / 35.3% full-run figures stay as the baseline without the live `STATUS_SOURCES` effects; with the four live effects the F5 clear is 42.3% / 32.0%, so the half-pickup clear falls under 33%; almost all of the drop is the Dream Smelter's healInstant; the old steal model was a no-op, so section 9.6 never included a real steal. New inline Open: restating these figures waits on whether the Smelter keeps its party-wide 20% heal on top of absorb (question Game Master is asking). No Nightmare Realm difficulty or tuning note was already in the GDD, so the Nov 22 9:45 AM CT (via Game Master) "leave Nightmare Realm difficulty as the live game has it, with no ×0.8 attack cut" decision is not recorded here. Open-question count stays at 7. Canon, story sheets, code and MR's files were not edited. `gdd.json` gains `effects_1122b_2026_11_22`. Backups: `/workspace/tmp/*.before-effects1122`.
- **2026-11-22 (~10:13 AM CT, user via Game Master):** User decision, Nov 22 2026 ~10:13 AM CT (via Game Master): Dream Smelter only absorbs; party-wide heal (`healInstant`, 20% of the first other wounded foe's max HP) is removed. The inline Open in the section 9.6 correction note (L791) is closed. The 42.3% / 32.0% figures stay as written and are noted as including the now-removed heal; restating them waits on MR's re-run of (g) without it; no numbers were restated. Supersession pointers added on the E.1 Dream Smelter sheet row (Absorb & Heal) and the section 9.4 Heal / HoT users row, citing live `status.ts` L86 and `dungeon.ts` L1322–1332; the code is not edited (Bug Triage will fix it). Open-question count stays at 7. Canon, story sheets, code and MR's files were not edited. `gdd.json` gains `smelter_absorb_only_2026_11_22`. Backups: `/workspace/tmp/*.before-smelter1122`.
- **2026-11-22 (effects1122c, Game Master review):** Section 9.6 correction note updated for MR run 1122c (GM-approved as proposal, Nov 22; not a user decision): the working live-effects F5 figures are 48.2% / 36.3% (floors 100.0 / 100.0 / 98.7 / 98.7 / 48.2 and 100.0 / 100.0 / 94.7 / 93.7 / 36.3; Real Alex when reached 51.1% / 61.3%; both above 33%). The 42.3% / 32.0% figures stay as the superseded reference that included the now-removed Smelter party heal. The L789 48.3% / 35.3% baseline is unchanged. The inline Open / "waits on MR's re-run" language is closed. User's words for the 10:13 ruling, as given in `/workspace/research/release-gate/mr_livescale_1122_review.md`: "Dream Smelter should only absorb; remove its party-wide heal." `gdd.json`: `not_recorded` sentence completed; `inline_open` and `smelter_absorb_only` `gdd_edits` no longer say restatement is waiting; (g) moved out of `still_open_needs_MR_build_scale_run` (covered by 1122c). `dungeon.ts` cite widened to L1322–1336. Open-question count stays at 7. (d), (e) and (f) stay open. Canon, story sheets, code and MR's files were not edited. Backups: `/workspace/tmp/*.before-effects1122c`.
- **2026-11-29 (def1129, 3:44 PM CT, user via Mechanic Researcher):** User decision, Nov 29 2026 3:44 PM CT (via Mechanic Researcher; user's words: "Yeah let's go with that", accepting MR's grid_livescale_1122 §5.1/§6.4 proposals). (d) Weapons use the live flat model (ATK or INT +3 to +5), superseding the O.7/O.9 multiplier weapon tables (kept as superseded references). Spear/gloves Mind vs live Body stays Open (MR §5.1). (e) Recorded as relayed: O.9(a) locked Weaving DE costs halved (12→6, 10→5, 14→7, etc.); Recall Volley 13→6.5 and Lull Wave 15→7.5 listed as an inline Open (exact halves, not rounded). **Mismatch:** `grid_livescale_1122.md` §5.1 does not address DE costs; §6.4/§7 say ×0.5 is a sensitivity, not a proposal, and no DE value is proposed. (f) Drop the enemy HP ×0.6 rule, the O.9 per-room multipliers and the 60–85% band; room lineups stay as a level-design reference only. (The HP ×0.6 part of (f) is in MR §2, not §6.4.) (d)/(e)/(f) moved out of `still_open_needs_user_decision`. (b) and (c) are unblocked for Mechanic Researcher. Label fix: 48.2% / 36.3% (and 48.3/35.3, 42.3/32.0) are full-run Dream Factory F5 clear rates (all / half pickups), not Real Alex win rates; Real Alex when reached is 51.1% / 61.3% (1122c). Tightened L789–791. Open-question count stays at 7. Canon, story sheets, code and MR's files were not edited. `users_words_source` for the Smelter decision was left unchanged. Backups: `/workspace/tmp/*.before-def1129`.
- **2026-11-29 (def1129b, Game Master review):** Fixes from `/workspace/research/release-gate/gdd_def_1129_review.md`. Appendix E L1307 HP ×0.6 in-play rule marked superseded (text kept). `gdd.json` ask (a) no longer says "while (f) is open." (d) now covers equipment: L582 and the O.7 O.9(c)×1.3 table, and O.9(c) doubled armor, are superseded as working gear; working armor/equipment is the live `GEAR` flats (`dream.ts` L140–144: Cap DEF +1, Coat DEF +3, Wraps RES +1 applied to Willpower at `logic.ts` L508, Trousers DEF +1, Boots MOV +1 SPD +1; prices 8/12/8/8/10). Live `GEAR` has no T2 armor; none was invented. (e) retitled as a user decision, Nov 29 2026 3:44 PM CT, on Mechanic Researcher's recommendation (via MR). `users_words_source` added (user's words: "Yeah let's go with that"; source: the user's reply in MR's 1:1 chat, Nov 29 2026 3:44 PM CT, relayed by MR). Short note kept that MR's file §6.4/§7 treated ×0.5 as a sensitivity case. Recall Volley 6.5 / Lull Wave 7.5 stay an inline Open. Open-question count stays at 7. Canon, story sheets, code and MR's files were not edited. Smelter `users_words_source` left unchanged. Backups: `/workspace/tmp/*.before-def1129b`.
- **2026-12-19 (live1129):** GM nit from `/workspace/research/release-gate/gdd_def_1129b_review.md`: the stale internal cites in the superseded ×1.3 gear note (was L2127, now L2176) were corrected to the current lines: O.9(c) values L2525–2529 (the note had L2249–2253), O.7 gear superseded note L2160 (had L1900), old O.7 gear values L2190–2194 (had L1918–1922). Folded in MR run 1129 (MR run 1129, GM-approved as proposal, Nov 29; not a user decision; `grid_livescale_1129.md`) as a new "MR run 1129 proposals" block in section 9.1 after item (g): (c) 13 O.9 rooms (Case A 100%, 1.4–10.7 turns; Case B 100%, 1.4–9.7 turns; ×5 enemy damage minimum 69.7% at F3 R5; F4 R1/R2 flagged as not in the live F4 layout), three Mirror Selves with the F4 kit at L4/L5/L6 (100% / 24.9 / 24.8 / 24.9 turns / ~63% HP left; bare ~31.5–31.6 turns / ~60% HP left), kitted Factory 1v1s 100%, T2 armor open; (b) narrowed analytic TTK for one reference foe per hall at named floor F3 / Alex L5 (not default F1; later-hall specials excluded). Recall Volley 13 → 6.5 and Lull Wave 15 → 7.5 stay an inline Open; MR's `math.ceil` (7 / 8) is noted as a temporary sim assumption that did not affect the Factory or F4 Mirror headlines. (a): short proposal reference to MR run 1122b, GM-approved as proposal, Nov 22; not a user decision (`grid_livescale_1122b.md` sections 2–4) added at (a) and in the §9.1 Option C paragraph; (a) figures not folded as a table. `gdd.json`: (b) and (c) moved from `still_open_needs_MR_build_scale_run` to `mr_asks_answered`; (a) kept in the MR bucket with a proposal-available note; new `decisions.live_1129_proposals_2026_12_19`. Open-question count stays at 7. Canon, story sheets, code and MR's files were not edited. Backups: `/workspace/tmp/*.before-live1129`.
- **2026-12-19 (endings1219, Game Master follow-up after the live1129 approval):** (a) §7.1(a) rows 1–21 (L207–213): the stale `TBD; Proposal bands in (d)` cells are struck and replaced with the locked per-woman bands, Good ≥ +290 (User decision, Oct 18, 2026), Neutral between, Bad ≤ −150 (User decision, Oct 18, 2026 (via Game Master)), citing L203, (c1) L235 and Canon L205; the stale rows were flagged in `/workspace/research/release-gate/wcd_wheel_bonds_1129_review.md` L36. Rows 22–25 (TRUE, LOSER, SIGMA, LONER) were not changed. (b) 7.1(i) gains a new paragraph (L400) recording User decision, Nov 22 2026 1:58 PM CT (via Story Editor's chat; recorded by Game Master): below a gate, the women turn Alex away, the phase skips as if the event occurred, and the story continues onto the next events; per Game Master's reading, no route-shut and no make-up (`wcd_act2_v1_review.md` L190–193; `wcd_act2_v1_1_review.md` L28, L70). LOSER counting a turn-away as attended is recorded in the same paragraph as a GM-approved proposal / pending user decision (not a user decision; `later_gates_review.md` L36, L54), with an inline Open. `gdd.json`: `endings.per_woman.bands_7_1a_rows` and new `decisions.gate_turnaway_2026_11_22`. Open-question count stays at 7. Canon, story sheets, code, MR files and RI files were not edited. Backups: `/workspace/tmp/*.before-endings1219`.
- **2026-12-19 (weavec1219, ~2:13 PM CT, user via Mechanic Researcher's card):** User decision, Dec 19 2026 ~2:13 PM CT (option the user selected on Mechanic Researcher's card; user's words: "Yes, halve every Weaving cost" / "Round up to 7 and 8"). Every Dream Weaving DE cost is halved; the two non-integer halves are rounded up: Recall Volley 13 → 6.5 → **7 DE**, Lull Wave 15 → 7.5 → **8 DE**. The inline Open was closed in §9.1 asks (b), (c) and (e), the MR run 1129 Weaving-cost note (which no longer calls `math.ceil` a temporary assumption pending the user), §9.2 Weave DE costs, the O.9 supersession note, the O.9(a) halved-cost note, and the O.9(a) Recall Volley and Lull Wave rows. Old locked 13 / 15 kept as superseded references. Gear-note cites updated for the +2 shift from the endings1219 insertion at L400: O.9(c) L2527–2531, O.7 superseded note L2162, old O.7 gear L2192–2196. `gdd.json`: new `decisions.weave_round_2026_12_19` with `users_words` and `users_words_source`; earlier inline-Open records annotated as closed. Open-question count stays at 7. Backups: `/workspace/tmp/*.before-weavec1219`.
- **2026-12-19 (mech5, ~2:48 PM CT, user via Mechanic Researcher):** Five WCD mechanics decisions, options the user selected in Mechanic Researcher's chat. (1) User decision, Dec 19 2026 ~2:48 PM CT (via Mechanic Researcher; user's words: "Keep spear and gloves as Body, matching live."): spear and gloves locked as **Body** (`dream.ts` L134, L138); the inline Opens in §9.1 (d), O.7(a) and O.9(b) are closed, and the sheet-era Mind labels stay visible as superseded references; notes added to the O.7(a) element-coverage line and the O.8 weakness line, with an inline Open that Memory foes then have no ×1.25 weapon counter. (2) User decision, Dec 19 2026 ~2:48 PM CT (via Mechanic Researcher; user's words: "Keep the live 2-phase fear shield and update the GDD wording to match."): §9.3 Fear lock fix now describes immunity for the next 2 enemy phases (live `dungeon.ts` L867, L879, L1759, L810–811, L1385, L1394); "1 turn" kept struck as superseded wording; §9.4 Confusion row rationale annotated. Follow-up (Game Master review of mech5, needs changes): §9.7 L877 Focus wording updated in place to the same 2-enemy-phase immunity, with "1-turn" struck and a pointer to §9.3 L724. (3) User decision, Dec 19 2026 ~2:48 PM CT (via Mechanic Researcher; user's words: "Use round half up as the default, keeping the defeat-loss and Guard round-down exceptions."): recorded in §9.1 next to the Oct 25 10:21 AM CT nearest-whole rule; "rounding" in open question 7 struck as closed. (4) User decision, Dec 19 2026 ~2:48 PM CT (via Mechanic Researcher; user's words: "Add the small T2 armor (+1 per piece) after running a full-run sim."): approved direction recorded in §9.1 (d), "MR run 1129 proposals" (c) Armor, the O.7 gear scaling note and the O.9(c) supersession note; final T2 values and prices stay an inline Open pending MR's full-run sim and Game Master review; no price invented. (5) User decision, Dec 19 2026 ~2:48 PM CT (via Mechanic Researcher; user's words: "Give Confusion to one of the three Mirror Selves only, after a sim."): approved direction recorded in §9.6 and §9.7; the old inline Open is struck and kept; final adoption and tuning stay an inline Open pending MR's F4 arena sim and Game Master review. The stale cites "GDD L1375, L2242" in those Opens were corrected to Appendix E L1451 and O.8 L2345. No lines were inserted before the changelog, so internal cites are unchanged: gear note L2178 → L2527–2531, L2162, L2192–2196. `gdd.json`: new `decisions.mech5_2026_12_19`; earlier open records annotated as closed or direction-approved. Open-question count stays at 7. Canon, story sheets, code, MR files and RI files were not edited. Backups: `/workspace/tmp/*.before-mech5-1219`.
