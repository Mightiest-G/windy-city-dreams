#!/usr/bin/env python3
"""WCD raw-value reachability v4.3.3.

Same scoring basis as v4.2a (raw values; pop-ups at face value Stay +5 / Help +10 /
Leave −15; chocolate +5; Riley canon-pick bonus +1.5; one shared flavor per group
scene). Turn-away rule is the user's Nov 22, 2026 reading: a missed home/repair
gate plays as a short turn-away (affinity 0) and the gated phase's follow-on
scenes are skipped (no score, not owed, no later make-up).

Read-only on sources. Writes reachability_raw_v4_3_3.json in this folder.
"""
import json, os, random, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from later_gates_v4_3_3 import PHASE, G as GATE_TUPLES, gid, HOME, REPAIR

D = '/workspace/repos/WindyCityDreams/docs/'
v2 = open(D + 'WCD_291_Scene_Dialogue_Assignment_v2_scored.txt', encoding='utf-8').read().split('\n')
W = ['riley', 'amber', 'lily', 'anya', 'jess', 'sarah', 'olivia']
S = {}; sc = None; cur = None
for l in v2:
    m = re.match(r'^SCENE (\d{3}) ', l)
    if m: sc = int(m.group(1)); S[sc] = dict(maps={}, order=[], popup=[]); continue
    if sc is None: continue
    m = re.match(r'^Dialogue focus: (.*)', l)
    if m: S[sc]['order'] = [x.strip().lower() for x in re.sub(r'\(.*?\)', '', m.group(1)).split(',') if x.strip().lower() in W]
    m = re.match(r'^\s+(\w+) — recommended choice', l)
    if m: cur = m.group(1).lower()
    m = re.search(r'Flavor outcome map \(all selectable\): (.*)', l)
    if m: S[sc]['maps'][cur] = {k.lower(): int(v.replace('−', '-')) for k, v in re.findall(r'(\w+)=([+\-−]?\d+)', m.group(1))}
    m = re.match(r'^\s+(Stay|Help|Leave):', l)
    if m: S[sc]['popup'].append(m.group(1).lower())
assert len(S) == 293
for n, s in S.items():
    for w, d in s['maps'].items(): assert sorted(d.values()) == [-10, -7, -4, 0, 4, 7, 10], (n, w)
    if s['maps'] and not s['order']: s['order'] = list(s['maps'])
GROUP = [n for n in S if len(S[n]['maps']) > 1]
skip = {}
for l in open('/workspace/story-health/wcd-scene-skip-table.md', encoding='utf-8'):
    p = [x.strip() for x in l.split(' | ')]
    if len(p) >= 4 and p[0].isdigit(): skip[int(p[0])] = dict(mandatory=p[2] == 'mandatory', flag=p[3])
canon = {}
for l in open('/workspace/story-health/wcd-skippable-scenes-and-true-path.md', encoding='utf-8'):
    m = re.match(r'\| (\d+) \| (\w+) \| (\w+) \|.*\| ([\w+ ]+?|-) \|\s*$', l)
    if m:
        canon.setdefault(int(m.group(1)), {})[m.group(2).lower()] = (m.group(3).lower(), m.group(4).strip())
CANON_ROW_COUNT = sum(len(v) for v in canon.values())
assert CANON_ROW_COUNT == 341, CANON_ROW_COUNT  # all TRUE-path table rows, including Help + Stay
CANON_BONUS = {'riley': 1.5}
GATES = {'riley': {'second': 6, 'home': 65, 'repair': 193}, 'amber': {'second': 12, 'home': 83, 'repair': 201},
         'lily': {'second': 8, 'home': 134, 'repair': 214}, 'anya': {'second': 9, 'home': 52, 'repair': 208},
         'jess': {'second': 15, 'home': 166, 'repair': 192}, 'sarah': {'second': 22, 'home': 93, 'repair': 195},
         'olivia': {'second': 96, 'home': 205, 'repair': 197}}
NEED = {'second': 0, 'home': 20, 'repair': 40}
# phase-skip set: (scene, woman) that do not play after a turn-away at their gate
SKIP_AFTER = {}
for w, kind, n, head, lines in GATE_TUPLES:
    ph = PHASE[gid(w, kind, n)]
    for s in ph['skip']:
        SKIP_AFTER.setdefault(s, set()).add((w, kind, n))
HR = {(g[k], w): k for w, g in GATES.items() for k in ('home', 'repair')}
SECOND = {g['second']: w for w, g in GATES.items()}
EXTRA_POS = {('riley', 152): 5, ('lily', 136): 5, ('lily', 66): 5,
             ('riley', 180): 8, ('anya', 181): 8, ('amber', 182): 8, ('lily', 184): 8, ('jess', 186): 8, ('sarah', 188): 8, ('olivia', 190): 8}
EXTRA_NEG = {('riley', 152): -20, ('amber', 130): -15, ('sarah', 188): -10, ('lily', 66): -5}
ACT_START = [1, 38, 78, 101, 120, 165, 173, 191, 217, 256]
POP = {'stay': 5, 'help': 10, 'leave': -15}
GOOD, BAD = 290, -150

def clamp(x): return max(-500, min(500, x))
def second(d): return sorted(d, key=d.get)[-2]

def choose(n, pol, pursued=None, rng=None, override=None):
    s = S[n]; mp = s['maps']
    if not mp: return {}
    if override and n in override: f = override[n]; return {w: f for w in mp}
    if pol == 'best_ind': return {w: max(d, key=d.get) for w, d in mp.items()}
    if pol == 'second_ind': return {w: second(d) for w, d in mp.items()}
    if pol == 'worst_ind': return {w: min(d, key=d.get) for w, d in mp.items()}
    if pol == 'canon_ind': return {w: canon.get(n, {}).get(w, (None,))[0] for w in mp}
    lead = pursued if pursued in mp else s['order'][0]
    if pol == 'second_shared': f = second(mp[lead])
    elif pol == 'best_shared': f = max(mp[lead], key=mp[lead].get)
    elif pol == 'worst_shared': f = min(mp[lead], key=mp[lead].get)
    elif pol == 'canon_shared_lead':
        c = canon.get(n, {}); f = (c.get(s['order'][0]) or next(iter(c.values()), (None,)))[0] if c else None
    elif pol == 'canon_shared_maxmin':
        if len(mp) == 1: c = canon.get(n, {}); f = c[next(iter(mp))][0] if next(iter(mp)) in c else None
        else: f = max(mp[s['order'][0]], key=lambda k: min(d[k] for d in mp.values()))
    elif pol == 'random': f = rng.choice(list(mp[s['order'][0]]))
    return {w: f for w in mp}

def popval(n, w, pol, rng=None):
    pp = S[n]['popup']
    if not pp: return 0
    nice = max((POP[o] for o in pp if o != 'leave'), default=0)
    if pol.startswith('best'): return nice
    if pol.startswith('worst'): return -15 if 'leave' in pp else 0
    if pol.startswith('canon'):
        c = canon.get(n, {}).get(w)
        # Help + Stay is one choice: the single best option (Help +10), matching live popupChoose
        return max((POP.get(x.strip().lower(), 0) for x in c[1].split('+')), default=0) if c else 0
    if pol == 'random': return rng.choice([nice, -15 if 'leave' in pp else 0, 0])
    return 0

def run(pol, pursued=None, rng=None, turnaway=True, gifts=False, override=None, after=None, force_miss=None):
    """v4.3.3: missed gates turn away (0) and skip that phase's follow-ons. A skipped scene scores nobody. No reopen. still_play/skip come from PHASE."""
    force_miss = set(force_miss or ())
    a = {w: 0.0 for w in W}; before = {w: {} for w in W}; events = []; skipped_play = set()
    missed = {}  # (gate_scene, woman) -> kind
    for n in range(1, 294):
        p = pol if not after or n < after[0] else after[1]
        for w in W: before[w][n] = a[w]
        if gifts and n in ACT_START:
            for w in W: a[w] = clamp(a[w] + 5)
        s = S[n]; picks = choose(n, p, pursued, rng, override); skipped = set()
        if n in SECOND and a[SECOND[n]] < 0: skipped.add(SECOND[n])
        # Phase skip is a whole-scene skip: nobody scores, including other women in a group scene.
        phase_skip_scene = False
        if n in SKIP_AFTER:
            for (ww, kind, gn) in SKIP_AFTER[n]:
                if (gn, ww) in missed:
                    phase_skip_scene = True
                    skipped_play.add((n, ww, gn))
        if phase_skip_scene:
            continue
        for w, f in picks.items():
            if w in skipped:
                continue
            if turnaway and (n, w) in HR and (a[w] < NEED[HR[(n, w)]] or (n, w) in force_miss):
                missed[(n, w)] = HR[(n, w)]
                events.append(dict(woman=w, gate=HR[(n, w)], gate_scene=n, turned_away_at=round(a[w], 1)))
                continue
            d = s['maps'][w]; delta = (d[f] if f else 0)
            if f and canon.get(n, {}).get(w, (None,))[0] == f: delta += CANON_BONUS.get(w, 0)
            delta += popval(n, w, p, rng)
            if p.startswith('worst') and skip.get(n, {}).get('flag') == 'date' and not s['popup']: delta = min(delta, -15)
            a[w] = clamp(a[w] + delta)
        for w in W:
            if w in skipped: continue
            if (n, w) in missed: continue
            if p.startswith(('best', 'canon', 'second')) and (w, n) in EXTRA_POS: a[w] = clamp(a[w] + EXTRA_POS[(w, n)])
            if p.startswith('worst') and (w, n) in EXTRA_NEG: a[w] = clamp(a[w] + EXTRA_NEG[(w, n)])
    return before, a, events, missed, skipped_play

def gt(b): return {w: {k: round(b[w][s], 1) for k, s in GATES[w].items()} for w in W}

def band(e):
    return {w: ('good' if v >= GOOD else 'bad' if v <= BAD else 'neutral') for w, v in e.items()}

out = dict(basis='raw; pop-ups face value; chocolate +5 included; Riley canon bonus +1.5 kept; v4.3.3 turn-away skips the phase, no reopen',
           rule='user Nov 22 2026 1:58 PM CT', group_scenes=GROUP, policies={})
for pol in ['best_ind', 'second_ind', 'canon_ind', 'worst_ind', 'canon_shared_lead', 'canon_shared_maxmin']:
    b, e, ev, missed, sk = run(pol)
    out['policies'][pol] = dict(gates=gt(b), end={w: round(v, 1) for w, v in e.items()}, bands=band(e),
                                turnaways=ev, missed=sorted(f'{w}@{n}' for (n, w) in missed),
                                skipped_followons=sorted(f's{n} (gate {gn} {ww})' for (n, ww, gn) in sk))
out['pursued'] = {}
for pol in ['second_shared', 'best_shared']:
    out['pursued'][pol] = {}
    for p in W:
        b, e, ev, missed, sk = run(pol, pursued=p)
        out['pursued'][pol][p] = dict(pursued_end=round(e[p], 1), pursued_band=band(e)[p],
                                      others={w: round(e[w], 1) for w in W if w != p},
                                      pursued_gates=gt(b)[p], turnaways=len(ev))

def rand_stats(N=2000):
    rng = random.Random(1234); r = {w: dict(second=0, home=0, repair=0, bad=0, good=0, ends=[]) for w in W}
    for _ in range(N):
        b, e, ev, missed, sk = run('random', rng=rng)
        for w in W:
            for k, s in GATES[w].items(): r[w][k] += b[w][s] >= NEED[k]
            r[w]['bad'] += e[w] <= BAD; r[w]['good'] += e[w] >= GOOD; r[w]['ends'].append(e[w])
    o = {}
    for w in W:
        es = sorted(r[w]['ends']); o[w] = {k: round(100 * r[w][k] / N, 1) for k in ('second', 'home', 'repair', 'bad', 'good')}
        o[w].update(mean=round(sum(es) / N, 1), p05=es[int(N * .05)], p95=es[int(N * .95)])
    return o
out['random_shared_pct'] = rand_stats()

# Headroom after a missed gate: remaining focus scenes excluding skipped phase scenes, from just below the threshold.
head = {}
for w in W:
    for k in ('home', 'repair'):
        g = GATES[w][k]
        ident = f'{w}_{k}_{g:03d}'
        ph = PHASE[ident]
        skipset = set(ph['skip'])
        after_sc = [n for n in range(g + 1, 294) if w in S[n]['maps'] and n not in skipset]
        maxgain = sum(10 + max((POP[o] for o in S[n]['popup'] if o != 'leave'), default=0) for n in after_sc)
        maxgain += sum(v for (ww, n), v in EXTRA_POS.items() if ww == w and n > g and n not in skipset)
        # worst remaining (for Bad from a narrow miss near the gate)
        mingain = sum(-10 + (-15 if 'leave' in S[n]['popup'] else 0) for n in after_sc)
        mingain += sum(v for (ww, n), v in EXTRA_NEG.items() if ww == w and n > g and n not in skipset)
        # narrow miss: canon path flipped just enough to miss, then best from the gate on — but the missed phase is gone
        mine = [n for n in range(1, g) if w in S[n]['maps']]
        narrow = None
        for j in range(1, len(mine) + 1):
            ov = {n: min(S[n]['maps'][w], key=S[n]['maps'][w].get) for n in mine[-j:]}
            b, e, ev, missed, sk = run('canon_shared_maxmin', override=ov)
            if b[w][g] < NEED[k]:
                narrow = dict(value_at_gate=round(b[w][g], 1), end=round(e[w], 1), end_band=band(e)[w],
                              turned_away=any(x['gate_scene'] == g and x['woman'] == w for x in ev),
                              skipped=sorted(n for (n, ww, gn) in sk if ww == w and gn == g))
                break
        b2, e2, ev2, missed2, sk2 = run('worst_ind', after=(g, 'best_ind'))
        deep = dict(value_at_gate=round(b2[w][g], 1), end=round(e2[w], 1), end_band=band(e2)[w],
                    turned_away=any(x['gate_scene'] == g and x['woman'] == w for x in ev2),
                    skipped=sorted(n for (n, ww, gn) in sk2 if ww == w and gn == g))
        # From (threshold-1), can remaining max still reach Good? From deep-miss value, can remaining max still reach Good?
        start_narrow = (narrow['value_at_gate'] if narrow else NEED[k] - 1)
        start_deep = deep['value_at_gate']
        head[ident] = dict(
            skip=ph['skip'],
            focus_scenes_after_excluding_skip=len(after_sc),
            max_gain_after_excluding_skip=maxgain,
            min_gain_after_excluding_skip=mingain,
            from_threshold_minus_1_can_reach_good=clamp((NEED[k] - 1) + maxgain) >= GOOD,
            from_threshold_minus_1_can_reach_bad=clamp((NEED[k] - 1) + mingain) <= BAD,
            narrow_miss=narrow,
            deep_miss=deep,
            narrow_plus_max=round(clamp(start_narrow + maxgain), 1) if narrow else None,
            deep_plus_max=round(clamp(start_deep + maxgain), 1),
        )
out['skip_headroom'] = head

# Band reachability summary
summ = dict(
    good_on_best_ind=all(v >= GOOD for v in out['policies']['best_ind']['end'].values()),
    good_on_second_ind=all(v >= GOOD for v in out['policies']['second_ind']['end'].values()),
    good_on_canon_ind=all(v >= GOOD for v in out['policies']['canon_ind']['end'].values()),
    good_on_pursued_best=all(out['pursued']['best_shared'][w]['pursued_end'] >= GOOD for w in W),
    good_on_pursued_second=all(out['pursued']['second_shared'][w]['pursued_end'] >= GOOD for w in W),
    bad_on_worst_ind=all(v <= BAD for v in out['policies']['worst_ind']['end'].values()),
    canon_paths_no_turnaway=all(not out['policies'][p]['turnaways'] for p in ('canon_ind', 'canon_shared_lead', 'canon_shared_maxmin')),
    worst_ind_all_14_turnaways=len(out['policies']['worst_ind']['turnaways']) == 14,
    # TRUE: canon path is unchanged (no turn-aways), so prior TRUE reachability stands
    true_note='Canon paths have no turn-aways, so skipped phases never fire on the canon route. TRUE (all seven ≥ +320 plus the Alexa sacrifice) is unchanged from v4.2a on that path.',
    canon_rows_parsed=CANON_ROW_COUNT,
)
# After missing a late gate, is Good still reachable for her if she then plays perfectly?
summ['good_still_reachable_after_each_narrow_miss'] = {k: (h['narrow_miss'] and h['narrow_plus_max'] >= GOOD) for k, h in head.items()}
summ['good_still_reachable_after_each_deep_miss'] = {k: h['deep_plus_max'] >= GOOD for k, h in head.items()}
summ['good_from_threshold_minus_1_every_gate'] = all(h['from_threshold_minus_1_can_reach_good'] for h in head.values())
summ['bad_from_threshold_minus_1_every_gate'] = all(h['from_threshold_minus_1_can_reach_bad'] for h in head.values())
out['reachability_summary'] = summ

# Fix 2 check: after a forced Anya 208 turn-away, nobody (including Riley) scores 210-211.
b_fs, e_fs, ev_fs, missed_fs, sk_fs = run('best_ind', force_miss={(208, 'anya')})
group_skip_ok = (b_fs['riley'][210] == b_fs['riley'][212] == b_fs['riley'][211]
                 and b_fs['anya'][210] == b_fs['anya'][212] == b_fs['anya'][211]
                 and (208, 'anya') in missed_fs)
# Data-driven still_play: 138-144 are not in the skip set, so they still score after a 134 miss.
lily_still = PHASE['lily_home_134']['still_play']
lily_skip = PHASE['lily_home_134']['skip']
assert lily_still == [138, 139, 140, 141, 142, 143, 144] and lily_skip == [135, 136, 137]
b_l, e_l, ev_l, missed_l, sk_l = run('best_ind', force_miss={(134, 'lily')})
# 136 is skipped (in skip list); 138 is not
lily_136_skipped = 136 in [n for (n, ww, gn) in sk_l if ww == 'lily']
lily_138_not_skipped = 138 not in [n for (n, ww, gn) in sk_l if ww == 'lily']
summ['phase_skip_scores_nobody'] = group_skip_ok
summ['lily_134_still_play'] = lily_still
summ['lily_136_skipped_138_plays'] = lily_136_skipped and lily_138_not_skipped

assert PHASE['amber_repair_201']['skip'] == [202, 203, 204]
assert PHASE['olivia_repair_197']['skip'] == [198, 199]
b_am, e_am, ev_am, missed_am, sk_am = run('best_ind', force_miss={(201, 'amber')})
amber_skip_ns = [n for (n, ww, gn) in sk_am]
amber_group_skip_ok = (
    b_am['riley'][203] == b_am['riley'][205] == b_am['riley'][204]
    and b_am['amber'][203] == b_am['amber'][205] == b_am['amber'][204]
    and (201, 'amber') in missed_am
    and 202 in amber_skip_ns and 203 in amber_skip_ns and 204 in amber_skip_ns
)
b_ol, e_ol, ev_ol, missed_ol, sk_ol = run('best_ind', force_miss={(197, 'olivia')})
olivia_skip_ns = [n for (n, ww, gn) in sk_ol]
olivia_198_199_skipped = 198 in olivia_skip_ns and 199 in olivia_skip_ns and 200 not in olivia_skip_ns
summ['amber_201_skips_203_204_scores_nobody'] = amber_group_skip_ok
summ['olivia_197_skips_198_199'] = olivia_198_199_skipped
assert amber_group_skip_ok, 'Riley/Amber must score nothing at 203-204 after a 201 turn-away'
assert olivia_198_199_skipped, '198-199 must skip after a 197 turn-away; 200 still plays'
out['reachability_summary'] = summ

dest = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'reachability_raw_v4_3_3.json')
json.dump(out, open(dest, 'w'), indent=1)
print('policies:')
for p in ['canon_ind', 'canon_shared_lead', 'canon_shared_maxmin', 'second_ind', 'best_ind', 'worst_ind']:
    d = out['policies'][p]
    print(p, 'end', d['end'], 'bands', d['bands'], 'turnaways', len(d['turnaways']))
print('pursued best', {w: out['pursued']['best_shared'][w]['pursued_end'] for w in W})
print('pursued second', {w: out['pursued']['second_shared'][w]['pursued_end'] for w in W})
print('random', json.dumps(out['random_shared_pct']))
print('summary', json.dumps(summ, indent=2))
for k, h in head.items():
    print(k, 'skip', h['skip'], 'after', h['focus_scenes_after_excluding_skip'], 'max', h['max_gain_after_excluding_skip'],
          'narrow', h['narrow_miss'] and (h['narrow_miss']['value_at_gate'], h['narrow_miss']['end'], h['narrow_plus_max']),
          'deep', h['deep_miss']['value_at_gate'], h['deep_miss']['end'], h['deep_plus_max'])
