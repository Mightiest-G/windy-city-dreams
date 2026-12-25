#!/usr/bin/env python3
"""Riley pre-65 v3: apply the user's reversal "Yeah get rid of the legacy beats" (Dec 19, 2026, 2:39 PM CT),
Game Master's ledger fix #2 and three cleanups. Writes only inside riley_pre65_v3."""
import json, os
from datetime import datetime

HERE = os.path.dirname(os.path.abspath(__file__))
assert os.path.basename(HERE) == "riley_pre65_v3"
REV = "Yeah get rid of the legacy beats"
REV_WHEN = "Dec 19, 2026, 2:39 PM CT"
B = chr(96)

def rd(p): return open(os.path.join(HERE, p), encoding="utf-8").read()
def wr(p, s): open(os.path.join(HERE, p), "w", encoding="utf-8").write(s)
def rep(s, old, new):
    assert old in s, "missing: " + old[:90]
    return s.replace(old, new, 1)
def bq(x): return B + x + B

LEGACY_SECTION_START = "## Legacy Riley beats kept: effect on affinity and reachability"

def strip_legacy_section(s):
    i = s.index(LEGACY_SECTION_START)
    k = s.find("\n## ", i + 5)
    j = len(s) if k < 0 else k + 1
    new = "\n".join([
        "## Legacy Riley beats removed",
        "",
        f"Earlier on Dec 19, 2026 the user answered \"Keep legacy Riley beats\" (v2 recorded that). At {REV_WHEN} the user reversed it: \"{REV}\". v3 follows the later answer: the legacy unnumbered Riley beats {bq('riley_2_true')}, {bq('riley_2_bit')}, {bq('riley_2_bail')} and the {bq('riley_return')} node are **removed** (handoff C3).",
        "",
        "- **Arrival at scene 65 is the clean canonical figure again:** max **104.5**, canon **47.5**, constrained min **-110**. There is no legacy bonus and no legacy way past the scene-6 second-date gate or the scene-65 home gate.",
        f"- **Staged tree today:** only scene 2 ({bq('riley_date')}) is a numbered Riley scene, so Riley's numbered arrival is max 11.5. The legacy beats still exist in the staged tree today and still add points there; they go when this release ships. The +20 home gate at 65 is not wired today.",
        f"- **Second-date gate at scene 6 (>= 0):** decided only by the scene-2 pick: {bq('witty')} (+11.5), {bq('flirt')} (+7), {bq('sigma')} (+4), {bq('deflect')} (0) pass; {bq('empathetic')} (-4), {bq('direct')} (-7), {bq('aggressive')} (-10) fail and scene 6 is skipped.",
        f"- **Old saves (turn-away stands):** an old save keeps its stored Riley affinity, including any legacy points it already earned before this release. Nothing is subtracted. A save that still has {bq('riley_return')} open loses that pending legacy visit, because the node is removed; it gets no affinity change from that.",
        f"- {bq('riley_later')} (the short line shown after {bq('riley_return')}) is not one of the four beats and is left in {bq('content.ts')}; it gives no affinity. It only shows on saves that already finished {bq('riley_return')}.",
        "",
    ])
    tail = s[j:]
    return s[:i] + new + ("\n" + tail if tail else "")

DEC4_OLD_PREFIX = "4. **Legacy unnumbered Riley beats:** \"Keep legacy Riley beats\"."
def fix_decision4(s):
    i = s.index(DEC4_OLD_PREFIX)
    j = s.index("\n", i)
    return s[:i] + f"4. **Legacy unnumbered Riley beats:** first \"Keep legacy Riley beats\" (Dec 19, 2026, card t79s354), then reversed at {REV_WHEN}: \"{REV}\". Applied in v3: {bq('riley_2_true')}, {bq('riley_2_bit')}, {bq('riley_2_bail')} and {bq('riley_return')} are removed." + s[j:]

h = rd("BUG_TRIAGE_HANDOFF_riley_pre65_v3.md")
h = h.replace("(v2)", "(v3)", 1)
h = rep(h, f"Written by Story Editor from {bq('riley_pre65_v1')} after the user's four answers of Dec 19, 2026.",
        f"Written by Story Editor from {bq('riley_pre65_v2')} after the user's four answers of Dec 19, 2026 and the user's reversal on the legacy beats at {REV_WHEN}.")
h = rep(h, "Never flip the mode alone (on numbered scenes alone Riley arrives at max 11.5 in the staged tree today; with the kept legacy beats a few players could reach +20, but most would be turned away).",
        "Never flip the mode alone (Riley arrives at max 11.5 on numbered scenes in the staged tree today, and every player would be turned away).")
h = rep(h, f"C1-C10, and the {bq('ACT2_RILEY_HOME_MODE')} flip", f"C1-C10, the removal of the four legacy Riley beats (C3), and the {bq('ACT2_RILEY_HOME_MODE')} flip")
h = rep(h, "The legacy Riley beats are **kept**.", f"The legacy Riley beats are **removed** (user reversal, {REV_WHEN}: \"{REV}\").")
h = fix_decision4(h)
h = strip_legacy_section(h)
h = rep(h, f"- The kept legacy ids {bq('riley_2_true')}, {bq('riley_2_bit')}, {bq('riley_2_bail')}, {bq('riley_return')}, {bq('riley_later')} MUST stay {bq('null')} (unnumbered).",
        f"- {bq('riley_later')} stays {bq('null')} (unnumbered). The removed legacy ids {bq('riley_2_true')}, {bq('riley_2_bit')}, {bq('riley_2_bail')}, {bq('riley_return')} must also stay {bq('null')}.")
h = rep(h, "keep the legacy Riley beats", "remove the legacy Riley beats")
old_keep = [l for l in h.split("\n") if l.startswith("- **Keep** the legacy unnumbered Riley beats")]
assert len(old_keep) == 1
h = h.replace(old_keep[0], "\n".join([
    f"- **Remove** the legacy unnumbered Riley beats (user reversal, {REV_WHEN}: \"{REV}\"; this replaces the earlier \"Keep legacy Riley beats\" answer that v2 followed):",
    f"  - {bq('content.ts')} {bq('THREADS')} (Riley thread): delete the phone beats {bq('riley_2_true')}, {bq('riley_2_bit')} and {bq('riley_2_bail')} entirely, with their affinity effects (+8/-6, +6/-4, +4/-6).",
    f"  - {bq('content.ts')} {bq('LINES')}: delete the {bq('riley_return')} node (+12/-6). Keep {bq('riley_later')} (no affinity).",
    f"  - {bq('content.ts')} {bq('activeStory')}: delete {bq('if (f.riley_return && !f.riley_return_done) return \"riley_return\";')} so Riley falls through to {bq('riley_date')} or nothing.",
    f"  - {bq('logic.ts')}: delete the {bq('riley_return')} objective branch (~L563) and its {bq('OPEN_PROMISES')} entry (~L612), so a pending legacy return no longer takes Grok's -6 on burnout.",
    f"  - Leave the scene-2 flags {bq('riley_honest')}, {bq('riley_bit')}, {bq('riley_bailed')} as they are (set by {bq('riley_date')}); with the beats gone they no longer open anything.",
    "  - Stored affinity is never changed by the removal.",
]))
wr("BUG_TRIAGE_HANDOFF_riley_pre65_v3.md", h)

r = rd("README_riley_pre65_v3.md")
r = r.replace("# WCD Riley pre-65 package v2", "# WCD Riley pre-65 package v3", 1)
r = rep(r, f"(including {bq('riley_pre65_v1')})", f"(including {bq('riley_pre65_v1')} and {bq('riley_pre65_v2')})")
r = rep(r, " The kept legacy beats can add up to +20 on top (see below).", " With the legacy beats removed, nothing is added on top.")
old = [l for l in r.split("\n") if l.startswith("- **Legacy beats kept (user, Dec 19, 2026):**")]
assert len(old) == 1
r = r.replace(old[0], f"- **Legacy beats removed (user reversal, {REV_WHEN}: \"{REV}\"):** arrival at 65 is the clean canonical figure: max 104.5, canon 47.5, min -110. See the ledger.")
r = fix_decision4(r)
r = strip_legacy_section(r)
r = r.replace("_v2.md", "_v3.md").replace(".v2.json", ".v3.json")
r = rep(r, f"{bq('apply_user_decisions_v2.py')}, {bq('write_v2_docs.py')} (v2 updaters); {bq('build_riley_pre65_v1.py')} (v1 generator, kept as copied, do not rerun)",
        f"{bq('build_riley_pre65_v3.py')} (v3 updater); {bq('apply_user_decisions_v2.py')}, {bq('write_v2_docs.py')} (v2 updaters, kept as copied, do not rerun); {bq('build_riley_pre65_v1.py')} (v1 generator, kept as copied, do not rerun)")
wr("README_riley_pre65_v3.md", r)

l = rd("RILEY_AFFINITY_LEDGER_v3.md")
l = l.replace("(v2)", "(v3)", 1)
l = rep(l, "| **Minimum (constrained)** | **-110** | Direct (0) at 2 then", "| **Minimum (constrained)** | **-110** | Deflect (0) at 2 then")
l = rep(l, f"- Passing picks at scene 2 ({bq('riley_date')}): {bq('witty')} (+11.5 canon), {bq('sigma')} (+7), {bq('flirt')} (+4), {bq('direct')} (0).",
        f"- Passing picks at scene 2 ({bq('riley_date')}): {bq('witty')} (+11.5 canon), {bq('flirt')} (+7), {bq('sigma')} (+4), {bq('deflect')} (0).")
l = rep(l, f"- Failing picks at scene 2: {bq('deflect')} (-4), {bq('empathetic')} (-7), {bq('aggressive')} (-10) ->",
        f"- Failing picks at scene 2: {bq('empathetic')} (-4), {bq('direct')} (-7), {bq('aggressive')} (-10) ->")
l = rep(l, "remaining scenes 11-34 can still reach **+83.0** at max (or **+28.0** at +4 everywhere with Stay)",
        "the best arrival at 65 is **+73.0** (remaining scenes 11-34 give up to +83.0; or **+28.0** at +4 everywhere with Stay)")
l = strip_legacy_section(l)
l += f"\nScene 2 scores follow {bq('WCD_Dialogue_Spec.md')} row 2 and the v2 scored assignment: Flirt +7, Sigma +4, Deflect 0, Empathetic -4, Direct -7, Aggressive -10, Witty +10 (+1.5 canon bonus = 11.5).\n"
wr("RILEY_AFFINITY_LEDGER_v3.md", l)

s = rd("WCD_Riley_pre65_script.v3.md")
s = s.replace("(v2)", "(v3)", 1).replace("wcd_riley_pre65_script.v2.json", "wcd_riley_pre65_script.v3.json")
i = s.index("## Legacy Riley beats")
s = s[:i] + f"## Legacy Riley beats\n\nReversed by the user at {REV_WHEN}: \"{REV}\". {bq('riley_2_true')}, {bq('riley_2_bit')}, {bq('riley_2_bail')} and {bq('riley_return')} are removed in v3.\n"
wr("WCD_Riley_pre65_script.v3.md", s)

n = rd("LIVE_NODE_PACKAGE_riley_pre65_v3.md")
n = n.replace("(v2)", "(v3)", 1)
n = rep(n, f"| 34 | {bq('riley_car')} | {bq('/^riley_car(_\\d+)?$/')} | {bq('chained')} | {bq('riley_car_done')} | {bq('riley_car_missed')} | never (mandatory / chained) |",
        f"| 34 | {bq('riley_car')} | {bq('/^riley_car(_\\d+)?$/')} | {bq('chained')} | {bq('riley_car_done')} | {bq('riley_car_missed')} | none (optional, chained after mandatory 33; skipped if Alex Left at 33; no finish-by day) |")
i = n.index("## Legacy Riley beats (kept)")
j = n.index("## Phone invite text")
n = n[:i] + f"## Legacy Riley beats (removed)\n\nUser reversal, {REV_WHEN}: \"{REV}\". {bq('riley_2_true')}, {bq('riley_2_bit')}, {bq('riley_2_bail')} and {bq('riley_return')} are removed from {bq('content.ts')}, and {bq('activeStory')} no longer returns {bq('riley_return')} (handoff C3).\n\n" + n[j:]
wr("LIVE_NODE_PACKAGE_riley_pre65_v3.md", n)

def rj(p): return json.load(open(os.path.join(HERE, p), encoding="utf-8"))
def wj(p, o):
    with open(os.path.join(HERE, p), "w", encoding="utf-8") as f:
        json.dump(o, f, indent=2, ensure_ascii=False); f.write("\n")

led = rj("riley_affinity_ledger.v3.json")
led["version"] = "v3"
old_lg = led.pop("legacy_riley_beats_kept")
led["legacy_riley_beats_removed"] = {
    "decision": f'User reversal, {REV_WHEN}: "{REV}" (replaces the earlier "Keep legacy Riley beats")',
    "removed": ["riley_2_true", "riley_2_bit", "riley_2_bail", "riley_return"],
    "removed_sources_in_staged_tree_today": old_lg["sources"],
    "arrival_at_65_after_removal": {"max": 104.5, "canon": 47.5, "min_constrained": -110.0},
    "old_saves": "stored Riley affinity kept as is (turn-away stands), including legacy points already earned",
}
wj("riley_affinity_ledger.v3.json", led)

sc = rj("wcd_riley_pre65_script.v3.json")
sc["package"] = "riley_pre65_v3"
sc["status"] = "FOR GAME MASTER REVIEW. All user decisions settled; legacy beats removed per the user's reversal of Dec 19, 2026, 2:39 PM CT. Not sent to Bug Triage."
for d in sc["user_decisions"]:
    if d["id"] == "U4":
        d["earlier_answer"] = d["answer"]
        d["answer"] = REV
        d["reversed_at"] = REV_WHEN
        d["applied"] = "riley_2_true, riley_2_bit, riley_2_bail and riley_return are removed (content.ts THREADS/LINES/activeStory, logic.ts objective and OPEN_PROMISES)."
sc["legacy_riley_beats"] = {"decision": REV, "decided_at": REV_WHEN, "removed": ["riley_2_true", "riley_2_bit", "riley_2_bail", "riley_return"], "kept_unchanged": []}
wj("wcd_riley_pre65_script.v3.json", sc)

loc = rj("loc/en.riley_pre65.v3.json")
loc["_meta"]["package"] = "riley_pre65_v3"
assert loc["_meta"]["pending_user_approval_keys"] == []
wj("loc/en.riley_pre65.v3.json", loc)

rt = rj("wcd_riley_pre65_route.v3.json")
rt["package"] = "riley_pre65_v3"
wj("wcd_riley_pre65_route.v3.json", rt)

bo = rj("build_output.v3.json")
bo["package"] = "riley_pre65_v3"
bo["generated_at_local"] = datetime.now().strftime("%Y-%m-%d %H:%M CT")
bo["legacy_riley_beats"] = "removed"
wj("build_output.v3.json", bo)

t = rd("tests/riley_pre65_bt.test.mjs")
t = t.replace("(package v2; user decisions of Dec 19, 2026 applied)", f"(package v3; user decisions of Dec 19, 2026 applied, legacy beats removed per the user's reversal \"{REV}\")")
t = t.replace("BUG_TRIAGE_HANDOFF_riley_pre65_v2.md", "BUG_TRIAGE_HANDOFF_riley_pre65_v3.md")
t = rep(t, "// ---- C7 (R1 + N2): old-save marker, exploit protection, and pending-user release gate ---------------------",
        "// ---- C7 (R1 + N2): old-save marker, exploit protection, and locked turn-away policy ---------------------")
i = t.index("const rileyAff = (effects)")
j = t.index("// ---- C4 & C5")
t = t[:i] + r'''const rileyThread = () => THREADS.find((th) => th.id === "riley");

test("C3 (user reversal Dec 19 2:39 PM: get rid of the legacy beats): riley_2_true, riley_2_bit, riley_2_bail are removed from THREADS [RED-NOW]", () => {
  const ids = THREADS.flatMap((th) => th.beats).map((b) => b.id);
  for (const id of ["riley_2_true", "riley_2_bit", "riley_2_bail"]) assert.ok(!ids.includes(id), id + " must be removed");
  assert.ok(rileyThread(), "Riley thread missing");
  assert.ok(ids.includes("riley_1"), "riley_1 must stay");
});

test("C3 (user reversal Dec 19 2:39 PM): riley_return node is removed from LINES [RED-NOW]", () => {
  assert.equal(LINES.riley_return, undefined, "riley_return must be removed");
});

test("C3 (user reversal Dec 19 2:39 PM): activeStory never returns riley_return, even on a save with riley_return open [RED-NOW]", () => {
  assert.equal(typeof C.activeStory, "function");
  const s = mk({ day: 3, flags: { riley_date_done: true, riley_honest: true, riley_return: true }, affinity: aff(11.5) });
  assert.notEqual(C.activeStory("riley", s), "riley_return");
  assert.equal(C.talkNode("riley", s) === "riley_return", false);
});

test("C3 (user reversal Dec 19 2:39 PM): burnout does not charge a pending legacy riley_return [RED-NOW]", () => {
  const s = mk({ day: 3, flags: { riley_date_done: true, riley_return: true }, affinity: aff(11.5) });
  const next = burnout(s);
  assert.equal(next.affinity.riley, 11.5);
});

test("C3: legacy Riley ids and riley_later stay unnumbered (grokScene null) [GREEN-NOW]", () => {
  for (const id of ["riley_2_true", "riley_2_bit", "riley_2_bail", "riley_return", "riley_later", "riley_return_1"]) {
    assert.equal(S.grokScene(id), null, id + " must stay unnumbered");
  }
  assert.equal(S.grokScene("riley_date"), 2);
});

''' + t[j:]
t = rep(t, "// ---- C3: 8 new live nodes, phone beats, and legacy Riley beats KEPT (user, Dec 19, 2026) ---------------------------------------",
        "// ---- C3: 8 new live nodes, phone beats, and legacy Riley beats REMOVED (user reversal, Dec 19, 2026, 2:39 PM CT) -------")
wr("tests/riley_pre65_bt.test.mjs", t)
print("v3 content written", bo["generated_at_local"])
