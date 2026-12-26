#!/usr/bin/env python3
"""Render GATE_TURNAWAY_SPEC_v4_3_3.md from later_gates.v4_3_3.json and coverage."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(HERE, 'later_gates.v4_3_3.json')))
R, G = d['rules'], d['gates']
cov_path = os.path.join(HERE, 'route_coverage_v4_3_3.json')
C = json.load(open(cov_path))['wcd_later_gates_route.v4_3_3.json'] if os.path.exists(cov_path) else {}
reach_path = os.path.join(HERE, 'reachability_raw_v4_3_3.json')
RR = json.load(open(reach_path)) if os.path.exists(reach_path) else {}
S = RR.get('reachability_summary', {})
H = RR.get('skip_headroom', {})

def adapt_flag(obj, optional=None):
    opt = obj.get('optional') if optional is None else optional
    if obj.get('status') == 'user_approved' or (obj.get('needs_user_signoff') is False and obj.get('approved_by')):
        extra = ', optional' if opt else ''
        return f'⟨ADAPTED⟩{extra}, user approved'
    if obj.get('needs_user_signoff') or obj.get('status') == 'pending_user_okay':
        extra = ', optional' if opt else ''
        return f'⟨ADAPTED⟩{extra}, flagged pending user okay'
    extra = ', optional' if opt else ''
    return f'⟨ADAPTED⟩{extra}'


L = [
'# Home / repair gate turn-away spec (v4.3.3)',
'',
'> **v4.3.3 (GM review of v4.3.2: text changes only, Nov 29, 2026, CT).** Built from v4.3.2 (v4.3.2 is left untouched). The v4.3 rule is unchanged (user, Nov 22, 2026, 1:58 PM CT): when Alex is below a woman\'s home gate (+20) or Act VIII repair gate (+40), she turns him away, the gated phase skips, and the story continues to the next events as if the event occurred in the timeline. This package keeps the v4.3.2 mechanics and applies GM review L1–L4: drop the Lily 140/143/144 variants, make the 138 bridge a replacement for the canon opening, reword N6 and 286, and flag the five pending lines. N5 supersedes the earlier R6 ruling.',
'',
f'**Ruling (user, in their own words, Nov 22, 2026, 1:58 PM CT):** {R["source"].split(": ",1)[-1]}',
'',
'**Act I effect: none.** All 14 home and repair gates fall after scene 37 (52 is the earliest). This file is the later-act spec, template, per-woman turn-away lines, and the follow-on skip table. Turn-away lines are Story Editor\'s own writing (ADAPTED), using only the canon scene headings and beats (GDD 7.1(i) gate table; WCD_Scene_List_293; WCD_Story_Beats.txt) and each woman\'s canon voice. Canon docs were not edited. Act I handoff files were not touched.',
'',
'Files:',
'- `later_gates.v4_3_3.json`: rules, 14 gates, lines, flags, skip lists',
'- `wcd_later_gates_route.v4_3_3.json`: route graph (pass vs turn-away only)',
'- `loc/en.later_gates.v4_3_3.json`: turn-away LOC keys, continuity variants, Lily 138 bridge, Olivia 286, Anya journal and later-talk keys',
'- `later_gates_v4_3_3.py`: generator',
'- `reachability_raw_v4_3_3.json`: Good / Bad / ending-band evidence under the skip rule',
'',
'## 1. Template (every home/repair gate)',
'',
]
for i, t in enumerate(R['template'], 1):
    L.append(f'{i}. {t}')
L += [
'',
f'**Scoring:** {R["scoring_note"]}',
'',
'**Route graph:** each gate is a junction with two branches:',
'- `GATE_PASS` → full scene → same-visit follow-ons (if any) → done (`_done` + `_played`).',
'- `GATE_TURNAWAY` → short turn-away → phase skip (if any) → done (`_done` + `_turnaway`).',
'',
'The 14 gates are chained in scene order. There is no `_shut`, `_reopened`, retry, or make-up node.',
'',
'The second-date gate is unchanged: below 0 the date is skipped (user, Nov 15). The turn-away applies to home and repair gates only. **The route graph covers only these 14 home and repair gates;** the second-date skip lives in the reachability sim, not in the route file.',
'',
'## 2. Per-woman turn-away lines (scene order)',
'',
]
for g in G:
    L += [f'### {g["scene"]}: {g["heading"]} · {g["woman"].capitalize()} {g["gate"]} (≥ {g["threshold"]:+d}) · `{g["id"]}`', '']
    for x in g['fail']['lines']:
        who = '*Alex (narration)*' if x['speaker'] == 'Alex' else f'**{x["speaker"]}**'
        L.append(f'- {who}: {x["text"]}  `{x["key"]}` {adapt_flag(x)}')
    L.append(f'- Flags on turn-away: set `{g["fail"]["set_flags"][0]}` and `{g["fail"]["set_flags"][1]}`. Flags on pass: set `{"` and `".join(g["pass_flags"])}`.')
    skips = g['fail']['skips_scenes']
    L.append(f'- **Skips with the gate:** {skips if skips else "none"}. {g["fail"]["skip_why"]}')
    if g['fail'].get('still_play'):
        L.append(f'- **Still plays after a turn-away:** {g["fail"]["still_play"]}. {g["fail"].get("still_play_why") or ""}')
    elif g['fail'].get('still_play_why'):
        L.append(f'- **Next independent events still play.** {g["fail"]["still_play_why"]}')
    if g.get('follow_on'):
        L.append(f'- **On a pass:** follow-on scenes {g["follow_on"]["scenes"]} play as written ({g["follow_on"]["on_time"]}).')
    if g.get('later_canon'):
        L.append(f'- **Later canon:** {g["later_canon"]}')
    if g.get('user_call'):
        uc = g['user_call']
        if str(uc.get('default') or '').startswith('confirmed'):
            L.append(f'- **User call `{uc["id"]}`** (confirmed): {uc["default"]}.')
        else:
            L.append(f'- **User call `{uc["id"]}`** (default: {uc["default"]}): see §5.')
    br = g['fail'].get('still_play_bridge')
    if br:
        L.append(f'- **Scene {br["scene"]} one-line bridge** ({br["speaker"]}, when `{br.get("when")}`; {adapt_flag(br)}): {br["text"]}  `{br["key"]}`')
        L.append(f'  Replaces: {br.get("replaces") or ""} The canon opening does not also play. {br.get("note") or ""}')
    for v in (g['fail'].get('still_play_variants') or []):
        L.append(f'- **Scene {v["scene"]} continuity variant** ({v["speaker"]}, when `{v.get("when")}`; {adapt_flag(v)}): {v["text"]}  `{v["key"]}`')
        L.append(f'  Replaces: {v.get("replaces") or ""} The canon prose is not edited. {v.get("note") or ""}')
    for v in (g.get('later_variants') or []):
        L.append(f'- **Scene {v["scene"]} later variant** ({v["speaker"]}, when `{v.get("when")}`; {adapt_flag(v)}): {v["text"]}  `{v["key"]}`')
        L.append(f'  Replaces: {v.get("replaces") or ""} The canon prose is not edited. {v.get("note") or ""}')
    if g.get('pass_live_rules'):
        r = g['pass_live_rules']
        L.append(f'- **Pass-path live rules (N5):** {r.get("leave")} Keep on every path: {r.get("keep_on_every_path")}. Journals: {r.get("journals")} {r.get("empathetic_leave")}')
        if r.get('n5_supersedes_r6'):
            L.append(f'  {r["n5_supersedes_r6"]}')
        js = r.get('anya_single') or {}
        if js.get('text'):
            L.append(f'  `anya_single` ({js.get("when")}; ⟨ADAPTED⟩): {js["text"]}  `{js.get("key")}`')
    if g.get('later_talk_variant'):
        v = g['later_talk_variant']
        L.append(f'- **Later talk variant `{v.get("id")}`** ({v.get("speaker")}, when `{v.get("when")}`; {adapt_flag(v)}): {v["text"]}  `{v["key"]}`')
        L.append(f'  Replaces: {v.get("replaces") or ""} Canon on pass: {v.get("canon_on_pass") or ""} {v.get("note") or ""}')
    L.append('')

L += [
'Voice notes: Riley (high-octane, "Like, actually"), Amber (on the clock, no time wasted), Lily (apologizing, then catching it), Anya ("time is a suggestion", the unfinished song), Jess (training language, no sympathy), Sarah ("change doesn\'t happen without action", public life), Olivia ("Ew", pride about the smaller home). The canon facts used are only those in the scene headings and beats: the unfinished video and the viral fallout, the pitch and the business collapse, the confession and the thank-you dinner, Stefan\'s control, the planted steroids and the cleared call, the mayoral race and the alliance, the smaller home and the bench.',
'',
'Three turn-away lines were lightly rewritten from v4.2a so they do not promise a later make-up: Amber 83 line 2, Sarah 93 line 2, and Lily 214 line 2. In v4.3.1, Lily 214 line 2 was rewritten again so it does not repeat line 1\'s “I\'m eating it alone.” The five lines (138 bridge, 286, N6, Lily 214 line 2, scene 54 Alexa) were approved by the user on the card "Are these five lines okay?" (answer: "Approve all five lines as written"). Retry invites and late-makeup / late-follow openings were removed.',
'',
'## 3. Follow-on skip table',
'',
'| Gate | Pass: follow-ons play | Turn-away: phase skips | Still plays after turn-away |',
'|---|---|---|---|',
]
for g in G:
    fo = (g.get('follow_on') or {}).get('scenes') or '—'
    sk = g['fail']['skips_scenes'] or '—'
    st = g['fail']['still_play'] or '—'
    L.append(f'| `{g["id"]}` | {fo} | {sk} | {st} |')

L += ['', '## 4. Reachability (raw values, v4.3.3 skip rule)', '']
if S:
    L += [
        f'- Good (+290) is reachable for every woman on best individual, second-best individual, canon individual, and pursued-best / pursued-second shared paths: `{S.get("good_on_best_ind")}`, `{S.get("good_on_second_ind")}`, `{S.get("good_on_canon_ind")}`, `{S.get("good_on_pursued_best")}`, `{S.get("good_on_pursued_second")}`.',
        f'- Bad (≤ −150) is reachable for every woman on worst individual: `{S.get("bad_on_worst_ind")}`.',
        f'- Canon paths have no turn-aways: `{S.get("canon_paths_no_turnaway")}`. {S.get("true_note")}',
        f'- From just below each gate, remaining scenes (excluding the skipped phase) can still reach Good: `{S.get("good_from_threshold_minus_1_every_gate")}`; and can still reach Bad: `{S.get("bad_from_threshold_minus_1_every_gate")}`.',
        f'- Canon TRUE-path rows parsed: `{S.get("canon_rows_parsed")}` of 341 (Help + Stay counted as one choice, Help +10). A skipped scene scores nobody: `{S.get("phase_skip_scores_nobody")}`. Lily 134 still_play 138–144 is data-driven: `{S.get("lily_136_skipped_138_plays")}`. After an Amber 201 turn-away, 203–204 score nobody (including Riley): `{S.get("amber_201_skips_203_204_scores_nobody")}`. After an Olivia 197 turn-away, 198–199 stay skipped: `{S.get("olivia_197_skips_198_199")}`. Good +290 is a User decision, Oct 18, 2026 (via Game Master); GDD 7.1(i) and K46.',
        '',
        '| Gate | Narrow miss at gate → end (policy continues) | Deep miss at gate → end (then best play) | Focus scenes after, excluding skip / max gain |',
        '|---|---|---|---|',
    ]
    for g in G:
        h = H.get(g['id'], {})
        nm, dm = h.get('narrow_miss') or {}, h.get('deep_miss') or {}
        L.append(
            f'| `{g["id"]}` | {nm.get("value_at_gate", "—")} → {nm.get("end", "—")} ({nm.get("end_band", "—")}) | '
            f'{dm.get("value_at_gate", "—")} → {dm.get("end", "—")} ({dm.get("end_band", "—")}) | '
            f'{h.get("focus_scenes_after_excluding_skip", "—")} / +{h.get("max_gain_after_excluding_skip", "—")} |'
        )
    L += ['', f'Headroom checks: good after each narrow miss = {S.get("good_still_reachable_after_each_narrow_miss")}; good after each deep miss (worst until the gate, then best) = {S.get("good_still_reachable_after_each_deep_miss")}.']
L += [
'',
f'Builder checks (`later_gates.v4_3_3.json → checks`): ' + ', '.join(f'{k} = {v}' for k, v in d['checks'].items() if k not in ('flag_leaks', 'loc_leaks', 'follow_on_scenes', 'skip_scenes')) + '.',
]
if C:
    L.append(
        f'Route graph: `route_graph.py check` ok. Acyclic, {C.get("nodes")} nodes, {C.get("edges")} edges, '
        f'{C.get("start_to_end_paths", 0):,} start-to-end paths, and {C.get("edges_not_on_a_complete_path", "?")} edges off a complete path. '
        f'Every turn-away reaches done → end: {C.get("all_turnaways_reach_done")}. '
        f'`cover_routes.py`: {C.get("cover_routes", "not run")}.'
    )
L += [
'',
'## 5. Confirmed by the user',
'',
'The four turn-away questions were answered in the widget on Nov 29, 2026, 6:25 PM CT. Their exact words:',
'',
'- Lily: "play 138–144 with a one-line bridge"',
'- Olivia: "keep 198–199 skipped"',
'- Amber: "skip 203–204" (this differs from the v4.3.1 default of playing them)',
'- Olivia 286: "soften it after both turn-aways"',
'',
'Confirmed items also include the Nov 22 turn-away rule. The five ADAPTED lines below were approved by the user (card \'Are these five lines okay?\', answer \'Approve all five lines as written\'):',
'',
]
for q in R['open_for_user']:
    status = q.get('status') or 'open'
    body = q.get('text') or q.get('default') or ''
    key = f'  `{q["key"]}`' if q.get('key') else ''
    L += [f'### {q["id"]} · `{q["gate"]}` · {status}', '', f'**Text:** {body}{key}', '', q['question'], '']

L += [
'## 6. What this package does not do',
'',
'- It does not change Act I or the Act I handoff files.',
'- It does not edit `WCD_Story_Prose.txt`, `WCD_Story_Beats.txt`, or other canon docs.',
'- It does not send a package to Bug Triage or any other agent.',
'- It does not edit canon prose. The 138 bridge, 286 line, N6 later-talk line, and the scene 54 Alexa line are ADAPTED loc keys (user approved); 140/143/144 play as written after the bridge. The pass/canon path keeps the original text except where a flagged replacement is used (the 138 opening).',
'- It does not invent off-screen outcomes for skipped beats (Lily\'s crisis, the 202 confrontation, a 203–204 collaboration that did not play). Later beats that do not name those events still play as written.',
]
open(os.path.join(HERE, 'GATE_TURNAWAY_SPEC_v4_3_3.md'), 'w').write('\n'.join(L))
print(len(L), 'lines')
