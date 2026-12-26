# WCD rc7-act1-v42b: merge into Grok's live tree (do NOT publish)

Windy City Dreams only. Combines Story Editor Act I v4.2a (GM approved for handoff Nov 15, never applied) with v4.2b (user-approved Option 2 day-split wording, Nov 22). Replaces the text of live Act I scenes 1, 2, 3, 5, 7 and 10 and remaps their choices. Live node ids, flags, journal ids, and non-affinity effects stay. Old saves keep loading (lockout replies are reopened; journal text is updated only when title and body still match the old wording exactly). This package implements neither a turn-away nor a make-up. The verified user rule (Nov 22, 2026, 1:58 PM CT) is: when Alex does not reach the threshold, the women turn him away, the phase is skipped as if the event occurred, and the story continues. Story Editor's v4.3 / v4.3.1 implements that later.

Builds on the current Grok tree: rc7-house-fix2 + the live starting tag (`rc7-porch1` or `rc7-hall-cam`, whichever is live; package order does not matter) + Alex v16e. Porch1 added a title screen and retagged the 17 assertions that already existed. Unpublished ride-along already in the tree (keepCameraOffPlayer, cameraFillLocal, audio with 106 files in public/audio/) is the user's and **may ride along** with this publish (user confirmed in Game Master's chat, Nov 29, 2026, 3:46 PM CT). This package does not edit those files.

Files (the 3 uploaded files, all sha256 in SHA256SUMS; `GROK_PROMPT.txt` is not listed — its sha is in the release note):

| file | what |
|---|---|
| `safe.diff` | Hand-merge diff for the Act I script only. 10 files: 2 new (`src/game/act1-v42b.ts`, `scripts/wcd-rc7-act1-v42b.test.mjs`) and 8 edits (`content.ts`, `types.ts`, `overlay.tsx`, `logic.ts`, `city.ts`, `hood-design.ts`, `links.ts`, `scripts/wcd-adv-dialogue.test.mjs`). **Does not** change `BUILD_TAG`, `world.tsx`, `camera.ts`, `input.ts`, `status.ts`, `public/`, `src/lib`, `server`, auth or `.vercel`. |
| `MERGE_INSTRUCTIONS.md` | This file. |
| `READBACK.md` | Part A (before any edit: invariant greps + anchors) and Part B (after apply + tag bump). |

**HARD RULES**
- Merge by hand. Never replace a whole file, never paste a local file over yours.
- Keep all of your code: house-fix1/fix2 camera, Smelter absorb-only, v16e `alex.glb` and locomotion, overlay extras, `keepCameraOffPlayer`, `cameraFillLocal`, audio wiring and `public/audio/`, porch1 title-screen work, facades, beams, pull (`clipWas` / `_preCam`), city ease, "L Train", look-stick text, `max-w-[14rem]`, `<SpawnReadout />`, `LOAD_POLL_MS`. Do not edit world.tsx, camera.ts, input.ts, alex.glb, or public/audio/.
- Stay out of src/lib, server, auth and .vercel. Do not publish.
- **Do not hard-code world.tsx or camera.ts line numbers.** keepCameraOffPlayer touches camera code, so those positions may have moved. Pin the live `from "./input"` import line by reading it back (Part A A_INPUT).
- **STOP RULE:** if a hunk FAILS, or an anchor / invariant does not count exactly as stated, STOP and paste the output. For the fix1/fix2 invariant table: record expected vs actual for every line; STOP on a broken house/Smelter/hide/pull invariant; FLAG (record, continue only if the miss is a keepCameraOffPlayer / cameraFillLocal / audio ride-along delta, and say so).

## 0. Before anything: READBACK Part A

Run READBACK.md Part A first. It re-runs every house-fix1 and house-fix2 invariant grep against **your current tree**, prints expected vs actual, pins the input import line, checks the Act I anchors this patch needs, records PRE_TAG / PRE_TOTAL / PRE_FAIL, and checks alex.glb (v16e). Paste the output verbatim. STOP if Part A says STOP.

PRE_TAG must be `rc7-porch1` or `rc7-hall-cam` (Part A prints the detected tag). PRE_FAIL must be 48. PRE_TOTAL is whatever the suite prints (reported 734 on Nov 29, with 1 skipped). Do not assume a fixed post-merge total; it is PRE_TOTAL + 21.

## 1. Dry run and apply

`sha256sum -c SHA256SUMS` (OK for all 3 listed files — `safe.diff`, `MERGE_INSTRUCTIONS.md`, `READBACK.md`; do not use --ignore-missing), then `patch -p1 --dry-run < safe.diff` (no FAILED hunks, offsets are fine), then `patch -p1 --no-backup-if-mismatch < safe.diff`. No .orig / .rej. The patch does not touch world.tsx, camera.ts, input.ts, build.ts, or status.ts.

## 2. H1: BUILD_TAG (hand step; not in the diff)

Part A recorded PRE_TAG. It must be `rc7-porch1` or `rc7-hall-cam`. The local simulation of an older tree used `rc7-house-fix2`; that is not your tree. STOP if PRE_TAG is anything else (print STOP; do not exit the shell).

Replace the current tag with `rc7-act1-v42b` in exactly these places, using the PRE_TAG string Part A printed (do not type a guessed old tag):

1. `src/game/build.ts`: the single line `export const BUILD_TAG = "PRE_TAG";` becomes `export const BUILD_TAG = "rc7-act1-v42b";`. Count of the old export must be 1 before and 0 after; the new export must be 1 after.
2. Every existing test assertion `assert.equal(BUILD_TAG, "PRE_TAG")` in `scripts/*.mjs` becomes `assert.equal(BUILD_TAG, "rc7-act1-v42b")`. The 17 tag assertions already existed before porch1; porch1 only retagged them (and also added a title screen). Print the count you changed (expect 17). Do not edit assertion *titles* (they may still say an older name, including the Part A PRE_TAG). Do not touch `scripts/wcd-rc7-act1-v42b.test.mjs` (it already asserts `rc7-act1-v42b`).

Suggested (after Part A has printed PRE_TAG; paste the output):

```bash
PRE=$(sed -n 's/^export const BUILD_TAG = "\(.*\)";/\1/p' src/game/build.ts)
echo "H1 PRE_TAG=$PRE"
export PRE
case "$PRE" in
  rc7-porch1|rc7-hall-cam)
    echo "H1 PRE_TAG accepted ($PRE)"
    echo "export before=$(grep -cF "export const BUILD_TAG = \"$PRE\";" src/game/build.ts)"
    python3 - <<'ENDH1'
from pathlib import Path
import os
pre = os.environ["PRE"]
build = Path("src/game/build.ts")
t = build.read_text()
old = 'export const BUILD_TAG = "%s";' % pre
new = 'export const BUILD_TAG = "rc7-act1-v42b";'
assert t.count(old) == 1, t.count(old)
build.write_text(t.replace(old, new, 1))
n = 0
for p in Path("scripts").glob("*.mjs"):
    if p.name == "wcd-rc7-act1-v42b.test.mjs":
        continue
    txt = p.read_text()
    needle = 'assert.equal(BUILD_TAG, "%s")' % pre
    c = txt.count(needle)
    if c:
        p.write_text(txt.replace(needle, 'assert.equal(BUILD_TAG, "rc7-act1-v42b")'))
        n += c
        print("%s: %s" % (p, c))
print("H1 asserts_changed=%s" % n)
ENDH1
    echo "export after new=$(grep -cF 'export const BUILD_TAG = "rc7-act1-v42b";' src/game/build.ts) old=$(grep -cF "export const BUILD_TAG = \"$PRE\";" src/game/build.ts)"
    LEFT=$(grep -RhoF "assert.equal(BUILD_TAG, \"$PRE\")" scripts --include='*.mjs' 2>/dev/null | wc -l)
    LEFT=${LEFT// /}
    echo "asserts left with PRE=$LEFT (expect 0)"
    [ "$LEFT" = 0 ] || echo "STOP: leftover $PRE asserts remain ($LEFT)"
    echo "== leftover $PRE in src/ and scripts/ (must print nothing, or only listed titles/comments; use the READBACK B4 classifier)"
    grep -RnF "$PRE" src scripts || echo "(none)"
    python3 - <<'ENDP1'
from pathlib import Path
import os, re
TAG = os.environ.get("PRE") or Path("/tmp/act1v42b/PRE_TAG").read_text().strip()
TITLE_RE = re.compile(r'^\s*(?:test|it|describe)(?:\.\w+)?\s*\(\s*(["\'])((?:(?!\1).)*)\1')
hits = []
for root in ("src", "scripts"):
    p = Path(root)
    if not p.exists():
        continue
    for f in p.rglob("*"):
        if not f.is_file():
            continue
        try:
            text = f.read_text(encoding="utf-8")
        except Exception:
            continue
        for i, line in enumerate(text.splitlines(), 1):
            if TAG not in line:
                continue
            s = line.strip()
            kind = "CODE"
            if s.startswith(("//", "#", "*", "/*")):
                kind = "COMMENT"
            else:
                m = TITLE_RE.match(line)
                if m and TAG in m.group(2) and TAG not in line[m.end():]:
                    kind = "TITLE"
            hits.append((kind, "%s:%s:%s" % (f, i, line)))
if not hits:
    print("B4 leftover %s: none" % TAG)
else:
    for kind, row in hits:
        print("%s %s" % (kind, row))
    if any(k == "CODE" for k, _ in hits):
        print("STOP: leftover %s is not only titles/comments" % TAG)
    else:
        print("B4 leftover %s: only listed titles/comments" % TAG)
ENDP1
    ;;
  *)
    echo "STOP: BUILD_TAG is $PRE, expected rc7-porch1 or rc7-hall-cam"
    echo "H1 skipped (do not close this shell). Fix PRE_TAG and rerun this block."
    ;;
esac

```

Run it with `PRE` exported (`export PRE` after the `PRE=$(sed ...)` line), or inline `PRE=... python3 - <<'ENDH1'`. If PRE_TAG is not `rc7-porch1` or `rc7-hall-cam`, the block prints STOP and skips the python step; it does not exit the shell. Expect: `H1 asserts_changed=17`, export after `new=1 old=0`, leftover PRE asserts=0. Leftover hits are judged by the READBACK B4 classifier (a line is TITLE only when the Part A PRE_TAG appears only in the test/it/describe name; `export const TITLE_TAG`, includes() asserts and stale asserts inside titles are CODE and STOP). List every remaining title/comment.

## 3. Why the logic.ts hook sits where it does

`normalizeSave` already runs affinity and combat migrations, then used to return `save` or `drafted`. The new last line is `return migrateAct1V42b(complete ? save : drafted);`. `migrateAct1V42b` is pure (no imports from content.ts or logic.ts). It reopens a scene-1 lockout reply (`riley_1/wrong`, `lily_1/busy`, `amber_1/nah`, `sarah_1/recycle`), drops the retired `riley_cold` flag, and re-texts a journal entry only when the id, title and body still match the old Act I wording. A save with nothing to change is returned as the same object, so normalizeSave's identity check stays true. The import is inserted directly below the live affinity import line that Part A printed (do not assume a line number).

## 4. Checks

After H1, run READBACK Part B and paste it verbatim. Then `npx tsc --noEmit`, `npx vite build` and `node --test 'scripts/**/*.test.mjs'`:

- pre-merge failures must be 48; post-merge failures exactly 48; post-merge total = PRE_TOTAL + 21 (the new `wcd-rc7-act1-v42b` file); 1 skipped as before. The post-merge total is not a fixed number.
- `scripts/wcd-rc7-act1-v42b.test.mjs` 21/21, `wcd-adv-dialogue.test.mjs` all passing, `wcd-alex-loco.test.mjs` 7/7, `wcd-rc7-house-fix2.test.mjs` 26/26, `wcd-rc7-house-fix1.test.mjs` 13/13, `wcd-rc7-city-fix3.test.mjs` 7/7, `wcd-rc7-city-fix2.test.mjs` 13/13, `wcd-smelter-absorb-only.test.mjs` 4/4.
- BUILD_TAG `rc7-act1-v42b`.
- alex.glb still the v16e file (Part A / Part B C5): md5 `a4429f4f2f6cdb6d29bc8d488daa1c2b`, 7,509,228 bytes, clips Idle, Casual_Walk, Crouch_Idle, Crouch_Walk, Jump, Run. No `MISSING CLIP` lines.
- Part B: EXTRAS SAME (this package must not change world.tsx / camera.ts / input.ts / status.ts); WORLD SAME (world.tsx byte-identical to the Part A copy); CITY HASHES SAME AS PART A (hashes may already differ from the house-fix2 baseline because of keepCameraOffPlayer — that is a Part A FLAG, not a Part B failure, as long as they did not change during this merge).

Verified on a local simulation of the house-fix2-era content tree (later Grok edits — porch1, keepCameraOffPlayer, cameraFillLocal, audio, v16e — are not in that simulation). `safe.diff` dry run and apply clean, H1 bump of 17 assertions produced a tree byte-identical to the prepared sim, tsc 0, build 0, wcd-rc7-act1-v42b 21/21, adv-dialogue included in a 32/32 named run, suite 774 tests / 766 pass / 8 fail (the same 8 local grok-pwa og:image baseline failures; Grok's suite gate is 48 failures, PRE_TOTAL + 21).

## Merge-output conditions (C1–C7)

Part A must print A2 `1,1,1,1,1` (fix1 import, lookAt, fix1 hide, `const fin = houseFinalCamera(`, fix2 import) and a PRE_TAG of `rc7-porch1` or `rc7-hall-cam`. After H1, the leftover classifier on that printed tag must print nothing or only listed titles/comments.

Turn-away: this package implements neither a turn-away nor a make-up. The verified user rule (Nov 22, 2026, 1:58 PM CT) is: when Alex does not reach the threshold, the women turn him away, the phase is skipped as if the event occurred, and the story continues. Story Editor's v4.3 / v4.3.1 implements that later.


- **C1.** `sha256sum -c` OK for all 3 files (`safe.diff`, `MERGE_INSTRUCTIONS.md`, `READBACK.md`; do not use `--ignore-missing`). `GROK_PROMPT.txt` is not listed; its sha is recorded in the release note. safe.diff sha unchanged at `8b7c38b6…5733`.
- **C2.** Part A, pasted verbatim, before any edit:
  - PRE_TAG `rc7-porch1` or `rc7-hall-cam`; A1 `3 1`; A2 `1,1,1,1,1`; A3 all ≥1; A4 `1,1,1` plus the 0.6 literal = 0; A6 `old=0 new=1`
  - ORDER OK, with no `keepCameraOffPlayer(` between the fix2 guard and lookAt
  - C5 OK; A_INPUT line quoted, containing `syncKeyCrouch`, crouch call 1, pre-v16d import 0
  - A5b/A5c quoted (C3 style)
  - INVARIANT_STOPS = 0, ACT1_ANCHOR_STOPS = 0, alex.glb md5 `a4429f4f…` / 7,509,228 bytes with 6 clips
  - Every FLAG quoted and attributed to keepCameraOffPlayer, cameraFillLocal or audio. Any FLAG Grok can't attribute is a STOP.
- **C3.** Dry run: no FAILED hunks (offsets are fine). After apply: no .orig/.rej.
  - H1 prints `asserts_changed=17`, export `new=1 old=0`.
  - Leftover classifier on the Part A PRE_TAG (`rc7-porch1` or `rc7-hall-cam`) prints nothing, or only listed titles/comments. A line is TITLE only when the tag appears only in the test/it/describe name; `TITLE_TAG`, includes() asserts and stale asserts inside titles are CODE and STOP.
  - Grok lists every file H1 touched.
- **C4.** Part B:
  - EXTRAS SAME; WORLD, CAMERA, INPUT and STATUS SAME; CITY SAME AS PART A
  - B4 `export new=1`, `new test asserts=1`, leftover PRE asserts=0, no leftover PRE export
  - B5 openers 1/1 and retired cues/old openers 0/0
  - B8 C5 is the same three lines
- **C5.** tsc 0, vite build 0.
  - Named: `wcd-rc7-act1-v42b` 21/21, `wcd-adv-dialogue` all pass, `wcd-alex-loco` 7/7, house-fix2 26/26, house-fix1 13/13, city-fix3 7/7, city-fix2 13/13, Smelter 4/4.
  - Full suite: PRE_FAIL = 48, post failures exactly 48, total = PRE_TOTAL + 21, skipped as before. BUILD_TAG `rc7-act1-v42b`.
- **C6.** Nothing published. Publishing needs a separate explicit GM approval for this game and this build after GM reads the merge output. Ride-along keepCameraOffPlayer, cameraFillLocal and audio are user-approved (Nov 29, 3:46 PM CT) and are expected FLAG sources only.
- **C7.** The release note gains three things:
  - the migration penalty note (finding 3)
  - the turn-away pointer to the Nov 22 user rule and SE v4.3/v4.3.1 (finding 8)
  - a rollback line: republish the tree that was live before this publish (the Part A PRE_TAG) if L-checks hit the High threshold

## Walk plan (P0–P5)

- **P0 (before publish, on whatever tag is live — `rc7-porch1` or `rc7-hall-cam`).** PF makes and keeps three real saves in the live browser storage:
  - (a) day 1: answer Riley "Be careful." and Amber "Nah."
  - (b) day 2–3: Sarah "I recycle?" and Lily "Kind of busy."
  - (c) after scene 3 and scene 7 are played (old journals "Third shirt" / "Ontario café" written)
  - Screenshot the phone, the Bonds values and the journal for each.
- **P1. Migration (after publish).** Load (a), (b) and (c):
  - the four threads show again and can be answered
  - Riley "Be careful." no longer appears as a reply
  - the negative values carry over unchanged
  - the journals now read "Lived-in" / "Loop café"
  - reload twice: nothing changes again, and 0 console errors
  - in save (a), continue to Riley's second date (scene 6) and **record** whether it plays at −8. The user rule says skip; this build may not enforce gates. Record it, don't file it.
- **P2. Scene 1, new game.**
  - Day 1: Riley, Amber and Lily threads, each showing italic intro/outro narration.
  - Day 2: Anya opens with "The next day, I met Anya."
  - Day 3: Olivia opens with "Day three, last but not least, there was Olivia."
  - No "That was day one" or "Day two brought" lines.
  - Each thread has exactly two replies and **no affinity toast**. Sarah "Ask me in person." gives +8 xp.
- **P3. Scenes 2, 3, 5, 7, 10 through the real entry path.**
  - Use the MEET buttons: Amber "I'll hear you out.", Sarah "I'll come to the meeting."
  - Use the pins: "Lily's walk-up", "Community meeting (Wells)". Check the objective hints match.
  - In each scene, play the canon pick and one negative pick (two saves):
    - Scene 2 Witty → "Point it at me"; Aggressive → "Be careful" (riley_bailed)
    - Scene 3 Deflect + the stay/leave pop-up
    - Scene 5 Direct → "Show up at six" (journal "6 AM"); Sigma → "Try to get out of it"
    - Scene 7 Deflect → "Hear her out"; Flirt → "Flirt instead of answering"
    - Scene 10 Deflect → "Say you're in" (+16 xp); Witty → "Brush it off"
  - Record the toast value against SE's raw table, and record (not fail) any scaling.
  - Check the wheel with keyboard, touch (mobile) and gamepad on scenes 5 and 10, the two new wheels.
- **P4. Re-hooks.** `jess_2_walk` (day 3), `sarah_2_real` (CHA 6, day 3) and `olivia_2_job` (day 4) arrive after the alternate scene-1 replies.
- **P5. Footer/title** show `rc7-act1-v42b` and nothing still says the Part A PRE_TAG. Record the new bundle name and CT timestamps.
