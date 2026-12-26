#!/usr/bin/env python3
"""Build the WCD Six-Woman Pre-Gate Audit (v1).

Read-only on all canonical sources and the staged tree (/workspace/act2_v11a_aff_sim).
Audits the six remaining women (Riley, Amber, Sarah, Lily, Jess, Olivia) from Day 1
through their second-date (>=0), home (+20), and Act VIII repair (+40) gates.

Writes:
  - six_women_pregate_audit.v1.json
  - SIX_WOMEN_PREGATE_AUDIT_v1.md
"""
import hashlib
import json
import os
import re
from datetime import datetime

BT = chr(96)
OUT_DIR = os.path.dirname(os.path.abspath(__file__))
DOCS_DIR = "/workspace/repos/WindyCityDreams/docs"
STORY_HEALTH_DIR = "/workspace/story-health"
STAGED_DIR = "/workspace/act2_v11a_aff_sim/src/game"
V42B_SCRIPT = "/workspace/research/wcd-scenes/v4.2b/wcd_act1_script.v4_2b.json"
ACT2_SCRIPT = "/workspace/research/wcd-scenes/act2_v1_1b/wcd_act2_script.v1_1b.json"
V433_GATES = "/workspace/research/wcd-scenes/v4.3.3/later_gates.v4_3_3.json"
V433_REACH = "/workspace/research/wcd-scenes/v4.3.3/reachability_raw_v4_3_3.json"

WOMEN_ALL = ["riley", "amber", "lily", "anya", "jess", "sarah", "olivia"]
SIX_WOMEN = ["riley", "amber", "sarah", "lily", "jess", "olivia"]

GATES = {
    "riley": {"second": 6, "home": 65, "repair": 193},
    "amber": {"second": 12, "home": 83, "repair": 201},
    "sarah": {"second": 22, "home": 93, "repair": 195},
    "lily": {"second": 8, "home": 134, "repair": 214},
    "jess": {"second": 15, "home": 166, "repair": 192},
    "olivia": {"second": 96, "home": 205, "repair": 197},
}
THRESHOLDS = {"second": 0, "home": 20, "repair": 40}
CANON_BONUS = {"riley": 1.5}
POP = {"stay": 5, "help": 10, "leave": -15}

EXTRA_POS = {
    ("riley", 152): 5,
    ("lily", 66): 5,
    ("lily", 136): 5,
    ("riley", 180): 8,
    ("anya", 181): 8,
    ("amber", 182): 8,
    ("lily", 184): 8,
    ("jess", 186): 8,
    ("sarah", 188): 8,
    ("olivia", 190): 8,
}
EXTRA_NEG = {
    ("riley", 152): -20,
    ("amber", 130): -15,
    ("sarah", 188): -10,
    ("lily", 66): -5,
}
EXTRA_DESC = {
    ("riley", 152): "Boundary +5 / Riley video -20",
    ("lily", 66): "Chocolate accept +5 (+25% max DE) / refuse -5",
    ("lily", 136): "Boundary +5",
    ("amber", 130): "Amber special -15",
    ("sarah", 188): "Nightmare reject +8 / Justify -10",
    ("riley", 180): "Nightmare reject +8",
    ("amber", 182): "Nightmare reject +8",
    ("lily", 184): "Nightmare reject +8",
    ("jess", 186): "Nightmare reject +8",
    ("olivia", 190): "Nightmare reject +8",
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

LEGACY_PADDING = {
    "riley": {
        "phone_beats": [
            {"id": "riley_2_true", "deltas": [8, -6]},
            {"id": "riley_2_bit", "deltas": [6, -4]},
            {"id": "riley_2_bail", "deltas": [4, -6]},
        ],
        "unnumbered_nodes": [{"id": "riley_return", "deltas": [12, -6]}],
        "note": "Only one riley_2_* branch opens per save depending on riley_date outcome; max legacy phone+return = +8 + +12 = +20.",
    },
    "amber": {
        "phone_beats": [
            {"id": "amber_2_stood", "deltas": [8, -6]},
            {"id": "amber_2_flirt", "deltas": [6, -4]},
            {"id": "amber_2_person", "deltas": [8]},
        ],
        "unnumbered_nodes": [{"id": "amber_return", "deltas": [14, -4]}],
        "note": "Only one amber_2_* branch opens per save; max legacy phone+return = +8 + +14 = +22.",
    },
    "sarah": {
        "phone_beats": [
            {"id": "sarah_2_real", "deltas": [8, -6]},
            {"id": "sarah_2_person", "deltas": [6]},
        ],
        "unnumbered_nodes": [],
        "note": "sarah_2_* opens sarah_room (scene 10); legacy phone beat adds +8/+6 or -6.",
    },
    "lily": {
        "phone_beats": [
            {"id": "lily_2_fold", "deltas": [8, 6]},
            {"id": "lily_2_beans", "deltas": [6, -2]},
            {"id": "lily_2_job", "deltas": [4, -4]},
        ],
        "unnumbered_nodes": [{"id": "lily_return", "deltas": [14, 2]}],
        "note": "Only one lily_2_* branch opens per save; max legacy phone+return = +8 + +14 = +22.",
    },
    "jess": {
        "phone_beats": [
            {"id": "jess_2_chase", "deltas": [8, -6]},
            {"id": "jess_2_walk", "deltas": [6]},
        ],
        "unnumbered_nodes": [],
        "note": "jess_2_* opens jess_room (scene 5); legacy phone beat adds +8/+6 or -6.",
    },
    "olivia": {
        "phone_beats": [
            {"id": "olivia_2_spine", "deltas": [6, -8]},
            {"id": "olivia_2_job", "deltas": [6, -6]},
        ],
        "unnumbered_nodes": [{"id": "olivia_room", "deltas": [6, 8]}],
        "note": "olivia_room is explicitly unnumbered in scenes.ts; legacy phone+room = up to +6 + +8 = +14.",
    },
}


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def parse_v2_scored():
    path = os.path.join(DOCS_DIR, "WCD_291_Scene_Dialogue_Assignment_v2_scored.txt")
    S = {}
    sc = None
    cur = None
    for l in open(path, encoding="utf-8"):
        l = l.rstrip("\n")
        m = re.match(r"^SCENE (\d{3})\s*(.*)", l)
        if m:
            sc = int(m.group(1))
            S[sc] = {"maps": {}, "order": [], "popup": [], "header": m.group(2).strip()}
            cur = None
            continue
        if sc is None:
            continue
        m = re.match(r"^Dialogue focus:\s*(.*)", l)
        if m:
            S[sc]["order"] = [
                x.strip().lower()
                for x in re.sub(r"\(.*?\)", "", m.group(1)).split(",")
                if x.strip().lower() in WOMEN_ALL
            ]
        m = re.match(r"^\s+(\w+)\s+—\s+recommended choice", l)
        if m:
            cur = m.group(1).lower()
        m = re.search(r"Flavor outcome map \(all selectable\):\s*(.*)", l)
        if m and cur:
            S[sc]["maps"][cur] = {
                k.lower(): int(v.replace("−", "-"))
                for k, v in re.findall(r"(\w+)=([+\-−]?\d+)", m.group(1))
            }
        m = re.match(r"^\s+(Stay|Help|Leave):", l)
        if m:
            S[sc]["popup"].append(m.group(1).lower())
    assert len(S) == 293, len(S)
    return S


def parse_skip_table():
    path = os.path.join(STORY_HEALTH_DIR, "wcd-scene-skip-table.md")
    skip = {}
    for l in open(path, encoding="utf-8"):
        p = [x.strip() for x in l.split(" | ")]
        if len(p) >= 4 and p[0].isdigit():
            skip[int(p[0])] = {"act_roman": p[1], "mandatory": p[2] == "mandatory", "flag": p[3]}
    assert len(skip) == 293, len(skip)
    return skip


def parse_canon_picks():
    path = os.path.join(STORY_HEALTH_DIR, "wcd-skippable-scenes-and-true-path.md")
    canon = {}
    for l in open(path, encoding="utf-8"):
        m = re.match(r"\| (\d+) \| (\w+) \| (\w+) \|.*\| ([\w+ ]+?|-) \|\s*$", l)
        if m:
            canon.setdefault(int(m.group(1)), {})[m.group(2).lower()] = (
                m.group(3).lower(),
                m.group(4).strip(),
            )
    assert sum(len(v) for v in canon.values()) == 341
    return canon


def parse_scenes_gen():
    path = os.path.join(STAGED_DIR, "scenes.gen.ts")
    meta = {}
    for l in open(path, encoding="utf-8"):
        m = re.match(r'^\s*(\{"n":\d+,.*?\}),?\s*$', l)
        if m:
            row = json.loads(m.group(1))
            meta[row["n"]] = row
    assert len(meta) == 293, len(meta)
    return meta


def parse_staged_live_nodes():
    scenes_ts = open(os.path.join(STAGED_DIR, "scenes.ts"), encoding="utf-8").read()
    content_ts = open(os.path.join(STAGED_DIR, "content.ts"), encoding="utf-8").read()

    m_block = re.search(r"export const GROK_SCENES[^=]*=\s*\{([\s\S]*?)\};", scenes_ts)
    assert m_block
    grok_scenes = {}
    for m in re.finditer(r"^\s*([a-z0-9_]+):\s*(\d+),", m_block.group(1), re.M):
        grok_scenes[m.group(1)] = int(m.group(2))

    wheel_scenes = {}
    cur_node = None
    for l in content_ts.splitlines():
        mn = re.match(r"^\s{2}([a-z0-9_]+):\s*\{", l)
        if mn:
            cur_node = mn.group(1)
        if "wheel:" in l and cur_node:
            ms = re.search(r"scene:\s*(\d+)", l)
            if ms:
                wheel_scenes[cur_node] = int(ms.group(1))
            else:
                wheel_scenes[cur_node] = grok_scenes.get(cur_node)

    has_lily_choc = "lily_chocolate:" in content_ts and 'op: "chocolate"' in content_ts

    scene_to_nodes = {}
    for node, sc in grok_scenes.items():
        scene_to_nodes.setdefault(sc, []).append(node)

    return {
        "grok_scenes": grok_scenes,
        "wheel_scenes": wheel_scenes,
        "scene_to_nodes": scene_to_nodes,
        "has_lily_chocolate": has_lily_choc,
    }


def main():
    S = parse_v2_scored()
    skip = parse_skip_table()
    canon = parse_canon_picks()
    meta = parse_scenes_gen()
    staged = parse_staged_live_nodes()
    a1 = json.load(open(V42B_SCRIPT, encoding="utf-8"))
    a2 = json.load(open(ACT2_SCRIPT, encoding="utf-8"))
    v433_reach = json.load(open(V433_REACH, encoding="utf-8"))

    act1_scripted = {s["scene"] for s in a1["scenes"]}
    act2_scripted = {s["scene"] for s in a2["scenes"]}
    staged_hashes = {f: sha256_file(os.path.join(STAGED_DIR, f)) for f in STAGED_HASH_FILES}

    women_out = {}

    for w in SIX_WOMEN:
        g = GATES[w]
        max_gate_scene = max(g["second"], g["home"], g["repair"])
        gate_order = sorted(["second", "home", "repair"], key=lambda k: g[k])

        pre_scenes = []
        for n in range(1, max_gate_scene):
            has_wheel = w in S[n]["maps"]
            has_extra = (w, n) in EXTRA_POS or (w, n) in EXTRA_NEG
            if not (has_wheel or has_extra):
                continue

            mp = S[n]["maps"].get(w)
            pp = S[n]["popup"] if has_wheel else []
            cp = canon.get(n, {}).get(w)
            canon_flavor = cp[0] if cp else None
            canon_popup_str = cp[1] if cp else "-"

            if mp:
                wheel_max = max(
                    v + (CANON_BONUS.get(w, 0) if fl == canon_flavor else 0)
                    for fl, v in mp.items()
                )
                wheel_min = min(mp.values())
                wheel_canon = (mp[canon_flavor] if canon_flavor in mp else 0) + (
                    CANON_BONUS.get(w, 0) if canon_flavor else 0
                )
            else:
                wheel_max = wheel_min = wheel_canon = 0

            if pp:
                pop_max = max((POP[o] for o in pp if o != "leave"), default=0)
                pop_min = -15 if "leave" in pp else 0
                pop_canon = max(
                    (POP.get(x.strip().lower(), 0) for x in canon_popup_str.split("+")),
                    default=0,
                )
            else:
                pop_max = pop_min = pop_canon = 0

            date_noshow = skip[n]["flag"] == "date"
            worst_delta = wheel_min + pop_min
            if date_noshow and not pp:
                worst_delta = min(worst_delta, -15)

            ep = EXTRA_POS.get((w, n), 0)
            en = EXTRA_NEG.get((w, n), 0)

            scene_max = wheel_max + pop_max + ep
            scene_canon = wheel_canon + pop_canon + ep
            scene_min = worst_delta + en

            live_nodes = staged["scene_to_nodes"].get(n, [])
            wheel_live = any(staged["wheel_scenes"].get(nd) == n for nd in live_nodes)
            if w == "lily" and n == 66 and staged["has_lily_chocolate"]:
                live_status = "live_partial"
                live_note = "lily_chocolate live (+5/-5 chocolate only; scene 66 Dialogue v2 wheel NOT wired)"
                live_max = ep
                live_canon = ep
                live_min = en
            elif live_nodes and wheel_live:
                live_status = "live"
                live_note = f"live via {', '.join(live_nodes)} (Dialogue v2 wheel wired)"
                live_max = scene_max
                live_canon = scene_canon
                live_min = scene_min
            else:
                if n in act1_scripted:
                    live_status = "staged"
                    live_note = "missing from staged build; game-ready script exists in v4.2b (Act I)"
                elif n in act2_scripted:
                    live_status = "staged"
                    live_note = "missing from staged build; game-ready script exists in act2_v1_1b (Act II)"
                else:
                    live_status = "missing"
                    live_note = "missing from staged build; Act III+ script package not yet built"
                live_max = live_canon = live_min = 0

            before_gates = [gk for gk in gate_order if n < g[gk]]
            pre_scenes.append({
                "scene": n,
                "act": meta[n]["act"],
                "title": meta[n]["title"],
                "mandatory": skip[n]["mandatory"],
                "attend_flag": skip[n]["flag"],
                "group_scene": len(S[n]["maps"]) > 1,
                "has_wheel": has_wheel,
                "popup_options": pp,
                "extra": EXTRA_DESC.get((w, n)),
                "canon_flavor": canon_flavor,
                "canon_popup": canon_popup_str,
                "canon_delta": {"min": round(scene_min, 1), "canon": round(scene_canon, 1), "max": round(scene_max, 1)},
                "live_status": live_status,
                "live_nodes": live_nodes,
                "live_note": live_note,
                "live_delta": {"min": round(live_min, 1), "canon": round(live_canon, 1), "max": round(live_max, 1)},
                "before_gates": before_gates,
            })

        gates_summary = {}
        for gk in gate_order:
            gscene = g[gk]
            thr = THRESHOLDS[gk]
            rel = [s for s in pre_scenes if s["scene"] < gscene]
            c_min = round(sum(s["canon_delta"]["min"] for s in rel), 1)
            c_can = round(sum(s["canon_delta"]["canon"] for s in rel), 1)
            c_max = round(sum(s["canon_delta"]["max"] for s in rel), 1)
            l_min = round(sum(s["live_delta"]["min"] for s in rel), 1)
            l_can = round(sum(s["live_delta"]["canon"] for s in rel), 1)
            l_max = round(sum(s["live_delta"]["max"] for s in rel), 1)

            v433_best = v433_reach["policies"]["best_ind"]["gates"][w][gk]
            v433_canon = v433_reach["policies"]["canon_ind"]["gates"][w][gk]
            assert abs(c_max - v433_best) < 1e-6, (w, gk, c_max, v433_best)
            assert abs(c_can - v433_canon) < 1e-6, (w, gk, c_can, v433_canon)

            gates_summary[gk] = {
                "gate_scene": gscene,
                "gate_act": meta[gscene]["act"],
                "gate_title": meta[gscene]["title"],
                "threshold": thr,
                "enforced_in_staged": gk == "second",
                "pre_scene_count": len(rel),
                "counts": {
                    "live": sum(1 for s in rel if s["live_status"] == "live"),
                    "live_partial": sum(1 for s in rel if s["live_status"] == "live_partial"),
                    "staged_script_only": sum(1 for s in rel if s["live_status"] == "staged"),
                    "missing_script_and_live": sum(1 for s in rel if s["live_status"] == "missing"),
                },
                "canon_arrival": {"min": c_min, "canon": c_can, "max": c_max},
                "live_numbered_arrival": {"min": l_min, "canon": l_can, "max": l_max},
                "canon_reachable": c_max >= thr and c_can >= thr,
                "live_reachable_at_max": l_max >= thr,
                "live_reachable_at_canon": l_can >= thr,
                "gap_at_max": round(max(0.0, thr - l_max), 1),
                "gap_at_canon": round(max(0.0, thr - l_can), 1),
            }

        women_out[w] = {
            "woman": w,
            "rollout_rank": SIX_WOMEN.index(w) + 1,
            "gate_order": gate_order,
            "gates": gates_summary,
            "legacy_unnumbered_padding": LEGACY_PADDING[w],
            "pre_gate_scenes": pre_scenes,
        }

    discrepancies = [
        {
            "id": "D1",
            "woman": "olivia",
            "severity": "structural",
            "summary": "Olivia's Act VIII repair gate (scene 197, +40) occurs BEFORE her home gate (scene 205, +20), and she has ZERO numbered canon scenes live in the staged tree (olivia_room is explicitly unnumbered in scenes.ts).",
        },
        {
            "id": "D2",
            "woman": "lily",
            "severity": "partial-live",
            "summary": "Lily's scene 66 (lily_chocolate) is live for the Oct 25 chocolate offer (+5/-5) only; its Dialogue v2 wheel (+10/-10) is not wired in content.ts. Because of that, Lily's live-numbered arrival at her home gate (134) reaches max 20 (exactly +20 on best-everything + Stay + accept chocolate) but ONLY 17 on canon (fails +20 by 3 points).",
        },
        {
            "id": "D3",
            "woman": "all_six",
            "severity": "legacy-padding",
            "summary": "Unlike Anya (whose legacy anya_2 +8/-6 effects were stripped in act2-v11a.ts), all six remaining women still have unnumbered legacy Grok affinity padding in content.ts (*_2_* phone beats and *_return / olivia_room nodes) plus links.ts rank beats (+4/+8) and quests (+5). Each woman's pre-gate live-node package must strip or replace her legacy padding when her canonical pre-gate scenes ship, just as Anya pre-52 did.",
        },
        {
            "id": "D4",
            "woman": "riley",
            "severity": "ready-now",
            "summary": "Riley is the earliest woman after Anya (home gate scene 65, Act II) and the ONLY remaining woman whose entire pre-home scene set (all 8 missing scenes: 6, 11, 16, 23, 31, 32, 33, 34) is already scripted and game-ready in Act I v4.2b. Zero Riley scenes appear in Act II between 38 and 64.",
        },
        {
            "id": "D5",
            "woman": "amber_sarah_lily_jess_olivia",
            "severity": "script-gap",
            "summary": "Amber (scene 78), Sarah (79, 84), Lily (89, 90, 100, 132, 133), Jess (80, 91, 92, 165), and Olivia (95, 96, 123-127, 141-142, 190, 197-199) all require Act III+ game-ready scene scripts that have not yet been packaged (only Act I v4.2b and Act II v1.1b exist today).",
        },
    ]

    user_decisions_needed = [
        "Per-woman old-save policy (grandfather vs turn-away) and deadline-day schedules (plus whether sleep-expiry applies per woman or globally) — same two pending config gates as Anya pre-52 v3.1.",
        "Approval of any newly written ADAPTED phone-invite or bridge lines for each woman's live-node package (never silently rewrite canon).",
        "Confirmation on stripping legacy Grok *_2_* phone affinity and *_return / olivia_room padding as each woman's canonical pre-gate package ships.",
    ]

    audit = {
        "version": "v1",
        "game": "Windy City Dreams",
        "generated_by": "Story Editor (build_six_women_audit_v1.py)",
        "generated_at_local": datetime.now().strftime("%Y-%m-%d %H:%M CT"),
        "staged_tree": {
            "path": "/workspace/act2_v11a_aff_sim",
            "build_tag": "rc7-act2-v11a",
            "file_sha256": staged_hashes,
        },
        "scoring_basis": {
            "range": [-500, 500],
            "start": 0,
            "gates": THRESHOLDS,
            "wheel": [10, 7, 4, 0, -4, -7, -10],
            "popups": POP,
            "riley_canon_bonus": 1.5,
            "gifts_excluded_from_baseline": True,
            "total_scenes": 293,
            "verified_against": "v4.3.3/reachability_raw_v4_3_3.json (best_ind and canon_ind exact match)",
        },
        "rollout_order": SIX_WOMEN,
        "women": women_out,
        "discrepancies": discrepancies,
        "user_decisions_needed": user_decisions_needed,
    }

    json_path = os.path.join(OUT_DIR, "six_women_pregate_audit.v1.json")
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(audit, f, indent=2, ensure_ascii=False)
        f.write("\n")

    md = []
    md.append("# WCD Six-Woman Pre-Gate Audit (v1)")
    md.append("")
    md.append(
        "**Windy City Dreams only. Written by Story Editor.** Read-only audit of the six remaining women "
        "(**Riley, Amber, Sarah, Lily, Jess, Olivia**) from Day 1 through their second-date (>=0), home (+20), "
        f"and Act VIII repair (+40) gates against WCD canon ({BT}WCD_291_Scene_Dialogue_Assignment_v2_scored.txt{BT}, "
        f"{BT}wcd-scene-skip-table.md{BT}, {BT}wcd-skippable-scenes-and-true-path.md{BT}, {BT}v4.2b{BT}, "
        f"{BT}act2_v1_1b{BT}, {BT}v4.3.3{BT}) and the staged tree {BT}/workspace/act2_v11a_aff_sim{BT} ({BT}rc7-act2-v11a{BT})."
    )
    md.append("")
    md.append(f"All canon arrivals ({BT}max{BT} and {BT}canon{BT}) match {BT}v4.3.3/reachability_raw_v4_3_3.json{BT} ({BT}best_ind{BT} and {BT}canon_ind{BT}) to the exact decimal. Gifts (+5/act) are excluded from the baseline.")
    md.append("")
    md.append("## 1. Executive Summary & Reachability Matrix")
    md.append("")
    md.append("| Rollout | Woman | Gate | Scene (Act) | Req | Pre-Scenes (Live / Partial / Staged / Missing) | Canon (Min / Canon / Max) | Staged Live-Numbered (Min / Canon / Max) | Staged Reachable? (Max / Canon) | Gap (Max / Canon) |")
    md.append("|---:|---|---|---|---:|---|---|---|---|---|")
    for w in SIX_WOMEN:
        wo = women_out[w]
        for gk in wo["gate_order"]:
            gs = wo["gates"][gk]
            c = gs["counts"]
            ca = gs["canon_arrival"]
            la = gs["live_numbered_arrival"]
            reach_str = f"{'YES' if gs['live_reachable_at_max'] else 'NO'} / {'YES' if gs['live_reachable_at_canon'] else 'NO'}"
            gap_str = f"{gs['gap_at_max']:g} / {gs['gap_at_canon']:g}"
            md.append(
                f"| {wo['rollout_rank']} | **{w.title()}** | {gk} | {gs['gate_scene']} (Act {gs['gate_act']}) | {gs['threshold']:+d} | "
                f"{gs['pre_scene_count']} ({c['live']} / {c['live_partial']} / {c['staged_script_only']} / {c['missing_script_and_live']}) | "
                f"{ca['min']:g} / {ca['canon']:g} / {ca['max']:g} | "
                f"{la['min']:g} / {la['canon']:g} / {la['max']:g} | "
                f"{reach_str} | {gap_str} |"
            )
    md.append("")
    md.append("### Key Findings")
    md.append("")
    md.append("1. **Second-date gates (>=0):** Reachable at max and canon in the staged tree for **all six women** (Riley 11.5, Amber 4/10, Sarah 0/10, Lily 12/15, Jess 7/10, Olivia 0/0 — Olivia passes >=0 trivially at 0 only because none of her three pre-96 scenes are live yet).")
    md.append("2. **Home gates (+20):** **UNREACHABLE** in the staged tree (canonical numbered scenes) for **5 of 6 women at max** (Riley max 11.5, Amber 10, Sarah 10, Jess 10, Olivia 0) and **ALL 6 women at canon** (Lily reaches 20 only on max + Stay + chocolate, and fails at **17 on canon** because scene 66's wheel is missing).")
    md.append("3. **Act VIII repair gates (+40):** **UNREACHABLE** in the staged tree for **all 6 women** at both max and canon (shortfalls of 20 to 40 points).")
    md.append(f"4. **Next package to build:** **Riley pre-65** is strictly first after Anya 52 by beat order (home gate scene 65, Act II) AND is the only woman whose entire pre-home gap (8 missing scenes: 6, 11, 16, 23, 31, 32, 33, 34) is already scripted in Act I {BT}v4.2b{BT}.")
    md.append("")
    md.append("## 2. Recommended Rollout Order")
    md.append("")
    rollout_notes = {
        "riley": "Home gate **scene 65** (Act II). 1 live (2), **8 staged in Act I v4.2b** (6, 11, 16, 23, 31, 32, 33, 34), 0 Act II–III missing. Ready for immediate v1 live-node package.",
        "amber": "Home gate **scene 83** (Act III). 1 live (7), 5 staged (Act I: 12, 17, 28; Act II: 50, 57), **1 Act III script needed** (78).",
        "sarah": "Home gate **scene 93** (Act III). 1 live (10), 3 staged (Act I: 22, 27; Act II: 64), **2 Act III scripts needed** (79, 84).",
        "lily": "Home gate **scene 134** (Act V). 1 live (3), 1 partial (66 chocolate only; wheel missing), 5 staged (Act I: 8, 13, 18, 19, 26), **5 Act III–V scripts needed** (89, 90, 100, 132, 133).",
        "jess": "Home gate **scene 166** (Act VI). 1 live (5), 5 staged (Act I: 15, 21, 25, 36; Act II: 60), **4 Act III–VI scripts needed** (80, 91, 92, 165).",
        "olivia": "Repair gate **scene 197** (+40) BEFORE home gate **scene 205** (+20). 0 live, 2 staged (Act I: 30; Act II: 67), **13 Act III–VIII scripts needed** (95, 96, 123–127, 141–142, 190, 197–199).",
    }
    for i, w in enumerate(SIX_WOMEN, 1):
        md.append(f"{i}. **{w.title()}** — {rollout_notes[w]}")
    md.append("")
    md.append("## 3. Canon Discrepancies & Pending User Decisions")
    md.append("")
    for d in discrepancies:
        md.append(f"- **{d['id']} ({d['woman']}, {d['severity']}):** {d['summary']}")
    md.append("")
    md.append("### Pending User Decisions")
    md.append("")
    for u in user_decisions_needed:
        md.append(f"- {u}")
    md.append("")
    md.append("## 4. Per-Woman Pre-Gate Scene Ledgers")
    md.append("")
    for w in SIX_WOMEN:
        wo = women_out[w]
        md.append(f"### 4.{wo['rollout_rank']}. {w.title()} (Rollout #{wo['rollout_rank']})")
        md.append("")
        g_line = ", ".join(
            f"{gk}: scene {wo['gates'][gk]['gate_scene']} (Act {wo['gates'][gk]['gate_act']}, req {wo['gates'][gk]['threshold']:+d})"
            for gk in wo["gate_order"]
        )
        md.append(f"- **Gates (chronological):** {g_line}")
        lp = wo["legacy_unnumbered_padding"]
        md.append(f"- **Legacy unnumbered Grok padding still in staged {BT}content.ts{BT}:** {lp['note']}")
        md.append("")
        md.append("| Scene | Act | Title | Mandatory / Flag | Pop-up / Extra | Canon Pick | Canon Δ (Min/Can/Max) | Staged Status | Live Δ (Min/Can/Max) |")
        md.append("|---:|---:|---|---|---|---|---|---|---|")
        for s in wo["pre_gate_scenes"]:
            mf = "mandatory" if s["mandatory"] else s["attend_flag"]
            pe_parts = []
            if s["popup_options"]:
                pe_parts.append("/".join(s["popup_options"]))
            if s["extra"]:
                pe_parts.append(s["extra"])
            pe = "; ".join(pe_parts) if pe_parts else "—"
            cp = f"{s['canon_flavor'] or '—'}" + (f" + {s['canon_popup']}" if s["canon_popup"] not in ("-", "") else "")
            cd = s["canon_delta"]
            ld = s["live_delta"]
            md.append(
                f"| {s['scene']} | {s['act']} | {s['title']} | {mf} | {pe} | {cp} | "
                f"{cd['min']:g} / {cd['canon']:g} / {cd['max']:g} | {BT}{s['live_status']}{BT} | "
                f"{ld['min']:g} / {ld['canon']:g} / {ld['max']:g} |"
            )
        md.append("")

    md.append(f"## 5. Staged Tree Reference ({BT}rc7-act2-v11a{BT})")
    md.append("")
    md.append(f"{BT}/workspace/act2_v11a_aff_sim/src/game/{BT} file SHA-256 checksums at audit time:")
    md.append("")
    for f, h in staged_hashes.items():
        md.append(f"- {BT}{f}{BT}: {BT}{h}{BT}")
    md.append("")

    md_path = os.path.join(OUT_DIR, "SIX_WOMEN_PREGATE_AUDIT_v1.md")
    with open(md_path, "w", encoding="utf-8") as f:
        f.write("\n".join(md))

    print(f"Wrote {json_path} and {md_path}")
    for w in SIX_WOMEN:
        gs = women_out[w]["gates"]["home"]
        print(
            f"  {w:7s} home@{gs['gate_scene']:3d}: pre={gs['pre_scene_count']:2d} "
            f"canon={gs['canon_arrival']} live={gs['live_numbered_arrival']} gap_max={gs['gap_at_max']}"
        )


if __name__ == "__main__":
    main()
