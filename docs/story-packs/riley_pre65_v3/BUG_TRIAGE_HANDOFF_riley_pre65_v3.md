# Bug Triage Handoff: WCD Riley pre-65 + scene 65 home gate (v3)

**Status: FOR GAME MASTER FINAL VERIFICATION. Not sent to Bug Triage. Nothing in any build or repo was edited.** Written by Story Editor from `riley_pre65_v2` after the user's four answers of Dec 19, 2026 and the user's reversal on the legacy beats at Dec 19, 2026, 2:39 PM CT. Each section C1-C10 is one explicit code change with its tests in `tests/riley_pre65_bt.test.mjs`, run against the STAGED tree `/workspace/act2_v11a_aff_sim` (BUILD_TAG `rc7-act2-v11a`). **All user decisions are settled. After Bug Triage applies the changes, every test must pass, with no exceptions.**

- **One release, not several:** the 8 nodes (scenes 6, 11, 16, 23, 31, 32, 33, 34), their phone beats, C1-C10, the removal of the four legacy Riley beats (C3), and the `ACT2_RILEY_HOME_MODE` flip from `"hold"` to `"gated"` ship together. Never flip the mode alone (Riley arrives at max 11.5 on numbered scenes in the staged tree today, and every player would be turned away).
- **User decisions:** all four settled on Dec 19, 2026 (see below). The legacy Riley beats are **removed** (user reversal, Dec 19, 2026, 2:39 PM CT: "Yeah get rid of the legacy beats").

## User decisions (all settled, Dec 19, 2026, card t79s354)

1. **Old-save policy (global):** "Let the turn-away stand on old saves globally across Anya, Riley, and future women". Applied: `RILEY_OLD_SAVE_POLICY = "turnaway"`, `RILEY_OLD_SAVE_POLICY_PENDING_USER = false`.
2. **Riley optional finish-by days:** "Use the estimated finish-by days for Riley's optional scenes: scene 6 by day 7, 11 by 13, 16 by 19, 23 by 27, with sleep-expiry". Applied: `RILEY_PRE65_DEADLINE = { riley_wings: 7, riley_rooftop: 13, riley_wrigley: 19, riley_vip: 27 }`, sleep-expiry on for these four only, mandatory 31/32/33 never expire, `RILEY_PRE65_DEADLINE_PENDING_USER = false`.
3. **Six ADAPTED phone invite beats:** "Approve all six invite beats as written". Applied: all 16 invite LOC keys marked user-approved, text unchanged.
4. **Legacy unnumbered Riley beats:** first "Keep legacy Riley beats" (Dec 19, 2026, card t79s354), then reversed at Dec 19, 2026, 2:39 PM CT: "Yeah get rid of the legacy beats". Applied in v3: `riley_2_true`, `riley_2_bit`, `riley_2_bail` and `riley_return` are removed.

**Zero user decisions remain pending for Riley pre-65.**

## Legacy Riley beats removed

Earlier on Dec 19, 2026 the user answered "Keep legacy Riley beats" (v2 recorded that). At Dec 19, 2026, 2:39 PM CT the user reversed it: "Yeah get rid of the legacy beats". v3 follows the later answer: the legacy unnumbered Riley beats `riley_2_true`, `riley_2_bit`, `riley_2_bail` and the `riley_return` node are **removed** (handoff C3).

- **Arrival at scene 65 is the clean canonical figure again:** max **104.5**, canon **47.5**, constrained min **-110**. There is no legacy bonus and no legacy way past the scene-6 second-date gate or the scene-65 home gate.
- **Staged tree today:** only scene 2 (`riley_date`) is a numbered Riley scene, so Riley's numbered arrival is max 11.5. The legacy beats still exist in the staged tree today and still add points there; they go when this release ships. The +20 home gate at 65 is not wired today.
- **Second-date gate at scene 6 (>= 0):** decided only by the scene-2 pick: `witty` (+11.5), `flirt` (+7), `sigma` (+4), `deflect` (0) pass; `empathetic` (-4), `direct` (-7), `aggressive` (-10) fail and scene 6 is skipped.
- **Old saves (turn-away stands):** an old save keeps its stored Riley affinity, including any legacy points it already earned before this release. Nothing is subtracted. A save that still has `riley_return` open loses that pending legacy visit, because the node is removed; it gets no affinity change from that.
- `riley_later` (the short line shown after `riley_return`) is not one of the four beats and is left in `content.ts`; it gives no affinity. It only shows on saves that already finished `riley_return`.
- Old saves with `riley_closed` set (a legacy phone reply that asked for the channel) and scene 2 not yet done: `canStart` keeps Riley unmeetable (`!f.riley_closed`, content.ts ~L1998). The flag is left as is; this only affects such old saves and is noted for Game Master, not changed.

## C1. Gate the scene 65 invite (`rileyInviteOpen`, `rileyStepResolved`)

Where: `act2-v11a.ts` (or `riley-pre65.ts` imported by `act2-v11a.ts`) and `logic.ts` `beatReady` (L2230-2237).
- `ACT2_RILEY_HOME_MODE: "hold" | "gated"` (default `"hold"` until release; testable via `setRileyHomeModeForTests`).
- `rileyInviteOpen(save)` returns `false` in `"hold"` mode; in `"gated"` mode returns `true` ONLY when `riley_date_done` AND all 8 pre-65 steps are resolved (`rileyStepResolved(save, step)` true for scenes 6, 11, 16, 23, 31, 32, 33, and 34 [done, missed, or skipped via `riley_33_left`]).
- Scene 31 (`riley_helipad`), 32 (`riley_heli`), and 33 (`riley_landing`) are **mandatory** and NEVER resolve by deadline (R3).

## C2. Exact `grokScene` mapping (R5 + N1)

Where: `scenes.ts` `GROK_SCENES` and `grokScene(node)`.
- Map ONLY `<node>` and `<node>_<digits>` using exact regexes (N1): `/^riley_wings(_\d+)?$/` -> 6, `/^riley_rooftop(_\d+)?$/` -> 11, `/^riley_wrigley(_\d+)?$/` -> 16, `/^riley_vip(_\d+)?$/` -> 23, `/^riley_helipad(_\d+)?$/` -> 31, `/^riley_heli(_\d+)?$/` -> 32, `/^riley_landing(_\d+)?$/` -> 33, `/^riley_car(_\d+)?$/` -> 34, `/^riley_home(_turnaway)?(_\d+)?$/` -> 65.
- Phone beats (`riley_wings_invite`, `riley_rooftop_invite`, `riley_wrigley_invite`, `riley_vip_invite`, `riley_helipad_invite`, `riley_home_invite`) and look-alikes (`riley_wings_`, `riley_wings_3a`, `riley_wingsinvite`) MUST return `null`.
- `riley_later` stays `null` (unnumbered). The removed legacy ids `riley_2_true`, `riley_2_bit`, `riley_2_bail`, `riley_return` must also stay `null`.

## C3. Wire the 8 new live nodes and 6 phone beats (invite text user-approved Dec 19, 2026); remove the legacy Riley beats

Where: `content.ts` (`LINES`, `THREADS`, `MEET`).
- Add `riley_wings` (6), `riley_rooftop` (11), `riley_wrigley` (16), `riley_vip` (23), `riley_helipad` (31), `riley_heli` (32), `riley_landing` (33), `riley_car` (34), plus `riley_home` / `riley_home_turnaway` (65).
- Each node's `effects_on_finish` sets `<node>_done = true` and `<node> = false` (R6).
- **Remove** the legacy unnumbered Riley beats (user reversal, Dec 19, 2026, 2:39 PM CT: "Yeah get rid of the legacy beats"; this replaces the earlier "Keep legacy Riley beats" answer that v2 followed):
  - `content.ts` `THREADS` (Riley thread): delete the phone beats `riley_2_true`, `riley_2_bit` and `riley_2_bail` entirely, with their affinity effects (+8/-6, +6/-4, +4/-6).
  - `content.ts` `LINES`: delete the `riley_return` node (+12/-6). Keep `riley_later` (no affinity).
  - `content.ts` `activeStory`: delete `if (f.riley_return && !f.riley_return_done) return "riley_return";` so Riley falls through to `riley_date` or nothing.
  - `logic.ts`: delete the `riley_return` objective branch (~L563) and its `OPEN_PROMISES` entry (~L612), so a pending legacy return no longer takes Grok's -6 on burnout.
  - Leave the scene-2 flags `riley_honest`, `riley_bit`, `riley_bailed` as they are (set by `riley_date`); with the beats gone they no longer open anything.
  - Stored affinity is never changed by the removal.

## C4. Scene 32 'Check out' and Scene 33 Leave pop-ups (`OPT_LEAVE_33_SKIPS_34`)

Where: `content.ts`, `act2-v11a.ts`.
- Scene 32 (`riley_heli`): Stay (+5) / user-approved 'Check out' (-15, calls `countLeave`, scene finishes and advances to mandatory scene 33) / dismiss (0).
- Scene 33 (`riley_landing`): Stay (+5) / Leave (-15, calls `countLeave`, sets route flag `riley_33_left = true`, skips optional scene 34 `riley_car` with 0 extra penalty and 0 extra LONER increment) / dismiss (0).

## C5. Scene 65 home gate (>= +20) and turn-away

Where: `act2-v11a.ts`, `store.ts`, `endings.data.ts`.
- `RILEY_HOME_GATE = 20`, `RILEY_HOME_TURNAWAY_NODE = "riley_home_turnaway"`.
- Below +20 on entry: redirects to `riley_home_turnaway`, plays the 3 verbatim `later_gates.v4_3_3.json` lines, 0 affinity change, no no-show, not counted as Leave, sets `riley_home_done` and `riley_home_turnaway`, no reopen.
- Never-accepted `riley_home_invite` costs nothing and never expires (UQ-1, UQ-3).

## C6. Zero no-show penalty on Riley's pre-65 `promised` scenes

Where: `logic.ts`.
- Scenes 6, 11, 16, 23, 31 are `attend_flag: "promised"` (NOT `date`). Missing or declining an optional Riley pre-65 invite marks `<node>_missed = true` with **0** affinity change and **0** `tally.noShows` increment.

## C7. Old-save migration with build marker (`riley_pre65_build`); policy locked to turn-away (R1 + N2)

Where: `act2-v11a.ts`, `logic.ts` (`normalizeSave`), `content.ts` (`freshSave`).
- `freshSave()` writes `flags.riley_pre65_build = true`.
- **Locked (user, Dec 19, 2026: "Let the turn-away stand on old saves globally across Anya, Riley, and future women"):** `RILEY_OLD_SAVE_POLICY = "turnaway"` and `RILEY_OLD_SAVE_POLICY_PENDING_USER = false`.
- `migrateRileyPre65(save)` runs on saves lacking `riley_pre65_build` (only in `"gated"` mode; `"hold"` writes nothing so held saves still migrate later). It leaves Riley's affinity exactly as stored and sets `riley_pre65_build = true`. A below-+20 old save is turned away at 65 like any other save. A save that already has `riley_pre65_build` is NEVER migrated (prevents the day-number exploit from R1).
- The grandfather branch is not shipped. If a test setter `setRileyOldSavePolicyForTests` exists, it is for tests only; the shipped constant stays `"turnaway"`.

## C8. `GATES_ENFORCED.home` & attendance tally

Where: `endings.data.ts`, `store.ts`.
- Add `"riley"` to `GATES_ENFORCED.home` when `ACT2_RILEY_HOME_MODE === "gated"` ships.
- Attending optional scenes 6, 11, 16, 23, 34 records them in `tally.skippableAttended`; gate-skipped scene 6 does not.

## C9. Deadline days and expire-on-sleep (R3 + R4), locked by the user

Where: `act2-v11a.ts`, `logic.ts` (`sleep`, `burnout`).
- **Locked (user, Dec 19, 2026: "Use the estimated finish-by days for Riley's optional scenes: scene 6 by day 7, 11 by 13, 16 by 19, 23 by 27, with sleep-expiry"):** `RILEY_PRE65_DEADLINE = { riley_wings: 7, riley_rooftop: 13, riley_wrigley: 19, riley_vip: 27 }` and `RILEY_PRE65_DEADLINE_PENDING_USER = false`.
- Mandatory scenes 31/32/33 are omitted and NEVER expire by deadline.
- An accepted optional invite that is still open after its finish-by day resolves as missed on `sleep` (sleep-expiry), with 0 affinity (promised, not date) and the chain moving on. The legacy `riley_return` promise is removed with the legacy beats (C3), so it no longer takes -6 on burnout.
- **New behavior note (R4):** `expireRileyOpenNodes` on `sleep` is new behavior scoped to Riley's optional pre-65 nodes (6, 11, 16, 23) only; other women's open dates MUST remain untouched by `sleep`.

## C10. Accepted scene-6 invite expiring while Riley < 0 (R2)

Where: `act2-v11a.ts` (`expireRileyOpenNodes`).
- If an accepted `riley_wings` invite expires (burnout or sleep deadline) while `save.affinity.riley < 0`, resolve it as a second-date **gate skip** (`riley_wings_missed = true`, 0 affinity, not counted as no-show/Leave, chain advances to `riley_rooftop`).
- Because scene 6 is `promised` (not `date`), expiring at `>= 0` also takes 0 affinity (no -15), marks `riley_wings_missed = true`, and advances the chain to `riley_rooftop`.

## Staged Tree SHA-256 Baseline (`/workspace/act2_v11a_aff_sim`, `rc7-act2-v11a`)

- `content.ts`: `feb2ad8d1b86ef00e62980137e6bb4fa2650ac197b06c8c8b530bc2930215a81`
- `act2-v11a.ts`: `dd54919c0f89758f2a917ec323a9b6c5de1f26e1babd549c677bcf0f8f9aa0c3`
- `logic.ts`: `e24fcfa2760e88d6782f269223655bcd49a272690683ee70abb2d369d369ef2c`
- `scenes.ts`: `9e7f745c4446a6a53d32e9a4e36af52f73b9681a286b354730d7bc0a081a5afc`
- `store.ts`: `994bb26f08b8dae3d5557bbbb5b8b9ff755369cecb6443a0ff8216314d8e4ef2`
- `endings.data.ts`: `85d9e1de1451b40b66119b3582b04cd2b5a5d85831ad198507309c8f5dd928d8`
- `affinity.ts`: `d74d16afb3e12cce6251e62503238d1fe756622f04e8e8d7d1ddd2dc97f420fc`
