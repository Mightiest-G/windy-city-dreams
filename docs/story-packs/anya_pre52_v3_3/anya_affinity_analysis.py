#!/usr/bin/env python3
"""Anya affinity ledger and reachability for scene 52 (read-only on sources).

Every number comes from the game-ready scene JSON: v4.2b (scenes 4, 9, 14, 20, 29) and act2_v1_1b (scene 52).
Raw values, no per-woman multiplier, pop-ups at face value (Stay +5 / Leave -15 / dismiss 0),
no-show -15 on date-flagged scenes only, second-date gate >= 0 read just before scene 9.
"""
import json, itertools
from collections import OrderedDict

SC = '/workspace/research/wcd-scenes/'
A1 = json.load(open(SC + 'v4.2b/wcd_act1_script.v4_2b.json'))
A2 = json.load(open(SC + 'act2_v1_1b/wcd_act2_script.v1_1b.json'))
S1 = {s['scene']: s for s in A1['scenes']}
S2 = {s['scene']: s for s in A2['scenes']}
PRE = [4, 9, 14, 20, 29]
POP = OrderedDict(stay=5, dismiss=0, leave=-15)
GATE_SECOND = 0
GATE_HOME = 20

def wheel(n):
    s = S1.get(n) or S2.get(n)
    return OrderedDict((o['flavor'], o['raw']) for o in s['wheel']['options']), \
        [o['flavor'] for o in s['wheel']['options'] if o.get('canon')][0]

def cfg(n):
    s = S1[n]
    w, canon = wheel(n)
    pop = s.get('popup')
    return dict(scene=n, wheel=w, canon=canon, mandatory=s['mandatory'], date=(s.get('attend_flag') == 'date'),
                popup=bool(pop), gate=(s.get('gate') or {}).get('gate'), heading=s['heading'],
                attend_flag=s.get('attend_flag'))

CFG = OrderedDict((n, cfg(n)) for n in PRE)

def step_all(vals, c):
    """All values reachable after scene c from a set of {value: witness} (structural choices only)."""
    out = {}
    def put(v, wit):
        if v not in out or len(wit) < len(out[v]):
            out[v] = wit
    for v, wit in vals.items():
        if c['gate'] == 'secondDate' and v < GATE_SECOND:
            put(v, wit + ['%d:gate-fail(skip,0)' % c['scene']])
            continue
        # attend
        for f, raw in c['wheel'].items():
            pops = POP.items() if c['popup'] else [(None, 0)]
            for pn, pv in pops:
                put(v + raw + pv, wit + ['%d:%s%+d%s' % (c['scene'], f, raw, ('/' + pn + '%+d' % pv) if pn else '')])
        # skip
        if not c['mandatory']:
            pen = -15 if c['date'] else 0
            put(v + pen, wit + ['%d:skip%+d' % (c['scene'], pen)])
    return out

def reach(scenes=PRE, start=None):
    vals = {0: []} if start is None else start
    for n in scenes:
        vals = step_all(vals, CFG[n])
    return vals

def dist_model(attend=None, wheel_w=None, pop_w=None, scenes=PRE):
    """Exact distribution of arrival value. attend: {scene: prob of attending when not mandatory}.
    wheel_w: fn(scene, flavor, raw) -> weight (normalised per scene). pop_w: {stay,dismiss,leave} weights."""
    attend = attend or {}
    dist = {0.0: 1.0}
    for n in scenes:
        c = CFG[n]
        a = 1.0 if c['mandatory'] else attend.get(n, 1.0)
        ws = {f: (wheel_w(n, f, r) if wheel_w else 1.0) for f, r in c['wheel'].items()}
        tw = sum(ws.values())
        pw = dict(pop_w or {'stay': 1, 'dismiss': 1, 'leave': 1})
        tp = sum(pw.values())
        nd = {}
        for v, p in dist.items():
            if c['gate'] == 'secondDate' and v < GATE_SECOND:
                nd[v] = nd.get(v, 0) + p
                continue
            for f, r in c['wheel'].items():
                pr = ws[f] / tw
                if pr == 0: continue
                if c['popup']:
                    for pn, pv in POP.items():
                        q = pw.get(pn, 0) / tp
                        if q: nd[v + r + pv] = nd.get(v + r + pv, 0) + p * a * pr * q
                else:
                    nd[v + r] = nd.get(v + r, 0) + p * a * pr
            if a < 1.0:
                pen = -15 if c['date'] else 0
                nd[v + pen] = nd.get(v + pen, 0) + p * (1 - a)
        dist = nd
    return dist

def p_ge(dist, t=GATE_HOME):
    return sum(p for v, p in dist.items() if v >= t)

def canon_path():
    v = 0; steps = []
    for n in PRE:
        c = CFG[n]; r = c['wheel'][c['canon']]; v += r
        step = {'scene': n, 'flavor': c['canon'], 'raw': r}
        if c['popup']:
            v += 5; step['popup'] = 'stay'; step['popup_raw'] = 5
        step['running'] = v; steps.append(step)
    return v, steps

def positive_floor(attend_set, popup_mode):
    """Lowest arrival for a player who attends only attend_set and picks the lowest POSITIVE option every time."""
    v = 0; skipped = []
    for n in PRE:
        c = CFG[n]
        if c['gate'] == 'secondDate' and v < GATE_SECOND:
            continue
        if n in attend_set or c['mandatory']:
            low = min(r for r in c['wheel'].values() if r > 0)
            v += low
            if c['popup']: v += {'stay': 5, 'dismiss': 0}[popup_mode]
        else:
            v += (-15 if c['date'] else 0)
    return v

def run():
    full = reach()
    mx = max(full); mn = min(full)
    canon_v, canon_steps = canon_path()
    pos_min = positive_floor(set(PRE), 'stay')
    pos_min_dismiss = positive_floor(set(PRE), 'dismiss')
    skip1420 = dict(floor_with_stay=positive_floor({4, 9, 29}, 'stay'), floor_with_dismiss=positive_floor({4, 9, 29}, 'dismiss'))
    # second-date gate: only the scene-4 pick feeds it
    w4 = CFG[4]['wheel']
    fail4 = {f: r for f, r in w4.items() if r < GATE_SECOND}
    after_fail = {}
    for f, r in fail4.items():
        vals = step_all({r: []}, CFG[9])  # gate-fail skip
        for n in (14, 20, 29):
            vals = step_all(vals, CFG[n])
        after_fail[f] = dict(p4=r, min=min(vals), max=max(vals))
    # positive-only after a second-date fail: best case
    # models
    uni = dist_model()
    m_stay = dist_model(pop_w={'stay': 1})
    m_dis = dist_model(pop_w={'dismiss': 1})
    m_pos = dist_model(wheel_w=lambda n, f, r: 1.0 if r > 0 else 0.0, pop_w={'stay': 1, 'dismiss': 1})
    m_pos_stay = dist_model(wheel_w=lambda n, f, r: 1.0 if r > 0 else 0.0, pop_w={'stay': 1})
    m_skip_opt = dist_model(attend={14: 0.5, 20: 0.5}, pop_w={'stay': 1, 'dismiss': 1})
    models = OrderedDict([
        ('random wheel, random pop-up (Stay/Dismiss/Leave equally likely), attends everything', p_ge(uni)),
        ('random wheel, always Stay', p_ge(m_stay)),
        ('random wheel, always dismisses pop-ups', p_ge(m_dis)),
        ('positive wheel picks only (+10/+7/+4 equally likely), pop-up Stay or dismiss', p_ge(m_pos)),
        ('positive wheel picks only, always Stay', p_ge(m_pos_stay)),
        ('never picks a negative option (+10/+7/+4/0 equally likely), always Stay', p_ge(dist_model(wheel_w=lambda n, f, r: 1.0 if r >= 0 else 0.0, pop_w={'stay': 1}))),
        ('never picks a negative option, Stay or dismiss equally', p_ge(dist_model(wheel_w=lambda n, f, r: 1.0 if r >= 0 else 0.0, pop_w={'stay': 1, 'dismiss': 1}))),
        ('never picks a negative option, always dismisses pop-ups', p_ge(dist_model(wheel_w=lambda n, f, r: 1.0 if r >= 0 else 0.0, pop_w={'dismiss': 1}))),
        ('mostly positive: 75% of picks positive, pop-up Stay 70% / dismiss 25% / Leave 5%', p_ge(dist_model(wheel_w=lambda n, f, r: (0.75 / 3) if r > 0 else (0.25 / 4), pop_w={'stay': 70, 'dismiss': 25, 'leave': 5}))),
        ('positive wheel picks only (+10/+7/+4 equally likely), Stay or dismiss, always skips 14 and 20', p_ge(dist_model(attend={14: 0.0, 20: 0.0}, wheel_w=lambda n, f, r: 1.0 if r > 0 else 0.0, pop_w={'stay': 1, 'dismiss': 1}))),
        ('positive wheel picks only, always Stay, always skips 14 and 20', p_ge(dist_model(attend={14: 0.0, 20: 0.0}, wheel_w=lambda n, f, r: 1.0 if r > 0 else 0.0, pop_w={'stay': 1}))),
        ('random wheel, Stay or dismiss, skips each optional scene 14/20 half the time', p_ge(dist_model(attend={14: .5, 20: .5}, pop_w={'stay': 1, 'dismiss': 1}))),
    ])
    # option sets
    def opt(scenes_set, label):
        vals = reach([n for n in PRE if n in scenes_set])
        cv = 0
        for n in PRE:
            if n in scenes_set:
                c = CFG[n]; cv += c['wheel'][c['canon']] + (5 if c['popup'] else 0)
        pf = 0; pfd = 0
        for n in PRE:
            if n in scenes_set:
                c = CFG[n]; low = min(r for r in c['wheel'].values() if r > 0)
                pf += low + (5 if c['popup'] else 0); pfd += low
        return dict(label=label, scenes=sorted(scenes_set), max=max(vals), canon=cv,
                    positive_floor_stay=pf, positive_floor_dismiss=pfd,
                    canon_margin=cv - GATE_HOME, positive_floor_passes_with_dismiss=pfd >= GATE_HOME)
    options = [opt(set(PRE), 'A: all five (4, 9, 14, 20, 29)'),
               opt({4, 9, 29}, 'B: lean three (4, 9, 29)'),
               opt({4, 9}, 'C: first meeting and second date only (4, 9)'),
               opt({4}, 'D: first meeting only (4)'),
               opt(set(), 'E: current live build (no Anya scene before 52)')]
    gift = dict(per_act=5, acts_before_52=2, note='Gift is once per woman per act ($25; GDD L407 proposal). Not counted in the numbers above.')
    return dict(
        scenes=[dict(scene=n, heading=CFG[n]['heading'], mandatory=CFG[n]['mandatory'], attend_flag=CFG[n]['attend_flag'],
                     wheel=CFG[n]['wheel'], canon_flavor=CFG[n]['canon'], popup=CFG[n]['popup'], gate=CFG[n]['gate'],
                     no_show=(-15 if CFG[n]['date'] else None)) for n in PRE],
        max=mx, max_path=full[mx], min=mn, min_path=full[mn], canon=canon_v, canon_steps=canon_steps,
        typical_positive=dict(floor_with_stay=pos_min, floor_with_dismiss=pos_min_dismiss, ceiling=mx, skip_14_20=skip1420,
                              mean_if_random_positive_and_stay=sum(sum(r for r in CFG[n]['wheel'].values() if r > 0) / 3.0 + (5 if CFG[n]['popup'] else 0) for n in PRE)),
        second_date=dict(gate_value=GATE_SECOND, scene=9, reads='Anya affinity just before scene 9, which is the scene-4 pick alone',
                         failing_scene4_picks=fail4, passing_scene4_picks={f: r for f, r in w4.items() if r >= GATE_SECOND},
                         after_fail=after_fail),
        reachable_values=sorted(full), reaches_20=any(v >= GATE_HOME for v in full), models=models, options=options, gift=gift,
        pass_fail_split=dict(arrivals_ge_20=sum(1 for v in full if v >= GATE_HOME), arrivals_lt_20=sum(1 for v in full if v < GATE_HOME)),
    )

if __name__ == '__main__':
    r = run()
    print(json.dumps({k: r[k] for k in ('max', 'min', 'canon', 'typical_positive', 'second_date', 'models', 'options')}, indent=1))
    print(r['max_path']); print(r['min_path'])
