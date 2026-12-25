#!/usr/bin/env python3
"""Verify the WCD Riley pre-65 package (v3): the user's Dec 19, 2026 decisions, the user's legacy-beat
reversal ("Yeah get rid of the legacy beats", Dec 19, 2026, 2:39 PM CT), and Game Master's fixes."""
import hashlib, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
V1 = os.path.join(ROOT, "riley_pre65_v1")
V2 = os.path.join(ROOT, "riley_pre65_v2")
V433_REACH = "/workspace/research/wcd-scenes/v4.3.3/reachability_raw_v4_3_3.json"
CONTENT = "/workspace/act2_v11a_aff_sim/src/game/content.ts"
V1_SUMS_SHA = "d5edcdda59e13c17bef8972c27ade6db1762ff19ebbebd7b8b458650430be67e"
V2_SUMS_SHA = "1794552c9352c78a4595e412066f28bfc179597ea9c146f2d633da25c6f4809b"
REV = "Yeah get rid of the legacy beats"


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def main():
    checks = []

    def check(name, cond, detail=""):
        checks.append({"name": name, "pass": bool(cond), "detail": detail})
        if not cond:
            print(f"FAIL: {name} ({detail})", file=sys.stderr)

    J = lambda p: json.load(open(os.path.join(HERE, p), encoding="utf-8"))
    T = lambda p: open(os.path.join(HERE, p), encoding="utf-8").read()
    ledger = J("riley_affinity_ledger.v3.json")
    script = J("wcd_riley_pre65_script.v3.json")
    loc = J("loc/en.riley_pre65.v3.json")
    route_cov = J("route_coverage_v3.json")
    bt = J("bt_tests_baseline.v3.json")
    bo = J("build_output.v3.json")
    v433 = json.load(open(V433_REACH, encoding="utf-8"))
    v1loc = json.load(open(os.path.join(V1, "loc/en.riley_pre65.v1.json"), encoding="utf-8"))
    v2loc = json.load(open(os.path.join(V2, "loc/en.riley_pre65.v2.json"), encoding="utf-8"))
    v1script = json.load(open(os.path.join(V1, "wcd_riley_pre65_script.v1.json"), encoding="utf-8"))
    v2script = json.load(open(os.path.join(V2, "wcd_riley_pre65_script.v2.json"), encoding="utf-8"))
    handoff = T("BUG_TRIAGE_HANDOFF_riley_pre65_v3.md")
    readme = T("README_riley_pre65_v3.md")
    ledmd = T("RILEY_AFFINITY_LEDGER_v3.md")
    live = T("LIVE_NODE_PACKAGE_riley_pre65_v3.md")
    tests = T("tests/riley_pre65_bt.test.mjs")

    for tag, d, exp_n, exp_sha in (("v1", V1, 17, V1_SUMS_SHA), ("v2", V2, 20, V2_SUMS_SHA)):
        r = subprocess.run(["sha256sum", "-c", "SHA256SUMS"], cwd=d, capture_output=True, text=True)
        check(f"{tag}_sha256sums_verify", r.returncode == 0 and r.stdout.count(": OK") == exp_n, r.stdout[-200:] + r.stderr[-200:])
        check(f"{tag}_sha256sums_hash_unchanged", sha(os.path.join(d, "SHA256SUMS")) == exp_sha)
    check("no_partial_v2_1_folder", not os.path.exists(os.path.join(ROOT, "riley_pre65_v2_1")))
    left = [p for p in os.listdir(HERE) if re.search(r"[_ ]v2(\.|$)", p) and p not in ("apply_user_decisions_v2.py", "write_v2_docs.py")]
    check("no_v2_named_files_left", not left, str(left))

    A = ledger["arrival_at_65"]
    check("ledger_max_104_5", A["max"] == 104.5)
    check("ledger_canon_47_5", A["canon"] == 47.5)
    check("ledger_min_minus110", -110.0 in [v for k, v in A.items() if "min" in k], str(A))
    check("ledger_matches_v433_best", A["max"] == v433["policies"]["best_ind"]["gates"]["riley"]["home"])
    check("ledger_matches_v433_canon", A["canon"] == v433["policies"]["canon_ind"]["gates"]["riley"]["home"])
    check("ledger_9_scenes", len(ledger["scenes"]) == 9)
    check("ledger_zero_noshow_scenes", all(not s["no_show_penalty"] for s in ledger["scenes"]))
    check("ledger_no_kept_legacy_block", "legacy_riley_beats_kept" not in ledger)
    LR = ledger["legacy_riley_beats_removed"]
    check("ledger_legacy_removed_list", LR["removed"] == ["riley_2_true", "riley_2_bit", "riley_2_bail", "riley_return"])
    check("ledger_legacy_reversal_quoted", REV in LR["decision"])
    check("ledger_after_removal_clean", LR["arrival_at_65_after_removal"] == {"max": 104.5, "canon": 47.5, "min_constrained": -110.0})

    C = open(CONTENT, encoding="utf-8").read()
    for bid in ["riley_2_true", "riley_2_bit", "riley_2_bail"]:
        check(f"staged_today_still_has_{bid}", f'id: "{bid}",' in C)
    check("staged_today_still_has_riley_return", "  riley_return: {" in C)

    check("script_8_new_scenes", [s["scene"] for s in script["new_scenes"]] == [6, 11, 16, 23, 31, 32, 33, 34])
    check("script_scene_text_unchanged_vs_v1", [s["source_v42b"] for s in script["new_scenes"]] == [s["source_v42b"] for s in v1script["new_scenes"]])
    check("script_6_invites_approved", len(script["user_approved_invites"]) == 6 and all("USER-APPROVED" in i["status"] for i in script["user_approved_invites"]))
    check("script_no_pending_invites_key", "pending_user_approval_invites" not in script)
    check("script_4_user_decisions", len(script["user_decisions"]) == 4)
    u4 = [d for d in script["user_decisions"] if d["id"] == "U4"][0]
    check("script_u4_reversal", u4["answer"] == REV and u4.get("earlier_answer") == "Keep legacy Riley beats")
    check("script_legacy_removed", script["legacy_riley_beats"]["decision"] == REV and script["legacy_riley_beats"]["kept_unchanged"] == [])
    check("script_package_v3", script["package"] == "riley_pre65_v3")
    check("script_same_scenes_as_v2", script["new_scenes"] == v2script["new_scenes"])

    meta = loc["_meta"]
    keys = [k for k in loc if k != "_meta"]
    check("loc_249_keys", len(keys) == 249)
    check("loc_pending_empty", meta["pending_user_approval_keys"] == [] and meta["pending_user_approval_count"] == 0)
    check("loc_16_approved", len(meta["user_approved_invite_keys"]) == 16 and meta["user_approved_invite_keys"] == v1loc["_meta"]["pending_user_approval_keys"])
    check("loc_text_identical_to_v1", all(loc[k] == v1loc[k] for k in keys) and set(keys) == set(k for k in v1loc if k != "_meta"))
    check("loc_meta_unchanged_vs_v2_except_package", {k: v for k, v in meta.items() if k != "package"} == {k: v for k, v in v2loc["_meta"].items() if k != "package"})

    check("route_0_unreachable", len(route_cov["unreachable_nodes"]) == 0)
    check("route_0_orphans", len(route_cov["orphan_targets"]) == 0)
    check("route_0_noshow_edges", not route_cov["any_nonzero_noshow_edge"])
    check("route_both_ends_reachable", all(v > 0 for v in route_cov["end_hits"].values()))

    check("bt_0_mislabeled", len(bt["mislabeled"]) == 0, str(bt["mislabeled"]))
    check("bt_0_unlabeled", len(bt["unlabeled"]) == 0, str(bt["unlabeled"]))
    check("bt_all_red_fail_today", bt["red_now_expected"] == bt["red_now_failing"])
    check("bt_all_green_pass_today", bt["green_now_expected"] == bt["green_now_passing"])
    check("bt_staged_hashes_match_handoff", all(h in handoff for h in bt["stage_files_sha256"].values()))
    check("bt_build_tag", bt["build_tag"] == "rc7-act2-v11a")

    check("tests_strip_threads", "must be removed" in tests and 'for (const id of ["riley_2_true", "riley_2_bit", "riley_2_bail"])' in tests)
    check("tests_strip_riley_return_lines", "LINES.riley_return, undefined" in tests)
    check("tests_strip_activeStory", 'assert.notEqual(C.activeStory("riley", s), "riley_return")' in tests)
    check("tests_strip_burnout_promise", "burnout does not charge a pending legacy riley_return" in tests)
    check("tests_no_keep_legacy_checks", "keep their exact affinity" not in tests and "riley_return keeps +12 / -6" not in tests)
    check("tests_no_grandfather_migration", "grandfather (max(stored, 47.5))" not in tests)
    check("tests_policy_locked_turnaway", 'A2.RILEY_OLD_SAVE_POLICY, "turnaway"' in tests)
    check("tests_deadline_values_locked", "{ riley_wings: 7, riley_rooftop: 13, riley_wrigley: 19, riley_vip: 27 }" in tests)
    check("tests_sleep_expiry", "sleep-expiry" in tests)
    check("tests_no_stale_pending_release_gate_comment", "pending-user release gate" not in tests)

    check("handoff_strip_instruction", "**Remove** the legacy unnumbered Riley beats" in handoff and "**Keep** the legacy" not in handoff)
    for tok in ["delete the phone beats", "delete the `riley_return` node", 'return "riley_return";', "`OPEN_PROMISES` entry"]:
        check("handoff_strip_detail: " + tok[:30], tok in handoff)
    check("handoff_no_kept_legacy_text", "kept legacy" not in handoff)
    check("handoff_policy_locked", 'RILEY_OLD_SAVE_POLICY = "turnaway"' in handoff and "RILEY_OLD_SAVE_POLICY_PENDING_USER = false" in handoff)
    check("handoff_deadline_locked", "RILEY_PRE65_DEADLINE_PENDING_USER = false" in handoff)
    check("handoff_no_pending_flags_true", "PENDING_USER = true" not in handoff)
    check("handoff_every_test_must_pass", "every test must pass, with no exceptions" in handoff)
    check("handoff_n1_regex", "/^riley_wings(_\d+)?$/" in handoff)
    for q in ["Let the turn-away stand on old saves globally across Anya, Riley, and future women",
              "Use the estimated finish-by days for Riley's optional scenes: scene 6 by day 7, 11 by 13, 16 by 19, 23 by 27, with sleep-expiry",
              "Approve all six invite beats as written", "Keep legacy Riley beats", REV]:
        check("verbatim_in_handoff: " + q[:30], q in handoff)
        check("verbatim_in_readme: " + q[:30], q in readme)
    bad = r"\b(124\.5|122\.5|65\.5|31\.5|29\.5|-116)\b"
    for doc, t in (("readme", readme), ("handoff", handoff), ("ledger", ledmd)):
        check(f"{doc}_clean_arrival_numbers", "104.5" in t and "47.5" in t and "-110" in t)
        check(f"{doc}_no_legacy_numbers", not re.search(bad, t), str(re.findall(bad, t)))

    check("gm_fix2_passing_picks", "Passing picks at scene 2 (`riley_date`): `witty` (+11.5 canon), `flirt` (+7), `sigma` (+4), `deflect` (0)." in ledmd)
    check("gm_fix2_failing_picks", "Failing picks at scene 2: `empathetic` (-4), `direct` (-7), `aggressive` (-10)" in ledmd)
    check("gm_fix2_recovery_73", "best arrival at 65 is **+73.0**" in ledmd and "+83.0** at max" not in ledmd)
    check("gm_fix2_min_deflect", "| **Minimum (constrained)** | **-110** | Deflect (0) at 2 then" in ledmd)
    check("gm_cleanup_build_generated_fresh", bo["generated_at_local"] >= "2026-12-19 14:39", bo["generated_at_local"])
    check("gm_cleanup_live_node_34_label", "none (optional, chained after mandatory 33" in [l for l in live.splitlines() if l.startswith("| 34 |")][0] and not [l for l in live.splitlines() if l.startswith("| 34 |") and "never (mandatory" in l])

    check("changes_file_exists", os.path.exists(os.path.join(HERE, "CHANGES_riley_pre65_v3.md")))
    stale = []
    for p in os.listdir(HERE):
        if p.endswith(".md") and p != "CHANGES_riley_pre65_v3.md":
            t = T(p)
            if "PENDING USER APPROVAL" in t or "Release Blockers" in t:
                stale.append(p)
    check("no_stale_pending_markers_in_docs", not stale, str(stale))

    passed = sum(1 for c in checks if c["pass"])
    failed = len(checks) - passed
    out = {"total": len(checks), "passed": passed, "failed": failed, "checks": checks}
    with open(os.path.join(HERE, "verify_output.v3.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, indent=2)
        f.write("\n")
    print(f"Riley pre-65 v3 verification: {passed}/{len(checks)} passed, {failed} failed")
    sys.exit(0 if failed == 0 else 1)


if __name__ == "__main__":
    main()
