#!/usr/bin/env python3
"""Apply the user's Dec 19, 2026 answers to the copied Riley pre-65 package, producing v2.

Reads v1 only to compare (read-only). Writes only inside riley_pre65_v2.
"""
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
V1 = os.path.join(os.path.dirname(HERE), "riley_pre65_v1")
assert os.path.basename(HERE) == "riley_pre65_v2"

ANS = {
    "old_save": "Let the turn-away stand on old saves globally across Anya, Riley, and future women",
    "deadlines": "Use the estimated finish-by days for Riley's optional scenes: scene 6 by day 7, 11 by 13, 16 by 19, 23 by 27, with sleep-expiry",
    "invites": "Approve all six invite beats as written",
    "legacy": "Keep legacy Riley beats",
}
APPROVED = 'USER-APPROVED (Dec 19, 2026): "Approve all six invite beats as written"'

def rd(p): return open(os.path.join(HERE, p), encoding="utf-8").read()
def wr(p, s): open(os.path.join(HERE, p), "w", encoding="utf-8").write(s)
def rj(p): return json.load(open(os.path.join(HERE, p), encoding="utf-8"))
def wj(p, o): wr(p, json.dumps(o, indent=2, ensure_ascii=False) + "\n")

DECISIONS = [
    {"id": "U1", "topic": "Old-save policy (global)", "answer": ANS["old_save"],
     "applied": 'RILEY_OLD_SAVE_POLICY = "turnaway"; RILEY_OLD_SAVE_POLICY_PENDING_USER = false. Old saves (no riley_pre65_build marker) keep their stored Riley affinity; nothing is grandfathered.'},
    {"id": "U2", "topic": "Riley optional finish-by days + sleep-expiry", "answer": ANS["deadlines"],
     "applied": "RILEY_PRE65_DEADLINE = { riley_wings: 7, riley_rooftop: 13, riley_wrigley: 19, riley_vip: 27 }; expire-on-sleep on for those four optional nodes only; mandatory 31/32/33 never expire; RILEY_PRE65_DEADLINE_PENDING_USER = false."},
    {"id": "U3", "topic": "Six ADAPTED phone invite beats", "answer": ANS["invites"],
     "applied": "All 16 invite LOC keys marked user-approved; text unchanged from v1."},
    {"id": "U4", "topic": "Legacy unnumbered Riley beats", "answer": ANS["legacy"],
     "applied": "riley_2_true, riley_2_bit, riley_2_bail and riley_return stay exactly as in the staged tree, affinity included. v1's strip instruction is withdrawn."},
]

# ---------- JSON: loc ----------
loc = rj("loc/en.riley_pre65.v2.json")
approved_keys = list(loc["_meta"]["pending_user_approval_keys"])
assert len(approved_keys) == 16
v1loc = json.load(open(os.path.join(V1, "loc/en.riley_pre65.v1.json"), encoding="utf-8"))
for k in approved_keys:
    assert loc[k] == v1loc[k]
loc["_meta"] = {
    "package": "riley_pre65_v2",
    "game": "Windy City Dreams",
    "canon_loc_count": loc["_meta"]["canon_loc_count"],
    "adapted_invite_loc_count": 16,
    "user_approved_invite_keys": approved_keys,
    "pending_user_approval_keys": [],
    "pending_user_approval_count": 0,
    "approval": {"date": "2026-12-19", "answer_verbatim": ANS["invites"], "status": APPROVED},
    "note": "Canon scene lines are verbatim from v4.2b and later_gates v4.3.3. The 16 newly drafted invite keys (6 beats) were approved by the user on Dec 19, 2026, as written. No key is pending.",
}
wj("loc/en.riley_pre65.v2.json", loc)

# ---------- JSON: script ----------
sc = rj("wcd_riley_pre65_script.v2.json")
sc["package"] = "riley_pre65_v2"
sc["status"] = "FOR GAME MASTER FINAL VERIFICATION. All user decisions settled Dec 19, 2026. Not sent to Bug Triage."
inv = sc.pop("pending_user_approval_invites")
for i in inv:
    i["status"] = APPROVED
sc["user_approved_invites"] = inv
sc["home_gate_65"]["invite_user_approved"] = sc["home_gate_65"].pop("invite_pending_user_approval")
sc["home_gate_65"]["invite_user_approved"]["status"] = APPROVED + " (ADAPTED, not verbatim in canon prose)"
sc["user_decisions"] = DECISIONS
sc["legacy_riley_beats"] = {
    "decision": ANS["legacy"],
    "kept_unchanged": ["riley_2_true", "riley_2_bit", "riley_2_bail", "riley_return"],
    "grokScene": "all four return null (unnumbered), before and after the new nodes ship",
}
wj("wcd_riley_pre65_script.v2.json", sc)

# ---------- JSON: ledger ----------
led = rj("riley_affinity_ledger.v2.json")
led["version"] = "v2"
# Legacy contributions, read from staged content.ts
C = open("/workspace/act2_v11a_aff_sim/src/game/content.ts", encoding="utf-8").read()
def block(start_pat):
    i = C.index(start_pat)
    # crude: take until next beat/node at same depth is hard; take 2500 chars
    return C[i:i + 2500]
legacy = {}
for bid in ["riley_2_true", "riley_2_bit", "riley_2_bail"]:
    b = block(f'id: "{bid}",')
    nxt = [b.index(f'id: "{o}",') for o in ["riley_2_true", "riley_2_bit", "riley_2_bail"] if f'id: "{o}",' in b and o != bid]
    lily = b.find('id: "lily",')
    if lily > 0: nxt.append(lily)
    b = b[: min(nxt)]
    need = re.search(r'needFlag: "(\w+)"', b).group(1)
    deltas = {}
    for m in re.finditer(r'id: "(\w+)",\s*label: "([^"]*)",[\s\S]*?effects: \[([\s\S]*?)\],', b):
        a = re.search(r'op: "affinity", id: "riley", n: (-?\d+)', m.group(3))
        deltas[m.group(1)] = {"label": m.group(2), "riley": int(a.group(1)) if a else 0,
                              "opens_riley_return": 'id: "riley_return" }' in m.group(3)}
    legacy[bid] = {"needFlag": need, "choices": deltas}
rb = C[C.index("  riley_return: {"):]
rb = rb[: rb.index("  riley_later: {")]
ret = {}
for m in re.finditer(r'label: "([^"]+)",\s*effects: \[([\s\S]*?)\],', rb):
    a = re.search(r'op: "affinity", id: "riley", n: (-?\d+)', m.group(2))
    ret[m.group(1)] = int(a.group(1)) if a else 0
legacy["riley_return"] = {"choices": ret, "burnout_if_open": -6, "burnout_note": "OPEN_PROMISES lists riley_return; grokScene(riley_return) is null so a burnout keeps Grok's -6 (logic.ts)."}
print(json.dumps(legacy, indent=1, ensure_ascii=False))

branch_for_flag = {v["needFlag"]: k for k, v in legacy.items() if k.startswith("riley_2_")}
flag_for_outcome = {"Point it at me": "riley_bit", "Talk to me, not the lens": "riley_honest", "Be careful": "riley_bailed"}
flavor_outcome = {"witty": "Point it at me", "deflect": "Point it at me", "direct": "Be careful", "aggressive": "Be careful",
                  "flirt": "Talk to me, not the lens", "sigma": "Talk to me, not the lens", "empathetic": "Talk to me, not the lens"}
s2 = next(s for s in led["scenes"] if s["scene"] == 2)["wheel_scores"]
per_flavor = {}
for fl, out in flavor_outcome.items():
    br = branch_for_flag[flag_for_outcome[out]]
    ch = legacy[br]["choices"]
    pos = max((c["riley"] for c in ch.values() if c["opens_riley_return"]), default=0)
    neg = min(c["riley"] for c in ch.values())
    best = pos + max(ret.values())
    worst = min(neg, pos + min(ret.values()), pos - 6)
    d2 = s2[fl] + (1.5 if fl == "witty" else 0)
    per_flavor[fl] = {"scene2_delta": d2, "outcome": out, "legacy_branch": br,
                      "legacy_best": best, "legacy_worst": worst,
                      "before_scene6_best": round(d2 + best, 1), "before_scene6_worst": round(d2 + worst, 1),
                      "scene6_opens_best": d2 + best >= 0, "scene6_opens_worst": d2 + worst >= 0,
                      "scene6_opens_without_legacy": d2 >= 0}
canon_legacy = per_flavor["witty"]["legacy_best"]
legacy_best_any = max(v["legacy_best"] for v in per_flavor.values())
legacy_worst_any = min(v["legacy_worst"] for v in per_flavor.values())
A = led["arrival_at_65"]
led["legacy_riley_beats_kept"] = {
    "decision": 'User, Dec 19, 2026: "Keep legacy Riley beats"',
    "sources": legacy,
    "per_scene2_flavor": per_flavor,
    "legacy_range": {"best": legacy_best_any, "worst": legacy_worst_any},
    "canon_path_legacy": canon_legacy,
    "arrival_at_65_numbered_plus_legacy": {
        "max": round(A["max"] + legacy_best_any, 1),
        "canon_if_positive_legacy_replies": round(A["canon"] + canon_legacy, 1),
        "min_constrained": round(A["min_constrained_by_second_date"] + legacy_worst_any, 1),
    },
    "staged_tree_today_with_legacy": {
        "max": round(A["staged_tree_today_numbered"]["max"] + legacy_best_any, 1),
        "note": "Scene 2 numbered value plus the kept legacy beats. The +20 home gate at 65 is not wired in the staged tree today, so this does not turn anyone away today.",
    },
    "basis_of_ledger_numbers": "Sections 1-3 count numbered canon scenes only (unchanged from v1). With the legacy beats kept, live arrivals add the legacy range above.",
}
wj("riley_affinity_ledger.v2.json", led)
json.dump(led["legacy_riley_beats_kept"], open("/tmp/riley_legacy_summary.json", "w"), indent=1, ensure_ascii=False)
print(json.dumps(led["legacy_riley_beats_kept"]["arrival_at_65_numbered_plus_legacy"]), json.dumps(led["legacy_riley_beats_kept"]["staged_tree_today_with_legacy"]))
