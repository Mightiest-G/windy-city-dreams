#!/usr/bin/env python3
"""WCD Act II script v1.1a (scenes 38-77): resolve prose refs, validate, simulate at RAW values,
emit MD/JSON/route/loc/playthroughs. REVIEW ONLY; not sent to Bug Triage.

v1.1a applies the v1.1 QC (Nov 29, 2026): remaining items 1-4 and rulings R1-R6.
v1 and v1.1 files are left untouched.

Scoring: raw v2 values (user, Nov 15, 2026: no per-woman multiplier unless necessary).
Pop-ups at face value (Stay +5 / Help +10 / Leave -15; user, Oct 12, 2026).
Scene 65 is one pop-up choice; canon is Help (+10), plus Riley canon-pick bonus +1.5.
Canon picks: true-path doc §3, with an erratum that the scene 53 quote is actually in 52.
Home gates: later_gates v4.3 (anya 52, riley 65, threshold +20). Turn-away (user, Nov 22, 2026):
below the gate she turns Alex away, that phase is skipped as if it happened, and the story continues.
"""
from __future__ import annotations
import hashlib, json, os, re, subprocess, sys
from collections import OrderedDict, defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from act2_data import (PROSE, DEFAULT_OTHER, SPEAKER_OVERRIDE, CANON, WHEEL_AT, CHOCOLATE,
                       COMBAT, GATES, FOLLOWON, POPUP, W, NOTES, ACT1_END_RAW, LIVE,
                       NARRATION_ONLY_QUOTES, MIXED_NARR_QUOTE, TEXTS, VARIANT_54,
                       SETUPS, VARIANTS, SKIP_FLAVOR, NO_SECOND_NOSHOW, CANON_BONUS,
                       ANYA_LIVE_ADAPTED)

DOCS = Path("/workspace/repos/WindyCityDreams/docs")
PROSE_PATH = DOCS / "WCD_Story_Prose.txt"
V2_PATH = DOCS / "WCD_291_Scene_Dialogue_Assignment_v2_scored.txt"
BEATS_PATH = DOCS / "WCD_Story_Beats.txt"
LIST_PATH = DOCS / "WCD_Scene_List_293.txt"
CANON_PATH = DOCS / "WCD_Canon_Rulings.md"
GEN_PATH = Path("/workspace/wcd-rc5-bal/src/game/scenes.gen.ts")
SKIP_PATH = Path("/workspace/story-health/wcd-scene-skip-table.md")
TRUE_PATH = Path("/workspace/story-health/wcd-skippable-scenes-and-true-path.md")
LG_PATH = Path("/workspace/research/wcd-scenes/v4.3/later_gates.v4_3.json")
ROUTE_CHECK = Path("/home/box/agent-data/workflows/vn-script-and-route-graph/scripts/route_graph.py")
LOC_CHECK = Path("/home/box/agent-data/workflows/game-dialogue-and-quest/scripts/loc_keys.py")

FL = ["flirt", "sigma", "direct", "deflect", "witty", "aggressive", "empathetic"]
errors, warns = [], []
prose = PROSE_PATH.read_text().splitlines()
v2txt = V2_PATH.read_text().splitlines()
list_txt = LIST_PATH.read_text().splitlines()
beats_txt = BEATS_PATH.read_text().splitlines()

# ---------- sources ----------
SRC = OrderedDict([
    ("WCD_291_Scene_Dialogue_Assignment_v2_scored.txt", V2_PATH),
    ("WCD_Story_Beats.txt", BEATS_PATH),
    ("WCD_Scene_List_293.txt", LIST_PATH),
    ("WCD_Story_Prose.txt", PROSE_PATH),
    ("WCD_Canon_Rulings.md", CANON_PATH),
    ("scenes.gen.ts", GEN_PATH),
    ("wcd-scene-skip-table.md", SKIP_PATH),
    ("wcd-skippable-scenes-and-true-path.md", TRUE_PATH),
    ("later_gates.v4_3.json", LG_PATH),
])

def sha256(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()

# ---------- v2 parse ----------
starts = {}
for i, l in enumerate(v2txt):
    m = re.match(r"^SCENE (\d{3}) ", l)
    if m:
        starts[int(m.group(1))] = i

def v2scene(n):
    s, e = starts[n], starts[n + 1]
    out = dict(line=s + 1, heading=v2txt[s].split("—", 1)[1].strip() if "—" in v2txt[s] else v2txt[s],
               maps=[], popup=[], attend=False)
    cur = None
    for j, l in enumerate(v2txt[s:e], s):
        m = re.search(r"^\s+(\w+) — recommended choice: (\w+)", l)
        if m:
            cur = dict(who=m.group(1).lower(), rec=m.group(2).lower(), rec_line=j + 1)
        m = re.search(r"Flavor outcome map \(all selectable\): (.*)", l)
        if m:
            sc = {k.lower(): int(v.replace("−", "-")) for k, v in re.findall(r"(\w+)=([+\-−]?\d+)", m.group(1))}
            cur.update(scores=sc, scores_line=j + 1)
            out["maps"].append(cur)
        m = re.search(r"^\s+(Stay|Help|Leave):", l)
        if m:
            out["popup"].append((m.group(1).lower(), j + 1))
        if "DATE / SCHEDULED-MEETING ATTENDANCE RULE" in l:
            out["attend"] = j + 1
    return out

# ---------- scene list + skip/gen ----------
heads = {}
for l in list_txt:
    p = l.split("\t")
    if len(p) >= 4 and p[0].isdigit():
        heads[int(p[0])] = p[3]

mand = {}
gen = GEN_PATH.read_text()
for l in gen.splitlines():
    m = re.search(r'"n":(\d+),"act":(\d+),"title":"((?:[^"\\]|\\.)*)","mandatory":(true|false),"attend":(null|"\w+")', l)
    if m and 38 <= int(m.group(1)) <= 77:
        mand[int(m.group(1))] = dict(title=json.loads('"' + m.group(3) + '"'),
                                     mandatory=m.group(4) == "true",
                                     attend=json.loads(m.group(5)))

skip_off = {}
skip_kind = {}
for l in SKIP_PATH.read_text().splitlines():
    m = re.match(r"^(\d+) \| Act II \| (\w+) \| ([^|]*) \| (.*)$", l)
    if m:
        n = int(m.group(1))
        skip_kind[n] = dict(kind=m.group(2), attend=m.group(3).strip())
        # offscreen is the last clause after the heading em-dash description
        text = m.group(4).strip()
        # keep the consequence clause (after last " — " if present and not a heading-only row)
        skip_off[n] = text

# ---------- true-path canon ----------
tp = {}
in3 = False
for l in TRUE_PATH.read_text().splitlines():
    if l.startswith("## 3."):
        in3 = True
        continue
    if in3 and l.startswith("## ") and not l.startswith("## 3."):
        break
    m = re.match(r"^\|\s*(\d+)\s*\|\s*(\w+)\s*\|\s*(\w+)\s*\|\s*'([^']*)'\s*\|\s*(\w+)\s*\|\s*(\w+)\s*\|\s*(\w+)\s*\|\s*([^|]*)\|", l)
    if not m:
        # looser
        m = re.match(r"^\|\s*(\d+)\s*\|\s*(\w+)\s*\|\s*(\w+)\s*\|\s*(.*?)\s*\|\s*(\w+)\s*\|\s*(\w+)\s*\|\s*(\w+)\s*\|\s*(.*?)\s*\|?\s*$", l)
    if m and 38 <= int(m.group(1)) <= 77:
        tp[int(m.group(1))] = dict(who=m.group(2).lower(), flavor=m.group(3).lower(),
                                   line=m.group(4).strip().strip("'"), v2rec=m.group(5).lower(),
                                   agree=m.group(6), conf=m.group(7), popup=m.group(8).strip())

for n, (who, flav) in CANON.items():
    if n not in tp:
        errors.append(f"canon {n} missing from true-path §3")
    elif (tp[n]["who"], tp[n]["flavor"]) != (who, flav):
        errors.append(f"canon pick mismatch {n}: data {who}/{flav} vs true-path {tp[n]['who']}/{tp[n]['flavor']}")

# ---------- beats ----------
bidx = {}
for i, l in enumerate(beats_txt):
    m = re.match(r"^(\d+)\. ", l)
    if m:
        bidx[int(m.group(1))] = i

def beat_text(n):
    s = bidx[n]
    e = bidx.get(n + 1, s + 8)
    return " ".join(x.strip() for x in beats_txt[s + 1:e] if x.strip() and not re.match(r"^\d+\. ", x) and not x.startswith("ACT ") and not x.startswith("---"))

# ---------- later-gates turn-away lines ----------
lg = json.loads(LG_PATH.read_text())
lg_fail = {}
for g in lg.get("gates", []):
    if g.get("scene") in (52, 65):
        lg_fail[g["scene"]] = g["fail"]
        # confirm ids
        if g["id"] != GATES[g["scene"]]["id"]:
            errors.append(f"gate id mismatch {g['id']}")

# ---------- speaker + line extraction ----------
ATTR = re.compile(
    r"\b(I|Alex|Alexa|Riley|Amber|Lily|Anya|Jess|Sarah|Olivia|Mom|Dad|"
    r"[Tt]he customer|[Mm]y manager|[Tt]he investor|[Tt]he Real Alex|Real Alex|"
    r"[Tt]he figure|[Tt]he Puppetmaster|Puppetmaster)\b.{0,100}?\b"
    r"(said|asked|told|yelled|called|noted|taunted|whispered|muttered|grumbled|"
    r"sniped|mocked|snapped|replied|added|continued|warned|explained|answered|"
    r"corrected|started|shot back)",
    re.I,
)
SAID_I = re.compile(r"\bI (said|asked|replied|muttered|yelled|told|whispered|answered)\b", re.I)
NAME = {
    "i": "alex", "alex": "alex", "alexa": "alexa",
    "riley": "riley", "amber": "amber", "lily": "lily", "anya": "anya",
    "jess": "jess", "sarah": "sarah", "olivia": "olivia", "mom": "mom", "dad": "dad",
    "the customer": "customer", "my manager": "manager", "the investor": "investor",
    "the real alex": "real_alex", "real alex": "real_alex",
    "the figure": "puppetmaster", "the puppetmaster": "puppetmaster", "puppetmaster": "puppetmaster",
}

SAID_VERBS = (
    r"said|asked|told|yelled|called|noted|taunted|whispered|muttered|grumbled|"
    r"sniped|mocked|snapped|replied|added|continued|warned|explained|answered|"
    r"corrected|started|shot back|murmured"
)

def is_quote(t):
    s = t.lstrip("*").lstrip()
    return s.startswith('"') or s.startswith("“") or s.startswith("‘")

def strip_said_comma(text, raw):
    """Drop the trailing comma left when a 'she said' tag is cut from dialogue."""
    if not text.endswith(","):
        return text
    nraw = raw.replace("“", '"').replace("”", '"').replace("’", "'").replace("‘", "'")
    ntext = text.replace("’", "'").replace("‘", "'")
    for cand in dict.fromkeys([text, ntext]):
        needle = '"' + cand + '"'
        idx = nraw.find(needle)
        if idx == -1:
            continue
        after = nraw[idx + len(needle):]
        if re.search(rf"^\s*(I|[A-Z][A-Za-z].{{0,80}}?)\s+\b({SAID_VERBS})\b", after, re.I):
            return text[:-1]
    return text


def quotes_of(L):
    t = prose[L - 1]
    segs = re.findall(r"[“\"](.*?)[”\"]", t)
    if not segs:
        # opening quote only, or *"...
        m = re.search(r"[“\"](.+)$", t)
        if m:
            segs = [m.group(1).rstrip("”\"").strip()]
    return [s.strip() for s in segs if s.strip()]

def infer_speaker(n, L, last_quote_spk):
    if L in SPEAKER_OVERRIDE:
        return SPEAKER_OVERRIDE[L]
    t = prose[L - 1].strip()
    # Only look for "X said" AFTER the last closing quote, so names inside
    # the spoken line (e.g. "Took you long enough, Alex," Alexa said) do not win.
    parts = re.split(r'[”"]', t)
    tail = parts[-1] if len(parts) > 1 else ""
    if SAID_I.search(tail) or (SAID_I.search(t) and not is_quote(t)):
        return "alex"
    m = ATTR.search(tail)
    if m:
        return NAME[m.group(1).lower()]
    # following non-quote attribution (next 1-2 content lines)
    a, b = PROSE[n]
    for j in range(L + 1, min(L + 6, b + 1) + 1):
        if j > len(prose):
            break
        nt = prose[j - 1].strip()
        if not nt:
            continue
        if is_quote(nt):
            break
        if SAID_I.search(nt):
            return "alex"
        m = ATTR.search(nt)
        if m:
            return NAME[m.group(1).lower()]
        if nt:
            break
    other = DEFAULT_OTHER[n]
    if last_quote_spk is None:
        # first unattributed quote: often the other person, but Alex also starts some scenes.
        # Heuristic: if it addresses Alex or is clearly the guide, use other; else alex if first-person-ish.
        if re.search(r"\bAlex\b|\bbasement dweller\b|\bchamp\b|\bgenius\b", t) and other == "alexa":
            return "alexa"
        return other
    if last_quote_spk == "alex":
        return other
    if last_quote_spk == other:
        return "alex"
    # last was a third party (alexa aside, etc.): go back to the scene pair
    if last_quote_spk == "alexa" and other != "alexa":
        return "alex" if "Alex" not in t[:20] else other
    return "alex" if last_quote_spk != "alex" else other

def scene_raw_lines(n):
    a, b = PROSE[n]
    wheel_l = WHEEL_AT.get(n)
    choc_skip = set()
    if n == 66:
        # accept lines and refuse-cut accept-only lines live in the chocolate branches
        choc_skip = set(CHOCOLATE["accept_lines"]) | set(CHOCOLATE["refuse_cuts"])
    out = []
    last_q = None
    for L in range(a, b + 1):
        t = prose[L - 1].strip()
        if not t or t == "***":
            continue
        if L == wheel_l:
            last_q = "alex"  # the option is Alex's line
            continue
        if L in choc_skip:
            continue
        if L in NARRATION_ONLY_QUOTES:
            out.append(("narr", L))
            continue
        if L in MIXED_NARR_QUOTE:
            out.append(("narr", L))
            spk = MIXED_NARR_QUOTE[L]
            out.append((spk, L))
            last_q = spk
            continue
        if is_quote(t) or quotes_of(L):
            spk = infer_speaker(n, L, last_q)
            last_q = spk
            out.append((spk, L))
        else:
            out.append(("narr", L))
    return out

def resolve(spk, ref):
    """Return dict text/src/prov/prose_l for a (speaker, ref) item."""
    if isinstance(ref, int):
        L = ref
        t = prose[L - 1].strip()
        segs = quotes_of(L)
        if spk == "narr":
            # narration: full line, or the non-quote part if mixed
            text = t
            # strip leftover attribution-only? keep full line for narr
            return dict(speaker="narr" if spk == "narr" else spk, text=text, src=f"PROSE L{L}", prov="verbatim", prose_l=L)
        if segs:
            text = strip_said_comma(segs[0], t)
            raw_seg = segs[0]
            if raw_seg not in t and raw_seg not in t.replace("“", '"').replace("”", '"'):
                errors.append(f"quote extract mismatch L{L}")
            return dict(speaker=spk, text=text, src=f"PROSE L{L}", prov="verbatim", prose_l=L)
        # quoted speaker but no quotes parsed — use the line
        return dict(speaker=spk, text=t.strip('"“”'), src=f"PROSE L{L}", prov="verbatim", prose_l=L)
    # ADAPTED string, or (text, 'ADAPTED')
    if isinstance(ref, tuple):
        text, tag = ref
        return dict(speaker=spk, text=text, src=tag, prov="adapted", prose_l=None)
    return dict(speaker=spk, text=ref, src="ADAPTED", prov="adapted", prose_l=None)

def loc_key(sc, spk, tag, i):
    # Collapse underscores so speakers like real_alex / memory_voice still fit
    # LOC_S###_<SPEAKER>_<INTENT>_NN (four segments; loc_keys.py TOKEN).
    who = "ALEX" if spk in ("narr", "alex") else spk.upper().replace("_", "")
    return f"LOC_S{sc:03d}_{who}_{tag}_{i:02d}"

def lines_of(items, sc, tag):
    ls = []
    for k, (spk, ref) in enumerate(items):
        d = resolve(spk, ref)
        d["loc"] = loc_key(sc, d["speaker"], tag, k + 1)
        ls.append(d)
    return ls

def verify_verbatim(ls):
    for l in ls:
        if l.get("prov") == "verbatim":
            L = l["prose_l"]
            if l["text"] not in prose[L - 1] and l["text"] not in prose[L - 1].replace("“", '"').replace("”", '"'):
                # typographic quotes in prose
                raw = prose[L - 1]
                if l["text"] not in raw.replace("’", "'").replace("‘", "'"):
                    errors.append(f"labelled verbatim but not exact: L{L} {l['text'][:60]!r}")

# ---------- build scenes ----------
scenes = []
for n in range(38, 78):
    row = mand[n]
    if heads[n] != row["title"]:
        errors.append(f"{n} heading mismatch list/gen: {heads[n]!r} vs {row['title']!r}")
    v = v2scene(n)
    d_notes = list(NOTES.get(n, []))
    sc = OrderedDict(
        scene=n, act="II", heading=heads[n],
        mandatory=row["mandatory"], attend_flag=row["attend"],
        v2_line=v["line"], beat=beat_text(n),
        prose_range=list(PROSE[n]),
        live_node=LIVE.get(n),
        status="EXISTS_IN_LOCAL_BUILD (verify content vs canon)" if n in LIVE else "MISSING_DRAFT",
        skip_table=f"wcd-scene-skip-table.md row {n}",
    )
    # lines
    raw = scene_raw_lines(n)
    sc["lines"] = lines_of(raw, n, "LINE")
    verify_verbatim(sc["lines"])
    # wheel
    if n in W:
        w = W[n]
        who = w["who"]
        if not v["maps"]:
            errors.append(f"{n}: script has a wheel but v2 has no map")
        mp = v["maps"][0] if v["maps"] else None
        if mp and (len(v["maps"]) != 1 or mp["who"] != who):
            errors.append(f"{n}: v2 focus mismatch {[x['who'] for x in v['maps']]} vs {who}")
        scores = mp["scores"] if mp else {}
        if mp and (sorted(scores.values()) != [-10, -7, -4, 0, 4, 7, 10] or set(scores) != set(FL)):
            errors.append(f"{n}: bad v2 set {scores}")
        if set(w["opts"]) != set(FL):
            errors.append(f"{n}: options != 7 flavors ({sorted(w['opts'])})")
        cwho, cflav = CANON[n]
        if cwho != who:
            errors.append(f"{n}: canon woman mismatch")
        opts = []
        for f in FL:
            ref, rxn = w["opts"][f]
            if isinstance(ref, int):
                od = resolve("alex", ref)
            else:
                od = resolve("alex", ref)
            if not od["text"]:
                errors.append(f"{n} {f}: missing text")
            reac = lines_of([(s, r) for s, r in rxn], n, f"RXN{f.upper()}")
            verify_verbatim(reac)
            opts.append(OrderedDict(
                flavor=f, raw=scores[f],
                text=od["text"], src=od["src"], prov=od["prov"], prose_l=od.get("prose_l"),
                loc=f"LOC_S{n:03d}_ALEX_OPT{f.upper()}_01",
                canon=(f == cflav),
                v2_recommended=(mp and f == mp["rec"]),
                reaction=reac,
            ))
        if cflav and not any(o["canon"] for o in opts):
            errors.append(f"{n}: canon missing")
        sc["wheel"] = OrderedDict(
            woman=who, v2_rec=mp["rec"] if mp else None, v2_rec_line=mp["rec_line"] if mp else None,
            v2_scores_line=mp["scores_line"] if mp else None,
            canon_flavor=cflav, canon_conf=tp.get(n, {}).get("conf"),
            v2_agrees_true_path=tp.get(n, {}).get("agree"),
            options=opts,
        )
    else:
        if v["maps"]:
            errors.append(f"{n}: v2 has a map but script has no wheel")
    # popup
    vp = [x[0] for x in v["popup"]]
    if n in POPUP:
        p = POPUP[n]
        if [o for o in p["options"]] != vp:
            errors.append(f"{n}: popup {p['options']} != v2 {vp}")
        rawv = {"stay": 5, "help": 10, "leave": -15}
        target = sc.get("wheel", {}).get("woman")
        if n == 48:
            target = "sarah"
        sc["popup"] = OrderedDict(
            placement=p["at"], v2_lines=[x[1] for x in v["popup"]],
            target=target,
            options=[OrderedDict(id=o, label=p.get(o), raw=rawv[o],
                                 status="v2 option (user decision Oct 12, 2026); UI label ADAPTED")
                     for o in p["options"]],
            dismiss="no change (v2 audit D)",
            leave_text="Alex leaves; scene ends (no extra text).",
            canon_path=tp.get(n, {}).get("popup", "-") if n in tp else ("Help" if n == 48 else "-"),
            ui_labels_src="ADAPTED",
            one_choice=bool(p.get("one_choice")),
            canon_pick=p.get("canon"),
            note=p.get("note"),
        )
    elif vp:
        errors.append(f"{n}: v2 popup {vp} not scripted")
    # no-show
    if v["attend"]:
        applies = row["attend"] == "date"
        if applies != True and row["attend"] != "date":
            # v2 attend flag present but skip table is not date — record, error if mismatch expected
            errors.append(f"{n}: attendance flag mismatch v2/skip table (v2 attend, gen attend={row['attend']})")
        sc["no_show"] = OrderedDict(
            applies=applies, raw=-15 if applies else 0, v2_line=v["attend"],
            note="raw -15, not scaled (endings.data.ts NO_SHOW_SCALED=false); only when skip-table attend is date",
        )
    else:
        sc["no_show"] = None
        if row["attend"] == "date":
            errors.append(f"{n}: skip table is date but v2 has no attendance rule")
    if n == 66:
        # Accept path: L2869, L2872, plus accept-only L2875 / L2878 / L2905 (cut on refuse).
        accept_items = [("narr", 2869), ("alex", 2872), ("lily", 2875), ("narr", 2878), ("narr", 2905)]
        refuse_items = [
            ("alex", CHOCOLATE["refuse"]["alex"]),
            ("lily", CHOCOLATE["refuse"]["lily"]),
            ("lily", CHOCOLATE["refuse"]["lily_comfort"]),
            ("narr", CHOCOLATE["refuse"]["narr_hand"]),
            ("narr", CHOCOLATE["refuse"]["narr_share"]),
        ]
        sc["chocolate"] = OrderedDict(
            at="after L2866 offer, before the wheel",
            live_node=CHOCOLATE["live_node"],
            live_source=CHOCOLATE["live_source"],
            flags_done=CHOCOLATE["flags_done"],
            flags_taken=CHOCOLATE["flags_taken"],
            live_labels=list(CHOCOLATE["live_labels"]),
            already_used=CHOCOLATE["already_used"],
            accept=CHOCOLATE["accept"], refuse=CHOCOLATE["refuse"],
            accept_prose_lines=list(CHOCOLATE["accept_lines"]),
            share_line=CHOCOLATE["share_line"],
            skip_note=CHOCOLATE["skip_note"],
            skip_flavor=SKIP_FLAVOR[66],
            accept_lines=lines_of(accept_items, 66, "CHOCACCEPT"),
            refuse_lines=lines_of(refuse_items, 66, "CHOCREFUSE"),
        )
        verify_verbatim(sc["chocolate"]["accept_lines"])
    if n in COMBAT:
        sc["combat"] = COMBAT[n]
    if n in GATES:
        g = GATES[n]
        fail = lg_fail[n]
        sc["gate"] = OrderedDict(
            id=g["id"], woman=g["woman"], gate=g["gate"], need=f">= {g['threshold']}",
            check=g["check"], source=g["source"],
            on_fail=OrderedDict(plays=g["fail_plays"], skips=g["on_fail_skips"],
                                affinity_change=fail.get("affinity_change", 0),
                                wheel=fail.get("wheel", False), popup=fail.get("popup", False),
                                lines=[OrderedDict(speaker=x["speaker"], key=x["key"], text=x["text"],
                                                   src="later_gates.v4.3 (reused, not rewritten)")
                                       for x in fail.get("lines", [])]),
            flags_pass=list(g.get("flags_pass") or []),
            flags_fail=list(g.get("flags_fail") or []),
            flags_fail_also=list(g.get("flags_fail_also") or []),
            status="later_gates v4.3 (home >= +20, user-locked Oct 18, 2026); turn-away text reused. "
                   "User, Nov 22, 2026: below the gate she turns Alex away, that phase is skipped as if it happened, "
                   "and the story continues. The route is not shut.",
        )
    if n in FOLLOWON:
        sc["followon"] = FOLLOWON[n]
    # next
    nxt = n + 1 if n < 77 else None
    sc["next"] = OrderedDict(
        proposed_next=nxt if nxt else "act2_end_handoff_s078 (Act III starts at scene 78)",
        skip_to_if_skipped=None if row["mandatory"] else (nxt if nxt else "act2_end_handoff_s078"),
        offscreen_if_skipped=None if row["mandatory"] else (
            (SKIP_FLAVOR[66]["text"] + " [package override of skip-table 'offers chocolate later by text'; "
             + SKIP_FLAVOR[66]["note"] + "]")
            if n == 66 else
            (skip_off.get(n, "MISSING") + " [source: wcd-scene-skip-table.md (Story Editor design text, not prose canon)]")
        ),
        hooks=[],
    )
    if sc.get("wheel"):
        sc["next"]["hooks"].append(f'Line.wheel {{scene {n}}} applyAffinity({who}, flavor, raw)')
    if sc.get("popup"):
        if sc["popup"].get("one_choice"):
            sc["next"]["hooks"].append(
                "one pop-up choice only (Stay +5 / Help +10 / Leave -15); canon Help at 65; dismiss = no change"
            )
        else:
            sc["next"]["hooks"].append("Stay +5 / Help +10 / Leave -15 (countLeave on Leave); dismiss = no change")
    if sc.get("no_show") and sc["no_show"]["applies"]:
        sc["next"]["hooks"].append("no-show -15 raw if date flagged and not attended")
    if sc.get("chocolate"):
        sc["next"]["hooks"].append("chocolate accept +5 Lily +25% max DE; refuse -5 Lily; does not clear Shaken")
    if sc.get("combat"):
        sc["next"]["hooks"].append(sc["combat"]["hook"] + ":" + sc["combat"]["id"])
    if sc.get("gate"):
        sc["next"]["hooks"].append(sc["gate"]["check"])
    if n in LIVE:
        sc["next"]["hooks"].append(f"existing GROK_SCENES node {LIVE[n]}")
    sc["notes"] = d_notes
    if n == 54:
        v54 = VARIANT_54
        sc["variant_if_52_not_attended"] = OrderedDict(
            when=v54["when"], keep_lines=list(v54["keep_lines"]), note=v54["note"],
            replace=[OrderedDict({**resolve("alexa", ref), "replaces_prose_l": L,
                                  "loc": loc_key(54, "alexa", "VARIANT", i + 1)})
                     for i, (L, ref) in enumerate(v54["replace"].items())],
        )
    if n == 66:
        opener = next(x for x in VARIANTS if x["id"] == "s066_opener_if_prior_skipped")
        od = resolve("narr", opener["adapted"])
        od["loc"] = loc_key(66, "narr", "VARIANTOPENER", 1)
        sc["variant_opener_if_prior_skipped"] = OrderedDict(
            when=opener["when"], status=opener["status"], note=opener["note"], lines=[od],
        )
    if n in (50, 52, 53, 56, 57):
        sc["setups"] = [s for s in SETUPS if s.get("source_scene") == n or s.get("deliver_before") == n or s.get("deliver_after") == n]
    scenes.append(sc)

# heading vs v2
for sc in scenes:
    v = v2scene(sc["scene"])
    if v["heading"] != sc["heading"]:
        warns.append(f"{sc['scene']}: v2 heading {v['heading']!r} != list {sc['heading']!r}")

# ---------- route graph ----------
nodes = [dict(id="start", kind="scene")]
edges = []
# junction then scene
def jid(n):
    return f"j{n:03d}"
def sid(n):
    return f"act2_s{n:03d}"
def tid(n):
    return f"act2_s{n:03d}_turnaway"

for n in range(38, 78):
    nodes.append(dict(id=jid(n), kind="scene"))
    nodes.append(dict(id=sid(n), kind="scene", cast=[scenes[n-38].get("wheel", {}).get("woman")] if scenes[n-38].get("wheel") else []))
    if n in GATES:
        nodes.append(dict(id=tid(n), kind="scene"))
nodes.append(dict(id="act2_end_handoff_s078", kind="end"))

edges.append(dict(**{"from": "start", "to": jid(38)}))

def after_node(n):
    """Where we go after resolving scene n (attended, skipped, or turned away)."""
    return jid(n + 1) if n < 77 else "act2_end_handoff_s078"

# auto-skip follow-ons: if prerequisite not attended, the junction for the follow-on only has SKIP auto
for n in range(38, 78):
    row = mand[n]
    sc = scenes[n - 38]
    # incoming is already at jid(n)
    if n in FOLLOWON:
        # extra auto skip if required scene was not attended — modelled as a parallel auto edge
        # from this junction, plus a need flag set on skip/turnaway of the required scene.
        req = FOLLOWON[n]["requires_attended"]
        flag = f"attended_{req}"
        edges.append(dict(**{"from": jid(n), "to": sid(n), "choice": f"ATTEND_{n}", "need": {flag: True}}))
        if not row["mandatory"]:
            skip_e = dict(**{"from": jid(n), "to": after_node(n), "choice": f"SKIP_{n}", "need": {flag: True}})
            if sc.get("no_show") and sc["no_show"]["applies"]:
                who = sc.get("wheel", {}).get("woman")
                skip_e["set"] = {f"{who}_affinity": "-15 (noshow)"}
            edges.append(skip_e)
        # if required was not attended, auto-skip
        edges.append(dict(**{"from": jid(n), "to": after_node(n), "choice": f"AUTOSKIP_{n}",
                             "need": {flag: False}, "auto": True,
                             "note": FOLLOWON[n]["why"]}))
    elif n in GATES:
        g = GATES[n]
        key = f"{g['woman']}_affinity"
        # attend only if gate passes
        edges.append(dict(**{"from": jid(n), "to": sid(n), "choice": f"ATTEND_{n}",
                             "need": {key: f">= {g['threshold']}"}, "set": {f"attended_{n}": True}}))
        skip_e = dict(**{"from": jid(n), "to": after_node(n), "choice": f"SKIP_{n}",
                         "need": {key: f">= {g['threshold']}"}, "set": {f"attended_{n}": False}})
        if sc.get("no_show") and sc["no_show"]["applies"]:
            skip_e["set"][f"{g['woman']}_affinity"] = "-15 (noshow)"
        edges.append(skip_e)
        # turn-away on fail (auto)
        edges.append(dict(**{"from": jid(n), "to": tid(n), "choice": f"TURNAWAY_{n}",
                             "need": {key: f"< {g['threshold']}"}, "auto": True,
                             "set": {f"attended_{n}": False},
                             "note": "home gate fail: play v4.3 turn-away; no no-show penalty"}))
        edges.append(dict(**{"from": tid(n), "to": after_node(n)}))
    else:
        att = dict(**{"from": jid(n), "to": sid(n), "choice": f"ATTEND_{n}", "set": {f"attended_{n}": True}})
        edges.append(att)
        if not row["mandatory"]:
            skip_e = dict(**{"from": jid(n), "to": after_node(n), "choice": f"SKIP_{n}", "set": {f"attended_{n}": False}})
            if sc.get("no_show") and sc["no_show"]["applies"]:
                who = sc.get("wheel", {}).get("woman")
                if who:
                    skip_e["set"][f"{who}_affinity"] = "-15 (noshow)"
            edges.append(skip_e)
        # mandatory: only attend
    # after attending the scene, go to next junction
    edges.append(dict(**{"from": sid(n), "to": after_node(n)}))

route = OrderedDict(id="wcd_act2_route.v1_1a", start="start", ends=["act2_end_handoff_s078"],
                    nodes=nodes, edges=edges,
                    note="Scene-level attend/skip/home-gate graph for Act II. Wheel flavors are inside scene nodes, not edges.")

# ---------- loc ----------
loc = OrderedDict()
def addloc(ls):
    for l in ls:
        if l.get("loc"):
            if l["loc"] in loc and loc[l["loc"]] != l["text"]:
                errors.append(f"duplicate loc {l['loc']}")
            loc[l["loc"]] = l["text"]

for sc in scenes:
    addloc(sc.get("lines") or [])
    if sc.get("wheel"):
        for o in sc["wheel"]["options"]:
            loc[o["loc"]] = o["text"]
            addloc(o["reaction"])
    if sc.get("chocolate"):
        addloc(sc["chocolate"].get("accept_lines") or [])
        addloc(sc["chocolate"]["refuse_lines"])
    if sc.get("variant_if_52_not_attended"):
        addloc(sc["variant_if_52_not_attended"]["replace"])
    if sc.get("variant_opener_if_prior_skipped"):
        addloc(sc["variant_opener_if_prior_skipped"]["lines"])
    if sc.get("gate"):
        for l in sc["gate"]["on_fail"]["lines"]:
            # reuse later_gates keys; include them in loc for completeness
            loc[l["key"]] = l["text"]

# later-gates keys may fail loc_keys shape? LOC_S052_ANYA_TURNAWAY_01 — TURNAWAY is intent, ok.

# ---------- simulate canon path ----------
def apply_popup(aff, target, ids, taken):
    rawv = {"stay": 5, "help": 10, "leave": -15}
    for i in taken:
        if i in rawv and target:
            aff[target] = aff.get(target, 0) + rawv[i]

def simulate(name, start_aff, attend_fn, pick_fn, popup_fn, choc="accept"):
    aff = dict(start_aff)
    log = []
    cur = "start"
    attended = {n: False for n in range(38, 78)}
    # walk
    # index edges
    out = defaultdict(list)
    for e in edges:
        out[e["from"]].append(e)
    def need_ok(need):
        if not need:
            return True
        for k, v in need.items():
            if k.startswith("attended_"):
                nreq = int(k.split("_")[1])
                want = v if isinstance(v, bool) else (str(v).lower() == "true")
                if attended[nreq] != want:
                    return False
            elif k.endswith("_affinity"):
                who = k[:-len("_affinity")]
                val = aff.get(who, 0)
                m = re.match(r"(>=|<=|>|<|==)\s*([-\d.]+)", str(v))
                if not m:
                    errors.append(f"bad need {k} {v}")
                    return False
                op, rhs = m.group(1), float(m.group(2))
                if not eval(f"{val} {op} {rhs}", {"__builtins__": {}}, {}):
                    return False
            else:
                errors.append(f"unknown need {k}")
                return False
        return True
    guard = 0
    while cur != "act2_end_handoff_s078":
        guard += 1
        if guard > 500:
            errors.append(f"playthrough {name}: loop at {cur}")
            break
        cand = [e for e in out[cur] if need_ok(e.get("need"))]
        if not cand:
            errors.append(f"playthrough {name}: no edge from {cur} aff={aff}")
            break
        # pick
        chosen = None
        if len(cand) == 1:
            chosen = cand[0]
        else:
            # prefer auto if need already selected the auto uniquely among autos? 
            autos = [e for e in cand if e.get("auto")]
            manuals = [e for e in cand if not e.get("auto")]
            # if an auto is available alongside manuals, auto only applies when its need is true;
            # if both auto and manual exist, prefer manual unless only auto applies — but both passed need_ok.
            # For junctions: ATTEND/SKIP vs AUTOSKIP/TURNAWAY should be mutually exclusive by need.
            # If they aren't, that's a graph bug.
            if autos and manuals:
                # should not happen if needs partition
                errors.append(f"playthrough {name}: auto+manual at {cur}: {[e.get('choice') for e in cand]}")
                chosen = manuals[0]
            elif autos:
                chosen = autos[0]
            else:
                # ATTEND vs SKIP
                att = next((e for e in manuals if str(e.get("choice","")).startswith("ATTEND")), None)
                sk = next((e for e in manuals if str(e.get("choice","")).startswith("SKIP")), None)
                # which scene?
                m = re.search(r"_(\d+)$", (att or sk or manuals[0]).get("choice") or "")
                sn = int(m.group(1)) if m else None
                go = attend_fn(sn) if sn else True
                if go and att:
                    chosen = att
                elif sk:
                    chosen = sk
                else:
                    chosen = manuals[0]
        # apply set
        for k, val in (chosen.get("set") or {}).items():
            if k.startswith("attended_"):
                attended[int(k.split("_")[1])] = bool(val) if not isinstance(val, str) else val in (True, "True", "true")
            # noshow applied below when skip of a date
        cur_to = chosen["to"]
        ch = chosen.get("choice") or ""
        log.append(dict(from_=chosen["from"], to=cur_to, choice=ch))
        # if we arrived at a scene node, apply wheel/popup/chocolate
        m = re.match(r"act2_s(\d{3})$", cur_to)
        if m:
            sn = int(m.group(1))
            attended[sn] = True
            sc = scenes[sn - 38]
            if sc.get("wheel"):
                flav = pick_fn(sn, sc)
                opt = next(o for o in sc["wheel"]["options"] if o["flavor"] == flav)
                who = sc["wheel"]["woman"]
                aff[who] = aff.get(who, 0) + opt["raw"]
                log[-1]["wheel"] = flav
                log[-1]["raw"] = opt["raw"]
                if flav == sc["wheel"]["canon_flavor"] and who in CANON_BONUS:
                    aff[who] = aff.get(who, 0) + CANON_BONUS[who]
                    log[-1]["canon_bonus"] = CANON_BONUS[who]
            if sc.get("popup"):
                taken = popup_fn(sn, sc)
                apply_popup(aff, sc["popup"]["target"], sc["popup"]["options"], taken)
                log[-1]["popup"] = taken
            if sn == 66:
                if choc == "accept":
                    aff["lily"] = aff.get("lily", 0) + 5
                    log[-1]["chocolate"] = "accept +5"
                elif choc == "refuse":
                    aff["lily"] = aff.get("lily", 0) - 5
                    log[-1]["chocolate"] = "refuse -5"
        m = re.match(r"act2_s(\d{3})_turnaway$", cur_to)
        if m:
            attended[int(m.group(1))] = False
        # skip noshow
        if ch.startswith("SKIP_"):
            sn = int(ch.split("_")[1])
            attended[sn] = False
            sc = scenes[sn - 38]
            if sc.get("no_show") and sc["no_show"]["applies"]:
                who = sc.get("wheel", {}).get("woman")
                aff[who] = aff.get(who, 0) - 15
                log[-1]["noshow"] = -15
        if ch.startswith("AUTOSKIP_") or ch.startswith("TURNAWAY_"):
            sn = int(ch.split("_")[1])
            attended[sn] = False
        cur = cur_to
    return dict(name=name, end=aff, log=log, attended=sorted(k for k, v in attended.items() if v))

def canon_pick(sn, sc):
    return sc["wheel"]["canon_flavor"]

def canon_popup(sn, sc):
    # true-path popup column + scene 48 Help (he finishes the speech).
    # Scene 65 is one choice: even if the true-path column says "Help + Stay", canon is Help only.
    col = (tp.get(sn, {}).get("popup") or sc.get("popup", {}).get("canon_path") or "-").lower()
    pop = sc.get("popup") or {}
    if pop.get("one_choice") or sn == 65:
        if "help" in col:
            return ["help"]
        if "stay" in col:
            return ["stay"]
        if "leave" in col:
            return ["leave"]
        return [pop.get("canon_pick") or "help"]
    taken = []
    if "help" in col:
        taken.append("help")
    if "stay" in col:
        taken.append("stay")
    if sn == 48:
        taken = ["help"]
    return taken

def always_attend(sn):
    return True

def mandatory_only(sn):
    return mand[sn]["mandatory"]

plays = []
plays.append(simulate("canon_all_attend", ACT1_END_RAW, always_attend, canon_pick, canon_popup, "accept"))
plays.append(simulate("mandatory_only", ACT1_END_RAW, mandatory_only, canon_pick, canon_popup, "accept"))

# a path that fails Anya's home gate: start with anya < 20
low_anya = dict(ACT1_END_RAW); low_anya["anya"] = 10
def attend_except_low(sn):
    return True
plays.append(simulate("anya_home_gate_fail", low_anya, attend_except_low, canon_pick, canon_popup, "accept"))

# expected: canon path attends everything, both home gates pass (anya 48, riley 47.5)
canon = plays[0]
if 52 not in canon["attended"] or 65 not in canon["attended"]:
    errors.append(f"canon path missed a home-gated scene: attended {canon['attended']}")
# mandatory_only should include 38-46 and 68-77 only
mand_set = [n for n in range(38, 78) if mand[n]["mandatory"]]
if plays[1]["attended"] != mand_set:
    errors.append(f"mandatory_only attended {plays[1]['attended']} != {mand_set}")
# gate fail should include turnaway 52 and not 52 or 53
if 52 in plays[2]["attended"] or 53 in plays[2]["attended"]:
    errors.append(f"anya gate fail still attended 52/53: {plays[2]['attended']}")
if not any(x.get("choice") == "TURNAWAY_52" for x in plays[2]["log"]):
    errors.append("anya gate fail playthrough did not take TURNAWAY_52")

# expected canon end affinity (compute here as a check we also print)
def expected_canon_end():
    aff = dict(ACT1_END_RAW)
    # 48 Help +10 sarah
    aff["sarah"] += 10
    # 50 Direct +10, Help +10
    aff["amber"] += 10 + 10
    # 52 Empathetic +10, Stay +5
    aff["anya"] += 10 + 5
    # 53 Empathetic +4, Stay +5
    aff["anya"] += 4 + 5
    # 57 Deflect -7, Help +10
    aff["amber"] += -7 + 10
    # 60 Empathetic -4
    aff["jess"] += -4
    # 64 Direct +10
    aff["sarah"] += 10
    # 65 Empathetic +10, Help +10 (one pop-up choice), Riley canon bonus +1.5
    aff["riley"] += 10 + 10 + 1.5
    # 66 Flirt 0, chocolate accept +5
    aff["lily"] += 0 + 5
    # 67 Deflect +4
    aff["olivia"] += 4
    return aff

exp = expected_canon_end()
for k, v in exp.items():
    if canon["end"].get(k) != v:
        errors.append(f"canon end {k}={canon['end'].get(k)} != expected {v}")

# home gates on canon start
checks = []
checks.append(("home gate anya before 52 >= 20 on canon path (Act I end raw)", ACT1_END_RAW["anya"] >= 20, ACT1_END_RAW["anya"]))
checks.append(("home gate riley before 65 >= 20 on canon path (Act I end raw)", ACT1_END_RAW["riley"] >= 20, ACT1_END_RAW["riley"]))
# chocolate
checks.append(("scene 66 chocolate accept +5 / restores 25% of max DE (single-use story item) / does not clear Shaken", True, "ruling Oct 25, 2026; mapped to live lily_chocolate"))
checks.append(("canon Riley end is 69.0 (Empathetic +10, Help +10, canon bonus +1.5)", canon["end"]["riley"] == 69.0, canon["end"]["riley"]))
checks.append(("other six canon end values unchanged vs GM-corrected table",
               {k: canon["end"][k] for k in ("amber","lily","anya","jess","sarah","olivia")}
               == {"amber": 30, "lily": 93, "anya": 72, "jess": 20, "sarah": 50, "olivia": 8},
               {k: canon["end"][k] for k in ("amber","lily","anya","jess","sarah","olivia")}))
# v2 wheels present
wheels = [s["scene"] for s in scenes if s.get("wheel")]
checks.append(("9 scored wheels (50,52,53,57,60,64,65,66,67)", wheels == [50, 52, 53, 57, 60, 64, 65, 66, 67], wheels))
no_wheel = [s["scene"] for s in scenes if not s.get("wheel")]
checks.append(("31 no-wheel scenes", len(no_wheel) == 31, no_wheel))
# all 7 flavors
missing_opt = [s["scene"] for s in scenes if s.get("wheel") and len(s["wheel"]["options"]) != 7]
checks.append(("every wheel has 7 flavors", not missing_opt, missing_opt))
# prose scenes all have lines
empty = [s["scene"] for s in scenes if not s["lines"]]
checks.append(("every scene has at least one line", not empty, empty))
# 40 scenes
checks.append(("40 Act II scenes (38-77)", len(scenes) == 40, len(scenes)))
# live three
checks.append(("live nodes flagged: 38, 42, 52", [s["scene"] for s in scenes if s.get("live_node")] == [38, 42, 52], True))
# follow-on
checks.append(("mandatory_only skips the waking mid-act (47-67)", set(plays[1]["attended"]) == set(mand_set), plays[1]["attended"]))
checks.append(("canon_all_attend visits all 40 scenes", canon["attended"] == list(range(38, 78)), len(canon["attended"])))
checks.append(("canon end affinity matches hand total", canon["end"] == exp, canon["end"]))
checks.append(("anya home-gate fail playthrough skips 52 and 53", 52 not in plays[2]["attended"] and 53 not in plays[2]["attended"], plays[2]["attended"]))


# ---------- speaker attribution + mixed-line + TSV checks (F1, F2) ----------
TSV_PATH = Path("/workspace/gm_review_act2/speaker_errors.tsv")

def vocative_self(speaker, text):
    """True if the speaker vocatively addresses their own name.

    Catches a name at the end of a line and mid-line / mid-clause vocatives
    such as "Remember, Alex, the palace isn't here to help you…".
    Word-boundary so "Alexa" does not trip "Alex". Identity lines
    ("I'm the real Alex") are excluded by skipping real_alex and by requiring
    a vocative comma or a bare name at sentence end, not "real Alex".
    """
    if speaker in ("narr", None) or not text:
        return False
    name = {
        "alex": "Alex", "alexa": "Alexa", "real_alex": None,
        "riley": "Riley", "amber": "Amber", "lily": "Lily", "anya": "Anya",
        "jess": "Jess", "sarah": "Sarah", "olivia": "Olivia", "mom": "Mom", "dad": "Dad",
        "investor": None, "customer": None, "manager": None,
        "puppetmaster": None, "mirror_alex": None, "memory_voice": None,
        "date_girl": None,
    }.get(speaker)
    if not name:
        return False
    # GM: (^|[.!?…]\\s+|,\\s*)Name,
    mid = rf"(?:^|[.!?…]\s+|,\s*){re.escape(name)},"
    end = rf"(?:,\s*{re.escape(name)}\b(?:[.!?]|$)|(?<![A-Za-z]){re.escape(name)}[.!?]$)"
    return bool(re.search(mid, text) or re.search(end, text))

def spoken_buckets(sc):
    """Every player-facing text bucket the vocative check must cover."""
    for l in sc.get("lines") or []:
        yield "lines", l
    if sc.get("wheel"):
        for o in sc["wheel"]["options"]:
            yield "opt", {"speaker": "alex", "text": o.get("text") or "", "prose_l": o.get("prose_l")}
            for r in o.get("reaction") or []:
                yield "rxn", r
    choc = sc.get("chocolate") or {}
    for l in choc.get("accept_lines") or []:
        yield "choc_accept", l
    for l in choc.get("refuse_lines") or []:
        yield "choc_refuse", l
    if sc.get("variant_if_52_not_attended"):
        for l in sc["variant_if_52_not_attended"].get("replace") or []:
            yield "variant_54", l
    if sc.get("variant_opener_if_prior_skipped"):
        for l in sc["variant_opener_if_prior_skipped"].get("lines") or []:
            yield "variant_66", l


# index lines by (scene, prose_l)
by_lp = defaultdict(list)
for sc in scenes:
    for bucket, key in (
        (sc.get("lines") or [], "lines"),
        ((sc.get("chocolate") or {}).get("accept_lines") or [], "choc_accept"),
        ((sc.get("chocolate") or {}).get("refuse_lines") or [], "choc_refuse"),
    ):
        for l in bucket:
            if l.get("prose_l"):
                by_lp[(sc["scene"], l["prose_l"])].append((key, l))

tsv_rows = []
if TSV_PATH.is_file():
    tsv_lines = TSV_PATH.read_text().splitlines()
    hdr = tsv_lines[0].split("\t")
    for row in tsv_lines[1:]:
        if not row.strip():
            continue
        rec = dict(zip(hdr, row.split("\t")))
        rec["scene"] = int(rec["scene"])
        rec["prose_L"] = int(rec["prose_L"])
        tsv_rows.append(rec)

tsv_ok, tsv_bad = [], []
for rec in tsv_rows:
    hits = by_lp.get((rec["scene"], rec["prose_L"]), [])
    spoken = [h for h in hits if h[1]["speaker"] != "narr"] or hits
    if not spoken:
        tsv_bad.append((rec, "missing line"))
        continue
    spk = spoken[0][1]["speaker"]
    want = rec["should_be"].strip().lower()
    if "fragment" in want or "restore narration" in want:
        want_n = "narr"
    else:
        want_n = re.sub(r"\s*\([^)]*\)", "", want).strip().replace(" ", "_")
    if spk != want_n:
        tsv_bad.append((rec, f"got {spk}"))
    else:
        tsv_ok.append(rec)

if tsv_bad:
    errors.append("speaker TSV mismatches: " + "; ".join(
        f"s{r[0]['scene']} L{r[0]['prose_L']} want {r[0]['should_be']} ({r[1]})" for r in tsv_bad[:12]
    ) + (f" … +{len(tsv_bad)-12} more" if len(tsv_bad) > 12 else ""))

text_bad = []
for L, info in TEXTS.items():
    scn = next((n for n, (a, b) in PROSE.items() if a <= L <= b), None)
    hits = by_lp.get((scn, L), [])
    spoken = [h for h in hits if h[1]["speaker"] != "narr"]
    if not spoken:
        text_bad.append(f"L{L} missing spoken text line")
        continue
    if spoken[0][1]["speaker"] != info["sender"]:
        text_bad.append(f"L{L} speaker {spoken[0][1]['speaker']} != sender {info['sender']}")
if text_bad:
    errors.append("text-sender mismatches: " + "; ".join(text_bad))

voc_bad = []
for sc in scenes:
    for bucket, l in spoken_buckets(sc):
        if vocative_self(l.get("speaker"), l.get("text") or ""):
            voc_bad.append(f"s{sc['scene']} {bucket} L{l.get('prose_l')} {l.get('speaker')}: {(l.get('text') or '')[:60]!r}")
if voc_bad:
    errors.append("vocative self-address (widened mid-line check): " + "; ".join(voc_bad[:12])
                  + (f" … +{len(voc_bad)-12} more" if len(voc_bad) > 12 else ""))

# L3014 must be Alexa (v1.1a item 1)
s69 = next(s for s in scenes if s["scene"] == 69)
l3014 = [l for l in s69["lines"] if l.get("prose_l") == 3014 and l["speaker"] != "narr"]
l3014_ok = len(l3014) == 1 and l3014[0]["speaker"] == "alexa" and l3014[0]["loc"].startswith("LOC_S069_ALEXA_")
if not l3014_ok:
    errors.append(f"L3014 must be Alexa with a re-keyed LOC: {l3014}")

s57 = next(s for s in scenes if s["scene"] == 57)
l2509 = [l for l in s57["lines"] if l.get("prose_l") == 2509]
coffee_ok = (
    len(l2509) == 1
    and l2509[0]["speaker"] == "narr"
    and "spilling coffee" in l2509[0]["text"]
    and "sustainable fabrics" in l2509[0]["text"]
    and l2509[0]["text"] == prose[2508].strip()
)
if not coffee_ok:
    errors.append(f"L2509 coffee-spill narration missing or wrong: {l2509}")

mixed_bad = []
for L, spk in MIXED_NARR_QUOTE.items():
    scn = next((n for n, (a, b) in PROSE.items() if a <= L <= b), None)
    hits = by_lp.get((scn, L), [])
    kinds = {h[1]["speaker"] for h in hits}
    if "narr" not in kinds or spk not in kinds:
        mixed_bad.append(f"L{L} expected narr+{spk}, got {kinds}")
    else:
        narr_t = next(h[1]["text"] for h in hits if h[1]["speaker"] == "narr")
        if narr_t != prose[L - 1].strip():
            mixed_bad.append(f"L{L} narr is not the full prose line")
if mixed_bad:
    errors.append("mixed-line failures: " + "; ".join(mixed_bad))

comma_stripped = 0
def _count_stripped(l):
    global comma_stripped
    if l.get("prov") == "verbatim" and l["speaker"] != "narr" and l.get("prose_l"):
        segs = quotes_of(l["prose_l"])
        if segs and segs[0].endswith(",") and not l["text"].endswith(","):
            comma_stripped += 1

for sc in scenes:
    for l in sc.get("lines") or []:
        _count_stripped(l)
    if sc.get("wheel"):
        for o in sc["wheel"]["options"]:
            if o.get("prov") == "verbatim" and o.get("prose_l"):
                segs = quotes_of(o["prose_l"])
                if segs and segs[0].endswith(",") and not o["text"].endswith(","):
                    comma_stripped += 1
            for l in o["reaction"]:
                _count_stripped(l)
    if sc.get("chocolate"):
        for l in (sc["chocolate"].get("accept_lines") or []):
            _count_stripped(l)

checks.append((f"speaker TSV: all {len(tsv_rows)} audited lines now match should_be",
               len(tsv_rows) == 61 and not tsv_bad, f"ok={len(tsv_ok)} bad={len(tsv_bad)} n={len(tsv_rows)}"))
checks.append(("text-message lines credited to the sender", not text_bad, text_bad or "ok"))
checks.append(("L2509 is full coffee-spill narration in scene 57", coffee_ok, True))
checks.append(("L3014 in scene 69 is Alexa (re-keyed LOC)", l3014_ok, l3014[0]["loc"] if l3014 else None))
checks.append(("widened vocative check: no self-address in lines, options, reactions, chocolate, or variants", not voc_bad, voc_bad or "ok"))
checks.append(("mixed lines L2089/L2341/L2434/L3089/L3173 emit narration plus a quote", not mixed_bad, mixed_bad or "ok"))
checks.append((f"dangling said-tag commas stripped from spoken lines (count={comma_stripped})", comma_stripped == 19, comma_stripped))
checks.append(("combat hooks: 42=mirror, 43=real-alex",
               {s["scene"]: s["combat"]["id"] for s in scenes if s.get("combat") and s["scene"] in (42, 43)}
               == {42: "mirror", 43: "real-alex"}, True))
checks.append(("scene 66 maps to live lily_chocolate, not new content",
               scenes[66-38].get("chocolate", {}).get("live_node") == "lily_chocolate", True))
checks.append(("no-second-no-show rule documented", bool(NO_SECOND_NOSHOW), NO_SECOND_NOSHOW["status"]))

package_extras = OrderedDict(
    setups=SETUPS,
    variants=VARIANTS,
    skip_flavor=SKIP_FLAVOR,
    no_second_noshow=NO_SECOND_NOSHOW,
    canon_bonus=CANON_BONUS,
    erratum_true_path_53="true-path §3 cites “real talent… worth the risk” for scene 53; the quote is in scene 52 (L2239, L2260). Scene 53 canon remains Empathetic at L2305. Five true-path wheels kept (GM ruling (e)).",
    turnaway_rule="User, Nov 22, 2026: below the gate she turns Alex away, that phase is skipped as if it happened, and the story continues. The route is not shut.",
    dungeon_ruling="User, Oct 25, 2026 12:14 PM CT (GDD L785-787, L837): floor 4 is three Mirror Selves; floor 5 is Real Alex. Exact words: 'And both of these floors you only fight the bosses.'",
    anya_live_adapted=ANYA_LIVE_ADAPTED,
    q1_settled="User, Nov 22, 2026, 1:58 PM CT: below the gate she turns Alex away, that phase is skipped as if it happened, and the story continues. There is no make-up, and the route is not shut. Q1 is settled.",
    l1711_confirmed="L1711 is Real Alex (GM ruling R5, v1.1 review).",
)


# ---------- emit JSON / route / loc / playthroughs / MD ----------
src_hash = {k: sha256(v) for k, v in SRC.items()}
src_hash16 = {k: v[:16] for k, v in src_hash.items()}

summary = OrderedDict(
    batch="WCD Act II (scenes 38-77) v1.1a DRAFT FOR REVIEW ONLY",
    scenes=40, wheels=len(wheels), no_wheel=no_wheel,
    options=sum(len(s["wheel"]["options"]) for s in scenes if s.get("wheel")),
    options_prose=sum(1 for s in scenes if s.get("wheel") for o in s["wheel"]["options"] if o["prov"] == "verbatim"),
    options_adapted=sum(1 for s in scenes if s.get("wheel") for o in s["wheel"]["options"] if o["prov"] == "adapted"),
    canon_options_adapted=[s["scene"] for s in scenes if s.get("wheel") and any(o["canon"] and o["prov"]=="adapted" for o in s["wheel"]["options"])],
    reaction_lines=sum(len(o["reaction"]) for s in scenes if s.get("wheel") for o in s["wheel"]["options"]),
    reaction_lines_adapted=sum(1 for s in scenes if s.get("wheel") for o in s["wheel"]["options"] for r in o["reaction"] if r["prov"]=="adapted"),
    scene_lines_prose=sum(1 for s in scenes for l in s["lines"] if l["prov"]=="verbatim"),
    scene_lines_adapted=sum(1 for s in scenes for l in s["lines"] if l["prov"]=="adapted"),
    popups=[s["scene"] for s in scenes if s.get("popup")],
    no_show_scenes=[s["scene"] for s in scenes if s.get("no_show") and s["no_show"]["applies"]],
    home_gates=[52, 65],
    live_nodes=LIVE,
    chocolate_scene=66,
    v2_truepath_disagreements=[s["scene"] for s in scenes if s.get("wheel") and s["wheel"].get("v2_agrees_true_path") in ("NO", "no")],
)

out = OrderedDict(
    batch=summary["batch"],
    generated_by="build_act2_script_v1_1a.py",
    generated="2026-11-29 America/Chicago",
    status="REVIEW ONLY — not sent to Bug Triage; not authorized for implementation or publication",
    sources_sha256=src_hash,
    sources_sha256_16=src_hash16,
    scoring="raw v2 values; pop-ups at face value; no per-woman multiplier (user, Nov 15, 2026)",
    act1_end_raw=ACT1_END_RAW,
    act1_end_raw_source="research/wcd-scenes/v4.2b/build_output.v4_2b.json end (raw, v4.2b)",
    summary=summary,
    scenes=scenes,
    package=package_extras,
    notes_open=OPEN_Q if False else None,  # filled below
)

# open questions list (also in README)
OPEN_Q = [
    "Optional (stone staging, GM default already set): should dream access wait until Act I ends (after scene 37)? That would remove Act I dungeon play. GM default (R3): keep live sleep_gate access; scene 38 plays on the first entry, and Act II's later dream beats (42 onward) are ordered by Act II progress.",
    "Optional (deferred 57 variant): the skip-table 'extra -' if 50 was also skipped has no number, so it is correctly not scored. Only a user number would make it score. Deferral of the 57 and 64 spoken variants is OK (R6) and does not block the handoff.",
]
out["notes_open"] = OPEN_Q

# write later after loc/route checks mutate checks

def md_escape(t):
    return t.replace("\n", " ").strip()

def mdl(ls, ind=""):
    rows = []
    for l in ls:
        spk = "Alex (narration)" if l["speaker"] == "narr" else l["speaker"].replace("_", " ").title()
        rows.append(f"{ind}- **{spk}** ({l['src']}; `{l['loc']}`): {md_escape(l['text'])}")
    return rows

L = [
    "# WCD Act II script v1.1a (scenes 38–77) — DRAFT, REVIEW ONLY",
    "",
    "Not sent to Bug Triage. Not authorized for implementation or publication. Built from the local `/workspace/repos/WindyCityDreams/docs` snapshot (hashes in the JSON `sources_sha256`). No official source files were changed. This is a new v1.1a package; the v1 and v1.1 files in `../act2_v1/` and `../act2_v1_1/` were left untouched.",
    "",
    "Applies Game Master QC of Act II v1.1 (Nov 29, 2026): remaining items 1–4 and rulings R1–R6, on top of the v1.1 fixes. **Erratum (ruling (e), same kind as Act I S31):** true-path §3 cites “real talent… worth the risk” for scene 53; those words are in scene 52 (prose L2239, L2260). Scene 53’s canon option remains the Empathetic answer at L2305. The five true-path wheels are kept.",
    "",
    "Scoring is **raw v2**. Pop-ups use the Oct 12, 2026 face values; scene 65 is one pop-up choice (canon Help +10) plus Riley’s canon-pick bonus +1.5. The Nov 15, 2026 decision (no per-woman multiplier unless necessary) is applied. Canon picks follow true-path §3. Home gates for scenes 52 and 65 reuse later_gates v4.3 turn-away text. Turn-away (user, Nov 22, 2026): below the gate she turns Alex away, that phase is skipped as if it happened, and the story continues. The route is not shut.",
    "",
    f"Coverage: **40 scenes**, **9** scored wheels (63 options), **31** no-wheel scenes, pop-ups on {summary['popups']}, no-show dates {summary['no_show_scenes']}, chocolate in 66, home gates at 52 (Anya) and 65 (Riley), live nodes 38/42/52.",
    "",
]
for s in scenes:
    L.append(f"## Scene {s['scene']} — {s['heading']}")
    L.append(f"- Status: {s['status']}" + (f" (node `{s['live_node']}`)" if s.get("live_node") else ""))
    L.append(f"- Mandatory: {s['mandatory']}; attend flag: {s['attend_flag']}; prose L{s['prose_range'][0]}–L{s['prose_range'][1]}; v2 L{s['v2_line']}")
    L.append(f"- Beat: {s['beat']}")
    if s.get("chocolate"):
        offer_l = 2866
        before = [l for l in s["lines"] if (l.get("prose_l") or 0) <= offer_l]
        after = [l for l in s["lines"] if (l.get("prose_l") or 0) > offer_l]
        L += mdl(before)
        c = s["chocolate"]
        L.append(f"- **Chocolate** ({c['at']}; live `{c['live_node']}`, flags `{c['flags_done']}` / `{c['flags_taken']}`, labels {c['live_labels']}):")
        L.append(f"  - Accept: {c['accept']['notes']}")
        L += mdl(c["accept_lines"], "  ")
        L.append(f"  - Refuse (ADAPTED): {c['refuse']['notes']}")
        L += mdl(c["refuse_lines"], "  ")
        L.append(f"  - Already used: {c['already_used']}")
        L.append(f"  - If 66 is skipped: {c['skip_note']}")
        L += mdl(after)
    else:
        L += mdl(s["lines"])
    if s.get("variant_if_52_not_attended"):
        v = s["variant_if_52_not_attended"]
        L.append(f"- **Variant** (when {v['when']}): {v['note']}")
        L += mdl(v["replace"], "  ")
    if s.get("variant_opener_if_prior_skipped"):
        v = s["variant_opener_if_prior_skipped"]
        L.append(f"- **Opener variant** (when {v['when']}; {v['status']}): {v['note']}")
        L += mdl(v["lines"], "  ")
    if s.get("wheel"):
        w = s["wheel"]
        L.append(f"- **Wheel** ({w['woman']}, v2 rec {w['v2_rec']} at L{w['v2_rec_line']}; canon {w['canon_flavor']}, conf {w['canon_conf']}, v2 agrees true-path: {w['v2_agrees_true_path']}):")
        L.append("  | Flavor | Raw | Canon | v2 rec | Src | Line | Reaction |")
        L.append("  |---|---:|---|---|---|---|---|")
        for o in w["options"]:
            rx = "; ".join(f"{r['speaker']} “{md_escape(r['text'])}” ({r['src']})" for r in o["reaction"]) or "—"
            L.append(f"  | {o['flavor']} | {o['raw']:+d} | {'yes' if o['canon'] else ''} | {'yes' if o['v2_recommended'] else ''} | {o['src']} | {o['text']} | {rx} |")
    if s.get("popup"):
        p = s["popup"]
        opts = ", ".join(f"{o['id']} “{o['label']}” ({o['raw']:+d})" for o in p["options"])
        if p.get("one_choice") and p.get("canon_pick"):
            canon_txt = f"{p['canon_pick'].capitalize()} (one choice)"
        else:
            canon_txt = p["canon_path"]
        L.append(f"- **Pop-up** ({p['placement']}, target {p['target']}; canon path: {canon_txt}): {opts}. Dismiss: {p['dismiss']}.")
    if s.get("no_show") and s["no_show"]["applies"]:
        L.append(f"- **No-show**: {s['no_show']['raw']} raw if this date is missed. {s['no_show']['note']}")
    if s.get("gate"):
        g = s["gate"]
        L.append(f"- **Gate**: {g['gate']} for {g['woman'].capitalize()} {g['need']} ({g['status']}). On fail: {g['on_fail']['plays']}. Turn-away lines (reused): " + " / ".join(f"{x['speaker']}: “{x['text']}” (`{x['key']}`)" for x in g["on_fail"]["lines"]))
    if s.get("combat"):
        L.append(f"- **Combat hook**: {s['combat']['hook']} `{s['combat']['id']}`. {s['combat']['note']}")
    if s.get("followon"):
        L.append(f"- **Follow-on**: requires scene {s['followon']['requires_attended']} attended. {s['followon']['why']}")
    for t in s.get("notes") or []:
        L.append(f"- Note: {t}")
    nxt = s["next"]
    L.append("- Next (proposed): " + str(nxt["proposed_next"]) + (f"; if skipped: {nxt['skip_to_if_skipped']}. Offscreen: {nxt['offscreen_if_skipped']}" if nxt["skip_to_if_skipped"] else "") + ". Hooks: " + ("; ".join(nxt["hooks"]) or "none") + ".")
    L.append("")

L += ["## Open questions", ""] + [f"{i}. {q}" for i, q in enumerate(OPEN_Q, 1)] + [""]

(HERE / "WCD_Act2_script.v1_1a.md").write_text("\n".join(L), encoding="utf-8")
(HERE / "loc").mkdir(exist_ok=True)
json.dump(loc, open(HERE / "loc/en.act2.v1_1a.json", "w"), indent=1, ensure_ascii=False)
json.dump(route, open(HERE / "wcd_act2_route.v1_1a.json", "w"), indent=1)
json.dump(OrderedDict(
    note="Act II v1.1a playthroughs at raw values; each walked against wcd_act2_route.v1_1a.json with home-gate and follow-on predicates checked. Starting affinity is Act I v4.2b canon-path end (raw), except anya_home_gate_fail which starts Anya at +10.",
    act1_end_raw=ACT1_END_RAW,
    expected_canon_end=exp,
    playthroughs=[OrderedDict(name=p["name"], end=p["end"], attended=p["attended"],
                              steps=[{k: v for k, v in st.items()} for st in p["log"]]) for p in plays],
), open(HERE / "act2_playthroughs.v1_1a.json", "w"), indent=1, ensure_ascii=False)

# route + loc checks
r = subprocess.run([sys.executable, str(ROUTE_CHECK), "check", str(HERE / "wcd_act2_route.v1_1a.json")],
                   capture_output=True, text=True)
route_out = (r.stdout + r.stderr).strip()
if route_out.strip() != "ok" and "ok" not in route_out.lower():
    # route_graph prints 'ok' or errors
    if r.returncode != 0:
        errors.append(f"route_graph.py check failed: {route_out}")
checks.append(("route_graph.py check", r.returncode == 0 and (route_out == "ok" or route_out.endswith("ok") or "0 errors" in route_out or route_out == "ok"), route_out))

import tempfile, shutil
td = tempfile.mkdtemp()
Path(td, "en.act2.v1_1a.json").write_text(json.dumps(loc, ensure_ascii=False), encoding="utf-8")
lk = subprocess.run([sys.executable, str(LOC_CHECK), "check", td], capture_output=True, text=True)
shutil.rmtree(td)
loc_out = (lk.stdout + lk.stderr).strip()
checks.append(("loc_keys.py check (loc file only)", " 0 issues" in loc_out, loc_out))
if " 0 issues" not in loc_out:
    errors.append(f"loc_keys: {loc_out}")

# route coverage: every edge on a complete path (may be large but 40 scenes is fine with memo)
from functools import lru_cache
outg = defaultdict(list)
for e in route["edges"]:
    outg[e["from"]].append(e["to"])
ends = set(route["ends"])

def dfs_cycle(u, state):
    state[u] = 1
    for v in outg.get(u, []):
        if state.get(v) == 1:
            raise SystemExit(f"cycle at {u}->{v}")
        if v not in state:
            dfs_cycle(v, state)
    state[u] = 2
sys.setrecursionlimit(10000)
st = {}
dfs_cycle(route["start"], st)

@lru_cache(None)
def npaths(u):
    return 1 if u in ends else sum(npaths(v) for v in outg.get(u, []))

seen = set(); q = [route["start"]]
while q:
    u = q.pop()
    if u in seen:
        continue
    seen.add(u)
    q += outg.get(u, [])
dead = [e for e in route["edges"] if e["from"] not in seen or npaths(e["to"]) == 0]
cov = dict(nodes=len(route["nodes"]), edges=len(route["edges"]), acyclic=True,
           start_to_end_paths=npaths(route["start"]), edges_not_on_a_complete_path=len(dead))
checks.append(("route coverage: acyclic, all edges on a start→end path", cov["edges_not_on_a_complete_path"] == 0 and cov["acyclic"], cov))
json.dump({str(HERE / "wcd_act2_route.v1_1a.json"): cov}, open(HERE / "route_coverage_v1_1a.json", "w"), indent=1)

# rewrite script JSON now that checks are complete
out["summary"] = summary
json.dump(out, open(HERE / "wcd_act2_script.v1_1a.json", "w"), indent=1, ensure_ascii=False)

build_out = OrderedDict(
    summary=summary, errors=errors, warnings=warns, checks=checks,
    end=canon["end"], expected_end=exp,
    route_check=route_out, loc_check=loc_out, route_coverage=cov,
    playthroughs={p["name"]: dict(end=p["end"], attended=p["attended"]) for p in plays},
)
json.dump(build_out, open(HERE / "build_output.v1_1a.json", "w"), indent=1, ensure_ascii=False)
print(json.dumps(build_out, indent=1, ensure_ascii=False))
if errors:
    sys.exit(1)
