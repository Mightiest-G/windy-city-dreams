# WCD rc7-later-gates: merge into Grok's live tree (do NOT publish)

Windy City Dreams only. Local package, staged Dec 5, 2026 (America/Chicago). Nothing was applied, uploaded, published or sent on grok.com. Source: Story Editor's later-gates handoff v4.3.3 (`/workspace/research/wcd-scenes/v4.3.3_handoff/`, `sha256sum -c SHA256SUMS` all OK; `later_gates.v4_3_3.json` 49cf3ec8…c5e2, `loc/en.later_gates.v4_3_3.json` d3ae1ccb…ec33, `wcd_later_gates_route.v4_3_3.json` adb97bd1…e7e4). GM approved it for handoff Dec 5, 2026, 4:00 PM CT; the user approved the five ADAPTED lines ("Approve all five lines as written").

## What it does

- Enforces the home (≥ +20) and Act VIII repair (≥ +40) gates as **turn-aways** (the user's Nov 22 rule). The second-date gate (≥ 0, skip below) is unchanged from rc7-affinity-raw and is re-tested here.
- Pass: the scene plays; sets `<w>_<gate>_done` + `<w>_<gate>_played`; same-visit follow-ons play.
- Miss: three-line turn-away (two hers, one Alex narration), no wheel / pop-up, affinity 0, not a Leave, not a no-show, the time slot is consumed; sets `<w>_<gate>_done` + `<w>_<gate>_turnaway`; the listed follow-ons skip and **score nobody** (Riley included). No retry, no make-up visit, her route stays open. A resolved gate is never re-checked.
- Per-scene data and resolvers: Lily 134 skips 135–137, 138–144 play, the 138 bridge replaces the canon opener; Olivia 197 skips 198–199, 286 softens only after both 197 and 205 turn-aways; Amber 201 skips 202–204; Lily 214 new line 2; scene 54 Alexa variant after Anya's 52 turn-away; Anya later-talk variant (N6) as data only (see Hold).
- **Hold:** scene 52 stays on hold (`ACT2_ANYA_HOME_MODE = "hold"`, untouched). `GATES_ENFORCED.home` does **not** include `anya`. N5 and N6 (the future 52 build) are not built.
- Old saves: `normalizeSave` calls `migrateLaterGates` last. A gate whose phase already happened (its gate scene, a follow-on or a still-play scene is in `tally.skippableAttended`, or a stray `_played` / `_turnaway` flag exists) is marked resolved without reading affinity, so loading never trips it. Untouched saves get no flags (same object back).

**Live effect today is small by design:** of the 14 gate scenes only 52 has a live node (`anya_room`), and 52 is held and unenforced. Scenes 53–216 / 286 have no live node yet, so the turn-away chains, skips and variants are ready for the later-act content and are proven by tests, the probe and the sim.

## Order and starting tag

Ships after Act I (`rc7-act1-v42b`), affinity (`rc7-affinity-raw`), Act II (`rc7-act2-v11a`), and hall-cam (`rc7-hall-cam`) if that shipped first, and **before** diner-mall (last). PRE_TAG must be `rc7-act2-v11a` or `rc7-hall-cam`, and Act I, affinity and Act II markers must all be present (Part A A1). Final tag (after H1): `rc7-later-gates`.

## Upload set

`safe.diff`, `MERGE_INSTRUCTIONS.md`, `READBACK.md`, `partA.sh`, `partB.sh`, `h1.sh`, `readback_lib.py`, `probe.mjs`, `wcd-rc7-later-gates.test.mjs` (a copy of the test the diff adds), all listed in `SHA256SUMS`. Keep them in one folder next to each other. `GROK_PROMPT.txt` is not listed (its sha is in the release note).

`safe.diff` (11 files): 3 new (`src/game/later-gates.ts`, `src/game/later-gates.data.ts` generated from the handoff, `scripts/wcd-rc7-later-gates.test.mjs`) and 8 edits:

| file | edit |
|---|---|
| `src/game/endings.data.ts` | `GATES_ENFORCED` gains `home` (six women, no anya) and `actVIIIRepair` (all seven); comment added |
| `src/game/affinity.ts` | `mayPlayGateScene` / `enterGateScene` filter to `secondDate` (home / repair never use the second-date skip) |
| `src/game/dialogue.ts` | import + skip guard at the top of `applyAffinity` (optional 6th arg `scene` for pop-ups) |
| `src/game/store.ts` | import; `openTalk` refuses a skipped scene or a turned-away gate and opens the turn-away chain; `popupChoose` passes `popup.scene` |
| `src/game/logic.ts` | import; `normalizeSave` return wraps `migrateLaterGates(…)` |
| `src/game/content.ts` | import; `...LATER_GATE_LINES` after `...ACT2_LINES` in `LINES` |
| `scripts/wcd-affinity-raw.test.mjs` | one title and one assertion: repair is now enforced for Riley |
| `scripts/wcd-adv-affinity.test.mjs` | two assertions: `GATES_ENFORCED.home` / `.actVIIIRepair` are the new lists, not `undefined` |

Does **not** touch `build.ts` (H1 does), `act1-v42b.ts`, `act2-v11a.ts`, `scenes.ts`, `endings.ts`, `types.ts`, `overlay.tsx`, `camera.ts`, `world.tsx`, `house-view.tsx`, `input.ts`, city files, `public/`, `src/lib`, `server`, auth or `.vercel`.

**HARD RULES**
- Merge with `patch` only. Never replace a whole file. Keep every Grok extra and every earlier package comment (`// rc7-act1-v42b`, `rc7-affinity-raw`, `// rc7-act2-v11a`, hall-cam).
- Fuzz is refused. If a hunk fails or an anchor does not count exactly 1, STOP, paste, and wait. Do not hand-merge.
- No `exec`, `tee` or `exit` in your shell. The scripts never exit your shell; judge them by their `READY` / `STOP_TOTAL` line.
- Do not publish. Do not flip `ACT2_ANYA_HOME_MODE`. Do not add `anya` to `GATES_ENFORCED.home`.

## 0. Part A (before any edit)

`bash partA.sh` from the project root (path to the package scripts as uploaded). Paste the output verbatim, including PRE_TAG, the markers line, H1_EXPECT, the A4 sha list, any A5 offset lines, PRE_FAIL and PRE_TOTAL from `node --test 'scripts/**/*.test.mjs'`. PRE_FAIL must be 48. **Then STOP and wait** for Game Master.

## 1. Apply (only when told to)

```
sha256sum -c SHA256SUMS
patch -p1 --dry-run --fuzz=0 < safe.diff
patch -p1 --fuzz=0 --no-backup-if-mismatch < safe.diff
```

No `.orig` / `.rej` files may remain.

## 2. H1: BUILD_TAG (hand step; not in the diff)

`bash h1.sh` from the project root. It accepts only `rc7-act2-v11a` / `rc7-hall-cam` with all earlier markers, sets `export const BUILD_TAG = "rc7-later-gates";`, retags every `assert.equal(BUILD_TAG, "<PRE_TAG>")` in `scripts/*.mjs` (not the new test), prints `H1 asserts_changed=N` (must equal Part A's H1_EXPECT; 19 on the local Act II and hall-cam trees) and `H1_DONE`. On a refused tag it prints `H1_STOP` and changes nothing.

## 3. Verify

1. `bash partB.sh` → `READY` (B0 tag / leftovers / markers, B1 files, B2 hooks, B3 forbidden files vs Part A, B4 runtime probe, B5 the 29 package tests).
2. `npx tsc --noEmit` (exit 0).
3. `PATH=node_modules/.bin:$PATH npx vite build` (exit 0).
4. Full suite `node --test 'scripts/**/*.test.mjs'`: failures stay PRE_FAIL (48), total = PRE_TOTAL + 29.

Local results (Dec 5, 2026): Act II tree 830 → 859 tests, 8 → 8 failures (the 8 local env og/meta tests); tsc 0; build 0. Hall-cam tree: see the release note.

## 4. Rollback

`patch -p1 -R --fuzz=0 < safe.diff`, then restore `BUILD_TAG` and the H1 assertions to the recorded PRE_TAG. Do not revert Act I, affinity, Act II or hall-cam. Saves written by this build keep extra `<w>_<gate>_*` flags, which older builds ignore.

## 5. Coexistence

- hall-cam v4 (`safe.diff` fda145cc…a771): no shared files. Both orders apply with fuzz 0 (later-gates on a hall-cam tree; hall-cam on a later-gates tree).
- diner-mall (`/workspace/diner_mall_grok/safe.diff` 43dd5470…a45f): no shared files; its diff applies with fuzz 0 on top of later-gates. **But diner-mall's Part A / H1 accept only `rc7-act1-v42b`, `rc7-affinity-raw`, `rc7-act2-v11a`, `rc7-hall-cam`**, so on a `rc7-later-gates` tree its A1 prints STOP. Its readback needs `rc7-later-gates` added to `ACCEPTED_TAGS` (and its H1) before it ships after this package.
