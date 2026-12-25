# BUG_TRIAGE_HANDOFF: Anya pre-52 package v3.3 (Windy City Dreams only)

**Status: ALL user decisions are settled (zero pending). HELD for Game Master final verification: not sent to Bug Triage yet.** Old-save policy settled by the user on Dec 19, 2026: "Let the turn-away stand on old saves globally across Anya, Riley, and future women". Deadline days settled by the user: "Use the estimated finish-by days: scene 4 by day 5, 9 by 12, 14 by 18, 20 by 25, 29 by 37". Nothing in any build or repo was edited.** Written by Story Editor on Dec 12, 2026 (America/Chicago) after Game Master's reviews of v1, v2 and v3 (/workspace/research/release-gate/anya_pre52_v1_review.md). Each section below is one explicit code change with the tests that prove it. The tests are in `tests/anya_pre52_bt.test.mjs` (54 tests plus 2 dormant todos). They were run against the STAGED tree `/workspace/act2_v11a_aff_sim` (BUILD_TAG `rc7-act2-v11a`, file sha256 values at the end of this file): **47 fail today (that is the proof the defects are real), 7 pass today and must keep passing.** After the changes every test must pass, including both release-gate tests: the user approved the deadline days and chose the turn-away policy for old saves.

## 0. Release rule and boundaries

- **One release, not several:** the five nodes (4, 9, 14, 20, 29), the phone beats, C1 to C10 and the `ACT2_ANYA_HOME_MODE` flip from "hold" to "gated" ship together. Never flip the mode alone (Anya arrives at 0 in the staged tree and every player would be turned away).
- **Do not:** add anya to `GATES_ENFORCED.home` (13 gates stay enforced); use `applyGateSkip` for the home gate; change any affinity value, gate value or ending rule; touch the other six women; publish before Game Master approves this change.
- **All user decisions settled (zero pending):** the old-save policy in C7 is **"turnaway"** ("Let the turn-away stand on old saves globally across Anya, Riley, and future women", Dec 19, 2026); `ANYA_OLD_SAVE_POLICY = "turnaway"` and `ANYA_OLD_SAVE_POLICY_PENDING_USER = false`. The deadline days in C9 are settled too (below).
- **Settled by the user:** the five deadline days in C9, "Use the estimated finish-by days: scene 4 by day 5, 9 by 12, 14 by 18, 20 by 25, 29 by 37". Scene 4 is mandatory and never expires by deadline; day 5 is its display/estimate day. `ANYA_PRE52_DEADLINE_PENDING_USER = false`.
- Scene text, loc keys and the five scene scripts are in `wcd_anya_pre52_script.v3.json` and `loc/en.anya_pre52.v3.json` (loaders skip the underscore-prefixed `_meta` block). The three ADAPTED phone lines are USER-APPROVED (card "Are Anya's three invite lines okay?", answer "Approve all three lines as written"); fallbacks are in `_meta`.

## 1. Change list

| # | Game Master item | Where | Change in one line |
|---|---|---|---|
| C1 | fix 1 (P1, High) | act2-v11a.ts `anyaInviteOpen`, `isAnya2ReplyOpen` | In gated mode the 52 invite needs every pre-52 step resolved, not just `anya_met` |
| C2 | fix 2 (P2, High) | content.ts `MEET.anya`, `canStart`; act2-v11a.ts `anyaActiveStory`; scenes.ts | Scene 4 opens whether or not the phone thread ran; register the five nodes and four phone beats |
| C3 | fix 3 (P3, High) | logic.ts `OPEN_PROMISES`, `burnout` | 9 and 29 take -15; 14 and 20 are exempt from the default -6 |
| C4 | fix 10 (P10) | logic.ts `burnout` | A pending 52 invite that expires below +20 becomes the turn-away, not -15 |
| C5 | fix 5 (P5) + Leave ruling | act2-v11a.ts | Exact flags for pass, turn-away and Leave; route flag `anya_route_skip53` |
| C6 | N5 | content.ts / act2-v11a.ts `ACT2_LINES.anya_room`, `applyAnyaRoomPopupResolution` | Direct sets `anya_setlist` only on Stay or dismiss |
| C7 | fix 6 (P6) | act2-v11a.ts, logic.ts `normalizeSave` | Old saves: both policies specified and tested; the choice is the user's |
| C8 | switch | act2-v11a.ts `ACT2_ANYA_HOME_MODE` | Flip to "gated" in the same release as the five nodes |
| C9 | resolution / expiry | act2-v11a.ts, logic.ts `burnout`, `sleep` | Day deadlines (user-approved) so an unanswered invite cannot strand the chain; one expiry helper; scene 4 never resolves by deadline |
| C10 | fix 4 text + gate; R2 | store.ts `openTalk`, logic.ts | Scene-9 second-date gate: close the node on a gate skip, also when an accepted invite expires while Anya < 0 |

Documentation-only fixes (P4, P5 text, P7, P8, P9) are in the script, ledger, README and loc file; they need no code.

## 2. The changes

### C1: the 52 invite waits for the last pre-52 scene (P1)

Where: `act2-v11a.ts` `anyaInviteOpen` (staged ~L368-377) and `isAnya2ReplyOpen` (~L398-405). `logic.ts` `beatReady` (L2230-2237) already calls `anyaInviteOpen` for `anya_2` (~L2236), so it needs no change.

```ts
export const ANYA_PRE52_NODES = ["anya_gig", "anya_lake", "anya_art", "anya_sound", "anya_mic"] as const;
export type AnyaPre52Node = (typeof ANYA_PRE52_NODES)[number];
export const ANYA_PRE52_SCENE = { anya_gig: 4, anya_lake: 9, anya_art: 14, anya_sound: 20, anya_mic: 29 } as const;
/**
 * Last day each invite can still be answered (C9). Strictly increasing. USER-APPROVED: the estimated finish-by days from
 * the GDD 7.2(f) proportional estimate (nominal day = ceil(scene x 46/37)); no doc gives days per scene.
 * User answer: "Use the estimated finish-by days: scene 4 by day 5, 9 by 12, 14 by 18, 20 by 25, 29 by 37".
 * Scene 4 (anya_gig) is mandatory and never expires by deadline; its day 5 is a display/estimate value only.
 */
export const ANYA_PRE52_DEADLINE_PROPOSAL: Record<AnyaPre52Node, number> = { anya_gig: 5, anya_lake: 12, anya_art: 18, anya_sound: 25, anya_mic: 37 };
export const ANYA_PRE52_DEADLINE: Record<AnyaPre52Node, number> = ANYA_PRE52_DEADLINE_PROPOSAL;
export const ANYA_PRE52_DEADLINE_PENDING_USER = false;   // approved by the user

/**
 * done, missed (an accepted date that expired), gate-skipped (scene 9), or past its deadline with no live promise.
 * Scene 4 (anya_gig) is MANDATORY and never resolves by deadline (Game Master R3): it resolves only when played.
 */
export function anyaStepResolved(save: Save, node: AnyaPre52Node): boolean {
  const f = save.flags;
  if (f[node + "_done"] || f[node + "_missed"]) return true;
  if (node === "anya_lake" && f.gate_skip_secondDate_anya) return true;
  if (node === "anya_gig") return false;
  return save.day > ANYA_PRE52_DEADLINE[node] && !f[node];
}
export const anyaPre52Resolved = (save: Save) => ANYA_PRE52_NODES.every((n) => anyaStepResolved(save, n));
```

- In `anyaInviteOpen`, right after `if (!f.anya_met) return false;` add `if (anyaHomeMode() === "gated" && !anyaPre52Resolved(save)) return false;`. "exception" mode keeps today's behaviour (open on `anya_met` alone: the existing test stays).
- In `isAnya2ReplyOpen`, add the same gated-mode check before the final return, so a legacy "smile" save (`anya2SmileReopened`) cannot jump the queue either.
- Tests:
  - C1 gated: anya_met alone keeps the 52 invite closed (red today)
  - C1 gated: four of five scenes resolved is still closed (red today)
  - C1 gated: opens once anya_mic is done, or missed (green today, must stay green)
  - C1 gated: a legacy smile save (reopened invite) also waits for the five scenes, under the turn-away policy (red today)
  - C1 exception mode is unchanged (open on anya_met alone) and hold stays closed (green today, must stay green)
  - C10 openTalk(anya_lake) below 0: banner, gate_skip flag, node closed as done, no no-show now or at burnout (red today)
  - C10 at exactly 0 the date plays (red today)
  - C10/R2 accepted scene-9 invite, Anya -4, expires at burnout: gate skip, no -15, counted nowhere (red today)
  - C10/R2 accepted scene-9 invite, Anya -4, expires by the day deadline on sleep: gate skip, no -15 (red today)
  - C10/R2 boundary: exactly 0 is not below the gate, so an expired accepted invite takes the -15 (red today)
  - C10/R2 after the gate skip the chain moves on: scene 14's invite may open and the step reads resolved (red today)

### C2: scene 4 opens whether or not the phone thread ran first (P2)

Where: `content.ts` `MEET.anya` (~L1913-1920), `canStart` (~L2001), `met`/`metAlready` (no change needed); `act2-v11a.ts` `anyaActiveStory`; `scenes.ts`; the Anya thread in `THREADS`.

1. `MEET.anya` becomes `{ node: "anya_gig", label: "I'll listen.", effects: [{ op: "flag", id: "anya_met" }, { op: "flag", id: "anya_gig" }] }` (same label as today, shipped text). The old `anya_meet` hook is no longer reachable from `MEET`; keep the `anya_meet` stub line for one release (two existing tests refer to it, see section 3).
2. `canStart("anya")` becomes `!f.anya_gig_done && !f.anya_room_done && !f.anya_setlist`: **drop `!f.anya_met`**. `anya_1` (which sets `anya_met` on either reply) must not close the meeting. An open `anya_gig` is handled by `activeStory` first, so `canStart` is already false while it is open.
3. `anyaActiveStory(save)`: before the `anya_room` branch, walk `ANYA_PRE52_NODES` in order and return the first node with `f[node] && !f[node + "_done"]`.
4. `scenes.ts`: `GROK_SCENES` gets the five nodes (4, 9, 14, 20, 29). **Chained ids (R5):** the scene scripts are chains, so match chained ids in `grokScene` with an exact pattern, **not** a `startsWith` prefix (Game Master note N1): `if (/^anya_gig(_\d+)?$/.test(node)) return 4;`, `if (/^anya_lake(_\d+)?$/.test(node)) return 9;`, `if (/^anya_art(_\d+)?$/.test(node)) return 14;`, `if (/^anya_sound(_\d+)?$/.test(node)) return 20;` and `if (/^anya_mic(_\d+)?$/.test(node)) return 29;`, so only `<node>` and `<node>_<digits>` map. A plain prefix would also catch the phone beats `anya_lake_invite`, `anya_art_invite`, `anya_sound_invite` and `anya_mic_invite`, which must map to no scene (phone beats are not attendance; `grokScene` is read by `store.openTalk` and `noteAttendance`). Without them a chained node (`anya_lake_3`) maps to null and does not attend, gate or count. Do not let a prefix catch `anya_meet`. `GROK_PHONE_SCENES` gets the four invite beats (`anya_lake_invite` 9, `anya_art_invite` 14, `anya_sound_invite` 20, `anya_mic_invite` 29). Do not map `anya_meet`.
5. Phone beats (new, in the Anya thread; ids and lines in the script json `setups`): each opens through a hook like `anya_2`'s, `anyaPre52BeatOpen(save, beatId)`, true when the previous step is resolved (`anyaStepResolved`) and this one is not answered. The accept reply sets `flag <node>` (the open promise). The `anya_gig` node needs no phone beat.
6. Nodes: build from the script json (loc keys unchanged); on finish: `flag <node>_done`, `flag <node> off`, `clearDate anya` for the date scenes 9 and 29, `slot`; wheel as in the package (`wheel: {scene, outcome}`).
- Tests:
  - C2 phone thread first (anya_met set): the greet offers scene 4, anya_gig (red today)
  - C2 fresh save: the greet offers anya_gig, not the old anya_meet hook (red today)
  - C2 once scene 4 is done the greet no longer offers it, whether or not anya_met is set (red today)
  - C2 each open node is the active story, in scene order (red today)
  - C2 the five nodes map to scenes 4, 9, 14, 20, 29 (red today)
  - C2 chained node ids (anya_lake_3 and the like) map to the same scene as their node (red today)
  - C2/N1 phone beats named like the nodes do NOT map to a scene, while the node and its chained ids DO (red today)
  - C2 scene 4 is attended only when anya_gig finishes; anya_meet never attends it (green today, must stay green)

### C3: 14 and 20 stay out of the default -6 (P3)

Where: `logic.ts` `OPEN_PROMISES` (~L610-621) and `burnout` (~L632-659).

- Add `{ who: "anya", open: "anya_lake", done: "anya_lake_done" }` and `{ who: "anya", open: "anya_mic", done: "anya_mic_done" }`. **Do not add `anya_art` or `anya_sound`.** (With `grokScene` mapping the nodes to 9 and 29, `specScene(scene).noShow` is true, so the existing code applies the spec -15 and counts it, exactly as for the other dates.)
- An expired `anya_lake` or `anya_mic` is marked `<node>_missed` **and** `<node>_done` (so the chain can resolve), unless it is a scene-9 gate skip (C10/R2), which marks `anya_lake_done` only. Do this inside `expireAnyaOpenNodes` (C9) rather than by adding lines to the loop.
- New, before the loop: for `anya_art` and `anya_sound` with `flags[n] && !flags[n + "_done"]`: delete `flags[n]`, set `flags[n + "_missed"]`, change nothing else (no affinity, no `burned_anya`, not counted, not in `missed`).
- `attending`: compare with `attending.startsWith(promise.open)` for the Anya nodes so chained node ids (`anya_lake_3`) count as "the one being attended" (keeps -6, not counted), the same rule as every promise.
- Tests (this also covers T9: skipping 14 and 20 costs nothing, so the arrival arithmetic is unchanged):
  - C3 accepted scene 9 then missed: -15 once, counted as a no-show, open flag closed (red today)
  - C3 accepted scene 29 then missed: -15 once, counted (red today)
  - C3 scenes 14 and 20 missed: no -6, no -15, not counted, no burned_anya, marked missed (red today)
  - C3 T9: skipping 14 and 20 costs nothing, so the arrival arithmetic is untouched (red today)
  - C3 the node being attended when burnout hits keeps -6 and is not counted (same rule as every promise) (red today)

### C4: a below-gate player whose accepted 52 invite is missed is turned away, not -15 (P10; Game Master ruling, user rule of Nov 22)

Where: `logic.ts` `burnout` loop, first lines for `promise.open === "anya_room"` (currently: hold skips it; any other mode charges the spec -15 at any affinity).

- In non-hold modes, when `promise.open === "anya_room"` and `anyaNeedsHomeTurnaway(next)` (gated and Anya < +20): do **not** charge -15, do not count a no-show, do not set `burned_anya`, do not push it into `missed`. Instead set `anya_home_turnaway`, `anya_home_done`, `anya_room_done`, delete `anya_room` and `anya_date`, and call `attendScene(next, 52)` (GM: a turn-away counts as attended, including for LOSER). Do not call `advanceDateSlot` here (burnout already set the slot to "late").
- At +20 or more the same expiry stays the ordinary -15 no-show (the route graph edge SKIP_52).
- The never-accepted invite (no `anya_room` is set) is a separate case: nothing happens, no expiry and no cost (Game Master ruling UQ-3).
- Tests:
  - C4 gated: pending anya_room below +20 at burnout becomes the turn-away, no -15 (red today)
  - C4 boundary: +19 is turned away, +20 accepted-then-missed takes the -15 no-show (red today)
  - C4 hold: a pending room is untouched by burnout (green today, must stay green)

### C5: flags for pass, turn-away and Leave; the route flag (P5; GM conditions on OPT_LEAVE_SKIPS_53)

Where: `act2-v11a.ts` `applyAnyaRoomPopupResolution` (~L103) and a new constant. The code's turn-away already sets the right flags and is **not changed**.

| Event | Sets | Clears |
|---|---|---|
| Pass (Stay, dismiss) | `anya_room_done` (existing wheel effects) | `anya_room`, clearDate, slot +1 (existing) |
| Pass then Leave | same + `anya_route_skip53` | same |
| Turn-away | `anya_home_turnaway`, `anya_home_done`, `anya_room_done` (existing `applyAnyaHomeTurnaway`) | `anya_room`, `anya_date` |

- `anya_home_done` keeps its code meaning ("53 skipped") and is set only by a turn-away. The v1 text "pass sets `anya_home_done` and `anya_home_played`" is withdrawn: there is no `anya_home_played` flag.
- Add `export const ANYA_ROUTE_SKIP53_FLAG = "anya_route_skip53";` and `export const anyaSkips53 = (s: Save) => !!(s.flags.anya_home_done || s.flags[ANYA_ROUTE_SKIP53_FLAG]);` (unused until 53 ships). In `applyAnyaRoomPopupResolution` change the Leave branch to `return { ...save, flags: { ...save.flags, [ANYA_ROUTE_SKIP53_FLAG]: true } };`. The flag is a ROUTE marker: nothing else reads it (affinity, endings, journals, arcVoice, `anya_later`), and the test checks it appears in `act2-v11a.ts` only. N5 holds: Leave still sets no outcome flag.
- Counts: the Leave is one Leave (existing `countLeave`). The skipped 53 adds no no-show, no Leave, no dream day (nothing to code now; see the dormant tests).
- **When 53 ships (dormant):** 53 is a same-visit follow-on, never an invite, so it must never be an `OPEN_PROMISES` entry and never take the date no-show; skipping it via `anyaSkips53` must call no `countNoShow`, `countLeave` or dream-phase code and must not call `attendScene(53)`. Two `test.todo` entries hold this.
- Tests:
  - C5 pass (Stay): anya_room_done only; no anya_home_done, no anya_home_played, no route flag (green today, must stay green)
  - C5 Leave: sets the ROUTE flag anya_route_skip53 and no outcome flag or journal (red today)
  - C5 Leave counts exactly one leave and adds no no-show for the skipped 53 (LONER input) (green today, must stay green)
  - C5 route flag exists only in act2-v11a.ts (no other file reads or writes it) (red today)
  - C5 turn-away flags match the code (anya_home_done marks 53 skipped) (green today, must stay green)
  - C5 [DORMANT] scene 53 is never an open promise: no OPEN_PROMISES entry, no expiry path, so it cannot take the date no-show -15 or count as a no-show
  - C5 [DORMANT] skipping 53 via anyaSkips53(save) (anya_home_done or anya_route_skip53) calls no countNoShow, no countLeave, no dream phase, leaves tally.today.skipped as it was, and does not call attendScene(53)

### C6: N5 code fix (Game Master's own ruling)

- In `ACT2_LINES.anya_room` the Direct wheel choice (label "Make it pay") still carries `{ op: "flag", id: "anya_setlist" }` (act2-v11a.ts ~L1018). Remove that op. (content.ts ~L780 is the legacy two-choice anya_room that ACT2_LINES supersedes; leave it.)
- In `applyAnyaRoomPopupResolution`, for flavor "direct" and resolution "stay" or "dismiss": set `flags.anya_setlist = true` next to the `anya_played` line (the `anya_single` journal already follows the same condition).
- Tests:
  - C6 the Direct wheel pick no longer carries the anya_setlist flag op (red today)
  - C6 Direct + Stay and Direct + dismiss set anya_setlist and the anya_single journal; Leave sets neither (red today)

### C7: old saves (P6, R1): told apart by a build marker, never by a day number; settled by the user: turn-away stands

**Answered by the user (Dec 19, 2026):** "Let the turn-away stand on old saves globally across Anya, Riley, and future women". So old saves are **not** grandfathered: they keep their current number and Anya turns Alex away at her home date below +20, the same as anyone under +20. The question as asked was: "Saves that already have Anya but never played her five early scenes (new scenes 4, 9, 14, 20, 29): (1) Grandfather them: count those five scenes as played at the canon value, so Anya starts at 48 (or higher if the save already has more) and they can play her home date. (2) Let the turn-away stand: they keep their current number (usually under 20) and Anya turns Alex away at her home date, the same as anyone under +20."

**Scope note:** the answer is global (Anya, Riley and future women). This package only implements Anya. Riley (scene 65) and any later woman must use the same turn-away-stands rule when their pre-gate scenes are built; nothing for them is changed here.

```ts
export type AnyaOldSavePolicy = "grandfather" | "turnaway";
/** Settled by the user (Dec 19, 2026): Let the turn-away stand on old saves globally across Anya, Riley, and future women. */
export const ANYA_OLD_SAVE_POLICY: AnyaOldSavePolicy = "turnaway";
/** false: the user answered the old-save question on Dec 19, 2026. */
export const ANYA_OLD_SAVE_POLICY_PENDING_USER = false;
let policyOverride: AnyaOldSavePolicy | null = null;
export const anyaOldSavePolicy = () => policyOverride ?? ANYA_OLD_SAVE_POLICY;
export function setAnyaOldSavePolicyForTests(p: AnyaOldSavePolicy | null) { policyOverride = p; }

/** Written by freshSave on every new game, and by migrateAnyaPre52 on the first load of a save that has none. */
export const ANYA_PRE52_BUILD_FLAG = "anya_pre52_build";
```

**Detection (R1): a version marker, not a day number.** `freshSave` (content.ts ~L2545) adds `anya_pre52_build: true` to its flags. A save written before this release has no such flag. v2 used a day number (`ANYA_EARLY_LAST_DAY`), which is dropped: a brand-new player who answers Anya's phone thread (sets `anya_met`) and never meets her in person looks exactly like an old save after a few days, and option (a) would have handed him +48 and five "done" scenes. The marker cannot be fooled that way, because a new-build save always carries it.

`migrateAnyaPre52(save)`, called last in `normalizeSave` (logic.ts ~L403: `migrateAnyaPre52(migrateAct2V11a(migrateAct1V42b(...)))`; note that branch can return the save unchanged, so the migration must run on the result in either case):
1. If the mode is "hold": return the save unchanged and write **no** marker (otherwise a save loaded while 52 is held would be stamped and never migrated later).
2. If `flags.anya_pre52_build` is set: return the save unchanged (a new-build save, or one already handled).
3. Otherwise the save predates this release. If policy is "grandfather" **and** the save started Anya (`anya_met`, `anya_room`, `anya_room_done`, `anya_setlist` or `anya_home_turnaway`) and has no `anya_gig_done`:
   - set the five `<node>_done` flags and `anya_grandfathered` (idempotent; the 52 invite logic sees the chain resolved);
   - if 52 is not yet resolved (no `anya_room_done`, no `anya_home_turnaway`): `affinity.anya = max(stored, 48)` (never lowers it; 48 is the Act I canon end) and `attendScene` for 9, 14, 20, 29 with `firstMet` including anya, so LOSER counts them as played;
   - if 52 is already resolved (played or turned away): flags only; **no affinity or tally change**;
   - no journal, no outcome flag, no text.
   If policy is "turnaway": change no affinity and no scene flag.
4. Write `anya_pre52_build: true` (both policies), so a save is examined once.

**(b) Turn-away stands.** A pending-room save at 14 reaches 52 and is turned away (0 change, existing code path). A late save with `anya_met` and no room can still play scenes 4 to 29 first (C2 makes scene 4 reachable), and the 52 invite waits for them (C1). A legacy save already at +20 or more passes.

- Tests (both options; the policy constant test is the release gate; R1 exploit test included):
  - C7/N2 policy release gate: the user answered (pending flag false) and the policy is one of the two answers; typing the placeholder cannot pass (red today)
  - C7/R1 freshSave writes the build marker; ANYA_EARLY_LAST_DAY does not exist (red today)
  - C7(a) grandfather: pending-room save at 14 -> 48, five scenes done, 9/14/20/29 attended, room still pending, marker written, not turned away, idempotent (red today)
  - C7(a) grandfather: never lowers an affinity above 48 (max(stored, 48)) (red today)
  - C7(a) grandfather: old late-day save with anya_met and no room -> 48, 52 invite opens (red today)
  - C7(a) grandfather: old day-2 save that answered the phone thread is an old save too (no day rule) -> 48 (red today)
  - C7(a) grandfather: save already past 52 gets flags only, no affinity or tally change (red today)
  - C7(a) grandfather: an old save that never started Anya only gets the marker; hold mode migrates nothing and writes no marker (red today)
  - C7(a)/R1 EXPLOIT: a new-build player at day 10 who answered the phone thread and skipped scene 4 is NOT migrated (no +48, no scenes marked done) (red today)
  - C7(a)/R1 new-build saves (fresh, on the chain) are untouched under grandfather (red today)
  - C7(b) turn-away stands: no affinity or scene change; old saves get only the marker; pending room at 14 is turned away at 52 with 0 change (red today)
  - C7(b) turn-away stands: a legacy save already at +20 or more still passes; a late save can still play scenes 4-29 first (red today)

### C8: flip the mode with the nodes

`export const ACT2_ANYA_HOME_MODE: Act2AnyaHomeMode = "gated";` in the same commit that adds the five nodes. Test below. The hold tests in the existing file must be wrapped in `withMode("hold", ...)` (section 3).
  - C8 shipped mode is gated only together with all five live nodes (red today)

### C9: deadlines (user-approved) and one expiry helper

- `ANYA_PRE52_DEADLINE` (C1) gives each invite a last day. **Approved by the user:** "Use the estimated finish-by days: scene 4 by day 5, 9 by 12, 14 by 18, 20 by 25, 29 by 37". The config holds scene 4 by day **5** (display/estimate only; scene 4 never expires by deadline), 9 by **12**, 14 by **18**, 20 by **25**, 29 by **37**. `ANYA_PRE52_DEADLINE_PENDING_USER = false`, so the deadline release-gate test passes once the changes are made.
- **Scene 4 never resolves by deadline** (R3): it is mandatory, so `anyaStepResolved(save, "anya_gig")` is true only when `anya_gig_done`. A player who answered the phone thread but never met Anya in person does not get the 52 invite by waiting.
- An invite (9, 14, 20, 29) never answered is resolved once `save.day > deadline` with no penalty (it never became a promise; UQ-1). An **accepted** date still open past its deadline is expired with its normal rule.
- One helper `expireAnyaOpenNodes(save, ctx)` does the work for both callers: `burnout` (all open nodes; C3 and C4 rules) and `sleep` (open nodes whose deadline is before the new day). Rules per node: scene 9 accepted and Anya < 0: gate skip (C10/R2); 9 and 29 otherwise: the spec -15 and `countNoShow`, `<node>_missed` and `<node>_done`; 14 and 20: `<node>_missed` and `<node>_done` only.
- **New behaviour, stated (R4):** in the live engine `sleep()` (logic.ts L677-725) never expires an accepted date flag; only `burnout` does. Expire-on-sleep past a deadline is added **for Anya's scenes 9, 14, 20 and 29 only**. It is needed because an accepted-but-unplayed date would otherwise block the chain (and the 52 invite) forever, but it is a deliberate difference from Riley, Lily and Amber, whose open dates stay open across sleep. It goes on the user's list together with the deadline values. Other women's open dates are untouched by sleep (tests below).
- Tests:
  - C9 the deadline config carries the user-approved days from GDD 7.2(f): 5, 12, 18, 25, 37 (red today)
  - C9 deadline values are approved by the user (release gate: passes once the pending flag is false) (red today)
  - C9 invites 9, 14, 20, 29 resolve the day after their deadline; scene 4 (mandatory) never resolves by deadline (red today)
  - C9 sleep past a deadline expires an open node: -15 for 9 and 29 (gate passed), free for 14 and 20 (red today)
  - C9 sleep on the deadline day itself expires nothing (red today)
  - C9/R4 sleep leaves other women's accepted dates untouched (riley_date, lily_date, amber_date and their returns), whatever the day (red today)
  - C9/R4 the same-day comparison: an open accepted Anya date IS expired by sleep past its deadline (the difference from the other women) (red today)

### C10: scene-9 second-date gate, on entry and on expiry (R2)

The v1 wording "no invite is delivered" is withdrawn. `store.openTalk` already runs `enterGateScene` for any node `grokScene` maps (store.ts ~L343-355), so once `anya_lake` maps to 9 (and its chained ids, R5) the gate works on entry: Anya < 0 gives the banner "Second date skipped.", `applyGateSkip`, no affinity change, no no-show. Additions:
- after `entry.skipped` for `anya_lake`: delete `flags.anya_lake` and set `flags.anya_lake_done` (otherwise the accepted promise survives and burnout charges -15);
- **R2, gate at expiry:** the gate is otherwise only checked on entry. A player below 0 can still accept the scene-9 invite, and if burnout or the day deadline comes before he enters, the gate-skip flag is not set yet. In `expireAnyaOpenNodes`, when `anya_lake` is open and `affinity.anya < 0`: call `applyGateSkip(save, "secondDate", "anya")`, delete `anya_lake`, set `anya_lake_done`, and charge nothing (no -15, not counted, no `burned_anya`). This is the user's Nov 15 rule: a failed gate skips the date with no no-show. At exactly 0 the gate passes, so the normal -15 applies.
- Tests:
  - C10 openTalk(anya_lake) below 0: banner, gate_skip flag, node closed as done, no no-show now or at burnout (red today)
  - C10 at exactly 0 the date plays (red today)
  - C10/R2 accepted scene-9 invite, Anya -4, expires at burnout: gate skip, no -15, counted nowhere (red today)
  - C10/R2 accepted scene-9 invite, Anya -4, expires by the day deadline on sleep: gate skip, no -15 (red today)
  - C10/R2 boundary: exactly 0 is not below the gate, so an expired accepted invite takes the -15 (red today)
  - C10/R2 after the gate skip the chain moves on: scene 14's invite may open and the step reads resolved (red today)

## 3. Existing tests to update (wcd-rc7-act2-v11a.test.mjs, in /workspace/act2_v11a_extras)

| Test (title) | Why it changes |
|---|---|
| "anya_room has seven flavors ..." (L139-152) | N5: it asserts the Direct wheel pick carries `anya_setlist`; after C6 it must not |
| "scene 52 switch point is a three-way mode defaulting to hold ..." (L160-167) and the line at L188 | C8 flips the default; assert "gated" and keep a `withMode("hold")` check |
| "MEET.anya points at the internal anya_meet hook ..." (L203-216) | C2 repoints `MEET.anya` to `anya_gig` |
| "the anya_meet stub does not count as attending scene 4" (L457) | keep, but `openTalk("anya_meet")` must still not attend 4 (stub kept) |
| "hold: ..." tests (L492, L525) | default mode is now gated; wrap the body in `withMode("hold", ...)` |
| "scene 52 <flavor> x <resolution> ..." (L643) | change `flavor === "direct"` to `flavor === "direct" && stayed` (N5) |

Run the whole file after the changes: all of the 44 existing tests must pass (with the edits above) together with all of `anya_pre52_bt.test.mjs`.

## 4. Rulings recorded and questions

Game Master rulings (Dec 12, 2026, v2 review):
- **UQ-1 CONFIRMED:** a date invite that is never accepted costs nothing; only an accepted date that is then missed costs -15. This is the current live behaviour for all seven women, not a new rule. The docs are worded "accepted, then missed". Tell the user in one line: "A date invite you never accept costs nothing; only an accepted date you then miss costs -15."
- **UQ-3:** a never-accepted 52 invite gets no expiry and no cost; the invite stays open. Later mapping note: when scenes 53 and later go live, someone must decide what scene 54 and `anya_later` do if 52 was never played. Nothing in this release reads it.
- **UQ-4:** cannot happen today (no other woman's second date is live). Note for later: once another woman's second-date node is wired, a gate skip that leaves the open `*_return` flag set would take the default **-6** at burnout (not -15, not counted). Close the open flag at the gate skip when those nodes are wired, as C10 does for Anya.
- **R3/R4:** the deadline values were a user decision and are now approved by the user (5, 12, 18, 25, 37); scene 4 never resolves by deadline.

Pending on the user: **none.** All user decisions are settled.
- **Old-save policy (C7):** settled Dec 19, 2026: "Let the turn-away stand on old saves globally across Anya, Riley, and future women".
- **Deadline days (C9):** settled: "Use the estimated finish-by days: scene 4 by day 5, 9 by 12, 14 by 18, 20 by 25, 29 by 37".
- UQ-1: Game Master ruled it confirmed.
Not pending: the three ADAPTED lines (approved).

## 5. The six other women: same gap

Riley (home gate 65), Amber (83), Sarah (93), and the Lily (134), Jess (166) and Olivia (205) home scenes each have only a first-meeting wheel live (Olivia none), so a +20 home gate there could not be reached from live play. It is dormant today because those home scenes have no live node. **Any future home-gate wiring for them must ship their earlier scenes the same way as this package, and the same ledger must be run for each woman first.**

## 6. Staged tree this was tested against

`/workspace/act2_v11a_aff_sim`, BUILD_TAG `rc7-act2-v11a`. sha256 of the files the tests read (if any differ when you start, re-run `run_bt_tests_baseline_v3.py` and compare):

- `content.ts` feb2ad8d1b86ef00e62980137e6bb4fa2650ac197b06c8c8b530bc2930215a81
- `act2-v11a.ts` dd54919c0f89758f2a917ec323a9b6c5de1f26e1babd549c677bcf0f8f9aa0c3
- `logic.ts` e24fcfa2760e88d6782f269223655bcd49a272690683ee70abb2d369d369ef2c
- `scenes.ts` 9e7f745c4446a6a53d32e9a4e36af52f73b9681a286b354730d7bc0a081a5afc
- `store.ts` 994bb26f08b8dae3d5557bbbb5b8b9ff755369cecb6443a0ff8216314d8e4ef2
- `endings.data.ts` 85d9e1de1451b40b66119b3582b04cd2b5a5d85831ad198507309c8f5dd928d8
- `affinity.ts` d74d16afb3e12cce6251e62503238d1fe756622f04e8e8d7d1ddd2dc97f420fc
