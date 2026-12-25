#!/usr/bin/env python3
"""Build the WCD Riley pre-65 live-node package (v1).

Follows the Game Master-approved Anya pre-52 v3.1 (R1-R6 + N1-N3) structure.
Read-only on all canonical sources and the staged tree (/workspace/act2_v11a_aff_sim).
"""
import hashlib
import json
import os
from datetime import datetime

OUT_DIR = os.path.dirname(os.path.abspath(__file__))
LOC_DIR = os.path.join(OUT_DIR, "loc")
STAGED_DIR = "/workspace/act2_v11a_aff_sim/src/game"
V42B_SCRIPT = "/workspace/research/wcd-scenes/v4.2b/wcd_act1_script.v4_2b.json"
V42B_LOC = "/workspace/research/wcd-scenes/v4.2b/loc/en.act1.v4_2b.json"
ACT2_SCRIPT = "/workspace/research/wcd-scenes/act2_v1_1b/wcd_act2_script.v1_1b.json"
V433_GATES = "/workspace/research/wcd-scenes/v4.3.3/later_gates.v4_3_3.json"
V433_REACH = "/workspace/research/wcd-scenes/v4.3.3/reachability_raw_v4_3_3.json"

RILEY_PRE65_ALL = [2, 6, 11, 16, 23, 31, 32, 33, 34]
RILEY_NEW_SCENES = [6, 11, 16, 23, 31, 32, 33, 34]

NODE_SPEC = [
    {
        "scene": 6,
        "node": "riley_wings",
        "invite_beat": "riley_wings_invite",
        "done_flag": "riley_wings_done",
        "missed_flag": "riley_wings_missed",
        "open_flag": "riley_wings",
        "mandatory": False,
        "attend_flag": "promised",
        "second_date_gate": True,
        "deadline_proposal": 7,
        "location": "Hot-wing challenge location",
        "invite_text_pending": "Wings challenge tonight. Camera's charged, waiver's ready. Don't tell me your stomach tapped out already.",
        "invite_accept_label": "I'll survive the wings",
        "invite_decline_label": "Sit this challenge out",
    },
    {
        "scene": 11,
        "node": "riley_rooftop",
        "invite_beat": "riley_rooftop_invite",
        "done_flag": "riley_rooftop_done",
        "missed_flag": "riley_rooftop_missed",
        "open_flag": "riley_rooftop",
        "mandatory": False,
        "attend_flag": "promised",
        "second_date_gate": False,
        "deadline_proposal": 13,
        "location": "Parking-garage rooftop",
        "invite_text_pending": "Found a parking-garage roof with a clean skyline shot. Meet me up there before security wakes up.",
        "invite_accept_label": "Meet her on the roof",
        "invite_decline_label": "Pass on the heights",
    },
    {
        "scene": 16,
        "node": "riley_wrigley",
        "invite_beat": "riley_wrigley_invite",
        "done_flag": "riley_wrigley_done",
        "missed_flag": "riley_wrigley_missed",
        "open_flag": "riley_wrigley",
        "mandatory": False,
        "attend_flag": "promised",
        "second_date_gate": False,
        "deadline_proposal": 19,
        "location": "Wrigley Field",
        "invite_text_pending": "Wrigley after hours. Gate's unlocked if you know where to look. You in, or are you staying on the couch?",
        "invite_accept_label": "Meet her at Wrigley",
        "invite_decline_label": "Skip the break-in",
    },
    {
        "scene": 23,
        "node": "riley_vip",
        "invite_beat": "riley_vip_invite",
        "done_flag": "riley_vip_done",
        "missed_flag": "riley_vip_missed",
        "open_flag": "riley_vip",
        "mandatory": False,
        "attend_flag": "promised",
        "second_date_gate": False,
        "deadline_proposal": 27,
        "location": "VIP nightclub",
        "invite_text_pending": "Got us past the velvet rope at the VIP club. Dress like you belong and don't blow my cover.",
        "invite_accept_label": "Meet her at the club",
        "invite_decline_label": "Skip the club tonight",
    },
    {
        "scene": 31,
        "node": "riley_helipad",
        "invite_beat": "riley_helipad_invite",
        "done_flag": "riley_helipad_done",
        "missed_flag": None,
        "open_flag": "riley_helipad",
        "mandatory": True,
        "attend_flag": "promised",
        "second_date_gate": False,
        "deadline_proposal": None,
        "location": "Helicopter pad",
        "invite_text_pending": "Don't ask questions, just get to the helipad. Biggest shot of the whole channel.",
        "invite_accept_label": "Head to the helipad",
        "invite_decline_label": None,
    },
    {
        "scene": 32,
        "node": "riley_heli",
        "invite_beat": None,
        "done_flag": "riley_heli_done",
        "missed_flag": None,
        "open_flag": "riley_heli",
        "mandatory": True,
        "attend_flag": None,
        "second_date_gate": False,
        "deadline_proposal": None,
        "location": "Helicopter (chained from riley_helipad)",
        "invite_text_pending": None,
    },
    {
        "scene": 33,
        "node": "riley_landing",
        "invite_beat": None,
        "done_flag": "riley_landing_done",
        "missed_flag": None,
        "open_flag": "riley_landing",
        "mandatory": True,
        "attend_flag": None,
        "second_date_gate": False,
        "deadline_proposal": None,
        "location": "Helicopter landing area (chained from riley_heli)",
        "invite_text_pending": None,
    },
    {
        "scene": 34,
        "node": "riley_car",
        "invite_beat": None,
        "done_flag": "riley_car_done",
        "missed_flag": "riley_car_missed",
        "open_flag": "riley_car",
        "mandatory": False,
        "attend_flag": None,
        "second_date_gate": False,
        "deadline_proposal": None,
        "location": "Car ride with Riley (chained from riley_landing unless Alex Left at 33)",
        "invite_text_pending": None,
    },
]

HOME_INVITE_PENDING = {
    "beat_id": "riley_home_invite",
    "loc_key": "LOC_RILEY_PRE65_HOME_INVITE_01",
    "text": "I've got a rough cut I haven't posted yet. Come by my place if you actually want to see it.",
    "accept_label": "Head over to Riley's place",
    "status": "ADAPTED — PENDING USER APPROVAL (not verbatim in canon prose)",
}

STAGED_HASH_FILES = [
    "content.ts",
    "act2-v11a.ts",
    "logic.ts",
    "scenes.ts",
    "store.ts",
    "endings.data.ts",
    "affinity.ts",
]

RILEY_CANON_BONUS = 1.5


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def collect_loc_keys(obj, found):
    if isinstance(obj, dict):
        for k, v in obj.items():
            if k in ("loc", "key") and isinstance(v, str) and v.startswith("LOC_"):
                found.add(v)
            else:
                collect_loc_keys(v, found)
    elif isinstance(obj, list):
        for item in obj:
            collect_loc_keys(item, found)


def main():
    os.makedirs(LOC_DIR, exist_ok=True)
    a1 = json.load(open(V42B_SCRIPT, encoding="utf-8"))
    a1_loc = json.load(open(V42B_LOC, encoding="utf-8"))
    v433_gates = json.load(open(V433_GATES, encoding="utf-8"))
    v433_reach = json.load(open(V433_REACH, encoding="utf-8"))
    staged_hashes = {f: sha256_file(os.path.join(STAGED_DIR, f)) for f in STAGED_HASH_FILES}

    a1_by_scene = {s["scene"]: s for s in a1["scenes"]}
    rg65 = next(g for g in v433_gates["gates"] if g["id"] == "riley_home_065")

    ledger_scenes = []
    max_total = 0.0
    canon_total = 0.0
    plus4_dismiss = 0.0
    plus4_stay = 0.0
    min_unconstrained = 0.0

    for n in RILEY_PRE65_ALL:
        sc = a1_by_scene[n]
        w = sc["wheel"]
        canon_fl = w["canon_flavor"]
        opts = {o["flavor"]: o["raw"] for o in w["options"]}
        wheel_max = max(v + (RILEY_CANON_BONUS if fl == canon_fl else 0.0) for fl, v in opts.items())
        wheel_canon = opts[canon_fl] + RILEY_CANON_BONUS
        wheel_min = min(opts.values())
        has_popup = sc.get("popup") is not None
        pop_max = 5 if has_popup else 0
        pop_canon = 5 if has_popup else 0
        pop_min = -15 if has_popup else 0

        max_total += wheel_max + pop_max
        canon_total += wheel_canon + pop_canon
        plus4_dismiss += 4
        plus4_stay += 4 + pop_max
        min_unconstrained += wheel_min + pop_min

        ledger_scenes.append({
            "scene": n,
            "heading": sc["heading"],
            "mandatory": sc["mandatory"],
            "attend_flag": sc["attend_flag"],
            "live_in_staged": n == 2,
            "live_node": "riley_date" if n == 2 else next(ns["node"] for ns in NODE_SPEC if ns["scene"] == n),
            "second_date_gate": n == 6,
            "no_show_penalty": False,
            "wheel_scores": opts,
            "canon_flavor": canon_fl,
            "canon_bonus": RILEY_CANON_BONUS,
            "has_popup": has_popup,
            "popup_values": {"stay": 5, "leave": -15, "dismiss": 0} if has_popup else None,
            "max_delta": round(wheel_max + pop_max, 1),
            "canon_delta": round(wheel_canon + pop_canon, 1),
            "min_delta": round(wheel_min + pop_min, 1),
        })

    assert abs(max_total - v433_reach["policies"]["best_ind"]["gates"]["riley"]["home"]) < 1e-6
    assert abs(canon_total - v433_reach["policies"]["canon_ind"]["gates"]["riley"]["home"]) < 1e-6

    after_6_max = sum(s["max_delta"] for s in ledger_scenes if s["scene"] > 6)
    after_6_plus4_stay = 7 * 4 + 10
    after_6_plus4_dismiss = 7 * 4
    s2_opts = ledger_scenes[0]["wheel_scores"]
    recovery = {}
    for fl in ("deflect", "empathetic", "aggressive"):
        v = s2_opts[fl]
        recovery[fl] = {
            "scene2_delta": v,
            "best_arrival_at_65": round(v + after_6_max, 1),
            "plus4_stay_arrival_at_65": round(v + after_6_plus4_stay, 1),
            "plus4_dismiss_arrival_at_65": round(v + after_6_plus4_dismiss, 1),
            "still_reachable": (v + after_6_max) >= 20,
        }

    min_constrained = -110.0
    mand_scenes = [s for s in ledger_scenes if s["mandatory"]]
    mand_max = round(sum(s["max_delta"] for s in mand_scenes), 1)
    mand_canon = round(sum(s["canon_delta"] for s in mand_scenes), 1)
    mand_plus4_stay = 4 * 4 + 10
    mand_plus4_dismiss = 4 * 4

    ledger = {
        "version": "v1",
        "game": "Windy City Dreams",
        "woman": "riley",
        "gate_scene": 65,
        "gate_threshold": 20,
        "scope": {
            "existing_live": [2],
            "new_live_nodes": RILEY_NEW_SCENES,
            "act2_pre65_riley_scenes": [],
        },
        "arrival_at_65": {
            "max": round(max_total, 1),
            "canon": round(canon_total, 1),
            "plus4_all_stay": round(plus4_stay, 1),
            "plus4_all_dismiss": round(plus4_dismiss, 1),
            "mandatory_only_max": mand_max,
            "mandatory_only_canon": mand_canon,
            "mandatory_only_plus4_stay": mand_plus4_stay,
            "mandatory_only_plus4_dismiss": mand_plus4_dismiss,
            "min_constrained_by_second_date": min_constrained,
            "min_unconstrained": round(min_unconstrained, 1),
            "staged_tree_today_numbered": {"min": -10.0, "canon": 11.5, "max": 11.5, "reachable": False, "gap_at_max": 8.5},
        },
        "second_date_gate_6": {
            "threshold": 0,
            "passing_scene2_picks": {fl: round(v + (RILEY_CANON_BONUS if fl == "witty" else 0.0), 1) for fl, v in s2_opts.items() if v >= 0},
            "failing_scene2_picks": {fl: v for fl, v in s2_opts.items() if v < 0},
            "recovery_after_fail": recovery,
        },
        "scenes": ledger_scenes,
        "gifts_note": "Gift +5 once per woman per act ($25; GDD L407 proposal) is excluded from all baseline figures above.",
    }

    with open(os.path.join(OUT_DIR, "riley_affinity_ledger.v1.json"), "w", encoding="utf-8") as f:
        json.dump(ledger, f, indent=2, ensure_ascii=False)
        f.write("\n")

    script_scenes = []
    loc_keys_used = set()
    for ns in NODE_SPEC:
        n = ns["scene"]
        sc = a1_by_scene[n]
        collect_loc_keys(sc, loc_keys_used)
        script_scenes.append({
            "scene": n,
            "node_id": ns["node"],
            "invite_beat": ns["invite_beat"],
            "done_flag": ns["done_flag"],
            "missed_flag": ns["missed_flag"],
            "open_flag": ns["open_flag"],
            "effects_on_finish": [
                {"op": "flag", "id": ns["done_flag"], "on": True},
                {"op": "flag", "id": ns["open_flag"], "on": False},
            ],
            "source_v42b": sc,
        })

    loc_out = {}
    for k in sorted(loc_keys_used):
        if k in a1_loc:
            loc_out[k] = a1_loc[k]

    for ln in rg65["fail"]["lines"]:
        loc_out[ln["key"]] = ln["text"]

    pending_loc_keys = []
    for ns in NODE_SPEC:
        if ns["invite_beat"]:
            k_msg = f"LOC_RILEY_PRE65_{ns['node'].upper()}_INVITE_MSG"
            k_acc = f"LOC_RILEY_PRE65_{ns['node'].upper()}_INVITE_ACCEPT"
            loc_out[k_msg] = ns["invite_text_pending"]
            loc_out[k_acc] = ns["invite_accept_label"]
            pending_loc_keys.extend([k_msg, k_acc])
            if ns["invite_decline_label"]:
                k_dec = f"LOC_RILEY_PRE65_{ns['node'].upper()}_INVITE_DECLINE"
                loc_out[k_dec] = ns["invite_decline_label"]
                pending_loc_keys.append(k_dec)

    loc_out[HOME_INVITE_PENDING["loc_key"]] = HOME_INVITE_PENDING["text"]
    loc_out["LOC_RILEY_PRE65_HOME_INVITE_ACCEPT"] = HOME_INVITE_PENDING["accept_label"]
    pending_loc_keys.extend([HOME_INVITE_PENDING["loc_key"], "LOC_RILEY_PRE65_HOME_INVITE_ACCEPT"])

    loc_payload = {
        "_meta": {
            "package": "riley_pre65_v1",
            "game": "Windy City Dreams",
            "canon_loc_count": len(loc_out) - len(pending_loc_keys),
            "pending_user_approval_count": len(pending_loc_keys),
            "pending_user_approval_keys": pending_loc_keys,
            "note": "All canon scene lines are verbatim from v4.2b and later_gates v4.3.3. Only the newly drafted phone-invite keys listed in pending_user_approval_keys require user approval before publishing.",
        },
        **loc_out,
    }
    with open(os.path.join(LOC_DIR, "en.riley_pre65.v1.json"), "w", encoding="utf-8") as f:
        json.dump(loc_payload, f, indent=2, ensure_ascii=False)
        f.write("\n")

    script_payload = {
        "package": "riley_pre65_v1",
        "game": "Windy City Dreams",
        "woman": "riley",
        "status": "FOR GAME MASTER REVIEW (pending user approval on ADAPTED invite lines, old-save policy, and deadline days)",
        "existing_live_scene_2": {"node_id": "riley_date", "scene": 2, "status": "already live in staged tree"},
        "new_scenes": script_scenes,
        "home_gate_65": {
            "scene": 65,
            "node_id": "riley_home",
            "turnaway_node_id": "riley_home_turnaway",
            "threshold": 20,
            "invite_pending_user_approval": HOME_INVITE_PENDING,
            "turnaway_from_v433": rg65["fail"],
        },
        "pending_user_approval_invites": [
            {
                "beat_id": ns["invite_beat"],
                "scene": ns["scene"],
                "text": ns["invite_text_pending"],
                "accept": ns["invite_accept_label"],
                "decline": ns["invite_decline_label"],
                "status": "ADAPTED — PENDING USER APPROVAL",
            }
            for ns in NODE_SPEC
            if ns["invite_beat"]
        ] + [HOME_INVITE_PENDING],
    }
    with open(os.path.join(OUT_DIR, "wcd_riley_pre65_script.v1.json"), "w", encoding="utf-8") as f:
        json.dump(script_payload, f, indent=2, ensure_ascii=False)
        f.write("\n")

    nodes = [
        {"id": "START", "kind": "start", "scene": None},
        {"id": "S002", "kind": "scene", "scene": 2, "node": "riley_date", "mandatory": True},
        {"id": "J006", "kind": "gate", "scene": 6, "gate": "secondDate>=0"},
        {"id": "S006", "kind": "scene", "scene": 6, "node": "riley_wings", "mandatory": False},
        {"id": "J011", "kind": "junction", "scene": 11},
        {"id": "S011", "kind": "scene", "scene": 11, "node": "riley_rooftop", "mandatory": False},
        {"id": "J016", "kind": "junction", "scene": 16},
        {"id": "S016", "kind": "scene", "scene": 16, "node": "riley_wrigley", "mandatory": False},
        {"id": "J023", "kind": "junction", "scene": 23},
        {"id": "S023", "kind": "scene", "scene": 23, "node": "riley_vip", "mandatory": False},
        {"id": "S031", "kind": "scene", "scene": 31, "node": "riley_helipad", "mandatory": True},
        {"id": "S032", "kind": "scene", "scene": 32, "node": "riley_heli", "mandatory": True},
        {"id": "S033", "kind": "scene", "scene": 33, "node": "riley_landing", "mandatory": True},
        {"id": "J034", "kind": "junction", "scene": 34},
        {"id": "S034", "kind": "scene", "scene": 34, "node": "riley_car", "mandatory": False},
        {"id": "J065", "kind": "gate", "scene": 65, "gate": "home>=20"},
        {"id": "S065_PASS", "kind": "end", "scene": 65, "node": "riley_home"},
        {"id": "S065_TURNAWAY", "kind": "end", "scene": 65, "node": "riley_home_turnaway"},
    ]
    edges = [
        {"id": "E_START_2", "from": "START", "to": "S002", "cond": "always", "noshow_delta": 0},
        {"id": "E_2_J6", "from": "S002", "to": "J006", "cond": "riley_date_done", "noshow_delta": 0},
        {"id": "E_J6_GATEFAIL", "from": "J006", "to": "J011", "cond": "riley < 0 (gate skip)", "noshow_delta": 0},
        {"id": "E_J6_ATTEND", "from": "J006", "to": "S006", "cond": "riley >= 0 & attend", "noshow_delta": 0},
        {"id": "E_J6_SKIP", "from": "J006", "to": "J011", "cond": "riley >= 0 & skip/expire (promised, no -15)", "noshow_delta": 0},
        {"id": "E_6_J11", "from": "S006", "to": "J011", "cond": "riley_wings_done", "noshow_delta": 0},
        {"id": "E_J11_ATTEND", "from": "J011", "to": "S011", "cond": "attend", "noshow_delta": 0},
        {"id": "E_J11_SKIP", "from": "J011", "to": "J016", "cond": "skip/expire (promised, no -15)", "noshow_delta": 0},
        {"id": "E_11_J16", "from": "S011", "to": "J016", "cond": "riley_rooftop_done", "noshow_delta": 0},
        {"id": "E_J16_ATTEND", "from": "J016", "to": "S016", "cond": "attend", "noshow_delta": 0},
        {"id": "E_J16_SKIP", "from": "J016", "to": "J023", "cond": "skip/expire (promised, no -15)", "noshow_delta": 0},
        {"id": "E_16_J23", "from": "S016", "to": "J023", "cond": "riley_wrigley_done", "noshow_delta": 0},
        {"id": "E_J23_ATTEND", "from": "J023", "to": "S023", "cond": "attend", "noshow_delta": 0},
        {"id": "E_J23_SKIP", "from": "J023", "to": "S031", "cond": "skip/expire (promised, no -15)", "noshow_delta": 0},
        {"id": "E_23_31", "from": "S023", "to": "S031", "cond": "riley_vip_done", "noshow_delta": 0},
        {"id": "E_31_32", "from": "S031", "to": "S032", "cond": "riley_helipad_done (mandatory chain)", "noshow_delta": 0},
        {"id": "E_32_33", "from": "S032", "to": "S033", "cond": "riley_heli_done (mandatory chain; Check out still finishes)", "noshow_delta": 0},
        {"id": "E_33_J34_STAY", "from": "S033", "to": "J034", "cond": "riley_landing_done & !riley_33_left", "noshow_delta": 0},
        {"id": "E_33_J65_LEFT", "from": "S033", "to": "J065", "cond": "riley_landing_done & riley_33_left (OPT_LEAVE_33_SKIPS_34, weight 0)", "noshow_delta": 0},
        {"id": "E_J34_ATTEND", "from": "J034", "to": "S034", "cond": "attend", "noshow_delta": 0},
        {"id": "E_J34_SKIP", "from": "J034", "to": "J065", "cond": "skip", "noshow_delta": 0},
        {"id": "E_34_J65", "from": "S034", "to": "J065", "cond": "riley_car_done", "noshow_delta": 0},
        {"id": "E_J65_PASS", "from": "J065", "to": "S065_PASS", "cond": "riley >= 20", "noshow_delta": 0},
        {"id": "E_J65_FAIL", "from": "J065", "to": "S065_TURNAWAY", "cond": "riley < 20 (turn-away, 0 affinity, no reopen)", "noshow_delta": 0},
    ]

    adj = {}
    for e in edges:
        adj.setdefault(e["from"], []).append(e)
    node_ids = {nd["id"] for nd in nodes}
    end_ids = {nd["id"] for nd in nodes if nd["kind"] == "end"}

    reachable = set()
    stack = ["START"]
    while stack:
        u = stack.pop()
        if u in reachable:
            continue
        reachable.add(u)
        for e in adj.get(u, []):
            stack.append(e["to"])

    path_count = 0
    end_hits = {eid: 0 for eid in end_ids}
    def dfs(u):
        nonlocal path_count
        if u in end_ids:
            path_count += 1
            end_hits[u] += 1
            return
        for e in adj.get(u, []):
            dfs(e["to"])
    dfs("START")

    route_graph = {"package": "riley_pre65_v1", "nodes": nodes, "edges": edges}
    route_cov = {
        "nodes": len(nodes),
        "edges": len(edges),
        "reachable_nodes": len(reachable),
        "unreachable_nodes": sorted(node_ids - reachable),
        "orphan_targets": sorted({e["to"] for e in edges} - node_ids),
        "start_to_end_paths": path_count,
        "end_hits": end_hits,
        "any_nonzero_noshow_edge": any(e["noshow_delta"] != 0 for e in edges),
    }
    assert not route_cov["unreachable_nodes"]
    assert not route_cov["orphan_targets"]
    assert not route_cov["any_nonzero_noshow_edge"]

    with open(os.path.join(OUT_DIR, "wcd_riley_pre65_route.v1.json"), "w", encoding="utf-8") as f:
        json.dump(route_graph, f, indent=2, ensure_ascii=False)
        f.write("\n")
    with open(os.path.join(OUT_DIR, "route_coverage_v1.json"), "w", encoding="utf-8") as f:
        json.dump(route_cov, f, indent=2, ensure_ascii=False)
        f.write("\n")

    lmd = [
        "# Riley affinity before scene 65: ledger and gate analysis (v1)",
        "",
        "Story Editor. Windy City Dreams only. Raw values, no per-woman multiplier, pop-ups at face value (Stay +5, Leave / Check out -15, dismiss 0), Riley canon-pick bonus **+1.5**, no-show -15 on `date`-flagged scenes only (Riley has **zero** `date`-flagged scenes before 65: scenes 6, 11, 16, 23, 31 are `promised`, and 32, 33, 34 are `null`).",
        "",
        "## 1. The answer",
        "",
        "| | Arrival at scene 65 | How |",
        "|---|---:|---|",
        f"| **Maximum** | **{max_total:g}** | best pick every wheel (+10 x 9 = 90) + Riley canon bonus on the 3 scenes where canon is +10 (scenes 2, 11, 23: +4.5) + Stay at 32 and 33 (+10) |",
        f"| **Canon** | **{canon_total:g}** | matches `v4.3.3/reachability_raw_v4_3_3.json` `canon_ind` (47.5) exactly |",
        f"| **+4 everywhere (Stay / dismiss)** | **{plus4_stay:g} / {plus4_dismiss:g}** | clears +20 easily even with pop-ups dismissed |",
        f"| **Mandatory-only (2, 31, 32, 33)** | **max {mand_max:g}, canon {mand_canon:g}, +4 Stay {mand_plus4_stay:g}** | skipping all 5 optional scenes still allows +20 on positive play (max 51.5, +4 Stay 26), though +4 dismiss lands at 16 (turned away) |",
        f"| **Minimum (constrained)** | **{min_constrained:g}** | Direct (0) at 2 then worst everywhere + Check out/Leave at 32 & 33 (-110); or Aggressive (-10) at 2, scene 6 skipped by second-date gate (0), then worst on 7 scenes (-110) |",
        "| **Staged tree today (`rc7-act2-v11a`)** | **max 11.5, canon 11.5, min -10** | ONLY scene 2 (`riley_date`) is live. **UNREACHABLE for +20 (short by 8.5 even at max/canon).** |",
        "",
        "## 2. Every Riley affinity source before 65",
        "",
        "| Scene | Title | Mandatory / Flag | Live in Staged? | Canon Pick (with +1.5) | Pop-up | Delta (Min / Canon / Max) |",
        "|---:|---|---|---|---|---|---|",
    ]
    for s in ledger_scenes:
        mf = "mandatory" if s["mandatory"] else (s["attend_flag"] or "optional")
        pop_s = "Stay +5 / Check out -15" if s["scene"] == 32 else ("Stay +5 / Leave -15" if s["scene"] == 33 else "none")
        lmd.append(
            f"| {s['scene']} | {s['heading']} | {mf} | {'YES (riley_date)' if s['live_in_staged'] else 'NO (' + s['live_node'] + ')'} | "
            f"{s['canon_flavor']} ({s['wheel_scores'][s['canon_flavor']]:+d} + 1.5) | {pop_s} | "
            f"{s['min_delta']:g} / {s['canon_delta']:g} / {s['max_delta']:g} |"
        )
    lmd += [
        "",
        "Act II scenes 38-64 hold **zero** Riley scenes. Gift +5 (once per act) is excluded from baseline figures.",
        "",
        "## 3. Second-date gate (scene 6, >= 0) & recovery",
        "",
        "- Passing picks at scene 2 (`riley_date`): `witty` (+11.5 canon), `sigma` (+7), `flirt` (+4), `direct` (0).",
        "- Failing picks at scene 2: `deflect` (-4), `empathetic` (-7), `aggressive` (-10) -> scene 6 (`riley_wings`) is skipped via `applyGateSkip`, 0 affinity, no no-show, not counted toward LONER.",
        "- Recovery: even after an Aggressive (-10) fail at scene 2, remaining scenes 11-34 can still reach **+83.0** at max (or **+28.0** at +4 everywhere with Stay), so +20 remains comfortably recoverable.",
        "",
    ]
    with open(os.path.join(OUT_DIR, "RILEY_AFFINITY_LEDGER_v1.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(lmd))

    smd = [
        "# WCD Riley pre-65 script package (v1)",
        "",
        "All 8 missing pre-65 scenes (**6, 11, 16, 23, 31, 32, 33, 34**) are extracted verbatim from Act I `v4.2b` (`wcd_act1_script.v4_2b.json`), and scene 65's home turn-away is verbatim from `later_gates.v4_3_3.json`.",
        "",
        "## Pending User Approval: ADAPTED Phone Invite Lines (6 beats)",
        "",
        "These invite/notice lines are newly drafted to wire the live phone beats and are **NOT** verbatim in canon prose. Do not publish live until the user approves or edits them:",
        "",
        "| Beat ID | Scene | Proposed Text (PENDING USER APPROVAL) | Accept Label | Decline Label |",
        "|---|---:|---|---|---|",
    ]
    for ns in NODE_SPEC:
        if ns["invite_beat"]:
            smd.append(
                f"| `{ns['invite_beat']}` | {ns['scene']} | {ns['invite_text_pending']} | {ns['invite_accept_label']} | {ns['invite_decline_label'] or '— (mandatory)'} |"
            )
    smd.append(
        f"| `{HOME_INVITE_PENDING['beat_id']}` | 65 | {HOME_INVITE_PENDING['text']} | {HOME_INVITE_PENDING['accept_label']} | — |"
    )
    smd += ["", "## Scene Summary (verbatim sources in `wcd_riley_pre65_script.v1.json`)", ""]
    for ns in NODE_SPEC:
        sc = a1_by_scene[ns["scene"]]
        smd.append(f"- **Scene {ns['scene']} (`{ns['node']}`):** {sc['heading']} — pre={len(sc.get('pre', []))} lines, 7-flavor wheel (canon `{sc['wheel']['canon_flavor']}`), post={len(sc.get('post', []))} lines, popup={'YES' if sc.get('popup') else 'NO'}.")
    smd.append(f"- **Scene 65 (`riley_home_turnaway`):** {rg65['heading']} — 3 turn-away lines verbatim from `later_gates.v4_3_3.json`, `skips_scenes: []`.")
    smd.append("")
    with open(os.path.join(OUT_DIR, "WCD_Riley_pre65_script.v1.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(smd))

    nmd = [
        "# Live Node Package: Riley pre-65 (v1)",
        "",
        "Maps all 8 missing pre-65 Riley scenes plus scene 65 home turn-away onto the `rc7-act2-v11a` engine pattern (identical to `anya_pre52_v3_1`).",
        "",
        "| Scene | Node ID | Regex in `grokScene` (N1) | Invite Beat | Done Flag | Missed Flag | Deadline Proposal (Pending User) |",
        "|---:|---|---|---|---|---|---:|",
    ]
    for ns in NODE_SPEC:
        rx = f"`/^{ns['node']}(_\\d+)?$/`"
        dl = str(ns["deadline_proposal"]) if ns["deadline_proposal"] is not None else "never (mandatory / chained)"
        nmd.append(
            f"| {ns['scene']} | `{ns['node']}` | {rx} | `{ns['invite_beat'] or 'chained'}` | `{ns['done_flag']}` | `{ns['missed_flag'] or 'none'}` | {dl} |"
        )
    nmd.append("| 65 | `riley_home` / `riley_home_turnaway` | `/^riley_home(_turnaway)?(_\\d+)?$/` | `riley_home_invite` | `riley_home_done` | — | none (never-accepted invite costs nothing) |")
    nmd.append("")
    with open(os.path.join(OUT_DIR, "LIVE_NODE_PACKAGE_riley_pre65_v1.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(nmd))

    hmd = [
        "# Bug Triage Handoff: WCD Riley pre-65 + scene 65 home gate (v1)",
        "",
        "**Status: FOR GAME MASTER REVIEW. Not sent to Bug Triage. Nothing in any build or repo was edited.** Written by Story Editor following the Game Master-approved `anya_pre52_v3_1` (R1-R6 + N1-N3) pattern. Each section C1-C10 is one explicit code change with its tests in `tests/riley_pre65_bt.test.mjs`, run against the STAGED tree `/workspace/act2_v11a_aff_sim` (BUILD_TAG `rc7-act2-v11a`). After implementation, every test must pass **except** the two user-gated release-gate tests (`RILEY_OLD_SAVE_POLICY_PENDING_USER` and `RILEY_PRE65_DEADLINE_PENDING_USER`) until the user answers.",
        "",
        "- **One release, not several:** the 8 nodes (scenes 6, 11, 16, 23, 31, 32, 33, 34), their phone beats, C1-C10, legacy `riley_2_*`/`riley_return` padding removal, and the `ACT2_RILEY_HOME_MODE` flip from `\"hold\"` to `\"gated\"` ship together. Never flip the mode alone (Riley arrives at max 11.5 in the staged tree today and every player would be turned away).",
        "- **User-pending approvals (release blockers):** (1) old-save policy (`RILEY_OLD_SAVE_POLICY_PENDING_USER = true`), (2) deadline days (`RILEY_PRE65_DEADLINE_PENDING_USER = true`, proposal 7, 13, 19, 27 + sleep-expiry), (3) the 6 ADAPTED phone invite lines listed in `WCD_Riley_pre65_script.v1.md`.",
        "",
        "## C1. Gate the scene 65 invite (`rileyInviteOpen`, `rileyStepResolved`)",
        "",
        "Where: `act2-v11a.ts` (or `riley-pre65.ts` imported by `act2-v11a.ts`) and `logic.ts` `beatReady` (L2230-2237).",
        "- `ACT2_RILEY_HOME_MODE: \"hold\" | \"gated\"` (default `\"hold\"` until release; testable via `setRileyHomeModeForTests`).",
        "- `rileyInviteOpen(save)` returns `false` in `\"hold\"` mode; in `\"gated\"` mode returns `true` ONLY when `riley_date_done` AND all 8 pre-65 steps are resolved (`rileyStepResolved(save, step)` true for scenes 6, 11, 16, 23, 31, 32, 33, and 34 [done, missed, or skipped via `riley_33_left`]).",
        "- Scene 31 (`riley_helipad`), 32 (`riley_heli`), and 33 (`riley_landing`) are **mandatory** and NEVER resolve by deadline (R3).",
        "",
        "## C2. Exact `grokScene` mapping (R5 + N1)",
        "",
        "Where: `scenes.ts` `GROK_SCENES` and `grokScene(node)`.",
        "- Map ONLY `<node>` and `<node>_<digits>` using exact regexes (N1): `/^riley_wings(_\\d+)?$/` -> 6, `/^riley_rooftop(_\\d+)?$/` -> 11, `/^riley_wrigley(_\\d+)?$/` -> 16, `/^riley_vip(_\\d+)?$/` -> 23, `/^riley_helipad(_\\d+)?$/` -> 31, `/^riley_heli(_\\d+)?$/` -> 32, `/^riley_landing(_\\d+)?$/` -> 33, `/^riley_car(_\\d+)?$/` -> 34, `/^riley_home(_turnaway)?(_\\d+)?$/` -> 65.",
        "- Phone beats (`riley_wings_invite`, `riley_rooftop_invite`, `riley_wrigley_invite`, `riley_vip_invite`, `riley_helipad_invite`, `riley_home_invite`) and look-alikes (`riley_wings_`, `riley_wings_3a`, `riley_wingsinvite`) MUST return `null`.",
        "",
        "## C3. Wire the 8 new live nodes and 6 phone beats",
        "",
        "Where: `content.ts` (`LINES`, `THREADS`, `MEET`).",
        "- Add `riley_wings` (6), `riley_rooftop` (11), `riley_wrigley` (16), `riley_vip` (23), `riley_helipad` (31), `riley_heli` (32), `riley_landing` (33), `riley_car` (34), plus `riley_home` / `riley_home_turnaway` (65).",
        "- Each node's `effects_on_finish` sets `<node>_done = true` and `<node> = false` (R6).",
        "- Strip legacy unnumbered affinity padding from `riley_2_true`, `riley_2_bit`, `riley_2_bail`, and `riley_return` so Riley's arrival at 65 reflects canonical numbered scenes only.",
        "",
        "## C4. Scene 32 'Check out' and Scene 33 Leave pop-ups (`OPT_LEAVE_33_SKIPS_34`)",
        "",
        "Where: `content.ts`, `act2-v11a.ts`.",
        "- Scene 32 (`riley_heli`): Stay (+5) / user-approved 'Check out' (-15, calls `countLeave`, scene finishes and advances to mandatory scene 33) / dismiss (0).",
        "- Scene 33 (`riley_landing`): Stay (+5) / Leave (-15, calls `countLeave`, sets route flag `riley_33_left = true`, skips optional scene 34 `riley_car` with 0 extra penalty and 0 extra LONER increment) / dismiss (0).",
        "",
        "## C5. Scene 65 home gate (>= +20) and turn-away",
        "",
        "Where: `act2-v11a.ts`, `store.ts`, `endings.data.ts`.",
        "- `RILEY_HOME_GATE = 20`, `RILEY_HOME_TURNAWAY_NODE = \"riley_home_turnaway\"`.",
        "- Below +20 on entry: redirects to `riley_home_turnaway`, plays the 3 verbatim `later_gates.v4_3_3.json` lines, 0 affinity change, no no-show, not counted as Leave, sets `riley_home_done` and `riley_home_turnaway`, no reopen.",
        "- Never-accepted `riley_home_invite` costs nothing and never expires (UQ-1, UQ-3).",
        "",
        "## C6. Zero no-show penalty on Riley's pre-65 `promised` scenes",
        "",
        "Where: `logic.ts`.",
        "- Scenes 6, 11, 16, 23, 31 are `attend_flag: \"promised\"` (NOT `date`). Missing or declining an optional Riley pre-65 invite marks `<node>_missed = true` with **0** affinity change and **0** `tally.noShows` increment.",
        "",
        "## C7. Old-save migration with build marker (`riley_pre65_build`) & pending-user policy flag (R1 + N2)",
        "",
        "Where: `act2-v11a.ts`, `logic.ts` (`normalizeSave`), `content.ts` (`freshSave`).",
        "- `freshSave()` writes `flags.riley_pre65_build = true`.",
        "- `RILEY_OLD_SAVE_POLICY_PENDING_USER = true` (release-gate test requires `false` once user answers) and `RILEY_OLD_SAVE_POLICY: \"grandfather\" | \"turnaway\" = \"turnaway\"` (placeholder, testable via `setRileyOldSavePolicyForTests`).",
        "- `migrateRileyPre65(save)` runs on saves lacking `riley_pre65_build` (only in `\"gated\"` mode; `\"hold\"` writes nothing so held saves still migrate later). If `grandfather`, sets Riley's affinity to `Math.max(stored, 47.5)` (her canon pre-65 arrival); if `turnaway`, leaves affinity untouched. Always sets `riley_pre65_build = true`. A save that already has `riley_pre65_build` is NEVER migrated (prevents the day-number exploit from R1).",
        "",
        "## C8. `GATES_ENFORCED.home` & attendance tally",
        "",
        "Where: `endings.data.ts`, `store.ts`.",
        "- Add `\"riley\"` to `GATES_ENFORCED.home` when `ACT2_RILEY_HOME_MODE === \"gated\"` ships.",
        "- Attending optional scenes 6, 11, 16, 23, 34 records them in `tally.skippableAttended`; gate-skipped scene 6 does not.",
        "",
        "## C9. Deadline days (pending user) & expire-on-sleep (R3 + R4)",
        "",
        "Where: `act2-v11a.ts`, `logic.ts` (`sleep`, `burnout`).",
        "- `RILEY_PRE65_DEADLINE_PENDING_USER = true` (release-gate test requires `false` once user confirms).",
        "- `RILEY_PRE65_DEADLINE = { riley_wings: 7, riley_rooftop: 13, riley_wrigley: 19, riley_vip: 27 }` (GDD Act I proportional proposal; mandatory scenes 31/32/33 are omitted and NEVER expire by deadline).",
        "- **New behavior note (R4):** `expireRileyOpenNodes` on `sleep` is new behavior scoped to Riley's optional pre-65 nodes only (matching Anya pre-52 C9); other women's open dates MUST remain untouched by `sleep`.",
        "",
        "## C10. Accepted scene-6 invite expiring while Riley < 0 (R2)",
        "",
        "Where: `act2-v11a.ts` (`expireRileyOpenNodes`).",
        "- If an accepted `riley_wings` invite expires (burnout or sleep deadline) while `save.affinity.riley < 0`, resolve it as a second-date **gate skip** (`riley_wings_missed = true`, 0 affinity, not counted as no-show/Leave, chain advances to `riley_rooftop`).",
        "- Because scene 6 is `promised` (not `date`), expiring at `>= 0` also takes 0 affinity (no -15), marks `riley_wings_missed = true`, and advances the chain to `riley_rooftop`.",
        "",
        "## Staged Tree SHA-256 Baseline (`/workspace/act2_v11a_aff_sim`, `rc7-act2-v11a`)",
        "",
    ]
    for fname, h in staged_hashes.items():
        hmd.append(f"- `{fname}`: `{h}`")
    hmd.append("")
    with open(os.path.join(OUT_DIR, "BUG_TRIAGE_HANDOFF_riley_pre65_v1.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(hmd))

    rmd = [
        "# WCD Riley pre-65 package v1 (scene 65 home affinity gate; Anya v3.1 + N1-N3 pattern)",
        "",
        "**FOR GAME MASTER REVIEW. Not sent to Bug Triage.** Windy City Dreams only. Written by Story Editor. No original, earlier package, or build was edited.",
        "",
        "## Verdict",
        "",
        f"- Arrival at scene 65 (raw, with Riley +1.5 canon bonus), when she has all 9 pre-65 scenes (2, 6, 11, 16, 23, 31, 32, 33, 34): **max {max_total:g}, canon {canon_total:g}, +4 everywhere {plus4_dismiss:g} (dismiss) / {plus4_stay:g} (Stay), constrained minimum {min_constrained:g}.**",
        "- **+20 is reachable** on the scripted path with **27.5 points to spare on canon** (47.5 vs 20).",
        "- **In the staged tree today (`rc7-act2-v11a`), Riley arrives at max 11.5 / canon 11.5** (only scene 2 `riley_date` is live), so a +20 home gate at scene 65 is **unreachable by 8.5 points** until her 8 missing Act I scenes ship.",
        "- All 8 missing scenes (6, 11, 16, 23, 31, 32, 33, 34) already exist verbatim as game-ready scripts in Act I `v4.2b`, and scene 65's turn-away exists verbatim in `later_gates.v4_3_3.json`.",
        "",
        "## Pending on the User (Release Blockers)",
        "",
        "1. **Old-save policy** (`RILEY_OLD_SAVE_POLICY_PENDING_USER = true`): grandfather old saves at `max(stored, 47.5)` or let the turn-away stand.",
        "2. **Four optional deadline days** (`RILEY_PRE65_DEADLINE_PENDING_USER = true`): confirm proposal **7, 13, 19, 27** (for scenes 6, 11, 16, 23; mandatory 31-33 never expire) and Riley sleep-expiry, or set custom days.",
        "3. **Six ADAPTED phone invite lines** (`riley_wings_invite`, `riley_rooftop_invite`, `riley_wrigley_invite`, `riley_vip_invite`, `riley_helipad_invite`, `riley_home_invite`): approve or edit before publishing.",
        "",
        "## Files",
        "",
        "- `BUG_TRIAGE_HANDOFF_riley_pre65_v1.md`: C1-C10 explicit code changes.",
        "- `tests/riley_pre65_bt.test.mjs`, `run_bt_tests_baseline_v1.py`, `bt_tests_baseline.v1.json`: BT test suite run against the staged tree.",
        "- `RILEY_AFFINITY_LEDGER_v1.md`, `riley_affinity_ledger.v1.json`: exact ledger & recovery math.",
        "- `WCD_Riley_pre65_script.v1.md`, `wcd_riley_pre65_script.v1.json`: verbatim scripts + flagged ADAPTED invites.",
        "- `LIVE_NODE_PACKAGE_riley_pre65_v1.md`: node, flag, and regex specs.",
        "- `loc/en.riley_pre65.v1.json`: all canon + pending-approval LOC keys with `_meta`.",
        "- `wcd_riley_pre65_route.v1.json`, `route_coverage_v1.json`: Riley-only route graph.",
        "- `build_riley_pre65_v1.py`, `verify_riley_pre65_v1.py`, `build_output.v1.json`, `verify_output.v1.json`, `SHA256SUMS`.",
        "",
    ]
    with open(os.path.join(OUT_DIR, "README_riley_pre65_v1.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(rmd))

    build_out = {
        "package": "riley_pre65_v1",
        "generated_at_local": datetime.now().strftime("%Y-%m-%d %H:%M CT"),
        "scenes_packaged": RILEY_NEW_SCENES,
        "loc_keys_total": len(loc_out),
        "loc_keys_canon": len(loc_out) - len(pending_loc_keys),
        "loc_keys_pending_user_approval": len(pending_loc_keys),
        "route_nodes": route_cov["nodes"],
        "route_edges": route_cov["edges"],
        "route_paths": route_cov["start_to_end_paths"],
        "arrival_at_65": ledger["arrival_at_65"],
    }
    with open(os.path.join(OUT_DIR, "build_output.v1.json"), "w", encoding="utf-8") as f:
        json.dump(build_out, f, indent=2)
        f.write("\n")

    print(json.dumps(build_out, indent=2))


if __name__ == "__main__":
    main()
