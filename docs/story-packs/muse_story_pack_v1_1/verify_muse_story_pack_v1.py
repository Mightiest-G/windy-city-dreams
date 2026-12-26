#!/usr/bin/env python3
"""Verify muse_story_pack_v1: JSON validity, math consistency, canon quotes, zero cross-game leakage, SHA256SUMS."""
import json, os, re, sys, hashlib, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
SHA = "e0deed0ad070c01a47498d65953392c499b62b60"
res = []
def check(name, ok, detail=""):
    res.append((name, bool(ok), detail)); print(("PASS " if ok else "FAIL ") + name + (f" — {detail}" if detail else ""))

jsons = sorted(f for f in os.listdir(HERE) if f.endswith(".json"))
mds = sorted(f for f in os.listdir(HERE) if f.endswith(".md"))
data = {}
for f in jsons:
    try: data[f] = json.load(open(os.path.join(HERE, f))); check(f"json_valid:{f}", True)
    except Exception as e: check(f"json_valid:{f}", False, str(e))
expected = ["01_missing_first_dates.v1.json","02_dream_floors_story_spec.v1.json","03_291_beats_alignment.v1.json","04_amber_pre83_cleanup.v1.json","05_three_skipped_beats.v1.json"]
check("all_five_json_present", all(e in data for e in expected))
for e in ["README_muse_story_pack_v1.md","01_MISSING_FIRST_DATES_v1.md","02_DREAM_FLOORS_STORY_SPEC_v1.md","03_291_BEATS_ALIGNMENT_v1.md","04_AMBER_PRE83_CLEANUP_v1.md","05_THREE_SKIPPED_BEATS_v1.md"]:
    check(f"md_present:{e}", e in mds)

for f, d in data.items():
    check(f"repo_commit:{f}", d.get("repo_commit") == SHA, str(d.get("repo_commit")))
    check(f"game_wcd:{f}", d.get("game") == "Windy City Dreams")
readme = open(os.path.join(HERE, "README_muse_story_pack_v1.md")).read()
check("readme_commit", SHA in readme)

# cross-game leakage
leak_terms = ["rich integrity","rich-integrity","rich_integrity","creamy","cream y","digital delta","digitaldelta","milky","erica","apothecary","walter","warden campbell","pusher s","trippy"]
for f in jsons + mds:
    t = open(os.path.join(HERE, f)).read().lower()
    hits = [x for x in leak_terms if x in t]
    check(f"no_leak:{f}", not hits, ",".join(hits))

# canon originals unchanged
for p, h in [("/workspace/repos/WindyCityDreams/docs/WCD_Story_Beats.txt","b75b66b2f853bb75d7755d18a62bdc8d7252c31de089c39623a94cf5a029c1ee"),
             ("/workspace/repos/WindyCityDreams/docs/WCD_Story_Prose.txt","5413111d1e2e7a21be141364ee02138633087a2a701796481325df49a890a0c0")]:
    check("original_unchanged:" + os.path.basename(p), hashlib.sha256(open(p,"rb").read()).hexdigest() == h)
clone = "/workspace/research/wcd-scenes/_ref_windy_city_dreams_repo"
try:
    head = subprocess.run(["git","-C",clone,"rev-parse","HEAD"],capture_output=True,text=True).stdout.strip()
    dirty = subprocess.run(["git","-C",clone,"status","--porcelain"],capture_output=True,text=True).stdout.strip()
    check("clone_head_matches", head == SHA, head); check("clone_clean", dirty == "", dirty[:80])
except Exception as e: check("clone_head_matches", False, str(e))

def norm(t): return t.replace(',"','."').replace(",'",".'").replace('\u2019',"'").replace('\u2018',"'").replace('\u201c','"').replace('\u201d','"').replace('\u2014','-').strip()
P = norm(open("/workspace/repos/WindyCityDreams/docs/WCD_Story_Prose.txt").read())
def walk(o, acc, adapted):
    if isinstance(o, dict):
        if isinstance(o.get("text"), str):
            if o.get("prov") == "verbatim" or str(o.get("src","")).startswith("PROSE"): acc.append(o)
            if o.get("prov") == "adapted" or o.get("src") == "ADAPTED": adapted.append(o)
        for v in o.values(): walk(v, acc, adapted)
    elif isinstance(o, list):
        for v in o: walk(v, acc, adapted)
for f in expected:
    acc, ad = [], []
    walk(data[f], acc, ad)
    bad = [a for a in acc if norm(a["text"]) not in P]
    check(f"verbatim_in_prose:{f}", not bad, f"{len(acc)} verbatim checked" + (f"; bad: {bad[0]['text'][:60]}" if bad else ""))
    if f in ("01_missing_first_dates.v1.json","04_amber_pre83_cleanup.v1.json"):
        # v1.1: every ADAPTED entry must carry an explicit pending-approval flag on the entry itself.
        unflag = [a for a in ad if not (a.get("approval_status") == "PENDING USER APPROVAL" or a.get("approval") == "PENDING USER APPROVAL") or a.get("pending_user_approval") is False]
        check(f"adapted_flagged_pending:{f}", len(ad) > 0 and not unflag, f"{len(ad)} adapted entries, {len(unflag)} without explicit pending flag" + (f"; first: {json.dumps(unflag[0], ensure_ascii=False)[:80]}" if unflag else ""))

WHEEL = {10,7,4,0,-4,-7,-10}
def wheels(o, out):
    if isinstance(o, dict):
        if isinstance(o.get("options"), list) and len(o["options"]) == 7 and all(isinstance(x, dict) and "flavor" in x for x in o["options"]): out.append(o)
        for v in o.values(): wheels(v, out)
    elif isinstance(o, list):
        for v in o: wheels(v, out)
for f in ["01_missing_first_dates.v1.json","04_amber_pre83_cleanup.v1.json"]:
    ws = []; wheels(data[f], ws)
    ok = True; notes = []
    for w in ws:
        vals = set()
        for x in w["options"]:
            v = x.get("raw", x.get("score")); vals.add(v)
        if len(w["options"]) != 7 or not vals <= WHEEL: ok = False; notes.append(str(sorted(vals, key=lambda z: (z is None, z))))
    check(f"wheels_raw_ladder:{f}", ok and ws, f"{len(ws)} wheels " + "; ".join(notes))

# 01
d = data["01_missing_first_dates.v1.json"]
check("01_scenes_4_5_10_30", [s["scene"] for s in d["scenes"]] == [4,5,10,30])
check("01_status", d["summary"] == {"anya_4":"missing","jess_5":"partial","sarah_10":"partial","olivia_30":"missing"})

# 03
d = data["03_291_beats_alignment.v1.json"]
S = d["scenes"]
check("03_293_scenes", len(S) == 293 and [s["scene"] for s in S] == list(range(1,294)))
from collections import Counter
cnt = Counter(s["status"] for s in S)
check("03_counts_match", dict(cnt) == {k:v for k,v in d["counts"].items() if v}, f"{dict(cnt)}")
check("03_total_293", sum(d["counts"].values()) == 293)
badmap = [s for s in S if not ((s["scene"]==184 and s["beat"] is None) or (s["scene"]<=183 and s["beat"]==s["scene"]) or (s["scene"]>=185 and s["beat"]==s["scene"]-1))]
check("03_beat_mapping", not badmap)
by = {s["scene"]: s for s in S}
check("03_scene_184_lily", "Lily" in by[184]["title"])
check("03_scene_192_jess", "Jess" in by[192]["title"] and "cleared" in by[192]["title"])
check("03_diner_scene_221", "Diner" in by[221]["title"] and "milkshake" in by[221]["title"] and by[221]["beat"] == 220)
check("03_missing_list", sorted(s["scene"] for s in S if s["status"]=="missing") == [4,30,44,45])
for k, L in d["lists"].items():
    check(f"03_list_{k}", sorted(L) == sorted(s["scene"] for s in S if s["status"] == k))

# 04
a = data["04_amber_pre83_cleanup.v1.json"]
led = a["ledger_before_83"]
check("04_ledger_scenes", [r["scene"] for r in led] == [7,12,17,28,50,57,78])
for key in ["min","canon","max"]:
    run = 0; ok = True
    for r in led:
        run += r["delta"][key]
        if run != r["cumulative_after"][key]: ok = False
    check(f"04_cumulative_{key}", ok and run == a["arrival_at_83"][key], f"arrival {run}")
check("04_arrival_matches_audit", a["arrival_at_83"] == a["audit_arrival_at_83"] == {"min":-135,"canon":50,"max":110})
check("04_canon_clears_home_gate", a["arrival_at_83"]["canon"] >= 20)
check("04_old_save_turnaway", a["decisions"]["old_save_policy"]["value"] == "turnaway" and a["decisions"]["old_save_policy"]["pending_user"] is False)
check("04_deadlines_pending", "PENDING" in a["decisions"]["deadlines"]["status"])
check("04_legacy_pending", "PENDING" in a["decisions"]["legacy_strip"]["status"])
import re as _re
for node, pat in a["grokScene_patterns"].items():
    rx = _re.compile(pat.strip('/'))
    check(f"04_grokScene:{node}", rx.match(node) and rx.match(node+"_2") and not rx.match(node+"_invite"))

# 05
s5 = data["05_three_skipped_beats.v1.json"]
check("05_beats_43_44_45", s5["identification"]["beats"] == [43,44,45])
check("05_line_counts", [len(r["lines"]) for r in s5["resolution"]] == [32,25,4,26], str([len(r["lines"]) for r in s5["resolution"]]))


# v1.1 approval-hygiene and definition checks
a4 = data["04_amber_pre83_cleanup.v1.json"]
cv = [x for x in a4["scenes"] if x["scene"]==28][0]["continuity_variants"]
check("04_continuity_variants_flagged", len(cv)==2 and all(v.get("approval_status")=="PENDING USER APPROVAL" and v.get("pending_user_approval") is True for v in cv))
m4 = open(os.path.join(HERE,"04_AMBER_PRE83_CLEANUP_v1.md")).read()
check("04_md_continuity_variants_shown", all(v["text"] in m4 for v in cv) and "continuity variants" in m4)
check("04_md_open_decisions_continuity", "Open user decisions" in m4 and "continuity variants" in m4.split("Open user decisions",1)[1])
rd = open(os.path.join(HERE,"README_muse_story_pack_v1.md")).read()
check("readme_continuity_variants_listed", "continuity variants" in rd.split("## Open user decisions",1)[1])
check("readme_scene12_decline_listed", "12 decline" in rd and "I can't make the dinner." in rd)
for fn in ["README_muse_story_pack_v1.md","01_MISSING_FIRST_DATES_v1.md","04_AMBER_PRE83_CLEANUP_v1.md"]:
    check("canon_pick_definition:"+fn, "prose-story path" in open(os.path.join(HERE,fn)).read())

# SHA256SUMS
sp = os.path.join(HERE, "SHA256SUMS")
if os.path.exists(sp) and "--no-sums" not in sys.argv:
    ok = True; n = 0
    for line in open(sp):
        h, fn = line.split(None, 1); fn = fn.strip().lstrip("*")
        n += 1
        if hashlib.sha256(open(os.path.join(HERE, fn),"rb").read()).hexdigest() != h: ok = False
    check("sha256sums", ok, f"{n} files")
else:
    print("SKIP sha256sums (not written yet or --no-sums)")
fails = [r for r in res if not r[1]]
print(f"\n{len(res)-len(fails)}/{len(res)} checks passed")
sys.exit(1 if fails else 0)

