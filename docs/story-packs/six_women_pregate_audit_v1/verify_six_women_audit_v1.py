#!/usr/bin/env python3
"""Verify the WCD Six-Woman Pre-Gate Audit (v1)."""
import hashlib
import json
import os
import sys

OUT_DIR = os.path.dirname(os.path.abspath(__file__))
V433_REACH = "/workspace/research/wcd-scenes/v4.3.3/reachability_raw_v4_3_3.json"
STAGED_DIR = "/workspace/act2_v11a_aff_sim/src/game"


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def main():
    checks = []

    def check(name, cond, detail=""):
        checks.append({"name": name, "pass": bool(cond), "detail": detail})
        if not cond:
            print(f"FAIL: {name} ({detail})", file=sys.stderr)

    audit = json.load(open(os.path.join(OUT_DIR, "six_women_pregate_audit.v1.json"), encoding="utf-8"))
    md_text = open(os.path.join(OUT_DIR, "SIX_WOMEN_PREGATE_AUDIT_v1.md"), encoding="utf-8").read()
    v433 = json.load(open(V433_REACH, encoding="utf-8"))

    six = ["riley", "amber", "sarah", "lily", "jess", "olivia"]
    check("rollout_order_exact", audit["rollout_order"] == six, str(audit["rollout_order"]))
    check("six_women_present", list(audit["women"].keys()) == six, str(list(audit["women"].keys())))
    check("anya_not_in_six", "anya" not in audit["women"])
    check("md_nonempty", len(md_text) > 3000, f"len={len(md_text)}")

    for w in six:
        wo = audit["women"][w]
        for gk in ("second", "home", "repair"):
            gs = wo["gates"][gk]
            exp_max = v433["policies"]["best_ind"]["gates"][w][gk]
            exp_can = v433["policies"]["canon_ind"]["gates"][w][gk]
            check(
                f"{w}_{gk}_max_matches_v433",
                abs(gs["canon_arrival"]["max"] - exp_max) < 1e-6,
                f"got={gs['canon_arrival']['max']} exp={exp_max}",
            )
            check(
                f"{w}_{gk}_canon_matches_v433",
                abs(gs["canon_arrival"]["canon"] - exp_can) < 1e-6,
                f"got={gs['canon_arrival']['canon']} exp={exp_can}",
            )
            rel = [s for s in wo["pre_gate_scenes"] if s["scene"] < gs["gate_scene"]]
            check(f"{w}_{gk}_count_matches", len(rel) == gs["pre_scene_count"])
            sum_live_max = round(sum(s["live_delta"]["max"] for s in rel), 1)
            check(
                f"{w}_{gk}_live_max_resum",
                abs(sum_live_max - gs["live_numbered_arrival"]["max"]) < 1e-6,
                f"got={sum_live_max} exp={gs['live_numbered_arrival']['max']}",
            )

    check("riley_first_after_anya", audit["rollout_order"][0] == "riley")
    check("riley_home_gap_8_5", audit["women"]["riley"]["gates"]["home"]["gap_at_max"] == 8.5)
    check("lily_home_canon_fails", not audit["women"]["lily"]["gates"]["home"]["live_reachable_at_canon"])
    check("olivia_repair_before_home", audit["women"]["olivia"]["gate_order"] == ["second", "repair", "home"])
    check("olivia_zero_live", audit["women"]["olivia"]["gates"]["home"]["live_numbered_arrival"]["max"] == 0)

    for fname, h in audit["staged_tree"]["file_sha256"].items():
        actual = sha256_file(os.path.join(STAGED_DIR, fname))
        check(f"staged_sha256_{fname}", actual == h, f"actual={actual[:12]} exp={h[:12]}")

    passed = sum(1 for c in checks if c["pass"])
    failed = len(checks) - passed
    out = {"total": len(checks), "passed": passed, "failed": failed, "checks": checks}
    with open(os.path.join(OUT_DIR, "verify_output.v1.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, indent=2)
        f.write("\n")

    print(f"Audit verification: {passed}/{len(checks)} passed, {failed} failed")
    sys.exit(0 if failed == 0 else 1)


if __name__ == "__main__":
    main()
