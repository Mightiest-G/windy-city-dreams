#!/usr/bin/env python3
"""Write v2 docs for Riley pre-65 after the user's Dec 19, 2026 answers."""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
V1 = os.path.join(os.path.dirname(HERE), "riley_pre65_v1")
def rd(p, base=HERE): return open(os.path.join(base, p), encoding="utf-8").read()
def wr(p, s): open(os.path.join(HERE, p), "w", encoding="utf-8").write(s)

ANS_OLD = "Let the turn-away stand on old saves globally across Anya, Riley, and future women"
ANS_DL = "Use the estimated finish-by days for Riley's optional scenes: scene 6 by day 7, 11 by 13, 16 by 19, 23 by 27, with sleep-expiry"
ANS_INV = "Approve all six invite beats as written"
ANS_LEG = "Keep legacy Riley beats"

led = json.load(open(os.path.join(HERE, "riley_affinity_ledger.v2.json"), encoding="utf-8"))
LG = led["legacy_riley_beats_kept"]
PF = LG["per_scene2_flavor"]

def decisions_md():
    return [
        "## User decisions (all settled, Dec 19, 2026, card t79s354)",
        "",
        f"1. **Old-save policy (global):** \"{ANS_OLD}\". Applied: `RILEY_OLD_SAVE_POLICY = \"turnaway\"`, `RILEY_OLD_SAVE_POLICY_PENDING_USER = false`.",
        f"2. **Riley optional finish-by days:** \"{ANS_DL}\". Applied: `RILEY_PRE65_DEADLINE = {{ riley_wings: 7, riley_rooftop: 13, riley_wrigley: 19, riley_vip: 27 }}`, sleep-expiry on for these four only, mandatory 31/32/33 never expire, `RILEY_PRE65_DEADLINE_PENDING_USER = false`.",
        f"3. **Six ADAPTED phone invite beats:** \"{ANS_INV}\". Applied: all 16 invite LOC keys marked user-approved, text unchanged.",
        f"4. **Legacy unnumbered Riley beats:** \"{ANS_LEG}\". Applied: `riley_2_true`, `riley_2_bit`, `riley_2_bail` and `riley_return` stay exactly as in the staged tree, affinity included.",
        "",
        "**Zero user decisions remain pending for Riley pre-65.**",
        "",
    ]

def legacy_md(level="##"):
    rows = []
    for fl in ["witty", "flirt", "sigma", "deflect", "empathetic", "direct", "aggressive"]:
        p = PF[fl]
        rows.append(f"| {fl} | {p['scene2_delta']:g} | `{p['legacy_branch']}` | {p['legacy_best']:+d} / {p['legacy_worst']:+d} | {p['before_scene6_best']:g} / {p['before_scene6_worst']:g} | {'opens' if p['scene6_opens_without_legacy'] else 'skipped'} | {'opens' if p['scene6_opens_best'] else 'skipped'} / {'opens' if p['scene6_opens_worst'] else 'skipped'} |")
    a = LG["arrival_at_65_numbered_plus_legacy"]
    return [
        f"{level} Legacy Riley beats kept: effect on affinity and reachability",
        "",
        f"User, Dec 19, 2026: \"{ANS_LEG}\". The legacy unnumbered beats stay as they are in the staged tree:",
        "",
        "- `riley_2_true` (after \"Talk to me, not the lens\": flirt, sigma, empathetic): \"I'll be there.\" **+8** and opens `riley_return`; \"Make it a video.\" **-6**.",
        "- `riley_2_bit` (after \"Point it at me\": witty, deflect): \"Leave the camera home. I'll come.\" **+6** and opens `riley_return`; \"Post it.\" **-4**.",
        "- `riley_2_bail` (after \"Be careful\": direct, aggressive): \"I was wrong. I'll show.\" **+4** and opens `riley_return`; \"Stay gone.\" **-6**.",
        "- `riley_return` (unnumbered node): \"Sit\" **+12**; \"Film it anyway\" **-6**. If it is still open at a burnout it takes Grok's **-6** (`OPEN_PROMISES`, `logic.ts`).",
        "",
        f"Legacy range per save: **{LG['legacy_range']['worst']:+d} to +{LG['legacy_range']['best']}** (0 if the phone beat is never answered). On the canon scene-2 pick (witty) the positive replies add **+{LG['canon_path_legacy']}**.",
        "",
        "| Scene 2 pick | Scene 2 delta | Legacy branch | Legacy best / worst | Before scene 6 best / worst | Scene 6 without legacy | Scene 6 best / worst legacy |",
        "|---|---:|---|---|---|---|---|",
        *rows,
        "",
        "What this changes:",
        "",
        f"- **Arrival at 65 (numbered scenes + kept legacy):** max **{a['max']:g}** (104.5 + 20), canon **{a['canon_if_positive_legacy_replies']:g}** if the positive legacy replies are taken (47.5 + 18), constrained min **{a['min_constrained']:g}** (-110 - 6). The numbered-only figures (max 104.5, canon 47.5) stay as the canon baseline.",
        "- **Second-date gate at scene 6 (>= 0):** the legacy beats are `dayMin: 2`, so if they are answered before scene 6 they move Riley's number first. Positive legacy replies can reopen scene 6 after empathetic (-4), direct (-7) or aggressive (-10) at scene 2. Negative legacy replies can close scene 6 after deflect (0) or sigma (+4). The gate rule itself is unchanged.",
        f"- **Staged tree today:** scene 2 plus the kept legacy beats can already reach **{LG['staged_tree_today_with_legacy']['max']:g}**. The +20 home gate at 65 is not wired today, so nobody is turned away today; once 65 ships in this release, a player who skips the new scenes but takes the positive legacy replies could still pass on legacy points. That follows from the user's choice and is recorded, not changed.",
        "- **Old saves (turn-away stands):** old saves keep their stored Riley affinity, which already includes any legacy points they earned. Nothing is added or removed.",
        "- **Ids:** all four legacy ids stay unnumbered: `grokScene` returns null for them today and must still return null after the new nodes are mapped (exact `<node>` / `<node>_<digits>` patterns, N1).",
        "",
    ]

h = rd("BUG_TRIAGE_HANDOFF_riley_pre65_v1.md", V1)
h = h.replace("# Bug Triage Handoff: WCD Riley pre-65 + scene 65 home gate (v1)", "# Bug Triage Handoff: WCD Riley pre-65 + scene 65 home gate (v2)")
old_status = h[h.index("**Status:"): h.index("\n", h.index("**Status:"))]
h = h.replace(old_status, "**Status: FOR GAME MASTER FINAL VERIFICATION. Not sent to Bug Triage. Nothing in any build or repo was edited.** Written by Story Editor from `riley_pre65_v1` after the user's four answers of Dec 19, 2026. Each section C1-C10 is one explicit code change with its tests in `tests/riley_pre65_bt.test.mjs`, run against the STAGED tree `/workspace/act2_v11a_aff_sim` (BUILD_TAG `rc7-act2-v11a`). **All user decisions are settled. After Bug Triage applies the changes, every test must pass, with no exceptions.**")
assert "legacy `riley_2_*`/`riley_return` padding removal, " in h
h = h.replace("legacy `riley_2_*`/`riley_return` padding removal, ", "")
i = h.index("- **User-pending approvals (release blockers):**")
j = h.index("\n", i)
h = h[:i] + "- **User decisions:** all four settled on Dec 19, 2026 (see below). The legacy Riley beats are **kept**.\n\n" + "\n".join(decisions_md()) + "\n".join(legacy_md()) + h[j+1:]
old_strip = "- Strip legacy unnumbered affinity padding from `riley_2_true`, `riley_2_bit`, `riley_2_bail`, and `riley_return` so Riley's arrival at 65 reflects canonical numbered scenes only."
assert old_strip in h
h = h.replace(old_strip, "- **Keep** the legacy unnumbered Riley beats `riley_2_true`, `riley_2_bit`, `riley_2_bail` and the `riley_return` node exactly as they are in the staged tree, including their affinity effects, flags and text (user, Dec 19, 2026: \"Keep legacy Riley beats\"). Do not strip, renumber or remap them. The new invite beats are added beside them.")
old_null = "- Phone beats (`riley_wings_invite`, `riley_rooftop_invite`, `riley_wrigley_invite`, `riley_vip_invite`, `riley_helipad_invite`, `riley_home_invite`) and look-alikes (`riley_wings_`, `riley_wings_3a`, `riley_wingsinvite`) MUST return `null`."
assert old_null in h
h = h.replace(old_null, old_null + "\n- The kept legacy ids `riley_2_true`, `riley_2_bit`, `riley_2_bail`, `riley_return`, `riley_later` MUST stay `null` (unnumbered).")
i = h.index("## C7."); j = h.index("## C8.")
h = h[:i] + '''## C7. Old-save migration with build marker (`riley_pre65_build`); policy locked to turn-away (R1 + N2)

Where: `act2-v11a.ts`, `logic.ts` (`normalizeSave`), `content.ts` (`freshSave`).
- `freshSave()` writes `flags.riley_pre65_build = true`.
- **Locked (user, Dec 19, 2026: "''' + ANS_OLD + '''"):** `RILEY_OLD_SAVE_POLICY = "turnaway"` and `RILEY_OLD_SAVE_POLICY_PENDING_USER = false`.
- `migrateRileyPre65(save)` runs on saves lacking `riley_pre65_build` (only in `"gated"` mode; `"hold"` writes nothing so held saves still migrate later). It leaves Riley's affinity exactly as stored and sets `riley_pre65_build = true`. A below-+20 old save is turned away at 65 like any other save. A save that already has `riley_pre65_build` is NEVER migrated (prevents the day-number exploit from R1).
- The grandfather branch is not shipped. If a test setter `setRileyOldSavePolicyForTests` exists, it is for tests only; the shipped constant stays `"turnaway"`.

''' + h[j:]
i = h.index("## C9."); j = h.index("## C10.")
h = h[:i] + '''## C9. Deadline days and expire-on-sleep (R3 + R4), locked by the user

Where: `act2-v11a.ts`, `logic.ts` (`sleep`, `burnout`).
- **Locked (user, Dec 19, 2026: "''' + ANS_DL + '''"):** `RILEY_PRE65_DEADLINE = { riley_wings: 7, riley_rooftop: 13, riley_wrigley: 19, riley_vip: 27 }` and `RILEY_PRE65_DEADLINE_PENDING_USER = false`.
- Mandatory scenes 31/32/33 are omitted and NEVER expire by deadline.
- An accepted optional invite that is still open after its finish-by day resolves as missed on `sleep` (sleep-expiry), with 0 affinity (promised, not date) and the chain moving on. The kept legacy `riley_return` promise is not one of these nodes; its existing burnout behaviour is unchanged.
- **New behavior note (R4):** `expireRileyOpenNodes` on `sleep` is new behavior scoped to Riley's optional pre-65 nodes (6, 11, 16, 23) only; other women's open dates MUST remain untouched by `sleep`.

''' + h[j:]
h = h.replace("## C3. Wire the 8 new live nodes and 6 phone beats", "## C3. Wire the 8 new live nodes and 6 phone beats (invite text user-approved Dec 19, 2026); keep the legacy Riley beats")
wr("BUG_TRIAGE_HANDOFF_riley_pre65_v2.md", h)

r = rd("README_riley_pre65_v1.md", V1)
r = r.replace("# WCD Riley pre-65 package v1", "# WCD Riley pre-65 package v2")
r = r.replace("**FOR GAME MASTER REVIEW. Not sent to Bug Triage.**", "**FOR GAME MASTER FINAL VERIFICATION. Not sent to Bug Triage.** All user decisions settled (Dec 19, 2026).")
r = r.replace("No original, earlier package, or build was edited.", "No original, earlier package (including `riley_pre65_v1`), or build was edited.")
i = r.index("## Pending on the User (Release Blockers)"); j = r.index("## Files")
r = r[:i] + "- **Legacy beats kept (user, Dec 19, 2026):** with the legacy `riley_2_*` / `riley_return` beats kept, live arrival at 65 can add -6 to +20 on top of the numbered scenes (max 124.5; canon 65.5 with positive legacy replies). See the ledger.\n\n" + "\n".join(decisions_md()) + "\n".join(legacy_md()) + r[j:]
for a, b in [("_v1.md", "_v2.md"), (".v1.json", ".v2.json"), ("_v1.py", "_v2.py"), ("pending-approval LOC keys", "user-approved invite LOC keys")]:
    r = r.replace(a, b)
r = r.replace("- `build_riley_pre65_v2.py`", "- `apply_user_decisions_v2.py`, `write_v2_docs.py` (v2 updaters); `build_riley_pre65_v1.py` (v1 generator, kept as copied, do not rerun)")
r = r.replace("`SHA256SUMS`.", "`CHANGES_riley_pre65_v2.md`, `SHA256SUMS`.", 1)
wr("README_riley_pre65_v2.md", r)

s = rd("WCD_Riley_pre65_script.v1.md", V1)
s = s.replace("(v1)", "(v2)", 1)
s = s.replace("## Pending User Approval: ADAPTED Phone Invite Lines (6 beats)", "## ADAPTED Phone Invite Lines (6 beats): USER-APPROVED Dec 19, 2026")
old = "These invite/notice lines are newly drafted to wire the live phone beats and are **NOT** verbatim in canon prose. Do not publish live until the user approves or edits them:"
assert old in s
s = s.replace(old, f"These invite/notice lines are newly drafted (ADAPTED, not verbatim in canon prose). The user approved them on Dec 19, 2026: \"{ANS_INV}\". Text is unchanged from v1.")
s = s.replace("Proposed Text (PENDING USER APPROVAL)", "Text (USER-APPROVED)")
s = s.replace("wcd_riley_pre65_script.v1.json", "wcd_riley_pre65_script.v2.json")
s += "\n## Legacy Riley beats\n\n" + f"User, Dec 19, 2026: \"{ANS_LEG}\". `riley_2_true`, `riley_2_bit`, `riley_2_bail` and `riley_return` stay as in the staged tree.\n"
wr("WCD_Riley_pre65_script.v2.md", s)

l = rd("RILEY_AFFINITY_LEDGER_v1.md", V1).replace("(v1)", "(v2)", 1)
l += "\n" + "\n".join(legacy_md())
wr("RILEY_AFFINITY_LEDGER_v2.md", l)

n = rd("LIVE_NODE_PACKAGE_riley_pre65_v1.md", V1).replace("(v1)", "(v2)", 1)
n = n.replace("Deadline Proposal (Pending User)", "Finish-by Day (user, Dec 19, 2026)")
n += "\n## Legacy Riley beats (kept)\n\n" + f"User, Dec 19, 2026: \"{ANS_LEG}\". `riley_2_true`, `riley_2_bit`, `riley_2_bail` and `riley_return` are unchanged and stay unnumbered (`grokScene` null).\n\n## Phone invite text\n\n" + f"All six invite beats user-approved Dec 19, 2026: \"{ANS_INV}\".\n"
wr("LIVE_NODE_PACKAGE_riley_pre65_v2.md", n)

for p in ["build_output.v2.json", "wcd_riley_pre65_route.v2.json"]:
    o = json.load(open(os.path.join(HERE, p), encoding="utf-8"))
    o["package"] = "riley_pre65_v2"
    if p.startswith("build_output"):
        o["loc_keys_pending_user_approval"] = 0
        o["loc_keys_user_approved_invites"] = 16
        o["loc_keys_canon"] = 233
        o["user_decisions_pending"] = 0
        o["legacy_riley_beats"] = "kept"
    wr(p, json.dumps(o, indent=2, ensure_ascii=False) + "\n")
print("docs written")
